#!/usr/bin/env python3
"""Baqer Sniper MT5 host agent.

Runs on our own server. Every 10 s it asks the app for jobs:
  start: decrypt the trading password (encrypted in the customer's browser with this host's public key),
         copy the base MetaTrader 5 install into its own folder, write the login + the Baqer Sniper EA
         (with the customer's personal token) into the start-up config and run the terminal under Wine.
  stop:  stop the terminal and delete its folder (and the saved password with it).
It reports every terminal's state (installing / launched / running / login_failed) back to the app.
The private key never leaves this server.
"""
import base64, json, os, re, shutil, subprocess, time, urllib.request

APP = os.environ.get("APP", "https://baqersniper.pages.dev")
SECRET = os.environ["HOST_SECRET"]
ROOT = "/opt/bs"
WINE = ROOT + "/wine"
BASE = WINE + "/drive_c/Program Files/MetaTrader 5"
ACC = ROOT + "/acc"
KEY = ROOT + "/key.pem"
ENV = dict(os.environ, WINEPREFIX=WINE, WINEDEBUG="-all", WINEDLLOVERRIDES="mscoree,mshtml=")

from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import padding, rsa


def api(method, path, body=None):
    req = urllib.request.Request(APP + path, method=method, data=json.dumps(body).encode() if body is not None else None,
                                 headers={"authorization": "Bearer " + SECRET, "content-type": "application/json", "user-agent": "bs-host"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read() or b"{}")


def key():
    if not os.path.exists(KEY):
        k = rsa.generate_private_key(public_exponent=65537, key_size=2048)
        with open(KEY, "wb") as f:
            f.write(k.private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8, serialization.NoEncryption()))
        os.chmod(KEY, 0o600)
    with open(KEY, "rb") as f:
        return serialization.load_pem_private_key(f.read(), password=None)


def name_of(login, server):
    return re.sub(r"[^A-Za-z0-9._-]", "_", f"{login}_{server}")[:80]


def winpath(p):
    return "Z:" + p.replace("/", "\\")


def utf16(path, text):
    with open(path, "wb") as f:
        f.write(b"\xff\xfe" + text.replace("\n", "\r\n").encode("utf-16-le"))


def unit(n):
    return f"bs-mt5-{n}.service"


def ensure_ea():
    ex5 = BASE + "/MQL5/Experts/BaqerSniperEA.ex5"
    if os.path.exists(ex5):
        return True
    src = BASE + "/MQL5/Experts/BaqerSniperEA.mq5"
    try:
        urllib.request.urlretrieve(APP + "/ea/BaqerSniperEA.mq5", src)
        subprocess.run(["xvfb-run", "-a", "wine", BASE + "/MetaEditor64.exe", "/compile:" + winpath(src), "/log"], env=ENV, timeout=180)
    except Exception as e:
        print("compile failed", e)
    return os.path.exists(ex5)


def start(job, priv):
    n = name_of(job["login"], job["server"])
    d = ACC + "/" + n
    pw = priv.decrypt(base64.b64decode(job["encPw"]), padding.OAEP(mgf=padding.MGF1(hashes.SHA256()), algorithm=hashes.SHA256(), label=None)).decode()
    subprocess.run(["systemctl", "stop", unit(n)], capture_output=True)
    if not os.path.exists(d + "/terminal64.exe"):
        shutil.copytree(BASE, d, dirs_exist_ok=True, ignore=shutil.ignore_patterns("logs", "Bases", "Profiles/Charts/*"))
    os.makedirs(d + "/MQL5/Presets", exist_ok=True)
    utf16(d + "/MQL5/Presets/bs.set", f"Token={job['token']}\nServerUrl={APP}\nSymbolSuffix=\nMaxRiskPct=2.0\nPollSeconds=2\nMagic=770077\n")
    utf16(d + "/start.ini", "\n".join([
        "[Common]", f"Login={job['login']}", f"Password={pw}", f"Server={job['server']}", "KeepPrivate=1", "NewsEnable=0", "CertInstall=1",
        "[Experts]", "AllowLiveTrading=1", "AllowDllImport=0", "Enabled=1", "Account=0", "Profile=0", "WebRequest=1", f"WebRequestUrl={APP}",
        "[StartUp]", "Expert=BaqerSniperEA", "ExpertParameters=bs.set", "Symbol=EURUSD", "Period=H1", ""]))
    os.chmod(d + "/start.ini", 0o600)
    del pw
    with open(f"/etc/systemd/system/{unit(n)}", "w") as f:
        f.write(f"""[Unit]
Description=MT5 {n}
After=network-online.target
[Service]
Environment=WINEPREFIX={WINE}
Environment=WINEDEBUG=-all
Environment=WINEDLLOVERRIDES=mscoree,mshtml=
ExecStart=/usr/bin/xvfb-run -a -s "-screen 0 1024x768x16" /usr/bin/wine "{winpath(d)}\\terminal64.exe" /portable "/config:{winpath(d)}\\start.ini"
Restart=always
RestartSec=20
[Install]
WantedBy=multi-user.target
""")
    subprocess.run(["systemctl", "daemon-reload"])
    subprocess.run(["systemctl", "enable", "--now", unit(n)])
    return n


def stop(job):
    n = name_of(job["login"], job["server"])
    subprocess.run(["systemctl", "disable", "--now", unit(n)], capture_output=True)
    try:
        os.remove(f"/etc/systemd/system/{unit(n)}")
    except FileNotFoundError:
        pass
    shutil.rmtree(ACC + "/" + n, ignore_errors=True)
    subprocess.run(["systemctl", "daemon-reload"])


def state(n):
    """running / login_failed / launched, from the terminal's own journal (UTF-16)."""
    logs = ACC + "/" + n + "/logs"
    try:
        f = sorted(os.listdir(logs))[-1]
        with open(logs + "/" + f, "rb") as h:
            t = h.read()[-200000:].decode("utf-16-le", "ignore")
    except Exception:
        return "launched"
    ok, bad = t.rfind("authorized on"), max(t.rfind("authorization failed"), t.rfind("invalid account"))
    if bad > ok:
        return "login_failed"
    return "running" if ok >= 0 else "launched"


def main():
    priv = key()
    pub = priv.public_key().public_bytes(serialization.Encoding.DER, serialization.PublicFormat.SubjectPublicKeyInfo)
    while True:
        try:
            api("POST", "/api/host/register", {"pub": base64.b64encode(pub).decode(), "info": "ea=%s" % ensure_ea()})
            break
        except Exception as e:
            print("register failed", e)
            time.sleep(30)
    status, n_by_key = {}, {}
    for n in os.listdir(ACC):
        m = re.match(r"(.+?)_(.+)", n)
        if m:
            n_by_key[m.group(1) + "@" + m.group(2)] = n
    last_reg = time.time()
    while True:
        done = []
        try:
            for job in api("GET", "/api/host/jobs").get("jobs", []):
                k = job["login"] + "@" + job["server"]
                try:
                    if job.get("type") == "stop":
                        stop(job)
                        n_by_key.pop(k, None)
                        status[k] = "stopped"
                    else:
                        status[k] = "installing"
                        n_by_key[k] = start(job, priv)
                except Exception as e:
                    print("job failed", k, e)
                    status[k] = "failed"
                done.append(job["id"])
            for k, n in n_by_key.items():
                status[k] = state(n)
            mem = subprocess.run(["free", "-m"], capture_output=True, text=True).stdout.split("\n")[1].split()
            api("POST", "/api/host/jobs", {"done": done, "status": status, "info": f"terminals={len(n_by_key)} mem_used={mem[2]}/{mem[1]}MB"})
            if time.time() - last_reg > 3600:
                api("POST", "/api/host/register", {"pub": base64.b64encode(pub).decode(), "info": "ea=%s" % ensure_ea()})
                last_reg = time.time()
        except Exception as e:
            print("loop error", e)
        time.sleep(10)


if __name__ == "__main__":
    main()

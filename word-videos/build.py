# Build the audio track and timeline for one story: python3 build.py <id>
# Turkish dialogue: Turkish neural voices. Arabic word: verified clip from arlib/.
import json, sys, subprocess, os, re, numpy as np, scipy.io.wavfile as wav
D = json.load(open("stories.json")); S = next(s for s in D["stories"] if s["id"] == sys.argv[1])
B = "build/" + S["id"]; os.makedirs(B, exist_ok=True)
SR = 44100; P = os.environ["HTTPS_PROXY"]
VER = json.load(open("arlib/verified.json"))
def sh(*a): subprocess.run(a, check=True, capture_output=True, stdin=subprocess.DEVNULL)
# Natural voices only: no pitch shifting, only a little slower than normal (clearer for older listeners)
TRV = {"nar": ("tr-TR-AhmetNeural", "-5%"), "gpa": ("tr-TR-AhmetNeural", "-10%"),
       "dad": ("tr-TR-AhmetNeural", "-5%"), "clerk": ("tr-TR-AhmetNeural", "-5%"), "nb": ("tr-TR-AhmetNeural", "-5%"),
       "girl": ("tr-TR-EmelNeural", "-5%"), "boy": ("tr-TR-EmelNeural", "-5%"),
       "mom": ("tr-TR-EmelNeural", "-5%"), "nine": ("tr-TR-EmelNeural", "-10%")}
MALE = {"gpa", "dad", "clerk", "nb"}
def tr(text, f, who):
    v, r = TRV[who]
    sh("edge-tts", "--proxy", P, "--voice", v, "--rate=" + r, "--text", text, "--write-media", f + ".mp3")
def ar(f, who):
    k = f"{S['id']}_{'m' if who in MALE else 'f'}"
    if not VER.get(k, {}).get("ok"):  # fall back to the other verified voice
        k = f"{S['id']}_{'f' if who in MALE else 'm'}"
    sh("cp", f"arlib/{k}.mp3", f + ".mp3")
def load(f):
    sr, x = wav.read(f); x = x.astype(np.float32)
    return x.mean(1) if x.ndim > 1 else x

W = S["word"]
lines = [dict(who=l[0], sub=l[1], **l[2]) for l in S["lines"]]
tail = [dict(who="nar", shot="card", sub="Bugünkü kelime: {w}", pre=.8),
        dict(who="nar", shot="card", sub=f"Anlamı: {S['meaning']}."),
        dict(who="nar", shot="card", sub="Benimle birlikte söyleyin.")] + \
       [dict(who="nar", shot="rep", sub="{w}", post=2.6) for _ in range(3)] + \
       [dict(who="nar", shot="quiz", sub="Şimdi soru: " + S["q"], post=5.5),
        dict(who="nar", shot="answer", sub=f"Doğru cevap: {{w}}. Yani {S['meaning']}. Aferin!", post=2.5)]
lines += tail
events = []; t = 0.6; tracks = []
for li, L in enumerate(lines):
    t += L.get("pre", 0)
    segs = [s for s in re.split(r"(\{w\})", L["sub"]) if s == "{w}" or re.search(r"\w", s)]
    parts = []; marks = []
    for si, seg in enumerate(segs):
        f = f"{B}/l{li}s{si}"
        if seg == "{w}": ar(f, L["who"]); kind = "ar"
        else: tr(seg.strip(), f, L["who"]); kind = "tr"
        sh("ffmpeg", "-y", "-i", f + ".mp3", "-af", f"aresample={SR}", "-ac", "1", f + ".wav")
        x = load(f + ".wav") / 32768
        on = np.where(np.abs(x) > 0.004)[0]
        x = x[max(0, on[0] - int(SR * .06)):on[-1] + int(SR * .08)]
        rms = np.sqrt(np.mean(x[np.abs(x) > 0.01] ** 2)); x = x * (0.13 if kind == "ar" else 0.11) / rms
        x = np.clip(x, -0.98, 0.98)
        # a clear pause around the Arabic word so the ear can switch language
        if parts: parts.append(np.zeros(int(SR * (0.45 if kind == "ar" or marks[-1][0] == "ar" else 0.15)), np.float32))
        st = sum(len(p) for p in parts) / SR
        parts.append(x); marks.append([kind, round(st, 3), round(len(x) / SR, 3)])
    y = np.concatenate(parts); d = len(y) / SR
    hop = int(SR * .04)
    env = [float(np.sqrt(np.mean(y[i:i + hop] ** 2))) for i in range(0, len(y), hop)]
    mx = max(env) or 1; env = [round(min(1, e / mx * 1.3), 2) for e in env]
    tracks.append((t, y))
    ev = {k: v for k, v in L.items() if k not in ("pre",)}
    ev.update(i=li, t=round(t, 3), d=round(d, 3), marks=marks, env=env, post=L.get("post", 0))
    events.append(ev)
    t += d + L.get("post", 0) + 0.45
T = t + 2.5
mix = np.zeros(int(SR * T) + SR, np.float32)
for st, y in tracks:
    a = int(st * SR); mix[a:a + len(y)] += y
wav.write(f"{B}/voice.wav", SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16))
for i, (st, y) in enumerate(tracks): pass
ui = {"intro": "Arapça kelimeler · Hikâyelerle öğrenelim", "listen": "Dinleyin", "yourTurn": "Şimdi siz söyleyin",
      "question": S["q"], "bravo": "Aferin!", "outro": "Bugün öğrendiğimiz kelime", **D["names"]}
out = {k: S[k] for k in ("id", "word", "meaning", "scene", "cast", "props", "icon", "distract", "day")}
out.update(ui=ui, lang="tr", T=round(T, 2), events=events)
json.dump(out, open(f"{B}/timeline.json", "w"), ensure_ascii=False)
print(S["id"], "total", round(T, 1), "s", len(events), "lines")

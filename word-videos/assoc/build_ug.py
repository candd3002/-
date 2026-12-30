# Audio + timeline for the association clips.
#   python3 build.py word <id> | intro <group> | test <group>
# Uyghur version: narration from the Uyghur voice (VoxCPM2 + Uyghur LoRA, made by gen_ug.py into build/ugc),
# verified Arabic clips. With UGCOLLECT=<file> it only lists the Uyghur sentences it needs.
import json, sys, subprocess, os, random, numpy as np, scipy.io.wavfile as wav
H = os.path.dirname(os.path.abspath(__file__)); os.chdir(H)
WORDS = json.load(open("ug.json")); BY = {w["id"]: w for w in WORDS}
SR = 44100; PX = os.environ["HTTPS_PROXY"]
VER = json.load(open("arlib/verified.json"))
def sh(*a): subprocess.run(a, check=True, capture_output=True, stdin=subprocess.DEVNULL)
def lower(s): return s.replace("İ", "i").replace("I", "ı").lower()
def clip(f):
    sh("ffmpeg", "-y", "-i", f, "-ac", "1", "-ar", str(SR), f + ".wav")
    x = wav.read(f + ".wav")[1].astype(np.float32) / 32768
    on = np.where(np.abs(x) > 0.004)[0]
    x = x[max(0, on[0] - int(SR * .06)):on[-1] + int(SR * .08)]
    return x
def norm(x, lvl):
    return np.clip(x * lvl / np.sqrt(np.mean(x[np.abs(x) > 0.01] ** 2)), -.98, .98)
CACHE = "build/cache"; os.makedirs(CACHE, exist_ok=True)
UGC = "build/ugc"; os.makedirs(UGC, exist_ok=True)
def spoken(text): return text.replace("«", "").replace("»", "").replace("—", "،").strip()
def tr(text):
    import hashlib; t = spoken(text); f = f"{UGC}/{hashlib.md5(t.encode()).hexdigest()}.wav"
    if os.environ.get("UGCOLLECT"):
        open(os.environ["UGCOLLECT"], "a").write(t + "\n"); return np.zeros(int(SR * 1.5), np.float32)
    x = wav.read(f)[1].astype(np.float32) / 32768
    return norm(x, 0.11)
def ar(id):
    f = f"arlib/{id}_f.mp3"
    if not VER.get(f"{id}_f", {}).get("ok"):
        f = f"{CACHE}/ar_{id}.mp3"
        if not os.path.exists(f):
            sh("edge-tts", "--proxy", PX, "--voice", "ar-SA-ZariyahNeural", "--rate=-10%", "--text", BY[id]["cands"][0], "--write-media", f)
    return norm(clip(f), 0.13)

class Track:
    def __init__(s): s.t = 0.5; s.parts = []; s.ar = []; s.subs = []; s.steps = []
    def step(s, k): s.steps.append({"k": k, "t": round(s.t, 3)})
    def say(s, text):
        x = tr(text); s.parts.append((s.t, x)); s.subs.append({"t": round(s.t, 3), "d": round(len(x) / SR, 3), "text": text}); s.t += len(x) / SR
    def word(s, id, sub=True):
        x = ar(id); s.parts.append((s.t, x)); s.ar.append([round(s.t, 3), round(len(x) / SR, 3)])
        if sub: s.subs.append({"t": round(s.t, 3), "d": round(len(x) / SR, 3), "text": "{w}"})
        s.t += len(x) / SR
    def pause(s, d): s.t += d
    def save(s, name, extra):
        T = s.t + 0.6
        mix = np.zeros(int(SR * T) + SR, np.float32)
        for st, x in s.parts: a = int(st * SR); mix[a:a + len(x)] += x
        os.makedirs(f"build/{name}", exist_ok=True)
        wav.write(f"build/{name}/voice.wav", SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16))
        tl = dict(T=round(T, 2), ar=s.ar, subs=s.subs, steps=s.steps, **extra)
        json.dump(tl, open(f"build/{name}/timeline.json", "w"), ensure_ascii=False)
        print(name, round(T, 1), "s")

NUM = {1: "بىرىنچى", 2: "ئىككىنچى", 3: "ئۈچىنچى", 4: "تۆتىنچى", 5: "بەشىنچى", 6: "ئالتىنچى", 7: "يەتتىنچى", 8: "سەككىزىنچى", 9: "توققۇزىنچى", 10: "ئونىنچى", 11: "ئون بىرىنچى", 12: "ئون ئىككىنچى", 13: "ئون ئۈچىنچى", 14: "ئون تۆتىنچى", 15: "ئون بەشىنچى", 16: "ئون ئالتىنچى", 17: "ئون يەتتىنچى", 18: "ئون سەككىزىنچى", 19: "ئون توققۇزىنچى", 20: "يىگىرمىنچى", 21: "يىگىرمە بىرىنچى", 22: "يىگىرمە ئىككىنچى", 23: "يىگىرمە ئۈچىنچى", 24: "يىگىرمە تۆتىنچى", 25: "يىگىرمە بەشىنچى", 26: "يىگىرمە ئالتىنچى", 27: "يىگىرمە يەتتىنچى", 28: "يىگىرمە سەككىزىنچى", 29: "يىگىرمە توققۇزىنچى", 30: "ئوتتۇزىنچى", 31: "ئوتتۇز بىرىنچى", 32: "ئوتتۇز ئىككىنچى", 33: "ئوتتۇز ئۈچىنچى", 34: "ئوتتۇز تۆتىنچى", 35: "ئوتتۇز بەشىنچى", 36: "ئوتتۇز ئالتىنچى", 37: "ئوتتۇز يەتتىنچى", 38: "ئوتتۇز سەككىزىنچى", 39: "ئوتتۇز توققۇزىنچى", 40: "قىرىقىنچى"}
def build_word(id):
    # meaning first, then the Arabic word, the sound-alike Uyghur word, "imagine", summary, repetition
    w = BY[id]; k = Track(); rd = w["read"]
    k.step("title"); k.say(f"{w['meaning']} ئەرەبچىدە مۇنداق دېيىلىدۇ:", ); k.pause(0.5); k.word(id); k.pause(0.9)
    k.step("link"); k.say(f"بۇ سۆز ئۇيغۇرچىدىكى «{w['link']}» سۆزىگە ئوخشايدۇ."); k.pause(0.5); k.word(id); k.pause(0.8)
    k.step("scene"); k.say(f"كۆز ئالدىڭىزغا كەلتۈرۈڭ: {w['sentence']}"); k.pause(1.6)
    k.step("meaning"); k.say(f"دېمەك، {rd} — ئۇيغۇرچىدىمۇ ئوخشاش مەنىدە." if rd == w['meaning'] else f"دېمەك، {rd} — {w['meaning']} دېگەن مەنىدە."); k.pause(0.5); k.word(id); k.pause(0.9)
    k.step("repeat"); k.say("ئەمدى مەن بىلەن بىرگە تەكرارلاڭ."); k.pause(0.6)
    for i in range(2): k.word(id); k.pause(2.4)
    k.save(f"ug_w_{id}", {"type": "word", "w": {x: w[x] for x in ("id", "word", "read", "link", "meaning")}})

def group(g): return [w for w in WORDS if w["group"] == g]
def build_intro(g):
    ws = group(g); k = Track()
    k.pause(0.4); k.say(f"{NUM[g]} دەرس: {ws[0]['theme']}."); k.pause(0.5); k.say("بۇ دەرستە ئون سۆز ئۆگىنىمىز. قېنى، باشلايلى!")
    k.t = max(k.t, 0.8 + 10 * .15 + 2.5)
    k.save(f"ug_intro_{g}", {"type": "intro", "group": g, "theme": ws[0]["theme"], "words": [{x: w[x] for x in ("word", "read")} for w in ws]})

def build_test(g):
    ws = group(g); rnd = random.Random(g * 7); order = ws[:]; rnd.shuffle(order); k = Track()
    k.say("ئەمدى سىناق ۋاقتى! جاۋابنى ئىچىڭىزدە ئېيتىڭ."); k.pause(0.8); qs = []
    for i, w in enumerate(order):
        others = rnd.sample([x for x in ws if x["id"] != w["id"]], 2); opts = others + [w]; rnd.shuffle(opts)
        q = {"dir": "ar2tr" if i % 2 == 0 else "tr2ar", "w": {x: w[x] for x in ("id", "word", "meaning")}, "ans": opts.index(w), "t": round(k.t, 3)}
        q["opts"] = [o["meaning"] if q["dir"] == "ar2tr" else o["word"] for o in opts]
        if q["dir"] == "ar2tr": k.word(w["id"], sub=False); k.pause(0.4); k.say("بۇ سۆزنىڭ مەنىسى نېمە؟")
        else: k.say(f"{w['meaning']} ئەرەبچىدە قايسى؟")
        q["tc"] = round(k.t + 0.2, 3); k.pause(5.2); q["tr"] = round(k.t, 3)
        if q["dir"] == "ar2tr": k.say(f"توغرا جاۋاب: {w['meaning']}.")
        else: k.say("توغرا جاۋاب:"); k.pause(0.4); k.word(w["id"], sub=False)
        k.pause(1.2); qs.append(q)
    k.say("بارىكاللا! بۇ دەرسنى تاماملىدىڭىز."); k.pause(1.0)
    k.save(f"ug_test_{g}", {"type": "test", "group": g, "qs": qs})

{"word": build_word, "intro": lambda g: build_intro(int(g)), "test": lambda g: build_test(int(g))}[sys.argv[1]](sys.argv[2])

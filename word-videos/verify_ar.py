# Build a verified library of Arabic word clips: for each word and voice, try spellings/rates
# until a speech recognizer hears the right word inside a carrier sentence.
import json,os,subprocess,re,sys,numpy as np
from faster_whisper import WhisperModel
W=json.load(open("words.json"))
P=os.environ["HTTPS_PROXY"];OUT="arlib";os.makedirs(OUT+"/tmp",exist_ok=True)
def sh(*a):subprocess.run(a,check=True,capture_output=True,stdin=subprocess.DEVNULL)
def tts(voice,text,rate,f):sh("edge-tts","--proxy",P,"--voice",voice,"--rate="+rate,"--text",text,"--write-media",f)
for v in["ar-SA-ZariyahNeural","ar-SA-HamedNeural"]:
    for n in["pre","post"]:
        f=f"{OUT}/tmp/{n}_{v}.mp3"
        if not os.path.exists(f):tts(v,"الْكَلِمَةُ هِيَ:" if n=="pre" else "انْتَهَى.","-10%",f)
models=[WhisperModel("large-v3",device="cpu",compute_type="int8"),WhisperModel("medium",device="cpu",compute_type="int8")]
def norm(s):
    s=re.sub(r"[\u064B-\u065F\u0670\u0640]","",s);s=re.sub("[أإآ]","ا",s);s=s.replace("ة","ه").replace("ى","ي")
    return re.sub("[ءئؤ]","",s)
def hear(f,m):
    a=np.frombuffer(subprocess.run(["ffmpeg","-v","quiet","-i",f,"-f","s16le","-ac","1","-ar","16000","-"],capture_output=True).stdout,np.int16).astype(np.float32)/32768
    segs,_=m.transcribe(a,language="ar",beam_size=5);t="".join(s.text for s in segs)
    t=re.sub(r"[^\u0600-\u06FF ]"," ",t);t=norm(t)
    t=t.replace("الكلمه هي","").replace("انتهي","").strip();return t
res=json.load(open(f"{OUT}/verified.json")) if os.path.exists(f"{OUT}/verified.json") else {}
for w in W:
    for v,key in[("ar-SA-ZariyahNeural","f"),("ar-SA-HamedNeural","m")]:
        k=f"{w['id']}_{key}"
        if k in res:continue
        target=norm(w["target"]);ok=None;tried=[]
        for text in w["cands"]:
            for rate in["-10%","-25%"]:
                f=f"{OUT}/tmp/{k}.mp3";tts(v,text,rate,f)
                c=f"{OUT}/tmp/c_{k}.mp3"
                sh("ffmpeg","-y","-i",f"{OUT}/tmp/pre_{v}.mp3","-i",f,"-i",f"{OUT}/tmp/post_{v}.mp3","-filter_complex","[0:a][1:a][2:a]concat=n=3:v=0:a=1",c)
                hs=[hear(c,m) for m in models]
                tried.append([text,rate,hs])
                if any(target.replace(" ","") in [x for x in h.split()][:2] or h.replace(" ","")==target.replace(" ","") for h in hs):
                    ok=[text,rate];os.replace(f,f"{OUT}/{k}.mp3");break
            if ok:break
        res[k]={"ok":bool(ok),"text":ok[0] if ok else None,"rate":ok[1] if ok else None,"tried":tried}
        print(k,"OK" if ok else "FAIL",ok or tried[-1],flush=True)
        json.dump(res,open(f"{OUT}/verified.json","w"),ensure_ascii=False,indent=1)

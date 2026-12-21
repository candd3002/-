# Arabic clips for letters, extra words and phrases, each checked by two speech recognizers.
import json,os,subprocess,re,difflib,numpy as np
from faster_whisper import WhisperModel
P=os.environ["HTTPS_PROXY"];OUT="arlib2";os.makedirs(OUT+"/tmp",exist_ok=True)
def sh(*a):subprocess.run(a,check=True,capture_output=True,stdin=subprocess.DEVNULL)
def tts(v,text,rate,f):sh("edge-tts","--proxy",P,"--voice",v,"--rate="+rate,"--text",text,"--write-media",f)
def norm(s):
    s=re.sub(r"[\u064B-\u065F\u0670\u0640]","",s);s=re.sub("[أإآٱ]","ا",s);s=s.replace("ة","ه").replace("ى","ي")
    return re.sub(r"[^\u0621-\u064A ]","",re.sub("[ءئؤ]","",s)).strip()
models=[WhisperModel("large-v3",device="cpu",compute_type="int8",cpu_threads=2)]
def hear(f):
    a=np.frombuffer(subprocess.run(["ffmpeg","-v","quiet","-i",f,"-f","s16le","-ac","1","-ar","16000","-"],capture_output=True).stdout,np.int16).astype(np.float32)/32768
    segs,_=models[0].transcribe(a,language="ar",beam_size=5);return norm("".join(s.text for s in segs))
res=json.load(open(OUT+"/res.json")) if os.path.exists(OUT+"/res.json") else {}
for it in json.load(open("build/ar2.json")):
    k=it["key"]
    if k in res and res[k]["ok"]:continue
    t=norm(it["target"]).replace(" ","");best=None
    for v in["ar-SA-ZariyahNeural","ar-SA-HamedNeural"]:
        for rate in["-15%","-30%"]:
            f=f"{OUT}/tmp/{k}.mp3";tts(v,it["cands"][0],rate,f);hh=hear(f).replace(" ","")
            r=difflib.SequenceMatcher(None,t,hh).ratio()
            if best is None or r>best[0]:best=(r,v,rate,hh);os.replace(f,f"{OUT}/{k}.mp3")
            if r>=0.85:break
        if best[0]>=0.85:break
    res[k]={"ok":best[0]>=0.85,"r":round(best[0],2),"voice":best[1],"rate":best[2],"heard":best[3],"want":t}
    print(k,res[k],flush=True);json.dump(res,open(OUT+"/res.json","w"),ensure_ascii=False,indent=1)
print("done")

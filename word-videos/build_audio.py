import json,sys,subprocess,os,numpy as np,scipy.io.wavfile as wav,torch
torch.jit.script=lambda f=None,*a,**k:f
from transformers import AutoTokenizer
from transformers.models.vits.modeling_vits import VitsModel
S=json.load(open(sys.argv[1]));B="build/"+S["id"];os.makedirs(B,exist_ok=True)
SR=44100
MID="binbin123/mms-tts-uig-script_arabic-ug20"
tok=AutoTokenizer.from_pretrained(MID);m=VitsModel.from_pretrained(MID)
def sh(*a):subprocess.run(a,check=True,capture_output=True)
def ug(text,f):
    torch.manual_seed(1)
    with torch.no_grad():x=m(**tok(text,return_tensors="pt")).waveform[0].numpy()
    wav.write(f+".raw.wav",m.config.sampling_rate,x)
def arab(text,voice,f):
    text=S.get("say_m",text) if "Hamed" in voice else S.get("say_f",text)
    sh("edge-tts","--proxy",os.environ["HTTPS_PROXY"],"--voice",voice,"--rate=-10%","--text",text,"--write-media",f+".mp3")
    sh("ffmpeg","-y","-i",f+".mp3",f+".raw.wav")
FX={"nar":"","gpa":"rubberband=tempo=0.9:pitch=0.94,","girl":"rubberband=pitch=1.42,"}
ARV={"nar":"ar-SA-ZariyahNeural","girl":"ar-SA-ZariyahNeural","gpa":"ar-SA-HamedNeural"}
def load(f):
    sr,x=wav.read(f);x=x.astype(np.float32);
    if x.ndim>1:x=x.mean(1)
    return x
events=[];t=0.6;tracks=[]
for li,L in enumerate(S["lines"]):
    t+=L.get("pre",0)
    parts=[];marks=[]
    for si,(kind,text) in enumerate(L["seg"]):
        f=f"{B}/l{li}s{si}"
        if kind=="ug":
            ug(text,f);fx=FX[L["who"]]
        else:
            arab(text,ARV[L["who"]],f);fx=""
        sh("ffmpeg","-y","-i",f+".raw.wav","-af",fx+f"aresample={SR},silenceremove=start_periods=1:start_threshold=-45dB:stop_periods=-1:stop_threshold=-45dB:stop_duration=0.25,loudnorm=I=-18:TP=-2,aresample={SR}","-ac","1",f+".wav")
        x=load(f+".wav")
        if parts:parts.append(np.zeros(int(SR*0.12),np.float32))
        st=sum(len(p) for p in parts)/SR
        parts.append(x);marks.append([kind,round(st,3),round(len(x)/SR,3)])
    y=np.concatenate(parts);d=len(y)/SR
    env=[float(np.sqrt(np.mean(y[i:i+int(SR*.04)]**2))) for i in range(0,len(y),int(SR*.04))]
    mx=max(env) or 1;env=[round(min(1,e/mx*1.3),2) for e in env]
    tracks.append((t,y))
    events.append({"i":li,"who":L["who"],"shot":L["shot"],"t":round(t,3),"d":round(d,3),"sub":L["sub"],"marks":marks,"env":env,"post":L.get("post",0)})
    t+=d+L.get("post",0)+0.45
T=t+2.5
mix=np.zeros(int(SR*T)+SR,np.float32)
for st,y in tracks:
    a=int(st*SR);mix[a:a+len(y)]+=y
mix=np.clip(mix,-1,1)
wav.write(f"{B}/voice.wav",SR,(mix*32767).astype(np.int16))
json.dump({"id":S["id"],"word":S["word"],"meaning":S["meaning"],"distract":S["distract"],"T":round(T,2),"events":events},open(f"{B}/timeline.json","w"),ensure_ascii=False)
print("total",round(T,1),"s",len(events),"lines")

import json,sys,subprocess,os,numpy as np,scipy.io.wavfile as wav
import translit
S=json.load(open(sys.argv[1]));B="build/"+S["id"];os.makedirs(B,exist_ok=True)
SR=44100
def sh(*a):subprocess.run(a,check=True,capture_output=True,stdin=subprocess.DEVNULL)
# Uyghur lines are read by Turkish neural voices from a Turkish-alphabet transliteration
UGV={"nar":("tr-TR-AhmetNeural","-8%","+0Hz"),"gpa":("tr-TR-AhmetNeural","-18%","-14Hz"),"girl":("tr-TR-EmelNeural","-6%","+22Hz")}
def ug(text,f,who):
    v,r,p=UGV[who]
    sh("edge-tts","--proxy",os.environ["HTTPS_PROXY"],"--voice",v,"--rate="+r,"--pitch="+p,"--text",translit.tr(text),"--write-media",f+".mp3")
    sh("ffmpeg","-y","-i",f+".mp3",f+".raw.wav")
def arab(text,voice,f):
    text=S.get("say_m",text) if "Hamed" in voice else S.get("say_f",text)
    sh("edge-tts","--proxy",os.environ["HTTPS_PROXY"],"--voice",voice,"--rate=-10%","--text",text,"--write-media",f+".mp3")
    sh("ffmpeg","-y","-i",f+".mp3",f+".raw.wav")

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
            ug(text,f,L["who"]);fx=""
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

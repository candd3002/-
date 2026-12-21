# second pass for letter names: hear each inside a carrier sentence, try more spellings and both voices
import json,os,difflib
exec(open("ar2.py").read().split("res=json.load")[0])
res=json.load(open(OUT+"/res.json"));A={x["key"]:x for x in json.load(open("build/ar2.json"))}
def var(n):
    b=re.sub(r"[\u064B-\u0652]","",n);return[n+"ْ" if not n.endswith("ْ") else n,b,n]
for k,v in res.items():
    if v["ok"]:continue
    t=v["want"];best=None
    for voice in["ar-SA-ZariyahNeural","ar-SA-HamedNeural"]:
        for text in var(A[k]["cands"][0]):
            for rate in["-10%","-25%"]:
                f=f"{OUT}/tmp/b.mp3";tts(voice,text,rate,f);c=f"{OUT}/tmp/bc.mp3"
                sh("ffmpeg","-y","-i",f"arlib/tmp/pre_{voice}.mp3","-i",f,"-i",f"arlib/tmp/post_{voice}.mp3","-filter_complex","[0:a][1:a][2:a]concat=n=3:v=0:a=1",c)
                h=hear(c);mid=h.replace("الكلمه هي","").replace("انتهي","").replace(" ","")
                r=difflib.SequenceMatcher(None,t,mid).ratio()
                print(k,voice[6:10],text,rate,h,round(r,2),flush=True)
                if best is None or r>best[0]:best=(r,voice,rate,mid,text);os.replace(f,f"{OUT}/{k}.mp3")
                if r>=0.85:break
            if best[0]>=0.85:break
        if best[0]>=0.85:break
    res[k]={"ok":best[0]>=0.85,"r":round(best[0],2),"voice":best[1],"rate":best[2],"heard":best[3],"want":t,"text":best[4],"carrier":1}
    print(k,"OK" if res[k]["ok"] else "FAIL",best,flush=True);json.dump(res,open(OUT+"/res.json","w"),ensure_ascii=False,indent=1)
print("done")

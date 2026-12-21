# Copy verified audio into the app and write app_ug/content.js
import json,os,hashlib,subprocess
os.chdir(os.path.dirname(os.path.abspath(__file__)))
C=json.load(open("content.json"));APP="../app_ug";os.makedirs(APP+"/ug2",exist_ok=True);os.makedirs(APP+"/ar2",exist_ok=True)
R=json.load(open("arlib2/res.json"));miss=[]
def ug(item):
    w=f"build/ugc/{hashlib.md5(item['say'].encode()).hexdigest()}.wav";o=f"{APP}/{item['sa']}.mp3"
    if not os.path.exists(w):miss.append(item['say']);item["sa"]=None;return
    if not os.path.exists(o):subprocess.run(["ffmpeg","-v","error","-y","-i",w,"-ac","1","-b:a","64k",o],check=True)
def ar(item,k):
    key=item[k].split("/")[1]
    if R.get(key,{}).get("ok"):
        o=f"{APP}/ar2/{key}.mp3"
        if not os.path.exists(o):subprocess.run(["ffmpeg","-v","error","-y","-i",f"arlib2/{key}.mp3","-ac","1","-b:a","64k",o],check=True)
    else:item[k]=None
for l in C["letters"]:
    ug(l);ar(l,"na")
    if l["ex"]["audio"].startswith("ar2/"):ar(l["ex"],"audio")
for x in C["harakat"]+C["phrases"]+C["fatiha"]+list(C["guides"].values()):ug(x)
for p in C["phrases"]:ar(p,"aa")
C["hasRec"]=all(os.path.exists(f"{APP}/rec/001{i:03d}.mp3") for i in range(1,8))
open(f"{APP}/content.js","w").write("const C="+json.dumps(C,ensure_ascii=False)+";")
print("missing uyghur:",len(miss));print("letters without name audio:",[l["ch"] for l in C["letters"] if not l["na"]])

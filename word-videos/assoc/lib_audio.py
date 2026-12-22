# Downloads Alafasy ayah audio and makes Arabic edge-tts clips for lib.js items -> app_ug/rec, app_ug/la
import json,os,subprocess,re,urllib.request,time
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","app_ug")
L=json.loads(open(A+"/lib.js").read()[8:-2])
os.makedirs(A+"/la",exist_ok=True)
P=os.environ.get("HTTPS_PROXY","")
for s in L["quran"]:
  recs=[a["rec"] for a in s["ayahs"] if a["rec"]]+([s["one"]["rec"]] if "one" in s else [])
  for r in recs:
    f=f"{A}/{r}.mp3"
    if os.path.exists(f):continue
    for t in range(4):
      try:urllib.request.urlretrieve(f"https://everyayah.com/data/Alafasy_64kbps/{r[4:]}.mp3",f);break
      except Exception as e:print("retry",r,e);time.sleep(3)
    print("rec",r,flush=True)
def tts(text,f,rate="-15%",v="ar-SA-HamedNeural"):
  if os.path.exists(f) and os.path.getsize(f)>1000:return
  for t in range(4):
    r=subprocess.run(["edge-tts","--proxy",P,"--voice",v,"--rate="+rate,"--text",text,"--write-media",f],capture_output=True)
    if r.returncode==0 and os.path.getsize(f)>1000:return
    time.sleep(3)
  print("FAIL",f,r.stderr[-200:])
clean=lambda s:re.sub(r"\s+"," ",re.sub(r"\(.*?\)","",s)).strip()
for h in L["hadith"]:tts(clean(h["ar"]),f"{A}/la/{h['id']}.mp3")
for d in L["dua"]:tts(clean(d["ar"]),f"{A}/la/{d['id']}.mp3")
for n in L["names"]:tts(n["ar"],f"{A}/la/n{n['n']}.mp3","-25%")
for p in L["prophets"]:tts(p["ar"].replace("ﷺ","صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ"),f"{A}/la/p{p['n']}.mp3","-20%")
for m in L.get("teach",[]):
  for st in m["steps"]:
    if st["ar"]:tts(st["ar"],f"{A}/la/{st['id']}.mp3","-25%")
for g in L.get("words",[]):
  for w in g["w"]:tts(w["ar"],f"{A}/la/{w['id']}.mp3","-30%")
print("done")

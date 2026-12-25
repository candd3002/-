# Uyghur speech for lib.js: texts for gen_ug.py (VoxCPM) and attaching finished clips as "ua".
import re,os,hashlib,subprocess
D=os.path.dirname(os.path.abspath(__file__));APP=os.path.join(D,"..","app_ug")
ON=["","بىر","ئىككى","ئۈچ","تۆت","بەش","ئالتە","يەتتە","سەككىز","توققۇز"];TE=["","ئون","يىگىرمە","ئوتتۇز","قىرىق","ئەللىك","ئاتمىش","يەتمىش","سەكسەن","توقسان"]
def num(n):
  n=int(n);w=[]
  if n>=1000:w+=([num(n//1000)] if n//1000>1 else [])+["مىڭ"];n%=1000
  if n>=100:w+=([ON[n//100]] if n//100>1 else [])+["يۈز"];n%=100
  if n>=10:w.append(TE[n//10]);n%=10
  if n:w.append(ON[n])
  return " ".join(w) or "نۆل"
def spk(t):
  t=t.replace("ﷺ","سەللەللاھۇ ئەلەيھى ۋەسەللەم")
  t=re.sub(r"\d+",lambda m:num(m.group()),t)
  t=re.sub(r"[()«»\"]","",t).replace(" - "," ").replace("—","،").replace("–"," ")
  t=re.sub(r"\s+"," ",t).strip()
  if t and t[-1] not in ".؟!":t+="."
  return t
def story(p):
  head=("پەيغەمبىرىمىز مۇھەممەد ﷺ." if p["n"]==25 else f"{p['ug']} ئەلەيھىسسالام.")
  return spk(head+" "+" ".join(p["st"])+" ئىبرەت: "+p["ib"])
def items(L):
  out=[]
  for s in L["quran"]:
    for a in s["ayahs"]:out.append((a,spk(a["mn"])))
  for p in L["prophets"]:out.append((p,story(p)))
  for h in L["hadith"]:out.append((h,spk(h["mn"])))
  for d in L["dua"]:out.append((d,spk(d["mn"])))
  for m in L.get("teach",[]):
    for st in m["steps"]:out.append((st,spk(st["t"]+". "+st["d"])))
  for g in L.get("words",[]):
    for w in g["w"]:out.append((w,spk(w["mn"])))
  return out
def texts(L):
  seen=[];[seen.append(t) for _,t in items(L) if t not in seen];return seen
def attach(L):
  os.makedirs(APP+"/ug3",exist_ok=True);n=0
  for it,t in items(L):
    h=hashlib.md5(t.encode()).hexdigest();w=f"{D}/build/ugc/{h}.wav";o=f"{APP}/ug3/{h[:12]}.mp3"
    if os.path.exists(w):
      if not os.path.exists(o):subprocess.run(["ffmpeg","-v","error","-y","-i",w,"-ac","1","-b:a","64k",o],check=True)
      it["ua"]="ug3/"+h[:12];n+=1
  return n

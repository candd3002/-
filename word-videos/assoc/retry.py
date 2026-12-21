# second pass for words the first verification missed: more spellings, both voices
import sys,os,json;sys.argv=[sys.argv[0],"verify_words.json","arlib"]
exec(open("verify.py").read().split("res=json.load")[0])
R={"fil":(["فِيلٌ","الْفِيلُ","فِيلًا"],["فيل","الفيل"]),
   "qalam":(["قَلَمٌ","الْقَلَمُ","قَلَمًا"],["قلم","القلم"]),
   "hayat":(["حَيَاةٌ","حَيَاةً"],["حياه","حياة"]),
   "rahma":(["رَحْمَةٌ","رَحْمَةً"],["رحمه"])}
res=json.load(open(f"{OUT}/verified.json"))
for id,(cands,acc) in R.items():
  ok=None
  for v in["ar-SA-ZariyahNeural","ar-SA-HamedNeural"]:
    for text in cands:
      for rate in["-10%","-20%"]:
        f=f"{OUT}/tmp/r.mp3";tts(v,text,rate,f);c=f"{OUT}/tmp/rc.mp3"
        sh("ffmpeg","-y","-i",f"{OUT}/tmp/pre_{v}.mp3","-i",f,"-i",f"{OUT}/tmp/post_{v}.mp3","-filter_complex","[0:a][1:a][2:a]concat=n=3:v=0:a=1",c)
        hs=[hear(c,m) for m in models];print(id,v[6:10],text,rate,hs,flush=True)
        if all(any(a in h.split()[:2] for a in [norm(x) for x in acc]) for h in hs):ok=[text,rate,v];os.replace(f,f"{OUT}/{id}_f.mp3");break
      if ok:break
    if ok:break
  res[id+"_f"]={"ok":bool(ok),"text":ok and ok[0],"rate":ok and ok[1],"voice":ok and ok[2]};print(id,"OK" if ok else "FAIL",ok,flush=True)
  json.dump(res,open(f"{OUT}/verified.json","w"),ensure_ascii=False,indent=1)

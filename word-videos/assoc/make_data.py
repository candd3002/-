# Writes app_ug/data.js from ug.json: only lessons (groups) whose 10 word videos + intro + test are all in app_ug/videos.
import json,os
D=os.path.dirname(os.path.abspath(__file__));V=os.path.join(D,"..","app_ug","videos")
W=json.load(open(os.path.join(D,"ug.json")));TH={}
ok=lambda f:os.path.exists(os.path.join(V,f+".mp4"))
for g in sorted({w["group"] for w in W}):
  ws=[w for w in W if w["group"]==g]
  if ok(f"intro_{g}") and ok(f"test_{g}") and all(ok("w_"+w["id"]) for w in ws):TH[str(g)]=ws[0]["theme"]
out=[{k:w[k] for k in ("id","word","read","link","meaning","sentence","group")} for w in W if str(w["group"]) in TH]
open(os.path.join(D,"..","app_ug","data.js"),"w").write("const DATA="+json.dumps({"words":out,"themes":TH},ensure_ascii=False)+";")
print("lessons:",list(TH),"words:",len(out))

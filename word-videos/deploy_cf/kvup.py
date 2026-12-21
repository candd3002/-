import os,json,base64,subprocess,sys,hashlib
A="f788794958a05e7bd2bbf055f4c63127";NS="12e38df9d2dd4ed2854c2b8949781d78"
root="deploy";files=[]
for d,_,fs in os.walk(root):
  for f in fs: p=os.path.join(d,f);files.append((os.path.relpath(p,root).replace(os.sep,"/"),p))
only=set(sys.argv[1:])
if only: files=[x for x in files if x[0] in only]
batch=[];size=0;n=0
def flush():
  global batch,size,n
  if not batch: return
  open("kvb.json","w").write(json.dumps(batch))
  r=subprocess.run(["curl","-s","-m","300","-X","PUT","-H","Authorization: Bearer x","-H","Content-Type: application/json",f"https://api.cloudflare.com/client/v4/accounts/{A}/storage/kv/namespaces/{NS}/bulk","--data-binary","@kvb.json"],capture_output=True,text=True)
  d=json.loads(r.stdout);n+=len(batch);print(d["success"],len(batch),n,d.get("errors"),flush=True);batch=[];size=0
for k,p in files:
  b=open(p,"rb").read()
  e=base64.b64encode(b).decode()
  if size+len(e)>40_000_000: flush()
  batch.append({"key":k,"value":e,"base64":True});size+=len(e)
flush()

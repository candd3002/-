# deploy worker "momin" with some files embedded in the script (used while KV writes are capped); others from KV
import json,subprocess,sys,os
A="f788794958a05e7bd2bbf055f4c63127";NS="12e38df9d2dd4ed2854c2b8949781d78";D="/tmp/claude-0/s/431312078139/scratchpad/deploy";E="/tmp/claude-0/s/431312078139/scratchpad/emb"
paths=[l.strip() for l in open(sys.argv[1]) if l.strip()]
base=open("/tmp/claude-0/s/431312078139/scratchpad/worker/index.js").read()
imp="".join(f'import f{i} from "./f{i}.bin";\n' for i in range(len(paths)))
mp="const EMB={"+",".join(f'{json.dumps(p)}:f{i}' for i,p in enumerate(paths))+"};\n"
code=imp+mp+base.replace('const buf=await env.SITE.get(','const buf=EMB[p]?EMB[p]:await env.SITE.get(')
assert "EMB[p]?" in code
open(E+"/index.js","w").write(code)
meta={"main_module":"index.js","compatibility_date":"2024-09-01","bindings":[{"type":"kv_namespace","name":"SITE","namespace_id":NS}]}
open(E+"/meta.json","w").write(json.dumps(meta))
args=["curl","-s","-X","PUT","-H","Authorization: Bearer x",f"https://api.cloudflare.com/client/v4/accounts/{A}/workers/scripts/momin","-F",f"metadata=@{E}/meta.json;type=application/json","-F",f"index.js=@{E}/index.js;type=application/javascript+module"]
for i,p in enumerate(paths): args+=["-F",f"f{i}.bin=@{D}/{p};filename=f{i}.bin;type=application/octet-stream"]
r=subprocess.run(args,capture_output=True,text=True);d=json.loads(r.stdout);print(d["success"],d.get("errors"))

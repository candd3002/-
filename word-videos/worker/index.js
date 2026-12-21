const T={html:"text/html; charset=utf-8",js:"text/javascript; charset=utf-8",css:"text/css; charset=utf-8",json:"application/manifest+json",svg:"image/svg+xml",png:"image/png",jpg:"image/jpeg",mp3:"audio/mpeg",mp4:"video/mp4",woff2:"font/woff2"};
function prayTimes(date,lat,lng,o){o=Object.assign({fajr:18,isha:17,asr:2},o||{});
  const rad=Math.PI/180,dsin=d=>Math.sin(d*rad),dcos=d=>Math.cos(d*rad),dtan=d=>Math.tan(d*rad),darcsin=x=>Math.asin(x)/rad,darccos=x=>Math.acos(Math.max(-1,Math.min(1,x)))/rad,darctan2=(y,x)=>Math.atan2(y,x)/rad,darccot=x=>Math.atan(1/x)/rad,fix=(a,b)=>{a=a-b*Math.floor(a/b);return a<0?a+b:a};
  const y=date.getFullYear(),m=date.getMonth()+1,d=date.getDate();let Y=y,M=m;if(M<=2){Y-=1;M+=12}const A=Math.floor(Y/100),B=2-A+Math.floor(A/4);
  const jd=Math.floor(365.25*(Y+4716))+Math.floor(30.6001*(M+1))+d+B-1524.5-lng/360;
  const sun=t=>{const D=jd+t-2451545,g=fix(357.529+.98560028*D,360),q=fix(280.459+.98564736*D,360),L=fix(q+1.915*dsin(g)+.020*dsin(2*g),360),e=23.439-.00000036*D,RA=fix(darctan2(dcos(e)*dsin(L),dcos(L))/15,24);return{dec:darcsin(dsin(e)*dsin(L)),eqt:q/15-RA}};
  const noon=t=>fix(12-sun(t).eqt,24);
  const ang=(a,t,ccw)=>{const s=sun(t),T=darccos((-dsin(a)-dsin(s.dec)*dsin(lat))/(dcos(s.dec)*dcos(lat)))/15;return noon(t)+(ccw?-T:T)};
  const asr=(f,t)=>{const s=sun(t);return ang(-darccot(f+dtan(Math.abs(lat-s.dec))),t)};
  const tz=-date.getTimezoneOffset()/60,adj=h=>h+tz-lng/15;
  const r={fajr:adj(ang(o.fajr,5/24,1)),sunrise:adj(ang(.833,6/24,1)),dhuhr:adj(noon(12/24))+1/60,asr:adj(asr(o.asr,13/24)),maghrib:adj(ang(.833,18/24))+1/60,isha:adj(ang(o.isha,18/24))};
  const out={};for(const k in r){const h=r[k];if(!isFinite(h)){out[k]=null;continue}const dt=new Date(y,m-1,d,0,0,0);dt.setSeconds(Math.round(h*3600));out[k]=dt}return out}

/* ---------- adhan push (Web Push, VAPID, no payload) ---------- */
const b64u=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const PUB="BMvC-0vaq4fw9dG3znNnihvYHVthj-5sccE5zlIm-RPb_d8lL7cY27QvGVxGuPkLocIL6aWe-2PV1H9sOqb-NWw";
async function vapid(env,aud){const k=await crypto.subtle.importKey("jwk",JSON.parse(env.VAPID),{name:"ECDSA",namedCurve:"P-256"},false,["sign"]);
  const enc=o=>b64u(new TextEncoder().encode(JSON.stringify(o)));const un=enc({typ:"JWT",alg:"ES256"})+"."+enc({aud,exp:Math.floor(Date.now()/1000)+12*3600,sub:"https://momin.llemurmf.workers.dev/"});
  const sig=await crypto.subtle.sign({name:"ECDSA",hash:"SHA-256"},k,new TextEncoder().encode(un));return `vapid t=${un}.${b64u(sig)}, k=${PUB}`}
const getSubs=async env=>JSON.parse(await env.SITE.get("_push/subs")||"{}");
async function sub(req,env){if(req.method!=="POST")return new Response("no",{status:405});
  let d;try{d=await req.json()}catch(e){return new Response("bad",{status:400})}
  const e=d&&d.sub&&d.sub.endpoint;if(!e||!/^https:\/\//.test(e))return new Response("bad",{status:400});
  const S=await getSubs(env);
  if(d.off)delete S[e];else S[e]={lat:Math.round(+d.lat*100)/100,lng:Math.round(+d.lng*100)/100,on:d.on||[1,1,1,1,1],t:Date.now()};
  if(Object.keys(S).length>5000)return new Response("full",{status:503});
  try{await env.SITE.put("_push/subs",JSON.stringify(S))}catch(x){return new Response("busy",{status:503})}return new Response(JSON.stringify({ok:1}),{headers:{"content-type":"application/json"}})}
async function tick(env){const S=await getSubs(env),now=Date.now(),K=["fajr","dhuhr","asr","maghrib","isha"];let gone=0;
  const jobs=[];
  for(const [e,s] of Object.entries(S)){if(!isFinite(s.lat))continue;
    let hit=false;for(const dd of [-1,0,1]){const d=new Date(now+dd*864e5);const P=prayTimes(new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())),s.lat,s.lng);
      K.forEach((k,i)=>{if((s.on||[])[i]===0)return;const t=P[k];if(t&&t.getTime()<=now&&now-t.getTime()<60000)hit=true})}
    if(!hit)continue;
    jobs.push((async()=>{try{const aud=new URL(e).origin;const r=await fetch(e,{method:"POST",headers:{TTL:"1800",Urgency:"high",Authorization:await vapid(env,aud),"Content-Length":"0"}});
      if(r.status===404||r.status===410){delete S[e];gone++}}catch(x){}})())}
  await Promise.all(jobs);if(gone)try{await env.SITE.put("_push/subs",JSON.stringify(S))}catch(x){}}
export default{async scheduled(ev,env,ctx){ctx.waitUntil(tick(env))},
async fetch(req,env){
 const u0=new URL(req.url);if(u0.pathname.startsWith("/_push"))return new Response("Not found",{status:404});if(u0.pathname==="/api/sub")return sub(req,env);if(u0.pathname==="/api/vapid")return new Response(PUB);

 const u=new URL(req.url);let p=decodeURIComponent(u.pathname).replace(/^\/+/,"");
 if(!p||p.endsWith("/"))p+="index.html";if(p==="index.html")p="main.html";
 const ext0=p.split(".").pop().toLowerCase(),fresh=/^(html|js|json)$/.test(ext0);
 const buf=await env.SITE.get(p,fresh?{type:"arrayBuffer"}:{type:"arrayBuffer",cacheTtl:3600});
 if(!buf)return new Response("Not found",{status:404});
 const ext=p.split(".").pop().toLowerCase(),n=buf.byteLength;
 const h={"content-type":T[ext]||"application/octet-stream","accept-ranges":"bytes","cache-control":/^(html|js|json)$/.test(ext)?"no-cache":"public, max-age=604800"};
 const r=req.headers.get("range");
 if(r){const m=/bytes=(\d*)-(\d*)/.exec(r);let s,e;
  if(!m)return new Response(buf,{headers:h});
  if(m[1]===""){s=Math.max(0,n-+m[2]);e=n-1}else{s=+m[1];e=m[2]===""?n-1:Math.min(+m[2],n-1)}
  if(s>e||s>=n)return new Response(null,{status:416,headers:{"content-range":`bytes */${n}`}});
  return new Response(buf.slice(s,e+1),{status:206,headers:{...h,"content-range":`bytes ${s}-${e}/${n}`,"content-length":String(e-s+1)}})}
 return new Response(req.method==="HEAD"?null:buf,{headers:{...h,"content-length":String(n)}})}};

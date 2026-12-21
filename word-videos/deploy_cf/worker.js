const T={html:"text/html; charset=utf-8",js:"text/javascript; charset=utf-8",css:"text/css; charset=utf-8",json:"application/manifest+json",svg:"image/svg+xml",png:"image/png",jpg:"image/jpeg",mp3:"audio/mpeg",mp4:"video/mp4",woff2:"font/woff2"};
export default{async fetch(req,env){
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

/* Live fire for the app design: one small WebGL canvas draws every flame and each place gets a copy.
   It burns on the price line, on a trade in profit, on the strongest market and across the screen (opening, new colour). */
(function(){
const R=document.documentElement, qa=(s,r)=>[...(r||document).querySelectorAll(s)], tf=f=>{ try{ return f(); }catch(e){ return null; } };
const mode=()=>{ const v=tf(()=>localStorage.getItem('px-fire')); return v==='theme'||v==='off'?v:'real'; };
const still=()=>!R.classList.contains('nr')||R.dataset.axmotion==='off'||R.classList.contains('still')||matchMedia('(prefers-reduced-motion: reduce)').matches;
const FS=`precision highp float;uniform vec2 r;uniform float q,t,m,k,h,a;uniform vec3 c1,c2,c3,c4;uniform sampler2D L;
float H(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
float F(vec2 p){float v=0.,b=.5;for(int i=0;i<4;i++){v+=b*N(p);p=p*2.03+vec2(7.1,3.7);b*=.5;}return v;}
vec3 C(float f){return f<.4?mix(c1,c2,f/.4):f<.75?mix(c2,c3,(f-.4)/.35):mix(c3,c4,(f-.75)/.25);}
float flame(float x,float y,float z){float v=y/z;vec2 p=vec2(x/(z*.5),y/(z*.95)-t*1.55);p.x+=(F(p*.9+vec2(3.,-t*.5))-.5)*1.5*clamp(v,0.,1.);float g=.38+.95*N(vec2(x/(z*.42),t*1.1));return F(p*1.9)*1.5+.2-v/g*1.05;}
float ember(vec2 p,float s){p.y-=t*34.;p.x+=sin(p.y*.05+t)*4.;vec2 i=floor(p/s),f=fract(p/s)-.5;float n=H(i);vec2 o=(vec2(H(i+3.),H(i+7.))-.5)*.6;return n>.72?smoothstep(.075,.0,length(f-o))*(.4+.6*sin(t*9.+n*40.)):0.;}
void main(){vec2 p=gl_FragCoord.xy/q,s=r/q;float f=0.,al=0.;vec3 c=vec3(0);
 if(m<1.5){float x=p.x/s.x,y=p.y,z=h,e=1.,o=0.;
  if(m>.5){vec4 l=texture2D(L,vec2(x,.5));float b=(l.r*255.*256.+l.g*255.)/65535.*s.y;y=p.y-b;e=mix(.34,1.,pow(x,1.7))*smoothstep(k+.001,k-.05,x);z=h*max(e,.05);o=1.;}
  else{e=smoothstep(0.,min(.12,9./s.x),x)*smoothstep(0.,min(.12,9./s.x),1.-x);z=h*(.55+.45*e);}
  if(y>-2.){f=flame(p.x,max(y,0.),z);f*=e>0.?1.:0.;al=smoothstep(.1,.5,f)*smoothstep(0.,.12,e)*mix(1.,.8,o);c=C(clamp(f*.95,0.,1.));
   float w=ember(vec2(p.x,y),30.)*smoothstep(z*2.6,z*.3,y)*smoothstep(0.,.3,e);c=mix(c,c3,w*(1.-al));al=max(al,w);
   float gl=exp(-max(y,0.)/(z*.7))*.3*smoothstep(0.,.3,e);c=mix(c2,c,clamp(al/(al+gl+.001),0.,1.));al=al+gl*(1.-al);}
  al*=smoothstep(s.y,s.y-6.,p.y);}
 else{float y=p.y/s.y;vec2 u=p/s.x;float n=F(vec2(u.x*5.,u.y*3.2-t*2.2)),n2=F(vec2(u.x*11.+9.,u.y*6.-t*3.4));
  float d=min(k*3.-.25+(n-.5)*.5+(n2-.5)*.16-y,y-(k*3.-1.75+(n-.5)*.42+(n2-.5)*.14));al=smoothstep(0.,.035,d);float g=1.-smoothstep(0.,.42,d);f=g*.62+(n2-.45)*.95*(.3+g)+.1;c=C(clamp(f,0.,1.));c=mix(c1*.32,c,clamp(g*1.5+n2*.35,0.,1.));
  float w=ember(p*vec2(1.),46.)*smoothstep(-.35,0.,d);c=mix(c,c4,w);al=max(al,w);}
 al*=a;gl_FragColor=vec4(c*al,al);}`;
let G=null,P=null,U={},T=null,dead=false; const cv=document.createElement('canvas');
function boot(){ if(G||dead) return !!G; const g=tf(()=>cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,powerPreference:'low-power'})); if(!g){ dead=true; return false; }
  const mk=(ty,s)=>{ const o=g.createShader(ty); g.shaderSource(o,s); g.compileShader(o); return o; }; P=g.createProgram(); g.attachShader(P,mk(g.VERTEX_SHADER,'attribute vec2 v;void main(){gl_Position=vec4(v,0.,1.);}')); g.attachShader(P,mk(g.FRAGMENT_SHADER,FS)); g.linkProgram(P);
  if(!g.getProgramParameter(P,g.LINK_STATUS)){ dead=true; return false; } g.useProgram(P); g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer()); g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(P,0,'v'); g.vertexAttribPointer(g.getAttribLocation(P,'v'),2,g.FLOAT,false,0,0);
  'r q t m k h a c1 c2 c3 c4 L'.split(' ').forEach(n=>U[n]=g.getUniformLocation(P,n)); T=g.createTexture(); g.bindTexture(g.TEXTURE_2D,T); [[g.TEXTURE_MIN_FILTER,g.NEAREST],[g.TEXTURE_MAG_FILTER,g.NEAREST],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]].forEach(v=>g.texParameteri(g.TEXTURE_2D,v[0],v[1])); cv.width=8; cv.height=8;
  cv.addEventListener('webglcontextlost',e=>{ e.preventDefault(); G=null; dead=true; qa('.fr').forEach(c=>c.remove()); }); G=g; return true; }
let pal=null,pk=''; function colours(){ const k=mode()+R.dataset.acc; if(k===pk&&pal) return pal; pk=k; const s=getComputedStyle(R), h=n=>{ const c=s.getPropertyValue(n).trim().replace('#',''); return c.length===6?[0,2,4].map(i=>parseInt(c.slice(i,i+2),16)/255):null; };
  const t=mode()==='theme'&&h('--a1')&&h('--a2')&&h('--a3'); return pal=t?[h('--a3'),h('--a2').map(v=>v*.92),h('--a1'),[1,1,1]]:[[.62,.05,.03],[1,.33,.04],[1,.74,.22],[1,.96,.78]]; }
const t0=performance.now(); let q=.62, slow=0;
function draw(to,o){ if(!boot()) return; const g=G, w=Math.max(2,Math.round(o.w*(o.q||q))), h=Math.max(2,Math.round(o.H*(o.q||q))); if(cv.width<w) cv.width=w; if(cv.height<h) cv.height=h; g.viewport(0,0,w,h); g.enable(g.SCISSOR_TEST); g.scissor(0,0,w,h); g.clearColor(0,0,0,0); g.clear(g.COLOR_BUFFER_BIT);
  g.uniform2f(U.r,w,h); g.uniform1f(U.q,o.q||q); g.uniform1f(U.t,((performance.now()-t0)/1000)%900+(o.s||0)); g.uniform1f(U.m,o.m||0); g.uniform1f(U.k,o.k==null?1:o.k); g.uniform1f(U.h,o.h||30); g.uniform1f(U.a,o.a==null?1:o.a); colours().forEach((c,i)=>g.uniform3f(U['c'+(i+1)],c[0],c[1],c[2]));
  if(o.L) g.texImage2D(g.TEXTURE_2D,0,g.RGBA,256,1,0,g.RGBA,g.UNSIGNED_BYTE,o.L);
  g.drawArrays(g.TRIANGLES,0,3); if(to.width!==w||to.height!==h){ to.width=w; to.height=h; } const x=to.getContext('2d'); x.globalCompositeOperation='copy'; x.drawImage(cv,0,cv.height-h,w,h,0,0,w,h); }
// the line as a texture: its height for each of 256 columns, counted from the bottom
const tex=new Uint8Array(1024); function line(Pt,W,H){ let j=1; for(let i=0;i<256;i++){ const x=(i+.5)/256*W; while(j<Pt.length-1&&Pt[j][0]<x) j++; const a=Pt[j-1],b=Pt[j],u=Math.max(0,Math.min(1,(x-a[0])/((b[0]-a[0])||1))),y=a[1]+(b[1]-a[1])*u*u*(3-2*u),v=Math.max(0,Math.min(65535,Math.round((1-y/H)*65535))); tex[i*4]=v>>8; tex[i*4+1]=v&255; } return tex; }

/* where it burns now. Each entry: host element, where the canvas goes, and how to draw it */
const el=(id)=>{ const c=document.createElement('canvas'); c.className='fr '+id; c.setAttribute('aria-hidden','true'); return c; };
const pool={}; let spots=[];
function scan(){ const L=[], add=(key,host,o)=>{ const c=pool[key]||(pool[key]=el(o.c)); if(c.parentNode!==host) (o.first?host.prepend(c):host.appendChild(c)); L.push({key,c,host,o}); };
  const HC=window.__nrHC, hc=document.getElementById('hCv'); if(hc&&HC&&HC.P) add('line',hc.parentNode,{c:'f-line',first:1,m:1,like:hc});
  const ns=document.querySelector('.nin:not(.out) svg'); if(ns) add('nin',ns.parentNode,{c:'f-nin',first:1,m:2,like:ns});
  qa('.path-r').forEach((p,i)=>{ const u=p.querySelector('em')&&p.querySelector('i.up'); if(!u||i>5) return; const w=parseFloat(u.style.width)||0; if(w<4) return; add('p'+i,p,{c:'f-path',first:1,x:parseFloat(u.style.left)||0,w,h:p.parentNode.classList.contains('big')?26:19}); });
  const cap=document.querySelector('#pcap.on'); if(cap&&cap.querySelector('b.up')){ const u=cap.querySelector('.cp u'); add('cap',cap,{c:'f-cap',first:1,x:0,w:parseFloat(u&&u.style.width)||50,h:24}); }
  ['#hMap','.pg .heat'].forEach((s,i)=>{ const b=document.querySelector(s); if(!b) return; let t=null,mx=.25; qa(':scope a',b).forEach(e=>{ const c=e.dataset.a&&tf(()=>window.__rx.api.change24(e.dataset.a)); if(c>mx){ mx=c; t=e; } }); if(t) add('map'+i,t,{c:'f-map',first:1,h:20}); });
  const th=document.querySelector('.thp'); if(th) add('th',th,{c:'f-map',first:0,h:44});
  spots.forEach(s=>{ if(!L.some(n=>n.key===s.key)) s.c.remove(); });
  L.forEach(s=>{ const o=s.o; if(o.w!=null){ s.c.style.left=o.x+'%'; s.c.style.width=o.w+'%'; } s.w=s.c.clientWidth; s.H=s.c.clientHeight; const b=s.c.getBoundingClientRect(); s.see=b.bottom>0&&b.top<innerHeight&&s.w>3&&s.H>3; }); spots=L; }
let fade=1;
function paint(){ spots.forEach((s,i)=>{ if(!s.see) return; if(s.c.parentNode!==s.host||!s.host.isConnected){ s.see=false; last=0; return; } const o=s.o, d={w:s.w,H:s.H,h:o.h,s:i*13.7,m:0};
    if(o.m===1){ const HC=window.__nrHC; if(!HC||!HC.P) return; fade+=((HC.sel!=null?.12:1)-fade)*.25; d.m=1; d.k=HC.k; d.h=62; d.a=fade; d.L=line(HC.P,s.w,s.H); }
    if(o.m===2){ const p=[62,55,66,48,58,40,52,45,60,36,44,28,38,22].map((y,i)=>[(i/13*330+30)/390*s.w,y*2/170*s.o.like.getBoundingClientRect().height]); d.m=1; d.k=Math.min(1,(performance.now()-(s.t=s.o.like._t||(s.o.like._t=performance.now())))/1100); d.h=70; d.L=line(p,s.w,s.H); }
    draw(s.c,d); }); }
let last=0,prev=0; function loop(n){ requestAnimationFrame(loop); if(document.hidden||n-prev<30||W) return; if(mode()==='off'||still()||dead){ if(spots.length){ spots.forEach(s=>s.c.remove()); spots=[]; } prev=n+400; return; }
  prev=n; if(n-last>220||!last){ last=n; tf(scan); } if(!spots.length) return; const a=performance.now(); tf(paint); slow=slow*.95+(performance.now()-a)*.05; if(slow>11&&q>.36){ q*=.8; slow=5; } }
new MutationObserver(()=>{ if(spots.some(s=>s.c.parentNode!==s.host||!s.host.isConnected)) tf(scan); }).observe(document.body,{childList:true,subtree:true});
requestAnimationFrame(loop);

/* the whole screen burns once: the change happens behind the flames */
let W=null; function wall(mid){ if(mode()==='off'||still()||W||!boot()){ mid&&mid(); return false; } const c=el('f-wall'), w=innerWidth, H=innerHeight; document.body.appendChild(c); W=c; const s=performance.now(); let done=false; const swap=()=>{ if(!done){ done=true; tf(mid); } };
  const go=n=>{ const k=Math.min(1,Math.max(0,(n-s)/1650)); if(k>=.5) swap(); if(k>=1){ c.remove(); W=null; return; } tf(()=>draw(c,{w,H,m:2,k,q:Math.min(.5,q)})); requestAnimationFrame(go); }; requestAnimationFrame(go); setTimeout(()=>{ swap(); if(W===c){ c.remove(); W=null; } },4000); return true; }

/* sparks where the finger lands */
let S=[],sc=null,sr=0; function sparks(x,y,n){ if(mode()==='off'||still()) return; if(!sc){ sc=el('f-spk'); document.body.appendChild(sc); } const C=colours(); for(let i=0;i<n;i++){ const g=-Math.PI/2+(Math.random()-.5)*2.5, v=50+Math.random()*170; S.push({x,y,u:Math.cos(g)*v,v:Math.sin(g)*v,l:0,d:.45+Math.random()*.6,r:.8+Math.random()*1.5,c:C[Math.random()<.35?3:Math.random()<.6?2:1]}); } if(!sr){ let p=performance.now(); const go=t=>{ const e=Math.min(.04,(t-p)/1000), z=Math.min(2,devicePixelRatio||1), x=sc.getContext('2d'); p=t; if(sc.width!==innerWidth*z||sc.height!==innerHeight*z){ sc.width=innerWidth*z; sc.height=innerHeight*z; } x.setTransform(z,0,0,z,0,0); x.clearRect(0,0,innerWidth,innerHeight); x.globalCompositeOperation='lighter'; x.lineCap='round'; S=S.filter(s=>(s.l+=e)<s.d);
      S.forEach(s=>{ s.v+=190*e; s.u*=.985; s.x+=s.u*e; s.y+=s.v*e; const a=1-s.l/s.d; x.strokeStyle=`rgba(${s.c.map(v=>Math.round(v*255)).join(',')},${a.toFixed(2)})`; x.lineWidth=s.r*(.5+a); x.beginPath(); x.moveTo(s.x,s.y); x.lineTo(s.x-s.u*.035,s.y-s.v*.035); x.stroke(); }); sr=S.length?requestAnimationFrame(go):0; if(!sr) x.clearRect(0,0,innerWidth,innerHeight); }; sr=requestAnimationFrame(go); } }
let dn=null; addEventListener('pointerdown',e=>{ dn=[e.clientX,e.clientY]; },{passive:true,capture:true}); addEventListener('click',e=>{ if(e.isTrusted===false&&!window.__fireTest) return; const t=e.target.closest&&e.target.closest('a,button'); if(t&&(e.clientX||e.clientY)) sparks(e.clientX,e.clientY,t.matches('.btnp,.feat a,#bnav a')?26:15); },true);
window.__fire={ on:()=>mode()!=='off'&&!still()&&!dead, mode, wall, sparks, set:v=>{ tf(()=>localStorage.setItem('px-fire',v)); pal=null; last=0; prev=0; } };
})();

/* The living part of the home header. px-fx picks it: bar (a gold bar in 3D), dust (gold dust that draws the price), silk (moving satin). */
(function(){
const R=document.documentElement, tf=f=>{ try{ return f(); }catch(e){ return null; } }, cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const mode=()=>{ const v=tf(()=>localStorage.getItem('px-fx')); return v==='bar'||v==='dust'||v==='silk'?v:''; };
const still=()=>!R.classList.contains('nr')||R.dataset.axmotion==='off'||R.classList.contains('still')||matchMedia('(prefers-reduced-motion: reduce)').matches;
const HEAD='precision highp float;uniform vec2 r,u;uniform float t,a;uniform vec3 c0,c1,c2,c3;uniform sampler2D T;';
const SRC={ silk:HEAD+`
float hgt(vec2 p){float s=0.;p*=1.15;p+=.55*sin(p.yx*vec2(1.7,1.3)+vec2(t*.21,-t*.17));p+=.35*sin(p.yx*vec2(2.9,2.3)+vec2(-t*.16,t*.23)+1.7);s=sin(p.x*2.1+p.y*1.4+t*.2)*.6+sin(p.x*3.7-p.y*2.2-t*.13+2.)*.28+sin(p.y*5.1+p.x*1.7+t*.17)*.12;return s;}
void main(){vec2 uv=gl_FragCoord.xy/r,p=(gl_FragCoord.xy-r*.5)/r.x*2.4;float e=.012,h=hgt(p);vec3 n=normalize(vec3(h-hgt(p+vec2(e,0)),h-hgt(p+vec2(0,e)),e*1.5));
 vec3 l=normalize(vec3(-.45+u.x*.5,.75,.55));float d=max(dot(n,l),0.),s=pow(max(dot(reflect(-l,n),vec3(0,0,1)),0.),14.),s2=pow(max(dot(n,normalize(vec3(.7,-.2,.6))),0.),5.);
 vec3 c=mix(c0*.55,c3,smoothstep(.05,.75,d));c=mix(c,c2,smoothstep(.45,1.05,d)*.62);c+=c1*s*.6+c3*s2*.35;
 c*=.72;float m=smoothstep(.02,.6,uv.y)*a;gl_FragColor=vec4(c*m,m);}`,
bar:HEAD+`
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);} uniform vec2 g;
vec3 loc(vec3 p){p.yz*=rot(-g.y);p.xz*=rot(g.x);return p;}
float map(vec3 q){vec3 p=loc(q);float k=1.+(p.y+.3)*.36;vec3 s=vec3(p.x+.0,p.y,p.z);s.x=sign(s.x)*(abs(s.x)+(p.y)*.26);s.z=sign(s.z)*(abs(s.z)+(p.y)*.26);vec3 d=abs(s)-vec3(1.18,.27,.52);float b=length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.)-.055;
 vec3 e=abs(vec3(s.x,p.y-.36,s.z))-vec3(.98,.07,.33);float c=length(max(e,0.))+min(max(e.x,max(e.y,e.z)),0.)-.03;return max(b,-c)*.86;}
vec3 env(vec3 d){float y=d.y;vec3 c=mix(vec3(.05,.035,.04),vec3(.30,.24,.24),smoothstep(-.5,.9,y));
 c+=vec3(1.75,1.6,1.35)*smoothstep(.62,.8,y)*smoothstep(.85,.45,abs(d.x+.15));c+=vec3(2.4)*smoothstep(.16,.05,abs(d.x-.78))*smoothstep(-.5,.1,y);c+=vec3(1.5,1.4,1.4)*smoothstep(.13,.03,abs(d.x+.85))*smoothstep(-.6,.2,y);
 c+=c2*.45*smoothstep(-.05,-.75,y);c+=vec3(1.2)*smoothstep(.05,.0,abs(y-.18))*smoothstep(.2,.8,d.z*-1.);return c;}
void main(){vec2 p=(gl_FragCoord.xy-r*.5)/r.y*2.;vec3 o=vec3(0,.25,5.2),d=normalize(vec3(p.x*.32,p.y*.32-.045,-1));float z=3.4,h=1.,mh=9.;for(int i=0;i<72;i++){h=map(o+d*z);mh=min(mh,h);if(h<.0012||z>7.)break;z+=h*.86;}
 if(z>7.||h>.02){float gl=exp(-dot(p*vec2(.8,1.3),p*vec2(.8,1.3))*2.2)*.34;vec4 b=vec4(vec3(1.,.66,.25)*gl,gl)*.7;float ed=1.-smoothstep(0.,5.2*.64/r.y*1.5,mh);gl_FragColor=mix(b,vec4(.55,.36,.12,1.),ed*.85)*a;return;}
 vec3 q=o+d*z;vec2 e=vec2(.004,0);vec3 n=normalize(vec3(map(q+e.xyy)-map(q-e.xyy),map(q+e.yxy)-map(q-e.yxy),map(q+e.yyx)-map(q-e.yyx)));vec3 L=loc(q);
 if(L.y>.2&&abs(L.x)<.95&&abs(L.z)<.32){vec2 w=vec2(L.x/1.9+.5,L.z/.62+.5);vec2 k=vec2(1./256.,1./84.);float x0=texture2D(T,w).r,gx=texture2D(T,w+vec2(k.x*1.5,0)).r-texture2D(T,w-vec2(k.x*1.5,0)).r,gz=texture2D(T,w+vec2(0,k.y*1.5)).r-texture2D(T,w-vec2(0,k.y*1.5)).r;vec3 b=vec3(gx,0.,gz)*.75;b.xz*=rot(-g.x);b.yz*=rot(g.y);n=normalize(n+b);}
 n=normalize(n+.006*vec3(sin(L.x*31.+L.z*17.),sin(L.z*41.),sin(L.y*37.+L.x*11.)));vec3 rf=reflect(d,n);float f=pow(1.-max(dot(n,-d),0.),4.);vec3 F=mix(vec3(1.,.76,.33),vec3(1.,.93,.75),f);vec3 c=env(rf)*F+vec3(.26,.17,.04)*(.35+.65*max(n.y,0.));
 float sw=smoothstep(.10,.0,abs(L.x*.8+L.y*.5-mod(t*.55,7.)+2.2));c+=vec3(1.,.9,.65)*sw*.5;c=c/(c*.42+.72);c=pow(c,vec3(.9));gl_FragColor=vec4(c,1.)*a;}` };
let G=null,PR={},dead=false; const cv=document.createElement('canvas'), hex=c=>[0,2,4].map(i=>parseInt(c.slice(i,i+2),16)/255);
let P0=null,Pk=''; const pal=()=>{ if(Pk===R.dataset.acc&&P0) return P0; Pk=R.dataset.acc; const s=getComputedStyle(R), h=(n,d)=>{ const c=s.getPropertyValue(n).trim().replace('#',''); return hex(c.length===6?c:d); }; return P0=[h('--n0','0b0508'),h('--a1','ffe3ed'),h('--a2','f08bb8'),h('--a3','8e2a57')]; };
function prog(k){ if(dead) return null; if(!G){ G=tf(()=>cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false})); if(!G){ dead=true; return null; } G.bindBuffer(G.ARRAY_BUFFER,G.createBuffer()); G.bufferData(G.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),G.STATIC_DRAW);
    const e=document.createElement('canvas'); e.width=512; e.height=168; const x=e.getContext('2d'); x.fillStyle='#000'; x.fillRect(0,0,512,168); x.fillStyle='#fff'; x.textAlign='center'; x.textBaseline='middle'; x.filter='blur(1.2px)'; x.font='700 66px "IBM Plex Sans",sans-serif'; x.fillText('FINE GOLD',256,54); x.font='600 58px "IBM Plex Sans",sans-serif'; x.fillText('999.9',256,122); G.bindTexture(G.TEXTURE_2D,G.createTexture()); G.texImage2D(G.TEXTURE_2D,0,G.RGBA,G.RGBA,G.UNSIGNED_BYTE,e); [[G.TEXTURE_MIN_FILTER,G.LINEAR],[G.TEXTURE_MAG_FILTER,G.LINEAR],[G.TEXTURE_WRAP_S,G.CLAMP_TO_EDGE],[G.TEXTURE_WRAP_T,G.CLAMP_TO_EDGE]].forEach(v=>G.texParameteri(G.TEXTURE_2D,v[0],v[1]));
    cv.addEventListener('webglcontextlost',e=>{ e.preventDefault(); dead=true; if(C) C.remove(); }); }
  if(PR[k]) return PR[k]; const p=G.createProgram(); [[G.VERTEX_SHADER,'attribute vec2 v;void main(){gl_Position=vec4(v,0.,1.);}'],[G.FRAGMENT_SHADER,SRC[k]]].forEach(([y,s])=>{ const o=G.createShader(y); G.shaderSource(o,s); G.compileShader(o); if(!G.getShaderParameter(o,G.COMPILE_STATUS)) window.__fxErr=G.getShaderInfoLog(o); G.attachShader(p,o); }); G.bindAttribLocation(p,0,'v'); G.linkProgram(p); if(!G.getProgramParameter(p,G.LINK_STATUS)){ dead=true; return null; } G.enableVertexAttribArray(0); G.vertexAttribPointer(0,2,G.FLOAT,false,0,0); const U={}; 'r u t a c0 c1 c2 c3 g T'.split(' ').forEach(n=>U[n]=G.getUniformLocation(p,n)); return PR[k]={p,U}; }
let C=null,host=null,K='',born=0,q=1,slow=0; const T0=performance.now(), M={x:0,y:0,vx:0,rx:2.9,ry:.72,down:null};
function gl(k,w,h,n){ const p=prog(k); if(!p) return; const U=p.U, W=Math.round(w*q), H=Math.round(h*q); if(cv.width!==W||cv.height!==H){ cv.width=W; cv.height=H; } G.viewport(0,0,W,H); G.clearColor(0,0,0,0); G.clear(G.COLOR_BUFFER_BIT); G.useProgram(p.p); G.uniform2f(U.r,W,H); G.uniform1f(U.t,(n-T0)/1000%600); G.uniform1f(U.a,cl((n-born)/900,0,1)); G.uniform2f(U.u,M.x,M.y); if(U.g) G.uniform2f(U.g,M.rx,M.ry); pal().forEach((c,i)=>U['c'+i]&&G.uniform3f(U['c'+i],c[0],c[1],c[2])); G.drawArrays(G.TRIANGLES,0,3);
  if(C.width!==W||C.height!==H){ C.width=W; C.height=H; } const x=C.getContext('2d'); x.globalCompositeOperation='copy'; x.drawImage(cv,0,0); }

/* gold dust: every grain has its place on the price line and flies to it; some float free */
let D=[],spr=null,sk='',burst=[]; const gauss=()=>(Math.random()+Math.random()+Math.random()-1.5)/1.5;
function sprites(){ if(sk===R.dataset.acc&&spr) return spr; sk=R.dataset.acc; const P=pal(); return spr=[[1,.82,.42],[1,.93,.72],P[2],[1,.7,.25]].map(c=>{ const e=document.createElement('canvas'); e.width=e.height=32; const x=e.getContext('2d'), g=x.createRadialGradient(16,16,0,16,16,16), s=c.map(v=>Math.round(v*255)).join(','); g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(.16,`rgba(${s},1)`); g.addColorStop(.4,`rgba(${s},.28)`); g.addColorStop(1,`rgba(${s},0)`); x.fillStyle=g; x.fillRect(0,0,32,32); return e; }); }
function dust(w,h,n,dt){ const HC=window.__nrHC, hc=document.getElementById('hCv'); if(!HC||!HC.P||!hc) return; const rh=hc.getBoundingClientRect(), rc=C.getBoundingClientRect(), zm=rc.width/w||1, oy=(rh.top-rc.top)/zm, ox=(rh.left-rc.left)/zm, L=HC.P, N=L.length, z=Math.min(2,devicePixelRatio||1);
  if(!D.length) for(let i=0;i<1300;i++){ const f=i>1120, a=Math.random()*6.28, d=120+Math.random()*340; D.push({f,u:Math.random(),x:w/2+Math.cos(a)*d,y:h*.5+Math.sin(a)*d,vx:0,vy:0,o:gauss(),b:Math.random()<.3?1:0,s:f?1.3+Math.random()*3.2:1.1+Math.pow(Math.random(),3)*3.6,c:Math.random()<.5?0:Math.random()<.5?1:Math.random()<.6?2:3,p:Math.random()*6.28,w:.4+Math.random()*.9,fx:Math.random(),fy:Math.random()}); }
  if(C.width!==Math.round(w*z)||C.height!==Math.round(h*z)){ C.width=Math.round(w*z); C.height=Math.round(h*z); } const x=C.getContext('2d'); x.setTransform(z,0,0,z,0,0); x.clearRect(0,0,w,h); x.globalCompositeOperation='lighter'; const S=sprites(), t=(n-born)/1000, pulse=(t*.16)%1.25;
  D.forEach(p=>{ let tx,ty,al; if(p.f){ p.fy-=dt*.018*p.w; if(p.fy<-.03){ p.fy=1.02; p.fx=Math.random(); } tx=(p.fx+Math.sin(t*.4*p.w+p.p)*.03)*w; ty=p.fy*h; al=.55*(.5+.5*Math.sin(t*1.6*p.w+p.p)); }
    else { p.u+=dt*.017*p.w; if(p.u>1){ p.u=0; p.x=ox+L[0][0]-6; p.y=oy+L[0][1]; p.vx=p.vy=0; } const g=p.u*(N-1), i=Math.min(N-2,g|0), k=g-i, e=k*k*(3-2*k), by=L[i][1]+(L[i+1][1]-L[i][1])*e, sp=p.b?26+18*Math.abs(p.o):5; tx=ox+L[i][0]+(L[i+1][0]-L[i][0])*k+Math.sin(t*p.w+p.p)*2; ty=oy+by+(p.b?Math.abs(p.o)*sp*1.7:p.o*sp)+Math.cos(t*1.3*p.w+p.p)*1.6; const gl=Math.max(0,1-Math.abs(p.u-pulse)*9); al=(p.b?.42*(1-Math.abs(p.o)*.6):.8)*(.55+.45*Math.sin(t*2.4*p.w+p.p))+gl*.7; }
    const st=p.f?2:9+p.w*7, ar=cl(t*.8,.12,1); p.vx+=(tx-p.x)*st*dt*ar; p.vy+=(ty-p.y)*st*dt*ar; if(t<2.4&&!p.f){ const sw=(2.4-t)*26*dt; p.vx+=-(p.y-h*.5)*sw*.06; p.vy+=(p.x-w*.5)*sw*.06; }
    if(M.fx!=null){ const dx=p.x-M.fx, dy=p.y-M.fy, d=dx*dx+dy*dy; if(d<4600&&d>1){ const f=(1-d/4600)*2600*dt/Math.sqrt(d); p.vx+=dx*f; p.vy+=dy*f; } }
    const da=Math.pow(p.f?.25:.012,dt); p.vx*=da; p.vy*=da; p.x+=p.vx*dt*9; p.y+=p.vy*dt*9; x.globalAlpha=cl(al*cl(t*1.4,0,1),0,1); const s=p.s*(p.f?1.6:1.7); x.drawImage(S[p.c],p.x-s,p.y-s,s*2,s*2); }); x.globalAlpha=1; }

let prev=0; function loop(n){ requestAnimationFrame(loop); if(document.hidden) return; const m=mode(); const hero=m&&!still()&&!dead&&document.querySelector('.pg.home .hero'); if(!hero){ if(C){ C.remove(); C=host=null; K=''; D=[]; } return; }
  if(n-prev<(m==='dust'?15:30)) return; const dt=Math.min(.04,(n-prev)/1000); prev=n;
  if(host!==hero||K!==m||!C||C.parentNode!==hero){ if(C) C.remove(); C=document.createElement('canvas'); C.className='fx fx-'+m; C.setAttribute('aria-hidden','true'); hero.prepend(C); host=hero; K=m; born=n; D=[]; q=m==='bar'?Math.min(2.4,(devicePixelRatio||1)*1.1):.5; slow=0; }
  const w=C.clientWidth, h=C.clientHeight; if(!w||!h||(scrollY||0)>hero.offsetHeight) return; const a=performance.now();
  if(m==='bar'&&!M.down){ M.vx+=(.42-M.vx)*.03; M.rx+=M.vx*dt; M.ry+=((.62+Math.sin((n-T0)/1900)*.12)-M.ry)*.04; }
  tf(()=>m==='dust'?dust(w,h,n,dt):gl(m,w,h,n)); slow=slow*.95+(performance.now()-a)*.05; if(slow>13&&q>.5&&m==='bar'){ q*=.85; slow=6; } }
requestAnimationFrame(loop);
// the finger: turns the bar, pushes the dust aside, moves the light on the satin
const inHero=e=>host&&e.target.closest&&e.target.closest('.hero'); addEventListener('pointerdown',e=>{ if(!inHero(e)) return; if(K==='bar'&&C){ const b=C.getBoundingClientRect(); if(e.clientX>b.left&&e.clientX<b.right&&e.clientY>b.top&&e.clientY<b.bottom) M.down=[e.clientX,e.clientY]; } },{passive:true});
addEventListener('pointermove',e=>{ if(M.down){ const dx=e.clientX-M.down[0], dy=e.clientY-M.down[1]; M.down=[e.clientX,e.clientY]; M.rx+=dx*.014; M.vx=cl(dx*.9,-9,9); M.ry=cl(M.ry+dy*.008,.1,1.3); } if(host&&inHero(e)){ const b=host.getBoundingClientRect(); const zm=C.getBoundingClientRect().width/(C.clientWidth||1)||1; M.fx=(e.clientX-b.left)/zm; M.fy=(e.clientY-b.top)/zm; M.x=((e.clientX-b.left)/b.width-.5)*2; } },{passive:true}); ['pointerup','pointercancel'].forEach(k=>addEventListener(k,()=>{ M.down=null; M.fx=null; },{passive:true}));
})();

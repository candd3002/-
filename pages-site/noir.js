/* The app's design (html.nr): every main page, the trade capsule above the dock, sheets, search and the chart engine.
   noir.css holds the look. Every number is live app data (window.__rx.api); nothing here is sample data.
   The classic design is untouched and can be chosen in Settings. */
(function(){
'use strict';
const R=document.documentElement, nr=R.classList.contains('nr');

/* ---------- design switch (shown in the classic design; this design has its own row in Settings) ---------- */
if(!nr){ (window.BS_PLUGINS=window.BS_PLUGINS||[]).push(function(app){ const {VIEWS,AFTER}=app;
  const card=()=>`<section class="nr-ds"><b>تصميم التطبيق</b><div><button data-nrd="noir" aria-pressed="false">الجديد</button><button data-nrd="classic" aria-pressed="true">الكلاسيكي</button></div></section>`;
  const pv=VIEWS.prefs; VIEWS.prefs=function(){ const h=pv.apply(this,arguments), k=h.indexOf('</header>'); return k>-1? h.slice(0,k+9)+card()+h.slice(k+9) : card()+h; };
  const pa=AFTER.prefs; AFTER.prefs=function(){ if(pa) pa.apply(this,arguments);
    document.querySelectorAll('[data-nrd="noir"]').forEach(b=>b.onclick=()=>{ try{ localStorage.setItem('axDesign2','noir'); }catch(e){} location.reload(); }); };
  }); return; }

/* first start of this design: its own colour (it can be changed in Settings) */
try{ if(!localStorage.getItem('axNoirInit')){ localStorage.setItem('axNoirInit','1'); localStorage.setItem('mrpro-gAcc','"pink"'); } }catch(e){}
/* the older theme's styles are off in this design */
const mute=()=>{ const s=document.getElementById('axTheme'); if(s) s.media='not all'; };
mute(); new MutationObserver(mute).observe(document.head,{childList:true});

/* ---------- helpers ---------- */
const calm=()=>R.dataset.axmotion==='off'||R.classList.contains('still')||matchMedia('(prefers-reduced-motion: reduce)').matches;
const A=()=>window.__rx&&window.__rx.api, $=id=>document.getElementById(id), qa=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const f2=(v,d=2)=>(+v).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const tf=f=>{ try{ return f(); }catch(e){ return null; } };
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ic=(n,z=22,fill)=>{ const d=window.PI&&PI[n]; return d?`<svg class="gi" width="${z}" height="${z}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${d[fill?1:0]}</svg>`:''; };
const chev=`<span class="chev">${ic('caret',16)}</span>`;
const hm=t=>{ const d=new Date(t); return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'); };
const day=t=>{ const d=new Date(t), n=new Date(), y=new Date(n-864e5); return d.toDateString()===n.toDateString()?'اليوم':d.toDateString()===y.toDateString()?'أمس':d.toLocaleDateString('ar-u-nu-latn',{weekday:'long',day:'numeric',month:'long'}); };
const left=ms=>{ const m=Math.max(0,Math.round(ms/6e4)); return m>=1440?Math.floor(m/1440)+' ي '+Math.floor(m%1440/60)+' س':m>=60?Math.floor(m/60)+' س '+(m%60)+' د':m+' د'; };
const sgn=(v,d=0)=>`<i class="ltr">${v>0?'+':v<0?'−':''}${f2(Math.abs(v),d)}</i>`;
const cls=v=>v>0?'up':v<0?'dn':'';
const set=(el,h)=>{ if(el&&el._h!==h){ el._h=h; el.innerHTML=h; } };
const fpx=(a,v)=>v==null||!isFinite(v)?'—':f2(v,A().ASSETS[a]?A().ASSETS[a].dec:2);
const coin=(a,z=40)=>`<span class="coin c-${a}" style="--z:${z}px" aria-hidden="true">${COIN[a]||`<b>${esc(a.slice(0,2))}</b>`}</span>`;
const flag=(a,b)=>`<svg viewBox="0 0 40 40">${a}${b||''}</svg>`;
const COIN={ XAU:'<b>Au</b>', XAG:'<b>Ag</b>',
  EUR:flag('<rect width="40" height="40" fill="#2b4aa8"/>','<g fill="#ffd75e">'+[...Array(12)].map((_,i)=>`<circle cx="${(20+11*Math.sin(i*Math.PI/6)).toFixed(1)}" cy="${(20-11*Math.cos(i*Math.PI/6)).toFixed(1)}" r="1.7"/>`).join('')+'</g>'),
  GBP:flag('<rect width="40" height="40" fill="#24408e"/>','<path d="M0 0L40 40M40 0L0 40" stroke="#fff" stroke-width="7"/><path d="M0 0L40 40M40 0L0 40" stroke="#d5304a" stroke-width="2.6"/><path d="M20 0V40M0 20H40" stroke="#fff" stroke-width="11"/><path d="M20 0V40M0 20H40" stroke="#d5304a" stroke-width="6"/>'),
  BTC:'<b>₿</b>', SOL:flag('<rect width="40" height="40" fill="#17131f"/>','<g fill="#b69cff"><path d="M14 11h16l-4 4H10z"/><path d="M10 18h16l4 4H14z" fill="#8fd8ff"/><path d="M14 25h16l-4 4H10z" fill="#7ff0c0"/></g>'),
  US500:'<b class="s">500</b>', US100:'<b class="s">100</b>', US30:'<b class="s">30</b>' };

/* the older pages draw with the same icons */
const OLD={bolt:'zap',boltS:'zap',robot:'cpu',target:'aim',layers:'cap',timer:'clock',doc:'bars',loop:'swap',mount:'zig',chart:'markets',calc:'gauge'}, pn=k=>OLD[k]||k;
window.__pi={ coin, has:k=>!!(window.PI&&PI[pn(k)]), ic:(k,z)=>ic(pn(k),z), tile:(k,z,i)=>`<span class="b-i" style="width:${z||44}px;height:${z||44}px">${ic(pn(k),i||22,1)}</span>` };

// a number counts up to its value the first time it is shown
const count=el=>{ if(!el||calm()) return; const w=document.createTreeWalker(el,4); let t; while((t=w.nextNode())&&!/\d/.test(t.data)); if(!t) return; const full=t.data, m=full.match(/[\d,]+(\.\d+)?/); if(!m) return; const v=+m[0].replace(/,/g,''), d=(m[1]||'.').length-1, t0=performance.now(); let last=null;
  const go=n=>{ if(!t.isConnected||(last!=null&&t.data!==last)) return; const k=clamp((n-t0)/850,0,1); last=t.data=k===1?full:full.replace(m[0],f2(v*(1-Math.pow(1-k,4)),d)); if(k<1) requestAnimationFrame(go); }; requestAnimationFrame(go); };

/* ---------- bottom sheet ---------- */
let SH=null;
function sheet(html,o={}){ if(SH) SH.close(true); const w=document.createElement('div'); w.className='psh'+(o.cls?' '+o.cls:''); w.innerHTML=`<div class="psh-b" role="dialog" aria-modal="true" aria-label="${esc(o.label||'')}"><div class="psh-g"><i></i></div><div class="psh-c">${html}</div></div>`;
  document.body.appendChild(w); const b=w.firstChild, c=w.querySelector('.psh-c'), back=document.activeElement; let y0=null, dy=0;
  const close=now=>{ if(SH!==me) return; SH=null; R.classList.remove('psh-on'); document.removeEventListener('keydown',key); w.classList.remove('on'); setTimeout(()=>w.remove(),now?0:380); if(back&&back.focus) tf(()=>back.focus({preventScroll:true})); };
  const key=e=>{ if(e.key==='Escape') close(); }; const me={el:w,close,body:c}; SH=me;
  document.addEventListener('keydown',key); w.addEventListener('click',e=>{ if(e.target===w||e.target.closest('[data-close]')) close(); else if(e.target.closest('a[href^="#"]')) close(); });
  const G=w.querySelector('.psh-g'); G.onpointerdown=e=>{ y0=e.clientY; dy=0; G.setPointerCapture(e.pointerId); b.style.transition='none'; };
  G.onpointermove=e=>{ if(y0==null) return; dy=Math.max(0,e.clientY-y0); b.style.transform=`translateY(${dy}px)`; };
  G.onpointerup=G.onpointercancel=()=>{ if(y0==null) return; y0=null; b.style.transition=''; b.style.transform=''; if(dy>90) close(); };
  R.style.setProperty('--oy',((scrollY||0)+innerHeight*.4).toFixed(0)+'px'); R.classList.add('psh-on'); void w.offsetWidth; w.classList.add('on'); count(w.querySelector('.sh-big b')); return me; }

/* ---------- chart engine: one canvas for the line (home) and the candles (chart page) ---------- */
const css=n=>getComputedStyle(R).getPropertyValue(n).trim();
function Chart(cv,o){ const me={o,B:[],sel:null,k:1}; let W=0,H=0,x=cv.getContext('2d'),raf=0,t0=0,C={};
  const pal=()=>{ C={k:R.dataset.acc,a1:css('--a1')||'#ffe3ed',a2:css('--a2')||'#f08bb8',a3:css('--a3')||'#8e2a57',up:css('--nup'),dn:css('--ndn'),tx:css('--nt'),mu:css('--nm'),bg:css('--n0')}; };
  const alpha=(c,a)=>{ c=c.replace('#',''); return `rgba(${parseInt(c.slice(0,2),16)},${parseInt(c.slice(2,4),16)},${parseInt(c.slice(4,6),16)},${a})`; };
  const size=()=>{ const d=Math.min(3,window.devicePixelRatio||1), w=cv.clientWidth, h=cv.clientHeight; if(!w||!h) return false; if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){ cv.width=Math.round(w*d); cv.height=Math.round(h*d); } W=w; H=h; x.setTransform(d,0,0,d,0,0); return true; };
  me.load=()=>{ const s=tf(()=>A().series(o.a,o.tf)); if(!s||!s.c||s.c.length<5) return false; const B=s.c.slice(-o.n).map(b=>({t:b.t,o:b.o,h:b.h,l:b.l,c:b.c})), px=A().last(o.a), L=B[B.length-1]; if(px){ L.c=px; L.h=Math.max(L.h,px); L.l=Math.min(L.l,px); }
    me.B=B; const off=s.c.length-B.length; me.e=o.candles&&s.ema20?[s.ema20.slice(off),s.ema50.slice(off)]:null; return true; };
  const geo=()=>{ const B=me.B, axis=o.candles?58:0, bot=o.candles?24:26, top=o.candles?14:30; let lo=Infinity,hi=-Infinity; B.forEach(b=>{ lo=Math.min(lo,o.candles?b.l:b.c); hi=Math.max(hi,o.candles?b.h:b.c); });
    const pad=(hi-lo)*.03||1; if(o.candles) (o.lines?o.lines():[]).forEach(l=>{ const m=(hi-lo)*.55; if(l.p>hi&&l.p-hi<m) hi=l.p; if(l.p<lo&&lo-l.p<m) lo=l.p; }); const l2=lo-pad,h2=hi+pad;
    return {top,axis,bot,lo:l2,hi:h2,w:W-axis,X:i=>o.candles?(i+.5)*(W-axis)/(B.length+1.5):i/(B.length-1)*(W-14),Y:v=>top+(h2-v)/(h2-l2)*(H-top-bot)}; };
  const stepOf=r=>{ const p=Math.pow(10,Math.floor(Math.log10(r))), m=r/p; return (m<1.5?1:m<3.5?2:m<7.5?5:10)*p; };
  me.draw=()=>{ if(!me.B.length||!size()) return; if(!C.a1||C.k!==R.dataset.acc) pal(); const B=me.B,g=geo(),n=B.length; x.clearRect(0,0,W,H); x.lineJoin=x.lineCap='round'; const F=getComputedStyle(R).getPropertyValue('--f-num')||'sans-serif';
    const k=me.k, m=Math.max(2,Math.ceil(n*k));
    if(o.candles){ // grid and price axis
      const st=stepOf((g.hi-g.lo)/5); x.font='500 10.5px '+F; x.textBaseline='middle'; x.textAlign='left';
      for(let v=Math.ceil(g.lo/st)*st;v<g.hi;v+=st){ const y=g.Y(v); if(y<g.top-4||y>H-g.bot) continue; x.strokeStyle=alpha(C.tx,.055); x.lineWidth=1; x.beginPath(); x.moveTo(0,Math.round(y)+.5); x.lineTo(g.w,Math.round(y)+.5); x.stroke(); x.fillStyle=alpha(C.mu,.85); x.fillText(f2(v,Math.min(st<1?A().ASSETS[o.a].dec:st%1?1:0,5)),g.w+7,y); }
      x.textAlign='center'; const ev=Math.ceil(n/4); for(let i=Math.floor(ev/2);i<n;i+=ev){ const d=new Date(B[i].t); x.fillStyle=alpha(C.mu,.75); x.fillText(o.tf==='15m'?hm(d):(d.getDate()+'/'+(d.getMonth()+1)+(o.tf==='1H'?' '+hm(d):'')),g.X(i),H-9); }
      if(me.e) [[me.e[0],alpha(C.a2,.85)],[me.e[1],alpha(C.a1,.38)]].forEach(([E,c])=>{ x.strokeStyle=c; x.lineWidth=1.3; x.beginPath(); let on=false; for(let i=0;i<m&&i<n;i++){ const y=g.Y(E[i]); if(!isFinite(y)||y<0||y>H-g.bot){ on=false; continue; } on?x.lineTo(g.X(i),y):x.moveTo(g.X(i),y); on=true; } x.stroke(); });
      const bw=Math.max(1.6,g.w/(n+1.5)*.64); for(let i=0;i<m&&i<n;i++){ const b=B[i],u=b.c>=b.o,X=g.X(i),y1=g.Y(Math.max(b.o,b.c)),h=Math.max(1.2,Math.abs(g.Y(b.o)-g.Y(b.c))); x.fillStyle=x.strokeStyle=u?C.up:C.dn; x.globalAlpha=me.sel!=null&&me.sel!==i?.55:1; x.fillRect(X-.55,g.Y(b.h),1.1,g.Y(b.l)-g.Y(b.h)); x.beginPath(); x.roundRect?x.roundRect(X-bw/2,y1,bw,h,Math.min(1.6,bw/4)):x.rect(X-bw/2,y1,bw,h); x.fill(); } x.globalAlpha=1;
      const used=[], tag=(p,bg,fg,dash,t)=>{ const y0=g.Y(p); if(y0<4||y0>H-g.bot+2) return; let y=y0; const near=used.filter(u=>Math.abs(u-y)<21); if(near.length){ const c=near[0]; y=y0<c?Math.min(...used.filter(u=>u<=c+.1&&u>c-43))-21:Math.max(...used.filter(u=>u>=c-.1&&u<c+43))+21; } used.push(y); x.strokeStyle=bg; x.globalAlpha=.7; x.setLineDash(dash); x.lineWidth=1; x.beginPath(); x.moveTo(0,Math.round(y0)+.5); x.lineTo(g.w,Math.round(y0)+.5); x.stroke(); x.setLineDash([]); x.globalAlpha=1; x.fillStyle=bg; x.beginPath(); x.roundRect?x.roundRect(g.w+2,y-10,g.axis-4,20,6):x.rect(g.w+2,y-10,g.axis-4,20); x.fill(); x.fillStyle=fg; x.textAlign='center'; x.font='700 10.5px '+F; x.fillText(f2(p,A().ASSETS[o.a].dec>3?4:A().ASSETS[o.a].dec),g.w+g.axis/2,y+.5);
        if(t){ x.font='600 10.5px "IBM Plex Sans Arabic",sans-serif'; const tw=x.measureText(t).width+14; x.fillStyle=bg; x.beginPath(); x.roundRect?x.roundRect(8,y-9,tw,18,6):x.rect(8,y-9,tw,18); x.fill(); x.fillStyle=fg; x.fillText(t,8+tw/2,y+.5); } };
      if(k===1){ tag(B[n-1].c,C.tx,C.bg,[2,3]); (o.lines?o.lines():[]).sort((a,b)=>Math.abs(a.p-B[n-1].c)-Math.abs(b.p-B[n-1].c)).forEach(l=>tag(l.p,l.c==='up'?C.up:l.c==='dn'?C.dn:C.a2,C.bg,[5,4],l.t)); }
    } else { // line: smooth curve, soft fill, highest and lowest point of the period
      const P=[]; for(let i=0;i<n;i++) P.push([g.X(i),g.Y(B[i].c)]); x.save(); x.beginPath(); x.rect(0,0,W*k,H); x.clip();
      const path=()=>{ x.beginPath(); x.moveTo(P[0][0],P[0][1]); for(let i=1;i<n;i++){ const a=P[i-1],b=P[i],mx=(a[0]+b[0])/2; x.bezierCurveTo(mx,a[1],mx,b[1],b[0],b[1]); } };
      path(); x.lineTo(P[n-1][0],H); x.lineTo(0,H); x.closePath(); const G=x.createLinearGradient(0,g.top,0,H); G.addColorStop(0,alpha(C.a2,.34)); G.addColorStop(1,alpha(C.a2,0)); x.fillStyle=G; x.fill();
      const oy=g.Y(B[0].c); x.setLineDash([2,5]); x.strokeStyle=alpha(C.tx,.26); x.lineWidth=1; x.beginPath(); x.moveTo(0,oy); x.lineTo(W,oy); x.stroke(); x.setLineDash([]);
      path(); x.strokeStyle=C.a1; x.lineWidth=2.2; x.stroke(); x.restore();
      if(k===1){ let a=0,z=0; B.forEach((b,i)=>{ if(b.c>B[a].c) a=i; if(b.c<B[z].c) z=i; }); x.font='600 11px '+F; x.fillStyle=alpha(C.tx,.78); x.textBaseline='middle'; if(me.sel==null) [[a,-13],[z,14]].forEach(([i,d])=>{ const s=f2(B[i].c), w=x.measureText(s).width/2+8; x.textAlign='center'; x.fillText(s,clamp(P[i][0],w,W-w),P[i][1]+d); });
        const e=P[me.sel!=null?me.sel:n-1]; me.end=me.sel==null?e:null; o.end&&o.end(me.end); if(me.sel!=null){ x.strokeStyle=alpha(C.tx,.45); x.lineWidth=1; x.beginPath(); x.moveTo(e[0],4); x.lineTo(e[0],H); x.stroke(); } x.fillStyle=alpha(C.a2,.32); x.beginPath(); x.arc(e[0],e[1],9,0,7); x.fill(); x.fillStyle='#fff'; x.beginPath(); x.arc(e[0],e[1],4.2,0,7); x.fill(); } }
    if(o.candles&&me.sel!=null){ const b=B[me.sel],X=g.X(me.sel),y=me.y!=null?clamp(me.y,g.top,H-g.bot):g.Y(b.c); x.strokeStyle=alpha(C.tx,.5); x.setLineDash([3,3]); x.lineWidth=1; x.beginPath(); x.moveTo(X,0); x.lineTo(X,H-g.bot); x.moveTo(0,y); x.lineTo(g.w,y); x.stroke(); x.setLineDash([]); const v=g.hi-(y-g.top)/(H-g.top-g.bot)*(g.hi-g.lo); x.fillStyle=C.a2; x.beginPath(); x.roundRect?x.roundRect(g.w+2,y-10,g.axis-4,20,6):x.rect(g.w+2,y-10,g.axis-4,20); x.fill(); x.fillStyle=css('--nink'); x.textAlign='center'; x.textBaseline='middle'; x.font='700 10.5px '+F; x.fillText(f2(v,A().ASSETS[o.a].dec>3?4:A().ASSETS[o.a].dec),g.w+g.axis/2,y+.5); } };
  me.play=()=>{ cancelAnimationFrame(raf); pal(); if(calm()){ me.k=1; me.draw(); return; } t0=performance.now(); const go=t=>{ const p=clamp((t-t0)/900,0,1); me.k=p===1?1:1-Math.pow(1-p,3); me.draw(); if(p<1&&cv.isConnected) raf=requestAnimationFrame(go); }; raf=requestAnimationFrame(go); };
  me.tick=()=>{ if(me.k!==1||me.sel!=null) return; if(me.load()) me.draw(); };
  // touch: a finger moving sideways reads the chart, moving up or down scrolls the page
  let sx=null,sy=0,on=false; const at=e=>{ const r=cv.getBoundingClientRect(),z=r.width/W||1,g=geo(),p=(e.clientX-r.left)/z,n=me.B.length; me.sel=clamp(o.candles?Math.round(p/(g.w/(n+1.5))-.5):Math.round(p/(W-14)*(n-1)),0,n-1); me.y=(e.clientY-r.top)/z; me.draw(); o.read&&o.read(me.B[me.sel],me.B[0]); };
  const off=()=>{ if(sx==null) return; sx=null; on=false; me.sel=null; me.y=null; me.draw(); o.read&&o.read(null); };
  cv.onpointerdown=e=>{ if(!me.B.length||me.k!==1) return; sx=e.clientX; sy=e.clientY; if(e.pointerType==='mouse'){ on=true; at(e); } }; cv.onpointermove=e=>{ if(sx==null) return; if(!on&&Math.abs(e.clientX-sx)>7&&Math.abs(e.clientX-sx)>Math.abs(e.clientY-sy)){ on=true; tf(()=>cv.setPointerCapture(e.pointerId)); } if(on) at(e); };
  cv.onpointerup=cv.onpointercancel=cv.onpointerleave=off;
  return me; }

/* ---------- signals: every signal the app has now, newest first, in one shape ---------- */
const LV={pending:'wait',active:'open',open:'open',won:'win',win:'win',lost:'loss',loss:'loss',be:'be',expired:'off'};
const ST={wait:'بانتظار السعر',open:'مفتوحة',win:'وصلت الهدف',loss:'ضربت الوقف',be:'على الدخول',off:'ما تفعّلت'};
function signals(){ const o=[]; (A().sig()||[]).forEach(g=>o.push({k:'h'+g.t,src:'مؤشر باقر',href:'#hamoody',d:g.d,en:g.en,sl:g.sl,tp:g.tp,t:g.t,st:LV[g.st]||'off',x:g.st==='won'?g.tp:g.st==='lost'?g.sl:null}));
  ((window.M9&&window.M9.sig)||[]).forEach(g=>o.push({k:'m'+g.t,src:'M9',href:'#m9',d:g.d,en:g.en,sl:g.sl0||g.sl,tp:g.tp,t:g.t,st:LV[g.st]||'off',x:g.exit}));
  return o.sort((a,b)=>b.t-a.t); }
const live=()=>signals().filter(g=>g.st==='open'||g.st==='wait').sort((a,b)=>(b.st==='open')-(a.st==='open')||b.t-a.t);
const loaded=()=>!!(A().sigAt()||(window.M9&&window.M9.at));
const pips=g=>g.x!=null&&/win|loss|be/.test(g.st)?Math.round((g.x-g.en)*g.d*10):g.st==='open'?Math.round(((A().last('XAU')||g.en)-g.en)*g.d*10):null;
const dirIc=(d,z=40)=>`<span class="dir ${d>0?'up':'dn'}" style="--z:${z}px">${ic(d>0?'upr':'dnr',z*.52)}</span>`;
/* the path of a trade from its stop to its target, with the price on it */
function path(g,big){ const px=A().last('XAU')||g.en, sp=(g.tp-g.sl)||1, k=clamp((px-g.sl)/sp,0,1)*100, e=clamp((g.en-g.sl)/sp,0,1)*100, a=Math.min(k,e), z=Math.max(k,e), good=k>=e;
  return `<div class="path${big?' big':''}" dir="ltr"><div class="path-r"><i class="${good?'up':'dn'}" style="left:${a.toFixed(1)}%;width:${(z-a).toFixed(1)}%"></i><u style="left:${e.toFixed(1)}%"></u>${g.st==='open'?`<em style="left:${k.toFixed(1)}%"></em>`:''}</div>
   <div class="path-l"><span><small>الوقف</small><b class="num">${f2(g.sl)}</b></span><span><small>الدخول</small><b class="num">${f2(g.en)}</b></span><span><small>الهدف</small><b class="num">${f2(g.tp)}</b></span></div></div>`; }
const liveCard=g=>{ const p=pips(g); return `<button class="card trade" data-sig="${g.k}"><span class="trade-h">${dirIc(g.d,42)}<span class="tx"><b>${g.d>0?'شراء':'بيع'} الذهب</b><small><bdi>${g.src}</bdi>، ${day(g.t)} <span class="num">${hm(g.t)}</span></small></span>${g.st==='open'?`<span class="pl ${cls(p)}"><b class="num">${sgn(p)}</b><small>بيب</small></span>`:'<span class="pill">بانتظار السعر</span>'}</span>${path(g)}</button>`; };
function sigSheet(g){ if(!g) return; const p=pips(g), rr=Math.abs((g.tp-g.en)/((g.en-g.sl)||1)), won=/win|loss|be|off/.test(g.st);
  sheet(`<div class="sh-t">${dirIc(g.d,52)}<div class="tx"><b>${g.d>0?'شراء':'بيع'} الذهب</b><small>${g.src}</small></div><span class="pill ${g.st}">${ST[g.st]}</span></div>
   ${p!=null?`<div class="sh-big ${cls(p)}"><b class="num">${sgn(p)}</b><span>بيب</span></div>`:''}${path(g,true)}
   <dl class="kv"><div><dt>وقت الإشارة</dt><dd>${day(g.t)} <span class="num">${hm(g.t)}</span></dd></div><div><dt>المسافة للهدف</dt><dd class="num">${f2(Math.abs(g.tp-g.en)*10,0)} بيب</dd></div><div><dt>المسافة للوقف</dt><dd class="num">${f2(Math.abs(g.en-g.sl)*10,0)} بيب</dd></div><div><dt>الربح مقابل المخاطرة</dt><dd class="num ltr">1 : ${rr.toFixed(1)}</dd></div>${won&&g.x!=null?`<div><dt>سعر الخروج</dt><dd class="num">${f2(g.x)}</dd></div>`:''}</dl>
   <div class="row2"><a class="btnp" href="#analysis" data-xau>شوفها على الشارت</a><a class="btng" href="${g.href}">صفحة ${g.src}</a></div>`,{label:'تفاصيل الصفقة'}); }

/* ---------- main plugin ---------- */
const TABS=['home','markets','analysis','signals','more'];
(window.BS_PLUGINS=window.BS_PLUGINS||[]).push(function(app){ const {VIEWS,AFTER,S,ROUTES,render}=app; if(!A()) return;
const X=A(), AS=X.ASSETS, KEYS=Object.keys(AS);
const store=(k,v)=>{ try{ if(v===undefined) return JSON.parse(localStorage.getItem('px-'+k)); localStorage.setItem('px-'+k,JSON.stringify(v)); }catch(e){ return null; } };
const pick=a=>{ S.asset=a; S.ch&&(S.ch.right=null); };
document.addEventListener('click',e=>{ const t=e.target.closest('[data-a],[data-xau],[data-sig]'); if(!t) return; if(t.dataset.a) pick(t.dataset.a); else if(t.dataset.xau!=null) pick('XAU'); else sigSheet(signals().find(g=>g.k===t.dataset.sig)); },true);

/* building blocks */
const PAGE=(c,h)=>`<section class="pg ${c}">${h}</section>`;
const head=(t,end='')=>`<header class="hd"><h1>${t}</h1>${end}</header>`;
const sub=(t,to,end='')=>`<header class="hd s"><a class="ib" href="#${to}" aria-label="رجوع">${ic('caret',20)}</a><h1>${t}</h1>${end||'<span class="ib o"></span>'}</header>`;
const sec=(t,end='')=>`<h2 class="sec">${t}${end}</h2>`;
const ib=(n,l,attr)=>`<button class="ib" ${attr} aria-label="${l}">${ic(n,21)}</button>`;
const tabs=(key,cur,o,c='')=>`<div class="ptab ${c==='chips'?'pch':c}" role="tablist">${o.map(([k,t])=>`<button role="tab" data-${key}="${k}" aria-selected="${k===cur}">${t}</button>`).join('')}</div>`;
const pct=c=>`<span class="ltr">${c>0?'+':c<0?'−':''}${Math.abs(c).toFixed(2)}%</span>`;
const isOpen=a=>{ if(AS[a].cat==='crypto') return true; const d=new Date(), w=d.getUTCDay(), h=d.getUTCHours(); if(w===6||(w===0&&h<22)||(w===5&&h>=22)) return false; const t=S.lastTick&&S.lastTick[a]; return !(t&&Date.now()-t>18e5); };
const chg=a=>{ const c=tf(()=>X.change24(a)); return c==null||!isFinite(c)?0:c; };
const mrow=a=>`<a class="mrow" href="#analysis" data-a="${a}">${coin(a,42)}<span class="tx"><b>${esc(AS[a].name)}</b><small class="num ltr">${esc(AS[a].sym)}${isOpen(a)?'':'<em>مغلق</em>'}</small></span><svg class="spk" data-sp="${a}" viewBox="0 0 64 28" aria-hidden="true"><path/></svg><span class="pr"><b class="num ltr" data-px="${a}">${fpx(a,X.last(a))}</b><small class="num" data-ch="${a}"></small></span></a>`;
function spark(el){ const a=el.dataset.sp, s=tf(()=>X.series(a,'1H')); if(!s||!s.c||s.c.length<5) return; const c=s.c.slice(-32).map(b=>b.c), lo=Math.min(...c), hi=Math.max(...c); el.firstElementChild.setAttribute('d','M'+c.map((v,i)=>(i/(c.length-1)*62+1).toFixed(1)+' '+(25-(v-lo)/((hi-lo)||1)*22).toFixed(1)).join('L')); el.classList.toggle('dn',chg(a)<0); }
function prices(first){ qa('[data-px]').forEach(e=>{ const a=e.dataset.px,p=X.last(a); if(!p) return; const t=fpx(a,p); if(e.textContent!==t){ const u=p>=(e._p||p); if(e._p){ e.classList.remove('fu','fd'); void e.offsetWidth; e.classList.add(u?'fu':'fd'); } e._p=p; e.textContent=t; } });
  qa('[data-ch]').forEach(e=>{ const c=chg(e.dataset.ch); set(e,pct(c)); e.classList.toggle('up',c>=0); e.classList.toggle('dn',c<0); const h=e.closest('.heat>a'); if(h){ h.classList.toggle('up',c>=0); h.classList.toggle('dn',c<0); } }); qa('[data-sp]').forEach(e=>{ if(first||!e._s){ e._s=1; spark(e); } }); }

/* ===================== home ===================== */
const SPAN={d:['يوم','15m',96],w:['أسبوع','1H',120],m:['شهر','4H',132]}; let span='d', mk='fav', HC=null;
VIEWS.home=function(){ return PAGE('home',`
  <div class="hero"><header class="hx"><a class="av" href="#prefs" aria-label="الإعدادات"><img src="assets/me.jpg" alt=""></a><button class="srch" data-search>${ic('search',19)}<span>ابحث عن أصل أو صفحة</span></button><a class="ib" href="#alerts" aria-label="التنبيهات">${ic('bell',22)}<i class="bdg num" id="hUn" hidden></i></a></header>
   <div class="hp"><div class="hp-n">${coin('XAU',26)}<b>الذهب</b><span class="num ltr">XAU/USD</span><small id="hSess"></small></div>
    <div class="big num ltr" id="hPx" aria-label="سعر الذهب">—</div><div class="hp-c num" id="hCh"></div></div>
   <div class="hch"><canvas id="hCv" aria-label="شارت الذهب"></canvas><i class="lp" id="hLp"></i></div>
   <div class="hseg">${Object.keys(SPAN).map(k=>`<button data-span="${k}" aria-pressed="${k===span}">${SPAN[k][0]}</button>`).join('')}<a href="#analysis" data-xau aria-label="الشارت الكامل">${ic('expand',18)}</a></div></div>
  <nav class="qa">${[['#analysis','candles','تحليل','data-xau'],['#alerts','bellplus','تنبيه سعر',''],['#mt5','zap','التلقائي',''],['#agenda','calendar','الأخبار','']].map(q=>`<a href="${q[0]}" ${q[3]}><i>${ic(q[1],24,1)}</i><span>${q[2]}</span></a>`).join('')}</nav>
  ${sec('الصفقة الآن','<a href="#signals">كل الصفقات</a>')}<div id="hTrade" class="stk"></div>
  <div id="hAuto"></div>
  ${sec('خريطة السوق','<a href="#markets" data-heat>كاملة</a>')}<div id="hMap" class="tm"></div>
  ${sec('حرارة الذهب','<a href="#analysis" data-xau data-aheat>كل الأصول</a>')}<div class="card hhc" id="hHeat"></div>
  ${sec('أدوات الذهب','<a href="#more">الكل</a>')}
  <div class="bento"><a class="card b-inv" href="#invest"><span class="b-h"><b>تداول استثمار</b><small id="hInvN">جارٍ الفحص</small></span><div class="stepsx" id="hInv">${'<i></i>'.repeat(6)}</div><small id="hInvT">خطة الذهب على إطار الساعة</small></a>
   <a class="card b-s" href="#m9"><i class="b-i">${ic('scales',22,1)}</i><b>M9</b><small id="hM9">إشارات الذهب</small></a>
   <a class="card b-s" href="#hamoody"><i class="b-i">${ic('aim',22,1)}</i><b>مؤشر باقر</b><small id="hHm">الصفقات على الشارت</small></a>
   <a class="card b-sc" href="#schools" data-xau><span class="b-h"><b>المدارس الخمس</b><small id="hScT">رأي المدارس بالذهب</small></span><div class="mx" id="hSc"></div></a></div>
  ${sec('الأسواق','<a href="#markets">الكل</a>')}${tabs('mk',mk,[['fav','المفضلة'],['up','الصاعدة'],['dn','الهابطة']],'line')}<div id="hMk" class="lst"></div>
  <div id="hNews"></div>`); };
/* ---------- market map, hour heat, comparison and gauges ---------- */
const tone=(c,mx)=>`--h:${(20+clamp(Math.abs(c)/mx,0,1)*66).toFixed(0)}%`;
const mapHtml=()=>{ const L=[...KEYS].sort((a,b)=>Math.abs(chg(b))-Math.abs(chg(a))), mx=Math.max(.3,Math.abs(chg(L[0]))), rows=L.length>7?[L.slice(0,2),L.slice(2,5),L.slice(5)]:[L.slice(0,2),L.slice(2)];
  return rows.map((r,i)=>`<div class="tm-r" style="--rh:${[104,84,70][i]}px">${r.map(a=>{ const c=chg(a); return `<a href="#analysis" data-a="${a}" class="${c>=0?'up':'dn'}" style="${tone(c,mx)};flex-grow:${(1+Math.abs(c)/mx).toFixed(2)}">${coin(a,i?20:28)}<b>${esc(AS[a].name.split(' / ')[0])}</b><strong class="num" data-ch="${a}">${sgn(c,2)}%</strong></a>`; }).join('')}</div>`).join(''); };
let heatA=null; const heatDays=a=>{ const s=tf(()=>X.series(a,'1H')), M=new Map(); if(!s) return []; s.c.forEach(b=>{ const d=new Date(b.t), k=d.toDateString(); if(!M.has(k)) M.set(k,{t:b.t,h:[]}); M.get(k).h[d.getHours()]=b; }); return [...M.values()].filter(d=>d.h.filter(Boolean).length>3).slice(-6); };
const heatHtml=a=>{ const D=heatDays(a); if(!D.length) return '<p class="mt0">جارٍ تحميل الأسعار…</p>'; const P=b=>(b.c-b.o)/b.o*100, all=D.flatMap(d=>d.h.filter(Boolean).map(b=>Math.abs(P(b)))).sort((x,y)=>x-y), mx=all[Math.floor(all.length*.94)]||.1, now=new Date();
  const avg=Array.from({length:24},(_,h)=>{ const q=D.map(d=>d.h[h]).filter(Boolean); return q.length?q.reduce((s,b)=>s+(b.h-b.l)/b.o*100,0)/q.length:0; }), am=Math.max(...avg), top=avg.indexOf(am);
  return `<div class="hh-t"><b id="hhR">أنشط ساعة <span class="num ltr">${String(top).padStart(2,'0')}:00</span></b><small>آخر ${D.length} أيام، كل مربع ساعة</small></div><div class="hh" dir="ltr">${D.map((d,i)=>`<span class="hh-d">${new Date(d.t).toLocaleDateString('ar',{weekday:'short'}).replace('ال','')}</span>${Array.from({length:24},(_,h)=>{ const b=d.h[h], c=b?P(b):0, cur=b&&h===now.getHours()&&new Date(b.t).toDateString()===now.toDateString(); return `<i class="${b?(c>=0?'up':'dn'):'no'}${cur?' now':''}" style="${tone(c,mx)};--d:${i+h}"${b?` data-h="${b.t}|${b.o}|${b.c}|${b.h}|${b.l}"`:''}></i>`; }).join('')}`).join('')}<span class="hh-d"></span>${avg.map((v,h)=>`<u class="${h===top?'on':''}" style="--v:${(v/am*100).toFixed(0)}%;--d:${h}"></u>`).join('')}<span class="hh-d"></span>${[0,4,8,12,16,20].map(h=>`<em class="num">${String(h).padStart(2,'0')}</em>`).join('')}</div>`; };
const heatBind=(box,a)=>{ const g=box&&box.querySelector('.hh'), r=box&&box.querySelector('#hhR'); if(!g||!r) return; const h0=r.innerHTML; let cur=null; const at=e=>{ const c=document.elementFromPoint(e.clientX,e.clientY), i=c&&c.closest&&c.closest('.hh i[data-h]'); if(!i||i===cur) return; if(cur) cur.classList.remove('sel'); cur=i; i.classList.add('sel'); const [t,o,c2,h,l]=i.dataset.h.split('|').map(Number), d=c2-o; r.innerHTML=`<span class="num ltr ${cls(d)}">${sgn(d,AS[a].dec)}</span> <small>${new Date(t).toLocaleDateString('ar',{weekday:'long'})} <span class="num ltr">${hm(t)}</span>، المدى <span class="num">${fpx(a,h-l)}</span></small>`; };
  g.onpointerdown=at; g.onpointermove=e=>{ if(e.buttons||e.pointerType==='touch') at(e); }; g.onpointerleave=()=>{ if(cur) cur.classList.remove('sel'); cur=null; r.innerHTML=h0; }; };
function homeMaps(){ const m=$('hMap'); if(m&&(!m._t||Date.now()-m._t>3e4)){ m._t=Date.now(); set(m,mapHtml()); } const h=$('hHeat'); if(h&&(!h._t||Date.now()-h._t>12e4)){ const q=heatHtml('XAU'); if(q.includes('class="hh"')) h._t=Date.now(); set(h,q); heatBind(h,'XAU'); } }
const LC={XAU:'#f2c14e',XAG:'#cfd6e0',EUR:'#6f8dff',GBP:'#ff6f91',BTC:'#f7931a',SOL:'#5ff0c0',US30:'#7f9bff',US500:'#ff8a7e',US100:'#4cc3f5'}; let cmp=store('cmp'); cmp=Array.isArray(cmp)?cmp.filter(a=>AS[a]):[]; if(!cmp.length) cmp=['XAU','BTC','US100'].filter(a=>AS[a]);
// comparison: each market starts at 0% a day ago, so the lines can be read against each other
function Compare(cv,read){ const x=cv.getContext('2d'); let W,H,raf=0,k=1,sel=null; const me={}; const data=()=>cmp.map(a=>{ const s=tf(()=>X.series(a,'15m')); if(!s) return null; const c=s.c.slice(-97).map(b=>b.c), l=X.last(a); if(l) c[c.length-1]=l; return {a,v:c.map(q=>(q/c[0]-1)*100)}; }).filter(Boolean);
  me.draw=()=>{ const d=Math.min(3,devicePixelRatio||1); W=cv.clientWidth; H=cv.clientHeight; if(!W) return; if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){ cv.width=Math.round(W*d); cv.height=Math.round(H*d); } x.setTransform(d,0,0,d,0,0); x.clearRect(0,0,W,H); const D=data(); if(!D.length) return; const A2=D.flatMap(q=>q.v), lo=Math.min(0,...A2), hi=Math.max(0,...A2), pad=(hi-lo)*.1||1, rw=62, Y=v=>18+(hi+pad-v)/(hi-lo+2*pad)*(H-36), F=css('--f-num')||'sans-serif';
    x.direction='ltr'; x.lineJoin=x.lineCap='round'; x.setLineDash([2,5]); x.strokeStyle='rgba(255,255,255,.3)'; x.lineWidth=1; x.beginPath(); x.moveTo(0,Y(0)); x.lineTo(W-rw,Y(0)); x.stroke(); x.setLineDash([]); const tags=[];
    D.forEach(({a,v})=>{ const n=v.length, Xx=i=>i/(n-1)*(W-rw-8), m=Math.max(2,Math.ceil(n*k)), c=LC[a]||'#fff'; const pth=()=>{ x.beginPath(); for(let i=0;i<m;i++) i?x.lineTo(Xx(i),Y(v[i])):x.moveTo(Xx(0),Y(v[0])); }; x.strokeStyle=c; x.globalAlpha=.16; x.lineWidth=8; pth(); x.stroke(); x.globalAlpha=1; x.lineWidth=2; pth(); x.stroke(); const j=sel!=null?Math.round(sel*(n-1)):m-1; x.fillStyle=c; x.beginPath(); x.arc(Xx(j),Y(v[j]),4,0,7); x.fill(); tags.push({y:Y(v[n-1]),c,t:(v[n-1]>=0?'+':'−')+Math.abs(v[n-1]).toFixed(2)+'%'}); if(sel!=null&&a===D[0].a){ x.strokeStyle='rgba(255,255,255,.4)'; x.lineWidth=1; x.beginPath(); x.moveTo(Xx(j),6); x.lineTo(Xx(j),H-6); x.stroke(); } });
    if(k===1){ tags.sort((p,q)=>p.y-q.y); tags.forEach((t,i)=>{ if(i&&t.y-tags[i-1].y<21) t.y=tags[i-1].y+21; }); const ov=tags.length?tags[tags.length-1].y-(H-12):0; if(ov>0) tags.forEach(t=>t.y-=ov); x.font='700 11px '+F; x.textAlign='center'; x.textBaseline='middle'; tags.forEach(t=>{ x.fillStyle=t.c; x.beginPath(); x.roundRect?x.roundRect(W-rw+3,t.y-9.5,rw-9,19,9.5):x.rect(W-rw+3,t.y-9.5,rw-9,19); x.fill(); x.fillStyle='#14070d'; x.fillText(t.t,W-rw/2-1.5,t.y+.5); }); }
    read&&read(D,sel); };
  me.play=()=>{ cancelAnimationFrame(raf); if(calm()){ k=1; return me.draw(); } const t0=performance.now(), go=t=>{ const p=clamp((t-t0)/1100,0,1); k=p===1?1:1-Math.pow(1-p,3); me.draw(); if(p<1&&cv.isConnected) raf=requestAnimationFrame(go); }; raf=requestAnimationFrame(go); };
  const at=e=>{ const r=cv.getBoundingClientRect(); sel=clamp((e.clientX-r.left)/(r.width-70),0,1); me.draw(); }, off=()=>{ if(sel!=null){ sel=null; me.draw(); } }; cv.onpointerdown=at; cv.onpointermove=e=>{ if(sel!=null) at(e); }; cv.onpointerup=cv.onpointerleave=cv.onpointercancel=off; me.tick=()=>{ if(k===1&&sel==null) me.draw(); }; return me; }
let CM=null; const cmpHtml=()=>`<div class="cmp"><canvas id="cCv" aria-label="مقارنة الأسواق"></canvas></div><div class="cmp-l">${KEYS.map(a=>`<button data-cmp="${a}" aria-pressed="${cmp.includes(a)}" style="--c:${LC[a]||'#fff'}"><i></i>${esc(AS[a].name)}<b class="num ltr" data-cv="${a}"></b></button>`).join('')}</div>`;
const cmpBind=()=>{ const cv=$('cCv'); if(!cv){ CM=null; return; } CM=Compare(cv,(D,q)=>{ D.forEach(d=>{ const b=document.querySelector(`[data-cv="${d.a}"]`), v=d.v[q!=null?Math.round(q*(d.v.length-1)):d.v.length-1]; if(b) set(b,sgn(v,2)+'%'); }); }); CM.play(); qa('[data-cmp]').forEach(b=>b.onclick=()=>{ const a=b.dataset.cmp; if(cmp.includes(a)){ if(cmp.length<2) return; cmp=cmp.filter(q=>q!==a); set(b.querySelector('b'),''); } else cmp=[...cmp,a].slice(-5); store('cmp',cmp); qa('[data-cmp]').forEach(q=>{ const o=cmp.includes(q.dataset.cmp); q.setAttribute('aria-pressed',o); if(!o) set(q.querySelector('b'),''); }); CM.play(); }); };
const gauge=(v,t,s,c)=>`<div class="card ga"><small>${t}</small><svg viewBox="0 0 120 70" aria-hidden="true"><path class="g0" d="M12 62A48 48 0 0 1 108 62" pathLength="100"/><path class="g1 ${c}" d="M12 62A48 48 0 0 1 108 62" pathLength="100" style="--v:${v.toFixed(1)}"/><g style="--r:${(v*1.8-90).toFixed(1)}deg"><path d="M60 62L60 27"/><circle cx="60" cy="62" r="4.5"/></g></svg><b class="${c}">${s}</b></div>`;
const gauges=(a,t)=>{ const s=tf(()=>X.series(a,t)), q=s&&s.rsi&&+s.rsi[s.rsi.length-2], r=tf(()=>X.range24(a)), p=X.last(a); if(!q||!r||!(r.hi>r.lo)) return ''; const k=clamp((p-r.lo)/(r.hi-r.lo)*100,0,100); return `<div class="row2">${gauge(q,'زخم السعر RSI',q>=70?'شراء مبالغ بيه':q<=30?'بيع مبالغ بيه':q>=55?'قوة صعود':q<=45?'قوة هبوط':'متوازن',q>=55?'up':q<=45?'dn':'')}${gauge(k,'مكان السعر اليوم',k>=66?'قريب من الأعلى':k<=33?'قريب من الأدنى':'وسط المدى',k>=66?'up':k<=33?'dn':'')}</div>`; };
function homeMk(){ const L=mk==='fav'?S.favs.filter(a=>AS[a]&&a!=='XAU'):KEYS.filter(a=>mk==='up'?chg(a)>0:chg(a)<0).sort((a,b)=>Math.abs(chg(b))-Math.abs(chg(a))); const h=L.slice(0,6).map(mrow).join('')||`<p class="mt0">${mk==='up'?'ماكو سوق صاعد هسه.':mk==='dn'?'ماكو سوق هابط هسه.':'ما اخترت مفضلة بعد. اضغط النجمة بصفحة الأصل.'}</p>`; const b=$('hMk'); if(b&&b._l!==mk+L.join()){ b._l=mk+L.join(); b.innerHTML=h; prices(true); } }
let sp='',lp=0; function big(px){ const el=$('hPx'); if(!el) return; const s=f2(px); if(s===sp&&el.dataset.ok) return; const old=el.dataset.ok&&sp.length===s.length?sp:null, u=px>=lp, d=s.indexOf('.'); el.innerHTML=[...s].map((c,i)=>`<span class="${i>=d?'c ':''}${old&&old[i]!==c&&!reading&&!calm()?(u?'ru':'rd'):''}">${c}</span>`).join(''); el.dataset.ok='1'; sp=s; lp=px; }
let reading=false; function heroHead(b,b0){ const e=$('hCh'); if(!e) return; reading=!!b; const B=HC&&HC.B; if(!B||!B.length) return; const p=b?b.c:X.last('XAU'), o=B[0].c, d=p-o; big(p); set(e,`<span class="ltr ${cls(d)}">${sgn(d,2)} (${Math.abs(d/o*100).toFixed(2)}%)</span><small>${b?day(b.t)+' '+hm(b.t):{d:'آخر يوم',w:'آخر أسبوع',m:'آخر شهر'}[span]}</small>`); }
const empty=()=>{ const g=signals().find(x=>/win|loss|be/.test(x.st)), p=g&&pips(g); return `<div class="card none"><span class="radar"><i></i></span><span class="tx"><b>${loaded()?'ماكو صفقة مفتوحة هسه':'جارٍ تحميل الصفقات'}</b><small>${g?`آخر صفقة ${g.d>0?'شراء':'بيع'} من ${g.src}: <span class="num ${cls(p)}">${sgn(p)}</span> بيب`:'يوصلك إشعار مع أول إشارة'}</small></span></div>`; };
const tradeBox=(id,n)=>set($(id),live().slice(0,n).map(liveCard).join('')||empty());
function auto(){ const b=$('hAuto'); if(!b) return; const st=X.MT&&X.MT.st, on=!!(st&&st.connected), a=(st&&st.autoEa)||{}, hb=(st&&st.hb)||{}, off=X.mt()==='off';
  set(b,!on?`<a class="card link1" href="${off?'#link':'#mt5'}"><i class="b-i">${ic('mt5',22,1)}</i><span class="tx"><b>${off?'اربط حساب MT5':'التداول التلقائي'}</b><small>${off?'حتى تنفتح الصفقات على حسابك تلقائياً':'افتح الصفحة لمعرفة الحالة'}</small></span>${chev}</a>`
   :`<a class="card acc" href="#mt5"><span class="acc-h"><small>${st.demo?'الحساب التجريبي':'الحساب الحقيقي'}</small><span class="pill ${a.on?'open':'off'}">${a.on?'<i></i>التلقائي يعمل':'التلقائي متوقف'}</span></span><b class="acc-b num ltr">${hb.eq!=null?f2(hb.eq):hb.bal!=null?f2(hb.bal):'—'} <small>${esc(hb.cur||'USD')}</small></b>
     <span class="kv3"><span><small>اللوت</small><b class="num">${+a.lot?+a.lot:'حسب المخاطرة'}</b></span><span><small>صفقات مفتوحة</small><b class="num">${hb.pos!=null?hb.pos:'—'}</b></span><span><small>حد الخسارة اليومي</small><b class="num ltr">${a.today||a.dayUsd||70}$</b></span></span></a>`); }
const TFK=Object.keys(X.TFS);
const mxHtml=a=>{ const ids=X.ids(), N=X.snames(); return `<table class="mxt"><thead><tr><th></th>${ids.map(i=>`<th>${({ict:'ICT',snr:'دعم',pa:'سعر',wyckoff:'وايكوف',elliott:'إليوت'})[i]||esc(N[i].ar)}</th>`).join('')}</tr></thead><tbody>${TFK.map(t=>{ const V=tf(()=>X.votes(a,t))||[]; return `<tr><th class="num ltr">${t}</th>${ids.map(i=>{ const v=V.find(q=>q.id===i); return `<td><i class="${v&&v.bull?'up':v&&v.bear?'dn':''}"></i></td>`; }).join('')}</tr>`; }).join('')}</tbody></table>`; };
function tools(){ const V=window.INV&&tf(()=>INV.get()), b=$('hInv'); if(b&&V){ const n=V.ok.filter(Boolean).length, miss=V.names[V.ok.indexOf(false)]; set(b,V.ok.map(o=>`<i class="${o?'on':''}"></i>`).join('')); set($('hInvN'),V.all?'<span class="up">كل الشروط جاهزة</span>':`<span class="num">${n}</span> من <span class="num">${V.ok.length}</span> شروط`); set($('hInvT'),V.all?'ننتظر الدخول':'ينقص الآن: '+esc(miss)); }
  const say=g=>g?`${g.d>0?'شراء':'بيع'}، ${ST[g.st]}`:null, L=signals(), m=say(L.find(g=>g.src==='M9')), h=say(L.find(g=>g.src!=='M9')); if(m) set($('hM9'),m); if(h) set($('hHm'),h);
  const sc=$('hSc'); if(sc&&(!sc._t||Date.now()-sc._t>2e4)){ sc._t=Date.now(); set(sc,mxHtml('XAU')); const B=TFK.map(t=>X.fbias(tf(()=>X.votes('XAU',t))||[])), u=B.filter(x=>x==='bull').length, d=B.filter(x=>x==='bear').length; set($('hScT'),u===3?'<span class="up">صعود على كل الأطر</span>':d===3?'<span class="dn">هبوط على كل الأطر</span>':u&&d?'الأطر متعارضة':u?'الميل صعود':d?'الميل هبوط':'لا اتجاه واضح'); } }
const nextNews=()=>(X.events()||[]).filter(e=>e.imp===3&&e.t>Date.now()-3e5).sort((a,b)=>a.t-b.t)[0];
const newsName=e=>e.imp===0?'عطلة، '+X.holiday(e.n):(window.NEWSX&&tf(()=>NEWSX.explain({cur:e.cur,title:e.n}).name))||e.n;
const CC={USD:['US','أمريكا'],EUR:['EU','اليورو'],GBP:['GB','بريطانيا'],JPY:['JP','اليابان'],CNY:['CN','الصين'],AUD:['AU','أستراليا'],CAD:['CA','كندا'],NZD:['NZ','نيوزيلندا'],CHF:['CH','سويسرا'],ALL:['ALL','عالمي']};
const nextCard=()=>{ const n=nextNews(); if(!n) return ''; const m=(n.t-Date.now())/6e4, k=clamp(1-m/720,.04,1); return `<a class="card nx1" href="#agenda"><span class="ring" style="--k:${(k*100).toFixed(0)}"><b class="num">${m>0?(m>=60?Math.floor(m/60)+':'+String(Math.floor(m%60)).padStart(2,'0'):Math.floor(m)):0}</b><small>${m>=60?'ساعة':'دقيقة'}</small></span><span class="tx"><small>الخبر القوي القادم</small><b>${esc(newsName(n))}</b><small>${CC[n.cur]?CC[n.cur][1]:esc(n.cur)}، ${n.day===0?'اليوم':n.day===1?'باچر':'بعد باچر'} <span class="num">${esc(X.hhmm(n.t))}</span></small></span>${chev}</a>`; };
function homeFill(first){ if(!$('hPx')) return; if(HC&&!reading){ if(!HC.B.length){ if(HC.load()) HC.play(); } else HC.tick(); heroHead(); if(!HC.B.length&&X.last('XAU')) big(X.last('XAU')); }
  const q=tf(()=>X.sess()); if(q) set($('hSess'),isOpen('XAU')?(q.open&&q.open.length?'<i></i>'+q.open.map(o=>o.n).join(' + '):'<i></i>مفتوح'):'السوق مغلق');
  const un=tf(()=>X.unread())||0, u=$('hUn'); u.hidden=!un; u.textContent=un>9?'9+':un; tradeBox('hTrade',2); auto(); tools(); homeMk(); homeMaps(); prices(first); set($('hNews'),nextCard()); }
const getSt=()=>fetch('/api/trade/ea',{credentials:'same-origin'}).then(r=>r.ok?r.json():null).then(j=>{ if(j&&!j.error&&X.MT) X.MT.st=j; }).catch(()=>{});
const loadM9=()=>{ const M=window.M9; return M&&M.load&&(!M.at||Date.now()-M.at>6e4)?M.load().catch(()=>{}):Promise.resolve(); };
let stAt=0; const oldHome=AFTER.home;
AFTER.home=function(){ if(oldHome) tf(()=>oldHome.apply(this,arguments)); sp=''; reading=false; const [,k,n]=SPAN[span]; HC=Chart($('hCv'),{a:'XAU',tf:k,n,read:heroHead,end:e=>{ const l=$('hLp'); if(!l) return; l.classList.toggle('on',!!e); if(e){ l.style.left=e[0]+'px'; l.style.top=e[1]+'px'; } }}); if(HC.load()) HC.play(); homeFill(true); count(document.querySelector('#view .acc-b'));
  qa('[data-span]').forEach(b=>b.onclick=()=>{ span=b.dataset.span; qa('[data-span]').forEach(q=>q.setAttribute('aria-pressed',q===b)); HC.o.tf=SPAN[span][1]; HC.o.n=SPAN[span][2]; if(HC.load()) HC.play(); heroHead(); });
  qa('[data-mk]').forEach(b=>b.onclick=()=>{ mk=b.dataset.mk; qa('[data-mk]').forEach(q=>q.setAttribute('aria-selected',q===b)); homeMk(); });
  loadM9().then(()=>{ if(S.route==='home') homeFill(); }); if(window.INV) INV.load().then(tools).catch(()=>{}); if(Date.now()-stAt>6e4){ stAt=Date.now(); getSt().then(auto); } };

/* ===================== markets ===================== */
const CAT={all:'الكل',fav:'المفضلة',fx:'المعادن والعملات',idx:'المؤشرات',crypto:'الكريبتو'}; let cat='all', mv=store('mv')||'list', sort='';
const SES=[['سيدني',21,6],['طوكيو',0,9],['لندن',7,16],['نيويورك',12,21]];
const sessBar=()=>{ const d=new Date(), h=d.getUTCHours()+d.getUTCMinutes()/60, off=-d.getTimezoneOffset()/60, lc=v=>String(((v+off)%24+24)%24|0).padStart(2,'0')+':00', inn=(a,b)=>a<b?h>=a&&h<b:h>=a||h<b;
  return `<div class="card ses"><div class="ses-g" dir="ltr">${SES.map(([n,a,b])=>{ const on=inn(a,b); return `<div class="${on?'on':''}">${(a<b?[[a,b]]:[[a,24],[0,b]]).map(([p,q])=>`<i style="left:${(p/24*100).toFixed(2)}%;width:${((q-p)/24*100).toFixed(2)}%"></i>`).join('')}</div>`; }).join('')}<u style="left:${(h/24*100).toFixed(2)}%"></u></div>
   <div class="ses-l">${SES.map(([n,a,b])=>`<span class="${inn(a,b)?'on':''}"><b>${n}</b><small class="num ltr">${lc(a)}–${lc(b)}</small></span>`).join('')}</div></div>`; };
function mkList(){ let L=KEYS.filter(a=>cat==='all'||(cat==='fav'?S.favs.includes(a):AS[a].cat===cat)); if(sort) L=[...L].sort((a,b)=>(chg(b)-chg(a))*(sort==='d'?1:-1)); return L; }
VIEWS.markets=function(){ const L=mkList(), mx=Math.max(.3,...L.map(a=>Math.abs(chg(a))));
  return PAGE('mk',`${head('الأسواق',ib('search','بحث','data-search'))}${sessBar()}${tabs('cat',cat,Object.entries(CAT),'chips')}
   <div class="pbar"><button data-sort class="srt">${ic('swap',16)}${sort==='d'?'الأعلى صعوداً':sort==='u'?'الأعلى هبوطاً':'الترتيب الأصلي'}</button><span class="sw2"><button data-mv="list" aria-pressed="${mv==='list'}" aria-label="قائمة">${ic('list',19)}</button><button data-mv="heat" aria-pressed="${mv==='heat'}" aria-label="خريطة حرارية">${ic('grid',19)}</button><button data-mv="cmp" aria-pressed="${mv==='cmp'}" aria-label="مقارنة">${ic('markets',19)}</button></span></div>
   ${mv==='cmp'?cmpHtml():!L.length?'<p class="mt0">ماكو أصول هنا.</p>':mv==='list'?`<div class="lst">${L.map(mrow).join('')}</div>`:`<div class="heat">${L.map((a,i)=>{ const c=Math.round(chg(a)*20)/20; return `<a href="#analysis" data-a="${a}" class="${c>=0?'up':'dn'}${i===0&&L.length%2?' w':''}" style="--h:${(18+Math.abs(c)/mx*62).toFixed(0)}%"><b>${esc(AS[a].name)}</b><span class="num" data-px="${a}">${fpx(a,X.last(a))}</span><strong class="num" data-ch="${a}"></strong></a>`; }).join('')}</div>`}
   ${sec('اكتشف')}<div class="stk"><a class="card link1" href="#scanner"><i class="b-i">${ic('gauge',22,1)}</i><span class="tx"><b>الماسح الذكي</b><small>أقوى الأصول الآن</small></span>${chev}</a><a class="card link1" href="#daily"><i class="b-i">${ic('trophy',22,1)}</i><span class="tx"><b>التداول اليومي</b><small>رأي المدارس بكل أصل</small></span>${chev}</a></div>`); };
AFTER.markets=function(){ prices(true); cmpBind(); qa('[data-cat]').forEach(b=>b.onclick=()=>{ cat=b.dataset.cat; render(); }); qa('[data-mv]').forEach(b=>b.onclick=()=>{ mv=b.dataset.mv; store('mv',mv); render(); }); const s=document.querySelector('[data-sort]'); if(s) s.onclick=()=>{ sort=sort===''?'d':sort==='d'?'u':''; render(); }; };

/* ===================== chart page ===================== */
let an='view', AC=null, aKey='', ct=store('ct')||'c';
document.addEventListener('click',e=>{ const t=e.target.closest&&e.target.closest('[data-heat],[data-aheat]'); if(!t) return; if(t.dataset.heat!=null){ mv='heat'; store('mv',mv); } else { ct='h'; store('ct',ct); } },true);
const T=()=>TFK.includes(S.anTf)?S.anTf:(S.anTf='1H');
const assetSheet=()=>{ const sh=sheet(`<h3 class="sh-h">اختر الأصل</h3><div class="lst">${KEYS.map(a=>mrow(a).replace('class="mrow"',`class="mrow${a===S.asset?' cur':''}"`)).join('')}</div>`,{label:'اختر الأصل'}); prices(true); sh.body.querySelectorAll('.mrow').forEach(m=>m.addEventListener('click',()=>{ if(S.route==='analysis') setTimeout(render,0); else if(S.route==='schools') setTimeout(render,0); })); };
const BI={bull:['صاعد','up'],bear:['هابط','dn'],neutral:['محايد','']};
const levels=(a,t)=>{ const px=X.last(a), F=tf(()=>X.schoolsOf(a,t)), L=[]; if(F) F.rows.filter(r=>X.ids().includes(r.id)).forEach(r=>r.levels.forEach(q=>{ if(isFinite(q.price)) L.push({p:q.price,s:r.title.ar}); })); const U=[]; L.sort((x,y)=>y.p-x.p).forEach(l=>{ const e=U.find(u=>Math.abs(u.p-l.p)<px*2e-5); if(e){ if(!e.s.includes(l.s)) e.s.push(l.s); } else U.push({p:l.p,s:[l.s]}); }); return U; };
function anBody(a,t,Q){ if(an==='news'){ const C={XAU:['USD'],XAG:['USD'],EUR:['EUR','USD'],GBP:['GBP','USD']}[a]||['USD'], E=(X.events()||[]).filter(e=>C.includes(e.cur)&&e.imp>=2&&e.t>Date.now()-36e5).slice(0,8); return E.length?`<div class="card agd">${E.map(evRow).join('')}</div><a class="btng w" href="#agenda">كل الأخبار</a>`:`<p class="mt0">${S.newsState==='loading'?'جارٍ تحميل الأخبار…':'ماكو أخبار مهمة قريبة على هذا الأصل.'}</p>`; }
  if(an==='lv'){ const px=X.last(a), L=levels(a,t), up=L.filter(l=>l.p>px).slice(-6), dn=L.filter(l=>l.p<=px).slice(0,6); if(!L.length) return '<p class="mt0">المستويات غير جاهزة بعد.</p>'; const row=(l,c)=>`<div class="lvl ${c}"><i></i><b class="num ltr">${fpx(a,l.p)}</b><span>${esc(l.s.join(' + '))}</span><small class="num ltr">${(Math.abs(l.p-px)/px*100).toFixed(2)}%</small></div>`; return `<div class="card lv"><div>${up.map(l=>row(l,'dn')).join('')}</div><div class="lvl now"><i></i><b class="num ltr" data-px="${a}">${fpx(a,px)}</b><span>السعر الآن</span></div><div>${dn.map(l=>row(l,'up')).join('')}</div></div>`; }
  if(an==='sc') return `<div class="card">${mxHtml(a)}</div><a class="btng w" href="#schools">تفاصيل المدارس</a>`;
  if(!Q||!Q.votes||!Q.votes.length) return '<p class="mt0">جارٍ التحليل…</p>'; const V=Q.votes, B=V.filter(v=>v.bull).length, D=V.filter(v=>v.bear).length, neu=Q.bias==='neutral';
  const plan=tf(()=>X.planOf(a,t));
  return `<div class="card ver"><small>رأي المدارس على إطار <span class="num ltr">${t}</span></small><b class="${neu?'':Q.sell?'dn':'up'}">${neu?'لا اتجاه واضح':Q.sell?'الميل بيع':'الميل شراء'}</b><div class="vb" dir="ltr">${[...V].sort((x,y)=>(x.bull?1:x.bear?-1:0)-(y.bull?1:y.bear?-1:0)).map(v=>`<i class="${v.bull?'up':v.bear?'dn':''}"></i>`).join('')}</div><div class="vl"><span><i class="up"></i>صاعدة <b class="num">${B}</b></span><span><i></i>محايدة <b class="num">${V.length-B-D}</b></span><span><i class="dn"></i>هابطة <b class="num">${D}</b></span></div></div>
   ${gauges(a,t)}
   ${plan?`<button class="card link1" data-plan><i class="b-i">${ic('aim',22,1)}</i><span class="tx"><b>${Q.sell?'صفقة بيع':'صفقة شراء'}${Q.active?' قائمة':''}</b><small>الدخول <span class="num">${fpx(a,Q.mid)}</span>، الوقف <span class="num">${fpx(a,Q.sl)}</span></small></span>${chev}</button>`:''}
   <div class="card vs">${V.map(v=>`<div><span class="tx"><b>${v.k}</b><small>${esc(v.v||'')}</small></span><span class="mt"><i class="${v.bull?'up':v.bear?'dn':''}" style="width:${v.bull||v.bear?clamp(v.strength||40,8,100):0}%"></i></span><b class="${v.bull?'up':v.bear?'dn':'mu'}">${v.bull?'صاعد':v.bear?'هابط':'محايد'}</b></div>`).join('')}</div>`; }
VIEWS.analysis=function(){ const a=AS[S.asset]?S.asset:'XAU', t=T(), Q=tf(()=>X.analyze(a,t)), r=tf(()=>X.range24(a))||{}, s=tf(()=>X.series(a,t)), rsi=s&&s.rsi&&s.rsi[s.rsi.length-2], fav=S.favs.includes(a);
  return PAGE('an',`<header class="ah"><button class="pick" data-pick>${coin(a,38)}<span class="tx"><b>${esc(AS[a].name)}</b><small class="num ltr">${esc(AS[a].sym)}</small></span>${ic('carets',18)}</button><span class="sp"></span><button class="ib${fav?' on':''}" data-fav aria-label="المفضلة" aria-pressed="${fav}">${ic('star',21,fav)}</button><a class="ib" href="#alerts" aria-label="تنبيه سعر">${ic('bellplus',21)}</a></header>
   <div class="ap"><div><b class="num ltr" data-px="${a}">${fpx(a,X.last(a))}</b><span class="num" data-ch="${a}"></span></div><dl><div><dt>أعلى</dt><dd class="num ltr">${fpx(a,r.hi)}</dd></div><div><dt>أدنى</dt><dd class="num ltr">${fpx(a,r.lo)}</dd></div><div><dt class="ltr">RSI</dt><dd class="num ltr">${rsi?(+rsi).toFixed(1):'—'}</dd></div></dl></div>
   <div class="atf">${TFK.map(k=>`<button class="num" data-tf="${k}" aria-pressed="${k===t}">${k}</button>`).join('')}<span id="aCd" class="num"></span><span class="sw2">${[['c','candles','شموع'],['l','markets','خط'],['h','grid','حرارة']].map(q=>`<button data-ct="${q[0]}" aria-pressed="${ct===q[0]}" aria-label="${q[2]}">${ic(q[1],18)}</button>`).join('')}</span><a href="#chart" class="full" aria-label="رسم وأدوات">${ic('pencil',17)}</a></div>
   ${ct==='h'?`<div class="card hhc big" id="aHeat">${heatHtml(a)}</div>`:`<div class="ach"><canvas id="aCv" aria-label="${ct==='l'?'شارت الخط':'شارت الشموع'}"></canvas><div class="ohl num ltr" id="aOh" hidden></div></div>`}
   ${tabs('an',an,[['view','التحليل'],['sc','المدارس'],['lv','المستويات'],['news','الأخبار']],'line')}<div class="stk an-b">${anBody(a,t,Q)}</div>`); };
const TFM={'15m':9e5,'1H':36e5,'4H':144e5};
function anTick(){ const e=$('aCd'); if(e){ const m=TFM[T()], l=m-Date.now()%m, h=Math.floor(l/36e5); e.textContent=(h?h+':':'')+String(Math.floor(l%36e5/6e4)).padStart(2,'0')+':'+String(Math.floor(l%6e4/1e3)).padStart(2,'0'); } if(AC) AC.tick(); prices(); }
AFTER.analysis=function(){ const a=AS[S.asset]?S.asset:'XAU', t=T(); prices(true); qa('[data-ct]').forEach(b=>b.onclick=()=>{ ct=b.dataset.ct; store('ct',ct); render(); }); if(ct==='h') heatBind($('aHeat'),a);
  AC=ct==='h'?null:Chart($('aCv'),{a,tf:t,n:ct==='l'?96:58,candles:ct==='c',lines:()=>a==='XAU'?live().filter(g=>g.st==='open').slice(0,1).flatMap(g=>[{p:g.tp,c:'up',t:'الهدف'},{p:g.en,c:'a',t:'الدخول'},{p:g.sl,c:'dn',t:'الوقف'}]):[],read:b=>{ const o=$('aOh'); if(!o) return; o.hidden=!b; if(b) o.innerHTML=`<span>${hm(b.t)}</span>O <b>${fpx(a,b.o)}</b> H <b>${fpx(a,b.h)}</b> L <b>${fpx(a,b.l)}</b> C <b class="${b.c>=b.o?'up':'dn'}">${fpx(a,b.c)}</b>`; }});
  const k=a+t; if(AC&&AC.load()){ if(k!==aKey){ aKey=k; AC.play(); } else AC.draw(); } anTick();
  document.querySelector('[data-pick]').onclick=assetSheet; document.querySelector('[data-fav]').onclick=()=>{ S.favs=S.favs.includes(a)?S.favs.filter(x=>x!==a):[...S.favs,a]; X.saveFavs(); render(); };
  qa('.atf [data-tf]').forEach(b=>b.onclick=()=>{ S.anTf=b.dataset.tf; render(); }); qa('[data-an]').forEach(b=>b.onclick=()=>{ an=b.dataset.an; render(); }); const p=document.querySelector('[data-plan]'); if(p) p.onclick=()=>X.plan(a,t); bindEv(); loadM9().then(()=>AC&&AC.draw()); };

/* ===================== five schools ===================== */
VIEWS.schools=function(){ const a=AS[S.asset]?S.asset:'XAU', t=S.schTf&&TFK.includes(S.schTf)?S.schTf:T(), ids=X.ids(), N=X.snames(), V={}; TFK.forEach(k=>V[k]=tf(()=>X.votes(a,k))||[]); const B=TFK.map(k=>X.fbias(V[k])), u=B.filter(x=>x==='bull').length, d=B.filter(x=>x==='bear').length;
  const say=u===3?['كل الأطر صاعدة','up']:d===3?['كل الأطر هابطة','dn']:u>=2&&!d?['أغلب الأطر صاعدة','up']:d>=2&&!u?['أغلب الأطر هابطة','dn']:u&&d?['الأطر متعارضة، الأفضل الانتظار','']:['لا اتجاه واضح','']; const F=tf(()=>X.analyze(a,t)), plan=F&&tf(()=>X.planOf(a,t));
  return PAGE('sc',`${sub('المدارس الخمس','more')}<button class="card pick2" data-pick>${coin(a,42)}<span class="tx"><b>${esc(AS[a].name)}</b><small class="num ltr">${esc(AS[a].sym)}</small></span><b class="num ltr" data-px="${a}">${fpx(a,X.last(a))}</b>${ic('carets',18)}</button>
   <div class="say"><small>الخلاصة</small><b class="${say[1]}">${say[0]}</b></div>
   <div class="tf3">${TFK.map((k,i)=>`<button data-stf="${k}" aria-pressed="${k===t}" class="${BI[B[i]][1]}"><span class="num ltr">${k}</span><b>${BI[B[i]][0]}</b><small class="num ltr">${V[k].filter(v=>v.bull).length}↑ ${V[k].filter(v=>v.bear).length}↓</small></button>`).join('')}</div>
   ${plan?`<button class="card link1" data-plan><i class="b-i">${ic('aim',22,1)}</i><span class="tx"><b>${F.sell?'صفقة بيع':'صفقة شراء'}${F.active?' قائمة':''}</b><small>اضغط للخطة الكاملة</small></span>${chev}</button>`:''}
   ${sec('كل مدرسة على كل إطار')}<div class="card sct"><div class="sct-h"><span></span>${TFK.map(k=>`<span class="num ltr${k===t?' on':''}">${k}</span>`).join('')}</div>${ids.map(id=>`<div class="sct-r"><span>${esc(N[id].ar)}</span>${TFK.map(k=>{ const v=V[k].find(q=>q.id===id), c=v&&v.bull?'up':v&&v.bear?'dn':''; return `<span class="cell ${c}" style="--h:${v&&c?clamp((v.strength||30)*.62,14,62).toFixed(0):0}%">${v&&v.ready!==false?`${ic(c==='up'?'up':c==='dn'?'down':'minus',14)}<b class="num">${v.strength||0}</b>`:'—'}</span>`; }).join('')}</div>`).join('')}</div>
   ${sec('المستويات','<span class="num ltr">'+t+'</span>')}${(()=>{ const o=an; an='lv'; const h=anBody(a,t); an=o; return h; })()}<p class="ft">تحليل من الشموع المغلقة فقط، وليس نصيحة مالية.</p>`); };
AFTER.schools=function(){ prices(true); document.querySelector('[data-pick]').onclick=assetSheet; qa('[data-stf]').forEach(b=>b.onclick=()=>{ S.schTf=b.dataset.stf; render(); }); const p=document.querySelector('[data-plan]'); if(p) p.onclick=()=>X.plan(S.asset,S.schTf||T()); };

/* ===================== trades ===================== */
let fi='all', fs='all'; const FI={all:['الكل',()=>1],win:['ربح',g=>g.st==='win'],loss:['خسارة',g=>g.st==='loss'],off:['غيرها',g=>/be|off/.test(g.st)]};
const srow=g=>{ const p=pips(g); return `<button class="srow" data-sig="${g.k}">${dirIc(g.d,40)}<span class="tx"><b>${g.d>0?'شراء':'بيع'} <span class="num ltr">${f2(g.en)}</span></b><small><bdi>${g.src}</bdi>، <span class="num">${hm(g.t)}</span></small></span><span class="pr">${p!=null&&g.st!=='open'?`<b class="num ${cls(p)}">${sgn(p)}</b><small>${ST[g.st]}</small>`:`<small>${ST[g.st]}</small>`}</span></button>`; };
VIEWS.signals=function(){ const all=signals().filter(g=>g.st!=='open'&&g.st!=='wait'), by=all.filter(g=>fs==='all'||g.src===fs), L=by.filter(FI[fi][1]).slice(0,60), G=[]; L.forEach(g=>{ const d=day(g.t); if(!G.length||G[G.length-1][0]!==d) G.push([d,[]]); G[G.length-1][1].push(g); });
  return PAGE('sg',`${head('الصفقات',`<a class="ib" href="#trades" aria-label="سجل الحساب">${ic('bars',21)}</a>`)}<div id="sLive" class="stk">${live().map(liveCard).join('')||empty()}</div>
   ${sec('الصفقات السابقة')}<div class="flt">${tabs('fs',fs,[['all','كل المصادر'],['M9','M9'],['مؤشر باقر','مؤشر باقر']],'chips')}${tabs('fi',fi,Object.entries(FI).map(([k,v])=>[k,`${v[0]} <span class="num">${by.filter(v[1]).length}</span>`]),'line')}</div>
   ${G.map(([d,q])=>`<h3 class="dayh">${d}</h3><div class="card lst2">${q.map(srow).join('')}</div>`).join('')||`<p class="mt0">${loaded()?'ماكو صفقات بهذا التصنيف في الأيام الأخيرة.':'جارٍ التحميل…'}</p>`}`); };
AFTER.signals=function(){ const l=$('sLive'); if(l) l._h=l.innerHTML; qa('[data-fi]').forEach(b=>b.onclick=()=>{ fi=b.dataset.fi; render(); }); qa('[data-fs]').forEach(b=>b.onclick=()=>{ fs=b.dataset.fs; render(); }); loadM9().then(()=>{ if(S.route==='signals') render(); }); };

/* ===================== tools ===================== */
const TOOLS=()=>[['الذهب والتداول',[['m9','scales','M9'],['hamoody','aim','مؤشر باقر'],['schools','cap','المدارس الخمس'],['chart','pencil','الرسم على الشارت'],['trades','bars','سجل الصفقات'],['link','mt5','ربط الحساب']]],
  ['السوق',[['scanner','gauge','الماسح الذكي'],['daily','trophy','التداول اليومي'],['agenda','calendar','الأخبار']]],
  ['حسابي',[['account','user','حسابي'],['prefs','gear','الإعدادات'],['alerts','bell','التنبيهات'],['set-notif','sound','الإشعارات'],['set-risk','shield','المخاطرة'],['about','info','عن المحلل']]]];
VIEWS.more=function(){ return PAGE('tl',`${head('الأدوات')}<button class="srch w" data-search>${ic('search',19)}<span>ابحث عن أداة أو أصل أو إعداد</span></button>
   <div class="feat"><a class="card" href="#invest"><i class="b-i l">${ic('coins',26,1)}</i><b>تداول استثمار</b><small id="tInv">خطة الذهب خطوة بخطوة</small></a><a class="card" href="#mt5"><i class="b-i l">${ic('zap',26,1)}</i><b>التداول التلقائي</b><small id="tMt">MT5</small></a></div>
   ${TOOLS().map(([t,L])=>`${sec(t)}<div class="grid3">${L.map(([r,i,n])=>`<a href="#${r}">${ic(i,26,1)}<u data-dot="${r}" hidden></u><span>${n}</span></a>`).join('')}</div>`).join('')}${S.isOwner?`<a class="card link1" href="#admin"><i class="b-i">${ic('key',22,1)}</i><span class="tx"><b>لوحة التحكم</b><small>للمالك فقط</small></span>${chev}</a>`:''}`); };
function toolsTick(){ const L=live(), st=X.MT&&X.MT.st, D={m9:L.some(g=>g.src==='M9'),hamoody:L.some(g=>g.src!=='M9'),mt5:!!(st&&st.connected&&st.autoEa&&st.autoEa.on),alerts:(tf(()=>X.unread())||0)>0}; qa('[data-dot]').forEach(e=>e.hidden=!D[e.dataset.dot]); const V=window.INV&&tf(()=>INV.get()); if(V&&$('tInv')) set($('tInv'),V.all?'كل الشروط جاهزة':`${V.ok.filter(Boolean).length} من ${V.ok.length} شروط جاهزة`); if(st&&st.connected&&$('tMt')) set($('tMt'),st.autoEa&&st.autoEa.on?'يعمل الآن':'متوقف'); }
AFTER.more=function(){ toolsTick(); loadM9().then(toolsTick); if(window.INV) INV.load().then(toolsTick).catch(()=>{}); if(Date.now()-stAt>6e4){ stAt=Date.now(); getSt().then(toolsTick); } };

/* ===================== news and sessions ===================== */
let imp='hi', more=false;
function evRow(e){ const x=e.imp===0?null:window.NEWSX&&tf(()=>NEWSX.explain({cur:e.cur,title:e.n,forecast:e.f,previous:e.p,actual:e.a})), past=e.t<Date.now(), c=CC[e.cur]||[e.cur,e.cur];
  if(!x) return `<div class="ev off"><span class="ev-t"><b class="num">—</b></span><span class="tx"><b>عطلة: ${esc(X.holiday(e.n))}</b><small>${esc(c[1])}</small></span></div>`;
  return `<details class="ev${past?' past':''}"><summary><span class="ev-t"><b class="num">${esc(X.hhmm(e.t))}</b><i class="im i${e.imp}" aria-label="التأثير ${e.imp===3?'قوي':e.imp===2?'متوسط':'خفيف'}"><u></u><u></u><u></u></i></span><span class="tx"><b>${esc(x.name)}</b><small>${esc(c[1])}</small></span><span class="ev-v">${e.a?`<b class="num ltr">${esc(e.a)}</b><small>النتيجة</small>`:e.f&&e.f!=='—'?`<b class="num ltr mu">${esc(e.f)}</b><small>المتوقع</small>`:''}</span></summary>
   <div class="ev-b"><div class="kv3"><span><small>النتيجة</small><b class="num ltr">${esc(e.a||'—')}</b></span><span><small>المتوقع</small><b class="num ltr">${esc(e.f)}</b></span><span><small>السابق</small><b class="num ltr">${esc(e.p)}</b></span></div>${x.result?`<p class="hl">${esc(x.result)}</p>`:''}<p>${esc(x.what)}</p><p>${esc(x.higher)}</p>${x.lower?`<p>${esc(x.lower)}</p>`:''}<p class="mu">يأثر على: ${esc(x.affects).replace(/ · /g,'، ')}</p></div></details>`; }
const bindEv=()=>qa('details.ev').forEach(d=>d.ontoggle=()=>{ if(d.open) qa('details.ev[open]').forEach(q=>{ if(q!==d) q.open=false; }); });
VIEWS.agenda=function(){ const E=X.events()||[], cur=S.agendaDay||0, N=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'], D=[0,1,2].map(k=>{ const d=new Date(); d.setDate(d.getDate()+k); return [k,d,E.filter(e=>e.day===k&&e.imp===3).length]; }), L=E.filter(e=>e.day===cur&&(imp==='all'||e.imp===3||e.imp===0)), H=(S.headlines||[]).slice(0,more?20:5);
  return PAGE('ag',`${sub('الأخبار','markets')}${nextCard()}<div class="days3">${D.map(([k,d,n])=>`<button data-day="${k}" aria-pressed="${k===cur}"><small>${k===0?'اليوم':k===1?'باچر':N[d.getDay()]}</small><b class="num">${d.getDate()}</b><span>${n?`<span class="num">${n}</span> قوية`:'هادئ'}</span></button>`).join('')}</div>
   <div class="pbar">${tabs('imp',imp,[['hi','القوية فقط'],['all','كل الأخبار']],'chips')}</div>
   ${L.length?`<div class="card agd">${L.map(evRow).join('')}</div>`:`<p class="mt0">${S.newsState==='loading'?'جارٍ تحميل الأخبار…':!E.length?'الأجندة غير متاحة مؤقتاً من المصدر. نعيد المحاولة تلقائياً.':imp==='hi'?'ماكو أخبار قوية بهذا اليوم.':'ماكو أخبار بهذا اليوم.'}</p>`}
   ${H.length?`${sec('العناوين')}<div class="hdl">${H.map(h=>`<a href="${esc(h.link)}" target="_blank" rel="noopener noreferrer"><b ${h.lang==='en'?'dir="ltr"':''}>${esc(h.title)}</b><small>${esc(h.source)}، ${X.ago(h.t)}</small></a>`).join('')}</div>${(S.headlines||[]).length>5?`<button class="btng w" data-more>${more?'عرض أقل':'عناوين أكثر'}</button>`:''}`:''}
   ${sec('جلسات اليوم')}${sessBar()}<p class="ft">المصادر: ${((S.newsSources||[]).length?S.newsSources:[{name:'Forex Factory',url:'https://www.forexfactory.com/calendar'},{name:'FXStreet',url:'https://www.fxstreet.com/news'}]).map(s=>`<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.name)}</a>`).join('، ')}. الأوقات بتوقيت جهازك، ويوصلك تنبيه قبل كل خبر قوي بـ <span class="num">15</span> دقيقة.</p>`); };
AFTER.agenda=function(){ qa('[data-day]').forEach(b=>b.onclick=()=>{ S.agendaDay=+b.dataset.day; render(); }); qa('[data-imp]').forEach(b=>b.onclick=()=>{ imp=b.dataset.imp; render(); }); const m=document.querySelector('[data-more]'); if(m) m.onclick=()=>{ more=!more; render(); }; bindEv(); };

/* ===================== alerts ===================== */
{ const old=AFTER.alerts; let form=false;
const nm=x=>x.type==='price'?(AS[x.asset]?AS[x.asset].name:'تنبيه سعر'):x.type==='signal'?'إشارة مؤكدة':'خبر قوي';
VIEWS.alerts=function(){ const tab=S.alertsTab||'active', L=S.alerts, Hh=S.history.filter(h=>h.title||AS[h.asset]), a=AS[S.asset]?S.asset:'XAU';
  const act=L.map(x=>`<div class="alr${x.on?'':' o'}">${x.type==='price'&&AS[x.asset]?coin(x.asset,40):`<i class="b-i">${ic(x.type==='signal'?'target':'news',20,1)}</i>`}<span class="tx"><b>${nm(x)}${x.type==='price'?` <span class="num ltr">${fpx(x.asset,x.p)}</span>`:''}</b><small>${x.note?esc(x.note):x.type==='price'?(x.cond==='above'?'إذا صعد فوقه':'إذا نزل تحته'):x.type==='signal'?'بثقة '+S.prefs.minConf+'% فأكثر':'قبل الخبر بربع ساعة'}</small></span>${X.sw(x.on,`data-tog="${x.id}"`,'تشغيل التنبيه')}<button class="ib s" data-rm="${x.id}" aria-label="حذف التنبيه">${ic('trash',19)}</button></div>`).join('');
  const his=Hh.map(h=>`<div class="hsr"><i class="${h.kind==='sell'?'dn':h.kind==='buy'?'up':''}"></i><span class="tx"><b>${h.title?esc(h.title):esc(AS[h.asset].name)+(h.cond==='above'?' تجاوز ':' نزل تحت ')+`<span class="num ltr">${fpx(h.asset,h.p)}</span>`}</b><small>${esc(h.title?h.body||'':h.note||'')}</small></span><small class="num">${day(h.at)==='اليوم'?hm(h.at):new Date(h.at).toLocaleDateString('en-GB',{day:'2-digit',month:'2-digit'})}</small></div>`).join('');
  return PAGE('al',`${sub('التنبيهات','home')}${tabs('at',tab,[['active',`المفعّلة <span class="num">${L.filter(x=>x.on).length}</span>`],['history',`السجل <span class="num">${Hh.length}</span>`]],'line')}
   ${tab==='active'?(act?`<div class="card lst2">${act}</div>`:'<p class="mt0">ما عندك تنبيهات. أضف سعر ونخبرك أول ما يوصله.</p>'):(his?`<div class="card lst2">${his}</div>`:'<p class="mt0">ما وصلك أي تنبيه بعد.</p>')}
   <details class="card nal" ${form?'open':''}><summary><i class="b-i">${ic('plus',22)}</i><b>تنبيه سعر جديد</b></summary><form id="af"><label>الأصل<select id="aa">${KEYS.map(k=>`<option value="${k}" ${k===a?'selected':''}>${AS[k].name}</option>`).join('')}</select></label><div class="row2"><label>الشرط<select id="ac"><option value="above">يصعد فوق</option><option value="below">ينزل تحت</option></select></label><label>السعر<input id="ap" type="number" step="any" inputmode="decimal" required value="${(+X.last(a)||0).toFixed(AS[a].dec)}"></label></div>
     <div class="stp">${[-.5,-.2,.2,.5].map(v=>`<button type="button" data-stp="${v}" class="num ltr">${v>0?'+':'−'}${Math.abs(v)}%</button>`).join('')}</div><label>ملاحظة (اختياري)<input id="an" maxlength="60" placeholder="مثلاً: قاع جلسة آسيا"></label><button class="btnp" type="submit">إضافة التنبيه</button></form></details>`); };
AFTER.alerts=function(){ if(old) old.apply(this,arguments); const d=document.querySelector('.nal'); if(d) d.ontoggle=()=>{ form=d.open; }; qa('[data-stp]').forEach(b=>b.onclick=()=>{ const k=$('aa').value, v=+b.dataset.stp; $('ap').value=(X.last(k)*(1+v/100)).toFixed(AS[k].dec); $('ac').value=v>0?'above':'below'; }); }; }

/* ===================== settings ===================== */
const row=(i,t,o={})=>{ const e=`<i class="li">${ic(i,21)}</i><span class="tx"><b>${t}</b>${o.s?`<small>${o.s}</small>`:''}</span>${o.end!=null?o.end:`${o.v?`<em>${o.v}</em>`:''}${chev}`}`; return o.href?`<a class="li-r" href="${o.href}"${o.id?` id="${o.id}"`:''}>${e}</a>`:`<div class="li-r">${e}</div>`; };
const group=(t,r)=>`${sec(t)}<div class="card grp">${r.join('')}</div>`;
const SC=[['ict','ICT + SMC'],['snr','الدعم والمقاومة'],['pa','حركة السعر'],['wyc','وايكوف'],['elw','إليوت وفيبوناتشي']];
VIEWS.prefs=function(){ const P=S.prefs, me=S.session||{}, nm=esc(me.name||'زائر'), L=X.L, now=window.__gAccNow(), mt=X.mt(), mo=R.dataset.axmotion!=='off'&&!R.classList.contains('still');
  return PAGE('st',`${sub('الإعدادات','more')}<a class="card me" href="#account"><img src="assets/me.jpg" alt=""><span class="tx"><b>${nm}</b><small>${S.isOwner?'المالك':'عضو'}</small></span>${chev}</a>
   ${group('الحساب',[row('mt5','حساب MT5',{href:'#link',v:mt==='on'?'مربوط':mt==='wait'?'قيد الربط':'غير مربوط'}),row('zap','التداول التلقائي',{href:'#mt5'}),row('shield','المخاطرة',{href:'#set-risk',v:`<span class="num ltr">${P.risk}%</span>`}),...(S.isOwner?[row('key','لوحة التحكم',{href:'#admin'})]:[row('star','اشتراكي',{href:'#',id:'gSub',s:'<span id="gSubT">4.99 € شهرياً · إدارة أو إلغاء</span>'})])])}
   ${sec('لون التطبيق',`<span>${L(now)}</span>`)}<div class="card clr" role="group" aria-label="لون التطبيق">${Object.keys(X.ACCS).map(k=>{ const c=X.ACCS[k]; return `<button data-gkeep data-nc="${k}" aria-pressed="${k===now}" aria-label="${L(k)}" style="background:linear-gradient(145deg,${c.a1},${c.a2} 45%,${c.a3})"></button>`; }).join('')}</div>
   ${group('العرض',[row('spark','الحركات',{end:X.sw(mo,'id="nMo"','الحركات')}),row('globe','اللغة',{href:'#set-lang',v:R.lang==='en'?'English':'العربية'}),row('clock','نظام الوقت',{end:`<div class="sgm"><button data-clock="12" aria-pressed="${P.clock===12}">12h</button><button data-clock="24" aria-pressed="${P.clock===24}">24h</button></div>`}),row('palette','التصميم القديم',{end:'<button class="mini2" id="nCl">الرجوع إله</button>'})])}
   ${group('الإشعارات',[row('bell','أنواع الإشعارات',{href:'#set-notif',v:X.pushOn()?'مفعّلة':'متوقفة'}),row('sound','صوت التنبيه',{end:X.sw(P.sound,'data-gflag="sound"','صوت التنبيه')}),row('gauge','أقل ثقة للتنبيه',{end:`<span class="gs-num"><input id="p-min" type="number" min="50" max="95" inputmode="numeric" value="${P.minConf}">%</span>`})])}
   ${group('المدارس في التحليل',[...SC.map(c=>row('cap',c[1],{end:X.sw(P.schools[c[0]],`data-school="${c[0]}"`,c[1])})),row('candles','الإطار الافتراضي',{end:`<select id="p-tf" class="gs-sel">${TFK.map(t=>`<option ${t===P.tf?'selected':''}>${t}</option>`).join('')}</select>`})])}
   ${group('أخرى',[row('info','عن المحلل',{href:'#about'}),row('pencil','رسومات الشارت',{end:'<button class="mini2" id="p-cleard">مسح</button>'}),row('swap','الإعدادات الأصلية',{end:'<button class="mini2" id="p-reset">إعادة ضبط</button>'})])}
   <button class="btng w out" id="gOut">${ic('logout',20)} تسجيل الخروج</button>`); };
{ const old=AFTER.prefs; AFTER.prefs=function(){ tf(()=>old&&old.apply(this,arguments)); qa('[data-nc]').forEach(b=>b.onclick=()=>window.__gAcc(b.dataset.nc));
  const m=$('nMo'); if(m) m.onclick=()=>{ const on=m.getAttribute('aria-checked')!=='true'; try{ localStorage.setItem('axMotion',on?'on':'off'); if(on) localStorage.setItem('mrpro-gStill','false'); }catch(e){} R.dataset.axmotion=on?'on':'off'; if(on) R.classList.remove('still'); m.setAttribute('aria-checked',on); };
  const c=$('nCl'); if(c) c.onclick=()=>{ try{ localStorage.setItem('axDesign2','classic'); }catch(e){} location.reload(); }; }; }

/* ===================== account ===================== */
{ const old=AFTER.account; VIEWS.account=function(){ const ac=X.acct()||{}, me=S.session||{}, br=ac.broker, plan=ac.plan==='owner'?'المالك':ac.plan==='pro'?'Pro':ac.plan==='vip'?'VIP':ac.plan==='expired'?'منتهية':'تجربة مجانية', st=X.MT&&X.MT.st, hb=st&&st.connected&&st.hb;
  return PAGE('ac',`${sub('حسابي','more')}<div class="idc"><img src="assets/me.jpg" alt=""><b>${esc(ac.name||me.name||'باقر')}</b><small class="ltr">${esc(ac.email||me.email||'')}</small><span class="pill open">${ic('crown',14,1)} ${plan}</span></div>
   ${hb?`<a class="card acc" href="#mt5"><span class="acc-h"><small>${st.demo?'الحساب التجريبي':'الحساب الحقيقي'}</small></span><b class="acc-b num ltr">${f2(hb.eq!=null?hb.eq:hb.bal)} <small>${esc(hb.cur||'USD')}</small></b></a>`:''}
   ${group('التداول',[row('mt5',br&&br.mode==='real'?'حساب حقيقي':'الحساب المربوط',{s:!br?'غير مربوط':br.mode==='demo'?'حساب تجريبي':`<span class="ltr">${esc((br.provider||'').toUpperCase()+' '+String(br.login||''))}</span>`,end:'<button class="mini2" id="acBroker">تغيير</button>'}),row('bars','سجل الصفقات',{href:'#trades'}),row('bell','التنبيهات',{href:'#alerts'})])}
   ${group('الاشتراك',[row('crown',plan,{s:ac.plan==='trial'&&ac.daysLeft!=null?`متبقٍ <span class="num">${ac.daysLeft}</span> من <span class="num">7</span> أيام`:ac.planUntil?'حتى '+new Date(ac.planUntil).toLocaleDateString('ar-u-nu-latn'):'كل الأدوات مفتوحة',end:''}),...(S.isOwner?[]:[row('star','إدارة الاشتراك',{href:'#prefs'})])])}
   <button class="btng w out" id="acOut">${ic('logout',20)} تسجيل الخروج</button>`); };
  AFTER.account=function(){ if(old) old.apply(this,arguments); if(Date.now()-stAt>6e4){ stAt=Date.now(); getSt().then(()=>{ if(S.route==='account') render(); }); } }; }

/* ===================== tool pages: the same header with a way back ===================== */
const wrap=(r,to,t,fix)=>{ const o=VIEWS[r]; if(o) VIEWS[r]=function(){ let h=o.apply(this,arguments); if(fix) h=fix(h); return `<div class="pg wr">${sub(t,to,r==='hamoody'?ib('bell','إشعارات','id="h2Push"'):'')}</div>`+h; }; };
wrap('invest','more','تداول استثمار'); wrap('chart','analysis','الرسم على الشارت');
VIEWS.m9=function(){ const M=window.M9||{}, L=signals().filter(g=>g.src==='M9'), Lv=L.filter(g=>g.st==='open'||g.st==='wait'), G=[]; L.filter(g=>g.st!=='open'&&g.st!=='wait').slice(0,20).forEach(g=>{ const d=day(g.t); if(!G.length||G[G.length-1][0]!==d) G.push([d,[]]); G[G.length-1][1].push(g); });
  return PAGE('m9p',`${sub('M9','more')}<div class="ap"><div><b class="num ltr" data-px="XAU">${fpx('XAU',X.last('XAU'))}</b><span class="num" data-ch="XAU"></span></div><a class="full" href="#analysis" data-xau>${ic('candles',16)}الشارت</a></div>${M.err?`<p class="mt0">${esc(M.err)}</p>`:''}
   ${sec('الصفقة الآن')}<div class="stk" id="mLive">${Lv.map(liveCard).join('')||`<div class="card none"><span class="radar"><i></i></span><span class="tx"><b>${M.at?'ننتظر الفرصة القادمة':'جارٍ التحميل'}</b><small>يوصلك إشعار فور ظهور صفقة</small></span></div>`}</div>
   ${G.length?sec('آخر الصفقات'):''}${G.map(([d,q])=>`<h3 class="dayh">${d}</h3><div class="card lst2">${q.map(srow).join('')}</div>`).join('')}<p class="ft">إشارات للمساعدة فقط، وليست ضماناً للربح.</p>`); };
{ const o=AFTER.m9; AFTER.m9=function(){ if(o) tf(()=>o.apply(this,arguments)); prices(true); }; }
wrap('mt5','more','التداول التلقائي'); wrap('hamoody','more','مؤشر باقر',h=>h.replace(/<header class="h3-top[\s\S]*?<\/header>/,''));
{ const o=VIEWS.trades; VIEWS.trades=function(){ return o.apply(this,arguments).replace('<h1>الصفقات</h1>','<h1>السجل والأوامر</h1>'); }; }

/* ===================== search ===================== */
const FIND=()=>TOOLS().flatMap(([g,L])=>L.map(([r,i,n])=>[r,i,n,g])).concat([['invest','coins','تداول استثمار','الذهب'],['mt5','zap','التداول التلقائي','التداول'],['home','home','الرئيسية',''],['markets','markets','الأسواق',''],['analysis','candles','الشارت',''],['signals','target','الصفقات',''],['set-lang','globe','اللغة','الإعدادات'],['set-theme','palette','لون التطبيق','الإعدادات']]);
function search(){ const sh=sheet(`<label class="srch in">${ic('search',19)}<input id="pq" type="search" placeholder="ذهب، BTC، تنبيه…" autocomplete="off" enterkeyhint="go"></label><div id="pr"></div>`,{label:'بحث',cls:'tall'}); const q=$('pq');
  const draw=()=>{ const v=q.value.trim().toLowerCase(), a=KEYS.filter(k=>!v||AS[k].name.includes(v)||AS[k].sym.toLowerCase().includes(v)||k.toLowerCase().includes(v)), p=FIND().filter(r=>!v||r[2].toLowerCase().includes(v)||r[0].includes(v)); $('pr').innerHTML=(v?'':'<h3 class="dayh">الأسواق</h3>')+`<div class="lst">${(v?a:a.slice(0,4)).map(mrow).join('')}</div>`+(p.length?`<h3 class="dayh">الصفحات</h3><div class="fnd">${p.map(r=>`<a class="li-r" href="#${r[0]}"><i class="li">${ic(r[1],21)}</i><span class="tx"><b>${r[2]}</b></span>${r[3]?`<em>${r[3]}</em>`:''}</a>`).join('')}</div>`:'')+(!a.length&&!p.length?'<p class="mt0">ماكو نتيجة. جرّب اسم ثاني.</p>':''); prices(true); };
  q.oninput=draw; q.onkeydown=e=>{ if(e.key==='Enter'){ const f=sh.body.querySelector('#pr a'); if(f) f.click(); } }; draw(); setTimeout(()=>q.focus({preventScroll:true}),260); }
document.addEventListener('click',e=>{ if(e.target.closest('[data-search]')) search(); });

/* ===================== trade capsule above the dock ===================== */
const cap=document.createElement('button'); cap.id='pcap'; cap.type='button'; cap.setAttribute('aria-label','الصفقة الآن'); document.body.appendChild(cap); let capG=null;
const NOCAP={signals:1,analysis:1,chart:1,hamoody:1,m9:1,invest:1};
function capsule(){ const r=S.route, g=live().find(x=>x.st==='open')||null, scr=scrollY||document.scrollingElement.scrollTop, show=!!g&&!NOCAP[r]&&!(r==='home'&&scr<620)&&!SH; cap.classList.toggle('on',show); R.classList.toggle('has-cap',!!g&&!NOCAP[r]); if(!g) return; capG=g; const p=pips(g), px=A().last('XAU')||g.en, k=clamp((px-g.sl)/((g.tp-g.sl)||1),0,1)*100;
  set(cap,`${dirIc(g.d,34)}<span class="tx"><b>${g.d>0?'شراء':'بيع'} الذهب</b><small class="num ltr">${f2(px)}</small></span><b class="num ${cls(p)}">${sgn(p)} <small>بيب</small></b><i class="cp" dir="ltr"><u style="width:${k.toFixed(1)}%"></u></i>`); }
cap.onclick=()=>sigSheet(capG); addEventListener('scroll',()=>capsule(),{passive:true});

/* ===================== glass: lights, press light, reveal on scroll, price bar, dock drag ===================== */
const gx=document.createElement('div'); gx.id='glx'; gx.innerHTML='<i></i><i></i><i></i>'; gx.setAttribute('aria-hidden','true'); document.body.prepend(gx);
// each page has its own light: three places as [x, y, size] in parts of the screen
const LIGHT={home:[[.1,-.2,1.35],[-.45,.42,.8],[.4,.72,1]],markets:[[-.35,-.16,1],[.42,.3,.8],[-.3,.75,1.1]],analysis:[[.35,-.22,1],[-.5,.5,.7],[.3,.8,1.1]],signals:[[.4,-.12,1.05],[-.4,.36,.8],[.2,.8,1]],more:[[-.1,-.1,1.25],[.5,.45,.8],[-.4,.78,1]]}, LK=Object.values(LIGHT);
let ly=0; const lights=()=>{ const r=S.route||'home', L=LIGHT[r]||LK[[...r].reduce((a,c)=>a+c.charCodeAt(0),0)%5], H=innerHeight, W=Math.min(innerWidth,520); [...gx.children].forEach((e,i)=>{ const [x,y,z]=L[i]; e.style.transform=`translate3d(${(x*W).toFixed(0)}px,${(y*H-ly*(.05+i*.05)).toFixed(0)}px,0) scale(${z})`; }); };
const PR='.card,.grid3>a,.heat>a,.tf3>button,.days3>button,.btnp,.btng,.btn,.mt-btn,.mt-lot,.ib,.back,.full,.ptab.pch button,.mini2,.rb-card'; let pe=null;
document.addEventListener('pointerdown',e=>{ const t=e.target.closest&&e.target.closest(PR); if(!t||calm()||!R.classList.contains('nr')) return; const act=t.matches('a,button')||t.querySelector(':scope>summary'), b=t.getBoundingClientRect(); { const u=(e.clientX-b.left)/b.width-.5, v=(e.clientY-b.top)/b.height-.5, q=b.width>120?1:0; t.style.setProperty('--ry',(u*13*q).toFixed(1)+'deg'); t.style.setProperty('--rx',(-v*11*q).toFixed(1)+'deg'); } t.style.setProperty('--mx',(e.clientX-b.left).toFixed(0)+'px'); t.style.setProperty('--my',(e.clientY-b.top).toFixed(0)+'px'); if(act&&!e.target.closest('input,select')){ pe=t; t.classList.add('prs'); } },{passive:true});
['pointerup','pointercancel','scroll'].forEach(n=>addEventListener(n,()=>{ if(pe){ const t=pe; pe=null; setTimeout(()=>t.classList.remove('prs'),60); } },{passive:true,capture:true}));
// choices: the glass drop slides from the old choice, and what follows comes in from that side
const CH='.ptab,.hseg,.sw2,.atf,.sgm', SEL='button[aria-selected=true],button[aria-pressed=true]';
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('button'), c=b&&b.closest(CH); if(!c||calm()||!R.classList.contains('nr')) return; const old=c.querySelector(SEL), r0=old&&old.getBoundingClientRect(), par=c.closest('.pg'), L=qa(CH), k=L.indexOf(c), side=r0?Math.sign(b.getBoundingClientRect().left-r0.left):0; if(!old||old===b) return;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{ const c2=c.isConnected?c:qa(CH)[k], n=c2&&c2.querySelector(SEL); if(!n) return; const r=n.getBoundingClientRect(); if(!r.width) return; tf(()=>n.animate([{transform:`translateX(${r0.left+r0.width/2-r.left-r.width/2}px) scaleX(${(r0.width/r.width).toFixed(3)})`},{transform:`translateX(${side*6}px) scale(1.1,.9)`,offset:.55},{transform:'none'}],{duration:560,easing:'cubic-bezier(.3,.9,.3,1)',pseudoElement:'::before'}));
    if(c2.matches('.hseg,.sgm')) return; const box=c2.closest('.pbar')||c2; let s=box.nextElementSibling, i=0; while(s&&i<7){ if(!s.matches('.ptab,.pbar')){ (s.matches('.heat,.lst,.an-b,.lst2')&&s.children.length<14?[...s.children]:[s]).forEach(x=>{ x.animate([{opacity:0,transform:`translateX(${side*38}px) scale(.96)`},{opacity:1,transform:'none'}],{duration:520,delay:Math.min(i++,8)*40,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'}); }); } s=s.nextElementSibling; } })); },true);
// blocks below the fold rise into place the first time they are reached
const RV='.pg>*:not(.bento):not(.grid3):not(.heat):not(.stk),.bento>*,.grid3>*,.heat>*,.stk>*,.screen>*:not(.pg),.ax>*,.rb-home>*', seen=new WeakSet();
const io=window.IntersectionObserver?new IntersectionObserver(E=>{ let n=0; E.forEach(e=>{ if(!e.isIntersecting) return; io.unobserve(e.target); if(calm()||e.boundingClientRect.top<innerHeight*.72) return; e.target.animate([{opacity:0,transform:'translateY(46px) scale(.94)'},{opacity:1,transform:'none'}],{duration:720,delay:Math.min(n++,5)*55,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'}); }); },{rootMargin:'0px 0px -70px'}):null;
let rt=0; const reveal=()=>{ rt=0; if(!io||!R.classList.contains('nr')) return; qa(RV,$('view')).forEach(e=>{ if(seen.has(e)) return; seen.add(e); if(e.getBoundingClientRect().top>innerHeight-70) io.observe(e); }); };
if($('view')) new MutationObserver(()=>{ if(!rt) rt=requestAnimationFrame(reveal); }).observe($('view'),{childList:true,subtree:true}); reveal();
// price bar: shown when the big price has scrolled away
const top=document.createElement('button'); top.id='ptop'; top.type='button'; top.setAttribute('aria-label','رجوع للأعلى'); document.body.appendChild(top);
const topBar=()=>{ const r=S.route, y=scrollY||document.scrollingElement.scrollTop, a=r==='home'?'XAU':r==='analysis'?(AS[S.asset]?S.asset:'XAU'):null, on=!!a&&!SH&&y>(r==='home'?210:130); top.classList.toggle('on',on); if(on){ const c=A().change24(a); set(top,`${coin(a,30)}<span class="num">${fpx(a,A().last(a))}</span><small class="${cls(c)}">${c==null?'':sgn(c,2)+'%'}</small>`); } };
top.onclick=()=>scrollTo({top:0,behavior:calm()?'auto':'smooth'});
let sf=0; addEventListener('scroll',()=>{ if(!sf) sf=requestAnimationFrame(()=>{ sf=0; ly=Math.min(1200,scrollY||document.scrollingElement.scrollTop); if(!calm()) lights(); tf(topBar); }); },{passive:true}); addEventListener('resize',lights);
// dock: slide a finger along it to move between the pages
const nav=$('bnav'); if(nav){ let x0=null,dr=false,at=-1; const P=()=>nav.querySelector('.g3pill'), idx=e=>{ const L=qa('a',P()); return L.findIndex(a=>{ const b=a.getBoundingClientRect(); return e.clientX>=b.left&&e.clientX<=b.right; }); };
  nav.addEventListener('dragstart',e=>e.preventDefault()); nav.addEventListener('pointerdown',e=>{ x0=e.clientX; dr=false; at=-1; });
  addEventListener('pointermove',e=>{ if(x0==null||!P()||!R.classList.contains('nr')) return; if(!dr&&Math.abs(e.clientX-x0)>12){ dr=true; P().classList.add('drag'); } if(dr){ const i=idx(e); if(i>-1&&i!==at){ at=i; P().style.setProperty('--i',i); } } },{passive:true});
  const end=ok=>{ if(x0==null) return; x0=null; const p=P(); if(!p||!dr) return; p.classList.remove('drag'); const a=qa('a',p)[at]; if(ok&&a){ a.click(); } setTimeout(()=>p.style.removeProperty('--i'),60); }; addEventListener('pointerup',()=>end(true)); addEventListener('pointercancel',()=>end(false)); }

/* ===================== page changes and the clock ===================== */
let prev=S.route||'home'; const depth=r=>TABS.includes(r)?0:1;
const route=()=>{ const n=S.route||'home'; R.dataset.route=n; if(n===prev) return; const i=TABS.indexOf(prev), j=TABS.indexOf(n); R.dataset.go=i>-1&&j>-1?(j>i?'next':'prev'):depth(n)>depth(prev)?'in':'back'; prev=n; if(SH) SH.close(); capsule(); ly=0; lights(); tf(topBar); };
addEventListener('hashchange',()=>{ route(); setTimeout(route,0); }); route(); lights();
setInterval(()=>{ if(document.hidden) return; route(); const r=S.route; tf(()=>{ if(r==='home') homeFill(false); else if(r==='analysis') anTick(); else if(r==='markets'||r==='schools'){ prices(); if(r==='markets'&&CM&&$('cCv')) CM.tick(); } else if(r==='m9'){ prices(); const l=$('mLive'), q=live().filter(g=>g.src==='M9'); if(l&&q.length) set(l,q.map(liveCard).join('')); } else if(r==='signals'){ const l=$('sLive'); set(l,live().map(liveCard).join('')||empty()); } else if(r==='more') toolsTick(); capsule(); topBar(); if(SH) prices(); }); },1000);
addEventListener('resize',()=>{ tf(()=>HC&&HC.k===1&&HC.draw()); tf(()=>AC&&AC.k===1&&AC.draw()); });
setTimeout(()=>loadM9().then(capsule),2500);
});

/* the pages' own styles follow the chosen colour: gold.css is taken inline, and sheets added late are recoloured */
(async function(){ const l=document.querySelector('link[href^="gold.css"]'); if(!l) return;
  try{ const t=await (await fetch(l.href)).text(); const s=document.createElement('style'); s.textContent=t; s.media='not all'; l.after(s); const go=()=>{ if(!window.__gPaint) return setTimeout(go,60); window.__gPaint(); s.media='all'; l.disabled=true; }; go(); }catch(e){} })();
})();

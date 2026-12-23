/* Noir: the app's design (html.nr). One system for every page: noir.css holds the look, this file adds
   the moving silk behind the pages, the home page, the sliding dock marker and the design switch in Settings.
   Every number on the home page is live app data (window.__rx.api); nothing here is sample data. */
(function(){
'use strict';
const R=document.documentElement, nr=R.classList.contains('nr');
const calm=()=>R.dataset.axmotion==='off'||R.classList.contains('still')||matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- design switch (both designs) ---------- */
(window.BS_PLUGINS=window.BS_PLUGINS||[]).push(function(app){ const {VIEWS,AFTER}=app;
  const card=()=>`<section class="nr-ds"><b>تصميم التطبيق</b><div><button data-nrd="noir" aria-pressed="${nr}">الجديد</button><button data-nrd="classic" aria-pressed="${!nr}">الكلاسيكي</button></div></section>`;
  const pv=VIEWS.prefs; VIEWS.prefs=function(){ const h=pv.apply(this,arguments), k=h.indexOf('</header>'); return k>-1? h.slice(0,k+9)+card()+h.slice(k+9) : card()+h; };
  const pa=AFTER.prefs; AFTER.prefs=function(){ if(pa) pa.apply(this,arguments);
    document.querySelectorAll('[data-nrd]').forEach(b=>b.onclick=()=>{ if((b.dataset.nrd==='noir')===nr) return; try{ localStorage.setItem('axDesign2', b.dataset.nrd); }catch(e){} location.reload(); }); };
});
if(!nr) return;

/* first start of this design: its own colour (it can be changed in Settings) */
try{ if(!localStorage.getItem('axNoirInit')){ localStorage.setItem('axNoirInit','1'); localStorage.setItem('mrpro-gAcc','"pink"'); } }catch(e){}

/* the older theme's styles are off in this design */
const mute=()=>{ const s=document.getElementById('axTheme'); if(s) s.media='not all'; };
mute(); new MutationObserver(mute).observe(document.head,{childList:true});

/* ---------- silk: a slow folded-fabric shader behind the top of every page ---------- */
(function silk(){
  const c=document.createElement('canvas'); c.id='silk'; c.setAttribute('aria-hidden','true'); document.body.prepend(c);
  const gl=c.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'}); if(!gl){ c.remove(); return; }
  const V='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const F=`precision mediump float;uniform vec2 r;uniform float t;uniform vec3 a,b,k;
float fold(vec2 q){float s=0.,w=1.;for(int i=0;i<4;i++){q+=vec2(sin(q.y*1.35+t*.11+float(i)*1.7),cos(q.x*1.1-t*.09+float(i)*2.3))*.62;s+=w*sin(q.x*1.25+q.y*1.9);w*=.55;q*=1.32;}return s;}
void main(){vec2 u=gl_FragCoord.xy/r;vec2 q=vec2(u.x*1.25,u.y*1.7*r.y/r.x*.62);q=mat2(.86,-.5,.5,.86)*q;
float e=.035,h=fold(q),dx=(fold(q+vec2(e,0.))-h)/e,dy=(fold(q+vec2(0.,e))-h)/e;vec3 n=normalize(vec3(-dx,-dy,2.6));
float d=max(dot(n,normalize(vec3(.45,.75,.62))),0.),sp=pow(max(dot(n,normalize(vec3(.25,.6,.9))),0.),22.);
vec3 col=mix(k,b,smoothstep(.05,.95,d)*.9);col+=a*sp*.34;col*=.62+.38*smoothstep(-1.4,1.2,h);
float f=smoothstep(0.,.62,u.y);col=mix(k,col,f);col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)-.5)*.012;gl_FragColor=vec4(col,1.);}`;
  const sh=(t,s)=>{ const o=gl.createShader(t); gl.shaderSource(o,s); gl.compileShader(o); return o; };
  const g=gl.createProgram(); gl.attachShader(g,sh(gl.VERTEX_SHADER,V)); gl.attachShader(g,sh(gl.FRAGMENT_SHADER,F)); gl.linkProgram(g);
  if(!gl.getProgramParameter(g,gl.LINK_STATUS)){ c.remove(); return; }
  gl.useProgram(g); gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const lp=gl.getAttribLocation(g,'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
  const U=n=>gl.getUniformLocation(g,n), ur=U('r'),ut=U('t'),ua=U('a'),ub=U('b'),uk=U('k');
  const hex=v=>{ v=v.trim().replace('#',''); return [0,2,4].map(i=>parseInt(v.slice(i,i+2),16)/255); };
  let w=0,h=0,last=0,T=20+Math.random()*60,lost=false,drawn='';
  const paint=()=>{ const s=getComputedStyle(R); gl.uniform3fv(ua,hex(s.getPropertyValue('--a1')||'#ffe3ed')); gl.uniform3fv(ub,hex(s.getPropertyValue('--a3')||'#8e2a57').map(v=>v*.86)); gl.uniform3fv(uk,[.043,.02,.031]); };
  const size=()=>{ w=c.width=Math.max(120,Math.round(c.clientWidth*.5)); h=c.height=Math.max(120,Math.round(c.clientHeight*.5)); gl.viewport(0,0,w,h); gl.uniform2f(ur,w,h); };
  const draw=()=>{ paint(); gl.uniform1f(ut,T); gl.drawArrays(gl.TRIANGLES,0,3); };
  c.addEventListener('webglcontextlost',e=>{ e.preventDefault(); lost=true; c.style.display='none'; });
  size(); draw(); addEventListener('resize',()=>{ if(!lost){ size(); draw(); } });
  // 24 frames a second, only while the fabric can be seen; still when motion is off
  const loop=t=>{ requestAnimationFrame(loop); if(lost||document.hidden||t-last<41) return; const dt=Math.min(.1,(t-last)/1000); last=t;
    const y=scrollY||0, o=Math.max(0,1-y/420); c.style.opacity=(o*(R.dataset.route==='home'?1:.62)).toFixed(3); if(o<=0) return;
    const key=R.dataset.acc||''; if(calm()){ if(drawn===key) return; drawn=key; draw(); return; } drawn=''; T+=dt; draw(); };
  requestAnimationFrame(loop);
})();

/* ---------- helpers ---------- */
const A=()=>window.__rx&&window.__rx.api, $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const f2=(v,d=2)=>(+v).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const tf=f=>{ try{ return f(); }catch(e){ return null; } };
const chev='<svg class="nc" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';
const SPAN={d:['يوم','15m',96],w:['أسبوع','1H',120],m:['شهر','4H',132]}; let span='d';

/* illustrations of the four tools: drawn for this app, in its colours */
const DEF='<defs><linearGradient id="nA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--a1)"/><stop offset=".5" stop-color="var(--a2)"/><stop offset="1" stop-color="var(--a3)"/></linearGradient><linearGradient id="nB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--a2)"/><stop offset="1" stop-color="var(--a3)"/></linearGradient><linearGradient id="nD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--a3)"/><stop offset="1" stop-color="var(--n0)"/></linearGradient></defs>';
const bar=(x,y,k)=>`<g class="nbar" style="--k:${k}"><g transform="translate(${x} ${y})"><path d="M14 0H74L88 14H0Z" fill="var(--a1)"/><path d="M0 14H88L80 40H8Z" fill="url(#nB)"/><path d="M88 14L74 0L92 24L80 40Z" fill="var(--a3)"/><path d="M18 24H66" stroke="var(--a1)" stroke-opacity=".5" stroke-width="1.4"/></g></g>`;
const ART={
 invest:`<svg viewBox="0 0 200 150" aria-hidden="true">${DEF}<path d="M8 136H192" stroke="var(--a2)" stroke-opacity=".25"/>${bar(12,95,0)}${bar(104,95,1)}${bar(58,53,2)}<path class="ndraw" pathLength="1" d="M20 60C50 62 62 34 92 32S140 26 182 10" fill="none" stroke="var(--a1)" stroke-width="1.6" stroke-linecap="round"/></svg>`,
 m9:`<svg viewBox="0 0 200 150" aria-hidden="true">${DEF}<g fill="none" stroke="var(--a2)"><circle cx="100" cy="76" r="66" stroke-opacity=".18"/><circle cx="100" cy="76" r="48" stroke-opacity=".34"/><circle cx="100" cy="76" r="30" stroke-opacity=".6"/></g><g class="nspin"><path d="M100 76L100 10A66 66 0 0 1 157 43Z" fill="var(--a2)" opacity=".28"/><path d="M100 76L157 43" stroke="var(--a1)" stroke-width="1.4"/></g><path d="M100 2v20M100 130v18M26 76h20M154 76h20" stroke="var(--a1)" stroke-width="1.6" stroke-linecap="round"/><circle cx="100" cy="76" r="13" fill="url(#nA)"/><circle class="nblip" cx="132" cy="52" r="4" fill="var(--a1)"/></svg>`,
 hm:`<svg viewBox="0 0 200 150" aria-hidden="true">${DEF}<rect x="14" y="70" width="98" height="46" rx="6" fill="var(--a2)" fill-opacity=".1" stroke="var(--a2)" stroke-opacity=".6" stroke-dasharray="4 5"/><g>${[[24,84,18],[39,90,16],[54,80,20],[69,88,18],[84,82,22],[99,78,20],[122,54,30],[140,38,30],[158,26,26],[176,12,26]].map((c,i)=>`<g class="ncan" style="--k:${i}"><path d="M${c[0]+4} ${c[1]-7}V${c[1]+c[2]+7}" stroke="var(--a2)" stroke-opacity=".7"/><rect x="${c[0]}" y="${c[1]}" width="8" height="${c[2]}" rx="2" fill="${i>5?'url(#nA)':'var(--a3)'}"/></g>`).join('')}</g></svg>`,
 schools:`<svg viewBox="0 0 200 150" aria-hidden="true">${DEF}<g fill="none" stroke-linecap="round">${[64,53,42,31,20].map((r,i)=>`<path d="M${100-r} 132A${r} ${r*1.7} 0 0 1 ${100+r} 132" stroke="var(--a2)" stroke-opacity=".16" stroke-width="6"/><path class="ndraw" style="--k:${i}" pathLength="1" d="M${100-r} 132A${r} ${r*1.7} 0 0 1 ${100+r} 132" stroke="${['var(--a3)','var(--a3)','var(--a2)','var(--at)','var(--a1)'][i]}" stroke-width="6"/>`).join('')}</g></svg>` };

/* ---------- home page ---------- */
const tool=(href,art,t,s,id)=>`<a class="np" href="${href}"><span class="np-art">${ART[art]}</span><span class="np-t"><b>${t}</b><small${id?` id="${id}"`:''}>${s}</small></span></a>`;
const link=(href,ic,t)=>`<a href="${href}">${A().gic(ic,22)}<span>${t}</span></a>`;
function home(S){ const nm=esc((S.session&&S.session.name)||'باقر');
  const fav=['XAG','EUR','BTC','US100','US500','US30'].filter(a=>A().ASSETS[a]);
  return `<section class="nh1">
  <header class="nh-h"><span class="nh-av"><img src="assets/me.jpg" alt=""></span><div><b>${nm}</b><small id="nSess"></small></div><a class="nh-bell" href="#alerts" aria-label="التنبيهات">${A().gic('bell',22)}<i id="nUn" hidden></i></a></header>
  <div class="nh-price"><span class="nh-lab">الذهب <span class="ltr">XAU/USD</span></span>
    <div class="nh-num ltr" id="nPx" aria-label="سعر الذهب"><span>—</span></div><div class="nh-chg ltr" id="nCh"></div></div>
  <div class="nh-ch" id="nChart"><svg viewBox="0 0 400 170" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="nF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--a2)" stop-opacity=".32"/><stop offset="1" stop-color="var(--a2)" stop-opacity="0"/></linearGradient></defs><path id="nArea" fill="url(#nF)"/><path id="nLine" fill="none" stroke="var(--a1)" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/></svg><i class="nh-dot" id="nDot"></i><i class="nh-x" id="nX"></i><span class="nh-tip ltr" id="nTip"></span></div>
  <div class="nh-seg" role="group" aria-label="مدة الشارت">${Object.keys(SPAN).map(k=>`<button data-nsp="${k}" aria-pressed="${k===span}">${SPAN[k][0]}</button>`).join('')}</div>
  <div class="nh-rng"><span><small>أدنى 24 ساعة</small><b class="num" id="nLo">—</b></span><i><em id="nPos"></em></i><span><small>أعلى 24 ساعة</small><b class="num" id="nHi">—</b></span></div>
  <div class="nh-cta"><a class="nb" href="#analysis" data-an="XAU">افتح الشارت</a><a class="nb g" href="#alerts">تنبيه سعر</a></div>

  <h2 class="nh-t">الصفقة الآن</h2><div id="nTrade"></div>
  <h2 class="nh-t">التداول التلقائي</h2><div id="nAuto"></div>

  <h2 class="nh-t">أدواتك</h2>
  <div class="nh-tools" id="nTools">${tool('#invest','invest','تداول استثمار','خطة الذهب خطوة بخطوة')}${tool('#m9','m9','M9','إشارات الذهب')}${tool('#hamoody','hm','مؤشر باقر','الصفقات على الشارت','nHm')}${tool('#schools','schools','المدارس الخمس','اتفاق المدارس على الذهب','nSc')}</div>

  <h2 class="nh-t">الأسواق<a href="#markets">الكل</a></h2>
  <div class="nh-mk">${fav.map(a=>`<a href="#analysis" data-an="${a}">${A().aicon(a,40)}<span class="n1"><b>${esc(A().ASSETS[a].name)}</b><small class="ltr">${esc(A().ASSETS[a].sym)}</small></span><svg viewBox="0 0 72 28" width="72" height="28" aria-hidden="true"><path data-sp="${a}" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="n2"><b class="num ltr" data-px="${a}">—</b><small class="num ltr" data-ch="${a}"></small></span></a>`).join('')}</div>

  <div id="nNews"></div>
  <nav class="nh-more" aria-label="المزيد">${link('#link','mt5','ربط الحساب')}${link('#robot','zap','الروبوت')}${link('#trades','bars','السجل')}${S.isOwner?link('#admin','shield','لوحة التحكم'):link('#more','spark','المزيد')}</nav>
</section>`; }

let pts=[], shown='', lastPx=0;
function curve(P){ let d='M'+P[0][0].toFixed(1)+' '+P[0][1].toFixed(1); for(let i=1;i<P.length;i++){ const a=P[i-1],b=P[i],m=((a[0]+b[0])/2).toFixed(1); d+=`C${m} ${a[1].toFixed(1)} ${m} ${b[1].toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`; } return d; }
function chart(draw){ const L=$('nLine'); if(!L) return; const [,k,n]=SPAN[span], s=tf(()=>A().series('XAU',k)); if(!s||!s.c||s.c.length<3) return;
  const v=s.c.slice(-n).map(b=>({t:b.t,c:b.c})), px=A().last('XAU'); if(px) v[v.length-1].c=px;
  const c=v.map(x=>x.c), lo=Math.min(...c), hi=Math.max(...c); pts=v.map((x,i)=>[i/(v.length-1)*400, 156-(x.c-lo)/((hi-lo)||1)*138, x.c, x.t]);
  const d=curve(pts); L.setAttribute('d',d); $('nArea').setAttribute('d',d+'L400 170L0 170Z');
  const e=pts[pts.length-1], dot=$('nDot'); dot.style.top=(e[1]/170*100)+'%'; dot.classList.add('on');
  if(draw&&!calm()){ const b=$('nChart'); b.classList.remove('draw'); void b.offsetWidth; b.classList.add('draw'); } }
/* price: only the digits that changed roll, up or down */
function price(px){ const el=$('nPx'); if(!el) return; const s=f2(px); if(s===shown&&el.dataset.ok) return; const up=px>=lastPx, i=s.indexOf('.');
  const old=el.dataset.ok&&shown.length===s.length?shown:null;
  el.innerHTML=[...s].map((ch,j)=>`<span class="${j>=i?'c ':''}${/\d/.test(ch)?'d ':''}${old&&old[j]!==ch&&!calm()?(up?'ru':'rd'):''}">${ch}</span>`).join('');
  el.dataset.ok='1'; shown=s; lastPx=px; }
/* every signal the app has now, newest first, in one shape */
const LV={pending:'wait',active:'open',open:'open',won:'win',win:'win',lost:'loss',loss:'loss',be:'be',expired:'off'};
function signals(){ const o=[]; (A().sig()||[]).forEach(g=>o.push({src:'مؤشر باقر',href:'#hamoody',d:g.d,en:g.en,sl:g.sl,tp:g.tp,t:g.t,st:LV[g.st]||'off',x:g.st==='won'?g.tp:g.st==='lost'?g.sl:null}));
  ((window.M9&&window.M9.sig)||[]).forEach(g=>o.push({src:'M9',href:'#m9',d:g.d,en:g.en,sl:g.sl0||g.sl,tp:g.tp,t:g.t,st:LV[g.st]||'off',x:g.exit}));
  return o.sort((a,b)=>b.t-a.t); }
function liveCard(g){ const px=A().last('XAU')||g.en, k=Math.max(0,Math.min(1,(px-g.sl)/((g.tp-g.sl)||1))), e=Math.max(0,Math.min(1,(g.en-g.sl)/((g.tp-g.sl)||1))), pl=Math.round((px-g.en)*g.d*10);
  return `<a class="ncard ntr" href="${g.href}"><div class="ntr-h"><b class="${g.d>0?'nup':'ndn'}">${g.d>0?'شراء':'بيع'} الذهب</b><small>${g.src}</small><span>${g.st==='open'?`<em class="num ${pl>=0?'nup':'ndn'}"><i class="ltr">${pl>=0?'+':'−'}${Math.abs(pl)}</i> بيب</em>`:'بانتظار السعر'}</span></div>
     <div class="ntr-b" dir="ltr"><i style="width:${(k*100).toFixed(1)}%"></i><u style="left:${(e*100).toFixed(1)}%"></u><em style="left:${(k*100).toFixed(1)}%"></em></div>
     <div class="ntr-l" dir="ltr"><span><small>الوقف</small><b class="num">${f2(g.sl)}</b></span><span><small>الدخول</small><b class="num">${f2(g.en)}</b></span><span><small>الهدف</small><b class="num">${f2(g.tp)}</b></span></div></a>`; }
function trade(){ const b=$('nTrade'); if(!b) return; const g=signals().filter(x=>x.st==='open'||x.st==='wait').sort((x,y)=>(y.st==='open')-(x.st==='open')||y.t-x.t);
  const H=g.length? g.slice(0,3).map(liveCard).join('') : `<div class="ncard nempty"><i class="npulse"></i><div><b>${A().sigAt()||(window.M9&&window.M9.at)?'ماكو صفقة مفتوحة هسه':'جارٍ تحميل الصفقات'}</b><small>يوصلك إشعار مع أول إشارة</small></div></div>`;
  if(b._h!==H){ b._h=H; b.innerHTML=H; } }
function auto(){ const b=$('nAuto'); if(!b) return; const st=A().MT&&A().MT.st, on=!!(st&&st.connected), a=(st&&st.autoEa)||{}, hb=(st&&st.hb)||{};
  const H=!on? `<a class="ncard nauto" href="${A().mt()==='off'?'#link':'#mt5'}"><div class="na-h"><span><b>${A().mt()==='off'?'اربط حساب MT5':'التداول التلقائي'}</b><small>${A().mt()==='off'?'حتى تنفتح الصفقات على حسابك تلقائياً':'افتح الصفحة لمعرفة الحالة'}</small></span>${chev}</div></a>`
   : `<a class="ncard nauto${a.on?' on':''}" href="#mt5"><div class="na-h"><span><b>${a.on?'يعمل الآن':'متوقف'}</b><small>${st.demo?'حساب تجريبي':'حساب حقيقي'}</small></span><i class="na-sw" aria-hidden="true"></i></div>
     <div class="na-k"><span><small>الرصيد الحالي</small><b class="num ltr">${hb.eq!=null?f2(hb.eq):hb.bal!=null?f2(hb.bal):'—'}</b></span><span><small>اللوت</small><b class="num ltr">${+a.lot?+a.lot:'حسب المخاطرة'}</b></span><span><small>حد الخسارة اليومي</small><b class="num ltr">${a.today||a.dayUsd||70}$</b></span></div></a>`;
  if(b._h!==H){ b._h=H; b.innerHTML=H; } }
function news(){ const b=$('nNews'); if(!b) return; const n=(tf(()=>A().news())||[]).find(e=>e.t>Date.now()-3e5); let H='';
  if(n){ const nm=window.NEWSX?tf(()=>NEWSX.explain({cur:n.cur,title:n.n}).name)||n.n:n.n, m=Math.round((n.t-Date.now())/6e4);
    H=`<h2 class="nh-t">الخبر القوي القادم<a href="#agenda">الأجندة</a></h2><a class="ncard nnews" href="#agenda"><span class="num ltr">${esc(A().hhmm(n.t))}</span><div><b>${esc(nm)}</b><small>${esc(A().cur(n.cur))} · ${m>0?'بعد '+(m>=60?Math.floor(m/60)+' س '+(m%60)+' د':m+' د'):'الآن'}</small></div></a>`; }
  if(b._h!==H){ b._h=H; b.innerHTML=H; } }
function spark(a){ const p=document.querySelector(`[data-sp="${a}"]`), s=tf(()=>A().series(a,'1H')); if(!p||!s||!s.c||s.c.length<5) return; const c=s.c.slice(-32).map(x=>x.c), lo=Math.min(...c), hi=Math.max(...c);
  p.setAttribute('d','M'+c.map((v,i)=>(i/(c.length-1)*72).toFixed(1)+' '+(25-(v-lo)/((hi-lo)||1)*22).toFixed(1)).join('L')); p.style.stroke=(tf(()=>A().change24(a))||0)>=0?'var(--nup)':'var(--ndn)'; }
function fill(first){ const x=A(); if(!x||!$('nPx')) return; const px=x.last('XAU');
  if(px){ price(px); const ch=tf(()=>x.change24('XAU')), r=tf(()=>x.range24('XAU'));
    if(ch!=null&&isFinite(ch)){ const df=px-px/(1+ch/100), e=$('nCh'); e.textContent=(ch>=0?'▲ ':'▼ ')+Math.abs(df).toFixed(2)+'  ('+Math.abs(ch).toFixed(2)+'%)'; e.className='nh-chg ltr '+(ch>=0?'nup':'ndn'); }
    if(r){ $('nLo').textContent=f2(r.lo); $('nHi').textContent=f2(r.hi); $('nPos').style.left=Math.max(2,Math.min(98,(px-r.lo)/((r.hi-r.lo)||1)*100))+'%'; }
    chart(first); }
  const q=tf(()=>x.sess()); if(q) $('nSess').textContent=q.open&&q.open.length?'جلسة '+q.open.map(o=>o.n).join(' و'):'السوق هادئ';
  const un=tf(()=>x.unread())||0, u=$('nUn'); u.hidden=!un; u.textContent=un>9?'9+':un;
  document.querySelectorAll('[data-px]').forEach(e=>{ const a=e.dataset.px, p=x.last(a); if(!p) return; const t=f2(p,x.ASSETS[a].dec); if(e.textContent!==t) e.textContent=t;
    const c=tf(()=>x.change24(a)), g=document.querySelector(`[data-ch="${a}"]`); if(c!=null&&isFinite(c)){ g.textContent=(c>=0?'+':'−')+Math.abs(c).toFixed(2)+'%'; g.className='num ltr '+(c>=0?'nup':'ndn'); } if(first||!e._s){ e._s=1; spark(a); } });
  const an=tf(()=>x.an()), sc=$('nSc'); if(an&&sc) sc.textContent=an.wait||!an.agree?'لا اتفاق مؤكد الآن':(an.sell?'بيع':'شراء')+' · '+an.agree+' من '+x.schools();
  const g=(x.sig()||[]).slice(-1)[0], hm=$('nHm'); if(g&&hm) hm.textContent='آخر إشارة '+(g.d>0?'شراء':'بيع');
  trade(); auto(); news(); }
function scrub(S){ const b=$('nChart'); if(!b) return; const X=$('nX'), T=$('nTip'); let on=false;
  const mv=e=>{ if(!on||!pts.length) return; const r=b.getBoundingClientRect(), k=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)), p=pts[Math.round(k*(pts.length-1))];
    X.style.left=T.style.left=(p[0]/4)+'%'; X.style.setProperty('--y',(p[1]/170*100)+'%'); const d=new Date(p[3]); T.textContent=f2(p[2])+'   '+(p[3]&&!isNaN(d)?d.toLocaleString('en-GB',span==='d'?{hour:'2-digit',minute:'2-digit'}:{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):''); T.dataset.e=k<.22?'l':k>.78?'r':''; };
  b.onpointerdown=e=>{ on=true; b.classList.add('sc'); mv(e); }; b.onpointermove=mv; const up=()=>{ on=false; b.classList.remove('sc'); }; b.onpointerup=b.onpointercancel=b.onpointerleave=up; }

(window.BS_PLUGINS).push(function(app){ const {VIEWS,AFTER,S,ROUTES}=app;
  const m9=()=>{ const M=window.M9; if(M&&M.load&&(!M.at||Date.now()-M.at>6e4)) M.load().then(()=>{ if(S.route==='home') trade(); else if(S.route==='signals') app.render(); }).catch(()=>{}); };
  const oldHome=VIEWS.home, oldAfter=AFTER.home; let loaded=0;
  VIEWS.home=function(){ return A()? home(S) : oldHome.apply(this,arguments); };
  AFTER.home=function(){ if(oldAfter) try{ oldAfter.apply(this,arguments); }catch(e){} if(!A()) return;
    document.querySelectorAll('[data-nsp]').forEach(b=>b.onclick=()=>{ span=b.dataset.nsp; document.querySelectorAll('[data-nsp]').forEach(x=>x.setAttribute('aria-pressed',x===b)); chart(true); });
    shown=''; fill(true); scrub(S); m9();
    if(!loaded||Date.now()-loaded>6e4){ loaded=Date.now(); fetch('/api/trade/ea',{credentials:'same-origin'}).then(r=>r.ok?r.json():null).then(j=>{ if(j&&!j.error){ A().MT.st=j; auto(); } }).catch(()=>{}); } };
  setInterval(()=>{ if(!document.hidden&&S.route==='home') tf(()=>fill(false)); },1000);
  /* dock: one marker slides between the tabs */
  const mark=()=>{ R.dataset.route=S.route||'home'; const p=document.querySelector('#bnav .g3pill'); if(!p) return; let m=p.querySelector('.nmk'); if(!m){ m=document.createElement('i'); m.className='nmk'; p.prepend(m); }
    const L=[...p.querySelectorAll('a')], i=L.findIndex(a=>a.hasAttribute('aria-current')); m.style.opacity=i<0?0:1; if(i>=0) m.style.setProperty('--i',i); };
  addEventListener('hashchange',()=>setTimeout(mark,0)); setInterval(mark,700); setTimeout(mark,0);
});


/* ---------- the other main pages ---------- */
(window.BS_PLUGINS).push(function(app){ const {VIEWS,AFTER,S,render}=app; const X=()=>A(); if(!X()) return;
  const IC=(n,z=22)=>X().gic(n,z);
  const top=(t,end='')=>`<header class="nt-h"><h1>${t}</h1>${end}</header>`;
  const iconBtn=(href,ic,l)=>`<a class="nh-bell" href="${href}" aria-label="${l}">${IC(ic)}</a>`;

  /* trades: the open trade first, then a timeline by day */
  const FI={all:['الكل',()=>1],open:['مفتوحة',g=>g.st==='open'||g.st==='wait'],win:['ربح',g=>g.st==='win'],loss:['خسارة',g=>g.st==='loss']}; let fi='all';
  const ST={wait:'بانتظار السعر',open:'مفتوحة الآن',win:'وصلت الهدف',loss:'ضربت الوقف',be:'على الدخول',off:'انتهت دون دخول'};
  const day=t=>{ const d=new Date(t), n=new Date(), y=new Date(n-864e5); return d.toDateString()===n.toDateString()?'اليوم':d.toDateString()===y.toDateString()?'أمس':d.toLocaleDateString('ar-u-nu-latn',{weekday:'long',day:'numeric',month:'long'}); };
  const hm=t=>{ const d=new Date(t); return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'); };
  VIEWS.signals=function(){ const L=signals().filter(FI[fi][1]).slice(0,60); let last='', H='';
    L.forEach((g,i)=>{ const dd=day(g.t); if(dd!==last){ H+=(last?'</div>':'')+`<h2 class="nh-t">${dd}</h2><div class="ntl">`; last=dd; }
      const p=g.x!=null&&(g.st==='win'||g.st==='loss'||g.st==='be')?Math.round((g.x-g.en)*g.d*10):null;
      H+=`<details class="nt-r ${g.st}" style="--k:${Math.min(i,10)}"><summary><i></i><span class="n1"><b>${g.d>0?'شراء':'بيع'} <span class="num ltr">${f2(g.en)}</span></b><small>${g.src} · <span class="num">${hm(g.t)}</span></small></span><span class="n2">${p!=null?`<b class="num ltr ${p>0?'nup':p<0?'ndn':''}">${p>0?'+':p<0?'−':''}${Math.abs(p)}</b><small>بيب</small>`:`<small class="nt-s">${ST[g.st]}</small>`}</span></summary>
        <div class="nt-x"><span><small>الوقف</small><b class="num ltr">${f2(g.sl)}</b></span><span><small>الهدف</small><b class="num ltr">${f2(g.tp)}</b></span><span><small>الحالة</small><b>${ST[g.st]}</b></span></div></details>`; });
    if(last) H+='</div>';
    return `<section class="nh1">${top('الصفقات',iconBtn('#trades','bars','سجل الصفقات'))}<div id="nTrade" class="nt-live"></div>
      <div class="nh-seg fl" role="group" aria-label="تصفية">${Object.keys(FI).map(k=>`<button data-nf="${k}" aria-pressed="${k===fi}">${FI[k][0]}</button>`).join('')}</div>
      ${H||`<p class="nmute">${X().sigAt()||(window.M9&&window.M9.at)?'ماكو صفقات بهذا التصنيف في الأيام الأخيرة.':'جارٍ التحميل…'}</p>`}</section>`; };
  AFTER.signals=function(){ document.querySelectorAll('[data-nf]').forEach(b=>b.onclick=()=>{ fi=b.dataset.nf; render(); }); trade();
    const M=window.M9; if(M&&M.load&&(!M.at||Date.now()-M.at>6e4)) M.load().then(()=>{ if(S.route==='signals') render(); }).catch(()=>{}); };
  setInterval(()=>{ if(!document.hidden&&S.route==='signals') tf(trade); },1500);

  /* chart: candles, verdict needle, five schools on one balance line */
  const N=52;
  function candles(a,t){ const q=tf(()=>X().series(a,t)); if(!q||!q.c||q.c.length<8) return ''; const c=q.c.slice(-N), lo=Math.min(...c.map(b=>b.l)), hi=Math.max(...c.map(b=>b.h)), y=v=>10+(hi-v)/((hi-lo)||1)*200, w=400/c.length; let u='',d='',ub='',db='';
    c.forEach((b,i)=>{ const x=(i+.5)*w, up=b.c>=b.o, W=`M${x.toFixed(1)} ${y(b.h).toFixed(1)}V${y(b.l).toFixed(1)}`, t0=Math.min(y(b.o),y(b.c)), h=Math.max(1.4,Math.abs(y(b.o)-y(b.c))), B=`M${(x-w*.32).toFixed(1)} ${t0.toFixed(1)}h${(w*.64).toFixed(1)}v${h.toFixed(1)}h${(-w*.64).toFixed(1)}z`; if(up){ u+=W; ub+=B; } else { d+=W; db+=B; } });
    const P=y(c[c.length-1].c);
    return `<div class="na-ch"><svg viewBox="0 0 400 220" preserveAspectRatio="none" aria-hidden="true"><path d="${u}" stroke="var(--a1)" stroke-width="1" vector-effect="non-scaling-stroke"/><path d="${d}" stroke="var(--a2)" stroke-opacity=".6" stroke-width="1" vector-effect="non-scaling-stroke"/><path d="${ub}" fill="var(--a1)"/><path d="${db}" fill="var(--a3)" stroke="var(--a2)" stroke-opacity=".7" stroke-width=".7" vector-effect="non-scaling-stroke"/><path d="M0 ${P.toFixed(1)}H400" stroke="var(--nt)" stroke-opacity=".35" stroke-dasharray="3 5" stroke-width="1" vector-effect="non-scaling-stroke"/></svg><span class="na-hi num ltr">${X().fp(a,hi)}</span><span class="na-lo num ltr">${X().fp(a,lo)}</span></div>`; }
  VIEWS.analysis=function(){ const AS=X().ASSETS, a=AS[S.asset]?S.asset:'XAU', t=S.anTf, R=tf(()=>X().analyze(a,t)), ch=tf(()=>X().change24(a));
    const tabs=`<div class="nh-seg" role="group" aria-label="الإطار الزمني">${Object.keys(X().TFS).map(k=>`<button class="num" data-tf="${k}" aria-pressed="${k===t}">${k}</button>`).join('')}</div>`;
    let body='<p class="nmute">جارٍ التحليل…</p>';
    if(R&&R.votes&&R.votes.length){ const V=R.votes, sc=V.reduce((s,v)=>s+(v.bull?1:v.bear?-1:0)*Math.max(20,Math.min(100,v.strength||40)),0)/(V.length*100), neu=R.bias==='neutral', nB=V.filter(v=>v.bull).length, nS=V.filter(v=>v.bear).length;
      const ttl=neu?'لا اتجاه واضح':(R.sell?'الميل بيع':'الميل شراء'), cl=neu?'':R.sell?'ndn':'nup';
      body=`<div class="na-v"><svg viewBox="0 0 240 132" aria-hidden="true"><defs><linearGradient id="naG" x1="0" x2="1"><stop offset="0" stop-color="var(--ndn)"/><stop offset=".5" stop-color="var(--n3)"/><stop offset="1" stop-color="var(--nup)"/></linearGradient></defs><path d="M20 120A100 100 0 0 1 220 120" fill="none" stroke="url(#naG)" stroke-width="10" stroke-linecap="round"/><g class="na-nd" style="--r:${(sc*90).toFixed(1)}deg"><path d="M120 120V38" stroke="var(--nt)" stroke-width="2.4" stroke-linecap="round"/><circle cx="120" cy="38" r="5" fill="#fff"/></g><circle cx="120" cy="120" r="8" fill="var(--a2)"/></svg>
        <div class="na-ends"><span>بيع</span><span>شراء</span></div><b class="${cl}">${ttl}</b><small>${nB} صاعدة · ${nS} هابطة · ${V.length-nB-nS} محايدة</small></div>
      <h2 class="nh-t">المدارس الخمس<a href="#schools">كل الأطر</a></h2>
      <div class="na-b">${V.map((v,i)=>{ const h=(v.bull||v.bear)?Math.max(12,Math.min(100,v.strength||40)):0; return `<div style="--k:${i}"><span class="u">${v.bull?`<i style="height:${h}%"></i>`:''}</span><span class="d">${v.bear?`<i style="height:${h}%"></i>`:''}${!h?'<em></em>':''}</span></div>`; }).join('')}</div>
      <div class="na-l">${V.map(v=>`<div><span class="n1"><b>${v.k}</b><small>${v.v||''}</small></span><b class="${v.bull?'nup':v.bear?'ndn':'nmt'}">${v.bull?'صاعد':v.bear?'هابط':'محايد'}</b></div>`).join('')}</div>`; }
    return `<section class="nh1 na"><div class="na-as">${Object.keys(AS).map(k=>`<button data-asset="${k}" aria-pressed="${k===a}">${X().aicon(k,46)}<span>${esc(AS[k].name)}</span></button>`).join('')}</div>
      <div class="nh-price sm"><span class="nh-lab">${esc(AS[a].name)} <span class="ltr">${esc(AS[a].sym)}</span></span><div class="nh-num ltr"><span data-live="${a}" data-kind="raw">${X().fp(a,X().last(a))}</span></div><div class="nh-chg ltr ${ch>=0?'nup':'ndn'}">${ch!=null&&isFinite(ch)?(ch>=0?'▲ ':'▼ ')+Math.abs(ch).toFixed(2)+'%':''}</div></div>
      ${candles(a,t)}${tabs}<div class="nh-cta"><a class="nb" href="#chart">الشارت الكامل</a><a class="nb g" href="#alerts">تنبيه سعر</a></div>${body}</section>`; };
  { const old=AFTER.analysis; AFTER.analysis=function(){ if(old) old.apply(this,arguments); const s=document.querySelector('.na-as'), b=s&&s.querySelector('[aria-pressed="true"]'); if(b){ const r=b.getBoundingClientRect(), q=s.getBoundingClientRect(); s.scrollLeft+=(r.left+r.width/2)-(q.left+q.width/2); } }; }

  /* settings */
  const row=(ic,t,o={})=>{ const e=`<i class="nl-i">${IC(ic,21)}</i><span class="n1"><b>${t}</b>${o.s?`<small>${o.s}</small>`:''}</span>${o.end!=null?o.end:`${o.v?`<em>${o.v}</em>`:''}${chev}`}`; return o.href?`<a class="nl" href="${o.href}"${o.id?` id="${o.id}"`:''}>${e}</a>`:`<div class="nl">${e}</div>`; };
  const group=(t,r)=>`<h2 class="nh-t">${t}</h2><div class="nlg">${r.join('')}</div>`;
  const SC=[['ict','ICT + SMC'],['snr','الدعم والمقاومة'],['pa','حركة السعر'],['wyc','وايكوف'],['elw','إليوت وفيبوناتشي']];
  VIEWS.prefs=function(){ const P=S.prefs, me=S.session||{}, nm=esc(me.name||'زائر'), L=X().L, now=window.__gAccNow(), mt=X().mt(), mo=R.dataset.axmotion!=='off'&&!R.classList.contains('still');
    return `<section class="nh1">${top('الإعدادات')}
     <a class="np-me" href="#account"><img src="assets/me.jpg" alt=""><b>${nm}</b><small>${S.isOwner?'المالك':'عضو'} · حسابي</small></a>
     <div class="np-q">${[['#set-notif','bell','الإشعارات',X().pushOn()?'مفعّلة':'متوقفة'],['#link','mt5','حساب MT5',mt==='on'?'مربوط':mt==='wait'?'قيد الربط':'غير مربوط'],['#set-risk','shield','المخاطرة',P.risk+'%'],['#set-lang','globe','اللغة',R.lang==='en'?'English':'العربية']].map(q=>`<a href="${q[0]}">${IC(q[1],24)}<b>${q[2]}</b><small>${q[3]}</small></a>`).join('')}</div>
     <h2 class="nh-t">لون التطبيق<small>${L(now)}</small></h2>
     <div class="np-c" role="group" aria-label="لون التطبيق">${Object.keys(X().ACCS).map(k=>{ const c=X().ACCS[k]; return `<button data-gkeep data-nc="${k}" aria-pressed="${k===now}" aria-label="${L(k)}" style="background:linear-gradient(145deg,${c.a1},${c.a2} 45%,${c.a3})"></button>`; }).join('')}</div>
     ${group('المظهر',[row('spark','الحركات',{s:'تحريك الصفحات والرسومات',end:X().sw(mo,'id="nMo"','الحركات')}),row('palette','تصميم التطبيق',{end:'<button class="nl-b" id="nCl">الرجوع للكلاسيكي</button>'})])}
     ${group('التداول',[...(S.isOwner?[row('key','لوحة التحكم',{href:'#admin'})]:[row('star','اشتراكي',{href:'#',id:'gSub',s:'<span id="gSubT">4.99 € شهرياً · إدارة أو إلغاء</span>'})]),row('zap','التداول التلقائي',{href:'#mt5'}),row('spark','كل الأدوات',{href:'#more'})])}
     ${group('التحليل',[...SC.map(c=>row('temple',c[1],{end:X().sw(P.schools[c[0]],`data-school="${c[0]}"`,c[1])})),row('chart','الإطار الافتراضي',{end:`<select id="p-tf" class="gs-sel">${Object.keys(X().TFS).map(t=>`<option ${t===P.tf?'selected':''}>${t}</option>`).join('')}</select>`}),row('gauge','أقل ثقة للتنبيه',{end:`<span class="gs-num"><input id="p-min" type="number" min="50" max="95" inputmode="numeric" value="${P.minConf}">%</span>`})])}
     ${group('عام',[row('sound','صوت التنبيه',{end:X().sw(P.sound,'data-gflag="sound"','صوت التنبيه')}),row('clock','نظام الوقت',{end:`<div class="nsg"><button data-clock="12" aria-pressed="${P.clock===12}">12h</button><button data-clock="24" aria-pressed="${P.clock===24}">24h</button></div>`}),row('info','عن المحلل',{href:'#about'}),row('eye','رسومات الشارت',{end:'<button class="nl-b" id="p-cleard">مسح</button>'}),row('wave','الإعدادات الأصلية',{end:'<button class="nl-b" id="p-reset">إعادة ضبط</button>'})])}
     <button class="np-out" id="gOut">${IC('logout',20)} تسجيل الخروج</button></section>`; };
  { const old=AFTER.prefs; AFTER.prefs=function(){ tf(()=>old&&old.apply(this,arguments));
    document.querySelectorAll('[data-nc]').forEach(b=>b.onclick=()=>window.__gAcc(b.dataset.nc));
    const m=$('nMo'); if(m) m.onclick=()=>{ const on=m.getAttribute('aria-checked')!=='true'; try{ localStorage.setItem('axMotion',on?'on':'off'); if(on) localStorage.setItem('mrpro-gStill','false'); }catch(e){} R.dataset.axmotion=on?'on':'off'; if(on) R.classList.remove('still'); m.setAttribute('aria-checked',on); };
    const c=$('nCl'); if(c) c.onclick=()=>{ try{ localStorage.setItem('axDesign2','classic'); }catch(e){} location.reload(); }; }; }

  /* all tools */
  VIEWS.more=function(){ return `<section class="nh1">${top('كل الأدوات',iconBtn('#prefs','gear','الإعدادات'))}
     <div class="nh-tools">${tool('#invest','invest','تداول استثمار','خطة الذهب')}${tool('#m9','m9','M9','إشارات الذهب')}${tool('#hamoody','hm','مؤشر باقر','الصفقات على الشارت')}${tool('#schools','schools','المدارس الخمس','كل الأطر')}</div>
     ${group('السوق',[row('zig','الأسواق',{href:'#markets',s:'كل الأسعار المباشرة'}),row('gauge','الماسح الذكي',{href:'#scanner',s:'أقوى الأصول الآن'}),row('target','التداول اليومي',{href:'#daily',s:'رأي المدارس بكل أصل'}),row('calendar','الأجندة',{href:'#agenda',s:'الأخبار والجلسات'})])}
     ${group('صفقاتي',[row('zap','التداول التلقائي',{href:'#mt5',s:'التشغيل واللوت وحد الخسارة'}),row('mt5','ربط الحساب',{href:'#link',s:'MetaTrader 5'}),row('bars','سجل الصفقات',{href:'#trades'}),row('bell','التنبيهات',{href:'#alerts'})])}
     ${group('حسابي',[...(S.isOwner?[row('key','لوحة التحكم',{href:'#admin'})]:[]),row('user','حسابي',{href:'#account'}),row('star','عن المحلل والكتاب',{href:'#about'}),row('gear','الإعدادات',{href:'#prefs'})])}</section>`; };
  AFTER.more=function(){};
});

/* the pages' own styles follow the chosen colour: gold.css is taken inline, and sheets added late are recoloured */
(async function(){ const l=document.querySelector('link[href^="gold.css"]'); if(!l) return;
  try{ const t=await (await fetch(l.href)).text(); const s=document.createElement('style'); s.textContent=t; s.media='not all'; l.after(s); const go=()=>{ if(!window.__gPaint) return setTimeout(go,60); window.__gPaint(); s.media='all'; l.disabled=true; }; go(); }catch(e){} })();
})();

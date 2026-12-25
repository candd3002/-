/* The voice analyst: opens the live chart, moves a pointer over it, draws the structure step by step and explains it aloud in Arabic.
   Every line drawn and every sentence chosen comes from the closed candles of the chart (rules below); nothing is sample data.
   The spoken clips are in voice/*.mp3, their text and loudness in voice/lines.js. Only in the new design. */
(function(){
'use strict';
const R=document.documentElement; 
const MS={'1H':36e5,'15m':9e5}, NAME={'1H':'الساعة','15m':'15 دقيقة'};

/* ---------- reading the candles ---------- */
const read=(all,n)=>{ const c=all, N=c.length, from=Math.max(0,N-n), K=3; let at=0; for(let i=N-50;i<N;i++) at+=Math.max(c[i].h-c[i].l,Math.abs(c[i].h-c[i-1].c),Math.abs(c[i].l-c[i-1].c)); at/=50;
  // turning points: the highest (lowest) of three candles on each side; two of the same kind in a row keep the farther one
  const P=[]; for(let i=K;i<N-K;i++){ let hi=1,lo=1; for(let j=1;j<=K;j++){ if(c[i].h<c[i-j].h||c[i].h<=c[i+j].h) hi=0; if(c[i].l>c[i-j].l||c[i].l>=c[i+j].l) lo=0; }
    const add=(k,p)=>{ const L=P[P.length-1]; if(L&&L.k===k){ if(k==='h'?p>=L.p:p<=L.p) P[P.length-1]={i,k,p}; } else P.push({i,k,p}); }; if(hi) add('h',c[i].h); if(lo) add('l',c[i].l); }
  let lh=null,ll=null; P.forEach(s=>{ if(s.k==='h'){ s.n=lh==null?'':s.p>lh?'HH':'LH'; lh=s.p; } else { s.n=ll==null?'':s.p<ll?'LL':'HL'; ll=s.p; } });
  // breaks: a candle closes beyond the last confirmed turning point; against the trend it is a change of character
  const B=[]; let dir=0,H=null,L=null,q=0; for(let i=0;i<N;i++){ while(q<P.length&&P[q].i+K<=i){ if(P[q].k==='h') H=P[q]; else L=P[q]; q++; }
    if(H&&c[i].c>H.p){ B.push({a:H.i,b:i,p:H.p,d:1,ch:dir<0}); dir=1; H=null; } if(L&&c[i].c<L.p){ B.push({a:L.i,b:i,p:L.p,d:-1,ch:dir>0}); dir=-1; L=null; } }
  const vis=P.filter(s=>s.i>=from), hs=P.filter(s=>s.k==='h'), ls=P.filter(s=>s.k==='l'), px=c[N-1].c;
  const nh=hs.length?hs[hs.length-1].n:'', nl=ls.length?ls[ls.length-1].n:'', trend=nh==='HH'&&nl==='HL'?1:nh==='LH'&&nl==='LL'?-1:0;
  const free=(s)=>{ for(let j=s.i+1;j<N;j++) if(s.k==='h'?c[j].h>s.p:c[j].l<s.p) return false; return true; };
  const pack=k=>{ let F=vis.filter(s=>s.k===k&&free(s)); if(!F.length){ let b=from; for(let j=from;j<N;j++) if(k==='h'?c[j].h>=c[b].h:c[j].l<=c[b].l) b=j; F=[{i:b,k,p:k==='h'?c[b].h:c[b].l}]; } F.sort((a,b)=>k==='h'?a.p-b.p:b.p-a.p); const z=F[0], u=c[z.i], body=k==='h'?Math.max(u.o,u.c):Math.min(u.o,u.c), w=Math.min(at*.9,Math.max(at*.22,Math.abs(z.p-body)));
    // equal highs or lows: two turning points almost at the same price, the later one still untouched
    let eq=null; const V=vis.filter(s=>s.k===k); F.forEach(s=>{ if(eq) return; const m=V.find(o=>o.i<s.i&&s.i-o.i>=5&&Math.abs(o.p-s.p)<=at*.18&&!c.slice(o.i+1,s.i).some(b=>k==='h'?b.h>Math.max(o.p,s.p):b.l<Math.min(o.p,s.p))); if(m) eq={a:m.i,b:s.i,p:k==='h'?Math.max(m.p,s.p):Math.min(m.p,s.p)}; });
    const far=F.find(s=>Math.abs(s.p-z.p)>at*.8&&!(eq&&Math.abs(eq.p-s.p)<at*.3)); return {i:z.i,p:z.p,lo:k==='h'?z.p-w:z.p,hi:k==='h'?z.p:z.p+w,eq,far:far||null}; };
  // a sweep: the wick goes past a turning point and the candle closes back inside, and price has not closed beyond it since
  let sw=null; for(let i=N-1;i>=Math.max(from,N-45)&&!sw;i--) for(const s of vis){ if(s.i+K>i) continue; const past=c.slice(s.i+1,i), up=s.k==='h'; if(past.some(b=>up?b.h>s.p:b.l<s.p)) continue; if((up?c[i].h>s.p+at*.05&&c[i].c<s.p:c[i].l<s.p-at*.05&&c[i].c>s.p)&&!c.slice(i+1).some(b=>up?b.c>s.p:b.c<s.p)){ sw={a:s.i,b:i,p:s.p,x:up?c[i].h:c[i].l,d:up?1:-1}; break; } }
  return {c,N,from,at,px,trend,sw:vis.slice(-9),br:B.filter(b=>b.a>=from),R:pack('h'),S:pack('l'),swp:sw}; };

/* what is said and drawn, in order */
const plan=(a,h,m)=>{ const L=[], add=(tf,id,to,d)=>L.push({tf,id,to:to||null,d:d||[]}), T=(k,p)=>({i:k,p}), last=o=>o.br[o.br.length-1];
  const labels=o=>o.sw.map((s,j)=>({t:'pt',...s,w:j*.14})), path=o=>o.sw.length>1?[{t:'zz',s:o.sw}]:[];
  const br=b=>({t:'br',...b,n:b.ch?'CHoCH':'BOS'}), dirOf=t=>t>0?'up':t<0?'dn':'mix';
  add('1H',VOICE_LINES['i_'+a]?'i_'+a:'i_any'); add('1H','h_open',T(h.N-1,h.px));
  add('1H','h_'+dirOf(h.trend),h.sw.map(s=>T(s.i,s.p)),[...path(h),...labels(h)]);
  const hb=last(h); if(hb) add('1H',`h_${hb.ch?'ch':'bos'}_${hb.d>0?'up':'dn'}`,T(hb.b,hb.p),[br(hb)]);
  if(h.S.eq) add('1H','eql',[T(h.S.eq.a,h.S.eq.p),T(h.S.eq.b,h.S.eq.p)],[{t:'eq',...h.S.eq,n:'EQL',k:'l'}]); else if(h.S.far) add('1H','ssl',T(h.S.far.i,h.S.far.p),[{t:'liq',i:h.S.far.i,p:h.S.far.p,n:'SSL',k:'l'}]);
  if(h.R.eq) add('1H','eqh',[T(h.R.eq.a,h.R.eq.p),T(h.R.eq.b,h.R.eq.p)],[{t:'eq',...h.R.eq,n:'EQH',k:'h'}]); else if(h.R.far) add('1H','bsl',T(h.R.far.i,h.R.far.p),[{t:'liq',i:h.R.far.i,p:h.R.far.p,n:'BSL',k:'h'}]);
  add('1H','res',T(h.R.i,(h.R.lo+h.R.hi)/2),[{t:'zone',...h.R,k:'h',n:'مقاومة'}]); add('1H','sup',T(h.S.i,(h.S.lo+h.S.hi)/2),[{t:'zone',...h.S,k:'l',n:'دعم'}]);
  const up=h.R.lo-h.px, dn=h.px-h.S.hi; add('1H',up<h.at*.7&&up<=dn?'near_res':dn<h.at*.7?'near_sup':'mid',T(h.N-1,h.px),[{t:'ring',i:h.N-1,p:h.px}]);
  add('15m','m_open',T(m.N-1,m.px)); add('15m','m_'+dirOf(m.trend),m.sw.map(s=>T(s.i,s.p)),[...path(m),...labels(m)]);
  m.br.slice(-2).forEach((b,i,q)=>{ const id=`m_${b.ch?'ch':'bos'}_${b.d>0?'up':'dn'}`; if(i&&L[L.length-1].id===id) L[L.length-1].d.push(br(b)); else add('15m',id,T(b.b,b.p),[br(b)]); });
  if(m.swp) add('15m',m.swp.d>0?'sw_hi':'sw_lo',T(m.swp.b,m.swp.x),[{t:'swp',...m.swp}]);
  const z=[{t:'zone',...m.R,k:'h',n:'مقاومة'},{t:'zone',...m.S,k:'l',n:'دعم'}];
  add('15m',h.trend&&h.trend===m.trend?(h.trend>0?'ag_up':'ag_dn'):h.trend&&m.trend?'ag_no':'ag_mix',T(m.N-1,m.px),z);
  add('15m','sc_up',T(m.N+2,m.R.hi),[{t:'go',k:'h',p:m.R.hi}]); add('15m','sc_dn',T(m.N+2,m.S.lo),[{t:'go',k:'l',p:m.S.lo}]); add('15m','end',T(m.N-1,m.px));
  return L; };
const price=s=>{ const d=s.d.find(x=>x.t!=='zz'&&x.t!=='pt'&&x.t!=='ring'); return s.d.length&&d&&!s.id.startsWith('ag')?(d.t==='zone'?[d.lo,d.hi]:[d.p]):null; };
window.__voice={read,plan,price};
if(!R.classList.contains('nr')) return;

if(window.PI){ const m='<path d="M12 2.500a3.700 3.700 0 0 0-3.700 3.700v5.600a3.700 3.700 0 0 0 7.400 0V6.200A3.700 3.700 0 0 0 12 2.500z"/><path d="M5.900 10.600a1 1 0 0 1 1 1 5.100 5.100 0 0 0 10.200 0 1 1 0 0 1 2 0 7.100 7.100 0 0 1-6.100 7V20.500a1 1 0 0 1-2 0v-1.900a7.100 7.100 0 0 1-6.100-7 1 1 0 0 1 1-1z"/>'; PI.mic=[m,m]; }
(window.BS_PLUGINS=window.BS_PLUGINS||[]).push(function(app){ const {VIEWS,AFTER,ROUTES,S}=app, X=window.__rx&&window.__rx.api; if(!X) return;
const $=id=>document.getElementById(id), ic=(n,z,f)=>window.PI&&PI[n]?`<svg class="gi" width="${z}" height="${z}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${PI[n][f?1:0]}</svg>`:'';
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)), ease=k=>1-Math.pow(1-cl(k,0,1),3), calm=()=>R.dataset.axmotion==='off'||R.classList.contains('still')||matchMedia('(prefers-reduced-motion: reduce)').matches;
const SVG=(d,z=22)=>`<svg width="${z}" height="${z}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const MIC=SVG('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>'), SND=SVG('<path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500z"/><path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/>'), MUT=SVG('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path d="M16 9.500l5 5M21 9.500l-5 5"/>'), PLAY='<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.200v13.600a1 1 0 0 0 1.500.860l11-6.800a1 1 0 0 0 0-1.720l-11-6.800A1 1 0 0 0 8 5.200z"/></svg>', PAUSE='<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4.200" height="14" rx="1.400"/><rect x="13.800" y="5" width="4.200" height="14" rx="1.400"/></svg>', XX=SVG('<path d="M6 6l12 12M18 6L6 18"/>');
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const SILENT='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
let V=null;   // the open page: everything that has to stop when it closes

VIEWS.voice=()=>'<section class="pg va-h"></section>';
ROUTES.push({id:'voice',name:'المحلل الصوتي',icon:'',hidden:true});
const close=()=>{ if(!V) return; const v=V; V=null; v.run++; cancelAnimationFrame(v.raf); v.au.pause(); v.au.removeAttribute('src'); if(v.rec) try{ v.rec.abort(); }catch(e){} Object.values(v.blob).forEach(p=>p.then(u=>u&&URL.revokeObjectURL(u))); v.el.remove(); document.body.classList.remove('va-on'); };
addEventListener('hashchange',()=>{ if(location.hash!=='#voice') close(); });

const ask=`<div class="va-card"><b>شلون أساعدك؟</b><small>أفتح الشارت، أرسم عليه وأشرحلك بالصوت.</small></div>`;
AFTER.voice=function(){ close(); const el=document.createElement('div'); el.className='va'; el.setAttribute('role','dialog'); el.setAttribute('aria-label','المحلل الصوتي');
  const A0=X.ASSETS[S.asset]?S.asset:'XAU';
  el.innerHTML=`<header class="va-t"><button class="ib" data-v="x" aria-label="إغلاق">${XX}</button><div class="va-n"><b id="vaN"></b><small class="num" id="vaP"></small></div><button class="ib" data-v="mute" aria-label="الصوت">${SND}</button></header>
   <div class="va-tf" id="vaTf"><span data-t="1H">الساعة</span><span data-t="15m">15 دقيقة</span></div>
   <div class="va-c"><canvas id="vaC" aria-label="الشارت مع الرسم"></canvas></div>
   <div class="va-b"><canvas id="vaW" aria-hidden="true"></canvas><div class="va-s" id="vaS" aria-live="polite">${ask}</div><i class="va-pr"><u id="vaPr"></u></i>
    <div class="va-a" id="vaA">${Object.keys(X.ASSETS).map(a=>`<button data-as="${a}">${String(X.ASSETS[a].name).replace(/[<>&]/g,'')}</button>`).join('')}</div>
    <div class="va-k">${SR?`<button class="va-m" data-v="mic" aria-label="احچي وياي">${MIC}</button>`:''}<button class="va-go" data-v="go"><i>${PLAY}</i><span>حلل الشارت كامل</span></button></div></div>`;
  document.body.appendChild(el); document.body.classList.add('va-on');
  const v=V={el,a:A0,tf:'1H',run:0,au:new Audio(),blob:{},it:[],cur:null,st:'idle',mute:false,lv:null,lt0:0,raf:0,tfAt:performance.now(),d:{},dirty:true}; v.au.preload='auto'; v.au.setAttribute('playsinline','');
  el.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b||V!==v) return; const k=b.dataset.v; if(b.dataset.as) pick(b.dataset.as); else if(k==='x') (history.length>1?history.back():location.hash='#home', setTimeout(()=>{ if(location.hash==='#voice') location.hash='#home'; },400)); else if(k==='mute'){ v.mute=!v.mute; v.au.muted=v.mute; b.innerHTML=v.mute?MUT:SND; b.classList.toggle('on',v.mute); } else if(k==='mic') listen(); else if(k==='go') go(); });
  pick(A0); clip(VOICE_LINES['i_'+A0]?'i_'+A0:'i_any'); clip('h_open'); loop(); };

const data=(a,tf)=>{ const s=X.series(a,tf); if(!s||!s.c) return null; const now=Date.now(), c=s.c.filter(b=>b.t+MS[tf]<=now); return c.length<70?null:c; };
function look(tf){ const v=V, c=data(v.a,tf); return c?read(c,tf==='1H'?80:84):null; }
function pick(a){ const v=V; stop(); v.a=a; v.d={'1H':look('1H'),'15m':look('15m')}; v.it=[]; v.cur=null; show('1H'); $('vaS').innerHTML=ask; $('vaPr').style.width='0'; v.el.querySelectorAll('[data-as]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.as===a)); head(); }
function head(){ const v=V, A=X.ASSETS[v.a], d=v.d['15m']; $('vaN').textContent=A.name; const old=d&&Date.now()-d.c[d.N-1].t>3*36e5; $('vaP').innerHTML=`<bdi dir="ltr">${X.fp(v.a,X.last(v.a))}</bdi>${old?' <em>السوق مغلق</em>':''}`; }
function show(tf){ const v=V; v.tf=tf; v.tfAt=performance.now(); v.scale=null; v.it=[]; v.dirty=true; $('vaTf').querySelectorAll('span').forEach(s=>s.classList.toggle('on',s.dataset.t===tf)); }
function state(s){ const v=V; v.st=s; v.dirty=true; v.el.dataset.st=s; const b=v.el.querySelector('[data-v="go"]'); b.innerHTML=`<i>${s==='play'?PAUSE:PLAY}</i><span>${s==='play'?'إيقاف مؤقت':s==='pause'?'كمّل':s==='done'?'أعد التحليل':'حلل الشارت كامل'}</span>`; }

/* ---------- voice ---------- */
const clip=id=>{ const v=V; return v.blob[id]||(v.blob[id]=fetch('voice/'+id+'.mp3?v=1').then(r=>r.ok?r.blob():null).then(b=>b&&b.size>500?URL.createObjectURL(new Blob([b],{type:'audio/mpeg'})):null).catch(()=>{ delete v.blob[id]; return null; })); };
// says one sentence; ends with the clip, or after its length when the phone cannot play it
async function say(v,run,id){ const env=VOICE_LINES[id][1], len=env.length*50; let u=await Promise.race([clip(id),new Promise(k=>setTimeout(()=>k(null),3500))]); if(v.run!==run) return false; const au=v.au; let ended=false, bad=!u, t=0, last=performance.now(), seen=-1, stuck=0;
  if(u){ au.onended=()=>ended=true; au.onerror=()=>bad=true; au.src=u; au.muted=v.mute; if(v.st==='play') au.play().catch(e=>{ if(v.run===run&&v.st==='play'&&e.name!=='AbortError') bad=true; }); }
  v.lv={env,t:()=>bad?t/1000:au.currentTime};
  for(;;){ await new Promise(k=>setTimeout(k,50)); if(v.run!==run) return false; const n=performance.now(), dt=Math.min(300,n-last); last=n; if(v.st!=='play') continue; t+=dt;
    if(!bad&&!ended){ if(au.currentTime===seen){ stuck+=dt; if(stuck>2500){ bad=true; t=seen*1000; au.pause(); } } else { stuck=0; seen=au.currentTime; } }
    if(ended||(bad&&t>=len)) break; }
  v.lv=null; return true; }
function stop(){ const v=V; v.run++; v.au.pause(); v.lv=null; if(v.rec){ try{ v.rec.abort(); }catch(e){} v.rec=null; } state('idle'); }
function go(){ const v=V; if(v.st==='play'){ state('pause'); v.au.pause(); return; } if(v.st==='pause'){ state('play'); if(v.au.src&&!v.au.ended) v.au.play().catch(()=>{}); return; } start(); }
async function start(only){ const v=V; stop(); const run=v.run; v.au.src=SILENT; v.au.play().catch(()=>{});   // the tap itself allows sound on iPhone
  v.d={'1H':look('1H'),'15m':look('15m')}; const h=v.d['1H'], m=v.d['15m']; head(); if(!h||!m){ $('vaS').innerHTML='<p>شموع هذا الأصل بعدها ما وصلت. جرّب بعد شوي.</p>'; return; }
  let L=plan(v.a,h,m); if(only) L=L.filter((s,i)=>only.test(s.id)); state('play'); v.cur=null; show(L[0].tf); L.forEach((s,i)=>i<4&&clip(s.id));
  for(let i=0;i<L.length;i++){ const s=L[i]; if(s.tf!==v.tf) show(s.tf); [1,2,3].forEach(k=>L[i+k]&&clip(L[i+k].id));
    const p=price(s), q=document.createElement('div'); q.className='va-l'; q.innerHTML=`<p>${VOICE_LINES[s.id][0]}</p>${p?`<span class="num ltr">${p.map(x=>X.fp(v.a,x)).join(' – ')}</span>`:''}`; $('vaS').replaceChildren(q); $('vaPr').style.width=((i+1)/L.length*100)+'%';
    const n=performance.now(); if(s.to) move(s.to,VOICE_LINES[s.id][1].length*50); s.d.forEach(d=>v.it.push({...d,at:n+350+(d.w||0)*1000}));
    if(!await say(v,run,s.id)) return; await new Promise(k=>setTimeout(k,220)); if(v.run!==run) return; while(v.st==='pause'){ await new Promise(k=>setTimeout(k,80)); if(v.run!==run) return; } }
  state('done'); }
document.addEventListener('visibilitychange',()=>{ if(document.hidden&&V&&V.st==='play') go(); });

/* ---------- the user speaks ---------- */
const WORDS=[['XAU',/ذهب|كولد|gold/i],['XAG',/فض[ةه]|silver/i],['BTC',/بت ?كوين|بيت ?كوين|bitcoin|btc/i],['SOL',/سولانا|solana/i],['EUR',/يورو|euro/i],['GBP',/باوند|استرليني|pound/i],['US30',/داو|dow/i],['US100',/ناسداك|nasdaq/i],['US500',/اس ?(اند|ان) ?بي|500/i]];
const intent=t=>/وقف|اسكت|سكت|بس\s*$/.test(t)?'stop':/مقاوم|دعم/.test(t)?/^(res|sup|near_|mid)/:/سيول/.test(t)?/^(eq|bsl|ssl|sw_)/:/يصعد|ينزل|يهبط|اتجاه|صاعد|هابط|خلاص/.test(t)?/^(h_(up|dn|mix)|m_(up|dn|mix)|ag_|sc_|end)/:null;
window.__voice.intent=intent; window.__voice.asset=t=>(WORDS.find(w=>w[1].test(t))||[])[0];
function listen(){ const v=V; if(v.rec){ v.rec.stop(); return; } stop(); let done=false, txt=''; const r=v.rec=new SR(), out=$('vaS'), put=(b,s)=>{ out.innerHTML='<div class="va-card"><b></b><small></small></div>'; out.querySelector('b').textContent=b; out.querySelector('small').textContent=s; };
  r.lang='ar-SA'; r.interimResults=true; r.maxAlternatives=1; state('hear'); put('أسمعك…','قول مثلاً: حلل شارت الذهب تحليل كامل'); v.au.src=SILENT; v.au.play().catch(()=>{});
  r.onresult=e=>{ txt=[...e.results].map(x=>x[0].transcript).join(' '); if(V===v&&v.rec===r) put(txt,'أسمعك…'); };
  r.onerror=e=>{ if(V!==v||v.rec!==r||e.error==='aborted') return; done=true; v.rec=null; state('idle'); put(e.error==='not-allowed'||e.error==='service-not-allowed'?'المايكروفون مقفول':'ما سمعتك زين',e.error==='not-allowed'||e.error==='service-not-allowed'?'اسمح للمايكروفون من إعدادات الهاتف، أو اضغط زر التحليل.':'جرّب مرة ثانية، أو اضغط زر التحليل.'); };
  r.onend=()=>{ if(done||V!==v||v.rec!==r) return; v.rec=null; state('idle'); const t=txt.trim(); if(!t) return put('ما سمعتك زين','جرّب مرة ثانية، أو اضغط زر التحليل.'); const a=window.__voice.asset(t), k=intent(t); if(k==='stop') return put('تمام','إذا تحتاجني، أنا هنا.'); if(!a&&!k&&!/حلل|تحليل|شارت|شوف|كامل/.test(t)) return put(t,'أفهم طلبات الشارت: حلل الذهب، وين الدعم والمقاومة، شنو الاتجاه.'); if(a&&X.ASSETS[a]&&a!==v.a) pick(a); start(k||undefined); };
  try{ r.start(); }catch(e){ v.rec=null; state('idle'); } }

/* ---------- drawing ---------- */
let C=null,Ck=''; const cols=()=>{ const k=R.dataset.acc+''; if(C&&Ck===k) return C; Ck=k; const s=getComputedStyle(R), g=n=>s.getPropertyValue(n).trim(); return C={bg:g('--n0'),l:g('--nl'),l2:g('--nl2'),t:g('--nt'),m:g('--nm'),a1:g('--a1'),a2:g('--a2'),up:g('--nup'),dn:g('--ndn'),rgb:g('--argb'),ink:g('--nink')}; };
const fit=cv=>{ const z=Math.min(2.5,devicePixelRatio||1), w=cv.clientWidth, h=cv.clientHeight; if(cv.width!==Math.round(w*z)||cv.height!==Math.round(h*z)){ cv.width=Math.round(w*z); cv.height=Math.round(h*z); V.dirty=true; } const x=cv.getContext('2d'); x.setTransform(z,0,0,z,0,0); return [x,w,h]; };
function move(to,ms){ const v=V, L=Array.isArray(to)?to:[to]; v.mv={L,t:performance.now(),ms:Math.max(500,Math.min(ms*.8,L.length*420+300)),from:v.cur}; }
function loop(){ const v=V; if(!v) return; v.raf=requestAnimationFrame(loop); const n=performance.now(), q=calm(); if(document.hidden) return; if(v.st==='idle'||v.st==='done'){ if(!v.dirty&&n-(v.pn||0)<(q?1000:60)) return; } else if(n-(v.pn||0)<(q?200:15)) return; v.pn=n; v.dirty=false; if(n-(v.hn||0)>2000){ v.hn=n; head(); } wave(n,q); chart(n,q); }
function wave(n,q){ const v=V, [x,w,h]=fit($('vaW')), c=cols(); x.clearRect(0,0,w,h); let lv=.06; if(v.lv&&v.st==='play'){ const f=v.lv.t()*20, i=Math.floor(f), e=v.lv.env, a=+e[i]||0, b=+e[i+1]||0; lv=Math.max(.06,(a+(b-a)*(f-i))/9); } else if(v.st==='hear') lv=q?.35:.3+.16*Math.sin(n/170); v.sm=(v.sm||0)+(lv-(v.sm||0))*(q?1:.28); const s=v.sm, N=Math.floor(w/7), mid=(N-1)/2; x.lineCap='round'; x.lineWidth=3.2;
  const g=x.createLinearGradient(0,0,w,0); g.addColorStop(0,`rgba(${c.rgb},.15)`); g.addColorStop(.5,c.a1); g.addColorStop(1,`rgba(${c.rgb},.15)`); x.strokeStyle=g; x.shadowColor=`rgba(${c.rgb},.7)`; x.shadowBlur=s>.15?12:0; x.beginPath();
  for(let i=0;i<N;i++){ const d=Math.abs(i-mid)/mid, bell=Math.pow(1-d*d,1.4), k=q?.7:.55+.45*Math.sin(i*1.7+n/95+Math.sin(i*.6)*2), y=Math.max(1.2,bell*k*s*h*.46), X0=w/2+(i-mid)*7; x.moveTo(X0,h/2-y); x.lineTo(X0,h/2+y); } x.stroke(); x.shadowBlur=0; }
function chart(n,q){ const v=V, [x,W,H]=fit($('vaC')), c=cols(), d=v.d[v.tf]; x.clearRect(0,0,W,H); x.textBaseline='middle'; if(!d){ x.fillStyle=c.m; x.font='500 14px "IBM Plex Sans Arabic"'; x.textAlign='center'; x.fillText('جارٍ تحميل الشموع…',W/2,H/2); v.dirty=true; if(n-(v.rt||0)>1000){ v.rt=n; v.d[v.tf]=look(v.tf); } return; }
  const AX=54, w=W-AX, pad=11, B=d.c.slice(d.from), step=w/(B.length+pad), dec=(X.ASSETS[v.a]||{}).dec||2; if(!v.scale){ let lo=1/0,hi=-1/0; B.forEach(b=>{ lo=Math.min(lo,b.l); hi=Math.max(hi,b.h); }); const p=(hi-lo)*.1; v.scale=[lo-p,hi+p]; } const [lo,hi]=v.scale, Y=p=>(hi-p)/(hi-lo)*H, X0=i=>(i-d.from+.5)*step+4, on=q?1:cl((n-v.tfAt)/900,0,1);
  x.font='500 10.5px "IBM Plex Sans"'; x.textAlign='left'; const raw=(hi-lo)/6, mg=Math.pow(10,Math.floor(Math.log10(raw))), st=[1,2,2.5,5,10].map(k=>k*mg).find(k=>k>=raw); for(let p=Math.ceil(lo/st)*st;p<hi;p+=st){ const y=Y(p); if(y<10||y>H-10) continue; x.strokeStyle=c.l; x.lineWidth=1; x.beginPath(); x.moveTo(0,y); x.lineTo(w,y); x.stroke(); x.fillStyle=c.m; x.fillText(X.fp(v.a,p),w+6,y); }
  const age=o=>q?1:cl((n-o.at)/650,0,1), txt=(s,X1,y,col,o={})=>{ x.font=`${o.b||600} ${o.z||11}px "IBM Plex Sans","IBM Plex Sans Arabic"`; x.textAlign=o.al||'center'; if(o.bg){ const tw=x.measureText(s).width+12, L=o.al==='left'?X1-6:o.al==='right'?X1-tw+6:X1-tw/2; x.fillStyle=o.bg; x.beginPath(); x.roundRect(L,y-9.5,tw,19,6); x.fill(); } x.fillStyle=col; x.fillText(s,X1,y); };
  // zones lie under the candles
  v.it.forEach(o=>{ if(o.t!=='zone') return; const k=ease(age(o)), X1=X0(o.i), y1=Y(o.hi), y2=Y(o.lo), col=o.k==='h'?c.dn:c.up; if(!k) return; x.save(); x.globalAlpha=.2*k; x.fillStyle=col; x.fillRect(X1,y1,(w-X1)*k,Math.max(4,y2-y1)); x.globalAlpha=.75*k; x.strokeStyle=col; x.lineWidth=1; x.beginPath(); const e=o.k==='h'?y1:y2; x.moveTo(X1,e); x.lineTo(X1+(w-X1)*k,e); x.stroke(); x.restore(); });
  const N=B.length; B.forEach((b,i)=>{ const a=cl(on*(N+14)-i,0,14)/14; if(a<=0) return; const up=b.c>=b.o, X1=X0(d.from+i), col=up?c.up:c.dn, m=Y((b.o+b.c)/2), yy=p=>m+(Y(p)-m)*ease(a); x.globalAlpha=a; x.strokeStyle=x.fillStyle=col; x.lineWidth=1; x.beginPath(); x.moveTo(X1,yy(b.h)); x.lineTo(X1,yy(b.l)); x.stroke(); const t=Math.min(yy(b.o),yy(b.c)); x.fillRect(X1-step*.34,t,step*.68,Math.max(1.2,Math.abs(yy(b.c)-yy(b.o)))); }); x.globalAlpha=1;
  { const p=X.last(v.a), y=cl(Y(p),10,H-10); x.setLineDash([2,4]); x.strokeStyle=c.a2; x.globalAlpha=.6; x.beginPath(); x.moveTo(0,y); x.lineTo(w,y); x.stroke(); x.setLineDash([]); x.globalAlpha=1; x.fillStyle=c.a2; x.beginPath(); x.roundRect(w+1,y-10,AX-3,20,6); x.fill(); txt(X.fp(v.a,p),w+AX/2,y,c.ink,{z:10.5,b:700}); }
  const old=v.it.some(o=>o.t==='go'), tags=[];   // labels keep away from each other
  const tag=(s,X1,y,col,o,dy)=>{ x.font='600 11px "IBM Plex Sans"'; const tw=x.measureText(s).width+(o.bg?12:2), th=o.bg?19:13; X1=cl(X1,tw/2+2,w-tw/2-2); const free=y1=>y1>8&&y1<H-9&&!tags.some(t=>Math.abs(t[0]-X1)<(t[2]+tw)/2&&Math.abs(t[1]-y1)<(t[3]+th)/2), g=Math.sign(dy)*5; let Y1=cl(y,11,H-11); for(const k of [0,1,2,3,4,5,-6,-7,-8,-9]) if(free(y+k*g)){ Y1=y+k*g; break; } tags.push([X1,Y1,tw,th]); txt(s,X1,Y1,col,o); };
  v.it.forEach(o=>{ const k=ease(age(o)); if(k<=0||o.t==='zone') return; x.save(); x.globalAlpha=k; x.lineWidth=1.6; const line=(X1,y1,X2,y2)=>{ x.beginPath(); x.moveTo(X1,y1); x.lineTo(X1+(X2-X1)*k,y1+(y2-y1)*k); x.stroke(); };
    if(o.t==='zz'){ const z=q?1:cl((n-o.at)/(o.s.length*140),0,1)*(o.s.length-1); x.globalAlpha=old?.3:.7; x.strokeStyle=c.t; x.lineWidth=1.3; x.beginPath(); o.s.forEach((s,i)=>{ const X1=X0(s.i), y=Y(s.p); if(!i) return x.moveTo(X1,y); const r=q?1:cl(z-i+1,0,1); if(r>0){ const p=o.s[i-1]; x.lineTo(X0(p.i)+(X1-X0(p.i))*r,Y(p.p)+(y-Y(p.p))*r); } }); x.stroke(); }
    else if(o.t==='pt'){ const X1=X0(o.i), y=Y(o.p), up=o.k==='h'; x.fillStyle=c.a1; x.beginPath(); x.arc(X1,y,2.8*k,0,7); x.fill(); if(o.n) tag(o.n,X1,y+(up?-13:13),/HH|HL/.test(o.n)?c.up:c.dn,{},up?-15:15); }
    else if(o.t==='br'){ const y=Y(o.p), X1=X0(o.a), X2=X0(o.b), col=o.d>0?c.up:c.dn; x.strokeStyle=col; line(X1,y,X2,y); x.beginPath(); x.arc(X2,y,3.2,0,7); x.fillStyle=col; x.fill(); if(k>.4) tag(o.n,(X1+X2)/2,y+(o.d>0?-12:12),c.bg,{bg:col,b:700},o.d>0?-19:19); }
    else if(o.t==='eq'||o.t==='liq'){ const y=Y(o.p), X1=X0(o.t==='eq'?o.a:o.i), X2=w; x.strokeStyle=c.a1; x.setLineDash([5,4]); line(X1,y,X2,y); x.setLineDash([]); if(o.t==='eq') [o.a,o.b].forEach(i=>{ x.beginPath(); x.arc(X0(i),y,4,0,7); x.stroke(); }); if(k>.4) tag(o.n,X1+(w-X1)*.62,y+(o.k==='h'?-13:13),c.ink,{bg:c.a1,b:700},o.k==='h'?-19:19); }
    else if(o.t==='swp'){ const y=Y(o.p), X1=X0(o.a), X2=X0(o.b), yx=Y(o.x); x.strokeStyle=c.a1; x.setLineDash([3,3]); line(X1,y,X2+8,y); x.setLineDash([]); x.lineWidth=2; x.beginPath(); x.arc(X2,yx,7*k,0,7); x.stroke(); if(k>.4) tag('سحب سيولة',X2,yx+(o.d>0?-20:20),c.ink,{bg:c.a1,b:600},o.d>0?-19:19); }
    else if(o.t==='ring'){ const r=q?7:7+4*Math.sin(n/260), X1=X0(o.i), y=Y(o.p); x.strokeStyle=c.a1; x.lineWidth=2; x.beginPath(); x.arc(X1,y,r,0,7); x.stroke(); }
    else if(o.t==='go'){ const X1=X0(d.N-1), y1=Y(d.px), up=o.k==='h', yB=Y(o.p), yE=cl(yB+(up?-1:1)*H*.07,12,H-12), X2=w-step*5, X3=w-step*1.2, col=up?c.up:c.dn, z=q?1:cl((n-o.at)/1100,0,1); x.strokeStyle=col; x.lineWidth=2.2; x.setLineDash([5,4]); x.beginPath(); x.moveTo(X1,y1); const r=Math.min(1,z*1.6), r2=cl((z-.62)/.38,0,1); x.lineTo(X1+(X2-X1)*r,y1+(yB-y1)*r); if(r2) x.lineTo(X2+(X3-X2)*r2,yB+(yE-yB)*r2); x.stroke(); x.setLineDash([]); if(z===1){ const a=Math.atan2(yE-yB,X3-X2); x.fillStyle=col; x.beginPath(); x.moveTo(X3+5*Math.cos(a),yE+5*Math.sin(a)); [2.500,-2.500].forEach(g=>x.lineTo(X3+9*Math.cos(a+g),yE+9*Math.sin(a+g))); x.fill(); } }
    x.restore(); });
  v.it.forEach(o=>{ if(o.t==='zone'&&age(o)>.4) tag(o.n,Math.min(w-34,X0(o.i)+36),(Y(o.hi)+Y(o.lo))/2+(o.k==='h'?-1:1)*(Math.max(4,Math.abs(Y(o.lo)-Y(o.hi)))/2+12),o.k==='h'?c.dn:c.up,{bg:c.bg},o.k==='h'?-19:19); });
  // the pointer
  if(v.mv&&v.st!=='idle'){ const M=v.mv, P=M.L.map(p=>[X0(p.i),cl(Y(p.p),6,H-6)]), z=q?1:cl((n-M.t)/M.ms,0,1), f=v.cur&&M.from||[W*.8,H*.9], Q=[f,...P], u=(M.L.length>1?z:ease(z))*(Q.length-1), i=Math.min(Q.length-2,Math.floor(u)), r=u-i, sm=r*r*(3-2*r); v.cur=[Q[i][0]+(Q[i+1][0]-Q[i][0])*sm,Q[i][1]+(Q[i+1][1]-Q[i][1])*sm];
    if(v.st!=='done'){ const [a,b]=v.cur; x.strokeStyle=c.l2; x.lineWidth=1; x.setLineDash([3,4]); x.beginPath(); x.moveTo(a,0); x.lineTo(a,H); x.moveTo(0,b); x.lineTo(w,b); x.stroke(); x.setLineDash([]); const pr=hi-b/H*(hi-lo); x.fillStyle=c.t; x.beginPath(); x.roundRect(w+1,b-9,AX-3,18,5); x.fill(); txt(X.fp(v.a,pr),w+AX/2,b,c.bg,{z:10,b:600});
      x.fillStyle=c.a1; x.strokeStyle=c.bg; x.lineWidth=1.5; x.beginPath(); x.moveTo(a,b); x.lineTo(a+4.500,b+15); x.lineTo(a+8,b+9); x.lineTo(a+14.500,b+7); x.closePath(); x.fill(); x.stroke(); const side=a>w-76; txt('المحلل',side?a-8:a+18,b+20,c.ink,{bg:c.a1,z:11,al:side?'right':'left'}); } } }

/* ways in */
const card=`<a class="card link1 va-in" href="#voice"><i class="b-i">${ic('mic',22,1)}</i><span class="tx"><b>المحلل الصوتي</b><small>يرسم على الشارت ويشرحلك بالصوت</small></span><span class="va-e" aria-hidden="true">${'<i></i>'.repeat(5)}</span></a>`;
const hv=VIEWS.home; VIEWS.home=function(){ const h=hv.apply(this,arguments); return h.includes('class="qa"')?h.replace(/(<nav class="qa">[\s\S]*?<\/nav>)/,'$1'+card.replace(/\$/g,'$$$$')):h; };
});
})();

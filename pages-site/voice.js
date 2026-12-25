/* The voice analyst: opens the live chart, moves a pointer over it, draws the structure step by step and explains it aloud in Arabic.
   It also listens: the question goes to the worker (/voice), which understands it and chooses the answer from the sentences that are true
   for this chart. Every line drawn and every price said comes from the closed candles (rules below); nothing is sample data.
   The clips are in voice/*.mp3, their text and loudness in voice/lines.js. Only in the new design. */
(function(){
'use strict';
const R=document.documentElement; 
const MS={'4H':144e5,'1H':36e5,'15m':9e5};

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

/* the words of a price: gold and S&P to the unit, bitcoin and the indices to the hundred; other markets are only shown */
const words=(a,p)=>{ if(a==='XAU'||a==='US500'){ const r=Math.round(p), h=Math.floor(r/100); return h>=20&&h<80?['n'+h,...(r%100?['t'+r%100]:[])]:[]; } if(a==='BTC'||a==='US30'||a==='US100'){ const r=Math.round(p/100), k=Math.floor(r/10); return k>=20&&k<=130?['k'+k,...(r%10?['c'+r%10]:[])]:[]; } return []; };

/* what is true for this chart now, in the order it is told: sentence, prices, where the pointer goes, what is drawn, how close the view is */
const plan=(a,D,o={})=>{ const b=D['4H'], h=D['1H'], m=D['15m'], L=[], T=(i,p)=>({i,p}), last=(x,n=1)=>x.br.slice(-n), dirOf=t=>t>0?'up':t<0?'dn':'mix', near=(x,i,j)=>[Math.max(x.from,Math.min(i,j)-22),Math.min(x.N-1,Math.max(i,j)+18)];
  const add=(tf,id,to,d,x={})=>L.push({tf,id,to:to||null,d:d||[],pr:null,...x});
  const st=x=>[...(x.sw.length>1?[{t:'zz',s:x.sw}]:[]),...x.sw.map((s,j)=>({t:'pt',...s,w:j*.14}))], br=(x,z)=>({t:'br',...z,n:z.ch?'CHoCH':'BOS'}), zone=(z,k)=>({t:'zone',...z,k,n:k==='h'?'مقاومة':'دعم'});
  add('1H',VOICE_LINES['i_'+a]?'i_'+a:'i_any'); if(o.closed) add('1H','closed',T(h.N-1,h.px)); else add('1H','px',T(h.N-1,o.px||h.px),[],{pr:[o.px||h.px]});
  if(b) add('4H','b_'+dirOf(b.trend),b.sw.map(s=>T(s.i,s.p)),st(b));
  add('1H','h_'+dirOf(h.trend),h.sw.map(s=>T(s.i,s.p)),st(h)); last(h).forEach(z=>add('1H',`h_${z.ch?'ch':'bos'}_${z.d>0?'up':'dn'}`,[T(z.a,z.p),T(z.b,z.p)],[br(h,z)],{pr:[z.p],q:1,cam:near(h,z.a,z.b)}));
  if(h.S.eq) add('1H','eql',[T(h.S.eq.a,h.S.eq.p),T(h.S.eq.b,h.S.eq.p)],[{t:'eq',...h.S.eq,n:'EQL',k:'l'}],{pr:[h.S.eq.p],q:1}); else if(h.S.far) add('1H','ssl',T(h.S.far.i,h.S.far.p),[{t:'liq',i:h.S.far.i,p:h.S.far.p,n:'SSL',k:'l'}],{pr:[h.S.far.p],q:1});
  if(h.R.eq) add('1H','eqh',[T(h.R.eq.a,h.R.eq.p),T(h.R.eq.b,h.R.eq.p)],[{t:'eq',...h.R.eq,n:'EQH',k:'h'}],{pr:[h.R.eq.p],q:1}); else if(h.R.far) add('1H','bsl',T(h.R.far.i,h.R.far.p),[{t:'liq',i:h.R.far.i,p:h.R.far.p,n:'BSL',k:'h'}],{pr:[h.R.far.p],q:1});
  add('1H','res',T(h.R.i,h.R.lo),[zone(h.R,'h')],{pr:[h.R.lo],rg:[h.R.lo,h.R.hi]}); add('1H','sup',T(h.S.i,h.S.hi),[zone(h.S,'l')],{pr:[h.S.hi],rg:[h.S.lo,h.S.hi]});
  const up=h.R.lo-h.px, dn=h.px-h.S.hi, pos=(h.px-h.S.lo)/((h.R.hi-h.S.lo)||1), hf=(h.R.hi+h.S.lo)/2; if(up<h.at*.7&&up<=dn) add('1H','near_res',T(h.N-1,h.px),[{t:'ring',i:h.N-1,p:h.px}]); else if(dn<h.at*.7) add('1H','near_sup',T(h.N-1,h.px),[{t:'ring',i:h.N-1,p:h.px}]); else if(pos>.6||pos<.4) add('1H',pos>.6?'prem':'disc',T(h.N-1,h.px),[{t:'half',p:hf}]); else add('1H','mid',T(h.N-1,h.px),[{t:'ring',i:h.N-1,p:h.px}]);
  add('15m','m_'+dirOf(m.trend),m.sw.map(s=>T(s.i,s.p)),st(m)); last(m,2).forEach((z,i,q)=>{ const id=`m_${z.ch?'ch':'bos'}_${z.d>0?'up':'dn'}`, P=L[L.length-1]; if(i&&P.id===id){ P.d.push(br(m,z)); P.to.push(T(z.b,z.p)); P.pr=null; P.cam=near(m,q[0].a,z.b); } else add('15m',id,[T(z.a,z.p),T(z.b,z.p)],[br(m,z)],{pr:[z.p],q:1,cam:near(m,z.a,z.b)}); });
  if(m.swp) add('15m',m.swp.d>0?'sw_hi':'sw_lo',[T(m.swp.a,m.swp.p),T(m.swp.b,m.swp.x)],[{t:'swp',...m.swp}],{pr:[m.swp.p],q:1,cam:near(m,m.swp.a,m.swp.b)});
  const mv=(m.px-m.c[m.N-9].c)/m.at, end=[m.N-46,m.N-1]; add('15m',mv>1.4?'mom_up':mv<-1.4?'mom_dn':'mom_no',T(m.N-1,m.px),[{t:'mom',i:m.N-9,j:m.N-1}],{cam:end});
  if(o.news) add('15m','news_soon',null,[],{cam:end});
  const s=(b?b.trend:0)+h.trend+m.trend, z=[zone(m.R,'h'),zone(m.S,'l')]; add('15m',s===3?'v_up3':s===-3?'v_dn3':s===2||(s===1&&mv>1.4)?'v_up':s===-2||(s===-1&&mv<-1.4)?'v_dn':'v_no',T(m.N-1,m.px),z,{cam:end});
  const t1=[m.R.far&&m.R.far.p,h.R.lo,h.R.far&&h.R.far.p].find(p=>p&&p>m.R.hi+m.at*.8), t2=[m.S.far&&m.S.far.p,h.S.hi,h.S.far&&h.S.far.p].find(p=>p&&p<m.S.lo-m.at*.8);
  add('15m','sc_up',T(m.N+2,m.R.hi),[...z,{t:'go',k:'h',p:m.R.hi}],{pr:[m.R.hi],to2:t1,cam:end}); add('15m','sc_dn',T(m.N+2,m.S.lo),[...z,{t:'go',k:'l',p:m.S.lo}],{pr:[m.S.lo],to2:t2,cam:end}); add('15m','end',T(m.N-1,m.px),[],{cam:end});
  return L; };
// the clips of one sentence: the sentence, then "at" and the price in words, then the next target
const speech=(a,s)=>{ const o=[s.id], w=s.pr&&!s.q?words(a,s.pr[0]):[]; if(w.length) o.push(...(s.id==='px'?[]:['at']),...w); if(w.length&&s.to2){ const g=words(a,s.to2); if(g.length) o.push('to',...g); } return o; };
// a simple reading of a question, used when the server cannot be reached
const WORDS=[['XAU',/ذهب|كولد|gold/i],['XAG',/فض[ةه]|silver/i],['BTC',/بي?ت ?كوين|bitcoin|btc/i],['SOL',/سولانا|solana/i],['EUR',/يورو|euro/i],['GBP',/باوند|استرليني|pound/i],['US30',/داو|dow/i],['US100',/ناسداك|nasdaq/i],['US500',/[اإ]س ?(اند|ان|أند) ?بي|500/i]];
const assetOf=t=>(WORDS.find(w=>w[1].test(t))||[])[0];
const local=t=>/^\s*(هلا|هلو|سلام|السلام|مرحبا)/.test(t)?['hello']:/شلون|كيف حال|اخبار[كج]/.test(t)?['howru']:/شكر|تسلم/.test(t)?['thanks']:/منو ان|من ان[تي]/.test(t)?['who']:/مقاوم|دعم/.test(t)?['res','sup']:/سيول/.test(t)?['eql','ssl','eqh','bsl']:/سيناريو|هدف|توقع/.test(t)?['sc_up','sc_dn']:/لوت/.test(t)?['lot','risk']:/وقف/.test(t)?['sl']:/خسر|خساره|خسارة/.test(t)?['loss']:/خبر|اخبار|أخبار/.test(t)?['news_soon','news_no']:/سعر/.test(t)?['px']:/يصعد|ينزل|يهبط|اتجاه|صاعد|هابط|خلاص/.test(t)?['h_*','m_*','v_*']:/ادخل|أدخل|اشتري|ابيع|أبيع|صفق/.test(t)?['v_*','wait']:/حلل|تحليل|شارت|شوف|كامل/.test(t)?'full':null;
window.__voice={read,plan,words,speech,local,asset:assetOf};
if(!R.classList.contains('nr')) return;

const MIC_D=['M12 2.500a3.700 3.700 0 0 0-3.700 3.700v5.600a3.700 3.700 0 0 0 7.400 0V6.200A3.700 3.700 0 0 0 12 2.500z','M5.900 10.600a1 1 0 0 1 1 1 5.100 5.100 0 0 0 10.200 0 1 1 0 0 1 2 0 7.100 7.100 0 0 1-6.100 7V20.500a1 1 0 0 1-2 0v-1.900a7.100 7.100 0 0 1-6.100-7 1 1 0 0 1 1-1z'].map(d=>`<path d="${d}"/>`).join('');
if(window.PI) PI.mic=[MIC_D,MIC_D];
(window.BS_PLUGINS=window.BS_PLUGINS||[]).push(function(app){ const {VIEWS,AFTER,ROUTES,S}=app, X=window.__rx&&window.__rx.api; if(!X) return;
const $=id=>document.getElementById(id), cl=(v,a,b)=>Math.max(a,Math.min(b,v)), ease=k=>1-Math.pow(1-cl(k,0,1),3), wait=ms=>new Promise(k=>setTimeout(k,ms));
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const calm=()=>R.dataset.axmotion==='off'||R.classList.contains('still')||matchMedia('(prefers-reduced-motion: reduce)').matches;
const F=(d,z=24)=>`<svg width="${z}" height="${z}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${d}</svg>`, O=d=>`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const MIC=F(MIC_D,26), PLAY=F('<path d="M8 5.200v13.600a1 1 0 0 0 1.500.860l11-6.800a1 1 0 0 0 0-1.720l-11-6.800A1 1 0 0 0 8 5.200z"/>'), PAUSE=F('<rect x="6" y="5" width="4.200" height="14" rx="1.400"/><rect x="13.800" y="5" width="4.200" height="14" rx="1.400"/>'), SEND=O('<path d="M12 19V5M6 11l6-6 6 6"/>'), SND=O('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/>'), MUT=O('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path d="M16 9.500l5 5M21 9.500l-5 5"/>'), XX=O('<path d="M6 6l12 12M18 6L6 18"/>');
let V=null;   // the open page: everything that has to stop when it closes

VIEWS.voice=()=>'<section class="pg va-h"></section>';
ROUTES.push({id:'voice',name:'المحللة الصوتية',icon:'',hidden:true});
const close=()=>{ if(!V) return; const v=V; V=null; v.run++; cancelAnimationFrame(v.raf); hush(v); micOff(v); if(v.au){ v.au.onended=v.au.onerror=null; v.au.removeAttribute('src'); } if(v.url) URL.revokeObjectURL(v.url); v.el.remove(); document.body.classList.remove('va-on'); session('auto'); };
addEventListener('hashchange',()=>{ if(location.hash!=='#voice') close(); });
const session=t=>{ try{ if(navigator.audioSession) navigator.audioSession.type=t; }catch(e){} };   // iPhone: play like music, also when the ring switch is off

const ASKS=[['حلل الشارت كامل','full'],['وين الدعم والمقاومة؟','q'],['شنو الاتجاه؟','q'],['وين السيولة؟','q'],['شنو السيناريوهات؟','q'],['أشتري هسه لو أنتظر؟','q']];
const hi=()=>`<div class="va-card"><b>هلا، شنو أحللك اليوم؟</b><small>اضغط المايك واحچي وياي، أو اختار سؤال.</small></div>`;
AFTER.voice=function(){ close(); const el=document.createElement('div'); el.className='va'; el.setAttribute('role','dialog'); el.setAttribute('aria-label','المحللة الصوتية'); const A0=X.ASSETS[S.asset]?S.asset:'XAU';
  el.innerHTML=`<header class="va-t"><button class="ib" data-v="x" aria-label="إغلاق">${XX}</button><button class="va-n" data-v="as" aria-expanded="false"><b id="vaN"></b><small class="num" id="vaP"></small></button><button class="ib" data-v="mute" aria-label="الصوت">${SND}</button></header>
   <div class="va-a" id="vaA" hidden>${Object.keys(X.ASSETS).map(a=>`<button data-as="${a}">${esc(X.ASSETS[a].name)}</button>`).join('')}</div>
   <div class="va-c"><canvas id="vaC" aria-label="الشارت مع الرسم"></canvas><div class="va-tf" id="vaTf"><span data-t="4H">4h</span><span data-t="1H">1h</span><span data-t="15m">15m</span></div></div>
   <div class="va-b"><canvas id="vaW" aria-hidden="true"></canvas><div class="va-s" id="vaS" aria-live="polite">${hi()}</div>
    <div class="va-q">${ASKS.map((q,i)=>`<button data-q="${i}"${i?'':' class="on"'}>${q[0]}</button>`).join('')}</div>
    <form class="va-k" id="vaF"><button type="button" class="va-r" data-v="go" aria-label="تشغيل">${PLAY}</button><label class="va-i"><input id="vaI" type="text" placeholder="اكتب سؤالك…" autocomplete="off" enterkeyhint="send" maxlength="200" aria-label="سؤالك"><button aria-label="إرسال">${SEND}</button></label><button type="button" class="va-m" data-v="mic" aria-label="احچي وياي">${MIC}</button></form></div>`;
  document.body.appendChild(el); document.body.classList.add('va-on');
  const v=V={el,a:A0,tf:'1H',run:0,au:null,url:'',buf:{},it:[],cur:null,st:'idle',mute:false,talk:null,raf:0,tfAt:performance.now(),d:{},dirty:true,hist:[],mic:null,lvl:0};
  el.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b||V!==v) return; const k=b.dataset.v; if(b.dataset.as){ wake(); pick(b.dataset.as); assets(false); } else if(b.dataset.q){ const q=ASKS[b.dataset.q]; wake(); q[1]==='full'?full():ask({text:q[0]}); }
    else if(k==='x'){ const to=()=>{ if(location.hash==='#voice') location.hash='#home'; }; if(history.length>1){ history.back(); setTimeout(to,400); } else to(); } else if(k==='mute'){ v.mute=!v.mute; if(v.au) v.au.muted=v.mute; b.innerHTML=v.mute?MUT:SND; b.classList.toggle('on',v.mute); } else if(k==='as') assets(); else if(k==='mic'){ wake(); v.mic?micEnd(v):listen(); } else if(k==='go'){ wake(); go(); } });
  $('vaF').onsubmit=e=>{ e.preventDefault(); const i=$('vaI'), t=i.value.trim(); if(!t) return; i.value=''; i.blur(); wake(); ask({text:t}); };
  pick(A0); loop(); };
const assets=on=>{ const a=$('vaA'); a.hidden=on===undefined?!a.hidden:!on; V.el.querySelector('[data-v=as]').setAttribute('aria-expanded',!a.hidden); V.dirty=true; };

const N={'4H':64,'1H':74,'15m':74};
const data=(a,tf)=>{ const s=X.series(a,tf); if(!s||!s.c) return null; const now=Date.now(), c=s.c.filter(b=>b.t+MS[tf]<=now); return c.length<80?null:c; };
const look=tf=>{ const c=data(V.a,tf); return c?read(c,N[tf]):null; };
const readAll=()=>{ V.d={'4H':look('4H'),'1H':look('1H'),'15m':look('15m')}; return V.d['1H']&&V.d['15m']; };
const isOld=()=>{ const d=V.d['15m']; return !!d&&Date.now()-d.c[d.N-1].t>108e5; };
const soon=()=>{ try{ const n=Date.now(), C={XAU:['USD'],XAG:['USD'],EUR:['EUR','USD'],GBP:['GBP','USD']}[V.a]||['USD']; return (X.events()||[]).filter(e=>e.imp===3&&C.includes(e.cur)&&e.t>n&&e.t<n+4*36e5).slice(0,3); }catch(e){ return []; } };
const steps=()=>plan(V.a,V.d,{closed:isOld(),px:X.last(V.a),news:soon().length>0});
function pick(a){ const v=V; stop(); v.a=a; v.hist=[]; readAll(); v.it=[]; v.cur=v.mv=null; show('1H'); $('vaS').innerHTML=hi(); v.el.querySelectorAll('[data-as]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.as===a)); head(); }
function head(){ const v=V, A=X.ASSETS[v.a], h=`<bdi dir="ltr">${X.fp(v.a,X.last(v.a))}</bdi>${isOld()?' <em>السوق مغلق</em>':''}`; if($('vaN').textContent!==A.name) $('vaN').textContent=A.name; if(v.ph!==h){ v.ph=h; $('vaP').innerHTML=h; } }
function show(tf){ const v=V; v.tf=tf; v.tfAt=performance.now(); v.cam=v.camTo=null; v.it=[]; v.mv=null; v.dirty=true; $('vaTf').querySelectorAll('span').forEach(s=>s.classList.toggle('on',s.dataset.t===tf)); }
function state(s){ const v=V; v.st=s; v.dirty=true; v.el.dataset.st=s; const b=v.el.querySelector('[data-v="go"]'); b.innerHTML=s==='play'?PAUSE:PLAY; b.setAttribute('aria-label',s==='play'?'إيقاف مؤقت':'تشغيل'); }
const put=(b,s='')=>{ const q=document.createElement('div'); q.className='va-card'; q.innerHTML=`<b>${esc(b)}</b><small>${esc(s)}</small>`; $('vaS').replaceChildren(q); };

/* ---------- voice: one audio element for everything. A sentence and its price are joined into one clip. It is never waited for without
   an end: when the phone does not play it, it is tried once more, and then the text goes on by itself. ---------- */
const SILENT=(()=>{ const n=800, u=new Uint8Array(44+n).fill(128), d=new DataView(u.buffer), w=(p,s)=>[...s].forEach((c,i)=>u[p+i]=c.charCodeAt(0)); w(0,'RIFF'); d.setUint32(4,36+n,true); w(8,'WAVEfmt '); d.setUint32(16,16,true); d.setUint16(20,1,true); d.setUint16(22,1,true); d.setUint32(24,8000,true); d.setUint32(28,8000,true); d.setUint16(32,1,true); d.setUint16(34,8,true); w(36,'data'); d.setUint32(40,n,true); return u; })();
function wake(){ const v=V; if(v.au) return; try{ const au=v.au=new Audio(); au.setAttribute('playsinline',''); au.muted=v.mute; session('playback'); v.url=URL.createObjectURL(new Blob([SILENT],{type:'audio/wav'})); au.src=v.url; const p=au.play(); if(p) p.catch(()=>{}); }catch(e){ v.au=null; } }
const clip=(v,id)=>v.buf[id]||(v.buf[id]=fetch('voice/'+id+'.mp3?v=5').then(r=>{ if(!r.ok) throw 0; return r.arrayBuffer(); }).catch(()=>{ delete v.buf[id]; return null; }));
const envOf=id=>VOICE_LINES[id]?VOICE_LINES[id][1]:VOICE_NUM[id]||'';
const hush=v=>{ if(v.au) try{ v.au.pause(); }catch(e){} if(window.speechSynthesis) speechSynthesis.cancel(); };
async function say(v,run,ids){ const B=v.au?await Promise.race([Promise.all(ids.map(i=>clip(v,i))),wait(4000)]):null; if(v.run!==run) return false; const len=ids.map(i=>envOf(i).length*.05), all=len.reduce((a,b)=>a+b,0), T=v.talk={env:ids.map(envOf),len,pos:0}, au=v.au; let snd=!!(B&&B.every(Boolean)), still=0, tries=0, spent=0, seen=0, over=false;
  const play=()=>{ const p=au.play(); if(p) p.catch(e=>{ if(v.run===run&&e.name==='NotAllowedError') snd=false; }); };
  if(snd){ if(v.url) URL.revokeObjectURL(v.url); v.url=URL.createObjectURL(new Blob(B,{type:'audio/mpeg'})); au.onended=()=>{ if(v.run===run) over=true; }; au.onerror=()=>{ if(v.run===run) snd=false; }; au.src=v.url; au.muted=v.mute; if(v.st==='play') play(); }
  let last=performance.now(), ps=v.st; for(;;){ await wait(40); if(v.run!==run) return false; const n=performance.now(), dt=Math.min(250,n-last)/1000; last=n; if(v.st!==ps){ ps=v.st; still=0; if(snd) ps==='play'?play():au.pause(); } if(v.st!=='play') continue; spent+=dt;
    if(snd){ const c=au.currentTime; if(c>seen+.005){ seen=T.pos=c; still=0; } else if((still+=dt)>1.3&&c<all-.3){ still=0; if(tries++) { snd=false; au.pause(); } else play(); } if(au.ended) over=true; if(still>.6&&c>=all-.3) over=true; } else T.pos+=dt;
    if(over||(!snd&&T.pos>=all)||spent>all+6) break; }
  v.talk=null; return true; }
function stop(){ const v=V; v.run++; hush(v); v.talk=null; micOff(v); state('idle'); }
function go(){ const v=V; if(v.st==='play') state('pause'); else if(v.st==='pause') state('play'); else full(); }
const noData=()=>put('شموع هذا الأصل بعدها ما وصلت','جرّب بعد شوي.');
function full(){ const v=V; stop(); if(!readAll()) return noData(); head(); v.cur=null; tell(steps().filter(s=>s.id!=='mom_no'),'done'); }

/* tells the steps one by one: caption, pointer, drawing, voice */
async function tell(L,after,keep){ const v=V, run=v.run; state('play'); if(!L.length) return state('done'); if(L[0].tf&&(L[0].tf!==v.tf||!keep)) show(L[0].tf);
  for(let i=0;i<L.length;i++){ const s=L[i], ids=speech(v.a,s); if(s.tf&&s.tf!==v.tf) show(s.tf); if(v.au) [1,2].forEach(k=>L[i+k]&&speech(v.a,L[i+k]).forEach(x=>clip(v,x)));
    const p=s.rg||(s.pr?[...s.pr,...(s.to2?[s.to2]:[])]:null), q=document.createElement('div'); q.className='va-l'; q.innerHTML=`<p>${esc(VOICE_LINES[s.id][0])}</p>${p?`<span class="num ltr">${p.map(x=>X.fp(v.a,x)).join(s.to2?' → ':' – ')}</span>`:''}`; $('vaS').replaceChildren(q);
    const n=performance.now(), ms=ids.reduce((a,x)=>a+envOf(x).length*50,0); if(s.tf){ v.camTo=s.cam||null; v.it.forEach(o=>o.hot=0); if(s.to) move(s.to,ms); s.d.forEach(d=>{ if(!v.it.some(o=>o.t===d.t&&o.p===d.p&&o.i===d.i&&o.a===d.a&&o.b===d.b&&o.k===d.k)) v.it.push({...d,hot:1,at:n+300+(d.w||0)*1000}); }); }
    if(!await say(v,run,ids)) return; await wait(160); if(v.run!==run) return; while(v.st==='pause'){ await wait(80); if(v.run!==run) return; } }
  state(after||'done'); }

/* ---------- the user speaks: the sound is taken from the microphone, ends by itself after a silence, and goes to the server ---------- */
const micOff=v=>{ const m=v.mic; if(!m) return; v.mic=null; clearTimeout(m.t); clearTimeout(m.t2); v.lvl=0; try{ if(m.n){ m.n.onaudioprocess=null; m.n.disconnect(); m.s.disconnect(); } }catch(e){} if(m.st) m.st.getTracks().forEach(t=>t.stop()); try{ m.c.close().catch(()=>{}); }catch(e){} session('playback'); };
const micMsg=e=>{ const n=e&&e.name; put(n==='NotAllowedError'||n==='SecurityError'?'المايكروفون مقفول':n==='NotFoundError'?'ما لقيت مايكروفون':'المايكروفون ما اشتغل',n==='NotAllowedError'||n==='SecurityError'?'اسمحله من إعدادات الهاتف، أو اكتب سؤالك جوّه.':'اكتب سؤالك جوّه وأجاوبك بالصوت.'); };
async function listen(){ const v=V; stop(); const run=v.run, C=window.AudioContext||window.webkitAudioContext; state('hear'); put('لحظة، أفتح المايك…',''); if(!C||!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){ state('idle'); return micMsg(); }
  // the microphone has its own audio context, made in the tap and closed at the end, so it can never hold up the voice
  let m; try{ m=v.mic={c:new C(),pcm:[],len:0,spoke:0,quiet:0,base:.006,peak:0}; m.c.resume().catch(()=>{}); }catch(e){ v.mic=null; state('idle'); return micMsg(e); }
  let st; try{ session('play-and-record'); const ask=navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}}); ask.then(x=>{ if(v.mic!==m) x.getTracks().forEach(t=>t.stop()); }).catch(()=>{}); st=await Promise.race([ask,wait(20000).then(()=>{ throw new Error('slow'); })]); }catch(e){ if(v.mic===m){ micOff(v); state('idle'); micMsg(e); } return; }
  if(v.run!==run||v.mic!==m) return; m.st=st; try{ if(m.c.state!=='running') await Promise.race([m.c.resume(),wait(800)]); if(v.mic!==m) return; const c=m.c, z=c.createGain(); m.rate=c.sampleRate; m.s=c.createMediaStreamSource(st); m.n=c.createScriptProcessor(4096,1,1); z.gain.value=0; m.s.connect(m.n); m.n.connect(z); z.connect(c.destination);
    m.n.onaudioprocess=e=>{ if(v.mic!==m) return; const b=new Float32Array(e.inputBuffer.getChannelData(0)); m.pcm.push(b); m.len+=b.length; let q=0; for(let i=0;i<b.length;i+=4) q+=b[i]*b[i]; const r=Math.sqrt(q/(b.length/4)), dt=b.length/m.rate; v.lvl=cl(r*9,0,1); if(!m.spoke) m.base=Math.min(.02,m.base*.8+r*.2); m.peak=Math.max(r,m.peak*.985); if(r>Math.max(.011,m.base*2,m.peak*.28)){ m.spoke+=dt; m.quiet=0; } else m.quiet+=dt; if(m.spoke>.25&&m.quiet>1||!m.spoke&&m.len/m.rate>6) setTimeout(()=>v.mic===m&&micEnd(v),0); };
    put('أسمعك، تفضّل…','لما تخلص اسكت، أو اضغط المايك مرة ثانية.'); m.t=setTimeout(()=>{ if(v.mic===m&&!m.len){ micOff(v); state('idle'); micMsg(); } },3500); m.t2=setTimeout(()=>{ if(v.mic===m) micEnd(v); },10000); }catch(e){ micOff(v); state('idle'); micMsg(e); } }
function micEnd(v){ const m=v.mic; if(!m) return; const has=m.spoke>.2; micOff(v); if(!has){ state('idle'); return put('ما سمعت شي','قرّب الهاتف واضغط المايك مرة ثانية، أو اكتب سؤالك.'); } ask({audio:wav(m)}); }
// 16 kHz mono WAV, base64
const wav=m=>{ const k=m.rate/16000, all=new Float32Array(m.len); let o=0; m.pcm.forEach(b=>{ all.set(b,o); o+=b.length; }); let pk=.02; for(let i=0;i<all.length;i++) pk=Math.max(pk,Math.abs(all[i])); const g=Math.min(12,.9/pk), n=Math.floor(m.len/k), u=new Uint8Array(44+n*2), d=new DataView(u.buffer), w=(p,s)=>[...s].forEach((c,i)=>u[p+i]=c.charCodeAt(0)); w(0,'RIFF'); d.setUint32(4,36+n*2,true); w(8,'WAVEfmt '); d.setUint32(16,16,true); d.setUint16(20,1,true); d.setUint16(22,1,true); d.setUint32(24,16000,true); d.setUint32(28,32000,true); d.setUint16(32,2,true); d.setUint16(34,16,true); w(36,'data'); d.setUint32(40,n*2,true);
  for(let i=0;i<n;i++){ let s=0,c=0; for(let j=Math.floor(i*k);j<Math.floor((i+1)*k)&&j<all.length;j++){ s+=all[j]; c++; } d.setInt16(44+i*2,cl((c?s/c:0)*g,-1,1)*32767,true); } let t=''; for(let i=0;i<u.length;i+=8192) t+=String.fromCharCode.apply(null,u.subarray(i,i+8192)); return btoa(t); };

/* ---------- the answer ---------- */
const TR=t=>t>0?'صاعد':t<0?'هابط':'بدون اتجاه';
function facts(L){ const v=V, d=v.d, f=p=>X.fp(v.a,p); return {'الأصل':X.ASSETS[v.a].name,'السعر':f(X.last(v.a)),'السوق':isOld()?'مغلق':'مفتوح','اتجاه 4 ساعات':d['4H']?TR(d['4H'].trend):'غير معروف','اتجاه الساعة':TR(d['1H'].trend),'اتجاه الربع ساعة':TR(d['15m'].trend),'مقاومة الساعة':f(d['1H'].R.lo)+' - '+f(d['1H'].R.hi),'دعم الساعة':f(d['1H'].S.lo)+' - '+f(d['1H'].S.hi),'مقاومة الربع ساعة':f(d['15m'].R.hi),'دعم الربع ساعة':f(d['15m'].S.lo),'أخبار قوية خلال 4 ساعات':soon().map(e=>e.n+' '+new Date(e.t).toTimeString().slice(0,5)).join('، ')||'ماكو'}; }
const TALK=()=>Object.keys(VOICE_LINES).filter(k=>/^(hello|howru|thanks|bye|who|yes|no|notget|why_|wait|buy_how|sell_how|noguar|when|risk|lot|sl|loss|win|over|calm|d_|news_)/.test(k)&&k!=='news_soon');
async function ask(q){ const v=V; stop(); if(!readAll()) return noData(); head(); const run=v.run, L=steps(), by={}; L.forEach(s=>by[s.id]=s); state('play'); put(q.text||'فهمت، لحظة أفكر…',q.text?'لحظة أفكر…':''); const said=say(v,run,['look']);
  const cat={}; L.forEach(s=>{ if(!/^i_|^end$/.test(s.id)) cat[s.id]=VOICE_LINES[s.id][0]+(s.pr?' ['+s.pr.concat(s.to2||[]).map(x=>X.fp(v.a,x)).join(' ثم ')+']':''); }); TALK().forEach(k=>{ if((k==='news_no'&&soon().length)||(k.startsWith('why_')&&k!=='why_'+(v.d['1H'].trend>0?'up':v.d['1H'].trend<0?'dn':'mix'))) return; cat[k]=VOICE_LINES[k][0]; });
  let r=null; try{ const u=await Promise.race([X.feed('/voice'),wait(7000).then(()=>null)]); if(u&&v.run===run){ const c=new AbortController(), t=setTimeout(()=>c.abort(),18000), a=await fetch(u,{method:'POST',signal:c.signal,headers:{'content-type':'application/json'},body:JSON.stringify({audio:q.audio,text:q.text,facts:facts(L),cat,assets:Object.keys(X.ASSETS),asset:v.a,hist:v.hist.slice(-3)})}); clearTimeout(t); r=await a.json().catch(()=>null); if(r&&r.error&&!r.heard) r={bad:r.error}; } }catch(e){}
  if(v.run!==run) return; const heard=(q.text||(r&&r.heard)||'').trim(); if(!await said) return; if(!heard) return state('idle'), r&&r.bad==='limit'?put('خلصت أسئلة اليوم','ترجع باچر. زر التحليل الكامل يشتغل عادي.'):r&&r.bad==='silent'?tell([{id:'notget',d:[]}]):put('ما گدرت أوصل للسيرفر','اكتب سؤالك أو اضغط تحليل كامل.');
  let ids=r&&Array.isArray(r.say)?r.say.filter(i=>cat[i]):[], text=r&&r.text||'', asset=r&&r.asset, all=r&&r.full; if(!r||r.bad||(!ids.length&&!text&&!all&&!asset)){ const g=local(heard); asset=assetOf(heard); if(g==='full'||asset&&!g) all=true; else if(g){ ids=g.flatMap(x=>x.endsWith('*')?Object.keys(by).filter(i=>i.startsWith(x.slice(0,2))&&/_(up|dn|mix|no)3?$/.test(i)&&!/bos|ch_|mom/.test(i)):cat[x]?[x]:[]).slice(0,4); } if(!all&&!ids.length) ids=['notget']; }
  if(asset&&X.ASSETS[asset]&&asset!==v.a){ v.a=asset; readAll(); v.it=[]; v.cur=null; v.el.querySelectorAll('[data-as]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.as===asset)); head(); if(!v.d['1H']||!v.d['15m']) return state('idle'),noData(); const L2=steps(); Object.keys(by).forEach(k=>delete by[k]); L2.forEach(s=>by[s.id]=s); if(!all){ const want=ids.map(i=>i.replace(/_(up|dn|mix|no)3?$/,'')); const said=ids.filter(i=>!L2.some(s=>s.id===i)&&TALK().includes(i)&&!i.startsWith('why_')); ids=[...L2.filter(s=>want.some(w=>s.id===w||s.id.startsWith(w+'_')||(w.startsWith('v_')&&s.id.startsWith('v_')))).map(s=>s.id),...said].slice(0,4); if(!ids.length) all=true; } }
  v.hist.push({q:heard,a:ids.map(i=>VOICE_LINES[i][0]).join(' ')||text||'تحليل كامل'}); if(all){ v.cur=null; return tell(steps().filter(s=>s.id!=='mom_no')); }
  if(ids.length){ const T=ids.map(i=>by[i]||{id:i,d:[]}); return tell(T); }
  // an answer with no recorded sentence: shown, and read by a woman's Arabic voice when the phone has one
  put(heard,''); const q2=document.createElement('div'); q2.className='va-l'; q2.innerHTML=`<p>${esc(text)}</p>`; $('vaS').replaceChildren(q2); const vo=window.speechSynthesis&&speechSynthesis.getVoices().find(x=>/^ar/i.test(x.lang)&&/laila|layla|salma|zariyah|hoda|amina|mariam|female|noura/i.test(x.name)); if(vo&&!v.mute){ const m=new SpeechSynthesisUtterance(text); m.voice=vo; m.lang=vo.lang; speechSynthesis.speak(m); } else if(!await say(v,run,[r&&r.calm?'calm':'written'])) return; state('done'); }
document.addEventListener('visibilitychange',()=>{ if(!V) return; if(document.hidden){ if(V.mic){ micOff(V); state('idle'); } else if(V.st==='play') state('pause'); } else V.dirty=true; });

/* ---------- drawing ---------- */
let C={}, Ck=''; const cols=()=>{ const k=[R.dataset.acc,R.className,R.getAttribute('style')].join('|'); if(Ck===k) return; Ck=k; const g=getComputedStyle(R), c=(n,d)=>g.getPropertyValue(n).trim()||d; C={bg:c('--n1','#160c12'),pill:c('--n3','#2b1922'),ln:c('--nl','rgba(255,205,225,.09)'),tx:c('--nm','#b99da9'),w:c('--nt','#fdf1f5'),up:c('--nup','#6fe0b2'),dn:c('--ndn','#ff8a7e'),a1:c('--a1','#ffd3e4'),or:c('--a2','#f28ab8'),a3:c('--a3','#7a2348'),rgb:c('--argb','242,138,184'),ink:c('--nink','#2a0716'),bk:c('--n0','#0b0508')}; };
const FN='"IBM Plex Sans","IBM Plex Sans Arabic"';
const fit=cv=>{ const z=Math.min(2,devicePixelRatio||1), w=cv.clientWidth, h=cv.clientHeight; if(cv.width!==Math.round(w*z)||cv.height!==Math.round(h*z)){ cv.width=Math.round(w*z); cv.height=Math.round(h*z); } const x=cv._x||(cv._x=cv.getContext('2d')); x.setTransform(z,0,0,z,0,0); return [x,w,h]; };
const MW=new Map(), tw=(x,s,f)=>{ const k=f+s; let w=MW.get(k); if(w==null){ if(MW.size>600) MW.clear(); x.font=f; MW.set(k,w=x.measureText(s).width); } return w; };
function move(to,ms){ const v=V, L=Array.isArray(to)?to:[to]; v.mv={L,t:performance.now(),ms:cl(L.length*430,650,Math.max(700,ms*.8)),from:v.cur}; }
function loop(){ const v=V; if(!v) return; v.raf=requestAnimationFrame(loop); if(document.hidden) return; const n=performance.now(), q=calm(), rest=v.st==='idle'||v.st==='done', busy=n-v.tfAt<1300||v.camOn; if(n-(v.pn||0)<(q?160:31)) return; if(n-(v.hn||0)>3000){ v.hn=n; head(); v.dirty=true; } if(rest&&!v.dirty&&!busy) return; v.pn=n; v.dirty=false; cols(); wave(n,q); chart(n,q); }
function wave(n,q){ const v=V, [x,w,h]=fit($('vaW')); x.clearRect(0,0,w,h); let lv=.05; const T=v.talk; if(T&&v.st==='play'){ let p=T.pos, i=0; while(i<T.len.length-1&&p>=T.len[i]) p-=T.len[i++]; const e=T.env[i]||'', f=p*20, j=Math.floor(f), a=+e[j]||0, b=+e[j+1]||0; lv=Math.max(.07,(a+(b-a)*(f-j))/9); } else if(v.st==='hear') lv=.1+v.lvl*.9; else if(v.st==='play') lv=.14; v.sm=(v.sm||.05)+(lv-(v.sm||.05))*(q?1:.35); const s=v.sm, t=q?0:n/1000, P=34;
  const g=x.createLinearGradient(0,0,w,0); g.addColorStop(0,`rgba(${C.rgb},0)`); g.addColorStop(.2,C.or); g.addColorStop(.6,C.a1); g.addColorStop(.85,C.w); g.addColorStop(1,`rgba(${C.rgb},0)`); x.globalCompositeOperation='lighter'; x.strokeStyle=g; x.lineJoin='round';
  for(let k=0;k<8;k++){ x.beginPath(); for(let i=0;i<=P;i++){ const u=i/P, hump=.55*Math.exp(-Math.pow((u-.3-.05*Math.sin(t*.9))/.13,2))+Math.exp(-Math.pow((u-.62+.05*Math.sin(t*.7))/.15,2)), y=h/2+Math.sin(u*(11+k*.8)+t*(3+k*.35)+k*.8)*hump*s*h*.46*(1-k*.09); i?x.lineTo(u*w,y):x.moveTo(u*w,y); } if(k<3){ x.globalAlpha=.1; x.lineWidth=9; x.stroke(); x.globalAlpha=.16; x.lineWidth=4; x.stroke(); } x.globalAlpha=.8-k*.06; x.lineWidth=1.3; x.stroke(); } x.globalAlpha=1; x.globalCompositeOperation='source-over'; }
const NICE=[1,2,2.5,5,10];
function chart(n,q){ const v=V, [x,W,H]=fit($('vaC')), d=v.d[v.tf], AX=52, BX=22, w=W-AX, B=H-BX, TP=52; x.clearRect(0,0,W,H); x.textBaseline='middle'; if(!d){ x.fillStyle=C.tx; x.font='500 14px '+FN; x.textAlign='center'; x.fillText('جارٍ تحميل الشموع…',W/2,H/2); if(n-(v.rt||0)>1000){ v.rt=n; v.d[v.tf]=look(v.tf); } v.dirty=true; return; }
  // the view glides to the part being explained
  const pad=8, want=v.camTo?[Math.max(0,v.camTo[0]),v.camTo[1]]:[d.from,d.N-1]; { const wide=Math.max(38,want[1]-want[0]+1); want[0]=Math.max(0,want[1]-wide+1); } let lo=1/0,hi=-1/0; for(let i=want[0];i<=want[1]&&i<d.N;i++){ lo=Math.min(lo,d.c[i].l); hi=Math.max(hi,d.c[i].h); } v.it.forEach(o=>{ if(o.t==='zone'&&o.hot){ if(o.hi-hi<d.at*5) hi=Math.max(hi,o.hi); if(lo-o.lo<d.at*5) lo=Math.min(lo,o.lo); } }); const gp=(hi-lo)*.09, to=[want[0],want[1]+pad,lo-gp,hi+gp]; if(!v.cam||q) v.cam=to; else { let far=0; v.cam=v.cam.map((c,i)=>{ const g=to[i]-c; far=Math.max(far,Math.abs(g)/((i>1?hi-lo:60)||1)); return c+g*.16; }); v.camOn=far>.002; if(!v.camOn) v.cam=to; }
  const [c0,c1,pl,ph]=v.cam, step=w/(c1-c0+1), X0=i=>(i-c0+.5)*step, Y=p=>TP+(ph-p)/(ph-pl)*(B-TP-6), P=y=>ph-(y-TP)/(B-TP-6)*(ph-pl), on=q?1:cl((n-v.tfAt)/900,0,1), f=p=>X.fp(v.a,p), fa=p=>p>=1e4?Math.round(p).toLocaleString('en-US'):f(p);
  const txt=(s,a,b,col,o={})=>{ const fo=`${o.b||600} ${o.z||12}px ${FN}`; if(o.bg){ const t=tw(x,s,fo)+(o.px||10), L=o.al==='left'?a-5:a-t/2; x.fillStyle=o.bg; x.beginPath(); x.roundRect(L,b-(o.h||18)/2,t,o.h||18,o.r==null?5:o.r); x.fill(); if(o.br){ x.strokeStyle=o.br; x.lineWidth=1.2; x.stroke(); } } x.font=fo; x.textAlign=o.al||'center'; x.fillStyle=col; x.fillText(s,a,b+.5); };
  { const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,`rgba(${C.rgb},.10)`); g.addColorStop(.5,`rgba(${C.rgb},0)`); x.fillStyle=g; x.fillRect(0,0,W,H); }
  // price and time grid
  const raw=(ph-pl)/6, mg=Math.pow(10,Math.floor(Math.log10(raw))), st=NICE.map(k=>k*mg).find(k=>k>=raw); x.lineWidth=1; for(let p=Math.ceil(pl/st)*st;p<ph;p+=st){ const y=Math.round(Y(p))+.5; if(y<TP||y>B-8) continue; x.strokeStyle=C.ln; x.beginPath(); x.moveTo(0,y); x.lineTo(w,y); x.stroke(); txt(fa(p),w+AX/2,y,C.tx,{z:10.5,b:500}); }
  const ms=MS[v.tf], tick=v.tf==='15m'?(c1-c0<50?3:6)*36e5:v.tf==='1H'?(c1-c0<50?12:24)*36e5:5*864e5, off=new Date().getTimezoneOffset()*6e4; let lx=-99; for(let i=Math.max(0,Math.ceil(c0));i<d.N&&i<=c1;i++){ const t=d.c[i].t-off; if(t%tick>=ms) continue; const a=X0(i); if(a<16||a>w-16||a-lx<44) continue; lx=a; x.strokeStyle=C.ln; x.beginPath(); x.moveTo(a,TP); x.lineTo(a,B); x.stroke(); const D=new Date(d.c[i].t); txt(D.getHours()<(ms/36e5||1)&&v.tf!=='15m'||D.getHours()===0?`${D.getDate()}/${D.getMonth()+1}`:String(D.getHours()).padStart(2,'0')+':00',a,B+11,C.tx,{z:10.5,b:500}); }
  x.save(); x.beginPath(); x.rect(0,0,w,B); x.clip(); const age=o=>q?1:cl((n-o.at)/650,0,1);
  v.it.forEach(o=>{ if(o.t!=='zone') return; const k=ease(age(o)); if(!k) return; const a=Math.max(0,X0(o.i)), y1=Y(o.hi), y2=Y(o.lo), z=o.k==='h'?C.dn:C.up; x.fillStyle=x.strokeStyle=z; x.globalAlpha=.17*k; x.fillRect(a,y1,(w-a)*k,Math.max(5,y2-y1)); x.globalAlpha=.85*k; x.lineWidth=1.2; const e=Math.round(o.k==='h'?y1:y2)+.5; x.beginPath(); x.moveTo(a,e); x.lineTo(a+(w-a)*k,e); x.stroke(); x.globalAlpha=1; });
  const S0=X.series(v.a,v.tf), form=S0&&S0.c&&S0.c[S0.c.length-1], K=form&&form.t>d.c[d.N-1].t?d.c.concat([form]):d.c, i0=Math.max(0,Math.floor(c0)), i1=Math.min(K.length-1,Math.ceil(c1)), cnt=i1-i0+1, bw=Math.max(1.6,step*.7), see=i=>i-i0<=on*(cnt+1);
  let mv=0; for(let i=i0;i<=i1;i++) mv=Math.max(mv,K[i].v||0); if(mv>1) for(const up of [true,false]){ x.fillStyle=up?C.up:C.dn; x.globalAlpha=.2; for(let i=i0;i<=i1;i++){ const b=K[i]; if((b.c>=b.o)!==up||!see(i)) continue; const h=(b.v||0)/mv*(B-TP)*.13; x.fillRect(X0(i)-bw/2,B-h,bw,h); } } x.globalAlpha=1;
  for(const up of [true,false]){ x.fillStyle=x.strokeStyle=up?C.up:C.dn; x.lineWidth=cl(step*.15,1,1.8); x.beginPath(); for(let i=i0;i<=i1;i++){ const b=K[i]; if((b.c>=b.o)!==up||!see(i)) continue; const a=X0(i); x.moveTo(a,Y(b.h)); x.lineTo(a,Y(b.l)); } x.stroke(); x.beginPath(); for(let i=i0;i<=i1;i++){ const b=K[i]; if((b.c>=b.o)!==up||!see(i)) continue; const y=Y(Math.max(b.o,b.c)), h=Math.max(1.6,Y(Math.min(b.o,b.c))-y); x.roundRect(X0(i)-bw/2,y,bw,h,Math.min(1.8,bw/3,h/2)); } x.fill(); }
  { const y=Math.round(Y(X.last(v.a)))+.5; x.setLineDash([2,4]); x.strokeStyle=C.or; x.lineWidth=1; x.beginPath(); x.moveTo(0,y); x.lineTo(w,y); x.stroke(); x.setLineDash([]); }
  // drawings: thin white lines with their name on the line; the one being explained is brighter and shows its handles
  const tags=[], tag=(s,a,y,o,dir)=>{ const fo=`600 12px ${FN}`, t=tw(x,s,fo)+4; a=cl(a,t/2+3,w-t/2-3); let y1=cl(y,TP+4,B-8); const free=z=>z>TP-4&&z<B-6&&!tags.some(g=>Math.abs(g[0]-a)<(g[2]+t)/2&&Math.abs(g[1]-z)<14); for(const k of [0,1,2,3,-4,-5,-6]) if(free(y1+k*5*dir)){ y1+=k*5*dir; break; } tags.push([a,y1,t]); txt(s,a,y1,/^(HH|HL)$/.test(s)?C.up:/^(LH|LL)$/.test(s)?C.dn:C.w,o.on?{bg:C.bg,h:14,r:2,px:8}:{}); }, dotAt=(a,y)=>{ x.fillStyle=C.bg; x.strokeStyle=C.or; x.lineWidth=1.8; x.beginPath(); x.arc(a,y,3.6,0,7); x.fill(); x.stroke(); };
  const go=v.it.some(o=>o.t==='go'); v.it.forEach(o=>{ const k=ease(age(o)); if(k<=0||o.t==='zone') return; x.save(); x.globalAlpha=k*(o.hot?1:.62); x.strokeStyle=C.w; x.lineWidth=o.hot?1.6:1.1; const line=(a,y,b,z)=>{ x.beginPath(); x.moveTo(a,y); x.lineTo(a+(b-a)*k,y+(z-y)*k); x.stroke(); };
    if(o.t==='zz'){ if(go) x.globalAlpha=.25; const z=q?99:(n-o.at)/140; x.lineWidth=1.1; x.beginPath(); o.s.forEach((s,i)=>{ const a=X0(s.i), y=Y(s.p); if(!i) return x.moveTo(a,y); const r=cl(z-i+1,0,1), p=o.s[i-1]; if(r>0) x.lineTo(X0(p.i)+(a-X0(p.i))*r,Y(p.p)+(y-Y(p.p))*r); }); x.stroke(); }
    else if(o.t==='pt'){ const a=X0(o.i), y=Y(o.p), up=o.k==='h'; if(o.hot) dotAt(a,y); if(o.n&&a>0) tag(o.n,a,y+(up?-13:13),o,up?-1:1); }
    else if(o.t==='br'){ const y=Y(o.p), a=X0(o.a), b=X0(o.b); x.strokeStyle=o.d>0?C.up:C.dn; line(a,y,b,y); if(o.hot){ dotAt(a,y); if(k>.9) dotAt(b,y); } if(k>.4) tag(o.n,(a+b)/2,b-a>70?y:y+(o.d>0?-12:12),{hot:o.hot,on:b-a>70},o.d>0?-1:1); }
    else if(o.t==='eq'||o.t==='liq'){ const y=Y(o.p), a=X0(o.t==='eq'?o.a:o.i); x.strokeStyle=C.a1; x.setLineDash([7,4]); line(a,y,w,y); x.setLineDash([]); if(o.hot) (o.t==='eq'?[o.a,o.b]:[o.i]).forEach(i=>dotAt(X0(i),y)); if(k>.4) tag(o.n,Math.max(a,0)+(w-Math.max(a,0))*.62,y,{hot:o.hot,on:1},o.k==='h'?-1:1); }
    else if(o.t==='half'){ const y=Y(o.p); x.setLineDash([6,5]); line(0,y,w,y); x.setLineDash([]); tag('50%',28,y,{hot:o.hot,on:1},-1); }
    else if(o.t==='swp'){ const y=Y(o.p), a=X0(o.a), b=X0(o.b), z=Y(o.x); line(a,y,b+step,y); x.strokeStyle=C.or; x.lineWidth=2; x.beginPath(); x.arc(b,z,9*k,0,7); x.stroke(); if(k>.4) tag('سحب سيولة',b,z+(o.d>0?-20:20),o,o.d>0?-1:1); }
    else if(o.t==='ring'){ if(!o.hot) return x.restore(); const r=q?9:9+4*Math.sin(n/260); x.strokeStyle=C.or; x.lineWidth=2; x.beginPath(); x.arc(X0(o.i),Y(o.p),r,0,7); x.stroke(); }
    else if(o.t==='mom'){ if(!o.hot) return x.restore(); let t=1/0,b=-1/0; for(let i=o.i;i<=o.j;i++){ t=Math.min(t,Y(d.c[i].h)); b=Math.max(b,Y(d.c[i].l)); } x.strokeStyle=C.or; x.setLineDash([4,4]); x.beginPath(); x.roundRect(X0(o.i)-step*.7,t-7,(o.j-o.i+1.4)*step,b-t+14,7); x.stroke(); x.setLineDash([]); }
    else if(o.t==='go'){ const a=X0(d.N-1), y1=Y(d.px), up=o.k==='h', yB=Y(o.p), yE=cl(yB+(up?-26:26),TP+4,B-10), b=w-step*4.2, c=w-step*1.3-6, z=q?1:cl((n-o.at)/1100,0,1), r=Math.min(1,z*1.6), r2=cl((z-.62)/.38,0,1); x.strokeStyle=x.fillStyle=up?C.up:C.dn; x.lineWidth=2.4; x.setLineDash([6,5]); x.beginPath(); x.moveTo(a,y1); x.lineTo(a+(b-a)*r,y1+(yB-y1)*r); if(r2) x.lineTo(b+(c-b)*r2,yB+(yE-yB)*r2); x.stroke(); x.setLineDash([]); if(z===1){ const g=Math.atan2(yE-yB,c-b); x.beginPath(); x.moveTo(c+6*Math.cos(g),yE+6*Math.sin(g)); [2.5,-2.5].forEach(e=>x.lineTo(c+10*Math.cos(g+e),yE+10*Math.sin(g+e))); x.fill(); } }
    x.restore(); });
  v.it.forEach(o=>{ if(o.t==='zone'&&age(o)>.4){ const y=(Y(o.hi)+Y(o.lo))/2; tag(o.n,Math.max(30,X0(o.i)+40),Math.abs(Y(o.lo)-Y(o.hi))>15?y:y+(o.k==='h'?-14:14),{hot:1},o.k==='h'?-1:1); } }); x.restore();
  { const p=X.last(v.a), y=cl(Y(p),TP,B-10); txt(fa(p),w+AX/2,y,C.ink,{bg:C.or,z:10.5,b:700,px:8,h:19,r:4}); }
  // the pointer with its cross, the price on the right and the time below
  let at=d.N-1; if(v.mv&&v.st!=='idle'){ const M=v.mv, Q=[M.from||[W*.75,B*.9],...M.L.map(p=>[cl(X0(p.i),4,w-4),cl(Y(p.p),TP,B-6)])], z=q?1:cl((n-M.t)/M.ms,0,1), u=(M.L.length>1?z:ease(z))*(Q.length-1), i=Math.min(Q.length-2,Math.floor(u)), r=u-i, m=r*r*(3-2*r), a=Q[i][0]+(Q[i+1][0]-Q[i][0])*m, b=Q[i][1]+(Q[i+1][1]-Q[i][1])*m; v.cur=[a,b]; at=cl(Math.round(a/step+c0-.5),0,d.N-1);
    if(v.st!=='done'){ x.globalAlpha=.42; x.strokeStyle=C.w; x.lineWidth=1; x.beginPath(); x.moveTo(Math.round(a)+.5,TP); x.lineTo(Math.round(a)+.5,B); x.moveTo(0,Math.round(b)+.5); x.lineTo(w,Math.round(b)+.5); x.stroke(); x.globalAlpha=1; txt(fa(P(b)),w+AX/2,b,C.w,{bg:C.pill,z:10.5,px:8,h:19,r:4}); const D=new Date(d.c[at].t); txt(`${D.getDate()}/${D.getMonth()+1} ${String(D.getHours()).padStart(2,'0')}:${String(D.getMinutes()).padStart(2,'0')}`,cl(a,40,w-40),B+11,C.w,{bg:C.pill,z:10.5,px:10,h:19,r:4});
      x.fillStyle=C.w; x.strokeStyle=C.bk; x.lineWidth=1.4; x.beginPath(); x.moveTo(a,b); x.lineTo(a+4.6,b+16); x.lineTo(a+8.2,b+9.6); x.lineTo(a+15,b+7.4); x.closePath(); x.fill(); x.stroke(); const s='المحللة', L=tw(x,s,`600 12px ${FN}`)+16, sx=a+16+L>w?a-L/2-4:a+16+L/2; txt(s,sx,b+25>B?b-18:b+24,C.or,{bg:C.bk,br:C.or,z:12,px:16,h:22,r:8}); } }
  // name and candle values, as on any trading chart
  const b=d.c[at], up=b.c>=b.o, A=X.ASSETS[v.a]; x.direction='ltr'; txt(String(A.sym).replace('/',''),12,15,C.w,{al:'left',z:13,b:700}); let px=12; [['O',b.o],['H',b.h],['L',b.l],['C',b.c]].forEach(([k,p])=>{ const s=k+' '+f(p), fo=`500 10.5px ${FN}`; txt(s,px,35,up?C.up:C.dn,{al:'left',z:10.5,b:500}); px+=tw(x,s,fo)+8; }); }

/* ways in */
const ic=(n,z)=>window.PI&&PI[n]?F(PI[n][1],z):'';
const card=`<a class="card link1 va-in" href="#voice"><i class="b-i">${ic('mic',22)}</i><span class="tx"><b>المحللة الصوتية</b><small>احچي وياها، وترسملك على الشارت</small></span><span class="va-e" aria-hidden="true">${'<i></i>'.repeat(5)}</span></a>`;
const hv=VIEWS.home; VIEWS.home=function(){ const h=hv.apply(this,arguments); return h.includes('class="qa"')?h.replace(/(<nav class="qa">[\s\S]*?<\/nav>)/,'$1'+card.replace(/\$/g,'$$$$')):h; };
});
})();

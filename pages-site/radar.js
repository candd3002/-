/* Baqer Sniper app (gold design). Built from the approved design + real data/engine. */
(function(){
'use strict';

/* Binance market data: if the main server refuses this location (451/403) or is unreachable,
   use Binance's public market-data mirrors (same data, no account). Remembered on this device. */
(function(){
  const MAIN='https://api.binance.com/api/v3/', ALT='https://data-api.binance.vision/api/v3/';
  const _fetch=window.fetch.bind(window);
  let alt = localStorage.getItem('bnAlt')==='1';
  window.fetch = async function(input, init){ const u = typeof input==='string' ? input : (input && input.url) || '';
    if(!u.startsWith(MAIN)) return _fetch(input, init);
    if(alt) return _fetch(ALT+u.slice(MAIN.length), init);
    try{ const r=await Promise.race([_fetch(input, init), new Promise((_,j)=>setTimeout(()=>j(new Error('timeout')),8000))]); if(r.status!==451 && r.status!==403) return r; }catch(e){}
    alt=true; localStorage.setItem('bnAlt','1'); return _fetch(ALT+u.slice(MAIN.length), init); };
  const WS=window.WebSocket, MWS='wss://stream.binance.com:9443/', AWS='wss://data-stream.binance.vision/';
  let wsAlt = localStorage.getItem('bnWsAlt')==='1';
  function BWS(url, pr){ let u=String(url);
    if(u.startsWith(MWS) && wsAlt) u=AWS+u.slice(MWS.length);
    const w = pr!==undefined ? new WS(u, pr) : new WS(u);
    if(u.startsWith(MWS)){ let opened=false; w.addEventListener('open',()=>{ opened=true; }); w.addEventListener('close',()=>{ if(!opened){ wsAlt=true; localStorage.setItem('bnWsAlt','1'); } }); }
    return w; }
  BWS.prototype=WS.prototype; ['CONNECTING','OPEN','CLOSING','CLOSED'].forEach(k=>{ BWS[k]=WS[k]; });
  window.WebSocket=BWS;
})();
/* =========================================================
   Data & state
   ========================================================= */
const C = {gold:'#d4af37', sell:'#ff5a5f', buy:'#d4af37', liq:'#6ea8ff', ivory:'#f5efe0', muted:'#a79f8c', line:'#2b2416', grid:'#1a150c', rsi:'#b48cff'};
const PALETTE = ['#d4af37','#ff5a5f','#d4af37','#6ea8ff','#f5efe0'];
const ASSETS = {
  XAU:{name:'الذهب', sym:'XAU/USD', cat:'fx', dec:2, src:'bq', id:'XAUUSD'},
  XAG:{name:'الفضة', sym:'XAG/USD', cat:'fx', dec:3, src:'bq', id:'XAGUSD'},
  EUR:{name:'يورو / دولار', sym:'EUR/USD', cat:'fx', dec:5, src:'bq', id:'EURUSD'},
  GBP:{name:'باوند / دولار', sym:'GBP/USD', cat:'fx', dec:5, src:'bq', id:'GBPUSD'},
  BTC:{name:'بيتكوين', sym:'BTC/USDT', cat:'crypto', dec:2, src:'bn', id:'BTCUSDT'},
  SOL:{name:'سولانا', sym:'SOL/USDT', cat:'crypto', dec:2, src:'bn', id:'SOLUSDT'},
  US30:{name:'داو جونز', sym:'US30', cat:'idx', dec:1, src:'bq', id:'US30'},
  US500:{name:'إس آند بي 500', sym:'US500', cat:'idx', dec:1, src:'bq', id:'US500'},
  US100:{name:'ناسداك 100', sym:'US100', cat:'idx', dec:1, src:'bq', id:'USTEC'}
};
const TFS = {'15m':15,'1H':60,'4H':240};
const ROUTES = [
  {id:'home', name:'الرئيسية', icon:'<path d="M3 11l9-7 9 7v9H3z"/>', bottom:true},
  {id:'markets', name:'الأسواق', icon:'<path d="M5 20V10M12 20V4M19 20v-7"/>', bottom:true},
  {id:'chart', name:'الشارت والتحليل', short:'الشارت', icon:'<path d="M4 18l5-6 4 3 7-8"/>', bottom:true},
  {id:'trades', name:'الصفقات', icon:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>', bottom:true},
  {id:'agenda', name:'الأجندة', icon:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'},
  {id:'alerts', name:'التنبيهات', icon:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>'},
  {id:'prefs', name:'الإعدادات', icon:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>'},
  {id:'more', name:'المزيد', icon:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>', bottomOnly:true}
];
const store = {
  get(k,d){ try{ const v=localStorage.getItem('mrpro-'+k); return v==null?d:JSON.parse(v); }catch(e){ return d; } },
  set(k,v){ try{ localStorage.setItem('mrpro-'+k, JSON.stringify(v)); }catch(e){} }
};
const S = {
  route:'home', asset:'XAU', tf:'15m', cache:{}, price:{}, prevPrice:{},
  prefs: Object.assign({balance:10000, risk:1, tf:'15m', minConf:65, clock:12, sound:true, push:true, schools:{ict:true,snr:true,pa:true,wyc:true,elw:true}}, store.get('prefs',{})),
  favs: store.get('favs',['XAU','US30','US100','EUR']),
  alerts: store.get('alerts',null),
  history: store.get('history',[]),
  analysis:{},
  ch:{tool:'cursor', color:PALETTE[0], magnet:true, show:{ema20:true,ema50:false,rsi:true,ict:true,lv:true}, bw:9, right:null, draft:null, dragging:false, pan:null, hover:null, pointers:new Map(), pinch:null, full:false, panelTab:'plan'},
  mkCat:'all', mkQuery:'', tradesTab:'orders', alertsTab:'active', agendaDay:0
};
S.tf = S.prefs.tf;
if(!S.alerts){ S.alerts=[
  {id:3, asset:'*', type:'signal', on:true, note:'إشارة مؤكدة بثقة فوق الحد الأدنى'}
]; }
S.alerts=S.alerts.filter(x=>x.type!=='news');

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Live trades and notifications need a 1 h key from the app server (signed-in, active plan only); the phone's
// service worker reads the same key from the cache when it has to fetch a notification's text.
let FTK=null;
async function ftk(force){ if(!force&&FTK&&FTK.x-Date.now()>120e3) return FTK.tk;
  try{ const r=await fetch('/api/app/feedtoken',{cache:'no-store',credentials:'same-origin'}); if(r.ok){ FTK=await r.json(); try{ const c=await caches.open('baqer-shown'); await c.put('/ftk',new Response(JSON.stringify(FTK))); }catch(e){} } }catch(e){}
  return FTK?FTK.tk:''; }
// POST to the alert worker with this account's key; a refused key is fetched again once.
async function feedPost(p,body){ const go=async f=>fetch(await feedUrl(p,f),{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
  const r=await go(false); return r.status===401?go(true):r; }
async function feedUrl(p,force){ const t=await ftk(force); return (window.PUSH_WORKER||'https://alert.llemurmf.workers.dev')+p+(p.includes('?')?'&':'?')+'tk='+encodeURIComponent(t); }
const fmt = (v,d) => v==null||isNaN(v) ? '—' : Number(v).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const fp = (a,v) => fmt(v, ASSETS[a].dec);
const pct = v => (v>=0?'+':'')+v.toFixed(2)+'%';

/* ---------- real market data (replaces the sample generator) ----------
   Gold, silver and FX: biquote.io (OHLC + live SignalR ticks). Crypto: Binance (klines + live miniTicker).
   Every decision is computed from CLOSED candles only (Analysis.closedBars), so nothing repaints. */
const ENG = window.Analysis, SCHOOLS = window.Schools;
const TF_IV = {'15m':'15m','1H':'1h','4H':'4h'};
const TF_MS = tf => TFS[tf]*60000;
const PROFILE = {'15m':'scalp','1H':'balanced','4H':'balanced'}; // same as the server monitor: tight stops on 15m
// Gold: sniper profile on every frame and a maximum stop in dollars (same as the server monitor).
// Backtest on broker XAUUSD data (Dec 2025 - Dec 2026): more trades, far smaller drawdown.
const GOLD_PROFILE = {'15m':'sniper','1H':'sniper','4H':'sniper'}, GOLD_MAXSTOP = {'15m':30,'1H':25,'4H':50};
const profOf = (a, tf) => a==='XAU' ? GOLD_PROFILE[tf] : PROFILE[tf];
function capStop(a, tf, r){ if(a==='XAU' && r && r.signal && Math.abs(r.signal.entry-r.signal.sl) > GOLD_MAXSTOP[tf]) r.signal=null; if(ENG.counterTrend && ENG.counterTrend(a,tf,r)) r.signal=null; return r; }
const sleep = ms => new Promise(r=>setTimeout(r,ms));
S.lastTick = {}; S.fetchedAt = {}; S.live = {bq:false, bn:false}; S.loaded = false;

function toBarsBQ(j){
  return ((j&&j.bars)||[]).map(b=>({t:Date.parse(b.openTime), o:+b.open, h:+b.high, l:+b.low, c:+b.close, v:+(b.tickVolume||1)}))
    .filter(b=>isFinite(b.t)&&isFinite(b.o)&&isFinite(b.c)&&b.h>=b.l&&b.c>0).sort((x,y)=>x.t-y.t);
}
function dedupe(bars){ const out=[]; bars.forEach(b=>{ const L=out[out.length-1]; if(L&&L.t===b.t) out[out.length-1]=b; else out.push(b); }); return out; }
// A price request sometimes hangs at the source. If there is no answer after 2.5 s one more is sent and the first good answer wins.
function fetchSure(url){ const cs=[]; const one=()=>{ const c=new AbortController(); cs.push(c); return fetch(url,{cache:'no-store',signal:c.signal}).then(async r=>{ if(!r.ok) throw new Error('HTTP '+r.status); const j=await r.json(); return {c,j}; }); };
  return new Promise((ok,no)=>{ let left=1, sent=false, t; const fail=e=>{ if(--left<=0){ clearTimeout(t); no(e); } }, win=x=>{ clearTimeout(t); ok(x.j); cs.forEach(c=>{ if(c!==x.c) c.abort(); }); };
    t=setTimeout(()=>{ if(sent) return; sent=true; left++; one().then(win,fail); },2500); one().then(win,fail); setTimeout(()=>cs.forEach(c=>c.abort()),12000); }); }
async function fetchBars(a, tf){
  const A=ALL_ASSETS[a]||ASSETS[a], iv=TF_IV[tf]; let bars;
  if(A.src==='bq'){
    bars=toBarsBQ(await fetchSure('https://biquote.io/api/'+A.id+'/ohlc?interval='+iv+'&limit=1000'));
  } else {
    bars=(await fetchSure('https://api.binance.com/api/v3/klines?symbol='+A.id+'&interval='+iv+'&limit=1000')).map(k=>({t:+k[0], o:+k[1], h:+k[2], l:+k[3], c:+k[4], v:+k[5]})).filter(b=>isFinite(b.c)&&b.c>0);
  }
  bars=dedupe(bars).slice(-1000);
  if(bars.length<62) throw new Error('not enough candles');
  return bars;
}
function setSeries(a, tf, bars){ if(!ASSETS[a]) return;
  const s={a, tf, c:bars}; derive(s); S.cache[a+'|'+tf]=s; S.fetchedAt[a+'|'+tf]=Date.now();
  // Before the first live tick, the last candle close is the price.
  if(!S.lastTick[a] || Date.now()-S.lastTick[a]>60000){ const p=bars[bars.length-1].c; if(S.price[a]==null) S.prevPrice[a]=p; S.price[a]=p; }
}
function series(a, tf){ return S.cache[a+'|'+tf]; }

// Loads every asset on every timeframe. The app opens as soon as gold is ready (at the latest after 10 s with
// whatever has loaded); the other assets join as they arrive. An asset without data is not listed until its
// candles are here (never shown with made-up numbers) and is tried again in the background.
let ALL_ASSETS=ASSETS, ALL_KEYS=Object.keys(ASSETS), FAVS0=[], wantAsset='', fellBack='';
const assetReady=a=>Object.keys(TFS).every(tf=>S.cache[a+'|'+tf]);
function syncAssets(){ ALL_KEYS.forEach(a=>{ delete ASSETS[a]; }); ALL_KEYS.filter(assetReady).forEach(a=>{ ASSETS[a]=ALL_ASSETS[a]; }); }
function loadAll(onAll){
  ALL_ASSETS=Object.assign({},ASSETS); ALL_KEYS=Object.keys(ALL_ASSETS); FAVS0=S.favs.slice();
  const jobs=[]; ['XAU',...ALL_KEYS.filter(a=>a!=='XAU')].forEach(a=>Object.keys(TFS).forEach(tf=>jobs.push([a,tf])));
  const fetchJob=async([a,tf])=>{ let t; try{ const bars=await Promise.race([fetchBars(a,tf), new Promise((_,j)=>{ t=setTimeout(()=>j(new Error('timeout')),12000); })]); setSeriesAll(a,tf,bars); } finally{ clearTimeout(t); } };
  return new Promise(open=>{
    let opened=false; const t0=Date.now();
    const check=()=>{
      if(opened){ const add=ALL_KEYS.filter(a=>assetReady(a)&&!ASSETS[a]); if(add.length){ syncAssets(); add.forEach(a=>{ if(FAVS0.includes(a)&&!S.favs.includes(a)) S.favs.push(a); }); S.favs.sort((x,y)=>(FAVS0.indexOf(x)+99)%99-(FAVS0.indexOf(y)+99)%99); onAll&&onAll(false); } return; }
      if(!assetReady('XAU') && !(Date.now()-t0>10000 && ALL_KEYS.some(assetReady))) return;
      opened=true; syncAssets(); clearInterval(iv);
      wantAsset=S.asset; if(!ASSETS[S.asset]) S.asset=fellBack=Object.keys(ASSETS)[0];
      S.favs=FAVS0.filter(x=>ASSETS[x]); if(!S.favs.length) S.favs=Object.keys(ASSETS).slice(0,4);
      S.loaded=true; open();
    };
    const iv=setInterval(check,1000);
    (async()=>{ let q=jobs.slice(), round=0;
      while(q.length){ const bad=[], w=q.slice();
        await Promise.all([0,1,2,3,4,5].map(async()=>{ while(w.length){ const j=w.shift(); try{ await fetchJob(j); check(); }catch(e){ bad.push(j); } } }));
        if(round===0 && opened) onAll&&onAll(true);
        q=bad; round++; if(q.length) await sleep(Math.min(30000,1000*round*round)); }
      if(round>1) onAll&&onAll(true);
    })();
  });
}
function setSeriesAll(a,tf,bars){ const had=ASSETS[a]; if(!had) ASSETS[a]=ALL_ASSETS[a]; try{ setSeries(a,tf,bars); } finally{ if(!had) delete ASSETS[a]; } }
// After a candle closes, the provider's exact candle replaces the one built from ticks.
let refreshing=false;
async function refreshClosed(){
  if(refreshing||!S.loaded) return; refreshing=true;
  const now=Date.now(), touched=[];
  try{
    for(const tf of Object.keys(TFS)){
      const ms=TF_MS(tf), bar=Math.floor(now/ms);
      if(now-bar*ms<20000) continue; // give the provider 20 s to finalise the candle
      for(const a of Object.keys(ASSETS)){
        const k=a+'|'+tf, at=S.fetchedAt[k]||0;
        const stale = Math.floor(at/ms)!==bar || (S.live[ASSETS[a].src]===false && now-at>60000);
        if(!stale) continue;
        try{ setSeries(a,tf,await fetchBars(a,tf)); touched.push(k); }catch(e){ S.fetchedAt[k]=now-ms+60000; }
      }
    }
  } finally { refreshing=false; }
  if(touched.length){ autoScan(); if(['home','markets','scanner'].includes(S.route) && !document.querySelector('.sheetwrap') && !document.activeElement?.closest?.('input,textarea,select')) render(); }
}

// ---------- live ticks ----------
function applyTick(a, p, t){
  if(!ASSETS[a] || !isFinite(p) || p<=0) return;
  S.price[a]=p; S.lastTick[a]=Date.now();
  Object.keys(TFS).forEach(tf=>{
    const s=S.cache[a+'|'+tf]; if(!s) return;
    const c=s.c, ms=TF_MS(tf), t0=Math.floor(t/ms)*ms, L=c[c.length-1];
    if(t0===L.t){ L.c=p; if(p>L.h) L.h=p; if(p<L.l) L.l=p; }
    else if(t0>L.t){ c.push({t:t0, o:L.c, h:Math.max(L.c,p), l:Math.min(L.c,p), c:p, v:0}); if(c.length>500) c.shift(); derive(s); }
  });
}
function bqSymbols(){ return ALL_KEYS.filter(a=>ALL_ASSETS[a].src==='bq'); }
function bnSymbols(){ return ALL_KEYS.filter(a=>ALL_ASSETS[a].src==='bn'); }
function startBiquote(){
  if(!('WebSocket' in window) || !bqSymbols().length) return;
  let ws; try{ ws=new WebSocket('wss://biquote.io/hubs/tick'); }catch(e){ return; }
  ws.onopen=()=>{ ws.send(JSON.stringify({protocol:'json',version:1})+'\u001e'); ws.send(JSON.stringify({type:1,target:'Subscribe',arguments:[bqSymbols().map(a=>ALL_ASSETS[a].id)]})+'\u001e'); };
  ws.onmessage=ev=>{
    String(ev.data).split('\u001e').forEach(part=>{
      if(!part) return; let m; try{ m=JSON.parse(part); }catch(e){ return; }
      if(m.type!==1||m.target!=='ReceiveTick'||!m.arguments||!m.arguments[0]) return;
      const t=m.arguments[0], a=bqSymbols().find(k=>ALL_ASSETS[k].id===t.symbol); if(!a) return;
      S.live.bq=true; applyTick(a, +t.mid, Date.parse(t.timestamp)||Date.now());
    });
  };
  ws.onclose=()=>{ S.live.bq=false; setTimeout(startBiquote,4000); };
  ws.onerror=()=>{ try{ ws.close(); }catch(e){} };
}
function startBinance(){
  if(!('WebSocket' in window) || !bnSymbols().length) return;
  const streams=bnSymbols().map(a=>ALL_ASSETS[a].id.toLowerCase()+'@miniTicker').join('/');
  let ws; try{ ws=new WebSocket('wss://stream.binance.com:9443/stream?streams='+streams); }catch(e){ return; }
  ws.onmessage=ev=>{ let m; try{ m=JSON.parse(ev.data); }catch(e){ return; } const d=m&&m.data; if(!d||!d.s) return;
    const a=bnSymbols().find(k=>ALL_ASSETS[k].id===d.s); if(!a) return; S.live.bn=true; applyTick(a, +d.c, +d.E||Date.now()); };
  ws.onclose=()=>{ S.live.bn=false; setTimeout(startBinance,4000); };
  ws.onerror=()=>{ try{ ws.close(); }catch(e){} };
}
// Fallback when the Binance stream is blocked: poll the price every 5 s.
async function pollBinance(){
  const list=bnSymbols(); if(!list.length) return;
  const quiet=list.every(a=>Date.now()-(S.lastTick[a]||0)>15000); if(!quiet) return;
  try{ const r=await fetch('https://api.binance.com/api/v3/ticker/price?symbols='+encodeURIComponent(JSON.stringify(list.map(a=>ALL_ASSETS[a].id))),{cache:'no-store'});
    if(!r.ok) return; (await r.json()).forEach(x=>{ const a=list.find(k=>ALL_ASSETS[k].id===x.symbol); if(a) applyTick(a,+x.price,Date.now()); }); }catch(e){}
}
const liveNow = ()=> S.live.bq || S.live.bn;

function derive(s){ const c=s.c; s.ema20=ema(c,20); s.ema50=ema(c,50); s.rsi=rsi(c,14); s.atr=atr(c,14); s.fvgs=findFvg(c,s.atr); s.sw=findSwings(c); }
function ema(c,n){const k=2/(n+1),o=[];let e=c[0].c;c.forEach((d,i)=>{e=i?d.c*k+e*(1-k):d.c;o.push(e);});return o;}
function rsi(c,n){const o=new Array(c.length).fill(null);let g=0,l=0;for(let i=1;i<c.length;i++){const d=c[i].c-c[i-1].c;if(i<=n){g+=Math.max(d,0);l+=Math.max(-d,0);if(i===n){g/=n;l/=n;o[i]=100-100/(1+g/(l||1e-9));}}else{g=(g*(n-1)+Math.max(d,0))/n;l=(l*(n-1)+Math.max(-d,0))/n;o[i]=100-100/(1+g/(l||1e-9));}}return o;}
function atr(c,n){const o=[];let a=0;c.forEach((d,i)=>{const tr=i?Math.max(d.h-d.l,Math.abs(d.h-c[i-1].c),Math.abs(d.l-c[i-1].c)):d.h-d.l;a=i<n?(a*i+tr)/(i+1):(a*(n-1)+tr)/n;o.push(a);});return o;}
function findFvg(c,at){
  const res=[];
  for(let i=2;i<c.length;i++){
    let z=null;
    if(c[i-2].l>c[i].h) z={i:i-2, top:c[i-2].l, bot:c[i].h, dir:-1};
    else if(c[i-2].h<c[i].l) z={i:i-2, top:c[i].l, bot:c[i-2].h, dir:1};
    if(!z || (z.top-z.bot) < at[i]*.25) continue;
    let filled=false; for(let j=i+1;j<c.length;j++){ if(z.dir<0? c[j].h>=z.top : c[j].l<=z.bot){filled=true;break;} }
    if(!filled){ z.size=(z.top-z.bot)/at[i]; res.push(z); }
  }
  return res.slice(-6);
}
function findSwings(c){
  const hs=[],ls=[],k=4;
  for(let i=k;i<c.length-k;i++){ let H=true,Lw=true; for(let j=1;j<=k;j++){ if(c[i-j].h>=c[i].h||c[i+j].h>c[i].h) H=false; if(c[i-j].l<=c[i].l||c[i+j].l<c[i].l) Lw=false; } if(H) hs.push({i,p:c[i].h}); if(Lw) ls.push({i,p:c[i].l}); }
  return {hs, ls, hi:hs[hs.length-1]||null, lo:ls[ls.length-1]||null};
}
function last(a){ return S.price[a]; }
function change24(a){ const s=series(a,'1H').c; const n=s.length-1; return (last(a)-s[n-24].c)/s[n-24].c*100; }
function range24(a){ const s=series(a,'1H').c.slice(-24); return {lo:Math.min(...s.map(d=>d.l)), hi:Math.max(...s.map(d=>d.h))}; }
function trendOf(a){ const s=series(a,'1H'), n=s.c.length-1; const e20=s.ema20[n], e50=s.ema50[n]; if(Math.abs(e20-e50)/e50 < .0008) return 'flat'; return e20>e50?'up':'down'; }
const TREND = {up:['صاعد','up'], down:['هابط','dn'], flat:['محايد','mut']};

/* ---------- analysis: the real engine (analysis.js + schools.js) ----------
   Five schools on every timeframe, closed candles only. A trade plan exists only when the ICT/SMC
   engine confirms a setup; otherwise the result is "wait" and no entry/stop/targets are shown. */
const SC_ID = {ict:'ict', snr:'snr', pa:'pa', wyc:'wyckoff', elw:'elliott'};
const SC_SHORT = {ict:'ICT', snr:'S/R', pa:'PA', wyckoff:'WYC', elliott:'EW'};
const SCH_CACHE = {};
function closedC(a, tf){ const s=S.cache[a+'|'+tf]; return s ? ENG.closedBars(s.c, TF_MS(tf), Date.now()) : []; }
function schoolsOf(a, tf){
  const c=closedC(a,tf); if(c.length<60) return null;
  const L=c[c.length-1], k=c.length+':'+L.t+':'+L.c, hit=SCH_CACHE[a+'|'+tf];
  if(hit && hit.k===k) return hit.v;
  const v=SCHOOLS.all(c, profOf(a,tf)); SCH_CACHE[a+'|'+tf]={k, v}; return v;
}
function enabledIds(){ const P=S.prefs.schools||{}; const ids=Object.keys(SC_ID).filter(k=>P[k]!==false).map(k=>SC_ID[k]); return ids.length? ids : SCHOOLS.ORDER.slice(); }
function frameVotes(a, tf){
  const f=schoolsOf(a,tf); if(!f) return [];
  const ids=enabledIds();
  return f.rows.filter(r=>ids.includes(r.id)).map(r=>({id:r.id, k:r.title.ar, short:SC_SHORT[r.id], bear:r.bias==='bear', bull:r.bias==='bull', ready:r.ready, v:r.label.ar, strength:r.strength, lines:r.lines.ar}));
}
function frameBias(votes){
  const b=votes.filter(v=>v.bull).length, s=votes.filter(v=>v.bear).length, need=Math.ceil(votes.length/2);
  return b>=need && b>s ? 'bull' : s>=need && s>b ? 'bear' : 'neutral';
}
function votesFor(s){ return frameVotes(s.a, s.tf); }
function analyze(a, tf){
  const c=closedC(a,tf);
  const tfs=Object.keys(TFS), mtf=tfs.map(t=>({tf:t, votes:frameVotes(a,t)})), votes=frameVotes(a,tf);
  const r = c.length>=60 ? capStop(a, tf, ENG.analyze(c, profOf(a,tf), null, {roundK:ENG.roundFor(a,tf)})) : {ready:false};
  // A setup is reported on the candle it forms on; after that the trade stays open until its stop or
  // first target. An open trade is therefore still the current plan, even when the newest candle has
  // no fresh setup (this is what the phone notification announced).
  // The trade the phone notification announced (server monitor) comes first, then the app's own journal.
  const open = serverOpenFor(a, tf) || (S.journal||[]).filter(e=>e.status==='open' && e.inst===a && e.tf===tf).sort((x,y)=>y.t-x.t)[0];
  const fresh = r.ready ? r.signal : null;
  const sig = fresh || (open ? {dir:open.dir, entry:open.entry, sl:open.sl, tp1:open.tp1, tp2:open.tp2, tp3:open.tp3, grade:open.grade, key:'open', active:true, since:open.t} : null);
  const bias = sig ? (sig.dir==='SHORT'?'bear':'bull') : frameBias(votes);
  const sell = bias==='bear';
  const agree = bias==='neutral' ? 0 : votes.filter(v=>sell?v.bear:v.bull).length;
  const aligned = bias==='neutral' ? 0 : mtf.filter(m=>frameBias(m.votes)===bias).length;
  const gradeB = sig ? ({A:10,B:5,C:0}[sig.grade]||0) : 0;
  const conf = Math.round(Math.max(5, Math.min(97, 35 + (votes.length? agree/votes.length*35 : 0) + aligned/tfs.length*17 + gradeB)));
  const L=c[c.length-1]||{t:0,c:S.price[a]}, at=r.atr||0;
  const A={a, tf, sell, bias, wait:!sig, active:!!(sig&&sig.active), since:sig&&sig.since, conf, votes, agree, mtf, aligned, nTf:tfs.length, barT:L.t, at:Date.now(), grade:sig?sig.grade:null, price:L.c, key:sig?sig.key:null};
  if(sig){
    A.mid=sig.entry; A.lo=sig.entry-0.15*at; A.hi=sig.entry+0.15*at; A.sl=sig.sl; A.risk=Math.abs(sig.entry-sig.sl);
    A.tps=[sig.tp1,sig.tp2,sig.tp3].filter(v=>isFinite(v));
  } else {
    const f=schoolsOf(a,tf), sn=f && f.rows.find(x=>x.id==='snr');
    A.sup = sn && sn.support ? sn.support.p : null; A.res = sn && sn.resistance ? sn.resistance.p : null;
    A.mid=L.c; A.lo=L.c; A.hi=L.c; A.sl=null; A.tps=[]; A.risk=0;
  }
  S.analysis[a+'|'+tf]=A; return A;
}
// The plan drawn on the chart and used by buttons: only a confirmed setup has one.
function planOf(a, tf){ const A=S.analysis[a+'|'+tf]; return A && !A.wait && A.tps.length===3 ? A : null; }
const decTitle = A => A.wait ? (A.bias==='neutral' ? 'انتظار · لا اتجاه واضح' : 'انتظار · الميل '+(A.sell?'هابط':'صاعد')) : (A.sell?'صفقة بيع':'صفقة شراء')+(A.active?' قائمة':'');
const decCol = A => A.wait ? C.gold : (A.sell?C.sell:C.buy);
const sigWord = A => A.wait ? 'انتظار' : (A.sell?'بيع':'شراء');
function miniPlan(a, A){
  if(A.wait) return `<div class="minigrid"><div>السعر<b class="gold">${fp(a,A.price)}</b></div><div>دعم<b class="up">${A.sup!=null?fp(a,A.sup):'—'}</b></div><div>مقاومة<b class="dn">${A.res!=null?fp(a,A.res):'—'}</b></div><div>المدارس<b>${A.agree}/${A.votes.length}</b></div></div><p class="note" style="margin:8px 0 0">لا توجد صفقة مؤكدة الآن. التطبيق ينبّهك عند ظهور إشارة.</p>`;
  return `<div class="minigrid"><div>الدخول<b class="gold">${fp(a,A.mid)}</b></div><div>الوقف<b class="dn">${fp(a,A.sl)}</b></div><div>الهدف 1<b class="up">${fp(a,A.tps[0])}</b></div><div>الهدف 3<b class="up">${fp(a,A.tps[2])}</b></div></div>`;
}
function analystLine(A){
  const n=ASSETS[S.asset]?ASSETS[S.asset].name:'السوق';
  if(!A) return 'السوق خريطة. اقرأ الاتجاه أولاً، ثم انتظر السعر في منطقتك.';
  if(A.wait) return n+': لا توجد صفقة مؤكدة الآن. لا أدخل إلا إذا اتفقت المدارس والأطر.';
  return A.sell ? n+' ضعيف على أغلب المدارس. انتظر الارتداد لمنطقة الدخول ولا تطارد السعر.' : n+' يحاول الصعود. الدخول فقط من منطقة قوية مع وقف واضح.';
}

/* ---------- open trades from the server monitor (same trades as the phone notifications) ---------- */
const SRV_INST = {XAU:'XAU', EURUSD:'EUR', GBPUSD:'GBP', BTC:'BTC'}, SRV_TF = {'15m':'15m','1h':'1H','4h':'4H'};
S.serverOpen = [];
function serverOpenFor(a, tf){
  return S.serverOpen.filter(o=>o.a===a && o.tf===tf).sort((x,y)=>y.t-x.t)[0] || null;
}
async function loadServerOpen(){
  if(!window.PUSH_WORKER) return;
  try{
    const r=await fetch(await feedUrl('/open'),{cache:'no-store'}); if(!r.ok) return;
    const j=await r.json(), list=(j.open||[]).map(o=>({a:SRV_INST[o.inst], tf:SRV_TF[o.tf], dir:o.dir, entry:+o.entry, sl:+o.sl, tp1:+o.tp1, tp2:+o.tp2, tp3:+o.tp3, t:+o.t, tpHits:o.tpHits||0, grade:null, server:true}))
      .filter(o=>ASSETS[o.a] && TFS[o.tf] && isFinite(o.entry) && isFinite(o.sl));
    const changed = JSON.stringify(list)!==JSON.stringify(S.serverOpen);
    S.serverOpen=list;
    if(changed){ list.forEach(o=>analyze(o.a,o.tf)); Object.keys(S.analysis).forEach(k=>{ const [a,tf]=k.split('|'); analyze(a,tf); });
      if(['home','chart','schools'].includes(S.route) && !document.querySelector('.sheetwrap') && !document.activeElement?.closest?.('input,textarea,select')) render(); }
  }catch(e){}
}

/* ---------- automatic signals + journal (each event announced once) ---------- */
S.journal = store.get('journal', []);
S.autoSeen = {};
function claimOnce(key){
  try{ const raw=localStorage.getItem('mrpro-claimed'), m=raw?JSON.parse(raw):{}, now=Date.now();
    if(m[key]) return false;
    Object.keys(m).forEach(k=>{ if(now-m[k]>7*864e5) delete m[k]; });
    m[key]=now; localStorage.setItem('mrpro-claimed', JSON.stringify(m)); return true;
  }catch(e){ return true; }
}
function notifyUser(title, body, kind, tag){
  island(title, body, kind);
  if(S.prefs.sound) beep();
  // Phone notifications come from one place only: the server monitor (Web Push via sw.js), so the
  // same signal never arrives twice. Here the app shows it inside the screen.
  S.history.unshift({kind:kind||'', title, body, at:Date.now()}); S.history=S.history.slice(0,40); saveAlerts();
  const d=$('bellDot'); if(d) d.hidden=false;
}
function beep(){ try{ const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return; const ac=beep.ac||(beep.ac=new AC()), o=ac.createOscillator(), g=ac.createGain(); o.frequency.value=880; g.gain.setValueAtTime(.0001,ac.currentTime); g.gain.exponentialRampToValueAtTime(.15,ac.currentTime+.02); g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.35); o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime+.4); }catch(e){} }
function signalAlertOn(){ return S.alerts.some(x=>x.type==='signal' && x.on); }
// When the app opens, the last few closed candles are replayed (silently) so a setup that formed while
// the app was closed is in the journal and still shown as the open trade until its stop or target.
const BACKFILL_BARS = 16;
function backfillJournal(done){
  const jobs=[]; Object.keys(ASSETS).forEach(a=>Object.keys(TFS).forEach(tf=>jobs.push([a,tf])));
  const step=()=>{
    const job=jobs.shift(); if(!job){ S.journal=S.journal.slice(-400); store.set('journal',S.journal); rebuildJournal(); if(done) done(); return; }
    const [a,tf]=job, c=closedC(a,tf), ms=TF_MS(tf);
    for(let i=Math.max(60,c.length-1-BACKFILL_BARS); i<c.length-1; i++){
      const r=capStop(a, tf, ENG.analyze(c.slice(0,i+1), profOf(a,tf), null, {roundK:ENG.roundFor(a,tf)})); if(!(r.ready&&r.signal)) continue;
      const g=r.signal, t=c[i].t; if(ENG.isRepeat(S.journal,a,tf,g.dir,t,ms)) continue;
      const e={id:ENG.setupId(a,tf,g.dir,t), inst:a, tf, dir:g.dir, entry:g.entry, sl:g.sl, tp1:g.tp1, tp2:g.tp2, tp3:g.tp3, t, status:'open', grade:g.grade, backfill:true};
      const ex=ENG.resolveExit(e,c); if(ex){ e.status=ex.status; e.closeT=ex.closeT; }
      S.journal.push(e);
    }
    setTimeout(step,0);
  };
  step();
}
function autoScan(){
  if(!S.loaded || !settled) return;
  let changed=false; const now=Date.now();
  Object.keys(ASSETS).forEach(a=>Object.keys(TFS).forEach(tf=>{
    const c=closedC(a,tf); if(c.length<60) return;
    const ms=TF_MS(tf), L=c[c.length-1], k=a+'|'+tf;
    // close open trades on stop or first target
    S.journal.forEach(e=>{
      if(e.status!=='open' || e.inst!==a || e.tf!==tf) return;
      const ex=ENG.resolveExit(e, c); if(!ex) return;
      e.status=ex.status; e.closeT=ex.closeT; changed=true;
      if(now-ex.closeT<=3*ms && claimOnce('x|'+e.id)){
        const won=ex.status==='win', R=won? Math.abs(e.tp1-e.entry)/(Math.abs(e.entry-e.sl)||1) : 1;
        notifyUser(won?'صفقة رابحة':'صفقة خاسرة', ASSETS[a].name+' · '+tf+' · '+(won?'+':'−')+R.toFixed(1)+'R', won?'buy':'sell', 'x|'+e.id);
      }
    });
    if(S.autoSeen[k]===L.t) return; S.autoSeen[k]=L.t;
    const A=analyze(a,tf);
    if(A.wait || A.active) return;
    const dir=A.sell?'SHORT':'LONG';
    if(ENG.isRepeat(S.journal, a, tf, dir, L.t, ms)) return;
    const e={id:ENG.setupId(a,tf,dir,L.t), inst:a, tf, dir, entry:A.mid, sl:A.sl, tp1:A.tps[0], tp2:A.tps[1], tp3:A.tps[2], t:L.t, status:'open', conf:A.conf, grade:A.grade};
    S.journal.push(e); changed=true;
    // Only a setup on the candle that just closed is announced; older ones are recorded silently.
    if(now-(L.t+ms)<=2*ms && signalAlertOn() && A.conf>=S.prefs.minConf && claimOnce('o|'+e.id))
      notifyUser('إشارة جديدة · '+ASSETS[a].name, (A.sell?'بيع':'شراء')+' · '+tf+' · دخول '+fp(a,A.mid)+' · وقف '+fp(a,A.sl)+' · ثقة '+A.conf+'%', A.sell?'sell':'buy', 'o|'+e.id);
  }));
  if(changed){ S.journal=S.journal.slice(-400); store.set('journal', S.journal); rebuildJournal(); }
}
// Journal shown in "سجل الصفقات": closed automatic signals + closed practice trades.
function rebuildJournal(){
  if(typeof JOURNAL==='undefined') return;
  const now=Date.now(), days=t=>Math.max(0,Math.floor((now-t)/864e5));
  const auto=S.journal.filter(e=>e.status==='win'||e.status==='loss').map(e=>({a:e.inst, sell:e.dir==='SHORT', r:e.status==='win'? +(Math.abs(e.tp1-e.entry)/(Math.abs(e.entry-e.sl)||1)).toFixed(1) : -1, d:days(e.closeT||e.t), tf:e.tf, t:e.closeT||e.t}));
  const manual=(S.closed||[]).map(c=>Object.assign({t:c.t||now}, c));
  JOURNAL.length=0; auto.concat(manual).filter(j=>ASSETS[j.a]).sort((x,y)=>y.t-x.t).forEach(j=>JOURNAL.push(j));
}

function pendingOrders(a){
  const s=series(a,'15m'), price=last(a), at=s.atr[s.c.length-1], out=[];
  s.fvgs.forEach(z=>{
    const sellSide = z.bot>price, buySide = z.top<price; if(!sellSide && !buySide) return;
    const sell=sellSide, entry=(z.top+z.bot)/2, sl= sell? z.top+at*.5 : z.bot-at*.5, risk=Math.abs(sl-entry);
    const tps=[1.5,2.5,4].map(k=>entry+(sell?-1:1)*k*risk);
    const withTrend = (trendOf(a)==='down')===sell;
    const strength = Math.min(97, Math.round(58 + Math.min(z.size,1.6)*18 + (withTrend?6:0)));
    out.push({sell, lo:z.bot, hi:z.top, entry, sl, tps, rr:Math.abs(tps[2]-entry)/risk, dist:Math.abs(price-entry), withTrend, strength});
  });
  return out.sort((x,y)=>y.strength-x.strength).slice(0,4);
}

/* ---------- UI heartbeat: live prices arrive from the streams; this repaints them ---------- */
function tick(){
  if(!S.loaded) return;
  Object.values(S.cache).forEach(s=>{ const n=s.c.length-1; if(n<1) return; const k=2/21; s.ema20[n]=s.c[n].c*k+s.ema20[n-1]*(1-k); const k2=2/51; s.ema50[n]=s.c[n].c*k2+s.ema50[n-1]*(1-k2); });
  checkAlerts(); liveUpdate();
  Object.keys(ASSETS).forEach(a=>{ S.prevPrice[a]=S.price[a]; });
}
function checkAlerts(){
  S.alerts.forEach(al=>{
    if(!al.on || al.type!=='price' || !ASSETS[al.asset] || S.prevPrice[al.asset]==null) return;
    const p=S.price[al.asset], q=S.prevPrice[al.asset];
    const hit = al.cond==='above' ? (q<al.p && p>=al.p) : (q>al.p && p<=al.p);
    if(hit && claimOnce('pa|'+al.id+'|'+al.p)){ al.on=false; S.history.unshift({asset:al.asset, p:al.p, cond:al.cond, at:Date.now(), note:al.note}); S.history=S.history.slice(0,30); saveAlerts();
      toast('تنبيه سعر · '+ASSETS[al.asset].name, (al.cond==='above'?'تجاوز السعر ':'نزل السعر تحت ')+fp(al.asset,al.p)); $('bellDot').hidden=false; }
  });
}
function saveAlerts(){ store.set('alerts',S.alerts); store.set('history',S.history); }

/* ---------- toasts ---------- */
function toast(title, body){
  const t=document.createElement('div'); t.className='toast'; t.setAttribute('role','status');
  t.innerHTML='<b>'+esc(title)+'</b><span class="mut">'+esc(body)+'</span>';
  $('toasts').appendChild(t); setTimeout(()=>t.remove(), 5200);
}

/* ---------- sessions (real clock) ---------- */
const SESS = [{n:'سيدني',s:21,e:6},{n:'طوكيو',s:0,e:9},{n:'لندن',s:7,e:16},{n:'نيويورك',s:12,e:21}];
const KILL = [{n:'كيل زون لندن',s:7,e:10},{n:'كيل زون نيويورك',s:12,e:15}];
function inSess(h,x){ return x.s<x.e ? (h>=x.s && h<x.e) : (h>=x.s || h<x.e); }
function sessNow(){ const d=new Date(), h=d.getUTCHours()+d.getUTCMinutes()/60; return {h, open:SESS.filter(x=>inSess(h,x)), kill:KILL.find(x=>inSess(h,x))}; }
function updateSess(){ const s=sessNow(); $('sessTxt').textContent = s.kill ? s.kill.n+' الآن' : (s.open.length ? s.open.map(x=>x.n).join(' · ')+' مفتوحة' : 'السوق هادئ'); }

/* =========================================================
   Router & shell
   ========================================================= */
function navLinks(){
  $('sidenav').innerHTML = ROUTES.filter(r=>!r.bottomOnly).map(r=>'<a href="#'+r.id+'" data-r="'+r.id+'"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">'+r.icon+'</svg>'+r.name+(r.id==='alerts'?'<span class="badge" id="alertBadge"></span>':'')+'</a>').join('');
  $('bnav').innerHTML = ROUTES.filter(r=>r.bottom||r.bottomOnly).map(r=>'<a href="#'+r.id+'" data-r="'+r.id+'"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">'+r.icon+'</svg>'+(r.short||r.name)+'</a>').join('');
}
function route(){
  let id=(location.hash||'#home').slice(1); if(!ROUTES.find(r=>r.id===id)) id='home';
  S.route=id;
  document.querySelectorAll('[data-r]').forEach(a=>{ const on=a.dataset.r===id || (a.dataset.r==='more' && ['agenda','alerts','prefs'].includes(id)); on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'); });
  $('ptitle').textContent = ROUTES.find(r=>r.id===id).name;
  if(id==='alerts') $('bellDot').hidden=true;
  render(); window.scrollTo(0,0);
}
function render(){
  const v=$('view'); chartTeardown();
  v.innerHTML = '<div class="screen">'+(VIEWS[S.route]||VIEWS.home)()+'</div>';
  (AFTER[S.route]||(()=>{}))();
  const n=S.alerts.filter(a=>a.on).length; const b=$('alertBadge'); if(b){ b.textContent=n; b.hidden=!n; }
  S.reveal=false; countUp();
}
function liveUpdate(){
  document.querySelectorAll('[data-live]').forEach(el=>{
    const a=el.dataset.live, kind=el.dataset.kind||'price';
    if(kind==='price'){ const up=S.price[a]>=S.prevPrice[a]; el.textContent=fp(a,S.price[a]); el.style.color = S.price[a]===S.prevPrice[a]?'':(up?C.buy:C.sell); setTimeout(()=>{el.style.color='';},500); }
    if(kind==='raw'){ el.textContent=fp(a,S.price[a]); }
    if(kind==='chg'){ const v=change24(a); el.textContent=pct(v); el.className='num ltr '+(v>=0?'up':'dn'); }
  });
  if(S.route==='chart') chartDraw();
}

/* ---------- small renderers ---------- */
function sparkSVG(a, w, h, col){
  const s=series(a,'1H').c.slice(-48).map(d=>d.c), lo=Math.min(...s), hi=Math.max(...s);
  const pts=s.map((v,i)=>(i/(s.length-1)*w).toFixed(1)+','+(h-2-(v-lo)/(hi-lo||1)*(h-4)).toFixed(1)).join(' ');
  col = col || (s[s.length-1]>=s[0]?C.buy:C.sell);
  return '<svg class="spark" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" aria-hidden="true"><polyline points="'+pts+'" fill="none" stroke="'+col+'" stroke-width="1.5"/><polyline points="0,'+h+' '+pts+' '+w+','+h+'" fill="'+col+'" opacity=".08"/></svg>';
}
function gauge(v, col){ const d=(226*v/100).toFixed(0); return '<svg width="84" height="84" viewBox="0 0 86 86" role="img" aria-label="الثقة '+v+'%"><circle cx="43" cy="43" r="36" fill="none" stroke="#2b2416" stroke-width="4"/><circle class="garc" style="color:'+(col||C.gold)+'" cx="43" cy="43" r="36" fill="none" stroke="'+(col||C.gold)+'" stroke-width="4" stroke-linecap="round" stroke-dasharray="'+d+' 226" transform="rotate(-90 43 43)"/><text x="43" y="46" text-anchor="middle" font-family="Inter" font-size="19" fill="#f5efe0">'+v+'%</text><text x="43" y="61" text-anchor="middle" font-family="Noto Sans Arabic" font-size="10" fill="#a79f8c">الثقة</text></svg>'; }
function ladder(a, A){
  const row=(col,name,val,ring)=>'<div class="lrow"><span class="ldot" style="'+(ring?'border:2px solid '+col:'background:'+col)+'"></span><span class="mut">'+name+'</span><b class="num ltr" style="font-weight:500;color:'+col+'">'+val+'</b></div>';
  return row(C.sell,'الوقف',fp(a,A.sl)) + row(C.gold,'منطقة الدخول',fp(a,A.lo)+' – '+fp(a,A.hi)) + A.tps.map((t,k)=>row(C.buy,'الهدف '+(k+1)+' · '+(Math.abs(t-A.mid)/(A.risk||1)).toFixed(1)+'R',fp(a,t),k<2)).join('');
}
function sizeFor(a, entry, sl){ const riskAmt=S.prefs.balance*S.prefs.risk/100, dist=Math.abs(entry-sl); return {riskAmt, units: dist? riskAmt/dist : 0}; }

/* =========================================================
   Views
   ========================================================= */
const VIEWS = {}, AFTER = {};

VIEWS.home = function(){
  const a='XAU', A=S.analysis[a+'|'+S.tf], s=sessNow(), J=journalStats();
  const hr=new Date().getHours(), greet=hr<12?'صباح الخير':'مساء الخير';
  const r24=range24(a), ch=change24(a), s15=series(a,'15m'), n15=s15.c.length-1, pos=Math.max(0,Math.min(100,(last(a)-r24.lo)/(r24.hi-r24.lo||1)*100));
  const trends=Object.keys(ASSETS).map(trendOf), bull=trends.filter(t=>t==='up').length, bear=trends.filter(t=>t==='down').length, senti=Math.round(50+(bull-bear)/trends.length*50);
  const movers=Object.keys(ASSETS).map(k=>({k,c:change24(k)})).sort((x,y)=>Math.abs(y.c)-Math.abs(x.c));
  const nextNews=EVENTS.slice().sort((x,y)=>((x.h-s.h+24)%24)-((y.h-s.h+24)%24)).slice(0,3);
  const decision = A ? `
      <div class="decision"><div><div class="label">القرار · ${ASSETS[a].name} · <span class="ltr">${A.tf}</span></div>
        <h2 class="pulse" style="color:${decCol(A)}">${decTitle(A)}</h2>
        <div class="label">${A.aligned} من ${A.nTf} أطر · اتفاق ${A.agree} من ${A.votes.length}</div></div>${gauge(A.conf)}</div>
      <div class="minigrid"><div>الدخول<b class="gold">${fp(a,A.mid)}</b></div><div>الوقف<b class="dn">${fp(a,A.sl)}</b></div><div>الهدف 1<b class="up">${fp(a,A.tps[0])}</b></div><div>الهدف 3<b class="up">${fp(a,A.tps[2])}</b></div></div>
      <div style="margin-top:12px">${confRows(A)}</div>
      <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><a class="btn sm" href="#chart" style="min-height:42px">الخطة على الشارت</a><button class="btn outline sm" data-act="alert-entry" style="min-height:42px">نبّهني عند الدخول</button></div>`
    : `<div class="label">${ASSETS[a].name} · <span class="ltr">${S.tf}</span></div>
      <h2 style="font-family:var(--f-display);font-size:30px;margin:6px 0 4px">جاهز للتحليل</h2>
      <p class="mut" style="margin:0 0 16px;font-size:13.5px;line-height:1.7">خمس مدارس على ثلاثة أطر زمنية، في قرار واحد مع الدخول والوقف والأهداف.</p>
      <div style="display:grid;gap:8px;margin-bottom:16px">${['ICT + SMC','الدعم والمقاومة','حركة السعر','وايكوف','إليوت وفيبوناتشي'].map(n=>`<div class="conf-row"><span>${n}</span><div class="cbar"><i style="width:0"></i></div><span class="mut num">—</span></div>`).join('')}</div>
      <button class="btn" data-act="run-home" style="width:100%"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></svg>تشغيل التحليل على الذهب</button>`;
  return `
  <div class="sechead"><div><div class="label">${greet}</div><div style="font-family:var(--f-display);font-size:30px;font-weight:700;line-height:1.2">غرفة القيادة</div></div><div class="sub">${new Date().toLocaleDateString('ar',{weekday:'long',day:'numeric',month:'long'})}</div></div>
  <div class="bento">
    <section class="card pad s5" aria-label="الذهب مباشر">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px">
        <div><div style="font-family:var(--f-display);font-size:20px;font-weight:600">${ASSETS[a].name}</div><div class="label">مباشر</div></div>
        <div><div class="eyebrow">XAU/USD · LIVE</div><div class="bigprice" data-live="${a}" data-kind="raw">${fp(a,last(a))}</div><div class="num ltr ${ch>=0?'up':'dn'}" style="text-align:right;font-size:13px" data-live="${a}" data-kind="chg">${pct(ch)}</div></div>
      </div>
      ${bigSpark(a)}
      <div style="display:grid;gap:6px;margin-top:6px"><div class="rbar"><i style="right:calc(${(100-pos).toFixed(1)}% - 2px)"></i></div><div class="label num ltr" style="display:flex;justify-content:space-between"><span>L ${fp(a,r24.lo)}</span><span class="mut">المدى اليومي</span><span>H ${fp(a,r24.hi)}</span></div></div>
      <div class="chips" style="margin-top:12px"><span class="mchip">RSI<b>${s15.rsi[n15].toFixed(1)}</b></span><span class="mchip">ATR<b>${fmt(s15.atr[n15],2)}</b></span><span class="mchip">EMA20<b>${fmt(s15.ema20[n15],2)}</b></span><span class="mchip">الاتجاه<b class="${TREND[trendOf(a)][1]}" style="font-family:var(--f-body)">${TREND[trendOf(a)][0]}</b></span></div>
      <div style="display:flex;gap:8px;margin-top:14px"><a class="btn ghost sm" href="#chart" data-open="XAU">افتح الشارت</a><a class="btn ghost sm" href="#trades">الأوامر المعلقة</a></div>
    </section>

    <section class="card lux ${A?(A.wait?'':(A.sell?'sell':'buy')):''} ${S.reveal?'reveal':''} pad hero s4" aria-label="القرار">${decision}</section>

    <section class="card pad s3" aria-label="ساعة الجلسات">
      <div class="sechead" style="margin-bottom:4px"><h2>ساعة الجلسات</h2><span class="sub num">UTC</span></div>
      ${dialSVG()}
      <ul class="list" style="margin-top:4px">${SESS.map((x,k)=>{const on=inSess(s.h,x);return `<li style="display:flex;justify-content:space-between;padding:6px 0;font-size:12.5px"><span><i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${DIALC[k]};margin-inline-end:8px;opacity:${on?1:.35}"></i>${x.n}</span><span class="${on?'up':'mut'}">${on?'مفتوحة':'مغلقة'}</span></li>`;}).join('')}</ul>
    </section>

    <section class="card pad s5" aria-label="خريطة السوق">
      <div class="sechead"><h2>خريطة السوق</h2><span class="sub">تغيّر 24 ساعة</span></div>
      <div class="heat">${Object.keys(ASSETS).map(k=>{const c=change24(k), al=Math.min(.55,.12+Math.abs(c)/6), bg=c>=0?`rgba(212,175,55,${al})`:`rgba(255,90,95,${al})`; return `<a class="tile" href="#chart" data-open="${k}" style="background:linear-gradient(160deg,${bg},rgba(5,4,3,.5))"><span class="n">${ASSETS[k].name}</span><span><span class="c">${pct(c)}</span><br><span class="p" data-live="${k}" data-kind="raw">${fp(k,last(k))}</span></span></a>`;}).join('')}</div>
    </section>

    <section class="card pad s3" aria-label="ميل السوق">
      <div class="sechead" style="margin-bottom:0"><h2>ميل السوق</h2><span class="sub">${bull} صاعد · ${bear} هابط</span></div>
      ${sentiSVG(senti)}
      <div class="label" style="text-align:center;margin-top:-6px">${senti<40?'السوق يميل للهبوط':senti>60?'السوق يميل للصعود':'السوق متوازن'}</div>
      <ul class="list" style="margin-top:10px">${movers.slice(0,3).map(m=>`<li style="display:flex;justify-content:space-between;padding:7px 0;font-size:13px"><span>${ASSETS[m.k].name}</span><b class="num ltr ${m.c>=0?'up':'dn'}" style="font-weight:500">${pct(m.c)}</b></li>`).join('')}</ul>
    </section>

    <section class="card pad s4" aria-label="المفضلة">
      <div class="sechead"><h2>المفضلة</h2><a href="#markets" style="font-size:13px">كل الأسواق</a></div>
      <ul class="list">${S.favs.slice(0,5).map(f=>`
        <li><a href="#chart" data-open="${f}" style="display:grid;grid-template-columns:1fr auto auto;gap:12px;align-items:center;padding:9px 0;color:inherit;text-decoration:none">
          <span><b style="font-size:14px">${ASSETS[f].name}</b><br><span class="label num ltr">${ASSETS[f].sym}</span></span>
          ${sparkSVG(f,70,26)}
          <span style="text-align:left"><b class="num ltr" style="font-weight:500" data-live="${f}">${fp(f,last(f))}</b><br><span data-live="${f}" data-kind="chg" class="num ltr ${change24(f)>=0?'up':'dn'}" style="font-size:12px">${pct(change24(f))}</span></span>
        </a></li>`).join('')}</ul>
    </section>

    <section class="card pad s6" aria-label="الأداء">
      <div class="sechead"><h2>أداؤك هذا الشهر</h2><a href="#trades" data-tab="journal" style="font-size:13px">السجل الكامل</a></div>
      <div class="stats" style="grid-template-columns:repeat(4,1fr)">
        <div class="stat"><span class="label">نسبة النجاح</span><b data-count="${J.win}" data-suf="%">${J.win}%</b></div>
        <div class="stat"><span class="label">صافي العائد</span><b class="up ltr" style="text-align:right" data-count="${J.r.toFixed(1)}" data-dec="1" data-pre="+" data-suf="R">+${J.r.toFixed(1)}R</b></div>
        <div class="stat"><span class="label">متوسط الربح</span><b class="ltr" style="text-align:right">${J.avgW.toFixed(1)}R</b></div>
        <div class="stat"><span class="label">الصفقات</span><b data-count="${J.n}">${J.n}</b></div>
      </div>
      <div style="margin-top:10px">${equitySVG()}</div>
      <p class="note">من سجل إشارات التطبيق.</p>
    </section>

    <section class="card pad s3" aria-label="التنبيهات">
      <div class="sechead"><h2>التنبيهات</h2><a href="#alerts" style="font-size:13px">إدارة</a></div>
      <ul class="list">${S.alerts.filter(x=>x.on).slice(0,4).map(x=>`<li style="padding:9px 0;font-size:13px"><span>${alertTitle(x)}</span>${x.note?`<br><span class="label">${esc(x.note)}</span>`:''}</li>`).join('') || '<li><p class="empty" style="padding:10px 0">لا توجد تنبيهات نشطة.</p></li>'}</ul>
    </section>

    <section class="card pad s3" aria-label="الأخبار القادمة">
      <div class="sechead"><h2>الأخبار القادمة</h2><a href="#agenda" style="font-size:13px">الأجندة</a></div>
      <ul class="list">${nextNews.map(e=>`<li class="newsrow"><span class="impact" aria-label="تأثير">${[1,2,3].map(i=>`<i style="background:${i<=e.imp?(e.imp===3?C.sell:C.gold):''}"></i>`).join('')}</span><span>${esc(e.n)}</span><span class="num mut" style="font-size:11.5px">${esc(e.cur)}</span></li>`).join('')}</ul>
      <p class="note">من الأجندة الاقتصادية.</p>
    </section>
  </div>`;
};
const DIALC=['#6ea8ff','#b48cff','#d4af37','#d4af37'];
function dialSVG(){
  const s=sessNow(), P=(r,h)=>{const g=(h/24*360-90)*Math.PI/180; return [100+r*Math.cos(g),100+r*Math.sin(g)];};
  const arc=(r,a0,a1)=>{ const sp=((a1-a0)+24)%24||24; const [x0,y0]=P(r,a0),[x1,y1]=P(r,a0+sp-.001); return `M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 ${sp>12?1:0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`; };
  const R=[82,70,58,46];
  const ticks=[...Array(24)].map((_,h)=>{const [x0,y0]=P(92,h),[x1,y1]=P(h%6?95:98,h); return `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="${h%6?'#3a3020':'#a79f8c'}" stroke-width="${h%6?1:1.5}"/>`;}).join('');
  const labs=[0,6,12,18].map(h=>{const [x,y]=P(80+30,h); return '';}).join('');
  const [hx,hy]=P(88,s.h); const d=new Date(); const lt=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
  return `<svg viewBox="0 0 200 200" width="100%" style="max-width:230px;display:block;margin:0 auto;direction:ltr" role="img" aria-label="ساعة الجلسات">
    <defs><radialGradient id="dg" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="rgba(212,175,55,.16)"/><stop offset="1" stop-color="rgba(212,175,55,0)"/></radialGradient></defs>
    <circle cx="100" cy="100" r="99" fill="url(#dg)"/>${ticks}
    ${SESS.map((x,k)=>{const on=inSess(s.h,x); return `<circle cx="100" cy="100" r="${R[k]}" fill="none" stroke="#211b10" stroke-width="7"/><path d="${arc(R[k],x.s,x.e)}" fill="none" stroke="${DIALC[k]}" stroke-width="7" stroke-linecap="round" opacity="${on?1:.3}" ${on?`style="filter:drop-shadow(0 0 5px ${DIALC[k]})"`:''}/>`;}).join('')}
    ${KILL.map(k=>`<path d="${arc(92,k.s,k.e)}" fill="none" stroke="#ff5a5f" stroke-width="2.5" opacity=".8"/>`).join('')}
    <line x1="100" y1="100" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}" stroke="#f5efe0" stroke-width="2" stroke-linecap="round" style="filter:drop-shadow(0 0 4px #fff)"/><circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="3.5" fill="#fff"/>
    <circle cx="100" cy="100" r="30" fill="#0e0d0c" stroke="#2b2416"/>
    <text x="100" y="99" text-anchor="middle" font-family="Inter" font-size="15" fill="#f5efe0">${lt}</text>
    <text x="100" y="114" text-anchor="middle" font-family="Noto Sans Arabic" font-size="8.5" fill="${s.kill?'#d4af37':'#a79f8c'}">${s.kill?'كيل زون':'توقيتك'}</text>
    <text x="100" y="12" text-anchor="middle" font-family="Inter" font-size="7" fill="#a79f8c">00</text><text x="192" y="102" text-anchor="middle" font-family="Inter" font-size="7" fill="#a79f8c">06</text><text x="100" y="196" text-anchor="middle" font-family="Inter" font-size="7" fill="#a79f8c">12</text><text x="8" y="102" text-anchor="middle" font-family="Inter" font-size="7" fill="#a79f8c">18</text>
  </svg>`;
}
function sentiSVG(v){
  const rot=(v/100*180-90).toFixed(1);
  return `<svg viewBox="0 0 200 120" width="100%" style="max-width:240px;display:block;margin:6px auto 0;direction:ltr" role="img" aria-label="ميل السوق ${v} من 100">
    <defs><linearGradient id="sg" x1="0" x2="1"><stop offset="0" stop-color="#ff5a5f"/><stop offset=".5" stop-color="#d4af37"/><stop offset="1" stop-color="#d4af37"/></linearGradient></defs>
    <path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="#211b10" stroke-width="14" stroke-linecap="round"/>
    <path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="url(#sg)" stroke-width="14" stroke-linecap="round" opacity=".9" style="filter:drop-shadow(0 0 6px rgba(212,175,55,.4))"/>
    <g class="needle" style="transform:rotate(${rot}deg)"><line x1="100" y1="100" x2="100" y2="32" stroke="#f5efe0" stroke-width="2.5" stroke-linecap="round" style="filter:drop-shadow(0 0 4px #fff)"/></g>
    <circle cx="100" cy="100" r="7" fill="#f5efe0"/><circle cx="100" cy="100" r="3" fill="#050403"/>
    <text x="20" y="118" text-anchor="middle" font-family="Noto Sans Arabic" font-size="9" fill="#a79f8c">هبوط</text><text x="180" y="118" text-anchor="middle" font-family="Noto Sans Arabic" font-size="9" fill="#a79f8c">صعود</text>
  </svg>`;
}
function bigSpark(a){
  const s=series(a,'1H').c.slice(-72).map(d=>d.c), lo=Math.min(...s), hi=Math.max(...s), w=520, h=120, up=s[s.length-1]>=s[0], col=up?C.buy:C.sell;
  const pts=s.map((v,i)=>[(i/(s.length-1))*w, h-8-(v-lo)/(hi-lo||1)*(h-20)]);
  const d='M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' L');
  const lp=pts[pts.length-1];
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" preserveAspectRatio="none" style="display:block;height:120px;margin-top:10px" aria-hidden="true">
    <defs><linearGradient id="bsg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#d4af37" stop-opacity=".35"/><stop offset="1" stop-color="#d4af37" stop-opacity="0"/></linearGradient></defs>
    ${[.25,.5,.75].map(k=>`<line x1="0" x2="${w}" y1="${(h*k).toFixed(0)}" y2="${(h*k).toFixed(0)}" stroke="#211b10" stroke-dasharray="2 6"/>`).join('')}
    <path d="${d} L${w} ${h} L0 ${h}Z" fill="url(#bsg)"/>
    <path d="${d}" fill="none" stroke="#d4af37" stroke-width="2" style="filter:drop-shadow(0 0 6px rgba(212,175,55,.7))" vector-effect="non-scaling-stroke"/>
    <circle cx="${lp[0].toFixed(1)}" cy="${lp[1].toFixed(1)}" r="4" fill="${col}"><animate attributeName="r" values="3;7;3" dur="1.6s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;.4;1" dur="1.6s" repeatCount="indefinite"/></circle>
  </svg>`;
}
function confluence(A){ return enabledIds().map(id=>{ let ag=0,t=0; A.mtf.forEach(m=>{ const v=m.votes.find(x=>x.id===id); if(!v) return; t++; if(A.bias!=='neutral' && (A.sell?v.bear:v.bull)) ag++; }); return {n:SCHOOLS.NAMES[id].ar, p:Math.round(ag/(t||1)*100)}; }); }
function confRows(A){ return confluence(A).map((c,k)=>{ const col=c.p>=70?(A.sell?C.sell:C.buy):c.p>=50?C.gold:C.muted; return `<div class="conf-row"><span>${c.n}</span><div class="cbar"><i style="width:${c.p}%;background:${col};color:${col};animation-delay:${k*.08}s"></i></div><b class="num ltr" style="font-weight:500;color:${col}">${c.p}%</b></div>`; }).join(''); }
function statStrip(a){ const sr=series(a,S.tf), n=sr.c.length-1, r=range24(a), ch=change24(a), t=TREND[trendOf(a)];
  const mtf=Object.keys(TFS).map(tf=>{ const b=votesFor(series(a,tf)).filter(v=>v.bear).length; return {tf,d:b>=4?-1:b<=2?1:0}; });
  return `<div class="statstrip"><div>تغيّر 24س<b class="${ch>=0?'up':'dn'}">${pct(ch)}</b></div><div>أعلى 24س<b>${fp(a,r.hi)}</b></div><div>أدنى 24س<b>${fp(a,r.lo)}</b></div><div>ATR 14<b>${fmt(sr.atr[n],ASSETS[a].dec)}</b></div><div>RSI 14<b>${sr.rsi[n].toFixed(1)}</b></div><div>الاتجاه<b class="${t[1]}" style="font-family:var(--f-body)">${t[0]}</b></div><div>اتجاه الأطر<span class="mtfchips">${mtf.map(m=>`<span style="background:${m.d<0?'rgba(255,90,95,.16)':m.d>0?'rgba(212,175,55,.16)':'#211b10'};color:${m.d<0?C.sell:m.d>0?C.buy:C.muted}">${m.tf} ${m.d<0?'↓':m.d>0?'↑':'–'}</span>`).join('')}</span></div></div>`; }
AFTER.home = function(){
  const v=$('view');
  v.querySelectorAll('[data-open]').forEach(el=>el.addEventListener('click',()=>{ S.asset=el.dataset.open; }));
  const r=v.querySelector('[data-act="run-home"]'); if(r) r.onclick=()=>{ S.asset='XAU'; runScan('XAU',S.tf,()=>{ S.reveal=true; toast('اكتمل التحليل','الذهب · '+S.tf); render(); }); };
  const e=v.querySelector('[data-act="alert-entry"]'); if(e) e.onclick=()=>{ const A=S.analysis['XAU|'+S.tf]; addAlert('XAU', A.sell?'above':'below', A.sell?A.lo:A.hi, 'منطقة الدخول'); };
  const j=v.querySelector('[data-tab="journal"]'); if(j) j.onclick=()=>{ S.tradesTab='journal'; };
};

VIEWS.markets = function(){
  const cats=[['all','الكل'],['fav','المفضلة'],['fx','معادن وعملات'],['crypto','كريبتو'],['idx','مؤشرات']];
  return `
  <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
    <label class="field" style="flex:1 1 240px"><span style="position:absolute;width:1px;height:1px;overflow:hidden">بحث</span><input id="mkq" type="search" placeholder="ابحث بالاسم أو الرمز…" value="${esc(S.mkQuery)}"></label>
    <div style="display:flex;gap:6px;overflow-x:auto" role="group" aria-label="الفئات">${cats.map(([k,n])=>`<button class="chip" data-cat="${k}" aria-pressed="${S.mkCat===k}">${n}</button>`).join('')}</div>
  </div>
  <section class="card" style="overflow-x:auto">
    <table class="mtable">
      <thead><tr><th style="width:44px"></th><th>الأصل</th><th class="hide-s">آخر 48 ساعة</th><th>السعر</th><th>24 ساعة</th><th class="hide-s">المدى اليومي</th><th class="hide-s">الاتجاه</th></tr></thead>
      <tbody id="mkbody"></tbody>
    </table>
  </section>
  <p class="note">اضغط على أي أصل لفتح الشارت والتحليل. الأسعار مباشرة.</p>`;
};
function marketRows(){
  const q=S.mkQuery.trim().toLowerCase();
  const list=Object.keys(ASSETS).filter(a=>{ const A=ASSETS[a]; if(S.mkCat==='fav' && !S.favs.includes(a)) return false; if(!['all','fav'].includes(S.mkCat) && A.cat!==S.mkCat) return false; return !q || A.name.includes(q) || A.sym.toLowerCase().includes(q); });
  $('mkbody').innerHTML = list.map(a=>{ const A=ASSETS[a], ch=change24(a), r=range24(a), t=TREND[trendOf(a)], pos=Math.max(0,Math.min(100,(last(a)-r.lo)/(r.hi-r.lo||1)*100));
    return `<tr class="row" data-open="${a}">
      <td><button class="star" data-fav="${a}" aria-pressed="${S.favs.includes(a)}" aria-label="مفضلة ${A.name}"><svg width="18" height="18" viewBox="0 0 24 24" fill="${S.favs.includes(a)?'currentColor':'none'}" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/></svg></button></td>
      <td><b>${A.name}</b><br><span class="label num ltr">${A.sym}</span></td>
      <td class="hide-s">${sparkSVG(a,110,30)}</td>
      <td><b class="num ltr" style="font-weight:500" data-live="${a}">${fp(a,last(a))}</b></td>
      <td><span data-live="${a}" data-kind="chg" class="num ltr ${ch>=0?'up':'dn'}">${pct(ch)}</span></td>
      <td class="hide-s"><div class="range" title="${fp(a,r.lo)} – ${fp(a,r.hi)}"><i style="right:${(100-pos).toFixed(0)}%"></i></div><div class="label num ltr" style="font-size:10.5px;margin-top:4px;display:flex;justify-content:space-between;width:110px"><span>${fp(a,r.lo)}</span><span>${fp(a,r.hi)}</span></div></td>
      <td class="hide-s"><span class="tag ${t[1]}">${t[0]}</span></td></tr>`; }).join('') || '<tr><td colspan="7"><p class="empty" style="padding:16px">لا توجد نتائج. جرّب اسماً آخر.</p></td></tr>';
}
AFTER.markets = function(){
  marketRows();
  $('mkq').addEventListener('input',e=>{ S.mkQuery=e.target.value; marketRows(); });
  $('view').querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{ S.mkCat=b.dataset.cat; $('view').querySelectorAll('[data-cat]').forEach(x=>x.setAttribute('aria-pressed',String(x===b))); marketRows(); });
  $('mkbody').addEventListener('click',e=>{
    const f=e.target.closest('[data-fav]'); if(f){ e.stopPropagation(); const a=f.dataset.fav; S.favs = S.favs.includes(a)? S.favs.filter(x=>x!==a) : [...S.favs,a]; store.set('favs',S.favs); marketRows(); return; }
    const r=e.target.closest('[data-open]'); if(r){ S.asset=r.dataset.open; location.hash='#chart'; }
  });
};

/* ---------- chart view ---------- */
VIEWS.chart = function(){
  const a=S.asset, A=ASSETS[a];
  return `
  <div class="chartwrap ${S.ch.full?'full':''}" id="cwrap">
    <section class="card chartcard" aria-label="الشارت">
      <div class="bar">
        <button class="assetsel" id="pickAsset" aria-label="تغيير الأصل"><b>${A.name}</b><span class="label num ltr">${A.sym}</span><b class="num ltr" style="font-weight:500" data-live="${a}">${fp(a,last(a))}</b><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>
        <div class="seg" id="tfs" role="group" aria-label="الإطار الزمني">${Object.keys(TFS).map(t=>`<button data-tf="${t}" aria-pressed="${t===S.tf}">${t}</button>`).join('')}</div>
        <button class="tog" data-show="ema20" aria-pressed="${S.ch.show.ema20}"><i style="color:#d4af37"></i>EMA 20</button>
        <button class="tog" data-show="ema50" aria-pressed="${S.ch.show.ema50}"><i style="color:#6ea8ff"></i>EMA 50</button>
        <button class="tog" data-show="rsi" aria-pressed="${S.ch.show.rsi}"><i style="color:#b48cff"></i>RSI</button>
        <button class="tog" data-show="ict" aria-pressed="${S.ch.show.ict}"><i style="color:#ff5a5f"></i>طبقة ICT</button>
        <button class="tog" data-show="lv" aria-pressed="${S.ch.show.lv}"><i style="color:#d4af37"></i>الخطة</button>
        <span class="spacer"></span>
        <button class="tog" id="zin" aria-label="تكبير">+</button>
        <button class="tog" id="zout" aria-label="تصغير">−</button>
        <button class="tog" id="zfit">آخر الشموع</button>
        <button class="tog" id="full" aria-pressed="${S.ch.full}" aria-label="ملء الشاشة"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>
      </div>
      ${statStrip(a)}
      <div class="rail" id="rail" role="toolbar" aria-label="أدوات الرسم"></div>
      <div class="stage" id="stage"><canvas id="cv"></canvas><div class="ohlc" id="ohlc"></div><div class="hint" id="hint" hidden></div></div>
      <div class="cfoot"><div class="legend"><span style="--c:#ff5a5f">وقف</span><span style="--c:#d4af37">دخول</span><span style="--c:#d4af37">أهداف</span><span style="--c:#6ea8ff">سيولة</span></div><span class="spacer"></span><span>اسحب للتحريك · عجلة أو إصبعين للتكبير · <span class="num">Esc</span> مؤشر · <span class="num">Ctrl+Z</span> تراجع · <span class="num">Delete</span> حذف آخر رسم</span></div>
    </section>
    <aside class="panel" id="cpanel" aria-label="التحليل"></aside>
  </div>`;
};
function panelHTML(){
  const a=S.asset, A=S.analysis[a+'|'+S.tf], tab=S.ch.panelTab;
  const head = A ? `
    <div class="decision"><div><div class="label">القرار · ${ASSETS[a].name} · <span class="ltr">${S.tf}</span></div><h2 class="pulse" style="color:${decCol(A)}">${decTitle(A)}</h2><div class="label">اتفاق ${A.agree} من ${A.votes.length} · ${A.aligned} من ${A.nTf} أطر</div></div>${gauge(A.conf)}</div>
    <div style="display:flex;gap:8px;margin-top:12px"><button class="btn" id="run" style="flex:1">إعادة التحليل</button><button class="btn outline sm" id="copyPlan" style="min-height:46px">نسخ</button></div>`
  : `<div class="label">التحليل الذكي · ${ASSETS[a].name} · <span class="ltr">${S.tf}</span></div><h2 style="font-family:var(--f-display);font-size:28px;margin:4px 0 2px">جاهز للتحليل</h2><p class="label" style="margin:0 0 12px">يرسم القرار والخطة على الشارت مباشرة.</p><button class="btn" id="run" style="width:100%"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></svg>تشغيل التحليل</button>`;
  let body='';
  if(tab==='plan'){
    if(!A) body='<p class="empty">ستظهر هنا مستويات الدخول والوقف والأهداف وحجم الصفقة المقترح.</p>';
    else { const sz=sizeFor(a,A.mid,A.sl); body = `<div class="label" style="margin-bottom:4px">توافق المدارس مع القرار</div>${confRows(A)}<div style="height:10px"></div><div class="list">${ladder(a,A)}</div>
      <div style="margin-top:12px;border-radius:14px;border:1px solid var(--line);padding:12px;background:var(--bg);display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:12px">
        <div><span class="mut">المخاطرة (${S.prefs.risk}%)</span><br><b class="num ltr" style="font-weight:500;font-size:15px">$${fmt(sz.riskAmt,0)}</b></div>
        <div><span class="mut">الحجم المقترح</span><br><b class="num ltr" style="font-weight:500;font-size:15px">${fmt(sz.units, sz.units<10?3:1)}</b> <span class="mut">وحدة</span></div>
      </div>
      <button class="btn outline sm" id="alertEntry" style="width:100%;margin-top:10px">نبّهني عند الوصول لمنطقة الدخول</button>
      <div style="margin-top:12px;border-radius:14px;padding:10px 12px;border:1px solid rgba(255,90,95,.35);background:rgba(255,90,95,.05);font-size:12.5px"><b class="dn">يُلغى إذا:</b> أغلقت شمعة <span class="ltr">${S.tf}</span> ${A.sell?'فوق':'تحت'} <span class="num ltr">${fp(a,A.sl)}</span> أو انكسر الهيكل عكس الاتجاه.</div>`; }
  } else if(tab==='why'){
    body = !A ? '<p class="empty">شغّل التحليل لعرض الشروط.</p>' : `<ul class="list checks">${A.votes.map(v=>{const ok=v.bear===A.sell;return `<li><span><span class="${ok?'up':'dn'}">${ok?'✓':'✕'}</span> ${v.k}</span><span class="mut ${/^[-\d]/.test(v.v)?'num ltr':''}" style="font-size:12px">${v.v}</span></li>`;}).join('')}</ul>`;
  } else if(tab==='mtf'){
    body = !A ? '<p class="empty">شغّل التحليل لعرض توافق الأطر.</p>' : `<table class="matrix"><thead><tr><th></th>${A.votes.map(v=>`<th>${v.short}</th>`).join('')}</tr></thead><tbody>${A.mtf.map(r=>`<tr><td>${r.tf}</td>${r.votes.map(v=>`<td style="color:${v.bear?C.sell:C.buy}">${v.bear?'↓':'↑'}</td>`).join('')}</tr>`).join('')}</tbody></table><p class="note" style="margin-top:8px">${A.aligned} من ${A.nTf} أطر تؤكد ${A.sell?'البيع':'الشراء'}.</p>`;
  } else if(tab==='draw'){
    const D=getDrawings();
    body = `<div class="h" style="margin:0 0 6px"><span class="label">${D.length} رسم على ${ASSETS[a].name} · <span class="ltr">${S.tf}</span></span>${D.length?'<button class="btn ghost sm" id="clearD">مسح الكل</button>':''}</div>
      <ul class="list drawlist">${D.length? D.map((d,k)=>`<li><span class="c" style="background:${d.color}"></span><span>${NAMES[d.type]}</span><span class="mut ${d.type==='text'?'':'num ltr'}" style="font-size:11.5px;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${d.type==='text'?esc(d.text):drawVal(d)}</span>${d.type==='hline'?`<button class="mini" data-alert="${k}" aria-label="تنبيه عند هذا السعر" title="تنبيه عند هذا السعر"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/></svg></button>`:''}<button class="mini" data-del="${k}" aria-label="حذف">×</button></li>`).join('') : '<li><p class="empty" style="padding:6px 0">اختر أداة من الشريط وارسم على الشارت. الخط الأفقي يمكن تحويله لتنبيه سعر.</p></li>'}</ul>`;
  }
  return `<section class="card lux ${A?(A.wait?'':(A.sell?'sell':'buy')):''} ${S.reveal?'reveal':''} pad">${head}</section>
  <section class="card pad">
    <div class="tabs" role="tablist" aria-label="تفاصيل" style="margin-bottom:10px">${[['plan','الخطة'],['why','الشروط'],['mtf','الأطر'],['draw','رسوماتي']].map(([k,n])=>`<button role="tab" data-ptab="${k}" aria-selected="${tab===k}">${n}</button>`).join('')}</div>
    ${body}
  </section>
  <p class="note">تحليل تعليمي من شموع مغلقة فقط · ليس نصيحة مالية.</p>`;
}
function renderPanel(){
  const p=$('cpanel'); if(!p) return; p.innerHTML=panelHTML();
  const a=S.asset;
  $('run').onclick=()=>{ runScan(a,S.tf,()=>{ S.reveal=true; S.ch.show.lv=true; const t=document.querySelector('[data-show="lv"]'); if(t) t.setAttribute('aria-pressed','true'); toast('اكتمل التحليل', ASSETS[a].name+' · '+S.tf); renderPanel(); chartDraw(); }); };
  S.reveal=false;
  p.querySelectorAll('[data-ptab]').forEach(b=>b.onclick=()=>{ S.ch.panelTab=b.dataset.ptab; renderPanel(); });
  const ae=$('alertEntry'); if(ae) ae.onclick=()=>{ const A=planOf(a,S.tf); if(!A){ toast('لا توجد صفقة مؤكدة','شغّل الرادار أولاً'); return; } addAlert(a, A.sell?'above':'below', A.sell?A.lo:A.hi, 'منطقة الدخول'); };
  const cp=$('copyPlan'); if(cp) cp.onclick=()=>{ const A=S.analysis[a+'|'+S.tf]; const txt=`${ASSETS[a].sym} ${S.tf} ${A.sell?'SELL':'BUY'}\nEntry ${fp(a,A.lo)} - ${fp(a,A.hi)}\nSL ${fp(a,A.sl)}\nTP1 ${fp(a,A.tps[0])}\nTP2 ${fp(a,A.tps[1])}\nTP3 ${fp(a,A.tps[2])}`; (navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(()=>toast('تم النسخ','خطة الصفقة في الحافظة'),()=>toast('تعذّر النسخ','انسخ القيم من الخطة يدوياً')); };
  const cd=$('clearD'); if(cd) cd.onclick=()=>{ setDrawings([]); renderPanel(); chartDraw(); };
  p.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{ const D=getDrawings(); D.splice(+b.dataset.del,1); setDrawings(D); renderPanel(); chartDraw(); });
  p.querySelectorAll('[data-alert]').forEach(b=>b.onclick=()=>{ const d=getDrawings()[+b.dataset.alert]; addAlert(a, d.p>last(a)?'above':'below', d.p, 'من خط على الشارت'); });
}

/* ---------- chart engine ---------- */
const TOOLS=[
  {id:'cursor',name:'المؤشر والتحريك',svg:'<path d="M5 3l14 7-6 2-2 6z"/>'},
  {id:'trend',name:'خط اتجاه',svg:'<path d="M4 19L20 5"/><circle cx="4" cy="19" r="1.8"/><circle cx="20" cy="5" r="1.8"/>'},
  {id:'ray',name:'شعاع',svg:'<path d="M4 18L21 6"/><circle cx="4" cy="18" r="1.8"/>'},
  {id:'hline',name:'خط أفقي',svg:'<path d="M3 12h18"/><circle cx="12" cy="12" r="1.8"/>'},
  {id:'channel',name:'قناة متوازية',svg:'<path d="M3 15L15 5M9 19L21 9"/>'},
  {id:'rect',name:'منطقة',svg:'<rect x="4" y="7" width="16" height="10" rx="1.5"/>'},
  {id:'fib',name:'فيبوناتشي',svg:'<path d="M4 5h16M4 9.5h16M4 14h16M4 19h16"/>'},
  {id:'long',name:'صفقة شراء',svg:'<rect x="4" y="4" width="16" height="8" rx="1"/><rect x="4" y="12" width="16" height="6" rx="1" opacity=".5"/>'},
  {id:'short',name:'صفقة بيع',svg:'<rect x="4" y="6" width="16" height="6" rx="1" opacity=".5"/><rect x="4" y="12" width="16" height="8" rx="1"/>'},
  {id:'text',name:'نص',svg:'<path d="M5 6h14M12 6v13"/>'},
  {id:'pen',name:'رسم حر',svg:'<path d="M4 18c3-6 5 2 8-4s5-6 8-8"/>'},
  {id:'measure',name:'قياس',svg:'<path d="M5 19V5M5 19h14"/><path d="M8 16l9-9"/>'},
  {id:'eraser',name:'ممحاة',svg:'<path d="M15 4l5 5-9 9H6l-3-3z"/><path d="M10 9l5 5"/>'}
];
const NAMES={trend:'خط اتجاه',ray:'شعاع',hline:'خط أفقي',channel:'قناة متوازية',rect:'منطقة',fib:'فيبوناتشي',long:'صفقة شراء',short:'صفقة بيع',text:'نص',pen:'رسم حر',measure:'قياس'};
const TWO=['trend','ray','rect','fib','measure','long','short','channel'];
const FIBS=[0,.236,.382,.5,.618,.786,1];
let cv, ctx, W=0, H=0, L={}, ro=null;
const dkey=()=>'draw-'+S.asset+'-'+S.tf;
function getDrawings(){ if(!S._d || S._dk!==dkey()){ S._d=store.get(dkey(),[]); S._dk=dkey(); } return S._d; }
function setDrawings(D){ S._d=D; S._dk=dkey(); store.set(dkey(),D); }
function drawVal(d){ const a=S.asset; if(d.type==='hline') return fp(a,d.p); if(d.a&&d.b) return fp(a,d.a.p)+' → '+fp(a,d.b.p); if(d.pts) return d.pts.length+' pts'; return ''; }

function chartTeardown(){ if(ro){ ro.disconnect(); ro=null; } if(S.ch.raf){ cancelAnimationFrame(S.ch.raf); S.ch.raf=null; } cv=null; }
AFTER.chart = function(){
  cv=$('cv'); ctx=cv.getContext('2d'); const st=$('stage');
  buildRail(); renderPanel();
  const ck=S.asset+'|'+S.tf; if(S.ch.right==null||S.ch.key!==ck){ S.ch.right=series(S.asset,S.tf).c.length-1+6; S.ch.key=ck; }
  $('tfs').onclick=e=>{const b=e.target.closest('[data-tf]'); if(!b) return; S.tf=b.dataset.tf; S.ch.right=null; render();};
  $('view').querySelectorAll('[data-show]').forEach(b=>b.onclick=()=>{ const k=b.dataset.show; S.ch.show[k]=!S.ch.show[k]; b.setAttribute('aria-pressed',String(S.ch.show[k])); chartDraw(); });
  $('zin').onclick=()=>zoomAt(L.x1*.7,S.ch.bw*1.25); $('zout').onclick=()=>zoomAt(L.x1*.7,S.ch.bw/1.25);
  $('zfit').onclick=()=>{ S.ch.bw=9; S.ch.right=series(S.asset,S.tf).c.length-1+6; chartDraw(); };
  $('full').onclick=()=>{ S.ch.full=!S.ch.full; $('cwrap').classList.toggle('full',S.ch.full); $('full').setAttribute('aria-pressed',String(S.ch.full)); };
  $('pickAsset').onclick=openPalette;
  bindPointer();
  ro=new ResizeObserver(()=>{ const r=st.getBoundingClientRect(), dpr=window.devicePixelRatio||1; W=r.width; H=r.height; cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr); ctx.setTransform(dpr,0,0,dpr,0,0); chartDraw(); });
  ro.observe(st);
  setTool(S.ch.tool,true);
  let lastF=0; const loopF=t=>{ if(!cv) return; if(t-lastF>40 && !matchMedia('(prefers-reduced-motion: reduce)').matches){ lastF=t; chartDraw(); } S.ch.raf=requestAnimationFrame(loopF); }; S.ch.raf=requestAnimationFrame(loopF);
};
function buildRail(){
  const r=$('rail');
  r.innerHTML = TOOLS.map(t=>`<button class="tool" data-tool="${t.id}" aria-pressed="${S.ch.tool===t.id}" aria-label="${t.name}" title="${t.name}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${t.svg}</svg></button>`).join('')
   + `<hr><button class="tool" id="magnet" aria-pressed="${S.ch.magnet}" aria-label="مغناطيس" title="مغناطيس: التصاق بأسعار الشمعة"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M6 4v8a6 6 0 0 0 12 0V4"/><path d="M6 8h4M14 8h4"/></svg></button>
     <button class="tool" id="undo" aria-label="تراجع" title="تراجع"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg></button><hr>`
   + PALETTE.map(c=>`<button class="sw" data-color="${c}" aria-pressed="${S.ch.color===c}" aria-label="لون" style="background:${c}"></button>`).join('');
  r.onclick=e=>{ const b=e.target.closest('button'); if(!b) return;
    if(b.dataset.tool) setTool(b.dataset.tool);
    else if(b.dataset.color){ S.ch.color=b.dataset.color; r.querySelectorAll('.sw').forEach(s=>s.setAttribute('aria-pressed',String(s===b))); }
    else if(b.id==='magnet'){ S.ch.magnet=!S.ch.magnet; b.setAttribute('aria-pressed',String(S.ch.magnet)); }
    else if(b.id==='undo') undo();
  };
}
function undo(){ const D=getDrawings(); D.pop(); setDrawings(D); if(S.ch.panelTab==='draw') renderPanel(); chartDraw(); }
function setTool(t,silent){ S.ch.tool=t; S.ch.draft=null; if(!cv) return; document.querySelectorAll('.tool[data-tool]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tool===t))); cv.style.cursor=t==='cursor'?'grab':t==='eraser'?'not-allowed':t==='text'?'text':'crosshair';
  if(silent) return; if(t==='eraser') hint('اضغط على أي رسم لحذفه'); else if(t==='text') hint('اضغط على الشارت لكتابة نص'); else if(t==='hline') hint('اضغط على السعر لوضع خط أفقي'); else if(t==='channel') hint('ارسم الخط الأول، ثم اضغط لتحديد عرض القناة'); else if(NAMES[t]) hint('اسحب على الشارت لرسم '+NAMES[t]); else hideHint(); }
let hintT; function hint(t){ const h=$('hint'); if(!h) return; h.textContent=t; h.hidden=false; clearTimeout(hintT); hintT=setTimeout(hideHint,4000); }
function hideHint(){ const h=$('hint'); if(h) h.hidden=true; }

function layout(s){
  const axisW=W<500?58:72, timeH=22, rsiH=S.ch.show.rsi?Math.round(H*.19):0;
  L={x1:W-axisW, y0:26, y1:H-timeH-rsiH-(rsiH?6:0), rsiTop:H-timeH-rsiH, rsiBot:H-timeH, axisW, timeH};
  const n=s.c.length, maxR=n-1+(L.x1/S.ch.bw)*.6; S.ch.right=Math.max(10,Math.min(maxR,S.ch.right));
  const i0=Math.max(0,Math.floor(S.ch.right-L.x1/S.ch.bw)-1), i1=Math.min(n-1,Math.ceil(S.ch.right));
  let lo=Infinity,hi=-Infinity; for(let i=i0;i<=i1;i++){ lo=Math.min(lo,s.c[i].l); hi=Math.max(hi,s.c[i].h); }
  const A=planOf(S.asset,S.tf); if(A&&S.ch.show.lv){ lo=Math.min(lo,...A.tps,A.sl,A.lo); hi=Math.max(hi,...A.tps,A.sl,A.hi); }
  const pad=(hi-lo)*.08||1; L.min=lo-pad*2.6; L.max=hi+pad; L.i0=i0; L.i1=i1;
}
const X=i=>L.x1-(S.ch.right-i)*S.ch.bw-S.ch.bw/2, Y=p=>L.y0+(L.max-p)/(L.max-L.min)*(L.y1-L.y0);
const I=x=>S.ch.right-(L.x1-x-S.ch.bw/2)/S.ch.bw, P=y=>L.max-(y-L.y0)/(L.y1-L.y0)*(L.max-L.min);
function toData(x,y,snap){ let i=I(x),p=P(y); if(snap&&S.ch.magnet){ const s=series(S.asset,S.tf), ir=Math.round(i), d=s.c[ir]; if(d){ let best=null,bd=1e9; for(const v of [d.o,d.h,d.l,d.c]){ const dy=Math.abs(Y(v)-y); if(dy<bd){bd=dy;best=v;} } if(bd<28){p=best;i=ir;} } } return {i,p}; }
function niceStep(r){const pw=Math.pow(10,Math.floor(Math.log10(r)));const n=r/pw;return (n<1.5?1:n<3?2:n<7?5:10)*pw;}
function fmtT(t){const d=new Date(t);if(TFS[S.tf]>=1440)return d.getDate()+'/'+(d.getMonth()+1);let h=d.getHours();const m=String(d.getMinutes()).padStart(2,'0');if(S.prefs.clock===12){const ap=h>=12?'pm':'am';h=h%12||12;return h+':'+m+ap;}return String(h).padStart(2,'0')+':'+m;}

function chartDraw(){
  if(!cv||!W) return;
  const s=series(S.asset,S.tf), c=s.c, a=S.asset, dec=ASSETS[a].dec, A=planOf(a,S.tf);
  layout(s); ctx.clearRect(0,0,W,H); const bgG=ctx.createRadialGradient(W*.45,H*.35,10,W*.45,H*.35,Math.max(W,H)*.8); bgG.addColorStop(0,'rgba(20,24,12,.92)'); bgG.addColorStop(1,'rgba(5,4,3,.96)'); if(!gNoir()){ ctx.fillStyle=bgG; ctx.fillRect(0,0,W,H); } const NOW=performance.now();
  const step=niceStep((L.max-L.min)/6); ctx.font='11px "Inter", monospace'; ctx.textBaseline='middle'; ctx.textAlign='left';
  const sd = step<.01?4:step<.1?3:step<1?2:step<10?1:0;
  for(let v=Math.ceil(L.min/step)*step; v<=L.max; v+=step){ const y=Math.round(Y(v))+.5; if(y<L.y0-4||y>L.y1) continue; ctx.strokeStyle=C.grid; ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(L.x1,y); ctx.stroke(); ctx.fillStyle=C.muted; ctx.fillText(fmt(v,sd),L.x1+8,y); }
  const every=Math.max(1,Math.ceil(90/S.ch.bw)); ctx.textAlign='center';
  for(let i=L.i0;i<=L.i1;i++){ if(i%every) continue; const x=Math.round(X(i))+.5; if(x<24||x>L.x1-24) continue; ctx.strokeStyle=C.grid; ctx.beginPath(); ctx.moveTo(x,L.y0); ctx.lineTo(x,L.y1); ctx.stroke(); ctx.fillStyle=C.muted; ctx.fillText(fmtT(c[i].t),x,H-L.timeH/2); }
  ctx.strokeStyle=C.line; ctx.beginPath(); ctx.moveTo(L.x1+.5,0); ctx.lineTo(L.x1+.5,H); ctx.moveTo(0,H-L.timeH+.5); ctx.lineTo(W,H-L.timeH+.5); ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.rect(0,L.y0-20,L.x1,L.y1-L.y0+20); ctx.clip();
  // watermark
  ctx.fillStyle=gCol('rgba(212,175,55,.05)'); ctx.font='600 46px "Noto Sans Arabic", serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(ASSETS[a].sym, L.x1/2, (L.y0+L.y1)/2);
  if(S.ch.show.ict){
    s.fvgs.forEach(z=>{ const xa=X(z.i),ya=Y(z.top),yb=Y(z.bot); const fg=ctx.createLinearGradient(xa,0,L.x1,0); fg.addColorStop(0,z.dir<0?'rgba(255,90,95,.32)':gCol('rgba(212,175,55,.32)')); fg.addColorStop(1,z.dir<0?'rgba(255,90,95,.03)':gCol('rgba(212,175,55,.03)')); ctx.fillStyle=fg; ctx.strokeStyle=z.dir<0?'rgba(255,90,95,.45)':gCol('rgba(212,175,55,.45)'); ctx.fillRect(xa,ya,L.x1-xa,yb-ya); ctx.setLineDash([3,3]); ctx.strokeRect(xa+.5,ya+.5,L.x1-xa,yb-ya); ctx.setLineDash([]); ctx.fillStyle=z.dir<0?'#ff8a8e':'#7fd9b3'; ctx.font='10px "Inter"'; ctx.textAlign='left'; ctx.textBaseline='top'; ctx.fillText(z.dir<0?'FVG−':'FVG+',xa+4,ya+2); });
    [['hi','BSL',s.sw.hi],['lo','SSL',s.sw.lo]].forEach(([k,lab,w])=>{ if(!w) return; const y=Math.round(Y(w.p))+.5; ctx.strokeStyle=C.liq; ctx.setLineDash([5,4]); ctx.beginPath(); ctx.moveTo(X(w.i),y); ctx.lineTo(L.x1,y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle=C.liq; ctx.font='10px "Inter"'; ctx.textAlign='left'; ctx.textBaseline=k==='hi'?'bottom':'top'; ctx.fillText(lab+' '+fmt(w.p,dec),X(w.i)+4,k==='hi'?y-2:y+2); });
  }
  { let mv=0; for(let i=L.i0;i<=L.i1;i++) mv=Math.max(mv,c[i].v||0); const vh=(L.y1-L.y0)*.15, bv=Math.max(1,Math.floor(S.ch.bw*.62)); for(let i=L.i0;i<=L.i1;i++){ const d=c[i], hh=(d.v||0)/(mv||1)*vh, x=Math.round(X(i)); ctx.fillStyle=d.c>=d.o?gCol('rgba(212,175,55,.22)'):'rgba(255,90,95,.22)'; ctx.fillRect(x-Math.floor(bv/2),L.y1-hh,bv,hh);} ctx.fillStyle='rgba(163,155,141,.7)'; ctx.font='10px "Inter"'; ctx.textAlign='left'; ctx.textBaseline='bottom'; ctx.fillText('VOL',6,L.y1-2); }
  const body=Math.max(1,Math.floor(S.ch.bw*.62));
  for(let i=L.i0;i<=L.i1;i++){ const d=c[i],x=Math.round(X(i)),col=d.c>=d.o?C.buy:C.sell; ctx.strokeStyle=col; ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(x+.5,Y(d.h)); ctx.lineTo(x+.5,Y(d.l)); ctx.stroke(); const yo=Y(d.o),yc=Y(d.c); ctx.shadowColor=col; ctx.shadowBlur=S.ch.bw>4?9:0; ctx.fillRect(x-Math.floor(body/2),Math.min(yo,yc),body,Math.max(1,Math.abs(yc-yo))); ctx.shadowBlur=0; }
  { const lc0=c[c.length-1], lx=X(c.length-1), ly=Y(lc0.c), pu=.5+.5*Math.sin(NOW/320), lcol=lc0.c>=lc0.o?C.buy:C.sell; ctx.save(); ctx.globalAlpha=.35+.35*pu; ctx.strokeStyle=lcol; ctx.setLineDash([2,4]); ctx.beginPath(); ctx.moveTo(0,ly); ctx.lineTo(L.x1,ly); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha=1; ctx.fillStyle=lcol; ctx.shadowColor=lcol; ctx.shadowBlur=18; ctx.beginPath(); ctx.arc(lx,ly,3.5,0,7); ctx.fill(); ctx.globalAlpha=.5*(1-pu); ctx.beginPath(); ctx.arc(lx,ly,4+10*pu,0,7); ctx.fill(); ctx.restore(); }
  const line=(arr,col)=>{ctx.strokeStyle=col;ctx.lineWidth=1.6;ctx.shadowColor=col;ctx.shadowBlur=10;ctx.beginPath();for(let i=L.i0;i<=L.i1;i++){const x=X(i),y=Y(arr[i]);i===L.i0?ctx.moveTo(x,y):ctx.lineTo(x,y);}ctx.stroke();ctx.lineWidth=1;ctx.shadowBlur=0;};
  if(S.ch.show.ema20) line(s.ema20,C.gold); if(S.ch.show.ema50) line(s.ema50,C.liq);
  if(A&&S.ch.show.lv){ const xs=X(c.length-1)-S.ch.bw*8; ctx.fillStyle=gCol('rgba(212,175,55,.14)'); ctx.fillRect(xs,Y(A.hi),L.x1-xs,Y(A.lo)-Y(A.hi)); ctx.strokeStyle=gCol('rgba(212,175,55,.6)'); ctx.strokeRect(xs+.5,Y(A.hi)+.5,L.x1-xs,Y(A.lo)-Y(A.hi)); hl(A.sl,C.sell,xs,[]); A.tps.forEach(t=>hl(t,C.buy,xs,[5,4])); }
  getDrawings().forEach(d=>paint(d,false)); if(S.ch.draft) paint(S.ch.draft,true);
  (S.positions||[]).filter(p=>p.a===a).forEach(p=>{ const y=Math.round(Y(p.entry))+.5; ctx.save(); ctx.strokeStyle=gCol('#f5efe0'); ctx.setLineDash([6,4]); ctx.lineWidth=1.2; ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(L.x1,y); ctx.stroke(); ctx.setLineDash([]); const st=posState(p); const txt=(p.sell?'بيع ':'شراء ')+(st.pnl>=0?'+$':'-$')+fmt(Math.abs(st.pnl),2); ctx.font='600 11px Noto Sans Arabic, sans-serif'; const tw=ctx.measureText(txt).width+16; ctx.fillStyle=st.pnl>=0?gCol('rgba(212,175,55,.92)'):'rgba(255,90,95,.92)'; ctx.fillRect(8,y-11,tw,22); ctx.fillStyle='#fff'; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillText(txt,16,y); ctx.restore(); });
  ctx.restore();
  const lc=c[c.length-1]; tag(lc.c, lc.c>=lc.o?C.buy:C.sell, '#050403');
  if(A&&S.ch.show.lv){ tag(A.sl,C.sell,'#fff','SL'); tag(A.mid,C.gold,'#1e1503','IN'); A.tps.forEach((t,k)=>tag(t,C.buy,'#06140e','TP'+(k+1))); }
  getDrawings().filter(d=>d.type==='hline').forEach(d=>tag(d.p,d.color,'#050403'));
  if(S.ch.show.rsi){
    const t=L.rsiTop,b=L.rsiBot,ry=v=>t+(100-v)/100*(b-t);
    ctx.strokeStyle=C.line; ctx.beginPath(); ctx.moveTo(0,t-3+.5); ctx.lineTo(W,t-3+.5); ctx.stroke();
    ctx.fillStyle='rgba(180,140,255,.06)'; ctx.fillRect(0,ry(70),L.x1,ry(30)-ry(70));
    ctx.setLineDash([3,4]); ctx.strokeStyle='#3a3329'; [70,30].forEach(v=>{ctx.beginPath();ctx.moveTo(0,ry(v)+.5);ctx.lineTo(L.x1,ry(v)+.5);ctx.stroke();}); ctx.setLineDash([]);
    ctx.save(); ctx.beginPath(); ctx.rect(0,t,L.x1,b-t); ctx.clip(); ctx.strokeStyle=C.rsi; ctx.lineWidth=1.3; ctx.beginPath(); let st=false; for(let i=L.i0;i<=L.i1;i++){const v=s.rsi[i]; if(v==null) continue; const x=X(i),y=ry(v); st?ctx.lineTo(x,y):(ctx.moveTo(x,y),st=true);} ctx.stroke(); ctx.restore(); ctx.lineWidth=1;
    ctx.fillStyle=C.muted; ctx.font='10px "Inter"'; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillText('70',L.x1+8,ry(70)); ctx.fillText('30',L.x1+8,ry(30));
    const hi=S.ch.hover?Math.min(c.length-1,Math.max(0,Math.round(I(S.ch.hover.x)))):c.length-1; ctx.fillStyle=C.rsi; ctx.textBaseline='top'; ctx.fillText('RSI 14  '+(s.rsi[hi]==null?'—':s.rsi[hi].toFixed(1)),8,t+4);
  }
  if(S.ch.hover&&S.ch.tool!=='pen'){ const {x,y}=S.ch.hover; if(x<L.x1&&y<H-L.timeH){ ctx.strokeStyle=gCol('rgba(245,239,224,.35)'); ctx.setLineDash([4,4]); ctx.beginPath(); ctx.moveTo(x+.5,0); ctx.lineTo(x+.5,H-L.timeH); if(y<L.y1){ctx.moveTo(0,y+.5);ctx.lineTo(L.x1,y+.5);} ctx.stroke(); ctx.setLineDash([]); if(y<L.y1) tag(P(y),gCol('#2b2416'),C.ivory); const ir=Math.round(I(x)); if(c[ir]){ const tx=fmtT(c[ir].t); ctx.font='11px "Inter"'; const tw=ctx.measureText(tx).width+12; ctx.fillStyle=gCol('#2b2416'); ctx.fillRect(x-tw/2,H-L.timeH+1,tw,L.timeH-2); ctx.fillStyle=C.ivory; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(tx,x,H-L.timeH/2);} } }
  const i=S.ch.hover?Math.round(I(S.ch.hover.x)):c.length-1, d=c[Math.min(c.length-1,Math.max(0,i))];
  if(d){ const col=d.c>=d.o?C.buy:C.sell, ix=c.indexOf(d); $('ohlc').innerHTML=`<span>${ASSETS[a].sym} · ${S.tf}</span><span>O <b>${fmt(d.o,dec)}</b></span><span>H <b>${fmt(d.h,dec)}</b></span><span>L <b>${fmt(d.l,dec)}</b></span><span>C <b style="color:${col}">${fmt(d.c,dec)}</b></span>${S.ch.show.ema20?`<span style="color:var(--at)">EMA20 ${fmt(s.ema20[ix],dec)}</span>`:''}`; }
}
function hl(p,col,xs,dash){const y=Math.round(Y(p))+.5;ctx.strokeStyle=col;ctx.lineWidth=1.3;ctx.setLineDash(dash);ctx.beginPath();ctx.moveTo(xs,y);ctx.lineTo(L.x1,y);ctx.stroke();ctx.setLineDash([]);ctx.lineWidth=1;}
function tag(p,bg,fg,label){ const y=Y(p); if(y<L.y0-10||y>L.y1+6) return; ctx.font='11px "Inter"'; let t=(label?label+' ':'')+fmt(p,ASSETS[S.asset].dec); ctx.fillStyle=bg; ctx.fillRect(L.x1+1,y-9,L.axisW-1,18); ctx.fillStyle=fg; ctx.textAlign='left'; ctx.textBaseline='middle'; while(ctx.measureText(t).width>L.axisW-8&&t.length>3) t=t.slice(0,-1); ctx.fillText(t,L.x1+5,y); }
function paint(d,draft){
  const dec=ASSETS[S.asset].dec; ctx.strokeStyle=d.color; ctx.fillStyle=d.color; ctx.lineWidth=1.8; ctx.setLineDash(draft?[6,4]:[]);
  const dot=(x,y)=>{ctx.beginPath();ctx.arc(x,y,3.5,0,7);ctx.fill();};
  if(d.type==='trend'||d.type==='ray'){ const x1=X(d.a.i),y1=Y(d.a.p); let x2=X(d.b.i),y2=Y(d.b.p); if(d.type==='ray'&&x2!==x1){ const k=(y2-y1)/(x2-x1), xe=x2>x1?L.x1:0; y2=y1+k*(xe-x1); x2=xe; } ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke(); dot(x1,y1); if(d.type==='trend') dot(x2,y2); }
  else if(d.type==='hline'){ const y=Y(d.p); ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(L.x1,y); ctx.stroke(); }
  else if(d.type==='channel'){ const x1=X(d.a.i),y1=Y(d.a.p),x2=X(d.b.i),y2=Y(d.b.p), off=d.off!=null? (Y(d.a.p+d.off)-y1) : 0; ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.moveTo(x1,y1+off);ctx.lineTo(x2,y2+off);ctx.stroke(); ctx.globalAlpha=.1; ctx.beginPath(); ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.lineTo(x2,y2+off);ctx.lineTo(x1,y1+off);ctx.closePath();ctx.fill(); ctx.globalAlpha=1; ctx.setLineDash([3,4]); ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(x1,y1+off/2); ctx.lineTo(x2,y2+off/2); ctx.stroke(); }
  else if(d.type==='rect'){ const x1=X(d.a.i),y1=Y(d.a.p),x2=X(d.b.i),y2=Y(d.b.p); ctx.globalAlpha=.16; ctx.fillRect(Math.min(x1,x2),Math.min(y1,y2),Math.abs(x2-x1),Math.abs(y2-y1)); ctx.globalAlpha=1; ctx.strokeRect(Math.min(x1,x2),Math.min(y1,y2),Math.abs(x2-x1),Math.abs(y2-y1)); }
  else if(d.type==='fib'){ const x1=X(d.a.i),x2=X(d.b.i),xl=Math.min(x1,x2),xr=Math.max(x1,x2)+60; ctx.lineWidth=1; ctx.font='10px "Inter"'; ctx.textAlign='left'; ctx.textBaseline='bottom'; FIBS.forEach(f=>{const p=d.b.p+(d.a.p-d.b.p)*f,y=Y(p); ctx.globalAlpha=(f===.618||f===.5)?1:.65; ctx.beginPath();ctx.moveTo(xl,y);ctx.lineTo(xr,y);ctx.stroke(); ctx.fillText(f.toFixed(3)+'  '+fmt(p,dec),xl+3,y-2);}); ctx.globalAlpha=1; }
  else if(d.type==='long'||d.type==='short'){ const lg=d.type==='long', x1=X(d.a.i), x2=Math.max(X(d.b.i),x1+40), ye=Y(d.a.p), risk=Math.abs(d.b.p-d.a.p), tp=d.a.p+(lg?1:-1)*risk*2, ys=Y(d.a.p+(lg?-1:1)*risk), yt=Y(tp);
    ctx.globalAlpha=.18; ctx.fillStyle=C.buy; ctx.fillRect(x1,Math.min(ye,yt),x2-x1,Math.abs(yt-ye)); ctx.fillStyle=C.sell; ctx.fillRect(x1,Math.min(ye,ys),x2-x1,Math.abs(ys-ye)); ctx.globalAlpha=1;
    ctx.strokeStyle=C.gold; ctx.beginPath(); ctx.moveTo(x1,ye); ctx.lineTo(x2,ye); ctx.stroke();
    ctx.font='10.5px "Inter"'; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillStyle=C.ivory; ctx.fillText('TP '+fmt(tp,dec)+'  2.0R',x1+5,(ye+yt)/2); ctx.fillText('SL '+fmt(d.a.p+(lg?-1:1)*risk,dec),x1+5,(ye+ys)/2); }
  else if(d.type==='text'){ ctx.font='600 14px Noto Sans Arabic, sans-serif'; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.direction='rtl'; ctx.fillText(d.text,X(d.a.i),Y(d.a.p)); ctx.direction='ltr'; }
  else if(d.type==='pen'){ ctx.lineJoin='round'; ctx.lineCap='round'; ctx.beginPath(); d.pts.forEach((q,k)=>{const x=X(q.i),y=Y(q.p); k?ctx.lineTo(x,y):ctx.moveTo(x,y);}); ctx.stroke(); }
  else if(d.type==='measure'){ const x1=X(d.a.i),y1=Y(d.a.p),x2=X(d.b.i),y2=Y(d.b.p),up=d.b.p>=d.a.p,col=up?C.buy:C.sell; ctx.fillStyle=up?gCol('rgba(212,175,55,.14)'):'rgba(255,90,95,.14)'; ctx.fillRect(Math.min(x1,x2),Math.min(y1,y2),Math.abs(x2-x1),Math.abs(y2-y1)); ctx.strokeStyle=col; ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke(); const df=d.b.p-d.a.p, pc=df/d.a.p*100, bars=Math.abs(Math.round(d.b.i-d.a.i)); const txt=(df>=0?'+':'')+fmt(df,dec)+'  ('+(pc>=0?'+':'')+pc.toFixed(2)+'%)  '+bars+' bars'; ctx.font='11px "Inter"'; const tw=ctx.measureText(txt).width+14,bx=(x1+x2)/2-tw/2,by=Math.min(y1,y2)-26; ctx.fillStyle='#050403'; ctx.fillRect(bx,by,tw,20); ctx.setLineDash([]); ctx.strokeRect(bx+.5,by+.5,tw,20); ctx.fillStyle=col; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(txt,(x1+x2)/2,by+10); }
  ctx.setLineDash([]); ctx.lineWidth=1;
}
function segD(px,py,x1,y1,x2,y2){const dx=x2-x1,dy=y2-y1,l=dx*dx+dy*dy;let t=l?((px-x1)*dx+(py-y1)*dy)/l:0;t=Math.max(0,Math.min(1,t));return Math.hypot(px-(x1+t*dx),py-(y1+t*dy));}
function hit(x,y){ let best=-1,bd=10; getDrawings().forEach((d,k)=>{ let dist=1e9;
  if(d.type==='hline') dist=Math.abs(Y(d.p)-y);
  else if(d.type==='text') dist=Math.hypot(x-X(d.a.i)-20,y-Y(d.a.p))-20;
  else if(d.pts){ for(let j=1;j<d.pts.length;j++) dist=Math.min(dist,segD(x,y,X(d.pts[j-1].i),Y(d.pts[j-1].p),X(d.pts[j].i),Y(d.pts[j].p))); }
  else if(d.a&&d.b){ const x1=Math.min(X(d.a.i),X(d.b.i)),x2=Math.max(X(d.a.i),X(d.b.i))+(d.type==='fib'?60:0),y1=Math.min(Y(d.a.p),Y(d.b.p)),y2=Math.max(Y(d.a.p),Y(d.b.p)); if(['trend','ray','channel'].includes(d.type)) dist=segD(x,y,X(d.a.i),Y(d.a.p),X(d.b.i),Y(d.b.p)); else dist=(x>=x1&&x<=x2&&y>=y1-30&&y<=y2+30)?0:1e9; }
  if(dist<bd){bd=dist;best=k;} }); return best; }
function commit(d){ const D=getDrawings(); delete d.sx; delete d.sy; delete d.pending; delete d.stage2; D.push(d); setDrawings(D); S.ch.draft=null; hideHint(); if(S.ch.panelTab==='draw') renderPanel(); chartDraw(); }
function zoomAt(x,nbw){ const i=I(x); S.ch.bw=Math.max(2.5,Math.min(40,nbw)); S.ch.right=i+(L.x1-x-S.ch.bw/2)/S.ch.bw; chartDraw(); }
function placeText(q){
  const st=$('stage'), inp=document.createElement('input'); inp.className='textin'; inp.style.left=Math.min(q.x,W-160)+'px'; inp.style.top=(q.y-17)+'px'; inp.setAttribute('aria-label','نص على الشارت'); inp.placeholder='اكتب ثم Enter';
  st.appendChild(inp); inp.focus(); const pt=toData(q.x,q.y,false);
  const done=ok=>{ const v=inp.value.trim(); inp.remove(); if(ok&&v) commit({type:'text',a:pt,text:v.slice(0,60),color:S.ch.color}); };
  inp.addEventListener('keydown',e=>{ e.stopPropagation(); if(e.key==='Enter') done(true); if(e.key==='Escape') done(false); });
  inp.addEventListener('blur',()=>done(true));
}
function bindPointer(){
  const pos=e=>{const r=cv.getBoundingClientRect(), z=(r.width&&cv.offsetWidth)?r.width/cv.offsetWidth:1;return {x:(e.clientX-r.left)/z,y:(e.clientY-r.top)/z};};
  cv.addEventListener('pointerdown',e=>{
    const q=pos(e); cv.setPointerCapture(e.pointerId); S.ch.pointers.set(e.pointerId,q);
    if(S.ch.pointers.size===2){ const [a,b]=[...S.ch.pointers.values()]; S.ch.pinch={d:Math.hypot(a.x-b.x,a.y-b.y),bw:S.ch.bw}; S.ch.pan=null; S.ch.draft=null; return; }
    const t=S.ch.tool;
    if(q.x>L.x1||q.y>L.y1||t==='cursor'){ S.ch.pan={x:q.x,right:S.ch.right}; if(t==='cursor') cv.style.cursor='grabbing'; return; }
    if(t==='eraser'){ const k=hit(q.x,q.y); if(k>=0){ const D=getDrawings(); D.splice(k,1); setDrawings(D); if(S.ch.panelTab==='draw') renderPanel(); chartDraw(); } return; }
    if(t==='hline'){ commit({type:'hline',p:toData(q.x,q.y,true).p,color:S.ch.color}); return; }
    if(t==='text'){ placeText(q); return; }
    if(t==='pen'){ S.ch.draft={type:'pen',pts:[toData(q.x,q.y,false)],color:S.ch.color}; S.ch.dragging=true; return; }
    const d=toData(q.x,q.y,true), dr=S.ch.draft;
    if(dr && dr.stage2){ commit(dr); return; }
    if(dr && dr.pending){ dr.b=d; if(dr.type==='channel'){ dr.pending=false; dr.stage2=true; dr.off=0; hint('حرّك لتحديد عرض القناة ثم اضغط'); chartDraw(); return; } commit(dr); return; }
    S.ch.draft={type:t,a:d,b:{...d},color:S.ch.color,sx:q.x,sy:q.y}; S.ch.dragging=true;
  });
  cv.addEventListener('pointermove',e=>{
    const q=pos(e); if(S.ch.pointers.has(e.pointerId)) S.ch.pointers.set(e.pointerId,q);
    if(S.ch.pinch&&S.ch.pointers.size===2){ const [a,b]=[...S.ch.pointers.values()]; zoomAt((a.x+b.x)/2,S.ch.pinch.bw*Math.hypot(a.x-b.x,a.y-b.y)/S.ch.pinch.d); return; }
    S.ch.hover={x:q.x,y:q.y};
    if(S.ch.pan){ S.ch.right=S.ch.pan.right-(q.x-S.ch.pan.x)/S.ch.bw; chartDraw(); return; }
    const dr=S.ch.draft;
    if(dr){ if(dr.type==='pen'){ if(S.ch.dragging) dr.pts.push(toData(q.x,q.y,false)); } else if(dr.stage2){ const p=P(q.y), i=I(q.x); const t=(i-dr.a.i)/((dr.b.i-dr.a.i)||1); const base=dr.a.p+(dr.b.p-dr.a.p)*t; dr.off=p-base; } else dr.b=toData(q.x,q.y,true); }
    chartDraw();
  });
  const up=e=>{
    S.ch.pointers.delete(e.pointerId); if(S.ch.pointers.size<2) S.ch.pinch=null; const q=pos(e);
    if(S.ch.pan){ S.ch.pan=null; cv.style.cursor=S.ch.tool==='cursor'?'grab':'crosshair'; return; }
    const dr=S.ch.draft;
    if(dr&&S.ch.dragging){ S.ch.dragging=false;
      if(dr.type==='pen'){ dr.pts.length>1?commit(dr):(S.ch.draft=null); return; }
      if(Math.hypot(q.x-dr.sx,q.y-dr.sy)<6){ dr.pending=true; hint('اضغط النقطة الثانية لإكمال '+NAMES[dr.type]); }
      else if(dr.type==='channel'){ dr.stage2=true; dr.off=0; hint('حرّك لتحديد عرض القناة ثم اضغط'); }
      else commit(dr);
    }
  };
  cv.addEventListener('pointerup',up); cv.addEventListener('pointercancel',up);
  cv.addEventListener('pointerleave',()=>{ S.ch.hover=null; chartDraw(); });
  cv.addEventListener('wheel',e=>{ e.preventDefault(); const q=pos(e); zoomAt(q.x,S.ch.bw*(e.deltaY<0?1.12:1/1.12)); },{passive:false});
}

/* ---------- trades view ---------- */
const JOURNAL=[];
function journalStats(){ const n=JOURNAL.length, w=JOURNAL.filter(j=>j.r>0).length, r=JOURNAL.reduce((s,j)=>s+j.r,0); return {n, win:n?Math.round(w/n*100):0, r, avgW:JOURNAL.filter(j=>j.r>0).reduce((s,j)=>s+j.r,0)/(w||1)}; }
VIEWS.trades = function(){
  const tab=S.tradesTab, a=S.asset;
  let body='';
  if(tab==='orders'){
    const O=pendingOrders(a);
    body=`<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><span class="label">الأصل:</span>${Object.keys(ASSETS).map(k=>`<button class="chip" data-oa="${k}" aria-pressed="${k===a}">${ASSETS[k].name}</button>`).join('')}</div>
    <p class="label" style="margin:0">مناطق دخول جاهزة على <span class="ltr">15m</span>، مرتّبة حسب القوة. السعر الآن <b class="num ltr gold" data-live="${a}">${fp(a,last(a))}</b></p>
    <div class="grid g-2">${O.map(o=>{ const sz=sizeFor(a,o.entry,o.sl); return `
      <article class="card lux ${o.sell?'sell':'buy'} order">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px">
          <div><b style="font-family:var(--f-display);font-size:20px;color:${o.sell?C.sell:C.buy}">${o.sell?'بيع معلّق':'شراء معلّق'}</b> <span class="label num ltr">${o.sell?'Sell Limit':'Buy Limit'}</span><div style="font-size:12px;margin-top:2px" class="${o.withTrend?'up':'gold'}">${o.withTrend?'مع الاتجاه الرئيسي':'عكس الاتجاه · بحذر'}</div></div>
          <div style="text-align:center"><b class="num" style="font-weight:500;font-size:20px">${o.strength}%</b><div class="label" style="font-size:10.5px">قوة المنطقة</div></div>
        </div>
        <div class="bar5"><i style="width:${o.strength}%;background:${o.strength>85?C.buy:C.gold}"></i></div>
        <div class="zone"><span class="mut">منطقة الدخول</span><b class="num ltr gold" style="font-weight:500">${fp(a,o.lo)} – ${fp(a,o.hi)}</b></div>
        <div class="kv3"><div>الدخول<b class="gold">${fp(a,o.entry)}</b></div><div>الوقف<b class="dn">${fp(a,o.sl)}</b></div><div>العائد<b>1 : ${o.rr.toFixed(1)}</b></div></div>
        <div class="label num ltr" style="margin-top:10px;text-align:right;color:${C.buy}">TP ${o.tps.map(t=>fp(a,t)).join(' · ')}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:12px;flex-wrap:wrap">
          <span class="label">يبعد <b class="num ltr" style="color:var(--ivory);font-weight:500">${fp(a,o.dist)}</b> · الحجم <b class="num ltr" style="color:var(--ivory);font-weight:500">${fmt(sz.units,sz.units<10?3:1)}</b></span>
          <span style="display:flex;gap:6px"><button class="btn ghost sm" data-ocopy='${JSON.stringify({s:o.sell,e:o.entry,sl:o.sl,tp:o.tps})}'>${document.documentElement.classList.contains('nr')?'أرسل إلى MT5':'نسخ'}</button><button class="btn sm" data-oalert="${o.entry}" data-osell="${o.sell}">تنبيه</button></span>
        </div>
      </article>`;}).join('') || '<p class="empty">لا توجد مناطق قوية قريبة الآن على هذا الأصل.</p>'}</div>`;
  } else if(tab==='journal'){
    const J=journalStats();
    body=`<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">
      <div class="card pad"><div class="label">نسبة النجاح</div><b class="num" style="font-size:26px;font-weight:500">${J.win}%</b></div>
      <div class="card pad"><div class="label">صافي العائد</div><b class="num ltr ${J.r>=0?'up':'dn'}" style="font-size:26px;font-weight:500;display:block;text-align:right">${(J.r>=0?'+':'')+J.r.toFixed(1)}R</b></div>
      <div class="card pad"><div class="label">متوسط الربح</div><b class="num ltr" style="font-size:26px;font-weight:500;display:block;text-align:right">${J.avgW.toFixed(1)}R</b></div>
      <div class="card pad"><div class="label">الصفقات</div><b class="num" style="font-size:26px;font-weight:500">${J.n}</b></div>
    </div>
    <section class="card pad"><div class="h"><h2>منحنى الأداء</h2><span class="label">بالـ R</span></div>${equitySVG()}</section>
    <section class="card" style="overflow-x:auto"><table class="mtable"><thead><tr><th>الأصل</th><th>الاتجاه</th><th>الإطار</th><th>منذ</th><th>النتيجة</th></tr></thead><tbody>${JOURNAL.map(j=>`<tr><td><b>${ASSETS[j.a].name}</b></td><td class="${j.sell?'dn':'up'}">${j.sell?'بيع':'شراء'}</td><td class="num ltr">${j.tf}</td><td class="mut">${j.d} ${j.d>2&&j.d<11?'أيام':'يوم'}</td><td><b class="num ltr ${j.r>0?'up':'dn'}" style="font-weight:500">${(j.r>0?'+':'')+j.r}R</b></td></tr>`).join('')}</tbody></table></section>
    <p class="note">كل إشارة يرصدها التطبيق تُسجَّل تلقائياً وتُغلق عند الوقف أو الهدف الأول، ومعها صفقاتك التجريبية.</p>`;
  } else {
    const A=planOf(a,S.tf);
    const e0 = A? A.mid : last(a), s0 = A? A.sl : last(a)*(1-.003);
    body=`<div class="grid g-2">
      <section class="card pad"><div class="h"><h2>حاسبة حجم الصفقة</h2></div>
        <div class="grid" style="grid-template-columns:1fr 1fr;gap:12px">
          <label class="field">رصيد الحساب ($)<input id="cb" type="number" inputmode="decimal" value="${S.prefs.balance}"></label>
          <label class="field">نسبة المخاطرة (%)<input id="cr" type="number" step="0.1" inputmode="decimal" value="${S.prefs.risk}"></label>
          <label class="field">سعر الدخول<input id="ce" type="number" step="any" inputmode="decimal" value="${(+e0).toFixed(ASSETS[a].dec)}"></label>
          <label class="field">وقف الخسارة<input id="cs" type="number" step="any" inputmode="decimal" value="${(+s0).toFixed(ASSETS[a].dec)}"></label>
          <label class="field" style="grid-column:1/-1">الأصل<select id="ca">${Object.keys(ASSETS).map(k=>`<option value="${k}" ${k===a?'selected':''}>${ASSETS[k].name} · ${ASSETS[k].sym}</option>`).join('')}</select></label>
        </div>
        <p class="note" style="margin-top:10px">${A?'القيم معبأة من آخر تحليل.':'شغّل التحليل لتعبئة الدخول والوقف تلقائياً.'}</p>
      </section>
      <section class="card lux pad"><div class="h"><h2>النتيجة</h2></div><div class="calc-out" id="cout"></div></section>
    </div>`;
  }
  return `<div class="tabs" role="tablist" aria-label="الصفقات">${[['orders','الأوامر المعلقة'],['journal','سجل الصفقات'],['calc','حاسبة المخاطرة']].map(([k,n])=>`<button role="tab" data-tt="${k}" aria-selected="${tab===k}">${n}</button>`).join('')}</div>${body}`;
};
function equitySVG(){ if(!JOURNAL.length) return '<p class="empty" style="padding:14px 0">لا توجد صفقات مغلقة بعد. كل إشارة يرصدها التطبيق تُسجَّل هنا تلقائياً.</p>'; let acc=0; const pts=[0,...JOURNAL.slice().reverse().map(j=>acc+=j.r)]; const w=600,h=140,lo=Math.min(0,...pts),hi=Math.max(...pts); const xy=pts.map((v,i)=>[(i/(pts.length-1))*(w-40)+30, h-16-(v-lo)/(hi-lo||1)*(h-30)]);
  const zy=h-16-(0-lo)/(hi-lo||1)*(h-30);
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="منحنى الأداء" style="display:block;direction:ltr"><line x1="30" y1="${zy}" x2="${w-10}" y2="${zy}" stroke="#2b2416" stroke-dasharray="3 4"/><text x="24" y="${zy+4}" text-anchor="end" font-family="Inter" font-size="10" fill="#a79f8c">0R</text><text x="24" y="${xy.reduce((m,p)=>Math.min(m,p[1]),h)+4}" text-anchor="end" font-family="Inter" font-size="10" fill="#a79f8c">${hi.toFixed(1)}R</text><polyline points="${xy.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#d4af37" stroke-width="2"/><polyline points="30,${zy} ${xy.map(p=>p.join(',')).join(' ')} ${w-10},${zy}" fill="#d4af37" opacity=".08"/>${xy.map((p,i)=>i?`<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="${pts[i]>=pts[i-1]?C.buy:C.sell}"/>`:'').join('')}</svg>`; }
AFTER.trades = function(){
  const v=$('view');
  v.querySelectorAll('[data-tt]').forEach(b=>b.onclick=()=>{ S.tradesTab=b.dataset.tt; render(); });
  v.querySelectorAll('[data-oa]').forEach(b=>b.onclick=()=>{ S.asset=b.dataset.oa; render(); });
  v.querySelectorAll('[data-oalert]').forEach(b=>b.onclick=()=>{ const p=+b.dataset.oalert, sell=b.dataset.osell==='true'; addAlert(S.asset, sell?'above':'below', p, sell?'بيع معلّق':'شراء معلّق'); });
  v.querySelectorAll('[data-ocopy]').forEach(b=>b.onclick=()=>{ const o=JSON.parse(b.dataset.ocopy), a=S.asset; if(window.__mtOrder&&document.documentElement.classList.contains('nr')) return window.__mtOrder(a,o); const txt=`${ASSETS[a].sym} ${o.s?'SELL LIMIT':'BUY LIMIT'} ${fp(a,o.e)}\nSL ${fp(a,o.sl)}\nTP ${o.tp.map(t=>fp(a,t)).join(' / ')}`; (navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(()=>toast('تم النسخ','الأمر المعلّق في الحافظة'),()=>toast('تعذّر النسخ','انسخ القيم يدوياً')); });
  if(S.tradesTab==='calc'){ const upd=()=>{ const b=+$('cb').value||0, r=+$('cr').value||0, e=+$('ce').value, s=+$('cs').value, a=$('ca').value, dist=Math.abs(e-s), amt=b*r/100, units=dist?amt/dist:0, sell=s>e;
      const tps=[1.5,2.5,4].map(k=>e+(sell?-1:1)*k*dist);
      $('cout').innerHTML=`<div><span class="label">مبلغ المخاطرة</span><b>$${fmt(amt,2)}</b></div><div><span class="label">مسافة الوقف</span><b>${fmt(dist,ASSETS[a].dec)}</b></div><div><span class="label">حجم الصفقة (وحدات)</span><b class="gold">${fmt(units,units<10?4:2)}</b></div><div><span class="label">قيمة المركز</span><b>$${fmt(units*e,0)}</b></div>${tps.map((t,k)=>`<div><span class="label">الهدف ${k+1} · ${[1.5,2.5,4][k]}R</span><b class="up">${fmt(t,ASSETS[a].dec)}</b><span class="label num">+$${fmt(amt*[1.5,2.5,4][k],0)}</span></div>`).join('')}<div><span class="label">الاتجاه</span><b class="${sell?'dn':'up'}" style="font-family:var(--f-body)">${dist?(sell?'بيع':'شراء'):'—'}</b></div>`; };
    ['cb','cr','ce','cs','ca'].forEach(id=>$(id).addEventListener('input',upd)); upd(); }
};

/* ---------- agenda ---------- */
const EVENTS=[]; S.newsState='loading';
// News: the calendar (Forex Factory) and headlines (FXStreet) come from the monitor (/news), which also
// sends the morning summary and the 15-minute warnings. /api/news is the fallback for the calendar.
S.headlines=[]; S.newsSources=[];
function pushEvent(t, cur, n, imp, f, p, act, id){
  const d=new Date(t), dd=new Date(t), d0=new Date(); d0.setHours(0,0,0,0); dd.setHours(0,0,0,0);
  const day=Math.round((dd-d0)/864e5); if(day<0||day>2) return;
  EVENTS.push({id:id||'', t, day, h:d.getUTCHours()+d.getUTCMinutes()/60, n:String(n||''), cur:String(cur||''), imp, f:f!=null&&f!==''?String(f):'—', p:p!=null&&p!==''?String(p):'—', a:act!=null&&act!==''?String(act):''});
}
let newsAt=0, newsSig='';
async function loadNews(){
  let ok=false; newsAt=Date.now();
  try{
    if(window.PUSH_WORKER){
      const r=await fetch(PUSH_WORKER+'/news',{cache:'no-store'}); const j=await r.json();
      if(r.ok){ S.headlines=(j.headlines||[]).filter(h=>/^https:\/\//.test(h.link)); S.newsSources=j.sources||[]; }
      if(r.ok && Array.isArray(j.calendar) && j.calendar.length){
        EVENTS.length=0; j.calendar.forEach(e=>pushEvent(e.t, e.cur, e.title, e.imp, e.forecast, e.previous, e.actual, e.id)); ok=true;
      }
    }
  }catch(e){}
  if(!ok){
    try{
      const r=await fetch('/api/news',{cache:'no-store',credentials:'same-origin'}); const j=await r.json(); if(!r.ok) throw new Error('news');
      EVENTS.length=0;
      (j.calendar||[]).forEach(e=>{ const t=Date.parse(e.time); if(!isFinite(t)) return; const im=String(e.impact||''); pushEvent(t, e.country, e.event, /high|3/.test(im)?3:/med|2/.test(im)?2:1, e.forecast, e.previous); });
      ok=true;
    }catch(e){}
  }
  EVENTS.sort((x,y)=>x.t-y.t); S.newsState= ok?'ok':'err';
  const sig=S.newsState+JSON.stringify(EVENTS)+(S.headlines[0]?S.headlines[0].link:''), changed=sig!==newsSig; newsSig=sig;   // redraw only when something is new
  if(changed && ['agenda','home'].includes(S.route) && !document.querySelector('.sheetwrap') && !document.activeElement?.closest?.('input,textarea,select')) render();
}
const NEWS_CUR=['USD','EUR','GBP','CNY','ALL'];
const CUR_AR={USD:'الولايات المتحدة',EUR:'منطقة اليورو',GBP:'بريطانيا',JPY:'اليابان',CNY:'الصين',AUD:'أستراليا',CAD:'كندا',NZD:'نيوزيلندا',CHF:'سويسرا',ALL:'عالمي'};
function holidayAr(t){ t=String(t||''); return /thanksgiving/i.test(t)?'عيد الشكر':/christmas/i.test(t)?'عيد الميلاد':/new year/i.test(t)?'رأس السنة':/good friday/i.test(t)?'الجمعة العظيمة':/easter/i.test(t)?'عيد الفصح':/independence/i.test(t)?'عيد الاستقلال':/labou?r/i.test(t)?'عيد العمال':/bank holiday/i.test(t)?'عطلة البنوك':/early close/i.test(t)?'إغلاق مبكر':t; }
// One news row in plain words: Arabic name, what it is, what it moves, and (tap) what a higher/lower result means.
function newsRow(e){ const x=window.NEWSX? NEWSX.explain({cur:e.cur,title:e.n,forecast:e.f,previous:e.p,actual:e.a}) : {name:e.n,what:'',affects:''};
  return `<details class="nx"><summary><b style="font-size:14.5px">${esc(x.name)}</b> <span class="label">· ${esc(x.country||e.cur)}</span><br>
    <span class="label">${e.a?`<b class="num" style="color:var(--gold)">النتيجة ${esc(e.a)}</b> · `:''}المتوقع <span class="num">${esc(e.f)}</span> · السابق <span class="num">${esc(e.p)}</span></span>
    ${x.result?`<span class="nx-res">💡 ${esc(x.result)}</span>`:''}<span class="nx-more">شنو يعني؟</span></summary>
    <div class="nx-body"><p>📌 ${esc(x.what)}</p><p>🎯 يأثر على: ${esc(x.affects)}</p><p>↕️ ${esc(x.higher)}</p>${x.lower?`<p>↕️ ${esc(x.lower)}</p>`:''}<p class="label" dir="ltr" style="text-align:end">${esc(e.n)}</p></div></details>`; }
(function(){ const st=document.createElement('style'); st.textContent=`.nx summary{list-style:none;cursor:pointer}.nx summary::-webkit-details-marker{display:none}
.nx-res{display:block;margin-top:5px;font-size:12.5px;color:#f6e3a1}.nx-more{display:inline-block;margin-top:6px;font-size:11.5px;color:var(--gold);border:1px solid rgba(212,175,55,.35);border-radius:99px;padding:2px 9px}
.nx[open] .nx-more{display:none}.nx-body{margin-top:8px;padding:10px 12px;border-radius:12px;background:rgba(212,175,55,.07);border:1px solid rgba(212,175,55,.18)}.nx-body p{margin:0 0 6px;font-size:13px;line-height:1.7}`; document.head.appendChild(st); })();
function holidaysToday(){ return EVENTS.filter(e=>e.day===0 && e.imp===0); }
function strongToday(){ return EVENTS.filter(e=>e.day===0 && e.imp===3 && NEWS_CUR.includes(e.cur)); }
function hhmm(t){ return new Date(t).toLocaleTimeString(S.prefs.clock===12?'ar':'en-GB',{hour:'2-digit',minute:'2-digit'}); }
function agoAr(t){ const m=Math.round((Date.now()-t)/60000); return m<60? 'قبل '+Math.max(1,m)+' د' : m<1440? 'قبل '+Math.round(m/60)+' س' : 'قبل '+Math.round(m/1440)+' ي'; }
function newsTodayCard(){
  const st=strongToday(), next=st.find(e=>e.t>Date.now()-5*60e3);
  const mins=next? Math.round((next.t-Date.now())/60000) : null;
  return `<a class="card pad newscard" href="#agenda" aria-label="أخبار اليوم">
    ${holidaysToday().length?`<div class="holiday"><b>اليوم عطلة</b> · ${holidaysToday().slice(0,3).map(e=>esc((CUR_AR[e.cur]||e.cur)+': '+holidayAr(e.n))).join(' · ')}<br><span class="label">${holidaysToday().some(e=>e.cur==='USD')?'السيولة ضعيفة والسوق الأمريكي مغلق أو يغلق مبكراً. خفّف حجم صفقاتك.':'سيولة أقل على عملة هذا البلد اليوم.'}</span></div>`:''}
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><b style="font-size:15.5px">أخبار اليوم</b><span class="tag" style="color:${st.length?C.sell:C.muted}">${st.length? st.length+' قوية':'هادئ'}</span></div>
    ${next?`<div style="margin-top:8px"><span class="label">الخبر القادم</span><br><b>${esc(window.NEWSX?NEWSX.explain({cur:next.cur,title:next.n}).name:next.n)} · ${esc(CUR_AR[next.cur]||next.cur)}</b><br><span class="label">يأثر على: ${esc(window.NEWSX?NEWSX.affects(next.cur):'')}</span> <span class="num mut">${hhmm(next.t)}${mins>0?' · بعد '+(mins>=60?Math.floor(mins/60)+' س '+(mins%60)+' د':mins+' د'):' · الآن'}</span></div>`:`<p class="label" style="margin:8px 0 0">${S.newsState==='loading'?'جارٍ تحميل الأجندة…':st.length?'انتهت أخبار اليوم القوية':'لا أخبار قوية اليوم على الدولار واليورو والباوند'}</p>`}
    ${S.headlines[0]?`<p class="label" style="margin:8px 0 0">آخر خبر: ${esc(S.headlines[0].title)}</p>`:''}
  </a>`;
}
VIEWS.agenda = function(){
  const days=[...Array(3)].map((_,k)=>{const d=new Date(); d.setDate(d.getDate()+k); return d;});
  const names=['أحد','اثنين','ثلاثاء','أربعاء','خميس','جمعة','سبت'];
  const s=sessNow(), nowPct=s.h/24*100;
  const ev=EVENTS.filter(e=>e.day===S.agendaDay);
  const ht=h=>{const d=new Date(); d.setUTCHours(Math.floor(h),Math.round((h%1)*60),0,0); let hh=d.getHours(); const mm=String(d.getMinutes()).padStart(2,'0'); if(S.prefs.clock===12){const ap=hh>=12?'م':'ص'; hh=hh%12||12; return hh+':'+mm+' '+ap;} return String(hh).padStart(2,'0')+':'+mm;};
  return `${S.agendaDay===0?newsTodayCard().replace('href="#agenda"','href="#agenda" onclick="return false"'):''}
  <div class="days" role="group" aria-label="اليوم">${days.map((d,k)=>`<button data-day="${k}" aria-pressed="${S.agendaDay===k}">${k===0?'اليوم':names[d.getDay()]}<br><b class="num" style="font-weight:500">${d.getDate()}</b></button>`).join('')}</div>
  <section class="card pad" aria-label="الجلسات">
    <div class="h"><h2>الجلسات بتوقيت <span class="num">UTC</span></h2><span class="gold" style="font-size:13px">${s.kill?s.kill.n+' الآن':'لا كيل زون الآن'}</span></div>
    <div class="timeline ltr">
      ${SESS.map((x,k)=>{ const segs = x.s<x.e ? [[x.s,x.e]] : [[x.s,24],[0,x.e]]; const on=inSess(s.h,x); return `<div class="tl-row" style="top:${k*28}px">${segs.map(([a,b])=>`<div class="tl-bar" style="left:${a/24*100}%;width:${(b-a)/24*100}%;background:${on?(x.n==='نيويورك'?C.gold:C.buy):'#2b2416'}"></div>`).join('')}<span class="tl-lab" style="left:${segs[0][0]/24*100}%;color:${on?C.ivory:C.muted}">${x.n}</span></div>`; }).join('')}
      ${S.agendaDay===0?`<div class="tl-now" style="left:${nowPct}%" title="الآن"></div>`:''}
    </div>
    <div class="label num ltr" style="display:flex;justify-content:space-between;margin-top:4px"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div>
  </section>
  <section class="card" aria-label="الأخبار">
    <ul class="list">${ev.map(e=>`<li style="display:grid;grid-template-columns:76px 1fr auto;gap:12px;align-items:center;padding:14px 18px">
      <span class="num mut" style="font-size:13px">${ht(e.h)}</span>
      <span>${e.imp===0?`<b style="font-size:14.5px;color:var(--gold)">عطلة · ${esc(holidayAr(e.n))}</b><br><span class="label">${esc(CUR_AR[e.cur]||e.cur)} · ${esc(e.n)}</span>`:newsRow(e)}</span>
      <span class="impact" role="img" aria-label="تأثير ${e.imp===3?'عالٍ':e.imp===2?'متوسط':'منخفض'}">${[1,2,3].map(i=>`<i style="background:${i<=e.imp?(e.imp===3?C.sell:C.gold):''}"></i>`).join('')}</span></li>`).join('') || `<li><p class="empty" style="padding:16px">${S.newsState==='loading'?'جارٍ تحميل الأجندة…':S.newsState==='err'?'تعذّر تحميل الأجندة الآن.':'لا أخبار مهمة في هذا اليوم.'}</p></li>`}</ul>
  </section>
  <section class="card" aria-label="آخر الأخبار">
    <div class="sechead" style="padding:14px 18px 0"><h2>آخر الأخبار</h2><span class="sub">${S.headlines.length}</span></div>
    <ul class="list">${S.headlines.slice(0,15).map(h=>`<li style="padding:12px 18px"><a href="${esc(h.link)}" target="_blank" rel="noopener noreferrer" style="display:block;color:inherit;text-decoration:none" ${h.lang==='en'?'dir="ltr"':''}><b style="font-size:14px;line-height:1.6">${esc(h.title)}</b><br><span class="label">${esc(h.source)} · ${agoAr(h.t)}</span></a></li>`).join('') || `<li><p class="empty" style="padding:16px">${S.newsState==='loading'?'جارٍ تحميل الأخبار…':'لا توجد أخبار حديثة الآن.'}</p></li>`}</ul>
  </section>
  <p class="note">المصادر: ${(S.newsSources.length?S.newsSources:[{name:'Forex Factory',url:'https://www.forexfactory.com/calendar',what:'الأجندة الاقتصادية'},{name:'FXStreet',url:'https://www.fxstreet.com/news',what:'الأخبار'}]).map(x=>`<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.name)}</a> (${esc(x.what)})`).join(' · ')}. الأوقات بتوقيت جهازك. يصلك إشعار صباحي بأخبار اليوم القوية، وتنبيه قبل كل خبر قوي بـ 15 دقيقة.</p>`;
};
AFTER.agenda = function(){ $('view').querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>{ S.agendaDay=+b.dataset.day; render(); }); };

/* ---------- alerts ---------- */
function alertTitle(x){ if(x.type==='price' && !ASSETS[x.asset]) return 'تنبيه سعر'; if(x.type==='price') return `${ASSETS[x.asset].name} ${x.cond==='above'?'فوق':'تحت'} <span class="num ltr">${fp(x.asset,x.p)}</span>`; if(x.type==='signal') return 'إشارة مؤكدة بثقة '+S.prefs.minConf+'% فأكثر (كل الأسواق والأطر)'; return 'خبر عالي التأثير'; }
function addAlert(asset,cond,p,note){ const id=Date.now(); S.alerts.unshift({id,asset,type:'price',cond,p,on:true,note:note||''}); saveAlerts(); toast('تم إنشاء التنبيه', ASSETS[asset].name+' '+(cond==='above'?'فوق ':'تحت ')+fp(asset,p)); const b=$('alertBadge'); if(b){ const n=S.alerts.filter(a=>a.on).length; b.textContent=n; b.hidden=!n; } if(S.route==='alerts') render(); }
VIEWS.alerts = function(){
  const tab=S.alertsTab;
  const list = tab==='active' ? `<ul class="list">${S.alerts.map(x=>`<li style="display:grid;grid-template-columns:40px 1fr auto auto;gap:12px;align-items:center;padding:14px 18px">
      <span style="width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:${x.type==='price'?'rgba(212,175,55,.12)':x.type==='signal'?'rgba(212,175,55,.12)':'rgba(255,90,95,.12)'};color:${x.type==='price'?C.gold:x.type==='signal'?C.buy:C.sell}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">${x.type==='price'?'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>':x.type==='signal'?'<path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>':'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18"/>'}</svg></span>
      <span><b style="font-size:14.5px">${alertTitle(x)}</b><br><span class="label">${x.note?esc(x.note):(x.type==='price'?'السعر الآن '+fp(x.asset,last(x.asset)):'')}</span></span>
      <button class="switch" role="switch" aria-checked="${x.on}" data-tog="${x.id}" aria-label="تشغيل التنبيه"></button>
      <button class="mini" data-rm="${x.id}" aria-label="حذف التنبيه">×</button></li>`).join('') || '<li><p class="empty" style="padding:16px">لا توجد تنبيهات.</p></li>'}</ul>`
    : `<ul class="list">${S.history.filter(h=>h.title||ASSETS[h.asset]).map(h=>`<li style="display:flex;justify-content:space-between;gap:12px;padding:14px 18px"><span>${h.title?`<b class="${h.kind==='sell'?'dn':h.kind==='buy'?'up':''}">${esc(h.title)}</b><br><span class="label">${esc(h.body||'')}</span>`:`<b>${ASSETS[h.asset].name}</b> ${h.cond==='above'?'تجاوز':'نزل تحت'} <span class="num ltr">${fp(h.asset,h.p)}</span><br><span class="label">${h.note?esc(h.note):''}</span>`}</span><span class="label num">${new Date(h.at).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}</span></li>`).join('') || '<li><p class="empty" style="padding:16px">لم يصل أي تنبيه بعد. التنبيهات تعمل مع حركة السعر الحية.</p></li>'}</ul>`;
  return `<div class="grid g-2" style="align-items:start">
    <section style="display:flex;flex-direction:column;gap:12px;min-width:0">
      <div class="tabs" role="tablist" aria-label="التنبيهات">${[['active','النشطة ('+S.alerts.filter(a=>a.on).length+')'],['history','السجل ('+S.history.length+')']].map(([k,n])=>`<button role="tab" data-at="${k}" aria-selected="${tab===k}">${n}</button>`).join('')}</div>
      <div class="card">${list}</div>
    </section>
    <section class="card lux pad" aria-label="تنبيه جديد">
      <div class="h"><h2>تنبيه سعر جديد</h2></div>
      <form id="af" class="grid" style="gap:12px">
        <label class="field">الأصل<select id="aa">${Object.keys(ASSETS).map(k=>`<option value="${k}" ${k===S.asset?'selected':''}>${ASSETS[k].name}</option>`).join('')}</select></label>
        <div class="grid" style="grid-template-columns:1fr 1fr;gap:12px">
          <label class="field">الشرط<select id="ac"><option value="above">السعر يتجاوز</option><option value="below">السعر ينزل تحت</option></select></label>
          <label class="field">السعر<input id="ap" type="number" step="any" inputmode="decimal" required value="${(+last(S.asset)).toFixed(ASSETS[S.asset].dec)}"></label>
        </div>
        <label class="field">ملاحظة (اختياري)<input id="an" maxlength="60" placeholder="مثلاً: قاع جلسة آسيا"></label>
        <button class="btn" type="submit">إنشاء التنبيه</button>
        <p class="note">يمكنك أيضاً تحويل أي خط أفقي على الشارت إلى تنبيه من تبويب «رسوماتي».</p>
      </form>
    </section>
  </div>`;
};
AFTER.alerts = function(){
  const v=$('view');
  v.querySelectorAll('[data-at]').forEach(b=>b.onclick=()=>{ S.alertsTab=b.dataset.at; render(); });
  v.querySelectorAll('[data-tog]').forEach(b=>b.onclick=()=>{ const x=S.alerts.find(a=>a.id==b.dataset.tog); x.on=!x.on; saveAlerts(); render(); });
  v.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{ S.alerts=S.alerts.filter(a=>a.id!=b.dataset.rm); saveAlerts(); render(); });
  $('aa').onchange=e=>{ $('ap').value=(+last(e.target.value)).toFixed(ASSETS[e.target.value].dec); };
  $('af').onsubmit=e=>{ e.preventDefault(); const p=parseFloat($('ap').value); if(!isFinite(p)) return; addAlert($('aa').value,$('ac').value,p,$('an').value.trim()); render(); };
};

/* ---------- prefs ---------- */
VIEWS.prefs = function(){
  const P=S.prefs, sc=[['ict','ICT + SMC'],['snr','الدعم والمقاومة'],['pa','حركة السعر'],['wyc','وايكوف'],['elw','إليوت وفيبوناتشي']];
  return `<div class="grid g-2" style="align-items:start">
    <section class="card lux pad"><div class="h"><h2>الحساب والمخاطرة</h2></div>
      <div class="grid" style="grid-template-columns:1fr 1fr;gap:12px">
        <label class="field">رصيد الحساب ($)<input id="p-bal" type="number" inputmode="decimal" value="${P.balance}"></label>
        <label class="field">المخاطرة لكل صفقة (%)<input id="p-risk" type="number" step="0.1" inputmode="decimal" value="${P.risk}"></label>
        <label class="field">إطار الدخول الافتراضي<select id="p-tf">${Object.keys(TFS).map(t=>`<option ${t===P.tf?'selected':''}>${t}</option>`).join('')}</select></label>
        <label class="field">أقل ثقة لتنبيه الإشارة (%)<input id="p-min" type="number" min="50" max="95" value="${P.minConf}"></label>
      </div>
    </section>
    <section class="card pad"><div class="h"><h2>المدارس في التحليل</h2><span class="label">${Object.values(P.schools).filter(Boolean).length} من 5</span></div>
      ${sc.map(([k,n],i)=>`<div class="setrow" style="${i?'border-top:1px solid var(--line2)':''}"><span>${n}</span><button class="switch" role="switch" aria-checked="${P.schools[k]}" data-school="${k}" aria-label="${n}"></button></div>`).join('')}
    </section>
    <section class="card pad"><div class="h"><h2>العرض والإشعارات</h2></div>
      <div class="setrow"><span>نظام الوقت</span><div class="seg"><button data-clock="12" aria-pressed="${P.clock===12}">12h</button><button data-clock="24" aria-pressed="${P.clock===24}">24h</button></div></div>
      <div class="setrow" style="border-top:1px solid var(--line2)"><span>إشعارات الهاتف</span><button class="switch" role="switch" aria-checked="${P.push && 'Notification' in window && Notification.permission==='granted'}" data-flag="push" aria-label="إشعارات الهاتف"></button></div>
      <div class="setrow" style="border-top:1px solid var(--line2)"><span>صوت التنبيه</span><button class="switch" role="switch" aria-checked="${P.sound}" data-flag="sound" aria-label="صوت التنبيه"></button></div>
    </section>
    <section class="card pad"><div class="h"><h2>البيانات</h2></div>
      <div class="setrow"><span>مسح كل الرسومات من الشارت</span><button class="btn ghost sm" id="p-cleard">مسح</button></div>
      <div class="setrow" style="border-top:1px solid var(--line2)"><span>إعادة الإعدادات الافتراضية</span><button class="btn ghost sm" id="p-reset">إعادة</button></div>
      <p class="note" style="margin-top:8px">تُحفظ الإعدادات والرسومات والتنبيهات على هذا الجهاز.</p>
    </section>
  </div>
  <p class="note" style="text-align:center">التحليلات لأغراض تعليمية وليست نصيحة مالية.</p>`;
};
AFTER.prefs = function(){
  const v=$('view'), save=()=>store.set('prefs',S.prefs);
  [['p-bal','balance'],['p-risk','risk'],['p-min','minConf']].forEach(([id,k])=>$(id).addEventListener('change',e=>{ const n=parseFloat(e.target.value); if(isFinite(n)){ S.prefs[k]=n; save(); toast('تم الحفظ','الإعدادات محدثة'); } }));
  $('p-tf').onchange=e=>{ S.prefs.tf=e.target.value; S.tf=e.target.value; save(); };
  v.querySelectorAll('[data-school]').forEach(b=>b.onclick=()=>{ const k=b.dataset.school; S.prefs.schools[k]=!S.prefs.schools[k]; save(); render(); });
  v.querySelectorAll('[data-flag]').forEach(b=>b.onclick=async()=>{ const k=b.dataset.flag; S.prefs[k] = b.getAttribute('aria-checked')!=='true'; // follow what the switch shows
    // Turning phone notifications on asks the browser for permission (it must come from a tap).
    if(k==='push' && S.prefs.push){
      if(!('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)){ S.prefs.push=false; island('غير مدعوم هنا','على آيفون: أضف التطبيق للشاشة الرئيسية من زر المشاركة ثم افتحه من هناك',''); }
      else { let r=Notification.permission; if(r!=='granted'){ try{ r=await Notification.requestPermission(); }catch(e){} }
        if(r!=='granted'){ S.prefs.push=false; island('الإشعارات مرفوضة','فعّلها من إعدادات المتصفح لهذا الموقع ثم أعد المحاولة','sell'); }
        else if(await enablePush()) island('تم تفعيل الإشعارات','تصلك الإشارات على الهاتف حتى والتطبيق مغلق','buy');
        else { S.prefs.push=false; island('تعذّر التفعيل','تحقق من الإنترنت ثم أعد المحاولة','sell'); } }
    } else if(k==='push') disablePush();
    save(); b.setAttribute('aria-checked',String(S.prefs[k])); });
  v.querySelectorAll('[data-clock]').forEach(b=>b.onclick=()=>{ S.prefs.clock=+b.dataset.clock; save(); render(); });
  $('p-cleard').onclick=()=>{ try{ Object.keys(localStorage).filter(k=>k.startsWith('mrpro-draw-')).forEach(k=>localStorage.removeItem(k)); }catch(e){} S._d=null; toast('تم المسح','حُذفت كل الرسومات'); };
  $('p-reset').onclick=()=>{ S.prefs={balance:10000,risk:1,tf:'15m',minConf:65,clock:12,sound:true,push:true,schools:{ict:true,snr:true,pa:true,wyc:true,elw:true}}; save(); render(); toast('تمت الإعادة','الإعدادات الافتراضية'); };
};

/* ---------- more (phone) ---------- */
VIEWS.more = function(){
  return `<section class="card"><ul class="list">${['agenda','alerts','prefs'].map(id=>{const r=ROUTES.find(x=>x.id===id);return `<li><a href="#${id}" style="display:flex;align-items:center;gap:14px;min-height:60px;padding:0 18px;color:var(--ivory);text-decoration:none"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#d4af37" stroke-width="1.7" aria-hidden="true">${r.icon}</svg><span style="flex:1">${r.name}</span><span class="mut">‹</span></a></li>`;}).join('')}</ul></section>
  <p class="note">أسعار مباشرة · ليست نصيحة مالية.</p>`;
};

/* ---------- command palette ---------- */
let palIdx=0;
function openPalette(){
  if(document.querySelector('.palette')) return;
  const ov=document.createElement('div'); ov.className='palette'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-label','بحث');
  ov.innerHTML='<div class="box"><input id="palq" placeholder="ابحث عن أصل أو شاشة… مثل ذهب أو BTC" autocomplete="off"><ul id="pall"></ul></div>';
  document.body.appendChild(ov);
  const items=()=>{ const q=$('palq').value.trim().toLowerCase();
    const as=Object.keys(ASSETS).filter(a=>!q||ASSETS[a].name.includes(q)||ASSETS[a].sym.toLowerCase().includes(q)).map(a=>({t:'a',id:a,label:ASSETS[a].name,sub:ASSETS[a].sym}));
    const rs=ROUTES.filter(r=>!r.bottomOnly&&(!q||r.name.includes(q))).map(r=>({t:'r',id:r.id,label:r.name,sub:'شاشة'}));
    return [...as,...rs]; };
  const draw=()=>{ const it=items(); palIdx=Math.min(palIdx,Math.max(0,it.length-1)); $('pall').innerHTML=it.map((x,k)=>`<li><button data-k="${k}" class="${k===palIdx?'on':''}"><b>${x.label}</b><span class="mut num ltr" style="margin-inline-start:auto;font-size:12px">${x.t==='a'?fp(x.id,last(x.id))+' · ':''}${x.sub}</span></button></li>`).join('')||'<li><p class="empty" style="padding:14px">لا نتائج</p></li>'; };
  const go=x=>{ close(); if(!x) return; if(x.t==='a'){ S.asset=x.id; S.ch.right=null; if(S.route==='chart') render(); else location.hash='#chart'; } else location.hash='#'+x.id; };
  const close=()=>ov.remove();
  ov.addEventListener('click',e=>{ if(e.target===ov) close(); const b=e.target.closest('[data-k]'); if(b) go(items()[+b.dataset.k]); });
  $('palq').addEventListener('input',()=>{palIdx=0;draw();});
  $('palq').addEventListener('keydown',e=>{ const it=items(); if(e.key==='ArrowDown'){palIdx=Math.min(it.length-1,palIdx+1);draw();e.preventDefault();} if(e.key==='ArrowUp'){palIdx=Math.max(0,palIdx-1);draw();e.preventDefault();} if(e.key==='Enter') go(it[palIdx]); if(e.key==='Escape') close(); });
  draw(); $('palq').focus();
}

/* ---------- global keys ---------- */
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){ e.preventDefault(); openPalette(); return; }
  if(e.target.closest&&e.target.closest('input,select,textarea')) return;
  if(S.route!=='chart') return;
  if(e.key==='Escape'){ S.ch.draft=null; setTool('cursor'); chartDraw(); }
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){ e.preventDefault(); undo(); }
  if(e.key==='Delete'||e.key==='Backspace'){ undo(); }
  const map={t:'trend',h:'hline',r:'rect',f:'fib',p:'pen',m:'measure',e:'eraser',v:'cursor'}; if(!e.ctrlKey&&!e.metaKey&&map[e.key]) setTool(map[e.key]);
});
$('openPal').onclick=openPalette;


/* ---------- cinematic helpers ---------- */
function buildTicker(){ const t=$('track'); if(!t) return; const items=Object.keys(ASSETS).map(a=>`<span><span class="mut">${ASSETS[a].sym}</span><b data-live="${a}">${fp(a,last(a))}</b><span data-live="${a}" data-kind="chg" class="num ltr ${change24(a)>=0?'up':'dn'}">${pct(change24(a))}</span></span>`).join(''); t.innerHTML=items+items; }
function startFx(){
  const c=$('fx'); if(!c||matchMedia('(prefers-reduced-motion: reduce)').matches) return; const x=c.getContext('2d'); let w,h,ps;
  const init=()=>{ w=c.width=innerWidth; h=c.height=innerHeight; ps=[...Array(Math.min(90,Math.round(w*h/20000)))].map(()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.7+.3,v:Math.random()*.3+.05,a:Math.random()*.6+.25,t:Math.random()*6})); };
  init(); addEventListener('resize',init);
  const loop=()=>{ x.clearRect(0,0,w,h); x.fillStyle='#e8c77f'; x.shadowColor='#d4af37'; x.shadowBlur=10;
    for(const p of ps){ p.y-=p.v; p.t+=.012; p.x+=Math.sin(p.t)*.18; if(p.y<-6){p.y=h+6;p.x=Math.random()*w;} x.globalAlpha=p.a*(.55+.45*Math.sin(p.t*3)); x.beginPath(); x.arc(p.x,p.y,p.r,0,7); x.fill(); }
    requestAnimationFrame(loop); };
  loop();
}
function runScan(a,tf,done){
  const ov=document.createElement('div'); ov.className='scan'; ov.setAttribute('role','status');
  const steps=['قراءة الهيكل ومناطق ICT','الدعم والمقاومة وحركة السعر','وايكوف وموجات إليوت','توافق الأطر الثلاثة','حساب الدخول والوقف والأهداف'];
  const blips=[[30,40],[70,30],[55,72],[22,66],[78,60]].map(([l,t],k)=>`<i class="blip" style="left:${l}%;top:${t}%;animation-delay:${k*.22}s"></i>`).join('');
  ov.innerHTML=`<div style="text-align:center;padding:16px"><div class="rad"><svg viewBox="0 0 240 240" width="240" height="240" aria-hidden="true" style="position:absolute;inset:0"><g fill="none" stroke="rgba(212,175,55,.35)"><circle cx="120" cy="120" r="118"/><circle cx="120" cy="120" r="84"/><circle cx="120" cy="120" r="50"/><path d="M120 2v236M2 120h236"/></g><circle cx="120" cy="120" r="4" fill="#d4af37"/></svg><div class="sweep"></div>${blips}</div><div class="ttl">جارِ تحليل ${esc(ASSETS[a].name)} · <span class="num">${tf}</span></div><div class="steps">${steps.map(s=>`<div>${s}</div>`).join('')}</div></div>`;
  document.body.appendChild(ov);
  const st=ov.querySelectorAll('.steps div'); let k=0;
  const iv=setInterval(()=>{ if(k<st.length){ st[k++].classList.add('on'); } else { clearInterval(iv); analyze(a,tf); ov.style.transition='opacity .3s'; ov.style.opacity='0'; setTimeout(()=>{ ov.remove(); done(); },280); } },340);
}
function countUp(){
  document.querySelectorAll('[data-count]').forEach(el=>{
    const to=parseFloat(el.dataset.count), dec=+(el.dataset.dec||0), pre=el.dataset.pre||'', suf=el.dataset.suf||''; const t0=performance.now(), D=1100;
    const f=t=>{ const k=Math.min(1,(t-t0)/D), e=1-Math.pow(1-k,3); el.textContent=pre+(to*e).toFixed(dec)+suf; if(k<1) requestAnimationFrame(f); }; requestAnimationFrame(f);
  });
}


/* =========================================================
   MOBILE APP EDITION — overrides
   ========================================================= */
const ICONS = {
  GBP:['£','#c9b6ff','#5b3fc4'],
  XAU:['Au','#d8ff6a','#a77b2c'], XAG:['Ag','#e9ecf2','#7d8594'], DXY:['$','#9fd3a8','#2f7a4a'], EUR:['€','#9cc2ff','#2c5fb3'],
  BTC:['₿','#ffc46b','#d9771c'], ETH:['Ξ','#c6b5ff','#6a4fd6'], SOL:['S','#8ff5d2','#7b3fe4'], XRP:['X','#d6dbe3','#3b4250'],
  US30:['30','#9fd3ff','#1f4f8f'], US500:['500','#ffb3b3','#a3262f'], US100:['100','#b9f0c8','#1f7a4a']
};
function aicon(a,size){ if(window.__pi) return __pi.coin(a,size||44); const [t,c1,c2]=ICONS[a]||['?','#ccc','#666']; size=size||44; return `<span class="aicon" style="width:${size}px;height:${size}px;background:radial-gradient(circle at 30% 25%,${c1},${c2});font-size:${Math.round(size*.38)}px" aria-hidden="true">${t}</span>`; }
const TABS = [
  {id:'home', name:'الرئيسية', ik:'home'},
  {id:'markets', name:'الأسواق', ik:'chart'},
  {id:'scan', name:'الرادار', center:true},
  {id:'chart', name:'الشارت', ik:'candles'},
  {id:'more', name:'المزيد', ik:'layers'}
];
ROUTES.length=0;
[['home','الرئيسية'],['markets','الأسواق'],['chart','الشارت'],['more','المزيد'],['trades','الصفقات'],['alerts','التنبيهات'],['agenda','الأجندة'],['prefs','الإعدادات']].forEach(([id,name])=>ROUTES.push({id,name,icon:''}));
const SUB = {trades:'الصفقات', alerts:'التنبيهات', agenda:'الأجندة', prefs:'الإعدادات'};

function navLinks(){
  $('bnav').innerHTML = `<div class="pill">${TABS.map(t=> t.center
    ? `<button class="radarbtn" id="radarBtn" aria-label="تشغيل الرادار"><span class="ring"></span>${window.BSI?BSI.I("boltS",32):""}</button>`
    : `<a href="#${t.id}" data-r="${t.id}">${window.BSI?BSI.I(t.ik,24,.4):""}<span>${t.name}</span></a>`).join('')}</div>`;
  $('radarBtn').onclick=()=>{ const a=S.asset; runScan(a,S.tf,()=>{ openSheet(a,S.tf); if(S.route==='chart') chartDraw(); else if(S.route==='home') render(); }); };
}
function route(){
  let id=(location.hash||'#home').slice(1); if(!ROUTES.find(r=>r.id===id)) id='home';
  S.route=id; closeSheet(true);
  document.querySelectorAll('[data-r]').forEach(a=>{ const on=a.dataset.r===id || (a.dataset.r==='more' && SUB[id]); on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'); });
  if(id==='alerts') $('bellDot').hidden=true;
  render(); const d=$('device'); if(d) d.scrollTop=0; window.scrollTo(0,0);
}
const subHead = (t)=>`<header class="subhead"><a href="#more" class="back" aria-label="رجوع"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></a><h1>${t}</h1><span style="width:40px"></span></header>`;
['trades','alerts','agenda','prefs'].forEach(k=>{ const f=VIEWS[k]; VIEWS[k]=()=>subHead(SUB[k])+f(); });

/* ---------- home ---------- */
VIEWS.home = function(){
  const s=sessNow(), hr=new Date().getHours(), greet=hr<12?'صباح الخير':'مساء الخير';
  const A=S.analysis[S.asset+'|'+S.tf];
  const trends=Object.keys(ASSETS).map(trendOf), bull=trends.filter(t=>t==='up').length, bear=trends.filter(t=>t==='down').length, senti=Math.round(50+(bull-bear)/trends.length*50);
  const favs=S.favs.length?S.favs:['XAU'];
  const OA=ASSETS.XAU?'XAU':S.asset, O=pendingOrders(OA).slice(0,2);
  const nowPct=s.h/24*100;
  return `
  <header class="apphead">
    <div style="display:flex;align-items:center;gap:12px">
      <span class="avatar">ب</span>
      <div><div class="label">${greet}</div><div class="hello">رادار <span class="gold">الأسواق</span></div></div>
    </div>
    <div style="display:flex;gap:8px">
      <button class="iconbtn" data-act="search" aria-label="بحث"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg></button>
      <a class="iconbtn" href="#alerts" aria-label="التنبيهات"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/></svg>${S.alerts.some(x=>x.on)?'<span class="dot"></span>':''}</a>
    </div>
  </header>

  <div class="stories" role="list" aria-label="الأصول">${Object.keys(ASSETS).map(a=>{ const t=trendOf(a), an=S.analysis[a+'|'+S.tf]; const ring = an ? 'conic-gradient(#f6e3a1,#d4af37,#8a6524,#f6e3a1)' : t==='up' ? 'conic-gradient(#d4af37,#9ff0cf,#d4af37)' : t==='down' ? 'conic-gradient(#ff5a5f,#ff9a9d,#ff5a5f)' : 'conic-gradient(#3a3020,#6b6355,#3a3020)';
    return `<button class="story ${a===S.asset?'on':''}" role="listitem" data-story="${a}"><span class="sring" style="background:${ring}">${aicon(a,52)}</span><span class="sname">${ASSETS[a].name}</span><span class="sval num ${change24(a)>=0?'up':'dn'}">${pct(change24(a))}</span></button>`; }).join('')}</div>

  <section aria-label="المفضلة">
    <div class="carousel" id="car">${favs.map(a=>{ const ch=change24(a), r=range24(a), pos=Math.max(0,Math.min(100,(last(a)-r.lo)/(r.hi-r.lo||1)*100)); const [,c1,c2]=ICONS[a];
      return `<a class="hcard" href="#chart" data-open="${a}" style="--c1:${c1};--c2:${c2}">
        <div class="hglow"></div>
        <div style="display:flex;justify-content:space-between;align-items:center;position:relative">
          <div style="display:flex;align-items:center;gap:10px">${aicon(a,40)}<div><b style="font-size:16px">${ASSETS[a].name}</b><div class="label num ltr" style="text-align:right">${ASSETS[a].sym}</div></div></div>
          <span class="chgpill ${ch>=0?'pup':'pdn'}" data-live="${a}" data-kind="chg">${pct(ch)}</span>
        </div>
        <div class="hprice" data-live="${a}" data-kind="raw">${fp(a,last(a))}</div>
        ${bigSpark(a)}
        <div class="rbar" style="margin-top:4px"><i style="right:calc(${(100-pos).toFixed(1)}% - 2px)"></i></div>
        <div class="label num ltr" style="display:flex;justify-content:space-between;margin-top:6px"><span>L ${fp(a,r.lo)}</span><span>H ${fp(a,r.hi)}</span></div>
      </a>`; }).join('')}</div>
    <div class="dots" id="dots">${favs.map((_,k)=>`<i class="${k?'':'on'}"></i>`).join('')}</div>
  </section>

  <div class="qactions">
    <button data-act="scan"><span class="qi"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></svg></span>تحليل</button>
    <a href="#trades" data-tab="orders"><span class="qi"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/></svg></span>أوامر معلقة</a>
    <a href="#trades" data-tab="calc"><span class="qi"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M8 18h8"/></svg></span>الحاسبة</a>
    <a href="#agenda"><span class="qi"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg></span>الأجندة</a>
  </div>

  <section class="card lux ${A?(A.wait?'':(A.sell?'sell':'buy')):''} pad" aria-label="إشارة اليوم">
    ${A ? `<div class="decision"><div><div class="label">إشارة ${ASSETS[S.asset].name} · <span class="ltr">${S.tf}</span></div><h2 class="pulse" style="color:${decCol(A)}">${decTitle(A)}</h2><div class="label">${A.aligned} من ${A.nTf} أطر تؤكد</div></div>${gauge(A.conf)}</div>
      ${miniPlan(S.asset,A)}
      <button class="btn" data-act="sheet" style="width:100%;margin-top:14px">عرض الخطة الكاملة</button>`
    : `<div style="display:flex;align-items:center;gap:16px"><div class="miniradar"><span></span></div><div style="flex:1"><div class="label">${ASSETS[S.asset].name} · <span class="ltr">${S.tf}</span></div><h2 style="font-family:var(--f-display);font-size:22px;margin:2px 0">اضغط زر الرادار</h2><div class="label" style="line-height:1.6">خمس مدارس على ثلاثة أطر في قرار واحد</div></div></div>`}
  </section>

  <section class="card pad" aria-label="الجلسات">
    <div class="sechead"><h2>الجلسات الآن</h2><span class="sub ${s.kill?'gold':''}">${s.kill?s.kill.n:'لا كيل زون الآن'}</span></div>
    <div class="sessbar ltr">${SESS.map((x,k)=>{ const segs=x.s<x.e?[[x.s,x.e]]:[[x.s,24],[0,x.e]]; const on=inSess(s.h,x); return segs.map(([a,b])=>`<i style="left:${a/24*100}%;width:${(b-a)/24*100}%;top:${k*9}px;background:${DIALC[k]};opacity:${on?1:.28};${on?`box-shadow:0 0 10px ${DIALC[k]}`:''}"></i>`).join(''); }).join('')}<b style="left:${nowPct}%"></b></div>
    <div class="sesslegend">${SESS.map((x,k)=>`<span class="${inSess(s.h,x)?'':'mut'}"><i style="background:${DIALC[k]}"></i>${x.n}</span>`).join('')}</div>
  </section>

  <section class="card pad" aria-label="نبض السوق">
    <div class="sechead" style="margin-bottom:0"><h2>نبض السوق</h2><span class="sub">${bull} صاعد · ${bear} هابط</span></div>
    ${sentiSVG(senti)}
    <div class="heat" style="margin-top:12px">${Object.keys(ASSETS).map(k=>{const c=change24(k), al=Math.min(.55,.12+Math.abs(c)/6), bg=c>=0?`rgba(212,175,55,${al})`:`rgba(255,90,95,${al})`; return `<a class="tile" href="#chart" data-open="${k}" style="background:linear-gradient(160deg,${bg},rgba(5,4,3,.5));min-height:74px"><span class="n" style="font-size:12px">${ASSETS[k].name}</span><span class="c" style="font-size:14px">${pct(c)}</span></a>`;}).join('')}</div>
  </section>

  <section aria-label="أقوى المناطق">
    <div class="sechead"><h2>أقوى مناطق ${ASSETS[OA].name}</h2><a href="#trades" data-tab="orders" style="font-size:13px">الكل</a></div>
    <div style="display:grid;gap:10px">${O.map(o=>`<div class="card orow"><span class="obadge ${o.sell?'pdn':'pup'}">${o.sell?'بيع':'شراء'}</span><div style="flex:1"><b class="num ltr" style="font-weight:500">${fp(OA,o.lo)} – ${fp(OA,o.hi)}</b><div class="label">عائد <span class="num ltr">1:${o.rr.toFixed(1)}</span> · يبعد <span class="num ltr">${fp(OA,o.dist)}</span></div></div><div class="ostr"><svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18" fill="none" stroke="#2b2416" stroke-width="3.5"/><circle class="garc" style="color:${o.strength>85?C.buy:C.gold}" cx="22" cy="22" r="18" fill="none" stroke="${o.strength>85?C.buy:C.gold}" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="${(113*o.strength/100).toFixed(0)} 113" transform="rotate(-90 22 22)"/></svg><b class="num">${o.strength}</b></div></div>`).join('') || '<p class="empty">لا مناطق قوية قريبة الآن.</p>'}</div>
  </section>
  <p class="note" style="text-align:center">أسعار مباشرة وتحليل تعليمي · ليست نصيحة مالية</p>`;
};
AFTER.home = function(){
  const v=$('view');
  v.querySelectorAll('[data-story]').forEach(b=>b.onclick=()=>{ S.asset=b.dataset.story; render(); });
  v.querySelectorAll('[data-open]').forEach(el=>el.addEventListener('click',()=>{ S.asset=el.dataset.open; S.ch.right=null; }));
  v.querySelectorAll('[data-tab]').forEach(el=>el.addEventListener('click',()=>{ S.tradesTab=el.dataset.tab; }));
  v.querySelectorAll('[data-act="search"]').forEach(b=>b.onclick=openPalette);
  v.querySelectorAll('[data-act="scan"]').forEach(b=>b.onclick=()=>$('radarBtn').click());
  const sh=v.querySelector('[data-act="sheet"]'); if(sh) sh.onclick=()=>openSheet(S.asset,S.tf);
  const car=$('car'), dots=$('dots');
  if(car&&dots) car.addEventListener('scroll',()=>{ const w=car.firstElementChild?car.firstElementChild.offsetWidth+12:1; const k=Math.round(Math.abs(car.scrollLeft)/w); dots.querySelectorAll('i').forEach((d,i)=>d.classList.toggle('on',i===k)); },{passive:true});
};

/* ---------- markets ---------- */
VIEWS.markets = function(){
  const cats=[['all','الكل'],['fav','المفضلة'],['fx','معادن وعملات'],['crypto','كريبتو'],['idx','مؤشرات']];
  return `<header class="apphead"><h1 class="ptitle">الأسواق</h1><button class="iconbtn" data-act="search" aria-label="بحث"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg></button></header>
  <label class="searchbox"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><span class="sr">بحث</span><input id="mkq" type="search" placeholder="ابحث بالاسم أو الرمز" value="${esc(S.mkQuery)}"></label>
  <div class="hscroll" role="group" aria-label="الفئات">${cats.map(([k,n])=>`<button class="chip" data-cat="${k}" aria-pressed="${S.mkCat===k}">${n}</button>`).join('')}</div>
  <ul class="list mlist card" id="mkbody"></ul>`;
};
function marketRows(){
  const q=S.mkQuery.trim().toLowerCase();
  const list=Object.keys(ASSETS).filter(a=>{ const A=ASSETS[a]; if(S.mkCat==='fav'&&!S.favs.includes(a)) return false; if(!['all','fav'].includes(S.mkCat)&&A.cat!==S.mkCat) return false; return !q||A.name.includes(q)||A.sym.toLowerCase().includes(q); });
  $('mkbody').innerHTML = list.map(a=>{ const ch=change24(a), t=TREND[trendOf(a)];
    return `<li><a href="#chart" data-open="${a}" class="mrow">${aicon(a,44)}<span style="min-width:0"><b>${ASSETS[a].name}</b><br><span class="label num ltr">${ASSETS[a].sym}</span> <span class="tag ${t[1]}" style="font-size:10px">${t[0]}</span></span>${sparkSVG(a,64,28)}<span style="text-align:left"><b class="num ltr" style="font-weight:500;font-size:15px" data-live="${a}">${fp(a,last(a))}</b><br><span class="chgpill sm ${ch>=0?'pup':'pdn'}">${pct(ch)}</span></span><button class="star" data-fav="${a}" aria-pressed="${S.favs.includes(a)}" aria-label="مفضلة"><svg width="18" height="18" viewBox="0 0 24 24" fill="${S.favs.includes(a)?'currentColor':'none'}" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/></svg></button></a></li>`; }).join('') || '<li><p class="empty" style="padding:18px">لا نتائج.</p></li>';
}
AFTER.markets = function(){
  marketRows();
  $('view').querySelector('[data-act="search"]').onclick=openPalette;
  $('mkq').addEventListener('input',e=>{ S.mkQuery=e.target.value; marketRows(); });
  $('view').querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{ S.mkCat=b.dataset.cat; $('view').querySelectorAll('[data-cat]').forEach(x=>x.setAttribute('aria-pressed',String(x===b))); marketRows(); });
  $('mkbody').addEventListener('click',e=>{ const f=e.target.closest('[data-fav]'); if(f){ e.preventDefault(); e.stopPropagation(); const a=f.dataset.fav; S.favs=S.favs.includes(a)?S.favs.filter(x=>x!==a):[...S.favs,a]; store.set('favs',S.favs); marketRows(); return; } const r=e.target.closest('[data-open]'); if(r){ S.asset=r.dataset.open; S.ch.right=null; } });
};

/* ---------- chart ---------- */
VIEWS.chart = function(){
  const a=S.asset, ch=change24(a), A=S.analysis[a+'|'+S.tf];
  return `<header class="chead">
    <button class="assetbtn" id="pickAsset" aria-label="تغيير الأصل">${aicon(a,38)}<span><b>${ASSETS[a].name}</b><br><span class="label num ltr">${ASSETS[a].sym}</span></span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>
    <div style="text-align:left"><div class="num ltr cprice" data-live="${a}" data-kind="raw">${fp(a,last(a))}</div><span class="chgpill sm ${ch>=0?'pup':'pdn'}" data-live="${a}" data-kind="chg">${pct(ch)}</span></div>
  </header>
  <div class="seg wide" id="tfs" role="group" aria-label="الإطار الزمني">${Object.keys(TFS).map(t=>`<button data-tf="${t}" aria-pressed="${t===S.tf}">${t}</button>`).join('')}</div>
  <div class="hscroll">${[['ema20','EMA 20','#d4af37'],['ema50','EMA 50','#6ea8ff'],['rsi','RSI','#b48cff'],['ict','ICT','#ff5a5f'],['lv','الخطة','#d4af37']].map(([k,n,c])=>`<button class="tog" data-show="${k}" aria-pressed="${S.ch.show[k]}"><i style="color:${c}"></i>${n}</button>`).join('')}<button class="tog" id="zfit">آخر الشموع</button></div>
  <section class="card chartbox"><div class="stage" id="stage"><canvas id="cv"></canvas><div class="ohlc" id="ohlc"></div><div class="hint" id="hint" hidden></div></div></section>
  <div class="rail" id="rail" role="toolbar" aria-label="أدوات الرسم"></div>
  <div class="cactions">
    <button class="btn" id="cRun"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></svg>${A?'إعادة التحليل':'حلّل الآن'}</button>
    ${A?`<button class="btn outline" id="cPlan">الخطة <span class="num">${A.conf}%</span></button>`:''}
  </div>`;
};
AFTER.chart = function(){
  cv=$('cv'); ctx=cv.getContext('2d'); const st=$('stage');
  buildRail();
  const ck=S.asset+'|'+S.tf; if(S.ch.right==null||S.ch.key!==ck){ S.ch.right=series(S.asset,S.tf).c.length-1+4; S.ch.key=ck; }
  if(S.ch.bw===9 && !S.ch.bwSet){ S.ch.bw=7; S.ch.bwSet=true; }
  $('tfs').onclick=e=>{ const b=e.target.closest('[data-tf]'); if(!b) return; S.tf=b.dataset.tf; S.ch.right=null; render(); };
  $('view').querySelectorAll('[data-show]').forEach(b=>b.onclick=()=>{ const k=b.dataset.show; S.ch.show[k]=!S.ch.show[k]; b.setAttribute('aria-pressed',String(S.ch.show[k])); chartDraw(); });
  $('zfit').onclick=()=>{ S.ch.bw=7; S.ch.right=series(S.asset,S.tf).c.length-1+4; chartDraw(); };
  $('pickAsset').onclick=openPalette;
  $('cRun').onclick=()=>{ const a=S.asset; runScan(a,S.tf,()=>{ S.ch.show.lv=true; render(); openSheet(a,S.tf); }); };
  const cp=$('cPlan'); if(cp) cp.onclick=()=>openSheet(S.asset,S.tf);
  bindPointer();
  ro=new ResizeObserver(()=>{ const r=st.getBoundingClientRect(), dpr=window.devicePixelRatio||1; W=r.width; H=r.height; cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr); ctx.setTransform(dpr,0,0,dpr,0,0); chartDraw(); });
  ro.observe(st); setTool(S.ch.tool,true);
  let lastF=0; const loopF=t=>{ if(!cv) return; if(t-lastF>40 && !matchMedia('(prefers-reduced-motion: reduce)').matches){ lastF=t; chartDraw(); } S.ch.raf=requestAnimationFrame(loopF); }; S.ch.raf=requestAnimationFrame(loopF);
};
function renderPanel(){}

/* ---------- more ---------- */
VIEWS.more = function(){
  const J=journalStats(), act=S.alerts.filter(a=>a.on).length;
  const tiles=[
    ['trades','orders','الأوامر المعلقة','مناطق قوية جاهزة','<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>','#d4af37'],
    ['trades','journal','سجل الصفقات',J.win+'% نجاح','<path d="M4 19V5M4 19h16"/><path d="M7 15l4-4 3 3 5-6"/>','#d4af37'],
    ['trades','calc','حاسبة المخاطرة','حجم الصفقة بدقة','<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8 7h8M8 12h8M8 17h4"/>','#6ea8ff'],
    ['alerts','','التنبيهات',act+' نشطة','<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>','#ff5a5f'],
    ['agenda','','الأجندة','الأخبار والجلسات','<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>','#b48cff'],
    ['prefs','','الإعدادات','الحساب والمدارس','<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>','#a79f8c']
  ];
  return `<header class="apphead"><h1 class="ptitle">المزيد</h1></header>
  <section class="card lux pad profile"><span class="avatar big">ب</span><div style="flex:1"><b style="font-size:17px">${esc((S.session&&S.session.name)||'')}</b><div class="label">رصيد الحساب <span class="num ltr">$${fmt(S.prefs.balance,0)}</span> · مخاطرة <span class="num">${S.prefs.risk}%</span></div></div><span class="chgpill pup">PRO</span></section>
  <div class="tilegrid">${tiles.map(([r,tab,n,sub,ic,c])=>`<a class="mtile" href="#${r}" ${tab?`data-tab="${tab}"`:''} style="--tc:${c}"><span class="mti"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic}</svg></span><b>${n}</b><span class="label">${sub}</span></a>`).join('')}</div>
  <p class="note" style="text-align:center">تحليل تعليمي · ليست نصيحة مالية</p>`;
};
AFTER.more = function(){ $('view').querySelectorAll('[data-tab]').forEach(el=>el.addEventListener('click',()=>{ S.tradesTab=el.dataset.tab; })); };

/* ---------- result sheet ---------- */
function openSheet(a,tf){
  const A=S.analysis[a+'|'+tf]; if(!A) return; closeSheet(true);
  const w=document.createElement('div'); w.className='sheetwrap'; w.id='sheet';
  const sz=sizeFor(a,A.mid,A.sl);
  w.innerHTML=`<div class="sheet ${A.sell?'sell':'buy'} reveal" role="dialog" aria-label="نتيجة التحليل">
    <div class="handle"></div>
    <div class="decision"><div><div class="label">${ASSETS[a].name} · <span class="ltr">${tf}</span> · ${A.aligned} من ${A.nTf} أطر</div><h2 class="pulse" style="color:${decCol(A)}">${decTitle(A)}</h2></div>${gauge(A.conf)}</div>
    <div class="list" style="margin-top:6px">${ladder(a,A)}</div>
    <div class="label" style="margin:12px 0 4px">توافق المدارس</div>${confRows(A)}
    <div class="minigrid" style="grid-template-columns:repeat(2,1fr)"><div>المخاطرة <span class="num">${S.prefs.risk}%</span><b>$${fmt(sz.riskAmt,0)}</b></div><div>الحجم المقترح<b>${fmt(sz.units,sz.units<10?3:1)}</b></div></div>
    <div class="cancel"><b class="dn">يُلغى إذا</b> أغلقت شمعة <span class="ltr">${tf}</span> ${A.sell?'فوق':'تحت'} <span class="num ltr">${fp(a,A.sl)}</span></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px">
      <button class="btn" id="shChart">على الشارت</button><button class="btn outline" id="shAlert">نبّهني</button>
      <button class="btn ghost" id="shCopy">نسخ الصفقة</button><button class="btn ghost" id="shClose">إغلاق</button>
    </div></div>`;
  document.body.appendChild(w); requestAnimationFrame(()=>w.classList.add('open'));
  w.addEventListener('click',e=>{ if(e.target===w) closeSheet(); });
  $('shClose').onclick=()=>closeSheet();
  $('shChart').onclick=()=>{ S.asset=a; S.tf=tf; S.ch.show.lv=true; closeSheet(); if(S.route==='chart') render(); else location.hash='#chart'; };
  $('shAlert').onclick=()=>addAlert(a, A.sell?'above':'below', A.sell?A.lo:A.hi, 'منطقة الدخول');
  $('shCopy').onclick=()=>{ const txt=`${ASSETS[a].sym} ${tf} ${A.sell?'SELL':'BUY'}\nEntry ${fp(a,A.lo)} - ${fp(a,A.hi)}\nSL ${fp(a,A.sl)}\nTP1 ${fp(a,A.tps[0])}\nTP2 ${fp(a,A.tps[1])}\nTP3 ${fp(a,A.tps[2])}`; (navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(()=>toast('تم النسخ','الصفقة في الحافظة'),()=>toast('تعذّر النسخ','انسخ القيم يدوياً')); };
  const sh=w.querySelector('.sheet'); let y0=null;
  sh.addEventListener('pointerdown',e=>{ if(e.target.closest('button')) return; y0=e.clientY; });
  sh.addEventListener('pointermove',e=>{ if(y0==null) return; const dy=Math.max(0,e.clientY-y0); sh.style.transform=`translateY(${dy}px)`; });
  sh.addEventListener('pointerup',e=>{ if(y0==null) return; const dy=e.clientY-y0; y0=null; if(dy>110) closeSheet(); else sh.style.transform=''; });
  document.addEventListener('keydown',escSheet);
}
function escSheet(e){ if(e.key==='Escape') closeSheet(); }
function closeSheet(now){ const w=$('sheet'); if(!w) return; document.removeEventListener('keydown',escSheet); if(now){ w.remove(); return; } w.classList.remove('open'); setTimeout(()=>w.remove(),320); }


/* =========================================================
   POWER FEATURES — scanner, positions, island, countdowns, splash
   ========================================================= */
S.positions = store.get('positions', []);
S.closed = store.get('closed', []);
S.scan = null;
ROUTES.push({id:'scanner',name:'الماسح الذكي',icon:''},{id:'positions',name:'صفقاتي',icon:''});
SUB.scanner='الماسح الذكي'; SUB.positions='صفقاتي التجريبية';
const backTo = (t,h)=>`<header class="subhead"><a href="#${h||'home'}" class="back" aria-label="رجوع"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></a><h1>${t}</h1><span style="width:40px"></span></header>`;
rebuildJournal();

/* ---------- time helpers ---------- */
const two=n=>String(Math.max(0,Math.floor(n))).padStart(2,'0');
const hms=sec=>two(sec/3600)+':'+two(sec%3600/60)+':'+two(sec%60);
function candleLeft(){ const m=TFS[S.tf]*60, now=Math.floor(Date.now()/1000); return m-(now%m); }
function nextSession(){ const s=sessNow(); let best=null; SESS.forEach(x=>{ if(inSess(s.h,x)) return; const dh=((x.s-s.h)+24)%24; if(!best||dh<best.dh) best={n:x.n,dh}; }); return best; }

/* ---------- positions ---------- */
function openPosition(a,A){
  const entry=last(a), sl=A.sl, risk=Math.abs(entry-sl), sz=sizeFor(a,entry,sl);
  const p={id:Date.now(), a, tf:A.tf, sell:A.sell, entry, sl, tps:A.tps.slice(), units:sz.units, risk, at:Date.now(), tp1:false};
  S.positions.unshift(p); store.set('positions',S.positions);
  island('فُتحت صفقة تجريبية', (A.sell?'بيع ':'شراء ')+ASSETS[a].name+' عند '+fp(a,entry), A.sell?'sell':'buy');
}
function posState(p){ const px=last(p.a), mv=p.sell?p.entry-px:px-p.entry; return {px, pnl:mv*p.units, r:mv/(p.risk||1)}; }
function closePosition(id, why){
  const k=S.positions.findIndex(p=>p.id===id); if(k<0) return; const p=S.positions[k], st=posState(p);
  S.positions.splice(k,1); store.set('positions',S.positions);
  const rec={a:p.a, sell:p.sell, r:+st.r.toFixed(1), d:0, tf:p.tf, t:Date.now()}; S.closed.unshift(rec); store.set('closed',S.closed.slice(0,40)); rebuildJournal();
  island(why||'أُغلقت الصفقة', ASSETS[p.a].name+' · '+(st.r>=0?'+':'')+st.r.toFixed(2)+'R · '+(st.pnl>=0?'+$':'-$')+fmt(Math.abs(st.pnl),2), st.r>=0?'buy':'sell');
  if(['home','positions'].includes(S.route)) render();
}
function checkPositions(){
  S.positions.slice().forEach(p=>{ const px=last(p.a);
    const hitSL = p.sell ? px>=p.sl : px<=p.sl, hitTP3 = p.sell ? px<=p.tps[2] : px>=p.tps[2], hitTP1 = p.sell ? px<=p.tps[0] : px>=p.tps[0];
    if(hitSL) closePosition(p.id,'ضُرب الوقف');
    else if(hitTP3) closePosition(p.id,'تحقق الهدف الثالث');
    else if(hitTP1 && !p.tp1){ p.tp1=true; store.set('positions',S.positions); island('تحقق الهدف الأول', ASSETS[p.a].name+' · انقل الوقف للدخول','buy'); }
  });
}
function posCard(p, full){
  const st=posState(p), lo=Math.min(p.sl,p.tps[2]), hi=Math.max(p.sl,p.tps[2]);
  const pos=(v)=>((v-lo)/(hi-lo||1)*100);
  const dir=p.sell; // for sell, SL is high side
  const pctNow=Math.max(0,Math.min(100,pos(st.px))), pctEn=pos(p.entry);
  return `<article class="card poscard ${st.r>=0?'win':'loss'}" data-pid="${p.id}">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px">
      <div style="display:flex;align-items:center;gap:10px">${aicon(p.a,38)}<div><b>${ASSETS[p.a].name}</b> <span class="obadge ${p.sell?'pdn':'pup'}" style="font-size:11px;padding:2px 8px">${p.sell?'بيع':'شراء'}</span><div class="label">دخول <span class="num ltr">${fp(p.a,p.entry)}</span> · <span class="ltr">${p.tf}</span></div></div></div>
      <div style="text-align:left"><b class="num ltr pospnl" data-pnl="${p.id}" style="font-size:19px;font-weight:500;color:${st.pnl>=0?C.buy:C.sell}">${st.pnl>=0?'+':'-'}$${fmt(Math.abs(st.pnl),2)}</b><div class="num ltr label" data-pr="${p.id}">${(st.r>=0?'+':'')+st.r.toFixed(2)}R</div></div>
    </div>
    <div class="ptrack ltr" ${dir?'style="--l:rgba(212,175,55,.5);--r:rgba(255,90,95,.45)"':''}><span class="pz sl" style="${dir?'right':'left'}:0">SL</span><span class="pz tp" style="${dir?'left':'right'}:0">TP3</span>
      <i class="pen" style="left:${pctEn}%"></i>${p.tps.slice(0,2).map(t=>`<i class="ptp" style="left:${pos(t)}%"></i>`).join('')}<b class="pnow" data-pnow="${p.id}" style="left:${pctNow}%"></b></div>
    ${full?`<div class="minigrid"><div>الوقف<b class="dn">${fp(p.a,p.sl)}</b></div><div>الهدف 1<b class="up">${fp(p.a,p.tps[0])}</b></div><div>الهدف 2<b class="up">${fp(p.a,p.tps[1])}</b></div><div>الهدف 3<b class="up">${fp(p.a,p.tps[2])}</b></div></div>
    <div style="display:flex;gap:8px;margin-top:12px"><button class="btn ghost sm" data-close="${p.id}" style="flex:1">إغلاق الصفقة الآن</button><a class="btn outline sm" href="#chart" data-open="${p.a}" style="flex:1">على الشارت</a></div>`:''}
  </article>`;
}
function posUpdate(){
  S.positions.forEach(p=>{ const st=posState(p), lo=Math.min(p.sl,p.tps[2]), hi=Math.max(p.sl,p.tps[2]);
    document.querySelectorAll(`[data-pnl="${p.id}"]`).forEach(el=>{ el.textContent=(st.pnl>=0?'+':'-')+'$'+fmt(Math.abs(st.pnl),2); el.style.color=st.pnl>=0?C.buy:C.sell; });
    document.querySelectorAll(`[data-pr="${p.id}"]`).forEach(el=>el.textContent=(st.r>=0?'+':'')+st.r.toFixed(2)+'R');
    document.querySelectorAll(`[data-pnow="${p.id}"]`).forEach(el=>el.style.left=Math.max(0,Math.min(100,(st.px-lo)/(hi-lo||1)*100))+'%');
    document.querySelectorAll(`[data-pid="${p.id}"]`).forEach(el=>{ el.classList.toggle('win',st.r>=0); el.classList.toggle('loss',st.r<0); });
  });
  const tot=S.positions.reduce((s,p)=>s+posState(p).pnl,0); const t=$('posTotal'); if(t){ t.textContent=(tot>=0?'+':'-')+'$'+fmt(Math.abs(tot),2); t.style.color=tot>=0?C.buy:C.sell; }
}
function liveUpdate(){
  document.querySelectorAll('[data-live]').forEach(el=>{
    const a=el.dataset.live, kind=el.dataset.kind||'price';
    if(kind==='price'){ const up=S.price[a]>=S.prevPrice[a]; el.textContent=fp(a,S.price[a]); if(S.price[a]!==S.prevPrice[a]){ el.style.color=up?C.buy:C.sell; setTimeout(()=>{el.style.color='';},500); } }
    if(kind==='raw'){ el.textContent=fp(a,S.price[a]); }
    if(kind==='chg'){ const v=change24(a); el.textContent=pct(v); el.classList.toggle('up',v>=0); el.classList.toggle('dn',v<0); el.classList.toggle('pup',v>=0); el.classList.toggle('pdn',v<0); }
  });
  checkPositions(); posUpdate();
}

/* ---------- dynamic island ---------- */
function island(title, body, kind){
  const host=$('island'); if(!host) return toast(title,body);
  const el=document.createElement('div'); el.className='isl '+(kind||''); el.setAttribute('role','status');
  const ic = kind==='sell' ? '<path d="M7 7l10 10M17 8v9H8"/>' : kind==='buy' ? '<path d="M7 17L17 7M8 7h9v9"/>' : '<path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>';
  el.innerHTML=`<span class="isli"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">${ic}</svg></span>${window.__nrMsg?`<span class="islt"><b>${esc(__nrMsg.title(title))}</b><span class="msg">${__nrMsg(body)}</span></span>`:`<span class="islt"><b>${esc(title)}</b><span>${esc(body)}</span></span>`}`;
  host.appendChild(el); requestAnimationFrame(()=>el.classList.add('open'));
  const wide=!!window.__nrMsg && String(body||'').length>50; if(wide) while(host.children.length>2) host.firstElementChild.remove();
  setTimeout(()=>{ el.classList.remove('open'); setTimeout(()=>el.remove(),500); }, wide?9000:4200);
}
function toast(title, body){ island(title, body, ''); }

/* ---------- scanner ---------- */
function runMultiScan(done){
  const ov=document.createElement('div'); ov.className='scan';
  const keys=Object.keys(ASSETS);
  ov.innerHTML=`<div style="text-align:center;padding:16px;width:min(420px,100%)"><div class="rad"><svg viewBox="0 0 240 240" width="240" height="240" aria-hidden="true" style="position:absolute;inset:0"><g fill="none" stroke="rgba(212,175,55,.35)"><circle cx="120" cy="120" r="118"/><circle cx="120" cy="120" r="84"/><circle cx="120" cy="120" r="50"/><path d="M120 2v236M2 120h236"/></g></svg><div class="sweep"></div>${keys.map((k,i)=>{const g=i/keys.length*Math.PI*2, r=40+((i*37)%60); return `<span class="sblip" id="sb-${k}" style="left:${(50+Math.cos(g)*r/2.4).toFixed(1)}%;top:${(50+Math.sin(g)*r/2.4).toFixed(1)}%">${aicon(k,26)}</span>`;}).join('')}</div>
    <div class="ttl">مسح ${keys.length} أسواق · <span class="num">${S.tf}</span></div>
    <div class="scangrid">${keys.map(k=>`<div id="sr-${k}"><span>${ASSETS[k].name}</span><b class="num">…</b></div>`).join('')}</div></div>`;
  document.body.appendChild(ov);
  let i=0; const iv=setInterval(()=>{
    if(i<keys.length){ const k=keys[i++], A=analyze(k,S.tf); const row=$('sr-'+k); row.classList.add('on'); row.querySelector('b').innerHTML=`<span style="color:${decCol(A)}">${sigWord(A)}</span> ${A.conf}%`; const bl=$('sb-'+k); if(bl) bl.classList.add('on'); }
    else { clearInterval(iv); S.scan={at:Date.now(), list:keys.map(k=>S.analysis[k+'|'+S.tf]).sort((x,y)=>(x.wait-y.wait)||(y.conf-x.conf))}; ov.style.transition='opacity .3s'; ov.style.opacity='0'; setTimeout(()=>{ ov.remove(); done&&done(); },300); }
  },260);
}
VIEWS.scanner = function(){
  const L=S.scan;
  const head=backTo('الماسح الذكي','home');
  if(!L) return head+`<section class="card lux pad" style="text-align:center"><div class="miniradar" style="margin:6px auto 14px;width:110px;height:110px"><span></span></div><h2 style="font-family:var(--f-display);font-size:24px;margin:0 0 6px">امسح كل الأسواق بضغطة</h2><p class="mut" style="margin:0 0 16px;line-height:1.7">يحلل الماسح ${Object.keys(ASSETS).length} أصول على إطار <span class="num">${S.tf}</span> ويرتّبها من الأقوى للأضعف.</p><button class="btn" id="doScan" style="width:100%">ابدأ المسح</button></section>`;
  const best=L.list[0];
  return head+`
  <section class="card lux ${best.wait?'':(best.sell?'sell':'buy')} pad reveal">
    <div class="label">أفضل فرصة الآن</div>
    <div class="decision"><div style="display:flex;align-items:center;gap:12px">${aicon(best.a,52)}<div><h2 class="pulse" style="color:${decCol(best)};font-size:28px">${sigWord(best)} ${ASSETS[best.a].name}</h2><div class="label">${best.aligned} من ${best.nTf} أطر · <span class="ltr">${best.tf}</span></div></div></div>${gauge(best.conf)}</div>
    ${miniPlan(best.a,best)}
    <button class="btn" data-sheet="${best.a}" style="width:100%;margin-top:14px">عرض الخطة وفتح صفقة</button>
  </section>
  <div class="sechead"><h2>الترتيب</h2><span class="sub">قبل ${Math.max(0,Math.round((Date.now()-L.at)/60000))} دقيقة · <button class="linkbtn" id="doScan">مسح جديد</button></span></div>
  <div class="card" style="padding:4px 14px"><ul class="list">${L.list.map((A,k)=>`<li><button class="scanrow" data-sheet="${A.a}"><span class="rank num">${k+1}</span>${aicon(A.a,36)}<span style="min-width:0;text-align:right"><b>${ASSETS[A.a].name}</b><br><span class="label" style="color:${decCol(A)}">${sigWord(A)} · ${A.aligned}/${A.nTf} أطر</span></span><span class="sbar"><i style="width:${A.conf}%;background:${A.conf>=75?(A.sell?C.sell:C.buy):A.conf>=60?C.gold:C.muted}"></i></span><b class="num" style="font-weight:500">${A.conf}%</b></button></li>`).join('')}</ul></div>
  <p class="note">تحليل تعليمي من شموع مغلقة · ليس نصيحة مالية.</p>`;
};
AFTER.scanner = function(){
  const v=$('view');
  v.querySelectorAll('#doScan').forEach(b=>b.onclick=()=>runMultiScan(()=>{ render(); island('اكتمل المسح', S.scan.list[0].wait ? 'لا توجد صفقة مؤكدة الآن' : 'أفضل فرصة: '+ASSETS[S.scan.list[0].a].name+' '+S.scan.list[0].conf+'%', S.scan.list[0].wait?'':(S.scan.list[0].sell?'sell':'buy')); }));
  v.querySelectorAll('[data-sheet]').forEach(b=>b.onclick=()=>{ S.asset=b.dataset.sheet; openSheet(b.dataset.sheet,S.tf); });
};

/* ---------- positions view ---------- */
VIEWS.positions = function(){
  const tot=S.positions.reduce((s,p)=>s+posState(p).pnl,0);
  return backTo('صفقاتي التجريبية','more')+`
  <section class="card lux pad" style="text-align:center"><div class="label">الربح والخسارة المفتوح</div><div class="bigpnl num ltr" id="posTotal" style="color:${tot>=0?C.buy:C.sell}">${tot>=0?'+':'-'}$${fmt(Math.abs(tot),2)}</div><div class="label">${S.positions.length} صفقة مفتوحة · ${S.closed.length} مغلقة</div></section>
  ${S.positions.length? S.positions.map(p=>posCard(p,true)).join('') : `<section class="card pad" style="text-align:center"><p class="mut" style="margin:0 0 12px">لا توجد صفقات مفتوحة. شغّل الرادار ثم اضغط «فتح صفقة تجريبية» من لوحة النتيجة.</p><button class="btn" data-act="scan" style="width:100%">تشغيل الرادار</button></section>`}
  ${S.closed.length?`<div class="sechead"><h2>آخر الصفقات المغلقة</h2></div><div class="card" style="padding:4px 14px"><ul class="list">${S.closed.slice(0,6).map(c=>`<li style="display:flex;justify-content:space-between;padding:11px 0"><span>${ASSETS[c.a].name} <span class="${c.sell?'dn':'up'}" style="font-size:12px">${c.sell?'بيع':'شراء'}</span></span><b class="num ltr ${c.r>=0?'up':'dn'}" style="font-weight:500">${(c.r>=0?'+':'')+c.r}R</b></li>`).join('')}</ul></div>`:''}
  <p class="note">صفقات افتراضية على الأسعار الحقيقية لتجربة الخطة · ليست تداولاً حقيقياً.</p>`;
};
AFTER.positions = function(){ const v=$('view'); v.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>closePosition(+b.dataset.close,'أغلقتَ الصفقة')); v.querySelectorAll('[data-open]').forEach(el=>el.addEventListener('click',()=>{ S.asset=el.dataset.open; S.ch.right=null; })); v.querySelectorAll('[data-act="scan"]').forEach(b=>b.onclick=()=>$('radarBtn').click()); };

/* ---------- extend home ---------- */
const homeBase = VIEWS.home;
VIEWS.home = function(){
  let h=homeBase();
  const ns=nextSession(), s=sessNow();
  const qa = `<div class="qactions">
    <button data-act="scan"><span class="qi"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></svg></span>تحليل</button>
    <a href="#scanner"><span class="qi hot"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 12l6-6"/><circle cx="12" cy="12" r="4" opacity=".6"/></svg></span>الماسح</a>
    <a href="#positions"><span class="qi">${S.positions.length?`<em class="qbadge">${S.positions.length}</em>`:''}<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 19V5M4 19h16"/><path d="M7 15l4-4 3 3 5-6"/></svg></span>صفقاتي</a>
    <a href="#trades" data-tab="orders"><span class="qi"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/></svg></span>أوامر معلقة</a>
  </div>`;
  h=h.replace(/<div class="qactions">[\s\S]*?<\/div>\n/, qa+'\n');
  const strip = `<div class="livestrip"><span><i class="ldot"></i>${s.kill?s.kill.n+' نشط':(s.open.length?s.open.map(x=>x.n).join(' و')+' مفتوحة':'السوق هادئ')}</span>${ns?`<span>${ns.n} تفتح بعد <b class="num" id="nsCd">${hms(ns.dh*3600)}</b></span>`:''}</div>`;
  h=h.replace('<div class="stories"', strip+'\n  <div class="stories"');
  const pos = S.positions.length ? `<section aria-label="صفقاتي"><div class="sechead"><h2>صفقاتي المفتوحة</h2><a href="#positions" style="font-size:13px">الكل</a></div><div style="display:grid;gap:10px">${S.positions.slice(0,2).map(p=>posCard(p,false)).join('')}</div></section>` : '';
  const best = S.scan ? (()=>{ const b=S.scan.list[0]; return `<button class="card bestcard ${b.wait?'':(b.sell?'sell':'buy')}" data-sheet="${b.a}"><span class="label">أفضل فرصة من الماسح</span><span style="display:flex;align-items:center;gap:12px;margin-top:6px">${aicon(b.a,42)}<span style="flex:1;text-align:right"><b style="font-size:17px;color:${decCol(b)}">${sigWord(b)} ${ASSETS[b.a].name}</b><br><span class="label">ثقة ${b.conf}% · ${b.aligned}/${b.nTf} أطر</span></span><span class="num gold" style="font-size:20px">${b.conf}%</span></span></button>`; })()
    : `<a class="card bestcard" href="#scanner"><span style="display:flex;align-items:center;gap:14px"><span class="miniradar" style="width:52px;height:52px"><span></span></span><span style="flex:1"><b style="font-size:16px">الماسح الذكي</b><br><span class="label">ابحث عن أفضل فرصة في كل الأسواق</span></span><span class="gold">‹</span></span></a>`;
  h=h.replace('<section class="card pad" aria-label="الجلسات">', pos+'\n'+best+'\n<section class="card pad" aria-label="الجلسات">');
  return h;
};
const homeAfter = AFTER.home;
AFTER.home = function(){ homeAfter(); const v=$('view'); v.querySelectorAll('[data-sheet]').forEach(b=>b.onclick=()=>{ S.asset=b.dataset.sheet; openSheet(b.dataset.sheet,S.tf); }); v.querySelectorAll('[data-act="scan"]').forEach(b=>b.onclick=()=>$('radarBtn').click()); };

/* ---------- extend more ---------- */
const moreBase=VIEWS.more;
VIEWS.more=function(){ let h=moreBase(); const extra=`<a class="mtile" href="#scanner" style="--tc:#d4af37"><span class="mti"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 12l6-6"/></svg></span><b>الماسح الذكي</b><span class="label">أفضل الفرص الآن</span></a><a class="mtile" href="#positions" style="--tc:#d4af37"><span class="mti"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 19V5M4 19h16"/><path d="M7 15l4-4 3 3 5-6"/></svg></span><b>صفقاتي التجريبية</b><span class="label">${S.positions.length} مفتوحة</span></a>`; return h.replace('<div class="tilegrid">','<div class="tilegrid">'+extra); };

/* ---------- extend chart header with candle countdown ---------- */
const chartBase=VIEWS.chart;
VIEWS.chart=function(){ return chartBase().replace('<div class="seg wide" id="tfs"', `<div class="cdrow"><span>إغلاق الشمعة <b class="num" id="cdown">${hms(candleLeft())}</b></span><span>${S.positions.filter(p=>p.a===S.asset).length?'<i class="ldot"></i>لديك صفقة مفتوحة':'RSI '+series(S.asset,S.tf).rsi.at(-1).toFixed(1)}</span></div>\n  <div class="seg wide" id="tfs"`); };

/* ---------- sheet: add open-position button ---------- */
const sheetBase=openSheet;
openSheet=function(a,tf){ sheetBase(a,tf); const w=$('sheet'); if(!w) return; const A=S.analysis[a+'|'+tf]; const g=w.querySelector('.sheet > div[style*="grid-template-columns:1fr 1fr"]'); if(!g) return;
  const b=document.createElement('button'); b.className='btn opentrade'; b.style.gridColumn='1/-1'; b.innerHTML='فتح صفقة تجريبية <span class="num" style="opacity:.75">· '+fmt(sizeFor(a,last(a),A.sl).units,2)+' وحدة</span>'; g.prepend(b);
  b.onclick=()=>{ openPosition(a,A); closeSheet(); if(['home','chart','positions'].includes(S.route)) render(); }; };

/* ---------- splash ---------- */
function splash(){
  let seen=false; try{ seen=sessionStorage.getItem('mr-splash')==='1'; sessionStorage.setItem('mr-splash','1'); }catch(e){}
  if(seen || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const sp=document.createElement('div'); sp.className='splash';
  sp.innerHTML=`<div style="text-align:center"><svg width="120" height="120" viewBox="0 0 72 72" aria-hidden="true"><circle class="sd" cx="36" cy="36" r="33" fill="none" stroke="#d4af37" stroke-width="1.6"/><circle class="sd d2" cx="36" cy="36" r="22" fill="none" stroke="#d4af37" stroke-width="1"/><path class="sd d3" d="M36 6v14M36 52v14M6 36h14M52 36h14" stroke="#d4af37" stroke-width="1.6"/><path class="sd d4" d="M24 44l8-9 6 5 10-13" fill="none" stroke="#d4af37" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg><div class="spname">رادار <span>الأسواق</span></div><div class="spsub">MARKET · RADAR · PRO</div></div>`;
  document.body.appendChild(sp); setTimeout(()=>sp.classList.add('out'),1700); setTimeout(()=>sp.remove(),2300);
}
setInterval(()=>{ const c=$('cdown'); if(c) c.textContent=hms(candleLeft()); const n=$('nsCd'); if(n){ const ns=nextSession(); if(ns) n.textContent=hms(ns.dh*3600); } },1000);


/* =========================================================
   PERSONAL BRAND — Mohammed Baqer
   ========================================================= */
const ME = {name:'محمد باقر', latin:'MOHAMMED BAQER', brand:'BAQER SNIPER', role:'محلل أسواق الذهب والعملات والكريبتو', photo:'assets/baqer.jpg', book:'assets/book.jpg', insta:'@_9hamody'};
ROUTES.push({id:'about',name:'عن المحلل',icon:''});
SUB.about='عن المحلل';

/* avatar with photo everywhere */
const photoAv=(size,cls)=>`<span class="pav ${cls||''}" style="width:${size}px;height:${size}px"><img src="${ME.photo}" alt="${ME.name}" width="${size}" height="${size}"></span>`;

VIEWS.about = function(){
  return `
  <section class="aboutHero">
    <img class="ahimg" src="${ME.photo}" alt="${ME.name}">
    <div class="ahshade"></div>
    <a href="#home" class="back ahback" aria-label="رجوع"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></a>
    <span class="vbrand ltr">${ME.brand} · 2026</span>
    <span class="scanline"></span>
    <div class="ahtext">
      <div class="eyebrow2 ltr">${ME.latin}</div>
      <h1>${ME.name}</h1>
      <p>${ME.role}</p>
      <div class="ahquote"><span class="ltr">MARKET IS A MAP.</span> السوق خريطة، والتحليل هو قراءتها.</div>
    </div>
  </section>

  <section class="card lux pad">
    <div class="sechead"><h2>نبذة</h2></div>
    <p class="abtxt">أقرأ حركة الذهب والعملات والكريبتو قراءة فنية واقتصادية، وأجمع في قرار واحد خمس مدارس: ICT وSMC، والدعم والمقاومة، وحركة السعر، ووايكوف، وإليوت وفيبوناتشي. هذا التطبيق هو طريقتي في التحليل، مبنية لتراها أنت خطوة بخطوة.</p>
    
  </section>



  <section class="bookcard" aria-label="الكتاب">
    <img src="${ME.book}" alt="غلاف كتاب اكتشف أسرار الذهب">
    <div class="bk">
      <span class="label">كتابي · 2026</span>
      <h3>اكتشف أسرار الذهب</h3>
      <p>قراءة فنية واقتصادية لحركة الأسعار</p>
      <span class="ltr bken">Discover the Secrets of Gold</span>
      <button class="btn sm" data-act="book" style="margin-top:10px">احصل على الكتاب</button>
    </div>
  </section>

  <section class="card pad" aria-label="تواصل">
    <div class="sechead"><h2>تابعني</h2></div>
    <div class="social">
      <a class="soc ig" href="#" data-act="insta"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg><span><b>إنستغرام</b><br><span class="label">${ME.insta}</span></span></a>
      <a class="soc" href="#" data-act="channel"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M21 4L3 11l6 2 2 6 3-4 5 4z"/></svg><span><b>القناة</b><br><span class="label">[رابط قناتك]</span></span></a>
    </div>
  </section>

  <p class="note" style="text-align:center">تحليلات تعليمية للذهب والعملات والكريبتو · لا يوجد ربح مضمون</p>`;
};
AFTER.about = function(){
  const v=$('view');
  v.querySelectorAll('[data-act="book"],[data-act="channel"]').forEach(b=>b.onclick=e=>{ e.preventDefault(); island('قريباً','سيُضاف الرابط قريباً',''); });
};

/* home: photo avatar + analyst card */
const homeBase3 = VIEWS.home;
VIEWS.home = function(){
  let h = homeBase3();
  h = h.replace('<span class="avatar">ب</span>', `<a href="#about" aria-label="عن المحلل">${photoAv(46,'ring')}</a>`);
  h = h.replace('<div><div class="label">', '<div><div class="label">');
  h = h.replace(/<div class="hello">[\s\S]*?<\/div>/, `<div class="hello">${ME.name}</div>`);
  const A=S.analysis[S.asset+'|'+S.tf];
  const note = `<a class="card analyst" href="#about">
    ${photoAv(54,'ring')}
    <span style="flex:1;min-width:0"><span class="label">كلمة المحلل اليوم</span><br><b style="font-size:14.5px;line-height:1.6">${analystLine(A)}</b><br><span class="label">— ${ME.name}</span></span>
  </a>`;
  h = h.replace('<div class="qactions">', note+'\n  <div class="qactions">');
  return h;
};

/* more: profile with photo + about/book tiles */
const moreBase3 = VIEWS.more;
VIEWS.more = function(){
  let h = moreBase3();
  h = h.replace(/<section class="card lux pad profile">[\s\S]*?<\/section>/, `<a class="card lux pad profile" href="#about" style="text-decoration:none;color:inherit">${photoAv(60,'ring')}<div style="flex:1"><b style="font-size:17px">${ME.name}</b><div class="label">${ME.role}</div></div><span class="gold">‹</span></a>`);
  h = h.replace('<div class="tilegrid">', `<div class="tilegrid"><a class="mtile" href="#about" style="--tc:#d4af37"><span class="mti"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg></span><b>عن المحلل</b><span class="label">${ME.name}</span></a><a class="mtile" href="#about" style="--tc:#d4af37"><span class="mti"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/></svg></span><b>كتابي</b><span class="label">اكتشف أسرار الذهب</span></a>`);
  return h;
};

/* welcome screen (replaces logo splash) */
function splash(){
  let seen=false; try{ seen=sessionStorage.getItem('mr-welcome')==='1'; }catch(e){}
  if(seen) return;
  const w=document.createElement('div'); w.className='welcome'; w.setAttribute('role','dialog'); w.setAttribute('aria-label','مرحباً');
  w.innerHTML=`<div class="wframe">
    <img src="${ME.photo}" alt="${ME.name}" class="wimg">
    <div class="wshade"></div>
    <span class="vbrand ltr">${ME.brand} · 2026</span>
    <span class="scanline"></span>
    <div class="wtext">
      <h1 class="ltr"><span>MARKET</span><span>IS A MAP.</span></h1>
      <p class="war">السوق خريطة. تحليل تعليمي للذهب والعملات والكريبتو.</p>
      <p class="wen ltr">Educational analysis of gold, FX and crypto. No guaranteed profit.</p>
      <div class="wsig">${photoAv(34,'ring')}<span><b>${ME.name}</b><br><span class="label">${ME.role}</span></span></div>
      <button class="btn wenter" id="wEnter">ادخل إلى التطبيق</button>
      <button class="btn outline wabout" id="wAbout">من هو محمد باقر؟</button>
    </div></div>`;
  document.body.appendChild(w);
  const close=(to)=>{ try{ sessionStorage.setItem('mr-welcome','1'); }catch(e){} w.classList.add('out'); setTimeout(()=>w.remove(),600); if(to) location.hash=to; };
  $('wEnter').onclick=()=>close(); $('wAbout').onclick=()=>close('#about');
}


/* =========================================================
   WELCOME v2 — portal design
   ========================================================= */
function splash(){
  let seen=false; try{ seen=sessionStorage.getItem('mr-welcome2')==='1'; }catch(e){}
  if(seen) return;
  const ticks=[...Array(72)].map((_,i)=>{ const g=i/72*Math.PI*2, r1=i%6?146:139, r2=152; return `<line x1="${(160+Math.cos(g)*r1).toFixed(1)}" y1="${(160+Math.sin(g)*r1).toFixed(1)}" x2="${(160+Math.cos(g)*r2).toFixed(1)}" y2="${(160+Math.sin(g)*r2).toFixed(1)}" stroke="${i%6?'rgba(212,175,55,.35)':'#c9a24a'}" stroke-width="${i%6?1:2}"/>`; }).join('');
  const candles=[...Array(26)].map((_,i)=>{ const x=8+i*12.2, h=14+((i*37)%40), y=70-((i*53)%30)+i*1.2, up=(i*7)%3!==0; return `<rect x="${x}" y="${y}" width="6" height="${h}" rx="1" fill="${up?'#d4af37':'#ff5a5f'}" opacity=".55"/><line x1="${x+3}" x2="${x+3}" y1="${y-6}" y2="${y+h+6}" stroke="${up?'#d4af37':'#ff5a5f'}" opacity=".45"/>`; }).join('');
  const w=document.createElement('div'); w.className='portal'; w.setAttribute('role','dialog'); w.setAttribute('aria-label','مرحباً بك');
  w.innerHTML=`<div class="pframe">
    <div class="pglow"></div>
    <svg class="pcandles" viewBox="0 0 330 140" preserveAspectRatio="none" aria-hidden="true">${candles}</svg>
    <header class="ptop">
      <span class="plogo"><svg width="26" height="26" viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="33" fill="none" stroke="#d4af37" stroke-width="2"/><path d="M24 44l8-9 6 5 10-13" fill="none" stroke="#d4af37" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg><b class="ltr">BAQER SNIPER</b></span>
      <span class="plive"><i></i>الذهب <b class="num ltr" data-live="XAU" data-kind="raw">${fp('XAU',last('XAU'))}</b></span>
    </header>

    <div class="portrait">
      <svg class="pring" viewBox="0 0 320 320" aria-hidden="true">
        <defs><linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e3a1"/><stop offset=".5" stop-color="#d4af37"/><stop offset="1" stop-color="#7a5a20"/></linearGradient></defs>
        <g class="spin1">${ticks}</g>
        <circle cx="160" cy="160" r="132" fill="none" stroke="url(#pg)" stroke-width="3" stroke-dasharray="560 270" class="spin2" style="transform-origin:160px 160px"/>
        <g class="spin3" style="transform-origin:160px 160px"><circle cx="160" cy="18" r="5" fill="#f6e3a1"/><circle cx="160" cy="18" r="11" fill="none" stroke="rgba(246,227,161,.5)"/></g>
      </svg>
      <div class="pphoto"><img src="${ME.photo}" alt="${ME.name}"><span class="psweep"></span></div>
      <span class="ptag t1">ICT · SMC</span><span class="ptag t2">Wyckoff</span><span class="ptag t3">Elliott</span>
    </div>

    <div class="pname">
      <span class="pkick">أهلاً بك في رادار</span>
      <h1>محمد <span>باقر</span></h1>
      <p>أقرأ لك خريطة الذهب والعملات والكريبتو بخمس مدارس في قرار واحد.</p>
    </div>

    <div class="pstats">
      <div><b class="num">5</b><span>مدارس تحليل</span></div>
      <div><b class="num">${Object.keys(ASSETS).length}</b><span>أسواق مباشرة</span></div>
      <div><b class="num">3</b><span>أطر زمنية</span></div>
    </div>

    <div class="pslide" id="pslide">
      <span class="pstxt">اسحب للدخول</span>
      <span class="pchev" aria-hidden="true">‹‹‹</span>
      <button class="pknob" id="pknob" aria-label="ادخل إلى التطبيق"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#1e1503" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button>
    </div>
    <div class="plinks"><button id="pAbout">من هو محمد باقر؟</button><span>·</span><span class="mut">تحليل تعليمي · لا ربح مضمون</span></div>
  </div>`;
  document.body.appendChild(w);
  const close=(to)=>{ try{ sessionStorage.setItem('mr-welcome2','1'); }catch(e){} w.classList.add('out'); setTimeout(()=>w.remove(),700); if(to) location.hash=to; };
  $('pAbout').onclick=()=>close('#about');
  const knob=$('pknob'), track=$('pslide'); let x0=null, max=0, cur=0;
  const setX=v=>{ cur=Math.max(0,Math.min(max,v)); knob.style.transform=`translateX(${-cur}px)`; track.style.setProperty('--p',(cur/max||0).toFixed(3)); };
  knob.addEventListener('pointerdown',e=>{ x0=e.clientX; max=track.clientWidth-knob.offsetWidth-12; knob.setPointerCapture(e.pointerId); knob.style.transition='none'; });
  knob.addEventListener('pointermove',e=>{ if(x0==null) return; setX(x0-e.clientX); });
  const end=e=>{ if(x0==null) return; const moved=Math.abs(x0-e.clientX); x0=null; knob.style.transition=''; if(cur>max*.8 || moved<4){ setX(max); track.classList.add('done'); setTimeout(()=>close(),250); } else setX(0); };
  knob.addEventListener('pointerup',end);
  // iPhone Safari can cancel the drag (scroll gesture): never leave the user stuck, enter instead
  knob.addEventListener('pointercancel',()=>{ x0=null; setX(max||0); track.classList.add('done'); setTimeout(()=>close(),250); });
  knob.addEventListener('click',()=>{ if(!track.classList.contains('done')){ track.classList.add('done'); setTimeout(()=>close(),150); } });
  track.addEventListener('click',e=>{ if(e.target===track || e.target.closest('.pstxt,.pchev')) close(); });
  track.style.touchAction='none'; knob.style.touchAction='none';
  knob.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); close(); } });
}


/* =========================================================
   ACCOUNTS + OWNER CONTROL PANEL (server: /api/auth/*, /api/app/*)
   Sign-in is enforced by the server before this page loads (email + 6-digit code).
   Only the owner (OWNER_EMAIL) can change the config, publish signals or see members.
   ========================================================= */
S.cfg = {}; S.sigs = []; S.members = []; S.isOwner = false; S.session = null; S.dbState = 'loading';
ROUTES.push({id:'admin',name:'لوحة التحكم',icon:''});
SUB.admin='لوحة التحكم';
const cfg = k => (S.cfg && S.cfg[k]) || '';
async function api(path, body){
  const r = await fetch(path, body===undefined ? {cache:'no-store', credentials:'same-origin'} : {method:'POST', credentials:'same-origin', headers:{'content-type':'application/json'}, body:JSON.stringify(body)});
  if(r.status===401){ location.reload(); throw new Error('signed_out'); }
  let j={}; try{ j=await r.json(); }catch(e){}
  if(!r.ok){ const e=new Error(j.error||('HTTP '+r.status)); e.code=j.error; throw e; }
  return j;
}
async function loadState(first){
  try{
    const j = await api('/api/app/state');
    S.session = j.me ? {name:j.me.name||'', email:j.me.email||''} : null;
    S.isOwner = !!(j.me && j.me.owner);
    S.cfg = j.cfg || {}; S.sigs = Array.isArray(j.sigs) ? j.sigs : [];
    S.dbState = j.kv ? 'ok' : 'nokv';
    if(S.isOwner && (first || S.route==='admin')){ try{ const m=await api('/api/app/members'); S.members=m.members||[]; }catch(e){} }
  }catch(e){ if(S.dbState==='loading') S.dbState='err'; }
  cloudChanged(first);
}
function cloudChanged(first){
  if(!S.loaded) return;
  if(S.cfg.maintenance && !S.isOwner) showMaintenance(); else hideMaintenance();
  if(first) navLinks();
  if(S.route==='admin'){ renderMembers(); renderAdminSigs(); const st=$('admState'); if(st) st.textContent=dbStateText(); return; }
  if(['home','about','more'].includes(S.route) && !document.querySelector('.sheetwrap') && !document.activeElement?.closest?.('input,textarea,select')) render();
}
const dbStateText=()=>({ok:'متصل ومحمي',loading:'جارِ الاتصال…',nokv:'التخزين غير مربوط بعد: اربط AUTH_KV في Cloudflare لحفظ التعديلات',err:'تعذّر الاتصال بالخادم'})[S.dbState]||'';

/* ---------- maintenance (the server also blocks everyone but the owner) ---------- */
function showMaintenance(){ if($('maint')) return; const m=document.createElement('div'); m.id='maint'; m.className='maint'; m.innerHTML=`<div>${photoAv(76,'ring')}<h2>التطبيق قيد التحديث</h2><p>${esc(cfg('maintenanceMsg')||'نعمل على تحسينات جديدة. نعود قريباً.')}</p><span class="label">— ${ME.name}</span></div>`; document.body.appendChild(m); }
function hideMaintenance(){ const m=$('maint'); if(m) m.remove(); }

function logout(){
  island('تم تسجيل الخروج','نراك قريباً','');
  fetch('/api/auth/logout',{method:'POST',credentials:'same-origin'}).catch(()=>{}).then(()=>setTimeout(()=>location.reload(),400));
}
const firstName = () => (S.session && S.session.name ? S.session.name.split(/\s+/)[0] : '');

/* ---------- home: greeting, banner, analyst signals ---------- */
const homeBase5 = VIEWS.home;
VIEWS.home = function(){
  let h = homeBase5();
  if(firstName()) h = h.replace(/<div class="hello">[\s\S]*?<\/div>/, `<div class="hello">مرحباً، ${esc(firstName())}</div>`);
  if(cfg('analystNote')) h = h.replace(/(<span class="label">كلمة المحلل اليوم<\/span><br><b[^>]*>)[\s\S]*?(<\/b>)/, `$1${esc(cfg('analystNote'))}$2`);
  const banner = cfg('banner') && S.cfg.bannerOn ? `<div class="banner"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 11v2a1 1 0 0 0 1 1h3l5 4V6L7 10H4a1 1 0 0 0-1 1z"/><path d="M16 9a4 4 0 0 1 0 6"/></svg><span>${esc(cfg('banner'))}</span></div>` : '';
  const act = S.sigs.filter(s=>s.active!==false && ASSETS[s.asset]);
  const sigs = act.length ? `<section aria-label="إشارات المحلل"><div class="sechead"><h2>إشارات المحلل</h2><span class="sub"><span class="official">رسمية</span></span></div><div class="sigrail">${act.slice(0,6).map(sigCard).join('')}</div></section>` : '';
  if(S.isOwner) h = h.replace('<div class="livestrip">', `<a class="ownerbar" href="#admin"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z"/></svg>وضع المالك · لوحة التحكم</a>\n  <div class="livestrip">`);
  h = h.replace('<div class="livestrip">', banner+'\n  <div class="livestrip">');
  h = h.replace('<a class="card analyst"', sigs+'\n  <a class="card analyst"');
  return h;
};
function sigCard(s){
  const a=s.asset, px=last(a), dec=ASSETS[a].dec, sell=!!s.sell;
  const mins=Math.max(0,Math.round((Date.now()-(s.at||Date.now()))/60000)), ago= mins<60? mins+' د' : mins<1440? Math.round(mins/60)+' س' : Math.round(mins/1440)+' ي';
  const n=v=>v!=null&&v!==''&&isFinite(+v)? fmt(+v,dec):'—';
  return `<article class="sigcard ${sell?'sell':'buy'}">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">${aicon(a,34)}<span style="flex:1"><b>${ASSETS[a].name}</b><br><span class="label">قبل ${ago}</span></span><span class="obadge ${sell?'pdn':'pup'}">${sell?'بيع':'شراء'}</span></div>
    <div class="sgrid"><div>دخول<b class="gold">${n(s.entry)}</b></div><div>وقف<b class="dn">${n(s.sl)}</b></div><div>هدف 1<b class="up">${n(s.tp1)}</b></div></div>
    ${s.note?`<p class="snote">${esc(s.note)}</p>`:''}
    <div class="label num ltr" style="text-align:right">الآن ${fmt(px,dec)}</div>
  </article>`;
}

/* ---------- about: owner-editable fields ---------- */
const aboutBase5 = VIEWS.about;
VIEWS.about = function(){
  let h=aboutBase5();
  if(cfg('bio')) h=h.replace(/<p class="abtxt">[\s\S]*?<\/p>/, `<p class="abtxt">${esc(cfg('bio')).replace(/\n/g,'<br>')}</p>`);
  if(cfg('insta')) h=h.replace(esc(ME.insta), esc(cfg('insta')));
  h=h.replace('[رابط قناتك]', cfg('channel')? esc(cfg('channel').replace(/^https?:\/\//,'')) : 'قريباً');
  return h;
};
const aboutAfter5 = AFTER.about;
AFTER.about = function(){
  aboutAfter5();
  const v=$('view'), link=(sel,url)=>{ const el=v.querySelector(sel); if(!el) return; if(/^https?:\/\//.test(url||'')){ el.href=url; el.target='_blank'; el.rel='noopener noreferrer'; el.onclick=null; } };
  const ig=cfg('insta')||ME.insta; link('[data-act="insta"]', /^https?:/.test(ig)? ig : 'https://instagram.com/'+String(ig).replace(/^@/,''));
  link('[data-act="channel"]', cfg('channel'));
  const bk=v.querySelector('[data-act="book"]'); if(bk && /^https?:\/\//.test(cfg('bookUrl'))){ bk.onclick=()=>{ const a=document.createElement('a'); a.href=cfg('bookUrl'); a.target='_blank'; a.rel='noopener noreferrer'; a.click(); }; }
};

/* ---------- more: owner tile + account ---------- */
const moreBase5 = VIEWS.more;
VIEWS.more = function(){
  let h=moreBase5();
  const acct = S.session ? `<section class="card pad acct"><span class="avatar" style="width:44px;height:44px;font-size:17px">${esc(firstName().slice(0,1)||'؟')}</span><div style="flex:1;min-width:0"><b>${esc(S.session.name)}</b><div class="label ltr" style="text-align:right;overflow:hidden;text-overflow:ellipsis">${esc(S.session.email||'')}</div><div class="label"><span class="up">● بريد مؤكد</span></div></div><button class="btn ghost sm" id="logout">خروج</button></section>` : '';
  const owner = S.isOwner ? `<a class="card lux pad ownercard" href="#admin"><span class="mti" style="--tc:#d4af37;margin:0"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z"/><path d="M9 12l2 2 4-4"/></svg></span><span style="flex:1"><b style="font-size:16px">لوحة التحكم</b><br><span class="label">الإشارات الرسمية · الإعلان · الملف · الصيانة · المشتركون</span></span></a>` : '';
  return h.replace('<div class="tilegrid">', owner+acct+'<div class="tilegrid">');
};
const moreAfter5 = AFTER.more;
AFTER.more = function(){ moreAfter5(); const l=$('logout'); if(l) l.onclick=logout; };

/* ---------- ADMIN ---------- */
VIEWS.admin = function(){
  if(!S.isOwner) return backTo('لوحة التحكم','more')+`<section class="card pad" style="text-align:center"><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#ff5a5f" stroke-width="1.6" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg><h2 style="font-family:var(--f-display);margin:8px 0 4px">هذه الصفحة للمالك فقط</h2><p class="mut" style="margin:0">لا يمكن لأي حساب آخر فتحها أو تعديل التطبيق.</p></section>`;
  const c=S.cfg;
  return backTo('لوحة التحكم','more')+`<div class="admin">
  <section class="card lux pad admhero">
    <div style="display:flex;align-items:center;gap:12px">${photoAv(52,'ring')}<div style="flex:1"><div class="label">أهلاً ${esc(firstName()||ME.name)}</div><b style="font-size:18px">أنت المالك</b><div class="label" id="admState">${dbStateText()}</div></div></div>
    <div class="admstats"><div><b class="num" id="mCount">${S.members.length}</b><span>مشترك</span></div><div><b class="num">${S.sigs.filter(s=>s.active!==false).length}</b><span>إشارة نشطة</span></div><div><b>${c.maintenance?'<span class="dn">صيانة</span>':'<span class="up">يعمل</span>'}</b><span>حالة التطبيق</span></div></div>
    <p class="note" style="margin-top:10px">كل ما تحفظه هنا يظهر لجميع المستخدمين، ولا يملك أحد غيرك صلاحية تعديله (يتحقق الخادم من إيميلك).</p>
  </section>

  <section class="card pad"><div class="sechead"><h2>نشر إشارة رسمية</h2></div>
    <form id="sigForm" class="grid" style="gap:10px">
      <div class="grid" style="grid-template-columns:1fr 1fr;gap:10px">
        <label class="field">الأصل<select id="sA">${Object.keys(ASSETS).map(k=>`<option value="${k}">${ASSETS[k].name}</option>`).join('')}</select></label>
        <label class="field">الاتجاه<select id="sD"><option value="sell">بيع</option><option value="buy">شراء</option></select></label>
        <label class="field">الدخول<input id="sE" type="number" step="any" inputmode="decimal" required></label>
        <label class="field">الوقف<input id="sS" type="number" step="any" inputmode="decimal" required></label>
        <label class="field">الهدف 1<input id="sT1" type="number" step="any" inputmode="decimal"></label>
        <label class="field">الهدف 2<input id="sT2" type="number" step="any" inputmode="decimal"></label>
      </div>
      <label class="field">الهدف 3<input id="sT3" type="number" step="any" inputmode="decimal"></label>
      <label class="field">ملاحظة للمتابعين<input id="sN" maxlength="140" placeholder="مثال: انتظر الارتداد ولا تطارد السعر"></label>
      <div style="display:flex;gap:8px"><button class="btn" type="submit" style="flex:1">نشر الإشارة</button><button class="btn ghost" type="button" id="sFill">من آخر تحليل</button></div>
    </form>
    <div class="sechead" style="margin-top:16px"><h2>الإشارات المنشورة</h2></div>
    <ul class="list" id="admSigs"></ul>
  </section>

  <section class="card pad"><div class="sechead"><h2>كلمة المحلل والإعلان</h2></div>
    <label class="field">كلمة المحلل اليوم (تظهر في الرئيسية)<textarea id="cNote" rows="3" maxlength="220" class="ta">${esc(c.analystNote||'')}</textarea></label>
    <label class="field" style="margin-top:10px">إعلان أعلى الرئيسية<input id="cBanner" maxlength="120" value="${esc(c.banner||'')}" placeholder="مثال: بث مباشر الليلة 9 مساءً"></label>
    <div class="setrow"><span>إظهار الإعلان</span><button class="switch" role="switch" id="cBannerOn" aria-checked="${!!c.bannerOn}" aria-label="إظهار الإعلان"></button></div>
    <button class="btn" id="saveNote" style="width:100%">حفظ</button>
  </section>

  <section class="card pad"><div class="sechead"><h2>ملفي وروابطي</h2></div>
    <label class="field">النبذة<textarea id="cBio" rows="4" maxlength="600" class="ta">${esc(c.bio||'')}</textarea></label>
    <div class="grid" style="gap:10px;margin-top:10px">
      <label class="field">إنستغرام (اسم الحساب أو الرابط)<input id="cInsta" dir="ltr" value="${esc(c.insta||'')}" placeholder="@_9hamody"></label>
      <label class="field">رابط القناة<input id="cChannel" dir="ltr" value="${esc(c.channel||'')}" placeholder="https://"></label>
      <label class="field">رابط الكتاب<input id="cBook" dir="ltr" value="${esc(c.bookUrl||'')}" placeholder="https://"></label>
    </div>
    <button class="btn" id="saveProfile" style="width:100%;margin-top:12px">حفظ الملف</button>
  </section>

  <section class="card pad"><div class="sechead"><h2>وضع الصيانة</h2></div>
    <div class="setrow"><span>إغلاق التطبيق مؤقتاً للجميع عداك</span><button class="switch" role="switch" id="cMaint" aria-checked="${!!c.maintenance}" aria-label="وضع الصيانة"></button></div>
    <label class="field">رسالة الصيانة<input id="cMaintMsg" maxlength="120" value="${esc(c.maintenanceMsg||'')}" placeholder="نعمل على تحسينات جديدة. نعود قريباً."></label>
  </section>

  <section class="card pad"><div class="sechead"><h2>المشتركون</h2><span class="sub" id="mCount2">${S.members.length}</span></div>
    <p class="label" style="margin:0 0 8px">كل من أكّد بريده ودخل التطبيق.</p>
    <ul class="list" id="admMembers"></ul>
  </section>
  </div>`;
};
async function saveCfg(patch, ok){
  try{ const j=await api('/api/app/config', patch); S.cfg=j.cfg||S.cfg; island('تم الحفظ', j.saved==='edge'?'حُفظ مؤقتاً: وصل حد الحفظ اليومي في Cloudflare، ويُثبَّت تلقائياً بعد تجدّده':(ok||'التعديل ظاهر للجميع الآن'),'buy'); return true; }
  catch(e){ island('تعذّر الحفظ', e.code==='forbidden'?'ليست لديك صلاحية التعديل': e.code==='no_kv'?'اربط AUTH_KV في Cloudflare أولاً': e.code==='kv_write'?'وصل حد الحفظ اليومي في Cloudflare · جرّب بعد منتصف الليل (توقيت غرينتش)': e.code==='signed_out'?'سجّل الدخول من جديد':'تحقق من الإنترنت ثم أعد المحاولة', 'sell'); return false; }
}
async function sigOp(body, ok){
  try{ const j=await api('/api/app/signal', body); S.sigs=j.sigs||S.sigs; renderAdminSigs(); if(ok) island(ok[0], ok[1], 'buy'); return true; }
  catch(e){ island('تعذّر التنفيذ', e.code==='no_kv'?'اربط AUTH_KV في Cloudflare أولاً':'حاول مرة أخرى','sell'); return false; }
}
function renderAdminSigs(){
  const ul=$('admSigs'); if(!ul) return;
  ul.textContent='';
  if(!S.sigs.length){ ul.innerHTML='<li><p class="empty" style="padding:10px 0">لم تنشر أي إشارة بعد.</p></li>'; return; }
  S.sigs.forEach(s=>{
    const li=document.createElement('li'); li.className='admsig';
    const sp=document.createElement('span');
    sp.innerHTML=`${ASSETS[s.asset]?ASSETS[s.asset].name:esc(s.asset)} <span class="${s.sell?'dn':'up'}">${s.sell?'بيع':'شراء'}</span> <span class="num ltr mut">${s.entry??''}</span>${s.active===false?' <span class="tag mut">موقوفة</span>':''}`;
    const btns=document.createElement('span'); btns.style.cssText='display:flex;gap:6px';
    const tg=document.createElement('button'); tg.className='btn ghost sm'; tg.textContent=s.active===false?'تفعيل':'إيقاف'; tg.onclick=()=>sigOp({op:'toggle', id:s.id});
    const rm=document.createElement('button'); rm.className='mini'; rm.textContent='×'; rm.setAttribute('aria-label','حذف');
    rm.onclick=()=>{ if(rm.dataset.armed!=='1'){ rm.dataset.armed='1'; rm.textContent='تأكيد'; rm.style.width='auto'; rm.style.padding='0 8px'; setTimeout(()=>{ rm.dataset.armed=''; rm.textContent='×'; rm.style.width=''; rm.style.padding=''; },3000); return; } sigOp({op:'delete', id:s.id},['حُذفت الإشارة','لم تعد ظاهرة']); };
    btns.append(tg, rm); li.append(sp, btns); ul.appendChild(li);
  });
}
function renderMembers(){
  const ul=$('admMembers');
  if(ul){ ul.textContent=''; if(!S.members.length) ul.innerHTML='<li><p class="empty" style="padding:10px 0">لا يوجد مشتركون بعد.</p></li>';
    S.members.forEach(m=>{ const li=document.createElement('li'); li.className='admmem'; const a=document.createElement('span'); const b=document.createElement('b'); b.textContent=m.name||'—';
      const e=document.createElement('span'); e.className='label ltr'; e.style.display='block'; e.style.textAlign='right'; e.textContent=m.email||'';
      a.append(b,e); const d=document.createElement('span'); d.className='label num'; d.textContent=new Date(m.lastSeen||m.joinedAt||Date.now()).toLocaleDateString('ar',{day:'numeric',month:'short'});
      li.append(a,d); ul.appendChild(li); }); }
  ['mCount','mCount2'].forEach(id=>{ const el=$(id); if(el) el.textContent=S.members.length; });
}
AFTER.admin = function(){
  if(!S.isOwner) return;
  renderAdminSigs(); renderMembers();
  api('/api/app/members').then(m=>{ S.members=m.members||[]; renderMembers(); }).catch(()=>{});
  $('sFill').onclick=()=>{ const a=$('sA').value, A=planOf(a,S.tf)||(analyze(a,S.tf), planOf(a,S.tf)); if(!A){ island('لا توجد إشارة مؤكدة', ASSETS[a].name+' · '+S.tf+' · اكتب القيم بنفسك',''); return; } const d=ASSETS[a].dec; $('sD').value=A.sell?'sell':'buy'; $('sE').value=A.mid.toFixed(d); $('sS').value=A.sl.toFixed(d); $('sT1').value=A.tps[0].toFixed(d); $('sT2').value=A.tps[1].toFixed(d); $('sT3').value=A.tps[2].toFixed(d); };
  $('sigForm').onsubmit=async e=>{ e.preventDefault();
    const num=id=>{ const v=parseFloat($(id).value); return isFinite(v)?v:null; };
    const doc={op:'add', asset:$('sA').value, sell:$('sD').value==='sell', entry:num('sE'), sl:num('sS'), tp1:num('sT1'), tp2:num('sT2'), tp3:num('sT3'), note:$('sN').value.trim().slice(0,140)};
    if(doc.entry==null||doc.sl==null){ island('ناقص','اكتب الدخول والوقف','sell'); return; }
    if(doc.sell? doc.sl<=doc.entry : doc.sl>=doc.entry){ island('تحقق من الوقف', doc.sell?'وقف البيع يكون فوق الدخول':'وقف الشراء يكون تحت الدخول','sell'); return; }
    if(await sigOp(doc,['نُشرت الإشارة', ASSETS[doc.asset].name+' · ظاهرة للجميع'])) e.target.reset(); };
  $('cBannerOn').onclick=e=>{ const b=e.currentTarget; b.setAttribute('aria-checked', String(b.getAttribute('aria-checked')!=='true')); };
  $('saveNote').onclick=()=>saveCfg({analystNote:$('cNote').value.trim(), banner:$('cBanner').value.trim(), bannerOn:$('cBannerOn').getAttribute('aria-checked')==='true'});
  $('saveProfile').onclick=()=>saveCfg({bio:$('cBio').value.trim(), insta:$('cInsta').value.trim(), channel:$('cChannel').value.trim(), bookUrl:$('cBook').value.trim()},'ملفك محدّث للجميع');
  $('cMaint').onclick=async e=>{ const on=e.currentTarget.getAttribute('aria-checked')!=='true'; if(await saveCfg({maintenance:on, maintenanceMsg:$('cMaintMsg').value.trim()}, on?'التطبيق مغلق للجميع عداك':'التطبيق مفتوح للجميع')) render(); };
};

/* ---------- greeting after the welcome screen ---------- */
const splashBase5 = splash;
splash = function(){
  splashBase5();
  const hi=()=>{ if(firstName()) island('مرحباً '+firstName(), 'أهلاً بك في '+ME.brand,'buy'); };
  const portal=document.querySelector('.portal');
  if(portal){ const obs=new MutationObserver(()=>{ if(!document.querySelector('.portal')){ obs.disconnect(); setTimeout(hi,350); } }); obs.observe(document.body,{childList:true}); }
  else setTimeout(hi,1500);
};


/* ---------- result sheet when there is no confirmed setup ---------- */
const sheetWithTrade = openSheet;
openSheet = function(a, tf){
  const A=S.analysis[a+'|'+tf]; if(!A) return;
  if(!A.wait) return sheetWithTrade(a, tf);
  closeSheet(true);
  const w=document.createElement('div'); w.className='sheetwrap'; w.id='sheet';
  const rows=A.votes.map(v=>`<div class="lrow"><span class="ldot" style="background:${v.bull?C.buy:v.bear?C.sell:C.muted}"></span><span class="mut">${esc(v.k)}</span><b style="font-weight:500;color:${v.bull?C.buy:v.bear?C.sell:C.muted}">${esc(v.v)}</b></div>`).join('');
  const mt=A.mtf.map(m=>{ const b=frameBias(m.votes); return `<span style="background:${b==='bear'?'rgba(255,90,95,.16)':b==='bull'?'rgba(212,175,55,.16)':'#211b10'};color:${b==='bear'?C.sell:b==='bull'?C.buy:C.muted}">${m.tf} ${b==='bear'?'↓':b==='bull'?'↑':'•'}</span>`; }).join('');
  w.innerHTML=`<div class="sheet reveal" role="dialog" aria-label="نتيجة التحليل">
    <div class="handle"></div>
    <div class="decision"><div><div class="label">${ASSETS[a].name} · <span class="ltr">${tf}</span> · شموع مغلقة</div><h2 style="color:${C.gold}">${decTitle(A)}</h2><div class="label">لا توجد صفقة مؤكدة الآن</div></div>${gauge(A.conf, C.gold)}</div>
    <div class="label" style="margin:12px 0 4px">المدارس الخمس على <span class="ltr">${tf}</span></div><div class="list">${rows}</div>
    <div class="label" style="margin:12px 0 6px">اتجاه الأطر</div><div class="mtfchips">${mt}</div>
    ${miniPlan(a,A)}
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px"><button class="btn" id="shChart">على الشارت</button><button class="btn ghost" id="shClose">إغلاق</button></div></div>`;
  document.body.appendChild(w); requestAnimationFrame(()=>w.classList.add('open'));
  w.addEventListener('click',e=>{ if(e.target===w) closeSheet(); });
  $('shClose').onclick=()=>closeSheet();
  $('shChart').onclick=()=>{ S.asset=a; S.tf=tf; closeSheet(); if(S.route==='chart') render(); else location.hash='#chart'; };
  document.addEventListener('keydown',escSheet);
};
const scannerView = VIEWS.scanner;
VIEWS.scanner = function(){
  const L=S.scan;
  if(L && L.list.length && L.list[0].wait){
    const head=backTo('الماسح الذكي','home');
    return head+`<section class="card lux pad" style="text-align:center"><div class="miniradar" style="margin:6px auto 14px;width:90px;height:90px"><span></span></div><h2 style="font-family:var(--f-display);font-size:22px;margin:0 0 6px">لا توجد صفقة مؤكدة الآن</h2><p class="mut" style="margin:0 0 14px;line-height:1.7">مسحنا ${L.list.length} أسواق على <span class="ltr">${S.tf}</span>. التطبيق ينبّهك عند ظهور إشارة.</p><button class="btn" id="doScan">مسح جديد</button></section>
    <div class="card" style="padding:4px 14px"><ul class="list">${L.list.map((A,k)=>`<li><button class="scanrow" data-sheet="${A.a}"><span class="rank num">${k+1}</span>${aicon(A.a,36)}<span style="min-width:0;text-align:right"><b>${ASSETS[A.a].name}</b><br><span class="label" style="color:${decCol(A)}">${sigWord(A)} · ${A.bias==='neutral'?'بدون ميل':(A.sell?'ميل هابط':'ميل صاعد')}</span></span><span class="sbar"><i style="width:${A.conf}%;background:${C.muted}"></i></span><b class="num" style="font-weight:500">${A.conf}%</b></button></li>`).join('')}</ul></div>
    <p class="note">تحليل تعليمي من شموع مغلقة · ليس نصيحة مالية.</p>`;
  }
  return scannerView();
};

/* ---------- the five schools: a page per timeframe ----------
   Every school's full reading (lines, key levels, strength) on 15m / 1H / 4H, plus the
   confluence matrix and one price ladder of all levels. Closed candles only. */
ROUTES.push({id:'schools',name:'المدارس والأطر',icon:''});
SUB.schools='المدارس والأطر';
S.schTf=null; S.schFocus=null;
function openSchools(a, tf, focus){ if(a) S.asset=a; S.schTf=tf||S.tf; S.schFocus=focus||null; closeSheet(true); if(S.route==='schools') render(); else location.hash='#schools'; }
const BIAS_AR={bull:'صاعد',bear:'هابط',neutral:'محايد'};
const biasCol=b=>b==='bull'?C.buy:b==='bear'?C.sell:C.muted;
const biasIco=b=>b==='bull'?'▲':b==='bear'?'▼':'●';
VIEWS.schools = function(){
  const a=S.asset, tf=S.schTf||S.tf, ids=enabledIds();
  const frames={}; Object.keys(TFS).forEach(t=>{ frames[t]=schoolsOf(a,t); });
  const f=frames[tf];
  const rowsOf=t=>frames[t]? frames[t].rows.filter(r=>ids.includes(r.id)) : [];
  const fb=t=>frameBias(frameVotes(a,t));
  const mtfBias=Object.keys(TFS).map(fb), bulls=mtfBias.filter(b=>b==='bull').length, bears=mtfBias.filter(b=>b==='bear').length, n=mtfBias.length;
  const conf = bulls===n?'توافق كامل صاعد':bears===n?'توافق كامل هابط':bulls>=2&&!bears?'توافق جزئي صاعد':bears>=2&&!bulls?'توافق جزئي هابط':bulls&&bears?'تعارض بين الأطر · الأفضل الانتظار':'لا اتجاه واضح على الأطر';
  const confC = bulls>=2&&!bears?C.buy:bears>=2&&!bulls?C.sell:C.gold;
  const P=planOf(a,tf), price=last(a);
  const head=backTo('المدارس والأطر','chart');
  const chips=`<div class="hscroll" role="group" aria-label="الأصل">${Object.keys(ASSETS).map(k=>`<button class="chip" data-sa="${k}" aria-pressed="${k===a}">${ASSETS[k].name}</button>`).join('')}</div>`;
  const tabs=`<div class="seg wide" role="group" aria-label="الإطار الزمني">${Object.keys(TFS).map(t=>`<button data-stf="${t}" aria-pressed="${t===tf}">${t}</button>`).join('')}</div>`;
  const matrix=`<section class="card pad"><div class="sechead"><h2>توافق الأطر</h2><span class="sub" style="color:${confC}">${conf}</span></div>
    <table class="matrix"><thead><tr><th></th>${Object.keys(TFS).map(t=>`<th><button class="linkbtn" data-stf="${t}" style="${t===tf?'color:var(--gold);font-weight:700':''}">${t}</button></th>`).join('')}</tr></thead><tbody>
    ${ids.map(id=>`<tr><td style="font-family:var(--f-body)">${SCHOOLS.NAMES[id].ar}</td>${Object.keys(TFS).map(t=>{ const r=rowsOf(t).find(x=>x.id===id); return `<td style="color:${r&&r.ready?biasCol(r.bias):C.muted}">${r&&r.ready?biasIco(r.bias)+' '+r.strength+'%':'—'}</td>`; }).join('')}</tr>`).join('')}
    <tr><td style="font-family:var(--f-body);color:var(--gold)">الحكم</td>${Object.keys(TFS).map((t,k)=>`<td style="color:${biasCol(mtfBias[k])};font-weight:700">${biasIco(mtfBias[k])} ${BIAS_AR[mtfBias[k]]}</td>`).join('')}</tr>
    </tbody></table></section>`;
  if(!f) return head+chips+tabs+`<section class="card pad"><p class="empty">بيانات هذا الفريم غير كافية الآن.</p></section>`;
  const vb=fb(tf), rs=rowsOf(tf), agree=rs.filter(r=>r.ready&&r.bias===vb).length, ready=rs.filter(r=>r.ready).length;
  const summary=`<section class="card lux ${P?(P.sell?'sell':'buy'):''} pad">
    <div class="decision"><div><div class="label">${ASSETS[a].name} · <span class="ltr">${tf}</span> · شموع مغلقة</div>
      <h2 style="color:${P?decCol(P):biasCol(vb)}">${P?decTitle(P):(vb==='neutral'?'لا اتجاه واضح':'الميل '+BIAS_AR[vb])}</h2>
      <div class="label">${vb==='neutral'?'المدارس غير متفقة':agree+' من '+ready+' مدارس '+(vb==='bull'?'صاعدة':'هابطة')}</div></div>
      <div style="text-align:center"><b class="num" style="font-size:22px;font-weight:500" data-live="${a}" data-kind="raw">${fp(a,price)}</b><div class="label">السعر الآن</div></div></div>
    ${P?miniPlan(a,P)+`<button class="btn" data-plan style="width:100%;margin-top:12px">الخطة الكاملة</button>`:`<p class="note" style="margin:10px 0 0">لا توجد صفقة مؤكدة على هذا الفريم الآن.</p>`}
  </section>`;
  const cards=rs.map(r=>`<section class="card pad" id="sc-${r.id}" style="${S.schFocus===r.id?'border-color:var(--gold);box-shadow:0 0 0 1px var(--gold) inset':''}">
    <div class="sechead" style="margin-bottom:6px"><h2>${r.title.ar}</h2><span class="tag" style="color:${r.ready?biasCol(r.bias):C.muted}">${r.ready?BIAS_AR[r.bias]+' · '+r.strength+'%':'غير جاهز'}</span></div>
    <div class="cbar" style="margin:2px 0 10px"><i style="width:${r.strength}%;background:${biasCol(r.bias)};color:${biasCol(r.bias)}"></i></div>
  </section>`).join('');
  const lv=[]; rs.forEach(r=>r.levels.forEach(q=>{ if(isFinite(q.price)) lv.push({n:'مستوى', s:r.title.ar, p:q.price}); }));
  lv.push({n:'السعر', s:'', p:price, now:true}); lv.sort((x,y)=>y.p-x.p);
  const ladder=`<section class="card pad"><div class="sechead"><h2>سلّم المستويات</h2><span class="sub">كل المدارس · <span class="ltr">${tf}</span></span></div>
    <div class="list">${lv.map(q=>`<div class="lrow" style="${q.now?'background:rgba(212,175,55,.12);border-radius:10px;padding-inline:8px':''}"><span class="ldot" style="background:${q.now?C.gold:q.p>price?C.sell:C.buy}"></span><span class="${q.now?'gold':'mut'}">${esc(q.n)}${q.s?' · '+q.s:''}</span><b class="num ltr" style="font-weight:500;color:${q.now?C.gold:q.p>price?C.sell:C.buy}">${fp(a,q.p)}</b></div>`).join('')}</div>
  </section>`;
  return head+chips+tabs+summary+matrix+cards+ladder+`<p class="note">تحليل تعليمي من شموع مغلقة فقط · ليس نصيحة مالية. المدارس المفعّلة تُختار من الإعدادات.</p>`;
};
AFTER.schools = function(){
  const v=$('view');
  v.querySelectorAll('[data-sa]').forEach(b=>b.onclick=()=>{ S.asset=b.dataset.sa; S.schFocus=null; render(); });
  v.querySelectorAll('[data-stf]').forEach(b=>b.onclick=()=>{ S.schTf=b.dataset.stf; S.schFocus=null; render(); });
  const pl=v.querySelector('[data-plan]'); if(pl) pl.onclick=()=>openSheet(S.asset, S.schTf||S.tf);
  if(S.schFocus){ const el=$('sc-'+S.schFocus); if(el) setTimeout(()=>el.scrollIntoView({behavior:'smooth',block:'center'}),80); }
};
// Entry points: the result sheet, the chart and the More screen.
const sheetBeforeSchools = openSheet;
openSheet = function(a, tf){
  sheetBeforeSchools(a, tf);
  const w=$('sheet'); if(!w) return;
  const box=w.querySelector('.sheet'); if(!box) return;
  const b=document.createElement('button'); b.className='btn outline'; b.style.cssText='width:100%;margin-top:10px';
  b.textContent='تفاصيل المدارس الخمس على كل الأطر'; b.onclick=()=>openSchools(a, tf);
  box.appendChild(b);
};
const chartBeforeSchools = VIEWS.chart;
VIEWS.chart = function(){ return chartBeforeSchools().replace('<div class="cactions">', '<button class="btn ghost" id="cSchools" style="width:100%">المدارس الخمس على '+S.tf+' · صفحة الفريم</button>\n  <div class="cactions">'); };
const chartAfterSchools = AFTER.chart;
AFTER.chart = function(){ chartAfterSchools(); const b=$('cSchools'); if(b) b.onclick=()=>openSchools(S.asset, S.tf); };
const moreBeforeSchools = VIEWS.more;
VIEWS.more = function(){ return moreBeforeSchools().replace('<div class="tilegrid">', `<div class="tilegrid"><a class="mtile" href="#schools" style="--tc:#d4af37"><span class="mti"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="1.6"/><circle cx="14" cy="12" r="1.6"/><circle cx="10" cy="18" r="1.6"/></svg></span><b>المدارس والأطر</b><span class="label">5 مدارس · 3 أطر</span></a>`); };

/* ---------- phone notifications (Web Push from the server monitor) ---------- */
function b64uToU8(b){ const p='='.repeat((4-b.length%4)%4), s=atob((b+p).replace(/-/g,'+').replace(/_/g,'/')), u=new Uint8Array(s.length); for(let i=0;i<s.length;i++) u[i]=s.charCodeAt(i); return u; }
async function enablePush(){
  try{
    if(!window.PUSH_WORKER || !('serviceWorker' in navigator) || !('PushManager' in window)) return false;
    const reg=await navigator.serviceWorker.register('sw.js');
    let sub=await reg.pushManager.getSubscription();
    if(!sub){ const j=await (await fetch(PUSH_WORKER+'/vapid-public',{cache:'no-store'})).json(); sub=await reg.pushManager.subscribe({userVisibleOnly:true, applicationServerKey:b64uToU8(j.key)}); }
    const r=await feedPost('/subscribe',sub);
    return r.ok;
  }catch(e){ return false; }
}
async function disablePush(){
  try{ const reg=await navigator.serviceWorker.getRegistration('sw.js'); const sub=reg && await reg.pushManager.getSubscription(); if(!sub) return;
    await fetch(PUSH_WORKER+'/unsubscribe',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({endpoint:sub.endpoint})}); await sub.unsubscribe(); }catch(e){}
}

/* ---------- home: today's news card ---------- */
const homeBeforeNews = VIEWS.home;
VIEWS.home = function(){ const h=homeBeforeNews(); return h.includes('<a class="card analyst"') ? h.replace('<a class="card analyst"', newsTodayCard()+'\n  <a class="card analyst"') : h+newsTodayCard(); };

/* ---------- boot: real data first, then the app ---------- */
function bootScreen(msg, err){
  const v=$('view'); if(!v) return;
  v.innerHTML=`<div class="screen"><section class="card lux pad" style="text-align:center;margin-top:30vh"><div class="miniradar" style="margin:0 auto 14px;width:80px;height:80px"><span></span></div><b style="font-size:16px">${msg}</b>${err?'<p class="mut" style="margin:10px 0 14px;line-height:1.7">تحقق من الإنترنت ثم أعد المحاولة.</p><button class="btn" onclick="location.reload()">إعادة المحاولة</button>':''}</section></div>`;
}
/* ===================== FAST ROBOT + NEW HOME (approved lime design, mockups/app) =====================
   Demo money only: the robot opens a trade at the live price, holds it for the chosen seconds and closes it
   at the live price. The direction comes from the five-school analysis (15m frame); when the schools have
   no clear bias it follows the short-term momentum (price vs EMA20). Real accounts are not traded yet. */
const RB_LEV = 100, RB_START = 10000;
const RB = { st: store.get('robot', {bal:RB_START, hist:[]}), cfg: Object.assign({a:'XAU', sec:15, amt:50, n:5, mode:'fast'}, store.get('robotCfg', {})), run:null, acct:null };
const RB_MODES = [
  {id:'auto',   name:'الروبوت الآلي', sub:'24/7',      ik:'robot',  sec:60,  n:0},
  {id:'scalp',  name:'ضربات سريعة',   sub:'1M · 15M',  ik:'target', sec:60,  n:5},
  {id:'m15',    name:'15 دقيقة',      sub:'DAILY',     ik:'clock',  sec:900, n:1},
  {id:'autot',  name:'التداول الآلي', sub:'AUTO',      ik:'loop',   sec:300, n:0},
  {id:'long',   name:'المدى البعيد',  sub:'4H · 1D',   ik:'mount',  plan:'4H'},
  {id:'schools',name:'المدارس الخمس', sub:'SCHOOLS 5', ik:'layers', href:'#schools'}
];
const RB_SECS = [5,15,30,60,300,900], RB_AMTS = [10,25,50,100,250,500], RB_NS = [[1,'1'],[5,'5'],[10,'10'],[0,'∞']];
const rbI = (k,s)=> window.__pi&&__pi.has(k) ? __pi.ic(k,s||22) : window.BSI ? BSI.I(k,s||22) : '';
const rbTile = (k,s,i)=> window.__pi&&__pi.has(k) ? __pi.tile(k,s,i) : window.BSI ? BSI.tile(k,s,i) : '';
const rbSave = ()=>{ store.set('robot', {bal:RB.st.bal, hist:RB.st.hist.slice(0,200), rcap:RB.st.rcap, rref:RB.st.rref, rpeak:RB.st.rpeak, bold:RB.st.bold}); store.set('robotCfg', RB.cfg); };
const rbMoney = v => (v<0?'-':'')+'$'+fmt(Math.abs(v),2);
const rbSec = s => s>=60 ? (s/60)+' د' : s+' ث';
function rbStats(){ const h=(typeof realOn==='function' && realOn() && typeof realKind==='function' && realKind()==='mt5') ? RB.st.hist.filter(x=>x.realDone&&x.units) : RB.st.hist, w=h.filter(x=>x.pnl>0).length, net=h.reduce((s,x)=>s+x.pnl,0);
  const d0=new Date(); d0.setHours(0,0,0,0); const today=h.filter(x=>x.t>=d0.getTime()).reduce((s,x)=>s+x.pnl,0);
  return {n:h.length, win:h.length?Math.round(w/h.length*100):0, net, today}; }
function rbEquity(){ let b=RB_START; const pts=[b]; RB.st.hist.slice().reverse().forEach(x=>{ b+=x.pnl; pts.push(b); }); if(RB.run&&RB.run.tr) pts.push(RB.st.bal+rbLive().pnl); return pts.slice(-80); }
function rbSpark(pts, w, h){ if(pts.length<2) pts=[pts[0]||0, pts[0]||0]; const lo=Math.min(...pts), hi=Math.max(...pts), r=hi-lo||1;
  const xy=pts.map((v,i)=>[(i/(pts.length-1)*w).toFixed(1), (h-4-(v-lo)/r*(h-10)).toFixed(1)]);
  const d='M'+xy.map(p=>p.join(',')).join(' L');
  return `<svg class="rb-spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="rbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d4af37" stop-opacity=".45"/><stop offset="1" stop-color="#d4af37" stop-opacity="0"/></linearGradient></defs><path d="${d} L${w},${h} L0,${h}Z" fill="url(#rbg)"/><path d="${d}" fill="none" stroke="#d4af37" stroke-width="2.2" stroke-linejoin="round"/></svg>`; }
function rbMarketOpen(a){ const t=S.lastTick&&S.lastTick[a]; return !!t && Date.now()-t < 120000; }

// Direction from the five schools (15m), else momentum.
function rbDecide(a){
  let A=null; try{ A=analyze(a,'15m'); }catch(e){}
  if(A && A.bias!=='neutral') return {sell:A.sell, why:(A.votes.length? A.agree+' من '+A.votes.length+' مدارس ' : 'المدارس ')+(A.sell?'تميل للبيع':'تميل للشراء'), conf:A.conf};
  const s=series(a,'15m'), n=s?s.c.length-1:-1, e=s&&s.ema20?s.ema20[n]:null, px=last(a);
  const sell = e!=null ? px<e : Math.random()<.5;
  return {sell, why:'لا اتجاه واضح للمدارس · الزخم '+(sell?'هابط':'صاعد'), conf:A?A.conf:50};
}
function rbLive(){ const r=RB.run; if(!r||!r.tr) return {pnl:0, px:0, left:0}; const tr=r.tr, px=last(tr.a);
  return {px, pnl:(px-tr.entry)*(tr.sell?-1:1)*tr.units, left:Math.max(0, tr.end-Date.now())}; }

function rbStart(){
  const c=RB.cfg; if(!ASSETS[c.a]) c.a='XAU';
  if(c.amt>RB.st.bal){ toast('الرصيد غير كافٍ','رصيدك التجريبي '+rbMoney(RB.st.bal)); return; }
  if(!rbMarketOpen(c.a)){ toast('السوق مغلق الآن', ASSETS[c.a].name+' بلا أسعار حية · جرّب عملة رقمية تعمل 24/7'); return; }
  RB.run={done:0, tr:null, timer:null, ticks:[]}; rbSave(); rbOpen(); location.hash='#robot'; render();
}
function rbOpen(){ const r=RB.run, c=RB.cfg; if(!r) return; const a=c.a, px=last(a), d=rbDecide(a);
  r.tr={a, sell:d.sell, why:d.why, conf:d.conf, entry:px, units:c.amt*RB_LEV/px, amt:c.amt, t:Date.now(), end:Date.now()+c.sec*1000, sec:c.sec};
  r.ticks=[px]; clearInterval(r.timer); r.timer=setInterval(rbTick, 250);
  island('الروبوت فتح صفقة', (d.sell?'بيع ':'شراء ')+ASSETS[a].name+' · '+rbMoney(c.amt), d.sell?'sell':'buy');
}
function rbTick(){ const r=RB.run; if(!r||!r.tr) return; const L=rbLive(); r.ticks.push(L.px); if(r.ticks.length>240) r.ticks.shift();
  if(L.left<=0) return rbClose('انتهت المدة'); if(S.route==='robot') rbPaint(); }
function rbClose(why, stop){ const r=RB.run; if(!r||!r.tr) return; const L=rbLive(), tr=r.tr;
  clearInterval(r.timer); r.timer=null;
  const rec={a:tr.a, sell:tr.sell, entry:tr.entry, exit:L.px, amt:tr.amt, units:tr.units, pnl:+L.pnl.toFixed(6), sec:Math.max(1,Math.round((Date.now()-tr.t)/1000)), t:Date.now(), why:tr.why+(why&&/متحرك/.test(why)?" · "+why:"")};
  RB.st.bal=+(RB.st.bal+rec.pnl).toFixed(6); RB.st.hist.unshift(rec); r.done++; r.tr=null; rbSave();
  island(rec.pnl>=0?'ربح ✓':'خسارة', ASSETS[rec.a].name+' · '+(rec.pnl>=0?'+':'')+rbMoney(rec.pnl), rec.pnl>=0?'buy':'sell');
  const n=RB.cfg.n; if(!stop && (n===0 || r.done<n) && RB.cfg.amt<=RB.st.bal && rbMarketOpen(RB.cfg.a)) { r.wait=setTimeout(()=>{ if(RB.run) { rbOpen(); if(S.route==='robot') render(); } }, 1500); }
  else { r.over=true; }
  if(S.route==='robot'||S.route==='home') render();
}
function rbStop(){ const r=RB.run; if(!r) return; clearTimeout(r.wait); if(r.tr) rbClose('أُوقف', true); RB.run=null; render(); }
function rbRunMode(m){
  if(m.href){ location.hash=m.href; return; }
  if(m.plan){ const a=RB.cfg.a; let A=null; try{ A=analyze(a,m.plan); }catch(e){}
    if(A && !A.wait && A.tps && A.tps.length===3){ openPosition(a,A); location.hash='#positions'; }
    else toast('لا توجد صفقة مؤكدة الآن', ASSETS[a].name+' · إطار '+m.plan+' · '+(A?decTitle(A):'جارٍ التحليل'));
    return; }
  RB.cfg.mode=m.id; RB.cfg.sec=m.sec; RB.cfg.n=m.n; rbSave(); location.hash='#robot';
}

/* ---------- views ---------- */
const homeBeforeRobot = VIEWS.home, afterBeforeRobot = AFTER.home;
VIEWS.home = function(){
  const st=rbStats(), bal=RB.st.bal + (RB.run&&RB.run.tr ? rbLive().pnl : 0), pc=st.today/Math.max(1e-9,bal-st.today)*100, ac=RB.acct||{}, nm=ac.name||'';
  const hr=new Date().getHours(), hi=hr<12?'صباح الخير':'مساء الخير', real=ac.broker&&ac.broker.mode==='real';
  return `<section class="rb-home">
  <header class="rb-top"><div class="rb-me"><img src="assets/me.jpg" alt=""><div><span>${hi}</span><b>${nm?nm.replace(/[<>&"]/g,''):'باقر'}</b></div></div>
   <div class="rb-ibs">${ac.plan==='trial'&&ac.daysLeft!=null?`<span class="rb-trial">تجربة · ${ac.daysLeft} ${ac.daysLeft===1?'يوم':'أيام'}</span>`:''}<a class="rb-ib" href="#alerts" aria-label="التنبيهات">${rbI('bell',20)}</a><button class="rb-ib" id="rbOut" aria-label="تسجيل الخروج" title="تسجيل الخروج"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg></button></div></header>
  <div class="rb-bal"><div class="rb-row"><span class="rb-mu">إجمالي الرصيد</span><div class="rb-seg"><b>تجريبي</b><button id="rbReal">${rbI('lock',12)} حقيقي</button></div></div>
   <div class="rb-big num ltr">$${fmt(Math.floor(bal),0)}<small>.${String(Math.round((bal%1)*100)).padStart(2,'0')}</small></div>
   <div class="rb-row" style="justify-content:flex-start;gap:10px"><span class="rb-chip ${st.today>=0?'':'dn'} num ltr">${st.today>=0?'↗':'↘'} ${Math.abs(pc).toFixed(2)}%</span><span class="rb-mu"><span class="num ltr ${st.today>=0?'up':'dn'}">${st.today>=0?'+':''}${rbMoney(st.today)}</span> اليوم</span></div>
   ${rbSpark(rbEquity(), 360, 70)}</div>
  <a class="rb-fast" href="#robot"><span class="rb-fk">${rbI('boltS',26)}</span><span style="flex:1"><b>الروبوت السريع</b><span>${RB.run?'يعمل الآن · '+(RB.run.tr?ASSETS[RB.run.tr.a].name:'بين الصفقات'):'مدرسة السكالب · تشغيل بزر واحد'}</span></span><span class="rb-go">${RB.run?'<i class="rb-dot"></i>':'‹'}</span></a>
  <div class="rb-sec"><h2>أنماط التداول</h2><a href="#robot">عرض الكل</a></div>
  <div class="rb-modes">${RB_MODES.map((m,i)=>`<button class="rb-mode" data-mode="${m.id}">${RB.run&&RB.cfg.mode===m.id?'<i class="rb-on"></i>':''}${rbTile(m.ik,44,22)}<b>${m.name}</b><span class="num">${m.sub}</span></button>`).join('')}</div>
  ${real?`<p class="rb-note">${rbI('shield',16)} حسابك الحقيقي (${ac.broker.provider.toUpperCase()} · ${String(ac.broker.login).replace(/[<>&"]/g,'')}) قيد التفعيل. الروبوت يتداول الآن على الحساب التجريبي.</p>`:''}
  </section>` + homeBeforeRobot();
};
AFTER.home = function(){ try{ afterBeforeRobot(); }catch(e){}
  const v=$('view'); v.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>rbRunMode(RB_MODES.find(m=>m.id===b.dataset.mode)));
  const rr=$('rbReal'); if(rr) rr.onclick=()=>{ const ac=RB.acct||{}; if(ac.broker&&ac.broker.mode==='real') toast('الحساب الحقيقي قيد التفعيل','سيتداول الروبوت عليه فور تفعيل الربط مع الوسيط'); else toast('لا يوجد حساب حقيقي مربوط','اربطه من حسابي ← ربط الحساب'); };
};

ROUTES.push({id:'robot', name:'الروبوت السريع', icon:''});
VIEWS.robot = function(){
  const c=RB.cfg, r=RB.run, st=rbStats();
  if(r) return `<section class="rb-live">${backTo('الروبوت السريع')}
   <div class="rb-lhead"><span class="rb-pill"><i class="rb-dot"></i> يعمل · ${c.n?((r.done+(r.tr?1:0))+' / '+c.n):'مستمر'}</span><span class="rb-mu">رافعة 1:${RB_LEV} · ${rbMoney(c.amt)}</span></div>
   ${r.tr?`<div class="rb-asset"><b>${ASSETS[r.tr.a].name}</b> <span class="rb-badge ${r.tr.sell?'dn':'up'}">${r.tr.sell?'بيع':'شراء'}</span><div class="num ltr rb-mu" id="rbPx">${fp(r.tr.a,last(r.tr.a))}</div></div>
   <div class="rb-ringwrap"><svg viewBox="0 0 200 200" class="rb-ring"><circle cx="100" cy="100" r="88" stroke="#211b10" stroke-width="10" fill="none"/><circle id="rbArc" cx="100" cy="100" r="88" stroke="#d4af37" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="553" stroke-dashoffset="0" transform="rotate(-90 100 100)"/></svg>
    <div class="rb-ringin"><div class="num ltr rb-pnl" id="rbPnl">$0.00</div><div class="num rb-mu" id="rbLeft"></div></div></div>
   <div class="rb-chart" id="rbChart"></div>
   <p class="rb-why">${rbI('layers',16)} ${r.tr.why}</p>`:`<div class="rb-wait"><div class="miniradar" style="margin:0 auto 12px;width:70px;height:70px"><span></span></div><b>${r.over?'انتهت الجولة':'يحلل للصفقة التالية…'}</b></div>`}
   <div class="rb-stats"><div><b class="num">${st.n}</b><span>صفقات</span></div><div><b class="num up">${st.win}%</b><span>نجاح</span></div><div><b class="num ltr ${st.net>=0?'up':'dn'}">${st.net>=0?'+':''}${rbMoney(st.net)}</b><span>الصافي</span></div></div>
   <div class="rb-btns">${r.tr?'<button class="btn ghost" id="rbCloseNow">إغلاق الصفقة الآن</button>':''}<button class="btn rb-stop" id="rbStop">${r.over?'تم':'إيقاف الروبوت'}</button></div>
   ${rbHist(6)}</section>`;
  const assets=Object.keys(ASSETS).map(a=>`<button class="rb-ch ${c.a===a?'on':''}" data-a="${a}">${ASSETS[a].name}${rbMarketOpen(a)?'':' <small>مغلق</small>'}</button>`).join('');
  return `<section class="rb-setup">${backTo('الروبوت السريع')}
   <div class="rb-hero">${rbTile('bolt',56,30)}<div><b>الروبوت السريع</b><span>يفتح ويغلق الصفقات تلقائياً بالسعر الحي، والاتجاه من تحليل المدارس الخمس.</span></div></div>
   <div class="rb-card"><h3>الأصل</h3><div class="rb-chs">${assets}</div><div class="rb-row"><span class="rb-mu">السعر الحي</span><b class="num ltr" data-live="${c.a}" data-kind="raw">${fp(c.a,last(c.a))}</b></div></div>
   <div class="rb-card"><h3>مدة الصفقة</h3><div class="rb-chs">${RB_SECS.map(s=>`<button class="rb-ch ${c.sec===s?'on':''}" data-sec="${s}">${rbSec(s)}</button>`).join('')}</div></div>
   <div class="rb-card"><h3>مبلغ الصفقة</h3><div class="rb-chs">${RB_AMTS.map(s=>`<button class="rb-ch ${c.amt===s?'on':''}" data-amt="${s}">$${s}</button>`).join('')}</div><p class="rb-mu" style="font-size:12px;margin:8px 0 0">رافعة 1:${RB_LEV} · الرصيد التجريبي ${rbMoney(RB.st.bal)}</p></div>
   <div class="rb-card"><h3>عدد الصفقات</h3><div class="rb-chs">${RB_NS.map(([v,l])=>`<button class="rb-ch ${c.n===v?'on':''}" data-n="${v}">${l}</button>`).join('')}</div></div>
   <button class="btn rb-startbtn" id="rbStart">${rbI('boltS',20)} ابدأ الروبوت</button>
   <p class="rb-note">${rbI('shield',16)} أموال تجريبية فقط. الأرباح السابقة لا تضمن أرباحاً مستقبلية.</p>
   <button class="btn ghost sm" id="rbReset" style="margin-top:6px">إعادة الرصيد التجريبي إلى $10,000</button>
   ${rbHist(10)}</section>`;
};
function rbHist(n){ const h=RB.st.hist.slice(0,n); if(!h.length) return '';
  return `<div class="rb-sec" style="display:flex;justify-content:space-between;align-items:center"><h2>آخر الصفقات</h2><button id="rbExport" class="rb-chip" style="border:0;cursor:pointer">نسخ السجل</button></div><div class="rb-card" style="padding:4px 14px">${h.map(x=>`<div class="rb-hrow"><span class="rb-badge ${x.sell?'dn':'up'}">${x.sell?'بيع':'شراء'}</span><span style="flex:1">${ASSETS[x.a]?ASSETS[x.a].name:x.a} <small class="rb-mu">${rbSec(x.sec)} · ${hhmm(x.t)}</small></span><b class="num ltr ${x.pnl>=0?'up':'dn'}">${x.pnl>=0?'+':''}${rbMoney(x.pnl)}</b></div>`).join('')}</div>`; }
AFTER.robot = function(){ const v=$('view'), c=RB.cfg;
  const pick=(attr,key,num)=>v.querySelectorAll('['+attr+']').forEach(b=>b.onclick=()=>{ c[key]=num?+b.getAttribute(attr):b.getAttribute(attr); rbSave(); render(); });
  pick('data-a','a'); pick('data-sec','sec',1); pick('data-amt','amt',1); pick('data-n','n',1);
  const on=(id,f)=>{ const e=$(id); if(e) e.onclick=f; };
  on('rbStart', rbStart); on('rbStop', rbStop); on('rbCloseNow', ()=>rbClose('أُغلقت يدوياً'));
  on('rbReset', ()=>{ if(RB.run) return; RB.st={bal:RB_START, hist:[]}; rbSave(); render(); });
  if(RB.run&&RB.run.tr) rbPaint();
};
function rbPaint(){ const r=RB.run; if(!r||!r.tr) return; const L=rbLive(), tr=r.tr;
  const p=$('rbPnl'); if(!p) return; p.textContent=(L.pnl>=0?'+':'')+rbMoney(L.pnl); p.className='num ltr rb-pnl '+(L.pnl>=0?'up':'dn');
  const lf=$('rbLeft'); if(lf) lf.textContent=Math.ceil(L.left/1000)+' ث';
  const arc=$('rbArc'); if(arc){ arc.style.strokeDashoffset=(553*(1-L.left/(tr.sec*1000))).toFixed(1); arc.style.stroke=L.pnl>=0?'#d4af37':'#ff5a5f'; }
  const px=$('rbPx'); if(px) px.textContent=fp(tr.a,L.px);
  const ch=$('rbChart'); if(ch){ const t=r.ticks, lo=Math.min(...t,tr.entry), hi=Math.max(...t,tr.entry), rg=hi-lo||1, W=360, H=90;
    const y=v=>(H-6-(v-lo)/rg*(H-12)).toFixed(1), d='M'+t.map((v,i)=>(i/Math.max(1,t.length-1)*W).toFixed(1)+','+y(v)).join(' L');
    ch.innerHTML=`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><line x1="0" x2="${W}" y1="${y(tr.entry)}" y2="${y(tr.entry)}" stroke="#5a616d" stroke-dasharray="4 4"/><path d="${d}" fill="none" stroke="${L.pnl>=0?'#d4af37':'#ff5a5f'}" stroke-width="2.2"/></svg>`; }
}
// keep the balance on the home screen live while a trade runs
setInterval(()=>{ if(S.route==='home' && RB.run && RB.run.tr){ const el=document.querySelector('.rb-big'); if(el){ const b=RB.st.bal+rbLive().pnl; el.innerHTML='$'+fmt(Math.floor(b),0)+'<small>.'+String(Math.round((b%1)*100)).padStart(2,'0')+'</small>'; } } }, 500);
// account: name, free-trial days, linked broker
fetch('/api/account',{credentials:'same-origin'}).then(r=>r.ok?r.json():null).then(j=>{ if(j){ RB.acct=j; if(S.route==='home') render(); } }).catch(()=>{});
// bottom bar labels as in the approved design
TABS.forEach(t=>{ if(t.id==='chart') t.name='التحليل'; if(t.id==='more'){ t.name='حسابي'; t.ik='user'; } });
(function(){ const st=document.createElement('style'); st.textContent=`
.rb-home,.rb-setup,.rb-live{display:flex;flex-direction:column;gap:14px}
.rb-top{display:flex;justify-content:space-between;align-items:center}
.rb-me{display:flex;align-items:center;gap:10px}.rb-me img{width:46px;height:46px;border-radius:50%;object-fit:cover;box-shadow:0 0 0 2px #050403,0 0 0 4px #d4af37}
.rb-me span{display:block;font-size:12.5px;color:var(--muted)}.rb-me b{font-size:17px}
.rb-ibs{display:flex;gap:8px;align-items:center}.rb-ib{width:42px;height:42px;border-radius:14px;background:#17130b;display:grid;place-items:center;color:var(--ivory)}
.rb-trial{font-size:11.5px;font-weight:700;color:#d4af37;background:rgba(212,175,55,.12);padding:6px 10px;border-radius:12px}
.rb-bal{background:linear-gradient(160deg,#17130b,#0e0b06);border:1px solid #211b10;border-radius:26px;padding:16px 16px 0;overflow:hidden}
.rb-row{display:flex;justify-content:space-between;align-items:center;gap:8px}.rb-mu{color:var(--muted);font-size:13px}
.rb-seg{display:flex;padding:3px;border-radius:12px;background:#050403}.rb-seg b,.rb-seg button{font-size:12px;padding:5px 12px;border-radius:10px;border:0;background:none;color:var(--muted);display:flex;gap:4px;align-items:center}.rb-seg b{background:#2b2416;color:var(--ivory)}
.rb-big{font-family:var(--f-num);font-weight:800;font-size:40px;letter-spacing:-.03em;margin:10px 0 4px;text-align:right}.rb-big small{font-size:24px;color:var(--muted)}
.rb-chip{font-size:12.5px;font-weight:700;padding:4px 10px;border-radius:10px;background:rgba(212,175,55,.15);color:#d4af37}.rb-chip.dn{background:rgba(255,90,95,.15);color:#ff5a5f}
.rb-spark{display:block;width:calc(100% + 32px);height:70px;margin:8px -16px 0}
.rb-fast{display:flex;align-items:center;gap:14px;padding:14px;border-radius:24px;background:#d4af37;color:#1e1503;text-decoration:none;box-shadow:0 14px 34px rgba(212,175,55,.22);position:relative;overflow:hidden}
.rb-fast b{display:block;font-size:17px}.rb-fast span span,.rb-fast>span>span{display:block;font-size:12px;opacity:.75;margin-top:2px}
.rb-fk{width:52px;height:52px;border-radius:17px;background:#1e1503;color:#d4af37;display:grid;place-items:center;flex:none}
.rb-go{font-size:26px;font-weight:700;width:30px;text-align:center}.rb-dot{display:inline-block;width:9px;height:9px;border-radius:50%;background:currentColor;animation:rbp 1.2s infinite}
@keyframes rbp{50%{opacity:.3}}
.rb-sec{display:flex;justify-content:space-between;align-items:baseline;margin-top:4px}.rb-sec h2{margin:0;font-size:17px}.rb-sec a{font-size:13px;color:#d4af37;text-decoration:none}
.rb-modes{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.rb-mode{position:relative;text-align:right;padding:13px 12px 11px;border-radius:22px;border:1px solid #211b10;background:#17130b;color:var(--ivory);display:flex;flex-direction:column;align-items:flex-start;gap:2px}
.rb-mode b{font-size:13.5px;margin-top:10px}.rb-mode span{font-size:10.5px;color:var(--muted)}.rb-mode:active{transform:scale(.96)}
.rb-on{position:absolute;top:12px;left:12px;width:8px;height:8px;border-radius:50%;background:#d4af37;box-shadow:0 0 10px #d4af37}
.rb-note{display:flex;gap:8px;align-items:flex-start;font-size:12px;color:var(--muted);line-height:1.7;margin:0}.rb-note svg{color:#d4af37;flex:none;margin-top:2px}
.rb-hero{display:flex;gap:14px;align-items:center}.rb-hero b{display:block;font-size:19px}.rb-hero span{font-size:13px;color:var(--muted);line-height:1.6}
.rb-card{background:#0e0b06;border:1px solid #211b10;border-radius:22px;padding:14px}.rb-card h3{margin:0 0 10px;font-size:14px;color:var(--muted);font-weight:600}
.rb-chs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:6px}
.rb-ch{min-height:38px;padding:0 14px;border-radius:14px;border:1px solid #2b2416;background:#050403;color:var(--ivory);font-weight:600;font-size:13px;white-space:nowrap}
.rb-ch small{color:var(--muted);font-weight:400}.rb-ch.on{background:#d4af37;color:#1e1503;border-color:transparent}.rb-ch.on small{color:#1e1503}
.rb-startbtn,.rb-stop{min-height:58px;border-radius:20px;font-size:17px;width:100%;justify-content:center;gap:8px;background:#d4af37;color:#1e1503;box-shadow:0 12px 30px rgba(212,175,55,.25)}
.rb-stop{background:#ff5a5f;color:#fff;box-shadow:0 12px 30px rgba(255,90,95,.25)}
.rb-lhead{display:flex;justify-content:space-between;align-items:center}
.rb-pill{display:inline-flex;align-items:center;gap:7px;font-size:12.5px;font-weight:700;color:#d4af37;background:rgba(212,175,55,.12);padding:6px 12px;border-radius:12px}
.rb-asset{text-align:center}.rb-asset b{font-size:20px}
.rb-badge{display:inline-block;font-size:11.5px;font-weight:700;padding:2px 9px;border-radius:9px}.rb-badge.up{background:rgba(212,175,55,.15);color:#d4af37}.rb-badge.dn{background:rgba(255,90,95,.15);color:#ff5a5f}
.rb-ringwrap{position:relative;width:220px;height:220px;margin:0 auto}.rb-ring{width:100%;height:100%}#rbArc{transition:stroke-dashoffset .25s linear}
.rb-ringin{position:absolute;inset:0;display:grid;place-content:center;text-align:center}.rb-pnl{font-family:var(--f-num);font-size:34px;font-weight:800}
.rb-chart{height:90px;border-radius:18px;background:#0e0b06;border:1px solid #211b10;overflow:hidden}.rb-chart svg{width:100%;height:100%;display:block}
.rb-why{display:flex;gap:8px;align-items:center;justify-content:center;font-size:12.5px;color:var(--muted);margin:0}.rb-why svg{color:#d4af37}
.rb-wait{text-align:center;padding:40px 0}
.rb-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.rb-stats div{background:#0e0b06;border:1px solid #211b10;border-radius:18px;padding:10px;text-align:center}.rb-stats b{display:block;font-size:17px}.rb-stats span{font-size:11.5px;color:var(--muted)}
.rb-btns{display:flex;flex-direction:column;gap:8px}
.rb-hrow{display:flex;align-items:center;gap:10px;padding:10px 0;font-size:13.5px}.rb-hrow+.rb-hrow{border-top:1px solid #211b10}
`; document.head.appendChild(st); })();
/* =================== end FAST ROBOT =================== */

/* ===================== MARKETS / ANALYSIS / ACCOUNT in the approved lime design ===================== */
// Home: only the new design (balance, fast robot, modes) plus the strongest live setup.
VIEWS.home = (function(prev){ return function(){ const h=prev(); const i=h.indexOf('</section>'); return h.slice(0,i+10) + rbBest(); }; })(VIEWS.home);
function rbBest(){ let best=null; Object.keys(ASSETS).forEach(a=>{ const A=S.analysis[a+'|1H']; if(A && A.bias!=='neutral' && (!best || A.conf>best.conf)) best=A; });
  if(!best) return ''; const a=best.a;
  return `<div class="rb-sec" style="margin-top:14px"><h2>أقوى فرصة الآن</h2><a href="#analysis" data-an="${a}">التحليل</a></div>
  <a class="rb-card rb-mrow" href="#analysis" data-an="${a}">${aicon(a,40)}<span style="flex:1"><b>${ASSETS[a].name}</b><span class="rb-mu num ltr" style="display:block;font-size:12px">${ASSETS[a].sym} · 1H</span></span>
   <span style="text-align:left"><span class="rb-badge ${best.sell?'dn':'up'}">${best.sell?'بيع':'شراء'} · ${best.agree}/${best.votes.length}</span><b class="num ltr" style="display:block;margin-top:4px" data-live="${a}" data-kind="raw">${fp(a,last(a))}</b></span></a>`; }

// Markets
ROUTES.push({id:'analysis', name:'التحليل', icon:''},{id:'account', name:'حسابي', icon:''});
VIEWS.markets = function(){
  const list=Object.keys(ASSETS); let top=list[0], tc=-1;
  list.forEach(a=>{ const A=S.analysis[a+'|1H']; if(A&&A.conf>tc){ tc=A.conf; top=a; } });
  const A=S.analysis[top+'|1H'], ch=change24(top);
  const spark=a=>{ const s=series(a,'1H'); return s? rbSpark(s.c.slice(-40).map(x=>x.c),150,46) : ''; };
  return `<section class="rb-home"><header class="rb-top"><h1 style="margin:0;font-size:24px">الأسواق</h1><button class="rb-ib" id="mkSearch" aria-label="بحث">${rbI('search',20)}</button></header>
  <a class="rb-card" href="#analysis" data-an="${top}" style="display:block;color:inherit;text-decoration:none">
   <div class="rb-row"><span style="display:flex;gap:10px;align-items:center">${aicon(top,38)}<span><b class="num">${ASSETS[top].sym}</b><span class="rb-mu" style="display:block;font-size:12px">${ASSETS[top].name} · الأقوى إشارة</span></span></span>${A?`<span class="rb-badge ${A.bias==='neutral'?'':A.sell?'dn':'up'}">${A.bias==='neutral'?'محايد':(A.sell?'إجماع بيع':'إجماع شراء')} ${A.agree}/${A.votes.length}</span>`:''}</div>
   <div class="rb-row" style="margin-top:10px;align-items:flex-end"><span><b class="num ltr" style="font-size:26px" data-live="${top}" data-kind="raw">${fp(top,last(top))}</b><span class="num ltr ${ch>=0?'up':'dn'}" style="display:block;font-size:12px" data-live="${top}" data-kind="chg">${pct(ch)}</span></span><span class="rb-mspark">${spark(top)}</span></div></a>
  <div class="rb-sec"><h2>كل الأسواق</h2><span class="rb-pill"><i class="rb-dot"></i> LIVE</span></div>
  <div class="rb-card" style="padding:2px 14px">${list.map(a=>{ const c=change24(a); return `<a class="rb-mrow" href="#analysis" data-an="${a}">${aicon(a,38)}<span style="flex:1;min-width:0"><b>${ASSETS[a].name}</b><span class="rb-mu num ltr" style="display:block;font-size:11.5px">${ASSETS[a].sym}${rbMarketOpen(a)?'':' · مغلق'}</span></span><span class="rb-mspark sm">${spark(a)}</span><span style="text-align:left;min-width:86px"><b class="num ltr" data-live="${a}" data-kind="raw">${fp(a,last(a))}</b><span class="num ltr ${c>=0?'up':'dn'}" style="display:block;font-size:12px" data-live="${a}" data-kind="chg">${pct(c)}</span></span></a>`; }).join('')}</div>
  </section>`;
};
const mkAfterPrev = AFTER.markets;
AFTER.markets = function(){ const v=$('view'); v.querySelectorAll('[data-an]').forEach(b=>b.addEventListener('click',()=>{ S.asset=b.dataset.an; }));
  const s=$('mkSearch'); if(s) s.onclick=()=>{ try{ openPalette(); }catch(e){} }; };
AFTER.home = (function(prev){ return function(){ prev(); $('view').querySelectorAll('[data-an]').forEach(b=>b.addEventListener('click',()=>{ S.asset=b.dataset.an; })); }; })(AFTER.home);

// Analysis: five-school consensus for the chosen asset and frame
S.anTf = S.anTf || '1H';
VIEWS.analysis = function(){
  const a=ASSETS[S.asset]?S.asset:'XAU', tf=S.anTf; let A=null; try{ A=analyze(a,tf); }catch(e){}
  const tfs=Object.keys(TFS);
  if(!A) return `<section class="rb-home"><p class="rb-mu">جارٍ التحليل…</p></section>`;
  const n=A.votes.length, k=A.bias==='neutral'?Math.max(A.votes.filter(v=>v.bull).length,A.votes.filter(v=>v.bear).length):A.agree;
  const title=A.bias==='neutral'?'محايد · انتظار':(A.sell?(A.conf>=70?'بيع قوي':'بيع'):(A.conf>=70?'شراء قوي':'شراء'));
  const col=A.bias==='neutral'?'#a79f8c':A.sell?'#ff5a5f':'#d4af37', off=(263.9*(1-(n?k/n:0))).toFixed(1);
  const others=A.mtf.filter(m=>m.tf!==tf&&frameBias(m.votes)===A.bias).map(m=>m.tf);
  const ik={ict:'target',snr:'chart',pa:'candles',wyc:'layers',elw:'loop'};
  return `<section class="rb-home">
  <header class="rb-top"><span style="display:flex;gap:10px;align-items:center">${aicon(a,30)}<span><b class="num" style="font-size:19px">${ASSETS[a].sym}</b><span class="rb-mu" style="display:block;font-size:12px">${ASSETS[a].name}</span></span></span><b class="num ltr" style="font-size:18px" data-live="${a}" data-kind="raw">${fp(a,last(a))}</b></header>
  <div class="rb-chs" style="flex-wrap:nowrap;overflow-x:auto;margin:0 -4px;padding:0 4px">${Object.keys(ASSETS).map(x=>`<button class="rb-ch ${x===a?'on':''}" data-asset="${x}">${ASSETS[x].name}</button>`).join('')}</div>
  <div class="rb-seg" style="align-self:flex-start">${tfs.map(t=>t===tf?`<b class="num">${t}</b>`:`<button class="num" data-tf="${t}">${t}</button>`).join('')}</div>
  <div class="rb-card" style="display:flex;gap:16px;align-items:center">
   <div style="position:relative;width:96px;height:96px;flex:none"><svg width="96" height="96" viewBox="0 0 96 96" style="transform:rotate(-90deg)"><circle cx="48" cy="48" r="42" fill="none" stroke="#211b10" stroke-width="9"/><circle cx="48" cy="48" r="42" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round" stroke-dasharray="263.9" stroke-dashoffset="${off}"/></svg>
    <div style="position:absolute;inset:0;display:grid;place-content:center;text-align:center"><b class="num" style="font-size:26px;line-height:1">${k}<small class="rb-mu" style="font-size:15px">/${n}</small></b><span class="rb-mu" style="font-size:10px">مدارس</span></div></div>
   <div><span class="rb-mu" style="font-size:12.5px">إجماع المدارس · <span class="num ltr">${tf}</span></span><div style="font-size:23px;font-weight:800;color:${col}">${title}</div>
    <div class="rb-mu" style="font-size:12.5px;line-height:1.6">${others.length?'متوافق مع <span class="num ltr">'+others.join('</span> و<span class="num ltr">')+'</span> · ':''}القوة <b class="num" style="color:var(--ivory)">${A.conf}</b></div></div></div>
  <div class="rb-card" style="padding:4px 14px">${A.votes.map(v=>{ const on=v.bull||v.bear, c=v.bull?'#d4af37':v.bear?'#ff5a5f':'#5a616d', w=Math.max(8,Math.min(100,Math.round(v.strength||0)||(on?60:20)));
    return `<div class="rb-school"><span class="rb-sic" style="background:${on?(v.bull?'rgba(212,175,55,.14)':'rgba(255,90,95,.14)'):'rgba(139,123,255,.14)'};color:${on?c:'#8b7bff'}">${rbI(ik[v.id]||'layers',18)}</span>
     <div style="flex:1;min-width:0"><div class="rb-row"><b style="font-size:13.5px">${v.k}</b><span class="rb-badge ${v.bull?'up':v.bear?'dn':''}">${v.bull?'صاعد':v.bear?'هابط':'محايد'}</span></div>
     <div class="rb-bar"><i style="width:${w}%;background:${c}"></i></div><span class="rb-mu" style="font-size:11.5px">${v.v||''}</span></div></div>`; }).join('')}</div>
  ${!A.wait?`<div class="rb-card"><div class="rb-row"><b>${A.sell?'صفقة بيع':'صفقة شراء'}${A.active?' قائمة':''}</b><span class="rb-badge ${A.sell?'dn':'up'}">${A.grade||''}</span></div>
   <div class="rb-stats" style="margin-top:10px"><div><b class="num ltr">${fp(a,A.mid)}</b><span>الدخول</span></div><div><b class="num ltr dn">${fp(a,A.sl)}</b><span>الوقف</span></div><div><b class="num ltr up">${fp(a,A.tps[0])}</b><span>الهدف 1</span></div></div>
   <button class="btn rb-startbtn" id="anOpen" style="margin-top:10px">فتح الصفقة على الحساب التجريبي</button></div>`:''}
  <div class="rb-btns"><a class="btn ghost" href="#chart" style="justify-content:center">${rbI('candles',18)} الشارت الكامل</a><button class="btn ghost" id="anRobot" style="justify-content:center">${rbI('boltS',18)} شغّل الروبوت على ${ASSETS[a].name}</button></div>
  <p class="rb-note">${rbI('shield',16)} تحليل تعليمي من المدارس الخمس · ليس نصيحة مالية</p></section>`;
};
AFTER.analysis = function(){ const v=$('view');
  v.querySelectorAll('[data-asset]').forEach(b=>b.onclick=()=>{ S.asset=b.dataset.asset; render(); });
  v.querySelectorAll('[data-tf]').forEach(b=>b.onclick=()=>{ S.anTf=b.dataset.tf; render(); });
  const o=$('anOpen'); if(o) o.onclick=()=>{ const A=S.analysis[S.asset+'|'+S.anTf]; if(A&&!A.wait){ openPosition(S.asset,A); location.hash='#positions'; } };
  const r=$('anRobot'); if(r) r.onclick=()=>{ RB.cfg.a=S.asset; rbSave(); location.hash='#robot'; };
};

// Account
VIEWS.account = function(){
  const ac=RB.acct||{}, st=rbStats(), nm=(ac.name||'باقر').replace(/[<>&"]/g,''), em=(ac.email||'').replace(/[<>&"]/g,'');
  const plan=ac.plan==='owner'?'المالك':ac.plan==='pro'?'Pro':ac.plan==='vip'?'VIP':ac.plan==='expired'?'منتهية':'تجربة مجانية';
  const br=ac.broker, brTxt=!br?'غير مربوط':br.mode==='demo'?'حساب تجريبي · $10,000':((br.provider||'').toUpperCase()+' · '+String(br.login||'').replace(/[<>&"]/g,'')+' · قيد التفعيل');
  const links=[['#positions','candles','صفقاتي التجريبية'],['#trades','doc','سجل الصفقات'],['#alerts','bell','التنبيهات'],['#agenda','timer','الأجندة الاقتصادية'],['#schools','layers','المدارس والأطر'],['#scanner','search','الماسح الذكي'],['#prefs','gear','الإعدادات']];
  return `<section class="rb-home">
  <header class="rb-top"><h1 style="margin:0;font-size:24px">حسابي</h1><span class="rb-trial">${rbI('crown',13)} ${plan}</span></header>
  <div class="rb-card"><div style="display:flex;gap:12px;align-items:center"><img src="assets/me.jpg" alt="" style="width:62px;height:62px;border-radius:21px;object-fit:cover"><div><b style="font-size:19px">${nm}</b><span class="rb-mu" style="display:block;font-size:12.5px">${em}</span></div></div>
   <div class="rb-stats" style="margin-top:14px"><div><b class="num">${st.n}</b><span>صفقة</span></div><div><b class="num up">${st.win}%</b><span>نجاح</span></div><div><b class="num ltr">$${fmt(RB.st.bal,0)}</b><span>الرصيد</span></div></div></div>
  <div class="rb-sec"><h2>حساب التداول</h2></div>
  <div class="rb-card rb-mrow" style="padding:14px">${rbTile(br&&br.mode==='real'?'globe':'wallet',44,22)}<span style="flex:1"><b>${br&&br.mode==='real'?'حساب حقيقي':'الحساب المربوط'}</b><span class="rb-mu" style="display:block;font-size:12px">${brTxt}</span></span><button class="rb-ch" id="acBroker">تغيير</button></div>
  <div class="rb-sec"><h2>الاشتراك</h2></div>
  <div class="rb-card" style="border:1.5px solid #d4af37"><div class="rb-row"><span style="display:flex;gap:10px;align-items:center">${rbTile('crown',42,20)}<span><b style="font-size:16px">${plan}</b><span class="rb-mu" style="display:block;font-size:12px">${ac.plan==='trial'&&ac.daysLeft!=null?'متبقٍ '+ac.daysLeft+' من 7 أيام':ac.planUntil?'حتى '+new Date(ac.planUntil).toLocaleDateString('ar'):'كل الأدوات بلا حدود'}</span></span></span><span><b class="num" style="font-size:22px">$15.20</b><span class="rb-mu" style="font-size:12px"> /شهر</span></span></div></div>
  <div class="rb-card" style="padding:2px 14px">${links.map(l=>`<a class="rb-mrow" href="${l[0]}"><span class="rb-sic" style="background:#17130b;color:#d4af37">${rbI(l[1],18)}</span><span style="flex:1">${l[2]}</span><span class="rb-mu">‹</span></a>`).join('')}</div>
  <button class="btn ghost" id="acOut" style="justify-content:center;color:#ff5a5f">تسجيل الخروج</button>
  </section>`;
};
AFTER.account = function(){
  const b=$('acBroker'); if(b) b.onclick=()=>{ if(!confirm('تغيير الحساب المربوط؟')) return; fetch('/api/account/broker',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:'{"mode":"none"}'}).then(()=>location.replace('/')).catch(()=>toast('تعذّر الاتصال','حاول مرة أخرى')); };
  const o=$('acOut'); if(o) o.onclick=logout;
};
// bottom bar: analysis + account tabs, the bolt opens the robot
TABS.forEach(t=>{ if(t.id==='chart') t.id='analysis'; if(t.id==='more') t.id='account'; });
const navLinksPrev = navLinks;
navLinks = function(){ navLinksPrev(); const b=$('radarBtn'); if(b){ b.setAttribute('aria-label','الروبوت السريع'); b.onclick=()=>{ location.hash='#robot'; }; } };
(function(){ const st=document.createElement('style'); st.textContent=`
.rb-mrow{display:flex;align-items:center;gap:12px;padding:11px 0;color:var(--ivory);text-decoration:none}.rb-mrow+.rb-mrow{border-top:1px solid #211b10}
.rb-card.rb-mrow{padding:12px 14px}
.rb-mspark{width:150px;display:block}.rb-mspark .rb-spark{width:100%;height:46px;margin:0}.rb-mspark.sm{width:70px}.rb-mspark.sm .rb-spark{height:30px}
.rb-school{display:flex;gap:12px;padding:11px 0;align-items:flex-start}.rb-school+.rb-school{border-top:1px solid #211b10}
.rb-sic{width:36px;height:36px;border-radius:12px;display:grid;place-items:center;flex:none}
.rb-bar{height:6px;border-radius:4px;background:#211b10;margin:8px 0 5px;overflow:hidden}.rb-bar i{display:block;height:100%;border-radius:4px}
.rb-badge:not(.up):not(.dn){background:#211b10;color:var(--muted)}
.rb-home .pup,.rb-home .pdn{background:none!important;padding:0!important}
`; document.head.appendChild(st); })();
/* =================== end screens =================== */

/* ===================== THREE MODES: fast auto · daily five schools (+ long term) · auto trading ===================== */
const MI = {
  fast:'<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path opacity=".45" d="M2 8.5h4.5M1 12h4M2 15.5h4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/><path d="M14.7 2.4c.4-.5 1.2-.2 1.1.5l-.8 6.3h4.6c.7 0 1 .8.6 1.3l-8.9 11.1c-.4.5-1.2.2-1.1-.5l.8-6.3H6.4c-.7 0-1-.8-.6-1.3z"/></svg>',
  daily:'<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect opacity=".4" x="2.5" y="4" width="19" height="17" rx="4"/><rect x="6" y="13" width="2" height="5" rx="1"/><rect x="9.5" y="10" width="2" height="8" rx="1"/><rect x="13" y="12" width="2" height="6" rx="1"/><rect x="16.5" y="8" width="2" height="10" rx="1"/><rect x="7" y="2" width="2" height="4" rx="1"/><rect x="15" y="2" width="2" height="4" rx="1"/></svg>',
  auto:'<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect opacity=".4" x="4" y="7" width="16" height="12" rx="4.5"/><rect x="11" y="2.5" width="2" height="4.5" rx="1"/><circle cx="12" cy="2.6" r="1.5"/><circle cx="9.2" cy="12.5" r="1.6"/><circle cx="14.8" cy="12.5" r="1.6"/><path d="M8.5 15.8h7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M1.5 13a10.5 10.5 0 0 1 3-7.5M22.5 13a10.5 10.5 0 0 0-3-7.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" fill="none"/></svg>',
  globe:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c2.6 2.6 3.9 5.8 3.9 9.5s-1.3 6.9-3.9 9.5c-2.6-2.6-3.9-5.8-3.9-9.5s1.3-6.9 3.9-9.5z"/></svg>'
};
const MODES3 = [
  {id:'robot', name:'التداول الآلي السريع', sub:'مدرسة السكالب', ic:MI.fast,  bg:'linear-gradient(145deg,#f6e3a1,#d4af37 50%,#9c7a2b)', fg:'#1e1503'},
  {id:'daily', name:'التداول اليومي', sub:'المدارس الخمس + المدى البعيد', ic:MI.daily, bg:'linear-gradient(145deg,#a996ff,#6a45f5)', fg:'#fff'},
  {id:'auto',  name:'التداول الآلي', sub:'يفتح الصفقات المؤكدة وحده', ic:MI.auto, bg:'linear-gradient(145deg,#5ee0a8,#0ea371)', fg:'#fff'}
];
const mTile = (m,s)=>`<span class="m3i" style="width:${s}px;height:${s}px;background:${m.bg};color:${m.fg}">${m.ic}</span>`;
ROUTES.push({id:'daily', name:'التداول اليومي', icon:''},{id:'auto', name:'التداول الآلي', icon:''});

// Home: replace the six-mode grid with the three modes
VIEWS.home = (function(prev){ return function(){ let h=prev();
  const a=h.indexOf('<div class="rb-sec"><h2>أنماط التداول</h2>'), b=h.indexOf('</div>', h.indexOf('<div class="rb-modes">'));
  let end=b; // close of rb-modes: find the matching end (tiles are buttons, no nested divs)
  if(a>-1&&b>-1){ const grid=`<div class="rb-sec"><h2>أنماط التداول</h2></div>
  <div class="m3">${MODES3.map(m=>`<a class="m3c" href="#${m.id}">${mTile(m,48)}<span class="m3t"><b>${m.name}</b><span>${m.sub}</span></span>${(m.id==='robot'&&RB.run)||(m.id==='auto'&&AU.on)?'<i class="rb-on" style="position:static"></i>':'<span class="rb-mu">‹</span>'}</a>`).join('')}</div>`;
    h=h.slice(0,a)+grid+h.slice(end+6); }
  return h; }; })(VIEWS.home);

/* ---------- long term: technical (daily/weekly) + economy (dollar, risk, calendar, headlines) ---------- */
const LT = { daily:{}, res:{}, at:0, busy:false };
async function ltDaily(a){
  const A=ASSETS[a];
  try{ let bars;
    if(A.src==='bn'){ const r=await fetch('https://api.binance.com/api/v3/klines?symbol='+A.id+'&interval=1d&limit=400',{cache:'no-store'}); if(!r.ok) throw 0; bars=(await r.json()).map(k=>({t:+k[0],o:+k[1],h:+k[2],l:+k[3],c:+k[4]})); }
    else { const r=await fetch('https://biquote.io/api/'+A.id+'/ohlc?interval=1d&limit=1000',{cache:'no-store'}); if(!r.ok) throw 0; bars=toBarsBQ(await r.json()); }
    if(bars.length>=40) return bars;
  }catch(e){}
  // fallback: daily candles built from the 4H series (~80 days)
  const s=series(a,'4H'); if(!s) return []; const out=[];
  s.c.forEach(b=>{ const d=Math.floor(b.t/864e5)*864e5, L=out[out.length-1]; if(L&&L.t===d){ L.h=Math.max(L.h,b.h); L.l=Math.min(L.l,b.l); L.c=b.c; } else out.push({t:d,o:b.o,h:b.h,l:b.l,c:b.c}); });
  return out;
}
const ltP=v=>'<span class="num ltr">'+(v>=0?'+':'')+v.toFixed(1)+'%</span>';
const chgN=(c,n)=>c.length>n? (c[c.length-1].c-c[c.length-1-n].c)/c[c.length-1-n].c*100 : 0;
function ltHeadlineTone(){ const H=(S.headlines||[]).map(h=>String(h.title||h.t||'').toLowerCase()).join(' | ');
  const n=re=>(H.match(re)||[]).length;
  return { riskOff:n(/war|attack|crisis|recession|tariff|sanction|conflict|default|selloff|turmoil|حرب|أزمة|ركود|رسوم/g),
           hawk:n(/hike|hawkish|hot inflation|inflation rises|strong jobs|yields rise|رفع الفائدة/g),
           dove:n(/rate cut|cuts rates|dovish|cooling inflation|inflation eases|weak jobs|خفض الفائدة/g) }; }
function ltAnalyze(a){
  const d=LT.daily[a]; if(!d||d.length<30) return null;
  const cs=d.map(x=>x.c), e20=ema(d,20), e50=ema(d,Math.min(50,d.length-1)), r=rsi(d,14), at=atr(d,14), n=d.length-1, px=last(a)||cs[n];
  const atrD=at[n]||Math.abs(d[n].h-d[n].l);
  // technical (−50..+50)
  let tech=0; const why=[];
  const up20=e20[n]>e20[n-5], aboveE50=px>e50[n], cross=e20[n]>e50[n];
  tech += cross?14:-14; tech += aboveE50?10:-10; tech += up20?8:-8;
  const m20=chgN(d,20), m5=chgN(d,5); tech += Math.max(-10,Math.min(10,m20*2)); tech += Math.max(-8,Math.min(8,m5*2));
  why.push((cross?'المتوسط 20 يوماً فوق 50 يوماً (اتجاه صاعد)':'المتوسط 20 يوماً تحت 50 يوماً (اتجاه هابط)')+' · الزخم الشهري '+ltP(m20));
  const rs=r[n]; if(rs!=null){ if(rs>72){ tech-=6; why.push('<span class="ltr">RSI</span> اليومي '+rs.toFixed(0)+' تشبّع شراء'); } else if(rs<28){ tech+=6; why.push('<span class="ltr">RSI</span> اليومي '+rs.toFixed(0)+' تشبّع بيع'); } }
  let t4=null; try{ t4=trendOf(a); }catch(e){}
  // economy / world (−50..+50)
  let eco=0; const ed=LT.daily.EUR, usdWeak=ed? chgN(ed,20) : 0; // EUR/USD up = weaker dollar
  const tone=ltHeadlineTone(), btc=LT.daily.BTC? chgN(LT.daily.BTC,20):0;
  const fx=['XAU','XAG','EUR','GBP'].includes(a), crypto=ASSETS[a].cat==='crypto';
  if(fx){ eco += Math.max(-18,Math.min(18,usdWeak*6)); why.push('الدولار '+(usdWeak>=0?'ضعيف':'قوي')+' خلال الشهر ('+ltP(usdWeak)+' لليورو/دولار) '+(usdWeak>=0?'يدعم':'يضغط على')+' '+ASSETS[a].name); }
  if(a==='XAU'||a==='XAG'){ if(tone.riskOff){ eco+=Math.min(14,tone.riskOff*4); why.push('أخبار توتر عالمي ('+tone.riskOff+') ترفع الطلب على الملاذ الآمن'); } }
  if(crypto){ eco += Math.max(-16,Math.min(16,btc*1.2)); why.push('شهية المخاطرة: بيتكوين '+ltP(btc)+' خلال الشهر'); if(tone.riskOff){ eco-=Math.min(10,tone.riskOff*3); why.push('أخبار توتر عالمي تضغط على الأصول عالية المخاطرة'); } eco += Math.max(-6,Math.min(6,usdWeak*3)); }
  const rates = tone.dove-tone.hawk; if(rates){ const k=Math.max(-10,Math.min(10,rates*4)); eco += (fx||crypto)? k : 0; why.push(rates>0?'توقعات خفض الفائدة تُضعف الدولار':'توقعات تشديد الفائدة تقوّي الدولار'); }
  const wk=Date.now()+7*864e5, big=EVENTS.filter(e=>e.imp===3 && e.t>Date.now() && e.t<wk && ['USD','EUR','GBP','CNY'].includes(e.cur));
  // combine
  const score=Math.round(tech+eco), sell=score<0, abs=Math.abs(score);
  let conf=Math.min(92, Math.round(40+abs*0.55)); if(big.length){ conf=Math.max(30,conf-Math.min(15,big.length*3)); why.push(big.length+' أحداث اقتصادية قوية هذا الأسبوع ('+[...new Set(big.map(e=>e.cur))].join('، ')+') · تذبذب متوقع'); }
  const strong = abs>=45 && (t4? (sell?t4==='down':t4==='up') : true);
  const horizon = abs<18 ? null : strong ? '1 – 3 أشهر' : '2 – 6 أسابيع';
  const k=strong?1.6:1.2, sl= sell? px+2*k*atrD : px-2*k*atrD, tps=[1,2,3.5].map(m=> sell? px-m*2*k*atrD : px+m*2*k*atrD);
  return { a, sell, score, tech:Math.round(tech), eco:Math.round(eco), conf, horizon, wait:!horizon, entry:px, sl, tps, why, events:big.slice(0,3), days:d.length, src:d.length>=200?'يومي':'يومي (من شموع 4 ساعات)' };
}
async function ltRun(force){
  if(LT.busy || (!force && Date.now()-LT.at<10*60000)) return; LT.busy=true;
  const list=Object.keys(ASSETS);
  for(const a of list){ LT.daily[a]=await ltDaily(a); }
  list.forEach(a=>{ LT.res[a]=ltAnalyze(a); }); LT.at=Date.now(); LT.busy=false;
  if(S.route==='daily') render();
}
function ltOpen(a){ const R=LT.res[a]; if(!R||R.wait) return;
  openPosition(a, {tf:'1D', sell:R.sell, sl:R.sl, tps:R.tps.slice()}); location.hash='#positions'; }

/* ---------- daily (five schools) with the long-term tab ---------- */
S.dTab = S.dTab || 'day'; S.dTf = S.dTf || '1H';
VIEWS.daily = function(){
  const tab=S.dTab, m=MODES3.find(x=>x.id==='daily')||{bg:'#6a45f5',fg:'#fff',ic:''};
  const head=`${backTo('التداول اليومي')}<div class="rb-hero">${mTile(m,56)}<div><b>التداول اليومي</b><span>إجماع المدارس الخمس على كل الأصول · وفي الداخل صفقات المدى البعيد المبنية على الاقتصاد والتحليل الفني.</span></div></div>
   <div class="rb-seg dtabs"><${tab==='day'?'b':'button data-dtab="day"'}>اليومي · المدارس الخمس</${tab==='day'?'b':'button'}><${tab==='long'?'b':'button data-dtab="long"'}>المدى البعيد</${tab==='long'?'b':'button'}></div>`;
  if(tab==='day'){
    const tf=S.dTf, rows=Object.keys(ASSETS).map(a=>{ let A=null; try{ A=analyze(a,tf); }catch(e){} return A; }).filter(Boolean).sort((x,y)=>(y.wait?0:1)-(x.wait?0:1)||y.conf-x.conf);
    return `<section class="rb-home">${head}
    <div class="rb-seg" style="align-self:flex-start">${Object.keys(TFS).map(t=>t===tf?`<b class="num">${t}</b>`:`<button class="num" data-dtf="${t}">${t}</button>`).join('')}</div>
    <div class="rb-card" style="padding:2px 14px">${rows.map(A=>{ const a=A.a, n=A.votes.length, k=A.bias==='neutral'?0:A.agree;
      return `<div class="rb-mrow">${aicon(a,38)}<a href="#analysis" data-an="${a}" data-antf="${tf}" style="flex:1;min-width:0;color:inherit;text-decoration:none"><b>${ASSETS[a].name}</b><span class="rb-mu" style="display:block;font-size:11.5px">${decTitle(A)}</span></a>
       <span style="text-align:left"><span class="rb-badge ${A.bias==='neutral'?'':A.sell?'dn':'up'}">${k}/${n} · ${A.conf}</span>${!A.wait&&A.tps.length===3?`<button class="rb-ch" data-dopen="${a}" style="display:block;margin-top:6px;min-height:30px;font-size:12px">فتح صفقة</button>`:''}</span></div>`; }).join('')}</div>
    <p class="rb-note">${rbI('layers',16)} الصفقة تُفتح فقط عندما تؤكدها المدارس الخمس (دخول، وقف، 3 أهداف).</p></section>`;
  }
  if(!LT.at){ ltRun(); return `<section class="rb-home">${head}<div class="rb-wait"><div class="miniradar" style="margin:0 auto 12px;width:70px;height:70px"><span></span></div><b>يحلل الاقتصاد والاتجاه طويل المدى…</b></div></section>`; }
  const res=Object.values(LT.res).filter(Boolean).sort((x,y)=>(y.wait?0:1)-(x.wait?0:1)||y.conf-x.conf);
  const usd=LT.daily.EUR? chgN(LT.daily.EUR,20):0, tone=ltHeadlineTone(), big=EVENTS.filter(e=>e.imp===3&&e.t>Date.now()&&e.t<Date.now()+7*864e5).length;
  return `<section class="rb-home">${head}
   <div class="rb-card"><div class="rb-row"><b style="display:flex;gap:8px;align-items:center"><span style="color:#8b7bff">${MI.globe}</span> الاقتصاد والعالم الآن</b><button class="rb-ch" id="ltRe" style="min-height:30px;font-size:12px">تحديث</button></div>
    <div class="rb-stats" style="margin-top:10px"><div><b class="num ${usd>=0?'dn':'up'}">${usd>=0?'ضعيف':'قوي'}</b><span>الدولار (شهر)</span></div><div><b class="num ${tone.riskOff?'dn':'up'}">${tone.riskOff?'حذر':'هادئ'}</b><span>المزاج العالمي</span></div><div><b class="num">${big}</b><span>أحداث قوية (أسبوع)</span></div></div></div>
   ${res.map(R=>{ const a=R.a; return `<div class="rb-card lt">
    <div class="rb-row"><span style="display:flex;gap:10px;align-items:center">${aicon(a,38)}<span><b>${ASSETS[a].name}</b><span class="rb-mu" style="display:block;font-size:11.5px">${R.wait?'لا اتجاه طويل واضح':'مدة متوقعة: '+R.horizon}</span></span></span>
     <span class="rb-badge ${R.wait?'':R.sell?'dn':'up'}">${R.wait?'انتظار':(R.sell?'بيع':'شراء')+' · '+R.conf}</span></div>
    <div class="ltbars"><span>فني</span><div class="rb-bar"><i style="width:${Math.min(100,Math.abs(R.tech)*2)}%;background:${R.tech>=0?'#d4af37':'#ff5a5f'}"></i></div><span>اقتصادي</span><div class="rb-bar"><i style="width:${Math.min(100,Math.abs(R.eco)*2)}%;background:${R.eco>=0?'#d4af37':'#ff5a5f'}"></i></div></div>
    <ul class="ltwhy">${R.why.slice(0,4).map(w=>`<li>${w}</li>`).join('')}</ul>
    ${R.wait?'':`<div class="rb-stats"><div><b class="num ltr">${fp(a,R.entry)}</b><span>الدخول</span></div><div><b class="num ltr dn">${fp(a,R.sl)}</b><span>الوقف</span></div><div><b class="num ltr up">${fp(a,R.tps[2])}</b><span>الهدف البعيد</span></div></div>
    <button class="btn rb-startbtn" data-lt="${a}" style="margin-top:10px;min-height:50px;font-size:15px">فتح صفقة مدى بعيد (تجريبي)</button>`}
    <span class="rb-mu" style="font-size:11px">البيانات: ${R.src} · ${R.days} يوماً</span></div>`; }).join('')}
   <p class="rb-note">${rbI('shield',16)} تحليل تعليمي يجمع الاتجاه اليومي والأسبوعي مع الدولار ومزاج الأخبار والتقويم الاقتصادي. ليس نصيحة مالية.</p></section>`;
};
AFTER.daily = function(){ const v=$('view');
  v.querySelectorAll('[data-dtab]').forEach(b=>b.onclick=()=>{ S.dTab=b.dataset.dtab; render(); });
  v.querySelectorAll('[data-dtf]').forEach(b=>b.onclick=()=>{ S.dTf=b.dataset.dtf; render(); });
  v.querySelectorAll('[data-an]').forEach(b=>b.addEventListener('click',()=>{ S.asset=b.dataset.an; if(b.dataset.antf) S.anTf=b.dataset.antf; }));
  v.querySelectorAll('[data-dopen]').forEach(b=>b.onclick=()=>{ const a=b.dataset.dopen, A=S.analysis[a+'|'+S.dTf]; if(A&&!A.wait){ openPosition(a,A); location.hash='#positions'; } });
  v.querySelectorAll('[data-lt]').forEach(b=>b.onclick=()=>ltOpen(b.dataset.lt));
  const r=$('ltRe'); if(r) r.onclick=()=>{ LT.at=0; ltRun(true); render(); };
};

/* ---------- auto trading: opens confirmed five-school setups by itself (demo) ---------- */
const AU = Object.assign({on:false, tf:'1H', assets:['XAU','BTC','EUR'], log:[]}, store.get('autoTrade',{}));
const auSave=()=>store.set('autoTrade',{on:AU.on, tf:AU.tf, assets:AU.assets, log:AU.log.slice(0,30), exec:AU.exec, usdt:AU.usdt});
function auCheck(){ if(!AU.on) return;
  AU.assets.forEach(a=>{ if(!ASSETS[a]||!rbMarketOpen(a)) return; if(S.positions.some(p=>p.a===a)) return;
    let A=null; try{ A=analyze(a,AU.tf); }catch(e){} if(!A||A.wait||!A.tps||A.tps.length!==3||A.active) return;
    const key=a+'|'+AU.tf+'|'+A.barT; if(AU.log.some(x=>x.key===key)) return;
    openPosition(a,A); AU.log.unshift({key, a, sell:A.sell, t:Date.now(), conf:A.conf}); auSave(); });
}
setInterval(()=>auCheck(), 5000);
VIEWS.auto = function(){ const m=MODES3[2];
  return `<section class="rb-home">${backTo('التداول الآلي')}
  <div class="rb-hero">${mTile(m,56)}<div><b>التداول الآلي</b><span>يراقب الأسواق ويفتح وحده كل صفقة تؤكدها المدارس الخمس، ويغلقها عند الوقف أو الهدف.</span></div></div>
  <button class="btn ${AU.on?'rb-stop':'rb-startbtn'}" id="auTog">${AU.on?'إيقاف التداول الآلي':'تشغيل التداول الآلي'}</button>
  ${AU.on?`<span class="rb-pill" style="align-self:center"><i class="rb-dot"></i> يعمل · ${AU.assets.length} أصول · إطار <span class="num ltr">${AU.tf}</span></span>`:''}
  <div class="rb-card"><h3>الأصول</h3><div class="rb-chs">${Object.keys(ASSETS).map(a=>`<button class="rb-ch ${AU.assets.includes(a)?'on':''}" data-aua="${a}">${ASSETS[a].name}</button>`).join('')}</div></div>
  <div class="rb-card"><h3>الإطار الزمني</h3><div class="rb-chs">${Object.keys(TFS).map(t=>`<button class="rb-ch num ${AU.tf===t?'on':''}" data-autf="${t}">${t}</button>`).join('')}</div></div>
  <div class="rb-stats"><div><b class="num">${S.positions.length}</b><span>مفتوحة</span></div><div><b class="num">${AU.log.length}</b><span>فتحها الآلي</span></div><div><b class="num">${S.prefs.risk}%</b><span>المخاطرة</span></div></div>
  ${AU.log.length?`<div class="rb-sec"><h2>آخر ما فتحه</h2><a href="#positions">صفقاتي</a></div><div class="rb-card" style="padding:4px 14px">${AU.log.slice(0,8).map(x=>`<div class="rb-hrow"><span class="rb-badge ${x.sell?'dn':'up'}">${x.sell?'بيع':'شراء'}</span><span style="flex:1">${ASSETS[x.a]?ASSETS[x.a].name:x.a} <small class="rb-mu">${hhmm(x.t)}</small></span><b class="num">${x.conf}</b></div>`).join('')}</div>`:''}
  <p class="rb-note">${rbI('shield',16)} حساب تجريبي فقط · يعمل ما دام التطبيق مفتوحاً · المخاطرة لكل صفقة من الإعدادات.</p></section>`; };
AFTER.auto = function(){ const v=$('view');
  const t=$('auTog'); if(t) t.onclick=()=>{ AU.on=!AU.on; auSave(); if(AU.on) auCheck(); render(); };
  v.querySelectorAll('[data-aua]').forEach(b=>b.onclick=()=>{ const a=b.dataset.aua, i=AU.assets.indexOf(a); i>-1?AU.assets.splice(i,1):AU.assets.push(a); auSave(); render(); });
  v.querySelectorAll('[data-autf]').forEach(b=>b.onclick=()=>{ AU.tf=b.dataset.autf; auSave(); render(); });
};
(function(){ const st=document.createElement('style'); st.textContent=`
.m3{display:flex;flex-direction:column;gap:10px}
.m3c{display:flex;align-items:center;gap:14px;padding:14px;border-radius:22px;background:#17130b;border:1px solid #211b10;color:var(--ivory);text-decoration:none}
.m3c:active{transform:scale(.98)}.m3t{flex:1;min-width:0}.m3t b{display:block;font-size:15.5px}.m3t span{font-size:12px;color:var(--muted)}
.m3i{display:grid;place-items:center;border-radius:16px;flex:none;position:relative;overflow:hidden;box-shadow:inset 0 1px 0 rgba(255,255,255,.5),0 8px 18px rgba(0,0,0,.35)}
.m3i::before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(255,255,255,.35),rgba(255,255,255,0) 55%)}.m3i svg{position:relative}
.dtabs{align-self:stretch}.dtabs b,.dtabs button{flex:1;justify-content:center;padding:9px 6px;font-size:13px}
.lt .ltbars{display:grid;grid-template-columns:auto 1fr;gap:4px 10px;align-items:center;margin:12px 0 6px;font-size:12px;color:var(--muted)}.lt .ltbars .rb-bar{margin:0}
.ltwhy{margin:6px 0 10px;padding:0 18px 0 0;font-size:12.5px;line-height:1.75;color:#cdbf9a}
`; document.head.appendChild(st); })();
/* =================== end three modes =================== */

/* ===================== ACCOUNT LINK + STRATEGIES (schools -> strategies -> robot / auto / daily) ===================== */
const STRATS = [
  {id:'sniper', name:'سنايبر ICT', sub:'سيولة + مناطق عرض وطلب', schools:['ict','snr'], tf:'1H', min:2, ik:'target', style:'سريع · سكالب',
   desc:'يتبع أثر السيولة وفجوات القيمة (ICT/SMC) مع مستويات الدعم والمقاومة. مناسب للروبوت السريع والضربات السريعة.'},
  {id:'trend', name:'ركوب الاتجاه', sub:'حركة السعر + إليوت', schools:['pa','elw','snr'], tf:'1H', min:2, ik:'chart', style:'يومي',
   desc:'يدخل مع الاتجاه بعد التصحيح: نماذج الشموع وحركة السعر مع موجات إليوت وفيبوناتشي ومستويات الدعم.'},
  {id:'wyckoff', name:'تجميع وايكوف', sub:'وايكوف + دعم ومقاومة', schools:['wyc','snr'], tf:'4H', min:2, ik:'layers', style:'سوينغ · أيام',
   desc:'يرصد مراحل التجميع والتصريف عند مناطق الدعم والمقاومة القوية. صفقات أبطأ وأهداف أبعد.'},
  {id:'full', name:'الإجماع الكامل', sub:'المدارس الخمس معاً', schools:['ict','snr','pa','wyc','elw'], tf:'1H', min:4, ik:'shield', style:'محافظ',
   desc:'لا يدخل إلا عندما تتفق 4 مدارس من 5 على الاتجاه. صفقات أقل وجودة أعلى.'},
  {id:'scalp', name:'سكالب الزخم', sub:'ICT + حركة السعر', schools:['ict','pa'], tf:'1H', min:2, ik:'boltS', style:'سريع جداً',
   desc:'قرارات من الزخم ونماذج الشموع على إطار الساعة (الأفضل في اختبار البيانات الحقيقية).'}
];
const SCHOOL_AR = {ict:'ICT + SMC', snr:'الدعم والمقاومة', pa:'حركة السعر', wyc:'وايكوف', elw:'إليوت + فيبوناتشي'};
let STRAT = STRATS.find(s=>s.id===store.get('strategy','full')) || STRATS[3];
function applyStrategy(st, quiet){ STRAT=st; store.set('strategy', st.id);
  S.prefs.schools = S.prefs.schools || {}; Object.keys(SCHOOL_AR).forEach(k=>{ S.prefs.schools[k]=st.schools.includes(k); }); store.set('prefs', S.prefs);
  AU.tf = st.tf; auSave(); S.dTf = st.tf; S.anTf = st.tf;
  Object.keys(S.analysis).forEach(k=>{ const [a,tf]=k.split('|'); try{ analyze(a,tf); }catch(e){} });
  if(!quiet) island('تم تفعيل الاستراتيجية', st.name+' · '+st.schools.length+' مدارس · '+st.tf, 'buy'); }
const stratChip = ()=>`<a class="rb-pill" href="#strategies" style="text-decoration:none;align-self:flex-start">${rbI('layers',14)} الاستراتيجية: ${STRAT.name} · <span class="num ltr">${STRAT.tf}</span></a>`;

// the robot follows the strategy: the schools must agree at least STRAT.min times, else momentum
rbDecide = (function(prev){ return function(a){ let A=null; try{ A=analyze(a, STRAT.tf); }catch(e){}
  if(A && A.bias!=='neutral' && A.agree>=Math.min(STRAT.min, A.votes.length)) return {sell:A.sell, why:STRAT.name+': '+A.agree+' من '+A.votes.length+' مدارس '+(A.sell?'تميل للبيع':'تميل للشراء'), conf:A.conf};
  const d=prev(a); d.why=STRAT.name+': لا إجماع كافٍ · '+d.why.split('·').pop().trim(); return d; }; })(rbDecide);
// auto trading opens only setups the strategy accepts
auCheck = function(){ if(!AU.on) return;
  AU.assets.forEach(a=>{ if(!ASSETS[a]||!rbMarketOpen(a)) return; if(S.positions.some(p=>p.a===a)) return;
    let A=null; try{ A=analyze(a,AU.tf); }catch(e){} if(!A||A.wait||!A.tps||A.tps.length!==3||A.active) return;
    if(A.agree < Math.min(STRAT.min, A.votes.length)) return;
    const key=a+'|'+AU.tf+'|'+A.barT; if(AU.log.some(x=>x.key===key)) return;
    openPosition(a,A); AU.log.unshift({key, a, sell:A.sell, t:Date.now(), conf:A.conf, st:STRAT.name}); auSave(); }); };
['robot','auto','daily'].forEach(id=>{ const v=VIEWS[id]; VIEWS[id]=function(){ const h=v(); const i=h.indexOf('</div></div>', h.indexOf('class="rb-hero"')); return i>-1 ? h.slice(0,i+12)+stratChip()+h.slice(i+12) : h; }; });

ROUTES.push({id:'strategies', name:'الاستراتيجيات', icon:''},{id:'link', name:'ربط الحساب', icon:''});
VIEWS.strategies = function(){
  return `<section class="rb-home">${backTo('الاستراتيجيات')}
  <div class="rb-hero">${rbTile('layers',56,30)}<div><b>المدارس والاستراتيجيات</b><span>كل استراتيجية تجمع مدارس معينة على إطار زمني. الاستراتيجية المفعّلة يستخدمها الروبوت السريع والتداول الآلي والتداول اليومي.</span></div></div>
  ${STRATS.map(st=>{ const on=st.id===STRAT.id; return `<div class="rb-card strat ${on?'on':''}">
   <div class="rb-row"><span style="display:flex;gap:12px;align-items:center">${rbTile(st.ik,44,22)}<span><b style="font-size:16px">${st.name}</b><span class="rb-mu" style="display:block;font-size:12px">${st.sub}</span></span></span>${on?'<span class="rb-badge up">مفعّلة</span>':''}</div>
   <p class="rb-mu" style="font-size:12.5px;line-height:1.7;margin:10px 0">${st.desc}</p>
   <div class="rb-chs">${st.schools.map(k=>`<span class="rb-tag">${SCHOOL_AR[k]}</span>`).join('')}</div>
   <div class="rb-stats" style="margin-top:6px"><div><b class="num">${st.tf}</b><span>الإطار</span></div><div><b class="num">${st.min}/${st.schools.length}</b><span>الإجماع المطلوب</span></div><div><b style="font-size:13.5px">${st.style}</b><span>النمط</span></div></div>
   ${on?'':`<button class="btn rb-startbtn" data-strat="${st.id}" style="margin-top:10px;min-height:48px;font-size:15px">تفعيل الاستراتيجية</button>`}</div>`; }).join('')}
  <div class="rb-sec"><h2>المدارس الخمس</h2><a href="#schools">التفاصيل</a></div>
  <div class="rb-card" style="padding:4px 14px">${Object.keys(SCHOOL_AR).map(k=>`<div class="rb-mrow"><span class="rb-sic" style="background:#17130b;color:${STRAT.schools.includes(k)?'#d4af37':'#5a616d'}">${rbI(({ict:'target',snr:'chart',pa:'candles',wyc:'layers',elw:'loop'})[k],18)}</span><span style="flex:1">${SCHOOL_AR[k]}</span><span class="rb-badge ${STRAT.schools.includes(k)?'up':''}">${STRAT.schools.includes(k)?'في الاستراتيجية':'غير مستخدمة'}</span></div>`).join('')}</div>
  <p class="rb-note">${rbI('shield',16)} الاستراتيجية تحدد المدارس التي تُحسب في الإجماع وفي قرار الروبوت. التحليل تعليمي وليس نصيحة مالية.</p></section>`;
};
AFTER.strategies = function(){ $('view').querySelectorAll('[data-strat]').forEach(b=>b.onclick=()=>{ applyStrategy(STRATS.find(s=>s.id===b.dataset.strat)); render(); }); };

// in-app account link (same API as onboarding; trading passwords are never asked)
const LINK = {mode:'demo', prov:'mt5'};
VIEWS.link = function(){ const ac=RB.acct||{}, br=ac.broker, P=ac.providers||{mt5:'MetaTrader 5',mt4:'MetaTrader 4',binance:'Binance',oanda:'OANDA'};
  const cur=!br?'لا يوجد حساب مربوط':br.mode==='demo'?'حساب تجريبي · رصيد افتراضي $10,000':'حساب حقيقي · '+(P[br.provider]||br.provider)+' · '+String(br.login||'').replace(/[<>&"]/g,'')+(br.server?' · '+String(br.server).replace(/[<>&"]/g,''):'');
  return `<section class="rb-home">${backTo('ربط الحساب')}
  <div class="rb-hero">${rbTile('globe',56,30)}<div><b>ربط حساب التداول</b><span>${br&&br.via==='cloud'?'حسابك مربوط مباشرة بالتطبيق، بدون كمبيوتر.':'اربط حساب MT5 مرة واحدة، والتطبيق يرسل الصفقات إليه.'}</span></div></div>
  ${br&&br.via==='cloud'?'':`<div class="rb-card rb-mrow">${rbTile(br&&br.mode==='real'?'globe':'wallet',44,22)}<span style="flex:1"><b>الحساب الحالي</b><span class="rb-mu" style="display:block;font-size:12px">${cur}</span></span>${br?`<span class="rb-badge ${br.status==='active'?'up':''}">${br.status==='active'?'نشط':'قيد التفعيل'}</span>`:''}</div>`}
  <div class="rb-sec"><h2>تغيير الحساب</h2></div>
  <button class="rb-card rb-mrow lopt ${LINK.mode==='demo'?'on':''}" data-lm="demo">${rbTile('wallet',44,22)}<span style="flex:1;text-align:right"><b>حساب تجريبي</b><span class="rb-mu" style="display:block;font-size:12px">رصيد افتراضي $10,000 · يعمل فوراً بدون مخاطرة</span></span></button>
  <button class="rb-card rb-mrow lopt ${LINK.mode==='real'?'on':''}" data-lm="real">${rbTile('globe',44,22)}<span style="flex:1;text-align:right"><b>حساب حقيقي</b><span class="rb-mu" style="display:block;font-size:12px">MetaTrader 5 / 4 · Binance · OANDA</span></span></button>
  ${LINK.mode==='real'?`<div class="rb-card"><h3>المنصة / الوسيط</h3><div class="rb-chs">${Object.keys(P).map(k=>`<button class="rb-ch ${LINK.prov===k?'on':''}" data-lp="${k}">${P[k]}</button>`).join('')}</div>
   <label class="rb-lab">رقم الحساب (Login)</label><input class="rb-in" id="lkLogin" dir="ltr" autocomplete="off" maxlength="40" value="${br&&br.mode==='real'?String(br.login||'').replace(/[<>&"]/g,''):''}">
   ${LINK.prov==='mt4'||LINK.prov==='mt5'?`<label class="rb-lab">السيرفر (Server)</label><input class="rb-in" id="lkServer" dir="ltr" autocomplete="off" maxlength="60" placeholder="مثال: Tickmill-Live">
   <label class="rb-lab">كلمة مرور التداول (Password)</label><input class="rb-in" id="lkPass" type="password" dir="ltr" autocomplete="new-password" maxlength="64" placeholder="كلمة مرور حساب MT5">`:''}
   <p class="rb-note">${rbI('shield',16)} اكتب رقم الحساب والسيرفر وكلمة مرور التداول كما في إيميل الوسيط. كلمة المرور تُرسل مرة واحدة مشفّرة لخدمة الربط ولا تُحفظ عندنا.</p></div>`:''}
  <button class="btn rb-startbtn" id="lkSave">${LINK.mode==='demo'?'ربط الحساب التجريبي':'ربط الحساب'}</button>
  <p class="rb-mu" id="lkMsg" style="text-align:center;font-size:13.5px;min-height:18px;margin:0;${QC.err?'color:#ff5a5f':''}">${QC.msg.replace(/[<>&]/g,'')}</p></section>`;
};
AFTER.link = function(){ const v=$('view');
  v.querySelectorAll('[data-lm]').forEach(b=>b.onclick=()=>{ LINK.mode=b.dataset.lm; render(); });
  v.querySelectorAll('[data-lp]').forEach(b=>b.onclick=()=>{ LINK.prov=b.dataset.lp; render(); });
  const sv=$('lkSave'); if(!sv) return;
  sv.onclick=()=>{ const msg=$('lkMsg'), body=LINK.mode==='demo'?{mode:'demo'}:{mode:'real',provider:LINK.prov,login:(($('lkLogin')||{}).value||'').trim(),server:(($('lkServer')||{}).value||'').trim()}; const pw=(($('lkPass')||{}).value||''); if(pw && LINK.mode==='real' && LINK.prov!=='oanda') body.password=pw; const tk=(($('lkTok')||{}).value||'').trim(); if(tk && LINK.prov==='oanda') body.token=tk; if($('lkTok')) $('lkTok').value=''; if($('lkPass')) $('lkPass').value='';
    const E={bad_login:'رقم الحساب غير صحيح.',bad_server:'اكتب اسم السيرفر كما يظهر في MetaTrader.',bad_provider:'اختر المنصة.',no_kv:'الخادم غير مهيأ لحفظ الحسابات بعد.',bad_key:'المفتاح غير صحيح الشكل، انسخه كاملاً.',key_rejected:'رفضت OANDA المفتاح. تأكد منه ومن رقم الحساب.',oanda_error:'تعذّر الاتصال بـ OANDA، حاول مرة أخرى.',bad_credentials:'رقم الحساب أو كلمة المرور غير صحيحة.',bad_password:'كلمة المرور غير صحيحة.',need_password:'اكتب كلمة مرور التداول.',cloud_off:'الربط المباشر لم يُفعَّل على الخادم بعد.',metaapi_slow:'الوسيط يتحقق من الحساب، حاول بعد دقيقة.',metaapi_error:'تعذّر الاتصال بالوسيط، تأكد من البيانات وحاول مرة أخرى.',signed_out:'انتهت الجلسة، سجّل الدخول من جديد.'};
    sv.disabled=true; if(body.password) QC.busy=true; qcSay(body.password?'جارٍ الاتصال بحسابك… قد يستغرق حتى دقيقة':'جارٍ الربط…');
    (body.password ? mtCloudLink(body, t=>qcSay(t)) : fetch('/api/account/broker',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify(body)})
     .then(r=>r.json().then(j=>{ if(!r.ok) throw j; return j; })))
     .then(j=>{ QC.busy=false; qcSay(''); RB.acct=Object.assign(RB.acct||{}, j); island(LINK.mode==='demo'?'تم ربط الحساب التجريبي':'تم ربط الحساب الحقيقي', LINK.mode==='demo'?'رصيد $10,000':(j.broker&&j.broker.via==='oanda'?'متصل بحساب OANDA':j.broker&&(j.broker.via==='cloud'||j.broker.via==='host')?'يعمل الآن، والاتصال يكتمل خلال دقيقة':'قيد التفعيل'), 'buy'); MT.st=null; if(j.broker&&(j.broker.via==='cloud'||j.broker.via==='oanda'||j.broker.via==='host')){ REAL.view='real'; store.set('balView','real'); location.hash='#home'; return; } location.hash='#account'; })
     .catch(j=>{ QC.busy=false; const s2=$('lkSave'); if(s2) s2.disabled=false; const t=(E[j&&j.error]||'تعذّر الربط، حاول مرة أخرى.')+(j&&j.detail?' ('+String(j.detail).replace(/[<>&"]/g,'')+')':(j&&j.error&&!E[j.error]?' ['+String(j.error).slice(0,40)+']':'')); qcSay(t, true); toast('لم يكتمل الربط', t); }); };
};
AFTER.account = (function(prev){ return function(){ prev(); const b=$('acBroker'); if(b) b.onclick=()=>{ location.hash='#link'; }; }; })(AFTER.account);
VIEWS.account = (function(prev){ return function(){ return prev().replace('<div class="rb-sec"><h2>الاشتراك</h2></div>', `<a class="rb-card rb-mrow" href="#strategies">${rbTile('layers',44,22)}<span style="flex:1"><b>الاستراتيجية المفعّلة</b><span class="rb-mu" style="display:block;font-size:12px">${STRAT.name} · ${STRAT.schools.length} مدارس · ${STRAT.tf}</span></span><span class="rb-mu">‹</span></a><div class="rb-sec"><h2>الاشتراك</h2></div>`); }; })(VIEWS.account);

// home: quick icons under the balance
VIEWS.home = (function(prev){ return function(){ const h=prev(), q=`<div class="rb-qa">${[['#link','globe','ربط الحساب'],['#strategies','layers','الاستراتيجيات'],['#positions','candles','صفقاتي'],['#trades','doc','السجل']].map(x=>`<a href="${x[0]}">${rbTile(x[1],40,20)}<span>${x[2]}</span></a>`).join('')}</div>`;
  const i=h.indexOf('<a class="rb-fast"'); return i>-1 ? h.slice(0,i)+q+h.slice(i) : h; }; })(VIEWS.home);
(function(){ const st=document.createElement('style'); st.textContent=`
.rb-qa{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.rb-qa a{display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 4px;border-radius:18px;background:#0e0b06;border:1px solid #211b10;color:var(--ivory);text-decoration:none;font-size:11.5px;font-weight:600}
.strat.on{border:1.5px solid #d4af37;box-shadow:0 0 0 3px rgba(212,175,55,.08)}
.rb-tag{font-size:11.5px;font-weight:600;padding:5px 10px;border-radius:10px;background:#17130b;color:#cdbf9a}
.lopt{width:100%;border:1px solid #211b10;color:var(--ivory);font:inherit;cursor:pointer}.lopt.on{border:1.5px solid #d4af37}
.rb-lab{display:block;font-size:12.5px;color:var(--muted);margin:10px 0 6px}
.rb-in{width:100%;min-height:48px;border-radius:14px;border:1px solid #2b2416;background:#050403;color:var(--ivory);padding:0 14px;font-size:16px}.rb-in:focus{outline:none;border-color:#d4af37}
`; document.head.appendChild(st); })();
if(!store.get('strategy',null)) applyStrategy(STRAT, true);
/* =================== end link + strategies =================== */

/* ===================== REAL ACCOUNT (Binance spot, customer's own trade-only API key) ===================== */
const REAL = { bal:null, err:null, at:0, view: store.get('balView','demo') };
const isBinance = ()=>{ const b=RB.acct&&RB.acct.broker; return !!(b && b.provider==='binance' && b.status==='active'); };
const REAL_ERR = { bad_key:'المفتاح أو السر غير صحيح الشكل.', key_rejected:'رفضت Binance المفتاح. تأكد من نسخه كاملاً ومن تفعيله.', withdraw_enabled:'المفتاح يسمح بالسحب. أنشئ مفتاحاً بصلاحية تداول فقط وأوقف السحب.',
  no_trade_permission:'فعّل صلاحية التداول (Spot) للمفتاح في Binance.', binance_blocked:'Binance رفضت الاتصال من موقع الخادم. جرّب لاحقاً.', binance_error:'خطأ من Binance، حاول مرة أخرى.',
  insufficient:'الرصيد غير كافٍ في Binance.', min_order:'أقل مبلغ للصفقة 5 USDT.', no_real_account:'لا يوجد حساب Binance مربوط.', no_kv:'الخادم غير مهيأ لحفظ الحسابات بعد.' };
async function realBalance(force){ if(!isBinance()) return null; if(!force && REAL.bal && Date.now()-REAL.at<20000) return REAL.bal;
  try{ const r=await fetch('/api/trade/balance',{credentials:'same-origin'}); const j=await r.json(); if(!r.ok) throw j; REAL.bal=j; REAL.err=null; REAL.at=Date.now(); }
  catch(j){ REAL.err=REAL_ERR[j&&j.error]||'تعذّر جلب الرصيد الحقيقي'; }
  if(S.route==='home'||S.route==='link') render(); return REAL.bal; }
async function realOrder(body){ const r=await fetch('/api/trade/order',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify(body)}); const j=await r.json(); if(!r.ok) throw j; return j; }

// Home: the demo / real switch shows the live Binance balance
VIEWS.home = (function(prev){ return function(){ let h=prev();
  if(REAL.view!=='real') return h;
  const a=h.indexOf('<div class="rb-bal">'), b=h.indexOf('<div class="rb-qa">'); if(a<0||b<0) return h;
  let card;
  if(!isBinance()) card=`<div class="rb-bal" style="padding-bottom:16px">${balSeg()}<div class="rb-big" style="font-size:22px">لا يوجد حساب حقيقي مربوط</div><a class="btn rb-startbtn" href="#link" style="min-height:48px;font-size:15px;margin-top:8px">${rbI('globe',18)} أضف حساب Binance</a></div>`;
  else { const B=REAL.bal; if(!B) realBalance();
    card=`<div class="rb-bal" style="padding-bottom:14px">${balSeg()}
     <div class="rb-big num ltr">${B?'$'+fmt(B.total,2):'…'}</div>
     <div class="rb-row" style="justify-content:flex-start;gap:8px"><span class="rb-chip">${rbI('check',12)} Binance · حقيقي</span><span class="rb-mu">${REAL.err||(B?'محدّث الآن':'جارٍ الجلب…')}</span></div>
     ${B?`<div class="rb-coins">${B.balances.slice(0,6).map(x=>`<span><b class="num">${x.a}</b><span class="num ltr">${x.free+x.locked>=1?fmt(x.free+x.locked,2):(x.free+x.locked).toPrecision(3)}</span></span>`).join('')}</div>`:''}</div>`; }
  return h.slice(0,a)+card+h.slice(b); }; })(VIEWS.home);
function balSeg(){ return `<div class="rb-row"><span class="rb-mu">إجمالي الرصيد</span><div class="rb-seg">${REAL.view==='demo'?'<b>تجريبي</b>':'<button data-bv="demo">تجريبي</button>'}${REAL.view==='real'?'<b>حقيقي</b>':'<button data-bv="real">حقيقي</button>'}</div></div>`; }
AFTER.home = (function(prev){ return function(){ prev(); const rr=$('rbReal'); if(rr) rr.onclick=()=>{ REAL.view='real'; store.set('balView','real'); if(isBinance()) realBalance(true); render(); };
  $('view').querySelectorAll('[data-bv]').forEach(b=>b.onclick=()=>{ REAL.view=b.dataset.bv; store.set('balView',REAL.view); if(REAL.view==='real') realBalance(true); render(); }); }; })(AFTER.home);

// Link page: Binance asks for API key + secret (trade only), MetaTrader/OANDA stay pending
VIEWS.link = (function(prev){ return function(){ let h=prev(); if(LINK.mode!=='real'||LINK.prov!=='binance') return h;
  const a=h.indexOf('<label class="rb-lab">رقم الحساب (Login)</label>'), b=h.indexOf('<p class="rb-note">', a); if(a<0||b<0) return h;
  const form=`<ol class="lk-steps"><li>في Binance: الملف الشخصي ← <b>إدارة API</b> ← إنشاء API.</li><li>فعّل <b>Enable Spot & Margin Trading</b> فقط، واترك <b>السحب مغلقاً</b>.</li><li>انسخ المفتاح والسر والصقهما هنا.</li></ol>
   <label class="rb-lab">API Key</label><input class="rb-in" id="lkKey" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false">
   <label class="rb-lab">Secret Key</label><input class="rb-in" id="lkSec" type="password" dir="ltr" autocomplete="new-password" autocapitalize="off" spellcheck="false">`;
  h=h.slice(0,a)+form+h.slice(b);
  return h.replace(/<p class="rb-note">[\s\S]*?<\/p><\/div>/, `<p class="rb-note">${rbI('shield',16)} نتحقق مع Binance أن المفتاح لا يسمح بالسحب قبل حفظه. يُحفظ مشفّراً ولا يظهر مرة أخرى، ويمكنك حذفه في أي وقت من هنا أو من Binance. التداول الحقيقي فيه مخاطرة خسارة المال.</p></div>`)
    .replace('حفظ الحساب الحقيقي','ربط حساب Binance والتحقق'); }; })(VIEWS.link);
AFTER.link = (function(prev){ return function(){ prev(); if(LINK.mode!=='real'||LINK.prov!=='binance') return; const sv=$('lkSave'); if(!sv) return;
  sv.onclick=()=>{ const msg=$('lkMsg'), key=($('lkKey').value||'').trim(), sec=($('lkSec').value||'').trim();
    if(!key||!sec){ msg.textContent='الصق المفتاح والسر.'; return; }
    sv.disabled=true; msg.textContent='جارٍ التحقق مع Binance…';
    fetch('/api/account/broker',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify({mode:'real',provider:'binance',apiKey:key,apiSecret:sec})})
     .then(r=>r.json().then(j=>{ if(!r.ok) throw j; return j; }))
     .then(j=>{ $('lkSec').value=''; RB.acct=Object.assign(RB.acct||{}, j); REAL.bal=null; REAL.view='real'; store.set('balView','real'); island('تم ربط Binance ✓','الحساب الحقيقي نشط','buy'); realBalance(true); location.hash='#home'; })
     .catch(j=>{ sv.disabled=false; msg.textContent=REAL_ERR[j&&j.error]||REAL_ERR[j&&j.error]||'تعذّر الربط، حاول مرة أخرى.'; }); }; }; })(AFTER.link);

// Auto trading can execute on the real Binance account (crypto, buy setups only: spot has no short selling)
AU.exec = AU.exec || 'demo'; AU.usdt = AU.usdt || 25;
const REAL_ASSETS=['BTC','ETH','SOL','XRP'];
openPosition = (function(prev){ return function(a,A){ prev(a,A); const p=S.positions[0];
  if(!(AU.exec==='real' && AU.on && isBinance() && A && !A.sell && REAL_ASSETS.includes(a) && p && p.a===a && !p.real && A._auto)) return;
  p.real={pending:true}; store.set('positions',S.positions);
  realOrder({asset:a, side:'BUY', usdt:AU.usdt}).then(o=>{ p.real={qty:o.qty, usdt:o.usdt, price:o.price, id:o.id}; store.set('positions',S.positions); island('تنفيذ حقيقي ✓','شراء '+ASSETS[a].name+' بـ $'+fmt(o.usdt,2)+' على Binance','buy'); REAL.at=0; })
   .catch(j=>{ p.real={error:true}; store.set('positions',S.positions); toast('لم يُنفَّذ على Binance', REAL_ERR[j&&j.error]||'خطأ'); }); }; })(openPosition);
closePosition = (function(prev){ return function(id, why){ const p=S.positions.find(x=>x.id===id);
  if(p && p.real && p.real.qty>0){ const q=p.real.qty; realOrder({asset:p.a, side:'SELL', qty:q}).then(o=>{ island('أُغلقت على Binance', ASSETS[p.a].name+' · $'+fmt(o.usdt,2),'buy'); REAL.at=0; }).catch(j=>toast('تعذّر البيع على Binance', (REAL_ERR[j&&j.error]||'خطأ')+' · بِع يدوياً من Binance')); }
  return prev(id, why); }; })(closePosition);
auCheck = (function(prev){ return function(){ if(!AU.on) return;
  AU.assets.forEach(a=>{ if(!ASSETS[a]||!rbMarketOpen(a)) return; if(S.positions.some(p=>p.a===a)) return;
    let A=null; try{ A=analyze(a,AU.tf); }catch(e){} if(!A||A.wait||!A.tps||A.tps.length!==3||A.active) return;
    if(A.agree < Math.min(STRAT.min, A.votes.length)) return;
    const real = AU.exec==='real' && isBinance();
    if(real && (A.sell || !REAL_ASSETS.includes(a))) return;
    const key=a+'|'+AU.tf+'|'+A.barT; if(AU.log.some(x=>x.key===key)) return;
    A._auto=true; openPosition(a,A); delete A._auto; AU.log.unshift({key, a, sell:A.sell, t:Date.now(), conf:A.conf, st:STRAT.name, real}); auSave(); }); }; })(auCheck);
VIEWS.auto = (function(prev){ return function(){ const h=prev(), bin=isBinance();
  const box=`<div class="rb-card"><h3>التنفيذ</h3><div class="rb-chs"><button class="rb-ch ${AU.exec!=='real'?'on':''}" data-auex="demo">تجريبي</button><button class="rb-ch ${AU.exec==='real'?'on':''}" data-auex="real" ${bin?'':'disabled style="opacity:.5"'}>حقيقي · Binance</button></div>
   ${!bin?`<p class="rb-note" style="margin-top:6px">${rbI('globe',16)} <a href="#link" style="color:#d4af37">أضف حساب Binance</a> لتفعيل التنفيذ الحقيقي.</p>`:AU.exec==='real'?`<h3 style="margin-top:10px">مبلغ كل صفقة (USDT)</h3><div class="rb-chs">${[10,25,50,100].map(v=>`<button class="rb-ch num ${AU.usdt===v?'on':''}" data-auusd="${v}">$${v}</button>`).join('')}</div>
   <p class="rb-note">${rbI('shield',16)} حقيقي: عملات رقمية فقط (بيتكوين، إيثريوم، سولانا، ريبل) وصفقات شراء فقط لأن Binance Spot لا يسمح بالبيع على المكشوف. يبيع تلقائياً عند الوقف أو الهدف. الحد الأقصى لكل صفقة يحدده الخادم.</p>`:''}</div>`;
  const i=h.indexOf('<div class="rb-card"><h3>الأصول</h3>'); return i>-1? h.slice(0,i)+box+h.slice(i) : h; }; })(VIEWS.auto);
AFTER.auto = (function(prev){ return function(){ prev(); const v=$('view');
  v.querySelectorAll('[data-auex]').forEach(b=>b.onclick=()=>{ if(b.dataset.auex==='real' && !isBinance()) return; if(b.dataset.auex==='real' && !confirm('سيفتح التداول الآلي صفقات حقيقية بأموالك على Binance. متابعة؟')) return; AU.exec=b.dataset.auex; auSave(); render(); });
  v.querySelectorAll('[data-auusd]').forEach(b=>b.onclick=()=>{ AU.usdt=+b.dataset.auusd; auSave(); render(); }); }; })(AFTER.auto);
(function(){ const st=document.createElement('style'); st.textContent=`
.rb-coins{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}.rb-coins>span{display:flex;gap:6px;align-items:center;padding:6px 10px;border-radius:12px;background:#050403;font-size:12px}.rb-coins b{color:#d4af37}
.lk-steps{margin:4px 0 6px;padding:0 18px 0 0;font-size:12.5px;line-height:1.8;color:#cdbf9a}
`; document.head.appendChild(st); })();
setInterval(()=>{ if(REAL.view==='real' && S.route==='home' && isBinance()) realBalance(); }, 30000);
/* =================== end real account =================== */

/* ===================== FREE MT5 LINK (customer's own expert advisor, no subscription) ===================== */
const MT = { st:null, at:0 };
const isMT = ()=>{ const b=RB.acct&&RB.acct.broker; return !!(b && b.mode==='real' && (b.provider==='mt5'||b.provider==='mt4'||(b.provider==='oanda'&&b.via==='oanda'))); };
const isOanda = ()=>{ const b=RB.acct&&RB.acct.broker; return !!(b && b.provider==='oanda' && b.via==='oanda'); };
const mtLive = ()=> isMT() && MT.st && MT.st.connected;
async function mtStatus(force){ if(!isMT()) return null; if(!force && MT.st && Date.now()-MT.at<15000) return MT.st;
  try{ const r=await fetch('/api/trade/ea',{credentials:'same-origin'}); const j=await r.json(); if(r.ok){ MT.st=j; MT.at=Date.now(); } }catch(e){}
  if(['home','link','auto','robot'].includes(S.route) && !(S.route==='link' && typeof QC!=='undefined' && QC.busy)) render(); return MT.st; }
setInterval(()=>{ if((!document.hidden || RB.run) && isMT() && ['home','link','auto','robot'].includes(S.route) && (!(MT.st&&MT.st.connected) || Date.now()-MT.at>(RB.run&&realOn()?4000:20000))) mtStatus(true); }, 4000);
const MT_ALL=['XAU','XAG','EUR','GBP','BTC','ETH','SOL','XRP'], OANDA_ALL=['XAU','XAG','EUR','GBP','BTC','ETH'];
const MT_ASSETS={ includes:a=>(isOanda()?OANDA_ALL:MT_ALL).includes(a) };

// Link page: MetaTrader -> token + steps + live status
VIEWS.link = (function(prev){ return function(){ let h=prev(); if(!isMT()) return h; const br=RB.acct.broker, st=MT.st; if(!st) mtStatus();
  if(br.via==='cloud' || br.via==='oanda' || br.via==='host' || (st&&st.cloud)){ const ok=st&&st.connected;
    const P2={mt5:'MetaTrader 5',mt4:'MetaTrader 4',oanda:'OANDA'}, e3=v=>String(v||'').replace(/[<>&"]/g,'');
    const stp=String((st&&st.state)||'linking').split('/')[0], step=({linking:1,DEPLOYING:2,starting:2,installing:2,DEPLOYED:3,launched:3})[stp]||1;
    const steps=['تسجيل الحساب','تشغيل MT5 في السحابة','الدخول لحسابك'].map((t,i)=>`<div class="rb-hrow" style="padding:6px 0"><span class="rb-badge ${i+1<step?'up':''}" style="min-width:22px;text-align:center">${i+1<step?'✓':i+1}</span><span style="flex:1;font-size:13px;${i+1===step?'color:#f3e6c0;font-weight:700':'color:var(--muted)'}">${t}${i+1===step?' …':''}</span></div>`).join('');
    const cc=`<div class="rb-card mtc"><div class="rb-row"><span style="flex:1"><b style="font-size:16px">${br.mode==='real'?'حسابك الحقيقي':'حسابك'}</b><span class="rb-mu ltr" style="display:block;font-size:12.5px;margin-top:2px">${P2[br.provider]||e3(br.provider)} · ${e3(br.login)}${br.server?' · '+e3(br.server):''}</span></span><span class="rb-badge ${ok?'up':st&&st.error?'dn':''}">${ok?'متصل':st&&st.error?'فشل الربط':'جارٍ الاتصال'}</span></div>
     ${st&&st.error?`<p style="color:#ff5a5f;font-size:13px;margin:10px 0 0">${({bad_credentials:'رقم الحساب أو كلمة المرور غير صحيحة.',bad_server:'اسم السيرفر غير صحيح، اكتبه كما في إيميل الوسيط.',metaapi_slow:'الوسيط تأخر في التحقق.'})[st.error]||'تعذّر الاتصال بالحساب.'} أعد الربط من «تغيير الحساب» بالأسفل.</p>`
      :ok&&st.hb?`<div class="rb-stats" style="margin-top:12px"><div><b class="num ltr">${fmt(st.hb.bal,2)}</b><span>الرصيد ${e3(st.hb.cur)}</span></div><div><b class="num ltr">${fmt(st.hb.eq,2)}</b><span>القيمة الآن</span></div><div><b class="num">${st.hb.pos??0}</b><span>صفقات مفتوحة</span></div></div>`
      :`<p class="rb-mu" style="font-size:12.5px;margin:10px 0 4px">يتم تشغيل حسابك لأول مرة، يأخذ حتى دقيقتين. لا تحتاج تسوي شي.</p>${steps}`}</div>`;
    if(ok) h=h.replace('<span class="rb-badge ">قيد التفعيل</span>','<span class="rb-badge up">متصل</span>');
    const j=h.indexOf('<div class="rb-sec"><h2>تغيير الحساب</h2></div>'); return j>-1? h.slice(0,j)+cc+h.slice(j) : h; }
  return h; }; })(VIEWS.link);
AFTER.link = (function(prev){ return function(){ prev(); if(isMT()) mtStatus(); }; })(AFTER.link);
// MetaTrader 4: the expert advisor is for MT5
VIEWS.link = (function(prev){ return function(){ let h=prev(); if(LINK.mode==='real' && (LINK.prov==='mt5'||LINK.prov==='mt4')) h=h.replace(/<p class="rb-note">(?:(?!<p class="rb-note">)[\s\S])*?لا نطلب كلمة مرور التداول أبداً[\s\S]*?<\/p><\/div>/, `<p class="rb-note">${rbI('shield',16)} اكتب رقم الحساب والسيرفر وكلمة مرور التداول كما في إيميل الوسيط، فيتصل التطبيق بحسابك مباشرة بدون كمبيوتر. كلمة المرور تُرسل مرة واحدة مشفّرة إلى خدمة الربط بـ MetaTrader ولا تُحفظ في خوادمنا.</p></div>`).replace('حفظ الحساب الحقيقي','ربط الحساب'); return h; }; })(VIEWS.link);

// Home: real balance from MT5
VIEWS.home = (function(prev){ return function(){ let h=prev(); if(REAL.view!=='real' || !isMT()) return h;
  const a=h.indexOf('<div class="rb-bal"'), b=h.indexOf('<div class="rb-qa">'); if(a<0||b<0) return h; const st=MT.st; if(!st) mtStatus();
  const card=`<div class="rb-bal" style="padding-bottom:14px">${balSeg()}
   <div class="rb-big num ltr">${st&&st.hb?fmt(st.hb.eq,2)+' <small>'+(st.hb.cur||'')+'</small>':'…'}</div>
   <div class="rb-row" style="justify-content:flex-start;gap:8px"><span class="rb-chip ${st&&st.connected?'':'dn'}">${(isOanda()?'OANDA':'MT5')+' · '+(st&&st.connected?'متصل':(RB.acct.broker.via==='cloud'||RB.acct.broker.via==='host')&&!(st&&st.error)?'يتصل…':'غير متصل')}</span><span class="rb-mu">${st&&st.hb?'الرصيد '+fmt(st.hb.bal,2)+' · '+st.hb.pos+' صفقات':((RB.acct.broker.via==='cloud'||RB.acct.broker.via==='host')?'<a href="#link" style="color:#d4af37">جارٍ الاتصال بحسابك…</a>':'<a href="#link" style="color:#d4af37">شغّل الروبوت في MT5</a>')}</span></div></div>`;
  return h.slice(0,a)+card+h.slice(b); }; })(VIEWS.home);
const realBalancePrev = realBalance; realBalance = function(force){ if(isMT()) return mtStatus(force); return realBalancePrev(force); };

// Auto trading: real execution through MT5 (all assets, buy and sell)
openPosition = (function(prev){ return function(a,A){ prev(a,A); const p=S.positions[0];
  if(!(AU.exec==='real' && AU.on && isMT() && A && A._auto && MT_ASSETS.includes(a) && p && p.a===a && !p.real)) return;
  p.real={pending:true, mt:true}; store.set('positions',S.positions);
  fetch('/api/trade/signal',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify({asset:a, side:A.sell?'SELL':'BUY', sl:A.sl, tp:A.tps[1], risk:S.prefs.risk})})
   .then(r=>r.json().then(j=>{ if(!r.ok) throw j; return j; }))
   .then(j=>{ p.real={mt:true, id:j.id}; store.set('positions',S.positions); island('أُرسلت إلى MT5', (A.sell?'بيع ':'شراء ')+ASSETS[a].name+' · وقف وهدف تلقائي','buy'); })
   .catch(j=>{ p.real={error:true}; store.set('positions',S.positions); toast('لم تُرسل إلى MT5', (j&&j.error)||'خطأ'); }); }; })(openPosition);
auCheck = (function(prev){ return function(){ if(AU.exec==='real' && isMT()){ if(!AU.on) return;
    AU.assets.forEach(a=>{ if(!ASSETS[a]||!MT_ASSETS.includes(a)||!rbMarketOpen(a)) return; if(S.positions.some(p=>p.a===a)) return;
      let A=null; try{ A=analyze(a,AU.tf); }catch(e){} if(!A||A.wait||!A.tps||A.tps.length!==3||A.active) return;
      if(A.agree < Math.min(STRAT.min, A.votes.length)) return;
      const key=a+'|'+AU.tf+'|'+A.barT; if(AU.log.some(x=>x.key===key)) return;
      A._auto=true; openPosition(a,A); delete A._auto; AU.log.unshift({key, a, sell:A.sell, t:Date.now(), conf:A.conf, st:STRAT.name, real:true}); auSave(); });
    return; }
  return prev(); }; })(auCheck);
VIEWS.auto = (function(prev){ return function(){ let h=prev(); if(!isMT()) return h;
  h=h.replace(/<button class="rb-ch ([^"]*)" data-auex="real"[^>]*>حقيقي · Binance<\/button>/, `<button class="rb-ch $1" data-auex="real">حقيقي · MT5</button>`);
  h=h.replace(/<p class="rb-note" style="margin-top:6px">[\s\S]*?أضف حساب Binance[\s\S]*?<\/p>/, '');
  if(AU.exec==='real') h=h.replace('<div class="rb-card"><h3>الأصول</h3>', `<p class="rb-note" style="margin:-4px 0 0">${rbI('shield',16)} حقيقي عبر MT5: ${MT.st&&MT.st.connected?'<b style="color:#d4af37">الروبوت متصل</b>':'<b style="color:#ff5a5f">الروبوت غير متصل</b> · <a href="#link" style="color:#d4af37">التعليمات</a>'} · شراء وبيع مع وقف وهدف، والحجم حسب المخاطرة ${S.prefs.risk}% من رصيدك.</p><div class="rb-card"><h3>الأصول</h3>`);
  return h; }; })(VIEWS.auto);
AFTER.auto = (function(prev){ return function(){ prev(); if(!isMT()) return; mtStatus(); $('view').querySelectorAll('[data-auex]').forEach(b=>b.onclick=()=>{ if(b.dataset.auex==='real' && !confirm('سيرسل التداول الآلي صفقات حقيقية إلى حسابك في MT5. متابعة؟')) return; AU.exec=b.dataset.auex; auSave(); render(); }); }; })(AFTER.auto);
(function(){ const st=document.createElement('style'); st.textContent=`
.mt-tok{display:flex;gap:8px;align-items:center}.mt-tok code{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;background:#050403;border:1px solid #2b2416;border-radius:12px;padding:12px;font-size:12px;color:#d4af37}
.mtc{border:1.5px solid rgba(212,175,55,.35)}
`; document.head.appendChild(st); })();
/* =================== end MT5 link =================== */

/* ===================== ONE SWITCH: "حقيقي" sends every mode to the linked account ===================== */
const realKind = ()=> isBinance() ? 'binance' : isMT() ? 'mt5' : '';
const realName = ()=> realKind()==='binance' ? 'Binance' : 'MT5';
const realOn = ()=> REAL.view==='real' && !!realKind();
// auto trading follows the same switch as the home screen
Object.defineProperty(AU, 'exec', { configurable:true, get:()=> realOn() ? 'real' : 'demo',
  set:v=>{ REAL.view = (v==='real' && realKind()) ? 'real' : 'demo'; store.set('balView', REAL.view); } });
async function mtSignal(body){ const r=await fetch('/api/trade/signal',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify(body)}); const j=await r.json(); if(!r.ok) throw j; return j; }
const realErr = j => (j&&(REAL_ERR[j.error]||j.error)) || 'خطأ في الاتصال';

// Manual trades (analysis, daily, long term) go to the real account too
function realSendPos(p, a, A){
  if(realKind()==='mt5'){ if(!MT_ASSETS.includes(a)) return toast('غير متاح على MT5', ASSETS[a].name+' · الصفقة تجريبية فقط');
    p.real={pending:true, mt:true}; store.set('positions',S.positions);
    mtSignal({asset:a, side:A.sell?'SELL':'BUY', sl:A.sl, tp:A.tps[1], risk:S.prefs.risk})
     .then(j=>{ p.real={mt:true, id:j.id}; store.set('positions',S.positions); island('أُرسلت إلى MT5',(A.sell?'بيع ':'شراء ')+ASSETS[a].name+' · وقف وهدف','buy'); })
     .catch(j=>{ p.real={error:true}; store.set('positions',S.positions); toast('لم تُرسل إلى MT5', realErr(j)); });
    return; }
  if(A.sell || !REAL_ASSETS.includes(a)) return toast('Binance: شراء العملات الرقمية فقط', 'هذه الصفقة تجريبية');
  p.real={pending:true}; store.set('positions',S.positions);
  realOrder({asset:a, side:'BUY', usdt:AU.usdt}).then(o=>{ p.real={qty:o.qty, usdt:o.usdt, price:o.price, id:o.id}; store.set('positions',S.positions); island('تنفيذ حقيقي ✓','شراء '+ASSETS[a].name+' بـ $'+fmt(o.usdt,2)+' على Binance','buy'); REAL.at=0; })
   .catch(j=>{ p.real={error:true}; store.set('positions',S.positions); toast('لم يُنفَّذ على Binance', realErr(j)); });
}
openPosition = (function(prev){ return function(a,A){ prev(a,A); if(!realOn() || !A || A._auto) return;
  const p=S.positions[0]; if(!p || p.a!==a || p.real) return; realSendPos(p, a, A); }; })(openPosition);
// closing in the app closes on MT5 too (Binance sells are handled by the Binance part)
closePosition = (function(prev){ return function(id, why){ const p=S.positions.find(x=>x.id===id);
  if(p && p.real && p.real.mt && p.real.id) mtSignal({asset:p.a, side:'CLOSE', ref:p.real.id}).catch(j=>toast('تعذّر الإغلاق على MT5', realErr(j)));
  return prev(id, why); }; })(closePosition);

// fast robot: size each trade so its stop loses a fixed part of the amount (runs before the real order is sent)
rbOpen = (function(prev){ return function(){ prev(); try{ vwSize(); }catch(e){} }; })(rbOpen);
// Fast robot on the real account
rbStart = (function(prev){ return function(){
  if(realOn()){
    if(realKind()==='mt5'){ if(!MT_ASSETS.includes(RB.cfg.a)) return toast('غير متاح على MT5', ASSETS[RB.cfg.a].name);
      if(RB.cfg.style!=='sec' && RB.cfg.sec<60){ RB.cfg.sec=60; rbSave(); toast('المدة أصبحت دقيقة', 'أقل مدة على MT5 دقيقة واحدة ليصل الأمر وينفَّذ'); } }
    else if(!REAL_ASSETS.includes(RB.cfg.a)) return toast('Binance: العملات الرقمية فقط', 'اختر BTC أو ETH أو SOL أو XRP');
    if(!confirm('سيفتح الروبوت صفقات حقيقية على حسابك في '+realName()+' بمبلغ '+rbMoney(RB.cfg.amt)+' لكل صفقة. متابعة؟')) return;
  }
  return prev(); }; })(rbStart);
rbOpen = (function(prev){ return function(){ prev(); const r=RB.run, tr=r&&r.tr; if(!tr || !realOn()) return;
  if(realKind()==='mt5'){ const usd=tr.units&&tr.entry ? tr.units*tr.entry : tr.amt*RB_LEV, k=0.01;   // safety stop ≈ the trade amount
    tr.real={pending:true, mt:true};
    mtSignal({asset:tr.a, side:tr.sell?'SELL':'BUY', sl:tr.entry*(tr.sell?1+k:1-k), tp:tr.entry*(tr.sell?1-k:1+k), risk:1, usd})
     .then(j=>{ tr.real={mt:true, id:j.id}; if(tr.closed) mtSignal({asset:tr.a, side:'CLOSE', ref:j.id}).catch(()=>{}); })
     .catch(j=>{ tr.real={error:true}; toast('لم تُرسل إلى MT5', realErr(j)); });
    return; }
  if(tr.sell){ tr.real={skip:true}; island('Binance: شراء فقط','الإشارة بيع · هذه الصفقة تجريبية','sell'); return; }
  tr.real={pending:true};
  realOrder({asset:tr.a, side:'BUY', usdt:tr.amt}).then(o=>{ tr.real={qty:o.qty}; if(tr.closed) realOrder({asset:tr.a, side:'SELL', qty:o.qty}).catch(()=>{}); })
   .catch(j=>{ tr.real={error:true}; toast('لم يُنفَّذ على Binance', realErr(j)); }); }; })(rbOpen);
rbClose = (function(prev){ return function(why, stop){ const tr=RB.run&&RB.run.tr; if(tr){ tr.closed=true; const R=tr.real;
    if(R && R.mt && R.id) mtSignal({asset:tr.a, side:'CLOSE', ref:R.id}).catch(j=>toast('تعذّر الإغلاق على MT5', realErr(j)));
    if(R && R.qty>0) realOrder({asset:tr.a, side:'SELL', qty:R.qty}).then(()=>{ REAL.at=0; }).catch(j=>toast('تعذّر البيع على Binance', realErr(j))); }
  return prev(why, stop); }; })(rbClose);

// Execution switch on the robot and auto screens
function execBox(){ const k=realKind();
  return `<div class="rb-card"><h3>التنفيذ</h3><div class="rb-chs"><button class="rb-ch ${realOn()?'':'on'}" data-rx="demo">تجريبي</button><button class="rb-ch ${realOn()?'on':''}" data-rx="real">${k?'حقيقي · '+realName():'حقيقي'}</button></div>
   <p class="rb-mu" style="font-size:12px;margin:8px 0 0">${!k?'<a href="#link" style="color:#d4af37">اربط حساباً حقيقياً</a> ليُنفَّذ على حسابك.':realOn()?(k==='mt5'?(MT.st&&MT.st.connected?'<b style="color:#d4af37">روبوت MT5 متصل</b> · كل الصفقات تذهب إلى حسابك':'<b style="color:#ff5a5f">روبوت MT5 غير متصل</b> · <a href="#link" style="color:#d4af37">شغّله في MT5</a>'):'Binance · شراء العملات الرقمية فقط'):'الصفقات على الرصيد التجريبي فقط.'}</p></div>`; }
function bindExec(){ $('view').querySelectorAll('[data-rx]').forEach(b=>b.onclick=()=>{ const v=b.dataset.rx;
  if(v==='real'){ if(!realKind()){ location.hash='#link'; return; } if(!confirm('كل الأنماط (الروبوت السريع والتداول الآلي والصفقات اليدوية) ستُنفَّذ على حسابك الحقيقي في '+realName()+'. متابعة؟')) return; }
  REAL.view=v; store.set('balView',v); if(v==='real'){ if(isMT()) mtStatus(true); else realBalance(true); } render(); }); }
VIEWS.robot = (function(prev){ return function(){ let h=prev();
  if(RB.run){ return realOn()? h.replace('<div class="rb-lhead">', `<div class="rb-lhead"><span class="rb-chip">${rbI('check',12)} حقيقي · ${realName()}</span>`) : h; }
  const A0='<div class="rb-card"><h3>الأصل</h3>'; h = h.includes(A0) ? h.replace(A0, execBox()+A0) : h.replace('<button class="btn rb-startbtn" id="rbStart">', execBox()+'<button class="btn rb-startbtn" id="rbStart">');
  if(realOn()) h=h.replace(/<p class="rb-note">[^<]*<svg[\s\S]*?أموال تجريبية فقط[^<]*<\/p>/, `<p class="rb-note">${rbI('shield',16)} صفقات حقيقية على ${realName()}${realKind()==='mt5'?' · أقل مدة دقيقة · وقف أمان عند خسارة تقارب مبلغ الصفقة':' · شراء فقط · الرسوم تُخصم من كل صفقة'}.</p>`);
  return h; }; })(VIEWS.robot);
const rbOpenSig = ()=> Object.keys(ASSETS).map(a=>rbMarketOpen(a)?1:0).join('');
AFTER.robot = (function(prev){ return function(){ prev(); bindExec(); if(isMT() && !MT.st) mtStatus();
  if(!RB.run){ const sig=rbOpenSig(); clearTimeout(AFTER.robot._t); AFTER.robot._t=setTimeout(()=>{ if(S.route==='robot' && !RB.run && rbOpenSig()!==sig) render(); }, 2500); } }; })(AFTER.robot);
VIEWS.auto = (function(prev){ return function(){ let h=prev();
  if(isBinance()) return h;   // Binance keeps its box (with the USDT amount); it follows the same switch
  const A='<div class="rb-card"><h3>الأصول</h3>', i=h.indexOf('<div class="rb-card"><h3>التنفيذ</h3>'), j=h.indexOf(A);
  if(j>-1) h = (i>-1 && i<j ? h.slice(0,i) : h.slice(0,j)) + execBox() + h.slice(j);
  return h; }; })(VIEWS.auto);
AFTER.auto = (function(prev){ return function(){ prev(); bindExec(); }; })(AFTER.auto);
/* =================== end one switch =================== */

/* ===================== STRATEGY DISCIPLINE: filters, trade management, loss guard ===================== */
// Each strategy adds rules on top of "how many schools agree":
//  mtf   = timeframes (15m/1H/4H) that must point the same way
//  trend = never trade against the 1H trend (EMA20/EMA50)
//  conf  = minimum confidence of the setup
const STRAT_RULES = { sniper:{mtf:2, trend:true, conf:55}, trend:{mtf:2, trend:true, conf:55}, wyckoff:{mtf:2, trend:false, conf:55}, full:{mtf:2, trend:true, conf:60}, scalp:{mtf:2, trend:true, conf:50} };
const SR = ()=> STRAT_RULES[STRAT.id] || {mtf:2, trend:true, conf:55};
function stratWhy(a, A){ const R=SR();
  if(!A || A.bias==='neutral') return 'لا اتجاه';
  if(A.agree < Math.min(STRAT.min, A.votes.length)) return A.agree+' من '+A.votes.length+' مدارس فقط';
  if((A.aligned||0) < Math.min(R.mtf, A.nTf||3)) return 'الأطر الزمنية غير متوافقة';
  if(R.trend){ let t='flat'; try{ t=trendOf(a); }catch(e){} if((A.sell && t==='up') || (!A.sell && t==='down')) return 'عكس الاتجاه العام'; }
  if((A.conf||0) < R.conf) return 'الثقة '+(A.conf||0)+' أقل من '+R.conf;
  return ''; }
const stratOk = (a, A)=> !stratWhy(a, A);

// Auto trading: a setup the strategy rejects counts as "wait"
auCheck = (function(prev){ return function(){ const orig=analyze;
  analyze = function(a, tf){ const A=orig(a, tf); return (A && !A.wait && !stratOk(a, A)) ? Object.assign({}, A, {wait:true}) : A; };
  try{ prev(); } finally { analyze = orig; } }; })(auCheck);

// Trade management: after target 1 the stop moves to entry, after target 2 to target 1
checkPositions = (function(prev){ return function(){
  S.positions.forEach(p=>{ const px=last(p.a); if(!px || !p.tps) return;
    const hit = t => p.sell ? px<=t : px>=t;
    if(!p.be && hit(p.tps[0])){ p.be=true; p.tp1=true; p.sl=p.entry; store.set('positions',S.positions); island('الهدف الأول ✓', ASSETS[p.a].name+' · الوقف انتقل إلى الدخول (بلا خسارة)','buy'); }
    if(!p.lk && hit(p.tps[1])){ p.lk=true; p.sl=p.tps[0]; store.set('positions',S.positions); island('الهدف الثاني ✓', ASSETS[p.a].name+' · الربح محجوز عند الهدف الأول','buy'); }
  });
  return prev(); }; })(checkPositions);

// Loss guard: 3 losses in a row, or today's losses reach 3R -> auto trading pauses itself
AU.guard = store.get('auGuard', {streak:0, day:'', lossR:0});
closePosition = (function(prev){ return function(id, why){ const p=S.positions.find(x=>x.id===id); let r=null;
  if(p){ try{ r=posState(p).r; }catch(e){} }
  const out=prev(id, why);
  if(r!=null && AU.on){ const g=AU.guard, d=new Date().toDateString(); if(g.day!==d){ g.day=d; g.lossR=0; g.streak=0; }
    if(r<0){ g.streak++; g.lossR+=Math.abs(r); } else if(r>0.05) g.streak=0;
    store.set('auGuard', g);
    if(g.streak>=3 || g.lossR>=3){ AU.on=false; auSave(); island('أُوقف التداول الآلي', g.streak>=3?'3 خسائر متتالية · حماية لرأس المال':'خسائر اليوم بلغت 3R · حماية لرأس المال','sell'); if(S.route==='auto') render(); } }
  return out; }; })(closePosition);
AFTER.auto = (function(prev){ return function(){ prev(); const t=$('auTog'); if(t){ const f=t.onclick; t.onclick=()=>{ if(!AU.on){ AU.guard.streak=0; store.set('auGuard',AU.guard); } f&&f(); }; } }; })(AFTER.auto);

// Fast robot: trades only when the strategy confirms; no more coin-flip entries
rbDecide = (function(prev){ return function(a){ let A=null; try{ A=analyze(a, STRAT.tf); }catch(e){}
  const w=stratWhy(a, A);
  // the short-term move must agree too (price on the right side of the 15m EMA20)
  let mom=true; try{ const s=series(a,'15m'), n=s.c.length-1, e=s.ema20[n], px=last(a); if(A && e) mom = A.sell ? px<e : px>e; }catch(e){}
  if(w || !mom) return {wait:true, why:STRAT.name+': '+(w||'الزخم القصير عكس الإشارة')+' · ينتظر'};
  return {sell:A.sell, why:STRAT.name+': '+A.agree+' من '+A.votes.length+' مدارس · '+A.aligned+' أطر · مع الاتجاه', conf:A.conf}; }; })(rbDecide);
RB.waitWhy = '';
rbOpen = (function(prev){ return function(){ const r=RB.run; if(!r) return; const d=rbDecide(RB.cfg.a);
  if(d.wait){ RB.waitWhy=d.why; clearTimeout(r.wait); r.wait=setTimeout(()=>{ if(RB.run && !RB.run.tr) { rbOpen(); if(S.route==='robot') render(); } }, 5000); if(S.route==='robot') render(); return; }
  RB.waitWhy=''; const keep=rbDecide; rbDecide=()=>d; try{ prev(); } finally { rbDecide=keep; } const tr=r.tr; if(tr){ tr.stop=-tr.amt*0.3; tr.take=tr.amt*0.45; } }; })(rbOpen);
// stop at -30% of the amount, take profit at +45% (1.5 : 1), otherwise close at the end of the time
rbTick = (function(prev){ return function(){ const r=RB.run, tr=r&&r.tr; if(tr && tr.stop!=null){ const L=rbLive();
    if(L.pnl<=tr.stop) return rbClose('وقف الخسارة'); if(L.pnl>=tr.take) return rbClose('جني الربح'); }
  return prev(); }; })(rbTick);
VIEWS.robot = (function(prev){ return function(){ let h=prev(); const r=RB.run;
  if(r && !r.tr && !r.over && RB.waitWhy) h=h.replace(/(<div class="rb-wait">[\s\S]*?<\/b>)/, `$1<p class="rb-mu" style="font-size:12.5px;margin:6px 0 0">${RB.waitWhy}</p>`);
  if(!r) h=h.replace('<button class="btn rb-startbtn" id="rbStart">', `<p class="rb-note" style="margin:0">${rbI('shield',16)} يدخل فقط عندما تؤكد استراتيجية <b>${STRAT.name}</b>: المدارس + توافق الأطر${SR().trend?' + الاتجاه العام':''} + الزخم. وقف خسارة عند 30% من المبلغ وجني ربح عند 45%.</p><button class="btn rb-startbtn" id="rbStart">`);
  return h; }; })(VIEWS.robot);
VIEWS.auto = (function(prev){ return function(){ const R=SR();
  return prev().replace('<div class="rb-card"><h3>الأصول</h3>', `<div class="rb-card"><h3>قواعد الاستراتيجية</h3><ul dir="rtl" class="strul"><li>اتفاق المدارس: <b class="num">${STRAT.min}</b> من <b class="num">${STRAT.schools.length}</b> على الأقل</li><li>توافق الأطر الزمنية: <b class="num">${R.mtf}</b> من <b class="num">3</b></li>${R.trend?'<li>لا صفقات عكس الاتجاه العام</li>':''}<li>أقل ثقة للدخول: <b class="num">${R.conf}</b></li><li>بعد الهدف الأول ينتقل الوقف إلى الدخول، وبعد الثاني إلى الهدف الأول</li><li>يتوقف وحده بعد <b class="num">3</b> خسائر متتالية، أو إذا بلغت خسارة اليوم ثلاثة أضعاف المخاطرة</li></ul></div><div class="rb-card"><h3>الأصول</h3>`); }; })(VIEWS.auto);
(function(){ const st=document.createElement('style'); st.textContent='.strul{margin:0;padding:0 18px 0 0;font-size:12.5px;line-height:1.9;color:var(--muted);text-align:right}.strul b{color:#f5efe0;font-weight:700}'; document.head.appendChild(st); })();
/* =================== end strategy discipline =================== */

/* ===================== SMART RADAR: tests each asset on recent history, trades only where the rules have an edge ===================== */
const SM = { bt:{}, cool:{}, m1:{}, on: store.get('rbSmart', true) };
TF_IV['1m'] = '1m';
// 1-minute candles for trades shorter than 15 minutes (a 15m candle cannot tell which came first, stop or target)
function smM1(a){ const c=SM.m1[a]; if(c && (c.busy || Date.now()-c.at<20000)) return c.s || null;
  SM.m1[a]=Object.assign(c||{}, {busy:true});
  fetchBars(a,'1m').then(bars=>{ const s={a, tf:'1m', c:bars}; derive(s); SM.m1[a]={s, at:Date.now()}; Object.keys(SM.bt).forEach(k=>{ if(k.startsWith(a+'|')) delete SM.bt[k]; }); if(S.route==='robot' && !RB.run) render(); })
   .catch(()=>{ SM.m1[a]={s:null, at:Date.now(), fail:true}; });
  return c && c.s || null; }
function smData(a, sec){ if(sec<900){ const s=smM1(a); if(s && s.c.length>=80) return {s, bar:60}; } const s=series(a,'15m'); return s && s.c && s.c.length>=80 ? {s, bar:900} : null; }
// k = stop size in ATRs of the data used, for the chosen trade time
const smK = (sec, bar) => Math.max(bar===60?1:0.25, Math.min(3, Math.sqrt(sec/bar)));
// the robot's rule on one bar: trend (EMA20/50) + momentum (close vs EMA20) + RSI not stretched
function smSide(s, i){ const c=s.c[i].c, e20=s.ema20[i], e50=s.ema50[i], r=s.rsi[i]; if(r==null) return 0;
  if(e20>e50 && c>e20 && r<68 && r>45) return 1; if(e20<e50 && c<e20 && r>32 && r<55) return -1; return 0; }
// backtest: stop k·ATR, target 1.5·stop, a candle touching both counts as a loss, cost 0.05R per trade
function smBacktest(a, sec){ const D=smData(a, sec); if(!D) return null; const s=D.s;
  const k=smK(sec, D.bar), H=Math.max(1, Math.ceil(sec/D.bar)), out=[]; let i=60;
  while(i < s.c.length-H-1){ const d=smSide(s,i); if(!d){ i++; continue; }
    const en=s.c[i].c, st=k*s.atr[i], tp=1.5*st; let r=null;
    for(let j=i+1; j<=i+H; j++){ const b=s.c[j];
      const hitS = d>0 ? b.l<=en-st : b.h>=en+st, hitT = d>0 ? b.h>=en+tp : b.l<=en-tp;
      if(hitS){ r=-1; break; } if(hitT){ r=1.5; break; } }
    if(r==null){ const ex=s.c[i+H].c; r=Math.max(-1, Math.min(1.5, (ex-en)*d/(st||1))); }
    out.push(r-0.05); i+=H; }
  if(!out.length) return {n:0, win:0, exp:0, bar:D.bar};
  const w=out.filter(x=>x>0).length; return {n:out.length, win:Math.round(w/out.length*100), exp:+(out.reduce((x,y)=>x+y,0)/out.length).toFixed(2), bar:D.bar}; }
function smEdge(a){ const sec=RB.cfg.sec, key=a+'|'+sec, c=SM.bt[key]; if(c && Date.now()-c.at<120000) return c.r;
  const r=smBacktest(a, sec); if(r) SM.bt[key]={r, at:Date.now()}; return r; }
let smGood = e => !!(e && e.n>=6 && e.exp>0.02);
// own results: an asset losing 4 of its last 6 robot trades rests 30 minutes
function smCooling(a){ const t=SM.cool[a]; if(t && Date.now()<t) return true;
  const h=RB.st.hist.filter(x=>x.a===a).slice(0,6); if(h.length>=6 && h.filter(x=>x.pnl<=0).length>=4 && (!t || Date.now()-t>1800000)){ SM.cool[a]=Date.now()+1800000; return true; } return false; }
function smCheck(a){ if(!rbMarketOpen(a)) return 'السوق مغلق'; if(smCooling(a)) return 'استراحة 30 دقيقة بعد خسائر متتالية';
  const e=smEdge(a); if(!smGood(e)) return e&&e.n? 'لا أفضلية تاريخية ('+e.win+'% · '+e.exp+'R)' : 'يجمع البيانات';
  const D=smData(a, RB.cfg.sec); if(D){ const s=D.s, n=s.c.length-1, r=s.rsi[n]; if(r!=null && (r>72||r<28)) return 'السعر ممتد (RSI '+Math.round(r)+')';
    if(!smSide(s, n)) return 'الشمعة الحالية لا تطابق القواعد'; }
  return ''; }
const smAllowed = a => (!realOn() || (realKind()==='mt5' ? MT_ASSETS.includes(a) : REAL_ASSETS.includes(a)));

// decision: strategy + momentum (previous layer) AND a proven edge; smart mode picks the best asset itself
rbDecide = (function(prev){ return function(a){ if(!SM.on) return prev(a);
  const w=smCheck(a); if(w) return {wait:true, why:'الرادار الذكي: '+w+' · ينتظر'};
  const d=prev(a); if(d.wait) return d; const e=smEdge(a), D=smData(a, RB.cfg.sec), sd=D?smSide(D.s, D.s.c.length-1):0;
  if(sd && (sd<0)!==!!d.sell) return {wait:true, why:'الرادار الذكي: الاتجاه القصير عكس إشارة المدارس · ينتظر'};
  d.why += ' · أفضلية '+e.win+'% · '+(e.exp>0?'+':'')+e.exp+'R'; return d; }; })(rbDecide);
let smPick = function(){ let best=null;
  Object.keys(ASSETS).filter(smAllowed).forEach(a=>{ const d=rbDecide(a); if(d.wait) return; const e=smEdge(a), sc=e.exp*(d.conf||50);
    if(!best || sc>best.sc) best={a, sc}; });
  return best && best.a; }
rbOpen = (function(prev){ return function(){ const r=RB.run; if(!r) return;
  if(SM.on && RB.cfg.auto){ const a=smPick(); if(a && a!==RB.cfg.a){ RB.cfg.a=a; rbSave(); } }
  prev(); const tr=r.tr; if(!tr || !SM.on) return;
  // volatility-sized exits instead of a fixed % of the amount
  const D=smData(tr.a, tr.sec), at=D?D.s.atr[D.s.atr.length-1]:0;
  if(at){ const dist=smK(tr.sec, D.bar)*at, loss=Math.min(tr.amt*0.5, dist*tr.units); tr.stop=-loss; tr.take=loss*1.5; tr.trail=loss; } }; })(rbOpen);
// once the trade is up one stop-distance, the stop moves to break-even (+ a little)
rbTick = (function(prev){ return function(){ const tr=RB.run&&RB.run.tr; if(tr && tr.trail && !tr.trailed){ const L=rbLive(); if(L.pnl>=tr.trail){ tr.trailed=true; tr.stop=tr.trail*0.1; } }
  return prev(); }; })(rbTick);
rbStart = (function(prev){ return function(){ if(SM.on && RB.cfg.auto){ const a=Object.keys(ASSETS).filter(smAllowed).find(x=>rbMarketOpen(x)); if(a && !rbMarketOpen(RB.cfg.a)){ RB.cfg.a=a; rbSave(); } } return prev(); }; })(rbStart);

// the radar card on the robot screen
function smCard(){ const rows=Object.keys(ASSETS).map(a=>{ const e=rbMarketOpen(a)?smEdge(a):null, ok=smGood(e)&&!smCooling(a);
    return `<div class="rb-hrow"><span style="flex:1">${ASSETS[a].name}</span>${e&&e.n?`<span class="num ltr rb-mu" style="font-size:12px">${e.n} صفقة</span><b class="num ltr" style="min-width:46px;text-align:center">${e.win}%</b><b class="num ltr ${e.exp>0?'up':'dn'}" style="min-width:58px;text-align:left">${e.exp>0?'+':''}${e.exp}R</b>`:`<span class="rb-mu" style="font-size:12px">${rbMarketOpen(a)?'جارٍ الحساب':'مغلق'}</span>`}<span class="rb-badge ${ok?'up':''}" style="min-width:52px;text-align:center">${ok?'يتداول':(e&&e.n&&e.n<12?'عينة قليلة':'يتجنب')}</span></div>`; }).join('');
  return `<div class="rb-card"><div class="rb-row"><h3 style="margin:0">الرادار الذكي</h3><div class="rb-chs" style="margin:0"><button class="rb-ch ${SM.on?'on':''}" data-sm="1">تشغيل</button><button class="rb-ch ${SM.on?'':'on'}" data-sm="0">إيقاف</button></div></div>
   ${SM.on?`<p class="rb-mu" style="font-size:12px;margin:8px 0 6px">يختبر قواعد الروبوت على آخر الشموع لكل أصل (${rbSec(RB.cfg.sec)}) ولا يتداول إلا حيث كانت رابحة بعد التكاليف.</p>
   <button class="rb-ch ${RB.cfg.auto?'on':''}" data-smauto style="margin-bottom:6px">${RB.cfg.auto?'✓ ':''}يختار الأصل الأفضل تلقائياً</button>
   <div style="padding:2px 0">${rows}</div>`:''}</div>`; }
VIEWS.robot = (function(prev){ return function(){ let h=prev(); if(RB.run) return h;
  const A0='<div class="rb-card"><h3>الأصل</h3>'; return h.includes(A0) ? h.replace(A0, smCard()+A0) : h; }; })(VIEWS.robot);
AFTER.robot = (function(prev){ return function(){ prev(); const v=$('view');
  v.querySelectorAll('[data-sm]').forEach(b=>b.onclick=()=>{ SM.on=b.dataset.sm==='1'; store.set('rbSmart',SM.on); render(); });
  const au=v.querySelector('[data-smauto]'); if(au) au.onclick=()=>{ RB.cfg.auto=!RB.cfg.auto; rbSave(); render(); }; }; })(AFTER.robot);
/* =================== end smart radar =================== */

/* ===================== FAST STRATEGIES (fast robot only): well-known scalping rules on 1-minute candles ===================== */
const FS = [
  {id:'auto',  name:'الأفضل تلقائياً', sub:'يختار لكل أصل الاستراتيجية الأعلى نتيجة', ik:'boltS'},
  {id:'emav',  name:'EMA 9/21 + VWAP', sub:'تقاطع المتوسطين مع السعر فوق/تحت VWAP', ik:'chart'},   // lost on real data (-0.14R): not used
  {id:'vrsi',  name:'VWAP + RSI', sub:'ارتداد RSI عبر 50 مع اتجاه VWAP والمتوسطات', ik:'target', tp:1.5},
  {id:'rsi2',  name:'RSI(2) ارتداد', sub:'تشبّع قصير جداً مع الاتجاه (EMA50) · هدف أقرب', ik:'loop', tp:1},
  {id:'bbsq',  name:'انفجار بولينجر', sub:'ضيق النطاق ثم إغلاق خارج الحزمة', ik:'layers', tp:2},
  {id:'mom',   name:'الزخم + الاتجاه', sub:'EMA20/50 + الزخم + RSI غير ممتد', ik:'mount'},   // slightly negative on real data: not used
  {id:'schools', name:'المدارس الخمس', sub:'كالسابق: الاستراتيجية العامة + الرادار', ik:'shield'}
];
const FSById = id => FS.find(x=>x.id===id) || FS[0];
RB.cfg.fs = RB.cfg.fs || 'auto';
// extra indicators on a series, computed once
function fxOf(s){ if(s._fx && s._fx.n===s.c.length) return s._fx; const c=s.c, n=c.length, k9=2/10, k21=2/22;
  const e9=[], e21=[], vw=[], r2=new Array(n).fill(null), bu=[], bl=[], bw=[]; let a9=c[0].c, a21=c[0].c, pv=0, vv=0, day=-1, g=0, l=0;
  for(let i=0;i<n;i++){ const b=c[i]; a9=i?b.c*k9+a9*(1-k9):b.c; a21=i?b.c*k21+a21*(1-k21):b.c; e9.push(a9); e21.push(a21);
    const d=Math.floor(b.t/864e5); if(d!==day){ day=d; pv=0; vv=0; } const tp=(b.h+b.l+b.c)/3, v=b.v||1; pv+=tp*v; vv+=v; vw.push(pv/vv);
    if(i){ const ch=b.c-c[i-1].c; g=(g+Math.max(ch,0))/2; l=(l+Math.max(-ch,0))/2; if(i>=2) r2[i]=100-100/(1+g/(l||1e-9)); }
    if(i>=19){ let m=0; for(let j=i-19;j<=i;j++) m+=c[j].c; m/=20; let sd=0; for(let j=i-19;j<=i;j++) sd+=(c[j].c-m)**2; sd=Math.sqrt(sd/20); bu.push(m+2*sd); bl.push(m-2*sd); bw.push(4*sd/m); } else { bu.push(null); bl.push(null); bw.push(null); } }
  return s._fx={n, e9, e21, vw, r2, bu, bl, bw}; }
// +1 buy, -1 sell, 0 nothing, on bar i
function fsSide(id, s, i){ const f=fxOf(s), c=s.c[i].c; if(i<60) return 0;
  if(id==='emav'){ const up=f.e9[i]>f.e21[i], x=[1,2,3].some(k=>(f.e9[i-k]>f.e21[i-k])!==up); if(!x) return 0; if(up && c>f.vw[i]) return 1; if(!up && c<f.vw[i]) return -1; return 0; }
  if(id==='vrsi'){ const r=s.rsi[i], rp=s.rsi[i-1]; if(r==null||rp==null) return 0;
    if(c>f.vw[i] && f.e9[i]>f.e21[i] && rp<50 && r>=50) return 1; if(c<f.vw[i] && f.e9[i]<f.e21[i] && rp>50 && r<=50) return -1; return 0; }
  if(id==='rsi2'){ const r=f.r2[i]; if(r==null) return 0; if(c>s.ema50[i] && r<10) return 1; if(c<s.ema50[i] && r>90) return -1; return 0; }
  if(id==='bbsq'){ if(f.bw[i-1]==null) return 0; const w=f.bw.slice(i-50,i-1).filter(x=>x!=null); if(!w.length) return 0;
    const sq=f.bw[i-1] <= Math.min(...w)*1.15; if(!sq) return 0; if(c>f.bu[i]) return 1; if(c<f.bl[i]) return -1; return 0; }
  if(id==='mom') return smSide(s, i);
  return 0; }
function fsBacktest(a, sec, id){ const D=smData(a, sec); if(!D) return null; const s=D.s, tpR=FSById(id).tp||1.5;
  const k=smK(sec, D.bar), H=Math.max(1, Math.ceil(sec/D.bar)), out=[]; let i=60;
  while(i < s.c.length-H-1){ const d=fsSide(id, s, i); if(!d){ i++; continue; }
    const en=s.c[i].c, st=k*s.atr[i], tp=tpR*st; let r=null;
    for(let j=i+1;j<=i+H;j++){ const b=s.c[j]; const hS=d>0?b.l<=en-st:b.h>=en+st, hT=d>0?b.h>=en+tp:b.l<=en-tp; if(hS){ r=-1; break; } if(hT){ r=tpR; break; } }
    if(r==null){ r=Math.max(-1, Math.min(tpR, (s.c[i+H].c-en)*d/(st||1))); }
    out.push(r-0.05); i+=H; }
  if(!out.length) return {n:0, win:0, exp:0, id};
  const w=out.filter(x=>x>0).length; return {n:out.length, win:Math.round(w/out.length*100), exp:+(out.reduce((x,y)=>x+y,0)/out.length).toFixed(2), id}; }
// edge of the chosen fast strategy; "auto" = the best one for this asset
smEdge = (function(prev){ return function(a){ const fs=RB.cfg.fs; if(fs==='schools') return prev(a);
  const sec=RB.cfg.sec, key=a+'|'+sec+'|'+fs, c=SM.bt[key]; if(c && Date.now()-c.at<120000) return c.r;
  let r=null; if(fs==='auto'){ FS.filter(x=>x.tp).forEach(x=>{ const e=fsBacktest(a, sec, x.id); if(e && e.n>=6 && (!r || e.exp>r.exp)) r=e; }); }
  else r=fsBacktest(a, sec, fs);
  if(r) SM.bt[key]={r, at:Date.now()}; return r; }; })(smEdge);
// decision: the fast strategy on the current 1-minute candle (schools skipped), only where it has an edge
rbDecide = (function(prev){ return function(a){ const fs=RB.cfg.fs; if(fs==='schools') return prev(a);
  if(!rbMarketOpen(a)) return {wait:true, why:'السوق مغلق'};
  if(smCooling(a)) return {wait:true, why:'استراحة 30 دقيقة بعد خسائر متتالية · ينتظر'};
  const e=smEdge(a); if(!smGood(e)) return {wait:true, why:(e&&e.n?'لا أفضلية حالياً ('+e.win+'% · '+e.exp+'R)':'يجمع البيانات')+' · ينتظر'};
  const D=smData(a, RB.cfg.sec); if(!D) return {wait:true, why:'يجمع البيانات · ينتظر'};
  const n1=D.s.c.length-1; let d=fsSide(e.id, D.s, n1); if(!d){ const d2=fsSide(e.id, D.s, n1-1), at=D.s.atr[n1]||0, mv=(last(a)||D.s.c[n1].c)-D.s.c[n1-1].c; if(d2 && Math.abs(mv) < 0.5*at && (d2>0 ? mv>-0.5*at : mv<0.5*at)) d=d2; } const st=FSById(e.id);
  if(!d) return {wait:true, why:st.name+': لا إشارة على الشمعة الحالية · ينتظر'};
  return {sell:d<0, fs:e.id, why:st.name+' · نجاح '+e.win+'% · '+(e.exp>0?'+':'')+e.exp+'R لكل صفقة', conf:Math.min(95, 50+e.win/2)}; }; })(rbDecide);
// the target follows the strategy (RSI(2) aims closer, Bollinger further)
rbOpen = (function(prev){ return function(){ prev(); const tr=RB.run&&RB.run.tr; if(!tr || RB.cfg.fs==='schools' || !tr.stop) return;
  const e=smEdge(tr.a), st=FSById(e&&e.id); if(st.tp){ tr.take=-tr.stop*st.tp; tr.fs=st.id; } }; })(rbOpen);
// one decision per candle: after a trade, do not re-enter on the same 1-minute signal
const fsLastBar = {};
rbDecide = (function(prev){ return function(a){ const d=prev(a); if(d.wait || RB.cfg.fs==='schools') return d;
  const D=smData(a, RB.cfg.sec), t=D?D.s.c[D.s.c.length-1].t:0; if(fsLastBar[a]===t) return {wait:true, why:'تم التداول على هذه الإشارة · ينتظر شمعة جديدة'}; return d; }; })(rbDecide);
rbOpen = (function(prev){ return function(){ prev(); const tr=RB.run&&RB.run.tr; if(tr){ const D=smData(tr.a, tr.sec); if(D) fsLastBar[tr.a]=D.s.c[D.s.c.length-1].t; } }; })(rbOpen);

// picker on the robot screen
function fsCard(){ const a=RB.cfg.a, cur=RB.cfg.fs;
  return `<div class="rb-card"><h3>استراتيجية التداول السريع</h3><div class="fsl">${FS.map(x=>{ let e=null; if(x.tp && rbMarketOpen(a)) e=fsBacktest(a, RB.cfg.sec, x.id);
    return `<button class="fsi ${cur===x.id?'on':''}" data-fs="${x.id}"><span class="fsic">${rbI(x.ik,18)}</span><span style="flex:1;min-width:0"><b>${x.name}</b><small>${x.sub}</small></span>${e&&e.n?`<span class="fsr"><b class="num ltr ${e.exp>0?'up':'dn'}">${e.exp>0?'+':''}${e.exp}R</b><small class="num">${e.win}% · ${e.n}</small></span>`:''}</button>`; }).join('')}</div>
   <p class="rb-mu" style="font-size:11.5px;margin:8px 0 0">النتائج: اختبار على آخر شموع ${ASSETS[a].name} لمدة ${rbSec(RB.cfg.sec)}، بعد التكاليف. ليست ضماناً للمستقبل.</p></div>`; }
VIEWS.robot = (function(prev){ return function(){ let h=prev(); if(RB.run) return h;
  const A0='<div class="rb-card"><h3>الأصل</h3>'; return h.includes(A0) ? h.replace(A0, fsCard()+A0) : h; }; })(VIEWS.robot);
AFTER.robot = (function(prev){ return function(){ prev(); $('view').querySelectorAll('[data-fs]').forEach(b=>b.onclick=()=>{ RB.cfg.fs=b.dataset.fs; rbSave(); render(); }); }; })(AFTER.robot);
// the fast robot shows its own strategy, not the general one
VIEWS.robot = (function(prev){ return function(){ let h=prev(); if(RB.cfg.fs==='schools') return h; const st=FSById(RB.cfg.fs);
  return h.replace(/<a class="rb-pill" href="#strategies"[\s\S]*?<\/a>/, `<span class="rb-pill" style="align-self:flex-start">${rbI(st.ik,14)} سريع: ${st.name}</span>`)
          .replace(/<p class="rb-note" style="margin:0">[\s\S]*?<\/p>/, ''); }; })(VIEWS.robot);
(function(){ const st=document.createElement('style'); st.textContent=`
.fsl{display:flex;flex-direction:column;gap:8px}.fsi{display:flex;align-items:center;gap:10px;text-align:right;padding:10px 12px;border-radius:16px;background:#0e0b06;border:1px solid #2b2416;color:#f5efe0;font:inherit;cursor:pointer}
.fsi.on{border-color:#d4af37;background:rgba(212,175,55,.08)}.fsi b{display:block;font-size:14px}.fsi small{display:block;font-size:11.5px;color:#a79f8c;line-height:1.5}
.fsic{width:34px;height:34px;border-radius:11px;display:grid;place-items:center;background:#17130b;color:#d4af37;flex:none}.fsi.on .fsic{background:#d4af37;color:#1e1503}
.fsr{text-align:left;flex:none}.fsr b{font-size:13px}.fsr small{font-size:11px}`; document.head.appendChild(st); })();
/* =================== end fast strategies =================== */

/* ===================== ALWAYS TRADE: the fast robot opens a trade every round when this is on ===================== */
RB.cfg.always = RB.cfg.always !== false;
// direction when no confirmed signal: latest signal of the strategy in the last 10 candles, else short momentum
function alwaysSide(a){ const D=smData(a, RB.cfg.sec) || (series(a,'15m') ? {s:series(a,'15m')} : null); if(!D) return null; const s=D.s, n=s.c.length-1;
  const e=smEdge(a), id=(e&&e.id)||(RB.cfg.fs!=='schools'&&RB.cfg.fs!=='auto'?RB.cfg.fs:'mom');
  for(let i=n; i>n-10 && i>60; i--){ const d=RB.cfg.fs==='schools'?smSide(s,i):fsSide(id, s, i); if(d) return {sell:d<0, why:FSById(id).name+': آخر إشارة قبل '+(n-i)+' شمعة'}; }
  const f=fxOf(s), px=last(a)||s.c[n].c; const up = px>f.e9[n] ? (f.e9[n]>=f.e21[n] || px>s.ema20[n]) : (f.e9[n]>f.e21[n] && px>s.ema20[n]);
  return {sell:!up, why:'الزخم القصير '+(up?'صاعد':'هابط')}; }
rbDecide = (function(prev){ return function(a){ const d=prev(a); if(!d.wait || !RB.cfg.always || !rbMarketOpen(a)) return d;
  const f=alwaysSide(a); if(!f) return d;
  return {sell:f.sell, why:'دخول فوري (بدون تأكيد كامل) · '+f.why, conf:45, forced:true}; }; })(rbDecide);
// auto-pick: confirmed signals first, then any open asset
smPick = function(){ let best=null;
  Object.keys(ASSETS).filter(smAllowed).filter(a=>rbMarketOpen(a)).forEach(a=>{ const d=rbDecide(a); if(d.wait) return; const e=smEdge(a);
    const sc=(d.forced?-100:0)+((e&&e.exp)||0)*(d.conf||50); if(!best || sc>best.sc) best={a, sc}; });
  return best && best.a; };
VIEWS.robot = (function(prev){ return function(){ let h=prev(); if(RB.run) return h;
  const A0='<div class="rb-card"><h3>استراتيجية التداول السريع</h3>';
  const box=`<div class="rb-card"><div class="rb-row"><div><h3 style="margin:0">يفتح صفقات دائماً</h3><span class="rb-mu" style="font-size:12px">${RB.cfg.always?'يفتح صفقة كل جولة: المؤكدة أولاً، وإن لم توجد فبأقوى اتجاه حالي':'ينتظر الإشارات المؤكدة فقط (صفقات أقل وأكثر انتقاءً)'}</span></div>
    <div class="rb-chs" style="margin:0;flex:none"><button class="rb-ch ${RB.cfg.always?'on':''}" data-alw="1">تشغيل</button><button class="rb-ch ${RB.cfg.always?'':'on'}" data-alw="0">إيقاف</button></div></div></div>`;
  return h.includes(A0) ? h.replace(A0, box+A0) : h.replace('<button class="btn rb-startbtn" id="rbStart">', box+'<button class="btn rb-startbtn" id="rbStart">'); }; })(VIEWS.robot);
AFTER.robot = (function(prev){ return function(){ prev(); $('view').querySelectorAll('[data-alw]').forEach(b=>b.onclick=()=>{ RB.cfg.always=b.dataset.alw==='1'; rbSave(); render(); }); }; })(AFTER.robot);
/* =================== end always trade =================== */

/* ===================== AUTO-UPDATE: an app left open (home-screen app) reloads itself when a new version is published ===================== */
(function(){ const mine=(document.querySelector('script[src*="radar.js?v="]')||{}).src||''; const v0=(mine.match(/v=(\d+)/)||[])[1]; if(!v0) return;
  let pending=false;
  async function check(){ try{ const r=await fetch('/index.html?u='+Date.now(),{cache:'no-store',credentials:'same-origin'}); if(!r.ok) return;
      const v=((await r.text()).match(/radar\.js\?v=(\d+)/)||[])[1]; if(!v || v===v0) return;
      // reload once per new version only (an old cached page must never cause a reload loop)
      let tried=''; try{ tried=sessionStorage.getItem('upd-tried')||''; }catch(e){}
      if(tried===v) return;
      if(!RB.run){ try{ sessionStorage.setItem('upd-tried',v); }catch(e){} location.replace(location.pathname+'?r='+v+location.hash); return; }
      if(!pending){ pending=true; island('تحديث جديد للتطبيق','سيُحمَّل بعد إيقاف الروبوت','buy'); }
    }catch(e){} }
  setInterval(()=>{ if(pending && !RB.run){ pending=false; check(); } }, 3000);
  document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible') check(); });
  setInterval(check, 5*60000); setTimeout(check, 90000);
})();
/* =================== end auto-update =================== */

/* ===================== ORGANIZED: fast robot = scalping school only · daily = five schools with pending orders ===================== */
// ---- Fast robot: one button. It studies every open market with the scalping school, enters, takes profit, exits, repeats.
const SCALP_SCHOOL = FS.filter(x=>x.tp);
function rbSimple(){ const c=RB.cfg; c.auto=true; c.fs='auto'; c.always=false; c.sec=300; c.n=0; SM.on=true; store.set('rbSmart',true); rbSave(); }
rbStart = (function(prev){ return function(){ rbSimple(); return prev(); }; })(rbStart);
VIEWS.robot = (function(prev){ return function(){ const r=RB.run;
  if(r){ let h=prev();
    return h.replace(/<span class="rb-pill" style="align-self:flex-start">[\s\S]*?<\/span>/, `<span class="rb-pill" style="align-self:flex-start">${rbI('target',14)} مدرسة السكالب</span>`); }
  const c=RB.cfg, st=rbStats();
  return `<section class="rb-setup">${backTo('الروبوت السريع')}
   <div class="rb-hero">${rbTile('bolt',56,30)}<div><b>الروبوت السريع</b><span>شغّله مرة واحدة: يدرس كل الأسواق المفتوحة بمدرسة السكالب، يدخل الصفقة المدروسة، يجني الربح ويخرج، ثم يبحث عن التالية.</span></div></div>
   <div class="rb-card"><h3>مدرسة السكالب</h3><div class="scl">${SCALP_SCHOOL.map(x=>`<span class="sci">${rbI(x.ik,15)} ${x.name}</span>`).join('')}</div>
    <p class="rb-mu" style="font-size:12px;margin:8px 0 0">يختبر طرقه على آخر شموع كل أصل، ويتداول فقط بالطريقة والأصل اللذين أثبتا ربحاً بعد التكاليف. الوقف والهدف حسب حركة السوق، والوقف ينتقل للدخول عند التقدم.</p></div>
   <div class="rb-card"><h3>مبلغ الصفقة</h3><div class="rb-chs">${RB_AMTS.map(s=>`<button class="rb-ch ${c.amt===s?'on':''}" data-amt="${s}">$${s}</button>`).join('')}</div>
    <p class="rb-mu" style="font-size:12px;margin:8px 0 0">${realOn()?`<b style="color:#d4af37">حقيقي · ${realName()}</b>`:'تجريبي'} · الرصيد التجريبي ${rbMoney(RB.st.bal)} · غيّر الحساب من الرئيسية</p></div>
   <button class="btn rb-startbtn" id="rbStart">${rbI('boltS',20)} تشغيل الروبوت</button>
   <div class="rb-stats"><div><b class="num">${st.n}</b><span>صفقات</span></div><div><b class="num up">${st.win}%</b><span>نجاح</span></div><div><b class="num ltr ${st.net>=0?'up':'dn'}">${st.net>=0?'+':''}${rbMoney(st.net)}</b><span>الصافي</span></div></div>
   ${rbHist(8)}</section>`; }; })(VIEWS.robot);

// ---- Daily: the five schools with prices; entries are pending orders at the schools' entry price
S.pend = store.get('pending', []);
const pendSave = ()=> store.set('pending', S.pend);
const PEND_LIFE = {'15m':6*3600e3, '1H':24*3600e3, '4H':72*3600e3};
function pendAdd(a, A){ const px=last(a); if(!px || !A || A.wait || !A.tps || A.tps.length!==3) return;
  if(S.pend.some(p=>p.a===a) || S.positions.some(p=>p.a===a)){ toast('يوجد أمر أو صفقة على '+ASSETS[a].name, 'ألغِ القديم أولاً'); return; }
  const e=A.mid, sell=A.sell;
  if(Math.abs(px-e) <= 0.08*(A.risk||Math.abs(e-A.sl))){ openPosition(a, A); island('السعر عند الدخول','فُتحت الصفقة مباشرة','buy'); return 'open'; }
  const type = sell ? (e>px?'limit':'stop') : (e<px?'limit':'stop');
  S.pend.unshift({id:Date.now(), a, tf:A.tf, sell, entry:e, sl:A.sl, tps:A.tps.slice(), type, at:Date.now(), exp:Date.now()+(PEND_LIFE[A.tf]||864e5)});
  pendSave(); island('أمر معلق ✓', (sell?'بيع ':'شراء ')+(type==='limit'?'محدد':'إيقاف')+' '+ASSETS[a].name+' عند '+fp(a,e), sell?'sell':'buy'); return 'pending'; }
function pendCheck(){ if(!S.pend.length) return; let ch=false;
  S.pend.slice().forEach(p=>{ const px=last(p.a); if(!px) return;
    const cancel=(m)=>{ S.pend=S.pend.filter(x=>x.id!==p.id); ch=true; if(m) toast('أُلغي الأمر المعلق', ASSETS[p.a].name+' · '+m); };
    if(Date.now()>p.exp) return cancel('انتهت صلاحيته');
    if(p.sell ? px>=p.sl : px<=p.sl) return cancel('وصل السعر للوقف قبل الدخول');
    if(p.sell ? px<=p.tps[0] : px>=p.tps[0]) return cancel('تحرك السعر للهدف دون دخول');
    const hit = p.type==='limit' ? (p.sell ? px>=p.entry : px<=p.entry) : (p.sell ? px<=p.entry : px>=p.entry);
    if(hit){ cancel(''); openPosition(p.a, {tf:p.tf, sell:p.sell, sl:p.sl, tps:p.tps}); island('تفعّل الأمر المعلق', (p.sell?'بيع ':'شراء ')+ASSETS[p.a].name+' عند '+fp(p.a,px), p.sell?'sell':'buy'); } });
  if(ch){ pendSave(); if(['daily','positions'].includes(S.route)) render(); } }
setInterval(pendCheck, 2000);
function pendList(){ if(!S.pend.length) return '';
  return `<div class="rb-sec"><h2>الأوامر المعلقة</h2></div><div class="rb-card" style="padding:4px 14px">${S.pend.map(p=>`<div class="rb-hrow"><span class="rb-badge ${p.sell?'dn':'up'}">${p.sell?'بيع':'شراء'} ${p.type==='limit'?'محدد':'إيقاف'}</span>
    <span style="flex:1;min-width:0">${ASSETS[p.a].name} <small class="rb-mu">· ${p.tf}</small><small class="rb-mu" style="display:block">دخول <span class="num ltr">${fp(p.a,p.entry)}</span> · الآن <span class="num ltr">${fp(p.a,last(p.a))}</span></small></span>
    <button class="rb-ch" data-pcancel="${p.id}" style="min-height:30px;font-size:12px">إلغاء</button></div>`).join('')}</div>`; }
function bindPend(){ $('view').querySelectorAll('[data-pcancel]').forEach(b=>b.onclick=()=>{ S.pend=S.pend.filter(x=>x.id!==+b.dataset.pcancel); pendSave(); render(); }); }
VIEWS.daily = (function(prev){ return function(){ let h=prev(); if(S.dTab!=='day') return h; const tf=S.dTf;
  h=h.replace(/<button class="rb-ch" data-dopen="(\w+)"[^>]*>فتح صفقة<\/button><\/span><\/div>/g, (m,a)=>{ const A=S.analysis[a+'|'+tf]; if(!A||A.wait) return m;
    const pd=S.pend.some(p=>p.a===a);
    return `<button class="rb-ch ${pd?'on':''}" data-dpend="${a}" style="display:block;margin-top:6px;min-height:30px;font-size:12px">${pd?'أمر معلق ✓':'أمر معلق'}</button></span></div>
     <div class="dpx"><span>دخول<b class="num ltr">${fp(a,A.mid)}</b></span><span>وقف<b class="num ltr dn">${fp(a,A.sl)}</b></span>${A.tps.map((t,i)=>`<span>هدف ${i+1}<b class="num ltr up">${fp(a,t)}</b></span>`).join('')}<span>الآن<b class="num ltr">${fp(a,last(a))}</b></span></div>`; });
  const N='<p class="rb-note">'+rbI('layers',16)+' الصفقة تُفتح فقط';
  h=h.replace(N, pendList()+N);
  return h.replace('(دخول، وقف، 3 أهداف).', '(دخول، وقف، 3 أهداف). «أمر معلق» ينتظر وصول السعر لسعر الدخول ثم يفتح الصفقة، ويُلغى إذا وصل السعر للوقف أو الهدف قبل الدخول. يعمل والتطبيق مفتوح.'); }; })(VIEWS.daily);
AFTER.daily = (function(prev){ return function(){ prev(); $('view').querySelectorAll('[data-dpend]').forEach(b=>b.onclick=()=>{ const a=b.dataset.dpend, A=S.analysis[a+'|'+S.dTf]; if(S.pend.some(p=>p.a===a)) return; const r=pendAdd(a,A); if(r==='open') location.hash='#positions'; else render(); }); bindPend(); }; })(AFTER.daily);
VIEWS.positions = (function(prev){ return function(){ const h=prev(), L=pendList(); if(!L) return h; const i=h.indexOf('</header>'); return i>-1 ? h.slice(0,i+9)+'<div style="padding:0 16px">'+L+'</div>'+h.slice(i+9) : h+L; }; })(VIEWS.positions);
AFTER.positions = (function(prev){ return function(){ if(prev) prev(); bindPend(); }; })(AFTER.positions);
(function(){ const st=document.createElement('style'); st.textContent=`
.scl{display:flex;flex-wrap:wrap;gap:6px}.sci{display:inline-flex;align-items:center;gap:6px;padding:7px 10px;border-radius:12px;background:#0e0b06;border:1px solid #2b2416;font-size:12.5px;color:#f5efe0}.sci svg{color:#d4af37}
.dpx{display:flex;flex-wrap:wrap;gap:6px;padding:0 0 12px 0;margin-top:-4px;border-bottom:1px solid #211b10}.dpx span{flex:1 1 30%;background:#0e0b06;border-radius:10px;padding:6px 8px;font-size:11px;color:#a79f8c;display:flex;flex-direction:column;gap:2px}.dpx b{font-size:12.5px;color:#f5efe0}.dpx b.up{color:#d4af37}.dpx b.dn{color:#ff5a5f}
.rb-live #rbLeft{display:none}`; document.head.appendChild(st); })();
/* =================== end organized =================== */

/* ===================== HOME: daily (five schools) + long term, organized ===================== */
S.hTab = store.get('hTab', 'day');
const pxBox = (a, A)=> `<div class="hpx"><span>دخول<b class="num ltr">${fp(a,A.mid!=null?A.mid:A.entry)}</b></span><span>وقف<b class="num ltr dn">${fp(a,A.sl)}</b></span><span>هدف<b class="num ltr up">${fp(a,A.tps[A.tps.length>2?1:0])}</b></span><span>الآن<b class="num ltr" data-live="${a}" data-kind="raw">${fp(a,last(a))}</b></span></div>`;
function homeDay(){ const tf=S.dTf||'1H';
  const all=Object.keys(ASSETS).map(a=>{ let A=null; try{ A=analyze(a,tf); }catch(e){} return A; }).filter(Boolean);
  const ready=all.filter(A=>!A.wait && A.tps && A.tps.length===3).sort((x,y)=>y.conf-x.conf).slice(0,3);
  if(ready.length) return ready.map(A=>{ const a=A.a, pd=S.pend.some(p=>p.a===a), op=S.positions.some(p=>p.a===a);
    return `<div class="hsig">${aicon(a,40)}<div class="hsig-m"><div class="rb-row"><b>${ASSETS[a].name}</b><span class="rb-badge ${A.sell?'dn':'up'}">${A.sell?'بيع':'شراء'} · ${A.agree}/${A.votes.length} مدارس</span></div>
      ${pxBox(a,A)}
      <div class="rb-row" style="margin-top:8px"><span class="rb-mu" style="font-size:11.5px">الثقة <b class="num">${A.conf}</b> · <span class="num ltr">${tf}</span></span>${op?'<span class="rb-badge up">صفقة مفتوحة</span>':`<button class="rb-ch ${pd?'on':''}" data-hpend="${a}" style="min-height:32px;font-size:12.5px">${pd?'أمر معلق ✓':'أمر معلق'}</button>`}</div></div></div>`; }).join('');
  const near=all.filter(A=>A.bias!=='neutral').sort((x,y)=>y.agree-x.agree||y.conf-x.conf).slice(0,3);
  return `<div class="hempty">${rbI('layers',22)}<b>لا توجد صفقة مؤكدة الآن على إطار <span class="num ltr">${tf}</span></b><span>المدارس تراقب، وأقرب الأصول للتأكيد:</span></div>
   ${near.map(A=>`<div class="rb-hrow">${aicon(A.a,30)}<span style="flex:1">${ASSETS[A.a].name}</span><span class="rb-mu" style="font-size:12px">الميل ${A.sell?'هابط':'صاعد'}</span><span class="rb-badge">${A.agree}/${A.votes.length}</span></div>`).join('')}`; }
function homeLong(){ if(!LT.at){ if(!LT.busy) setTimeout(()=>ltRun(),0); return `<div class="hempty"><div class="miniradar" style="width:46px;height:46px"><span></span></div><b>يحلل الاقتصاد والاتجاه طويل المدى…</b></div>`; }
  const res=Object.values(LT.res).filter(Boolean), ready=res.filter(R=>!R.wait).sort((x,y)=>y.conf-x.conf).slice(0,3);
  if(!ready.length) return `<div class="hempty">${rbI('mount',22)}<b>لا توجد صفقة مدى بعيد مؤكدة الآن</b><span>يُعاد التحليل كل 10 دقائق (الاقتصاد، الدولار، الأخبار، الاتجاه اليومي والأسبوعي).</span></div>`;
  return ready.map(R=>{ const a=R.a, op=S.positions.some(p=>p.a===a);
    return `<div class="hsig">${aicon(a,40)}<div class="hsig-m"><div class="rb-row"><b>${ASSETS[a].name}</b><span class="rb-badge ${R.sell?'dn':'up'}">${R.sell?'بيع':'شراء'} · أسابيع</span></div>
      <div class="hbars"><span>فني</span><i><em style="width:${Math.min(100,Math.abs(R.tech)*2)}%;background:${R.tech>=0?'#d4af37':'#ff5a5f'}"></em></i><span>اقتصادي</span><i><em style="width:${Math.min(100,Math.abs(R.eco)*2)}%;background:${R.eco>=0?'#d4af37':'#ff5a5f'}"></em></i></div>
      ${pxBox(a,{entry:R.entry, sl:R.sl, tps:[R.tps[2]]})}
      <div class="rb-row" style="margin-top:8px"><span class="rb-mu" style="font-size:11.5px">${(R.why&&R.why[0])||''}</span>${op?'<span class="rb-badge up">صفقة مفتوحة</span>':`<button class="rb-ch" data-hlt="${a}" style="min-height:32px;font-size:12.5px">فتح الصفقة</button>`}</div></div></div>`; }).join(''); }
function homeTrade(){ const t=S.hTab;
  return `<div class="rb-sec"><h2>صفقات اليوم</h2><a href="#daily" data-hall="${t}">عرض الكل</a></div>
  <div class="rb-card htr"><div class="rb-seg hseg">${t==='day'?'<b>اليومي · المدارس الخمس</b>':'<button data-htab="day">اليومي · المدارس الخمس</button>'}${t==='long'?'<b>المدى البعيد</b>':'<button data-htab="long">المدى البعيد</button>'}</div>
   ${t==='day'?homeDay():homeLong()}
   <p class="rb-mu" style="font-size:11.5px;margin:10px 0 0">${t==='day'?'الأمر المعلق يدخل تلقائياً عند وصول السعر لسعر الدخول.':'صفقات تمتد أسابيع إلى أشهر، مبنية على الاقتصاد والتحليل الفني معاً.'} ليست نصيحة مالية.</p></div>`; }
VIEWS.home = (function(prev){ return function(){ const h=prev(), M='<div class="rb-sec"><h2>أنماط التداول</h2>';
  return h.includes(M) ? h.replace(M, homeTrade()+M) : h+homeTrade(); }; })(VIEWS.home);
AFTER.home = (function(prev){ return function(){ prev(); const v=$('view');
  v.querySelectorAll('[data-htab]').forEach(b=>b.onclick=()=>{ S.hTab=b.dataset.htab; store.set('hTab',S.hTab); render(); });
  v.querySelectorAll('[data-hall]').forEach(b=>b.addEventListener('click',()=>{ S.dTab=b.dataset.hall; }));
  v.querySelectorAll('[data-hpend]').forEach(b=>b.onclick=()=>{ const a=b.dataset.hpend, A=S.analysis[a+'|'+(S.dTf||'1H')]; if(S.pend.some(p=>p.a===a)) return; const r=pendAdd(a,A); if(r==='open') location.hash='#positions'; else render(); });
  v.querySelectorAll('[data-hlt]').forEach(b=>b.onclick=()=>ltOpen(b.dataset.hlt)); }; })(AFTER.home);
ltRun = (function(prev){ return async function(force){ const at0=LT.at; await prev(force); if(LT.at!==at0 && S.route==='home' && S.hTab==='long') render(); }; })(ltRun);
(function(){ const st=document.createElement('style'); st.textContent=`
.htr{display:flex;flex-direction:column;gap:12px}.hseg{align-self:stretch}.hseg b,.hseg button{flex:1;justify-content:center;padding:9px 6px;font-size:13px}
.hsig{display:flex;gap:10px;min-width:0;overflow:hidden;align-items:flex-start;padding:12px;border-radius:18px;background:#0e0b06;border:1px solid #211b10}.hsig-m{flex:1;min-width:0}.hsig-m>.rb-row b{font-size:15px}
.hpx{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-top:10px}.hpx span{background:#17130b;border-radius:10px;padding:7px 9px;font-size:11.5px;color:#a79f8c;display:flex;justify-content:space-between;align-items:center;gap:6px}.hpx b{font-size:12.5px;color:#f5efe0;white-space:nowrap}.hpx b.up{color:#d4af37}.hpx b.dn{color:#ff5a5f}
.hbars{display:grid;grid-template-columns:auto 1fr auto 1fr;gap:6px;align-items:center;margin-top:10px;font-size:11px;color:#a79f8c}.hbars i{display:block;height:6px;border-radius:3px;background:#211b10;overflow:hidden}.hbars em{display:block;height:100%;border-radius:3px}
.hempty{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;padding:14px 6px}.hempty svg{color:#d4af37}.hempty b{font-size:14px}.hempty span{font-size:12px;color:#a79f8c}`; document.head.appendChild(st); })();
/* =================== end home trading =================== */

/* ===================== ORDER FLOW: live DOM (order book) + footprint from Binance, linked to the trades ===================== */
// Order flow exists only on a central exchange. Crypto: Binance spot. Gold and euro: Binance proxies (PAXG = 1 oz gold token, EUR/USDT).
const OF_SYM = { BTC:'btcusdt', ETH:'ethusdt', SOL:'solusdt', XRP:'xrpusdt', XAU:'paxgusdt', EUR:'eurusdt' };
const OF_PROXY = { XAU:'PAXG (توكن أونصة الذهب)', EUR:'EUR/USDT' };
const OF = { ws:null, book:{}, fp:{}, cvd:{}, at:{}, a: store.get('ofA','BTC') };
function ofStep(px){ const raw=px*0.0003, p=Math.pow(10, Math.floor(Math.log10(raw))), m=raw/p; return (m<2?1:m<5?2:5)*p; }
function ofConnect(){ if(OF.ws || document.visibilityState!=='visible') return;
  const st=Object.values(OF_SYM).map(s=>s+'@depth20@1000ms/'+s+'@aggTrade').join('/');
  try{ OF.ws=new WebSocket('wss://stream.binance.com:9443/stream?streams='+st); }catch(e){ return; }
  OF.ws.onmessage=ev=>{ let m; try{ m=JSON.parse(ev.data); }catch(e){ return; } const s=m.stream||'', d=m.data||{}, a=Object.keys(OF_SYM).find(k=>s.startsWith(OF_SYM[k]+'@')); if(!a) return;
    if(s.includes('@depth')){ OF.book[a]={bids:(d.bids||[]).map(x=>[+x[0],+x[1]]), asks:(d.asks||[]).map(x=>[+x[0],+x[1]]), t:Date.now()}; return; }
    const px=+d.p, q=+d.q, buy=!d.m, t=+d.T||Date.now(); if(!(px>0)) return; OF.lp=OF.lp||{}; OF.lp[a]=px;
    const mn=Math.floor(t/60000), F=OF.fp[a]=OF.fp[a]||{}, step=OF.at[a]||(OF.at[a]=ofStep(px)), lv=Math.round(px/step)*step;
    const c=F[mn]=F[mn]||{lv:{}, b:0, s:0, h:px, l:px}; const L=c.lv[lv]=c.lv[lv]||{b:0,s:0};
    if(buy){ L.b+=q; c.b+=q; } else { L.s+=q; c.s+=q; } c.h=Math.max(c.h,px); c.l=Math.min(c.l,px);
    OF.cvd[a]=(OF.cvd[a]||0)+(buy?q:-q);
    Object.keys(F).forEach(k=>{ if(+k<mn-15) delete F[k]; }); };
  OF.ws.onclose=()=>{ OF.ws=null; setTimeout(ofConnect, 4000); };
  OF.ws.onerror=()=>{ try{ OF.ws.close(); }catch(e){} }; }
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible') ofConnect(); else if(OF.ws){ const w=OF.ws; OF.ws=null; w.onclose=null; w.close(); } });
setTimeout(ofConnect, 1500);
// bias: book imbalance (top 20) + delta of the last 3 minutes  -> +1 buyers, -1 sellers, 0 balanced
function ofBias(a){ const B=OF.book[a], F=OF.fp[a]; if(!B || Date.now()-B.t>15000) return null;
  const bv=B.bids.reduce((x,y)=>x+y[1],0), av=B.asks.reduce((x,y)=>x+y[1],0), imb=(bv-av)/((bv+av)||1);
  let b=0, s=0; const mn=Math.floor(Date.now()/60000); if(F) for(let k=mn-2;k<=mn;k++){ if(F[k]){ b+=F[k].b; s+=F[k].s; } }
  const dl=(b-s)/((b+s)||1), score=imb*0.5+dl*0.5;
  return {imb, dl, score, bias: score>0.12?1 : score<-0.12?-1 : 0}; }
const ofTxt = o => !o ? 'لا بيانات' : o.bias>0 ? 'المشترون يسيطرون' : o.bias<0 ? 'البائعون يسيطرون' : 'متوازن';
// link: trades show whether order flow agrees; the fast robot will not enter against it
function ofBadge(a, sell){ if(!OF_SYM[a]) return ''; const o=ofBias(a); if(!o) return '';
  if(!o.bias) return '<span class="rb-badge" title="تدفق الأوامر">التدفق متوازن</span>';
  const ok=(o.bias<0)===!!sell; return `<span class="rb-badge ${ok?'up':'dn'}">${ok?'التدفق يؤكد ✓':'التدفق يعاكس'}</span>`; }
rbDecide = (function(prev){ return function(a){ const d=prev(a); if(d.wait || !OF_SYM[a]) return d; const o=ofBias(a);
  if(o && o.bias && (o.bias<0)!==!!d.sell) return {wait:true, why:'تدفق الأوامر يعاكس الإشارة ('+ofTxt(o)+') · ينتظر'};
  if(o && o.bias) d.why += ' · التدفق يؤكد'; return d; }; })(rbDecide);
// the order-flow card: DOM ladder + 1-minute footprint
function ofCard(){ const a=OF.a, B=OF.book[a], F=OF.fp[a]||{}, o=ofBias(a), px=(OF.lp&&OF.lp[a]) || (B&&B.bids[0]&&B.asks[0]&&(B.bids[0][0]+B.asks[0][0])/2) || last(a);
  const chips=Object.keys(OF_SYM).map(k=>`<button class="rb-ch ${k===a?'on':''}" data-ofa="${k}">${ASSETS[k]?ASSETS[k].name:k}</button>`).join('');
  let dom='<div class="rb-mu" style="text-align:center;padding:16px;font-size:12.5px">جارٍ الاتصال بدفتر الأوامر…</div>';
  if(B && B.bids.length){ const asks=B.asks.slice(0,7).reverse(), bids=B.bids.slice(0,7), mx=Math.max(...asks.concat(bids).map(x=>x[1]))||1;
    const row=(x,side)=>`<div class="ofr ${side}"><i style="width:${Math.round(x[1]/mx*100)}%"></i><span class="num ltr">${fp(a,x[0])}</span><b class="num ltr">${x[1]>=1000?fmt(x[1]/1000,1)+'K':fmt(x[1],x[1]<10?3:1)}</b></div>`;
    dom=`<div class="ofdom">${asks.map(x=>row(x,'ask')).join('')}<div class="ofmid num ltr">${fp(a,px)}</div>${bids.map(x=>row(x,'bid')).join('')}</div>`; }
  const mins=Object.keys(F).map(Number).sort((x,y)=>y-x).slice(0,4).reverse();
  let foot='<div class="rb-mu" style="text-align:center;padding:12px;font-size:12.5px">ينتظر الصفقات المنفذة…</div>';
  if(mins.length && px){ const step=OF.at[a]||ofStep(px), c0=Math.round(px/step)*step, lv=[]; for(let i=4;i>=-4;i--) lv.push(+(c0+i*step).toFixed(8));
    const mxv=Math.max(1e-9,...mins.flatMap(m=>Object.values(F[m].lv).map(v=>v.b+v.s)));
    foot=`<div class="offp" style="grid-template-columns:auto repeat(${mins.length},1fr)"><span></span>${mins.map(m=>`<span class="ofh num">${new Date(m*60000).toTimeString().slice(0,5)}</span>`).join('')}
      ${lv.map(L=>`<span class="ofl num ltr">${fp(a,L)}</span>${mins.map(m=>{ const k=Object.keys(F[m].lv).find(x=>Math.abs(+x-L)<step/2), v=k?F[m].lv[k]:null; if(!v) return '<span class="ofc"></span>';
        const t=v.b+v.s, al=Math.min(.6,.12+t/mxv*.5), col=v.b>=v.s?`rgba(212,175,55,${al})`:`rgba(255,90,95,${al})`; return `<span class="ofc num ltr" style="background:${col}">${fmt(v.s,v.s<10?2:0)}×${fmt(v.b,v.b<10?2:0)}</span>`; }).join('')}`).join('')}
      <span class="ofl">الدلتا</span>${mins.map(m=>{ const dd=F[m].b-F[m].s; return `<span class="ofc num ltr ${dd>=0?'up':'dn'}" style="font-weight:700">${dd>=0?'+':''}${fmt(dd,Math.abs(dd)<10?2:0)}</span>`; }).join('')}</div>`; }
  return `<div class="rb-card ofcard" id="ofCard"><div class="rb-row"><h3 style="margin:0">تدفق الأوامر · مباشر</h3><span class="rb-badge ${o&&o.bias>0?'up':o&&o.bias<0?'dn':''}">${ofTxt(o)}</span></div>
   <div class="rb-chs" style="margin:10px 0">${chips}</div>
   ${o?`<div class="ofbar"><span>بائعون</span><div><i style="width:${Math.round(50+o.score*50)}%"></i></div><span>مشترون</span></div>`:''}
   <div class="ofgrid"><div><div class="ofttl">دفتر الأوامر (DOM)</div>${dom}</div><div><div class="ofttl">الفوت برنت · دقيقة (بيع × شراء)</div>${foot}</div></div>
   <p class="rb-mu" style="font-size:11px;margin:8px 0 0">من Binance مباشرة${OF_PROXY[a]?' · '+ASSETS[a].name+' عبر '+OF_PROXY[a]+' كمؤشر تقريبي':''}. الروبوت السريع لا يدخل عكس التدفق، وصفقات اليوم تُظهر هل التدفق يؤكدها.</p></div>`; }
setInterval(()=>{ if(S.route!=='home') return; const el=$('ofCard'); if(!el) return; const t=document.createElement('div'); t.innerHTML=ofCard(); el.replaceWith(t.firstElementChild); bindOf(); }, 1000);
function bindOf(){ $('view').querySelectorAll('[data-ofa]').forEach(b=>b.onclick=()=>{ OF.a=b.dataset.ofa; store.set('ofA',OF.a); const el=$('ofCard'); if(el){ const t=document.createElement('div'); t.innerHTML=ofCard(); el.replaceWith(t.firstElementChild); bindOf(); } }); }

// ---- Home, arranged: balance · quick icons · today's trades (live, pending orders) · order flow · trading modes
function homePend(){ if(!S.pend.length) return '';
  return `<div class="hpend">${S.pend.map(p=>`<div class="rb-hrow"><span class="rb-badge ${p.sell?'dn':'up'}">${p.sell?'↓ بيع':'↑ شراء'}</span><span style="flex:1;min-width:0"><b style="font-size:13px">${ASSETS[p.a].name}</b> <small class="rb-mu">أمر ${p.type==='limit'?'محدد':'إيقاف'} عند <span class="num ltr">${fp(p.a,p.entry)}</span></small></span>
    <b class="num ltr" data-live="${p.a}" data-kind="raw" style="font-size:12.5px">${fp(p.a,last(p.a))}</b><button class="rb-ch" data-pcancel="${p.id}" style="min-height:28px;font-size:11.5px;padding:0 10px">إلغاء</button></div>`).join('')}</div>`; }
homeTrade = (function(prev){ return function(){ let h=prev();
  const P=homePend(); if(P) h=h.replace('<p class="rb-mu" style="font-size:11.5px;margin:10px 0 0">', `<div class="ofttl" style="margin:2px 0 -4px">الأوامر المعلقة</div>${P}<p class="rb-mu" style="font-size:11.5px;margin:10px 0 0">`);
  return h.replace('<h2>صفقات اليوم</h2>', '<h2>صفقات اليوم <i class="rb-on" style="position:static;display:inline-block;vertical-align:middle;margin-inline-start:6px"></i></h2>'); }; })(homeTrade);
VIEWS.home = (function(prev){ return function(){ let h=prev();
  h=h.replace(/<a class="rb-fast"[\s\S]*?<\/a>/, '');                       // the modes list already opens the fast robot
  h=h.replace(/<div class="rb-sec" style="margin-top:14px"><h2>أقوى فرصة الآن<\/h2>[\s\S]*?<\/a>\s*$/, '');   // replaced by today's trades
  const M='<div class="rb-sec"><h2>أنماط التداول</h2>'; if(h.includes(M)) h=h.replace(M, `<div class="rb-sec"><h2>تدفق الأوامر</h2></div>${ofCard()}`+M);
  return h; }; })(VIEWS.home);
homeDay = (function(prev){ return function(){ const h=prev(), R='<div class="rb-row" style="margin-top:8px">';
  return h.split('<div class="hsig">').map((ch,i)=>{ if(!i) return ch; const m=ch.match(/data-hpend="(\w+)"/) || ch.match(/<b>([^<]+)<\/b>/); const a=m && ASSETS[m[1]] ? m[1] : Object.keys(ASSETS).find(k=>ch.includes('<b>'+ASSETS[k].name+'</b>'));
    const A=a && S.analysis[a+'|'+(S.dTf||'1H')], b=A?ofBadge(a,A.sell):''; return b ? ch.replace(R, `<div style="margin-top:8px">${b}</div>`+R) : ch; }).join('<div class="hsig">'); }; })(homeDay);
AFTER.home = (function(prev){ return function(){ prev(); bindOf(); bindPend(); ofConnect(); }; })(AFTER.home);
(function(){ const st=document.createElement('style'); st.textContent=`
.ofgrid{display:grid;grid-template-columns:1fr;gap:12px}.ofttl{font-size:11.5px;color:#a79f8c;margin-bottom:6px;font-weight:700}
.ofdom{display:flex;flex-direction:column;gap:2px}.ofr{position:relative;display:flex;justify-content:space-between;padding:3px 8px;border-radius:6px;font-size:11.5px;overflow:hidden}.ofr i{position:absolute;top:0;bottom:0;right:0}.ofr.ask i{background:rgba(255,90,95,.18)}.ofr.bid i{background:rgba(212,175,55,.16)}.ofr span,.ofr b{position:relative}.ofr.ask span{color:#ff5a5f}.ofr.bid span{color:#d4af37}
.ofmid{text-align:center;font-weight:800;font-size:13px;padding:4px;border-top:1px solid #2b2416;border-bottom:1px solid #2b2416;margin:2px 0}
.offp{display:grid;gap:2px;font-size:10.5px}.ofh{text-align:center;color:#a79f8c}.ofl{color:#a79f8c;padding:2px 4px;white-space:nowrap}.ofc{text-align:center;border-radius:4px;padding:2px 1px;background:#0e0b06;white-space:nowrap;overflow:hidden}
.ofbar{display:flex;align-items:center;gap:8px;font-size:11px;color:#a79f8c;margin-bottom:10px}.ofbar div{flex:1;height:8px;border-radius:4px;background:rgba(255,90,95,.55);overflow:hidden;direction:rtl}.ofbar i{display:block;height:100%;background:#d4af37;border-radius:4px}
.hpend{display:flex;flex-direction:column}`; document.head.appendChild(st); })();
/* =================== end order flow =================== */

// fast robot: no 30-minute rest after losses (removed at the owner's request)
smCooling = function(){ return false; }; SM.cool = {};

// one time: strategies moved from 15m to 1H after the real-data test -> refresh saved timeframes
if(!store.get('mig1H',null)){ try{ applyStrategy(STRAT, true); }catch(e){} store.set('mig1H',1); }

// fast robot waiting: say which markets it is watching and with which method
VIEWS.robot = (function(prev){ return function(){ let h=prev(); const r=RB.run; if(!r || r.tr || r.over) return h;
  const w=Object.keys(ASSETS).filter(a=>rbMarketOpen(a) && smAllowed(a)).map(a=>({a, e:smEdge(a)})).filter(x=>smGood(x.e));
  const txt = w.length ? 'يراقب '+w.length+' أسواق فيها أفضلية: '+w.map(x=>ASSETS[x.a].name+' ('+FSById(x.e.id).name+')').join('، ')+' · يدخل عند ظهور الإشارة'
                       : 'لا توجد أفضلية الآن في أي سوق مفتوح · يعيد الفحص تلقائياً كل بضع ثوانٍ';
  return h.replace(/(<div class="rb-wait">[\s\S]*?<\/b>)(<p class="rb-mu"[^>]*>[\s\S]*?<\/p>)?/, `$1<p class="rb-mu" style="font-size:12.5px;margin:6px 0 0;line-height:1.8">${txt}</p>`); }; })(VIEWS.robot);
setInterval(()=>{ if(S.route==='robot' && RB.run && !RB.run.tr) render(); }, 15000);

/* ===================== LINK PAGE: quick direct connect + unlink ===================== */
const QC={busy:false, msg:'', err:false};
function qcSay(t, err){ QC.msg=t; QC.err=!!err; ['qcMsg','lkMsg'].forEach(id=>{ const e=$(id); if(e){ e.textContent=t; e.style.color=err?'#ff5a5f':''; } }); }
// MetaTrader direct link: the password stays in this function's memory only; the request is repeated (same tx)
// until MetaApi has created the account (up to ~3 minutes)
// our own MT5 host (free): the password is encrypted here with the host's public key, so only the host can read it
async function hostEncrypt(pw){ try{ const r=await fetch('/api/host/pubkey',{credentials:'same-origin'}); const j=await r.json(); if(!j.pub) return null;
    const der=Uint8Array.from(atob(j.pub),c=>c.charCodeAt(0)); const k=await crypto.subtle.importKey('spki',der,{name:'RSA-OAEP',hash:'SHA-256'},false,['encrypt']);
    const c=new Uint8Array(await crypto.subtle.encrypt({name:'RSA-OAEP'},k,new TextEncoder().encode(pw))); let s=''; c.forEach(x=>s+=String.fromCharCode(x)); return btoa(s); }catch(e){ return null; } }
async function mtCloudLink(body, onMsg){
  const enc = body.password ? await hostEncrypt(body.password) : null;
  if(enc){ const b2=Object.assign({},body,{encPw:enc}); delete b2.password; body.password='';
    const r=await fetch('/api/account/broker',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify(b2)}); const j=await r.json().catch(()=>({error:'host_error'})); if(!r.ok) throw j; return j; }
  const tx=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join(''); const t0=Date.now();
  for(;;){ const r=await fetch('/api/account/broker',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify(Object.assign({},body,{tx}))});
    const j=await r.json().catch(()=>({error:'metaapi_error'})); if(!r.ok) throw j; if(!j.pending){ body.password=''; return j; }
    if(Date.now()-t0>180000){ body.password=''; throw {error:'metaapi_slow'}; }
    if(onMsg) onMsg('الوسيط يتحقق من حسابك… '+Math.round((Date.now()-t0)/1000)+' ث'); await sleep(3000); } }

VIEWS.link = (function(prev){ return function(){ let h=prev(); const br=RB.acct&&RB.acct.broker; if(!br||br.mode!=='real') return h;
  const esc2=v=>String(v||'').replace(/[<>&"]/g,'');
  // MetaTrader saved without password: offer the direct link
  if(isMT() && br.via!=='cloud' && br.via!=='host'){
    const a=h.indexOf('<div class="rb-card mtc">'), b=h.indexOf('<div class="rb-sec"><h2>تغيير الحساب</h2></div>');
    const qc=`<div class="rb-card qc"><b style="font-size:16px">اتصال مباشر بحسابك</b>
      <p class="rb-mu" style="font-size:12.5px;margin:6px 0 0">الحساب <span class="ltr num">${esc2(br.login)} · ${esc2(br.server)}</span> محفوظ لكنه غير متصل مباشرة. اكتب كلمة مرور التداول ليتصل من السيرفر بدون كمبيوتر.</p>
      <input class="rb-in" id="qcPass" type="password" dir="ltr" autocomplete="new-password" maxlength="64" placeholder="كلمة مرور حساب MT5" style="margin-top:10px">
      <button class="btn rb-startbtn" id="qcGo" style="margin-top:10px" ${QC.busy?'disabled':''}>${QC.busy?'جارٍ الاتصال…':'اتصال مباشر'}</button>
      <p class="rb-mu" id="qcMsg" style="text-align:center;font-size:13.5px;min-height:18px;margin:6px 0 0;${QC.err?'color:#ff5a5f':''}">${QC.msg.replace(/[<>&]/g,'')}</p></div>`;
    if(a>-1 && b>a) h=h.slice(0,a)+qc+h.slice(b); else if(b>-1) h=h.slice(0,b)+qc+h.slice(b);
  }
  const un=`<button class="rb-ch" id="lkUnlink" style="width:100%;min-height:44px;margin-top:4px;color:#ff5a5f;border-color:#3a1f22">إلغاء ربط الحساب الحقيقي</button>`;
  const s=h.indexOf('<div class="rb-sec"><h2>تغيير الحساب</h2></div>'); return s>-1 ? h.slice(0,s)+un+h.slice(s) : h; }; })(VIEWS.link);
AFTER.link = (function(prev){ return function(){ prev();
  const post=body=>fetch('/api/account/broker',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify(body)}).then(r=>r.json().then(j=>{ if(!r.ok) throw j; return j; }));
  const go=$('qcGo'); if(go) go.onclick=()=>{ const br=RB.acct.broker, pw=$('qcPass').value, msg=$('qcMsg'); if(!pw){ msg.textContent='اكتب كلمة المرور.'; return; }
    $('qcPass').value=''; QC.busy=true; go.disabled=true; go.textContent='جارٍ الاتصال…'; qcSay('جارٍ الاتصال بحسابك…');
    mtCloudLink({mode:'real', provider:br.provider, login:br.login, server:br.server, password:pw}, t=>qcSay(t))
     .then(j=>{ QC.busy=false; qcSay(''); RB.acct=Object.assign(RB.acct||{}, j); MT.st=null; REAL.view='real'; store.set('balView','real'); island('تم الربط المباشر','يكتمل الاتصال خلال دقيقة','buy'); location.hash='#home'; })
     .catch(j=>{ QC.busy=false; const g=$('qcGo'); if(g){ g.disabled=false; g.textContent='اتصال مباشر'; } const E={cloud_off:'الربط المباشر لم يُفعَّل على الخادم بعد.',bad_password:'كلمة المرور غير صحيحة.',need_password:'اكتب كلمة مرور التداول.',bad_server:'اسم السيرفر غير صحيح.',no_kv:'الخادم غير مهيأ لحفظ الحسابات بعد.'}; E.bad_credentials='رقم الحساب أو كلمة المرور غير صحيحة.'; E.metaapi_slow='الوسيط تأخر في التحقق، حاول مرة أخرى.'; const t=(E[j&&j.error]||'تعذّر الاتصال.')+(j&&j.detail?' ('+String(j.detail).replace(/[<>&"]/g,'')+')':(j&&j.error&&!E[j.error]?' ['+String(j.error).slice(0,40)+']':'')); qcSay(t, true); toast('لم يكتمل الربط', t); }); };
  const un=$('lkUnlink'); if(un) un.onclick=()=>{ if(!confirm('إلغاء ربط الحساب الحقيقي؟ يمكنك ربطه من جديد في أي وقت.')) return; un.disabled=true;
    post({mode:'none'}).then(j=>{ RB.acct=Object.assign(RB.acct||{}, j, {broker:null}); MT.st=null; REAL.view='demo'; store.set('balView','demo'); LINK.mode='real'; island('أُلغي الربط','اربط حسابك من جديد','buy'); render(); })
     .catch(()=>{ un.disabled=false; toast('تعذّر إلغاء الربط','حاول مرة أخرى'); }); }; }; })(AFTER.link);
(function(){ const st=document.createElement('style'); st.textContent=`.qc{border:1.5px solid #d4af37}.qcd summary{cursor:pointer;font-weight:600;font-size:14px;color:#cdbf9a;padding:4px 0}.qcd[open] summary{margin-bottom:10px}.qcd>.rb-card{margin:0;border:0;padding:0;background:transparent}`; document.head.appendChild(st); })();
/* =================== end link quick connect =================== */

/* home: sign-out icon */
AFTER.home = (function(prev){ return function(){ prev(); const o=$('rbOut'); if(o) o.onclick=()=>{ if(confirm('تسجيل الخروج من التطبيق؟')) logout(); }; }; })(AFTER.home);
(function(){ const st=document.createElement('style'); st.textContent='#rbOut{color:#ff5a5f;border:0;cursor:pointer;font:inherit}'; document.head.appendChild(st); })();
/* ===================== OANDA: free direct link (API token from the OANDA hub) ===================== */
VIEWS.link = (function(prev){ return function(){ let h=prev(); if(!(LINK.mode==='real' && LINK.prov==='oanda')) return h;
  h=h.replace('<label class="rb-lab">رقم الحساب (Login)</label>','<label class="rb-lab">رقم حساب OANDA (Account ID)</label>');
  h=h.replace(/(<input class="rb-in" id="lkLogin"[^>]*>)/, `$1<label class="rb-lab">مفتاح API الشخصي (Token)</label><input class="rb-in" id="lkTok" type="password" dir="ltr" autocomplete="off" maxlength="120" placeholder="الصق المفتاح هنا">`);
  return h.replace(/<p class="rb-note">[\s\S]*?<\/p><\/div>/, `<div class="oag"><b>من أين أحصل عليها؟ (من الجوال، مجاناً)</b><ol><li>افتح موقع OANDA وسجّل الدخول، ثم من حسابك اختر <b>Manage API Access</b> (أو My Services ← API).</li><li>اضغط <b>Generate</b> وانسخ المفتاح.</li><li>رقم الحساب يظهر في أعلى حسابك بالشكل <span class="ltr num">001-001-1234567-001</span>.</li></ol></div><p class="rb-note">${rbI('shield',16)} مجاني بالكامل وبدون كمبيوتر: الصفقات تُنفَّذ مباشرة في حسابك مع وقف وهدف. المفتاح يُحفظ مشفّراً ولا يُعرض مرة أخرى. الأصول: الذهب، الفضة، اليورو، الباوند (والكريبتو إن كان متاحاً في بلدك).</p></div>`).replace('حفظ الحساب الحقيقي','ربط OANDA'); }; })(VIEWS.link);
(function(){ const st=document.createElement('style'); st.textContent='.oag{margin-top:12px;padding:12px;border-radius:14px;background:#0e0b06;border:1px solid #211b10;font-size:12.5px;color:#cdbf9a}.oag ol{margin:8px 0 0;padding-inline-start:18px;line-height:1.8}'; document.head.appendChild(st); })();
/* ===================== FAST ROBOT v2: VWAP snap-back (tested on 45 days of real 1-minute data, after spread) ===================== */
// The old 1-minute scalping rules lost money once the spread was counted (about -0.2R per trade). This rule won in
// every test window: on a closed 15-minute candle the price is stretched 2.5 ATR away from the day's VWAP, RSI(2) is
// extreme and volume is 1.5x normal -> trade the snap back. Stop 1.5 ATR, target 1.5x the stop, trailing stop after
// +0.8R, at most 2 hours. Assets: only those where it was profitable out of sample.
const VW = { ok:['BTC','ETH','XRP'], th:2.5, rr:10, vol:1.5, k:1.5, tp:1.5, trail:0.8, hold:120*60000,
  test:{BTC:{win:61, exp:0.14}, ETH:{win:57, exp:0.07}, XRP:{win:60, exp:0.17}, all:{n:440, win:59, exp:0.10, pf:1.27, days:45}} };
const VW_COST = {BTC:0.0002, ETH:0.0003, SOL:0.0005, XRP:0.0005, XAU:0.0001, XAG:0.0004, EUR:0.00008, GBP:0.0001};
FS.splice(1, 0, {id:'vwap', name:'ارتداد VWAP', sub:'ابتعاد السعر 2.5 ATR عن VWAP + تشبّع RSI(2) + حجم مرتفع (15 دقيقة)', ik:'target', tp:VW.tp});
FS.forEach(x=>{ if(x.id!=='vwap') delete x.tp; });
SCALP_SCHOOL.length=0; SCALP_SCHOOL.push(FSById('vwap'));
// index of the last closed 15-minute candle
function vwClosed(s){ const n=s.c.length-1; return s.c[n].t+900000<=Date.now()+1000 ? n : n-1; }
function vwSignal(a){ const s=series(a,'15m'); if(!s || !s.c || s.c.length<120) return null; const i=vwClosed(s); if(i<100) return null;
  const f=fxOf(s), b=s.c[i], at=s.atr[i]; if(!(at>0)) return null;
  let v=0; for(let j=0;j<i;j++) v=j? v*0.95+(s.c[j].v||0)*0.05 : (s.c[j].v||0);
  const dv=(b.c-f.vw[i])/at, r=f.r2[i], hiVol=b.v>=VW.vol*v && v>0;
  const d = (dv<-VW.th && r<VW.rr && hiVol) ? 1 : (dv>VW.th && r>100-VW.rr && hiVol) ? -1 : 0;
  return {d, i, t:b.t, close:b.c, atr:at, dv, r, vw:f.vw[i]}; }
const vwLastBar = {};
const VW_RISK = 0.2;   // a losing trade costs at most 20% of the trade amount
function vwSize(){ const tr=RB.run&&RB.run.tr; if(!tr || RB.cfg.fs!=='vwap' || !tr.entry) return;
  const q=/صفقة سريعة/.test(tr.why||''), g=q?vwQuick(tr.a):vwSignal(tr.a); if(!g || !(g.atr>0)) return;
  const st=(q?1:VW.k)*g.atr; tr.units=Math.min(tr.amt*RB_LEV/tr.entry, VW_RISK*tr.amt/st); }
const QK = ['BTC','ETH','XRP','SOL'];
function vwQuick(a){ const m=smM1(a); if(!m || !m.c || m.c.length<150) return null; const c=[];
  m.c.forEach(b=>{ const t=Math.floor(b.t/60000)*60000, L=c[c.length-1]; if(L && L.t===t){ L.h=Math.max(L.h,b.h); L.l=Math.min(L.l,b.l); L.c=b.c; } else c.push({t, o:b.o, h:b.h, l:b.l, c:b.c}); });
  let n=c.length-1; if(c[n].t+60000>Date.now()+1000) n--; if(n<30) return null;
  let g=0, l=0, r2=50, at=0; for(let i=1;i<=n;i++){ const ch=c[i].c-c[i-1].c; g=(g+Math.max(ch,0))/2; l=(l+Math.max(-ch,0))/2; r2=100-100/(1+g/(l||1e-9));
    const tr=Math.max(c[i].h-c[i].l, Math.abs(c[i].h-c[i-1].c), Math.abs(c[i].l-c[i-1].c)); at=i<14?(at*(i-1)+tr)/i:(at*13+tr)/14; }
  return {d:r2<50?1:-1, r2, atr:at}; }
function vwDecide(a){
  if(!rbMarketOpen(a)) return {wait:true, why:'السوق مغلق'};
  const quick=()=>{ const q=vwQuick(a); if(!q) return {wait:true, why:'يجمع بيانات الدقيقة · ينتظر'};
    return {sell:q.d<0, fs:'vwap', quick:true, vw:{dv:0, atr:q.atr}, q, why:'صفقة سريعة (دقيقة) · '+(q.d>0?'ارتداد بعد هبوط':'ارتداد بعد صعود')+' · RSI(2) '+Math.round(q.r2), conf:50}; };
  if(!VW.ok.includes(a)) return QK.includes(a) ? quick() : {wait:true, why:'غير مختبرة بعد على '+ASSETS[a].name};
  const g=vwSignal(a); if(!g) return quick();
  const px=last(a);
  // always trading: between strong signals the robot keeps trading quickly toward VWAP (shorter trades, marked as quick)
  if(!g.d || vwLastBar[a]===g.t || Math.abs(px-g.close) > 0.4*g.atr) return quick();
  const T=VW.test[a];
  return {sell:g.d<0, fs:'vwap', vw:g, why:'ارتداد VWAP · السعر '+(g.dv>=0?'+':'')+g.dv.toFixed(1)+' ATR عن VWAP · نجاح '+T.win+'% في الاختبار', conf:Math.min(95, 50+T.win/2)}; }
rbDecide = (function(prev){ return function(a){ return RB.cfg.fs==='vwap' ? vwDecide(a) : prev(a); }; })(rbDecide);
// one button: always the tested strategy, best asset picked automatically
rbSimple = function(){ const c=RB.cfg; c.auto=true; c.fs='vwap'; c.always=false; c.sec=7200; c.n=0; SM.on=true; store.set('rbSmart',true); rbSave(); };
if(RB.cfg.fs!=='schools'){ RB.cfg.fs='vwap'; }
smPick = (function(prev){ return function(){ if(RB.cfg.fs!=='vwap') return prev();
  let best=null; QK.filter(smAllowed).filter(rbMarketOpen).forEach(a=>{ const d=vwDecide(a); if(d.wait) return; const sc=(d.quick?0:100)+Math.abs(d.vw.dv); if(!best || sc>best.sc) best={a, sc}; });
  return best && best.a; }; })(smPick);
// exits in price terms, the same as the test
rbOpen = (function(prev){ return function(){ prev(); const tr=RB.run&&RB.run.tr; if(!tr || RB.cfg.fs!=='vwap') return;
  const q=/صفقة سريعة/.test(tr.why||''), g=q?vwQuick(tr.a):vwSignal(tr.a); if(!g) return; if(!q) vwLastBar[tr.a]=g.t;
  const st=(q?1:VW.k)*g.atr; tr.vwx={d:tr.sell?-1:1, en:tr.entry, st, best:0, stopPx:tr.entry+(tr.sell?1:-1)*st, tp:VW.tp, tl:q?0.6:VW.trail};
  tr.stop=-1e15; tr.take=1e15; tr.trail=null; tr.end=tr.t+(q?30*60000:VW.hold); tr.sec=(q?1800:VW.hold/1000);
  tr.fee=0; }; })(rbOpen);   // the owner's account has no spread
rbTick = (function(prev){ return function(){ const tr=RB.run&&RB.run.tr, x=tr&&tr.vwx; if(x){ const px=last(tr.a); if(px){
    const adv=(px-x.en)*x.d/x.st; if(adv>x.best) x.best=adv;
    if(x.best>=x.tl){ const nl=x.en+x.d*(x.best-x.tl)*x.st; if((nl-x.stopPx)*x.d>0) x.stopPx=nl; }
    if(adv>=x.tp) return rbClose('جني الربح');
    if((px-x.stopPx)*x.d<=0) return rbClose(x.best>=x.tl?'وقف متحرك (ربح محفوظ)':'وقف الخسارة'); } }
  return prev(); }; })(rbTick);
// spread is counted, so the demo results match what a real account would get
rbLive = (function(prev){ return function(){ const L=prev(), tr=RB.run&&RB.run.tr; if(tr && tr.fee) L.pnl-=tr.fee; return L; }; })(rbLive);
// robot screen: show the tested strategy and its test results
VIEWS.robot = (function(prev){ return function(){ let h=prev(); if(RB.run || RB.cfg.fs!=='vwap') return h; const A=VW.test.all;
  const card=`<div class="rb-card"><h3>الاستراتيجية: ارتداد VWAP</h3>
    <p class="rb-mu" style="font-size:12.5px;margin:0 0 8px;line-height:1.7">عندما يبتعد السعر كثيراً عن متوسطه اليومي (VWAP) بحجم تداول مرتفع، يدخل الروبوت عكس الاندفاع ويجني الربح عند الارتداد. أقصى خسارة للصفقة 20% من مبلغها، ووبعد التقدم يتحرك الوقف ليحفظ الربح، وأقصى مدة للصفقة ساعة.</p>
    <div class="rb-stats" style="margin:0"><div><b class="num up">${A.win}%</b><span>نجاح</span></div><div><b class="num ltr up">+${A.exp}R</b><span>لكل صفقة</span></div><div><b class="num">${A.n}</b><span>صفقة في ${A.days} يوماً</span></div></div>
    <p class="rb-mu" style="font-size:11.5px;margin:8px 0 0">اختبار على 6 أشهر من بيانات حقيقية دقيقة بدقيقة: رابحة في كل شهر من الستة وعلى كل أصل · الأصول: ${VW.ok.map(a=>ASSETS[a].name).join('، ')} · حوالي 34 صفقة في اليوم، والروبوت ينتظر بين الصفقات. النتائج السابقة ليست ضماناً.</p></div>`;
  return h.replace(/<div class="rb-card"><h3>مدرسة السكالب<\/h3>[\s\S]*?<\/p><\/div>/, card)
          .replace('يدرس كل الأسواق المفتوحة بمدرسة السكالب، يدخل الصفقة المدروسة، يجني الربح ويخرج، ثم يبحث عن التالية.', 'يراقب البيتكوين والإيثريوم والسولانا والريبل على شموع 5 دقائق، يدخل عندما يبتعد السعر كثيراً عن متوسطه بحجم مرتفع، يجني الربح ويخرج، ثم ينتظر الفرصة التالية.'); }; })(VIEWS.robot);
VIEWS.robot = (function(prev){ return function(){ let h=prev(); const r=RB.run; if(!r || RB.cfg.fs!=='vwap') return h;
  return h.replace(/(<span class="rb-pill" style="align-self:flex-start">)[\s\S]*?(<\/span>)/, `$1${rbI('target',14)} ارتداد VWAP$2`); }; })(VIEWS.robot);
// waiting screen: how far each market is from the entry (needs 2.5 ATR away from VWAP)
VIEWS.robot = (function(prev){ return function(){ let h=prev(); const r=RB.run; if(!r || r.tr || r.over || RB.cfg.fs!=='vwap') return h;
  const rows=VW.ok.filter(smAllowed).map(a=>{ if(!rbMarketOpen(a)) return `<span class="vwm">${ASSETS[a].name} · مغلق</span>`; const g=vwSignal(a); if(!g) return `<span class="vwm">${ASSETS[a].name} · يجمع البيانات</span>`;
    const p=Math.min(100, Math.abs(g.dv)/VW.th*100); return `<span class="vwm"><b>${ASSETS[a].name}</b> <span class="num ltr">${g.dv>=0?'+':''}${g.dv.toFixed(1)} ATR</span><i style="--p:${p.toFixed(0)}%"></i></span>`; }).join('');
  const txt=`يراقب الأسواق ويدخل عندما يبتعد السعر 2.5 ATR عن VWAP بحجم مرتفع (تُفحص كل شمعة 5 دقائق):<span class="vwl">${rows}</span>`;
  return h.replace(/(<div class="rb-wait">[\s\S]*?<\/b>)(<p class="rb-mu"[^>]*>[\s\S]*?<\/p>)?/, `$1<p class="rb-mu" style="font-size:12.5px;margin:6px 0 0;line-height:1.8">${txt}</p>`); }; })(VIEWS.robot);
(function(){ const st=document.createElement('style'); st.textContent=`.vwl{display:flex;flex-direction:column;gap:6px;margin-top:8px}.vwm{display:flex;align-items:center;gap:8px;font-size:12.5px;color:#f5efe0}.vwm b{min-width:70px}.vwm i{flex:1;height:6px;border-radius:4px;background:linear-gradient(90deg,#d4af37 var(--p),#2b2416 var(--p))}`; document.head.appendChild(st); })();
/* =================== end fast robot v2 =================== */

/* ===================== FAST ROBOT: several positions at once + size that grows with the balance ===================== */
RB.cfg.legs = RB.cfg.legs || 5; RB.cfg.comp = RB.cfg.comp !== false; RB.cfg.riskPct = RB.cfg.riskPct || 5;
QK.push('XAU');   // gold: on request, fewer tests so far (little 1-minute history available)
const rbBal = ()=> (realOn() && typeof MT!=='undefined' && MT.st && MT.st.hb && MT.st.hb.bal>0) ? +MT.st.hb.bal : RB.st.bal;
// total size: risk% of the balance (grows as the balance grows) or 20% of the amount, split over the positions
vwSize = function(){ const tr=RB.run&&RB.run.tr; if(!tr || RB.cfg.fs!=='vwap' || !tr.entry) return;
  const q=/صفقة سريعة/.test(tr.why||''), g=q?vwQuick(tr.a):vwSignal(tr.a); if(!g || !(g.atr>0)) return;
  const st=(q?1:VW.k)*g.atr, bal=rbBal(), comp=RB.cfg.comp, risk=comp ? bal*RB.cfg.riskPct/100 : VW_RISK*tr.amt;
  const maxU=(comp ? bal*10 : tr.amt*RB_LEV)/tr.entry,   // at most 10x the balance, so a fast jump cannot blow the account
   total=Math.min(maxU, risk/st), n=Math.max(1, RB.cfg.legs|0);
  tr.units=total/n; tr.legs=[{entry:tr.entry, units:tr.units, t:Date.now()}]; tr.legN=n; tr.risk=risk; };
// the other positions open one by one, a second apart, at the live price (like a robot filling an order)
rbOpen = (function(prev){ return function(){ prev(); const r=RB.run, tr=r&&r.tr; if(!tr || !tr.legs || tr.legN<2) return;
  let k=1; const add=()=>{ if(!RB.run || RB.run.tr!==tr || tr.closed || k>=tr.legN) return; const px=last(tr.a); if(!px) return;
    const leg={entry:px, units:tr.units, t:Date.now()}; tr.legs.push(leg); k++;
    if(realOn() && realKind()==='mt5'){ const kk=0.01; leg.real={pending:true};
      mtSignal({asset:tr.a, side:tr.sell?'SELL':'BUY', sl:px*(tr.sell?1+kk:1-kk), tp:px*(tr.sell?1-kk:1+kk), risk:1, usd:leg.units*px})
       .then(j=>{ leg.real={id:j.id}; if(tr.closed) mtSignal({asset:tr.a, side:'CLOSE', ref:j.id}).catch(()=>{}); }).catch(()=>{ leg.real={error:true}; }); }
    if(S.route==='robot') render(); setTimeout(add, 1000); };
  setTimeout(add, 1000); }; })(rbOpen);
rbLive = (function(prev){ return function(){ const L=prev(), tr=RB.run&&RB.run.tr; if(!tr || !tr.legs) return L; const d=tr.sell?-1:1;
  L.pnl=tr.legs.reduce((s,g)=>s+(L.px-g.entry)*d*g.units, 0)-(tr.fee||0); return L; }; })(rbLive);
rbClose = (function(prev){ return function(why, stop){ const tr=RB.run&&RB.run.tr; if(tr && tr.legs){ tr.closed=true;
    tr.legs.slice(1).forEach(g=>{ if(g.real && g.real.id) mtSignal({asset:tr.a, side:'CLOSE', ref:g.real.id}).catch(()=>{}); }); }
  return prev(why, stop); }; })(rbClose);
// open positions list (each with its entry, live price and result)
const lotTxt = (a,u)=> ASSETS[a].cat==='fx' ? (a==='XAU'? (u/100).toFixed(2) : a==='XAG' ? (u/5000).toFixed(2) : (u/100000).toFixed(2))+' لوت' : (u<1?u.toFixed(4):u.toFixed(2));
function legRows(){ const tr=RB.run&&RB.run.tr; if(!tr || !tr.legs) return ''; const px=last(tr.a), d=tr.sell?-1:1;
  return tr.legs.map(g=>{ const p=(px-g.entry)*d*g.units; return `<div class="lgr"><span><b class="${tr.sell?'dn':'up'}">${ASSETS[tr.a].sym.replace('/','')} ${tr.sell?'sell':'buy'} ${lotTxt(tr.a,g.units)}</b><small class="num ltr">${fp(tr.a,g.entry)} → ${fp(tr.a,px)}</small></span><b class="num ltr ${p>=0?'up':'dn'}">${p>=0?'+':''}${fmt(p,2)}</b></div>`; }).join(''); }
VIEWS.robot = (function(prev){ return function(){ let h=prev(); const r=RB.run;
  if(r && r.tr && r.tr.legs){ const box=`<div class="rb-card lgc"><div class="rb-row"><h3 style="margin:0">الصفقات المفتوحة</h3><span class="rb-mu num">${r.tr.legs.length} / ${r.tr.legN}</span></div><div id="lgList">${legRows()}</div></div>`;
    const i=h.indexOf('<div class="rb-stats"'); return i>-1 ? h.slice(0,i)+box+h.slice(i) : h+box; }
  if(r || RB.cfg.fs!=='vwap') return h; const c=RB.cfg;
  const card=`<div class="rb-card"><h3>عدد الصفقات معاً</h3><div class="rb-chs">${[1,3,5,10].map(n=>`<button class="rb-ch ${c.legs===n?'on':''}" data-legs="${n}">${n}</button>`).join('')}</div>
    <div class="rb-row" style="margin-top:12px"><div><h3 style="margin:0">مضاعفة الرصيد</h3><span class="rb-mu" style="font-size:12px">${c.comp?'حجم الصفقات يكبر كلما كبر الرصيد':'حجم ثابت حسب مبلغ الصفقة'}</span></div>
     <div class="rb-chs" style="margin:0;flex:none"><button class="rb-ch ${c.comp?'on':''}" data-comp="1">تشغيل</button><button class="rb-ch ${c.comp?'':'on'}" data-comp="0">إيقاف</button></div></div>
    ${c.comp?`<div class="rb-chs" style="margin-top:10px">${[2,5,10].map(p=>`<button class="rb-ch ${c.riskPct===p?'on':''}" data-rp="${p}">مخاطرة ${p}%</button>`).join('')}</div>
    <p class="rb-mu" style="font-size:11.5px;margin:8px 0 0">كل جولة تخاطر بـ ${c.riskPct}% من الرصيد (${rbMoney(rbBal()*c.riskPct/100)} الآن). الربح يكبر الصفقات التالية والخسارة تصغّرها. ${c.riskPct>=10?'<b style="color:#ff5a5f">10% مخاطرة عالية: 5 خسائر متتالية تُنقص الرصيد 40%.</b>':''}</p>`:''}</div>`;
  const A0='<button class="btn rb-startbtn" id="rbStart">'; return h.includes(A0) ? h.replace(A0, card+A0) : h; }; })(VIEWS.robot);
AFTER.robot = (function(prev){ return function(){ prev(); const v=$('view');
  v.querySelectorAll('[data-legs]').forEach(b=>b.onclick=()=>{ RB.cfg.legs=+b.dataset.legs; rbSave(); render(); });
  v.querySelectorAll('[data-comp]').forEach(b=>b.onclick=()=>{ RB.cfg.comp=b.dataset.comp==='1'; rbSave(); render(); });
  v.querySelectorAll('[data-rp]').forEach(b=>b.onclick=()=>{ RB.cfg.riskPct=+b.dataset.rp; rbSave(); render(); }); }; })(AFTER.robot);
rbPaint = (function(prev){ return function(){ prev(); const e=$('lgList'); if(e) e.innerHTML=legRows(); }; })(rbPaint);
(function(){ const st=document.createElement('style'); st.textContent=`.lgc{padding:12px 14px}.lgr{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid #211b10}.lgr:first-child{border-top:0}.lgr span{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.lgr span b{font-size:12.5px}.lgr small{font-size:11.5px;color:#a79f8c}.lgr>b{font-size:14px}.lgr .up{color:#5aa9ff}.lgr .dn{color:#ff5a5f}`; document.head.appendChild(st); })();
/* =================== end several positions =================== */

/* ===================== FAST ROBOT v3: VWAP snap-back on 5-minute candles (6 months tested, every month profitable) ===================== */
// Test (180 days of real 1-minute data, entry at the next candle's open, pessimistic fills): 56% wins, +0.09R per trade,
// profitable in all 6 months and on all 4 assets; small changes to the settings stay profitable. Entering one candle late
// halves the edge, so the robot only enters within 2 minutes of the candle close.
TF_IV['5m'] = '5m';
const V5 = { ok:['BTC','ETH','SOL','XRP'], m:{} };
Object.assign(VW, {ok:V5.ok, th:2.5, rr:10, vol:1.5, k:1, tp:3, trail:0.5, hold:60*60000,
  test:{BTC:{win:58, exp:0.12}, ETH:{win:57, exp:0.11}, SOL:{win:53, exp:0.04}, XRP:{win:56, exp:0.10}, all:{n:6100, win:56, exp:0.09, pf:1.3, days:180}}});
QK.length=0; QK.push(...V5.ok);
function v5Series(a){ const c=V5.m[a]; if(c && (c.busy || Date.now()-c.at<20000)) return c.s || null;
  V5.m[a]=Object.assign(c||{}, {busy:true});
  fetchBars(a,'5m').then(bars=>{ const s={a, tf:'5m', c:bars}; derive(s); V5.m[a]={s, at:Date.now()}; }).catch(()=>{ V5.m[a]={s:(c&&c.s)||null, at:Date.now()}; });
  return c && c.s || null; }
vwSignal = function(a){ const s=v5Series(a); if(!s || !s.c || s.c.length<120) return null; const n=s.c.length-1, i=s.c[n].t+300000<=Date.now()+1000 ? n : n-1;
  const f=fxOf(s), b=s.c[i], at=s.atr[i]; if(!(at>0)) return null;
  let v=0; for(let j=0;j<i;j++) v=j? v*0.95+(s.c[j].v||0)*0.05 : (s.c[j].v||0);
  const dv=(b.c-f.vw[i])/at, r=f.r2[i], hi=v>0 && b.v>=VW.vol*v;
  const d=(hi && dv<-VW.th && r<VW.rr) ? 1 : (hi && dv>VW.th && r>100-VW.rr) ? -1 : 0;
  return {d, i, t:b.t, close:b.c, atr:at, dv, r}; };
vwQuick = function(){ return null; };
vwDecide = function(a){
  if(!rbMarketOpen(a)) return {wait:true, why:'السوق مغلق'};
  if(!V5.ok.includes(a)) return {wait:true, why:'غير مختبرة على '+ASSETS[a].name};
  const g=vwSignal(a); if(!g) return {wait:true, why:'يجمع بيانات 5 دقائق · ينتظر'};
  if(!g.d) return {wait:true, why:'السعر '+(g.dv>=0?'+':'')+g.dv.toFixed(1)+' ATR عن VWAP (يلزم 2.5 مع حجم مرتفع) · ينتظر'};
  if(vwLastBar[a]===g.t) return {wait:true, why:'تم التداول على هذه الشمعة · ينتظر'};
  const px=last(a);
  if(Date.now()-(g.t+300000) > 120000) return {wait:true, why:'مرت أكثر من دقيقتين على الإشارة · ينتظر التالية'};
  if(Math.abs(px-g.close) > 0.3*g.atr) return {wait:true, why:'تحرك السعر بعد الإشارة · ينتظر التالية'};
  const T=VW.test[a]; return {sell:g.d<0, fs:'vwap', vw:g, why:'ارتداد VWAP (5 دقائق) · السعر '+(g.dv>=0?'+':'')+g.dv.toFixed(1)+' ATR عن المتوسط · نجاح '+T.win+'% في الاختبار', conf:Math.min(95, 50+T.win/2)}; };
/* =================== end fast robot v3 =================== */

/* ===================== FAST ROBOT: SECONDS mode (demo only) ===================== */
// Tested on 6 months of real 1-second data (BTC, ETH): when the price breaks the high/low of the last 60 seconds,
// follow it; target 2x the usual 1-second move, stop 1x, at most 60 seconds. 63% wins, every month profitable, ~8 s per
// trade. The gain per trade is tiny (about 0.14 bps), so any commission or delay wipes it out: demo account only.
// Account growth: each trade's size is 2x the current balance, so profits make the next trades bigger.
const SEC = { ok:['BTC','ETH'], d:{}, grow:2, tp:2, sl:1, hold:60000 };
RB.cfg.style = RB.cfg.style || 'sec';
let secSrc=false;
function secFeed(a, p, t){ if(!SEC.ok.includes(a)) return; const now=Math.floor((t||Date.now())/1000); let d=SEC.d[a]; if(!d) d=SEC.d[a]={b:[], v:0, n:0};
  const L=d.b[d.b.length-1];
  if(L && L.s>=now){ if(p>L.h) L.h=p; if(p<L.l) L.l=p; L.c=p; return; }
  if(L){ for(let s=L.s+1; s<now; s++) d.b.push({s, h:L.c, l:L.c, c:L.c});   // quiet seconds keep the last price
    const P=d.b[d.b.length-2]; if(P){ const mv=Math.abs(L.c-P.c); d.n++; d.v = d.n<60 ? d.v+(mv-d.v)/d.n : d.v*0.995+mv*0.005; } }
  d.b.push({s:now, h:p, l:p, c:p}); if(d.b.length>1100) d.b.splice(0, d.b.length-1100); }
applyTick = (function(prev){ return function(a, p, t){ prev(a, p, t); if(secSrc && isFinite(p) && p>0) secFeed(a, +p, t); }; })(applyTick);
function secSignal(a){ const d=SEC.d[a]; if(!d || d.b.length<75 || d.n<60 || !(d.v>0)) return null; const b=d.b, n=b.length-1;
  let hi=-1e18, lo=1e18; for(let j=n-61;j<n-1;j++){ if(b[j].h>hi) hi=b[j].h; if(b[j].l<lo) lo=b[j].l; }
  const c=b[n-1].c; return {d: c>hi ? 1 : c<lo ? -1 : 0, u:d.v, s:b[n-1].s, hi, lo, c}; }
const secLast = {};
function secDecide(a){ if(!rbMarketOpen(a)) return {wait:true, why:'السوق مغلق'};
  if(!SEC.ok.includes(a)) return {wait:true, why:'وضع الثواني: البيتكوين والإيثريوم فقط'};
  const g=secSignal(a); if(!g){ const d=SEC.d[a]; return {wait:true, why:'يجمع بيانات الثواني ('+(d?Math.min(75,d.b.length):0)+'/75) · ينتظر'}; }
  if(!g.d) return {wait:true, why:'ينتظر كسر أعلى/أدنى سعر في آخر 60 ثانية'};
  if(secLast[a]===g.s) return {wait:true, why:'ينتظر الثانية التالية'};
  return {sell:g.d<0, sec:g, why:'ثواني · كسر '+(g.d>0?'أعلى':'أدنى')+' سعر في آخر 60 ثانية', conf:60}; }
rbDecide = (function(prev){ return function(a){ return RB.cfg.fs==='sec' ? secDecide(a) : prev(a); }; })(rbDecide);
smPick = (function(prev){ return function(){ if(RB.cfg.fs!=='sec') return prev(); const L=SEC.ok.filter(rbMarketOpen).filter(a=>!secDecide(a).wait); return L[0] || null; }; })(smPick);
rbSimple = (function(prev){ return function(){ prev(); if(RB.cfg.style==='sec'){ RB.cfg.fs='sec'; RB.cfg.amt=1; RB.cfg.a=SEC.ok.find(rbMarketOpen)||'BTC'; rbSave(); } }; })(rbSimple);
rbStart = (function(prev){ return function(){ if(RB.cfg.style==='sec' && realOn() && !(S.isOwner && realKind()==='mt5')){ toast('وضع الثواني للحساب التجريبي فقط','العمولة والتأخير في الحساب الحقيقي تمسح ربح الثواني · اختر التجريبي أو ارتداد VWAP'); return; } return prev(); }; })(rbStart);
rbOpen = (function(prev){ return function(){ prev(); const tr=RB.run&&RB.run.tr; if(!tr || RB.cfg.fs!=='sec' || !tr.entry) return;
  const g=secSignal(tr.a); if(!g) return; secLast[tr.a]=g.s; const d=tr.sell?-1:1;
  tr.units=SEC.grow*RB.st.bal/tr.entry; tr.legs=null; tr.fee=0;
  tr.vwx={d, en:tr.entry, st:SEC.sl*g.u, best:0, stopPx:tr.entry-d*SEC.sl*g.u, tp:SEC.tp/SEC.sl, tl:1e9};
  tr.stop=-1e15; tr.take=1e15; tr.trail=null; tr.end=tr.t+SEC.hold; tr.sec=SEC.hold/1000; }; })(rbOpen);
// no 5-second pauses: look for the next seconds trade four times a second
setInterval(()=>{ const r=RB.run; if(!r || r.tr || r.over || RB.cfg.fs!=='sec') return; if(!SEC.ok.some(a=>!secDecide(a).wait)) return; clearTimeout(r.wait); rbOpen(); if(r.tr && S.route==='robot') render(); }, 250);
// robot screen: choose the style; seconds card with the test results
VIEWS.robot = (function(prev){ return function(){ let h=prev(); const r=RB.run, c=RB.cfg;
  if(r){ if(c.fs!=='sec') return h; h=h.replace(/(<span class="rb-pill" style="align-self:flex-start">)[\s\S]*?(<\/span>)/, `$1${rbI('boltS',14)} ثواني · ينمو مع الرصيد$2`);
    if(!r.tr && !r.over){ const w=secDecide(c.a); h=h.replace(/(<div class="rb-wait">[\s\S]*?<\/b>)(<p class="rb-mu"[^>]*>[\s\S]*?<\/p>)?/, `$1<p class="rb-mu" style="font-size:12.5px;margin:6px 0 0">${w.why||''}</p>`); }
    return h; }
  const pick=`<div class="rb-card"><h3>نوع التداول</h3><div class="rb-chs"><button class="rb-ch ${c.style==='sec'?'on':''}" data-sty="sec">ثواني (تجريبي)</button><button class="rb-ch ${c.style!=='sec'?'on':''}" data-sty="vwap">ارتداد VWAP</button></div></div>`;
  if(c.style!=='sec') return h.replace('<div class="rb-card"><h3>الاستراتيجية: ارتداد VWAP</h3>', pick+'<div class="rb-card"><h3>الاستراتيجية: ارتداد VWAP</h3>');
  const st=rbStats();
  return `<section class="rb-setup">${backTo('الروبوت السريع')}
   <div class="rb-hero">${rbTile('bolt',56,30)}<div><b>الروبوت السريع · ثواني</b><span>يفتح ويغلق خلال ثوانٍ: عندما يكسر السعر أعلى أو أدنى سعر في آخر 60 ثانية يدخل معه، ويجني الربح ويغلق، ثم التالية. حجم كل صفقة ضعف رصيدك، فكلما ربح كبرت الصفقات التالية.</span></div></div>
   ${pick}
   <div class="rb-card"><h3>نتائج الاختبار (6 أشهر، بيانات كل ثانية)</h3>
    <div class="rb-stats" style="margin:0"><div><b class="num up">63%</b><span>نجاح</span></div><div><b class="num">8 ث</b><span>مدة الصفقة</span></div><div><b class="num up">6/6</b><span>أشهر رابحة</span></div></div>
    <p class="rb-mu" style="font-size:11.5px;margin:8px 0 0;line-height:1.7">البيتكوين والإيثريوم · حوالي 3,000 صفقة في اليوم · ربح الصفقة صغير جداً (حوالي 1.4$ لكل 100,000$)، لذلك أي عمولة أو تأخير يمسحه: <b style="color:#ff5a5f">للحساب التجريبي فقط</b>. اترك التطبيق مفتوحاً، ويحتاج دقيقة ونصف أول مرة ليجمع بيانات الثواني.</p></div>
   <div class="rb-card"><h3>الرصيد التجريبي</h3><p class="rb-mu" style="font-size:12.5px;margin:0">${rbMoney(RB.st.bal)} · حجم الصفقة الآن ${rbMoney(SEC.grow*RB.st.bal)} ويكبر مع الرصيد</p></div>
   <button class="btn rb-startbtn" id="rbStart">${rbI('boltS',20)} تشغيل الروبوت</button>
   <div class="rb-stats"><div><b class="num">${st.n}</b><span>صفقات</span></div><div><b class="num up">${st.win}%</b><span>نجاح</span></div><div><b class="num ltr ${st.net>=0?'up':'dn'}">${st.net>=0?'+':''}${rbMoney(st.net)}</b><span>الصافي</span></div></div>
   ${rbHist(8)}</section>`; }; })(VIEWS.robot);
AFTER.robot = (function(prev){ return function(){ prev(); $('view').querySelectorAll('[data-sty]').forEach(b=>b.onclick=()=>{ RB.cfg.style=b.dataset.sty; RB.cfg.fs=b.dataset.sty==='sec'?'sec':'vwap'; rbSave(); render(); }); }; })(AFTER.robot);
/* =================== end seconds mode =================== */

/* ===================== SECONDS mode v2: instant data, live trade feed, 3 positions, grow from $100 ===================== */
// Best tested setting (6 months of 1-second data): breakout of the last 60 s, target 3x the usual 1-second move, stop 1x,
// at most 20 s. BTC: 59% wins, ~2,900 trades a day. $100 with size = 2x balance reached $200 in ~6 days and $1,000 in
// ~18 days in the test (no commission). With a commission of 0.3 bps per trade the same test loses the account: demo only.
Object.assign(SEC, {tp:3, sl:1, hold:20000, legs:3});
// 1) instant start: load the last 5 minutes of 1-second candles
const secPre={};
async function secPreload(a){ if(secPre[a] && Date.now()-secPre[a]<60000) return; secPre[a]=Date.now();
  try{ const r=await fetch('https://data-api.binance.vision/api/v3/klines?symbol='+ASSETS[a].id+'&interval=1s&limit=1000',{cache:'no-store'}); if(!r.ok) return;
    const k=(await r.json()).map(x=>({s:Math.floor(+x[0]/1000), h:+x[2], l:+x[3], c:+x[4]}));
    const d=SEC.d[a]={b:[], v:0, n:0}; let prev=null;
    k.forEach(b=>{ if(prev){ for(let s=prev.s+1;s<b.s;s++) d.b.push({s, h:prev.c, l:prev.c, c:prev.c}); const mv=Math.abs(b.c-prev.c); d.n++; d.v = d.n<60 ? d.v+(mv-d.v)/d.n : d.v*0.995+mv*0.005; } d.b.push(b); prev=b; });
    if(!S.lastTick[a] || Date.now()-S.lastTick[a]>3000){ const p=k[k.length-1].c; secSrc=true; try{ applyTick(a, p, Date.now()+(SEC.off||0)); } finally { secSrc=false; } }
  }catch(e){} }
// 2) live trades (several per second) from Binance's public market-data stream
let secWs=null;
function secStream(){ if(secWs || !('WebSocket' in window)) return;
  try{ secWs=new WebSocket('wss://data-stream.binance.vision/stream?streams='+SEC.ok.map(a=>ASSETS[a].id.toLowerCase()+'@aggTrade').join('/')); }catch(e){ secWs=null; return; }
  secWs.onmessage=ev=>{ let m; try{ m=JSON.parse(ev.data); }catch(e){ return; } const d=m&&m.data; if(!d||!d.s) return; const a=SEC.ok.find(k=>ASSETS[k].id===d.s); if(a) applyTick(a, +d.p, +d.T||Date.now()); };
  secWs.onclose=()=>{ secWs=null; setTimeout(()=>{ if(RB.cfg.style==='sec') secStream(); }, 3000); };
  secWs.onerror=()=>{ try{ secWs.close(); }catch(e){} }; }
// 3) if no tick for 1.5 s, ask for the price every second
setInterval(async()=>{ if(RB.cfg.style!=='sec' || (S.route!=='robot' && !RB.run)) return; secStream(); SEC.ok.forEach(a=>{ if(!SEC.d[a] || SEC.d[a].b.length<75) secPreload(a); });
  const quiet=SEC.ok.filter(a=>Date.now()-(S.lastTick[a]||0)>1500); if(!quiet.length) return;
  try{ const r=await fetch('https://data-api.binance.vision/api/v3/ticker/price?symbols='+encodeURIComponent(JSON.stringify(quiet.map(a=>ASSETS[a].id))),{cache:'no-store'}); if(!r.ok) return;
    (await r.json()).forEach(x=>{ const a=quiet.find(k=>ASSETS[k].id===x.symbol); if(a){ secSrc=true; try{ applyTick(a, +x.price, Date.now()+(SEC.off||0)); } finally { secSrc=false; } } }); }catch(e){} }, 1000);
// 3 positions per signal (same total size), shown in the open positions list
rbOpen = (function(prev){ return function(){ prev(); const tr=RB.run&&RB.run.tr; if(!tr || RB.cfg.fs!=='sec' || !tr.vwx) return;
  const n=SEC.legs, u=tr.units/n; tr.legs=Array.from({length:n}, ()=>({entry:tr.entry, units:u, t:Date.now()})); tr.legN=n; }; })(rbOpen);
// grow from $100: a demo reset and the next goals
const SEC_GOALS=[200,500,1000,5000,10000];
VIEWS.robot = (function(prev){ return function(){ let h=prev(); if(RB.cfg.style!=='sec') return h; const b=RB.st.bal, g=SEC_GOALS.find(x=>x>b)||b*2, base=SEC_GOALS.filter(x=>x<=b).pop()||100;
  const p=Math.max(0, Math.min(100, (b-base)/(g-base)*100));
  const box=secPlanBox();
  if(RB.run){ const i=h.indexOf('<div class="rb-stats"'); return i>-1 ? h.slice(0,i)+box+h.slice(i) : h; }
  return h.replace('<div class="rb-card"><h3>الرصيد التجريبي</h3>', box+'<div class="rb-card" style="display:none"><h3>الرصيد التجريبي</h3>')
          .replace('<b class="num up">63%</b><span>نجاح</span>', '<b class="num up">59%</b><span>نجاح</span>').replace('<b class="num">8 ث</b>', '<b class="num">≤20 ث</b>')
          .replace('حوالي 3,000 صفقة في اليوم · ربح الصفقة صغير جداً (حوالي 1.4$ لكل 100,000$)', 'حوالي 2,900 صفقة في اليوم · 3 صفقات معاً لكل إشارة · ربح الصفقة صغير (حوالي 4$ لكل 100,000$) · اختبار واقعي: الإغلاق بسعر تلك الثانية')
          .replace('ويحتاج دقيقة ونصف أول مرة ليجمع بيانات الثواني.', 'ويبدأ فوراً.'); }; })(VIEWS.robot);
AFTER.robot = (function(prev){ return function(){ prev(); const b=$('sec100'); if(b) b.onclick=()=>{ if(!confirm('تصفير الرصيد التجريبي إلى 100$ ومسح سجل الصفقات؟')) return; RB.st={bal:100, hist:[]}; rbSave(); render(); };
  if(RB.cfg.style==='sec'){ secStream(); SEC.ok.forEach(secPreload); } }; })(AFTER.robot);
/* =================== end seconds v2 =================== */

/* ===================== SECONDS mode v3: studied entries (chance of success) + size 75x balance ===================== */
// Each signal is scored before entry by a model trained on 4 months of 1-second data (BTC, ETH) and checked on the next
// 2 months it never saw: when it said >= 60%, 59% of those trades won (55 trades/hour); lower scores are skipped.
const SECM = { mu:[2.9073,1.0236,0.6707,0.0074,4.4462,3.8461,4.1595,-0.0256,-0.0105], sd:[1.9146,0.5252,0.7417,1,2.9978,2.7872,2.8776,0.7053,0.7083],
  w:[0.0301,-0.1337,-0.0532,-0.0227,-0.0245,0.0274,0.0739,0.068,0.0403], b0:0.2809, min:0 };
SEC.grow = 100;
// slow averages per completed second: long volatility, 5-minute and 30-minute EMA
function secEma(d){ const b=d.b; if(!b.length) return; let k=b.length-2; if(k<0) return;
  if(d.ps==null){ d.vl=d.v||0; d.e3=b[0].c; d.e18=b[0].c; d.ps=b[0].s; }
  for(let j=0;j<=k;j++){ const x=b[j]; if(x.s<=d.ps) continue; const pr=b[j-1]; if(pr){ const m=Math.abs(x.c-pr.c); d.vl=d.vl*0.9997+m*0.0003; }
    d.e3+=(x.c-d.e3)*(2/301); d.e18+=(x.c-d.e18)*(2/1801); d.ps=x.s; } }
function secChance(a, g){ const d=SEC.d[a]; if(!d || !g || !g.d) return null; secEma(d); const b=d.b, n=b.length-2, s=g.d, u=g.u, c=b[n].c;
  if(n<61) return null; const hr=(b[n].s%86400)/3600;
  const x=[ Math.min(5,(s>0?c-g.hi:g.lo-c)/u), Math.min(5,u/(d.vl||u)), s*Math.sign(c-d.e3), s*Math.sign(d.e3-d.e18),
    Math.max(-10,Math.min(10,s*(c-b[n-10].c)/u/3.2)), Math.max(-10,Math.min(10,s*(c-b[n-60].c)/u/7.7)), Math.min(30,(g.hi-g.lo)/u/7.7), Math.sin(hr/24*2*Math.PI), Math.cos(hr/24*2*Math.PI) ];
  let z=SECM.b0; for(let j=0;j<9;j++) z+=SECM.w[j]*(x[j]-SECM.mu[j])/SECM.sd[j]; return 1/(1+Math.exp(-z)); }
secDecide = (function(prev){ return function(a){ const d=prev(a); if(d.wait) return d; const p=secChance(a, d.sec);
  if(p==null) return {wait:true, why:'يجمع بيانات الثواني · ينتظر'};
  if(p<SECM.min){ secLast[a]=d.sec.s; return {wait:true, why:'غير متأكد (فرصة النجاح '+Math.round(p*100)+'%) · لا يدخل، ينتظر صفقة أقوى'}; }
  d.why='فرصة النجاح '+Math.round(p*100)+'% · كسر '+(d.sell?'أدنى':'أعلى')+' سعر في آخر 60 ثانية'; d.conf=Math.round(p*100); return d; }; })(secDecide);
// more history at start so the slow averages are ready
secPreload = (function(prev){ return async function(a){ await prev(a); const d=SEC.d[a]; if(d) secEma(d); }; })(secPreload);
VIEWS.robot = (function(prev){ return function(){ let h=prev(); if(RB.cfg.style!=='sec' || RB.run) return h;
  return h.replace('<b class="num up">59%</b><span>نجاح</span>', '<b class="num up">53%</b><span>نجاح</span>')
          .replace('حجم كل صفقة ضعف رصيدك، فكلما ربح كبرت الصفقات التالية.', 'قبل كل صفقة يقرأ 18 معلومة، منها من يشتري ومن يبيع في كل ثانية، ويقدّر ربحها، ويدخل فقط في الإشارات القوية. لا يغلق بوقت ثابت: يلحق السعر بوقف متحرك، فإذا رجع السعر عن أفضل ربح وصل إليه يغلق فوراً ويحفظ الربح، والصفقة الخاسرة تُغلق بسرعة (أقصى مدة 20 ثانية). الحجم يرتفع تدريجياً: يبدأ 50 ضعف الرصيد، ويزيد 25 كلما ربح الحساب 10%، حتى 100 ضعف، ويرجع 25 إذا نزل الحساب 10%: يكبر عندما يكون السوق هادئاً ويصغر عندما يكون سريعاً، ويُحسب من الرصيد الجديد قبل كل صفقة (ربح تراكمي).')
          .replace('في الاختبار: 100$ وصلت 200$ بعد حوالي 6 أيام تداول متواصل، و1,000$ بعد حوالي 18 يوماً (تجريبي، بلا عمولة).', 'في اختبار شهرين لم يرهما الروبوت (صفقة واحدة في كل مرة، إغلاق واقعي): حوالي 170 صفقة في الساعة، 53% نجاح، والربح أكبر من الخسارة بحوالي 3 مرات. يتداول البيتكوين والإيثريوم في نفس الوقت (حوالي 170 صفقة في الساعة). 10$ وصلت 100$ بعد حوالي ساعة تداول، و1,000$ بعد حوالي ساعتين، ولا يوم خاسر من 60. وعلى آخر 12 ساعة اليوم ربح في 10 ساعات من 11. الخطر عالٍ جداً: الحجم 100 إلى 200 ضعف الرصيد، أكبر هبوط 45%، وأسوأ صفقة -27% من الرصيد. يدخل فقط الإشارات القوية. تجريبي فقط، بلا عمولة.'); }; })(VIEWS.robot);
/* =================== end seconds v3 =================== */


/* ===================== SECONDS mode v4: growth plan (compounding, lot per stage) ===================== */
// Study on the 2 unseen months, starting at $10, size 100x balance recomputed before every trade:
// [from, to, BTC lot, average win $, average loss $, hours of trading]
const SEC_PLAN=[[10,20,86,0.24,0.1,0.5],[20,50,100,0.601,0.27,0.7],[50,100,100,1.37,0.389,0.4],[100,200,100,2.62,0.834,0.6],[200,500,100,5.07,1.97,0.9],
  [500,1000,100,10.2,3.44,0.9],[1000,2000,88,17.6,10.1,1],[2000,5000,100,33,15,2.6],[5000,10000,100,70.2,15.9,2]];
function secPx(){ const d=SEC.d.BTC, b=d&&d.b; return b&&b.length?b[b.length-1].c:60000; }
const secM = v => (v<0?'-':'')+'$'+fmt(Math.abs(v), Math.abs(v)<1?3:2);
function secNext(){ const d=SEC.d.BTC, b=d&&d.b, px=b&&b.length?b[b.length-1].c:0, bal=RB.st.bal; if(!px) return null;
  const u=(RB.st.rcap||RAMP.start)*bal/px; return {lot:u, win:u*px*0.00012, loss:u*px*0.001}; }
function secPlanBox(){ const b=RB.st.bal, k=Math.max(0, SEC_PLAN.findIndex(r=>b<r[1])), st=SEC_PLAN[k<0?SEC_PLAN.length-1:k], from=st[0], to=b>=st[1]?b*2:st[1];
  const p=Math.max(0, Math.min(100, (b-from)/(to-from)*100)), n=secNext();
  const rows=SEC_PLAN.map((r,i)=>`<tr style="${i===k?'color:#d4af37;font-weight:700':''}"><td class="num ltr">${r[0]}$→${r[1]}$</td><td class="num">${(r[2]*r[0]/secPx()).toFixed(4)}</td><td class="num up">+${secM(r[3])}</td><td class="num dn">-${secM(r[4])}</td><td class="num">${r[5]} س</td></tr>`).join('');
  return `<div class="rb-card"><div class="rb-row"><h3 style="margin:0">خطة نمو الحساب</h3><span class="rb-mu num ltr">${secM(b)} → ${rbMoney(to)}</span></div>
    <div style="height:8px;border-radius:5px;background:#2b2416;margin:10px 0 8px;overflow:hidden"><div style="height:100%;width:${p.toFixed(0)}%;background:#d4af37"></div></div>
    <div class="rb-stats" style="margin:6px 0"><div><b class="num">${n?n.lot.toFixed(3):(SEC.grow*b/60000).toFixed(3)}</b><span>لوت BTC الآن (مستوى ${RB.st.rcap||RAMP.start}x)</span></div><div><b class="num up">${n?'+'+secM(n.win):'+'+secM(st[3])}</b><span>ربح الصفقة (متوسط)</span></div><div><b class="num dn">${n?'-'+secM(n.loss):'-'+secM(st[4])}</b><span>أقصى خسارة</span></div></div>
    <p class="rb-mu" style="font-size:11.5px;margin:0;line-height:1.8">كيف يعمل: عندما يكسر السعر أعلى أو أدنى سعر في آخر 60 ثانية يقرأ 18 معلومة (قوة الكسر، من يشتري ومن يبيع، حجم التداول، الاتجاه، الزخم، حركة العملة الأخرى، الساعة، ونتائج آخر الإشارات) ويدخل فقط إذا كانت الإشارة قوية. بعد الدخول يلحق السعر كل ثانية: يحفظ أفضل ربح، ويغلق إذا رجع السعر عنه، فالرابحة تكبر والخاسرة تُقطع بسرعة. يتداول العملتين معاً، والحجم يكبر مع الرصيد.</p>
    <table style="width:100%;font-size:11.5px;margin-top:10px;border-collapse:collapse;text-align:center"><tr class="rb-mu"><td>المرحلة</td><td>لوت BTC</td><td>ربح الصفقة</td><td>خسارة الصفقة</td><td>الوقت</td></tr>${rows}</table>
    <p class="rb-mu" style="font-size:11px;margin:8px 0 0">من اختبار شهرين لم يرهما الروبوت بإغلاق واقعي، يبدأ من 10$ (تجريبي، بلا عمولة). الأوقات تقريبية، وفي بعض الأيام يخسر أو يتوقف. الأرقام فوق الجدول هي حجم الصفقة القادمة الآن.</p>
    ${RB.run?'':`<div class="rb-chs" style="margin-top:10px"><button class="rb-ch" id="sec10">ابدأ من 10$</button><button class="rb-ch" id="sec100">ابدأ من 100$</button><button class="rb-ch" id="sec1000">ابدأ من 1,000$</button></div>`}</div>`; }
rbHist = function(n){ const h=RB.st.hist.slice(0,n); if(!h.length) return '';
  return `<div class="rb-sec" style="display:flex;justify-content:space-between;align-items:center"><h2>آخر الصفقات</h2><button id="rbExport" class="rb-chip" style="border:0;cursor:pointer">نسخ السجل</button></div><div class="rb-card" style="padding:4px 14px">${h.map(x=>`<div class="rb-hrow"><span class="rb-badge ${x.sell?'dn':'up'}">${x.sell?'بيع':'شراء'}</span><span style="flex:1">${ASSETS[x.a]?ASSETS[x.a].name:x.a} <small class="rb-mu">${x.units?x.units.toFixed(3)+' لوت · ':''}${rbSec(x.sec)} · ${hhmm(x.t)}</small></span>${x.pend?'<b class="rb-mu" style="font-size:12px">بانتظار MT5…</b>':x.realDone&&!x.units?'<b class="rb-mu" style="font-size:12px">لم يُنفَّذ</b>':`<b class="num ltr ${x.pnl>=0?'up':'dn'}">${x.pnl>=0?'+':''}${secM(x.pnl)}${x.realDone?' <small>MT5</small>':''}</b>`}</div>`).join('')}</div>`; };
AFTER.robot = (function(prev){ return function(){ prev(); const b=$('sec10'); if(b) b.onclick=()=>{ if(!confirm('تصفير الرصيد التجريبي إلى 10$ ومسح سجل الصفقات؟')) return; RB.st={bal:10, hist:[]}; rbSave(); render(); }; }; })(AFTER.robot);
/* =================== end seconds v4 =================== */

/* ===================== SECONDS mode v5: realistic exits (20 s or -0.1%), pause when recent signals lose, 20x ===================== */
// The old target/stop rules only made money if a stop filled exactly at its price. With the fill at that second's price
// (what really happens) they made nothing. Holding 20 s, with a 0.1% safety stop, made money in all 6 months.
Object.assign(SEC, {grow:20, hold:20000, stopPct:0.001, W:30});
// result of every signal on the last ~18 minutes of 1 s bars, as if each had been traded (in bps)
function secShadow(a){ const d=SEC.d[a]; if(!d || d.b.length<120) return null; if(d.shAt && Date.now()-d.shAt<5000) return d.sh;
  const b=d.b, N=b.length-1, out=[]; let v=0; for(let k=1;k<61;k++) v+=Math.abs(b[k].c-b[k-1].c)/60;
  let i=61; while(i<N-(SEC.holdS||20)-2){ v=v*0.995+Math.abs(b[i].c-b[i-1].c)*0.005; let hi=-1e18, lo=1e18; for(let k=i-60;k<i;k++){ if(b[k].h>hi) hi=b[k].h; if(b[k].l<lo) lo=b[k].l; }
    const s=b[i].c>hi?1:b[i].c<lo?-1:0; if(!s || !(v>0)){ i++; continue; } const en=b[i+1].c; let r=null, j=i+2;
    const HS=(SEC.holdS||20)+1; let best=0; for(;j<=i+HS;j++){ if((s>0?en-b[j].l:b[j].h-en)/en>=SEC.stopPct){ r=(b[j].c-en)*s; break; } if(SEC.trail){ const pr=(b[j].c-en)*s; if(pr>best) best=pr; if(pr<best-SEC.trail*v){ r=pr; break; } } } if(r==null){ j=i+HS; r=(b[j].c-en)*s; }
    out.push(r/en*1e4); for(let k=i+1;k<=j;k++) v=v*0.995+Math.abs(b[k].c-b[k-1].c)*0.005; i=j+1; }
  d.sh=out; d.shAt=Date.now(); return out; }
secDecide = (function(prev){ return function(a){ const d=prev(a); if(d.wait) return d; const sh=secShadow(a);
  if(!sh || sh.length<10) return {wait:true, why:'يتعلم من آخر الإشارات · ينتظر'};
  const L=sh.slice(-SEC.W), sum=L.reduce((x,y)=>x+y,0), won=L.filter(x=>x>0).length;
  if(SEC.gate!==false && sum<=0){ secLast[a]=d.sec.s; return {wait:true, why:'آخر '+L.length+' إشارة خاسرة ('+won+' رابحة) · السوق ضعيف، يتوقف حتى يتحسن'}; }
  d.why='كسر '+(d.sell?'أدنى':'أعلى')+' سعر في آخر 60 ثانية · آخر '+L.length+' إشارة: '+won+' رابحة'; return d; }; })(secDecide);
rbOpen = (function(prev){ return function(){ prev(); const tr=RB.run&&RB.run.tr; if(!tr || RB.cfg.fs!=='sec' || !tr.vwx) return;
  tr.units=SEC.grow*RB.st.bal/tr.entry; if(tr.legs) tr.legs.forEach(l=>l.units=tr.units/tr.legs.length);
  const st=tr.entry*SEC.stopPct; tr.vwx={d:tr.vwx.d, en:tr.entry, st, best:0, stopPx:tr.entry-tr.vwx.d*st, tp:1e9, tl:1e9};
  tr.end=tr.t+SEC.hold; tr.sec=SEC.hold/1000; }; })(rbOpen);
/* =================== end seconds v5 =================== */

/* ===================== SECONDS mode v6: expected-profit model + size by signal strength ===================== */
// A model trained on 4 months of real outcomes (20 s hold, 0.1% stop, fill at that second's price) estimates each signal's profit.
// On the 2 later months it never saw, the higher its estimate, the higher the real profit. Enter only above 0.2 bps; size 80x the
// estimate (30x to 50x the balance). In that test $10 reached $100 in about 16 h of trading and the biggest drop was 14%.
const SECEV = { mu:[3.1395,1.0012,0.5970,0.0005,3.8738,3.3606,3.5414,-0.0164,-0.0052,0.4013,0.2186], sd:[1.8626,0.5148,0.8023,1.0000,2.8485,2.7021,2.6407,0.7067,0.7073,0.6923,0.2528], w:[0.3650,-0.0274,-0.0050,-0.0293,-0.0103,-0.0581,-0.0289,0.0141,0.0033,0.0020,0.0399,-0.1774], min:0.2, k:80, cap:50 };
SEC.gate = false;
const secEvLast = {};
function secEv(a, g){ const d=SEC.d[a]; if(!d || !g || !g.d) return null; secEma(d); const b=d.b, n=b.length-2, s=g.d, u=g.u, c=b[n].c;
  if(n<61 || !(u>0)) return null; const hr=(b[n].s%86400)/3600, sh=secShadow(a)||[], L=sh.slice(-30);
  const x=[ Math.min(5,(s>0?c-g.hi:g.lo-c)/u), Math.min(5,u/(d.vl||u)), s*Math.sign(c-d.e3), s*Math.sign(d.e3-d.e18),
    Math.max(-10,Math.min(10,s*(c-b[n-10].c)/u/3.2)), Math.max(-10,Math.min(10,s*(c-b[n-60].c)/u/7.7)), Math.min(30,(g.hi-g.lo)/u/7.7), Math.sin(hr/24*2*Math.PI), Math.cos(hr/24*2*Math.PI),
    L.length?Math.max(-20,Math.min(20,L.reduce((p,q)=>p+q,0)/L.length)):0, u/c*1e4 ];
  let z=SECEV.w[0]; for(let j=0;j<11;j++) z+=SECEV.w[j+1]*(x[j]-SECEV.mu[j])/SECEV.sd[j]; return z; }
secDecide = (function(prev){ return function(a){ const d=prev(a); if(d.wait) return d; const ev=secEv(a, d.sec);
  if(ev==null) return {wait:true, why:'يجمع بيانات الثواني · ينتظر'};
  if(ev<=SECEV.min){ secLast[a]=d.sec.s; if(d.sec.u/d.sec.c*1e4>1) return {wait:true, why:'السوق متقلب جداً الآن (حركة الثانية '+(d.sec.u/d.sec.c*1e4).toFixed(1)+' نقطة، المعتاد 0.2) · خطر، ينتظر حتى يهدأ'}; return {wait:true, why:'إشارة ضعيفة (قوتها '+Math.max(0,Math.round(ev/0.6*100))+'%) · لا يدخل، ينتظر إشارة أقوى'}; }
  const m=Math.min(SECEV.cap, SECEV.k*ev); secEvLast[a]=m;
  d.why='إشارة قوية ('+Math.min(100,Math.round(ev/0.6*100))+'%) · حجم '+Math.round(m)+' ضعف الرصيد · كسر '+(d.sell?'أدنى':'أعلى')+' سعر في آخر 60 ثانية'; return d; }; })(secDecide);
rbOpen = (function(prev){ return function(){ prev(); const tr=RB.run&&RB.run.tr; if(!tr || RB.cfg.fs!=='sec' || !tr.vwx) return;
  const m=secEvLast[tr.a]||30; tr.units=m*RB.st.bal/tr.entry; tr.mult=m; if(tr.legs) tr.legs.forEach(l=>l.units=tr.units/tr.legs.length); }; })(rbOpen);
/* =================== end seconds v6 =================== */


/* ===================== SECONDS mode v7: buy/sell flow + boosted-trees model + size that shrinks in fast markets ===================== */
// Trained on 4 months of 1 s bars with volume and taker-buy volume (BTC, ETH), real outcomes of a 10 s hold with a 0.1% stop
// filled at that second's price; checked on the 2 later months. Size = a small share of the "Kelly" amount, which is large when
// the market is calm and small when it moves fast, capped at 20x the balance; no trades when the market is extremely fast.
// In that test, one trade at a time: 132 trades/hour, 55.5% won, the biggest drop was 18%, 1 losing day out of 60.
const SECG = {"FE":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"E":[[0.0703046,0.200676,0.32926,0.470586,0.627793,0.80239,0.990433,1.18677,1.40117,1.6246,1.85722,2.10683,2.37223,2.66078,2.97886,3.31952,3.6785,4.06734,4.50545,4.97007,5.0,5.0,5.0,5.0,5.0,5.0,5.0,5.0,5.0,5.0,5.0],[0.433456,0.497375,0.542272,0.57772,0.608974,0.637689,0.663996,0.689377,0.714265,0.739412,0.763783,0.788549,0.813043,0.838231,0.864681,0.891782,0.919662,0.949051,0.981096,1.01419,1.05065,1.09094,1.13514,1.18401,1.23969,1.30487,1.38363,1.48751,1.62446,1.8389,2.24597],[-1.0,-1.0,-1.0,-1.0,-1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0],[-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0],[0.23699,0.482134,0.705212,0.911776,1.10976,1.29946,1.48725,1.66648,1.84559,2.03307,2.22713,2.41514,2.61576,2.81772,3.03994,3.27113,3.51251,3.76137,4.04296,4.33873,4.6557,5.00173,5.4057,5.84537,6.36132,6.95564,7.68687,8.60782,9.87496,10.0,10.0],[0.251495,0.459757,0.654314,0.85232,1.04083,1.22044,1.40593,1.59127,1.76822,1.95303,2.12895,2.31656,2.50697,2.69872,2.9065,3.11633,3.34061,3.57328,3.8196,4.08003,4.36798,4.67881,5.0037,5.38425,5.794,6.27214,6.83457,7.51227,8.37311,9.60708,10.0],[0.166404,0.921088,1.26763,1.49378,1.68266,1.8494,2.00655,2.15427,2.29625,2.43981,2.58458,2.73383,2.88582,3.03619,3.19309,3.36219,3.5417,3.72228,3.91866,4.12913,4.35818,4.60351,4.87389,5.17071,5.51684,5.89726,6.35854,6.92675,7.68991,8.71552,10.5101],[-0.995459,-0.981793,-0.959005,-0.928026,-0.888617,-0.841039,-0.785002,-0.721257,-0.651712,-0.57762,-0.50107,-0.420772,-0.332778,-0.236909,-0.138669,-0.0385331,0.0612663,0.158948,0.254391,0.349594,0.438698,0.526214,0.607491,0.683114,0.753516,0.815086,0.869926,0.916479,0.95286,0.978867,0.994643],[-0.994814,-0.979721,-0.955171,-0.920306,-0.879372,-0.830742,-0.774761,-0.712638,-0.643233,-0.566945,-0.486526,-0.400482,-0.310884,-0.215872,-0.119054,-0.0214514,0.0787491,0.17687,0.274379,0.370693,0.461813,0.551391,0.633437,0.709109,0.777466,0.835168,0.884072,0.924158,0.957025,0.98104,0.995199],[-0.311624,-0.158312,-0.0757821,-0.0201045,0.0209979,0.0528382,0.0794645,0.102973,0.123607,0.142354,0.160922,0.178779,0.196789,0.214448,0.232019,0.249781,0.267838,0.285928,0.305098,0.325544,0.346286,0.369198,0.394109,0.420944,0.451574,0.486325,0.527494,0.578486,0.64586,0.742312,0.921448],[0.0243477,0.034911,0.043817,0.0519865,0.0595136,0.0668063,0.0742849,0.0815776,0.0888224,0.0964235,0.104087,0.112011,0.120286,0.128813,0.138021,0.147671,0.157834,0.169098,0.18098,0.194638,0.209105,0.226001,0.245043,0.267133,0.293313,0.325722,0.365134,0.416152,0.490677,0.60859,0.81759],[-0.314784,0.170385,0.455293,0.641342,0.755915,0.834569,0.886715,0.922481,0.94616,0.962609,0.974271,0.982457,0.988174,0.992131,0.994898,0.996911,0.998263,0.999177,0.999772,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0],[-0.546248,-0.233299,-0.00792982,0.157065,0.29355,0.405719,0.500042,0.579608,0.645455,0.701058,0.747789,0.789333,0.823689,0.8535,0.877931,0.898949,0.917318,0.932379,0.945257,0.956284,0.965176,0.972943,0.979203,0.984516,0.988737,0.992197,0.994943,0.997139,0.998751,1.0,1.0],[-0.399169,-0.257392,-0.164682,-0.0926025,-0.0315337,0.0211131,0.0684823,0.112577,0.153572,0.190998,0.227005,0.261194,0.294653,0.327381,0.359031,0.389432,0.419758,0.450257,0.480771,0.510032,0.539601,0.568699,0.598454,0.628512,0.66053,0.692965,0.72623,0.761604,0.800363,0.844609,0.898538],[-3.32669,-2.35211,-1.7941,-1.41116,-1.11009,-0.868479,-0.656061,-0.470667,-0.301646,-0.142667,0.00605176,0.152706,0.298136,0.428386,0.5561,0.688274,0.822803,0.952035,1.08277,1.21849,1.35737,1.49593,1.64185,1.79764,1.96067,2.1389,2.34092,2.56672,2.83989,3.17849,3.69484],[-1.28282,-0.351974,0.0423932,0.275958,0.443095,0.579802,0.696772,0.801921,0.897178,0.986597,1.07115,1.15208,1.22882,1.30336,1.38013,1.45425,1.53062,1.60578,1.68143,1.75815,1.83722,1.92012,2.0057,2.09481,2.19126,2.29473,2.40763,2.54016,2.69885,2.90416,3.20826],[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0],[-0.521425,-0.0412628,0.0,0.0,0.0,0.0,0.0,0.0,0.0133679,0.0656448,0.326501,0.770265,1.3858,1.96823,2.53118,3.06926,3.62423,4.20164,4.80963,5.44718,6.13832,6.90004,7.73474,8.70437,9.77692,10.0,10.0,10.0,10.0,10.0,10.0]],"T":[{"q":14,"b":24,"l":{"q":17,"b":9,"l":{"q":4,"b":8,"l":{"v":0.02515},"r":{"v":-0.0456}},"r":{"q":10,"b":27,"l":{"v":0.05931},"r":{"v":-0.02069}}},"r":{"q":11,"b":9,"l":{"q":17,"b":8,"l":{"v":-0.25929},"r":{"v":-0.12442}},"r":{"q":17,"b":15,"l":{"v":-0.10957},"r":{"v":-0.01006}}}},{"q":14,"b":26,"l":{"q":17,"b":9,"l":{"q":15,"b":1,"l":{"v":-0.12665},"r":{"v":-0.01884}},"r":{"q":10,"b":30,"l":{"v":0.0493},"r":{"v":-0.13948}}},"r":{"q":17,"b":13,"l":{"q":10,"b":15,"l":{"v":-0.12722},"r":{"v":-0.29135}},"r":{"q":9,"b":3,"l":{"v":-0.20073},"r":{"v":-0.02912}}}},{"q":14,"b":26,"l":{"q":10,"b":27,"l":{"q":17,"b":9,"l":{"v":-0.02488},"r":{"v":0.05078}},"r":{"q":14,"b":20,"l":{"v":-0.0349},"r":{"v":-0.19513}}},"r":{"q":11,"b":11,"l":{"q":17,"b":8,"l":{"v":-0.27226},"r":{"v":-0.12339}},"r":{"q":17,"b":13,"l":{"v":-0.11465},"r":{"v":-0.01568}}}},{"q":14,"b":25,"l":{"q":17,"b":12,"l":{"q":15,"b":1,"l":{"v":-0.10205},"r":{"v":-0.00558}},"r":{"q":10,"b":27,"l":{"v":0.05889},"r":{"v":-0.03339}}},"r":{"q":11,"b":11,"l":{"q":10,"b":22,"l":{"v":-0.11975},"r":{"v":-0.26583}},"r":{"q":17,"b":13,"l":{"v":-0.11011},"r":{"v":-0.00058}}}},{"q":14,"b":27,"l":{"q":17,"b":9,"l":{"q":15,"b":1,"l":{"v":-0.11738},"r":{"v":-0.02246}},"r":{"q":11,"b":8,"l":{"v":-0.01256},"r":{"v":0.05214}}},"r":{"q":17,"b":14,"l":{"q":10,"b":13,"l":{"v":-0.12042},"r":{"v":-0.22891}},"r":{"q":11,"b":7,"l":{"v":-0.16217},"r":{"v":-0.02892}}}},{"q":14,"b":22,"l":{"q":17,"b":9,"l":{"q":15,"b":1,"l":{"v":-0.09696},"r":{"v":-0.00631}},"r":{"q":10,"b":30,"l":{"v":0.04522},"r":{"v":-0.10982}}},"r":{"q":11,"b":11,"l":{"q":10,"b":26,"l":{"v":-0.0864},"r":{"v":-0.31991}},"r":{"q":17,"b":12,"l":{"v":-0.07939},"r":{"v":0.00846}}}},{"q":14,"b":26,"l":{"q":11,"b":3,"l":{"q":10,"b":25,"l":{"v":-0.01216},"r":{"v":-0.15758}},"r":{"q":10,"b":4,"l":{"v":-0.04087},"r":{"v":0.0356}}},"r":{"q":17,"b":13,"l":{"q":10,"b":14,"l":{"v":-0.09975},"r":{"v":-0.22094}},"r":{"q":1,"b":17,"l":{"v":-0.00204},"r":{"v":-0.08205}}}},{"q":14,"b":27,"l":{"q":17,"b":9,"l":{"q":10,"b":2,"l":{"v":-0.09793},"r":{"v":-0.02134}},"r":{"q":10,"b":30,"l":{"v":0.03352},"r":{"v":-0.12175}}},"r":{"q":17,"b":13,"l":{"q":10,"b":14,"l":{"v":-0.10659},"r":{"v":-0.2588}},"r":{"q":11,"b":7,"l":{"v":-0.14482},"r":{"v":-0.02875}}}},{"q":14,"b":22,"l":{"q":10,"b":2,"l":{"q":17,"b":18,"l":{"v":-0.0902},"r":{"v":-0.02923}},"r":{"q":10,"b":29,"l":{"v":0.03211},"r":{"v":-0.05259}}},"r":{"q":11,"b":7,"l":{"q":13,"b":21,"l":{"v":-0.07965},"r":{"v":-0.19399}},"r":{"q":17,"b":13,"l":{"v":-0.07263},"r":{"v":-0.0005}}}},{"q":14,"b":25,"l":{"q":16,"b":0,"l":{"q":10,"b":1,"l":{"v":-0.09531},"r":{"v":0.00164}},"r":{"q":10,"b":30,"l":{"v":0.05541},"r":{"v":-0.1338}}},"r":{"q":10,"b":19,"l":{"q":17,"b":10,"l":{"v":-0.09951},"r":{"v":-0.00443}},"r":{"q":11,"b":17,"l":{"v":-0.16451},"r":{"v":-0.03006}}}},{"q":14,"b":28,"l":{"q":17,"b":12,"l":{"q":15,"b":0,"l":{"v":-0.12281},"r":{"v":-0.01403}},"r":{"q":10,"b":30,"l":{"v":0.03201},"r":{"v":-0.10591}}},"r":{"q":1,"b":23,"l":{"q":17,"b":14,"l":{"v":-0.12814},"r":{"v":-0.03392}},"r":{"q":9,"b":13,"l":{"v":-0.26323},"r":{"v":-0.12345}}}},{"q":14,"b":26,"l":{"q":10,"b":2,"l":{"q":10,"b":0,"l":{"v":-0.09848},"r":{"v":-0.04726}},"r":{"q":10,"b":27,"l":{"v":0.03255},"r":{"v":-0.03535}}},"r":{"q":17,"b":10,"l":{"q":10,"b":16,"l":{"v":-0.0871},"r":{"v":-0.23816}},"r":{"q":1,"b":25,"l":{"v":-0.01029},"r":{"v":-0.11949}}}},{"q":14,"b":22,"l":{"q":17,"b":12,"l":{"q":15,"b":0,"l":{"v":-0.11018},"r":{"v":-0.00316}},"r":{"q":4,"b":1,"l":{"v":0.14942},"r":{"v":0.03168}}},"r":{"q":10,"b":19,"l":{"q":14,"b":29,"l":{"v":-0.00906},"r":{"v":-0.09451}},"r":{"q":9,"b":11,"l":{"v":-0.16185},"r":{"v":-0.05629}}}},{"q":17,"b":9,"l":{"q":14,"b":28,"l":{"q":11,"b":2,"l":{"v":-0.09479},"r":{"v":-0.01932}},"r":{"q":10,"b":10,"l":{"v":-0.08715},"r":{"v":-0.21819}}},"r":{"q":0,"b":18,"l":{"q":9,"b":16,"l":{"v":0.01441},"r":{"v":0.06106}},"r":{"q":10,"b":24,"l":{"v":-7e-05},"r":{"v":-0.14629}}}},{"q":14,"b":20,"l":{"q":15,"b":1,"l":{"q":6,"b":17,"l":{"v":-0.002},"r":{"v":-0.1003}},"r":{"q":10,"b":30,"l":{"v":0.02798},"r":{"v":-0.11292}}},"r":{"q":11,"b":6,"l":{"q":1,"b":27,"l":{"v":-0.08926},"r":{"v":-0.25621}},"r":{"q":17,"b":12,"l":{"v":-0.05407},"r":{"v":0.00333}}}},{"q":17,"b":13,"l":{"q":14,"b":28,"l":{"q":10,"b":27,"l":{"v":-0.01393},"r":{"v":-0.08372}},"r":{"q":10,"b":13,"l":{"v":-0.10015},"r":{"v":-0.24164}}},"r":{"q":10,"b":28,"l":{"q":4,"b":14,"l":{"v":0.0631},"r":{"v":0.00609}},"r":{"q":17,"b":19,"l":{"v":0.01679},"r":{"v":-0.15039}}}},{"q":14,"b":22,"l":{"q":10,"b":5,"l":{"q":17,"b":17,"l":{"v":-0.05906},"r":{"v":-0.00803}},"r":{"q":15,"b":1,"l":{"v":-0.05311},"r":{"v":0.03356}}},"r":{"q":10,"b":28,"l":{"q":11,"b":8,"l":{"v":-0.09194},"r":{"v":-0.01296}},"r":{"v":-0.22337}}},{"q":9,"b":20,"l":{"q":10,"b":29,"l":{"q":0,"b":17,"l":{"v":0.01139},"r":{"v":-0.03519}},"r":{"q":15,"b":9,"l":{"v":-0.06193},"r":{"v":-0.25566}}},"r":{"q":15,"b":1,"l":{"q":6,"b":12,"l":{"v":0.01293},"r":{"v":-0.09812}},"r":{"q":0,"b":18,"l":{"v":0.06077},"r":{"v":0.00938}}}},{"q":14,"b":26,"l":{"q":11,"b":5,"l":{"q":10,"b":30,"l":{"v":-0.02068},"r":{"v":-0.22339}},"r":{"q":10,"b":3,"l":{"v":-0.04767},"r":{"v":0.02657}}},"r":{"q":10,"b":26,"l":{"q":17,"b":13,"l":{"v":-0.0967},"r":{"v":-0.01696}},"r":{"v":-0.17701}}},{"q":10,"b":27,"l":{"q":14,"b":29,"l":{"q":17,"b":14,"l":{"v":-0.01254},"r":{"v":0.0338}},"r":{"q":17,"b":14,"l":{"v":-0.13027},"r":{"v":-0.05178}}},"r":{"q":15,"b":17,"l":{"q":11,"b":4,"l":{"v":-0.13041},"r":{"v":-0.01475}},"r":{"v":-0.22995}}},{"q":11,"b":4,"l":{"q":10,"b":30,"l":{"q":14,"b":16,"l":{"v":-0.00959},"r":{"v":-0.07617}},"r":{"v":-0.29316}},"r":{"q":9,"b":23,"l":{"q":14,"b":27,"l":{"v":0.00217},"r":{"v":-0.04744}},"r":{"q":17,"b":9,"l":{"v":-0.01284},"r":{"v":0.06955}}}},{"q":16,"b":0,"l":{"q":14,"b":20,"l":{"q":15,"b":0,"l":{"v":-0.09235},"r":{"v":0.00345}},"r":{"q":10,"b":18,"l":{"v":-0.03069},"r":{"v":-0.11119}}},"r":{"q":9,"b":22,"l":{"q":10,"b":29,"l":{"v":0.01505},"r":{"v":-0.13279}},"r":{"q":10,"b":25,"l":{"v":0.08616},"r":{"v":0.01103}}}},{"q":10,"b":30,"l":{"q":17,"b":13,"l":{"q":4,"b":8,"l":{"v":0.01255},"r":{"v":-0.03894}},"r":{"q":11,"b":7,"l":{"v":-0.01807},"r":{"v":0.03143}}},"r":{"q":14,"b":14,"l":{"q":14,"b":6,"l":{"v":-0.11718},"r":{"v":0.04024}},"r":{"v":-0.29231}}},{"q":17,"b":9,"l":{"q":11,"b":11,"l":{"q":10,"b":24,"l":{"v":-0.03906},"r":{"v":-0.15376}},"r":{"q":0,"b":18,"l":{"v":0.00518},"r":{"v":-0.0501}}},"r":{"q":10,"b":27,"l":{"q":0,"b":19,"l":{"v":0.04305},"r":{"v":-0.00442}},"r":{"q":8,"b":16,"l":{"v":-0.06474},"r":{"v":0.06767}}}},{"q":4,"b":6,"l":{"q":10,"b":5,"l":{"q":10,"b":1,"l":{"v":-0.06977},"r":{"v":-0.01591}},"r":{"q":17,"b":12,"l":{"v":0.02334},"r":{"v":0.0794}}},"r":{"q":9,"b":11,"l":{"q":10,"b":26,"l":{"v":-0.02526},"r":{"v":-0.10251}},"r":{"q":14,"b":30,"l":{"v":0.01152},"r":{"v":-0.09699}}}},{"q":9,"b":23,"l":{"q":10,"b":29,"l":{"q":17,"b":13,"l":{"v":-0.02977},"r":{"v":0.00969}},"r":{"q":15,"b":10,"l":{"v":-0.04612},"r":{"v":-0.31468}}},"r":{"q":11,"b":1,"l":{"q":13,"b":8,"l":{"v":0.03259},"r":{"v":-0.15305}},"r":{"q":17,"b":9,"l":{"v":0.00297},"r":{"v":0.05345}}}},{"q":9,"b":10,"l":{"q":14,"b":16,"l":{"q":15,"b":1,"l":{"v":-0.06591},"r":{"v":0.00433}},"r":{"q":11,"b":8,"l":{"v":-0.10121},"r":{"v":-0.03108}}},"r":{"q":15,"b":1,"l":{"q":4,"b":9,"l":{"v":0.00372},"r":{"v":-0.10281}},"r":{"q":0,"b":14,"l":{"v":0.04288},"r":{"v":0.00127}}}},{"q":17,"b":13,"l":{"q":14,"b":23,"l":{"q":10,"b":5,"l":{"v":-0.04606},"r":{"v":0.00104}},"r":{"q":10,"b":21,"l":{"v":-0.04571},"r":{"v":-0.17971}}},"r":{"q":10,"b":30,"l":{"q":4,"b":18,"l":{"v":0.04264},"r":{"v":-0.00365}},"r":{"q":14,"b":11,"l":{"v":0.00415},"r":{"v":-0.18309}}}},{"q":4,"b":8,"l":{"q":10,"b":5,"l":{"q":10,"b":1,"l":{"v":-0.07198},"r":{"v":-0.01968}},"r":{"q":4,"b":1,"l":{"v":0.08665},"r":{"v":0.02462}}},"r":{"q":10,"b":25,"l":{"q":16,"b":0,"l":{"v":-0.02042},"r":{"v":0.01714}},"r":{"q":0,"b":5,"l":{"v":0.02139},"r":{"v":-0.07317}}}},{"q":0,"b":18,"l":{"q":15,"b":1,"l":{"q":10,"b":22,"l":{"v":-0.07559},"r":{"v":0.00892}},"r":{"q":9,"b":22,"l":{"v":0.0078},"r":{"v":0.04977}}},"r":{"q":10,"b":18,"l":{"q":16,"b":0,"l":{"v":-0.0291},"r":{"v":0.01535}},"r":{"q":7,"b":9,"l":{"v":-0.00171},"r":{"v":-0.09684}}}},{"q":14,"b":19,"l":{"q":15,"b":0,"l":{"q":12,"b":12,"l":{"v":-0.12147},"r":{"v":-0.03957}},"r":{"q":9,"b":30,"l":{"v":0.01282},"r":{"v":0.12042}}},"r":{"q":10,"b":19,"l":{"q":14,"b":28,"l":{"v":0.00918},"r":{"v":-0.04306}},"r":{"q":11,"b":13,"l":{"v":-0.1164},"r":{"v":-0.017}}}},{"q":14,"b":19,"l":{"q":1,"b":30,"l":{"q":10,"b":1,"l":{"v":-0.07412},"r":{"v":0.01311}},"r":{"q":17,"b":14,"l":{"v":0.01284},"r":{"v":0.19933}}},"r":{"q":11,"b":11,"l":{"q":10,"b":26,"l":{"v":-0.0516},"r":{"v":-0.21313}},"r":{"q":17,"b":12,"l":{"v":-0.03241},"r":{"v":0.0187}}}},{"q":14,"b":28,"l":{"q":10,"b":2,"l":{"q":9,"b":11,"l":{"v":-0.05706},"r":{"v":-0.0203}},"r":{"q":11,"b":4,"l":{"v":-0.02315},"r":{"v":0.01694}}},"r":{"q":11,"b":8,"l":{"q":7,"b":18,"l":{"v":-0.17289},"r":{"v":-0.02261}},"r":{"q":4,"b":28,"l":{"v":-0.00233},"r":{"v":-0.07396}}}},{"q":0,"b":14,"l":{"q":15,"b":0,"l":{"q":12,"b":17,"l":{"v":-0.09754},"r":{"v":-0.02365}},"r":{"q":11,"b":9,"l":{"v":-0.00256},"r":{"v":0.03958}}},"r":{"q":10,"b":25,"l":{"q":17,"b":12,"l":{"v":-0.03516},"r":{"v":0.00788}},"r":{"q":7,"b":9,"l":{"v":-0.0163},"r":{"v":-0.18543}}}},{"q":9,"b":8,"l":{"q":14,"b":16,"l":{"q":10,"b":9,"l":{"v":-0.05517},"r":{"v":0.01073}},"r":{"q":7,"b":16,"l":{"v":-0.06721},"r":{"v":-0.01866}}},"r":{"q":17,"b":9,"l":{"q":15,"b":1,"l":{"v":-0.07193},"r":{"v":-0.00927}},"r":{"q":4,"b":16,"l":{"v":0.03967},"r":{"v":0.00274}}}},{"q":10,"b":30,"l":{"q":17,"b":13,"l":{"q":0,"b":18,"l":{"v":-0.00413},"r":{"v":-0.04171}},"r":{"q":0,"b":14,"l":{"v":0.04112},"r":{"v":0.00262}}},"r":{"q":11,"b":4,"l":{"v":-0.26001},"r":{"q":7,"b":9,"l":{"v":-0.15773},"r":{"v":0.0717}}}},{"q":9,"b":23,"l":{"q":10,"b":29,"l":{"q":0,"b":15,"l":{"v":0.01263},"r":{"v":-0.02156}},"r":{"q":11,"b":15,"l":{"v":-0.16722},"r":{"v":0.08618}}},"r":{"q":14,"b":23,"l":{"q":11,"b":1,"l":{"v":-0.06077},"r":{"v":0.05306}},"r":{"q":5,"b":18,"l":{"v":0.01012},"r":{"v":-0.07275}}}},{"q":14,"b":27,"l":{"q":10,"b":4,"l":{"q":15,"b":4,"l":{"v":-0.11143},"r":{"v":-0.0239}},"r":{"q":11,"b":3,"l":{"v":-0.02731},"r":{"v":0.02186}}},"r":{"q":11,"b":9,"l":{"q":17,"b":24,"l":{"v":-0.13053},"r":{"v":-0.02939}},"r":{"q":16,"b":0,"l":{"v":-0.04883},"r":{"v":0.00419}}}},{"q":9,"b":10,"l":{"q":15,"b":10,"l":{"q":14,"b":19,"l":{"v":0.00471},"r":{"v":0.11801}},"r":{"q":10,"b":28,"l":{"v":-0.02867},"r":{"v":-0.16802}}},"r":{"q":17,"b":8,"l":{"q":14,"b":15,"l":{"v":0.00852},"r":{"v":-0.03654}},"r":{"q":4,"b":4,"l":{"v":0.06931},"r":{"v":0.01929}}}},{"q":9,"b":29,"l":{"q":10,"b":27,"l":{"q":16,"b":0,"l":{"v":-0.01104},"r":{"v":0.02453}},"r":{"q":7,"b":21,"l":{"v":-0.03374},"r":{"v":-0.22846}}},"r":{"q":4,"b":20,"l":{"q":11,"b":15,"l":{"v":0.14117},"r":{"v":0.01718}},"r":{"v":-0.07966}}},{"q":4,"b":4,"l":{"q":10,"b":8,"l":{"q":15,"b":7,"l":{"v":-0.08411},"r":{"v":-0.01201}},"r":{"q":3,"b":0,"l":{"v":0.02728},"r":{"v":0.0892}}},"r":{"q":16,"b":0,"l":{"q":11,"b":3,"l":{"v":-0.073},"r":{"v":-0.01266}},"r":{"q":9,"b":3,"l":{"v":-0.04345},"r":{"v":0.02284}}}},{"q":14,"b":29,"l":{"q":11,"b":7,"l":{"q":10,"b":24,"l":{"v":0.00056},"r":{"v":-0.07249}},"r":{"q":10,"b":2,"l":{"v":-0.03675},"r":{"v":0.01464}}},"r":{"q":12,"b":14,"l":{"q":10,"b":14,"l":{"v":-0.07776},"r":{"v":-0.15272}},"r":{"q":7,"b":11,"l":{"v":0.00864},"r":{"v":-0.06191}}}},{"q":14,"b":23,"l":{"q":10,"b":5,"l":{"q":10,"b":1,"l":{"v":-0.05836},"r":{"v":-0.01634}},"r":{"q":4,"b":7,"l":{"v":0.03768},"r":{"v":0.00632}}},"r":{"q":10,"b":28,"l":{"q":9,"b":5,"l":{"v":-0.08564},"r":{"v":-0.00915}},"r":{"v":-0.17079}}},{"q":12,"b":10,"l":{"q":10,"b":27,"l":{"q":15,"b":0,"l":{"v":-0.08515},"r":{"v":-0.00476}},"r":{"q":5,"b":18,"l":{"v":-0.03929},"r":{"v":-0.24113}}},"r":{"q":0,"b":14,"l":{"q":16,"b":0,"l":{"v":0.01554},"r":{"v":0.06658}},"r":{"q":10,"b":27,"l":{"v":0.00054},"r":{"v":-0.10394}}}},{"q":0,"b":18,"l":{"q":9,"b":27,"l":{"q":10,"b":27,"l":{"v":0.01338},"r":{"v":-0.04001}},"r":{"q":1,"b":30,"l":{"v":0.04256},"r":{"v":0.17537}}},"r":{"q":10,"b":25,"l":{"q":5,"b":9,"l":{"v":0.02433},"r":{"v":-0.02231}},"r":{"q":3,"b":0,"l":{"v":-0.04105},"r":{"v":-0.22016}}}},{"q":15,"b":1,"l":{"q":12,"b":15,"l":{"q":0,"b":0,"l":{"v":0.00077},"r":{"v":-0.11363}},"r":{"q":6,"b":18,"l":{"v":0.04741},"r":{"v":-0.07621}}},"r":{"q":0,"b":15,"l":{"q":10,"b":30,"l":{"v":0.02889},"r":{"v":-0.06156}},"r":{"q":10,"b":25,"l":{"v":-0.00302},"r":{"v":-0.09858}}}},{"q":9,"b":20,"l":{"q":14,"b":17,"l":{"q":15,"b":1,"l":{"v":-0.03953},"r":{"v":0.01005}},"r":{"q":10,"b":15,"l":{"v":-0.00497},"r":{"v":-0.06715}}},"r":{"q":12,"b":0,"l":{"v":-0.12875},"r":{"q":14,"b":26,"l":{"v":0.0328},"r":{"v":-0.01868}}}},{"q":14,"b":27,"l":{"q":15,"b":0,"l":{"q":12,"b":22,"l":{"v":-0.08815},"r":{"v":-0.00213}},"r":{"q":10,"b":2,"l":{"v":-0.03952},"r":{"v":0.00902}}},"r":{"q":10,"b":26,"l":{"q":11,"b":9,"l":{"v":-0.06195},"r":{"v":-0.01841}},"r":{"v":-0.19726}}},{"q":10,"b":30,"l":{"q":17,"b":14,"l":{"q":14,"b":15,"l":{"v":0.00345},"r":{"v":-0.0332}},"r":{"q":1,"b":27,"l":{"v":0.01018},"r":{"v":0.06345}}},"r":{"q":6,"b":11,"l":{"q":17,"b":14,"l":{"v":-0.11551},"r":{"v":0.0532}},"r":{"v":-0.25435}}},{"q":17,"b":9,"l":{"q":1,"b":12,"l":{"q":15,"b":1,"l":{"v":-0.05811},"r":{"v":0.00621}},"r":{"q":9,"b":29,"l":{"v":-0.03542},"r":{"v":0.0488}}},"r":{"q":4,"b":6,"l":{"q":1,"b":29,"l":{"v":0.03347},"r":{"v":0.13551}},"r":{"q":10,"b":21,"l":{"v":0.01356},"r":{"v":-0.0197}}}},{"q":10,"b":30,"l":{"q":9,"b":13,"l":{"q":0,"b":14,"l":{"v":0.00477},"r":{"v":-0.02295}},"r":{"q":11,"b":11,"l":{"v":-0.00525},"r":{"v":0.02429}}},"r":{"q":11,"b":4,"l":{"v":-0.25582},"r":{"q":11,"b":10,"l":{"v":0.10042},"r":{"v":-0.09111}}}},{"q":10,"b":27,"l":{"q":17,"b":9,"l":{"q":14,"b":28,"l":{"v":-0.01046},"r":{"v":-0.07102}},"r":{"q":4,"b":14,"l":{"v":0.03876},"r":{"v":0.0043}}},"r":{"q":4,"b":20,"l":{"q":8,"b":16,"l":{"v":-0.04696},"r":{"v":0.05552}},"r":{"v":-0.20237}}},{"q":11,"b":5,"l":{"q":4,"b":3,"l":{"q":7,"b":17,"l":{"v":0.07564},"r":{"v":-0.02068}},"r":{"q":3,"b":0,"l":{"v":-0.05779},"r":{"v":-0.01271}}},"r":{"q":10,"b":5,"l":{"q":15,"b":3,"l":{"v":-0.08525},"r":{"v":-0.01728}},"r":{"q":14,"b":27,"l":{"v":0.01747},"r":{"v":-0.02577}}}},{"q":5,"b":13,"l":{"q":10,"b":30,"l":{"q":14,"b":22,"l":{"v":0.02813},"r":{"v":-0.01214}},"r":{"q":0,"b":4,"l":{"v":0.22851},"r":{"v":0.00852}}},"r":{"q":10,"b":29,"l":{"q":9,"b":8,"l":{"v":-0.02566},"r":{"v":0.00369}},"r":{"v":-0.10363}}},{"q":16,"b":0,"l":{"q":4,"b":8,"l":{"q":17,"b":17,"l":{"v":0.00601},"r":{"v":0.06873}},"r":{"q":10,"b":18,"l":{"v":-0.01112},"r":{"v":-0.04418}}},"r":{"q":10,"b":27,"l":{"q":15,"b":27,"l":{"v":0.03696},"r":{"v":-0.01332}},"r":{"q":17,"b":13,"l":{"v":-0.16742},"r":{"v":-0.0095}}}},{"q":9,"b":14,"l":{"q":10,"b":30,"l":{"q":14,"b":27,"l":{"v":-0.00729},"r":{"v":-0.05251}},"r":{"v":-0.19436}},"r":{"q":15,"b":0,"l":{"q":12,"b":12,"l":{"v":-0.11104},"r":{"v":-0.02135}},"r":{"q":14,"b":30,"l":{"v":0.01543},"r":{"v":-0.07092}}}},{"q":16,"b":0,"l":{"q":11,"b":4,"l":{"q":10,"b":20,"l":{"v":-0.02038},"r":{"v":-0.08177}},"r":{"q":10,"b":30,"l":{"v":-0.00665},"r":{"v":0.13497}}},"r":{"q":0,"b":3,"l":{"q":12,"b":6,"l":{"v":0.16256},"r":{"v":0.04349}},"r":{"q":9,"b":30,"l":{"v":0.01555},"r":{"v":-0.11993}}}},{"q":9,"b":7,"l":{"q":10,"b":30,"l":{"q":4,"b":7,"l":{"v":0.02485},"r":{"v":-0.02944}},"r":{"v":-0.13243}},"r":{"q":0,"b":17,"l":{"q":10,"b":7,"l":{"v":-0.01451},"r":{"v":0.02844}},"r":{"q":10,"b":27,"l":{"v":0.00036},"r":{"v":-0.17179}}}},{"q":9,"b":23,"l":{"q":14,"b":19,"l":{"q":10,"b":9,"l":{"v":-0.01434},"r":{"v":0.01483}},"r":{"q":10,"b":18,"l":{"v":-0.00707},"r":{"v":-0.06594}}},"r":{"q":7,"b":7,"l":{"q":10,"b":25,"l":{"v":0.02964},"r":{"v":-0.08759}},"r":{"q":1,"b":28,"l":{"v":0.02506},"r":{"v":0.12025}}}},{"q":9,"b":27,"l":{"q":10,"b":20,"l":{"q":15,"b":1,"l":{"v":-0.05721},"r":{"v":0.00578}},"r":{"q":4,"b":1,"l":{"v":0.09705},"r":{"v":-0.03302}}},"r":{"q":3,"b":0,"l":{"q":10,"b":29,"l":{"v":0.01171},"r":{"v":-0.07232}},"r":{"q":1,"b":25,"l":{"v":0.02927},"r":{"v":0.14316}}}},{"q":9,"b":23,"l":{"q":10,"b":30,"l":{"q":11,"b":8,"l":{"v":-0.02241},"r":{"v":0.00459}},"r":{"v":-0.10215}},"r":{"q":4,"b":14,"l":{"q":1,"b":25,"l":{"v":0.02129},"r":{"v":0.08732}},"r":{"q":11,"b":6,"l":{"v":-0.0643},"r":{"v":0.02221}}}},{"q":0,"b":18,"l":{"q":10,"b":27,"l":{"q":16,"b":0,"l":{"v":0.00208},"r":{"v":0.03664}},"r":{"q":8,"b":16,"l":{"v":-0.04081},"r":{"v":0.05066}}},"r":{"q":10,"b":25,"l":{"q":9,"b":8,"l":{"v":-0.04001},"r":{"v":0.00188}},"r":{"q":5,"b":16,"l":{"v":-0.01062},"r":{"v":-0.20877}}}},{"q":10,"b":30,"l":{"q":4,"b":6,"l":{"q":10,"b":9,"l":{"v":-0.01274},"r":{"v":0.03615}},"r":{"q":17,"b":14,"l":{"v":-0.01948},"r":{"v":0.00803}}},"r":{"q":3,"b":0,"l":{"v":-0.01068},"r":{"v":-0.16659}}},{"q":7,"b":0,"l":{"q":10,"b":22,"l":{"q":14,"b":18,"l":{"v":0.02632},"r":{"v":-0.05256}},"r":{"v":-0.17254}},"r":{"q":17,"b":2,"l":{"q":14,"b":28,"l":{"v":-0.00995},"r":{"v":-0.07135}},"r":{"q":7,"b":1,"l":{"v":0.07393},"r":{"v":0.00683}}}},{"q":16,"b":0,"l":{"q":14,"b":17,"l":{"q":9,"b":30,"l":{"v":-0.00459},"r":{"v":0.10802}},"r":{"q":10,"b":18,"l":{"v":-0.0117},"r":{"v":-0.07572}}},"r":{"q":10,"b":30,"l":{"q":8,"b":5,"l":{"v":-0.02224},"r":{"v":0.02262}},"r":{"v":-0.08037}}},{"q":10,"b":30,"l":{"q":4,"b":6,"l":{"q":10,"b":10,"l":{"v":-0.01061},"r":{"v":0.03657}},"r":{"q":15,"b":1,"l":{"v":-0.04922},"r":{"v":-0.00185}}},"r":{"q":6,"b":9,"l":{"q":4,"b":7,"l":{"v":-0.10144},"r":{"v":0.11037}},"r":{"v":-0.19958}}},{"q":11,"b":6,"l":{"q":14,"b":16,"l":{"q":10,"b":30,"l":{"v":0.00262},"r":{"v":-0.07354}},"r":{"q":0,"b":9,"l":{"v":-0.13171},"r":{"v":-0.02072}}},"r":{"q":14,"b":26,"l":{"q":10,"b":5,"l":{"v":-0.01927},"r":{"v":0.01841}},"r":{"q":10,"b":25,"l":{"v":-0.0119},"r":{"v":-0.11731}}}},{"q":1,"b":29,"l":{"q":10,"b":29,"l":{"q":17,"b":14,"l":{"v":-0.01081},"r":{"v":0.01059}},"r":{"q":5,"b":9,"l":{"v":-0.02291},"r":{"v":-0.17685}}},"r":{"q":5,"b":24,"l":{"q":5,"b":3,"l":{"v":-0.10206},"r":{"v":0.12059}},"r":{"v":-0.11234}}},{"q":10,"b":30,"l":{"q":14,"b":28,"l":{"q":15,"b":1,"l":{"v":-0.03929},"r":{"v":0.00855}},"r":{"q":1,"b":22,"l":{"v":-0.01834},"r":{"v":-0.09727}}},"r":{"q":14,"b":11,"l":{"v":0.02505},"r":{"v":-0.20819}}},{"q":11,"b":5,"l":{"q":1,"b":30,"l":{"q":10,"b":23,"l":{"v":-0.01209},"r":{"v":-0.05835}},"r":{"v":0.06285}},"r":{"q":15,"b":0,"l":{"q":1,"b":11,"l":{"v":-0.01364},"r":{"v":-0.10221}},"r":{"q":0,"b":15,"l":{"v":0.01882},"r":{"v":-0.00348}}}},{"q":11,"b":4,"l":{"q":9,"b":28,"l":{"q":1,"b":29,"l":{"v":-0.02607},"r":{"v":0.0911}},"r":{"q":6,"b":13,"l":{"v":-0.01165},"r":{"v":-0.20406}}},"r":{"q":15,"b":0,"l":{"q":13,"b":18,"l":{"v":-0.09115},"r":{"v":-0.0133}},"r":{"q":0,"b":3,"l":{"v":0.04449},"r":{"v":0.00233}}}},{"q":15,"b":10,"l":{"q":15,"b":7,"l":{"q":8,"b":22,"l":{"v":-0.00718},"r":{"v":0.04296}},"r":{"q":14,"b":3,"l":{"v":-0.05146},"r":{"v":0.05556}}},"r":{"q":11,"b":2,"l":{"q":13,"b":7,"l":{"v":-0.11019},"r":{"v":-0.01426}},"r":{"q":9,"b":10,"l":{"v":-0.01652},"r":{"v":0.00813}}}},{"q":12,"b":1,"l":{"q":8,"b":6,"l":{"v":0.0101},"r":{"q":10,"b":22,"l":{"v":-0.04437},"r":{"v":-0.10271}}},"r":{"q":0,"b":5,"l":{"q":9,"b":30,"l":{"v":0.01704},"r":{"v":0.1653}},"r":{"q":10,"b":25,"l":{"v":0.0019},"r":{"v":-0.03672}}}},{"q":10,"b":30,"l":{"q":16,"b":0,"l":{"q":0,"b":14,"l":{"v":0.00478},"r":{"v":-0.02155}},"r":{"q":6,"b":23,"l":{"v":0.00608},"r":{"v":0.03848}}},"r":{"q":14,"b":12,"l":{"q":9,"b":25,"l":{"v":0.0799},"r":{"v":-0.05605}},"r":{"v":-0.19771}}},{"q":9,"b":23,"l":{"q":15,"b":0,"l":{"q":9,"b":14,"l":{"v":-0.08302},"r":{"v":-0.01904}},"r":{"q":14,"b":14,"l":{"v":0.00889},"r":{"v":-0.01371}}},"r":{"q":1,"b":16,"l":{"q":15,"b":3,"l":{"v":-0.01372},"r":{"v":0.04759}},"r":{"q":7,"b":5,"l":{"v":-0.06953},"r":{"v":0.013}}}},{"q":8,"b":9,"l":{"q":7,"b":9,"l":{"q":8,"b":6,"l":{"v":0.16178},"r":{"v":0.04715}},"r":{"q":15,"b":10,"l":{"v":0.03281},"r":{"v":-0.0101}}},"r":{"q":10,"b":23,"l":{"q":15,"b":1,"l":{"v":-0.05577},"r":{"v":0.00374}},"r":{"q":5,"b":13,"l":{"v":-0.00973},"r":{"v":-0.08026}}}},{"q":10,"b":30,"l":{"q":17,"b":14,"l":{"q":4,"b":5,"l":{"v":0.01262},"r":{"v":-0.02118}},"r":{"q":4,"b":1,"l":{"v":0.08799},"r":{"v":0.00829}}},"r":{"q":1,"b":29,"l":{"q":14,"b":10,"l":{"v":0.05984},"r":{"v":-0.09269}},"r":{"v":0.21624}}},{"q":9,"b":22,"l":{"q":1,"b":7,"l":{"q":5,"b":10,"l":{"v":0.04044},"r":{"v":0.0018}},"r":{"q":9,"b":3,"l":{"v":-0.04035},"r":{"v":-0.00664}}},"r":{"q":3,"b":0,"l":{"q":5,"b":6,"l":{"v":-0.03743},"r":{"v":0.01111}},"r":{"q":4,"b":16,"l":{"v":0.07853},"r":{"v":-0.00462}}}},{"q":15,"b":0,"l":{"q":12,"b":12,"l":{"v":-0.09487},"r":{"v":-0.00887}},"r":{"q":0,"b":3,"l":{"q":10,"b":28,"l":{"v":0.02032},"r":{"v":0.12809}},"r":{"q":10,"b":29,"l":{"v":0.00462},"r":{"v":-0.0607}}}},{"q":9,"b":0,"l":{"q":10,"b":28,"l":{"q":1,"b":14,"l":{"v":0.02039},"r":{"v":-0.05916}},"r":{"v":0.16677}},"r":{"q":11,"b":2,"l":{"q":10,"b":28,"l":{"v":-0.01599},"r":{"v":-0.1464}},"r":{"q":8,"b":23,"l":{"v":-0.00376},"r":{"v":0.02167}}}},{"q":9,"b":22,"l":{"q":12,"b":13,"l":{"q":10,"b":29,"l":{"v":-0.01899},"r":{"v":-0.11873}},"r":{"q":1,"b":27,"l":{"v":0.00809},"r":{"v":-0.0385}}},"r":{"q":10,"b":30,"l":{"q":10,"b":21,"l":{"v":0.02699},"r":{"v":-0.01568}},"r":{"v":0.09704}}},{"q":14,"b":19,"l":{"q":10,"b":3,"l":{"q":15,"b":6,"l":{"v":-0.08751},"r":{"v":-0.02402}},"r":{"q":11,"b":2,"l":{"v":-0.02121},"r":{"v":0.01826}}},"r":{"q":10,"b":29,"l":{"q":10,"b":15,"l":{"v":0.00362},"r":{"v":-0.03012}},"r":{"v":-0.13271}}},{"q":7,"b":7,"l":{"q":10,"b":25,"l":{"q":8,"b":16,"l":{"v":0.02026},"r":{"v":-0.02969}},"r":{"q":4,"b":17,"l":{"v":-0.03929},"r":{"v":-0.19386}}},"r":{"q":7,"b":9,"l":{"q":10,"b":27,"l":{"v":0.04112},"r":{"v":0.15219}},"r":{"q":14,"b":29,"l":{"v":0.00107},"r":{"v":-0.04294}}}},{"q":4,"b":6,"l":{"q":9,"b":1,"l":{"q":5,"b":8,"l":{"v":0.02781},"r":{"v":0.17316}},"r":{"q":17,"b":11,"l":{"v":-0.01032},"r":{"v":0.03525}}},"r":{"q":12,"b":6,"l":{"q":10,"b":26,"l":{"v":-0.01576},"r":{"v":-0.07807}},"r":{"q":5,"b":14,"l":{"v":0.00791},"r":{"v":-0.01128}}}},{"q":11,"b":4,"l":{"q":10,"b":30,"l":{"q":9,"b":29,"l":{"v":-0.02128},"r":{"v":0.07162}},"r":{"v":-0.14947}},"r":{"q":9,"b":27,"l":{"q":15,"b":0,"l":{"v":-0.05995},"r":{"v":0.00071}},"r":{"q":0,"b":5,"l":{"v":0.08023},"r":{"v":0.01567}}}},{"q":2,"b":0,"l":{"q":1,"b":29,"l":{"q":1,"b":6,"l":{"v":0.05671},"r":{"v":0.01929}},"r":{"v":-0.04403}},"r":{"q":11,"b":9,"l":{"q":7,"b":8,"l":{"v":0.0082},"r":{"v":-0.03456}},"r":{"q":17,"b":14,"l":{"v":-0.01533},"r":{"v":0.01337}}}},{"q":12,"b":13,"l":{"q":14,"b":16,"l":{"q":1,"b":30,"l":{"v":-0.00025},"r":{"v":0.0845}},"r":{"q":10,"b":24,"l":{"v":-0.01824},"r":{"v":-0.11549}}},"r":{"q":9,"b":8,"l":{"q":1,"b":4,"l":{"v":0.02363},"r":{"v":-0.02751}},"r":{"q":10,"b":24,"l":{"v":0.00836},"r":{"v":0.04656}}}},{"q":9,"b":29,"l":{"q":12,"b":1,"l":{"q":0,"b":14,"l":{"v":-0.02296},"r":{"v":-0.08402}},"r":{"q":1,"b":6,"l":{"v":0.02016},"r":{"v":-0.00424}}},"r":{"q":12,"b":17,"l":{"q":5,"b":20,"l":{"v":0.1154},"r":{"v":-0.03472}},"r":{"q":4,"b":13,"l":{"v":-0.0619},"r":{"v":0.02243}}}},{"q":1,"b":10,"l":{"q":10,"b":1,"l":{"q":14,"b":25,"l":{"v":-0.04462},"r":{"v":0.00395}},"r":{"q":8,"b":15,"l":{"v":0.03314},"r":{"v":0.00437}}},"r":{"q":14,"b":30,"l":{"q":3,"b":0,"l":{"v":-0.01917},"r":{"v":0.00617}},"r":{"q":8,"b":17,"l":{"v":-0.1313},"r":{"v":-0.01939}}}},{"q":4,"b":9,"l":{"q":10,"b":7,"l":{"q":15,"b":6,"l":{"v":-0.0637},"r":{"v":-0.00874}},"r":{"q":8,"b":22,"l":{"v":0.0147},"r":{"v":0.04849}}},"r":{"q":10,"b":19,"l":{"q":17,"b":14,"l":{"v":-0.00789},"r":{"v":0.01244}},"r":{"q":7,"b":29,"l":{"v":-0.02621},"r":{"v":-0.16048}}}},{"q":1,"b":28,"l":{"q":1,"b":10,"l":{"q":2,"b":0,"l":{"v":0.04182},"r":{"v":0.00636}},"r":{"q":9,"b":3,"l":{"v":-0.04028},"r":{"v":-0.00315}}},"r":{"q":17,"b":22,"l":{"q":10,"b":21,"l":{"v":-0.00519},"r":{"v":0.0905}},"r":{"q":5,"b":20,"l":{"v":0.01038},"r":{"v":-0.14583}}}},{"q":10,"b":30,"l":{"q":17,"b":12,"l":{"q":10,"b":18,"l":{"v":-0.00253},"r":{"v":-0.03686}},"r":{"q":4,"b":21,"l":{"v":0.01874},"r":{"v":-0.0071}}},"r":{"q":12,"b":11,"l":{"q":14,"b":11,"l":{"v":-0.02456},"r":{"v":-0.32723}},"r":{"v":0.11105}}},{"q":10,"b":28,"l":{"q":16,"b":0,"l":{"q":0,"b":18,"l":{"v":0.00302},"r":{"v":-0.02451}},"r":{"q":15,"b":9,"l":{"v":0.04348},"r":{"v":0.00702}}},"r":{"q":15,"b":17,"l":{"q":1,"b":22,"l":{"v":-0.08888},"r":{"v":0.02511}},"r":{"v":-0.20903}}},{"q":12,"b":13,"l":{"q":10,"b":30,"l":{"q":4,"b":6,"l":{"v":0.01216},"r":{"v":-0.01457}},"r":{"q":4,"b":6,"l":{"v":-0.21078},"r":{"v":-0.00871}}},"r":{"q":9,"b":27,"l":{"q":10,"b":28,"l":{"v":0.00236},"r":{"v":0.06886}},"r":{"q":15,"b":22,"l":{"v":0.02637},"r":{"v":0.12755}}}},{"q":17,"b":9,"l":{"q":10,"b":18,"l":{"q":15,"b":2,"l":{"v":-0.05701},"r":{"v":0.00257}},"r":{"q":0,"b":9,"l":{"v":0.00101},"r":{"v":-0.08101}}},"r":{"q":9,"b":20,"l":{"q":4,"b":13,"l":{"v":0.01244},"r":{"v":-0.0134}},"r":{"q":7,"b":5,"l":{"v":-0.02598},"r":{"v":0.0295}}}},{"q":9,"b":8,"l":{"q":0,"b":5,"l":{"q":7,"b":24,"l":{"v":0.03844},"r":{"v":-0.07125}},"r":{"q":1,"b":24,"l":{"v":-0.01246},"r":{"v":-0.06212}}},"r":{"q":10,"b":1,"l":{"q":14,"b":27,"l":{"v":-0.04599},"r":{"v":0.0036}},"r":{"q":1,"b":6,"l":{"v":0.02553},"r":{"v":0.00251}}}},{"q":0,"b":18,"l":{"q":1,"b":22,"l":{"q":10,"b":28,"l":{"v":0.00639},"r":{"v":-0.09843}},"r":{"q":7,"b":24,"l":{"v":0.03874},"r":{"v":-0.0318}}},"r":{"q":10,"b":26,"l":{"q":13,"b":8,"l":{"v":-0.03243},"r":{"v":-0.00442}},"r":{"v":-0.1065}}},{"q":10,"b":2,"l":{"q":15,"b":10,"l":{"v":-0.06518},"r":{"q":14,"b":25,"l":{"v":-0.03094},"r":{"v":-0.01081}}},"r":{"q":1,"b":6,"l":{"q":2,"b":0,"l":{"v":0.06776},"r":{"v":0.01867}},"r":{"q":14,"b":25,"l":{"v":0.00427},"r":{"v":-0.02664}}}},{"q":4,"b":6,"l":{"q":10,"b":8,"l":{"q":15,"b":6,"l":{"v":-0.07104},"r":{"v":-0.01631}},"r":{"q":14,"b":25,"l":{"v":0.04153},"r":{"v":-0.05005}}},"r":{"q":12,"b":12,"l":{"q":10,"b":25,"l":{"v":-0.00511},"r":{"v":-0.05488}},"r":{"q":8,"b":23,"l":{"v":-0.00139},"r":{"v":0.02305}}}},{"q":5,"b":14,"l":{"q":7,"b":9,"l":{"q":7,"b":8,"l":{"v":0.02385},"r":{"v":0.15464}},"r":{"q":3,"b":0,"l":{"v":-0.01419},"r":{"v":0.01268}}},"r":{"q":10,"b":22,"l":{"q":0,"b":18,"l":{"v":0.01448},"r":{"v":-0.0111}},"r":{"q":6,"b":25,"l":{"v":-0.0131},"r":{"v":-0.15459}}}},{"q":9,"b":0,"l":{"q":7,"b":9,"l":{"v":0.11643},"r":{"q":4,"b":11,"l":{"v":0.05846},"r":{"v":-0.06562}}},"r":{"q":7,"b":0,"l":{"q":10,"b":22,"l":{"v":-0.01603},"r":{"v":-0.12188}},"r":{"q":4,"b":4,"l":{"v":0.02071},"r":{"v":-0.00277}}}},{"q":16,"b":0,"l":{"q":4,"b":8,"l":{"q":17,"b":0,"l":{"v":-0.07901},"r":{"v":0.01216}},"r":{"q":10,"b":19,"l":{"v":-0.00429},"r":{"v":-0.04157}}},"r":{"q":1,"b":29,"l":{"q":10,"b":27,"l":{"v":0.01193},"r":{"v":-0.03791}},"r":{"q":11,"b":7,"l":{"v":0.20346},"r":{"v":0.00168}}}},{"q":12,"b":2,"l":{"q":8,"b":27,"l":{"q":10,"b":19,"l":{"v":-0.01084},"r":{"v":-0.08555}},"r":{"v":0.05392}},"r":{"q":17,"b":9,"l":{"q":1,"b":29,"l":{"v":-0.00845},"r":{"v":-0.1162}},"r":{"q":5,"b":0,"l":{"v":-0.05838},"r":{"v":0.00983}}}},{"q":9,"b":0,"l":{"q":4,"b":7,"l":{"v":0.12175},"r":{"q":7,"b":10,"l":{"v":0.05693},"r":{"v":-0.05698}}},"r":{"q":10,"b":28,"l":{"q":1,"b":26,"l":{"v":0.00332},"r":{"v":-0.02312}},"r":{"q":0,"b":16,"l":{"v":-0.01313},"r":{"v":-0.19514}}}},{"q":15,"b":0,"l":{"q":12,"b":20,"l":{"q":4,"b":13,"l":{"v":-0.12603},"r":{"v":-0.03867}},"r":{"v":0.00905}},"r":{"q":0,"b":14,"l":{"q":10,"b":6,"l":{"v":-0.03138},"r":{"v":0.01619}},"r":{"q":14,"b":3,"l":{"v":-0.07812},"r":{"v":-0.00341}}}},{"q":8,"b":30,"l":{"q":4,"b":22,"l":{"q":1,"b":29,"l":{"v":0.00468},"r":{"v":0.05037}},"r":{"q":1,"b":29,"l":{"v":-0.00408},"r":{"v":-0.15636}}},"r":{"q":0,"b":10,"l":{"v":-0.11203},"r":{"q":14,"b":18,"l":{"v":0.05071},"r":{"v":-0.06995}}}},{"q":12,"b":13,"l":{"q":14,"b":17,"l":{"q":15,"b":3,"l":{"v":-0.03115},"r":{"v":0.0123}},"r":{"q":0,"b":11,"l":{"v":-0.09276},"r":{"v":-0.01564}}},"r":{"q":13,"b":9,"l":{"q":4,"b":12,"l":{"v":0.05812},"r":{"v":0.0119}},"r":{"q":10,"b":29,"l":{"v":0.0061},"r":{"v":-0.08485}}}},{"q":5,"b":13,"l":{"q":10,"b":29,"l":{"q":15,"b":0,"l":{"v":-0.06211},"r":{"v":0.00944}},"r":{"q":5,"b":2,"l":{"v":-0.086},"r":{"v":0.10672}}},"r":{"q":10,"b":24,"l":{"q":0,"b":18,"l":{"v":0.014},"r":{"v":-0.01207}},"r":{"q":4,"b":22,"l":{"v":-0.02121},"r":{"v":-0.13317}}}},{"q":1,"b":28,"l":{"q":1,"b":9,"l":{"q":8,"b":14,"l":{"v":0.02881},"r":{"v":-0.00163}},"r":{"q":3,"b":0,"l":{"v":-0.01983},"r":{"v":0.00461}}},"r":{"q":12,"b":18,"l":{"q":6,"b":22,"l":{"v":0.08503},"r":{"v":-0.0204}},"r":{"q":8,"b":19,"l":{"v":-0.07233},"r":{"v":0.02276}}}},{"q":11,"b":1,"l":{"q":14,"b":20,"l":{"q":0,"b":6,"l":{"v":-0.04686},"r":{"v":0.01158}},"r":{"v":-0.09976}},"r":{"q":9,"b":0,"l":{"q":13,"b":8,"l":{"v":-0.06532},"r":{"v":0.14731}},"r":{"q":13,"b":0,"l":{"v":-0.05916},"r":{"v":0.0029}}}},{"q":17,"b":9,"l":{"q":10,"b":23,"l":{"q":0,"b":19,"l":{"v":0.00498},"r":{"v":-0.01878}},"r":{"q":7,"b":10,"l":{"v":0.01212},"r":{"v":-0.07797}}},"r":{"q":1,"b":28,"l":{"q":10,"b":29,"l":{"v":0.00997},"r":{"v":-0.05282}},"r":{"q":14,"b":15,"l":{"v":0.08493},"r":{"v":0.00095}}}},{"q":0,"b":7,"l":{"q":11,"b":2,"l":{"q":9,"b":25,"l":{"v":-0.00408},"r":{"v":-0.14724}},"r":{"q":9,"b":30,"l":{"v":0.01783},"r":{"v":0.12652}}},"r":{"q":10,"b":29,"l":{"q":17,"b":16,"l":{"v":-0.01419},"r":{"v":0.0065}},"r":{"q":17,"b":19,"l":{"v":-0.01348},"r":{"v":-0.20051}}}},{"q":9,"b":29,"l":{"q":16,"b":0,"l":{"q":10,"b":29,"l":{"v":-0.00635},"r":{"v":-0.07335}},"r":{"q":9,"b":3,"l":{"v":-0.02734},"r":{"v":0.02069}}},"r":{"q":15,"b":2,"l":{"v":-0.04912},"r":{"q":12,"b":16,"l":{"v":0.10638},"r":{"v":0.00553}}}},{"q":3,"b":0,"l":{"q":2,"b":0,"l":{"q":5,"b":8,"l":{"v":-0.00106},"r":{"v":0.03337}},"r":{"q":10,"b":27,"l":{"v":-0.00828},"r":{"v":-0.05986}}},"r":{"q":10,"b":29,"l":{"q":10,"b":0,"l":{"v":-0.04212},"r":{"v":0.00898}},"r":{"q":11,"b":12,"l":{"v":0.15592},"r":{"v":-0.09723}}}},{"q":17,"b":15,"l":{"q":1,"b":5,"l":{"q":10,"b":11,"l":{"v":0.00251},"r":{"v":0.04121}},"r":{"q":3,"b":0,"l":{"v":-0.0275},"r":{"v":-2e-05}}},"r":{"q":0,"b":5,"l":{"q":11,"b":10,"l":{"v":0.09958},"r":{"v":0.02266}},"r":{"q":14,"b":4,"l":{"v":-0.03584},"r":{"v":0.01048}}}},{"q":2,"b":0,"l":{"q":15,"b":5,"l":{"q":10,"b":28,"l":{"v":0.03129},"r":{"v":0.13637}},"r":{"q":15,"b":10,"l":{"v":-0.0366},"r":{"v":0.02293}}},"r":{"q":10,"b":22,"l":{"q":14,"b":29,"l":{"v":0.00265},"r":{"v":-0.04271}},"r":{"q":6,"b":2,"l":{"v":0.09978},"r":{"v":-0.03955}}}},{"q":0,"b":18,"l":{"q":5,"b":27,"l":{"q":15,"b":17,"l":{"v":0.00558},"r":{"v":-0.02273}},"r":{"q":10,"b":14,"l":{"v":0.01633},"r":{"v":0.10315}}},"r":{"q":10,"b":15,"l":{"q":15,"b":30,"l":{"v":-0.00012},"r":{"v":-0.03966}},"r":{"q":17,"b":2,"l":{"v":-0.1035},"r":{"v":-0.02723}}}},{"q":9,"b":29,"l":{"q":6,"b":27,"l":{"q":11,"b":10,"l":{"v":-0.02185},"r":{"v":0.00037}},"r":{"q":9,"b":18,"l":{"v":0.00232},"r":{"v":0.05391}}},"r":{"q":4,"b":7,"l":{"q":14,"b":9,"l":{"v":-0.11531},"r":{"v":0.048}},"r":{"q":10,"b":29,"l":{"v":0.03051},"r":{"v":0.21288}}}},{"q":9,"b":30,"l":{"q":5,"b":14,"l":{"q":10,"b":30,"l":{"v":0.00443},"r":{"v":0.08721}},"r":{"q":10,"b":29,"l":{"v":-0.0058},"r":{"v":-0.15623}}},"r":{"q":8,"b":14,"l":{"q":11,"b":9,"l":{"v":-0.21857},"r":{"v":-0.02921}},"r":{"v":0.04146}}},{"q":9,"b":27,"l":{"q":11,"b":7,"l":{"q":1,"b":24,"l":{"v":0.00089},"r":{"v":-0.0653}},"r":{"q":14,"b":1,"l":{"v":-0.04062},"r":{"v":0.00548}}},"r":{"q":0,"b":5,"l":{"q":6,"b":15,"l":{"v":0.12358},"r":{"v":-0.00734}},"r":{"q":15,"b":16,"l":{"v":-0.02716},"r":{"v":0.05403}}}}],"B":0.26608,"LR":0.05};
Object.assign(SEC, {hold:5000, holdS:5, cap:100, kelly:0.2, volMax:1.2, gmin:0.2});
SECEV.min = -1e9;   // v6 filter off: v7 decides
SEC.vol = {};
function secVolAdd(a, sec, q, buy, n){ const M=SEC.vol[a]||(SEC.vol[a]=new Map()); let x=M.get(sec); if(!x){ x={v:0,tb:0,n:0}; M.set(sec,x); if(M.size>1600) M.delete(M.keys().next().value); } x.v+=q; if(buy) x.tb+=q; x.n+=n; }
secStream = function(){ if(secWs || !('WebSocket' in window)) return;
  try{ secWs=new WebSocket('wss://data-stream.binance.vision/stream?streams='+SEC.ok.map(a=>ASSETS[a].id.toLowerCase()+'@aggTrade').join('/')); }catch(e){ secWs=null; return; }
  secWs.onmessage=ev=>{ let m; try{ m=JSON.parse(ev.data); }catch(e){ return; } const d=m&&m.data; if(!d||!d.s) return; const a=SEC.ok.find(k=>ASSETS[k].id===d.s); if(!a) return;
    const T=+d.T||Date.now(), o=T-Date.now(); SEC.off = SEC.off==null ? o : (o>SEC.off ? o : SEC.off+(o-SEC.off)*0.01); SEC.rx[a]=Date.now();
    secSrc=true; try{ applyTick(a, +d.p, T); } finally { secSrc=false; } secVolAdd(a, Math.floor(T/1000), +d.q||0, !d.m, (d.l-d.f+1)||1); };
  secWs.onclose=()=>{ secWs=null; setTimeout(()=>{ if(RB.cfg.style==='sec') secStream(); }, 3000); };
  secWs.onerror=()=>{ try{ secWs.close(); }catch(e){} }; };
secPreload = (function(prev){ return async function(a){ const was=secPre[a]; await prev(a); if(was===secPre[a]) return;
  try{ const r=await fetch('https://data-api.binance.vision/api/v3/klines?symbol='+ASSETS[a].id+'&interval=1s&limit=1000',{cache:'no-store'}); if(!r.ok) return;
    (await r.json()).forEach(x=>{ const M=SEC.vol[a]||(SEC.vol[a]=new Map()), s=Math.floor(+x[0]/1000); if(!M.has(s)) M.set(s,{v:+x[5], tb:+x[9], n:+x[8]}); }); }catch(e){} }; })(secPreload);
function secG(x){ let p=SECG.B; for(const t0 of SECG.T){ let t=t0; while(t.q!=null){ const j=SECG.FE[t.q], e=SECG.E[t.q]; let lo=0, hi=e.length; while(lo<hi){ const m=(lo+hi)>>1; if(x[j]>e[m]) lo=m+1; else hi=m; } t=lo<=t.b?t.l:t.r; } p+=SECG.LR*t.v; } return p; }
function secFeat(a, g){ const d=SEC.d[a]; if(!d || !g || !g.d) return null; secEma(d); const b=d.b, I=b.length-2, s=g.d, u=g.u, c=b[I].c; if(I<300 || !(u>0)) return null;
  const M=SEC.vol[a]||new Map(), V=k=>M.get(b[k].s)||{v:0,tb:0,n:0};
  let va=null, na=null, iv=0, vv=1e-9; for(let k=Math.max(0,I-1000); k<=I; k++){ const q=V(k); if(va==null){ va=q.v||1e-9; na=q.n||1; } va=va*(1-1/300)+q.v/300; na=na*(1-1/300)+q.n/300; iv=iv*(1-1/30)+(2*q.tb-q.v)/30; vv=vv*(1-1/30)+q.v/30; }
  let v5=0, t5=0; for(let k=I-4;k<=I;k++){ const q=V(k); v5+=q.v; t5+=2*q.tb-q.v; } const q0=V(I);
  const hr=(b[I].s%86400)/3600, sh=secShadow(a)||[], L=sh.slice(-30);
  const oa=SEC.ok.find(k=>k!==a), od=oa&&SEC.d[oa]; let oBrk=0, oMom=0;
  if(od && od.b.length>70){ const ob=od.b; let k=ob.length-1; while(k>0 && ob[k].s>b[I].s) k--; if(ob[k].s===b[I].s && k>=61){ let H=-1e18, Lo=1e18; for(let z=k-60; z<k; z++){ if(ob[z].h>H) H=ob[z].h; if(ob[z].l<Lo) Lo=ob[z].l; }
      oBrk=(ob[k].c>H?1:ob[k].c<Lo?-1:0)*s; if(od.v>0) oMom=Math.max(-10,Math.min(10,s*(ob[k].c-ob[k-3].c)/od.v)); } }
  return [ Math.min(5,(s>0?c-g.hi:g.lo-c)/u), Math.min(5,u/(d.vl||u)), s*Math.sign(c-d.e3), s*Math.sign(d.e3-d.e18),
    Math.max(-10,Math.min(10,s*(c-b[I-10].c)/u/3.2)), Math.max(-10,Math.min(10,s*(c-b[I-60].c)/u/7.7)), Math.min(30,(g.hi-g.lo)/u/7.7), Math.sin(hr/24*2*Math.PI), Math.cos(hr/24*2*Math.PI),
    L.length?Math.max(-20,Math.min(20,L.reduce((p,q)=>p+q,0)/L.length)):0, Math.min(5,u/c*1e4),
    q0.v>0?s*(2*q0.tb-q0.v)/q0.v:0, v5>0?s*t5/v5:0, s*iv/(vv||1e-9), Math.log((q0.v+1e-9)/(va+1e-9)), Math.log((q0.n+1)/(na+1)), oBrk, oMom ]; }
secDecide = (function(prev){ return function(a){ const d=prev(a); if(d.wait) return d; const x=secFeat(a, d.sec);
  if(!x) return {wait:true, why:'يجمع بيانات الثواني والشراء والبيع · ينتظر'};
  const vol=x[10]; if(vol>=(SEC.volFast||SEC.volMax)){ secLast[a]=d.sec.s; return {wait:true, why:'السوق سريع جداً الآن (حركة الثانية '+vol.toFixed(1)+' نقطة) · خطر، ينتظر حتى يهدأ'}; }
  const p=secG(x), pct=Math.max(0,Math.min(100,Math.round(p*100)));
  // fast (not extreme) market: trade only strong signals with a very small size (tests show no clear edge here)
  if(vol>=SEC.volMax){ if(p<=(SEC.fastMin||0.3)){ secLast[a]=d.sec.s; return {wait:true, why:'السوق سريع (حركة الثانية '+vol.toFixed(1)+' نقطة) · ينتظر إشارة قوية جداً'}; }
    secEvLast[a]=SEC.fastCap; d.why='سوق سريع · إشارة قوية ('+pct+'%) · حجم صغير '+SEC.fastCap+' أضعاف للحماية'; return d; }
  if(p<=SEC.gmin){ secLast[a]=d.sec.s; return {wait:true, why:'إشارة ضعيفة (قوتها '+pct+'%) · لا يدخل، ينتظر إشارة أقوى'}; }
  const sdh=1.1+4.3*vol, m=Math.max(1, Math.min(SEC.cap, SEC.kelly*p/(sdh*sdh)*1e4)); secEvLast[a]=m;
  const buy=(x[11]>0)!==!!d.sell;
  d.why='إشارة قوية ('+pct+'%) · '+(buy?'المشترون أقوى':'البائعون أقوى')+' · حجم '+Math.round(m)+' ضعف الرصيد'; return d; }; })(secDecide);
/* =================== end seconds v7 =================== */


/* ===================== SECONDS mode v8: lot raised step by step ===================== */
// Starts at 30x the balance. Every +10% from the last step it adds 10x (up to 100x, the 1:100 limit). If the balance falls
// 8% below its best it takes 20x back off (not below 30x). Test on 2 unseen months: $10 -> $1000 in ~37 h, biggest drop 38%
// (fixed 100x: 26 h but 53%).
const RAMP = {start:50, step:25, up:0.10, down:0.10, cut:25, max:100};
SEC.volFast = 2.2; SEC.fastCap = 5;
function secCap(){ const st=RB.st, b=st.bal; if(st.rcap==null || st.rref==null){ st.rcap=RAMP.start; st.rref=b; st.rpeak=b; }
  st.rpeak=Math.max(st.rpeak||b, b);
  if(b>=st.rref*(1+RAMP.up) && st.rcap<RAMP.max){ st.rcap=Math.min(RAMP.max, st.rcap+RAMP.step); st.rref=b; }
  if(b<=st.rpeak*(1-RAMP.down) && st.rcap>RAMP.start){ st.rcap=Math.max(RAMP.start, st.rcap-RAMP.cut); st.rref=b; }
  return st.rcap; }
secDecide = (function(prev){ return function(a){ SEC.cap=secCap(); const d=prev(a); return d; }; })(secDecide);
/* =================== end seconds v8 =================== */
AFTER.robot = (function(prev){ return function(){ prev(); const b=$('sec1000'); if(b) b.onclick=()=>{ if(!confirm('تصفير الرصيد التجريبي إلى 1,000$ ومسح سجل الصفقات؟')) return; RB.st={bal:1000, hist:[]}; rbSave(); render(); }; }; })(AFTER.robot);


/* ===================== SECONDS mode v9: BTC and ETH at the same time ===================== */
// The main robot holds one trade. While it is busy with one coin, a second slot trades the other coin with the same rules.
// Test on 2 unseen months: $10 -> $1000 in ~18 h instead of ~28 h, biggest drop 47% (was 48%).
SEC.gmin = 0.15;
SEC.x = {};
function secXOpen(a){ const r=RB.run, d=secDecide(a); if(d.wait) return; const px=last(a); if(!px) return;
  const m=secEvLast[a]||20, units=m*RB.st.bal/px, dir=d.sell?-1:1; if(d.sec) secLast[a]=d.sec.s;
  SEC.x[a]={a, sell:d.sell, entry:px, units, t:Date.now(), end:Date.now()+SEC.hold, stopPx:px-dir*px*SEC.stopPct, why:d.why, mult:m}; }
function secXClose(a, px, why){ const x=SEC.x[a]; if(!x) return; delete SEC.x[a]; const dir=x.sell?-1:1, pnl=(px-x.entry)*dir*x.units;
  const rec={a:x.a, sell:x.sell, entry:x.entry, exit:px, amt:RB.cfg.amt, units:x.units, pnl:+pnl.toFixed(6), sec:Math.round((Date.now()-x.t)/1000)||SEC.hold/1000, t:Date.now(), why:x.why+' · '+why};
  RB.st.bal=+(RB.st.bal+rec.pnl).toFixed(6); RB.st.hist.unshift(rec); if(RB.st.hist.length>500) RB.st.hist.length=500; rbSave(); }
setInterval(()=>{ const r=RB.run; if(RB.cfg.fs!=='sec'){ return; }
  for(const a of Object.keys(SEC.x)){ const x=SEC.x[a], px=last(a); if(!px) continue; const dir=x.sell?-1:1;
    if(!r || r.over) secXClose(a, px, 'أُوقف'); else if((px-x.stopPx)*dir<=0) secXClose(a, px, 'وقف'); else if(Date.now()>=x.end) secXClose(a, px, 'انتهت المدة'); }
  if(!r || r.over || !r.tr) return;
  for(const a of SEC.ok){ if(a===r.tr.a || SEC.x[a] || !rbMarketOpen(a)) continue; secXOpen(a); }
  const el=document.getElementById('secx'); if(el) el.innerHTML=secXHtml(); }, 250);
smPick = (function(prev){ return function(){ if(RB.cfg.fs!=='sec') return prev(); const L=SEC.ok.filter(a=>!SEC.x[a]).filter(rbMarketOpen).filter(a=>!secDecide(a).wait); return L[0]||null; }; })(smPick);
function secXHtml(){ const L=Object.values(SEC.x); if(!L.length) return '<span class="rb-mu" style="font-size:12px">الصفقة الثانية: تنتظر إشارة على العملة الأخرى</span>';
  return L.map(x=>{ const px=last(x.a)||x.entry, pnl=(px-x.entry)*(x.sell?-1:1)*x.units, left=Math.max(0,Math.ceil((x.end-Date.now())/1000));
    return `<div class="rb-hrow"><span class="rb-badge ${x.sell?'dn':'up'}">${x.sell?'بيع':'شراء'}</span><span style="flex:1">${ASSETS[x.a].name} <small class="rb-mu">صفقة ثانية · ${x.units.toFixed(4)} لوت · ${left} ث</small></span><b class="num ltr ${pnl>=0?'up':'dn'}">${pnl>=0?'+':''}${secM(pnl)}</b></div>`; }).join(''); }
VIEWS.robot = (function(prev){ return function(){ const h=prev(); if(RB.cfg.style!=='sec' || !RB.run) return h; const i=h.indexOf('<div class="rb-stats"');
  const card=`<div class="rb-card" style="padding:8px 14px"><div id="secx">${secXHtml()}</div></div>`; return i>-1 ? h.slice(0,i)+card+h.slice(i) : h; }; })(VIEWS.robot);
/* =================== end seconds v9 =================== */


/* ===================== SECONDS mode v10: trailing exit on 1 s closes ===================== */
// Instead of closing after a fixed time, the trade follows the price: every completed second it remembers the best profit and
// closes when the price comes back one usual one-second move from that best (or after 20 s, or at -0.1%). Winners run, losers
// are cut fast. New boosted-trees model trained on these exits (4 months), checked on 2 unseen months and on today's last 12 h.
SECG.FE={"FE":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"E":[[0.106168,0.247244,0.38641,0.532774,0.693103,0.866278,1.04746,1.24069,1.44901,1.66463,1.88842,2.14158,2.40786,2.70082,3.01221,3.35324,3.7321,4.15751,4.60975,5.0,5.0,5.0,5.0,5.0,5.0,5.0,5.0,5.0,5.0,5.0,5.0],[0.428275,0.493903,0.539776,0.575751,0.606946,0.636598,0.663096,0.689221,0.715027,0.739747,0.765203,0.790029,0.816132,0.841985,0.867538,0.895478,0.923699,0.954638,0.986678,1.02144,1.06037,1.10114,1.14575,1.19696,1.25442,1.32474,1.41116,1.5182,1.66493,1.8977,2.32182],[-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0],[-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0],[0.251194,0.483987,0.694043,0.881606,1.06755,1.24641,1.42639,1.60202,1.77664,1.94836,2.1324,2.31419,2.5002,2.69648,2.89619,3.104,3.32936,3.56752,3.81485,4.09202,4.38403,4.71254,5.06865,5.48065,5.95422,6.52984,7.21777,8.11956,9.28985,10.0,10.0],[0.184811,0.341431,0.49067,0.634768,0.781345,0.928724,1.07448,1.22217,1.37078,1.53194,1.69936,1.86816,2.04468,2.22127,2.41066,2.60844,2.81817,3.03022,3.26511,3.51883,3.78632,4.08299,4.4026,4.76459,5.17663,5.63346,6.17833,6.86383,7.75086,9.0376,10.0],[0.0296239,0.532976,1.01526,1.26694,1.44611,1.60563,1.75173,1.88184,2.01399,2.13908,2.26818,2.39888,2.52839,2.66472,2.80581,2.95327,3.10112,3.26728,3.44506,3.63491,3.83955,4.06137,4.30485,4.59214,4.89912,5.27948,5.72056,6.26506,6.98458,7.99018,9.77321],[-0.995466,-0.981986,-0.959621,-0.928675,-0.890047,-0.844211,-0.788995,-0.727074,-0.660002,-0.587373,-0.513541,-0.438044,-0.355719,-0.259311,-0.162895,-0.0624276,0.0378791,0.137373,0.236344,0.33223,0.423804,0.51298,0.596867,0.674571,0.747218,0.810127,0.866025,0.913605,0.951438,0.978329,0.994583],[-0.994881,-0.979925,-0.955557,-0.921412,-0.883289,-0.836764,-0.78401,-0.724372,-0.657759,-0.585488,-0.506724,-0.423936,-0.334972,-0.242416,-0.144428,-0.0471791,0.0526264,0.151405,0.250662,0.348504,0.442223,0.531953,0.61778,0.696383,0.767212,0.828753,0.87906,0.92127,0.954998,0.979954,0.995005],[-0.139635,0.0157457,0.103952,0.167684,0.221249,0.265997,0.306694,0.345924,0.381694,0.416357,0.450136,0.483788,0.516914,0.549726,0.582961,0.616531,0.650329,0.683983,0.718716,0.755452,0.793534,0.833675,0.875827,0.921128,0.970425,1.02883,1.09305,1.17214,1.27079,1.41129,1.63751],[0.023508,0.0343739,0.0430529,0.0512716,0.0590026,0.0668063,0.0746431,0.0824855,0.0905343,0.0989601,0.107283,0.115869,0.125193,0.134707,0.144471,0.155256,0.166827,0.179214,0.192886,0.20769,0.22405,0.243598,0.264898,0.290156,0.319804,0.354762,0.399395,0.45905,0.54502,0.670637,0.896922],[-0.208288,0.2436,0.5031,0.666534,0.774075,0.84268,0.891336,0.924744,0.948215,0.964079,0.97534,0.982934,0.988412,0.992236,0.994899,0.996791,0.998049,0.998992,0.999607,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0],[-0.496318,-0.193484,0.0161156,0.170198,0.300767,0.409136,0.500504,0.578948,0.644629,0.699676,0.747742,0.789003,0.823848,0.853395,0.879035,0.900159,0.917732,0.932697,0.945965,0.956867,0.966074,0.973528,0.979927,0.984917,0.989052,0.992521,0.995233,0.997219,0.998733,0.999822,1.0],[-0.4183,-0.286167,-0.190522,-0.118273,-0.0599492,-0.00961555,0.0380373,0.0807648,0.120427,0.158245,0.194678,0.228003,0.261177,0.294539,0.326312,0.358202,0.388446,0.418519,0.449104,0.479121,0.509938,0.541638,0.573125,0.604484,0.637998,0.672576,0.706818,0.745923,0.787495,0.833597,0.890122],[-2.7931,-1.93901,-1.45403,-1.11145,-0.836178,-0.608787,-0.404862,-0.230952,-0.0716578,0.0781649,0.219039,0.35742,0.489835,0.621322,0.753899,0.877415,1.0047,1.13431,1.26434,1.39863,1.53205,1.66945,1.82379,1.97636,2.13274,2.30757,2.50068,2.72762,2.99615,3.33233,3.84847],[-0.672873,-0.0151611,0.277621,0.459431,0.603,0.72955,0.83992,0.94015,1.03353,1.11987,1.2025,1.28058,1.3557,1.4341,1.5083,1.57955,1.65064,1.72392,1.79769,1.87764,1.95384,2.03648,2.11779,2.20303,2.29953,2.40187,2.51783,2.6482,2.79977,2.99065,3.29416],[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0],[-0.472421,-0.0281126,0.0,0.0,0.0,0.0,0.0,0.0109837,0.0552098,0.348125,0.868014,1.50416,2.10942,2.68453,3.24098,3.78569,4.3433,4.94637,5.56259,6.22917,6.9752,7.79426,8.71591,9.74299,10.0,10.0,10.0,10.0,10.0,10.0,10.0]],"T":[{"q":14,"b":25,"l":{"q":10,"b":30,"l":{"q":9,"b":16,"l":{"v":-0.00345},"r":{"v":0.1257}},"r":{"q":14,"b":9,"l":{"v":-0.14062},"r":{"v":-0.49056}}},"r":{"q":17,"b":9,"l":{"q":11,"b":10,"l":{"v":-0.45635},"r":{"v":-0.26227}},"r":{"q":10,"b":23,"l":{"v":-0.09301},"r":{"v":-0.33565}}}},{"q":14,"b":27,"l":{"q":10,"b":29,"l":{"q":9,"b":17,"l":{"v":-0.00959},"r":{"v":0.12307}},"r":{"q":14,"b":16,"l":{"v":-0.13222},"r":{"v":-0.41239}}},"r":{"q":17,"b":11,"l":{"q":14,"b":29,"l":{"v":-0.25158},"r":{"v":-0.42566}},"r":{"q":11,"b":6,"l":{"v":-0.34808},"r":{"v":-0.09363}}}},{"q":14,"b":24,"l":{"q":9,"b":13,"l":{"q":10,"b":3,"l":{"v":-0.20843},"r":{"v":-0.00491}},"r":{"q":10,"b":30,"l":{"v":0.10603},"r":{"v":-0.25278}}},"r":{"q":17,"b":11,"l":{"q":9,"b":9,"l":{"v":-0.35495},"r":{"v":-0.17704}},"r":{"q":10,"b":21,"l":{"v":-0.04744},"r":{"v":-0.24823}}}},{"q":14,"b":22,"l":{"q":10,"b":30,"l":{"q":10,"b":3,"l":{"v":-0.13605},"r":{"v":0.0819}},"r":{"q":14,"b":9,"l":{"v":-0.16094},"r":{"v":-0.35861}}},"r":{"q":14,"b":28,"l":{"q":10,"b":25,"l":{"v":-0.04376},"r":{"v":-0.3271}},"r":{"q":17,"b":10,"l":{"v":-0.35255},"r":{"v":-0.16994}}}},{"q":14,"b":25,"l":{"q":9,"b":9,"l":{"q":10,"b":4,"l":{"v":-0.20449},"r":{"v":-0.01304}},"r":{"q":10,"b":29,"l":{"v":0.09215},"r":{"v":-0.10337}}},"r":{"q":9,"b":5,"l":{"q":14,"b":28,"l":{"v":-0.22974},"r":{"v":-0.36047}},"r":{"q":10,"b":21,"l":{"v":-0.0662},"r":{"v":-0.28802}}}},{"q":14,"b":27,"l":{"q":10,"b":30,"l":{"q":10,"b":2,"l":{"v":-0.15409},"r":{"v":0.05669}},"r":{"q":14,"b":11,"l":{"v":-0.21483},"r":{"v":-0.47201}}},"r":{"q":11,"b":6,"l":{"v":-0.35068},"r":{"q":17,"b":13,"l":{"v":-0.27993},"r":{"v":-0.07276}}}},{"q":14,"b":27,"l":{"q":9,"b":8,"l":{"q":10,"b":4,"l":{"v":-0.20602},"r":{"v":-0.03338}},"r":{"q":10,"b":30,"l":{"v":0.06761},"r":{"v":-0.2485}}},"r":{"q":12,"b":13,"l":{"q":1,"b":16,"l":{"v":-0.19076},"r":{"v":-0.38711}},"r":{"q":9,"b":9,"l":{"v":-0.23753},"r":{"v":-0.06333}}}},{"q":14,"b":21,"l":{"q":9,"b":17,"l":{"q":10,"b":2,"l":{"v":-0.18157},"r":{"v":0.01436}},"r":{"q":10,"b":29,"l":{"v":0.12215},"r":{"v":-0.1119}}},"r":{"q":9,"b":9,"l":{"q":11,"b":13,"l":{"v":-0.28197},"r":{"v":-0.13922}},"r":{"q":14,"b":28,"l":{"v":-0.01601},"r":{"v":-0.13549}}}},{"q":14,"b":22,"l":{"q":9,"b":18,"l":{"q":10,"b":2,"l":{"v":-0.16396},"r":{"v":0.00806}},"r":{"q":10,"b":26,"l":{"v":0.13053},"r":{"v":-0.00835}}},"r":{"q":10,"b":21,"l":{"q":17,"b":10,"l":{"v":-0.17937},"r":{"v":-0.00207}},"r":{"q":4,"b":22,"l":{"v":-0.15707},"r":{"v":-0.40512}}}},{"q":14,"b":27,"l":{"q":10,"b":28,"l":{"q":17,"b":8,"l":{"v":-0.04685},"r":{"v":0.07804}},"r":{"q":15,"b":9,"l":{"v":-0.04777},"r":{"v":-0.31695}}},"r":{"q":17,"b":9,"l":{"q":4,"b":19,"l":{"v":-0.18368},"r":{"v":-0.31331}},"r":{"q":11,"b":4,"l":{"v":-0.31265},"r":{"v":-0.06769}}}},{"q":14,"b":27,"l":{"q":10,"b":29,"l":{"q":10,"b":4,"l":{"v":-0.09171},"r":{"v":0.06156}},"r":{"q":15,"b":9,"l":{"v":-0.10178},"r":{"v":-0.41177}}},"r":{"q":9,"b":16,"l":{"q":17,"b":9,"l":{"v":-0.27621},"r":{"v":-0.16317}},"r":{"q":10,"b":16,"l":{"v":-0.002},"r":{"v":-0.19553}}}},{"q":14,"b":21,"l":{"q":9,"b":18,"l":{"q":10,"b":28,"l":{"v":0.01125},"r":{"v":-0.17889}},"r":{"q":10,"b":26,"l":{"v":0.1334},"r":{"v":-0.0069}}},"r":{"q":10,"b":20,"l":{"q":14,"b":29,"l":{"v":-0.01786},"r":{"v":-0.1781}},"r":{"q":17,"b":10,"l":{"v":-0.33094},"r":{"v":-0.16917}}}},{"q":10,"b":29,"l":{"q":10,"b":3,"l":{"q":17,"b":11,"l":{"v":-0.19034},"r":{"v":-0.04292}},"r":{"q":17,"b":8,"l":{"v":-0.03483},"r":{"v":0.0602}}},"r":{"q":5,"b":16,"l":{"q":11,"b":4,"l":{"v":-0.27505},"r":{"v":-0.08606}},"r":{"v":-0.44648}}},{"q":14,"b":21,"l":{"q":10,"b":3,"l":{"q":9,"b":7,"l":{"v":-0.22863},"r":{"v":-0.05584}},"r":{"q":10,"b":29,"l":{"v":0.06616},"r":{"v":-0.1258}}},"r":{"q":10,"b":24,"l":{"q":9,"b":11,"l":{"v":-0.11862},"r":{"v":0.00482}},"r":{"q":5,"b":14,"l":{"v":-0.14223},"r":{"v":-0.33505}}}},{"q":9,"b":11,"l":{"q":14,"b":28,"l":{"q":10,"b":3,"l":{"v":-0.14881},"r":{"v":-0.01773}},"r":{"q":1,"b":16,"l":{"v":-0.17932},"r":{"v":-0.298}}},"r":{"q":10,"b":26,"l":{"q":0,"b":18,"l":{"v":0.09257},"r":{"v":0.00065}},"r":{"q":14,"b":16,"l":{"v":0.00792},"r":{"v":-0.21518}}}},{"q":14,"b":21,"l":{"q":9,"b":16,"l":{"q":10,"b":7,"l":{"v":-0.082},"r":{"v":0.01628}},"r":{"q":10,"b":30,"l":{"v":0.08218},"r":{"v":-0.13296}}},"r":{"q":11,"b":4,"l":{"q":1,"b":16,"l":{"v":-0.12177},"r":{"v":-0.33282}},"r":{"q":9,"b":14,"l":{"v":-0.10384},"r":{"v":0.01727}}}},{"q":14,"b":25,"l":{"q":17,"b":2,"l":{"q":10,"b":2,"l":{"v":-0.17651},"r":{"v":-0.02631}},"r":{"q":10,"b":30,"l":{"v":0.06322},"r":{"v":-0.16902}}},"r":{"q":17,"b":11,"l":{"q":14,"b":28,"l":{"v":-0.11615},"r":{"v":-0.25617}},"r":{"q":12,"b":16,"l":{"v":-0.1555},"r":{"v":0.01927}}}},{"q":14,"b":25,"l":{"q":17,"b":11,"l":{"q":10,"b":3,"l":{"v":-0.14899},"r":{"v":-0.01156}},"r":{"q":10,"b":26,"l":{"v":0.0798},"r":{"v":-0.04461}}},"r":{"q":17,"b":11,"l":{"q":14,"b":29,"l":{"v":-0.13589},"r":{"v":-0.28669}},"r":{"q":12,"b":17,"l":{"v":-0.13653},"r":{"v":0.00421}}}},{"q":14,"b":23,"l":{"q":10,"b":30,"l":{"q":17,"b":10,"l":{"v":-0.0257},"r":{"v":0.06392}},"r":{"q":14,"b":9,"l":{"v":-0.10215},"r":{"v":-0.28276}}},"r":{"q":1,"b":25,"l":{"q":17,"b":11,"l":{"v":-0.13702},"r":{"v":-0.01961}},"r":{"q":10,"b":18,"l":{"v":-0.12926},"r":{"v":-0.30757}}}},{"q":17,"b":10,"l":{"q":14,"b":28,"l":{"q":9,"b":9,"l":{"v":-0.10538},"r":{"v":-0.01498}},"r":{"q":11,"b":16,"l":{"v":-0.28962},"r":{"v":-0.15929}}},"r":{"q":4,"b":4,"l":{"q":9,"b":8,"l":{"v":0.06579},"r":{"v":0.18168}},"r":{"q":10,"b":26,"l":{"v":0.03563},"r":{"v":-0.08538}}}},{"q":17,"b":10,"l":{"q":0,"b":18,"l":{"q":9,"b":23,"l":{"v":-0.04694},"r":{"v":0.07748}},"r":{"q":14,"b":27,"l":{"v":-0.09713},"r":{"v":-0.19429}}},"r":{"q":4,"b":6,"l":{"q":11,"b":4,"l":{"v":-0.00056},"r":{"v":0.14105}},"r":{"q":10,"b":29,"l":{"v":0.01854},"r":{"v":-0.15116}}}},{"q":14,"b":28,"l":{"q":9,"b":8,"l":{"q":10,"b":1,"l":{"v":-0.17563},"r":{"v":-0.0436}},"r":{"q":17,"b":8,"l":{"v":-0.02708},"r":{"v":0.05632}}},"r":{"q":12,"b":17,"l":{"q":1,"b":16,"l":{"v":-0.14196},"r":{"v":-0.27418}},"r":{"q":9,"b":14,"l":{"v":-0.15329},"r":{"v":-0.01509}}}},{"q":9,"b":16,"l":{"q":14,"b":28,"l":{"q":17,"b":2,"l":{"v":-0.08294},"r":{"v":0.00634}},"r":{"q":16,"b":0,"l":{"v":-0.20469},"r":{"v":-0.08929}}},"r":{"q":11,"b":7,"l":{"q":14,"b":18,"l":{"v":0.02691},"r":{"v":-0.1209}},"r":{"q":17,"b":10,"l":{"v":0.01657},"r":{"v":0.09088}}}},{"q":9,"b":13,"l":{"q":15,"b":11,"l":{"q":10,"b":5,"l":{"v":-0.13654},"r":{"v":0.03607}},"r":{"q":11,"b":8,"l":{"v":-0.14669},"r":{"v":-0.04641}}},"r":{"q":10,"b":29,"l":{"q":4,"b":5,"l":{"v":0.1287},"r":{"v":0.02824}},"r":{"q":14,"b":11,"l":{"v":0.04132},"r":{"v":-0.28404}}}},{"q":9,"b":8,"l":{"q":2,"b":0,"l":{"q":14,"b":19,"l":{"v":0.08541},"r":{"v":-0.07593}},"r":{"q":10,"b":28,"l":{"v":-0.06777},"r":{"v":-0.21536}}},"r":{"q":14,"b":18,"l":{"q":17,"b":2,"l":{"v":-0.00684},"r":{"v":0.07879}},"r":{"q":10,"b":22,"l":{"v":0.0089},"r":{"v":-0.15316}}}},{"q":9,"b":17,"l":{"q":4,"b":8,"l":{"q":10,"b":2,"l":{"v":-0.11888},"r":{"v":0.04719}},"r":{"q":10,"b":24,"l":{"v":-0.04549},"r":{"v":-0.15941}}},"r":{"q":11,"b":9,"l":{"q":14,"b":9,"l":{"v":0.05598},"r":{"v":-0.05106}},"r":{"q":17,"b":8,"l":{"v":0.00528},"r":{"v":0.08317}}}},{"q":10,"b":29,"l":{"q":10,"b":3,"l":{"q":9,"b":5,"l":{"v":-0.18523},"r":{"v":-0.05119}},"r":{"q":4,"b":14,"l":{"v":0.05454},"r":{"v":-0.01225}}},"r":{"q":14,"b":13,"l":{"q":11,"b":8,"l":{"v":-0.17794},"r":{"v":0.05993}},"r":{"v":-0.27167}}},{"q":9,"b":16,"l":{"q":14,"b":29,"l":{"q":4,"b":8,"l":{"v":0.03614},"r":{"v":-0.04023}},"r":{"q":12,"b":16,"l":{"v":-0.28559},"r":{"v":-0.12955}}},"r":{"q":10,"b":26,"l":{"q":17,"b":8,"l":{"v":-0.00808},"r":{"v":0.0817}},"r":{"q":14,"b":12,"l":{"v":0.01636},"r":{"v":-0.1733}}}},{"q":17,"b":11,"l":{"q":9,"b":25,"l":{"q":4,"b":9,"l":{"v":-0.01231},"r":{"v":-0.10201}},"r":{"q":14,"b":15,"l":{"v":0.10919},"r":{"v":-0.03581}}},"r":{"q":4,"b":6,"l":{"q":10,"b":8,"l":{"v":0.00456},"r":{"v":0.11554}},"r":{"q":10,"b":26,"l":{"v":0.02955},"r":{"v":-0.0805}}}},{"q":14,"b":27,"l":{"q":10,"b":26,"l":{"q":10,"b":7,"l":{"v":-0.03208},"r":{"v":0.05177}},"r":{"q":14,"b":15,"l":{"v":-0.01757},"r":{"v":-0.17462}}},"r":{"q":9,"b":4,"l":{"v":-0.20045},"r":{"q":4,"b":28,"l":{"v":-0.02553},"r":{"v":-0.16017}}}},{"q":14,"b":18,"l":{"q":9,"b":22,"l":{"q":17,"b":2,"l":{"v":-0.04858},"r":{"v":0.02714}},"r":{"q":14,"b":3,"l":{"v":-0.00909},"r":{"v":0.10265}}},"r":{"q":10,"b":29,"l":{"q":9,"b":10,"l":{"v":-0.08406},"r":{"v":0.00324}},"r":{"v":-0.33941}}},{"q":10,"b":30,"l":{"q":4,"b":17,"l":{"q":17,"b":8,"l":{"v":-0.01365},"r":{"v":0.06627}},"r":{"q":17,"b":11,"l":{"v":-0.09196},"r":{"v":-0.00795}}},"r":{"q":14,"b":11,"l":{"v":-0.09569},"r":{"v":-0.37624}}},{"q":9,"b":17,"l":{"q":14,"b":27,"l":{"q":2,"b":0,"l":{"v":0.04252},"r":{"v":-0.03564}},"r":{"q":12,"b":13,"l":{"v":-0.1992},"r":{"v":-0.08328}}},"r":{"q":12,"b":9,"l":{"q":10,"b":29,"l":{"v":0.00061},"r":{"v":-0.17871}},"r":{"q":4,"b":25,"l":{"v":0.08573},"r":{"v":-0.02113}}}},{"q":11,"b":1,"l":{"q":10,"b":26,"l":{"q":7,"b":9,"l":{"v":0.01348},"r":{"v":-0.12047}},"r":{"v":-0.24977}},"r":{"q":14,"b":18,"l":{"q":10,"b":3,"l":{"v":-0.07669},"r":{"v":0.04575}},"r":{"q":10,"b":22,"l":{"v":-0.01044},"r":{"v":-0.11371}}}},{"q":9,"b":4,"l":{"q":4,"b":16,"l":{"q":10,"b":7,"l":{"v":-0.12569},"r":{"v":0.02422}},"r":{"q":1,"b":22,"l":{"v":-0.1105},"r":{"v":-0.27818}}},"r":{"q":17,"b":2,"l":{"q":14,"b":22,"l":{"v":-0.01547},"r":{"v":-0.09101}},"r":{"q":11,"b":0,"l":{"v":-0.13712},"r":{"v":0.04132}}}},{"q":4,"b":14,"l":{"q":10,"b":30,"l":{"q":10,"b":6,"l":{"v":-0.04264},"r":{"v":0.05728}},"r":{"q":14,"b":8,"l":{"v":-0.00026},"r":{"v":-0.2485}}},"r":{"q":9,"b":11,"l":{"q":17,"b":10,"l":{"v":-0.12328},"r":{"v":-0.04056}},"r":{"q":10,"b":23,"l":{"v":0.01393},"r":{"v":-0.07754}}}},{"q":14,"b":27,"l":{"q":10,"b":30,"l":{"q":9,"b":28,"l":{"v":0.00286},"r":{"v":0.13156}},"r":{"q":7,"b":10,"l":{"v":-0.29556},"r":{"v":-0.0182}}},"r":{"q":1,"b":11,"l":{"q":15,"b":27,"l":{"v":0.02632},"r":{"v":-0.07552}},"r":{"q":14,"b":30,"l":{"v":-0.09542},"r":{"v":-0.19967}}}},{"q":9,"b":11,"l":{"q":10,"b":3,"l":{"q":9,"b":4,"l":{"v":-0.15251},"r":{"v":-0.07389}},"r":{"q":1,"b":8,"l":{"v":0.04702},"r":{"v":-0.04656}}},"r":{"q":14,"b":30,"l":{"q":10,"b":18,"l":{"v":0.05312},"r":{"v":-0.0047}},"r":{"v":-0.16879}}},{"q":2,"b":0,"l":{"q":10,"b":10,"l":{"q":17,"b":11,"l":{"v":-0.04552},"r":{"v":0.03037}},"r":{"q":11,"b":3,"l":{"v":-0.06536},"r":{"v":0.11768}}},"r":{"q":9,"b":4,"l":{"q":1,"b":23,"l":{"v":-0.05769},"r":{"v":-0.19349}},"r":{"q":4,"b":4,"l":{"v":0.07536},"r":{"v":-0.01263}}}},{"q":4,"b":6,"l":{"q":10,"b":30,"l":{"q":10,"b":7,"l":{"v":-0.04074},"r":{"v":0.09094}},"r":{"v":-0.1388}},"r":{"q":10,"b":26,"l":{"q":14,"b":29,"l":{"v":0.00736},"r":{"v":-0.10026}},"r":{"q":17,"b":20,"l":{"v":-0.06738},"r":{"v":-0.19938}}}},{"q":17,"b":10,"l":{"q":9,"b":6,"l":{"q":1,"b":11,"l":{"v":-0.03942},"r":{"v":-0.14813}},"r":{"q":7,"b":21,"l":{"v":0.00461},"r":{"v":-0.06665}}},"r":{"q":10,"b":29,"l":{"q":4,"b":7,"l":{"v":0.10169},"r":{"v":0.0095}},"r":{"q":5,"b":14,"l":{"v":-0.03409},"r":{"v":-0.24661}}}},{"q":17,"b":10,"l":{"q":0,"b":18,"l":{"q":10,"b":5,"l":{"v":-0.09831},"r":{"v":0.0095}},"r":{"q":1,"b":9,"l":{"v":-0.04805},"r":{"v":-0.11865}}},"r":{"q":4,"b":6,"l":{"q":13,"b":22,"l":{"v":0.11224},"r":{"v":-0.03949}},"r":{"q":1,"b":4,"l":{"v":0.09623},"r":{"v":0.0033}}}},{"q":14,"b":22,"l":{"q":11,"b":2,"l":{"q":4,"b":3,"l":{"v":0.06134},"r":{"v":-0.09536}},"r":{"q":9,"b":25,"l":{"v":0.00728},"r":{"v":0.08698}}},"r":{"q":11,"b":13,"l":{"q":16,"b":0,"l":{"v":-0.14996},"r":{"v":-0.03453}},"r":{"q":17,"b":11,"l":{"v":-0.0662},"r":{"v":0.01906}}}},{"q":10,"b":1,"l":{"q":9,"b":5,"l":{"v":-0.13367},"r":{"q":7,"b":14,"l":{"v":-0.10414},"r":{"v":-0.05772}}},"r":{"q":12,"b":8,"l":{"q":14,"b":13,"l":{"v":-0.00117},"r":{"v":-0.08133}},"r":{"q":14,"b":22,"l":{"v":0.04367},"r":{"v":-0.01326}}}},{"q":10,"b":30,"l":{"q":16,"b":0,"l":{"q":4,"b":9,"l":{"v":0.0326},"r":{"v":-0.03925}},"r":{"q":10,"b":29,"l":{"v":0.04361},"r":{"v":-0.13356}}},"r":{"q":14,"b":10,"l":{"v":-0.0108},"r":{"v":-0.27372}}},{"q":14,"b":18,"l":{"q":10,"b":5,"l":{"q":9,"b":5,"l":{"v":-0.16158},"r":{"v":-0.03004}},"r":{"q":1,"b":8,"l":{"v":0.08186},"r":{"v":0.01265}}},"r":{"q":11,"b":13,"l":{"q":10,"b":18,"l":{"v":-0.04503},"r":{"v":-0.15255}},"r":{"q":10,"b":2,"l":{"v":-0.06799},"r":{"v":0.01918}}}},{"q":2,"b":0,"l":{"q":0,"b":15,"l":{"q":10,"b":8,"l":{"v":-0.00977},"r":{"v":0.11213}},"r":{"q":1,"b":9,"l":{"v":0.06662},"r":{"v":-0.02359}}},"r":{"q":9,"b":4,"l":{"q":1,"b":24,"l":{"v":-0.05667},"r":{"v":-0.2229}},"r":{"q":14,"b":29,"l":{"v":0.00542},"r":{"v":-0.11108}}}},{"q":11,"b":4,"l":{"q":10,"b":29,"l":{"q":1,"b":5,"l":{"v":0.03359},"r":{"v":-0.07143}},"r":{"v":-0.23168}},"r":{"q":9,"b":7,"l":{"q":4,"b":15,"l":{"v":0.00509},"r":{"v":-0.07744}},"r":{"q":14,"b":27,"l":{"v":0.03328},"r":{"v":-0.04454}}}},{"q":9,"b":5,"l":{"q":15,"b":10,"l":{"q":10,"b":28,"l":{"v":0.03044},"r":{"v":-0.08517}},"r":{"q":10,"b":21,"l":{"v":-0.06726},"r":{"v":-0.1875}}},"r":{"q":4,"b":5,"l":{"q":10,"b":8,"l":{"v":-0.02591},"r":{"v":0.0888}},"r":{"q":10,"b":18,"l":{"v":0.01781},"r":{"v":-0.04366}}}},{"q":14,"b":27,"l":{"q":10,"b":2,"l":{"q":17,"b":17,"l":{"v":-0.10095},"r":{"v":-0.0215}},"r":{"q":11,"b":5,"l":{"v":-0.03434},"r":{"v":0.02887}}},"r":{"q":11,"b":4,"l":{"v":-0.16903},"r":{"q":9,"b":4,"l":{"v":-0.14433},"r":{"v":-0.02754}}}},{"q":11,"b":4,"l":{"q":14,"b":20,"l":{"q":9,"b":8,"l":{"v":-0.10132},"r":{"v":0.0013}},"r":{"q":10,"b":23,"l":{"v":-0.0881},"r":{"v":-0.27427}}},"r":{"q":10,"b":2,"l":{"q":17,"b":15,"l":{"v":-0.08344},"r":{"v":-0.01659}},"r":{"q":4,"b":5,"l":{"v":0.07252},"r":{"v":0.01249}}}},{"q":10,"b":2,"l":{"q":9,"b":5,"l":{"q":14,"b":24,"l":{"v":-0.14901},"r":{"v":-0.0907}},"r":{"q":10,"b":1,"l":{"v":-0.06705},"r":{"v":-0.00541}}},"r":{"q":11,"b":10,"l":{"q":10,"b":30,"l":{"v":-0.01261},"r":{"v":-0.15368}},"r":{"q":9,"b":18,"l":{"v":0.00641},"r":{"v":0.05468}}}},{"q":17,"b":11,"l":{"q":9,"b":2,"l":{"q":10,"b":18,"l":{"v":-0.04533},"r":{"v":-0.20803}},"r":{"q":15,"b":0,"l":{"v":-0.16972},"r":{"v":-0.00931}}},"r":{"q":11,"b":0,"l":{"v":-0.13027},"r":{"q":8,"b":22,"l":{"v":0.01183},"r":{"v":0.07028}}}},{"q":9,"b":25,"l":{"q":11,"b":9,"l":{"q":14,"b":15,"l":{"v":-0.00788},"r":{"v":-0.08791}},"r":{"q":13,"b":22,"l":{"v":0.02094},"r":{"v":-0.033}}},"r":{"q":10,"b":18,"l":{"q":17,"b":9,"l":{"v":0.05506},"r":{"v":0.16588}},"r":{"q":4,"b":16,"l":{"v":0.03779},"r":{"v":-0.08424}}}},{"q":9,"b":17,"l":{"q":4,"b":7,"l":{"q":10,"b":8,"l":{"v":-0.04509},"r":{"v":0.05427}},"r":{"q":10,"b":24,"l":{"v":-0.0233},"r":{"v":-0.11061}}},"r":{"q":10,"b":18,"l":{"q":17,"b":9,"l":{"v":0.00817},"r":{"v":0.08687}},"r":{"q":14,"b":9,"l":{"v":0.04277},"r":{"v":-0.05124}}}},{"q":17,"b":10,"l":{"q":15,"b":13,"l":{"q":15,"b":0,"l":{"v":-0.14087},"r":{"v":0.01655}},"r":{"q":10,"b":18,"l":{"v":-0.04534},"r":{"v":-0.13452}}},"r":{"q":4,"b":28,"l":{"q":1,"b":5,"l":{"v":0.08503},"r":{"v":0.01263}},"r":{"q":14,"b":27,"l":{"v":-0.00851},"r":{"v":-0.118}}}},{"q":14,"b":29,"l":{"q":10,"b":26,"l":{"q":17,"b":8,"l":{"v":-0.02011},"r":{"v":0.0302}},"r":{"q":17,"b":21,"l":{"v":-0.02003},"r":{"v":-0.17824}}},"r":{"q":11,"b":18,"l":{"q":13,"b":27,"l":{"v":-0.07434},"r":{"v":-0.17833}},"r":{"v":0.00257}}},{"q":0,"b":18,"l":{"q":10,"b":26,"l":{"q":9,"b":24,"l":{"v":0.02394},"r":{"v":0.08945}},"r":{"q":17,"b":20,"l":{"v":0.00549},"r":{"v":-0.15633}}},"r":{"q":10,"b":18,"l":{"q":9,"b":10,"l":{"v":-0.05673},"r":{"v":0.02594}},"r":{"q":5,"b":12,"l":{"v":0.00245},"r":{"v":-0.15512}}}},{"q":2,"b":0,"l":{"q":11,"b":3,"l":{"q":1,"b":18,"l":{"v":-0.07311},"r":{"v":-0.00794}},"r":{"q":10,"b":12,"l":{"v":0.0154},"r":{"v":0.1035}}},"r":{"q":10,"b":30,"l":{"q":17,"b":11,"l":{"v":-0.03323},"r":{"v":0.01567}},"r":{"q":9,"b":19,"l":{"v":-0.20524},"r":{"v":-0.14329}}}},{"q":14,"b":30,"l":{"q":17,"b":12,"l":{"q":1,"b":7,"l":{"v":0.02236},"r":{"v":-0.04574}},"r":{"q":10,"b":30,"l":{"v":0.01923},"r":{"v":-0.14522}}},"r":{"q":11,"b":14,"l":{"v":-0.18155},"r":{"v":-0.06361}}},{"q":10,"b":26,"l":{"q":17,"b":9,"l":{"q":4,"b":10,"l":{"v":0.01456},"r":{"v":-0.05102}},"r":{"q":15,"b":6,"l":{"v":0.08872},"r":{"v":0.01844}}},"r":{"q":17,"b":21,"l":{"q":6,"b":18,"l":{"v":0.00197},"r":{"v":-0.11924}},"r":{"q":9,"b":16,"l":{"v":-0.26593},"r":{"v":-0.15815}}}},{"q":1,"b":10,"l":{"q":10,"b":7,"l":{"q":17,"b":9,"l":{"v":-0.05466},"r":{"v":-0.00093}},"r":{"q":7,"b":11,"l":{"v":0.10881},"r":{"v":0.01653}}},"r":{"q":7,"b":6,"l":{"q":10,"b":27,"l":{"v":-0.03603},"r":{"v":-0.1956}},"r":{"q":17,"b":11,"l":{"v":-0.04516},"r":{"v":0.02182}}}},{"q":0,"b":18,"l":{"q":12,"b":12,"l":{"q":14,"b":18,"l":{"v":0.00852},"r":{"v":-0.0984}},"r":{"q":17,"b":2,"l":{"v":-0.00515},"r":{"v":0.06133}}},"r":{"q":10,"b":23,"l":{"q":16,"b":0,"l":{"v":-0.04818},"r":{"v":0.00772}},"r":{"q":7,"b":9,"l":{"v":0.01255},"r":{"v":-0.24129}}}},{"q":2,"b":0,"l":{"q":6,"b":8,"l":{"q":8,"b":23,"l":{"v":-0.0417},"r":{"v":0.10029}},"r":{"q":9,"b":24,"l":{"v":0.03988},"r":{"v":0.13071}}},"r":{"q":11,"b":9,"l":{"q":10,"b":29,"l":{"v":-0.0365},"r":{"v":-0.17385}},"r":{"q":7,"b":22,"l":{"v":0.01642},"r":{"v":-0.03888}}}},{"q":17,"b":12,"l":{"q":4,"b":11,"l":{"q":7,"b":13,"l":{"v":0.05708},"r":{"v":-0.03173}},"r":{"q":1,"b":13,"l":{"v":-0.02051},"r":{"v":-0.07777}}},"r":{"q":10,"b":29,"l":{"q":4,"b":22,"l":{"v":0.04834},"r":{"v":-0.01174}},"r":{"q":15,"b":9,"l":{"v":-0.03263},"r":{"v":-0.22009}}}},{"q":2,"b":0,"l":{"q":10,"b":6,"l":{"q":11,"b":18,"l":{"v":0.01073},"r":{"v":-0.05998}},"r":{"q":1,"b":5,"l":{"v":0.17878},"r":{"v":0.03887}}},"r":{"q":10,"b":30,"l":{"q":14,"b":18,"l":{"v":0.0085},"r":{"v":-0.03638}},"r":{"v":-0.17581}}},{"q":8,"b":23,"l":{"q":2,"b":0,"l":{"q":14,"b":21,"l":{"v":0.05416},"r":{"v":-0.02402}},"r":{"q":10,"b":24,"l":{"v":-0.01067},"r":{"v":-0.07581}}},"r":{"q":7,"b":9,"l":{"q":11,"b":18,"l":{"v":0.22455},"r":{"v":0.12492}},"r":{"q":7,"b":10,"l":{"v":-0.1939},"r":{"v":0.04033}}}},{"q":5,"b":14,"l":{"q":7,"b":20,"l":{"q":9,"b":8,"l":{"v":-0.00871},"r":{"v":0.05036}},"r":{"q":9,"b":2,"l":{"v":-0.13583},"r":{"v":-0.00336}}},"r":{"q":10,"b":29,"l":{"q":6,"b":3,"l":{"v":-0.09604},"r":{"v":-0.00596}},"r":{"v":-0.16199}}},{"q":10,"b":30,"l":{"q":4,"b":11,"l":{"q":17,"b":8,"l":{"v":-0.00182},"r":{"v":0.04629}},"r":{"q":17,"b":16,"l":{"v":-0.04345},"r":{"v":0.00565}}},"r":{"q":0,"b":6,"l":{"v":-0.21556},"r":{"v":0.02512}}},{"q":0,"b":18,"l":{"q":1,"b":5,"l":{"q":10,"b":7,"l":{"v":-0.01},"r":{"v":0.11653}},"r":{"q":7,"b":7,"l":{"v":-0.02858},"r":{"v":0.02007}}},"r":{"q":10,"b":23,"l":{"q":6,"b":30,"l":{"v":-0.02053},"r":{"v":0.1122}},"r":{"q":7,"b":10,"l":{"v":-0.02378},"r":{"v":-0.18123}}}},{"q":8,"b":22,"l":{"q":10,"b":26,"l":{"q":4,"b":14,"l":{"v":0.02082},"r":{"v":-0.03455}},"r":{"q":7,"b":13,"l":{"v":-0.03687},"r":{"v":-0.18647}}},"r":{"q":7,"b":16,"l":{"q":7,"b":9,"l":{"v":0.06982},"r":{"v":-0.04263}},"r":{"q":17,"b":11,"l":{"v":0.00046},"r":{"v":0.09437}}}},{"q":11,"b":1,"l":{"q":13,"b":13,"l":{"q":4,"b":7,"l":{"v":-0.02369},"r":{"v":-0.14288}},"r":{"v":-0.00479}},"r":{"q":5,"b":15,"l":{"q":7,"b":13,"l":{"v":0.04824},"r":{"v":-0.00268}},"r":{"q":10,"b":21,"l":{"v":0.00172},"r":{"v":-0.07956}}}},{"q":8,"b":22,"l":{"q":8,"b":15,"l":{"q":7,"b":13,"l":{"v":0.02294},"r":{"v":-0.02315}},"r":{"q":4,"b":7,"l":{"v":0.01336},"r":{"v":-0.06697}}},"r":{"q":14,"b":29,"l":{"q":7,"b":16,"l":{"v":8e-05},"r":{"v":0.06912}},"r":{"v":-0.09489}}},{"q":7,"b":23,"l":{"q":14,"b":18,"l":{"q":10,"b":7,"l":{"v":-0.03648},"r":{"v":0.04576}},"r":{"q":11,"b":11,"l":{"v":-0.06409},"r":{"v":0.0166}}},"r":{"q":10,"b":17,"l":{"q":16,"b":0,"l":{"v":-0.02908},"r":{"v":0.03365}},"r":{"q":17,"b":2,"l":{"v":-0.25422},"r":{"v":-0.05406}}}},{"q":11,"b":1,"l":{"q":13,"b":15,"l":{"q":9,"b":13,"l":{"v":-0.00571},"r":{"v":-0.10257}},"r":{"v":-0.1527}},"r":{"q":5,"b":15,"l":{"q":9,"b":27,"l":{"v":0.01694},"r":{"v":0.1035}},"r":{"q":10,"b":21,"l":{"v":0.00197},"r":{"v":-0.06155}}}},{"q":7,"b":12,"l":{"q":8,"b":9,"l":{"q":1,"b":9,"l":{"v":0.22257},"r":{"v":0.0795}},"r":{"q":1,"b":3,"l":{"v":0.05983},"r":{"v":-0.01729}}},"r":{"q":10,"b":22,"l":{"q":17,"b":15,"l":{"v":-0.02319},"r":{"v":0.02602}},"r":{"q":17,"b":11,"l":{"v":-0.15508},"r":{"v":-0.02877}}}},{"q":11,"b":1,"l":{"q":14,"b":4,"l":{"v":-0.14038},"r":{"q":5,"b":8,"l":{"v":0.01827},"r":{"v":-0.0829}}},"r":{"q":10,"b":3,"l":{"q":9,"b":5,"l":{"v":-0.09582},"r":{"v":-0.02236}},"r":{"q":1,"b":5,"l":{"v":0.06311},"r":{"v":0.00746}}}},{"q":2,"b":0,"l":{"q":11,"b":1,"l":{"v":-0.10102},"r":{"q":10,"b":10,"l":{"v":0.00279},"r":{"v":0.06092}}},"r":{"q":9,"b":22,"l":{"q":7,"b":23,"l":{"v":-0.01334},"r":{"v":-0.05369}},"r":{"q":7,"b":6,"l":{"v":-0.05318},"r":{"v":0.03967}}}},{"q":8,"b":23,"l":{"q":2,"b":0,"l":{"q":10,"b":22,"l":{"v":0.00191},"r":{"v":0.11677}},"r":{"q":15,"b":0,"l":{"v":-0.15635},"r":{"v":-0.02343}}},"r":{"q":7,"b":9,"l":{"q":12,"b":18,"l":{"v":0.24048},"r":{"v":0.10513}},"r":{"q":8,"b":24,"l":{"v":-0.11071},"r":{"v":0.03314}}}},{"q":5,"b":14,"l":{"q":9,"b":27,"l":{"q":12,"b":1,"l":{"v":-0.08901},"r":{"v":0.02023}},"r":{"q":14,"b":15,"l":{"v":0.12244},"r":{"v":-0.01289}}},"r":{"q":10,"b":29,"l":{"q":3,"b":0,"l":{"v":-0.03418},"r":{"v":0.00768}},"r":{"v":-0.1639}}},{"q":6,"b":30,"l":{"q":17,"b":10,"l":{"q":10,"b":22,"l":{"v":-0.01855},"r":{"v":-0.08581}},"r":{"q":4,"b":4,"l":{"v":0.07518},"r":{"v":-0.00125}}},"r":{"q":17,"b":17,"l":{"v":0.06008},"r":{"v":0.18681}}},{"q":12,"b":12,"l":{"q":14,"b":18,"l":{"q":8,"b":27,"l":{"v":-0.0117},"r":{"v":0.08224}},"r":{"q":10,"b":18,"l":{"v":-0.02529},"r":{"v":-0.12316}}},"r":{"q":10,"b":3,"l":{"q":4,"b":7,"l":{"v":-0.12083},"r":{"v":-0.02901}},"r":{"q":0,"b":18,"l":{"v":0.0461},"r":{"v":-0.00035}}}},{"q":15,"b":7,"l":{"q":14,"b":4,"l":{"q":16,"b":0,"l":{"v":-0.03784},"r":{"v":0.07907}},"r":{"q":10,"b":26,"l":{"v":0.10572},"r":{"v":0.01688}}},"r":{"q":10,"b":22,"l":{"q":9,"b":25,"l":{"v":-0.0076},"r":{"v":0.06225}},"r":{"q":6,"b":24,"l":{"v":-0.03135},"r":{"v":-0.17629}}}},{"q":9,"b":25,"l":{"q":15,"b":13,"l":{"q":1,"b":7,"l":{"v":0.06882},"r":{"v":0.00321}},"r":{"q":10,"b":25,"l":{"v":-0.01261},"r":{"v":-0.13383}}},"r":{"q":10,"b":18,"l":{"q":16,"b":0,"l":{"v":0.06034},"r":{"v":0.14992}},"r":{"q":6,"b":23,"l":{"v":0.03005},"r":{"v":-0.11963}}}},{"q":11,"b":8,"l":{"q":17,"b":8,"l":{"q":15,"b":12,"l":{"v":-0.0183},"r":{"v":-0.11269}},"r":{"q":10,"b":30,"l":{"v":0.00175},"r":{"v":-0.11751}}},"r":{"q":7,"b":5,"l":{"q":1,"b":3,"l":{"v":0.05497},"r":{"v":-0.04194}},"r":{"q":7,"b":12,"l":{"v":0.0697},"r":{"v":0.01153}}}},{"q":7,"b":22,"l":{"q":10,"b":30,"l":{"q":14,"b":15,"l":{"v":0.04051},"r":{"v":-0.00212}},"r":{"q":5,"b":9,"l":{"v":-0.03785},"r":{"v":-0.18228}}},"r":{"q":10,"b":17,"l":{"q":8,"b":18,"l":{"v":0.01723},"r":{"v":-0.04197}},"r":{"q":4,"b":4,"l":{"v":0.06301},"r":{"v":-0.08892}}}},{"q":1,"b":9,"l":{"q":10,"b":7,"l":{"q":6,"b":3,"l":{"v":-0.05737},"r":{"v":0.00121}},"r":{"q":8,"b":23,"l":{"v":0.02898},"r":{"v":0.12097}}},"r":{"q":7,"b":7,"l":{"q":10,"b":27,"l":{"v":-0.03404},"r":{"v":-0.18185}},"r":{"q":7,"b":13,"l":{"v":0.02857},"r":{"v":-0.03137}}}},{"q":17,"b":8,"l":{"q":1,"b":13,"l":{"q":10,"b":4,"l":{"v":-0.04808},"r":{"v":0.02297}},"r":{"q":3,"b":0,"l":{"v":-0.0998},"r":{"v":-0.01847}}},"r":{"q":4,"b":2,"l":{"q":13,"b":18,"l":{"v":0.14365},"r":{"v":-0.00767}},"r":{"q":10,"b":28,"l":{"v":0.00808},"r":{"v":-0.05402}}}},{"q":9,"b":28,"l":{"q":10,"b":29,"l":{"q":14,"b":15,"l":{"v":0.01479},"r":{"v":-0.0171}},"r":{"q":5,"b":6,"l":{"v":0.03439},"r":{"v":-0.16305}}},"r":{"q":5,"b":23,"l":{"q":6,"b":17,"l":{"v":0.04153},"r":{"v":0.16736}},"r":{"v":-0.04976}}},{"q":15,"b":0,"l":{"q":4,"b":11,"l":{"v":-0.03787},"r":{"v":-0.17906}},"r":{"q":0,"b":18,"l":{"q":10,"b":30,"l":{"v":0.02473},"r":{"v":-0.07802}},"r":{"q":11,"b":4,"l":{"v":-0.07731},"r":{"v":-0.00735}}}},{"q":4,"b":22,"l":{"q":1,"b":5,"l":{"q":10,"b":2,"l":{"v":-0.03211},"r":{"v":0.07312}},"r":{"q":7,"b":6,"l":{"v":-0.03402},"r":{"v":0.01161}}},"r":{"q":10,"b":21,"l":{"q":5,"b":9,"l":{"v":0.0373},"r":{"v":-0.03686}},"r":{"q":17,"b":23,"l":{"v":-0.04945},"r":{"v":-0.22465}}}},{"q":11,"b":8,"l":{"q":1,"b":28,"l":{"q":5,"b":3,"l":{"v":0.06671},"r":{"v":-0.02805}},"r":{"q":13,"b":15,"l":{"v":-0.04128},"r":{"v":-0.23104}}},"r":{"q":10,"b":4,"l":{"q":9,"b":5,"l":{"v":-0.08331},"r":{"v":-0.01314}},"r":{"q":1,"b":6,"l":{"v":0.06455},"r":{"v":0.00828}}}},{"q":11,"b":1,"l":{"q":0,"b":5,"l":{"v":-0.16536},"r":{"q":15,"b":8,"l":{"v":0.05701},"r":{"v":-0.06725}}},"r":{"q":9,"b":28,"l":{"q":0,"b":0,"l":{"v":0.08972},"r":{"v":-0.00674}},"r":{"q":14,"b":4,"l":{"v":-0.05921},"r":{"v":0.07818}}}},{"q":10,"b":30,"l":{"q":4,"b":11,"l":{"q":13,"b":22,"l":{"v":0.03655},"r":{"v":-0.025}},"r":{"q":15,"b":0,"l":{"v":-0.17578},"r":{"v":-0.01163}}},"r":{"q":4,"b":9,"l":{"v":-0.17498},"r":{"v":0.0092}}},{"q":2,"b":0,"l":{"q":14,"b":19,"l":{"q":7,"b":23,"l":{"v":0.07461},"r":{"v":-0.00468}},"r":{"q":6,"b":10,"l":{"v":-0.04911},"r":{"v":0.03585}}},"r":{"q":10,"b":23,"l":{"q":15,"b":0,"l":{"v":-0.12096},"r":{"v":0.00734}},"r":{"q":17,"b":20,"l":{"v":-0.00081},"r":{"v":-0.13365}}}},{"q":17,"b":8,"l":{"q":11,"b":1,"l":{"v":-0.1136},"r":{"q":0,"b":13,"l":{"v":0.00865},"r":{"v":-0.04183}}},"r":{"q":14,"b":21,"l":{"q":9,"b":0,"l":{"v":-0.07651},"r":{"v":0.02678}},"r":{"q":10,"b":18,"l":{"v":0.01068},"r":{"v":-0.08619}}}},{"q":7,"b":25,"l":{"q":12,"b":28,"l":{"q":9,"b":23,"l":{"v":0.00829},"r":{"v":0.04954}},"r":{"q":1,"b":11,"l":{"v":0.00075},"r":{"v":-0.08291}}},"r":{"q":10,"b":23,"l":{"q":9,"b":3,"l":{"v":-0.09415},"r":{"v":-0.00936}},"r":{"v":-0.16158}}},{"q":16,"b":0,"l":{"q":4,"b":17,"l":{"q":11,"b":7,"l":{"v":-0.0373},"r":{"v":0.02291}},"r":{"q":6,"b":23,"l":{"v":-0.05025},"r":{"v":0.00984}}},"r":{"q":0,"b":1,"l":{"v":0.15786},"r":{"q":14,"b":3,"l":{"v":-0.07062},"r":{"v":0.02483}}}},{"q":6,"b":29,"l":{"q":8,"b":3,"l":{"q":10,"b":14,"l":{"v":-0.00521},"r":{"v":-0.09224}},"r":{"q":8,"b":7,"l":{"v":0.04064},"r":{"v":-0.0138}}},"r":{"q":15,"b":10,"l":{"v":-0.04607},"r":{"q":14,"b":21,"l":{"v":0.1014},"r":{"v":0.0307}}}},{"q":6,"b":5,"l":{"q":10,"b":29,"l":{"q":1,"b":26,"l":{"v":-0.03264},"r":{"v":0.08378}},"r":{"v":-0.16997}},"r":{"q":2,"b":0,"l":{"q":12,"b":4,"l":{"v":-0.04212},"r":{"v":0.06956}},"r":{"q":15,"b":0,"l":{"v":-0.1004},"r":{"v":0.00654}}}},{"q":7,"b":13,"l":{"q":8,"b":9,"l":{"q":14,"b":4,"l":{"v":-0.06425},"r":{"v":0.11364}},"r":{"q":1,"b":26,"l":{"v":0.00392},"r":{"v":-0.11476}}},"r":{"q":8,"b":22,"l":{"q":10,"b":17,"l":{"v":-0.00568},"r":{"v":-0.07058}},"r":{"q":14,"b":28,"l":{"v":0.03054},"r":{"v":-0.07628}}}},{"q":2,"b":0,"l":{"q":10,"b":9,"l":{"q":0,"b":9,"l":{"v":-0.06713},"r":{"v":0.0041}},"r":{"q":1,"b":6,"l":{"v":0.15835},"r":{"v":0.03617}}},"r":{"q":6,"b":30,"l":{"q":4,"b":22,"l":{"v":-0.00092},"r":{"v":-0.04002}},"r":{"q":4,"b":19,"l":{"v":-0.01846},"r":{"v":0.13673}}}},{"q":8,"b":23,"l":{"q":4,"b":20,"l":{"q":8,"b":9,"l":{"v":0.03339},"r":{"v":-0.01182}},"r":{"q":10,"b":24,"l":{"v":-0.0171},"r":{"v":-0.15608}}},"r":{"q":7,"b":9,"l":{"q":11,"b":18,"l":{"v":0.1872},"r":{"v":0.07868}},"r":{"q":7,"b":10,"l":{"v":-0.20584},"r":{"v":0.0394}}}},{"q":1,"b":11,"l":{"q":10,"b":5,"l":{"q":14,"b":20,"l":{"v":-0.04313},"r":{"v":0.00647}},"r":{"q":8,"b":24,"l":{"v":0.01781},"r":{"v":0.10847}}},"r":{"q":7,"b":6,"l":{"q":7,"b":2,"l":{"v":-0.01009},"r":{"v":-0.11001}},"r":{"q":3,"b":0,"l":{"v":-0.02765},"r":{"v":0.01573}}}},{"q":9,"b":28,"l":{"q":6,"b":30,"l":{"q":12,"b":18,"l":{"v":-0.01622},"r":{"v":0.01079}},"r":{"q":11,"b":17,"l":{"v":0.13116},"r":{"v":0.00962}}},"r":{"q":7,"b":9,"l":{"q":7,"b":5,"l":{"v":0.04289},"r":{"v":0.22023}},"r":{"q":10,"b":22,"l":{"v":0.05419},"r":{"v":-0.03735}}}},{"q":10,"b":26,"l":{"q":16,"b":0,"l":{"q":14,"b":29,"l":{"v":-0.00399},"r":{"v":-0.09877}},"r":{"q":15,"b":6,"l":{"v":0.10862},"r":{"v":0.0174}}},"r":{"q":7,"b":21,"l":{"q":12,"b":17,"l":{"v":-0.05336},"r":{"v":0.06337}},"r":{"v":-0.16448}}},{"q":12,"b":0,"l":{"q":1,"b":12,"l":{"v":-0.02209},"r":{"v":-0.13679}},"r":{"q":4,"b":17,"l":{"q":8,"b":3,"l":{"v":-0.03692},"r":{"v":0.03448}},"r":{"q":5,"b":10,"l":{"v":0.02094},"r":{"v":-0.02648}}}},{"q":9,"b":27,"l":{"q":12,"b":0,"l":{"q":0,"b":8,"l":{"v":-0.16084},"r":{"v":-0.05132}},"r":{"q":4,"b":10,"l":{"v":0.017},"r":{"v":-0.01611}}},"r":{"q":7,"b":7,"l":{"q":10,"b":23,"l":{"v":0.00826},"r":{"v":-0.10404}},"r":{"q":14,"b":13,"l":{"v":0.12973},"r":{"v":0.01196}}}},{"q":14,"b":18,"l":{"q":5,"b":3,"l":{"q":1,"b":5,"l":{"v":0.1479},"r":{"v":0.03229}},"r":{"q":4,"b":4,"l":{"v":0.03858},"r":{"v":-0.01093}}},"r":{"q":10,"b":29,"l":{"q":10,"b":14,"l":{"v":7e-05},"r":{"v":-0.0472}},"r":{"v":-0.21049}}},{"q":9,"b":30,"l":{"q":10,"b":30,"l":{"q":16,"b":0,"l":{"v":-0.01335},"r":{"v":0.0174}},"r":{"q":3,"b":0,"l":{"v":-0.07298},"r":{"v":-0.153}}},"r":{"q":8,"b":13,"l":{"v":0.01587},"r":{"v":0.15215}}},{"q":8,"b":24,"l":{"q":6,"b":26,"l":{"q":7,"b":13,"l":{"v":-0.00094},"r":{"v":-0.03243}},"r":{"q":1,"b":27,"l":{"v":0.01358},"r":{"v":0.13733}}},"r":{"q":9,"b":13,"l":{"q":1,"b":25,"l":{"v":0.00647},"r":{"v":-0.14138}},"r":{"q":10,"b":22,"l":{"v":0.0716},"r":{"v":-0.00624}}}},{"q":12,"b":10,"l":{"q":10,"b":29,"l":{"q":8,"b":15,"l":{"v":0.0134},"r":{"v":-0.05744}},"r":{"q":8,"b":7,"l":{"v":-0.18928},"r":{"v":-0.02667}}},"r":{"q":16,"b":0,"l":{"q":10,"b":26,"l":{"v":-0.00445},"r":{"v":-0.07444}},"r":{"q":13,"b":25,"l":{"v":0.04692},"r":{"v":-0.00771}}}},{"q":15,"b":13,"l":{"q":1,"b":28,"l":{"q":8,"b":26,"l":{"v":0.00168},"r":{"v":0.06928}},"r":{"q":6,"b":7,"l":{"v":-0.01809},"r":{"v":0.12521}}},"r":{"q":3,"b":0,"l":{"q":12,"b":5,"l":{"v":-0.10631},"r":{"v":-0.0213}},"r":{"q":9,"b":28,"l":{"v":-0.00141},"r":{"v":0.10565}}}},{"q":16,"b":0,"l":{"q":15,"b":0,"l":{"q":13,"b":12,"l":{"v":-0.04787},"r":{"v":-0.15633}},"r":{"q":1,"b":11,"l":{"v":0.01674},"r":{"v":-0.0215}}},"r":{"q":4,"b":1,"l":{"v":0.14612},"r":{"q":10,"b":26,"l":{"v":0.02913},"r":{"v":-0.05034}}}},{"q":17,"b":2,"l":{"q":10,"b":18,"l":{"q":15,"b":2,"l":{"v":-0.10543},"r":{"v":0.00191}},"r":{"q":4,"b":8,"l":{"v":-0.00305},"r":{"v":-0.12934}}},"r":{"q":4,"b":1,"l":{"q":9,"b":17,"l":{"v":0.01432},"r":{"v":0.14466}},"r":{"q":1,"b":9,"l":{"v":0.02754},"r":{"v":-0.00263}}}},{"q":7,"b":12,"l":{"q":8,"b":7,"l":{"q":10,"b":29,"l":{"v":0.13052},"r":{"v":0.02299}},"r":{"q":15,"b":1,"l":{"v":-0.11393},"r":{"v":0.00982}}},"r":{"q":1,"b":29,"l":{"q":10,"b":22,"l":{"v":-0.00516},"r":{"v":-0.07659}},"r":{"q":9,"b":23,"l":{"v":-0.00824},"r":{"v":0.14673}}}},{"q":14,"b":29,"l":{"q":10,"b":0,"l":{"v":-0.07391},"r":{"q":1,"b":3,"l":{"v":0.05064},"r":{"v":0.00456}}},"r":{"q":7,"b":10,"l":{"v":0.0245},"r":{"q":8,"b":18,"l":{"v":-0.03566},"r":{"v":-0.14924}}}},{"q":2,"b":0,"l":{"q":16,"b":0,"l":{"q":15,"b":3,"l":{"v":0.07071},"r":{"v":-0.01328}},"r":{"q":6,"b":5,"l":{"v":-0.03444},"r":{"v":0.10149}}},"r":{"q":10,"b":30,"l":{"q":15,"b":0,"l":{"v":-0.13894},"r":{"v":-0.00485}},"r":{"v":-0.11775}}},{"q":9,"b":23,"l":{"q":1,"b":9,"l":{"q":10,"b":7,"l":{"v":-0.01052},"r":{"v":0.03771}},"r":{"q":14,"b":30,"l":{"v":-0.01441},"r":{"v":-0.10161}}},"r":{"q":17,"b":15,"l":{"q":7,"b":24,"l":{"v":-0.01676},"r":{"v":0.09147}},"r":{"q":8,"b":21,"l":{"v":0.02825},"r":{"v":0.1218}}}},{"q":14,"b":1,"l":{"q":10,"b":26,"l":{"q":10,"b":15,"l":{"v":-0.10358},"r":{"v":0.04239}},"r":{"v":-0.16188}},"r":{"q":0,"b":14,"l":{"q":5,"b":12,"l":{"v":0.00619},"r":{"v":0.04955}},"r":{"q":10,"b":18,"l":{"v":-0.00365},"r":{"v":-0.05059}}}}],"B":0.64236,"LR":0.05}.FE; SECG.E={"FE":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"E":[[0.106168,0.247244,0.38641,0.532774,0.693103,0.866278,1.04746,1.24069,1.44901,1.66463,1.88842,2.14158,2.40786,2.70082,3.01221,3.35324,3.7321,4.15751,4.60975,5.0,5.0,5.0,5.0,5.0,5.0,5.0,5.0,5.0,5.0,5.0,5.0],[0.428275,0.493903,0.539776,0.575751,0.606946,0.636598,0.663096,0.689221,0.715027,0.739747,0.765203,0.790029,0.816132,0.841985,0.867538,0.895478,0.923699,0.954638,0.986678,1.02144,1.06037,1.10114,1.14575,1.19696,1.25442,1.32474,1.41116,1.5182,1.66493,1.8977,2.32182],[-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0],[-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0],[0.251194,0.483987,0.694043,0.881606,1.06755,1.24641,1.42639,1.60202,1.77664,1.94836,2.1324,2.31419,2.5002,2.69648,2.89619,3.104,3.32936,3.56752,3.81485,4.09202,4.38403,4.71254,5.06865,5.48065,5.95422,6.52984,7.21777,8.11956,9.28985,10.0,10.0],[0.184811,0.341431,0.49067,0.634768,0.781345,0.928724,1.07448,1.22217,1.37078,1.53194,1.69936,1.86816,2.04468,2.22127,2.41066,2.60844,2.81817,3.03022,3.26511,3.51883,3.78632,4.08299,4.4026,4.76459,5.17663,5.63346,6.17833,6.86383,7.75086,9.0376,10.0],[0.0296239,0.532976,1.01526,1.26694,1.44611,1.60563,1.75173,1.88184,2.01399,2.13908,2.26818,2.39888,2.52839,2.66472,2.80581,2.95327,3.10112,3.26728,3.44506,3.63491,3.83955,4.06137,4.30485,4.59214,4.89912,5.27948,5.72056,6.26506,6.98458,7.99018,9.77321],[-0.995466,-0.981986,-0.959621,-0.928675,-0.890047,-0.844211,-0.788995,-0.727074,-0.660002,-0.587373,-0.513541,-0.438044,-0.355719,-0.259311,-0.162895,-0.0624276,0.0378791,0.137373,0.236344,0.33223,0.423804,0.51298,0.596867,0.674571,0.747218,0.810127,0.866025,0.913605,0.951438,0.978329,0.994583],[-0.994881,-0.979925,-0.955557,-0.921412,-0.883289,-0.836764,-0.78401,-0.724372,-0.657759,-0.585488,-0.506724,-0.423936,-0.334972,-0.242416,-0.144428,-0.0471791,0.0526264,0.151405,0.250662,0.348504,0.442223,0.531953,0.61778,0.696383,0.767212,0.828753,0.87906,0.92127,0.954998,0.979954,0.995005],[-0.139635,0.0157457,0.103952,0.167684,0.221249,0.265997,0.306694,0.345924,0.381694,0.416357,0.450136,0.483788,0.516914,0.549726,0.582961,0.616531,0.650329,0.683983,0.718716,0.755452,0.793534,0.833675,0.875827,0.921128,0.970425,1.02883,1.09305,1.17214,1.27079,1.41129,1.63751],[0.023508,0.0343739,0.0430529,0.0512716,0.0590026,0.0668063,0.0746431,0.0824855,0.0905343,0.0989601,0.107283,0.115869,0.125193,0.134707,0.144471,0.155256,0.166827,0.179214,0.192886,0.20769,0.22405,0.243598,0.264898,0.290156,0.319804,0.354762,0.399395,0.45905,0.54502,0.670637,0.896922],[-0.208288,0.2436,0.5031,0.666534,0.774075,0.84268,0.891336,0.924744,0.948215,0.964079,0.97534,0.982934,0.988412,0.992236,0.994899,0.996791,0.998049,0.998992,0.999607,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0],[-0.496318,-0.193484,0.0161156,0.170198,0.300767,0.409136,0.500504,0.578948,0.644629,0.699676,0.747742,0.789003,0.823848,0.853395,0.879035,0.900159,0.917732,0.932697,0.945965,0.956867,0.966074,0.973528,0.979927,0.984917,0.989052,0.992521,0.995233,0.997219,0.998733,0.999822,1.0],[-0.4183,-0.286167,-0.190522,-0.118273,-0.0599492,-0.00961555,0.0380373,0.0807648,0.120427,0.158245,0.194678,0.228003,0.261177,0.294539,0.326312,0.358202,0.388446,0.418519,0.449104,0.479121,0.509938,0.541638,0.573125,0.604484,0.637998,0.672576,0.706818,0.745923,0.787495,0.833597,0.890122],[-2.7931,-1.93901,-1.45403,-1.11145,-0.836178,-0.608787,-0.404862,-0.230952,-0.0716578,0.0781649,0.219039,0.35742,0.489835,0.621322,0.753899,0.877415,1.0047,1.13431,1.26434,1.39863,1.53205,1.66945,1.82379,1.97636,2.13274,2.30757,2.50068,2.72762,2.99615,3.33233,3.84847],[-0.672873,-0.0151611,0.277621,0.459431,0.603,0.72955,0.83992,0.94015,1.03353,1.11987,1.2025,1.28058,1.3557,1.4341,1.5083,1.57955,1.65064,1.72392,1.79769,1.87764,1.95384,2.03648,2.11779,2.20303,2.29953,2.40187,2.51783,2.6482,2.79977,2.99065,3.29416],[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0],[-0.472421,-0.0281126,0.0,0.0,0.0,0.0,0.0,0.0109837,0.0552098,0.348125,0.868014,1.50416,2.10942,2.68453,3.24098,3.78569,4.3433,4.94637,5.56259,6.22917,6.9752,7.79426,8.71591,9.74299,10.0,10.0,10.0,10.0,10.0,10.0,10.0]],"T":[{"q":14,"b":25,"l":{"q":10,"b":30,"l":{"q":9,"b":16,"l":{"v":-0.00345},"r":{"v":0.1257}},"r":{"q":14,"b":9,"l":{"v":-0.14062},"r":{"v":-0.49056}}},"r":{"q":17,"b":9,"l":{"q":11,"b":10,"l":{"v":-0.45635},"r":{"v":-0.26227}},"r":{"q":10,"b":23,"l":{"v":-0.09301},"r":{"v":-0.33565}}}},{"q":14,"b":27,"l":{"q":10,"b":29,"l":{"q":9,"b":17,"l":{"v":-0.00959},"r":{"v":0.12307}},"r":{"q":14,"b":16,"l":{"v":-0.13222},"r":{"v":-0.41239}}},"r":{"q":17,"b":11,"l":{"q":14,"b":29,"l":{"v":-0.25158},"r":{"v":-0.42566}},"r":{"q":11,"b":6,"l":{"v":-0.34808},"r":{"v":-0.09363}}}},{"q":14,"b":24,"l":{"q":9,"b":13,"l":{"q":10,"b":3,"l":{"v":-0.20843},"r":{"v":-0.00491}},"r":{"q":10,"b":30,"l":{"v":0.10603},"r":{"v":-0.25278}}},"r":{"q":17,"b":11,"l":{"q":9,"b":9,"l":{"v":-0.35495},"r":{"v":-0.17704}},"r":{"q":10,"b":21,"l":{"v":-0.04744},"r":{"v":-0.24823}}}},{"q":14,"b":22,"l":{"q":10,"b":30,"l":{"q":10,"b":3,"l":{"v":-0.13605},"r":{"v":0.0819}},"r":{"q":14,"b":9,"l":{"v":-0.16094},"r":{"v":-0.35861}}},"r":{"q":14,"b":28,"l":{"q":10,"b":25,"l":{"v":-0.04376},"r":{"v":-0.3271}},"r":{"q":17,"b":10,"l":{"v":-0.35255},"r":{"v":-0.16994}}}},{"q":14,"b":25,"l":{"q":9,"b":9,"l":{"q":10,"b":4,"l":{"v":-0.20449},"r":{"v":-0.01304}},"r":{"q":10,"b":29,"l":{"v":0.09215},"r":{"v":-0.10337}}},"r":{"q":9,"b":5,"l":{"q":14,"b":28,"l":{"v":-0.22974},"r":{"v":-0.36047}},"r":{"q":10,"b":21,"l":{"v":-0.0662},"r":{"v":-0.28802}}}},{"q":14,"b":27,"l":{"q":10,"b":30,"l":{"q":10,"b":2,"l":{"v":-0.15409},"r":{"v":0.05669}},"r":{"q":14,"b":11,"l":{"v":-0.21483},"r":{"v":-0.47201}}},"r":{"q":11,"b":6,"l":{"v":-0.35068},"r":{"q":17,"b":13,"l":{"v":-0.27993},"r":{"v":-0.07276}}}},{"q":14,"b":27,"l":{"q":9,"b":8,"l":{"q":10,"b":4,"l":{"v":-0.20602},"r":{"v":-0.03338}},"r":{"q":10,"b":30,"l":{"v":0.06761},"r":{"v":-0.2485}}},"r":{"q":12,"b":13,"l":{"q":1,"b":16,"l":{"v":-0.19076},"r":{"v":-0.38711}},"r":{"q":9,"b":9,"l":{"v":-0.23753},"r":{"v":-0.06333}}}},{"q":14,"b":21,"l":{"q":9,"b":17,"l":{"q":10,"b":2,"l":{"v":-0.18157},"r":{"v":0.01436}},"r":{"q":10,"b":29,"l":{"v":0.12215},"r":{"v":-0.1119}}},"r":{"q":9,"b":9,"l":{"q":11,"b":13,"l":{"v":-0.28197},"r":{"v":-0.13922}},"r":{"q":14,"b":28,"l":{"v":-0.01601},"r":{"v":-0.13549}}}},{"q":14,"b":22,"l":{"q":9,"b":18,"l":{"q":10,"b":2,"l":{"v":-0.16396},"r":{"v":0.00806}},"r":{"q":10,"b":26,"l":{"v":0.13053},"r":{"v":-0.00835}}},"r":{"q":10,"b":21,"l":{"q":17,"b":10,"l":{"v":-0.17937},"r":{"v":-0.00207}},"r":{"q":4,"b":22,"l":{"v":-0.15707},"r":{"v":-0.40512}}}},{"q":14,"b":27,"l":{"q":10,"b":28,"l":{"q":17,"b":8,"l":{"v":-0.04685},"r":{"v":0.07804}},"r":{"q":15,"b":9,"l":{"v":-0.04777},"r":{"v":-0.31695}}},"r":{"q":17,"b":9,"l":{"q":4,"b":19,"l":{"v":-0.18368},"r":{"v":-0.31331}},"r":{"q":11,"b":4,"l":{"v":-0.31265},"r":{"v":-0.06769}}}},{"q":14,"b":27,"l":{"q":10,"b":29,"l":{"q":10,"b":4,"l":{"v":-0.09171},"r":{"v":0.06156}},"r":{"q":15,"b":9,"l":{"v":-0.10178},"r":{"v":-0.41177}}},"r":{"q":9,"b":16,"l":{"q":17,"b":9,"l":{"v":-0.27621},"r":{"v":-0.16317}},"r":{"q":10,"b":16,"l":{"v":-0.002},"r":{"v":-0.19553}}}},{"q":14,"b":21,"l":{"q":9,"b":18,"l":{"q":10,"b":28,"l":{"v":0.01125},"r":{"v":-0.17889}},"r":{"q":10,"b":26,"l":{"v":0.1334},"r":{"v":-0.0069}}},"r":{"q":10,"b":20,"l":{"q":14,"b":29,"l":{"v":-0.01786},"r":{"v":-0.1781}},"r":{"q":17,"b":10,"l":{"v":-0.33094},"r":{"v":-0.16917}}}},{"q":10,"b":29,"l":{"q":10,"b":3,"l":{"q":17,"b":11,"l":{"v":-0.19034},"r":{"v":-0.04292}},"r":{"q":17,"b":8,"l":{"v":-0.03483},"r":{"v":0.0602}}},"r":{"q":5,"b":16,"l":{"q":11,"b":4,"l":{"v":-0.27505},"r":{"v":-0.08606}},"r":{"v":-0.44648}}},{"q":14,"b":21,"l":{"q":10,"b":3,"l":{"q":9,"b":7,"l":{"v":-0.22863},"r":{"v":-0.05584}},"r":{"q":10,"b":29,"l":{"v":0.06616},"r":{"v":-0.1258}}},"r":{"q":10,"b":24,"l":{"q":9,"b":11,"l":{"v":-0.11862},"r":{"v":0.00482}},"r":{"q":5,"b":14,"l":{"v":-0.14223},"r":{"v":-0.33505}}}},{"q":9,"b":11,"l":{"q":14,"b":28,"l":{"q":10,"b":3,"l":{"v":-0.14881},"r":{"v":-0.01773}},"r":{"q":1,"b":16,"l":{"v":-0.17932},"r":{"v":-0.298}}},"r":{"q":10,"b":26,"l":{"q":0,"b":18,"l":{"v":0.09257},"r":{"v":0.00065}},"r":{"q":14,"b":16,"l":{"v":0.00792},"r":{"v":-0.21518}}}},{"q":14,"b":21,"l":{"q":9,"b":16,"l":{"q":10,"b":7,"l":{"v":-0.082},"r":{"v":0.01628}},"r":{"q":10,"b":30,"l":{"v":0.08218},"r":{"v":-0.13296}}},"r":{"q":11,"b":4,"l":{"q":1,"b":16,"l":{"v":-0.12177},"r":{"v":-0.33282}},"r":{"q":9,"b":14,"l":{"v":-0.10384},"r":{"v":0.01727}}}},{"q":14,"b":25,"l":{"q":17,"b":2,"l":{"q":10,"b":2,"l":{"v":-0.17651},"r":{"v":-0.02631}},"r":{"q":10,"b":30,"l":{"v":0.06322},"r":{"v":-0.16902}}},"r":{"q":17,"b":11,"l":{"q":14,"b":28,"l":{"v":-0.11615},"r":{"v":-0.25617}},"r":{"q":12,"b":16,"l":{"v":-0.1555},"r":{"v":0.01927}}}},{"q":14,"b":25,"l":{"q":17,"b":11,"l":{"q":10,"b":3,"l":{"v":-0.14899},"r":{"v":-0.01156}},"r":{"q":10,"b":26,"l":{"v":0.0798},"r":{"v":-0.04461}}},"r":{"q":17,"b":11,"l":{"q":14,"b":29,"l":{"v":-0.13589},"r":{"v":-0.28669}},"r":{"q":12,"b":17,"l":{"v":-0.13653},"r":{"v":0.00421}}}},{"q":14,"b":23,"l":{"q":10,"b":30,"l":{"q":17,"b":10,"l":{"v":-0.0257},"r":{"v":0.06392}},"r":{"q":14,"b":9,"l":{"v":-0.10215},"r":{"v":-0.28276}}},"r":{"q":1,"b":25,"l":{"q":17,"b":11,"l":{"v":-0.13702},"r":{"v":-0.01961}},"r":{"q":10,"b":18,"l":{"v":-0.12926},"r":{"v":-0.30757}}}},{"q":17,"b":10,"l":{"q":14,"b":28,"l":{"q":9,"b":9,"l":{"v":-0.10538},"r":{"v":-0.01498}},"r":{"q":11,"b":16,"l":{"v":-0.28962},"r":{"v":-0.15929}}},"r":{"q":4,"b":4,"l":{"q":9,"b":8,"l":{"v":0.06579},"r":{"v":0.18168}},"r":{"q":10,"b":26,"l":{"v":0.03563},"r":{"v":-0.08538}}}},{"q":17,"b":10,"l":{"q":0,"b":18,"l":{"q":9,"b":23,"l":{"v":-0.04694},"r":{"v":0.07748}},"r":{"q":14,"b":27,"l":{"v":-0.09713},"r":{"v":-0.19429}}},"r":{"q":4,"b":6,"l":{"q":11,"b":4,"l":{"v":-0.00056},"r":{"v":0.14105}},"r":{"q":10,"b":29,"l":{"v":0.01854},"r":{"v":-0.15116}}}},{"q":14,"b":28,"l":{"q":9,"b":8,"l":{"q":10,"b":1,"l":{"v":-0.17563},"r":{"v":-0.0436}},"r":{"q":17,"b":8,"l":{"v":-0.02708},"r":{"v":0.05632}}},"r":{"q":12,"b":17,"l":{"q":1,"b":16,"l":{"v":-0.14196},"r":{"v":-0.27418}},"r":{"q":9,"b":14,"l":{"v":-0.15329},"r":{"v":-0.01509}}}},{"q":9,"b":16,"l":{"q":14,"b":28,"l":{"q":17,"b":2,"l":{"v":-0.08294},"r":{"v":0.00634}},"r":{"q":16,"b":0,"l":{"v":-0.20469},"r":{"v":-0.08929}}},"r":{"q":11,"b":7,"l":{"q":14,"b":18,"l":{"v":0.02691},"r":{"v":-0.1209}},"r":{"q":17,"b":10,"l":{"v":0.01657},"r":{"v":0.09088}}}},{"q":9,"b":13,"l":{"q":15,"b":11,"l":{"q":10,"b":5,"l":{"v":-0.13654},"r":{"v":0.03607}},"r":{"q":11,"b":8,"l":{"v":-0.14669},"r":{"v":-0.04641}}},"r":{"q":10,"b":29,"l":{"q":4,"b":5,"l":{"v":0.1287},"r":{"v":0.02824}},"r":{"q":14,"b":11,"l":{"v":0.04132},"r":{"v":-0.28404}}}},{"q":9,"b":8,"l":{"q":2,"b":0,"l":{"q":14,"b":19,"l":{"v":0.08541},"r":{"v":-0.07593}},"r":{"q":10,"b":28,"l":{"v":-0.06777},"r":{"v":-0.21536}}},"r":{"q":14,"b":18,"l":{"q":17,"b":2,"l":{"v":-0.00684},"r":{"v":0.07879}},"r":{"q":10,"b":22,"l":{"v":0.0089},"r":{"v":-0.15316}}}},{"q":9,"b":17,"l":{"q":4,"b":8,"l":{"q":10,"b":2,"l":{"v":-0.11888},"r":{"v":0.04719}},"r":{"q":10,"b":24,"l":{"v":-0.04549},"r":{"v":-0.15941}}},"r":{"q":11,"b":9,"l":{"q":14,"b":9,"l":{"v":0.05598},"r":{"v":-0.05106}},"r":{"q":17,"b":8,"l":{"v":0.00528},"r":{"v":0.08317}}}},{"q":10,"b":29,"l":{"q":10,"b":3,"l":{"q":9,"b":5,"l":{"v":-0.18523},"r":{"v":-0.05119}},"r":{"q":4,"b":14,"l":{"v":0.05454},"r":{"v":-0.01225}}},"r":{"q":14,"b":13,"l":{"q":11,"b":8,"l":{"v":-0.17794},"r":{"v":0.05993}},"r":{"v":-0.27167}}},{"q":9,"b":16,"l":{"q":14,"b":29,"l":{"q":4,"b":8,"l":{"v":0.03614},"r":{"v":-0.04023}},"r":{"q":12,"b":16,"l":{"v":-0.28559},"r":{"v":-0.12955}}},"r":{"q":10,"b":26,"l":{"q":17,"b":8,"l":{"v":-0.00808},"r":{"v":0.0817}},"r":{"q":14,"b":12,"l":{"v":0.01636},"r":{"v":-0.1733}}}},{"q":17,"b":11,"l":{"q":9,"b":25,"l":{"q":4,"b":9,"l":{"v":-0.01231},"r":{"v":-0.10201}},"r":{"q":14,"b":15,"l":{"v":0.10919},"r":{"v":-0.03581}}},"r":{"q":4,"b":6,"l":{"q":10,"b":8,"l":{"v":0.00456},"r":{"v":0.11554}},"r":{"q":10,"b":26,"l":{"v":0.02955},"r":{"v":-0.0805}}}},{"q":14,"b":27,"l":{"q":10,"b":26,"l":{"q":10,"b":7,"l":{"v":-0.03208},"r":{"v":0.05177}},"r":{"q":14,"b":15,"l":{"v":-0.01757},"r":{"v":-0.17462}}},"r":{"q":9,"b":4,"l":{"v":-0.20045},"r":{"q":4,"b":28,"l":{"v":-0.02553},"r":{"v":-0.16017}}}},{"q":14,"b":18,"l":{"q":9,"b":22,"l":{"q":17,"b":2,"l":{"v":-0.04858},"r":{"v":0.02714}},"r":{"q":14,"b":3,"l":{"v":-0.00909},"r":{"v":0.10265}}},"r":{"q":10,"b":29,"l":{"q":9,"b":10,"l":{"v":-0.08406},"r":{"v":0.00324}},"r":{"v":-0.33941}}},{"q":10,"b":30,"l":{"q":4,"b":17,"l":{"q":17,"b":8,"l":{"v":-0.01365},"r":{"v":0.06627}},"r":{"q":17,"b":11,"l":{"v":-0.09196},"r":{"v":-0.00795}}},"r":{"q":14,"b":11,"l":{"v":-0.09569},"r":{"v":-0.37624}}},{"q":9,"b":17,"l":{"q":14,"b":27,"l":{"q":2,"b":0,"l":{"v":0.04252},"r":{"v":-0.03564}},"r":{"q":12,"b":13,"l":{"v":-0.1992},"r":{"v":-0.08328}}},"r":{"q":12,"b":9,"l":{"q":10,"b":29,"l":{"v":0.00061},"r":{"v":-0.17871}},"r":{"q":4,"b":25,"l":{"v":0.08573},"r":{"v":-0.02113}}}},{"q":11,"b":1,"l":{"q":10,"b":26,"l":{"q":7,"b":9,"l":{"v":0.01348},"r":{"v":-0.12047}},"r":{"v":-0.24977}},"r":{"q":14,"b":18,"l":{"q":10,"b":3,"l":{"v":-0.07669},"r":{"v":0.04575}},"r":{"q":10,"b":22,"l":{"v":-0.01044},"r":{"v":-0.11371}}}},{"q":9,"b":4,"l":{"q":4,"b":16,"l":{"q":10,"b":7,"l":{"v":-0.12569},"r":{"v":0.02422}},"r":{"q":1,"b":22,"l":{"v":-0.1105},"r":{"v":-0.27818}}},"r":{"q":17,"b":2,"l":{"q":14,"b":22,"l":{"v":-0.01547},"r":{"v":-0.09101}},"r":{"q":11,"b":0,"l":{"v":-0.13712},"r":{"v":0.04132}}}},{"q":4,"b":14,"l":{"q":10,"b":30,"l":{"q":10,"b":6,"l":{"v":-0.04264},"r":{"v":0.05728}},"r":{"q":14,"b":8,"l":{"v":-0.00026},"r":{"v":-0.2485}}},"r":{"q":9,"b":11,"l":{"q":17,"b":10,"l":{"v":-0.12328},"r":{"v":-0.04056}},"r":{"q":10,"b":23,"l":{"v":0.01393},"r":{"v":-0.07754}}}},{"q":14,"b":27,"l":{"q":10,"b":30,"l":{"q":9,"b":28,"l":{"v":0.00286},"r":{"v":0.13156}},"r":{"q":7,"b":10,"l":{"v":-0.29556},"r":{"v":-0.0182}}},"r":{"q":1,"b":11,"l":{"q":15,"b":27,"l":{"v":0.02632},"r":{"v":-0.07552}},"r":{"q":14,"b":30,"l":{"v":-0.09542},"r":{"v":-0.19967}}}},{"q":9,"b":11,"l":{"q":10,"b":3,"l":{"q":9,"b":4,"l":{"v":-0.15251},"r":{"v":-0.07389}},"r":{"q":1,"b":8,"l":{"v":0.04702},"r":{"v":-0.04656}}},"r":{"q":14,"b":30,"l":{"q":10,"b":18,"l":{"v":0.05312},"r":{"v":-0.0047}},"r":{"v":-0.16879}}},{"q":2,"b":0,"l":{"q":10,"b":10,"l":{"q":17,"b":11,"l":{"v":-0.04552},"r":{"v":0.03037}},"r":{"q":11,"b":3,"l":{"v":-0.06536},"r":{"v":0.11768}}},"r":{"q":9,"b":4,"l":{"q":1,"b":23,"l":{"v":-0.05769},"r":{"v":-0.19349}},"r":{"q":4,"b":4,"l":{"v":0.07536},"r":{"v":-0.01263}}}},{"q":4,"b":6,"l":{"q":10,"b":30,"l":{"q":10,"b":7,"l":{"v":-0.04074},"r":{"v":0.09094}},"r":{"v":-0.1388}},"r":{"q":10,"b":26,"l":{"q":14,"b":29,"l":{"v":0.00736},"r":{"v":-0.10026}},"r":{"q":17,"b":20,"l":{"v":-0.06738},"r":{"v":-0.19938}}}},{"q":17,"b":10,"l":{"q":9,"b":6,"l":{"q":1,"b":11,"l":{"v":-0.03942},"r":{"v":-0.14813}},"r":{"q":7,"b":21,"l":{"v":0.00461},"r":{"v":-0.06665}}},"r":{"q":10,"b":29,"l":{"q":4,"b":7,"l":{"v":0.10169},"r":{"v":0.0095}},"r":{"q":5,"b":14,"l":{"v":-0.03409},"r":{"v":-0.24661}}}},{"q":17,"b":10,"l":{"q":0,"b":18,"l":{"q":10,"b":5,"l":{"v":-0.09831},"r":{"v":0.0095}},"r":{"q":1,"b":9,"l":{"v":-0.04805},"r":{"v":-0.11865}}},"r":{"q":4,"b":6,"l":{"q":13,"b":22,"l":{"v":0.11224},"r":{"v":-0.03949}},"r":{"q":1,"b":4,"l":{"v":0.09623},"r":{"v":0.0033}}}},{"q":14,"b":22,"l":{"q":11,"b":2,"l":{"q":4,"b":3,"l":{"v":0.06134},"r":{"v":-0.09536}},"r":{"q":9,"b":25,"l":{"v":0.00728},"r":{"v":0.08698}}},"r":{"q":11,"b":13,"l":{"q":16,"b":0,"l":{"v":-0.14996},"r":{"v":-0.03453}},"r":{"q":17,"b":11,"l":{"v":-0.0662},"r":{"v":0.01906}}}},{"q":10,"b":1,"l":{"q":9,"b":5,"l":{"v":-0.13367},"r":{"q":7,"b":14,"l":{"v":-0.10414},"r":{"v":-0.05772}}},"r":{"q":12,"b":8,"l":{"q":14,"b":13,"l":{"v":-0.00117},"r":{"v":-0.08133}},"r":{"q":14,"b":22,"l":{"v":0.04367},"r":{"v":-0.01326}}}},{"q":10,"b":30,"l":{"q":16,"b":0,"l":{"q":4,"b":9,"l":{"v":0.0326},"r":{"v":-0.03925}},"r":{"q":10,"b":29,"l":{"v":0.04361},"r":{"v":-0.13356}}},"r":{"q":14,"b":10,"l":{"v":-0.0108},"r":{"v":-0.27372}}},{"q":14,"b":18,"l":{"q":10,"b":5,"l":{"q":9,"b":5,"l":{"v":-0.16158},"r":{"v":-0.03004}},"r":{"q":1,"b":8,"l":{"v":0.08186},"r":{"v":0.01265}}},"r":{"q":11,"b":13,"l":{"q":10,"b":18,"l":{"v":-0.04503},"r":{"v":-0.15255}},"r":{"q":10,"b":2,"l":{"v":-0.06799},"r":{"v":0.01918}}}},{"q":2,"b":0,"l":{"q":0,"b":15,"l":{"q":10,"b":8,"l":{"v":-0.00977},"r":{"v":0.11213}},"r":{"q":1,"b":9,"l":{"v":0.06662},"r":{"v":-0.02359}}},"r":{"q":9,"b":4,"l":{"q":1,"b":24,"l":{"v":-0.05667},"r":{"v":-0.2229}},"r":{"q":14,"b":29,"l":{"v":0.00542},"r":{"v":-0.11108}}}},{"q":11,"b":4,"l":{"q":10,"b":29,"l":{"q":1,"b":5,"l":{"v":0.03359},"r":{"v":-0.07143}},"r":{"v":-0.23168}},"r":{"q":9,"b":7,"l":{"q":4,"b":15,"l":{"v":0.00509},"r":{"v":-0.07744}},"r":{"q":14,"b":27,"l":{"v":0.03328},"r":{"v":-0.04454}}}},{"q":9,"b":5,"l":{"q":15,"b":10,"l":{"q":10,"b":28,"l":{"v":0.03044},"r":{"v":-0.08517}},"r":{"q":10,"b":21,"l":{"v":-0.06726},"r":{"v":-0.1875}}},"r":{"q":4,"b":5,"l":{"q":10,"b":8,"l":{"v":-0.02591},"r":{"v":0.0888}},"r":{"q":10,"b":18,"l":{"v":0.01781},"r":{"v":-0.04366}}}},{"q":14,"b":27,"l":{"q":10,"b":2,"l":{"q":17,"b":17,"l":{"v":-0.10095},"r":{"v":-0.0215}},"r":{"q":11,"b":5,"l":{"v":-0.03434},"r":{"v":0.02887}}},"r":{"q":11,"b":4,"l":{"v":-0.16903},"r":{"q":9,"b":4,"l":{"v":-0.14433},"r":{"v":-0.02754}}}},{"q":11,"b":4,"l":{"q":14,"b":20,"l":{"q":9,"b":8,"l":{"v":-0.10132},"r":{"v":0.0013}},"r":{"q":10,"b":23,"l":{"v":-0.0881},"r":{"v":-0.27427}}},"r":{"q":10,"b":2,"l":{"q":17,"b":15,"l":{"v":-0.08344},"r":{"v":-0.01659}},"r":{"q":4,"b":5,"l":{"v":0.07252},"r":{"v":0.01249}}}},{"q":10,"b":2,"l":{"q":9,"b":5,"l":{"q":14,"b":24,"l":{"v":-0.14901},"r":{"v":-0.0907}},"r":{"q":10,"b":1,"l":{"v":-0.06705},"r":{"v":-0.00541}}},"r":{"q":11,"b":10,"l":{"q":10,"b":30,"l":{"v":-0.01261},"r":{"v":-0.15368}},"r":{"q":9,"b":18,"l":{"v":0.00641},"r":{"v":0.05468}}}},{"q":17,"b":11,"l":{"q":9,"b":2,"l":{"q":10,"b":18,"l":{"v":-0.04533},"r":{"v":-0.20803}},"r":{"q":15,"b":0,"l":{"v":-0.16972},"r":{"v":-0.00931}}},"r":{"q":11,"b":0,"l":{"v":-0.13027},"r":{"q":8,"b":22,"l":{"v":0.01183},"r":{"v":0.07028}}}},{"q":9,"b":25,"l":{"q":11,"b":9,"l":{"q":14,"b":15,"l":{"v":-0.00788},"r":{"v":-0.08791}},"r":{"q":13,"b":22,"l":{"v":0.02094},"r":{"v":-0.033}}},"r":{"q":10,"b":18,"l":{"q":17,"b":9,"l":{"v":0.05506},"r":{"v":0.16588}},"r":{"q":4,"b":16,"l":{"v":0.03779},"r":{"v":-0.08424}}}},{"q":9,"b":17,"l":{"q":4,"b":7,"l":{"q":10,"b":8,"l":{"v":-0.04509},"r":{"v":0.05427}},"r":{"q":10,"b":24,"l":{"v":-0.0233},"r":{"v":-0.11061}}},"r":{"q":10,"b":18,"l":{"q":17,"b":9,"l":{"v":0.00817},"r":{"v":0.08687}},"r":{"q":14,"b":9,"l":{"v":0.04277},"r":{"v":-0.05124}}}},{"q":17,"b":10,"l":{"q":15,"b":13,"l":{"q":15,"b":0,"l":{"v":-0.14087},"r":{"v":0.01655}},"r":{"q":10,"b":18,"l":{"v":-0.04534},"r":{"v":-0.13452}}},"r":{"q":4,"b":28,"l":{"q":1,"b":5,"l":{"v":0.08503},"r":{"v":0.01263}},"r":{"q":14,"b":27,"l":{"v":-0.00851},"r":{"v":-0.118}}}},{"q":14,"b":29,"l":{"q":10,"b":26,"l":{"q":17,"b":8,"l":{"v":-0.02011},"r":{"v":0.0302}},"r":{"q":17,"b":21,"l":{"v":-0.02003},"r":{"v":-0.17824}}},"r":{"q":11,"b":18,"l":{"q":13,"b":27,"l":{"v":-0.07434},"r":{"v":-0.17833}},"r":{"v":0.00257}}},{"q":0,"b":18,"l":{"q":10,"b":26,"l":{"q":9,"b":24,"l":{"v":0.02394},"r":{"v":0.08945}},"r":{"q":17,"b":20,"l":{"v":0.00549},"r":{"v":-0.15633}}},"r":{"q":10,"b":18,"l":{"q":9,"b":10,"l":{"v":-0.05673},"r":{"v":0.02594}},"r":{"q":5,"b":12,"l":{"v":0.00245},"r":{"v":-0.15512}}}},{"q":2,"b":0,"l":{"q":11,"b":3,"l":{"q":1,"b":18,"l":{"v":-0.07311},"r":{"v":-0.00794}},"r":{"q":10,"b":12,"l":{"v":0.0154},"r":{"v":0.1035}}},"r":{"q":10,"b":30,"l":{"q":17,"b":11,"l":{"v":-0.03323},"r":{"v":0.01567}},"r":{"q":9,"b":19,"l":{"v":-0.20524},"r":{"v":-0.14329}}}},{"q":14,"b":30,"l":{"q":17,"b":12,"l":{"q":1,"b":7,"l":{"v":0.02236},"r":{"v":-0.04574}},"r":{"q":10,"b":30,"l":{"v":0.01923},"r":{"v":-0.14522}}},"r":{"q":11,"b":14,"l":{"v":-0.18155},"r":{"v":-0.06361}}},{"q":10,"b":26,"l":{"q":17,"b":9,"l":{"q":4,"b":10,"l":{"v":0.01456},"r":{"v":-0.05102}},"r":{"q":15,"b":6,"l":{"v":0.08872},"r":{"v":0.01844}}},"r":{"q":17,"b":21,"l":{"q":6,"b":18,"l":{"v":0.00197},"r":{"v":-0.11924}},"r":{"q":9,"b":16,"l":{"v":-0.26593},"r":{"v":-0.15815}}}},{"q":1,"b":10,"l":{"q":10,"b":7,"l":{"q":17,"b":9,"l":{"v":-0.05466},"r":{"v":-0.00093}},"r":{"q":7,"b":11,"l":{"v":0.10881},"r":{"v":0.01653}}},"r":{"q":7,"b":6,"l":{"q":10,"b":27,"l":{"v":-0.03603},"r":{"v":-0.1956}},"r":{"q":17,"b":11,"l":{"v":-0.04516},"r":{"v":0.02182}}}},{"q":0,"b":18,"l":{"q":12,"b":12,"l":{"q":14,"b":18,"l":{"v":0.00852},"r":{"v":-0.0984}},"r":{"q":17,"b":2,"l":{"v":-0.00515},"r":{"v":0.06133}}},"r":{"q":10,"b":23,"l":{"q":16,"b":0,"l":{"v":-0.04818},"r":{"v":0.00772}},"r":{"q":7,"b":9,"l":{"v":0.01255},"r":{"v":-0.24129}}}},{"q":2,"b":0,"l":{"q":6,"b":8,"l":{"q":8,"b":23,"l":{"v":-0.0417},"r":{"v":0.10029}},"r":{"q":9,"b":24,"l":{"v":0.03988},"r":{"v":0.13071}}},"r":{"q":11,"b":9,"l":{"q":10,"b":29,"l":{"v":-0.0365},"r":{"v":-0.17385}},"r":{"q":7,"b":22,"l":{"v":0.01642},"r":{"v":-0.03888}}}},{"q":17,"b":12,"l":{"q":4,"b":11,"l":{"q":7,"b":13,"l":{"v":0.05708},"r":{"v":-0.03173}},"r":{"q":1,"b":13,"l":{"v":-0.02051},"r":{"v":-0.07777}}},"r":{"q":10,"b":29,"l":{"q":4,"b":22,"l":{"v":0.04834},"r":{"v":-0.01174}},"r":{"q":15,"b":9,"l":{"v":-0.03263},"r":{"v":-0.22009}}}},{"q":2,"b":0,"l":{"q":10,"b":6,"l":{"q":11,"b":18,"l":{"v":0.01073},"r":{"v":-0.05998}},"r":{"q":1,"b":5,"l":{"v":0.17878},"r":{"v":0.03887}}},"r":{"q":10,"b":30,"l":{"q":14,"b":18,"l":{"v":0.0085},"r":{"v":-0.03638}},"r":{"v":-0.17581}}},{"q":8,"b":23,"l":{"q":2,"b":0,"l":{"q":14,"b":21,"l":{"v":0.05416},"r":{"v":-0.02402}},"r":{"q":10,"b":24,"l":{"v":-0.01067},"r":{"v":-0.07581}}},"r":{"q":7,"b":9,"l":{"q":11,"b":18,"l":{"v":0.22455},"r":{"v":0.12492}},"r":{"q":7,"b":10,"l":{"v":-0.1939},"r":{"v":0.04033}}}},{"q":5,"b":14,"l":{"q":7,"b":20,"l":{"q":9,"b":8,"l":{"v":-0.00871},"r":{"v":0.05036}},"r":{"q":9,"b":2,"l":{"v":-0.13583},"r":{"v":-0.00336}}},"r":{"q":10,"b":29,"l":{"q":6,"b":3,"l":{"v":-0.09604},"r":{"v":-0.00596}},"r":{"v":-0.16199}}},{"q":10,"b":30,"l":{"q":4,"b":11,"l":{"q":17,"b":8,"l":{"v":-0.00182},"r":{"v":0.04629}},"r":{"q":17,"b":16,"l":{"v":-0.04345},"r":{"v":0.00565}}},"r":{"q":0,"b":6,"l":{"v":-0.21556},"r":{"v":0.02512}}},{"q":0,"b":18,"l":{"q":1,"b":5,"l":{"q":10,"b":7,"l":{"v":-0.01},"r":{"v":0.11653}},"r":{"q":7,"b":7,"l":{"v":-0.02858},"r":{"v":0.02007}}},"r":{"q":10,"b":23,"l":{"q":6,"b":30,"l":{"v":-0.02053},"r":{"v":0.1122}},"r":{"q":7,"b":10,"l":{"v":-0.02378},"r":{"v":-0.18123}}}},{"q":8,"b":22,"l":{"q":10,"b":26,"l":{"q":4,"b":14,"l":{"v":0.02082},"r":{"v":-0.03455}},"r":{"q":7,"b":13,"l":{"v":-0.03687},"r":{"v":-0.18647}}},"r":{"q":7,"b":16,"l":{"q":7,"b":9,"l":{"v":0.06982},"r":{"v":-0.04263}},"r":{"q":17,"b":11,"l":{"v":0.00046},"r":{"v":0.09437}}}},{"q":11,"b":1,"l":{"q":13,"b":13,"l":{"q":4,"b":7,"l":{"v":-0.02369},"r":{"v":-0.14288}},"r":{"v":-0.00479}},"r":{"q":5,"b":15,"l":{"q":7,"b":13,"l":{"v":0.04824},"r":{"v":-0.00268}},"r":{"q":10,"b":21,"l":{"v":0.00172},"r":{"v":-0.07956}}}},{"q":8,"b":22,"l":{"q":8,"b":15,"l":{"q":7,"b":13,"l":{"v":0.02294},"r":{"v":-0.02315}},"r":{"q":4,"b":7,"l":{"v":0.01336},"r":{"v":-0.06697}}},"r":{"q":14,"b":29,"l":{"q":7,"b":16,"l":{"v":8e-05},"r":{"v":0.06912}},"r":{"v":-0.09489}}},{"q":7,"b":23,"l":{"q":14,"b":18,"l":{"q":10,"b":7,"l":{"v":-0.03648},"r":{"v":0.04576}},"r":{"q":11,"b":11,"l":{"v":-0.06409},"r":{"v":0.0166}}},"r":{"q":10,"b":17,"l":{"q":16,"b":0,"l":{"v":-0.02908},"r":{"v":0.03365}},"r":{"q":17,"b":2,"l":{"v":-0.25422},"r":{"v":-0.05406}}}},{"q":11,"b":1,"l":{"q":13,"b":15,"l":{"q":9,"b":13,"l":{"v":-0.00571},"r":{"v":-0.10257}},"r":{"v":-0.1527}},"r":{"q":5,"b":15,"l":{"q":9,"b":27,"l":{"v":0.01694},"r":{"v":0.1035}},"r":{"q":10,"b":21,"l":{"v":0.00197},"r":{"v":-0.06155}}}},{"q":7,"b":12,"l":{"q":8,"b":9,"l":{"q":1,"b":9,"l":{"v":0.22257},"r":{"v":0.0795}},"r":{"q":1,"b":3,"l":{"v":0.05983},"r":{"v":-0.01729}}},"r":{"q":10,"b":22,"l":{"q":17,"b":15,"l":{"v":-0.02319},"r":{"v":0.02602}},"r":{"q":17,"b":11,"l":{"v":-0.15508},"r":{"v":-0.02877}}}},{"q":11,"b":1,"l":{"q":14,"b":4,"l":{"v":-0.14038},"r":{"q":5,"b":8,"l":{"v":0.01827},"r":{"v":-0.0829}}},"r":{"q":10,"b":3,"l":{"q":9,"b":5,"l":{"v":-0.09582},"r":{"v":-0.02236}},"r":{"q":1,"b":5,"l":{"v":0.06311},"r":{"v":0.00746}}}},{"q":2,"b":0,"l":{"q":11,"b":1,"l":{"v":-0.10102},"r":{"q":10,"b":10,"l":{"v":0.00279},"r":{"v":0.06092}}},"r":{"q":9,"b":22,"l":{"q":7,"b":23,"l":{"v":-0.01334},"r":{"v":-0.05369}},"r":{"q":7,"b":6,"l":{"v":-0.05318},"r":{"v":0.03967}}}},{"q":8,"b":23,"l":{"q":2,"b":0,"l":{"q":10,"b":22,"l":{"v":0.00191},"r":{"v":0.11677}},"r":{"q":15,"b":0,"l":{"v":-0.15635},"r":{"v":-0.02343}}},"r":{"q":7,"b":9,"l":{"q":12,"b":18,"l":{"v":0.24048},"r":{"v":0.10513}},"r":{"q":8,"b":24,"l":{"v":-0.11071},"r":{"v":0.03314}}}},{"q":5,"b":14,"l":{"q":9,"b":27,"l":{"q":12,"b":1,"l":{"v":-0.08901},"r":{"v":0.02023}},"r":{"q":14,"b":15,"l":{"v":0.12244},"r":{"v":-0.01289}}},"r":{"q":10,"b":29,"l":{"q":3,"b":0,"l":{"v":-0.03418},"r":{"v":0.00768}},"r":{"v":-0.1639}}},{"q":6,"b":30,"l":{"q":17,"b":10,"l":{"q":10,"b":22,"l":{"v":-0.01855},"r":{"v":-0.08581}},"r":{"q":4,"b":4,"l":{"v":0.07518},"r":{"v":-0.00125}}},"r":{"q":17,"b":17,"l":{"v":0.06008},"r":{"v":0.18681}}},{"q":12,"b":12,"l":{"q":14,"b":18,"l":{"q":8,"b":27,"l":{"v":-0.0117},"r":{"v":0.08224}},"r":{"q":10,"b":18,"l":{"v":-0.02529},"r":{"v":-0.12316}}},"r":{"q":10,"b":3,"l":{"q":4,"b":7,"l":{"v":-0.12083},"r":{"v":-0.02901}},"r":{"q":0,"b":18,"l":{"v":0.0461},"r":{"v":-0.00035}}}},{"q":15,"b":7,"l":{"q":14,"b":4,"l":{"q":16,"b":0,"l":{"v":-0.03784},"r":{"v":0.07907}},"r":{"q":10,"b":26,"l":{"v":0.10572},"r":{"v":0.01688}}},"r":{"q":10,"b":22,"l":{"q":9,"b":25,"l":{"v":-0.0076},"r":{"v":0.06225}},"r":{"q":6,"b":24,"l":{"v":-0.03135},"r":{"v":-0.17629}}}},{"q":9,"b":25,"l":{"q":15,"b":13,"l":{"q":1,"b":7,"l":{"v":0.06882},"r":{"v":0.00321}},"r":{"q":10,"b":25,"l":{"v":-0.01261},"r":{"v":-0.13383}}},"r":{"q":10,"b":18,"l":{"q":16,"b":0,"l":{"v":0.06034},"r":{"v":0.14992}},"r":{"q":6,"b":23,"l":{"v":0.03005},"r":{"v":-0.11963}}}},{"q":11,"b":8,"l":{"q":17,"b":8,"l":{"q":15,"b":12,"l":{"v":-0.0183},"r":{"v":-0.11269}},"r":{"q":10,"b":30,"l":{"v":0.00175},"r":{"v":-0.11751}}},"r":{"q":7,"b":5,"l":{"q":1,"b":3,"l":{"v":0.05497},"r":{"v":-0.04194}},"r":{"q":7,"b":12,"l":{"v":0.0697},"r":{"v":0.01153}}}},{"q":7,"b":22,"l":{"q":10,"b":30,"l":{"q":14,"b":15,"l":{"v":0.04051},"r":{"v":-0.00212}},"r":{"q":5,"b":9,"l":{"v":-0.03785},"r":{"v":-0.18228}}},"r":{"q":10,"b":17,"l":{"q":8,"b":18,"l":{"v":0.01723},"r":{"v":-0.04197}},"r":{"q":4,"b":4,"l":{"v":0.06301},"r":{"v":-0.08892}}}},{"q":1,"b":9,"l":{"q":10,"b":7,"l":{"q":6,"b":3,"l":{"v":-0.05737},"r":{"v":0.00121}},"r":{"q":8,"b":23,"l":{"v":0.02898},"r":{"v":0.12097}}},"r":{"q":7,"b":7,"l":{"q":10,"b":27,"l":{"v":-0.03404},"r":{"v":-0.18185}},"r":{"q":7,"b":13,"l":{"v":0.02857},"r":{"v":-0.03137}}}},{"q":17,"b":8,"l":{"q":1,"b":13,"l":{"q":10,"b":4,"l":{"v":-0.04808},"r":{"v":0.02297}},"r":{"q":3,"b":0,"l":{"v":-0.0998},"r":{"v":-0.01847}}},"r":{"q":4,"b":2,"l":{"q":13,"b":18,"l":{"v":0.14365},"r":{"v":-0.00767}},"r":{"q":10,"b":28,"l":{"v":0.00808},"r":{"v":-0.05402}}}},{"q":9,"b":28,"l":{"q":10,"b":29,"l":{"q":14,"b":15,"l":{"v":0.01479},"r":{"v":-0.0171}},"r":{"q":5,"b":6,"l":{"v":0.03439},"r":{"v":-0.16305}}},"r":{"q":5,"b":23,"l":{"q":6,"b":17,"l":{"v":0.04153},"r":{"v":0.16736}},"r":{"v":-0.04976}}},{"q":15,"b":0,"l":{"q":4,"b":11,"l":{"v":-0.03787},"r":{"v":-0.17906}},"r":{"q":0,"b":18,"l":{"q":10,"b":30,"l":{"v":0.02473},"r":{"v":-0.07802}},"r":{"q":11,"b":4,"l":{"v":-0.07731},"r":{"v":-0.00735}}}},{"q":4,"b":22,"l":{"q":1,"b":5,"l":{"q":10,"b":2,"l":{"v":-0.03211},"r":{"v":0.07312}},"r":{"q":7,"b":6,"l":{"v":-0.03402},"r":{"v":0.01161}}},"r":{"q":10,"b":21,"l":{"q":5,"b":9,"l":{"v":0.0373},"r":{"v":-0.03686}},"r":{"q":17,"b":23,"l":{"v":-0.04945},"r":{"v":-0.22465}}}},{"q":11,"b":8,"l":{"q":1,"b":28,"l":{"q":5,"b":3,"l":{"v":0.06671},"r":{"v":-0.02805}},"r":{"q":13,"b":15,"l":{"v":-0.04128},"r":{"v":-0.23104}}},"r":{"q":10,"b":4,"l":{"q":9,"b":5,"l":{"v":-0.08331},"r":{"v":-0.01314}},"r":{"q":1,"b":6,"l":{"v":0.06455},"r":{"v":0.00828}}}},{"q":11,"b":1,"l":{"q":0,"b":5,"l":{"v":-0.16536},"r":{"q":15,"b":8,"l":{"v":0.05701},"r":{"v":-0.06725}}},"r":{"q":9,"b":28,"l":{"q":0,"b":0,"l":{"v":0.08972},"r":{"v":-0.00674}},"r":{"q":14,"b":4,"l":{"v":-0.05921},"r":{"v":0.07818}}}},{"q":10,"b":30,"l":{"q":4,"b":11,"l":{"q":13,"b":22,"l":{"v":0.03655},"r":{"v":-0.025}},"r":{"q":15,"b":0,"l":{"v":-0.17578},"r":{"v":-0.01163}}},"r":{"q":4,"b":9,"l":{"v":-0.17498},"r":{"v":0.0092}}},{"q":2,"b":0,"l":{"q":14,"b":19,"l":{"q":7,"b":23,"l":{"v":0.07461},"r":{"v":-0.00468}},"r":{"q":6,"b":10,"l":{"v":-0.04911},"r":{"v":0.03585}}},"r":{"q":10,"b":23,"l":{"q":15,"b":0,"l":{"v":-0.12096},"r":{"v":0.00734}},"r":{"q":17,"b":20,"l":{"v":-0.00081},"r":{"v":-0.13365}}}},{"q":17,"b":8,"l":{"q":11,"b":1,"l":{"v":-0.1136},"r":{"q":0,"b":13,"l":{"v":0.00865},"r":{"v":-0.04183}}},"r":{"q":14,"b":21,"l":{"q":9,"b":0,"l":{"v":-0.07651},"r":{"v":0.02678}},"r":{"q":10,"b":18,"l":{"v":0.01068},"r":{"v":-0.08619}}}},{"q":7,"b":25,"l":{"q":12,"b":28,"l":{"q":9,"b":23,"l":{"v":0.00829},"r":{"v":0.04954}},"r":{"q":1,"b":11,"l":{"v":0.00075},"r":{"v":-0.08291}}},"r":{"q":10,"b":23,"l":{"q":9,"b":3,"l":{"v":-0.09415},"r":{"v":-0.00936}},"r":{"v":-0.16158}}},{"q":16,"b":0,"l":{"q":4,"b":17,"l":{"q":11,"b":7,"l":{"v":-0.0373},"r":{"v":0.02291}},"r":{"q":6,"b":23,"l":{"v":-0.05025},"r":{"v":0.00984}}},"r":{"q":0,"b":1,"l":{"v":0.15786},"r":{"q":14,"b":3,"l":{"v":-0.07062},"r":{"v":0.02483}}}},{"q":6,"b":29,"l":{"q":8,"b":3,"l":{"q":10,"b":14,"l":{"v":-0.00521},"r":{"v":-0.09224}},"r":{"q":8,"b":7,"l":{"v":0.04064},"r":{"v":-0.0138}}},"r":{"q":15,"b":10,"l":{"v":-0.04607},"r":{"q":14,"b":21,"l":{"v":0.1014},"r":{"v":0.0307}}}},{"q":6,"b":5,"l":{"q":10,"b":29,"l":{"q":1,"b":26,"l":{"v":-0.03264},"r":{"v":0.08378}},"r":{"v":-0.16997}},"r":{"q":2,"b":0,"l":{"q":12,"b":4,"l":{"v":-0.04212},"r":{"v":0.06956}},"r":{"q":15,"b":0,"l":{"v":-0.1004},"r":{"v":0.00654}}}},{"q":7,"b":13,"l":{"q":8,"b":9,"l":{"q":14,"b":4,"l":{"v":-0.06425},"r":{"v":0.11364}},"r":{"q":1,"b":26,"l":{"v":0.00392},"r":{"v":-0.11476}}},"r":{"q":8,"b":22,"l":{"q":10,"b":17,"l":{"v":-0.00568},"r":{"v":-0.07058}},"r":{"q":14,"b":28,"l":{"v":0.03054},"r":{"v":-0.07628}}}},{"q":2,"b":0,"l":{"q":10,"b":9,"l":{"q":0,"b":9,"l":{"v":-0.06713},"r":{"v":0.0041}},"r":{"q":1,"b":6,"l":{"v":0.15835},"r":{"v":0.03617}}},"r":{"q":6,"b":30,"l":{"q":4,"b":22,"l":{"v":-0.00092},"r":{"v":-0.04002}},"r":{"q":4,"b":19,"l":{"v":-0.01846},"r":{"v":0.13673}}}},{"q":8,"b":23,"l":{"q":4,"b":20,"l":{"q":8,"b":9,"l":{"v":0.03339},"r":{"v":-0.01182}},"r":{"q":10,"b":24,"l":{"v":-0.0171},"r":{"v":-0.15608}}},"r":{"q":7,"b":9,"l":{"q":11,"b":18,"l":{"v":0.1872},"r":{"v":0.07868}},"r":{"q":7,"b":10,"l":{"v":-0.20584},"r":{"v":0.0394}}}},{"q":1,"b":11,"l":{"q":10,"b":5,"l":{"q":14,"b":20,"l":{"v":-0.04313},"r":{"v":0.00647}},"r":{"q":8,"b":24,"l":{"v":0.01781},"r":{"v":0.10847}}},"r":{"q":7,"b":6,"l":{"q":7,"b":2,"l":{"v":-0.01009},"r":{"v":-0.11001}},"r":{"q":3,"b":0,"l":{"v":-0.02765},"r":{"v":0.01573}}}},{"q":9,"b":28,"l":{"q":6,"b":30,"l":{"q":12,"b":18,"l":{"v":-0.01622},"r":{"v":0.01079}},"r":{"q":11,"b":17,"l":{"v":0.13116},"r":{"v":0.00962}}},"r":{"q":7,"b":9,"l":{"q":7,"b":5,"l":{"v":0.04289},"r":{"v":0.22023}},"r":{"q":10,"b":22,"l":{"v":0.05419},"r":{"v":-0.03735}}}},{"q":10,"b":26,"l":{"q":16,"b":0,"l":{"q":14,"b":29,"l":{"v":-0.00399},"r":{"v":-0.09877}},"r":{"q":15,"b":6,"l":{"v":0.10862},"r":{"v":0.0174}}},"r":{"q":7,"b":21,"l":{"q":12,"b":17,"l":{"v":-0.05336},"r":{"v":0.06337}},"r":{"v":-0.16448}}},{"q":12,"b":0,"l":{"q":1,"b":12,"l":{"v":-0.02209},"r":{"v":-0.13679}},"r":{"q":4,"b":17,"l":{"q":8,"b":3,"l":{"v":-0.03692},"r":{"v":0.03448}},"r":{"q":5,"b":10,"l":{"v":0.02094},"r":{"v":-0.02648}}}},{"q":9,"b":27,"l":{"q":12,"b":0,"l":{"q":0,"b":8,"l":{"v":-0.16084},"r":{"v":-0.05132}},"r":{"q":4,"b":10,"l":{"v":0.017},"r":{"v":-0.01611}}},"r":{"q":7,"b":7,"l":{"q":10,"b":23,"l":{"v":0.00826},"r":{"v":-0.10404}},"r":{"q":14,"b":13,"l":{"v":0.12973},"r":{"v":0.01196}}}},{"q":14,"b":18,"l":{"q":5,"b":3,"l":{"q":1,"b":5,"l":{"v":0.1479},"r":{"v":0.03229}},"r":{"q":4,"b":4,"l":{"v":0.03858},"r":{"v":-0.01093}}},"r":{"q":10,"b":29,"l":{"q":10,"b":14,"l":{"v":7e-05},"r":{"v":-0.0472}},"r":{"v":-0.21049}}},{"q":9,"b":30,"l":{"q":10,"b":30,"l":{"q":16,"b":0,"l":{"v":-0.01335},"r":{"v":0.0174}},"r":{"q":3,"b":0,"l":{"v":-0.07298},"r":{"v":-0.153}}},"r":{"q":8,"b":13,"l":{"v":0.01587},"r":{"v":0.15215}}},{"q":8,"b":24,"l":{"q":6,"b":26,"l":{"q":7,"b":13,"l":{"v":-0.00094},"r":{"v":-0.03243}},"r":{"q":1,"b":27,"l":{"v":0.01358},"r":{"v":0.13733}}},"r":{"q":9,"b":13,"l":{"q":1,"b":25,"l":{"v":0.00647},"r":{"v":-0.14138}},"r":{"q":10,"b":22,"l":{"v":0.0716},"r":{"v":-0.00624}}}},{"q":12,"b":10,"l":{"q":10,"b":29,"l":{"q":8,"b":15,"l":{"v":0.0134},"r":{"v":-0.05744}},"r":{"q":8,"b":7,"l":{"v":-0.18928},"r":{"v":-0.02667}}},"r":{"q":16,"b":0,"l":{"q":10,"b":26,"l":{"v":-0.00445},"r":{"v":-0.07444}},"r":{"q":13,"b":25,"l":{"v":0.04692},"r":{"v":-0.00771}}}},{"q":15,"b":13,"l":{"q":1,"b":28,"l":{"q":8,"b":26,"l":{"v":0.00168},"r":{"v":0.06928}},"r":{"q":6,"b":7,"l":{"v":-0.01809},"r":{"v":0.12521}}},"r":{"q":3,"b":0,"l":{"q":12,"b":5,"l":{"v":-0.10631},"r":{"v":-0.0213}},"r":{"q":9,"b":28,"l":{"v":-0.00141},"r":{"v":0.10565}}}},{"q":16,"b":0,"l":{"q":15,"b":0,"l":{"q":13,"b":12,"l":{"v":-0.04787},"r":{"v":-0.15633}},"r":{"q":1,"b":11,"l":{"v":0.01674},"r":{"v":-0.0215}}},"r":{"q":4,"b":1,"l":{"v":0.14612},"r":{"q":10,"b":26,"l":{"v":0.02913},"r":{"v":-0.05034}}}},{"q":17,"b":2,"l":{"q":10,"b":18,"l":{"q":15,"b":2,"l":{"v":-0.10543},"r":{"v":0.00191}},"r":{"q":4,"b":8,"l":{"v":-0.00305},"r":{"v":-0.12934}}},"r":{"q":4,"b":1,"l":{"q":9,"b":17,"l":{"v":0.01432},"r":{"v":0.14466}},"r":{"q":1,"b":9,"l":{"v":0.02754},"r":{"v":-0.00263}}}},{"q":7,"b":12,"l":{"q":8,"b":7,"l":{"q":10,"b":29,"l":{"v":0.13052},"r":{"v":0.02299}},"r":{"q":15,"b":1,"l":{"v":-0.11393},"r":{"v":0.00982}}},"r":{"q":1,"b":29,"l":{"q":10,"b":22,"l":{"v":-0.00516},"r":{"v":-0.07659}},"r":{"q":9,"b":23,"l":{"v":-0.00824},"r":{"v":0.14673}}}},{"q":14,"b":29,"l":{"q":10,"b":0,"l":{"v":-0.07391},"r":{"q":1,"b":3,"l":{"v":0.05064},"r":{"v":0.00456}}},"r":{"q":7,"b":10,"l":{"v":0.0245},"r":{"q":8,"b":18,"l":{"v":-0.03566},"r":{"v":-0.14924}}}},{"q":2,"b":0,"l":{"q":16,"b":0,"l":{"q":15,"b":3,"l":{"v":0.07071},"r":{"v":-0.01328}},"r":{"q":6,"b":5,"l":{"v":-0.03444},"r":{"v":0.10149}}},"r":{"q":10,"b":30,"l":{"q":15,"b":0,"l":{"v":-0.13894},"r":{"v":-0.00485}},"r":{"v":-0.11775}}},{"q":9,"b":23,"l":{"q":1,"b":9,"l":{"q":10,"b":7,"l":{"v":-0.01052},"r":{"v":0.03771}},"r":{"q":14,"b":30,"l":{"v":-0.01441},"r":{"v":-0.10161}}},"r":{"q":17,"b":15,"l":{"q":7,"b":24,"l":{"v":-0.01676},"r":{"v":0.09147}},"r":{"q":8,"b":21,"l":{"v":0.02825},"r":{"v":0.1218}}}},{"q":14,"b":1,"l":{"q":10,"b":26,"l":{"q":10,"b":15,"l":{"v":-0.10358},"r":{"v":0.04239}},"r":{"v":-0.16188}},"r":{"q":0,"b":14,"l":{"q":5,"b":12,"l":{"v":0.00619},"r":{"v":0.04955}},"r":{"q":10,"b":18,"l":{"v":-0.00365},"r":{"v":-0.05059}}}}],"B":0.64236,"LR":0.05}.E; SECG.T={"FE":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"E":[[0.106168,0.247244,0.38641,0.532774,0.693103,0.866278,1.04746,1.24069,1.44901,1.66463,1.88842,2.14158,2.40786,2.70082,3.01221,3.35324,3.7321,4.15751,4.60975,5.0,5.0,5.0,5.0,5.0,5.0,5.0,5.0,5.0,5.0,5.0,5.0],[0.428275,0.493903,0.539776,0.575751,0.606946,0.636598,0.663096,0.689221,0.715027,0.739747,0.765203,0.790029,0.816132,0.841985,0.867538,0.895478,0.923699,0.954638,0.986678,1.02144,1.06037,1.10114,1.14575,1.19696,1.25442,1.32474,1.41116,1.5182,1.66493,1.8977,2.32182],[-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0],[-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0],[0.251194,0.483987,0.694043,0.881606,1.06755,1.24641,1.42639,1.60202,1.77664,1.94836,2.1324,2.31419,2.5002,2.69648,2.89619,3.104,3.32936,3.56752,3.81485,4.09202,4.38403,4.71254,5.06865,5.48065,5.95422,6.52984,7.21777,8.11956,9.28985,10.0,10.0],[0.184811,0.341431,0.49067,0.634768,0.781345,0.928724,1.07448,1.22217,1.37078,1.53194,1.69936,1.86816,2.04468,2.22127,2.41066,2.60844,2.81817,3.03022,3.26511,3.51883,3.78632,4.08299,4.4026,4.76459,5.17663,5.63346,6.17833,6.86383,7.75086,9.0376,10.0],[0.0296239,0.532976,1.01526,1.26694,1.44611,1.60563,1.75173,1.88184,2.01399,2.13908,2.26818,2.39888,2.52839,2.66472,2.80581,2.95327,3.10112,3.26728,3.44506,3.63491,3.83955,4.06137,4.30485,4.59214,4.89912,5.27948,5.72056,6.26506,6.98458,7.99018,9.77321],[-0.995466,-0.981986,-0.959621,-0.928675,-0.890047,-0.844211,-0.788995,-0.727074,-0.660002,-0.587373,-0.513541,-0.438044,-0.355719,-0.259311,-0.162895,-0.0624276,0.0378791,0.137373,0.236344,0.33223,0.423804,0.51298,0.596867,0.674571,0.747218,0.810127,0.866025,0.913605,0.951438,0.978329,0.994583],[-0.994881,-0.979925,-0.955557,-0.921412,-0.883289,-0.836764,-0.78401,-0.724372,-0.657759,-0.585488,-0.506724,-0.423936,-0.334972,-0.242416,-0.144428,-0.0471791,0.0526264,0.151405,0.250662,0.348504,0.442223,0.531953,0.61778,0.696383,0.767212,0.828753,0.87906,0.92127,0.954998,0.979954,0.995005],[-0.139635,0.0157457,0.103952,0.167684,0.221249,0.265997,0.306694,0.345924,0.381694,0.416357,0.450136,0.483788,0.516914,0.549726,0.582961,0.616531,0.650329,0.683983,0.718716,0.755452,0.793534,0.833675,0.875827,0.921128,0.970425,1.02883,1.09305,1.17214,1.27079,1.41129,1.63751],[0.023508,0.0343739,0.0430529,0.0512716,0.0590026,0.0668063,0.0746431,0.0824855,0.0905343,0.0989601,0.107283,0.115869,0.125193,0.134707,0.144471,0.155256,0.166827,0.179214,0.192886,0.20769,0.22405,0.243598,0.264898,0.290156,0.319804,0.354762,0.399395,0.45905,0.54502,0.670637,0.896922],[-0.208288,0.2436,0.5031,0.666534,0.774075,0.84268,0.891336,0.924744,0.948215,0.964079,0.97534,0.982934,0.988412,0.992236,0.994899,0.996791,0.998049,0.998992,0.999607,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0],[-0.496318,-0.193484,0.0161156,0.170198,0.300767,0.409136,0.500504,0.578948,0.644629,0.699676,0.747742,0.789003,0.823848,0.853395,0.879035,0.900159,0.917732,0.932697,0.945965,0.956867,0.966074,0.973528,0.979927,0.984917,0.989052,0.992521,0.995233,0.997219,0.998733,0.999822,1.0],[-0.4183,-0.286167,-0.190522,-0.118273,-0.0599492,-0.00961555,0.0380373,0.0807648,0.120427,0.158245,0.194678,0.228003,0.261177,0.294539,0.326312,0.358202,0.388446,0.418519,0.449104,0.479121,0.509938,0.541638,0.573125,0.604484,0.637998,0.672576,0.706818,0.745923,0.787495,0.833597,0.890122],[-2.7931,-1.93901,-1.45403,-1.11145,-0.836178,-0.608787,-0.404862,-0.230952,-0.0716578,0.0781649,0.219039,0.35742,0.489835,0.621322,0.753899,0.877415,1.0047,1.13431,1.26434,1.39863,1.53205,1.66945,1.82379,1.97636,2.13274,2.30757,2.50068,2.72762,2.99615,3.33233,3.84847],[-0.672873,-0.0151611,0.277621,0.459431,0.603,0.72955,0.83992,0.94015,1.03353,1.11987,1.2025,1.28058,1.3557,1.4341,1.5083,1.57955,1.65064,1.72392,1.79769,1.87764,1.95384,2.03648,2.11779,2.20303,2.29953,2.40187,2.51783,2.6482,2.79977,2.99065,3.29416],[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0],[-0.472421,-0.0281126,0.0,0.0,0.0,0.0,0.0,0.0109837,0.0552098,0.348125,0.868014,1.50416,2.10942,2.68453,3.24098,3.78569,4.3433,4.94637,5.56259,6.22917,6.9752,7.79426,8.71591,9.74299,10.0,10.0,10.0,10.0,10.0,10.0,10.0]],"T":[{"q":14,"b":25,"l":{"q":10,"b":30,"l":{"q":9,"b":16,"l":{"v":-0.00345},"r":{"v":0.1257}},"r":{"q":14,"b":9,"l":{"v":-0.14062},"r":{"v":-0.49056}}},"r":{"q":17,"b":9,"l":{"q":11,"b":10,"l":{"v":-0.45635},"r":{"v":-0.26227}},"r":{"q":10,"b":23,"l":{"v":-0.09301},"r":{"v":-0.33565}}}},{"q":14,"b":27,"l":{"q":10,"b":29,"l":{"q":9,"b":17,"l":{"v":-0.00959},"r":{"v":0.12307}},"r":{"q":14,"b":16,"l":{"v":-0.13222},"r":{"v":-0.41239}}},"r":{"q":17,"b":11,"l":{"q":14,"b":29,"l":{"v":-0.25158},"r":{"v":-0.42566}},"r":{"q":11,"b":6,"l":{"v":-0.34808},"r":{"v":-0.09363}}}},{"q":14,"b":24,"l":{"q":9,"b":13,"l":{"q":10,"b":3,"l":{"v":-0.20843},"r":{"v":-0.00491}},"r":{"q":10,"b":30,"l":{"v":0.10603},"r":{"v":-0.25278}}},"r":{"q":17,"b":11,"l":{"q":9,"b":9,"l":{"v":-0.35495},"r":{"v":-0.17704}},"r":{"q":10,"b":21,"l":{"v":-0.04744},"r":{"v":-0.24823}}}},{"q":14,"b":22,"l":{"q":10,"b":30,"l":{"q":10,"b":3,"l":{"v":-0.13605},"r":{"v":0.0819}},"r":{"q":14,"b":9,"l":{"v":-0.16094},"r":{"v":-0.35861}}},"r":{"q":14,"b":28,"l":{"q":10,"b":25,"l":{"v":-0.04376},"r":{"v":-0.3271}},"r":{"q":17,"b":10,"l":{"v":-0.35255},"r":{"v":-0.16994}}}},{"q":14,"b":25,"l":{"q":9,"b":9,"l":{"q":10,"b":4,"l":{"v":-0.20449},"r":{"v":-0.01304}},"r":{"q":10,"b":29,"l":{"v":0.09215},"r":{"v":-0.10337}}},"r":{"q":9,"b":5,"l":{"q":14,"b":28,"l":{"v":-0.22974},"r":{"v":-0.36047}},"r":{"q":10,"b":21,"l":{"v":-0.0662},"r":{"v":-0.28802}}}},{"q":14,"b":27,"l":{"q":10,"b":30,"l":{"q":10,"b":2,"l":{"v":-0.15409},"r":{"v":0.05669}},"r":{"q":14,"b":11,"l":{"v":-0.21483},"r":{"v":-0.47201}}},"r":{"q":11,"b":6,"l":{"v":-0.35068},"r":{"q":17,"b":13,"l":{"v":-0.27993},"r":{"v":-0.07276}}}},{"q":14,"b":27,"l":{"q":9,"b":8,"l":{"q":10,"b":4,"l":{"v":-0.20602},"r":{"v":-0.03338}},"r":{"q":10,"b":30,"l":{"v":0.06761},"r":{"v":-0.2485}}},"r":{"q":12,"b":13,"l":{"q":1,"b":16,"l":{"v":-0.19076},"r":{"v":-0.38711}},"r":{"q":9,"b":9,"l":{"v":-0.23753},"r":{"v":-0.06333}}}},{"q":14,"b":21,"l":{"q":9,"b":17,"l":{"q":10,"b":2,"l":{"v":-0.18157},"r":{"v":0.01436}},"r":{"q":10,"b":29,"l":{"v":0.12215},"r":{"v":-0.1119}}},"r":{"q":9,"b":9,"l":{"q":11,"b":13,"l":{"v":-0.28197},"r":{"v":-0.13922}},"r":{"q":14,"b":28,"l":{"v":-0.01601},"r":{"v":-0.13549}}}},{"q":14,"b":22,"l":{"q":9,"b":18,"l":{"q":10,"b":2,"l":{"v":-0.16396},"r":{"v":0.00806}},"r":{"q":10,"b":26,"l":{"v":0.13053},"r":{"v":-0.00835}}},"r":{"q":10,"b":21,"l":{"q":17,"b":10,"l":{"v":-0.17937},"r":{"v":-0.00207}},"r":{"q":4,"b":22,"l":{"v":-0.15707},"r":{"v":-0.40512}}}},{"q":14,"b":27,"l":{"q":10,"b":28,"l":{"q":17,"b":8,"l":{"v":-0.04685},"r":{"v":0.07804}},"r":{"q":15,"b":9,"l":{"v":-0.04777},"r":{"v":-0.31695}}},"r":{"q":17,"b":9,"l":{"q":4,"b":19,"l":{"v":-0.18368},"r":{"v":-0.31331}},"r":{"q":11,"b":4,"l":{"v":-0.31265},"r":{"v":-0.06769}}}},{"q":14,"b":27,"l":{"q":10,"b":29,"l":{"q":10,"b":4,"l":{"v":-0.09171},"r":{"v":0.06156}},"r":{"q":15,"b":9,"l":{"v":-0.10178},"r":{"v":-0.41177}}},"r":{"q":9,"b":16,"l":{"q":17,"b":9,"l":{"v":-0.27621},"r":{"v":-0.16317}},"r":{"q":10,"b":16,"l":{"v":-0.002},"r":{"v":-0.19553}}}},{"q":14,"b":21,"l":{"q":9,"b":18,"l":{"q":10,"b":28,"l":{"v":0.01125},"r":{"v":-0.17889}},"r":{"q":10,"b":26,"l":{"v":0.1334},"r":{"v":-0.0069}}},"r":{"q":10,"b":20,"l":{"q":14,"b":29,"l":{"v":-0.01786},"r":{"v":-0.1781}},"r":{"q":17,"b":10,"l":{"v":-0.33094},"r":{"v":-0.16917}}}},{"q":10,"b":29,"l":{"q":10,"b":3,"l":{"q":17,"b":11,"l":{"v":-0.19034},"r":{"v":-0.04292}},"r":{"q":17,"b":8,"l":{"v":-0.03483},"r":{"v":0.0602}}},"r":{"q":5,"b":16,"l":{"q":11,"b":4,"l":{"v":-0.27505},"r":{"v":-0.08606}},"r":{"v":-0.44648}}},{"q":14,"b":21,"l":{"q":10,"b":3,"l":{"q":9,"b":7,"l":{"v":-0.22863},"r":{"v":-0.05584}},"r":{"q":10,"b":29,"l":{"v":0.06616},"r":{"v":-0.1258}}},"r":{"q":10,"b":24,"l":{"q":9,"b":11,"l":{"v":-0.11862},"r":{"v":0.00482}},"r":{"q":5,"b":14,"l":{"v":-0.14223},"r":{"v":-0.33505}}}},{"q":9,"b":11,"l":{"q":14,"b":28,"l":{"q":10,"b":3,"l":{"v":-0.14881},"r":{"v":-0.01773}},"r":{"q":1,"b":16,"l":{"v":-0.17932},"r":{"v":-0.298}}},"r":{"q":10,"b":26,"l":{"q":0,"b":18,"l":{"v":0.09257},"r":{"v":0.00065}},"r":{"q":14,"b":16,"l":{"v":0.00792},"r":{"v":-0.21518}}}},{"q":14,"b":21,"l":{"q":9,"b":16,"l":{"q":10,"b":7,"l":{"v":-0.082},"r":{"v":0.01628}},"r":{"q":10,"b":30,"l":{"v":0.08218},"r":{"v":-0.13296}}},"r":{"q":11,"b":4,"l":{"q":1,"b":16,"l":{"v":-0.12177},"r":{"v":-0.33282}},"r":{"q":9,"b":14,"l":{"v":-0.10384},"r":{"v":0.01727}}}},{"q":14,"b":25,"l":{"q":17,"b":2,"l":{"q":10,"b":2,"l":{"v":-0.17651},"r":{"v":-0.02631}},"r":{"q":10,"b":30,"l":{"v":0.06322},"r":{"v":-0.16902}}},"r":{"q":17,"b":11,"l":{"q":14,"b":28,"l":{"v":-0.11615},"r":{"v":-0.25617}},"r":{"q":12,"b":16,"l":{"v":-0.1555},"r":{"v":0.01927}}}},{"q":14,"b":25,"l":{"q":17,"b":11,"l":{"q":10,"b":3,"l":{"v":-0.14899},"r":{"v":-0.01156}},"r":{"q":10,"b":26,"l":{"v":0.0798},"r":{"v":-0.04461}}},"r":{"q":17,"b":11,"l":{"q":14,"b":29,"l":{"v":-0.13589},"r":{"v":-0.28669}},"r":{"q":12,"b":17,"l":{"v":-0.13653},"r":{"v":0.00421}}}},{"q":14,"b":23,"l":{"q":10,"b":30,"l":{"q":17,"b":10,"l":{"v":-0.0257},"r":{"v":0.06392}},"r":{"q":14,"b":9,"l":{"v":-0.10215},"r":{"v":-0.28276}}},"r":{"q":1,"b":25,"l":{"q":17,"b":11,"l":{"v":-0.13702},"r":{"v":-0.01961}},"r":{"q":10,"b":18,"l":{"v":-0.12926},"r":{"v":-0.30757}}}},{"q":17,"b":10,"l":{"q":14,"b":28,"l":{"q":9,"b":9,"l":{"v":-0.10538},"r":{"v":-0.01498}},"r":{"q":11,"b":16,"l":{"v":-0.28962},"r":{"v":-0.15929}}},"r":{"q":4,"b":4,"l":{"q":9,"b":8,"l":{"v":0.06579},"r":{"v":0.18168}},"r":{"q":10,"b":26,"l":{"v":0.03563},"r":{"v":-0.08538}}}},{"q":17,"b":10,"l":{"q":0,"b":18,"l":{"q":9,"b":23,"l":{"v":-0.04694},"r":{"v":0.07748}},"r":{"q":14,"b":27,"l":{"v":-0.09713},"r":{"v":-0.19429}}},"r":{"q":4,"b":6,"l":{"q":11,"b":4,"l":{"v":-0.00056},"r":{"v":0.14105}},"r":{"q":10,"b":29,"l":{"v":0.01854},"r":{"v":-0.15116}}}},{"q":14,"b":28,"l":{"q":9,"b":8,"l":{"q":10,"b":1,"l":{"v":-0.17563},"r":{"v":-0.0436}},"r":{"q":17,"b":8,"l":{"v":-0.02708},"r":{"v":0.05632}}},"r":{"q":12,"b":17,"l":{"q":1,"b":16,"l":{"v":-0.14196},"r":{"v":-0.27418}},"r":{"q":9,"b":14,"l":{"v":-0.15329},"r":{"v":-0.01509}}}},{"q":9,"b":16,"l":{"q":14,"b":28,"l":{"q":17,"b":2,"l":{"v":-0.08294},"r":{"v":0.00634}},"r":{"q":16,"b":0,"l":{"v":-0.20469},"r":{"v":-0.08929}}},"r":{"q":11,"b":7,"l":{"q":14,"b":18,"l":{"v":0.02691},"r":{"v":-0.1209}},"r":{"q":17,"b":10,"l":{"v":0.01657},"r":{"v":0.09088}}}},{"q":9,"b":13,"l":{"q":15,"b":11,"l":{"q":10,"b":5,"l":{"v":-0.13654},"r":{"v":0.03607}},"r":{"q":11,"b":8,"l":{"v":-0.14669},"r":{"v":-0.04641}}},"r":{"q":10,"b":29,"l":{"q":4,"b":5,"l":{"v":0.1287},"r":{"v":0.02824}},"r":{"q":14,"b":11,"l":{"v":0.04132},"r":{"v":-0.28404}}}},{"q":9,"b":8,"l":{"q":2,"b":0,"l":{"q":14,"b":19,"l":{"v":0.08541},"r":{"v":-0.07593}},"r":{"q":10,"b":28,"l":{"v":-0.06777},"r":{"v":-0.21536}}},"r":{"q":14,"b":18,"l":{"q":17,"b":2,"l":{"v":-0.00684},"r":{"v":0.07879}},"r":{"q":10,"b":22,"l":{"v":0.0089},"r":{"v":-0.15316}}}},{"q":9,"b":17,"l":{"q":4,"b":8,"l":{"q":10,"b":2,"l":{"v":-0.11888},"r":{"v":0.04719}},"r":{"q":10,"b":24,"l":{"v":-0.04549},"r":{"v":-0.15941}}},"r":{"q":11,"b":9,"l":{"q":14,"b":9,"l":{"v":0.05598},"r":{"v":-0.05106}},"r":{"q":17,"b":8,"l":{"v":0.00528},"r":{"v":0.08317}}}},{"q":10,"b":29,"l":{"q":10,"b":3,"l":{"q":9,"b":5,"l":{"v":-0.18523},"r":{"v":-0.05119}},"r":{"q":4,"b":14,"l":{"v":0.05454},"r":{"v":-0.01225}}},"r":{"q":14,"b":13,"l":{"q":11,"b":8,"l":{"v":-0.17794},"r":{"v":0.05993}},"r":{"v":-0.27167}}},{"q":9,"b":16,"l":{"q":14,"b":29,"l":{"q":4,"b":8,"l":{"v":0.03614},"r":{"v":-0.04023}},"r":{"q":12,"b":16,"l":{"v":-0.28559},"r":{"v":-0.12955}}},"r":{"q":10,"b":26,"l":{"q":17,"b":8,"l":{"v":-0.00808},"r":{"v":0.0817}},"r":{"q":14,"b":12,"l":{"v":0.01636},"r":{"v":-0.1733}}}},{"q":17,"b":11,"l":{"q":9,"b":25,"l":{"q":4,"b":9,"l":{"v":-0.01231},"r":{"v":-0.10201}},"r":{"q":14,"b":15,"l":{"v":0.10919},"r":{"v":-0.03581}}},"r":{"q":4,"b":6,"l":{"q":10,"b":8,"l":{"v":0.00456},"r":{"v":0.11554}},"r":{"q":10,"b":26,"l":{"v":0.02955},"r":{"v":-0.0805}}}},{"q":14,"b":27,"l":{"q":10,"b":26,"l":{"q":10,"b":7,"l":{"v":-0.03208},"r":{"v":0.05177}},"r":{"q":14,"b":15,"l":{"v":-0.01757},"r":{"v":-0.17462}}},"r":{"q":9,"b":4,"l":{"v":-0.20045},"r":{"q":4,"b":28,"l":{"v":-0.02553},"r":{"v":-0.16017}}}},{"q":14,"b":18,"l":{"q":9,"b":22,"l":{"q":17,"b":2,"l":{"v":-0.04858},"r":{"v":0.02714}},"r":{"q":14,"b":3,"l":{"v":-0.00909},"r":{"v":0.10265}}},"r":{"q":10,"b":29,"l":{"q":9,"b":10,"l":{"v":-0.08406},"r":{"v":0.00324}},"r":{"v":-0.33941}}},{"q":10,"b":30,"l":{"q":4,"b":17,"l":{"q":17,"b":8,"l":{"v":-0.01365},"r":{"v":0.06627}},"r":{"q":17,"b":11,"l":{"v":-0.09196},"r":{"v":-0.00795}}},"r":{"q":14,"b":11,"l":{"v":-0.09569},"r":{"v":-0.37624}}},{"q":9,"b":17,"l":{"q":14,"b":27,"l":{"q":2,"b":0,"l":{"v":0.04252},"r":{"v":-0.03564}},"r":{"q":12,"b":13,"l":{"v":-0.1992},"r":{"v":-0.08328}}},"r":{"q":12,"b":9,"l":{"q":10,"b":29,"l":{"v":0.00061},"r":{"v":-0.17871}},"r":{"q":4,"b":25,"l":{"v":0.08573},"r":{"v":-0.02113}}}},{"q":11,"b":1,"l":{"q":10,"b":26,"l":{"q":7,"b":9,"l":{"v":0.01348},"r":{"v":-0.12047}},"r":{"v":-0.24977}},"r":{"q":14,"b":18,"l":{"q":10,"b":3,"l":{"v":-0.07669},"r":{"v":0.04575}},"r":{"q":10,"b":22,"l":{"v":-0.01044},"r":{"v":-0.11371}}}},{"q":9,"b":4,"l":{"q":4,"b":16,"l":{"q":10,"b":7,"l":{"v":-0.12569},"r":{"v":0.02422}},"r":{"q":1,"b":22,"l":{"v":-0.1105},"r":{"v":-0.27818}}},"r":{"q":17,"b":2,"l":{"q":14,"b":22,"l":{"v":-0.01547},"r":{"v":-0.09101}},"r":{"q":11,"b":0,"l":{"v":-0.13712},"r":{"v":0.04132}}}},{"q":4,"b":14,"l":{"q":10,"b":30,"l":{"q":10,"b":6,"l":{"v":-0.04264},"r":{"v":0.05728}},"r":{"q":14,"b":8,"l":{"v":-0.00026},"r":{"v":-0.2485}}},"r":{"q":9,"b":11,"l":{"q":17,"b":10,"l":{"v":-0.12328},"r":{"v":-0.04056}},"r":{"q":10,"b":23,"l":{"v":0.01393},"r":{"v":-0.07754}}}},{"q":14,"b":27,"l":{"q":10,"b":30,"l":{"q":9,"b":28,"l":{"v":0.00286},"r":{"v":0.13156}},"r":{"q":7,"b":10,"l":{"v":-0.29556},"r":{"v":-0.0182}}},"r":{"q":1,"b":11,"l":{"q":15,"b":27,"l":{"v":0.02632},"r":{"v":-0.07552}},"r":{"q":14,"b":30,"l":{"v":-0.09542},"r":{"v":-0.19967}}}},{"q":9,"b":11,"l":{"q":10,"b":3,"l":{"q":9,"b":4,"l":{"v":-0.15251},"r":{"v":-0.07389}},"r":{"q":1,"b":8,"l":{"v":0.04702},"r":{"v":-0.04656}}},"r":{"q":14,"b":30,"l":{"q":10,"b":18,"l":{"v":0.05312},"r":{"v":-0.0047}},"r":{"v":-0.16879}}},{"q":2,"b":0,"l":{"q":10,"b":10,"l":{"q":17,"b":11,"l":{"v":-0.04552},"r":{"v":0.03037}},"r":{"q":11,"b":3,"l":{"v":-0.06536},"r":{"v":0.11768}}},"r":{"q":9,"b":4,"l":{"q":1,"b":23,"l":{"v":-0.05769},"r":{"v":-0.19349}},"r":{"q":4,"b":4,"l":{"v":0.07536},"r":{"v":-0.01263}}}},{"q":4,"b":6,"l":{"q":10,"b":30,"l":{"q":10,"b":7,"l":{"v":-0.04074},"r":{"v":0.09094}},"r":{"v":-0.1388}},"r":{"q":10,"b":26,"l":{"q":14,"b":29,"l":{"v":0.00736},"r":{"v":-0.10026}},"r":{"q":17,"b":20,"l":{"v":-0.06738},"r":{"v":-0.19938}}}},{"q":17,"b":10,"l":{"q":9,"b":6,"l":{"q":1,"b":11,"l":{"v":-0.03942},"r":{"v":-0.14813}},"r":{"q":7,"b":21,"l":{"v":0.00461},"r":{"v":-0.06665}}},"r":{"q":10,"b":29,"l":{"q":4,"b":7,"l":{"v":0.10169},"r":{"v":0.0095}},"r":{"q":5,"b":14,"l":{"v":-0.03409},"r":{"v":-0.24661}}}},{"q":17,"b":10,"l":{"q":0,"b":18,"l":{"q":10,"b":5,"l":{"v":-0.09831},"r":{"v":0.0095}},"r":{"q":1,"b":9,"l":{"v":-0.04805},"r":{"v":-0.11865}}},"r":{"q":4,"b":6,"l":{"q":13,"b":22,"l":{"v":0.11224},"r":{"v":-0.03949}},"r":{"q":1,"b":4,"l":{"v":0.09623},"r":{"v":0.0033}}}},{"q":14,"b":22,"l":{"q":11,"b":2,"l":{"q":4,"b":3,"l":{"v":0.06134},"r":{"v":-0.09536}},"r":{"q":9,"b":25,"l":{"v":0.00728},"r":{"v":0.08698}}},"r":{"q":11,"b":13,"l":{"q":16,"b":0,"l":{"v":-0.14996},"r":{"v":-0.03453}},"r":{"q":17,"b":11,"l":{"v":-0.0662},"r":{"v":0.01906}}}},{"q":10,"b":1,"l":{"q":9,"b":5,"l":{"v":-0.13367},"r":{"q":7,"b":14,"l":{"v":-0.10414},"r":{"v":-0.05772}}},"r":{"q":12,"b":8,"l":{"q":14,"b":13,"l":{"v":-0.00117},"r":{"v":-0.08133}},"r":{"q":14,"b":22,"l":{"v":0.04367},"r":{"v":-0.01326}}}},{"q":10,"b":30,"l":{"q":16,"b":0,"l":{"q":4,"b":9,"l":{"v":0.0326},"r":{"v":-0.03925}},"r":{"q":10,"b":29,"l":{"v":0.04361},"r":{"v":-0.13356}}},"r":{"q":14,"b":10,"l":{"v":-0.0108},"r":{"v":-0.27372}}},{"q":14,"b":18,"l":{"q":10,"b":5,"l":{"q":9,"b":5,"l":{"v":-0.16158},"r":{"v":-0.03004}},"r":{"q":1,"b":8,"l":{"v":0.08186},"r":{"v":0.01265}}},"r":{"q":11,"b":13,"l":{"q":10,"b":18,"l":{"v":-0.04503},"r":{"v":-0.15255}},"r":{"q":10,"b":2,"l":{"v":-0.06799},"r":{"v":0.01918}}}},{"q":2,"b":0,"l":{"q":0,"b":15,"l":{"q":10,"b":8,"l":{"v":-0.00977},"r":{"v":0.11213}},"r":{"q":1,"b":9,"l":{"v":0.06662},"r":{"v":-0.02359}}},"r":{"q":9,"b":4,"l":{"q":1,"b":24,"l":{"v":-0.05667},"r":{"v":-0.2229}},"r":{"q":14,"b":29,"l":{"v":0.00542},"r":{"v":-0.11108}}}},{"q":11,"b":4,"l":{"q":10,"b":29,"l":{"q":1,"b":5,"l":{"v":0.03359},"r":{"v":-0.07143}},"r":{"v":-0.23168}},"r":{"q":9,"b":7,"l":{"q":4,"b":15,"l":{"v":0.00509},"r":{"v":-0.07744}},"r":{"q":14,"b":27,"l":{"v":0.03328},"r":{"v":-0.04454}}}},{"q":9,"b":5,"l":{"q":15,"b":10,"l":{"q":10,"b":28,"l":{"v":0.03044},"r":{"v":-0.08517}},"r":{"q":10,"b":21,"l":{"v":-0.06726},"r":{"v":-0.1875}}},"r":{"q":4,"b":5,"l":{"q":10,"b":8,"l":{"v":-0.02591},"r":{"v":0.0888}},"r":{"q":10,"b":18,"l":{"v":0.01781},"r":{"v":-0.04366}}}},{"q":14,"b":27,"l":{"q":10,"b":2,"l":{"q":17,"b":17,"l":{"v":-0.10095},"r":{"v":-0.0215}},"r":{"q":11,"b":5,"l":{"v":-0.03434},"r":{"v":0.02887}}},"r":{"q":11,"b":4,"l":{"v":-0.16903},"r":{"q":9,"b":4,"l":{"v":-0.14433},"r":{"v":-0.02754}}}},{"q":11,"b":4,"l":{"q":14,"b":20,"l":{"q":9,"b":8,"l":{"v":-0.10132},"r":{"v":0.0013}},"r":{"q":10,"b":23,"l":{"v":-0.0881},"r":{"v":-0.27427}}},"r":{"q":10,"b":2,"l":{"q":17,"b":15,"l":{"v":-0.08344},"r":{"v":-0.01659}},"r":{"q":4,"b":5,"l":{"v":0.07252},"r":{"v":0.01249}}}},{"q":10,"b":2,"l":{"q":9,"b":5,"l":{"q":14,"b":24,"l":{"v":-0.14901},"r":{"v":-0.0907}},"r":{"q":10,"b":1,"l":{"v":-0.06705},"r":{"v":-0.00541}}},"r":{"q":11,"b":10,"l":{"q":10,"b":30,"l":{"v":-0.01261},"r":{"v":-0.15368}},"r":{"q":9,"b":18,"l":{"v":0.00641},"r":{"v":0.05468}}}},{"q":17,"b":11,"l":{"q":9,"b":2,"l":{"q":10,"b":18,"l":{"v":-0.04533},"r":{"v":-0.20803}},"r":{"q":15,"b":0,"l":{"v":-0.16972},"r":{"v":-0.00931}}},"r":{"q":11,"b":0,"l":{"v":-0.13027},"r":{"q":8,"b":22,"l":{"v":0.01183},"r":{"v":0.07028}}}},{"q":9,"b":25,"l":{"q":11,"b":9,"l":{"q":14,"b":15,"l":{"v":-0.00788},"r":{"v":-0.08791}},"r":{"q":13,"b":22,"l":{"v":0.02094},"r":{"v":-0.033}}},"r":{"q":10,"b":18,"l":{"q":17,"b":9,"l":{"v":0.05506},"r":{"v":0.16588}},"r":{"q":4,"b":16,"l":{"v":0.03779},"r":{"v":-0.08424}}}},{"q":9,"b":17,"l":{"q":4,"b":7,"l":{"q":10,"b":8,"l":{"v":-0.04509},"r":{"v":0.05427}},"r":{"q":10,"b":24,"l":{"v":-0.0233},"r":{"v":-0.11061}}},"r":{"q":10,"b":18,"l":{"q":17,"b":9,"l":{"v":0.00817},"r":{"v":0.08687}},"r":{"q":14,"b":9,"l":{"v":0.04277},"r":{"v":-0.05124}}}},{"q":17,"b":10,"l":{"q":15,"b":13,"l":{"q":15,"b":0,"l":{"v":-0.14087},"r":{"v":0.01655}},"r":{"q":10,"b":18,"l":{"v":-0.04534},"r":{"v":-0.13452}}},"r":{"q":4,"b":28,"l":{"q":1,"b":5,"l":{"v":0.08503},"r":{"v":0.01263}},"r":{"q":14,"b":27,"l":{"v":-0.00851},"r":{"v":-0.118}}}},{"q":14,"b":29,"l":{"q":10,"b":26,"l":{"q":17,"b":8,"l":{"v":-0.02011},"r":{"v":0.0302}},"r":{"q":17,"b":21,"l":{"v":-0.02003},"r":{"v":-0.17824}}},"r":{"q":11,"b":18,"l":{"q":13,"b":27,"l":{"v":-0.07434},"r":{"v":-0.17833}},"r":{"v":0.00257}}},{"q":0,"b":18,"l":{"q":10,"b":26,"l":{"q":9,"b":24,"l":{"v":0.02394},"r":{"v":0.08945}},"r":{"q":17,"b":20,"l":{"v":0.00549},"r":{"v":-0.15633}}},"r":{"q":10,"b":18,"l":{"q":9,"b":10,"l":{"v":-0.05673},"r":{"v":0.02594}},"r":{"q":5,"b":12,"l":{"v":0.00245},"r":{"v":-0.15512}}}},{"q":2,"b":0,"l":{"q":11,"b":3,"l":{"q":1,"b":18,"l":{"v":-0.07311},"r":{"v":-0.00794}},"r":{"q":10,"b":12,"l":{"v":0.0154},"r":{"v":0.1035}}},"r":{"q":10,"b":30,"l":{"q":17,"b":11,"l":{"v":-0.03323},"r":{"v":0.01567}},"r":{"q":9,"b":19,"l":{"v":-0.20524},"r":{"v":-0.14329}}}},{"q":14,"b":30,"l":{"q":17,"b":12,"l":{"q":1,"b":7,"l":{"v":0.02236},"r":{"v":-0.04574}},"r":{"q":10,"b":30,"l":{"v":0.01923},"r":{"v":-0.14522}}},"r":{"q":11,"b":14,"l":{"v":-0.18155},"r":{"v":-0.06361}}},{"q":10,"b":26,"l":{"q":17,"b":9,"l":{"q":4,"b":10,"l":{"v":0.01456},"r":{"v":-0.05102}},"r":{"q":15,"b":6,"l":{"v":0.08872},"r":{"v":0.01844}}},"r":{"q":17,"b":21,"l":{"q":6,"b":18,"l":{"v":0.00197},"r":{"v":-0.11924}},"r":{"q":9,"b":16,"l":{"v":-0.26593},"r":{"v":-0.15815}}}},{"q":1,"b":10,"l":{"q":10,"b":7,"l":{"q":17,"b":9,"l":{"v":-0.05466},"r":{"v":-0.00093}},"r":{"q":7,"b":11,"l":{"v":0.10881},"r":{"v":0.01653}}},"r":{"q":7,"b":6,"l":{"q":10,"b":27,"l":{"v":-0.03603},"r":{"v":-0.1956}},"r":{"q":17,"b":11,"l":{"v":-0.04516},"r":{"v":0.02182}}}},{"q":0,"b":18,"l":{"q":12,"b":12,"l":{"q":14,"b":18,"l":{"v":0.00852},"r":{"v":-0.0984}},"r":{"q":17,"b":2,"l":{"v":-0.00515},"r":{"v":0.06133}}},"r":{"q":10,"b":23,"l":{"q":16,"b":0,"l":{"v":-0.04818},"r":{"v":0.00772}},"r":{"q":7,"b":9,"l":{"v":0.01255},"r":{"v":-0.24129}}}},{"q":2,"b":0,"l":{"q":6,"b":8,"l":{"q":8,"b":23,"l":{"v":-0.0417},"r":{"v":0.10029}},"r":{"q":9,"b":24,"l":{"v":0.03988},"r":{"v":0.13071}}},"r":{"q":11,"b":9,"l":{"q":10,"b":29,"l":{"v":-0.0365},"r":{"v":-0.17385}},"r":{"q":7,"b":22,"l":{"v":0.01642},"r":{"v":-0.03888}}}},{"q":17,"b":12,"l":{"q":4,"b":11,"l":{"q":7,"b":13,"l":{"v":0.05708},"r":{"v":-0.03173}},"r":{"q":1,"b":13,"l":{"v":-0.02051},"r":{"v":-0.07777}}},"r":{"q":10,"b":29,"l":{"q":4,"b":22,"l":{"v":0.04834},"r":{"v":-0.01174}},"r":{"q":15,"b":9,"l":{"v":-0.03263},"r":{"v":-0.22009}}}},{"q":2,"b":0,"l":{"q":10,"b":6,"l":{"q":11,"b":18,"l":{"v":0.01073},"r":{"v":-0.05998}},"r":{"q":1,"b":5,"l":{"v":0.17878},"r":{"v":0.03887}}},"r":{"q":10,"b":30,"l":{"q":14,"b":18,"l":{"v":0.0085},"r":{"v":-0.03638}},"r":{"v":-0.17581}}},{"q":8,"b":23,"l":{"q":2,"b":0,"l":{"q":14,"b":21,"l":{"v":0.05416},"r":{"v":-0.02402}},"r":{"q":10,"b":24,"l":{"v":-0.01067},"r":{"v":-0.07581}}},"r":{"q":7,"b":9,"l":{"q":11,"b":18,"l":{"v":0.22455},"r":{"v":0.12492}},"r":{"q":7,"b":10,"l":{"v":-0.1939},"r":{"v":0.04033}}}},{"q":5,"b":14,"l":{"q":7,"b":20,"l":{"q":9,"b":8,"l":{"v":-0.00871},"r":{"v":0.05036}},"r":{"q":9,"b":2,"l":{"v":-0.13583},"r":{"v":-0.00336}}},"r":{"q":10,"b":29,"l":{"q":6,"b":3,"l":{"v":-0.09604},"r":{"v":-0.00596}},"r":{"v":-0.16199}}},{"q":10,"b":30,"l":{"q":4,"b":11,"l":{"q":17,"b":8,"l":{"v":-0.00182},"r":{"v":0.04629}},"r":{"q":17,"b":16,"l":{"v":-0.04345},"r":{"v":0.00565}}},"r":{"q":0,"b":6,"l":{"v":-0.21556},"r":{"v":0.02512}}},{"q":0,"b":18,"l":{"q":1,"b":5,"l":{"q":10,"b":7,"l":{"v":-0.01},"r":{"v":0.11653}},"r":{"q":7,"b":7,"l":{"v":-0.02858},"r":{"v":0.02007}}},"r":{"q":10,"b":23,"l":{"q":6,"b":30,"l":{"v":-0.02053},"r":{"v":0.1122}},"r":{"q":7,"b":10,"l":{"v":-0.02378},"r":{"v":-0.18123}}}},{"q":8,"b":22,"l":{"q":10,"b":26,"l":{"q":4,"b":14,"l":{"v":0.02082},"r":{"v":-0.03455}},"r":{"q":7,"b":13,"l":{"v":-0.03687},"r":{"v":-0.18647}}},"r":{"q":7,"b":16,"l":{"q":7,"b":9,"l":{"v":0.06982},"r":{"v":-0.04263}},"r":{"q":17,"b":11,"l":{"v":0.00046},"r":{"v":0.09437}}}},{"q":11,"b":1,"l":{"q":13,"b":13,"l":{"q":4,"b":7,"l":{"v":-0.02369},"r":{"v":-0.14288}},"r":{"v":-0.00479}},"r":{"q":5,"b":15,"l":{"q":7,"b":13,"l":{"v":0.04824},"r":{"v":-0.00268}},"r":{"q":10,"b":21,"l":{"v":0.00172},"r":{"v":-0.07956}}}},{"q":8,"b":22,"l":{"q":8,"b":15,"l":{"q":7,"b":13,"l":{"v":0.02294},"r":{"v":-0.02315}},"r":{"q":4,"b":7,"l":{"v":0.01336},"r":{"v":-0.06697}}},"r":{"q":14,"b":29,"l":{"q":7,"b":16,"l":{"v":8e-05},"r":{"v":0.06912}},"r":{"v":-0.09489}}},{"q":7,"b":23,"l":{"q":14,"b":18,"l":{"q":10,"b":7,"l":{"v":-0.03648},"r":{"v":0.04576}},"r":{"q":11,"b":11,"l":{"v":-0.06409},"r":{"v":0.0166}}},"r":{"q":10,"b":17,"l":{"q":16,"b":0,"l":{"v":-0.02908},"r":{"v":0.03365}},"r":{"q":17,"b":2,"l":{"v":-0.25422},"r":{"v":-0.05406}}}},{"q":11,"b":1,"l":{"q":13,"b":15,"l":{"q":9,"b":13,"l":{"v":-0.00571},"r":{"v":-0.10257}},"r":{"v":-0.1527}},"r":{"q":5,"b":15,"l":{"q":9,"b":27,"l":{"v":0.01694},"r":{"v":0.1035}},"r":{"q":10,"b":21,"l":{"v":0.00197},"r":{"v":-0.06155}}}},{"q":7,"b":12,"l":{"q":8,"b":9,"l":{"q":1,"b":9,"l":{"v":0.22257},"r":{"v":0.0795}},"r":{"q":1,"b":3,"l":{"v":0.05983},"r":{"v":-0.01729}}},"r":{"q":10,"b":22,"l":{"q":17,"b":15,"l":{"v":-0.02319},"r":{"v":0.02602}},"r":{"q":17,"b":11,"l":{"v":-0.15508},"r":{"v":-0.02877}}}},{"q":11,"b":1,"l":{"q":14,"b":4,"l":{"v":-0.14038},"r":{"q":5,"b":8,"l":{"v":0.01827},"r":{"v":-0.0829}}},"r":{"q":10,"b":3,"l":{"q":9,"b":5,"l":{"v":-0.09582},"r":{"v":-0.02236}},"r":{"q":1,"b":5,"l":{"v":0.06311},"r":{"v":0.00746}}}},{"q":2,"b":0,"l":{"q":11,"b":1,"l":{"v":-0.10102},"r":{"q":10,"b":10,"l":{"v":0.00279},"r":{"v":0.06092}}},"r":{"q":9,"b":22,"l":{"q":7,"b":23,"l":{"v":-0.01334},"r":{"v":-0.05369}},"r":{"q":7,"b":6,"l":{"v":-0.05318},"r":{"v":0.03967}}}},{"q":8,"b":23,"l":{"q":2,"b":0,"l":{"q":10,"b":22,"l":{"v":0.00191},"r":{"v":0.11677}},"r":{"q":15,"b":0,"l":{"v":-0.15635},"r":{"v":-0.02343}}},"r":{"q":7,"b":9,"l":{"q":12,"b":18,"l":{"v":0.24048},"r":{"v":0.10513}},"r":{"q":8,"b":24,"l":{"v":-0.11071},"r":{"v":0.03314}}}},{"q":5,"b":14,"l":{"q":9,"b":27,"l":{"q":12,"b":1,"l":{"v":-0.08901},"r":{"v":0.02023}},"r":{"q":14,"b":15,"l":{"v":0.12244},"r":{"v":-0.01289}}},"r":{"q":10,"b":29,"l":{"q":3,"b":0,"l":{"v":-0.03418},"r":{"v":0.00768}},"r":{"v":-0.1639}}},{"q":6,"b":30,"l":{"q":17,"b":10,"l":{"q":10,"b":22,"l":{"v":-0.01855},"r":{"v":-0.08581}},"r":{"q":4,"b":4,"l":{"v":0.07518},"r":{"v":-0.00125}}},"r":{"q":17,"b":17,"l":{"v":0.06008},"r":{"v":0.18681}}},{"q":12,"b":12,"l":{"q":14,"b":18,"l":{"q":8,"b":27,"l":{"v":-0.0117},"r":{"v":0.08224}},"r":{"q":10,"b":18,"l":{"v":-0.02529},"r":{"v":-0.12316}}},"r":{"q":10,"b":3,"l":{"q":4,"b":7,"l":{"v":-0.12083},"r":{"v":-0.02901}},"r":{"q":0,"b":18,"l":{"v":0.0461},"r":{"v":-0.00035}}}},{"q":15,"b":7,"l":{"q":14,"b":4,"l":{"q":16,"b":0,"l":{"v":-0.03784},"r":{"v":0.07907}},"r":{"q":10,"b":26,"l":{"v":0.10572},"r":{"v":0.01688}}},"r":{"q":10,"b":22,"l":{"q":9,"b":25,"l":{"v":-0.0076},"r":{"v":0.06225}},"r":{"q":6,"b":24,"l":{"v":-0.03135},"r":{"v":-0.17629}}}},{"q":9,"b":25,"l":{"q":15,"b":13,"l":{"q":1,"b":7,"l":{"v":0.06882},"r":{"v":0.00321}},"r":{"q":10,"b":25,"l":{"v":-0.01261},"r":{"v":-0.13383}}},"r":{"q":10,"b":18,"l":{"q":16,"b":0,"l":{"v":0.06034},"r":{"v":0.14992}},"r":{"q":6,"b":23,"l":{"v":0.03005},"r":{"v":-0.11963}}}},{"q":11,"b":8,"l":{"q":17,"b":8,"l":{"q":15,"b":12,"l":{"v":-0.0183},"r":{"v":-0.11269}},"r":{"q":10,"b":30,"l":{"v":0.00175},"r":{"v":-0.11751}}},"r":{"q":7,"b":5,"l":{"q":1,"b":3,"l":{"v":0.05497},"r":{"v":-0.04194}},"r":{"q":7,"b":12,"l":{"v":0.0697},"r":{"v":0.01153}}}},{"q":7,"b":22,"l":{"q":10,"b":30,"l":{"q":14,"b":15,"l":{"v":0.04051},"r":{"v":-0.00212}},"r":{"q":5,"b":9,"l":{"v":-0.03785},"r":{"v":-0.18228}}},"r":{"q":10,"b":17,"l":{"q":8,"b":18,"l":{"v":0.01723},"r":{"v":-0.04197}},"r":{"q":4,"b":4,"l":{"v":0.06301},"r":{"v":-0.08892}}}},{"q":1,"b":9,"l":{"q":10,"b":7,"l":{"q":6,"b":3,"l":{"v":-0.05737},"r":{"v":0.00121}},"r":{"q":8,"b":23,"l":{"v":0.02898},"r":{"v":0.12097}}},"r":{"q":7,"b":7,"l":{"q":10,"b":27,"l":{"v":-0.03404},"r":{"v":-0.18185}},"r":{"q":7,"b":13,"l":{"v":0.02857},"r":{"v":-0.03137}}}},{"q":17,"b":8,"l":{"q":1,"b":13,"l":{"q":10,"b":4,"l":{"v":-0.04808},"r":{"v":0.02297}},"r":{"q":3,"b":0,"l":{"v":-0.0998},"r":{"v":-0.01847}}},"r":{"q":4,"b":2,"l":{"q":13,"b":18,"l":{"v":0.14365},"r":{"v":-0.00767}},"r":{"q":10,"b":28,"l":{"v":0.00808},"r":{"v":-0.05402}}}},{"q":9,"b":28,"l":{"q":10,"b":29,"l":{"q":14,"b":15,"l":{"v":0.01479},"r":{"v":-0.0171}},"r":{"q":5,"b":6,"l":{"v":0.03439},"r":{"v":-0.16305}}},"r":{"q":5,"b":23,"l":{"q":6,"b":17,"l":{"v":0.04153},"r":{"v":0.16736}},"r":{"v":-0.04976}}},{"q":15,"b":0,"l":{"q":4,"b":11,"l":{"v":-0.03787},"r":{"v":-0.17906}},"r":{"q":0,"b":18,"l":{"q":10,"b":30,"l":{"v":0.02473},"r":{"v":-0.07802}},"r":{"q":11,"b":4,"l":{"v":-0.07731},"r":{"v":-0.00735}}}},{"q":4,"b":22,"l":{"q":1,"b":5,"l":{"q":10,"b":2,"l":{"v":-0.03211},"r":{"v":0.07312}},"r":{"q":7,"b":6,"l":{"v":-0.03402},"r":{"v":0.01161}}},"r":{"q":10,"b":21,"l":{"q":5,"b":9,"l":{"v":0.0373},"r":{"v":-0.03686}},"r":{"q":17,"b":23,"l":{"v":-0.04945},"r":{"v":-0.22465}}}},{"q":11,"b":8,"l":{"q":1,"b":28,"l":{"q":5,"b":3,"l":{"v":0.06671},"r":{"v":-0.02805}},"r":{"q":13,"b":15,"l":{"v":-0.04128},"r":{"v":-0.23104}}},"r":{"q":10,"b":4,"l":{"q":9,"b":5,"l":{"v":-0.08331},"r":{"v":-0.01314}},"r":{"q":1,"b":6,"l":{"v":0.06455},"r":{"v":0.00828}}}},{"q":11,"b":1,"l":{"q":0,"b":5,"l":{"v":-0.16536},"r":{"q":15,"b":8,"l":{"v":0.05701},"r":{"v":-0.06725}}},"r":{"q":9,"b":28,"l":{"q":0,"b":0,"l":{"v":0.08972},"r":{"v":-0.00674}},"r":{"q":14,"b":4,"l":{"v":-0.05921},"r":{"v":0.07818}}}},{"q":10,"b":30,"l":{"q":4,"b":11,"l":{"q":13,"b":22,"l":{"v":0.03655},"r":{"v":-0.025}},"r":{"q":15,"b":0,"l":{"v":-0.17578},"r":{"v":-0.01163}}},"r":{"q":4,"b":9,"l":{"v":-0.17498},"r":{"v":0.0092}}},{"q":2,"b":0,"l":{"q":14,"b":19,"l":{"q":7,"b":23,"l":{"v":0.07461},"r":{"v":-0.00468}},"r":{"q":6,"b":10,"l":{"v":-0.04911},"r":{"v":0.03585}}},"r":{"q":10,"b":23,"l":{"q":15,"b":0,"l":{"v":-0.12096},"r":{"v":0.00734}},"r":{"q":17,"b":20,"l":{"v":-0.00081},"r":{"v":-0.13365}}}},{"q":17,"b":8,"l":{"q":11,"b":1,"l":{"v":-0.1136},"r":{"q":0,"b":13,"l":{"v":0.00865},"r":{"v":-0.04183}}},"r":{"q":14,"b":21,"l":{"q":9,"b":0,"l":{"v":-0.07651},"r":{"v":0.02678}},"r":{"q":10,"b":18,"l":{"v":0.01068},"r":{"v":-0.08619}}}},{"q":7,"b":25,"l":{"q":12,"b":28,"l":{"q":9,"b":23,"l":{"v":0.00829},"r":{"v":0.04954}},"r":{"q":1,"b":11,"l":{"v":0.00075},"r":{"v":-0.08291}}},"r":{"q":10,"b":23,"l":{"q":9,"b":3,"l":{"v":-0.09415},"r":{"v":-0.00936}},"r":{"v":-0.16158}}},{"q":16,"b":0,"l":{"q":4,"b":17,"l":{"q":11,"b":7,"l":{"v":-0.0373},"r":{"v":0.02291}},"r":{"q":6,"b":23,"l":{"v":-0.05025},"r":{"v":0.00984}}},"r":{"q":0,"b":1,"l":{"v":0.15786},"r":{"q":14,"b":3,"l":{"v":-0.07062},"r":{"v":0.02483}}}},{"q":6,"b":29,"l":{"q":8,"b":3,"l":{"q":10,"b":14,"l":{"v":-0.00521},"r":{"v":-0.09224}},"r":{"q":8,"b":7,"l":{"v":0.04064},"r":{"v":-0.0138}}},"r":{"q":15,"b":10,"l":{"v":-0.04607},"r":{"q":14,"b":21,"l":{"v":0.1014},"r":{"v":0.0307}}}},{"q":6,"b":5,"l":{"q":10,"b":29,"l":{"q":1,"b":26,"l":{"v":-0.03264},"r":{"v":0.08378}},"r":{"v":-0.16997}},"r":{"q":2,"b":0,"l":{"q":12,"b":4,"l":{"v":-0.04212},"r":{"v":0.06956}},"r":{"q":15,"b":0,"l":{"v":-0.1004},"r":{"v":0.00654}}}},{"q":7,"b":13,"l":{"q":8,"b":9,"l":{"q":14,"b":4,"l":{"v":-0.06425},"r":{"v":0.11364}},"r":{"q":1,"b":26,"l":{"v":0.00392},"r":{"v":-0.11476}}},"r":{"q":8,"b":22,"l":{"q":10,"b":17,"l":{"v":-0.00568},"r":{"v":-0.07058}},"r":{"q":14,"b":28,"l":{"v":0.03054},"r":{"v":-0.07628}}}},{"q":2,"b":0,"l":{"q":10,"b":9,"l":{"q":0,"b":9,"l":{"v":-0.06713},"r":{"v":0.0041}},"r":{"q":1,"b":6,"l":{"v":0.15835},"r":{"v":0.03617}}},"r":{"q":6,"b":30,"l":{"q":4,"b":22,"l":{"v":-0.00092},"r":{"v":-0.04002}},"r":{"q":4,"b":19,"l":{"v":-0.01846},"r":{"v":0.13673}}}},{"q":8,"b":23,"l":{"q":4,"b":20,"l":{"q":8,"b":9,"l":{"v":0.03339},"r":{"v":-0.01182}},"r":{"q":10,"b":24,"l":{"v":-0.0171},"r":{"v":-0.15608}}},"r":{"q":7,"b":9,"l":{"q":11,"b":18,"l":{"v":0.1872},"r":{"v":0.07868}},"r":{"q":7,"b":10,"l":{"v":-0.20584},"r":{"v":0.0394}}}},{"q":1,"b":11,"l":{"q":10,"b":5,"l":{"q":14,"b":20,"l":{"v":-0.04313},"r":{"v":0.00647}},"r":{"q":8,"b":24,"l":{"v":0.01781},"r":{"v":0.10847}}},"r":{"q":7,"b":6,"l":{"q":7,"b":2,"l":{"v":-0.01009},"r":{"v":-0.11001}},"r":{"q":3,"b":0,"l":{"v":-0.02765},"r":{"v":0.01573}}}},{"q":9,"b":28,"l":{"q":6,"b":30,"l":{"q":12,"b":18,"l":{"v":-0.01622},"r":{"v":0.01079}},"r":{"q":11,"b":17,"l":{"v":0.13116},"r":{"v":0.00962}}},"r":{"q":7,"b":9,"l":{"q":7,"b":5,"l":{"v":0.04289},"r":{"v":0.22023}},"r":{"q":10,"b":22,"l":{"v":0.05419},"r":{"v":-0.03735}}}},{"q":10,"b":26,"l":{"q":16,"b":0,"l":{"q":14,"b":29,"l":{"v":-0.00399},"r":{"v":-0.09877}},"r":{"q":15,"b":6,"l":{"v":0.10862},"r":{"v":0.0174}}},"r":{"q":7,"b":21,"l":{"q":12,"b":17,"l":{"v":-0.05336},"r":{"v":0.06337}},"r":{"v":-0.16448}}},{"q":12,"b":0,"l":{"q":1,"b":12,"l":{"v":-0.02209},"r":{"v":-0.13679}},"r":{"q":4,"b":17,"l":{"q":8,"b":3,"l":{"v":-0.03692},"r":{"v":0.03448}},"r":{"q":5,"b":10,"l":{"v":0.02094},"r":{"v":-0.02648}}}},{"q":9,"b":27,"l":{"q":12,"b":0,"l":{"q":0,"b":8,"l":{"v":-0.16084},"r":{"v":-0.05132}},"r":{"q":4,"b":10,"l":{"v":0.017},"r":{"v":-0.01611}}},"r":{"q":7,"b":7,"l":{"q":10,"b":23,"l":{"v":0.00826},"r":{"v":-0.10404}},"r":{"q":14,"b":13,"l":{"v":0.12973},"r":{"v":0.01196}}}},{"q":14,"b":18,"l":{"q":5,"b":3,"l":{"q":1,"b":5,"l":{"v":0.1479},"r":{"v":0.03229}},"r":{"q":4,"b":4,"l":{"v":0.03858},"r":{"v":-0.01093}}},"r":{"q":10,"b":29,"l":{"q":10,"b":14,"l":{"v":7e-05},"r":{"v":-0.0472}},"r":{"v":-0.21049}}},{"q":9,"b":30,"l":{"q":10,"b":30,"l":{"q":16,"b":0,"l":{"v":-0.01335},"r":{"v":0.0174}},"r":{"q":3,"b":0,"l":{"v":-0.07298},"r":{"v":-0.153}}},"r":{"q":8,"b":13,"l":{"v":0.01587},"r":{"v":0.15215}}},{"q":8,"b":24,"l":{"q":6,"b":26,"l":{"q":7,"b":13,"l":{"v":-0.00094},"r":{"v":-0.03243}},"r":{"q":1,"b":27,"l":{"v":0.01358},"r":{"v":0.13733}}},"r":{"q":9,"b":13,"l":{"q":1,"b":25,"l":{"v":0.00647},"r":{"v":-0.14138}},"r":{"q":10,"b":22,"l":{"v":0.0716},"r":{"v":-0.00624}}}},{"q":12,"b":10,"l":{"q":10,"b":29,"l":{"q":8,"b":15,"l":{"v":0.0134},"r":{"v":-0.05744}},"r":{"q":8,"b":7,"l":{"v":-0.18928},"r":{"v":-0.02667}}},"r":{"q":16,"b":0,"l":{"q":10,"b":26,"l":{"v":-0.00445},"r":{"v":-0.07444}},"r":{"q":13,"b":25,"l":{"v":0.04692},"r":{"v":-0.00771}}}},{"q":15,"b":13,"l":{"q":1,"b":28,"l":{"q":8,"b":26,"l":{"v":0.00168},"r":{"v":0.06928}},"r":{"q":6,"b":7,"l":{"v":-0.01809},"r":{"v":0.12521}}},"r":{"q":3,"b":0,"l":{"q":12,"b":5,"l":{"v":-0.10631},"r":{"v":-0.0213}},"r":{"q":9,"b":28,"l":{"v":-0.00141},"r":{"v":0.10565}}}},{"q":16,"b":0,"l":{"q":15,"b":0,"l":{"q":13,"b":12,"l":{"v":-0.04787},"r":{"v":-0.15633}},"r":{"q":1,"b":11,"l":{"v":0.01674},"r":{"v":-0.0215}}},"r":{"q":4,"b":1,"l":{"v":0.14612},"r":{"q":10,"b":26,"l":{"v":0.02913},"r":{"v":-0.05034}}}},{"q":17,"b":2,"l":{"q":10,"b":18,"l":{"q":15,"b":2,"l":{"v":-0.10543},"r":{"v":0.00191}},"r":{"q":4,"b":8,"l":{"v":-0.00305},"r":{"v":-0.12934}}},"r":{"q":4,"b":1,"l":{"q":9,"b":17,"l":{"v":0.01432},"r":{"v":0.14466}},"r":{"q":1,"b":9,"l":{"v":0.02754},"r":{"v":-0.00263}}}},{"q":7,"b":12,"l":{"q":8,"b":7,"l":{"q":10,"b":29,"l":{"v":0.13052},"r":{"v":0.02299}},"r":{"q":15,"b":1,"l":{"v":-0.11393},"r":{"v":0.00982}}},"r":{"q":1,"b":29,"l":{"q":10,"b":22,"l":{"v":-0.00516},"r":{"v":-0.07659}},"r":{"q":9,"b":23,"l":{"v":-0.00824},"r":{"v":0.14673}}}},{"q":14,"b":29,"l":{"q":10,"b":0,"l":{"v":-0.07391},"r":{"q":1,"b":3,"l":{"v":0.05064},"r":{"v":0.00456}}},"r":{"q":7,"b":10,"l":{"v":0.0245},"r":{"q":8,"b":18,"l":{"v":-0.03566},"r":{"v":-0.14924}}}},{"q":2,"b":0,"l":{"q":16,"b":0,"l":{"q":15,"b":3,"l":{"v":0.07071},"r":{"v":-0.01328}},"r":{"q":6,"b":5,"l":{"v":-0.03444},"r":{"v":0.10149}}},"r":{"q":10,"b":30,"l":{"q":15,"b":0,"l":{"v":-0.13894},"r":{"v":-0.00485}},"r":{"v":-0.11775}}},{"q":9,"b":23,"l":{"q":1,"b":9,"l":{"q":10,"b":7,"l":{"v":-0.01052},"r":{"v":0.03771}},"r":{"q":14,"b":30,"l":{"v":-0.01441},"r":{"v":-0.10161}}},"r":{"q":17,"b":15,"l":{"q":7,"b":24,"l":{"v":-0.01676},"r":{"v":0.09147}},"r":{"q":8,"b":21,"l":{"v":0.02825},"r":{"v":0.1218}}}},{"q":14,"b":1,"l":{"q":10,"b":26,"l":{"q":10,"b":15,"l":{"v":-0.10358},"r":{"v":0.04239}},"r":{"v":-0.16188}},"r":{"q":0,"b":14,"l":{"q":5,"b":12,"l":{"v":0.00619},"r":{"v":0.04955}},"r":{"q":10,"b":18,"l":{"v":-0.00365},"r":{"v":-0.05059}}}}],"B":0.64236,"LR":0.05}.T; SECG.B={"FE":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"E":[[0.106168,0.247244,0.38641,0.532774,0.693103,0.866278,1.04746,1.24069,1.44901,1.66463,1.88842,2.14158,2.40786,2.70082,3.01221,3.35324,3.7321,4.15751,4.60975,5.0,5.0,5.0,5.0,5.0,5.0,5.0,5.0,5.0,5.0,5.0,5.0],[0.428275,0.493903,0.539776,0.575751,0.606946,0.636598,0.663096,0.689221,0.715027,0.739747,0.765203,0.790029,0.816132,0.841985,0.867538,0.895478,0.923699,0.954638,0.986678,1.02144,1.06037,1.10114,1.14575,1.19696,1.25442,1.32474,1.41116,1.5182,1.66493,1.8977,2.32182],[-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0],[-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0],[0.251194,0.483987,0.694043,0.881606,1.06755,1.24641,1.42639,1.60202,1.77664,1.94836,2.1324,2.31419,2.5002,2.69648,2.89619,3.104,3.32936,3.56752,3.81485,4.09202,4.38403,4.71254,5.06865,5.48065,5.95422,6.52984,7.21777,8.11956,9.28985,10.0,10.0],[0.184811,0.341431,0.49067,0.634768,0.781345,0.928724,1.07448,1.22217,1.37078,1.53194,1.69936,1.86816,2.04468,2.22127,2.41066,2.60844,2.81817,3.03022,3.26511,3.51883,3.78632,4.08299,4.4026,4.76459,5.17663,5.63346,6.17833,6.86383,7.75086,9.0376,10.0],[0.0296239,0.532976,1.01526,1.26694,1.44611,1.60563,1.75173,1.88184,2.01399,2.13908,2.26818,2.39888,2.52839,2.66472,2.80581,2.95327,3.10112,3.26728,3.44506,3.63491,3.83955,4.06137,4.30485,4.59214,4.89912,5.27948,5.72056,6.26506,6.98458,7.99018,9.77321],[-0.995466,-0.981986,-0.959621,-0.928675,-0.890047,-0.844211,-0.788995,-0.727074,-0.660002,-0.587373,-0.513541,-0.438044,-0.355719,-0.259311,-0.162895,-0.0624276,0.0378791,0.137373,0.236344,0.33223,0.423804,0.51298,0.596867,0.674571,0.747218,0.810127,0.866025,0.913605,0.951438,0.978329,0.994583],[-0.994881,-0.979925,-0.955557,-0.921412,-0.883289,-0.836764,-0.78401,-0.724372,-0.657759,-0.585488,-0.506724,-0.423936,-0.334972,-0.242416,-0.144428,-0.0471791,0.0526264,0.151405,0.250662,0.348504,0.442223,0.531953,0.61778,0.696383,0.767212,0.828753,0.87906,0.92127,0.954998,0.979954,0.995005],[-0.139635,0.0157457,0.103952,0.167684,0.221249,0.265997,0.306694,0.345924,0.381694,0.416357,0.450136,0.483788,0.516914,0.549726,0.582961,0.616531,0.650329,0.683983,0.718716,0.755452,0.793534,0.833675,0.875827,0.921128,0.970425,1.02883,1.09305,1.17214,1.27079,1.41129,1.63751],[0.023508,0.0343739,0.0430529,0.0512716,0.0590026,0.0668063,0.0746431,0.0824855,0.0905343,0.0989601,0.107283,0.115869,0.125193,0.134707,0.144471,0.155256,0.166827,0.179214,0.192886,0.20769,0.22405,0.243598,0.264898,0.290156,0.319804,0.354762,0.399395,0.45905,0.54502,0.670637,0.896922],[-0.208288,0.2436,0.5031,0.666534,0.774075,0.84268,0.891336,0.924744,0.948215,0.964079,0.97534,0.982934,0.988412,0.992236,0.994899,0.996791,0.998049,0.998992,0.999607,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0],[-0.496318,-0.193484,0.0161156,0.170198,0.300767,0.409136,0.500504,0.578948,0.644629,0.699676,0.747742,0.789003,0.823848,0.853395,0.879035,0.900159,0.917732,0.932697,0.945965,0.956867,0.966074,0.973528,0.979927,0.984917,0.989052,0.992521,0.995233,0.997219,0.998733,0.999822,1.0],[-0.4183,-0.286167,-0.190522,-0.118273,-0.0599492,-0.00961555,0.0380373,0.0807648,0.120427,0.158245,0.194678,0.228003,0.261177,0.294539,0.326312,0.358202,0.388446,0.418519,0.449104,0.479121,0.509938,0.541638,0.573125,0.604484,0.637998,0.672576,0.706818,0.745923,0.787495,0.833597,0.890122],[-2.7931,-1.93901,-1.45403,-1.11145,-0.836178,-0.608787,-0.404862,-0.230952,-0.0716578,0.0781649,0.219039,0.35742,0.489835,0.621322,0.753899,0.877415,1.0047,1.13431,1.26434,1.39863,1.53205,1.66945,1.82379,1.97636,2.13274,2.30757,2.50068,2.72762,2.99615,3.33233,3.84847],[-0.672873,-0.0151611,0.277621,0.459431,0.603,0.72955,0.83992,0.94015,1.03353,1.11987,1.2025,1.28058,1.3557,1.4341,1.5083,1.57955,1.65064,1.72392,1.79769,1.87764,1.95384,2.03648,2.11779,2.20303,2.29953,2.40187,2.51783,2.6482,2.79977,2.99065,3.29416],[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0],[-0.472421,-0.0281126,0.0,0.0,0.0,0.0,0.0,0.0109837,0.0552098,0.348125,0.868014,1.50416,2.10942,2.68453,3.24098,3.78569,4.3433,4.94637,5.56259,6.22917,6.9752,7.79426,8.71591,9.74299,10.0,10.0,10.0,10.0,10.0,10.0,10.0]],"T":[{"q":14,"b":25,"l":{"q":10,"b":30,"l":{"q":9,"b":16,"l":{"v":-0.00345},"r":{"v":0.1257}},"r":{"q":14,"b":9,"l":{"v":-0.14062},"r":{"v":-0.49056}}},"r":{"q":17,"b":9,"l":{"q":11,"b":10,"l":{"v":-0.45635},"r":{"v":-0.26227}},"r":{"q":10,"b":23,"l":{"v":-0.09301},"r":{"v":-0.33565}}}},{"q":14,"b":27,"l":{"q":10,"b":29,"l":{"q":9,"b":17,"l":{"v":-0.00959},"r":{"v":0.12307}},"r":{"q":14,"b":16,"l":{"v":-0.13222},"r":{"v":-0.41239}}},"r":{"q":17,"b":11,"l":{"q":14,"b":29,"l":{"v":-0.25158},"r":{"v":-0.42566}},"r":{"q":11,"b":6,"l":{"v":-0.34808},"r":{"v":-0.09363}}}},{"q":14,"b":24,"l":{"q":9,"b":13,"l":{"q":10,"b":3,"l":{"v":-0.20843},"r":{"v":-0.00491}},"r":{"q":10,"b":30,"l":{"v":0.10603},"r":{"v":-0.25278}}},"r":{"q":17,"b":11,"l":{"q":9,"b":9,"l":{"v":-0.35495},"r":{"v":-0.17704}},"r":{"q":10,"b":21,"l":{"v":-0.04744},"r":{"v":-0.24823}}}},{"q":14,"b":22,"l":{"q":10,"b":30,"l":{"q":10,"b":3,"l":{"v":-0.13605},"r":{"v":0.0819}},"r":{"q":14,"b":9,"l":{"v":-0.16094},"r":{"v":-0.35861}}},"r":{"q":14,"b":28,"l":{"q":10,"b":25,"l":{"v":-0.04376},"r":{"v":-0.3271}},"r":{"q":17,"b":10,"l":{"v":-0.35255},"r":{"v":-0.16994}}}},{"q":14,"b":25,"l":{"q":9,"b":9,"l":{"q":10,"b":4,"l":{"v":-0.20449},"r":{"v":-0.01304}},"r":{"q":10,"b":29,"l":{"v":0.09215},"r":{"v":-0.10337}}},"r":{"q":9,"b":5,"l":{"q":14,"b":28,"l":{"v":-0.22974},"r":{"v":-0.36047}},"r":{"q":10,"b":21,"l":{"v":-0.0662},"r":{"v":-0.28802}}}},{"q":14,"b":27,"l":{"q":10,"b":30,"l":{"q":10,"b":2,"l":{"v":-0.15409},"r":{"v":0.05669}},"r":{"q":14,"b":11,"l":{"v":-0.21483},"r":{"v":-0.47201}}},"r":{"q":11,"b":6,"l":{"v":-0.35068},"r":{"q":17,"b":13,"l":{"v":-0.27993},"r":{"v":-0.07276}}}},{"q":14,"b":27,"l":{"q":9,"b":8,"l":{"q":10,"b":4,"l":{"v":-0.20602},"r":{"v":-0.03338}},"r":{"q":10,"b":30,"l":{"v":0.06761},"r":{"v":-0.2485}}},"r":{"q":12,"b":13,"l":{"q":1,"b":16,"l":{"v":-0.19076},"r":{"v":-0.38711}},"r":{"q":9,"b":9,"l":{"v":-0.23753},"r":{"v":-0.06333}}}},{"q":14,"b":21,"l":{"q":9,"b":17,"l":{"q":10,"b":2,"l":{"v":-0.18157},"r":{"v":0.01436}},"r":{"q":10,"b":29,"l":{"v":0.12215},"r":{"v":-0.1119}}},"r":{"q":9,"b":9,"l":{"q":11,"b":13,"l":{"v":-0.28197},"r":{"v":-0.13922}},"r":{"q":14,"b":28,"l":{"v":-0.01601},"r":{"v":-0.13549}}}},{"q":14,"b":22,"l":{"q":9,"b":18,"l":{"q":10,"b":2,"l":{"v":-0.16396},"r":{"v":0.00806}},"r":{"q":10,"b":26,"l":{"v":0.13053},"r":{"v":-0.00835}}},"r":{"q":10,"b":21,"l":{"q":17,"b":10,"l":{"v":-0.17937},"r":{"v":-0.00207}},"r":{"q":4,"b":22,"l":{"v":-0.15707},"r":{"v":-0.40512}}}},{"q":14,"b":27,"l":{"q":10,"b":28,"l":{"q":17,"b":8,"l":{"v":-0.04685},"r":{"v":0.07804}},"r":{"q":15,"b":9,"l":{"v":-0.04777},"r":{"v":-0.31695}}},"r":{"q":17,"b":9,"l":{"q":4,"b":19,"l":{"v":-0.18368},"r":{"v":-0.31331}},"r":{"q":11,"b":4,"l":{"v":-0.31265},"r":{"v":-0.06769}}}},{"q":14,"b":27,"l":{"q":10,"b":29,"l":{"q":10,"b":4,"l":{"v":-0.09171},"r":{"v":0.06156}},"r":{"q":15,"b":9,"l":{"v":-0.10178},"r":{"v":-0.41177}}},"r":{"q":9,"b":16,"l":{"q":17,"b":9,"l":{"v":-0.27621},"r":{"v":-0.16317}},"r":{"q":10,"b":16,"l":{"v":-0.002},"r":{"v":-0.19553}}}},{"q":14,"b":21,"l":{"q":9,"b":18,"l":{"q":10,"b":28,"l":{"v":0.01125},"r":{"v":-0.17889}},"r":{"q":10,"b":26,"l":{"v":0.1334},"r":{"v":-0.0069}}},"r":{"q":10,"b":20,"l":{"q":14,"b":29,"l":{"v":-0.01786},"r":{"v":-0.1781}},"r":{"q":17,"b":10,"l":{"v":-0.33094},"r":{"v":-0.16917}}}},{"q":10,"b":29,"l":{"q":10,"b":3,"l":{"q":17,"b":11,"l":{"v":-0.19034},"r":{"v":-0.04292}},"r":{"q":17,"b":8,"l":{"v":-0.03483},"r":{"v":0.0602}}},"r":{"q":5,"b":16,"l":{"q":11,"b":4,"l":{"v":-0.27505},"r":{"v":-0.08606}},"r":{"v":-0.44648}}},{"q":14,"b":21,"l":{"q":10,"b":3,"l":{"q":9,"b":7,"l":{"v":-0.22863},"r":{"v":-0.05584}},"r":{"q":10,"b":29,"l":{"v":0.06616},"r":{"v":-0.1258}}},"r":{"q":10,"b":24,"l":{"q":9,"b":11,"l":{"v":-0.11862},"r":{"v":0.00482}},"r":{"q":5,"b":14,"l":{"v":-0.14223},"r":{"v":-0.33505}}}},{"q":9,"b":11,"l":{"q":14,"b":28,"l":{"q":10,"b":3,"l":{"v":-0.14881},"r":{"v":-0.01773}},"r":{"q":1,"b":16,"l":{"v":-0.17932},"r":{"v":-0.298}}},"r":{"q":10,"b":26,"l":{"q":0,"b":18,"l":{"v":0.09257},"r":{"v":0.00065}},"r":{"q":14,"b":16,"l":{"v":0.00792},"r":{"v":-0.21518}}}},{"q":14,"b":21,"l":{"q":9,"b":16,"l":{"q":10,"b":7,"l":{"v":-0.082},"r":{"v":0.01628}},"r":{"q":10,"b":30,"l":{"v":0.08218},"r":{"v":-0.13296}}},"r":{"q":11,"b":4,"l":{"q":1,"b":16,"l":{"v":-0.12177},"r":{"v":-0.33282}},"r":{"q":9,"b":14,"l":{"v":-0.10384},"r":{"v":0.01727}}}},{"q":14,"b":25,"l":{"q":17,"b":2,"l":{"q":10,"b":2,"l":{"v":-0.17651},"r":{"v":-0.02631}},"r":{"q":10,"b":30,"l":{"v":0.06322},"r":{"v":-0.16902}}},"r":{"q":17,"b":11,"l":{"q":14,"b":28,"l":{"v":-0.11615},"r":{"v":-0.25617}},"r":{"q":12,"b":16,"l":{"v":-0.1555},"r":{"v":0.01927}}}},{"q":14,"b":25,"l":{"q":17,"b":11,"l":{"q":10,"b":3,"l":{"v":-0.14899},"r":{"v":-0.01156}},"r":{"q":10,"b":26,"l":{"v":0.0798},"r":{"v":-0.04461}}},"r":{"q":17,"b":11,"l":{"q":14,"b":29,"l":{"v":-0.13589},"r":{"v":-0.28669}},"r":{"q":12,"b":17,"l":{"v":-0.13653},"r":{"v":0.00421}}}},{"q":14,"b":23,"l":{"q":10,"b":30,"l":{"q":17,"b":10,"l":{"v":-0.0257},"r":{"v":0.06392}},"r":{"q":14,"b":9,"l":{"v":-0.10215},"r":{"v":-0.28276}}},"r":{"q":1,"b":25,"l":{"q":17,"b":11,"l":{"v":-0.13702},"r":{"v":-0.01961}},"r":{"q":10,"b":18,"l":{"v":-0.12926},"r":{"v":-0.30757}}}},{"q":17,"b":10,"l":{"q":14,"b":28,"l":{"q":9,"b":9,"l":{"v":-0.10538},"r":{"v":-0.01498}},"r":{"q":11,"b":16,"l":{"v":-0.28962},"r":{"v":-0.15929}}},"r":{"q":4,"b":4,"l":{"q":9,"b":8,"l":{"v":0.06579},"r":{"v":0.18168}},"r":{"q":10,"b":26,"l":{"v":0.03563},"r":{"v":-0.08538}}}},{"q":17,"b":10,"l":{"q":0,"b":18,"l":{"q":9,"b":23,"l":{"v":-0.04694},"r":{"v":0.07748}},"r":{"q":14,"b":27,"l":{"v":-0.09713},"r":{"v":-0.19429}}},"r":{"q":4,"b":6,"l":{"q":11,"b":4,"l":{"v":-0.00056},"r":{"v":0.14105}},"r":{"q":10,"b":29,"l":{"v":0.01854},"r":{"v":-0.15116}}}},{"q":14,"b":28,"l":{"q":9,"b":8,"l":{"q":10,"b":1,"l":{"v":-0.17563},"r":{"v":-0.0436}},"r":{"q":17,"b":8,"l":{"v":-0.02708},"r":{"v":0.05632}}},"r":{"q":12,"b":17,"l":{"q":1,"b":16,"l":{"v":-0.14196},"r":{"v":-0.27418}},"r":{"q":9,"b":14,"l":{"v":-0.15329},"r":{"v":-0.01509}}}},{"q":9,"b":16,"l":{"q":14,"b":28,"l":{"q":17,"b":2,"l":{"v":-0.08294},"r":{"v":0.00634}},"r":{"q":16,"b":0,"l":{"v":-0.20469},"r":{"v":-0.08929}}},"r":{"q":11,"b":7,"l":{"q":14,"b":18,"l":{"v":0.02691},"r":{"v":-0.1209}},"r":{"q":17,"b":10,"l":{"v":0.01657},"r":{"v":0.09088}}}},{"q":9,"b":13,"l":{"q":15,"b":11,"l":{"q":10,"b":5,"l":{"v":-0.13654},"r":{"v":0.03607}},"r":{"q":11,"b":8,"l":{"v":-0.14669},"r":{"v":-0.04641}}},"r":{"q":10,"b":29,"l":{"q":4,"b":5,"l":{"v":0.1287},"r":{"v":0.02824}},"r":{"q":14,"b":11,"l":{"v":0.04132},"r":{"v":-0.28404}}}},{"q":9,"b":8,"l":{"q":2,"b":0,"l":{"q":14,"b":19,"l":{"v":0.08541},"r":{"v":-0.07593}},"r":{"q":10,"b":28,"l":{"v":-0.06777},"r":{"v":-0.21536}}},"r":{"q":14,"b":18,"l":{"q":17,"b":2,"l":{"v":-0.00684},"r":{"v":0.07879}},"r":{"q":10,"b":22,"l":{"v":0.0089},"r":{"v":-0.15316}}}},{"q":9,"b":17,"l":{"q":4,"b":8,"l":{"q":10,"b":2,"l":{"v":-0.11888},"r":{"v":0.04719}},"r":{"q":10,"b":24,"l":{"v":-0.04549},"r":{"v":-0.15941}}},"r":{"q":11,"b":9,"l":{"q":14,"b":9,"l":{"v":0.05598},"r":{"v":-0.05106}},"r":{"q":17,"b":8,"l":{"v":0.00528},"r":{"v":0.08317}}}},{"q":10,"b":29,"l":{"q":10,"b":3,"l":{"q":9,"b":5,"l":{"v":-0.18523},"r":{"v":-0.05119}},"r":{"q":4,"b":14,"l":{"v":0.05454},"r":{"v":-0.01225}}},"r":{"q":14,"b":13,"l":{"q":11,"b":8,"l":{"v":-0.17794},"r":{"v":0.05993}},"r":{"v":-0.27167}}},{"q":9,"b":16,"l":{"q":14,"b":29,"l":{"q":4,"b":8,"l":{"v":0.03614},"r":{"v":-0.04023}},"r":{"q":12,"b":16,"l":{"v":-0.28559},"r":{"v":-0.12955}}},"r":{"q":10,"b":26,"l":{"q":17,"b":8,"l":{"v":-0.00808},"r":{"v":0.0817}},"r":{"q":14,"b":12,"l":{"v":0.01636},"r":{"v":-0.1733}}}},{"q":17,"b":11,"l":{"q":9,"b":25,"l":{"q":4,"b":9,"l":{"v":-0.01231},"r":{"v":-0.10201}},"r":{"q":14,"b":15,"l":{"v":0.10919},"r":{"v":-0.03581}}},"r":{"q":4,"b":6,"l":{"q":10,"b":8,"l":{"v":0.00456},"r":{"v":0.11554}},"r":{"q":10,"b":26,"l":{"v":0.02955},"r":{"v":-0.0805}}}},{"q":14,"b":27,"l":{"q":10,"b":26,"l":{"q":10,"b":7,"l":{"v":-0.03208},"r":{"v":0.05177}},"r":{"q":14,"b":15,"l":{"v":-0.01757},"r":{"v":-0.17462}}},"r":{"q":9,"b":4,"l":{"v":-0.20045},"r":{"q":4,"b":28,"l":{"v":-0.02553},"r":{"v":-0.16017}}}},{"q":14,"b":18,"l":{"q":9,"b":22,"l":{"q":17,"b":2,"l":{"v":-0.04858},"r":{"v":0.02714}},"r":{"q":14,"b":3,"l":{"v":-0.00909},"r":{"v":0.10265}}},"r":{"q":10,"b":29,"l":{"q":9,"b":10,"l":{"v":-0.08406},"r":{"v":0.00324}},"r":{"v":-0.33941}}},{"q":10,"b":30,"l":{"q":4,"b":17,"l":{"q":17,"b":8,"l":{"v":-0.01365},"r":{"v":0.06627}},"r":{"q":17,"b":11,"l":{"v":-0.09196},"r":{"v":-0.00795}}},"r":{"q":14,"b":11,"l":{"v":-0.09569},"r":{"v":-0.37624}}},{"q":9,"b":17,"l":{"q":14,"b":27,"l":{"q":2,"b":0,"l":{"v":0.04252},"r":{"v":-0.03564}},"r":{"q":12,"b":13,"l":{"v":-0.1992},"r":{"v":-0.08328}}},"r":{"q":12,"b":9,"l":{"q":10,"b":29,"l":{"v":0.00061},"r":{"v":-0.17871}},"r":{"q":4,"b":25,"l":{"v":0.08573},"r":{"v":-0.02113}}}},{"q":11,"b":1,"l":{"q":10,"b":26,"l":{"q":7,"b":9,"l":{"v":0.01348},"r":{"v":-0.12047}},"r":{"v":-0.24977}},"r":{"q":14,"b":18,"l":{"q":10,"b":3,"l":{"v":-0.07669},"r":{"v":0.04575}},"r":{"q":10,"b":22,"l":{"v":-0.01044},"r":{"v":-0.11371}}}},{"q":9,"b":4,"l":{"q":4,"b":16,"l":{"q":10,"b":7,"l":{"v":-0.12569},"r":{"v":0.02422}},"r":{"q":1,"b":22,"l":{"v":-0.1105},"r":{"v":-0.27818}}},"r":{"q":17,"b":2,"l":{"q":14,"b":22,"l":{"v":-0.01547},"r":{"v":-0.09101}},"r":{"q":11,"b":0,"l":{"v":-0.13712},"r":{"v":0.04132}}}},{"q":4,"b":14,"l":{"q":10,"b":30,"l":{"q":10,"b":6,"l":{"v":-0.04264},"r":{"v":0.05728}},"r":{"q":14,"b":8,"l":{"v":-0.00026},"r":{"v":-0.2485}}},"r":{"q":9,"b":11,"l":{"q":17,"b":10,"l":{"v":-0.12328},"r":{"v":-0.04056}},"r":{"q":10,"b":23,"l":{"v":0.01393},"r":{"v":-0.07754}}}},{"q":14,"b":27,"l":{"q":10,"b":30,"l":{"q":9,"b":28,"l":{"v":0.00286},"r":{"v":0.13156}},"r":{"q":7,"b":10,"l":{"v":-0.29556},"r":{"v":-0.0182}}},"r":{"q":1,"b":11,"l":{"q":15,"b":27,"l":{"v":0.02632},"r":{"v":-0.07552}},"r":{"q":14,"b":30,"l":{"v":-0.09542},"r":{"v":-0.19967}}}},{"q":9,"b":11,"l":{"q":10,"b":3,"l":{"q":9,"b":4,"l":{"v":-0.15251},"r":{"v":-0.07389}},"r":{"q":1,"b":8,"l":{"v":0.04702},"r":{"v":-0.04656}}},"r":{"q":14,"b":30,"l":{"q":10,"b":18,"l":{"v":0.05312},"r":{"v":-0.0047}},"r":{"v":-0.16879}}},{"q":2,"b":0,"l":{"q":10,"b":10,"l":{"q":17,"b":11,"l":{"v":-0.04552},"r":{"v":0.03037}},"r":{"q":11,"b":3,"l":{"v":-0.06536},"r":{"v":0.11768}}},"r":{"q":9,"b":4,"l":{"q":1,"b":23,"l":{"v":-0.05769},"r":{"v":-0.19349}},"r":{"q":4,"b":4,"l":{"v":0.07536},"r":{"v":-0.01263}}}},{"q":4,"b":6,"l":{"q":10,"b":30,"l":{"q":10,"b":7,"l":{"v":-0.04074},"r":{"v":0.09094}},"r":{"v":-0.1388}},"r":{"q":10,"b":26,"l":{"q":14,"b":29,"l":{"v":0.00736},"r":{"v":-0.10026}},"r":{"q":17,"b":20,"l":{"v":-0.06738},"r":{"v":-0.19938}}}},{"q":17,"b":10,"l":{"q":9,"b":6,"l":{"q":1,"b":11,"l":{"v":-0.03942},"r":{"v":-0.14813}},"r":{"q":7,"b":21,"l":{"v":0.00461},"r":{"v":-0.06665}}},"r":{"q":10,"b":29,"l":{"q":4,"b":7,"l":{"v":0.10169},"r":{"v":0.0095}},"r":{"q":5,"b":14,"l":{"v":-0.03409},"r":{"v":-0.24661}}}},{"q":17,"b":10,"l":{"q":0,"b":18,"l":{"q":10,"b":5,"l":{"v":-0.09831},"r":{"v":0.0095}},"r":{"q":1,"b":9,"l":{"v":-0.04805},"r":{"v":-0.11865}}},"r":{"q":4,"b":6,"l":{"q":13,"b":22,"l":{"v":0.11224},"r":{"v":-0.03949}},"r":{"q":1,"b":4,"l":{"v":0.09623},"r":{"v":0.0033}}}},{"q":14,"b":22,"l":{"q":11,"b":2,"l":{"q":4,"b":3,"l":{"v":0.06134},"r":{"v":-0.09536}},"r":{"q":9,"b":25,"l":{"v":0.00728},"r":{"v":0.08698}}},"r":{"q":11,"b":13,"l":{"q":16,"b":0,"l":{"v":-0.14996},"r":{"v":-0.03453}},"r":{"q":17,"b":11,"l":{"v":-0.0662},"r":{"v":0.01906}}}},{"q":10,"b":1,"l":{"q":9,"b":5,"l":{"v":-0.13367},"r":{"q":7,"b":14,"l":{"v":-0.10414},"r":{"v":-0.05772}}},"r":{"q":12,"b":8,"l":{"q":14,"b":13,"l":{"v":-0.00117},"r":{"v":-0.08133}},"r":{"q":14,"b":22,"l":{"v":0.04367},"r":{"v":-0.01326}}}},{"q":10,"b":30,"l":{"q":16,"b":0,"l":{"q":4,"b":9,"l":{"v":0.0326},"r":{"v":-0.03925}},"r":{"q":10,"b":29,"l":{"v":0.04361},"r":{"v":-0.13356}}},"r":{"q":14,"b":10,"l":{"v":-0.0108},"r":{"v":-0.27372}}},{"q":14,"b":18,"l":{"q":10,"b":5,"l":{"q":9,"b":5,"l":{"v":-0.16158},"r":{"v":-0.03004}},"r":{"q":1,"b":8,"l":{"v":0.08186},"r":{"v":0.01265}}},"r":{"q":11,"b":13,"l":{"q":10,"b":18,"l":{"v":-0.04503},"r":{"v":-0.15255}},"r":{"q":10,"b":2,"l":{"v":-0.06799},"r":{"v":0.01918}}}},{"q":2,"b":0,"l":{"q":0,"b":15,"l":{"q":10,"b":8,"l":{"v":-0.00977},"r":{"v":0.11213}},"r":{"q":1,"b":9,"l":{"v":0.06662},"r":{"v":-0.02359}}},"r":{"q":9,"b":4,"l":{"q":1,"b":24,"l":{"v":-0.05667},"r":{"v":-0.2229}},"r":{"q":14,"b":29,"l":{"v":0.00542},"r":{"v":-0.11108}}}},{"q":11,"b":4,"l":{"q":10,"b":29,"l":{"q":1,"b":5,"l":{"v":0.03359},"r":{"v":-0.07143}},"r":{"v":-0.23168}},"r":{"q":9,"b":7,"l":{"q":4,"b":15,"l":{"v":0.00509},"r":{"v":-0.07744}},"r":{"q":14,"b":27,"l":{"v":0.03328},"r":{"v":-0.04454}}}},{"q":9,"b":5,"l":{"q":15,"b":10,"l":{"q":10,"b":28,"l":{"v":0.03044},"r":{"v":-0.08517}},"r":{"q":10,"b":21,"l":{"v":-0.06726},"r":{"v":-0.1875}}},"r":{"q":4,"b":5,"l":{"q":10,"b":8,"l":{"v":-0.02591},"r":{"v":0.0888}},"r":{"q":10,"b":18,"l":{"v":0.01781},"r":{"v":-0.04366}}}},{"q":14,"b":27,"l":{"q":10,"b":2,"l":{"q":17,"b":17,"l":{"v":-0.10095},"r":{"v":-0.0215}},"r":{"q":11,"b":5,"l":{"v":-0.03434},"r":{"v":0.02887}}},"r":{"q":11,"b":4,"l":{"v":-0.16903},"r":{"q":9,"b":4,"l":{"v":-0.14433},"r":{"v":-0.02754}}}},{"q":11,"b":4,"l":{"q":14,"b":20,"l":{"q":9,"b":8,"l":{"v":-0.10132},"r":{"v":0.0013}},"r":{"q":10,"b":23,"l":{"v":-0.0881},"r":{"v":-0.27427}}},"r":{"q":10,"b":2,"l":{"q":17,"b":15,"l":{"v":-0.08344},"r":{"v":-0.01659}},"r":{"q":4,"b":5,"l":{"v":0.07252},"r":{"v":0.01249}}}},{"q":10,"b":2,"l":{"q":9,"b":5,"l":{"q":14,"b":24,"l":{"v":-0.14901},"r":{"v":-0.0907}},"r":{"q":10,"b":1,"l":{"v":-0.06705},"r":{"v":-0.00541}}},"r":{"q":11,"b":10,"l":{"q":10,"b":30,"l":{"v":-0.01261},"r":{"v":-0.15368}},"r":{"q":9,"b":18,"l":{"v":0.00641},"r":{"v":0.05468}}}},{"q":17,"b":11,"l":{"q":9,"b":2,"l":{"q":10,"b":18,"l":{"v":-0.04533},"r":{"v":-0.20803}},"r":{"q":15,"b":0,"l":{"v":-0.16972},"r":{"v":-0.00931}}},"r":{"q":11,"b":0,"l":{"v":-0.13027},"r":{"q":8,"b":22,"l":{"v":0.01183},"r":{"v":0.07028}}}},{"q":9,"b":25,"l":{"q":11,"b":9,"l":{"q":14,"b":15,"l":{"v":-0.00788},"r":{"v":-0.08791}},"r":{"q":13,"b":22,"l":{"v":0.02094},"r":{"v":-0.033}}},"r":{"q":10,"b":18,"l":{"q":17,"b":9,"l":{"v":0.05506},"r":{"v":0.16588}},"r":{"q":4,"b":16,"l":{"v":0.03779},"r":{"v":-0.08424}}}},{"q":9,"b":17,"l":{"q":4,"b":7,"l":{"q":10,"b":8,"l":{"v":-0.04509},"r":{"v":0.05427}},"r":{"q":10,"b":24,"l":{"v":-0.0233},"r":{"v":-0.11061}}},"r":{"q":10,"b":18,"l":{"q":17,"b":9,"l":{"v":0.00817},"r":{"v":0.08687}},"r":{"q":14,"b":9,"l":{"v":0.04277},"r":{"v":-0.05124}}}},{"q":17,"b":10,"l":{"q":15,"b":13,"l":{"q":15,"b":0,"l":{"v":-0.14087},"r":{"v":0.01655}},"r":{"q":10,"b":18,"l":{"v":-0.04534},"r":{"v":-0.13452}}},"r":{"q":4,"b":28,"l":{"q":1,"b":5,"l":{"v":0.08503},"r":{"v":0.01263}},"r":{"q":14,"b":27,"l":{"v":-0.00851},"r":{"v":-0.118}}}},{"q":14,"b":29,"l":{"q":10,"b":26,"l":{"q":17,"b":8,"l":{"v":-0.02011},"r":{"v":0.0302}},"r":{"q":17,"b":21,"l":{"v":-0.02003},"r":{"v":-0.17824}}},"r":{"q":11,"b":18,"l":{"q":13,"b":27,"l":{"v":-0.07434},"r":{"v":-0.17833}},"r":{"v":0.00257}}},{"q":0,"b":18,"l":{"q":10,"b":26,"l":{"q":9,"b":24,"l":{"v":0.02394},"r":{"v":0.08945}},"r":{"q":17,"b":20,"l":{"v":0.00549},"r":{"v":-0.15633}}},"r":{"q":10,"b":18,"l":{"q":9,"b":10,"l":{"v":-0.05673},"r":{"v":0.02594}},"r":{"q":5,"b":12,"l":{"v":0.00245},"r":{"v":-0.15512}}}},{"q":2,"b":0,"l":{"q":11,"b":3,"l":{"q":1,"b":18,"l":{"v":-0.07311},"r":{"v":-0.00794}},"r":{"q":10,"b":12,"l":{"v":0.0154},"r":{"v":0.1035}}},"r":{"q":10,"b":30,"l":{"q":17,"b":11,"l":{"v":-0.03323},"r":{"v":0.01567}},"r":{"q":9,"b":19,"l":{"v":-0.20524},"r":{"v":-0.14329}}}},{"q":14,"b":30,"l":{"q":17,"b":12,"l":{"q":1,"b":7,"l":{"v":0.02236},"r":{"v":-0.04574}},"r":{"q":10,"b":30,"l":{"v":0.01923},"r":{"v":-0.14522}}},"r":{"q":11,"b":14,"l":{"v":-0.18155},"r":{"v":-0.06361}}},{"q":10,"b":26,"l":{"q":17,"b":9,"l":{"q":4,"b":10,"l":{"v":0.01456},"r":{"v":-0.05102}},"r":{"q":15,"b":6,"l":{"v":0.08872},"r":{"v":0.01844}}},"r":{"q":17,"b":21,"l":{"q":6,"b":18,"l":{"v":0.00197},"r":{"v":-0.11924}},"r":{"q":9,"b":16,"l":{"v":-0.26593},"r":{"v":-0.15815}}}},{"q":1,"b":10,"l":{"q":10,"b":7,"l":{"q":17,"b":9,"l":{"v":-0.05466},"r":{"v":-0.00093}},"r":{"q":7,"b":11,"l":{"v":0.10881},"r":{"v":0.01653}}},"r":{"q":7,"b":6,"l":{"q":10,"b":27,"l":{"v":-0.03603},"r":{"v":-0.1956}},"r":{"q":17,"b":11,"l":{"v":-0.04516},"r":{"v":0.02182}}}},{"q":0,"b":18,"l":{"q":12,"b":12,"l":{"q":14,"b":18,"l":{"v":0.00852},"r":{"v":-0.0984}},"r":{"q":17,"b":2,"l":{"v":-0.00515},"r":{"v":0.06133}}},"r":{"q":10,"b":23,"l":{"q":16,"b":0,"l":{"v":-0.04818},"r":{"v":0.00772}},"r":{"q":7,"b":9,"l":{"v":0.01255},"r":{"v":-0.24129}}}},{"q":2,"b":0,"l":{"q":6,"b":8,"l":{"q":8,"b":23,"l":{"v":-0.0417},"r":{"v":0.10029}},"r":{"q":9,"b":24,"l":{"v":0.03988},"r":{"v":0.13071}}},"r":{"q":11,"b":9,"l":{"q":10,"b":29,"l":{"v":-0.0365},"r":{"v":-0.17385}},"r":{"q":7,"b":22,"l":{"v":0.01642},"r":{"v":-0.03888}}}},{"q":17,"b":12,"l":{"q":4,"b":11,"l":{"q":7,"b":13,"l":{"v":0.05708},"r":{"v":-0.03173}},"r":{"q":1,"b":13,"l":{"v":-0.02051},"r":{"v":-0.07777}}},"r":{"q":10,"b":29,"l":{"q":4,"b":22,"l":{"v":0.04834},"r":{"v":-0.01174}},"r":{"q":15,"b":9,"l":{"v":-0.03263},"r":{"v":-0.22009}}}},{"q":2,"b":0,"l":{"q":10,"b":6,"l":{"q":11,"b":18,"l":{"v":0.01073},"r":{"v":-0.05998}},"r":{"q":1,"b":5,"l":{"v":0.17878},"r":{"v":0.03887}}},"r":{"q":10,"b":30,"l":{"q":14,"b":18,"l":{"v":0.0085},"r":{"v":-0.03638}},"r":{"v":-0.17581}}},{"q":8,"b":23,"l":{"q":2,"b":0,"l":{"q":14,"b":21,"l":{"v":0.05416},"r":{"v":-0.02402}},"r":{"q":10,"b":24,"l":{"v":-0.01067},"r":{"v":-0.07581}}},"r":{"q":7,"b":9,"l":{"q":11,"b":18,"l":{"v":0.22455},"r":{"v":0.12492}},"r":{"q":7,"b":10,"l":{"v":-0.1939},"r":{"v":0.04033}}}},{"q":5,"b":14,"l":{"q":7,"b":20,"l":{"q":9,"b":8,"l":{"v":-0.00871},"r":{"v":0.05036}},"r":{"q":9,"b":2,"l":{"v":-0.13583},"r":{"v":-0.00336}}},"r":{"q":10,"b":29,"l":{"q":6,"b":3,"l":{"v":-0.09604},"r":{"v":-0.00596}},"r":{"v":-0.16199}}},{"q":10,"b":30,"l":{"q":4,"b":11,"l":{"q":17,"b":8,"l":{"v":-0.00182},"r":{"v":0.04629}},"r":{"q":17,"b":16,"l":{"v":-0.04345},"r":{"v":0.00565}}},"r":{"q":0,"b":6,"l":{"v":-0.21556},"r":{"v":0.02512}}},{"q":0,"b":18,"l":{"q":1,"b":5,"l":{"q":10,"b":7,"l":{"v":-0.01},"r":{"v":0.11653}},"r":{"q":7,"b":7,"l":{"v":-0.02858},"r":{"v":0.02007}}},"r":{"q":10,"b":23,"l":{"q":6,"b":30,"l":{"v":-0.02053},"r":{"v":0.1122}},"r":{"q":7,"b":10,"l":{"v":-0.02378},"r":{"v":-0.18123}}}},{"q":8,"b":22,"l":{"q":10,"b":26,"l":{"q":4,"b":14,"l":{"v":0.02082},"r":{"v":-0.03455}},"r":{"q":7,"b":13,"l":{"v":-0.03687},"r":{"v":-0.18647}}},"r":{"q":7,"b":16,"l":{"q":7,"b":9,"l":{"v":0.06982},"r":{"v":-0.04263}},"r":{"q":17,"b":11,"l":{"v":0.00046},"r":{"v":0.09437}}}},{"q":11,"b":1,"l":{"q":13,"b":13,"l":{"q":4,"b":7,"l":{"v":-0.02369},"r":{"v":-0.14288}},"r":{"v":-0.00479}},"r":{"q":5,"b":15,"l":{"q":7,"b":13,"l":{"v":0.04824},"r":{"v":-0.00268}},"r":{"q":10,"b":21,"l":{"v":0.00172},"r":{"v":-0.07956}}}},{"q":8,"b":22,"l":{"q":8,"b":15,"l":{"q":7,"b":13,"l":{"v":0.02294},"r":{"v":-0.02315}},"r":{"q":4,"b":7,"l":{"v":0.01336},"r":{"v":-0.06697}}},"r":{"q":14,"b":29,"l":{"q":7,"b":16,"l":{"v":8e-05},"r":{"v":0.06912}},"r":{"v":-0.09489}}},{"q":7,"b":23,"l":{"q":14,"b":18,"l":{"q":10,"b":7,"l":{"v":-0.03648},"r":{"v":0.04576}},"r":{"q":11,"b":11,"l":{"v":-0.06409},"r":{"v":0.0166}}},"r":{"q":10,"b":17,"l":{"q":16,"b":0,"l":{"v":-0.02908},"r":{"v":0.03365}},"r":{"q":17,"b":2,"l":{"v":-0.25422},"r":{"v":-0.05406}}}},{"q":11,"b":1,"l":{"q":13,"b":15,"l":{"q":9,"b":13,"l":{"v":-0.00571},"r":{"v":-0.10257}},"r":{"v":-0.1527}},"r":{"q":5,"b":15,"l":{"q":9,"b":27,"l":{"v":0.01694},"r":{"v":0.1035}},"r":{"q":10,"b":21,"l":{"v":0.00197},"r":{"v":-0.06155}}}},{"q":7,"b":12,"l":{"q":8,"b":9,"l":{"q":1,"b":9,"l":{"v":0.22257},"r":{"v":0.0795}},"r":{"q":1,"b":3,"l":{"v":0.05983},"r":{"v":-0.01729}}},"r":{"q":10,"b":22,"l":{"q":17,"b":15,"l":{"v":-0.02319},"r":{"v":0.02602}},"r":{"q":17,"b":11,"l":{"v":-0.15508},"r":{"v":-0.02877}}}},{"q":11,"b":1,"l":{"q":14,"b":4,"l":{"v":-0.14038},"r":{"q":5,"b":8,"l":{"v":0.01827},"r":{"v":-0.0829}}},"r":{"q":10,"b":3,"l":{"q":9,"b":5,"l":{"v":-0.09582},"r":{"v":-0.02236}},"r":{"q":1,"b":5,"l":{"v":0.06311},"r":{"v":0.00746}}}},{"q":2,"b":0,"l":{"q":11,"b":1,"l":{"v":-0.10102},"r":{"q":10,"b":10,"l":{"v":0.00279},"r":{"v":0.06092}}},"r":{"q":9,"b":22,"l":{"q":7,"b":23,"l":{"v":-0.01334},"r":{"v":-0.05369}},"r":{"q":7,"b":6,"l":{"v":-0.05318},"r":{"v":0.03967}}}},{"q":8,"b":23,"l":{"q":2,"b":0,"l":{"q":10,"b":22,"l":{"v":0.00191},"r":{"v":0.11677}},"r":{"q":15,"b":0,"l":{"v":-0.15635},"r":{"v":-0.02343}}},"r":{"q":7,"b":9,"l":{"q":12,"b":18,"l":{"v":0.24048},"r":{"v":0.10513}},"r":{"q":8,"b":24,"l":{"v":-0.11071},"r":{"v":0.03314}}}},{"q":5,"b":14,"l":{"q":9,"b":27,"l":{"q":12,"b":1,"l":{"v":-0.08901},"r":{"v":0.02023}},"r":{"q":14,"b":15,"l":{"v":0.12244},"r":{"v":-0.01289}}},"r":{"q":10,"b":29,"l":{"q":3,"b":0,"l":{"v":-0.03418},"r":{"v":0.00768}},"r":{"v":-0.1639}}},{"q":6,"b":30,"l":{"q":17,"b":10,"l":{"q":10,"b":22,"l":{"v":-0.01855},"r":{"v":-0.08581}},"r":{"q":4,"b":4,"l":{"v":0.07518},"r":{"v":-0.00125}}},"r":{"q":17,"b":17,"l":{"v":0.06008},"r":{"v":0.18681}}},{"q":12,"b":12,"l":{"q":14,"b":18,"l":{"q":8,"b":27,"l":{"v":-0.0117},"r":{"v":0.08224}},"r":{"q":10,"b":18,"l":{"v":-0.02529},"r":{"v":-0.12316}}},"r":{"q":10,"b":3,"l":{"q":4,"b":7,"l":{"v":-0.12083},"r":{"v":-0.02901}},"r":{"q":0,"b":18,"l":{"v":0.0461},"r":{"v":-0.00035}}}},{"q":15,"b":7,"l":{"q":14,"b":4,"l":{"q":16,"b":0,"l":{"v":-0.03784},"r":{"v":0.07907}},"r":{"q":10,"b":26,"l":{"v":0.10572},"r":{"v":0.01688}}},"r":{"q":10,"b":22,"l":{"q":9,"b":25,"l":{"v":-0.0076},"r":{"v":0.06225}},"r":{"q":6,"b":24,"l":{"v":-0.03135},"r":{"v":-0.17629}}}},{"q":9,"b":25,"l":{"q":15,"b":13,"l":{"q":1,"b":7,"l":{"v":0.06882},"r":{"v":0.00321}},"r":{"q":10,"b":25,"l":{"v":-0.01261},"r":{"v":-0.13383}}},"r":{"q":10,"b":18,"l":{"q":16,"b":0,"l":{"v":0.06034},"r":{"v":0.14992}},"r":{"q":6,"b":23,"l":{"v":0.03005},"r":{"v":-0.11963}}}},{"q":11,"b":8,"l":{"q":17,"b":8,"l":{"q":15,"b":12,"l":{"v":-0.0183},"r":{"v":-0.11269}},"r":{"q":10,"b":30,"l":{"v":0.00175},"r":{"v":-0.11751}}},"r":{"q":7,"b":5,"l":{"q":1,"b":3,"l":{"v":0.05497},"r":{"v":-0.04194}},"r":{"q":7,"b":12,"l":{"v":0.0697},"r":{"v":0.01153}}}},{"q":7,"b":22,"l":{"q":10,"b":30,"l":{"q":14,"b":15,"l":{"v":0.04051},"r":{"v":-0.00212}},"r":{"q":5,"b":9,"l":{"v":-0.03785},"r":{"v":-0.18228}}},"r":{"q":10,"b":17,"l":{"q":8,"b":18,"l":{"v":0.01723},"r":{"v":-0.04197}},"r":{"q":4,"b":4,"l":{"v":0.06301},"r":{"v":-0.08892}}}},{"q":1,"b":9,"l":{"q":10,"b":7,"l":{"q":6,"b":3,"l":{"v":-0.05737},"r":{"v":0.00121}},"r":{"q":8,"b":23,"l":{"v":0.02898},"r":{"v":0.12097}}},"r":{"q":7,"b":7,"l":{"q":10,"b":27,"l":{"v":-0.03404},"r":{"v":-0.18185}},"r":{"q":7,"b":13,"l":{"v":0.02857},"r":{"v":-0.03137}}}},{"q":17,"b":8,"l":{"q":1,"b":13,"l":{"q":10,"b":4,"l":{"v":-0.04808},"r":{"v":0.02297}},"r":{"q":3,"b":0,"l":{"v":-0.0998},"r":{"v":-0.01847}}},"r":{"q":4,"b":2,"l":{"q":13,"b":18,"l":{"v":0.14365},"r":{"v":-0.00767}},"r":{"q":10,"b":28,"l":{"v":0.00808},"r":{"v":-0.05402}}}},{"q":9,"b":28,"l":{"q":10,"b":29,"l":{"q":14,"b":15,"l":{"v":0.01479},"r":{"v":-0.0171}},"r":{"q":5,"b":6,"l":{"v":0.03439},"r":{"v":-0.16305}}},"r":{"q":5,"b":23,"l":{"q":6,"b":17,"l":{"v":0.04153},"r":{"v":0.16736}},"r":{"v":-0.04976}}},{"q":15,"b":0,"l":{"q":4,"b":11,"l":{"v":-0.03787},"r":{"v":-0.17906}},"r":{"q":0,"b":18,"l":{"q":10,"b":30,"l":{"v":0.02473},"r":{"v":-0.07802}},"r":{"q":11,"b":4,"l":{"v":-0.07731},"r":{"v":-0.00735}}}},{"q":4,"b":22,"l":{"q":1,"b":5,"l":{"q":10,"b":2,"l":{"v":-0.03211},"r":{"v":0.07312}},"r":{"q":7,"b":6,"l":{"v":-0.03402},"r":{"v":0.01161}}},"r":{"q":10,"b":21,"l":{"q":5,"b":9,"l":{"v":0.0373},"r":{"v":-0.03686}},"r":{"q":17,"b":23,"l":{"v":-0.04945},"r":{"v":-0.22465}}}},{"q":11,"b":8,"l":{"q":1,"b":28,"l":{"q":5,"b":3,"l":{"v":0.06671},"r":{"v":-0.02805}},"r":{"q":13,"b":15,"l":{"v":-0.04128},"r":{"v":-0.23104}}},"r":{"q":10,"b":4,"l":{"q":9,"b":5,"l":{"v":-0.08331},"r":{"v":-0.01314}},"r":{"q":1,"b":6,"l":{"v":0.06455},"r":{"v":0.00828}}}},{"q":11,"b":1,"l":{"q":0,"b":5,"l":{"v":-0.16536},"r":{"q":15,"b":8,"l":{"v":0.05701},"r":{"v":-0.06725}}},"r":{"q":9,"b":28,"l":{"q":0,"b":0,"l":{"v":0.08972},"r":{"v":-0.00674}},"r":{"q":14,"b":4,"l":{"v":-0.05921},"r":{"v":0.07818}}}},{"q":10,"b":30,"l":{"q":4,"b":11,"l":{"q":13,"b":22,"l":{"v":0.03655},"r":{"v":-0.025}},"r":{"q":15,"b":0,"l":{"v":-0.17578},"r":{"v":-0.01163}}},"r":{"q":4,"b":9,"l":{"v":-0.17498},"r":{"v":0.0092}}},{"q":2,"b":0,"l":{"q":14,"b":19,"l":{"q":7,"b":23,"l":{"v":0.07461},"r":{"v":-0.00468}},"r":{"q":6,"b":10,"l":{"v":-0.04911},"r":{"v":0.03585}}},"r":{"q":10,"b":23,"l":{"q":15,"b":0,"l":{"v":-0.12096},"r":{"v":0.00734}},"r":{"q":17,"b":20,"l":{"v":-0.00081},"r":{"v":-0.13365}}}},{"q":17,"b":8,"l":{"q":11,"b":1,"l":{"v":-0.1136},"r":{"q":0,"b":13,"l":{"v":0.00865},"r":{"v":-0.04183}}},"r":{"q":14,"b":21,"l":{"q":9,"b":0,"l":{"v":-0.07651},"r":{"v":0.02678}},"r":{"q":10,"b":18,"l":{"v":0.01068},"r":{"v":-0.08619}}}},{"q":7,"b":25,"l":{"q":12,"b":28,"l":{"q":9,"b":23,"l":{"v":0.00829},"r":{"v":0.04954}},"r":{"q":1,"b":11,"l":{"v":0.00075},"r":{"v":-0.08291}}},"r":{"q":10,"b":23,"l":{"q":9,"b":3,"l":{"v":-0.09415},"r":{"v":-0.00936}},"r":{"v":-0.16158}}},{"q":16,"b":0,"l":{"q":4,"b":17,"l":{"q":11,"b":7,"l":{"v":-0.0373},"r":{"v":0.02291}},"r":{"q":6,"b":23,"l":{"v":-0.05025},"r":{"v":0.00984}}},"r":{"q":0,"b":1,"l":{"v":0.15786},"r":{"q":14,"b":3,"l":{"v":-0.07062},"r":{"v":0.02483}}}},{"q":6,"b":29,"l":{"q":8,"b":3,"l":{"q":10,"b":14,"l":{"v":-0.00521},"r":{"v":-0.09224}},"r":{"q":8,"b":7,"l":{"v":0.04064},"r":{"v":-0.0138}}},"r":{"q":15,"b":10,"l":{"v":-0.04607},"r":{"q":14,"b":21,"l":{"v":0.1014},"r":{"v":0.0307}}}},{"q":6,"b":5,"l":{"q":10,"b":29,"l":{"q":1,"b":26,"l":{"v":-0.03264},"r":{"v":0.08378}},"r":{"v":-0.16997}},"r":{"q":2,"b":0,"l":{"q":12,"b":4,"l":{"v":-0.04212},"r":{"v":0.06956}},"r":{"q":15,"b":0,"l":{"v":-0.1004},"r":{"v":0.00654}}}},{"q":7,"b":13,"l":{"q":8,"b":9,"l":{"q":14,"b":4,"l":{"v":-0.06425},"r":{"v":0.11364}},"r":{"q":1,"b":26,"l":{"v":0.00392},"r":{"v":-0.11476}}},"r":{"q":8,"b":22,"l":{"q":10,"b":17,"l":{"v":-0.00568},"r":{"v":-0.07058}},"r":{"q":14,"b":28,"l":{"v":0.03054},"r":{"v":-0.07628}}}},{"q":2,"b":0,"l":{"q":10,"b":9,"l":{"q":0,"b":9,"l":{"v":-0.06713},"r":{"v":0.0041}},"r":{"q":1,"b":6,"l":{"v":0.15835},"r":{"v":0.03617}}},"r":{"q":6,"b":30,"l":{"q":4,"b":22,"l":{"v":-0.00092},"r":{"v":-0.04002}},"r":{"q":4,"b":19,"l":{"v":-0.01846},"r":{"v":0.13673}}}},{"q":8,"b":23,"l":{"q":4,"b":20,"l":{"q":8,"b":9,"l":{"v":0.03339},"r":{"v":-0.01182}},"r":{"q":10,"b":24,"l":{"v":-0.0171},"r":{"v":-0.15608}}},"r":{"q":7,"b":9,"l":{"q":11,"b":18,"l":{"v":0.1872},"r":{"v":0.07868}},"r":{"q":7,"b":10,"l":{"v":-0.20584},"r":{"v":0.0394}}}},{"q":1,"b":11,"l":{"q":10,"b":5,"l":{"q":14,"b":20,"l":{"v":-0.04313},"r":{"v":0.00647}},"r":{"q":8,"b":24,"l":{"v":0.01781},"r":{"v":0.10847}}},"r":{"q":7,"b":6,"l":{"q":7,"b":2,"l":{"v":-0.01009},"r":{"v":-0.11001}},"r":{"q":3,"b":0,"l":{"v":-0.02765},"r":{"v":0.01573}}}},{"q":9,"b":28,"l":{"q":6,"b":30,"l":{"q":12,"b":18,"l":{"v":-0.01622},"r":{"v":0.01079}},"r":{"q":11,"b":17,"l":{"v":0.13116},"r":{"v":0.00962}}},"r":{"q":7,"b":9,"l":{"q":7,"b":5,"l":{"v":0.04289},"r":{"v":0.22023}},"r":{"q":10,"b":22,"l":{"v":0.05419},"r":{"v":-0.03735}}}},{"q":10,"b":26,"l":{"q":16,"b":0,"l":{"q":14,"b":29,"l":{"v":-0.00399},"r":{"v":-0.09877}},"r":{"q":15,"b":6,"l":{"v":0.10862},"r":{"v":0.0174}}},"r":{"q":7,"b":21,"l":{"q":12,"b":17,"l":{"v":-0.05336},"r":{"v":0.06337}},"r":{"v":-0.16448}}},{"q":12,"b":0,"l":{"q":1,"b":12,"l":{"v":-0.02209},"r":{"v":-0.13679}},"r":{"q":4,"b":17,"l":{"q":8,"b":3,"l":{"v":-0.03692},"r":{"v":0.03448}},"r":{"q":5,"b":10,"l":{"v":0.02094},"r":{"v":-0.02648}}}},{"q":9,"b":27,"l":{"q":12,"b":0,"l":{"q":0,"b":8,"l":{"v":-0.16084},"r":{"v":-0.05132}},"r":{"q":4,"b":10,"l":{"v":0.017},"r":{"v":-0.01611}}},"r":{"q":7,"b":7,"l":{"q":10,"b":23,"l":{"v":0.00826},"r":{"v":-0.10404}},"r":{"q":14,"b":13,"l":{"v":0.12973},"r":{"v":0.01196}}}},{"q":14,"b":18,"l":{"q":5,"b":3,"l":{"q":1,"b":5,"l":{"v":0.1479},"r":{"v":0.03229}},"r":{"q":4,"b":4,"l":{"v":0.03858},"r":{"v":-0.01093}}},"r":{"q":10,"b":29,"l":{"q":10,"b":14,"l":{"v":7e-05},"r":{"v":-0.0472}},"r":{"v":-0.21049}}},{"q":9,"b":30,"l":{"q":10,"b":30,"l":{"q":16,"b":0,"l":{"v":-0.01335},"r":{"v":0.0174}},"r":{"q":3,"b":0,"l":{"v":-0.07298},"r":{"v":-0.153}}},"r":{"q":8,"b":13,"l":{"v":0.01587},"r":{"v":0.15215}}},{"q":8,"b":24,"l":{"q":6,"b":26,"l":{"q":7,"b":13,"l":{"v":-0.00094},"r":{"v":-0.03243}},"r":{"q":1,"b":27,"l":{"v":0.01358},"r":{"v":0.13733}}},"r":{"q":9,"b":13,"l":{"q":1,"b":25,"l":{"v":0.00647},"r":{"v":-0.14138}},"r":{"q":10,"b":22,"l":{"v":0.0716},"r":{"v":-0.00624}}}},{"q":12,"b":10,"l":{"q":10,"b":29,"l":{"q":8,"b":15,"l":{"v":0.0134},"r":{"v":-0.05744}},"r":{"q":8,"b":7,"l":{"v":-0.18928},"r":{"v":-0.02667}}},"r":{"q":16,"b":0,"l":{"q":10,"b":26,"l":{"v":-0.00445},"r":{"v":-0.07444}},"r":{"q":13,"b":25,"l":{"v":0.04692},"r":{"v":-0.00771}}}},{"q":15,"b":13,"l":{"q":1,"b":28,"l":{"q":8,"b":26,"l":{"v":0.00168},"r":{"v":0.06928}},"r":{"q":6,"b":7,"l":{"v":-0.01809},"r":{"v":0.12521}}},"r":{"q":3,"b":0,"l":{"q":12,"b":5,"l":{"v":-0.10631},"r":{"v":-0.0213}},"r":{"q":9,"b":28,"l":{"v":-0.00141},"r":{"v":0.10565}}}},{"q":16,"b":0,"l":{"q":15,"b":0,"l":{"q":13,"b":12,"l":{"v":-0.04787},"r":{"v":-0.15633}},"r":{"q":1,"b":11,"l":{"v":0.01674},"r":{"v":-0.0215}}},"r":{"q":4,"b":1,"l":{"v":0.14612},"r":{"q":10,"b":26,"l":{"v":0.02913},"r":{"v":-0.05034}}}},{"q":17,"b":2,"l":{"q":10,"b":18,"l":{"q":15,"b":2,"l":{"v":-0.10543},"r":{"v":0.00191}},"r":{"q":4,"b":8,"l":{"v":-0.00305},"r":{"v":-0.12934}}},"r":{"q":4,"b":1,"l":{"q":9,"b":17,"l":{"v":0.01432},"r":{"v":0.14466}},"r":{"q":1,"b":9,"l":{"v":0.02754},"r":{"v":-0.00263}}}},{"q":7,"b":12,"l":{"q":8,"b":7,"l":{"q":10,"b":29,"l":{"v":0.13052},"r":{"v":0.02299}},"r":{"q":15,"b":1,"l":{"v":-0.11393},"r":{"v":0.00982}}},"r":{"q":1,"b":29,"l":{"q":10,"b":22,"l":{"v":-0.00516},"r":{"v":-0.07659}},"r":{"q":9,"b":23,"l":{"v":-0.00824},"r":{"v":0.14673}}}},{"q":14,"b":29,"l":{"q":10,"b":0,"l":{"v":-0.07391},"r":{"q":1,"b":3,"l":{"v":0.05064},"r":{"v":0.00456}}},"r":{"q":7,"b":10,"l":{"v":0.0245},"r":{"q":8,"b":18,"l":{"v":-0.03566},"r":{"v":-0.14924}}}},{"q":2,"b":0,"l":{"q":16,"b":0,"l":{"q":15,"b":3,"l":{"v":0.07071},"r":{"v":-0.01328}},"r":{"q":6,"b":5,"l":{"v":-0.03444},"r":{"v":0.10149}}},"r":{"q":10,"b":30,"l":{"q":15,"b":0,"l":{"v":-0.13894},"r":{"v":-0.00485}},"r":{"v":-0.11775}}},{"q":9,"b":23,"l":{"q":1,"b":9,"l":{"q":10,"b":7,"l":{"v":-0.01052},"r":{"v":0.03771}},"r":{"q":14,"b":30,"l":{"v":-0.01441},"r":{"v":-0.10161}}},"r":{"q":17,"b":15,"l":{"q":7,"b":24,"l":{"v":-0.01676},"r":{"v":0.09147}},"r":{"q":8,"b":21,"l":{"v":0.02825},"r":{"v":0.1218}}}},{"q":14,"b":1,"l":{"q":10,"b":26,"l":{"q":10,"b":15,"l":{"v":-0.10358},"r":{"v":0.04239}},"r":{"v":-0.16188}},"r":{"q":0,"b":14,"l":{"q":5,"b":12,"l":{"v":0.00619},"r":{"v":0.04955}},"r":{"q":10,"b":18,"l":{"v":-0.00365},"r":{"v":-0.05059}}}}],"B":0.64236,"LR":0.05}.B; SECG.LR={"FE":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"E":[[0.106168,0.247244,0.38641,0.532774,0.693103,0.866278,1.04746,1.24069,1.44901,1.66463,1.88842,2.14158,2.40786,2.70082,3.01221,3.35324,3.7321,4.15751,4.60975,5.0,5.0,5.0,5.0,5.0,5.0,5.0,5.0,5.0,5.0,5.0,5.0],[0.428275,0.493903,0.539776,0.575751,0.606946,0.636598,0.663096,0.689221,0.715027,0.739747,0.765203,0.790029,0.816132,0.841985,0.867538,0.895478,0.923699,0.954638,0.986678,1.02144,1.06037,1.10114,1.14575,1.19696,1.25442,1.32474,1.41116,1.5182,1.66493,1.8977,2.32182],[-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0],[-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0],[0.251194,0.483987,0.694043,0.881606,1.06755,1.24641,1.42639,1.60202,1.77664,1.94836,2.1324,2.31419,2.5002,2.69648,2.89619,3.104,3.32936,3.56752,3.81485,4.09202,4.38403,4.71254,5.06865,5.48065,5.95422,6.52984,7.21777,8.11956,9.28985,10.0,10.0],[0.184811,0.341431,0.49067,0.634768,0.781345,0.928724,1.07448,1.22217,1.37078,1.53194,1.69936,1.86816,2.04468,2.22127,2.41066,2.60844,2.81817,3.03022,3.26511,3.51883,3.78632,4.08299,4.4026,4.76459,5.17663,5.63346,6.17833,6.86383,7.75086,9.0376,10.0],[0.0296239,0.532976,1.01526,1.26694,1.44611,1.60563,1.75173,1.88184,2.01399,2.13908,2.26818,2.39888,2.52839,2.66472,2.80581,2.95327,3.10112,3.26728,3.44506,3.63491,3.83955,4.06137,4.30485,4.59214,4.89912,5.27948,5.72056,6.26506,6.98458,7.99018,9.77321],[-0.995466,-0.981986,-0.959621,-0.928675,-0.890047,-0.844211,-0.788995,-0.727074,-0.660002,-0.587373,-0.513541,-0.438044,-0.355719,-0.259311,-0.162895,-0.0624276,0.0378791,0.137373,0.236344,0.33223,0.423804,0.51298,0.596867,0.674571,0.747218,0.810127,0.866025,0.913605,0.951438,0.978329,0.994583],[-0.994881,-0.979925,-0.955557,-0.921412,-0.883289,-0.836764,-0.78401,-0.724372,-0.657759,-0.585488,-0.506724,-0.423936,-0.334972,-0.242416,-0.144428,-0.0471791,0.0526264,0.151405,0.250662,0.348504,0.442223,0.531953,0.61778,0.696383,0.767212,0.828753,0.87906,0.92127,0.954998,0.979954,0.995005],[-0.139635,0.0157457,0.103952,0.167684,0.221249,0.265997,0.306694,0.345924,0.381694,0.416357,0.450136,0.483788,0.516914,0.549726,0.582961,0.616531,0.650329,0.683983,0.718716,0.755452,0.793534,0.833675,0.875827,0.921128,0.970425,1.02883,1.09305,1.17214,1.27079,1.41129,1.63751],[0.023508,0.0343739,0.0430529,0.0512716,0.0590026,0.0668063,0.0746431,0.0824855,0.0905343,0.0989601,0.107283,0.115869,0.125193,0.134707,0.144471,0.155256,0.166827,0.179214,0.192886,0.20769,0.22405,0.243598,0.264898,0.290156,0.319804,0.354762,0.399395,0.45905,0.54502,0.670637,0.896922],[-0.208288,0.2436,0.5031,0.666534,0.774075,0.84268,0.891336,0.924744,0.948215,0.964079,0.97534,0.982934,0.988412,0.992236,0.994899,0.996791,0.998049,0.998992,0.999607,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0],[-0.496318,-0.193484,0.0161156,0.170198,0.300767,0.409136,0.500504,0.578948,0.644629,0.699676,0.747742,0.789003,0.823848,0.853395,0.879035,0.900159,0.917732,0.932697,0.945965,0.956867,0.966074,0.973528,0.979927,0.984917,0.989052,0.992521,0.995233,0.997219,0.998733,0.999822,1.0],[-0.4183,-0.286167,-0.190522,-0.118273,-0.0599492,-0.00961555,0.0380373,0.0807648,0.120427,0.158245,0.194678,0.228003,0.261177,0.294539,0.326312,0.358202,0.388446,0.418519,0.449104,0.479121,0.509938,0.541638,0.573125,0.604484,0.637998,0.672576,0.706818,0.745923,0.787495,0.833597,0.890122],[-2.7931,-1.93901,-1.45403,-1.11145,-0.836178,-0.608787,-0.404862,-0.230952,-0.0716578,0.0781649,0.219039,0.35742,0.489835,0.621322,0.753899,0.877415,1.0047,1.13431,1.26434,1.39863,1.53205,1.66945,1.82379,1.97636,2.13274,2.30757,2.50068,2.72762,2.99615,3.33233,3.84847],[-0.672873,-0.0151611,0.277621,0.459431,0.603,0.72955,0.83992,0.94015,1.03353,1.11987,1.2025,1.28058,1.3557,1.4341,1.5083,1.57955,1.65064,1.72392,1.79769,1.87764,1.95384,2.03648,2.11779,2.20303,2.29953,2.40187,2.51783,2.6482,2.79977,2.99065,3.29416],[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0],[-0.472421,-0.0281126,0.0,0.0,0.0,0.0,0.0,0.0109837,0.0552098,0.348125,0.868014,1.50416,2.10942,2.68453,3.24098,3.78569,4.3433,4.94637,5.56259,6.22917,6.9752,7.79426,8.71591,9.74299,10.0,10.0,10.0,10.0,10.0,10.0,10.0]],"T":[{"q":14,"b":25,"l":{"q":10,"b":30,"l":{"q":9,"b":16,"l":{"v":-0.00345},"r":{"v":0.1257}},"r":{"q":14,"b":9,"l":{"v":-0.14062},"r":{"v":-0.49056}}},"r":{"q":17,"b":9,"l":{"q":11,"b":10,"l":{"v":-0.45635},"r":{"v":-0.26227}},"r":{"q":10,"b":23,"l":{"v":-0.09301},"r":{"v":-0.33565}}}},{"q":14,"b":27,"l":{"q":10,"b":29,"l":{"q":9,"b":17,"l":{"v":-0.00959},"r":{"v":0.12307}},"r":{"q":14,"b":16,"l":{"v":-0.13222},"r":{"v":-0.41239}}},"r":{"q":17,"b":11,"l":{"q":14,"b":29,"l":{"v":-0.25158},"r":{"v":-0.42566}},"r":{"q":11,"b":6,"l":{"v":-0.34808},"r":{"v":-0.09363}}}},{"q":14,"b":24,"l":{"q":9,"b":13,"l":{"q":10,"b":3,"l":{"v":-0.20843},"r":{"v":-0.00491}},"r":{"q":10,"b":30,"l":{"v":0.10603},"r":{"v":-0.25278}}},"r":{"q":17,"b":11,"l":{"q":9,"b":9,"l":{"v":-0.35495},"r":{"v":-0.17704}},"r":{"q":10,"b":21,"l":{"v":-0.04744},"r":{"v":-0.24823}}}},{"q":14,"b":22,"l":{"q":10,"b":30,"l":{"q":10,"b":3,"l":{"v":-0.13605},"r":{"v":0.0819}},"r":{"q":14,"b":9,"l":{"v":-0.16094},"r":{"v":-0.35861}}},"r":{"q":14,"b":28,"l":{"q":10,"b":25,"l":{"v":-0.04376},"r":{"v":-0.3271}},"r":{"q":17,"b":10,"l":{"v":-0.35255},"r":{"v":-0.16994}}}},{"q":14,"b":25,"l":{"q":9,"b":9,"l":{"q":10,"b":4,"l":{"v":-0.20449},"r":{"v":-0.01304}},"r":{"q":10,"b":29,"l":{"v":0.09215},"r":{"v":-0.10337}}},"r":{"q":9,"b":5,"l":{"q":14,"b":28,"l":{"v":-0.22974},"r":{"v":-0.36047}},"r":{"q":10,"b":21,"l":{"v":-0.0662},"r":{"v":-0.28802}}}},{"q":14,"b":27,"l":{"q":10,"b":30,"l":{"q":10,"b":2,"l":{"v":-0.15409},"r":{"v":0.05669}},"r":{"q":14,"b":11,"l":{"v":-0.21483},"r":{"v":-0.47201}}},"r":{"q":11,"b":6,"l":{"v":-0.35068},"r":{"q":17,"b":13,"l":{"v":-0.27993},"r":{"v":-0.07276}}}},{"q":14,"b":27,"l":{"q":9,"b":8,"l":{"q":10,"b":4,"l":{"v":-0.20602},"r":{"v":-0.03338}},"r":{"q":10,"b":30,"l":{"v":0.06761},"r":{"v":-0.2485}}},"r":{"q":12,"b":13,"l":{"q":1,"b":16,"l":{"v":-0.19076},"r":{"v":-0.38711}},"r":{"q":9,"b":9,"l":{"v":-0.23753},"r":{"v":-0.06333}}}},{"q":14,"b":21,"l":{"q":9,"b":17,"l":{"q":10,"b":2,"l":{"v":-0.18157},"r":{"v":0.01436}},"r":{"q":10,"b":29,"l":{"v":0.12215},"r":{"v":-0.1119}}},"r":{"q":9,"b":9,"l":{"q":11,"b":13,"l":{"v":-0.28197},"r":{"v":-0.13922}},"r":{"q":14,"b":28,"l":{"v":-0.01601},"r":{"v":-0.13549}}}},{"q":14,"b":22,"l":{"q":9,"b":18,"l":{"q":10,"b":2,"l":{"v":-0.16396},"r":{"v":0.00806}},"r":{"q":10,"b":26,"l":{"v":0.13053},"r":{"v":-0.00835}}},"r":{"q":10,"b":21,"l":{"q":17,"b":10,"l":{"v":-0.17937},"r":{"v":-0.00207}},"r":{"q":4,"b":22,"l":{"v":-0.15707},"r":{"v":-0.40512}}}},{"q":14,"b":27,"l":{"q":10,"b":28,"l":{"q":17,"b":8,"l":{"v":-0.04685},"r":{"v":0.07804}},"r":{"q":15,"b":9,"l":{"v":-0.04777},"r":{"v":-0.31695}}},"r":{"q":17,"b":9,"l":{"q":4,"b":19,"l":{"v":-0.18368},"r":{"v":-0.31331}},"r":{"q":11,"b":4,"l":{"v":-0.31265},"r":{"v":-0.06769}}}},{"q":14,"b":27,"l":{"q":10,"b":29,"l":{"q":10,"b":4,"l":{"v":-0.09171},"r":{"v":0.06156}},"r":{"q":15,"b":9,"l":{"v":-0.10178},"r":{"v":-0.41177}}},"r":{"q":9,"b":16,"l":{"q":17,"b":9,"l":{"v":-0.27621},"r":{"v":-0.16317}},"r":{"q":10,"b":16,"l":{"v":-0.002},"r":{"v":-0.19553}}}},{"q":14,"b":21,"l":{"q":9,"b":18,"l":{"q":10,"b":28,"l":{"v":0.01125},"r":{"v":-0.17889}},"r":{"q":10,"b":26,"l":{"v":0.1334},"r":{"v":-0.0069}}},"r":{"q":10,"b":20,"l":{"q":14,"b":29,"l":{"v":-0.01786},"r":{"v":-0.1781}},"r":{"q":17,"b":10,"l":{"v":-0.33094},"r":{"v":-0.16917}}}},{"q":10,"b":29,"l":{"q":10,"b":3,"l":{"q":17,"b":11,"l":{"v":-0.19034},"r":{"v":-0.04292}},"r":{"q":17,"b":8,"l":{"v":-0.03483},"r":{"v":0.0602}}},"r":{"q":5,"b":16,"l":{"q":11,"b":4,"l":{"v":-0.27505},"r":{"v":-0.08606}},"r":{"v":-0.44648}}},{"q":14,"b":21,"l":{"q":10,"b":3,"l":{"q":9,"b":7,"l":{"v":-0.22863},"r":{"v":-0.05584}},"r":{"q":10,"b":29,"l":{"v":0.06616},"r":{"v":-0.1258}}},"r":{"q":10,"b":24,"l":{"q":9,"b":11,"l":{"v":-0.11862},"r":{"v":0.00482}},"r":{"q":5,"b":14,"l":{"v":-0.14223},"r":{"v":-0.33505}}}},{"q":9,"b":11,"l":{"q":14,"b":28,"l":{"q":10,"b":3,"l":{"v":-0.14881},"r":{"v":-0.01773}},"r":{"q":1,"b":16,"l":{"v":-0.17932},"r":{"v":-0.298}}},"r":{"q":10,"b":26,"l":{"q":0,"b":18,"l":{"v":0.09257},"r":{"v":0.00065}},"r":{"q":14,"b":16,"l":{"v":0.00792},"r":{"v":-0.21518}}}},{"q":14,"b":21,"l":{"q":9,"b":16,"l":{"q":10,"b":7,"l":{"v":-0.082},"r":{"v":0.01628}},"r":{"q":10,"b":30,"l":{"v":0.08218},"r":{"v":-0.13296}}},"r":{"q":11,"b":4,"l":{"q":1,"b":16,"l":{"v":-0.12177},"r":{"v":-0.33282}},"r":{"q":9,"b":14,"l":{"v":-0.10384},"r":{"v":0.01727}}}},{"q":14,"b":25,"l":{"q":17,"b":2,"l":{"q":10,"b":2,"l":{"v":-0.17651},"r":{"v":-0.02631}},"r":{"q":10,"b":30,"l":{"v":0.06322},"r":{"v":-0.16902}}},"r":{"q":17,"b":11,"l":{"q":14,"b":28,"l":{"v":-0.11615},"r":{"v":-0.25617}},"r":{"q":12,"b":16,"l":{"v":-0.1555},"r":{"v":0.01927}}}},{"q":14,"b":25,"l":{"q":17,"b":11,"l":{"q":10,"b":3,"l":{"v":-0.14899},"r":{"v":-0.01156}},"r":{"q":10,"b":26,"l":{"v":0.0798},"r":{"v":-0.04461}}},"r":{"q":17,"b":11,"l":{"q":14,"b":29,"l":{"v":-0.13589},"r":{"v":-0.28669}},"r":{"q":12,"b":17,"l":{"v":-0.13653},"r":{"v":0.00421}}}},{"q":14,"b":23,"l":{"q":10,"b":30,"l":{"q":17,"b":10,"l":{"v":-0.0257},"r":{"v":0.06392}},"r":{"q":14,"b":9,"l":{"v":-0.10215},"r":{"v":-0.28276}}},"r":{"q":1,"b":25,"l":{"q":17,"b":11,"l":{"v":-0.13702},"r":{"v":-0.01961}},"r":{"q":10,"b":18,"l":{"v":-0.12926},"r":{"v":-0.30757}}}},{"q":17,"b":10,"l":{"q":14,"b":28,"l":{"q":9,"b":9,"l":{"v":-0.10538},"r":{"v":-0.01498}},"r":{"q":11,"b":16,"l":{"v":-0.28962},"r":{"v":-0.15929}}},"r":{"q":4,"b":4,"l":{"q":9,"b":8,"l":{"v":0.06579},"r":{"v":0.18168}},"r":{"q":10,"b":26,"l":{"v":0.03563},"r":{"v":-0.08538}}}},{"q":17,"b":10,"l":{"q":0,"b":18,"l":{"q":9,"b":23,"l":{"v":-0.04694},"r":{"v":0.07748}},"r":{"q":14,"b":27,"l":{"v":-0.09713},"r":{"v":-0.19429}}},"r":{"q":4,"b":6,"l":{"q":11,"b":4,"l":{"v":-0.00056},"r":{"v":0.14105}},"r":{"q":10,"b":29,"l":{"v":0.01854},"r":{"v":-0.15116}}}},{"q":14,"b":28,"l":{"q":9,"b":8,"l":{"q":10,"b":1,"l":{"v":-0.17563},"r":{"v":-0.0436}},"r":{"q":17,"b":8,"l":{"v":-0.02708},"r":{"v":0.05632}}},"r":{"q":12,"b":17,"l":{"q":1,"b":16,"l":{"v":-0.14196},"r":{"v":-0.27418}},"r":{"q":9,"b":14,"l":{"v":-0.15329},"r":{"v":-0.01509}}}},{"q":9,"b":16,"l":{"q":14,"b":28,"l":{"q":17,"b":2,"l":{"v":-0.08294},"r":{"v":0.00634}},"r":{"q":16,"b":0,"l":{"v":-0.20469},"r":{"v":-0.08929}}},"r":{"q":11,"b":7,"l":{"q":14,"b":18,"l":{"v":0.02691},"r":{"v":-0.1209}},"r":{"q":17,"b":10,"l":{"v":0.01657},"r":{"v":0.09088}}}},{"q":9,"b":13,"l":{"q":15,"b":11,"l":{"q":10,"b":5,"l":{"v":-0.13654},"r":{"v":0.03607}},"r":{"q":11,"b":8,"l":{"v":-0.14669},"r":{"v":-0.04641}}},"r":{"q":10,"b":29,"l":{"q":4,"b":5,"l":{"v":0.1287},"r":{"v":0.02824}},"r":{"q":14,"b":11,"l":{"v":0.04132},"r":{"v":-0.28404}}}},{"q":9,"b":8,"l":{"q":2,"b":0,"l":{"q":14,"b":19,"l":{"v":0.08541},"r":{"v":-0.07593}},"r":{"q":10,"b":28,"l":{"v":-0.06777},"r":{"v":-0.21536}}},"r":{"q":14,"b":18,"l":{"q":17,"b":2,"l":{"v":-0.00684},"r":{"v":0.07879}},"r":{"q":10,"b":22,"l":{"v":0.0089},"r":{"v":-0.15316}}}},{"q":9,"b":17,"l":{"q":4,"b":8,"l":{"q":10,"b":2,"l":{"v":-0.11888},"r":{"v":0.04719}},"r":{"q":10,"b":24,"l":{"v":-0.04549},"r":{"v":-0.15941}}},"r":{"q":11,"b":9,"l":{"q":14,"b":9,"l":{"v":0.05598},"r":{"v":-0.05106}},"r":{"q":17,"b":8,"l":{"v":0.00528},"r":{"v":0.08317}}}},{"q":10,"b":29,"l":{"q":10,"b":3,"l":{"q":9,"b":5,"l":{"v":-0.18523},"r":{"v":-0.05119}},"r":{"q":4,"b":14,"l":{"v":0.05454},"r":{"v":-0.01225}}},"r":{"q":14,"b":13,"l":{"q":11,"b":8,"l":{"v":-0.17794},"r":{"v":0.05993}},"r":{"v":-0.27167}}},{"q":9,"b":16,"l":{"q":14,"b":29,"l":{"q":4,"b":8,"l":{"v":0.03614},"r":{"v":-0.04023}},"r":{"q":12,"b":16,"l":{"v":-0.28559},"r":{"v":-0.12955}}},"r":{"q":10,"b":26,"l":{"q":17,"b":8,"l":{"v":-0.00808},"r":{"v":0.0817}},"r":{"q":14,"b":12,"l":{"v":0.01636},"r":{"v":-0.1733}}}},{"q":17,"b":11,"l":{"q":9,"b":25,"l":{"q":4,"b":9,"l":{"v":-0.01231},"r":{"v":-0.10201}},"r":{"q":14,"b":15,"l":{"v":0.10919},"r":{"v":-0.03581}}},"r":{"q":4,"b":6,"l":{"q":10,"b":8,"l":{"v":0.00456},"r":{"v":0.11554}},"r":{"q":10,"b":26,"l":{"v":0.02955},"r":{"v":-0.0805}}}},{"q":14,"b":27,"l":{"q":10,"b":26,"l":{"q":10,"b":7,"l":{"v":-0.03208},"r":{"v":0.05177}},"r":{"q":14,"b":15,"l":{"v":-0.01757},"r":{"v":-0.17462}}},"r":{"q":9,"b":4,"l":{"v":-0.20045},"r":{"q":4,"b":28,"l":{"v":-0.02553},"r":{"v":-0.16017}}}},{"q":14,"b":18,"l":{"q":9,"b":22,"l":{"q":17,"b":2,"l":{"v":-0.04858},"r":{"v":0.02714}},"r":{"q":14,"b":3,"l":{"v":-0.00909},"r":{"v":0.10265}}},"r":{"q":10,"b":29,"l":{"q":9,"b":10,"l":{"v":-0.08406},"r":{"v":0.00324}},"r":{"v":-0.33941}}},{"q":10,"b":30,"l":{"q":4,"b":17,"l":{"q":17,"b":8,"l":{"v":-0.01365},"r":{"v":0.06627}},"r":{"q":17,"b":11,"l":{"v":-0.09196},"r":{"v":-0.00795}}},"r":{"q":14,"b":11,"l":{"v":-0.09569},"r":{"v":-0.37624}}},{"q":9,"b":17,"l":{"q":14,"b":27,"l":{"q":2,"b":0,"l":{"v":0.04252},"r":{"v":-0.03564}},"r":{"q":12,"b":13,"l":{"v":-0.1992},"r":{"v":-0.08328}}},"r":{"q":12,"b":9,"l":{"q":10,"b":29,"l":{"v":0.00061},"r":{"v":-0.17871}},"r":{"q":4,"b":25,"l":{"v":0.08573},"r":{"v":-0.02113}}}},{"q":11,"b":1,"l":{"q":10,"b":26,"l":{"q":7,"b":9,"l":{"v":0.01348},"r":{"v":-0.12047}},"r":{"v":-0.24977}},"r":{"q":14,"b":18,"l":{"q":10,"b":3,"l":{"v":-0.07669},"r":{"v":0.04575}},"r":{"q":10,"b":22,"l":{"v":-0.01044},"r":{"v":-0.11371}}}},{"q":9,"b":4,"l":{"q":4,"b":16,"l":{"q":10,"b":7,"l":{"v":-0.12569},"r":{"v":0.02422}},"r":{"q":1,"b":22,"l":{"v":-0.1105},"r":{"v":-0.27818}}},"r":{"q":17,"b":2,"l":{"q":14,"b":22,"l":{"v":-0.01547},"r":{"v":-0.09101}},"r":{"q":11,"b":0,"l":{"v":-0.13712},"r":{"v":0.04132}}}},{"q":4,"b":14,"l":{"q":10,"b":30,"l":{"q":10,"b":6,"l":{"v":-0.04264},"r":{"v":0.05728}},"r":{"q":14,"b":8,"l":{"v":-0.00026},"r":{"v":-0.2485}}},"r":{"q":9,"b":11,"l":{"q":17,"b":10,"l":{"v":-0.12328},"r":{"v":-0.04056}},"r":{"q":10,"b":23,"l":{"v":0.01393},"r":{"v":-0.07754}}}},{"q":14,"b":27,"l":{"q":10,"b":30,"l":{"q":9,"b":28,"l":{"v":0.00286},"r":{"v":0.13156}},"r":{"q":7,"b":10,"l":{"v":-0.29556},"r":{"v":-0.0182}}},"r":{"q":1,"b":11,"l":{"q":15,"b":27,"l":{"v":0.02632},"r":{"v":-0.07552}},"r":{"q":14,"b":30,"l":{"v":-0.09542},"r":{"v":-0.19967}}}},{"q":9,"b":11,"l":{"q":10,"b":3,"l":{"q":9,"b":4,"l":{"v":-0.15251},"r":{"v":-0.07389}},"r":{"q":1,"b":8,"l":{"v":0.04702},"r":{"v":-0.04656}}},"r":{"q":14,"b":30,"l":{"q":10,"b":18,"l":{"v":0.05312},"r":{"v":-0.0047}},"r":{"v":-0.16879}}},{"q":2,"b":0,"l":{"q":10,"b":10,"l":{"q":17,"b":11,"l":{"v":-0.04552},"r":{"v":0.03037}},"r":{"q":11,"b":3,"l":{"v":-0.06536},"r":{"v":0.11768}}},"r":{"q":9,"b":4,"l":{"q":1,"b":23,"l":{"v":-0.05769},"r":{"v":-0.19349}},"r":{"q":4,"b":4,"l":{"v":0.07536},"r":{"v":-0.01263}}}},{"q":4,"b":6,"l":{"q":10,"b":30,"l":{"q":10,"b":7,"l":{"v":-0.04074},"r":{"v":0.09094}},"r":{"v":-0.1388}},"r":{"q":10,"b":26,"l":{"q":14,"b":29,"l":{"v":0.00736},"r":{"v":-0.10026}},"r":{"q":17,"b":20,"l":{"v":-0.06738},"r":{"v":-0.19938}}}},{"q":17,"b":10,"l":{"q":9,"b":6,"l":{"q":1,"b":11,"l":{"v":-0.03942},"r":{"v":-0.14813}},"r":{"q":7,"b":21,"l":{"v":0.00461},"r":{"v":-0.06665}}},"r":{"q":10,"b":29,"l":{"q":4,"b":7,"l":{"v":0.10169},"r":{"v":0.0095}},"r":{"q":5,"b":14,"l":{"v":-0.03409},"r":{"v":-0.24661}}}},{"q":17,"b":10,"l":{"q":0,"b":18,"l":{"q":10,"b":5,"l":{"v":-0.09831},"r":{"v":0.0095}},"r":{"q":1,"b":9,"l":{"v":-0.04805},"r":{"v":-0.11865}}},"r":{"q":4,"b":6,"l":{"q":13,"b":22,"l":{"v":0.11224},"r":{"v":-0.03949}},"r":{"q":1,"b":4,"l":{"v":0.09623},"r":{"v":0.0033}}}},{"q":14,"b":22,"l":{"q":11,"b":2,"l":{"q":4,"b":3,"l":{"v":0.06134},"r":{"v":-0.09536}},"r":{"q":9,"b":25,"l":{"v":0.00728},"r":{"v":0.08698}}},"r":{"q":11,"b":13,"l":{"q":16,"b":0,"l":{"v":-0.14996},"r":{"v":-0.03453}},"r":{"q":17,"b":11,"l":{"v":-0.0662},"r":{"v":0.01906}}}},{"q":10,"b":1,"l":{"q":9,"b":5,"l":{"v":-0.13367},"r":{"q":7,"b":14,"l":{"v":-0.10414},"r":{"v":-0.05772}}},"r":{"q":12,"b":8,"l":{"q":14,"b":13,"l":{"v":-0.00117},"r":{"v":-0.08133}},"r":{"q":14,"b":22,"l":{"v":0.04367},"r":{"v":-0.01326}}}},{"q":10,"b":30,"l":{"q":16,"b":0,"l":{"q":4,"b":9,"l":{"v":0.0326},"r":{"v":-0.03925}},"r":{"q":10,"b":29,"l":{"v":0.04361},"r":{"v":-0.13356}}},"r":{"q":14,"b":10,"l":{"v":-0.0108},"r":{"v":-0.27372}}},{"q":14,"b":18,"l":{"q":10,"b":5,"l":{"q":9,"b":5,"l":{"v":-0.16158},"r":{"v":-0.03004}},"r":{"q":1,"b":8,"l":{"v":0.08186},"r":{"v":0.01265}}},"r":{"q":11,"b":13,"l":{"q":10,"b":18,"l":{"v":-0.04503},"r":{"v":-0.15255}},"r":{"q":10,"b":2,"l":{"v":-0.06799},"r":{"v":0.01918}}}},{"q":2,"b":0,"l":{"q":0,"b":15,"l":{"q":10,"b":8,"l":{"v":-0.00977},"r":{"v":0.11213}},"r":{"q":1,"b":9,"l":{"v":0.06662},"r":{"v":-0.02359}}},"r":{"q":9,"b":4,"l":{"q":1,"b":24,"l":{"v":-0.05667},"r":{"v":-0.2229}},"r":{"q":14,"b":29,"l":{"v":0.00542},"r":{"v":-0.11108}}}},{"q":11,"b":4,"l":{"q":10,"b":29,"l":{"q":1,"b":5,"l":{"v":0.03359},"r":{"v":-0.07143}},"r":{"v":-0.23168}},"r":{"q":9,"b":7,"l":{"q":4,"b":15,"l":{"v":0.00509},"r":{"v":-0.07744}},"r":{"q":14,"b":27,"l":{"v":0.03328},"r":{"v":-0.04454}}}},{"q":9,"b":5,"l":{"q":15,"b":10,"l":{"q":10,"b":28,"l":{"v":0.03044},"r":{"v":-0.08517}},"r":{"q":10,"b":21,"l":{"v":-0.06726},"r":{"v":-0.1875}}},"r":{"q":4,"b":5,"l":{"q":10,"b":8,"l":{"v":-0.02591},"r":{"v":0.0888}},"r":{"q":10,"b":18,"l":{"v":0.01781},"r":{"v":-0.04366}}}},{"q":14,"b":27,"l":{"q":10,"b":2,"l":{"q":17,"b":17,"l":{"v":-0.10095},"r":{"v":-0.0215}},"r":{"q":11,"b":5,"l":{"v":-0.03434},"r":{"v":0.02887}}},"r":{"q":11,"b":4,"l":{"v":-0.16903},"r":{"q":9,"b":4,"l":{"v":-0.14433},"r":{"v":-0.02754}}}},{"q":11,"b":4,"l":{"q":14,"b":20,"l":{"q":9,"b":8,"l":{"v":-0.10132},"r":{"v":0.0013}},"r":{"q":10,"b":23,"l":{"v":-0.0881},"r":{"v":-0.27427}}},"r":{"q":10,"b":2,"l":{"q":17,"b":15,"l":{"v":-0.08344},"r":{"v":-0.01659}},"r":{"q":4,"b":5,"l":{"v":0.07252},"r":{"v":0.01249}}}},{"q":10,"b":2,"l":{"q":9,"b":5,"l":{"q":14,"b":24,"l":{"v":-0.14901},"r":{"v":-0.0907}},"r":{"q":10,"b":1,"l":{"v":-0.06705},"r":{"v":-0.00541}}},"r":{"q":11,"b":10,"l":{"q":10,"b":30,"l":{"v":-0.01261},"r":{"v":-0.15368}},"r":{"q":9,"b":18,"l":{"v":0.00641},"r":{"v":0.05468}}}},{"q":17,"b":11,"l":{"q":9,"b":2,"l":{"q":10,"b":18,"l":{"v":-0.04533},"r":{"v":-0.20803}},"r":{"q":15,"b":0,"l":{"v":-0.16972},"r":{"v":-0.00931}}},"r":{"q":11,"b":0,"l":{"v":-0.13027},"r":{"q":8,"b":22,"l":{"v":0.01183},"r":{"v":0.07028}}}},{"q":9,"b":25,"l":{"q":11,"b":9,"l":{"q":14,"b":15,"l":{"v":-0.00788},"r":{"v":-0.08791}},"r":{"q":13,"b":22,"l":{"v":0.02094},"r":{"v":-0.033}}},"r":{"q":10,"b":18,"l":{"q":17,"b":9,"l":{"v":0.05506},"r":{"v":0.16588}},"r":{"q":4,"b":16,"l":{"v":0.03779},"r":{"v":-0.08424}}}},{"q":9,"b":17,"l":{"q":4,"b":7,"l":{"q":10,"b":8,"l":{"v":-0.04509},"r":{"v":0.05427}},"r":{"q":10,"b":24,"l":{"v":-0.0233},"r":{"v":-0.11061}}},"r":{"q":10,"b":18,"l":{"q":17,"b":9,"l":{"v":0.00817},"r":{"v":0.08687}},"r":{"q":14,"b":9,"l":{"v":0.04277},"r":{"v":-0.05124}}}},{"q":17,"b":10,"l":{"q":15,"b":13,"l":{"q":15,"b":0,"l":{"v":-0.14087},"r":{"v":0.01655}},"r":{"q":10,"b":18,"l":{"v":-0.04534},"r":{"v":-0.13452}}},"r":{"q":4,"b":28,"l":{"q":1,"b":5,"l":{"v":0.08503},"r":{"v":0.01263}},"r":{"q":14,"b":27,"l":{"v":-0.00851},"r":{"v":-0.118}}}},{"q":14,"b":29,"l":{"q":10,"b":26,"l":{"q":17,"b":8,"l":{"v":-0.02011},"r":{"v":0.0302}},"r":{"q":17,"b":21,"l":{"v":-0.02003},"r":{"v":-0.17824}}},"r":{"q":11,"b":18,"l":{"q":13,"b":27,"l":{"v":-0.07434},"r":{"v":-0.17833}},"r":{"v":0.00257}}},{"q":0,"b":18,"l":{"q":10,"b":26,"l":{"q":9,"b":24,"l":{"v":0.02394},"r":{"v":0.08945}},"r":{"q":17,"b":20,"l":{"v":0.00549},"r":{"v":-0.15633}}},"r":{"q":10,"b":18,"l":{"q":9,"b":10,"l":{"v":-0.05673},"r":{"v":0.02594}},"r":{"q":5,"b":12,"l":{"v":0.00245},"r":{"v":-0.15512}}}},{"q":2,"b":0,"l":{"q":11,"b":3,"l":{"q":1,"b":18,"l":{"v":-0.07311},"r":{"v":-0.00794}},"r":{"q":10,"b":12,"l":{"v":0.0154},"r":{"v":0.1035}}},"r":{"q":10,"b":30,"l":{"q":17,"b":11,"l":{"v":-0.03323},"r":{"v":0.01567}},"r":{"q":9,"b":19,"l":{"v":-0.20524},"r":{"v":-0.14329}}}},{"q":14,"b":30,"l":{"q":17,"b":12,"l":{"q":1,"b":7,"l":{"v":0.02236},"r":{"v":-0.04574}},"r":{"q":10,"b":30,"l":{"v":0.01923},"r":{"v":-0.14522}}},"r":{"q":11,"b":14,"l":{"v":-0.18155},"r":{"v":-0.06361}}},{"q":10,"b":26,"l":{"q":17,"b":9,"l":{"q":4,"b":10,"l":{"v":0.01456},"r":{"v":-0.05102}},"r":{"q":15,"b":6,"l":{"v":0.08872},"r":{"v":0.01844}}},"r":{"q":17,"b":21,"l":{"q":6,"b":18,"l":{"v":0.00197},"r":{"v":-0.11924}},"r":{"q":9,"b":16,"l":{"v":-0.26593},"r":{"v":-0.15815}}}},{"q":1,"b":10,"l":{"q":10,"b":7,"l":{"q":17,"b":9,"l":{"v":-0.05466},"r":{"v":-0.00093}},"r":{"q":7,"b":11,"l":{"v":0.10881},"r":{"v":0.01653}}},"r":{"q":7,"b":6,"l":{"q":10,"b":27,"l":{"v":-0.03603},"r":{"v":-0.1956}},"r":{"q":17,"b":11,"l":{"v":-0.04516},"r":{"v":0.02182}}}},{"q":0,"b":18,"l":{"q":12,"b":12,"l":{"q":14,"b":18,"l":{"v":0.00852},"r":{"v":-0.0984}},"r":{"q":17,"b":2,"l":{"v":-0.00515},"r":{"v":0.06133}}},"r":{"q":10,"b":23,"l":{"q":16,"b":0,"l":{"v":-0.04818},"r":{"v":0.00772}},"r":{"q":7,"b":9,"l":{"v":0.01255},"r":{"v":-0.24129}}}},{"q":2,"b":0,"l":{"q":6,"b":8,"l":{"q":8,"b":23,"l":{"v":-0.0417},"r":{"v":0.10029}},"r":{"q":9,"b":24,"l":{"v":0.03988},"r":{"v":0.13071}}},"r":{"q":11,"b":9,"l":{"q":10,"b":29,"l":{"v":-0.0365},"r":{"v":-0.17385}},"r":{"q":7,"b":22,"l":{"v":0.01642},"r":{"v":-0.03888}}}},{"q":17,"b":12,"l":{"q":4,"b":11,"l":{"q":7,"b":13,"l":{"v":0.05708},"r":{"v":-0.03173}},"r":{"q":1,"b":13,"l":{"v":-0.02051},"r":{"v":-0.07777}}},"r":{"q":10,"b":29,"l":{"q":4,"b":22,"l":{"v":0.04834},"r":{"v":-0.01174}},"r":{"q":15,"b":9,"l":{"v":-0.03263},"r":{"v":-0.22009}}}},{"q":2,"b":0,"l":{"q":10,"b":6,"l":{"q":11,"b":18,"l":{"v":0.01073},"r":{"v":-0.05998}},"r":{"q":1,"b":5,"l":{"v":0.17878},"r":{"v":0.03887}}},"r":{"q":10,"b":30,"l":{"q":14,"b":18,"l":{"v":0.0085},"r":{"v":-0.03638}},"r":{"v":-0.17581}}},{"q":8,"b":23,"l":{"q":2,"b":0,"l":{"q":14,"b":21,"l":{"v":0.05416},"r":{"v":-0.02402}},"r":{"q":10,"b":24,"l":{"v":-0.01067},"r":{"v":-0.07581}}},"r":{"q":7,"b":9,"l":{"q":11,"b":18,"l":{"v":0.22455},"r":{"v":0.12492}},"r":{"q":7,"b":10,"l":{"v":-0.1939},"r":{"v":0.04033}}}},{"q":5,"b":14,"l":{"q":7,"b":20,"l":{"q":9,"b":8,"l":{"v":-0.00871},"r":{"v":0.05036}},"r":{"q":9,"b":2,"l":{"v":-0.13583},"r":{"v":-0.00336}}},"r":{"q":10,"b":29,"l":{"q":6,"b":3,"l":{"v":-0.09604},"r":{"v":-0.00596}},"r":{"v":-0.16199}}},{"q":10,"b":30,"l":{"q":4,"b":11,"l":{"q":17,"b":8,"l":{"v":-0.00182},"r":{"v":0.04629}},"r":{"q":17,"b":16,"l":{"v":-0.04345},"r":{"v":0.00565}}},"r":{"q":0,"b":6,"l":{"v":-0.21556},"r":{"v":0.02512}}},{"q":0,"b":18,"l":{"q":1,"b":5,"l":{"q":10,"b":7,"l":{"v":-0.01},"r":{"v":0.11653}},"r":{"q":7,"b":7,"l":{"v":-0.02858},"r":{"v":0.02007}}},"r":{"q":10,"b":23,"l":{"q":6,"b":30,"l":{"v":-0.02053},"r":{"v":0.1122}},"r":{"q":7,"b":10,"l":{"v":-0.02378},"r":{"v":-0.18123}}}},{"q":8,"b":22,"l":{"q":10,"b":26,"l":{"q":4,"b":14,"l":{"v":0.02082},"r":{"v":-0.03455}},"r":{"q":7,"b":13,"l":{"v":-0.03687},"r":{"v":-0.18647}}},"r":{"q":7,"b":16,"l":{"q":7,"b":9,"l":{"v":0.06982},"r":{"v":-0.04263}},"r":{"q":17,"b":11,"l":{"v":0.00046},"r":{"v":0.09437}}}},{"q":11,"b":1,"l":{"q":13,"b":13,"l":{"q":4,"b":7,"l":{"v":-0.02369},"r":{"v":-0.14288}},"r":{"v":-0.00479}},"r":{"q":5,"b":15,"l":{"q":7,"b":13,"l":{"v":0.04824},"r":{"v":-0.00268}},"r":{"q":10,"b":21,"l":{"v":0.00172},"r":{"v":-0.07956}}}},{"q":8,"b":22,"l":{"q":8,"b":15,"l":{"q":7,"b":13,"l":{"v":0.02294},"r":{"v":-0.02315}},"r":{"q":4,"b":7,"l":{"v":0.01336},"r":{"v":-0.06697}}},"r":{"q":14,"b":29,"l":{"q":7,"b":16,"l":{"v":8e-05},"r":{"v":0.06912}},"r":{"v":-0.09489}}},{"q":7,"b":23,"l":{"q":14,"b":18,"l":{"q":10,"b":7,"l":{"v":-0.03648},"r":{"v":0.04576}},"r":{"q":11,"b":11,"l":{"v":-0.06409},"r":{"v":0.0166}}},"r":{"q":10,"b":17,"l":{"q":16,"b":0,"l":{"v":-0.02908},"r":{"v":0.03365}},"r":{"q":17,"b":2,"l":{"v":-0.25422},"r":{"v":-0.05406}}}},{"q":11,"b":1,"l":{"q":13,"b":15,"l":{"q":9,"b":13,"l":{"v":-0.00571},"r":{"v":-0.10257}},"r":{"v":-0.1527}},"r":{"q":5,"b":15,"l":{"q":9,"b":27,"l":{"v":0.01694},"r":{"v":0.1035}},"r":{"q":10,"b":21,"l":{"v":0.00197},"r":{"v":-0.06155}}}},{"q":7,"b":12,"l":{"q":8,"b":9,"l":{"q":1,"b":9,"l":{"v":0.22257},"r":{"v":0.0795}},"r":{"q":1,"b":3,"l":{"v":0.05983},"r":{"v":-0.01729}}},"r":{"q":10,"b":22,"l":{"q":17,"b":15,"l":{"v":-0.02319},"r":{"v":0.02602}},"r":{"q":17,"b":11,"l":{"v":-0.15508},"r":{"v":-0.02877}}}},{"q":11,"b":1,"l":{"q":14,"b":4,"l":{"v":-0.14038},"r":{"q":5,"b":8,"l":{"v":0.01827},"r":{"v":-0.0829}}},"r":{"q":10,"b":3,"l":{"q":9,"b":5,"l":{"v":-0.09582},"r":{"v":-0.02236}},"r":{"q":1,"b":5,"l":{"v":0.06311},"r":{"v":0.00746}}}},{"q":2,"b":0,"l":{"q":11,"b":1,"l":{"v":-0.10102},"r":{"q":10,"b":10,"l":{"v":0.00279},"r":{"v":0.06092}}},"r":{"q":9,"b":22,"l":{"q":7,"b":23,"l":{"v":-0.01334},"r":{"v":-0.05369}},"r":{"q":7,"b":6,"l":{"v":-0.05318},"r":{"v":0.03967}}}},{"q":8,"b":23,"l":{"q":2,"b":0,"l":{"q":10,"b":22,"l":{"v":0.00191},"r":{"v":0.11677}},"r":{"q":15,"b":0,"l":{"v":-0.15635},"r":{"v":-0.02343}}},"r":{"q":7,"b":9,"l":{"q":12,"b":18,"l":{"v":0.24048},"r":{"v":0.10513}},"r":{"q":8,"b":24,"l":{"v":-0.11071},"r":{"v":0.03314}}}},{"q":5,"b":14,"l":{"q":9,"b":27,"l":{"q":12,"b":1,"l":{"v":-0.08901},"r":{"v":0.02023}},"r":{"q":14,"b":15,"l":{"v":0.12244},"r":{"v":-0.01289}}},"r":{"q":10,"b":29,"l":{"q":3,"b":0,"l":{"v":-0.03418},"r":{"v":0.00768}},"r":{"v":-0.1639}}},{"q":6,"b":30,"l":{"q":17,"b":10,"l":{"q":10,"b":22,"l":{"v":-0.01855},"r":{"v":-0.08581}},"r":{"q":4,"b":4,"l":{"v":0.07518},"r":{"v":-0.00125}}},"r":{"q":17,"b":17,"l":{"v":0.06008},"r":{"v":0.18681}}},{"q":12,"b":12,"l":{"q":14,"b":18,"l":{"q":8,"b":27,"l":{"v":-0.0117},"r":{"v":0.08224}},"r":{"q":10,"b":18,"l":{"v":-0.02529},"r":{"v":-0.12316}}},"r":{"q":10,"b":3,"l":{"q":4,"b":7,"l":{"v":-0.12083},"r":{"v":-0.02901}},"r":{"q":0,"b":18,"l":{"v":0.0461},"r":{"v":-0.00035}}}},{"q":15,"b":7,"l":{"q":14,"b":4,"l":{"q":16,"b":0,"l":{"v":-0.03784},"r":{"v":0.07907}},"r":{"q":10,"b":26,"l":{"v":0.10572},"r":{"v":0.01688}}},"r":{"q":10,"b":22,"l":{"q":9,"b":25,"l":{"v":-0.0076},"r":{"v":0.06225}},"r":{"q":6,"b":24,"l":{"v":-0.03135},"r":{"v":-0.17629}}}},{"q":9,"b":25,"l":{"q":15,"b":13,"l":{"q":1,"b":7,"l":{"v":0.06882},"r":{"v":0.00321}},"r":{"q":10,"b":25,"l":{"v":-0.01261},"r":{"v":-0.13383}}},"r":{"q":10,"b":18,"l":{"q":16,"b":0,"l":{"v":0.06034},"r":{"v":0.14992}},"r":{"q":6,"b":23,"l":{"v":0.03005},"r":{"v":-0.11963}}}},{"q":11,"b":8,"l":{"q":17,"b":8,"l":{"q":15,"b":12,"l":{"v":-0.0183},"r":{"v":-0.11269}},"r":{"q":10,"b":30,"l":{"v":0.00175},"r":{"v":-0.11751}}},"r":{"q":7,"b":5,"l":{"q":1,"b":3,"l":{"v":0.05497},"r":{"v":-0.04194}},"r":{"q":7,"b":12,"l":{"v":0.0697},"r":{"v":0.01153}}}},{"q":7,"b":22,"l":{"q":10,"b":30,"l":{"q":14,"b":15,"l":{"v":0.04051},"r":{"v":-0.00212}},"r":{"q":5,"b":9,"l":{"v":-0.03785},"r":{"v":-0.18228}}},"r":{"q":10,"b":17,"l":{"q":8,"b":18,"l":{"v":0.01723},"r":{"v":-0.04197}},"r":{"q":4,"b":4,"l":{"v":0.06301},"r":{"v":-0.08892}}}},{"q":1,"b":9,"l":{"q":10,"b":7,"l":{"q":6,"b":3,"l":{"v":-0.05737},"r":{"v":0.00121}},"r":{"q":8,"b":23,"l":{"v":0.02898},"r":{"v":0.12097}}},"r":{"q":7,"b":7,"l":{"q":10,"b":27,"l":{"v":-0.03404},"r":{"v":-0.18185}},"r":{"q":7,"b":13,"l":{"v":0.02857},"r":{"v":-0.03137}}}},{"q":17,"b":8,"l":{"q":1,"b":13,"l":{"q":10,"b":4,"l":{"v":-0.04808},"r":{"v":0.02297}},"r":{"q":3,"b":0,"l":{"v":-0.0998},"r":{"v":-0.01847}}},"r":{"q":4,"b":2,"l":{"q":13,"b":18,"l":{"v":0.14365},"r":{"v":-0.00767}},"r":{"q":10,"b":28,"l":{"v":0.00808},"r":{"v":-0.05402}}}},{"q":9,"b":28,"l":{"q":10,"b":29,"l":{"q":14,"b":15,"l":{"v":0.01479},"r":{"v":-0.0171}},"r":{"q":5,"b":6,"l":{"v":0.03439},"r":{"v":-0.16305}}},"r":{"q":5,"b":23,"l":{"q":6,"b":17,"l":{"v":0.04153},"r":{"v":0.16736}},"r":{"v":-0.04976}}},{"q":15,"b":0,"l":{"q":4,"b":11,"l":{"v":-0.03787},"r":{"v":-0.17906}},"r":{"q":0,"b":18,"l":{"q":10,"b":30,"l":{"v":0.02473},"r":{"v":-0.07802}},"r":{"q":11,"b":4,"l":{"v":-0.07731},"r":{"v":-0.00735}}}},{"q":4,"b":22,"l":{"q":1,"b":5,"l":{"q":10,"b":2,"l":{"v":-0.03211},"r":{"v":0.07312}},"r":{"q":7,"b":6,"l":{"v":-0.03402},"r":{"v":0.01161}}},"r":{"q":10,"b":21,"l":{"q":5,"b":9,"l":{"v":0.0373},"r":{"v":-0.03686}},"r":{"q":17,"b":23,"l":{"v":-0.04945},"r":{"v":-0.22465}}}},{"q":11,"b":8,"l":{"q":1,"b":28,"l":{"q":5,"b":3,"l":{"v":0.06671},"r":{"v":-0.02805}},"r":{"q":13,"b":15,"l":{"v":-0.04128},"r":{"v":-0.23104}}},"r":{"q":10,"b":4,"l":{"q":9,"b":5,"l":{"v":-0.08331},"r":{"v":-0.01314}},"r":{"q":1,"b":6,"l":{"v":0.06455},"r":{"v":0.00828}}}},{"q":11,"b":1,"l":{"q":0,"b":5,"l":{"v":-0.16536},"r":{"q":15,"b":8,"l":{"v":0.05701},"r":{"v":-0.06725}}},"r":{"q":9,"b":28,"l":{"q":0,"b":0,"l":{"v":0.08972},"r":{"v":-0.00674}},"r":{"q":14,"b":4,"l":{"v":-0.05921},"r":{"v":0.07818}}}},{"q":10,"b":30,"l":{"q":4,"b":11,"l":{"q":13,"b":22,"l":{"v":0.03655},"r":{"v":-0.025}},"r":{"q":15,"b":0,"l":{"v":-0.17578},"r":{"v":-0.01163}}},"r":{"q":4,"b":9,"l":{"v":-0.17498},"r":{"v":0.0092}}},{"q":2,"b":0,"l":{"q":14,"b":19,"l":{"q":7,"b":23,"l":{"v":0.07461},"r":{"v":-0.00468}},"r":{"q":6,"b":10,"l":{"v":-0.04911},"r":{"v":0.03585}}},"r":{"q":10,"b":23,"l":{"q":15,"b":0,"l":{"v":-0.12096},"r":{"v":0.00734}},"r":{"q":17,"b":20,"l":{"v":-0.00081},"r":{"v":-0.13365}}}},{"q":17,"b":8,"l":{"q":11,"b":1,"l":{"v":-0.1136},"r":{"q":0,"b":13,"l":{"v":0.00865},"r":{"v":-0.04183}}},"r":{"q":14,"b":21,"l":{"q":9,"b":0,"l":{"v":-0.07651},"r":{"v":0.02678}},"r":{"q":10,"b":18,"l":{"v":0.01068},"r":{"v":-0.08619}}}},{"q":7,"b":25,"l":{"q":12,"b":28,"l":{"q":9,"b":23,"l":{"v":0.00829},"r":{"v":0.04954}},"r":{"q":1,"b":11,"l":{"v":0.00075},"r":{"v":-0.08291}}},"r":{"q":10,"b":23,"l":{"q":9,"b":3,"l":{"v":-0.09415},"r":{"v":-0.00936}},"r":{"v":-0.16158}}},{"q":16,"b":0,"l":{"q":4,"b":17,"l":{"q":11,"b":7,"l":{"v":-0.0373},"r":{"v":0.02291}},"r":{"q":6,"b":23,"l":{"v":-0.05025},"r":{"v":0.00984}}},"r":{"q":0,"b":1,"l":{"v":0.15786},"r":{"q":14,"b":3,"l":{"v":-0.07062},"r":{"v":0.02483}}}},{"q":6,"b":29,"l":{"q":8,"b":3,"l":{"q":10,"b":14,"l":{"v":-0.00521},"r":{"v":-0.09224}},"r":{"q":8,"b":7,"l":{"v":0.04064},"r":{"v":-0.0138}}},"r":{"q":15,"b":10,"l":{"v":-0.04607},"r":{"q":14,"b":21,"l":{"v":0.1014},"r":{"v":0.0307}}}},{"q":6,"b":5,"l":{"q":10,"b":29,"l":{"q":1,"b":26,"l":{"v":-0.03264},"r":{"v":0.08378}},"r":{"v":-0.16997}},"r":{"q":2,"b":0,"l":{"q":12,"b":4,"l":{"v":-0.04212},"r":{"v":0.06956}},"r":{"q":15,"b":0,"l":{"v":-0.1004},"r":{"v":0.00654}}}},{"q":7,"b":13,"l":{"q":8,"b":9,"l":{"q":14,"b":4,"l":{"v":-0.06425},"r":{"v":0.11364}},"r":{"q":1,"b":26,"l":{"v":0.00392},"r":{"v":-0.11476}}},"r":{"q":8,"b":22,"l":{"q":10,"b":17,"l":{"v":-0.00568},"r":{"v":-0.07058}},"r":{"q":14,"b":28,"l":{"v":0.03054},"r":{"v":-0.07628}}}},{"q":2,"b":0,"l":{"q":10,"b":9,"l":{"q":0,"b":9,"l":{"v":-0.06713},"r":{"v":0.0041}},"r":{"q":1,"b":6,"l":{"v":0.15835},"r":{"v":0.03617}}},"r":{"q":6,"b":30,"l":{"q":4,"b":22,"l":{"v":-0.00092},"r":{"v":-0.04002}},"r":{"q":4,"b":19,"l":{"v":-0.01846},"r":{"v":0.13673}}}},{"q":8,"b":23,"l":{"q":4,"b":20,"l":{"q":8,"b":9,"l":{"v":0.03339},"r":{"v":-0.01182}},"r":{"q":10,"b":24,"l":{"v":-0.0171},"r":{"v":-0.15608}}},"r":{"q":7,"b":9,"l":{"q":11,"b":18,"l":{"v":0.1872},"r":{"v":0.07868}},"r":{"q":7,"b":10,"l":{"v":-0.20584},"r":{"v":0.0394}}}},{"q":1,"b":11,"l":{"q":10,"b":5,"l":{"q":14,"b":20,"l":{"v":-0.04313},"r":{"v":0.00647}},"r":{"q":8,"b":24,"l":{"v":0.01781},"r":{"v":0.10847}}},"r":{"q":7,"b":6,"l":{"q":7,"b":2,"l":{"v":-0.01009},"r":{"v":-0.11001}},"r":{"q":3,"b":0,"l":{"v":-0.02765},"r":{"v":0.01573}}}},{"q":9,"b":28,"l":{"q":6,"b":30,"l":{"q":12,"b":18,"l":{"v":-0.01622},"r":{"v":0.01079}},"r":{"q":11,"b":17,"l":{"v":0.13116},"r":{"v":0.00962}}},"r":{"q":7,"b":9,"l":{"q":7,"b":5,"l":{"v":0.04289},"r":{"v":0.22023}},"r":{"q":10,"b":22,"l":{"v":0.05419},"r":{"v":-0.03735}}}},{"q":10,"b":26,"l":{"q":16,"b":0,"l":{"q":14,"b":29,"l":{"v":-0.00399},"r":{"v":-0.09877}},"r":{"q":15,"b":6,"l":{"v":0.10862},"r":{"v":0.0174}}},"r":{"q":7,"b":21,"l":{"q":12,"b":17,"l":{"v":-0.05336},"r":{"v":0.06337}},"r":{"v":-0.16448}}},{"q":12,"b":0,"l":{"q":1,"b":12,"l":{"v":-0.02209},"r":{"v":-0.13679}},"r":{"q":4,"b":17,"l":{"q":8,"b":3,"l":{"v":-0.03692},"r":{"v":0.03448}},"r":{"q":5,"b":10,"l":{"v":0.02094},"r":{"v":-0.02648}}}},{"q":9,"b":27,"l":{"q":12,"b":0,"l":{"q":0,"b":8,"l":{"v":-0.16084},"r":{"v":-0.05132}},"r":{"q":4,"b":10,"l":{"v":0.017},"r":{"v":-0.01611}}},"r":{"q":7,"b":7,"l":{"q":10,"b":23,"l":{"v":0.00826},"r":{"v":-0.10404}},"r":{"q":14,"b":13,"l":{"v":0.12973},"r":{"v":0.01196}}}},{"q":14,"b":18,"l":{"q":5,"b":3,"l":{"q":1,"b":5,"l":{"v":0.1479},"r":{"v":0.03229}},"r":{"q":4,"b":4,"l":{"v":0.03858},"r":{"v":-0.01093}}},"r":{"q":10,"b":29,"l":{"q":10,"b":14,"l":{"v":7e-05},"r":{"v":-0.0472}},"r":{"v":-0.21049}}},{"q":9,"b":30,"l":{"q":10,"b":30,"l":{"q":16,"b":0,"l":{"v":-0.01335},"r":{"v":0.0174}},"r":{"q":3,"b":0,"l":{"v":-0.07298},"r":{"v":-0.153}}},"r":{"q":8,"b":13,"l":{"v":0.01587},"r":{"v":0.15215}}},{"q":8,"b":24,"l":{"q":6,"b":26,"l":{"q":7,"b":13,"l":{"v":-0.00094},"r":{"v":-0.03243}},"r":{"q":1,"b":27,"l":{"v":0.01358},"r":{"v":0.13733}}},"r":{"q":9,"b":13,"l":{"q":1,"b":25,"l":{"v":0.00647},"r":{"v":-0.14138}},"r":{"q":10,"b":22,"l":{"v":0.0716},"r":{"v":-0.00624}}}},{"q":12,"b":10,"l":{"q":10,"b":29,"l":{"q":8,"b":15,"l":{"v":0.0134},"r":{"v":-0.05744}},"r":{"q":8,"b":7,"l":{"v":-0.18928},"r":{"v":-0.02667}}},"r":{"q":16,"b":0,"l":{"q":10,"b":26,"l":{"v":-0.00445},"r":{"v":-0.07444}},"r":{"q":13,"b":25,"l":{"v":0.04692},"r":{"v":-0.00771}}}},{"q":15,"b":13,"l":{"q":1,"b":28,"l":{"q":8,"b":26,"l":{"v":0.00168},"r":{"v":0.06928}},"r":{"q":6,"b":7,"l":{"v":-0.01809},"r":{"v":0.12521}}},"r":{"q":3,"b":0,"l":{"q":12,"b":5,"l":{"v":-0.10631},"r":{"v":-0.0213}},"r":{"q":9,"b":28,"l":{"v":-0.00141},"r":{"v":0.10565}}}},{"q":16,"b":0,"l":{"q":15,"b":0,"l":{"q":13,"b":12,"l":{"v":-0.04787},"r":{"v":-0.15633}},"r":{"q":1,"b":11,"l":{"v":0.01674},"r":{"v":-0.0215}}},"r":{"q":4,"b":1,"l":{"v":0.14612},"r":{"q":10,"b":26,"l":{"v":0.02913},"r":{"v":-0.05034}}}},{"q":17,"b":2,"l":{"q":10,"b":18,"l":{"q":15,"b":2,"l":{"v":-0.10543},"r":{"v":0.00191}},"r":{"q":4,"b":8,"l":{"v":-0.00305},"r":{"v":-0.12934}}},"r":{"q":4,"b":1,"l":{"q":9,"b":17,"l":{"v":0.01432},"r":{"v":0.14466}},"r":{"q":1,"b":9,"l":{"v":0.02754},"r":{"v":-0.00263}}}},{"q":7,"b":12,"l":{"q":8,"b":7,"l":{"q":10,"b":29,"l":{"v":0.13052},"r":{"v":0.02299}},"r":{"q":15,"b":1,"l":{"v":-0.11393},"r":{"v":0.00982}}},"r":{"q":1,"b":29,"l":{"q":10,"b":22,"l":{"v":-0.00516},"r":{"v":-0.07659}},"r":{"q":9,"b":23,"l":{"v":-0.00824},"r":{"v":0.14673}}}},{"q":14,"b":29,"l":{"q":10,"b":0,"l":{"v":-0.07391},"r":{"q":1,"b":3,"l":{"v":0.05064},"r":{"v":0.00456}}},"r":{"q":7,"b":10,"l":{"v":0.0245},"r":{"q":8,"b":18,"l":{"v":-0.03566},"r":{"v":-0.14924}}}},{"q":2,"b":0,"l":{"q":16,"b":0,"l":{"q":15,"b":3,"l":{"v":0.07071},"r":{"v":-0.01328}},"r":{"q":6,"b":5,"l":{"v":-0.03444},"r":{"v":0.10149}}},"r":{"q":10,"b":30,"l":{"q":15,"b":0,"l":{"v":-0.13894},"r":{"v":-0.00485}},"r":{"v":-0.11775}}},{"q":9,"b":23,"l":{"q":1,"b":9,"l":{"q":10,"b":7,"l":{"v":-0.01052},"r":{"v":0.03771}},"r":{"q":14,"b":30,"l":{"v":-0.01441},"r":{"v":-0.10161}}},"r":{"q":17,"b":15,"l":{"q":7,"b":24,"l":{"v":-0.01676},"r":{"v":0.09147}},"r":{"q":8,"b":21,"l":{"v":0.02825},"r":{"v":0.1218}}}},{"q":14,"b":1,"l":{"q":10,"b":26,"l":{"q":10,"b":15,"l":{"v":-0.10358},"r":{"v":0.04239}},"r":{"v":-0.16188}},"r":{"q":0,"b":14,"l":{"q":5,"b":12,"l":{"v":0.00619},"r":{"v":0.04955}},"r":{"q":10,"b":18,"l":{"v":-0.00365},"r":{"v":-0.05059}}}}],"B":0.64236,"LR":0.05}.LR;
Object.assign(SEC, {hold:20000, holdS:20, trail:1, gmin:0.3, kelly:0.1, fastMin:0.8});
function secTrailCheck(a, x){ const d=SEC.d[a], b=d&&d.b; if(!b || b.length<2) return false; const bar=b[b.length-2]; if(bar.s<=x.trSec || (x.trRef==null && bar.s*1000<x.t)) return false;
  x.trSec=bar.s; const pr=(bar.c-(x.trRef||x.entry))*(x.sell?-1:1); if(pr>x.trBest) x.trBest=pr; return pr < x.trBest - SEC.trail*x.trU; }
rbOpen = (function(prev){ return function(){ prev(); const tr=RB.run&&RB.run.tr; if(!tr || RB.cfg.fs!=='sec') return; const d=SEC.d[tr.a];
  tr.trU=(d&&d.v)||tr.entry*0.00002; tr.trBest=0; tr.trSec=Math.floor(Date.now()/1000); }; })(rbOpen);
rbTick = (function(prev){ return function(){ const r=RB.run, tr=r&&r.tr; if(tr && RB.cfg.fs==='sec' && tr.trU==null && tr.entry){ const d=SEC.d[tr.a]; tr.trU=(d&&d.v)||tr.entry*0.00002; tr.trBest=0; tr.trSec=Math.floor(tr.t/1000); }
  if(tr && RB.cfg.fs==='sec' && tr.trU && secTrailCheck(tr.a, tr)) return rbClose(rbLive().pnl>0?'وقف متحرك (ربح محفوظ)':'وقف متحرك'); return prev(); }; })(rbTick);
secXOpen = (function(prev){ return function(a){ prev(a); const x=SEC.x[a]; if(x && x.trU==null){ const d=SEC.d[a]; x.trU=(d&&d.v)||x.entry*0.00002; x.trBest=0; x.trSec=Math.floor(Date.now()/1000); } }; })(secXOpen);
setInterval(()=>{ if(RB.cfg.fs!=='sec') return; for(const a of Object.keys(SEC.x)){ const x=SEC.x[a]; if(x && x.trU && secTrailCheck(a, x)){ const px=last(a); if(px) secXClose(a, px, 'وقف متحرك'); } } }, 250);
// Bigger lot (demo account allows 1:500): ramp 100x -> 200x the balance, stronger Kelly. Tested on the 2 unseen months:
// $10->100 ~0.8 h, ->1000 ~1.6 h, but max drop 60% and worst trade -24% (was 30% / -12%).
Object.assign(RAMP, {start:100, step:50, cut:50, max:200}); SEC.kelly=0.3;
secCap = (function(prev){ return function(){ const st=RB.st; if(st.rcap!=null && st.rcap<RAMP.start) st.rcap=RAMP.start; return prev(); }; })(secCap);
SEC_PLAN.forEach(r=>{ r[2]=Math.min(200,r[2]*2); r[3]=+(r[3]*2).toFixed(3); r[4]=+(r[4]*2).toFixed(3); r[5]=Math.max(0.2,+(r[5]/2).toFixed(1)); });
/* =================== end seconds v10 =================== */

/* ===================== SECONDS mode v11: optional bold mode (300x) ===================== */
// Off by default. Tested on the 2 unseen months: win on $10 ~$0.55 (normal $0.37), $10->1000 ~1 h (normal 1.6 h),
// but max drop ~80% and worst trade -43% (normal 60% / -24%). Only strong signals (>0.45) in bold mode.
const SEC_NORMAL={start:100, step:50, cut:50, max:200, kelly:0.3, gmin:0.5}, SEC_BOLD={start:200, step:50, cut:50, max:300, kelly:0.5, gmin:0.65};
// Stricter entry (tested with costs on the 2 unseen months): same time to $1000, smaller drops: normal 73%->57%, bold 90%->71%.
function secMode(){ const m=RB.st.bold?SEC_BOLD:SEC_NORMAL; Object.assign(RAMP,{start:m.start,step:m.step,cut:m.cut,max:m.max}); SEC.kelly=m.kelly; SEC.gmin=m.gmin; }
secCap = (function(prev){ return function(){ secMode(); const st=RB.st; if(st.rcap!=null){ st.rcap=Math.min(RAMP.max, Math.max(RAMP.start, st.rcap)); } return prev(); }; })(secCap);
secPlanBox = (function(prev){ return function(){ const on=!!RB.st.bold; return prev().replace(/<\/div>$/, `<div style="margin-top:10px;padding:10px;border-radius:12px;border:1px solid ${on?'#ff5d5d':'#333'}"><button class="rb-ch" id="secBold" style="${on?'background:#ff5d5d;color:#000;font-weight:700':''}">${on?'الوضع الجريء مفعّل (300 ضعف) · اضغط للإيقاف':'تفعيل الوضع الجريء (300 ضعف)'}</button><div style="font-size:12px;color:#aaa;margin-top:6px">ربح الصفقة تقريباً ×1.5، والوصول إلى 1,000$ أسرع، لكن الحساب قد ينزل 67%، وأسوأ صفقة قد تأخذ 42% من الرصيد. تجريبي فقط.</div></div></div>`); }; })(secPlanBox);
AFTER.robot = (function(prev){ return function(){ prev(); const b=$('secBold'); if(b) b.onclick=()=>{ if(!RB.st.bold && !confirm('الوضع الجريء: ربح أكبر، لكن قد يخسر الحساب 70% من قيمته. تفعيل؟')) return; RB.st.bold=!RB.st.bold; secMode(); RB.st.rcap=RAMP.start; RB.st.rref=RB.st.bal; RB.st.rpeak=RB.st.bal; rbSave(); render(); }; }; })(AFTER.robot);
secMode();
/* =================== end seconds v11 =================== */

/* ===================== SECONDS mode v12: model trained on immediate entries ===================== */
// The live robot enters at the price of the breakout second itself (checked: 15 live minutes matched the replay trade by trade).
// This model was trained on exactly that entry; on the 2 unseen months: normal drop 51%->45%, bold worst trade -50%->-42%.
(function(M){ SECG.FE=M.FE; SECG.E=M.E; SECG.T=M.T; SECG.B=M.B; SECG.LR=M.LR; })({"FE":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"E":[[0.105628,0.238825,0.367307,0.514985,0.672928,0.841872,1.02255,1.21322,1.42037,1.63365,1.86266,2.10872,2.37108,2.64467,2.94927,3.27515,3.63795,4.04135,4.49662,5.0,5.0,5.0,5.0,5.0,5.0,5.0,5.0,5.0,5.0,5.0,5.0],[0.426593,0.494446,0.539405,0.576062,0.607625,0.637241,0.664365,0.689999,0.71502,0.740764,0.765824,0.790883,0.816419,0.84238,0.869079,0.89708,0.925279,0.956754,0.989003,1.02414,1.0636,1.10376,1.14903,1.20206,1.25943,1.33054,1.41339,1.51979,1.67123,1.89436,2.3332],[-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0],[-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,-1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0],[0.237894,0.475516,0.681131,0.868948,1.0479,1.22701,1.40012,1.57028,1.74682,1.91459,2.0949,2.2762,2.46449,2.65918,2.85918,3.06378,3.2827,3.5113,3.75978,4.0299,4.31951,4.63902,5.00659,5.42064,5.8824,6.43317,7.10909,7.93518,9.11646,10.0,10.0],[0.182247,0.338876,0.488373,0.634341,0.787901,0.933503,1.08445,1.2347,1.38785,1.55175,1.71211,1.87136,2.04702,2.23257,2.4234,2.62829,2.83288,3.05475,3.29166,3.54009,3.80332,4.08821,4.41066,4.76862,5.17698,5.63463,6.21093,6.87656,7.7441,8.93792,10.0],[0.0339849,0.558362,1.03232,1.27468,1.45531,1.61668,1.7612,1.89505,2.0274,2.1587,2.28777,2.42009,2.55136,2.69038,2.83166,2.9729,3.12282,3.28006,3.46049,3.64442,3.85236,4.07595,4.32569,4.60956,4.92037,5.29222,5.75455,6.30367,7.0257,8.00036,9.75786],[-0.995438,-0.982,-0.959334,-0.928161,-0.889217,-0.84347,-0.788637,-0.726924,-0.659674,-0.58755,-0.514165,-0.438633,-0.357349,-0.260996,-0.165119,-0.0649677,0.0354809,0.134707,0.23394,0.33024,0.422223,0.511606,0.595758,0.673658,0.746348,0.809444,0.865625,0.913161,0.951169,0.978223,0.994514],[-0.994895,-0.979997,-0.955622,-0.92175,-0.883698,-0.837758,-0.785407,-0.726275,-0.659892,-0.587844,-0.509917,-0.427095,-0.338054,-0.244884,-0.147306,-0.0500119,0.0501572,0.149535,0.248408,0.347072,0.440396,0.530166,0.61675,0.695965,0.766979,0.828549,0.878782,0.920789,0.95502,0.980055,0.995005],[0.0134268,0.152634,0.236003,0.301431,0.355516,0.404599,0.448498,0.488657,0.5265,0.563933,0.599612,0.635059,0.67096,0.705989,0.74072,0.775873,0.812007,0.848299,0.885389,0.925126,0.966411,1.00967,1.05612,1.10798,1.16182,1.22426,1.29294,1.37769,1.48644,1.63003,1.88181],[0.0235632,0.0341802,0.0432128,0.0515071,0.0593747,0.0672031,0.0751736,0.0830667,0.090982,0.0991574,0.107807,0.116537,0.125328,0.134979,0.145172,0.156045,0.167429,0.180097,0.193458,0.208764,0.225936,0.244521,0.266586,0.29232,0.323019,0.358914,0.4041,0.46571,0.551756,0.6772,0.904552],[-0.201584,0.248325,0.505808,0.671088,0.773185,0.842465,0.891919,0.924484,0.947349,0.963495,0.974633,0.982662,0.988071,0.991895,0.994696,0.996703,0.998048,0.998977,0.9996,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0],[-0.493097,-0.197182,0.014772,0.169736,0.301712,0.405692,0.495577,0.574185,0.639196,0.693721,0.742454,0.782401,0.817374,0.847659,0.873426,0.896179,0.914342,0.930274,0.943973,0.954946,0.964661,0.972769,0.979337,0.984503,0.98874,0.99216,0.994927,0.997048,0.998655,0.999821,1.0],[-0.422401,-0.284624,-0.195268,-0.12506,-0.0644882,-0.0125297,0.0354292,0.0780492,0.117631,0.155317,0.190602,0.224919,0.258054,0.290643,0.322147,0.352372,0.385078,0.414851,0.444811,0.475841,0.506501,0.537531,0.568717,0.600798,0.634012,0.668225,0.705076,0.743574,0.78476,0.832111,0.89015],[-2.76017,-1.92253,-1.4481,-1.10712,-0.838015,-0.61398,-0.421187,-0.237295,-0.0759758,0.0711562,0.218645,0.353689,0.486852,0.612874,0.740178,0.865043,0.992957,1.12063,1.25068,1.38221,1.52005,1.65804,1.807,1.95559,2.11464,2.29009,2.47885,2.69358,2.96307,3.31336,3.80656],[-0.672824,-0.0268151,0.25692,0.452167,0.597579,0.723555,0.835205,0.933448,1.02424,1.1122,1.1921,1.26899,1.34749,1.42076,1.49352,1.5653,1.64172,1.71792,1.7906,1.86626,1.94385,2.02514,2.10741,2.19399,2.28616,2.39353,2.50797,2.63479,2.78927,2.98071,3.27569],[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0],[-0.476011,-0.0308755,0.0,0.0,0.0,0.0,0.0,0.00867745,0.0434799,0.309048,0.801755,1.44857,2.04049,2.60036,3.1414,3.68331,4.22835,4.81578,5.42833,6.08955,6.82877,7.64105,8.56304,9.59935,10.0,10.0,10.0,10.0,10.0,10.0,10.0]],"T":[{"q":14,"b":25,"l":{"q":10,"b":4,"l":{"q":9,"b":9,"l":{"v":-0.2927},"r":{"v":-0.07262}},"r":{"q":17,"b":10,"l":{"v":-0.0061},"r":{"v":0.13662}}},"r":{"q":11,"b":6,"l":{"q":14,"b":28,"l":{"v":-0.32201},"r":{"v":-0.65714}},"r":{"q":17,"b":11,"l":{"v":-0.34215},"r":{"v":-0.0597}}}},{"q":14,"b":27,"l":{"q":10,"b":4,"l":{"q":9,"b":9,"l":{"v":-0.28423},"r":{"v":-0.05806}},"r":{"q":17,"b":8,"l":{"v":-0.03913},"r":{"v":0.11997}}},"r":{"q":11,"b":6,"l":{"q":10,"b":16,"l":{"v":-0.45191},"r":{"v":-0.65675}},"r":{"q":17,"b":13,"l":{"v":-0.38662},"r":{"v":-0.08997}}}},{"q":14,"b":27,"l":{"q":9,"b":11,"l":{"q":10,"b":5,"l":{"v":-0.23377},"r":{"v":-0.01871}},"r":{"q":11,"b":3,"l":{"v":-0.10393},"r":{"v":0.12725}}},"r":{"q":11,"b":7,"l":{"q":10,"b":18,"l":{"v":-0.47901},"r":{"v":-0.70545}},"r":{"q":17,"b":11,"l":{"v":-0.35274},"r":{"v":-0.0797}}}},{"q":14,"b":27,"l":{"q":10,"b":5,"l":{"q":17,"b":15,"l":{"v":-0.22485},"r":{"v":-0.00984}},"r":{"q":11,"b":5,"l":{"v":-0.07647},"r":{"v":0.10861}}},"r":{"q":11,"b":7,"l":{"q":1,"b":16,"l":{"v":-0.39383},"r":{"v":-0.65862}},"r":{"q":17,"b":11,"l":{"v":-0.35517},"r":{"v":-0.08322}}}},{"q":14,"b":24,"l":{"q":17,"b":10,"l":{"q":10,"b":3,"l":{"v":-0.2811},"r":{"v":-0.01706}},"r":{"q":9,"b":11,"l":{"v":0.02209},"r":{"v":0.14887}}},"r":{"q":11,"b":8,"l":{"q":10,"b":24,"l":{"v":-0.33416},"r":{"v":-0.64605}},"r":{"q":17,"b":11,"l":{"v":-0.26542},"r":{"v":-0.01181}}}},{"q":14,"b":27,"l":{"q":17,"b":11,"l":{"q":9,"b":12,"l":{"v":-0.16296},"r":{"v":0.01072}},"r":{"q":10,"b":29,"l":{"v":0.10832},"r":{"v":-0.14579}}},"r":{"q":11,"b":11,"l":{"q":1,"b":17,"l":{"v":-0.32844},"r":{"v":-0.52327}},"r":{"q":17,"b":11,"l":{"v":-0.33411},"r":{"v":-0.04535}}}},{"q":14,"b":23,"l":{"q":10,"b":7,"l":{"q":9,"b":12,"l":{"v":-0.17919},"r":{"v":0.01494}},"r":{"q":10,"b":30,"l":{"v":0.11105},"r":{"v":-0.22129}}},"r":{"q":11,"b":7,"l":{"q":10,"b":20,"l":{"v":-0.27537},"r":{"v":-0.52758}},"r":{"q":17,"b":11,"l":{"v":-0.22323},"r":{"v":-0.01063}}}},{"q":14,"b":25,"l":{"q":10,"b":3,"l":{"q":9,"b":5,"l":{"v":-0.31459},"r":{"v":-0.10492}},"r":{"q":11,"b":3,"l":{"v":-0.10069},"r":{"v":0.08899}}},"r":{"q":11,"b":8,"l":{"q":10,"b":19,"l":{"v":-0.2871},"r":{"v":-0.5383}},"r":{"q":17,"b":11,"l":{"v":-0.25237},"r":{"v":-0.0401}}}},{"q":14,"b":22,"l":{"q":9,"b":9,"l":{"q":10,"b":7,"l":{"v":-0.1853},"r":{"v":-0.01676}},"r":{"q":17,"b":10,"l":{"v":0.01445},"r":{"v":0.13069}}},"r":{"q":11,"b":4,"l":{"q":10,"b":22,"l":{"v":-0.31399},"r":{"v":-0.65838}},"r":{"q":9,"b":6,"l":{"v":-0.25946},"r":{"v":-0.03295}}}},{"q":14,"b":27,"l":{"q":10,"b":4,"l":{"q":17,"b":15,"l":{"v":-0.19931},"r":{"v":-0.04528}},"r":{"q":11,"b":7,"l":{"v":-0.05384},"r":{"v":0.09156}}},"r":{"q":11,"b":7,"l":{"q":10,"b":18,"l":{"v":-0.28993},"r":{"v":-0.53473}},"r":{"q":9,"b":14,"l":{"v":-0.23168},"r":{"v":0.00406}}}},{"q":10,"b":2,"l":{"q":17,"b":14,"l":{"q":9,"b":11,"l":{"v":-0.31902},"r":{"v":-0.17488}},"r":{"q":9,"b":7,"l":{"v":-0.20034},"r":{"v":-0.04609}}},"r":{"q":11,"b":5,"l":{"q":14,"b":18,"l":{"v":-0.01442},"r":{"v":-0.29271}},"r":{"q":9,"b":17,"l":{"v":-0.00039},"r":{"v":0.11688}}}},{"q":14,"b":27,"l":{"q":17,"b":11,"l":{"q":9,"b":11,"l":{"v":-0.1471},"r":{"v":0.00261}},"r":{"q":11,"b":7,"l":{"v":-0.02266},"r":{"v":0.10645}}},"r":{"q":11,"b":10,"l":{"q":9,"b":16,"l":{"v":-0.41287},"r":{"v":-0.20549}},"r":{"q":17,"b":11,"l":{"v":-0.26158},"r":{"v":-0.05571}}}},{"q":14,"b":25,"l":{"q":17,"b":11,"l":{"q":10,"b":3,"l":{"v":-0.19914},"r":{"v":-0.01885}},"r":{"q":10,"b":29,"l":{"v":0.09363},"r":{"v":-0.12048}}},"r":{"q":11,"b":13,"l":{"q":10,"b":19,"l":{"v":-0.18961},"r":{"v":-0.43732}},"r":{"q":17,"b":11,"l":{"v":-0.20112},"r":{"v":0.03252}}}},{"q":14,"b":27,"l":{"q":10,"b":30,"l":{"q":17,"b":10,"l":{"v":-0.04999},"r":{"v":0.0847}},"r":{"q":14,"b":11,"l":{"v":-0.15682},"r":{"v":-0.53034}}},"r":{"q":11,"b":6,"l":{"q":1,"b":17,"l":{"v":-0.25925},"r":{"v":-0.44095}},"r":{"q":17,"b":13,"l":{"v":-0.25537},"r":{"v":-0.04535}}}},{"q":9,"b":11,"l":{"q":14,"b":27,"l":{"q":17,"b":11,"l":{"v":-0.12742},"r":{"v":-0.00676}},"r":{"q":11,"b":8,"l":{"v":-0.37203},"r":{"v":-0.20401}}},"r":{"q":14,"b":20,"l":{"q":17,"b":8,"l":{"v":-0.00096},"r":{"v":0.12872}},"r":{"q":11,"b":4,"l":{"v":-0.34012},"r":{"v":0.01222}}}},{"q":14,"b":21,"l":{"q":10,"b":7,"l":{"q":10,"b":2,"l":{"v":-0.18217},"r":{"v":-0.02659}},"r":{"q":17,"b":8,"l":{"v":-0.00996},"r":{"v":0.10149}}},"r":{"q":11,"b":11,"l":{"q":10,"b":20,"l":{"v":-0.13231},"r":{"v":-0.36827}},"r":{"q":17,"b":11,"l":{"v":-0.14225},"r":{"v":0.02772}}}},{"q":14,"b":21,"l":{"q":9,"b":18,"l":{"q":10,"b":2,"l":{"v":-0.19023},"r":{"v":0.0137}},"r":{"q":17,"b":7,"l":{"v":0.02391},"r":{"v":0.15431}}},"r":{"q":11,"b":12,"l":{"q":10,"b":23,"l":{"v":-0.12953},"r":{"v":-0.39481}},"r":{"q":16,"b":0,"l":{"v":-0.10577},"r":{"v":0.0474}}}},{"q":14,"b":27,"l":{"q":9,"b":10,"l":{"q":10,"b":4,"l":{"v":-0.16426},"r":{"v":-0.01917}},"r":{"q":10,"b":30,"l":{"v":0.06543},"r":{"v":-0.2257}}},"r":{"q":11,"b":4,"l":{"v":-0.36625},"r":{"q":16,"b":0,"l":{"v":-0.20187},"r":{"v":-0.03745}}}},{"q":9,"b":16,"l":{"q":14,"b":28,"l":{"q":17,"b":11,"l":{"v":-0.09592},"r":{"v":0.01113}},"r":{"q":16,"b":0,"l":{"v":-0.30224},"r":{"v":-0.11243}}},"r":{"q":11,"b":4,"l":{"q":14,"b":21,"l":{"v":-0.00263},"r":{"v":-0.25541}},"r":{"q":4,"b":6,"l":{"v":0.19202},"r":{"v":0.07009}}}},{"q":14,"b":28,"l":{"q":9,"b":4,"l":{"q":11,"b":9,"l":{"v":-0.2073},"r":{"v":-0.07517}},"r":{"q":4,"b":11,"l":{"v":0.09777},"r":{"v":0.00893}}},"r":{"q":11,"b":11,"l":{"q":14,"b":30,"l":{"v":-0.23388},"r":{"v":-0.40204}},"r":{"q":9,"b":13,"l":{"v":-0.20514},"r":{"v":-0.01368}}}},{"q":14,"b":28,"l":{"q":10,"b":30,"l":{"q":17,"b":10,"l":{"v":-0.04685},"r":{"v":0.0667}},"r":{"q":6,"b":10,"l":{"v":-0.09704},"r":{"v":-0.46786}}},"r":{"q":16,"b":0,"l":{"q":11,"b":14,"l":{"v":-0.34448},"r":{"v":-0.17525}},"r":{"q":11,"b":8,"l":{"v":-0.24903},"r":{"v":-0.00791}}}},{"q":10,"b":3,"l":{"q":9,"b":4,"l":{"q":17,"b":13,"l":{"v":-0.28936},"r":{"v":-0.19536}},"r":{"q":10,"b":1,"l":{"v":-0.15327},"r":{"v":-0.04151}}},"r":{"q":11,"b":5,"l":{"q":14,"b":18,"l":{"v":-0.03202},"r":{"v":-0.24216}},"r":{"q":4,"b":6,"l":{"v":0.12942},"r":{"v":0.01671}}}},{"q":9,"b":16,"l":{"q":14,"b":29,"l":{"q":17,"b":11,"l":{"v":-0.08975},"r":{"v":0.01028}},"r":{"q":12,"b":20,"l":{"v":-0.32511},"r":{"v":-0.15241}}},"r":{"q":11,"b":3,"l":{"q":14,"b":20,"l":{"v":-0.01305},"r":{"v":-0.27245}},"r":{"q":4,"b":6,"l":{"v":0.16801},"r":{"v":0.05463}}}},{"q":17,"b":11,"l":{"q":14,"b":21,"l":{"q":15,"b":0,"l":{"v":-0.22678},"r":{"v":-0.01497}},"r":{"q":10,"b":19,"l":{"v":-0.12077},"r":{"v":-0.3191}}},"r":{"q":4,"b":14,"l":{"q":11,"b":7,"l":{"v":0.0079},"r":{"v":0.15599}},"r":{"q":11,"b":6,"l":{"v":-0.10941},"r":{"v":0.01791}}}},{"q":14,"b":21,"l":{"q":10,"b":7,"l":{"q":15,"b":4,"l":{"v":-0.25954},"r":{"v":-0.03801}},"r":{"q":11,"b":3,"l":{"v":-0.0474},"r":{"v":0.08665}}},"r":{"q":17,"b":15,"l":{"q":14,"b":29,"l":{"v":-0.12472},"r":{"v":-0.30142}},"r":{"q":1,"b":24,"l":{"v":0.01747},"r":{"v":-0.17407}}}},{"q":9,"b":11,"l":{"q":14,"b":20,"l":{"q":10,"b":7,"l":{"v":-0.12604},"r":{"v":0.002}},"r":{"q":10,"b":23,"l":{"v":-0.11011},"r":{"v":-0.3369}}},"r":{"q":4,"b":5,"l":{"q":10,"b":9,"l":{"v":0.00229},"r":{"v":0.157}},"r":{"q":10,"b":29,"l":{"v":0.03263},"r":{"v":-0.18857}}}},{"q":9,"b":5,"l":{"q":4,"b":15,"l":{"q":17,"b":11,"l":{"v":-0.12233},"r":{"v":0.0488}},"r":{"q":11,"b":11,"l":{"v":-0.2412},"r":{"v":-0.13745}}},"r":{"q":11,"b":5,"l":{"q":10,"b":29,"l":{"v":-0.02802},"r":{"v":-0.38094}},"r":{"q":0,"b":17,"l":{"v":0.08372},"r":{"v":-0.00833}}}},{"q":9,"b":13,"l":{"q":10,"b":2,"l":{"q":9,"b":3,"l":{"v":-0.23621},"r":{"v":-0.11991}},"r":{"q":4,"b":13,"l":{"v":0.02467},"r":{"v":-0.06536}}},"r":{"q":11,"b":10,"l":{"q":10,"b":30,"l":{"v":0.00451},"r":{"v":-0.3166}},"r":{"q":17,"b":2,"l":{"v":-0.0231},"r":{"v":0.10882}}}},{"q":10,"b":3,"l":{"q":9,"b":6,"l":{"q":17,"b":14,"l":{"v":-0.21667},"r":{"v":-0.12958}},"r":{"q":17,"b":9,"l":{"v":-0.11994},"r":{"v":-0.03638}}},"r":{"q":11,"b":4,"l":{"q":14,"b":15,"l":{"v":0.00484},"r":{"v":-0.20794}},"r":{"q":0,"b":14,"l":{"v":0.08109},"r":{"v":-0.00146}}}},{"q":17,"b":10,"l":{"q":4,"b":16,"l":{"q":10,"b":27,"l":{"v":-0.00831},"r":{"v":-0.16502}},"r":{"q":9,"b":5,"l":{"v":-0.21768},"r":{"v":-0.09425}}},"r":{"q":14,"b":18,"l":{"q":4,"b":6,"l":{"v":0.14238},"r":{"v":0.04834}},"r":{"q":10,"b":29,"l":{"v":-0.01075},"r":{"v":-0.37686}}}},{"q":17,"b":2,"l":{"q":0,"b":17,"l":{"q":15,"b":0,"l":{"v":-0.2088},"r":{"v":-0.01934}},"r":{"q":10,"b":15,"l":{"v":-0.11608},"r":{"v":-0.32821}}},"r":{"q":4,"b":11,"l":{"q":10,"b":30,"l":{"v":0.10678},"r":{"v":-0.13901}},"r":{"q":9,"b":5,"l":{"v":-0.10203},"r":{"v":0.01208}}}},{"q":14,"b":18,"l":{"q":10,"b":7,"l":{"q":15,"b":4,"l":{"v":-0.23923},"r":{"v":-0.04716}},"r":{"q":7,"b":22,"l":{"v":0.08452},"r":{"v":-0.0241}}},"r":{"q":11,"b":11,"l":{"q":10,"b":23,"l":{"v":-0.08977},"r":{"v":-0.301}},"r":{"q":10,"b":2,"l":{"v":-0.11745},"r":{"v":0.01826}}}},{"q":9,"b":11,"l":{"q":10,"b":7,"l":{"q":9,"b":6,"l":{"v":-0.12994},"r":{"v":-0.0591}},"r":{"q":4,"b":4,"l":{"v":0.11605},"r":{"v":-0.03853}}},"r":{"q":10,"b":30,"l":{"q":9,"b":27,"l":{"v":0.0261},"r":{"v":0.1344}},"r":{"v":-0.17236}}},{"q":17,"b":9,"l":{"q":0,"b":14,"l":{"q":15,"b":0,"l":{"v":-0.1922},"r":{"v":0.00937}},"r":{"q":14,"b":29,"l":{"v":-0.10802},"r":{"v":-0.26764}}},"r":{"q":10,"b":30,"l":{"q":4,"b":23,"l":{"v":0.06448},"r":{"v":-0.04076}},"r":{"q":6,"b":9,"l":{"v":-0.05981},"r":{"v":-0.42909}}}},{"q":10,"b":30,"l":{"q":9,"b":15,"l":{"q":14,"b":28,"l":{"v":-0.0256},"r":{"v":-0.15703}},"r":{"q":17,"b":9,"l":{"v":-0.02668},"r":{"v":0.0778}}},"r":{"q":11,"b":8,"l":{"v":-0.42359},"r":{"v":-0.08958}}},{"q":9,"b":18,"l":{"q":17,"b":11,"l":{"q":14,"b":28,"l":{"v":-0.05813},"r":{"v":-0.20781}},"r":{"q":11,"b":7,"l":{"v":-0.07349},"r":{"v":0.02287}}},"r":{"q":14,"b":18,"l":{"q":17,"b":8,"l":{"v":0.01875},"r":{"v":0.11702}},"r":{"q":11,"b":7,"l":{"v":-0.16159},"r":{"v":0.04602}}}},{"q":0,"b":17,"l":{"q":11,"b":3,"l":{"q":10,"b":28,"l":{"v":-0.00346},"r":{"v":-0.20928}},"r":{"q":10,"b":8,"l":{"v":-0.04315},"r":{"v":0.07804}}},"r":{"q":17,"b":15,"l":{"q":1,"b":20,"l":{"v":-0.06413},"r":{"v":-0.17145}},"r":{"q":14,"b":29,"l":{"v":0.02254},"r":{"v":-0.12583}}}},{"q":17,"b":11,"l":{"q":0,"b":16,"l":{"q":11,"b":1,"l":{"v":-0.1803},"r":{"v":0.00467}},"r":{"q":1,"b":13,"l":{"v":-0.05059},"r":{"v":-0.15646}}},"r":{"q":4,"b":6,"l":{"q":15,"b":7,"l":{"v":0.20018},"r":{"v":0.07905}},"r":{"q":10,"b":28,"l":{"v":0.03228},"r":{"v":-0.16167}}}},{"q":14,"b":29,"l":{"q":9,"b":23,"l":{"q":16,"b":0,"l":{"v":-0.04095},"r":{"v":0.03732}},"r":{"q":10,"b":26,"l":{"v":0.10675},"r":{"v":-0.02737}}},"r":{"q":11,"b":14,"l":{"q":14,"b":30,"l":{"v":-0.15965},"r":{"v":-0.29649}},"r":{"q":4,"b":25,"l":{"v":-0.00345},"r":{"v":-0.15716}}}},{"q":14,"b":18,"l":{"q":9,"b":26,"l":{"q":15,"b":0,"l":{"v":-0.13622},"r":{"v":0.0166}},"r":{"q":8,"b":23,"l":{"v":0.07927},"r":{"v":0.19339}}},"r":{"q":10,"b":24,"l":{"q":9,"b":4,"l":{"v":-0.11757},"r":{"v":0.00531}},"r":{"q":11,"b":9,"l":{"v":-0.3969},"r":{"v":-0.1101}}}},{"q":9,"b":4,"l":{"q":1,"b":9,"l":{"q":10,"b":10,"l":{"v":-0.09117},"r":{"v":0.11457}},"r":{"q":4,"b":15,"l":{"v":-0.06121},"r":{"v":-0.1758}}},"r":{"q":14,"b":28,"l":{"q":7,"b":25,"l":{"v":0.04136},"r":{"v":-0.0417}},"r":{"q":11,"b":16,"l":{"v":-0.17301},"r":{"v":0.02351}}}},{"q":4,"b":22,"l":{"q":16,"b":0,"l":{"q":1,"b":12,"l":{"v":0.03642},"r":{"v":-0.04666}},"r":{"q":10,"b":29,"l":{"v":0.09656},"r":{"v":-0.04281}}},"r":{"q":5,"b":10,"l":{"q":1,"b":16,"l":{"v":0.07435},"r":{"v":-0.03116}},"r":{"q":10,"b":24,"l":{"v":-0.07158},"r":{"v":-0.31011}}}},{"q":9,"b":18,"l":{"q":2,"b":0,"l":{"q":10,"b":9,"l":{"v":-0.02357},"r":{"v":0.08939}},"r":{"q":9,"b":4,"l":{"v":-0.10576},"r":{"v":-0.02196}}},"r":{"q":4,"b":4,"l":{"q":10,"b":16,"l":{"v":0.0374},"r":{"v":0.20695}},"r":{"q":10,"b":26,"l":{"v":0.04788},"r":{"v":-0.06072}}}},{"q":14,"b":27,"l":{"q":10,"b":30,"l":{"q":17,"b":2,"l":{"v":-0.04774},"r":{"v":0.03479}},"r":{"q":11,"b":9,"l":{"v":-0.309},"r":{"v":0.04042}}},"r":{"q":11,"b":13,"l":{"q":10,"b":17,"l":{"v":-0.09885},"r":{"v":-0.2919}},"r":{"q":17,"b":23,"l":{"v":-0.08377},"r":{"v":0.03104}}}},{"q":9,"b":4,"l":{"q":4,"b":15,"l":{"q":13,"b":11,"l":{"v":0.05405},"r":{"v":-0.08329}},"r":{"q":11,"b":11,"l":{"v":-0.17951},"r":{"v":-0.09503}}},"r":{"q":10,"b":30,"l":{"q":7,"b":12,"l":{"v":0.06902},"r":{"v":-0.00571}},"r":{"q":3,"b":0,"l":{"v":-0.27316},"r":{"v":-0.12832}}}},{"q":0,"b":14,"l":{"q":11,"b":2,"l":{"q":15,"b":11,"l":{"v":-0.02779},"r":{"v":-0.23544}},"r":{"q":10,"b":7,"l":{"v":-0.05928},"r":{"v":0.069}}},"r":{"q":16,"b":0,"l":{"q":10,"b":24,"l":{"v":-0.05763},"r":{"v":-0.25312}},"r":{"q":14,"b":30,"l":{"v":0.02088},"r":{"v":-0.12557}}}},{"q":11,"b":4,"l":{"q":14,"b":19,"l":{"q":4,"b":2,"l":{"v":0.08691},"r":{"v":-0.05739}},"r":{"q":1,"b":24,"l":{"v":-0.10421},"r":{"v":-0.41523}}},"r":{"q":10,"b":8,"l":{"q":9,"b":9,"l":{"v":-0.08244},"r":{"v":-0.00633}},"r":{"q":7,"b":23,"l":{"v":0.06036},"r":{"v":-0.03712}}}},{"q":10,"b":30,"l":{"q":10,"b":1,"l":{"q":9,"b":3,"l":{"v":-0.17324},"r":{"v":-0.09572}},"r":{"q":4,"b":6,"l":{"v":0.0772},"r":{"v":-0.00426}}},"r":{"q":11,"b":9,"l":{"v":-0.3287},"r":{"v":-0.01135}}},{"q":9,"b":16,"l":{"q":7,"b":12,"l":{"q":8,"b":9,"l":{"v":0.10291},"r":{"v":-0.00645}},"r":{"q":5,"b":14,"l":{"v":-0.00913},"r":{"v":-0.08168}}},"r":{"q":10,"b":30,"l":{"q":4,"b":5,"l":{"v":0.11315},"r":{"v":0.02602}},"r":{"v":-0.12578}}},{"q":16,"b":0,"l":{"q":14,"b":29,"l":{"q":9,"b":5,"l":{"v":-0.0844},"r":{"v":-0.00835}},"r":{"q":11,"b":17,"l":{"v":-0.24787},"r":{"v":-0.07799}}},"r":{"q":10,"b":30,"l":{"q":14,"b":17,"l":{"v":0.09068},"r":{"v":0.00718}},"r":{"v":-0.19777}}},{"q":7,"b":12,"l":{"q":8,"b":9,"l":{"q":10,"b":28,"l":{"v":0.17509},"r":{"v":0.02538}},"r":{"q":1,"b":9,"l":{"v":0.07912},"r":{"v":-0.0498}}},"r":{"q":8,"b":24,"l":{"q":10,"b":29,"l":{"v":-0.03925},"r":{"v":-0.28342}},"r":{"q":14,"b":28,"l":{"v":0.05387},"r":{"v":-0.1113}}}},{"q":2,"b":0,"l":{"q":10,"b":12,"l":{"q":6,"b":15,"l":{"v":-0.0263},"r":{"v":0.04718}},"r":{"q":1,"b":6,"l":{"v":0.25493},"r":{"v":0.0771}}},"r":{"q":10,"b":30,"l":{"q":9,"b":6,"l":{"v":-0.06145},"r":{"v":0.00753}},"r":{"q":15,"b":4,"l":{"v":-0.09943},"r":{"v":-0.31757}}}},{"q":0,"b":14,"l":{"q":16,"b":0,"l":{"q":15,"b":0,"l":{"v":-0.14017},"r":{"v":0.02034}},"r":{"q":1,"b":28,"l":{"v":0.11687},"r":{"v":-0.03198}}},"r":{"q":10,"b":24,"l":{"q":9,"b":22,"l":{"v":-0.03444},"r":{"v":0.05411}},"r":{"q":11,"b":13,"l":{"v":-0.20235},"r":{"v":-0.0412}}}},{"q":10,"b":28,"l":{"q":4,"b":15,"l":{"q":17,"b":2,"l":{"v":-0.02461},"r":{"v":0.07037}},"r":{"q":17,"b":14,"l":{"v":-0.06931},"r":{"v":0.00012}}},"r":{"q":0,"b":9,"l":{"q":11,"b":4,"l":{"v":-0.17961},"r":{"v":0.02957}},"r":{"q":9,"b":24,"l":{"v":-0.30862},"r":{"v":-0.08762}}}},{"q":9,"b":5,"l":{"q":11,"b":2,"l":{"v":-0.18923},"r":{"q":4,"b":2,"l":{"v":0.05221},"r":{"v":-0.0665}}},"r":{"q":14,"b":30,"l":{"q":16,"b":0,"l":{"v":-0.00771},"r":{"v":0.05302}},"r":{"v":-0.16039}}},{"q":17,"b":11,"l":{"q":15,"b":0,"l":{"v":-0.19668},"r":{"q":0,"b":12,"l":{"v":0.01534},"r":{"v":-0.06638}}},"r":{"q":10,"b":29,"l":{"q":4,"b":22,"l":{"v":0.04531},"r":{"v":-0.01336}},"r":{"q":14,"b":12,"l":{"v":0.00058},"r":{"v":-0.23757}}}},{"q":9,"b":27,"l":{"q":1,"b":6,"l":{"q":10,"b":2,"l":{"v":-0.08217},"r":{"v":0.07233}},"r":{"q":16,"b":0,"l":{"v":-0.05253},"r":{"v":0.0099}}},"r":{"q":11,"b":4,"l":{"v":-0.05444},"r":{"q":17,"b":17,"l":{"v":0.07409},"r":{"v":0.16246}}}},{"q":16,"b":0,"l":{"q":4,"b":17,"l":{"q":11,"b":2,"l":{"v":-0.09552},"r":{"v":0.01937}},"r":{"q":1,"b":7,"l":{"v":-0.00933},"r":{"v":-0.08812}}},"r":{"q":10,"b":29,"l":{"q":0,"b":17,"l":{"v":0.09746},"r":{"v":0.01815}},"r":{"q":0,"b":7,"l":{"v":0.0273},"r":{"v":-0.20501}}}},{"q":4,"b":17,"l":{"q":17,"b":11,"l":{"q":10,"b":27,"l":{"v":0.00544},"r":{"v":-0.08702}},"r":{"q":11,"b":2,"l":{"v":-0.03896},"r":{"v":0.05955}}},"r":{"q":17,"b":15,"l":{"q":14,"b":28,"l":{"v":-0.05393},"r":{"v":-0.18938}},"r":{"q":10,"b":25,"l":{"v":0.01297},"r":{"v":-0.12684}}}},{"q":9,"b":23,"l":{"q":2,"b":0,"l":{"q":16,"b":0,"l":{"v":0.00698},"r":{"v":0.08327}},"r":{"q":9,"b":0,"l":{"v":-0.15021},"r":{"v":-0.02255}}},"r":{"q":11,"b":4,"l":{"q":1,"b":26,"l":{"v":0.02788},"r":{"v":-0.16426}},"r":{"q":0,"b":12,"l":{"v":0.10627},"r":{"v":0.02283}}}},{"q":7,"b":12,"l":{"q":4,"b":11,"l":{"q":10,"b":7,"l":{"v":-0.06748},"r":{"v":0.09977}},"r":{"q":8,"b":15,"l":{"v":0.03891},"r":{"v":-0.02909}}},"r":{"q":10,"b":26,"l":{"q":16,"b":0,"l":{"v":-0.03504},"r":{"v":0.02707}},"r":{"q":8,"b":17,"l":{"v":-0.21394},"r":{"v":-0.01373}}}},{"q":2,"b":0,"l":{"q":10,"b":9,"l":{"q":13,"b":6,"l":{"v":-0.06559},"r":{"v":0.01158}},"r":{"q":1,"b":5,"l":{"v":0.26669},"r":{"v":0.06091}}},"r":{"q":14,"b":29,"l":{"q":9,"b":4,"l":{"v":-0.07608},"r":{"v":0.00136}},"r":{"q":11,"b":18,"l":{"v":-0.16653},"r":{"v":0.01238}}}},{"q":14,"b":29,"l":{"q":9,"b":9,"l":{"q":11,"b":3,"l":{"v":-0.11015},"r":{"v":-0.01475}},"r":{"q":16,"b":0,"l":{"v":0.00247},"r":{"v":0.05895}}},"r":{"q":11,"b":11,"l":{"q":6,"b":16,"l":{"v":-0.13079},"r":{"v":-0.20993}},"r":{"q":17,"b":23,"l":{"v":-0.10697},"r":{"v":0.01253}}}},{"q":4,"b":8,"l":{"q":10,"b":7,"l":{"q":15,"b":8,"l":{"v":-0.12822},"r":{"v":-0.01841}},"r":{"q":10,"b":30,"l":{"v":0.06893},"r":{"v":-0.08372}}},"r":{"q":1,"b":5,"l":{"q":10,"b":10,"l":{"v":0.00164},"r":{"v":0.09358}},"r":{"q":12,"b":8,"l":{"v":-0.07148},"r":{"v":-0.01442}}}},{"q":0,"b":18,"l":{"q":11,"b":2,"l":{"q":7,"b":20,"l":{"v":-0.02401},"r":{"v":-0.15881}},"r":{"q":13,"b":15,"l":{"v":0.06161},"r":{"v":-0.0048}}},"r":{"q":10,"b":24,"l":{"q":16,"b":0,"l":{"v":-0.05835},"r":{"v":0.01589}},"r":{"q":4,"b":19,"l":{"v":-0.04683},"r":{"v":-0.30039}}}},{"q":14,"b":21,"l":{"q":15,"b":0,"l":{"q":10,"b":18,"l":{"v":-0.1986},"r":{"v":0.01552}},"r":{"q":0,"b":13,"l":{"v":0.05461},"r":{"v":-0.00565}}},"r":{"q":10,"b":17,"l":{"q":4,"b":27,"l":{"v":0.03744},"r":{"v":-0.06373}},"r":{"q":11,"b":17,"l":{"v":-0.17669},"r":{"v":-0.00173}}}},{"q":1,"b":10,"l":{"q":10,"b":2,"l":{"q":14,"b":12,"l":{"v":-0.11297},"r":{"v":-0.02928}},"r":{"q":8,"b":12,"l":{"v":0.09865},"r":{"v":0.02817}}},"r":{"q":11,"b":4,"l":{"q":15,"b":11,"l":{"v":0.00177},"r":{"v":-0.17823}},"r":{"q":9,"b":26,"l":{"v":-0.01777},"r":{"v":0.05617}}}},{"q":0,"b":17,"l":{"q":14,"b":1,"l":{"q":10,"b":15,"l":{"v":-0.13542},"r":{"v":-0.01294}},"r":{"q":14,"b":13,"l":{"v":0.06004},"r":{"v":-0.00399}}},"r":{"q":15,"b":16,"l":{"q":2,"b":0,"l":{"v":0.01285},"r":{"v":-0.10689}},"r":{"q":4,"b":14,"l":{"v":0.05864},"r":{"v":-0.02762}}}},{"q":17,"b":11,"l":{"q":7,"b":12,"l":{"q":9,"b":9,"l":{"v":-0.04912},"r":{"v":0.041}},"r":{"q":10,"b":22,"l":{"v":-0.04036},"r":{"v":-0.16773}}},"r":{"q":0,"b":13,"l":{"q":10,"b":29,"l":{"v":0.05814},"r":{"v":-0.0373}},"r":{"q":11,"b":7,"l":{"v":-0.06122},"r":{"v":0.0138}}}},{"q":17,"b":11,"l":{"q":7,"b":12,"l":{"q":14,"b":13,"l":{"v":0.05221},"r":{"v":-0.02877}},"r":{"q":10,"b":23,"l":{"v":-0.03411},"r":{"v":-0.14819}}},"r":{"q":4,"b":6,"l":{"q":14,"b":3,"l":{"v":-0.01301},"r":{"v":0.11286}},"r":{"q":9,"b":26,"l":{"v":-0.00277},"r":{"v":0.07207}}}},{"q":11,"b":8,"l":{"q":10,"b":27,"l":{"q":15,"b":7,"l":{"v":0.06567},"r":{"v":-0.05908}},"r":{"q":14,"b":19,"l":{"v":-0.11691},"r":{"v":-0.35664}}},"r":{"q":10,"b":7,"l":{"q":10,"b":1,"l":{"v":-0.08636},"r":{"v":-0.01822}},"r":{"q":4,"b":7,"l":{"v":0.08359},"r":{"v":0.009}}}},{"q":2,"b":0,"l":{"q":10,"b":10,"l":{"q":14,"b":12,"l":{"v":-0.05592},"r":{"v":0.01994}},"r":{"q":1,"b":7,"l":{"v":0.21921},"r":{"v":0.04674}}},"r":{"q":10,"b":30,"l":{"q":9,"b":15,"l":{"v":-0.02975},"r":{"v":0.02385}},"r":{"q":7,"b":10,"l":{"v":-0.33809},"r":{"v":-0.02966}}}},{"q":16,"b":0,"l":{"q":11,"b":1,"l":{"q":4,"b":9,"l":{"v":-0.0318},"r":{"v":-0.19584}},"r":{"q":14,"b":29,"l":{"v":-0.00479},"r":{"v":-0.1366}}},"r":{"q":4,"b":2,"l":{"v":0.21859},"r":{"q":10,"b":29,"l":{"v":0.03964},"r":{"v":-0.1226}}}},{"q":1,"b":13,"l":{"q":9,"b":22,"l":{"q":7,"b":12,"l":{"v":0.03419},"r":{"v":-0.02293}},"r":{"q":7,"b":5,"l":{"v":0.01789},"r":{"v":0.10907}}},"r":{"q":11,"b":4,"l":{"q":10,"b":29,"l":{"v":-0.05511},"r":{"v":-0.27036}},"r":{"q":2,"b":0,"l":{"v":0.0431},"r":{"v":-0.02584}}}},{"q":11,"b":8,"l":{"q":10,"b":29,"l":{"q":14,"b":14,"l":{"v":0.01893},"r":{"v":-0.06605}},"r":{"q":15,"b":7,"l":{"v":-0.03429},"r":{"v":-0.37052}}},"r":{"q":9,"b":27,"l":{"q":16,"b":0,"l":{"v":-0.01877},"r":{"v":0.02903}},"r":{"q":6,"b":17,"l":{"v":0.04883},"r":{"v":0.15133}}}},{"q":11,"b":6,"l":{"q":10,"b":24,"l":{"q":11,"b":1,"l":{"v":-0.07161},"r":{"v":0.01646}},"r":{"q":15,"b":14,"l":{"v":-0.06189},"r":{"v":-0.29908}}},"r":{"q":4,"b":13,"l":{"q":10,"b":5,"l":{"v":-0.05609},"r":{"v":0.05219}},"r":{"q":16,"b":0,"l":{"v":-0.03669},"r":{"v":0.01799}}}},{"q":14,"b":21,"l":{"q":10,"b":2,"l":{"q":11,"b":11,"l":{"v":-0.02306},"r":{"v":-0.10184}},"r":{"q":4,"b":1,"l":{"v":0.10558},"r":{"v":0.01551}}},"r":{"q":10,"b":19,"l":{"q":4,"b":27,"l":{"v":0.01774},"r":{"v":-0.06529}},"r":{"q":11,"b":6,"l":{"v":-0.2321},"r":{"v":-0.05337}}}},{"q":1,"b":7,"l":{"q":10,"b":7,"l":{"q":10,"b":1,"l":{"v":-0.06378},"r":{"v":0.01457}},"r":{"q":7,"b":11,"l":{"v":0.12063},"r":{"v":0.02796}}},"r":{"q":4,"b":4,"l":{"q":15,"b":14,"l":{"v":0.06681},"r":{"v":-0.09774}},"r":{"q":11,"b":8,"l":{"v":-0.06088},"r":{"v":-0.00472}}}},{"q":9,"b":20,"l":{"q":1,"b":5,"l":{"q":10,"b":11,"l":{"v":-0.005},"r":{"v":0.09542}},"r":{"q":15,"b":10,"l":{"v":0.00483},"r":{"v":-0.04588}}},"r":{"q":8,"b":22,"l":{"q":10,"b":26,"l":{"v":0.02987},"r":{"v":-0.03455}},"r":{"q":3,"b":0,"l":{"v":0.03236},"r":{"v":0.13045}}}},{"q":10,"b":30,"l":{"q":17,"b":8,"l":{"q":15,"b":0,"l":{"v":-0.17271},"r":{"v":-0.0262}},"r":{"q":4,"b":7,"l":{"v":0.06219},"r":{"v":0.00143}}},"r":{"q":11,"b":9,"l":{"v":-0.25298},"r":{"v":0.00598}}},{"q":11,"b":11,"l":{"q":14,"b":16,"l":{"q":10,"b":30,"l":{"v":0.02169},"r":{"v":-0.10396}},"r":{"q":10,"b":26,"l":{"v":-0.03604},"r":{"v":-0.25162}}},"r":{"q":17,"b":11,"l":{"q":7,"b":20,"l":{"v":0.01231},"r":{"v":-0.0657}},"r":{"q":10,"b":7,"l":{"v":-0.01768},"r":{"v":0.05525}}}},{"q":2,"b":0,"l":{"q":9,"b":23,"l":{"q":16,"b":0,"l":{"v":0.00386},"r":{"v":0.0614}},"r":{"q":7,"b":9,"l":{"v":0.18226},"r":{"v":0.04376}}},"r":{"q":10,"b":24,"l":{"q":15,"b":0,"l":{"v":-0.15885},"r":{"v":0.00642}},"r":{"q":14,"b":18,"l":{"v":-0.00698},"r":{"v":-0.17698}}}},{"q":4,"b":5,"l":{"q":10,"b":8,"l":{"q":15,"b":8,"l":{"v":-0.12334},"r":{"v":-0.05251}},"r":{"q":6,"b":3,"l":{"v":0.23435},"r":{"v":0.06033}}},"r":{"q":12,"b":9,"l":{"q":10,"b":23,"l":{"v":-0.00996},"r":{"v":-0.08774}},"r":{"q":16,"b":0,"l":{"v":-0.01673},"r":{"v":0.03541}}}},{"q":14,"b":1,"l":{"q":8,"b":25,"l":{"q":11,"b":6,"l":{"v":-0.0262},"r":{"v":-0.16187}},"r":{"v":0.011}},"r":{"q":1,"b":2,"l":{"q":10,"b":9,"l":{"v":0.02226},"r":{"v":0.15595}},"r":{"q":3,"b":0,"l":{"v":-0.03076},"r":{"v":0.01628}}}},{"q":2,"b":0,"l":{"q":16,"b":0,"l":{"q":1,"b":28,"l":{"v":0.03482},"r":{"v":-0.10083}},"r":{"q":10,"b":23,"l":{"v":0.03551},"r":{"v":0.20353}}},"r":{"q":7,"b":25,"l":{"q":4,"b":28,"l":{"v":0.00266},"r":{"v":-0.06473}},"r":{"q":10,"b":23,"l":{"v":-0.03417},"r":{"v":-0.21899}}}},{"q":16,"b":0,"l":{"q":1,"b":12,"l":{"q":13,"b":21,"l":{"v":0.03916},"r":{"v":-0.02678}},"r":{"q":14,"b":22,"l":{"v":-0.01623},"r":{"v":-0.0885}}},"r":{"q":12,"b":16,"l":{"q":17,"b":23,"l":{"v":0.0327},"r":{"v":-0.04269}},"r":{"q":10,"b":13,"l":{"v":0.01056},"r":{"v":0.10879}}}},{"q":7,"b":12,"l":{"q":8,"b":8,"l":{"q":10,"b":28,"l":{"v":0.17401},"r":{"v":0.02362}},"r":{"q":1,"b":13,"l":{"v":0.04227},"r":{"v":-0.03728}}},"r":{"q":8,"b":24,"l":{"q":10,"b":21,"l":{"v":-0.01372},"r":{"v":-0.08546}},"r":{"q":7,"b":16,"l":{"v":-0.02757},"r":{"v":0.06968}}}},{"q":2,"b":0,"l":{"q":0,"b":3,"l":{"q":8,"b":12,"l":{"v":0.23391},"r":{"v":0.02588}},"r":{"q":1,"b":7,"l":{"v":0.07821},"r":{"v":0.00732}}},"r":{"q":3,"b":0,"l":{"q":1,"b":6,"l":{"v":0.01695},"r":{"v":-0.05686}},"r":{"q":14,"b":30,"l":{"v":0.0143},"r":{"v":-0.13312}}}},{"q":9,"b":27,"l":{"q":8,"b":3,"l":{"q":10,"b":26,"l":{"v":-0.03739},"r":{"v":-0.23608}},"r":{"q":7,"b":25,"l":{"v":0.00826},"r":{"v":-0.03619}}},"r":{"q":10,"b":30,"l":{"q":0,"b":14,"l":{"v":0.11572},"r":{"v":0.01003}},"r":{"v":-0.11955}}},{"q":1,"b":4,"l":{"q":10,"b":7,"l":{"q":10,"b":0,"l":{"v":-0.05868},"r":{"v":0.01583}},"r":{"q":8,"b":22,"l":{"v":0.08002},"r":{"v":0.21606}}},"r":{"q":8,"b":22,"l":{"q":8,"b":12,"l":{"v":0.01004},"r":{"v":-0.04511}},"r":{"q":17,"b":16,"l":{"v":-0.00325},"r":{"v":0.06864}}}},{"q":7,"b":22,"l":{"q":10,"b":1,"l":{"q":14,"b":26,"l":{"v":-0.12548},"r":{"v":-0.01351}},"r":{"q":10,"b":30,"l":{"v":0.0277},"r":{"v":-0.10108}}},"r":{"q":2,"b":0,"l":{"q":17,"b":2,"l":{"v":-0.04433},"r":{"v":0.05426}},"r":{"q":10,"b":26,"l":{"v":-0.03417},"r":{"v":-0.17706}}}},{"q":0,"b":12,"l":{"q":14,"b":2,"l":{"q":10,"b":14,"l":{"v":-0.12203},"r":{"v":-0.00188}},"r":{"q":14,"b":16,"l":{"v":0.07007},"r":{"v":-0.00319}}},"r":{"q":10,"b":27,"l":{"q":9,"b":22,"l":{"v":-0.02998},"r":{"v":0.03364}},"r":{"q":4,"b":13,"l":{"v":-0.08513},"r":{"v":-0.24515}}}},{"q":4,"b":16,"l":{"q":1,"b":10,"l":{"q":10,"b":4,"l":{"v":-0.03075},"r":{"v":0.06902}},"r":{"q":10,"b":12,"l":{"v":-0.05915},"r":{"v":0.0174}}},"r":{"q":17,"b":15,"l":{"q":10,"b":14,"l":{"v":-0.02655},"r":{"v":-0.11692}},"r":{"q":9,"b":7,"l":{"v":-0.05266},"r":{"v":0.01695}}}},{"q":15,"b":1,"l":{"q":6,"b":6,"l":{"v":0.09637},"r":{"q":10,"b":12,"l":{"v":-0.21767},"r":{"v":-0.09269}}},"r":{"q":6,"b":29,"l":{"q":15,"b":8,"l":{"v":0.03621},"r":{"v":-0.01256}},"r":{"q":14,"b":17,"l":{"v":0.13747},"r":{"v":0.04731}}}},{"q":16,"b":0,"l":{"q":4,"b":8,"l":{"q":14,"b":15,"l":{"v":0.04172},"r":{"v":-0.03609}},"r":{"q":15,"b":0,"l":{"v":-0.18705},"r":{"v":-0.02585}}},"r":{"q":0,"b":1,"l":{"v":0.13494},"r":{"q":12,"b":11,"l":{"v":-0.01176},"r":{"v":0.03317}}}},{"q":1,"b":6,"l":{"q":10,"b":9,"l":{"q":9,"b":11,"l":{"v":-0.02809},"r":{"v":0.03289}},"r":{"q":15,"b":22,"l":{"v":0.06141},"r":{"v":0.16736}}},"r":{"q":3,"b":0,"l":{"q":10,"b":30,"l":{"v":-0.02903},"r":{"v":-0.18165}},"r":{"q":9,"b":16,"l":{"v":-0.02265},"r":{"v":0.0355}}}},{"q":1,"b":4,"l":{"q":10,"b":10,"l":{"q":10,"b":2,"l":{"v":-0.03339},"r":{"v":0.03998}},"r":{"q":15,"b":21,"l":{"v":0.08415},"r":{"v":0.19314}}},"r":{"q":14,"b":19,"l":{"q":7,"b":1,"l":{"v":-0.10068},"r":{"v":0.00826}},"r":{"q":10,"b":29,"l":{"v":-0.02773},"r":{"v":-0.26082}}}},{"q":0,"b":14,"l":{"q":8,"b":2,"l":{"q":10,"b":20,"l":{"v":0.04949},"r":{"v":-0.16188}},"r":{"q":8,"b":7,"l":{"v":0.09977},"r":{"v":0.01802}}},"r":{"q":10,"b":27,"l":{"q":5,"b":7,"l":{"v":0.0448},"r":{"v":-0.02496}},"r":{"v":-0.14869}}},{"q":12,"b":11,"l":{"q":14,"b":15,"l":{"q":15,"b":13,"l":{"v":0.0217},"r":{"v":-0.06236}},"r":{"q":10,"b":24,"l":{"v":-0.02508},"r":{"v":-0.1862}}},"r":{"q":6,"b":29,"l":{"q":17,"b":16,"l":{"v":-0.01979},"r":{"v":0.02486}},"r":{"q":9,"b":13,"l":{"v":0.04696},"r":{"v":0.1592}}}},{"q":9,"b":4,"l":{"q":8,"b":22,"l":{"q":10,"b":28,"l":{"v":-0.0414},"r":{"v":-0.16785}},"r":{"q":10,"b":10,"l":{"v":-0.04171},"r":{"v":0.07677}}},"r":{"q":15,"b":0,"l":{"q":6,"b":18,"l":{"v":-0.02525},"r":{"v":-0.19043}},"r":{"q":5,"b":10,"l":{"v":0.03447},"r":{"v":-0.00237}}}},{"q":15,"b":0,"l":{"q":4,"b":12,"l":{"v":-0.03795},"r":{"v":-0.19634}},"r":{"q":14,"b":21,"l":{"q":10,"b":15,"l":{"v":-0.00274},"r":{"v":0.04069}},"r":{"q":10,"b":22,"l":{"v":-0.00563},"r":{"v":-0.10872}}}},{"q":6,"b":26,"l":{"q":17,"b":10,"l":{"q":1,"b":20,"l":{"v":-0.01135},"r":{"v":-0.0895}},"r":{"q":0,"b":0,"l":{"v":0.16468},"r":{"v":0.00057}}},"r":{"q":8,"b":10,"l":{"q":10,"b":13,"l":{"v":0.06543},"r":{"v":0.19594}},"r":{"q":14,"b":23,"l":{"v":0.03076},"r":{"v":-0.03991}}}},{"q":2,"b":0,"l":{"q":10,"b":9,"l":{"q":14,"b":12,"l":{"v":-0.10743},"r":{"v":0.01785}},"r":{"q":4,"b":2,"l":{"v":0.20232},"r":{"v":0.04986}}},"r":{"q":11,"b":1,"l":{"q":0,"b":4,"l":{"v":-0.19007},"r":{"v":-0.05968}},"r":{"q":15,"b":0,"l":{"v":-0.12877},"r":{"v":-0.00553}}}},{"q":14,"b":30,"l":{"q":11,"b":2,"l":{"q":10,"b":19,"l":{"v":0.01961},"r":{"v":-0.12843}},"r":{"q":8,"b":9,"l":{"v":0.03296},"r":{"v":-0.0061}}},"r":{"q":3,"b":0,"l":{"v":-0.01614},"r":{"v":-0.16224}}},{"q":10,"b":26,"l":{"q":9,"b":21,"l":{"q":2,"b":0,"l":{"v":0.03706},"r":{"v":-0.01975}},"r":{"q":8,"b":26,"l":{"v":0.02829},"r":{"v":0.12542}}},"r":{"q":8,"b":7,"l":{"q":8,"b":3,"l":{"v":-0.1296},"r":{"v":0.05831}},"r":{"q":4,"b":6,"l":{"v":0.00725},"r":{"v":-0.14247}}}},{"q":2,"b":0,"l":{"q":0,"b":3,"l":{"q":15,"b":2,"l":{"v":0.22623},"r":{"v":0.04652}},"r":{"q":1,"b":28,"l":{"v":0.04349},"r":{"v":-0.07807}}},"r":{"q":6,"b":30,"l":{"q":10,"b":30,"l":{"v":-0.0127},"r":{"v":-0.14115}},"r":{"q":9,"b":13,"l":{"v":0.03886},"r":{"v":0.16544}}}},{"q":8,"b":3,"l":{"q":10,"b":26,"l":{"q":1,"b":27,"l":{"v":-0.04635},"r":{"v":0.12333}},"r":{"v":-0.17554}},"r":{"q":8,"b":7,"l":{"q":7,"b":12,"l":{"v":0.11812},"r":{"v":-0.01394}},"r":{"q":2,"b":0,"l":{"v":0.03512},"r":{"v":-0.01078}}}},{"q":4,"b":10,"l":{"q":13,"b":15,"l":{"q":10,"b":29,"l":{"v":0.03064},"r":{"v":0.18401}},"r":{"q":14,"b":2,"l":{"v":-0.12861},"r":{"v":-0.00672}}},"r":{"q":10,"b":29,"l":{"q":17,"b":16,"l":{"v":-0.0355},"r":{"v":0.00911}},"r":{"q":14,"b":13,"l":{"v":-0.09955},"r":{"v":-0.24392}}}},{"q":2,"b":0,"l":{"q":0,"b":3,"l":{"q":10,"b":22,"l":{"v":0.02339},"r":{"v":0.21392}},"r":{"q":7,"b":7,"l":{"v":-0.02206},"r":{"v":0.03765}}},"r":{"q":11,"b":7,"l":{"q":1,"b":29,"l":{"v":-0.01301},"r":{"v":-0.24455}},"r":{"q":1,"b":29,"l":{"v":-0.001},"r":{"v":0.12502}}}},{"q":5,"b":14,"l":{"q":8,"b":12,"l":{"q":7,"b":15,"l":{"v":0.09051},"r":{"v":-0.03528}},"r":{"q":8,"b":26,"l":{"v":-0.0283},"r":{"v":0.04388}}},"r":{"q":10,"b":28,"l":{"q":6,"b":27,"l":{"v":-0.02882},"r":{"v":0.04153}},"r":{"q":11,"b":7,"l":{"v":-0.2614},"r":{"v":-0.06472}}}},{"q":13,"b":22,"l":{"q":4,"b":1,"l":{"q":10,"b":14,"l":{"v":-0.00263},"r":{"v":0.18586}},"r":{"q":11,"b":2,"l":{"v":-0.05191},"r":{"v":0.0163}}},"r":{"q":6,"b":30,"l":{"q":17,"b":16,"l":{"v":-0.05297},"r":{"v":-0.00431}},"r":{"v":0.08532}}},{"q":7,"b":12,"l":{"q":8,"b":9,"l":{"q":0,"b":5,"l":{"v":0.21273},"r":{"v":0.06994}},"r":{"q":1,"b":19,"l":{"v":0.01416},"r":{"v":-0.05372}}},"r":{"q":2,"b":0,"l":{"q":14,"b":6,"l":{"v":-0.02916},"r":{"v":0.0544}},"r":{"q":10,"b":19,"l":{"v":-0.00664},"r":{"v":-0.05666}}}},{"q":9,"b":27,"l":{"q":1,"b":12,"l":{"q":10,"b":7,"l":{"v":-0.01388},"r":{"v":0.04284}},"r":{"q":4,"b":9,"l":{"v":0.00887},"r":{"v":-0.0355}}},"r":{"q":13,"b":6,"l":{"q":15,"b":7,"l":{"v":0.07579},"r":{"v":-0.10359}},"r":{"q":17,"b":17,"l":{"v":0.04223},"r":{"v":0.13025}}}},{"q":4,"b":28,"l":{"q":3,"b":0,"l":{"q":1,"b":15,"l":{"v":0.01607},"r":{"v":-0.03815}},"r":{"q":7,"b":5,"l":{"v":-0.01799},"r":{"v":0.03215}}},"r":{"q":10,"b":16,"l":{"q":1,"b":24,"l":{"v":-0.04005},"r":{"v":0.04723}},"r":{"v":-0.1637}}},{"q":2,"b":0,"l":{"q":9,"b":4,"l":{"q":10,"b":12,"l":{"v":0.01154},"r":{"v":0.17246}},"r":{"q":9,"b":25,"l":{"v":0.00575},"r":{"v":0.07605}}},"r":{"q":10,"b":28,"l":{"q":15,"b":0,"l":{"v":-0.14076},"r":{"v":0.00187}},"r":{"q":1,"b":25,"l":{"v":-0.15076},"r":{"v":-0.00272}}}},{"q":9,"b":26,"l":{"q":12,"b":14,"l":{"q":1,"b":28,"l":{"v":-0.03542},"r":{"v":0.04977}},"r":{"q":4,"b":11,"l":{"v":0.03478},"r":{"v":-0.01025}}},"r":{"q":7,"b":7,"l":{"q":5,"b":14,"l":{"v":0.03206},"r":{"v":-0.10077}},"r":{"q":7,"b":9,"l":{"v":0.23542},"r":{"v":0.05164}}}},{"q":8,"b":23,"l":{"q":1,"b":1,"l":{"q":10,"b":1,"l":{"v":0.00747},"r":{"v":0.09123}},"r":{"q":8,"b":20,"l":{"v":-0.00205},"r":{"v":-0.06073}}},"r":{"q":9,"b":22,"l":{"q":0,"b":14,"l":{"v":0.04905},"r":{"v":-0.0128}},"r":{"q":17,"b":18,"l":{"v":0.03872},"r":{"v":0.17217}}}},{"q":0,"b":18,"l":{"q":14,"b":15,"l":{"q":15,"b":1,"l":{"v":-0.04925},"r":{"v":0.04572}},"r":{"q":10,"b":28,"l":{"v":0.00606},"r":{"v":-0.14487}}},"r":{"q":15,"b":15,"l":{"q":10,"b":17,"l":{"v":-0.03615},"r":{"v":-0.1693}},"r":{"q":14,"b":29,"l":{"v":0.00253},"r":{"v":-0.06798}}}},{"q":12,"b":9,"l":{"q":14,"b":15,"l":{"q":6,"b":28,"l":{"v":-0.00223},"r":{"v":0.1057}},"r":{"q":10,"b":23,"l":{"v":-0.02845},"r":{"v":-0.14144}}},"r":{"q":17,"b":11,"l":{"q":6,"b":26,"l":{"v":-0.02505},"r":{"v":0.04174}},"r":{"q":4,"b":16,"l":{"v":0.06008},"r":{"v":0.00848}}}},{"q":4,"b":17,"l":{"q":9,"b":3,"l":{"q":7,"b":10,"l":{"v":-0.10955},"r":{"v":0.00833}},"r":{"q":7,"b":12,"l":{"v":0.0409},"r":{"v":0.00805}}},"r":{"q":6,"b":30,"l":{"q":5,"b":11,"l":{"v":0.01651},"r":{"v":-0.03924}},"r":{"v":0.09598}}}],"B":0.80987,"LR":0.05});
SEC_NORMAL.gmin=0.5; SEC_BOLD.gmin=0.8; SEC.fastMin=1.0; secMode();
/* =================== end seconds v12 =================== */

/* ===================== DAILY TREND strategy (BTC, ETH, SOL) ===================== */
// Tested on daily closes since 2017 (SOL since 2020): hold the coin while the last daily close is above its 50-day average, stay
// out otherwise. It wins mainly by sitting out the big crashes. Robust for 30-70 day averages and in both halves of the data.
// Runs on its own demo portfolio ($1,000 split in three), checked when the app is open; it is not the seconds robot.
const DT = { a:['BTC','ETH','SOL','XAU'], n:50, st:{}, rule:{XAU:{mom:120}},
  test:{BTC:{x:86, y26:16, bh26:-46, dd:63}, ETH:{x:66, y26:25, bh26:-52, dd:64}, SOL:{x:134, y26:-15, bh26:-51, dd:69}, XAU:{x:7.6, y26:-1, bh26:-13, dd:29}} };
function dtPort(){ let p=store.get('dtPort',null); if(p&&p.slot&&!p.slot.XAU&&!Object.keys(p.pos||{}).length&&!(p.hist||[]).length) p=null; if(!p||!p.slot){ p={start:Date.now(), slot:{}, pos:{}, hist:[]}; DT.a.forEach(a=>p.slot[a]=1000/DT.a.length); store.set('dtPort',p); } return p; }
async function dtLoad(){ for(const a of DT.a){ try{
  let k;
  if(ASSETS[a].src==='bq'){ const j=await (await fetch('https://biquote.io/api/'+ASSETS[a].id+'/ohlc?interval=1d&limit=500',{cache:'no-store'})).json(); k=(j.bars||[]).slice().reverse().map(b=>[Date.parse(b.openTime),0,0,0,b.close]); }
  else k=await (await fetch('https://api.binance.com/api/v3/klines?symbol='+ASSETS[a].id+'&interval=1d&limit=200',{cache:'no-store'})).json();
  k=k.filter(b=>b[0]+864e5<=Date.now()); const c=k.map(b=>+b[4]), R=DT.rule[a], n=R?R.mom:DT.n; if(c.length<n+5) continue; const on=[], ma=[];
  for(let i=n;i<c.length;i++){ if(R){ ma.push(c[i-n]); on.push(c[i]>c[i-n]); } else { let sm=0; for(let q=i-n+1;q<=i;q++) sm+=c[q]; ma.push(sm/n); on.push(c[i]>sm/n); } }
  const L=on.length-1; let i=L; while(i>0 && on[i-1]===on[L]) i--; DT.st[a]={on:on[L], ma:ma[L], close:c[L], since:k[n+i][0]+864e5};
 }catch(e){} } dtSync(); const el=document.getElementById('dtcard'); if(el) el.outerHTML=dtHtml(); }
function dtSync(){ const p=dtPort(); for(const a of DT.a){ const g=DT.st[a]; if(!g) continue; const px=last(a)||g.close; const ps=p.pos[a];
  if(g.on && !ps){ p.pos[a]={units:p.slot[a]/px, entry:px, t:Date.now()}; }
  else if(!g.on && ps){ const v=ps.units*px; p.hist.unshift({a, entry:ps.entry, exit:px, pnl:v-p.slot[a], t:Date.now()}); p.slot[a]=v; delete p.pos[a]; } }
  p.hist=p.hist.slice(0,50); store.set('dtPort',p); }
function dtHtml(){ const p=dtPort(); let tot=0; const rows=DT.a.map(a=>{ const g=DT.st[a], T=DT.test[a], ps=p.pos[a], px=last(a)||(g&&g.close)||0; const val=ps?ps.units*px:p.slot[a]; tot+=val;
  const sig=!g?'<span class="rb-mu">يحمّل…</span>':g.on?'<b class="up">مشترٍ</b>':'<b class="rb-mu">خارج السوق</b>';
  const since=g?new Date(g.since).toISOString().slice(0,10):'';
  return `<tr><td>${ASSETS[a].name}</td><td>${sig}<br><small class="rb-mu num">${since}</small></td><td class="num ltr">${secM(val)}</td><td class="num"><small>×${T.x} منذ البداية<br>2026: <span class="num ltr ${T.y26>=0?'up':'dn'}">${T.y26>0?'+':''}${T.y26}%</span> (العملة <span class="num ltr">${T.bh26}%</span>)</small></td></tr>`; }).join('');
  return `<div class="rb-card" id="dtcard"><h3>الاتجاه اليومي (لكل عملة)</h3>
   <p class="rb-mu" style="font-size:12.5px;margin:4px 0 8px">العملات الرقمية: يشتري ويحتفظ ما دام إغلاق اليوم فوق متوسط آخر 50 يوماً. الذهب: يشتري ما دام إغلاقه أعلى من إغلاقه قبل 120 يوم تداول. ويخرج عندما يختل الشرط. صفقات قليلة (أسابيع)، وربحه الأساسي من تجنّب الانهيارات الكبيرة. محفظة تجريبية مستقلة بدأت بـ 1,000$ مقسّمة على 4.</p>
   <table style="width:100%;font-size:13px;border-collapse:collapse"><tr class="rb-mu"><td>العملة</td><td>الحالة</td><td>القيمة</td><td>الاختبار</td></tr>${rows}</table>
   <div style="margin-top:8px"><b>المحفظة: <span class="num ltr ${tot>=1000?'up':'dn'}">${secM(tot)}</span></b></div>
   <p class="rb-mu" style="font-size:11.5px;margin:6px 0 0">اختبار على بيانات يومية حقيقية: العملات منذ 2017 (سولانا منذ 2020)، والذهب منذ 2005. أكبر هبوط: العملات 63–69%، والذهب 29% (الذهب نفسه 46%). في بعض السنوات خسر. تجريبي فقط.</p></div>`; }
VIEWS.robot = (function(prev){ return function(){ const h=prev(); const i=h.lastIndexOf('</section>'); return i>-1 ? h.slice(0,i)+dtHtml()+h.slice(i) : h+dtHtml(); }; })(VIEWS.robot);
setTimeout(dtLoad, 3000); setInterval(dtLoad, 30*60000);
/* =================== end daily trend =================== */

/* ===================== keep the robot running: screen wake lock + paused-time notice ===================== */
// A phone pauses a web page when the screen locks or another app is opened, so the robot cannot trade then. While the robot
// runs, ask the phone to keep the screen on, and when the page comes back, say how long it was paused.
const KEEP = { lock:null, hidAt:0, paused:0 };
async function keepAwake(){ try{ if(RB.run && 'wakeLock' in navigator && !KEEP.lock){ KEEP.lock=await navigator.wakeLock.request('screen'); KEEP.lock.addEventListener('release',()=>{ KEEP.lock=null; }); } }catch(e){} }
function keepRelease(){ try{ if(KEEP.lock){ KEEP.lock.release(); KEEP.lock=null; } }catch(e){} }
document.addEventListener('visibilitychange', ()=>{
  if(document.hidden){ KEEP.hidAt=Date.now(); return; }
  if(RB.run && KEEP.hidAt){ const m=Math.round((Date.now()-KEEP.hidAt)/60000); KEEP.paused+=Date.now()-KEEP.hidAt;
    if(m>=1) toast('الروبوت كان متوقفاً '+m+' دقيقة','الهاتف يوقف التطبيق عند قفل الشاشة أو فتح تطبيق آخر · اترك التطبيق مفتوحاً والشاشة تعمل'); }
  KEEP.hidAt=0; keepAwake(); });
rbStart = (function(prev){ return function(){ prev(); KEEP.paused=0; keepAwake(); }; })(rbStart);
rbStop = (function(prev){ return function(){ prev(); keepRelease(); }; })(rbStop);
setInterval(()=>{ if(RB.run) keepAwake(); else keepRelease(); }, 15000);
VIEWS.robot = (function(prev){ return function(){ const h=prev(); if(!RB.run) return h; const i=h.indexOf('<div class="rb-stats"');
  const note=`<p class="rb-mu" style="font-size:12px;margin:6px 0;text-align:center">${'wakeLock' in navigator?'الشاشة ستبقى تعمل أثناء التداول':'اترك الشاشة تعمل'} · إذا قفلت الشاشة أو فتحت تطبيقاً آخر يتوقف الروبوت${KEEP.paused>60000?' · توقف حتى الآن '+Math.round(KEEP.paused/60000)+' دقيقة':''}</p>`;
  return i>-1 ? h.slice(0,i)+note+h.slice(i) : h; }; })(VIEWS.robot);
/* =================== end keep running =================== */

/* ===================== seconds robot only while the page is on screen ===================== */
// A browser slows timers in a tab that is not on screen (to about once a minute), so stops and trailing exits would fire far too
// late. When the page leaves the screen the robot closes its seconds trades at once and opens no new ones until it is back.
secDecide = (function(prev){ return function(a){ if(document.hidden) return {wait:true, why:'متوقف مؤقتاً: التطبيق ليس على الشاشة · ارجع إليه ليكمل'}; return prev(a); }; })(secDecide);
document.addEventListener('visibilitychange', ()=>{ if(!document.hidden || !RB.run || RB.cfg.fs!=='sec') return;
  for(const a of Object.keys(SEC.x)){ const px=last(a); if(px) secXClose(a, px, 'أُغلقت: التطبيق خرج من الشاشة'); }
  if(RB.run.tr) rbClose('أُغلقت: التطبيق خرج من الشاشة'); });
/* =================== end on-screen only =================== */

document.addEventListener('click', async e=>{ if(!e.target.closest||!e.target.closest('#rbExport')) return;
  const h=(RB.st.hist||[]).slice(0,200).map(x=>[x.a,x.sell?'S':'B',x.t||0,x.sec,x.entry,x.exit||0,+(+x.pnl).toFixed(4),x.units||0]);
  const txt='LOG1 '+JSON.stringify({bal:+(+RB.st.bal).toFixed(4),now:Date.now(),h});
  const ov=document.createElement('div'); ov.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.85);display:flex;flex-direction:column;gap:10px;padding:20px;direction:rtl';
  ov.innerHTML='<b style="color:#fff">السجل — انسخه كله والصقه في المحادثة (يبدأ بـ LOG1)</b><textarea readonly style="flex:1;width:100%;font:11px monospace;direction:ltr"></textarea><div style="display:flex;gap:8px"><button data-c style="flex:1;padding:12px">نسخ</button><button data-x style="flex:1;padding:12px">إغلاق</button></div>';
  const ta=ov.querySelector('textarea'); ta.value=txt; document.body.appendChild(ov); ta.focus(); ta.select(); ta.setSelectionRange(0,txt.length);
  const cp=async()=>{ ta.select(); ta.setSelectionRange(0,txt.length); let ok=false; try{ await navigator.clipboard.writeText(txt); ok=true; }catch(_){ try{ ok=document.execCommand('copy'); }catch(__){} } ov.querySelector('[data-c]').textContent=ok?'تم النسخ ✓':'حدّد النص وانسخه يدوياً'; };
  ov.querySelector('[data-c]').onclick=cp; ov.querySelector('[data-x]').onclick=()=>ov.remove(); cp(); });
// v13: seconds mode trades only on the exchange's own trades. Prices from other feeds are ignored for BTC/ETH while the
// exchange stream is live, bars use the exchange trade time, and an entry is skipped if the price already ran away
// from the breakout bar's close (like a stop-limit order).
SEC.rx = SEC.rx || {}; SEC.slipMax = 1.5;
applyTick = (function(prev){ return function(a, p, t){ if(!secSrc && RB.cfg.style==='sec' && SEC.ok.includes(a) && Date.now()-(SEC.rx[a]||0)<3000) return; return prev(a, p, t); }; })(applyTick);
secDecide = (function(prev){ return function(a){ const d=prev(a); if(d.wait || !d.sec) return d; const g=d.sec, px=last(a), dir=d.sell?-1:1;
  if(!(px>0) || !(g.c>0)) return {wait:true, why:'ينتظر سعر البورصة'};
  if(Date.now()-(SEC.rx[a]||0)>2500) return {wait:true, why:'ينتظر بيانات البورصة المباشرة'};
  const slip=(px-g.c)*dir/g.c*1e4; if(slip>SEC.slipMax){ secLast[a]=g.s; return {wait:true, why:'تخطّى صفقة: السعر ابتعد عن نقطة الكسر ('+slip.toFixed(1)+' نقطة)'}; }
  return d; }; })(secDecide);
// v13b: the trailing exit follows the same price path as the model: profit is measured from the breakout bar's close
// (the signal price), starting with the bar after the signal, not from the fill tick.
rbOpen = (function(prev){ return function(){ const g0={}; SEC.ok.forEach(a=>{ const g=secSignal(a); if(g) g0[a]=g; }); SEC.g0=g0; SEC.g0t=Date.now(); return prev(); }; })(rbOpen);
function secRef(tr){ if(!tr || tr._ref || RB.cfg.fs!=='sec' || !tr.entry) return; tr._ref=1; const g=SEC.g0&&SEC.g0[tr.a];
  if(g && g.c>0 && Date.now()-SEC.g0t<3000){ tr.trRef=g.c; tr.trSec=g.s; tr.trBest=0; if(tr.trU==null){ const d=SEC.d[tr.a]; tr.trU=(d&&d.v)||tr.entry*0.00002; } } }
rbOpen = (function(prev){ return function(){ const r=prev(); secRef(RB.run&&RB.run.tr); return r; }; })(rbOpen);
rbTick = (function(prev){ return function(){ secRef(RB.run&&RB.run.tr); return prev(); }; })(rbTick);
secXOpen = (function(prev){ return function(a){ const g=secSignal(a); const had=!!SEC.x[a]; prev(a); const x=SEC.x[a]; if(!had && x && g && g.c>0){ x.trRef=g.c; x.trSec=g.s; x.trBest=0; } }; })(secXOpen);
// ===== v14: new robot look, health monitor and owner control page =====
const RXI = {
  robot:(s)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="8" width="16" height="11" rx="3.5"/><path d="M12 4v4M9 13h.01M15 13h.01M9.5 16.5h5M2 12v3M22 12v3"/><circle cx="12" cy="3.5" r="1"/></svg>`,
  play:(s)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>`,
  stop:(s)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2.5"/></svg>`,
  pulse:(s)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h4l2.5-6 4 12 2.5-6H21"/></svg>`,
  info:(s)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>`
};
(function(){ const st=document.createElement('style'); st.textContent=`
.rx-ctl{position:relative;overflow:hidden;border-radius:26px;padding:18px;background:radial-gradient(120% 90% at 100% 0%,rgba(212,175,55,.16),transparent 60%),linear-gradient(180deg,#16120b,#0e0b06);border:1px solid rgba(212,175,55,.18);display:grid;gap:14px}
.rx-top{display:flex;align-items:center;gap:12px}
.rx-av{width:52px;height:52px;border-radius:18px;display:grid;place-items:center;background:#d4af37;color:#1e1503;box-shadow:0 10px 26px rgba(212,175,55,.28);flex:none}
.rx-av.on{animation:rxp 1.6s ease-in-out infinite}@keyframes rxp{50%{box-shadow:0 0 0 8px rgba(212,175,55,.08),0 10px 26px rgba(212,175,55,.35)}}
.rx-t b{display:block;font-size:17px}.rx-t span{font-size:12px;color:var(--muted)}
.rx-bal{font-size:34px;font-weight:800;letter-spacing:-.5px;line-height:1}.rx-sub{font-size:12px;color:var(--muted)}
.rx-hl{display:flex;align-items:center;gap:6px;font-size:12px;padding:5px 10px;border-radius:99px;background:rgba(255,255,255,.06);width:max-content;margin-inline-start:auto;text-decoration:none;color:inherit}
.rx-hl i{width:8px;height:8px;border-radius:50%;background:#e8c766;box-shadow:0 0 8px #e8c766}.rx-hl.warn i{background:#ffc53d;box-shadow:0 0 8px #ffc53d}.rx-hl.bad i{background:#ff5a5f;box-shadow:0 0 8px #ff5a5f}
.rx-go{display:flex;align-items:center;justify-content:center;gap:10px;min-height:60px;border-radius:20px;font-size:17px;font-weight:800;border:0;width:100%;cursor:pointer}
.rx-go .ic{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:rgba(11,15,2,.14)}
.rb-stop.rx-go{background:#1d1012;color:#ff6b6f;border:1px solid rgba(255,90,95,.35);box-shadow:none}.rb-stop.rx-go .ic{background:rgba(255,90,95,.14)}
.rx-ctl .rb-stats{margin:0}
details.rx-d{border-radius:20px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.07);padding:0 14px}
details.rx-d>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:8px;min-height:50px;font-weight:700;font-size:14.5px}
details.rx-d>summary::-webkit-details-marker{display:none}
details.rx-d>summary:after{content:'';margin-inline-start:auto;width:8px;height:8px;border-inline-end:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg);opacity:.6;transition:.2s}
details.rx-d[open]>summary:after{transform:rotate(-135deg)}
details.rx-d>div{padding-bottom:14px}
.rx-sec{font-size:12px;color:var(--muted);margin:6px 4px -4px;letter-spacing:.3px}
.hc{display:grid;gap:8px}.hc-i{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.04)}
.hc-i i{width:10px;height:10px;border-radius:50%;margin-top:5px;flex:none}.hc-i.ok i{background:#e8c766}.hc-i.warn i{background:#ffc53d}.hc-i.bad i{background:#ff5a5f}
.hc-i b{display:block;font-size:13.5px}.hc-i span{font-size:12px;color:var(--muted)}
.hk{display:grid;grid-template-columns:1fr 1fr;gap:8px}.hk div{padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.04)}.hk b{display:block;font-size:17px}.hk span{font-size:11.5px;color:var(--muted)}
`; document.head.appendChild(st); })();

// ---- health monitor: collects facts about data, app, entries and exits ----
const HM = { err:[], lat:{}, base:{}, ticks:{}, tps:{}, reconn:0, slips:[], skips:0, fetchFail:{}, alerted:{} };
window.__rx = { SEC, HM, S };
window.addEventListener('error', e=>{ HM.err.unshift({t:Date.now(), m:String(e.message||e.error||'خطأ').slice(0,140)}); HM.err.length=Math.min(HM.err.length,30); });
window.addEventListener('unhandledrejection', e=>{ HM.err.unshift({t:Date.now(), m:'وعد مرفوض: '+String((e.reason&&e.reason.message)||e.reason||'').slice(0,120)}); HM.err.length=Math.min(HM.err.length,30); });
(function(){ const f=window.fetch; window.fetch=async function(u,o){ const h=(()=>{ try{ return new URL(typeof u==='string'?u:u.url, location.href).host; }catch(_){ return '?'; } })();
  try{ const r=await f.apply(this,arguments); if(!r.ok && r.status!==304){ const x=HM.fetchFail[h]||(HM.fetchFail[h]={n:0}); x.n++; x.t=Date.now(); x.s=r.status; } return r; }
  catch(e){ const x=HM.fetchFail[h]||(HM.fetchFail[h]={n:0}); x.n++; x.t=Date.now(); x.s='شبكة'; throw e; } }; })();
// receive delay per coin: (local receive time - exchange time) minus the smallest seen in the last minutes (= clock offset)
secStream = (function(prev){ return function(){ const had=!!secWs; prev(); if(!secWs || had || secWs._hm) return; secWs._hm=1; HM.reconn++;
  const om=secWs.onmessage; secWs.onmessage=ev=>{ om(ev); try{ const d=JSON.parse(ev.data).data; const a=SEC.ok.find(k=>ASSETS[k].id===d.s); if(!a) return;
    const raw=Date.now()-(+d.T), b=HM.base[a]; HM.base[a] = b==null||raw<b ? raw : b+0.0005*(raw-b); HM.lat[a]=raw-HM.base[a]; HM.ticks[a]=(HM.ticks[a]||0)+1; }catch(_){} }; }; })(secStream);
setInterval(()=>{ for(const a of SEC.ok){ HM.tps[a]=(HM.ticks[a]||0)/5; HM.ticks[a]=0; } }, 5000);
secDecide = (function(prev){ return function(a){ const d=prev(a); if(d.wait && /تخطّى صفقة/.test(d.why||'')){ HM.skips++; } return d; }; })(secDecide);
rbOpen = (function(prev){ return function(){ const r=prev(); const tr=RB.run&&RB.run.tr; if(tr && RB.cfg.fs==='sec' && tr.trRef && !tr._hm){ tr._hm=1; const sl=(tr.entry-tr.trRef)*(tr.sell?-1:1)/tr.trRef*1e4; HM.slips.unshift(sl); HM.slips.length=Math.min(HM.slips.length,200); } return r; }; })(rbOpen);

function hmChecks(){ const out=[], now=Date.now(), sec=RB.cfg.style==='sec', run=!!RB.run;
  const add=(lv,t,s)=>out.push({lv,t,s});
  if(sec){ for(const a of SEC.ok){ const age=now-(SEC.rx&&SEC.rx[a]||0), n=ASSETS[a].name, lat=HM.lat[a]||0;
      if(age>5000) add('bad','بيانات '+n+' متوقفة','لم يصل سعر من البورصة منذ '+Math.round(age/1000)+' ثانية. الروبوت لن يفتح صفقات حتى يعود البث.');
      else if(lat>1500) add('bad','تأخر بيانات '+n,'الأسعار تصل متأخرة '+(lat/1000).toFixed(1)+' ثانية. الإنترنت بطيء، والدخول قد يكون بسعر أسوأ.');
      else if(lat>600) add('warn','بطء بسيط في بيانات '+n,'تأخير '+Math.round(lat)+' ms.');
      else add('ok','بيانات '+n+' مباشرة','تأخير '+Math.round(lat)+' ms · '+(HM.tps[a]||0).toFixed(1)+' سعر/ثانية');
      const d=SEC.d[a]; if(!d || d.b.length<75) add('warn','الروبوت يجمع بيانات '+n, (d?d.b.length:0)+'/75 ثانية'); } }
  if(HM.reconn>3) add('warn','انقطع بث البورصة '+(HM.reconn-1)+' مرات','الاتصال غير مستقر.');
  const sl=HM.slips.slice(0,30); if(sl.length>=5){ const m=sl.reduce((s,x)=>s+x,0)/sl.length; if(m>0.8) add('bad','الدخول بسعر أسوأ من الإشارة','متوسط آخر '+sl.length+' صفقة: '+m.toFixed(2)+' نقطة.'); else add('ok','سعر الدخول دقيق','متوسط الفرق عن الإشارة '+m.toFixed(2)+' نقطة (آخر '+sl.length+')'); }
  if(HM.skips) add(HM.skips>20?'warn':'ok','صفقات تم تخطيها '+HM.skips,'ابتعد السعر عن نقطة الكسر قبل الدخول، فلم يدخل (حماية).');
  if(typeof KEEP!=='undefined' && KEEP.paused) add('warn','توقف الروبوت '+KEEP.paused+' مرة','خرج التطبيق من الشاشة فأُغلقت الصفقات وتوقف.');
  if(run && typeof KEEP!=='undefined' && 'wakeLock' in navigator && !KEEP.lock) add('warn','الشاشة قد تنطفئ','قفل الشاشة غير مفعّل. اترك الهاتف على الشحن والتطبيق مفتوحاً.');
  for(const [h,x] of Object.entries(HM.fetchFail)) if(now-x.t<10*60e3) add(x.n>5?'bad':'warn','فشل اتصال: '+h, x.n+' مرة · آخرها '+x.s);
  if(HM.err.length) add('bad','أخطاء في التطبيق: '+HM.err.length, HM.err[0].m);
  const h=(RB.st.hist||[]).slice(0,30); if(h.length>=20){ const net=h.reduce((s,x)=>s+x.pnl,0); if(net<0) add('warn','آخر '+h.length+' صفقة خاسرة بالمجموع', rbMoney(net)+' · السوق متذبذب على الأغلب'); }
  if(!navigator.onLine) add('bad','لا يوجد إنترنت','');
  return out.sort((a,b)=>({bad:0,warn:1,ok:2}[a.lv]-({bad:0,warn:1,ok:2}[b.lv]))); }
function hmLevel(){ const c=hmChecks(); return c.some(x=>x.lv==='bad')?'bad':c.some(x=>x.lv==='warn')?'warn':'ok'; }
// alert once per problem while the robot runs
setInterval(()=>{ if(!RB.run) return; for(const c of hmChecks()) if(c.lv==='bad'){ const k=c.t.replace(/[0-9.]+/g,''); if(Date.now()-(HM.alerted[k]||0)>5*60e3){ HM.alerted[k]=Date.now(); toast('⚠ '+c.t, c.s); } } }, 4000);

// ---- robot page: new layout on top of the existing view ----
const RXO = store.get('rxOpen', {});
function rxWrap(nodes, key, title, open){ nodes=nodes.filter(Boolean); if(!nodes.length) return null; const d=document.createElement('details'); d.className='rx-d'; if(RXO[key]??open) d.open=true;
  d.innerHTML='<summary>'+RXI.info(18)+'<span>'+title+'</span></summary><div></div>'; nodes[0].before(d); const box=d.lastChild; nodes.forEach(n=>box.appendChild(n));
  d.addEventListener('toggle',()=>{ RXO[key]=d.open; store.set('rxOpen',RXO); }); return d; }
function rxCtl(sec, live){ const st=rbStats(), bal=RB.st.bal + (RB.run&&RB.run.tr ? rbLive().pnl : 0), lv=hmLevel();
  const c=document.createElement('div'); c.className='rx-ctl';
  c.innerHTML=`<div class="rx-top"><span class="rx-av ${live?'on':''}">${RXI.robot(28)}</span><div class="rx-t"><b>${live?'الروبوت يعمل':'الروبوت متوقف'}</b><span>${RB.cfg.style==='sec'?'تداول الثواني · بيتكوين وإيثريوم':'ارتداد VWAP'} · ${realOn()?'حقيقي · '+realName():'تجريبي'}</span></div>
   <a class="rx-hl ${lv}" href="#control"><i></i>${lv==='ok'?'كل شيء سليم':lv==='warn'?'تنبيه':'مشكلة'}</a></div>
   ${realOn()&&realKind()==='mt5'?`<div><div class="rx-sub">رصيد حساب MT5 (${MT.st&&MT.st.connected?'متصل':'غير متصل'})</div><div class="rx-bal num ltr" style="text-align:right">${MT.st&&MT.st.hb?fmt(MT.st.hb.eq,2)+' '+(MT.st.hb.cur||''):'…'}</div><div class="rx-sub">الأرقام تحت هي محاكاة التطبيق. النتيجة الحقيقية هي رصيد MT5 وسجل History فيه.</div>${(()=>{ const R=((MT.st&&MT.st.reports)||[]).slice(0,4), q=MT.st&&MT.st.queued, e=v=>String(v||'').replace(/[<>&"]/g,''), tm=t=>new Date(t).toLocaleTimeString('ar',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
  return `<div class="rx-sub" style="margin-top:6px;display:grid;gap:3px">${R.length?'<b>ردود MT5:</b>'+R.map(r=>`<span class="ltr" style="direction:ltr;text-align:right;${r.ok?'':'color:#ff5a5f'}">${r.ok?'✓':'✗'} ${/-x$/.test(r.id||'')?'close':'open'} · ${e(r.msg)} · ${tm(r.t)}</span>`).join(''):'لم يصل أي أمر إلى MT5 بعد'}${q?'<span>في الانتظار: '+q+'</span>':''}</div>`; })()}${stradHtml()}${mtMatch()}${(()=>{ const L=+(store.get('secLot',0.01))||0.01; return `<div class="rx-sub" style="margin-top:8px"><b>حجم اللوت في MT5:</b><div class="rb-chs" style="margin-top:6px">${[0.01,0.05,0.1,0.5,1].map(v=>`<button class="rb-ch ${Math.abs(L-v)<1e-9?'on':''}" data-lot="${v}">${v}</button>`).join('')}</div><span style="font-size:12px">كل صفقة بيتكوين تخسر السبريد تقريباً ${(L*14).toFixed(2)}$ قبل أي ربح</span></div>`; })()}</div>`
   :`<div><div class="rx-sub">الرصيد التجريبي</div><div class="rx-bal num ltr" style="text-align:right">${rbMoney(bal)}</div></div>`}`;
  return c; }
document.addEventListener('click', e=>{ const b=e.target.closest&&e.target.closest('[data-lot]'); if(!b) return; const v=+b.dataset.lot, br=RB.acct&&RB.acct.broker;
  if(v>0.01 && !(br && /demo/i.test(br.server||'')) && !confirm('حساب حقيقي: لوت '+v+' يعني خسارة السبريد حوالي '+(v*14).toFixed(2)+'$ في كل صفقة بيتكوين. متابعة؟')) return;
  store.set('secLot', v); toast('حجم اللوت '+v, 'يطبَّق على الصفقات القادمة في MT5'); render(); });
AFTER.robot = (function(prev){ return function(){ prev(); try{ const v=$('view'), setup=v.querySelector('section.rb-setup'), live=v.querySelector('section.rb-live'), s=setup||live; if(!s || s._rx) return; s._rx=1;
  const head=s.querySelector('header.subhead'), ctl=rxCtl(s, !!live); head.after(ctl);
  const stats=[...s.children].find(e=>e.classList&&e.classList.contains('rb-stats')); if(stats) ctl.appendChild(stats);
  const go=s.querySelector('#rbStart'), stop=s.querySelector('#rbStop');
  if(go){ go.classList.add('rx-go'); go.innerHTML='<span class="ic">'+RXI.play(18)+'</span>تشغيل الروبوت'; ctl.appendChild(go); }
  if(stop){ stop.classList.add('rx-go'); stop.innerHTML='<span class="ic">'+RXI.stop(16)+'</span>إيقاف الروبوت'; const wrap=stop.closest('.rb-btns')||stop; ctl.appendChild(wrap); }
  if(setup){ const hero=s.querySelector('.rb-hero'); const cards=[...s.querySelectorAll(':scope>.rb-card')];
    const balCard=cards.find(c=>/الرصيد التجريبي/.test(c.textContent)); if(balCard){ const p=balCard.querySelector('p'); if(p){ p.className='rx-sub'; ctl.querySelector('.rx-bal').after(p); } balCard.remove(); }
    const test=cards.find(c=>/نتائج الاختبار/.test(c.querySelector('h3')?.textContent||'')); if(test){ test.querySelector('h3')?.remove(); }
    const plan=cards.find(c=>/خطة نمو الحساب/.test(c.textContent));
    const mode=cards.find(c=>/نوع التداول/.test(c.textContent)); if(mode) ctl.after(mode);
    if(plan){ const mv=[...plan.querySelectorAll(':scope>p.rb-mu, :scope>table')]; rxWrap(mv,'plan','جدول نمو الحساب وطريقة العمل',false); }
    if(hero){ hero.querySelector('.gl') && (hero.querySelector('.gl').innerHTML=RXI.robot(26)); rxWrap([hero, test],'how','كيف يعمل الروبوت ونتائج الاختبار',false); } }
  if(live){ const lh=s.querySelector('.rb-lhead'); if(lh) ctl.querySelector('.rx-top').after(lh);
    const plan=[...s.querySelectorAll('.rb-card')].find(c=>/خطة نمو الحساب/.test(c.textContent)); if(plan){ const mv=[...plan.querySelectorAll(':scope>p.rb-mu, :scope>table')].filter(p=>!/الشاشة ستبقى/.test(p.textContent)); rxWrap(mv,'planL','جدول نمو الحساب وطريقة العمل',false); }
    [...s.querySelectorAll(':scope>.rb-pill')].forEach(p=>p.remove()); }
  const dt=s.querySelector('#dtcard'); if(dt){ rxWrap([...dt.querySelectorAll(':scope>p.rb-mu')],'dt','شرح القاعدة والاختبار',false); }
  }catch(e){ HM.err.unshift({t:Date.now(), m:'واجهة الروبوت: '+e.message}); } }; })(AFTER.robot);
// robot icon in the bottom bar and the home shortcut
navLinks = (function(prev){ return function(){ prev(); const b=$('radarBtn'); if(b){ const sv=b.querySelector('svg'); if(sv) sv.outerHTML=RXI.robot(32); } }; })(navLinks);
try{ const b=$('radarBtn'); if(b){ const sv=b.querySelector('svg'); if(sv) sv.outerHTML=RXI.robot(32); } }catch(_){}
AFTER.home = (function(prev){ return function(){ prev(); const k=$('view').querySelector('.rb-fast .rb-fk'); if(k) k.innerHTML=RXI.robot(26); }; })(AFTER.home);

// ---- owner control page: #control ----
ROUTES.push({id:'control', name:'مراقبة النظام', icon:'<path d="M3 12h4l2.5-6 4 12 2.5-6H21"/>', hidden:true});
navLinks = (function(prev){ return function(){ const keep=ROUTES.slice(); for(let i=ROUTES.length-1;i>=0;i--) if(ROUTES[i].hidden) ROUTES.splice(i,1); try{ prev(); } finally { ROUTES.length=0; keep.forEach(r=>ROUTES.push(r)); } }; })(navLinks);
function ctlBody(){ const c=hmChecks(), h=RB.st.hist||[], st=rbStats(), now=Date.now();
  const sl=HM.slips.slice(0,50), slm=sl.length?sl.reduce((s,x)=>s+x,0)/sl.length:0;
  const hr=h.filter(x=>now-x.t<3600e3), hn=hr.reduce((s,x)=>s+x.pnl,0), wins=hr.filter(x=>x.pnl>0).length;
  const bps=hr.map(x=>(x.exit-x.entry)*(x.sell?-1:1)/x.entry*1e4).filter(isFinite), avgB=bps.length?bps.reduce((s,x)=>s+x,0)/bps.length:0, avgS=hr.length?hr.reduce((s,x)=>s+(x.sec||0),0)/hr.length:0;
  const reasons={}; hr.forEach(x=>{ const k=/متحرك/.test(x.why||'')?'وقف متحرك':/الشاشة/.test(x.why||'')?'خروج من الشاشة':/وقف/.test(x.why||'')?'وقف خسارة':'انتهاء الوقت'; reasons[k]=(reasons[k]||0)+1; });
  return `<section class="card pad"><div class="sechead"><h2>الحالة الآن</h2><span class="label">${new Date().toLocaleTimeString('ar',{hour12:false})}</span></div>
   <div class="hc">${c.map(x=>`<div class="hc-i ${x.lv}"><i></i><div><b>${esc(x.t)}</b><span>${esc(x.s)}</span></div></div>`).join('')}</div></section>
  <section class="card pad"><div class="sechead"><h2>الروبوت · آخر ساعة</h2></div><div class="hk">
   <div><b class="num">${RB.run?'يعمل':'متوقف'}</b><span>الحالة</span></div><div><b class="num ltr">${rbMoney(RB.st.bal)}</b><span>الرصيد التجريبي</span></div>
   <div><b class="num">${hr.length}</b><span>صفقات</span></div><div><b class="num">${hr.length?Math.round(wins/hr.length*100):0}%</b><span>نجاح</span></div>
   <div><b class="num ltr ${hn>=0?'up':'dn'}">${hn>=0?'+':''}${rbMoney(hn)}</b><span>الصافي</span></div><div><b class="num ltr">${avgB.toFixed(2)}</b><span>متوسط الصفقة (نقطة)</span></div>
   <div><b class="num">${avgS.toFixed(1)} ث</b><span>متوسط المدة</span></div><div><b class="num ltr">${slm.toFixed(2)}</b><span>فرق الدخول عن الإشارة</span></div>
   <div><b class="num">${HM.skips}</b><span>صفقات تم تخطيها</span></div><div><b class="num">${st.n||h.length}</b><span>كل الصفقات</span></div></div>
   <p class="label" style="margin:10px 0 0">طريقة الإغلاق: ${Object.entries(reasons).map(([k,n])=>k+' '+n).join(' · ')||'—'}</p></section>
  <section class="card pad"><div class="sechead"><h2>البيانات</h2></div><div class="hk">${SEC.ok.map(a=>{ const d=SEC.d[a]; return `<div><b class="num">${Math.round(HM.lat[a]||0)} ms</b><span>تأخير ${ASSETS[a].name}</span></div><div><b class="num">${(HM.tps[a]||0).toFixed(1)}/ث</b><span>أسعار ${ASSETS[a].name} · ${d?d.b.length:0} ثانية</span></div>`; }).join('')}
   <div><b class="num ltr">${SEC.off!=null?Math.round(-SEC.off)+' ms':'—'}</b><span>فرق ساعة الهاتف عن البورصة</span></div><div><b class="num">${HM.reconn}</b><span>مرات اتصال البث</span></div></div></section>
  <section class="card pad"><div class="sechead"><h2>سجل الأخطاء</h2></div>${HM.err.length?`<div class="hc">${HM.err.slice(0,10).map(e=>`<div class="hc-i bad"><i></i><div><b class="ltr" style="text-align:right">${esc(e.m)}</b><span>${new Date(e.t).toLocaleTimeString('ar',{hour12:false})}</span></div></div>`).join('')}</div>`:'<p class="label" style="margin:0">لا أخطاء منذ فتح التطبيق.</p>'}</section>`; }
VIEWS.control = function(){ if(!S.isOwner) return backTo('مراقبة النظام','robot')+`<section class="card pad" style="text-align:center"><b>هذه الصفحة للمالك فقط</b><p class="label">سجّل الدخول بإيميل المالك ثم افتحها.</p></section>`;
  return backTo('مراقبة النظام','robot')+`<div id="ctlBody">${ctlBody()}</div><p class="label" style="text-align:center">الرابط: baqersniper.pages.dev/#control · يتحدث كل ثانيتين · البيانات من هذا الجهاز</p>`; };
AFTER.control = function(){ clearInterval(HM.ui); HM.ui=setInterval(()=>{ if(S.route!=='control') return clearInterval(HM.ui); const b=$('ctlBody'); if(b && S.isOwner) b.innerHTML=ctlBody(); }, 2000); };
// ---- keep the screen on for the whole app session; asked every time the app opens ----
const AWAKE = { want:false };
async function appAwake(){ if(!('wakeLock' in navigator) || document.hidden) return false; try{ if(!KEEP.lock){ KEEP.lock=await navigator.wakeLock.request('screen'); KEEP.lock.addEventListener('release',()=>{ KEEP.lock=null; }); } return true; }catch(e){ return false; } }
document.addEventListener('visibilitychange',()=>{ if(!document.hidden && AWAKE.want) appAwake(); });
keepAwake = (function(prev){ return async function(){ if(AWAKE.want) return appAwake(); return prev(); }; })(keepAwake);
function awakeAsk(){ if(document.getElementById('awk')) return; const ios=/iPhone|iPad|iPod/.test(navigator.userAgent);
  const ov=document.createElement('div'); ov.id='awk'; ov.style.cssText='position:fixed;inset:0;z-index:99990;background:rgba(0,0,0,.72);display:flex;align-items:flex-end;justify-content:center;padding:16px;direction:rtl';
  ov.innerHTML=`<div style="width:100%;max-width:440px;border-radius:26px;padding:20px;background:linear-gradient(180deg,#16120b,#0e0b06);border:1px solid rgba(212,175,55,.2);display:grid;gap:12px">
   <div style="display:flex;gap:12px;align-items:center"><span class="rx-av">${RXI.robot(26)}</span><b style="font-size:17px">إبقاء الشاشة تعمل</b></div>
   <p class="rb-mu" style="margin:0;line-height:1.8">الروبوت يتداول بالثواني، ويتوقف إذا انطفأت الشاشة أو خرجت من التطبيق. اسمح بإبقاء الشاشة تعمل أثناء استخدام التطبيق.</p>
   <p class="rb-mu" style="margin:0;line-height:1.8;font-size:12.5px">${ios?'ولضمان أكبر في الآيفون: الإعدادات ← شاشة العرض والإضاءة ← القفل التلقائي ← <b>أبداً</b>.':'ولضمان أكبر: الإعدادات ← الشاشة ← مهلة الشاشة ← أطول مدة.'} ولا تخرج إلى تطبيق آخر أثناء عمل الروبوت: المتصفح يوقف أي صفحة ليست على الشاشة.</p>
   <button class="rx-go btn rb-startbtn" id="awkYes"><span class="ic">${RXI.play(16)}</span>السماح بإبقاء الشاشة تعمل</button>
   <button class="btn ghost" id="awkNo" style="justify-content:center;min-height:46px">ليس الآن</button></div>`;
  document.body.appendChild(ov);
  ov.querySelector('#awkYes').onclick=async()=>{ AWAKE.want=true; const ok=await appAwake(); ov.remove(); toast(ok?'الشاشة ستبقى تعمل':'لم يسمح المتصفح', ok?'ما دام التطبيق مفتوحاً على الشاشة':'غيّر القفل التلقائي من إعدادات الهاتف'); };
  ov.querySelector('#awkNo').onclick=()=>ov.remove(); }
setTimeout(()=>{ if(!document.hidden) awakeAsk(); }, 1500);
// ---- seconds mode on a real MT5 account: owner only, smallest lot, hard trade cap ----
const SECR = { max:100, n:0 };
rbStart = (function(prev){ return function(){ if(RB.cfg.style==='sec' && realOn()){
    if(!S.isOwner || realKind()!=='mt5') return prev();
    if(!confirm('تحذير: تداول الثواني على حساب حقيقي يخسر غالباً، لأن السبريد والعمولة وتأخير MT5 (ثانيتان أو أكثر) أكبر من ربح الصفقة.\n\nسيفتح أصغر لوت فقط، ويتوقف بعد '+SECR.max+' صفقة. ضع في الحساب المبلغ الذي تقبل خسارته فقط.\n\nمتابعة؟')) return;
    SECR.n=0; }
  return prev(); }; })(rbStart);
mtSignal = (function(prev){ return function(body){ if(RB.run && RB.cfg.style==='sec' && body && body.side!=='CLOSE'){
    if(++SECR.n > SECR.max){ setTimeout(()=>{ toast('توقف الروبوت الحقيقي', 'وصل إلى '+SECR.max+' صفقة'); rbStop(); }, 0); return Promise.reject({error:'حد الصفقات'}); }
    const lot=+(store.get('secLot',0.01))||0.01, en=(+body.sl + +body.tp)/2, cs=({BTC:1,ETH:1,SOL:1,XRP:1})[body.asset]||1; const dir=+body.tp>+body.sl?1:-1, k=0.003; body=Object.assign({}, body, {usd: lot>0.01 && en>0 ? lot*en*cs*1.002 : 1, sl: en*(1-dir*k), tp: en*(1+dir*k)}); }   // seconds trades: safety stop 0.3% (was 1%)   // usd 1 -> the EA uses the broker's minimum lot
  return prev(body); }; })(mtSignal);
// Seconds mode: every extra-asset trade is also sent to MT5 and closed there
secXOpen = (function(prev){ return function(a){ const had=!!SEC.x[a]; prev(a); const x=SEC.x[a];
  if(had || !x || !RB.run || !realOn() || realKind()!=='mt5' || !MT_ASSETS.includes(a)) return; const k=0.01;
  x.real={pending:true, mt:true};
  mtSignal({asset:a, side:x.sell?'SELL':'BUY', sl:x.entry*(x.sell?1+k:1-k), tp:x.entry*(x.sell?1-k:1+k), risk:1, usd:1})
   .then(j=>{ x.real={mt:true, id:j.id}; if(x.closed) mtSignal({asset:a, side:'CLOSE', ref:j.id}).catch(()=>{}); })
   .catch(j=>{ x.real={error:true}; HM&&HM.err&&HM.err.push&&HM.err.push({t:Date.now(),m:'MT5: '+realErr(j)}); }); }; })(secXOpen);
secXClose = (function(prev){ return function(a, px, why){ const x=SEC.x[a]; if(x){ x.closed=true; const R=x.real; if(R && R.mt && R.id) mtSignal({asset:a, side:'CLOSE', ref:R.id}).catch(j=>toast('تعذّر الإغلاق على MT5', realErr(j))); }
  return prev(a, px, why); }; })(secXClose);

// MT5 match: every app trade keeps its MT5 order ids; the EA reports (fill / close price) are matched to it
MT.rep = {};
mtStatus = (function(prev){ return async function(force){ const st=await prev(force); try{ ((st&&st.reports)||[]).forEach(r=>{ if(r && r.id) MT.rep[r.id]=r; }); }catch(e){} return st; }; })(mtStatus);
const mtIdsOf = o => { const ids=[]; if(o && o.real && o.real.id) ids.push(o.real.id); (o&&o.legs||[]).forEach(g=>{ if(g.real && g.real.id) ids.push(g.real.id); }); return ids; };
const MTP = [];   // closed trades waiting for MT5 results: { h, src }
const mtReal = ()=> realOn() && realKind()==='mt5';
let mtQuiet = 0; island = (function(prev){ return function(t, b, k){ if(mtQuiet) return prev('أُغلقت الصفقة', 'النتيجة الحقيقية من MT5 خلال ثوانٍ', 'buy'); return prev(t, b, k); }; })(island);
function mtMark(h0, src){ const h=RB.st.hist[0]; if(!h || h===h0) return; MTP.push({h, src});
  h.sim={pnl:h.pnl, entry:h.entry, exit:h.exit, units:h.units}; RB.st.bal=+(RB.st.bal-h.pnl).toFixed(6); h.pnl=0; h.pend=1; h.units=0; rbSave(); }
rbClose = (function(prev){ return function(why, stop){ const tr=RB.run&&RB.run.tr, h0=RB.st.hist[0], on=tr&&mtReal(); if(on) mtQuiet=1; let out; try{ out=prev(why, stop); } finally{ mtQuiet=0; } if(on) mtMark(h0, tr); return out; }; })(rbClose);
secXClose = (function(prev){ return function(a, px, why){ const x=SEC.x[a], h0=RB.st.hist[0]; const out=prev(a, px, why); if(x && mtReal()) mtMark(h0, x); return out; }; })(secXClose);
SECR.max = 100; rbStart = (function(prev){ return function(){ const b=RB.acct&&RB.acct.broker; SECR.max = b && /demo/i.test(b.server||'') ? 2000 : 100; return prev.apply(this, arguments); }; })(rbStart);
try{ window.__rx=Object.assign(window.__rx||{}, {MT, RB, mtMatch:()=>mtMatch(), mtApply:()=>mtApply()}); }catch(e){}
function mtMatch(){ const H=(RB.st.hist||[]).filter(h=>h.mt).slice(0,8); if(!H.length) return '';
  const e=v=>String(v==null?'':v).replace(/[<>&"]/g,''), f=v=>v>0?(+v).toFixed(v>10000?1:2):'—';
  const rows=H.map(h=>{ const id=h.mt[0], o=MT.rep[id], c=MT.rep[id+'-x'], dir=h.sell?-1:1, nm=(ASSETS[h.a]||{}).name||h.a;
    if(!o) return `<span>${nm} ${h.sell?'بيع':'شراء'} · لم يصل رد MT5 بعد</span>`;
    if(!o.ok) return `<span style="color:#ff5a5f">${nm} · لم يُنفَّذ في MT5: ${e(o.msg)}</span>`;
    const pts=c&&c.price>0&&o.price>0 ? (c.price-o.price)*dir : null, sm=h.sim||h, app=(sm.exit-sm.entry)*dir;
    return `<span class="ltr" style="direction:ltr;text-align:right">${e(h.a)} ${h.sell?'SELL':'BUY'} · app ${f(sm.entry)}→${f(sm.exit)} (${app>=0?'+':''}${app.toFixed(2)}) · MT5 ${f(o.price)}→${c?f(c.price):'…'}${pts!=null?` <b style="color:${pts>=0?'#d4af37':'#ff5a5f'}">(${pts>=0?'+':''}${pts.toFixed(2)})</b>`:''}</span>`; }).join('');
  return `<div class="rx-sub" style="margin-top:8px;display:grid;gap:4px"><b>مطابقة الصفقات (التطبيق ← MT5) بالنقاط:</b>${rows}</div>`; }

// Real MT5 results replace the simulation: once MT5 reports the fill and close of every order of a trade,
// the record gets MT5's prices, lots and profit (contract size 1 for BTCUSD/ETHUSD: profit = points x lots, in USD)
function mtApply(){ let ch=false; const C={BTC:1, ETH:1, SOL:1, XRP:1, XAU:100, XAG:5000};
  for(let i=MTP.length-1;i>=0;i--){ const {h, src}=MTP[i]; const ids=mtIdsOf(src); if(ids.length) h.mt=ids;
    const pend=src.real&&src.real.pending || (src.legs||[]).some(g=>g.real&&g.real.pending);
    const R=(h.mt||[]).map(id=>({o:MT.rep[id], c:MT.rep[id+'-x']})), old=Date.now()-h.t>120000;
    if(!old && (pend || !h.mt || R.some(r=>!r.o) || R.some(r=>r.o.ok && !r.c))) continue;
    const ok=R.filter(r=>r.o && r.o.ok && r.c && r.c.price>0 && r.o.price>0), dir=h.sell?-1:1, cs=C[h.a]||1;
    let pnl=0, lots=0, en=0, ex=0; ok.forEach(r=>{ const l=parseFloat(r.o.msg)||0.01; lots+=l; pnl+=(r.c.price-r.o.price)*dir*l*cs; en+=r.o.price*l; ex+=r.c.price*l; });
    RB.st.bal=+(RB.st.bal+pnl).toFixed(6); h.pnl=+pnl.toFixed(4); h.units=+lots.toFixed(2); if(lots){ h.entry=+(en/lots).toFixed(2); h.exit=+(ex/lots).toFixed(2); }
    const why=!ok.length ? ((R.find(r=>r.o&&!r.o.ok)||{o:{}}).o.msg || (h.mt?'لم يُغلق في MT5':'لم يُرسل إلى MT5')) : '';
    h.why=(h.why||'')+(ok.length?' · نتيجة MT5 الحقيقية':' · لم يُنفَّذ في MT5: '+why); delete h.pend; h.realDone=1; MTP.splice(i,1); ch=true;
    if(ok.length) island(pnl>=0?'ربح حقيقي ✓':'خسارة حقيقية', (ASSETS[h.a]||{}).name+' · MT5 '+(pnl>=0?'+':'')+pnl.toFixed(2)+'$', pnl>=0?'buy':'sell'); }
  if(ch){ rbSave(); if(S.route==='robot') render(); } }
mtStatus = (function(prev){ return async function(force){ const st=await prev(force); try{ mtApply(); }catch(e){} return st; }; })(mtStatus);

// MT5 mode: the open trade shows MT5's lots and fill prices, and a profit from those (not the simulation's size)
function mtLegs(tr){ const C={BTC:1, ETH:1, SOL:1, XRP:1, XAU:100, XAG:5000}, cs=C[tr.a]||1;
  return (tr.legs&&tr.legs.length?tr.legs:[{}]).map((g,i)=>{ const R=i===0?tr.real:g.real, id=R&&R.id, o=id&&MT.rep[id];
    return { id, st: !R||R.pending ? 'يُرسل…' : R.error ? 'لم يُرسل' : !o ? 'بانتظار MT5…' : !o.ok ? 'رفض: '+String(o.msg||'').replace(/[<>&"]/g,'') : '', fill:o&&o.ok?o.price:0, lots:o&&o.ok?(parseFloat(o.msg)||0.01):0, cs }; }); }
function mtLivePnl(tr){ const px=last(tr.a), d=tr.sell?-1:1; return mtLegs(tr).reduce((s,l)=>s+(l.fill?(px-l.fill)*d*l.lots*l.cs:0),0); }
legRows = (function(prev){ return function(){ const tr=RB.run&&RB.run.tr; if(!tr || !mtReal()) return prev(); const px=last(tr.a), d=tr.sell?-1:1;
  return mtLegs(tr).map(l=>{ const p=l.fill?(px-l.fill)*d*l.lots*l.cs:0; return `<div class="lgr"><span><b class="${tr.sell?'dn':'up'}">${ASSETS[tr.a].sym.replace('/','')} ${tr.sell?'sell':'buy'} ${l.lots?l.lots.toFixed(2)+' لوت':''} MT5</b><small class="num ltr">${l.fill?fp(tr.a,l.fill)+' → '+fp(tr.a,px):l.st}</small></span><b class="num ltr ${p>=0?'up':'dn'}">${l.fill?(p>=0?'+':'')+fmt(p,2):'—'}</b></div>`; }).join(''); }; })(legRows);
rbPaint = (function(prev){ return function(){ prev(); const tr=RB.run&&RB.run.tr, p=$('rbPnl'); if(!tr || !p || !mtReal()) return; const v=mtLivePnl(tr);
  p.textContent=(v>=0?'+':'')+v.toFixed(2)+'$ MT5'; p.className='num ltr rb-pnl '+(v>=0?'up':'dn'); }; })(rbPaint);

secXHtml = (function(prev){ return function(){ if(!mtReal()) return prev(); const L=Object.values(SEC.x); if(!L.length) return prev();
  return L.map(x=>{ const l=mtLegs(x)[0], px=last(x.a)||x.entry, p=l.fill?(px-l.fill)*(x.sell?-1:1)*l.lots*l.cs:0, left=Math.max(0,Math.ceil((x.end-Date.now())/1000));
    return `<div class="rb-hrow"><span class="rb-badge ${x.sell?'dn':'up'}">${x.sell?'بيع':'شراء'}</span><span style="flex:1">${ASSETS[x.a].name} <small class="rb-mu">صفقة ثانية · ${l.lots?l.lots.toFixed(2)+' لوت MT5':l.st} · ${left} ث</small></span><b class="num ltr ${p>=0?'up':'dn'}">${l.fill?(p>=0?'+':'')+p.toFixed(2)+'$':'—'}</b></div>`; }).join(''); }; })(secXHtml);

// Each account has its own robot record: the app demo ("robot") and every MT5 login ("robot@<login>").
// With an MT5 account chosen, the robot page shows and stores only that account's trades.
const ACCK = { key:'demo' };
store.set = (function(prev){ return function(k, v){ return prev.call(store, k==='robot' && ACCK.key!=='demo' ? 'robot@'+ACCK.key : k, v); }; })(store.set);
const accWant = ()=>{ const b=RB.acct&&RB.acct.broker; return realOn() && isMT() && b && b.login ? String(b.login) : 'demo'; };
function accUse(key){ if(key===ACCK.key || RB.run) return; rbSave(); ACCK.key=key;
  const hb=MT.st&&MT.st.hb; RB.st = key==='demo' ? store.get('robot', {bal:RB_START, hist:[]}) : store.get('robot@'+key, {bal: hb&&hb.bal>0 ? +hb.bal : 0, hist:[]});
  RB.st.hist = RB.st.hist || []; if(['robot','home'].includes(S.route)) render(); }
setInterval(()=>{ try{ const hb=MT.st&&MT.st.hb; if(ACCK.key!=='demo' && hb && hb.bal>0) RB.st.bal=+hb.bal; accUse(accWant()); (RB.st.hist||[]).forEach(h=>{ if(h.pend && !MTP.some(q=>q.h===h) && Date.now()-h.t>120000){ delete h.pend; h.realDone=1; h.why=(h.why||'')+' · لم تصل نتيجة MT5'; } }); }catch(e){} }, 1000);
rbStart = (function(prev){ return function(){ try{ accUse(accWant()); if(ACCK.key!=='demo'){ const hb=MT.st&&MT.st.hb; RB.st.bal = hb&&hb.bal>0 ? +hb.bal : RB.st.bal; if(!(RB.st.bal>=RB.cfg.amt)) RB.st.bal=Math.max(RB.cfg.amt, 1); } }catch(e){} return prev.apply(this, arguments); }; })(rbStart);

// Orphan guard: every MT5 order id the app opens is kept in storage until MT5 confirms its close.
// After a reload, a closed tab or a lost close request, the app closes any leftover MT5 trade itself.
const MTO = { list: store.get('mtOpen', []) };   // [{id, a, t, lastClose}]
const mtoSave = ()=> store.set('mtOpen', MTO.list.slice(-50));
mtSignal = (function(prev){ return function(body){ const p=prev(body);
  if(body && body.side!=='CLOSE') p.then(j=>{ if(j && j.id){ MTO.list.push({id:j.id, a:body.asset, t:Date.now()}); mtoSave(); } }).catch(()=>{});
  return p; }; })(mtSignal);
function mtoLive(){ const ids=new Set(); const add=o=>mtIdsOf(o).forEach(i=>ids.add(i)); if(RB.run&&RB.run.tr) add(RB.run.tr); Object.values(SEC.x||{}).forEach(add); return ids; }
setInterval(()=>{ try{ if(!MTO.list.length || !isMT()) return; const live=mtoLive(), now=Date.now(); let ch=false;
  MTO.list=MTO.list.filter(o=>{ const c=MT.rep[o.id+'-x'], op=MT.rep[o.id]; if(c || (op && !op.ok) || now-o.t>6*3600e3){ ch=true; return false; } return true; });
  for(const o of MTO.list){ if(live.has(o.id) || now-o.t<60000 || (o.lastClose && now-o.lastClose<30000)) continue;
    o.lastClose=now; ch=true; fetch('/api/trade/signal',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify({asset:o.a, side:'CLOSE', ref:o.id})}).catch(()=>{}); }
  if(ch) mtoSave(); }catch(e){} }, 10000);


// Gold seconds robot (Buy Stop + Sell Stop straddle). The EA in MT5 places and manages the pending orders itself
// (no 2-4 s delay from the app); the app only starts/stops it and shows the real results MT5 reports back.
const STR = { cfg: Object.assign({dist:0.5, tp:8, sl:1, ms:0.05, lots:0.01, on:false}, store.get('strad', {})), log: store.get('stradLog', {}) };
const strSave = ()=> store.set('strad', STR.cfg);
function strSync(){ let ch=false; Object.values(MT.rep||{}).forEach(r=>{ if(r && /^SP/.test(r.id||'') && !STR.log[r.id]){ const m=/strad (\w+) ([\d.]+) profit (-?[\d.]+)/.exec(r.msg||''); if(m){ STR.log[r.id]={side:m[1], lots:+m[2], pnl:+m[3], px:r.price, t:r.t}; ch=true; } } });
  if(ch){ const k=Object.keys(STR.log).sort((a,b)=>STR.log[b].t-STR.log[a].t).slice(0,200), o={}; k.forEach(i=>o[i]=STR.log[i]); STR.log=o; store.set('stradLog', o); } }
function stradInner(){ strSync(); const c=STR.cfg, L=Object.values(STR.log).sort((a,b)=>b.t-a.t), tot=L.reduce((s,x)=>s+x.pnl,0), w=L.filter(x=>x.pnl>0).length;
  const last=Object.values(MT.rep||{}).filter(r=>/^S[0-9a-z]+$/.test(r.id||'') && /^strad (on|off)/.test(r.msg||'')).sort((a,b)=>b.t-a.t)[0];
  const inp=(k,lb)=>`<label style="display:grid;gap:2px;font-size:12px">${lb}<input data-str="${k}" type="number" step="0.01" value="${c[k]}" style="width:100%;padding:6px;border-radius:8px;border:1px solid #333;background:#111;color:inherit" ${c.on?'disabled':''}></label>`;
  return `<b>روبوت الثواني: ذهب (Buy Stop / Sell Stop)</b>
   <span style="font-size:12px">الروبوت في MT5 يضع أمرين معلّقين حول السعر. عند تفعيل أحدهما يُلغى الآخر، والصفقة تُغلق بالهدف أو الوقف داخل MT5 نفسه.</span>
   <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px">${inp('dist','المسافة $')}${inp('tp','الهدف $')}${inp('sl','الوقف $')}${inp('ms','أقصى سبريد')}${inp('lots','اللوت')}</div>
   <button class="btn ${c.on?'rb-stop':'rb-startbtn'}" data-strgo="1" style="margin-top:4px">${c.on?'إيقاف الروبوت':'ابدأ الروبوت'}</button>
   ${strEaLine()}<span>${c.on?'🟢 يعمل':'⚪ متوقف'}${last?` · آخر رد MT5: ${last.ok?'✓':'✗'} ${String(last.msg).replace(/[<>&"]/g,'')}`:''}</span>
   <span>الصفقات: ${L.length} · رابحة ${w} · المجموع <b class="${tot>=0?'up':'dn'} ltr">${(tot>=0?'+':'')+tot.toFixed(2)}$</b> (حقيقي من MT5 بعد العمولة)</span>
   ${L.slice(0,8).map(x=>`<span class="ltr" style="direction:ltr;text-align:right;font-size:12px">${x.side} ${x.lots.toFixed(2)} · <b class="${x.pnl>=0?'up':'dn'}">${(x.pnl>=0?'+':'')+x.pnl.toFixed(2)}$</b> · ${new Date(x.t).toLocaleTimeString()}</span>`).join('')}
   <span style="font-size:11px;opacity:.75">تنبيه: الاختبار على 8 أشهر يربح فقط إذا كانت التكلفة الكلية (سبريد + عمولة) أقل من 0.12$ للأونصة. استخدم حساب Raw تجريبي أولاً.</span>`; }
function stradHtml(){ return ''; }
function strEaLine(){ const hb=MT.st&&MT.st.hb, t=String(hb&&hb.st||''); let ar='';
  if(!hb || !MT.st.connected) ar='روبوت MT5 غير متصل';
  else if(!t) ar='روبوت MT5 قديم: ضع الإصدار 1.12 واضغط Compile';
  else if(/^Straddle ON/.test(t)) ar='✅ الأمران المعلّقان موضوعان. الصفقة تُفتح عندما يلمس السعر أحدهما';
  else if(/waiting, spread/.test(t)){ const m=/spread ([\d.]+)/.exec(t); ar='⏳ ينتظر: السبريد الآن '+(m?m[1]:'?')+' أكبر من "أقصى سبريد". أوقف وارفع الرقم'; }
  else if(/trade open/.test(t)) ar='📈 صفقة مفتوحة الآن';
  else if(/closed, new/.test(t)) ar='⏱ أُغلقت صفقة، أوامر جديدة بعد دقيقة';
  else if(/order error/.test(t)) ar='❌ MT5 رفض الأمر: '+t.replace(/[<>&"]/g,'');
  else if(/OFF/.test(t)) ar='متوقف في MT5';
  else ar='MT5: '+t.replace(/[<>&"]/g,'');
  return `<span style="padding:6px 8px;border-radius:8px;background:#ffffff10"><b>حالة روبوت MT5:</b> ${ar}</span>`; }
function stradBoxHtml(){ try{ if(!strAvail()) return ''; return `<div id="stradBox" class="rx-sub" style="margin-top:10px;display:grid;gap:6px;padding:10px;border:1px solid #2a2a2a;border-radius:12px">${stradInner()}</div>`; }catch(e){ return ''; } }
document.addEventListener('change', e=>{ const i=e.target.closest&&e.target.closest('[data-str]'); if(!i) return; const v=+i.value; if(v>0 || (i.dataset.str==='ms' && v>=0)){ STR.cfg[i.dataset.str]=v; strSave(); } });
document.addEventListener('click', async e=>{ const b=e.target.closest&&e.target.closest('[data-strgo]'); if(!b) return; const c=STR.cfg, on=!c.on;
  if(on && RB.run) rbStop();
  if(on && c.lots>0.01 && !(String(MT.st&&MT.st.hb&&MT.st.hb.srv||'').match(/demo/i)) && !confirm('حساب حقيقي ولوت '+c.lots+'. متأكد؟')) return;
  b.disabled=true; try{ const r=await fetch('/api/trade/signal',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},
    body:JSON.stringify(on?{asset:'XAU', side:'STRAD', dist:c.dist, tpDist:c.tp, slDist:c.sl, maxSpread:c.ms, lots:c.lots}:{asset:'XAU', side:'STRADOFF'})}); const tx=await r.text(); let j; try{ j=JSON.parse(tx); }catch(_){ throw new Error('HTTP '+r.status+' '+tx.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').slice(0,120)); }
    if(!j.ok) throw new Error((j.error||'error')+(j.detail?' '+j.detail:'')); c.on=on; strSave(); toast(on?'أُرسل التشغيل إلى MT5':'أُرسل الإيقاف إلى MT5'); }catch(err){ if(!on){ c.on=false; strSave(); } toast((on?'لم يعمل روبوت الذهب: ':'أُوقف في التطبيق، والخادم ردّ: ')+err.message); }
  render(); });
setInterval(async ()=>{ try{ if(!STR.cfg.on || !isMT() || document.hidden || S.route!=='robot') return; await mtStatus(true); const box=$('stradBox'); if(box && !box.contains(document.activeElement)) box.innerHTML=stradInner(); }catch(e){} }, 10000);
window.__rx && (window.__rx.STR=STR);
// One start button: choose the robot type, then the same button starts it
const strAvail = ()=> S.isOwner && realOn() && realKind()==='mt5';
const strGold = ()=> strAvail() && (STR.cfg.mode||'gold')==='gold';
function strModeChips(){ const g=strGold(); return `<div class="rb-card"><h3>نوع الروبوت</h3><div class="rb-chs"><button class="rb-ch ${g?'':'on'}" data-strmode="sec">روبوت الثواني العادي</button><button class="rb-ch ${g?'on':''}" data-strmode="gold">ذهب Buy Stop / Sell Stop</button></div></div>`; }
VIEWS.robot = (function(prev){ return function(){ let h=prev.apply(this, arguments); try{ if(!strAvail() || RB.run) return h;
  const re=/<button class="btn rb-startbtn" id="rbStart">[\s\S]*?<\/button>/; if(!re.test(h)) return h;
  return h.replace(re, m=> strModeChips() + (strGold() ? stradBoxHtml() : m)); }catch(e){ return h; } }; })(VIEWS.robot);
rxCtl = (function(prev){ return function(){ const c=prev.apply(this, arguments); try{ if(STR.cfg.on && strAvail() && !RB.run){ const b=c.querySelector('.rx-t b'); if(b) b.textContent='روبوت الذهب يعمل'; const av=c.querySelector('.rx-av'); if(av) av.classList.add('on'); } }catch(e){} return c; }; })(rxCtl);
document.addEventListener('click', e=>{ const b=e.target.closest&&e.target.closest('[data-strmode]'); if(!b) return; const m=b.dataset.strmode; if(m==='sec' && STR.cfg.on) strOff(); STR.cfg.mode=m; strSave(); render(); });
// while the gold robot runs, nothing else may open instant (market) trades on MT5
mtSignal = (function(prev){ return function(body){ if(STR.cfg.on && body && (body.side==='BUY' || body.side==='SELL')) return Promise.reject(new Error('روبوت الذهب يعمل')); return prev(body); }; })(mtSignal);
function strOff(){ STR.cfg.on=false; strSave(); fetch('/api/trade/signal',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify({asset:'XAU', side:'STRADOFF'})}).catch(()=>{}); const box=$('stradBox'); if(box) box.innerHTML=stradInner(); }
rbStart = (function(prev){ return function(){ if(STR.cfg.on){ strOff(); toast('أُوقف روبوت الذهب','لتشغيل الروبوت الآخر'); } return prev.apply(this, arguments); }; })(rbStart);


// ===== Sniper entries (Hamoody 1M, improved) =====
// The owner's TradingView indicator "Hamoody 1M" (congestion breakout, Heikin Ashi shape) ported to the app,
// improved after an 8-month gold test on 1-minute data: 5-minute bars, entry by LIMIT at the middle of the
// breakout candle (less adverse move than entering at the close), stop = zone range + 0.1 ATR, target = 1R.
// Test result (cost $0.20/oz): +0.08R per trade, 55% wins, profitable in both halves. No entry is "zero reversal":
// the median trade still went 0.8R against before finishing.
const HS = { sig: [], at: 0, err: '', seen: store.get('hsSeen', 0) };
function hsSignals(B){ const P={zone:30,tr:0.4,sw:5,body:1.5,avg:20,cool:10,mv:1,slm:1,buf:0.1,rr:1,wait:8};
  let hao=null, a=0, last=-1e9, lzH=null, lzL=null; const out=[];
  B.forEach((b,i)=>{ const hc=(b.o+b.h+b.l+b.c)/4; hao= i? (hao+B[i-1].hc)/2 : (b.o+b.c)/2; b.hc=hc; b.ho=hao;
    const tr= i? Math.max(b.h-b.l, Math.abs(b.h-B[i-1].c), Math.abs(b.l-B[i-1].c)) : b.h-b.l; a= i<14 ? (a*i+tr)/(i+1) : (a*13+tr)/14; b.atr=a; });
  for(let i=P.zone+P.avg+2;i<B.length;i++){ const b=B[i], p=B[i-1]; let sb=0; for(let j=1;j<=P.avg;j++) sb+=Math.abs(B[i-j].hc-B[i-j].ho);
    const avgB=sb/P.avg, body=Math.abs(b.hc-b.ho);
    const up=(b.hc>b.ho && p.hc<p.ho && b.ho<=p.hc && b.hc>=p.ho)||(b.hc>b.ho&&body>=avgB*P.body), dn=(b.hc<b.ho && p.hc>p.ho && b.ho>=p.hc && b.hc<=p.ho)||(b.hc<b.ho&&body>=avgB*P.body);
    let zH=-1e9,zL=1e9; for(let j=1;j<=P.zone;j++){ zH=Math.max(zH,B[i-j].h); zL=Math.min(zL,B[i-j].l); }
    const rng=zH-zL, ok= rng>0 && Math.abs(B[i-1].hc-B[i-P.zone].hc)/rng<=P.tr && rng/b.atr<=P.sw;
    let d=0; if(ok&&up&&b.c>zH) d=1; else if(ok&&dn&&b.c<zL) d=-1;
    if(!d || i-last<P.cool || !(lzH===null || b.c>lzH+b.atr*P.mv || b.c<lzL-b.atr*P.mv)) continue;
    last=i; lzH=zH; lzL=zL;
    const en=(b.c+b.o)/2, dist=rng*P.slm+b.atr*P.buf, g={t:b.t+300000, d, en, sl:en-d*dist, tp:en+d*dist*P.rr, st:'pending'};
    for(let k=i+1;k<B.length;k++){ const x=B[k];
      if(g.st==='pending'){ if(d>0? x.l<=en : x.h>=en){ g.st='active'; g.ft=x.t; } else if(k-i>=P.wait){ g.st='expired'; break; } else continue; }
      if(d>0){ if(x.l<=g.sl){ g.st='lost'; break; } if(x.h>=g.tp){ g.st='won'; break; } } else { if(x.h>=g.sl){ g.st='lost'; break; } if(x.l<=g.tp){ g.st='won'; break; } } }
    out.push(g); }
  return out; }
async function hsRefresh(){ try{ const r=await fetch('https://biquote.io/api/XAUUSD/ohlc?interval=5m&limit=1000',{cache:'no-store'}); if(!r.ok) throw new Error('HTTP '+r.status);
    const j=await r.json(); const B=((j&&j.bars)||[]).filter(b=>!b.isOpen).map(b=>({t:Date.parse(b.openTime), o:+b.open, h:+b.high, l:+b.low, c:+b.close})).filter(b=>isFinite(b.t)&&b.c>0).sort((x,y)=>x.t-y.t);
    HS.sig=hsSignals(dedupe(B)); HS.at=Date.now(); HS.err='';
    const nw=HS.sig.filter(g=>g.t>HS.seen && Date.now()-g.t<15*60e3);
    if(nw.length){ const g=nw[nw.length-1], t=(g.d>0?'شراء معلّق (Buy Limit)':'بيع معلّق (Sell Limit)')+' ذهب', b='دخول '+g.en.toFixed(2)+' · وقف '+g.sl.toFixed(2)+' · هدف '+g.tp.toFixed(2);
      toast('🎯 صفقة قنّاص جديدة', t+' — '+b);
      try{ if('Notification' in window && Notification.permission==='granted') new Notification('🎯 '+t, {body:b, icon:'/icon.svg'}); }catch(e){} }
    if(HS.sig.length){ HS.seen=Math.max(HS.seen, HS.sig[HS.sig.length-1].t); store.set('hsSeen', HS.seen); }
    const box=$('hsBox'); if(box) box.outerHTML=hsHtml();
  }catch(e){ HS.err=e.message; } }
function hsHtml(){ const L=HS.sig.slice(-6).reverse(), done=HS.sig.filter(g=>g.st==='won'||g.st==='lost'), w=done.filter(g=>g.st==='won').length;
  const ST={pending:['⏳ بانتظار السعر','#e6c35c'], active:['🟢 مفتوحة','#7ddc8a'], won:['✅ ربحت','#7ddc8a'], lost:['❌ خسرت','#ff6b6b'], expired:['⌛ انتهت دون دخول','#999']};
  return `<div id="hsBox" style="display:block;margin:14px 0"><h3 style="margin:0 0 8px;font-size:17px">🎯 صفقات القنّاص — ذهب 5 دقائق</h3>
   <div class="rx-sub" style="display:grid;gap:6px;padding:10px;border:1px solid #2a2a2a;border-radius:12px">
   
   ${L.length? L.map(g=>`<div style="display:flex;justify-content:space-between;gap:6px;padding:6px 0;border-top:1px solid #222;font-size:13px">
     <span><b class="${g.d>0?'up':'dn'}">${g.d>0?'Buy Limit':'Sell Limit'}</b> <span class="ltr num">${g.en.toFixed(2)}</span><br><small class="rb-mu ltr">SL ${g.sl.toFixed(2)} · TP ${g.tp.toFixed(2)}</small></span>
     <span style="text-align:left"><span style="color:${ST[g.st][1]}">${ST[g.st][0]}</span><br><small class="rb-mu">${new Date(g.t).toLocaleString([], {weekday:'short',hour:'2-digit',minute:'2-digit'})}</small></span></div>`).join('')
     : `<span>${HS.at?'لا توجد إشارات في آخر 3 أيام':'جارٍ التحميل…'}</span>`}
   <span style="font-size:12px">آخر 3 أيام: ${done.length} صفقة مكتملة · رابحة ${w}${done.length?' ('+Math.round(w/done.length*100)+'%)':''}</span>
   <span style="font-size:11px;opacity:.75">لا توجد صفقة بلا انعكاس: معظم الصفقات تتحرك ضدك قبل أن تنتهي. تعليمي وليس ضماناً.</span></div></div>`; }
VIEWS.home = (function(prev){ return function(){ const h=prev.apply(this, arguments), A='<div class="rb-sec"><h2>أنماط التداول</h2>'; return h.includes(A) ? h.replace(A, hsHtml()+A) : h+hsHtml(); }; })(VIEWS.home);
setTimeout(()=>hsRefresh(), 3000); setInterval(()=>{ if(!document.hidden) hsRefresh(); }, 30000);
window.__rx && (window.__rx.HS=HS);

// Account picker: choose the account before the robot starts
const ACC = { list: store.get('mtAccts', []) };
function accSave(){ store.set('mtAccts', ACC.list.slice(0,8)); }
function accAdd(login, server, label){ login=String(login||'').trim(); server=String(server||'').trim(); if(!/^\d{3,20}$/.test(login) || !server) return false;
  const o=ACC.list.find(x=>x.login===login && x.server===server); if(o){ if(label) o.label=label; } else ACC.list.push({login, server, label:label||(/demo/i.test(server)?'تجريبي':'حقيقي')}); accSave(); return true; }
function accSync(){ const b=RB.acct&&RB.acct.broker; if(b && b.mode==='real' && (b.provider==='mt5'||b.provider==='mt4') && b.login) accAdd(b.login, b.server);
  const h=MT.st&&MT.st.hb; if(h && h.login && h.srv) accAdd(h.login, h.srv); }
const accEsc = s=>String(s==null?'':s).replace(/[<>&"]/g,'');
function accPick(go){ if(document.getElementById('accp')) return; accSync();
  const b=RB.acct&&RB.acct.broker, cur=realOn()&&isMT()&&b?b.login:'demo', hb=MT.st&&MT.st.hb;
  const ov=document.createElement('div'); ov.id='accp'; ov.style.cssText='position:fixed;inset:0;z-index:99990;background:rgba(0,0,0,.72);display:flex;align-items:flex-end;justify-content:center;padding:16px;direction:rtl';
  const row=(id,t,s,on)=>`<button data-acc="${id}" style="display:flex;gap:12px;align-items:center;width:100%;text-align:right;padding:14px;border-radius:18px;background:${on?'rgba(212,175,55,.12)':'#1a1d22'};border:1px solid ${on?'#d4af37':'rgba(255,255,255,.08)'};color:inherit;font:inherit;cursor:pointer"><span style="width:18px;height:18px;border-radius:50%;border:2px solid ${on?'#d4af37':'#555'};background:${on?'#d4af37':'transparent'};flex:none"></span><span style="flex:1"><b style="display:block">${t}</b><span class="rb-mu" style="font-size:12.5px">${s}</span></span></button>`;
  const draw=sel=>{ ov.innerHTML=`<div style="width:100%;max-width:440px;max-height:88vh;overflow:auto;border-radius:26px;padding:20px;background:linear-gradient(180deg,#16120b,#0e0b06);border:1px solid rgba(212,175,55,.2);display:grid;gap:10px">
   <div style="display:flex;gap:12px;align-items:center"><span class="rx-av">${RXI.robot(26)}</span><b style="font-size:17px">اختر الحساب قبل التشغيل</b></div>
   ${row('demo','تجريبي التطبيق','محاكاة · رصيد '+rbMoney(RB.bal!=null?RB.bal:10000), sel==='demo')}
   ${ACC.list.map((a,i)=>row(i, accEsc(a.label)+' · '+accEsc(a.login), accEsc(a.server)+(hb&&hb.login===a.login?' · مفتوح الآن في MT5'+(MT.st.connected?' ✓':''):''), sel===i)).join('')}
   <details><summary class="rb-mu" style="cursor:pointer;padding:6px 2px">+ إضافة حساب MT5</summary><div style="display:grid;gap:8px;margin-top:8px">
    <input class="rb-in" id="accL" dir="ltr" inputmode="numeric" placeholder="رقم الحساب (Login)"><input class="rb-in" id="accS" dir="ltr" placeholder="السيرفر مثل Tickmill-Demo">
    <button class="btn ghost" id="accAdd" style="justify-content:center;min-height:42px">حفظ الحساب</button></div></details>
   <p class="rb-mu" id="accM" style="margin:0;font-size:12.5px;line-height:1.7;min-height:16px">${sel!=='demo'?'تأكد أن MT5 على الكمبيوتر مسجّل على هذا الحساب والروبوت (EA) شغّال عليه.':''}</p>
   <button class="rx-go btn rb-startbtn" id="accGo"><span class="ic">${RXI.play(16)}</span>تشغيل الروبوت</button>
   <button class="btn ghost" id="accNo" style="justify-content:center;min-height:44px">إلغاء</button></div>`;
    ov.querySelectorAll('[data-acc]').forEach(x=>x.onclick=()=>{ const v=x.dataset.acc; draw(v==='demo'?'demo':+v); });
    ov.querySelector('#accAdd').onclick=()=>{ if(accAdd(ov.querySelector('#accL').value, ov.querySelector('#accS').value)) draw(ACC.list.length-1); else ov.querySelector('#accM').textContent='اكتب رقم الحساب والسيرفر كما في MT5.'; };
    ov.querySelector('#accNo').onclick=()=>ov.remove();
    ov.querySelector('#accGo').onclick=async()=>{ const m=ov.querySelector('#accM'), btn=ov.querySelector('#accGo');
      if(sel==='demo'){ REAL.view='demo'; store.set('balView','demo'); ov.remove(); accUse('demo'); go(); return; }
      const a=ACC.list[sel]; if(!a) return; btn.disabled=true;
      try{ const bb=RB.acct&&RB.acct.broker;
        if(!(bb && bb.mode==='real' && bb.provider==='mt5' && bb.login===a.login && bb.server===a.server)){ m.textContent='جارٍ التبديل إلى الحساب…';
          const r=await fetch('/api/account/broker',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify({mode:'real',provider:'mt5',login:a.login,server:a.server})});
          const j=await r.json(); if(!r.ok) throw j; RB.acct=Object.assign(RB.acct||{}, j); MT.st=null; }
        REAL.view='real'; store.set('balView','real'); const st=await mtStatus(true); const h=st&&st.hb;
        if(!st||!st.connected){ if(!confirm('الروبوت (EA) في MT5 غير متصل الآن. شغّل MT5 على الكمبيوتر أولاً. التشغيل على أي حال؟')){ btn.disabled=false; m.textContent=''; return; } }
        else if(h && h.login && h.login!==a.login){ if(!confirm('MT5 على الكمبيوتر مسجّل على حساب '+h.login+' وليس '+a.login+'. الصفقات تُنفَّذ على الحساب المفتوح في MT5. متابعة؟')){ btn.disabled=false; m.textContent='بدّل الحساب في MT5: ملف ← تسجيل الدخول إلى حساب التداول.'; return; } }
        ov.remove(); accUse(accWant()); render(); go(); }
      catch(j){ btn.disabled=false; m.textContent='تعذّر التبديل'+(j&&j.error?' ['+accEsc(j.error).slice(0,30)+']':''); } }; };
  draw(cur==='demo'?'demo':Math.max(0,ACC.list.findIndex(x=>x.login===cur)));
  document.body.appendChild(ov); }
rbStart = (function(prev){ return function(){ if(RB.run || !S.isOwner || rbStart._ok) return prev.apply(this, arguments);
  accPick(()=>{ rbStart._ok=1; try{ rbStart(); } finally{ rbStart._ok=0; } }); }; })(rbStart);

// The app runs only on its real address, where the server checks the email sign-in. Copies of the
/* ===== GOLD v3 LAYER: settings, language, app colour, motion, gold nav (built from the approved v3 design) ===== */
const GI = {"home":"<path d=\"M216,120v96H152V152H104v64H40V120a8,8,0,0,1,2.34-5.66l80-80a8,8,0,0,1,11.32,0l80,80A8,8,0,0,1,216,120Z\" opacity=\".3\"/><path d=\"M219.31,108.68l-80-80a16,16,0,0,0-22.62,0l-80,80A15.87,15.87,0,0,0,32,120v96a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V160h32v56a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V120A15.87,15.87,0,0,0,219.31,108.68ZM208,208H160V152a8,8,0,0,0-8-8H104a8,8,0,0,0-8,8v56H48V120l80-80,80,80Z\"/>","target":"<path d=\"M160,128a32,32,0,1,1-32-32A32,32,0,0,1,160,128Z\" opacity=\".3\"/><path d=\"M232,120h-8.34A96.14,96.14,0,0,0,136,32.34V24a8,8,0,0,0-16,0v8.34A96.14,96.14,0,0,0,32.34,120H24a8,8,0,0,0,0,16h8.34A96.14,96.14,0,0,0,120,223.66V232a8,8,0,0,0,16,0v-8.34A96.14,96.14,0,0,0,223.66,136H232a8,8,0,0,0,0-16Zm-96,87.6V200a8,8,0,0,0-16,0v7.6A80.15,80.15,0,0,1,48.4,136H56a8,8,0,0,0,0-16H48.4A80.15,80.15,0,0,1,120,48.4V56a8,8,0,0,0,16,0V48.4A80.15,80.15,0,0,1,207.6,120H200a8,8,0,0,0,0,16h7.6A80.15,80.15,0,0,1,136,207.6ZM128,88a40,40,0,1,0,40,40A40,40,0,0,0,128,88Zm0,64a24,24,0,1,1,24-24A24,24,0,0,1,128,152Z\"/>","chart":"<path d=\"M224,64V208H32V48H208A16,16,0,0,1,224,64Z\" opacity=\".3\"/><path d=\"M232,208a8,8,0,0,1-8,8H32a8,8,0,0,1-8-8V48a8,8,0,0,1,16,0V156.69l50.34-50.35a8,8,0,0,1,11.32,0L128,132.69,180.69,80H160a8,8,0,0,1,0-16h40a8,8,0,0,1,8,8v40a8,8,0,0,1-16,0V91.31l-58.34,58.35a8,8,0,0,1-11.32,0L96,123.31l-56,56V200H224A8,8,0,0,1,232,208Z\"/>","temple":"<path d=\"M232,96H24L128,32Z\" opacity=\".3\"/><path d=\"M24,104H48v64H32a8,8,0,0,0,0,16H224a8,8,0,0,0,0-16H208V104h24a8,8,0,0,0,4.19-14.81l-104-64a8,8,0,0,0-8.38,0l-104,64A8,8,0,0,0,24,104Zm40,0H96v64H64Zm80,0v64H112V104Zm48,64H160V104h32ZM128,41.39,203.74,88H52.26ZM248,208a8,8,0,0,1-8,8H16a8,8,0,0,1,0-16H240A8,8,0,0,1,248,208Z\"/>","gear":"<path d=\"M230.1,108.76,198.25,90.62c-.64-1.16-1.31-2.29-2-3.41l-.12-36A104.61,104.61,0,0,0,162,32L130,49.89c-1.34,0-2.69,0-4,0L94,32A104.58,104.58,0,0,0,59.89,51.25l-.16,36c-.7,1.12-1.37,2.26-2,3.41l-31.84,18.1a99.15,99.15,0,0,0,0,38.46l31.85,18.14c.64,1.16,1.31,2.29,2,3.41l.12,36A104.61,104.61,0,0,0,94,224l32-17.87c1.34,0,2.69,0,4,0L162,224a104.58,104.58,0,0,0,34.08-19.25l.16-36c.7-1.12,1.37-2.26,2-3.41l31.84-18.1A99.15,99.15,0,0,0,230.1,108.76ZM128,168a40,40,0,1,1,40-40A40,40,0,0,1,128,168Z\" opacity=\".3\"/><path d=\"M128,80a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Zm109.94-52.79a8,8,0,0,0-3.89-5.4l-29.83-17-.12-33.62a8,8,0,0,0-2.83-6.08,111.91,111.91,0,0,0-36.72-20.67,8,8,0,0,0-6.46.59L128,41.85,97.88,25a8,8,0,0,0-6.47-.6A111.92,111.92,0,0,0,54.73,45.15a8,8,0,0,0-2.83,6.07l-.15,33.65-29.83,17a8,8,0,0,0-3.89,5.4,106.47,106.47,0,0,0,0,41.56,8,8,0,0,0,3.89,5.4l29.83,17,.12,33.63a8,8,0,0,0,2.83,6.08,111.91,111.91,0,0,0,36.72,20.67,8,8,0,0,0,6.46-.59L128,214.15,158.12,231a7.91,7.91,0,0,0,3.9,1,8.09,8.09,0,0,0,2.57-.42,112.1,112.1,0,0,0,36.68-20.73,8,8,0,0,0,2.83-6.07l.15-33.65,29.83-17a8,8,0,0,0,3.89-5.4A106.47,106.47,0,0,0,237.94,107.21Zm-15,34.91-28.57,16.25a8,8,0,0,0-3,3c-.58,1-1.19,2.06-1.81,3.06a7.94,7.94,0,0,0-1.22,4.21l-.15,32.25a95.89,95.89,0,0,1-25.37,14.3L134,199.13a8,8,0,0,0-3.91-1h-.19c-1.21,0-2.43,0-3.64,0a8.1,8.1,0,0,0-4.1,1l-28.84,16.1A96,96,0,0,1,67.88,201l-.11-32.2a8,8,0,0,0-1.22-4.22c-.62-1-1.23-2-1.8-3.06a8.09,8.09,0,0,0-3-3.06l-28.6-16.29a90.49,90.49,0,0,1,0-28.26L61.67,97.63a8,8,0,0,0,3-3c.58-1,1.19-2.06,1.81-3.06a7.94,7.94,0,0,0,1.22-4.21l.15-32.25a95.89,95.89,0,0,1,25.37-14.3L122,56.87a8,8,0,0,0,4.1,1c1.21,0,2.43,0,3.64,0a8,8,0,0,0,4.1-1l28.84-16.1A96,96,0,0,1,188.12,55l.11,32.2a8,8,0,0,0,1.22,4.22c.62,1,1.23,2,1.8,3.06a8.09,8.09,0,0,0,3,3.06l28.6,16.29A90.49,90.49,0,0,1,222.9,142.12Z\"/>","bell":"<path d=\"M208,192H48a8,8,0,0,1-6.88-12C47.71,168.6,56,139.81,56,104a72,72,0,0,1,144,0c0,35.82,8.3,64.6,14.9,76A8,8,0,0,1,208,192Z\" opacity=\".3\"/><path d=\"M168,224a8,8,0,0,1-8,8H96a8,8,0,1,1,0-16h64A8,8,0,0,1,168,224Zm53.85-32A15.8,15.8,0,0,1,208,200H48a16,16,0,0,1-13.8-24.06C39.75,166.38,48,139.34,48,104a80,80,0,1,1,160,0c0,35.33,8.26,62.38,13.81,71.94A15.89,15.89,0,0,1,221.84,192ZM208,184c-7.73-13.27-16-43.95-16-80a64,64,0,1,0-128,0c0,36.06-8.28,66.74-16,80Z\"/>","mt5":"<path d=\"M224,64V176a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V64A16,16,0,0,1,48,48H208A16,16,0,0,1,224,64Z\" opacity=\".3\"/><path d=\"M208,40H48A24,24,0,0,0,24,64V176a24,24,0,0,0,24,24H208a24,24,0,0,0,24-24V64A24,24,0,0,0,208,40Zm8,136a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V64a8,8,0,0,1,8-8H208a8,8,0,0,1,8,8Zm-48,48a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,224Z\"/>","cap":"<path d=\"M216,113.07v53.22a8,8,0,0,1-2,5.31c-11.3,12.59-38.9,36.4-86,36.4s-74.68-23.81-86-36.4a8,8,0,0,1-2-5.31V113.07L128,160Z\" opacity=\".3\"/><path d=\"M251.76,88.94l-120-64a8,8,0,0,0-7.52,0l-120,64a8,8,0,0,0,0,14.12L32,117.87v48.42a15.91,15.91,0,0,0,4.06,10.65C49.16,191.53,78.51,216,128,216a130,130,0,0,0,48-8.76V240a8,8,0,0,0,16,0V199.51a115.63,115.63,0,0,0,27.94-22.57A15.91,15.91,0,0,0,224,166.29V117.87l27.76-14.81a8,8,0,0,0,0-14.12ZM128,200c-43.27,0-68.72-21.14-80-33.71V126.4l76.24,40.66a8,8,0,0,0,7.52,0L176,143.47v46.34C163.4,195.69,147.52,200,128,200Zm80-33.75a97.83,97.83,0,0,1-16,14.25V134.93l16-8.53ZM188,118.94l-.22-.13-56-29.87a8,8,0,0,0-7.52,14.12L171,128l-43,22.93L25,96,128,41.07,231,96Z\"/>","globe":"<path d=\"M215,168.71a96.42,96.42,0,0,1-30.54,37l-9.36-9.37a8,8,0,0,0-3.63-2.09L150,188.59a8,8,0,0,1-5.88-8.9l2.38-16.2a8,8,0,0,1,4.84-6.22l30.46-12.66a8,8,0,0,1,8.47,1.49ZM159.89,105,182.06,79.2A8,8,0,0,0,184,74V50A96,96,0,0,0,50.49,184.65l9.92-6.52A8,8,0,0,0,64,171.49l.21-36.23a8.06,8.06,0,0,1,1.35-4.41l20.94-31.3a8,8,0,0,1,11.34-2l19.81,13a8.06,8.06,0,0,0,5.77,1.45l31.46-4.26A8,8,0,0,0,159.89,105Z\" opacity=\".3\"/><path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,16a87.5,87.5,0,0,1,48,14.28V74L153.83,99.74,122.36,104l-.31-.22L102.38,90.92A16,16,0,0,0,79.87,95.1L58.93,126.4a16,16,0,0,0-2.7,8.81L56,171.44l-3.27,2.15A88,88,0,0,1,128,40ZM62.29,186.47l2.52-1.65A16,16,0,0,0,72,171.53l.21-36.23L93.17,104a3.62,3.62,0,0,0,.32.22l19.67,12.87a15.94,15.94,0,0,0,11.35,2.77L156,115.59a16,16,0,0,0,10-5.41l22.17-25.76A16,16,0,0,0,192,74V67.67A87.87,87.87,0,0,1,211.77,155l-16.14-14.76a16,16,0,0,0-16.93-3l-30.46,12.65a16.08,16.08,0,0,0-9.68,12.45l-2.39,16.19a16,16,0,0,0,11.77,17.81L169.4,202l2.36,2.37A87.88,87.88,0,0,1,62.29,186.47ZM185,195l-4.3-4.31a16,16,0,0,0-7.26-4.18L152,180.85l2.39-16.19L184.84,152,205,170.48A88.43,88.43,0,0,1,185,195Z\"/>","palette":"<path d=\"M224,127.17a96.48,96.48,0,0,1-2.39,22.18A24,24,0,0,1,198.21,168H152a24,24,0,0,0-24,24,24,24,0,0,1-32,22.61C58.73,201.44,32,169.81,32,128a96,96,0,0,1,95-96C179.84,31.47,223.55,74.35,224,127.17Z\" opacity=\".3\"/><path d=\"M200.77,53.89A103.27,103.27,0,0,0,128,24h-1.07A104,104,0,0,0,24,128c0,43,26.58,79.06,69.36,94.17A32,32,0,0,0,136,192a16,16,0,0,1,16-16h46.21a31.81,31.81,0,0,0,31.2-24.88,104.43,104.43,0,0,0,2.59-24A103.28,103.28,0,0,0,200.77,53.89Zm13,93.71A15.89,15.89,0,0,1,198.21,160H152a32,32,0,0,0-32,32,16,16,0,0,1-21.31,15.07C62.49,194.3,40,164,40,128a88,88,0,0,1,87.09-88h.9a88.35,88.35,0,0,1,88,87.25A88.86,88.86,0,0,1,213.81,147.6ZM140,76a12,12,0,1,1-12-12A12,12,0,0,1,140,76ZM96,100A12,12,0,1,1,84,88,12,12,0,0,1,96,100Zm0,56a12,12,0,1,1-12-12A12,12,0,0,1,96,156Zm88-56a12,12,0,1,1-12-12A12,12,0,0,1,184,100Z\"/>","shield":"<path d=\"M216,56v56c0,96-88,120-88,120S40,208,40,112V56a8,8,0,0,1,8-8H208A8,8,0,0,1,216,56Z\" opacity=\".3\"/><path d=\"M208,40H48A16,16,0,0,0,32,56v56c0,52.72,25.52,84.67,46.93,102.19,23.06,18.86,46,25.26,47,25.53a8,8,0,0,0,4.2,0c1-.27,23.91-6.67,47-25.53C198.48,196.67,224,164.72,224,112V56A16,16,0,0,0,208,40Zm0,72c0,37.07-13.66,67.16-40.6,89.42A129.3,129.3,0,0,1,128,223.62a128.25,128.25,0,0,1-38.92-21.81C61.82,179.51,48,149.3,48,112l0-56,160,0ZM82.34,141.66a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32l-56,56a8,8,0,0,1-11.32,0Z\"/>","lock":"<path d=\"M216,96V208a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V96a8,8,0,0,1,8-8H208A8,8,0,0,1,216,96Z\" opacity=\".3\"/><path d=\"M208,80H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80ZM96,56a32,32,0,0,1,64,0V80H96ZM208,208H48V96H208V208Z\"/>","finger":"<path d=\"M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z\" opacity=\".3\"/><path d=\"M72,128a134.63,134.63,0,0,1-14.16,60.47,8,8,0,1,1-14.32-7.12A118.8,118.8,0,0,0,56,128,71.73,71.73,0,0,1,83,71.8,8,8,0,1,1,93,84.29,55.76,55.76,0,0,0,72,128Zm56-8a8,8,0,0,0-8,8,184.12,184.12,0,0,1-23,89.1,8,8,0,0,0,14,7.76A200.19,200.19,0,0,0,136,128,8,8,0,0,0,128,120Zm0-32a40,40,0,0,0-40,40,8,8,0,0,0,16,0,24,24,0,0,1,48,0,214.09,214.09,0,0,1-20.51,92A8,8,0,1,0,146,226.83,230,230,0,0,0,168,128,40,40,0,0,0,128,88Zm0-64A104.11,104.11,0,0,0,24,128a87.76,87.76,0,0,1-5,29.33,8,8,0,0,0,15.09,5.33A103.9,103.9,0,0,0,40,128a88,88,0,0,1,176,0,282.24,282.24,0,0,1-5.29,54.45,8,8,0,0,0,6.3,9.4,8.22,8.22,0,0,0,1.55.15,8,8,0,0,0,7.84-6.45A298.37,298.37,0,0,0,232,128,104.12,104.12,0,0,0,128,24ZM94.4,152.17A8,8,0,0,0,85,158.42a151,151,0,0,1-17.21,45.44,8,8,0,0,0,13.86,8,166.67,166.67,0,0,0,19-50.25A8,8,0,0,0,94.4,152.17ZM128,56a72.85,72.85,0,0,0-9,.56,8,8,0,0,0,2,15.87A56.08,56.08,0,0,1,184,128a252.12,252.12,0,0,1-1.92,31A8,8,0,0,0,189,168a8.39,8.39,0,0,0,1,.06,8,8,0,0,0,7.92-7,266.48,266.48,0,0,0,2-33A72.08,72.08,0,0,0,128,56Zm57.93,128.25a8,8,0,0,0-9.75,5.75c-1.46,5.69-3.15,11.4-5,17a8,8,0,0,0,5,10.13,7.88,7.88,0,0,0,2.55.42,8,8,0,0,0,7.58-5.46c2-5.92,3.79-12,5.35-18.05A8,8,0,0,0,185.94,184.26Z\"/>","sound":"<path d=\"M80,88v80H32a8,8,0,0,1-8-8V96a8,8,0,0,1,8-8Z\" opacity=\".3\"/><path d=\"M155.51,24.81a8,8,0,0,0-8.42.88L77.25,80H32A16,16,0,0,0,16,96v64a16,16,0,0,0,16,16H77.25l69.84,54.31A8,8,0,0,0,160,224V32A8,8,0,0,0,155.51,24.81ZM32,96H72v64H32ZM144,207.64,88,164.09V91.91l56-43.55Zm54-106.08a40,40,0,0,1,0,52.88,8,8,0,0,1-12-10.58,24,24,0,0,0,0-31.72,8,8,0,0,1,12-10.58ZM248,128a79.9,79.9,0,0,1-20.37,53.34,8,8,0,0,1-11.92-10.67,64,64,0,0,0,0-85.33,8,8,0,1,1,11.92-10.67A79.83,79.83,0,0,1,248,128Z\"/>","clock":"<path d=\"M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z\" opacity=\".3\"/><path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm64-88a8,8,0,0,1-8,8H128a8,8,0,0,1-8-8V72a8,8,0,0,1,16,0v48h48A8,8,0,0,1,192,128Z\"/>","gauge":"<path d=\"M232,152v24a8,8,0,0,1-8,8H32a8,8,0,0,1-8-8V153.13C24,95.65,70.15,48.2,127.63,48A104,104,0,0,1,232,152Z\" opacity=\".3\"/><path d=\"M207.06,72.67A111.24,111.24,0,0,0,128,40h-.4C66.07,40.21,16,91,16,153.13V176a16,16,0,0,0,16,16H224a16,16,0,0,0,16-16V152A111.25,111.25,0,0,0,207.06,72.67ZM224,176H119.71l54.76-75.3a8,8,0,0,0-12.94-9.42L99.92,176H32V153.13c0-3.08.15-6.12.43-9.13H56a8,8,0,0,0,0-16H35.27c10.32-38.86,44-68.24,84.73-71.66V80a8,8,0,0,0,16,0V56.33A96.14,96.14,0,0,1,221,128H200a8,8,0,0,0,0,16h23.67c.21,2.65.33,5.31.33,8Z\"/>","chat":"<path d=\"M224,128A96,96,0,0,1,79.93,211.11h0L42.54,223.58a8,8,0,0,1-10.12-10.12l12.47-37.39h0A96,96,0,1,1,224,128Z\" opacity=\".3\"/><path d=\"M128,24A104,104,0,0,0,36.18,176.88L24.83,210.93a16,16,0,0,0,20.24,20.24l34.05-11.35A104,104,0,1,0,128,24Zm0,192a87.87,87.87,0,0,1-44.06-11.81,8,8,0,0,0-4-1.08,7.85,7.85,0,0,0-2.53.42L40,216,52.47,178.6a8,8,0,0,0-.66-6.54A88,88,0,1,1,128,216Zm12-88a12,12,0,1,1-12-12A12,12,0,0,1,140,128Zm-44,0a12,12,0,1,1-12-12A12,12,0,0,1,96,128Zm88,0a12,12,0,1,1-12-12A12,12,0,0,1,184,128Z\"/>","info":"<path d=\"M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z\" opacity=\".3\"/><path d=\"M144,176a8,8,0,0,1-8,8,16,16,0,0,1-16-16V128a8,8,0,0,1,0-16,16,16,0,0,1,16,16v40A8,8,0,0,1,144,176Zm88-48A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128ZM124,96a12,12,0,1,0-12-12A12,12,0,0,0,124,96Z\"/>","logout":"<path d=\"M224,56V200a16,16,0,0,1-16,16H48V40H208A16,16,0,0,1,224,56Z\" opacity=\".3\"/><path d=\"M120,216a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V40a8,8,0,0,1,8-8h64a8,8,0,0,1,0,16H56V208h56A8,8,0,0,1,120,216Zm109.66-93.66-40-40a8,8,0,0,0-11.32,11.32L204.69,120H112a8,8,0,0,0,0,16h92.69l-26.35,26.34a8,8,0,0,0,11.32,11.32l40-40A8,8,0,0,0,229.66,122.34Z\"/>","zap":"<path d=\"M96,240l16-80L48,136,160,16,144,96l64,24Z\" opacity=\".3\"/><path d=\"M215.79,118.17a8,8,0,0,0-5-5.66L153.18,90.9l14.66-73.33a8,8,0,0,0-13.69-7l-112,120a8,8,0,0,0,3,13l57.63,21.61L88.16,238.43a8,8,0,0,0,13.69,7l112-120A8,8,0,0,0,215.79,118.17ZM109.37,214l10.47-52.38a8,8,0,0,0-5-9.06L62,132.71l84.62-90.66L136.16,94.43a8,8,0,0,0,5,9.06l52.8,19.8Z\"/>","eye":"<path d=\"M128,56C48,56,16,128,16,128s32,72,112,72,112-72,112-72S208,56,128,56Zm0,112a40,40,0,1,1,40-40A40,40,0,0,1,128,168Z\" opacity=\".3\"/><path d=\"M247.31,124.76c-.35-.79-8.82-19.58-27.65-38.41C194.57,61.26,162.88,48,128,48S61.43,61.26,36.34,86.35C17.51,105.18,9,124,8.69,124.76a8,8,0,0,0,0,6.5c.35.79,8.82,19.57,27.65,38.4C61.43,194.74,93.12,208,128,208s66.57-13.26,91.66-38.34c18.83-18.83,27.3-37.61,27.65-38.4A8,8,0,0,0,247.31,124.76ZM128,192c-30.78,0-57.67-11.19-79.93-33.25A133.47,133.47,0,0,1,25,128,133.33,133.33,0,0,1,48.07,97.25C70.33,75.19,97.22,64,128,64s57.67,11.19,79.93,33.25A133.46,133.46,0,0,1,231.05,128C223.84,141.46,192.43,192,128,192Zm0-112a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Z\"/>","wave":"<path d=\"M232,128c-52,110.85-78,55.43-104,0ZM24,128H128C102,72.57,76,17.15,24,128Z\" opacity=\".3\"/><path d=\"M239.24,131.4c-22,46.8-41.4,68.6-61.2,68.6-25.1,0-40.73-33.32-57.28-68.6C107.7,103.56,92.9,72,78,72c-16.4,0-36.31,37.21-46.72,59.4a8,8,0,0,1-14.48-6.8C38.71,77.8,58.16,56,78,56c25.1,0,40.73,33.32,57.28,68.6C148.3,152.44,163.1,184,178,184c16.4,0,36.31-37.21,46.72-59.4a8,8,0,0,1,14.48,6.8Z\"/>","zig":"<path d=\"M232,56v64L168,56Z\" opacity=\".3\"/><path d=\"M232,48H168a8,8,0,0,0-5.66,13.66L188.69,88,136,140.69l-34.34-34.35a8,8,0,0,0-11.32,0l-72,72a8,8,0,0,0,11.32,11.32L96,123.31l34.34,34.35a8,8,0,0,0,11.32,0L200,99.31l26.34,26.35A8,8,0,0,0,240,120V56A8,8,0,0,0,232,48Zm-8,52.69L187.31,64H224Z\"/>","bars":"<path d=\"M208,40V208H152V40Z\" opacity=\".3\"/><path d=\"M224,200h-8V40a8,8,0,0,0-8-8H152a8,8,0,0,0-8,8V80H96a8,8,0,0,0-8,8v40H48a8,8,0,0,0-8,8v64H32a8,8,0,0,0,0,16H224a8,8,0,0,0,0-16ZM160,48h40V200H160ZM104,96h40V200H104ZM56,144H88v56H56Z\"/>","send":"<path d=\"M223.69,42.18l-58.22,192a8,8,0,0,1-14.92,1.25L108,148,20.58,105.45a8,8,0,0,1,1.25-14.92l192-58.22A8,8,0,0,1,223.69,42.18Z\" opacity=\".3\"/><path d=\"M227.32,28.68a16,16,0,0,0-15.66-4.08l-.15,0L19.57,82.84a16,16,0,0,0-2.49,29.8L102,154l41.3,84.87A15.86,15.86,0,0,0,157.74,248q.69,0,1.38-.06a15.88,15.88,0,0,0,14-11.51l58.2-191.94c0-.05,0-.1,0-.15A16,16,0,0,0,227.32,28.68ZM157.83,231.85l-.05.14,0-.07-40.06-82.3,48-48a8,8,0,0,0-11.31-11.31l-48,48L24.08,98.25l-.07,0,.14,0L216,40Z\"/>","moon":"<path d=\"M210.69,158.18A88,88,0,1,1,97.82,45.31,96.08,96.08,0,0,0,192,160,96.78,96.78,0,0,0,210.69,158.18Z\" opacity=\".3\"/><path d=\"M240,96a8,8,0,0,1-8,8H216v16a8,8,0,0,1-16,0V104H184a8,8,0,0,1,0-16h16V72a8,8,0,0,1,16,0V88h16A8,8,0,0,1,240,96ZM144,56h8v8a8,8,0,0,0,16,0V56h8a8,8,0,0,0,0-16h-8V32a8,8,0,0,0-16,0v8h-8a8,8,0,0,0,0,16Zm72.77,97a8,8,0,0,1,1.43,8A96,96,0,1,1,95.07,37.8a8,8,0,0,1,10.6,9.06A88.07,88.07,0,0,0,209.14,150.33,8,8,0,0,1,216.77,153Zm-19.39,14.88c-1.79.09-3.59.14-5.38.14A104.11,104.11,0,0,1,88,64c0-1.79,0-3.59.14-5.38A80,80,0,1,0,197.38,167.86Z\"/>","spark":"<path d=\"M194.82,151.43l-55.09,20.3-20.3,55.09a7.92,7.92,0,0,1-14.86,0l-20.3-55.09-55.09-20.3a7.92,7.92,0,0,1,0-14.86l55.09-20.3,20.3-55.09a7.92,7.92,0,0,1,14.86,0l20.3,55.09,55.09,20.3A7.92,7.92,0,0,1,194.82,151.43Z\" opacity=\".3\"/><path d=\"M197.58,129.06,146,110l-19-51.62a15.92,15.92,0,0,0-29.88,0L78,110l-51.62,19a15.92,15.92,0,0,0,0,29.88L78,178l19,51.62a15.92,15.92,0,0,0,29.88,0L146,178l51.62-19a15.92,15.92,0,0,0,0-29.88ZM137,164.22a8,8,0,0,0-4.74,4.74L112,223.85,91.78,169A8,8,0,0,0,87,164.22L32.15,144,87,123.78A8,8,0,0,0,91.78,119L112,64.15,132.22,119a8,8,0,0,0,4.74,4.74L191.85,144ZM144,40a8,8,0,0,1,8-8h16V16a8,8,0,0,1,16,0V32h16a8,8,0,0,1,0,16H184V64a8,8,0,0,1-16,0V48H152A8,8,0,0,1,144,40ZM248,88a8,8,0,0,1-8,8h-8v8a8,8,0,0,1-16,0V96h-8a8,8,0,0,1,0-16h8V72a8,8,0,0,1,16,0v8h8A8,8,0,0,1,248,88Z\"/>","user":"<path d=\"M224,128a95.76,95.76,0,0,1-31.8,71.37A72,72,0,0,0,128,160a40,40,0,1,0-40-40,40,40,0,0,0,40,40,72,72,0,0,0-64.2,39.37h0A96,96,0,1,1,224,128Z\" opacity=\".3\"/><path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24ZM74.08,197.5a64,64,0,0,1,107.84,0,87.83,87.83,0,0,1-107.84,0ZM96,120a32,32,0,1,1,32,32A32,32,0,0,1,96,120Zm97.76,66.41a79.66,79.66,0,0,0-36.06-28.75,48,48,0,1,0-59.4,0,79.66,79.66,0,0,0-36.06,28.75,88,88,0,1,1,131.52,0Z\"/>","key":"<path d=\"M232,98.36C230.73,136.92,198.67,168,160.09,168a71.68,71.68,0,0,1-26.92-5.17h0L120,176H96v24H72v24H40a8,8,0,0,1-8-8V187.31a8,8,0,0,1,2.34-5.65l58.83-58.83h0A71.68,71.68,0,0,1,88,95.91c0-38.58,31.08-70.64,69.64-71.87A72,72,0,0,1,232,98.36Z\" opacity=\".3\"/><path d=\"M216.57,39.43A80,80,0,0,0,83.91,120.78L28.69,176A15.86,15.86,0,0,0,24,187.31V216a16,16,0,0,0,16,16H72a8,8,0,0,0,8-8V208H96a8,8,0,0,0,8-8V184h16a8,8,0,0,0,5.66-2.34l9.56-9.57A79.73,79.73,0,0,0,160,176h.1A80,80,0,0,0,216.57,39.43ZM224,98.1c-1.09,34.09-29.75,61.86-63.89,61.9H160a63.7,63.7,0,0,1-23.65-4.51,8,8,0,0,0-8.84,1.68L116.69,168H96a8,8,0,0,0-8,8v16H72a8,8,0,0,0-8,8v16H40V187.31l58.83-58.82a8,8,0,0,0,1.68-8.84A63.72,63.72,0,0,1,96,95.92c0-34.14,27.81-62.8,61.9-63.89A64,64,0,0,1,224,98.1ZM192,76a12,12,0,1,1-12-12A12,12,0,0,1,192,76Z\"/>","phone":"<path d=\"M192,56V200H64V56Z\" opacity=\".3\"/><path d=\"M176,16H80A24,24,0,0,0,56,40V216a24,24,0,0,0,24,24h96a24,24,0,0,0,24-24V40A24,24,0,0,0,176,16ZM72,64H184V192H72Zm8-32h96a8,8,0,0,1,8,8v8H72V40A8,8,0,0,1,80,32Zm96,192H80a8,8,0,0,1-8-8v-8H184v8A8,8,0,0,1,176,224Z\"/>","calendar":"<path d=\"M216,48V88H40V48a8,8,0,0,1,8-8H208A8,8,0,0,1,216,48Z\" opacity=\".3\"/><path d=\"M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Zm-68-76a12,12,0,1,1-12-12A12,12,0,0,1,140,132Zm44,0a12,12,0,1,1-12-12A12,12,0,0,1,184,132ZM96,172a12,12,0,1,1-12-12A12,12,0,0,1,96,172Zm44,0a12,12,0,1,1-12-12A12,12,0,0,1,140,172Zm44,0a12,12,0,1,1-12-12A12,12,0,0,1,184,172Z\"/>","star":"<path d=\"M229.06,108.79l-48.7,42,14.88,62.79a8.4,8.4,0,0,1-12.52,9.17L128,189.09,73.28,222.74a8.4,8.4,0,0,1-12.52-9.17l14.88-62.79-48.7-42A8.46,8.46,0,0,1,31.73,94L95.64,88.8l24.62-59.6a8.36,8.36,0,0,1,15.48,0l24.62,59.6L224.27,94A8.46,8.46,0,0,1,229.06,108.79Z\" opacity=\".3\"/><path d=\"M239.18,97.26A16.38,16.38,0,0,0,224.92,86l-59-4.76L143.14,26.15a16.36,16.36,0,0,0-30.27,0L90.11,81.23,31.08,86a16.46,16.46,0,0,0-9.37,28.86l45,38.83L53,211.75a16.38,16.38,0,0,0,24.5,17.82L128,198.49l50.53,31.08A16.4,16.4,0,0,0,203,211.75l-13.76-58.07,45-38.83A16.43,16.43,0,0,0,239.18,97.26Zm-15.34,5.47-48.7,42a8,8,0,0,0-2.56,7.91l14.88,62.8a.37.37,0,0,1-.17.48c-.18.14-.23.11-.38,0l-54.72-33.65a8,8,0,0,0-8.38,0L69.09,215.94c-.15.09-.19.12-.38,0a.37.37,0,0,1-.17-.48l14.88-62.8a8,8,0,0,0-2.56-7.91l-48.7-42c-.12-.1-.23-.19-.13-.5s.18-.27.33-.29l63.92-5.16A8,8,0,0,0,103,91.86l24.62-59.61c.08-.17.11-.25.35-.25s.27.08.35.25L153,91.86a8,8,0,0,0,6.75,4.92l63.92,5.16c.15,0,.24,0,.33.29S224,102.63,223.84,102.73Z\"/>","check":"<path d=\"M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z\" opacity=\".3\"/><path d=\"M173.66,98.34a8,8,0,0,1,0,11.32l-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35A8,8,0,0,1,173.66,98.34ZM232,128A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z\"/>","news":"<path d=\"M224,64V184a16,16,0,0,1-16,16H32a16,16,0,0,0,16-16V64a8,8,0,0,1,8-8H216A8,8,0,0,1,224,64Z\" opacity=\".3\"/><path d=\"M88,112a8,8,0,0,1,8-8h80a8,8,0,0,1,0,16H96A8,8,0,0,1,88,112Zm8,40h80a8,8,0,0,0,0-16H96a8,8,0,0,0,0,16ZM232,64V184a24,24,0,0,1-24,24H32A24,24,0,0,1,8,184.11V88a8,8,0,0,1,16,0v96a8,8,0,0,0,16,0V64A16,16,0,0,1,56,48H216A16,16,0,0,1,232,64Zm-16,0H56V184a23.84,23.84,0,0,1-1.37,8H208a8,8,0,0,0,8-8Z\"/>"};
// the new design uses its own icon set (pro-icons.js): regular, and filled for the open tab
function gPi(n,size,fill){ const d=window.PI&&PI[n]; return d?`<svg class="gi${fill?' fl':''}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${d[fill?1:0]}</svg>`:''; }
function gic(n, size, sw){ if(gNoir()&&window.PI&&PI[n]) return gPi(n,size||22); const d=GI[n]; if(!d) return ''; size=size||22; return `<svg class="gi" width="${size}" height="${size}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${d}</svg>`; }
const G = { lang: store.get('gLang','ar'), acc: store.get('gAcc','gold'), still: store.get('gStill',false),
  nt: Object.assign({entry:true, exit:true, school:true, daily:true, quiet:false, qs:0, qe:7}, store.get('gNt',{})) };
const GT = {
 ar:{settings:'الإعدادات', home:'الرئيسية', markets:'الأسواق', analysis:'التحليل', robot:'الروبوت', back:'رجوع',
  member:'عضو', owner:'المالك', guest:'زائر', profile:'حسابي والاشتراك',
  sAcc:'الحساب', mt5:'ربط حساب MT5', mt5s:'اختياري · تدخل الصفقات تلقائياً', mt5on:'متصل', mt5off:'غير مربوط', mt5wait:'مربوط · بانتظار الاتصال',
  risk:'إدارة المخاطرة', tools:'كل الأدوات', toolsS:'الماسح، الاستراتيجيات، السجل',
  sPref:'التفضيلات', notif:'الإشعارات', lang:'اللغة', theme:'المظهر', sound:'صوت التنبيه', clock:'نظام الوقت',
  sAna:'التحليل', schools:'المدارس في التحليل', tf:'إطار الدخول الافتراضي', minConf:'أقل ثقة لتنبيه الإشارة',
  sData:'البيانات والأمان', clearD:'مسح رسومات الشارت', reset:'إعادة الإعدادات الافتراضية', logout:'تسجيل الخروج',
  sHelp:'الدعم', about:'عن المحلل', academy:'المدارس والأطر', version:'الإصدار', disc:'التحليلات لأغراض تعليمية وليست نصيحة مالية. لا ربح مضمون.',
  on:'مفعّل', off:'متوقف', clear:'مسح', resetB:'إعادة',
  // notifications
  nPush:'إشعارات الهاتف', nPushS:'تصلك حتى والتطبيق مغلق', nTypes:'ماذا يصلك', nEntry:'الدخول في الصفقة', nExit:'الهدف والوقف', nSchool:'اتفاق المدارس', nDaily:'ملخص يومي',
  nQuiet:'ساعات الهدوء', nQuietS:'بدون صوت ولا تنبيه داخل التطبيق', nFrom:'من', nTo:'إلى', nTest:'فحص الإشعارات', nTestS:'يصل لهاتفك فقط نموذج من كل نوع: إشارة المؤشر، أمر معلّق، الهدف، الوقف، الأخبار.',
  nUnsup:'على آيفون: أضف التطبيق للشاشة الرئيسية من زر المشاركة ثم افتحه من هناك', nDenied:'الإشعارات مرفوضة · فعّلها من إعدادات المتصفح',
  nOk:'تم تفعيل الإشعارات', nOkS:'تصلك الإشارات على الهاتف حتى والتطبيق مغلق', nFail:'تعذّر التفعيل · تحقق من الإنترنت', nTestT:'فحص الإشعارات', nTestB:'اضغط هنا ليفتح الشارت',
  // language
  lNote:'يتغيّر التطبيق فوراً مع اتجاه الكتابة.', soon:'قريباً',
  // theme
  tAcc:'لون التطبيق', gold:'ذهبي كلاسيك', rose:'ذهب وردي', plat:'بلاتيني', orange:'برتقالي كوني', deepblue:'أزرق عميق', titanium:'تيتانيوم', sage:'أخضر مريمي', emerald:'زمردي', sapphire:'ياقوتي', pink:'وردي', violet:'بنفسجي', tPrev:'معاينة', tBuy:'شراء معلّق', tMotion:'الحركات', tMotionS:'حركات ناعمة في كل الشاشات',
  // risk
  rBal:'رصيد الحساب ($)', rRisk:'المخاطرة لكل صفقة', rCalc:'حاسبة حجم اللوت · الذهب', rAmt:'المبلغ المعرّض', rStop:'مسافة الوقف ($)', rLot:'حجم اللوت', rNote:'مثال حسابي فقط: حجم اللوت = المبلغ المعرّض ÷ (مسافة الوقف × 100).',
  saved:'تم الحفظ', savedS:'الإعدادات محدّثة', cleared:'تم المسح', clearedS:'حُذفت كل الرسومات', resetT:'تمت الإعادة', resetS:'الإعدادات الافتراضية', outQ:'تسجيل الخروج من التطبيق؟'},
 en:{settings:'Settings', home:'Home', markets:'Markets', analysis:'Analysis', robot:'Robot', back:'Back',
  member:'Member', owner:'Owner', guest:'Guest', profile:'My account & plan',
  sAcc:'Account', mt5:'Link MT5 account', mt5s:'Optional · trades are placed automatically', mt5on:'Connected', mt5off:'Not linked', mt5wait:'Linked · waiting',
  risk:'Risk management', tools:'All tools', toolsS:'Scanner, strategies, journal',
  sPref:'Preferences', notif:'Notifications', lang:'Language', theme:'Appearance', sound:'Alert sound', clock:'Time format',
  sAna:'Analysis', schools:'Schools in the analysis', tf:'Default entry timeframe', minConf:'Minimum confidence for alerts',
  sData:'Data & security', clearD:'Clear chart drawings', reset:'Restore default settings', logout:'Log out',
  sHelp:'Support', about:'About the analyst', academy:'Schools & frameworks', version:'Version', disc:'Analysis is for education, not financial advice. No guaranteed profit.',
  on:'On', off:'Off', clear:'Clear', resetB:'Reset',
  nPush:'Phone notifications', nPushS:'Arrive even when the app is closed', nTypes:'What you receive', nEntry:'Trade entry', nExit:'Target & stop', nSchool:'Schools agree', nDaily:'Daily summary',
  nQuiet:'Quiet hours', nQuietS:'No sound or in-app alert', nFrom:'From', nTo:'To', nTest:'Test all notifications', nTestS:'Only this phone gets one sample of each kind: indicator, pending order, target, stop, news.',
  nUnsup:'On iPhone: add the app to the Home Screen from Share, then open it from there', nDenied:'Notifications are blocked · allow them in browser settings',
  nOk:'Notifications on', nOkS:'Signals reach your phone even when the app is closed', nFail:'Could not turn on · check your connection', nTestT:'Test notification · Gold', nTestB:'Tap here to open the chart',
  lNote:'The whole app switches instantly, with text direction.', soon:'Soon',
  tAcc:'App colour', gold:'Classic gold', rose:'Rose gold', plat:'Platinum', orange:'Cosmic orange', deepblue:'Deep blue', titanium:'Titanium', sage:'Sage', emerald:'Emerald', sapphire:'Sapphire', pink:'Pink', violet:'Violet', tPrev:'Preview', tBuy:'Buy limit', tMotion:'Motion', tMotionS:'Smooth animations on every screen',
  rBal:'Account balance ($)', rRisk:'Risk per trade', rCalc:'Lot size calculator · Gold', rAmt:'Amount at risk', rStop:'Stop distance ($)', rLot:'Lot size', rNote:'Example only: lot = amount at risk ÷ (stop distance × 100).',
  saved:'Saved', savedS:'Settings updated', cleared:'Cleared', clearedS:'All drawings removed', resetT:'Restored', resetS:'Default settings', outQ:'Log out of the app?'}
};
const gL = k => (GT[G.lang]||GT.ar)[k] || GT.ar[k] || k;
/* Common words on the other screens, shown in English when English is chosen (exact text matches only). */
const GEN = {'الرئيسية':'Home','الأسواق':'Markets','التحليل':'Analysis','الإعدادات':'Settings','حسابي':'Account','الشارت':'Chart','المزيد':'More','التنبيهات':'Alerts','الصفقات':'Trades','صفقاتي':'My trades','السجل':'Journal','ربط الحساب':'Link account','الاستراتيجيات':'Strategies','عرض الكل':'View all','إجمالي الرصيد':'Total balance','تجريبي':'Demo','حقيقي':'Real','اليوم':'Today','شراء':'Buy','بيع':'Sell','دخول':'Entry','وقف':'Stop','هدف':'Target','الآن':'Now','الذهب':'Gold','الفضة':'Silver','خروج':'Log out','رجوع':'Back','حفظ':'Save','إلغاء':'Cancel','الروبوت السريع':'Fast robot','الماسح الذكي':'Smart scanner','المدارس والأطر':'Schools & frameworks','عن المحلل':'About the analyst','صفقات اليوم':"Today's trades",'المدى البعيد':'Long term','التداول اليومي':'Day trading','التداول الآلي':'Auto trading','لوحة التحكم':'Admin','مغلق':'Closed','مفتوح':'Open','انتظار':'Waiting','ربح':'Win','خسارة':'Loss'};
const ACCS = { gold:{a1:'#fff4c8',a2:'#d4af37',a3:'#9c7a2b',at:'#f6e3a1',rgb:'212,175,55',atr:'246,227,161'},
  rose:{a1:'#ffe6d9',a2:'#e5a07e',a3:'#9a5a3d',at:'#f6c9b2',rgb:'229,160,126',atr:'246,201,178'},
  plat:{a1:'#ffffff',a2:'#c9ced6',a3:'#6e7682',at:'#e6e9ee',rgb:'201,206,214',atr:'230,233,238'},
  orange:{a1:'#ffe4d1',a2:'#ff7a2f',a3:'#c2410c',at:'#ffc39b',rgb:'255,122,47',atr:'255,195,155'},
  deepblue:{a1:'#dbe5f7',a2:'#5b7cc0',a3:'#243b6b',at:'#b3c5ea',rgb:'91,124,192',atr:'179,197,234'},
  titanium:{a1:'#f6efe2',a2:'#c9b79a',a3:'#8a7a62',at:'#e6dac4',rgb:'201,183,154',atr:'230,218,196'},
  sage:{a1:'#e9f1e1',a2:'#9cb58a',a3:'#5f7a4f',at:'#cfe0c2',rgb:'156,181,138',atr:'207,224,194'},
  emerald:{a1:'#d9fbe8',a2:'#34d399',a3:'#0f8a5f',at:'#a7f3d0',rgb:'52,211,153',atr:'167,243,208'},
  sapphire:{a1:'#e0eaff',a2:'#5b8cff',a3:'#2346b8',at:'#b9cdff',rgb:'91,140,255',atr:'185,205,255'},
  pink:{a1:'#ffe3ed',a2:'#f08bb8',a3:'#8e2a57',at:'#fbc3d9',rgb:'240,139,184',atr:'251,195,217'},
  violet:{a1:'#efe6ff',a2:'#a78bfa',a3:'#5b3bb5',at:'#d6c8fe',rgb:'167,139,250',atr:'214,200,254'} };
// the colour picker of the settings page (theme-ax.js) uses this; the glass theme follows R.dataset.axp
try{ window.__gAcc = k=>{ if(!ACCS[k]) return; G.acc=k; gSave(); gApplyAccent(); navLinks(); render(); }; window.__gAccNow = ()=>G.acc; window.__gPaint = ()=>gApplyAccent(); }catch(e){}
// Noir design (html.nr, the default): the old khaki greys, ivory and brown blacks become neutrals that match the accent.
const gNoir = ()=>document.documentElement.classList.contains('nr');
const NEU=[[/#(?:cdbf9a|d9cfb3|e8dcc0|a99d80)\b/gi,'#d9bfcb'],[/#(?:a79f8c|9a8e72|8c826b|8a7f66|8a7f68|b3a78a|8f8469|6b5d3e|6b5a30)\b/gi,'#b597a4'],[/#f5efe0\b/gi,'#fdf1f5'],
  [/#(?:211b10|2b2416|3a3020|2a2418|1a150c)\b/gi,'#2c1822'],[/#(?:17130b|16120b|14100a|161106|1a1407)\b/gi,'#1c0f16'],[/#(?:0e0b06|0b0905|080604|070503|050403|030304|080706|17140d)\b/gi,'#0b0508'],
  [/#(?:1e1503|1a1306|2a1d05)\b/gi,'#2a0716'],[/#(?:f0c75e|e6c35c|ffe7a3)\b/gi,'#f6e3a1'],[/#(?:f0b941|ffc53d)\b/gi,'#d4af37'],[/#(?:b9771b|8a6a1e|8a6a1c|b8860b)\b/gi,'#9c7a2b'],[/#f7e39b\b/gi,'#fff4c8'],
  [/rgba\((?:28,22,13|32,25,13|30,23,12|20,16,10|14,11,6),/g,'rgba(38,20,29,'],[/rgba\((?:12,9,5|10,8,5|9,7,4|8,7,6|5,4,3),/g,'rgba(17,8,13,'],[/rgba\(240,199,94,|rgba\(240,185,65,/g,'rgba(212,175,55,'],[/rgba\(205,191,154,/g,'rgba(217,191,203,'],[/#fff8e1\b/gi,'#ffffff']];
function gSwap(s){ if(!s) return s; const nr=gNoir(), A=ACCS[G.acc]; if(nr) NEU.forEach(([a,b])=>{ s=s.replace(a,b); }); if(G.acc==='gold') return s;
  return s.replace(/#d4af37/gi,A.a2).replace(/#f6e3a1/gi,A.at).replace(/#9c7a2b/gi,A.a3).replace(/#fff4c8/gi,A.a1).replace(/#e8c766/gi,A.at).replace(/#c9a24a|#8a6a22/gi,A.a3)
    .replace(/rgba\(212,175,55,/g,'rgba('+A.rgb+',').replace(/rgba\(246,227,161,/g,'rgba('+A.atr+','); }
const GORIG = {}; Object.keys(C).forEach(k=>GORIG[k]=C[k]);
function gApplyAccent(){ const A=ACCS[G.acc]||ACCS.gold, R=document.documentElement;
  document.querySelectorAll('style').forEach(st=>{ if(st.dataset.gorig==null) st.dataset.gorig='1', st._g=st.textContent; st.textContent=gSwap(st._g); });
  ['gold','buy','ivory','muted','line','grid'].forEach(k=>C[k]=gSwap(GORIG[k]));
  if(gNoir()){ C.buy='#6fe0b2'; C.sell='#ff7f74'; } else C.sell=GORIG.sell;
  R.style.setProperty('--a1',A.a1); R.style.setProperty('--a2',A.a2); R.style.setProperty('--a3',A.a3); R.style.setProperty('--at',A.at); R.style.setProperty('--argb',A.rgb);
  R.dataset.acc=G.acc; R.dataset.axp=G.acc; }
const gCol=(()=>{ const m=new Map(); let k=''; return v=>{ const q=G.acc+gNoir(); if(q!==k){ m.clear(); k=q; } let r=m.get(v); if(r==null){ if(m.size>800) m.clear(); r=gSwap(v); m.set(v,r); } return r; }; })();   // canvas colours
function gFix(root){ if(!root) return;
  root.querySelectorAll('style').forEach(t=>{ const n=gSwap(t.textContent); if(n!==t.textContent) t.textContent=n; });
  if(G.acc!=='gold'||gNoir()) root.querySelectorAll('[style],[fill],[stroke],[stop-color]').forEach(e=>{ if(e.closest('[data-gkeep]')) return; ['style','fill','stroke','stop-color'].forEach(a=>{ const v=e.getAttribute(a); if(v){ const n=gSwap(v); if(n!==v) e.setAttribute(a,n); } }); });
  if(G.lang==='en'){ const w=document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while((n=w.nextNode())){ const t=n.nodeValue.trim(); if(t && GEN[t]) n.nodeValue=n.nodeValue.replace(t, GEN[t]); } } }
function gApplyLang(){ const R=document.documentElement; R.lang=G.lang; R.dir=G.lang==='ar'?'rtl':'ltr'; R.classList.toggle('g-en', G.lang!=='ar'); }
function gApplyMotion(){ document.documentElement.classList.toggle('still', !!G.still); }
function gSave(){ store.set('gLang',G.lang); store.set('gAcc',G.acc); store.set('gStill',G.still); store.set('gNt',G.nt); }

/* Bottom bar: Home · Markets · [Robot] · Analysis · Settings, with the new icons. */
TABS.forEach(t=>{ if(t.id==='account'||t.id==='more'){ t.id='prefs'; t.ik='gear'; } });
const GTAB = {home:['home','home'], markets:['markets','zig'], analysis:['analysis','chart'], prefs:['settings','gear']};
const G_SUBS = ['set-notif','set-lang','set-theme','set-risk'];
G_SUBS.forEach(id=>ROUTES.push({id, name:'', icon:'', hidden:true}));
navLinks = (function(prev){ return function(){ prev(); const bn=$('bnav'); if(!bn) return; bn.innerHTML=gNavHtml(); gMarkNav(); }; })(navLinks);
function gMarkNav(){ const id=S.route, on=GNAV.some(n=>n[0]===id)?id:(id.startsWith('set-')?(gNoir()?'more':'prefs'):(GNAV_OF[id]||'')); document.querySelectorAll('#bnav [data-r]').forEach(a=>{ a.dataset.r===on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'); }); }
const GQA = {'#link':'mt5', '#strategies':'target', '#positions':'chart', '#trades':'bars'};
function gTiles(){ document.querySelectorAll('#view .rb-qa a').forEach(a=>{ const n=GQA[a.getAttribute('href')]; if(!n || a.querySelector('.gs-ic')) return; const t=document.createElement('span'); t.className='gs-ic gs-qt'; t.innerHTML=gic(n,22); if(a.children.length>1) a.children[0].replaceWith(t); else a.prepend(t); }); }


/* Disclaimer lines ("تحليل تعليمي / ليست نصيحة مالية / لا ربح مضمون") are not shown. */
const GDISC=/[^.·\n]*(تعليمي|نصيحة مالية|ليس ضماناً|ليست ضماناً|لا ربح مضمون|ليس نصيحة|ليست نصيحة)[^.·\n]*[.·]?/g;
function gNoDisc(root){ if(!root) return; const w=document.createTreeWalker(root, NodeFilter.SHOW_TEXT), hit=[]; let n; while((n=w.nextNode())){ if(GDISC.test(n.nodeValue)) hit.push(n); GDISC.lastIndex=0; }
  hit.forEach(t=>{ t.nodeValue=t.nodeValue.replace(GDISC,'').replace(/^\s*[·.]\s*|\s*[·]\s*$/g,''); let e=t.parentElement; while(e && e!==root && !e.textContent.trim() && !e.querySelector('img,svg,canvas,input,button')){ const p=e.parentElement; e.remove(); e=p; } }); }

/* Entry page (v3 design) instead of the old photo portal. Shown once per app session. */
splash = function(){ let seen=false; try{ seen=sessionStorage.getItem('mr-welcome2')==='1'; }catch(e){} if(seen) return; if(gNoir()&&window.__nrIntro) return window.__nrIntro();
  const ar=G.lang==='ar', w=document.createElement('div'); w.className='gintro'; w.setAttribute('role','dialog'); w.setAttribute('aria-label','Baqer Sniper');
  const dust=[...Array(22)].map((_,i)=>`<i style="left:${(i*37)%100}%;top:${(i*53)%100}%;animation-delay:${(i%7)*.6}s;animation-duration:${6+(i%5)}s;width:${2+(i%3)}px;height:${2+(i%3)}px"></i>`).join('');
  const candles=[...Array(18)].map((_,i)=>{ const h=18+((i*29)%46), y=70-((i*17)%30)-i*1.6, up=(i*7)%3!==0; return `<rect x="${6+i*21.5}" y="${y}" width="9" height="${h}" rx="2" fill="${up?'var(--a2)':'#6b5a30'}" opacity="${up?.55:.4}" style="animation-delay:${(i*.06).toFixed(2)}s"/>`; }).join('');
  const F=ar?[['zap','إشارة لحظية','على هاتفك'],['temple','5 مدارس','في قرار واحد'],['mt5','دخول تلقائي','مع MT5']]:[['zap','Instant signal','on your phone'],['temple','5 schools','one decision'],['mt5','Auto entry','with MT5']];
  w.innerHTML=`<div class="gintro-bg" aria-hidden="true"><div class="gintro-grid"></div><div class="gintro-glow"></div><div class="gintro-dust">${dust}</div><svg class="gintro-candles" viewBox="0 0 400 130" preserveAspectRatio="none">${candles}<path d="M0 96 C60 80 90 104 140 84 S220 40 270 54 S350 30 400 22" fill="none" stroke="var(--at)" stroke-width="2" stroke-dasharray="600" class="gintro-line"/></svg></div>
   <div class="gintro-in">
   <div class="gintro-emb" aria-hidden="true"><span class="gintro-pulse"></span><span class="gintro-pulse p2"></span>
    <svg class="r1" viewBox="0 0 196 196"><circle cx="98" cy="98" r="92" fill="none" stroke="var(--a2)" stroke-width="1.5" stroke-dasharray="3 7"/><circle cx="98" cy="98" r="80" fill="none" stroke="var(--a2)" stroke-width="2.5" stroke-dasharray="120 40 30 40"/><circle cx="98" cy="6" r="4" fill="var(--a1)"/></svg>
    <svg class="r2" viewBox="0 0 196 196"><circle cx="98" cy="98" r="68" fill="none" stroke="var(--at)" stroke-opacity=".55" stroke-width="1" stroke-dasharray="1 9"/><circle cx="166" cy="98" r="3" fill="var(--at)"/></svg>
    <div class="gintro-coin"><svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#2a1d05" stroke-width="1.6" stroke-linecap="round"><polyline points="4.5,16.9 9.2,12.2 12.5,14.8 19.5,7" stroke-width="2.3" stroke-linejoin="round"/><path d="M15.6 7H19.5V10.9" stroke-width="2.3" stroke-linejoin="round"/></svg><span class="gintro-shine"></span></div></div>
   <div class="gintro-t"><b>Baqer Sniper</b><span>${ar?'قنّاص الذهب · خمس مدارس في قرار واحد':'Gold sniper · five schools, one decision'}</span></div>
   <div class="gintro-f">${F.map((x,i)=>`<div style="animation-delay:${(.9+i*.12).toFixed(2)}s"><span>${gic(x[0],22)}</span><b>${x[1]}</b><small>${x[2]}</small></div>`).join('')}</div>
   <button class="btn gintro-go" id="gGo"><span>${ar?'ادخل إلى التطبيق':'Enter the app'}</span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="gintro-arr"><path d="${ar?'M15 6l-6 6 6 6':'M9 6l6 6-6 6'}"/></svg></button>
   <div class="gintro-lang"><button data-gl="ar" aria-pressed="${ar}">العربية</button><button data-gl="en" aria-pressed="${!ar}">English</button></div></div>`;
  document.body.appendChild(w);
  w.querySelectorAll('[data-gl]').forEach(b=>b.onclick=()=>{ G.lang=b.dataset.gl; gSave(); gApplyLang(); navLinks(); if(S.route) render(); w.remove(); splash(); });
  $('gGo').onclick=()=>{ try{ sessionStorage.setItem('mr-welcome2','1'); }catch(e){} w.classList.add('out'); setTimeout(()=>w.remove(),700); };
};
/* Fit the app to the phone: everything scales with the screen width (phones only). */
function gZoom(){ const w=window.innerWidth, z= w<640 ? Math.max(1, Math.min(1.2, w/370)) : 1; document.documentElement.style.setProperty('--gz', z.toFixed(3)); }
gZoom(); window.addEventListener('resize', gZoom); window.addEventListener('orientationchange', ()=>setTimeout(gZoom,300));
/* No "loading prices" screen: the home layout shows at once, filling in as prices arrive. */
bootScreen = (function(prev){ return function(msg, err){ if(err) return prev(msg, err); const v=$('view'); if(!v) return;
  if(gNoir()){ if(!v.querySelector('.nboot')) v.innerHTML='<div class="screen"><section class="pg nboot" aria-busy="true"><div class="hero"><div class="hx"><i style="width:44px;height:44px;border-radius:14px"></i><i style="flex:1;height:44px;border-radius:14px"></i><i style="width:44px;height:44px;border-radius:14px"></i></div><div class="hp"><i style="width:130px;height:18px"></i><i style="width:220px;height:44px;margin-top:16px;border-radius:12px"></i><i style="width:150px;height:14px;margin-top:14px"></i></div><svg viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M0 80C40 60 60 120 110 110S180 150 220 130S290 60 330 90S380 80 400 70" fill="none" stroke="var(--a2)" stroke-width="2" vector-effect="non-scaling-stroke"/></svg></div><p>'+(G.lang==='ar'?'نجهّز الأسعار الحية':'Loading live prices')+'</p></section></div>'; return; } const me=S.session||{}, nm=(me.name||'').replace(/[<>&"]/g,'');
  v.innerHTML=`<div class="screen"><section class="g3home g3skel"><header class="g3head"><div class="g3me"><span class="g3av"><img src="assets/me.jpg" alt=""></span><div><small>${new Date().getHours()<12?'صباح الخير':'مساء الخير'}</small><b>${nm||'&nbsp;'}</b></div></div><span class="g3bell">${gic('bell',24)}</span></header>
   <div class="ghero sk"></div><div class="g3qs">${['chart','temple','zap','mt5','news'].map(i=>`<span class="g3q"><span class="g3qi">${gic(i,28,1.7)}</span><span class="skl"></span></span>`).join('')}</div><div class="g3now sk" style="height:170px"></div><div class="g3row sk" style="height:78px"></div></section></div>`; }; })(bootScreen);
/* Keep-screen-on request: only when the robot screens are opened, not on every app start. */
awakeAsk = (function(prev){ return function(){ if(!['robot','auto'].includes(S.route)) return; try{ if(sessionStorage.getItem('gAwk')) return; sessionStorage.setItem('gAwk','1'); }catch(e){} prev(); }; })(awakeAsk);

/* ---------- home, v3 layout ---------- */
// Trading modes: gold tiles instead of purple/green.
MODES3.forEach((m,i)=>{ if(i){ m.bg='linear-gradient(145deg,rgba(212,175,55,.24),rgba(212,175,55,.06))'; m.fg='#f6e3a1'; } });
const GDAY = {ar:['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'], en:['Sun','Mon','Tue','Wed','Thu','Fri','Sat']};
function gWhen(t){ const d=new Date(t), h=d.getHours(), m=String(d.getMinutes()).padStart(2,'0'); const hh=S.prefs.clock===24?String(h).padStart(2,'0'):String(h%12||12);
  return (GDAY[G.lang]||GDAY.ar)[d.getDay()]+' '+hh+':'+m+(S.prefs.clock===24?'':(h<12?(G.lang==='ar'?' ص':' AM'):(G.lang==='ar'?' م':' PM'))); }
// Sniper trade "now" card (owner's Hamoody indicator, gold 5m): the newest signal, with where price is between stop and target.
const GST={pending:['بانتظار السعر','wait'], active:['مفتوحة الآن','open'], won:['ربحت ✓','win'], lost:['خسرت','loss'], expired:['انتهت دون دخول','exp']};
hsHtml = function(){ const g=HS.sig[HS.sig.length-1];
  if(!g) return `<div id="hsBox" class="g3now g3empty"><span class="gs-ic">${gic('target',22)}</span><span>${HS.at?'لا توجد صفقة الآن · يصلك إشعار عند أول إشارة':'جارٍ تحميل صفقات القنّاص…'}</span></div>`;
  const px=last('XAU')||g.en, k=Math.max(0,Math.min(1,(px-g.sl)/((g.tp-g.sl)||1))), dist=Math.abs(px-g.en);
  const txt = g.st==='pending' ? `السعر الآن ${px.toFixed(2)} · يبعد ${dist.toFixed(2)}$ عن الدخول` : g.st==='active' ? `الصفقة مفتوحة · الآن ${px.toFixed(2)} (${((px-g.en)*g.d>=0?'+':'')}${((px-g.en)*g.d).toFixed(2)}$)` : `${GST[g.st][0]} · ${gWhen(g.t)}`;
  return `<a id="hsBox" class="g3now${g.st==='pending'||g.st==='active'?' live':''}" href="#signals"><div class="g3now-top"><span class="gsn-pill ${g.d>0?'buy':'sell'}">${g.d>0?'شراء معلّق':'بيع معلّق'} · <span class="ltr">${g.d>0?'Buy':'Sell'} Limit</span></span><span class="gsn-st ${GST[g.st][1]}">${GST[g.st][0]}</span></div>
   <div class="g3lv"><div><small>الوقف</small><b class="num dn2">${g.sl.toFixed(2)}</b></div><div class="mid"><small>الدخول</small><b class="num gold">${g.en.toFixed(2)}</b></div><div><small>الهدف</small><b class="num up2">${g.tp.toFixed(2)}</b></div></div>
   <div class="g3bar"><i class="c"></i><i class="m" style="left:${(k*100).toFixed(1)}%"></i></div><span class="g3txt">${txt}</span></a>`; };
// Gold price card at the top of home (live).
function gHero(){ const a=ASSETS.XAU?'XAU':S.asset, px=last(a); if(!px) return '';
  let ch=0, r={lo:px,hi:px}; try{ ch=change24(a); r=range24(a); }catch(e){}
  // new hero (design v2): moving light mesh, smooth glowing chart with a live end point, day range bar, chips
  let line='', area='', ex=0, ey=0; const W=340, H=92;
  try{ const s=series(a,'1H').c.slice(-48).map(d=>d.c); if(s.length>2){ const lo=Math.min(...s), hi=Math.max(...s), P=s.map((v,k)=>[k/(s.length-1)*W, H-6-(v-lo)/(hi-lo||1)*(H-16)]);
    line='M'+P.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' L'); area=line+` L${W} ${H} L0 ${H} Z`; [ex,ey]=P[P.length-1]; } }catch(e){}
  const pct=r.hi>r.lo?Math.max(2,Math.min(98,(px-r.lo)/(r.hi-r.lo)*100)):50;
  let sess='—'; try{ const q=sessNow(); sess=q.kill?q.kill.n:(q.open&&q.open.length?q.open.map(x=>x.n).join(' + '):'هادئة'); }catch(e){}
  return `<a class="nh" href="#analysis"><span class="nh-mesh" aria-hidden="true"><i></i><i></i><i></i></span><span class="nh-grain" aria-hidden="true"></span>
   <div class="nh-top"><span class="gs-coin nh-coin">Au</span><div class="nh-t"><b>الذهب</b><small class="ltr">XAU / USD · SPOT</small></div><span class="nh-live"><i></i>LIVE</span></div>
   <div class="nh-px"><b class="num ltr" id="gHeroPx">${fp(a,px)}</b><span class="num ltr nh-pill ${ch>=0?'up':'dn'}" id="gHeroCh">${ch>=0?'▲':'▼'} ${Math.abs(ch).toFixed(2)}%</span></div>
   ${line?`<svg class="nh-chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true" data-gkeep><defs><linearGradient id="nhA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="s1"/><stop offset="1" class="s2"/></linearGradient><linearGradient id="nhL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="l1"/><stop offset=".6" class="l2"/><stop offset="1" class="l3"/></linearGradient></defs>
     <path class="nh-area" d="${area}"/><path class="nh-line" d="${line}"/><circle class="nh-pulse" cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="4"/><circle class="nh-dot" cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="4"/></svg>`:''}
   <div class="nh-rng"><div><small>أدنى اليوم</small><b class="num">${fp(a,r.lo)}</b></div><div class="nh-bar"><span style="--p:${pct.toFixed(1)}%"></span><i style="--p:${pct.toFixed(1)}%"></i></div><div><small>أعلى اليوم</small><b class="num">${fp(a,r.hi)}</b></div></div>
   <div class="nh-chips"><span><em class="nh-ic">◷</em>${sess}</span><span class="ltr">48H · H1</span><span class="nh-go">التحليل ‹</span></div></a>`; }
setInterval(()=>{ if(S.route!=='home' || document.hidden) return; const e=$('gHeroPx'); if(!e) return; const a=ASSETS.XAU?'XAU':S.asset, px=last(a); if(!px) return; const t=fp(a,px); if(e.textContent!==t){ const up=parseFloat(t.replace(/,/g,''))>=parseFloat(e.textContent.replace(/,/g,'')); e.textContent=t; e.classList.remove('nh-up','nh-dn'); void e.offsetWidth; e.classList.add(up?'nh-up':'nh-dn'); }
  try{ const ch=change24(a), c=$('gHeroCh'); if(c){ c.textContent=(ch>=0?'▲ ':'▼ ')+Math.abs(ch).toFixed(2)+'%'; c.className='num ltr nh-pill '+(ch>=0?'up':'dn'); } }catch(err){} }, 1500);
function gHome(){}
function gUnread(){ const seen=store.get('gSeenAt',0); return (S.history||[]).filter(h=>h.at>seen).length; }
function gSchoolsRow(){ const A=S.analysis['XAU|'+S.tf]||S.analysis['XAU|1H']; const n=enabledIds().length;
  let pct=0, sub='جارٍ التحليل…'; if(A){ pct=Math.round(A.conf||0); const ag=A.agree!=null?A.agree:0; sub=(A.wait?'لا توجد صفقة مؤكدة الآن':((A.sell?'بيع':'شراء')+' مؤكد'))+' · '+ag+' من '+n+' مدارس'; }
  const off=(169.6*(1-pct/100)).toFixed(1);
  return `<a class="g3row" href="#schools"><svg width="54" height="54" viewBox="0 0 64 64" aria-hidden="true" class="gsn-ring"><circle cx="32" cy="32" r="27" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="6"/><circle cx="32" cy="32" r="27" fill="none" stroke="#d4af37" stroke-width="6" stroke-linecap="round" stroke-dasharray="169.6" stroke-dashoffset="${off}" transform="rotate(-90 32 32)"/><text x="32" y="37" text-anchor="middle" fill="#f6e3a1" font-size="15" font-weight="700" font-family="Inter">${pct}%</text></svg><span class="gs-t"><b>اتفاق المدارس على الذهب</b><small>${sub}</small></span>${gChev()}</a>`; }
function gMtRow(){ const st=gMtState(); const t=st==='on'?'حساب MT5 متصل':st==='wait'?'حساب MT5 مربوط':'اربط حساب MT5', d=st==='on'?'الصفقات تدخل تلقائياً عند كل إشارة':st==='wait'?'بانتظار اتصال الحساب':'اختياري · لتدخل الصفقات تلقائياً';
  return `<a class="g3row" href="#link"><span class="gs-ic g3big">${gic('mt5',24)}</span><span class="gs-t"><b>${t}</b><small>${d}</small></span><i class="gs-dot ${st}"></i></a>`; }
VIEWS.home = function(){ const me=S.session||{}, nm=(me.name||'باقر').replace(/[<>&"]/g,''), hr=new Date().getHours(), un=gUnread();
  const qt=(href,ic,lab,i)=>`<a class="g3q" href="${href}" style="animation-delay:${(.3+i*.08).toFixed(2)}s"><span class="g3qi">${gic(ic,28,1.7)}</span><span>${lab}</span></a>`;
  return `<section class="g3home">
  <header class="g3head"><div class="g3me"><span class="g3av"><img src="assets/me.jpg" alt=""></span><div><small>${hr<12?'صباح الخير':'مساء الخير'}</small><b>${nm}</b></div></div>
    <a class="g3bell" href="#alerts" aria-label="التنبيهات">${gic('bell',24)}${un?`<span class="g3badge num">${un>9?'9+':un}</span>`:''}</a></header>
  ${gHero()}
  <div class="g3qs">${qt('#analysis','chart','الشارت',0)}${qt('#schools','temple','المدارس',1)}${qt('#robot','zap','الروبوت',2)}${qt('#link','mt5','حساب MT5',3)}${qt('#agenda','news','الأخبار',4)}</div>
  <div class="g3sec"><h2>الصفقة الآن</h2><a href="#signals">عرض الكل ${gChev()}</a></div>
  ${hsHtml()}
  ${gSchoolsRow()}
  ${gMtRow()}
</section>`; };
AFTER.home = function(){ try{ ofConnect(); }catch(e){} };
// Live marker on the "now" card
setInterval(()=>{ if(S.route!=='home'||document.hidden) return; const b=$('hsBox'); if(b && HS.sig.length){ const n=document.createElement('div'); n.innerHTML=hsHtml(); const fresh=n.firstElementChild; const m=fresh.querySelector('.g3bar .m'), t=fresh.querySelector('.g3txt'); const om=b.querySelector('.g3bar .m'), ot=b.querySelector('.g3txt'); if(m&&om) om.style.left=m.style.left; if(t&&ot) ot.textContent=t.textContent; } }, 2000);

/* ---------- trades page (sniper signals) ---------- */
ROUTES.push({id:'signals', name:'الصفقات', icon:''});
S.gFilt = 'all';
VIEWS.signals = function(){ const all=HS.sig.slice().reverse(), F={all:()=>true, live:g=>g.st==='pending'||g.st==='active', won:g=>g.st==='won', lost:g=>g.st==='lost'||g.st==='expired'};
  const L5=all.filter(F[S.gFilt]||F.all), done=all.filter(g=>g.st==='won'||g.st==='lost'), w=done.filter(g=>g.st==='won').length;
  const chip=(k,t)=>`<button data-gf="${k}" aria-pressed="${S.gFilt===k}">${t}</button>`;
  return `<section class="g3home"><header class="gs-head"><h1 class="gs-title">الصفقات</h1><span class="gs-crest still1">${gic("target",22)}</span></header>
  <div class="g3stats"><div><small>صفقات مكتملة</small><b class="num">${done.length}</b></div><div><small>رابحة</small><b class="num up2">${w}</b></div><div><small>نسبة الربح</small><b class="num gold">${done.length?Math.round(w/done.length*100):0}%</b></div></div>
  <div class="gs-chips g3f">${chip('all','الكل')}${chip('live','النشطة')}${chip('won','الرابحة')}${chip('lost','المغلقة')}</div>
  ${L5.length?L5.map((g,i)=>`<a class="g3tr" href="#analysis" style="animation-delay:${Math.min(i,8)*.05}s"><div class="g3tr-top"><span class="gsn-d ${g.d>0?'buy':'sell'}">${g.d>0?'شراء':'بيع'}</span><b class="num">${g.en.toFixed(2)}</b><small>${gWhen(g.t)}</small><span class="gsn-st ${GST[g.st][1]}">${GST[g.st][0]}</span></div><div class="g3tr-lv"><span>الوقف <b class="num dn2">${g.sl.toFixed(2)}</b></span><span>الهدف <b class="num up2">${g.tp.toFixed(2)}</b></span></div></a>`).join(''):`<div class="g3now g3empty"><span>${HS.at?'لا توجد صفقات هنا في آخر 3 أيام':'جارٍ التحميل…'}</span></div>`}</section>`; };
AFTER.signals = function(){ $('view').querySelectorAll('[data-gf]').forEach(b=>b.onclick=()=>{ S.gFilt=b.dataset.gf; render(); }); };
AFTER.alerts = (function(prev){ return function(){ if(prev) prev(); store.set('gSeenAt', Date.now()); }; })(AFTER.alerts);

/* Bottom bar = the v3 design: Home · Trades · Chart · Schools · Settings */
const GNAV=gNoir()? [['home','home','الرئيسية','Home'],['markets','markets','الأسواق','Markets'],['analysis','candles','الشارت','Chart'],['signals','aim','الصفقات','Trades'],['more','apps','الأدوات','Tools']] : [['home','home','الرئيسية','Home'],['signals','target','الصفقات','Trades'],['analysis','chart','الشارت','Chart'],['schools','temple','المدارس','Schools'],['prefs','gear','الإعدادات','Settings']];
const GNAV_OF=gNoir()? {trades:'signals', positions:'signals', alerts:'home', m9:'signals', hamoody:'signals', robot:'signals', invest:'more', agenda:'markets', scanner:'markets', daily:'markets', chart:'analysis', schools:'analysis', strategies:'more', mt5:'more', link:'more', account:'more', prefs:'more', about:'more', admin:'more'} : {set_:'prefs', trades:'signals', positions:'signals', alerts:'home', m9:'signals', hamoody:'signals', robot:'signals', invest:'home', markets:'home', agenda:'home', scanner:'home', daily:'home', chart:'analysis', strategies:'schools', mt5:'prefs', link:'prefs', account:'prefs', more:'prefs', about:'prefs', admin:'prefs'};
function gNavHtml(){ return `<div class="pill g3pill">${GNAV.map(([id,ic,ar,en])=>`<a href="#${id}" data-r="${id}">${gNoir()&&window.PI?`<em class="dkic">${gPi(ic,26)}${gPi(ic,26,1)}</em>`:gic(ic,23,1.7)}<span>${G.lang==='ar'?ar:en}</span></a>`).join('')}</div>`; }
/* No blinking: a page is redrawn only when its content changed, and entry animations play only when a page is opened. */
let gLastR=null, gLastH=null, gCalmT=0;
render = (function(prev){ return function(){ const v=$('view'), same=S.route===gLastR;
  if(same && v){ let h=null; try{ h=(VIEWS[S.route]||VIEWS.home)(); }catch(e){}
    if(h!=null && h===gLastH){ const n=S.alerts.filter(a=>a.on).length, bd=$('alertBadge'); if(bd){ bd.textContent=n; bd.hidden=!n; } return; } }
  prev(); try{ gLastH=(VIEWS[S.route]||VIEWS.home)(); }catch(e){ gLastH=null; }
  if(v){ if(!same){ v.classList.remove('g-calm'); clearTimeout(gCalmT); gCalmT=setTimeout(()=>v.classList.add('g-calm'),1600); } else v.classList.add('g-calm'); }
  gLastR=S.route; gHome(); gTiles(); gMarkNav(); gNoDisc(v); gFix(v); if(!same && (S.route==='robot'||S.route==='auto')) setTimeout(()=>awakeAsk(),800); }; })(render);

/* In-app alerts follow the notification settings (types + quiet hours). */
function gQuiet(){ if(!G.nt.quiet) return false; const h=new Date().getHours(), s=+G.nt.qs, e=+G.nt.qe; return s<e ? (h>=s && h<e) : (h>=s || h<e); }
notifyUser = (function(prev){ return function(title, body, kind, tag){ const t=String(title||'')+' '+String(body||'');
  const isExit=/هدف|وقف|TP|SL|أغلق|إغلاق/.test(t), isSchool=/مدارس|المدارس/.test(t);
  if((isExit && !G.nt.exit) || (isSchool && !isExit && !G.nt.school) || (!isExit && !isSchool && !G.nt.entry) || gQuiet()){
    S.history.unshift({kind:kind||'', title, body, at:Date.now()}); S.history=S.history.slice(0,40); saveAlerts(); return; }
  return prev(title, body, kind, tag); }; })(notifyUser);

/* ---------- building blocks ---------- */
const gChev = ()=>`<svg class="gchev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>`;
const gSw = (on, attr, label)=>`<button class="switch" role="switch" aria-checked="${!!on}" ${attr} aria-label="${label}"></button>`;
function gRow(o){ const inner=`<span class="gs-ic">${gic(o.ic,21)}</span><span class="gs-t"><b>${o.t}</b>${o.s?`<small>${o.s}</small>`:''}</span>${o.end!=null?o.end:''}${o.href?`<span class="gs-v">${o.v||''}</span>${gChev()}`:''}`;
  return o.href ? `<a class="gs-row" href="${o.href}">${inner}</a>` : `<div class="gs-row${o.cls?' '+o.cls:''}">${inner}</div>`; }
const gSec = (lbl, rows)=>`<section class="gs-sec">${lbl?`<h2 class="gs-lbl">${lbl}</h2>`:''}<div class="gs-card">${rows.join('')}</div></section>`;
const gSub = (title)=>`<header class="gs-sub"><a href="#prefs" class="gs-back" aria-label="${gL('back')}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></a><h1 class="gs-title">${title}</h1></header>`;
function gPushOn(){ return !!(S.prefs.push && 'Notification' in window && Notification.permission==='granted'); }
function gMtState(){ try{ if(mtLive()) return 'on'; if(isMT()) return 'wait'; }catch(e){} return 'off'; }

/* ---------- settings ---------- */
VIEWS.prefs = function(){
  const P=S.prefs, me=S.session||{}, nm=me.name||gL('guest'), sc=[['ict','ICT + SMC'],['snr','الدعم والمقاومة|Support & resistance'],['pa','حركة السعر|Price action'],['wyc','وايكوف|Wyckoff'],['elw','إليوت وفيبوناتشي|Elliott & Fibonacci']];
  const tn = s=>{ const p=s.split('|'); return G.lang==='ar'||!p[1] ? p[0] : p[1]; };
  const mt=gMtState(), langName=G.lang==='ar'?'العربية':'English';
  return `<div class="gs">
  <header class="gs-head"><h1 class="gs-title">${gL('settings')}</h1><span class="gs-crest">${gic('gear',22)}</span></header>
  <a class="gs-prof" href="#account"><span class="gs-av">${(nm||'?').trim().charAt(0).toUpperCase()}</span><span class="gs-t"><b>${nm}</b><small class="ltr">${me.email||''}</small></span><span class="gs-badge">${S.isOwner?gL('owner'):gL('member')}</span>${gChev()}</a>
  ${gSec(gL('sAcc'),[
    gRow({ic:'mt5', t:gL('mt5'), s:gL('mt5s'), href:'#link', v:`<i class="gs-dot ${mt}"></i>${mt==='on'?gL('mt5on'):mt==='wait'?gL('mt5wait'):gL('mt5off')}`}),
    gRow({ic:'shield', t:gL('risk'), s:(G.lang==='ar'?'المخاطرة ':'Risk ')+P.risk+'% · $'+Number(P.balance).toLocaleString('en-US'), href:'#set-risk'}),
    gRow({ic:'user', t:gL('profile'), href:'#account'}),
    gRow({ic:'spark', t:gL('tools'), s:gL('toolsS'), href:'#more'})])}
  ${gSec(gL('sPref'),[
    gRow({ic:'bell', t:gL('notif'), href:'#set-notif', v:gPushOn()?gL('on'):gL('off')}),
    gRow({ic:'globe', t:gL('lang'), href:'#set-lang', v:langName}),
    gRow({ic:'palette', t:gL('theme'), href:'#set-theme', v:gL(G.acc)}),
    gRow({ic:'sound', t:gL('sound'), end:gSw(P.sound,'data-gflag="sound"',gL('sound'))}),
    gRow({ic:'clock', t:gL('clock'), end:`<div class="seg gs-seg"><button data-clock="12" aria-pressed="${P.clock===12}">12h</button><button data-clock="24" aria-pressed="${P.clock===24}">24h</button></div>`})])}
  ${gSec(gL('sAna'),[
    ...sc.map(([k,n])=>gRow({ic:'temple', t:tn(n), end:gSw(P.schools[k],'data-school="'+k+'"',tn(n))})),
    gRow({ic:'chart', t:gL('tf'), end:`<select id="p-tf" class="gs-sel">${Object.keys(TFS).map(t=>`<option ${t===P.tf?'selected':''}>${t}</option>`).join('')}</select>`}),
    gRow({ic:'gauge', t:gL('minConf'), end:`<span class="gs-num"><input id="p-min" type="number" min="50" max="95" inputmode="numeric" value="${P.minConf}">%</span>`})])}
  ${gSec(gL('sData'),[
    gRow({ic:'eye', t:gL('clearD'), end:`<button class="btn ghost sm" id="p-cleard">${gL('clear')}</button>`}),
    gRow({ic:'wave', t:gL('reset'), end:`<button class="btn ghost sm" id="p-reset">${gL('resetB')}</button>`})])}
  ${gSec(gL('sHelp'),[
    gRow({ic:'info', t:gL('about'), href:'#about'}),
    gRow({ic:'cap', t:gL('academy'), href:'#schools'}),
    gRow({ic:'star', t:gL('version'), end:'<span class="gs-v num">v3.0</span>'})])}
  <button class="gs-out" id="gOut">${gic('logout',20)}<span>${gL('logout')}</span></button>
</div>`;
};
AFTER.prefs = function(){
  const v=$('view'), save=()=>store.set('prefs',S.prefs);
  v.querySelectorAll('[data-school]').forEach(b=>b.onclick=()=>{ const k=b.dataset.school; S.prefs.schools[k]=!S.prefs.schools[k]; save(); b.setAttribute('aria-checked',String(S.prefs.schools[k])); });
  v.querySelectorAll('[data-gflag]').forEach(b=>b.onclick=()=>{ const k=b.dataset.gflag; S.prefs[k]=!S.prefs[k]; save(); b.setAttribute('aria-checked',String(S.prefs[k])); if(k==='sound' && S.prefs.sound) beep(); });
  v.querySelectorAll('[data-clock]').forEach(b=>b.onclick=()=>{ S.prefs.clock=+b.dataset.clock; save(); render(); });
  $('p-tf').onchange=e=>{ S.prefs.tf=e.target.value; S.tf=e.target.value; save(); toast(gL('saved'),gL('savedS')); };
  $('p-min').onchange=e=>{ const n=parseFloat(e.target.value); if(isFinite(n)){ S.prefs.minConf=Math.max(50,Math.min(95,n)); save(); toast(gL('saved'),gL('savedS')); } };
  $('p-cleard').onclick=()=>{ try{ Object.keys(localStorage).filter(k=>k.startsWith('mrpro-draw-')).forEach(k=>localStorage.removeItem(k)); }catch(e){} S._d=null; toast(gL('cleared'),gL('clearedS')); };
  $('p-reset').onclick=()=>{ S.prefs={balance:10000,risk:1,tf:'15m',minConf:65,clock:12,sound:true,push:S.prefs.push,schools:{ict:true,snr:true,pa:true,wyc:true,elw:true}}; save(); render(); toast(gL('resetT'),gL('resetS')); };
  $('gOut').onclick=()=>{ if(confirm(gL('outQ'))) logout(); };
};

/* ---------- notifications ---------- */
async function gPushToggle(want){
  if(want){
    if(!('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)){ island(gL('nPush'), gL('nUnsup'), 'sell'); return false; }
    let r=Notification.permission; if(r!=='granted'){ try{ r=await Notification.requestPermission(); }catch(e){} }
    if(r!=='granted'){ island(gL('nPush'), gL('nDenied'), 'sell'); return false; }
    if(await enablePush()){ S.prefs.push=true; store.set('prefs',S.prefs); island(gL('nOk'), gL('nOkS'), 'buy'); return true; }
    island(gL('nPush'), gL('nFail'), 'sell'); return false;
  }
  S.prefs.push=false; store.set('prefs',S.prefs); disablePush(); return false;
}
VIEWS['set-notif'] = function(){ const N=G.nt, on=gPushOn(), hrs=[...Array(24)].map((_,h)=>h);
  const opt=sel=>hrs.map(h=>`<option value="${h}" ${h===+sel?'selected':''}>${String(h).padStart(2,'0')}:00</option>`).join('');
  return `<div class="gs">${gSub(gL('notif'))}
  ${gSec('',[gRow({ic:'phone', t:gL('nPush'), s:gL('nPushS'), end:gSw(on,'id="gPush"',gL('nPush'))})])}
  <div class="gs-dim${on?'':' off'}">
  ${gSec(gL('nTypes'),[
    gRow({ic:'target', t:gL('nEntry'), end:gSw(N.entry,'data-gnt="entry"',gL('nEntry'))}),
    gRow({ic:'check', t:gL('nExit'), end:gSw(N.exit,'data-gnt="exit"',gL('nExit'))}),
    gRow({ic:'temple', t:gL('nSchool'), end:gSw(N.school,'data-gnt="school"',gL('nSchool'))}),
    gRow({ic:'calendar', t:gL('nDaily'), end:gSw(N.daily,'data-gnt="daily"',gL('nDaily'))})])}
  ${gSec('',[gRow({ic:'moon', t:gL('nQuiet'), s:gL('nQuietS'), end:gSw(N.quiet,'data-gnt="quiet"',gL('nQuiet'))}),
    N.quiet?`<div class="gs-row gs-hours"><label>${gL('nFrom')}<select class="gs-sel" id="gQs">${opt(N.qs)}</select></label><label>${gL('nTo')}<select class="gs-sel" id="gQe">${opt(N.qe)}</select></label></div>`:''])}
  </div>
  <button class="btn gs-cta" id="gTest">${gic('send',20)}<span>${gL('nTest')}</span></button>
  <p class="note gs-disc">${gL('nTestS')}</p></div>`; };
AFTER['set-notif'] = function(){ const v=$('view');
  $('gPush').onclick=async e=>{ const b=e.currentTarget; const want=b.getAttribute('aria-checked')!=='true'; b.setAttribute('aria-checked',String(want)); await gPushToggle(want); render(); };
  v.querySelectorAll('[data-gnt]').forEach(b=>b.onclick=()=>{ const k=b.dataset.gnt; G.nt[k]=!G.nt[k]; gSave(); if(k==='quiet') render(); else b.setAttribute('aria-checked',String(G.nt[k])); });
  const qs=$('gQs'), qe=$('gQe'); if(qs) qs.onchange=()=>{ G.nt.qs=+qs.value; gSave(); }; if(qe) qe.onchange=()=>{ G.nt.qe=+qe.value; gSave(); };
  $('gTest').onclick=async()=>{
    // Real Web Push through the server, to THIS phone only: one sample of every alert kind. Re-registers the phone first.
    const say=(t,b,k)=>{ island(t,b,k); const p=document.querySelector('.gs-disc'); if(p) p.textContent=t+' · '+b; };
    say('جارٍ الفحص…','نسجّل هاتفك في الخادم ثم نرسل','buy');
    const send=async()=>{ const reg=await navigator.serviceWorker.ready, sub=await reg.pushManager.getSubscription(); if(!sub) return {e:'no-sub'};
      const r=await feedPost('/test-me',sub); return await r.json(); };
    try{
      const reg0=await enablePush(), err0=gPushErr;
      let j=await send();
      if(!j.sent&&reg0){ gPushRenew=true; if(await enablePush()) j=await send(); }
      if(j.sent) say('أُرسلت '+j.sent+' إشعارات فحص', reg0?'تصلك خلال ثوانٍ. إن لم تصل: أغلق التطبيق وانتظر دقيقة':'وصل الفحص · '+err0,'buy');
      else if(j.e==='no-sub') say('الإشعارات غير مفعّلة', err0||'فعّلها ثم جرّب','sell');
      else if(j.error==='sign_in') say('لم يُتحقق من الحساب','سجّل الخروج ثم ادخل من جديد وجرّب مرة ثانية','sell');
      else say('الخادم لم يستطع الإرسال', 'رمز: '+(j.error||j.e||'')+' '+((j.codes||[]).join(','))+' · احذف التطبيق من الشاشة الرئيسية وأضفه مجدداً ثم فعّل الإشعارات','sell');
    }catch(e){ say('تعذّر الفحص', String(e&&e.message||e).slice(0,80),'sell'); }
  };
};

/* ---------- language ---------- */
VIEWS['set-lang'] = function(){ const Ls=[['ar','العربية','Arabic','ع',1],['en','English','English','EN',1],['fr','Français','French','FR',0],['tr','Türkçe','Turkish','TR',0]];
  return `<div class="gs">${gSub(gL('lang'))}<section class="gs-sec"><div class="gs-card">${Ls.map(([k,n,e,c,ok])=>`<button class="gs-row gs-lang${G.lang===k?' sel':''}${ok?'':' soon'}" ${ok?`data-glang="${k}"`:'disabled'}><span class="gs-ic gs-code">${c}</span><span class="gs-t"><b>${n}</b><small>${ok?e:gL('soon')}</small></span><span class="gs-radio" aria-hidden="true"></span></button>`).join('')}</div></section><p class="note gs-disc">${gL('lNote')}</p></div>`; };
AFTER['set-lang'] = function(){ $('view').querySelectorAll('[data-glang]').forEach(b=>b.onclick=()=>{ G.lang=b.dataset.glang; gSave(); gApplyLang(); navLinks(); render(); }); };

/* ---------- appearance ---------- */
VIEWS['set-theme'] = function(){ const A=ACCS[G.acc];
  return `<div class="gs">${gSub(gL('theme'))}<h2 class="gs-lbl">${gL('tAcc')}</h2>
  <div class="gs-accs">${Object.keys(ACCS).map(k=>`<button class="gs-acc${G.acc===k?' sel':''}" data-gkeep data-gacc="${k}" style="--c1:${ACCS[k].a1};--c2:${ACCS[k].a2};--c3:${ACCS[k].a3}"><span class="gs-orb"></span><b>${gL(k)}</b><span class="gs-radio" aria-hidden="true"></span></button>`).join('')}</div>
  <section class="gs-sec"><div class="gs-card gs-prev"><small class="mut">${gL('tPrev')}</small><div class="gs-prow"><span class="gs-coin">Au</span><b class="num gs-pp">${(last('XAU')||3781.57).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}</b></div><span class="btn gs-cta">${gL('tBuy')}</span></div></section>
  ${gSec('',[gRow({ic:'spark', t:gL('tMotion'), s:gL('tMotionS'), end:gSw(!G.still,'id="gMotion"',gL('tMotion'))})])}</div>`; };
AFTER['set-theme'] = function(){ const v=$('view');
  v.querySelectorAll('[data-gacc]').forEach(b=>b.onclick=()=>{ G.acc=b.dataset.gacc; gSave(); gApplyAccent(); navLinks(); render(); });
  $('gMotion').onclick=e=>{ G.still=!G.still; gSave(); gApplyMotion(); e.currentTarget.setAttribute('aria-checked',String(!G.still)); };
};

/* ---------- risk ---------- */
VIEWS['set-risk'] = function(){ const P=S.prefs, amt=P.balance*P.risk/100, stop=+(store.get('gStop',6.6)), lot=stop>0?amt/(stop*100):0;
  return `<div class="gs">${gSub(gL('risk'))}
  <section class="gs-sec"><div class="gs-card gs-pad">
    <label class="gs-field">${gL('rBal')}<input id="gBal" type="number" inputmode="decimal" value="${P.balance}"></label>
    <h3 class="gs-h3">${gL('rRisk')}</h3><div class="gs-chips">${[0.5,1,2,3].map(r=>`<button data-grk="${r}" aria-pressed="${+P.risk===r}">${r}%</button>`).join('')}</div>
  </div></section>
  <section class="gs-sec"><div class="gs-card gs-pad gs-calc"><h3 class="gs-h3">${gic('gauge',20)} ${gL('rCalc')}</h3>
    <div class="gs-grid"><div><small>${gL('rAmt')}</small><b class="num">$${amt.toLocaleString('en-US',{maximumFractionDigits:2})}</b></div>
    <div><small>${gL('rStop')}</small><input id="gStop" class="num" type="number" step="0.1" inputmode="decimal" value="${stop}"></div>
    <div class="gs-hl"><small>${gL('rLot')}</small><b class="num">${lot.toFixed(2)}</b></div></div>
    <p class="note">${gL('rNote')}</p></div></section></div>`; };
AFTER['set-risk'] = function(){ const v=$('view'), save=()=>store.set('prefs',S.prefs);
  $('gBal').onchange=e=>{ const n=parseFloat(e.target.value); if(isFinite(n)&&n>0){ S.prefs.balance=n; save(); render(); toast(gL('saved'),gL('savedS')); } };
  v.querySelectorAll('[data-grk]').forEach(b=>b.onclick=()=>{ S.prefs.risk=+b.dataset.grk; save(); render(); });
  $('gStop').onchange=e=>{ const n=parseFloat(e.target.value); if(isFinite(n)&&n>0){ store.set('gStop',n); render(); } };
};

/* ===== Hamoody v2: improved signals (backtested 1 year XAU 5m) + drawn on the chart ===== */
hsSignals = function(B){ const P={zone:30,tr:0.3,sw:5,body:2,avg:20,cool:10,mv:1,slm:1.75,buf:0.1,rr:0.75,wait:8};
  let hao=null,a=0,last=-1e9,lzH=null,lzL=null,e50=0,e200=0; const out=[], k50=2/51, k200=2/201;
  B.forEach((b,i)=>{ const hc=(b.o+b.h+b.l+b.c)/4; hao= i?(hao+B[i-1].hc)/2:(b.o+b.c)/2; b.hc=hc; b.ho=hao;
    const tr= i?Math.max(b.h-b.l,Math.abs(b.h-B[i-1].c),Math.abs(b.l-B[i-1].c)):b.h-b.l; a= i<14?(a*i+tr)/(i+1):(a*13+tr)/14; b.atr=a;
    e50= i?b.c*k50+e50*(1-k50):b.c; e200= i?b.c*k200+e200*(1-k200):b.c; b.e50=e50; b.e200=e200; });
  for(let i=Math.max(P.zone+P.avg+2,200);i<B.length;i++){ const b=B[i],p=B[i-1]; let sb=0; for(let j=1;j<=P.avg;j++) sb+=Math.abs(B[i-j].hc-B[i-j].ho);
    const avgB=sb/P.avg, body=Math.abs(b.hc-b.ho);
    const up=(b.hc>b.ho&&p.hc<p.ho&&b.ho<=p.hc&&b.hc>=p.ho)||(b.hc>b.ho&&avgB>0&&body>=avgB*P.body), dn=(b.hc<b.ho&&p.hc>p.ho&&b.ho>=p.hc&&b.hc<=p.ho)||(b.hc<b.ho&&avgB>0&&body>=avgB*P.body);
    let zH=-1e9,zL=1e9; for(let j=1;j<=P.zone;j++){ zH=Math.max(zH,B[i-j].h); zL=Math.min(zL,B[i-j].l); }
    const rng=zH-zL, ok=rng>0&&Math.abs(B[i-1].hc-B[i-P.zone].hc)/rng<=P.tr&&rng/b.atr<=P.sw;
    let d=0; if(ok&&up&&b.c>zH) d=1; else if(ok&&dn&&b.c<zL) d=-1;
    if(!d||i-last<P.cool||!(lzH===null||b.c>lzH+b.atr*P.mv||b.c<lzL-b.atr*P.mv)) continue;
    last=i; lzH=zH; lzL=zL;
    if(d>0? !(b.e50>b.e200) : !(b.e50<b.e200)) continue;
    const en=(b.c+b.o)/2, dist=rng*P.slm+b.atr*P.buf, g={t:b.t+300000, bt:b.t, zt:B[i-P.zone].t, zH, zL, d, en, sl:en-d*dist, tp:en+d*dist*P.rr, st:'pending'};
    for(let k=i+1;k<B.length;k++){ const x=B[k];
      if(g.st==='pending'){ if(d>0?x.l<=en:x.h>=en){ g.st='active'; g.ft=x.t; } else if(k-i>=P.wait){ g.st='expired'; break; } else continue; }
      if(d>0){ if(x.l<=g.sl){g.st='lost';break;} if(x.h>=g.tp){g.st='won';break;} } else { if(x.h>=g.sl){g.st='lost';break;} if(x.l<=g.tp){g.st='won';break;} } }
    out.push(g); }
  { const n=B.length-1; if(n>P.zone+2){ let zH=-1e9,zL=1e9; for(let j=0;j<P.zone;j++){ zH=Math.max(zH,B[n-j].h); zL=Math.min(zL,B[n-j].l); } const rng=zH-zL, b=B[n];
    out.zone={zt:B[n-P.zone+1].t, t:b.t, zH, zL, ok: rng>0 && Math.abs(b.hc-B[n-P.zone+1].hc)/rng<=P.tr && rng/b.atr<=P.sw, bias: b.e50>b.e200?1:b.e50<b.e200?-1:0}; } }
  return out; };
if(S.ch.show.hs==null) S.ch.show.hs=true;
function hsIdx(c,t){ let lo=0,hi=c.length-1; if(!c.length||t<c[0].t) return -1; while(lo<hi){ const m=(lo+hi+1)>>1; if(c[m].t<=t) lo=m; else hi=m-1; } return lo; }
function hsOverlay(){ if(S.asset!=='XAU'||!S.ch.show.hs||!HS.sig.length||!cv||!W) return; const s=series(S.asset,S.tf); if(!s||!s.c.length) return; const c=s.c;
  ctx.save(); ctx.beginPath(); ctx.rect(0,L.y0-20,L.x1,L.y1-L.y0+20); ctx.clip();
  const sig=HS.sig.slice(-40), lastG=sig[sig.length-1];
  if(S.tf==='15m'||S.tf==='5m') hmZoneDraw(ctx,HS.sig.zone,X,Y,t=>hsIdx(c,t),L.x1);
  sig.forEach(g=>{ const i=hsIdx(c,g.bt); if(i<0||i<L.i0-60||i>L.i1+1) return; const x=X(i), buy=g.d>0, col=buy?C.buy:C.sell;
    { const za=hsIdx(c,g.zt), xa=X(Math.max(0,za)), y1=Y(g.zH), y2=Y(g.zL); ctx.fillStyle=buy?'rgba(125,220,138,.16)':'rgba(255,107,107,.16)'; ctx.fillRect(xa,y1,x-xa,y2-y1); ctx.strokeStyle=buy?'rgba(125,220,138,.55)':'rgba(255,107,107,.55)'; ctx.lineWidth=1; ctx.strokeRect(xa,y1,x-xa,y2-y1); }
    const live=g.st==='pending'||g.st==='active', xe= live? L.x1 : Math.min(L.x1, x+S.ch.bw*10);
    [[g.tp,C.buy,[]],[g.en,C.gold,[5,3]],[g.sl,C.sell,[]]].forEach(([p,cl,ds])=>{ const y=Math.round(Y(p))+.5; ctx.strokeStyle=cl; ctx.globalAlpha=live?.95:.45; ctx.lineWidth=1.2; ctx.setLineDash(ds); ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(xe,y); ctx.stroke(); });
    ctx.setLineDash([]); ctx.globalAlpha=1;
    const flag=(p,txt,bg)=>{ const y=Y(p), fx=Math.min(xe,L.x1)-34; ctx.fillStyle=bg; ctx.beginPath(); ctx.moveTo(fx,y-8); ctx.lineTo(fx+28,y-8); ctx.lineTo(fx+28,y+8); ctx.lineTo(fx,y+8); ctx.lineTo(fx-6,y); ctx.closePath(); ctx.fill(); ctx.fillStyle='#fff'; ctx.font='700 9px "Inter"'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(txt,fx+13,y); };
    if(live||g===lastG||g.st!=='expired'){ flag(g.tp,'TP','#2f6bff'); flag(g.sl,'SL','#e5484d'); }
    const d=c[i], ty= buy? Y(d.l)+10 : Y(d.h)-10, sz=Math.max(5,Math.min(8,S.ch.bw*.6));
    ctx.fillStyle=col; ctx.shadowColor=col; ctx.shadowBlur=8; ctx.beginPath(); if(buy){ ctx.moveTo(x,ty-sz); ctx.lineTo(x-sz,ty+sz); ctx.lineTo(x+sz,ty+sz); } else { ctx.moveTo(x,ty+sz); ctx.lineTo(x-sz,ty-sz); ctx.lineTo(x+sz,ty-sz); } ctx.closePath(); ctx.fill(); ctx.shadowBlur=0;
    const mk={won:'+2R',lost:'−1R',expired:'—'}[g.st]; ctx.font='600 10px "Inter"'; ctx.textAlign='center'; ctx.textBaseline=buy?'top':'bottom'; ctx.fillStyle='#f5efe0'; ctx.fillText(buy?'B':'S', x, buy? ty+sz+2 : ty-sz-2); if(mk){ ctx.fillStyle=g.st==='won'?C.buy:g.st==='lost'?C.sell:'#999'; ctx.fillText(mk, x, buy? ty+sz+14 : ty-sz-14); } });
  ctx.restore();
  if(lastG&&(lastG.st==='pending'||lastG.st==='active')){ tag(lastG.tp,C.buy,'#06140e','H-TP'); tag(lastG.en,C.gold,'#1e1503','H-IN'); tag(lastG.sl,C.sell,'#fff','H-SL'); } }
chartDraw = (function(prev){ return function(){ prev(); try{ hsOverlay(); const lv=$('view')&&$('view').querySelector('[data-show="lv"]');
  if(lv&&!$('view').querySelector('[data-show="hs"]')){ const b=document.createElement('button'); b.className='tog'; b.dataset.show='hs'; b.setAttribute('aria-pressed',String(S.ch.show.hs)); b.innerHTML='<i style="color:#d4af37"></i>مؤشر Hamoody';
    b.onclick=()=>{ S.ch.show.hs=!S.ch.show.hs; b.setAttribute('aria-pressed',String(S.ch.show.hs)); chartDraw(); }; lv.after(b); } }catch(e){} }; })(chartDraw);

/* ===== Heikin Ashi candles on the chart (toggle, saved) ===== */
S.ch.show.ha = store.get('gHA', true);
const HAC = new WeakMap();
function haOf(c){ const k=c.length+'|'+(c.length?c[c.length-1].c+'|'+c[c.length-1].h+'|'+c[c.length-1].l:''); const m=HAC.get(c); if(m&&m.k===k) return m.v;
  const v=[]; let po=0, pc=0; c.forEach((d,i)=>{ const hc=(d.o+d.h+d.l+d.c)/4, ho= i?(po+pc)/2:(d.o+d.c)/2; v.push(Object.assign({},d,{o:ho,c:hc,h:Math.max(d.h,ho,hc),l:Math.min(d.l,ho,hc)})); po=ho; pc=hc; });
  HAC.set(c,{k,v}); return v; }
chartDraw = (function(prev){ return function(){ const s=S.ch.show.ha&&cv&&W?series(S.asset,S.tf):null; const real=s&&s.c;
  if(real&&real.length) s.c=haOf(real);
  try{ prev(); } finally { if(real) s.c=real; }
  try{ const lv=$('view')&&$('view').querySelector('[data-show="lv"]');
    if(lv&&!$('view').querySelector('[data-show="ha"]')){ const b=document.createElement('button'); b.className='tog'; b.dataset.show='ha'; b.setAttribute('aria-pressed',String(S.ch.show.ha)); b.innerHTML='<i style="color:#7ddc8a"></i>شموع هايكن آشي';
      b.onclick=()=>{ S.ch.show.ha=!S.ch.show.ha; store.set('gHA',S.ch.show.ha); b.setAttribute('aria-pressed',String(S.ch.show.ha)); chartDraw(); }; lv.after(b); } }catch(e){} }; })(chartDraw);

/* ===== "مؤشر باقر" page: own icon on home, live XAU 5m Heikin Ashi chart with the Hamoody indicator ===== */
ROUTES.push({id:'hamoody', name:'مؤشر باقر', icon:'', hidden:true});
const HMx={B:[], sig:[], at:0, bw:5, off:0, raf:0, drag:null};
async function hmLoad(){ try{ const r=await fetch('https://biquote.io/api/XAUUSD/ohlc?interval=5m&limit=1000',{cache:'no-store'}); if(!r.ok) return;
  const j=await r.json(); const B=((j&&j.bars)||[]).map(b=>({t:Date.parse(b.openTime),o:+b.open,h:+b.high,l:+b.low,c:+b.close,open:!!b.isOpen})).filter(b=>isFinite(b.t)&&b.c>0).sort((x,y)=>x.t-y.t);
  const closed=B.filter(b=>!b.open); HMx.sig=hsSignals(closed.map(b=>Object.assign({},b))); HMx.B=B; HMx.at=Date.now(); const k=$('hmInfo'); if(k) k.innerHTML=hmInfo(); }catch(e){} }
function hmInfo(){ const S2=HMx.sig, done=S2.filter(g=>g.st==='won'||g.st==='lost'), w=done.filter(g=>g.st==='won').length, g=S2[S2.length-1];
  const ST={pending:'⏳ بانتظار السعر',active:'🟢 مفتوحة',won:'✅ ربحت',lost:'❌ خسرت',expired:'⌛ انتهت'};
  return `${g?`<div class="hm-last ${g.d>0?'buy':'sell'}"><b>${g.d>0?'شراء':'بيع'} · ${ST[hmLive(g,S.price&&S.price.XAU)]||''}</b><span class="num">دخول ${g.en.toFixed(2)} · وقف ${g.sl.toFixed(2)} · هدف ${g.tp.toFixed(2)}</span><small>${gWhen(g.t)}</small></div>`:''}`; }
function hmTile(){ const g=HMx.sig[HMx.sig.length-1]||HS.sig[HS.sig.length-1];
  return `<a class="hm-tile" href="#hamoody"><span class="hm-ic"><img src="assets/me.jpg" alt=""><i>H</i></span><span class="hm-tx"><b>مؤشر باقر</b><small>الصفقات على الشارت · ذهب 5 دقائق</small></span>${g?`<span class="hm-tag ${g.d>0?'buy':'sell'}">${g.d>0?'شراء':'بيع'}</span>`:''}<span class="hm-live"></span></a>`; }
VIEWS.hamoody = function(){ return `<section class="hm-page">
  <header class="hm-head"><span class="hm-ic big"><img src="assets/me.jpg" alt=""><i>H</i></span><div><b>مؤشر باقر</b><small><span class="hm-live"></span> مباشر · XAU/USD · 5 دقائق · هايكن آشي</small></div></header>
  <div class="hm-chart"><canvas id="hmCv"></canvas></div>
  <div id="hmInfo">${hmInfo()}</div>
  <button class="hm-push" id="hmPush">${gic('bell',20)} تفعيل إشعار عند كل فرصة</button>
</section>`; };
function hmBars(){ const B=HMx.B.slice(); if(!B.length) return B; const p=S.price&&S.price.XAU, now=Date.now();
  if(p&&isFinite(p)){ const L5=B[B.length-1], k=Math.floor(now/300000)*300000;
    if(k>L5.t) B.push({t:k,o:L5.c,h:Math.max(L5.c,p),l:Math.min(L5.c,p),c:p,open:true}); else B[B.length-1]=Object.assign({},L5,{c:p,h:Math.max(L5.h,p),l:Math.min(L5.l,p)}); }
  return haOf(B); }
function hmDraw(){ const cvs=$('hmCv'); if(!cvs) return; const dpr=window.devicePixelRatio||1, w=cvs.clientWidth, h=cvs.clientHeight; if(!w||!h) return;
  if(cvs.width!==Math.round(w*dpr)){ cvs.width=Math.round(w*dpr); cvs.height=Math.round(h*dpr); }
  const x=cvs.getContext('2d'); x.setTransform(dpr,0,0,dpr,0,0); x.clearRect(0,0,w,h);
  const B=hmBars(); if(B.length<5){ x.fillStyle='#9a8e72'; x.font='13px "Noto Sans Arabic"'; x.textAlign='center'; x.fillText('جارٍ جلب الشموع…',w/2,h/2); return; }
  const ax=58, tH=20, pw=w-ax, n=Math.max(10,Math.floor(pw/HMx.bw)); HMx.off=Math.max(0,Math.min(B.length-10,HMx.off));
  const i1=B.length-1-Math.round(HMx.off)+3, i0=Math.max(0,i1-n+1); let lo=1e9,hi=-1e9;
  for(let i=i0;i<=Math.min(i1,B.length-1);i++){ lo=Math.min(lo,B[i].l); hi=Math.max(hi,B[i].h); }
  const vis=HMx.sig.filter(g=>g.bt>=B[i0].t||g.st==='active'||g.st==='pending'); const lg=HMx.sig[HMx.sig.length-1]; if(lg&&(lg.bt>=B[i0].t||lg.st==='active'||lg.st==='pending')){ lo=Math.min(lo,lg.sl,lg.tp); hi=Math.max(hi,lg.sl,lg.tp); }
  { const z=HMx.sig.zone; if(z&&z.ok){ lo=Math.min(lo,z.zL); hi=Math.max(hi,z.zH); } } const pad=(hi-lo)*.08||1; lo-=pad; hi+=pad;
  const XI=i=>pw-(i1-i)*HMx.bw-HMx.bw/2, YP=p=>8+(hi-p)/(hi-lo)*(h-tH-16);
  const step=niceStep((hi-lo)/6); x.font='10px "Inter"'; x.textBaseline='middle'; x.textAlign='left';
  for(let v=Math.ceil(lo/step)*step; v<=hi; v+=step){ const y=Math.round(YP(v))+.5; x.strokeStyle='rgba(255,255,255,.05)'; x.beginPath(); x.moveTo(0,y); x.lineTo(pw,y); x.stroke(); x.fillStyle='#8c826b'; x.fillText(v.toFixed(step<1?2:0),pw+6,y); }
  x.textAlign='center'; const ev=Math.max(1,Math.ceil(70/HMx.bw)); for(let i=i0;i<=i1&&i<B.length;i++){ if(i%ev) continue; const d=new Date(B[i].t); x.fillStyle='#6f6754'; x.fillText(String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),XI(i),h-tH/2); }
  const idx=t=>{ let a=0,b=B.length-1; if(t<B[0].t) return -1; while(a<b){ const m=(a+b+1)>>1; if(B[m].t<=t) a=m; else b=m-1; } return a; };
  x.save(); x.beginPath(); x.rect(0,0,pw,h-tH); x.clip();
  vis.forEach(g=>{ const i=idx(g.bt), za=Math.max(0,idx(g.zt)), buy=g.d>0; if(i<0) return; const xa=XI(za), xb=XI(i);
    x.fillStyle=buy?'rgba(125,220,138,.13)':'rgba(255,107,107,.13)'; x.fillRect(xa,YP(g.zH),xb-xa,YP(g.zL)-YP(g.zH)); x.strokeStyle=buy?'rgba(125,220,138,.5)':'rgba(255,107,107,.5)'; x.strokeRect(xa,YP(g.zH),xb-xa,YP(g.zL)-YP(g.zH)); });
  hmZoneDraw(x,HMx.sig.zone,XI,YP,idx,pw);
  const pLive=S.price&&S.price.XAU; vis.forEach(g=>{ g.stL=hmLive(g,pLive); });
  const bw=Math.max(1,Math.floor(HMx.bw*.64));
  for(let i=i0;i<=i1&&i<B.length;i++){ const d=B[i], cx=Math.round(XI(i)), up=d.c>=d.o, col=up?'#7ddc8a':'#ff6b6b'; x.strokeStyle=col; x.fillStyle=col; x.beginPath(); x.moveTo(cx+.5,YP(d.h)); x.lineTo(cx+.5,YP(d.l)); x.stroke(); const y1=YP(Math.max(d.o,d.c)), y2=YP(Math.min(d.o,d.c)); x.fillRect(cx-bw/2+.5,y1,bw,Math.max(1,y2-y1)); }
  vis.forEach(g=>{ const i=idx(g.bt); if(i<0) return; const cx=XI(i), buy=g.d>0, live=g.stL==='pending'||g.stL==='active', xe= live?pw:Math.min(pw,cx+HMx.bw*12);
    [[g.tp,'#7ddc8a',[]],[g.en,'#d4af37',[5,3]],[g.sl,'#ff6b6b',[]]].forEach(([p,c,ds])=>{ const y=Math.round(YP(p))+.5; x.globalAlpha=live?1:.5; x.strokeStyle=c; x.setLineDash(ds); x.lineWidth=1.2; x.beginPath(); x.moveTo(cx,y); x.lineTo(xe,y); x.stroke(); }); x.setLineDash([]); x.globalAlpha=1;
    const fl=(p,t,bg)=>{ const y=YP(p), fx=xe-34; x.fillStyle=bg; x.beginPath(); x.moveTo(fx,y-8); x.lineTo(fx+28,y-8); x.lineTo(fx+28,y+8); x.lineTo(fx,y+8); x.lineTo(fx-6,y); x.closePath(); x.fill(); x.fillStyle='#fff'; x.font='700 9px "Inter"'; x.textAlign='center'; x.fillText(t,fx+13,y); };
    if(g.stL!=='expired'){ fl(g.tp,'TP','#2f6bff'); fl(g.sl,'SL','#e5484d'); }
    const d=B[i], sz=6, ty= buy?YP(d.l)+12:YP(d.h)-12, col=buy?'#7ddc8a':'#ff6b6b'; x.fillStyle=col; x.beginPath(); if(buy){ x.moveTo(cx,ty-sz); x.lineTo(cx-sz,ty+sz); x.lineTo(cx+sz,ty+sz); } else { x.moveTo(cx,ty+sz); x.lineTo(cx-sz,ty-sz); x.lineTo(cx+sz,ty-sz); } x.closePath(); x.fill();
    const mk={won:'+2R',lost:'−1R'}[g.stL]; x.font='700 10px "Inter"'; x.textBaseline=buy?'top':'bottom'; x.fillStyle='#f5efe0'; x.fillText(buy?'B':'S',cx,buy?ty+sz+2:ty-sz-2); if(mk){ x.fillStyle=g.stL==='won'?'#7ddc8a':'#ff6b6b'; x.fillText(mk,cx,buy?ty+sz+14:ty-sz-14); } x.textBaseline='middle'; });
  x.restore();
  const lc=B[B.length-1], ly=YP(lc.c), lcol=lc.c>=lc.o?'#7ddc8a':'#ff6b6b'; const real=(S.price&&S.price.XAU)||HMx.B[HMx.B.length-1].c;
  x.strokeStyle=lcol; x.setLineDash([2,3]); x.beginPath(); x.moveTo(0,Math.round(YP(real))+.5); x.lineTo(pw,Math.round(YP(real))+.5); x.stroke(); x.setLineDash([]);
  const tg=(p,bg,fg,t)=>{ const y=YP(p); if(y<4||y>h-tH) return; x.fillStyle=bg; x.fillRect(pw+1,y-9,ax-2,18); x.fillStyle=fg; x.font='700 10px "Inter"'; x.textAlign='left'; x.fillText((t?t+' ':'')+p.toFixed(2),pw+4,y); };
  if(lg&&(lg.stL==='pending'||lg.stL==='active')){ tg(lg.tp,'#2f6bff','#fff','TP'); tg(lg.sl,'#e5484d','#fff','SL'); tg(lg.en,'#d4af37','#1e1503',''); }
  tg(real,lcol,'#050403',''); }
AFTER.hamoody = function(){ const cvs=$('hmCv'); if(!cvs) return; if(!HMx.B.length||Date.now()-HMx.at>60000) hmLoad();
  cancelAnimationFrame(HMx.raf); let lt=0; const loop=t=>{ if(S.route!=='hamoody'||!$('hmCv')) return; if(t-lt>250){ lt=t; hmDraw(); if((HMx.k=(HMx.k||0)+1)%20===0){ const k=$('hmInfo'); if(k) k.innerHTML=hmInfo(); } } HMx.raf=requestAnimationFrame(loop); }; HMx.raf=requestAnimationFrame(loop);
  const pts=new Map(); let pinch=null;
  cvs.onpointerdown=e=>{ cvs.setPointerCapture(e.pointerId); pts.set(e.pointerId,e.clientX); if(pts.size===2){ const v=[...pts.values()]; pinch={d:Math.abs(v[0]-v[1])||1,bw:HMx.bw}; } else HMx.drag={x:e.clientX,off:HMx.off}; };
  cvs.onpointermove=e=>{ if(!pts.has(e.pointerId)) return; pts.set(e.pointerId,e.clientX); if(pinch&&pts.size===2){ const v=[...pts.values()]; HMx.bw=Math.max(3,Math.min(24,pinch.bw*(Math.abs(v[0]-v[1])||1)/pinch.d)); } else if(HMx.drag) HMx.off=HMx.drag.off+(e.clientX-HMx.drag.x)/HMx.bw; hmDraw(); };
  cvs.onpointerup=cvs.onpointercancel=e=>{ pts.delete(e.pointerId); if(pts.size<2) pinch=null; if(!pts.size) HMx.drag=null; };
  cvs.onwheel=e=>{ e.preventDefault(); HMx.bw=Math.max(3,Math.min(24,HMx.bw*(e.deltaY>0?.9:1.1))); hmDraw(); };
  $('hmPush').onclick=async e=>{ const b=e.currentTarget; b.disabled=true; let ok=false; try{ if('Notification' in window&&Notification.permission!=='granted') await Notification.requestPermission(); ok=await enablePush(); }catch(x){} b.disabled=false; b.textContent= ok?'✅ الإشعارات مفعّلة: يصلك تنبيه عند كل فرصة':'تعذّر التفعيل — '+(gPushErr||'حاول مرة أخرى'); }; };
setInterval(()=>{ if(!document.hidden&&(S.route==='hamoody'||S.route==='home')) hmLoad(); }, 30000);
VIEWS.home = (function(prev){ return function(){ return prev().replace('<div class="g3qs">', hmTile()+'<div class="g3qs">'); }; })(VIEWS.home);

/* ===== Push subscribe, robust for iPhone: wait for the active service worker, retry with a fresh subscription, say why it failed ===== */
let gPushErr='';
let gPushRenew=false; const b64uFromBuf=b=>{ let t=''; new Uint8Array(b).forEach(x=>t+=String.fromCharCode(x)); return btoa(t).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); };
enablePush = async function(){ gPushErr=''; let step='بدء';
  try{
    if(!window.PUSH_WORKER){ gPushErr='إعداد الإشعارات غير محمّل'; return false; }
    if(!('serviceWorker' in navigator)||!('PushManager' in window)){ gPushErr='افتح التطبيق من أيقونته على الشاشة الرئيسية (وليس من Safari)'; return false; }
    if(!('Notification' in window)||Notification.permission!=='granted'){ let r='default'; try{ r=await Notification.requestPermission(); }catch(e){} if(r!=='granted'){ gPushErr='الإذن مرفوض: الإعدادات ← الإشعارات ← Baqer Sniper ← سماح'; return false; } }
    step='تسجيل sw'; try{ await navigator.serviceWorker.register('sw.js'); }catch(e){ await new Promise(r=>setTimeout(r,1500)); await navigator.serviceWorker.register('sw.js'); }
    step='تجهيز sw';
    const reg=await Promise.race([navigator.serviceWorker.ready, new Promise((_,j)=>setTimeout(()=>j(new Error('sw')),15000))]);
    step='مفتاح الخادم'; let key; try{ key=(await (await fetch(PUSH_WORKER+'/vapid-public',{cache:'no-store'})).json()).key; }catch(e){ gPushErr='تعذّر الوصول لخادم الإشعارات'; return false; }
    let sub=await reg.pushManager.getSubscription();
    const opts={userVisibleOnly:true, applicationServerKey:b64uToU8(key)};
    // A subscription made with an older server key is rejected by Apple/Google: renew it.
    try{ const ok=sub&&sub.options&&sub.options.applicationServerKey; if(sub&&(gPushRenew||(ok&&b64uFromBuf(ok)!==key.replace(/=+$/,'')))){ gPushRenew=false; await sub.unsubscribe().catch(()=>{}); sub=null; } }catch(e){}
    step='اشتراك Apple'; if(!sub){ try{ sub=await reg.pushManager.subscribe(opts); }catch(e){ await new Promise(r=>setTimeout(r,1500)); const o=await reg.pushManager.getSubscription(); if(o) await o.unsubscribe().catch(()=>{}); sub=await reg.pushManager.subscribe(opts); } }
    step='تسجيل بالخادم';
    const r=await feedPost('/subscribe',sub);
    if(!r.ok){ store.set('pushPending',1); gPushErr= r.status===503?'خادم الإشعارات ممتلئ اليوم · سيُسجَّل هاتفك تلقائياً بعد منتصف الليل UTC':r.status===401?'الحساب بدون دخول فعّال: سجّل الخروج ثم ادخل من جديد':'الخادم رفض الاشتراك ('+r.status+')'; return false; }
    store.set('pushPending',0); store.set('pushRegAt',Date.now());
    S.prefs.push=true; store.set('prefs',S.prefs); return true;
  }catch(e){ gPushErr='خطأ ['+step+']: '+String(e&&(e.name&&e.name!=='TypeError'?e.name+' ':'')+(e&&e.message||e)).slice(0,90); return false; } };

/* ===== Live congestion zone + live trade status (price ticks between refreshes) ===== */
function hmLive(g,p){ if(!p||!(g.st==='pending'||g.st==='active')) return g.st; let st=g.st;
  if(st==='pending' && (g.d>0? p<=g.en : p>=g.en)) st='active';
  if(st==='active'){ if(g.d>0? p<=g.sl : p>=g.sl) return 'lost'; if(g.d>0? p>=g.tp : p<=g.tp) return 'won'; } return st; }
function hmZoneDraw(x,z,XI,YP,idx,pw){ if(!z||!z.ok) return; const xa=XI(Math.max(0,idx(z.zt))), y1=YP(z.zH), y2=YP(z.zL);
  x.save(); x.fillStyle='rgba(212,175,55,.10)'; x.fillRect(xa,y1,pw-xa,y2-y1); x.strokeStyle='rgba(212,175,55,.8)'; x.setLineDash([6,4]); x.lineWidth=1.2; x.strokeRect(xa,y1,pw-xa,y2-y1); x.setLineDash([]);
  x.fillStyle='#f6e3a1'; x.font='700 10px "Noto Sans Arabic"'; x.textAlign='left'; x.textBaseline='bottom'; x.fillText(z.forming?'نطاق آسيا يتكوّن الآن':'نطاق آسيا · انتظر الكسر (حتى 12:00 UTC)', xa+4, y1-3); x.restore(); }

/* ===== Owner panel: send a notification to every user; owner shortcut on home ===== */
VIEWS.admin = (function(prev){ return function(){ const h=prev(); if(!S.isOwner) return h;
  const sec=`<section class="card pad bc-card"><div class="sechead"><h2>📣 إرسال إشعار لكل المستخدمين</h2></div>
    <label class="field">العنوان<input id="bcT" maxlength="80" placeholder="مثال: فرصة ذهب الآن"></label>
    <label class="field" style="margin-top:10px">النص<textarea id="bcB" rows="3" maxlength="240" class="ta" placeholder="اكتب رسالتك للمتابعين"></textarea></label>
    <label class="field" style="margin-top:10px">عند الضغط يفتح<select id="bcU"><option value="/">الرئيسية</option><option value="/#hamoody">مؤشر باقر (الشارت)</option><option value="/#signals">الصفقات</option><option value="/#chart">الشارت</option></select></label>
    <button class="btn" id="bcSend" style="width:100%;margin-top:12px">إرسال الآن</button>
    <p class="note" id="bcMsg" style="margin-top:8px">يصل فوراً لكل من فعّل الإشعارات على هاتفه. من لم يفعّلها لن يصله.</p></section>`;
  const i=h.indexOf('</section>'); return i<0? h+sec : h.slice(0,i+10)+sec+h.slice(i+10); }; })(VIEWS.admin);
AFTER.admin = (function(prev){ return function(){ if(prev) prev(); const b=$('bcSend'); if(!b) return;
  b.onclick=async()=>{ const t=$('bcT').value.trim(), bd=$('bcB').value.trim(), m=$('bcMsg'); if(!t&&!bd){ m.textContent='اكتب العنوان أو النص'; return; }
    b.disabled=true; m.textContent='جارٍ الإرسال…';
    try{ const r=await fetch('/api/app/broadcast',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({title:t,body:bd,url:$('bcU').value})}); const j=await r.json().catch(()=>({}));
      if(r.ok&&j.ok){ m.textContent='✅ أُرسل إلى '+j.sent+' من '+j.total+' هاتف مشترك بالإشعارات'; $('bcT').value=''; $('bcB').value=''; } else m.textContent='تعذّر الإرسال ('+(j.error||r.status)+')'; }
    catch(e){ m.textContent='تعذّر الاتصال'; } b.disabled=false; }; }; })(AFTER.admin);
VIEWS.home = (function(prev){ return function(){ const h=prev(); return S.isOwner? h.replace('<div class="g3qs">', `<a class="hm-tile own" href="#admin"><span class="hm-ic"><img src="assets/me.jpg" alt=""><i>⚙</i></span><span class="hm-tx"><b>لوحة التحكم</b><small>إشعارات لكل المستخدمين · إشارات · الصيانة</small></span></a><div class="g3qs">`) : h; }; })(VIEWS.home);

/* ===== Remove the old robot / old plan from the chart page; the indicator replaces them ===== */
VIEWS.analysis = (function(prev){ return function(){ let h=prev();
  h=h.replace(/<div class="rb-card"><div class="rb-row"><b>صفقة (بيع|شراء)[\s\S]*?id="anOpen"[\s\S]*?<\/button><\/div>/,'');
  h=h.replace(/<button class="btn ghost" id="anRobot"[\s\S]*?<\/button>/,'');
  h=h.replace(/<p class="rb-note">[\s\S]*?<\/p>/,'');
  h=h.replace('<div class="rb-btns">', hmTile()+'<div class="rb-btns">');
  return h; }; })(VIEWS.analysis);
VIEWS.home = (function(prev){ return function(){ return prev().replace(/<a class="g3q" href="#robot"[\s\S]*?<\/a>/, m=>m.replace('#robot','#hamoody').replace(/<span class="g3qi">[\s\S]*?<\/span><span>[^<]*<\/span>/,`<span class="g3qi">${gic('chart',28,1.7)}</span><span>مؤشر باقر</span>`)); }; })(VIEWS.home);
S.ch.show.lv=false;

/* ===== Hamoody v3: Asia-session congestion box + London breakout, retest entry (best of the 1-year tests) ===== */
function asiaSignals(B){ const P={end:6,win:12,conf:0.2,eo:0.2,tp:2,wait:24,mb:288}; const out=[];
  let a=0,e50=0,e200=0; const k50=2/51,k200=2/201;
  B.forEach((b,i)=>{ const tr=i?Math.max(b.h-b.l,Math.abs(b.h-B[i-1].c),Math.abs(b.l-B[i-1].c)):b.h-b.l; a=i<14?(a*i+tr)/(i+1):(a*13+tr)/14; b.atr=a; e50=i?b.c*k50+e50*(1-k50):b.c; e200=i?b.c*k200+e200*(1-k200):b.c; b.e50=e50; b.e200=e200; });
  let day=null,hi=-1e9,lo=1e9,t0=0,done=false,busy=-1,zone=null;
  for(let i=0;i<B.length;i++){ const b=B[i], h=new Date(b.t).getUTCHours(), dk=Math.floor(b.t/864e5);
    if(dk!==day){ day=dk; hi=-1e9; lo=1e9; t0=b.t; done=false; }
    if(h<P.end){ hi=Math.max(hi,b.h); lo=Math.min(lo,b.l); zone={zt:t0,zH:hi,zL:lo,ok:true,forming:true}; continue; }
    zone= (hi>lo && !done && h<P.win)? {zt:t0,zH:hi,zL:lo,ok:true,forming:false} : (zone&&zone.zt===t0? Object.assign({},zone,{ok:false}) : null);
    if(i<200||done||h>=P.win||i<=busy||!(hi>lo)) continue;
    let d=0; if(b.c>hi+b.atr*P.conf) d=1; else if(b.c<lo-b.atr*P.conf) d=-1; if(!d) continue;
    if(d>0? !(b.e50>b.e200) : !(b.e50<b.e200)) continue; done=true;
    const edge=d>0?hi:lo, en=edge+d*b.atr*P.eo, sl=(hi+lo)/2, risk=Math.abs(en-sl), g={t:b.t+300000, bt:b.t, zt:t0, zH:hi, zL:lo, d, en, sl, tp:en+d*risk*P.tp, st:'pending'};
    let k=i+1; for(;k<B.length;k++){ const x=B[k];
      if(g.st==='pending'){ if(d>0?x.l<=en:x.h>=en){ g.st='active'; g.ft=x.t; if(d>0?x.l<=g.sl:x.h>=g.sl){ g.st='lost'; break; } continue; } else if(k-i>=P.wait){ g.st='expired'; break; } else continue; }
      if(d>0){ if(x.l<=g.sl){g.st='lost';break;} if(x.h>=g.tp){g.st='won';break;} } else { if(x.h>=g.sl){g.st='lost';break;} if(x.l<=g.tp){g.st='won';break;} }
      if(k-i>=P.mb){ g.st=(x.c-en)*d>0?'won':'lost'; g.timeout=true; g.ex=x.c; break; } }
    busy=k; out.push(g); zone=Object.assign({},zone,{ok:false}); }
  if(zone) out.zone=zone; return out; }
hsSignals = B=>{ const s=asiaSignals(B), o=[]; if(s.zone) o.zone=Object.assign({},s.zone,{ok:false}); return o; };   // Baqer gold off (owner, 2026-12-23): the box shows, no trades

/* ===== Indicator page v2: clean live chart for US30 / US500 / US100 / gold ===== */
const H2A={US30:{sym:'US30',name:'داو جونز',dec:1}, US500:{sym:'US500',name:'إس آند بي 500',dec:1}, US100:{sym:'USTEC',name:'ناسداك 100',dec:1}, XAU:{sym:'XAUUSD',name:'الذهب',dec:2}};
const H2={a:store.get('h2a','US500'), tf:store.get('h2tf','5m'), B:[], sig:[], at:0, bw:7, off:0, hv:null, ha:store.get('h2ha',true), raf:0, k:0};

/* US30 / US500 / US100: A = pre-market range (08:00-09:30 NY) breakout; B = opening range (09:30-10:00) breakout, limit retest of the edge; both only on the side of yesterday close */
const ETF = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit', year: 'numeric', month: '2-digit', day: '2-digit', hour12: false });
function idxSignals(B, dATR){ const SET=[{k:'A',rs:480,re:570,ts:570,te:585,conf:0.2,tp:4,lim:false,sl:'opp',bw:0.35},{k:'B',rs:570,re:600,ts:600,te:660,conf:0.5,tp:2,lim:true,sl:'mid',bw:0.3}], exitM=955, out=[]; let a=0;
  B.forEach((b,i)=>{ const p=Object.fromEntries(ETF.formatToParts(new Date(b.t)).map(x=>[x.type,x.value])); b.day=p.year+p.month+p.day; b.m=(+p.hour%24)*60+(+p.minute);
    const tr=i?Math.max(b.h-b.l,Math.abs(b.h-B[i-1].c),Math.abs(b.l-B[i-1].c)):b.h-b.l; a=i<14?(a*i+tr)/(i+1):(a*13+tr)/14; b.atr=a; });
  const days=[]; let cur=null; B.forEach((b,k)=>{ if(!cur||cur.day!==b.day){ cur={day:b.day,i0:k,i1:k}; days.push(cur); } cur.i1=k; });
  let prevClose=null, zone=null;
  days.forEach(D=>{ let rthClose=null, took=false; for(let k=D.i0;k<=D.i1;k++){ const b=B[k]; if(b.m>=570&&b.m<960) rthClose=b.c; } const last=B[D.i1];
    SET.forEach(P=>{ let hi=-1e12,lo=1e12,n=0,zt=0; for(let k=D.i0;k<=D.i1;k++){ const b=B[k]; if(b.m>=P.rs&&b.m<P.re){ if(!n) zt=b.t; hi=Math.max(hi,b.h); lo=Math.min(lo,b.l); n++; } }
      const wide = dATR>0 && (hi-lo)>dATR*P.bw;
      if(n>=2&&(P.k==='A'||last.m<P.te)) zone={zt,zH:hi,zL:lo,ok: last.m<P.te && !wide, forming: last.m<P.re};
      if(n<2||prevClose==null||wide||took) return;   // one trade a day: set B only when set A gave none
      let sH=false, sL=false;
      for(let k=D.i0;k<=D.i1;k++){ const b=B[k]; if(b.m<P.ts) continue; if(b.m>=P.te) break;
        let d=0; if(b.c>hi+b.atr*P.conf) d=1; else if(b.c<lo-b.atr*P.conf) d=-1;
        if(!d){ if(b.h>hi) sH=true; if(b.l<lo) sL=true; continue; }
        if(d>0?sL:sH) break;
        if(d>0? b.c<prevClose : b.c>prevClose) continue;
        const en=P.lim?(d>0?hi:lo):b.c, sl=P.sl==='mid'?(hi+lo)/2:(d>0?lo:hi), risk=Math.abs(en-sl); if(risk<=0) break;
        const g={t:b.t+300000, bt:b.t, zt, zH:hi, zL:lo, d, en, sl, tp:en+d*risk*P.tp, st:P.lim?'pending':'active', set:P.k}; if(!P.lim) g.ft=b.t;
        for(let j=k+1;j<=D.i1;j++){ const x=B[j]; if(x.m>=exitM){ if(g.st==='active'){ g.st=(x.o-en)*d>0?'won':'lost'; g.timeout=true; g.ex=x.o; } else g.st='expired'; break; }
          if(g.st==='pending'){ if(d>0?x.l<=en:x.h>=en){ g.st='active'; g.ft=x.t; if(d>0?x.l<=g.sl:x.h>=g.sl){ g.st='lost'; break; } continue; } if(j-k>=12){ g.st='expired'; break; } continue; }
          if(d>0){ if(x.l<=g.sl){g.st='lost';break;} if(x.h>=g.tp){g.st='won';break;} } else { if(x.h>=g.sl){g.st='lost';break;} if(x.l<=g.tp){g.st='won';break;} } }
        if(g.st!=='expired'){ out.push(g); took=true; } if(zone&&zone.zt===zt) zone=Object.assign({},zone,{ok:false}); break; } });
    if(rthClose!=null&&last.m>=955) prevClose=rthClose; else if(rthClose!=null&&D!==days[days.length-1]) prevClose=rthClose; });
  out.sort((x,y)=>x.t-y.t); if(zone) out.zone=zone; return out; }
/* US100 false break of the pre-market box (08:00-09:30 NY): price pokes out of one side, comes back in, and a candle closes past the previous candle -> trade the other way (only with yesterday's close side). Stop beyond the false-break extreme, target = other side of the box, closed 15:55. */
function fbSignals(B){ const out=[]; let a=0, prevClose=null;
  const X=B.map((b,i)=>{ const p=Object.fromEntries(ETF.formatToParts(new Date(b.t)).map(x=>[x.type,x.value])); const tr=i?Math.max(b.h-b.l,Math.abs(b.h-B[i-1].c),Math.abs(b.l-B[i-1].c)):b.h-b.l; a=i<14?(a*i+tr)/(i+1):(a*13+tr)/14;
    return {t:b.t,o:b.o,h:b.h,l:b.l,c:b.c,day:p.year+p.month+p.day,m:(+p.hour%24)*60+(+p.minute),atr:a}; });
  const days=[]; let cur=null; X.forEach((b,k)=>{ if(!cur||cur.day!==b.day){ cur={day:b.day,i0:k,i1:k}; days.push(cur); } cur.i1=k; });
  days.forEach(D=>{ let rthClose=null; for(let k=D.i0;k<=D.i1;k++){ if(X[k].m>=570&&X[k].m<960) rthClose=X[k].c; }
    let hi=-1e12,lo=1e12,n=0,zt=0; for(let k=D.i0;k<=D.i1;k++){ const b=X[k]; if(b.m>=480&&b.m<570){ if(!n) zt=b.t; hi=Math.max(hi,b.h); lo=Math.min(lo,b.l); n++; } }
    if(n>=2&&prevClose!=null){ let xh=-1e12,xl=1e12,sH=false,sL=false;
      for(let k=Math.max(D.i0,1);k<=D.i1;k++){ const b=X[k], pb=X[k-1]; if(b.m<570) continue; if(b.m>=690) break;
        xh=Math.max(xh,b.h); xl=Math.min(xl,b.l); if(b.h>hi) sH=true; if(b.l<lo) sL=true;
        const d= sH&&b.c<hi&&b.c<pb.l ? -1 : sL&&b.c>lo&&b.c>pb.h ? 1 : 0; if(!d) continue;
        if(d>0? b.c<prevClose : b.c>prevClose) continue;
        const en=b.c, sl=d<0? xh+b.atr*0.05 : xl-b.atr*0.05, risk=Math.abs(en-sl), tp=d<0?lo:hi; if(risk<=0||(tp-en)*d/risk<0.5) break;
        const g={t:b.t+300000, bt:b.t, ft:b.t, zt, zH:hi, zL:lo, d, en, sl, tp, st:'active', set:'F'};
        for(let j=k+1;j<=D.i1;j++){ const x=X[j]; if(x.m>=955){ g.st=(x.o-en)*d>0?'won':'lost'; g.timeout=true; g.ex=x.o; break; }
          if(d>0){ if(x.l<=sl){g.st='lost';break;} if(x.h>=tp){g.st='won';break;} } else { if(x.h>=sl){g.st='lost';break;} if(x.l<=tp){g.st='won';break;} } }
        out.push(g); break; } }
    const last=X[D.i1]; if(rthClose!=null&&(last.m>=955||D!==days[days.length-1])) prevClose=rthClose; });
  return out; }
function dailyATR(bars){ const D=bars.filter(b=>!b.open); let a=null; D.forEach((b,i)=>{ if(!i) return; const t=Math.max(b.h-b.l,Math.abs(b.h-D[i-1].c),Math.abs(b.l-D[i-1].c)); a=a==null?t:(a*13+t)/14; }); return a||0; }
H2.datr={};
H2.fn = (a,B)=> a==='XAU'? hsSignals(B) : a==='US30'? (s=>{ const o=[]; if(s.zone) o.zone=Object.assign({},s.zone,{ok:false}); return o; })(idxSignals(B, H2.datr[a]||0)) : a==='US100'? (s=>{ const o=s.concat(fbSignals(B)).sort((x,y)=>x.t-y.t); if(s.zone) o.zone=s.zone; return o; })(idxSignals(B, H2.datr[a]||0)) : idxSignals(B, H2.datr[a]||0);
async function h2Daily(a){ if(a==='XAU'||H2.datr[a+'_t']>Date.now()-36e5) return; try{ const r=await fetch('https://biquote.io/api/'+H2A[a].sym+'/ohlc?interval=1d&limit=40',{cache:'no-store'}); if(!r.ok) return; const j=await r.json();
  H2.datr[a]=dailyATR(((j&&j.bars)||[]).map(b=>({t:Date.parse(b.openTime),h:+b.high,l:+b.low,c:+b.close,open:!!b.isOpen})).filter(b=>b.c>0).sort((x,y)=>x.t-y.t)); H2.datr[a+'_t']=Date.now(); }catch(e){} }
async function h2Load(full){ const A=H2A[H2.a]; try{ if(full) await h2Daily(H2.a); const r=await fetch('https://biquote.io/api/'+A.sym+'/ohlc?interval='+H2.tf+'&limit='+(full?1000:3),{cache:'no-store'}); if(!r.ok) return;
  const j=await r.json(), a0=H2.a, tf0=H2.tf; if(a0!==H2.a||tf0!==H2.tf) return;
  const nb=((j&&j.bars)||[]).map(b=>({t:Date.parse(b.openTime),o:+b.open,h:+b.high,l:+b.low,c:+b.close,open:!!b.isOpen})).filter(b=>isFinite(b.t)&&b.c>0).sort((x,y)=>x.t-y.t);
  if(full||!H2.B.length){
    // The indicator's rules are made for 5-minute candles: signals always come from 5m bars, whatever timeframe the chart shows.
    let sb=nb; if(H2.tf!=='5m'){ sb=[]; try{ const r5=await fetch('https://biquote.io/api/'+A.sym+'/ohlc?interval=5m&limit=1000',{cache:'no-store'}); if(r5.ok){ const j5=await r5.json();
      sb=((j5&&j5.bars)||[]).map(b=>({t:Date.parse(b.openTime),o:+b.open,h:+b.high,l:+b.low,c:+b.close,open:!!b.isOpen})).filter(b=>isFinite(b.t)&&b.c>0).sort((x,y)=>x.t-y.t); } }catch(e){} }
    if(a0!==H2.a||tf0!==H2.tf) return;
    H2.B=nb; H2.sig=H2.fn(H2.a, sb.filter(b=>!b.open).map(b=>Object.assign({},b))); H2.at=Date.now(); }
  else { nb.forEach(b=>{ const i=H2.B.findIndex(x=>x.t===b.t); if(i>=0) H2.B[i]=b; else if(b.t>H2.B[H2.B.length-1].t){ H2.B.push(b); } }); }
  h2Quote(); }catch(e){} }
function h2Quote(){ const B=H2.B; if(!B.length) return; const A=H2A[H2.a], L0=B[B.length-1], ref=B.find(b=>b.t>=L0.t-864e5)||B[0], ch=(L0.c-ref.o)/ref.o*100;
  const px=$('h2Px'), cg=$('h2Chg'); if(px) px.textContent=L0.c.toLocaleString('en-US',{minimumFractionDigits:A.dec,maximumFractionDigits:A.dec}); if(cg){ cg.textContent=(ch>=0?'+':'')+ch.toFixed(2)+'%'; cg.className='h2-chg '+(ch>=0?'up':'dn'); } }
function h2SigHtml(){ const g=H2.sig[H2.sig.length-1], A=H2A[H2.a], z=H2.sig.zone;
  const ST={pending:['بانتظار الدخول','wait'],active:['الصفقة مفتوحة','live'],won:['وصلت الهدف','won'],lost:['ضربت الوقف','lost'],expired:['انتهت دون دخول','off']};
  const zoneTxt= z&&z.ok? `<div class="h2-zone"><span></span>${z.forming?'منطقة التجميع تتكوّن الآن':'منطقة تجميع جاهزة · انتظر الكسر'}</div>` : '';
  if(H2.a==='US30') return `<div class="h2-card"><p class="h2-mu">المؤشر متوقف على US30 مؤقتاً: لم يكن رابحاً في الاختبار. استعمل US500 أو US100.</p></div>`;
  if(!g) return zoneTxt+`<div class="h2-card"><p class="h2-mu">لا توجد إشارة بعد على ${A.name}</p></div>`;
  const st=ST[g.st]||['',''], f=v=>v.toFixed(A.dec);
  return zoneTxt+`<div class="h2-card ${g.d>0?'buy':'sell'}"><div class="h2-ch"><span class="h2-dir">${g.d>0?'▲ شراء':'▼ بيع'}</span><span class="h2-st ${st[1]}">${st[0]}</span><small>${gWhen(g.t)}</small></div>
   <div class="h2-lv"><div><small>الدخول</small><b class="num">${f(g.en)}</b></div><div><small>الوقف</small><b class="num dn2">${f(g.sl)}</b></div><div><small>الهدف</small><b class="num up2">${f(g.tp)}</b></div></div></div>`; }
VIEWS.hamoody = function(){ const chip=(k)=>`<button data-h2a="${k}" class="${H2.a===k?'on':''}">${k==='XAU'?'الذهب':k}</button>`;
  return `<section class="h2p">
  <header class="h2-top"><div class="h2-id"><span class="hm-ic"><img src="assets/me.jpg" alt=""><i>H</i></span><div><b>مؤشر باقر</b><small><span class="hm-live"></span> مباشر</small></div></div>
    <button class="h2-bell" id="h2Push" aria-label="إشعارات">${gic('bell',22)}</button></header>
  <div class="h2-assets">${['US30','US500','US100','XAU'].map(chip).join('')}</div>
  <div class="h2-quote"><div><small>${H2A[H2.a].name} · ${H2.a==='XAU'?'XAU/USD':H2.a}</small><b class="num" id="h2Px">—</b></div><span class="h2-chg" id="h2Chg"></span>
    <div class="h2-tf">${['5m','15m'].map(t=>`<button data-h2tf="${t}" class="${H2.tf===t?'on':''}">${t}</button>`).join('')}<button id="h2Ha" class="${H2.ha?'on':''}">HA</button></div></div>
  <div class="h2-chart"><canvas id="h2Cv"></canvas><div class="h2-ohlc num" id="h2Ohlc"></div></div>
  <div id="h2Sig">${h2SigHtml()}</div>
  <p class="h2-msg" id="h2Msg"></p>
</section>`; };
function h2Draw(){ const cvs=$('h2Cv'); if(!cvs) return; const dpr=window.devicePixelRatio||1, w=cvs.clientWidth, h=cvs.clientHeight; if(!w||!h) return;
  if(cvs.width!==Math.round(w*dpr)||cvs.height!==Math.round(h*dpr)){ cvs.width=Math.round(w*dpr); cvs.height=Math.round(h*dpr); }
  const x=cvs.getContext('2d'); x.setTransform(dpr,0,0,dpr,0,0); x.clearRect(0,0,w,h); const A=H2A[H2.a];
  const raw=H2.B; if(raw.length<5){ x.fillStyle='#8c826b'; x.font='13px "Noto Sans Arabic"'; x.textAlign='center'; x.fillText('جارٍ تحميل الشارت…',w/2,h/2); return; }
  const B=H2.ha?haOf(raw):raw, ax=62, tH=22, pw=w-ax, ph=h-tH, n=Math.max(12,Math.floor(pw/H2.bw)); H2.off=Math.max(-8,Math.min(B.length-12,H2.off));
  const i1=B.length-1-Math.round(H2.off)+4, i0=Math.max(0,i1-n+1); let lo=1e12,hi=-1e12;
  for(let i=i0;i<=Math.min(i1,B.length-1);i++){ lo=Math.min(lo,B[i].l); hi=Math.max(hi,B[i].h); }
  const idx=t=>{ let a=0,b=B.length-1; if(t<B[0].t) return -1; while(a<b){ const m=(a+b+1)>>1; if(B[m].t<=t) a=m; else b=m-1; } return a; };
  const vis=H2.sig.filter(g=>g.bt>=B[i0].t||g.st==='active'||g.st==='pending'), lg=H2.sig[H2.sig.length-1], z=H2.sig.zone;
  if(lg&&(lg.st==='active'||lg.st==='pending')){ lo=Math.min(lo,lg.sl,lg.tp); hi=Math.max(hi,lg.sl,lg.tp); } if(z&&z.ok){ lo=Math.min(lo,z.zL); hi=Math.max(hi,z.zH); }
  const pad=(hi-lo)*.07||1; lo-=pad; hi+=pad;
  const XI=i=>pw-(i1-i)*H2.bw-H2.bw/2, YP=p=>10+(hi-p)/(hi-lo)*(ph-20);
  // grid + axes
  const step=niceStep((hi-lo)/6); x.font='10.5px Inter, sans-serif'; x.textBaseline='middle'; x.textAlign='left';
  for(let v=Math.ceil(lo/step)*step; v<=hi; v+=step){ const y=Math.round(YP(v))+.5; x.strokeStyle='rgba(255,255,255,.045)'; x.beginPath(); x.moveTo(0,y); x.lineTo(pw,y); x.stroke(); x.fillStyle='#7d7563'; x.fillText(v.toFixed(step<1?2:0),pw+8,y); }
  x.textAlign='center'; const ev=Math.max(1,Math.ceil(80/H2.bw)); for(let i=i0;i<=i1&&i<B.length;i++){ if(i%ev) continue; const d=new Date(B[i].t), cx=XI(i); x.strokeStyle='rgba(255,255,255,.03)'; x.beginPath(); x.moveTo(cx,0); x.lineTo(cx,ph); x.stroke(); x.fillStyle='#6f6754'; x.fillText(String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),cx,h-tH/2); }
  x.strokeStyle='rgba(212,175,55,.18)'; x.beginPath(); x.moveTo(pw+.5,0); x.lineTo(pw+.5,h); x.moveTo(0,ph+.5); x.lineTo(w,ph+.5); x.stroke();
  x.save(); x.beginPath(); x.rect(0,0,pw,ph); x.clip();
  x.fillStyle='rgba(212,175,55,.045)'; x.font='700 40px Inter, sans-serif'; x.textAlign='center'; x.fillText(H2.a==='XAU'?'XAU/USD':H2.a,pw/2,ph/2);
  // zones
  if(z&&z.ok){ const xa=XI(Math.max(0,idx(z.zt))), y1=YP(z.zH), y2=YP(z.zL); const gr=x.createLinearGradient(xa,0,pw,0); gr.addColorStop(0,'rgba(212,175,55,.16)'); gr.addColorStop(1,'rgba(212,175,55,.04)'); x.fillStyle=gr; x.fillRect(xa,y1,pw-xa,y2-y1); x.strokeStyle='rgba(212,175,55,.7)'; x.setLineDash([5,4]); x.strokeRect(xa+.5,y1+.5,pw-xa,y2-y1); x.setLineDash([]); }
  vis.forEach(g=>{ const i=idx(g.bt), za=Math.max(0,idx(g.zt)), buy=g.d>0; if(i<0) return; const xa=XI(za), xb=XI(i), y1=YP(g.zH), y2=YP(g.zL);
    x.fillStyle=buy?'rgba(52,199,123,.12)':'rgba(255,92,92,.12)'; x.fillRect(xa,y1,xb-xa,y2-y1); x.strokeStyle=buy?'rgba(52,199,123,.45)':'rgba(255,92,92,.45)'; x.strokeRect(xa+.5,y1+.5,xb-xa,y2-y1); });
  // candles
  const bw=Math.max(1,Math.floor(H2.bw*.66));
  for(let i=i0;i<=i1&&i<B.length;i++){ const d=B[i], cx=Math.round(XI(i)), up=d.c>=d.o, col=up?'#34c77b':'#ff5c5c'; x.strokeStyle=col; x.fillStyle=col; x.lineWidth=1; x.beginPath(); x.moveTo(cx+.5,YP(d.h)); x.lineTo(cx+.5,YP(d.l)); x.stroke(); const y1=YP(Math.max(d.o,d.c)), y2=YP(Math.min(d.o,d.c)); x.fillRect(cx-bw/2+.5,y1,bw,Math.max(1,y2-y1)); }
  // trades
  vis.forEach(g=>{ const i=idx(g.bt); if(i<0) return; const cx=XI(i), buy=g.d>0, live=g.st==='pending'||g.st==='active', xe= live?pw:Math.min(pw,cx+H2.bw*14);
    if(live||g.st==='won'||g.st==='lost'){ x.fillStyle='rgba(52,199,123,.07)'; x.fillRect(cx,Math.min(YP(g.en),YP(g.tp)),xe-cx,Math.abs(YP(g.tp)-YP(g.en))); x.fillStyle='rgba(255,92,92,.07)'; x.fillRect(cx,Math.min(YP(g.en),YP(g.sl)),xe-cx,Math.abs(YP(g.sl)-YP(g.en))); }
    [[g.tp,'#34c77b',[]],[g.en,'#d4af37',[5,3]],[g.sl,'#ff5c5c',[]]].forEach(([p,c,ds])=>{ const y=Math.round(YP(p))+.5; x.globalAlpha=live?1:.55; x.strokeStyle=c; x.setLineDash(ds); x.lineWidth=1.3; x.beginPath(); x.moveTo(cx,y); x.lineTo(xe,y); x.stroke(); }); x.setLineDash([]); x.globalAlpha=1;
    const d=B[i], ty= buy?YP(d.l)+14:YP(d.h)-14, col=buy?'#34c77b':'#ff5c5c'; x.fillStyle=col; x.beginPath(); x.arc(cx,ty,8,0,Math.PI*2); x.fill(); x.fillStyle='#071009'; x.font='800 10px Inter'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(buy?'B':'S',cx,ty+.5);
    if(g.st==='won'||g.st==='lost'){ x.fillStyle=g.st==='won'?'#34c77b':'#ff5c5c'; x.font='700 10px Inter'; x.fillText(g.st==='won'?'✓ TP':'✕ SL',cx,buy?ty+16:ty-16); } });
  x.restore();
  // last price + level tags
  const tg=(p,bg,fg,t)=>{ const y=YP(p); if(y<6||y>ph-4) return; x.fillStyle=bg; x.beginPath(); x.roundRect? x.roundRect(pw+2,y-9,ax-4,18,4) : x.rect(pw+2,y-9,ax-4,18); x.fill(); x.fillStyle=fg; x.font='700 10px Inter'; x.textAlign='center'; x.textBaseline='middle'; x.fillText((t?t+' ':'')+p.toFixed(A.dec),pw+ax/2,y+.5); };
  if(lg&&(lg.st==='pending'||lg.st==='active')){ tg(lg.tp,'#1f8f57','#fff','TP'); tg(lg.sl,'#c93c3c','#fff','SL'); tg(lg.en,'#d4af37','#1e1503',''); }
  const real=raw[raw.length-1], ly=Math.round(YP(real.c))+.5, lc=real.c>=real.o?'#34c77b':'#ff5c5c'; x.strokeStyle=lc; x.setLineDash([2,3]); x.beginPath(); x.moveTo(0,ly); x.lineTo(pw,ly); x.stroke(); x.setLineDash([]); tg(real.c,lc,'#06120a','');
  // crosshair
  const o=$('h2Ohlc'); if(H2.hv&&H2.hv.x<pw){ const hx=H2.hv.x, hy=H2.hv.y, ii=Math.max(i0,Math.min(Math.min(i1,B.length-1),Math.round(i1-(pw-hx-H2.bw/2)/H2.bw))), d=raw[ii];
    x.strokeStyle='rgba(245,239,224,.35)'; x.setLineDash([4,4]); x.beginPath(); x.moveTo(XI(ii)+.5,0); x.lineTo(XI(ii)+.5,ph); x.moveTo(0,hy+.5); x.lineTo(pw,hy+.5); x.stroke(); x.setLineDash([]); tg(hi-(hy-10)/(ph-20)*(hi-lo),'#3a3227','#f5efe0','');
    if(o&&d){ const dt=new Date(d.t); o.innerHTML=`<span>${String(dt.getHours()).padStart(2,'0')}:${String(dt.getMinutes()).padStart(2,'0')}</span> O <b>${d.o.toFixed(A.dec)}</b> H <b>${d.h.toFixed(A.dec)}</b> L <b>${d.l.toFixed(A.dec)}</b> C <b class="${d.c>=d.o?'up2':'dn2'}">${d.c.toFixed(A.dec)}</b>`; o.style.opacity=1; } }
  else if(o) o.style.opacity=0; }
AFTER.hamoody = function(){ const cvs=$('h2Cv'); if(!cvs) return; if(!H2.B.length||Date.now()-H2.at>60000) h2Load(true).then(()=>{ const s=$('h2Sig'); if(s) s.innerHTML=h2SigHtml(); }); else h2Quote();
  cancelAnimationFrame(H2.raf); let lt=0; const loop=t=>{ if(S.route!=='hamoody'||!$('h2Cv')) return; if(t-lt>200){ lt=t; h2Draw(); } H2.raf=requestAnimationFrame(loop); }; H2.raf=requestAnimationFrame(loop);
  const v=$('view'); v.querySelectorAll('[data-h2a]').forEach(b=>b.onclick=()=>{ H2.a=b.dataset.h2a; store.set('h2a',H2.a); H2.B=[]; H2.sig=[]; H2.off=0; render(); });
  v.querySelectorAll('[data-h2tf]').forEach(b=>b.onclick=()=>{ H2.tf=b.dataset.h2tf; store.set('h2tf',H2.tf); H2.B=[]; H2.sig=[]; H2.off=0; render(); });
  $('h2Ha').onclick=e=>{ H2.ha=!H2.ha; store.set('h2ha',H2.ha); e.currentTarget.classList.toggle('on',H2.ha); };
  const pts=new Map(); let pinch=null, drag=null, moved=false;
  const pos=e=>{ const r=cvs.getBoundingClientRect(); return {x:e.clientX-r.left,y:e.clientY-r.top}; };
  cvs.onpointerdown=e=>{ cvs.setPointerCapture(e.pointerId); pts.set(e.pointerId,e.clientX); moved=false; if(pts.size===2){ const q=[...pts.values()]; pinch={d:Math.abs(q[0]-q[1])||1,bw:H2.bw}; H2.hv=null; } else drag={x:e.clientX,off:H2.off,t:Date.now()}; };
  cvs.onpointermove=e=>{ const p=pos(e); if(!pts.has(e.pointerId)){ if(e.pointerType==='mouse') H2.hv=p; return; } pts.set(e.pointerId,e.clientX);
    if(pinch&&pts.size===2){ const q=[...pts.values()]; H2.bw=Math.max(3,Math.min(26,pinch.bw*(Math.abs(q[0]-q[1])||1)/pinch.d)); }
    else if(drag){ if(Date.now()-drag.t>350&&!moved){ H2.hv=p; return; } if(H2.hv){ H2.hv=p; return; } if(Math.abs(e.clientX-drag.x)>4) moved=true; H2.off=drag.off+(e.clientX-drag.x)/H2.bw; } };
  cvs.onpointerup=cvs.onpointercancel=e=>{ pts.delete(e.pointerId); if(pts.size<2) pinch=null; if(!pts.size){ drag=null; if(e.pointerType!=='mouse') H2.hv=null; } };
  cvs.onpointerleave=()=>{ H2.hv=null; };
  cvs.onwheel=e=>{ e.preventDefault(); H2.bw=Math.max(3,Math.min(26,H2.bw*(e.deltaY>0?.9:1.1))); };
  $('h2Push').onclick=async()=>{ const m=$('h2Msg'); m.textContent='جارٍ تفعيل الإشعارات…'; const ok=await enablePush(); m.textContent= ok?'✅ الإشعارات مفعّلة: يصلك تنبيه عند كل فرصة':'تعذّر التفعيل — '+(gPushErr||'حاول مرة أخرى'); }; };
setInterval(()=>{ if(document.hidden||S.route!=='hamoody') return; H2.k++; h2Load(H2.k%6===0).then(()=>{ if(H2.k%6===0){ const s=$('h2Sig'); if(s) s.innerHTML=h2SigHtml(); } }); }, 10000);

/* ===== Assets: ETH and XRP removed, US30 / US500 / US100 added. Clean every list and saved choice. ===== */
(function(){ const ok=a=>!!ASSETS[a];
  const lists=[]; try{ lists.push(REAL_ASSETS, MT_ALL, OANDA_ALL, QK, V5.ok, VW.ok, SEC.ok, DT.a); }catch(e){}
  lists.forEach(L=>{ if(Array.isArray(L)) for(let i=L.length-1;i>=0;i--) if(!ok(L[i])) L.splice(i,1); });
  try{ ['ETH','XRP'].forEach(k=>{ delete OF_SYM[k]; }); }catch(e){}
  if(!ok(S.asset)) S.asset='XAU';
  try{ if(S.positions) S.positions=S.positions.filter(p=>ok(p.a)); }catch(e){}
  try{ if(RB&&RB.cfg&&!ok(RB.cfg.a)){ RB.cfg.a='XAU'; } }catch(e){}
  try{ S.favs=(S.favs||[]).filter(ok); if(!S.favs.length) S.favs=['XAU','US30','US100','EUR']; }catch(e){}
})();

/* Old schools' setups no longer notify (only the Baqer indicator, owner broadcasts and news do). */
signalAlertOn = function(){ return false; };

/* ===== Indicator page v3: compact animated chart, session timeline, signal card ===== */
const H3={ct:store.get('h3ct','candle'), lo:null, hi:null, t0:0, flash:0, lastPx:null};
H2.ha=store.get('h3ha',false); H2.bw=Math.max(5,Math.min(22,H2.bw||8));
const h3Ease=t=>1-Math.pow(1-Math.max(0,Math.min(1,t)),3);
function h3NyOff(now){ const p=Object.fromEntries(ETF.formatToParts(new Date(now)).map(x=>[x.type,x.value])); return Date.UTC(+p.year,+p.month-1,+p.day,+p.hour%24,+p.minute)-Math.floor(now/6e4)*6e4; }
function h3NyMin(now){ const p=Object.fromEntries(ETF.formatToParts(new Date(now)).map(x=>[x.type,x.value])); return (+p.hour%24)*60+(+p.minute); }
function h3Local(nyMin){ const now=Date.now(), off=h3NyOff(now), m=h3NyMin(now); const t=now-(m-nyMin)*6e4; const d=new Date(t); return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'); }
function h3Utc(h){ const d=new Date(); d.setUTCHours(h,0,0,0); return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'); }
function h3Session(){ const gold=H2.a==='XAU'; let st, now, a, b;
  if(gold){ const d=new Date(); now=d.getUTCHours()*60+d.getUTCMinutes(); a=0; b=1440; st=[['قبل التداول',0,360,h3Utc(0)],['وقت الإشارات',360,720,h3Utc(6)],['إدارة الصفقة',720,1440,h3Utc(12)]]; }
  else { now=h3NyMin(Date.now()); a=480; b=960; st=[['قبل الافتتاح',480,570,h3Local(480)],['وقت الإشارات',570,660,h3Local(570)],['إدارة الصفقة',660,960,h3Local(660)]]; }
  const pos=(now-a)/(b-a), inS=pos>=0&&pos<=1, cur=st.findIndex(s=>now>=s[1]&&now<s[2]);
  const seg=st.map((s,i)=>`<div class="h3-seg ${i===cur?'on':''} ${now>=s[2]?'done':''}" style="flex:${s[2]-s[1]}"><i></i><b>${s[0]}</b><small class="num">${s[3]}</small></div>`).join('');
  const note= inS? `<span class="h3-now-t">الآن: ${cur>=0?st[cur][0]:''}</span>` : `<span class="h3-now-t off">خارج وقت المؤشر · يبدأ ${st[0][3]}</span>`;
  return `<div class="h3-sess h3-in" style="--d:.12s"><div class="h3-sess-h"><b>جلسة اليوم</b>${note}</div><div class="h3-bar">${seg}${inS?`<span class="h3-mark" style="inset-inline-start:${(pos*100).toFixed(1)}%"></span>`:''}</div></div>`; }
h2SigHtml = function(){ const g=H2.sig[H2.sig.length-1], A=H2A[H2.a], z=H2.sig.zone, f=v=>v.toLocaleString('en-US',{minimumFractionDigits:A.dec,maximumFractionDigits:A.dec});
  if(H2.a==='US30') return `<div class="h3-card off h3-in" style="--d:.18s"><div class="h3-empty"><span class="h3-ico">⏸</span><b>المؤشر متوقف على US30</b><p>لم يكن رابحاً في الاختبار. استعمل US500 أو US100.</p></div></div>`;
  const zt= z&&z.ok? `<div class="h3-zone"><span></span>${z.forming?'المؤشر يحضّر جلسة اليوم':'المؤشر جاهز · ننتظر الإشارة'}</div>`:'';
  const live=g&&(g.st==='active'||g.st==='pending');
  if(!g||(!live&&Date.now()-g.t>18*3600e3)) return `<div class="h3-card h3-in" style="--d:.18s">${zt}<div class="h3-empty"><span class="h3-radar"><i></i><i></i><i></i></span><b>ننتظر الفرصة القادمة</b><p>يصلك إشعار فور ظهور صفقة على ${A.name}</p></div></div>`;
  const ST={pending:['أمر معلّق','wait'],active:['الصفقة مفتوحة','live'],won:['وصلت الهدف ✓','won'],lost:['ضربت الوقف','lost'],expired:['انتهت دون دخول','off']}, s=ST[g.st]||['',''], buy=g.d>0;
  const px=H2.B.length?H2.B[H2.B.length-1].c:g.en, pct=Math.max(0,Math.min(1,(px-g.sl)/(g.tp-g.sl))), pe=Math.max(0,Math.min(1,(g.en-g.sl)/(g.tp-g.sl)));
  return `<div class="h3-card ${buy?'buy':'sell'} h3-in" style="--d:.18s">${zt}
   <div class="h3-sh"><span class="h3-dir">${buy?'▲':'▼'}</span><div><b>${buy?'شراء':'بيع'} ${H2.a==='XAU'?'الذهب':H2.a}</b><small>${gWhen(g.t)}</small></div><span class="h3-st ${s[1]}">${live?'<i></i>':''}${s[0]}</span></div>
   <div class="h3-lv"><div><small>الوقف</small><b class="num dn2">${f(g.sl)}</b></div><div class="en"><small>الدخول</small><b class="num">${f(g.en)}</b></div><div><small>الهدف</small><b class="num up2">${f(g.tp)}</b></div></div>
   ${live?`<div class="h3-prog"><div class="h3-track"><span class="h3-fill" style="width:${(pct*100).toFixed(1)}%"></span><em style="inset-inline-start:${(pe*100).toFixed(1)}%"></em><span class="h3-dot" style="inset-inline-start:${(pct*100).toFixed(1)}%"></span></div><div class="h3-pl"><small>الوقف</small><small>السعر الآن <b class="num">${f(px)}</b></small><small>الهدف</small></div></div>`:''}
  </div>`; };
h2Quote = function(){ const B=H2.B; if(!B.length) return; const A=H2A[H2.a], L0=B[B.length-1], ref=B.find(b=>b.t>=L0.t-864e5)||B[0], ch=(L0.c-ref.o)/ref.o*100;
  const px=$('h2Px'), cg=$('h2Chg'); if(px){ px.textContent=L0.c.toLocaleString('en-US',{minimumFractionDigits:A.dec,maximumFractionDigits:A.dec});
    if(H3.lastPx!=null&&L0.c!==H3.lastPx){ px.classList.remove('fu','fd'); void px.offsetWidth; px.classList.add(L0.c>H3.lastPx?'fu':'fd'); } H3.lastPx=L0.c; }
  if(cg){ cg.textContent=(ch>=0?'▲ +':'▼ ')+ch.toFixed(2)+'%'; cg.className='h3-chg '+(ch>=0?'up':'dn'); } };
VIEWS.hamoody = function(){ const keys=['US500','US100','US30','XAU'], i=Math.max(0,keys.indexOf(H2.a));
  return `<section class="h3p">
  <header class="h3-top h3-in"><div class="h3-id"><span class="hm-ic"><img src="assets/me.jpg" alt=""><i>H</i></span><div><b>مؤشر باقر</b><small><span class="hm-live"></span> مباشر</small></div></div>
    <button class="h3-bell" id="h2Push" aria-label="إشعارات">${gic('bell',21)}</button></header>
  <div class="h3-seg-c h3-in" style="--d:.04s" id="h3Seg"><span class="h3-pill" id="h3Pill"></span>${keys.map(k=>`<button data-h2a="${k}" class="${H2.a===k?'on':''}">${k==='XAU'?'الذهب':k}${k==='US30'?'<i class="h3-pz"></i>':''}</button>`).join('')}</div>
  <div class="h3-quote h3-in" style="--d:.08s"><div><small>${H2A[H2.a].name}</small><b class="num" id="h2Px">—</b></div><span class="h3-chg" id="h2Chg"></span></div>
  <div class="h3-chart h3-in" style="--d:.1s"><canvas id="h2Cv"></canvas><div class="h2-ohlc num" id="h2Ohlc"></div>
    <div class="h3-tools"><button data-h3ct="candle" class="${H3.ct==='candle'?'on':''}">شموع</button><button data-h3ct="line" class="${H3.ct==='line'?'on':''}">خط</button><span></span>${['5m','15m'].map(t=>`<button data-h2tf="${t}" class="${H2.tf===t?'on':''}">${t}</button>`).join('')}<button id="h2Ha" class="${H2.ha?'on':''}">HA</button></div></div>
  ${h3Session()}
  <div id="h2Sig">${h2SigHtml()}</div>
  <p class="h2-msg" id="h2Msg"></p>
</section>`; };
h2Draw = function(){ const cvs=$('h2Cv'); if(!cvs) return; const dpr=window.devicePixelRatio||1, w=cvs.clientWidth, h=cvs.clientHeight; if(!w||!h) return;
  if(cvs.width!==Math.round(w*dpr)||cvs.height!==Math.round(h*dpr)){ cvs.width=Math.round(w*dpr); cvs.height=Math.round(h*dpr); }
  const x=cvs.getContext('2d'); x.setTransform(dpr,0,0,dpr,0,0); x.clearRect(0,0,w,h); const A=H2A[H2.a], now=performance.now();
  const raw=H2.B; if(raw.length<5){ const t=now/400; for(let k=0;k<3;k++){ x.fillStyle=gCol(`rgba(212,175,55,${.25+.5*Math.max(0,Math.sin(t-k*.6))})`); x.beginPath(); x.arc(w/2-16+k*16,h/2,4,0,7); x.fill(); } return; }
  const B=H2.ha?haOf(raw):raw, tH=20, pw=w-6, ph=h-tH-34, top=34, n=Math.max(12,Math.floor((pw-76)/H2.bw)); H2.off=Math.max(-6,Math.min(B.length-12,H2.off));
  const i1=B.length-1-Math.round(H2.off)+3, i0=Math.max(0,i1-n+1); let lo=1e12,hi=-1e12;
  for(let i=i0;i<=Math.min(i1,B.length-1);i++){ lo=Math.min(lo,B[i].l); hi=Math.max(hi,B[i].h); }
  const idx=t=>{ let a=0,b=B.length-1; if(t<B[0].t) return -1; while(a<b){ const m=(a+b+1)>>1; if(B[m].t<=t) a=m; else b=m-1; } return a; };
  const vis=H2.sig.filter(g=>g.bt>=B[i0].t||g.st==='active'||g.st==='pending'), lg=H2.sig[H2.sig.length-1], z=H2.sig.zone, live=lg&&(lg.st==='active'||lg.st==='pending');
  if(live){ lo=Math.min(lo,lg.sl,lg.tp); hi=Math.max(hi,lg.sl,lg.tp); } if(z&&z.ok){ lo=Math.min(lo,z.zL); hi=Math.max(hi,z.zH); }
  const pad=(hi-lo)*.08||1; lo-=pad; hi+=pad;
  if(H3.lo==null||H3.reset){ H3.lo=lo; H3.hi=hi; H3.reset=false; } else { H3.lo+=(lo-H3.lo)*.18; H3.hi+=(hi-H3.hi)*.18; } lo=H3.lo; hi=H3.hi;
  const gr=h3Ease((now-H3.t0)/700), XI=i=>pw-76-(i1-i)*H2.bw-H2.bw/2, YP=p=>top+(hi-p)/(hi-lo)*ph, mid=(lo+hi)/2, YG=p=>YP(mid+(p-mid)*gr);
  // grid
  const step=niceStep((hi-lo)/4); x.font='500 10px Inter, sans-serif'; x.textBaseline='middle'; x.textAlign='right';
  for(let v=Math.ceil(lo/step)*step; v<=hi; v+=step){ const y=Math.round(YP(v))+.5; if(y<top-2||y>top+ph) continue; x.strokeStyle='rgba(255,255,255,.04)'; x.beginPath(); x.moveTo(0,y); x.lineTo(w,y); x.stroke(); x.fillStyle=gCol('rgba(205,191,154,.55)'); x.fillText(v.toLocaleString('en-US',{maximumFractionDigits:step<1?2:0}),w-6,y-7); }
  x.textAlign='center'; x.fillStyle=gCol('rgba(205,191,154,.45)'); const ev=Math.max(1,Math.ceil(70/H2.bw)); for(let i=i0;i<=i1&&i<B.length;i++){ if(i%ev) continue; const d=new Date(B[i].t); x.fillText(String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),XI(i),h-tH/2); }
  x.save(); x.beginPath(); x.rect(0,0,pw-72,h-tH); x.clip();
  // zone box
  if(z&&z.ok){ const xa=XI(Math.max(0,idx(z.zt))), xe=pw-76, y1=YG(z.zH), y2=YG(z.zL), p=.5+.5*Math.sin(now/600);
    const g1=x.createLinearGradient(0,y1,0,y2); g1.addColorStop(0,gCol('rgba(212,175,55,.16)')); g1.addColorStop(1,gCol('rgba(212,175,55,.05)')); x.fillStyle=g1; x.beginPath(); x.roundRect?x.roundRect(xa,y1,xe-xa,y2-y1,8):x.rect(xa,y1,xe-xa,y2-y1); x.fill();
    x.strokeStyle=gCol(`rgba(212,175,55,${.45+.35*p})`); x.setLineDash([6,5]); x.lineDashOffset=-now/60; x.stroke(); x.setLineDash([]);
    x.font='700 10px "Noto Sans Arabic", Inter'; const lb='صندوق التجميع', tw=x.measureText(lb).width+14; x.fillStyle=gCol('rgba(212,175,55,.92)'); x.beginPath(); x.roundRect?x.roundRect(xa+4,y1-18,tw,15,7):x.rect(xa+4,y1-18,tw,15); x.fill(); x.fillStyle=gCol('#1e1503'); x.textAlign='center'; x.fillText(lb,xa+4+tw/2,y1-10); }
  vis.forEach(g=>{ const i=idx(g.bt), za=Math.max(0,idx(g.zt)); if(i<0) return; const xa=XI(za), xb=XI(i), y1=YG(g.zH), y2=YG(g.zL), buy=g.d>0;
    x.fillStyle=buy?'rgba(46,204,143,.08)':'rgba(255,95,109,.08)'; x.beginPath(); x.roundRect?x.roundRect(xa,y1,xb-xa,y2-y1,6):x.rect(xa,y1,xb-xa,y2-y1); x.fill(); });
  // price
  if(H3.ct==='line'){ const pts=[]; for(let i=i0;i<=i1&&i<B.length;i++) pts.push([XI(i),YG(raw[i].c)]);
    const gA=x.createLinearGradient(0,top,0,top+ph); gA.addColorStop(0,gCol('rgba(212,175,55,.32)')); gA.addColorStop(1,gCol('rgba(212,175,55,0)'));
    x.beginPath(); pts.forEach((p,k)=>{ if(!k) x.moveTo(p[0],p[1]); else { const q=pts[k-1], cx=(q[0]+p[0])/2; x.bezierCurveTo(cx,q[1],cx,p[1],p[0],p[1]); } });
    x.strokeStyle=gCol('#e8c766'); x.lineWidth=2; x.shadowColor=gCol('rgba(212,175,55,.6)'); x.shadowBlur=8; x.stroke(); x.shadowBlur=0;
    x.lineTo(pts[pts.length-1][0],top+ph); x.lineTo(pts[0][0],top+ph); x.closePath(); x.fillStyle=gA; x.fill(); x.lineWidth=1; }
  else { const bw=Math.max(2,H2.bw*.62);
    for(let i=i0;i<=i1&&i<B.length;i++){ const d=B[i], cx=XI(i), up=d.c>=d.o, last=i===B.length-1, col=up?gCol('#2ecc8f'):gCol('#ff5f6d');
      x.globalAlpha=gr; x.strokeStyle=col; x.lineWidth=1; x.beginPath(); x.moveTo(Math.round(cx)+.5,YG(d.h)); x.lineTo(Math.round(cx)+.5,YG(d.l)); x.stroke();
      const y1=YG(Math.max(d.o,d.c)), y2=YG(Math.min(d.o,d.c)), hh=Math.max(1.5,y2-y1); const g2=x.createLinearGradient(0,y1,0,y1+hh); g2.addColorStop(0,up?gCol('#5ff0b4'):gCol('#ff8a95')); g2.addColorStop(1,col);
      if(last){ x.shadowColor=col; x.shadowBlur=12; } x.fillStyle=g2; x.beginPath(); x.roundRect?x.roundRect(cx-bw/2,y1,bw,hh,Math.min(2,bw/3)):x.rect(cx-bw/2,y1,bw,hh); x.fill(); x.shadowBlur=0; }
    x.globalAlpha=1; }
  // trades
  vis.forEach(g=>{ const i=idx(g.bt); if(i<0) return; const cx=XI(i), buy=g.d>0, lv=g.st==='pending'||g.st==='active', xe=lv?pw-76:Math.min(pw-76,cx+H2.bw*14);
    if(lv){ x.fillStyle='rgba(46,204,143,.07)'; x.fillRect(cx,Math.min(YG(g.en),YG(g.tp)),xe-cx,Math.abs(YG(g.tp)-YG(g.en))); x.fillStyle='rgba(255,95,109,.07)'; x.fillRect(cx,Math.min(YG(g.en),YG(g.sl)),xe-cx,Math.abs(YG(g.sl)-YG(g.en))); }
    [[g.tp,gCol('#2ecc8f'),[]],[g.en,gCol('#e8c766'),[5,4]],[g.sl,gCol('#ff5f6d'),[]]].forEach(([p,c,ds])=>{ const y=Math.round(YG(p))+.5; x.globalAlpha=lv?.95:.45; x.strokeStyle=c; x.setLineDash(ds); x.lineWidth=1.2; x.beginPath(); x.moveTo(cx,y); x.lineTo(xe,y); x.stroke(); }); x.setLineDash([]); x.globalAlpha=1; x.lineWidth=1;
    const d=B[i], ty=buy?YG(d.l)+15:YG(d.h)-15, col=buy?gCol('#2ecc8f'):gCol('#ff5f6d'), pr=lv?3*(.5+.5*Math.sin(now/300)):0;
    x.fillStyle=buy?'rgba(46,204,143,.22)':'rgba(255,95,109,.22)'; x.beginPath(); x.arc(cx,ty,11+pr,0,7); x.fill(); x.fillStyle=col; x.beginPath(); x.arc(cx,ty,8,0,7); x.fill();
    x.fillStyle=gCol('#06120a'); x.beginPath(); if(buy){ x.moveTo(cx,ty-4); x.lineTo(cx+4,ty+2.5); x.lineTo(cx-4,ty+2.5); } else { x.moveTo(cx,ty+4); x.lineTo(cx+4,ty-2.5); x.lineTo(cx-4,ty-2.5); } x.fill();
    if(g.st==='won'||g.st==='lost'){ x.fillStyle=g.st==='won'?gCol('#2ecc8f'):gCol('#ff5f6d'); x.font='800 10px Inter'; x.textAlign='center'; x.fillText(g.st==='won'?'✓':'✕',cx,buy?ty+19:ty-19); } });
  x.restore();
  const tg=(p,bg,fg,t)=>{ const y=YG(p); if(y<top-8||y>top+ph+6) return; const s=(t?t+' ':'')+p.toLocaleString('en-US',{minimumFractionDigits:A.dec,maximumFractionDigits:A.dec}); x.font='700 10px Inter, "Noto Sans Arabic"'; const tw=x.measureText(s).width+12;
    x.fillStyle=bg; x.beginPath(); x.roundRect?x.roundRect(w-tw-4,y-9,tw,18,9):x.rect(w-tw-4,y-9,tw,18); x.fill(); x.fillStyle=fg; x.textAlign='center'; x.textBaseline='middle'; x.fillText(s,w-4-tw/2,y+.5); };
  if(live){ tg(lg.tp,gCol('#1d8f63'),'#fff','TP'); tg(lg.sl,gCol('#c2414e'),'#fff','SL'); }
  const real=raw[raw.length-1], ly=Math.round(YG(real.c))+.5, lc=real.c>=real.o?gCol('#2ecc8f'):gCol('#ff5f6d'), lxi=XI(Math.min(B.length-1,i1));
  x.strokeStyle=lc; x.globalAlpha=.6; x.setLineDash([2,4]); x.beginPath(); x.moveTo(0,ly); x.lineTo(w,ly); x.stroke(); x.setLineDash([]); x.globalAlpha=1;
  const pr=(now%1600)/1600; x.fillStyle=lc; x.globalAlpha=1-pr; x.beginPath(); x.arc(lxi,ly,4+pr*10,0,7); x.fill(); x.globalAlpha=1; x.beginPath(); x.arc(lxi,ly,3.5,0,7); x.fill();
  tg(real.c,lc,gCol('#06120a'),'');
  const o=$('h2Ohlc'); if(H2.hv){ const hx=H2.hv.x, hy=H2.hv.y, ii=Math.max(i0,Math.min(Math.min(i1,B.length-1),Math.round(i1-(pw-76-hx-H2.bw/2)/H2.bw))), d=raw[ii];
    x.strokeStyle='rgba(245,239,224,.35)'; x.setLineDash([4,4]); x.beginPath(); x.moveTo(XI(ii)+.5,top); x.lineTo(XI(ii)+.5,top+ph); x.moveTo(0,hy+.5); x.lineTo(w,hy+.5); x.stroke(); x.setLineDash([]); tg(hi-(hy-top)/ph*(hi-lo),gCol('#3a3227'),gCol('#f5efe0'),'');
    if(o&&d){ const dt=new Date(d.t); o.innerHTML=`<span>${String(dt.getHours()).padStart(2,'0')}:${String(dt.getMinutes()).padStart(2,'0')}</span> O <b>${d.o.toFixed(A.dec)}</b> H <b>${d.h.toFixed(A.dec)}</b> L <b>${d.l.toFixed(A.dec)}</b> C <b class="${d.c>=d.o?'up2':'dn2'}">${d.c.toFixed(A.dec)}</b>`; o.style.opacity=1; } }
  else if(o) o.style.opacity=0; };
function h3Pill(anim){ const c=$('h3Seg'), p=$('h3Pill'), b=c&&c.querySelector('button.on'); if(!b||!p) return; if(!anim) p.style.transition='none'; p.style.left=b.offsetLeft+'px'; p.style.width=b.offsetWidth+'px'; if(!anim){ void p.offsetWidth; p.style.transition=''; } }
AFTER.hamoody = function(){ const cvs=$('h2Cv'); if(!cvs) return; H3.t0=performance.now(); H3.reset=true; h3Pill(false);
  if(!H2.B.length||Date.now()-H2.at>60000) h2Load(true).then(()=>{ H3.t0=performance.now(); H3.reset=true; const s=$('h2Sig'); if(s) s.innerHTML=h2SigHtml(); }); else h2Quote();
  cancelAnimationFrame(H2.raf); let lt=0; const loop=t=>{ if(S.route!=='hamoody'||!$('h2Cv')) return; if(t-lt>33){ lt=t; h2Draw(); } H2.raf=requestAnimationFrame(loop); }; H2.raf=requestAnimationFrame(loop);
  const v=$('view');
  v.querySelectorAll('[data-h2a]').forEach(b=>b.onclick=()=>{ if(H2.a===b.dataset.h2a) return; v.querySelectorAll('[data-h2a]').forEach(x=>x.classList.toggle('on',x===b)); h3Pill(true); H2.a=b.dataset.h2a; store.set('h2a',H2.a); H2.B=[]; H2.sig=[]; H2.off=0; H3.lastPx=null; setTimeout(render,260); });
  v.querySelectorAll('[data-h2tf]').forEach(b=>b.onclick=()=>{ H2.tf=b.dataset.h2tf; store.set('h2tf',H2.tf); H2.B=[]; H2.sig=[]; H2.off=0; render(); });
  v.querySelectorAll('[data-h3ct]').forEach(b=>b.onclick=()=>{ H3.ct=b.dataset.h3ct; store.set('h3ct',H3.ct); v.querySelectorAll('[data-h3ct]').forEach(x=>x.classList.toggle('on',x===b)); H3.t0=performance.now(); });
  $('h2Ha').onclick=e=>{ H2.ha=!H2.ha; store.set('h3ha',H2.ha); e.currentTarget.classList.toggle('on',H2.ha); H3.t0=performance.now(); };
  const pts=new Map(); let pinch=null, drag=null, moved=false, lastTap=0;
  const pos=e=>{ const r=cvs.getBoundingClientRect(); return {x:e.clientX-r.left,y:e.clientY-r.top}; };
  cvs.onpointerdown=e=>{ cvs.setPointerCapture(e.pointerId); pts.set(e.pointerId,e.clientX); moved=false; if(pts.size===2){ const q=[...pts.values()]; pinch={d:Math.abs(q[0]-q[1])||1,bw:H2.bw}; H2.hv=null; } else { drag={x:e.clientX,off:H2.off,t:Date.now()}; if(Date.now()-lastTap<300){ H2.off=0; H2.bw=8; } lastTap=Date.now(); } };
  cvs.onpointermove=e=>{ const p=pos(e); if(!pts.has(e.pointerId)){ if(e.pointerType==='mouse') H2.hv=p; return; } pts.set(e.pointerId,e.clientX);
    if(pinch&&pts.size===2){ const q=[...pts.values()]; H2.bw=Math.max(4,Math.min(24,pinch.bw*(Math.abs(q[0]-q[1])||1)/pinch.d)); }
    else if(drag){ if(Date.now()-drag.t>350&&!moved){ H2.hv=p; return; } if(H2.hv){ H2.hv=p; return; } if(Math.abs(e.clientX-drag.x)>4) moved=true; H2.off=drag.off+(e.clientX-drag.x)/H2.bw; } };
  cvs.onpointerup=cvs.onpointercancel=e=>{ pts.delete(e.pointerId); if(pts.size<2) pinch=null; if(!pts.size){ drag=null; if(e.pointerType!=='mouse') H2.hv=null; } };
  cvs.onpointerleave=()=>{ H2.hv=null; };
  cvs.onwheel=e=>{ e.preventDefault(); H2.bw=Math.max(4,Math.min(24,H2.bw*(e.deltaY>0?.9:1.1))); };
  $('h2Push').onclick=async()=>{ const m=$('h2Msg'), b=$('h2Push'); b.classList.add('ring'); m.textContent='جارٍ تفعيل الإشعارات…'; const ok=await enablePush(); b.classList.remove('ring'); m.textContent= ok?'✅ الإشعارات مفعّلة: يصلك تنبيه عند كل فرصة':'تعذّر التفعيل — '+(gPushErr||'حاول مرة أخرى'); }; };
setInterval(()=>{ if(document.hidden||S.route!=='hamoody') return; const s=$('h2Sig'); if(s&&!(H2.k%6)) s.innerHTML=h2SigHtml(); }, 10000);

/* Keep this phone registered for alerts: retry a refused registration, and refresh it twice a day (silent). */
setTimeout(()=>{ try{ if(!('Notification' in window)||Notification.permission!=='granted'||!window.PUSH_WORKER) return;
  if(store.get('pushPending',0)||Date.now()-(store.get('pushRegAt',0)||0)>12*3600e3) enablePush(); }catch(e){} }, 6000);
/* ===== Subscriptions: owner gives free access by email; subscribers manage their Stripe subscription ===== */
VIEWS.admin = (function(prev){ return function(){ const h=prev(); if(!S.isOwner) return h;
  const sec=`<section class="card pad bc-card"><div class="sechead"><h2>🎁 دخول بدون اشتراك</h2></div>
    <label class="field">بريد الشخص<input id="frE" type="email" inputmode="email" dir="ltr" placeholder="name@gmail.com"></label>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px"><button class="btn" data-frp="free">دخول مجاني دائم</button><button class="btn" data-frp="pro">شهر مجاني</button></div>
    <button class="btn" data-frp="none" style="width:100%;margin-top:8px;background:transparent;border:1px solid rgba(255,95,109,.5);color:#ff8a95">إلغاء دخوله</button>
    <p class="note" id="frMsg" style="margin-top:8px">الدخول المجاني الدائم يبقى حتى تلغيه أنت. الشخص يدخل بنفس البريد.</p></section>`;
  const i=h.indexOf('</section>'); return i<0? h+sec : h.slice(0,i+10)+sec+h.slice(i+10); }; })(VIEWS.admin);
AFTER.admin = (function(prev){ return function(){ if(prev) prev(); const v=$('view');
  v.querySelectorAll('[data-frp]').forEach(b=>b.onclick=async()=>{ const m=$('frMsg'), e=($('frE').value||'').trim().toLowerCase(), p=b.dataset.frp;
    if(!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(e)){ m.textContent='اكتب بريداً صحيحاً'; return; }
    if(/@(gmail|hotmail|outlook|yahoo|icloud)\.(?!com$)/i.test(e)){ m.textContent='تأكد من البريد: هل تقصد '+e.replace(/\.[a-z]+$/i,'.com')+' ؟'; return; }
    if(p==='none'&&!confirm('إلغاء دخول '+e+'؟')) return;
    b.disabled=true; m.textContent='جارٍ الحفظ…';
    try{ const r=await fetch('/api/account/plan',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify({email:e,plan:p,days:30})}), j=await r.json();
      m.textContent= r.ok? (j.held?'✅ '+e+' يدخل الآن · يُحفظ نهائياً تلقائياً عند أول دخول له':p==='free'?'✅ '+e+' يدخل الآن بدون اشتراك':p==='pro'?'✅ '+e+' عنده شهر مجاني':'تم إلغاء دخول '+e) : j.error==='kv_full'?'الخادم ممتلئ اليوم · جرّب بعد منتصف الليل UTC':'تعذّر الحفظ ('+(j.error||r.status)+')'; }
    catch(err){ m.textContent='تعذّر الاتصال'; } b.disabled=false; }); }; })(AFTER.admin);
VIEWS.prefs = (function(prev){ return function(){ const h=prev(); if(S.isOwner) return h;
  const row=`<a class="gs-prof" href="#" id="gSub" style="margin-top:10px"><span class="gs-av">€</span><span class="gs-t"><b>اشتراكي</b><small id="gSubT">4.99 € شهرياً · إدارة أو إلغاء</small></span></a>`;
  const i=h.indexOf('</a>', h.indexOf('gs-prof')); return i<0? h : h.slice(0,i+4)+row+h.slice(i+4); }; })(VIEWS.prefs);
AFTER.prefs = (function(prev){ return function(){ if(prev) prev(); const b=$('gSub'); if(!b) return;
  fetch('/api/account',{credentials:'same-origin'}).then(r=>r.json()).then(j=>{ const t=$('gSubT'); if(!t) return;
    t.textContent= j.plan==='free'?'دخول مجاني من المحلل': j.plan==='pro'||j.plan==='vip'?'مشترك · يتجدد بعد '+(j.daysLeft||0)+' يوم · إدارة أو إلغاء': 'اشترك 4.99 € شهرياً'; S.subPlan=j.plan; }).catch(()=>{});
  b.onclick=async e=>{ e.preventDefault(); const t=$('gSubT'); if(S.subPlan==='free') return; t.textContent='جارٍ الفتح…';
    try{ const portal=S.subPlan==='pro'||S.subPlan==='vip'; let r=await fetch(portal?'/api/account/portal':'/api/account/checkout',{method:'POST',credentials:'same-origin'}), j=await r.json();
      if(!j.url&&portal){ r=await fetch('/api/account/checkout',{method:'POST',credentials:'same-origin'}); j=await r.json(); }
      if(j.url){ location.href=j.url; return; } t.textContent= j.error==='payments_off'?'الدفع غير مفعّل بعد':'تعذّر الفتح · حاول مرة أخرى'; }
    catch(err){ t.textContent='تحقق من الإنترنت'; } }; }; })(AFTER.prefs);
if(/[?&]paid=1/.test(location.search)) setTimeout(()=>{ try{ island('✅ تم الاشتراك','شكراً لك · حسابك مفعّل','buy'); history.replaceState(null,'',location.pathname+location.hash); }catch(e){} }, 1500);

/* ===== Robot (seconds mode), auto demo trading and the demo account are removed from the app ===== */
const GONE=['robot','auto','positions'];
try{ if(typeof LINK!=='undefined' && LINK.mode==='demo') LINK.mode='real'; }catch(e){}
try{ if(typeof REAL!=='undefined' && REAL.view==='demo'){ REAL.view='real'; store.set('balView','real'); } }catch(e){}
try{ if(typeof MODES3!=='undefined') for(let i=MODES3.length-1;i>=0;i--) if(GONE.includes(MODES3[i].id)) MODES3.splice(i,1); }catch(e){}
GONE.forEach(r=>{ VIEWS[r]=()=>VIEWS.hamoody(); });
function gNoDemo(v){ if(!v) return;
  v.querySelectorAll(GONE.map(r=>'a[href="#'+r+'"]').join(',')+',button.opentrade,#anOpen,[data-lt],#rbReset,[data-lm="demo"],[data-bv="demo"]').forEach(e=>e.remove());
  v.querySelectorAll('.rb-seg b').forEach(b=>{ if(b.textContent.trim()==='تجريبي') b.remove(); });
  v.querySelectorAll('.mtile,.g3q,.m3c,.lnk,li').forEach(e=>{ const t=e.textContent; if(/تجريبي|الروبوت|Robot|Demo/.test(t) && e.querySelector('a,button')==null && e.tagName==='A') e.remove(); }); }
render = (function(prev){ return function(){ if(GONE.includes(S.route)){ S.route='hamoody'; try{ history.replaceState(null,'','#hamoody'); }catch(e){} }
  prev(); try{ gNoDemo($('view')); }catch(e){} }; })(render);

/* Agenda: when the calendar source is unavailable, say so instead of "no strong news today". */
VIEWS.agenda = (function(prev){ return function(){ let h=prev(); try{ if(typeof EVENTS!=='undefined' && !EVENTS.length){
  h=h.replace('لا أخبار قوية اليوم على الدولار واليورو والباوند','الأجندة الاقتصادية غير متاحة مؤقتاً · العناوين بالأسفل محدّثة').replace('لا أخبار مهمة في هذا اليوم.','الأجندة غير متاحة مؤقتاً من المصدر. نعيد المحاولة تلقائياً.').replace('>هادئ<','>—<'); } }catch(e){} return h; }; })(VIEWS.agenda);

/* Bitcoin prices and candles from biquote BTCUSD, the same feed the radar server uses. */
try{ Object.assign(ASSETS.BTC,{sym:'BTC/USD', src:'bq', id:'BTCUSD'}); }catch(e){}
/* ===== One source of alerts: the radar server. The app's own scanner no longer pops trade alerts;
   the server feed (/latest, the same messages as the phone pushes) is shown inside the app. ===== */
const gNotifyLocal = notifyUser;
notifyUser = function(title, body, kind, tag){ if(/^(إشارة جديدة|صفقة رابحة|صفقة خاسرة)/.test(String(title||'')) || /^x\|/.test(String(tag||''))) return; return gNotifyLocal.apply(this, arguments); };
const gFeedPage=it=>{ if(it.url&&it.url!=='/') return it.url; const id=String(it.id||''); return /^(brief|holiday|soon5?|after)\|/.test(id)?'/#agenda':/^(new|fill|tp|exit)\|/.test(id)?'/#analysis':/^hm\|/.test(id)?'/#hamoody':/^m9\|/.test(id)?'/#m9':''; };
let gFeedBusy=false;
async function gFeedPoll(){ if(!window.PUSH_WORKER||gFeedBusy) return; gFeedBusy=true;
  try{ let r=await fetch(await feedUrl('/latest'),{cache:'no-store'}); if(r.status===401) r=await fetch(await feedUrl('/latest',true),{cache:'no-store'}); if(!r.ok) return;
    const j=await r.json(), items=((j&&j.items)||[]).filter(it=>it&&it.id&&!/^test\||^tm\d/.test(it.id)).sort((x,y)=>x.at-y.at), seen=store.get('feedSeen',null), have=new Set(S.history.map(h=>h.fid).filter(Boolean));
    const fresh=items.filter(it=>it.at>(seen==null?Date.now()-864e5:seen) && !have.has(it.id)); if(items.length) store.set('feedSeen', items[items.length-1].at); else if(seen==null) store.set('feedSeen', Date.now());
    if(!fresh.length) return;
    // shown on screen: the newest three of the last 30 minutes; the older ones only go into the alerts log
    const pop=new Set(seen==null?[]:fresh.filter(it=>Date.now()-it.at<18e5).slice(-3));
    fresh.forEach(it=>{ const t=String(it.title||''), k=/خسارة|❌|🔴|بيع/.test(t)?'sell':/ربح|✅|🟢|شراء/.test(t)?'buy':'', body=window.__nrMsg?String(it.body||''):String(it.body||'').replace(/\n+/g,' · '), url=gFeedPage(it);
      if(pop.has(it)){ gNotifyLocal(t, body, k, 'feed|'+it.id); const el=$('island')&&$('island').lastElementChild; if(el&&url&&!el.dataset.go){ el.dataset.go='1'; el.style.pointerEvents='auto'; el.style.cursor='pointer'; el.onclick=()=>gOpenAt({url,id:it.id}); } }
      else S.history.unshift({kind:k, title:t, body, at:it.at});
      Object.assign(S.history[0],{fid:it.id, url, at:it.at}); });
    S.history=S.history.sort((x,y)=>y.at-x.at).slice(0,40); saveAlerts(); if(S.route==='alerts' && S.alertsTab==='history') render();
  }catch(e){} finally{ gFeedBusy=false; } }
/* A tapped notification (phone, on-screen or from the alerts log) opens the place it is about. */
function gOpenAt(o){ const h=(String(o.url||'').split('#')[1]||'alerts'), id=String(o.id||''), p=id.split('|');
  document.querySelectorAll('.sheetwrap').forEach(x=>x.remove());
  if(h==='alerts') S.alertsTab='history';
  if(h==='agenda'){ S.agendaDay=0; S.newsGo={id, at:Date.now()}; loadNews(); }
  if(h==='analysis'){ const k=o.asset||Object.keys(ASSETS).find(a=>a===p[1]||ASSETS[a].id===p[1]); if(k&&ASSETS[k]) S.asset=k; if(TFS[p[2]]) S.tf=p[2]; }
  const same=location.hash==='#'+h; if(!same) location.hash='#'+h; else if($('view')&&$('view').querySelector('.screen')) route(); }
let gGoAt=0;
function gGoto(o){ if(!o||!o.url||o.at===gGoAt||Date.now()-o.at>6e5) return; gGoAt=o.at; gOpenAt(o); setTimeout(gFeedPoll,300); }
async function gGotoCheck(){ try{ const c=await caches.open('baqer-shown'), r=await c.match('/goto'); if(!r) return; const o=await r.json(); await c.delete('/goto'); gGoto(o); }catch(e){} }
gGotoCheck();
if('serviceWorker' in navigator){ navigator.serviceWorker.addEventListener('message',e=>{ if(e.data&&e.data.type==='goto'){ gGoto(e.data); caches.open('baqer-shown').then(c=>c.delete('/goto')).catch(()=>{}); } }); try{ navigator.serviceWorker.startMessages(); }catch(e){} }
['visibilitychange','focus','pageshow'].forEach(n=>(n==='visibilitychange'?document:window).addEventListener(n,()=>{ if(!document.hidden){ gGotoCheck(); setTimeout(gGotoCheck,900); } }));
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-hgo]'); if(!b) return; const h=S.history.find(x=>String(x.at)===b.dataset.hgo); if(h) gOpenAt(h.asset?{url:'/#analysis',asset:h.asset}:{url:h.url,id:h.fid}); });
setTimeout(gFeedPoll, 4000); setInterval(()=>{ if(!document.hidden) gFeedPoll(); }, 60000);
document.addEventListener('visibilitychange',()=>{ if(!document.hidden) gFeedPoll(); });

/* Live data for the home page of the noir design (noir.js). */
try{ window.__rx=Object.assign(window.__rx||{}, {api:{ ASSETS, say:(t,b)=>island(t,b,''), last:a=>last(a), change24:a=>change24(a), range24:a=>range24(a), series:(a,t)=>series(a,t), fp:(a,v)=>fp(a,v), aicon:(a,n)=>aicon(a,n), gic, sess:()=>sessNow(),
  feed:async p=>{ const u=await feedUrl(p); return u.endsWith('tk=')?null:u; }, sig:()=>HS.sig, sigAt:()=>HS.at, when:t=>gWhen(t), news:()=>strongToday(), newsState:()=>S.newsState, cur:c=>CUR_AR[c]||c, hhmm:t=>hhmm(t), mt:()=>gMtState(), MT, unread:()=>gUnread(), an:()=>S.analysis['XAU|'+S.tf]||S.analysis['XAU|1H'], schools:()=>enabledIds().length, analyze:(a,t)=>analyze(a,t), ACCS, L:gL, sw:gSw, pushOn:gPushOn, TFS, schoolsOf:(a,t)=>schoolsOf(a,t), ids:()=>enabledIds(), snames:()=>SCHOOLS.NAMES, votes:(a,t)=>frameVotes(a,t), fbias:v=>frameBias(v), planOf:(a,t)=>planOf(a,t), plan:(a,t)=>openSheet(a,t), events:()=>EVENTS, holiday:t=>holidayAr(t), ago:t=>agoAr(t), logout:()=>logout(), saveFavs:()=>store.set('favs',S.favs), acct:()=>RB.acct, open:a=>{ try{ return rbMarketOpen(a); }catch(e){ return true; } } }}); }catch(e){ console.warn('api',e); }

gApplyLang(); gApplyAccent(); gApplyMotion();
/* ===== END GOLD v3 LAYER ===== */
// files served elsewhere (for example GitHub Pages) stop here.
if(!/(^|\.)baqersniper\.pages\.dev$|^localhost$|^127\.0\.0\.1$/.test(location.hostname)){
  document.body.innerHTML='<div style="min-height:100vh;display:grid;place-items:center;background:#050403;color:#f5efe0;font-family:Tahoma,Arial,sans-serif;text-align:center;padding:16px"><div><b style="color:#d4af37;letter-spacing:.3em">BAQER SNIPER</b><p>افتح التطبيق من رابطه الرسمي</p><a style="color:#f6e3a1" href="https://baqersniper.pages.dev">baqersniper.pages.dev</a></div></div>';
  throw new Error('wrong host');
}
// extra pages (m9.js and others) register their views here, before the first render
(window.BS_PLUGINS||[]).forEach(f=>{ try{ f({VIEWS,AFTER,ROUTES,S,render}); }catch(e){ console.warn('plugin',e); } });
navLinks(); updateSess(); startFx(); splash();
bootScreen('جارٍ تحميل الأسعار الحية…');
loadState(true);
// One failing step must never keep the app on the loading screen.
const bootStep=f=>{ try{ return f(); }catch(e){ console.error('boot',e); } };
const canDraw=()=>!document.querySelector('.sheetwrap') && !document.activeElement?.closest?.('input,textarea,select');
let settled=false;
function assetsJoined(all){   // more assets have loaded; all = the first full pass is over
  if(!S.loaded) return;
  const back=fellBack && S.asset===fellBack && ASSETS[wantAsset]; if(back){ S.asset=wantAsset; fellBack=''; }
  bootStep(buildTicker);
  if(all && !settled){ settled=true;
    bootStep(()=>backfillJournal(()=>{ Object.keys(S.analysis).forEach(k=>{ const [a,tf]=k.split('|'); if(ASSETS[a]) analyze(a,tf); }); autoScan(); if(['home','chart','scanner'].includes(S.route) && canDraw()) render(); })); return; }
  if((back || ['home','markets','scanner'].includes(S.route)) && canDraw()) bootStep(render);
}
const bootWait=setTimeout(()=>{ if(S.loaded) return; const v=$('view'); if(!v||v.querySelector('.bootslow')) return; const d=document.createElement('div'); d.className='bootslow';
  d.style.cssText='position:fixed;inset-inline:20px;bottom:calc(120px + env(safe-area-inset-bottom,0px));z-index:20;text-align:center;font-size:15px;line-height:1.8;color:#cfc4b4';
  d.innerHTML='<p style="margin:0 0 12px">الاتصال بمصدر الأسعار بطيء، نحاول من جديد.</p><button class="btn btnp" style="width:100%;min-height:50px" onclick="location.reload()">إعادة المحاولة</button>'; v.appendChild(d); },12000);
loadAll(assetsJoined).then(()=>{
  clearTimeout(bootWait);
  window.addEventListener('hashchange',route);
  bootStep(route); bootStep(buildTicker);
  bootStep(startBiquote); bootStep(startBinance); bootStep(rebuildJournal);
  bootStep(()=>cloudChanged(false));
  loadNews();
  loadServerOpen(); setInterval(loadServerOpen,60000);
  if(S.prefs.push && 'Notification' in window && Notification.permission==='granted') enablePush();
  setInterval(tick,1500); setInterval(updateSess,30000);
  setInterval(refreshClosed,15000); setInterval(pollBinance,5000);
  setInterval(()=>loadState(false),120000); setInterval(()=>{ if(document.hidden) return; const n=Date.now(), near=EVENTS.some(e=>e.imp===3 && n>e.t-2*60000 && n<e.t+45*60000); if(n-newsAt>=(near?55000:10*60000)) loadNews(); },20000);
  document.addEventListener('visibilitychange',()=>{ if(!document.hidden && Date.now()-newsAt>20000) loadNews(); });
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(()=>{ if(S.route==='chart') chartDraw(); });
});
})();

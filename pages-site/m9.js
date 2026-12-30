/* ===== M9 page · gold 5m signals =====
   Signals come from closed 5-minute XAUUSD candles (biquote), so nothing repaints.
   Not a guarantee of future results. */
(window.BS_PLUGINS=window.BS_PLUGINS||[]).push(function(app){
const {VIEWS,AFTER,ROUTES,S,render}=app;
const M9={B:[],H1:[],sig:[],at:0,busy:false,err:'',P:null};
const Q='https://biquote.io/api/XAUUSD/ohlc?interval=';
const COST=0.35;
async function m9Fetch(iv,limit){ const r=await fetch(Q+iv+'&limit='+limit,{cache:'no-store'}); if(!r.ok) throw new Error('biquote '+r.status);
  const j=await r.json(); return ((j&&j.bars)||[]).map(b=>({t:Date.parse(b.openTime),o:+b.open,h:+b.high,l:+b.low,c:+b.close,open:!!b.isOpen}))
    .filter(b=>isFinite(b.t)&&b.c>0&&!b.open).sort((x,y)=>x.t-y.t); }

async function m9Load(){
  if(M9.busy) return; M9.busy=true;
  try{ if(!M9.P){ try{ M9.P=await (await fetch('m9-params.json?t='+Math.floor(Date.now()/36e5),{cache:'no-store'})).json(); }catch(e){ M9.P={off:1}; } }
    const [b5,h1]=await Promise.all([m9Fetch('5m',1000),m9Fetch('1h',600)]);
    M9.B=b5; M9.H1=h1; M9.off=M9.P.off||0; M9.sig=M9E.signals(b5,h1,M9.P).filter(s=>!M9.off||(s.t+3e5<=M9.off&&s.st!=='pending')).sort((x,y)=>y.t-x.t); M9.at=Date.now(); M9.err=''; }
  catch(e){ M9.err='تعذّر جلب الأسعار · حاول بعد قليل'; }
  M9.busy=false; if(S.route==='m9') render();
}
const f2=v=>v==null||isNaN(v)?'—':(+v).toFixed(2);
const when=t=>{ const d=new Date(t), td=new Date(); const same=d.toDateString()===td.toDateString();
  const y=new Date(td); y.setDate(td.getDate()-1); const hm=d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
  return (same?'اليوم ':d.toDateString()===y.toDateString()?'أمس ':d.toLocaleDateString('ar',{weekday:'long'})+' ')+hm; };
const pipsOf=s=>s.exit==null?null:Math.round((s.exit-s.en)*s.d*10);
// M9 emblem: gold crosshair ring with the mark inside (SVG, crisp at any size)
const M9ICON=(n)=>`<svg width="${n}" height="${n}" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="m9g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7e39b"/><stop offset=".55" stop-color="#d4af37"/><stop offset="1" stop-color="#8a6a1c"/></linearGradient></defs>
  <rect x="1" y="1" width="46" height="46" rx="14" fill="#14100a" stroke="url(#m9g)" stroke-width="1.5"/>
  <circle cx="24" cy="24" r="14" fill="none" stroke="url(#m9g)" stroke-width="1.6" opacity=".9"/><circle cx="24" cy="24" r="9" fill="none" stroke="url(#m9g)" stroke-width="1" opacity=".5"/>
  <path d="M24 5v6M24 37v6M5 24h6M37 24h6" stroke="url(#m9g)" stroke-width="2" stroke-linecap="round"/>
  <text x="24" y="28.2" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="11" fill="url(#m9g)" letter-spacing=".3">M9</text></svg>`;
const ST9={pending:['بانتظار السعر','wait'],open:['مفتوحة الآن','live'],win:['ربح','won'],loss:['خسارة','lost'],be:['على الدخول','off']};
const livePx=()=>{ const p=S.price&&+S.price.XAU; return p>0?p:(M9.B.length?M9.B[M9.B.length-1].c:null); };
function liveCard(s){
  const buy=s.d>0, st=ST9[s.st]||['',''], last=livePx()||s.en;
  const now=s.st==='open'?Math.round((last-s.en)*s.d*10):null;
  const pct=Math.max(0,Math.min(1,(last-s.sl0)/(s.tp-s.sl0))), pe=Math.max(0,Math.min(1,(s.en-s.sl0)/(s.tp-s.sl0)));
  return `<div class="h3-card ${buy?'buy':'sell'} m9-in">
   <div class="h3-sh"><span class="h3-dir">${buy?'▲':'▼'}</span><div><b>${buy?'شراء':'بيع'} الذهب</b><small>M9 · ${when(s.t)}</small></div><span class="h3-st ${st[1]}">${st[1]==='live'||st[1]==='wait'?'<i></i>':''}${st[0]}</span></div>
   <div class="h3-lv"><div><small>الوقف</small><b class="num dn2">${f2(s.sl)}</b></div><div class="en"><small>${s.st==='pending'?'أمر معلّق':'الدخول'}</small><b class="num">${f2(s.en)}</b></div><div><small>الهدف</small><b class="num up2">${f2(s.tp)}</b></div></div>
   ${s.st==='open'?`<div class="h3-prog" data-m9live="${s.d}|${s.en}|${s.sl0}|${s.tp}"><div class="h3-track"><div class="h3-fill" style="width:${(pct*100).toFixed(1)}%"></div><em style="left:${(pe*100).toFixed(1)}%"></em><span class="h3-dot" style="left:${(pct*100).toFixed(1)}%"></span></div>
     <div class="h3-pl"><small>الوقف</small><b class="num m9-pips ${now>=0?'up2':'dn2'}">${now>0?'+':''}${now} بيب</b><small>الهدف</small></div></div>`:''}
  </div>`;
}
function histRow(s,i){
  const buy=s.d>0, p=pipsOf(s), st=ST9[s.st]||['',''];
  return `<div class="m9-tr m9-in" style="animation-delay:${Math.min(i,10)*.04}s">
   <span class="m9-side ${buy?'buy':'sell'}">${buy?'▲':'▼'}</span>
   <div class="m9-mid"><b>${buy?'شراء':'بيع'} <span class="num">${f2(s.en)}</span></b><small>${when(s.t)}</small></div>
   <div class="m9-res ${p>0?'win':p<0?'loss':'be'}"><b class="num">${p>0?'+':''}${p}</b><small>${st[0]}</small></div></div>`;
}
VIEWS.m9=function(){
  const live=M9.sig.filter(s=>s.st==='open'||s.st==='pending'), hist=M9.sig.filter(s=>s.exit!=null).slice(0,20);
  const px=livePx();
  return `<section class="m9">
    <div class="m9-hero"><span class="m9-emb">${M9ICON(56)}</span><div><b>M9</b><small><span class="hm-live"></span> مباشر · الذهب XAU/USD</small></div>
      <div class="m9-px"><b class="num" data-live="XAU" data-kind="raw">${px?px.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}):'—'}</b><small>السعر الآن</small></div></div>
    ${M9.err?`<p class="m9-note">${M9.err}</p>`:''}${!M9.at&&!M9.err?'<p class="m9-note">جاري التحميل…</p>':''}
    <h3 class="m9-h">الصفقة الآن</h3>
    ${live.length?live.map(liveCard).join(''):`<div class="h3-card"><div class="h3-empty"><span class="h3-radar"><i></i><i></i><i></i></span><b>${M9.off?'M9 متوقف حالياً':'ننتظر الفرصة القادمة'}</b><p>${M9.off?'ما تطلع منه صفقات جديدة':'يصلك إشعار فور ظهور صفقة'}</p></div></div>`}
    <h3 class="m9-h">آخر الصفقات</h3>
    ${hist.length?`<div class="m9-list">${hist.map(histRow).join('')}</div>`:'<p class="m9-note">لا توجد صفقات مغلقة في آخر يوم</p>'}
    <p class="m9-note">إشارات للمساعدة فقط، وليست ضماناً للربح.</p>
  </section>
  <style>.m9{padding:6px 14px 20px;display:flex;flex-direction:column;gap:10px}
  .m9-hero{display:flex;align-items:center;gap:12px;padding:14px;border-radius:22px;background:linear-gradient(160deg,rgba(212,175,55,.14),rgba(20,16,10,.85) 60%);border:1px solid rgba(212,175,55,.28)}
  .m9-emb{display:grid;filter:drop-shadow(0 6px 16px rgba(212,175,55,.35))}.m9-hero b{display:block;font-size:20px;color:#f6e3a1;letter-spacing:.5px}.m9-hero small{font-size:12px;color:#9a8e72;display:flex;align-items:center;gap:6px}
  .m9-px{margin-inline-start:auto;text-align:end}.m9-px b{font-size:19px;color:#f5efe0}.m9-px small{display:block;font-size:11px;color:#9a8e72}
  .m9-h{margin:8px 2px 0;font-size:15px;color:#f5efe0}.m9-note{margin:2px;font-size:12px;color:#9a8e72;text-align:center}
  .m9-list{display:flex;flex-direction:column;gap:8px}
  .m9-tr{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:18px;background:linear-gradient(180deg,rgba(28,22,13,.7),rgba(12,9,5,.85));border:1px solid rgba(212,175,55,.14)}
  .m9-side{width:34px;height:34px;border-radius:11px;display:grid;place-items:center;font-size:13px;flex:none}.m9-side.buy{background:rgba(46,204,143,.15);color:#2ecc8f}.m9-side.sell{background:rgba(255,95,109,.15);color:#ff5f6d}
  .m9-mid b{display:block;font-size:14.5px;color:#f5efe0}.m9-mid small{font-size:11.5px;color:#9a8e72}
  .m9-res{margin-inline-start:auto;text-align:end}.m9-res b{display:block;font-size:16px}.m9-res small{font-size:11px;color:#9a8e72}.m9-res.win b{color:#2ecc8f}.m9-res.loss b{color:#ff5f6d}.m9-res.be b{color:#cdbf9a}
  .m9-in{animation:gs-in .45s both}</style>`;
};
AFTER.m9=function(){ if(!M9.at||Date.now()-M9.at>60000) m9Load(); };
setInterval(()=>{ if(!document.hidden&&S.route==='m9') m9Load(); },60000);
// every 1.5 s: open trade's pips and progress follow the live price (no full re-render)
setInterval(()=>{ if(document.hidden||S.route!=='m9') return; const px=livePx(); if(!px) return;
  document.querySelectorAll('[data-m9live]').forEach(el=>{ const [d,en,sl,tp]=el.dataset.m9live.split('|').map(Number);
    const pips=Math.round((px-en)*d*10), pct=Math.max(0,Math.min(1,(px-sl)/(tp-sl)))*100;
    const b=el.querySelector('.m9-pips'); if(b){ b.textContent=(pips>0?'+':'')+pips+' بيب'; b.className='num m9-pips '+(pips>=0?'up2':'dn2'); }
    const f=el.querySelector('.h3-fill'), dot=el.querySelector('.h3-dot'); if(f) f.style.width=pct.toFixed(1)+'%'; if(dot) dot.style.left=pct.toFixed(1)+'%'; }); },1500);
ROUTES.push({id:'m9',name:'M9',icon:'',hidden:true});
const m9Tile=`<a class="hm-tile" href="#m9"><span class="hm-ic" style="display:grid;place-items:center;background:none">${M9ICON(48)}</span><span class="hm-tx"><b>M9</b><small>إشارات الذهب</small></span><span class="hm-live"></span></a>`;
VIEWS.home=(function(prev){ return function(){ const h=prev(); return h.includes('class="hm-tile"')? h.replace('<a class="hm-tile"', m9Tile+'<a class="hm-tile"') : h.replace('<div class="screen">','<div class="screen">'+m9Tile); }; })(VIEWS.home);
VIEWS.more=(function(prev){ return function(){ const h=prev(); return h.replace('<div class="tilegrid">','<div class="tilegrid"><a class="mtile" href="#m9" style="--tc:#d4af37"><span class="mti">'+M9ICON(26)+'</span><b>M9</b><span class="label">إشارات الذهب</span></a>'); }; })(VIEWS.more);
M9.load=m9Load; window.M9=M9;
});

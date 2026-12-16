/* ===== M9: M5 (IC break with the day) + Bank Reload (retest after the break, near 1h levels) · gold 5m =====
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
  try{ if(!M9.P){ try{ M9.P=await (await fetch('m9-params.json?t='+Math.floor(Date.now()/36e5),{cache:'no-store'})).json(); }catch(e){ M9.P={}; } }
    const [b5,h1]=await Promise.all([m9Fetch('5m',1000),m9Fetch('1h',600)]);
    M9.B=b5; M9.H1=h1; M9.sig=M9E.signals(b5,h1,M9.P).sort((x,y)=>y.t-x.t); M9.at=Date.now(); M9.err=''; }
  catch(e){ M9.err='تعذّر جلب الأسعار · حاول بعد قليل'; }
  M9.busy=false; if(S.route==='m9') render();
}
const f2=v=>v==null||isNaN(v)?'—':(+v).toFixed(2);
const hm=t=>new Date(t).toLocaleString('ar',{weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false});
function pips(s){ if(s.exit==null) return null; return Math.round(((s.exit-s.en)*s.d-COST)*10); }
const ST={open:'مفتوحة',pending:'بانتظار الدخول',win:'ربح',loss:'خسارة',be:'على الدخول'};
function row(s){
  const buy=s.d>0, p=pips(s), live=s.st==='open'||s.st==='pending';
  const last=M9.B.length?M9.B[M9.B.length-1].c:null, now=live&&last!=null&&s.st==='open'?Math.round(((last-s.en)*s.d)*10):null;
  return `<li class="m9-row ${live?'live':''}"><div class="m9-h"><b class="${buy?'up':'dn'}">${buy?'شراء':'بيع'}</b><span class="m9-k">${s.kind==='M5'?'M5':'Bank Reload'}</span><span class="mut">${hm(s.t)}</span>
    <span class="m9-st ${s.st}">${ST[s.st]||s.st}${p!=null?` · ${p>0?'+':''}${p} بيب`:''}${now!=null?` · الآن ${now>0?'+':''}${now} بيب`:''}</span></div>
    <div class="m9-l">دخول <b>${f2(s.en)}</b> · وقف <b>${f2(s.sl0)}</b>${s.sl!==s.sl0&&s.kind==='M5'&&live?` (الوقف الآن ${f2(s.sl)})`:''} · هدف <b>${f2(s.tp)}</b></div></li>`;
}
VIEWS.m9=function(){
  const live=M9.sig.filter(s=>s.st==='open'||s.st==='pending'), hist=M9.sig.filter(s=>s.exit!=null).slice(0,20);
  return `<section class="card m9">
    <div class="m9-top"><span class="m9-badge">M9</span><div><b>M5 + Bank Reload</b><small class="mut">الذهب · 5 دقائق · من الشموع المغلقة فقط</small></div></div>
    ${M9.err?`<p class="mut">${M9.err}</p>`:''}${!M9.at&&!M9.err?'<p class="mut">جاري التحميل…</p>':''}
    <h3>الصفقات الحالية</h3>${live.length?`<ul class="m9-list">${live.map(row).join('')}</ul>`:'<p class="mut">لا توجد صفقة الآن · انتظر الإشارة</p>'}
    <h3>آخر الصفقات</h3>${hist.length?`<ul class="m9-list">${hist.map(row).join('')}</ul>`:'<p class="mut">لا توجد صفقات مغلقة في آخر 3 أيام</p>'}
  </section>
  <section class="card m9"><h3>القواعد</h3>
    <p><b>M5:</b> قمة أو قاع آخر ساعتين، ثم إغلاق يكسر خط IC، وبس باتجاه افتتاح اليوم (00:00 UTC). الوقف خلف القمة بـ0.3$ (1 إلى 15$). الوقف على الدخول عند 1R، وتتبع الربح بمسافة 1R من 3R، والهدف الأقصى 10R. من 00:00 إلى 20:00 UTC، والجمعة حتى 12:00.</p>
    <p><b>Bank Reload:</b> قمة أو قاع آخر 50 دقيقة قريب (أقل من 6$) من خط فريم الساعة، ثم إغلاق يكسر خط IC بدون شمعة دوجي. الدخول عند رجوع السعر لـ50% من المنطقة (خلال ساعتين). الوقف خلف القمة بـ0.3$. الهدف أقرب قمة أو قاع قديم على بعد 2.5R أو أكثر، بدون تحريك الوقف. صفقتان كحد أقصى.</p>
    <p class="mut">إشارات للمساعدة فقط، وليست ضماناً للربح.</p>
  </section>
  <style>.card.m9{margin:12px 14px;padding:14px 16px;border-radius:18px;box-sizing:border-box;max-width:calc(100% - 28px)}.m9-top{display:flex;gap:12px;align-items:center;margin-bottom:8px}.m9-top small{display:block}.m9-badge{background:#d4af37;color:#0e1320;font-weight:800;border-radius:10px;padding:8px 10px}
  .m9 h3{margin:14px 0 6px;font-size:15px}.m9-list{list-style:none;margin:0;padding:0}.m9-row{border-top:1px solid rgba(255,255,255,.08);padding:9px 0}.m9-row.live{background:rgba(212,175,55,.06)}
  .m9-h{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.m9-h .up{color:#1fbf75}.m9-h .dn{color:#ef4f5a}.m9-k{font-size:12px;border:1px solid rgba(212,175,55,.5);border-radius:6px;padding:1px 6px}
  .m9-st{margin-inline-start:auto;font-size:13px}.m9-st.win{color:#1fbf75}.m9-st.loss{color:#ef4f5a}.m9-l{font-size:13px;opacity:.85;margin-top:3px}</style>`;
};
AFTER.m9=function(){ if(!M9.at||Date.now()-M9.at>60000) m9Load(); };
setInterval(()=>{ if(!document.hidden&&S.route==='m9') m9Load(); },60000);
ROUTES.push({id:'m9',name:'M9',icon:'',hidden:true});
const m9Tile=`<a class="hm-tile" href="#m9"><span class="hm-ic" style="display:grid;place-items:center;font-weight:800;font-size:20px;color:#0e1320">M9</span><span class="hm-tx"><b>M9</b><small>M5 + Bank Reload · ذهب 5 دقائق</small></span></a>`;
VIEWS.home=(function(prev){ return function(){ const h=prev(); return h.includes('class="hm-tile"')? h.replace('<a class="hm-tile"', m9Tile+'<a class="hm-tile"') : h.replace('<div class="screen">','<div class="screen">'+m9Tile); }; })(VIEWS.home);
VIEWS.more=(function(prev){ return function(){ const h=prev(); return h.replace('<div class="tilegrid">','<div class="tilegrid"><a class="mtile" href="#m9" style="--tc:#d4af37"><span class="mti"><b>M9</b></span><b>M9</b><span class="label">M5 + Bank Reload</span></a>'); }; })(VIEWS.more);
window.M9=M9;
});

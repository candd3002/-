/* ===== تداول استثمار · gold 1h plan checklist =====
   Every condition is checked live from closed candles (biquote) and the economic calendar (alert server).
   When every condition is met the page shows "ننتظر الدخول" with the entry zone. Not a guarantee of results. */
(window.BS_PLUGINS=window.BS_PLUGINS||[]).push(function(app){
const {VIEWS,AFTER,ROUTES,S,render}=app;
const IV={H:[],E:[],D:[],cal:[],news:[],at:0,busy:false,err:''};
const BQ='https://biquote.io/api/';
async function bars(sym,iv,limit){ const r=await fetch(BQ+sym+'/ohlc?interval='+iv+'&limit='+limit,{cache:'no-store'}); if(!r.ok) throw new Error('bq');
  const j=await r.json(); return ((j&&j.bars)||[]).map(b=>({t:Date.parse(b.openTime),o:+b.open,h:+b.high,l:+b.low,c:+b.close,open:!!b.isOpen}))
    .filter(b=>isFinite(b.t)&&b.c>0&&!b.open).sort((x,y)=>x.t-y.t); }
async function ivLoad(){
  if(IV.busy) return; IV.busy=true;
  try{
    const [h,e,g]=await Promise.all([bars('XAUUSD','1h',400),bars('EURUSD','1d',150),bars('XAUUSD','1d',150)]);
    IV.H=h; IV.E=e; IV.D=g; IV.err='';
    try{ const w=(typeof PUSH_WORKER!=='undefined'&&PUSH_WORKER)||'https://alert.llemurmf.workers.dev';
      const j=await (await fetch(w+'/news',{cache:'no-store'})).json(); IV.cal=(j&&j.calendar)||[]; IV.news=(j&&j.headlines)||[]; }catch(x){}
    IV.at=Date.now();
  }catch(x){ IV.err='تعذّر جلب الأسعار · حاول بعد قليل'; }
  IV.busy=false; if(S.route==='invest') render();
}
const ema=(a,n)=>{ const k=2/(n+1); let e=a[0]; return a.map(x=>e=e+k*(x-e)); };
function atrs(B){ const out=[]; let A=0; B.forEach((b,i)=>{ const tr=i?Math.max(b.h-b.l,Math.abs(b.h-B[i-1].c),Math.abs(b.l-B[i-1].c)):b.h-b.l; A=i<14?(A*i+tr)/(i+1):A+(tr-A)/14; out.push(A); }); return out; }
const f2=v=>v==null||isNaN(v)?'—':(+v).toFixed(2);
const hm=t=>new Date(t).toLocaleString('ar-u-nu-latn',{weekday:'long',hour:'2-digit',minute:'2-digit',hour12:false});

// the whole plan, evaluated now
function evalPlan(){
  const H=IV.H, E=IV.E, now=Date.now(), C=[];
  // 1) dollar direction (daily EURUSD, inverse of the dollar)
  let dir=0; if(E.length>60){ const c=E.map(b=>b.c), e20=ema(c,20), e50=ema(c,50), i=E.length-1;
    const usd=c[i]<e50[i]&&e20[i]<e20[i-5]?1:c[i]>e50[i]&&e20[i]>e20[i-5]?-1:0; dir=-usd; }
  C.push({ok:dir!==0, k:'اتجاه الدولار يحدد الصفقة', d: dir<0?'الدولار صاعد ← بيع الذهب بس':dir>0?'الدولار نازل ← شراء الذهب بس':'الدولار بدون اتجاه واضح ← لا صفقات'});
  // 2) no strong US news in the next 24 h
  const BIG=/Federal Funds|FOMC|Fed Chair|Non-?Farm Employment Change|Nonfarm Payrolls|CPI|PCE|PPI/i;
  const usd=(IV.cal||[]).filter(x=>x.cur==='USD'&&+x.imp>=3&&BIG.test(x.title||'')&&!/ADP/i.test(x.title||''));
  const next=usd.filter(x=>x.t>now).sort((a,b)=>a.t-b.t)[0], soon=next&&next.t-now<24*36e5;
  C.push({ok:!soon, k:'ما في خبر أمريكي قوي خلال 24 ساعة', d: next?(soon?'قريب: ':'القادم: ')+(AR[next.title]||next.title)+' · '+hm(next.t):'ما في أخبار قوية بالجدول'});
  const last=usd.filter(x=>x.t<=now&&x.actual).sort((a,b)=>b.t-a.t)[0];
  // 3) a strong break candle in that direction, 4) a fair value gap, 5) the order block not broken
  let ob=null;
  if(H.length>60&&dir){ const A=atrs(H);
    for(let m=H.length-3;m>=Math.max(25,H.length-120);m--){ const b=H[m], am=A[m-1], body=Math.abs(b.c-b.o); if(body<2*am) continue;
      const pr=H.slice(m-20,m), lo=Math.min(...pr.map(x=>x.l)), hi=Math.max(...pr.map(x=>x.h));
      const d=b.c<b.o&&b.c<lo?-1:b.c>b.o&&b.c>hi?1:0; if(d!==dir) continue;
      const bos=(d<0?lo-b.c:b.c-hi)/am; if(bos<1) continue;
      const o=H[m+1], zH=o.h, zL=o.l, fvg=d<0?H[m-1].l>zH:H[m-1].h<zL;
      let broken=false, touches=0, entry=false, entT=0;
      for(let i=m+2;i<H.length;i++){ const x=H[i], a=A[i-1];
        if(d<0?x.c>zH:x.c<zL){ broken=true; break; }
        const tch=d<0?x.h>=zL-0.3*a:x.l<=zH+0.3*a, rej=d<0?x.c<zL:x.c>zH;
        if(tch&&rej){ entT=x.t; entry=i===H.length-1; break; }
        if(tch) touches++; }
      ob={m,t:b.t,d,zH,zL,fvg,broken,touches,entry,entT,atr:A[H.length-1]}; break; } }
  C.push({ok:!!ob, k:'شمعة كسر قوية بنفس الاتجاه', d: ob?'ساعة '+hm(ob.t)+' · كسرت '+(ob.d<0?'القاع':'القمة'):'ما صارت شمعة كسر قوية بعد'});
  C.push({ok:!!(ob&&ob.fvg), k:'الكسر خلّى فراغ سعري', d: ob?(ob.fvg?'موجود':'ما في فراغ'):'—'});
  C.push({ok:!!(ob&&!ob.broken), k:'الأوردر سليم (ما انكسر)', d: ob?'الأوردر '+f2(ob.zL)+' – '+f2(ob.zH)+(ob.broken?' · انكسر':''):'—'});
  // 6) not the Asian session
  const uh=new Date().getUTCHours(), wd=new Date().getUTCDay();
  C.push({ok:uh>=7&&wd!==6&&wd!==0, k:'مو جلسة آسيا', d: uh<7?'آسيا الآن · الدخول بعد افتتاح لندن':'لندن / نيويورك'});
  const all=C.every(c=>c.ok);
  return {C,all,dir,ob,last,first:ob?ob.touches===0:false};
}

// ---- professional dashboard view ----

// ---------- view (aurora glass) ----------
const I={
 usd:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M15 9.2c-.5-1-1.6-1.6-3-1.6-1.7 0-3 .9-3 2.2 0 3 6 1.6 6 4.5 0 1.3-1.3 2.2-3 2.2-1.5 0-2.6-.6-3.1-1.7M12 6v1.6M12 16.4V18"/></svg>',
 news:'<svg viewBox="0 0 24 24"><path d="M5 5h11v14H6a2 2 0 0 1-2-2V6a1 1 0 0 1 1-1z"/><path d="M16 9h3v8a2 2 0 0 1-2 2h-1M8 9h5M8 12.5h5M8 16h3"/></svg>',
 candle:'<svg viewBox="0 0 24 24"><path d="M8 3v4M8 15v6M16 3v2M16 13v8"/><rect x="5.5" y="7" width="5" height="8" rx="1"/><rect x="13.5" y="5" width="5" height="8" rx="1"/></svg>',
 gap:'<svg viewBox="0 0 24 24"><path d="M4 20V13M10 20V9M14 6v14M20 3v17" /><path d="M10 6.5l2 -2 2 2" stroke-dasharray="2 2"/></svg>',
 block:'<svg viewBox="0 0 24 24"><path d="M12 3l8 4-8 4-8-4 8-4z"/><path d="M4 12l8 4 8-4M4 16.5l8 4 8-4"/></svg>',
 clock:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>',
 compass:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5 5-2z"/></svg>',
 cal:'<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M4 10h16"/></svg>',
 map:'<svg viewBox="0 0 24 24"><path d="M9 4l6 2 5-2v14l-5 2-6-2-5 2V6l5-2z"/><path d="M9 4v14M15 6v14"/></svg>',
 ok:'<svg viewBox="0 0 24 24"><path class="dr" d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
 no:'<svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17"/></svg>',
 bolt:'<svg viewBox="0 0 24 24"><path d="M13 3L5 13.5h6L10 21l9-11h-6l1-7z"/></svg>'
};
const CI=[I.usd,I.news,I.candle,I.gap,I.block,I.clock];
const SH=['الدولار','الأخبار','شمعة الكسر','الفراغ السعري','الأوردر','الجلسة'];
const LOGO=`<svg viewBox="0 0 64 64" width="44" height="44" aria-hidden="true"><defs><linearGradient id="axl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe7a3"/><stop offset=".5" stop-color="#f0b941"/><stop offset="1" stop-color="#b9771b"/></linearGradient></defs><path d="M14 40l6-14h24l6 14z" fill="url(#axl)"/><path d="M20 26l4-8h16l4 8z" fill="url(#axl)" opacity=".75"/><path d="M14 40h36" stroke="#fff" stroke-opacity=".5" stroke-width="1.2"/><path d="M8 50c8-6 14-2 20-6s10-10 16-8 8 4 12 2" fill="none" stroke="#fff1c2" stroke-width="2.4" stroke-linecap="round"/></svg>`;
function chart(){ const B=IV.H.slice(-48); if(B.length<5) return ''; const c=B.map(b=>b.c), lo=Math.min(...B.map(b=>b.l)), hi=Math.max(...B.map(b=>b.h)), r=hi-lo||1;
  const X=i=>(i/(c.length-1)*300).toFixed(1), Y=v=>(8+(hi-v)/r*84).toFixed(1);
  let d='M'+X(0)+','+Y(c[0]); for(let i=1;i<c.length;i++){ const x0=+X(i-1), x1=+X(i), y0=+Y(c[i-1]), y1=+Y(c[i]), mx=((x0+x1)/2).toFixed(1); d+=` C${mx},${y0} ${mx},${y1} ${x1},${y1}`; }
  const lx=X(c.length-1), ly=Y(c[c.length-1]);
  return `<svg class="ax-chart" viewBox="0 0 300 100" preserveAspectRatio="none"><defs><linearGradient id="axa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0c75e" stop-opacity=".35"/><stop offset="1" stop-color="#f0c75e" stop-opacity="0"/></linearGradient><linearGradient id="axs" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a6a1e"/><stop offset="1" stop-color="#ffe08a"/></linearGradient></defs>
   <path d="${d} L300,100 L0,100 Z" fill="url(#axa)" class="ar"/><path d="${d}" class="ln" vector-effect="non-scaling-stroke"/><circle cx="${lx}" cy="${ly}" r="6" class="halo"/><circle cx="${lx}" cy="${ly}" r="3" class="dt"/></svg>`; }
function ivHtml(){
  if(!IV.H.length) return `<div class="ax-load"><i></i><i></i><i></i></div>`;
  const P=evalPlan(), O=outlookData(), ob=P.ob, n=P.C.filter(c=>c.ok).length;
  let sig;
  if(P.all&&ob&&!(ob.entT&&!ob.entry)){ const sell=ob.d<0, edge=sell?ob.zL:ob.zH, stop=sell?ob.zH+0.3*ob.atr:ob.zL-0.3*ob.atr, tp=edge+(edge-stop)*2;
    sig=`<div class="ax-g ax-sig go ${sell?'s':'b'}"><div class="ax-sr"><span class="ax-bolt">${I.bolt}</span><div><b>${sell?'بيع الذهب':'شراء الذهب'}</b><small>${ob.entry?'الشروط تحققت · ادخل الآن':'كل الشروط تحققت · ننتظر الدخول'}</small></div></div>
      <div class="ax-lv"><div><small>الوقف</small><b class="num">${f2(stop)}</b></div><div class="en"><small>الدخول</small><b class="num">${f2(edge)}</b></div><div><small>الهدف</small><b class="num">${f2(tp)}</b></div></div></div>`; }
  else { const pct=Math.round(n/P.C.length*100);
    sig=`<div class="ax-g ax-sig"><div class="ax-orb" style="--p:${pct}"><span class="num" dir="ltr">${n}/${P.C.length}</span></div><div class="ax-st"><b>${P.all&&ob?'الدخول صار':'ننتظر الفرصة'}</b><small>${P.all&&ob?'ننتظر كسر جديد':'تحقق '+n+' من '+P.C.length+' شروط'}</small>
      <div class="ax-dots">${P.C.map((c,i)=>`<i class="${c.ok?'on':''}" style="--i:${i}">${CI[i]}</i>`).join('')}</div></div></div>`; }
  const conds=`<div class="ax-sec"><h4>${I.compass}<span>شروط الخطة</span></h4><div class="ax-cg">${P.C.map((c,i)=>`<div class="ax-g ax-c ${c.ok?'ok':'no'}" style="--i:${i}"><div class="ax-ci">${CI[i]}<em>${c.ok?I.ok:I.no}</em></div><b>${SH[i]}</b><small>${c.d}</small></div>`).join('')}</div></div>`;
  let out='';
  if(O){ const ev=O.ev, sell=O.bias<0, buy=O.bias>0, pp=O.S1&&O.R1?Math.max(4,Math.min(96,(O.px-O.S1)/(O.R1-O.S1)*100)):50;
    out=`<div class="ax-sec"><h4>${I.map}<span>قراءتي للذهب</span></h4><div class="ax-g ax-out ${sell?'s':buy?'b':''}">
      <div class="ax-bias"><span class="ax-arrow">${sell?'↘':buy?'↗':'→'}</span><div><b>${sell?'الأرجح نزول':buy?'الأرجح صعود':'بدون اتجاه'}</b><small>الدولار ${O.usd>0?'صاعد':O.usd<0?'نازل':'محايد'} · الترند اليومي ${O.gold>0?'صاعد':O.gold<0?'نازل':'محايد'}</small></div><span class="ax-pw">${Math.abs(O.score)===2?'قوي':'متوسط'}</span></div>
      <div class="ax-track"><span class="num">${f2(O.S1)}<small>دعم</small></span><div><i style="--p:${pp.toFixed(1)}%"></i></div><span class="num">${f2(O.R1)}<small>مقاومة</small></span></div>
      ${ev?`<div class="ax-ev">${I.cal}<div><b>${AR[ev.title]||ev.title}</b><small>${hm(ev.t)} · المتوقع ${ev.forecast||'—'} · السابق ${ev.previous||'—'}</small></div></div>
      <div class="ax-sc"><div class="s" style="--i:0"><small>أعلى من المتوقع</small><b>↘ <span class="num">${f2(O.S1)}</span></b></div><div style="--i:1"><small>مثل المتوقع</small><b>${sell?'نزول هادئ':buy?'صعود هادئ':'تذبذب'}</b></div><div class="b" style="--i:2"><small>أقل من المتوقع</small><b>↗ <span class="num">${f2(O.R1)}</span></b></div></div>`:''}</div></div>`; }
  return sig+conds+out;
}
function outlookData(){
  const D=IV.D||[], E=IV.E||[]; if(D.length<60||E.length<60) return null;
  const c=D.map(b=>b.c), g20=ema(c,20), g50=ema(c,50), i=D.length-1, px=(S.price&&+S.price.XAU)||c[i];
  const gold=c[i]<g50[i]&&g20[i]<g20[i-5]?-1:c[i]>g50[i]&&g20[i]>g20[i-5]?1:0;
  const ec=E.map(b=>b.c), e20=ema(ec,20), e50=ema(ec,50), j=E.length-1, usd=ec[j]<e50[j]&&e20[j]<e20[j-5]?1:ec[j]>e50[j]&&e20[j]>e20[j-5]?-1:0;
  const score=gold-usd, last5=D.slice(-5), last20=D.slice(-20), lv=a=>a.filter(v=>v>0).sort((x,y)=>x-y);
  const sup=lv([Math.min(...last5.map(b=>b.l)),Math.min(...last20.map(b=>b.l))]).filter(v=>v<px).reverse();
  const res=lv([Math.max(...last5.map(b=>b.h)),Math.max(...last20.map(b=>b.h))]).filter(v=>v>px);
  const BIG=/Federal Funds|FOMC|Non-?Farm Employment Change|Nonfarm Payrolls|CPI|PCE|PPI/i, now=Date.now();
  const ev=(IV.cal||[]).filter(x=>x.cur==='USD'&&+x.imp>=3&&BIG.test(x.title||'')&&!/ADP/i.test(x.title||'')&&x.t>now).sort((a,b)=>a.t-b.t)[0];
  return {gold,usd,score,bias:score<=-1?-1:score>=1?1:0,px,dayOpen:c[i],S1:sup[0],S2:sup[1],R1:res[0],R2:res[1],ev};
}
const AR={'Core PCE Price Index m/m':'التضخم الأساسي PCE (شهري)','Core PCE Price Index y/y':'التضخم الأساسي PCE (سنوي)','CPI m/m':'التضخم CPI (شهري)','CPI y/y':'التضخم CPI (سنوي)','Core CPI m/m':'التضخم الأساسي CPI (شهري)',
  'PPI m/m':'أسعار المنتجين PPI (شهري)','Core PPI m/m':'أسعار المنتجين الأساسي PPI','Non-Farm Employment Change':'الوظائف الأمريكية NFP','Nonfarm Payrolls':'الوظائف الأمريكية NFP','Federal Funds Rate':'قرار الفائدة الأمريكية','FOMC Statement':'بيان الفدرالي','FOMC Press Conference':'مؤتمر رئيس الفدرالي','Unemployment Rate':'نسبة البطالة'};
const num=v=>{ const x=parseFloat(String(v||'').replace(/[^0-9.\-]/g,'')); return isFinite(x)?x:null; };
// +1 = the dollar gets stronger (gold down), -1 = weaker (gold up), 0 = as expected
function effect(e){ const a=num(e.actual), f=num(e.forecast); if(a==null||f==null||a===f) return 0; const up=a>f; return /Unemployment|Jobless/i.test(e.title)? (up?-1:1) : (up?1:-1); }
function newsHtml(){
  const BIG=/Federal Funds|FOMC|Fed Chair|Non-?Farm Employment Change|Nonfarm Payrolls|CPI|PCE|PPI|Unemployment Rate/i, now=Date.now();
  const L=(IV.cal||[]).filter(x=>x.cur==='USD'&&+x.imp>=3&&BIG.test(x.title||'')&&!/ADP/i.test(x.title||''));
  const up=L.filter(x=>x.t>now).sort((a,b)=>a.t-b.t).slice(0,4), past=L.filter(x=>x.t<=now&&x.actual).sort((a,b)=>b.t-a.t).slice(0,2);
  if(!up.length&&!past.length) return '';
  const nm=x=>AR[x.title]||x.title;
  const left=t=>{ const h=(t-now)/36e5; return h<1?Math.max(1,Math.round(h*60))+' د':h<24?Math.round(h)+' س':Math.round(h/24)+' يوم'; };
  const row=(x,i)=>`<div class="ax-n" style="--i:${i}"><div class="ax-nt"><b class="num">${new Date(x.t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}</b><small>${hm(x.t).split(' ')[0]}</small></div><div class="ax-nb"><b>${nm(x)}</b><small>متوقع ${x.forecast||'—'} · سابق ${x.previous||'—'}</small></div><span class="ax-cd">${left(x.t)}</span></div>`;
  const prow=(x,i)=>{ const e=effect(x); return `<div class="ax-n" style="--i:${i}"><div class="ax-nt done"><b class="num">${x.actual}</b><small>فعلي</small></div><div class="ax-nb"><b>${nm(x)}</b><small>متوقع ${x.forecast||'—'}</small></div><span class="ax-cd ${e>0?'s':e<0?'b':''}">${e>0?'ذهب ↘':e<0?'ذهب ↗':'—'}</span></div>`; };
  return `<div class="ax-sec"><h4>${I.news}<span>الأخبار الأمريكية</span></h4><div class="ax-g ax-nl">${up.map(row).join('')}${past.map(prow).join('')}</div></div>`;
}
const PL=[['قبل السعر','الأخبار أولاً: أعلى من المتوقع يعني دولار أقوى. بعدها اتجاه الدولار: صاعد = بيع الذهب بس، نازل = شراء بس.'],
 ['الدخول','شمعة كسر قوية تسكّر بعد قاع/قمة آخر 20 ساعة وتخلّي فراغ سعري. الشمعة اللي بعدها هي الأوردر. ننتظر رجوع السعر لحافته وانرفاضه، والأفضل أول لمسة.'],
 ['ممنوع','جلسة آسيا · 24 ساعة قبل خبر أمريكي قوي · العطل والسوق الخفيف · سحب السيولة لحاله ما يكفي.'],
 ['الوقف والهدف','الوقف خلف الأوردر · الهدف ضعفين الوقف · المخاطرة ثابتة واللوت حسب الوقف · التعزيز بس بعد خبر يأكد الاتجاه والوقف على الدخول.']];
const PLAN=`<div class="ax-sec"><details class="ax-g ax-pl"><summary><span>${I.block}</span><b>الخطة كاملة</b><i>⌄</i></summary>${PL.map((x,i)=>`<div class="ax-ps" style="--i:${i}"><span class="num">${i+1}</span><div><b>${x[0]}</b><p>${x[1]}</p></div></div>`).join('')}</details></div>`;
VIEWS.invest=function(){ const px=(S.price&&+S.price.XAU)||(IV.H.length?IV.H[IV.H.length-1].c:null);
  const B=IV.H.slice(-48), chp=px&&B.length?(px-B[0].o)/B[0].o*100:null;
  return `<section class="ax"><span class="ax-bl a"></span><span class="ax-bl b"></span><span class="ax-bl c"></span>
    <div class="ax-g ax-hero"><div class="ax-ht"><span class="ax-logo">${LOGO}</span><div class="ax-tt"><b>تداول استثمار</b><small><i class="ax-live"></i>XAU/USD · H1</small></div>
      <div class="ax-px"><b class="num" data-live="XAU" data-kind="raw">${px?px.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}):'—'}</b>${chp!=null?`<small class="${chp>=0?'b':'s'}" dir="ltr">${chp>=0?'▲':'▼'} ${Math.abs(chp).toFixed(2)}% · 48h</small>`:''}</div></div>${chart()}</div>
    ${ivHtml()}${newsHtml()}${PLAN}<p class="ax-note">تحليل من الشموع المغلقة والأخبار، وليس ضماناً للربح.</p></section>`; };
AFTER.invest=function(){ if(!IV.H.length||Date.now()-IV.at>60000) ivLoad(); };
setInterval(()=>{ if(!document.hidden&&S.route==='invest') ivLoad(); },60000);
ROUTES.push({id:'invest',name:'تداول استثمار',icon:'',hidden:true});
const tile=`<a class="hm-tile" href="#invest"><span class="hm-ic" style="display:grid;place-items:center;background:none">${LOGO.replace('width="44" height="44"','width="48" height="48"')}</span><span class="hm-tx"><b>تداول استثمار</b><small>خطة الذهب · الشروط خطوة بخطوة</small></span></a>`;
VIEWS.home=(function(prev){ return function(){ const h=prev(); return h.includes('class="hm-tile"')? h.replace('<a class="hm-tile"', tile+'<a class="hm-tile"') : h.replace('<div class="screen">','<div class="screen">'+tile); }; })(VIEWS.home);
VIEWS.more=(function(prev){ return function(){ const h=prev(); return h.replace('<div class="tilegrid">','<div class="tilegrid"><a class="mtile" href="#invest" style="--tc:#d4af37"><span class="mti">'+LOGO.replace('width="44" height="44"','width="26" height="26"')+'</span><b>تداول استثمار</b><span class="label">خطة الذهب</span></a>'); }; })(VIEWS.more);
});

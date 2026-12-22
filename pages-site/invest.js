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
const ICO_OK='<svg viewBox="0 0 16 16" width="14" height="14"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>', ICO_NO='<svg viewBox="0 0 16 16" width="12" height="12"><path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
const SH=['الدولار','الأخبار','شمعة الكسر','الفراغ السعري','الأوردر','الجلسة'];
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
function ivHtml(){
  if(!IV.H.length) return `<p class="m9-note">${IV.err||'جاري التحميل…'}</p>`;
  const P=evalPlan(), O=outlookData(), ob=P.ob, n=P.C.filter(c=>c.ok).length;
  let now;
  if(P.all&&ob&&!(ob.entT&&!ob.entry)){ const sell=ob.d<0, edge=sell?ob.zL:ob.zH, stop=sell?ob.zH+0.3*ob.atr:ob.zL-0.3*ob.atr, tp=edge+(edge-stop)*2;
    now=`<div class="h3-card ${sell?'sell':'buy'} m9-in"><div class="h3-sh"><span class="h3-dir">${sell?'▼':'▲'}</span><div><b>${sell?'بيع':'شراء'} الذهب</b><small>${P.first?'أول لمسة للأوردر':'لمس الأوردر '+ob.touches+' مرة'}</small></div><span class="h3-st ${ob.entry?'live':'wait'}"><i></i>${ob.entry?'ادخل الآن':'ننتظر الدخول'}</span></div>
      <div class="h3-lv"><div><small>الوقف</small><b class="num dn2">${f2(stop)}</b></div><div class="en"><small>الدخول</small><b class="num">${f2(edge)}</b></div><div><small>الهدف</small><b class="num up2">${f2(tp)}</b></div></div></div>`; }
  else now=`<div class="h3-card m9-in"><div class="h3-empty"><span class="h3-radar"><i></i><i></i><i></i></span><b>${P.all&&ob?'الدخول صار · ننتظر الفرصة القادمة':'ننتظر الفرصة القادمة'}</b><p>تحقق <b class="num">${n}</b> من ${P.C.length} شروط</p><div class="iv-steps">${P.C.map((c,i)=>`<i class="${c.ok?'on':''}" style="--i:${i}"></i>`).join('')}</div></div></div>`;
  const conds=`<div class="iv-tl">${P.C.map((c,i)=>`<div class="iv-st ${c.ok?'ok':'no'} m9-in" style="animation-delay:${(i*.05).toFixed(2)}s"><span class="iv-dotc">${c.ok?ICO_OK:ICO_NO}</span><div class="iv-sb"><div class="iv-sr"><em class="num">0${i+1}</em><b>${SH[i]}</b><span class="iv-pill">${c.ok?'تحقق':'غير متحقق'}</span></div><small>${c.d}</small></div></div>`).join('')}</div>`;
  let out='';
  if(O){ const ev=O.ev, sell=O.bias<0, buy=O.bias>0;
    out=`<h3 class="m9-h">قراءتي للذهب</h3><div class="h3-card ${sell?'sell':buy?'buy':''} m9-in"><div class="h3-sh"><span class="h3-dir">${sell?'▼':buy?'▲':'◆'}</span><div><b>${sell?'الأرجح نزول':buy?'الأرجح صعود':'بدون اتجاه'}</b><small>الدولار ${O.usd>0?'صاعد':O.usd<0?'نازل':'محايد'} · الترند اليومي ${O.gold>0?'صاعد':O.gold<0?'نازل':'محايد'}</small></div><span class="h3-st wait">${Math.abs(O.score)===2?'قوي':'متوسط'}</span></div>
      <div class="h3-lv"><div><small>دعم</small><b class="num dn2">${f2(O.S1)}</b></div><div class="en"><small>السعر</small><b class="num">${f2(O.px)}</b></div><div><small>مقاومة</small><b class="num up2">${f2(O.R1)}</b></div></div>
      ${O.S1&&O.R1?`<div class="iv-rng"><div><i style="--p:${Math.max(3,Math.min(97,(O.px-O.S1)/(O.R1-O.S1)*100)).toFixed(1)}%"></i></div><span>أقرب للدعم بـ <b class="num">${(O.px-O.S1).toFixed(1)}</b>$ · للمقاومة <b class="num">${(O.R1-O.px).toFixed(1)}</b>$</span></div>`:''}</div>
    ${ev?`<div class="m9-list">
      <div class="m9-tr m9-in"><span class="m9-side sell">▼</span><div class="m9-mid"><b>أعلى من المتوقع ${ev.forecast?'('+ev.forecast+')':''}</b><small>الدولار يقوى · الذهب ينزل</small></div><div class="m9-res loss"><b class="num">${f2(O.S1)}</b><small>هدف</small></div></div>
      <div class="m9-tr m9-in" style="animation-delay:.04s"><span class="m9-side">◆</span><div class="m9-mid"><b>مثل المتوقع</b><small>يكمل ${sell?'نزول':buy?'صعود':'تذبذب'} بهدوء</small></div><div class="m9-res be"><b>هادئ</b></div></div>
      <div class="m9-tr m9-in" style="animation-delay:.08s"><span class="m9-side buy">▲</span><div class="m9-mid"><b>أقل من المتوقع</b><small>الدولار يضعف · ${sell?'نوقف البيع':'فرصة شراء'}</small></div><div class="m9-res win"><b class="num">${f2(O.R1)}</b><small>هدف</small></div></div></div>`:''}`; }
  return `<h3 class="m9-h">الصفقة الآن</h3>${now}<h3 class="m9-h">الشروط</h3>${conds}${out}`;
}

// the news: big US events (coming and released) with what the result means for the dollar and gold
const AR={'Core PCE Price Index m/m':'التضخم الأساسي PCE (شهري)','Core PCE Price Index y/y':'التضخم الأساسي PCE (سنوي)','CPI m/m':'التضخم CPI (شهري)','CPI y/y':'التضخم CPI (سنوي)','Core CPI m/m':'التضخم الأساسي CPI (شهري)',
  'PPI m/m':'أسعار المنتجين PPI (شهري)','Core PPI m/m':'أسعار المنتجين الأساسي PPI','Non-Farm Employment Change':'الوظائف الأمريكية NFP','Nonfarm Payrolls':'الوظائف الأمريكية NFP','Federal Funds Rate':'قرار الفائدة الأمريكية','FOMC Statement':'بيان الفدرالي','FOMC Press Conference':'مؤتمر رئيس الفدرالي','Unemployment Rate':'نسبة البطالة'};
const num=v=>{ const x=parseFloat(String(v||'').replace(/[^0-9.\-]/g,'')); return isFinite(x)?x:null; };
// +1 = the dollar gets stronger (gold down), -1 = weaker (gold up), 0 = as expected
function effect(e){ const a=num(e.actual), f=num(e.forecast); if(a==null||f==null||a===f) return 0; const up=a>f; return /Unemployment|Jobless/i.test(e.title)? (up?-1:1) : (up?1:-1); }
function newsHtml(){
  const BIG=/Federal Funds|FOMC|Fed Chair|Non-?Farm Employment Change|Nonfarm Payrolls|CPI|PCE|PPI|Unemployment Rate/i, now=Date.now();
  const L=(IV.cal||[]).filter(x=>x.cur==='USD'&&+x.imp>=3&&BIG.test(x.title||'')&&!/ADP/i.test(x.title||''));
  const up=L.filter(x=>x.t>now).sort((a,b)=>a.t-b.t).slice(0,5), past=L.filter(x=>x.t<=now&&x.actual).sort((a,b)=>b.t-a.t).slice(0,3);
  if(!up.length&&!past.length) return '';
  const nm=x=>AR[x.title]||x.title;
  const left=t=>{ const h=(t-now)/36e5; return h<1?'بعد '+Math.max(1,Math.round(h*60))+' دقيقة':h<24?'بعد '+Math.round(h)+' ساعة':'بعد '+Math.round(h/24)+' يوم'; };
  const row=(x,i)=>`<div class="m9-tr m9-in" style="animation-delay:${i*.04}s"><span class="m9-side">${new Date(x.t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}</span><div class="m9-mid"><b>${nm(x)}</b><small>${hm(x.t).split(' ')[0]} · المتوقع ${x.forecast||'—'} · السابق ${x.previous||'—'}</small></div><div class="m9-res be"><b>${left(x.t).replace('بعد ','')}</b><small>باقي</small></div></div>`;
  const prow=(x,i)=>{ const e=effect(x); return `<div class="m9-tr m9-in"><span class="m9-side ${e>0?'sell':e<0?'buy':''}">${e>0?'▼':e<0?'▲':'◆'}</span><div class="m9-mid"><b>${nm(x)}</b><small>الفعلي ${x.actual} · المتوقع ${x.forecast||'—'}</small></div><div class="m9-res ${e>0?'loss':e<0?'win':'be'}"><b>${e>0?'ذهب ↓':e<0?'ذهب ↑':'—'}</b></div></div>`; };
  return `<h3 class="m9-h">الأخبار</h3>${up.length?`<div class="m9-list">${up.map(row).join('')}</div>`:''}${past.length?`<div class="m9-list">${past.map(prow).join('')}</div>`:''}`;
}
const PL=[['قبل السعر','الأخبار أولاً: أعلى من المتوقع يعني دولار أقوى. بعدها اتجاه الدولار: صاعد = بيع الذهب بس، نازل = شراء بس.'],
 ['الدخول','شمعة كسر قوية تسكّر بعد قاع/قمة آخر 20 ساعة وتخلّي فراغ سعري. الشمعة اللي بعدها هي الأوردر. ننتظر رجوع السعر لحافته وانرفاضه، والأفضل أول لمسة.'],
 ['ممنوع','جلسة آسيا · 24 ساعة قبل خبر أمريكي قوي · العطل والسوق الخفيف · سحب السيولة لحاله ما يكفي.'],
 ['الوقف والهدف','الوقف خلف الأوردر · الهدف ضعفين الوقف · المخاطرة ثابتة واللوت حسب الوقف · التعزيز بس بعد خبر يأكد الاتجاه والوقف على الدخول.']];
const PLAN=`<h3 class="m9-h">الخطة</h3><div class="iv-plan">${PL.map((x,i)=>`<div class="iv-pc m9-in" style="animation-delay:${i*.05}s"><span class="num">${i+1}</span><div><b>${x[0]}</b><p>${x[1]}</p></div></div>`).join('')}</div>`;
function spark(){ const B=IV.H.slice(-24); if(B.length<5) return ''; const c=B.map(b=>b.c), lo=Math.min(...c), hi=Math.max(...c), r=hi-lo||1;
  const pts=c.map((v,i)=>`${(i/(c.length-1)*200).toFixed(1)},${(38-(v-lo)/r*34).toFixed(1)}`).join(' '), up=c[c.length-1]>=c[0];
  return `<svg class="iv-spark ${up?'u':'d'}" viewBox="0 0 200 40" preserveAspectRatio="none"><defs><linearGradient id="ivsg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".35"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><polygon points="0,40 ${pts} 200,40" fill="url(#ivsg)"/><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" class="ln"/></svg>`; }
VIEWS.invest=function(){ const px=(S.price&&+S.price.XAU)||(IV.H.length?IV.H[IV.H.length-1].c:null);
  const B=IV.H.slice(-24), ch=px&&B.length?px-B[0].o:null, chp=ch!=null?ch/B[0].o*100:null;
  return `<section class="m9 iv-page"><div class="m9-hero iv-hero">${spark()}<span class="m9-emb">${ICON.replace(/width="48" height="48"/,'width="52" height="52"')}</span><div><b>تداول استثمار</b><small><span class="hm-live"></span> مباشر · الذهب · H1</small></div>
    <div class="m9-px"><b class="num" data-live="XAU" data-kind="raw">${px?px.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}):'—'}</b>${ch!=null?`<span class="iv-chg ${ch>=0?'u':'d'}" dir="ltr">${ch>=0?'▲':'▼'} ${Math.abs(chp).toFixed(2)}% · 24h</span>`:'<small>السعر الآن</small>'}</div></div>
    ${ivHtml()}${newsHtml()}${PLAN}<p class="m9-note">تحليل من الشموع المغلقة والأخبار، وليس ضماناً للربح.</p></section>`; };
AFTER.invest=function(){ if(!IV.H.length||Date.now()-IV.at>60000) ivLoad(); };
setInterval(()=>{ if(!document.hidden&&S.route==='invest') ivLoad(); },60000);
ROUTES.push({id:'invest',name:'تداول استثمار',icon:'',hidden:true});
const ICON=`<svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true"><rect x="1" y="1" width="46" height="46" rx="14" fill="#14100a" stroke="#d4af37" stroke-width="1.5"/><path d="M12 32l7-7 5 4 11-12" fill="none" stroke="#d4af37" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 17h5v5" fill="none" stroke="#d4af37" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 37h20" stroke="#d4af37" stroke-width="1.6" stroke-linecap="round" opacity=".5"/></svg>`;
const tile=`<a class="hm-tile" href="#invest"><span class="hm-ic" style="display:grid;place-items:center;background:none">${ICON}</span><span class="hm-tx"><b>تداول استثمار</b><small>خطة الذهب · الشروط خطوة بخطوة</small></span></a>`;
VIEWS.home=(function(prev){ return function(){ const h=prev(); return h.includes('class="hm-tile"')? h.replace('<a class="hm-tile"', tile+'<a class="hm-tile"') : h.replace('<div class="screen">','<div class="screen">'+tile); }; })(VIEWS.home);
VIEWS.more=(function(prev){ return function(){ const h=prev(); return h.replace('<div class="tilegrid">','<div class="tilegrid"><a class="mtile" href="#invest" style="--tc:#d4af37"><span class="mti">'+ICON.replace(/width="48" height="48"/,'width="26" height="26"')+'</span><b>تداول استثمار</b><span class="label">خطة الذهب</span></a>'); }; })(VIEWS.more);
});

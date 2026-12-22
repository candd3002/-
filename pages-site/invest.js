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
  let sig;
  if(P.all&&ob&&!(ob.entT&&!ob.entry)){ const sell=ob.d<0, edge=sell?ob.zL:ob.zH, stop=sell?ob.zH+0.3*ob.atr:ob.zL-0.3*ob.atr, tp=edge+(edge-stop)*2;
    sig=`<div class="ix-sig go ${sell?'s':'b'}"><div class="ix-row"><span class="ix-dir">${sell?'▼':'▲'}</span><b>${sell?'بيع':'شراء'} الذهب</b><span class="ix-chip live"><i></i>${ob.entry?'ادخل الآن':'ننتظر الدخول'}</span></div>
      <div class="ix-lv"><div><small>الوقف</small><b class="num dn2">${f2(stop)}</b></div><div class="en"><small>الدخول</small><b class="num">${f2(edge)}</b></div><div><small>الهدف</small><b class="num up2">${f2(tp)}</b></div></div></div>`; }
  else { const miss=P.C.map((c,i)=>c.ok?null:SH[i]).filter(Boolean), L=2*Math.PI*20;
    sig=`<div class="ix-sig"><div class="ix-ring"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="20" class="bg"/><circle cx="24" cy="24" r="20" class="fg" style="--L:${L.toFixed(1)};--o:${(L*(1-n/P.C.length)).toFixed(1)}"/></svg><b class="num" dir="ltr">${n}<small>/${P.C.length}</small></b></div>
      <div class="ix-st"><b>${P.all&&ob?'الدخول صار · ننتظر الفرصة القادمة':'لا دخول الآن'}</b><small>${miss.length?'باقي: '+miss.join(' · '):'كل الشروط تحققت'}</small></div></div>`; }
  const grid=`<div class="ix-card"><div class="ix-h">الشروط</div><div class="ix-cl">${P.C.map((c,i)=>`<div class="ix-ci ${c.ok?'ok':'no'}" style="--i:${i}"><span>${c.ok?ICO_OK:ICO_NO}</span><div><b>${SH[i]}</b><small>${c.d}</small></div></div>`).join('')}</div></div>`;
  let out='';
  if(O){ const ev=O.ev, sell=O.bias<0, buy=O.bias>0, pp=O.S1&&O.R1?Math.max(3,Math.min(97,(O.px-O.S1)/(O.R1-O.S1)*100)):50;
    out=`<div class="ix-card"><div class="ix-h">قراءتي للذهب <span class="ix-chip ${sell?'d':buy?'u':''}">${sell?'▼ نزول':buy?'▲ صعود':'محايد'} · ${Math.abs(O.score)===2?'قوي':'متوسط'}</span></div>
      <div class="ix-why">الدولار <b class="${O.usd>0?'up2':O.usd<0?'dn2':''}">${O.usd>0?'صاعد':O.usd<0?'نازل':'محايد'}</b> · ترند الذهب اليومي <b class="${O.gold>0?'up2':O.gold<0?'dn2':''}">${O.gold>0?'صاعد':O.gold<0?'نازل':'محايد'}</b></div>
      <div class="ix-rng"><span class="num dn2">${f2(O.S1)}</span><div><i style="--p:${pp.toFixed(1)}%"></i></div><span class="num up2">${f2(O.R1)}</span></div>
      ${ev?`<div class="ix-ev"><b>${AR[ev.title]||ev.title}</b><small>${hm(ev.t)} · المتوقع ${ev.forecast||'—'} · السابق ${ev.previous||'—'}</small></div>
      <div class="ix-tb"><div class="d"><span>▼</span><b>أعلى من المتوقع</b><em class="num">${f2(O.S1)}</em></div><div><span>◆</span><b>مثل المتوقع · ${sell?'نزول هادئ':buy?'صعود هادئ':'تذبذب'}</b><em>—</em></div><div class="u"><span>▲</span><b>أقل من المتوقع</b><em class="num">${f2(O.R1)}</em></div></div>`:''}</div>`; }
  return sig+grid+out;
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
  const row=x=>`<div class="ix-nr"><span class="num">${new Date(x.t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}</span><div><b>${nm(x)}</b><small>${hm(x.t).split(' ')[0]} · متوقع ${x.forecast||'—'} · سابق ${x.previous||'—'}</small></div><em>${left(x.t).replace('بعد ','')}</em></div>`;
  const prow=x=>{ const e=effect(x); return `<div class="ix-nr"><span class="num">${x.actual}</span><div><b>${nm(x)}</b><small>متوقع ${x.forecast||'—'}</small></div><em class="${e>0?'dn2':e<0?'up2':''}">${e>0?'ذهب ▼':e<0?'ذهب ▲':'—'}</em></div>`; };
  return `<div class="ix-card"><div class="ix-h">الأخبار</div>${up.map(row).join('')}${past.map(prow).join('')}</div>`;
}
const PL=[['قبل السعر','الأخبار أولاً: أعلى من المتوقع يعني دولار أقوى. بعدها اتجاه الدولار: صاعد = بيع الذهب بس، نازل = شراء بس.'],
 ['الدخول','شمعة كسر قوية تسكّر بعد قاع/قمة آخر 20 ساعة وتخلّي فراغ سعري. الشمعة اللي بعدها هي الأوردر. ننتظر رجوع السعر لحافته وانرفاضه، والأفضل أول لمسة.'],
 ['ممنوع','جلسة آسيا · 24 ساعة قبل خبر أمريكي قوي · العطل والسوق الخفيف · سحب السيولة لحاله ما يكفي.'],
 ['الوقف والهدف','الوقف خلف الأوردر · الهدف ضعفين الوقف · المخاطرة ثابتة واللوت حسب الوقف · التعزيز بس بعد خبر يأكد الاتجاه والوقف على الدخول.']];
const PLAN=`<div class="ix-card"><details><summary class="ix-h">الخطة <span>⌄</span></summary>${PL.map((x,i)=>`<div class="ix-pl"><span class="num">${i+1}</span><div><b>${x[0]}</b> ${x[1]}</div></div>`).join('')}</details></div>`;
function spark(){ const B=IV.H.slice(-48); if(B.length<5) return ''; const c=B.map(b=>b.c), lo=Math.min(...B.map(b=>b.l)), hi=Math.max(...B.map(b=>b.h)), r=hi-lo||1;
  const X=i=>(i/(c.length-1)*300).toFixed(1), Y=v=>(6+(hi-v)/r*78).toFixed(1);
  const pts=c.map((v,i)=>X(i)+','+Y(v)).join(' '), up=c[c.length-1]>=c[0], lx=X(c.length-1), ly=Y(c[c.length-1]);
  return `<svg class="ix-chart ${up?'u':'d'}" viewBox="0 0 300 90" preserveAspectRatio="none"><defs><linearGradient id="ixg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8c468" stop-opacity=".35"/><stop offset="1" stop-color="#e8c468" stop-opacity="0"/></linearGradient></defs>
    <line x1="0" x2="300" y1="${Y(hi)}" y2="${Y(hi)}" class="gl"/><line x1="0" x2="300" y1="${Y(lo)}" y2="${Y(lo)}" class="gl"/>
    <polygon points="0,90 ${pts} 300,90" fill="url(#ixg)" class="ar"/><polyline points="${pts}" class="ln" vector-effect="non-scaling-stroke"/><circle cx="${lx}" cy="${ly}" r="3" class="dt"/></svg>`; }
VIEWS.invest=function(){ const px=(S.price&&+S.price.XAU)||(IV.H.length?IV.H[IV.H.length-1].c:null);
  const B=IV.H.slice(-48), chp=px&&B.length?(px-B[0].o)/B[0].o*100:null;
  return `<section class="ix">
    <div class="ix-hero"><div class="ix-top"><span class="ix-ic">${ICON.replace(/width="48" height="48"/,'width="34" height="34"')}</span><div class="ix-tt"><b>تداول استثمار</b><small><span class="hm-live"></span> XAU/USD · H1</small></div>
      <div class="ix-px"><b class="num" data-live="XAU" data-kind="raw">${px?px.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}):'—'}</b>${chp!=null?`<small class="ix-ch ${chp>=0?'u':'d'}" dir="ltr">${chp>=0?'▲':'▼'} ${Math.abs(chp).toFixed(2)}%</small>`:''}</div></div>${spark()}</div>
    ${ivHtml()}${newsHtml()}${PLAN}<p class="ix-note">تحليل من الشموع المغلقة والأخبار، وليس ضماناً للربح.</p></section>`; };
AFTER.invest=function(){ if(!IV.H.length||Date.now()-IV.at>60000) ivLoad(); };
setInterval(()=>{ if(!document.hidden&&S.route==='invest') ivLoad(); },60000);
ROUTES.push({id:'invest',name:'تداول استثمار',icon:'',hidden:true});
const ICON=`<svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true"><rect x="1" y="1" width="46" height="46" rx="14" fill="#14100a" stroke="#d4af37" stroke-width="1.5"/><path d="M12 32l7-7 5 4 11-12" fill="none" stroke="#d4af37" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 17h5v5" fill="none" stroke="#d4af37" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 37h20" stroke="#d4af37" stroke-width="1.6" stroke-linecap="round" opacity=".5"/></svg>`;
const tile=`<a class="hm-tile" href="#invest"><span class="hm-ic" style="display:grid;place-items:center;background:none">${ICON}</span><span class="hm-tx"><b>تداول استثمار</b><small>خطة الذهب · الشروط خطوة بخطوة</small></span></a>`;
VIEWS.home=(function(prev){ return function(){ const h=prev(); return h.includes('class="hm-tile"')? h.replace('<a class="hm-tile"', tile+'<a class="hm-tile"') : h.replace('<div class="screen">','<div class="screen">'+tile); }; })(VIEWS.home);
VIEWS.more=(function(prev){ return function(){ const h=prev(); return h.replace('<div class="tilegrid">','<div class="tilegrid"><a class="mtile" href="#invest" style="--tc:#d4af37"><span class="mti">'+ICON.replace(/width="48" height="48"/,'width="26" height="26"')+'</span><b>تداول استثمار</b><span class="label">خطة الذهب</span></a>'); }; })(VIEWS.more);
});

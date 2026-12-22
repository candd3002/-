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

function ivHtml(){
  if(!IV.H.length) return `<div class="iv-card"><p class="iv-muted">${IV.err||'جارٍ التحميل…'}</p></div>`;
  const P=evalPlan(), ob=P.ob, n=P.C.filter(c=>c.ok).length;
  let st;
  if(P.all&&ob&&ob.entT&&!ob.entry) st=`<div class="iv-st wait"><b>الدخول صار</b><span>السعر رجع للأوردر وانرفض ساعة ${hm(ob.entT)} · ننتظر كسر جديد</span></div>`;
  else if(P.all&&ob){ const sell=ob.d<0, edge=sell?ob.zL:ob.zH, stop=sell?ob.zH+0.3*ob.atr:ob.zL-0.3*ob.atr;
    st=`<div class="iv-st go"><b>${ob.entry?'✅ تحققت شروط الدخول الآن':'⏳ ننتظر الدخول'}</b>
      <span>${sell?'بيع':'شراء'} عند رجوع السعر لـ <b class="num">${f2(edge)}</b> وإغلاق شمعة ساعة ${sell?'تحته':'فوقه'}</span>
      <span>الوقف ${sell?'فوق':'تحت'} الأوردر: <b class="num">${f2(stop)}</b> · الهدف ضعفين الوقف</span>
      <span class="iv-muted">${P.first?'أول لمسة للأوردر':'السعر لمس الأوردر '+ob.touches+' مرة قبل · أضعف'}</span></div>`; }
  else st=`<div class="iv-st wait"><b>لا دخول الآن</b><span>تحقق ${n} من ${P.C.length} شروط</span></div>`;
  const rows=P.C.map((c,i)=>`<li class="${c.ok?'ok':'no'}" style="--i:${i}"><i>${c.ok?'✓':'✗'}</i><div><b>${c.k}</b><small>${c.d}</small></div></li>`).join('');
  const pc=n/P.C.length, R=34, L=2*Math.PI*R;
  const ring=`<div class="iv-ring ${P.all?'full':''}"><svg viewBox="0 0 80 80"><defs><linearGradient id="ivg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7e39b"/><stop offset="1" stop-color="#b8892b"/></linearGradient></defs><circle cx="40" cy="40" r="${R}" class="bg"/><circle cx="40" cy="40" r="${R}" class="fg" style="--L:${L.toFixed(1)};--off:${(L*(1-pc)).toFixed(1)}"/></svg><span><b class="num">${n}</b><small>من ${P.C.length}</small></span></div>`;
  const last=P.last?`<p class="iv-muted">آخر خبر أمريكي قوي: ${AR[P.last.title]||P.last.title} · الفعلي ${P.last.actual} · المتوقع ${P.last.forecast||'—'}</p>`:'';
  return `<div class="iv-top">${ring}${st}</div><div class="iv-card iv-in" style="--d:.15s"><h3>الشروط</h3><ul class="iv-list">${rows}</ul>${last}</div>`;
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
  const row=(x,i)=>`<li style="--i:${i}"><span class="iv-nt"><b class="num">${new Date(x.t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}</b><small>${hm(x.t).split(' ')[0]}</small></span><div><b>${nm(x)}</b><small>المتوقع ${x.forecast||'—'} · السابق ${x.previous||'—'}</small></div><em class="iv-left">${left(x.t)}</em></li>`;
  const prow=(x,i)=>{ const e=effect(x); return `<li style="--i:${i}"><span class="iv-nt"><b class="num">${x.actual}</b><small>الفعلي</small></span><div><b>${nm(x)}</b><small>المتوقع ${x.forecast||'—'} · ${hm(x.t)}</small></div><em class="iv-eff ${e>0?'dn':e<0?'up':''}">${e>0?'دولار ↑ · ذهب ↓':e<0?'دولار ↓ · ذهب ↑':'مثل المتوقع'}</em></li>`; };
  return `<div class="iv-card iv-in iv-news" style="--d:.22s"><h3>📰 الأخبار</h3>
    ${up.length?`<p class="iv-sub">القادمة</p><ul class="iv-nl">${up.map(row).join('')}</ul>`:''}
    ${past.length?`<p class="iv-sub">آخر النتائج</p><ul class="iv-nl">${past.map(prow).join('')}</ul>`:''}
    <p class="iv-muted">أعلى من المتوقع بالتضخم أو الوظائف = الدولار يقوى والذهب يضعف · ما في دخول قبل الخبر بـ 24 ساعة</p></div>`;
}

// my reading: dollar + gold daily trend + the next big US release -> the likely direction and the levels for each result
function outlookHtml(){
  const D=IV.D||[], E=IV.E||[]; if(D.length<60||E.length<60) return '';
  const c=D.map(b=>b.c), g20=ema(c,20), g50=ema(c,50), i=D.length-1, px=(S.price&&+S.price.XAU)||c[i];
  const gold=c[i]<g50[i]&&g20[i]<g20[i-5]?-1:c[i]>g50[i]&&g20[i]>g20[i-5]?1:0;
  const ec=E.map(b=>b.c), e20=ema(ec,20), e50=ema(ec,50), j=E.length-1, usd=ec[j]<e50[j]&&e20[j]<e20[j-5]?1:ec[j]>e50[j]&&e20[j]>e20[j-5]?-1:0;
  const score=gold-usd, bias=score<=-1?-1:score>=1?1:0, strong=Math.abs(score)===2;
  const last5=D.slice(-5), last20=D.slice(-20);
  const lv=a=>a.filter(v=>v>0).sort((x,y)=>x-y);
  const sup=lv([Math.min(...last5.map(b=>b.l)),Math.min(...last20.map(b=>b.l))]).filter(v=>v<px).reverse();
  const res=lv([Math.max(...last5.map(b=>b.h)),Math.max(...last20.map(b=>b.h))]).filter(v=>v>px);
  const BIG=/Federal Funds|FOMC|Non-?Farm Employment Change|Nonfarm Payrolls|CPI|PCE|PPI/i, now=Date.now();
  const ev=(IV.cal||[]).filter(x=>x.cur==='USD'&&+x.imp>=3&&BIG.test(x.title||'')&&!/ADP/i.test(x.title||'')&&x.t>now).sort((a,b)=>a.t-b.t)[0];
  const f=num(ev&&ev.forecast), pv=num(ev&&ev.previous);
  const exp=ev&&f!=null&&pv!=null?(f>pv?'السوق يتوقع رقم أعلى من السابق ← ضغط على الذهب':f<pv?'السوق يتوقع رقم أقل من السابق ← دعم للذهب':'السوق يتوقع نفس الرقم السابق'):'';
  const S1=sup[0], S2=sup[1], R1=res[0], R2=res[1];
  const head=bias<0?`<b class="dn2">↓ الأرجح نزول</b>`:bias>0?`<b class="up2">↑ الأرجح صعود</b>`:`<b>↔ بدون اتجاه واضح</b>`;
  const why=[usd>0?'الدولار صاعد':usd<0?'الدولار نازل':'الدولار محايد', gold<0?'الذهب تحت متوسط 50 يوم ونازل':gold>0?'الذهب فوق متوسط 50 يوم وصاعد':'الذهب بدون اتجاه يومي'];
  const hl=(IV.news||[]).filter(x=>/gold|xau|\bfed\b|fomc|pce|cpi|treasury|yields|us dollar|greenback/i.test(x.title||'')).slice(0,2);
  return `<div class="iv-card iv-in iv-out" style="--d:.18s"><h3>🔮 قراءتي للذهب</h3>
    <div class="iv-bias ${bias<0?'dn':bias>0?'up':''}">${head}<small>${strong?'قوة: عالية':'قوة: متوسطة'} · ${why.join(' · ')}</small></div>
    ${ev?`<p class="iv-sub">الخبر القادم: ${AR[ev.title]||ev.title} · ${hm(ev.t)}</p><p class="iv-exp">${exp} (المتوقع ${ev.forecast||'—'} · السابق ${ev.previous||'—'})</p>
    <ul class="iv-sc">
      <li class="dn"><b>أعلى من المتوقع</b><span>الدولار يقوى ← الذهب ينزل${S1?' نحو <b class="num">'+f2(S1)+'</b>':''}${S2?' ثم <b class="num">'+f2(S2)+'</b>':''}${bias<0?' · فرصة بيع بعد الخبر':''}</span></li>
      <li class="eq"><b>مثل المتوقع</b><span>الاتجاه الحالي يكمل ${bias<0?'نزول':bias>0?'صعود':'بتذبذب'} بهدوء</span></li>
      <li class="up"><b>أقل من المتوقع</b><span>الدولار يضعف ← الذهب يرتد${R1?' نحو <b class="num">'+f2(R1)+'</b>':''}${R2?' ثم <b class="num">'+f2(R2)+'</b>':''}${bias<0?' · نوقف البيع':''}</span></li>
    </ul>`:''}
    <p class="iv-muted">المستويات: دعم ${S1?f2(S1):'—'}${S2?' / '+f2(S2):''} · مقاومة ${R1?f2(R1):'—'}${R2?' / '+f2(R2):''} · السعر ${f2(px)}</p>
    ${hl.length?`<p class="iv-sub">عناوين</p>${hl.map(x=>`<p class="iv-hl">• ${x.title}</p>`).join('')}`:''}
    <p class="iv-muted">توقع من البيانات، مو ضمان.</p></div>`;
}
const PLAN=`<div class="iv-card iv-in" style="--d:.3s"><details><summary><b>الخطة</b></summary><ol class="iv-plan">
 <li><b>قبل السعر:</b> الأخبار أولاً، إذا طلعت أعلى من المتوقع يقوى الدولار. بعدها اتجاه الدولار: صاعد = بيع الذهب بس، نازل = شراء بس. ممنوع عكس الدولار.</li>
 <li><b>الدخول:</b> شمعة كسر قوية (جسمها ضعفين الحركة المعتادة أو أكثر) تسكّر بعد قاع/قمة آخر 20 ساعة وتخلّي فراغ سعري. الشمعة اللي بعدها هي الأوردر. السعر يرجع لحافة الأوردر وينرفض ويسكّر برّاها، ويفضّل أول لمسة.</li>
 <li><b>ممنوع:</b> جلسة آسيا · 24 ساعة قبل خبر أمريكي قوي · العطل والسوق الخفيف · سحب السيولة لحاله ما يكفي.</li>
 <li><b>الوقف والهدف:</b> الوقف فوق/تحت الأوردر · الهدف ضعفين الوقف · اللوت حسب الوقف والمخاطرة ثابتة · التعزيز بس بعد خبر يأكد الاتجاه والوقف على الدخول.</li>
</ol></details></div>`;
VIEWS.invest=function(){ return `<section class="screen iv-page"><div class="iv-head iv-in"><span class="iv-hic">${ICON}</span><div><h2>تداول استثمار</h2><small>الذهب · فريم الساعة · <i class="iv-dot"></i> مباشر</small></div></div><div id="ivBody">${ivHtml()}</div>${outlookHtml()}${newsHtml()}${PLAN}
  <p class="iv-muted">تحليل من الشموع المغلقة والتقويم الاقتصادي. ما في ربح مضمون.</p></section>`; };
AFTER.invest=function(){ if(!IV.H.length||Date.now()-IV.at>60000) ivLoad(); };
setInterval(()=>{ if(!document.hidden&&S.route==='invest') ivLoad(); },60000);
ROUTES.push({id:'invest',name:'تداول استثمار',icon:'',hidden:true});
const ICON=`<svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true"><rect x="1" y="1" width="46" height="46" rx="14" fill="#14100a" stroke="#d4af37" stroke-width="1.5"/><path d="M12 32l7-7 5 4 11-12" fill="none" stroke="#d4af37" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 17h5v5" fill="none" stroke="#d4af37" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 37h20" stroke="#d4af37" stroke-width="1.6" stroke-linecap="round" opacity=".5"/></svg>`;
const tile=`<a class="hm-tile" href="#invest"><span class="hm-ic" style="display:grid;place-items:center;background:none">${ICON}</span><span class="hm-tx"><b>تداول استثمار</b><small>خطة الذهب · الشروط خطوة بخطوة</small></span></a>`;
VIEWS.home=(function(prev){ return function(){ const h=prev(); return h.includes('class="hm-tile"')? h.replace('<a class="hm-tile"', tile+'<a class="hm-tile"') : h.replace('<div class="screen">','<div class="screen">'+tile); }; })(VIEWS.home);
VIEWS.more=(function(prev){ return function(){ const h=prev(); return h.replace('<div class="tilegrid">','<div class="tilegrid"><a class="mtile" href="#invest" style="--tc:#d4af37"><span class="mti">'+ICON.replace(/width="48" height="48"/,'width="26" height="26"')+'</span><b>تداول استثمار</b><span class="label">خطة الذهب</span></a>'); }; })(VIEWS.more);
});

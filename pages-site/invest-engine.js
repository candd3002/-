/* تداول استثمار engine: the gold 1h plan checked on closed candles + the US calendar.
   Shared by the app page and the alert worker (notifications). Not a guarantee of results. */
(function(root){
const ema=(a,n)=>{ const k=2/(n+1); let e=a[0]; return a.map(x=>e=e+k*(x-e)); };
function atrs(B){ const out=[]; let A=0; B.forEach((b,i)=>{ const tr=i?Math.max(b.h-b.l,Math.abs(b.h-B[i-1].c),Math.abs(b.l-B[i-1].c)):b.h-b.l; A=i<14?(A*i+tr)/(i+1):A+(tr-A)/14; out.push(A); }); return out; }
const f2=v=>v==null||isNaN(v)?'—':(+v).toFixed(2);
const AR={'Core PCE Price Index m/m':'التضخم الأساسي PCE (شهري)','Core PCE Price Index y/y':'التضخم الأساسي PCE (سنوي)','CPI m/m':'التضخم CPI (شهري)','CPI y/y':'التضخم CPI (سنوي)','Core CPI m/m':'التضخم الأساسي CPI (شهري)',
  'PPI m/m':'أسعار المنتجين PPI (شهري)','Core PPI m/m':'أسعار المنتجين الأساسي PPI','Non-Farm Employment Change':'الوظائف الأمريكية NFP','Nonfarm Payrolls':'الوظائف الأمريكية NFP','Federal Funds Rate':'قرار الفائدة الأمريكية','FOMC Statement':'بيان الفدرالي','FOMC Press Conference':'مؤتمر رئيس الفدرالي','Unemployment Rate':'نسبة البطالة'};
// usd: +1 strong dollar, -1 weak, 0 none (daily EURUSD vs EMA50 and the EMA20 slope over 5 days)
function usdDir(E){ if(!E||E.length<60) return 0; const c=E.map(b=>b.c), e20=ema(c,20), e50=ema(c,50), i=E.length-1;
  return c[i]<e50[i]&&e20[i]<e20[i-5]?1:c[i]>e50[i]&&e20[i]>e20[i-5]?-1:0; }
// the whole plan, evaluated at time now. hm(t) formats a time for the texts.
function evalPlan(H,E,cal,now,hm){
  H=H||[]; now=now||Date.now(); hm=hm||(t=>new Date(t).toISOString().slice(11,16)); const C=[];
  // 1) dollar direction (daily EURUSD, inverse of the dollar)
  const dir=-usdDir(E);
  C.push({ok:dir!==0, k:'اتجاه الدولار يحدد الصفقة', d: dir<0?'الدولار صاعد ← بيع الذهب بس':dir>0?'الدولار نازل ← شراء الذهب بس':'الدولار بدون اتجاه واضح ← لا صفقات'});
  // 2) no strong US news in the next 24 h
  const BIG=/Federal Funds|FOMC|Fed Chair|Non-?Farm Employment Change|Nonfarm Payrolls|CPI|PCE|PPI/i;
  const usd=(cal||[]).filter(x=>x.cur==='USD'&&+x.imp>=3&&BIG.test(x.title||'')&&!/ADP/i.test(x.title||''));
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
  const uh=new Date(now).getUTCHours(), wd=new Date(now).getUTCDay();
  C.push({ok:uh>=7&&wd!==6&&wd!==0, k:'مو جلسة آسيا', d: uh<7?'آسيا الآن · الدخول بعد افتتاح لندن':'لندن / نيويورك'});
  const all=C.every(c=>c.ok);
  return {C,all,dir,ob,last,first:ob?ob.touches===0:false};
}

// ---- professional dashboard view ----

const api={evalPlan,usdDir,ema,atrs,AR};
if(typeof module!=='undefined'&&module.exports) module.exports=api; else root.IVE=api;
})(typeof self!=='undefined'?self:this);

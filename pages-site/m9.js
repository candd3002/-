/* ===== M9: M5 (IC break with the day) + Bank Reload (retest after the break, near 1h levels) · gold 5m =====
   Signals come from closed 5-minute XAUUSD candles (biquote), so nothing repaints.
   Not a guarantee of future results. */
(function(){
const M9={B:[],H1:[],sig:[],at:0,busy:false,err:''};
const Q='https://biquote.io/api/XAUUSD/ohlc?interval=';
const COST=0.35;
async function m9Fetch(iv,limit){ const r=await fetch(Q+iv+'&limit='+limit,{cache:'no-store'}); if(!r.ok) throw new Error('biquote '+r.status);
  const j=await r.json(); return ((j&&j.bars)||[]).map(b=>({t:Date.parse(b.openTime),o:+b.open,h:+b.high,l:+b.low,c:+b.close,open:!!b.isOpen}))
    .filter(b=>isFinite(b.t)&&b.c>0&&!b.open).sort((x,y)=>x.t-y.t); }
const utcH=t=>{ const d=new Date(t); return d.getUTCHours()+d.getUTCMinutes()/60; };
const wday=t=>(new Date(t).getUTCDay()+6)%7;   // Monday = 0
const dayKey=t=>Math.floor(t/864e5);

/* ---- M5: IC break in the direction of the day (price vs the open of the UTC day) ---- */
function m5Signals(B){
  const N=B.length, O=B.map(b=>b.o), H=B.map(b=>b.h), L=B.map(b=>b.l), C=B.map(b=>b.c);
  const G=k=>C[k]>O[k], R=k=>C[k]<O[k], LB=24, MD=12, out=[];
  const DO=[]; for(let i=0;i<N;i++) DO[i]=(i&&dayKey(B[i].t)===dayKey(B[i-1].t))?DO[i-1]:O[i];
  let busy=-1;
  for(let i=40;i<N;i++){
    const t=B[i].t, hr=utcH(t), wd=wday(t);
    if(wd>=5||(wd===4&&hr>=12)||!(hr>=0&&hr<20)||(hr>=13.5&&hr<14)||i<=busy) continue;
    for(const d of [-1,1]){
      if(R(i)!==(d===-1)) continue;
      let T=i-LB; for(let k=i-LB;k<=i;k++){ if(d===-1? H[k]>H[T] : L[k]<L[T]) T=k; }
      if(i-T>MD||i-T<1) continue;
      const cands=[];
      for(let k=T-1;k>T-12&&k>0;k--){ if(d===-1? (R(k)&&G(k-1)) : (G(k)&&R(k-1))){ cands.push([k,C[k]]); break; } }
      if((d===-1? G(T):R(T)) && T+1<i && (d===-1? R(T+1):G(T+1))) cands.push([T+1,C[T+1]]);
      for(let k=T-1;k>T-12&&k>=0;k--){ if(d===-1? G(k):R(k)){ cands.push([k,d===-1?L[k]:H[k]]); break; } }
      for(const [k,lv] of cands){
        if(!(d===-1? C[i]<lv : C[i]>lv)) continue;
        let ok=true; for(let j=k+1;j<i;j++){ if(d===-1? C[j]<lv : C[j]>lv){ ok=false; break; } } if(!ok) continue;
        const sl=d===-1? H[T]+0.3 : L[T]-0.3, r=Math.abs(C[i]-sl); if(r<1||r>15) continue;
        if((C[i]-DO[i])*d<=0) break;                       // only with the day
        const s={kind:'M5', t, d, en:C[i], sl, sl0:sl, tp:C[i]+d*10*r, r, st:'open'};
        // manage: stop to entry at 1R, trail 1R behind from 3R, cap 10R
        let csl=sl, best=C[i];
        for(let j=i+1;j<N;j++){
          if(d===-1? H[j]>=csl : L[j]<=csl){ s.st=(csl-s.en)*d>0?'win':((csl-s.en)*d>-0.01*r?'be':'loss'); s.exit=csl; s.et=B[j].t; busy=j; break; }
          if(d===-1? L[j]<=s.tp : H[j]>=s.tp){ s.st='win'; s.exit=s.tp; s.et=B[j].t; busy=j; break; }
          best=d===-1? Math.min(best,L[j]) : Math.max(best,H[j]); const mv=Math.abs(best-s.en);
          if(mv>=r && (csl-s.en)*d<0) csl=s.en+d*0.05*r;
          if(mv>=3*r){ const ns=best-d*r; if((ns-csl)*d>0) csl=ns; }
        }
        s.sl=csl; if(s.st==='open') busy=N;
        out.push(s); break;
      }
    }
  }
  return out;
}

/* ---- Bank Reload: top, break of the IC line, entry on the retest at 50% of the zone, near a 1h level ---- */
function brSignals(B,H1){
  const N=B.length, O=B.map(b=>b.o), H=B.map(b=>b.h), L=B.map(b=>b.l), C=B.map(b=>b.c), K=2, LB=10, M=10;
  const pl=p=>{ for(let j=1;j<=K;j++){ if(!(L[p]<=L[p-j]&&L[p]<=L[p+j])) return false; } return true; };
  const ph=p=>{ for(let j=1;j<=K;j++){ if(!(H[p]>=H[p-j]&&H[p]>=H[p+j])) return false; } return true; };
  const PH=[],PL=[]; for(let p=2;p<N-2;p++){ PH[p]=H[p]>=Math.max(H[p-2],H[p-1],H[p+1],H[p+2]); PL[p]=L[p]<=Math.min(L[p-2],L[p-1],L[p+1],L[p+2]); }
  // 1h swing levels (pivot 2 bars each side), active once the pivot is confirmed
  const lv=[]; for(let p=2;p<H1.length-2;p++){ const h=H1[p], from=H1[p+2].t+3600e3;
    if(h.h>=Math.max(H1[p-2].h,H1[p-1].h,H1[p+1].h,H1[p+2].h)) lv.push([from,h.h]);
    if(h.l<=Math.min(H1[p-2].l,H1[p-1].l,H1[p+1].l,H1[p+2].l)) lv.push([from,h.l]); }
  const near=(t,px)=>lv.some(([a,p])=>a<=t && t-a<20*864e5 && Math.abs(p-px)<=6);
  const doji=j=>{ const rg=H[j]-L[j]; return rg<=0 || Math.abs(C[j]-O[j])/rg<0.3; };
  const out=[]; let opens=[];
  for(let b=60;b<N;b++){
    const t=B[b].t, hr=utcH(t), wd=wday(t);
    if(wd>=5||(wd===4&&hr>=12)) continue;
    for(const d of [-1,1]){
      let T=b-LB; for(let k=b-LB;k<=b;k++){ if(d===-1? H[k]>H[T] : L[k]<L[T]) T=k; }
      if(b-T<1) continue;
      let P=null; for(let p=T-1;p>=Math.max(T-M,K);p--){ if((d===-1? pl(p):ph(p)) && p+K<=T){ P=p; break; } }
      if(P==null) continue;
      const ic=d===-1? L[P] : H[P];
      if(!(d===-1? C[b]<ic : C[b]>ic)) continue;
      let first=true; for(let j=P+1;j<b;j++){ if(d===-1? C[j]<ic : C[j]>ic){ first=false; break; } } if(!first) continue;
      const top=d===-1? H[T] : L[T];
      if(doji(b-2)||doji(b-1)||doji(b)) continue;
      opens=opens.filter(x=>x>b); if(opens.length>=2) continue;
      if(!near(t,top)) continue;
      const sl=top-d*0.3; let en=ic+0.5*(top-ic); if((en-C[b])*d>0) en=C[b];
      const r=Math.abs(en-sl); if(r<1||r>15) continue;
      let tg=null; for(let p=b-2;p>b-120&&p>=2;p--){
        if(d===1&&PH[p]&&H[p]>en+2.5*r&&(tg==null||H[p]<tg)) tg=H[p];
        if(d===-1&&PL[p]&&L[p]<en-2.5*r&&(tg==null||L[p]>tg)) tg=L[p]; }
      if(tg==null||Math.abs(tg-en)/r>10) continue;
      const s={kind:'BR', t, d, en, sl, sl0:sl, tp:tg, r, st:'pending'};
      let i0=null;
      for(let j=b+1;j<Math.min(N,b+25);j++){
        if(d===-1? H[j]>=sl : L[j]<=sl){ s.st='cancel'; break; }
        if(d===-1? H[j]>=en : L[j]<=en){ i0=j; break; } }
      if(i0==null){ if(s.st==='pending' && b+24>=N){ out.push(s); opens.push(N); } else if(s.st==='pending'){ s.st='expired'; } continue; }
      s.st='open'; s.ft=B[i0].t; let ex=N;
      for(let j=i0;j<N;j++){
        if(d===-1? H[j]>=sl : L[j]<=sl){ s.st='loss'; s.exit=sl; s.et=B[j].t; ex=j; break; }
        if(j>i0 && (d===-1? L[j]<=tg : H[j]>=tg)){ s.st='win'; s.exit=tg; s.et=B[j].t; ex=j; break; } }
      opens.push(ex); out.push(s);
    }
  }
  return out;
}

async function m9Load(){
  if(M9.busy) return; M9.busy=true;
  try{ const [b5,h1]=await Promise.all([m9Fetch('5m',1000),m9Fetch('1h',600)]);
    M9.B=b5; M9.H1=h1; M9.sig=m5Signals(b5).concat(brSignals(b5,h1)).sort((x,y)=>y.t-x.t); M9.at=Date.now(); M9.err=''; }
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
function stats(){
  const done=M9.sig.filter(s=>s.exit!=null), w=done.filter(s=>pips(s)>0).length, tot=done.reduce((a,s)=>a+pips(s),0);
  return done.length?`آخر ${done.length} صفقة مغلقة على الأسعار المعروضة: ${w} رابحة · المجموع ${tot>0?'+':''}${tot} بيب`:'';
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
  <style>.m9-top{display:flex;gap:12px;align-items:center;margin-bottom:8px}.m9-top small{display:block}.m9-badge{background:#d4af37;color:#0e1320;font-weight:800;border-radius:10px;padding:8px 10px}
  .m9 h3{margin:14px 0 6px;font-size:15px}.m9-list{list-style:none;margin:0;padding:0}.m9-row{border-top:1px solid rgba(255,255,255,.08);padding:9px 0}.m9-row.live{background:rgba(212,175,55,.06)}
  .m9-h{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.m9-h .up{color:#1fbf75}.m9-h .dn{color:#ef4f5a}.m9-k{font-size:12px;border:1px solid rgba(212,175,55,.5);border-radius:6px;padding:1px 6px}
  .m9-st{margin-inline-start:auto;font-size:13px}.m9-st.win{color:#1fbf75}.m9-st.loss{color:#ef4f5a}.m9-l{font-size:13px;opacity:.85;margin-top:3px}</style>`;
};
AFTER.m9=function(){ if(!M9.at||Date.now()-M9.at>60000) m9Load(); };
setInterval(()=>{ if(!document.hidden&&S.route==='m9') m9Load(); },60000);
ROUTES.push({id:'m9',name:'M9',icon:'',hidden:true});
const m9Tile=`<a class="hm-tile" href="#m9"><span class="hm-ic"><i style="position:static;font-style:normal;font-weight:800">M9</i></span><span class="hm-tx"><b>M9</b><small>M5 + Bank Reload · ذهب 5 دقائق</small></span></a>`;
VIEWS.home=(function(prev){ return function(){ const h=prev(); return h.includes('class="hm-tile"')? h.replace('<a class="hm-tile"', m9Tile+'<a class="hm-tile"') : h.replace('<div class="screen">','<div class="screen">'+m9Tile); }; })(VIEWS.home);
VIEWS.more=(function(prev){ return function(){ const h=prev(); return h.replace('<div class="tilegrid">','<div class="tilegrid"><a class="mtile" href="#m9" style="--tc:#d4af37"><span class="mti"><b>M9</b></span><b>M9</b><span class="label">M5 + Bank Reload</span></a>'); }; })(VIEWS.more);
window.M9=M9; window.m9Signals={m5Signals,brSignals};
})();

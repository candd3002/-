/* M9 engine: M5 (IC break with the day) + Bank Reload (retest near 1h levels) on gold 5m candles.
   One file for the app page, the phone-push worker, the Telegram monitor and the weekly self-tuning job.
   Settings live in m9-params.json; the tuning job changes them only when a backtest shows a real gain. */
(function(root){
const DEF={
  m5:{lb:24, md:12, smax:15, slPad:0.3, beR:1, trailFrom:3, trailDist:1, tpR:10, hEnd:20, dayFilter:1},
  br:{lb:10, m:10, doji:0.3, near:6, slPad:0.3, retrace:0.5, fill:24, tpMin:2.5, tpMax:10, maxOpen:2, smax:15}
};
const utcH=t=>{ const d=new Date(t); return d.getUTCHours()+d.getUTCMinutes()/60; };
const wday=t=>(new Date(t).getUTCDay()+6)%7;   // Monday = 0
const dayKey=t=>Math.floor(t/864e5);
// Liquidity at round ("digital") levels: stops that sit just beyond a round number get swept. If the stop is within
// rNear of a round level (a multiple of rStep) on its far side, the stop goes rBuf beyond that level. rStep 0 = off.
function rnd(sl,d,q){ if(!q||!(q.rStep>0)) return sl; const st=q.rStep;
  if(d===1){ const L=Math.floor(sl/st)*st; if(sl-L<=q.rNear) return L-q.rBuf; }
  else { const L=Math.ceil(sl/st)*st; if(L-sl<=q.rNear) return L+q.rBuf; }
  return sl; }
// Liquidity sweep at the extreme T: its wick went past an older swing (within swLb candles) or a round level
// (multiple of swStep) and the candle closed back inside. swReq 1 = trade only after such a sweep.
function swept(H,L,C,T,d,q){ if(!q||!q.swReq) return true;
  for(let k=Math.max(1,T-q.swLb);k<=T-2;k++){
    if(d===-1&&H[k]>=H[k-1]&&H[k]>=H[k+1]&&H[T]>H[k]&&C[T]<H[k]) return true;
    if(d===1&&L[k]<=L[k-1]&&L[k]<=L[k+1]&&L[T]<L[k]&&C[T]>L[k]) return true; }
  if(q.swStep>0){ const st=q.swStep;
    if(d===-1){ const R=Math.floor(H[T]/st)*st; if(H[T]>R&&C[T]<R) return true; }
    else { const R=Math.ceil(L[T]/st)*st; if(L[T]<R&&C[T]>R) return true; } }
  return false; }
function merge(P){ P=P||{}; return {m5:Object.assign({},DEF.m5,P.m5||{}), br:Object.assign({},DEF.br,P.br||{})}; }

function m5Signals(B,P){
  const p=merge(P).m5, N=B.length, O=B.map(b=>b.o), H=B.map(b=>b.h), L=B.map(b=>b.l), C=B.map(b=>b.c);
  const G=k=>C[k]>O[k], R=k=>C[k]<O[k], LB=p.lb, MD=p.md, out=[];
  const DO=[]; for(let i=0;i<N;i++) DO[i]=(i&&dayKey(B[i].t)===dayKey(B[i-1].t))?DO[i-1]:O[i];
  let busy=-1;
  for(let i=Math.max(40,LB+12);i<N;i++){
    const t=B[i].t, hr=utcH(t), wd=wday(t);
    if(wd>=5||(wd===4&&hr>=12)||!(hr<p.hEnd)||(hr>=13.5&&hr<14)||i<=busy) continue;
    for(const d of [-1,1]){
      if(R(i)!==(d===-1)) continue;
      let T=i-LB; for(let k=i-LB;k<=i;k++){ if(d===-1? H[k]>H[T] : L[k]<L[T]) T=k; }
      if(i-T>MD||i-T<1) continue;
      if(!swept(H,L,C,T,d,p)) continue;
      const cands=[];
      for(let k=T-1;k>T-12&&k>0;k--){ if(d===-1? (R(k)&&G(k-1)) : (G(k)&&R(k-1))){ cands.push([k,C[k]]); break; } }
      if((d===-1? G(T):R(T)) && T+1<i && (d===-1? R(T+1):G(T+1))) cands.push([T+1,C[T+1]]);
      for(let k=T-1;k>T-12&&k>=0;k--){ if(d===-1? G(k):R(k)){ cands.push([k,d===-1?L[k]:H[k]]); break; } }
      let taken=false;
      for(const [k,lv] of cands){
        if(!(d===-1? C[i]<lv : C[i]>lv)) continue;
        let ok=true; for(let j=k+1;j<i;j++){ if(d===-1? C[j]<lv : C[j]>lv){ ok=false; break; } } if(!ok) continue;
        const sl=rnd(d===-1? H[T]+p.slPad : L[T]-p.slPad, d, p), r=Math.abs(C[i]-sl); if(r<1||r>p.smax) continue;
        if(p.dayFilter && (C[i]-DO[i])*d<=0) break;
        const s={kind:'M5', t, d, en:C[i], sl, sl0:sl, tp:C[i]+d*p.tpR*r, r, st:'open'};
        let csl=sl, best=C[i];
        for(let j=i+1;j<N;j++){
          if(d===-1? H[j]>=csl : L[j]<=csl){ const g=(csl-s.en)*d; s.st=g>0.01*r?'win':(g>-0.01*r?'be':'loss'); s.exit=csl; s.et=B[j].t; busy=j; break; }
          if(d===-1? L[j]<=s.tp : H[j]>=s.tp){ s.st='win'; s.exit=s.tp; s.et=B[j].t; busy=j; break; }
          best=d===-1? Math.min(best,L[j]) : Math.max(best,H[j]); const mv=Math.abs(best-s.en);
          if(mv>=p.beR*r && (csl-s.en)*d<0) csl=s.en+d*0.05*r;
          if(mv>=p.trailFrom*r){ const ns=best-d*p.trailDist*r; if((ns-csl)*d>0) csl=ns; }
        }
        s.sl=csl; if(s.st==='open') busy=N;
        out.push(s); taken=true; break;
      }
      if(taken) break;
    }
  }
  return out;
}

// 1h candles from 5m candles (used when no 1h feed is given)
function toH1(B){ const H1=[]; for(const b of B){ const k=Math.floor(b.t/36e5)*36e5, x=H1[H1.length-1];
  if(x&&x.t===k){ x.h=Math.max(x.h,b.h); x.l=Math.min(x.l,b.l); x.c=b.c; } else H1.push({t:k,o:b.o,h:b.h,l:b.l,c:b.c}); } return H1; }

function brSignals(B,H1,P){
  const p=merge(P).br; H1=H1&&H1.length?H1:toH1(B);
  const N=B.length, O=B.map(b=>b.o), H=B.map(b=>b.h), L=B.map(b=>b.l), C=B.map(b=>b.c), K=2, LB=p.lb, M=p.m;
  const PH=new Uint8Array(N), PL=new Uint8Array(N);
  for(let q=2;q<N-2;q++){ PH[q]=H[q]>=Math.max(H[q-2],H[q-1],H[q+1],H[q+2])?1:0; PL[q]=L[q]<=Math.min(L[q-2],L[q-1],L[q+1],L[q+2])?1:0; }
  const lv=[]; for(let q=2;q<H1.length-2;q++){ const h=H1[q], from=H1[q+2].t+3600e3;
    if(h.h>=Math.max(H1[q-2].h,H1[q-1].h,H1[q+1].h,H1[q+2].h)) lv.push([from,h.h]);
    if(h.l<=Math.min(H1[q-2].l,H1[q-1].l,H1[q+1].l,H1[q+2].l)) lv.push([from,h.l]); }
  lv.sort((a,b)=>a[0]-b[0]); let lo=0, hi=0;
  const near=(t,px)=>{ while(hi<lv.length&&lv[hi][0]<=t) hi++; while(lo<hi&&t-lv[lo][0]>=20*864e5) lo++;
    for(let x=lo;x<hi;x++) if(Math.abs(lv[x][1]-px)<=p.near) return true; return false; };
  const doji=j=>{ const rg=H[j]-L[j]; return rg<=0 || Math.abs(C[j]-O[j])/rg<p.doji; };
  const out=[]; let opens=[];
  for(let b=60;b<N;b++){
    const t=B[b].t, hr=utcH(t), wd=wday(t);
    if(wd>=5||(wd===4&&hr>=12)) continue;
    for(const d of [-1,1]){
      let T=b-LB; for(let k=b-LB;k<=b;k++){ if(d===-1? H[k]>H[T] : L[k]<L[T]) T=k; }
      if(b-T<1) continue;
      if(!swept(H,L,C,T,d,p)) continue;
      let Pv=null; for(let q=T-K;q>=Math.max(T-M,K);q--){ if(d===-1? PL[q]:PH[q]){ Pv=q; break; } }
      if(Pv==null) continue;
      const ic=d===-1? L[Pv] : H[Pv];
      if(!(d===-1? C[b]<ic : C[b]>ic)) continue;
      let first=true; for(let j=Pv+1;j<b;j++){ if(d===-1? C[j]<ic : C[j]>ic){ first=false; break; } } if(!first) continue;
      const top=d===-1? H[T] : L[T];
      if(doji(b-2)||doji(b-1)||doji(b)) continue;
      opens=opens.filter(x=>x>b); if(opens.length>=p.maxOpen) continue;
      if(!near(t,top)) continue;
      const sl=rnd(top-d*p.slPad, d, p); let en=ic+p.retrace*(top-ic); if((en-C[b])*d>0) en=C[b];
      const r=Math.abs(en-sl); if(r<1||r>p.smax) continue;
      let tg=null; for(let q=b-2;q>b-120&&q>=2;q--){
        if(d===1&&PH[q]&&H[q]>en+p.tpMin*r&&(tg==null||H[q]<tg)) tg=H[q];
        if(d===-1&&PL[q]&&L[q]<en-p.tpMin*r&&(tg==null||L[q]>tg)) tg=L[q]; }
      if(tg==null||Math.abs(tg-en)/r>p.tpMax) continue;
      const s={kind:'BR', t, d, en, sl, sl0:sl, tp:tg, r, st:'pending'};
      let i0=null;
      for(let j=b+1;j<Math.min(N,b+p.fill+1);j++){
        if(d===-1? H[j]>=sl : L[j]<=sl){ s.st='cancel'; break; }
        if(d===-1? H[j]>=en : L[j]<=en){ i0=j; break; } }
      if(i0==null){ if(s.st==='pending' && b+p.fill>=N){ out.push(s); opens.push(N); } continue; }
      s.st='open'; s.ft=B[i0].t; let ex=N;
      for(let j=i0;j<N;j++){
        if(d===-1? H[j]>=sl : L[j]<=sl){ s.st='loss'; s.exit=sl; s.et=B[j].t; ex=j; break; }
        if(j>i0 && (d===-1? L[j]<=tg : H[j]>=tg)){ s.st='win'; s.exit=tg; s.et=B[j].t; ex=j; break; } }
      opens.push(ex); out.push(s);
    }
  }
  return out;
}
function signals(B,H1,P){ return m5Signals(B,P).concat(brSignals(B,H1,P)).sort((x,y)=>x.t-y.t); }
const api={DEF,merge,rnd,m5Signals,brSignals,signals,toH1};
if(typeof module!=='undefined'&&module.exports) module.exports=api; else root.M9E=api;
})(typeof self!=='undefined'?self:this);

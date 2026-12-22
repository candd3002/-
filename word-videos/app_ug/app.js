{
const W=DATA.words,TH=DATA.themes,byId=Object.fromEntries(W.map(w=>[w.id,w]));
const G=Object.keys(TH).map(Number).sort((a,b)=>a-b),inG=g=>W.filter(w=>w.group===g);
const LET=C.letters,HAR=C.harakat,PHR=C.phrases.filter(p=>p.kind==="day"),SAL=C.phrases.filter(p=>p.kind==="salah"),FAT=C.fatiha;
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const MK=/[\u064B-\u0652\u0670]/,bare=s=>s.replace(/[\u064B-\u0652\u0670\u0640]/g,"");

/* ---------- icons ---------- */
const I={
 home:'<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5a2 2 0 0 1 4 0v5"/>',
 book:'<path d="M3 5.5c3-1.4 6-1.4 9 1 3-2.4 6-2.4 9-1v13c-3-1.4-6-1.4-9 1-3-2.4-6-2.4-9-1z"/><path d="M12 6.5v13"/>',
 list:'<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h1M4 12h1M4 18h1"/>',
 repeat:'<path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5"/><path d="M20 4v4.5h-4.5"/><path d="M20 12a8 8 0 0 1-13.7 5.6L4 15.5"/><path d="M4 20v-4.5h4.5"/>',
 sliders:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
 speaker:'<path d="M4 9.5h3.5L13 5v14l-5.5-4.5H4z"/><path d="M16.5 9a4.5 4.5 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>',
 play:'<path class="f" d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',
 pen:'<path d="M12 3.5 17 11l-5 9.5L7 11z"/><circle cx="12" cy="11" r="1.6"/><path d="M12 3.5V9"/>',
 marks:'<path d="M4 18.5h16"/><path d="M7 9.5l5-2.5"/><circle cx="16.5" cy="9" r="2.2"/><path d="M8 14.5h.01M12 14.5h.01"/>',
 pic:'<rect x="3" y="4.5" width="18" height="15" rx="3"/><circle cx="8.5" cy="10" r="2"/><path d="m3.5 17.5 5-5 4 4 2.5-2.5 5.5 5"/>',
 chat:'<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9.5h8M8 12.5h5"/>',
 mosque:'<path d="M5 20v-6.5a7 7 0 0 1 14 0V20"/><path d="M12 3v3.5"/><path d="M2.5 20h19"/><path d="M10 20v-3a2 2 0 0 1 4 0v3"/>',
 star:'<path d="m12 3 2.7 5.6 6.1.8-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.8z" fill="currentColor"/>',
 check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
 x:'<path d="M6 6l12 12M18 6 6 18"/>',
 next:'<path d="m14.5 6-6 6 6 6"/>',prev:'<path d="m9.5 6 6 6-6 6"/>',
 back:'<path d="M9 6l6 6-6 6"/>',
 video:'<rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="m16 10.5 5-3v9l-5-3z"/>',
 eraser:'<path d="M4 15.5 13.5 6l5 5-7.5 7.5H7z"/><path d="M11 18.5h9"/>',
 eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
 drop:'<path d="M12 3.5c3 4 6 7.2 6 10.5a6 6 0 0 1-12 0c0-3.3 3-6.5 6-10.5z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>',
 quiz:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01"/>'};
const ic=(n,c="")=>`<svg class="ico ${c}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const F={
 home:'<path d="M3.5 10.5 12 4l8.5 6.5"/><path d="M5.5 9v11.5h13V9"/><path d="M10 20.5v-4.2a2 2 0 0 1 4 0v4.2"/>',
 book:'<path d="M12 6.8C9.8 5.2 6.6 4.7 3 5.3v13.2c3.6-.6 6.8-.1 9 1.5 2.2-1.6 5.4-2.1 9-1.5V5.3c-3.6-.6-6.8-.1-9 1.5z"/><path d="M12 6.8V20"/>',
 list:'<path d="M8.5 6.5h11M8.5 12h11M8.5 17.5h11"/><circle cx="4.6" cy="6.5" r=".9"/><circle cx="4.6" cy="12" r=".9"/><circle cx="4.6" cy="17.5" r=".9"/>',
 repeat:'<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v4.6h-4.6"/><path d="M12 8v4.2l2.8 1.8"/>',
 sliders:'<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/><circle cx="12" cy="12" r="6.6"/>',
 pen:'<path d="M15.5 4.5l4 4L9 19l-5 1 1-5z"/><path d="M13.5 6.5l4 4"/>',
 marks:'<path d="M5 19.5h14"/><path d="M7 9.5l6-3"/><circle cx="16.5" cy="8" r="1.6"/><path d="M8 14.5c1.5-1 3-1 4.5 0s3 1 4.5 0"/>',
 pic:'<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="m3.5 16 5-5 4 4 2.5-2.5 5 5"/><circle cx="15.5" cy="9" r="1.6"/>',
 chat:'<path d="M20.5 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.4A8 8 0 1 1 20.5 12z"/><path d="M8.5 10.5h7M8.5 13.5h4.5"/>',
 mosque:'<path d="M7 20.5v-5.2a5 5 0 0 1 10 0v5.2"/><path d="M12 7.2v3.1"/><path d="M12.9 4.4a1.6 1.6 0 1 0 0 2.4 1.9 1.9 0 0 1 0-2.4z"/><path d="M3.5 20.5V10.8l1-1.8 1 1.8v9.7M18.5 20.5V10.8l1-1.8 1 1.8v9.7"/><path d="M2 20.5h20"/><path d="M10.5 20.5v-2.6a1.5 1.5 0 0 1 3 0v2.6"/>',
 quran:'<path d="M12 5.6C10 4.2 7.2 3.8 4 4.3v9.2c3.2-.5 6 0 8 1.4 2-1.4 4.8-1.9 8-1.4V4.3c-3.2-.5-6-.1-8 1.3z"/><path d="M12 5.6v9.3"/><path d="M6 21l12-5.2M18 21 6 15.8"/>',
 kitab:'<rect x="4" y="4" width="3.6" height="16" rx=".8"/><rect x="9.6" y="6" width="3.6" height="14" rx=".8"/><path d="m15.4 6.6 3-.8 3.4 13.6-3 .8z"/><path d="M4 8h3.6M9.6 9.5h3.6"/>',
 scroll:'<path d="M7.5 3.5h10a2 2 0 0 1 2 2V7h-3"/><path d="M7.5 3.5a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2"/><path d="M7.5 3.5a2 2 0 0 0-2 2V7h4"/><path d="M7.5 20.5h9a2 2 0 0 0 2-2V7"/><path d="M12 10h4M12 13h4M12 16h2.5"/>',
 moon:'<path d="M15.8 3.6A8.6 8.6 0 1 0 20.4 17a7 7 0 0 1-4.6-13.4z"/><path d="m17.6 7 .7 1.5 1.6.2-1.2 1.1.3 1.6-1.4-.8-1.4.8.3-1.6-1.2-1.1 1.6-.2z"/>',
 drop:'<path d="M12 3.5c3 4 6 7.2 6 10.5a6 6 0 0 1-12 0c0-3.3 3-6.5 6-10.5z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>',
 star8:'<path d="M12 2.8l2.7 2.7h3.8v3.8l2.7 2.7-2.7 2.7v3.8h-3.8L12 21.2l-2.7-2.7H5.5v-3.8L2.8 12l2.7-2.7V5.5h3.8z"/><path d="M12 7.6l1.3 3.1 3.1 1.3-3.1 1.3L12 16.4l-1.3-3.1L7.6 12l3.1-1.3z"/>',
 lamp:'<path d="M12 2v2.2"/><path d="M9 4.2h6l1.2 2.6H7.8z"/><path d="M7.8 6.8c-1.3 3.4-1.3 7.2 0 10.4h8.4c1.3-3.2 1.3-7 0-10.4"/><path d="M8.8 17.2 7.8 21h8.4l-1-3.8"/><path d="M12 9.4c1.4 1.3 1.4 3.6 0 5-1.4-1.4-1.4-3.7 0-5z"/>',
 camel:'<path d="M12 2v2.2"/><path d="M9 4.2h6l1.2 2.6H7.8z"/><path d="M7.8 6.8c-1.3 3.4-1.3 7.2 0 10.4h8.4c1.3-3.2 1.3-7 0-10.4"/><path d="M8.8 17.2 7.8 21h8.4l-1-3.8"/><path d="M12 9.4c1.4 1.3 1.4 3.6 0 5-1.4-1.4-1.4-3.7 0-5z"/>',
};
const icf=n=>`<svg class="ico lic" viewBox="0 0 24 24" aria-hidden="true">${F[n]}</svg>`;
document.querySelectorAll("[data-i]").forEach(a=>a.insertAdjacentHTML("afterbegin",`<span class="tile">${icf(a.dataset.i)}</span>`));
document.querySelectorAll("[data-guide]").forEach(b=>b.innerHTML=ic("speaker"));

/* ---------- progress ---------- */
const IV=[1,3,7,14,30],KEY="resimlik-arabche-ug";
const ymd=d=>d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate(),today=()=>ymd(new Date());
const addDays=n=>{const d=new Date();d.setDate(d.getDate()+n);return ymd(d)};
const fresh=()=>({v:2,words:{},lessons:{},letters:{},har:{},hq:0,phr:{},fat:{},lib:{q:{},h:{},d:{},n:{},p:{},t:{}},set:{z:1,sp:1,gd:1}});
let P=fresh(),docRef=null;
try{const s=localStorage.getItem(KEY);if(s)P=Object.assign(fresh(),JSON.parse(s))}catch(e){}
P.set=Object.assign({z:1,sp:1,gd:1},P.set||{});P.lib=Object.assign({q:{},h:{},d:{},n:{},p:{},t:{},v:{}},P.lib||{});
function save(){try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}if(docRef)docRef.set(JSON.parse(JSON.stringify(P))).catch(()=>{})}
const st=id=>P.words[id],learned=()=>W.filter(w=>st(w.id)),due=()=>W.filter(w=>st(w.id)&&st(w.id).due<=today());
function seen(id){if(!P.words[id]){P.words[id]={lv:0,due:addDays(1)};save();render()}}
function answer(id,ok){const s=P.words[id]||{lv:0};if(ok){s.lv=Math.min(5,(s.lv||0)+1);s.due=addDays(IV[s.lv-1])}else{s.lv=0;s.due=addDays(1)}P.words[id]=s}
const lvDots=id=>{const l=st(id)?st(id).lv:-1;return l<0?"":`<span class="lv">${[1,2,3,4,5].map(i=>`<i class="${i<=l?"on":""}"></i>`).join("")}</span>`};
const cnt=o=>Object.keys(o||{}).length;

/* ---------- audio ---------- */
const au=$("au");let SEQ=null;
function playSeq(list,done){SEQ={list:list.filter(Boolean),i:0,done};next1()}
function next1(){if(!SEQ)return;if(SEQ.i>=SEQ.list.length){const d=SEQ.done;SEQ=null;d&&d();return}
  au.src=SEQ.list[SEQ.i++]+".mp3";au.playbackRate=P.set.sp;au.defaultPlaybackRate=P.set.sp;const p=au.play();if(p)p.catch(()=>{SEQ=null})}
au.addEventListener("ended",()=>setTimeout(next1,350));
au.addEventListener("error",()=>{const m=/\/rec\/(\d{6})\.mp3/.exec(au.src);if(m&&SEQ){au.src=`https://everyayah.com/data/Alafasy_64kbps/${m[1]}.mp3`;au.play().catch(()=>{})}else if(SEQ)setTimeout(next1,200)});
const stopAudio=()=>{SEQ=null;au.pause()};
const say=id=>playSeq(["audio/"+id]);
const GD=C.guides,heard={};
function guide(k){if(GD[k])playSeq([GD[k].sa])}
document.addEventListener("click",e=>{const b=e.target.closest("[data-guide]");if(b){e.preventDefault();guide(b.dataset.guide)}});

/* ---------- Arabic spelling with Uyghur sounds ---------- */
const CM={"ب":"ب","ت":"ت","ث":"س","ج":"ج","ح":"ھ","خ":"خ","د":"د","ذ":"ز","ر":"ر","ز":"ز","س":"س","ش":"ش","ص":"س","ض":"د","ط":"ت","ظ":"ز","ع":"ئ","غ":"غ","ف":"ف","ق":"ق","ك":"ك","ل":"ل","م":"م","ن":"ن","ه":"ھ","و":"ۋ","ي":"ي","ء":"ئ","أ":"ئ","إ":"ئ","ئ":"ئ","ؤ":"ئ","ة":"ت","آ":"ئا","ى":"ا","ا":"ا"};
const VM=[["\u064B","ەن"],["\u064D","ىن"],["\u064C","ۇن"],["\u064E","ە"],["\u0650","ى"],["\u064F","ۇ"],["\u0670","ا"]];
function clusters(w){const o=[];for(const ch of w){if(MK.test(ch)&&o.length)o[o.length-1].m+=ch;else if(ch!=="\u0640"&&ch!==" ")o.push({b:ch,m:""})}return o}
function sounds(w){const cs=clusters(w);return cs.map((c,i)=>{const p=cs[i-1],n=cs[i+1];let s,tag="";
  if(!c.m&&p&&(c.b==="ا"||c.b==="ى")&&p.m.includes("\u064B"))return{...c,s:"",tag:"ئوقۇلمايدۇ"};
  if(!c.m&&p&&(c.b==="ا"||c.b==="ى")&&p.m.includes("\u064E"))return{...c,s:"ا",tag:"ئۇزۇن"};
  if(!c.m&&p&&c.b==="و"&&p.m.includes("\u064F"))return{...c,s:"ۇ",tag:"ئۇزۇن"};
  if(!c.m&&p&&c.b==="ي"&&p.m.includes("\u0650"))return{...c,s:"ى",tag:"ئۇزۇن"};
  if(i===0&&c.b==="ا"&&!c.m&&n&&n.b==="ل")return{...c,s:"ئە",tag:""};
  if(c.b==="ل"&&!c.m&&p&&p.b==="ا"&&i===1&&n&&n.m.includes("\u0651"))return{...c,s:"",tag:"ئوقۇلمايدۇ"};
  s=CM[c.b]||c.b;if(c.m.includes("\u0651")){s=s+s;tag="شەددە"}
  let v="";for(const[k,u]of VM)if(c.m.includes(k)){v=u;break}
  if(c.m.includes("\u0652"))tag="سۇكۇن";if(/[\u064B-\u064D]/.test(c.m))tag="تەنۋىن";
  if(c.b==="آ")v="";
  return{...c,s:s+v,tag}})}
const letterIdx=b=>{const m={"أ":"ا","إ":"ا","آ":"ا","ٱ":"ا","ى":"ي","ئ":"ء","ؤ":"ء"};const ch=m[b]||b;return LET.findIndex(l=>l.ch===ch)};
function spellHTML(w){return `<div class="spell">${sounds(w).map(c=>{const li=letterIdx(c.b);return`<button class="cl" ${li>=0?`data-letter="${li}"`:""} aria-label="${esc(c.b)}"><span class="ar">${esc(c.b+c.m)}</span><b>${esc(c.s||"—")}</b><small>${esc(c.tag)}</small></button>`}).join("")}</div>`}
const HLSET={"ا":"اأإآٱ","ء":"ءأإؤئ"};
function hlWord(w,ch){const set=HLSET[ch]||ch;return clusters(w).map(c=>set.includes(c.b)?`<span class="hl">${esc(c.b+c.m)}</span>`:esc(c.b+c.m)).join("")}

/* ---------- writing pad ---------- */
function pad(el,text,key){
  el.innerHTML=`<div class="pad" style="height:${text.length>2?"14rem":"16rem"}"><canvas></canvas><canvas></canvas></div>
  <div class="padbar"><button class="btn teal" data-a="show">${ic("eye")} كۆرسىتىش</button><button class="btn soft" data-a="clear">${ic("eraser")} ئۆچۈرۈش</button><button class="btn gold" data-a="check">${ic("check")} تەكشۈرۈش</button></div>
  <div class="stars" role="status"></div>`;
  const box=el.querySelector(".pad"),[g,ink]=box.querySelectorAll("canvas"),gx=g.getContext("2d"),ix=ink.getContext("2d");
  let Wd,Ht,dpr,fs,brush,drawn=false,anim=0;
  const inkCol=()=>getComputedStyle(document.body).getPropertyValue("--red").trim()||"#c8102e";
  const ghostCol=()=>getComputedStyle(box).borderTopColor;
  function font(){return`700 ${fs}px Amiri, serif`}
  function layout(){dpr=devicePixelRatio||1;Wd=box.clientWidth;Ht=box.clientHeight;for(const c of[g,ink]){c.width=Wd*dpr;c.height=Ht*dpr}
    gx.setTransform(dpr,0,0,dpr,0,0);ix.setTransform(dpr,0,0,dpr,0,0);
    fs=Ht*.62;gx.font=font();const m=gx.measureText(text).width;if(m>Wd*.86)fs*=Wd*.86/m;brush=Math.max(9,fs*.085);ghost()}
  function ghost(){gx.clearRect(0,0,Wd,Ht);gx.strokeStyle=ghostCol();gx.setLineDash([6,8]);gx.lineWidth=2;gx.beginPath();gx.moveTo(10,Ht*.66);gx.lineTo(Wd-10,Ht*.66);gx.stroke();gx.setLineDash([]);
    gx.font=font();gx.direction="rtl";gx.textAlign="center";gx.textBaseline="alphabetic";gx.fillStyle=ghostCol();gx.fillText(text,Wd/2,Ht*.66)}
  let last=null;
  box.addEventListener("pointerdown",e=>{cancelAnimationFrame(anim);box.setPointerCapture(e.pointerId);last=pt(e);dot(last);drawn=true;el.querySelector(".stars").textContent=""});
  box.addEventListener("pointermove",e=>{if(!last)return;const p=pt(e);ix.strokeStyle=inkCol();ix.lineWidth=brush;ix.lineCap=ix.lineJoin="round";ix.beginPath();ix.moveTo(last.x,last.y);ix.lineTo(p.x,p.y);ix.stroke();last=p});
  const up=()=>last=null;box.addEventListener("pointerup",up);box.addEventListener("pointercancel",up);
  function pt(e){const r=box.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
  function dot(p){ix.fillStyle=inkCol();ix.beginPath();ix.arc(p.x,p.y,brush/2,0,7);ix.fill()}
  function clear(){cancelAnimationFrame(anim);ix.clearRect(0,0,Wd,Ht);drawn=false;el.querySelector(".stars").textContent=""}
  function show(){clear();const t0=performance.now(),dur=matchMedia("(prefers-reduced-motion: reduce)").matches?1:2600;
    const step=t=>{const k=Math.min(1,(t-t0)/dur);ix.clearRect(0,0,Wd,Ht);ix.save();ix.beginPath();ix.rect(Wd*(1-k)-2,0,Wd*k+4,Ht);ix.clip();ix.font=font();ix.direction="rtl";ix.textAlign="center";ix.fillStyle=inkCol();ix.fillText(text,Wd/2,Ht*.66);ix.restore();
      if(k<1)anim=requestAnimationFrame(step);else setTimeout(()=>{if(!drawn)ix.clearRect(0,0,Wd,Ht)},1400)};anim=requestAnimationFrame(step)}
  function mask(stroke){const c=document.createElement("canvas");c.width=Math.ceil(Wd/3);c.height=Math.ceil(Ht/3);const x=c.getContext("2d");x.scale(1/3,1/3);x.font=font();x.direction="rtl";x.textAlign="center";x.fillStyle=x.strokeStyle="#000";
    x.fillText(text,Wd/2,Ht*.66);if(stroke){x.lineWidth=brush*1.8;x.lineJoin="round";x.strokeText(text,Wd/2,Ht*.66)}return x.getImageData(0,0,c.width,c.height).data}
  function check(){if(!drawn){el.querySelector(".stars").textContent="ئالدى بىلەن بارمىقىڭىز بىلەن يېزىڭ.";return}
    const gl=mask(false),gd=mask(true),c=document.createElement("canvas");c.width=Math.ceil(Wd/3);c.height=Math.ceil(Ht/3);const x=c.getContext("2d");x.drawImage(ink,0,0,c.width,c.height);const id=x.getImageData(0,0,c.width,c.height).data;
    let G=0,hit=0,inkN=0,out=0;for(let i=3;i<id.length;i+=4){const a=id[i]>60,gg=gl[i]>100;if(gg){G++;if(a)hit++}if(a){inkN++;if(gd[i]<40)out++}}
    const cov=G?hit/G:0,spill=inkN?out/inkN:1,s=cov>=.55&&spill<=.3?3:cov>=.35&&spill<=.45?2:1;
    el.querySelector(".stars").innerHTML=[1,2,3].map(i=>ic("star",i<=s?"on":"")).join("")+`<span style="margin-inline-start:8px">${s===3?"بارىكاللا!":s===2?"ياخشى!":"يەنە سىناپ بېقىڭ"}</span>`;
    playSeq([GD[s===3?"good":"again"].sa]);if(key){const o=key();o.st=Math.max(o.st||0,s);save();render()}}
  el.querySelector(".padbar").onclick=e=>{const b=e.target.closest("[data-a]");if(!b)return;({show,clear,check})[b.dataset.a]()};
  document.fonts.load("700 40px Amiri").then(layout,layout);new ResizeObserver(()=>{if(box.clientWidth!==Wd){layout();ix.clearRect(0,0,Wd,Ht)}}).observe(box);
}

/* ---------- overlay with a back stack ---------- */
const ov=$("ov"),ovIn=$("ovIn");let STACK=[],lastFocus=null;
function sheet(title,sub,body,nav){ // nav: {prev:fn|null,next:fn|null}
  const v=ovIn.querySelector("video");if(v)v.pause();stopAudio();
  ovIn.innerHTML=`<div class="ovh"><div class="band"><div class="in">${STACK.length>1?`<button class="nv" data-back aria-label="قايتىش">${ic("back")}</button>`:""}<h3>${title}${sub?`<small>${sub}</small>`:""}</h3>${nav?`<button class="nv" data-nav="prev" ${nav.prev?"":"disabled"} aria-label="ئالدىنقى">${ic("prev")}</button><button class="nv" data-nav="next" ${nav.next?"":"disabled"} aria-label="كېيىنكى">${ic("next")}</button>`:""}<button class="x" data-close>${ic("x")} تاقاش</button></div></div><div class="atlas"></div></div><div class="ovb band"><div class="in">${body}</div></div>`;
  ovIn._nav=nav;if(!ov.classList.contains("on")){lastFocus=document.activeElement;ov.classList.add("on");document.body.style.overflow="hidden"}ov.scrollTop=0;
  const f=ovIn.querySelector(".x");f&&f.focus({preventScroll:true})}
function open(fn){STACK.push(fn);fn()}
function swap(fn){STACK[STACK.length-1]=fn;fn()}
function close(){const v=ovIn.querySelector("video");if(v)v.pause();stopAudio();PL=null;STACK=[];ov.classList.remove("on");ovIn.innerHTML="";document.body.style.overflow="";render();lastFocus&&lastFocus.focus&&lastFocus.focus()}
ovIn.addEventListener("click",e=>{
  if(e.target.closest("[data-close]"))return close();
  if(e.target.closest("[data-back]")){STACK.pop();return STACK[STACK.length-1]()}
  const n=e.target.closest("[data-nav]");if(n&&ovIn._nav&&ovIn._nav[n.dataset.nav])return ovIn._nav[n.dataset.nav]();
  const l=e.target.closest("[data-letter]");if(l)return open(()=>letterSheet(+l.dataset.letter));
  const w=e.target.closest("[data-word]");if(w)return open(()=>wordSheet(w.dataset.word));
  const a=e.target.closest("[data-play]");if(a)return playSeq(a.dataset.play.split(",").filter(Boolean));});
addEventListener("keydown",e=>{if(e.key==="Escape"&&ov.classList.contains("on"))close()});

/* ---------- letter sheet ---------- */
const GRPC={same:"var(--teal)",same2:"var(--blue)",new:"var(--red)"};
function letterSheet(i){const L=LET[i],j=L.joins,ch=L.ch;P.letters[ch]=Object.assign(P.letters[ch]||{},{seen:1});save();
  const z="\u200d";
  const forms=ch==="ء"?[["ء","يالغۇز"],["أ","ئەلىف ئۈستىدە"],["ؤ","ۋاۋ ئۈستىدە"],["ئ","يا ئۈستىدە"]]:ch==="ة"?[["ة","يالغۇز"],[z+"ة","ئاخىرىدا"]]:
    [[ch,"يالغۇز"],[j?ch+z:ch,"بېشىدا"],[j?z+ch+z:z+ch,"ئوتتۇرىسىدا"],[z+ch,"ئاخىرىدا"]];
  const ex=L.ex,sym=L.group==="same"?"=":"≈";
  const body=`<div class="two"><div>
    <div class="big" style="border-color:${GRPC[L.group]}"><span class="ar">${esc(ch)}</span>
      <div class="say"><button class="btn wide" data-play="${[L.na,L.sa,L.na].filter(Boolean).join(",")}">${ic("speaker")} ئاڭلاش</button></div>
      <div class="vs"><div><span class="g ar">${esc(ch)}</span><small>ئەرەبچە · ${esc(L.name)}</small></div><i>${sym}</i><div><span class="g">${esc(L.ug)}</span><small>ئۇيغۇرچە</small></div></div>
      <p style="margin-top:10px;font-weight:700;text-align:start">${esc(L.say)}</p></div>
    <div class="k">${ic("pen")} سۆزدىكى شەكىللىرى</div>
    <div class="forms">${forms.map(([f,t])=>`<div><span class="ar">${esc(f)}</span><small>${esc(t)}</small></div>`).join("")}</div>
    ${j||ch==="ء"||ch==="ة"?"":`<p class="note" style="margin-top:8px">بۇ ھەرپ سول تەرىپىدىكى ھەرپكە ئۇلانمايدۇ — خۇددى ئۇيغۇرچىدىكى ا، د، ر، ز، و ھەرپلىرىگە ئوخشاش.</p>`}
    <div class="k">${ic("pic")} مىسال سۆز</div>
    <button class="exw" ${ex.id?`data-word="${esc(ex.id)}"`:`data-play="${esc(ex.audio||"")}"`}>${ex.id?`<img src="thumbs/${esc(ex.id)}.jpg" alt="">`:""}<span><span class="ar">${hlWord(ex.word,ch)}</span><b>${esc(ex.read)}</b> = ${esc(ex.meaning)}<br><small class="note">${ex.id?"بېسىڭ، ۋىدىيوسى ئېچىلىدۇ":"بېسىڭ، ئاڭلاڭ"}</small></span></button>
  </div><div>
    <div class="k" style="margin-top:0">${ic("pen")} بارمىقىڭىز بىلەن يېزىڭ</div><p class="note">كۈلرەڭ ھەرپنىڭ ئۈستىدىن يېزىڭ. «كۆرسىتىش» نى بېسىپ، قانداق يېزىلىدىغانلىقىنى كۆرۈڭ.</p>
    <div id="padL"></div>
  </div></div>`;
  sheet(`${esc(L.name)} <span class="ar" style="font-size:1.4em">${esc(ch)}</span>`,`${esc(C.lgroups[L.group].title)} · <span dir="ltr">${i+1} / ${LET.length}</span>`,body,
    {prev:i>0?()=>swap(()=>letterSheet(i-1)):null,next:i<LET.length-1?()=>swap(()=>letterSheet(i+1)):null});
  pad($("padL"),ch==="ة"?"ـة":ch,()=>P.letters[ch]);playSeq([L.na,L.sa,L.na])}

/* ---------- harakat sheet ---------- */
function harSheet(i){const H=HAR[i],w=byId[H.ex];P.har[H.k]=1;save();
  const body=`<div class="two"><div>
    <div class="big"><span class="ar" style="color:var(--red)">${esc(H.mark)}</span>
      <div class="vs"><div><span class="g ar">${esc(H.mark)}</span><small>ئەرەبچە</small></div><i>=</i><div><span class="g">${esc(H.ug)}</span><small>ئۇيغۇرچە</small></div></div>
      <p style="margin-top:10px;font-weight:700;text-align:start">${esc(H.say)}</p>
      <div class="say"><button class="btn wide" data-play="${[H.sa,"audio/"+w.id].filter(Boolean).join(",")}">${ic("speaker")} ئاڭلاش</button></div></div>
  </div><div>
    <div class="k" style="margin-top:0">${ic("pic")} مىسال سۆز</div>
    <button class="exw" data-word="${esc(w.id)}"><img src="thumbs/${esc(w.id)}.jpg" alt=""><span><span class="ar">${esc(w.word)}</span><b>${esc(w.read)}</b> = ${esc(w.meaning)}</span></button>
    <div class="k">${ic("marks")} ھەرپمۇ ھەرپ</div>${spellHTML(w.word)}
    <p class="note" style="margin-top:6px">ھەر بىر ھەرپنىڭ ئاستىدا ئۇيغۇرچە ئوقۇلۇشى بار. ھەرپنى بېسىڭ، ئۇنىڭ دەرسى ئېچىلىدۇ.</p>
  </div></div>`;
  sheet(esc(H.name),`${esc(H.where)} · <span dir="ltr">${i+1} / ${HAR.length}</span>`,body,{prev:i>0?()=>swap(()=>harSheet(i-1)):null,next:i<HAR.length-1?()=>swap(()=>harSheet(i+1)):null});
  playSeq([H.sa,"audio/"+w.id])}

/* ---------- word sheet ---------- */
function wordSheet(id,list){const w=byId[id],ids=list||inG(w.group).map(x=>x.id),k=ids.indexOf(id);
  const tan=/[\u064B-\u064D]/.test(w.word);
  const body=`<video id="wv" controls playsinline preload="auto" src="videos/w_${esc(id)}.mp4"></video>
  <div class="say"><button class="btn gold" data-play="audio/${esc(id)}">${ic("speaker")} ئەرەبچىسىنى ئاڭلاش</button><button class="btn soft" id="slow">${ic("speaker")} ئاستا ئاڭلاش</button></div>
  <div class="two"><div>
    <div class="k">${ic("marks")} ھەرپمۇ ھەرپ ئوقۇيلى</div>${spellHTML(w.word)}
    <p style="margin-top:8px;font-weight:800">ئوقۇلۇشى: <span style="color:var(--teal2);font-size:1.3em">${esc(w.read)}</span></p>
    ${tan?`<p class="note">ئاخىرىدىكى قوش ھەرىكەت (تەنۋىن) «ن» ئاۋازى بېرىدۇ، ئەمما سۆزدە توختىغاندا ئوقۇلمايدۇ.</p>`:""}
    <div class="k">${ic("pic")} مەنىسى ۋە ئەسلەش</div>
    <div class="box"><p style="font-size:1.3rem;font-weight:900"><span class="ar" style="font-size:1.5em">${esc(w.word)}</span> = ${esc(w.meaning)}</p>
      <p>ئوخشاش ئۇيغۇرچە سۆز: <b style="color:var(--red)">${esc(w.link)}</b></p><p class="note">${esc(w.sentence)}</p></div>
  </div><div>
    <div class="k">${ic("pen")} بارمىقىڭىز بىلەن يېزىڭ</div><div id="padW"></div>
  </div></div>`;
  sheet(`${esc(w.meaning)} · <span class="ar">${esc(w.word)}</span>`,`${w.group}-دەرس: ${esc(TH[w.group])} · <span dir="ltr">${k+1} / ${ids.length}</span>`,body,
    {prev:k>0?()=>swap(()=>wordSheet(ids[k-1],list)):null,next:k<ids.length-1?()=>swap(()=>wordSheet(ids[k+1],list)):null});
  const v=$("wv");v.playbackRate=v.defaultPlaybackRate=P.set.sp;v.addEventListener("ended",()=>seen(id));const p=v.play();if(p)p.catch(()=>{});
  $("slow").onclick=()=>{v.pause();au.src=`audio/${id}.mp3`;au.playbackRate=.7;au.play().catch(()=>{})};
  pad($("padW"),bare(w.word),()=>{P.words[id]=P.words[id]||{lv:0,due:addDays(1)};return P.words[id]})}

/* ---------- lesson player ---------- */
let PL=null;
function playlist(items,title,after){PL={items,i:0,title,after};
  sheet(esc(title),"",`<video id="vid" controls playsinline preload="auto"></video><div class="ctl"><button class="btn soft" id="pPrev">${ic("prev")} ئالدىنقى</button><button class="btn gold mid" id="pSay">${ic("speaker")} ئەرەبچىسىنى ئاڭلاش</button><button class="btn soft" id="pNext">كېيىنكى ${ic("next")}</button></div><div class="chips" id="pChips"></div><p id="pMore" style="margin-top:14px"></p>`,null);
  const v=$("vid");v.addEventListener("ended",ended);$("pPrev").onclick=()=>go(PL.i-1);
  $("pNext").onclick=()=>{if(PL.i===PL.items.length-1&&PL.after)PL.after();else go(PL.i+1)};
  $("pSay").onclick=()=>{v.pause();say(PL.items[PL.i].w)};
  $("pChips").onclick=e=>{const b=e.target.closest("[data-i]");if(b)go(+b.dataset.i)};go(items._i||0)}
const label=it=>it.w?byId[it.w].meaning:it.kind==="intro"?"كىرىش":"سىناق";
function go(i){if(!PL||i<0||i>=PL.items.length)return;PL.i=PL.items._i=i;const it=PL.items[i],v=$("vid"),last=i===PL.items.length-1;
  v.src=`videos/${it.f}.mp4`;v.playbackRate=v.defaultPlaybackRate=P.set.sp;const p=v.play();if(p)p.catch(()=>{});
  const w=it.w&&byId[it.w];$("pSay").hidden=!w;$("pPrev").disabled=i===0;
  $("pNext").innerHTML=last&&PL.after?`سىناققا ئۆتۈش ${ic("next")}`:`كېيىنكى ${ic("next")}`;$("pNext").disabled=last&&!PL.after;
  $("pMore").innerHTML=w?`<button class="btn soft" data-word="${esc(w.id)}">${ic("marks")} <span class="ar" style="font-size:1.3em">${esc(w.word)}</span> نى ھەرپمۇ ھەرپ ئوقۇش ۋە يېزىش</button>`:"";
  $("pChips").innerHTML=PL.items.map((x,j)=>`<button data-i="${j}" class="${j===i?"on":""} ${x.w&&st(x.w)?"seen":""}">${esc(label(x))}</button>`).join("")}
function ended(){if(!PL)return;const it=PL.items[PL.i];if(it.w)seen(it.w);
  if(PL.i<PL.items.length-1)setTimeout(()=>{if(PL&&ov.classList.contains("on")&&$("vid"))go(PL.i+1)},1200);
  else if(PL.after){const f=PL.after;setTimeout(()=>{if(PL&&ov.classList.contains("on"))f()},800)}}
function playLesson(g){const items=[{f:`intro_${g}`,kind:"intro"},...inG(g).map(w=>({f:`w_${w.id}`,w:w.id})),{f:`test_${g}`,kind:"test"}];open(()=>playlist(items,`${g}-دەرس: ${TH[g]}`,()=>{P.lessons[g]=Object.assign(P.lessons[g]||{},{watched:true});save();swap(()=>quiz(inG(g),`${g}-دەرس سىنىقى`,g))}))}
function playWords(ids,i0){const items=ids.map(x=>({f:`w_${x}`,w:x}));items._i=i0||0;open(()=>playlist(items,"تەكرار ۋىدىيولىرى",null))}

/* ---------- word quiz ---------- */
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
let QZ=null;
function quiz(words,title,g){PL=null;const qs=shuffle(words).slice(0,10).map((w,i)=>{const same=W.filter(x=>x.id!==w.id&&x.meaning!==w.meaning&&x.group===w.group),pool=shuffle(same.length>=2?same:W.filter(x=>x.id!==w.id)).slice(0,2);return{w,dir:i%2?"ug":"ar",opts:shuffle([w,...pool])}});
  QZ={qs,i:0,ok:0,miss:[],title,g,words};sheet(esc(title),"توغرا جاۋابنى تاللاڭ",`<div class="q" id="qq"></div>`,null);showQ()}
function showQ(){const q=QZ.qs[QZ.i],w=q.w,ar=q.dir==="ar";
  $("qq").innerHTML=`<div class="cnt">سوئال <span dir="ltr">${QZ.i+1} / ${QZ.qs.length}</span></div>${ar?`<div class="prompt ar">${esc(w.word)}</div><div class="ask">بۇ سۆزنىڭ مەنىسى نېمە؟</div><button class="btn gold" id="qs">${ic("speaker")} ئاڭلاش</button>`:`<div class="prompt">${esc(w.meaning)}</div><div class="ask">ئەرەبچىدە قايسى؟</div>`}
  <div class="opts">${q.opts.map((o,j)=>`<button data-o="${j}" class="${ar?"":"ar"}">${esc(ar?o.meaning:o.word)}</button>`).join("")}</div><div class="fb" id="fb" role="status"></div>`;
  if(ar){$("qs").onclick=()=>say(w.id);say(w.id)}
  $("qq").querySelector(".opts").onclick=e=>{const b=e.target.closest("[data-o]");if(!b||QZ.lock)return;pick(+b.dataset.o)};QZ.lock=false}
function pick(j){const q=QZ.qs[QZ.i],ok=q.opts[j].id===q.w.id;QZ.lock=true;
  $("qq").querySelectorAll(".opts button").forEach((b,k)=>b.classList.add(q.opts[k].id===q.w.id?"good":k===j?"bad":"dim"));
  if(ok)QZ.ok++;else QZ.miss.push(q.w);answer(q.w.id,ok);save();say(q.w.id);const last=QZ.i===QZ.qs.length-1;
  $("fb").innerHTML=`<p style="margin:0 0 10px">${ok?"توغرا! بارىكاللا.":`توغرا جاۋاب: <span class="ar" style="font-size:1.5em">${esc(q.w.word)}</span> = ${esc(q.w.meaning)} (${esc(q.w.read)} ≈ ${esc(q.w.link)})`}</p><button class="btn" id="qn">${last?"نەتىجىنى كۆرۈش":"داۋاملاشتۇرۇش"} ${ic("next")}</button>`;
  $("qn").onclick=()=>{if(last)result();else{QZ.i++;showQ()}};$("qn").focus()}
function result(){const n=QZ.qs.length,s=QZ.ok;
  if(QZ.g){const l=P.lessons[QZ.g]||{};l.best=Math.max(l.best||0,s);if(s>=7)l.done=true;P.lessons[QZ.g]=l}save();
  const msg=s===n?"ئاپىرىن! ھەممىسىنى بىلدىڭىز.":s>=7?"ناھايىتى ياخشى! بۇ دەرس تامام.":"ياخشى باشلىنىش. خاتا بولغان سۆزلەرنى يەنە بىر قېتىم كۆرۈڭ.";
  $("qq").innerHTML=`<div class="res"><div class="score">${s} / ${n}</div><p style="font-size:1.3rem;font-weight:900">${esc(msg)}</p>${QZ.miss.length?`<div>خاتا بولغان سۆزلەر:</div><div class="miss">${QZ.miss.map(w=>`<span><span class="ar" style="font-size:1.5em">${esc(w.word)}</span> = ${esc(w.meaning)}</span>`).join("")}</div>`:""}
  <div class="acts">${QZ.miss.length?`<button class="btn gold" id="rw">خاتالارنى كۆرۈش</button>`:""}<button class="btn soft" id="ra">قايتىلاش</button>${QZ.g&&QZ.g<5?`<button class="btn" id="rn">${QZ.g+1}-دەرسكە ئۆتۈش</button>`:""}<button class="btn teal" data-close>تاقاش</button></div></div>`;
  const m=QZ.miss.map(w=>w.id),words=QZ.words,t=QZ.title,g=QZ.g;
  const mi=m.map(x=>({f:`w_${x}`,w:x}));$("rw")&&($("rw").onclick=()=>swap(()=>playlist(mi,"خاتا بولغان سۆزلەر",null)));$("ra").onclick=()=>swap(()=>quiz(words,t,g));$("rn")&&($("rn").onclick=()=>{STACK=[];playLesson(g+1)})}

/* ---------- harakat quiz ---------- */
function hQuiz(){const fam=LET.filter(l=>l.group==="same"&&l.ch!=="ه");const T=[["\u064E","ە"],["\u0650","ى"],["\u064F","ۇ"],["\u064C","ۇن"],["\u064Eا","ا"]];
  const qs=Array.from({length:8},()=>{const l=fam[Math.floor(Math.random()*fam.length)],t=T[Math.floor(Math.random()*T.length)],others=shuffle(T.filter(x=>x!==t)).slice(0,2);
    return{ar:l.ch+t[0],ok:l.ug+t[1],opts:shuffle([t,...others]).map(x=>l.ug+x[1])}});
  let i=0,ok=0;sheet("ھەرىكەت سىنىقى","بۇ قانداق ئوقۇلىدۇ؟",`<div class="q" id="qq"></div>`,null);
  const show=()=>{const q=qs[i];$("qq").innerHTML=`<div class="cnt">سوئال <span dir="ltr">${i+1} / ${qs.length}</span></div><div class="prompt ar">${esc(q.ar)}</div><div class="ask">بۇ قانداق ئوقۇلىدۇ؟</div><div class="opts">${q.opts.map((o,j)=>`<button data-o="${j}">${esc(o)}</button>`).join("")}</div><div class="fb" id="fb"></div>`;
    let lock=false;$("qq").querySelector(".opts").onclick=e=>{const b=e.target.closest("[data-o]");if(!b||lock)return;lock=true;const good=q.opts[+b.dataset.o]===q.ok;if(good)ok++;
      $("qq").querySelectorAll(".opts button").forEach((x,k)=>x.classList.add(q.opts[k]===q.ok?"good":x===b?"bad":"dim"));
      $("fb").innerHTML=`<p style="margin:0 0 10px">${good?"توغرا! بارىكاللا.":"توغرا جاۋاب: "+esc(q.ok)}</p><button class="btn" id="qn">داۋاملاشتۇرۇش ${ic("next")}</button>`;
      $("qn").onclick=()=>{i++;if(i<qs.length)show();else{P.hq=Math.max(P.hq||0,ok);save();$("qq").innerHTML=`<div class="res"><div class="score">${ok} / ${qs.length}</div><p style="font-size:1.3rem;font-weight:900">${ok>=6?"ناھايىتى ياخشى! ھەرىكەتلەرنى بىلىسىز.":"يەنە بىر قېتىم ھەرىكەتلەرنى كۆرۈپ چىقىڭ."}</p><div class="acts"><button class="btn soft" id="ra">قايتىلاش</button><button class="btn teal" data-close>تاقاش</button></div></div>`;$("ra").onclick=()=>swap(hQuiz)}};$("qn").focus()}};show()}

/* ---------- page renders ---------- */
const STAGES=[
 {k:"herpler",t:"ھەرپلەر",i:"pen",c:"#b8142f",d:"28 ھەرپ، ئۇيغۇرچە بىلەن سېلىشتۇرۇپ",prog:()=>[LET.filter(l=>P.letters[l.ch]).length,LET.length]},
 {k:"herikat",t:"ھەرىكەتلەر",i:"marks",c:"#1f4fa0",d:"كىچىك بەلگىلەر — سوزۇق تاۋۇشلار",prog:()=>[HAR.filter(h=>P.har[h.k]).length,HAR.length]},
 {k:"sozler",t:"رەسىملىك سۆزلەر",i:"pic",c:"#14804a",d:`${G.length} دەرس، ${W.length} سۆز، ۋىدىيو`,prog:()=>[learned().length,W.length]},
 {k:"ibare",t:"كۈندىلىك سۆزلەر",i:"chat",c:"#c98f00",d:"سالام، شۈكۈر، دۇئا جۈملىلىرى",prog:()=>[PHR.filter((p,i)=>P.phr["d"+i]).length,PHR.length]},
 {k:"namaz",t:"فاتىھە ۋە ناماز",i:"mosque",c:"#1a1414",d:"سۆزمۇ سۆز چۈشىنىش",prog:()=>[FAT.filter(f=>P.fat[f.n]).length+SAL.filter((p,i)=>P.phr["s"+i]).length,FAT.length+SAL.length]}];
function nextLesson(){return G.find(g=>!(P.lessons[g]&&P.lessons[g].done))||1}
function contTarget(){const s=STAGES.findIndex(x=>{const[a,b]=x.prog();return a<b});
  if(s===0){const i=LET.findIndex(l=>!P.letters[l.ch]);return{s,go:()=>open(()=>letterSheet(i)),pic:`<span class="glyph ar">${esc(LET[i].ch)}</span>`,t:`ھەرپ: ${LET[i].name}`}}
  if(s===1){const i=HAR.findIndex(h=>!P.har[h.k]);return{s,go:()=>open(()=>harSheet(i)),pic:`<span class="glyph ar">${esc(HAR[i].mark)}</span>`,t:HAR[i].name}}
  if(s===2){const g=nextLesson(),w=inG(g).find(x=>!st(x.id))||inG(g)[0];return{s,go:()=>playLesson(g),pic:`<img src="thumbs/${esc(w.id)}.jpg" alt="">`,t:`${g}-دەرس: ${TH[g]}`}}
  if(s===3){const p=PHR.find((x,i)=>!P.phr["d"+i]);return{s,go:()=>location.hash="ibare",pic:`<span class="glyph ar" style="font-size:3.4rem">${esc(p.ar)}</span>`,t:p.meaning}}
  return{s:4,go:()=>location.hash="namaz",pic:`<span class="glyph ar" style="font-size:3rem">${esc(FAT[0].ar)}</span>`,t:"فاتىھە سۈرىسى"}}
function render(){document.querySelectorAll(".wn").forEach(e=>e.textContent=W.length);
  const D=due().length,nL=LET.filter(l=>P.letters[l.ch]).length,nW=learned().length;
  document.querySelectorAll(".dueb").forEach(b=>{b.hidden=!D;b.textContent=D});
  const c=contTarget(),S=STAGES[c.s];
  const [ca,cb]=S.prog(),cp=Math.round(ca/Math.max(1,cb)*100);
  const glyph=(c.pic.match(/class="glyph ar"[^>]*>([^<]*)</)||[])[1]||"",img=(c.pic.match(/<img[^>]*>/)||[])[0];
  $("cont").innerHTML=`<span class="n-pd">${img||(glyph&&glyph.length<3?`<span class="ar n-gold">${glyph}</span>`:icf(S.i))}</span><span class="n-pt"><small>دەرسنى داۋاملاشتۇرۇش · ${esc(S.t)}</small><b>${esc(c.t)}</b><span class="n-bar"><i style="width:${Math.max(4,cp)}%"></i></span></span><span class="n-play">${ic("play")}</span>`;
  $("cont").onclick=c.go;
  const AR=(w,h)=>`<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path d="${archPath(w,h)}" fill="url(#archF)" stroke="url(#foilS)" stroke-width="1.2"/><path d="${archPath(w-12,h-12)}" transform="translate(6 6)" fill="none" stroke="#dcb468" stroke-opacity=".25" stroke-width=".8"/></svg>`;
  $("kg").innerHTML=[["darslar","book","دەرسلەر",`${STAGES.length} باسقۇچ`],["quran","quran","قۇرئان",`${QS.length+1} سۈرە`],["kitab","scroll","ھەدىس ۋە دۇئا",`${L.hadith.length+L.dua.length}`],["peyghember","lamp","قىسسەلەر",`${L.prophets.length} پەيغەمبەر`]]
    .map(([h,i,t,n])=>`<a class="n-arch" href="#${h}">${AR(82,122)}<span class="ic">${icf(i)}</span><b>${t}</b><small>${n}</small></a>`).join("");
  $("nSum").innerHTML=`<div><b class="n-gold">${nL}</b><small>ھەرپ</small></div><i></i><div><b class="n-gold">${nW}</b><small>سۆز</small></div><i></i><div><b class="n-gold">${D}</b><small>بۈگۈنكى تەكرار</small></div>`;
  const N=STAGES.length,H=96,X=i=>i%2?64:36;
  $("path").innerHTML=`<svg class="n-pth" viewBox="0 0 100 ${N*H}" preserveAspectRatio="none" aria-hidden="true"><path d="M${X(0)} ${H/2} ${STAGES.slice(1).map((_,i)=>{const y0=i*H+H/2,y1=(i+1)*H+H/2;return`C${X(i)} ${y0+52} ${X(i+1)} ${y1-52} ${X(i+1)} ${y1}`}).join(" ")}" fill="none" stroke="url(#foilS)" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`+
    STAGES.map((s,i)=>{const[a,b]=s.prog(),m=a>=b?"done":i===c.s?"cur":"";const lab=i%2?`left:0;width:calc(64% - 48px);text-align:left`:`right:0;width:calc(64% - 48px);text-align:right`;
      return`<a class="n-step ${m}" href="#${s.k}"><span class="n-nd" style="left:calc(${X(i)}% - 36px)"><svg viewBox="0 0 72 72" aria-hidden="true"><g transform="translate(36 36)"><rect x="-24" y="-24" width="48" height="48" class="o"/><rect x="-24" y="-24" width="48" height="48" transform="rotate(45)" class="o"/><circle r="19" class="i"/></g></svg><span class="n-ni">${m==="done"?ic("check"):icf(s.i)}</span></span>
      <span class="n-nl" style="${lab}"><b>${i+1}. ${esc(s.t)}${m==="cur"?` <em dir="ltr">${Math.round(a/b*100)}%</em>`:""}</b><small>${esc(s.d)}</small><small dir="ltr" style="display:inline-block">${a} / ${b}</small></span></a>`}).join("");
  renderStages();renderLetters();renderHar();renderLessons();renderPhr();renderSal();renderRev();renderList();renderLib()}
const ck=on=>`<span class="ck ${on?"on":""}">${on?ic("check"):""}</span>`;
function renderStages(){const L=g=>LET.filter(l=>l.group===g),done=g=>L(g).every(l=>P.letters[l.ch]);
  const rows=[
   [STAGES[0],[...["same","same2","new"].map(g=>({on:done(g),b:C.lgroups[g].title,s:`${L(g).length} ھەرپ: ${L(g).map(l=>l.ch).join(" ")}`,a:`<a class="btn" href="#herpler">${ic("play")} ئېچىش</a>`}))]],
   [STAGES[1],[{on:HAR.every(h=>P.har[h.k]),b:"سەككىز بەلگە",s:HAR.map(h=>h.name).join("، "),a:`<a class="btn" href="#herikat">${ic("play")} ئېچىش</a>`},{on:P.hq>=6,b:"ھەرىكەت سىنىقى",s:P.hq?`ئەڭ ياخشى نەتىجە: ${P.hq} / 8`:"8 سوئال",a:`<button class="btn gold" data-hq>${ic("quiz")} سىناق</button>`}]],
   [STAGES[2],G.map(g=>{const n=inG(g).filter(w=>st(w.id)).length,l=P.lessons[g]||{};return{on:l.done,b:`${g}-دەرس: ${TH[g]}`,s:`${n} / 10 سۆز كۆرۈلدى${l.best!=null?` · سىناق: ${l.best} / 10`:""}`,a:`<button class="btn" data-lesson="${g}">${ic("video")} كۆرۈش</button><button class="btn teal" data-lquiz="${g}">${ic("quiz")} سىناق</button>`}})],
   [STAGES[3],[{on:PHR.every((p,i)=>P.phr["d"+i]),b:"كۈندىلىك جۈملىلەر",s:`${PHR.length} جۈملە: ${PHR.slice(0,4).map(p=>p.read).join("، ")} ...`,a:`<a class="btn" href="#ibare">${ic("play")} ئېچىش</a>`}]],
   [STAGES[4],[{on:FAT.every(f=>P.fat[f.n]),b:"فاتىھە سۈرىسى",s:"7 ئايەت، سۆزمۇ سۆز مەنىسى",a:`<a class="btn" href="#namaz">${ic("play")} ئېچىش</a>`},{on:SAL.every((p,i)=>P.phr["s"+i]),b:"نامازدىكى سۆزلەر",s:SAL.map(p=>p.read).slice(0,3).join("، ")+" ...",a:`<a class="btn" href="#namaz">${ic("play")} ئېچىش</a>`}]]];
  $("stages").innerHTML=rows.map(([S,rs],i)=>`<div class="stg" style="--c:${S.c}"><header><span class="tile">${icf(S.i)}</span><b>${i+1}-باسقۇچ · ${esc(S.t)}<small>${esc(S.d)}</small></b></header>${rs.map(r=>`<div class="row">${ck(r.on)}<div class="tx"><b>${esc(r.b)}</b><small>${esc(r.s)}</small></div><div class="acts">${r.a}</div></div>`).join("")}</div>`).join("")}
function renderLetters(){$("letters").innerHTML=["same","same2","new"].map(g=>`<div class="gh"><span class="dot" style="background:${GRPC[g]}"></span><div><b>${esc(C.lgroups[g].title)}</b><span>${esc(C.lgroups[g].text)}</span></div></div>
  <div class="lgrid">${LET.map((l,i)=>l.group!==g?"":`<button class="lt ${g}" data-letter="${i}">${P.letters[l.ch]&&P.letters[l.ch].st?ic("star","st"):""}<span class="ar">${esc(l.ch)}</span><small>${esc(l.name)}</small><span class="eq">${g==="same"?"=":"≈"} ${esc(l.ug)}</span></button>`).join("")}</div>`).join("")}
function renderHar(){$("hintro").textContent=C.hintro;$("hgrid").innerHTML=HAR.map((h,i)=>`<button class="hc" data-har="${i}"><span class="ar">${esc(h.mark)}</span><span><b>${esc(h.name)}</b><small>= ${esc(h.ug)} · ${esc(h.where)}</small></span>${P.har[h.k]?ic("check","st"):""}</button>`).join("")}
function wcard(w){return`<button class="wc" data-word="${esc(w.id)}">${lvDots(w.id)}<img loading="lazy" src="thumbs/${esc(w.id)}.jpg" alt=""><span class="ar">${esc(w.word)}</span><small>${esc(w.read)} ≈ ${esc(w.link)}<br><b>${esc(w.meaning)}</b></small></button>`}
function renderLessons(){$("lessons").innerHTML=G.map(g=>{const ws=inG(g),n=ws.filter(w=>st(w.id)).length,l=P.lessons[g]||{};
  return`<div class="lesson"><header><span class="num">${g}</span><h4>${esc(TH[g])}<small>${n} / 10 سۆز${l.best!=null?` · سىناق: ${l.best} / 10`:""}${l.done?" · تامام":""}</small></h4><div class="acts"><button class="btn" data-lesson="${g}">${ic("video")} دەرسنى كۆرۈش</button><button class="btn teal" data-lquiz="${g}">${ic("quiz")} سىناق</button></div></header><div class="bar"><i style="width:${n*10}%"></i></div><div class="grid">${ws.map(wcard).join("")}</div></div>`}).join("")}
function pcard(p,key){const on=P.phr[key];return`<div class="pc ${on?"done":""}"><div class="top"><span class="ar">${esc(p.ar)}</span><button class="round" data-phr="${key}" aria-label="ئاڭلاش">${ic("speaker")}</button></div><div class="rd">${esc(p.read)}</div><div class="mn">${esc(p.meaning)}</div><div class="use">${esc(p.use)}</div><div class="gl">${p.gloss.map(([a,u])=>`<span><span class="ar">${esc(a)}</span><small>${esc(u)}</small></span>`).join("")}</div></div>`}
function renderPhr(){$("phrases").innerHTML=PHR.map((p,i)=>pcard(p,"d"+i)).join("")}
function renderSal(){$("salah").innerHTML=SAL.map((p,i)=>pcard(p,"s"+i)).join("");
  $("fatiha").innerHTML=FAT.map(f=>`<div class="ayah"><div class="words"><span class="med">${f.n}</span>${f.gloss.map(g=>g.know?`<button class="aw know" data-wopen="${esc(g.know)}"><span class="ar">${esc(g.ar)}</span><small>${esc(g.ug)}</small></button>`:`<span class="aw"><span class="ar">${esc(g.ar)}</span><small>${esc(g.ug)}</small></span>`).join("")}</div>
   <p class="mn">${esc(f.meaning)}</p><div class="acts">${C.hasRec?`<button class="btn" data-fat="${f.n}" data-k="rec">${ic("play")} قىرائەت</button>`:""}<button class="btn gold" data-fat="${f.n}" data-k="mn">${ic("speaker")} مەنىسىنى ئاڭلاش</button>${P.fat[f.n]?`<span class="ck on" style="align-self:center">${ic("check")}</span>`:""}</div></div>`).join("")}
function renderRev(){const R=learned().sort((a,b)=>st(a.id).due-st(b.id).due),D=due().length;
  $("revGo").disabled=!D;$("revGo").textContent=D?`بۈگۈنكى تەكرار (${D})`:"بۈگۈن تەكرار يوق";$("revAll").disabled=R.length<3;$("revWatch").disabled=!R.length;
  $("revList").innerHTML=R.length?`<div class="grid">${R.map(wcard).join("")}</div>`:`<div class="empty">تېخى سۆز ئۆگەنمىدىڭىز. 3-باسقۇچتىكى بىرىنچى دەرسنى كۆرۈڭ.</div>`}
let LF=0;
const nAr=s=>bare(s).replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/^ال/,"");
const nUg=s=>s.replace(/ئ/g,"").replace(/[،,.!؟?«»\-]/g,"").trim();
function renderList(){const q=$("q").value.trim(),a=nAr(q),u=nUg(q);
  const r=W.filter(w=>(!LF||w.group===LF)&&(!q||nAr(w.word).includes(a)||[w.meaning,w.link,w.read].some(x=>nUg(x).includes(u))));
  $("lf").innerHTML=[0,...G].map(g=>`<button class="chip" data-lf="${g}" aria-pressed="${LF===g}">${g?g+"-دەرس":"ھەممىسى"}</button>`).join("");
  $("tbl").tBodies[0].innerHTML=r.length?r.map(w=>`<tr><td><button data-word="${esc(w.id)}" aria-label="${esc(w.meaning)}"><img loading="lazy" src="thumbs/${esc(w.id)}.jpg" alt=""></button></td><td class="ar">${esc(w.word)}</td><td>${esc(w.read)}</td><td>${esc(w.link)}</td><td><b>${esc(w.meaning)}</b></td><td>${w.group}</td><td><button class="btn gold" data-say="${esc(w.id)}">${ic("speaker")}</button></td></tr>`).join(""):`<tr><td colspan="7"><div class="empty">تېپىلمىدى. باشقا سۆز بىلەن ئىزدەپ بېقىڭ.</div></td></tr>`}
$("q").addEventListener("input",renderList);

/* ---------- page clicks ---------- */
$("main").addEventListener("click",e=>{const t=e.target.closest("[data-letter],[data-har],[data-word],[data-lesson],[data-lquiz],[data-hq],[data-phr],[data-fat],[data-wopen],[data-say],[data-lf]");if(!t)return;const d=t.dataset;
  if(d.letter)open(()=>letterSheet(+d.letter));else if(d.har)open(()=>harSheet(+d.har));else if(d.word)open(()=>wordSheet(d.word));
  else if(d.lesson)playLesson(+d.lesson);else if(d.lquiz)open(()=>quiz(inG(+d.lquiz),`${d.lquiz}-دەرس سىنىقى`,+d.lquiz));else if("hq"in d)open(hQuiz);
  else if(d.phr){const p=d.phr[0]==="d"?PHR[+d.phr.slice(1)]:SAL[+d.phr.slice(1)];playSeq([p.aa,p.sa,p.aa]);P.phr[d.phr]=1;save();setTimeout(render,50)}
  else if(d.fat){const f=FAT[+d.fat-1];playSeq(d.k==="rec"?[f.rec,f.sa]:[f.sa]);P.fat[f.n]=1;save();setTimeout(render,50)}
  else if(d.wopen)open(()=>wordSheet(d.wopen));else if(d.say)say(d.say);else if(d.lf){LF=+d.lf;renderList()}});
$("hQuiz").onclick=()=>open(hQuiz);
$("revGo").onclick=()=>{const D=due();if(D.length)open(()=>quiz(D,"بۈگۈنكى تەكرار",null))};
$("revAll").onclick=()=>open(()=>quiz(learned(),"ئۆگەنگەنلىرىمدىن سىناق",null));
$("revWatch").onclick=()=>{const R=learned().sort((a,b)=>st(a.id).due-st(b.id).due).map(w=>w.id);if(R.length)playWords(R,0)};

/* ---------- word list download / copy ---------- */
const listText=()=>W.map(w=>`${w.group}-دەرس\t${w.word}\t${w.read}\t≈ ${w.link}\t= ${w.meaning}`).join("\n");
$("cp").onclick=async()=>{try{await navigator.clipboard.writeText(listText());$("cpMsg").textContent="كۆچۈرۈلدى."}catch(e){$("cpMsg").textContent="كۆچۈرۈلمىدى."}};
function sheetHTML(){return`<!DOCTYPE html><html lang="ug" dir="rtl"><head><meta charset="utf-8"><title>مۆمىن · سۆز تىزىملىكى</title><style>body{font:18px/1.6 'Noto Sans Arabic','UKIJ Tuz Tom','Microsoft Uighur',sans-serif;margin:24px;color:#111}h1{font-size:26px}h2{font-size:20px;margin:22px 0 6px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:6px 10px;text-align:right}td.a{font-size:30px;font-family:'Amiri','Traditional Arabic',serif}</style></head><body><h1>رەسىملىك ئەرەبچە · 50 قۇرئان سۆزى</h1>${G.map(g=>`<h2>${g}-دەرس: ${esc(TH[g])}</h2><table><tr><th>ئەرەبچە</th><th>ئوقۇلۇشى</th><th>ئوخشاش سۆز</th><th>مەنىسى</th></tr>${inG(g).map(w=>`<tr><td class="a">${esc(w.word)}</td><td>${esc(w.read)}</td><td>${esc(w.link)}</td><td>${esc(w.meaning)}</td></tr>`).join("")}</table>`).join("")}<h2>كۈندىلىك سۆزلەر</h2><table><tr><th>ئەرەبچە</th><th>ئوقۇلۇشى</th><th>مەنىسى</th></tr>${C.phrases.map(p=>`<tr><td class="a">${esc(p.ar)}</td><td>${esc(p.read)}</td><td>${esc(p.meaning)}</td></tr>`).join("")}</table></body></html>`}
(async()=>{try{const d=await window.claude?.use?.("downloads");if(!d)return;$("dl").hidden=false;$("dl").onclick=async()=>{try{await d.save({filename:"arabche-sozler.html",data:new Blob([sheetHTML()],{type:"text/html"})});$("cpMsg").textContent="چۈشۈرۈلدى. ئېچىپ بېسىپ چىقارسىڭىز بولىدۇ."}catch(e){$("cpMsg").textContent="چۈشۈرۈلمىدى."}}}catch(e){}})();
addEventListener("claude:export",e=>e.detail.setRows("#tbl",W.map(w=>({"دەرس":String(w.group),"ئەرەبچە":w.word,"ئوقۇلۇشى":w.read,"ئوخشاش سۆز":w.link,"مەنىسى":w.meaning}))));

/* ---------- settings ---------- */
function applySet(){document.documentElement.style.setProperty("--z",P.set.z);
  for(const[id,k]of[["sz","z"],["sp","sp"],["gd","gd"]])$(id).querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(+b.dataset.v===+P.set[k])))}
for(const[id,k]of[["sz","z"],["sp","sp"],["gd","gd"]])$(id).onclick=e=>{const b=e.target.closest("button");if(!b)return;P.set[k]=+b.dataset.v;save();applySet()};
let resetArm=false;$("reset").onclick=()=>{if(!resetArm){resetArm=true;$("reset").textContent="راستىنلا ئۆچۈرەمسىز؟ يەنە بىر قېتىم بېسىڭ";return}
  const s=P.set;P=fresh();P.set=s;save();resetArm=false;$("reset").textContent="ئۆچۈرۈلدى";render()};


/* ---------- Quran + library ---------- */
const QS=L.quran,byS=Object.fromEntries(QS.map(s=>[s.id,s]));
const mark=(k,id)=>{if(!P.lib[k][id]){P.lib[k][id]=1;save();setTimeout(render,60)}};
const LIBS=[
 {k:"quran",im:"quran",t:"قۇرئان",d:"قىسقا سۈرىلەر، سۆزمۇ سۆز",i:"quran",c:"#0f2f40",n:()=>[Object.keys(P.lib.q).length,QS.length]},
 {k:"hadis",im:"andalus",t:"قىسقا ھەدىسلەر",d:"كۈندىلىك ھايات ئۈچۈن",i:"scroll",c:"#9e2f2b",n:()=>[Object.keys(P.lib.h).length,L.hadith.length]},
 {k:"dua",im:"mushaf",t:"دۇئا ۋە زىكىرلەر",d:"قايسى ۋاقىتتا نېمە دەيمىز",i:"moon",c:"#16616a",n:()=>[Object.keys(P.lib.d).length,L.dua.length]},
 {k:"isim",im:"mosque",t:"ئاللاھنىڭ گۈزەل ئىسىملىرى",d:"99 ئىسىم ۋە مەنىسى",i:"star8",c:"#a8833a",n:()=>[Object.keys(P.lib.n).length,99]},
 {k:"peyghember",im:"sunset",t:"پەيغەمبەرلەر قىسسىسى",d:"25 پەيغەمبەر",i:"camel",c:"#24507e",n:()=>[Object.keys(P.lib.p).length,L.prophets.length]}];
const ltile=x=>{const[a,b]=x.n();return`<a class="lt2" href="#${x.k}" style="--c:${x.c}"><span class="med8">${icf(x.i)}</span><b>${esc(x.t)}<small>${esc(x.d)}</small></b><span class="cnt" dir="ltr">${a} / ${b}</span></a>`};
let HF="";
function renderLib(){renderVG();
  if($("tmods"))$("tmods").innerHTML=TM.map((m,i)=>`<a class="lt2" href="#teach-${m.k}" style="--c:${TC[i%5]}"><span class="med8">${icf(m.i)}</span><b>${esc(m.t)}<small>${esc(m.d)}</small></b><span class="cnt" dir="ltr">${m.steps.filter(x=>P.lib.t[x.id]).length} / ${m.steps.length}</span></a>`).join("");
  $("libHub").innerHTML=LIBS.filter(x=>x.k!=="quran").map(ltile).join("");
  document.querySelectorAll(".libt.two:not(#tmods) .med8").forEach((m,i)=>m.innerHTML=icf(i?"repeat":"list"));
  const qn=QS.find(s=>!P.lib.q[s.id])||QS[0];
  $("nQc").innerHTML=qn?`<a class="n-qc fb" href="#sura-${qn.id}"><span class="cpan">${nAtlas("q4","translate(0 -16) scale(.6)")}</span><span class="ctx"><small class="n-lbl">داۋاملاشتۇرۇش</small><b>${esc(qn.ug)} سۈرىسى</b><small>${esc(qn.mug)}${qn.id==="kursi"?"":` · ${qn.ayahs.length} ئايەت`}</small></span><span class="n-play">${ic("play")}</span></a>`:"";
  const row=(href,n,ar,ug,sub,done)=>`<a class="n-sr" href="${href}">${nStar8(n)}<span class="n-st"><b>${ug}</b><small>${sub}</small></span>${done?`<span class="n-ok">${ic("check")}</span>`:""}<span class="ar n-gold n-sa">${ar}</span></a>`;
  const qh=t=>`<h3 class="n-h3">${t}</h3>`;let jz=0;
  $("suras").innerHTML=qh("نامازدا كۆپ ئوقۇلىدىغان سۈرىلەر")+row("#namaz",1,"الفاتحة","فاتىھە","ئېچىلىش · 7 ئايەت",FAT.every(f=>P.fat[f.n]))+
    QS.map(s=>(s.n<105&&!jz++?qh(`جۈز ئەمما · ${QS.filter(x=>x.n<105).length} سۈرە`):"")+row(`#sura-${s.id}`,s.n,esc(s.ar),esc(s.ug),esc(s.mug)+(s.id==="kursi"?"":` · ${s.ayahs.length} ئايەت`),P.lib.q[s.id])).join("");
  const tps=[...new Set(L.hadith.map(h=>h.tp))];
  if($("hf"))$("hf").innerHTML=[`<button class="chip" data-hf="" aria-pressed="${!HF}">ھەممىسى</button>`,...tps.map(t=>`<button class="chip" data-hf="${esc(t)}" aria-pressed="${HF===t}">${esc(t)}</button>`)].join("");
  $("hadis").innerHTML=L.hadith.filter(h=>!HF||h.tp===HF).map(h=>`<div class="hdc ${P.lib.h[h.id]?"done":""}"><div class="tp"><span>${esc(h.tp)}</span><i>${esc(h.src)}</i></div>
    <div class="top"><span class="ar">${esc(h.ar)}</span><button class="round" data-la="${h.id}" data-lk="h" aria-label="ئاڭلاش">${ic("speaker")}</button></div>
    <div class="rd">${esc(h.rd)}</div><div class="mn">${esc(h.mn)}</div><div class="gl">${h.kw.map(([a,u])=>`<span><span class="ar">${esc(a)}</span><small>${esc(u)}</small></span>`).join("")}</div></div>`).join("");
  $("dua").innerHTML=Object.entries(L.dg).map(([g,t])=>`<h3 class="sec">${esc(t)}</h3><div class="cards">${L.dua.filter(d=>d.g===g).map(d=>`<div class="hdc ${P.lib.d[d.id]?"done":""}"><div class="when">${esc(d.when)}</div>
    <div class="top"><span class="ar">${esc(d.ar)}</span><button class="round" data-la="${d.id}" data-lk="d" aria-label="ئاڭلاش">${ic("speaker")}</button></div>
    <div class="rd">${esc(d.rd)}</div><div class="mn">${esc(d.mn)}</div><div class="tp"><i>${esc(d.src)}</i></div></div>`).join("")}</div>`).join("");
  $("isim").innerHTML=L.names.map(n=>`<button class="nm ${P.lib.n[n.n]?"done":""}" data-nm="${n.n}"><i>${n.n}</i><span class="ar">${esc(n.ar)}</span><span class="rd">${esc(n.rd)}</span><small>${esc(n.mn)}</small></button>`).join("");
  const op=[...document.querySelectorAll("#peyghember details[open]")].map(d=>d.dataset.p);
  $("peyghember").innerHTML=L.prophets.map(p=>`<details class="pr ${P.lib.p[p.n]?"done":""}" data-p="${p.n}" ${op.includes(String(p.n))?"open":""}><summary><span class="med8"><b>${p.n}</b></span><span class="t">${esc(p.ug)} ${p.n===25?"":"ئەلەيھىسسالام"}<small>${esc(p.ref)}</small></span><span class="ar">${esc(p.ar)}</span></summary>
    <div class="body">${p.st.map(s=>`<p>${esc(s)}</p>`).join("")}<div class="ib"><b>ئىبرەت:</b> ${esc(p.ib)}</div><div class="rf">قۇرئاندا: ${esc(p.ref)}</div>
    <div class="acts" style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">${p.ua?`<button class="btn gold" data-ps="${p.n}">${ic("speaker")} قىسسىنى ئاڭلاش</button>`:`<span class="note">قىسسىنىڭ ئاۋازى تەييارلىنىۋاتىدۇ...</span>`}<button class="btn soft" data-la="p${p.n}" data-lk="">${ic("speaker")} ئىسمىنى ئەرەبچە ئاڭلاش</button></div></div></details>`).join("")}
const TM=L.teach||[],TC=["#16616a","#7a1830","#9a7430","#1d2f6b","#0f3a33"];

/* ---------- word treasury ---------- */
const VG=L.words||[];
function renderVG(){if(!$("vgroups"))return;$("vcount").textContent=VG.reduce((a,g)=>a+g.w.length,0);
  $("vgroups").innerHTML=VG.map(g=>{const d=g.w.filter(w=>P.lib.v[w.id]).length;return `<a class="n-vt" href="#vocab-${g.k}"><span class="em">${g.e}</span><b>${esc(g.t)}</b><small dir="ltr">${d} / ${g.w.length}</small><span class="bar"><i style="width:${100*d/g.w.length}%"></i></span></a>`}).join("")}
function renderVocab(k,mode){const g=VG.find(x=>x.k===k);if(!g){location.hash="darslar";return}
  const ws=g.w,wa=w=>[`la/${w.id}`,w.ua];
  const head=`<div class="ph"><h2>${g.e} ${esc(g.t)}<small>${ws.length} سۆز · سۆزنى بېسىپ ئاڭلاڭ</small></h2></div>
   <div class="n-vtabs"><button class="btn ${mode?"soft":"gold"}" id="vLearn">${ic("book")} ئۆگىنىش</button><button class="btn ${mode?"gold":"soft"}" id="vQuiz">${ic("check")} سىناق</button></div>`;
  if(!mode){
    $("vocab").innerHTML=head+`<div class="acts" style="display:flex;gap:10px;margin-bottom:14px"><button class="btn" id="vAll">${ic("play")} ھەممىسى</button><button class="btn soft" id="vStop">توختىتىش</button></div>
     <div class="n-vw">${ws.map((w,i)=>`<div class="n-wc" id="wc${i}" data-i="${i}">${w.u?`<span class="u">ئۇيغۇرچىدىمۇ بار</span>`:""}${P.lib.v[w.id]?`<span class="ok">✓</span>`:""}<span class="em">${w.e}</span><span class="ar">${esc(w.ar)}</span><span class="rd">${esc(w.rd)}</span><span class="mn">${esc(w.mn)}</span></div>`).join("")}</div>`;
    const hl=i=>document.querySelectorAll("#vocab .n-wc").forEach((e,j)=>e.classList.toggle("now",j===i));
    const one=(i,done)=>{hl(i);P.lib.v[ws[i].id]=1;save();playSeq(wa(ws[i]),done)};
    const all=i=>{if(i>=ws.length){hl(-1);return}$("wc"+i).scrollIntoView({behavior:"smooth",block:"center"});one(i,()=>setTimeout(()=>all(i+1),500))};
    $("vAll").onclick=()=>all(0);$("vStop").onclick=()=>{stopAudio();hl(-1)};
    document.querySelectorAll("#vocab .n-wc").forEach(e=>e.onclick=()=>one(+e.dataset.i,()=>hl(-1)));
  }else{
    const order=ws.map((_,i)=>i).sort(()=>Math.random()-.5);let q=0,score=0;
    const pool=VG.flatMap(x=>x.w);
    const ask=()=>{if(q>=order.length){$("vocab").innerHTML=head+`<div class="n-qz"><div class="em">${score>=order.length*.8?"🌟":"💪"}</div><h3>${score} / ${order.length}</h3><p>${score>=order.length*.8?"ناھايىتى ياخشى! ماشائاللاھ":"يەنە بىر قېتىم سىناپ بېقىڭ"}</p><button class="btn gold" id="vAgain">قايتا سىناش</button></div>`;bind();$("vAgain").onclick=()=>renderVocab(k,1);return}
      const w=ws[order[q]];const opts=[w];while(opts.length<4){const c=pool[Math.floor(Math.random()*pool.length)];if(!opts.some(o=>o.mn===c.mn))opts.push(c)}opts.sort(()=>Math.random()-.5);
      $("vocab").innerHTML=head+`<div class="n-qz"><div class="qsc" dir="ltr">${q+1} / ${order.length} · ✓ ${score}</div><div class="em">${w.e}</div><div class="ar">${esc(w.ar)}</div><button class="btn soft" id="vSay">${ic("play")} ئاڭلاش</button><div class="opts">${opts.map(o=>`<button data-m="${esc(o.mn)}">${esc(o.mn)}</button>`).join("")}</div></div>`;bind();
      $("vSay").onclick=()=>playSeq([`la/${w.id}`]);playSeq([`la/${w.id}`]);
      document.querySelectorAll("#vocab .opts button").forEach(b=>b.onclick=()=>{if(document.querySelector("#vocab .opts .y"))return;const ok=b.dataset.m===w.mn;
        b.classList.add(ok?"y":"n");document.querySelectorAll("#vocab .opts button").forEach(x=>{if(x.dataset.m===w.mn)x.classList.add("y")});
        if(ok){score++;P.lib.v[w.id]=1;save()}playSeq(ok?[w.ua]:[`la/${w.id}`,w.ua]);setTimeout(()=>{q++;ask()},ok?1300:2400)})};
    ask();
  }
  function bind(){$("vLearn").onclick=()=>{stopAudio();renderVocab(k)};$("vQuiz").onclick=()=>{stopAudio();renderVocab(k,1)}}
  bind()}
function renderTeach(k){const m=TM.find(x=>x.k===k);if(!m){location.hash="darslar";return}
  $("teach").innerHTML=`<div class="ph"><h2>${esc(m.t)}<small>${esc(m.d)} · ${m.steps.length} قەدەم</small></h2></div>
   <div class="acts" style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px"><button class="btn" id="tAll">${ic("play")} ھەممىسىنى ئاڭلاش</button><button class="btn soft" id="tStop">توختىتىش</button></div>
   ${m.steps.map((st,i)=>`<div class="n-tst fbs" id="ts${i}">${nStar8(i+1)}<div class="tx"><h4>${esc(st.t)} ${P.lib.t[st.id]?`<span class="ck">${ic("check")}</span>`:""}</h4><p>${esc(st.d)}</p>
    ${st.ar?`<div class="tar n-gold">${esc(st.ar)}</div>${st.rd?`<div class="trd">${esc(st.rd)}</div>`:""}`:""}
    <div class="acts">${st.ua?`<button class="btn soft" data-ts="${i}" data-k="ua">${ic("speaker")} چۈشەندۈرۈش</button>`:""}${st.ar?`<button class="btn" data-ts="${i}" data-k="ar">${ic("play")} ئەرەبچە ئاڭلاش</button>`:""}</div></div></div>`).join("")}`;
  const hl=i=>document.querySelectorAll("#teach .n-tst").forEach((e,j)=>e.classList.toggle("now",j===i));
  const seq=st=>[st.ua,st.ar?"la/"+st.id:""];
  const pa=i=>{if(i>=m.steps.length){hl(-1);return}hl(i);$("ts"+i).scrollIntoView({behavior:"smooth",block:"center"});P.lib.t[m.steps[i].id]=1;save();playSeq(seq(m.steps[i]),()=>pa(i+1))};
  $("tAll").onclick=()=>pa(0);$("tStop").onclick=()=>{stopAudio();hl(-1)};
  $("teach").onclick=e=>{const b=e.target.closest("[data-ts]");if(!b)return;const i=+b.dataset.ts,st=m.steps[i];hl(i);playSeq([b.dataset.k==="ua"?st.ua:"la/"+st.id],()=>{hl(-1);mark("t",st.id)})}}
function renderSura(id){const s=byS[id];if(!s){location.hash="quran";return}
  $("sura").innerHTML=`<div class="shead"><div class="n-cart"><svg viewBox="0 0 354 132" preserveAspectRatio="none" aria-hidden="true"><path d="M30 6H324Q348 6 348 30V40Q336 66 348 92V102Q348 126 324 126H30Q6 126 6 102V92Q18 66 6 40V30Q6 6 30 6Z" fill="#0e1736" stroke="url(#foilS)" stroke-width="1.5"/><path d="M36 14H318Q340 14 340 36V44Q330 66 340 88V96Q340 118 318 118H36Q14 118 14 96V88Q24 66 14 44V36Q14 14 36 14Z" fill="none" stroke="#dcb468" stroke-opacity=".3"/></svg><div class="cin"><span class="ar n-gold">${esc(s.ar)}</span><small>${esc(s.ug)} سۈرىسى · ${esc(s.mug)}${s.ayahs.length>1?` · ${s.ayahs.length} ئايەت`:""}</small></div></div><p>${esc(s.about)}</p>
    <div class="acts"><button class="btn gold" id="sPlay">${ic("play")} ${s.one?"ئايەتنى ئاڭلاش":"پۈتۈن سۈرىنى ئاڭلاش"}</button><button class="btn soft" id="sStop">توختىتىش</button></div></div>
    ${s.ayahs.map((a,i)=>`<div class="ayah" id="ay${i}"><div class="words"><span class="med">${a.n}</span>${a.w.map(([x,u])=>`<span class="aw"><span class="ar">${esc(x)}</span><small>${esc(u)}</small></span>`).join("")}</div>
     <p class="mn">${esc(a.mn)}</p><div class="acts">${a.rec?`<button class="btn" data-ay="${i}">${ic("play")} قىرائەت</button>`:""}${a.ua?`<button class="btn gold" data-aym="${i}">${ic("speaker")} مەنىسىنى ئاڭلاش</button>`:""}</div></div>`).join("")}
    ${s.one?`<div class="box kmn"><b>تولۇق مەنىسى:</b><p class="lead" style="margin:.4rem 0 0">${esc(s.one.mn)}</p></div>`:""}`;
  const hl=i=>document.querySelectorAll("#sura .ayah").forEach((e,k)=>e.classList.toggle("now",k===i));
  const pa=i=>{if(i>=s.ayahs.length){hl(-1);mark("q",s.id);return}hl(i);$("ay"+i).scrollIntoView({behavior:"smooth",block:"center"});playSeq([s.ayahs[i].rec,s.ayahs[i].ua],()=>pa(i+1))};
  $("sPlay").onclick=()=>{if(s.one){hl(-1);playSeq([s.one.rec],()=>pa(0))}else pa(0)};$("sStop").onclick=()=>{stopAudio();hl(-1)};
  $("sura").onclick=e=>{const b=e.target.closest("[data-ay],[data-aym]");if(!b)return;const m=b.dataset.aym!==undefined,i=+(m?b.dataset.aym:b.dataset.ay);hl(i);playSeq([m?s.ayahs[i].ua:s.ayahs[i].rec],()=>{hl(-1);if(i===s.ayahs.length-1)mark("q",s.id)})}}
const UA=Object.fromEntries([...L.hadith,...L.dua].map(x=>[x.id,x.ua]));
$("main").addEventListener("click",e=>{const t=e.target.closest("[data-la],[data-nm],[data-hf],[data-ps]");if(!t)return;const d=t.dataset;
  if(d.ps){const p=L.prophets[+d.ps-1];playSeq([p.ua]);mark("p",d.ps);return}
  if(d.hf!==undefined){HF=d.hf;renderLib();return}
  if(d.nm){document.querySelectorAll(".nm.now").forEach(x=>x.classList.remove("now"));t.classList.add("now");playSeq(["la/n"+d.nm],()=>t.classList.remove("now"));mark("n",d.nm);return}
  playSeq(["la/"+d.la,UA[d.la]]);if(d.lk)mark(d.lk,d.la)});
$("peyghember").addEventListener("toggle",e=>{const d=e.target;if(d.open)mark("p",d.dataset.p)},true);

/* ---------- v6 night home: Id Kah hero, prayer times, hadith carousel ---------- */
document.body.insertAdjacentHTML("afterbegin",NDEF);
$("nHero").innerHTML=`${nPat}<div class="n-stars">${nStars()}</div><div class="n-moon"></div>${nLantern("29%",22,.85)}${nLantern("43%",0,.62)}${nIdkah}<div class="n-haze"></div>
 <div class="n-top"><div><small>ئەسسالامۇ ئەلەيكۇم</small><h1 class="n-gold">مۆمىن</h1>${nOrn}</div><button class="n-av fbs" data-guide="home" aria-label="چۈشەندۈرۈشنى ئاڭلاش">${nic("user")}</button></div>
 <div class="n-bism ar n-gold">بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>`;
$("nHero").querySelector("[data-guide]").innerHTML=nic("user");
$("nRib").innerHTML=nAtlas("rb","translate(0 1) rotate(90) scale(.46)",1);
const toast=m=>{const e=$("nPray").querySelector(".n-prl span");if(!e)return;e.textContent=m;clearTimeout(toast.t);toast.t=setTimeout(renderPray,6000)};
/* prayer times */
const PN=[["fajr","بامدات","بامداتقا","sunrise"],["dhuhr","پېشىن","پېشىنگە","sun"],["asr","ئەسىر","ئەسىرگە","cloudsun"],["maghrib","شام","شامغا","sunset"],["isha","خۇپتەن","خۇپتەنگە","moon2"]];
const LOCK="momin_loc";
function nLoc(){try{const l=JSON.parse(localStorage.getItem(LOCK));if(l&&isFinite(l.lat))return l}catch(e){}
  let tz="";try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone}catch(e){}const c=NCITY[tz]||NCITY["Asia/Riyadh"];return{name:c[0],lat:c[1],lng:c[2],guess:1}}
const hm=d=>d?`${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`:"--:--";
function renderPray(){const L0=nLoc(),now=new Date(),T=prayTimes(now,L0.lat,L0.lng);
  let ni=PN.findIndex(p=>T[p[0]]&&T[p[0]]>now),nt;
  if(ni<0){ni=0;const tm=new Date(now);tm.setDate(tm.getDate()+1);nt=prayTimes(tm,L0.lat,L0.lng).fajr}else nt=T[PN[ni][0]];
  $("nPray").innerHTML=`<div class="n-prl">${nic("pin")}<span>${esc(L0.name)}${L0.guess?" (تەخمىنىي)":""}</span><button id="nGeo">${L0.guess?"ئورنىمنى ئېنىقلاش":"يېڭىلاش"}</button><button id="nAdh" class="${adhOn()?"on":""}" aria-pressed="${adhOn()}">${adhOn()?"🔔 ئەزان ئەسكەرتىشى ئوچۇق":"🔕 ئەزان ئەسكەرتىشى"}</button></div><p class="n-pmsg" id="nPmsg" hidden></p>
   <div class="n-p2h"><span class="ar n-gold">${PN[ni][2]}</span><b id="nCd" dir="ltr"></b><em>قالدى</em></div>
   <div class="n-p2r">${PN.map((p,i)=>{const c=i===ni?"c":(T[p[0]]&&T[p[0]]<now&&ni>0||false)?"d":"";const w=c==="c"?"76 126":"64 96";const [aw,ah]=w.split(" ").map(Number);
     return`<div class="n-p2a ${c}"><svg viewBox="0 0 ${w}" preserveAspectRatio="none" aria-hidden="true"><path d="${archPath(aw,ah)}" class="af"/></svg><span>${nic(p[3],"")}<b>${p[1]}</b><small dir="ltr">${hm(T[p[0]])}</small></span></div>`}).join("")}</div>
   ${adhOn()?`<div class="n-adr">${PN.map((p,i)=>`<button data-adp="${i}" class="${adhSet()[i]?"on":""}${i===ni?" c":""}" aria-pressed="${!!adhSet()[i]}" aria-label="${p[1]} ئەزانى">${adhSet()[i]?"🔔":"🔕"}<small>${adhSet()[i]?"ئوچۇق":"ئاۋازسىز"}</small></button>`).join("")}</div>`:""}`;
  renderPray.next=nt;tickPray();
  $("nAdh").onclick=()=>adhOn()?adhOff():adhStart();
  $("nPray").querySelectorAll("[data-adp]").forEach(b=>b.onclick=()=>{const a=adhSet();a[+b.dataset.adp]=a[+b.dataset.adp]?0:1;try{localStorage.setItem(ADS,JSON.stringify(a))}catch(e){}renderPray();adhStart(1);
    pmsg(`${PN[+b.dataset.adp][1]} ئەزانى ${a[+b.dataset.adp]?"ئوچۇق":"تاقاق (ئاۋازسىز)"}.`)});
  $("nGeo").onclick=()=>{if(!navigator.geolocation){toast("بۇ تېلېفوندا ئورۇن ئېنىقلاش يوق");return}
    $("nGeo").textContent="ئىزدەۋاتىدۇ...";
    navigator.geolocation.getCurrentPosition(p=>{const lat=+p.coords.latitude.toFixed(3),lng=+p.coords.longitude.toFixed(3),put=n=>{try{localStorage.setItem(LOCK,JSON.stringify({name:n,lat,lng}))}catch(e){}renderPray()};put("ئورنىڭىز");if(adhOn())adhStart(1);
      fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat.toFixed(2)}&longitude=${lng.toFixed(2)}&localityLanguage=ug`).then(r=>r.json()).then(d=>{const n=[d.city||d.locality||d.principalSubdivision,d.countryName].filter(Boolean).join("، ");if(n)put(n)}).catch(()=>{})},
      ()=>{$("nGeo").textContent="ئورنىمنى ئېنىقلاش";toast("ئورۇن ئېنىقلانمىدى. تېلېفون تەڭشىكىدە ئىجازەت بېرىڭ.")},{timeout:15000,maximumAge:36e5})}}
function tickPray(){const e=$("nCd");if(!e||!renderPray.next)return;let s=Math.max(0,Math.round((renderPray.next-new Date())/1000));
  if(s===0){renderPray();return}
  e.textContent=`${Math.floor(s/3600)}:${String(Math.floor(s/60)%60).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`}
setInterval(()=>{if(!$("v-home").hidden)tickPray()},1000);
/* adhan notifications: the server (Cloudflare cron) sends a push at each prayer time */
const ADS="momin_adhan_on",adhSet=()=>{try{const a=JSON.parse(localStorage.getItem(ADS));if(Array.isArray(a)&&a.length===5)return a}catch(e){}return[1,1,1,1,1]};
const VPUB="BMvC-0vaq4fw9dG3znNnihvYHVthj-5sccE5zlIm-RPb_d8lL7cY27QvGVxGuPkLocIL6aWe-2PV1H9sOqb-NWw",ADK="momin_adhan";
const adhOn=()=>{try{return localStorage.getItem(ADK)==="1"}catch(e){return false}};
const pmsg=m=>{const e=$("nPmsg");if(!e)return;e.textContent=m;e.hidden=!m};
const u8=b=>{const s=atob((b+"=".repeat((4-b.length%4)%4)).replace(/-/g,"+").replace(/_/g,"/"));return Uint8Array.from(s,c=>c.charCodeAt(0))};
async function adhStart(quiet){
  const ios=/iP(hone|ad|od)/.test(navigator.userAgent),inst=matchMedia("(display-mode: standalone)").matches||navigator.standalone;
  if(!("serviceWorker" in navigator)||!("PushManager" in window)||!("Notification" in window)){pmsg(ios&&!inst?"iPhone دا ئەسكەرتىش ئۈچۈن: Safari نىڭ «ھەمبەھىرلەش» (Share) كۇنۇپكىسىنى بېسىپ «Add to Home Screen» نى تاللاڭ، ئاندىن ئېكراندىكى مۆمىن بەلگىسىدىن ئېچىپ، بۇ كۇنۇپكىنى قايتا بېسىڭ.":"بۇ توركۆرگۈچتە ئەسكەرتىش ئىشلىمەيدۇ. Chrome ياكى Safari دا سىناپ بېقىڭ.");return}
  try{
    if(!quiet)pmsg("ئىجازەت سورالماقتا...");
    if(quiet&&Notification.permission!=="granted")return;
    const perm=await Notification.requestPermission();if(perm!=="granted"){pmsg("ئەسكەرتىشكە ئىجازەت بېرىلمىدى. تېلېفون تەڭشىكىدىن بۇ بەتكە ئەسكەرتىش ئىجازىتى بېرىڭ.");return}
    const reg=await navigator.serviceWorker.register("sw.js");await navigator.serviceWorker.ready;
    const sub=await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(VPUB)});
    const L0=nLoc();
    const r=await fetch("api/sub",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({sub:sub.toJSON(),lat:L0.lat,lng:L0.lng,on:adhSet()})});
    if(!r.ok)throw new Error("server "+r.status);
    try{const c=await caches.open("momin-set");await c.put("/loc",new Response(JSON.stringify({lat:L0.lat,lng:L0.lng})))}catch(e){}
    localStorage.setItem(ADK,"1");renderPray();
    if(!quiet)pmsg(`ئەسكەرتىش ئوچۇق: ھەر ناماز ۋاقتى كىرگەندە (${L0.name}) تېلېفونىڭىزغا خەۋەر كېلىدۇ.`);
  }catch(e){pmsg("ئەسكەرتىشنى ئاچقىلى بولمىدى. سەل تۇرۇپ قايتا سىناڭ.")}}
async function adhOff(){try{localStorage.setItem(ADK,"0");const reg=await navigator.serviceWorker.getRegistration();const sub=reg&&await reg.pushManager.getSubscription();
  if(sub){fetch("api/sub",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({sub:sub.toJSON(),off:1})}).catch(()=>{});await sub.unsubscribe()}}catch(e){}renderPray();pmsg("ئەزان ئەسكەرتىشى تاقالدى.")}
/* adhan sound: plays in the app at prayer time, and when the notification is opened */
function playAdhan(k){const p=PN.find(x=>x[0]===k)||PN[0];stopAudio();
  let ov=$("nAdOv");if(!ov){document.body.insertAdjacentHTML("beforeend",`<div id="nAdOv" class="n-adov" role="dialog" aria-modal="true"><div class="n-adin">${nIdkah}<small class="n-lbl">ناماز ۋاقتى كىردى</small><b class="ar n-gold" id="nAdT"></b><p>ئاللاھۇ ئەكبەر، ئاللاھۇ ئەكبەر</p><button class="btn" id="nAdPlay">${ic("play")} ئەزاننى ئاڭلاش</button><button class="btn soft" id="nAdStop">توختىتىش</button></div></div>`);ov=$("nAdOv");
    $("nAdStop").onclick=()=>{au.pause();ov.classList.remove("on")};$("nAdPlay").onclick=()=>{au.src="adhan.mp3";au.play().catch(()=>{})}}
  $("nAdT").textContent=p[1];ov.classList.add("on");au.src="adhan.mp3";au.play().then(()=>$("nAdPlay").hidden=true).catch(()=>$("nAdPlay").hidden=false);
  au.onended=null}
const ADDONE=new Set();
setInterval(()=>{if(!adhOn())return;const L0=nLoc(),now=new Date(),T=prayTimes(now,L0.lat,L0.lng),on=adhSet();
  PN.forEach((p,i)=>{const t=T[p[0]];if(!on[i]||!t)return;const d=now-t,key=now.toDateString()+p[0];if(d>=0&&d<90000&&!ADDONE.has(key)){ADDONE.add(key);playAdhan(p[0])}})},15000);
navigator.serviceWorker&&navigator.serviceWorker.addEventListener("message",e=>{if(e.data&&e.data.adhan)playAdhan(e.data.adhan)});
{const m=/[?&]adhan=(\w+)/.exec(location.search);if(m)setTimeout(()=>playAdhan(m[1]),600)}
/* hadith carousel */
const HDS=L.hadith.filter(h=>h.ar.length<=64&&h.mn.length<=110).slice(0,7);let hk=0,hHold=0;
function renderHad(){if(!HDS.length){$("nHad").hidden=true;return}
  $("nHad").innerHTML=`${nPat}<div class="n-hch"><span class="n-lbl">✦ بۈگۈنكى ھەدىس</span><button class="n-sm" id="nHp" data-la="${HDS[0].id}" data-lk="h" aria-label="ھەدىسنى ئاڭلاش">${ic("play")}</button></div>
   <div class="n-hcs">${HDS.map((h,i)=>`<div class="n-hs ${i===hk?"on":""}"><div class="ar n-gold">${esc(h.ar)}</div><p>${esc(h.mn)}</p><small>${esc(h.src)}</small></div>`).join("")}</div>
   <div class="n-hcd">${HDS.map((_,i)=>`<i class="${i===hk?"on":""}" data-hk="${i}"></i>`).join("")}</div>`;
  $("nHad").querySelector(".n-hcd").onclick=e=>{const d=e.target.closest("[data-hk]");if(d){hHold=Date.now()+15000;hadGo(+d.dataset.hk)}};
  $("nHp").addEventListener("click",()=>hHold=Date.now()+25000);fitHad()}
function fitHad(){const c=$("nHad").querySelector(".n-hcs");if(!c||!c.offsetWidth)return;let m=0;c.querySelectorAll(".n-hs").forEach(e=>{e.style.position="static";m=Math.max(m,e.offsetHeight);e.style.position=""});c.style.height=m+"px"}
addEventListener("resize",fitHad);addEventListener("hashchange",()=>setTimeout(fitHad,50));document.fonts&&document.fonts.ready.then(fitHad);
function hadGo(n){const S=$("nHad").querySelectorAll(".n-hs"),D=$("nHad").querySelectorAll(".n-hcd i");if(!S.length||n===hk)return;
  const p=hk;S[p].classList.remove("on");S[p].classList.add("out");D[p].classList.remove("on");setTimeout(()=>S[p].classList.remove("out"),900);
  hk=n;S[hk].classList.add("on");D[hk].classList.add("on");$("nHp").dataset.la=HDS[hk].id}
setInterval(()=>{if(!$("v-home").hidden&&Date.now()>hHold&&!document.hidden)hadGo((hk+1)%HDS.length)},6000);
renderPray();renderHad();

/* ---------- routing ---------- */
const VIEWS=["vocab","home","darslar","herpler","herikat","sozler","ibare","namaz","takrar","tizimlik","tengshek","quran","sura","kitab","hadis","dua","isim","peyghember","teach"];
const NAVOF={vocab:"darslar",teach:"darslar",herpler:"darslar",herikat:"darslar",sozler:"darslar",ibare:"darslar",namaz:"darslar",takrar:"darslar",tizimlik:"darslar",sura:"quran",hadis:"kitab",dua:"kitab",isim:"kitab",peyghember:"kitab"};
const GKEY={home:"home",darslar:"path",herpler:"letters",herikat:"harakat",sozler:"words",ibare:"phrases",namaz:"fatiha",takrar:"review",tizimlik:"list",tengshek:"settings"};
let userActed=false;addEventListener("pointerdown",()=>userActed=true,{once:true,capture:true});
function route(){let h=location.hash.slice(1);if(h.startsWith("sura-")){stopAudio();renderSura(h.slice(5));h="sura"}if(h.startsWith("vocab-")){stopAudio();renderVocab(h.slice(6));h="vocab"}if(h.startsWith("teach-")){stopAudio();renderTeach(h.slice(6));h="teach"}const v=VIEWS.includes(h)?h:"home";document.body.dataset.v=v;if(ov.classList.contains("on"))close();
  VIEWS.forEach(x=>$("v-"+x).hidden=x!==v);const ve=$("v-"+v);ve.classList.remove("enter");void ve.offsetWidth;ve.classList.add("enter");clearTimeout(route._t);route._t=setTimeout(()=>ve.classList.remove("enter"),1600);const nv=NAVOF[v]||v;
  document.querySelectorAll("[data-v]").forEach(a=>a.dataset.v===nv?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));
  scrollTo(0,0);const g=GKEY[v];if(P.set.gd&&userActed&&!heard[g]){heard[g]=1;guide(g)}}
addEventListener("hashchange",route);
applySet();render();route();

/* ---------- keep progress on the account too ---------- */
const total=o=>cnt(o.words)+cnt(o.letters)+cnt(o.har)+cnt(o.phr)+cnt(o.fat)+cnt(o.lessons);
(async()=>{try{
  const db=await window.claude?.use?.("db"),user=await window.claude?.use?.("user");if(!db||!user)return;
  const id=await user.id();if(!id)return;docRef=db.doc(`data/users/${id}/progress_ug`);
  const snap=await docRef.get();
  if(snap.exists){const r=Object.assign(fresh(),JSON.parse(JSON.stringify(snap.data())));if(total(r)>=total(P)){r.set=Object.assign(P.set,r.set||{});P=r;try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}applySet();render()}else save()}
  else if(!snap.metadata?.fromCache&&total(P))save();
}catch(e){}})();
}

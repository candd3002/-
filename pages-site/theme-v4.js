/* Design v4 "Obsidian": a new design language for the whole app.
   Neutral graphite surfaces, the chosen colour used only for accents, new headers, cards, rows,
   segmented controls, chips, buttons, switches, coin badges, prices and motion.
   Switch in Settings: new design / classic design (localStorage 'axDesign'). Loaded after theme-ax.js. */
(function(){
'use strict';
const R=document.documentElement;
const getD=()=>{ try{ return localStorage.getItem('axDesign')||'v4'; }catch(e){ return 'v4'; } };
const applyD=()=>{ R.dataset.axd=getD(); };
applyD();

const P='html[data-axd="v4"] body';
const css=`
html[data-axd="v4"]{--v-bg:#060709;--v-s1:#0e1013;--v-s2:#14171b;--v-s3:#1b1f24;--v-line:rgba(255,255,255,.07);--v-line2:rgba(255,255,255,.12);--v-tx:#f5f6f8;--v-mu:#8b919b;--v-up:#2fd38a;--v-dn:#ff5d73;
  --v-ac:rgb(var(--axr,212,175,55));--v-acs:rgba(var(--axr,212,175,55),.14);--v-ease:cubic-bezier(.22,.9,.24,1);--v-r:22px}
${P}{background:var(--v-bg) !important;color:var(--v-tx)}
/* background: aurora at the top, fine dot grid, slow light; old blobs off */
${P} .axbg i{display:none}
${P} .axbg{background:radial-gradient(120% 60% at 85% -10%,rgba(var(--axr),.22),transparent 60%),radial-gradient(90% 50% at 0% 0%,rgba(var(--axr),.08),transparent 60%)}
${P} .axbg::before{content:"";position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.055) 1px,transparent 1px);background-size:22px 22px;-webkit-mask:linear-gradient(180deg,#000,transparent 55%);mask:linear-gradient(180deg,#000,transparent 55%)}
${P} .axbg::after{content:"";position:absolute;width:140%;height:340px;left:-20%;top:-200px;background:conic-gradient(from 180deg at 50% 100%,transparent,rgba(var(--axr),.16),transparent 30%,rgba(var(--axr),.1),transparent 60%);filter:blur(40px);animation:vAur 18s ease-in-out infinite alternate}
@keyframes vAur{to{transform:translateX(12%) rotate(6deg)}}

/* type */
${P} .label,${P} .gs-lbl{font-size:11.5px !important;font-weight:600 !important;letter-spacing:.06em !important;color:var(--v-mu) !important;text-transform:none}
${P} .mut,${P} .rb-mu,${P} .sub,${P} small{color:var(--v-mu)}
${P} .num{color:inherit}
${P} .up,${P} .pup,${P} .win{color:var(--v-up) !important}
${P} .dn,${P} .pdn,${P} .loss{color:var(--v-dn) !important}

/* page headers: big title, round back button */
${P} .subhead,${P} .gs-head{display:flex !important;align-items:center;gap:12px;padding:6px 2px 14px !important;background:none !important;border:0 !important}
${P} .subhead h1,${P} .subhead h2,${P} .gs-title{font-family:var(--f-display) !important;font-size:28px !important;font-weight:700 !important;color:var(--v-tx) !important;background:none !important;-webkit-text-fill-color:var(--v-tx) !important;letter-spacing:-.02em !important;margin:0 !important}
${P} .back,${P} .gs-crest,${P} .g3bell,${P} .h3-bell{width:42px !important;height:42px !important;border-radius:50% !important;display:grid !important;place-items:center;background:var(--v-s2) !important;border:1px solid var(--v-line) !important;color:var(--v-tx) !important;box-shadow:none !important;transition:transform .2s var(--v-ease),background .2s}
${P} .back:active,${P} .g3bell:active{transform:scale(.9);background:var(--v-s3) !important}
${P} .sechead h2,${P} .rb-sec h2,${P} .g3sec h2{font-size:17px !important;color:var(--v-tx) !important;background:none !important;-webkit-text-fill-color:var(--v-tx) !important}

/* cards: solid graphite surfaces with a hairline and a soft top light */
${P} :is(.card,.rb-card,.h3-card,.gs-card,.ax-c,.ax-sec,.g3now,.mtile,.hm-tile,.ax-hero,.m9-tr,.order,.strat,.rb-school){background:linear-gradient(180deg,var(--v-s2),var(--v-s1)) !important;border:1px solid var(--v-line) !important;border-radius:var(--v-r) !important;box-shadow:0 1px 0 rgba(255,255,255,.04) inset,0 12px 30px rgba(0,0,0,.35) !important;backdrop-filter:none !important;-webkit-backdrop-filter:none !important}
${P} :is(.card,.rb-card,.h3-card,.gs-card,.hm-tile,.mtile,.m9-tr,.order)::before{opacity:.0 !important}
${P} .card.lux{background:radial-gradient(130% 90% at 100% 0%,rgba(var(--axr),.16),transparent 55%),linear-gradient(180deg,var(--v-s2),var(--v-s1)) !important}
${P} .card.lux.buy{box-shadow:0 0 0 1px rgba(47,211,138,.25) inset,0 12px 30px rgba(0,0,0,.35) !important}
${P} .card.lux.sell{box-shadow:0 0 0 1px rgba(255,93,115,.25) inset,0 12px 30px rgba(0,0,0,.35) !important}
${P} .order.sell,${P} .m9-tr.sell{border-inline-start:3px solid var(--v-dn) !important}
${P} .order.buy,${P} .m9-tr.buy{border-inline-start:3px solid var(--v-up) !important}

/* rows and lists: hairline separators, press feedback */
${P} :is(.rb-mrow,.rb-row,.gs-row,.lrow,.tl-row,.g3row,.rb-hrow){border-color:var(--v-line) !important;transition:background .18s,transform .18s var(--v-ease)}
${P} :is(.rb-mrow,.gs-row,.g3row):active{background:rgba(255,255,255,.04) !important;transform:scale(.985)}
${P} a.rb-mrow,${P} .list>a{background:transparent !important;border:0 !important;border-bottom:1px solid var(--v-line) !important;border-radius:0 !important;box-shadow:none !important}
${P} .list{background:var(--v-s1) !important;border:1px solid var(--v-line) !important;border-radius:var(--v-r) !important;padding:2px 12px !important;overflow:hidden}
${P} .list>a:last-child,${P} a.rb-mrow:last-child{border-bottom:0 !important}

/* coin badges: squircles with a ring */
${P} .aicon{border-radius:32% !important;box-shadow:0 0 0 1px rgba(255,255,255,.14) inset,0 6px 16px rgba(0,0,0,.45) !important;font-family:var(--f-display) !important;font-weight:700 !important}
${P} .gs-coin{border-radius:32% !important}

/* icon tiles: neutral squircle, accent glyph */
${P} :is(.rb-sic,.gs-ic,.hm-ic,.mti,.ax-ci,.g3qi){border-radius:30% !important;background:var(--v-s3) !important;border:1px solid var(--v-line2) !important;color:var(--v-ac) !important;box-shadow:0 1px 0 rgba(255,255,255,.06) inset !important}
${P} .gl{border-radius:30% !important}
${P} .gl::before{background:linear-gradient(180deg,rgba(255,255,255,.22),transparent 55%) !important}

/* buttons */
${P} :is(.btn,.rb-startbtn,.linkbtn,.gs-btn){border-radius:16px !important;min-height:48px;font-weight:700 !important;letter-spacing:.01em;background:var(--v-ac) !important;color:#0b0b0c !important;border:0 !important;box-shadow:0 10px 24px rgba(var(--axr),.28),0 1px 0 rgba(255,255,255,.35) inset !important;transition:transform .18s var(--v-ease),filter .2s}
${P} :is(.btn,.rb-startbtn,.linkbtn):active{transform:scale(.96);filter:brightness(1.08)}
${P} :is(.btn.ghost,.btn.sm.ghost,.ghost){background:var(--v-s3) !important;color:var(--v-tx) !important;border:1px solid var(--v-line2) !important;box-shadow:none !important}

/* segmented controls and tabs: iOS style track with a light thumb */
${P} :is(.seg,.rb-seg,.tabs,.h3-seg-c){background:var(--v-s1) !important;border:1px solid var(--v-line) !important;border-radius:14px !important;padding:3px !important;gap:2px !important;box-shadow:none !important}
${P} :is(.seg,.rb-seg,.tabs,.h3-seg-c) :is(button,b,a){border-radius:11px !important;background:transparent !important;color:var(--v-mu) !important;border:0 !important;font-weight:600 !important;box-shadow:none !important;transition:background .25s var(--v-ease),color .25s}
${P} :is(.seg button[aria-pressed="true"],.tabs [aria-selected="true"],.tabs .on,.rb-seg b,.h3-seg-c button.on){background:var(--v-tx) !important;color:#0b0b0c !important;box-shadow:0 2px 8px rgba(0,0,0,.4) !important}
${P} .h3-pill{display:none !important}

${P} .tabs{display:flex !important}
${P} .tabs>*{flex:1 1 0 !important;min-width:0;white-space:nowrap;font-size:12.5px !important;padding:9px 4px !important;text-align:center}
/* chips */
${P} :is(.chip,.rb-ch,.mchip,.tag,.rb-tag){border-radius:999px !important;background:var(--v-s2) !important;border:1px solid var(--v-line) !important;color:var(--v-tx) !important;box-shadow:none !important;font-weight:600 !important}
${P} :is(.chip[aria-pressed="true"],.rb-ch.on,.chip.on){background:var(--v-acs) !important;border-color:rgba(var(--axr),.55) !important;color:var(--v-ac) !important}
${P} .rb-badge{border-radius:8px !important;font-weight:700 !important}
${P} .rb-badge.up{background:rgba(47,211,138,.14) !important;color:var(--v-up) !important}
${P} .rb-badge.dn{background:rgba(255,93,115,.14) !important;color:var(--v-dn) !important}

/* switches */
${P} .switch{background:var(--v-s3) !important;border:1px solid var(--v-line2) !important}
${P} .switch[aria-checked="true"]{background:var(--v-up) !important;border-color:transparent !important}
${P} .switch::after{background:#fff !important;box-shadow:0 2px 6px rgba(0,0,0,.4) !important}

/* inputs */
${P} :is(input,select,textarea,.field input,.gs-sel){background:var(--v-s1) !important;border:1px solid var(--v-line2) !important;border-radius:14px !important;color:var(--v-tx) !important}
${P} :is(input,select,textarea):focus{border-color:rgba(var(--axr),.7) !important;box-shadow:0 0 0 4px rgba(var(--axr),.15) !important;outline:0}

/* home */
${P} .nh{background:radial-gradient(120% 80% at 100% 0%,rgba(var(--axr),.2),transparent 55%),linear-gradient(180deg,var(--v-s2),var(--v-s1)) !important;border:1px solid var(--v-line) !important;border-radius:28px !important}
${P} .nh-mesh i{opacity:.28}
${P} .nh-px b{background:none !important;-webkit-text-fill-color:var(--v-tx) !important;color:var(--v-tx) !important;filter:none !important;font-size:46px !important}
${P} .nh-chips span{background:var(--v-s3) !important;border-color:var(--v-line) !important}
${P} .nh-chips .nh-go{background:var(--v-ac) !important;color:#0b0b0c !important}
${P} .hm-tile::after{opacity:.5}
${P} .hm-grid h3,${P} .hm-head b{color:var(--v-tx) !important;-webkit-text-fill-color:var(--v-tx) !important;background:none !important}

/* dock */
${P} .g3pill{background:rgba(14,16,19,.82) !important;border:1px solid var(--v-line2) !important;box-shadow:0 20px 50px rgba(0,0,0,.6),0 1px 0 rgba(255,255,255,.06) inset !important}
${P} .g3pill a{color:var(--v-mu) !important}
${P} .g3pill a[aria-current="page"]{color:var(--v-tx) !important}
${P} .g3pill a[aria-current="page"]::before{background:var(--v-acs) !important;border:1px solid rgba(var(--axr),.35) !important;box-shadow:none !important}
${P} .g3pill a[aria-current="page"] .gi{color:var(--v-ac);filter:none}

/* motion: cards and rows rise in one after another when a page opens */
${P} #view:not(.g-calm) :is(.card,.rb-card,.h3-card,.gs-card,.hm-tile,.mtile,.ax-c,.m9-tr,.order,.rb-mrow,.list>a,.gs-row){animation:vRise .55s var(--v-ease) both}
${P} #view:not(.g-calm) :is(.card,.rb-card,.h3-card,.gs-card,.hm-tile,.mtile,.ax-c,.m9-tr,.order,.rb-mrow,.list>a,.gs-row):nth-child(2){animation-delay:.05s}
${P} #view:not(.g-calm) :is(.card,.rb-card,.h3-card,.gs-card,.hm-tile,.mtile,.ax-c,.m9-tr,.order,.rb-mrow,.list>a,.gs-row):nth-child(3){animation-delay:.1s}
${P} #view:not(.g-calm) :is(.card,.rb-card,.h3-card,.gs-card,.hm-tile,.mtile,.ax-c,.m9-tr,.order,.rb-mrow,.list>a,.gs-row):nth-child(4){animation-delay:.15s}
${P} #view:not(.g-calm) :is(.card,.rb-card,.h3-card,.gs-card,.hm-tile,.mtile,.ax-c,.m9-tr,.order,.rb-mrow,.list>a,.gs-row):nth-child(n+5){animation-delay:.2s}
@keyframes vRise{from{opacity:0;transform:translateY(14px) scale(.985)}to{opacity:1;transform:none}}
${P} #view:not(.g-calm) .subhead,${P} #view:not(.g-calm) .gs-head{animation:vHead .5s var(--v-ease) both}
@keyframes vHead{from{opacity:0;transform:translateX(-14px)}to{opacity:1;transform:none}}
${P} :is(.card,.rb-card,.hm-tile,.mtile,.ax-c,.m9-tr){transition:transform .2s var(--v-ease),border-color .2s}
${P} :is(a.card,a.rb-card,a.hm-tile,a.mtile,.ax-c):active{transform:scale(.975);border-color:rgba(var(--axr),.35) !important}
html[data-axd="v4"][data-axmotion="off"] *{animation:none !important}
@media (prefers-reduced-motion:reduce){html[data-axd="v4"] *{animation:none !important}}

/* settings: design switch */
.vds{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}
.vds button{position:relative;padding:12px 10px 10px;border-radius:18px;border:1px solid var(--v-line2,rgba(255,255,255,.12));background:#0e1013;color:#f5f6f8;font:700 13px var(--f-body);cursor:pointer;text-align:center}
.vds button[aria-pressed="true"]{border-color:rgb(var(--axr,212,175,55));box-shadow:0 0 0 3px rgba(var(--axr,212,175,55),.2)}
.vds i{display:block;height:58px;border-radius:12px;margin-bottom:8px}
.vds .d4 i{background:linear-gradient(180deg,#14171b,#0e1013);border:1px solid rgba(255,255,255,.08);box-shadow:inset 0 -18px 0 -12px rgb(var(--axr,212,175,55))}
.vds .d1 i{background:linear-gradient(160deg,rgba(var(--axr,212,175,55),.45),rgba(20,14,4,.9))}
`;
function add(){ if(document.getElementById('axV4')) return; const st=document.createElement('style'); st.id='axV4'; st.textContent=css; document.head.appendChild(st); }
add(); document.addEventListener('DOMContentLoaded', ()=>{ const s=document.getElementById('axV4'); if(s) document.head.appendChild(s); });

(window.BS_PLUGINS=window.BS_PLUGINS||[]).push(function(app){ const {VIEWS,AFTER}=app;
  const card=()=>{ const d=getD(); return `<section class="gs-card" style="padding:14px"><b style="font-size:15px">التصميم</b><div class="vds">
    <button class="d4" data-axd="v4" aria-pressed="${d==='v4'}"><i></i>الجديد</button><button class="d1" data-axd="v1" aria-pressed="${d!=='v4'}"><i></i>الكلاسيكي</button></div></section>`; };
  VIEWS.prefs=(function(prev){ return function(){ const h=prev.apply(this, arguments), k=h.indexOf('</header>'); return k>-1? h.slice(0,k+9)+'<div style="margin:12px 0">'+card()+'</div>'+h.slice(k+9) : card()+h; }; })(VIEWS.prefs);
  AFTER.prefs=(function(prev){ return function(){ if(prev) prev.apply(this, arguments);
    document.querySelectorAll('.vds [data-axd]').forEach(b=>b.onclick=()=>{ try{ localStorage.setItem('axDesign', b.dataset.axd); }catch(e){} applyD(); app.render(); }); }; })(AFTER.prefs);
  const s=document.getElementById('axV4'); if(s) document.head.appendChild(s);
});
})();

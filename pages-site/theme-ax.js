/* ===== App-wide "aurora glass" theme: the design of تداول استثمار on every page =====
   Moving gold light blobs behind the app, glass cards with a gold edge, gold gradient buttons and chips,
   shining titles and soft entry animation. Added last (after the styles the pages insert themselves). */
(function(){
const CSS = `
:root{--ax-cy:#f0c75e;--ax-tx:#f7f0dc;--ax-mu:#a89a78;--ax-up:#34d399;--ax-dn:#fb7185;
  --ax-glass:linear-gradient(160deg,rgba(240,199,94,.09),rgba(255,255,255,.02));--ax-edge:1px solid rgba(240,199,94,.18);
  --ax-shadow:inset 0 1px 0 rgba(255,255,255,.1),0 10px 30px rgba(0,0,0,.35);
  --ax-gold:linear-gradient(135deg,#ffe7a3,#f0b941 55%,#b9771b)}
html body{background:radial-gradient(120% 60% at 100% 0,#2a1f08 0,transparent 60%),radial-gradient(100% 50% at 0 45%,#1a1306 0,transparent 60%),#050403 !important;background-attachment:fixed !important}
.axbg{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden}
.axbg i{position:absolute;border-radius:50%;filter:blur(60px);opacity:.45}
.axbg i:nth-child(1){width:260px;height:260px;background:#b8860b;top:-80px;right:-80px;animation:axF1 14s ease-in-out infinite alternate}
.axbg i:nth-child(2){width:230px;height:230px;background:#8a6a1e;top:45%;left:-100px;animation:axF2 17s ease-in-out infinite alternate}
.axbg i:nth-child(3){width:200px;height:200px;background:#d4af37;bottom:8%;right:-90px;opacity:.28;animation:axF1 19s ease-in-out infinite alternate-reverse}
@keyframes axF1{to{transform:translate(-60px,80px) scale(1.2)}}@keyframes axF2{to{transform:translate(70px,-60px) scale(1.15)}}
@keyframes axIn{from{opacity:0;transform:translateY(14px) scale(.97);filter:blur(6px)}to{opacity:1;transform:none;filter:none}}
@keyframes axShine{to{background-position:-200% 0}}
#view,.tabbar,header,.topbar{position:relative;z-index:1}

/* glass cards everywhere */
body .card,body .rb-card:not(.rb-card .rb-card),body .gs-card,body .h3-card,body .stat,body .decision,body .setrow,body .list>li,body .rb-stats>div,body .rb-bal{
  background:var(--ax-glass) !important;border:var(--ax-edge) !important;box-shadow:var(--ax-shadow) !important;
  backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-radius:20px !important}
body .card,body .rb-card:not(.rb-card .rb-card),body .gs-card,body .h3-card{animation:axIn .6s cubic-bezier(.2,.8,.2,1) both}
body .rb-card:not(.rb-card .rb-card){padding:14px !important}
body .hm-tile,body .mtile{background:linear-gradient(160deg,rgba(240,199,94,.13),rgba(255,255,255,.02)) !important;border:var(--ax-edge) !important;box-shadow:var(--ax-shadow) !important;
  backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-radius:22px !important;animation:axIn .6s cubic-bezier(.2,.8,.2,1) both}
body .hm-tile:nth-of-type(2){animation-delay:.06s}body .hm-tile:nth-of-type(3){animation-delay:.12s}body .hm-tile:nth-of-type(4){animation-delay:.18s}
body .hm-tile b,body .mtile b{color:var(--ax-tx)}body .hm-tile small,body .mtile .label{color:var(--ax-mu)}

/* titles shine like the investment page */
body #view h1,body #view h2,body .sechead h2,body .sechead h3,body .rb-card>h3,body .card>h3,body .hello b{
  background:linear-gradient(90deg,#fff4cf,#f0c75e,#b8860b,#fff4cf);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent !important;animation:axShine 6s linear infinite}

/* buttons and chips */
body .btn:not(.ghost):not(.sec){background:var(--ax-gold) !important;color:#1a1306 !important;border:0 !important;border-radius:16px !important;box-shadow:0 8px 22px rgba(240,185,65,.3) !important;font-weight:800}
body .btn.ghost,body .btn.sec{background:rgba(0,0,0,.3) !important;border:var(--ax-edge) !important;color:var(--ax-tx) !important;border-radius:16px !important}
body .rb-ch,body .seg button,body .rb-seg button,body .rb-chip,body .rb-pill,body .tag{border-radius:13px !important;border:1px solid rgba(240,199,94,.16) !important;background:rgba(0,0,0,.3) !important;color:var(--ax-tx) !important}
body .rb-ch.on,body .seg button.on,body .seg button[aria-pressed="true"],body .rb-seg button.on,body .rb-chip.on{background:var(--ax-gold) !important;color:#1a1306 !important;border-color:transparent !important;box-shadow:0 6px 18px rgba(240,185,65,.35) !important}
body .rb-badge{border-radius:9px;background:rgba(240,199,94,.12) !important;color:var(--ax-cy) !important}

/* inputs */
body .field input,body .field select,body .field textarea,body input.rb-in,body .rb-in{background:rgba(0,0,0,.35) !important;border:var(--ax-edge) !important;border-radius:16px !important;color:var(--ax-tx) !important}
body .field input:focus,body .rb-in:focus{border-color:var(--ax-cy) !important;box-shadow:0 0 0 3px rgba(240,199,94,.18) !important}

/* text tones and numbers */
body .rb-mu,body .mut,body .note,body .rb-note,body .sub{color:var(--ax-mu) !important}
body .up{color:var(--ax-up) !important}body .dn{color:var(--ax-dn) !important}
body .num{font-family:Inter,Arial,sans-serif}

/* tab bar: glass with gold edge */
body .tabbar .pill{background:linear-gradient(160deg,rgba(240,199,94,.1),rgba(14,11,6,.82)) !important;border:1px solid rgba(240,199,94,.22) !important;box-shadow:0 18px 40px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.1) !important}
body .tabbar a[aria-current="page"]{color:var(--ax-cy) !important}
body .radarbtn{background:var(--ax-gold) !important}

/* ===== home: tiles become an animated 2-column bento ===== */
.hm-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0 6px}
.hm-grid-h{display:flex;align-items:center;justify-content:space-between;margin:18px 4px 0}
.hm-grid-h b{font-size:15px;background:linear-gradient(90deg,#fff4cf,#f0c75e,#b8860b,#fff4cf);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:axShine 6s linear infinite}
.hm-grid-h small{min-width:24px;height:24px;display:grid;place-items:center;border-radius:12px;background:rgba(240,199,94,.12);color:var(--ax-cy);font:800 12px Inter,Arial,sans-serif}
body .hm-grid .hm-tile{margin:0 !important;flex-direction:column;align-items:flex-start;justify-content:space-between;gap:12px;min-height:150px;padding:14px !important;overflow:hidden;isolation:isolate;
  animation:axIn .7s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i,0) * 80ms);transition:transform .25s,box-shadow .25s}
body .hm-grid .hm-tile:active{transform:scale(.96)}
body .hm-grid .hm-tile:not(:first-child):not(.wide){padding-bottom:46px !important}
body .hm-grid .hm-tile.wide .hm-go{position:static;margin-inline-start:auto}
body .hm-grid .hm-tile:first-child,body .hm-grid .hm-tile.wide{grid-column:1/-1;flex-direction:row;align-items:center;min-height:96px}
body .hm-grid .hm-tile::before{content:"";position:absolute;inset:-1px;z-index:-1;border-radius:inherit;padding:1px;
  background:conic-gradient(from var(--a,0deg),transparent 0 70%,rgba(240,199,94,.9) 80%,transparent 90%);
  -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:axRot 6s linear infinite;animation-delay:calc(var(--i,0) * -1.1s)}
body .hm-grid .hm-tile::after{content:"";position:absolute;top:0;bottom:0;width:60%;left:-80%;z-index:-1;background:linear-gradient(100deg,transparent,rgba(255,236,170,.12),transparent);transform:skewX(-18deg);animation:axSweep 5.5s ease-in-out infinite;animation-delay:calc(var(--i,0) * .7s)}
@property --a{syntax:'<angle>';initial-value:0deg;inherits:false}
@keyframes axRot{to{--a:360deg}}
@keyframes axSweep{0%,55%{left:-80%}100%{left:130%}}
body .hm-grid .hm-ic{position:relative;width:56px !important;height:56px !important;flex:none;display:grid !important;place-items:center;border-radius:18px;
  background:radial-gradient(circle at 30% 25%,rgba(255,231,163,.22),rgba(240,185,65,.06) 60%,transparent) !important;animation:axFloat 4s ease-in-out infinite;animation-delay:calc(var(--i,0) * .4s)}
body .hm-grid .hm-ic::before{content:"";position:absolute;inset:-6px;border-radius:22px;background:radial-gradient(circle,rgba(240,199,94,.35),transparent 65%);filter:blur(8px);z-index:-1;animation:axGlow 3s ease-in-out infinite alternate}
body .hm-grid .hm-ic svg,body .hm-grid .hm-ic img{max-width:48px;max-height:48px}
body .hm-grid .hm-ic img{width:48px;height:48px;border-radius:14px;object-fit:cover}
@keyframes axFloat{50%{transform:translateY(-4px)}}
@keyframes axGlow{from{opacity:.4;transform:scale(.9)}to{opacity:1;transform:scale(1.08)}}
body .hm-grid .hm-tx b{font-size:15px}
body .hm-grid .hm-tx small{display:block;margin-top:3px;font-size:11px;line-height:1.5}
body .hm-grid .hm-tile:not(:first-child) .hm-tx small{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
body .hm-grid .hm-live{position:absolute;top:12px;left:12px;width:8px;height:8px;border-radius:50%;background:var(--ax-up);box-shadow:0 0 0 0 rgba(52,211,153,.6);animation:axLv 1.6s infinite}
@keyframes axLv{70%{box-shadow:0 0 0 8px rgba(52,211,153,0)}100%{box-shadow:0 0 0 0 rgba(52,211,153,0)}}
body .hm-grid .hm-go{position:absolute;bottom:12px;left:12px;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:rgba(240,199,94,.12);color:var(--ax-cy);font-size:14px;transition:.25s}
body .hm-grid .hm-tile:first-child .hm-go{position:static;margin-inline-start:auto}
/* hero price card: slow gold edge light and floating sparkles */
body .gs-card{position:relative;overflow:hidden}
body .gs-card::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(2px 2px at 20% 30%,rgba(255,231,163,.9),transparent),radial-gradient(1.5px 1.5px at 70% 20%,rgba(255,231,163,.8),transparent),radial-gradient(2px 2px at 85% 65%,rgba(255,231,163,.7),transparent),radial-gradient(1.5px 1.5px at 35% 75%,rgba(255,231,163,.7),transparent);animation:axSpark 6s ease-in-out infinite alternate}
@keyframes axSpark{from{opacity:.25;transform:translateY(4px)}to{opacity:1;transform:translateY(-6px)}}
@media (prefers-reduced-motion:reduce){body .hm-grid .hm-tile::before,body .hm-grid .hm-tile::after,body .hm-grid .hm-ic,body .gs-card::after,.axbg i{animation:none !important}}
`;
function add(){ let s=document.getElementById('axTheme'); if(!s){ s=document.createElement('style'); s.id='axTheme'; s.textContent=CSS; } document.head.appendChild(s);   // always last
  if(!document.querySelector('.axbg') && document.body){ const b=document.createElement('div'); b.className='axbg'; b.innerHTML='<i></i><i></i><i></i>'; document.body.prepend(b); } }
// home: consecutive tiles grouped into one animated grid (registered before radar.js runs the plugins, so it wraps last)
(window.BS_PLUGINS=window.BS_PLUGINS||[]).push(function(app){ const {VIEWS}=app; if(!VIEWS.home) return;
  VIEWS.home=(function(prev){ return function(){ const h=prev.apply(this, arguments); let i=0;
    return h.replace(/(?:<a class="hm-tile"[\s\S]*?<\/a>\s*)+/, run=>{ const tiles=run.match(/<a class="hm-tile"[\s\S]*?<\/a>/g)||[];
      return `<div class="hm-grid-h"><b>أدواتك</b><small class="num">${tiles.length}</small></div><div class="hm-grid">`+tiles.map((t,k)=>t.replace('<a class="hm-tile"',`<a class="hm-tile${k&&k===tiles.length-1&&tiles.length%2===0?' wide':''}" style="--i:${i++}"`).replace(/<\/a>$/,'<span class="hm-go">‹</span></a>')).join('')+'</div>'; }); }; })(VIEWS.home);
});
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', add); else add();
window.addEventListener('load', ()=>{ add(); setTimeout(add, 1500); });
})();

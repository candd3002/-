/* ===== App-wide "aurora glass" theme: the design of تداول استثمار on every page =====
   Moving gold light blobs behind the app, glass cards with a gold edge, gold gradient buttons and chips,
   shining titles and soft entry animation. Added last (after the styles the pages insert themselves). */
(function(){
const CSS = `
/* colour themes (settings): every accent of the theme follows these */
:root,html[data-axp="gold"]{--axl:#ffe7a3;--axm:#f0b941;--axd:#b9771b;--axd2:#8a6a1e;--axc:#f0c75e;--axr:240,199,94;--axl-rgb:255,231,163;--axbg:#2a1f08;--axbg2:#1a1306}
html[data-axp="emerald"]{--axl:#c8f7dc;--axm:#34d399;--axd:#0f8a5f;--axd2:#0b5e42;--axc:#6ee7b7;--axr:110,231,183;--axl-rgb:200,247,220;--axbg:#062a1c;--axbg2:#041a12}
html[data-axp="sapphire"]{--axl:#d6e4ff;--axm:#5b8cff;--axd:#2346b8;--axd2:#1a347f;--axc:#8fb4ff;--axr:143,180,255;--axl-rgb:214,228,255;--axbg:#0a1838;--axbg2:#060f24}
html[data-axp="pink"]{--axl:#ffd6e5;--axm:#f472b6;--axd:#a3245f;--axd2:#6e1a42;--axc:#f9a8d4;--axr:249,168,212;--axl-rgb:255,214,229;--axbg:#2c0a1b;--axbg2:#1c0611}
html[data-axp="rose"]{--axl:#ffe6d9;--axm:#e5a07e;--axd:#9a5a3d;--axd2:#6b3d29;--axc:#f6c9b2;--axr:229,160,126;--axl-rgb:255,230,217;--axbg:#2a150c;--axbg2:#1a0d07}
html[data-axp="violet"]{--axl:#ebdfff;--axm:#a78bfa;--axd:#5b3bb5;--axd2:#3f2885;--axc:#c4b5fd;--axr:196,181,253;--axl-rgb:235,223,255;--axbg:#1c1033;--axbg2:#120a22}
html[data-axp="plat"]{--axl:#ffffff;--axm:#cfd6e0;--axd:#7b8594;--axd2:#4b525c;--axc:#e2e8f0;--axr:226,232,240;--axl-rgb:255,255,255;--axbg:#1a1d22;--axbg2:#101215}
html[data-axp="orange"]{--axl:#ffd9bf;--axm:#ff7a2f;--axd:#c2410c;--axd2:#7c2d12;--axc:#ff9a5c;--axr:255,154,92;--axl-rgb:255,217,191;--axbg:#2e1206;--axbg2:#1c0b04}
html[data-axp="deepblue"]{--axl:#cfdcf5;--axm:#4f6fae;--axd:#243b6b;--axd2:#16264a;--axc:#8aa6dd;--axr:138,166,221;--axl-rgb:207,220,245;--axbg:#0c1733;--axbg2:#070e21}
html[data-axp="titanium"]{--axl:#f3ead9;--axm:#c9b79a;--axd:#8a7a62;--axd2:#5c5142;--axc:#ddd0b8;--axr:221,208,184;--axl-rgb:243,234,217;--axbg:#211c15;--axbg2:#14110c}
html[data-axp="sage"]{--axl:#e2ecd9;--axm:#9cb58a;--axd:#5f7a4f;--axd2:#3e5233;--axc:#bcd1ad;--axr:188,209,173;--axl-rgb:226,236,217;--axbg:#141d10;--axbg2:#0c120a}
html[data-axp]:not([data-axp="gold"]){--gold:var(--axc);--G:linear-gradient(135deg,var(--axl) 0%,var(--axm) 45%,var(--axd) 100%)}
html[data-axp]:not([data-axp="gold"]) .ax{--cy:var(--axc);--gd:var(--axm);background:transparent}
html[data-axp]:not([data-axp="gold"]) .ax-g{background:linear-gradient(160deg,rgba(var(--axr),.09),rgba(255,255,255,.02));border-color:rgba(var(--axr),.18)}
html[data-axp]:not([data-axp="gold"]) .ax-bl.a{background:var(--axd)}html[data-axp]:not([data-axp="gold"]) .ax-bl.b{background:var(--axd2)}html[data-axp]:not([data-axp="gold"]) .ax-bl.c{background:var(--axm)}
html[data-axp]:not([data-axp="gold"]) .ax-tt b{background-image:linear-gradient(90deg,var(--axl),var(--axc),var(--axd),var(--axl))}
.axpal{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.axpal button{position:relative;display:grid;justify-items:center;gap:8px;padding:14px 6px 12px;border-radius:18px;border:1px solid rgba(255,255,255,.08);background:rgba(0,0,0,.3);color:var(--ax-tx);font-weight:700;font-size:12.5px;cursor:pointer;transition:transform .2s}
.axpal button:active{transform:scale(.95)}
.axpal button i{width:40px;height:40px;border-radius:50%;background:var(--sw);box-shadow:0 6px 18px var(--sh),inset 0 2px 4px rgba(255,255,255,.5);transition:.3s}
.axpal button.on{border-color:var(--axc);box-shadow:0 0 0 2px rgba(var(--axr),.35)}
.axpal button.on i{transform:scale(1.12)}
.axpal button.on::after{content:"✓";position:absolute;top:8px;left:10px;font-size:12px;color:var(--axc)}
.axmot{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:12px;padding-top:12px;border-top:1px solid rgba(var(--axr),.12)}
.axmot span{font-size:13px;color:var(--ax-tx)}
html[data-axmotion="off"] *{animation:none !important;transition:none !important}

:root{--ax-cy:var(--axc);--ax-tx:#f7f0dc;--ax-mu:#a89a78;--ax-up:#34d399;--ax-dn:#fb7185;
  --ax-glass:linear-gradient(160deg,rgba(var(--axr),.09),rgba(255,255,255,.02));--ax-edge:1px solid rgba(var(--axr),.18);
  --ax-shadow:inset 0 1px 0 rgba(255,255,255,.1),0 10px 30px rgba(0,0,0,.35);
  --ax-gold:linear-gradient(135deg,var(--axl),var(--axm) 55%,var(--axd))}
html body{background:radial-gradient(120% 60% at 100% 0,var(--axbg) 0,transparent 60%),radial-gradient(100% 50% at 0 45%,var(--axbg2) 0,transparent 60%),#050403 !important;background-attachment:fixed !important}
.axbg{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden}
.axbg i{position:absolute;border-radius:50%;filter:blur(60px);opacity:.45}
.axbg i:nth-child(1){width:260px;height:260px;background:var(--axd);top:-80px;right:-80px;animation:axF1 14s ease-in-out infinite alternate}
.axbg i:nth-child(2){width:230px;height:230px;background:var(--axd2);top:45%;left:-100px;animation:axF2 17s ease-in-out infinite alternate}
.axbg i:nth-child(3){width:200px;height:200px;background:var(--axm);bottom:8%;right:-90px;opacity:.28;animation:axF1 19s ease-in-out infinite alternate-reverse}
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
body .hm-tile,body .mtile{background:linear-gradient(160deg,rgba(var(--axr),.13),rgba(255,255,255,.02)) !important;border:var(--ax-edge) !important;box-shadow:var(--ax-shadow) !important;
  backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-radius:22px !important;animation:axIn .6s cubic-bezier(.2,.8,.2,1) both}
body .hm-tile:nth-of-type(2){animation-delay:.06s}body .hm-tile:nth-of-type(3){animation-delay:.12s}body .hm-tile:nth-of-type(4){animation-delay:.18s}
body .hm-tile b,body .mtile b{color:var(--ax-tx)}body .hm-tile small,body .mtile .label{color:var(--ax-mu)}

/* titles shine like the investment page */
body #view h1,body #view h2,body .sechead h2,body .sechead h3,body .rb-card>h3,body .card>h3,body .hello b{
  background:linear-gradient(90deg,var(--axl),var(--axc),var(--axd),var(--axl));background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent !important;animation:axShine 6s linear infinite}

/* buttons and chips */
body .btn:not(.ghost):not(.sec){background:var(--ax-gold) !important;color:#1a1306 !important;border:0 !important;border-radius:16px !important;box-shadow:0 8px 22px rgba(var(--axr),.3) !important;font-weight:800}
body .btn.ghost,body .btn.sec{background:rgba(0,0,0,.3) !important;border:var(--ax-edge) !important;color:var(--ax-tx) !important;border-radius:16px !important}
body .rb-ch,body .seg button,body .rb-seg button,body .rb-chip,body .rb-pill,body .tag{border-radius:13px !important;border:1px solid rgba(var(--axr),.16) !important;background:rgba(0,0,0,.3) !important;color:var(--ax-tx) !important}
body .rb-ch.on,body .seg button.on,body .seg button[aria-pressed="true"],body .rb-seg button.on,body .rb-chip.on{background:var(--ax-gold) !important;color:#1a1306 !important;border-color:transparent !important;box-shadow:0 6px 18px rgba(var(--axr),.35) !important}
body .rb-badge{border-radius:9px;background:rgba(var(--axr),.12) !important;color:var(--ax-cy) !important}

/* inputs */
body .field input,body .field select,body .field textarea,body input.rb-in,body .rb-in{background:rgba(0,0,0,.35) !important;border:var(--ax-edge) !important;border-radius:16px !important;color:var(--ax-tx) !important}
body .field input:focus,body .rb-in:focus{border-color:var(--ax-cy) !important;box-shadow:0 0 0 3px rgba(var(--axr),.18) !important}

/* text tones and numbers */
body .rb-mu,body .mut,body .note,body .rb-note,body .sub{color:var(--ax-mu) !important}
body .up{color:var(--ax-up) !important}body .dn{color:var(--ax-dn) !important}
body .num{font-family:Inter,Arial,sans-serif}

/* tab bar: glass with gold edge */
body .tabbar .pill{background:linear-gradient(160deg,rgba(var(--axr),.1),rgba(14,11,6,.82)) !important;border:1px solid rgba(var(--axr),.22) !important;box-shadow:0 18px 40px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.1) !important}
body .tabbar a[aria-current="page"]{color:var(--ax-cy) !important}
body .radarbtn{background:var(--ax-gold) !important}

/* ===== home: tiles become an animated 2-column bento ===== */
.hm-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0 6px}
.hm-grid-h{display:flex;align-items:center;justify-content:space-between;margin:18px 4px 0}
.hm-grid-h b{font-size:15px;background:linear-gradient(90deg,var(--axl),var(--axc),var(--axd),var(--axl));background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:axShine 6s linear infinite}
.hm-grid-h small{min-width:24px;height:24px;display:grid;place-items:center;border-radius:12px;background:rgba(var(--axr),.12);color:var(--ax-cy);font:800 12px Inter,Arial,sans-serif}
body .hm-grid .hm-tile{margin:0 !important;flex-direction:column;align-items:flex-start;justify-content:space-between;gap:12px;min-height:150px;padding:14px !important;overflow:hidden;isolation:isolate;
  animation:axIn .7s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i,0) * 80ms);transition:transform .25s,box-shadow .25s}
body .hm-grid .hm-tile:active{transform:scale(.96)}
body .hm-grid .hm-tile:not(:first-child):not(.wide){padding-bottom:46px !important}
body .hm-grid .hm-tile.wide .hm-go{position:static;margin-inline-start:auto}
body .hm-grid .hm-tile:first-child,body .hm-grid .hm-tile.wide{grid-column:1/-1;flex-direction:row;align-items:center;min-height:96px}
body .hm-grid .hm-tile::before{content:"";position:absolute;inset:-1px;z-index:-1;border-radius:inherit;padding:1px;
  background:conic-gradient(from var(--a,0deg),transparent 0 70%,rgba(var(--axr),.9) 80%,transparent 90%);
  -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:axRot 6s linear infinite;animation-delay:calc(var(--i,0) * -1.1s)}
body .hm-grid .hm-tile::after{content:"";position:absolute;top:0;bottom:0;width:60%;left:-80%;z-index:-1;background:linear-gradient(100deg,transparent,rgba(var(--axl-rgb),.12),transparent);transform:skewX(-18deg);animation:axSweep 5.5s ease-in-out infinite;animation-delay:calc(var(--i,0) * .7s)}
@property --a{syntax:'<angle>';initial-value:0deg;inherits:false}
@keyframes axRot{to{--a:360deg}}
@keyframes axSweep{0%,55%{left:-80%}100%{left:130%}}
body .hm-grid .hm-ic{position:relative;width:56px !important;height:56px !important;flex:none;display:grid !important;place-items:center;border-radius:18px;
  background:radial-gradient(circle at 30% 25%,rgba(var(--axl-rgb),.22),rgba(var(--axr),.06) 60%,transparent) !important;animation:axFloat 4s ease-in-out infinite;animation-delay:calc(var(--i,0) * .4s)}
body .hm-grid .hm-ic::before{content:"";position:absolute;inset:-6px;border-radius:22px;background:radial-gradient(circle,rgba(var(--axr),.35),transparent 65%);filter:blur(8px);z-index:-1;animation:axGlow 3s ease-in-out infinite alternate}
body .hm-grid .hm-ic svg,body .hm-grid .hm-ic img{max-width:48px;max-height:48px}
body .hm-grid .hm-ic img{width:48px;height:48px;border-radius:14px;object-fit:cover}
@keyframes axFloat{50%{transform:translateY(-4px)}}
@keyframes axGlow{from{opacity:.4;transform:scale(.9)}to{opacity:1;transform:scale(1.08)}}
body .hm-grid .hm-tx b{font-size:15px}
body .hm-grid .hm-tx small{display:block;margin-top:3px;font-size:11px;line-height:1.5}
body .hm-grid .hm-tile:not(:first-child) .hm-tx small{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
body .hm-grid .hm-live{position:absolute;top:12px;left:12px;width:8px;height:8px;border-radius:50%;background:var(--ax-up);box-shadow:0 0 0 0 rgba(52,211,153,.6);animation:axLv 1.6s infinite}
@keyframes axLv{70%{box-shadow:0 0 0 8px rgba(52,211,153,0)}100%{box-shadow:0 0 0 0 rgba(52,211,153,0)}}
body .hm-grid .hm-go{position:absolute;bottom:12px;left:12px;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:rgba(var(--axr),.12);color:var(--ax-cy);font-size:14px;transition:.25s}
body .hm-grid .hm-tile:first-child .hm-go{position:static;margin-inline-start:auto}
/* hero price card: slow gold edge light and floating sparkles */
body .gs-card{position:relative;overflow:hidden}
body .gs-card::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(2px 2px at 20% 30%,rgba(var(--axl-rgb),.9),transparent),radial-gradient(1.5px 1.5px at 70% 20%,rgba(var(--axl-rgb),.8),transparent),radial-gradient(2px 2px at 85% 65%,rgba(var(--axl-rgb),.7),transparent),radial-gradient(1.5px 1.5px at 35% 75%,rgba(var(--axl-rgb),.7),transparent);animation:axSpark 6s ease-in-out infinite alternate}
@keyframes axSpark{from{opacity:.25;transform:translateY(4px)}to{opacity:1;transform:translateY(-6px)}}

/* ===== design v2: home hero ===== */
.nh{--c1:var(--a1,#fff4c8);--c2:var(--a2,#d4af37);--c3:var(--a3,#9c7a2b);--cr:var(--argb,212,175,55);
  position:relative;display:block;margin:6px 0 4px;padding:18px 18px 14px;border-radius:30px;text-decoration:none;color:var(--ax-tx);overflow:hidden;isolation:isolate;
  background:linear-gradient(165deg,rgba(var(--cr),.16),rgba(12,10,6,.55) 45%,rgba(0,0,0,.5));border:1px solid rgba(var(--cr),.28);
  box-shadow:0 24px 60px rgba(0,0,0,.55),0 0 0 1px rgba(255,255,255,.03) inset,0 1px 0 rgba(255,255,255,.12) inset;animation:axIn .8s cubic-bezier(.2,.8,.2,1) both}
.nh-mesh{position:absolute;inset:0;z-index:-2;overflow:hidden}
.nh-mesh i{position:absolute;border-radius:50%;filter:blur(38px);opacity:.55}
.nh-mesh i:nth-child(1){width:200px;height:200px;background:var(--c2);top:-90px;right:-50px;animation:nhM1 9s ease-in-out infinite alternate}
.nh-mesh i:nth-child(2){width:160px;height:160px;background:var(--c3);bottom:-80px;left:-40px;animation:nhM2 11s ease-in-out infinite alternate}
.nh-mesh i:nth-child(3){width:120px;height:120px;background:var(--c1);top:40%;left:40%;opacity:.18;animation:nhM1 13s ease-in-out infinite alternate-reverse}
@keyframes nhM1{to{transform:translate(-70px,50px) scale(1.25)}}@keyframes nhM2{to{transform:translate(80px,-40px) scale(1.2)}}
.nh-grain{position:absolute;inset:0;z-index:-1;opacity:.35;background-image:radial-gradient(rgba(255,255,255,.08) 1px,transparent 1px);background-size:3px 3px;mix-blend-mode:overlay}
.nh::after{content:"";position:absolute;top:0;bottom:0;width:45%;left:-60%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.09),transparent);transform:skewX(-20deg);animation:axSweep 7s ease-in-out infinite 1.2s;pointer-events:none}
.nh-top{display:flex;align-items:center;gap:10px}
.nh-coin{width:42px !important;height:42px !important;font-size:15px !important;box-shadow:0 0 0 4px rgba(var(--cr),.12),0 8px 22px rgba(var(--cr),.45) !important;animation:nhSpin 6s ease-in-out infinite}
@keyframes nhSpin{0%,80%{transform:rotateY(0)}90%{transform:rotateY(180deg)}100%{transform:rotateY(360deg)}}
.nh-t b{display:block;font-size:16px}.nh-t small{font:600 10.5px Inter,Arial,sans-serif;color:var(--ax-mu);letter-spacing:.08em}
.nh-live{margin-inline-start:auto;display:inline-flex;align-items:center;gap:6px;padding:5px 11px;border-radius:99px;font:800 10px Inter,Arial,sans-serif;letter-spacing:.14em;color:var(--c1);background:rgba(0,0,0,.35);border:1px solid rgba(var(--cr),.3);backdrop-filter:blur(8px)}
.nh-live i{width:7px;height:7px;border-radius:50%;background:#34d399;animation:axLv 1.6s infinite}
.nh-px{display:flex;align-items:center;justify-content:flex-end;gap:10px;margin-top:16px;direction:ltr}
.nh-px b{font:800 44px/1 Inter,Arial,sans-serif;letter-spacing:-1.5px;background:linear-gradient(180deg,#fff,var(--c1) 40%,var(--c2));-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 6px 24px rgba(var(--cr),.35));transition:filter .3s}
.nh-px b.nh-up{animation:nhUp .9s ease}.nh-px b.nh-dn{animation:nhDn .9s ease}
@keyframes nhUp{30%{filter:drop-shadow(0 0 18px rgba(52,211,153,.9))}}@keyframes nhDn{30%{filter:drop-shadow(0 0 18px rgba(251,113,133,.9))}}
.nh-pill{padding:5px 9px;border-radius:10px;font:800 12px Inter,Arial,sans-serif}
.nh-pill.up{color:#34d399;background:rgba(52,211,153,.14)}.nh-pill.dn{color:#fb7185;background:rgba(251,113,133,.14)}
.nh-chart{display:block;width:calc(100% + 36px);height:96px;margin:10px -18px 0}
.nh-chart .s1{stop-color:var(--c2);stop-opacity:.35}.nh-chart .s2{stop-color:var(--c2);stop-opacity:0}
.nh-chart .l1{stop-color:var(--c3)}.nh-chart .l2{stop-color:var(--c2)}.nh-chart .l3{stop-color:var(--c1)}
.nh-area{fill:url(#nhA);opacity:0;animation:nhFade 1s ease forwards .9s}
.nh-line{fill:none;stroke:url(#nhL);stroke-width:2.6;stroke-linejoin:round;stroke-linecap:round;stroke-dasharray:1600;stroke-dashoffset:1600;animation:axDraw 1.8s cubic-bezier(.4,0,.2,1) forwards .2s;filter:drop-shadow(0 0 6px rgba(var(--cr),.7))}
.nh-dot{fill:#fff;stroke:var(--c2);stroke-width:2.5;opacity:0;animation:nhFade .4s ease forwards 1.9s}
.nh-pulse{fill:var(--c2);opacity:0;transform-box:fill-box;transform-origin:center;animation:nhPulse 2s ease-out infinite 2s}
@keyframes nhFade{to{opacity:1}}@keyframes axDraw{to{stroke-dashoffset:0}}
@keyframes nhPulse{0%{opacity:.7;transform:scale(1)}100%{opacity:0;transform:scale(4.5)}}
.nh-rng{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:12px;margin-top:6px;direction:ltr}
.nh-rng small{display:block;font-size:10.5px;color:var(--ax-mu)}.nh-rng b{font:800 13.5px Inter,Arial,sans-serif;color:var(--ax-tx)}
.nh-rng>div:last-child{text-align:right}
.nh-bar{position:relative;height:6px;border-radius:6px;background:rgba(255,255,255,.07);direction:ltr}
.nh-bar span{position:absolute;inset:0 auto 0 0;width:var(--p);border-radius:6px;background:linear-gradient(90deg,var(--c3),var(--c2),var(--c1));transform-origin:left;animation:nhGrow 1.2s cubic-bezier(.2,.8,.2,1) both .5s}
.nh-bar i{position:absolute;top:50%;left:var(--p);width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:#fff;box-shadow:0 0 0 4px rgba(var(--cr),.3),0 0 14px rgba(var(--cr),.9);animation:nhFade .5s ease both 1.5s}
@keyframes nhGrow{from{transform:scaleX(0)}}
.nh-chips{display:flex;gap:6px;margin-top:14px;flex-wrap:wrap}
.nh-chips span{display:inline-flex;align-items:center;gap:5px;padding:6px 10px;border-radius:11px;font-size:11px;font-weight:700;color:var(--ax-tx);background:rgba(0,0,0,.3);border:1px solid rgba(255,255,255,.06)}
.nh-chips .nh-ic{font-style:normal;color:var(--c2)}
.nh-chips .nh-go{margin-inline-start:auto;color:#1a1306;background:linear-gradient(135deg,var(--c1),var(--c2));border:0}
#view.g-calm .nh,#view.g-calm .nh-line,#view.g-calm .nh-area,#view.g-calm .nh-dot,#view.g-calm .nh-bar span,#view.g-calm .nh-bar i{animation:none !important;opacity:1;stroke-dashoffset:0}
#view.g-calm .nh-mesh i{animation-play-state:running !important}

/* ===== design v2: header, quick actions, "now" card, nav, page entry ===== */
body .g3head{animation:axIn .6s cubic-bezier(.2,.8,.2,1) both}
body .g3av{position:relative}
body .g3av::after{content:"";position:absolute;inset:-4px;border-radius:50%;background:conic-gradient(from var(--a,0deg),transparent 0 60%,rgba(var(--axr),1) 85%,transparent);-webkit-mask:radial-gradient(circle,transparent 62%,#000 64%);mask:radial-gradient(circle,transparent 62%,#000 64%);animation:axRot 4s linear infinite}
body .g3bell{background:var(--ax-glass) !important;border:var(--ax-edge) !important;box-shadow:var(--ax-shadow) !important}
body .g3qs{display:flex !important;gap:10px;overflow-x:auto;scrollbar-width:none;padding:4px 2px 8px}
body .g3qs::-webkit-scrollbar{display:none}
body .g3q{flex:0 0 auto;min-width:74px}
body .g3qi{background:var(--ax-glass) !important;border:var(--ax-edge) !important;box-shadow:var(--ax-shadow),0 0 0 0 rgba(var(--axr),.0) !important;transition:transform .25s,box-shadow .25s}
body .g3q:active .g3qi{transform:scale(.9);box-shadow:var(--ax-shadow),0 0 22px rgba(var(--axr),.45) !important}
body .g3now{background:linear-gradient(160deg,rgba(var(--axr),.12),rgba(255,255,255,.02)) !important;border:var(--ax-edge) !important;border-radius:22px !important;box-shadow:var(--ax-shadow) !important}
body .g3sec h2{font-size:17px}
body .g3pill{border-radius:30px !important;height:72px !important}
body .g3pill a[aria-current="page"]::before{background:linear-gradient(160deg,rgba(var(--axr),.22),rgba(var(--axr),.06)) !important;border:1px solid rgba(var(--axr),.35) !important;box-shadow:0 0 20px rgba(var(--axr),.25)}
body .g3pill a[aria-current="page"] .gi{animation:nhBounce .5s cubic-bezier(.3,1.6,.5,1)}
@keyframes nhBounce{0%{transform:scale(.7)}100%{transform:translateY(-1px) scale(1.1)}}
#view:not(.g-calm)>*{animation:nhPage .5s cubic-bezier(.2,.8,.2,1) both}
@keyframes nhPage{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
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
const PALS=[['gold','ذهبي','linear-gradient(135deg,#ffe7a3,#f0b941,#b9771b)','rgba(240,185,65,.5)'],['orange','برتقالي كوني','linear-gradient(135deg,#ffd9bf,#ff7a2f,#c2410c)','rgba(255,122,47,.5)'],
  ['deepblue','أزرق عميق','linear-gradient(135deg,#cfdcf5,#4f6fae,#243b6b)','rgba(79,111,174,.5)'],['titanium','تيتانيوم','linear-gradient(135deg,#f3ead9,#c9b79a,#8a7a62)','rgba(201,183,154,.5)'],
  ['sage','أخضر مريمي','linear-gradient(135deg,#e2ecd9,#9cb58a,#5f7a4f)','rgba(156,181,138,.5)'],['plat','بلاتيني','linear-gradient(135deg,#ffffff,#cfd6e0,#7b8594)','rgba(207,214,224,.5)'],
  ['emerald','زمردي','linear-gradient(135deg,#c8f7dc,#34d399,#0f8a5f)','rgba(52,211,153,.5)'],['sapphire','ياقوتي','linear-gradient(135deg,#d6e4ff,#5b8cff,#2346b8)','rgba(91,140,255,.5)'],
  ['violet','بنفسجي','linear-gradient(135deg,#ebdfff,#a78bfa,#5b3bb5)','rgba(167,139,250,.5)'],['pink','وردي','linear-gradient(135deg,#ffd6e5,#f472b6,#a3245f)','rgba(244,114,182,.5)'],
  ['rose','ذهب وردي','linear-gradient(135deg,#ffe6d9,#e5a07e,#9a5a3d)','rgba(229,160,126,.5)']];
const getP=()=>{ try{ return (window.__gAccNow&&window.__gAccNow())||document.documentElement.dataset.acc||'gold'; }catch(e){ return 'gold'; } }, getM=()=>{ try{ return localStorage.getItem('axMotion')||'on'; }catch(e){ return 'on'; } };
function applyP(){ document.documentElement.dataset.axp=document.documentElement.dataset.acc||getP(); document.documentElement.dataset.axmotion=getM();
  const m=document.querySelector('meta[name="theme-color"]'); if(m) m.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--axbg2').trim()||'#050403'); }
applyP();
(window.BS_PLUGINS=window.BS_PLUGINS||[]).push(function(app){ const {VIEWS,AFTER}=app; if(!VIEWS.prefs) return;
  const card=()=>{ const p=getP(), m=getM();
    return `<div class="rb-card" id="axPalCard"><h3>ألوان التطبيق</h3><div class="axpal" style="margin-top:10px">${PALS.map(([k,n,g,sh])=>`<button data-axp="${k}" class="${p===k?'on':''}" style="--sw:${g};--sh:${sh}"><i></i>${n}</button>`).join('')}</div>
      <div class="axmot"><span>الحركات والأنيميشن</span><div class="rb-chs"><button class="rb-ch ${m==='on'?'on':''}" data-axm="on">تشغيل</button><button class="rb-ch ${m==='off'?'on':''}" data-axm="off">إيقاف</button></div></div></div>`; };
  VIEWS.prefs=(function(prev){ return function(){ const h=prev.apply(this, arguments), k=h.indexOf('</header>'); return k>-1? h.slice(0,k+9)+'<div style="margin:12px 0">'+card()+'</div>'+h.slice(k+9) : card()+h; }; })(VIEWS.prefs);
  AFTER.prefs=(function(prev){ return function(){ if(prev) prev.apply(this, arguments);
    document.querySelectorAll('[data-axp]').forEach(b=>{ if(b.tagName==='BUTTON') b.onclick=()=>{ if(window.__gAcc) window.__gAcc(b.dataset.axp); applyP(); app.render(); }; });
    document.querySelectorAll('[data-axm]').forEach(b=>b.onclick=()=>{ try{ localStorage.setItem('axMotion', b.dataset.axm); }catch(e){} applyP(); app.render(); }); }; })(AFTER.prefs);
});
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', add); else add();
window.addEventListener('load', ()=>{ add(); setTimeout(add, 1500); });
})();

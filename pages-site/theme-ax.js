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

/* ===== design v3: new type, icons, dock, headers, prices ===== */
:root{--f-display:'Readex Pro','IBM Plex Sans Arabic',system-ui,sans-serif !important;--f-body:'IBM Plex Sans Arabic','Readex Pro',system-ui,sans-serif !important;--f-num:'Sora','Readex Pro',system-ui,sans-serif !important}
html body,html body button,html body input,html body select,html body textarea{font-family:var(--f-body) !important;letter-spacing:0}
body .num,body .ltr.num,body [class*="-px"] b,body .nh-px b,body .mt-kv b,body .ax-px b{font-family:var(--f-num) !important;font-variant-numeric:tabular-nums;letter-spacing:-.02em}
body .gs-title,body #view h1,body .g3sec h2,body .rb-sec h2,body .sechead h2{font-family:var(--f-display) !important;font-weight:700 !important;letter-spacing:-.01em}
body .gs-title{font-size:30px !important;line-height:1.15}
body .g3sec h2,body .rb-sec h2{font-size:18px !important}
body .gi{filter:drop-shadow(0 2px 6px rgba(var(--axr),.25))}
/* dock: icons, label only under the active one, sliding glow */
body .g3pill{height:66px !important;padding:0 6px;border-radius:24px !important;background:rgba(12,10,8,.72) !important;backdrop-filter:blur(26px) saturate(1.6) !important;-webkit-backdrop-filter:blur(26px) saturate(1.6) !important}
body .g3pill a{gap:2px !important}
body .g3pill a span{font-size:10.5px;max-height:0;opacity:0;overflow:hidden;transition:max-height .35s cubic-bezier(.2,.8,.2,1),opacity .25s}
body .g3pill a[aria-current="page"] span{max-height:16px;opacity:1}
body .g3pill a .gi{width:26px;height:26px}
body .g3pill a[aria-current="page"]::before{inset:7px 10px !important;border-radius:16px !important}
body .g3pill a:not([aria-current="page"]) .gi{opacity:.65}
/* settings and list rows */
body .gs-row,body .gs-sec .gs-card>a,body .gs-sec .gs-card>div{transition:background .2s}
body .gs-row:active{background:rgba(var(--axr),.08)}
body .gs-ic{border-radius:14px !important;background:linear-gradient(160deg,rgba(var(--axr),.2),rgba(var(--axr),.05)) !important;border:1px solid rgba(var(--axr),.22) !important;color:var(--axc) !important}
body .gs-lbl{font-family:var(--f-display) !important;letter-spacing:.02em;color:var(--axc) !important}
/* prices: tabular, bright, with soft glow */
body #view b.num{color:var(--ax-tx)}
body .gs-coin{font-family:var(--f-display) !important}
@media (prefers-reduced-motion:reduce){body .hm-grid .hm-tile::before,body .hm-grid .hm-tile::after,body .hm-grid .hm-ic,body .gs-card::after,.axbg i{animation:none !important}}
`;
// fonts of the new design
(function(){ if(document.getElementById('axFonts')) return; const l=document.createElement('link'); l.id='axFonts'; l.rel='stylesheet';
  l.href='https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Readex+Pro:wght@400;500;600;700&family=Sora:wght@500;600;700;800&display=swap'; document.head.appendChild(l); })();
// app icons (robot, account and other pages): the same Phosphor duotone set as the rest of the app
(function(){ const PH={"bell":"<path d=\"M208,192H48a8,8,0,0,1-6.88-12C47.71,168.6,56,139.81,56,104a72,72,0,0,1,144,0c0,35.82,8.3,64.6,14.9,76A8,8,0,0,1,208,192Z\" opacity=\".3\"/><path d=\"M168,224a8,8,0,0,1-8,8H96a8,8,0,1,1,0-16h64A8,8,0,0,1,168,224Zm53.85-32A15.8,15.8,0,0,1,208,200H48a16,16,0,0,1-13.8-24.06C39.75,166.38,48,139.34,48,104a80,80,0,1,1,160,0c0,35.33,8.26,62.38,13.81,71.94A15.89,15.89,0,0,1,221.84,192ZM208,184c-7.73-13.27-16-43.95-16-80a64,64,0,1,0-128,0c0,36.06-8.28,66.74-16,80Z\"/>","bolt":"<path d=\"M96,240l16-80L48,136,160,16,144,96l64,24Z\" opacity=\".3\"/><path d=\"M215.79,118.17a8,8,0,0,0-5-5.66L153.18,90.9l14.66-73.33a8,8,0,0,0-13.69-7l-112,120a8,8,0,0,0,3,13l57.63,21.61L88.16,238.43a8,8,0,0,0,13.69,7l112-120A8,8,0,0,0,215.79,118.17ZM109.37,214l10.47-52.38a8,8,0,0,0-5-9.06L62,132.71l84.62-90.66L136.16,94.43a8,8,0,0,0,5,9.06l52.8,19.8Z\"/>","candles":"<path d=\"M208,40V208H152V40Z\" opacity=\".3\"/><path d=\"M224,200h-8V40a8,8,0,0,0-8-8H152a8,8,0,0,0-8,8V80H96a8,8,0,0,0-8,8v40H48a8,8,0,0,0-8,8v64H32a8,8,0,0,0,0,16H224a8,8,0,0,0,0-16ZM160,48h40V200H160ZM104,96h40V200H104ZM56,144H88v56H56Z\"/>","card":"<path d=\"M232,96v96a8,8,0,0,1-8,8H32a8,8,0,0,1-8-8V96Z\" opacity=\".3\"/><path d=\"M224,48H32A16,16,0,0,0,16,64V192a16,16,0,0,0,16,16H224a16,16,0,0,0,16-16V64A16,16,0,0,0,224,48Zm0,16V88H32V64Zm0,128H32V104H224v88Zm-16-24a8,8,0,0,1-8,8H168a8,8,0,0,1,0-16h32A8,8,0,0,1,208,168Zm-64,0a8,8,0,0,1-8,8H120a8,8,0,0,1,0-16h16A8,8,0,0,1,144,168Z\"/>","chart":"<path d=\"M224,64V208H32V48H208A16,16,0,0,1,224,64Z\" opacity=\".3\"/><path d=\"M232,208a8,8,0,0,1-8,8H32a8,8,0,0,1-8-8V48a8,8,0,0,1,16,0V156.69l50.34-50.35a8,8,0,0,1,11.32,0L128,132.69,180.69,80H160a8,8,0,0,1,0-16h40a8,8,0,0,1,8,8v40a8,8,0,0,1-16,0V91.31l-58.34,58.35a8,8,0,0,1-11.32,0L96,123.31l-56,56V200H224A8,8,0,0,1,232,208Z\"/>","check":"<path d=\"M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z\" opacity=\".3\"/><path d=\"M173.66,98.34a8,8,0,0,1,0,11.32l-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35A8,8,0,0,1,173.66,98.34ZM232,128A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z\"/>","clock":"<path d=\"M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z\" opacity=\".3\"/><path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm64-88a8,8,0,0,1-8,8H128a8,8,0,0,1-8-8V72a8,8,0,0,1,16,0v48h48A8,8,0,0,1,192,128Z\"/>","crown":"<path d=\"M216.71,99.73l-15.6,93.59a8,8,0,0,1-7.89,6.68H62.78a8,8,0,0,1-7.89-6.68L39.29,99.73l.08,0a19.82,19.82,0,0,0,9.22-4.16h0L88,144l32-73.65h0a20,20,0,0,0,15.92,0h0L168,144l39.39-48.48h0a19.82,19.82,0,0,0,9.22,4.16Z\" opacity=\".3\"/><path d=\"M248,80a28,28,0,1,0-51.12,15.77l-26.79,33L146,73.4a28,28,0,1,0-36.06,0L85.91,128.74l-26.79-33a28,28,0,1,0-26.6,12L47,194.63A16,16,0,0,0,62.78,208H193.22A16,16,0,0,0,209,194.63l14.47-86.85A28,28,0,0,0,248,80ZM128,40a12,12,0,1,1-12,12A12,12,0,0,1,128,40ZM24,80A12,12,0,1,1,36,92,12,12,0,0,1,24,80ZM193.22,192H62.78L48.86,108.52,81.79,149A8,8,0,0,0,88,152a7.83,7.83,0,0,0,1.08-.07,8,8,0,0,0,6.26-4.74l29.3-67.4a27,27,0,0,0,6.72,0l29.3,67.4a8,8,0,0,0,6.26,4.74A7.83,7.83,0,0,0,168,152a8,8,0,0,0,6.21-3l32.93-40.52ZM220,92a12,12,0,1,1,12-12A12,12,0,0,1,220,92Z\"/>","dn":"<path d=\"M232,128v64H168Z\" opacity=\".3\"/><path d=\"M235.06,120.61a8,8,0,0,0-8.72,1.73L200,148.69,141.66,90.34a8,8,0,0,0-11.32,0L96,124.69,29.66,58.34A8,8,0,0,0,18.34,69.66l72,72a8,8,0,0,0,11.32,0L136,107.31,188.69,160l-26.35,26.34A8,8,0,0,0,168,200h64a8,8,0,0,0,8-8V128A8,8,0,0,0,235.06,120.61ZM224,184H187.31L224,147.31Z\"/>","doc":"<path d=\"M208,88H152V32Z\" opacity=\".3\"/><path d=\"M213.66,82.34l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V88A8,8,0,0,0,213.66,82.34ZM160,51.31,188.69,80H160ZM200,216H56V40h88V88a8,8,0,0,0,8,8h48V216Zm-32-80a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,136Zm0,32a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,168Z\"/>","fire":"<path d=\"M208,144a80,80,0,0,1-160,0c0-30.57,14.42-58.26,31-80l33,32,26.27-72C159.86,41.92,208,88.15,208,144Z\" opacity=\".3\"/><path d=\"M183.89,153.34a57.6,57.6,0,0,1-46.56,46.55A8.75,8.75,0,0,1,136,200a8,8,0,0,1-1.32-15.89c16.57-2.79,30.63-16.85,33.44-33.45a8,8,0,0,1,15.78,2.68ZM216,144a88,88,0,0,1-176,0c0-27.92,11-56.47,32.66-84.85a8,8,0,0,1,11.93-.89l24.12,23.41,22-60.41a8,8,0,0,1,12.63-3.41C165.21,36,216,84.55,216,144Zm-16,0c0-46.09-35.79-85.92-58.21-106.33L119.52,98.74a8,8,0,0,1-13.09,3L80.06,76.16C64.09,99.21,56,122,56,144a72,72,0,0,0,144,0Z\"/>","gear":"<path d=\"M230.1,108.76,198.25,90.62c-.64-1.16-1.31-2.29-2-3.41l-.12-36A104.61,104.61,0,0,0,162,32L130,49.89c-1.34,0-2.69,0-4,0L94,32A104.58,104.58,0,0,0,59.89,51.25l-.16,36c-.7,1.12-1.37,2.26-2,3.41l-31.84,18.1a99.15,99.15,0,0,0,0,38.46l31.85,18.14c.64,1.16,1.31,2.29,2,3.41l.12,36A104.61,104.61,0,0,0,94,224l32-17.87c1.34,0,2.69,0,4,0L162,224a104.58,104.58,0,0,0,34.08-19.25l.16-36c.7-1.12,1.37-2.26,2-3.41l31.84-18.1A99.15,99.15,0,0,0,230.1,108.76ZM128,168a40,40,0,1,1,40-40A40,40,0,0,1,128,168Z\" opacity=\".3\"/><path d=\"M128,80a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Zm109.94-52.79a8,8,0,0,0-3.89-5.4l-29.83-17-.12-33.62a8,8,0,0,0-2.83-6.08,111.91,111.91,0,0,0-36.72-20.67,8,8,0,0,0-6.46.59L128,41.85,97.88,25a8,8,0,0,0-6.47-.6A111.92,111.92,0,0,0,54.73,45.15a8,8,0,0,0-2.83,6.07l-.15,33.65-29.83,17a8,8,0,0,0-3.89,5.4,106.47,106.47,0,0,0,0,41.56,8,8,0,0,0,3.89,5.4l29.83,17,.12,33.63a8,8,0,0,0,2.83,6.08,111.91,111.91,0,0,0,36.72,20.67,8,8,0,0,0,6.46-.59L128,214.15,158.12,231a7.91,7.91,0,0,0,3.9,1,8.09,8.09,0,0,0,2.57-.42,112.1,112.1,0,0,0,36.68-20.73,8,8,0,0,0,2.83-6.07l.15-33.65,29.83-17a8,8,0,0,0,3.89-5.4A106.47,106.47,0,0,0,237.94,107.21Zm-15,34.91-28.57,16.25a8,8,0,0,0-3,3c-.58,1-1.19,2.06-1.81,3.06a7.94,7.94,0,0,0-1.22,4.21l-.15,32.25a95.89,95.89,0,0,1-25.37,14.3L134,199.13a8,8,0,0,0-3.91-1h-.19c-1.21,0-2.43,0-3.64,0a8.1,8.1,0,0,0-4.1,1l-28.84,16.1A96,96,0,0,1,67.88,201l-.11-32.2a8,8,0,0,0-1.22-4.22c-.62-1-1.23-2-1.8-3.06a8.09,8.09,0,0,0-3-3.06l-28.6-16.29a90.49,90.49,0,0,1,0-28.26L61.67,97.63a8,8,0,0,0,3-3c.58-1,1.19-2.06,1.81-3.06a7.94,7.94,0,0,0,1.22-4.21l.15-32.25a95.89,95.89,0,0,1,25.37-14.3L122,56.87a8,8,0,0,0,4.1,1c1.21,0,2.43,0,3.64,0a8,8,0,0,0,4.1-1l28.84-16.1A96,96,0,0,1,188.12,55l.11,32.2a8,8,0,0,0,1.22,4.22c.62,1,1.23,2,1.8,3.06a8.09,8.09,0,0,0,3,3.06l28.6,16.29A90.49,90.49,0,0,1,222.9,142.12Z\"/>","gift":"<path d=\"M208,128v72a8,8,0,0,1-8,8H56a8,8,0,0,1-8-8V128Z\" opacity=\".3\"/><path d=\"M216,72H180.92c.39-.33.79-.65,1.17-1A29.53,29.53,0,0,0,192,49.57,32.62,32.62,0,0,0,158.44,16,29.53,29.53,0,0,0,137,25.91a54.94,54.94,0,0,0-9,14.48,54.94,54.94,0,0,0-9-14.48A29.53,29.53,0,0,0,97.56,16,32.62,32.62,0,0,0,64,49.57,29.53,29.53,0,0,0,73.91,71c.38.33.78.65,1.17,1H40A16,16,0,0,0,24,88v32a16,16,0,0,0,16,16v64a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V136a16,16,0,0,0,16-16V88A16,16,0,0,0,216,72ZM149,36.51a13.69,13.69,0,0,1,10-4.5h.49A16.62,16.62,0,0,1,176,49.08a13.69,13.69,0,0,1-4.5,10c-9.49,8.4-25.24,11.36-35,12.4C137.7,60.89,141,45.5,149,36.51Zm-64.09.36A16.63,16.63,0,0,1,96.59,32h.49a13.69,13.69,0,0,1,10,4.5c8.39,9.48,11.35,25.2,12.39,34.92-9.72-1-25.44-4-34.92-12.39a13.69,13.69,0,0,1-4.5-10A16.6,16.6,0,0,1,84.87,36.87ZM40,88h80v32H40Zm16,48h64v64H56Zm144,64H136V136h64Zm16-80H136V88h80v32Z\"/>","globe":"<path d=\"M215,168.71a96.42,96.42,0,0,1-30.54,37l-9.36-9.37a8,8,0,0,0-3.63-2.09L150,188.59a8,8,0,0,1-5.88-8.9l2.38-16.2a8,8,0,0,1,4.84-6.22l30.46-12.66a8,8,0,0,1,8.47,1.49ZM159.89,105,182.06,79.2A8,8,0,0,0,184,74V50A96,96,0,0,0,50.49,184.65l9.92-6.52A8,8,0,0,0,64,171.49l.21-36.23a8.06,8.06,0,0,1,1.35-4.41l20.94-31.3a8,8,0,0,1,11.34-2l19.81,13a8.06,8.06,0,0,0,5.77,1.45l31.46-4.26A8,8,0,0,0,159.89,105Z\" opacity=\".3\"/><path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,16a87.5,87.5,0,0,1,48,14.28V74L153.83,99.74,122.36,104l-.31-.22L102.38,90.92A16,16,0,0,0,79.87,95.1L58.93,126.4a16,16,0,0,0-2.7,8.81L56,171.44l-3.27,2.15A88,88,0,0,1,128,40ZM62.29,186.47l2.52-1.65A16,16,0,0,0,72,171.53l.21-36.23L93.17,104a3.62,3.62,0,0,0,.32.22l19.67,12.87a15.94,15.94,0,0,0,11.35,2.77L156,115.59a16,16,0,0,0,10-5.41l22.17-25.76A16,16,0,0,0,192,74V67.67A87.87,87.87,0,0,1,211.77,155l-16.14-14.76a16,16,0,0,0-16.93-3l-30.46,12.65a16.08,16.08,0,0,0-9.68,12.45l-2.39,16.19a16,16,0,0,0,11.77,17.81L169.4,202l2.36,2.37A87.88,87.88,0,0,1,62.29,186.47ZM185,195l-4.3-4.31a16,16,0,0,0-7.26-4.18L152,180.85l2.39-16.19L184.84,152,205,170.48A88.43,88.43,0,0,1,185,195Z\"/>","help":"<path d=\"M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z\" opacity=\".3\"/><path d=\"M140,180a12,12,0,1,1-12-12A12,12,0,0,1,140,180ZM128,72c-22.06,0-40,16.15-40,36v4a8,8,0,0,0,16,0v-4c0-11,10.77-20,24-20s24,9,24,20-10.77,20-24,20a8,8,0,0,0-8,8v8a8,8,0,0,0,16,0v-.72c18.24-3.35,32-17.9,32-35.28C168,88.15,150.06,72,128,72Zm104,56A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z\"/>","home":"<path d=\"M216,120v96H152V152H104v64H40V120a8,8,0,0,1,2.34-5.66l80-80a8,8,0,0,1,11.32,0l80,80A8,8,0,0,1,216,120Z\" opacity=\".3\"/><path d=\"M219.31,108.68l-80-80a16,16,0,0,0-22.62,0l-80,80A15.87,15.87,0,0,0,32,120v96a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V160h32v56a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V120A15.87,15.87,0,0,0,219.31,108.68ZM208,208H160V152a8,8,0,0,0-8-8H104a8,8,0,0,0-8,8v56H48V120l80-80,80,80Z\"/>","layers":"<path d=\"M224,80l-96,56L32,80l96-56Z\" opacity=\".3\"/><path d=\"M230.91,172A8,8,0,0,1,228,182.91l-96,56a8,8,0,0,1-8.06,0l-96-56A8,8,0,0,1,36,169.09l92,53.65,92-53.65A8,8,0,0,1,230.91,172ZM220,121.09l-92,53.65L36,121.09A8,8,0,0,0,28,134.91l96,56a8,8,0,0,0,8.06,0l96-56A8,8,0,1,0,220,121.09ZM24,80a8,8,0,0,1,4-6.91l96-56a8,8,0,0,1,8.06,0l96,56a8,8,0,0,1,0,13.82l-96,56a8,8,0,0,1-8.06,0l-96-56A8,8,0,0,1,24,80Zm23.88,0L128,126.74,208.12,80,128,33.26Z\"/>","lock":"<path d=\"M216,96V208a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V96a8,8,0,0,1,8-8H208A8,8,0,0,1,216,96Z\" opacity=\".3\"/><path d=\"M208,80H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80ZM96,56a32,32,0,0,1,64,0V80H96ZM208,208H48V96H208V208Z\"/>","logout":"<path d=\"M224,56V200a16,16,0,0,1-16,16H48V40H208A16,16,0,0,1,224,56Z\" opacity=\".3\"/><path d=\"M120,216a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V40a8,8,0,0,1,8-8h64a8,8,0,0,1,0,16H56V208h56A8,8,0,0,1,120,216Zm109.66-93.66-40-40a8,8,0,0,0-11.32,11.32L204.69,120H112a8,8,0,0,0,0,16h92.69l-26.35,26.34a8,8,0,0,0,11.32,11.32l40-40A8,8,0,0,0,229.66,122.34Z\"/>","loop":"<path d=\"M216,128a88,88,0,1,1-88-88A88,88,0,0,1,216,128Z\" opacity=\".3\"/><path d=\"M224,48V96a8,8,0,0,1-8,8H168a8,8,0,0,1,0-16h28.69L182.06,73.37a79.56,79.56,0,0,0-56.13-23.43h-.45A79.52,79.52,0,0,0,69.59,72.71,8,8,0,0,1,58.41,61.27a96,96,0,0,1,135,.79L208,76.69V48a8,8,0,0,1,16,0ZM186.41,183.29a80,80,0,0,1-112.47-.66L59.31,168H88a8,8,0,0,0,0-16H40a8,8,0,0,0-8,8v48a8,8,0,0,0,16,0V179.31l14.63,14.63A95.43,95.43,0,0,0,130,222.06h.53a95.36,95.36,0,0,0,67.07-27.33,8,8,0,0,0-11.18-11.44Z\"/>","moon":"<path d=\"M210.69,158.18A88,88,0,1,1,97.82,45.31,96.08,96.08,0,0,0,192,160,96.78,96.78,0,0,0,210.69,158.18Z\" opacity=\".3\"/><path d=\"M240,96a8,8,0,0,1-8,8H216v16a8,8,0,0,1-16,0V104H184a8,8,0,0,1,0-16h16V72a8,8,0,0,1,16,0V88h16A8,8,0,0,1,240,96ZM144,56h8v8a8,8,0,0,0,16,0V56h8a8,8,0,0,0,0-16h-8V32a8,8,0,0,0-16,0v8h-8a8,8,0,0,0,0,16Zm72.77,97a8,8,0,0,1,1.43,8A96,96,0,1,1,95.07,37.8a8,8,0,0,1,10.6,9.06A88.07,88.07,0,0,0,209.14,150.33,8,8,0,0,1,216.77,153Zm-19.39,14.88c-1.79.09-3.59.14-5.38.14A104.11,104.11,0,0,1,88,64c0-1.79,0-3.59.14-5.38A80,80,0,1,0,197.38,167.86Z\"/>","mount":"<path d=\"M144,52a20,20,0,1,1,20,20A20,20,0,0,1,144,52Zm49.44,55.92a8,8,0,0,0-13.77,0l-33,55.75-21-35.67H50.35L8,200H248Z\" opacity=\".3\"/><path d=\"M164,80a28,28,0,1,0-28-28A28,28,0,0,0,164,80Zm0-40a12,12,0,1,1-12,12A12,12,0,0,1,164,40Zm90.88,155.92-54.56-92.08A15.87,15.87,0,0,0,186.55,96h0a15.85,15.85,0,0,0-13.76,7.84L146.63,148l-44.84-76.1a16,16,0,0,0-27.58,0L1.11,195.94A8,8,0,0,0,8,208H248a8,8,0,0,0,6.88-12.08ZM88,80l23.57,40H64.43ZM22,192l33-56h66l33,56Zm150.57,0-16.66-28.28L186.55,112,234,192Z\"/>","robot":"<path d=\"M200,56H56A24,24,0,0,0,32,80V192a24,24,0,0,0,24,24H200a24,24,0,0,0,24-24V80A24,24,0,0,0,200,56ZM164,184H92a20,20,0,0,1,0-40h72a20,20,0,0,1,0,40Z\" opacity=\".3\"/><path d=\"M200,48H136V16a8,8,0,0,0-16,0V48H56A32,32,0,0,0,24,80V192a32,32,0,0,0,32,32H200a32,32,0,0,0,32-32V80A32,32,0,0,0,200,48Zm16,144a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V80A16,16,0,0,1,56,64H200a16,16,0,0,1,16,16ZM72,108a12,12,0,1,1,12,12A12,12,0,0,1,72,108Zm88,0a12,12,0,1,1,12,12A12,12,0,0,1,160,108Zm4,28H92a28,28,0,0,0,0,56h72a28,28,0,0,0,0-56Zm-24,16v24H116V152ZM80,164a12,12,0,0,1,12-12h8v24H92A12,12,0,0,1,80,164Zm84,12h-8V152h8a12,12,0,0,1,0,24Z\"/>","search":"<path d=\"M192,112a80,80,0,1,1-80-80A80,80,0,0,1,192,112Z\" opacity=\".3\"/><path d=\"M229.66,218.34,179.6,168.28a88.21,88.21,0,1,0-11.32,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z\"/>","shield":"<path d=\"M216,56v56c0,96-88,120-88,120S40,208,40,112V56a8,8,0,0,1,8-8H208A8,8,0,0,1,216,56Z\" opacity=\".3\"/><path d=\"M208,40H48A16,16,0,0,0,32,56v56c0,52.72,25.52,84.67,46.93,102.19,23.06,18.86,46,25.26,47,25.53a8,8,0,0,0,4.2,0c1-.27,23.91-6.67,47-25.53C198.48,196.67,224,164.72,224,112V56A16,16,0,0,0,208,40Zm0,72c0,37.07-13.66,67.16-40.6,89.42A129.3,129.3,0,0,1,128,223.62a128.25,128.25,0,0,1-38.92-21.81C61.82,179.51,48,149.3,48,112l0-56,160,0ZM82.34,141.66a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32l-56,56a8,8,0,0,1-11.32,0Z\"/>","target":"<path d=\"M160,128a32,32,0,1,1-32-32A32,32,0,0,1,160,128Z\" opacity=\".3\"/><path d=\"M232,120h-8.34A96.14,96.14,0,0,0,136,32.34V24a8,8,0,0,0-16,0v8.34A96.14,96.14,0,0,0,32.34,120H24a8,8,0,0,0,0,16h8.34A96.14,96.14,0,0,0,120,223.66V232a8,8,0,0,0,16,0v-8.34A96.14,96.14,0,0,0,223.66,136H232a8,8,0,0,0,0-16Zm-96,87.6V200a8,8,0,0,0-16,0v7.6A80.15,80.15,0,0,1,48.4,136H56a8,8,0,0,0,0-16H48.4A80.15,80.15,0,0,1,120,48.4V56a8,8,0,0,0,16,0V48.4A80.15,80.15,0,0,1,207.6,120H200a8,8,0,0,0,0,16h7.6A80.15,80.15,0,0,1,136,207.6ZM128,88a40,40,0,1,0,40,40A40,40,0,0,0,128,88Zm0,64a24,24,0,1,1,24-24A24,24,0,0,1,128,152Z\"/>","timer":"<path d=\"M216,136a88,88,0,1,1-88-88A88,88,0,0,1,216,136Z\" opacity=\".3\"/><path d=\"M128,40a96,96,0,1,0,96,96A96.11,96.11,0,0,0,128,40Zm0,176a80,80,0,1,1,80-80A80.09,80.09,0,0,1,128,216ZM173.66,90.34a8,8,0,0,1,0,11.32l-40,40a8,8,0,0,1-11.32-11.32l40-40A8,8,0,0,1,173.66,90.34ZM96,16a8,8,0,0,1,8-8h48a8,8,0,0,1,0,16H104A8,8,0,0,1,96,16Z\"/>","up":"<path d=\"M232,56v64L168,56Z\" opacity=\".3\"/><path d=\"M232,48H168a8,8,0,0,0-5.66,13.66L188.69,88,136,140.69l-34.34-34.35a8,8,0,0,0-11.32,0l-72,72a8,8,0,0,0,11.32,11.32L96,123.31l34.34,34.35a8,8,0,0,0,11.32,0L200,99.31l26.34,26.35A8,8,0,0,0,240,120V56A8,8,0,0,0,232,48Zm-8,52.69L187.31,64H224Z\"/>","user":"<path d=\"M224,128a95.76,95.76,0,0,1-31.8,71.37A72,72,0,0,0,128,160a40,40,0,1,0-40-40,40,40,0,0,0,40,40,72,72,0,0,0-64.2,39.37h0A96,96,0,1,1,224,128Z\" opacity=\".3\"/><path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24ZM74.08,197.5a64,64,0,0,1,107.84,0,87.83,87.83,0,0,1-107.84,0ZM96,120a32,32,0,1,1,32,32A32,32,0,0,1,96,120Zm97.76,66.41a79.66,79.66,0,0,0-36.06-28.75,48,48,0,1,0-59.4,0,79.66,79.66,0,0,0-36.06,28.75,88,88,0,1,1,131.52,0Z\"/>","wallet":"<path d=\"M224,80V192a8,8,0,0,1-8,8H56a16,16,0,0,1-16-16V56A16,16,0,0,0,56,72H216A8,8,0,0,1,224,80Z\" opacity=\".3\"/><path d=\"M216,64H56a8,8,0,0,1,0-16H192a8,8,0,0,0,0-16H56A24,24,0,0,0,32,56V184a24,24,0,0,0,24,24H216a16,16,0,0,0,16-16V80A16,16,0,0,0,216,64Zm0,128H56a8,8,0,0,1-8-8V78.63A23.84,23.84,0,0,0,56,80H216Zm-48-60a12,12,0,1,1,12,12A12,12,0,0,1,168,132Z\"/>","boltS":"<path d=\"M96,240l16-80L48,136,160,16,144,96l64,24Z\" opacity=\".3\"/><path d=\"M215.79,118.17a8,8,0,0,0-5-5.66L153.18,90.9l14.66-73.33a8,8,0,0,0-13.69-7l-112,120a8,8,0,0,0,3,13l57.63,21.61L88.16,238.43a8,8,0,0,0,13.69,7l112-120A8,8,0,0,0,215.79,118.17ZM109.37,214l10.47-52.38a8,8,0,0,0-5-9.06L62,132.71l84.62-90.66L136.16,94.43a8,8,0,0,0,5,9.06l52.8,19.8Z\"/>"};
  const swap=()=>{ const X=window.BSI; if(!X||X.__ph) return; const old=X.I; X.I=function(k,s,base){ const d=PH[k]; if(!d) return old.apply(this, arguments); s=s||22; return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">'+d+'</svg>'; }; X.__ph=1; };
  swap(); document.addEventListener('DOMContentLoaded', swap); })();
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

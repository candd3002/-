import { I, tile, ICON_CSS } from "./icons.js";
// Shared look for the pages the gate serves (sign-in, onboarding, paywall):
// black + gold, the approved v3 design.

export const GOLD = "linear-gradient(135deg,#f6e3a1 0%,#d4af37 45%,#9c7a2b 100%)";

export { tile };
// The approved two-tone icon set (mockups/v5).
export const ICONS = {
  bolt: I("boltS", 22), check: I("check", 18, .3), shield: I("shield", 20), play: I("wallet", 20), link: I("globe", 20),
  clock: I("clock", 20), crown: I("crown", 20), mail: I("bell", 20), back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>'
};

export const HERO = '<div class="hero" aria-hidden="true"><i style="width:320px;height:320px;left:-90px;top:-80px;background:#5a4413"></i><i style="width:340px;height:340px;right:-110px;top:-120px;background:#6b5016"></i><i style="width:260px;height:260px;left:30%;top:120px;background:#2a1f0a"></i><i style="width:220px;height:220px;right:5%;top:150px;background:#3a2a12"></i></div>';

export const CSS = `
:root{--G:${GOLD};--gold:#d4af37;--bg:#050403;--card:#0e0b06;--s2:#17130b;--ln:#2b2416;--tx:#f5efe0;--mu:#a79f8c;--di:#6b6455;--up:#d4af37;--dn:#ff5a5f}
*{box-sizing:border-box;margin:0;padding:0}
html,body{min-height:100%;background:var(--bg);color:var(--tx);font-family:Tajawal,'Noto Sans Arabic',system-ui,-apple-system,'Segoe UI',sans-serif;-webkit-font-smoothing:antialiased}
body{min-height:100vh;min-height:100dvh;display:flex;justify-content:center;overflow-x:hidden}
.hero{position:fixed;left:0;right:0;top:0;height:480px;overflow:hidden;pointer-events:none;z-index:0;-webkit-mask:linear-gradient(#000 40%,transparent);mask:linear-gradient(#000 40%,transparent)}
.hero::after{content:"";position:absolute;inset:0;background:rgba(5,4,3,.3)}
.hero i{position:absolute;border-radius:50%;filter:blur(60px);animation:drift 14s ease-in-out infinite alternate}
.hero i:nth-child(2){animation-duration:18s}.hero i:nth-child(3){animation-duration:11s}
@keyframes drift{50%{transform:translate(30px,20px) scale(1.1)}100%{transform:translate(-25px,-10px) scale(.95)}}
.wrap{position:relative;z-index:1;width:100%;max-width:420px;padding:56px 20px 40px}
.n{font-family:Inter,system-ui,sans-serif;direction:ltr;unicode-bidi:isolate}
.logo{width:76px;height:76px;border-radius:24px;background:var(--G);display:grid;place-items:center;color:#1e1503;margin:0 auto;box-shadow:0 0 50px rgba(212,175,55,.4)}
.logo svg{width:38px;height:38px}
.brand{font:800 13px Inter,sans-serif;letter-spacing:.38em;text-align:center;margin-top:16px;background:var(--G);-webkit-background-clip:text;background-clip:text;color:transparent}
h1{font-family:'Reem Kufi',Tajawal,serif;font-size:28px;font-weight:700;text-align:center;margin-top:10px;line-height:1.3}
.sub{color:rgba(245,239,224,.8);font-size:14.5px;text-align:center;margin-top:8px;line-height:1.7}
.gls{background:rgba(246,227,161,.1);border:.5px solid rgba(212,175,55,.2);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px)}
.badge{display:inline-flex;align-items:center;gap:6px;padding:7px 14px;border-radius:18px;font-size:13px;font-weight:700;color:var(--gold)}
.card{background:var(--card);border:.5px solid rgba(212,175,55,.14);border-radius:24px;padding:20px;margin-top:22px;box-shadow:0 20px 50px rgba(0,0,0,.45)}
label{display:block;font-size:12.5px;color:var(--mu);margin:0 0 7px;font-weight:600}
input,select{width:100%;font:inherit;font-size:16px;color:var(--tx);background:#0a0805;border:1px solid var(--ln);border-radius:16px;padding:14px 16px;outline:none;margin-bottom:14px;transition:border-color .2s,box-shadow .2s}
input:focus,select:focus{border-color:var(--gold);box-shadow:0 0 0 3px rgba(212,175,55,.16)}
input.code{font:600 28px Inter,monospace;letter-spacing:.5em;text-align:center;direction:ltr;padding-inline-start:calc(16px + .5em)}
.gbtn{width:100%;height:56px;border:0;border-radius:28px;background:var(--G);color:#1e1503;font-family:inherit;font-weight:800;font-size:16.5px;cursor:pointer;box-shadow:0 10px 30px rgba(212,175,55,.25),inset 0 1px 0 rgba(255,255,255,.5);transition:transform .15s}
.gbtn:active{transform:scale(.97)}.gbtn:disabled{opacity:.6;cursor:wait}
.lbtn{width:100%;background:none;border:0;color:var(--gold);font-family:inherit;font-weight:600;font-size:14px;padding:12px;margin-top:4px;cursor:pointer}
.msg{min-height:20px;font-size:13px;margin-top:10px;text-align:center;color:var(--mu)}.msg.err{color:var(--dn)}.msg.ok{color:var(--up)}
.row{display:flex;align-items:center;gap:12px}
.feat{display:flex;align-items:center;gap:12px;padding:11px 0;font-size:14.5px}
.feat+.feat{border-top:.5px solid var(--ln)}
.feat .gl{flex:none}
.opt{display:flex;align-items:center;gap:14px;width:100%;text-align:start;padding:16px;border-radius:20px;background:var(--card);border:1px solid var(--ln);color:var(--tx);font-family:inherit;cursor:pointer;margin-top:12px;transition:border-color .2s,transform .15s}
.opt:active{transform:scale(.98)}.opt.on{border-color:var(--gold);box-shadow:0 0 0 3px rgba(212,175,55,.12)}
.opt .ic{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;flex:none}
.opt b{display:block;font-size:15.5px}.opt span{font-size:12.5px;color:var(--mu)}
.chips{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px}
.chip{padding:9px 14px;border-radius:18px;font-family:inherit;font-weight:700;font-size:13px;color:var(--tx);cursor:pointer;border:1px solid var(--ln);background:#0a0805}
.chip.on{background:var(--G);color:#1e1503;border-color:transparent}
.note{font-size:12px;color:var(--mu);line-height:1.7;margin-top:6px}
.foot{color:var(--di);font-size:11.5px;text-align:center;margin-top:20px}
.lang{position:fixed;top:14px;inset-inline-end:14px;z-index:5;padding:7px 12px;border-radius:14px;font-family:inherit;font-weight:600;font-size:12px;color:var(--tx);cursor:pointer}
[hidden]{display:none!important}
.gl{background:linear-gradient(145deg,rgba(212,175,55,.24),rgba(212,175,55,.06))!important;color:#f6e3a1!important;border:1px solid rgba(212,175,55,.3);box-shadow:none!important}
.emb{position:relative;width:132px;height:132px;margin:0 auto;animation:pop .9s cubic-bezier(.2,.8,.2,1.2) both}
.emb svg.r{position:absolute;inset:0;width:100%;height:100%}
.emb .r1{animation:spin 16s linear infinite}.emb .r2{animation:spin 9s linear infinite reverse}
.emb .pl{position:absolute;inset:28px;border-radius:50%;border:2px solid rgba(212,175,55,.55);animation:pls 2.8s ease-out infinite}
.emb .coin{position:absolute;inset:28px;border-radius:50%;display:grid;place-items:center;overflow:hidden;background:radial-gradient(circle at 32% 28%,#fff4c8,#d4af37 55%,#9c7a2b);box-shadow:0 0 60px rgba(212,175,55,.5),inset 0 -6px 12px rgba(0,0,0,.28),inset 0 5px 10px rgba(255,255,255,.35)}
.emb .coin::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 35%,rgba(255,255,255,.7) 50%,transparent 65%);transform:translateX(-120%);animation:shn 4s 1.2s ease-in-out infinite}
@keyframes spin{to{transform:rotate(360deg)}}@keyframes pls{from{transform:scale(1);opacity:.8}to{transform:scale(1.9);opacity:0}}@keyframes shn{40%,100%{transform:translateX(120%)}}@keyframes pop{from{opacity:0;transform:scale(.7)}to{opacity:1;transform:none}}
.ttl{font:700 38px 'Playfair Display',Georgia,serif;text-align:center;margin-top:14px;letter-spacing:.5px;background:linear-gradient(100deg,#9c7a2b,#fff4c8 25%,#d4af37 45%,#9c7a2b 60%,#fff4c8 80%,#d4af37);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:gld 5s linear infinite}
@keyframes gld{to{background-position:-200% 0}}
.grid-bg{position:fixed;inset:0;z-index:0;pointer-events:none;background-image:linear-gradient(rgba(212,175,55,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(212,175,55,.06) 1px,transparent 1px);background-size:34px 34px;-webkit-mask:radial-gradient(70% 45% at 50% 22%,#000,transparent 75%);mask:radial-gradient(70% 45% at 50% 22%,#000,transparent 75%)}
.fade{animation:fd .45s cubic-bezier(.2,.8,.2,1)}@keyframes fd{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
`;

export const EMBLEM = '<div class="emb" aria-hidden="true"><span class="pl"></span><svg class="r r1" viewBox="0 0 196 196"><circle cx="98" cy="98" r="92" fill="none" stroke="#d4af37" stroke-width="2" stroke-dasharray="3 7"/><circle cx="98" cy="98" r="80" fill="none" stroke="#d4af37" stroke-width="3" stroke-dasharray="120 40 30 40"/><circle cx="98" cy="6" r="5" fill="#fff4c8"/></svg><svg class="r r2" viewBox="0 0 196 196"><circle cx="98" cy="98" r="68" fill="none" stroke="#f6e3a1" stroke-opacity=".55" stroke-width="1.4" stroke-dasharray="1 9"/></svg><div class="coin"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#2a1d05" stroke-width="1.7" stroke-linecap="round"><polyline points="4.5,16.9 9.2,12.2 12.5,14.8 19.5,7" stroke-width="2.4" stroke-linejoin="round"/><path d="M15.6 7H19.5V10.9" stroke-width="2.4" stroke-linejoin="round"/></svg></div></div>';
export function head(title) {
  return `<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#050403"><meta name="robots" content="noindex"><title>${title}</title><link rel="icon" href="/logo.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic:wght@400;600;700;800&family=Tajawal:wght@400;500;700;800&family=Reem+Kufi:wght@600;700&family=Playfair+Display:wght@700&family=Inter:wght@500;600;700;800&display=swap"><style>${CSS}${ICON_CSS}</style>`;
}
export const esc = s => String(s == null ? "" : s).replace(/[<>&"']/g, c => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&#39;" }[c]));

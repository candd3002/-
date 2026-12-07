import { I, tile, ICON_CSS } from "./icons.js";
// Shared look for the pages the gate serves (sign-in, onboarding, paywall):
// graphite + lime, the approved design (mockups/app, "ليموني" palette).

export const LIME = "linear-gradient(135deg,#e4ff8a 0%,#c8ff3d 45%,#a6e01c 100%)";

export { tile };
// The approved two-tone icon set (mockups/v5).
export const ICONS = {
  bolt: I("boltS", 22), check: I("check", 18, .3), shield: I("shield", 20), play: I("wallet", 20), link: I("globe", 20),
  clock: I("clock", 20), crown: I("crown", 20), mail: I("bell", 20), back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>'
};

export const HERO = '<div class="hero" aria-hidden="true"><i style="width:320px;height:320px;left:-90px;top:-80px;background:#3c5410"></i><i style="width:340px;height:340px;right:-110px;top:-120px;background:#4a6b10"></i><i style="width:260px;height:260px;left:30%;top:120px;background:#1d2a0a"></i><i style="width:220px;height:220px;right:5%;top:150px;background:#2e2870"></i></div>';

export const CSS = `
:root{--G:${LIME};--gold:#c8ff3d;--bg:#07080a;--card:#0e1013;--s2:#15181d;--ln:#262b33;--tx:#f2f4f7;--mu:#8a919e;--di:#5a616d;--up:#c8ff3d;--dn:#ff5a5f}
*{box-sizing:border-box;margin:0;padding:0}
html,body{min-height:100%;background:var(--bg);color:var(--tx);font-family:'Noto Sans Arabic',Tajawal,system-ui,-apple-system,'Segoe UI',sans-serif;-webkit-font-smoothing:antialiased}
body{min-height:100vh;min-height:100dvh;display:flex;justify-content:center;overflow-x:hidden}
.hero{position:fixed;left:0;right:0;top:0;height:480px;overflow:hidden;pointer-events:none;z-index:0;-webkit-mask:linear-gradient(#000 40%,transparent);mask:linear-gradient(#000 40%,transparent)}
.hero::after{content:"";position:absolute;inset:0;background:rgba(7,8,10,.3)}
.hero i{position:absolute;border-radius:50%;filter:blur(60px);animation:drift 14s ease-in-out infinite alternate}
.hero i:nth-child(2){animation-duration:18s}.hero i:nth-child(3){animation-duration:11s}
@keyframes drift{50%{transform:translate(30px,20px) scale(1.1)}100%{transform:translate(-25px,-10px) scale(.95)}}
.wrap{position:relative;z-index:1;width:100%;max-width:420px;padding:56px 20px 40px}
.n{font-family:Inter,system-ui,sans-serif;direction:ltr;unicode-bidi:isolate}
.logo{width:76px;height:76px;border-radius:24px;background:var(--G);display:grid;place-items:center;color:#0b0f02;margin:0 auto;box-shadow:0 0 50px rgba(200,255,61,.4)}
.logo svg{width:38px;height:38px}
.brand{font:800 13px Inter,sans-serif;letter-spacing:.38em;text-align:center;margin-top:16px;background:var(--G);-webkit-background-clip:text;background-clip:text;color:transparent}
h1{font-size:28px;font-weight:800;text-align:center;margin-top:10px;line-height:1.3}
.sub{color:rgba(242,244,247,.8);font-size:14.5px;text-align:center;margin-top:8px;line-height:1.7}
.gls{background:rgba(230,255,200,.1);border:.5px solid rgba(210,255,140,.2);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px)}
.badge{display:inline-flex;align-items:center;gap:6px;padding:7px 14px;border-radius:18px;font-size:13px;font-weight:700;color:var(--gold)}
.card{background:var(--card);border:.5px solid rgba(200,255,61,.14);border-radius:24px;padding:20px;margin-top:22px;box-shadow:0 20px 50px rgba(0,0,0,.45)}
label{display:block;font-size:12.5px;color:var(--mu);margin:0 0 7px;font-weight:600}
input,select{width:100%;font:inherit;font-size:16px;color:var(--tx);background:#0b0c0f;border:1px solid var(--ln);border-radius:16px;padding:14px 16px;outline:none;margin-bottom:14px;transition:border-color .2s,box-shadow .2s}
input:focus,select:focus{border-color:var(--gold);box-shadow:0 0 0 3px rgba(200,255,61,.16)}
input.code{font:600 28px Inter,monospace;letter-spacing:.5em;text-align:center;direction:ltr;padding-inline-start:calc(16px + .5em)}
.gbtn{width:100%;height:56px;border:0;border-radius:28px;background:var(--G);color:#0b0f02;font-family:inherit;font-weight:800;font-size:16.5px;cursor:pointer;box-shadow:0 10px 30px rgba(180,236,42,.25),inset 0 1px 0 rgba(255,255,255,.5);transition:transform .15s}
.gbtn:active{transform:scale(.97)}.gbtn:disabled{opacity:.6;cursor:wait}
.lbtn{width:100%;background:none;border:0;color:var(--gold);font-family:inherit;font-weight:600;font-size:14px;padding:12px;margin-top:4px;cursor:pointer}
.msg{min-height:20px;font-size:13px;margin-top:10px;text-align:center;color:var(--mu)}.msg.err{color:var(--dn)}.msg.ok{color:var(--up)}
.row{display:flex;align-items:center;gap:12px}
.feat{display:flex;align-items:center;gap:12px;padding:11px 0;font-size:14.5px}
.feat+.feat{border-top:.5px solid var(--ln)}
.feat .gl{flex:none}
.opt{display:flex;align-items:center;gap:14px;width:100%;text-align:start;padding:16px;border-radius:20px;background:var(--card);border:1px solid var(--ln);color:var(--tx);font-family:inherit;cursor:pointer;margin-top:12px;transition:border-color .2s,transform .15s}
.opt:active{transform:scale(.98)}.opt.on{border-color:var(--gold);box-shadow:0 0 0 3px rgba(200,255,61,.12)}
.opt .ic{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;flex:none}
.opt b{display:block;font-size:15.5px}.opt span{font-size:12.5px;color:var(--mu)}
.chips{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px}
.chip{padding:9px 14px;border-radius:18px;font-family:inherit;font-weight:700;font-size:13px;color:var(--tx);cursor:pointer;border:1px solid var(--ln);background:#0b0c0f}
.chip.on{background:var(--G);color:#0b0f02;border-color:transparent}
.note{font-size:12px;color:var(--mu);line-height:1.7;margin-top:6px}
.foot{color:var(--di);font-size:11.5px;text-align:center;margin-top:20px}
.lang{position:fixed;top:14px;inset-inline-end:14px;z-index:5;padding:7px 12px;border-radius:14px;font-family:inherit;font-weight:600;font-size:12px;color:var(--tx);cursor:pointer}
[hidden]{display:none!important}
.fade{animation:fd .45s cubic-bezier(.2,.8,.2,1)}@keyframes fd{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
`;

export function head(title) {
  return `<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#07080a"><meta name="robots" content="noindex"><title>${title}</title><link rel="icon" href="/logo.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic:wght@400;600;700;800&family=Inter:wght@500;600;700;800&display=swap"><style>${CSS}${ICON_CSS}</style>`;
}
export const esc = s => String(s == null ? "" : s).replace(/[<>&"']/g, c => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&#39;" }[c]));

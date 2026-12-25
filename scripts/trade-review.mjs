// Daily trade review (owner only, not part of the app). One picture per app trade of the day: the chart around the
// trade with entry / stop / target, why the system entered (the rule that fired, with its numbers), the result and,
// for a loss, why it lost (from data/loss-journal.json, so run scripts/loss-journal.mjs first) and what would help.
//   node scripts/trade-review.mjs [--day YYYY-MM-DD] [--out DIR]
// Pictures go to DIR (default ../reports/<day>, outside the repo: the repo is public and these explain the rules).
import fs from "fs";
import path from "path";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const A = require("../pages-site/analysis.js");
const E = require("../pages-site/m9-engine.js");
const M9P = JSON.parse(fs.readFileSync(new URL("../pages-site/m9-params.json", import.meta.url), "utf8"));

const WORKER = "https://alert.llemurmf.workers.dev", TZ = "Europe/Helsinki";
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const dayOf = t => new Date(t).toLocaleDateString("en-CA", { timeZone: TZ });
const hhmm0 = t => new Date(t).toLocaleTimeString("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });
const DAY = arg("--day") || dayOf(Date.now());
const hhmm = t => hhmm0(t) + (dayOf(t) < DAY ? " (أمس)" : dayOf(t) > DAY ? " (بكرة)" : "");
const OUT = arg("--out") || path.resolve("..", "reports", DAY);
const NAME = { XAUUSD: "الذهب", EURUSD: "EUR/USD", GBPUSD: "GBP/USD", BTCUSD: "BTC", US30: "US30", US500: "US500", USTEC: "US100" };
const SRC = { s: "المدارس", h: "مؤشر باقر", m: "M9" };
const PIP = { XAUUSD: 0.1, EURUSD: 0.0001, GBPUSD: 0.0001, BTCUSD: 1, US30: 1, US500: 0.1, USTEC: 0.1 };
const DIG = { XAUUSD: 2, EURUSD: 5, GBPUSD: 5, BTCUSD: 1, US30: 1, US500: 1, USTEC: 1 };
const fx = (sym, v) => v == null ? "—" : (+v).toFixed(DIG[sym] ?? 2);
const UNIT = sym => ["US30", "US500", "USTEC"].includes(sym) ? "نقطة" : "بيب";
const ptsOf = (sym, x) => ["US30", "US500", "USTEC"].includes(sym) ? +x.toFixed(1) : Math.round(x / (PIP[sym] || 0.1));
const TFMS = { "5m": 3e5, "15m": 9e5, "1h": 36e5 };

const NYF = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const nyP = t => Object.fromEntries(NYF.formatToParts(new Date(t)).map(x => [x.type, x.value])), nyDay = t => { const p = nyP(t); return p.year + p.month + p.day; }, nyMin = t => { const p = nyP(t); return +p.hour * 60 + +p.minute; };
const getJ = async u => { for (let k = 0; k < 3; k++) { try { const r = await fetch(u, { cache: "no-store" }); if (r.ok) return await r.json(); } catch (e) {} await new Promise(r => setTimeout(r, 1500)); } return null; };
const bq = async (sym, iv, n) => { const j = await getJ(`https://biquote.io/api/${sym}/ohlc?interval=${iv}&limit=${n}`);
  return ((j && j.bars) || []).filter(b => !b.isOpen).map(b => ({ t: Date.parse(b.openTime), o: +b.open, h: +b.high, l: +b.low, c: +b.close })).filter(b => isFinite(b.t) && b.c > 0).sort((a, b) => a.t - b.t); };
async function bars5(sym) {
  const m = new Map();
  if (["XAUUSD", "US500", "USTEC", "US30"].includes(sym)) {
    const j = await getJ(`${WORKER}/hist5?sym=${sym}&from=${Math.round((Date.now() - 4 * 864e5) / 60000)}`);
    for (const x of (j && j.rows) || []) m.set(x[0] * 60000, { t: x[0] * 60000, o: x[1] / 100, h: x[2] / 100, l: x[3] / 100, c: x[4] / 100 });
  }
  for (const b of await bq(sym, "5m", 1000)) m.set(b.t, b);
  return [...m.values()].sort((a, b) => a.t - b.t);
}

// ---- why the system entered ----
const CHK = [[/above EMA50/, "السعر فوق متوسط 50"], [/below EMA50/, "السعر تحت متوسط 50"], [/sloping up/, "متوسط 50 صاعد"], [/sloping down/, "متوسط 50 نازل"],
  [/RSI in bullish/, "RSI بمنطقة زخم شرائي"], [/RSI in bearish/, "RSI بمنطقة زخم بيعي"], [/^BOS/, "كسر هيكل (BOS) باتجاه الصفقة"], [/^CHoCH/, "تغيّر هيكل (CHoCH) باتجاه الصفقة"],
  [/Liquidity sweep in/, "سحب سيولة باتجاه الصفقة"], [/inside FVG/, "السعر داخل فجوة FVG"], [/Order Block with strong/, "السعر داخل Order Block بزخم قوي"],
  [/Discount zone \(fav/, "السعر بمنطقة الخصم (Discount)"], [/Premium zone \(fav/, "السعر بمنطقة البريميوم (Premium)"], [/Congestion breakout/, "كسر تجميع بشمعة قوية"]];
const ar = l => { for (const [re, t] of CHK) if (re.test(l)) return t; return l; };
function schoolWhy(o, B) {
  const upTo = B.filter(b => b.t <= o.t); if (upTo.length < 60) return { lines: ["ما توفرت شموع كافية لإعادة التحليل"] };
  const profile = o.sym === "XAUUSD" ? "sniper" : o.tf === "15m" ? "scalp" : "balanced";
  const r = A.analyze(upTo, profile, null, { roundK: A.roundFor(o.sym === "XAUUSD" ? "XAU" : o.sym === "BTCUSD" ? "BTC" : o.sym, o.tf) }), list = (o.d > 0 ? r.longChecks : r.shortChecks) || [];
  const ok = list.filter(x => x.ok).map(x => ar(x.label)), score = o.d > 0 ? r.longScore : r.shortScore;
  const lines = [`${o.tf ? "فريم " + (({ "15m": "15 دقيقة", "1h": "ساعة", "4h": "4 ساعات" })[o.tf] || o.tf) + " · " : ""}الإشارة تطلع إذا تجمعت 6 نقاط تأكيد أو أكثر، ولازم يكون أكو كسر هيكل`,
    `النقاط اللي تحققت (${score}): ` + (ok.join(" · ") || "—")];
  const miss = list.filter(x => !x.ok).map(x => ar(x.label)).filter(x => !/^No |not inside|unclear|unfavourable|False break/.test(x));
  if (r.trend) lines.push("هيكل السوق: " + (r.trend === "bull" ? "قمم وقيعان صاعدة" : "قمم وقيعان نازلة"));
  lines.push("الوقف: " + (r.ob && r.ob.dir === (o.d > 0 ? "bull" : "bear") ? "خلف شمعة الـ Order Block" : "خلف آخر قمة/قاع") + " · الأهداف: مضاعفات المخاطرة");
  return { lines, marks: [] };
}
function m9Why(o, B5) {
  const S = E.signals(B5, null, M9P).filter(s => s.kind === o.kind && s.d === o.d && Math.abs(s.t - o.t) <= 6e5);
  const s = S.sort((a, b) => Math.abs(a.en - o.en) - Math.abs(b.en - o.en))[0];
  const side = o.d > 0 ? "قاع" : "قمة";
  if (o.kind === "M5") return { lines: [
    `M5: السعر سوّى ${side} جديدة (أعلى/أدنى نقطة بآخر ساعتين)، وبعدها رجع وسكّرت شمعة 5 دقايق ${o.d > 0 ? "فوق" : "تحت"} مستوى داخلي قريب`,
    `الصفقة لازم تكون ويّا اتجاه اليوم (السعر ${o.d > 0 ? "فوق" : "تحت"} افتتاح اليوم)، والدخول بإغلاق الشمعة`,
    `الوقف ${o.d > 0 ? "تحت" : "فوق"} ${side === "قاع" ? "القاع" : "القمة"} بـ 0.3$ · الهدف 10 أضعاف المخاطرة، والوقف يتحرك للدخول بعد +1R`], marks: [] };
  return { lines: [
    `Bank Reload: السعر سوّى ${side} قريبة من مستوى مهم على فريم الساعة (ضمن 6$)، وبعدها كسر بإغلاق مستوى داخلي بعكسها لأول مرة`,
    `الدخول أمر معلّق عند رجوع 50% بين المستوى المكسور والـ${side} (Limit) · يُلغى إذا ما رجع السعر خلال ساعتين`,
    `الوقف ${o.d > 0 ? "تحت" : "فوق"} الـ${side} بـ 0.3$ · الهدف أقرب ${o.d > 0 ? "قمة" : "قاع"} سابقة بين 2.5R و 10R` + (s ? "" : "")], marks: [] };
}
function baqerWhy(o) {
  if (o.sym === "XAUUSD") return { lines: [
    "مؤشر باقر (الذهب): يرسم صندوق جلسة آسيا من 02:00 لـ 08:00 بتوقيت فنلندا، ويطلع إشارة إذا شمعة سكّرت برا الصندوق بوضوح قبل 14:00",
    `لازم متوسط 50 يكون ${o.d > 0 ? "فوق" : "تحت"} متوسط 200 (اتجاه ويّا الصفقة)`,
    "الدخول أمر معلّق قريب من حافة الصندوق · الوقف نص الصندوق · الهدف ضعف المخاطرة"], marks: [] };
  return { lines: [
    `مؤشر باقر (${NAME[o.sym]}): صندوق أول جلسة أمريكا، وإشارة إذا شمعة سكّرت برا الصندوق بنفس جهة إغلاق أمس`,
    "الدخول بالكسر أو بأمر معلّق على حافة الصندوق · الوقف الجهة الثانية أو نص الصندوق · وتسكّر الصفقة آخر الجلسة"], marks: [] };
}

// ---- result, when the server has none ----
function replay(o, B) {
  let i = B.findIndex(b => b.t >= o.t); if (i < 0) return {};
  let f = o.k === "lmt" ? -1 : i;
  if (f < 0) for (let j = i; j < B.length && j < i + 60; j++) if (o.d > 0 ? B[j].l <= o.en : B[j].h >= o.en) { f = j; break; }
  if (f < 0) return { res: "cancel" };
  for (let j = f; j < B.length; j++) { const b = B[j], s = o.d > 0 ? b.l <= o.sl : b.h >= o.sl, t = o.d > 0 ? b.h >= o.tp : b.l <= o.tp;
    if (s) return { res: "loss", ex: o.sl, et: b.t, ft: B[f].t }; if (t) return { res: "win", ex: o.tp, et: b.t, ft: B[f].t }; }
  return { res: "open", ft: B[f].t };
}

// What the backtests say about the usual fix for each cause (data/fix-tests.json). No untested advice here.
const FIX = { bigtrend: "جربنا نمنع الصفقات عكس الاتجاه الكبير: قلل الربح", trend: "نراقبه، بعده ما انجرب",
  gaveback: "جربنا نقفل الربح أبكر: يضيع أرباح أكثر مما يحمي", wick: "جربنا وقف أبعد: ما نجح على كل البيانات",
  hunt: "الفكرة جانت صحيحة بس الوقف انصاد. جربنا وقف أبعد: ما نجح", news: "وقت أخبار، وما عدنا أخبار قديمة كافية حتى نختبر المنع",
  range: "جربنا نوقف بعد ما يخلص مدى اليوم: ما نجح على كل البيانات", spike: "نراقبه، بعده ما انجرب", instant: "نراقبه، بعده ما انجرب",
  wall: "جربنا نترك الصفقة إذا قمة/قاع أمس قريبة بالطريق: قلل الربح", hivol: "نراقبه، بعده ما انجرب" };

// ---- picture ----
function chartSvg(o, B, r, W, H) {
  const t0 = r.ft || o.t, t1 = r.et || B[B.length - 1].t, step = B.length > 1 ? B[1].t - B[0].t : 3e5;
  let i0 = B.findIndex(b => b.t >= o.t), i1 = B.findIndex(b => b.t >= t1); if (i0 < 0) i0 = B.length - 1; if (i1 < 0) i1 = B.length - 1;
  const a = Math.max(0, i0 - 45), z = Math.min(B.length - 1, Math.max(i1 + 12, i0 + 30)), S = B.slice(a, z + 1);
  const ys = S.flatMap(b => [b.h, b.l]).concat([o.en, o.sl0 ?? o.sl, o.tp]); let lo = Math.min(...ys), hi = Math.max(...ys); const pad = (hi - lo) * 0.06; lo -= pad; hi += pad;
  const L = 10, Rr = 150, cw = (W - L - Rr) / S.length, y = v => H - 20 - (v - lo) / (hi - lo) * (H - 40), x = k => L + (k + 0.5) * cw;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" style="background:#0e0e12;border-radius:18px;direction:ltr">`;
  for (let g = 0; g < 5; g++) { const v = lo + (hi - lo) * g / 4; s += `<line x1="${L}" x2="${W - Rr}" y1="${y(v)}" y2="${y(v)}" stroke="#1f1f26"/><text x="${L + 6}" y="${y(v) - 6}" fill="#555" font-size="16" font-family="L,sans-serif">${fx(o.sym, v)}</text>`; }
  S.forEach((b, k) => { const c = b.c >= b.o ? "#26a69a" : "#ef5350", top = y(Math.max(b.o, b.c)), bh = Math.max(1.5, Math.abs(y(b.o) - y(b.c)));
    s += `<line x1="${x(k)}" x2="${x(k)}" y1="${y(b.h)}" y2="${y(b.l)}" stroke="${c}" stroke-width="1.6"/><rect x="${x(k) - cw * 0.35}" y="${top}" width="${cw * 0.7}" height="${bh}" fill="${c}"/>`; });
  const ie = Math.max(0, B.findIndex(b => b.t >= t0) - a), xe = x(Math.min(ie, S.length - 1));
  const lines = [[o.en, "#d9d9d9", "دخول " + fx(o.sym, o.en)], [o.sl0 ?? o.sl, "#ff5a5a", "وقف " + fx(o.sym, o.sl0 ?? o.sl)], [o.tp, "#3ddc84", "هدف " + fx(o.sym, o.tp)]];
  for (const [v, c, t] of lines) s += `<line x1="${xe}" x2="${W - Rr}" y1="${y(v)}" y2="${y(v)}" stroke="${c}" stroke-width="2.5" stroke-dasharray="${c === "#d9d9d9" ? "0" : "10 6"}"/><text x="${W - Rr + 8}" y="${y(v) - 6}" fill="${c}" font-size="19" font-weight="900" font-family="C,L,sans-serif">${t}</text>`;
  s += `<circle cx="${xe}" cy="${y(o.en)}" r="9" fill="#f6c945" stroke="#000" stroke-width="2"/>`;
  if (r.ex != null && r.et) { const ix = B.findIndex(b => b.t >= r.et) - a; if (ix >= 0) s += `<circle cx="${x(ix)}" cy="${y(r.ex)}" r="9" fill="${r.res === "win" ? "#3ddc84" : "#ff5a5a"}" stroke="#000" stroke-width="2"/>`; }
  return s + "</svg>";
}
const esc = t => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;");
function cardHtml(o, r, why, J, chart, k, n) {
  const pts = o.pts != null ? ptsOf(o.sym, o.pts) : r.ex != null ? ptsOf(o.sym, (r.ex - o.en) * o.d) : null, live = r.res === "open" && r.now != null ? ptsOf(o.sym, (r.now - o.en) * o.d) : null;
  const RES = { win: ["✅ ربحت", "#3ddc84"], loss: ["❌ خسرت", "#ff5a5a"], be: ["➖ على الدخول", "#aaa"], cancel: ["⏹ ما انفتحت (أُلغي الأمر)", "#aaa"], open: ["⏳ مفتوحة", "#f6c945"], expired: ["⌛ انتهت مدتها", "#aaa"] }[r.res] || ["؟", "#aaa"];
  const res = RES[0] + (pts != null ? ` · ${pts > 0 ? "+" : ""}${pts} ${UNIT(o.sym)}` : live != null ? ` · الآن ${live > 0 ? "+" : ""}${live} ${UNIT(o.sym)}` : "");
  let lossPart = "";
  if (r.res === "loss" && J) {
    lossPart = `<div class="box bad"><div class="h">ليش خسرت</div>${J.why.map(w => `<div class="li">• ${esc(w)}</div>`).join("")}
      <div class="sm">أقصى ربح قبل الخسارة ${J.mfeR}R · بعد الوقف ${J.afterTp ? "وصل الهدف" : "ما وصل الهدف"} · المدى اليومي المستهلك ${Math.round(J.dayRangeUsed * 100)}%</div></div>
      <div class="box good"><div class="h">شنو اختبرنا</div>${[...new Set(J.tags.map(t => FIX[t]).filter(Boolean))].slice(0, 3).map(w => `<div class="li">• ${esc(w)}</div>`).join("") || '<div class="li">• ما أكو سبب واضح غير حركة السوق العادية</div>'}</div>`;
  }
  const side = o.d > 0 ? "🟢 شراء" : "🔴 بيع";
  return `<div class="card"><div class="top"><span class="n">${k}/${n}</span><span class="t">${side} ${NAME[o.sym] || o.sym}</span><span class="s">${SRC[o.src]}${o.kind ? " · " + o.kind : ""}${o.tf ? " · " + o.tf : ""}</span></div>
  <div class="res" style="color:${RES[1]}">${res}</div>
  <div class="meta">الإشارة ${hhmm(o.t)}${r.ft && r.ft !== o.t ? " · انفتحت " + hhmm(r.ft) : ""}${r.et ? " · سكّرت " + hhmm(r.et) + (r.eod ? " (نهاية الجلسة)" : "") : ""} · ${o.k === "lmt" ? "أمر معلّق" : "دخول مباشر"}</div>
  ${chart}
  <div class="grid"><div>الدخول<b>${fx(o.sym, o.en)}</b></div><div>الوقف<b class="x">${fx(o.sym, o.sl0 ?? o.sl)}</b></div><div>الهدف<b class="g">${fx(o.sym, o.tp)}</b></div></div>
  <div class="box"><div class="h">ليش التطبيق دخل</div>${why.lines.map(w => `<div class="li">• ${esc(w)}</div>`).join("")}</div>${lossPart}</div>`;
}
const CSS = F => `@font-face{font-family:C;src:url(file://${F}/cairo-arabic-700-normal.woff2)}@font-face{font-family:C;font-weight:900;src:url(file://${F}/cairo-arabic-900-normal.woff2)}
@font-face{font-family:L;src:url(file://${F}/cairo-latin-700-normal.woff2)}@font-face{font-family:L;font-weight:900;src:url(file://${F}/cairo-latin-900-normal.woff2)}
body{margin:0;background:#0b0b0d;color:#eee;font-family:C,L,sans-serif;font-weight:700;width:1080px}.card{padding:40px 44px}
.top{display:flex;align-items:baseline;gap:18px}.n{color:#777;font-size:26px}.t{font-size:48px;font-weight:900}.s{color:#c9962a;font-size:28px;margin-inline-start:auto}
.res{font-size:42px;font-weight:900;margin:4px 0}.meta{color:#999;font-size:24px;margin-bottom:16px}
.grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;margin:18px 0}.grid div{background:#141418;border-radius:16px;padding:12px 18px;font-size:24px;color:#aaa}
.grid b{display:block;font-size:34px;color:#eee;direction:ltr;text-align:right}.g{color:#3ddc84!important}.x{color:#ff5a5a!important}
.box{background:#141418;border:1px solid #2a2a30;border-radius:20px;padding:18px 24px;margin-top:16px}.bad{border-color:#5a2525}.good{border-color:#1f5a38}
.h{font-size:30px;font-weight:900;margin-bottom:6px;color:#f6c945}.bad .h{color:#ff7a7a}.good .h{color:#3ddc84}.li{font-size:25px;line-height:1.65}.sm{color:#888;font-size:22px;margin-top:8px}`;

// ---- main ----
const feed = await getJ(WORKER + "/signals");
if (!feed) { console.log("تعذّر الوصول لسيرفر التنبيهات"); process.exit(1); }
const J = fs.existsSync("data/loss-journal.json") ? JSON.parse(fs.readFileSync("data/loss-journal.json", "utf8")) : [];
const JB = Object.fromEntries(J.map(x => [x.id, x]));
const C5 = {}, CT = {};
// The public feed hides the last hour, so a day runs from 22:40 to 22:40: a trade that ends late shows up the next day.
// Orders recorded long after their candle were never sent to anyone: left out.
const SHIFT = 80 * 60e3;
const trades = (feed.orders || []).filter(o => !(o.at - o.t > 10 * 60e3) && dayOf((o.et || (o.st === "done" ? o.u : o.t) || o.t) + SHIFT) === DAY).sort((a, b) => a.t - b.t);
fs.mkdirSync(OUT, { recursive: true });
const { chromium } = require("playwright");
const F = path.resolve("..", "my-video/public/fonts");
const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 1080, height: 900 }, deviceScaleFactor: 2 });
const rows = []; let k = 0;
for (const o of trades) {
  if (!C5[o.sym]) C5[o.sym] = await bars5(o.sym);
  const B5 = C5[o.sym]; let B = B5;
  if (o.src === "s" && o.tf && o.tf !== "5m") { const key = o.sym + o.tf; if (!CT[key]) CT[key] = await bq(o.sym, o.tf, o.tf === "15m" ? 500 : 600); B = CT[key]; }
  let r = { res: o.res || null, ex: o.ex, et: o.et, ft: o.ft };
  const RB = B5.length && B5[0].t <= o.t ? B5 : B;
  if (!r.res || (r.res && r.ex == null)) { const p = replay(o, RB); r = Object.assign({}, p, r.res && !(r.res === "expired" && p.res === "win") ? { res: r.res } : {}); if (o.hit >= 2) { r.res = "win"; r.ex = o.tp; } if (r.ex == null && o.ex != null) r.ex = o.ex; }
  if (o.st !== "done" && !o.res) r = Object.assign(replay(o, RB), {});
  if (o.src === "s" && o.et) r.et = o.et;              // the server saw the final target; the replay above stops at the first one
  // An index trade the server closed by its time limit: the rule is out 5 minutes before New York closes (15:55, or 12:55 on a half day).
  if (o.src === "h" && o.sym !== "XAUUSD" && o.res === "closed") { const D = B5.filter(b => b.t >= o.t && nyDay(b.t) === nyDay(o.t)), last = D[D.length - 1];
    const x = last && D.find(b => nyMin(b.t) >= (nyMin(last.t) >= 955 ? 955 : 775)); if (x && r.et == null) { r.ex = x.o; r.et = x.t; r.res = (x.o - o.en) * o.d > 0 ? "win" : "loss"; r.eod = true; } }
  if (o.k !== "lmt") r.ft = o.t;
  if (J.length && JB[o.id]) { r.ft = JB[o.id].fill || r.ft; r.et = r.et || JB[o.id].exit; }
  if (r.res === "open") r.now = B5[B5.length - 1].c;
  if (o.st === "pending") r.res = r.res === "open" ? "open" : "cancel";
  rows.push({ o, r });
}
k = 0; const files = [], shown = rows.filter(x => x.r.res !== "cancel");
for (const { o, r } of shown) {
  k++;
  const B = o.src === "s" && o.tf && o.tf !== "5m" ? CT[o.sym + o.tf] : C5[o.sym];
  const why = o.src === "s" ? schoolWhy(o, B) : o.src === "m" ? m9Why(o, C5[o.sym]) : baqerWhy(o);
  const html = `<!doctype html><html dir="rtl"><head><meta charset="utf-8"><style>${CSS(F)}</style></head><body>${cardHtml(o, r, why, JB[o.id], chartSvg(o, B, r, 992, 460), k, shown.length)}</body></html>`;
  await page.setContent(html); await page.waitForTimeout(250);
  const f = path.join(OUT, String(k).padStart(2, "0") + "-" + o.sym + ".png"); await page.screenshot({ path: f, fullPage: true }); files.push(f);
}
await browser.close();
const sum = rows.map(({ o, r }) => ({ time: hhmm(o.t), src: SRC[o.src] + (o.kind ? " " + o.kind : ""), sym: o.sym, side: o.d > 0 ? "BUY" : "SELL", res: r.res, pts: o.pts != null ? ptsOf(o.sym, o.pts) : r.ex != null ? ptsOf(o.sym, (r.ex - o.en) * o.d) : null }));
fs.writeFileSync(path.join(OUT, "summary.json"), JSON.stringify(sum, null, 1));
console.log(JSON.stringify({ day: DAY, out: OUT, files, sum }, null, 1));

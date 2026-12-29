// Loss journal (owner only, not part of the app): every losing app trade (schools, Baqer indicator, M9) is saved
// with the market context around it, and a reason is worked out from the candles and the news.
//   node scripts/loss-journal.mjs [--day YYYY-MM-DD]     (day in Helsinki time, default today)
// Reads the alert worker's order list (/signals keeps finished trades 48 h), candles from biquote / the worker's
// 3-day store and the economic calendar. Appends new losses to data/loss-journal.json and writes
// data/loss-reports/<day>.md. Prints the report (Arabic).
import fs from "fs";
const WORKER = "https://alert.llemurmf.workers.dev";
const JOURNAL = "data/loss-journal.json", REPDIR = "data/loss-reports";
const TZ = "Europe/Helsinki";
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const dayOf = t => new Date(t).toLocaleDateString("en-CA", { timeZone: TZ });
const hhmm = t => new Date(t).toLocaleTimeString("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });
const DAY = arg("--day") || dayOf(Date.now());
const NAME = { XAUUSD: "الذهب", EURUSD: "EUR/USD", GBPUSD: "GBP/USD", BTCUSD: "BTC", US30: "US30", US500: "US500", USTEC: "US100" };
const SRC = { s: "المدارس", h: "مؤشر باقر", m: "M9" };
const PIP = { XAUUSD: 0.1, EURUSD: 0.0001, GBPUSD: 0.0001, BTCUSD: 1, US30: 1, US500: 0.1, USTEC: 0.1 };
const DIG = { XAUUSD: 2, EURUSD: 5, GBPUSD: 5, BTCUSD: 1, US30: 1, US500: 1, USTEC: 1 };
const fx = (sym, v) => (+v).toFixed(DIG[sym] ?? 2);
const CUR = { XAUUSD: ["USD"], US30: ["USD"], US500: ["USD"], USTEC: ["USD"], BTCUSD: ["USD"], EURUSD: ["USD", "EUR"], GBPUSD: ["USD", "GBP"] };

const getJ = async u => { for (let k = 0; k < 3; k++) { try { const r = await fetch(u, { cache: "no-store" }); if (r.ok) return await r.json(); } catch (e) {} await new Promise(r => setTimeout(r, 1500)); } return null; };
const bq = async (sym, iv, n) => { const j = await getJ(`https://biquote.io/api/${sym}/ohlc?interval=${iv}&limit=${n}`);
  return ((j && j.bars) || []).filter(b => !b.isOpen).map(b => ({ t: Date.parse(b.openTime), o: +b.open, h: +b.high, l: +b.low, c: +b.close })).filter(b => isFinite(b.t) && b.c > 0).sort((a, b) => a.t - b.t); };
async function bars5(sym) {
  const m = new Map();
  if (["XAUUSD", "US500", "USTEC", "US30"].includes(sym)) {
    const j = await getJ(`${WORKER}/hist5?sym=${sym}&from=${Math.round((Date.now() - 3 * 864e5) / 60000)}`);
    for (const x of (j && j.rows) || []) m.set(x[0] * 60000, { t: x[0] * 60000, o: x[1] / 100, h: x[2] / 100, l: x[3] / 100, c: x[4] / 100 });
  }
  if (sym === "BTCUSD")   // biquote keeps only about a day of 5m candles: Binance fills the days before
    for (const x of await getJ("https://data-api.binance.vision/api/v3/klines?symbol=BTCUSDT&interval=5m&limit=1000") || []) if (x[6] < Date.now()) m.set(x[0], { t: x[0], o: +x[1], h: +x[2], l: +x[3], c: +x[4] });
  for (const b of await bq(sym, "5m", 1000)) m.set(b.t, b);
  return [...m.values()].sort((a, b) => a.t - b.t);
}
const ema = (v, n) => { const k = 2 / (n + 1); let e = v[0]; return v.map(x => (e = x * k + e * (1 - k))); };
function atr(B, n) { const out = []; let a = 0; B.forEach((b, i) => { const tr = i ? Math.max(b.h - b.l, Math.abs(b.h - B[i - 1].c), Math.abs(b.l - B[i - 1].c)) : b.h - b.l; a = i < n ? (a * i + tr) / (i + 1) : (a * (n - 1) + tr) / n; out.push(a); }); return out; }
const session = t => { const h = new Date(t).getUTCHours(); return h < 7 ? "آسيا" : h < 12 ? "لندن" : h < 16 ? "تداخل لندن ونيويورك" : h < 21 ? "نيويورك" : "آخر الليل"; };

// Works out where the trade entered and left, then the context that explains the loss.
function analyze(o, B5, H1, cal) {
  const d = o.d, en = o.en, sl0 = o.sl0 != null ? o.sl0 : o.sl, R = Math.abs(en - sl0) || 1e-9, pip = PIP[o.sym] || 0.1;
  let i = B5.findIndex(b => b.t >= o.t);
  if (i < 0 || B5[i].t - o.t > 60 * 60e3 && i === 0) return null;   // no candles from that time: better no entry than a wrong one
  let fi = i;                                                   // fill: market at signal; limit when price touches the entry
  if (o.k === "lmt") { fi = -1; for (let j = i; j < B5.length && j < i + 60; j++) if (d > 0 ? B5[j].l <= en : B5[j].h >= en) { fi = j; break; } if (fi < 0) return null; }
  const stopPx = o.ex != null ? o.ex : o.sl;
  let xi = -1, mfe = 0, mae = 0;
  for (let j = fi; j < B5.length; j++) { const b = B5[j];
    mfe = Math.max(mfe, ((d > 0 ? b.h : b.l) - en) * d); mae = Math.max(mae, (en - (d > 0 ? b.l : b.h)) * d);
    if (o.et ? b.t >= o.et - 5 * 60e3 : (d > 0 ? b.l <= stopPx : b.h >= stopPx)) { xi = j; break; } }
  if (xi < 0) xi = B5.length - 1;
  const ft = B5[fi].t, xt = B5[xi].t, xb = B5[xi], dur = Math.round((xt - ft) / 60000);
  // after the stop: did price go on to the target (stop too tight / hunted)?
  let afterTp = false, afterMax = 0;
  for (let j = xi + 1; j < B5.length && B5[j].t - xt < 8 * 3600e3; j++) { const b = B5[j]; afterMax = Math.max(afterMax, ((d > 0 ? b.h : b.l) - en) * d); if (d > 0 ? b.h >= o.tp : b.l <= o.tp) { afterTp = true; break; } }
  const a5 = atr(B5, 14), wick = d > 0 ? xb.c > stopPx : xb.c < stopPx, spike = (xb.h - xb.l) > 2.5 * (a5[xi - 1] || a5[xi]);
  // 1h context at entry
  const hi = H1.findIndex(b => b.t + 3600e3 > ft), k = hi < 0 ? H1.length - 1 : Math.max(0, hi - 1), C = H1.map(b => b.c);
  const e50 = ema(C, 50), e200 = ema(C, 200), a1 = atr(H1, 14);
  const slope = k >= 5 ? (e50[k] - e50[k - 5]) : 0, px = B5[fi].c;
  const trend = slope * d > 0 && (px - e50[k]) * d > 0 ? "with" : slope * d < 0 && (px - e50[k]) * d < 0 ? "against" : "mixed";
  const big = (px - e200[k]) * d > 0 ? "with" : "against";
  const atrs = a1.slice(Math.max(0, k - 240), k).sort((x, y) => x - y), atrMed = atrs[Math.floor(atrs.length / 2)] || a1[k], volR = a1[k] / (atrMed || 1);
  // daily: range already used at entry, previous day high/low
  const dayStart = Math.floor(ft / 864e5) * 864e5, today = H1.filter(b => b.t >= dayStart && b.t < ft), prev = H1.filter(b => b.t >= dayStart - 864e5 && b.t < dayStart);
  const ranges = []; for (let s = dayStart - 10 * 864e5; s < dayStart; s += 864e5) { const x = H1.filter(b => b.t >= s && b.t < s + 864e5); if (x.length > 5) ranges.push(Math.max(...x.map(b => b.h)) - Math.min(...x.map(b => b.l))); }
  const adr = ranges.length ? ranges.reduce((a, b) => a + b, 0) / ranges.length : 0;
  const used = today.length && adr ? (Math.max(...today.map(b => b.h), xb.h) - Math.min(...today.map(b => b.l))) / adr : 0;
  const pdh = prev.length ? Math.max(...prev.map(b => b.h)) : null, pdl = prev.length ? Math.min(...prev.map(b => b.l)) : null;
  const wall = d > 0 ? (pdh != null && pdh > en && pdh - en < Math.abs(o.tp - en) * 0.5 ? pdh : null) : (pdl != null && pdl < en && en - pdl < Math.abs(o.tp - en) * 0.5 ? pdl : null);
  // news (medium/high impact on the traded currencies) from 30 min before entry to the stop
  const newsEv = cal.filter(e => (e.imp || 0) >= 2 && (CUR[o.sym] || ["USD"]).includes(e.cur) && e.t >= ft - 30 * 60e3 && e.t <= xt + 5 * 60e3).sort((a, b) => (b.imp || 0) - (a.imp || 0)), news = newsEv.map(e => hhmm(e.t) + " " + e.cur + " " + e.title);

  const tags = [];
  if (news.length) tags.push(["news", (newsEv[0].imp >= 3 ? "خبر قوي" : "خبر متوسط") + " وقت الصفقة: " + news.slice(0, 2).join(" · ")]);
  if (afterTp) tags.push(["hunt", "بعد ضرب الوقف كمّل السعر ووصل الهدف: الوقف كان قريب من مستوى يُصاد"]);
  else if (wick) tags.push(["wick", "الوقف انضرب بذيل شمعة والشمعة سكّرت راجعة: سيولة فوق/تحت المستوى"]);
  if (trend === "against") tags.push(["trend", "الصفقة عكس اتجاه شارت الساعة (متوسط 50 نازل/صاعد ضدها)"]);
  if (big === "against" && trend !== "against") tags.push(["bigtrend", "عكس الاتجاه الكبير (متوسط 200 ساعة)"]);
  if (used >= 0.9) tags.push(["range", "الحركة اليومية كانت مستهلكة (" + Math.round(used * 100) + "% من المدى اليومي المعتاد) قبل/وقت الدخول"]);
  if (wall != null) tags.push(["wall", (d > 0 ? "قمة أمس " : "قاع أمس ") + wall.toFixed(2) + " كانت بين الدخول والهدف"]);
  if (mfe >= R) tags.push(["gaveback", "الصفقة صارت رابحة " + (mfe / R).toFixed(1) + "R ثم رجعت للوقف"]);
  if (dur <= 15 && mfe < 0.3 * R) tags.push(["instant", "الوقف انضرب خلال " + dur + " دقيقة بدون أي ربح: دخول ضد زخم قوي"]);
  if (spike) tags.push(["spike", "شمعة عنيفة (أكبر من 2.5 مرة الحركة المعتادة) ضربت الوقف"]);
  if (volR >= 1.6) tags.push(["hivol", "تذبذب عالي: حركة الساعة " + volR.toFixed(1) + " مرة المعتاد"]);
  if (volR <= 0.6) tags.push(["lowvol", "سوق هادئ جداً (" + volR.toFixed(1) + " من المعتاد): ما في زخم يوصل الهدف"]);
  if (!tags.length) tags.push(["normal", "ما في سبب واضح: خسارة طبيعية ضمن احتمالات النظام"]);
  return { fill: ft, exit: xt, durMin: dur, R: +(R / pip).toFixed(0), lossPips: Math.round(Math.abs(en - stopPx) / pip) * (((stopPx - en) * d) > 0 ? 1 : -1),
    mfeR: +(mfe / R).toFixed(2), maeR: +(mae / R).toFixed(2), afterTp, afterMaxR: +(afterMax / R).toFixed(2), session: session(ft),
    trendH1: trend, trendBig: big, volRatio: +volR.toFixed(2), dayRangeUsed: +used.toFixed(2), news, tags: tags.map(t => t[0]), why: tags.map(t => t[1]) };
}

// a finished order with no recorded result: replay it on the candles (stop or target first)
function replay(o, B5) {
  let i = B5.findIndex(b => b.t >= o.t); if (i < 0) return null;
  let f = o.k === "lmt" ? -1 : i;
  if (f < 0) for (let j = i; j < B5.length && j < i + 60; j++) if (o.d > 0 ? B5[j].l <= o.en : B5[j].h >= o.en) { f = j; break; }
  if (f < 0) return "cancel";
  for (let j = f; j < B5.length; j++) { const b = B5[j], s = o.d > 0 ? b.l <= o.sl : b.h >= o.sl, t = o.d > 0 ? b.h >= o.tp : b.l <= o.tp; if (s) return "loss"; if (t) return "win"; }
  return null;
}

const feed = await getJ(WORKER + "/signals");
if (!feed) { console.log("تعذّر الوصول لسيرفر التنبيهات"); process.exit(1); }
const news = await getJ(WORKER + "/news"), cal = (news && news.calendar) || [];
const J = fs.existsSync(JOURNAL) ? JSON.parse(fs.readFileSync(JOURNAL, "utf8")) : [];
const have = new Set(J.map(x => x.id)), C5 = {}, CH = {};
const done = (feed.orders || []).filter(o => o.st === "done" && !(o.at - o.t > 10 * 60e3));   // Orders recorded long after their candle were never sent
let wins = 0, losses = 0, be = 0;
for (const o of done) {
  if (!C5[o.sym]) { C5[o.sym] = await bars5(o.sym); CH[o.sym] = await bq(o.sym, "1h", 600); }
  let res = o.res; if (!res && o.src !== "s") res = replay(o, C5[o.sym]);
  // a school trade closed without a result: target reached, else what the candles did until it was closed
  if (!res && o.src === "s") res = o.hit >= 2 ? "win" : replay(o, C5[o.sym].filter(b => b.t <= (o.u || Date.now())));
  if (res === "win") wins++; else if (res === "be") be++;
  if (res !== "loss") continue;
  losses++;
  if (have.has(o.id)) continue;
  const A = analyze(o, C5[o.sym], CH[o.sym], cal); if (!A) continue;
  J.push(Object.assign({ id: o.id, day: dayOf(A.exit + 80 * 60e3), src: o.src, kind: o.kind || null, sym: o.sym, side: o.d > 0 ? "BUY" : "SELL", type: o.k, entry: o.en, stop: o.sl0 != null ? o.sl0 : o.sl, target: o.tp, signal: o.t }, A));
  have.add(o.id);
}
J.sort((a, b) => a.exit - b.exit);
fs.mkdirSync(REPDIR, { recursive: true });
fs.writeFileSync(JOURNAL, JSON.stringify(J, null, 1));

// report: the day's losses, then the patterns over the whole journal
const T = J.filter(x => x.day === DAY), L = [];
L.push(`# سجل الخسائر · ${DAY}`, "");
L.push(T.length ? `خسائر اليوم: ${T.length} · مجموع ${T.reduce((s, x) => s + x.lossPips, 0)} بيب` : "لا توجد صفقة خاسرة اليوم ✅");
L.push(`آخر 48 ساعة في السيرفر: ربح ${wins} · خسارة ${losses}${be ? " · على الدخول " + be : ""}`, "");
for (const x of T) {
  L.push(`## ${SRC[x.src] || x.src}${x.kind ? " (" + x.kind + ")" : ""} · ${x.side === "BUY" ? "شراء" : "بيع"} ${NAME[x.sym] || x.sym}`);
  L.push(`- الدخول ${fx(x.sym, x.entry)} (${hhmm(x.fill)}) · الوقف ${fx(x.sym, x.stop)} · الهدف ${fx(x.sym, x.target)}`);
  L.push(`- الخروج ${hhmm(x.exit)} بعد ${x.durMin} دقيقة · ${x.lossPips} بيب · الجلسة: ${x.session}`);
  L.push(`- أقصى ربح قبل الخسارة: ${x.mfeR}R · بعد الوقف وصل الهدف: ${x.afterTp ? "نعم" : "لا"} (أقصى ${x.afterMaxR}R)`);
  L.push(`- اتجاه الساعة: ${({ with: "مع الصفقة", against: "ضد الصفقة", mixed: "غير واضح" })[x.trendH1]} · الكبير: ${x.trendBig === "with" ? "مع" : "ضد"} · التذبذب ${x.volRatio}× · المدى اليومي المستهلك ${Math.round(x.dayRangeUsed * 100)}%`);
  L.push("- **ليش خسرت:**"); for (const w of x.why) L.push("  - " + w);
  L.push("");
}
if (J.length >= 3) {
  const cnt = {}; for (const x of J) for (const t of x.tags) cnt[t] = (cnt[t] || 0) + 1;
  const LBL = { news: "وقت الأخبار", hunt: "صيد وقف (وصل الهدف بعدها)", wick: "ذيل شمعة", trend: "عكس اتجاه الساعة", bigtrend: "عكس الاتجاه الكبير", range: "مدى يومي مستهلك", wall: "قمة/قاع أمس بالطريق", gaveback: "كانت رابحة ورجعت", instant: "وقف فوري", spike: "شمعة عنيفة", hivol: "تذبذب عالي", lowvol: "سوق هادئ", normal: "بدون سبب واضح" };
  L.push(`## الأنماط المتكررة (كل السجل: ${J.length} خسارة)`);
  for (const [t, n] of Object.entries(cnt).sort((a, b) => b[1] - a[1])) L.push(`- ${LBL[t] || t}: ${n} (${Math.round(n / J.length * 100)}%)`);
  const bySrc = {}; for (const x of J) bySrc[x.src] = (bySrc[x.src] || 0) + 1;
  const bySes = {}; for (const x of J) bySes[x.session] = (bySes[x.session] || 0) + 1;
  L.push("- حسب النظام: " + Object.entries(bySrc).map(([k, v]) => (SRC[k] || k) + " " + v).join(" · "));
  L.push("- حسب الجلسة: " + Object.entries(bySes).map(([k, v]) => k + " " + v).join(" · "));
}
const rep = L.join("\n") + "\n";
fs.writeFileSync(`${REPDIR}/${DAY}.md`, rep);
console.log(rep);

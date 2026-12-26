// M9 self-tuning (runs in GitHub Actions, see .github/workflows/m9-tune.yml).
//   node scripts/m9-tune.mjs collect   adds the latest gold 5m candles to the history file
//   node scripts/m9-tune.mjs tune      backtests small changes to pages-site/m9-params.json and keeps one only if it helps
// A change is kept only when it is better on the older data (train) AND on the last 90 days (test), the
// drawdown on the test part is not worse, the test part still has enough trades, and it is better in at
// least 3 of the 4 quarters of the year. One change at most per run. Otherwise nothing changes.
import fs from "fs";
import zlib from "zlib";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const E = require("../pages-site/m9-engine.js");

const SEED = new URL("../data/xau5m-seed.json.gz", import.meta.url);
const LIVE = process.env.M9_HISTORY || "m9-history.json";           // kept between runs by actions/cache
const PARAMS = new URL("../pages-site/m9-params.json", import.meta.url);
const LOG = new URL("../data/m9-tune-log.json", import.meta.url);
const COST = 0.35, TEST_DAYS = 90, YEAR_DAYS = 365;

function readJSON(p, d) { try { return JSON.parse(fs.readFileSync(p, "utf8")); } catch (e) { return d; } }
function loadBars() {
  const rows = JSON.parse(zlib.gunzipSync(fs.readFileSync(SEED)).toString()).concat(readJSON(LIVE, []));
  const m = new Map(); for (const r of rows) m.set(r[0], r);
  return [...m.values()].sort((a, b) => a[0] - b[0]).map(r => ({ t: r[0] * 60000, o: r[1] / 100, h: r[2] / 100, l: r[3] / 100, c: r[4] / 100 }));
}

// Candles come from the phone-alert worker (it keeps every closed gold 5m candle once an hour) and from biquote (last ~3 days).
const WORKER = process.env.M9_WORKER || "https://alert.llemurmf.workers.dev";
async function collect() {
  const live = readJSON(LIVE, []), m = new Map(live.map(x => [x[0], x]));
  try { const w = await fetch(WORKER + "/m9-history?from=0"); if (w.ok) { const rows = (await w.json()).rows || []; for (const x of rows) m.set(x[0], x); console.log("worker: " + rows.length + " candles"); } }
  catch (e) { console.log("worker history not available: " + e.message); }
  const r = await fetch("https://biquote.io/api/XAUUSD/ohlc?interval=5m&limit=1000", { cache: "no-store" });
  if (!r.ok) throw new Error("biquote " + r.status);
  const bars = ((await r.json()).bars || []).filter(b => !b.isOpen);
  for (const b of bars) { const t = Date.parse(b.openTime); if (!isFinite(t)) continue;
    m.set(t / 60000, [t / 60000, Math.round(b.open * 100), Math.round(b.high * 100), Math.round(b.low * 100), Math.round(b.close * 100)]); }
  const out = [...m.values()].sort((a, b) => a[0] - b[0]);
  fs.writeFileSync(LIVE, JSON.stringify(out));
  console.log("history: " + out.length + " live candles, last " + new Date(out[out.length - 1][0] * 60000).toISOString());
}

// one backtest: pips (0.1$) after cost, split into train / test by signal time
function score(B, P, cut) {
  const sig = E.signals(B, null, P).filter(s => s.exit != null);
  const part = arr => { let p = 0, peak = 0, dd = 0; for (const s of arr) { p += ((s.exit - s.en) * s.d - COST) * 10; peak = Math.max(peak, p); dd = Math.max(dd, peak - p); } return { pips: Math.round(p), dd: Math.round(dd), n: arr.length }; };
  const t0 = B[0].t, q = (B[B.length - 1].t - t0) / 4, Q = [0, 1, 2, 3].map(k => part(sig.filter(s => s.t >= t0 + k * q && s.t < t0 + (k + 1) * q + (k === 3 ? 1 : 0))).pips);
  return { train: part(sig.filter(s => s.t < cut)), test: part(sig.filter(s => s.t >= cut)), q: Q };
}

// small steps around the current value, inside safe limits
const STEPS = {
  m5: { lb: [2, 12, 48], md: [2, 4, 24], smax: [2, 8, 25], slPad: [0.1, 0, 1], beR: [0.25, 0.5, 3], trailFrom: [0.5, 1.5, 6], trailDist: [0.25, 0.5, 3], tpR: [2, 4, 20], hEnd: [1, 16, 22] },
  br: { lb: [2, 6, 24], m: [2, 4, 24], doji: [0.05, 0, 0.6], near: [1, 2, 15], slPad: [0.1, 0, 1], retrace: [0.1, 0.2, 0.8], fill: [6, 6, 48], tpMin: [0.5, 1, 5], tpMax: [2, 4, 20], maxOpen: [1, 1, 4], smax: [2, 8, 25] }
};
function candidates(P) {
  const out = [];
  for (const g of Object.keys(STEPS)) for (const k of Object.keys(STEPS[g])) {
    const [st, lo, hi] = STEPS[g][k], v = P[g][k];
    for (const nv of [v - st, v + st]) { const x = Math.round(nv * 100) / 100; if (x < lo || x > hi) continue;
      const Q = JSON.parse(JSON.stringify(P)); Q[g][k] = x; out.push({ g, k, from: v, to: x, P: Q }); }
  }
  return out;
}

function tune() {
  const all = loadBars(), last = all[all.length - 1].t;
  const B = all.filter(b => b.t > last - YEAR_DAYS * 864e5), cut = last - TEST_DAYS * 864e5;
  const cur = readJSON(PARAMS, {}), P = E.merge(cur);
  const base = score(B, P, cut);
  console.log("data " + new Date(B[0].t).toISOString().slice(0, 10) + " → " + new Date(last).toISOString().slice(0, 10) + " · current: train " + base.train.pips + " pips, test " + base.test.pips + " pips (dd " + base.test.dd + ")");
  let best = null;
  for (const c of candidates(P)) {
    const s = score(B, c.P, cut);
    const ok = s.train.pips >= base.train.pips * 1.03 + 50 && s.test.pips >= base.test.pips * 1.03 + 20 &&
      s.test.dd <= base.test.dd && s.test.n >= Math.max(30, base.test.n * 0.8) && s.test.pips > 0 &&
      s.q.filter((v, i) => v >= base.q[i]).length >= 3;   // better in at least 3 of the 4 quarters, not one lucky stretch
    console.log((ok ? "✓ " : "  ") + c.g + "." + c.k + " " + c.from + "→" + c.to + ": train " + s.train.pips + ", test " + s.test.pips + " (dd " + s.test.dd + ", n " + s.test.n + ") · quarters " + s.q.join("/"));
    if (ok && (!best || s.train.pips + s.test.pips > best.s.train.pips + best.s.test.pips)) best = { c, s };
  }
  const log = readJSON(LOG, []), day = new Date().toISOString().slice(0, 10);
  if (!best) { console.log("no change: nothing beat the current settings on both parts"); log.push({ day, change: null, base }); fs.writeFileSync(LOG, JSON.stringify(log.slice(-200), null, 1)); return; }
  const next = Object.assign({}, cur, { m5: best.c.P.m5, br: best.c.P.br, version: (cur.version || 1) + 1, updated: day });
  fs.writeFileSync(PARAMS, JSON.stringify(next, null, 1) + "\n");
  log.push({ day, change: best.c.g + "." + best.c.k + " " + best.c.from + "→" + best.c.to, base, after: best.s });
  fs.writeFileSync(LOG, JSON.stringify(log.slice(-200), null, 1));
  console.log("CHANGED " + best.c.g + "." + best.c.k + " " + best.c.from + " → " + best.c.to);
}

const cmd = process.argv[2];
if (cmd === "collect") collect().catch(e => { console.error(e.message); process.exit(1); });
else if (cmd === "tune") tune();
else console.log("usage: node scripts/m9-tune.mjs collect|tune");

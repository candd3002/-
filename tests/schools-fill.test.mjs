// Run with: node tests/schools-fill.test.mjs — a school's trade is a waiting order until the price reaches its entry.
import assert from "assert"; import fs from "fs"; import vm from "vm";
const src = fs.readFileSync(new URL("../worker/monitor-body.js", import.meta.url), "utf8"), w = { console }; vm.createContext(w);
const cut = (a, b) => src.slice(src.indexOf(a), src.indexOf(b, src.indexOf(a)));
vm.runInContext(cut("const TF_MS", "\n") + "\n" + cut("const TFAR", "\n") + ";const SYMD={BTC:'BTCUSD'},PNAME={},fmt=(i,v)=>v.toFixed(2),fmtMove=(i,v)=>v+'$',mkt=()=>'BTC';" + cut("const SCHOOL_WAIT", "function manage") + src.slice(src.indexOf("function manage"), src.indexOf("\n}\n", src.indexOf("function manage")) + 3) + ";globalThis.manage=manage", w);
const H4 = 144e5, T = Date.UTC(2026, 11, 28), S = T + H4, inst = { id: "BTC", name: "BTC/USD", digits: 2 }, M = 6e4;
const mk = x => ({ inst: "BTC", tf: "4h", dir: "SHORT", entry: 49258, sl: 50577, tp1: 47939, tp2: 45961, tp3: 43982, tpHits: 0, t: T, wait: true, ...x });
const bar = (t, o, h, l, c) => ({ t, o, h, l, c });
const go = (tr, bars, now, st = { open: { a: tr } }) => { const out = [], hist = []; w.manage(tr, "a", bars, inst, now, out, hist, st); return { out, hist, alive: !!st.open.a, tr }; };
let r = go(mk(), [bar(S, 48597, 48604, 47900, 48231)], S + 3 * 36e5);
assert.ok(r.alive && r.tr.wait && !r.out.length && !r.hist.length, "target passed without a fill is not a profit");
r = go(mk(), [bar(S, 48597, 48604, 48100, 48231)], S + 6 * 36e5 + M);
assert.ok(!r.alive); assert.equal(r.hist[0].kind, "cancel"); assert.match(r.out[0].title, /انلغى/);
// filled; the low made before the fill does not count as a target
const t = mk(); r = go(t, [bar(S, 48597, 49260, 47900, 49200)], S + 36e5); assert.ok(r.alive && !t.wait && t.tpHits === 0); assert.match(r.out[0].id, /^fill/); assert.equal(r.out.length, 1);
r = go(t, [bar(S, 48597, 49260, 47900, 48300)], S + 37 * M * 2); assert.equal(t.tpHits, 0); assert.equal(r.out.length, 0);
r = go(t, [bar(S, 48597, 49260, 47850, 47900)], S + 2 * 36e5); assert.equal(t.tpHits, 1, "a new low after the fill counts");
r = go(mk(), [bar(S, 48597, 50600, 48500, 50580)], S + 36e5); assert.equal(r.hist[0].kind, "loss", "filled, then the stop");
// market entry works as before
r = go(mk({ wait: false }), [bar(S, 49258, 49300, 47900, 48000)], S + 36e5); assert.equal(r.tr.tpHits, 1);
// a trade from before this rule: shown as waiting, never cancelled by the clock
const o = mk(); delete o.wait; r = go(o, [bar(S, 48597, 48604, 48100, 48231)], S + 9 * 36e5); assert.ok(r.alive && o.wait && o.leg && !r.out.length);
const p = mk(); delete p.wait; r = go(p, [bar(S, 49300, 49310, 48100, 48231)], S + 9 * 36e5); assert.ok(r.alive && !p.wait);
console.log("schools fill: ok");

// Run with: node tests/ea-auto.test.mjs — every app trade auto-executed on a linked MT5 DEMO account.
import assert from "assert";
import * as broker from "../functions/api/account/broker.js";
import * as poll from "../functions/api/ea/poll.js";
import * as ea from "../functions/api/trade/ea.js";
import { sign } from "../lib/auth.js";
import { newEaToken } from "../lib/ea-bridge.js";
import { autoStep, maxEntry } from "../lib/ea-auto.js";

const kv = new Map();
const env = { AUTH_SECRET: "test-secret-0123456789", OWNER_EMAIL: "owner@x.com",
  AUTH_KV: { get: async k => kv.get(k) ?? null, put: async (k, v) => { kv.set(k, v); }, delete: async k => { kv.delete(k); } } };
const ck = "bs_s=" + await sign(env.AUTH_SECRET, { k: "s", e: "cu@x.com", n: "Cu", x: Date.now() + 864e5 });
kv.set("acct:cu@x.com", JSON.stringify({ email: "cu@x.com", name: "Cu", trialStart: Date.now(), plan: "free", planUntil: 0, broker: null, createdAt: Date.now() }));
const post = (p, b) => new Request("https://app.test" + p, { method: "POST", headers: { cookie: ck, "content-type": "application/json" }, body: JSON.stringify(b) });
const get = (p, c) => new Request("https://app.test" + p, c ? { headers: { cookie: c } } : {});

// the worker's feed (mocked)
let FEED = [];
globalThis.fetch = async u => { if (String(u).includes("/signals")) return new Response(JSON.stringify({ at: Date.now(), orders: FEED })); throw new Error("net " + u); };

const seedHost = async (login, server) => { const t = await newEaToken(env, "cu@x.com"); const a = JSON.parse(kv.get("acct:cu@x.com"));
  a.broker = { mode: "real", provider: "mt5", login, server, status: "waiting_ea", eaToken: t, linkedAt: Date.now() }; kv.set("acct:cu@x.com", JSON.stringify(a)); return t; };
let r;
const tok = await seedHost("777", "Broker-Demo");
const P = async (q) => (await (await poll.onRequest({ request: get("/api/ea/poll?token=" + encodeURIComponent(tok) + "&bal=1000&eq=1000&cur=USD&login=777&pos=0&" + (q || "srv=Broker-Demo&v=2")), env })).text()).split("\n");
const now = Date.now();
FEED = [{ id: "Aold", src: "s", sym: "XAUUSD", d: 1, st: "open", k: "mkt", en: 2650, sl: 2640, tp: 2670, t: now - 3600e3, at: now - 3600e3 }];

// off by default
assert.deepStrictEqual(await P(), ["OK"]);
// switch on
r = await ea.onRequest({ request: post("/api/trade/ea", { autoEa: { on: true, dayUsd: 70, riskUsd: 20 } }), env }); assert.strictEqual((await r.json()).autoEa.on, true);
// old trade (opened an hour ago) is never entered late
assert.deepStrictEqual(await P(), ["OK"]);
// new market trade (M9), a limit order (Baqer indicator) and a school trade
FEED.push({ id: "Am1", src: "m", sym: "XAUUSD", d: -1, st: "open", k: "mkt", en: 2650, sl: 2655, tp: 2600, t: now - 60e3, at: now - 20e3 });
FEED.push({ id: "Ah1", src: "h", sym: "US30", d: 1, st: "pending", k: "lmt", en: 44000, sl: 43900, tp: 44300, t: now - 60e3, at: now - 20e3 });
let L = await P();
assert.deepStrictEqual(L, ["OK", "Am1;XAUUSD;SELLL;2;2655;2600;2647.5;7200", "Ah1;US30;BUYL;2;43900;44300;44000;21600"], "20$ of a 1000$ balance = 2%");
assert.deepStrictEqual(await P(), ["OK"], "sent once");
// stop moves with the app, then the M9 trade ends and the indicator's limit is cancelled
FEED[1] = Object.assign({}, FEED[1], { sl: 2650.1 });
assert.deepStrictEqual(await P(), ["OK", "Am1;XAUUSD;MOD;0;2650.1;2600"]);
FEED[1] = Object.assign({}, FEED[1], { st: "done" }); FEED[2] = Object.assign({}, FEED[2], { st: "done" });
assert.deepStrictEqual(await P(), ["OK", "Am1;XAUUSD;CLOSE;0;0;0", "Ah1;US30;CLOSE;0;0;0"]);
assert.deepStrictEqual(await P(), ["OK"]);
// an old EA gets nothing; a live account is traded like a demo one (the customer switched it on)
FEED.push({ id: "Am2", src: "m", sym: "XAUUSD", d: 1, st: "open", k: "mkt", en: 2650, sl: 2645, tp: 2700, t: now, at: now });
assert.deepStrictEqual(await P("srv=Broker-Demo"), ["OK"], "EA v1: no auto trades");
assert.deepStrictEqual(await P("srv=Broker-Live&v=2"), ["OK", "Am2;XAUUSD;BUYL;2;2645;2700;2652.5;7200"], "live account traded");
// daily limit 70$ with 20$ a trade: three trades open at once (60$ at risk), the fourth would pass 70$
const mk = id => ({ id, src: "m", sym: "XAUUSD", d: 1, st: "open", k: "mkt", en: 2650, sl: 2645, tp: 2700, t: now, at: now });
FEED.push(mk("Am3"), mk("Am4"));
assert.deepStrictEqual(await P(), ["OK", "Am3;XAUUSD;BUYL;2;2645;2700;2652.5;7200", "Am4;XAUUSD;BUYL;2;2645;2700;2652.5;7200"]);
FEED.push(mk("Am5"));
assert.deepStrictEqual(await P(), ["OK"], "limit reached");
// switched off: nothing
r = await ea.onRequest({ request: post("/api/trade/ea", { autoEa: { on: false, risk: 1 } }), env });
assert.deepStrictEqual(await P(), ["OK"]);
// status for the app
r = await ea.onRequest({ request: get("/api/trade/ea", ck), env }); const j = await r.json();
assert.strictEqual(j.autoEa.on, false); assert.strictEqual(j.demo, true);

// daily loss lock: no new entries after -3%, but stop moves and closes go on
const a = { risk: 1 }, t0 = Date.UTC(2026, 11, 17, 8);
autoStep(a, { eq: 1000 }, [], t0);
let s = autoStep(a, { eq: 960 }, [{ id: "X", sym: "XAUUSD", d: 1, st: "open", en: 1, sl: 0.5, tp: 2, t: t0, at: t0 }], t0 + 1000);
assert.strictEqual(s.cmds.length, 0); assert.strictEqual(s.note, "daily_lock");
s = autoStep(a, { eq: 960 }, [], t0 + 864e5); assert.strictEqual(s.note, "", "new day: unlocked");
console.log("ea-auto tests passed");
// hard daily limit: today's loss + full risk of open trades + the new one never pass the day's amount
{ const t = Date.now(), D = new Date(t).toISOString().slice(0, 10);
  const o = (id, src, st) => ({ id, src, sym: "XAUUSD", d: 1, st: st || "open", en: 2650, sl: 2645, tp: 2700, t, at: t });
  // 50$ a day, 20$ a trade: two trades open (40$ at risk), the third (20$) would pass 50$ -> not opened
  let a = { on: true, riskUsd: 20, dayUsd: 50, day: { d: D, eq0: 1000 } };
  let r = autoStep(a, { bal: 1000, eq: 1000 }, [o("c1", "s"), o("c2", "m"), o("c3", "s")], t);
  assert.deepStrictEqual(r.cmds.map(c => c.id), ["c1", "c2"]); assert.strictEqual(r.note, "day_budget");
  // a Baqer indicator trade may take the 10$ left, never more
  r = autoStep(a, { bal: 1000, eq: 1000 }, [o("c1", "s"), o("c2", "m"), o("c3", "s"), o("c4", "h")], t);
  assert.deepStrictEqual(r.cmds.map(c => [c.id, c.riskUsd]), [["c4", 10]]);
  // both first trades lost (-40$), the Baqer one still open (10$): nothing more, even from the indicator
  const done = [o("c1", "s", "done"), o("c2", "m", "done"), o("c3", "s"), o("c4", "h")];
  r = autoStep(a, { bal: 960, eq: 960 }, done, t); assert.deepStrictEqual(r.cmds.map(c => c.side), ["CLOSE", "CLOSE"]);
  r = autoStep(a, { bal: 960, eq: 960 }, done.concat([o("c5", "h")]), t); assert.deepStrictEqual(r.cmds, []);
  // a win frees room again: +30$ today -> 50 - 0 - 10 open = 40$ free -> two 20$ trades
  r = autoStep(a, { bal: 1030, eq: 1030 }, done.concat([o("c5", "h"), o("c6", "s"), o("c7", "m"), o("c8", "s")]), t);
  assert.deepStrictEqual(r.cmds.map(c => c.id), ["c6", "c7"]);
  // equity down by the full amount: locked for everyone
  a = { on: true, riskUsd: 20, dayUsd: 50, day: { d: D, eq0: 1000 } };
  r = autoStep(a, { bal: 950, eq: 950 }, [o("d1", "h")], t); assert.deepStrictEqual(r.cmds, []); assert.strictEqual(r.note, "daily_lock");
  // an entry that is not opened says why; old entries met at switch-on stay silent
// chosen lot on the cloud path: no fixed amount is set aside (the real loss is checked at the broker); the daily stop still holds
{ const n = Date.now(), O = id => ({ id, sym: "EURUSD", d: 1, st: "open", en: 1.0678, sl: 1.0662, tp: 1.0717, t: n, at: n }), b = { riskUsd: 23, dayUsd: 50, lot: 0.02 }, R = { real: true };
  autoStep(b, { bal: 100, eq: 100 }, [O("g")], n, R);
  let q = autoStep(b, { bal: 75, eq: 75 }, [O("g"), O("e1"), O("e2")], n, R); assert.deepStrictEqual(q.cmds.map(c => [c.id, c.lot]), [["e1", 0.02], ["e2", 0.02]]); assert.deepStrictEqual(q.skips, []);
  q = autoStep(b, { bal: 50, eq: 50 }, [O("e3")], n, R); assert.deepStrictEqual(q.cmds, []); assert.strictEqual(q.note, "daily_lock"); }
{ const n = Date.now(), O = (id, at) => ({ id, sym: "BTCUSD", d: -1, st: "open", en: 100, sl: 110, tp: 80, t: at, at }); let b = { riskUsd: 20, dayUsd: 30, lot: 0.01 };
  let q = autoStep(b, { bal: 100, eq: 100 }, [O("z0", n - 10 * 60e3)], n); assert.deepStrictEqual(q.skips, []);
  q = autoStep(b, { bal: 100, eq: 100 }, [O("z1", n), O("z2", n), O("z3", n - 10 * 60e3)], n);
  assert.deepStrictEqual(q.cmds.map(c => c.id), ["z1"]); assert.deepStrictEqual(q.skips.map(k => [k.id, k.why]), [["z2", "day_budget"], ["z3", "late"]]);
  q = autoStep(b, { bal: 60, eq: 60 }, [O("z4", n)], n); assert.deepStrictEqual(q.skips.map(k => k.why), ["daily_lock"]); }
console.log("hard daily limit ok"); }

// the worst accepted price: under half the stop distance away and a target of at least twice the loss
{ const o = { d: 1, en: 49347.22, sl: 49164.63, tp: 49803.7 }, m = maxEntry(o);
  assert.strictEqual(m, 49377.65333); assert.ok(Math.abs((o.tp - m) / (m - o.sl) - 2) < 1e-3, "exactly 2:1 at the limit"); assert.ok(m < 49547);
  assert.strictEqual(maxEntry({ d: -1, en: 100, sl: 110, tp: 40 }), 95, "sell: half the stop"); assert.strictEqual(maxEntry({ d: 1, en: 100, sl: 90, tp: 120 }), 100, "planned 2:1: never worse than the signal");
  assert.strictEqual(maxEntry({ d: -1, en: 100, sl: 110, tp: 80 }), 100);
  const t = Date.now(), r = autoStep({ riskUsd: 20, dayUsd: 70 }, { bal: 100, eq: 100 }, [Object.assign({ id: "hit", sym: "BTCUSD", st: "open", t, at: t, hit: 2 }, o)], t); assert.deepStrictEqual(r.cmds, [], "target already reached: not opened");
  console.log("late price ok"); }

// a school's waiting order: placed as a limit at its entry; when it is cancelled only the order goes, never a position
{ const t = Date.now(), o = { id: "Sw", src: "s", sym: "BTCUSD", d: -1, st: "pending", k: "lmt", en: 49258, sl: 50577, tp: 45961, t, at: t }, a = { riskUsd: 20, dayUsd: 70 }, hb = { bal: 1000, eq: 1000 };
  let r = autoStep(a, hb, [o], t); assert.deepStrictEqual(r.cmds.map(c => [c.side, c.px, c.exp]), [["SELLL", 49258, 21600]]);
  r = autoStep(a, hb, [{ ...o, st: "open" }], t + 1); assert.deepStrictEqual(r.cmds, [], "filled: nothing new is sent");
  r = autoStep(a, hb, [{ ...o, st: "done", res: "cancel" }], t + 2); assert.deepStrictEqual(r.cmds.map(c => c.side), ["CANCEL"]);
  const b = { riskUsd: 20, dayUsd: 70 }; autoStep(b, hb, [o], t); r = autoStep(b, hb, [{ ...o, st: "done", res: "loss" }], t + 2); assert.deepStrictEqual(r.cmds.map(c => c.side), ["CLOSE"]);
  console.log("school waiting order ok"); }

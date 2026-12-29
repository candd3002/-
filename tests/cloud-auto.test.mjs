// Run with: node tests/cloud-auto.test.mjs — auto-trading on a directly linked (MetaApi cloud) MT5 demo account.
import assert from "assert";
import * as ea from "../functions/api/trade/ea.js";
import * as run from "../functions/api/ea/auto-run.js";
import { sign } from "../lib/auth.js";

const kv = new Map();
const env = { AUTH_SECRET: "test-secret-0123456789", OWNER_EMAIL: "owner@x.com", METAAPI_TOKEN: "t",
  AUTH_KV: { get: async k => kv.get(k) ?? null, put: async (k, v) => { kv.set(k, v); }, delete: async k => { kv.delete(k); } } };
const ck = "bs_s=" + await sign(env.AUTH_SECRET, { k: "s", e: "cu@x.com", n: "Cu", x: Date.now() + 864e5 });
const acct = srv => JSON.stringify({ email: "cu@x.com", name: "Cu", plan: "free", planUntil: 0, createdAt: Date.now(),
  broker: { mode: "real", provider: "mt5", via: "cloud", maId: "m1", region: "london", status: "active", login: "9", server: srv, syms: { XAUUSD: "XAUUSD", US30: "DJ30" } } });
kv.set("acct:cu@x.com", acct("Broker-Demo"));
const post = (p, b) => new Request("https://app.test" + p, { method: "POST", headers: { cookie: ck, "content-type": "application/json" }, body: JSON.stringify(b) });

let FEED = [], TRADES = [], POS = [], ORD = [], info = 0;
globalThis.fetch = async (u, o) => { u = String(u);
  const J = x => new Response(JSON.stringify(x));
  if (u.includes("/signals")) return J({ orders: FEED });
  if (u.endsWith("/account-information")) { info++; return J({ equity: 3000, balance: 3000 }); }
  if (u.endsWith("/positions")) return J(POS);
  if (u.endsWith("/orders")) return J(ORD);
  if (u.includes("/specification")) return J({ contractSize: u.includes("DJ30") ? 1 : 100, volumeStep: 0.01, minVolume: 0.01, maxVolume: 100 });
  if (u.includes("/current-price")) return J(u.includes("DJ30") ? { bid: 44100, ask: 44102 } : { bid: 2650, ask: 2650.2 });
  if (u.endsWith("/trade")) { TRADES.push(JSON.parse(o.body)); return J({ numericCode: 10009, stringCode: "TRADE_RETCODE_DONE" }); }
  throw new Error("net " + u); };
const R = async () => { kv.delete("autorun:at"); return (await (await run.onRequest({ env })).json()); };
// called again within 50 s, by anyone: skipped
{ kv.delete("autorun:at"); await run.onRequest({ env }); const j = await (await run.onRequest({ env })).json(); assert.strictEqual(j.skipped, true, "auto-run runs at most once per 50 s"); }
const now = Date.now();

assert.strictEqual((await R()).accounts, 0, "nobody switched on");
await ea.onRequest({ request: post("/api/trade/ea", { autoEa: { on: true, dayUsd: 70, riskUsd: 30 } }), env });
assert.deepStrictEqual(JSON.parse(kv.get("autoea:list")), ["cu@x.com"]);
FEED = [{ id: "Aold", sym: "XAUUSD", d: 1, st: "open", en: 2650, sl: 2640, tp: 2670, t: now - 3600e3, at: now - 3600e3 },
  { id: "Am1", sym: "XAUUSD", d: -1, st: "open", en: 2650, sl: 2655, tp: 2600, t: now - 60e3, at: now - 20e3 },
  { id: "Ah1", sym: "US30", d: 1, st: "pending", en: 44000, sl: 43900, tp: 44300, t: now - 60e3, at: now - 20e3 }];
await R();
assert.strictEqual(TRADES.length, 2);
assert.deepStrictEqual(TRADES[0], { actionType: "ORDER_TYPE_SELL", symbol: "XAUUSD", volume: 0.05, stopLoss: 2655, takeProfit: 2600, comment: "BS_Am1" }, "95% of 30$ risk / 5$ stop");
assert.strictEqual(TRADES[1].actionType, "ORDER_TYPE_BUY_LIMIT"); assert.strictEqual(TRADES[1].volume, 0.28, "95% of 30$ / 100 points"); assert.strictEqual(TRADES[1].symbol, "DJ30"); assert.strictEqual(TRADES[1].openPrice, 44000);
TRADES = []; const before = info; await R(); assert.strictEqual(TRADES.length, 0); assert.strictEqual(info, before, "no work: MetaApi not asked");
// stop moves, then both end
POS = [{ id: "p1", clientId: "BS_Am1", symbol: "XAUUSD" }]; ORD = [{ id: "o1", clientId: "BS_Ah1", symbol: "DJ30", openPrice: 44000 }];
FEED[1] = Object.assign({}, FEED[1], { sl: 2651 }); await R();
assert.deepStrictEqual(TRADES, [{ actionType: "POSITION_MODIFY", positionId: "p1", stopLoss: 2651, takeProfit: 2600 }]);
TRADES = []; FEED[1] = Object.assign({}, FEED[1], { st: "done" }); FEED[2] = Object.assign({}, FEED[2], { st: "done" }); await R();
assert.deepStrictEqual(TRADES, [{ actionType: "POSITION_CLOSE_ID", positionId: "p1" }, { actionType: "ORDER_CANCEL", orderId: "o1" }]);
// a live account is traded too (the customer switched it on); 70$ a day at 30$ a trade: two open at once, a third waits
POS = []; ORD = [];
TRADES = []; { const cur = JSON.parse(kv.get("acct:cu@x.com")); cur.broker.server = "Broker-Live"; kv.set("acct:cu@x.com", JSON.stringify(cur)); }
FEED.push({ id: "Am2", sym: "XAUUSD", d: 1, st: "open", en: 2650, sl: 2645, tp: 2700, t: now, at: now }, { id: "Am3", sym: "XAUUSD", d: 1, st: "open", en: 2650, sl: 2645, tp: 2700, t: now, at: now }); await R();
assert.strictEqual(TRADES.length, 2, "the first two closed: 30+30 open now");
TRADES = []; FEED.push({ id: "Am4", sym: "XAUUSD", d: 1, st: "open", en: 2650, sl: 2645, tp: 2700, t: now, at: now }); await R();
assert.strictEqual(TRADES.length, 0, "a third 30$ would pass 70$");
// switched off: off the list
await ea.onRequest({ request: post("/api/trade/ea", { autoEa: { on: false } }), env });
assert.deepStrictEqual(JSON.parse(kv.get("autoea:list")), []);
// the broker has no price at the moment of the entry: asked again, then in the next run; never called "past the stop"
{ for (const k of [...kv.keys()]) if (k !== "acct:cu@x.com") kv.delete(k); await ea.onRequest({ request: post("/api/trade/ea", { autoEa: { on: true, dayUsd: 70, riskUsd: 30 } }), env }); env.PRICE_WAIT = 0; const F = globalThis.fetch; let ok = false, asked = 0;
  globalThis.fetch = async (u, o) => { if (String(u).includes("/current-price") && !ok) { asked++; return new Response("{}"); } return F(u, o); };
  const n = Date.now(); POS = []; ORD = []; TRADES = []; FEED = [{ id: "Anp", sym: "XAUUSD", d: -1, st: "open", en: 2650, sl: 2655, tp: 2600, t: n - 30e3, at: n - 20e3 }];
  const reps = () => JSON.stringify([...kv]);
  await R(); assert.strictEqual(TRADES.length, 0); assert.ok(asked >= 4); assert.ok(!/past stop|no price/.test(reps()));
  ok = true; await R(); assert.strictEqual(TRADES.length, 1, "opened in the next run"); await R(); assert.strictEqual(TRADES.length, 1, "once only");
  ok = false; TRADES = []; FEED.push({ id: "Anq", sym: "XAUUSD", d: -1, st: "open", en: 2650, sl: 2655, tp: 2600, t: n - 170e3, at: n - 150e3 }); await R(); assert.strictEqual(TRADES.length, 0); assert.ok(/no price from broker/.test(reps()));
  ok = true; await R(); assert.strictEqual(TRADES.length, 0, "too late: not opened"); globalThis.fetch = F; }
console.log("cloud-auto tests passed");

// A market signal whose price has already run away (over 100% of the stop distance) waits at the signal's price.
{ for (const k of [...kv.keys()]) if (k !== "acct:cu@x.com") kv.delete(k);
  { const c = JSON.parse(kv.get("acct:cu@x.com")); c.broker.syms.BTCUSD = "BTCUSD"; kv.set("acct:cu@x.com", JSON.stringify(c)); }
  await ea.onRequest({ request: post("/api/trade/ea", { autoEa: { on: true, dayUsd: 70, riskUsd: 30, lot: 0.05 } }), env });
  const F = globalThis.fetch; let ask = 49547, fail = false; globalThis.fetch = async (u, o) => { u = String(u);
    if (u.includes("/specification")) return new Response(JSON.stringify({ contractSize: 1, volumeStep: 0.01, minVolume: 0.01, maxVolume: 100, digits: 2 }));
    if (u.includes("/current-price")) return new Response(JSON.stringify({ bid: ask - 10, ask }));
    if (fail && u.endsWith("/trade")) return new Response(JSON.stringify({ numericCode: 10031, stringCode: "TRADE_RETCODE_CONNECTION" })); return F(u, o); };
  const n = Date.now(), sig = id => ({ id, src: "s", sym: "BTCUSD", d: 1, st: "open", k: "mkt", en: 49347.22, sl: 49164.63, tp: 49803.7, t: n - 60e3, at: n - 10e3 });
  const seen = () => JSON.parse(kv.get("eas:cu@x.com")).auto.seen, age = id => { const j = JSON.parse(kv.get("eas:cu@x.com")); j.auto.seen[id].w -= 3 * 3600e3; kv.set("eas:cu@x.com", JSON.stringify(j)); };
  POS = []; ORD = []; TRADES = []; FEED = [sig("Ab1")]; await R();
  assert.strictEqual(TRADES.length, 1); assert.strictEqual(TRADES[0].actionType, "ORDER_TYPE_BUY_LIMIT"); assert.strictEqual(TRADES[0].openPrice, 49347.22); assert.strictEqual(TRADES[0].volume, 0.05);
  // still waiting: nothing more; after two hours the order is removed (a refused cancel is tried again) and its amount is free
  ORD = [{ id: "o9", clientId: "BS_Ab1", symbol: "BTCUSD", openPrice: 49347.22 }]; TRADES = []; await R(); assert.strictEqual(TRADES.length, 0);
  const st = await (await ea.onRequest({ request: new Request("https://app.test/api/trade/ea", { headers: { cookie: ck } }), env })).json(); assert.deepStrictEqual([st.fills, st.waits], [{}, { Ab1: 49347.22 }]);
  age("Ab1"); fail = true; await R(); fail = false; assert.strictEqual(TRADES.length, 0); await R(); assert.deepStrictEqual(TRADES, [{ actionType: "ORDER_CANCEL", orderId: "o9" }]); assert.strictEqual(seen().Ab1.r, 0);
  // target reached without us: removed at once. Filled meanwhile: the position is left alone and still followed
  ORD = []; FEED = [sig("Ab2")]; TRADES = []; await R(); ORD = [{ id: "o10", clientId: "BS_Ab2" }]; FEED = [Object.assign(sig("Ab2"), { hit: 2 })]; TRADES = []; await R(); assert.deepStrictEqual(TRADES, [{ actionType: "ORDER_CANCEL", orderId: "o10" }]);
  ORD = []; FEED = [sig("Ab3")]; await R(); POS = [{ id: "p3", clientId: "BS_Ab3", symbol: "BTCUSD", openPrice: 49347.5 }]; age("Ab3"); TRADES = []; await R(); assert.strictEqual(TRADES.length, 0);
  const s3 = await (await ea.onRequest({ request: new Request("https://app.test/api/trade/ea", { headers: { cookie: ck } }), env })).json(); assert.deepStrictEqual(s3.fills, { Ab3: 49347.5 });
  FEED = [Object.assign(sig("Ab3"), { st: "done" })]; await R(); assert.deepStrictEqual(TRADES, [{ actionType: "POSITION_CLOSE_ID", positionId: "p3" }]);
  // close to the signal's price: market, as before
  POS = []; ask = 49360; FEED = [sig("Ab4")]; TRADES = []; await R(); assert.strictEqual(TRADES[0].actionType, "ORDER_TYPE_BUY");
  globalThis.fetch = F; console.log("price moved away: waits at the signal ok"); }

// the link to the broker drops: an entry, a stop move and a close are all sent again in the next run, and never twice
{ const F = globalThis.fetch, n = Date.now(), reps = () => JSON.stringify([...kv.values()]);
  let down = "", reached = false; const L = { ok: 0 };
  globalThis.fetch = async (u, o) => { u = String(u); if (u.endsWith("/trade") && down) { if (reached) { reached = false; await F(u, o); } return new Response(JSON.stringify({ message: "It seems like you are trying to connect" }), { status: +down }); }
    if (u.includes("/current-price")) return new Response(JSON.stringify({ bid: 2650, ask: 2650.2 })); if (u.includes("/specification")) return new Response(JSON.stringify({ contractSize: 100, volumeStep: 0.01, minVolume: 0.01, maxVolume: 100 })); return F(u, o); };
  await ea.onRequest({ request: post("/api/trade/ea", { autoEa: { on: true, dayUsd: 70, riskUsd: 30 } }), env });
  const S = x => ({ id: "Rt1", src: "s", sym: "XAUUSD", d: -1, st: "pending", en: 2660, sl: 2665, tp: 2640, t: n - 60e3, at: n - 20e3, ...x });
  POS = []; ORD = []; FEED = [S()]; TRADES = []; down = "504"; await R(); assert.strictEqual(TRADES.length, 0); assert.ok(/broker link down, retrying/.test(reps()));
  down = ""; await R(); assert.strictEqual(TRADES.length, 1, "sent again"); assert.strictEqual(TRADES[0].openPrice, 2660); await R(); assert.strictEqual(TRADES.length, 1, "once only");
  // stop move, then close
  POS = [{ id: "r1", clientId: "BS_Rt1", symbol: "XAUUSD", stopLoss: 2665, takeProfit: 2640, volume: 0.01, openPrice: 2660, currentPrice: 2650 }]; TRADES = []; down = "504"; FEED = [S({ st: "open", sl: 2660 })]; await R(); down = ""; await R(); assert.deepStrictEqual(TRADES.map(t => [t.actionType, t.stopLoss]), [["POSITION_MODIFY", 2660]]);
  TRADES = []; down = "504"; FEED = [S({ st: "done", res: "win", sl: 2660 })]; await R(); await R(); down = ""; await R(); assert.deepStrictEqual(TRADES.map(t => t.actionType), ["POSITION_CLOSE_ID"]); await R(); assert.strictEqual(TRADES.length, 1);
  // the order reached the broker but the answer was lost: found there, not doubled
  POS = []; TRADES = []; FEED = [S({ id: "Rt2" })]; down = "504"; reached = true; await R(); assert.strictEqual(TRADES.length, 1); down = ""; ORD = [{ id: "o77", clientId: "BS_Rt2", symbol: "XAUUSD", openPrice: 2660, stopLoss: 2665, volume: 0.01 }]; await R(); await R(); assert.strictEqual(TRADES.length, 1, "not doubled");
  // refused by the broker: not sent again
  ORD = []; TRADES = []; FEED = [S({ id: "Rt2", st: "done" }), S({ id: "Rt3" })]; await (async () => { FEED.pop(); await R(); FEED.push(S({ id: "Rt3" })); })(); TRADES = []; down = "400"; globalThis.fetch = (f => async (u, o) => String(u).endsWith("/trade") ? (L.ok++, new Response(JSON.stringify({ message: "Validation failed" }), { status: 400 })) : f(u, o))(globalThis.fetch); await R(); await R(); assert.strictEqual(L.ok, 1);
  globalThis.fetch = F; console.log("broker link retry ok"); }

// chosen lot: the daily limit is checked with the real loss at that lot (not a fixed amount), and never passed
{ const F = globalThis.fetch, n = Date.now(), reps = () => JSON.stringify([...kv.values()]);
  globalThis.fetch = async (u, o) => { u = String(u); if (u.includes("/current-price")) return new Response(JSON.stringify({ bid: 2650, ask: 2650.2 })); if (u.includes("/specification")) return new Response(JSON.stringify({ contractSize: 100, volumeStep: 0.01, minVolume: 0.01, maxVolume: 100 })); return F(u, o); };
  const S = id => ({ id, src: "s", sym: "XAUUSD", d: -1, st: "open", en: 2650, sl: 2655, tp: 2630, t: n - 30e3, at: n - 20e3 });
  const run = async (id, lot) => { for (const k of [...kv.keys()]) if (k !== "acct:cu@x.com") kv.delete(k); await ea.onRequest({ request: post("/api/trade/ea", { autoEa: { on: true, dayUsd: 70, riskUsd: 30, lot } }), env });
    POS = [{ id: "own", symbol: "XAUUSD", stopLoss: 2660, volume: 0.05, openPrice: 2650, currentPrice: 2650 }]; ORD = []; TRADES = []; FEED = [S(id)]; await R(); return TRADES.length; };   // 50$ already at risk
  assert.strictEqual(await run("Lr1", 0.02), 1, "10$ more fits in 70$"); assert.strictEqual(TRADES[0].volume, 0.02);
  assert.strictEqual(await run("Lr2", 0.05), 0, "25$ more would pass 70$"); assert.ok(/day limit 75\$ > 70\$/.test(reps()));
  globalThis.fetch = F; console.log("chosen lot day limit ok"); }

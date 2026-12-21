// MetaApi direct link: password goes only to MetaApi, never to KV; signals become market orders with lots.
import assert from "node:assert";
import { pickSymbol, lotsFor } from "../lib/metaapi.js";
import { cloudSignal } from "../lib/cloud-trade.js";
assert.strictEqual(pickSymbol(["EURUSD", "XAUUSD.raw", "XAUUSDm"], "XAUUSD"), "XAUUSDm");
assert.strictEqual(pickSymbol(["EURUSD.r", "GOLD"], "XAUUSD"), "GOLD");
assert.strictEqual(pickSymbol(["EURUSD"], "BTCUSD"), null);
assert.strictEqual(lotsFor({ contractSize: 100, volumeStep: 0.01, minVolume: 0.01 }, 2000, { usd: 5000 }), 0.02);
assert.strictEqual(lotsFor({ contractSize: 100000, volumeStep: 0.01, minVolume: 0.01 }, 1.1, { riskPct: 1, balance: 10000, sl: 1.099 }), 1);
assert.strictEqual(lotsFor({ contractSize: 100, volumeStep: 0.01, minVolume: 0.01 }, 2000, { usd: 1 }), 0.01, "minimum lot");

const kv = new Map(), env = { METAAPI_TOKEN: "t", AUTH_KV: { get: async k => kv.get(k) ?? null, put: async (k, v) => { kv.set(k, v); }, delete: async k => { kv.delete(k); } } };
const sent = [];
globalThis.fetch = async (url, o) => { const u = String(url), body = o && o.body ? JSON.parse(o.body) : null; sent.push([u, body]);
  const R = (j, st) => new Response(JSON.stringify(j), { status: st || 200, headers: { "content-type": "application/json" } });
  if (u.endsWith("/symbols")) return R(["EURUSD", "XAUUSD.raw"]);
  if (u.includes("/specification")) return R({ contractSize: 100, volumeStep: 0.01, minVolume: 0.01, maxVolume: 100 });
  if (u.includes("/current-price")) return R({ bid: 2000, ask: 2000.3 });
  if (u.endsWith("/account-information")) return R({ balance: 10000, equity: 10000, currency: "USD" });
  if (u.endsWith("/positions")) return R([{ id: "p1", symbol: "XAUUSD.raw", clientId: "BS_abc123" }, { id: "p2", symbol: "XAUUSD.raw", clientId: "BS_zzz" }]);
  if (u.endsWith("/trade")) return R({ numericCode: 10009, stringCode: "TRADE_RETCODE_DONE", positionId: "9" });
  if (u.endsWith("/users/current/accounts")) return R({ id: "ma1", state: "DEPLOYING" }, 201);
  if (u.includes("/users/current/accounts?query=")) return R([{ _id: "ma9", login: "777", server: "Tickmill-Live", region: "london" }]);
  return R({}, 404); };
const a = { email: "c@x.com", broker: { mode: "real", provider: "mt5", via: "cloud", maId: "ma1", region: "new-york" } };
let r = await cloudSignal(env, "c@x.com", a, "XAUUSD", { side: "BUY", sl: 1980, tp: 2040, usd: 5000 });
let j = await r.json(); assert.ok(j.ok, JSON.stringify(j));
const tr = sent.find(x => x[0].endsWith("/trade"))[1];
assert.deepStrictEqual([tr.actionType, tr.symbol, tr.volume, tr.stopLoss, tr.takeProfit], ["ORDER_TYPE_BUY", "XAUUSD.raw", 0.02, 1980, 2040]);
r = await cloudSignal(env, "c@x.com", a, "XAUUSD", { side: "SELL", sl: 1990, tp: 1950 }); assert.strictEqual(r.status, 400, "stop on the wrong side is refused");
// fixed dollar risk: 23$ with a 5$ stop on 100 oz -> 0.04 lot
sent.length = 0; r = await cloudSignal(env, "c@x.com", a, "XAUUSD", { side: "BUY", sl: 1995, tp: 2040, riskUsd: 23 }); j = await r.json();
assert.strictEqual(sent.find(x => x[0].endsWith("/trade"))[1].volume, 0.04); assert.ok(j.riskUsd <= 23 && j.riskUsd > 19, JSON.stringify(j));
// a Buy Limit below the price is placed as a pending order with an expiry
sent.length = 0; r = await cloudSignal(env, "c@x.com", a, "XAUUSD", { side: "BUYL", px: 1990, sl: 1985, tp: 2020, riskUsd: 10, exp: 7200 }); j = await r.json();
let lt = sent.find(x => x[0].endsWith("/trade"))[1]; assert.deepStrictEqual([lt.actionType, lt.openPrice, lt.volume, j.limit], ["ORDER_TYPE_BUY_LIMIT", 1990, 0.01, true]); assert.ok(lt.expiration && lt.expiration.time);
// a Buy Limit the price already reached goes at market
sent.length = 0; r = await cloudSignal(env, "c@x.com", a, "XAUUSD", { side: "BUYL", px: 2001, sl: 1990, tp: 2030, riskUsd: 20 }); j = await r.json();
assert.strictEqual(sent.find(x => x[0].endsWith("/trade"))[1].actionType, "ORDER_TYPE_BUY"); assert.strictEqual(j.limit, false);
sent.length = 0; r = await cloudSignal(env, "c@x.com", a, "XAUUSD", { side: "CLOSE", ref: "abc123" }); j = await r.json();
assert.strictEqual(j.closed, 1); assert.deepStrictEqual(sent.find(x => x[0].endsWith("/trade"))[1], { actionType: "POSITION_CLOSE_ID", positionId: "p1" });

// linking: password reaches MetaApi only
const { onRequestPost } = await import("../functions/api/account/broker.js");
const { sign } = await import("../lib/auth.js");
env.AUTH_SECRET = "s".repeat(32);
const auth = await import("../lib/auth.js");
const ck = "bs_s=" + await sign(env.AUTH_SECRET, { k: "s", e: "d@x.com", n: "D", x: Date.now() + 864e5 });
if (ck) {
  sent.length = 0;
  const req = new Request("https://x/api/account/broker", { method: "POST", headers: { cookie: ck, "content-type": "application/json" }, body: JSON.stringify({ mode: "real", provider: "mt5", login: "55999838", server: "Tickmill-Live", password: "Secr3t!pw" }) });
  r = await onRequestPost({ request: req, env }); j = await r.json();
  assert.strictEqual(j.broker.via, "cloud"); assert.strictEqual(j.broker.status, "connecting", "answers at once");
  assert.strictEqual(JSON.parse(kv.get("acct:d@x.com")).broker.maId, "ma1", "MetaApi id saved by the background step");
  assert.strictEqual(sent.find(x => x[0].endsWith("/users/current/accounts"))[1].password, "Secr3t!pw");
  for (const v of kv.values()) assert.ok(!String(v).includes("Secr3t"), "password never in KV");
  assert.ok(!JSON.stringify(j).includes("Secr3t"));
}
// a signal before the account is ready waits, then runs when connected
const q = { email: "e@x.com", broker: { mode: "real", provider: "mt5", via: "cloud", status: "connecting" } };
r = await cloudSignal(env, "e@x.com", q, "XAUUSD", { side: "BUY", sl: 1980, tp: 2040, usd: 5000 }); j = await r.json(); assert.ok(j.queued);
const { flushCloud } = await import("../lib/cloud-trade.js");
q.broker.maId = "ma1"; sent.length = 0; await flushCloud(env, "e@x.com", q);
assert.ok(sent.some(x => x[0].endsWith("/trade") && x[1].actionType === "ORDER_TYPE_BUY"), "queued order executed");
// status check picks up an account whose background setup was cut short
{ const ea = await import("../functions/api/trade/ea.js");
  kv.set("acct:f@x.com", JSON.stringify({ email: "f@x.com", broker: { mode: "real", provider: "mt5", via: "cloud", login: "777", server: "Tickmill-Live", status: "connecting", linkId: Date.now().toString(36) } }));
  const ck2 = "bs_s=" + await sign(env.AUTH_SECRET, { k: "s", e: "f@x.com", n: "F", x: Date.now() + 864e5 });
  const r2 = await ea.onRequest({ request: new Request("https://x/api/trade/ea", { headers: { cookie: ck2 } }), env }); const j2 = await r2.json();
  assert.strictEqual(JSON.parse(kv.get("acct:f@x.com")).broker.maId, "ma9"); assert.strictEqual(j2.connected, true, JSON.stringify(j2)); }
console.log("cloud ok", ck ? "(+link)" : "(link skipped)");
// a stop so wide that even the smallest lot loses more than the amount: refused, never over-risked
{ const r2 = await cloudSignal(env, "c@x.com", a, "XAUUSD", { side: "BUY", sl: 1900, tp: 2100, riskUsd: 5 }); const j2 = await r2.json();
  assert.strictEqual(j2.error, "min_lot_risk"); console.log("cloud min lot ok"); }

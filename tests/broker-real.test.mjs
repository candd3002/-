// Run with: node tests/broker-real.test.mjs — live-account linking (Binance) with a mocked Binance API.
import assert from "assert";
import * as broker from "../functions/api/account/broker.js";
import * as balance from "../functions/api/trade/balance.js";
import * as order from "../functions/api/trade/order.js";
import { sign } from "../lib/auth.js";
import { seal, open } from "../lib/broker-real.js";

const kv = new Map();
const env = { AUTH_SECRET: "test-secret-0123456789", OWNER_EMAIL: "owner@x.com", MAX_ORDER_USDT: "50",
  AUTH_KV: { get: async k => kv.get(k) ?? null, put: async (k, v) => { kv.set(k, v); }, delete: async k => { kv.delete(k); } } };
const ck = "bs_s=" + await sign(env.AUTH_SECRET, { k: "s", e: "cu@x.com", n: "Cu", x: Date.now() + 864e5 });
const post = (p, b) => new Request("https://app.test" + p, { method: "POST", headers: { cookie: ck, "content-type": "application/json" }, body: JSON.stringify(b) });
const get = p => new Request("https://app.test" + p, { headers: { cookie: ck } });
const KEY = "A".repeat(64), SEC = "B".repeat(64);
let withdraw = false, calls = [];
globalThis.fetch = async (url, init) => { const u = new URL(url); calls.push({ path: u.pathname, init, q: u.searchParams });
  if (u.pathname.startsWith("/sapi/") || u.pathname === "/api/v3/account" || u.pathname === "/api/v3/order") {
    assert.strictEqual(init.headers["X-MBX-APIKEY"], KEY); assert.ok(u.searchParams.get("signature"));
    if (u.searchParams.get("signature").length !== 64) throw new Error("bad sig"); }
  if (u.pathname === "/sapi/v1/account/apiRestrictions") return Response.json({ enableWithdrawals: withdraw, enableSpotAndMarginTrading: true });
  if (u.pathname === "/api/v3/account") return Response.json({ balances: [{ asset: "USDT", free: "120.5", locked: "0" }, { asset: "BTC", free: "0.001", locked: "0" }] });
  if (u.pathname === "/api/v3/ticker/price") return Response.json([{ symbol: "BTCUSDT", price: "100000" }]);
  if (u.pathname === "/api/v3/exchangeInfo") return Response.json({ symbols: [{ filters: [{ filterType: "LOT_SIZE", stepSize: "0.00001" }] }] });
  if (u.pathname === "/api/v3/order") return Response.json({ orderId: 7, side: u.searchParams.get("side"), executedQty: "0.0005", cummulativeQuoteQty: "50", status: "FILLED" });
  return new Response("{}", { status: 404 }); };

// encryption round trip, wrong key fails
const box = await seal(env.AUTH_SECRET, { key: "k", secret: "s" });
assert.deepStrictEqual(await open(env.AUTH_SECRET, box), { key: "k", secret: "s" });
await assert.rejects(open("other-secret-xxxxxxxx", box));

// key that can withdraw is refused, nothing stored
withdraw = true;
let r = await broker.onRequestPost({ request: post("/api/account/broker", { mode: "real", provider: "binance", apiKey: KEY, apiSecret: SEC }), env });
assert.strictEqual(r.status, 400); assert.strictEqual((await r.json()).error, "withdraw_enabled"); assert.ok(!kv.has("bkey:cu@x.com"));
// bad key format
r = await broker.onRequestPost({ request: post("/api/account/broker", { mode: "real", provider: "binance", apiKey: "x", apiSecret: SEC }), env });
assert.strictEqual((await r.json()).error, "bad_key");
// trade-only key is linked; secret never stored in clear, never returned
withdraw = false;
r = await broker.onRequestPost({ request: post("/api/account/broker", { mode: "real", provider: "binance", apiKey: KEY, apiSecret: SEC }), env });
let j = await r.json(); assert.strictEqual(r.status, 200); assert.strictEqual(j.broker.status, "active"); assert.strictEqual(j.broker.provider, "binance");
const all = JSON.stringify([...kv.values()]) + JSON.stringify(j);
assert.ok(!all.includes(SEC) && !all.includes(KEY), "keys are never stored or returned in clear");
assert.ok(kv.get("bkey:cu@x.com").includes("box"));
// balance
r = await balance.onRequest({ request: get("/api/trade/balance"), env }); j = await r.json();
assert.strictEqual(j.total, 220.5);
// orders: capped, minimum, sell rounding
r = await order.onRequestPost({ request: post("/api/trade/order", { asset: "BTC", side: "BUY", usdt: 500 }), env }); j = await r.json();
assert.strictEqual(j.ok, true); assert.strictEqual(calls.filter(c => c.path === "/api/v3/order").pop().q.get("quoteOrderQty"), "50.00", "capped at MAX_ORDER_USDT");
r = await order.onRequestPost({ request: post("/api/trade/order", { asset: "BTC", side: "BUY", usdt: 2 }), env });
assert.strictEqual((await r.json()).error, "min_order");
r = await order.onRequestPost({ request: post("/api/trade/order", { asset: "BTC", side: "SELL", qty: 0.000567 }), env });
assert.strictEqual(calls.filter(c => c.path === "/api/v3/order").pop().q.get("quantity"), "0.00056");
r = await order.onRequestPost({ request: post("/api/trade/order", { asset: "XAU", side: "BUY", usdt: 10 }), env });
assert.strictEqual((await r.json()).error, "bad_asset");
// unlink removes the keys
await broker.onRequestPost({ request: post("/api/account/broker", { mode: "none" }), env });
assert.ok(!kv.has("bkey:cu@x.com"));
r = await order.onRequestPost({ request: post("/api/trade/order", { asset: "BTC", side: "BUY", usdt: 10 }), env });
assert.strictEqual((await r.json()).error, "no_real_account");
console.log("broker-real tests passed");

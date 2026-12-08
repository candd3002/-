// OANDA direct link: token verified on live then practice, stored encrypted; orders carry SL/TP and units.
import assert from "node:assert";
import { oandaSignal, oandaVerify } from "../lib/oanda.js";
const kv = new Map(), env = { AUTH_SECRET: "s".repeat(32), AUTH_KV: { get: async k => kv.get(k) ?? null, put: async (k, v) => { kv.set(k, v); }, delete: async k => { kv.delete(k); } } };
const sent = [];
globalThis.fetch = async (url, o) => { const u = String(url), body = o && o.body ? JSON.parse(o.body) : null; sent.push([o && o.method || "GET", u, body]);
  const R = (j, st) => new Response(JSON.stringify(j), { status: st || 200 });
  if (u.startsWith("https://api-fxtrade.oanda.com") && u.endsWith("/summary") && u.includes("101-")) return R({ errorMessage: "no account" }, 400);
  if (u.endsWith("/summary")) return R({ account: { balance: "10000", NAV: "10010", currency: "USD", openTradeCount: 1 } });
  if (u.includes("/pricing")) return R({ prices: [{ tradeable: true, bids: [{ price: "2000.10" }], asks: [{ price: "2000.40" }] }] });
  if (u.includes("/instruments?")) return R({ instruments: [{ displayPrecision: 3, tradeUnitsPrecision: 0, minimumTradeSize: "1" }] });
  if (u.endsWith("/orders")) return R({ orderFillTransaction: { price: "2000.40" } }, 201);
  if (u.includes("/close")) return R({});
  return R({}, 404); };
let v = await oandaVerify("a".repeat(32) + "-" + "b".repeat(32), "101-004-1234567-001"); assert.strictEqual(v.env, "practice");
v = await oandaVerify("a".repeat(32) + "-" + "b".repeat(32), "001-004-1234567-001"); assert.strictEqual(v.env, "live");
const br = { login: "001-004-1234567-001", env: "live" };
let r = await oandaSignal(env, "o@x.com", br, "tok", "XAU", { side: "BUY", sl: 1990, tp: 2020, risk: 1 }); let j = await r.json(); assert.ok(j.ok, JSON.stringify(j));
const o = sent.find(x => x[1].endsWith("/orders"))[2].order;
assert.deepStrictEqual([o.instrument, o.units, o.stopLossOnFill.price, o.takeProfitOnFill.price], ["XAU_USD", "9", "1990.000", "2020.000"]); // 1% of 10000 / 10.4 risk = 9 oz
r = await oandaSignal(env, "o@x.com", br, "tok", "XAU", { side: "BUY", sl: 1990, tp: 2020, usd: 5000 }); assert.strictEqual(sent.filter(x => x[1].endsWith("/orders")).pop()[2].order.units, "2");
r = await oandaSignal(env, "o@x.com", br, "tok", "XAU", { side: "SELL", sl: 1990, tp: 1980 }); assert.strictEqual(r.status, 400);
r = await oandaSignal(env, "o@x.com", br, "tok", "SOL", { side: "BUY", sl: 1, tp: 2 }); assert.strictEqual(r.status, 400);
r = await oandaSignal(env, "o@x.com", br, "tok", "XAU", { side: "CLOSE", ref: "abc" }); assert.ok(sent.some(x => x[0] === "PUT" && x[1].endsWith("/trades/@BS_abc/close")));
console.log("oanda ok");

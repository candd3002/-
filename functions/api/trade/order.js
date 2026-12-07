// POST /api/trade/order  (live Binance spot, market orders)
//   { asset: "BTC", side: "BUY",  usdt: 25 }   buy for 25 USDT (capped by MAX_ORDER_USDT, default 100)
//   { asset: "BTC", side: "SELL", qty: 0.0003 } sell that quantity (rounded down to the lot size)
// Spot has no short selling: SELL only sells coins the account holds.
import { json, readSession } from "../../../lib/auth.js";
import { getAccount } from "../../../lib/account.js";
import { loadKeys, bn, SYMBOLS, maxOrder } from "../../../lib/broker-real.js";
export async function onRequestPost({ request, env }) {
  const s = await readSession(request, env);
  if (!s) return json({ error: "signed_out" }, 401);
  if (!env.AUTH_KV) return json({ error: "no_kv" }, 503);
  let b; try { b = await request.json(); } catch (e) { return json({ error: "bad_json" }, 400); }
  const sym = SYMBOLS[b && b.asset]; if (!sym) return json({ error: "bad_asset" }, 400);
  const a = await getAccount(env, s.email);
  if (!a || !a.broker || a.broker.provider !== "binance" || a.broker.status !== "active") return json({ error: "no_real_account" }, 400);
  const keys = await loadKeys(env, s.email); if (!keys) return json({ error: "no_real_account" }, 400);
  const p = { symbol: sym, type: "MARKET", newOrderRespType: "FULL" };
  if (b.side === "BUY") {
    const usdt = Math.floor(Math.min(parseFloat(b.usdt) || 0, maxOrder(env)) * 100) / 100;
    if (usdt < 5) return json({ error: "min_order", max: maxOrder(env) }, 400);
    Object.assign(p, { side: "BUY", quoteOrderQty: usdt.toFixed(2) });
  } else if (b.side === "SELL") {
    let step = 0.00001; try { const r = await fetch((env.BINANCE_API || "https://api.binance.com") + "/api/v3/exchangeInfo?symbol=" + sym); const j = await r.json(); const f = j.symbols[0].filters.find(x => x.filterType === "LOT_SIZE"); step = parseFloat(f.stepSize) || step; } catch (e) {}
    const dp = Math.max(0, Math.round(-Math.log10(step))), qty = Math.floor((parseFloat(b.qty) || 0) / step) * step;
    if (!(qty > 0)) return json({ error: "bad_qty" }, 400);
    Object.assign(p, { side: "SELL", quantity: qty.toFixed(dp) });
  } else return json({ error: "bad_side" }, 400);
  try {
    const o = await bn(env, keys, "POST", "/api/v3/order", p);
    const qty = parseFloat(o.executedQty) || 0, quote = parseFloat(o.cummulativeQuoteQty) || 0;
    return json({ ok: true, id: o.orderId, side: o.side, asset: b.asset, qty, usdt: quote, price: qty ? quote / qty : 0, status: o.status });
  } catch (e) { return json({ error: e.status === 451 || e.status === 403 ? "binance_blocked" : e.code === -2010 ? "insufficient" : "binance_error", detail: String(e.message).slice(0, 160) }, 400); }
}
export function onRequest() { return json({ error: "POST only" }, 405); }

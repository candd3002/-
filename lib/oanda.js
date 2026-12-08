// OANDA v20 REST: free API access for every OANDA customer (token from the OANDA hub, no password, no computer).
// The token is stored encrypted (same box as Binance keys) and never returned to the browser.
import { json } from "./auth.js";
import { eaState, eaSave, eaSaveRep } from "./ea-bridge.js";

const HOST = { live: "https://api-fxtrade.oanda.com", practice: "https://api-fxpractice.oanda.com" };
export const OANDA_SYMBOLS = { XAU: "XAU_USD", XAG: "XAG_USD", EUR: "EUR_USD", GBP: "GBP_USD", BTC: "BTC_USD", ETH: "ETH_USD" };
export const oandaTokenOk = t => /^[A-Za-z0-9-]{20,120}$/.test(String(t || ""));

export async function oa(envName, token, method, path, body) {
  const r = await fetch(HOST[envName] + path, { method: method || "GET", headers: { authorization: "Bearer " + token, "content-type": "application/json", "accept-datetime-format": "UNIX" }, body: body ? JSON.stringify(body) : undefined });
  let j = null; try { j = await r.json(); } catch (e) {}
  if (!r.ok) { const e = new Error((j && (j.errorMessage || j.message)) || "oanda " + r.status); e.status = r.status; e.body = j; throw e; }
  return j;
}
// -> { env, summary } trying the live server first, then practice (demo)
export async function oandaVerify(token, accountId) {
  let last;
  for (const env of ["live", "practice"]) {
    try { const j = await oa(env, token, "GET", "/v3/accounts/" + encodeURIComponent(accountId) + "/summary"); return { env, summary: j.account }; }
    catch (e) { last = e; }
  }
  const err = new Error(last && last.message); err.code = last && (last.status === 401 || last.status === 403) ? "key_rejected" : last && (last.status === 404 || last.status === 400) ? "bad_login" : "oanda_error"; throw err;
}
export async function oandaInfo(b, token) {
  const j = await oa(b.env, token, "GET", "/v3/accounts/" + encodeURIComponent(b.login) + "/summary"), a = j.account || {};
  return { bal: +a.balance, eq: +a.NAV, cur: a.currency, pos: +a.openTradeCount || 0 };
}
async function report(env, email, ok, msg) {
  const st = await eaState(env, email);
  st.rep = [{ ok, msg: String(msg).slice(0, 120), t: Date.now() }].concat(st.rep || []).slice(0, 20);
  await eaSaveRep(env, email, st.rep);
}
const fmt = (v, d) => (+v).toFixed(d);

// same body as the MT5 signal: { side: BUY|SELL, sl, tp, risk, usd } or { side: CLOSE, ref }
export async function oandaSignal(env, email, b0, token, asset, b) {
  const ins = OANDA_SYMBOLS[asset]; if (!ins) return json({ error: "no_symbol" }, 400);
  const acc = "/v3/accounts/" + encodeURIComponent(b0.login);
  try {
    if (b.side === "CLOSE") {
      const ref = String(b.ref || "").replace(/[^a-z0-9]/g, "").slice(0, 20); if (!ref) return json({ error: "bad_ref" }, 400);
      try { await oa(b0.env, token, "PUT", acc + "/trades/@BS_" + ref + "/close", {}); } catch (e) { if (e.status !== 404) throw e; }
      await report(env, email, true, "CLOSE " + ins + " " + ref); return json({ ok: true, id: ref });
    }
    if (b.side !== "BUY" && b.side !== "SELL") return json({ error: "bad_side" }, 400);
    const sl = +b.sl, tp = +b.tp; if (!(sl > 0) || !(tp > 0)) return json({ error: "bad_levels" }, 400);
    const buy = b.side === "BUY";
    const [pr, inst, sum] = await Promise.all([
      oa(b0.env, token, "GET", acc + "/pricing?instruments=" + ins),
      oa(b0.env, token, "GET", acc + "/instruments?instruments=" + ins),
      oa(b0.env, token, "GET", acc + "/summary")]);
    const p = pr.prices && pr.prices[0]; if (!p || !p.tradeable) { await report(env, email, false, ins + ": market closed"); return json({ error: "market_closed" }, 400); }
    const price = buy ? +p.asks[0].price : +p.bids[0].price;
    if (buy ? !(sl < price && tp > price) : !(sl > price && tp < price)) { await report(env, email, false, b.side + " " + ins + ": price already past stop/target"); return json({ error: "levels_passed" }, 400); }
    const I = (inst.instruments || [])[0] || {}, dp = +I.displayPrecision || 5, up = +I.tradeUnitsPrecision || 0, minU = +I.minimumTradeSize || 1;
    const usd = Math.max(0, Math.min(parseFloat(env.MAX_NOTIONAL_USD) || 50000, +b.usd || 0));
    const risk = Math.max(0.1, Math.min(parseFloat(env.MAX_RISK_PCT) || 2, +b.risk || 1)), bal = +(sum.account || {}).balance || 0;
    let units = usd > 0 ? usd / price : (bal * risk / 100) / Math.abs(price - sl);
    units = Math.floor(units * Math.pow(10, up)) / Math.pow(10, up); if (!(units >= minU)) units = minU;
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const r = await oa(b0.env, token, "POST", acc + "/orders", { order: { type: "MARKET", instrument: ins, units: fmt(buy ? units : -units, up), timeInForce: "FOK", positionFill: "DEFAULT",
      stopLossOnFill: { price: fmt(sl, dp) }, takeProfitOnFill: { price: fmt(tp, dp) }, tradeClientExtensions: { id: "BS_" + id, comment: "Baqer Sniper" } } });
    const fill = r.orderFillTransaction;
    if (!fill) { const why = (r.orderCancelTransaction && r.orderCancelTransaction.reason) || "rejected"; await report(env, email, false, b.side + " " + ins + " " + why); return json({ error: "trade_rejected", detail: why }, 400); }
    await report(env, email, true, `${b.side} ${ins} ${units} @${fill.price}`);
    return json({ ok: true, id, units, price: +fill.price });
  } catch (e) {
    await report(env, email, false, "error: " + String(e.message || e).slice(0, 100));
    return json({ error: "oanda_error", detail: String(e.message || "").slice(0, 120) }, 502);
  }
}

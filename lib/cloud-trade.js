// Executes an app signal on a MetaTrader account linked through MetaApi (see metaapi.js).
// Same request shape as the expert-advisor queue: { side: BUY|SELL, sl, tp, risk, usd } or { side: CLOSE, ref }.
import { json } from "./auth.js";
import { saveAccount } from "./account.js";
import { eaState, eaSave, eaSaveRep } from "./ea-bridge.js";
import { maTrade, maPositions, maSymbols, maSpec, maPrice, maInfo, pickSymbol, lotsFor } from "./metaapi.js";

export async function report(env, email, ok, msg) {
  const st = await eaState(env, email);
  st.rep = [{ ok, msg: String(msg).slice(0, 120), t: Date.now() }].concat(st.rep || []).slice(0, 20);
  await eaSaveRep(env, email, st.rep);
}
export async function brokerSymbol(env, a, base) {
  const b = a.broker; b.syms = b.syms || {};
  if (b.syms[base]) return b.syms[base];
  const list = (await maSymbols(env, b)).map(x => typeof x === "string" ? x : x.symbol);
  const s = pickSymbol(list, base); if (!s) return null;
  b.syms[base] = s; await saveAccount(env, a); return s;
}
export const ok = rc => /DONE|PLACED|NO_CHANGES/.test(String(rc && rc.stringCode || "")) || (rc && (rc.numericCode === 10009 || rc.numericCode === 10008));

// while the account is still being started, signals wait here (10 minutes) and run once it is connected
async function queue(env, email, base, b) {
  const st = await eaState(env, email);
  st.cq = (st.cq || []).filter(x => Date.now() - x.t < 600000).concat([{ base, b, t: Date.now() }]).slice(-10);
  await eaSave(env, email, st);
  return json({ ok: true, queued: true, id: b.ref || null });
}
export async function flushCloud(env, email, a) {
  const st = await eaState(env, email), q = (st.cq || []).filter(x => Date.now() - x.t < 600000);
  st.cq = []; await eaSave(env, email, st);
  for (const x of q) { try { await cloudSignal(env, email, a, x.base, x.b, true); } catch (e) {} }
}
const notReady = e => /not connected|not deployed|E_NO_CONNECTION|DEPLOY|synchroniz|TIMEOUT/i.test(String(e && e.message || "") + JSON.stringify(e && e.body || {}));

export async function cloudSignal(env, email, a, base, b, fromQueue) {
  const B = a.broker;
  if (!B.maId && B.status !== "failed") return queue(env, email, base, b);
  if (B.status === "failed") return json({ error: B.error || "metaapi_error" }, 400);
  try {
    const sym = await brokerSymbol(env, a, base);
    if (!sym) { await report(env, email, false, base + ": symbol not offered by broker"); return json({ error: "no_symbol" }, 400); }
    if (b.side === "CLOSE") {
      const ref = String(b.ref || "").replace(/[^a-z0-9]/g, "").slice(0, 20); if (!ref) return json({ error: "bad_ref" }, 400);
      const ps = (await maPositions(env, B)).filter(p => p.symbol === sym && String(p.clientId || p.comment || "").includes(ref));
      for (const p of ps) await maTrade(env, B, { actionType: "POSITION_CLOSE_ID", positionId: p.id });
      await report(env, email, true, "CLOSE " + sym + " x" + ps.length);
      return json({ ok: true, id: ref, closed: ps.length });
    }
    if (b.side !== "BUY" && b.side !== "SELL") return json({ error: "bad_side" }, 400);
    const sl = +b.sl, tp = +b.tp; if (!(sl > 0) || !(tp > 0)) return json({ error: "bad_levels" }, 400);
    const risk = Math.max(0.1, Math.min(parseFloat(env.MAX_RISK_PCT) || 2, +b.risk || 1));
    const usd = Math.max(0, Math.min(parseFloat(env.MAX_NOTIONAL_USD) || 50000, +b.usd || 0));
    const [spec, px, info] = await Promise.all([maSpec(env, B, sym), maPrice(env, B, sym), usd ? null : maInfo(env, B)]);
    const price = b.side === "BUY" ? +px.ask : +px.bid;
    // the stop must be on the losing side of the live price, the target on the winning side
    const buy = b.side === "BUY";
    if (buy ? !(sl < price && tp > price) : !(sl > price && tp < price)) { await report(env, email, false, b.side + " " + sym + ": price already past stop/target"); return json({ error: "levels_passed" }, 400); }
    const volume = lotsFor(spec, price, { usd, riskPct: risk, balance: info && info.balance, sl });
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const r = await maTrade(env, B, { actionType: buy ? "ORDER_TYPE_BUY" : "ORDER_TYPE_SELL", symbol: sym, volume, stopLoss: sl, takeProfit: tp, clientId: "BS_" + id });
    const done = ok(r);
    await report(env, email, done, `${b.side} ${sym} ${volume} @${price} ${done ? "" : (r && (r.stringCode || r.message)) || ""}`);
    if (!done) return json({ error: "trade_rejected", detail: r && (r.stringCode || r.message) }, 400);
    return json({ ok: true, id, volume, price, position: r.positionId || r.orderId });
  } catch (e) {
    if (!fromQueue && notReady(e)) return queue(env, email, base, b);
    await report(env, email, false, "error: " + String(e.message || e).slice(0, 100));
    return json({ error: "metaapi_error", detail: String(e.message || "").slice(0, 120) }, 502);
  }
}

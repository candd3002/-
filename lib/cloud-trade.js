// Executes an app signal on a MetaTrader account linked through MetaApi (see metaapi.js).
// Same request shape as the expert-advisor queue: { side: BUY|SELL, sl, tp, risk, usd } or { side: CLOSE, ref }.
import { json } from "./auth.js";
import { saveAccount } from "./account.js";
import { eaState, eaSave, eaSaveRep } from "./ea-bridge.js";
import { dayLimit } from "./ea-auto.js";
import { fixedLot } from "./metaapi.js";
import { maTrade, maPositions, maSymbols, maSpec, maPrice, maInfo, pickSymbol, lotsFor, lossPerLot, lotsForLoss, worstDayLoss } from "./metaapi.js";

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
// After a market fill: the position must carry the stop and the target. If the broker dropped either, they are set
// again; if that fails the position is closed at once. Never a trade left without its stop loss and take profit.
export async function ensureStops(env, B, cid, sl, tp, pid) {
  let ps = []; for (let k = 0; k < 3 && !ps.length; k++) { if (k) await new Promise(r => setTimeout(r, 700)); ps = (await maPositions(env, B)).filter(p => (pid && String(p.id) === String(pid)) || String(p.clientId || p.comment || "") === cid); }
  let bad = 0;
  for (const p of ps) {
    if (+p.stopLoss > 0 && +p.takeProfit > 0) continue;
    let r = null; try { r = await maTrade(env, B, { actionType: "POSITION_MODIFY", positionId: p.id, stopLoss: sl, takeProfit: tp }); } catch (e) {}
    if (!ok(r)) { try { await maTrade(env, B, { actionType: "POSITION_CLOSE_ID", positionId: p.id }); } catch (e) {} bad++; }
  }
  return bad;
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
    if (!["BUY", "SELL", "BUYL", "SELLL"].includes(b.side)) return json({ error: "bad_side" }, 400);
    const sl = +b.sl, tp = +b.tp; if (!(sl > 0) || !(tp > 0)) return json({ error: "bad_levels" }, 400);   // never without stop and target
    const risk = Math.max(0.1, Math.min(parseFloat(env.MAX_RISK_PCT) || 2, +b.risk || 1));
    const riskUsd = Math.max(0, Math.min(parseFloat(env.MAX_RISK_USD) || 300, +b.riskUsd || 0));   // a fixed dollar risk for this trade (stop distance x volume)
    const usd = riskUsd ? 0 : Math.max(0, Math.min(parseFloat(env.MAX_NOTIONAL_USD) || 50000, +b.usd || 0));
    const [spec, px, info] = await Promise.all([maSpec(env, B, sym), maPrice(env, B, sym), usd || riskUsd ? null : maInfo(env, B)]);
    const buy = b.side === "BUY" || b.side === "BUYL";
    const live = buy ? +px.ask : +px.bid;
    if (!(live > 0)) { await report(env, email, false, b.side + " " + sym + ": no price from broker"); return json({ error: "no_broker_price" }, 503); }   // never judge stop/target against a missing price
    // a limit order whose price the market already reached is sent at market (as long as stop and target are still ahead)
    let lim = (b.side === "BUYL" || b.side === "SELLL") && +b.px > 0 && (buy ? +b.px < live : +b.px > live) ? +b.px : 0;
    const price = lim || live;
    // the stop must be on the losing side of the price, the target on the winning side
    if (buy ? !(sl < price && tp > price) : !(sl > price && tp < price)) { await report(env, email, false, b.side + " " + sym + ": price already past stop/target"); return json({ error: "levels_passed" }, 400); }
    let volume, riskReal;
    if (riskUsd) {
      // lot from the broker's own value of this symbol, loss at the stop within 95% of the amount (commission and spread)
      const per = lossPerLot(spec, px, price, sl);
      if (per == null) return json({ error: "no_tick_value" }, 400);
      volume = +b.lot > 0 ? fixedLot(spec, +b.lot) : lotsForLoss(spec, per, riskUsd * 0.95);   // a lot the customer chose: exactly that lot
      if (!volume) return json({ error: "min_lot_risk", minRisk: +(per * (+spec.minVolume || 0.01)).toFixed(2) }, 400);
      riskReal = +(per * volume).toFixed(2);
      // the customer's daily max loss holds for trades sent by hand too
      const dayUsd = a.autoEa && +a.autoEa.dayUsd > 0 ? dayLimit(a.autoEa) : 0;
      if (dayUsd > 0) {
        const st = await eaState(env, email), i = await maInfo(env, B), D = new Date().toISOString().slice(0, 10);
        const eq0 = st.auto && st.auto.day && st.auto.day.d === D ? st.auto.day.eq0 : +i.equity;
        const w = await worstDayLoss(env, B, eq0, +i.equity, {});
        if (w + riskReal > dayUsd + 0.01) return json({ error: "day_limit", worst: Math.round(w), dayUsd }, 400);
      }
    } else {
      volume = lotsFor(spec, price, { usd, riskPct: risk, balance: info && info.balance, sl });
      if (!volume) return json({ error: "min_lot_risk" }, 400);
      riskReal = +(volume * (+spec.contractSize || 1) * Math.abs(price - sl)).toFixed(2);
    }
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const exp = Math.max(600, Math.min(24 * 3600, +b.exp || 6 * 3600));
    const dg = Number.isInteger(+spec.digits) ? +spec.digits : 5, rp = v => +(+v).toFixed(dg);   // the symbol's own digits
    const r = await maTrade(env, B, lim
      ? { actionType: buy ? "ORDER_TYPE_BUY_LIMIT" : "ORDER_TYPE_SELL_LIMIT", symbol: sym, volume, openPrice: rp(lim), stopLoss: rp(sl), takeProfit: rp(tp), comment: "BS_" + id,
          expiration: { type: "ORDER_TIME_SPECIFIED", time: new Date(Date.now() + exp * 1000).toISOString() } }
      : { actionType: buy ? "ORDER_TYPE_BUY" : "ORDER_TYPE_SELL", symbol: sym, volume, stopLoss: rp(sl), takeProfit: rp(tp), comment: "BS_" + id });
    let done = ok(r);
    if (done && !lim && await ensureStops(env, B, "BS_" + id, rp(sl), rp(tp), r && r.positionId)) { done = false; await report(env, email, false, b.side + " " + sym + ": no stop on broker, closed"); return json({ error: "no_stops_closed" }, 400); }
    await report(env, email, done, `${b.side} ${sym} ${volume} @${price} ${done ? "" : (r && (r.stringCode || r.message)) || ""}`);
    if (!done) return json({ error: "trade_rejected", detail: r && (r.stringCode || r.message), code: r && r.numericCode, volume, price, sym }, 400);
    return json({ ok: true, id, volume, price, limit: !!lim, riskUsd: riskReal, position: r.positionId || r.orderId });
  } catch (e) {
    if (!fromQueue && notReady(e)) return queue(env, email, base, b);
    await report(env, email, false, "error: " + String(e.message || e).slice(0, 100));
    return json({ error: "metaapi_error", detail: String(e.message || "").slice(0, 120) }, 502);
  }
}

// Auto-trading for MT5 accounts linked directly (MetaApi cloud, no computer): every app trade on the account
// of a customer who switched it on (demo or real). Called every minute by the alert worker (POST /api/ea/auto-run).
// Same rules as the expert advisor (lib/ea-auto.js): fresh entries only, 3% daily stop, limit/modify/close.
import { getJSON, putJSON } from "./app-store.js";
import { getAccount } from "./account.js";
import { eaState, eaSave } from "./ea-bridge.js";
import { autoStep, fetchSignals } from "./ea-auto.js";
import { maInfo, maPositions, maOrders, maTrade, maSpec, maPrice, lotsFor } from "./metaapi.js";
import { brokerSymbol, report, ok } from "./cloud-trade.js";

export const LIST = "autoea:list";
export async function autoList(env, email, on) {
  const L = await getJSON(env, LIST, []), has = L.includes(email);
  if (on && !has) await putJSON(env, LIST, L.concat([email]).slice(-200));
  if (!on && has) await putJSON(env, LIST, L.filter(x => x !== email));
}
const isCloud = a => !!(a && a.broker && a.broker.via === "cloud" && a.broker.maId && a.broker.status !== "failed");
// anything new for this account? (so MetaApi is only asked when there is work)
const hasWork = (au, orders) => orders.some(o => { const s = au.seen && au.seen[o.id]; return !s ? o.st !== "done" : (s.sent && !s.closed && (o.st === "done" || o.sl !== s.sl || o.tp !== s.tp)); });

export async function runCloudAuto(env, fetchFn) {
  const emails = await getJSON(env, LIST, []), done = [];
  if (!emails.length) return done;
  const orders = await fetchSignals(fetchFn, env);
  for (const email of emails) {
    try {
      const a = await getAccount(env, email);
      if (!a || !a.autoEa || !a.autoEa.on || !isCloud(a)) continue;
      const st = await eaState(env, email); st.auto = Object.assign({}, st.auto || {}, { risk: a.autoEa.risk || 1, riskUsd: a.autoEa.riskUsd || 0, dayUsd: a.autoEa.dayUsd || 0 });
      if (!hasWork(st.auto, orders) && st.auto.day && st.auto.day.d === new Date().toISOString().slice(0, 10)) continue;
      const i = await maInfo(env, a.broker), hb = { eq: +i.equity || 0, bal: +i.balance || 0, srv: a.broker.server };
      const r = autoStep(st.auto, hb, orders, Date.now());
      st.auto.note = r.note;
      await eaSave(env, email, st);                 // marked as sent before executing: never twice
      for (const c of r.cmds) { try { await execCmd(env, email, a, c, hb); } catch (e) { await report(env, email, false, c.side + " " + c.sym + ": " + String(e.message || e).slice(0, 80)); } }
      done.push({ n: r.cmds.length });
    } catch (e) {}
  }
  return done;
}

async function execCmd(env, email, a, c, hb) {
  const B = a.broker, sym = await brokerSymbol(env, a, c.sym);
  if (!sym) { await report(env, email, false, c.sym + ": symbol not offered by broker"); return; }
  const mine = x => String(x.clientId || x.comment || "").includes(c.id);
  if (c.side === "CLOSE" || c.side === "MOD") {
    const [ps, os] = await Promise.all([maPositions(env, B), maOrders(env, B)]); let n = 0;
    for (const p of ps.filter(mine)) { await maTrade(env, B, c.side === "CLOSE" ? { actionType: "POSITION_CLOSE_ID", positionId: p.id } : { actionType: "POSITION_MODIFY", positionId: p.id, stopLoss: c.sl, takeProfit: c.tp }); n++; }
    for (const o of os.filter(mine)) { await maTrade(env, B, c.side === "CLOSE" ? { actionType: "ORDER_CANCEL", orderId: o.id } : { actionType: "ORDER_MODIFY", orderId: o.id, openPrice: o.openPrice, stopLoss: c.sl, takeProfit: c.tp }); n++; }
    if (n) await report(env, email, true, (c.side === "CLOSE" ? "auto close " : "auto stop " + c.sl + " ") + sym);
    return;
  }
  const buy = c.side === "BUY" || c.side === "BUYL", [spec, px] = await Promise.all([maSpec(env, B, sym), maPrice(env, B, sym)]);
  const ask = +px.ask, bid = +px.bid, now = buy ? ask : bid;
  let limit = c.side === "BUYL" || c.side === "SELLL";
  if (limit && (buy ? c.px >= ask : c.px <= bid)) limit = false;       // price already at the entry: market
  const entry = limit ? c.px : now;
  if (buy ? !(c.sl < entry && c.tp > entry) : !(c.sl > entry && c.tp < entry)) { await report(env, email, false, "auto " + c.side + " " + sym + ": price already past stop/target"); return; }
  const volume = c.riskUsd > 0 ? lotsFor(spec, entry, { riskPct: 100, balance: c.riskUsd * 0.95, sl: c.sl }) : lotsFor(spec, entry, { riskPct: c.risk, balance: hb.bal, sl: c.sl });
  // the smallest lot can carry more than the chosen dollar risk on a wide stop: then the trade is skipped, never over-risked
  // (the lot is sized on 95% of the amount, the rest is kept for commission and spread)
  if (c.riskUsd > 0) { const real = volume * Math.abs(entry - c.sl) * (+spec.contractSize || 1); if (real > c.riskUsd + 0.01) { await report(env, email, false, "auto " + c.side + " " + sym + ": min lot risk " + real.toFixed(0) + "$ > " + c.riskUsd + "$"); return; } }
  const t = { actionType: limit ? (buy ? "ORDER_TYPE_BUY_LIMIT" : "ORDER_TYPE_SELL_LIMIT") : (buy ? "ORDER_TYPE_BUY" : "ORDER_TYPE_SELL"), symbol: sym, volume, stopLoss: c.sl, takeProfit: c.tp, clientId: "BS_" + c.id };
  if (limit) t.openPrice = c.px;
  const r = await maTrade(env, B, t), d = ok(r);
  await report(env, email, d, `auto ${limit ? (buy ? "BUY LIMIT" : "SELL LIMIT") : (buy ? "BUY" : "SELL")} ${sym} ${volume} @${entry}${d ? "" : " " + ((r && (r.stringCode || r.message)) || "")}`);
}

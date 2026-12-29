// Auto-trading for MT5 accounts linked directly (MetaApi cloud, no computer): every app trade on the account
// of a customer who switched it on (demo or real). Called every minute by the alert worker (POST /api/ea/auto-run).
// Same rules as the expert advisor (lib/ea-auto.js): fresh entries only, 3% daily stop, limit/modify/close.
import { getJSON, putJSON } from "./app-store.js";
import { getAccount } from "./account.js";
import { eaState, eaSave } from "./ea-bridge.js";
import { autoStep, fetchSignals, dayLimit, waitOver } from "./ea-auto.js";
import { maInfo, maPositions, maOrders, maTrade, maSpec, maPrice, lotsFor, lossPerLot, lotsForLoss, worstDayLoss, fixedLot } from "./metaapi.js";
import { brokerSymbol, report, ok, ensureStops } from "./cloud-trade.js";

export const LIST = "autoea:list";
export async function autoList(env, email, on) {
  const L = await getJSON(env, LIST, []), has = L.includes(email);
  if (on && !has) await putJSON(env, LIST, L.concat([email]).slice(-200));
  if (!on && has) await putJSON(env, LIST, L.filter(x => x !== email));
}
const isCloud = a => !!(a && a.broker && a.broker.via === "cloud" && a.broker.maId && a.broker.status !== "failed");
// The link to the broker was down for a moment (or the answer never came): worth another try in the next run.
const lost = e => !(e && e.status) || e.status >= 500 || e.status === 429 || /it seems like you are trying|not connected|not deployed|synchroniz|timeout/i.test(String(e.message || "") + JSON.stringify(e.body || {}));
const TRIES = 10;
// An order that failed is not forgotten: its record goes back so autoStep sends it again. -> true when it will be tried again
function again(au, c, e) {
  const m = au.seen[c.id], re = au.re = au.re || {}, k = c.id + c.side, n = (re[k] = (re[k] || 0) + 1);
  for (const x of Object.keys(re).slice(0, -60)) delete re[x];
  if (!m || n > (lost(e) ? TRIES : 2)) return false;
  if (c.side === "CLOSE" || c.side === "CANCEL") { if (m.closed) m.closed = 0; else m.w = 1; return true; }
  if (c.side === "MOD") { m.sl = null; return true; }
  if (!lost(e)) return false;                         // an entry the broker refused is not sent again
  delete au.seen[c.id]; return true;                  // autoStep still refuses it when it has become too late
}
// anything new for this account? (so MetaApi is only asked when there is work)
const hasWork = (au, orders) => orders.some(o => { const s = au.seen && au.seen[o.id]; return !s ? o.st !== "done" : (s.sent && !s.closed && (o.st === "done" || o.sl !== s.sl || o.tp !== s.tp || waitOver(o, s, Date.now()))); });

export async function runCloudAuto(env, fetchFn) {
  const emails = await getJSON(env, LIST, []), done = [];
  if (!emails.length) return done;
  const orders = await fetchSignals(fetchFn, env);
  for (const email of emails) {
    try {
      const a = await getAccount(env, email);
      if (!a || !a.autoEa || !a.autoEa.on || !isCloud(a)) continue;
      const st = await eaState(env, email); st.auto = Object.assign({}, st.auto || {}, { risk: a.autoEa.risk || 1, riskUsd: a.autoEa.riskUsd || 0, lot: +a.autoEa.lot || 0, dayUsd: dayLimit(a.autoEa) });
      if (!hasWork(st.auto, orders) && st.auto.day && st.auto.day.d === new Date().toISOString().slice(0, 10)) continue;
      const i = await maInfo(env, a.broker), hb = { eq: +i.equity || 0, bal: +i.balance || 0, srv: a.broker.server };
      const r = autoStep(st.auto, hb, orders, Date.now(), { real: true });
      st.auto.note = r.note; hb.eq0 = st.auto.day && st.auto.day.eq0;
      await eaSave(env, email, st);                 // marked as sent before executing: never twice
      for (const k of r.skips) await report(env, email, false, `auto ${k.d > 0 ? "BUY" : "SELL"} ${k.sym}: ${k.why}`);
      let undo = false;   // the order's record changed: nothing at the broker (its amount is free again for the day), or waiting at a limit
      for (const c of r.cmds) { try { const x = await execCmd(env, email, a, Object.assign({ at: (orders.find(o => o.id === c.id) || {}).at }, c), hb, (st.auto.re || {})[c.id + c.side]), m = st.auto.seen[c.id];
        if (st.auto.re && st.auto.re[c.id + c.side]) { delete st.auto.re[c.id + c.side]; undo = true; }
        if (x === "wait" && m) { m.w = Date.now(); undo = true; } else if (x === "again") { delete st.auto.seen[c.id]; undo = true; } else if (x === "none" && m) { m.sent = 0; m.r = 0; undo = true; } } catch (e) { const more = again(st.auto, c, e), n = st.auto.re[c.id + c.side]; undo = true;
        // told once when it starts and once if it is given up, not every minute
        if (n === 1 || !more) await report(env, email, false, c.side + " " + c.sym + ": " + (lost(e) ? "broker link down" : String(e.message || e).replace(/\s*\([0-9a-f]{20,}\)/, "").slice(0, 80)) + (more ? ", retrying" : ", gave up")); } }
      if (undo) await eaSave(env, email, st);
      done.push({ n: r.cmds.length });
    } catch (e) {}
  }
  return done;
}

// The broker's price now. It can be missing or half empty for a market the account has not watched lately, so it is asked
// for a few times (and the subscription is kept). null: still no price.
async function livePrice(env, B, sym) {
  for (let k = 0; k < 4; k++) { if (k) await new Promise(r => setTimeout(r, env.PRICE_WAIT != null ? +env.PRICE_WAIT : 1500));
    try { const px = await maPrice(env, B, sym); if (px && +px.bid > 0 && +px.ask > 0) return px; } catch (e) {} }
  return null;
}
// -> "none": nothing of this order is at the broker; "wait": a market signal placed as a limit; "again": no price yet, may be tried in the next run
async function execCmd(env, email, a, c, hb, tried) {
  const B = a.broker, sym = await brokerSymbol(env, a, c.sym);
  if (!sym) { await report(env, email, false, c.sym + ": symbol not offered by broker"); return "none"; }
  const mine = x => String(x.clientId || x.comment || "").includes(c.id);
  if (c.side === "CANCEL") {   // only the waiting order; a position it already opened is left to its stop and target
    let n = 0; for (const o of (await maOrders(env, B)).filter(mine)) { const r = await maTrade(env, B, { actionType: "ORDER_CANCEL", orderId: o.id }); if (!ok(r)) throw new Error((r && (r.stringCode || r.message)) || "cancel failed"); n++; }
    if (n) { await report(env, email, true, "auto cancel " + sym + ": price did not come back"); return "none"; }
    return;
  }
  const must = r => { if (!ok(r)) { const e = new Error((r && (r.stringCode || r.message)) || "refused"); e.status = 400; throw e; } };
  if (c.side === "CLOSE" || c.side === "MOD") {
    const [ps, os] = await Promise.all([maPositions(env, B), maOrders(env, B)]); let n = 0;
    for (const p of ps.filter(mine)) { must(await maTrade(env, B, c.side === "CLOSE" ? { actionType: "POSITION_CLOSE_ID", positionId: p.id } : { actionType: "POSITION_MODIFY", positionId: p.id, stopLoss: c.sl, takeProfit: c.tp })); n++; }
    for (const o of os.filter(mine)) { must(await maTrade(env, B, c.side === "CLOSE" ? { actionType: "ORDER_CANCEL", orderId: o.id } : { actionType: "ORDER_MODIFY", orderId: o.id, openPrice: o.openPrice, stopLoss: c.sl, takeProfit: c.tp })); n++; }
    if (n) await report(env, email, true, (c.side === "CLOSE" ? "auto close " : "auto stop " + c.sl + " ") + sym);
    return;
  }
  // sent before and no answer came back: if the broker has it after all, it is not sent twice
  if (tried) { const [ps, os] = await Promise.all([maPositions(env, B), maOrders(env, B)]), w = os.some(mine); if (w || ps.some(mine)) { await report(env, email, true, `auto ${/^BUY/.test(c.side) ? "BUY" : "SELL"}${w ? " LIMIT" : ""} ${sym}`); return w && c.en > 0 ? "wait" : undefined; } }
  if (!(+c.sl > 0) || !(+c.tp > 0)) { await report(env, email, false, "auto " + c.side + " " + sym + ": no stop/target"); return "none"; }   // never without stop and target
  const buy = c.side === "BUY" || c.side === "BUYL", [spec, px] = await Promise.all([maSpec(env, B, sym), livePrice(env, B, sym)]);
  // no price from the broker is not "past the stop": the next run (a minute later) asks again while the entry is still fresh
  if (!px) { const again = Date.now() - (c.at || 0) < 2 * 60e3; if (!again) await report(env, email, false, "auto " + c.side + " " + sym + ": no price from broker"); return again ? "again" : "none"; }
  const ask = +px.ask, bid = +px.bid, now = buy ? ask : bid;
  let limit = c.side === "BUYL" || c.side === "SELLL";
  if (limit && (buy ? c.px >= ask : c.px <= bid)) limit = false;       // price already at the entry: market
  // "market now", but the price has already run away from the signal: wait at the signal's own entry instead of chasing it
  const away = !limit && (c.side === "BUY" || c.side === "SELL") && c.px > 0 && c.en > 0 && (buy ? now > c.px : now < c.px);
  if (away) limit = true;
  const at = away ? c.en : c.px, entry = limit ? at : now;
  if (buy ? !(c.sl < entry && c.tp > entry) : !(c.sl > entry && c.tp < entry)) { await report(env, email, false, "auto " + c.side + " " + sym + ": price already past stop/target @" + entry); return "none"; }
  // lot from the broker's own value of this symbol: the loss at the stop is at most 95% of the amount (the rest covers
  // commission and spread). Gold, euro, indices and crypto each get their own lot for the same dollar risk.
  let volume;
  if (c.riskUsd > 0 || c.lot > 0) {
    const per = lossPerLot(spec, px, entry, c.sl);
    if (per == null) { await report(env, email, false, "auto " + c.side + " " + sym + ": no tick value"); return "none"; }
    volume = c.lot > 0 ? fixedLot(spec, c.lot) : lotsForLoss(spec, per, c.riskUsd * 0.95);   // the customer's own lot, else from the dollar risk
    if (!volume) { await report(env, email, false, "auto " + c.side + " " + sym + ": min lot risk " + (per * (+spec.minVolume || 0.01)).toFixed(0) + "$ > " + c.riskUsd + "$"); return "none"; }
    // the daily max loss is checked on the real account (every open trade and waiting order to its stop, the app's or not)
    // (trades opened in this same minute are added again in case the broker list has not caught up: never under-counted)
    const dayUsd = a.autoEa ? dayLimit(a.autoEa) : 0;
    if (dayUsd > 0) { const w = await worstDayLoss(env, B, hb.eq0, hb.eq, {}) + (hb.added || 0), add = per * volume;
      if (w + add > dayUsd + 0.01) { await report(env, email, false, "auto " + c.side + " " + sym + ": day limit " + Math.round(w + add) + "$ > " + dayUsd + "$"); return "none"; }
      hb.added = (hb.added || 0) + add; }
  } else { volume = lotsFor(spec, entry, { riskPct: c.risk, balance: hb.bal, sl: c.sl }); if (!volume) { await report(env, email, false, "auto " + c.side + " " + sym + ": smallest lot over the risk"); return "none"; } }
  // prices to the symbol's own digits, volume to its step (the broker refuses anything else)
  const dg = Number.isInteger(+spec.digits) ? +spec.digits : 5, rp = v => +(+v).toFixed(dg);
  const t = { actionType: limit ? (buy ? "ORDER_TYPE_BUY_LIMIT" : "ORDER_TYPE_SELL_LIMIT") : (buy ? "ORDER_TYPE_BUY" : "ORDER_TYPE_SELL"), symbol: sym, volume: +(+volume).toFixed(6), stopLoss: rp(c.sl), takeProfit: rp(c.tp), comment: "BS_" + c.id };
  if (limit) t.openPrice = rp(at);
  const r = await maTrade(env, B, t); let d = ok(r);
  if (!d && /RETCODE_(CONNECTION|TIMEOUT)/.test(String(r && r.stringCode || ""))) throw new Error(r.stringCode);   // no link between the terminal and the broker: tried again
  if (d && !limit && await ensureStops(env, B, t.comment, t.stopLoss, t.takeProfit, r && r.positionId)) { await report(env, email, false, "auto " + c.side + " " + sym + ": no stop on broker, closed"); return; }
  await report(env, email, d, `auto ${limit ? (buy ? "BUY LIMIT" : "SELL LIMIT") : (buy ? "BUY" : "SELL")} ${sym} ${volume} @${entry}${c.riskUsd > 0 ? " risk " + Math.round(lossPerLot(spec, px, entry, c.sl) * volume) + "$" : ""}${d ? "" : " " + ((r && (r.stringCode || r.message)) || "")}${away ? " price moved " + rp(c.en) + ">" + now : ""}`);
  return away && d ? "wait" : undefined;
}

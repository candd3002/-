// GET /api/trade/ea  -> MT5 expert-advisor link status for the app: connected, account figures, last reports.
import { json, readSession } from "../../../lib/auth.js";
import { getAccount, saveAccount } from "../../../lib/account.js";
import { eaState, eaSave, eaConnected, newEaToken } from "../../../lib/ea-bridge.js";
import { maInfo, maPositions, maOrders, maState, maFind, maDeploy, maPrice } from "../../../lib/metaapi.js";
import { flushCloud, cloudSignal, report, brokerSymbol } from "../../../lib/cloud-trade.js";
import { oandaInfo } from "../../../lib/oanda.js";
import { loadKeys } from "../../../lib/broker-real.js";
import { getJSON } from "../../../lib/app-store.js";
import { autoList } from "../../../lib/cloud-auto.js";
import { dayLimit, setDayLimit } from "../../../lib/ea-auto.js";
// The broker's real prices for the app's own trades, by the app's order id: { id: price }.
const byId = l => { const o = {}; for (const x of l || []) { const m = /^BS_(\w+)/.exec(x.clientId || x.comment || ""); if (m && +x.openPrice > 0) o[m[1]] = +x.openPrice; } return o; };
const eaFills = rep => { const o = {}; for (const r of rep || []) if (r.ok && r.id && +r.price > 0 && /^(market )?[\d.]+ lots$/.test(r.msg || "") && !o[r.id]) o[r.id] = +r.price; return o; };
export async function onRequest(ctx) {
  try { return await handle(ctx); } catch (e) { return json({ error: "server_error", detail: String(e && e.message || e).slice(0, 200) }, 500); }
}
async function handle({ request, env }) {
  const s = await readSession(request, env);
  if (!s) return json({ error: "signed_out" }, 401);
  if (!env.AUTH_KV) return json({ error: "no_kv" }, 503);
  const a = await getAccount(env, s.email);
  // POST {autoEa:{on,dayUsd,riskUsd}}: auto-trading of every app trade on the linked MT5 account (cloud link or expert advisor v2)
  if (request.method === "POST") {
    let b = {}; try { b = await request.json(); } catch (e) {}
    if (a && b.test === "XAU") return testTrade(env, s.email, a);
    if (!a || !b.autoEa) return json({ error: "bad_request" }, 400);
    const risk = [0.5, 1, 2].includes(+b.autoEa.risk) ? +b.autoEa.risk : 1;
    const cap = parseFloat(env.MAX_RISK_USD) || 300, dayUsd = Math.round(Math.max(5, Math.min(cap * 3, +b.autoEa.dayUsd || 70)));
    const riskUsd = Math.round(Math.max(1, Math.min(cap, dayUsd, +b.autoEa.riskUsd || dayUsd / 3)));
    const lot = [0, 0.01, 0.02, 0.03, 0.05, 0.1, 0.2, 0.3, 0.5, 1].includes(+b.autoEa.lot) ? +b.autoEa.lot : (+(a.autoEa && a.autoEa.lot) || 0);
    a.autoEa = Object.assign({ on: !!b.autoEa.on, risk, dayUsd, riskUsd, lot, at: Date.now() }, setDayLimit(a.autoEa, dayUsd)); await saveAccount(env, a); await autoList(env, s.email, a.autoEa.on);
    return json({ ok: true, autoEa: Object.assign({}, a.autoEa, { today: dayLimit(a.autoEa) }) });
  }
  if (a && a.broker && a.broker.via === "oanda") {
    const st = await eaState(env, s.email), k = await loadKeys(env, s.email);
    try { const i = await oandaInfo(a.broker, k && k.key); return json({ ok: true, cloud: true, oanda: true, connected: true, hb: Object.assign({ t: Date.now() }, i), reports: (st.rep || []).slice(0, 10), token: null }); }
    catch (e) { return json({ ok: true, cloud: true, oanda: true, connected: false, error: e.status === 401 ? "key_rejected" : "oanda_error", reports: (st.rep || []).slice(0, 10), token: null }); }
  }
  if (!a || !a.broker || !["mt5", "mt4"].includes(a.broker.provider)) return json({ error: "no_mt_account" }, 400);
  // direct (cloud) link: live figures from MetaApi
  if (a.broker.via === "cloud") {
    let st = await eaState(env, s.email);
    if (a.broker.status === "failed" && !a.broker.maId) {
      // an account the customer added at MetaApi themselves (or a late setup) fixes a failed link
      let m = null; try { m = await maFind(env, a.broker.login, a.broker.server); } catch (e) {}
      if (m && m.id) { a.broker.maId = m.id; a.broker.region = m.region; a.broker.status = "connecting"; delete a.broker.error; await saveAccount(env, a); }
    }
    if (a.broker.status === "failed") return json({ ok: true, cloud: true, autoEa: Object.assign({ on: false }, a.autoEa, { today: dayLimit(a.autoEa) }), demo: /demo/i.test(a.broker.server || ""), connected: false, error: a.broker.error || "metaapi_error", reports: (st.rep || []).slice(0, 10), token: null });
    if (!a.broker.maId) {
      // the background setup may have been cut short: pick the account up from MetaApi by login + server
      let m = null; try { m = await maFind(env, a.broker.login, a.broker.server); } catch (e) {}
      if (m && m.id) { a.broker.maId = m.id; a.broker.region = m.region; await saveAccount(env, a); }
      else {
        const since = Date.now() - (parseInt(a.broker.linkId, 36) || a.broker.linkedAt || Date.now());
        if (since > 10 * 60000) { a.broker.status = "failed"; a.broker.error = "metaapi_slow"; await saveAccount(env, a); return json({ ok: true, cloud: true, autoEa: Object.assign({ on: false }, a.autoEa, { today: dayLimit(a.autoEa) }), demo: /demo/i.test(a.broker.server || ""), connected: false, error: "metaapi_slow", reports: (st.rep || []).slice(0, 10), token: null }); }
        return json({ ok: true, cloud: true, autoEa: Object.assign({ on: false }, a.autoEa, { today: dayLimit(a.autoEa) }), demo: /demo/i.test(a.broker.server || ""), connected: false, state: "linking", queued: (st.cq || []).length, reports: (st.rep || []).slice(0, 10), token: null });
      }
    }
    try {
      const [i, p, w] = await Promise.all([maInfo(env, a.broker), maPositions(env, a.broker), maOrders(env, a.broker).catch(() => [])]);
      if (a.broker.status !== "active") { a.broker.status = "active"; await saveAccount(env, a); }
      if ((st.cq || []).length) { await flushCloud(env, s.email, a); st = await eaState(env, s.email); }
      return json({ ok: true, cloud: true, connected: true, autoEa: Object.assign({ on: false, risk: 1 }, a.autoEa, { today: dayLimit(a.autoEa) }), demo: /demo/i.test(a.broker.server || ""), autoNote: (st.auto && st.auto.note) || "", hb: { t: Date.now(), bal: i.balance, eq: i.equity, cur: i.currency, lev: i.leverage, pos: p.filter(x => /^(BS_|BaqerSniper)/.test(x.clientId || x.comment || "") || x.magic === 20260).length }, fills: byId(p), waits: byId(w), queued: 0, reports: (st.rep || []).slice(0, 10), token: null });
    } catch (e) {
      let state = "", m = {}; try { m = await maState(env, a.broker.maId); state = (m.state || "") + "/" + (m.connectionStatus || ""); } catch (x) {}
      if (m.state === "UNDEPLOYED") await maDeploy(env, a.broker.maId);
      if (/E_AUTH|E_SRV_NOT_FOUND/.test(JSON.stringify(m.error || m.lastError || "")) || m.connectionStatus === "DISCONNECTED_FROM_BROKER" && Date.now() - (a.broker.linkedAt || 0) > 5 * 60000) {
        a.broker.status = "failed"; a.broker.error = /SRV/.test(JSON.stringify(m)) ? "bad_server" : "bad_credentials"; await saveAccount(env, a);
        return json({ ok: true, cloud: true, autoEa: Object.assign({ on: false }, a.autoEa, { today: dayLimit(a.autoEa) }), demo: /demo/i.test(a.broker.server || ""), connected: false, error: a.broker.error, state, reports: (st.rep || []).slice(0, 10), token: null });
      }
      return json({ ok: true, cloud: true, autoEa: Object.assign({ on: false }, a.autoEa, { today: dayLimit(a.autoEa) }), demo: /demo/i.test(a.broker.server || ""), connected: false, state, reports: (st.rep || []).slice(0, 10), token: null });
    }
  }
  // accounts linked before the free link existed have no token yet
  if (!a.broker.eaToken && a.broker.provider === "mt5") { a.broker.eaToken = await newEaToken(env, s.email); a.broker.status = "waiting_ea"; await saveAccount(env, a); }
  const st = await eaState(env, s.email);
  if (a.broker.via === "host") {
    const hs = await getJSON(env, "host:status", {}), state = ((hs.acc || {})[a.broker.login + "@" + a.broker.server]) || "starting";
    const conn = eaConnected(st);
    if (conn && a.broker.status !== "active") { a.broker.status = "active"; await saveAccount(env, a); }
    return json({ ok: true, cloud: true, host: true, connected: conn, hb: st.hb, fills: eaFills(st.rep), state: conn ? "running" : state, error: /login_failed|bad_password|failed/.test(state) ? (state === "login_failed" ? "bad_credentials" : "host_error") : undefined, hostOnline: !!hs.seen && Date.now() - hs.seen < 120000, reports: (st.rep || []).slice(0, 10), token: null });
  }
  return json({ ok: true, connected: eaConnected(st), hb: st.hb, fills: eaFills(st.rep), autoEa: Object.assign({ on: false, risk: 1 }, a.autoEa, { today: dayLimit(a.autoEa) }), demo: !!(st.hb && /demo/i.test(st.hb.srv || "")), autoNote: (st.auto && st.auto.note) || "", queued: (st.q || []).filter(o => (o.t || 0) > (st.cur || 0)).length, reports: (st.rep || []).slice(0, 30), token: a.broker.eaToken || null });
}

// POST {test:"XAU"}: one gold test trade on the linked MT5 account, through the same lot code as auto-trading:
// market buy, stop and target 5$ away, the customer's own auto-trading risk per trade. Checks the lot before real trades.
async function testTrade(env, email, a) {
  if (!a.broker || !["mt5", "mt4"].includes(a.broker.provider)) return json({ error: "no_mt_account" }, 400);
  const riskUsd = Math.max(1, Math.min(parseFloat(env.MAX_RISK_USD) || 300, +(a.autoEa && a.autoEa.riskUsd) || 5)), lot = +(a.autoEa && a.autoEa.lot) || 0;
  let px = 0;
  // the broker's own price on the cloud link (another feed can be a few dollars apart), else the market feed
  if (a.broker.via === "cloud") { try { const sym = await brokerSymbol(env, a, "XAUUSD"); const q = sym && await maPrice(env, a.broker, sym); px = +(q && q.ask) || 0; } catch (e) {} }
  if (!(px > 0)) { try { const r = await fetch("https://biquote.io/api/XAUUSD/ohlc?interval=1m&limit=2", { cache: "no-store" }); const j = await r.json(); px = +((j.bars || [])[0] || {}).close || 0; } catch (e) {} }
  if (!(px > 0)) return json({ error: "no_price" }, 503);
  const sl = +(px - 5).toFixed(2), tp = +(px + 5).toFixed(2);
  if (a.broker.via === "cloud") { const r = await cloudSignal(env, email, a, "XAUUSD", { side: "BUY", sl, tp, riskUsd, lot }); const j = await r.json(); return json(Object.assign({ test: true, riskAsked: riskUsd, stopUsd: 5 }, j), r.status); }
  const st = await eaState(env, email), bal = +(st.hb && st.hb.bal) || 0;
  if (!eaConnected(st) || !(bal > 0)) return json({ error: "ea_offline" }, 400);
  const risk = +Math.max(0.1, Math.min(20, riskUsd / bal * 100)).toFixed(2), id = "T" + Date.now().toString(36);
  const t = Math.max(Date.now(), ...(st.q || []).map(o => (o.t || 0) + 1), (st.cur || 0) + 1);
  st.q = (st.q || []).concat([Object.assign({ id, sym: "XAUUSD", side: "BUY", risk, sl, tp, usd: 0, t }, lot ? { lot } : {})]).slice(-30);
  await eaSave(env, email, st);
  await report(env, email, true, "TEST BUY XAUUSD queued, risk " + riskUsd + "$ stop 5$");
  return json({ ok: true, test: true, queued: true, id, riskAsked: riskUsd, stopUsd: 5 });
}

// GET /api/trade/ea  -> MT5 expert-advisor link status for the app: connected, account figures, last reports.
import { json, readSession } from "../../../lib/auth.js";
import { getAccount, saveAccount } from "../../../lib/account.js";
import { eaState, eaConnected, newEaToken } from "../../../lib/ea-bridge.js";
import { maInfo, maPositions, maState, maFind, maDeploy } from "../../../lib/metaapi.js";
import { flushCloud } from "../../../lib/cloud-trade.js";
import { oandaInfo } from "../../../lib/oanda.js";
import { loadKeys } from "../../../lib/broker-real.js";
import { getJSON } from "../../../lib/app-store.js";
import { autoList } from "../../../lib/cloud-auto.js";
import { dayLimit, setDayLimit } from "../../../lib/ea-auto.js";
export async function onRequest({ request, env }) {
  const s = await readSession(request, env);
  if (!s) return json({ error: "signed_out" }, 401);
  if (!env.AUTH_KV) return json({ error: "no_kv" }, 503);
  const a = await getAccount(env, s.email);
  // POST {autoEa:{on,dayUsd,riskUsd}}: auto-trading of every app trade on the linked MT5 account (cloud link or expert advisor v2)
  if (request.method === "POST") {
    let b = {}; try { b = await request.json(); } catch (e) {}
    if (!a || !b.autoEa) return json({ error: "bad_request" }, 400);
    const risk = [0.5, 1, 2].includes(+b.autoEa.risk) ? +b.autoEa.risk : 1;
    const cap = parseFloat(env.MAX_RISK_USD) || 300, dayUsd = Math.round(Math.max(5, Math.min(cap * 3, +b.autoEa.dayUsd || 70)));
    const riskUsd = Math.round(Math.max(1, Math.min(cap, dayUsd, +b.autoEa.riskUsd || dayUsd / 3)));
    a.autoEa = Object.assign({ on: !!b.autoEa.on, risk, dayUsd, riskUsd, at: Date.now() }, setDayLimit(a.autoEa, dayUsd)); await saveAccount(env, a); await autoList(env, s.email, a.autoEa.on);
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
      const [i, p] = await Promise.all([maInfo(env, a.broker), maPositions(env, a.broker)]);
      if (a.broker.status !== "active") { a.broker.status = "active"; await saveAccount(env, a); }
      if ((st.cq || []).length) { await flushCloud(env, s.email, a); st = await eaState(env, s.email); }
      return json({ ok: true, cloud: true, connected: true, autoEa: Object.assign({ on: false, risk: 1 }, a.autoEa, { today: dayLimit(a.autoEa) }), demo: /demo/i.test(a.broker.server || ""), autoNote: (st.auto && st.auto.note) || "", hb: { t: Date.now(), bal: i.balance, eq: i.equity, cur: i.currency, lev: i.leverage, pos: p.filter(x => /^(BS_|BaqerSniper)/.test(x.clientId || x.comment || "") || x.magic === 20260).length }, queued: 0, reports: (st.rep || []).slice(0, 10), token: null });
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
    return json({ ok: true, cloud: true, host: true, connected: conn, hb: st.hb, state: conn ? "running" : state, error: /login_failed|bad_password|failed/.test(state) ? (state === "login_failed" ? "bad_credentials" : "host_error") : undefined, hostOnline: !!hs.seen && Date.now() - hs.seen < 120000, reports: (st.rep || []).slice(0, 10), token: null });
  }
  return json({ ok: true, connected: eaConnected(st), hb: st.hb, autoEa: Object.assign({ on: false, risk: 1 }, a.autoEa, { today: dayLimit(a.autoEa) }), demo: !!(st.hb && /demo/i.test(st.hb.srv || "")), autoNote: (st.auto && st.auto.note) || "", queued: (st.q || []).filter(o => (o.t || 0) > (st.cur || 0)).length, reports: (st.rep || []).slice(0, 30), token: a.broker.eaToken || null });
}

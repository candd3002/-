// GET /api/trade/ea  -> MT5 expert-advisor link status for the app: connected, account figures, last reports.
import { json, readSession } from "../../../lib/auth.js";
import { getAccount, saveAccount } from "../../../lib/account.js";
import { eaState, eaConnected, newEaToken } from "../../../lib/ea-bridge.js";
import { maInfo, maPositions, maState } from "../../../lib/metaapi.js";
import { flushCloud } from "../../../lib/cloud-trade.js";
export async function onRequest({ request, env }) {
  const s = await readSession(request, env);
  if (!s) return json({ error: "signed_out" }, 401);
  if (!env.AUTH_KV) return json({ error: "no_kv" }, 503);
  const a = await getAccount(env, s.email);
  if (!a || !a.broker || !["mt5", "mt4"].includes(a.broker.provider)) return json({ error: "no_mt_account" }, 400);
  // direct (cloud) link: live figures from MetaApi
  if (a.broker.via === "cloud") {
    let st = await eaState(env, s.email);
    if (a.broker.status === "failed") return json({ ok: true, cloud: true, connected: false, error: a.broker.error || "metaapi_error", reports: (st.rep || []).slice(0, 10), token: null });
    if (!a.broker.maId) return json({ ok: true, cloud: true, connected: false, state: "linking", queued: (st.cq || []).length, reports: (st.rep || []).slice(0, 10), token: null });
    try {
      const [i, p] = await Promise.all([maInfo(env, a.broker), maPositions(env, a.broker)]);
      if (a.broker.status !== "active") { a.broker.status = "active"; await saveAccount(env, a); }
      if ((st.cq || []).length) { await flushCloud(env, s.email, a); st = await eaState(env, s.email); }
      return json({ ok: true, cloud: true, connected: true, hb: { t: Date.now(), bal: i.balance, eq: i.equity, cur: i.currency, lev: i.leverage, pos: p.filter(x => /^(BS_|BaqerSniper)/.test(x.clientId || x.comment || "") || x.magic === 20260).length }, queued: 0, reports: (st.rep || []).slice(0, 10), token: null });
    } catch (e) {
      let state = ""; try { const m = await maState(env, a.broker.maId); state = (m.state || "") + "/" + (m.connectionStatus || ""); } catch (x) {}
      return json({ ok: true, cloud: true, connected: false, state, reports: (st.rep || []).slice(0, 10), token: null });
    }
  }
  // accounts linked before the free link existed have no token yet
  if (!a.broker.eaToken && a.broker.provider === "mt5") { a.broker.eaToken = await newEaToken(env, s.email); a.broker.status = "waiting_ea"; await saveAccount(env, a); }
  const st = await eaState(env, s.email);
  return json({ ok: true, connected: eaConnected(st), hb: st.hb, queued: (st.q || []).length, reports: (st.rep || []).slice(0, 10), token: a.broker.eaToken || null });
}

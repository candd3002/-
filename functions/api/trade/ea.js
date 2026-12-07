// GET /api/trade/ea  -> MT5 expert-advisor link status for the app: connected, account figures, last reports.
import { json, readSession } from "../../../lib/auth.js";
import { getAccount } from "../../../lib/account.js";
import { eaState, eaConnected } from "../../../lib/ea-bridge.js";
export async function onRequest({ request, env }) {
  const s = await readSession(request, env);
  if (!s) return json({ error: "signed_out" }, 401);
  if (!env.AUTH_KV) return json({ error: "no_kv" }, 503);
  const a = await getAccount(env, s.email);
  if (!a || !a.broker || !["mt5", "mt4"].includes(a.broker.provider)) return json({ error: "no_mt_account" }, 400);
  const st = await eaState(env, s.email);
  return json({ ok: true, connected: eaConnected(st), hb: st.hb, queued: (st.q || []).length, reports: (st.rep || []).slice(0, 10), token: a.broker.eaToken || null });
}

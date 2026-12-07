// POST /api/trade/signal { asset, side: "BUY"|"SELL", sl, tp, risk }  -> queued for the customer's MT5 expert advisor.
import { json, readSession } from "../../../lib/auth.js";
import { getAccount } from "../../../lib/account.js";
import { eaState, eaSave, EA_SYMBOLS } from "../../../lib/ea-bridge.js";
export async function onRequestPost({ request, env }) {
  const s = await readSession(request, env);
  if (!s) return json({ error: "signed_out" }, 401);
  if (!env.AUTH_KV) return json({ error: "no_kv" }, 503);
  let b; try { b = await request.json(); } catch (e) { return json({ error: "bad_json" }, 400); }
  const a = await getAccount(env, s.email);
  if (!a || !a.broker || !["mt5", "mt4"].includes(a.broker.provider)) return json({ error: "no_mt_account" }, 400);
  const sym = EA_SYMBOLS[b && b.asset]; if (!sym) return json({ error: "bad_asset" }, 400);
  if (b.side !== "BUY" && b.side !== "SELL") return json({ error: "bad_side" }, 400);
  const sl = +b.sl, tp = +b.tp, risk = Math.max(0.1, Math.min(parseFloat(env.MAX_RISK_PCT) || 2, +b.risk || 1));
  if (!(sl > 0) || !(tp > 0)) return json({ error: "bad_levels" }, 400);
  const st = await eaState(env, s.email);
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  st.q = (st.q || []).concat([{ id, sym, side: b.side, risk: +risk.toFixed(2), sl, tp, t: Date.now() }]).slice(-20);
  await eaSave(env, s.email, st);
  return json({ ok: true, id, queued: st.q.length });
}
export function onRequest() { return json({ error: "POST only" }, 405); }

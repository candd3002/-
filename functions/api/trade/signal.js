// POST /api/trade/signal { asset, side: "BUY"|"SELL", sl, tp, risk, usd? } or { asset, side: "CLOSE", ref }  -> queued for the customer's MT5 expert advisor.
import { json, readSession } from "../../../lib/auth.js";
import { getAccount } from "../../../lib/account.js";
import { eaState, eaSave, EA_SYMBOLS } from "../../../lib/ea-bridge.js";
import { cloudSignal } from "../../../lib/cloud-trade.js";
import { oandaSignal } from "../../../lib/oanda.js";
import { loadKeys } from "../../../lib/broker-real.js";
// strictly increasing times: the EA receives every order whose time is past its delivery cursor
const nextT = st => Math.max(Date.now(), ...(st.q || []).map(o => (o.t || 0) + 1), (st.cur || 0) + 1);
export async function onRequestPost({ request, env }) {
  const s = await readSession(request, env);
  if (!s) return json({ error: "signed_out" }, 401);
  if (!env.AUTH_KV) return json({ error: "no_kv" }, 503);
  let b; try { b = await request.json(); } catch (e) { return json({ error: "bad_json" }, 400); }
  const a = await getAccount(env, s.email);
  if (a && a.broker && a.broker.via === "oanda") { const k = await loadKeys(env, s.email); if (!k) return json({ error: "no_real_account" }, 400); return oandaSignal(env, s.email, a.broker, k.key, b && b.asset, b || {}); }
  if (!a || !a.broker || !["mt5", "mt4"].includes(a.broker.provider)) return json({ error: "no_mt_account" }, 400);
  const sym = EA_SYMBOLS[b && b.asset]; if (!sym) return json({ error: "bad_asset" }, 400);
  if (a.broker.via === "cloud") return cloudSignal(env, s.email, a, sym, b);
  if (b.side === "CLOSE") {
    const ref = String(b.ref || "").replace(/[^a-z0-9]/g, "").slice(0, 20); if (!ref) return json({ error: "bad_ref" }, 400);
    const st = await eaState(env, s.email);
    const t = nextT(st);
    st.q = (st.q || []).filter(o => !(o.id === ref && (o.t || 0) > st.cur));   // not delivered yet: just drop it
    st.q.push({ id: ref, sym, side: "CLOSE", risk: 0, sl: 0, tp: 0, t }); st.q = st.q.slice(-30);
    await eaSave(env, s.email, st); return json({ ok: true, id: ref });
  }
  if (b.side !== "BUY" && b.side !== "SELL") return json({ error: "bad_side" }, 400);
  const sl = +b.sl, tp = +b.tp, risk = Math.max(0.1, Math.min(parseFloat(env.MAX_RISK_PCT) || 2, +b.risk || 1));
  if (!(sl > 0) || !(tp > 0)) return json({ error: "bad_levels" }, 400);
  const st = await eaState(env, s.email);
  const usd = Math.max(0, Math.min(parseFloat(env.MAX_NOTIONAL_USD) || 50000, +b.usd || 0));
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  st.q = (st.q || []).concat([{ id, sym, side: b.side, risk: +risk.toFixed(2), sl, tp, usd: usd ? Math.round(usd) : 0, t: nextT(st) }]).slice(-30);
  await eaSave(env, s.email, st);
  return json({ ok: true, id, queued: st.q.length });
}
export function onRequest() { return json({ error: "POST only" }, 405); }

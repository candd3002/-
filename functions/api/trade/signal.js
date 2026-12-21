// POST /api/trade/signal { asset, side: "BUY"|"SELL", sl, tp, risk, usd? } or { asset, side: "CLOSE", ref }  -> queued for the customer's MT5 expert advisor.
import { json, readSession, isOwner } from "../../../lib/auth.js";
import { getAccount } from "../../../lib/account.js";
import { eaState, eaSave, EA_SYMBOLS } from "../../../lib/ea-bridge.js";
import { cloudSignal } from "../../../lib/cloud-trade.js";
import { oandaSignal } from "../../../lib/oanda.js";
import { loadKeys } from "../../../lib/broker-real.js";
// strictly increasing times: the EA receives every order whose time is past its delivery cursor
const nextT = st => Math.max(Date.now(), ...(st.q || []).map(o => (o.t || 0) + 1), (st.cur || 0) + 1);
export async function onRequestPost(ctx) {
  try { return await handle(ctx); } catch (e) { return json({ error: "server_error", detail: String(e && e.message || e).slice(0, 200) }, 500); }
}
async function handle({ request, env }) {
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
  if (b.side === "STRAD" || b.side === "STRADOFF") {   // gold Buy Stop / Sell Stop straddle, run inside the EA (owner only)
    if (!isOwner(env, s.email)) return json({ error: "owner_only" }, 403);
    const n = (v, lo, hi, d) => { v = +v; return v >= lo && v <= hi ? +v.toFixed(3) : d; };
    const st = await eaState(env, s.email), id = "S" + Date.now().toString(36);
    const o = b.side === "STRADOFF" ? { id, sym, side: "STRADOFF", risk: 0, sl: 0, tp: 0, usd: 0, ms: 0 }
      : { id, sym, side: "STRAD", risk: n(b.dist, 0.05, 20, 0.5), sl: n(b.slDist, 0.1, 50, 1), tp: n(b.tpDist, 0.1, 100, 8), usd: Math.round(n(b.lots, 0.01, 5, 0.01) * 100), ms: n(b.maxSpread, 0, 5, 0.05) };
    o.t = nextT(st); st.q = (st.q || []).concat([o]).slice(-30);
    await eaSave(env, s.email, st); return json({ ok: true, id });
  }
  if (!["BUY", "SELL", "BUYL", "SELLL"].includes(b.side)) return json({ error: "bad_side" }, 400);
  const sl = +b.sl, tp = +b.tp;
  if (!(sl > 0) || !(tp > 0)) return json({ error: "bad_levels" }, 400);
  const st = await eaState(env, s.email);
  // a fixed dollar risk becomes a % of the balance the EA last reported (the EA still applies its own MaxRiskPct cap)
  const bal = +(st.hb && st.hb.bal) || 0, riskUsd = Math.max(0, Math.min(parseFloat(env.MAX_RISK_USD) || 300, +b.riskUsd || 0));
  const risk = riskUsd && bal > 0 ? Math.max(0.1, Math.min(20, riskUsd / bal * 100)) : Math.max(0.1, Math.min(parseFloat(env.MAX_RISK_PCT) || 2, +b.risk || 1));
  if (b.side === "BUYL" || b.side === "SELLL") {
    const px = +b.px; if (!(px > 0)) return json({ error: "bad_price" }, 400);
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6), exp = Math.max(600, Math.min(24 * 3600, +b.exp || 6 * 3600));
    st.q = (st.q || []).concat([{ id, sym, side: b.side, risk: +risk.toFixed(2), sl, tp, px, exp, t: nextT(st) }]).slice(-30);
    await eaSave(env, s.email, st); return json({ ok: true, id, limit: true, queued: st.q.length });
  }
  const usd = Math.max(0, Math.min(parseFloat(env.MAX_NOTIONAL_USD) || 50000, +b.usd || 0));
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  st.q = (st.q || []).concat([{ id, sym, side: b.side, risk: +risk.toFixed(2), sl, tp, usd: usd ? Math.round(usd) : 0, t: nextT(st) }]).slice(-30);
  await eaSave(env, s.email, st);
  return json({ ok: true, id, queued: st.q.length });
}
export function onRequest() { return json({ error: "POST only" }, 405); }

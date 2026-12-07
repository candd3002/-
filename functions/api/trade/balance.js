// GET /api/trade/balance -> live balances of the linked Binance account (spot).
import { json, readSession } from "../../../lib/auth.js";
import { getAccount } from "../../../lib/account.js";
import { loadKeys, bn, balancesOf } from "../../../lib/broker-real.js";
export async function onRequest({ request, env }) {
  const s = await readSession(request, env);
  if (!s) return json({ error: "signed_out" }, 401);
  if (!env.AUTH_KV) return json({ error: "no_kv" }, 503);
  const a = await getAccount(env, s.email);
  if (!a || !a.broker || a.broker.provider !== "binance" || a.broker.status !== "active") return json({ error: "no_real_account" }, 400);
  const keys = await loadKeys(env, s.email); if (!keys) return json({ error: "no_real_account" }, 400);
  try {
    const acc = await bn(env, keys, "GET", "/api/v3/account", { omitZeroBalances: "true" });
    const bal = balancesOf(acc), syms = bal.filter(x => x.a !== "USDT").map(x => x.a + "USDT");
    let px = {};
    if (syms.length) { try { const r = await fetch((env.BINANCE_API || "https://api.binance.com") + "/api/v3/ticker/price?symbols=" + encodeURIComponent(JSON.stringify(syms.slice(0, 30)))); if (r.ok) (await r.json()).forEach(t => { px[t.symbol] = +t.price; }); } catch (e) {} }
    let total = 0; bal.forEach(x => { const v = x.a === "USDT" ? 1 : px[x.a + "USDT"] || 0; x.usdt = +((x.free + x.locked) * v).toFixed(2); total += x.usdt; });
    return json({ ok: true, provider: "binance", total: +total.toFixed(2), balances: bal });
  } catch (e) { return json({ error: e.status === 451 || e.status === 403 ? "binance_blocked" : "binance_error", detail: String(e.message).slice(0, 120) }, 502); }
}

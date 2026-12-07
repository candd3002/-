// POST /api/account/broker
//   { mode: "demo" }                                         -> virtual $10,000 account
//   { mode: "real", provider: "binance", apiKey, apiSecret } -> live Binance spot account (key checked: trade yes, withdraw no)
//   { mode: "real", provider: "mt5"|"mt4", login, server }  -> free link via the customer's MT5 expert advisor (token)
//   { mode: "real", provider: "oanda", login }                  -> saved as "pending"
//   { mode: "none" }                                         -> unlink
// Trading passwords are never accepted; Binance keys are stored encrypted and never returned.
import { json, readSession } from "../../../lib/auth.js";
import { getAccount, ensureAccount, saveAccount, makeBroker, status } from "../../../lib/account.js";
import { verifyBinance, saveKeys, dropKeys, cleanKey, keyOk } from "../../../lib/broker-real.js";
import { newEaToken } from "../../../lib/ea-bridge.js";
export async function onRequestPost({ request, env }) {
  const s = await readSession(request, env);
  if (!s) return json({ error: "signed_out" }, 401);
  if (!env.AUTH_KV) return json({ error: "no_kv" }, 503);
  let b; try { b = await request.json(); } catch (e) { return json({ error: "bad_json" }, 400); }
  const a = (await getAccount(env, s.email)) || (await ensureAccount(env, s.email, s.name));
  let balances;
  if (b && b.mode === "none") { a.broker = null; await dropKeys(env, s.email); }
  else if (b && b.mode === "real" && b.provider === "binance") {
    if ("password" in b) return json({ error: "no_password" }, 400);
    const keys = { key: cleanKey(b.apiKey), secret: cleanKey(b.apiSecret) };
    if (!keyOk(keys.key) || !keyOk(keys.secret)) return json({ error: "bad_key" }, 400);
    let v; try { v = await verifyBinance(env, keys); }
    catch (e) { return json({ error: e.status === 451 || e.status === 403 ? "binance_blocked" : e.code === -2015 || e.code === -2014 || e.status === 401 ? "key_rejected" : "binance_error", detail: String(e.message).slice(0, 120) }, 400); }
    if (v.error) return json({ error: v.error }, 400);
    await saveKeys(env, s.email, keys);
    a.broker = { mode: "real", provider: "binance", login: keys.key.slice(0, 6) + "…" + keys.key.slice(-4), status: "active", linkedAt: Date.now() };
    balances = v.balances;
  } else {
    const r = makeBroker(b);
    if (r.error) return json({ error: r.error }, 400);
    a.broker = r.broker; await dropKeys(env, s.email);
    // MetaTrader: free link through the customer's own expert advisor (token shown once in the app)
    if (a.broker.mode === "real" && (a.broker.provider === "mt5" || a.broker.provider === "mt4")) { a.broker.status = "waiting_ea"; a.broker.eaToken = await newEaToken(env, s.email); }
  }
  await saveAccount(env, a);
  return json({ ok: true, ...status(a, s.owner), balances });
}
export function onRequest() { return json({ error: "POST only" }, 405); }

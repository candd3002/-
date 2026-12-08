// POST /api/account/broker
//   { mode: "demo" }                                         -> virtual $10,000 account
//   { mode: "real", provider: "binance", apiKey, apiSecret } -> live Binance spot account (key checked: trade yes, withdraw no)
//   { mode: "real", provider: "mt5"|"mt4", login, server }  -> free link via the customer's MT5 expert advisor (token)
//   { mode: "real", provider: "oanda", login }                  -> saved as "pending"
//   { mode: "none" }                                         -> unlink
//   { mode: "real", provider: "mt5"|"mt4", login, server, password } -> direct link through MetaApi (password goes only to MetaApi)
// Trading passwords are never stored here; Binance keys are stored encrypted and never returned.
import { json, readSession } from "../../../lib/auth.js";
import { getAccount, ensureAccount, saveAccount, makeBroker, status } from "../../../lib/account.js";
import { verifyBinance, saveKeys, dropKeys, cleanKey, keyOk } from "../../../lib/broker-real.js";
import { newEaToken } from "../../../lib/ea-bridge.js";
import { maReady, maCreate, maDelete, maInfo, maFind } from "../../../lib/metaapi.js";
export async function onRequestPost({ request, env, waitUntil }) {
  const s = await readSession(request, env);
  if (!s) return json({ error: "signed_out" }, 401);
  if (!env.AUTH_KV) return json({ error: "no_kv" }, 503);
  let b; try { b = await request.json(); } catch (e) { return json({ error: "bad_json" }, 400); }
  const a = (await getAccount(env, s.email)) || (await ensureAccount(env, s.email, s.name));
  let balances;
  const old = a.broker;
  if (b && b.mode === "none") { a.broker = null; await dropKeys(env, s.email); }
  else if (b && b.mode === "real" && (b.provider === "mt5" || b.provider === "mt4") && b.password) {
    if (!maReady(env)) return json({ error: "cloud_off" }, 503);
    const pw = String(b.password); delete b.password;
    const r = makeBroker(b); if (r.error) return json({ error: r.error }, 400);
    if (pw.length < 4 || pw.length > 64) return json({ error: "bad_password" }, 400);
    // answer at once; MetaApi validates and starts the account in the background (the password stays in memory only)
    const linkId = Date.now().toString(36);
    await dropKeys(env, s.email);
    a.broker = Object.assign(r.broker, { via: "cloud", status: "connecting", linkId });
    await saveAccount(env, a);
    const bg = (async () => {
      let patch;
      try { const m = await maCreate(env, { login: r.broker.login, password: pw, server: r.broker.server, platform: b.provider }); patch = { maId: m.id, region: m.region }; }
      catch (e) {
        // already created by an earlier attempt: reuse it
        let f = null; try { f = await maFind(env, r.broker.login, r.broker.server); } catch (x) {}
        patch = f && f.id ? { maId: f.id, region: f.region } : e.code === "metaapi_slow" ? {} : { status: "failed", error: e.code || "metaapi_error" };
      }
      const cur = await getAccount(env, s.email);
      if (!cur || !cur.broker || cur.broker.linkId !== linkId) return;
      Object.assign(cur.broker, patch); await saveAccount(env, cur);
      if (old && old.maId && patch.maId && old.maId !== patch.maId) await maDelete(env, old.maId);
    })();
    if (waitUntil) waitUntil(bg); else await bg;
    const out = status(a, s.owner);
    return json({ ok: true, ...out });
  }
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
  if (old && old.maId && !(a.broker && a.broker.via === "cloud") && (!a.broker || a.broker.maId !== old.maId)) await maDelete(env, old.maId);
  await saveAccount(env, a);
  const out = status(a, s.owner); if (out.broker) out.broker = Object.assign({}, out.broker, { maId: undefined });
  return json({ ok: true, ...out, balances });
}
export function onRequest() { return json({ error: "POST only" }, 405); }

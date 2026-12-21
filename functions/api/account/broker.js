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
import { newEaToken, eaSaveRep } from "../../../lib/ea-bridge.js";
import { maReady, maCreate, maDelete, maInfo, maFind, maFindAll } from "../../../lib/metaapi.js";
import { oandaVerify, oandaTokenOk } from "../../../lib/oanda.js";
import { hostPub, hostQueue } from "../../../lib/host.js";
export async function onRequestPost({ request, env, waitUntil }) {
  const s = await readSession(request, env);
  if (!s) return json({ error: "signed_out" }, 401);
  if (!env.AUTH_KV) return json({ error: "no_kv" }, 503);
  let b; try { b = await request.json(); } catch (e) { return json({ error: "bad_json" }, 400); }
  const a = (await getAccount(env, s.email)) || (await ensureAccount(env, s.email, s.name));
  let balances;
  const old = a.broker;
  const stopHost = async () => { if (old && old.via === "host") await hostQueue(env, { type: "stop", login: old.login, server: old.server }); };
  if (b && b.mode === "none") { await stopHost(); a.broker = null; await dropKeys(env, s.email); }
  else if (b && b.mode === "real" && (b.provider === "mt5" || b.provider === "mt4") && b.encPw) {
    // our own MT5 host: the password arrives encrypted with the host's key (we cannot read it) and is passed on
    if (!(await hostPub(env))) return json({ error: "host_off" }, 503);
    const enc = String(b.encPw); delete b.encPw;
    if (!/^[A-Za-z0-9+/=]{100,1200}$/.test(enc)) return json({ error: "bad_password" }, 400);
    const r = makeBroker(b); if (r.error) return json({ error: r.error }, 400);
    if (old && old.via === "host" && (old.login !== r.broker.login || old.server !== r.broker.server)) await stopHost();
    if (old && old.maId) await maDelete(env, old.maId);
    await dropKeys(env, s.email);
    const token = await newEaToken(env, s.email);
    a.broker = Object.assign(r.broker, { via: "host", status: "connecting", eaToken: token });
    await hostQueue(env, { type: "start", login: r.broker.login, server: r.broker.server, platform: b.provider, encPw: enc, token });
    await saveAccount(env, a);
    return json({ ok: true, ...status(a, s.owner) });
  }
  else if (b && b.mode === "real" && (b.provider === "mt5" || b.provider === "mt4") && b.password) {
    if (!maReady(env)) return json({ error: "cloud_off" }, 503);
    const pw = String(b.password); delete b.password;
    const r = makeBroker(b); if (r.error) return json({ error: r.error }, 400);
    if (pw.length < 4 || pw.length > 64) return json({ error: "bad_password" }, 400);
    // The phone keeps the password in memory and repeats this request (same tx) until MetaApi has created the
    // account: nothing is stored here and no background step can be cut short.
    const tx = String(b.tx || "").toLowerCase();
    let m = null, err = null;
    try { m = await maCreate(env, { login: r.broker.login, password: pw, server: r.broker.server, platform: b.provider, tx, tries: 4 }); }
    catch (e) { err = e; }
    if (!m) { let f = null; try { f = await maFind(env, r.broker.login, r.broker.server); } catch (x) {} if (f && f.id) m = f; }
    if (err) console.log("metaapi link error", err.code, err.detail || err.message);
    if (!m) {
      if (err && err.code !== "metaapi_slow") return json({ error: err.code || "metaapi_error", detail: err.detail || "" }, 400);
      return json({ ok: true, pending: true });
    }
    await dropKeys(env, s.email);
    if (old && old.maId && old.maId !== m.id) await maDelete(env, old.maId);
    a.broker = Object.assign(r.broker, { via: "cloud", status: "connecting", maId: m.id, region: m.region });
    await saveAccount(env, a);
    // a fresh link starts with an empty trade list, and duplicate MetaApi accounts for the same login are removed (each one is billed)
    try { await eaSaveRep(env, s.email, []); } catch (x) {}
    try { for (const id of await maFindAll(env, r.broker.login, r.broker.server)) if (id && id !== m.id) await maDelete(env, id); } catch (x) {}
    const out = status(a, s.owner);
    return json({ ok: true, ...out });
  }
  else if (b && b.mode === "real" && b.provider === "oanda" && b.token) {
    const token = String(b.token).trim(), login = String(b.login || "").trim();
    if (!oandaTokenOk(token)) return json({ error: "bad_key" }, 400);
    if (!/^[0-9-]{6,40}$/.test(login)) return json({ error: "bad_login" }, 400);
    let v; try { v = await oandaVerify(token, login); } catch (e) { return json({ error: e.code || "oanda_error", detail: String(e.message || "").slice(0, 120) }, 400); }
    await saveKeys(env, s.email, { key: token, secret: v.env });
    if (old && old.maId) await maDelete(env, old.maId);
    a.broker = { mode: "real", provider: "oanda", via: "oanda", env: v.env, login, status: "active", linkedAt: Date.now() };
    await saveAccount(env, a);
    return json({ ok: true, ...status(a, s.owner) });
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
    // MetaTrader is linked only with the trading password (direct server link, no EA, no computer)
    if (b && b.mode === "real" && (b.provider === "mt5" || b.provider === "mt4")) return json({ error: "need_password" }, 400);
    const r = makeBroker(b);
    if (r.error) return json({ error: r.error }, 400);
    a.broker = r.broker; await dropKeys(env, s.email);
  }
  if (old && old.maId && !(a.broker && a.broker.via === "cloud") && (!a.broker || a.broker.maId !== old.maId)) await maDelete(env, old.maId);
  await saveAccount(env, a);
  const out = status(a, s.owner); if (out.broker) out.broker = Object.assign({}, out.broker, { maId: undefined });
  return json({ ok: true, ...out, balances });
}
export function onRequest() { return json({ error: "POST only" }, 405); }

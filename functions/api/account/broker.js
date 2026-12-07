// POST /api/account/broker  { mode: "demo" }  or  { mode: "real", provider, login, server }
// Links a trading account to the signed-in user. DELETE-like unlink: { mode: "none" }.
import { json, readSession } from "../../../lib/auth.js";
import { getAccount, ensureAccount, saveAccount, makeBroker, status } from "../../../lib/account.js";
export async function onRequestPost({ request, env }) {
  const s = await readSession(request, env);
  if (!s) return json({ error: "signed_out" }, 401);
  if (!env.AUTH_KV) return json({ error: "no_kv" }, 503);
  let b; try { b = await request.json(); } catch (e) { return json({ error: "bad_json" }, 400); }
  const a = (await getAccount(env, s.email)) || (await ensureAccount(env, s.email, s.name));
  if (b && b.mode === "none") a.broker = null;
  else {
    const r = makeBroker(b);
    if (r.error) return json({ error: r.error }, 400);
    a.broker = r.broker;
  }
  await saveAccount(env, a);
  return json({ ok: true, ...status(a, s.owner) });
}
export function onRequest() { return json({ error: "POST only" }, 405); }

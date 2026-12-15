// GET /api/account  ->  trial / plan / linked trading account of the signed-in user.
import { json, readSession, isFreeEnv } from "../../../lib/auth.js";
import { getAccount, ensureAccount, status, PROVIDERS } from "../../../lib/account.js";
export async function onRequest({ request, env }) {
  const s = await readSession(request, env);
  if (!s) return json({ error: "signed_out" }, 401);
  const a = (await getAccount(env, s.email)) || (await ensureAccount(env, s.email, s.name));
  return json({ ok: true, name: s.name, email: s.email, owner: s.owner, ...status(a, s.owner), ...((await isFreeEnv(env, s.email)) && !s.owner ? { plan: "free", active: true } : {}), providers: PROVIDERS });
}

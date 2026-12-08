// GET /api/host/pubkey -> { pub } when our MT5 host is online (signed-in users only)
import { json, readSession } from "../../../lib/auth.js";
import { hostPub } from "../../../lib/host.js";
import { getJSON } from "../../../lib/app-store.js";
export async function onRequest({ request, env }) {
  const s = await readSession(request, env); if (!s) return json({ error: "signed_out" }, 401);
  if (!env.AUTH_KV) return json({ error: "no_kv" }, 503);
  const p = await hostPub(env), st = await getJSON(env, "host:status", {});
  if (!p || !st.seen || Date.now() - st.seen > 10 * 60000) return json({ ok: true, pub: null });
  return json({ ok: true, pub: p.pub });
}

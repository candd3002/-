// GET /api/auth/health -> whether app storage (Durable Object) answers. No user data.
import { json } from "../../../lib/auth.js";
export async function onRequestGet({ env }) {
  const out = { binding: !!env.SUBS, kv: !!env.AUTH_KV };
  if (env.SUBS) {
    try {
      const stub = env.SUBS.get(env.SUBS.idFromName("app")), t = String(Date.now());
      const put = await stub.fetch("https://subs/aput", { method: "POST", body: JSON.stringify({ k: "health", v: t, exp: Date.now() + 60e3 }) });
      const get = await stub.fetch("https://subs/aget", { method: "POST", body: JSON.stringify({ k: "health" }) });
      out.put = put.status; out.get = get.status; out.same = get.ok && (await get.json()).v === t;
    } catch (e) { out.error = String(e.message || e).slice(0, 200); }
  }
  return json(out);
}

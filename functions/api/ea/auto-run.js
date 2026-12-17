// POST /api/ea/auto-run — called every minute by the alert worker: auto-trading for directly linked (cloud) demo accounts.
// No secret needed: it only executes the app's own signals for accounts that switched auto-trading on, and each order once.
import { runCloudAuto } from "../../../lib/cloud-auto.js";
export async function onRequest({ env }) {
  if (!env.AUTH_KV || !env.METAAPI_TOKEN) return new Response(JSON.stringify({ ok: false }), { headers: { "content-type": "application/json" } });
  const r = await runCloudAuto(env);
  return new Response(JSON.stringify({ ok: true, accounts: r.length }), { headers: { "content-type": "application/json", "cache-control": "no-store" } });
}

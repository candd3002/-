// POST /api/ea/auto-run — called every minute by the alert worker: auto-trading for directly linked (cloud) demo accounts.
// No secret needed: it only executes the app's own signals for accounts that switched auto-trading on, and each order once.
import { runCloudAuto } from "../../../lib/cloud-auto.js";
import { shimKV } from "../../../lib/kvshim.js";
export async function onRequest({ env }) {
  if (!env.AUTH_KV || !env.METAAPI_TOKEN) return new Response(JSON.stringify({ ok: false }), { headers: { "content-type": "application/json" } });
  // Public on purpose (the alert worker calls it each minute) but it runs at most once every 50 s, whoever calls it.
  shimKV(env);
  try { const last = +(await env.AUTH_KV.get("autorun:at")) || 0; if (Date.now() - last < 50e3) return new Response(JSON.stringify({ ok: true, skipped: true }), { headers: { "content-type": "application/json", "cache-control": "no-store" } });
    await env.AUTH_KV.put("autorun:at", String(Date.now()), { expirationTtl: 300 }); } catch (e) {}
  const r = await runCloudAuto(env);
  return new Response(JSON.stringify({ ok: true, accounts: r.length }), { headers: { "content-type": "application/json", "cache-control": "no-store" } });
}

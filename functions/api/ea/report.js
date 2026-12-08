// GET /api/ea/report?token=...&id=&ok=1|0&ticket=&price=&msg=   (from the expert advisor after each order)
import { eaFromToken, eaSaveRep, eaClean } from "../../../lib/ea-bridge.js";
const text = (s, st) => new Response(s, { status: st || 200, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
export async function onRequest({ request, env }) {
  if (!env.AUTH_SECRET || !env.AUTH_KV) return text("SETUP", 503);
  const p = new URL(request.url).searchParams, me = await eaFromToken(env, p.get("token"));
  if (!me) return text("BAD_TOKEN", 401);
  const rep = [{ id: eaClean(p.get("id"), 20), ok: p.get("ok") === "1", ticket: eaClean(p.get("ticket"), 20), price: +p.get("price") || 0, msg: eaClean(p.get("msg"), 80), t: Date.now() }].concat(me.st.rep || []).slice(0, 30);
  await eaSaveRep(env, me.email, rep);
  return text("OK");
}

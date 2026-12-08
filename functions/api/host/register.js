// POST /api/host/register { pub: <SPKI base64>, info } (Bearer HOST_SECRET) -> the app can now encrypt passwords for the host
import { hostAuth, json } from "../../../lib/host.js";
import { putJSON, getJSON } from "../../../lib/app-store.js";
export async function onRequestPost({ request, env }) {
  if (!hostAuth(request, env)) return json({ error: "forbidden" }, 403);
  let b; try { b = await request.json(); } catch (e) { return json({ error: "bad_json" }, 400); }
  if (!/^[A-Za-z0-9+/=]{200,1200}$/.test(String(b.pub || ""))) return json({ error: "bad_key" }, 400);
  await putJSON(env, "host:pub", { pub: b.pub, at: Date.now() });
  const st = await getJSON(env, "host:status", {}); st.info = String(b.info || "").slice(0, 200); st.seen = Date.now(); await putJSON(env, "host:status", st);
  return json({ ok: true });
}
export function onRequest() { return json({ error: "POST only" }, 405); }

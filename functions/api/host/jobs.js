// GET  /api/host/jobs (Bearer HOST_SECRET) -> pending jobs; also the host's heartbeat
// POST /api/host/jobs { done: [ids], status: { "<login>@<server>": "running"|"login_failed"|... }, info }
import { hostAuth, json } from "../../../lib/host.js";
import { getJSON, putJSON } from "../../../lib/app-store.js";
export async function onRequest({ request, env }) {
  if (!hostAuth(request, env)) return json({ error: "forbidden" }, 403);
  const st = await getJSON(env, "host:status", {});
  if (request.method === "POST") {
    let b; try { b = await request.json(); } catch (e) { return json({ error: "bad_json" }, 400); }
    const done = new Set((b.done || []).map(String));
    if (done.size) await putJSON(env, "host:jobs", (await getJSON(env, "host:jobs", [])).filter(j => !done.has(j.id)));
    st.acc = Object.assign(st.acc || {}, b.status || {}); st.info = String(b.info || st.info || "").slice(0, 300); st.seen = Date.now();
    await putJSON(env, "host:status", st); return json({ ok: true });
  }
  if (!st.seen || Date.now() - st.seen > 60000) { st.seen = Date.now(); await putJSON(env, "host:status", st); }
  return json({ ok: true, jobs: await getJSON(env, "host:jobs", []) });
}

// GET  /api/host/jobs (Bearer HOST_SECRET) -> pending jobs; also the host's heartbeat
// POST /api/host/jobs { done: [ids], status: { "<login>@<server>": "running"|"login_failed"|... }, info }
import { hostAuth, json } from "../../../lib/host.js";
import { getJSON, putJSON } from "../../../lib/app-store.js";
const HB_MS = 4 * 60000; // pubkey.js treats the host as offline after 10 minutes
export async function onRequest({ request, env }) {
  if (!hostAuth(request, env)) return json({ error: "forbidden" }, 403);
  const st = await getJSON(env, "host:status", {});
  if (request.method === "POST") {
    let b; try { b = await request.json(); } catch (e) { return json({ error: "bad_json" }, 400); }
    const done = new Set((b.done || []).map(String));
    if (done.size) await putJSON(env, "host:jobs", (await getJSON(env, "host:jobs", [])).filter(j => !done.has(j.id)));
    // KV allows about 1000 writes a day: write only when the status changed, or every few minutes as a heartbeat.
    const before = JSON.stringify([st.acc || {}, st.info || ""]);
    st.acc = Object.assign(st.acc || {}, b.status || {}); st.info = String(b.info || st.info || "").slice(0, 300);
    if (before !== JSON.stringify([st.acc, st.info]) || !st.seen || Date.now() - st.seen > HB_MS) { st.seen = Date.now(); try { await putJSON(env, "host:status", st); } catch (e) {} }
    return json({ ok: true });
  }
  if (!st.seen || Date.now() - st.seen > HB_MS) { st.seen = Date.now(); try { await putJSON(env, "host:status", st); } catch (e) {} }
  return json({ ok: true, jobs: await getJSON(env, "host:jobs", []) });
}

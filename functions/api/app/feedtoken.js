// GET /api/app/feedtoken -> { tk, x }: key for the live trades and notifications of the alert worker.
// The site middleware already refused signed-out users and ended trials before this runs.
import { json, readSession } from "../../../lib/auth.js";
import { feedToken } from "../../../lib/feed.js";
export async function onRequestGet({ request, env }) {
  const s = await readSession(request, env);
  if (!s) return json({ error: "signed_out" }, 401);
  const t = await feedToken(env).catch(() => null);
  if (!t) return json({ error: "unavailable" }, 503);
  return json(t);
}
export function onRequest() { return json({ error: "GET only" }, 405); }

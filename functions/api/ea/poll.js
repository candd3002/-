// GET /api/ea/poll?token=...&bal=&eq=&cur=&login=&srv=&pos=   (called by the MT5 expert advisor, no cookie)
// Plain-text answer the EA can parse:  "OK" / "PAUSED" / "BAD_TOKEN", then one order per line:
//   id;symbol;side;risk;sl;tp[;usd]   (side CLOSE closes the positions of app order <id>)
import { eaFromToken, eaSaveHb, eaSaveCur, eaClean } from "../../../lib/ea-bridge.js";
import { getAccount, status } from "../../../lib/account.js";
import { isOwner } from "../../../lib/auth.js";
const text = (s, st) => new Response(s, { status: st || 200, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
export async function onRequest({ request, env }) {
  if (!env.AUTH_SECRET || !env.AUTH_KV) return text("SETUP", 503);
  const u = new URL(request.url), p = u.searchParams;
  const me = await eaFromToken(env, p.get("token")); if (!me) return text("BAD_TOKEN", 401);
  const { email, st } = me;
  const acct = await getAccount(env, email), act = status(acct, isOwner(env, email)).active;
  const hb = { t: Date.now(), bal: +p.get("bal") || 0, eq: +p.get("eq") || 0, cur: eaClean(p.get("cur"), 6), login: eaClean(p.get("login"), 20), srv: eaClean(p.get("srv"), 40), pos: +p.get("pos") || 0 };
  const stale = !st.hb || Date.now() - st.hb.t > 60000 || st.hb.login !== hb.login || st.hb.bal !== hb.bal || st.hb.pos !== hb.pos || (Math.abs(st.hb.eq - hb.eq) > 0.005 && Date.now() - st.hb.t > 10000);
  if (stale) await eaSaveHb(env, email, hb);
  if (!act) return text("PAUSED");
  const now = Date.now(), fresh = (st.q || []).filter(o => (o.t || 0) > st.cur), last = fresh.length ? fresh[Math.min(4, fresh.length - 1)].t : 0;
  // an entry older than 30 s is never sent (no late entries); closes are always sent
  const out = fresh.slice(0, 5).filter(o => o.side === "CLOSE" || o.side === "STRADOFF" || now - (o.t || 0) < 30000);
  if (last) await eaSaveCur(env, email, last);
  return text(["OK"].concat(out.map(o => [o.id, o.sym, o.side, o.risk, o.sl, o.tp].concat(o.side === "STRAD" ? [o.usd, o.ms] : o.usd ? [o.usd] : []).join(";"))).join("\n"));
}

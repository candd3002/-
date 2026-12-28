// GET /api/ea/poll?token=...&bal=&eq=&cur=&login=&srv=&pos=   (called by the MT5 expert advisor, no cookie)
// Plain-text answer the EA can parse:  "OK" / "PAUSED" / "BAD_TOKEN", then one order per line:
//   id;symbol;side;risk;sl;tp[;usd]   (side CLOSE closes the positions of app order <id>)
//   auto-trading (EA v2+, demo account, switched on in the app): BUYL/SELLL limit orders, MOD, CLOSE (see lib/ea-auto.js)
import { eaFromToken, eaSave, eaSaveHb, eaSaveRep, eaSaveHbLive, eaSaveCur, eaClean, eaHbCache, edgeGet, edgePut } from "../../../lib/ea-bridge.js";
import { forEa, autoStep, fetchSignals, dayLimit } from "../../../lib/ea-auto.js";
import { unsign, isFreeEnv } from "../../../lib/auth.js";
import { getAccount, status } from "../../../lib/account.js";
import { isOwner } from "../../../lib/auth.js";
const text = (s, st) => new Response(s, { status: st || 200, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
export async function onRequest({ request, env }) {
  if (!env.AUTH_SECRET || !env.AUTH_KV) return text("SETUP", 503);
  const u = new URL(request.url), p = u.searchParams;
  // Fast path (no KV reads): the EA polls every 2 s, which would pass the free KV read limit in hours.
  // If this data centre saw a full poll < 10 s ago and no newer order was queued here, answer from the edge cache.
  const tk = await unsign(env.AUTH_SECRET, String(p.get("token") || ""));
  if (tk && tk.k === "ea" && tk.e) {
    const [P, Q] = await Promise.all([edgeGet("p/" + tk.e), edgeGet("q/" + tk.e)]);
    if (P && Q && P.r === tk.r && Date.now() - P.at < 10000 && Q.qt <= P.cur) {
      const hb = { t: Date.now(), bal: +p.get("bal") || 0, eq: +p.get("eq") || 0, cur: eaClean(p.get("cur"), 6), login: eaClean(p.get("login"), 20), srv: eaClean(p.get("srv"), 40), pos: +p.get("pos") || 0, st: eaClean(p.get("st"), 90), v: +p.get("v") || 1 };
      const old = await eaHbCache(tk.e);
      if (!old || old.login !== hb.login || old.bal !== hb.bal || old.pos !== hb.pos) return full();   // something important changed
      if (Date.now() - old.t > 4000 || Math.abs(old.eq - hb.eq) > 0.005 || old.st !== hb.st) await eaSaveHbLive(tk.e, hb);
      return text(P.act ? "OK" : "PAUSED");
    }
  }
  return full();
  async function full() {
  const me = await eaFromToken(env, p.get("token")); if (!me) return text("BAD_TOKEN", 401);
  const { email, st } = me;
  const acct = await getAccount(env, email), act = (await isFreeEnv(env, email)) || status(acct, isOwner(env, email)).active;
  const hb = { t: Date.now(), bal: +p.get("bal") || 0, eq: +p.get("eq") || 0, cur: eaClean(p.get("cur"), 6), login: eaClean(p.get("login"), 20), srv: eaClean(p.get("srv"), 40), pos: +p.get("pos") || 0, st: eaClean(p.get("st"), 90), v: +p.get("v") || 1 };
  // st.hb may come from the edge cache; KV keeps its own copy (kvT) and is written only on real changes or every 5 min
  const kvT = st.hbKvT || 0, important = !st.hb || st.hb.login !== hb.login || st.hb.bal !== hb.bal || st.hb.pos !== hb.pos;
  const live = !st.hb || Date.now() - st.hb.t > 4000 || Math.abs(st.hb.eq - hb.eq) > 0.005 || st.hb.st !== hb.st;
  if (live || important) await eaSaveHbLive(email, hb);
  // KV free plan: about 1000 writes a day for the whole account. The live heartbeat lives in the edge cache;
  // KV gets a copy when the account login changes, at most once a minute on balance/position changes, else every 30 min.
  const age = Date.now() - kvT, loginChg = !st.hb || st.hb.login !== hb.login;
  if (loginChg || (important && age > 60000) || age > 1800000) { try { await eaSaveHb(env, email, hb); } catch (e) {} }
  if (!act) { await edgePut("p/" + email, { r: st.r, at: Date.now(), cur: st.cur, act: false }); return text("PAUSED"); }
  // Auto-trading: every trade of the app goes to a linked demo account when the customer switched it on
  const ver = +p.get("v") || 1, au = acct && acct.autoEa;
  if (au && au.on && ver >= 2) {
    try {
      const orders = await fetchSignals(null, env);
      st.auto = Object.assign({}, st.auto || {}, { risk: au.risk || 1, riskUsd: au.riskUsd || 0, lot: +au.lot || 0, dayUsd: dayLimit(au) });
      const r = autoStep(st.auto, hb, orders, Date.now());
      // each order's stamp is later than every one before it: with an equal stamp it would count as already sent and never reach MT5
      const cs = forEa(r.cmds), from = Math.max(Date.now(), (st.cur || 0) + 1, ...(st.q || []).map(o => (o.t || 0) + 1));
      if (cs.length) { cs.forEach((c, i) => { c.t = from + i; }); st.q = (st.q || []).concat(cs).slice(-30); }
      if (r.note !== (st.auto.note || "")) { st.auto.note = r.note; r.changed = true; }
      if (r.cmds.length || r.changed) await eaSave(env, email, st);
      if (r.skips.length) { st.rep = r.skips.map(k => ({ ok: false, msg: `auto ${k.d > 0 ? "BUY" : "SELL"} ${k.sym}: ${k.why}`, t: Date.now() })).concat(st.rep || []).slice(0, 20); await eaSaveRep(env, email, st.rep); }
    } catch (e) {}
  }
  const now = Date.now(), fresh = (st.q || []).filter(o => (o.t || 0) > st.cur), last = fresh.length ? fresh[Math.min(4, fresh.length - 1)].t : 0;
  // an entry older than 30 s is never sent (no late entries); closes are always sent
  const out = fresh.slice(0, 5).filter(o => !/^(BUY|SELL|BUYL|SELLL|STRAD)$/.test(o.side) || now - (o.t || 0) < 30000);
  if (last) await eaSaveCur(env, email, last);
  const qt = Math.max(0, ...(st.q || []).map(o => o.t || 0));
  await Promise.all([edgePut("p/" + email, { r: st.r, at: Date.now(), cur: Math.max(st.cur || 0, last || 0), act: true }), edgePut("q/" + email, { qt })]);
  return text(["OK"].concat(out.map(o => [o.id, o.sym, o.side, o.risk, o.sl, o.tp].concat(o.side === "STRAD" ? [o.usd, o.ms] : o.side === "BUYL" || o.side === "SELLL" ? [o.px, o.exp].concat(o.lot ? [o.lot] : []) : o.lot ? [o.usd || 0, o.lot] : o.usd ? [o.usd] : []).join(";"))).join("\n"));
}
}

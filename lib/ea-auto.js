import { feedToken } from "./feed.js";
// Auto-trading for a linked MT5 DEMO account: every trade the app announces (schools, Baqer indicator, M9)
// is turned into orders for the customer's expert advisor. Off by default; runs only on a demo server
// (its name has "demo"), with the EA version 2 or newer, and stops new entries after a 3% daily loss.
//   new order, market  -> id;sym;BUY|SELL;risk;sl;tp
//   new order, limit   -> id;sym;BUYL|SELLL;risk;sl;tp;price;expirySeconds
//   stop/target moved  -> id;sym;MOD;0;sl;tp
//   trade ended        -> id;sym;CLOSE;0;0;0   (closes the position and deletes a waiting limit order)
export const SIGNALS_URL = "https://alert.llemurmf.workers.dev/signals";
const MKT_LATE = 3 * 60e3, MKT_OLD = 15 * 60e3, LMT_EXP = 6 * 3600;
export const isDemo = hb => !!(hb && /demo/i.test(hb.srv || ""));
const day = t => new Date(t).toISOString().slice(0, 10);

// Signals from the alert worker, cached in the data centre for 10 s (one fetch for all customers).
export async function fetchSignals(fetchFn, env) {
  const c = (typeof caches !== "undefined" && caches.default) || null, ck = "https://ea-hb.cache/signals";
  try { const r = c && await c.match(ck); if (r) { const j = await r.json(); if (Date.now() - j.got < 10000) return j.orders || []; } } catch (e) {}
  const t = env ? await feedToken(env).catch(() => null) : null;
  const r = await (fetchFn || fetch)(SIGNALS_URL + (t ? "?tk=" + encodeURIComponent(t.tk) : ""), { cache: "no-store" }); if (!r.ok) throw new Error("signals " + r.status);
  const j = await r.json(), orders = Array.isArray(j.orders) ? j.orders : [];
  try { if (c) await c.put(ck, new Response(JSON.stringify({ got: Date.now(), orders }), { headers: { "content-type": "application/json", "cache-control": "max-age=60" } })); } catch (e) {}
  return orders;
}

// -> { cmds: [...queue entries], changed: bool, note } ; updates a.seen / a.day in place
export function autoStep(a, hb, orders, now) {
  const out = []; let changed = false, note = "";
  a.seen = a.seen || {};
  if (!a.day || a.day.d !== day(now)) { a.day = { d: day(now), eq0: hb.eq || hb.bal || 0 }; changed = true; }
  const lock = a.day.eq0 > 0 && hb.eq > 0 && hb.eq <= a.day.eq0 * (1 - (a.maxDay || 3) / 100);
  if (lock) note = "daily_lock";
  const risk = Math.min(2, Math.max(0.1, +a.risk || 1));
  for (const o of orders) {
    if (!o || !o.id || !o.sym || !o.st || !(o.d === 1 || o.d === -1)) continue;
    const s = a.seen[o.id];
    if (!s) {
      // first time this order is seen: only fresh entries are opened, never a late one
      const mark = { st: o.st, sl: o.sl, tp: o.tp, sent: 0, t: now };
      a.seen[o.id] = mark; changed = true;
      if (lock || o.st === "done") continue;
      if (o.st === "pending") { out.push({ id: o.id, sym: o.sym, side: o.d > 0 ? "BUYL" : "SELLL", risk, sl: o.sl, tp: o.tp, px: o.en, exp: LMT_EXP }); mark.sent = 1; }
      else if (o.st === "open" && now - (o.at || 0) < MKT_LATE && now - (o.t || 0) < MKT_OLD) { out.push({ id: o.id, sym: o.sym, side: o.d > 0 ? "BUY" : "SELL", risk, sl: o.sl, tp: o.tp }); mark.sent = 1; }
      continue;
    }
    if (!s.sent || s.closed) { if (s.st !== o.st) { s.st = o.st; changed = true; } continue; }
    if (o.st === "done") { out.push({ id: o.id, sym: o.sym, side: "CLOSE", risk: 0, sl: 0, tp: 0 }); s.closed = 1; s.st = "done"; changed = true; continue; }
    if (o.sl !== s.sl || o.tp !== s.tp) { out.push({ id: o.id, sym: o.sym, side: "MOD", risk: 0, sl: o.sl, tp: o.tp }); s.sl = o.sl; s.tp = o.tp; changed = true; }
    if (s.st !== o.st) { s.st = o.st; changed = true; }
  }
  // forget orders the feed dropped long ago
  const ids = new Set(orders.map(o => o.id));
  for (const id of Object.keys(a.seen)) if (!ids.has(id) && now - a.seen[id].t > 4 * 864e5) { delete a.seen[id]; changed = true; }
  return { cmds: out.map((c, i) => Object.assign(c, { t: now + i })), changed, note };
}

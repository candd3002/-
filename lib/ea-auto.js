import { feedToken } from "./feed.js";
// Auto-trading for a linked MT5 account: every trade the app announces (schools, Baqer indicator, M9) is turned
// into orders for the account. Off by default; the customer switches it on. Size: a fixed dollar risk per trade
// (riskUsd); a daily dollar budget (dayUsd) caps the risk opened per day, and new entries stop for the day once the
// equity falls dayUsd below the day's start.
//   new order, market  -> id;sym;BUY|SELL;risk;sl;tp
//   new order, limit   -> id;sym;BUYL|SELLL;risk;sl;tp;price;expirySeconds
//   stop/target moved  -> id;sym;MOD;0;sl;tp
//   trade ended        -> id;sym;CLOSE;0;0;0   (closes the position and deletes a waiting limit order)
export const SIGNALS_URL = "https://alert.llemurmf.workers.dev/signals";
const MKT_LATE = 3 * 60e3, MKT_OLD = 15 * 60e3, LMT_EXP = 6 * 3600, WAIT_EXP = 2 * 3600;
// The worst price a "market now" signal may still be opened at: less than half the stop distance away from the signal's
// own entry, and a target of at least twice the loss. Past it the trade waits at a limit instead of chasing the price.
export function maxEntry(o) {
  const d = o.d, en = +o.en, sl = +o.sl, R = (en - sl) * d, half = en + d * R / 2, rr2 = (+o.tp + 2 * sl) / 3;
  if (!(R > 0)) return en;
  const lim = d > 0 ? Math.max(en, Math.min(half, rr2)) : Math.min(en, Math.max(half, rr2));
  return +lim.toFixed(5);
}
// The expert advisor's limit order opens at market when the price is at or better than the limit, else it waits there.
// So a market signal is sent to it as a limit at the worst accepted price: installed advisors need no update.
export const forEa = cmds => cmds.filter(c => c.side !== "CANCEL").map(c => c.px > 0 && (c.side === "BUY" || c.side === "SELL") ? Object.assign({}, c, { side: c.side === "BUY" ? "BUYL" : "SELLL" }) : c);
export const isDemo = hb => !!(hb && /demo/i.test(hb.srv || ""));
const day = t => new Date(t).toISOString().slice(0, 10);
// The daily max loss in force today: a lower amount applies at once, a higher one only from the next day
// (raising it after a losing day can never open more trades that same day).
export function dayLimit(au, now) { const n = Math.max(1, +(au && au.dayUsd) || 70);
  return au && au.lowD === day(now || Date.now()) && +au.lowUsd > 0 ? Math.min(n, +au.lowUsd) : n; }
// keep the lower of the old and new amount for the rest of today when the customer raises it
export function setDayLimit(old, next, now) { const D = day(now || Date.now()), cur = old ? dayLimit(old, now) : 0;
  return cur && next > cur ? { lowD: D, lowUsd: cur } : {}; }

export const waitOver = (o, s, now) => !!(s.w && (o.hit || now - s.w > WAIT_EXP * 1000));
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

// -> { cmds: [...queue entries], changed: bool, note, skips: [{ id, sym, d, why }] } ; updates a.seen / a.day in place
// opt.real: the caller checks the daily limit itself with the real loss of each trade at its lot (cloud path, worstDayLoss)
export function autoStep(a, hb, orders, now, opt = {}) {
  const out = [], skips = []; let changed = false, note = "";
  a.seen = a.seen || {}; const known = Object.keys(a.seen).length > 0;
  // an entry that is not opened is always told, with its reason (not the old ones met when auto-trading is switched on)
  const skip = (o, why) => { if (known && o.st !== "done" && now - (o.at || 0) < 60 * 60e3) skips.push({ id: o.id, sym: o.sym, d: o.d, why }); };
  if (!a.day || a.day.d !== day(now)) { a.day = { d: day(now), eq0: hb.eq || hb.bal || 0, used: 0 }; changed = true; }
  const usdMode = +a.riskUsd > 0, dayUsd = Math.max(1, +a.dayUsd || 70), perUsd = Math.min(+a.riskUsd || 0, dayUsd);
  let lock = a.day.eq0 > 0 && hb.eq > 0 && (usdMode ? hb.eq <= a.day.eq0 - dayUsd : hb.eq <= a.day.eq0 * (1 - (a.maxDay || 3) / 100));
  if (lock) note = "daily_lock";
  const bal = +hb.bal || +hb.eq || 0;
  // the % the expert advisor needs for the same dollar risk (the cloud path uses riskUsd directly)
  const risk = usdMode ? (bal > 0 ? +Math.min(20, Math.max(0.1, perUsd / bal * 100)).toFixed(2) : 1) : Math.min(2, Math.max(0.1, +a.risk || 1));
  // Hard daily limit: today's loss so far + the full risk of every trade still open + the new one never pass dayUsd,
  // so even if every open trade hits its stop the day ends at -dayUsd at most (gaps and slippage aside).
  // Baqer indicator trades (src "h") may take what is left of the limit with a smaller amount; the others need their full amount.
  const reserved = Object.values(a.seen).reduce((t, s) => t + (s.sent && !s.closed && s.st !== "done" ? (+s.r || 0) : 0), 0);
  let room = dayUsd - Math.max(0, (a.day.eq0 || 0) - (+hb.eq || 0)) - reserved;
  // with a lot chosen by the customer a trade's loss is its own (0.02 lot may risk 3$), so no fixed amount is set aside for it
  const budget = strong => { if (!usdMode || (opt.real && +a.lot > 0)) return perUsd || 1; let r = perUsd;
    if (room + 0.01 < r) { if (strong && room >= Math.max(1, perUsd * 0.3)) r = Math.floor(room); else { note = note || "day_budget"; return 0; } }
    room -= r; return r; };
  for (const o of orders) {
    if (!o || !o.id || !o.sym || !o.st || !(o.d === 1 || o.d === -1)) continue;
    const s = a.seen[o.id];
    if (!s) {
      // first time this order is seen: only fresh entries are opened, never a late one
      const mark = { st: o.st, sl: o.sl, tp: o.tp, sent: 0, t: now };
      a.seen[o.id] = mark; changed = true;
      const strong = o.src === "h";
      const fresh = o.hit ? false : o.st === "pending" || (o.st === "open" && now - (o.at || 0) < MKT_LATE && now - (o.t || 0) < MKT_OLD);
      if (lock || !fresh) { skip(o, lock ? "daily_lock" : "late"); continue; }
      const r = budget(strong); if (!r) { skip(o, "day_budget"); continue; } mark.r = r;
      const extra = Object.assign(usdMode ? { riskUsd: r } : {}, +a.lot > 0 ? { lot: +a.lot } : {});   // a lot chosen by the customer: every trade on that lot
      if (o.st === "pending") { out.push(Object.assign({ id: o.id, sym: o.sym, side: o.d > 0 ? "BUYL" : "SELLL", risk, sl: o.sl, tp: o.tp, px: o.en, exp: o.src === "m" ? 7200 : LMT_EXP }, extra)); mark.sent = 1; }
      else { out.push(Object.assign({ id: o.id, sym: o.sym, side: o.d > 0 ? "BUY" : "SELL", risk, sl: o.sl, tp: o.tp, px: maxEntry(o), en: o.en, exp: WAIT_EXP }, extra)); mark.sent = 1; }
      continue;
    }
    if (!s.sent || s.closed) { if (s.st !== o.st) { s.st = o.st; changed = true; } continue; }
    // a school's waiting order that was never filled is only removed: if this broker did fill it, the position keeps its stop and target
    if (o.st === "done") { out.push({ id: o.id, sym: o.sym, side: o.src === "s" && o.res === "cancel" ? "CANCEL" : "CLOSE", risk: 0, sl: 0, tp: 0 }); s.closed = 1; s.st = "done"; changed = true; continue; }
    // s.w: this market signal waits at a limit. Target already reached without us, or waited too long: the order is removed.
    if (waitOver(o, s, now)) { out.push({ id: o.id, sym: o.sym, side: "CANCEL", risk: 0, sl: 0, tp: 0 }); s.w = 0; changed = true; continue; }
    if (o.sl !== s.sl || o.tp !== s.tp) { out.push({ id: o.id, sym: o.sym, side: "MOD", risk: 0, sl: o.sl, tp: o.tp }); s.sl = o.sl; s.tp = o.tp; changed = true; }
    if (s.st !== o.st) { s.st = o.st; changed = true; }
  }
  // forget orders the feed dropped long ago
  const ids = new Set(orders.map(o => o.id));
  for (const id of Object.keys(a.seen)) if (!ids.has(id) && now - a.seen[id].t > 4 * 864e5) { delete a.seen[id]; changed = true; }
  return { cmds: out.map((c, i) => Object.assign(c, { t: now + i })), changed, note, skips };
}

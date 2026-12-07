// Free MetaTrader 5 link (no subscription, no password): the customer runs the "Baqer Sniper" expert
// advisor in their own MT5. It polls /api/ea/poll with a personal token, executes the orders queued for it
// and reports back. One KV record per customer ("eas:<email>") keeps the queue, the last heartbeat and reports;
// it is written only when something changes or the heartbeat is older than a minute (KV write limits).
import { sign, unsign } from "./auth.js";
import { getJSON, putJSON } from "./app-store.js";

export const EA_SYMBOLS = { XAU: "XAUUSD", XAG: "XAGUSD", EUR: "EURUSD", GBP: "GBPUSD", BTC: "BTCUSD", ETH: "ETHUSD", SOL: "SOLUSD", XRP: "XRPUSD" };
const key = e => "eas:" + e;
export async function eaState(env, email) { return getJSON(env, key(email), { r: "", q: [], hb: null, rep: [] }); }
export async function eaSave(env, email, st) { await putJSON(env, key(email), st); }

export async function newEaToken(env, email) {
  const a = new Uint8Array(9); crypto.getRandomValues(a); const r = [...a].map(b => b.toString(16).padStart(2, "0")).join("");
  const st = await eaState(env, email); st.r = r; st.q = []; st.hb = null; st.rep = []; await eaSave(env, email, st);
  return sign(env.AUTH_SECRET, { k: "ea", e: email, r, x: Date.now() + 3650 * 864e5 });
}
// -> { email, st } or null
export async function eaFromToken(env, token) {
  const t = await unsign(env.AUTH_SECRET, String(token || ""));
  if (!t || t.k !== "ea" || !t.e || !t.r) return null;
  const st = await eaState(env, t.e); if (st.r !== t.r) return null;
  return { email: t.e, st };
}
export const eaConnected = st => !!(st && st.hb && Date.now() - st.hb.t < 90000);
export function eaClean(v, n) { return String(v == null ? "" : v).replace(/[^A-Za-z0-9 ._:@#+-]/g, "").slice(0, n || 40); }

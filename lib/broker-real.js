import { shimKV } from "./kvshim.js";
// Real trading accounts. Binance (spot) is live: every customer adds their OWN API key with
// trading permission only (withdrawals must be disabled, checked with Binance before saving).
// The key pair is stored encrypted (AES-GCM, key derived from AUTH_SECRET) under "bkey:<email>"
// and is never sent back to the browser. MetaTrader/OANDA links stay "pending".
import { getJSON, putJSON } from "./app-store.js";

const enc = new TextEncoder(), dec = new TextDecoder();
const b64 = u => btoa(String.fromCharCode(...new Uint8Array(u)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function boxKey(secret) {
  const h = await crypto.subtle.digest("SHA-256", enc.encode(secret + "|broker-keys|v1"));
  return crypto.subtle.importKey("raw", h, "AES-GCM", false, ["encrypt", "decrypt"]);
}
export async function seal(secret, obj) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await boxKey(secret), enc.encode(JSON.stringify(obj)));
  return b64(iv) + "." + b64(ct);
}
export async function open(secret, box) {
  const [iv, ct] = String(box || "").split(".");
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(iv) }, await boxKey(secret), unb64(ct));
  return JSON.parse(dec.decode(pt));
}
export async function saveKeys(env, email, keys) { await putJSON(env, "bkey:" + email, { box: await seal(env.AUTH_SECRET, keys), at: Date.now() }); }
export async function loadKeys(env, email) { const r = await getJSON(env, "bkey:" + email, null); return r && r.box ? open(env.AUTH_SECRET, r.box) : null; }
export async function dropKeys(env, email) { shimKV(env); if (env.AUTH_KV && env.AUTH_KV.delete) await env.AUTH_KV.delete("bkey:" + email); else await putJSON(env, "bkey:" + email, {}); }

/* ---------- Binance spot REST ---------- */
const BN = env => (env && env.BINANCE_API) || "https://api.binance.com";
async function hmacHex(secret, data) {
  const k = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return [...new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(data)))].map(b => b.toString(16).padStart(2, "0")).join("");
}
export async function bn(env, keys, method, path, params) {
  const q = new URLSearchParams(Object.assign({}, params || {}, { timestamp: Date.now(), recvWindow: 10000 })).toString();
  const sig = await hmacHex(keys.secret, q);
  const r = await fetch(BN(env) + path + "?" + q + "&signature=" + sig, { method, headers: { "X-MBX-APIKEY": keys.key } });
  let j = null; try { j = await r.json(); } catch (e) {}
  if (!r.ok) { const err = new Error((j && j.msg) || ("binance " + r.status)); err.status = r.status; err.code = j && j.code; throw err; }
  return j;
}
export const cleanKey = s => String(s == null ? "" : s).trim();
export const keyOk = s => /^[A-Za-z0-9]{20,128}$/.test(s);

// Checks the key with Binance: must trade, must NOT withdraw.
export async function verifyBinance(env, keys) {
  const rs = await bn(env, keys, "GET", "/sapi/v1/account/apiRestrictions");
  if (rs.enableWithdrawals) return { error: "withdraw_enabled" };
  if (!rs.enableSpotAndMarginTrading) return { error: "no_trade_permission" };
  const acc = await bn(env, keys, "GET", "/api/v3/account", { omitZeroBalances: "true" });
  return { ok: true, balances: balancesOf(acc) };
}
export function balancesOf(acc) {
  return ((acc && acc.balances) || []).map(b => ({ a: b.asset, free: +b.free, locked: +b.locked })).filter(b => b.free + b.locked > 0).slice(0, 40);
}
export const SYMBOLS = { BTC: "BTCUSDT", ETH: "ETHUSDT", SOL: "SOLUSDT", XRP: "XRPUSDT" };
export function maxOrder(env) { const v = parseFloat(env.MAX_ORDER_USDT); return isFinite(v) && v > 0 ? v : 100; }

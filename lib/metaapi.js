// MetaTrader link through MetaApi (metaapi.cloud): the customer gives login + server + trading password once,
// the password is passed straight to MetaApi (which keeps it encrypted and runs the MT5 terminal in its cloud).
// The password is NEVER written to KV, logs or any response. We keep only MetaApi's account id.
// Needs the Cloudflare secret METAAPI_TOKEN (MetaApi API token). Region: env.METAAPI_REGION (default "new-york").
const PROV = "https://mt-provisioning-api-v1.agiliumtrade.agiliumtrade.ai";
const client = region => `https://mt-client-api-v1.${region || "new-york"}.agiliumtrade.ai`;
export const maReady = env => !!env.METAAPI_TOKEN;

async function call(env, url, method, body, extra) {
  const r = await fetch(url, { method: method || "GET", headers: Object.assign({ "auth-token": env.METAAPI_TOKEN, "content-type": "application/json", accept: "application/json" }, extra || {}), body: body ? JSON.stringify(body) : undefined });
  let j = null; try { j = await r.json(); } catch (e) {}
  if (!r.ok && r.status !== 202) { const e = new Error((j && (j.message || j.error)) || "metaapi " + r.status); e.status = r.status; e.body = j; throw e; }
  return { status: r.status, j, retry: +(r.headers.get("retry-after") || 0) };
}
const tid = () => { const a = new Uint8Array(16); crypto.getRandomValues(a); return [...a].map(b => b.toString(16).padStart(2, "0")).join(""); };

// -> { id, region }  (throws with .code "bad_credentials" | "metaapi_error")
export async function maCreate(env, { login, password, server, platform, name, tx, tries }) {
  const t = /^[a-f0-9]{32}$/.test(tx || "") ? tx : tid(), body = { name: name || "Baqer " + login, type: "cloud-g2", login: String(login), password: String(password), server: String(server), platform: platform === "mt4" ? "mt4" : "mt5", magic: 20260, region: env.METAAPI_REGION || "new-york", reliability: "regular" };
  for (let k = 0; k < (tries || 6); k++) {
    let r;
    try { r = await call(env, PROV + "/users/current/accounts", "POST", body, { "transaction-id": t }); }
    catch (e) {
      const m = String(e.message || "") + JSON.stringify(e.body || {});
      const err = new Error(m.slice(0, 160)); err.detail = String((e.body && (e.body.message || e.body.error)) || e.message || "").replace(/password\S*/gi, "").slice(0, 160); err.code = /password|credential|authori[sz]|E_AUTH|login/i.test(m) ? "bad_credentials" : /server|E_SRV_NOT_FOUND|broker/i.test(m) ? "bad_server" : "metaapi_error"; throw err;
    }
    if (r.status !== 202 && r.j && r.j.id) return { id: r.j.id, region: body.region };
    if (k < (tries || 6) - 1) await new Promise(res => setTimeout(res, Math.min(5, r.retry || 3) * 1000));
  }
  const e = new Error("still validating"); e.code = "metaapi_slow"; throw e;
}
export async function maDelete(env, id) { try { await call(env, PROV + "/users/current/accounts/" + id, "DELETE"); } catch (e) {} }
export async function maState(env, id) { return (await call(env, PROV + "/users/current/accounts/" + id)).j || {}; }

const acc = (env, b) => client(b.region) + "/users/current/accounts/" + b.maId;
export async function maInfo(env, b) { return (await call(env, acc(env, b) + "/account-information")).j; }
export async function maPositions(env, b) { return (await call(env, acc(env, b) + "/positions")).j || []; }
export async function maOrders(env, b) { return (await call(env, acc(env, b) + "/orders")).j || []; }
export async function maTrade(env, b, t) { return (await call(env, acc(env, b) + "/trade", "POST", t)).j; }
export async function maSymbols(env, b) { return (await call(env, acc(env, b) + "/symbols")).j || []; }
export async function maSpec(env, b, s) { return (await call(env, acc(env, b) + "/symbols/" + encodeURIComponent(s) + "/specification")).j; }
export async function maPrice(env, b, s) { return (await call(env, acc(env, b) + "/symbols/" + encodeURIComponent(s) + "/current-price")).j; }

// broker symbol for our asset: exact name, or the broker's variant (XAUUSD.raw, XAUUSDm, GOLD ...)
const ALIAS = { US30: ["DJ30", "WS30", "DJI30", "DOW30", "US30CASH"], US500: ["SPX500", "SP500", "US500CASH", "SPX"], USTEC: ["NAS100", "US100", "NDX100", "USTECH", "NQ100"], XAUUSD: ["GOLD"], XAGUSD: ["SILVER"], BTCUSD: ["BTCUSDT", "BITCOIN"], ETHUSD: ["ETHUSDT"], SOLUSD: ["SOLUSDT"], XRPUSD: ["XRPUSDT"] };
export function pickSymbol(list, base) {
  const L = (list || []).map(String), up = s => s.toUpperCase();
  for (const want of [base].concat(ALIAS[base] || [])) {
    const ex = L.find(s => up(s) === want); if (ex) return ex;
    const pre = L.filter(s => up(s).startsWith(want) && up(s).length <= want.length + 5).sort((a, b) => a.length - b.length)[0]; if (pre) return pre;
  }
  return null;
}
// lots: by notional (usd) or by risk % of balance between entry and stop
export function lotsFor(spec, price, { usd, riskPct, balance, sl }) {
  const cs = +spec.contractSize || 1, step = +spec.volumeStep || 0.01, min = +spec.minVolume || 0.01, max = Math.min(+spec.maxVolume || 100, 50);
  let v = 0;
  if (usd > 0) v = usd / (price * cs);
  else if (riskPct > 0 && balance > 0 && sl > 0 && Math.abs(price - sl) > 0) v = (balance * riskPct / 100) / (Math.abs(price - sl) * cs);
  v = Math.floor(v / step + 1e-9) * step;
  if (v < min) v = min;
  if (v > max) v = max;
  return +v.toFixed(Math.max(0, Math.round(-Math.log10(step))));
}
// find an account already created at MetaApi (by login + server) — no password needed
export async function maFind(env, login, server) {
  const r = await call(env, PROV + "/users/current/accounts?query=" + encodeURIComponent(String(login)) + "&limit=100");
  const list = Array.isArray(r.j) ? r.j : (r.j && r.j.items) || [];
  const m = list.find(x => String(x.login) === String(login) && (!server || String(x.server).toLowerCase() === String(server).toLowerCase()));
  return m ? { id: m.id || m._id, region: m.region || env.METAAPI_REGION || "new-york", state: m.state } : null;
}
// every MetaApi account for this login/server (duplicates left by an earlier failed attempt)
export async function maFindAll(env, login, server) {
  const r = await call(env, PROV + "/users/current/accounts?query=" + encodeURIComponent(String(login)) + "&limit=100");
  const list = Array.isArray(r.j) ? r.j : (r.j && r.j.items) || [];
  return list.filter(x => String(x.login) === String(login) && (!server || String(x.server).toLowerCase() === String(server).toLowerCase())).map(x => x.id || x._id);
}
export async function maDeploy(env, id) { try { await call(env, PROV + "/users/current/accounts/" + id + "/deploy", "POST"); } catch (e) {} }

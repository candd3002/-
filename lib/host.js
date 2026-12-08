// Our own MT5 host (a small Linux server running MetaTrader 5 under Wine, one terminal per customer, each with the
// Baqer Sniper EA). Free alternative to MetaApi.
// - The host registers its RSA public key (POST /api/host/register, Bearer HOST_SECRET).
// - The app encrypts the trading password IN THE BROWSER with that key (RSA-OAEP): our server only ever holds
//   ciphertext it cannot read; only the host can decrypt it.
// - Jobs ("start" / "stop" a terminal) wait in KV "host:jobs" until the host fetches and acknowledges them.
import { json } from "./auth.js";
import { getJSON, putJSON } from "./app-store.js";
export const hostAuth = (request, env) => !!env.HOST_SECRET && (request.headers.get("authorization") || "") === "Bearer " + env.HOST_SECRET;
export const hostPub = env => getJSON(env, "host:pub", null);
export async function hostQueue(env, job) {
  const q = (await getJSON(env, "host:jobs", [])).filter(j => !(j.login === job.login && j.server === job.server));
  q.push(Object.assign({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t: Date.now() }, job));
  await putJSON(env, "host:jobs", q.slice(-50));
}
export { json };

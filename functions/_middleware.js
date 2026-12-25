// Gate for the whole site: without a verified-email session nobody gets the app (HTML, scripts or data).
// Only the sign-in page, the /api/auth endpoints and the brand images it shows are public. Promo videos under /media are public too.
import { readSession, json, isFreeEnv } from "../lib/auth.js";
import { loginPage, setupPage } from "../lib/login-page.js";
import { readShared } from "../lib/app-store.js";
import { getAccount, saveAccount, status } from "../lib/account.js";
import { grantGet, grantDel, grantValid } from "../lib/grants.js";
import { onboardPage, paywallPage } from "../lib/account-pages.js";
import { shimKV } from "../lib/kvshim.js";

// A page navigation (not a script, style, image or data file).
const isPage = p => p === "/" || p.endsWith("/") || p.endsWith(".html") || !/\.[a-z0-9]{1,6}$/i.test(p.split("/").pop());

// sw.js / push-config.js: the phone's service worker fetches them without the page's session (no secrets inside).
const PUBLIC = [/^\/api\/auth\//, /^\/api\/app\/broadcast$/, /^\/api\/ea\/(poll|report|auto-run)$/, /^\/api\/stripe\/webhook$/, /^\/assets\/(cover|me|apple-touch-icon|icon-192|icon-512|icon-maskable|badge)\.(jpg|png)$/, /^\/(logo|icon)\.svg$/, /^\/favicon\.ico$/, /^\/manifest\.webmanifest$/, /^\/media\/[a-z0-9-]+\.mp4$/, /^\/(sw|push-config)\.js$/];

// The maintenance flag is read from KV at most every 30 s per worker instance.
let CFG = null, CFG_AT = 0;
async function cfgCached(env) {
  if (!env.AUTH_KV) return {};
  if (!CFG || Date.now() - CFG_AT > 30000) { CFG = await readShared(env, "cfg", {}); CFG_AT = Date.now(); }
  return CFG;
}

// Browser protections on every answer: HTTPS only, no framing by other sites, no MIME guessing, no camera/geo; the microphone only for this app (voice analyst).
const SEC = { "strict-transport-security": "max-age=31536000; includeSubDomains", "x-frame-options": "DENY", "x-content-type-options": "nosniff",
  "referrer-policy": "same-origin", "permissions-policy": "camera=(), microphone=(self), geolocation=(), payment=()", "cross-origin-opener-policy": "same-origin" };
export async function onRequest(context) {
  const res = await handle(context);
  try { const out = new Response(res.body, res); for (const [k, v] of Object.entries(SEC)) if (!out.headers.has(k)) out.headers.set(k, v); return out; }
  catch (e) { return res; }
}
async function handle(context) {
  const { request, env } = context;
  shimKV(env);
  const url = new URL(request.url);
  if (PUBLIC.some(re => re.test(url.pathname))) return context.next();
  const html = { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-frame-options": "DENY", "referrer-policy": "same-origin" };
  if (!env.AUTH_SECRET) {
    if (url.pathname.startsWith("/api/")) return json({ error: "setup" }, 503);
    return new Response(setupPage(), { status: 503, headers: html });
  }
  const s = await readSession(request, env);
  if (s) {
    // Maintenance mode (owner panel): everyone except the owner sees the maintenance page.
    if (!s.owner && !url.pathname.startsWith("/api/auth/")) {
      const cfg = await cfgCached(env);
      if (cfg.maintenance) {
        if (url.pathname.startsWith("/api/")) return json({ error: "maintenance" }, 503);
        return new Response(maintenancePage(cfg.maintenanceMsg), { status: 503, headers: html });
      }
    }
    // Free trial / subscription and the linked trading account (customers only, needs KV).
    const p = url.pathname, api = p.startsWith("/api/");
    if (!s.owner && !(await isFreeEnv(env, s.email)) && env.AUTH_KV && !p.startsWith("/api/auth/") && !p.startsWith("/api/account/") && p !== "/api/account" && (api || isPage(p))) {
      const acct = await getAccount(env, s.email);
      let st = status(acct, false);
      if (!st.active) {
        // Free access the owner gave while KV was full: let them in, and save it in KV when possible.
        const g = await grantGet(s.email);
        if (grantValid(g)) {
          st = { plan: g.plan, active: true, needsBroker: false };
          try { const a = acct || { email: s.email, name: s.name || "", trialStart: 0, broker: null, createdAt: Date.now() };
            a.plan = g.plan; a.planUntil = g.plan === "free" ? 0 : g.until; await saveAccount(env, a); await grantDel(s.email); } catch (e) {}
        }
      }
      if (!st.active) {
        if (api) return json({ error: "trial_ended", plan: st.plan }, 402);
        return new Response(paywallPage(s.name, await cfgCached(env), s.email), { status: 402, headers: html });
      }
      if (st.needsBroker && !api) return new Response(onboardPage(s.name, st), { status: 200, headers: html });
    }
    const res = await context.next();
    // Signed-in pages must never be cached by a shared cache.
    const out = new Response(res.body, res);
    if ((out.headers.get("content-type") || "").includes("text/html")) out.headers.set("cache-control", "private, no-store");
    return out;
  }
  if (url.pathname.startsWith("/api/")) return json({ error: "signed_out" }, 401);
  return new Response(loginPage(), { status: 401, headers: html });
}

function maintenancePage(msg) {
  const m = String(msg || "نعمل على تحسينات جديدة. نعود قريباً.").replace(/[<>&"]/g, "");
  return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Baqer Sniper</title>' +
    '<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0a0a0b;color:#f4efe6;font-family:Tahoma,Arial,sans-serif;padding:16px;text-align:center}img{width:96px;height:96px;border-radius:50%;object-fit:cover;border:3px solid #d4af6a}b{color:#d4af6a;letter-spacing:.3em;font-size:13px}p{color:#a39b8d;line-height:1.8}</style></head>' +
    '<body><div><img src="/assets/me.jpg" alt=""><p><b>BAQER SNIPER</b></p><h1>التطبيق قيد التحديث</h1><p>' + m + '</p><p>— محمد باقر</p></div></body></html>';
}

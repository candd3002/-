// Customer accounts: 7-day free trial, plan, and the trading account linked to the app.
// Stored in the AUTH_KV binding under "acct:<email>". Without KV nobody is locked out
// (the trial cannot be tracked), so the app keeps working as before.
//
// Plans: "trial" (TRIAL_DAYS from first sign-in; now 0 = no trial), "pro" / "vip" (paid, until planUntil), "expired".
// Broker: { mode: "demo" | "real", provider, login, server, status, linkedAt, balance }
//   demo  -> the app's own paper account (works at once, virtual $10,000)
//   real  -> provider + login + server are saved, status "pending" until the live broker
//            connection is switched on. The trading password is NEVER sent to or stored here.

import { getJSON, putJSON } from "./app-store.js";

export const TRIAL_DAYS = 0; // no free trial: a subscription (or free access from the owner) is needed from the start
export const DEMO_BALANCE = 10000;
export const PROVIDERS = { mt5: "MetaTrader 5", mt4: "MetaTrader 4", binance: "Binance", oanda: "OANDA" };
export const PLANS = ["pro", "vip"];
// "free": access given by the owner, with no end date, until the owner removes it.

const key = email => "acct:" + email;

export async function getAccount(env, email) {
  if (!env.AUTH_KV) return null;
  return getJSON(env, key(email), null);
}
export async function saveAccount(env, acct) {
  if (!env.AUTH_KV) return;
  acct.updatedAt = Date.now();
  await putJSON(env, key(acct.email), acct);
}

// Called after a verified sign-in: first time starts the free trial.
export async function ensureAccount(env, email, name) {
  if (!env.AUTH_KV) return null;
  let a = await getAccount(env, email);
  if (!a) {
    a = { email, name: name || "", trialStart: Date.now(), plan: "trial", planUntil: 0, broker: null, createdAt: Date.now() };
    await saveAccount(env, a);
  } else if (name && a.name !== name) { a.name = name; await saveAccount(env, a); }
  return a;
}

// What the app and the gate need to know.
export function status(a, owner, now) {
  now = now || Date.now();
  if (owner) return { plan: "owner", active: true, trialLeftMs: 0, daysLeft: null, broker: a ? a.broker : null, needsBroker: false };
  // No saved account (new user, or KV refused the write): no access until a subscription or the owner's free access is saved.
  if (!a) return { plan: "expired", active: false, trialLeftMs: 0, daysLeft: 0, broker: null, needsBroker: false };
  const trialEnd = a.trialStart + TRIAL_DAYS * 864e5;
  let plan = a.plan, active = false, left = 0;
  if (a.plan === "free") return { plan: "free", active: true, trialLeftMs: 0, daysLeft: null, planUntil: 0, broker: a.broker || null, needsBroker: !a.broker };
  if (PLANS.includes(a.plan) && a.planUntil > now) { active = true; left = a.planUntil - now; }
  else if (now < trialEnd) { plan = "trial"; active = true; left = trialEnd - now; }
  else plan = "expired";
  return { plan, active, trialLeftMs: left, daysLeft: Math.ceil(left / 864e5), trialEnd, planUntil: a.planUntil || 0, broker: a.broker || null, needsBroker: active && !a.broker };
}

const clean = (v, n) => String(v == null ? "" : v).replace(/[<>"'`\\]/g, "").trim().slice(0, n);

// Validates a link request; returns { broker } or { error }.
export function makeBroker(body) {
  const mode = body && body.mode;
  if (mode === "demo") return { broker: { mode: "demo", provider: "baqer", status: "active", balance: DEMO_BALANCE, linkedAt: Date.now() } };
  if (mode !== "real") return { error: "bad_mode" };
  if ("password" in (body || {})) return { error: "no_password" };
  const provider = clean(body.provider, 12);
  if (!PROVIDERS[provider]) return { error: "bad_provider" };
  const login = clean(body.login, 40), server = clean(body.server, 60);
  if (!/^[A-Za-z0-9._@-]{3,40}$/.test(login)) return { error: "bad_login" };
  if ((provider === "mt4" || provider === "mt5") && server.length < 3) return { error: "bad_server" };
  return { broker: { mode: "real", provider, login, server, status: "pending", linkedAt: Date.now() } };
}

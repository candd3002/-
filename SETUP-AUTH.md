# Email sign-in setup (Resend + Cloudflare Pages)

Nobody can open the app (pages, scripts or data) without verifying their email with a 6-digit code.
Until the variables below are set, the site shows a "temporarily closed" page.

## 1. Resend
1. Create a free account at https://resend.com (3,000 emails/month, 100/day).
2. **Domains → Add domain** and add the DNS records it shows. Without a verified domain Resend only
   delivers to your own account email, so other people would not get their code.
3. **API Keys → Create API key** (permission: Sending access). Copy it (starts with `re_`).

No domain? Use Brevo instead (https://brevo.com, 300 emails/day, a verified sender address is enough):
set `BREVO_API_KEY` instead of `RESEND_API_KEY`.

## 2. Cloudflare Pages → your project → Settings → Variables and Secrets (Production)
| Name | Value |
|---|---|
| `AUTH_SECRET` | a long random string (e.g. from https://www.random.org/strings or `openssl rand -hex 32`) — type **Secret** |
| `RESEND_API_KEY` | the `re_...` key — type **Secret** |
| `MAIL_FROM` | `Baqer Sniper <login@yourdomain.com>` (an address on the verified domain) |
| `OWNER_EMAIL` | your email (optional, marks you as owner) |
| `ALLOWED_EMAILS` | optional, comma-separated: only these emails may enter. Leave empty = anyone who verifies |

Needed for the owner panel: **Workers & Pages → KV → Create namespace** `baqer-auth`, then in the Pages project
**Settings → Bindings → Add → KV namespace**, variable name `AUTH_KV`. It stores the owner panel
(official signals, analyst note, banner, profile links, maintenance mode, members list) and makes the
sign-in limits exact. Without it the app works, but owner changes cannot be saved.

## 3. Redeploy
Deployments → latest → Retry deployment (variables only apply to new deployments).

Sessions last 30 days. Changing `AUTH_SECRET` signs everybody out.

## The app
- `/` is the gold app (index.html + radar.js): live prices (biquote for gold/silver/FX, Binance for crypto),
  five schools on 15m / 1H / 4H from closed candles only, automatic signals announced once, journal,
  owner panel (More → لوحة التحكم, visible only to OWNER_EMAIL).
- `/classic.html` is the previous app, kept as a fallback.

## Real trading accounts (Binance)
- Customers link their own Binance account from the app (Link account → Real → Binance) with an API key that
  has **Spot trading only** and **withdrawals disabled**; the server checks this with Binance before saving.
- Keys are stored encrypted (AES-GCM, derived from `AUTH_SECRET`) in `AUTH_KV` under `bkey:<email>` and are
  never returned to the browser. Changing `AUTH_SECRET` makes stored keys unreadable (customers re-link).
- `MAX_ORDER_USDT` (optional, default 100): the largest real order the server will place per trade.
- MetaTrader 4/5 and OANDA links are saved as "pending" (no live execution yet).

## Free MetaTrader 5 link (no subscription)
- Customer: Link account → Real → MetaTrader 5 → saves login/server and receives a personal token.
- They download `/ea/BaqerSniperEA.mq5` from the app, put it in MT5 `MQL5/Experts`, allow WebRequest for
  `https://baqersniper.pages.dev` (Tools → Options → Expert Advisors), attach it to a chart with the token.
- The EA polls `/api/ea/poll` every few seconds, executes queued orders (stop, target, lot size from the risk %)
  and reports to `/api/ea/report`. No password ever leaves MT5. Re-linking issues a new token.
- `MAX_RISK_PCT` (optional, default 2): the highest risk % per trade the server will send.
- One switch ("تجريبي / حقيقي" on the home, robot and auto screens) decides where every mode executes:
  fast robot, auto trading and manual trades. On MT5 the fast robot opens by notional (amount × 100) with a
  safety stop at ~1% and closes with a CLOSE command at the end of its time (minimum 1 minute).
  `MAX_NOTIONAL_USD` (optional, default 50000) caps the notional of one robot trade.

## Direct MetaTrader link (password, no EA)
Customers can link MT5/MT4 with login + server + trading password. The password is sent once to
MetaApi (metaapi.cloud), which runs the terminal in its cloud; it is never written to KV or logs.
- Create a MetaApi account, copy the API token, and add the Cloudflare Pages secret `METAAPI_TOKEN`.
- Optional: `METAAPI_REGION` (default `new-york`).
- Without the secret, linking with a password answers `cloud_off` and the free EA link still works.

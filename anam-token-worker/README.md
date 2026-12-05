# Nina Anam token, memory and Signal Credits Worker

This Worker keeps the Anam API key server-side, returns a fresh short-lived session token for Nina's published persona, stores authenticated memory, and maintains the Signal Credits ledger in the existing Cloudflare D1 database. Public visitors remain on browser-only recent memory.

## Analytics transcript linking, December 4, 2026

Apply `20261204_analytics_conversation_link.sql` before releasing this Worker. At analytics start the browser submits the conversation ID returned by the token Worker for that connection. The Worker verifies the authenticated memory owner and enforces one call per conversation. A reconnect gets its own entry. An explicit empty transcript displays zero messages.

Older clients omit the field. The reader accepts a unique account-scoped overlap in both directions. Ambiguous calls stay unlinked. A support correction may persist a verified session link after confirming both IDs, authenticated ownership, diagnostic Anam session and call timing. Only analytics metadata needs to change. Regression coverage is in `test/admin-call-recovery.test.js` and `test/nina-analytics-client.test.js`.

## Deploy

Run these commands from `anam-token-worker`:

```powershell
npm install --global wrangler
wrangler login
wrangler secret put ANAM_API_KEY
wrangler secret put NINA_OWNER_ENROLLMENT_TOKEN
wrangler secret put NINA_OWNER_SIGNING_SECRET
wrangler secret put STRIPE_SECRET_KEY
wrangler secret put STRIPE_WEBHOOK_SECRET
wrangler d1 migrations apply nina-fok-memory --remote
wrangler deploy
```

When `wrangler secret put` prompts for a value, paste the API key from Anam Lab there. Do not paste it into a file or into Codex.

Copy the deployed URL printed by Wrangler, append `/session-token`, then replace the placeholder value of `ANAM_SESSION_TOKEN_ENDPOINT` in `js/nina-access.js`. Example:

```js
const ANAM_SESSION_TOKEN_ENDPOINT =
  "https://parallel-vision-anam-token.YOUR-SUBDOMAIN.workers.dev/session-token";
```

The Worker accepts production browser requests only from `https://parallelvisionlabel.com` and `https://www.parallelvisionlabel.com`; HTTP localhost and `127.0.0.1` origins are allowed for development.

## Owner activation

The enrollment token is verified only by `POST /owner/enroll` and must never be committed, persisted by the frontend, returned by the Worker, or printed in logs. After successful enrollment, the Worker permanently binds the current `visitorId` to Alejandro in D1 and returns a separate HMAC-signed owner credential. On Alejandro's browser, enroll once from the site console:

```js
await enrollNinaAlejandro("PASTE_ONE_TIME_ENROLLMENT_TOKEN_HERE")
```

The existing browser-only 20-message archive remains available if the server binding, owner credential, or network is unavailable.

## Owner memory endpoints

All memory endpoints require the HMAC-signed owner credential, a matching permanent D1 owner binding, and the production Origin header. Local profile fields never authorize memory access.

- `GET /memory/metadata?visitorId=...` returns counts and summary presence only.
- `GET /memory/export?visitorId=...` downloads the complete transcript as JSON.
- `DELETE /memory` deletes the complete owner memory graph.
- `POST /memory/messages` accepts validated completed user/persona messages.
- `POST /memory/conversations/end` closes a conversation and schedules consolidation.

## Signal Credits foundation

Migration `0003_signal_credits.sql` adds `signal_credit_accounts` (cached balance and lifetime totals) and the append-only `signal_credit_transactions` ledger. Both use the existing internal `users.id`, which is resolved only from a verified Clerk session. The browser never supplies or chooses a ledger user ID.

- `GET /api/nina/credits` returns the authenticated account's real balance and lifetime totals. The account is created once with a zero balance when first requested.
- `GET /api/nina/credits/history?limit=20&offset=0` returns recent signed transactions, with `nextOffset` when another page exists.

`creditSignalCredits`, `debitSignalCredits`, and `getSignalCreditBalance` are server-only functions in `src/credits.js`. Every mutation requires a positive integer amount, a controlled source, and a stable reference ID. The database's unique `(user_id, reference_id)` index makes retries idempotent. SQLite triggers apply the ledger entry and cached totals together and abort a debit that would make the balance negative.

There is deliberately no public credit mutation endpoint. For owner testing, first find the internal user ID using the verified Clerk subject, then insert a test ledger entry directly through D1. Use a unique reference each time; retrying the same reference will not credit twice:

```sql
SELECT id, display_name, role FROM users WHERE auth_subject = 'CLERK_USER_SUBJECT';

INSERT OR IGNORE INTO signal_credit_accounts
  (user_id, balance, lifetime_credited, lifetime_debited, created_at, updated_at)
VALUES
  ('INTERNAL_USER_ID', 0, 0, 0, datetime('now'), datetime('now'));

INSERT INTO signal_credit_transactions
  (id, user_id, amount, type, source, reference_id, description, created_at)
VALUES
  ('manual-' || lower(hex(randomblob(16))), 'INTERNAL_USER_ID', 25, 'credit',
   'manual_test', 'owner-test-2026-08-27-01', 'Owner test allocation', datetime('now'));
```

Run SQL through `wrangler d1 execute nina-fok-memory --remote --command "..."` from this directory, or use the D1 console. Never edit `balance` directly; ledger inserts are the source of truth.

## Signal Credits and Daily Signal

The public catalog at `GET /api/nina/credits/catalog` and the authenticated balance endpoint return the same pack IDs, credits, prices and availability. Checkout accepts the pack ID and verifies the Stripe price on the server. Fulfillment uses the original D1 purchase quote, including for retired or repriced packs.

See [WORK-STATE.md](WORK-STATE.md) for purchase entry points, verification and release status.

| Pack | Live minutes | Credits | EUR |
| --- | ---: | ---: | ---: |
| signal_200 | 20 | 200 | 11.99 |
| signal_300 (featured) | 30 | 300 | 15.99 |
| signal_600 | 60 | 600 | 27.99 |
| signal_1200 | 120 | 1,200 | 49.99 |
| signal_3000 | 300 | 3,000 | 99.99 |
| daily_signal (monthly) | 10 each UTC day | 100 each UTC day | 79.99 |

Set `NINA_ENABLED_PACKS` to the comma-separated verified pack IDs. The default retains the previously active 30- and 60-minute options. Test keys use environment-specific `STRIPE_PRICE_SIGNAL_<credits>` bindings. Keep test keys, test webhook secrets and test D1 isolated from production. Existing balances need no conversion. The verified welcome trial remains 30 wallet credits.

Apply the additive `20261202_daily_signal.sql` before setting `NINA_DAILY_SCHEMA=true`. Set `NINA_DAILY_PORTAL_CONFIG` to a same-mode configuration with end-of-period cancellation. Sandbox subscriptions also need `STRIPE_PRICE_DAILY_SIGNAL`. `NINA_DAILY_SALES=true` enables new subscriptions only after all release checks pass. Disabling new sales leaves purchased entitlements available. Portal configuration and signing secrets must remain available after a sales pause.

A unique checkout attempt holds an account through signup. Only a retrieved, paid EUR 79.99 monthly invoice records an entitlement period. Renewal adds a period and failed invoices grant none. UTC date and internal user ID determine the daily allowance. Daily calls reserve up to ten minutes, including available wallet credit after the daily portion. Provider-confirmed duration settles reservations. Missing end reports retain the hold for retry. A returning caller or balance refresh reconciles the provider record. Existing non-subscriber metering and owner bypass use their original paths.

Near a paid period boundary, the Worker issues a single-use ticket for the SDK to redeem through the `NINA_DEADLINES` Durable Object. At redemption the Worker checks confirmed invoice coverage and caps the Anam engine duration. A server alarm requests termination at the deadline. Settlement uses provider timestamps to allocate time before expiry to the daily allowance and time after expiry to the reserved wallet. The Worker deployment introduces the SQLite-backed Durable Object class in addition to the additive D1 migration.

### Checkout endpoint

`POST /api/nina/credits/checkout` requires a verified Clerk session and an allowed browser origin. Its JSON request contains only a pack ID:

```json
{
  "packId": "signal_300"
}
```

The Worker resolves the internal D1 user, creates a `signal_credit_purchases` reconciliation record, and creates a Stripe Checkout Session from the configured server-side Price ID. It returns the Checkout Session ID and Stripe-hosted URL. Production returns to `https://parallelvisionlabel.com/?ninaCredits=success` or `?ninaCredits=cancel`; allowed localhost and `127.0.0.1` origins return to the same local origin.

### Webhook endpoint

Configure the Stripe Dashboard endpoint as:

```text
https://parallel-vision-anam-token.parallelvision.workers.dev/api/stripe/webhook
```

Subscribe it to:

- `checkout.session.completed`
- `checkout.session.async_payment_succeeded`
- `checkout.session.async_payment_failed`
- `checkout.session.expired`
- `invoice.paid`, `invoice.payment_failed`
- `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`

The webhook intentionally accepts requests without a browser `Origin`. It reads the untouched request body and uses the official Stripe package with Web Crypto to verify `Stripe-Signature`. Successful fulfillment retrieves the Checkout Session and verifies its payment state, one-time mode, line-item Price ID, quantity, EUR amount, metadata, purchase record, authenticated user and original server quote before adding credits.

Stripe may deliver the same event more than once. The ledger uses the Checkout Session ID as `reference_id` with source `stripe_checkout`; the existing unique `(user_id, reference_id)` index makes replayed fulfillment idempotent. The purchase row is also updated idempotently. The ledger remains authoritative for balances, while `signal_credit_purchases` supports reconciliation and future refund handling.

Refunds and disputes require separate reconciliation.

## Live Nina usage (Phase 3)

The canonical conversion is defined in `src/live-usage.js`:

- 10 Signal Credits = 1 minute of Live Nina
- 1 Signal Credit = 6 seconds of Live Nina

Only an authenticated, successfully connected Live Nina/Anam transmission consumes credits. Page visits, account access, checkout, failed Anam startup and text-only conversation do not consume Signal Credits.

For normal users, `/session-token` requires a verified Clerk session and at least one real ledger credit before requesting an Anam session token. The Worker creates a pending `live_nina_sessions` record, and billing begins only when the authenticated browser reports that the Anam connection is established. The browser never supplies elapsed time, a debit amount, a balance or a user ID: the Worker derives the user from Clerk and computes completed six-second intervals from server timestamps.

The browser requests settlement approximately every 30 seconds and on session end. Each settlement aggregates newly completed six-second units into one `anam_session` ledger debit and uses a stable session/interval reference for retry idempotency. A final interval shorter than six seconds is not charged. Duplicate activation, settlement and end requests do not double debit.

The session's maximum billable duration is capped by its opening balance. If the real balance reaches zero, the Worker returns `exhausted`; the browser stops Anam, preserves completed memory work and offers the existing Get Signal Credits flow. The ledger trigger continues to prohibit negative balances.

Failed token creation leaves the usage session marked `failed` with no debit. Pending sessions ended before connection also debit nothing. The existing server-side `owner` role bypasses Live Nina consumption for development and testing; no owner email is hardcoded in the browser. Logged-out guests are asked to sign in and are never assigned anonymous financial balances.

### Test mode and deployment

Use Stripe test-mode Price IDs and `sk_test_...` while validating the integration. For local webhook forwarding, the Stripe CLI can forward test events to a locally running Worker:

```powershell
stripe listen --forward-to http://127.0.0.1:8787/api/stripe/webhook
```

Use the temporary `whsec_...` printed by `stripe listen` as the local `STRIPE_WEBHOOK_SECRET`. No real charge is required by the automated tests; Stripe interactions are mocked.

Apply the D1 migration before deploying the Worker:

```powershell
wrangler d1 migrations apply nina-fok-memory --remote
wrangler deploy
```

After a successful test Checkout, verify the purchase, ledger entry, balance and history:

```sql
SELECT * FROM signal_credit_purchases ORDER BY created_at DESC LIMIT 10;
SELECT * FROM signal_credit_transactions WHERE source = 'stripe_checkout' ORDER BY created_at DESC LIMIT 10;
SELECT * FROM signal_credit_accounts ORDER BY updated_at DESC LIMIT 10;
```

The authenticated `GET /api/nina/credits` and `GET /api/nina/credits/history` endpoints provide the corresponding account-facing verification.

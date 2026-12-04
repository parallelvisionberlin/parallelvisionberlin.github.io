# Nina FOK — Anam deployment

## Analytics transcript linking, December 4, 2026

[Release #1334](https://github.com/parallelvisionberlin/parallelvisionberlin.github.io/pull/1334) shipped the analytics correction in `ac3f4b863d07e602ee45eb81effd1c189b3be1ff`. The production D1 migration is recorded. Worker version `a3651f64-b09c-4060-893a-7cf344bd2ce3` received 100% of traffic. Both deployed read queries resolved the verified historical call and returned the preserved messages. The complete Worker suite passed 500 tests with two optional SDK controls skipped. All seven pull request checks passed.

The browser sends the token Worker's conversation ID when starting analytics. Its expected production SHA-256 is `a10994a14ef509ec9074104fa056887324ccb0a6b76220172a7445848d4cead5`. Verify the served `js/nina-access.js` on the public hostname after the Pages publish. The initial Pages deployment timed out twice during publication after a successful build. Worker deployment is independent of Pages. See the release PR for the final website check.

## Mobile access incident, December 1, 2026

The initial production access module matched `77f89e8bed42cfc1bdedb787ad08b9102e139bc7`. A stalled token or credit read could hold the shared pre-call interface indefinitely. The device request trace was unavailable. The production homepage also served HTTP directly, which previously selected the development Clerk and Worker configuration.

The recovery in `js/nina-access.js` bounds authentication and account reads, refreshes a rejected token once on read-only requests, and checks the authenticated account role before requiring a customer balance. A failed eligibility check offers a retry. The homepage and Nina project page upgrade the public HTTP URL while preserving the return path. The Worker independently authorizes session creation.

The controlled access matrix in `scripts/test-nina-web-browser.py` covers owner, funded, empty, guest, expired and refreshed sessions, email verification, stalled dependencies and network recovery. Run it without a real customer session. Verify the served JS against the release commit and check the production Worker CORS preflight and anonymous rejection. Physical iPhone and signed-in production observations require a device session.

## Architecture

The existing homepage access-code gate opens the Parallel Vision Nina interface. No paid session begins at that point. Only after the visitor presses **CONNECT** and grants microphone access does the browser request a short-lived token from the Cloudflare Worker. The Worker asks Anam for a stateful token for persona `a5663da5-5f5c-4600-b545-cbb58bd4e155`; the browser gives that token to `@anam-ai/js-sdk` and streams Nina into the existing video area.

A stateful persona token is used so the published Anam Lab persona remains the source of truth for Nina's Cara-4 avatar, Nina voice, GPT 5 Chat configuration, Knowledge Base, tools, system prompt, and Director Notes. Republishing changes in Anam Lab updates future sessions without duplicating those settings in this site.

The Anam API key stays in the Worker's encrypted `ANAM_API_KEY` secret. It must never be added to the website, repository, query strings, or logs.

## Worker setup and deployment

1. Open Anam Lab and create/copy an API key from the account's API key/developer settings.
2. In a terminal, enter `anam-token-worker`.
3. Install Wrangler if needed: `npm install --global wrangler`
4. Authenticate: `wrangler login`
5. Store the secret: `wrangler secret put ANAM_API_KEY`
6. Paste the key only into Wrangler's secure prompt.
7. Deploy: `wrangler deploy`
8. Copy the resulting `workers.dev` URL and append `/session-token`.
9. Paste that complete URL into `ANAM_SESSION_TOKEN_ENDPOINT` near the top of `js/nina-access.js`. This is the only frontend endpoint configuration point.

## Testing

Run `npm run build` for static verification. For local UI testing, serve the repository over HTTP (microphone access is unavailable from many `file:` pages) and confirm the gate, ready state, close button, Escape behavior, and the clean failure state while the endpoint placeholder remains unchanged. This consumes no Anam minutes.

After deployment, manually test one real call on a supported desktop and mobile browser: pass the gate, press CONNECT, allow the microphone, confirm Nina fills the viewport and can hear the visitor, then close with the X and verify the browser's microphone indicator stops. Repeat once with microphone permission denied and confirm no Worker token request occurs. The website never captures the visitor's camera.

## Teardown and tools

The client calls the SDK's documented `stopStreaming()` method on the X button, Escape, `pagehide`, and `beforeunload`. Pending token requests are aborted and attempt IDs prevent a late connection or duplicate stream. Anam Lab remains responsible for Nina's configured tools (`Knowledge_Olivia`, `end_call`, `change_language`, and `skip_turn`); no client-side duplicate handlers are installed.

## Reverting

Tavus runtime code is retained in Git history. To restore it, identify the last commit before **Replace Nina Tavus runtime with Anam SDK** using `git log`, then selectively restore the relevant Nina files from that commit. Do not reintroduce old deployment credentials without reviewing their current security and billing state.

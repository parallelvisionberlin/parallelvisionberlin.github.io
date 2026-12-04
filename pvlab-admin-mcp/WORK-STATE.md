# PV LAB private MCP connection, 2026-11-26

- Objective: extend the existing private admin MCP with explicitly authorized images.
- Baseline inspected: `7e116c68c6407f7164b80946f8c607a1a6742a3e`.
- Published source: `1a279a69133ea34f158c9d9d8daadfa4dfa0259d`.
- Implementation PR #1245; 4 MiB reference regression correction PR #1246; both merged.
- No real generation, purchase, balance adjustment or provider-paid test was performed.

## Implemented

- Five tools: image catalog, reference upload, immutable preparation, submission, status.
- Existing admin SELECT tools and Lab generation/accounting routes remain in use.
- Exact OAuth signature, issuer, audience, expiry, owner and scopes remain enforced.
- Image tools require separate pvlab:generate; read-only grants cannot invoke them.
- Named PVLabPrivateImages RPC entrypoint; no public HTTP impersonation route.
- Canonical owner link and active OWNER_DB role rechecked; customer wallets rejected.
- Explicit model, resolution, ratio, prompt, count, Moods and owned character references.
- Four-image batch maximum; two for PV Still/Soul 2; 4 MiB reference input maximum.
- Atomic single-use batch claim, fixed per-slot evidence and private audit records.
- Lost/failed attempts stop the batch; no paid retry, fallback, or additional variants.
- MCP returns 480px previews and 30-minute original links; no keys or raw provider data.
- ChatGPT Image remains the default; every PV LAB task requires fresh explicit opt-in.

## Consent limitation: not a completed chat-only connection

- Ordinary MCP arguments do not independently attest the user's original chat consent.
- No assistant-provided boolean, user-text quote, or self-issued authorization is accepted.
- Fully automatic chat-only consent is NOT established or enabled by this work.
- Implemented alternative: authorize the immutable batch from a separate PV LAB owner
  browser session, without a price review. No generation occurs on page load.
- Approval requires a verified Clerk session, same owner, PV LAB origin and request hash.
- OAuth clients have no approval RPC. The assistant must not approve through the browser.
- Generation stays disabled pending the owner's choice of this alternative or a separately
  reviewed trusted host attestation mechanism, plus completion of OAuth/account setup.

## Verification

- 185 backend/security/accounting/Owner checks and 17 admin/MCP SDK checks passed.
- Complete quote/submission/spend path exercised with signed owner-session fixtures.
- Concurrent requests, absent/expired/replayed authorization, foreign assets and full-size
  reference uploads tested with mocked providers/storage. Both Worker bundles passed.
- Production dependency audit: zero reported vulnerabilities.
- Broad comparison: baseline 1457 tests/42 failures; candidate 1468 tests/same 42 failures.
  No new failure names. A later isolated 4 MiB regression test also passes.
- Whole shared work index now validates; existing Teran record only lacked evidence:[].

## Actual publication and access

- Successful release: https://github.com/parallelvisionberlin/parallelvisionberlin.github.io/actions/runs/45913030422
- Final release job 140226014889 verified both existing Workers and private service binding.
- Existing live resources, variables and secret names preserved. Only additive D1 0069
  applied, after checking prerequisite credit migration 0068. Generation remains disabled.
- /health reports privateMcpImages=20261126-private-images-v1.
- Admin /health enabled=false; /mcp HTTP 503; anonymous owner-approval route HTTP 401.
- Approval HTML/JS/CSS are live at pvlab.studio; exact reviewed bytes verified.
- Live Clerk discovery has S256 and pvlab:read; pvlab:generate remains absent.
- No real owner OAuth token or authenticated ChatGPT tool call has been verified.
- Clerk dashboard is signed out in this environment. Complete its existing PV LAB Admin
  client scope, exact ChatGPT callback and audience; then verify the real owner identity.
- Keep generation disabled until the authorization boundary above is explicitly resolved.
- Detailed activation and rollback steps: README.md. Preserve existing account identities.

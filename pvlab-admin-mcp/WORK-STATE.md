# PV LAB private MCP connection, 2026-11-26

- Objective: extend existing owner-only admin MCP with explicitly authorized images.
- Baseline inspected: `7e116c68c6407f7164b80946f8c607a1a6742a3e`; historical admin PR #839.
- Source branch: `codex/pvlab-private-generation`; release SHA recorded after consolidation.
- Scope: pvlab-admin-mcp, private Lab RPC boundary, additive D1 tables, approval page.
- Existing admin SELECT tools and generation/accounting routes are preserved.
- No provider credentials leave the Lab Worker; no purchase, balance or training tool.
- No paid generation or payment was performed during implementation or verification.

## Implemented

- Five image tools: catalog, reference upload, immutable preparation, submission, status.
- Exact OAuth issuer/audience/signature/expiry/owner checks retained.
- Separate `pvlab:generate` required; existing read-only grants cannot call image tools.
- Named `PVLabPrivateImages` RPC entrypoint, not an impersonatable HTTP endpoint.
- Owner mapping rechecks the existing Clerk link and canonical OWNER_DB owner role.
- Customer-wallet identities are rejected before any private image operation.
- Prompts, models, sizes, count, Moods and owned reference/character assets are bound.
- Four-image batch maximum; two for PV Still/Soul 2 to match its existing slots.
- Stable preparation key, one atomic batch claim, per-slot job/quote evidence and audit.
- Interrupted/failed attempts consume permission; no retries, fallback or extra variants.
- Status returns previews and signed original links; never submits replacement jobs.
- ChatGPT Image default and fresh-per-task PV LAB opt-in policy are in server instructions.

## Consent limitation

- Standard MCP calls do not provide an independently attested user chat authorization.
- No model-supplied consent boolean, quote of the user, or self-issued token is accepted.
- The requested fully automatic chat-only authorization is NOT verified or enabled.
- Executable alternative: approve the exact stored request through a separate PV LAB
  owner browser session. No price review; one-use permission for this batch only.
- Approval requires a verified Clerk session, PV LAB origin, same owner and request hash.
- OAuth clients have no approval RPC capability. The assistant must not approve itself.
- Keep generation disabled unless this alternative is selected or a trusted host
  attestation mechanism is separately implemented and reviewed.

## Verified so far

- 184 backend/security/existing-function tests passed, including the complete existing
  quote/submission/spend path with a mocked provider and a signed owner session.
- 17 admin/MCP SDK tests passed; syntax and both Wrangler dry-run bundles passed.
- Production dependency audit: zero reported vulnerabilities.
- Live public checks: admin /health enabled=false; /mcp HTTP 503.
- Live Clerk discovery: issuer https://clerk.pvlab.studio, S256, pvlab:read;
  pvlab:generate is currently absent. These are actual HTTP observations.
- Cloudflare and Clerk dashboard browser sessions are signed out in this environment.
- Shared-index validation initially found a pre-existing missing evidence array on
  teran-studio. Added its empty required field without changing that task’s facts.

## Release and next action

- Consolidated release workflow reuses the existing GitHub Cloudflare secret.
- It preserves live variables/bindings, checks prerequisite credit migration 0068,
  applies only additive migration 0069, deploys both Workers with generation disabled.
- Reviewed source: `74d5a0f8129c82ce081b242e597394b399516b4e`, PR #1245.
- Dedicated private-images, admin verification and approved Image UI CI checks passed.
- Broader CI exposed one health regression (fixed: health never reads private bindings).
- Existing unrelated UI tests and Playwright Ubuntu support failures are being compared
  with baseline; do not claim whole-repository CI is green.
- Merge/deployment evidence still pending at this checkpoint; do not claim connected.
- Complete production Clerk OAuth client scope/callback/audience and owner authorization.
- Register/refresh the private ChatGPT MCP connection; verify real owner tool discovery.
- Detailed operator steps and exact activation/rollback gates: README.md.

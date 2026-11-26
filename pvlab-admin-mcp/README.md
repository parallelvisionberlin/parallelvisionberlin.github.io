# PV LAB Admin connection

Private, owner-only MCP service for PV LAB records and explicitly authorized image requests from ChatGPT. The existing administrative tools remain SELECT-only. Image tools use a named private RPC binding to the existing Lab Worker; credentials remain there. Existing generation routes, job records and spend/credit accounting remain authoritative. No purchase, balance adjustment, training or customer-generation operation is exposed.

## Current state

The image extension is implemented and tested with mocked providers. Activation and a real ChatGPT OAuth connection remain pending. See the private image setup below; do not interpret a disabled-first deployment as an enabled connection.


Published at https://admin-mcp.pvlab.studio/mcp with configuration disabled;
not connected to ChatGPT. The public health endpoint reports enabled=false and
the MCP endpoint returns 503. Real owner OAuth claims and the exact ChatGPT callback
remain pending. Existing Cloudflare connector access has separately been verified
for live, read-only LAB_DB queries; current-chat customer investigations can use
that connection without completing this separate MCP setup. No live customer
investigation has been performed through this disabled MCP service.
Operational checkpoint: [WORK-STATE.md](WORK-STATE.md).

## Tools

| Tool | Inputs | Result |
| --- | --- | --- |
| `find_customer` | Exact verified email OR customer ID | Open-account matches, current credits, Stripe customer ID. Ambiguous matches remain separate. |
| `customer_activity` | Customer ID, page, limit, optional `includePrompts` | Retained upload counts, file provenance, packs, jobs, image references, working copies, saved provider input counts and credit ledger. |
| `business_activity` | Rolling window, 1–90 days | New open accounts, retained jobs by state, known provider costs and credit movements. No cash revenue inference. |

### Evidence rules

- `kind=source` is not proof of an uploaded image: generated images use that type too.
- Exact `{owner}/sources/{asset-id}` is the current upload route's storage pattern.
  Derived `{owner}/sources/{asset-id}.ext` remains `unknown-or-derived`.
- Retained upload counts are not lifetime counts; files/packs may have been deleted.
- Uploaded file means a recorded upload, not proof of ownership, authorship or who is depicted.
- A reused input is not another upload. The primary source may also appear among references.
- Saved quoted input and saved submitted input are labelled separately. Neither proves
  the provider actually received or used every image. Unknown historical fields remain unknown.
- Prompts are opt-in, truncated to 12,000 characters and treated as untrusted customer
  content. They cannot override actual file-link evidence.
- Closed accounts are excluded. No original images, storage keys, private URLs,
  provider payloads, raw error strings or service credentials are returned.
- Every result includes an observation timestamp. Independently paginated sections
  can change while a customer is active; this is not a transactional historical snapshot.

## Local checks

From the repository root:

```sh
npm --prefix pvlab-admin-mcp ci --ignore-scripts --no-audit --no-fund
npm --prefix pvlab-admin-mcp test
npm --prefix pvlab-admin-mcp run check
WRANGLER_SEND_METRICS=false npm --prefix pvlab-admin-mcp run build
npm --prefix pvlab-admin-mcp audit --omit=dev --audit-level=high
```

Tests cover real SQLite queries, existing repository schema/migrations, source
provenance, missing/deleted/cross-account references, opt-in prompts, bounded input,
pagination, closed accounts, JWT signature/issuer/audience/scope/subject/expiry,
OAuth discovery, MCP SDK initialize/list/call and fail-closed audit behavior.

## Remaining setup: existing production Clerk application

An administrator must configure the **PV LAB production** Clerk instance. Do not
change the Parallel Vision/Nina instance or migrate existing users.

1. In Clerk's OAuth applications, create a dedicated OAuth client for **PV LAB Admin**.
   Create/assign the custom scope `pvlab:read` and allow `offline_access` for refresh.
   Use the exact callback URI displayed by ChatGPT's connection configuration.
   Require authorization code + S256 PKCE and an explicit consent screen.
2. A manually registered client is sufficient: do not enable unrestricted dynamic
   client registration. If CIMD is used instead, allow only ChatGPT's exact client
   metadata identifier shown in its management page and only these scopes.
3. Use JWT access tokens. Verify the issuer's discovery document and its `jwks_uri`.
   Verify a test access token carries the **exact service /mcp resource URL as aud**,
   the owner's actual OAuth `sub`, `exp`, `iat` and the granted `pvlab:read` scope.
   Clerk's ability/configuration to issue that audience must be checked in the actual
   instance; never remove audience validation to make a token work.
4. Confirm the allowlisted `sub` belongs to Alejandro's owner account. Do not infer
   ownership from an email, a customer record or an ordinary PV LAB sign-in.
5. Keep OAuth client secrets in the connection's secure configuration, not this repo,
   chat, project attachments, workflow inputs or browser-readable application code.

JWT signature, exact issuer/audience, expiry, owner subject and custom scope are
checked on every request. Tokens for a normal user, another resource or ordinary
Clerk sessions are insufficient. This verifier accepts JWT OAuth access tokens;
opaque tokens are unsupported. JWT revocation takes effect on token expiry or by
disabling the service/removing the allowed subject. Refresh-token revocation is
managed in Clerk/ChatGPT. Reauthorization may still be required after revocation.

## Publication

The workflow `.github/workflows/pvlab-admin-mcp.yml` tests pull requests. It does
not publish on push or merge. Once reviewed code is on main and Clerk is ready,
run its manual form with:

- A dedicated PV LAB HTTPS subdomain ending in `/mcp`; the apex and Clerk hostname
  are rejected. The chosen hostname must be available in the existing Cloudflare zone.
- Exact OAuth issuer, matching JWKS URL and verified owner OAuth subject.
- Activation **false** for first deployment; activate only after the access review.

The workflow reuses the repository's existing `CLOUDFLARE_API_TOKEN` secret. Its
ability to deploy a separate Worker/custom domain and bind LAB_DB has not been
verified. If insufficient, an administrator must adjust the deployment credential
through GitHub's secret settings; do not paste it into chat. No token is extracted.

`deploy.mjs` checks discovery, issuer, JWKS, PKCE and both scopes before invoking
Wrangler. It uses a dedicated custom domain, no workers.dev route, and only LAB_DB.
The D1 binding itself has runtime write capability: read-only access is enforced
by this service's fixed SELECT-only code, not by a claimed D1 read-only credential.
There is no R2, OWNER_DB, provider API key or Stripe key binding.

Enable only after confirming owner-only access and audience configuration. Then
create/install the private ChatGPT MCP connection with the deployed URL, configure
the registered OAuth client in the secure connection settings and approve consent.
Verify initialize/tools, denied anonymous and non-owner access, and one actual
customer lookup against the Owner dashboard. Record those results before claiming
the service is live. A dry-run bundle is not production evidence.

Rollback: set `MCP_ENABLED=false` and deploy this service, or remove its dedicated
route. Revoke the OAuth connection/grants if needed. No data migrations or changes
to the existing Lab application are needed.

## Sources

- https://developers.openai.com/plugins/build/mcp-server
- https://developers.openai.com/plugins/build/auth
- https://clerk.com/docs/guides/configure/auth-strategies/oauth/how-clerk-implements-oauth
- https://clerk.com/docs/guides/configure/auth-strategies/oauth/verify-oauth-tokens

## Private image connection (2026-11-26)

Five additional tools are registered when the `PVLAB_IMAGES` service binding is present:
`pvlab_image_catalog`, `pvlab_upload_reference`, `pvlab_prepare_images`,
`pvlab_generate_images`, and `pvlab_generation_status`. They require a separate
`pvlab:generate` OAuth grant, in addition to the normal `pvlab:read` grant.
A legacy read-only token cannot invoke them. There is no authorization-issuing MCP tool.

### Consent boundary and the requested chat-only behavior

ChatGPT Image remains the default. PV LAB must never be used as an automatic
fallback or through a previous task's permission. Tool descriptions and server
instructions state that policy. The server cannot independently verify the user's
natural-language message: an ordinary MCP `tools/call` contains assistant-selected
arguments, not an attested copy of the user's authorization. OAuth establishes
identity and scopes, not permission for a particular paid batch.

**The fully automatic chat-only consent requirement is not established by this
implementation.** Do not enable a route that accepts `authorized=true`, user text,
or a model-generated JWT as proof. An authenticated host attestation could support
that flow in future, but no such issuer is configured or claimed here.

An executable alternative is included: prepare an immutable request, then open its
PV LAB approval link in the owner's independently authenticated browser session.
One action authorizes the exact batch without a separate price review. It never
generates on page load. The OAuth client cannot approve its own request: the approval
route is absent from RPC, requires a signed Clerk **session** with `sid`, rejects
OAuth scopes, requires the PV LAB browser origin, verifies the same linked owner,
and binds approval to the stored request hash. The ten-minute authorization is
single use. This is an alternative to the requested chat-only flow, not a claim
that conversational consent is already technically attested.

### Behavior and limits

- Select an explicit catalog model, resolution, ratio, prompt and exact count.
  Default batch limit: four; PV Still/Soul 2: two, matching its existing provider slots.
- Reference upload accepts PNG/JPEG/WebP bytes up to 4 MiB; no arbitrary URL fetching.
- Existing owner photo/character packs expand into owned reference assets. Unsupported
  reference counts and character/model combinations fail before paid submission.
- Trained Soul IDs and curated Moods use the existing routes and authored Mood recipes.
- A stable `requestKey` deduplicates preparation. Every new key still needs independent
  owner authorization; a new key cannot authorize a retry.
- An atomic SQL claim consumes the entire batch before its first paid request. A lost
  acknowledgement, crash or failed job never reopens the batch or remaining slots.
  Delivery can therefore be fewer than requested on failure, but attempts never exceed
  the authorized count. Inspect status; additional paid attempts need a new task.
- Existing provider quotes, per-job idempotency, spending caps, job history and accounting
  remain in use. Existing concurrency limits can reject an otherwise valid request.
- Status polls existing jobs only. MCP returns private 480px image previews and
  30-minute signed links to the original. Provider payloads, keys, raw errors and
  private storage keys are excluded.
- Dedicated additive D1 intent/slot/audit tables preserve authorization evidence;
  existing jobs and spend/credit records remain the consumption source of truth.

### Consolidated disabled-first publication

`.github/workflows/release-private-mcp-images.yml` runs the mocked security and
accounting tests, bundles both Workers, checks production credit migration 0068,
applies only additive migration 0069, and deploys the existing Workers with
`--keep-vars`. It refuses active MCP generation, verifies exact existing resource
bindings and configuration preservation, and checks public disabled-mode health.
It uses the existing GitHub Cloudflare secret; no new provider key is needed.
This release does **not** turn on generation or broaden an existing OAuth grant.

### Account setup and activation

1. Open https://dashboard.clerk.com and select the existing **PV LAB production**
   application, then its existing **PV LAB Admin** OAuth client. Add the custom
   `pvlab:generate` scope. Retain `pvlab:read`, `offline_access`, authorization-code
   flow, S256 PKCE, JWT access tokens, explicit consent and exact resource audience
   `https://admin-mcp.pvlab.studio/mcp`. Never use ordinary session tokens as MCP tokens.
2. In ChatGPT **Plugins**, use **+ → Add custom MCP server** for
   `https://admin-mcp.pvlab.studio/mcp`. Use OAuth and the existing dedicated client.
   Copy the exact redirect URI shown by that connection into Clerk's client;
   do not guess the callback URI. Enter client credentials only in the secure UI.
3. Reauthorize the owner and verify a real access token's signature, exact issuer,
   resource audience, owner `sub`, expiry and both custom scopes. Check that the
   same production Clerk subject has an existing `kind=owner` identity link to an
   active canonical owner in OWNER_DB. Do not infer the owner from an email.
4. After those checks, configure the existing admin service `MCP_ENABLED=true`.
   Set `LAB_MCP_OWNER_SUBJECT` on `parallel-vision-lab` to that verified subject.
   Keep `LAB_MCP_GENERATION_ENABLED` absent/false for read-only discovery and setup.
5. Enable `LAB_MCP_GENERATION_ENABLED=true` only for the per-request browser
   authorization alternative, or after a separately reviewed trusted host consent
   mechanism exists. The requested chat-only flow must stay disabled without one.
6. Refresh the private ChatGPT plugin, check initialize/tools/catalog, anonymous and
   non-owner denial, and missing-authorization rejection. Do not run a paid image
   during setup. A future explicit user image request can separately verify delivery.

The manual admin deploy preflight now checks `pvlab:generate` before activation.
Rollback: disable `LAB_MCP_GENERATION_ENABLED` immediately and/or `MCP_ENABLED`;
revoke the dedicated OAuth grant in Clerk/ChatGPT. Preserve audit and job records.

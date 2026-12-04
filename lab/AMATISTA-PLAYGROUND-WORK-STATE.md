## November 22, 2026: emergency referral-link repair
- User confirmed `https://pvlab.studio/amatista` fails when opened, despite Studio showing the URL.
- The November 21 Cloudflare D1 provisioning run 44943974921 completed successfully and logged personal code `56E7D7LG`; the Worker release run 44943799587 also verified the dynamic API returned that same code.
- The original `/amatista /amatista.html 200` rewrite still required a JS module, a cross-origin Worker fetch, and Client-side redirect. It could silently fail after the short URL loaded.
- Replaced only this one link's Cloudflare Pages redirect with an HTTP 302 directly to `/?ref=56E7D7LG`. An explicit `/amatista/` route behaves identically; `amatista.html` offers a script-free fallback to the same verified target.
- No changes to roles, credits, Stripe, commissions, referrals schema, other studios or the Worker itself. Personal code was verified by live production D1 logs; this is not a guessed token.
- A one-time production GitHub Actions smoke-check fetches the actual custom-domain URL without auth after Cloudflare deployment and rejects non-302 responses or nonmatching query codes. Do not call the short link live until that passes.
- If the code ever changes due to account re-creation, update both redirect and fallback only after verifying the replacement code belongs to the current verified Amatista account.

## Partner-desk layout correction / 2026-11-22
- User supplied desktop screenshots showing Amatista Studio as a huge creative-landing hero and ~68px zero-count KPIs; asks to restore the established partner workspace flow.
- Replaced creative intro, Image Deck CTA and the three creation cards with the original five-partner flow: **Resumen / Clientes / Invitaciones / Comisiones / Guía**.
- Compact desktop 41px maximum KPI numbers (phone 32px), 148px partner header, matching shared Vitolas spacing, panels, borders, navigation and account shell.
- Overview orders: real personal invitation URL, verified registration/payment/subscriber counts, recent attributed clients, followed by the proper client, invitation and commissions tabs. No invented purchase revenue or payout totals.
- Commission module remains unavailable on the backend: UI shows owner's agreed 50%/20% terms but explicitly labels the financial report pending activation. No credentials, Stripe accounting, voucher budget or payout mechanism changed. Other partner components remain intact.
- Test coverage: 5-tab navigation, scoped DOM IDs, absence of Image Deck CTA, mobile/desktop synthetic Owner and collaborator, metric font limit, and partner auth isolation.
- Publication requires Cloudflare Pages success and real asset inspection. Neither GitHub merge nor synthetic signed-in tests proves a production Clerk session.

## Personal referral URL / November 21, 2026
- Stable public URL: `https://pvlab.studio/amatista` (page and Worker alias); resolves to Amatista's own referral code only if a verified, open account exists, with recent contact sync. It never falls back to another account.
- The existing database partner link table is constrained to Vitolas, Bellini and Robin. Amatista's vanity URL intentionally resolves directly from her verified contact and personal referral code. No database migration, no new commission policy or payout rights.
- The guarded Worker release checks for an existing, verified Amatista account and idempotently provisions one code if absent; it does not create an account, charge money, issue credits or change another partner.
- If her account does not yet exist or has not refreshed its verified contact, the URL must remain unavailable rather than misattribute leads. Her first verified Studio sign-in creates the code through the existing referral endpoint.
- **Important:** The referral attribution system and commission accounting are separate. Amatista's 50/20% partnership and payout workflow are not live; do not claim automated commissions or send a new onboarding email before finance approval and implementation.

## Naming update, 2026-11-21
- Canonical visible name: **Amatista Studio**. Opal Evolution remains the collaboration brand.
- Canonical route: `lab/amatista-studio.html`; `lab/amatista-playground.html` now redirects to it to preserve old links.
- The internal backend workspace slug `amatista-playground` is deliberately unchanged: no change to Clerk role hashing, authorizations, referral identity or persisted finance data.
- Both partner and Owner navigation now point to the canonical Amatista Studio URL. Worker `workspace.name` matches; release workflow checks an additive version marker and verifies Cloudflare bindings.
- The original naming and release records below are historical and not the current display name.

# Amatista’s Playground / Opal Evolution

## Scope and source / 2026-11-21
- User-approved private collaborator workspace, in Spanish, at lab/amatista-playground.html. It does not restore withdrawn public artist pages.
- Branch: feat/amatista-playground-20261121. Baseline main: 2e9e6fb3e64022861eca770b85b024339df4174f.
- UI: Inicio, Mi red, Invitar and Guía. Reuses established PV LAB partner/account shell with unique, responsive editorial styling.
- Front-end: lab/amatista-playground.html, .css and .js. Customer counts and personal referral links come only from guarded Worker endpoints.
- Authentication: verified, fresh Clerk partner email hash; existing requireOwner for admin route. Owner receives pending activation until the collaborator signs in.
- Backend: lab-worker/partner-dashboard.mjs adds read-only partner data and prevents alias registration/commission calculation for this new workspace. lab-worker/worker.mjs enables only the exact Owner GET route.
- Account menu and Owner menu are additive. Bellini, Robin and Vitolas policies are unchanged.
- No affiliate commissions, promotional-credit budget, payout, subscription privileges, wallet credits or paid provider jobs are created. Any financial agreement needs separate approval and tests.
- Existing PV LAB hero asset and real Image/Full Editorial/Video routes are reused.

## Verification and publication
- Pre-PR static inspection: JavaScript syntax parses; HTML control IDs match JS and are unique; CSS brace pairs balanced; exact role hash and Owner route present; no advertised unapproved commissions.
- Added tests to tests/lab-partner-dashboard.test.mjs for verified synthetic contact, Owner access, pending partner activation, cross-workspace isolation, attributed clients, no finance or credit entitlement, and HTML controls.
- Partner workflow watches the new page paths; existing required Image UI contract still runs.
- At authoring time source is only in a branch, not merged or published. Cloudflare Pages/Worker and real signed-in partner behavior remain unverified.

## Next action
- Run GitHub CI, correct failures, merge reviewed changes, and verify Worker and Cloudflare Pages release.
- Ask Amatista to sign in with her verified account and confirm owner and partner views separately.

## Backend release (separate from Pages)
- Worker is manual-only in the legacy migration-running workflow; do not use that historical script for this workspace.
- Scoped one-time publication: .github/workflows/release-amatista-worker.yml (main push of the workflow file only) runs role tests, snapshots live bindings, deploys with `wrangler deploy --keep-vars` and **no D1 migrations**, then confirms a unique read-only health marker, unauthenticated Owner guard and preservation of bindings.
- Until this release succeeds, the new private page cannot retrieve its backend workspace. A successful Pages check is not proof of Worker publication or real Clerk sign-in.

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

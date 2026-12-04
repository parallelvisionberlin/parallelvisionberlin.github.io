# Estero Estudio / PV LAB partner workspace
## Scope (November 24, 2026)
- Private Spanish-language collaboration dashboard for Estero (Parallel Vision artist), matching the approved compact partner flow, **not** a redesigned creative landing page.
- Canonical page: `https://pvlab.studio/estero-estudio.html`, source `lab/estero-estudio.html`.
- Five tabs: Resumen, Clientes, Invitaciones, Comisiones, Guía; no oversized KPI numbers, no Image Deck CTA, no new image generation or Stripe charge.
- Reuses the approved Vitolas partner shell; Estero-specific CSS and JS are isolated from Amatista and all other partners.
- Identity is protected by SHA-256 of the exact owner-supplied verified email, checked against the current Clerk verification and recently synced contact. The clear email is deliberately absent from the public repository.
- Owner can view Estero's dashboard via the existing `requireOwner` guard at `/api/admin/partners/estero-estudio`. Other partners are denied access.
- The personal referral URL comes **only** from Estero's own verified signed-in PV LAB account via `/api/customer/referrals`. It is not generated in advance. No unverified vanity alias `/estero` has been advertised.
- Referral and registration counters reflect only verified attributed rows. No existing referral records, permissions, budgets, balances or credits are modified.
- **No Estero commercial commission terms were approved**: no percentages, payable commissions, payouts, promotional voucher budgets or Stripe transfers are enabled; the dashboard states the agreement is pending.
- Pending first sign-in, Owner sees an activation state and no fabricated zeros or invalid personal URL.

## Implementation
- UI: `lab/estero-estudio.html`, `lab/estero-estudio.js`, `lab/estero-estudio.css`.
- Routing/authorization: `lab-worker/partner-dashboard.mjs` and `lab-worker/worker.mjs`.
- Navigation: `lab/account-menu.js`, `lab/owner.html`, `lab/owner.js` and account-menu version bumps on existing entry points.
- QA: synthetic verified/unverified/closed account and cross-partner isolation in `tests/lab-partner-dashboard.test.mjs`, responsive role-browser checks in `tests/lab-estero-estudio-browser.mjs`.
- Partner CI runs the existing financial security and customer tests, and the new Estero browser QA.
- A one-time guarded `.github/workflows/release-estero-worker.yml` deployment preserves live Cloudflare bindings and deploys the Worker without database migrations or money changes. Exact `/health` marker validates publication.
- Follow `RELEASE-PROTOCOL.md` and verify Cloudflare Pages check for the merged SHA independently of GitHub tests. A real authenticated Estero login remains unverified until he uses his registered and verified email.

## Current checkpoint
- Source branch: `feat/estero-estudio-20261124`; tests, PR, production verification pending as the initial work-state was authored.
- Next: complete role/browser CI, merge, confirm Cloudflare Pages/Worker production and ensure the account menu appears with Estero's actual session before inviting him.

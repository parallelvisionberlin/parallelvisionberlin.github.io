# Teran Studio / reusable PV LAB partner deck
Date: 2026-11-26. Branch: feat/teran-studio-activate-20261126 (rebased implementation on current main; preserves Estero and other partner changes).

## Approved boundaries
- A private, compact partner desk for the verified email specified by the owner.
- Owner access through existing Owner > Partners navigation.
- Copy the working 5-tab compact Amatista desk. Financial terms from another partner are **not** transferred.
- Backend recognizes one SHA-256 email allowlist entry, checked against a recently synced, verified and open Clerk account. Non-owners cannot inspect other workspaces.
- Public personal short link /teran resolves only if Tony's verified account exists and has a personal referral code. It does not create an account, borrow another code or invent attribution.
- No commission policy, payout promise, bonus budget, voucher allocation, Stripe charge or credit balance is created.
- Do not email the welcome until /teran is live, attribution is confirmed against Tony's code, and private/owner access are verified.

## Reusable files
- lab/partner-deck.js: reusable controller; slug, brand and alias are read from data attributes on the HTML body.
- lab/partner-deck.css: shared monochrome compact styling.
- lab/partner-link.js: shared strict branded-link resolver to the official PV LAB origin.
- lab/teran-studio.html and lab/teran.html: first instance. Clone only the two short page wrappers for a subsequent partner.
- Add subsequent approved identity to the partner registry and Worker route allowlists, then Owner/account menu; never copy another partner's finance eligibility.
- A future financial policy must be explicitly approved and tested before displaying amounts or enabling payouts.

## Status
- Source added in a feature branch. Production and real Clerk session are not yet verified.
- Tests and release checks must pass before merge. The Worker release is guarded by a read-only production check for migration 0068; it never applies migrations. Cloudflare Pages is separate.
- Scoped partner CI now includes workflow files in sparse checkout so the finance release gate is tested. CI, Cloudflare production and Tony sign-in require separate verification.
- Pending first verified account sign-in before activating its personal referral. If it does not exist, the branded link must show a pending message and no customer attribution.

## Server-side short-link correction, November 26
- `/teran` and `/teran/` use an HTTP 302 to the public Worker `teran/go` endpoint, which validates the approved identity and returns a 302 to the exact signed-in customer's verified immutable `/?ref=CODE`. Cross-origin client-side JavaScript is not required. If the customer account is not yet provisioned, it redirects to the static, script-free onboarding notice `/teran.html` rather than attributing someone else's clients.
- Existing `/api/partners/teran/link` remains the JSON endpoint for programmatic checks. Other partners' routes and URLs stay unchanged.

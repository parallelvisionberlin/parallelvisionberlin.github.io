# Teran Studio / reusable PV LAB partner deck
Date: 2026-11-23. Branch: feat/teran-studio-20261123.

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
- Regression baseline `448b82c2c880689c9b6520d5ba9ac5e7c2be6d89`: the new release-gate test failed because partner CI sparse checkout omitted `.github/workflows`, not because the gate was absent. The correction adds that directory and makes changes to the release workflow trigger the partner suite. Exact corrected-candidate CI is pending.
- Pending first verified account sign-in before activating its personal referral. If it does not exist, the branded link must show a pending message and no customer attribution.

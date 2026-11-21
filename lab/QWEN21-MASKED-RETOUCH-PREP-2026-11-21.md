# Qwen Image 2.1 masked Retouch: integration preparation (2026-11-21)

## Status update: merged implementation candidate, PR #1092 (2026-11-21)

The sections below describe the original **preparation** stage and remain as a
historical design record. Implementation now exists in the owner-only
`feature/pvlab-masked-retouch-release-20261121` branch and PR #1092:

- Edit defaults to Remove (SpicyAPI Object Eraser).
- Repair anatomy is Qwen Image 2.1 masked editing.
- Legacy FLUX remains optional; Replace Character/Outfit/Object/Location stays unchanged.
- Backend issues exact SpicyAPI bound quotes and uses existing idempotent job and
  failure-refund mechanisms with original-pixel masking.
- Customers cannot access the new models. The owner can use them after frontend
  publication and the dedicated Worker deploy both verify successfully.
- **Do not infer the feature is live from the PR or this file**. Confirm the
  exact `/health.maskedRetouchBeta` marker and public frontend bytes.
- No real-Qwen anatomy quality benchmark has been verified; maintain owner-only status.

## Decision / boundary

**Prepared, NOT LIVE.** This branch contains a standalone server-side input adapter with tests. No UI, quote, API route, job submission, credit debit, schema change or deployment is activated.

- Exact supported model route: `alibaba/qwen-image-2.1/edit` (SpicyAPI).
- One owner-authorized working image under `image_urls` and one aligned binary selection under `mask_url`.
- White areas are editable; black pixels protected. Existing `lab/precision-edit.js` exports black/white masks and client-side composites changed regions only. **Do not invert the mask.**
- The model advertises a local edit with `mask_url`, but may still regenerate undesirable anatomy or texture inside the region. Client-side original-pixel compositing is retained.
- `resolution: 1k` for initial tests, optional `2k` for final; `output_format: png`, `background: opaque`.
- Omit `aspect_ratio` for masked work: the provider documents it as ignored and source framing is retained.
- `enable_prompt_expansion: false` is carried for consistency but provider documentation says this field does not take effect when `mask_url` is present. Do not imply it prevents censorship.
- No FAL safety-checker flag is applicable to this Spicy route.
- Two separate models must not be conflated: `alibaba/qwen-image-spicy-edit/edit` is text-only, without mask; Turbo edit also lacks `mask_url`.

## Why test rather than replace FLUX immediately

SpicyAPI labels the route **Uncensored** and claims no extra platform content scan. This is a provider claim, not independent verification for every input. Consent, adult-only restrictions, privacy, and laws remain applicable.

Independent user reports are mixed:
- Positive: image-editing capability and masked workflows, especially edit-first vs text-to-image.
- Negative: severe limb/anatomy failures for pose changes, waxy skin, changed contrast and film grain, and unwanted edits/drift.
- Therefore: our primary use case is strictly *local anatomical correction*, not changing an entire human pose or regenerating the scene.

Sources checked:
- https://spicyapi.ai/es/models/qwen-image-2-1/edit
- https://spicyapi.ai/blog/uncensored-ai-image-to-image-api-guide
- https://www.reddit.com/r/StableDiffusion/comments/1wokni7/qwen_image_21_is_an_editing_beast/
- https://www.reddit.com/r/StableDiffusion/comments/1wv7lrn/terrible_qwen21_edit_results_how_to_improve/
- https://www.reddit.com/r/StableDiffusion/comments/1wlifs3/i_tested_qwen_image_21_for_image_restoration_and/
- https://www.reddit.com/r/StableDiffusion/comments/1woo79h/qwen_image_21_masked_inpainting_working/

## Vendor estimates, NOT verified binding customer quotes

SpicyAPI's public guidance at time of research:
- 1K, one reference: **$0.036 per image**; at default 460 credits/USD, about **17 credits**.
- 2K: **$0.048 per image**, about **23 credits** at the same multiplier.
- Avoid 1.5K initially: **$0.072**, despite the intermediate pixel tier.
- These figures are published rate illustrations only. The Worker must call SpicyAPI `/jobs/quote` with the exact user-approved body, then reserve the provider's `maxCharge`. Existing D1 quote/debit parity and Stripe customer wallet apply; NEVER hardcode public prices in production or have browser select prices.

## Rollout implementation checklist (not yet completed)

1. Keep the existing viewer Retouch/Brush/Erase UI. Add a distinct **Repair Anatomy (Qwen 2.1)** action without changing FLUX edit behavior.
2. The source and mask stay in private R2; verify ownership, PNG dimensions, file limit, one source and same aspect ratio using existing `quotedEdit` checks. Server creates signed input URLs, not user-provided arbitrary URLs.
3. Use `qwen21MaskedRetouchInput` to serialize the payload on the server. Request the exact `/jobs/quote` under the existing owner/customer Spicy credential (no extra credential or unauthenticated client access).
4. Ensure quote payload, source IDs, mask ID and selected model are immutable and bound to one idempotent SpicyAPI `/jobs/createTask` submission; reuse the existing job monitor, owner budget/credit debit and definite-failure refund.
5. Use existing result compositing to preserve the original photograph's pixels OUTSIDE the mask. Test resolution changes and output scale; reject incompatible results before commit. Do not save a full regenerated scene as the only result.
6. No silent auto-retry or extra customer credit debit. Provider rejection is a definite failed job with existing idempotent refund. If an output is technically valid but looks wrong, do not automatically classify a legitimate dark scene as failed; add review/issue flow.
7. Start owner-only and off by default. No customer UI or checkout until validation and production health check. Keep audit evidence of exact provider cost and output status without logging private images.

## Acceptance matrix: owner-authorized or synthetic examples only

Compare one sample per case with before/after, mask, provider status, billed cost, and exact preserved pixels:
- Duplicate leg over bedsheets
- Extra hand or fingers with adjacent real fingers protected
- Two intertwined adult silhouettes with a narrow mask
- Natural unclothed adult skin context where authorized, without assuming provider acceptance
- Dark/black garment and nighttime scene: avoid false black-pixel censorship detection
- Film-grain / warm skin / colored light fidelity

Targets for pilot: **zero charged provider-rejected images**, **zero changes outside mask** in saved final composite, **no uncontrolled extra limbs** in at least 5 of 6 samples before widening rollout; monitor cost per accepted result rather than cost per API request. Six samples are a pilot, not a statistically validated success rate. Do not silently refund subjective aesthetics or promise anatomy repair is flawless.

Possible alternative for pure object deletion: `spicyapi/object-eraser-v1/edit` with optional `mask_url`, public rate $0.03. It is **not equivalent** to anatomy reconstruction; evaluate separately rather than routing automatically.

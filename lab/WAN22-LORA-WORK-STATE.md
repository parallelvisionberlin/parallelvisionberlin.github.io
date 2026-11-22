# Wan 2.2 LoRA Video owner beta (2026-11-22)

## Scope and source
- Owner requested integration of external trained Wan 2.2 character LoRA video via SpicyAPI without replacing existing Wan 3.0, Krea 2, or customer pricing.
- Starting main commit: `22927cc099a9f27b030e84180d447a0a4573153c`. Branch `feat/pvlab-owner-wan22-lora-20261122`.
- SpicyAPI documents `alibaba/wan-2.2-lora/text-to-video` and `alibaba/wan-2.2-lora/image-to-video`, with separate high/low LoRA URLs, 5/8 seconds, 480p/720p, prompt and optional Start frame. T2V ratio 16:9 or 9:16; I2V ratio follows the image. Silent output.
- WaveSpeed Wan 2.2 Image LoRA trainer is documented for a ZIP of 10+ images and returns two trained high/low adapters. Compatibility with SpicyAPI has NOT been tested using Alma weights.

## Code
- `lab-worker/wan22-lora.mjs`: explicit model IDs, strict settings and HTTPS LoRA input; separated high/low weights; no unsupported audio, extra photos or end frame.
- `lab-worker/worker.mjs`: owner-only request enforcement on quote/draft, and again at submission; reuses existing SpicyAPI bound quote, idempotent createTask, wallet and job status; no backend LoRA training or automatic generation.
- `lab/video-models.js`, `lab/video-model-picker.js`, `lab/lab.js`, `lab/studio.html`, `lab/video-wan-lora.css`: experimental model entry available only to authenticated owner, manual direct weight URLs and strength, Text or one Start frame, 480p/720p 5/8sec.
- `tests/lab-wan22-lora.test.mjs`: contract, source acceptance and owner gate tests.
- No private media, provider keys or actual weight URLs are committed.

## Status / next action
- Implementation branch only. PR review and CI required; no merge, Cloudflare Worker deployment or signed-in production generation verified yet.
- No training submitted and no supplier charge as part of this change.
- Owner needs a successful Wan 2.2-compatible trained high/low LoRA pair hosted at direct HTTPS URLs, such as WaveSpeed's image-LoRA training output.
- After tests/merge, verify exact Cloudflare Pages + Worker release; owner can use Video Studio > Wan 2.2 Character LoRA > Text or Start, paste URLs, check live quote, and authorize one 480p/5s generation. First compare the result against baseline and check weights compatibility before customer release.

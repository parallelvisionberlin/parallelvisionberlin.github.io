# ALTER HD makeup pilot: controlled test handoff

Status: prepared, no paid runs or active mapping changes. Existing branch review/alter-hd-makeup-pilot synchronized at 6ee68a2ca2331a2a634c0c158ac0bf292730769e; eight assets originally imported at cf69e9c2574cbccf0300a63c2c460754d209d36d. PR #1261 already merged. Do not repeat the import.

## Stage 1: Graphic Liner only
Use the same owner-authorized, non-customer synthetic portrait, file bytes and dimensions for all three arms. Use Seedream 5.5 (engine seedream55), 1.5K, Auto (record resolved aspect ratio), strength 50, PNG, Hair/Light/Color Original, Skin Natural (existing default; record it), empty creative direction. Keep identical prompt and reference roles. Verify all actual settings, not just labels.

| Arm | Reference 2 |
| --- | --- |
| baseline | lab/visuals/beauty/atelier/alter-makeup-graphic-20261108-v2.webp |
| HD A | lab/visuals/beauty/references/alter-makeup-graphic-a-hd.webp |
| HD B | lab/visuals/beauty/references/alter-makeup-graphic-b-hd.webp |

A SHA-256: 852d2a23c3fac186f7c5939bd6dec9e7707325ce43d105ed4956746d04872bdc
B SHA-256: dee8de5e728e69ab57b9f8c9a0591bb515aa780250ed439103ce584312e8d6d8

Use an authorized isolated test browser/session or local review checkout. If supported, override only the existing graphic entry in the generation registry module for the test browser, with the exact candidate bytes served locally or intercepted in that session. Do not change the public registry, use a public query-string override, bypass authentication, modify Worker/provider routing, or send customer data. If no safe authorized test environment is available, stop before submissions. Fresh page/session for each arm to avoid reusing makeupSources cached upload ID; verify actual Reference 2 bytes/hash, upload ID and quote referenceSourceIds. Keep normal exact quote validation, credit checks and job submission deduplication.

Prepare quotes first. Record the actual per-arm credit quotes and total; obtain owner approval for paid runs before submitting. At most three jobs initially; never retry uncertain submits, reconcile in History first. Record accepted job IDs, actual provider/model, source and reference hashes/IDs, resolved settings, prompt, credit and provider settlement, result images and outcome. Do not claim identical seed unless it is actually supported and verified. A single run per arm is an exploratory comparison, not statistical proof.

## Acceptance rubric
Score each arm 0–5 for identity preservation, graphic wing shape/placement, natural skin texture, and preservation of hair/pose/wardrobe/background. Reject any result with material identity drift or unwanted scene changes regardless of makeup score. Compare outputs at same scale and inspect eye crops separately. Do not auto-select a reference by complexion. Do not alter active mappings until an owner-approved winner is documented. Extend to Plum, Twiggy Lashes and Wet Lid only if the pilot merits additional spend.

## Separate framing work
PR #1260 is separate: review its current Beauty Studio browser artifacts, including all Makeup rows at both sizes. Do not confuse visible scroll clipping with image cropping; source-level baked-in lettering/borders cannot be removed with CSS without potentially hiding makeup. Do not merge before visual acceptance.

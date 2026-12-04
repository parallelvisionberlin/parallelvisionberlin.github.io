# PV LAB Motion Effects active work state

Updated: 2026-10-16
Scope: Discover and use three creative Motion Effects via the existing Video Studio.
Release: PR #248 merged to main at `81ffd4b6547b40334f7c8225ad2f36a73f1bd0af`.
Deployment: GitHub's Cloudflare Pages check reports **Deployed successfully** for `81ffd4b`, with preview `https://1d4a93a9.pvlab-studio.pages.dev`. The custom `pvlab.studio` hostname could not be independently fetched from this environment, so domain-level smoke remains unverified.

## Owner-only preview gate (2026-10-16)
- While Effects are being tested, the Effects tab is hidden from the public Studio until a signed-in session returns server-verified `owner: true` (and `customer` is not true). The existing client `owner` flag alone is not sufficient; it just means authenticated.
- HTML defaults to `hidden` and CSS enforces it before authentication, preventing a navigation flash. Non-owner direct `?effects=1` links are cleaned without opening the experimental gallery.
- Effect selection, gallery selection and upload handoff also check the verified owner role. Customer Video Studio and its pricing/generation workflows remain unchanged.
- Owner/customer browser regression tests cover the visibility, direct-link rejection, owner entry and sign-out/downgrade behavior. The Effects recipes remain experimental, with no provider results guaranteed.

## Product decisions
- Header gets a dedicated **Effects** entry alongside Image and Video.
- Effects opens an editorial gallery, initially three presets: Liquid Metal, Fabric Storm, Ghost Motion.
- Poster photographs are existing PV LAB-owned site assets, explicitly labeled direction studies, **not** generated effect demonstrations.
- Selecting a card opens normal Video Studio in Start frame mode with an editable effect prompt, a specific model, 5-second duration, 720p output and audio disabled.
- Liquid Metal and Fabric Storm require enabled Seedance 2.5. Ghost Motion requires enabled Seedance 1.5 Pro. If unavailable, selection fails without changing models or submitting work.
- Effect selection never triggers quote or paid generation. Video's existing live credit quote, confirmation dialog, D1 ledger, provider handling, security and queue remain untouched.
- In Video, the compact Effect card has Upload and From Gallery actions.
- Private Gallery offers up to 24 recent completed images, from at most five history pages. Thumbnails use existing private thumbnail API and session cache. Choosing one loads its original protected asset into the start-frame input.
- Extra references/end frame are cleared only after explicit confirmation. A selected original start frame is preserved.
- Custom video, handoff from Image and normal Video mode remain available. No provider safety behavior is changed.

## Changes
- `lab/video-effects.js`: fixed, auditable effect catalogue, fail-closed capability resolution and cards.
- `lab/video-effects.css`: gallery, selected-preset controls, private Gallery picker, mobile/reduced-motion styles.
- `lab/studio.html`: navigation, page, controls, Gallery dialog and cache key.
- `lab/lab.js`: navigation, apply preset, reuse existing model controls and customer video quote, private-image selection.
- `tests/lab-video-effects.test.mjs`: presets, provider capabilities, assets, fail-closed checks and contract anchors.
- No Worker modification, migration, provider keys, credit rates or billing changes.

## Verification and remaining work
- `tests/lab-video-effects.test.mjs` verifies all model/recipe and credit-review contracts and fails closed for disabled models. The `private-lab` job passed.
- `tests/lab-motion-effects-browser.mjs` plus `.github/workflows/pvlab-motion-effects.yml` verify three cards, selecting Liquid Metal, preserved video settings, private Gallery original-image handoff, explicit pricing review, no paid submission, and desktop/mobile overflow. The isolated `motion-effects` check passed on the feature commit and on merged main.
- `tests/lab-mood-nav-browser.mjs` now expects six text tools; the `masthead` test passed. Static build validation passed on the merged commit.
- Existing unrelated end-to-end workflows may report pre-existing Image, Upscale or Soul layout failures, so do not claim the whole repository CI suite is green.
- No Worker changes, database migrations, provider calls, or paid generations were performed. No actual effect-output quality or reproducibility has been verified.
- Before marketing effects with video previews, deliberately test several user-owned photographs per preset with explicitly authorized paid jobs, curate only repeatable results, and replace the illustrative static posters with verified owned generated video previews.
- If a model/account is disabled, explain it; never silently fall back to another provider or bypass safety policies.

## Owner-only template addition (2026-11-23)
- Add **Private Jet Muse** after Metro Blonde in the existing owner-verified Effects gallery, using the user-supplied five-second video with a slow push-in toward the subject's face. Original video hosted on the same fal preview CDN as Metro Blonde: `https://v3b.fal.media/files/b/0ab38d49/C8HLvyQeqemV2N_iyT8he_ebb91cc4-c9be-478b-9fe2-a5b685209498.mp4`.
- Use the unchanged Seedance 2.5 Transform / Replace Character handoff. The source clip guides camera/motion; the user's uploaded identity photos supply the replacement person. The approximately 5.056s clip rounds to 5 seconds for pricing. No paid job, changes to owner-only access, customer billing, wallet, provider accounting or safety controls.
- Cards show their own duration and use template-specific source filenames/failure messages. Existing Metro Blonde stays available.
- Focused tests cover both catalog entries and desktop/phone owner-gallery selection, identity-photo handoff and no paid submissions. Actual replacement-output fidelity remains untested until the owner elects to generate.

## Superclub template addition (2026-11-23)
- Owner source `NINA SUPERCLUB1.mp4` is 1080×1920 H.264/AAC, 21.409s. The latter segment includes baked-in promotional captions and end cards.
- Original uploaded source: `https://v3b.fal.media/files/b/0ab39a5f/PwTs7pG6zOQ8n6EE6ynje_NINA%20SUPERCLUB1.mp4`. Clean first 10 seconds trimmed using fal video utility (verified output duration 10s): `https://v3b.fal.media/files/b/0ab39a66/I1jHVthVa007IVrUM7f7d_output.mp4`. Avoid marketing end cards and reduce customer source duration.
- Third card: **Superclub**. Existing Seedance 2.5 Transform / Replace Character flow. Target only the lead adult woman in black leather; preserve the futuristic android and other clubgoers. 10 seconds, 720p, audio off. Selection does not generate or quote.
- Leave the first two effects, owner-only visibility, credit and wallet handling, safety policies and provider integration unchanged. Output fidelity awaits an explicitly authorized paid test.

## Night Drive Duo (2026-11-23)
- Owner supplied a 5.056s 834×1112 H.264 backseat video, with a blonde woman on frame-left and dark-haired man on frame-right, plus a still reference. Original uploaded on fal: `https://v3b.fal.media/files/b/0ab39baa/jOWF9gln0dBMdcK0tKYp2_11c33da1-9958-4a6c-9146-201e941c17bf.mp4`.
- Five-second trimmed output (confirmed duration 5): `https://v3b.fal.media/files/b/0ab39bcd/N5m6bBt0VDSBH5hQoq-kY_output.mp4`. The video is 3:4; gallery card is 9:16 but shows it contained, not cropped, preserving both people.
- Fourth owner-only Effects card **Night Drive Duo** shows two upload slots, WOMAN left and MAN right. Both references required; order preserved in Transform and notes. Backend recognizes a two-person prompt and explicitly maps @Image1 to left woman and @Image2 to right man. With only one image, fail before quote.
- Existing three templates remain single-person. No changes to price accounting, wallet, safety, customer gating or paid generation. Quality of dual-character replacement is untested pending deliberate user-controlled generation.

## Template metadata + Afterhours Kiss (2026-11-23)
- Catalog entries carry structured `metadata`: primary `collection`, array `moods`, array `functions`, array `tags`; these are descriptive catalog fields, not automatically PV LAB Image Mood IDs. Grouping/filter UI is a separate future feature.
- Owner clip 720×1280, H.264/AAC, 5.056s: `https://v3b.fal.media/files/b/0ab39bf2/gTHGnosBWqeVAo_bWdjEQ_d09e1174-5b8e-4522-8343-a842ca5ffdf2.mp4`. Verified 5-second edit: `https://v3b.fal.media/files/b/0ab39bf6/Yo5h9Ggw7YZlMnm1iG0aA_output.mp4`.
- Fifth Effects card **Afterhours Kiss** (Romance, Dreamy), choice of woman / man / both: one identity image for either single subject, two images in ordered separate left/right slots for both. The browser handoff uses explicit subject prefix; backend compiler preserves the unselected person. All two-subject transforms remain bounded to exactly two photos. Existing Night Drive Duo still requires two.
- Owner-only, no automatic quote/job. Production requires coordinated manual Worker deployment before enabling this new client card. No real replacement-quality output verified.

## Backseat Trouble (2026-11-23)
- Sixth owner-only Effects card. User source is a 720×1280 H.264/AAC, 5.056s couple laughing in a night-drive limousine with direct flash. Uploaded original: `https://v3b.fal.media/files/b/0ab39c9b/iKzdDKleeO3KkrQ-2dZxb_832552d1-5960-4d9e-8e93-09bfda319a02.mp4`; trimmed exactly 5s (verified by utility) to `https://v3b.fal.media/files/b/0ab39c9e/UoQwJKVwwiaT6bg2JwgtI_output.mp4`, ~1.55MB, avoiding 6s duration rounding for customer quote.
- Collection Fashion Editorial, moods Night Flash / Afterhours / Playful, functions Replace Character / Replace Couple, tags rockstar, limousine, couple, laughter, direct-flash, nightlife, fashion-film. Metadata for future grouping, without changing present UI.
- Unlike previous duo videos, **man is frame LEFT, woman frame RIGHT**. Woman/Man/Both selector uses per-scene `subjectSides` and prompt marker `SUBJECT-LAYOUT: MAN-LEFT WOMAN-RIGHT.` to route references correctly. Existing templates retain the old default orientation. Worker requires separately verified deployment before real output matches the new mapping. No paid provider generation performed.

## Effects instant preview posters (2026-11-23)
- Owner screenshot showed blank/black cards after navigation; previous lazy video handler used preload=none, did not set video.src until IntersectionObserver, and had no poster fallback. With several large MP4s, cards displayed black for seconds.
- Extracted frame 1 directly from each of the six existing source videos using fal workflow-utilities/extract-nth-frame (one actual source frame each, WebP quality 82). Each WebP is 28-58KB and was visually inspected; no new creative assets or paid generation were triggered.
- Added `posterImage` to all six VIDEO_EFFECTS entries, and set HTMLVideoElement.poster on mount. The poster is immediately fetchable and paints until the video has decoded its first frame. The existing IntersectionObserver still lazily starts MP4 for visible cards, with preload promoted to auto only when it starts. No additional early heavyweight MP4 requests for offscreen cards. Preserve these rules and require a corresponding lightweight frame poster for every future catalog entry.
- Kept all current cards, metadata, photo uploads, owner gating, Transform settings, price confirmation and credit handling unchanged. No Worker deployment or source MP4 changes. Browser mocks now supply preview image responses and assert all six cards include a static poster.

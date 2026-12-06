# Beauty Studio and Studios navigation


## 2026-11-12 | Final owner-supplied HF casting photographs

- Owner supplied three HF casting portraits and delegated final selection/publication after rejecting generated alternatives. Use these actual supplied photographs; no further generation, retouching or synthetic skin/style edits.
- **Beauty:** second displayed photo, `hf_20261112_124335_31aebb33-9fd9-415b-ad77-5504a485ee62.png`, Library `libfile_5fed3785825881919e12989004ef7af5`. Frontal face/neck, cooler film tone, candid expression. Asset `archive-beauty-hf-casting-20261112.webp`.
- **Window Study:** first displayed photo, `hf_20261112_124335_0de4f4b1-285b-4514-b702-1bbe98afa2dc.png`, Library `libfile_68e5a934a1088191817f9423e84b715a`. Three-quarter portrait with soft lateral daylight, warm skin and window-frame edge. Asset `archive-windowstudy-hf-casting-20261112.webp`.
- Third supplied image is not used: similar framing, less distinction between cards. Existing generation prompts/presets remain illustrative light/finish controls.
- Both originals preserved in Library; proportionally downsampled to 1200x1600 WebP, each <180 kB. Per-image `object-position:center 18%` keeps the full face and some neck visible in both wide and square existing card frames. Only these two references/native dimensions/focal positions and existing gallery fixture change.
- Release check repair: `ubuntu-latest` moved this Beauty run to Ubuntu 26.04, unsupported by pinned Playwright 1.57.0. Pinned only the Beauty workflow runner to Ubuntu 24.04, matching previously successful job 131150431525. Browser assertions and runtime version unchanged.
- Skin Study macro, approved supplied Windblown, other looks, captions, layout, hero, uploads, providers and billing unchanged. Do not revert to the rejected generated Beauty/Window Study covers. Current production evidence: structured `alter-tabbed-editor` record.



## 2026-11-12 | Refined Beauty and Window Study direction

- Owner rejected the prior muted/ungroomed portrait direction. Corrected with deliberate grooming, minimal black fashion styling, healthy natural skin, stronger light and a composed editorial presence. Full-face Beauty and window-light Window Study remain distinct from macro Skin Study.
- `archive-beauty-refined-20261112.webp`: complete face/neck, swept-back groomed hair, refined subtle makeup, black high-neck top and sculptural soft window light. Original generated file `exec-13c4ddf6-5b9b-42de-991e-3e69530b664f.png`.
- `archive-windowstudy-refined-20261112.webp`: long brushed hair, tailored black coat, engaged expression and architectural window light in a clean modern Berlin interior. Original `exec-3a8826cf-8b4f-4e32-8ede-c6a40c8a5368.png`.
- Both 1536x1024 optimized WebPs, each <180 kB. Previous photographs retained for history. Only two image references and existing gallery fixture change; no geometry, captions, presets or user workflow change.
- Skin Study macro, selected supplied HF Windblown, other looks, hero, models, uploads and billing remain unchanged. See structured `alter-tabbed-editor` record for final release evidence.



## 2026-11-12 | Beauty wide portrait and Window Study follow-up

- Owner approved separating the two visual purposes: Beauty shows the entire face plus neck; Skin Study stays the extreme macro. Added request: replace plastic-looking Window Study with a more candid, materially interesting window-light photograph.
- New `lab/visuals/beauty/atelier/archive-beauty-portrait-20261112.webp`, 1536x1024, generated from the previous Beauty eye image as a skin/colour reference. Natural freckles, pores and subtle dewy highlights retained, with complete hairline, chin, neck and upper shoulders in a wider composition suitable for the existing card crop.
- Source original: `exec-d92f88d6-7d74-45d5-a0c9-706236dcb6a2.png`. Previous macro source `archive-beauty-hd-20261112.webp` retained for history. Single image-generation edit, no variants.
- Window Study uses new `archive-windowstudy-glass-20261112.webp`: candid upper-body view through old glass with restrained street reflections and directional daylight, rather than the prior glossy portrait. Original image and published selection behavior remain preserved. Generated original: `exec-eff1a062-2eec-41ba-bade-3b164142aa06.png`.
- No changes to Skin Study, supplied HF Windblown, Night Tape, presets, hero, layout, captions, providers, upload or billing. Current publication evidence is in structured `alter-tabbed-editor` record.



## 2026-11-12 | Windblown supplied-photo follow-up

- Owner requested selection of the best of four newly supplied HF images and immediate website update. Chosen: `hf_20261112_104120_1075d235-c171-426d-9307-5850b600c2bb.png`, the fourth image in the message, woman catching her windblown hair with one hand.
- Reused the exact supplied photograph, with only proportional downsampling and WebP compression. New `lab/visuals/beauty/atelier/archive-windblown-hf-20261112.webp` is 1200x1600; browser retains the existing object-fit card crop. Original source Library ID: `libfile_80d73c6f261c81919801ecc5e926e4d3`.
- Only Windblown image reference/dimensions and existing gallery image-path fixture change. Captions, presets, hero, other nineteen looks, models, uploads and billing unchanged.
- Existing Image/archive/gallery contracts passed locally. See `alter-tabbed-editor` in `lab/owner-work-records.json` for current CI and production evidence, superseding the prior Windblown image below.



## 2026-11-12 | Four archive covers: LIVE VERIFIED

- Scoped request: repair blurry Beauty; replace Pinterest-origin Night Tape; increase Skin Study macro detail; replace Windblown with retro Riviera convertible / soft pastel film.
- Beauty source was only 246x137 px. Built-in image generation recreated the same eye/dewy-skin composition at 1536x1024. New Skin Study resolves pores, freckles and fine vellus hair; new Windblown shows wind in hair from a vintage cream convertible on the French coast. Three generated originals are represented by optimized 1536x1024 WebPs in the repository.
- Night Tape reuses the current public Hong Kong Nights Mood preview from `lab/moods.js`: `https://d2ol7oe51mr4n9.cloudfront.net/user_36QWljeNVgnwNMkZtgtVQjVUBoW/e06ac253-47c4-47b4-80e0-b90df2949f45.png`, downloaded and optimized locally. No new Night Tape generation.
- Assets: `archive-beauty-hd-20261112.webp`, `archive-nighttape-mood-20261112.webp`, `archive-skinstudy-macro-20261112.webp`, `archive-windblown-riviera-20261112.webp`, all under `lab/visuals/beauty/atelier/`, each <180 kB.
- Only these four card references and two captions change. Windblown uses existing daylight + soft-film native settings and refined wind/pastel prompt while preserving the source person, clothing and environment. Module imports are versioned `20261112-archive-photo1`; no layout, hero, provider, billing or upload change.
- Local validation: 29 relevant Image, Beauty, category, archive and gallery tests passed. Full Beauty desktop/mobile CI, quote/idempotency, Studios phone fit and approved Image UI passed (run 43198785769). All 26 broad private-lab failures match baseline; no new failures. Local preview slot belonged to another session and was not interrupted.
- PR #1010 reviewed head `0366806be4a4807718bdb67b82bc9e6f9d3ec59d`, production merge `94a370540bd5f53d3cad0d28e567330ca3b9eb95`. Exact Cloudflare app check 131118756756 succeeded for project pvlab-studio, deployment b103a766-050e-4ec1-aea9-7e6250ac6fbd.
- Public production browser verified all four versioned covers load at 1536x1024, the module version is 20261112-archive-photo1, Windblown selects daylight/soft-film, and no horizontal page overflow at 1363px. No paid generation or real signed-in account tested. Direct byte fetch returned HTTP 403, so no production byte-hash equality is claimed. Actual rendering and deployment were verified independently.
- No publication work pending. See structured `alter-tabbed-editor` record for evidence.


## 2026-11-08 | Twenty curated looks and four-plus-peek editorial archive: LIVE VERIFIED

- Owner approved the fashion-exhibition direction for **Editorial Looks & Moods**: four complete photographic cards on large desktop (>=1350px) plus a visible sliver of the fifth to imply continuous horizontal browsing. Cards have greater height, breathing room, restrained captions, and no decorative arrows. Responsive gallery on smaller screens retains existing wheel, inertia, trackpad, native swipe, focus and keyboard selection behavior.
- **Seven new functional looks** appended to the original thirteen: Golden Hour, Skin Study, Window Study, Soft Focus, Velvet, Silver Halo and Windblown, for a total of twenty individually photographed and selectable editorial presets. All source photographs were chosen/cropped from previously provided imagery; optimized as unique WebP files. Original order of the first thirteen, including first four, was preserved.
- Each added look maps to validated existing Makeup, Hair, Skin, Light and Color values plus an honest creative direction. Selection fills native fields but **does not automatically generate or charge**. Presets preserve the uploaded person's identity, outfit, setting and pose rather than claiming to reconstruct the preview scene.
- **Locked upper ALTER preserved:** byte-identical `lab/visuals/beauty/atelier/hero.webp`, `lab/beauty-editorial-final.css`, `lab/beauty-flow-refinement.css`, `lab/beauty-panel-widen-20261107.css`, existing 45 Edit Look images and settings, source upload, models/ratio/resolution, billing/quote checks, Generate, History, sign-in and real-result comparison. No change to the background crop, fade, position, image, or upper editor.
- **Source:** PR #923 merged as `92ee7dea6589ec52934e076ca89206645a649de2`. Scope: `lab/beauty.html`, `lab/beauty-look-catalog.js`, new `lab/beauty-gallery-20261107.css`, seven new archive WebPs, and three relevant Beauty regression test files.
- **Isolated and standard CI:** all 20 presets, protected asset hashes, approved Image/Beauty category contracts, Worker quotes/idempotency, full mobile/desktop/Studio navigation browser regression including four-full-plus-peek passed. https://github.com/parallelvisionberlin/parallelvisionberlin.github.io/actions/runs/42387086669 and PR #923 standard checks.
- **Live proof:** Cloudflare Pages app confirmed success for exact merge SHA. Independent custom-domain validation verified all 20 live card references; all seven new images and gallery/hero CSS bytes matched the approved source. Guest Playwright checks at 1727, 1440, 1366, 1024 and 390 verified layout, original background, responsive navigation, and Golden Hour selection setting Hair=waves, Light=window, Color=warm with no paid request: https://github.com/parallelvisionberlin/parallelvisionberlin.github.io/actions/runs/42424984168.
- No live signed-in or paid model generation was run. Preview imagery is illustrative, not a promise of output fidelity.


## 2026-11-07 | Wider Edit Look without touching photographic hero: LIVE VERIFIED

- Owner approved the revised desktop mock after rolling back the unsuccessful #900 workstation. **Only the right Edit Look panel was enlarged**, keeping existing 5 independent tabs × 9 choices and a 3-column × 3-row visual grid. Desktop >1300px uses a width of `clamp(460px,35vw,590px)`, modestly taller panel and clearer title, and enough archive clearance for Generate. No new controls, layers or providers.
- Background asset `lab/visuals/beauty/atelier/hero.webp` and the entire `lab/beauty-editorial-final.css` are **unchanged**. The new scoped `lab/beauty-panel-widen-20261107.css` **never sets** a background image, background position, background size or fade. Regression compares the computed hero pseudo-element and hero canvas geometry with that stylesheet enabled/disabled; every value matches. The original ALTER title and left settings geometry also match.
- The 13-card Editorial Looks archive preserves its exact card height and inertia/keyboard/touch scroll. Only its vertical distance from the taller editor changed to prevent overlaps. Phone and <=1300px grid designs unchanged. Existing upload, models/ratio/resolution, five categories, prompts, credit/quote validation, Generate, private history, and real-result Before/After comparison remain native.
- PR #912 source merge **`fd9774e8bf4ff20752d064a7cf9e5b84ebd53159`**; files changed: new scoped CSS, one link in `lab/beauty.html`, narrow contract additions in `tests/lab-beauty-atelier.test.mjs` and `tests/lab-beauty-ui.mjs`.
- Scoped and standard Image/Beauty/Worker quote/idempotency and responsive browser suite passed: https://github.com/parallelvisionberlin/parallelvisionberlin.github.io/actions/runs/42370471509. Rendered screenshots were inspected at 1366, 1440, 1920 and phone widths.
- Exact Cloudflare Pages deployment succeeded; custom domain CSS bytes, background source/crop CSS and hero image bytes matched the reviewed release, with read-only guest browser geometry and trial Generate checks at 1727, 1440, 1366, 1024 and 390: https://github.com/parallelvisionberlin/parallelvisionberlin.github.io/actions/runs/42371185743. No paid generations, customer data access or billing mutations.
- Current safe release retains the original restored layout and background. Do not reintroduce the discarded workstation/layer UI from #900.


## 2026-11-07 | Light-tab visual variety: LIVE VERIFIED

- Follow-up to user's screenshot critique: Side Light and Rim Light felt overly similar to the nearby dark portraits. Replaced **only** those two Light thumbnails with pre-existing photographic crops (Side Light: male portrait with one-sided sculpted illumination; Rim Light: backlit blonde portrait). The other six non-Original Light cards and all Color cards stay unchanged.
- PR #895 merged as `a5392cfdcb39d3ed5d4c485df47edb08ba49e8e7`. Exactly two new WebP assets, `lab/beauty.html` and `lab/beauty-look-catalog.js` image-reference changes, and `tests/lab-beauty-side-rim-previews.test.mjs`.
- No new image generation, paid provider requests, or credits. Native settings/IDs/prompt instructions, nine-card geometry, uploaded Original photo, model/ratio/credits/Generate, private results, other Studios, favicon, hero and thirteen-card archive remain untouched.
- Scoped Image, Beauty, Light/Color and Worker quote/idempotency contracts plus complete intercepted desktop/mobile browser regression passed: https://github.com/parallelvisionberlin/parallelvisionberlin.github.io/actions/runs/42356745757. Standard Beauty, approved Image and validation CI also passed.
- Exact Cloudflare app deployment reported success; read-only custom-domain check confirmed both images byte-for-byte and card bindings at `https://pvlab.studio/beauty`: https://github.com/parallelvisionberlin/parallelvisionberlin.github.io/actions/runs/42357406752.
- Photographs demonstrate lighting visually; provider output fidelity has not been tested with an actual paid job.


## 2026-11-07 | Five Light/Color corrections: LIVE VERIFIED

- User approved five corrections to the examples previously marked visually misleading: Light **Direct flash**, **High key**; Color **Warm**, **Film tone**, **Soft film**. Five specific pre-existing generated photographs were reused, cropped and optimised as 800x500 WebP. No additional image-generation run.
- PR #893 merged as `c5c9e9e688bad0df51b0b3da1ff5d81d1d7ea440`. Only the five new WebP assets, two updated static preview paths in `lab/beauty.html` and `lab/beauty-look-catalog.js`, and one new mapping test were changed. Remaining eleven Light/Color photos retained. Original continues to display the local uploaded source.
- Native five-tab layout, all nine choices per category, instructions and IDs, quote/credit validation, backend/providers, Generate, results/history, album, hero, favicon and archive unchanged.
- All mapped-image, approved Image UI, Beauty/category/archive and Worker quote/idempotency contracts plus full intercepted desktop/mobile Beauty browser tests passed: https://github.com/parallelvisionberlin/parallelvisionberlin.github.io/actions/runs/42355314100. Standard Beauty branch CI passed as well.
- Exact Cloudflare Pages app check for merge SHA succeeded; real production HTML references all five assets and served WebP SHA-256 hashes match the reviewed files. Guest desktop/mobile active-tab verification passed at 1440px and 390px, with zero charged/generation requests: https://github.com/parallelvisionberlin/parallelvisionberlin.github.io/actions/runs/42355840420.
- Five examples are visual guides. Model output fidelity still untested without a separately approved paid inference.


## 2026-11-07 | Light/Color distinct images: LIVE VERIFIED

- Request: use the best available portraits already submitted/generated in this chat; do not create more images. Selected sixteen different visual examples from the owner's five contact sheets and earlier supplied editorial lighting/colour grids. Eight Light and eight Color, each matched to its existing label.
- PR #892 merged as `ac9e579e3ac1f65eaebceb350607de40012e70de`. Changed only `lab/beauty.html`, `lab/beauty-look-catalog.js`, 16 new optimized `alter-light-*` / `alter-color-*` WebP assets and `tests/lab-beauty-light-color-previews.test.mjs`.
- Native option IDs, text instructions, nine-per-tab grid, dynamic Original user-photo preview, default settings, generation controls, billing, exact quotes, backend, hero, favicon, archive and other Studio components unchanged. No credits or paid provider jobs.
- Scoped browser, Worker quote/idempotency, Image/Beauty/category/13-look archive and 16-image integrity checks passed: https://github.com/parallelvisionberlin/parallelvisionberlin.github.io/actions/runs/42353378370. Standard Beauty CI and approved Image contract also passed on final PR head.
- Cloudflare Pages reported successful deployment of the exact merge; all sixteen live photo URLs matched reviewed source SHA-256 hashes and browser tab tests at 1440/390 passed with no generation requests: https://github.com/parallelvisionberlin/parallelvisionberlin.github.io/actions/runs/42353925748.
- The thumbnails are visual references. Fidelity of actual paid model outputs to these looks remains untested. No change to styling, naming or options requested.


## 2026-11-07 | 13-look editorial archive: LIVE VERIFIED

- User-requested redesign of only the horizontal Editorial Looks & Moods archive: 13 curated photographic directions (6 original IDs plus Sculptural, Noir, Afterimage, Street Flash, Concrete, Blue Hour and Night Tape), 12 new optimized WebP crops from user-supplied PV/HF/portrait assets and one retained original Beauty close-up. No named third-party photographer images were published.
- Every card displays a readable title and short visual treatment. Scope-limited `lab/beauty-archive-curation.css` makes the cards taller with restrained caption gradients and partially visible next card. Existing no-arrow wheel, trackpad, drag/inertia, native phone swipe and keyboard behavior retained.
- All 13 recipes map to distinct existing native Makeup/Hair/Skin/Light/Color IDs and truthful optional directions. All keep identity, outfit and environment intact. Cards are illustrative inspiration, not a wardrobe/location replacement system.
- PR #891 merged to production-source SHA `5a5e698b27e6ca173921e3bea984ea5bbe726838`; Cloudflare Pages `pvlab-studio` reported successful publication for this exact SHA.
- Tested browser source: https://github.com/parallelvisionberlin/parallelvisionberlin.github.io/actions/runs/42318994587; original Image, Beauty, category, Worker quote/idempotency and full Studios/Beauty desktop-mobile checks passed. 13-card asset integrity, native preset bindings, mobile geometry and keyboard final-card assertions included.
- Independent real custom-domain check: https://github.com/parallelvisionberlin/parallelvisionberlin.github.io/actions/runs/42319656534. All thirteen image bytes, archive CSS, and guest behavior at 1440/390 matched the release. Guest selection of Night Tape changed native Light to low-key and Color to film without creating paid jobs. No horizontal page overflow or missing cards.
- Backend/credits/provider/auth/Generate/history/comparison/zoom, HERO, mixed-case heading, favicon and all five Edit Look tabs unchanged. No paid generation was run. Authentic model output fidelity remains untested pending explicit test authorization.
- This is the current verified archive release; previous notes below are history.


## 2026-11-07 | Category instruction and Original preview follow-up

- Preserves the published PR #887 three-row layout, original hero/title/favicon, all 45 option IDs, approved photographic crops and arrow-free wheel/touch/keyboard/drag behavior. No second geometry redesign.
- One catalogue binds the existing visible labels to their exact instructions. Labels stay visible; Original uses the local uploaded photo rather than an unrelated example and clears on sign-out.
- Mood recipes set the actual category fields. Manual choices clear only unchanged automatically inserted mood text, never the user's written direction.
- Light/Color intensity follows the same strength control; strength zero excludes optional edits; monochrome uses relative skin luminance rather than a contradictory chromatic lock.
- Default prompt remains byte-identical. Source upload, model/resolution/ratio, price/quote validation, explicit generation, backend, private history, comparison and zoom remain untouched.
- LIVE: PR #888 merged to 865708443a88fcdc7e0555426e8df817e9765f83; reviewed head f474eab432537393c768befd257ffb6ccbadf1e5. Exact Cloudflare project check 128220509080 succeeded.
- The complete scoped review passed: All category unit tests, one Worker quote/idempotency integration, Studios menu and full Beauty browser suite. Evidence: https://github.com/parallelvisionberlin/parallelvisionberlin.github.io/actions/runs/42312800540.
- Independent custom-domain check verified nine exact application/favicon asset hashes and actual guest interactions at 1440/390 including touch swipe. Production evidence: https://github.com/parallelvisionberlin/parallelvisionberlin.github.io/actions/runs/42313460601.
- Screenshots for all five tabs were inspected in the scoped review. Live guest screenshots are separate from mocked accounts. No real signed-in provider output or payment was tested.
- Shared work record alter-tabbed-editor updated; no publication action remains pending. Provider-output fidelity remains unverified without an explicitly authorized paid test.



## 2026-11-06T23:28:36.397Z | Three-row refinement LIVE verified

- PR #889, reviewed 7f7e5e6bfbd0dcedfc23fc524619463c9d0e0ff9, merged as a2d45d0793343a9575f4d83cbae0f912e37d2387.
- Exact Cloudflare pvlab-studio check 128215858001 succeeded; /beauty references the flow1 layout and flow2 presentation JS. 24 live asset hashes match reviewed source.
- Original hero, complete original composition stylesheet, mixed-case ALTER Studio. title and existing PV LAB favicon are retained. No background replacement, recropping or recolouring.
- Nine working choices per tab, a taller right editor, taller photographic archive and no carousel arrows. Wheel over heading/cards moves both ways; native trackpad/touch, mouse drag/momentum and keyboard retained. Browsing does not apply looks or generate.
- Complete intercepted Beauty/Studios role, quote, history and responsive suite plus 14 focused contracts and Worker quote/idempotency integration passed before merge.
- Real public guest production checks passed at 1440/390: nine choices per tab, original defaults/reset, stable Generate, wheel reversal and zero idle animation callbacks, reachable last card, no page overflow and no Worker mutations.
- Evidence and screenshots: https://github.com/parallelvisionberlin/parallelvisionberlin.github.io/actions/runs/42311975833.
- No real signed-in generation, payment, paid provider job or physical iPhone Safari verification. New preset output fidelity is not claimed.
- This is the current verified release. The pending notes below describe earlier stages only; no frontend publication remains pending.

## Scroll-settling follow-up

- Final normal-motion QA found a 1px rounding tail could keep requestAnimationFrame running after the archive stopped moving. The only interaction change is a 1.5px settle tolerance instead of 0.8px. No layout, imagery, defaults, backend or generation behavior changed.
- New regression executes the actual animation function against integer and fractional scroll positions in both directions and requires an empty frame queue. All 14 focused contracts pass. Actual isolated Chromium observation changed from 42 idle callbacks over 700ms to zero.
- Presentation JS cache key is 20261106-flow2; other refinement assets retain flow1. Production verification follows merge.

## 2026-11-06T23:20:47.783Z | Three-row refinement LIVE verified

- PR #887, reviewed 1b361a956f4cb04fe4dca376b223ca47bc3a6ce2, merged as 46054b88b991656eeb19affd7ed7e2bd6c6f8acf.
- Exact Cloudflare pvlab-studio check 128212836863 succeeded; /beauty references 20261106-flow1. 24 live asset hashes match reviewed source.
- Original hero, complete original composition stylesheet, mixed-case ALTER Studio. title and existing PV LAB favicon are retained. No background replacement, recropping or recolouring.
- Nine working choices per tab, a taller right editor, taller photographic archive and no carousel arrows. Wheel over heading/cards moves both ways; native trackpad/touch, mouse drag/momentum and keyboard retained. Browsing does not apply looks or generate.
- Complete intercepted Beauty/Studios role, quote, history and responsive suite plus 13 focused contracts and Worker quote/idempotency integration passed before merge.
- Real public guest production checks passed at 1440/390: nine choices per tab, original defaults/reset, stable Generate, wheel reversal, reachable last card, no page overflow and no Worker mutations.
- Evidence and screenshots: https://github.com/parallelvisionberlin/parallelvisionberlin.github.io/actions/runs/42310995580.
- No real signed-in generation, payment, paid provider job or physical iPhone Safari verification. New preset output fidelity is not claimed.
- This is the current verified release. The pending notes below describe earlier stages only; no frontend publication remains pending.

## Three-row refinement CI passed

- Complete original Beauty/Studios role, quote, history and responsive checks passed, including the new 45-choice grid, wheel reversal, drag and real emulated touch swipe.
- Evidence: https://github.com/parallelvisionberlin/parallelvisionberlin.github.io/actions/runs/42309882483. All APIs intercepted; no provider job or payment. Merge and custom-domain publication remain separate.

## 2026-11-06 | Approved three-row editor and arrow-free scroll refinement

- Owner approved the latest mixed-case ALTER layout, larger Edit Look, three columns/three rows and a taller photographic archive. Do not replace the published background again.
- Baseline source: c714d7ec533da9807bb3f0f03e5c571463d2a4e4. Branch: fix/alter-three-row-scroll-20261106. Version: 20261106-flow1.
- The published hero.webp and the entire beauty-editorial-final.css composition stylesheet remain byte-identical. Regression checks lock both SHA-256 hashes; the original H1 and PV LAB favicon are retained.
- New scoped beauty-flow-refinement.css adjusts only panel/overlay/archive geometry, control typography and card height. It does not restyle the hero or the left title.
- Every tab has nine independently selectable, validated options. The three new makeup thumbnails are crops from the approved proposal, not new generations. Other additional presets reuse illustrative existing photography.
- Defaults remain Makeup Original / Hair Original / Skin Natural / strength 50. Light and Color start Original. Existing source/model/resolution/ratio/Generate/quote/history/comparison/zoom behavior remains intact.
- Removed the two archive arrow buttons. Wheel over the section heading OR photographs moves the strip in both directions; horizontal trackpad input, mouse dragging/momentum, native touch swipes and keyboard navigation are supported. Browser zoom gestures and page scrolling at strip boundaries are not trapped.
- Browsing never applies a preset, reprices, or submits a generation. Reduced-motion preference disables scripted animation.
- Local: 13 focused Image/Beauty/ALTER unit contracts and the Worker quote/idempotency integration passed. Isolated rendered layout and wheel/independent tab checks passed at 320/390/768/1024/1280/1366/1440/1920 px.
- Full local browser navigation is environment-blocked. Full intercepted-account browser regression runs in GitHub CI; isolated HTML evidence is not signed-in production verification.
- Pending for this new refinement: full CI, reviewed merge, exact Cloudflare deployment and custom-domain byte/guest-interaction verification. The previous #880 release below remains the historical production baseline.
- No paid generation, customer payment, provider integration or backend change.

## 2026-11-06 | LIVE publication verified

- PR #880 merged as ed1752ce3c8f06691fcb711d279fafec75a7fee4; reviewed application source 70b58d7c621c6976b4929aba73bb4f76e157f172.
- Exact Cloudflare Pages pvlab-studio check 128181428708 succeeded.
- Actual /beauty HTML serves 20261106-atelier2 and the existing ./branding/pv-mark.png favicon. 20 production asset hashes match source, including all approved image crops.
- Real guest browser checks passed at 1440px and 390px: defaults Original/Original/Natural/50, independent tabs, reset, final archive card reachable by keyboard, no page overflow, no Worker mutations.
- Complete intercepted Beauty/Studios tests and quote/idempotency tests passed in run 42299866022. The later date-format save issue and concurrent work-index conflict did not change tested application bytes.
- Real signed-in generation and provider output quality were not tested. No paid generation or payment was performed.
- Evidence and real production screenshots: https://github.com/parallelvisionberlin/parallelvisionberlin.github.io/actions/runs/42301817916.
- Work record alter-tabbed-editor upserted against current main, preserving other tasks. No frontend deployment remains pending.

## 2026-11-06 | Final review and existing PV LAB favicon

- Reused the exact homepage favicon `./branding/pv-mark.png`; no branding regenerated.
- Fixed compact desktop clearance and breadcrumb hit targets; stylesheet `20261106-atelier2`.
- The final navigation test failure was a public local-currency request incorrectly subjected to private authorization. Exact public currency/traffic fixtures now remain separate; private token and guest-isolation assertions are preserved.
- Complete Beauty and Studios browser suites plus 12 scoped unit contracts and Worker quote/idempotency integration passed in https://github.com/parallelvisionberlin/parallelvisionberlin.github.io/actions/runs/42299866022.
- This is intercepted test-account evidence, not real signed-in production behavior. No paid generation or payment was made.
- Source is saved on the existing review branch; merge and production bytes remain to be verified.

## 2026-11-06 | Approved tabbed ALTER implementation

- Objective: implement the owner-supplied dark ALTER reference, not another mock image.
- Baseline main: `674b340bcb7217ed4b4ca42344a8fde8c55c0be8`.
- Branch: `implement/alter-approved-20261106`; version `20261106-atelier1`.
- Desktop: large central photograph/upload workspace, wider Edit Look panel and six large options per active tab.
- Makeup / Hair / Skin / Light / Color retain independent native select state. Keyboard tabs use roving focus and do not change quotes.
- Defaults: Makeup Original, Hair Original, Skin Natural, Light Original, Color Original, strength 50.
- Light and Color are validated prompt instructions on the existing image route, not new backend/provider integrations. Original produces the exact legacy prompt.
- Native model/resolution/ratio, quote binding, explicit Generate confirmation, ambiguous-job protection, account access, history, comparison and zoom remain intact.
- Carousel supports native touch/trackpad, bounded wheel scrolling, mouse dragging, reduced-motion-aware inertia, heading arrows and keyboard focus. Browsing does not apply a look or generate.
- Approved six image directions remain selectable. Clicking a direction sets its makeup/direction and resets other category overrides to avoid stale contradictory instructions.
- The 15 small WebP assets are non-generative crops from the approved mock and its clean uploaded-photo flow screen. No new image generation or stock purchase occurred. They are illustrative, not guaranteed model outputs.
- Original previous assets remain in the repository. Header, other studios, backend, pricing and payment files are unchanged.
- Local checks passed: 5 approved Image contracts, 4 new ALTER unit contracts, syntax and whitespace.
- Local isolated rendered controls passed at 320/390/768/1024/1280/1366/1440/1672/1920 px: no horizontal page overflow, visible Generate, no textarea overlap, independent selections, reset, keyboard and reachable final card.
- Local browser navigation is environment-blocked, so the full original role/billing suite must run in GitHub CI. Isolated HTML rendering is not represented as a real signed-in test.
- Extended the existing Beauty browser suite for the explicitly approved visual contract, tabs, native field state, light/color quote binding and sign-out reset. Existing role, credit, source/comparison, history race and zoom assertions are retained.
- Publication is not yet verified. Required next steps: pass scoped CI, review screenshot artifacts, merge exact reviewed head, inspect Cloudflare pvlab-studio check and verify custom-domain assets.
- No real-account generation, customer payment or private media access was performed. Real provider output quality for new prompt directions remains untested.


## 2026-11-05 | ALTER editorial composition, original photographs locked

- Owner rejected the hard-edged, near-unchanged production layout and requested the previously approved cinematic editorial composition implemented and published, but with the ORIGINAL central hero photograph and a large, fully usable Edit Look deck.
- Implementation PR #851 from main `fceefe0694346856146136064712e9188fc0b36f`: new scoped `lab/beauty-editorial-final.css`, a single style link in `lab/beauty.html`, and desktop/responsive visual assertions in `tests/lab-beauty-ui.mjs`.
- Approved hero file remains `lab/visuals/beauty/beauty-hero-refined-20261031.jpg`, preloaded as before. All six approved look photos and all 12 Makeup/Hair/Skin preset thumbnails remain unchanged.
- Change is presentation only: dark background continuity, photographic hero fade, stronger type, a readable source photo control, prominent 370–430px desktop Edit Look panel, larger preset photos, and a complete six-card desktop look archive with existing browse navigation.
- User photo upload, compare slider, result zoom, History, generated file download, model/resolution/ratio, quote/submit/credit and auth code remain byte-identical to main.
- Responsive rules preserve the existing <=1000px stacked editor and <=640px horizontally scrollable looks; no shared header or other studio changes.
- Current branch CSS version: `beauty-editorial-final.css?v=20261105-finish4`. Full Beauty browser checks compare original hero source, computed photographic fade, non-boxed grid, panel/thumb sizes, absence of horizontal overflow, and all six cards.
- Branch preview successfully built by Cloudflare Pages for implementation SHA `f51ffa0346a55ac62dfbb55dae1f68f095fb403d`; approved Image UI contract and static validation passed. Final Beauty browser evidence, merge, exact-main Cloudflare deployment and custom-domain observation must be recorded separately.
- Final 1440px follow-up: the strict visual test caught a title below the >=70px desktop editorial threshold after compacting the left column. Version `finish4` sets >=70px at 1440 and offsets its vertical cost with smaller gaps, while retaining the <=1300px compact title. No generation/app logic touched.
- CI visual review of the first candidate caught a cramped right deck: Creative Direction could overlap Generate. Corrective CSS reduces vertical gaps only, keeps full preset photograph sizes and the wide panel; the browser regression keeps its strict overlap assertion. Desktop screenshot review also found a rectangular photo vignette, now removed. The latest browser run must verify the correction before merge.
- The older broad suites retain known unrelated failures; do not alter generation/account or unrelated workflows just to silence them.


## Phone Studios menu fit, 2026-11-01

- Owner supplied current/desired phone screenshots `IMG_8313.jpeg` / `IMG_8314.jpeg` (`libfile_6f680364225481918e2bb6512df08db2`, `libfile_906df4efaa208191843d12a0f04d30b8`). Remove the extra mobile Studios/Character Studio header and show all four cards including bottom labels.
- Baseline main `e5ca45d369f91d518b2ac35419683dd2a719583b`; branch `fix/studios-phone-fit-20261101`.
- At <=900 px hide the panel header and size each of the two grid rows to half the available visible viewport, capped at the existing 322 px maximum. Retain original artwork, filters, crops, fonts, captions, routes, joined edges and rounded outer panel.
- Positioning uses visualViewport height/offset when available, with innerHeight fallback, and responds to visual viewport resize/scroll so iOS browser chrome cannot hide the lower row. Desktop card dimensions/header are unchanged.
- Cache version `20261101-phone-fit1` for shared menu CSS/JS on the five existing entry pages. No account, generation, billing or model changes.
- Files: shared menu CSS/JS, menu cache versions on index/studio/beauty/moods/Full Editorial, new `tests/lab-studios-menu-ui.mjs`, existing Beauty workflow and this checkpoint. The menu check runs before the unchanged Beauty role/billing suite; no gates weakened.
- Checks: local syntax, five approved Image contracts and whitespace pass. Final source CI passes the menu matrix (390x844/visual 666, 320x700/visual 520, 768x1024/visual 820, 1440x900), visual-viewport shrink/offset changes, full card/title/caption containment, no internal scrolling and ArrowDown/Escape/focus. Full Beauty guest/customer/owner/billing/navigation suite passes, as do approved Image, Editorial, landing stability and static validation.
- Preserved concurrent homepage CTA (#749) and cinematic Editorial progress from main `888e098` after an overlapping-cache-key merge conflict. Resolved only the shared HTML version lines; own menu code remains unchanged. Final reviewed source `4134935a321edb3369cfe650d07d523282b4afe0`, PR #750, merge `029992b82610252887b7fe0988229f95f7bd0f77`.
- Broader checks are not globally green: legacy landing still waits for the removed Beauty Studio label; an Assets assertion concerns unchanged Video reference-drop state. These were inspected without expanding scope or weakening checks.
- LIVE: exact merge Cloudflare pvlab-studio deployment `31547ab9-cc81-47e5-a49c-8d29b5e5539d` succeeded, check `124688971837`.
- Scoped read-only verifier returns LIVE_VERIFIED for both `20261101-phone-fit1` assets, exact reviewed production bytes: CSS SHA-256 `351e57d80ae69cb64171811db82e0aaa00c74b5ea622a2e1fa9f8016b4b31e6d`; JS `418097a6eca9615ceaf057661bb3cb0f4aefbf79111516f95b30f8b70880b0aa`.
- Public production browser confirms the new stylesheet, original desktop header, four menu cards and all original images loaded (1448/2048/2048/1122 px widths). Local phone preview panel ends at 653.98 px in a 666 px viewport, with 544 px scrollHeight/clientHeight, so no lower captions are clipped. Phone/browser-bar behavior is tested in Chromium, not a physical iPhone Safari session. No sign-in, paid generation or purchase performed.
- Complete and verified live. Keep phone header hidden and two card rows constrained to the visible viewport.

## Tall connected Studios cards correction, 2026-10-31

- Owner likes the new joined design but explicitly wants the previous tall portrait card format from screenshot 1.
- Baseline `7dfcf1e`; restore only the two desktop card-height declarations to the original `clamp(365px,50.4vh,475px)` and intermediate `clamp(330px,45vh,420px)`.
- Preserve joined borderless photos, current type, Character Studio in the header and no lower bar. Phone card dimensions are unchanged.
- No image URLs, assets, filters, crop positions, JavaScript, ALTER behavior or generation flow changed.
- Refresh only shared menu CSS cache version to `20261031-tall-connected1` on its five entry pages.
- Owner references: `libfile_beab327c6984819182b1bb79c5de1c50` (desired tall proportions), `libfile_a9545c4c102081918f46380c79a0b1a2` (keep new styling).
- PASS: five approved Image UI contracts, diff review and whitespace checks.
- PASS desktop preview: four tall cards ~472px high, no gaps, no lower bar and no clipped titles.
- PASS 390px phone preview: unchanged two-column layout, ~304px card height, no horizontal overflow.
- Reviewed source `26bb016350aae6bb967b64ce7e643e06e8b3612b`; PR #745 merged as `a46a7c5e7820552bbecd85cb71ccdd04c9d15f74`.
- PASS GitHub approved Image UI, landing stability and both static validators. Legacy landing still expects Beauty Studio; no assertions or labels changed.
- LIVE: exact merge Cloudflare Pages check `124646795426` succeeded; release verifier returned LIVE_VERIFIED for `20261031-tall-connected1`.
- Production CSS SHA-256 `8e772916d81127c8d1afcbcbfc1552a2cbd67cda873001fd73d8e40e90b7af57` matches reviewed bytes.
- Live public browser confirms ~472px tall cards, zero gaps, Character Studio in the header and no lower bar. Complete; no remaining release action.

## Approved connected Studios menu, 2026-10-31

- Owner approved the connected photographic strip mockup, then removed its lower bar. Implementation is strictly the menu's presentation.
- Baseline main `72e585c`; preserve concurrent Soul and Inspiration releases.
- Four original image URLs, filters, focal positions, labels and Studio destinations remain unchanged. No ALTER application or other tool implementation is edited.
- Edge-to-edge photographs, no separate card borders or gaps, shorter desktop height, single-line titles and quiet subtitles.
- Move the original Character Studio link into the top-right header; remove the lower bar and decorative card arrows/rules, as in the approved mockup.
- Retain existing keyboard, pointer, touch, reduced-motion and original Fashion/Retouch event handlers; ArrowDown still focuses the first photographic destination.
- Phone keeps the two-column layout with joined photographs; outer panel clips its corners.
- Entry-page changes only refresh shared menu CSS/JS cache versions to `20261031-connected-strip1`.
- Approved reference: generated `exec-157d55af-4402-44dc-818e-b5790f32e7c5.png`, Library `libfile_766a73ee4b7081919072fd6f1d754efd`.
- PASS: all five approved Image contracts, menu JS syntax and diff checks.
- PASS: desktop and 390px browser menu geometry, original decoded artwork, header Character link, ArrowDown first-card focus, Escape dismissal and no title/page overflow.
- PASS: exact original image URLs, focal positions and filters; all five entry-page changes contain only menu cache versions.
- Reviewed source `00475cbe09de3e41dde8da7198ce654112997bde`; PR #744 merged as `d91b4696c865f52e6851ca27ff3398ceb17930a7`. Uploaded tree matches the local validated tree.
- PASS GitHub approved Image UI, landing stability and both static validators. The separate legacy landing suite still expects Beauty Studio; no labels or test gates were changed.
- LIVE: exact merge Cloudflare Pages check `124624659006` succeeded; deployment `4edb516b-9da8-4a8b-845d-61aa21b1e25b`.
- Release verifier returned LIVE_VERIFIED for CSS and JS at `20261031-connected-strip1`. CSS SHA-256 `d3e126dcd6ff9fd7a8a397625416bf0ade8482f749db4d7ef490cabe8132b511`; JS `7e489944bd0e8e28e60cbe41f603e856efdafadd4c84b88bfce19e5dfeba896c`.
- Live public browser confirms four decoded original photos, zero card borders/gaps, Character Studio in the header, no lower bar and no title overflow.
- Complete. No changes to ALTER internals, any original media or generation behavior; no real sign-in or paid generation used.

## Studios menu corners and Fashion crop, 2026-10-31

- Owner asked to soften the square cards and centre the second (Fashion Studio) photograph.
- Baseline: main `e4c375d`, following the approved four-card navigation.
- Shared `studios-menu.css`: 8px card corners, 12px panel corners on desktop and mobile; image layers remain clipped by each card.
- Fashion photograph uses `object-position: center center`; keep the exact approved photograph, filters and hover zoom.
- Refresh stylesheet cache version to `20261031-soft-centred1` on index, studio, beauty, moods and Full Editorial.
- Preserve card sizes, responsive column counts, typography, labels, routes and menu interactions.
- PASS: all five approved Image UI contracts; diff whitespace check.
- PASS desktop and 390px browser checks: 8px cards, 12px panel, centred Fashion crop, two phone columns and zero horizontal overflow.
- Reviewed source `6d41edb3d27faefc936f7ebd774f826d71bfda84`; PR #740 merged as `283996fdc9d5b14c50fb84d689a7b10fc3dcbc65`. Source tree matches the locally tested bytes.
- PASS GitHub approved Image UI, landing stability and static validation. Separate legacy landing suite still expects Beauty Studio instead of approved ALTER; public visual suite fails unchanged Upscaler intro dimensions; first-image suite fails unchanged Inspiration backdrop parity. No test or unrelated flow changed.
- LIVE: Cloudflare Pages check `124605057076` succeeded for merge SHA; deployment `1b3c949d-570b-435c-a2dd-90f7abede66c`.
- Read-only verifier returned LIVE_VERIFIED; production stylesheet SHA-256 `957f02234f9e1f9892862e28d21912b8b3f8adb0003567339d384f523ff3654a` matches reviewed source.
- Live public browser confirms `20261031-soft-centred1`, all four 8px corners, 12px panel and Fashion crop 50% 50%. No sign-in or paid generation involved.
- Complete; no release action remains for this menu change.

## ALTER functional corrections, 2026-10-31

- Objective: finish PR #726 without changing the approved art direction, identity prompt, prices or other Studios.
- Integration baseline: main `a6a59ed2152c74dec1d023bdc332149266cc1378`.
- Subsequent main through `1098236b0a44dd7457b59e4e278e75e27c76be1c` changes only Video Extend CSS and its HTML version; preserve those changes at merge.
- PR original head: `68100b36b9eeb70792cb8caee3ed7a17535664b5`.
- Auto uses decoded photo dimensions and the smallest logarithmic proportional distance across all 15 ratios accepted by the existing Seedream/Flash contracts.
- Exact supported shapes stay exact, including 2:1, 1:2, 3:1 and 1:3 omitted by the original PR.
- Explicit ratios override Auto; the resolved ratio is visible in the Auto option and bound to the server quote.
- The visible model list is Seedream 5 Pro and Seedream Flash. The legacy seedream-pro input alias remains accepted.
- Editorial photographs are labelled illustrative on desktop and mobile. A pre-existing phone rule hid the label; only that heading layout is adjusted.
- Each displayed result owns an independent URL for its original image. Changing the upload cannot revoke the displayed comparison.
- History fetches the original belonging to that job. Missing originals hide comparison controls while retaining the saved output.
- Result/account revisions reject delayed output/source responses and clear private comparison URLs on sign-out.
- Relevant source: beauty.html, beauty.js, beauty-settings.js, beauty-approved-20261029.js/.css.
- Relevant tests: lab-beauty.test.mjs, lab-beauty-ui.mjs, and the existing Beauty Worker quote/idempotency case.
- PASS: all 884 Lab tests under the CI Node 22.16.0 runtime, including quote binding, credits, refunds, privacy and identity guards.
- PASS: all 8 approved Image/Beauty unit contracts and all 141 image-reference/Worker checks under Node 24.
- PASS: Beauty browser layout at 1920/1440/1366/1280/1024px; guest/menu/owner/customer checks at 1448/1024/390/320px.
- PASS: 1448/390px model selection, photo-derived/explicit ratios, visible illustration label, independent originals, history retrieval/races and missing originals.
- PASS: keyboard comparison and a real dispatched touch gesture at 390px; no horizontal overflow.
- PASS: saved Alma Extend references, payload, History/Reuse and layout at 390/1440px; its files are identical to baseline.
- PASS: static build validation, syntax checks and git diff whitespace checks.
- Original PR's seven unit failures no longer reproduce on current main. Its image-reference asset-regex failure also passes now.
- Node 24 alone fails the existing Dream Blur parallel-upload test after one setImmediate; unchanged main reproduces it. Node 22 passes all 884.
- Existing main public Studio visual CI fails Video model comparison; existing Video CI fails an image-input scroll assertion. Neither workflow nor its assertions is weakened here.
- Local Upscaler layout test reaches an existing mobile button-position mismatch under Chromium 153; all source files it exercises are byte-identical to baseline main.
- Validation uses synthetic accounts/media and intercepted provider APIs only. No real paid generation or payment is authorized or performed.
- MERGED: PR #726, reviewed source `388a5306d5816becaeb534e25871369864e1ef24`, production merge `4432ec6827b3ec8e51f133bff41b66b966a0b144`.
- The merge includes latest main `1098236b0a44dd7457b59e4e278e75e27c76be1c`; its Video/Extend/Upscaler files remain byte-identical after integration.
- PASS in updated GitHub CI: Beauty, private-lab, approved Image, image-reference test, gallery, account, search, static validation and Motion Effects.
- Other completed failures match main: public Video visual, Video input scrolling, Assets assertion at lab-assets-ui.cjs:423, and landing menu expecting the obsolete Beauty Studio name. No gate was disabled or weakened.
- LIVE: exact merge SHA Cloudflare Pages app check `124515141103`, project pvlab-studio, success; deployment `6cdcf9f9-8689-49e9-9d64-e302f356953e`.
- Read-only release verifier returned LIVE_VERIFIED against https://pvlab.studio/beauty for controller, comparison JS and CSS, using the Beauty entry instead of its default Studio entry.
- Custom-domain SHA-256 matches reviewed source: beauty.js `6be0abd596e110e1164904c617d9303d13e116a0a1f0d365d37895c74023b36f`; comparison JS `81480c47ea98638465f21e4b83a2e40b4b10145e6ca09056d85124f4fe3b19db`.
- Also matched: approved CSS `384dcd33cec0b72dd9a1b45c15dec744c53ba75d45f457e3eac980dc6319f4cd`; HTML `6fdec97e08ad43aa5b7daf405fa6af764200ee16295c7c7bc2e0a3bed9a30104`; settings JS `c5441931e65f39beec814bfdd86df9c4fd795eb1e875b18971bb04146df92039`.
- PASS on the custom domain at 1448/390px: model/ratio selection, visible illustrative label, independent original URL, keyboard/touch comparison, actual per-job originals, delayed source races and missing-source fallback. These use deployed client assets with synthetic accounts and intercepted APIs, not a real signed-in generation.
- Status: corrected behavior is deployed and verified; no paid image generation or real-account output-quality claim. No ALTER release action remains.

## Retouch image card in shared Studios menu, 2026-10-28
- Scope: Replace the existing secondary Retouch text entry with a fifth photographic tile inside the same Studios dropdown, preserving its existing Retouch route; keep Character Studio as the secondary text link.
- Approved artwork: exact owner-selected Retouch Studio card composition based on the supplied fully clothed editorial photograph; optimized and packaged as `visuals/beauty/retouch-studio-reference-card.svg` with self-contained WebP pixels (400×218), no regenerated face or external image dependencies. The committed 400px image's base64 checksum 1210898344 matched the original optimized file and its self-contained SVG rasterized successfully.
- Responsive arrangement: three cards top row, two centered beneath on wide desktop; 2-column intermediate layouts, last card centered; 1-column mobile with contained panel scroll. Existing three original photographic tiles and Outfit artwork are untouched.
- Changed `studios-menu.js`, `studios-menu.css`, index/studio/moods/beauty cache version tags, and the existing five-card landing role assertions. No Studio editing flows, header order, pricing or models changed.
- Publication status: source changes are on feature branch `feat/retouch-studios-card-photo-20261028`; PR/CI/merge/Cloudflare deployment and custom-domain verification must be recorded separately. Do not report as live before Cloudflare and production checks.


- Date: 2026-10-27, Europe/Berlin.
- Approved task: build the selected Beauty Studio page and add Studios to the upper navigation, for now.
- Viewport refinement baseline: main `79ca3b2a67e8a67d6b739beedf088761181c8a45`; original launch baseline `0b1f8f56`.
- Initial launch: PR #599. Viewport refinement: PR #604, feature source `8718ad9c5f23344e6b8530d5b27eda81de14ad67`, published after the owner requested a visible lower bar and smoother flow.
- Current production application source: `2aa1138afb101e694b39e977ec528737477106a4`, preserving the latest Saved References changes from main `df803f9b`.
- Approved page reference: `fb67472e-b6c9-4c43-ac94-3bc39eda7143.png`, Library `libfile_1c73c9c1156c8191a8380dea0f292c90`.
- Entry: `beauty.html`, with `beauty.css`, `beauty.js`, and the pure prompt/price binding functions in `beauty-settings.js`.
- Approved black-veil portrait restored to a clean background without interface elements using ImageGen, then saved as `visuals/beauty/beauty-veil-editorial.webp` (1448x1086, approximately 193 KiB).
- Viewport refinement 2026-10-27: tighter desktop title/back spacing, smaller height-responsive photo tile, 2-row optional notes, and shorter control gaps keep Generate in the first view. Portrait framing follows viewport height so the action bar sits below the face. Phone inputs remain 16px with natural scrolling.
- The background is labelled Example look. It is never treated as an uploaded user photograph or a generated result.
- User uploads accept decodable JPG/PNG/WebP images up to 10 MiB. Guest selection stays local; generation requires the existing Clerk account flow.
- Makeup, hair, skin, strength and optional direction compile a reference edit preserving the person's identity, age, pose, anatomy and background. Strength is prompt guidance, not a provider-native guarantee.
- Auto and Seedream 5 Pro use the existing Seedream route. Seedream Flash uses the existing Flash edit route. Defaults: 1K, 4:5, PNG.
- No new provider, Worker route, database, price table, wallet rule or credential is introduced.
- The existing session-request module handles authentication renewal and account setup. Tokens and private photographs are not placed in browser storage.
- Free quote preparation follows a valid authenticated source/settings change. Generate displays only the bound server credit price, including for owners.
- Quotes must match the exact engine, prompt, resolution, ratio and source, with integer credits and an unexpired ID. Stale async responses cannot replace a newer selection.
- One explicit priced Generate submits that exact quote with confirm:true. Duplicate actions are held busy; backend quote idempotency is retained.
- Ambiguous submission is not retried or repriced. A session-bound pending job/quote marker survives reload and directs the user to Image History. Explicit reset requires a new edit and never resubmits the old request.
- Actual completed images are fetched from private assets, displayed without cropping, downloadable, and available in recent Beauty history. The full Image archive remains the existing history destination.
- Account changes/sign-out clear photos, prompts, private history, result URLs, quotes and polling. No real account, generation, payment or private customer media was used in validation.
- Results and history use selection revisions as well as the account epoch: late image/history responses cannot replace a newer selection. Browser coverage selects two saved results with the older response deliberately delayed; selection causes no generation.
- Live-result layout is bounded to the editor rather than the growing History section, with Generate above the image layer. Browser coverage submits a second edit and checks that Generate remains clickable with completed desktop/phone results. Beauty HTML loads `beauty.css?v=20261027-beauty-fit1` and the unchanged v2 controller.
- `studios-menu.js` and `.css` progressively replace the existing Fashion header entry on homepage, Studio and Explore Moods. The original Fashion element/ID/listeners and return-to-draft URL remain intact inside the dropdown.
- Menu entries: Beauty Studio, existing Fashion Studio, and Character Studio linked to the verified Elements/Characters creation entry (`studio.html?tool=image&createCharacter=1`).
- Upscaler and Retouch remain direct header links. Menus support keyboard opening, Escape, outside dismissal and bounded mobile positioning.
- Homepage hero, sections, Image composer, Moods content, and other studio controllers remain outside this change. The separately discussed homepage card section, Beauty/Fashion arrival hub and Full Editorial workspace are not implemented in this step.
- PASS: 5 approved Image UI contracts, 2 Beauty prompt/quote tests, 4 search/crawler checks; 11 selected Worker credit/refund/identity/idempotency cases, including the actual Beauty Seedream/Flash route test.
- PASS after viewport refinement: complete Generate bar visible with non-overlapping notes at 1920x900, 1440x800, 1366x768, 1280x720 and 1024x768; existing 1448/1024/390/320px Beauty role/credit/privacy/history/menu checks also pass. Desktop and phone screenshots inspected.
- PASS: existing tool-routing regression at 1440 and 390px. Browser screenshots were visually inspected for desktop, phone, and the open mobile menu.
- Full public Studio visual suite passed its 1440px guest component comparisons and navigation before stopping on the existing disabled customer Retouch `#precision-prompt` field. Both the full and header-only paths stop there.
- Baseline reproduction: unchanged main `0b1f8f56`, in a separate detached worktree, stops at the same Retouch field (`tests/lab-public-studio-ui.mjs:349`; candidate line shifted by new menu-open actions). No Retouch gate/assertion was weakened.
- Existing public browser navigation tests now open Studios before selecting the unchanged Fashion tool. Pixel thresholds and other role/privacy assertions are unchanged.
- New CI: `.github/workflows/pv-lab-beauty.yml`; screenshots artifact `beauty-studio-screenshots`.
- GitHub implementation commit: `fbbe8105034b02377c94b767426f958e055d7d67`, PR #599. Its complete tree `6bbb0aaf0a82d1effc9a4f360239f13cb1dd86cf` exactly matches the locally tested source.
- Cloudflare branch preview deployed successfully: `https://f08e2389.pvlab-studio.pages.dev/beauty.html`. HTTP 200 and SHA-256 equality verified for Beauty HTML/CSS/JS, menu JS and the portrait asset. This is a feature preview, not production.
- CI's old landing navigation assertion expected Fashion as a direct tab. Updated that assertion to explicitly check Studios, its Beauty/Fashion/Character destinations and Escape dismissal. Existing Assets/Fashion navigation checks now open the menu, including its scrollable mobile trigger; original geometry, image and financial assertions remain.
- PASS after those updates: full existing `lab-landing-ui.cjs` at six responsive sizes and full `lab-assets-ui.cjs`, including embedded Fashion, shared session/input persistence, quoted generation, mobile menu reachability, navigation geometry and the original gallery/submission checks. Sparse checkout needed the existing tracked image/video test fixtures restored locally; they were not changed or added to the feature commit.
- PASS: final Beauty browser matrix also follows the actual mobile Explore Moods menu into Beauty, generates two edits, keeps Generate clickable after completion, and rejects delayed older result selection. The final 7 approved Image/Beauty contracts passed.
- Refinement CI passed Beauty, approved Image, static build and search. A separate public Studio Video canvas screenshot comparison failed; this change touches no Video/shared Studio/reference-snapshot files. That gate remains unchanged. Earlier Upscale source-preview failure reproduces on the original baseline.
- Exact merged application checks passed locally: all 7 approved Image/Beauty contracts, full Beauty role/responsive/credit/privacy browser cases, and tool routing at 1440/390px.
- LIVE 2026-10-27: Cloudflare Pages app `cloudflare-workers-and-pages`, project `pvlab-studio`, check `122265448208`, exact application commit `2aa1138a`, deployment `0383d5ab-f816-42a0-89d4-18cf030c2712`, conclusion success.
- Release verifier returned LIVE_VERIFIED for `studios-menu.js?v=20261027-studios1`, SHA-256 `f0510e9f11ed35f1b5ad885945a825d96fcd1f217cfb1bcaaa29d3f87e16e540`.
- Current Beauty HTML and `beauty.css?v=20261027-beauty-fit1` return HTTP 200 and exactly match reviewed source bytes. CSS SHA-256: `8fd0eae9dd3cf0d5f76a72a4ee67b8076d2c780926f82b95d535041bf88afc55`. Controller/settings/menu/portrait are unchanged from the original seven-file byte verification.
- Live browser at `https://pvlab.studio/beauty` verified fit1 CSS and the complete action bar: bottom 803.625px in a 1363x936 viewport, with notes above it. Production composition inspected. Real signed-in generation/payment remains untested.
- Status: viewport refinement is published and verified. This record update changes documentation only. No release action is pending. Homepage hero/cards and arrival hub remain separate work.

## Permanent ALTER preview art-direction rule (2026-11-26)
- Applies to Makeup, Hair, Skin, Light and Color. New cards must be reviewed at actual desktop and phone card sizes alongside existing approved cards before release. Do not add an unreviewed asset or invent a new crop family just because source dimensions change.
- Makeup: frontal gaze, level eyes, nose bridge centered, consistent pupil spacing (~60% of card width for eye-led looks), eye line around 39% of card height. Inspect each actual source and use individual crop variables when needed. Lip-led looks may use a controlled wider crop to keep lips and both eyes visible; blush/skin looks must retain the relevant cheek detail. Keep identity, camera and lighting consistent when creating a new batch.
- Hair: same head/shoulder composition and scale; preserve the crown and the relevant silhouette, length or texture. Skin: matching face/cheek framing and skin detail. Light and Color: same subject, camera, pose, crop and baseline image, varying only the named treatment. Never use a different composition merely to demonstrate a grade.
- All tabs: clean assets without baked-in lettering, borders, watermarks or UI; consistent photographic quality and label-safe lower edge. Prefer existing assets and display crops, regenerate only if correction cannot preserve the defining feature. Compare contact sheets at desktop and mobile sizes; reject visibly shifted, zoomed-out or misleading previews. Keep Original separate, preserve IDs, labels, pricing, prompts and generation behavior. Native hover titles must not obscure the visual grid; accessible names remain.
- Current makeup framing uses individual measured legacy-source anchors and common square-source framing, with explicit lip-led exceptions. Browser/production verification must be recorded separately; do not claim visual acceptance based only on CSS review.


## ALTER independent generation reference registry (2026-11-28)
- Source audit: all 30 current references inspected. Historical alternate November 8 files also measure 640x400. PR #1060 first committed the 15 newer images directly at 323-324 px square; complete main tree and source history reveal no separate individual HD masters. Library/prior conversation search did not recover native 1024-1536 px masters. Do not claim absence beyond accessible sources.
- Introduced independent `lab/beauty-makeup-references.js` registry. All 30 entries explicitly marked thumbnail-fallback with original existing bytes retained. Generation and quote role creation resolve the registry, not the presentation catalog. Original and zero-strength remain single-reference. No automatic fallback from a missing approved master or paid generation.
- Upgrade one entry at a time after native clean master review; keep preview paths and CSS independent. Master paths under visuals/beauty/references/; tests require separate file and 1024-1536 px dimensions. Provenance must be reviewed manually because dimensions alone cannot prove native detail. Do not upscale old thumbnails or label fallback HD. No price/payment/credit/provider or framing changes.
- Tests and production publication pending for this change. Asset recovery remains incomplete; no clean HD masters were found.


## Makeup eyebrow-safe follow-up (2026-11-28)
- PR #1241 deployed; user production captures show eyebrow clipping on some presets. Inspected all 30 actual source assets: 15 legacy 640x400 WebP (~16-17 KiB, soft and some baked-in lettering/borders), 15 newer 323-324 px square WebP (~7-8 KiB, cleaner but thumbnail-resolution). The existing generator uploads these exact catalog bytes as Reference 2, not CSS crops.
- Candidate adjusts legacy vertical anchors individually, square eye-led anchors individually, and lip-led looks to a height-based crop with neutral side space so brows/lips can coexist. Display-only: no change to reference bytes, prompts, billing, model, or generation. Browser CI captures four scroll positions for both 1440 and 390 widths; visually inspect all before claiming release.
- Separate future quality work: find clean higher-resolution masters and separate presentation from reference files; do not upscale or replace without review. Investigate optional photographic finish without silent second paid inference.

## Makeup eyebrow clearance refinement (2026-11-30)
- Re-inspected all 30 source images and previous desktop/mobile screenshots. Reduced legacy magnification and recalculated individual y anchors using approximate visible eyebrow and pupil positions, adjusted square eye-led crops, and retained height-based lip-led exceptions with more source area. Added browser geometric assertions for all 30 approximate source landmarks at both viewport widths. These are display-only changes; existing source clipping, borders and lettering cannot all be corrected by CSS. Visual acceptance requires reviewing the new rendered screenshots, not merely a passing test. Existing generation registry from #1261 preserved; no provider tests or changes to active references.

## 2026-12-01 | ALTER Hair collection

- Starting main was feadb2ca81a2c2edb8248e067004dd1c004f6cdc. Source inventory is the prepared ALTER Studio Hair manifest. All 30 original PNGs and 30 provisional WebPs matched its SHA-256 values and dimensions. Original PNGs and creative canon are retained.
- Four style families and an independent Hair Color family share the existing Edit Look panel. Archive looks retain their historical text-only hair treatments. Browsing a family never changes an edit.
- The published asset map is in tests/fixtures/alter-hair-collection.json. The original filenames and hashes, native dimensions, delivery paths and hashes identify each source, card and HD reference. All generation derivatives preserve native dimensions.
- Complete source rectangles fit above separate labels at desktop and phone widths. Silver loses only empty overhead in the preview. Natural Afro, Pixie Cut and Wolf Cut are already clipped in their approved originals. Buzz Cut reaches the top edge. These images retain every available hair pixel. No synthetic repair or payment.
- Source order is portrait, optional makeup, optional hairstyle, optional shade. Separate scoped roles exclude reference identity, makeup, wardrobe, background and light. Zero strength suppresses all optional images. No live provider calls were used for acceptance.
- Review and release evidence belong to the Hair PR and the existing Owner work index. A fixture pass validates the request path and cannot establish a provider’s visual fidelity.


## 2026-12-01 | Edge-to-edge Hair card correction

The owner rejected the two short rows and dark side bars in the first Hair release (#1290, verified on production at 4ecdc136d3376118bc561d713c000e11f5d6fb03). Use Makeup card dimensions and caption height at both breakpoints. Hair photos fill each tile with a crown-oriented crop. Each family scrolls inside Edit Look. No new imagery or generation path. See the corrective PR for live publication evidence.


## 2026-12-01 | Default Hair collection

The previous Hair picker opened on Sleek & Sculptural, hiding 24 of the 30 published portraits. Hair now opens on All 30 looks. Scroll inside the grid to reach Dusty Pink. The five optional filters still show six portraits each. Both Original controls remain available in the combined view. The edge-to-edge card geometry from #1293 is unchanged.

## 2026-12-01 | Hair display order

All 30 looks now opens with Architectural Updo, Silver and Blunt Bob. Finger Waves, Natural Afro and Dusty Pink follow. The visible card order is also the keyboard order. Asset IDs, generation references and card sizing are unchanged.

## 2026-12-05 | Approved Skin source recovery and PR #907 reconciliation

- Baseline is current main `5ed03afc26928b9e1e0a23239fbd74da901f60b6`, including PV LAB application merge `6e817a6`, documentation `d634b9b` and the later independent Nina release.
- Recovered the owner's December 3, 19:28 UTC direction to refine the final eight Skin portraits, integrate them and publish. That later approval supersedes the earlier common-model draft for this specific collection. The previous recovery checkpoint incorrectly applied that earlier draft to the final package. The approved per-preset identity, pose, photographic finish and framing are retained exactly.
- Imported all 24 exact files from `ALTER-Skin-release.zip`, saved file `libfile_72962025a2d8819180f35331a44b5a2e`. ZIP SHA-256 `5af3f11d493ecc2f7a5b79bab3659933613632267b01a2dbf1ef7ed5107ff281`. Eight 1122 × 1402 masters, eight 896 × 896 expanded previews and eight 384 × 384 compact cards are recorded byte-for-byte in `tests/fixtures/alter-skin-collection.json`. The approved QA sheet is `libfile_b0d5bb07ed2c8191b632a84f248d676c`.
- Skin display paths use the recovered card/preview derivatives. A scoped override removes legacy Matte/Satin CSS regrading from these finished photographs. The locked hero/composition stylesheet remains byte-identical. The existing Original upload preview, category IDs, instructions, source identity constraints, Hair and Makeup references, layouts and explicit expansion handlers are retained.
- Reuses existing PR #907. Its old cache correction is already superseded on main. Its seven older substitute photographs are superseded by this specifically approved package. Reconcile the branch with current main without rewriting history or creating a competing PR.
- Local acceptance passed all 32 approved Image and affected Beauty source/asset tests. Browser inspection of the local candidate at 1363 × 936 and 390/320 CSS-pixel frames confirmed compact selection remains compact, explicit Expand opens Skin, and 896 × 896 previews preserve the approved portraits. Responsive frames are separate from a physical-phone check. Local authentication is unavailable on the preview origin, so signed-in behavior is covered by the existing intercepted-account browser suite in CI.
- Full Editorial parity (#1332), selectable Platform with six original architectural scenes (#1329), ALTER expansion (#1303), geometry (#1306), Hair and Makeup (#1309) were already published and independently verified in the earlier production inspection. Desktop photos measured 242.625 × 318.875 px across all three Editorial steps. At 390 CSS px all three measured 154 × 214 px. Existing 50-test Editorial/category evidence is reused.
- Light recovery inspected saved files, original-source packages, earlier source candidates, prior owner instructions and current repository assets. The published eight photos remain mapped to their approved options. Direct flash, Side light, Rim light and High key have 800 × 500 delivery files. Daylight, Soft studio, Low key and Window have only 444 × 278 delivery files recovered so far. Golden Hour/Velvet archive photographs have different framing and do not establish the required individual native Light masters. The Makeup HD pilot contains Makeup assets. New high-resolution originals for these four Light options remain unlocated.
- No paid generation, image upscaling or provider request was used. Light master recovery remains a scoped asset dependency. The separate production stability investigation and its administrative/provider blockers remain outside this task.
- PR #907 merged as `0f70b7aeca8874d43cb2044d8b0d33b829a5514b`, reviewed head `fd5c05cd0f0195dd75ceee085d71036b2e5b669a`. Its diff against the immediate main parent contains the 32 reviewed Skin/test/handoff files. Concurrent unrelated main changes were preserved.
- The complete scoped Beauty workflow passed, including the 32 source/asset tests, three existing Worker quote/idempotency binding tests, Studios viewport checks at 320/390/768/1440 and full guest/customer/owner browser coverage. Approved Image UI, customer safety, account, owner, gallery and Transform checks also passed. Evidence is https://github.com/parallelvisionberlin/parallelvisionberlin.github.io/actions/runs/47460927292.
- The overall PR suite had 19 successful and seven unsuccessful jobs. The private-lab suite has exactly the same 31 failing test names as published baseline b9b3f811, with zero added failures. Public Studio fails at the same Image baseline comparison and Video at the same History wait as that baseline. Motion Effects expects an old CSS cache token in unchanged files. Other failures concern unchanged landing/Video behavior or old canonical Studio assertions. These release limitations are documented in #907. Existing gates and assertions were retained. Baseline evidence is https://github.com/parallelvisionberlin/parallelvisionberlin.github.io/actions/runs/47448972683.
- Cloudflare Pages published application merge `0f70b7aeca8874d43cb2044d8b0d33b829a5514b` successfully as deployment `6ddcbfbc-af9d-4b4c-babd-ed7ef17bcc8a`, exact app check `145488348142`. Independent requests to the actual public `/beauty` page confirmed all sixteen card/expanded bindings, stylesheet version `20261205-skin1`, exact stylesheet SHA-256 `6e3659d2b07bc08d9e1fefb96af24bfcd26878ba6ca95a85a1429c237652c018` and all 24 public asset byte lengths/hashes matching the approved manifest. The shared release CLI targets `/studio`; this ALTER verification fetched `/beauty` directly with native GitHub check evidence.
- Independent production browser review at 1363 × 936 and responsive 390/320 CSS-pixel frames confirmed the published Skin photographs, 896 × 896 expanded previews, Apply, correct native Skin values, compact Light/category switching and zero page overflow. The responsive frames are desktop Chromium renderings. Real signed-in generation/payment and physical-phone behavior were outside this read-only display verification.
- Skin publication is complete. Four native high-resolution Light originals remain the only collection asset dependency in owner record `alter-skin-light-collection`.


## 2026-12-05 | Owner-approved Light collection redesign — release candidate

- Owner explicitly rejected all eight former Light photographs and approved the new brunette editorial collection, including its eight individual native masters, in the December 5 conversation. This supersedes the older four-master recovery dependency; do not recover, upscale or reintroduce the old photos.
- Approved archive SHA-256: `7c3f292776e2b68d3e6922df3727599b193ae752cc6b66498ad04d304c892a07`. Eight 1254 × 1254 PNG masters, eight 896 × 896 WebP expanded previews and eight 384 × 384 WebP cards are imported byte-for-byte; exact approved hashes are in `tests/fixtures/alter-light-collection.json`.
- Scope: Light photograph bindings, Light-only removal of obsolete CSS regrading, and exact-source/browser regressions. Original remains the customer's uploaded photo. Native option IDs, labels, generation prompts, pricing, models, reference payloads, and other categories and geometry remain unchanged. No paid provider request or PV LAB credits.
- Publication remains gated on exact-head required checks and independent deployment verification. No live release is claimed by this candidate record.

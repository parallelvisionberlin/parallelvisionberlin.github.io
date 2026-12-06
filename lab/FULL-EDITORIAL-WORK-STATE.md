## 2026-12-06 / Mobile Styling Describe focus zoom
- Owner's iPhone Chrome screenshot shows a magnified horizontal view after opening Styling → Describe. The existing `#styling-direction` input uses a 13px font in the phone layout, below the 16px threshold that triggers automatic WebKit input-focus zoom.
- Fix only that textarea's computed font size to 16px at <=800px in `full-editorial-atelier.css`; preserve native keyboard behavior, user zoom controls, the viewport meta tag, content, form state, credit logic, and the locked desktop layout.
- Bump the existing versioned stylesheet and update its four source contract assertions. Mock browser test selects Describe, verifies autofocus, >=16px computed font and no horizontal page overflow at existing phone widths, then restores Reference Looks.
- An emulator cannot verify the actual iPhone keyboard/visual viewport scale. Keep physical iOS Chrome/Safari confirmation explicitly unresolved until observed. GitHub CI, merge and Cloudflare release must be recorded separately.

## 2026-12-06 / Styling tab wording: My Wardrobe
- Owner approved replacing the ambiguous `My uploads` tab with `My Wardrobe` in Full Editorial → Styling. UI text only; `data-style-view="upload"`, upload control, saved garments, source switching, price/credit logic, and the original deck geometry remain unchanged.
- Source: `lab/full-editorial.html`; PR and deployment evidence recorded in GitHub. Verify the Cloudflare Pages check and actual public HTML before treating it as live.

## 2026-11-24 / Styling still differs: real responsive source mismatch, PR #1206
- Owner reports continued mismatch after multiple CSS parity patches. Identity is locked.
- Forensic source review confirmed previous fixes still missed **later active Identity desktop breakpoint declarations**. At 801–1550px Identity uses `clamp(215px,18vw,244px)`; at >=1551px it uses `min(280px,calc((100% - 64px)*.2))`. Styling incorrectly used `clamp(211px,17vw,254px)` at all desktop widths.
- Continue's latest Identity rule is `min-width:235px!important; min-height:50px!important`, whereas Styling was forcibly set to 260x52px. This accounted for persistent CTA footprint drift.
- PR #1206 fixes **only the last canonical Styling CSS block** for these breakpoints and intrinsic button sizing. It does not add a new competing stylesheet, change the approved Identity, references, carousel behavior, upload buttons, model limit, quote/credits, providers or paid generation. CSS URL cache version bumped.
- Source-regression checks compare the late Identity breakpoint definitions and the final CTA rule. Existing browser test still compares actual dimensions and visible garment upload; GitHub Actions browser CI may be queued.
- The screenshot supplied at 23:35 on 23 Nov predates the prior corrected CSS deployment confirmed at 00:08 on 24 Nov. Do not claim that screenshot verifies the post-release appearance; neither ignore the separate source mismatch nor assert pixel parity from GitHub/Cloudflare alone.
- Release and visual QA status are separate gates. Capture desktop >=1551px and 1440px actual computed measurements when browser runner/owner capture available.

## 2026-11-23 / Canonical Identity pinned card and fixed Continue geometry (PR #1195)
- Owner explicitly rejects continued component drift. The current locked Identity Create Character pinned card is **canonical**, not merely inspiration. Styling's Add Garment must share its two-part structure and computed dimensions, including a separate Upload your photos action.
- Deliberate product choice: keep the editorial garment-reference cards the same size as Identity's 202–252px portrait cards. Do **not** switch the main Reference Looks step to thinner closet cards. A compact closet could be designed separately for Saved Outfits later.
- Before PR #1195, the Styling pinned card was one button wrapping a small caption; Identity was an independent central Create Character action and 35px bottom Upload photos control. Styles kept drifting because of different markup and missing the >=1200px Identity grid rule.
- The correction preserves Identity HTML/CSS/JS exactly, changes only Styling: separate upload button wired to existing file input, match pinned component anatomy and widths at 801–1199 and >=1200, match card heights on short/tall screens, fix desktop Continue to the same 260x52px footprint as Identity. Existing six reference photos, wheel/swipe carousel, garment limit, preview, quoted credits, and generation flow unchanged.
- Regression browser test captures Identity computed bounding boxes before navigation and checks Styling pinned width/height, garment portrait width/height, Continue width/height and Upload photo height within 3px, rather than testing only static CSS. Reference look state and upload must still work.
- PR/release state lives in Owner record. Do not claim browser QA without actual run; GitHub merge and Cloudflare production are distinct.

## 2026-11-23 / Locked Identity, remove-chip clip and final Styling parity
- Owner explicitly locks the current Identity composition, title, photos, carousel, CTA and Composition options. Only exception: selected-model X badges have their top semicircles clipped.
- CSS root cause: `#model-thumbs` uses `overflow-x:auto;overflow-y:visible`; due browser computed-overflow rules, the vertical side becomes scrolling/clipping too. Desktop selected-cast max 4 fits without a scroller. Override overflow to visible on desktop without changing model photo size, coordinates, selection or Composition.
- Styling: match exact Identity pinned card grid column 155–222px, gallery card width unchanged 202–252px, start the outfit track at scrollLeft=0 only when arriving from Identity, and attach vertical wheel handler to the outfit track rather than the entire pinned upload card. Preserve manual scroll on return from Location.
- Styling tile mirrors Identity's 34px plus and anchored 35px upload hint. Selection X buttons get unclipped desktop overflow. Subtitle becomes BUILD YOUR LOOK. Optional direction textarea is 92px tall with lighter border; the redundant reference note remains accessible to assistive technology but is visually hidden.
- Existing imagery, CTA, selected reference counts, paid generation, quoted credits and mobile layout are unchanged. Browser geometry (desktop 1440 and phone 390) and exact Cloudflare release require independent verification.

## 2026-11-23 / Styling Identity comparison, final typography and direction hierarchy
- User's next production screenshot: although previous #1173 fixed selected minis overlapping the gallery and moved Continue above the optional text area, Styling still has generic tiny button text instead of Identity's split 16px/15.5px typography. Below the dock, the plain full-width direction textarea does not share Identity's Composition visual hierarchy.
- Code root cause: `go(next)` creates `.editorial-next-verb` + `.editorial-next-target` for Identity (1) only, whereas Styling (2) is a raw text node. Identity's scoped CSS cannot style Styling text. Both steps also used different portrait height clamps and pinned-tile content alignment.
- Implement exact shared text subelements on `#step-next` for step 1 and 2; match the Identity DM Sans 16/15.5 desktop weights/spacing and preserve the existing arrow. Card width remains the same 202–252px clamp and Styling card height copies the two Identity desktop height clamps. Center pinned Add garment like Identity's Create Character.
- Replace unstructured direction label/textarea with a split `DIRECTION` heading and original `styling-direction` input on the right, mirroring Composition's heading proportions without inventing or changing paid options. Advanced garment slider stays unchanged. Mobile stacks this section and preserves existing footer behavior.
- No new generations, changes to model/garment limits, provider, credit quotes, references or file upload logic. Use focused tests to validate DOM, CTA, selection and responsive layout; Cloudflare + actual browser remain separate verification gates.

## 2026-11-23 / Styling second pass: actual Identity selection dock
- Owner's live screenshots after PR #1170 showed Styling still visually wrong. The reference cards appeared ~340px tall against Identity's ~286px; selected garment miniatures fell under the pinned Add garment tile; the working Continue action was below optional creative-direction fields and out of the viewport.
- Root cause: Styling selection row remained in the panel after the carousel, but Identity moves its selection into `#step-footer`. Styling also had its own taller gallery height and an old relative footer below its long form.
- Fix: reuse the existing `#step-footer` for Styling (no duplicate or cloned Continue). Reparent it below `#editorial-outfit-rail` on desktop; move selected `#outfit-thumbs` into `#editorial-footer-styling`, display the 0–3 garment count, Clear all and Add garment, and align the button with Identity. Keep optional text/advanced inputs below; only Reference looks on desktop uses the compact dock. Upload/Describe, other steps and mobile retain the canonical footer and thumbnail placement.
- Desktop Styling rail now aims for 280–298px (matching Identity's first viewport), cards use its height, the compact hero caption moves down. Preserve mobile touch swipe, original six wardrobe photos, file limits and the same `#step-next` navigation.
- Tests to inspect: 1440px Styling layout and selections, 390px safe scroll/keyboard, styled text + Edit selection and transition to Location/Generate. No pricing or Worker changes.
- Status: PR/CI/Cloudflare publishing and rendered production verification pending.

## 2026-11-23 / Styling parity with approved Identity (desktop + touch)
- Owner's side-by-side screenshots identify three differences: the Styling hero crops Chrome's male eyes; outfit cards are in a six-column non-scrollable grid rather than the approved Identity horizontal rail; selected outfit thumbnails are generic 100×130px rather than Identity's ~46×50px miniature.
- Reuse the existing original `chrome-cast03.webp`. Move its hero object position from 32% to 24% (a crop targeted at the original model's eyes); match Identity's compact 216–232px desktop stage, title scale and upper-right navigation.
- Preserve the six outfit cards in the existing order, existing selection toggle and limit of three. Present them in a horizontal overflow track with the same card width/gap as Identity and matching left/right controls, native touch swipe, keyboard arrows, wheel containment and 105ms exponential easing. Keep a separate frame state and cancel coast on step/mode transitions.
- Selected outfit references use 46×50px miniatures with removable X controls; never change model references or the paid Generate data. The new carousel is hidden in Upload and Describe modes, restoring when Reference looks is selected.
- Files: `lab/full-editorial.html`, `lab/full-editorial-atelier.css`, `lab/full-editorial.js` plus scoped tests. No provider/billing/Worker changes.
- Publication and tested status are recorded in Owner index. Do not claim live without Cloudflare exact-commit success and public asset validation.

## 2026-11-23 / Generate and Styling match approved Identity presentation
- Owner screenshots: the Chrome Desert shortcut's Generate step has an oversized two-line heading and a full-height illustrative photograph that push the actual settings below the fold. The standard Styling entry uses a different lighter typographic hierarchy than the approved condensed uppercase Identity stage.
- Direction: use the locked Identity stage as the visual reference, not a new design system. Desktop Styling retains its existing compact photo (no asset change), but uses Identity's condensed uppercase heading, no redundant wardrobe intro, and brings reference tabs immediately beneath/over its header.
- Generate reuses the existing ivory photograph as a shallow stage backdrop (labelled inspiration, never a generated customer preview) with condensed "Generate" heading. The separate tall preview column is removed. Beneath, keep all existing selected references and edit actions, with three compact summary cards plus image count/ratio controls side-by-side on desktop.
- Phone Generate uses a short hero with accessible Back, one-column summary and single-row five ratio options; no sticky overlay. The functional `editorial-generate`, `editorial-cost`, quote, selected models, per-item edits, and normal/curated routes remain unchanged.
- Code: `lab/full-editorial.html`, `lab/full-editorial-atelier.css` (new cache key); tests `tests/lab-full-editorial.test.mjs` and `tests/lab-full-editorial-browser.mjs`. No JS, Worker, credit or provider changes. Test and publication state recorded in Owner index.
- Status: implementation pending CI, actual responsive browser check, merge, and live Cloudflare verification.

## 2026-11-19 / iPhone Full Editorial unintended page pinch zoom
- User-provided iPhone Safari screenshots show the entire Styling workflow magnified far beyond its design viewport after two-finger pinch, requiring reverse pinch to recover. This is browser page-scale behavior, not intentionally resized cards.
- Scope: only `lab/full-editorial.html`. Mobile touch screens in `#editorial-flow` use `touch-action:pan-x pan-y`; Safari `gesturestart` / `gesturechange` are canceled only within that flow. Single-finger vertical scrolling, horizontal galleries, desktop, navigation outside the workflow and the viewport meta are not changed.
- No `user-scalable=no`, no `maximum-scale=1`, no broad `touchmove` cancellation. This localized restriction trades away in-workflow pinch magnification; physical iPhone accessibility testing is still needed.
- Feature branch: `fix/full-editorial-mobile-pinch-zoom-20261119`; baseline main `4181f5687bd47dced7c6ca20acd4540813e8bb4d`.
- Scoped test: `tests/lab-full-editorial-mobile-pinch.test.mjs`. Static source checks passed; GitHub CI, Cloudflare publishing, native iPhone pinch/scroll behavior not yet verified. Do not claim live until exact deployment evidence and native gesture check.

## Mobile native swipe inertia, 2026-11-18
- User-approved mobile-only feel: faster, free finger swipes across Casting References, My Characters and Composition, without compulsory card-by-card snapping. Original character order, photography, 4-character cap/toast, fixed footer and desktop scroll unchanged.
- Scoped patch on PR #1040 (`fix/mobile-editorial-image-native-inertia-20261118`): `full-editorial-identity-refresh.css` adds <=800px native touch momentum and no enforced snap; `full-editorial.html` refreshes that CSS cache key.
- Browser/source assertions added to `tests/lab-full-editorial-browser.mjs` and `tests/lab-full-editorial.test.mjs`. No model, reference, credit, payment or generation code touched.
- As of authoring: source changes committed on PR branch. CI, Cloudflare publication and actual iPhone swipe feel remain **unverified**. Verify PR checks and exact production CSS before calling it live.

## 2026-11-11 / Production launch verified
- PR #973 merged into main as `7cf3d1c63ad692b287df0468cacd05ddaf034738`: https://github.com/parallelvisionberlin/parallelvisionberlin.github.io/pull/973
- Five new owner-selected models SLATE, COBALT, PEARL, ACID and BLOSSOM are selectable alongside the five existing models, with identical card format and no changes to the original assets.
- Wheel above the portrait track scrolls models horizontally. Create Character / Upload remains pinned; native touch scrolling, keyboard navigation and model selection still work.
- Scoped source tests: 30/30 passed. The complete mocked Full Editorial 1440/390 browser suite passed, with no paid generation.
- Cloudflare Pages canonical deployment `29571837-b636-4d19-b246-9143fd879637` succeeded for the exact commit `7cf3d1c63ad692b287df0468cacd05ddaf034738` and has `https://pvlab.studio` as alias.
- Actual production signed-out browser checked at 1440 and 390 px. All ten photos load; each of the five new portraits selects/deselects correctly; wheel and fixed tile behave as approved; no page overflow or browser errors.
- All five new JPGs plus Full Editorial HTML/JS returned HTTP 200 and byte-matched approved branch content.
- GitHub Actions jobs were queued at merge; independently executed scoped tests plus live guest verification are the evidence. No paid provider jobs or customer charges were used; signed-in paid generation remains unverified.

## 2026-11-11 / 10-model casting carousel (historical pre-release checkpoint)
- Selected five distinct user-supplied photographic references: SLATE (male, charcoal), COBALT (short bob, blue couture), PEARL (mature woman, ivory tailoring), ACID (androgynous man, green tailoring) and BLOSSOM (blonde, floral car portrait).
- Preserve the existing five (SILVER, BRONZE, COPPER, IVORY, NIGHT) in their original positions. The five new cards follow as 06–10, using web-optimized JPEG assets in `lab/visuals/character-casting/`. The user-uploaded image originals are not overwritten.
- In desktop Identity, Create Character / Upload is pinned left. Vertical mouse wheel over the portrait track scrolls only the portraits horizontally; trackpad native horizontal scrolling, touch swipes, keyboard arrows and deliberate click-to-select remain.
- No new controls, changes to the hero or composition, pricing, accounts, model providers or generation. Ordinary four-step and Chrome Desert quick preset remain unchanged.
- Ported onto concurrent latest main, retaining approved 12px hero reduction, expanded Composition cards and font preload.
- Verify tests, browser selection, desktop 1440/1680, phone 320/390/600 and horizontal overflow before deploying. Draft PR #973: https://github.com/parallelvisionberlin/parallelvisionberlin.github.io/pull/973
- Not yet merged or deployed. No paid jobs run.

## 2026-11-03 / mobile spacing, quieter navigation and clean portraits
- Owner approved follow-up tweaks after phone screenshot `libfile_cfe8757ad5108191805ace504b67e776`; published source is PR #818.
- Baseline `4329685683f4f1b32406926f95fbc8ec1acd0767`; reviewed head `e184c7ac8c5504ccb41fdcc3f7dc1987e5fe467c`; merge `fa5d0c49a82acbfdd1364fee3ff789456a4a0c43`.
- Phone browser <=600 px: compact 60 px header, tighter title/tab/progress spacing, discreet top Back and a footer with selection plus Continue.
- Guests retain Sign in. Credits and My account remain accessible in the existing mobile menu; menu aligns with the shorter header.
- Original `plum-cast03.webp` inspected: no interior rectangle. The unwanted box came from the inset name gradient; it now reaches both card edges/bottom and the image has no secondary border/outline.
- Approved two-column portraits and all original source photographs retained. Desktop/native presentation, generation JavaScript, provider/pricing and billing routes preserved.
- Product files: `full-editorial-mobile-casting.css`, `full-editorial.html`; CSS version `20261103-casting2`.
- Existing browser suite updated for top Back, caption edge geometry, image border, header/menu and guest Sign in; no business safeguard removed.
- Verification: Full Editorial workflow `41723431419` passed all 23 source/approved Image/handoff tests and complete desktop/phone mocked flow.
- 320/390/600 px checks passed, including no overflow, fixed Continue, search, upload picker, saved characters, composition, stale/expired quotes, duplicate and uncertain-submission safeguards.
- Actual 390 px guest and 320 px screenshots inspected: compact controls and clean portraits. No real paid generation or customer-data change.
- Production `https://pvlab.studio/full-editorial` returned 200 with the new stylesheet marker and both account-menu links.
- Live version-2 CSS returned 200 and exactly matched merge-source bytes; SHA-256 `13fbf292fa535186f20967e3ecf84b3218fc9f7a76f059d2a5a98ed7fbbd853f`.
- Actual public browser confirmed the version-2 stylesheet loads, its CSS rules are available, the web-layout class is active and both menu destinations are correct.
- Cloudflare Pages check `126223657480` still reported `in_progress` at final verification, despite the custom domain serving the exact updated HTML/CSS. Do not describe that app check as successful.
- Cloudflare project `pvlab-studio`, deployment `f0891377-3c13-4d8f-b86d-f92592c2d01a`. No manual/duplicate deployment was requested.
- Requested UI is available on the custom domain; deployment-app completion metadata remains unconfirmed. Native Safari and real signed-in generation were not independently tested.

## 2026-11-03 / mobile web casting editorial (concept 01)
- Owner approved concept 01, scoped to phone browser. Reference mockup: `libfile_724db2d1c10881918eb7de774e9c07df`. No decorative arrows.
- Baseline main `8460965ee49492e4aae3058e13f7c9ace05b76bc`; published PR #816.
- Reviewed source `a652d67931eb2f5c70a3ccfd675b6d4593383774`; production merge `c0f2d9b786ce2bb7dcbb4b113c8be84ec987b3fe`.
- Phone web up to 600 px: compact Identity/Styling/Scene/Series rail replaces the duplicate hero; two-column real casting grid, Upload yours, Casting/My characters tabs and expandable search.
- Original five casting photographs retained. Generated mockup portraits are not selectable production assets.
- Empty cast box and oversized upload tile hidden on phone web. Selected group detail/removal, saved characters and multi-model composition remain available.
- Safe-area footer keeps Back, selected thumbnail/count and text-only Continue. Phone workflow decorative arrows hidden. Narrow footer guidance wraps without overlap.
- Desktop/tablet above 600 px, native bridge layout, arrival hero, model settings, pricing and provider generation behavior preserved.
- Sources: `full-editorial-mobile-casting.css`, `full-editorial.html`, presentation helpers in `full-editorial.js`, existing `tests/lab-full-editorial-browser.mjs`.
- Workflow checkout limited to the actual source, tests, fonts and original photo fixtures after the full-repository checkout stalled. No test command removed; both casting CSS files trigger the workflow.
- Verification: 23/23 source/approved Image/handoff tests, JS syntax and diff whitespace passed.
- Final remote Full Editorial workflow `41716655419` passed: complete desktop/phone mocked flow, saved characters, add/remove views, composition, quote expiry/staleness, double-click and uncertain-submission safeguards.
- Phone geometry at 320/390/600 px passed: two columns, no horizontal overflow, fixed 48 px Continue and no arrow; search/upload picker passed.
- Actual 320 px and selected 390 px screenshots inspected. Local Chromium installation was unavailable; remote browser CI supplied the visual evidence.
- Cloudflare Pages app `cloudflare-workers-and-pages` confirmed SUCCESS for the exact merge SHA; check `126207006397`, pvlab-studio deployment `b5f682f0-ec3b-4371-86f8-b70838094fd1`.
- Production `https://pvlab.studio/full-editorial` returned 200 with `20261103-casting1` CSS and `mobileCasting=20261103-1` script markers.
- Live CSS and JS returned 200 and exactly matched the merged source bytes. CSS SHA-256 `913b748dfed0f65afd761562fb3635dcb19eace04ba01614819c89bd317da69f`; JS `e128d45483bac7e65820f1b5381f81cc17b65b5b5ada17dfb98415bcb0ed2977`.
- Public production browser confirmed the new stylesheet, loaded CSS rules, web-layout class and versioned script.
- No paid generation or customer data changes. Real signed-in generation and native Safari behavior were not independently tested.
- Broader CI has unrelated checkout-consent, Mood Atlas, ZenCreator and Video Start assertions; no unrelated source or gate changed.
- Next: requested implementation is published and verified. Further phone styling changes require a new scoped request.

## 2026-11-02 / clear multi-model composition copy
- Owner screenshot: composition choices are confusing after selecting more than one model.
- Baseline main `ded46245261171a44ac7ccb022d1db58ee335bab`.
- Heading: How should the models appear? Helper: Choose who appears in each photo.
- Choices: Solo + group (a mix), Solo only (one model per photo), Group only (all selected models in every photo).
- Matching labels in the cast status and Generate summary; script version `20261102-clear-cast-copy1`.
- Preserved two-model gate, default mixed mode, selected states, reference selection, shot planning, imagery and layout.
- Files: full-editorial.html, full-editorial.js, existing test cache-version assertion and this checkpoint.
- Verification: JS syntax, diff whitespace and all 23 approved Image / Full Editorial / model-handoff source checks pass.
- Published PR #800, reviewed source `48eea53a299388b58475a665eaca006748005e6d`, merge `930eba2697f5752931ee8783f29a0aaa990ee3e3` after explicit owner publish instruction.
- PR editorial desktop/phone browser flow, approved Image contract, validation, core and motion checks passed. Inspected unrelated failures: ZenCreator comparison assertion, Image viewer browser and original Video Start canvas dimensions; corresponding suites also fail on baseline main. No gate weakened.
- Exact merged-source Cloudflare pvlab-studio deployment `d3f7cf3b-5350-4f32-9c67-cbf3f87a4727` succeeded, check `125579839660`.
- Actual public production browser at `https://pvlab.studio/full-editorial`: selected Silver and Bronze through the UI; new heading, helper and all three photo-choice labels/descriptions render correctly. Default mixed choice remains selected; correct script version `20261102-clear-cast-copy1` observed in production DOM. Screenshot visually inspected.
- Direct exact-byte verification was unavailable (HTTP 403 from container request). Used the release protocol's Cloudflare plus production browser DOM/version fallback. No paid generation or account action performed.
- Next: complete and verified live for the requested wording.

## 2026-11-01 / homepage CTA opens Identity directly
- Owner requested homepage Create your editorial open the creation flow immediately, skipping the second arrival hero.
- Baseline `029992b82610252887b7fe0988229f95f7bd0f77`; branch `fix/home-editorial-direct-entry-20261101`. No overlapping open Full Editorial PR observed. Preserved current cinematic-progress work.
- Homepage featured CTA passes start=1; Full Editorial consumes this flag and enters existing Identity state. Address returns to the clean page URL. Plain page entry, Back and local modelPhoto handoff retained.
- Files: `index.html`, `full-editorial.js`, JS cache key in `full-editorial.html` (`20261101-direct-entry2`), existing browser suite and this checkpoint. No styling, generation, pricing or account logic changes.
- Verification: 13 approved Image, Full Editorial and handoff source checks pass. Added existing-browser-suite coverage for actual homepage click at desktop/phone, hidden arrival hero, casting default, clean URL, Back and zero upload/quote/job side effects.
- Initial reviewed-source desktop/phone flow passed. Integrated main `b8295749d83f604302874802ac773c0e974f26c2` after a cache-key conflict with the campaign-shots release; preserved campaign code/assertions and Mood Atlas rename. Combined source checks, full desktop/phone flow, homepage stability and approved Image UI passed. Existing unrelated legacy landing Beauty Studio selector and Upscaler width failures were inspected; no test weakened.
- Published PR #752; integrated reviewed source `152889b0c021ffe2d938eaadf0a8a675a106c7fa`, merge `04364cc4fcb95d4d4e87b8cbfa2b6148af83d9db`. Exact Cloudflare pvlab-studio deployment `a6182025-dced-4344-9866-2fb0c6cadcc6` succeeded, check `124693556803`.
- Actual public homepage CTA click opens Identity with Choose a model and casting controls visible, arrival hero hidden and clean `https://pvlab.studio/full-editorial` URL. Browser proof saved and inspected. Full Editorial HTML/JS return HTTP 200, correct cache key present, JS equals reviewed bytes: SHA-256 `a378dde498f27495e3e3524b152b346671bdbc880e9a3bdaeade5e36820982e3`.
- Read-only release verifier reported Cloudflare pending when run; its fixed /studio URL does not cover this page. Exact Cloudflare plus direct /full-editorial version/byte and rendered click checks above verify release. No real paid generation or authenticated account claim.
- Next: complete and verified live. Homepage CTA starts creation in one click.

## 2026-11-01 / homepage editorial button typography
- Owner requested the approved mixed-type Create your editorial treatment on the homepage featured Editorial CTA as well.
- Baseline main `e5ca45d369f91d518b2ac35419683dd2a719583b`; branch `fix/home-editorial-button-type-20261101`.
- Scoped label uses existing DM Sans weight 500 and Georgia italic, matching the approved arrival CTA. Accessible name and destination retained. Existing cream pill styling, featured media, section copy and other controls retained.
- Product files: `index.html` and `home-creative-features.css`; stylesheet cache key `20261101-editorial-button1`. Also this checkpoint. No JavaScript or generation changes.
- Verification: 9/9 existing approved Image and homepage showcase checks pass; whitespace clean. Browser preview inspected on desktop; phone 390 and 320 px frames have no horizontal overflow and the 219 px CTA fits. Desktop label 20.99 px with italic 29.99 px, CTA 246.78x48.98 px.
- Optional Zencreator source suite needs image/sitemap fixtures omitted from this sparse checkout; no test changed. Full-checkout CI remains the release authority.
- Published PR #749; reviewed source `253977a040bddb94338140bc2d6aa5f92a8b3342`, merge `e6d770b60b27108a1e15f14750377f1477dc263b`. Approved Image, landing stability, core, gallery, static validation and indexing checks passed. Inspected legacy landing failure expects old Beauty Studio menu name while unchanged source names it ALTER; broader Studio retains pre-existing Upscaler 334 vs 302 px failure. No gate or unrelated source changed.
- Exact merged-source Cloudflare pvlab-studio deployment `7b072d27-1751-497a-92e7-e73d96219115` succeeded, check `124686413627`.
- Production homepage HTML and CSS return HTTP 200; expected version is present and CSS equals reviewed bytes, SHA-256 `06b23b6ae451ac327de85a11c6d4e2b753f228eda299f7441e3a4c18c57848e0`. Actual public production browser confirms the mixed typography, retained link and correct stylesheet. Saved visual inspected. No paid or signed-in generation performed.
- Read-only release verifier was run; its fixed /studio HTML reports LIVE_VERSION_MISMATCH for this homepage-only asset. Direct homepage version and exact-byte checks above complete equivalent publication verification.
- Next: complete and verified live; product scope stays the homepage featured Editorial button.

## 2026-10-31 / coherent phone Generate layout
- Owner screenshot `IMG_8312.png` (`libfile_67b285fcf8b0819183a8f545a02e1027`) shows the large inspiration photograph and heading pushing settings down, while sticky Back covers the reference summary.
- Baseline main `2643f64cde8cd24e832aa7897b4b61ea53c9d78c`; branch `fix/editorial-phone-generate-layout-20261031`.
- Phone/tablet up to 800 px, Generate step only: title, reference rows and settings appear first; existing inspiration photo follows Generate/cost as a 148 px strip. Retained original photograph and caption.
- Heading 30-38 px, tighter intentional spacing, separate >=80 px reference rows, 44 px Edit targets, 52 px Generate. Back footer is static on this step and cannot overlay controls during scrolling.
- Desktop, arrival/Identity/Styling/World, results, generation JavaScript, model options, quotes and billing remain unchanged.
- Files: `full-editorial-atelier.css`, CSS cache key in `full-editorial.html`, geometry assertions in existing `tests/lab-full-editorial-browser.mjs`, and this checkpoint. CSS version `20261031-phone-generate1`.
- Verification: 13/13 source checks, syntax and whitespace pass. Dedicated existing mocked 1440/390 flow passes with added phone ordering, all three visible reference summaries, >=80 px rows, 44 px Edit targets, no footer/reference intersection and narrow 320 px ratio/overflow checks. Source tests and relevant approved Image, gallery, private Lab, validation and indexing checks pass.
- Supported browser preview: heading begins at 100 px and is 31.98 px at 390 px; 320 px phone has five equal 51.8 px ratio targets on one row and a static Back footer. Desktop retains the original two-column layout. These visual previews use presentation-only fixtures; no real production generation was performed.
- Broader public Studio failure inspected: identical pre-existing Upscaler dimensions 334 vs 302 px at test line 261. No gate weakened or unrelated product change.
- Published PR #748, reviewed source `b39162252483d68f5885e0cbda16d77cb3b01c9d`, merge `2fa086da334911831899daa64f51c5f3a61ff9a1`.
- Exact merged-commit Cloudflare pvlab-studio deployment `cd87849d-315b-4941-a866-30d8ed74b054` succeeded, check `124672976717`.
- Production /full-editorial HTML and CSS return HTTP 200; expected cache key is present and CSS equals reviewed source, SHA-256 `fa78a2588a63f74cbcfdfc962cbad6fe7cb0d0db0d9e288403bdfa5943a7b19c`. Actual public production browser confirms the new stylesheet reference. No paid job or purchase performed.
- Next: complete and verified live. Keep Generate phone controls first and Back in normal flow on this step.

## 2026-10-31 / direct Generate, ivory progress film, compact results
- Owner request: remove both Review credits CTAs and the separate credit confirmation. One Generate action, exact credit cost below, matching Image Studio. Reuse the homepage white-fabric film during generation. Reduce and raise the results title to reveal photographs.
- Baseline main `158731c57369a2ebe4c4f4bcbdb6e2ae56db4a79`; isolated branch `fix/editorial-direct-generate-fabric-20261031`.
- PR #746 arrival hero CTA typography landed during this task. Integrated main `34eb84172c5e6c6ef649f11bbd626701a8366a90` once to preserve the new button. Conflicts were limited to the shared cache key and adjacent checkpoint entries.
- Step 4 prepares a live bound server quote and displays its summed credit cost. Generate submits only that displayed, unexpired batch. Removed duplicate footer action and credit-review dialog. No hardcoded 80-credit price.
- 8/12 selections retain four-image batches and explicitly label the next set. Each set needs another Generate click. Settings, references, account changes and expiry invalidate stale pricing. Preparing quotes never submits jobs.
- Preserved per-quote confirm:true, server credit checks, no duplicate click submissions and no retry after ambiguous paid requests. Backend, ledger and pricing unchanged.
- Progress uses exact homepage ivory film `8437296a-8370-4d34-951c-b4e78c56d55d.mp4`, poster `3daa34c8-f368-472d-944f-26ff306905c5.jpg`, existing CDN. Loaded only during generation; paused on completion, hidden tabs and reduced-motion/data-saving preferences. Poster remains fallback. Film is explicitly labeled editorial, not a generated output.
- Results heading now 34-56 px instead of 50-104 px, with 12 px top padding instead of up to 44 px. Original result images and gallery structure retained.
- Files: `full-editorial.js`, `full-editorial.html`, `full-editorial-atelier.css`, two existing Full Editorial tests, this checkpoint. JS/CSS cache key `20261031-direct-generate1`.
- Local verification: JS/browser-test syntax, 13/13 approved Image + Full Editorial/handoff source checks, whitespace pass. Expanded existing mocked browser flow checks desktop/phone, automatic no-charge pricing, stale/expired quotes, double-clicks, four-image batching, uncertain submission lock and compact results.
- Published PR #747: reviewed source `d22a053557fcf9faf8f0e26420494a0f4a3311f5`, merge `b3df2eca0e26768bb5b87aeff2a9220ee8157719`. Dedicated Editorial 1440/390 browser flow passed, including stale/expired quotes, duplicate-click guard, no ambiguous retries and compact results. Approved Image, backend, gallery, static validation and indexing passed.
- Broader public Studio failure was inspected and matches baseline main `34eb841`: unchanged Upscaler intro dimensions 334 vs 302 px at test line 261. No assertion or gate weakened. Video is an independent broader suite; no global-green claim.
- Exact merged-commit Cloudflare pvlab-studio deployment `069804f1-50b5-4082-8bbd-16269dd79014` succeeded, check `124657804423`.
- Custom-domain HTML loads cache key `20261031-direct-generate1`, contains one Generate action and no credit-review dialog. Both production assets return HTTP 200 and equal reviewed bytes: JS SHA-256 `9df6576477e2479c7efe8b5c3e62f0f54095831be117cfa31bd36baf36620670`; CSS `48d1cc37b36dfef837325332cdd9adaa89cf6a0fadba1af24e6357c80920e256`.
- Actual public production browser confirms one Generate node, old dialog absent, correct ivory-film source, results heading 46.342 px at 1363 px viewport and 12 px results top padding. Local phone/desktop visual previews inspected, film readyState 4 and playing, phone title 34 px. Real authenticated production generation was not run; no paid job or purchase performed.
- The scoped release verifier was run and correctly reported Cloudflare pending. Its fixed /studio HTML cannot verify Full Editorial; after the app check succeeded, equivalent direct /full-editorial HTML and exact asset-byte checks above completed publication verification.
- Next: complete and verified live. Keep the server quote as pricing authority, with distinct Generate clicks for further batches.

## 2026-10-31 / approved hero button typography only
- Owner approved the mixed-type CTA and explicitly requested only the button change: clean Create your, expressive italic editorial.
- Baseline main `158731c57369a2ebe4c4f4bcbdb6e2ae56db4a79`; isolated branch `fix/editorial-button-typography-20261031`. Recent open PRs do not overlap Full Editorial.
- Added a scoped label span and em inside the existing editorial-start button. Existing local DM Sans at weight 500 plus Georgia italic at weight 400; label sizes 17-21 px desktop / 18 px phone, italic 1.428571em. No new font downloads.
- Existing accessible name and wording retained. Original pill geometry, fill, arrow, hover, click handler, hero photograph, other typography, source strip, cards and generation code retained.
- Product files: `full-editorial.html` (button markup / stylesheet cache key) and `full-editorial-atelier.css` (three scoped typography rules). Cache key `20261031-button-editorial1`. Also this scoped checkpoint.
- Verified locally: 12/12 existing approved Image UI, Full Editorial and model-handoff source tests; whitespace check passed. Actual browser preview and before/after comparisons: 1440 px button 345.59x65 px in both versions; 390 px button 310x58 px in both; 320 px button 278x58 px with clear space before arrow and no horizontal overflow. Desktop visual inspected against approved mixed-type direction.
- No JavaScript, workflow, test, pricing, account or provider changes. No paid job or purchase performed.
- Published PR #746: reviewed source `8f10a2f6616d3b35f9d1aed2fc6475dd1438dad7`, merge `525d8c04260333ccabd8e38e27c324ea680b4a92`. Full Editorial desktop/phone flow, approved Image, core tests, gallery and static validation passed. Broader public Studio check retains the unchanged Upscaler intro-width failure (334 vs 302 px), inspected without expanding scope.
- Exact merged-commit Cloudflare pvlab-studio deployment `697910a3-cd73-42e3-9adc-e9d8e188d741` succeeded. Production CSS returned HTTP 200 and matches reviewed bytes, SHA-256 `914a498f3c6322af724a6bc604c03fba05bed20ac644e140dd4b0bfc38afd106`.
- Actual public production browser at https://pvlab.studio/full-editorial confirms cache key `20261031-button-editorial1`, DM weight 500 label plus italic editorial, unchanged 327.11x65 px desktop button at the observed viewport, and the intended visual treatment. No signed-in generation claim.
- Next: complete and verified live. Product change remains limited to the hero button typography.

## 2026-10-31 / remove detached model-source sentence
- Owner approved removing the sentence beginning Start from a PV LAB casting reference. Keep Choose a model directly above the source tabs.
- Baseline main: `f98916c043a4c9bb2e673c4874aaf23fb24ac4c4`; isolated branch `fix/editorial-remove-source-copy-20261031`.
- Removed that one paragraph on desktop and phone; simplified the Identity heading container and removed its obsolete desktop paragraph rules. Existing compact spacing, hero, tabs, cards and upload flow retained.
- Files: `full-editorial.html`, `full-editorial-atelier.css`, existing geometry assertions in `tests/lab-full-editorial-browser.mjs`, and this checkpoint. The browser suite no longer measures the removed paragraph; all flow, hero, visibility and credit checks remain.
- Cache key: `20261031-source-copy-clean1`. No generation/account JavaScript changes.
- Verification: 10/10 local source checks passed. Phone/desktop preview confirmed removal and no overflow at 375/1905 px. Dedicated Editorial desktop/phone CI, approved Image UI, core tests and gallery passed. The inspected broader Studio failure concerns unchanged Upscaler intro dimensions (334 vs 302 px).
- Published PR #735: source `dab30a1e4482fa744c8c65bda35e07ea7ade6f00`, merge `81194b4843dc2160607e5de9cefd7d7176f6bb0e`. Exact Cloudflare deployment `891bfcfb-7bc4-4963-8b1f-1f4e79f0adfd` succeeded, check `124539386413`.
- Production browser confirms CSS `20261031-source-copy-clean1`, heading directly above tabs, paragraph absent and no overflow at 1348 px. No authenticated or paid generation performed. Direct asset-byte checks remain unavailable; exact Cloudflare and production DOM/CSS fallback used.
- Next: complete. Keep the redundant sentence removed.

## 2026-10-31 / tighter Identity source strip
- Owner request: make the Choose a model heading, description and source tabs slightly more compact, using the supplied cropped strip and current desktop page.
- Baseline main: `d541ac1ba395745c4a71f72f210155d51a1a83ad`; isolated branch `fix/editorial-source-spacing-20261031`.
- Desktop Identity only: workspace top padding 22 to 14 px, heading maximum 36 to 32 px, heading-to-tabs gap 12 to 8 px, tab height 42 to 36 px, tabs-to-cards gap 16 to 12 px. Expected card-row rise about 26 px at 1920 px.
- Hero, progress rail, card images/sizing, text, phone layout and uploaded-model flow retained. No generation or account JavaScript changes.
- Files: `full-editorial-atelier.css`, cache key in `full-editorial.html`, this checkpoint.
- Local checks: 10/10 existing approved Image and Full Editorial tests plus whitespace checks pass. Actual desktop browser: source strip 105.47 px, tab height 36 px, hero still 280 px, cards start at 475.47 px and no horizontal overflow at 1348 px. Production/CI pending.
- Supported-browser wide desktop (1905 px content): source strip 106.19 px, cards start 476.19 px, heading 32 px and tabs 36 px. Phone content/scroll width both 375 px; heading remains 27 px and duplicate progress stays hidden.
- Published PR #733, reviewed source `e4aba598e25de53bbf79f179ed4df0738324c27b`, merge `750af71b38d18ee0f82a6aed810dd7bedeb0d32b`. Dedicated Editorial desktop/phone browser, approved Image UI, gallery, static validation and private Lab checks passed.
- Exact merged-commit Cloudflare pvlab-studio deployment `a44cd635-a47d-4314-b4ba-7815d2a69303` succeeded (check `124537123629`).
- Production browser at pvlab.studio/full-editorial confirms CSS version `20261031-source-spacing1`, 105.47 px source strip, 36 px tabs, 280 px hero, cards at 475.47 px and no overflow at 1348 px. Public visual verification only; no paid generation.
- Direct executor asset-byte verification was unavailable; use Cloudflare exact-commit and production DOM/CSS evidence. Reviewed CSS SHA-256 `d04af9a045ac360bbae449d7e89b0fcc929349f6e448bd9216beedbd129f6424`.
- Next: complete. Keep this change limited to desktop Identity source-strip spacing.

## 2026-10-31 / approved compact casting mockup
- Owner approved the visual mockup and requested implementation on the website.
- Baseline main `fb06a7bc7f3775edfd9bfb5dd937387c3637c5e4`; branch `fix/editorial-compact-casting-20261031`. Existing model-photo handoff and latest Video changes are preserved.
- Approved reference: generated mockup `PV LAB identity casting interface.png`, Library ID `libfile_062f94a74b508191ab160b5ec2b71faa`; the mockup is a layout reference, not a replacement for original photographs.
- Identity desktop hero is 280 px, title 64-84 px, original photo reframed at 58% / 26% so eyes are visible. Shared progress rail is 38 px; repeated step text inside photographic navigation is hidden. Removed Identity / Source eyebrow.
- Choose a model and its description use adjacent desktop grid columns. Compact heading/tab spacing and square original casting photographs with captions below match the approved mockup. Phone retains its existing portrait cards, stacked source copy and hidden duplicate navigation.
- Only `full-editorial-atelier.css`, stylesheet cache key in `full-editorial.html`, existing geometry checks in `tests/lab-full-editorial-browser.mjs`, and this checkpoint changed. No generation JavaScript, model handoff, pricing or billing changes.
- Local 10/10 approved Image / Full Editorial source tests and whitespace checks passed. Actual supported-browser preview at 1363x936: cards 500-767 px, no overflow. At 1920x914: cards 503-840 px and note ends at 870 px, so all five captions fit. Phone 390x844 iframe: no horizontal overflow, navigation hidden, source copy stacked.
- Existing complete mocked desktop/phone generation workflow passed at 1440 and 390 px, including a 280 px hero, nearby description, full card-row visibility, Back, reference selection and confirmed mocked generation. Approved Image UI, gallery, backend and static validation checks also passed. A broader public Studio check fails on unchanged Upscaler intro width (334 vs 302 px); inspected without expanding scope or weakening tests. No paid generation or purchase performed.
- Published PR #732: reviewed source `3d7168c1caf6aa271876a0496f467f5c902c5da4`, merge `e53b43e785b85dec2699dccf000641c13348ed21`. Cloudflare pvlab-studio deployment `580e4b0f-eb1a-485f-812a-23bbb24d3612` succeeded for the exact merged commit.
- Exact production CSS returned HTTP 200 and matches reviewed source, SHA-256 `1fc050a19251b2d04b5c32f919c052e762c8623d560092b74d3204ff75e868f7`; cache key `20261031-compact-casting1`. Production HTML loads that version.
- Actual signed-out production browser at https://pvlab.studio/full-editorial: hero 90-370 px (280 px high), complete casting row 500-767 px and its note ends 797 px at 1363x936, no horizontal overflow. Original photography and full caption row confirmed visually. Real signed-in generation was not performed.
- Next: approved compact layout is complete and verified live; no remaining work for this request.

## 2026-10-31 / navigation inside the working hero
- Owner request: raise the working hero, place the four-stage rail inside the photograph, compact Back / Step / Start over, and move the Identity source description beside Choose a model.
- Baseline main: `1098236b0a44dd7457b59e4e278e75e27c76be1c`; isolated branch `fix/editorial-hero-navigation-20261031`. No open PR overlaps Full Editorial in the checked recent PR list.
- Desktop hero begins 12 px below the sticky header. Shared navigation is moved by go() into each visible photographic stage; review/results retain normal in-flow navigation. Back / Step / Start over overlay the upper edge, four-stage progress overlays the lower edge.
- Identity source description is a sibling of the title group, aligned at the right on desktop; phone keeps a readable stacked layout and the previously approved hidden duplicate navigation.
- Added scroll margin so stage entry does not hide the hero controls behind the sticky site header. Existing photograph, references, source tabs, quotes, generation and payment behavior retained.
- Files: `full-editorial.html`, `full-editorial-atelier.css`, `full-editorial.js`, `tests/lab-full-editorial-browser.mjs`, and this checkpoint. CSS and JS cache key: `20261031-inside-hero1`.
- Local checks: JS syntax, 10/10 approved Image UI + Full Editorial source tests, and whitespace checks passed. Existing browser suite now asserts rail/control containment, compact top gap, side-by-side description and casting visibility; its complete mocked billing flow subsequently passed in CI at both 1440 and 390 px.
- Actual preview inspected through the supported browser at 1363 px desktop and 390/1920 px iframe viewports. At 1920x914, hero top is 90 px (78 px header + 12 px gap), cards top 662 px; description is beside heading. Phone has 68 px header + 12 px gap, hidden repeated navigation, and scrollWidth equals clientWidth (375 px excluding scrollbar).
- Preview account loading reports the existing production Clerk key origin restriction on terminal.local. Local checks cover public layout only; no real sign-in, purchase or paid generation performed.
- Published: PR #730, reviewed source `dedb9dc08d65246278ad82f61e615896226e6d48`, merge `94261765d3ea81ae0b9b48c4f1c9856253e0f0e5`. Dedicated Full Editorial, approved Image, static validation, gallery and backend test checks passed. Broader Video checks failed on unchanged video-model-control visual comparison and Seedance panel overflow (726 vs 690 px); inspected without weakening gates or expanding scope.
- Production: superseding main `37829812bc1d52d50303cbdf646c2b4268bcad6c` contains the merge and identical Full Editorial source. Cloudflare pvlab-studio deployment `6be13010-722a-49b0-a0c7-62093aad516b` succeeded; original merge check still reported building when the newer verified release was observed.
- Exact custom-domain bytes verified: CSS SHA-256 `9a888fe2329eb1dc03cb7e812f456320ac077c3aeb8bb9eb7a388426828f5f86`; JS `a6051657ae86f617a72bf146c1ff110a16d6de02ab0965c7607808a2a9a8428b`. Both return HTTP 200 and match reviewed source with cache key `20261031-inside-hero1`.
- Production public browser at https://pvlab.studio/full-editorial confirms hero top 90 px, header bottom 78 px, navigation inside the hero, rail flush with hero bottom, description beside Choose a model, cards starting at 668 px at 1363x936, and no horizontal overflow. No signed-in production or paid generation claim.
- Next: this layout request is complete. Unrelated Video failures belong to separate work.

## 2026-10-31 / mobile hero without repeated navigation
- Owner request: remove clutter above the phone Identity photograph; use the existing small label inside the hero.
- Baseline main: `9342379bc07fbefbf892c31c42830553b5b83e9e`; no concurrent head change observed before commit.
- At widths up to 800 px, hide the top Back / Step / Start over row and the four-stage rail. Existing hero label, title and description remain; footer Back / Continue stays available. Desktop navigation remains visible.
- Files: `full-editorial-atelier.css`, cache key in `full-editorial.html`, updated mobile expectations in `tests/lab-full-editorial-browser.mjs`, and this checkpoint. No generation JavaScript changed.
- Verified: 10/10 existing Image UI contract and Full Editorial source tests pass. Browser inspection of actual page markup/styles at phone and desktop iframe widths confirms hidden mobile rows, hero 12 px below header, preserved desktop navigation and no phone horizontal overflow.
- Local visual fixture is presentation-only, with published images. Dedicated complete authenticated/mock billing browser suite was updated but not executed locally; CI remains required. No paid generation was run.
- Published source: `4878477628ca482e489d05da3bc208bc5d8af938`. Cloudflare `pvlab-studio` check succeeded, deployment `76498b1b-f270-4463-a787-2a9523c8b079`.
- Production browser verified at pvlab.studio: `full-editorial-atelier.css?v=20261031-mobile-hero-clean1` loaded, mobile top controls/rail compute to `display:none`, inside-hero label and footer Back remain; Back returns to arrival and Create reopens Identity. Phone scrollWidth equals clientWidth (375 px with iframe scrollbar); desktop top navigation remains visible. This was signed-out public UI, not an authenticated generation test. Direct asset hash verification was unavailable in the restricted executor; used the documented GitHub-check plus production DOM/CSS fallback.
- Broader CI failures were inspected: public Studio visual comparison reports a Video model-control height of 125 vs 124 px, and reference-preview stability expects an old lab.js script-tag shape in studio.html. Neither failure touches the files changed for this task; do not weaken these tests or change those interfaces in this mobile layout task.
- Next: no further layout work required for this request. Separate work may address those unrelated CI failures; dedicated Full Editorial billing browser suite remains unexecuted locally.

## 2026-10-30 / image-led Full Editorial Studio flow (PR #704)
- Approved visual direction: fashion photographic atelier, not a technical form, futuristic UI or decorative sci-fi scene. Full-screen responsive photo stages, clear Who/Identity > Wear/Styling > World/Location & Mood > Series/Generate.
- Reuses published original user-supplied casting assets: bronze-cast03 hero, plum-cast03 Identity, chrome-cast03 Styling, ivory-cast03 review, plus approved angular desert artwork in the World stage. No synthetic mockups are used as selectable assets.
- Public casting photos are labeled as sample references, never passed off as a user's saved private characters. Selecting an example constructs a real browser File, enters the existing bounded reference array, and is uploaded via the existing secure upload route only when the user requests the actual quote. The resulting job uses the identity/outfit/room role mapping.
- My characters, saved outfits and saved locations keep the existing authenticated PVSCENE1 Elements / private asset retrieval. Uploading user photos and describing looks are separate first-class inputs.
- Location, mood and material are independently remembered, with one choice per category. Time of day, atmosphere and color palette are real prompt directions. No invented AI preview, fixed credit estimate or fake result gallery.
- Review shows actual chosen reference thumbnails/text, output model, resolution, count, ratio, and explicit live server quote. Paid generation stays four quotes per user-approved batch, using original confirmed-job and refund handling. Only completed jobs enter the results gallery.
- Mobile navigation is accessible, editorial progress stays legible, top/footer Back share the same state-preserving action. Stage typography combines a restrained grotesk and a single expressive hero italic, avoiding generic luxury or cyberpunk decoration.
- Existing main studio, other pages, payment routes, models and history unchanged.
- Tests: static, visual/asset, Image UI, public search and dedicated 1440/390 browser flow with Back, reference selection, world persistence, real server quote, explicit confirmation, result cards and phone overflow. Workflow captures 12 reviewable desktop/phone screenshots (artifact kept one day).
- Production confirmation must be checked after merge and deploy. Reference portraits and photo crops are illustration, not model-likeness guarantees.

## 2026-10-29 / editorial hero and Studios card cohesion
- Owner accepts the angular bronze sculpture hero and editorial typography. Requested stronger hero CTA, same photograph in Full Editorial Studios card, concise card description and subtle four-stage progress feedback.
- Card now displays same owner-supplied angular desert image via previously approved CDN URL, with title, 'Build a complete fashion story.' and understated round arrow. Beauty, Fashion, Outfit and Retouch images remain unchanged.
- Studios JS/CSS cache versions refreshed on index, studio, beauty, moods and Full Editorial. Routing remains unchanged; menu active state accounts for Full Editorial.
- Hero CTA enlarged to 278x62px desktop, 248x55px mobile with more readable font. Button label and click action ID remain unchanged.
- The actual four-stage creation workflow now includes read-only progress feedback, reflecting current and completed steps from go() while preserving generation and credit logic.
- Files changed: lab/studios-menu.js, lab/studios-menu.css, lab/full-editorial.html, lab/full-editorial.css, lab/full-editorial.js, four shared entry pages, two tests and this note.
- Branch feat/pvlab-editorial-hero-menu-coherence-20261029. PR, CI and Cloudflare deployment status not yet verified.

## 2026-10-29 / angular desert hero and editorial typography
- User explicitly selected image 3, angular bronze sculptural installation with black-clad model in the desert, replacing ivory fabric.
- Owner-supplied original: hf_20261028_233627_10a3c169-0264-4d3d-9be6-65aed55f126a.png. Confirmed media CDN upload ID 6b5a3dd5-7d0e-46df-bd99-a1dbeb9c010a (external dependency). Hero, image preload and OG now use that image.
- Accessible heading Full Editorial Studio receives contrasting italic Studio., a restrained descriptive line, a four-part numbered workflow rail and clear Create your editorial action. Gradient and mobile crop adjusted independently.
- Account, credit quote, generation workflow and studio controls untouched. Branch feat/full-editorial-angular-hero-typography-20261029. Production deployment requires separate verification.

## Approved ivory-fabric Full Editorial hero replacement, 2026-10-29
- User rejected wet-haired chrome model, selected visual #2: dramatic ivory sculptural fabric in an industrial hall. Use supplied full-resolution original `hf_20261028_230415_de672549-cd46-42a2-b2d2-a92b25975add.png` rather than cropping six-panel mockup.
- Uploaded original to Higgsfield media CDN, media id `170a21ab-5d66-44bd-ada6-533d07a00014` (external source); hero, preload and Open Graph image point to CDN PNG. Third-party image dependency remains, not repository-hosted asset.
- Full-bleed responsive CSS gradient for legibility. Existing independent copy, buttons, account, and generation logic untouched.
- Feature branch: `fix/pvlab-full-editorial-ivory-hero-20261029`. Production deployment not yet verified.

## Clean photographic hero replacement, 2026-10-28
- Owner supplied a screenshot showing pixelated Full Editorial hero and ghost wording behind the live title.
- Root cause: `full-editorial.html` referenced a flattened 1536x1024 UI mockup as if it were a standalone fashion photograph; CSS enlarged its small embedded photo, exposing baked-in labels and softness.
- Replaced hero `src` with the separate clean image `lab/visuals/full-editorial-hero-clean-20261028.jpg` (Git blob `be516a8082664ab99816ce422d2561a08a03d0b1`). It is a photographic reconstruction/crop from the new clean image generation; no text or UI is embedded. 1190x809 JPEG before full-size CSS display.
- Positioned clean photo at the right with responsive crop and independent gradients on left, retaining approved Full Editorial copy, buttons, flow, account, billing, and all generation behavior.
- Updated `tests/lab-full-editorial.test.mjs` to require the standalone JPEG and reject the old flattened screenshot.
- Branch: `fix/full-editorial-clean-photographic-hero-20261028`. CI, Cloudflare deployment and real browser appearance are separately checked before claiming live.

# Full Editorial Studio implementation checkpoint
Updated: 2026-10-28 (Berlin)
Branch: feat/pvlab-full-editorial-studio-20261028

## Owner-approved design and scope
- Build dedicated Full Editorial Studio page following the provided six-panel dark editorial reference. Preserve the large hero with the same wet-haired fashion model, chrome garments, dark industrial tone and minimalist typography, and follow model -> styling -> mood/location -> generation -> progress -> results.
- Original approved composite asset is the exact user-attached `5c7c5043-0dbb-4297-b339-e95ff7201c7f.png`, publicly hosted unchanged under confirmed upload `d6c51742-8079-4412-a063-25ed134cec95.png`. Hero uses CSS cropping of the original screenshot. This is not an original clean fashion image layer: the exact photograph does not exist separately in the conversation.
- No new generated images, third-party stock imagery, or misleading mock result images. Existing first-party imagery is used for non-billable mood selection thumbnails. Real user-uploaded previews and actual completed job assets replace them in the workflow.
- Keep original Beauty/Outfit/Fashion/Retouch function and existing selected artwork. Full Editorial card now leads to `/full-editorial.html`; legacy `studio.html?tool=fashion&workflow=editorial` redirects there.

## Files
- New `lab/full-editorial.html`, `lab/full-editorial.css`, `lab/full-editorial.js`.
- Shared navigation: `lab/studios-menu.js` and cache-key refresh in `lab/index.html`, `lab/studio.html`, `lab/beauty.html`, `lab/moods.html`.
- Tests: `tests/lab-full-editorial.test.mjs`, `tests/lab-full-editorial-browser.mjs`, existing landing tile expectation.
- CI: `.github/workflows/pvlab-full-editorial.yml`.

## Actual workflow
- Upload one to four identity photos, up to three garment references and two optional environment references; cap 10 total images and each input to 20 MB JPG/PNG/WebP.
- Saved Elements from the authenticated account are available directly in the three steps: `GET /api/packs`, filtered by existing `PVSCENE1|characters/outfits/locations|` names, using at most two selected views per pack and source IDs already owned by the account. Read-only thumbnails come from `/api/assets/:id/thumbnail`. Nothing in Elements is overwritten or copied.
- Artistic direction derived from selected tile plus custom text, with labeled reference roles (`identity`, `outfit`, `room`). Strength sliders are **creative prompt emphasis**, never claimed to be native numeric provider controls or guaranteed consistency.
- Uses existing Clerk and session request helpers. Real Worker `/api/uploads` for private images, `/api/quotes` with at most four bound prices, `/api/jobs` with explicit `confirm:true` and server quote IDs; each result is a real completed job read from `/api/assets/:id`.
- 4/8/12-image selection is implemented as separate groups of up to four; new batches require a new server quote and distinct user confirmation, not an assumed price or hidden purchase.
- No automatic retry on ambiguous paid submission. Completed results are downloadable as a ZIP of original image blobs.
- User may open existing Retouch and Video Studios without claiming the uploaded result is automatically transferred.

## Verification and release
- New mock-browser test exercises 1440/390 widths from actual upload through quoted credit review, explicit confirmation and four completed image assets; it must not contact real billable endpoints.
- Run targeted CI plus existing approved Image UI checks, review PR diff, then merge only after relevant checks. Confirm Cloudflare `pvlab-studio` deployment check for exact merged SHA separately. Source commit alone is not live verification.

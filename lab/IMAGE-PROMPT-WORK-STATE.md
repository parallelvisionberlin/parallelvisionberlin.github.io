## 2026-11-25 | Public iPhone Image attachment scroll lock

- Owner provided four screenshots of Inspiration in an embedded iPhone browser showing a large blank lower area after scrolling with a loaded prompt/reference.
- Root cause: `mobile-image-compact-welcome.css` excludes visible `#pv-guest-attachments` from the guest Image viewport lock, and excludes focus on all composer controls rather than just the text input. The fixed dock remains in place while body scrolls behind it.
- Scoped fix: lock guest Image body/viewport with attached photos, even when an upload button has focus; only prompt text focus, expanded settings, closed-account recovery and deliberately short viewports unlock. No changes to text, photos, navigation, models, quotes, credits, sign-in, or signed-in Image/History.
- Add mobile browser regression loading/removing a local photo with an upload button focused, testing document scroll and fixed Generate for 320x740, 390x844, 430x932, 390x600. Existing Options, keyboard and logged-in UI tests unchanged.
- Branch: `fix/guest-image-attached-photo-scroll-20261125`. PR CI, Cloudflare production and physical iPhone behavior remain unverified at this checkpoint.

## 2026-11-25 | Quiet Image Studio backdrop (approved option 2)

- Owner approved the second refined mobile mockup: near-black center with very restrained petroleum-blue edge illumination, no photography or texture. Explicitly background-only; no redesign.
- Source baseline db821123e50c183055f3cdba024830d70b1244b1; branch fix/image-quiet-background-20261125.
- Scoped CSS-only paint override in image-chrome-hero-20261031.css, with cache refresh in studio.html. Same treatment on public, signed-in welcome and reopened Inspiration, including phone. Native, Discreet Mode, populated History, other tools, layout and generation untouched.
- Existing browser assertions now target the newly approved gradient rather than the superseded photograph; retain role pixel parity, layout, mobile overflow and Discreet checks. No paid generation. Required CI and production verification pending.

## 2026-11-23 | PV Still compact resolution suffix correction

- Owner screenshot: default Soul 2 resolution pill looks like `108Q` because the terminal lowercase `p` of `1080p` is cramped against the narrow chip's dropdown decoration.
- Display-only correction: in web Image deck, show `1080` / `720` for Soul 2. Retain underlying option values `1080p` / `720p` and expose the complete unit in the select title. Native interface keeps full `p` suffix.
- No changes to deck widths, output dimensions, provider parameters, pricing, job submission or character image selection. Scoped regression verifies web/native display and unchanged values. Browser render and Cloudflare publication require separate verification.

## 2026-11-23 | PV Still single real ratio selector (no-photo case)

- Owner screenshots show two visible ratio boxes in PV Still with no photo: dimmed `source` from Higgsfield Soul 2 and active `16:9` from the shared deck, which was mistakenly mirroring the generic Seedream `ratio` control.
- Fix: the shared ratio popover mirrors `hf-bar-ratio` only for actual Soul 2, including its available manual formats; changing it dispatches the Soul 2 `change` handler, which owns quote invalidation and explicit selection. All other Image models still use `ratio`.
- Hide only the redundant legacy Higgsfield ratio selector in the web Image deck; native retains that selector. The shared pill stays visible in PV Still even though the generic ratio settings field is hidden.
- No Base image: the backend resolves `source` to 16:9, so display and select 16:9, and disable the meaningless Auto/Source option. Adding a Base restores Auto/Source unless the user explicitly selected a manual ratio. With Base, Auto is labeled as such and its icon/tooltip reflects the detected source proportion.
- No model, provider, costs, credits, job queue, generated image settings, reference handoff or locked deck geometry changed. Focused unit/static tests; browser CI and Cloudflare deployment require separate verification.

## 2026-11-23 | Seedream → PV Still retains Base/first photo without losing references

- Owner issue: on selecting PV Still after loading a photo in Seedream, the Image deck loses its photo; PV Still requires a separate single-file source slot while Seedream stores input photos as ordered references.
- In the Image model transition, PV Still borrows the designated Base photo (or the first uploaded reference when none is marked Base) as its exact source File and uploaded asset ID. If Seedream already had a separate source, it is parked and restored when leaving PV Still.
- The PV Still deck displays only its selected Base/source tile, not the other reference tiles. The full Seedream list, ordering, notes and roles remain unchanged and return when switching back. The source borrow has its own disposable preview URL and cannot revoke the original reference's URLs.
- Reset while PV Still releases parked source URLs, and switching Studio tools restores the original Image draft first. Explicit PV Still uploads still use the existing source picker.
- No generation provider/quote/credits/pricing changes. No paid image generation. New tests verify Base precedence, first-photo fallback, role/array preservation, restoration, reset cleanup and deck scope. Requires CI and production verification separately.

## 2026-11-23 | Aspect-ratio menu visual alignment repair
- Owner screenshots: requested Higgsfield compact inline ratio control and subtle labeled popover; live PV LAB implementation stacked its rectangle icon above `16:9`, retained a focus border, right-aligned a taller menu and omitted its heading.
- Root cause: the ratio trigger CSS selector repeated `.composer-ratio-shell.pv-ratio-ready` twice, so the intended button flex layout never matched.
- Repair only Image ratio presentation: explicit horizontal 85px trigger (58px phone), quieter charcoal popover aligned with the trigger's left edge, `Aspect ratio` heading, portrait/square/landscape display order, selected checkmark and subtle bright-hover. Only model-available ratios appear. Pointer selection no longer forces a focus outline, keyboard navigation remains.
- No model options added/removed; original native select remains authoritative for pricing and generation. No other deck geometry or features touched. Browser checks, merge and Cloudflare production verification must be recorded separately.

## 2026-11-22 | Visual Image aspect-ratio picker (PR candidate)

- Owner supplied Higgsfield control and PV LAB Image deck screenshots, requesting a compact, dark aspect-ratio popover with shape pictograms and brighter hover feedback. Covers PV Still, Seedream and other Image models via the existing shared ratio select. No new model ratio values.
- `image-ratio-picker.js` reads the existing model-filtered Image select, mirrors selected value, and dispatches the same input/change events so existing pricing, output-size logic, billing and history remain authoritative. It closes on outside click/Escape and supports keyboard selection. Native shell retains the original select.
- `image-ratio-picker.css` provides a charcoal upward-opening menu, ratio-shaped outline icons, neutral active check, brighter hover and compact 85px toolbar width (58px mobile). No Image deck outer geometry, Generate, Mood, provider, credit or prompt changes.
- `studio.html` adds the visual control beside the original select and versioned CSS; `lab.js` connects refresh to its existing composer sync and clears the menu on tool switches. `tests/lab-image-ratio-picker.test.mjs` checks icons, wiring and no-loss select semantics.
- No paid provider calls. Branch `feature/image-aspect-ratio-menu-20261122`; CI, merge, Cloudflare and authenticated visual behavior require separate verification.

## 2026-11-22 | Blank Base + Identity → full-person transfer (candidate)

- Owner request: in the Image deck, a Base photo followed by Identity photos and **no typed prompt** should replace the pictured main person's visible identity, skin tone, hairstyle and supported physique, while retaining the Base pose, camera, setting and outfit coverage; photographic quality of the existing environment can improve without redesigning the place.
- Existing Base-only photo-refinement prompt remains untouched. Existing typed directions, active Moods, other roles, UI geometry, provider selection, credit pricing and submission flow remain unchanged.
- Scoped change: `lab/reference-guidance.js` adds the new automatic transfer direction and conditional role mapping, including the concise multi-view Character path; `lab/lab.js` uses it only for empty Base + Identity, with cache versions in `lab/studio.html`. Two tests cover fallback behavior and overrides.
- Explicit role limits: face-only sources cannot establish entire body proportions; no extra people, anatomy or unobserved detail should be invented. No paid renders were run. Provider fidelity is unverified until a real output is reviewed.
- Status: branch `feature/image-empty-base-identity-transfer-20261122`; review, CI, merge and actual Cloudflare production verification pending. This does not claim the site is live.

## 2026-11-15 | Desktop Inspiration correction, published

- Supersedes the November 6 desktop lift/whole-card-clearance rule: owner requires heading/cards to stay still while typing. Phone adjustment remains byte-identical.
- Existing single desktop row grows upward by up to 80px into spare heading space, keeps its bottom edge and a 24px headline gap. No extra rows/photos; public and owner share the 1064px frame and approved Chrome background. Preserve the hidden credit-row layout slot for reopened owner Inspiration.
- PR #1026 reviewed 4c4efa8d; merge 9d8d4f3036926e9b8e62a476082a663e5cf814ea. Cloudflare Pages check 132911714576 succeeded. All four changed assets returned LIVE_VERIFIED with exact production bytes.
- Exact candidate paste/taller-card suite passes 48 desktop state cases plus phone paste. Shared Soul geometry and paste steps pass. Broader mobile compact-height, carousel two-arrow, Video 54/64px and Ubuntu 26 installation failures remain; no assertions disabled.
- Actual signed-in production 1363x936: cards 425px, top 263.703125, bottom 688.703125; heading 199.6875; same coordinates with empty and 3465-character prompt. Original empty text restored; no paid generation. Public roles tested with fixtures; no separate signed-out live session or physical phone claim.
- Complete. Canonical status and verification detail: owner-work-records.json record image-prompt-deck-clearance.

## 2026-11-07 | Owner Seedream defaults to 1K

- Request: keep Seedream Pro at 1K by default in the owner Image deck.
- Baseline main: d3f66d75791d022a6c482dbd2f069196f202dd32. Branch: fix/owner-seedream-default-1k-20261107.
- The base deck already initializes Seedream Pro at 1K. Stop owner Mood selection, Mood URL entry and native Mood commands from promoting that setting to 2K. Fresh Inspiration and guest-draft handoffs use 1K only for owner Seedream Pro.
- Explicit 2K selection survives subsequent Mood changes. Preserve customer defaults, other models, saved-draft/History resolutions and the exact 2K settings of a previously priced Mood Generate handoff.
- Files: lab/lab.js, lab/studio.html cache version, existing native Mood regression and shared Owner work record. No layout, prompt, provider, pricing or generation changes.
- Final reviewed head: 0570f6b54530ba5177376900edcfecdeeb01eada. PR #914 merged as 39ac9a582c31302f59562af3675d65b5d8878e36. Syntax and 11 relevant Node checks pass. Hosted approved Image contract, prompt-paste, owner/customer controller checks and Explore/native/app discovery pass. The isolated Explore fixture now explicitly declares ownerAccount; no assertions weakened. Existing compact-height, Base-width and Clerk source-regex failures remain documented separately.
- Native regression passes at 390/320/768: owner defaults to 1K, then explicitly selects 2K for the existing prompt-budget case and retains it across another Mood. Final flow evidence: https://github.com/parallelvisionberlin/parallelvisionberlin.github.io/actions/runs/42374664148/job/128409692703.
- Production: Cloudflare check128410356201 succeeded; read-only verifier returned LIVE_VERIFIED for lab.js v=20261107-owner-seedream-1k1, SHA256 94f9205e3b8603989cb9982b7038cdc07eb157af9090cb3d9cc9d964c097c959. Merged application/fixture files match reviewed source. No paid generation or real signed-in owner observation. Next: no implementation work pending; refresh Studio.

## 2026-11-07 | Selected Mood button lettering clearance

- Owner screenshot shows selected Night Flash lettering crowded in the fixed desktop Mood button.
- Source cause: the slot is 104px wide with 13px bold text, yet selected state reserves 30px for the absolute-positioned clear X. The label is not duplicated in the Mood selector source.
- Scope: selected desktop web text only, 11px with bounded icon+label and a compact clear X. Retain exact 104px width, position, palette, handlers and all other controls. Long Mood names may ellipsize. Mobile/native unchanged.
- Files: lab/image-deck-surface.css, stylesheet version in studio.html, existing Night Flash browser regression, scoped checkpoint and Owner index.
- Baseline a73fc4242a76802458facee8379d713654af9c15, branch fix/image-selected-mood-label-clear-spacing-20261107. CI/merge/Cloudflare to be checked separately.

## 2026-11-07 | Empty Base prompt retains steady deck geometry

- Owner screenshots taken at 1704×451 and 1673×489 explain their apparent overall position shift: the browser screenshot viewport changed. The deck measures approximately 1120×195 in both captures.
- Scoped preventative fix for the actual editing state: when a Base/reference image remains attached and the direction is cleared, force the same 44px compact prompt row as a short instruction. This prevents stale textarea height from producing an unexpected increase. Long directions still grow and scroll using existing logic.
- Changed only `lab/image-deck-surface.css`, its stylesheet cache version in `lab/studio.html`, and one Base-short-to-empty geometry regression in `tests/lab-image-prompt-paste-ui.mjs`. No model, Mood, reference, native, phone, pricing, generation or button changes.
- Branch `fix/image-base-clear-prompt-stability-20261107`, baseline main `cf0b7aead75a86654df73f1eba6d7220e148958c`. PR checks and production verification tracked separately; screenshot viewport resizing itself remains browser behavior.

## 2026-11-07 | Hide transient Image progress below Generate

- Owner screenshot: small “Checking price” / “Submitting…” text underneath the Image Generate button is unwanted.
- Scoped change: `lab/studio-finish-v2.css` hides only the plain `#image-composer-status` status label, for desktop, phone and native. The existing `.is-import-error` toast stays visible, including actionable import and generation failures.
- Existing billing quote, credit deductions, backend submission, button `aria-busy`, History progress, the review queue and layout are unchanged. Asset version in `lab/studio.html` is refreshed.
- Branch: `fix/image-deck-quiet-progress-20261107`. Source staged for PR review; Cloudflare deployment, production visibility and real signed-in generation are not verified in this note.
- Added approved Image UI contract assertions for quiet progress, error toast retention and Generate busy state. Await CI.

## 2026-11-06 | Compact prompt and measured desktop card clearance

- Owner references: image(20261106-200556).png and image(20261106-200657).png. Task baseline `24d2b96d4c1b171edfd431f840aa73bcc1f366eb`; PR #876, branch `fix/image-prompt-deck-clearance-20261106`.
- Confirmed source and public-browser cause: fixed welcome-card allowance did not follow the fixed deck as long text expanded upward. Public 1363×936 reproduction placed the deck top at 686px and card bottom at 688.7px.
- Standard/Soul/guest desktop prompt type is 13px, previously 14px; writing cap is 136px, previously 176px. Original compact sizes, mobile 16px text/caps, imagery, card widths, controls and Generate are retained.
- Measure actual deck top after fitting. Welcome photos/names clear it by 16px. Use spare heading space first and reduce photo height only when necessary in a short viewport. Lift guest title/carousel children so the fixed composer never gains a translated containing block. Observe both decks; clear offsets outside desktop/welcome. History bottom reserve follows actual deck height.
- Application layout fixed at `c631c917e12c7b425ed4714405778b2bec958304`; reviewed integrated source `4b24116921698ef352ce3259bda77e37ef544c7a` preserves the independently published Night Flash and owner Won Kar Night changes. Latest main documentation was retained during final resolution. No provider, credits, pricing, quote, generation or authentication logic changed by this task.
- Final reviewed source: approved Image contract passed in CI (job 128144313896); prompt-paste CI passed (job 128144313951), covering four desktop/phone paste cases and 36 public/simulated signed-in/History geometry cases, including refs/clear/resize and preserved text/internal scroll/Generate/navigation.
- Independent cloud-browser actual HTML/CSS/sizing/controller fixtures: 36 standard cases and 12 Soul cases passed at 1920×900, 1440×900 and 1280×720. Long prompts retain 16–17px whole-card clearance. Native/phone production and real signed-in account behavior are not claimed by fixtures.
- First-image mobile Mood and backdrop checks passed; full role comparison stops on the same Base-control width assertion (signed-in 120px / guest 96px) at candidate and baseline `24d2b96` job 128084148090 and Night Flash merge `454c5ab` job 128130525395. No assertion weakened.
- Compact regression initially timed out downloading apt fonts before tests. Reused the hosted Chrome setup already working in Night Flash CI. Final job 128144313547 runs, then stops on an existing >=17px Generate-label assertion; unchanged production CSS explicitly uses 15px. Keep the approved button and this failing assertion. New prompt-height thresholds were changed only for the explicitly requested 136px cap.
- Required Studio-layout attempt stops on unchanged Clerk setup assertion. Broad private suite has the same five existing checkout-cookie/Moods/Soft Pastel/photobooth failures documented by current main. These are separate from the passing prompt regression.
- Syntax, whitespace and structured work-index validation pass. No paid generation, training, payment or account mutation used. Cloudflare branch preview succeeded and its real public Mood prompt showed 13px type and visible Generate.
- Published: PR #876 merged as `d442a70730dedec9ff76bf13258d2400e4f5e995`. Cloudflare Pages app check 128147866508 succeeded. Scoped read-only verifier returned `LIVE_VERIFIED` for image-editorial-deck.js, image-editorial-deck.css, image-deck-surface.css and lab.js; exact SHA-256 values are retained in the shared owner work record.
- Actual public production at 1363×936 after reload and Chrome Couture selection: prompt 13px / 133px high; deck 211px high; whole-card gap 16.296875px; Generate bottom 891px. Sign in and original controls visible. No Generate action was taken. Signed-in Inspiration/History remain fixture validation, separate from this real public observation.
- No further prompt-layout work is pending. Keep the measured clearance and compact sizing in subsequent Studio work. Existing unrelated regression failures are recorded above; do not change the approved controls or weaken assertions to hide them.

## 2026-11-04 | Urgent correction: preserve locked iPhone Image viewport

- Owner clarified the approved signed-in iPhone composition has a locked page, fixed editor/Generate, full portrait cards and no downward page reflow. Embedded-browser screenshots prove PR #830 wrongly made the composer position:relative; browser chrome covered Generate as it moved with scroll.
- Revert runtime composer positioning and guest selection handler to prior commit 0e4ec2a7; keep fixed dock. For selected guest Moods on taller phones only, allow larger portrait cards with responsive cap clamp(185px, calc(100dvh - 540px), 225px). Idle entry retains compact cards.
- Mobile browser regression requires Generate and composer anchored after scroll gesture, scrollY=0, photo/desk clearance and controls in viewport for 320/390/430px. Do not confuse scroll reachability with fixed behavior.
- Embedded browser chrome is external; synthetic Chromium pass is not physical iPhone verification. Verify merge, Cloudflare and live surface separately.

## 2026-11-04 | Public iPhone Inspiration portrait-height parity (09:37 approved reference)

- Owner compares `IMG_8629.jpeg` (11:11 signed-out public Image, visibly shorter guest cards) against `IMG_8630.jpeg` (09:37 signed-in Image, the preferred reference). Both show a selected long Mood; the screenshot-specific issue is not merely heading spacing.
- Verified source cause: resting signed-out preview enforces `height:clamp(134px,calc(100dvh - 455px),195px)!important` on guest cards even while the prompt is expanded. The signed-in cards use `height:clamp(214px,calc(56vw + 30px),282px)!important`. Earlier margin-only correction addressed spacing but preserved this size mismatch.
- Scope: during an **expanded public Image prompt only**, match signed-in portrait card heights, use a restrained 8px carousel margin, release viewport scroll lock, and place the public composer after the cards in normal flow with a 6px gap. The editor remains fully editable and can be reached with a normal downward scroll. Do not force focus or scroll on Mood selection. The resting compact guest deck, signed-in layout, desktop, native, models and prices are unchanged.
- Files: `mobile-image-compact-welcome.css`, `studio-guest-image.js`, version markers in `studio.html`, and strict phone browser geometry/scroll assertions in `lab-mobile-mood-entry.mjs`.
- No paid requests. CI, merge, Cloudflare deploy and live iPhone observation require separate verification. Replaces the erroneous assumption in the prior 2026-11-04 note that public and signed-in card dimensions were already identical.

## 2026-11-04 | Restore iPhone Inspiration layout (owner's image 2)

- User's two 09:35 iPhone screenshots show approximately identical card dimensions but markedly different title-to-card spacing. The signed-out screenshot is the relevant public Image guest view.
- Root cause confirmed in CSS: the 2026-11-03 clearance block overrode the original 23px guest carousel margin with -22px, and the original 13px signed-in margin with -30px, pulling photos 43-45 CSS pixels toward the heading. This visual movement was mistaken for smaller cards.
- Remove only the negative offsets and their margin transitions in `mobile-image-compact-welcome.css`. The original guest/signed-in margins, card dimensions and images resume. The actual fixed composer, prompt expansion, existing scroll unlock and responsive reserve, More toggle and hidden Retouch remain unchanged.
- Regression: mobile Mood test checks positive original margin, heading-to-card clearance, same dimensions and identical spacing with a long expanded prompt. Versions refreshed in `studio.html`. Tests use synthetic accounts and incur no generation charges.
- Merge, Cloudflare Pages result, custom-domain bytes and real iPhone behavior must be verified independently; do not infer a successful publication from a PR alone.

## 2026-11-03 | Mobile Image Inspiration / expanded prompt clearance

- Approved user direction: preserve original Dream Blur/Vinyl Heat imagery, card height and width, Image deck and Generate controls. Recover the blank space between the title and cards. Expanded prompt must not resize the cards; move them further upward on taller phones so the editor has room.
- Scoped `lab/mobile-image-compact-welcome.css`: mobile web only, >=690px viewport height. Signed-in and guest first-image carousels use negative top margins at rest and a further -35px in `.pv-deck-expanded`; card sizing, background, and other tools unchanged. Transition respects reduced motion.
- `lab/studio.html`: version the single edited stylesheet. `tests/lab-mobile-mood-entry.mjs` asserts negative initial margin, additional rise on long prompt and identical photo height; existing mobile scroll and Generate checks remain.
- Short phones under 690px retain their established compact/safe behavior. The fixed prompt still bounds its own scrolling, so no text can keep increasing its height indefinitely.
- Working branch: `fix/pvlab-mobile-inspiration-clearance-20261103`. Source edits and test assertions are committed; browser CI, Cloudflare deployment and actual iPhone result require independent confirmation. No provider requests or paid jobs made.

# Image composer prompt: current state

## PV Soul deck alignment, 2026-10-31
- Request: match Soul to the Seedream Image deck while retaining Soul's features and options. References: image(20261031-181837).png and image(20261031-181931).png.
- Baseline main: `09ca94200e6ed50056473e12b96df0a3a5725de1`; isolated branch `codex/soul-deck-parity`. No open Soul/deck writer found in current PRs.
- `image-deck-surface.css`: shared graphite frame, 19px corners, 1120px width, 30px desktop clearance, 40px controls and 144×84px Generate. Compact desktop height matches Seedream at 142px.
- Soul ID remains an 84×40px control beside the toolbar; optional source upload sits above it. Attached photographs have a thumbnail strip. Long prompts expand upward and scroll internally; phone controls wrap without horizontal overflow.
- All existing Soul options, input elements, uploads, selected identity, prompt copy, provider and quote/generation handlers remain unchanged. Native layouts retain their rules.
- `studio.html` refreshes only the shared surface cache key to `20261031-soul-parity1`. New browser test compares desktop geometry with standard Image and checks 20 combinations across five widths, source/no-source and empty/long text. Existing gallery workflow runs it.
- Local checks passed: Image contract 5/5; prompt paste; Studio layout; Soul parity 20/20; gallery 50/50; syntax and diff whitespace. Desktop/phone screenshots inspected. No real account mutations or paid calls.
- First-image browser suite fails its Inspiration backdrop expectation on both unchanged baseline HTML/CSS and candidate. Entry/role geometry passes. The unrelated expectation was not changed or weakened.
- PR #743. Final local compact-prompt suite passes after updating its old 84px Soul-card expectation to 40px identity / 54px source geometry; overflow, alignment and matching Seedream Generate typography remain asserted. Empty quote labels stay centered.
- Relevant previous-head CI passed approved Image, prompt paste, gallery/Soul, account, pricing/upscale and Cloudflare preview. Separate public-studio Upscaler baseline and Image welcome fixture assertions failed outside Soul selectors; first-image backdrop failure was reproduced on unchanged HTML/CSS. No unrelated expectations were weakened.
- Published through PR #743, main `72e585cddc0b75d397a95faf57685718782b8234`. Final-head approved Image, compact Soul prompt, prompt-paste and gallery/Soul checks passed. Cloudflare production succeeded. The scoped verifier returned `LIVE_VERIFIED` for `/studio` and `image-deck-surface.css?v=20261031-soul-parity1`, SHA-256 `a548d5ff8ab3e22ca7bb581532dec269ec1fa35e89a50640fbba8b5ddc2963dd`. Exact live asset bytes match reviewed source. Real signed-in Soul behavior and provider results are not claimed.


## Exact Prompt tooltip compact spacing (2026-10-28)
- Owner screenshot identified oversized negative space from tooltip text to its border. Request is to keep existing typography and deck size while reducing only tooltip dimensions.
- Branch `fix/exact-prompt-tooltip-compact-20261028`: in `assets.css`, width 235 → 225px, vertical/horizontal padding 11/12 → 6/8px, internal gap 5 → 3px; retain title 12px, explanation 11px, hover/focus behavior, alignment and position.
- Only `studio.html` asset query is refreshed to `20261028-exact-tooltip-compact1`; `tests/lab-studio-layout-ui.mjs` adds exact tooltip box/typography bounds. No prompt controls, switch behavior, Generate sizing, pricing or image generation logic changes.
- Publication requires PR CI, exact Cloudflare deployment and custom-domain asset verification. No claim of live publication from branch source alone.


## Image model dropdown legacy character entry removal (2026-10-28)
- Owner identified `Create / manage characters` at bottom of the Image model menu as opening the unused legacy Higgsfield `YOUR CHARACTERS` dialog, while their active workflow is the separate PV LAB reference-library `Characters` modal.
- Branch `fix/remove-legacy-character-model-footer-20261028`: delete only the obsolete model-menu footer from `studio.html`, its `hf.open()` click binding in `lab.js`, and the footer-only CSS in `image-studio.css`; collapse the resulting space naturally without replacing it with another control.
- Preserve reference-library tabs, account assets, character creation, upload/selection, model options, pricing and all other image controls. Do not delete any character records or backend routes.
- Existing Studio layout test now requires no legacy footer and checks that the model search remains visible within the dropdown. Cache versions in `studio.html`: `20261028-model-legacy-clean1` for JS and CSS. CI, merge and Cloudflare/custom-domain confirmation remain independent.


## Active: aligned Characters and reference shortcuts (2026-10-27)
- User reported stacked icons extending beyond both compact and expanded Image decks, plus hidden cards on a new account.
- Base main: `463d22e10dc09815fe275e2204a0f245e4a4e8c4`; isolated branch `fix/image-library-controls-20261027`.
- Cause: desktop `image-deck-surface.css` still forced the two-button library wrapper to a single 38px block.
- Corrected to one 81px horizontal group immediately after Add, with matching 38px round controls; removed unused Add-wrapper spacing to preserve the existing frame and other controls.
- Compact/expanded deck width, prompt copy, Generate, model settings, library contents, upload flows and backend logic remain unchanged.
- Relevant source: `image-deck-surface.css`, `image-discreet.js`, `lab.js`, `studio.html`; preference details in `IMAGE-DISCREET-WORK-STATE.md`.
- Added first-image browser assertions for aligned/contained icons in idle/focus/short/cleared states across public/new/returning/Owner roles. New account fixture starts with the previous browser-wide hidden preference and must show cards.
- PASS approved Image contract 5/5, account-preference regressions 4/4, complete first-image role/interaction/synthetic generation suite, prompt paste at 1440/1100/390 widths and short phones.
- Focused closed/open control QA passed 1920,1440,1180,1100,390,320; desktop/phone screenshots visually inspected.
- Full Studio layout reaches the two previously recorded mobile ResizeObserver errors; no errors filtered and no unrelated observer code changed.
- Production publication pending. Next: publish reviewed source, verify hosting and exact live assets, record separately from real signed-in account observation.


## Mobile guest/authenticated deck parity (2026-10-24)
- Owner approved matching the logged-out Image phone deck to the existing signed-in instrument and fixing persistent focus zoom. Base: `fab0e4d8277f3cde6b5ea3bae22e5df1056f5340`.
- Isolated branch `fix/mobile-image-guest-deck`; no merge/reuse of overlapping #373, #462 or #482. Their shared Studio files must preserve this markup and cache markers during later integration.
- Public phone Image now uses the compact floating prompt, five primary controls, local photo upload, private-library sign-in gate, secondary-settings disclosure and full-width Generate. No account, API, quote, price, wallet, provider or Mood implementation changes.
- Both web phone inputs use 16px text, preserving the viewport's normal pinch zoom. The native shell and desktop typography remain unchanged. At 320px the model flex basis no longer forces a primary control onto a second row.
- Sources: `mobile-image-compact-welcome.css`, `mobile-composer-polish.js`, `studio.html`; cache version `20261024-guest-parity1`.
- PASS approved Image contract 5/5, prompt paste/scroll, first-image credit/submit and desktop parity, complete Studio layout. Added browser checks at 320x740, 390x844, 430x932 and 390x600 for compact guest/signed geometry, 16px fields, disclosure, bounded long text, blur/clear, visible Generate and no horizontal overflow. Phone screenshots inspected.
- Existing paste test now requires the explicitly approved 16px mobile font. Public mobile screenshot comparisons retain the independent original title/card baseline; the changed deck is protected by the direct guest/signed geometry and interaction checks. Desktop and other tools retain their pixel comparisons and original thresholds.
- Tests use local media and synthetic states only. Physical iPhone keyboard/focus zoom remains a real-device verification limit, not a claim of a reproduced iOS session.
- Publication and exact-head CI receipts will be recorded in the PR. Do not claim a commit is live until Cloudflare and custom-domain bytes are verified.

## Photo-only source-faithful anatomy correction (2026-10-22)
- User reported a generated multi-person photograph that introduced an extra leg, changed a person's face/viewpoint and displaced a subject. Explicit request: implement a second correction directly in GitHub.
- Root cause: the previous blank-Base prompt requested a visibly different scene and permitted new viewpoints, poses, wardrobes and environments without adequately protecting occluded anatomy.
- Branch `fix/image-photo-only-anatomy-20261022` changes only the shared blank-Base automatic direction and its photo-only fidelity hint. Keep subject count, identity if present, composition, subject placement, visible anatomy, clothing coverage, realistic contact and partial occlusions; do not reveal hidden faces/limbs or invent body parts. Preserve the observed time/setting, never assume a specific time of day or style.
- Updated only `lab/reference-guidance.js`, `lab/prompt-quality.js`, module cache keys in `lab/lab.js` and `lab/studio.html`, existing tests for Base image submission, reference preview, worker quote and model-specific quality, plus this checkpoint.
- Written prompts, Moods, references-only, explicit reference roles, prices/credits, authentication, Image UI layout, Video, Upscaler and the provider model list remain unchanged. Zero paid generations in this change.
- Tests and Cloudflare Worker/Pages deployment must be confirmed independently; model compliance and photographic quality remain unproven without a real consented A/B render.


## Active: fixed frame for compact and expanded Inspiration deck (2026-10-21)

- User approved the existing expanded deck and requested its exact width for the closed bar, with left/right/top edges fixed and only downward growth, for public, customer and Owner entrances.
- Baseline: `956361cf16f06dd4361db1d6aa3bdaa33943c67e`. Cause: the shared compact rule overrode the expanded 1120px width with 1200px and changed the outer radius from 19px to 17px.
- Removed the compact width/radius overrides from `lab/image-deck-surface.css` and the legacy authenticated compact rule in `lab/image-editorial-deck.css`. Both states now inherit the existing shared expanded 1120px/19px frame. Existing compact height, expanded controls, writing area, card position and downward anchor stay intact. Both CSS caches: `20261021-fixed-width1` in `lab/studio.html`.
- Existing first-image browser coverage now asserts fixed x/y/width/corners while focusing, typing, clearing and collapsing in public/new/returning/Owner states, plus side stability at the existing desktop viewport matrix. History, mobile and reference behavior keep their existing checks.
- Passed locally: approved Image UI contract 5/5; complete first-image role/geometry/backdrop/quoted-generation suite; long-prompt paste at desktop/mobile; Studio layout including desktop/mobile, Video and Fashion. Tests specifically caught the higher-specificity legacy authenticated width/radius override before it was removed.
- Published source: `fec8d9eca291b96d037873f5459842db3733b0bb`. Cloudflare Pages check `119469766391` succeeded for deployment `4997570b-9e6c-4f7b-a924-28b0ced31f45`. Both changed CSS assets returned `LIVE_VERIFIED` using the repository verifier; live bytes equal the reviewed source. On this commit, first-image, approved-image-ui, long-prompt paste, account and mobile review also passed. The separately recorded asset-library `verify` failure remains at `tests/lab-assets-ui.cjs:281`; it is outside this deck change.
- Actual production public browser at 1363x936: closed/open/closed width 1120px, left 114px, right 1234px, top 675.796875px, radius 19px and scrollY 0 throughout a direct pointer click and outside click; only height changes 74/160/74px. Customer and Owner are passing automated role simulations, not real signed-in production observations. A semantic browser automation click centered the input by scrolling before clicking; direct pointer input independently verifies the real unchanged page position.
- No implementation/publication step remains for this bar request. Reload already-open tabs to receive the new CSS. The approved Cloud Spa image selection from the separate image discussion is not published in this scoped bar release.
- Scope is deck frame, asset cache, existing browser assertions and this record. Cloud Spa images, prompts, Moods, Hong Kong Nights, Upscaler, account/auth, credits, billing and provider behavior are unchanged in this request.

## Active: swap Chrome Couture and Cloud Spa positions (2026-10-21)

- User requested only exchanging these two Inspiration card positions.
- Both public and shared customer/Owner markup in `lab/studio.html` now place Chrome Couture fifth and Cloud Spa seventh. All other cards keep their positions; card assets, labels, prompt recipes, layout, controls and providers are unchanged.
- Existing carousel order expectation is updated to the explicitly approved sequence. Scope is HTML order, that assertion and this checkpoint only.
- Baseline main: `36a85285dda033b45cd0b7ccc8f8a91d305a310c`. Nine existing Image contract/carousel tests and the mobile Mood/click/arrow browser suite pass.
- Published source: `906fd42ca9cf9042d56042d7434c2345790645dc`. The Cloudflare Pages check completed successfully (check 119367790908); the required approved Image UI check also passed. Actual pvlab.studio/studio browser DOM confirms Chrome Couture fifth and Cloud Spa seventh in both public and shared account card lists. The public view was observed; the account list was verified in delivered DOM without logging into a real customer session. No implementation or publication step remains for this swap.

## Active: stronger shared Image entrance title (2026-10-21)

- User approved increasing `Start with a feeling.` from Regular 400 to Medium 500 while keeping the established size, spacing, copy and subtitle hierarchy.
- One shared rule in `lab/image-editorial-deck.css` applies the weight to signed-out public, new/returning customers and Owner, including reopened Inspiration. `lab/studio.html` refreshes only that stylesheet cache key.
- No card, deck, background, prompt, account, credit, pricing, provider, Hong Kong Nights, Fisheye or Upscaler behavior changed.
- Approved Image UI contract passes. The complete first-image browser suite passes direct public/new/returning/owner typography and geometry parity, notice dismissal, downward expansion, History reopen, backdrop stability and the quoted-generation mock.
- Published through PR #415, squash-merged as d5c70dc9a6970a1f02131f1f8fe0ee26d2e6c365. All 18 PR workflows passed after correcting a test-only double escape; production CSS was unchanged by that follow-up. The later main commit f12c180fda07e5d78a3f52bb9ae8ec5d539a077e contains the merge and its Cloudflare Pages check completed successfully with deployment b6f427a0.
- Actual https://pvlab.studio/studio verification after deployment: image-editorial-deck.css?v=20261021-title-medium1 is loaded and the rendered public `Start with a feeling.` computes to font-weight 500 at the unchanged 40.44px viewport size. Signed-in customer/Owner parity is verified by repository browser tests, not a production account session.

## Active: exact Owner geometry for every Image account (2026-10-21)

- User confirmed the Owner Image entrance is canonical: long Inspiration cards, compact prompt deck directly below them, and the same surface when Inspiration is reopened after History exists.
- Cause of the Neon Riviera mismatch: the 59px zero-credit notice remained a normal-flow row. fitWelcomeDeck() then received 59px less room and shortened customer cards. The prior dismissal patch preserved that shortened row invisibly, which removed the movement but left a black gap and permanently kept the smaller customer geometry.
- Correction: on the desktop Image welcome/Inspiration surface, the zero-credit notice is a fixed bottom notification outside layout. It sits below the prompt deck, never covers Refresh, the privacy eye, cards or deck, and leaves no placeholder after dismissal. Wallet eligibility, balance, dismissal and billing logic are unchanged.
- Owner is now the asserted source of truth. At 1440x900, new account with notice, the same account after X, returning account and owner have exact matching coordinates; Inspiration cards are 349px high in every state. The same before/after stability is checked at 1920x911, 1440x900, 1280x720 and 1280x680.
- Scope is presentation only: lab/customer-wallet.js removes the obsolete session marker, lab/studio-credits.css floats the notice only on the desktop welcome/Inspiration surface, lab/lab.js and lab/studio.html refresh caches, and tests/lab-first-image-instant-browser.mjs locks role geometry.
- Passed locally: approved Image UI contract; full first-image browser with public/new/returning/owner parity, downward expansion, History reopen and quoted generation mock; complete account/browser suite at 1440/768/390/320; prompt paste at desktop/mobile; Studio layout including desktop, mobile, Video and Fashion.
- Preserved approved prompt deck and copy, approved background, Fisheye carousel updates, Hong Kong Nights, Upscaler, account deletion/recreation, pricing, checkout and all provider/credit safeguards.
- Source merged: PR #411, reviewed head 92a88deb4863b6b19ad747327fd57243eba46afb, squash merge 71d423f20833182a7ba43e622e0af85a25e00919. Status refresh on 2026-10-21 found main at e276e3ea7b967adf88539ade1aa9a7f28f2a47a0.
- Production verified on 2026-10-21 by reloading the actual https://pvlab.studio/studio in the browser. The document loads studio-credits.css?v=20261021-owner1 and lab.js creditNotice=20261021-owner1. The loaded stylesheet CSSOM contains the scoped position:fixed; inset:auto 0 0 rule, proving the final Owner-geometry fix reached the custom domain. Public Image renders one editor and all eight Inspiration cards, including Fisheye 2000.
- Cloudflare browser tab still shows login, but publication is now independently verified on the custom domain. Do not request another Cloudflare sign-in or repeat deployment for this release. Exact Cloudflare deployment ID was not established.
- Remaining verification: real signed-in Neon Riviera/Owner behavior has not been observed in production during this refresh. Automated role geometry, notice dismissal, expansion and History tests above passed; these are repository browser simulations. Next user check: reload Neon Riviera with Ctrl+Shift+R, enter Image/Inspiration and close the white notice, checking the long cards and deck remain fixed with no black gap. Later test the requested fresh Google-created account, without deleting accounts as part of this layout check.

## Previous verified shared-control release

## Active: identical entrance controls across account roles (2026-10-21)

- Latest references: image(20261021-140209).png and 140220 are Neon Riviera compact/open; 140309 is the owner in reopened Inspiration. User explicitly wants one cohesive shared entrance rather than account-specific copies.
- Baseline main 6a4c5537ddc00b546a50e498ac4a821ef156e60e; branch fix/image-role-control-parity-20261021. Later photography changes are unrelated and must be preserved.
- The authenticated editor is already one shared #image-composer DOM instance for customers and owner. Both use the same image-deck-surface.css card-entry rules. The remaining visible role divergence is the legacy #image-composer-edit-area Retouch shortcut: syncImageComposer hides it for customers but shows it to owner, adding a tool and moving every neighboring control/prompt edge.
- The earlier direct geometry/type comparison covered new customer versus public only. New/returning/owner were separately checked for outer dimensions, direction and History, which did not assert identical control sets or positions. This left the owner's additional shortcut untested.
- Expanded direct comparison now covers new customer, returning customer, owner and public in idle, focused, short-text and cleared states. It requires identical visible control sets, control/prompt/Generate geometry, typography, borders, colors, model asset and backdrop, plus one visible editor per role. Original-source run reproduces idle new/owner failure specifically on the additional Retouch control.
- Small presentation-only correction in the existing shared stylesheet: omit the redundant inline Retouch shortcut from the desktop card entrance for all authenticated roles. Retouch stays in the existing top tool navigation for owner and customers; the established owner photo/History shortcut remains. The controller already removes pv-welcome-deck when real photos are attached. No new bar, new role markup or permission change is introduced.
- Cache key: image-deck-surface.css?v=20261021-role-parity1. Files: lab/image-deck-surface.css, lab/studio.html, tests/lab-first-image-instant-browser.mjs and this record.
- No production JavaScript, provider/billing/credit/auth/deletion changes, no approved prompt copy, bar dimensions, background, Inspiration cards, Hong Kong Nights, Upscaler, History, PV Soul, native or mobile redesign.
- Image UI contract (4) passed before and after the scoped change. Direct four-role first-image comparison, prompt paste/History and Studio layout (including mobile) passed locally. Owner History Retouch and the shared Retouch navigation are explicitly asserted. Diff whitespace check passed. The existing Retouch navigation browser subset also passed locally (2 cases), including safe customer preview and completed-image handoff without upload/payment.
- Published: PR #407 squash-merged as 3ef923631ece5461650f1b9d49eb5d2c39d68152. All 18 PR workflows passed on dc0e14f2bdb3a4872424ae20fb54d21aeeb4fe8b. Initial Precision Edit run 39614911231 timed out clicking a disabled/then hidden #image-detail-edit-area in tests/lab-image-oneclick-ui.mjs:302; the unchanged test passed locally and its failed job passed on retry. No Retouch/viewer production code or test was altered to obtain that pass.
- Cloudflare Pages deployment 6b6ceb63 of 3ef9236 succeeded. The actual pvlab.studio/studio HTML serves image-deck-surface.css?v=20261021-role-parity1; downloaded live CSS exactly matches Git blob e5c53adf439eb8d4ab6a3a46f8d6399a55b6f6f9. Browser DOM independently confirms this exact stylesheet is loaded.
- Actual public web check at 1363x936: one visible Image editor, compact height 74px, and exactly the nine common controls (add, library, model, moods, base, ratio, resolution, count, exact). This release changes the owner entrance only; the public view already had that shared toolset. Four-role empty/focused/short/cleared geometry and styling are passing repository browser simulations, not production Google logins.
- Post-merge main repeats were still queued/running at this checkpoint: account 39615924530, mobile 39615924263, video 39615924473 and first-image 39615924684. Do not describe those repeat runs as completed. The separate previously recorded asset-library #canvas-import failure is outside this scoped change.
- No implementation/publication step remains for this request. Existing owner/customer tabs need a reload (Ctrl+Shift+R on the supplied Windows/Chrome profiles) to receive the new stylesheet. Preserve the same shared editor and compare all four roles directly for future entrance changes.

## Previous verified backdrop release

## Active: approved public backdrop and focus stability (2026-10-21)

- Latest references: image(20261021-131922).png is the signed-out compact bar; 131933 is focused; 132032 and 132112 show the owner reopening Inspiration, with short and empty prompts. User approves the current bar and requests the same final backdrop without a focus jump.
- Baseline main a672ebfc46eed7ce650d07e2ecc353c9388de076; branch fix/image-approved-backdrop-20261021. Preserve concurrent Nina, photography and other work.
- The final artwork already exists: lab/visuals/pvlab-subtle-cinematic-background-20261017.webp, 2080x1136, Git blob 71e535a06ab40bdebfd6877f1dc9a112639d9ffd. Reuse it exactly; do not generate or replace artwork, card images or prompts.
- Exact causes: public studio-guest-image.css still loaded the original Dream Blur card as wallpaper; later guest rules in image-editorial-deck.css applied another 9px blur and dark overlay. Authenticated welcome/reopened Inspiration already used the approved cobalt/copper plate without blur.
- Production diagnosis confirmed the public section/pseudo-element height changes from 854px to 867.296875px on focus at 1363x936. Its scroll-attached, centered cover wallpaper therefore reframed, even with scrollY staying zero.
- Public styling now reuses the approved plate and the same legibility gradient at full opacity, without the obsolete guest blur/overlay override. Desktop artwork and gradient are framed against the viewport so changes in editor/section height cannot reframe them. Mobile/native keep their existing scrolling mechanics.
- Scope: lab/studio-guest-image.css, lab/image-editorial-deck.css, two CSS cache keys in lab/studio.html, the existing first-image browser suite and this checkpoint. No production JavaScript, deck/card sizing, prompts, models, accounts, credits, billing, providers, History, Hong Kong Nights, Upscaler or owner background changes.
- New browser coverage compares actual painted backdrop pixels on public focus/blur at 1920x900 and 1280x720, allowing only small raster rounding (maximum 4 channel levels, mean <=0.25/255). A controlled reversal to scroll attachment produces maximum RGB deltas 183/144/157 and means 8.54/10.54/12.97; the fixed version has maximum 3 and means below 0.08. Public/customer parity also checks the actual artwork, opacity, filter and overlay in empty/focused/short/cleared states. Existing tests already compare first welcome with reopened Inspiration.
- Original-source regression confirmed: the new first-image check fails because the public CSS still serves the Dream Blur card. Local Image UI contract (4), first-image/focus-pixel/direct public-customer comparison, prompt paste/History, Studio layout and guest/mobile Mood checks all passed. Diff whitespace check passed.
- Published: PR #403 squash-merged as 7533ee80120246dc3042ccaa3f6bc5e0e637c8a0. All 18 PR workflows / 21 test jobs passed on 1b31ca5af75a480e97d446a7743932b19fefc7f1. Mood Creator's workflow summary briefly remained in progress after all three jobs succeeded; its aggregate subsequently also completed successfully. Cloudflare Pages deployment 75d8dca2 of merge 7533ee8 succeeded.
- Actual pvlab.studio/studio serves both 20261021-backdrop1 CSS markers. Downloaded live guest CSS exactly matches Git blob 546dc28d8a9019dc03aa5bf036e33b9d6af213de; editorial CSS matches 203b769936cc2cea495ebb20f74109295f29cb06. No artwork or production JS byte changed.
- Actual public browser verification at 1363x936: correct cobalt/copper file, filter none, opacity 1, fixed artwork and shade. Normal click changes the bar from 74px to 160px at unchanged top 675.796875px; outside click restores 74px, with scrollY zero throughout. The same background crop (16,110)-(353,230) in actual before/after website screenshots has zero RGB pixel difference. Public QA screenshots: pvlab-backdrop-closed-20261021.jpg and pvlab-backdrop-open-20261021.jpg.
- Post-merge main account interface 39610769554, mobile review 39610769410, first-image 39610769596 and video 39610769429 also passed. The separate existing asset-library failure remains (main 39610769615); branch job 119255274606 confirms the same tests/lab-assets-ui.cjs:281 Upscaler #canvas-import assertion recorded before this change. Do not treat it as a newly introduced background failure or patch unrelated Upscaler here.
- Synthetic new/returning/owner and reopened Inspiration comparisons are passing repository tests, not actual production Google logins. Existing owner backdrop and bar are unchanged. No pending implementation/publication step remains for this request; user should reload the already open Image page.

## Previous verified bar release

## Direct public/customer visual parity (2026-10-21)

- Latest references: image(20261021-115534).png is Neon Riviera with short text; 115541 is its empty bar; 115559 is signed-out compact; 115612 is signed-out focused. These screenshots demonstrate that PR #396 still left a distinct public skin despite its passing behavior checks.
- Baseline main c84d179822e4cf0d4702699d7bd1f80f5580d3d1; branch fix/image-deck-visual-parity-20261021. Later main photography/Nina changes are unrelated and must be preserved.
- Exact remaining source differences: guest-only 11px tools, fallback model diamond, hidden Exact Prompt, an extra empty Retouch action and Generate stretching over both writing rows. Public focus/clear/short-text sizing also used a separate policy.
- Canonical desktop presentation now lives in lab/image-deck-surface.css and styles both forms through the same semantic slots/control attributes. Shared dimensions, graphite surface, typography, library circle, Seedream branding asset, Mood color, input and Generate positioning apply to empty/focused/short/cleared states.
- Public Generate uses the same 144x84px bottom-aligned action in the open deck instead of stretching. Its sign-in instruction stays outside the writing instrument. Exact Prompt uses the existing protected sign-in action; no anonymous setting entitlement or generation is introduced.
- Public input uses the same compact-overflow measurement and focus/blur policy as desktop welcome. Clearing while focused leaves editing open; outside focus collapses empty/short input without erasing it. Long writing and local photographs remain supported.
- Existing authenticated model handlers retain their own selectors; public model icon is separately named while reusing branding/bytedance.svg. No duplicate IDs or anonymous handlers can steal private model updates.
- A direct browser comparison now checks actual rendered slot/control geometry, typography, weight, colors, model icon and Generate label for empty, focus, "hola como esta?" and cleared states. Earlier tests checked the two surfaces independently and therefore missed their difference.
- Existing new/returning/owner, banner, History, privacy, pricing, references, Soul and mobile checks remain in place. Workflow path filters include the shared CSS so future changes run the comparison.
- No production lab.js, account/deletion/auth, pricing/credit/provider logic, approved prompt copy, Hong Kong Nights, Upscaler or backdrop/card art changes. Native, mobile and populated History keep their existing layout rules.
- Local verification passed: approved Image UI contract (4 tests), first-image/direct parity, guest/mobile Mood, long-prompt paste/History, Studio layout and references/PV Soul prompt-dock browser suites.
- Published: PR #400 squash-merged as d20c1b79ffa9864d9755157941799fe1ce91e616. All 18 PR workflows passed on 2534bbe461018e52d2cb3afa596273534f081e25. Cloudflare Pages deployment of d20c1b7 succeeded. Post-merge account interface 39599485948, mobile review 39599485996, video 39599485800 and first-image/direct parity 39599485957 also passed.
- Actual custom domain pvlab.studio/studio now serves all three 20261021-surface1 cache markers. Downloaded production shared CSS exactly matches Git blob 22b7a1e3256340ddbab016ca7f8ce04050b2cedf, guest CSS f72d198031db99bbd4178343905b87af66ef25c2 and controller 2ae6ef93fb7a9b580d589fe71f24314f570e8ea3.
- Verified the actual deployed public UI in the cloud browser at 1363x936: empty bar 1200x74; normal click opens to 1120x160 with unchanged viewport/document top 675.796875px and 24px gap below cards. Generate changes from 128x52 compact to 144x84 open, bottom aligned. Actual Bytedance icon and lime Moods are present; short text works; clearing while focused stays open; outside click collapses back to 74px. Exact Prompt opens the real Clerk Sign in to PV LAB modal and closes back to Image. No credentials, uploads or generation were submitted.
- Signed-in new/returning/owner, real History and references remain synthetic repository browser verifications, not actual production Google logins. User should reload Image and test with the newly recreated Google account; do not ask for another account deletion.
- Separate pre-existing main failure remains in Lab asset library tests: run 39599485856 fails tests/lab-assets-ui.cjs:281 at Upscaler #canvas-import visibility. The prior release already failed the identical assertion in run 39594593689/job 119203651643 before this change. Dedicated Upscaler PR workflow passed; no unrelated Upscaler patch is included. GitHub Pages build was superseded/cancelled, while the actual Cloudflare deployment and custom-domain bytes above were verified.

## Prior release, partially unified before the latest screenshots

## Shared account bar and downward card entrance (2026-10-21)

- Latest owner instruction supersedes the October 20 focus-only restriction for the desktop card entrance: one Image bar across new customers, returning customers and owner; compact initially, close to the cards, opens downward on click, returns to compact on outside click. Populated History keeps the locked two-row deck from the owner's image 3.
- References: image(20261021-111950).png and 111957 show the new zero-credit customer entrance with/without the credit banner; 112150 is owner History; 112210 is reopened Inspiration. image(20261021-112849).png shows the signed-out public view with Sign in, not a verified signed-in account.
- Baseline main e51ebfeaf50f4e5ca709d6271a3d023df87e3470; branch fix/image-welcome-deck-20261021. Only presentation, cache versions, relevant existing browser/contract tests and this checkpoint change.
- Exact causes: focus-only expansion was explicitly disabled by PR #372; the welcome one-row CSS excluded reopened Inspiration; compact and expanded decks used bottom anchors, so expansion grew upward. The signed-out compact form also hid Library, Base image and resolution and used a smaller expanded writing grid.
- One card-view marker now derives from the visible welcome/Inspiration state, independent of account age, owner or balance. It places the same real editor 24px below the cards and reserves room for downward expansion before focus. A bounded textarea retains internal long-prompt scrolling.
- Empty outside-click collapse does not erase text or selected Moods. Reference photos and real long directions continue to retain required writing space. History focus alone retains its existing dimensions and 30px bottom anchor; PV Soul, native/mobile and other tools keep their existing layout.
- Public desktop entry exposes the same principal tools and expanded deck dimensions. Add/Base select local photos; Moods stays on the seven Inspiration cards; protected model/library/Retouch/ratio/resolution/count actions and Generate invoke the existing real sign-in entry. No anonymous upload, provider call or generation permission is added.
- All account roles are exercised in the existing first-image browser suite, including new-customer credit banner show/hide, 1440x900, 1280x720 and 1280x680, downward focus, outside collapse, History and reopened Inspiration. Exactly one Image bar is visible in each role.
- Existing first-image, long-prompt paste/History, guest/mobile Mood, Studio layout and reference/PV Soul prompt-dock browser suites passed locally; approved Image UI contract passed (4 tests). The added role checks exposed a test race: request-count increment preceded its delayed 202 response. The test now waits for the actual submission completion before reopening Inspiration; production generation code is untouched.
- Initial PR CI also exposed a 12.5px card shift after Discreet Mode: the new layout measured CSS-hidden cards before their restored geometry settled. Card positioning now skips hidden previews and synchronizes directly when the root privacy class changes. The complete first-image suite and Image contract passed again locally after this correction; the final PR CI also passed, as recorded below.
- No model/provider, account deletion, billing/credit safeguards, approved prompt copy, Hong Kong Nights, Upscaler, gallery data or backdrop artwork changes.
- Published: PR #396 merged as fb11a915334464017dd005f0938a5573c2d34c54. All 18 PR workflows passed on b01af26d6849836d2680a01bfaab59771a3fb8b1, including first-image 39594116859, account interface 39594116962 and video 39594116913.
- Confirmed actual pvlab.studio/studio serves all three 20261021-card-flow1 cache markers. Live JS exactly matches Git blob 786c6df0d9fc1158ce5279006b45203b34747f62, editorial CSS 929cfe759a086adee234512a5cad6063963b31bd and guest CSS f2431e1024f550b653d9058a6718b83bc1c7f7d4.
- Independently verified the deployed public site in the cloud browser: empty bar height 78px, click opens to 160px with unchanged top 686.796875px, outside click returns to 78px. Moods stays with the real cards; Seedream selector opens the actual Clerk Sign in to PV LAB dialog, then closes back to Image. No credentials, account creation, upload or generation were submitted.
- Signed-in new/returning/owner comparisons, private History, photos and mobile are verified by the repository's synthetic browser tests, not by logging into the user's production Google accounts. No implementation/publication blocker remains for this request; existing open tabs need a reload to receive new source.
- Changed files: lab/image-editorial-deck.js, lab/image-editorial-deck.css, lab/studio-guest-image.css, lab/studio.html, tests/lab-approved-image-ui-contract.test.mjs, tests/lab-first-image-instant-browser.mjs, tests/lab-image-prompt-paste-ui.mjs, tests/lab-mobile-mood-entry.mjs and this checkpoint.

## Earlier implementation history

## Standard signed-in Image prompt expands only when needed (2026-10-20)
- The owner's October 20 History screenshots showed the same empty Seedream 5 Pro Image deck growing immediately on focus. Source cause: `image-editorial-deck.js` sets `emptyRealFocus` and includes active focus as an expansion trigger, irrespective of content.
- Targeted correction: for standard signed-in Image, focus alone never expands. Compact state persists while typed text fits, and long, wrapped or multiline directions expand based on the input's measured overflow against the compact textarea. Clearing or shortening restores the compact deck while the caret stays focused. Attached reference photos continue to expand the deck.
- PV Soul's established special composition, guest Image preview, mobile native Create, prompt copy, models, Moods, tools, pricing, credits, generation and providers remain unchanged.
- Changed only `lab/image-editorial-deck.js`, its cache token in `lab/studio.html`, protective tests and this handoff. Real-browser regressions assert empty focus, short prompt, long prompt and long-to-short transition in first-image and populated History flows; maintain the original long prompt scroll and references behavior.
- PR #372 squash-merged into main at `1b2a39cd981cec024c146a962cc839953449dd4b`; merged JS and Studio cache fingerprint independently confirmed on `main`.
- Approved Image UI contract, first-image Chromium and long-prompt paste/History Chromium checks passed, including empty focus, short text, overflow and long-to-short collapse. Other broad browser failures were already observed before this focused change.
- Cloudflare publication of pvlab.studio could not be independently checked from this environment. GitHub merge is confirmed, live deployment is not.

## Guest Image composer matches the real instrument (2026-10-20)
- Owner supplied side-by-side signed-out and signed-in screens: merely focusing the anonymous textarea made a giant bordered inner box, while the real Studio kept an integrated prompt/toolbar/Generate instrument. Owner rejected the guest clone and unrelated Moods navigation.
- Signed-out first paint stays the previously approved small horizontal strip. Empty focus and short text never expand it. A real long direction, pasted text, or filled Inspiration Mood opens one clean two-row writing deck with no inner focus rectangle, bounded auto-height and a real toolbar beneath it. Clearing returns to compact even while focused.
- Public toolbar now mirrors the signed-in controls visually. Moods targets the seven preview cards on the same page; all other protected controls use Clerk Sign in without fake anonymous selections or leaving for unrelated destinations. Generate still requires authentication.
- CSS: guest layout now has a single owner (`lab/studio-guest-image.css`), avoiding conflicting guest layout rules in `lab/image-editorial-deck.css`. `lab/image-editorial-deck.js` changes only guest expansion and auto-fit, preserving real authenticated expression. `lab/studio-guest-image.js` wires the in-place Mood and protected toolbar actions. `lab/studio.html` updates guest HTML and asset cache keys.
- Mock browser tests cover empty focus, short-to-long-to-empty, no inner outline/overlap, in-place Moods, protected Sign in, and mobile Mood handoff. `tests/lab-approved-image-ui-contract.test.mjs` protects these decisions; the existing first-image workflow runs them. No provider, backend, generation, user data, credit, pricing or signed-in edits.
- PR #367 squash-merged into `main` on 2026-10-20 at commit `6187aea6d342970ccace5dca9cad5ebf12141be8`. The merged main source was fetched and all new cache tokens, guest controls, guest route guards, compact/expanded CSS and untouched authenticated CSS verified.
- Current PR checks: PV LAB approved Image UI contract, instant first-image desktop/mobile browser, long-prompt paste, static validation, private Lab tests, pricing/queue and related Image suites passed. Six other browser workflows failed in the same categories already failing on earlier PR #361 (account, Upscaler, Fashion, compact customer image preview, Mood Creator and video mobile toolbar). They are not repaired or newly introduced by the guest styling changes.
- Live Cloudflare Pages publication at `pvlab.studio` could not be independently verified; browser source endpoints are inaccessible through the available external fetch. No claim of live production until checked.

## Signed-out Image focus and header Sign in (2026-10-20)
- Owner approved image 1 as the compact guest entry, with the existing short-to-long prompt flow. Removed only the extra guest text focus rectangle and outer focus brightening; retained the resting graphite border, card layouts, responsive expansion and prompt state controller.
- Increased guest desktop Sign in from 36px/12px to 42px/13px, preserving the phone overrides and the signed-in account header.
- Scoped files: `lab/studio-guest-image.css`, `lab/image-editorial-deck.css`, `lab/studio.html`, approved Image UI contract test, and this handoff. CSS asset cache tokens updated; no JavaScript, model, privacy, payment, credits or account data changed.
- PR #366 squash-merged into `main` as `ef76bf8c847188b8e7ee81de3079c93f7133df04` on 2026-10-20. The merged Studio HTML references both updated CSS assets. Approved Image contract, long prompt paste, instant first-image, static-site, queue, pricing and core Lab tests passed on the PR.
- Six broader browser workflow failures (compact Image customer credit preview timeout, authenticated account alignment, mobile Studio dock row expectation, Upscaler spacing, Fashion dock and Mood Creator icons) matched the same failed workflows on the earlier 2026-10-19 PR #361; not altered or fixed by this styling change. Keep follow-up separate.
- Cloudflare Pages production and custom-domain appearance were not independently accessible in this environment. Source merge is confirmed, production publication not confirmed.

## Locked Image UI contract (2026-10-19)

- User request: prevent future PV LAB updates from accidentally changing approved Image copy or leaving the prompt deck stuck at an expanded height.
- Approved labels: empty `What do you imagine?`; Base `What would you like to change?`; references-only `Describe the image you want to create...`; native optional direction `Anything else? Add a direction (optional)`.
- Source of truth: `syncImageComposer()` in `lab/lab.js` owns the contextual placeholder; `fitImageComposerPrompt()` owns height only; `lab/image-editorial-deck.js` owns presentation only.
- New fast guard: `tests/lab-approved-image-ui-contract.test.mjs` exercises the actual placeholder expression, disallows extra writers or the unauthorized copy, and asserts the compact/expanded structure.
- New always-on workflow: `.github/workflows/pv-lab-approved-image-ui.yml` runs on every pull request and push to `main` without path filters.
- Existing browser workflows now trigger on changes to `image-editorial-deck.css` and `image-editorial-deck.js` as well.
- Future coding agents must read `lab/AGENTS.md`, keep changes strictly scoped, and never update the locked UI contract without explicit owner approval.
- Runtime behavior, prompts, CSS, models, prices, jobs, accounts, and customer data were intentionally not changed in this guardrail task.
- Implementation branch: `protect-pvlab-approved-image-ui-20261019`; tests, merge, and hosting deployment need separate confirmation.
- GitHub branch protection is a separate repository setting. CI checks alone report regressions but cannot prohibit a direct push without an enforced required-check rule.


- Updated: 2026-10-14, Europe/Berlin.
- Fix baseline: `bcf473df79f15e50f76094a238ef236200f354a1` on `main`.
- User approved only the contextual prompt text, not changes to the deck design or dimensions.
- Empty web prompt: `What do you imagine?`.
- With base image: `What would you like to change?`.
- References-only: `Describe the image you want to create...`.
- Diagnosis: a separate desktop CSS override forced an empty standard Image deck to at least 224px tall (272px on smaller laptops), and resized several controls.
- Fix: remove that override. Inherit the previous compact model, Mood, settings, toolbar and Generate sizing. Loaded thumbnails occupy their own photo row.
- Preserve the unified upload/saved photo packs `+` menu and text-only model photo hiding.
- Keep existing prompt JavaScript, Moods, reference guidance, native-app styling and generation controls unchanged.
- Files changed: `lab/assets.css`, `lab/studio.html`, `tests/lab-studio-layout-ui.mjs`, `tests/lab-image-prompt-dock-ui.mjs`, and this file.
- Regression checks now assert compact empty layout, photo row expansion, shrink after removal, and exact placeholder copy.
- No paid generation or changes to credits, pricing, provider APIs or customer data.
- Status: pending CI and GitHub Pages deployment confirmation.
- Next action: verify browser sizing checks and published source; leave unrelated homepage tests untouched.

## Controlled Pose guidance (2026-10-14)

- Starting commit: `238342f3a3966397469473951ec8268d29979271` on `main`.
- A disabled Controlled Pose Generate action previously surfaced generic input guidance as an inline `composer-generation-block` row, making its image deck taller than Seedream/Nano.
- For the `fal` engine, guidance is now provided on the model selector and disabled Generate tooltips and as accessible descriptions, without an inline row.
- Errors and validation still disable submission exactly as before; the underlying `message` is not discarded.
- The original model-specific input instructions remain available, including one Pose photo, 1–4 Identity photos and a prompt.
- No layout CSS, reference roles, model switches, Moods, pricing or backend changed.
- UI regression verifies that switching from a photo-loaded Seedream deck to Controlled Pose keeps comparable dimensions and that guidance is accessible and does not leak after switching back.
- Updated files: `lab/lab.js`, `lab/studio.html`, `tests/lab-studio-layout-ui.mjs`, `lab/IMAGE-PROMPT-WORK-STATE.md`.
- CI/deployment status: pending verification after commit.

## Compact Image settings (2026-10-16)
- Source baseline on main: `e07740e3af1131ac103f6bf2721802ccae72a0b2`.
- User screenshot showed a huge options panel, a redundant PNG/JPEG choice for PNG-only Seedream, and exposed disabled draft/reset buttons.
- Desktop Image settings now anchors a 330px popover above the Options button instead of expanding the entire composer; Generate and gallery geometry are unchanged.
- Native app re-parents this drawer inside its Create deck as before. Mobile web uses an above-composer flyout.
- Only genuinely selectable model settings appear. Seedream, Flash, Kling, Qwen and Z-Image output PNG and never present an ignored format choice. Formats for other tools are unaffected.
- Exact prompt stays optional. Save draft and Reset editor remain fully wired under a collapsed “Save or reset” disclosure; PV Soul strength-only settings hide this disclosure.
- Changed scope: `lab/studio.html`, `lab/assets.css`, `lab/lab.js`, `tests/lab-studio-layout-ui.mjs`, this state file. No backend, pricing, image generation or user-data changes.
- Mock browser regression added for Seedream menu layout, PNG visibility, Exact Prompt and unchanged Generate geometry; CI/deployed status to verify after commit.

## No ordinary Image settings menu (2026-10-16)
- Starting repository main head: `6427e0b842dba9d87829196b7c6ec7519d6a6606`.
- User rejected both the full Image settings popup and the compact popover. Only a subtle Exact Prompt on/off switch is retained next to the prompt, disabled by default. The existing backend uses its checked state without a new paid call.
- Seedream, Lite, Flash, Qwen, Kling, Gemini 2.1 and text-only models do not show a generic Options icon when no reference details are present.
- Models with genuine controls (Nano Banana Batch, Controlled Pose, Soul identity settings), or images with optional reference note/target fields, retain a contextual advanced control so the existing functionality is not lost.
- Save draft and Reset editor are no longer exposed in Image Studio; Video and Upscaler keep their existing controls. Important verified behavior: Reset cleared media and Mood but never deleted typed prompt text. Ctrl+A Delete affects the focused prompt only.
- Only HTML/CSS/UI wiring and mock/static tests changed. No credit, model, provider, billing, job submission or customer-data changes.
- Scope: `lab/studio.html`, `lab/assets.css`, `lab/lab.js`, `tests/lab-studio-layout-ui.mjs`, `tests/lab-smart-prompt-ui.test.mjs`, this state file.
- Regression: verify tiny toggle, visible only for supported image engines; standard toolbar has no gear, Save or Reset; hidden options are preserved for model-specific cases, and no Generate geometry shifts. CI and deployment must be confirmed separately.

## Disabled Generate ghost-tile correction (2026-10-16)
- Source baseline on main: `5f21cc4ff5e051d14f8763c6a4b3d74e1197caf5`.
- Screenshot showed a conspicuous pale 144 × 84 Generate button with disabled gray lettering and an empty prompt.
- A late `lab/studio-finish-v2.css` override forced light `#e9e7e0` even when the button was disabled.
- The disabled Image Generate appearance is now graphite `#292c2a`, a quiet outline and readable muted text; the existing pearl-white enabled state stays untouched.
- No change to control height, image deck geometry, model behavior, eligibility, credits or paid generation.
- `lab/studio.html` updates its CSS cache token. The compact prompt browser regression checks computed disabled background and text for Seedream and Soul, and now runs on main pushes.
- GitHub Actions and GitHub Pages release status must be verified after committing.

- Regression harness follow-up: the current extracted `fitImageComposerPrompt()` also calls `effectiveImagePrompt()`. The mock-only browser harness now stubs this contextual direction function to an empty string, so its CSS assertions can run. No application logic changes.

- CI isolation follow-up: the inherited long-prompt mock browser test fails on unrelated historical layout assumptions after being made runnable. Restored it and its PR-only workflow to their previous versions; it is not a reliable gate for the disabled-button color.
- Added `tests/lab-image-generate-disabled-ui.mjs` and `.github/workflows/pv-lab-generate-disabled.yml` to verify rendered dark disabled / pearl enabled styles on desktop, mobile and Soul without booting or charging the Lab.
- Source baseline for the isolated test: `05ded0336275982e42b81429b982d15fbc8e20c3`. New CI and page deployment status to verify after commit.

## Empty Generate tile behavior (2026-10-16)
- User verified the darkened disabled Generate CTA had reached PV LAB, but the full-size inert tile was still visible on an empty Image deck.
- Hide the disabled Generate tile only when the standard Image prompt is empty and no photo-reference tiles are attached. Keep its layout slot to prevent composer motion.
- With text/photos, show a disabled button if blocked so important feedback remains available. Submitted states and PV Soul's identity workflow remain intact.
- No backend, credits, pricing, model, reference or photo-display modifications.
- Updated `lab/studio-finish-v2.css`, CSS cache token in `lab/studio.html`, test `tests/lab-image-generate-disabled-ui.mjs`, and this handoff.
- Browser verification covers empty, text-present, photo-present and ready states at 1440 desktop, 390 mobile and Soul.
- GitHub Actions CI and GitHub Pages deployment to verify after commit.

## Permanent Generate and corrected Exact control location (2026-10-16)
- The user clarified that "ghost button" referred to the out-of-place Exact switch, not Generate. Never remove Generate when there is no prompt. Starting verified main source head: `842201dd4027190f49f0b63484fa8178659789fd`.
- Removed mistaken `visibility:hidden` for empty Generate. Its large right-hand position remains constant. Inactive Generate has a visibly muted pearl finish and stays disabled; active Generate keeps the existing brighter treatment and actual provider/credit checks unchanged.
- Moved the existing functional `composer-exact-prompt` control out of the text-writing row to immediately after Image count inside the toolbar, with a small normal-height chip. It retains its original checked state and backend behavior. Native Create keeps the switch inside More controls rather than overlaying the prompt.
- Touched only `lab/studio.html`, `lab/assets.css`, `lab/studio-finish-v2.css`, `lab/native-create-gallery.css`, `tests/lab-image-generate-disabled-ui.mjs`, `tests/lab-studio-layout-ui.mjs`, this handoff. No account, billing, job, pricing, provider, backend or saved user data changes.
- Mock browser regression now checks Generate remains visible and non-clickable when empty, enabled surface when ready, and exact switch alignment. GitHub Pages publication and CI separately verified after commit.

## Exact switch without label or container (2026-10-16)
- User approved the original fixed Generate button and requested a final reduction of Exact: remove the visible word and bordered chip, leave only a tiny switch after the Image count control. Hover/focus reveals an explanatory "Exact Prompt" tooltip.
- Source baseline: `89f0717c970e670ec37833195c238f8a09e557d6`. The same `composer-exact-prompt` ID, checked state, enabled models and backend logic remain untouched. The tooltip states that automatic prompt improvements are disabled but Moods and references still apply.
- `lab/assets.css` uses a 36px transparent switch wrapper, with absolute, noninteractive tooltip. Native Create retains a compact switch in expanded controls and an accessible label.
- Regression tests verify transparent chipless appearance, 40px-or-less width, hover visibility, and existing Generate position. Production smoke checks new CSS asset fingerprint and tooltip CSS.
- Files: `lab/studio.html`, `lab/assets.css`, `lab/native-create-gallery.css`, `tests/lab-studio-layout-ui.mjs`, `tests/lab-smart-prompt-ui.test.mjs`, `.github/workflows/pvlab-domain-smoke.yml`, this handoff.
- No Generate, credit, price, model, upload, account, gallery, Worker or paid job changes. CI and live-domain deployment must be checked independently.

## Long pasted Image prompt expansion (2026-10-16)
- Source main baseline: `7036f988b940ee961cd807dbc6496ff7b7bd67ba`.
- Screenshot showed Seedream prompt trapped in a ~54px editor even after a prior bounded-autosize helper was deployed. Diagnosis: `image-composer-stable.css` forced the textarea height, top-row height and desktop grid track with `!important`, defeating inline JS fitting.
- Restored content-driven top track and JS-controlled textarea height. Empty composer remains compact; pasted prompts expand to approximately 176px on large desktop, up to 122px on mobile, then scroll internally without hiding Generate or controls.
- Paste at the end now scrolls to the final written lines after normal composer synchronization; pasting/editing earlier text does not jump to the bottom. Only the Image web composer layout changes; the native Create and PV Soul special layout remain excluded from these CSS overrides.
- CSS and JS fingerprints changed in `lab/studio.html`, without modifying the image providers, jobs, auth, pricing, credits, user prompts or gallery data.
- Files: `lab/image-composer-stable.css`, `lab/lab.js`, `lab/studio.html`, `tests/lab-image-prompt-paste-ui.mjs`, `.github/workflows/pv-lab-image-paste.yml`, this handoff.
- Browser regression tests empty -> long paste -> scroll -> clear, desktop, laptop, mobile and short mobile; creates no paid image generation.
- Status: branch `fix/image-prompt-expand-paste-scroll-20261016`; PR checks and production publication to be verified, not assumed.

## Taller desktop writing area (2026-10-16)
- User confirmed the previous expansion is live, but the long prompt still felt too shallow compared with the Higgsfield reference. This is an incremental capacity change, not a deck redesign.
- Starting production main baseline: `48f0c985130122773e32d0f1f2afe7fbe409eff4`.
- Standard desktop web Image editors now grow as the text grows, up to **232px** (or 31% of visible viewport height, whichever is lower). Very short desktop viewports limit expansion to 27% to preserve the gallery and controls.
- Mobile web keeps its 122px limit; PV Soul and native Create retain their previous 176px-class desktop logic. Empty one-line composer, Generate button, toolbar, photo references, pricing, and scroll-at-end behavior stay the same.
- Updated `lab/lab.js`, Studio script cache fingerprint in `lab/studio.html`, both mock Chromium prompt tests and this handoff. No paid calls or image-provider changes.
- Branch: `improve/desktop-image-prompt-taller-20261016`. CI, merge, and Cloudflare production deployment to be checked independently.

## Correction: text size only, not textarea size (2026-10-16)
- The user clarified that the requested Higgsfield comparison concerns **letter size** inside the prompt input, not the editor's height.
- Reversed PR #249's 232px desktop editor cap; retain the previously verified 176px desktop / 122px mobile long-text auto-expansion logic unchanged.
- In non-native standard Image Studio at widths over 740px, change **only the prompt text font size** to 17px with the last loaded `image-composer-stable.css`. Mobile, PV Soul, Generate, toolbar, prompt-scroll behavior, model prices and reference layout remain untouched.
- New CSS version query `20261016-font-size17` ensures the change loads on pvlab.studio. JS cache token restored to the original `20261016-scroll-paste1` because that code is unchanged.
- Tests restore the old geometry assertions and add a Chromium computed-font-size check for desktop, preserving mobile baseline.
- Branch: `fix/image-prompt-font-only-20261016`. Do not claim published until Cloudflare production deployment succeeds.
## 2026-11-07 | Smaller reference removal controls on hover

- Owner reference: image(20261106-221642).png. Baseline main `429ea39bc6d4884cb09407d8765043b0b6f04758`; branch `fix/image-thumbnail-remove-hover-20261106`.
- Scope is only the Image deck thumbnail × controls. Mouse/fine-pointer web controls are 16px with 13px glyphs, previously 21px / 17px. They appear on their thumbnail's hover or keyboard focus and otherwise ignore pointer input. Touch and native controls retain their existing usable sizing and visibility.
- `lab/editorial-polish.css` owns the scoped media rule. `lab/studio.html` refreshes that asset's version to `20261106-reference-remove-hover1`. No JavaScript, thumbnail dimensions, deck geometry, prompts or generation behavior changed.
- Approved Image UI contract passed 5/5 before editing. Required local prompt-paste and first-image browser attempts cannot launch Chromium because the execution environment rejects socket creation (EPERM). Studio-layout stops at its unchanged Clerk preflight assertion, also documented in the earlier checkpoint.
- Keyboard visibility uses :focus-visible so mouse clicks do not leave × controls stuck on. Approved Image checks passed 5/5 after editing; diff whitespace passes. Local browser launch is blocked; cloud-browser fixture navigation is also unavailable.
- The owner explicitly authorized push and publication on 2026-11-07, resolving the previous approval block. Current main `c714d7ec533da9807bb3f0f03e5c571463d2a4e4` is integrated to retain the published shared Soul deck. No paid generation or account mutation used.
- Published through PR #886: reviewed source `dd1aab176c7cadbfe987955c14cdf055188c3a31`, production merge `7db1e0684e0f396c3bb8ea665e74b7ff309ac285`, identical tree `d9208d3ae2f5e51c6ca429c5a9885c99d825288f`. Approved Image checks, all 20 Soul parity cases, prompt paste/clear/scroll and 36 geometry cases pass. Actual-controller owner/customer Soul integration passes at 1440/390; CI screenshots inspected.
- Required first-image and Studio-layout checks retain the unchanged Base-width and Clerk source-assertion failures documented above. Compact and mobile-entry suites retain unrelated label/height assertions. The broad Node suite retains its five documented failures. No assertions weakened.
- Cloudflare Pages app check `128208744367` succeeded. Read-only verifier returned `LIVE_VERIFIED` for `editorial-polish.css?v=20261106-reference-remove-hover1`, SHA-256 `0adfbf33d2a14ac060771f5dcea3a18efc4f15f261cdd8ee7b5e5deb194de776`. Actual signed-in production hover/removal was not performed; publication and synthetic rendering are distinct. No further change is pending for this request.

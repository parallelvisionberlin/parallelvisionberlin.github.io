## 90s Cinema natural-light calibration / 2026-11-07

- Scope: change only the curated `90s-cinema` recipe, its matching tests and the Studio/Mood Atlas module versions. Do not change other Moods, preview images, models, quotes or the Worker.
- Owner quality evidence: a 100% Seedream 5 Pro 1K outdoor portrait showed a bright white-gold silhouette halo, teal-green backdrop and artificial border/perforation marks; the person appeared pasted against the environment.
- Root cause in source: the former direction explicitly called for golden backlighting, theatrical light, pronounced halation, a film gate and high-intensity sprocket marks, even when the Base did not justify those choices.
- Decision: authentic intimate 1990s indie-cinema film response, not a decorative film filter. Source lighting and its direction govern the whole photograph. Soft halation stays only at existing sources, natural skin and background contact are preserved, and generated borders/scratches/leaks are forbidden.
- Intensity: 1–34 quiet, 35–75 moody, 76–89 strong, 90–100 maximum but physically credible; 82% and 100% now produce distinct instruction tiers instead of the same high-intensity recipe.
- Core files: `lab/moods.js`, `tests/lab-moods.test.mjs`; asset version bumps in `lab/lab.js`, `lab/studio.html`, `lab/explore-moods.js`, `lab/moods.html`.
- Original approved record-store thumbnail, public catalog identity and historical generated images remain untouched.
- New test scope: Seedream Pro/Lite at 15/60/82/100, source/identity preservation, no positive film-gate or generated halo instructions, text-only behavior, saved metadata and prompt length.
- Verified on PR #916 code head `0e13ac61e2efbf547ffacdc1f6765c333f781e50`: 61/61 Mood and Mood Creator Node tests passed, including the new 90s Cinema Seedream Pro/Lite intensity regression (CI 42379392553). Explore browser/generation passed (42379392561), Mood Creator browser passed (42379392553), Night Flash/Soul focused job passed (42379392784), approved Image UI passed (42379392568) and static site passed (42379392534).
- Initial Lite 3K prompt overrun was fixed with a compact equivalent source-light recipe; the final no-error 15/60/82/100 test passes. Other engines and Moods unchanged.
- Broader repository suites include unrelated failures outside this recipe (e.g. existing owner/guest Base width, Clerk source assertion and obsolete Explore navigation label); do not misreport the whole CI suite as green.
- Pending: reviewed PR merge, exact Cloudflare Pages check and production module readback. No paid generation is authorized as part of code validation.
- Photographic output quality has not been verified by a new real provider render. Owner's next comparison should use a comparable original photo and the revised preset.

## Stable Mood Atlas frame / 2026-11-06

- Objective: one responsive photographic frame through upload, preparation, generation, result, Make another and source removal.
- References: six owner screenshots image(20261106-210622/210701/210733/210844/210859/210912).png.
- Baseline: 519d9fad57af01fcf836203d24f54e150a3d9455. PR #882 is merged.
- Reviewed Mood/browser source: 6e6d4061ccfeb8c02a9ae750cf29e9744e9e1a70.
- Final integration: 246e3caf87bf4b69924d8cee274322131a056563; production merge 9401a465bc1061f94ea4e7fa59893dedb892f4bd.
- Merge tree 98abdb0165c1018e44a7b1d66b8e81d5cdfc8cf2 exactly matches the prepared integration.
- Separate Soul and Video releases are retained. Only the shared status JSON conflicted; all tested Mood application assets remain byte-identical to 6e6d406.
- Root cause: the newer photobooth excluded is-result-view, sending processing/results back to the older green dialog. Global hidden styling also removed the wait-note footprint.
- Desktop retains the approved large shell, artwork, overlay title, branding and close position throughout.
- Phone retains the approved compact artwork/framing and measures the editor height for the result workspace.
- Reserve result control rows, asynchronous price line and the delayed 45-second note from the start.
- Make another retains the original source and requires explicit Generate. Remove photo is visibly labelled, separate from the window close control.
- Models, provider/Worker, prompts, image assets, prices, credits, checkout and existing credit offers are untouched.
- Files: explore-moods-photobooth.css, explore-moods-nav.css, explore-moods.js, moods.html; existing Explore browser/unit tests and CI.
- Node: 16 approved Image, Mood handoff/reference tests PASS after both integrations; syntax, whitespace and work-record validation PASS.
- Exact 6e6d406 Explore CI PASS: all 22 scenarios including 17-Mood phone/desktop catalogue, 320px, waiting/preparation/failure/saving/result, repeat/removal, fixed bounds and virtual 45-second no-shift feedback.
- Native mobile and app-discovery browser checks PASS at 320/390/768px in that same workflow.
- Receipt: https://github.com/parallelvisionberlin/parallelvisionberlin.github.io/actions/runs/42298450805 (job 128169691714).
- Exact 6e6d406 approved Image UI CI PASS: https://github.com/parallelvisionberlin/parallelvisionberlin.github.io/actions/runs/42298450871 (job 128169692032).
- Earlier exact 8142100 Explore/browser/static build passed; screenshots inspected and source unchanged in the scoped Mood assets.
- Independent renderer: desktop 1000x840.328px through generation/result/repeat/removal. Phone 350x593.641px at 390x844 before/during generation and after source removal.
- Existing unrelated trial fixture still rejects /api/customer/mood-offer-event; this predates the task. No assertion or gate was weakened.
- Production is NOT yet verified: exact Cloudflare app check 128173023297 for merge 9401a46 is in_progress, started 2026-11-06T21:46:11Z.
- Project/deployment: pvlab-studio / 07bab2ba-ab7b-492e-b464-d45d0218306e.
- One actual public pvlab.studio/moods read while building still served the old photobooth v=20261104-overlay-a3 and old nav CSS; stableFlow is absent.
- Expected new public CSS versions: explore-moods-photobooth.css and explore-moods-nav.css v=20261106-stable-flow1. Explore JS adds stableFlow=20261106-1.
- Direct executor HTML/CSS reads return HTTP403; browser raw CSS navigation is client-blocked. Use the documented Cloudflare plus browser DOM/CSSOM fallback, and keep byte comparison distinct from rendered evidence.
- Cloudflare dashboard is signed out; no login or second deployment was started while the normal build is pending.
- No paid generation, real payment or customer mutation. Browser/API jobs and test photos are synthetic/public fixtures; no real signed-in generation journey is claimed.
- NEXT: poll the same exact Cloudflare app check at 45-60s intervals; after success refresh Mood Atlas once and inspect new versions, shared frame and hidden-note reserved styling.
- Do not rebuild this flow or repeat passing browser/provider checks. Only production publication/render verification remains.

## Approved option A: no header bar / 2026-11-04

- Owner approved option A from Dreamcore modal: two clean header options.png (libfile_b7ed24d4a4548191aa6cd5363831c600).
- Explicitly supersedes the earlier solid-header/54px image inset: artwork begins at the card's top edge and fills the whole media area behind the logo/X.
- Top fade only 20% black at the edge to transparent at 50px. No opaque top band, no reserved image gap.
- Preserve card dimensions, original images, overlay title, upload target and Generate. Mobile editor only.
- Approved Image contract passed 5/5; PR #829 head 7678b487ef58b348b4205da25b1cb9b11bd86fda passed Explore Generate (job 126515770505), catalogue coverage of all 17 Moods with no header gap, unit and static checks.
- Merged 4ac9c5ec6eb882c7c07dfcd02ae62315d78b1489. Cloudflare Pages deployment 1b0a5a06-5ced-439b-a6e4-1ddec9af33ca succeeded.
- Actual pvlab.studio/moods rendered in a 390x844 browser iframe: Dreamcore photo top gap 0px; image/media heights both 273.4375px; computed top gradient rgba(0,0,0,.2) to transparent at 50px. Screenshot inspected: photo behind logo, no solid header bar.
- Production CSS URL version 20261104-overlay-a3 verified in DOM. Direct byte verification remains unavailable in executor; this is hosting and rendered production evidence.
- No real generation, payment, account mutation or tracking event submitted. Physical iPhone Safari is not independently verified. Release complete.

## Mobile Mood fade and framing follow-up / 2026-11-04

- Owner's iPhone screenshots show remaining Fashion Editorial and Midnight Reverie crops and excess footer space.
- Preserve approved modal/button/upload sizing and title overlay. Extend photo behind the existing logo area with a top black fade, replacing its hard edge without growing the card.
- Midnight framing corrected and Fashion Editorial receives its own top crop. Remove the unused 14px footer reservation; live credit notes remain visible.
- Reviewed 390x844 editor with decoded Fashion Editorial and Midnight originals; face framing clear and top boundary softened. Previous 17-Mood and 320/390px fit, title-overlay and submission tests retained.
- PR #827 head 91884394994807a2b722e17981066cca00a51b34 passed Explore Generate (job 126475020727), approved Image, static validation, units and Motion Effects.
- Merged dff7a9b2883caa264808ccaf2dcdd8fe394dafce. Production Cloudflare Pages deployment 0b26ac49-ad66-4284-b963-44451edf19aa succeeded.
- pvlab.studio/moods serves photobooth CSS version 20261104-mobile-fade2; browser CSSOM confirms the 54px-to-82px top fade, Fashion Editorial crop and removed footer reservation.
- No real payment, provider generation or customer mutation performed. Physical iPhone Safari appearance is not independently verified. Release complete.

## Mobile Mood framing / 2026-11-04

- Approved reference: Taller Generate button in PV LAB.png, libfile_fadd78993d808191934f69622a576840.
- Baseline main b06571f3f3238aaa510f12a949997380ecf20a63.
- Mobile only: photographic banner about 20% taller; title remains over the image; original Mood assets retained.
- Individual face-safe framing for Polaroid 600, Berlin Rave, Fisheye 2000, Synthetic Romance and Midnight Reverie.
- Comfortable upload target retained (150–180px); Generate 60px / 16px type, 54px on shorter screens.
- Decorative mobile Browse/Generate arrows removed to match approved mockup.
- No generation, billing, account, desktop, or result-state behavior changed.
- Approved Image contract passed 5/5; Mood handoff/reference tests 11/11. Exact-head Explore Generate job 126468328639 passed (all scenarios, 17-Mood catalogue, 320/390px and desktop).
- Existing Explore test fixtures now stub the already-shipped offer diagnostic and public currency endpoints; no live requests or billing changes.
- PR #826 merged as 260438d06c6b134e3831dc6ad032df67bf932eb7; Cloudflare Pages success, deployment 9b84a90b-c095-4bbe-83d2-dddd780797d0.
- Production pvlab.studio/moods loads explore-moods-photobooth.css?v=20261104-mobile-framing1; browser CSSOM confirms new mobile banner, button and crop rules. Live Fisheye editor opens.
- Mobile 390x844 local browser screenshots inspected for Fisheye, Berlin Rave and Polaroid: visible faces, overlay titles, large upload area and Generate. CI also verifies 320px fits without overflow/scroll.
- Direct HTTP byte comparison unavailable (HTTP 403 in executor); production browser stylesheet evidence is separate from exact-byte verification.
- Existing unrelated broad CI failures include Video canvas dimensions, gallery fixture width access, missing readFileSync and stale UI assertions. No gates weakened.
- No real payment, provider generation, customer mutation, or new tracking event submitted. Release complete; no further implementation action pending.

## Commercial funnel instrumenting / 2026-11-03 (draft PR)

- Objective: after 65 new accounts and 59 image-generating accounts but only 1 checkout in the 1–3 Nov cohort, measure the missing offer impression-to-click step. Meta attributed 26 registrations but has no per-customer join, so historical ad attribution cannot be reconstructed.
- Do not alter prices, 40-credit grant, paid generation, Meta campaign status, approved Mood design, Stripe fulfillment, or customer balances. Do not run a real payment.
- Isolated branch: `audit/pvlab-mood-offer-funnel-20261103` based on main. Changes are not production evidence.
- Add authentication-bound, first-party `offer_viewed`, `offer_clicked` and `repeat_clicked` events for completed Mood image results, distinguishing a visible 3-euro offer from a funded user choosing Make another. Deduplicate per customer/event. No prompts, photos, emails, ad identifiers or card details are saved.
- Existing `lab_generation_finance` remains authoritative for completed images and `lab_checkout_attempts` / Stripe for checkout and payment.
- New migration `0059-mood-offer-funnel.sql`; daily cleanup of events older than 90 days. Privacy policy updated for this limited account-level diagnostic.
- Paths: `lab-worker/mood-offer-funnel.mjs`, `worker.mjs`, migration, `schema.sql`, `lab/app-mood-generation.js`, `lab/explore-moods.js`, `lab/moods.html`, deployment workflow, privacy notice, scoped Node test and GitHub test workflow.
- Next: verify dedicated CI and regression suites, inspect release evidence, then publish only after checks. No real 3-euro payment is authorized; a customer-controlled checkout remains separately untested.

## Approved exhausted-credit offer / 2026-11-03

- Alejandro approved the desktop/mobile mockup and requested canonical logo + implementation after credits run out.
- Reference: PV LAB Berlin Rave Credit Offer.png, Library libfile_908ab5734d3c81919339ec564dc41983.
- Baseline: main d979a24dd06bf8b0c14ecff27267bbca4669c589; isolated branch feat/mood-credit-offer-20261103.
- Offer appears only for a completed Mood result with fresh verified insufficient balance and existing billing/review guards.
- Canonical branding/pvlab-wordmark-bold.svg, retained generated photo, desktop side-by-side offer, stacked phone view.
- Headline uses floor(300 / completed quote creditCost), with explicit Mood and 1K resolution. At 25 credits this means 12 images; the 20-credit browser fixture must say 15.
- One-time EUR3/300-credit pack, no subscription, one primary Get 300 credits action and View all plans.
- Existing account pack focus in a separate tab preserves the local original/result; return refreshes balance without generating.
- No provider, generation, free-credit policy, billing, wallet, pricing or other Studio changes.
- Files: moods.html, explore-moods.js, new mood-credit-offer.css, existing Berlin Rave signup browser test, this checkpoint.
- Local: JavaScript syntax, whitespace and approved Image UI contract 5/5 passed.
- Extended existing synthetic signup/purchase-return test to 320/390/1440px, canonical logo, dynamic count, no horizontal overflow and responsive layout.
- Reviewed head: 1aa2226842c2b9951f377ec4a63e116eb08c6dc6. PR #802 merged as 8cfc749fea2c517cde66fea0aa5e540c34911e3d.
- Exact-head PASS: signup/purchase-return workflow 41557239296 (320/390/1440px), Explore Generate 41557239895, approved Image 41557239344, image references 41557239812, static and Motion Effects.
- Downloaded exact-head artifact 13194254064 and reviewed actual phone/desktop captures. Blank canvas is the transparent synthetic output fixture, not a failed real image. Removed shared mobile poster duplication; offer fits phone and retains scroll on short screens.
- Broader CI remains red in unchanged tests: missing readFileSync, old Moods/ZenCreator copy, Image Studio account funding-preview timeout :249, gallery video dimensions fixture, and public Video canvas expectations. No test gate weakened.
- Production Cloudflare Pages exact-merge success check 125660391120; deployment 1023499f-5b77-4604-8e43-8c1d0bfcb696 for 8cfc749 confirmed Deployed successfully in GitHub's Cloudflare app check.
- Public pvlab.studio/moods DOM includes new pack markup, canonical logo source, mood-credit-offer.css?v=20261103-1 and explore-moods.js creditOffer=20261103-1.
- Direct production CSS SHA-256 exactly matches reviewed file: 2903df3fbe201d2bc109f706362682ecb5744c31902d4defd4258a338a570683.
- Normal public Mood editor still opens correctly; conditional exhausted state visually verified in synthetic browser captures. Fresh real exhausted-customer/Stripe flow not performed. Raw production JS navigation blocked by browser client; do not claim a separate raw JS byte comparison.
- Release complete. Next: observe actual pack clicks/checkouts and independent customer purchases through Ads PV Lab; no further release task pending.
- No real payment, paid generation or production credit mutation used. Synthetic test success is separate from real OAuth/Stripe completion.

## Approved payment flow implementation, 2026-11-02

- Alejandro approved the visual flow and explicitly requested implementation.
- This supersedes the earlier audit recommendation to preserve a single-image limit.
- Keep the existing 40-credit grant once, permit all remaining credits on regular images.
- Preserve anti-abuse holds, legacy pause, paid balances, vouchers, atomic debits and refunds.
- Campaign copy: Your first image is free. No misleading temporarily paused message.
- Completed result shows verified remaining credits. Make another reopens the editor when funded.
- If insufficient, Make another opens account?pack=topup3#balance in another tab.
- Offer the existing 300-credit one-time pack beside the result, using existing local-currency estimates.
- Original photo/result remain in the Mood tab; returning refreshes balance without generating.
- Account focuses the existing €3 pack; only explicit purchase invokes existing Checkout.
- Minimal UI changes preserve approved Mood images, photobooth, Studio deck and Clerk.
- Candidate based on main e24644a3ed2317e39c9b9ac25a55370758d29fe7.
- Release complete: PR #795, reviewed head 553ab8475d5c8a4465412844ce0cb7c118894eac,
  merged source 09c5fa07f3e5f2c5987f0bb865e855555c091d04.
- Exact-head CI PASS: trial 41464305081, account 41464305407, Mood generation 41464304793,
  approved Image contract 41464305140 and Worker integration/video-upscale 41464305105.
- Reviewed result and focused-pack screenshots at 390px/1440px; 320px account assertions pass.
- Existing unrelated broad-suite failures remain, including stale Moods/ZenCreator assertions and media/UI fixtures.
- Cloudflare Pages app check 125343696721 succeeded for the merged source, project pvlab-studio.
- Release verifier LIVE_VERIFIED for lab.js v20261101-wardrobe1;
  SHA-256 19308b2eadf108da8b915025fe9d13de87e54892e315b2c21aa99daf8e5dabd7.
- Direct production JS/CSS bytes match reviewed explore-moods, app-mood-generation, account and wallet sources.
- Live public Berlin Rave modal displays the approved first-image-free copy and retains its original layout.
- Worker deployment 41464815159 PASS; version pv-lab-2026-11-02-image-credit-balance,
  deployment e787b63c-b73e-466b-add7-fe3480f95176, migration 0056 applied remotely.
- Read-only production audit PASS: flags, cohort cutoff, legacy pause, image-balance guards,
  nonnegative/reconciled balances, exact/unique welcome grants and failed-job refunds.
- No real Stripe purchase or provider generation performed. Fresh real OAuth/payment completion remains untested;
  synthetic new/returning signup, repeated generation, pack-tab and purchase-return checks are separate evidence.
- No implementation or release task remains pending. Keep this approved policy unless Alejandro changes it.
- All browser transactions are synthetic. No real payment or provider generation is authorized for QA.
- Eva's historical €10 test remains excluded from independent customer sales claims.

## Berlin Rave conversion audit, 2026-11-02

- Read-only product audit requested by Alejandro. Reviewed main `0e0935fac406e04d064c837c8bccf82e3d94c196`; no product or campaign settings changed.
- Commercial reporting correction: Eva, Alejandro's girlfriend, made the sole historical €10 purchase as a test. Exclude that transaction from independent customer sales and conversion claims. Do not repeat the dashboard's one-paying-customer headline as commercial traction.
- Live campaign URL opens the intended Berlin Rave modal directly. A public existing preview file was selected successfully; selected photo and a verified 25-credit quote appeared. The browser had an existing authenticated session, so no Generate action, new account or payment was submitted.
- Current source's new/returning customer signup flow passes CI at 390px and 1440px (job 125235668001): original photo, selected Mood and campaign URL retained; one explicit mocked generation. This is synthetic signup/provider evidence, not a fresh live OAuth completion or image-quality review.
- Confirmed conversion friction in source: landing advertises 40 credits rather than clearly describing one complimentary image; after a used trial, the generic TRIAL_PAUSED copy says complimentary generations are temporarily paused. That can suggest service unavailability instead of a completed trial.
- Completed result exposes Download, Open in Studio and Make another. A repeat attempt reaches Add credits in a new account/balance tab; the existing €3 one-time pack is not offered directly beside the first result.
- Recommendation for owner review: preserve the first result/photo; explain that the free image is used; offer the existing €3/300-credit pack in context, with the final local amount confirmed in Checkout. Preserve single-image trial, residual balances and existing payment safeguards.
- Berlin Rave has demonstrated acquisition/use, but no independent customer purchase has established it as the best paid-conversion route. Compare first purchases/activated users against a practical Fashion/Editorial flow before choosing a winner.
- Audit complete. Product copy, purchase presentation, event tracking changes and ad budgets remain separate implementation decisions.

## Moods CI closeout, 2026-10-24

- Objective: close the two inherited Mood-related failures left after published Video #506.
- Source baseline: current main `44ed961f8badb8b49ed1e0083f20233239a82d29`.
- Existing maintenance #482 already contains the targeted fixture repairs, but remains open and conflicting with later main. Reuse only the three relevant tests; do not integrate its unrelated product changes.
- Product files, approved designs/artwork, navigation, scroll behavior, authentication, models, credits and prices remain byte-identical to baseline.
- `tests/lab-mood-nav-browser.mjs`: extracted Explore header retains its actual body classes, including `mc-explore-page`, so page-scoped styles apply. All twelve-breakpoint overflow/alignment assertions remain.
- `tests/lab-mobile-mood-entry.mjs`: synthetic boot completion removes `lab-booting`; expect composer/Generate inside viewport rather than arbitrary 250px scroll. Keyboard, readable prompt, header, desktop geometry and overflow assertions remain.
- `tests/lab-first-image-instant-browser.mjs`: backdrop parity uses a returning customer without a zero-credit overlay; zero-credit customers remain separately tested with the approved notice directly below the masthead and an operable dismiss action. Pixel tolerances and price/submission/privacy checks remain.
- Local browser suites PASS: mobile Mood entry + desktop welcome; shared masthead at twelve widths; full first-image quote/generation fixture with all four roles.
- Mandatory Image contract + Inspiration tests: 18/18 PASS. Customer image quote guards: 9/9 PASS. Syntax and whitespace checks PASS.
- Browser runtime: existing local Chromium adapter; final GitHub pinned-runtime CI is still required. No passing source is relabelled as paid-provider or real-account verification.
- No skipped assertions, forced clicks, longer timeouts, workflow/protection edits, paid generations, purchases or credit grants.
- Exact tested bytes are copied from #482; only this existing scoped checkpoint is additionally updated.
- Publication of Video is already complete and unchanged; these are test-maintenance commits.
- Complete: [PR #511](https://github.com/parallelvisionberlin/parallelvisionberlin.github.io/pull/511) merged as `57eeed09ac86e1a30ca1f8433edeb7c71555ad75`, validated head `e050a3e07e6c5b9de0ecd58e834410282d39b691`.
- All nine exact-head PR workflows PASS, zero failed/pending: Mood Creator [40079697665](https://github.com/parallelvisionberlin/parallelvisionberlin.github.io/actions/runs/40079697665), first-image [40079697639](https://github.com/parallelvisionberlin/parallelvisionberlin.github.io/actions/runs/40079697639), full Video [40079697678](https://github.com/parallelvisionberlin/parallelvisionberlin.github.io/actions/runs/40079697678), public Studio visual/privacy [40079697668](https://github.com/parallelvisionberlin/parallelvisionberlin.github.io/actions/runs/40079697668), references, Lab, Image contract, Motion Effects and static validation.
- Application bytes still match baseline exactly; this maintenance has no user-facing production change. Video #506 remains the approved published design.
- No remaining work for these two inherited failures. #482 stays separate with its other changes and later-main conflicts; its wider scope is not silently merged here.

# PV LAB / Explore Moods generation and Image return
Updated: 2026-10-23

## Active checkpoint / 2026-10-23 Explore page background only
- Request: replace the green page background with neutral charcoal `#0D0D0F`.
- Baseline main: `7417ac9f2d1081b5150b339fe68528f5b4d0d852`.
- Neutralize page/discovery/collection backgrounds and hero veil RGB values.
- Preserve hero gradient positions and alpha values, photographic sources and carousel.
- Neutralize the lower Creator section background; preserve its photographs and controls.
- Keep lime buttons, accents, text, typography, layout, header and modal styles unchanged.
- No JavaScript, model, price, payment, provider, upload or account changes.
- Refresh only the two affected stylesheet URLs in `lab/moods.html`.
- Approved Image UI contract and unchanged non-color declarations checked locally.
- Published through PR #492, merge `a547605cc7f637b83f9dbae03ac2483e503cc1f1`.
- Cloudflare Pages pvlab-studio check `120562178681`: success for that exact merge.
- Actual https://pvlab.studio/moods inspected after release: body/collection rgb(13,13,15), neutral hero veil; both CSS URLs declare background=20261023-charcoal1.
- Lime action stays rgb(197,255,98); inspected page/hero/collection/button geometry matches the pre-change page.
- Approved Image UI and static checks pass. Overall CI is not all green: masthead :185 already fails identically on baseline 6dbb1cab; remaining broader browser suites were not claimed complete.
- No paid generation or signed-in customer test performed; actual mobile rendering was not independently inspected. Mobile CSS changes are color literals only.
- Background request complete. Further layout or button changes require a separate request.


## Active checkpoint / 2026-10-23 approved responsive photobooth
- Owner explicitly approved screenshot 1 for desktop and screenshots 2/3 for phone.
- Apply the design now, including normal release; no further design approval pending.
- Desktop: original selected-Mood artwork across the left, fading into charcoal.
- Desktop: Selected Mood/title on the left, large upload box on the right.
- Desktop: centered plus, light upload typography and white Generate with arrow.
- Phone: compact floating card with visible page perimeter, not a full-screen page.
- Phone: official outlined bold PV LAB wordmark in a separate dark header strip.
- Phone: original Mood image/title above a separate, generously sized plus upload box.
- Phone: white Generate, then Make it your own beneath.
- Use existing catalogue assets; do not generate or replace any Mood artwork.
- Explore Moods now requires a photo and sends an empty additional direction.
- Hidden compatibility textarea must never enable generation or leak stale instructions.
- Mood Creator, Image/Video editors and native app presentation are outside this change.
- Existing quote, account restrictions, one confirmed submission and result flow retained.
- Existing invalid-file overlay and valid-photo retention retained.
- Upload/remove/quote updates must not resize the editor card.
- Responsive geometry now comes from CSS rather than a captured inline editor height.
- Old mobile prompt/row dimensions are deliberately superseded by this approval.
- Result mode continues to use the existing result CSS and controls.
- New visual rules: lab/explore-moods-photobooth.css, loaded last in moods.html.
- HTML and controller preserve existing IDs and business logic entry points.
- Browser regression includes all 17 Moods at desktop and phone viewport widths.
- Browser regression retains guest sign-in, quote, blocked accounts and upload errors.
- Browser regression retains double-click protection, download and Studio handoff.
- Browser regression uses mocked accounts/providers; no paid live generations.
- Local approved Image UI and Mood flow source contracts: 13/13 passed.
- Local JavaScript syntax checks passed.
- Full source suite passed on branch 8397088; browser checks still required before merge.
- Desktop Night Flash preview inspected in the browser against approved screenshot 1.
- Upscaler browser timeout at openUpscaleOptions already exists on baseline 69d7d02.
- Its unchanged failure is outside Explore Moods; see baseline job 120351198402.
- Cloudflare exact merged-SHA success required before claiming production deployment.
- Verify the actual production dialog and stylesheet version after hosting succeeds.
- Initial release merged in PR #454 as d7b116245d25b00f93c59501f90291918525e612.
- Exact-SHA Cloudflare Pages check 120368659505 succeeded for pvlab-studio.
- Custom domain /moods inspected: new photobooth class, white Generate and hidden prompt.
- Production stylesheet version observed: explore-moods-photobooth.css?v=20261023-photobooth1.
- Official wordmark loaded on the custom domain; original Mood artwork retained.
- All 19 Explore browser scenarios, native widths and discovery handoffs passed on 898590e.
- Full source, approved Image UI, Creator browser, account and gallery checks passed there.
- Browser final review found an inherited mobile 24px Browse files rule; follow-up makes it 10px.
- Follow-up also crops Night Flash closer on phones, matching the approved reference.
- Browser checks use fixtures only; no live paid or signed-in customer generation performed.
- Direct shell custom-domain byte fetch is unavailable; publication uses CF plus browser DOM/CSS evidence.

## Approved experience
- Explore Moods is an independent, photographic discovery page.
- Its shared header links to Image, Video, Upscaler, Retouch and Fashion.
- My Moods retains its existing `mood-creator.html#my-moods` scroll.
- The seventeen gallery cards, original imagery, hero and presets are unchanged.
- The Image Studio draft (prompt, references, model and settings) is preserved
  across Explore Moods / My Moods navigation using same-tab private IndexedDB.

## Existing generation (live and tested)
- After a valid photo, Generate is immediately clickable.
- Credit price remains the exact server-bound quote, quietly outside the button.
- A single click asynchronously prepares photo, references and quote, then makes
  only one confirmed paid submission. Do not auto-retry an uncertain POST.
- Generation progress and its original image appear inside the selected Mood
  dialog without redirecting to Studio.
- The active result view temporarily hides the upload form, keeping the artwork
  full height and the result visible within the viewport.
- Completed results offer Download, Open in Studio and Make another.
- Make another returns to the same file/direction without an automatic charge.
- The backend/Worker credit checks, providers and archive stay unchanged.
- Screenshot-confirmed compact result revision: merged commit
  `d8da8e76b381d06be1aa8f9c1d8373b55116a193`.
- Live deployment verification: GitHub Action 38835967593, passed.

## 2026-10-16 upload feedback and no-layout-jump correction
- Oversize/invalid file uploads were rejected but their generic status appeared
  away from the upload target, and the upload thumbnail's separate Remove text
  added a layout row.
- The new upload overlay is inside the fixed-size dropzone: an explicit
  “Image too large”, exact size and “Maximum 20 MB” message, followed by
  Choose another photo and Dismiss. Not red, high contrast, keyboard accessible.
- Rejections happen before any upload, quote or paid generation.
- If replacing a previously valid photo with a rejected one, retain the valid
  file but block Generate until the error is dismissed or corrected.
- Replace the tiny Remove selected photo link with a charcoal/white × icon
  overlay on the uploaded thumbnail, with accessible label and hover title.
- Keep the editor modal's original height frozen from the empty state, before
  applying an input from a gallery drop; use its existing internal scroll
  when needed. The upload area itself stays 130px / 110px on mobile.
- The image uploader remains browser-local; no provider or Worker changes.
- Tests cover direct card drop, file picker rejection, no layout shift, icon,
  valid-photo preservation and zero paid submissions for invalid inputs.

## Relevant files
- lab/explore-moods.js, lab/explore-moods-editorial.css, lab/moods.html
- lab/explore-moods-nav.css, lab/mood-handoff.js
- lab/MOODS-FLOW-WORK-STATE.md, lab/README.md
- tests/lab-explore-generation.mjs, tests/lab-moods-inline-return.test.mjs
- All other Studio, provider, authentication and pricing files unchanged.

## Validation and deployment
- Upload feedback patch merged via PR #246; verified source commit
  `bd5a87db266aa5cb3e9f832b75316c9b12cd22a9`.
- GitHub Lab tests passed, and Playwright Explore Generate run
  `38837475487` passed all desktop/mobile and invalid-upload cases
  (including card-drop oversize), with zero real paid provider jobs.
- Production verifier `38837902255` passed at 2026-10-16 01:58 UTC,
  fetching the exact new HTML, JS and CSS from `https://pvlab.studio/moods`.
- Paid provider quality was not tested for this UI-only patch.
- Next action: ask user to refresh and verify upload, removal and dismissal
  in their own browser. No additional API, billing or provider deployment.

## 2026-10-16 photochemical Mood loading
- Replaced the narrow spinner strip with a full-width darkroom / latent-exposure
  animation inside the existing result frame. The Mood poster and dialog
  geometry remain unchanged. No synthetic image previews or fake percentages.
- Components: `lab/moods.html`, `lab/explore-moods-nav.css`,
  `lab/explore-moods.js`; no provider, billing or API changes.
- Existing verified queued/running/saving messages remain in the aria-live
  status. A failed or uncertain submission freezes motion and directs the user
  to Image History. Reduced-motion preferences disable animations.
- A completed image softly resolves into view; no new network assets.
- PR #255 merged into main as `a0d95d30c75e2c4d887c2d9494f1105232bc6604`.
  Cloudflare Pages reports a successful deployment for that commit.
- PR checks: Explore Generate browser run `38914382444` and Lab tests
  `38914382440` passed. Covers desktop/mobile sizing, errors and one paid
  request per click with mocked backend.
- Two unrelated Image Studio/Soul browser suites also failed on the baseline
  main commit `69af2df591ea1d927214ce0d2ecbfb086361333c`; not changed here.
- Direct visual verification on pvlab.studio could not be completed from this
  environment. Next: refresh `https://pvlab.studio/moods` and confirm the
  animation's look on desktop/mobile before further polish.

## 2026-10-16 Living Light refinement
- User verified the first photochemical loader across Hong Kong Nights, but
  found its central rectangle too static. Shared visual refined for all Moods.
- New Living Light is a full-frame animated silver/emerald lightfield with
  moving ribbons, abstract photographic refractions and restrained grain.
- Editorial copy cycles: “MAKING THE IMPOSSIBLE VISIBLE”, “LIGHT BECOMES FORM”,
  “THE UNEXPECTED TAKES SHAPE”. It is not a simulated progress estimate.
- “ALMOST READY” appears only on backend `saving` or confirmed `completed`,
  followed by a short 600ms final reveal. Real queued/running/saving text remains
  accessible. Error state freezes visual and directs to Image History.
- Reduced motion supported. No new network assets, AI jobs, pricing changes or
  changes to the left Mood photograph/modal geometry.
- PR #256 merged as `2cb7c38a60980f042efbbf14847ec9c1354a81ec`.
- Focused Explore Generate browser, Mood unit and static checks passed on
  premerge head `7bd0c2008c10a161f7b4791da40da4d8f7d93c94`. Visual
  screenshots reviewed from CI. Mocked jobs, no real provider charge.
- Existing Image references/Video Studio browser failures were already present
  on main before this task and are unrelated to Mood loader code.
- Cloudflare Pages reported deployment SUCCESS for merge commit
  `2cb7c38a60980f042efbbf14847ec9c1354a81ec` on 2026-10-16 at
  14:54 UTC. This verifies publication, not a direct visual browser check.
- Next: refresh `https://pvlab.studio/moods` and evaluate motion with the
  real Mood photograph on both desktop and mobile.

## 2026-10-16 neutral Mood loader and long-wait feedback
- User screenshot of Synthetic Romance showed an emerald-tinted loader and
  about two minutes of real waiting. This observation is not an SLA.
- Refined the shared lightfield to neutral graphite/silver/pearl, removed radar
  arcs and scanline pattern, preserved actual Mood photograph and modal layout.
- At 45 seconds AFTER a confirmed paid job, show an honest optional-exit note:
  users can close the dialog and follow the existing job in Image History.
  The note never appears during quote preparation or after completion/failure.
- No change to credits, prices, provider, prompt, generation, output or retry.
  No paid job was run as part of the patch.
- Source: `lab/explore-moods-nav.css`, `lab/moods.html`,
  `lab/explore-moods.js`. Validation:
  `tests/lab-explore-generation.mjs`,
  `tests/lab-moods-inline-return.test.mjs`.
- PR #259 merged to main at `3e5cc75ba709b473c84b8f5f50f321ff6db1b85e`.
  Focused PR Explore Generate run `38921938643`, Lab tests
  `38921938887`, static validation all passed on branch head
  `517a9639ba6c231d219e9a433e817f21ba439a36`.
- Two unrelated pre-existing image references and video browser suites still
  fail. Do not claim every repository test passes.
- Latency source review: Mood defaults to Seedream 5.0 Pro, with 3 server-side
  Synthetic Romance references. Frontend polls every 4 seconds; backend
  limits Spicy status checks to at least 8 seconds. No real production trace
  was available to isolate the provider-versus-archive latency precisely.
  Do not promise a generation speedup from this UI change.
- For a future optional Fast mode, compare Seedream Flash against Pro on the
  same Moods, with separate timing and image-quality evaluation and explicit
  product/pricing approval before switching models.
- Cloudflare Pages confirmed SUCCESS for UI merge commit
  `3e5cc75ba709b473c84b8f5f50f321ff6db1b85e`
  on 2026-10-16 at 15:15:29 UTC. The later documentation-only deployment is
  independent. Browser tests were mocked; no new paid generation was run.
- Next: user refreshes `https://pvlab.studio/moods` and evaluates Silver
  Darkroom on Synthetic Romance and another Mood. Quality/latency A/B is
  separate and requires authorization for real paid comparisons.

## 2026-10-16 Seedream 2K and private delivery optimization
- Public Explore Moods remains a single Seedream Pro experience. All Moods now
  quote and request 2K, with server-bound 2K credit pricing before submission.
- Seedream Pro EDIT always sends `enable_thinking:true`. The text-only model
  keeps its documented schema. No Mood instruction or reference was shortened.
- Exact SHA-256 reference bytes are reused from owner/API-key-scoped Spicy file
  tickets while verified and valid; revoked references can be re-staged once
  before the paid submission. New D1 migration: 0022-mood-delivery.sql.
- During a real provider `saving` state, the existing authenticated customer
  may preview the completed provider image via a private bounded Worker proxy,
  without exposing provider URLs. Archiving remains in private R2, with Gallery
  actions unlocked only upon completion. Hong Kong film-finish results never
  expose unprocessed previews.
- Signed per-task Spicy v2 webhook callback validates a raw HMAC and bound task,
  and archives asynchronously. **Webhook activation is pending the real account
  SPICY_WEBHOOK_SECRET in Cloudflare**; polling works as a fallback until then.
- Added private owner-scoped per-job timing: preflight, quote, submission,
  provider completion, preview and R2 archival. No extra paid tests were run.
- Files: `lab/app-mood-generation.js`, `lab/explore-moods.js`,
  `lab/moods.html`, `lab-worker/worker.mjs`,
  `lab-worker/spicy-webhook.mjs`, `lab-worker/wrangler.toml`,
  `lab-worker/migrations/0022-mood-delivery.sql`, `lab-worker/schema.sql`,
  deploy workflow, and focused tests.
- PR #265 merged as `2aa9625d66122af06a779379624e832ad569619d`.
  Cloudflare Worker run `38937028417` passed with health verification and
  migration; Pages also reports success on the same UI commit.
- Isolated Mood browser tests and new callback/cache tests passed. Broader repo
  suites have existing Studio version-selector assertions unrelated to Moods;
  do not report every CI job as passing.
- Next: install the exact Spicy Webhook signing secret in Cloudflare Worker,
  then use future ordinary paid Mood generations to measure time to preview.
  Never claim sub-minute rendering without measured data.

## 2026-10-16 Completion callbacks with no additional key
- Verified Cloudflare Worker account (via authorized Cloudflare API): existing
  `LAB_SECRET` and `LAB_CUSTOMER_SPICY_API_KEY` are present;
  `SPICY_WEBHOOK_SECRET` is absent. No secret value read or exposed.
- Replaced the missing native signature dependency with a private per-quote
  HMAC wake-up URL derived from the EXISTING `LAB_SECRET`.
- SpicyAPI requires `callBackUrl` be *identical* for quote and paid createTask.
  The callback quote UUID and token are generated before pricing, persisted
  unchanged in the quote payload, and used for exactly one paid submission.
- Incoming callback content is ignored, even if forged; token validation
  only triggers the existing server-authenticated `recordInfo` check.
  Fallback 8-second polling remains enabled; no duplicate billed job.
- Tests cover invalid URL tokens, tampered body, exact quote/submit payload,
  callback replay, real provider completion and no second paid submission.
- PR #268 merged as `cba2702f24b84576560921c0c5d2b43dd22cf69b`.
  Existing unrelated Studio fastload assertion still fails; new tests pass.
- Worker deployment run `38940647626` completed SUCCESS. Its syntax,
  deploy and production health steps all passed, verifying Worker version
  `pv-lab-2026-10-16.3-spicy-mood-wakeup`. No real paid generation was run.
  Future natural completions will validate callback delivery end-to-end.
- No changes required in SpicyAPI or Cloudflare dashboards.

## 2026-10-18 Photobooth first-result speed default
- Explore Moods web modal and native mobile Moods now request Seedream 1K (previously 2K) through the shared `app-mood-generation.js` prepare and server-bound quote.
- Regular Studio retains explicit 1K/2K selection and existing Mood handoff defaults; no model, reference, identity, style, pricing math or paid submission logic changed.
- Refresh both Photobooth module imports, assert the quote resolution in the Explore Moods browser test and the private delivery unit test.
- Resolution may improve provider latency but per-job results remain variable; production measurements should confirm any improvement.

## 2026-10-19 Hong Kong Nights provider parameter rollback
- Root cause verified against production Cloudflare D1, not only synthetic mocks: Seedream 5 Pro Edit completed multiple Hong Kong Nights 1K jobs on 2026-10-18; two owner jobs at 21:44 and 21:46 UTC had one Base image and NO explicit `enable_thinking` property in their stored vendor quote payloads.
- Historical commit `dde2a29e8983` at 22:27 UTC changed the existing conditional to send `enable_thinking:false` specifically for Hong Kong Nights. SpicyAPI rejected the combination with a provider preflight error.
- Revert exactly that parameter behavior to the preceding successful source (`d6021026f43d`): leave `enable_thinking` omitted for Hong Kong Nights Edit; other Seedream Edit Moods still explicitly send true. Preserve explicit 1K and 2K values and the existing model, curated/user references, prompt, film finish, pricing, paid submit, history and customer data.
- Targeted unit regression verifies stored vendor quote model, 1K resolution, one Base image, original Hong Kong prompt, and lack of `enable_thinking`. Spicy Mood delivery test rejects the accidental false override.
- Production D1 read-only check on 2026-10-19: no failed Hong Kong Nights job, no generation-debit/refund ledger entries on that date, and zero uncertain jobs; the screenshot rejection likely happened during pricing, before a job was created. This is not proof of a specific Spicy provider invoice.
- Worker version advances to `pv-lab-2026-10-19.1-hongkong-spicy-compat` solely for production health verification. No schema migration, UI redesign, provider migration, altered pricing or new paid generation.
- Next: pass focused and complete Worker tests, merge with existing deployment process, verify the exact production health version; actual post-fix image quality still requires an explicitly authorized paid generation.

## 2026-10-19 Hong Kong Nights controlled atmosphere and V8 finishing
- Baseline 200c21a087960f772e1d7420c6ef422686ffb6d2. Existing Base-first identity, 0 default finish and SpicyAPI/Seedream Pro 1K/2K compatibility remain unchanged.
- Refined the Mood toward authentic warm skin against emerald-petrol depth, real source-scattered humidity, nocturnal longing and sensual restraint. Conditional art direction routes a fashion portrait, street/transit, room/interior or dry/daylight through the visible Base, without classifier or additional paid calls. No new fog, neon, rain or grain.
- V8 retains V3's scene-bound emitter masking and 35mm print curve, reducing only blanket softness by more than half. V3/V6 remain explicit A/B and rollback renderers. Render revision 8 separates new output cache from past film derivatives. Manual sliders remain 0-100 and off by default.
- Three controlled non-paid Cloudflare Images optical A/B sheets (portrait, interior, street) compare original/V3/V8. These DO NOT replace paid AI generation comparison or user assessment of final image quality.
- No provider route, authorization, customer credit, prompt reference, gallery or unrelated Mood changes. Branch tests, deployment and visual review pending.

## 2026-10-20 Hong Kong Nights: one reference-led look
- Hide the three Photo direction pills in Studio and Explore Moods, preserving existing original/deep-green/slow-shutter IDs and past jobs. New and reused generations start with canonical original. No changes to the film renderer, 35mm slider defaults (0), Seedream/SpicyAPI, quote or debit logic.
- Derive the one primary optical recipe from user supplied reference frames #4 green city/taxi (humid lights), #5 wet street (pavement and tungsten), #6 green-gold smoker in restaurant (skin/light), #7 tunnel (fluorescent spatial falloff). Remaining uploaded imagery secondary for black intervals, ruby accents and texture. These are interpreted as lighting descriptions only, not invisible photos that could overwrite the source image; prior auto staging was a known cause of loss of scene fidelity.
- A Base source must preserve identity and geometry but may shift credible exterior ambient exposure, introduce plausible outdoor dampness, and disperse existing practical light to produce more sensual humid night atmosphere. Interior floors stay dry; 35mm grain stays embedded in the model's photographic character, never artificial speckled overlay. User text still has priority. Three portrait/interior/street contexts require validation, and real visual success remains unverified without an actual generation.


## 2026-10-22 selected Mood mobile micro-spacing
- User's iPhone screenshot: reduce the oversized optional prompt hint and field, enlarge the photograph drop target only a little. Preserve the existing photo-matte, title, Generate action and overall aesthetic.
- Branch `fix/mobile-mood-fields-20261022`, baseline main `392fbb40748bb5f57f77c0c1527e54f18f1869ff`.
- In `lab/explore-moods-photo-matte-mobile.css` (600px and under), standard dropzone increases 106 to 114px, short-display exception 85 to 89px, textarea height 53 to 50px with compact internal padding and line spacing. Hint only goes 16 to 15px; entered text stays 16px to avoid iOS Safari input focus zoom.
- `lab/moods.html` busts the modal stylesheet URL. `tests/lab-explore-generation.mjs` asserts the phone/small dimensions, hint size, entered text size and existing fit/no-overlap requirements. No desktop, artwork, copy, Mood logic, prices, authentication, payments, models or Worker changes.
- Verify the Explore Generation browser check, PR checks and Cloudflare Pages commit/check + actual `pvlab.studio/moods` stylesheet before calling the result live.



## 2026-11-27 consolidated generation recovery, PR #1249
- Canonical branch: fix/mood-preparation-network-recovery. Recovered e6d1992 unchanged and merged main 935d12df without conflicts or overwriting the Soul ID auth release.
- Confirmed 150s job creation / 65s other API / 30s reference deadlines. A single rejected status or result read ended watchJob; quote/job identity was lost on reload or lost POST response.
- Added exact-quote authenticated GET recovery, persisted identifiers per account/Mood and bounded read-only retries. No POST replay, provider fallback, prompt/model/pricing/financial mutation changes.
- Reopening a Mood recovers its pending job/result. Completed output requires completed job plus nonempty image asset; source photo cannot enter the generated result path.
- 33 focused tests pass, including all registered Moods through actual prepare/submit logic; 17 focused Worker tests pass, covering financial safety and lookup isolation/expired quotes. Customer lookup preserves exact debit and ledger count.
- Added desktop/mobile browser cases for Dream Blur/Fallen Angel: lost submission, polling failure, asset interruption, slow job/reload and upload failure. Local Chromium absent and network download denied; GitHub runs the browser suite independently of older layout tests.
- Production and real paid generations remain pending. No credits/provider costs incurred in these checks. Browser session at pvlab.studio/moods is signed out.
- One guarded Worker workflow reuses existing Cloudflare deploy credentials, resource checks, --keep-vars and post-deploy settings equality; no migrations.


### 2026-12-05 | 90s Cinema V2 draft (not deployed)
- Baseline: `0fbfe32e5ae44c212dfb4e4e1c6f65ae1681d452`. Previous recipe: [moods.js](https://github.com/parallelvisionberlin/parallelvisionberlin.github.io/blob/0fbfe32e5ae44c212dfb4e4e1c6f65ae1681d452/lab/moods.js#L148-L161). Previous automatic style count zero. Display assets remain archived.
- Canonical V2 recipe/manifest: lab/cinema-90s.js. Exact owner-approved WebPs required (car first, apartment second); hash checks intentionally block missing/substituted assets. Both original binary files still need to be committed; confirm publication rights for the car photograph.
- Compatible reference engines append two optical Style sources after customer inputs; PV Still/Soul 2 uses canonical text only to retain its single source slot and trained character ID. No paid runs. No intended change to other Moods, pricing, credits or cancellation.
- Release blockers: exact images, existing and new unit/browser/mock tests, provider-bound payload verification, Worker-first deployment, Cloudflare production checks. Real photographic quality not verified.

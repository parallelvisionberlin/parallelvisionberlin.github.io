# PV LAB Studio: owner-approved interface safeguards

These instructions apply to all changes under `lab/`, in addition to the repository-level `AGENTS.md`.

## Publishing without duplicate work
- Follow `RELEASE-PROTOCOL.md`: select checks for the actual change, inspect the Cloudflare Pages app check, then verify production bytes and affected behavior. Do not use GitHub Pages workflow success as proof that pvlab.studio updated.
- Do not start login or a second deploy while the normal Cloudflare deployment is pending. Keep automated role tests separate from real signed-in production observation.

## Scope first
- Change only what the user requested. Do not "improve" copy, UI labels, Mood content, models, buttons, defaults, CSS, pricing or imagery as a side effect of an unrelated fix.
- Treat previously approved interface decisions as locked. If a requested fix truly requires changing one, explain the conflict and ask before changing it.
- Inspect the current code and the scoped work-state note before editing. Review the final diff for unrelated edits.

## Navigation icon rule (owner reaffirmed 2026-11-24)
- Never use decorative arrows in links, menus, buttons, cards or calls to action, on mobile or desktop. No Unicode arrow glyphs (including U+2197), emoji, CSS-generated arrows, or SVG substitutes for decoration. Use text-only actions. Keep existing meaningful navigation icons, functional back/carousel controls and disclosure indicators.
- Check shared account menus and Owner dashboard on iOS-size layouts; never allow native emoji rendering of navigation decorations.

## Approved Image prompt copy
- Empty Image input: `What do you imagine?`
- Base image: `What would you like to change?`
- References-only or Controlled Pose with references: `Describe the image you want to create...`
- Native optional direction: `Anything else? Add a direction (optional)`
- `lab/lab.js` function `syncImageComposer()` is the sole writer of the contextual prompt placeholder.
- `fitImageComposerPrompt()` owns only sizing. It must never change the prompt placeholder or rewrite the user's text.
- `image-editorial-deck.js` owns only presentation state. Clearing a long prompt must restore compact empty dimensions; attached photos keep their reference strip. Do not reintroduce an unconditional sticky expanded state.
- Preserve the approved two-row long-prompt deck, compact empty deck, toolbar, Generate action, Mood and image reference controls.

## Required verification
- Run `node --test tests/lab-approved-image-ui-contract.test.mjs` before proposing UI changes, even when an unrelated change touches Image Studio.
- The GitHub Actions workflow `PV LAB approved Image UI contract` runs for every PR and every push to `main`. Never bypass, delete, or weaken the contract just to make a change pass.
- When the Image deck itself changes, also run the relevant Playwright tests: `tests/lab-image-prompt-paste-ui.mjs`, `tests/lab-first-image-instant-browser.mjs`, and `tests/lab-studio-layout-ui.mjs`.
- Treat changes to locked wording or sizing as requiring specific, explicit user approval and corresponding test changes. A failing unrelated suite is not permission to weaken this check.
- Verify merged source, actual hosting deployment, and signed-in behavior separately. A GitHub merge by itself does not prove the live site updated.

## Shared Image deck, including Soul
- The normal web Image deck is the locked design for every Image engine, including PV Soul Pro and Higgsfield Soul. Model selection may change available controls, never introduce another shell, grid, prompt sizing or Generate placement.
- Owner-approved 2026-11-11 exception: web PV Still uses one square Character tile beside Generate, slightly shorter than Generate. It replaces both the long identity button and the left person shortcut; selected identities fill it with their private portrait. Other models retain their toolbar character control. Source uploads stay in the existing +/reference strip. Preserve original picker handlers, model restrictions, native layout, pricing and provider logic.
- The `is-pv-soul` and `has-character-picker` legacy layout classes are native-only. Web Soul must use the normal `pv-editorial-deck` rules.
- Lock the outer web Image deck across all models: one shared 1064px desktop width, the same horizontal bounds and bottom anchor, and the same Generate position. PV Still's Character tile changes only the internal controls, never the frame width. References and long prompts may grow upward. Run `tests/lab-soul-deck-parity-ui.mjs` with the three existing Image browser suites when changing this contract.

## Desktop Inspiration geometry, owner correction 2026-11-15

- Desktop heading and cards must stay fixed while prompt text/references change. The old measured desktop lift is superseded; the existing phone adjustment remains mobile-only.
- Preserve the approved taller single row: grow cards upward into spare heading space while keeping the original bottom edge and 24px heading gap. Do not add rows or extend cards downward.
- Public, new, returning and owner Inspiration share the approved Chrome backdrop, heading/card spacing and1064px deck. Preserve the visually hidden credit-row layout slot even when owner status hides it.
- Current verification and release: IMAGE-PROMPT-WORK-STATE.md, canonical record image-prompt-deck-clearance.

## Upscaler Image / Video shared design, owner lock 2026-11-18

- One shared inspector, source uploader/drop target, preview frame and action footer across Image/Video and empty/loaded/Clear states. Mode switching must not redesign or resize the interface.
- Shared Upscale. heading: 44px desktop / 36px phone. Hide the enhancement kicker and descriptive paragraph.
- Use the larger Video proportions for both modes: 60px model cards with 38px art and a persistent 64px source upload box. Both the source box and the large preview accept drag/drop for the selected media type.
- Only media labels, models and relevant output fields change. Preserve original media and settings when switching.
- MOV and MP4 are accepted by Video Upscaler; keep real source MIME and server-verified timing/pricing. Owner authorized maximum video capacity on 2026-11-18: use multipart uploads within the existing 20 GiB archive capacity, Topaz up to 5 minutes, ByteDance without a documented duration cap, and model-specific output limits. Never reintroduce the old 20 MiB/30s caps.
- Current implementation and publication evidence: UPSCALE-WORK-STATE.md, owner record upscaler-shared-design-mov. This replaces the earlier Image-only compact sizing direction.

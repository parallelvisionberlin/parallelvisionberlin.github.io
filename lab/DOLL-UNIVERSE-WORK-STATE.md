# Doll Universe preparation

Branch: prepare/doll-universe. Production must remain unchanged pending owner-supplied photographs.
Single release gate: `DOLL_UNIVERSE_PUBLISHED` in lab/doll-universe-draft.js. It is false. Do not enable until covers and release checks are complete.

## Cover assets
Place the seven approved originals/derivatives in lab/mood-previews/doll-universe/:
- plastic-fantasy.webp
- cyber-doll.webp
- porcelain.webp
- dollhouse.webp
- dark-doll.webp
- collectors-edition.webp
- dream-doll.webp

Retain owner-supplied originals and make optimized high-resolution WebP deliveries without changing the composition, text, identity or artwork. Use a single 4:5 high-resolution delivery per card initially; existing browser lazy loading applies to mobile and desktop. Inspect square Mood Atlas and vertical Studio crops before release. Covers are display assets only, never provider references. No placeholder assets.

Public campaign route (guest photo-drop modal): /lab/moods.html?mood=ID
Signed-in Studio route: /lab/studio.html?tool=image&mood=ID
Plain links only preselect a Mood. No automatic generation or charge. 
Campaign: DON'T STEAL OUR PROMPTS. STEAL OUR MOODS. One photo. Seven worlds. No prompts needed.

## Release sequence
1. Reconcile this branch with current main and PR #1380's final reference/compiler/Worker implementation; inspect overlapping file patches, do not overwrite or weaken safeguards.
2. Add and verify all seven owner-approved covers, then enable the shared gate in the draft branch. Refresh affected module cache versions following repository conventions. 
3. Run focused Doll tests, existing full Node and browser CI and build validation. Verify actual Studio and guest upload, Character/role handling, empty-direction preparation, History/Reuse, mobile/desktop cards and links with mocked providers. Confirm existing 18 Moods and pricing/credits remain unchanged.
4. Distinguish baseline failures from introduced failures. No paid generations; visual model fidelity remains unverified until separately authorized.
5. Follow existing protected-branch and Worker-first release process. Do not publish incomplete cards or merge before release approval and checks.

Implementation uses existing Mood/Worker/History, Atlas/Studio and Inspiration paths. No new services or migrations. The current gate-off CI must be checked; enabling the gate is simulated in the dedicated test module. Full active browser behavior and provider fidelity are not yet verified.

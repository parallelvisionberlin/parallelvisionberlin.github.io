# Fashion Templates below Effects (2026-11-23)

## Owner decision
Keep the existing Video Effects grid intact. Directly after it, add a separate **Fashion Templates** collection. The user adds (1) a real person photo, (2) a garment photo; the selected scene is a third reference. The first approved photographic direction is the woman in a black faux-fur coat crouching on a wet curb at night, direct flash, natural texture. Fashion belongs in its own section and should not be dismissed as only a Video template.

## Implemented in branch
- Owner Effects explorer gains `Wear the scene.` directly beneath six existing Video templates.
- First Fashion scene `Night Flash Couture` has its own poster, Person and Garment file slots, validation, drag-and-drop and `Prepare this look` button.
- Selection reuses existing Seedream 5.5 Image Studio reference flow with Scene=Base, Person=Identity and Garment=Outfit, plus a scene-specific instruction. This is an image composition attempt, not a verified FASHN virtual-try-on or an exact texture/fit guarantee.
- The new button never submits a paid job; Image Studio still owns price, upload, explicit Generate, result and History.
- A populated Image draft is not overwritten. The user is asked to reset it before returning to the template.
- Fashion Studio's existing Person+Garment workflow is unchanged, as are all existing Video cards.
- The image is an owner-supplied screenshot, compressed into a low-resolution poster WebP inside a local SVG; this is a pilot scene input, not a production-quality full-res master. Replace with an approved original-resolution frame before a customer launch. Do not represent output quality or scene fidelity as validated.
- All functionality is restricted by the existing Effects owner gate; no customer exposure.

## Release gates
- Run new `tests/lab-fashion-effects.test.mjs`, existing Video Effects tests and approved Image UI contract.
- Review authoring JSX/DOM, image role mapping, 390px controls and asset fetch in a signed-in local/mock owner browser, no Generate.
- Merge only after relevant CI. Cloudflare app check for the exact commit and live pvlab.studio asset/visual verification are separate.
- Do not claim public availability or reliable preservation of chosen setting/garment until a successful controlled scene+person+garment generation and provider behavior check.

## Creative notes
Animation source is the original black-coat still, not the poster. A five-second continuous fashion film should feature a slow shift from introspective to charged, eyes lifting, a controlled rise or touch to the coat, wet-street glint and gently creeping camera. Avoid oversaturated glow, grain overlays or face-warp; never prescribe movement that cannot fit naturally into the original pose.

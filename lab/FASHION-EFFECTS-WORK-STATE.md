# Fashion Templates in the Effects development page (2026-11-23)

## Locked owner direction
This is **not** a feature change to Fashion Studio, and not a new Fashion Studio page. Keep the existing six Video Effects templates unmodified. Below that gallery, the Effects page will host a second collection of Fashion Templates. This collection can eventually include **Image Templates** and **Video Templates**. Customers will bring a person identity/reference plus a garment item and step into a curated fashion scene.

The black-fur-coat seated woman photo is **mood / concept guidance only** for the image template. On November 23 the owner provided a completed 5-second, 1080×1920 video `pv-lab-video-9873399b-5fec-45b2-ba7f-374099736a1d.mp4`. The exact original bytes were uploaded to the authenticated ParallelVision fal CDN at `https://v3b.fal.media/files/b/0ab3a31b/boVyD3WrvOLabNNfYgg5Z_pv-lab-video-9873399b-5fec-45b2-ba7f-374099736a1d.mp4`. This is the Night Flash Film preview/source clip. The separate Night Flash Image source still requires approval.

## Scope in PR #1191
- Owner-only Effects page displays a distinct `Wear the scene.` section below existing Video Effects cards.
- Two intentionally inactive development slots: `Night Flash` for image and `Night Flash Film` for video.
- Night Flash image still has a missing-source placeholder. Night Flash Film shows the actual owner-supplied MP4 looping in its preview, with `Source video ready · Replacement testing pending`. The clip is **not** a verified Add Garment or identity replacement demonstration. No upload interaction, payment, Generate, or ability to select and submit.
- Layout inherits the dark editorial style of the Effects page and remains responsive.
- Existing `lab/fashion.html`, `lab/fashion.js`, `lab/fashion-studio.js`, the video templates, and all provider/billing paths are **untouched**.

## Later implementation, once assets exist
1. For an **image template**, get a selected original scene still. Design a tested workflow that consistently maps identity + garment + scene, including scene fidelity and garment construction. It may require more than current FASHN Try-On, which preserves the input person scene.
2. For **Night Flash Film**, the original source clip now exists and is displayed. Establish a real person+garment+scene video-replacement provider path and verify motion/fit consistency, identity and output economics before enabling the card. Primary potential use: replacing outerwear (coats/jackets), with identity replacement as a secondary candidate; original coat obscures much of the body, making fitted dresses/tops weak targets.
3. Only after source approval, tested generation fidelity, live quote, credit safety and explicit owner sign-off should either slot become actionable.
4. Keep original-resolution imagery; do not silently repurpose thumbnails or screenshots as paid generation sources.

## Release protocol
The branch is an owner-only editorial staging change. Run its static tests and the approved Image UI contract, relevant Effects browser checks, then review. Even if merged, Cloudflare deployment and custom-domain verification remain separate. Do not publish or claim public Fashion Studio changes; source-video availability is now verified in the upload response, but replacement readiness is not.

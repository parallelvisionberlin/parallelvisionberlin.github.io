# Fashion Templates in the Effects development page (2026-11-23)

## Locked owner direction
This is **not** a feature change to Fashion Studio, and not a new Fashion Studio page. Keep the existing six Video Effects templates unmodified. Below that gallery, the Effects page will host a second collection of Fashion Templates. This collection can eventually include **Image Templates** and **Video Templates**. Customers will bring a person identity/reference plus a garment item and step into a curated fashion scene.

The black-fur-coat seated woman photo is **mood / concept guidance only**. The owner has **not yet generated or delivered the source video**. Do not copy the mood/reference screenshot into a runnable template or claim that a source asset exists.

## Scope in PR #1191
- Owner-only Effects page displays a distinct `Wear the scene.` section below existing Video Effects cards.
- Two intentionally inactive development slots: `Night Flash` for image and `Night Flash Film` for video.
- Both are marked as missing required source media. No fictional photo poster, no video clip, no upload interaction, no payment, no Generate, no ability to select and submit.
- Layout inherits the dark editorial style of the Effects page and remains responsive.
- Existing `lab/fashion.html`, `lab/fashion.js`, `lab/fashion-studio.js`, the video templates, and all provider/billing paths are **untouched**.

## Later implementation, once assets exist
1. For an **image template**, get a selected original scene still. Design a tested workflow that consistently maps identity + garment + scene, including scene fidelity and garment construction. It may require more than current FASHN Try-On, which preserves the input person scene.
2. For a **video template**, generate and approve the actual original source clip first; then establish a real person+garment+scene video-replacement provider path and verify motion/fit consistency, identity and output economics.
3. Only after source approval, tested generation fidelity, live quote, credit safety and explicit owner sign-off should either slot become actionable.
4. Keep original-resolution imagery; do not silently repurpose thumbnails or screenshots as paid generation sources.

## Release protocol
The branch is an owner-only editorial staging change. Run its static tests and the approved Image UI contract, relevant Effects browser checks, then review. Even if merged, Cloudflare deployment and custom-domain verification remain separate. Do not publish or claim public Fashion Studio changes; no source-video readiness is implied.

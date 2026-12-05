# Berlin 2063 / Gallery work state

Date: 2026-10-30
Repository: parallelvisionberlin/parallelvisionberlin.github.io
Branch: main
Verified code commit: ab4c7e2496ce73129d3a9a54e6f2e96a8f8a5c9a

## Gallery order update, 2026-10-30
- Objective: place Organic Futures before After the Collapse on the Berlin 2063 overview.
- Base verified: bf65ef6 on main; this entry is committed with the page change.
- Changed `berlin-2063.html`: world order is Hyperfuture Berlin, Berlin 2063, Organic Futures, After the Collapse.
- Organic Futures is now 03; After the Collapse is now 04, including EN/DE labels.
- Moved complete gallery sections with images, captions, controls, context and links intact.
- Verification: exact section-preservation assertions, unique IDs, preserved links/assets and `git diff --check` passed. No CSS or JavaScript changes.
- GitHub static site validation passed: run 41036183137.
- Published source commit: ac77e531ff2a0d6c8ca916a077db96487dfd207f on main.
- GitHub Pages deployment run 41036181910 is in progress; public verification remains pending.
- Existing gallery and Chromia notes below describe the earlier recorded work, not a fresh asset audit.

## Completed
- Removed the Organic Futures slide with dark futuristic vehicle at `assets/optimized/2063/organic-futures/night-transit.webp` from `berlin-2063.html`.
- Organic Futures now contains 6 slides instead of 7. The source image asset was left in the repository so any other references are unaffected.
- Added the user-provided "LOOK 01 / LIQUID CHROME VEIL / BERLIN 2063" design sheet to Chromia's `03 / Lookbook sheets` section.
- New site image `assets/optimized/chromia-liquid-chrome-veil-look-01.jpg`, 1235 x 821 pixels, 93452 bytes.
- Updated `chromia.html`, making this new sheet a full-width first lookbook item; existing images remain in place.

## Verification
- Confirmed new file blob exists on main, SHA `3f196baca3ea9d9c1d6a71f13f00c549568fe608`.
- Confirmed `chromia.html` references the new image once.
- Confirmed `berlin-2063.html` no longer references `night-transit.webp` in the Organic Futures carousel.
- Changes pushed to GitHub main. Production CDN/browser propagation has not been independently verified.

## Worldbuilding direction under discussion
- Berlin 2063 may use retractable residential structures extending from surface apartments into protective subterranean levels during conflict, severe weather, or infrastructure crises.
- Geomagnetic storms mainly endanger technological infrastructure; a protected offline residential mode is more credible than requiring shelter from direct surface exposure.
- This is a creative concept for future imagery and lore, not a committed change to public gallery copy.

## Next
- If editing visuals, prioritize realistic inhabited architecture and historical Berlin continuity; avoid giant holograms and generic glossy sci-fi.
- Verify updated public galleries directly after deployment before claiming a live release.

## Amazonia release gallery, 2026-12-05

- Scope: `amazonia.html`, the Amazonia card in `index.html`, and the corresponding images in `assets/artworks/`. Baseline `9ff9080a83ab26ef15a32c302a9d0d96abd30b25`.
- The approved PV017 sleeve replaces the 128 px thumbnail on the homepage. The artist’s six-paragraph El Dorado statement precedes the 22-image gallery. The opening photograph is the gold figures in the forest beneath Berlin’s TV Tower.
- In `assets/artworks/amazonia/`, 01–22 are the supplied 2048 px originals. Each has a 768 px gallery preview. Two exact repeat uploads were excluded. The desktop and phone layouts retain square and widescreen compositions.
- Local Chromium checks at 320, 390, 820 and 1440 px verified page order, gallery count, image navigation, focus restoration and horizontal overflow. The 390 px check also exercised touch swiping. All 22 originals and their previews decoded at matching aspect ratios.
- Publication evidence belongs to the GitHub pull request and deployment run for this change.

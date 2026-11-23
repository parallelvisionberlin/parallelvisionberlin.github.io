// PV LAB Inspiration publication gate, 2026-11-21.
// Only display scenes whose existing covers can credibly represent their titles.
// The complete scene library and all prompts remain available in catalog-data.
// Keep approved original eight welcome Moods (from studio.html) independently.
// A new scene is intentionally hidden until its actual photograph is reviewed.
export const PUBLISHED_INSPIRATION_SCENE_IDS=Object.freeze([
  // Owner-approved, coherent concept/photo series.
  'lost-highway',
  'midnight-heat',
  'desert-stop',
  'raver',
  'eros-lingerie',
  'hotel-intimacy',
  'post-human',
  'desert-sculptures',
  // Existing catalog scenes with visually corresponding covers.
  'chrome-skin',
  'silver-uniform',
  'archive-2001',
  'night-flash',
  'soft-focus',
  'chrome-oracle'
]);

// Why some scenes are on hold. Others not listed here are also draft-only
// until checked. Replacing an image must never silently change its prompt.
export const INSPIRATION_REVIEW_NOTES=Object.freeze({
  'tokyo-4am':'Daytime city selfie is not a 4 AM nighttime scene',
  'red-room':'Current photograph is a plastic-looking close-up, not a red room',
  'velvet-corridor':'Black satin macro does not depict a theatre corridor',
  'hotel-balcony':'Surfer Sunset cover reused for unrelated hotel scene',
  'night-drive':'Unrelated street photograph; potential third-party artist/likeness',
  'dressing-room':'90s Cinema record shop image reused instead of dressing room',
  'brutalist-runway':'No runway/model corresponding to the described brutalist scene',
  'early-morning-city':'Green traffic at night with awkward crop, not early morning',
  'blue-hour':'Screenshot of a UI, not a photographic blue-hour scene',
  'golden-dust':'Silver fashion portrait instead of the described desert installation',
  'cloud-line':'Same landscape asset as Mexico Heights, unrelated cloud scene',
  'mexico-heights':'Landscape cover does not depict the specified Mexico City rooftop',
  'hiroshima-room':'Pastel dream pool, not an intimate hotel-room cinema frame',
  'private-cinema':'Dreamcore train scene, not a Paris hotel and TV',
  'berlin-2063':'Metal sculpture macro rather than a post-human Berlin skyline'
});

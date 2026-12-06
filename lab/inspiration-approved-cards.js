import {PUBLIC_DOLL_MOODS} from './doll-universe-draft.js';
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
  'soft-pastel-film',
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

// Explore All has its own reading order and art-directed crops. The carousel
// and publication gate remain independent.
export const EXPLORE_INSPIRATION_LAYOUT=Object.freeze([
  ['dream-blur',1,1,'53% 37%'],
  ['hong-kong-nights',3,4,'50% 32%'],
  ['fashion-editorial',4,5,'53% 34%'],
  ['desert-sculptures',3,5,'86% center'],
  ['fisheye-2000',1,1,'50% 38%'],
  ['90s-cinema',4,3,'50% 35%'],
  ['chrome-skin',4,5],
  ['hotel-intimacy',4,5,'50% 35%'],
  ['polaroid-600',4,5],
  ['lost-highway',3,2],
  ['hyper-pop',4,5],
  ['80s-film',4,5,'50% 42%'],
  ['frutiger-aero',4,3],
  ['raver',3,4,'50% 30%'],
  ['dreamcore',3,4],
  ['midnight-reverie',4,5,'50% 30%'],
  ['archive-2001',4,3],
  ['sumi-ink',3,2],
  ['post-human',3,4],
  ['soft-pastel-film',1,1],
  ['berlin-rave',3,4],
  ['midnight-heat',3,4,'50% 35%'],
  ['desert-stop',4,5],
  ['fallen-angel',16,9],
  ['chrome-couture',3,2],
  ['kodak-gold',3,4,'50% 30%'],
  ['eros-lingerie',4,5,'50% 35%'],
  ['synthetic-romance',16,9],
  ['night-flash',4,3],
  ['silver-uniform',4,5,'50% 25%'],
  ['chrome-oracle',3,2],
  ...PUBLIC_DOLL_MOODS.map(m=>[m.id,4,5,'50% 40%'])
]);

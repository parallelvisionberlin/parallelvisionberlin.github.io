import {PUBLIC_DOLL_IDS} from './doll-universe-draft.js';
// Visual-discovery taxonomy only. Original Mood IDs, recipes, reference
// policies, model routing, pricing and saved moodboards remain authoritative.
export const MOOD_DISCOVERY_GROUPS=Object.freeze([
  'All','Transformations','Photography','Cinema','Fashion'
]);
const categories=Object.freeze({
  'dream-blur':'Photography',
  'polaroid-600':'Photography',
  'fisheye-2000':'Photography',
  'soft-pastel-film':'Photography',
  'night-flash':'Photography',
  'kodak-gold':'Photography',
  '90s-cinema':'Cinema',
  '80s-film':'Cinema',
  'midnight-reverie':'Cinema',
  'hong-kong-nights':'Cinema',
  'fashion-editorial':'Fashion',
  'berlin-rave':'Fashion',
  'fallen-angel':'Transformations',
  'synthetic-romance':'Transformations',
  'dreamcore':'Transformations',
  'hyper-pop':'Transformations',
  'frutiger-aero':'Transformations',
  'sumi-ink':'Transformations',
  ...Object.fromEntries(PUBLIC_DOLL_IDS.map(id=>[id,'Transformations']))
});
export function moodDiscoveryGroup(id){return categories[id]||null;}
export function moodDiscoveryKind(id){
  // Berlin Rave replaces clothing; Fashion Editorial primarily changes the photographic treatment.
  return categories[id]==='Transformations'||id==='berlin-rave'
    ?'Creative transformation':'Photo treatment';
}
export function moodDiscoveryDisclosure(id){
  if(id==='fisheye-2000')
    return 'Photo treatment; at higher intensity it can also reinterpret the surroundings.';
  if(id==='berlin-rave')
    return 'Creative transformation: can redesign clothing and nightclub styling.';
  if(categories[id]==='Transformations')
    return 'Creative transformation: may change garments, materials, anatomy or environment according to the selected Mood.';
  return 'Photo treatment: primarily changes lighting, color, grain, optics or photographic direction.';
}

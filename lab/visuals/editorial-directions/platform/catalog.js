// Owner-supplied photographs. The card uses one cover. Each series draws one
// of the full-resolution locations, including the cover, as its scenery reference.
const directory='./visuals/editorial-directions/platform/';
const photographs=['alpine-cantilever','lakeside-tower','framed-water','skylit-hall','reservoir-terrace','quarry-crossing']
 .map(name=>({src:directory+name+'.webp',name:'platform-'+name+'.webp',type:'image/webp'}));

export const platformLocation={
 id:'platform',
 name:'Platform',
 image:photographs[0].src,
 photographs,
 prompt:'Use the attached Platform location photograph as the architectural reference for every shot. Match its platform shape, surface, edges, surrounding landmarks and scale. Center the selected model or cast on the solid platform. Frame every figure from head to toe with space above the head and below the shoes. Show the top, front edge and enough of the setting to read the platform clearly.',
 shots:[
  'Straight-on establishing view, a still stance and generous space around the platform.',
  'Three-quarter view from the left, with a quiet weight shift and the near edge in view.',
  'Eye-level frontal view, one measured step across the center of the platform.',
  'Wide profile view, shoulders turned toward the light, with the platform edge in the foreground.',
  'Slightly elevated view, feet apart and the footprint of the platform visible around them.',
  'Low frontal viewpoint, relaxed arms and the thickness of the slab visible beneath the shoes.',
  'Three-quarter view from the right, a slight turn allowing the fabric to move.',
  'A wider frontal frame with a paused stride and space on both sides of the figure.',
  'Eye-level view across the near corner, a still pose with the weight on the back foot.',
  'A rear three-quarter stance with a glance over the shoulder, framed across the platform surface.',
  'A step toward camera, keeping both feet within the platform and its leading edge visible.',
  'A symmetrical closing frame, upright stance and clear separation between the silhouette and architecture.'
 ]
};

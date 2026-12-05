// Generation reference registry is independent of the presentation catalog.
// All current paths are explicitly grandfathered thumbnail fallbacks, NOT HD masters.
// Replace individual entries with approved clean source files under
// ./visuals/beauty/references/ only after verifying native dimensions and provenance.
// No implicit fallback to a preview or automatic generation is permitted.
export const makeupGenerationReferences=Object.freeze({
  "natural": Object.freeze({image:"./visuals/beauty/atelier/alter-makeup-natural-20261108-v2.webp",quality:"thumbnail-fallback"}),
  "editorial": Object.freeze({image:"./visuals/beauty/atelier/alter-makeup-editorial-20261108-v2.webp",quality:"thumbnail-fallback"}),
  "soft-glam": Object.freeze({image:"./visuals/beauty/atelier/alter-makeup-soft-glam-20261108-v2.webp",quality:"thumbnail-fallback"}),
  "bold": Object.freeze({image:"./visuals/beauty/atelier/alter-makeup-bold-20261108-v2.webp",quality:"thumbnail-fallback"}),
  "metallic": Object.freeze({image:"./visuals/beauty/atelier/alter-makeup-metallic-20261108-v2.webp",quality:"thumbnail-fallback"}),
  "smoky": Object.freeze({image:"./visuals/beauty/atelier/alter-makeup-smoky-20261108-v2.webp",quality:"thumbnail-fallback"}),
  "shimmer": Object.freeze({image:"./visuals/beauty/atelier/alter-makeup-shimmer-20261108-v2.webp",quality:"thumbnail-fallback"}),
  "rose": Object.freeze({image:"./visuals/beauty/atelier/alter-makeup-rose-20261108-v2.webp",quality:"thumbnail-fallback"}),
  "graphic": Object.freeze({image:"./visuals/beauty/atelier/alter-makeup-graphic-20261108-v2.webp",quality:"thumbnail-fallback"}),
  "wet-lid": Object.freeze({image:"./visuals/beauty/atelier/alter-makeup-wet-lid-20261108-v2.webp",quality:"thumbnail-fallback"}),
  "crystal": Object.freeze({image:"./visuals/beauty/atelier/alter-makeup-crystal-20261108-v2.webp",quality:"thumbnail-fallback"}),
  "bronze": Object.freeze({image:"./visuals/beauty/atelier/alter-makeup-bronze-20261108-v2.webp",quality:"thumbnail-fallback"}),
  "plum": Object.freeze({image:"./visuals/beauty/atelier/alter-makeup-plum-20261108-v2.webp",quality:"thumbnail-fallback"}),
  "nude": Object.freeze({image:"./visuals/beauty/atelier/alter-makeup-nude-20261108-v2.webp",quality:"thumbnail-fallback"}),
  "vinyl": Object.freeze({image:"./visuals/beauty/atelier/alter-makeup-vinyl-20261108-v2.webp",quality:"thumbnail-fallback"}),
  "clean-girl": Object.freeze({image:"./visuals/beauty/atelier/alter-makeup-clean-girl-20261119.webp",quality:"thumbnail-fallback"}),
  "no-makeup": Object.freeze({image:"./visuals/beauty/atelier/alter-makeup-no-makeup-20261119.webp",quality:"thumbnail-fallback"}),
  "french-girl": Object.freeze({image:"./visuals/beauty/atelier/alter-makeup-french-girl-20261119.webp",quality:"thumbnail-fallback"}),
  "glass-skin": Object.freeze({image:"./visuals/beauty/atelier/alter-makeup-glass-skin-20261119.webp",quality:"thumbnail-fallback"}),
  "siren-eyes": Object.freeze({image:"./visuals/beauty/atelier/alter-makeup-siren-eyes-20261119.webp",quality:"thumbnail-fallback"}),
  "pin-up": Object.freeze({image:"./visuals/beauty/atelier/alter-makeup-pin-up-20261119.webp",quality:"thumbnail-fallback"}),
  "old-hollywood": Object.freeze({image:"./visuals/beauty/atelier/alter-makeup-old-hollywood-20261119.webp",quality:"thumbnail-fallback"}),
  "twiggy-lashes": Object.freeze({image:"./visuals/beauty/atelier/alter-makeup-twiggy-lashes-20261119.webp",quality:"thumbnail-fallback"}),
  "soft-goth": Object.freeze({image:"./visuals/beauty/atelier/alter-makeup-soft-goth-20261119.webp",quality:"thumbnail-fallback"}),
  "grunge-smudge": Object.freeze({image:"./visuals/beauty/atelier/alter-makeup-grunge-smudge-20261119.webp",quality:"thumbnail-fallback"}),
  "douyin-blush": Object.freeze({image:"./visuals/beauty/atelier/alter-makeup-douyin-blush-20261119.webp",quality:"thumbnail-fallback"}),
  "euphoria-glitter": Object.freeze({image:"./visuals/beauty/atelier/alter-makeup-euphoria-glitter-20261119.webp",quality:"thumbnail-fallback"}),
  "sunburnt-blush": Object.freeze({image:"./visuals/beauty/atelier/alter-makeup-sunburnt-blush-20261119.webp",quality:"thumbnail-fallback"}),
  "mob-wife": Object.freeze({image:"./visuals/beauty/atelier/alter-makeup-mob-wife-20261119.webp",quality:"thumbnail-fallback"}),
  "latina-glam": Object.freeze({image:"./visuals/beauty/atelier/alter-makeup-latina-glam-20261119.webp",quality:"thumbnail-fallback"}),
});
export function makeupGenerationReference(id){
 if(id==='keep')return null;
 if(!Object.hasOwn(makeupGenerationReferences,id))throw Error('The makeup reference is unavailable. Nothing submitted.');
 return makeupGenerationReferences[id];
}

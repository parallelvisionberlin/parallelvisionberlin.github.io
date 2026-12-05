import {CINEMA_90S_REFERENCES,CINEMA_90S_STYLE_ENGINES,cinema90sCustomerReferenceLimit} from './cinema-90s.js?v=20261205v2';
import {readMoodResource} from './mood-network.js';
import {compileImagePrompt,normalizeReferenceLabel,referenceGuidanceError} from './reference-guidance.js?dreamBlurBudget=20261016v1&v=20261013-compact-map2&seedreamlite=1&dreamcore=7&syntheticRefs=1&raveIdentity=1&refMode=20261014-contextual-reference1&refOnlyBudget=20261018v1&fisheye=20261020v1&hkBalanced=20261023v1&hkCinema=20261025v1&fallenAngel=20261112a&seedream55=1&gptImage=20261125v1&referenceBudget=20261203v1&charViews=1';
import {HONG_KONG_VARIANTS,hongKongVariant} from './hong-kong-variants.js?v=20261018-user-originals2&hkRestore=20261018v1&hkCinema=20261025v1';

// These are photographic treatment references, never a replacement Base.
// Stable labels also prevent adding them twice when a saved job is reopened.
const HONG_KONG_PHOTO_NOTES=Object.freeze({
  '01-person-interior.jpg':'REAL FILM / subject with interior: authentic dimensional ambient exposure on people and room, individual skin and hair tonality. Do not copy people, room or gestures.',
  '02-person-street.jpg':'REAL FILM / human portrait in an actual environment: natural skin response and believable shadows. Do not copy woman, outfit or tram.',
  '03-red-night.jpg':'REAL FILM / glowing red and amber practicals: luminous night color and deep black intervals. Do not copy street, signage, cars or figures.',
  '04-golden-lion.jpg':'REAL FILM / warm nocturnal practical-light separation, optical glow and real shadow. Do not copy bar, cars or people.',
  '05-club-gold-star.jpg':'REAL FILM / rich red/amber nightclub lights in actual night space, dense blacks and tactile negative. Do not copy venue or people.',
  '06-sheung-wan.jpg':'REAL FILM / architecture, ambient material color and spatial separation. Do not copy objects or location.',
  'greg-iii.png':'True photographed night city: layered neon, teal and amber practicals, natural black. Never copy location.',
  'plaza-grill.webp':'Real café storefront; turquoise fluorescent light and dark tungsten street. Optics only.',
  'young-woman-tram.webp':'Photographed human subject and available-light skin; never copy person, outfit or tram.',
  'greg-reds.png':'Saturated photographed ruby-red neon and black density. Never copy venue, text or cars.',
  'greg22.png':'True green practicals, deep natural film shadow, amber highlights; do not copy people or scene.',
  'supervalu.jpg':'Photochemical petrol-green haze and isolated ruby practicals; keep customer location.',
  'silver-grill-cafe.jpg':'Warm café light in real nighttime scene, cyan-green depth and grain; no transplanted street.',
  'sheung-wan-street.webp':'Real handheld street motion optics; never transfer daytime, vehicles or composition.'
});
const HONG_KONG_REFERENCES=Object.freeze(Object.fromEntries(
  Object.entries(HONG_KONG_VARIANTS).map(([name,variant])=>[name,Object.freeze(variant.files.map(file=>Object.freeze({
    file,type:file.endsWith('.png')?'image/png':file.endsWith('.webp')?'image/webp':'image/jpeg',note:HONG_KONG_PHOTO_NOTES[file],url:'/lab/mood-references/hong-kong-nights/'+file,
    label:Object.freeze({name:'Hong Kong Nights style - '+file,role:'style',note:HONG_KONG_PHOTO_NOTES[file]})
  })))]))
);
const HONG_KONG_REFERENCE_LABELS=new Set([
  ...Object.values(HONG_KONG_REFERENCES).flat().map(ref=>ref.label.name),
  ...['01-person-interior.jpg','02-person-street.jpg','03-red-night.jpg','04-golden-lion.jpg','05-club-gold-star.jpg','06-sheung-wan.jpg'].map(file=>'Hong Kong Nights style - '+file),
  ...['06-interior-portrait.jpg','05-passage-diffusion.jpg','02-city-haze.jpg','03-shop-reflections.jpg',
      '01-traffic-grain.png','04-warm-lamp.png'].map(file=>'Hong Kong Nights style - '+file)
]);

const DREAM_BLUR_REFERENCES=Object.freeze([
  {file:'01-blue-eye-light-memory.jpg',type:'image/jpeg',note:'OPTICS ONLY: imperfect handheld highlight streaks, uneven analog grain, selective warm/cool contrast. Never copy face, hair or eyes.'},
  {file:'02-silhouette-blue-room.jpg',type:'image/jpeg',note:'OPTICS ONLY: moving highlights, dark silhouette and cool room exposure. Keep Base people, framing and place; never copy silhouette.'},
  {file:'03-city-light-trails.jpg',type:'image/jpeg',note:'OPTICS ONLY: imperfect handheld light trails, scattered hot cores and dark negative space. Never import city, cars or people.'},
  {file:'04-abstract-cyan-exposure.jpg',type:'image/jpeg',note:'OPTICS ONLY: irregular exposure sweeps, halation, scattered warm/cool flecks, pushed grain. Match Base colors; never apply a blue filter.'}
].map(ref=>Object.freeze({...ref,url:'/lab/mood-references/dream-blur/'+ref.file,
  label:Object.freeze({name:'Dream Blur style - '+ref.file,role:'style',note:ref.note})})));

const FISHEYE_2000_REFERENCES=Object.freeze([
  {file:'01-analog-daylight.webp',note:'STYLE / ERA AND OPTICS: circa-2000 Japanese shopfronts/signs, muted film color, tactile grain. Borrow context at Mood strength; user location locks win. Never copy people, clothes, pose or layout.'},
  {file:'02-fisheye-flash.webp',note:'STYLE / ERA AND OPTICS: real 15mm depth, curved edges, raw flash, dark ambient and Y2K print texture. Borrow context at Mood strength; location locks win. Never copy faces, bodies, clothes, pose or layout.'}
].map(ref=>Object.freeze({...ref,type:'image/webp',url:'/lab/mood-references/fisheye-2000/'+ref.file,
  label:Object.freeze({name:'Fisheye 2000 style - '+ref.file,role:'style',note:ref.note})})));

// A single already-approved 80s Film card is reused only for analog optics at
// 100% with a customer Base on Seedream Pro. Do not copy the pictured woman,
// studio/nightlife setting or props into a customer's photograph.
const EIGHTIES_FILM_REFERENCES=Object.freeze([
  {file:'80s-film-20261011.jpg',url:'/lab/mood-previews/hd/80s-film-20261011.jpg',type:'image/jpeg',
    note:'OPTICS ONLY: borrow early-1980s grain, lens softness, photochemical color and highlight rolloff. Do NOT borrow its person, pose, face, outfit, cigarette, glass, night interior, light, framing or scene. The user Base controls subject, place, day/night and camera.'}
].map(ref=>Object.freeze({...ref,
  label:Object.freeze({name:'80s Film style - '+ref.file,role:'style',note:ref.note})
})));

// Existing Parallel Vision Reptare images provide approved material references.
// Supporting STYLE sources only: customer Base remains the sole identity source.
const HYPER_POP_REFERENCES=Object.freeze([
  {file:'reptare-detail.webp',url:'/lab/visuals/reptare-detail.webp',type:'image/webp',
    note:'MATERIAL ONLY: study clustered ivory vapor foam, molten silver topography and embedded mirrored spheres. Transfer these textures into NEW garment structures and matching local set materials. Never import a person or exact outfit.'},
  {file:'video-liquid-dress.webp',url:'/lab/visuals/studio-tools/video-liquid-dress.webp',type:'image/webp',
    note:'COUTURE MATERIAL ONLY: flowing reflective silver garment design and liquid-alloy pooling on the floor. Transfer material construction into new couture and coherent set surfaces. Do not copy the reference person, exact dress, pose or architecture.'}
].map(ref=>Object.freeze({...ref,
  label:Object.freeze({name:'Hyper Pop style - '+ref.file,role:'style',note:ref.note})
})));

// The approved owner's Fallen Angel photographs define the scene and physical
// wings, NEVER the identity of the red-haired reference model. These are
// invisible, automatic curated references, not customer-uploaded photos.
const FALLEN_ANGEL_REFERENCES=Object.freeze([
  {file:'01-apocalyptic-rooftop.png',url:'https://d2ol7oe51mr4n9.cloudfront.net/user_36QWljeNVgnwNMkZtgtVQjVUBoW/b259ac39-d73c-4853-b591-f82809e699ea.png',type:'image/png',
    note:'SCENE AND LIGHT ONLY: match the industrial rooftop, smoky amber sky, muted olive shadows, fine grain and small off-centre sun. Match its size and position. The reference woman is not the customer; never copy her face, hair, skin or pose.'},
  {file:'02-physical-feather-wings.png',url:'https://d2ol7oe51mr4n9.cloudfront.net/user_36QWljeNVgnwNMkZtgtVQjVUBoW/c6409acb-695d-40d2-ab1b-05a17e077340.png',type:'image/png',
    note:'WINGS ONLY: match the curved ivory wings, irregular overlapping feathers and light on their edges. Attach one pair behind the subject’s shoulders. Do NOT copy the red-haired woman, her face, pose, dress or black background.'}
].map(ref=>Object.freeze({...ref,label:Object.freeze({name:'Fallen Angel style - '+ref.file,role:'style',note:ref.note})})));

export function isMoodStyleReference(label){
  return label?.role==='style'&&(CINEMA_90S_REFERENCES.some(ref=>ref.label.name===label.name)||DREAM_BLUR_REFERENCES.some(ref=>ref.label.name===label.name)||FISHEYE_2000_REFERENCES.some(ref=>ref.label.name===label.name)||EIGHTIES_FILM_REFERENCES.some(ref=>ref.label.name===label.name)||HYPER_POP_REFERENCES.some(ref=>ref.label.name===label.name)||HONG_KONG_REFERENCE_LABELS.has(label.name)||FALLEN_ANGEL_REFERENCES.some(ref=>ref.label.name===label.name));
}

// Inspiration omits invisible Style photos except Dream Blur and 90s Cinema,
// whose approved optical reference packs are essential to their treatments.
export function shouldOmitAutomaticMoodReferencesForInspiration(inspirationMoodId, selectedMoodId){
  return inspirationMoodId!==null&&selectedMoodId===inspirationMoodId&&!['dream-blur','90s-cinema'].includes(selectedMoodId);
}

export function moodReferencePlan(settings){
  if(settings?.moodId==='90s-cinema'){
    if(settings.type!=='image'||settings.mode!=='image'||!CINEMA_90S_STYLE_ENGINES.includes(settings.engine))return {settings,references:[]};
    const labels=(settings.referenceRoles||[]).map(normalizeReferenceLabel);
    const references=CINEMA_90S_REFERENCES.filter(ref=>!labels.some(label=>label.role==='style'&&label.name===ref.label.name));
    const customerLabels=labels.filter(label=>!CINEMA_90S_REFERENCES.some(ref=>label.role==='style'&&label.name===ref.label.name));
    const max=cinema90sCustomerReferenceLimit(settings.engine);
    if(customerLabels.length>max||labels.length+references.length>max+2)throw Error('90s Cinema needs two style references. Keep at most '+max+' of your own images for this model or choose another Mood. No images were removed.');
    const referenceRoles=[...labels,...references.map(ref=>({...ref.label}))];
    const next={...settings,referenceRoles,aspectRatio:!customerLabels.length&&settings.aspectRatio==='auto'?'16:9':settings.aspectRatio};
    const error=referenceGuidanceError(referenceRoles,next);if(error)throw Error(error);
    const limit=settings.engine==='seedreamlite'?3000:5000;
    if(compileImagePrompt(next.prompt,referenceRoles,next).length>limit)throw Error('Direction, Mood and reference instructions exceed '+limit.toLocaleString('en-US')+' characters. Shorten your direction or optional reference notes.');
    return {settings:next,references};
  }
  if(settings?.type!=='image'||settings.mode!=='image'||!['hong-kong-nights','dream-blur','fisheye-2000','hyper-pop','80s-film','fallen-angel'].includes(settings.moodId)||!(['gptimage','seedream55','seedream','seedreamlite','gemini','gemini21'].includes(settings.engine)||(settings.moodId==='fallen-angel'&&['qwen3','krea3'].includes(settings.engine))))
    return {settings,references:[]};
  const labels=(settings.referenceRoles||[]).map(normalizeReferenceLabel);
  const isHongKong=settings.moodId==='hong-kong-nights';
  const isEighties=settings.moodId==='80s-film';
  // Preserve all other 80s Film paths, engines and historical output references.
  const useEightiesStyle=isEighties&&['seedream','seedream55'].includes(settings.engine)&&
    settings.referenceMode!=='references'&&Number(settings.moodIntensity)===100&&
    labels.some(label=>label.role==='base');
  if(isEighties&&!useEightiesStyle)return {settings,references:[]};
  // The Worker appends precisely the approved original photographs to the actual provider request.
  // Do not duplicate the pack in customer uploads or historical image thumbnails.
  if(isHongKong){
    const error=referenceGuidanceError(labels,settings);if(error)throw Error(error);
    const budget=settings.engine==='seedreamlite'?3000:5000;
    const compiled=compileImagePrompt(settings.prompt,labels,{...settings,referenceRoles:labels});
    const over=compiled.length-budget;
    if(over>0)throw Error('Direction, Mood and reference instructions exceed '+budget.toLocaleString()+' characters by '+over.toLocaleString()+'. The Mood stays unchanged; shorten your direction or optional reference notes.');
    return {settings,references:[]};
  }
  const isFisheye=settings.moodId==='fisheye-2000',isHyperPop=settings.moodId==='hyper-pop',isFallenAngel=settings.moodId==='fallen-angel';
  // At low strength, omit the visual pack to avoid overriding source wardrobe.
  const source=isFallenAngel?FALLEN_ANGEL_REFERENCES:isEighties?EIGHTIES_FILM_REFERENCES:isHyperPop?(Number(settings.moodIntensity??75)>34?HYPER_POP_REFERENCES:[]):isHongKong?HONG_KONG_REFERENCES[hongKongVariant(settings.moodVariant)]:isFisheye?FISHEYE_2000_REFERENCES:DREAM_BLUR_REFERENCES;
  const moodLabel=isFallenAngel?'Fallen Angel':isEighties?'80s Film':isHyperPop?'Hyper Pop':isHongKong?'Hong Kong Nights':isFisheye?'Fisheye 2000':'Dream Blur';
  // Saved older jobs retain their original four Style sources. Never silently
  // append another pack of four to a reused result or duplicate user uploads.
  const preservedHistoricStyle=isHongKong&&labels.some(label=>label.role==='style'&&HONG_KONG_REFERENCE_LABELS.has(label.name));
  const references=preservedHistoricStyle?[]:source.filter(ref=>!labels.some(label=>label.role==='style'&&label.name===ref.label.name));
  const maxReferences=isFallenAngel?(settings.engine==='qwen3'?3:settings.engine==='krea3'?4:10):10;
  if(labels.length+references.length>maxReferences)throw Error(isFallenAngel?moodLabel+' includes '+source.length+' curated references. Keep at most '+(maxReferences-source.length)+' of your own images for this model, or choose another Mood.':moodLabel+' includes '+source.length+' Style references. Keep at most '+(isEighties?'nine':isFisheye||isHyperPop?'8':'six')+' of your own images, or choose another Mood.');
  const referenceRoles=[...labels,...references.map(ref=>({...ref.label}))];
  // Add the four canonical Style photos without rewriting the selected Mood.
  // Check the full provider prompt, including the full/compact role map.
  const budget=settings.engine==='seedreamlite'?3000:5000;
  const compiled=compileImagePrompt(settings.prompt,referenceRoles,{...settings,referenceRoles});
  const over=compiled.length-budget;
  if(over>0)
    throw Error('Direction, Mood and reference instructions exceed '+budget.toLocaleString()+' characters by '+over.toLocaleString()+'. The Mood stays unchanged; shorten your direction or optional reference notes.');
  return {settings:{...settings,referenceRoles,
    // With text alone, a style photograph must not choose the output framing.
    aspectRatio:!labels.length&&settings.aspectRatio==='auto'?'16:9':settings.aspectRatio},references};
}

export function createMoodReferenceLoader({upload,fetchFile=fetch}){
  let session=null,uploads=new Map();
  return {
    clear(){session=null;uploads=new Map();},
    async prepare(settings,{sessionKey,check=()=>{}}={}){
      const plan=moodReferencePlan(settings);
      if(!plan.references.length)return {...plan,references:[]};
      check();
      if(sessionKey===undefined||sessionKey===null||sessionKey==='')throw Error('Sign in before preparing Mood references.');
      if(session!==sessionKey){session=sessionKey;uploads=new Map();}
      const cache=uploads;
      // First download all missing public Style photographs in parallel.
      // Do not upload any if one is absent or the account/prompt changed.
      const staged=await Promise.all(plan.references.map(async ref=>{
        check();
        if(cache.has(ref.url))return null;
        const blob=await readMoodResource(async()=>{
          check();
          const response=await fetchFile(ref.url,{credentials:'omit',signal:AbortSignal.timeout(30000)});
          if(!response.ok)throw Error('A '+(ref.label.name.startsWith('90s Cinema')?'90s Cinema':ref.label.name.startsWith('Dream Blur')?'Dream Blur':ref.label.name.startsWith('Fisheye 2000')?'Fisheye 2000':ref.label.name.startsWith('Hyper Pop')?'Hyper Pop':ref.label.name.startsWith('80s Film')?'80s Film':ref.label.name.startsWith('Fallen Angel')?'Fallen Angel':'Hong Kong Nights')+' Style reference could not load. Please try again.');
          return response.blob();
        },'Could not download the Mood reference. Check your connection and try again.');
        if(!blob.size)throw Error('A '+(ref.label.name.startsWith('90s Cinema')?'90s Cinema':ref.label.name.startsWith('Dream Blur')?'Dream Blur':ref.label.name.startsWith('Fisheye 2000')?'Fisheye 2000':ref.label.name.startsWith('Hyper Pop')?'Hyper Pop':ref.label.name.startsWith('80s Film')?'80s Film':ref.label.name.startsWith('Fallen Angel')?'Fallen Angel':'Hong Kong Nights')+' Style reference is empty. Please try again.');
        check();
        return new File([blob],ref.label.name,{type:ref.type});
      }));
      check();
      // Upload in parallel, retaining the original Style order for the provider.
      // Cache pending promises by account session to avoid repeats when editing text.
      const references=await Promise.all(plan.references.map((ref,i)=>{
        check();
        let pending=cache.get(ref.url);
        if(!pending){
          pending=(async()=>{
            const file=staged[i],result=await upload(file);
            const id=typeof result==='string'?result:result?.id;
            if(!id)throw Error('A '+(ref.label.name.startsWith('90s Cinema')?'90s Cinema':ref.label.name.startsWith('Dream Blur')?'Dream Blur':ref.label.name.startsWith('Fisheye 2000')?'Fisheye 2000':ref.label.name.startsWith('Hyper Pop')?'Hyper Pop':ref.label.name.startsWith('80s Film')?'80s Film':ref.label.name.startsWith('Fallen Angel')?'Fallen Angel':'Hong Kong Nights')+' Style reference could not upload. Please try again.');
            return {id,file};
          })();
          cache.set(ref.url,pending);
          pending.catch(()=>{if(cache.get(ref.url)===pending)cache.delete(ref.url);});
        }
        return pending;
      }));
      check();
      return {settings:plan.settings,references};
    }
  };
}

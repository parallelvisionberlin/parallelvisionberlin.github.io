// Shared by the image UI and Worker so the preview matches the submitted prompt.
import {imageQualityGuidance,referenceRoleAdvisories} from './prompt-quality.js?photoOnlyAnatomy=20261022v1&seedream55=1';
import {hongKongReferenceCount,hongKongReferenceError,hongKongReferenceGuidance} from './hong-kong-reference-policy.js?hkBalanced=20261023v1&hkCinema=20261025v1&seedream55=1&gptImage=20261125v1';
import {compactReviewedReplacementPrompt} from './viewer-replacement-prompt.js?v=20261108-compact1';
export {referenceRoleAdvisories};
// No-direction Base only: protect identity, pose and visible anatomy before any subtle refinement.
// Explicit edits, Moods and assigned reference roles are not restricted by this fallback.
export const AUTO_IMAGE_REINTERPRET_PROMPT = "Refine the supplied image conservatively into a cleaner, more believable version of the same scene, not a new composition. Treat the actual image as authoritative: preserve its original visual medium, scene, lighting direction, viewpoint, perspective, background, key objects and overall framing. If people are present, keep the same number of people and their recognizable identities, facial features, expressions, skin tones, clothing coverage, relative positions, silhouettes and approximate poses. Keep visible heads, faces, arms, hands, legs and feet anatomically consistent, including overlaps and contact with the environment. Do not invent, duplicate, merge, remove or relocate people, faces, limbs or body parts. If a face, limb or object is partly hidden, keep the original occlusion instead of revealing or reconstructing unseen details. If no people are present, preserve the main subject, object count, shapes, perspective and spatial relationships with the same restraint. Improve only subtle, appropriate image qualities such as tonal balance, color, natural detail, texture, lighting coherence and very minor framing when helpful. Do not assume or change the depicted time of day, location, wardrobe, visual style or narrative. Avoid strong restaging, artificial sharpening, plastic surfaces and generic AI beauty treatment. Explicit user instructions and assigned reference roles take priority. Deliver a faithful refinement of the source, not a substantially different scene.";
export const AUTO_IDENTITY_PERSON_TRANSFER_PROMPT = "Replace the primary person in the Base photograph with the person in the Identity references. Transfer their face, skin tone, hair color and hairstyle, and body shape and proportions wherever supported by visible photos. Face-only views cannot define the full body. Preserve the Base pose and expression, camera, framing, scene, outfit coverage, objects and other people. Fit clothing naturally to the replacement body. Keep occlusions and anatomy intact. Improve photographic clarity, light integration, color and existing environmental detail without restaging the setting. Avoid identity blending, extra limbs, plastic skin and artificial beautification.";
export const REFERENCE_ROLES = Object.freeze([
  ['auto','Auto'],['none','General reference'],['base','Base image'],['identity','Identity'],
  ['pose','Pose only'],['body','Body'],['composition','Composition'],['detail','Detail'],
  ['outfit','Clothing'],['object','Object'],['room','Environment'],
  ['style','Style'],['lighting','Lighting'],['custom','Custom instruction']
]);
export const REFERENCE_TARGETS = Object.freeze({
  detail: [['hands','Hands'],['feet','Feet'],['hair','Hair'],['face','Face detail'],['skin','Skin texture']],
  outfit: [['full','Full outfit'],['top','Top'],['pants','Pants'],['dress','Dress'],['coat','Coat / jacket'],['shoes','Shoes'],['accessory','Accessory']],
  object: [['product','Product'],['furniture','Furniture'],['prop','Prop'],['accessory','Accessory']]
});
const descriptions = Object.freeze({
  base:'Use as the base photograph. Preserve its framing, camera, pose, scene and lighting except for properties explicitly changed by the other assigned roles or the requested edit.',
  composition:'Use only the spatial composition, perspective and framing. Do not copy subject identity, clothing or visual style.',
  pose:'Use only the body pose and limb placement. Do not copy identity, clothing, camera, lighting or background.',
  identity:'Use for the subject identity and consistent facial features. Do not copy pose, clothing, framing, lighting or background.',
  body:'Use only the subject body proportions, build and anatomy consistently. Do not copy facial identity, pose, clothing, framing, lighting or background.',
  room:'Use only the environment and architecture. Do not copy people, their identity, pose or clothing.',
  style:'Use only the photographic treatment, palette and texture. Do not copy subjects, pose, clothing or scene layout.',
  lighting:'Use only the light direction, softness and color. Do not copy identity, pose, clothing or background.',
  custom:'Use only for the specific instruction below.',
  auto:'Apply the explicitly requested property only. Do not infer identity or override assigned reference roles.',
  none:'General visual reference. Use only details relevant to the requested image or its specific reference note. Do not replace the base identity, composition, clothing, pose or environment unless the prompt explicitly asks for that change.'
});
const compactDescriptions = Object.freeze({
  base:'Base photograph: preserve its framing, camera, pose, scene and lighting except explicit edits or assigned reference changes.',
  composition:'Use framing, perspective and layout only; not identity, clothing or visual style.',
  pose:'Use pose and limb placement only; not face, clothing, camera or background.',
  identity:'Match the subject’s facial identity and features; not pose, clothing, framing, light or background.',
  body:'Match body proportions and build only; not facial identity, pose, clothing or scene.',
  room:'Use architecture and environment only; not people, identity, pose or clothing.',
  style:'Use photographic treatment, palette and texture only; not people, pose, clothing or layout.',
  lighting:'Use light direction, softness and color only; not identity, pose or background.',
  custom:'Follow only the attached custom instruction.',
  auto:'Apply only the intended reference property; do not override assigned roles.',
  none:'General visual reference: optional cues only; never override the Base, specified roles or requested edit.'
});
export function supportsReferenceGuidance(p){
  return p?.type==='image' && p.mode==='image' && (!p.engine || ['gptimage','seedream55','seedream','seedreamlite','gemini','gemini21','flash','kling','qwen3','krea3'].includes(p.engine));
}
const characterAngles=new Map([
  ['face-front','front face: facial identity, natural skin pigmentation and texture'],
  ['face-side','profile: facial geometry and depth'],
  ['body-front','full-body front: physique, build and anatomical proportions'],
  ['body-back','full-body back: rear silhouette, build and anatomical proportions']
]);
const screenshotGuidance='Omit screenshot overlays, app controls, navigation buttons and browser chrome. Preserve real scene objects, intentional graphics, watermarks and attribution.';
export function normalizeReferenceLabel(x){
  const role=REFERENCE_ROLES.some(([id])=>id===x?.role)?x.role:'none';
  const label={name:String(x?.name||'').replace(/[\r\n]/g,' ').slice(0,180),role,note:String(x?.note||'').trim().slice(0,300)};
  if(characterAngles.has(x?.characterView))label.characterView=x.characterView;
  if(x?.roleExplicit===true&&(label.characterView||x.elementCategory==='characters'))label.roleExplicit=true;
  // Persist the grouped Element's ID through provider quotes and History.
  if(/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(String(x?.elementId||''))){
    label.elementId=String(x.elementId).slice(0,40);
    label.elementName=String(x.elementName||'').replace(/[\r\n<>]/g,' ').trim().slice(0,70);
    if(['characters','locations','outfits','props'].includes(x.elementCategory))
      label.elementCategory=x.elementCategory;
    if(Number.isInteger(x.elementView)&&x.elementView>=0&&x.elementView<8)
      label.elementView=x.elementView;
    if(Number.isInteger(x.elementCount)&&x.elementCount>=1&&x.elementCount<=8)
      label.elementCount=x.elementCount;
    if(label.elementCategory==='characters'){
      if(x.characterSignature)label.characterSignature=String(x.characterSignature).trim().slice(0,500);
      if(x.characterShot)label.characterShot=String(x.characterShot).trim().slice(0,220);
    }
  }
  if(REFERENCE_TARGETS[role])label.target=REFERENCE_TARGETS[role].some(([id])=>id===x?.target)?x.target:(role==='outfit'?'full':'');
  return label;
}
// Auto is a deterministic interpretation of direction and stored metadata,
// not a claim that the system has visually analyzed an untagged photograph.
const autoProperties=[
  ['identity',/\b(face|facial identity|facial features|rostro|cara)\b/i],
  ['body',/\b(body|physique|build|silhouette|proportions|cuerpo|silueta|proporciones)\b/i],
  ['outfit',/\b(outfit|wardrobe|clothes|clothing|garment|dress|jacket|ropa|vestuario|atuendo)\b/i],
  ['room',/\b(environment|background|location|setting|room|scene|fondo|ubicacion|entorno)\b/i],
  ['lighting',/\b(lighting|light direction|illumination|iluminacion|luz)\b/i],
  ['style',/\b(style|aesthetic|palette|color grading|estilo|paleta)\b/i],
  ['pose',/\b(pose|posture|postura)\b/i],
  ['composition',/\b(composition|framing|camera angle|composicion|encuadre)\b/i],
  ['object',/\b(object|prop|product|objeto|producto)\b/i]
];
function requestedProperty(value){
  const text=String(value||'').normalize('NFD').replace(/\p{M}/gu,'');
  const clauses=text.split(/[.!?;,\n]+/).filter(clause=>
    /\b(use|match|copy|transfer|apply|adapt|replace|swap|change|take|usar|usa|copia|transfiere|aplica|adapta|reemplaza|cambia|sustituye)\b/i.test(clause)&&
    !/\b(do not|don't|never|no cambiar|no reemplazar)\b/i.test(clause));
  const actionable=clauses.join(' ');
  const person=/\b(?:replace|swap|use|match|transfer|reemplaza|sustituye|usa)\s+(?:(?:the|this|that|same|primary|main|selected|attached|saved|base|original|la|el|este|esta)\s+)*(?:person|woman|man|subject|character|model|persona|mujer|hombre|personaje|modelo)\b/i.test(actionable);
  const hits=autoProperties.filter(([,pattern])=>pattern.test(actionable)).map(([role])=>role);
  if(person&&!hits.some(role=>!['identity','body'].includes(role)))return 'person';
  if(hits.length===2&&hits.includes('identity')&&hits.includes('body'))return 'person';
  return hits.length===1?hits[0]:'';
}
export function resolveAutoReferenceRoles(direction,labels=[],settings={}){
  const roles=labels.map(normalizeReferenceLabel),text=String(settings.customerPrompt??settings.moodOriginalPrompt??direction??'');
  const clauses=text.split(/[.!?;\n,]+/),global=requestedProperty(text);
  const numbered=clauses.some(clause=>/\b(?:reference|ref|photo|image|foto|imagen)\s*#?\s*\d+\b/i.test(clause));
  const issues=[],wholePersonIndices=[];
  const effective=roles.map((ref,index)=>{
    if(ref.role!=='auto')return ref;
    const named=clauses.filter(clause=>new RegExp('\\b(?:reference|ref|photo|image|foto|imagen)\\s*#?\\s*'+(index+1)+'\\b','i').test(clause)).join(' ');
    const specific=requestedProperty(named);
    const metadata={characters:'person',outfits:'outfit',locations:'room',props:'object'}[ref.elementCategory]||
      (ref.characterView?.startsWith('face-')?'identity':ref.characterView?.startsWith('body-')?'body':'');
    const note=requestedProperty(ref.note);
    const resolved=specific||note||metadata||(!numbered?global:'');
    if(!resolved){
      issues.push('Reference '+(index+1)+': what should this photograph control? Choose Identity, Body, Clothing, Environment, Lighting, Style or General.');
      return ref;
    }
    if(resolved==='person')wholePersonIndices.push(index);
    return {...ref,role:resolved==='person'?'identity':resolved,...(resolved==='outfit'?{target:'full'}:{})};
  });
  return {effective,issue:issues[0]||'',wholePersonIndices};
}
// Historical prompts may lack reliable provenance. Never inject a recognized
// compiled map into the editor; keep the saved record itself unchanged.
export function originalImageDirection(settings={}){
  if(typeof settings.customerPrompt==='string')return {text:settings.customerPrompt,known:true};
  if(typeof settings.moodOriginalPrompt==='string')return {text:settings.moodOriginalPrompt,known:true};
  const text=typeof settings.prompt==='string'?settings.prompt:'';
  if(text===AUTO_IMAGE_REINTERPRET_PROMPT||text===AUTO_IDENTITY_PERSON_TRANSFER_PROMPT)return {text:'',known:false};
  if(/(?:^|\n)\s*(?:REFERENCE MAP\b|REQUESTED IMAGE:|PV LAB MOOD\s*\/|REVIEWED REPLACEMENT:|ELEMENT CONTINUITY:|WHOLE-PERSON TRANSFER:)/i.test(text))
    return {text:'',known:false};
  return {text,known:false};
}
// Derive records from the actual compiler output, not a second enhancement pass.
export function imagePromptRecords(settings,providerPrompt){
  const original=settings.customerPrompt;
  if(typeof original!=='string')return null;
  const authored=original.trim(),final=String(providerPrompt||'');
  let enhancement=final;
  if(authored){
    const marker='REQUESTED IMAGE: '+authored,at=final.lastIndexOf(marker);
    if(at>=0)enhancement=final.slice(0,at)+final.slice(at+marker.length);
    else if(final===authored)enhancement='';
    else if(final.startsWith(authored+'\n'))enhancement=final.slice(authored.length);
    else if(final.indexOf(authored)>=0&&final.indexOf(authored)===final.lastIndexOf(authored)){
      const i=final.indexOf(authored);enhancement=final.slice(0,i)+final.slice(i+authored.length);
    }
  }
  return {customerPrompt:original,promptEnhancement:enhancement.trim(),providerPrompt:final};
}

export function builtInMoodReferenceCount(settings={}){
  if(settings.moodId==='hong-kong-nights')return hongKongReferenceCount(settings);
  return settings.type==='image'&&settings.mode==='image'&&['berlin-rave','dreamcore','synthetic-romance'].includes(settings.moodId)&&['gptimage','seedream55','seedream','seedreamlite','gemini','gemini21'].includes(settings.engine)?3:0;
}
export function referenceGuidanceError(labels,settings={}){
  const hkError=hongKongReferenceError(settings,labels.length);if(hkError)return hkError;
  if(settings.moodId!=='hong-kong-nights'&&builtInMoodReferenceCount(settings)&&labels.length>7)return ({'dreamcore':'Dreamcore','synthetic-romance':'Synthetic Romance','berlin-rave':'Berlin Rave'}[settings.moodId])+' accepts up to 7 uploaded photos. Remove a photo or choose another mood.';
  if(labels.filter(r=>r.role==='base').length>1)return 'Choose one Base image. Assign the other references only the properties to copy.';
  if(labels.findIndex(r=>r.role==='base')>0)return 'Move the Base image to Reference 1. The first image also controls the automatic aspect ratio.';
  // General is intentionally optional. Auto must have interpretable intent.
  if(typeof settings.customerPrompt==='string'||typeof settings.prompt==='string'){
    const auto=resolveAutoReferenceRoles(settings.prompt,labels,settings);if(auto.issue)return auto.issue;
  }
  for(let i=0;i<labels.length;i++){
    const r=labels[i];
    if(r.role==='detail'&&!r.target)return 'Choose a detail for Reference '+(i+1)+'.';
    if(r.role==='custom'&&!r.note?.trim())return 'Add a custom instruction for Reference '+(i+1)+'.';
  }
  return '';
}
export function canUseReferenceGuidance(labels){
  return !referenceGuidanceError(labels) && labels[0]?.role==='base' && labels.slice(1).some(r=>(r.role!=='none'&&r.role!=='base')||r.note?.trim());
}
export function referenceInstruction(raw,index){
  const r=normalizeReferenceLabel(raw),target=REFERENCE_TARGETS[r.role]?.find(([id])=>id===r.target)?.[1];
  if(r.role==='style'&&r.name.startsWith('Fallen Angel style - '))
    return 'Reference '+(index+1)+' [Curated scene / physical wings]: '+r.note;
  let instruction=descriptions[r.role];
  if(r.role==='identity'&&r.elementCategory==='characters'&&!r.roleExplicit)instruction='Match this person’s visible identity, skin and hair. Follow the view and its assigned properties.';
  if(r.role==='detail')instruction='Use only the '+(target||'selected detail').toLowerCase()+' as a localized visual reference. Match it to the final composition perspective and lighting. Do not copy the reference person, overall pose, clothing or background.';
  if(r.role==='outfit')instruction='Use only the '+(target||'full outfit').toLowerCase()+'. Fit it to the target subject and pose. Do not copy the wearer, face, body, camera or background.';
  if(r.role==='object')instruction='Use only the '+(target||'object').toLowerCase()+', including its shape and material. Match the target perspective and lighting. Do not copy people or background.';
  return 'Reference '+(index+1)+' ['+(REFERENCE_ROLES.find(([id])=>id===r.role)?.[1]||r.role)+(target?' / '+target:'')+']: '+instruction+(r.note?' Note: '+r.note:'');
}
function compactReferenceInstruction(raw,index,describedRoles){
  const r=normalizeReferenceLabel(raw),target=REFERENCE_TARGETS[r.role]?.find(([id])=>id===r.target)?.[1];
  if(r.role==='style'&&r.name.startsWith('Fallen Angel style - '))
    return 'Reference '+(index+1)+' [Curated scene / wings]: '+r.note;
  // Curated Dream Blur Style notes already say OPTICS ONLY; don't repeat the generic instruction.
  if(r.role==='style'&&r.name.startsWith('Dream Blur style - '))
    return 'Reference '+(index+1)+' [Style optics / '+r.name.slice('Dream Blur style - '.length)+']: '+r.note;
  if(r.role==='style'&&r.name.startsWith('Fisheye 2000 style - '))
    return 'Reference '+(index+1)+' [Style optics / '+r.name.slice('Fisheye 2000 style - '.length)+']: '+r.note;
  const label='Reference '+(index+1)+' ['+(REFERENCE_ROLES.find(([id])=>id===r.role)?.[1]||r.role)+(target?' / '+target:'')+']';
  const note=r.note?' Note: '+r.note:'';
  if(describedRoles){
    const key=r.role+'/'+(r.target||'');
    if(describedRoles.has(key))return label+note;
    describedRoles.add(key);
  }
  let instruction=compactDescriptions[r.role];
  if(r.role==='identity'&&r.elementCategory==='characters'&&!r.roleExplicit)instruction='Match visible identity, skin and hair; follow the assigned view.';
  if(r.role==='detail')instruction='Use only the '+(target||'selected detail').toLowerCase()+' as a localized visual reference; match camera and lighting. Do not copy the wearer, overall pose, outfit or scene.';
  if(r.role==='outfit')instruction='Use only the '+(target||'full outfit').toLowerCase()+'. Fit it to the target subject and pose. Do not copy the wearer, face, body, camera or background.';
  if(r.role==='object')instruction='Use only the '+(target||'object').toLowerCase()+' and its shape/materials; match perspective and lighting. Do not copy people or scene.';
  return label+': '+instruction+note;
}
// Multiple photographs from one Element are viewpoints of one subject, not
// independent scene or identity requests. This is not trained LoRA fidelity.
export function elementContinuityGuidance(labels=[]){
  const groups=new Map();
  for(const label of labels){
    if(!label?.elementId)continue;
    const entry=groups.get(label.elementId);
    if(entry){entry.count++;continue;}
    groups.set(label.elementId,{name:label.elementName||'Element',
      category:label.elementCategory||'',count:1});
  }
  if(!groups.size)return '';
  return 'ELEMENT CONTINUITY: '+[...groups.values()].map(group=>{
    const subject=group.category==='locations'?'ONE actual place with consistent physical architecture and fixed furniture':
      group.category==='characters'?'ONE consistent person, facial identity and hair':
      group.category==='outfits'?'ONE outfit with consistent garments and materials':
      'ONE consistent object with fixed shape and markings';
    return '@'+group.name+': the '+group.count+' selected viewpoint'+(group.count===1?'':'s')+
      ' describe '+subject+'. Do not average different angles into a hybrid object, person or room.';
  }).join(' ');
}
function elementReferenceInstructions(labels,compact=false,describedRoles){
  const continuity=elementContinuityGuidance(labels);
  return [...(continuity?[continuity]:[]),
    ...labels.map((ref,index)=>compact?compactReferenceInstruction(ref,index,describedRoles):referenceInstruction(ref,index))];
}
export function replacementReferenceGuidance(settings={}){
  const replacement=settings.replacement;
  if(!replacement)return '';
  const sources=settings.referenceSourceIds||[],destinations=replacement.referenceSourceIds||[];
  const numbers=sources.map((id,index)=>destinations.includes(id)?index+1:null).filter(Boolean);
  const refs=numbers.length?'References '+numbers.join(', '):'the designated replacement references';
  const scopes={
    face:'Use '+refs+' for facial identity only. Retain the Base hair, build, pose and clothing unless the written request explicitly changes them.',
    person:'Use '+refs+' for the selected person’s face, hair and build supported by full-body reference views. Face-only views do not establish a new physique. Match natural pigmentation, skin texture, hair and anatomical proportions where visible. Additional views reinforce supported traits. The Base controls pose, expression, composition, camera, environment, light and clothing design. Fit its clothing to the replacement physique. Honor explicit user roles and instructions.',
    garment:'Transfer only the selected garment from '+refs+' and fit it to the Base person’s existing build and pose. Preserve facial identity, hair, skin, hands and other clothing unless explicitly changed.',
    outfit:'Transfer the requested outfit from '+refs+' and fit the clothing to the Base person’s existing build and pose. Preserve their facial identity, hair, skin and hands unless explicitly changed.',
    object:'Transfer the selected object’s design, shape and materials from '+refs+'. Match the Base perspective, scale and lighting. Preserve the people, hands and other objects unless explicitly changed.'
  };
  const guidance=scopes[replacement.scope];
  if(!guidance)return '';
  return 'REVIEWED REPLACEMENT: '+guidance+' The written request and this scope determine which saved properties apply. Saved full-appearance defaults do not request additional changes. Preserve the Base framing, camera and other subjects unless explicitly changed.';
}
// Remove only exact Library-generated prefixes from the provider copy. The
// original role, user suffix and complete saved note remain in job settings.
function libraryDefault(ref){
  if(ref.elementCategory!=='characters')return '';
  const prefix='Character @'+ref.elementName+': ';
  return ['match facial identity only. Do not copy clothing, pose, light or background.',
    'use this person, including recognizable face, hair and clothing. Do not copy the original background or pose.']
    .map(text=>prefix+text).find(text=>ref.note===text||ref.note.startsWith(text+' '))||'';
}
// A selected Character owns the replacement person's visible identity and build.
// Typed direction supplements that selection; it must not turn it into a face-only edit.
const CHARACTER_PERSON_RULE='WHOLE-PERSON TRANSFER: The selected Character views describe one person. Transfer their facial geometry, skin, hair and visible physique, silhouette and anatomical proportions. Do not retain or blend the original Base person’s facial identity or build. Base controls pose, expression, camera, composition, environment, lighting and clothing design unless explicitly changed; fit clothing to the replacement person. Honor explicit roles and customer direction. Match coherent perspective, shadows and anatomy.';
function typedCharacterTransfer(direction,roles,settings){
  if(roles[0]?.role!=='base'||settings.replacement||settings.moodId)return false;
  const text=String(direction||'').trim();
  if(!text||text===AUTO_IDENTITY_PERSON_TRANSFER_PROMPT)return false;
  // Existing reviewed replacements retain their scope. A direct, explicitly
  // localized request must not be silently promoted to whole-person transfer.
  if(/\b(?:face|body|clothing|outfit|background|lighting|style)\s+only\b|\bonly\s+(?:change|replace|swap|edit|transfer)\s+(?:the\s+)?(?:face|body|clothing|outfit|background|lighting|style)\b|\b(?:replace|swap)\s+(?:the\s+)?face\b/i.test(text))return false;
  return roles.some(ref=>ref.elementCategory==='characters'&&!ref.roleExplicit&&['identity','body'].includes(ref.role));
}
function characterPromptMap(roles,settings){
  const scope=settings.replacement?.scope,lines=[],signatures=new Set();
  const effective=roles.map((ref,index)=>{
    const prefix=libraryDefault(ref);
    const selected=!scope||Boolean(settings.replacement?.referenceSourceIds?.includes(settings.referenceSourceIds?.[index]));
    const person=selected&&scope==='person',face=selected&&scope==='face';
    const identity=ref.role==='identity'||ref.role==='body'||(ref.role==='custom'&&Boolean(prefix));
    const character=Boolean(ref.characterView)||ref.elementCategory==='characters';
    if(character&&identity&&selected){
      let angle=characterAngles.get(ref.characterView);
      if((face||(ref.roleExplicit&&ref.role==='identity'))&&ref.characterView?.startsWith('body-'))angle='use only visible facial details';
      if(ref.role==='body'&&ref.characterView?.startsWith('face-'))angle='body only where visible';
      if(angle)lines.push('Photo '+(index+1)+' ('+ref.characterView+'): '+angle+'.');
    }
    if(ref.characterSignature&&!signatures.has(ref.elementId)){
      signatures.add(ref.elementId);
      lines.push('@'+ref.elementName+' visual signature (within assigned roles): '+ref.characterSignature);
    }
    if(ref.characterShot)lines.push('Photo '+(index+1)+' visual profile: '+ref.characterShot);
    const replaceDefault=(person||face||(!scope&&ref.role==='identity'))&&prefix;
    const bodyView=!face&&!ref.roleExplicit&&ref.role==='identity'&&ref.characterView?.startsWith('body-');
    return {...ref,role:bodyView?'body':ref.role,note:replaceDefault?ref.note.slice(prefix.length).trimStart():ref.note};
  });
  const grouped=roles.some(ref=>ref.elementCategory==='characters'&&!ref.roleExplicit&&['identity','body'].includes(ref.role));
  return {effective,lines,characterContinuity:!scope&&grouped};
}
export function compileImagePrompt(direction,labels=[],settings={}){
  // Keep authored Mood and user direction intact. Base edits use the established
  // concise role map. Text-only Dream Blur also needs that map for its four
  // automatic Style photographs, or the verbose no-Base wrapper alone can push
  // the complete provider prompt beyond 5,000 characters.
  // Custom references-only workflows start with their detailed role map.
  const interpretation=resolveAutoReferenceRoles(direction,labels,settings);
  const normalized=interpretation.effective;
  const typedTransfer=typedCharacterTransfer(direction,normalized,settings)||(normalized[0]?.role==='base'&&!settings.replacement&&!settings.moodId&&Boolean(String(direction||'').trim())&&interpretation.wholePersonIndices.length>0);
  const {effective:roles,lines,characterContinuity}=characterPromptMap(normalized,settings);
  labels=roles;
  const photoRules=compact=>roles.length?[...lines,characterContinuity&&(compact
    ?'Match visible identity, skin, hair and build within assigned roles.'
    :'Use the Character views together for recognizable identity, natural skin and hair, and physique where visible. Additional views reinforce visible traits. Follow individual roles and written directions.'),
    screenshotGuidance].filter(Boolean).join('\n'):'';
  const replacement=replacementReferenceGuidance(settings);
  const reviewedPrompt=compactReviewedReplacementPrompt(direction,roles,settings,[replacement,photoRules(false)].filter(Boolean).join('\n'));
  if(reviewedPrompt!==null){
    const limit=settings.engine==='seedreamlite'?3000:5000;
    const hk=hongKongReferenceCount(settings)?hongKongReferenceGuidance(roles.length,settings.engine==='seedreamlite'):'';
    const mood=builtInMoodInstructions(roles,settings,reviewedPrompt,hk,limit);
    return mood?reviewedPrompt+'\n\n'+mood:reviewedPrompt;
  }
  // Also use the concise role map when a user supplies General/Identity photos
  // in References Only along with the four canonical Dream Blur optical photos.
  // Every custom role/note and the complete authored Mood are preserved.
  const curatedDreamBlurStyles=settings?.moodId==='dream-blur'&&
    roles.some(ref=>ref.role==='style'&&ref.name.startsWith('Dream Blur style - '));
  const curatedFisheyeStyles=settings?.moodId==='fisheye-2000'&&
    roles.some(ref=>ref.role==='style'&&ref.name.startsWith('Fisheye 2000 style - '));
  // Multi-photo Characters retain every saved note within the provider budget.
  const compact=roles.filter(ref=>ref.elementCategory==='characters').length>=3||Boolean(settings?.moodId&&
    (hongKongReferenceCount(settings)||(settings.referenceMode!=='references'&&roles.some(ref=>ref.role==='base'))||curatedDreamBlurStyles||curatedFisheyeStyles));
  const autoPersonTransfer=roles[0]?.role==='base'&&!settings?.moodId&&roles.slice(1).some(ref=>ref.role==='identity')&&(!String(direction||'').trim()||String(direction||'').trim()===AUTO_IDENTITY_PERSON_TRANSFER_PROMPT);
  const authored=compact?compileCompactUserImagePrompt(direction,labels,autoPersonTransfer,false,typedTransfer):compileUserImagePrompt(direction,labels,autoPersonTransfer,typedTransfer);
  const limit=settings.engine==='seedreamlite'?3000:5000;
  const original=[photoRules(false),authored,replacement].filter(Boolean).join('\n\n');
  const hkGuidance=hongKongReferenceCount(settings)?hongKongReferenceGuidance(labels.length,settings.engine==='seedreamlite'):'';
  const quality=typedTransfer?'':imageQualityGuidance(direction,labels,settings,original.length+hkGuidance.length);
  const withQuality=quality?[original,quality].filter(Boolean).join('\n\n'):original;
  const mood=builtInMoodInstructions(labels,settings,withQuality,hkGuidance,limit);
  const full=mood?[withQuality,mood].filter(Boolean).join('\n\n'):withQuality;
  if(full.length<=limit||!roles.length||String(direction||'').trim().length>limit)return full;

  // Hold the Mood, optional quality guidance and replacement scope fixed.
  // Only the automatic reference map may change, including for saved Characters.
  const assemble=map=>[photoRules(true),map,replacement,quality,mood].filter(Boolean).join('\n\n');
  let shortest=full;
  if(!compact){
    const concise=assemble(compileCompactUserImagePrompt(direction,labels,autoPersonTransfer,false,typedTransfer));
    if(concise.length<=limit)return concise;
    if(concise.length<shortest.length)shortest=concise;
  }
  const shared=assemble(compileCompactUserImagePrompt(direction,labels,autoPersonTransfer,true,typedTransfer));
  return shared.length<shortest.length?shared:shortest;
}
function builtInMoodInstructions(labels,settings,prompt,hkGuidance,limit){
  const count=builtInMoodReferenceCount(settings);
  if(!count)return '';
  if(settings.moodId==='hong-kong-nights'){
    if([prompt,hkGuidance].filter(Boolean).join('\n\n').length>limit)
      return hongKongReferenceGuidance(labels.length,true);
    return hkGuidance;
  }
  const numbers=Array.from({length:count},(_,i)=>labels.length+i+1).join(', ');
  const source=labels.some(r=>r.role==='base')
    ?'The user Base controls identity, body, pose, subject count, framing and location; honor explicitly requested changes.'
    :'These are not Base or identity images. Compose the requested subject and scene independently; user references retain their assigned roles.';
  if(settings.moodId==='synthetic-romance')return 'SYNTHETIC ROMANCE BUILT-IN REFERENCES '+numbers+': Anatomy, materials and film atmosphere only. Borrow articulated black-chrome anatomy, connected mechanisms, narrow optical reflections, fine 35mm grain, red practicals, cold-white spill, spatial haze and human tenderness. Apply the selected morphology and intensity to the requested subject. User Base and assigned roles control facial identity, subject count, proportions, pose, crop and camera; allow the mood-requested body reconstruction. These are not Base or identity images. Never import their faces, couple, kiss, embrace, poses, duplicated silhouettes or corridor layout. Follow explicit user direction and Lock Identity.';
  if(settings.moodId==='dreamcore')return 'DREAMCORE BUILT-IN REFERENCES '+numbers+': Style, optical diffusion and atmospheric materials only. Borrow luminous depth, broad soft halation, pearly reflections and physical mist; apply coherently to skin, clothing AND environment at selected intensity. Rough concrete stays rough. User sources and assigned roles control identity and camera, while the mood may recolor garments and rebuild incompatible local supports. Do not copy trains, pools, furniture, clouds, people or layouts. User instructions and assigned roles take priority.';
  return 'BERLIN RAVE BUILT-IN REFERENCES '+numbers+': outfit construction, compatible hair styling and flash ONLY, never identity. '+source+' At every intensity, even 100%, retain source face, skin tone, proportions and human/robot/cyborg anatomy. Dress the source body: robot plating, joints, cables and mechanical limbs remain; never turn them into skin. Match source presentation, not reference gender. Hair cues preserve hairline, texture and character design. Keep the main pose. Never import reference faces, bodies, characters, poses or DJ equipment. Explicit user instructions and assigned reference roles take priority.';
}
function compileUserImagePrompt(direction,labels=[],autoPersonTransfer=false,typedTransfer=false){
  const prompt=String(direction||'').trim();
  if(!labels.length)return prompt;
  const hasBase=labels.some(r=>r.role==='base');
  if(!hasBase)return ['REFERENCE MAP (same order as the attached images). Create a new image, not an edit of any one reference. There is no base image. Image order does not assign priority or composition. Honor each explicitly assigned property; treat General references as optional visual guidance only where relevant to the request. Identity defines facial features; Body defines physique and proportions, not pose. Compose the new scene, pose, clothing, framing and lighting according to the prompt unless a reference is explicitly assigned that property. Keep one consistent subject when the references show the same person.',...elementReferenceInstructions(labels),'REQUESTED IMAGE: '+(prompt||'Create one cohesive new image inspired by the supplied photographs. Use their relevant details and aesthetics as visual guidance, preserving any consistently depicted person when applicable. Compose the new scene independently.')].join('\n');
  const rules=typedTransfer?CHARACTER_PERSON_RULE:autoPersonTransfer?'REFERENCE MAP (same order as the attached images). No written direction: replace the main Base person with the single person shown in the Identity photos. Transfer their face, skin, hair and body proportions when visible; preserve the Base pose, camera, scene and outfit coverage. Other explicit roles retain their assigned control. Match coherent perspective, lighting and shadows.':'REFERENCE MAP (same order as the attached images). Respect explicitly assigned properties. General references supply only cues relevant to the request; the Base supplies everything else; other roles change only their assigned property. A separate Pose role changes posture only. Identity references define the person; detail, clothing and object references do not replace that identity. Match the final lighting consistently. Follow explicit requested changes.';
  const hasExplicitRoles=labels.slice(1).some(ref=>ref.role&&ref.role!=='none'&&ref.role!=='base');
  const defaultDirection=autoPersonTransfer?AUTO_IDENTITY_PERSON_TRANSFER_PROMPT:hasExplicitRoles?'Apply the assigned reference properties to the base image, preserving everything else.':AUTO_IMAGE_REINTERPRET_PROMPT;
  return [rules,...elementReferenceInstructions(labels),'REQUESTED IMAGE: '+(prompt||defaultDirection)].join('\n');
}

function compileCompactUserImagePrompt(direction,labels=[],autoPersonTransfer=false,shareRoleRules=false,typedTransfer=false){
  const prompt=String(direction||'').trim();
  if(!labels.length)return prompt;
  const hasBase=labels.some(r=>r.role==='base');
  const instructions=elementReferenceInstructions(labels,true,shareRoleRules?new Set():undefined);
  if(!hasBase){
    const rules=shareRoleRules
      ?'There is no base image. Compose from the direction. Keep one subject across its matching views.'
      :'REFERENCE MAP (attached image order). There is no base image. Create a new composition from the direction. Each role provides only its assigned property; General images offer optional cues. Identity defines the face, Body defines body proportions, Pose defines posture. Keep one consistent subject across matching identity references; never import unrelated people or scenes.';
    return [rules,...instructions,'REQUESTED IMAGE: '+(prompt||'Create a cohesive new image inspired by the supplied photographs; follow assigned roles and compose the scene independently.')].join('\n');
  }
  let rules='REFERENCE MAP (attached image order). Base supplies everything else. Each supporting role changes only its named property: Identity sets the face, Body sets proportions, Pose sets posture. General references are optional cues. Respect explicit user edits and match the final perspective and light.';
  if(labels.some(ref=>ref.elementCategory==='characters'))rules='REFERENCE MAP (attached image order). Follow each Character view and its assigned properties. Keep Base pose, expression, camera, environment, lighting and clothing design. Fit garments to the referenced physique. Explicit user edits take priority.';
  if(shareRoleRules)rules='Edit the Base. Only assigned properties or explicit edits override it. Match its light and perspective.';
  if(typedTransfer)rules=CHARACTER_PERSON_RULE;
  if(autoPersonTransfer)rules='REFERENCE MAP (attached image order). No written direction: Identity photos together define the replacement person, including face, skin, hair and supported body shape; Base controls pose, camera, setting, wardrobe and other people. Other explicit roles retain control. Integrate realistic lighting and perspective.';
  const hasExplicitRoles=labels.slice(1).some(ref=>ref.role&&ref.role!=='none'&&ref.role!=='base');
  const defaultDirection=autoPersonTransfer?AUTO_IDENTITY_PERSON_TRANSFER_PROMPT:hasExplicitRoles?'Apply the assigned reference properties to the base image; preserve everything else.':AUTO_IMAGE_REINTERPRET_PROMPT;
  return [rules,...instructions,'REQUESTED IMAGE: '+(prompt||defaultDirection)].join('\n');
}

import {imageModelLabel} from './model-labels.js?gptImage=20261125v1';

import {historyMoodId} from './image-history-mood.js?v=20261128-history-sync1';

// Saved job parameters, never image recognition, determine gallery categories.
// Older reference-only jobs without a Character/LoRA link remain "Without saved character".
export const IMAGE_HISTORY_MODEL_LABELS=Object.freeze([
  'GPT Image 2.6','Seedream 5.5','Seedream 5 Pro','Seedream 5 Lite','Seedream Flash',
  'Higgsfield Soul 2','Ideogram 4.5','FLUX Kontext Max',
  'Qwen Image 3.0','Qwen Image 2.1 Edit','Krea 3','Krea 2 LoRA',
  'Nano Banana Pro','Nano Banana 2.1','Kling V3','PV Soul',
  'Z-Image Spicy','FLUX Precision Edit','FLUX Controlled Pose',
  'Object Eraser','FASHN Try-On','FASHN Try-On Max'
]);

export function usesSavedCharacter(settings={}){
  const p=settings&&typeof settings==='object'?settings:{};
  if(typeof p.characterId==='string'&&p.characterId.trim())return true;
  return Array.isArray(p.referenceRoles)&&p.referenceRoles.some(ref=>
    ref&&String(ref.elementCategory||'').toLowerCase()==='characters'&&ref.elementId
  );
}

export function hasImageHistoryFilter(filters={}){
  return !!(filters.mood||filters.model||filters.character);
}

export function matchesImageHistoryFilters(job,filters={}){
  const p=job?.settings;
  if(!p||p.type!=='image')return false;
  const mood=historyMoodId(p);
  if(filters.mood&&(filters.mood==='none'?!!mood:mood!==filters.mood))return false;
  if(filters.model&&imageModelLabel(p)!==filters.model)return false;
  if(filters.character){
    const linked=usesSavedCharacter(p);
    if(filters.character==='saved'&&!linked)return false;
    if(filters.character==='none'&&linked)return false;
  }
  return true;
}

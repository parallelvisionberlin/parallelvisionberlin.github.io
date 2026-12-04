// The authenticated Image gallery already stores Mood, model and Character
// metadata in jobs.params. Filter on that saved JSON before cursor pagination.
// This is read-only: no migration or per-image metadata rewrite is required.
import {HISTORY_MOOD_NAMES,HISTORY_MOOD_REFERENCE_VERSIONS,historyMoodHeaders} from '../lab/image-history-mood.js';

const sqlLiteral=value=>"'"+value.replaceAll("'","''")+"'";
const savedMood="COALESCE(json_extract(params,'$.moodId'),'')";
const savedPrompt="CHAR(10)||COALESCE(json_extract(params,'$.prompt'),'')";
const recipeTests=Object.entries(HISTORY_MOOD_NAMES).map(([id,name])=>[id,'('+historyMoodHeaders(id,name).map(header=>'INSTR('+savedPrompt+','+sqlLiteral(header)+')>0').join(' OR ')+')']);
const recipeCase='CASE '+recipeTests.map(([id,condition])=>'WHEN '+condition+' THEN '+sqlLiteral(id)).join(' ') + " ELSE '' END";
const referenceCase="CASE json_extract(params,'$.moodReferenceVersion') "+Object.entries(HISTORY_MOOD_REFERENCE_VERSIONS).map(([version,id])=>'WHEN '+sqlLiteral(version)+' THEN '+sqlLiteral(id)).join(' ')+" ELSE '' END";
export const HISTORY_IMAGE_MOOD_SQL='CASE WHEN '+savedMood+"<>'' THEN "+savedMood+
  " WHEN COALESCE(json_extract(params,'$.customMoodBoardId'),'')<>'' THEN 'custom'"+
  ' ELSE COALESCE(NULLIF('+referenceCase+",''),CASE WHEN INSTR("+savedPrompt+",CHAR(10)||'PV LAB MOOD / ')>0 AND ("+
  recipeTests.map(([,condition])=>'CAST('+condition+' AS INTEGER)').join('+')+
  ')=1 THEN '+recipeCase+" ELSE '' END) END";

const model="LOWER(COALESCE(json_extract(params,'$.model'),''))";
const engine="LOWER(COALESCE(json_extract(params,'$.engine'),''))";
const provider="LOWER(COALESCE(json_extract(params,'$.provider'),''))";
const mode="LOWER(COALESCE(json_extract(params,'$.mode'),''))";
const proModel="LOWER(COALESCE(json_extract(params,'$.soulProModel'),''))";
const trainer="LOWER(COALESCE(json_extract(params,'$.trainer'),''))";

// Mirrors lab/model-labels.js ordering. These are actual saved provider routes,
// not user-supplied prompt text or inferred content of the generated image.
export const HISTORY_IMAGE_MODEL_SQL=[
  'CASE',
  `WHEN ${mode}='soul-id-training' THEN 'Soul ID training'`,
  `WHEN ${engine}='soul' THEN CASE WHEN ${trainer}='krea2' OR ${model}='fal-ai/krea-2/turbo/lora' THEN 'Krea 2 LoRA' ELSE 'PV Soul' END`,
  `WHEN (${engine}='soulpro' OR ${provider}='higgsfield') THEN CASE
    WHEN ${model} LIKE 'higgsfield-ai/soul/v2/%' THEN 'Higgsfield Soul 2'
    WHEN ${model} LIKE 'ideogram/v4.5/%' THEN 'Ideogram 4.5'
    WHEN ${model} LIKE 'fal-ai/flux-pro/kontext/max/%' THEN 'FLUX Kontext Max'
    WHEN ${proModel}='soul2' THEN 'Higgsfield Soul 2'
    WHEN ${proModel}='ideogram45' THEN 'Ideogram 4.5'
    WHEN ${proModel}='kontextmax' THEN 'FLUX Kontext Max'
    WHEN ${engine}='soulpro' THEN 'PV Soul Pro' ELSE 'Higgsfield' END`,
  `WHEN ${engine}='fashion' OR ${provider}='fashn' OR INSTR(${model},'/fashn/')>0 THEN
    CASE WHEN INSTR(${model},'tryon-max')>0 OR ${model}='tryon-max' THEN 'FASHN Try-On Max' ELSE 'FASHN Try-On' END`,
  `WHEN ${model} LIKE 'openai/gpt-image-2.6-sunburst/%' THEN 'GPT Image 2.6'`,
  `WHEN ${model} LIKE 'bytedance/seedream-5.0-lite/%' THEN 'Seedream 5 Lite'`,
  `WHEN ${model} LIKE 'bytedance/seedream-5.5/%' THEN 'Seedream 5.5'`,
  `WHEN ${model} LIKE 'bytedance/seedream-5.0-pro/%' THEN 'Seedream 5 Pro'`,
  `WHEN ${model}='bytedance-seed/seedream-5-0-flash' OR ${model} LIKE 'bytedance-seed/seedream-5-0-flash/%' THEN 'Seedream Flash'`,
  `WHEN ${model} LIKE 'bytedance/seedream-5.0-flash/%' THEN 'Seedream Flash'`,
  `WHEN ${model} LIKE 'alibaba/qwen-image-3.0/%' THEN 'Qwen Image 3.0'`,
  `WHEN ${model}='alibaba/qwen-image-2.1/edit' THEN 'Qwen Image 2.1 Edit'`,
  `WHEN ${model}='spicyapi/object-eraser-v1/edit' THEN 'Object Eraser'`,
  `WHEN ${model} LIKE 'alibaba/z-image-spicy/%' THEN 'Z-Image Spicy'`,
  `WHEN ${model} LIKE 'fal-ai/kling-image/v3/%' THEN 'Kling V3'`,
  `WHEN ${model} IN ('krea/v3/edit','krea/v3/text-to-image') THEN 'Krea 3'`,
  `WHEN ${model}='gemini-3-pro-image' OR ${model} LIKE 'gemini-3-pro-image-%' THEN 'Nano Banana Pro'`,
  `WHEN ${model}='gemini-nano-banana-2.1' OR ${model} LIKE 'gemini-nano-banana-2.1-%' THEN 'Nano Banana 2.1'`,
  `WHEN ${engine}='fal' OR ${mode} IN ('controlled-pose','controlled-repair') THEN
    CASE WHEN ${mode}='controlled-repair' OR INSTR(${model},'inpainting')>0 THEN 'FLUX Precision Edit' ELSE 'FLUX Controlled Pose' END`,
  `WHEN ${model}='' THEN CASE ${engine}
    WHEN 'gptimage' THEN 'GPT Image 2.6'
    WHEN 'seedream55' THEN 'Seedream 5.5'
    WHEN 'seedream' THEN 'Seedream 5 Pro'
    WHEN 'seedreamlite' THEN 'Seedream 5 Lite'
    WHEN 'flash' THEN 'Seedream Flash'
    WHEN 'qwen3' THEN 'Qwen Image 3.0'
    WHEN 'krea3' THEN 'Krea 3'
    WHEN 'zspicy' THEN 'Z-Image Spicy'
    WHEN 'kling' THEN 'Kling V3'
    WHEN 'gemini' THEN 'Nano Banana Pro'
    WHEN 'gemini21' THEN 'Nano Banana 2.1'
    ELSE 'Image model' END`,
  "ELSE 'Image model' END"
].join(' ');

const hasSavedCharacter=`(
  NULLIF(TRIM(COALESCE(json_extract(params,'$.characterId'),'')),'') IS NOT NULL
  OR EXISTS (
    SELECT 1 FROM json_each(params,'$.referenceRoles') ref
    WHERE LOWER(COALESCE(json_extract(ref.value,'$.elementCategory'),''))='characters'
      AND NULLIF(TRIM(COALESCE(json_extract(ref.value,'$.elementId'),'')),'') IS NOT NULL
  )
)`;

export const HISTORY_IMAGE_MODEL_LABELS=new Set([
  'GPT Image 2.6','Seedream 5.5','Seedream 5 Pro','Seedream 5 Lite','Seedream Flash',
  'Higgsfield Soul 2','Ideogram 4.5','FLUX Kontext Max','PV Soul Pro','Higgsfield',
  'Qwen Image 3.0','Qwen Image 2.1 Edit','Krea 3','Krea 2 LoRA',
  'Nano Banana Pro','Nano Banana 2.1','Kling V3','PV Soul',
  'Z-Image Spicy','FLUX Precision Edit','FLUX Controlled Pose',
  'Object Eraser','FASHN Try-On','FASHN Try-On Max','Image model','Soul ID training'
]);

export function imageGalleryHistoryQuery(searchParams,allowedMoodIds){
  const kind=searchParams.get('gallery')||'';
  const mood=searchParams.get('mood')||'';
  const model=searchParams.get('model')||'';
  const character=searchParams.get('character')||'';
  if(kind&&!['image'].includes(kind))throw Error('Invalid gallery type.');
  if((mood||model||character)&&kind!=='image')throw Error('Image History filters require an Image gallery.');
  if(mood&&mood!=='none'&&!allowedMoodIds.has(mood))throw Error('Unknown gallery Mood.');
  if(model&&!HISTORY_IMAGE_MODEL_LABELS.has(model))throw Error('Unknown gallery model.');
  if(character&&!['saved','none'].includes(character))throw Error('Unknown gallery Character filter.');
  if(kind!=='image')return {where:'',args:[]};
  const conditions=["json_extract(params,'$.type')='image'"],args=[];
  if(mood){
    if(mood==='none')conditions.push('('+HISTORY_IMAGE_MOOD_SQL+")=''");
    else {conditions.push('('+HISTORY_IMAGE_MOOD_SQL+')=?');args.push(mood);}
  }
  if(model){conditions.push('('+HISTORY_IMAGE_MODEL_SQL+')=?');args.push(model);}
  if(character)conditions.push((character==='saved'?'':'NOT ')+hasSavedCharacter);
  return {where:' AND '+conditions.join(' AND '),args};
}

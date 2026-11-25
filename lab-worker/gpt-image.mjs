// SpicyAPI GPT Image 2.6 Sunburst contract checked 2026-11-25:
// https://spicyapi.ai/models/gpt-image-2-6-sunburst
// Use the existing bound quote, idempotent submission and private archive flow.
export const GPT_IMAGE_TEXT='openai/gpt-image-2.6-sunburst/text-to-image';
export const GPT_IMAGE_EDIT='openai/gpt-image-2.6-sunburst/edit';
export const GPT_IMAGE_RATIOS=Object.freeze(['1:1','16:9','9:16','4:3','3:4','3:2','2:3','21:9','9:21','2:1','1:2','3:1','1:3','5:4','4:5']);
export function gptImageParameters(value,{fail,referenceRoles=[],moodMetadata=()=>({})}={}){
  const prompt=typeof value.prompt==='string'?value.prompt.trim():'';
  const resolution=value.resolution||'1k',aspectRatio=value.aspectRatio||'1:1';
  if(value.type!=='image'||value.engine!=='gptimage'||value.mode!=='image')fail(400,'Choose GPT Image in Image Studio.');
  if(prompt.length>5000)fail(400,'GPT Image directions must fit 5,000 characters.');
  if(!['1k','2k','4k'].includes(resolution)||!GPT_IMAGE_RATIOS.includes(aspectRatio))fail(400,'Choose 1K, 2K or 4K and a supported GPT Image ratio.');
  if(referenceRoles.length>10)fail(400,'GPT Image accepts up to 10 references in PV LAB.');
  return {type:'image',provider:'spicy',engine:'gptimage',model:GPT_IMAGE_TEXT,mode:'image',prompt,
    resolution,aspectRatio,quality:'medium',outputFormat:'png',
    referenceMode:value.referenceMode==='references'?'references':'base',referenceRoles,...moodMetadata(value)};
}
export function gptImageInput(p,referenceCount){
  if(!Number.isInteger(referenceCount)||referenceCount<0||referenceCount>10)throw Error('GPT Image accepts up to 10 references in PV LAB.');
  return {resolution:p.resolution,aspect_ratio:p.aspectRatio,quality:'medium',num_outputs:1,output_format:'png',background:'auto'};
}

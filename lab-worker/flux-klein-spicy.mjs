// SpicyAPI FLUX.2 [klein] 9B LoRA (24 Nov 2026).
// https://spicyapi.ai/models/flux-2-klein-9b-lora/text-to-image
// https://spicyapi.ai/models/flux-2-klein-9b-lora
// Owner-only evaluation until BFL commercial authorization of this provider route is documented.
// Provider cost is ALWAYS verified through the existing live bound /jobs/quote.
export const FLUX_KLEIN9B_TEXT='black-forest-labs/flux-2-klein-9b-lora/text-to-image';
export const FLUX_KLEIN9B_EDIT='black-forest-labs/flux-2-klein-9b-lora/edit';
export const FLUX_KLEIN9B_RATIOS=Object.freeze(['1:1','16:9','9:16','4:3','3:4','3:2','2:3','21:9','9:21']);

function validLoraUrl(raw){
  if(typeof raw!=='string'||!raw||raw.length>2048)return false;
  let url;try{url=new URL(raw);}catch{return false;}
  const host=url.hostname.toLowerCase();
  if(url.protocol!=='https:'||url.username||url.password||!host||host==='localhost'||
    host.endsWith('.localhost')||host.endsWith('.local')||host.endsWith('.internal')||
    /^(?:127\.|10\.|192\.168\.|169\.254\.|0\.|172\.(?:1[6-9]|2[0-9]|3[01])\.)/.test(host)||
    /^\[/.test(host))return false;
  try{return decodeURIComponent(url.pathname).toLowerCase().endsWith('.safetensors');}catch{return false;}
}

export function fluxKleinParameters(value,{fail,referenceRoles=[]}={}){
  if(value?.type!=='image'||value.engine!=='fluxklein'||value.mode!=='image')
    fail(400,'Choose FLUX.2 Klein 9B LoRA Image mode.');
  const prompt=typeof value.prompt==='string'?value.prompt.trim():'';
  const ratio=value.aspectRatio||'16:9',resolution=value.resolution||'2k';
  if(!prompt||prompt.length>5000)fail(400,'FLUX.2 Klein needs a written prompt of 1–5,000 characters.');
  if(!FLUX_KLEIN9B_RATIOS.includes(ratio))fail(400,'Choose a supported FLUX.2 Klein image ratio.');
  if(!['1k','2k'].includes(resolution))fail(400,'FLUX.2 Klein supports 1K or 2K.');
  if(referenceRoles.length>3)fail(400,'FLUX.2 Klein supports at most three source photographs.');
  const path=String(value.fluxLoraUrl||'').trim();
  if(path&&!validLoraUrl(path))fail(400,'Use a direct HTTPS .safetensors link for a compatible FLUX.2 Klein 9B LoRA.');
  const scale=path?Number(value.fluxLoraScale??1):1;
  if(!Number.isFinite(scale)||scale<0||scale>4)fail(400,'FLUX.2 Klein LoRA strength must be from 0 to 4.');
  return {
    type:'image',provider:'spicy',engine:'fluxklein',mode:'image',
    model:FLUX_KLEIN9B_TEXT,prompt,resolution,aspectRatio:ratio,
    referenceMode:value.referenceMode==='references'?'references':'base',
    outputFormat:'jpeg',referenceRoles,
    loras:path?[{path,scale}]:[]
  };
}

export function fluxKleinInput(p,refCount){
  if(p.engine!=='fluxklein'||!Number.isInteger(refCount)||refCount<0||refCount>3)
    throw Error('FLUX.2 Klein accepts zero to three image references.');
  if(!FLUX_KLEIN9B_RATIOS.includes(p.aspectRatio)||!['1k','2k'].includes(p.resolution))
    throw Error('Unsupported FLUX.2 Klein image settings.');
  if(p.model!==(refCount?FLUX_KLEIN9B_EDIT:FLUX_KLEIN9B_TEXT))
    throw Error('FLUX.2 Klein quoted route does not match its input references.');
  if(!Array.isArray(p.loras)||p.loras.length>1||
    p.loras.some(lora=>!validLoraUrl(lora.path)||!Number.isFinite(lora.scale)||lora.scale<0||lora.scale>4))
    throw Error('Unsupported FLUX.2 Klein 9B LoRA.');
  return {aspect_ratio:p.aspectRatio,resolution:p.resolution,...(p.loras.length?{loras:p.loras}:{})};
}

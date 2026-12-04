// Sand.ai MAGI-2 through the existing SpicyAPI bound-quote pipeline.
// Sand.ai's SFW moderation remains in force. No safety flags or fallbacks.
export const MAGI_VERSION='20261127-magi2-spicy-v1';
export const MAGI_MODELS=Object.freeze({start:'sand-ai/magi-2/image-to-video',text:'sand-ai/magi-2/text-to-video',reference:'sand-ai/magi-2/reference-to-video'});
export const MAGI_RATIOS=Object.freeze(['16:9','9:16','1:1','4:3','3:4','21:9']);
const IMAGE_TYPES=new Set(['image/jpeg','image/png','image/webp']);

export function magiParameters(value,{fail,referenceLabels,mediaLabels}){
  const mode=value.mode||'start',prompt=typeof value.prompt==='string'?value.prompt.trim():'';
  if(value.type!=='video'||value.engine!=='magi2'||!Object.hasOwn(MAGI_MODELS,mode))fail(400,'Choose MAGI-2 Text, Start frame or Reference set.');
  if(prompt.length>15000||mode!=='start'&&!prompt)fail(400,'MAGI-2 needs a prompt of up to 15,000 characters. A Start frame can use an empty prompt.');
  const duration=Number(value.duration),aspectRatio=value.aspectRatio||(mode==='start'?'auto':'16:9');
  if(!Number.isInteger(duration)||duration<4||duration>30)fail(400,'MAGI-2 supports 4 to 30 whole seconds.');
  if(value.resolution!=='1080p')fail(400,'MAGI-2 is available at 1080p.');
  if(!MAGI_RATIOS.includes(aspectRatio)&&!(mode==='start'&&aspectRatio==='auto'))fail(400,'Choose a supported MAGI-2 aspect ratio.');
  if(value.provider&&value.provider!=='spicy'||value.model&&value.model!==MAGI_MODELS[mode])fail(400,'MAGI-2 model and provider must match the selected mode.');
  const seed=value.seed==null||value.seed===''?null:Number(value.seed);
  if(seed!==null&&(!Number.isInteger(seed)||seed<0||seed>2147483647))fail(400,'MAGI-2 seed must be an integer from 0 to 2147483647.');
  const videos=mediaLabels(value.referenceVideos,fail),audio=mediaLabels(value.referenceAudio,fail);
  if(videos.length>5||audio.length>5)fail(400,'MAGI-2 accepts up to five video and five audio references.');
  const roles=referenceLabels(value.referenceRoles,10);
  if(mode!=='reference'&&(roles.length||videos.length||audio.length))fail(400,'Additional MAGI-2 references require Reference set mode.');
  return {type:'video',engine:'magi2',provider:'spicy',model:MAGI_MODELS[mode],mode,prompt,duration,resolution:'1080p',aspectRatio,seed,audio:value.audio===true,
    referenceRoles:roles,referenceVideos:videos,referenceAudio:audio,referenceSourceIds:[],referenceVideoIds:[],referenceAudioIds:[],lastSourceId:null};
}

export async function prepareMagi(env,owner,data,p,url,{fail,source,sources,signedInput,assembledPrompt}){
  if(data.transferSourceIds?.length||data.transferVideoIds?.length)fail(400,'MAGI-2 uses the selected original media. Remove incompatible prepared copies.');
  const input={duration_seconds:p.duration,generate_audio:p.audio,aspect_ratio:p.aspectRatio};
  if(p.seed!==null)input.seed=p.seed;
  const image=async id=>{
    const asset=await source(env,owner,id);
    if(!IMAGE_TYPES.has(asset.mime)||!asset.bytes||asset.bytes>=30000000)fail(400,'MAGI-2 images must be JPG, PNG or WebP under 30 MB.');
    return asset;
  };
  let primary=null;
  if(p.mode==='start'){
    if(data.referenceSourceIds?.length||data.referenceVideoIds?.length||data.referenceAudioIds?.length)fail(400,'Start frame cannot be combined with a Reference set.');
    if(!data.sourceId)fail(400,'Add a MAGI-2 start frame.');
    primary=await image(data.sourceId);
    if(url)input.image_url=await signedInput(env,url,primary.id,86400);
    if(data.lastSourceId){const last=await image(data.lastSourceId);p.lastSourceId=last.id;if(url)input.last_image_url=await signedInput(env,url,last.id,86400);}
  }else if(p.mode==='text'){
    if(data.sourceId||data.lastSourceId||data.referenceSourceIds?.length||data.referenceVideoIds?.length||data.referenceAudioIds?.length)fail(400,'MAGI-2 Text does not accept attached media.');
  }else{
    if(data.lastSourceId)fail(400,'Reference set does not use a closing frame.');
    const ids=data.referenceSourceIds||[];
    if(!Array.isArray(ids)||ids.length>10||new Set(ids).size!==ids.length)fail(400,'Choose up to ten distinct MAGI-2 image references.');
    if(data.sourceId&&data.sourceId!==ids[0])fail(400,'MAGI-2 source must match the first reference.');
    const images=ids.length?await sources(env,owner,ids,10):[];
    for(const asset of images)if(!IMAGE_TYPES.has(asset.mime)||!asset.bytes||asset.bytes>=30000000)fail(400,'Invalid MAGI-2 reference image.');
    primary=images[0]||null;p.referenceSourceIds=images.map(a=>a.id);
    if(url&&images.length)input.reference_image_urls=await Promise.all(images.map(a=>signedInput(env,url,a.id,86400)));
    for(const [idKey,labelKey,apiKey,types,maxBytes] of [
      ['referenceVideoIds','referenceVideos','reference_video_urls',['video/mp4','video/quicktime'],200000000],
      ['referenceAudioIds','referenceAudio','reference_audio_urls',['audio/mpeg','audio/wav','audio/x-wav'],15000000]
    ]){
      const mediaIds=data[idKey]||[];
      if(!Array.isArray(mediaIds)||mediaIds.length>5||new Set(mediaIds).size!==mediaIds.length||mediaIds.length!==p[labelKey].length)fail(400,'MAGI-2 media IDs and duration metadata must match, with at most five per type.');
      const assets=[];
      for(const id of mediaIds){const asset=await source(env,owner,id);if(!types.includes(asset.mime)||!asset.bytes||asset.bytes>maxBytes)fail(400,'Invalid MAGI-2 reference media type or size.');assets.push(asset);}
      p[idKey]=assets.map(a=>a.id);
      if(url&&assets.length)input[apiKey]=await Promise.all(assets.map(a=>signedInput(env,url,a.id,86400)));
    }
    if(!images.length&&!p.referenceVideoIds.length&&!p.referenceAudioIds.length)fail(400,'Add at least one MAGI-2 image, video or audio reference.');
  }
  if(p.prompt)input.prompt=assembledPrompt(p);
  return {primary,input};
}

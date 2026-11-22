// Owner-only Wan 2.2 LoRA video through SpicyAPI. No training or content-policy bypass here.
// LoRA weights are hosted externally and bound to the same preflight quote as video settings.
export const WAN22_T2V_LORA='alibaba/wan-2.2-lora/text-to-video';
export const WAN22_I2V_LORA='alibaba/wan-2.2-lora/image-to-video';

function weightUrl(raw, label, fail) {
  if (raw == null || raw === '') return '';
  if (typeof raw !== 'string' || raw.length > 2048) fail(400,label+' requires a direct HTTPS download URL.');
  let uri;
  try { uri = new URL(raw); } catch { fail(400,label+' requires a valid HTTPS URL.'); }
  if (uri.protocol !== 'https:' || uri.username || uri.password || uri.hash ||
      !uri.hostname.includes('.') || /^(localhost|127\.|10\.|192\.168\.|169\.254\.|0\.|::1)/i.test(uri.hostname))
    fail(400,label+' must be a public HTTPS file URL.');
  return uri.href;
}

// WaveSpeed's image-data trainer targets Wan 2.2 T2V-A14B; I2V is a distinct base.
export function wan22TrainingFamilyFromUrls(urls) {
  const paths=urls.filter(Boolean).map(raw=>{
    try { return decodeURIComponent(new URL(raw).pathname); } catch { return ''; }
  }).join(' ');
  const t2v=/(?:^|[\\/_\\.-])t2v(?:[\\/_\\.-]|$)/i.test(paths);
  const i2v=/(?:^|[\\/_\\.-])i2v(?:[\\/_\\.-]|$)/i.test(paths);
  return t2v&&!i2v?'t2v':i2v&&!t2v?'i2v':'';
}

export function wan22LoraParameters(value,{fail}) {
  if(value?.type!=='video'||value.engine!=='wanlora'||!['text','start'].includes(value.mode))
    fail(400,'Wan 2.2 LoRA supports Text or Start frame only.');
  const prompt=typeof value.prompt==='string'?value.prompt.trim():'';
  if(prompt.length<1||prompt.length>6000)fail(400,'Enter a video prompt up to 6,000 characters.');
  const duration=Number(value.duration);
  if(![5,8].includes(duration)||!['480p','720p'].includes(value.resolution))
    fail(400,'Wan 2.2 LoRA needs 5 or 8 seconds at 480p or 720p.');
  const aspectRatio=value.mode==='text'?(value.aspectRatio||'16:9'):'auto';
  if(value.mode==='text'&&!['16:9','9:16'].includes(aspectRatio))
    fail(400,'Wan 2.2 Text-to-Video supports only 16:9 or 9:16.');
  if(value.mode==='start'&&value.aspectRatio!=='auto'&&value.aspectRatio!=null)
    fail(400,'Start-frame video follows the source image ratio.');
  const high=weightUrl(value.wanLoraHighUrl,'High-noise LoRA',fail);
  const low=weightUrl(value.wanLoraLowUrl,'Low-noise LoRA',fail);
  if(!high&&!low)fail(400,'Paste at least one trained Wan 2.2 LoRA weight URL.');
  const declaredFamily=value.wanLoraTrainingFamily||'';
  if(!['','t2v','i2v'].includes(declaredFamily))fail(400,'Unknown Wan 2.2 LoRA training type.');
  const filenameFamily=wan22TrainingFamilyFromUrls([high,low]);
  if(filenameFamily&&declaredFamily&&filenameFamily!==declaredFamily)
    fail(400,'Selected LoRA training type contradicts the weight filename. Check the trainer before paying.');
  const trainingFamily=filenameFamily||declaredFamily;
  if(trainingFamily==='t2v'&&value.mode==='start')
    fail(409,'These LoRA weights were trained for Wan 2.2 Text-to-Video. Start Frame uses a different I2V base and is unverified. Choose Text mode; nothing was charged.');
  if(trainingFamily==='i2v'&&value.mode==='text')
    fail(409,'These weights target Wan 2.2 Image-to-Video. Choose Start Frame; nothing was charged.');
  const trigger=typeof value.wanLoraTriggerWord==='string'?value.wanLoraTriggerWord.trim():'';
  if(trigger&&!/^[a-zA-Z0-9_-]{1,64}$/.test(trigger))
    fail(400,'The LoRA trigger word must be letters, digits, underscore or hyphen (max 64).');
  const effectivePrompt=trigger&&!new RegExp('(^|[^A-Za-z0-9_-])'+trigger+'($|[^A-Za-z0-9_-])','i').test(prompt)
    ?trigger+', '+prompt:prompt;
  if(effectivePrompt.length>6000)fail(400,'Prompt with LoRA trigger exceeds 6,000 characters.');
  const strength=value.wanLoraStrength==null?1:Number(value.wanLoraStrength);
  if(!Number.isFinite(strength)||strength<0.25||strength>1.5)
    fail(400,'LoRA strength must be between 0.25 and 1.50.');
  const seed=value.seed==null||value.seed===''?null:Number(value.seed);
  if(seed!==null&&(!Number.isInteger(seed)||seed<0||seed>2147483647))
    fail(400,'Seed must be a whole number from 0 to 2147483647.');
  return {type:'video',provider:'spicy',engine:'wanlora',
    model:value.mode==='text'?WAN22_T2V_LORA:WAN22_I2V_LORA,mode:value.mode,
    prompt:effectivePrompt,duration,resolution:value.resolution,aspectRatio,seed,audio:false,
    wanLoraHighUrl:high,wanLoraLowUrl:low,wanLoraStrength:strength,
    wanLoraTrainingFamily:trainingFamily,referenceRoles:[]};
}
export function wan22LoraInput(p,{imageUrl}={}) {
  const input={prompt:p.prompt,duration_seconds:p.duration,resolution:p.resolution};
  if(p.mode==='text')input.aspect_ratio=p.aspectRatio;
  else if(imageUrl)input.image_url=imageUrl;
  if(p.seed!=null)input.seed=p.seed;
  if(p.wanLoraHighUrl)input.high_noise_loras=[{path:p.wanLoraHighUrl,scale:p.wanLoraStrength}];
  if(p.wanLoraLowUrl)input.low_noise_loras=[{path:p.wanLoraLowUrl,scale:p.wanLoraStrength}];
  return input;
}

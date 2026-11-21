// Server-only SpicyAPI contract for the pending Qwen 2.1 Retouch option.
// NOT connected to live customer routes, pricing, checkout or job submission.
// The current Precision editor already exports a black-keep / white-edit mask.
export const QWEN21_MASKED_EDIT_MODEL='alibaba/qwen-image-2.1/edit';
export const QWEN21_MASKED_EDIT_TIERS=Object.freeze(['1k','2k']);

const verifiedUrl=(value,label)=>{
  if(typeof value!=='string'||!value||value.length>8192)throw Error(label+' must be a private signed HTTPS input URL.');
  let url;try{url=new URL(value);}catch{throw Error(label+' must be a valid HTTPS URL.');}
  if(url.protocol!=='https:'||url.username||url.password||url.hash||(url.port&&url.port!=='443'))
    throw Error(label+' must be a private signed HTTPS input URL.');
  // This is an INPUT serializer, not an authorization check. The eventual
  // Worker route must create both URLs with signedInput from owner-owned assets.
  return value;
};
export function qwen21MaskedRetouchInput({
  imageUrl,maskUrl,prompt,resolution='1k',seed=null,referenceCount=1
}={}){
  if(referenceCount!==1)throw Error('Qwen 2.1 masked editing requires exactly one source image.');
  if(!QWEN21_MASKED_EDIT_TIERS.includes(resolution))
    throw Error('Masked Retouch supports only 1k or 2k. Avoid the higher-priced 1.5k tier.');
  if(typeof prompt!=='string'||!prompt.trim()||prompt.trim().length>5000)
    throw Error('Masked Retouch needs 1 to 5,000 prompt characters.');
  if(seed!==null&&(!Number.isInteger(seed)||seed<0||seed>2147483647))
    throw Error('The optional seed must be a whole number between 0 and 2147483647.');
  return {
    prompt:prompt.trim(),
    image_urls:[verifiedUrl(imageUrl,'Source image')],
    mask_url:verifiedUrl(maskUrl,'Selection mask'),
    resolution,
    output_format:'png',
    background:'opaque',
    // The endpoint documents that prompt expansion has no effect with mask_url,
    // but sending false also avoids broad prompt rewriting on related routes.
    enable_prompt_expansion:false,
    ...(seed===null?{}:{seed})
    // Do not send aspect_ratio: the masked route preserves the source framing.
    // No client-supplied model name, price, input URL, or moderation flags.
  };
}

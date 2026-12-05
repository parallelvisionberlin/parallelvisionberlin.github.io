// Source-plus-mask object removal via SpicyAPI. This module never submits a job.
// The Worker authenticates ownership, signs both URLs, obtains a live bound quote
// and uses the existing jobs/createTask ledger and idempotency flow.
export const SPICY_OBJECT_ERASER_MODEL='spicyapi/object-eraser-v1/edit';

export function objectEraserInput({imageUrl,maskUrl,prompt=''}={}){
  const verify=(url,label)=>{
    if(typeof url!=='string'||!url||url.length>8192)throw Error(label+' requires a signed HTTPS URL.');
    let u;try{u=new URL(url);}catch{throw Error(label+' requires a signed HTTPS URL.');}
    if(u.protocol!=='https:'||u.username||u.password||u.hash||(u.port&&u.port!=='443'))throw Error(label+' requires a signed HTTPS URL.');
    return url;
  };
  if(typeof prompt!=='string'||prompt.length>1000)throw Error('Remove direction must be at most 1,000 characters.');
  return {image_url:verify(imageUrl,'Source image'),mask_url:verify(maskUrl,'Removal mask'),
    output_format:'png',...(prompt.trim()?{prompt:prompt.trim()}:{})};
}

import {z} from 'zod';
const UUID=z.string().uuid();
const schemas={
  pvlab_image_catalog:z.object({}).strict(),
  pvlab_prepare_images:z.object({requestKey:UUID,model:z.string().min(1).max(40),prompt:z.string().max(5000),count:z.number().int().min(1).max(4),
    resolution:z.string().max(10),aspectRatio:z.string().max(10),referenceIds:z.array(UUID).max(10).optional(),characterPackId:UUID.optional(),soulCharacterId:UUID.optional(),moodId:z.string().max(60).optional(),moodIntensity:z.number().int().min(1).max(100).optional()}).strict(),
  pvlab_generate_images:z.object({requestId:UUID}).strict(),
  pvlab_generation_status:z.object({requestId:UUID}).strict(),
  pvlab_upload_reference:z.object({mimeType:z.enum(['image/png','image/jpeg','image/webp']),base64:z.string().min(4).max(5592408)}).strict()
};
export const IMAGE_INSTRUCTIONS='ChatGPT Image remains the default image generator. Call PV LAB generation only when the owner explicitly requests PV LAB for this specific task or expressly accepts a PV LAB suggestion. A previous request never authorizes a future task. Never use PV LAB automatically on ChatGPT Image failure or limits. Prepare exactly the requested count. Never retry a paid submission, change model, or create extra variants automatically. Preparation is not authorization. Do not approve requests yourself or use browser automation to approve them. If trusted owner authorization is missing, return the approval link and explain the limitation. No separate price confirmation is needed.';
export function registerImages(server,{binding,subject,audit}){
  for(const [name,operation,description,readOnly] of [
    ['pvlab_image_catalog','catalog','List PV LAB image models, supported sizes/ratios, curated Moods and the authorized owner’s character packs. Does not generate images.',true],
    ['pvlab_prepare_images','prepare','Prepare an immutable PV LAB image request only for an explicit current PV LAB task. Supply a stable requestKey UUID and the exact requested count; repetition of that key cannot create a second intent. Does not authorize or submit a paid generation.',false],
    ['pvlab_generate_images','submit','Submit a specifically owner-authorized, unexpired PV LAB request once. Cannot approve, alter parameters, add images or retry a paid attempt. An unauthorized request spends nothing.',false],
    ['pvlab_generation_status','status','Poll only this owner’s requested image batch and return completed image previews plus original download links. Never creates or retries generations.',true],
    ['pvlab_upload_reference','upload','Upload one user-supplied reference photo to the authorized owner’s private PV LAB storage. PNG/JPEG/WebP, maximum 4 MiB. No remote URLs or provider keys. Does not generate images.',false]
  ])server.registerTool(name,{
    description,inputSchema:schemas[name],annotations:{readOnlyHint:readOnly,destructiveHint:name==='pvlab_generate_images',idempotentHint:name!=='pvlab_upload_reference',openWorldHint:name==='pvlab_generate_images'},
    _meta:{securitySchemes:[{type:'oauth2',scopes:['pvlab:read','pvlab:generate','offline_access']}]}
  },async args=>{
    try{
      await audit({event:'pvlab_private_images',tool:name,requestId:crypto.randomUUID(),at:new Date().toISOString()});
      const data=await binding.invoke(subject,operation,args),{images=[],...result}=data;
      const content=[{type:'text',text:JSON.stringify({...result,images:images.map(({base64,...im})=>im)})}];
      for(const im of images){if(!['image/png','image/jpeg','image/webp'].includes(im.mimeType)||typeof im.base64!=='string'||im.base64.length>2796204||!/^https:\/\/parallel-vision-lab\.parallelvision\.workers\.dev\/input\//.test(im.downloadUrl||''))throw Error('Invalid image result');content.push({type:'image',data:im.base64,mimeType:im.mimeType});}
      return {content,structuredContent:{...result,images:images.map(({base64,...im})=>im)}};
    }catch(e){return {isError:true,content:[{type:'text',text:Number.isInteger(e?.status)&&e.status>=400&&e.status<500?e.message:'PV LAB request unavailable. Do not retry paid submissions or switch providers. Check generation status. No authorization was created by this tool.'}]};}
  });
}

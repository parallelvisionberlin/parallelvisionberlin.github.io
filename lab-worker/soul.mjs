import {SOUL_REINTERPRET_TRAINER,SOUL_REINTERPRET_BASE,REINTERPRET_TRAINING_MICROS} from './soul-reinterpret.mjs';
import {KREA_TRAINER,KREA_TRAINING_MICROS,isKreaTrigger,kreaTrainingInput} from './krea-soul.mjs';
export const SOUL_TRAINER='fal-ai/qwen-image-2512-trainer';
export const SOUL_TEXT_MODEL='alibaba/qwen-image-2512-lora/text-to-image';
export const SOUL_MAX_DATASET=64*1024*1024;
const MAX_WEIGHT=2*1024*1024*1024;
const MAX_SOUL_STORAGE=10*1024*1024*1024;
const ACTIVE=new Set(['submitting','queued','training','uncertain']);
const enc=new TextEncoder();

function clean(value,max=500){return String(value??'').replace(/[\u0000-\u001f\u007f]+/g,' ').replace(/\s+/g,' ').trim().slice(0,max);}
export function falErrorText(data,status){
  const detail=data?.detail??data?.error??data?.message;
  const item=Array.isArray(detail)?detail[0]:detail;
  const message=typeof item==='string'?item:item&&typeof item==='object'?(item.msg??item.message??item.error??''):'';
  if(item&&typeof item==='object'&&item.type==='content_policy_violation'){
    const categories=Array.isArray(item.categories)?item.categories.filter(x=>typeof x==='string'&&/^[a-z -]{1,30}$/i.test(x)).slice(0,3):[];
    return clean('Training photos rejected by FAL content policy'+(categories.length?' (category: '+categories.join(', ')+')':'')+'. Review the photos before starting another paid training.',350);
  }
  return clean(message||('HTTP '+status),350);
}

function view(row){return {id:row.id,name:row.name,triggerWord:row.trigger_word,trainer:isKreaTrigger(row.trigger_word)?'krea2':row.adapterFor?'z-image':'qwen2512',state:row.state,error:row.error||'',createdAt:row.created_at,updatedAt:row.updated_at,weightsArchived:!!row.lora_object_key,adapterFor:row.adapterFor||null,reinterpret:row.reinterpret||null};}
function safeFalUrl(value){
  let u;try{u=new URL(value);}catch{throw new Error('FAL returned an invalid weights URL.');}
  const host=u.hostname.toLowerCase();
  if(u.protocol!=='https:'||u.username||u.password||(u.port&&u.port!=='443')||!(host==='fal.media'||host.endsWith('.fal.media')))throw new Error('FAL returned an unexpected weights host.');
  return u.href;
}
async function falFetch(env,path,{method='GET',body,timeout=25000}={}){
  if(!env.FAL_KEY)throw Object.assign(new Error('FAL training is not configured on this Worker.'),{definite:true});
  let response;
  try{
    response=await fetch('https://queue.fal.run/'+path,{method,headers:{Authorization:'Key '+env.FAL_KEY,Accept:'application/json',...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(timeout),redirect:'follow'});
  }catch{
    throw Object.assign(new Error('FAL request could not be confirmed. Check the FAL dashboard before retrying.'),{definite:false});
  }
  const raw=await response.text();let data=null;try{data=raw?JSON.parse(raw):{};}catch{}
  if(!response.ok||!data){
    const detail=falErrorText(data,response.status);
    throw Object.assign(new Error('FAL: '+detail),{falStatus:response.status,definite:response.status>=400&&response.status<500&&response.status!==408&&response.status!==429});
  }
  return data;
}
async function signedUrl(env,url,label,path,id,ttl,d){
  const expires=Math.floor(d.now()/1000)+ttl,key=await d.derived(env,label,{name:'HMAC',hash:'SHA-256'},['sign']);
  const signature=d.base(await crypto.subtle.sign('HMAC',key,enc.encode(id+':'+expires)));
  return url.origin+path+id+'?expires='+expires+'&signature='+signature;
}
async function verifySigned(env,url,label,id,maxTtl,d){
  const expires=Number(url.searchParams.get('expires')),signature=url.searchParams.get('signature')||'',now=Math.floor(d.now()/1000);
  if(!Number.isInteger(expires)||expires<now||expires>now+maxTtl+5||!signature||signature.length>100)return false;
  const key=await d.derived(env,label,{name:'HMAC',hash:'SHA-256'},['verify']);
  try{return await crypto.subtle.verify('HMAC',key,d.unbase(signature),enc.encode(id+':'+expires));}catch{return false;}
}
// Training ZIPs made by the Lab use stored WebP entries. Keep the first photo
// separately so the character portrait survives training-set cleanup.
export function trainingPreview(bytes){
  if(bytes.length<30)return null;
  const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  if(v.getUint32(0,true)!==0x04034b50||v.getUint16(6,true)!==0||v.getUint16(8,true)!==0)return null;
  const size=v.getUint32(18,true),start=30+v.getUint16(26,true)+v.getUint16(28,true);
  if(size<12||size>4*1024*1024||size!==v.getUint32(22,true)||start+size>bytes.length)return null;
  const photo=bytes.slice(start,start+size);
  if(String.fromCharCode(...photo.slice(0,4))!=='RIFF'||String.fromCharCode(...photo.slice(8,12))!=='WEBP')return null;
  return photo;
}
const previewKey=(owner,datasetId)=>`${owner}/soul/previews/${datasetId}.webp`;
export async function characterPreview(env,owner,id,d){
  const row=await d.first(env,'SELECT * FROM soul_characters WHERE id=? AND owner_id=?',d.uid(id),owner);
  if(!row?.dataset_id)d.fail(404,'Character portrait not found.');
  const obj=await env.LAB_MEDIA.get(previewKey(owner,row.dataset_id));
  if(!obj)d.fail(404,'Character portrait not found.');
  return new Response(obj.body,{headers:{'Content-Type':'image/webp','Cache-Control':'private, max-age=3600','X-Content-Type-Options':'nosniff'}});
}
async function cleanupPreview(env,owner,datasetId,d){
  if(!datasetId)return;
  const used=await d.first(env,'SELECT id FROM soul_characters WHERE dataset_id=? AND owner_id=? LIMIT 1',datasetId,owner);
  if(!used)await env.LAB_MEDIA.delete(previewKey(owner,datasetId));
}
async function cleanupDataset(env,row,d){
  if(!row?.dataset_id)return;
  const ds=await d.first(env,'SELECT * FROM soul_datasets WHERE id=? AND owner_id=?',row.dataset_id,row.owner_id);
  if(!ds)return;
  await env.LAB_MEDIA.delete(ds.object_key).catch(()=>{});
  await d.run(env,'DELETE FROM soul_datasets WHERE id=? AND owner_id=?',ds.id,row.owner_id).catch(()=>{});
}
async function archiveWeights(env,row,d){
  if(row.lora_object_key||!row.lora_source_url)return;
  const used=await d.first(env,'SELECT COALESCE(SUM(lora_bytes),0) AS n FROM soul_characters WHERE owner_id=?',row.owner_id);
  if(Number(used?.n||0)>=MAX_SOUL_STORAGE)throw new Error('PV Soul weight archive limit reached.');
  let target=safeFalUrl(row.lora_source_url),response;
  for(let i=0;i<3;i++){
    response=await fetch(target,{redirect:'manual',signal:AbortSignal.timeout(30000)});
    if(response.status>=300&&response.status<400){
      const next=response.headers.get('location');if(!next)throw new Error('FAL weights redirect had no location.');
      target=safeFalUrl(new URL(next,target).href);continue;
    }
    break;
  }
  if(!response?.ok)throw new Error('FAL weights download failed.');
  const declared=Number(response.headers.get('content-length')||0);
  if(!Number.isSafeInteger(declared)||declared<0||declared>MAX_WEIGHT)throw new Error('FAL weights exceed the archive limit.');
  if(declared&&Number(used?.n||0)+declared>MAX_SOUL_STORAGE)throw new Error('PV Soul weight archive limit reached.');
  const objectKey=`${row.owner_id}/soul/weights/${row.id}.safetensors`;
  let bytes=0;
  if(declared>0&&declared<=16*1024*1024||!env.LAB_MEDIA.createMultipartUpload){
    const buffer=await d.limitedBody(response,Math.min(MAX_WEIGHT,64*1024*1024));bytes=buffer.length;
    if(!bytes||declared&&bytes!==declared)throw new Error('Incomplete FAL weights download.');
    await env.LAB_MEDIA.put(objectKey,buffer,{httpMetadata:{contentType:'application/octet-stream'}});
  }else{
    const upload=await env.LAB_MEDIA.createMultipartUpload(objectKey,{httpMetadata:{contentType:'application/octet-stream'}});
    const reader=response.body.getReader(),parts=[];let buffer=new Uint8Array(8*1024*1024),usedBytes=0,part=1;
    try{
      while(true){
        const item=await reader.read();if(item.done)break;
        const chunk=item.value;bytes+=chunk.length;
        if(bytes>MAX_WEIGHT||Number(used?.n||0)+bytes>MAX_SOUL_STORAGE)throw new Error('PV Soul weight archive limit reached.');
        let offset=0;
        while(offset<chunk.length){
          const n=Math.min(buffer.length-usedBytes,chunk.length-offset);buffer.set(chunk.subarray(offset,offset+n),usedBytes);usedBytes+=n;offset+=n;
          if(usedBytes===buffer.length){parts.push(await upload.uploadPart(part++,buffer));usedBytes=0;}
        }
      }
      if(!bytes||declared&&bytes!==declared)throw new Error('Incomplete FAL weights download.');
      if(usedBytes)parts.push(await upload.uploadPart(part,buffer.slice(0,usedBytes)));
      await upload.complete(parts);
    }catch(error){await reader.cancel().catch(()=>{});await upload.abort().catch(()=>{});throw error;}
  }
  await d.run(env,'UPDATE soul_characters SET lora_object_key=?,lora_bytes=?,error=?,updated_at=? WHERE id=?',objectKey,bytes,'',d.now(),row.id);
}
async function refreshOne(env,row,d){
  if(!row||!row.fal_request_id||!['queued','training'].includes(row.state))return row;
  const locked=await d.run(env,'UPDATE soul_characters SET last_poll=? WHERE id=? AND last_poll<?',d.now(),row.id,d.now()-8000);
  if(!locked.meta.changes)return row;
  try{
    const link=await d.first(env,'SELECT * FROM soul_reinterpret_links WHERE adapter_id=?',row.id),trainer=link?.trainer||(isKreaTrigger(row.trigger_word)?KREA_TRAINER:SOUL_TRAINER);
    const id=encodeURIComponent(row.fal_request_id),status=await falFetch(env,trainer+'/requests/'+id+'/status?logs=1');
    if(status.status==='IN_QUEUE'){
      await d.run(env,"UPDATE soul_characters SET state='queued',error='',updated_at=? WHERE id=?",d.now(),row.id);
    }else if(status.status==='IN_PROGRESS'){
      const last=Array.isArray(status.logs)&&status.logs.length?clean(status.logs.at(-1)?.message,300):'';
      await d.run(env,"UPDATE soul_characters SET state='training',error=?,updated_at=? WHERE id=?",last,d.now(),row.id);
    }else if(status.status==='COMPLETED'){
      const result=await falFetch(env,trainer+'/requests/'+id),source=safeFalUrl(isKreaTrigger(row.trigger_word)?result?.lora_file?.url:result?.diffusers_lora_file?.url);
      await d.run(env,"UPDATE soul_characters SET state='ready',lora_source_url=?,error='',updated_at=? WHERE id=?",source,d.now(),row.id);
      const fresh=await d.first(env,'SELECT * FROM soul_characters WHERE id=?',row.id);
      await cleanupDataset(env,fresh,d);
      try{await archiveWeights(env,fresh,d);}catch(error){await d.run(env,'UPDATE soul_characters SET error=?,updated_at=? WHERE id=?','Weights ready; private archive retry pending: '+clean(error.message,260),d.now(),row.id);}
    }else if(status.status==='FAILED'){
      await d.run(env,"UPDATE soul_characters SET state='failed',error=?,updated_at=? WHERE id=?",clean(status.error||status.detail||'FAL training failed.',400),d.now(),row.id);
      await cleanupDataset(env,row,d);
    }
  }catch(error){
    // A definitive FAL 422 is terminal, including after a COMPLETED status.
    // Keep the original job record and never submit another paid request.
    if(error.falStatus===422&&error.definite===true){
      await d.run(env,"UPDATE soul_characters SET state='failed',error=?,updated_at=? WHERE id=? AND state IN ('queued','training')",clean(error.message,400),d.now(),row.id);
      await cleanupDataset(env,row,d);
    }else{
      await d.run(env,'UPDATE soul_characters SET error=?,updated_at=? WHERE id=?',clean(error.message||'FAL status check failed.',400),d.now(),row.id).catch(()=>{});
    }
  }
  return d.first(env,'SELECT * FROM soul_characters WHERE id=?',row.id);
}

export async function listCharacters(env,owner,d){
  const active=await d.rows(env,"SELECT * FROM soul_characters WHERE owner_id=? AND state IN ('queued','training') ORDER BY created_at DESC",owner);
  for(const row of active)if(d.now()-row.last_poll>8000)await refreshOne(env,row,d);
  const list=await d.rows(env,'SELECT * FROM soul_characters WHERE owner_id=? ORDER BY created_at DESC LIMIT 40',owner);
  const links=await d.rows(env,'SELECT l.* FROM soul_reinterpret_links l JOIN soul_characters c ON c.id=l.adapter_id WHERE c.owner_id=?',owner);
  return list.map(row=>{const link=links.find(l=>l.adapter_id===row.id),child=links.find(l=>l.parent_id===row.id),adapter=child&&list.find(c=>c.id===child.adapter_id);return view({...row,adapterFor:link?.parent_id,reinterpret:adapter?{id:adapter.id,state:adapter.state,error:adapter.error,baseModel:child.base_model}:null});});
}
export async function createDataset(request,env,owner,d){
  const count=Number(request.headers.get('x-photo-count'));
  if(!Number.isInteger(count)||count<20||count>80)d.fail(400,'PV Soul needs 20 to 80 training photos.');
  if(request.headers.get('content-type')?.split(';')[0]!=='application/zip')d.fail(415,'Upload the prepared training set as a ZIP.');
  if((await d.first(env,'SELECT COUNT(*) AS n FROM soul_datasets WHERE owner_id=?',owner)).n>=4)d.fail(409,'Too many private training sets are pending. Finish or resolve the existing training first.');
  const bytes=await d.limitedBody(request,SOUL_MAX_DATASET);
  if(bytes.length<32||bytes[0]!==0x50||bytes[1]!==0x4b||bytes[2]!==0x03||bytes[3]!==0x04)d.fail(400,'Training set is not a valid ZIP archive.');
  const id=crypto.randomUUID(),objectKey=`${owner}/soul/datasets/${id}.zip`;
  await env.LAB_MEDIA.put(objectKey,bytes,{httpMetadata:{contentType:'application/zip'}});
  try{const photo=trainingPreview(bytes);if(photo)await env.LAB_MEDIA.put(previewKey(owner,id),photo,{httpMetadata:{contentType:'image/webp'}});await d.run(env,'INSERT INTO soul_datasets(id,owner_id,object_key,bytes,photo_count,created_at) VALUES(?,?,?,?,?,?)',id,owner,objectKey,bytes.length,count,d.now());}
  catch(error){await env.LAB_MEDIA.delete(objectKey);await env.LAB_MEDIA.delete(previewKey(owner,id));throw error;}
  return {id,bytes:bytes.length,photoCount:count};
}
async function submitTraining(env,row,dataset,url,d){
  const link=await d.first(env,'SELECT * FROM soul_reinterpret_links WHERE adapter_id=?',row.id),trainer=link?.trainer||(isKreaTrigger(row.trigger_word)?KREA_TRAINER:SOUL_TRAINER);
  const datasetUrl=await signedUrl(env,url,'soul-dataset','/soul-dataset/',dataset.id,86400,d);
  try{
    const input=trainer===KREA_TRAINER?kreaTrainingInput(datasetUrl,row.trigger_word):{image_data_url:datasetUrl,learning_rate:link?0.0001:0.0005,steps:1000,default_caption:'photo of '+row.trigger_word,...(link?{training_type:'content'}:{})};
    const result=await falFetch(env,trainer,{method:'POST',body:input,timeout:30000});
    const requestId=clean(result.request_id,160);
    if(!requestId||!/^[A-Za-z0-9_-]{12,160}$/.test(requestId))throw Object.assign(new Error('FAL did not return a usable request id.'),{definite:false});
    await d.run(env,"UPDATE soul_characters SET state='queued',fal_request_id=?,error='',updated_at=? WHERE id=?",requestId,d.now(),row.id);
  }catch(error){
    const state=error.definite===true?'failed':'uncertain';
    const message=error.definite===true?clean(error.message,400):'Training submission status is uncertain. Check the FAL dashboard before retrying.';
    await d.run(env,'UPDATE soul_characters SET state=?,error=?,updated_at=? WHERE id=?',state,message,d.now(),row.id);
  }
  return d.first(env,'SELECT * FROM soul_characters WHERE id=?',row.id);
}
export async function createCharacter(request,env,owner,url,d){
  if(!env.FAL_KEY)d.fail(503,'FAL training is not configured on this Worker.');
  const data=await d.body(request);
  if(data.trainer!==undefined&&!['qwen2512','krea2'].includes(data.trainer))d.fail(400,'Unknown character trainer.');
  const krea=data.trainer==='krea2';
  if(krea&&data.reinterpretFor)d.fail(400,'Krea 2 LoRA is text-to-image only and cannot be trained as a Reinterpret adapter.');
  let parent=null;
  if(data.reinterpretFor){
    parent=await readyCharacter(env,owner,data.reinterpretFor,d);
    if(isKreaTrigger(parent.trigger_word))d.fail(400,'Krea 2 cannot be used for Z-Image Reinterpret training.');
    if(await d.first(env,'SELECT * FROM soul_reinterpret_links WHERE adapter_id=?',parent.id))d.fail(400,'Choose the original Soul character.');
    if(data.confirmPaidTraining!==true)d.fail(400,'Confirm the separate paid Reinterpret training ($2.26 for 1,000 steps).');
    if(await d.first(env,'SELECT * FROM soul_reinterpret_links WHERE parent_id=?',parent.id))d.fail(409,'This Soul already has a Reinterpret training record. Check its status before another attempt.');
  }
  if(data.confirm!==true)d.fail(400,'Confirm the adult-consent and training-data rights check.');
  const name=clean(data.name,80);if(!name)d.fail(400,'Give the character a name.');
  if((await d.first(env,"SELECT COUNT(*) AS n FROM soul_characters WHERE owner_id=? AND state IN ('submitting','queued','training','uncertain')",owner)).n>=1)d.fail(409,'A PV Soul training is already active or unresolved.');
  if(!parent&&(await d.first(env,'SELECT COUNT(*) AS n FROM soul_characters WHERE owner_id=? AND id NOT IN (SELECT adapter_id FROM soul_reinterpret_links)',owner)).n>=20)d.fail(409,'Keep up to 20 trained characters, each with one Reinterpret identity.');
  const dataset=await d.first(env,'SELECT * FROM soul_datasets WHERE id=? AND owner_id=?',d.uid(data.datasetId),owner);if(!dataset)d.fail(404,'Training set not found. Upload it again.');
  const id=crypto.randomUUID(),slug=name.normalize('NFKD').replace(/[^A-Za-z0-9]+/g,'_').replace(/^_+|_+$/g,'').toLowerCase().slice(0,24)||'character',trigger=(krea?'pvk_':'pv_')+slug+'_'+id.slice(0,6);
  // Reserve the record and training budget in one transaction before any paid call.
  const t=d.now(),day=Math.floor(t/86400000)*86400000,c=await d.first(env,'SELECT daily_limit_microusd FROM settings WHERE owner_id=?',owner);
  const limit=Number(c?.daily_limit_microusd||10000000),cost=parent?REINTERPRET_TRAINING_MICROS:krea?KREA_TRAINING_MICROS:0;
  const statements=[env.LAB_DB.prepare("INSERT INTO soul_characters(id,owner_id,name,trigger_word,state,dataset_id,created_at,updated_at) SELECT ?,?,?,?, 'submitting',?,?,? WHERE NOT EXISTS(SELECT 1 FROM soul_characters WHERE owner_id=? AND state IN ('submitting','queued','training','uncertain')) AND (SELECT COUNT(*) FROM soul_characters WHERE owner_id=?)<40 AND (?=0 OR (SELECT COALESCE(SUM(estimate_microusd),0) FROM spend WHERE owner_id=? AND created_at>=?)+?<=?)").bind(id,owner,name,trigger,dataset.id,t,t,owner,owner,cost,owner,day,cost,limit)];
  if(parent){
    statements.push(env.LAB_DB.prepare('INSERT INTO soul_reinterpret_links(adapter_id,parent_id,base_model,trainer) SELECT id,?,?,? FROM soul_characters WHERE id=?').bind(parent.id,SOUL_REINTERPRET_BASE,SOUL_REINTERPRET_TRAINER,id));
  }
  if(cost)statements.push(env.LAB_DB.prepare('INSERT INTO spend(job_id,owner_id,estimate_microusd,created_at) SELECT id,?,?,? FROM soul_characters WHERE id=?').bind(owner,cost,t,id));
  const reserved=await env.LAB_DB.batch(statements);
  if(!reserved[0].meta.changes)d.fail(409,'No training submitted: an active training, character limit or Lab daily spending limit prevents this reservation.');
  return view(await submitTraining(env,{id,owner_id:owner,trigger_word:trigger},dataset,url,d));
}
export async function retryCharacter(request,env,owner,id,url,d){
  if(!env.FAL_KEY)d.fail(503,'FAL training is not configured on this Worker.');
  const data=await d.body(request);
  if(data.confirm!==true)d.fail(400,'Confirm that you checked FAL and there is no matching request before retrying.');
  const row=await d.first(env,'SELECT * FROM soul_characters WHERE id=? AND owner_id=?',d.uid(id),owner);
  if(!row)d.fail(404,'PV Soul character not found.');
  if(row.state!=='uncertain'||row.fal_request_id)d.fail(409,'Only an uncertain training with no FAL request id can be retried.');
  const other=await d.first(env,"SELECT id FROM soul_characters WHERE owner_id=? AND id<>? AND state IN ('submitting','queued','training','uncertain') LIMIT 1",owner,row.id);
  if(other)d.fail(409,'Another PV Soul training is active or unresolved.');
  const dataset=await d.first(env,'SELECT * FROM soul_datasets WHERE id=? AND owner_id=?',row.dataset_id,owner);
  if(!dataset)d.fail(404,'The original training dataset is no longer available. Upload the photos again.');
  const lock=await d.run(env,"UPDATE soul_characters SET state='submitting',error='',updated_at=? WHERE id=? AND state='uncertain' AND fal_request_id IS NULL",d.now(),row.id);
  if(!lock.meta.changes)d.fail(409,'This training retry was already claimed. Refresh its status.');
  const fresh=await submitTraining(env,row,dataset,url,d);
  return view(fresh);
}
export async function deleteCharacter(env,owner,id,d){
  const row=await d.first(env,'SELECT * FROM soul_characters WHERE id=? AND owner_id=?',d.uid(id),owner);
  if(!row)d.fail(404,'PV Soul character not found.');
  const child=await d.first(env,'SELECT c.* FROM soul_characters c JOIN soul_reinterpret_links l ON l.adapter_id=c.id WHERE l.parent_id=? AND c.owner_id=?',row.id,owner);
  if(child&&ACTIVE.has(child.state))d.fail(409,'Resolve the active or uncertain Reinterpret training before deleting this Soul.');
  if(ACTIVE.has(row.state))d.fail(409,'Active or uncertain training cannot be deleted. Resolve it after checking FAL first.');
  if(child)await deleteCharacter(env,owner,child.id,d);
  if(row.lora_object_key)await env.LAB_MEDIA.delete(row.lora_object_key).catch(()=>{});
  await cleanupDataset(env,row,d);
  await d.run(env,'DELETE FROM soul_reinterpret_links WHERE adapter_id=?',row.id);
  await d.run(env,'DELETE FROM soul_characters WHERE id=? AND owner_id=?',row.id,owner);
  await cleanupPreview(env,owner,row.dataset_id,d);
  return {ok:true};
}
export async function resolveCharacter(request,env,owner,id,d){
  const data=await d.body(request),row=await d.first(env,'SELECT * FROM soul_characters WHERE id=? AND owner_id=?',d.uid(id),owner);
  if(!row)d.fail(404,'PV Soul character not found.');
  if(row.state!=='uncertain'||data.confirm!==true)d.fail(409,'Confirm you checked the FAL dashboard first.');
  await d.run(env,"UPDATE soul_characters SET state='failed',error=?,updated_at=? WHERE id=?",'Owner resolved uncertain FAL submission after checking the provider.',d.now(),row.id);
  await cleanupDataset(env,row,d);return {ok:true};
}
export async function publicDataset(request,env,url,d){
  const id=d.uid(url.pathname.split('/')[2]);
  if(!await verifySigned(env,url,'soul-dataset',id,86400,d))d.fail(403,'Expired or invalid training-set link.');
  const row=await d.first(env,'SELECT * FROM soul_datasets WHERE id=?',id);if(!row)d.fail(404,'Training set not found.');
  const owner=await env.OWNER_DB.prepare("SELECT id FROM users WHERE id=? AND role='owner' AND auth_provider='clerk'").bind(row.owner_id).first();if(!owner)d.fail(403,'Access revoked.');
  const object=await env.LAB_MEDIA.get(row.object_key);if(!object)d.fail(404,'Training set unavailable.');
  return new Response(object.body,{headers:{'Content-Type':'application/zip','Content-Length':String(object.size),'Content-Disposition':'inline; filename="pv-soul-training.zip"'}});
}
export async function publicWeight(request,env,url,d){
  const id=d.uid(url.pathname.split('/')[2]);
  if(!await verifySigned(env,url,'soul-weight',id,86400,d))d.fail(403,'Expired or invalid weights link.');
  const row=await d.first(env,"SELECT * FROM soul_characters WHERE id=? AND state='ready'",id);if(!row?.lora_object_key)d.fail(404,'Weights not archived.');
  const owner=await env.OWNER_DB.prepare("SELECT id FROM users WHERE id=? AND role='owner' AND auth_provider='clerk'").bind(row.owner_id).first();if(!owner)d.fail(403,'Access revoked.');
  const object=request.method==='HEAD'?await env.LAB_MEDIA.head(row.lora_object_key):await env.LAB_MEDIA.get(row.lora_object_key);if(!object)d.fail(404,'Weights unavailable.');
  const headers={'Content-Type':'application/octet-stream','Content-Length':String(object.size),'Content-Disposition':'inline; filename="pv-soul-'+row.id+'.safetensors"','Cache-Control':'private, max-age=300'};
  return new Response(request.method==='HEAD'?null:object.body,{headers});
}
export async function readyCharacter(env,owner,id,d){
  let row=await d.first(env,'SELECT * FROM soul_characters WHERE id=? AND owner_id=?',d.uid(id),owner);
  if(!row)d.fail(404,'PV Soul character not found.');
  if(['queued','training'].includes(row.state)){row=await refreshOne(env,row,d);}
  if(row.state!=='ready'||(!row.lora_object_key&&!row.lora_source_url))d.fail(409,'This PV Soul character is not ready yet.');
  return row;
}
export async function weightUrl(env,url,row,d){
  if(row.lora_object_key)return signedUrl(env,url,'soul-weight','/soul-weight/',row.id,86400,d);
  return safeFalUrl(row.lora_source_url);
}
export async function maintenance(env,d){
  await d.run(env,"UPDATE soul_characters SET state='uncertain',error=?,updated_at=? WHERE state='submitting' AND updated_at<?",'Training submission was interrupted. Check the FAL dashboard before retrying.',d.now(),d.now()-120000);
  const pending=await d.rows(env,"SELECT * FROM soul_characters WHERE state IN ('queued','training') ORDER BY last_poll LIMIT 3");
  for(const row of pending){
    const owner=await env.OWNER_DB.prepare("SELECT id FROM users WHERE id=? AND role='owner' AND auth_provider='clerk'").bind(row.owner_id).first();
    if(owner)await refreshOne(env,row,d);
  }
  const archives=await d.rows(env,"SELECT * FROM soul_characters WHERE state='ready' AND lora_object_key IS NULL AND lora_source_url IS NOT NULL ORDER BY updated_at LIMIT 1");
  for(const row of archives)try{await archiveWeights(env,row,d);}catch(error){await d.run(env,'UPDATE soul_characters SET error=?,updated_at=? WHERE id=?','Weights ready; private archive retry pending: '+clean(error.message,260),d.now(),row.id);}
  const stale=await d.rows(env,'SELECT * FROM soul_datasets WHERE created_at<? ORDER BY created_at LIMIT 5',d.now()-3*86400000);
  for(const ds of stale){
    const linked=await d.first(env,"SELECT id FROM soul_characters WHERE dataset_id=? AND state IN ('submitting','queued','training','uncertain')",ds.id);if(linked)continue;
    await env.LAB_MEDIA.delete(ds.object_key).catch(()=>{});await d.run(env,'DELETE FROM soul_datasets WHERE id=?',ds.id).catch(()=>{});await cleanupPreview(env,ds.owner_id,ds.id,d);
  }
}
export function characterView(row){return view(row);}

export async function readyReinterpretCharacter(env,owner,parentId,d){
  const original=await readyCharacter(env,owner,parentId,d);
  if(isKreaTrigger(original.trigger_word))d.fail(409,'Krea 2 is text-to-image only. Reinterpret requires a separate Z-Image adapter.');
  const link=await d.first(env,'SELECT * FROM soul_reinterpret_links WHERE parent_id=?',parentId);
  if(!link||link.base_model!==SOUL_REINTERPRET_BASE||link.trainer!==SOUL_REINTERPRET_TRAINER)d.fail(409,'This Soul needs a separate Reinterpret identity training. Its Qwen text weights cannot be used for image editing.');
  return readyCharacter(env,owner,link.adapter_id,d);
}


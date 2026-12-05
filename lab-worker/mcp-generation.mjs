// Private MCP generation boundary. No provider calls or wallet implementation here.
// Only a separately authenticated owner session can approve an immutable intent.
import {MOODS,OWNER_MOODS,prepareMoodPrompt} from '../lab/moods.js';
import {GPT_IMAGE_RATIOS} from './gpt-image.mjs';
import {FLASH_RATIOS} from './seedream-flash.mjs';

const UUID=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const RATIOS=['1:1','16:9','9:16','4:3','3:4','3:2','2:3','21:9'];
export const MCP_POLICY='ChatGPT Image is the default. Use PV LAB only for the current explicitly authorized PV LAB request. Never fall back to PV LAB, retry paid submissions, increase count, or reuse authorization for another task.';
export const IMAGE_CATALOG=Object.freeze([
  {id:'seedream55',name:'Seedream 5.5',resolutions:['1k','1.5k','2k'],ratios:RATIOS,maxReferences:10,route:'quote'},
  {id:'seedream',name:'Seedream 5 Pro',resolutions:['1k','2k'],ratios:FLASH_RATIOS,maxReferences:10,route:'quote'},
  {id:'seedreamlite',name:'Seedream 5 Lite',resolutions:['2k'],ratios:RATIOS,maxReferences:10,route:'quote'},
  {id:'flash',name:'Seedream Flash',resolutions:['1k','2k'],ratios:FLASH_RATIOS,maxReferences:10,route:'quote'},
  {id:'gptimage',name:'GPT Image via PV LAB (billable; separate from ChatGPT Image)',resolutions:['1k','2k','4k'],ratios:GPT_IMAGE_RATIOS,maxReferences:10,route:'quote'},
  {id:'qwen3',name:'Qwen Image 3.0',resolutions:['1k','2k'],ratios:RATIOS,maxReferences:3,route:'quote'},
  {id:'zspicy',name:'Z-Image Spicy',resolutions:['1k','1.5k'],ratios:RATIOS,maxReferences:0,route:'quote'},
  {id:'krea3',name:'Krea 3',resolutions:['1k','2k'],ratios:RATIOS,maxReferences:4,route:'/api/fal/krea-3'},
  {id:'kling',name:'Kling Image 3',resolutions:['1k','2k'],ratios:RATIOS,maxReferences:1,route:'/api/image-models/generate'},
  {id:'gemini',name:'Nano Banana Pro',resolutions:['1k','2k','4k'],ratios:[...RATIOS,'4:5','5:4'],maxReferences:10,route:'/api/gemini/jobs'},
  {id:'gemini21',name:'Nano Banana 2.1',resolutions:['1k','2k','4k'],ratios:[...RATIOS,'4:5','5:4'],maxReferences:10,route:'/api/gemini/jobs'},
  {id:'soul2',name:'PV Still / Higgsfield Soul 2',resolutions:['720p','1080p'],ratios:RATIOS.filter(r=>r!=='21:9'),maxReferences:1,maxBatchCount:2,route:'higgsfield'}
]);
const one=(env,sql,...args)=>env.LAB_DB.prepare(sql).bind(...args).first();
const run=(env,sql,...args)=>env.LAB_DB.prepare(sql).bind(...args).run();
const all=async(env,sql,...args)=>(await env.LAB_DB.prepare(sql).bind(...args).all()).results;
function fail(status,message){const e=Error(message);e.status=status;throw e;}
export function generationEnabled(env){if(env.LAB_MCP_GENERATION_ENABLED!=='true')fail(503,'Private PV LAB generation is disabled pending owner OAuth and per-request authorization setup.');}
function id(value){if(!UUID.test(value||''))fail(400,'Invalid request or asset ID.');return value;}
export async function mcpOwner(env,subject){
  if(!subject||subject!==env.LAB_MCP_OWNER_SUBJECT)fail(403,'Private owner access only.');
  const link=await one(env,"SELECT canonical_id,kind FROM lab_clerk_identity_links WHERE new_subject=?",subject);
  if(link?.kind!=='owner')fail(403,'An existing verified owner account link is required.');
  if(!await env.OWNER_DB.prepare("SELECT id FROM users WHERE id=? AND auth_provider='clerk' AND role='owner'").bind(link.canonical_id).first())fail(403,'Owner access revoked.');
  // Never charge a customer wallet, even after a misconfigured identity link.
  if(await one(env,'SELECT id FROM lab_customers WHERE id=?',link.canonical_id))fail(403,'Customer accounts cannot use this private connection.');
  return {id:link.canonical_id,kind:'owner',subject,issuer:'https://clerk.pvlab.studio'};
}
export async function digest(value){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(value))))].map(v=>v.toString(16).padStart(2,'0')).join('');}
export function normalizeRequest(value){
  const allowed=['requestKey','model','prompt','count','resolution','aspectRatio','referenceIds','characterPackId','soulCharacterId','moodId','moodIntensity'];
  if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).some(k=>!allowed.includes(k)))fail(400,'Unsupported generation arguments.');
  id(value.requestKey);
  const model=IMAGE_CATALOG.find(m=>m.id===value.model);
  if(!model)fail(400,'Select an explicit model from the PV LAB image catalog.');
  if(!Number.isInteger(value.count)||value.count<1||value.count>4)fail(400,'Request exactly 1 to 4 images per batch.');
  if(value.count>(model.maxBatchCount||4))fail(400,'This model supports at most '+model.maxBatchCount+' images per batch.');
  if(typeof value.prompt!=='string'||value.prompt.length>5000)fail(400,'Use a prompt of up to 5,000 characters.');
  if(!model.resolutions.includes(value.resolution)||!model.ratios.includes(value.aspectRatio))fail(400,'Unsupported model resolution or aspect ratio.');
  const refs=value.referenceIds??[];
  if(!Array.isArray(refs)||refs.length>model.maxReferences||new Set(refs).size!==refs.length)fail(400,'Too many or duplicate reference images.');
  refs.forEach(id);
  if(value.characterPackId)id(value.characterPackId);
  if(value.soulCharacterId){id(value.soulCharacterId);if(value.model!=='soul2')fail(400,'A trained Soul ID requires Soul 2.');}
  if(!value.prompt.trim()&&!refs.length&&!value.characterPackId)fail(400,'Add a prompt or reference photographs.');
  if(value.moodId&&!([...MOODS,...OWNER_MOODS].some(m=>m.id===value.moodId)))fail(400,'Unknown curated Mood.');
  if(value.moodId&&(!Number.isInteger(value.moodIntensity)||value.moodIntensity<1||value.moodIntensity>100))fail(400,'Choose a Mood intensity from 1 to 100.');
  return {requestKey:value.requestKey,model:value.model,prompt:value.prompt.trim(),count:value.count,resolution:value.resolution,aspectRatio:value.aspectRatio,
    referenceIds:[...refs],characterPackId:value.characterPackId||null,soulCharacterId:value.soulCharacterId||null,moodId:value.moodId||null,moodIntensity:value.moodId?value.moodIntensity:null};
}
async function compiled(env,owner,v){
  const model=IMAGE_CATALOG.find(m=>m.id===v.model),refs=[...v.referenceIds];
  if(v.characterPackId){
    if(v.model==='soul2')fail(400,'Soul 2 uses a trained Soul ID, not a photo pack.');
    const pack=await one(env,'SELECT refs FROM packs WHERE id=? AND owner_id=?',v.characterPackId,owner);
    if(!pack)fail(404,'Character pack unavailable.');
    const values=JSON.parse(pack.refs);
    if(!Array.isArray(values))fail(400,'Invalid character pack.');
    for(const r of values){const rid=typeof r==='string'?r:r?.id;id(rid);if(!refs.includes(rid))refs.push(rid);}
  }
  if(refs.length>model.maxReferences)fail(400,'This character and reference set exceeds the selected model limit. Choose another model or fewer references.');
  for(const rid of refs){const a=await one(env,'SELECT mime FROM assets WHERE id=? AND owner_id=?',rid,owner);if(!a||!['image/png','image/jpeg','image/webp'].includes(a.mime))fail(404,'A reference image is missing or belongs to another account.');}
  const settings={type:'image',mode:'image',engine:v.model==='soul2'?'soulpro':v.model,prompt:v.prompt,resolution:v.resolution,aspectRatio:v.aspectRatio,outputFormat:'png',referenceMode:refs.length?'references':'base',referenceRoles:refs.map(()=>({role:v.characterPackId?'identity':'none'}))};
  if(v.model==='soul2'){settings.soulProModel='soul2';settings.identityStrength=1;settings.referenceMode='base';if(v.soulCharacterId)settings.characterId=v.soulCharacterId;}
  if(v.moodId){
    const mood=prepareMoodPrompt(v.prompt,v.moodId,v.moodIntensity,{engine:v.model,referenceCount:refs.length,referenceMode:settings.referenceMode});
    if(mood.error)fail(400,mood.error);
    settings.prompt=mood.prompt;Object.assign(settings,mood.metadata);
  }
  return {settings,referenceSourceIds:v.model==='soul2'?[]:refs,...(v.model==='soul2'&&refs.length?{sourceId:refs[0]}:{})};
}
async function audit(env,owner,intent,event){await run(env,'INSERT INTO lab_mcp_audit(id,owner_id,intent_id,event,created_at) VALUES(?,?,?,?,?)',crypto.randomUUID(),owner,intent,event,Date.now());}
async function intent(env,owner,requestId){const r=await one(env,'SELECT * FROM lab_mcp_intents WHERE id=? AND owner_id=?',id(requestId),owner);if(!r)fail(404,'Generation request unavailable.');return r;}
export async function prepareImages(env,identity,value,validateSettings){
  generationEnabled(env);
  const v=normalizeRequest(value),payload=await compiled(env,identity.id,v);
  validateSettings(payload.settings);
  const request={...v,payload},hash=await digest(request),old=await one(env,'SELECT * FROM lab_mcp_intents WHERE owner_id=? AND request_key=?',identity.id,v.requestKey);
  if(old){if(old.request_hash!==hash)fail(409,'This request key already identifies different parameters.');return describe(old);}
  const requestId=crypto.randomUUID(),t=Date.now();
  await env.LAB_DB.batch([
    env.LAB_DB.prepare("INSERT INTO lab_mcp_intents(id,owner_id,oauth_subject,request_key,request_hash,request_json,count,state,created_at,expires_at) VALUES(?,?,?,?,?,?,?,'pending',?,?)").bind(requestId,identity.id,identity.subject,v.requestKey,hash,JSON.stringify(request),v.count,t,t+600000),
    env.LAB_DB.prepare('INSERT INTO lab_mcp_audit(id,owner_id,intent_id,event,created_at) VALUES(?,?,?,?,?)').bind(crypto.randomUUID(),identity.id,requestId,'prepared',t)
  ]);
  return describe(await intent(env,identity.id,requestId));
}
function describe(r){const {payload,...request}=JSON.parse(r.request_json);return {requestId:r.id,requestHash:r.request_hash,state:r.state,expiresAt:r.expires_at,request,approvalUrl:'https://pvlab.studio/mcp-approve.html#'+r.id,notice:'Preparation does not generate images. A trusted per-request authorization is required; the assistant cannot approve its own request.'};}
export async function ownerIntentRoute(request,env,identity){
  generationEnabled(env);
  const verified=await mcpOwner(env,identity.subject);
  if(identity.kind!=='owner'||identity.id!==verified.id||identity.issuer!=='https://clerk.pvlab.studio')fail(403,'PV LAB owner account required.');
  // authenticate() verified this JWT before this function runs. An OAuth access
  // token is never a browser session, even when it carries the same owner sub.
  const claims=JSON.parse(atob(request.headers.get('Authorization').slice(7).split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));
  if(!/^sess_[A-Za-z0-9]+$/.test(claims.sid||'')||claims.scope!==undefined||new URL(request.url).search)fail(403,'Use a separate PV LAB browser session.');
  if(request.headers.get('Origin')!=='https://pvlab.studio')fail(403,'Open the approval page on pvlab.studio.');
  const parts=new URL(request.url).pathname.split('/'),r=await intent(env,identity.id,parts[4]);
  if(parts.length===5&&request.method==='GET')return Response.json(describe(r));
  if(parts.length!==6||parts[5]!=='approve'||request.method!=='POST')fail(404,'Unknown authorization route.');
  const body=await request.json();
  if(Object.keys(body).length!==1||body.requestHash!==r.request_hash)fail(409,'Generation parameters changed.');
  const t=Date.now();
  const [changed]=await env.LAB_DB.batch([
    env.LAB_DB.prepare("UPDATE lab_mcp_intents SET state='approved',approved_at=? WHERE id=? AND owner_id=? AND request_hash=? AND state='pending' AND expires_at>?").bind(t,r.id,identity.id,r.request_hash,t),
    env.LAB_DB.prepare("INSERT INTO lab_mcp_audit(id,owner_id,intent_id,event,created_at) SELECT ?,owner_id,id,'owner_session_approved',? FROM lab_mcp_intents WHERE id=? AND owner_id=? AND state='approved' AND approved_at=?").bind(crypto.randomUUID(),t,r.id,identity.id,t)
  ]);
  if(!changed.meta.changes)fail(409,'This request expired or was already authorized. Prepare a new task if needed.');
  return Response.json({approved:true,requestId:r.id,count:r.count});
}
export async function submitImages(env,identity,requestId,call){
  generationEnabled(env);
  const r=await intent(env,identity.id,requestId);
  if(r.oauth_subject!==identity.subject)fail(403,'Authorization belongs to another identity.');
  const claimed=await run(env,"UPDATE lab_mcp_intents SET state='submitting' WHERE id=? AND owner_id=? AND state='approved' AND expires_at>?",r.id,identity.id,Date.now());
  if(!claimed.meta.changes){const current=await intent(env,identity.id,requestId);if(['submitting','finished','uncertain'].includes(current.state))return statusImages(env,identity,requestId,call,false);fail(403,'No valid one-use owner authorization. Nothing generated.');}
  // Claim the entire count before the first provider operation. A crash can
  // reduce delivery, but can never allow another paid submission of this batch.
  const v=JSON.parse(r.request_json),model=IMAGE_CATALOG.find(m=>m.id===v.model);
  await audit(env,identity.id,r.id,'submission_claimed');
  for(let slot=0;slot<r.count;slot++){
    await run(env,"INSERT INTO lab_mcp_slots(intent_id,slot,state) VALUES(?,?,'submitting')",r.id,slot);
    try{
      let quoteId=null,result;
      if(['quote','higgsfield'].includes(model.route)){
        const prefix=model.route==='higgsfield'?'/api/higgsfield':'/api';
        const q=await call(prefix+(model.route==='higgsfield'?'/quote':'/quotes'),'POST',v.payload);
        quoteId=id(q.id);
        await run(env,'UPDATE lab_mcp_slots SET quote_id=? WHERE intent_id=? AND slot=?',quoteId,r.id,slot);
        // Never trust a mutable/foreign quote or an output count above one.
        const bound=await one(env,'SELECT params,payload FROM quotes WHERE id=? AND owner_id=?',quoteId,identity.id);
        if(!bound)fail(409,'Bound image quote unavailable.');
        const p=JSON.parse(bound.params),input=JSON.parse(bound.payload).input||{};
        if(p.type!=='image'||![v.model,v.model==='soul2'?'soulpro':v.model].includes(p.engine)||['num_images','num_outputs','batch_size'].some(k=>input[k]!==undefined&&input[k]!==1))fail(409,'Quote is not a single authorized image.');
        result=await call(prefix+(model.route==='higgsfield'?'/generate':'/jobs'),'POST',{quoteId,confirm:true});
      }else result=await call(model.route,'POST',v.payload);
      const jobId=id(result.job?.id);
      await run(env,"UPDATE lab_mcp_slots SET job_id=?,state='submitted' WHERE intent_id=? AND slot=?",jobId,r.id,slot);
      // Failed/uncertain submission consumes its slot. No second attempt, no fallback.
      if(['failed','uncertain'].includes(result.job.status))throw Error('Submission did not complete normally.');
    }catch{
      await run(env,"UPDATE lab_mcp_slots SET state='uncertain' WHERE intent_id=? AND slot=?",r.id,slot);
      await run(env,"UPDATE lab_mcp_intents SET state='uncertain' WHERE id=?",r.id);
      await audit(env,identity.id,r.id,'stopped_without_retry');
      return statusImages(env,identity,requestId,call,false);
    }
  }
  await run(env,"UPDATE lab_mcp_intents SET state='finished' WHERE id=?",r.id);
  await audit(env,identity.id,r.id,'submitted');
  return statusImages(env,identity,requestId,call,false);
}
export async function statusImages(env,identity,requestId,call,poll=true,readImage=null){
  const r=await intent(env,identity.id,requestId),slots=await all(env,'SELECT slot,state,job_id,quote_id FROM lab_mcp_slots WHERE intent_id=? ORDER BY slot',r.id),jobs=[],images=[];
  for(const slot of slots){
    let jobId=slot.job_id;
    if(!jobId&&slot.quote_id)jobId=(await one(env,'SELECT id FROM jobs WHERE quote_id=? AND owner_id=?',slot.quote_id,identity.id))?.id;
    if(!jobId){jobs.push({slot:slot.slot,state:slot.state});continue;}
    if(poll)await call('/api/jobs/'+id(jobId),'GET'); // Existing GET polls only; never submits.
    const j=await one(env,'SELECT id,state,output_id,estimate_microusd,settled_cost,params FROM jobs WHERE id=? AND owner_id=?',jobId,identity.id);
    if(!j)continue;
    const p=JSON.parse(j.params),entry={slot:slot.slot,id:j.id,state:j.state,creditCost:p.customerChargeCredits??null,estimatedUsd:j.estimate_microusd/1000000,settledUsd:j.settled_cost};
    if(j.state==='completed'&&j.output_id&&readImage)images.push({...await readImage(j.output_id),jobId:j.id});
    jobs.push(entry);
  }
  return {requestId:r.id,state:r.state,requestedCount:r.count,attemptedCount:slots.length,jobs,images,policy:MCP_POLICY};
}
export async function imageCatalog(env,identity){
  const packs=await all(env,'SELECT id,name FROM packs WHERE owner_id=? ORDER BY name LIMIT 100',identity.id);
  const spicy=await one(env,'SELECT enabled,terms_confirmed FROM settings WHERE owner_id=?',identity.id);
  const soulIds=await all(env,"SELECT id,json_extract(params,'$.characterName') AS name FROM jobs WHERE owner_id=? AND state='completed' AND json_extract(params,'$.provider')='higgsfield' AND json_extract(params,'$.mode')='soul-id-training' ORDER BY created_at DESC LIMIT 100",identity.id);
  return {policy:MCP_POLICY,generationEnabled:env.LAB_MCP_GENERATION_ENABLED==='true',maxBatchCount:4,
    models:IMAGE_CATALOG.map(({route,...m})=>({...m,configured:route==='higgsfield'?!!env.HF_CREDENTIALS:m.id.startsWith('gemini')?!!env.GEMINI_API_KEY:route.startsWith('/api/')?!!env.FAL_KEY:!!(spicy?.enabled&&spicy?.terms_confirmed),...(m.id==='soul2'?{compatibleMoods:['night-flash','won-kar-night']}:{})})),
    moods:[...MOODS,...OWNER_MOODS].map(m=>({id:m.id,name:m.name})),characterPacks:packs,trainedSoulIds:soulIds};
}

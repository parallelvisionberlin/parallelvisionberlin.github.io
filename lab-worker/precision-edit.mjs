// Precision Edit: owner-only SAM 3 object selection and masked FLUX editing.
// Both provider credentials and private source media remain on the Worker.
import {FAL_CONTROLLED_INPAINT,controlledRepairParameters,controlledRepairEstimateMicros,buildRepairInput,falSubmit,falStatus,falResult} from './fal-controlled-pose.mjs';
import {QWEN21_MASKED_EDIT_MODEL,qwen21MaskedRetouchInput} from './qwen21-masked-retouch.mjs';
import {SPICY_OBJECT_ERASER_MODEL,objectEraserInput} from './object-eraser.mjs';

const PRECISION_SPICY_MODELS=Object.freeze({remove:SPICY_OBJECT_ERASER_MODEL,anatomy:QWEN21_MASKED_EDIT_MODEL});
export function precisionSpicyModel(operation){return PRECISION_SPICY_MODELS[operation]||null;}


export const PRECISION_SEGMENT_MODEL='fal-ai/sam-3/image';
export const PRECISION_SEGMENT_ESTIMATE_MICROS=5000; // Internal fal.ai estimate, never customer credits.
export const PRECISION_MAGIC_PER_PHOTO=5;
export const PRECISION_MAGIC_PER_DAY=12;
export const PRECISION_LARGE_IMAGE_PIXELS=5000000;
export const PRECISION_COMPOSITE_LIMIT=20*1024*1024;

export function precisionPoint(value,width,height){
  if(!value||!Number.isFinite(value.x)||!Number.isFinite(value.y)
      ||value.x<0||value.y<0||value.x>=width||value.y>=height)
    throw new Error('Click a point inside the photograph.');
  return {x:Math.round(value.x),y:Math.round(value.y),label:1,object_id:1};
}
export function precisionOutputSize(bytes,mime,dimensions){
  if(!['image/png','image/jpeg','image/webp'].includes(mime))throw new Error('Unsupported edit source image.');
  const size=dimensions(bytes,mime);
  if(!Number.isInteger(size.width)||!Number.isInteger(size.height)||size.width<240||size.height<240||size.width>8192||size.height>8192)
    throw new Error('Precision Edit needs an image between 240 and 8192 pixels per side.');
  return size;
}
export function precisionPrice(p){return controlledRepairEstimateMicros(p);}
export function precisionFinalMetadata(params,sourceId,mime=null){
  if(!params.precisionEdit||params.precisionFinalized||params.precisionOriginalId!==sourceId)
    throw new Error('This is not a pending Precision Edit of that original.');
  if(mime&&!['image/png','image/jpeg'].includes(mime))
    throw new Error('Unsupported final export format.');
  if(mime==='image/jpeg'&&!params.precisionAllowJpegFallback)
    throw new Error('JPEG fallback was not authorized before generation.');
  return {...params,precisionFinalized:true,
    ...(mime?{precisionOutputFormat:mime==='image/jpeg'?'jpeg':'png'}:{})};
}
const failDefault=(status,message)=>{const e=new Error(message);e.status=status;throw e;};
const uuid=/^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i;
const requestPattern=/^[a-zA-Z0-9_-]{12,128}$/;
function verifyUuid(id,fail){if(!uuid.test(id||''))fail(400,'Invalid source identifier.');return id;}
function verifyRequestId(id,fail){if(!requestPattern.test(id||''))fail(400,'Invalid selection request.');return id;}
async function signTicket(env,data){
  const raw=new TextEncoder().encode('precision-edit-v1:'+env.LAB_SECRET);
  const digest=await crypto.subtle.digest('SHA-256',raw);
  const key=await crypto.subtle.importKey('raw',digest,{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const bytes=new TextEncoder().encode(data);
  const signature=await crypto.subtle.sign('HMAC',key,bytes);
  return Array.from(new Uint8Array(signature),x=>x.toString(16).padStart(2,'0')).join('');
}
function allowedAssetUrl(value){
  const url=new URL(value);
  const host=url.hostname.toLowerCase();
  if(url.protocol!=='https:'||url.username||url.password||(url.port&&url.port!=='443')||!(host==='fal.media'||host.endsWith('.fal.media')))
    throw new Error('Unexpected segmentation output location.');
  return url.href;
}
async function deterministicMaskId(owner,requestId){
  const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('precision-mask:'+owner+':'+requestId)));
  bytes[6]=(bytes[6]&15)|64;bytes[8]=(bytes[8]&63)|128;
  const hex=Array.from(bytes.slice(0,16),x=>x.toString(16).padStart(2,'0')).join('');
  return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-');
}
async function quotedEdit(request,env,owner,d){
  const data=await d.body(request);
  const original=await d.source(env,owner,verifyUuid(data.originalSourceId,d.fail));
  const working=await d.source(env,owner,verifyUuid(data.sourceId,d.fail));
  const mask=await d.source(env,owner,verifyUuid(data.maskSourceId,d.fail));
  if(original.mime.indexOf('image/')!==0||working.mime!=='image/png'||mask.mime!=='image/png')d.fail(400,'Precision Edit needs a photograph, a PNG working image and a PNG selection.');
  if(working.bytes>20*1024*1024||mask.bytes>20*1024*1024)d.fail(413,'Precision Edit files exceed the private media limit.');
  const originalSize=precisionOutputSize(await d.falImageBytes(env,original),original.mime,d.storedImageDimensions);
  const workingSize=precisionOutputSize(await d.falImageBytes(env,working),working.mime,d.storedImageDimensions);
  const maskSize=precisionOutputSize(await d.falImageBytes(env,mask),mask.mime,d.storedImageDimensions);
  if(workingSize.width!==maskSize.width||workingSize.height!==maskSize.height)d.fail(400,'The selection must match the working image dimensions.');
  if(workingSize.width>originalSize.width||workingSize.height>originalSize.height)d.fail(400,'The working image cannot be larger than its source.');
  if(Math.abs(workingSize.width/workingSize.height-originalSize.width/originalSize.height)>.006)
    d.fail(400,'The working image must preserve the original aspect ratio.');
  const allowJpegFallback=data.allowJpegFallback===true;
  if(originalSize.width*originalSize.height>=PRECISION_LARGE_IMAGE_PIXELS&&!allowJpegFallback)
    d.fail(409,'Large originals need explicit JPEG fallback permission before a paid edit. Otherwise a 20 MB PNG could fail after generation.');
  const operation=typeof data.operation==='string'?data.operation:'legacy';
  if(operation!=='legacy'&&!precisionSpicyModel(operation))d.fail(400,'Unknown Retouch operation.');
  if(operation!=='legacy'&&d.customer)d.fail(403,'New masked Retouch tools are currently available only to the PV LAB owner.');
  if(operation!=='legacy'&&(working.bytes>10*1024*1024||mask.bytes>10*1024*1024))
    d.fail(413,'Masked SpicyAPI edits need a working photograph and mask of at most 10 MiB each. Nothing charged.');
  const prompt=String(data.prompt||'').trim();
  if(operation!=='remove'&&(!prompt||prompt.length>5000))d.fail(400,'Add a direction of up to 5,000 characters.');
  if(operation==='remove'&&prompt.length>1000)d.fail(400,'Remove direction exceeds 1,000 characters.');
  const p=operation==='legacy'
    ?controlledRepairParameters({prompt,sourceWidth:workingSize.width,sourceHeight:workingSize.height,strength:data.strength??.77},{fail:d.fail})
    :{type:'image',provider:'spicy',engine:'precision-spicy',mode:'controlled-repair',
      model:precisionSpicyModel(operation),precisionOperation:operation,
      prompt,sourceWidth:workingSize.width,sourceHeight:workingSize.height};
  const price=operation==='legacy'?precisionPrice(p):null;
  const expires=Date.now()+2*60*1000;
  const originalInput=[owner,original.id,working.id,mask.id,p.prompt,p.strength,p.sourceWidth,p.sourceHeight,expires,allowJpegFallback?'jpeg-ok':'png-only',
    ...(operation==='legacy'?[]:[operation,p.model])].join(':');
  const ticket=await signTicket(env,originalInput);
  return {original,working,mask,p,price,expires,ticket,allowJpegFallback,operation};
}
export async function precisionEditRoute(request,env,owner,url,d){
  const path=url.pathname,method=request.method;
  // FLUX edits use the existing atomic generation/credit debit.
  // SAM segmentation is included for funded customers within server-enforced limits.
  if(path.startsWith('/api/precision/segment')&&!env.FAL_KEY)
    d.fail(503,'Magic Select requires the existing fal.ai connection.');
  if(!env.LAB_SECRET)d.fail(503,'Precision Edit private signing is not configured.');
  if(path==='/api/precision/segment'&&method==='POST'){
    const data=await d.body(request);
    const source=await d.source(env,owner,verifyUuid(data.sourceId,d.fail));
    if(!['image/png','image/jpeg','image/webp'].includes(source.mime))d.fail(400,'Magic Select needs an image source.');
    const bytes=await d.falImageBytes(env,source);
    const dimensions=precisionOutputSize(bytes,source.mime,d.storedImageDimensions);
    let point=null;
    const targetPrompt=typeof data.targetPrompt==='string'?data.targetPrompt.trim():'';
    if(data.point!=null){
      try{point=precisionPoint(data.point,dimensions.width,dimensions.height);}
      catch(e){d.fail(400,e.message);}
    }else if(!targetPrompt||targetPrompt.length>300)d.fail(400,'Choose a point or describe the area to select in up to 300 characters.');
    if(point&&targetPrompt&&!['face','person','clothing'].includes(targetPrompt))d.fail(400,'Unsupported targeted selection.');
    const candidateMasks=data.candidateMasks===true;
    const selectBackground=data.selectBackground===true;
    if(selectBackground&&(!candidateMasks||targetPrompt!=='person'||point))d.fail(400,'Background selection requires separate people masks.');
    if(candidateMasks&&((!point&&!selectBackground)||!['face','person','clothing'].includes(targetPrompt)))d.fail(400,'Candidate selection requires a clicked subject or explicit background action.');
    const settings=await d.config(env,owner);
    const dayStart=Math.floor(Date.now()/86400000)*86400000;
    // Validate and prepare the signed image before taking a metered slot.
    const imageUrl=await d.signedInput(env,url,source.id,86400);
    if(d.customer){
      const wallet=await d.first(env,'SELECT balance_credits FROM lab_customers WHERE id=?',owner);
      if(!wallet||wallet.balance_credits<1)
        d.fail(402,'Add PV LAB credits before using Magic Select. No credits were deducted.');
    }
    // Reserve inside ONE atomic SQL statement. Two tabs cannot both use the
    // final available selection or race past an account/day spending ceiling.
    // The provider attempt is recorded even if its outcome becomes uncertain:
    // do not retry metered requests silently or release uncertain spending.
    const slotId='precision-segment:'+source.id+':'+crypto.randomUUID();
    const accountPattern='precision-segment:%',photoPattern='precision-segment:'+source.id+':%';
    const limit=Number(settings?.daily_limit_microusd)||10000000;
    const reservation=await d.run(env,`INSERT INTO spend(job_id,owner_id,estimate_microusd,created_at)
      SELECT ?,?,?,?
      WHERE (SELECT COALESCE(SUM(estimate_microusd),0) FROM spend WHERE owner_id=? AND created_at>=?)+?<=?
      AND (?=0 OR (
        (SELECT COUNT(*) FROM spend WHERE owner_id=? AND created_at>=? AND job_id LIKE ?)< ?
        AND (SELECT COUNT(*) FROM spend WHERE owner_id=? AND created_at>=? AND job_id LIKE ?)< ?
      ))`,
      slotId,owner,PRECISION_SEGMENT_ESTIMATE_MICROS,Date.now(),
      owner,dayStart,PRECISION_SEGMENT_ESTIMATE_MICROS,limit,
      d.customer?1:0,
      owner,dayStart,accountPattern,PRECISION_MAGIC_PER_DAY,
      owner,dayStart,photoPattern,PRECISION_MAGIC_PER_PHOTO);
    if(!reservation.meta?.changes)
      d.fail(429,d.customer?
        'Magic Select limit reached: up to 5 selections per photo and 12 per day. Brush and Erase are still available.':
        'Magic Select would exceed your daily spending limit.');
    const requestId=verifyRequestId(await falSubmit(PRECISION_SEGMENT_MODEL,env.FAL_KEY,{
      image_url:imageUrl,
      // Text+object_id refines a detection index, not the instance under a click.
      // Semantic modes return separate masks; the client matches the click or
      // explicitly protects all people before composing a background selection.
      point_prompts:candidateMasks?[]:point?[point]:[],prompt:targetPrompt||'',apply_mask:false,output_format:'png',
      return_multiple_masks:candidateMasks,max_masks:candidateMasks?8:1
    }),d.fail);
    const expires=Math.floor(Date.now()/1000)+3600;
    const signature=[owner,source.id,requestId,expires];if(candidateMasks)signature.push('candidates-v1');
    const ticket=await signTicket(env,signature.join(':'));
    return d.json({status:'queued',requestId,sourceId:source.id,expires,ticket,...(candidateMasks?{candidateMasks:true}:{})},202);
  }
  if(path==='/api/precision/segment'&&method==='GET'){
    const sourceId=verifyUuid(url.searchParams.get('sourceId'),d.fail);
    const requestId=verifyRequestId(url.searchParams.get('requestId'),d.fail);
    const expires=Number(url.searchParams.get('expires'));
    const ticket=url.searchParams.get('ticket')||'';
    if(!Number.isInteger(expires)||expires<Math.floor(Date.now()/1000)||expires>Math.floor(Date.now()/1000)+3601||!(/^[a-f0-9]{64}$/.test(ticket)))
      d.fail(403,'Magic Select access has expired.');
    const candidateMasks=url.searchParams.get('candidateMasks')==='1';
    const signature=[owner,sourceId,requestId,expires];if(candidateMasks)signature.push('candidates-v1');
    if(await signTicket(env,signature.join(':'))!==ticket)d.fail(403,'Invalid Magic Select ticket.');
    await d.source(env,owner,sourceId);
    const maskId=await deterministicMaskId(owner,requestId);
    const old=await d.first(env,'SELECT id FROM assets WHERE id=? AND owner_id=?',maskId,owner);
    if(old&&!candidateMasks)return d.json({status:'completed',maskSourceId:maskId});
    const state=await falStatus(PRECISION_SEGMENT_MODEL,env.FAL_KEY,requestId),value=String(state?.status||'').toUpperCase();
    if(value==='FAILED'||value==='CANCELLED'||value==='CANCELED')d.fail(422,'Magic Select could not segment this object. Try another point or use the brush.');
    if(value!=='COMPLETED')return d.json({status:value==='IN_PROGRESS'?'running':'queued'},202);
    const result=await falResult(PRECISION_SEGMENT_MODEL,env.FAL_KEY,requestId);
    const masks=result?.masks;
    if(!Array.isArray(masks)||!masks[0]?.url)d.fail(502,'SAM 3 returned no segmentation mask.');
    const results=candidateMasks?masks.slice(0,8):masks.slice(0,1),maskSourceIds=[];let totalBytes=0;
    for(let index=0;index<results.length;index++){
      const candidateId=index===0?maskId:await deterministicMaskId(owner,requestId+':candidate:'+index);
      const cached=await d.first(env,'SELECT id,bytes FROM assets WHERE id=? AND owner_id=?',candidateId,owner);
      if(cached){totalBytes+=Number(cached.bytes)||0;if(totalBytes>40*1024*1024)d.fail(502,'Automatic selection candidates exceed the media limit.');maskSourceIds.push(candidateId);continue;}
    const remote=allowedAssetUrl(results[index].url),response=await fetch(remote,{redirect:'manual',signal:AbortSignal.timeout(25000)});
    if(!response.ok||response.status>=300&&response.status<400)d.fail(502,'Could not retrieve SAM 3 mask from fal.ai.');
    const contentType=(response.headers.get('content-type')||'').split(';')[0];
    if(contentType!=='image/png')d.fail(502,'Magic Select returned an unsupported mask.');
    const bytes=await d.limitedBody(response,20*1024*1024);
    if(!bytes.length||!d.sniff(bytes,'image/png'))d.fail(502,'Magic Select returned invalid PNG data.');
    totalBytes+=bytes.length;if(totalBytes>40*1024*1024)d.fail(502,'Automatic selection candidates exceed the media limit.');
    const key=owner+'/sources/'+candidateId;
    await env.LAB_MEDIA.put(key,bytes,{httpMetadata:{contentType:'image/png'}});
    await d.run(env,"INSERT OR IGNORE INTO assets(id,owner_id,object_key,kind,mime,filename,bytes,created_at) VALUES(?,?,?,'source','image/png',?,?,?)",
      candidateId,owner,key,'magic-selection-'+candidateId+'.png',bytes.length,Date.now());
    maskSourceIds.push(candidateId);
    }
    return d.json({status:'completed',maskSourceId:maskSourceIds[0],...(candidateMasks?{maskSourceIds}:{})});
  }
  if(path==='/api/precision/quote'&&method==='POST'){
    const q=await quotedEdit(request,env,owner,d),quoteId=crypto.randomUUID();
    if(q.operation!=='legacy'){
      // Owner-only beta. Reuse existing SpicyAPI bound quotes, idempotent
      // jobs/createTask and D1 debit/refund, never an unpriced direct inference.
      const {key}=await d.requireConfigured(env,owner);
      const imageUrl=await d.signedInput(env,url,q.working.id,86400);
      const maskUrl=await d.signedInput(env,url,q.mask.id,86400);
      const input=q.operation==='remove'
        ?objectEraserInput({imageUrl,maskUrl,prompt:q.p.prompt})
        :qwen21MaskedRetouchInput({imageUrl,maskUrl,prompt:q.p.prompt,
          // Avoid upscaling a 1K repaint back into a 2048px photograph:
          // the higher detail tier is quoted live before the owner approves.
          resolution:Math.max(q.p.sourceWidth,q.p.sourceHeight)>=1600?'2k':'1k'});
      const payload={model:q.p.model,input};
      const vendor=await d.vendorRequest('/jobs/quote',key,payload);
      const estimate=d.micros(vendor?.estimatedCost),maximum=d.micros(vendor?.maxCharge);
      const vendorExpiry=Date.parse(vendor?.expiresAt||'');
      const expires=Math.min(q.expires,vendorExpiry);
      if(vendor?.currency!=='USD'||!vendor.quoteId||typeof vendor.quoteId!=='string'||
         maximum<estimate||maximum<=0||maximum>300000||!Number.isFinite(expires)||expires<=Date.now()+5000)
        d.fail(502,'Retouch provider did not return a safe bound price. Nothing was generated.');
      const creditCost=d.creditsForJobUsd(maximum/1000000,q.p);
      const params={...q.p,precisionEdit:true,precisionFinalized:false,
        precisionOriginalId:q.original.id,precisionWorkingId:q.working.id,
        maskSourceId:q.mask.id,repairSourceId:q.working.id,
        precisionAllowJpegFallback:q.allowJpegFallback,customerChargeCredits:creditCost};
      await d.run(env,'INSERT INTO quotes(id,owner_id,source_id,params,estimate_microusd,expires_at,vendor_quote_id,expected_cost,payload) VALUES(?,?,?,?,?,?,?,?,?)',
        quoteId,owner,q.working.id,JSON.stringify(params),maximum,expires,
        vendor.quoteId,String(vendor.estimatedCost),JSON.stringify(payload));
      return d.json({quoteId,ticket:q.ticket,expiresAt:expires,estimatedUsd:estimate/1000000,
        priceIsEstimate:false,creditCost,model:q.p.model,operation:q.operation,
        notice:'Live provider quote approved only when you press Generate. No task submitted.'});
    }
    if(!env.FAL_KEY)d.fail(503,'Legacy FLUX Retouch is not configured.');
    const creditCost=d.creditsForJobUsd(q.price/1000000,q.p);
    const payload={originalSourceId:q.original.id,sourceId:q.working.id,maskSourceId:q.mask.id,
      prompt:q.p.prompt,strength:q.p.strength,sourceWidth:q.p.sourceWidth,sourceHeight:q.p.sourceHeight,
      allowJpegFallback:q.allowJpegFallback,ticket:q.ticket};
    await d.run(env,'INSERT INTO quotes(id,owner_id,source_id,params,estimate_microusd,expires_at,vendor_quote_id,expected_cost,payload) VALUES(?,?,?,?,?,?,?,?,?)',
      quoteId,owner,q.working.id,JSON.stringify({...q.p,customerChargeCredits:creditCost}),q.price,q.expires,'fal-precision-edit',String(q.price/1000000),JSON.stringify(payload));
    return d.json({quoteId,ticket:q.ticket,expiresAt:q.expires,estimatedUsd:q.price/1000000,
      priceIsEstimate:true,model:FAL_CONTROLLED_INPAINT,
      creditCost,
      notice:'Published fal.ai estimate, not a live bound quote. No generation submitted.'});
  }
  if(path==='/api/precision/submit'&&method==='POST'){
    if(!env.FAL_KEY)d.fail(503,'Legacy FLUX Retouch is not configured.');
    const data=await d.body(request);
    const quoteId=verifyUuid(data.quoteId,d.fail);
    const previous=await d.first(env,'SELECT * FROM jobs WHERE quote_id=? AND owner_id=?',quoteId,owner);
    if(previous)return d.json({job:d.jobView(previous)},202);
    const approved=await d.first(env,"SELECT * FROM quotes WHERE id=? AND owner_id=? AND expires_at>? AND vendor_quote_id='fal-precision-edit'",quoteId,owner,Date.now());
    if(!approved)d.fail(409,'Precision Edit quote expired. Check the price again.');
    const stored=JSON.parse(approved.payload||'{}');
    const sourceData={originalSourceId:data.originalSourceId,sourceId:data.sourceId,maskSourceId:data.maskSourceId,
      prompt:data.prompt,strength:data.strength,sourceWidth:stored.sourceWidth,sourceHeight:stored.sourceHeight,
      allowJpegFallback:data.allowJpegFallback===true,ticket:data.ticket};
    for(const field of ['originalSourceId','sourceId','maskSourceId','prompt','strength','sourceWidth','sourceHeight','allowJpegFallback','ticket'])
      if(sourceData[field]!==stored[field])d.fail(409,'Precision Edit inputs changed since price approval. Check the price again.');
    if(Number(data.expiresAt)!==approved.expires_at||data.ticket!==stored.ticket)
      d.fail(409,'Precision Edit price approval has changed. Check price again.');
    const serialized=new Request(request.url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
    const q=await quotedEdit(serialized,env,owner,d);
    const payload=[owner,q.original.id,q.working.id,q.mask.id,q.p.prompt,q.p.strength,q.p.sourceWidth,q.p.sourceHeight,approved.expires_at,q.allowJpegFallback?'jpeg-ok':'png-only'].join(':');
    if(q.price!==approved.estimate_microusd||await signTicket(env,payload)!==data.ticket)
      d.fail(409,'Precision Edit quote no longer matches the images. Check price again.');
    if(d.customer){
      const cost=d.creditsForJobUsd(q.price/1000000,q.p);
      const wallet=await d.first(env,'SELECT balance_credits FROM lab_customers WHERE id=?',owner);
      if(!wallet||wallet.balance_credits<cost)d.fail(402,'Insufficient PV Lab credits for this Retouch job. Add credits and review the price again.');
    }
    const p={...q.p,precisionEdit:true,precisionFinalized:false,precisionOriginalId:q.original.id,
      precisionWorkingId:q.working.id,maskSourceId:q.mask.id,repairSourceId:q.working.id,
      precisionPriceEstimateUsd:q.price/1000000,precisionAllowJpegFallback:q.allowJpegFallback,
      customerChargeCredits:d.creditsForJobUsd(q.price/1000000,q.p)};
    // jobs.quote_id is UNIQUE. Reusing one quote never triggers a second inference.
    const reserved=await d.reserveFalImageJob(env,owner,q.working.id,p,q.price,quoteId);
    if(reserved._precisionReused)return d.json({job:d.jobView(reserved)},202);
    const input=buildRepairInput(p,{imageUrl:await d.signedInput(env,url,q.working.id,86400),
      maskUrl:await d.signedInput(env,url,q.mask.id,86400)});
    const job=await d.submitReservedFalJob(env,reserved,p,input);
    return d.json({job:d.jobView(job)},202);
  }
  if(path==='/api/precision/commit'&&method==='POST'){
    const data=await d.body(request),id=verifyUuid(data.jobId,d.fail),composedId=verifyUuid(data.compositeSourceId,d.fail);
    const job=await d.first(env,'SELECT * FROM jobs WHERE id=? AND owner_id=?',id,owner);
    if(!job)d.fail(404,'Precision Edit job not found.');
    const params=JSON.parse(job.params||'{}');
    if(!params.precisionEdit||job.state!=='completed'||!job.output_id)d.fail(409,'Wait for the Precision Edit result before compositing.');
    const original=await d.source(env,owner,params.precisionOriginalId);
    const composed=await d.source(env,owner,composedId);
    if(composed.mime!=='image/png'&&!(composed.mime==='image/jpeg'&&params.precisionAllowJpegFallback))
      d.fail(415,'The final composite must be PNG, unless JPEG fallback was explicitly approved with this job.');
    const a=precisionOutputSize(await d.falImageBytes(env,original),original.mime,d.storedImageDimensions);
    const b=precisionOutputSize(await d.falImageBytes(env,composed),composed.mime,d.storedImageDimensions);
    if(a.width!==b.width||a.height!==b.height)d.fail(400,'The final image must match original source dimensions.');
    if(params.precisionFinalized){
      if(job.output_id!==composedId)d.fail(409,'This Precision Edit was already finalized.');
      return d.json({job:d.jobView(job)});
    }
    const updated=precisionFinalMetadata(params,original.id,composed.mime);
    const oldId=verifyUuid(data.expectedOutputId,d.fail);
    const result=await d.run(env,
      "UPDATE jobs SET output_id=?,params=?,updated_at=? WHERE id=? AND owner_id=? AND state='completed' AND output_id=?",
      composedId,JSON.stringify(updated),Date.now(),id,owner,oldId);
    if(!result.meta?.changes)d.fail(409,'The output changed while finalizing. Refresh History.');
    return d.json({job:d.jobView(await d.first(env,'SELECT * FROM jobs WHERE id=?',id))});
  }
  d.fail(404,'Precision Edit route not found.');
}

import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker from '../lab-worker/worker.mjs';
const ORIGIN='https://parallelvisionlabel.com',BASE='https://parallel-vision-lab.parallelvision.workers.dev',KEY='sk-spicy-synthetic-test-only-not-a-real-key';
const keypair=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);
const jwk=await crypto.subtle.exportKey('jwk',keypair.publicKey);jwk.kid='test-key';
async function token(subject='user_Owner',extra={}) {const b=x=>Buffer.from(JSON.stringify(x)).toString('base64url');const a=b({alg:'RS256',kid:'test-key'}),p=b({iss:'https://clerk.parallelvisionlabel.com',sub:subject,azp:ORIGIN,iat:Math.floor(Date.now()/1000),exp:Math.floor(Date.now()/1000)+3600,...extra});const signature=await crypto.subtle.sign('RSASSA-PKCS1-v1_5',keypair.privateKey,new TextEncoder().encode(a+'.'+p));return a+'.'+p+'.'+Buffer.from(signature).toString('base64url');}
class DB {
 constructor(sql=''){this.db=new DatabaseSync(':memory:');this.db.exec(sql);}
 prepare(sql) {
  const db=this.db;
  return {bind(...params) {return {
   first:async()=>db.prepare(sql).get(...params)||null,
   all:async()=>({results:db.prepare(sql).all(...params)}),
   run:async()=>({meta:{changes:Number(db.prepare(sql).run(...params).changes)}})
  };}};
 }
 async batch(statements){this.db.exec('BEGIN');try{const a=[];for(const s of statements)a.push(await s.run());this.db.exec('COMMIT');return a;}catch(e){this.db.exec('ROLLBACK');throw e;}}
}
function fixture(){const db=new DB(readFileSync(new URL('../lab-worker/schema.sql',import.meta.url),'utf8')),owner=new DB("CREATE TABLE users(id TEXT,auth_provider TEXT,auth_subject TEXT,role TEXT); INSERT INTO users VALUES('owner-internal','clerk','user_Owner','owner'),('guest','clerk','user_Guest','user');");const objects=new Map();const env={LAB_DB:db,OWNER_DB:owner,LAB_SECRET:'synthetic-test-secret-do-not-use-in-production-01234567890',LAB_MEDIA:{async put(k,value){objects.set(k,new Uint8Array(await new Response(value).arrayBuffer()));},async get(k,{range}={}){if(!objects.has(k))return null;const v=objects.get(k),part=range?v.slice(range.offset,range.offset+range.length):v;return{body:new Response(part).body,size:v.length,arrayBuffer:async()=>part.slice().buffer};},async delete(k){objects.delete(k);}}};return{env,objects};}
let calls=[],quotedRequest=null,createCount=0,providerState='queued',createMode='ok',maxPrice='2.700000';
let providerSettlementCost='2.7';
let uploadedReference=null,lastVendorQuotePrice=maxPrice,extendQuoteOverride=null;
globalThis.fetch=async (url,options={})=>{const u=new URL(url);calls.push({url:String(url),options});if(u.pathname==='/.well-known/jwks.json')return Response.json({keys:[jwk]});if(u.hostname==='cdn.spicyapi.ai'){assert.ok(!options.headers?.Authorization);if(u.pathname.endsWith('.png'))return new Response(new Uint8Array([137,80,78,71,13,10,26,10,0]),{headers:{'content-type':'image/png'}});return new Response(new Uint8Array([0,0,0,24,102,116,121,112,109,112,52,50]),{headers:{'content-type':'video/mp4'}});}
 if(u.hostname==='test.r2.cloudflarestorage.com'){assert.equal(options.method,'PUT');assert.equal(new Headers(options.headers).get('authorization'),null);uploadedReference=new Uint8Array(options.body);return new Response(null,{status:200});}
 if(u.hostname==='api.higgsfield.ai')throw new Error('Seedance Extend must not reach Higgsfield');
  assert.equal(u.hostname,'api.spicyapi.ai');assert.equal(options.headers.Authorization,'Bearer '+KEY);
 if(u.pathname.endsWith('/chat/credit'))return Response.json({code:200,data:{available:'10',held:'0',total:'10'}});
 if(u.pathname.endsWith('/common/upload-url')){const input=JSON.parse(options.body);return Response.json({code:200,data:{fileId:'fil_synthetic_reference',uploadUrl:'https://test.r2.cloudflarestorage.com/reference',method:'PUT',headers:{'Content-Type':input.contentType,'Content-Length':String(input.bytes)},maxBytes:10485760,expiresAt:new Date(Date.now()+1200000).toISOString()}});}
 if(u.pathname.endsWith('/files/fil_synthetic_reference/commit')){assert.equal(options.method,'POST');return Response.json({code:200,data:{fileId:'fil_synthetic_reference',status:'ready',bytes:uploadedReference.length,contentType:'image/png',sha256:Buffer.from(await crypto.subtle.digest('SHA-256',uploadedReference)).toString('hex'),uri:'spicy://f/fil_synthetic_reference',expiresAt:new Date(Date.now()+86400000).toISOString()}});}
 if(u.pathname.endsWith('/jobs/quote')){
   quotedRequest=JSON.parse(options.body);
   const input=quotedRequest.input||{},rate={'480p':73800,'720p':165900,'1080p':408200}[input.resolution];
   lastVendorQuotePrice=quotedRequest.model==='bytedance/seedance-2.5/video-extend'
     ?(extendQuoteOverride||(((30+input.duration_seconds)*rate)/1000000).toFixed(6))
     :maxPrice;
   return Response.json({code:200,data:{quoteId:'synthetic-quote',estimatedCost:lastVendorQuotePrice,maxCharge:lastVendorQuotePrice,currency:'USD',expiresAt:new Date(Date.now()+300000).toISOString()}});
  }
 if(u.pathname.endsWith('/jobs/createTask')){createCount++;const payload=JSON.parse(options.body);assert.deepEqual({model:payload.model,input:payload.input},quotedRequest);assert.equal(payload.quoteId,'synthetic-quote');assert.equal(payload.expectedCost,lastVendorQuotePrice);assert.match(options.headers['Idempotency-Key'],/^[a-f0-9-]{36}$/);if(createMode==='timeout')throw new Error('simulated interrupted network');if(createMode==='pricechange')return Response.json({code:40901,msg:'quote changed',data:null},{status:409});return Response.json({code:200,data:{taskId:'job_synthetic',state:'queued'}},{status:202});}
 if(u.pathname.endsWith('/jobs/recordInfo'))return Response.json({code:200,data:{taskId:'job_synthetic',state:providerState,settled:providerState==='succeeded',cost:providerSettlementCost,output:{assets:[(quotedRequest?.model?.includes('seedream')||quotedRequest?.model?.includes('image-upscaler'))?{mime:'image/png',url:'https://cdn.spicyapi.ai/test.png'}:{mime:'video/mp4',url:'https://cdn.spicyapi.ai/test.mp4'}]}}});
 throw new Error('Unmocked network request: '+url);
};
const auth=await token(),guest=await token('user_Guest');
async function req(env,path,{method='GET',data,raw,authToken=auth,headers={}}={}) {const h={Origin:ORIGIN,...(authToken?{Authorization:'Bearer '+authToken}:{}),...headers};if(data!==undefined)h['Content-Type']='application/json';return worker.fetch(new Request(BASE+path,{method,headers:h,body:data!==undefined?JSON.stringify(data):raw}),env,{waitUntil(){}});}
const p={prompt:'A sculpture rotating slowly in a studio',duration:15,resolution:'1080p',aspectRatio:'auto',seed:42,audio:true};
async function setup(env){const r=await req(env,'/api/settings',{method:'POST',data:{apiKey:KEY,enabled:true,termsConfirmed:true,dailyLimitUsd:10}});assert.equal(r.status,200);const x=await req(env,'/api/uploads',{method:'POST',raw:new Uint8Array([137,80,78,71,13,10,26,10,0]),headers:{'Content-Type':'image/png','X-Filename':'source.png'}});assert.equal(x.status,201);return(await x.json()).id;}
async function quote(env,id){const r=await req(env,'/api/quotes',{method:'POST',data:{sourceId:id,settings:p}});assert.equal(r.status,200);return r.json();}

const sd=(mode='start')=>({...p,type:'video',engine:'seedance',mode,duration:5,resolution:'720p',referenceVideos:[],referenceAudio:[]});
const mp4=new Uint8Array([0,0,0,20,102,116,121,112,105,115,111,109,0,0,0,0]);
const wav=new Uint8Array([82,73,70,70,0,0,0,0,87,65,86,69,0,0,0,0]);
async function reference(env,kind='video',authToken=auth){const response=await req(env,'/api/reference-uploads',{method:'POST',authToken,raw:kind==='video'?mp4:wav,headers:{'Content-Type':kind==='video'?'video/mp4':'audio/wav','X-Filename':kind==='video'?'camera.mp4':'music.wav'}});assert.equal(response.status,201);return(await response.json()).id;}
test('Standard Seedance routes each mode explicitly and omits unsupported fields',async()=>{
 const{env}=fixture(),id=await setup(env);createCount=0;
 for(const mode of ['start','text','reference']){
  const settings=sd(mode),data={settings,sourceId:mode==='start'?id:null,referenceSourceIds:mode==='reference'?[id]:[]};
  const response=await req(env,'/api/quotes',{method:'POST',data});assert.equal(response.status,200,await response.clone().text());
  const q=await response.json();assert.equal(q.settings.engine,'seedance');assert.equal(q.settings.mode,mode);
  assert.equal(quotedRequest.model,'bytedance/seedance-2.5/'+({start:'image-to-video',text:'text-to-video',reference:'reference-to-video'})[mode]);
  assert.equal(quotedRequest.input.aspect_ratio,'adaptive');assert.equal(quotedRequest.input.duration_seconds,5);assert.equal(quotedRequest.input.enable_prompt_expansion,undefined);assert.equal(quotedRequest.input.enable_safety_checker,undefined);
  if(mode==='text'){assert.equal(q.settings.lastSourceId,null);assert.equal(quotedRequest.input.image_url,undefined);assert.equal(quotedRequest.input.reference_image_urls,undefined);}
 }
 assert.equal(createCount,0);
});
test('Start and end frames remain signed private URLs and exact quotes submit once',async()=>{
 const{env}=fixture(),id=await setup(env);createCount=0;createMode='ok';providerState='queued';
 const response=await req(env,'/api/quotes',{method:'POST',data:{sourceId:id,lastSourceId:id,settings:sd()}}),q=await response.json();
 for(const key of ['image_url','last_image_url']){const u=new URL(quotedRequest.input[key]);assert.equal((await req(env,u.pathname+u.search,{authToken:null,headers:{Origin:''}})).status,200);}
 const results=await Promise.all([req(env,'/api/jobs',{method:'POST',data:{quoteId:q.id,confirm:true}}),req(env,'/api/jobs',{method:'POST',data:{quoteId:q.id,confirm:true}})]);
 assert.equal(createCount,1);assert.equal((await results[0].json()).job.settings.engine,'seedance');
});
test('Thirty image references supported without widening Wan or Image limits',async()=>{
 const{env}=fixture(),first=await setup(env),ids=[first];
 for(let i=1;i<31;i++){const r=await req(env,'/api/uploads',{method:'POST',raw:new Uint8Array([137,80,78,71,13,10,26,10,0]),headers:{'Content-Type':'image/png'}});ids.push((await r.json()).id);}
 createCount=0;
 const r=await req(env,'/api/quotes',{method:'POST',data:{settings:sd('reference'),referenceSourceIds:ids.slice(0,30)}});assert.equal(r.status,200,await r.clone().text());assert.equal(quotedRequest.input.reference_image_urls.length,30);
 for(const settings of [sd('reference'),{...p,mode:'reference'}]){const n=settings.engine==='seedance'?31:11;assert.equal((await req(env,'/api/quotes',{method:'POST',data:{settings,referenceSourceIds:ids.slice(0,n)}})).status,400);}
 assert.equal(createCount,0);
});
test('Audio and video references retain metadata and private signed URLs through History',async()=>{
 const{env}=fixture(),id=await setup(env),v=await reference(env),a=await reference(env,'audio');createCount=0;
 const settings={...sd('reference'),referenceRoles:[{name:'sculpture.png',role:'object',note:'Use the silhouette.'}],referenceVideos:[{name:'camera.mp4',seconds:4,note:'Camera movement.'}],referenceAudio:[{name:'music.wav',seconds:3,note:'Rhythm only.'}]};
 const data={sourceId:id,referenceSourceIds:[id],referenceVideoIds:[v],referenceAudioIds:[a],settings};
 const draft=await req(env,'/api/drafts',{method:'POST',data});assert.equal(draft.status,201);const j=(await draft.json()).job;
 assert.deepEqual(j.settings.referenceVideoIds,[v]);assert.deepEqual(j.settings.referenceAudioIds,[a]);
 const q=await req(env,'/api/quotes',{method:'POST',data});assert.equal(q.status,200,await q.clone().text());
 assert.match(quotedRequest.input.prompt,/@Image1/);assert.match(quotedRequest.input.prompt,/@Video1/);assert.match(quotedRequest.input.prompt,/@Audio1/);
 for(const key of ['reference_video_urls','reference_audio_urls']){const u=new URL(quotedRequest.input[key][0]);assert.equal((await req(env,u.pathname+u.search,{authToken:null,headers:{Origin:''}})).status,200);assert.equal((await req(env,u.pathname,{authToken:null})).status,403);}
 assert.equal(createCount,0);assert.equal((await req(env,'/api/assets/'+v,{authToken:guest})).status,403);
 const onlyAudio={sourceId:null,referenceSourceIds:[],referenceAudioIds:[a],settings:{...sd('reference'),referenceAudio:settings.referenceAudio}};
 const ar=await req(env,'/api/quotes',{method:'POST',data:onlyAudio});assert.equal(ar.status,200);assert.equal((await ar.json()).settings.referenceSourceIds.length,0);
});
test('Invalid media, mixed modes, wrong model, unknown engine and duration fail before pricing',async()=>{
 const{env}=fixture(),id=await setup(env),v=await reference(env);createCount=0;calls=[];
 const invalid=[{sourceId:id,settings:{...sd(),duration:3}},{sourceId:id,settings:{...sd(),aspectRatio:'16:9'}},{sourceId:id,settings:{...sd(),model:'unapproved/model'}},{sourceId:id,settings:{...p,engine:'unknown'}},{sourceId:id,settings:sd('text')},{sourceId:id,referenceSourceIds:[id],settings:sd()},{referenceSourceIds:[v],settings:sd('reference')},{referenceVideoIds:[v],settings:{...sd('reference'),referenceVideos:[{seconds:31}]}},{referenceVideoIds:[v],settings:sd('reference')}];
 for(const data of invalid)assert.equal((await req(env,'/api/quotes',{method:'POST',data})).status,400);
 assert.equal(calls.filter(c=>c.url.endsWith('/jobs/quote')).length,0);assert.equal(createCount,0);
 assert.equal((await req(env,'/api/reference-uploads',{method:'POST',raw:mp4,headers:{'Content-Type':'audio/wav'}})).status,400);
 assert.equal((await req(env,'/api/reference-uploads',{method:'POST',authToken:null,raw:mp4,headers:{'Content-Type':'video/mp4'}})).status,401);
});
test('Standard Seedance respects daily limits, expiry and uncertain-submission locks',async()=>{
 const{env}=fixture(),id=await setup(env);createCount=0;
 const response=await req(env,'/api/quotes',{method:'POST',data:{sourceId:id,settings:sd()}}),q=await response.json();
 env.LAB_DB.db.prepare('UPDATE settings SET daily_limit_microusd=1000000').run();assert.equal((await req(env,'/api/jobs',{method:'POST',data:{quoteId:q.id,confirm:true}})).status,409);assert.equal(createCount,0);
 env.LAB_DB.db.prepare('UPDATE settings SET daily_limit_microusd=10000000').run();createMode='timeout';
 const failed=await(await req(env,'/api/jobs',{method:'POST',data:{quoteId:q.id,confirm:true}})).json();assert.equal(failed.job.status,'uncertain');assert.equal(createCount,1);
 const q2=await(await req(env,'/api/quotes',{method:'POST',data:{sourceId:id,settings:sd()}})).json();assert.equal((await req(env,'/api/jobs',{method:'POST',data:{quoteId:q2.id,confirm:true}})).status,409);assert.equal(createCount,1);createMode='ok';
});
test('Reference media survive shared drafts and are removed only when unreferenced',async()=>{
 const{env}=fixture(),id=await setup(env),a=await reference(env,'audio');
 const data={referenceAudioIds:[a],settings:{...sd('reference'),referenceAudio:[{seconds:3,name:'music.wav'}]}};
 const j1=(await(await req(env,'/api/drafts',{method:'POST',data})).json()).job,j2=(await(await req(env,'/api/drafts',{method:'POST',data})).json()).job;
 assert.equal((await req(env,'/api/jobs/'+j1.id,{method:'DELETE'})).status,200);assert.equal((await req(env,'/api/assets/'+a)).status,200);
 assert.equal((await req(env,'/api/jobs/'+j2.id,{method:'DELETE'})).status,200);assert.equal((await req(env,'/api/assets/'+a)).status,404);
});
// Construct a real indexed MP4 header with video track timing. This does
// not decode or generate media; it proves the Worker uses stored file bytes.
function indexedMp4(seconds=5){
 const ascii=t=>new Uint8Array([...t].map(c=>c.charCodeAt(0)));
 const u32=n=>new Uint8Array([(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255]);
 const join=(...v)=>{const a=new Uint8Array(v.reduce((n,b)=>n+b.length,0));let p=0;for(const b of v){a.set(b,p);p+=b.length;}return a;};
 const box=(name,...contents)=>{const body=join(...contents);return join(u32(body.length+8),ascii(name),body);};
 const frames=seconds*30,mdhd=box('mdhd',new Uint8Array(12),u32(30000),u32(frames*1000),new Uint8Array(4));
 const hdlr=box('hdlr',new Uint8Array(8),ascii('vide'),new Uint8Array(8));
 const stts=box('stts',u32(0),u32(1),u32(frames),u32(1000));
 const stbl=box('stbl',stts),minf=box('minf',stbl),mdia=box('mdia',mdhd,hdlr,minf);
 const tkhd=box('tkhd',new Uint8Array(76),u32(640*65536),u32(360*65536));
 return join(box('ftyp',ascii('isom'),u32(0),ascii('isom')),box('moov',box('trak',tkhd,mdia)));
}
test('Extend owner estimate uses private MP4 duration, not editable browser seconds or supplier hold',async()=>{
 const {env}=fixture();await setup(env);
 const videoUpload=await req(env,'/api/reference-uploads',{method:'POST',
   raw:indexedMp4(5),headers:{'Content-Type':'video/mp4','X-Filename':'source-5s.mp4'}});
 assert.equal(videoUpload.status,201,await videoUpload.clone().text());
 const video=(await videoUpload.json()).id;
 const base={sourceId:video,referenceVideoIds:[video],settings:{
   ...sd('extend'),prompt:'Continue the same camera movement.',
   duration:5,resolution:'480p',referenceVideos:[{seconds:5,name:'source-5s.mp4'}]}};
 const before=createCount;
 const response=await req(env,'/api/quotes',{method:'POST',data:base});
 assert.equal(response.status,200,await response.clone().text());
 const q=await response.json();
 assert.equal(q.maxUsd,2.583,'Provider still reserves full amount');
 assert.equal(q.creditCost,414,'Customer retail unchanged by this owner estimate');
 assert.equal(q.settings.extendVerifiedSourceSeconds,5);
 assert.equal(q.settings.extendBillableSourceSeconds,5);
 assert.equal(q.settings.extendEstimateVersion,'source-context-20261122-v1');
 assert.equal(createCount,before,'Price review never generates paid work');
 assert.deepEqual(quotedRequest.input.reference_image_urls,undefined);
 const mismatch=await req(env,'/api/quotes',{method:'POST',data:{
   ...base,settings:{...base.settings,referenceVideos:[{seconds:12,name:'fake-duration.mp4'}]}}});
 assert.equal(mismatch.status,409,'Falsified UI duration cannot change expected cost');
});
test('Seedance Extend uses the SpicyAPI bound quote and preserves one source video through completion',async()=>{
 const {env}=fixture(),image=await setup(env),video=await reference(env);
 const settings={...sd('extend'),referenceVideos:[{name:'camera.mp4',seconds:10}]};
 const data={sourceId:video,referenceVideoIds:[video],settings};
 const before=calls.filter(c=>c.url.endsWith('/jobs/quote')).length;
 createCount=0;providerState='queued';createMode='ok';maxPrice='2.700000';
 const r=await req(env,'/api/quotes',{method:'POST',data});assert.equal(r.status,200,await r.clone().text());
 const q=await r.json();
 assert.equal(q.provider,'SpicyAPI');assert.equal(q.settings.provider,'spicy');assert.equal(q.settings.mode,'extend');
 assert.equal(q.settings.extendFixedChargeVersion,undefined);
 assert.equal(q.maxUsd,5.8065);
 assert.equal(q.creditCost,930,'Supplier maximum remains the displayed customer price until source billing is verified');
 assert.equal(calls.filter(c=>c.url.endsWith('/jobs/quote')).length,before+1);assert.equal(createCount,0);
 assert.equal(quotedRequest.model,'bytedance/seedance-2.5/video-extend');
 assert.equal(quotedRequest.input.duration_seconds,5);assert.equal(quotedRequest.input.resolution,'720p');
 assert.equal(quotedRequest.input.generate_audio,true);assert.equal(quotedRequest.input.prompt,settings.prompt);
 assert.equal(quotedRequest.input.aspect_ratio,undefined);assert.equal(quotedRequest.input.image_urls,undefined);
 assert.match(quotedRequest.input.video_url,/\/input\//);
 const signed=new URL(quotedRequest.input.video_url);
 assert.equal((await req(env,signed.pathname+signed.search,{authToken:null,headers:{Origin:''}})).status,200);
 assert.equal((await req(env,'/api/assets/'+video,{authToken:guest})).status,403);
 for(const invalid of [
   {...data,referenceVideoIds:[]},
   {...data,sourceId:image},
   {...data,referenceAudioIds:[video]},
 ]){
  const result=await req(env,'/api/quotes',{method:'POST',data:invalid});
  assert.equal(result.status,400,await result.clone().text());
 }
 assert.equal(calls.filter(c=>c.url.endsWith('/jobs/quote')).length,before+1,'Invalid Extend input must fail before contacting the provider');
 env.LAB_DB.db.prepare('UPDATE settings SET daily_limit_microusd=1000000').run();
 assert.equal((await req(env,'/api/jobs',{method:'POST',data:{quoteId:q.id,confirm:true}})).status,409);
 assert.equal(createCount,0);
 env.LAB_DB.db.prepare('UPDATE settings SET daily_limit_microusd=10000000').run();
 const submitted=await req(env,'/api/jobs',{method:'POST',data:{quoteId:q.id,confirm:true}});
 assert.equal(submitted.status,202,await submitted.clone().text());
 const j=(await submitted.json()).job;
 assert.equal(j.status,'queued');assert.equal(j.settings.provider,'spicy');assert.equal(createCount,1);
 const again=await req(env,'/api/jobs',{method:'POST',data:{quoteId:q.id,confirm:true}});
 assert.equal(again.status,200);assert.equal(createCount,1,'Duplicate confirmation never submits twice');
 providerState='succeeded';env.LAB_DB.db.prepare('UPDATE jobs SET last_poll=0 WHERE id=?').run(j.id);
 const completed=(await(await req(env,'/api/jobs/'+j.id)).json()).job;
 assert.equal(completed.status,'completed');assert.ok(completed.outputId);
 assert.deepEqual(completed.settings.referenceVideoIds,[video]);
 const history=(await(await req(env,'/api/jobs')).json()).jobs.find(x=>x.id===j.id);
 assert.ok(history);assert.equal(history.outputId,completed.outputId);
});


test('Paid Seedance video completes even when settled provider cost is null, then accepts overprecise USD',async()=>{
  const {env}=fixture(),image=await setup(env);
  createCount=0;createMode='ok';providerState='queued';maxPrice='2.700000';
  const make=async()=>{
    const response=await req(env,'/api/quotes',{method:'POST',data:{sourceId:image,settings:sd('start')}});
    assert.equal(response.status,200,await response.clone().text());
    const q=await response.json();
    const accepted=await req(env,'/api/jobs',{method:'POST',data:{quoteId:q.id,confirm:true}});
    assert.equal(accepted.status,202,await accepted.clone().text());
    return (await accepted.json()).job.id;
  };
  try{
    const first=await make();
    providerState='succeeded';providerSettlementCost=null;
    env.LAB_DB.db.prepare('UPDATE jobs SET last_poll=0 WHERE id=?').run(first);
    const completed=(await(await req(env,'/api/jobs/'+first)).json()).job;
    assert.equal(completed.status,'completed','Missing cost cannot block successful provider output');
    assert.equal(completed.settledUsd,null,'Never fabricate a USD settlement');
    assert.ok(completed.outputId,'Archive the existing video without a second paid request');
    assert.equal(createCount,1);
    providerState='queued';
    const second=await make();
    providerState='succeeded';providerSettlementCost='2.7000000000000002';
    env.LAB_DB.db.prepare('UPDATE jobs SET last_poll=0 WHERE id=?').run(second);
    const settled=(await(await req(env,'/api/jobs/'+second)).json()).job;
    assert.equal(settled.status,'completed');
    assert.equal(settled.settledUsd,2.7);
    assert.equal(createCount,2,'One submission per explicit quote only');
  }finally{
    providerSettlementCost='2.7';providerState='queued';createMode='ok';
  }
});
test('Extend rejects identity photos without contacting Higgsfield or modifying customer credits',async()=>{
 const {env}=fixture(),db=env.LAB_DB.db,customer='user_ExtendReferenceQA';
 for(const migration of ['0006-customers-billing','0007-lab-referrals','0008-soul-id-launch-credits','0011-customer-lifecycle','0015-lab-promotional-credits','0023-welcome-guard','0025-promo-generation-holds','0029-pause-welcome-promotion','0033-owner-voucher-generation'])
  db.exec(readFileSync(new URL('../lab-worker/migrations/'+migration+'.sql',import.meta.url),'utf8'));
 Object.assign(env,{LAB_CUSTOMER_SIGNUPS_ENABLED:'true',LAB_WELCOME_CREDITS_ENABLED:'false',LAB_CHECKOUT_ENABLED:'true',LAB_PUBLIC_GENERATION_ENABLED:'true',
   LAB_CUSTOMER_SPICY_API_KEY:KEY,LAB_STRIPE_SECRET_KEY:'sk_test_synthetic',LAB_STRIPE_WEBHOOK_SECRET:'whsec_synthetic',
   HF_CREDENTIALS:'synthetic:extend',LAB_CUSTOMER_HIGGSFIELD_ENABLED:'true'});
 const authToken=await token(customer);
 const session=await req(env,'/api/session',{authToken});assert.equal(session.status,200);
 assert.equal((await session.json()).config.seedanceExtendReferencesEnabled,false,'No mixed Extend capability is advertised');
 db.prepare('INSERT INTO lab_credit_entries(id,customer_id,delta_credits,kind,reference,created_at) VALUES(?,?,?,?,?,?)')
  .run('funding:'+customer,customer,10000,'purchase','test-funding:'+customer,Date.now());
 const upload=await req(env,'/api/uploads',{method:'POST',authToken,raw:new Uint8Array([137,80,78,71,13,10,26,10,0]),
   headers:{'Content-Type':'image/png','X-Filename':'identity.png'}});
 assert.equal(upload.status,201);const image=(await upload.json()).id;
 const video=await reference(env,'video',authToken);
 const settings={...sd('extend'),prompt:'The sculpture turns slowly.',duration:7,resolution:'480p',audio:false,
  referenceVideos:[{name:'camera.mp4',seconds:3,note:'Keep camera movement.'}]};
 const data={sourceId:video,referenceVideoIds:[video],referenceSourceIds:[image],settings};
 const snapshot=()=>({
  balance:db.prepare('SELECT balance_credits AS n FROM lab_customers WHERE id=?').get(customer).n,
  ledger:db.prepare('SELECT COUNT(*) AS n FROM lab_credit_entries WHERE customer_id=?').get(customer).n,
  quotes:db.prepare('SELECT COUNT(*) AS n FROM quotes WHERE owner_id=?').get(customer).n,
  jobs:db.prepare('SELECT COUNT(*) AS n FROM jobs WHERE owner_id=?').get(customer).n,
  spend:db.prepare('SELECT COUNT(*) AS n FROM spend WHERE owner_id=?').get(customer).n});
 const initial=snapshot(),beforeProvider=calls.filter(x=>x.url.includes('/jobs/quote')||x.url.includes('api.higgsfield.ai')).length;
 for(const invalid of [data,{...data,settings:{...settings,provider:'higgsfield'}},
   {...data,transferSourceIds:[image]}, {...data,referenceSourceIds:[],settings:{...settings,referenceRoles:[{role:'identity'}]}}]){
  const result=await req(env,'/api/quotes',{method:'POST',authToken,data:invalid});
  assert.equal(result.status,400,await result.clone().text());
 }
 assert.equal(calls.filter(x=>x.url.includes('/jobs/quote')||x.url.includes('api.higgsfield.ai')).length,beforeProvider,
  'No supplier contacted for incompatible Extend requests');
 assert.deepEqual(snapshot(),initial,'No customer balance, spending, quote or job changes');
 const permitted={...data,referenceSourceIds:[],settings:{...settings,provider:'spicy',referenceRoles:[]}};
 const quoted=await req(env,'/api/quotes',{method:'POST',authToken,data:permitted});
 assert.equal(quoted.status,200,await quoted.clone().text());const q=await quoted.json();
 assert.equal(q.provider,'SpicyAPI');assert.equal(q.settings.provider,'spicy');
 assert.equal(quotedRequest.model,'bytedance/seedance-2.5/video-extend');
 assert.equal(quotedRequest.input.image_urls,undefined);
 assert.equal(quotedRequest.input.reference_image_urls,undefined);
 assert.equal(q.settings.extendFixedChargeVersion,undefined);
 assert.equal(q.creditCost,437,'7s 480p Extend is conservatively priced at its 37-second supplier maximum');
 assert.deepEqual(snapshot(),{...initial,quotes:initial.quotes+1});
 createCount=0;createMode='ok';providerState='queued';
 const confirmed=await req(env,'/api/jobs',{method:'POST',authToken,data:{quoteId:q.id,confirm:true}});
 assert.equal(confirmed.status,202,await confirmed.clone().text());
 assert.equal((await confirmed.json()).job.settings.provider,'spicy');
 assert.equal(createCount,1);
 assert.equal(snapshot().ledger,initial.ledger+1);
 assert.equal(snapshot().spend,initial.spend+1);
 assert.equal(calls.filter(x=>x.url.includes('api.higgsfield.ai')).length,0);
});
test('Extend refuses incorrect live supplier maximum and cannot create a customer quote or job',async()=>{
 const {env}=fixture(),video=await reference(env);
 await setup(env);
 const data={sourceId:video,referenceVideoIds:[video],settings:{...sd('extend'),referenceVideos:[{seconds:3,name:'clip.mp4'}]}};
 const beforeJobs=createCount;
 try{
  extendQuoteOverride='2.700000';
  const response=await req(env,'/api/quotes',{method:'POST',data});
  assert.equal(response.status,409,await response.clone().text());
  assert.match((await response.json()).error,/supplier price changed/i);
  assert.equal(env.LAB_DB.db.prepare('SELECT COUNT(*) AS n FROM quotes').get().n,0);
  assert.equal(createCount,beforeJobs);
 }finally{extendQuoteOverride=null;}
});
test('Old Higgsfield mixed Extend quotes are rejected before submission even when still unexpired',async()=>{
 const {env}=fixture(),video=await reference(env);
 await setup(env);
 const data={sourceId:video,referenceVideoIds:[video],settings:{...sd('extend'),referenceVideos:[{seconds:3,name:'clip.mp4'}]}};
 const result=await req(env,'/api/quotes',{method:'POST',data});
 assert.equal(result.status,200,await result.clone().text());const q=await result.json();
 env.LAB_DB.db.prepare("UPDATE quotes SET vendor_quote_id='higgsfield-video-extend',params=json_set(params,'$.provider','higgsfield') WHERE id=?").run(q.id);
 const before=createCount;
 const rejected=await req(env,'/api/jobs',{method:'POST',data:{quoteId:q.id,confirm:true}});
 assert.equal(rejected.status,409,await rejected.clone().text());
 assert.equal(createCount,before,'No old mixed Extend quote can cause paid generation');
});

// MAGI-2 shares the real Worker routes and wallet, with a fully mocked provider.
const magi=(mode='start',extra={})=>({type:'video',engine:'magi2',mode,prompt:'A ceramic sculpture turns slowly.',duration:5,resolution:'1080p',aspectRatio:mode==='start'?'auto':'9:16',audio:false,referenceRoles:[],referenceVideos:[],referenceAudio:[],...extra});
test('MAGI-2 routes all modes and private references through exact bound SpicyAPI quotes',async()=>{
 const {env}=fixture(),image=await setup(env),video=await reference(env),audio=await reference(env,'audio');createCount=0;
 for(const mode of ['start','text','reference']){
  const settings=magi(mode,mode==='reference'?{referenceRoles:[{role:'object',note:'Keep shape'}],referenceVideos:[{seconds:3,note:'Slow camera'}],referenceAudio:[{seconds:3,note:'Quiet ambience'}]}:{});
  const data={settings,...(mode==='start'?{sourceId:image,lastSourceId:image}:mode==='reference'?{sourceId:image,referenceSourceIds:[image],referenceVideoIds:[video],referenceAudioIds:[audio]}:{})};
  const draft=await req(env,'/api/drafts',{method:'POST',data});assert.equal(draft.status,201,await draft.clone().text());assert.equal((await draft.json()).job.settings.engine,'magi2');
  const response=await req(env,'/api/quotes',{method:'POST',data});assert.equal(response.status,200,await response.clone().text());
  const q=await response.json();assert.equal(q.settings.engine,'magi2');assert.equal(q.settings.provider,'spicy');
  assert.equal(quotedRequest.model,'sand-ai/magi-2/'+({start:'image-to-video',text:'text-to-video',reference:'reference-to-video'})[mode]);
  assert.equal(quotedRequest.input.duration_seconds,5);assert.equal(quotedRequest.input.generate_audio,false);assert.equal(quotedRequest.input.resolution,undefined);
  if(mode==='reference'){assert.match(quotedRequest.input.prompt,/@image_1/);assert.match(quotedRequest.input.prompt,/@video_1/);assert.match(quotedRequest.input.prompt,/@audio_1/);}
 }
 const audioOnly=await req(env,'/api/quotes',{method:'POST',data:{referenceAudioIds:[audio],settings:magi('reference',{referenceAudio:[{seconds:3}]})}});assert.equal(audioOnly.status,200,await audioOnly.clone().text());
 assert.equal(createCount,0,'Quotes never generate');
 const empty=await req(env,'/api/quotes',{method:'POST',data:{sourceId:image,settings:magi('start',{prompt:''})}});assert.equal(empty.status,200,await empty.clone().text());
 const before=calls.filter(c=>c.url.endsWith('/jobs/quote')).length;
 for(const data of [{settings:magi('text',{resolution:'720p'})},{settings:magi('text',{model:'unapproved/model'})},{settings:magi('reference',{referenceVideos:[{seconds:3}]})},{settings:magi('text'),sourceId:image}])assert.equal((await req(env,'/api/quotes',{method:'POST',data})).status,400);
 assert.equal(calls.filter(c=>c.url.endsWith('/jobs/quote')).length,before);
});
test('MAGI-2 customer quote debits once, blocks unpaid/expired submissions and refunds failed output once',async()=>{
 const {env}=fixture(),db=env.LAB_DB.db,customer='user_MagiWalletQA';
 for(const migration of ['0006-customers-billing','0007-lab-referrals','0008-soul-id-launch-credits','0011-customer-lifecycle','0015-lab-promotional-credits','0023-welcome-guard','0025-promo-generation-holds','0029-pause-welcome-promotion','0033-owner-voucher-generation'])db.exec(readFileSync(new URL('../lab-worker/migrations/'+migration+'.sql',import.meta.url),'utf8'));
 Object.assign(env,{LAB_CUSTOMER_SIGNUPS_ENABLED:'true',LAB_WELCOME_CREDITS_ENABLED:'false',LAB_CHECKOUT_ENABLED:'true',LAB_PUBLIC_GENERATION_ENABLED:'true',LAB_CUSTOMER_SPICY_API_KEY:KEY,LAB_STRIPE_SECRET_KEY:'sk_test_synthetic',LAB_STRIPE_WEBHOOK_SECRET:'whsec_synthetic'});
 const authToken=await token(customer),session=await req(env,'/api/session',{authToken});assert.equal(session.status,200);assert.ok((await session.json()).config.videoPreparationEngines.includes('magi2'));
 const balance=()=>db.prepare('SELECT balance_credits AS n FROM lab_customers WHERE id=?').get(customer).n;
 const savedPrice=maxPrice;
 try{
  maxPrice='0.480000';createCount=0;createMode='ok';providerState='queued';
  const unfunded=await req(env,'/api/quotes',{method:'POST',authToken,data:{settings:magi('text')}});assert.equal(unfunded.status,403,await unfunded.clone().text());assert.equal(createCount,0);
  db.prepare('INSERT INTO lab_credit_entries(id,customer_id,delta_credits,kind,reference,created_at) VALUES(?,?,?,?,?,?)').run('funding:'+customer,customer,1000,'purchase','test-funding:'+customer,Date.now());
  const quoteRes=await req(env,'/api/quotes',{method:'POST',authToken,data:{settings:magi('text')}});assert.equal(quoteRes.status,200,await quoteRes.clone().text());const q=await quoteRes.json();assert.equal(q.creditCost,221);assert.equal(balance(),1000);
  db.prepare('UPDATE quotes SET expires_at=? WHERE id=?').run(Date.now()-1,q.id);
  assert.equal((await req(env,'/api/jobs',{method:'POST',authToken,data:{quoteId:q.id,confirm:true}})).status,409);assert.equal(balance(),1000);assert.equal(createCount,0);
  db.prepare('UPDATE quotes SET expires_at=? WHERE id=?').run(Date.now()+180000,q.id);
  const submissions=await Promise.all([1,2].map(()=>req(env,'/api/jobs',{method:'POST',authToken,data:{quoteId:q.id,confirm:true}})));
  assert.equal(createCount,1);assert.equal(balance(),779);
  const job=(await submissions[0].json()).job;assert.equal(job.settings.model,'sand-ai/magi-2/text-to-video');
  providerState='failed';db.prepare('UPDATE jobs SET updated_at=? WHERE id=?').run(Date.now()-60000,job.id);
  const failed=await req(env,'/api/jobs/'+job.id,{authToken});assert.equal((await failed.json()).job.status,'failed');assert.equal(balance(),1000);
  await req(env,'/api/jobs/'+job.id,{authToken});assert.equal(balance(),1000);assert.equal(createCount,1);
 }finally{maxPrice=savedPrice;providerState='queued';createMode='ok';}
});

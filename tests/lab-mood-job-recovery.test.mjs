import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {recoverMoodRead,moodJobStore} from '../lab/mood-job-recovery.js';
import {createSessionRequest} from '../lab/session-request.js';
import {MOODS,prepareMoodPrompt} from '../lab/moods.js';
import {createMoodReferenceLoader,moodReferencePlan} from '../lab/mood-references.js';
import {normalizeReferenceLabel} from '../lab/reference-guidance.js';
import {pricedBoundQuotes,imageAutoRatio} from '../lab/image-credit-preview.js';
import {isMoodNetworkError,readMoodResource} from '../lab/mood-network.js';
const source=readFileSync(new URL('../lab/app-mood-generation.js',import.meta.url),'utf8').replace(/^import .*;\n/gm,'').replace('export function createAppMoodGeneration','function createAppMoodGeneration');
const construct=new Function('recoverMoodRead','moodJobStore','isMoodNetworkError','readMoodResource','openLabSignIn','loadLabAccount','createSessionRequest','prepareMoodPrompt','createMoodReferenceLoader','moodReferencePlan','normalizeReferenceLabel','imageDimensions','seedreamWorkingCopy','providerWorkingCopy','PROVIDER_IMAGE_LIMIT','pricedBoundQuotes','imageAutoRatio',source+';return createAppMoodGeneration;');
const png=new Blob(['generated-output'],{type:'image/png'});
function fixture({mode='',storage=new Map()}={}){
 let submissions=0,uploads=0,reads=0;const quotes=new Map(),jobs=new Map();
 const account={isSignedIn:true,user:{id:'user-test'},session:{id:'session-test',getToken:async()=> 'test.'+btoa(JSON.stringify({exp:Date.now()/1000+3600}))+'.fixture'},addListener:()=>{}};
 const store={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
 globalThis.sessionStorage=store;
 const request=createSessionRequest({baseUrl:'https://lab.test',getSession:()=>account.session,fetchImpl:async(url,init)=>{
  const u=new URL(url);reads++;
  if(u.pathname==='/api/session')return Response.json({customer:true,balanceCredits:1000,generationReady:true,config:{enabled:true}});
  if(u.pathname==='/api/uploads'){uploads++;if(mode==='upload')throw new DOMException('Fetch is aborted','AbortError');return Response.json({id:'source-'+uploads});}
  if(u.pathname==='/api/quotes'){const data=JSON.parse(init.body),id='quote-'+quotes.size;const q={id,provider:'SpicyAPI',settings:data.settings,maxUsd:.05,creditCost:25,expiresAt:Date.now()+60000};quotes.set(id,q);return Response.json(q);}
  if(u.pathname==='/api/jobs'&&init.method==='POST'){
   submissions++;const {quoteId}=JSON.parse(init.body);const job={id:'job-'+submissions,status:'queued',settings:quotes.get(quoteId).settings};jobs.set(quoteId,job);
   if(mode==='lost')throw new TypeError('Failed to fetch');
   if(mode==='rejected')return Response.json({error:'Not enough credits'},{status:402});
   return Response.json({job});
  }
  if(u.pathname==='/api/jobs'&&u.searchParams.has('quoteId'))return Response.json({job:jobs.get(u.searchParams.get('quoteId'))||null});
  if(u.pathname.startsWith('/api/jobs/')&&u.pathname.endsWith('/performance'))return Response.json({ok:true});
  if(u.pathname.startsWith('/api/jobs/'))return Response.json({job:[...jobs.values()].find(j=>u.pathname.endsWith(j.id))});
  if(u.pathname.startsWith('/api/assets/'))return new Response(png);
  throw Error('Unexpected '+url);
 }});
 const create=construct(recoverMoodRead,moodJobStore,isMoodNetworkError,readMoodResource,()=>{},async()=>account,()=>request,prepareMoodPrompt,
  options=>createMoodReferenceLoader({...options,fetchFile:async()=>new Response(png)}),moodReferencePlan,normalizeReferenceLabel,async()=>({width:480,height:640}),f=>f,f=>f,10_000_000,pricedBoundQuotes,imageAutoRatio);
 const client=create();return {client,create,account,storage,quotes,jobs,get submissions(){return submissions;},get uploads(){return uploads;},get reads(){return reads;}};
}
const file=()=>new File(['source-photo'],'portrait.png',{type:'image/png'});

test('all registered Moods use unchanged recipes/references and exactly one shared submission',async()=>{
 for(const mood of MOODS){
  const f=fixture(),q=await f.client.prepare(file(),mood,'Same person.');
  const result=await q.submit();assert.equal(result.job.settings.moodId,mood.id);assert.equal(result.job.settings.engine,'seedream55');assert.equal(result.job.settings.resolution,'1k');assert.equal(f.submissions,1,mood.id);
  await assert.rejects(q.submit(),/already sent/);assert.equal(f.submissions,1);
 }
});
test('interrupted upload leaves no pending generation, quote or paid submission',async()=>{
 const f=fixture({mode:'upload'});await assert.rejects(f.client.prepare(file(),MOODS[0],''),/upload was interrupted/);
 assert.equal(f.submissions,0);assert.equal(f.quotes.size,0);assert.equal(await f.client.pendingMood(MOODS[0].id),null);
});
test('lost POST response recovers exact quote by GET and persists original job across reload',async()=>{
 const f=fixture({mode:'lost'}),mood=MOODS.find(m=>m.id==='dream-blur');
 const q=await f.client.prepare(file(),mood,'');const result=await q.submit();
 assert.equal(f.submissions,1);const saved=await f.client.pendingMood(mood.id);assert.equal(saved.jobId,result.job.id);
 const reloaded=f.create();const record=await reloaded.pendingMood(mood.id);assert.deepEqual(record,saved);
 assert.equal((await reloaded.recoverPending(record)).job.id,result.job.id);assert.equal(f.submissions,1);
 const another=await reloaded.prepare(file(),mood,'');assert.equal((await another.submit()).job.id,result.job.id);assert.equal(f.submissions,1);
 await reloaded.finishPending(mood.id,result.job.id);assert.equal(await reloaded.pendingMood(mood.id),null);
});
test('definite submission rejection removes only the pending marker',async()=>{
 const f=fixture({mode:'rejected'}),mood=MOODS[0],q=await f.client.prepare(file(),mood,'');
 await assert.rejects(q.submit(),/Not enough credits/);assert.equal(f.submissions,1);assert.equal(await f.client.pendingMood(mood.id),null);
});
test('read recovery bounds attempts, accepts slow completion and never retries permanent or session errors',async()=>{
 let calls=0;const delays=[];
 const result=await recoverMoodRead(()=>{calls++;if(calls<4)throw new DOMException('Fetch is aborted','AbortError');return {status:'completed',outputId:'generated'};},{wait:async n=>delays.push(n)});
 assert.equal(result.outputId,'generated');assert.equal(calls,4);assert.deepEqual(delays,[2000,4000,8000]);
 calls=0;await assert.rejects(recoverMoodRead(()=>{calls++;throw new TypeError('Failed to fetch');},{wait:async()=>{}}),/Image History/);assert.equal(calls,5);
 calls=0;await assert.rejects(recoverMoodRead(()=>{calls++;throw Object.assign(Error('Denied'),{status:403});}),/Denied/);assert.equal(calls,1);
 await assert.rejects(recoverMoodRead(()=>assert.fail('must not read'),{check(){throw Error('Session changed');}}),/Session changed/);
});
test('transient HTTP reads and completed asset downloads recover using reads only',async()=>{
 let calls=0;const value=await recoverMoodRead(()=>{if(++calls===1)throw Object.assign(Error('Unavailable'),{status:503});return png;},{wait:async()=>{}});
 assert.equal(value,png);assert.equal(calls,2);
});
test('pending identifiers are account/Mood scoped and retain memory fallback when storage is unavailable',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
 const a=moodJobStore(storage),record={quoteId:'q',jobId:'j'};a.set('u1','m1',record);
 assert.deepEqual(moodJobStore(storage).get('u1','m1'),record);assert.equal(a.get('u2','m1'),null);assert.equal(a.get('u1','m2'),null);
 a.clear('u1','m1','other');assert.deepEqual(a.get('u1','m1'),record);a.clear('u1','m1','q');assert.equal(a.get('u1','m1'),null);
 const fallback=moodJobStore({setItem(){throw Error('private mode');},getItem(){throw Error('private mode');}});fallback.set('u','m',record);assert.deepEqual(fallback.get('u','m'),record);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {magiParameters,prepareMagi,MAGI_MODELS} from '../lab-worker/magi.mjs';
import {mediaLabels} from '../lab-worker/seedance.mjs';
import {VIDEO_MODELS,engineFor,videoLabel} from '../lab/video-models.js';
import {creditsForJobMicros} from '../lab-worker/job-pricing.mjs';
const fail=(status,message)=>{throw Object.assign(Error(message),{status});};
const referenceLabels=(v=[],n)=>{if(!Array.isArray(v)||v.length>n)fail(400,'Too many reference roles');return v;};
const config=(mode='start',extra={})=>magiParameters({type:'video',engine:'magi2',mode,prompt:'A ceramic sculpture turns slowly.',duration:5,resolution:'1080p',aspectRatio:mode==='start'?'auto':'9:16',audio:false,...extra},{fail,referenceLabels,mediaLabels});
const assets={a:{id:'a',mime:'image/png',bytes:200},b:{id:'b',mime:'image/jpeg',bytes:201},v:{id:'v',mime:'video/mp4',bytes:1000},s:{id:'s',mime:'audio/wav',bytes:2000}};
const deps={fail,source:async(_e,_o,id)=>assets[id]||fail(404,'Not found'),sources:async(_e,_o,ids)=>ids.map(id=>assets[id]||fail(404,'Not found')),signedInput:async(_e,_u,id)=>'https://private.example/'+id,assembledPrompt:p=>p.prompt};
const prepare=(data,p=config())=>prepareMagi({},'owner',data,p,new URL('https://private.example'),deps);
test('MAGI-2 catalogue uses Sand.ai SpicyAPI endpoints and History labels',()=>{
 assert.equal(VIDEO_MODELS.magi2.label,'MAGI-2');
 for(const mode of ['start','text','reference']){
  assert.equal(config(mode).model,VIDEO_MODELS.magi2.endpoints[mode]);
  assert.equal(engineFor({model:MAGI_MODELS[mode]}),'magi2');
  assert.equal(videoLabel({model:MAGI_MODELS[mode]}),'MAGI-2');
 }
 assert.equal(creditsForJobMicros(480000,config()),221,'Existing default 460 credits/USD, rounded once');
});
test('MAGI-2 rejects unsupported modes, prices, providers and media counts before any API call',()=>{
 for(const extra of [{mode:'extend'},{mode:'transform'},{duration:3},{duration:31},{duration:4.5},{resolution:'720p'},{seed:-1},{seed:2147483648},{provider:'higgsfield'},{model:'magi/2/image-to-video'},{aspectRatio:'2:3'},{prompt:'x'.repeat(15001)},{referenceVideos:Array.from({length:6},()=>({seconds:2}))}])assert.throws(()=>config('start',extra));
 assert.throws(()=>config('text',{aspectRatio:'auto'}));
 assert.throws(()=>config('reference',{prompt:''}));
 assert.throws(()=>config('reference',{referenceAudio:[{seconds:16},{seconds:16}]}));
});
test('MAGI-2 exact first/last-frame payload omits unsupported fields and moderation flags',async()=>{
 const p=config('start',{seed:0}),{primary,input}=await prepare({sourceId:'a',lastSourceId:'b'},p);
 assert.equal(primary.id,'a');assert.equal(p.lastSourceId,'b');
 assert.deepEqual(input,{duration_seconds:5,generate_audio:false,aspect_ratio:'auto',seed:0,image_url:'https://private.example/a',last_image_url:'https://private.example/b',prompt:p.prompt});
 const empty=await prepare({sourceId:'a'},config('start',{prompt:''}));assert.equal(empty.input.prompt,undefined);
 const text=await prepare({},config('text',{audio:true}));assert.equal(text.input.generate_audio,true);assert.equal(text.input.image_url,undefined);
});
test('MAGI-2 reference images, video and audio are bound separately without extra source billing',async()=>{
 const p=config('reference',{referenceVideos:[{seconds:3}],referenceAudio:[{seconds:4}]}),data={sourceId:'a',referenceSourceIds:['a','b'],referenceVideoIds:['v'],referenceAudioIds:['s']};
 const {input}=await prepare(data,p);
 assert.deepEqual(input.reference_image_urls,['https://private.example/a','https://private.example/b']);
 assert.deepEqual(input.reference_video_urls,['https://private.example/v']);assert.deepEqual(input.reference_audio_urls,['https://private.example/s']);
 assert.deepEqual(p.referenceVideoIds,['v']);assert.deepEqual(p.referenceAudioIds,['s']);
 assert.equal(input.duration_seconds,5);assert.equal(input.image_url,undefined);assert.equal(input.resolution,undefined);
 for(const bad of [{...data,lastSourceId:'b'},{...data,referenceSourceIds:['a','a']},{...data,referenceVideoIds:['a']},{...data,referenceAudioIds:[]},{...data,transferSourceIds:['a','b']}])await assert.rejects(()=>prepare(bad,config('reference',{referenceVideos:[{seconds:3}],referenceAudio:[{seconds:4}]})));
 await assert.rejects(()=>prepare({},config('reference')),/at least one/);
 await assert.rejects(()=>prepare({sourceId:'a'},config('text')),/does not accept/);
 await assert.rejects(()=>prepare({sourceId:'v'}),/images must/);
});

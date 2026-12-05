import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {VIDEO_UPSCALERS,videoUpscaleParameters,quotedVideoUpscale,buildVideoUpscaleInput,spicyVideoUpscaleBillable,SPICY_VIDEO_UPSCALE_MAX_BYTES} from '../lab-worker/video-upscale.mjs';
import {creditsForJobMicros,isFixedSpicyVideoUpscaleRetail,SPICY_VIDEO_UPSCALE_RETAIL_VERSION} from '../lab-worker/job-pricing.mjs';

const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const fail=(status,message)=>{throw Error(message);};
const video={type:'video',engine:'video-upscale',mode:'upscale',videoUpscaleEngine:'spicy',resolution:'1080p'};
const metadata={duration:10.2,fps:30,width:640,height:360,frames:306};

test('SpicyAPI is second after ByteDance in both existing model decks, with Topaz preserved',()=>{
  const html=read('lab/studio.html');
  const image=html.slice(html.indexOf('id="upscale-model-menu"'),html.indexOf('id="upscale-model-control"'));
  const vid=html.slice(html.indexOf('class="pv-video-upscale-models"'),html.indexOf('id="pv-video-upscale-resolution"'));
  const order=(section,keys)=>keys.map(k=>section.indexOf(k));
  for(const [section,keys] of [
    [image,['data-upscale-engine="seedvr2"','data-upscale-engine="spicy"','data-upscale-engine="topaz-precision"','data-upscale-engine="topaz-wonder"']],
    [vid,['data-video-upscale-model="bytedance"','data-video-upscale-model="spicy"','data-video-upscale-model="proteus"','data-video-upscale-model="starlight"']]
  ]){const positions=order(section,keys);assert.ok(positions.every(n=>n>=0));assert.deepEqual(positions,[...positions].sort((a,b)=>a-b));}
  assert.match(html,/id="pv-video-upscale-resolution"><option value="720p">/);
  assert.match(read('lab/lab.js'),/UPSCALE_PUBLIC_ENGINES=Object.freeze\(\['seedvr2','spicy','topaz-precision','topaz-wonder'\]\)/);
  // No new layout styles or moved model wrappers are necessary.
  assert.match(vid,/class="pv-video-upscale-models"/);
  assert.match(image,/class="pv-upscale-precision-card"/);
});

test('Spicy video model uses provider-specific exact inputs and validates genuine clip length',()=>{
  const p=videoUpscaleParameters(video,{fail});
  assert.equal(p.provider,'spicy');
  assert.equal(p.model,'spicyapi/video-upscaler-v1/upscale');
  const q=quotedVideoUpscale(p,metadata,{fail});
  assert.equal(q.duration,10.2);
  assert.deepEqual(buildVideoUpscaleInput(q,'https://example.com/input/source'),{video_url:'https://example.com/input/source',resolution:'1080p'});
  assert.equal(SPICY_VIDEO_UPSCALE_MAX_BYTES,90*1024*1024);
  for(const bad of [2.99,60.01])assert.throws(()=>quotedVideoUpscale(p,{...metadata,duration:bad},{fail}),/3 to 60 seconds/);
  assert.throws(()=>videoUpscaleParameters({...video,resolution:'6k'},{fail}),/unavailable/);
  assert.throws(()=>videoUpscaleParameters({...video,prompt:'anything'},{fail}),/without extra references or prompts/);
  assert.equal(VIDEO_UPSCALERS.proteus.endpoint,'topaz/upscale/video/precision');
  assert.equal(VIDEO_UPSCALERS.bytedance.endpoint,'fal-ai/bytedance-upscaler/upscale/video');
});

test('retail price is actual source seconds, independent of supplier 60s quote maximum',()=>{
  for(const [resolution,rate] of [['720p',6000],['1080p',6000],['2k',12000],['4k',24000]]){
    const p=quotedVideoUpscale(videoUpscaleParameters({...video,resolution},{fail}),metadata,{fail});
    const bill=spicyVideoUpscaleBillable(p);
    assert.deepEqual(bill,{seconds:11,rate,actualMicros:11*rate,maxMicros:60*rate});
    const settings={...p,spicyUpscaleBillableSeconds:bill.seconds,spicyUpscaleFixedPriceVersion:SPICY_VIDEO_UPSCALE_RETAIL_VERSION};
    assert.ok(isFixedSpicyVideoUpscaleRetail(settings));
    assert.equal(creditsForJobMicros(bill.maxMicros,settings),Math.max(7,Math.ceil(11*rate*460/1e6)));
    assert.equal(creditsForJobMicros(bill.actualMicros,settings),creditsForJobMicros(bill.maxMicros,settings));
    assert.ok(!isFixedSpicyVideoUpscaleRetail({...settings,spicyUpscaleBillableSeconds:60}));
  }
});

test('both providers keep two-step quote-confirm and strict saved-input checks',()=>{
  const client=read('lab/video-upscale.js'),worker=read('lab-worker/worker.mjs');
  assert.match(client,/q\.provider!==\(model==='spicy'\?'SpicyAPI':'fal.ai'\)/);
  assert.match(client,/spicySourceError\(\)/);
  assert.match(client,/confirm:true/);
  assert.match(client,/q\.requiresPriceReview!==true/);
  assert.match(worker,/spicyVideoUpscaleBillable\(quoted\)/);
  assert.match(worker,/providerQuote\.quoteId/);
  assert.match(worker,/savedPayload\.model!=='spicyapi\/video-upscaler-v1\/upscale'/);
  assert.match(worker,/primary\.mime!=='video\/mp4'/);
  assert.match(worker,/SPICY_VIDEO_UPSCALE_MAX_BYTES/);
  assert.match(worker,/signedInput\(env,url,primary\.id,86400\)/);
});

test('D1 migration preserves original wallet debit rules and adds only source-seconds Spicy path',()=>{
  const sql=read('lab-worker/migrations/0068-spicy-upscale-source-seconds.sql');
  const prior=read('lab-worker/migrations/0067-extend-conservative-maximum.sql');
  for(const key of ['referenceBillableVideoSeconds','transformBillableSeconds','lab_extend_unverified_discount_guard','lab_reference_fixed_price_validity','lab_assert_generation_quote_cost']){
    if(prior.includes(key))assert.ok(sql.includes(key),'preserve '+key);
  }
  assert.match(sql,/lab_spicy_video_upscale_price_validity/);
  assert.match(sql,/spicyUpscaleBillableSeconds/);
  assert.match(sql,/spicyapi\/video-upscaler-v1\/upscale/);
  assert.match(sql,/0068-spicy-upscale-source-seconds/);
});

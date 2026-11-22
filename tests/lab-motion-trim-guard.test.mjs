import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {seedanceReferenceOwnerEstimate} from '../lab/video-reference-owner-quote.js';
import {supportedMotionTrimMime,trimMotionReference} from '../lab/video-motion-trim.js';

const source=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const fixture=(input,output)=>({
  provider:'SpicyAPI',maxUsd:(30+output)*0.0738,priceIsEstimate:false,
  settings:{type:'video',engine:'seedance',mode:'reference',model:'bytedance/seedance-2.5/reference-to-video',
    referenceFixedChargeVersion:'reference-seconds-v1',referenceBillableVideoSeconds:input,
    referenceVideoIds:['video'],duration:output,resolution:'480p'}
});

test('30-second reference plus 4-second output is charged as 34 seconds, not 4',()=>{
  const result=seedanceReferenceOwnerEstimate(fixture(30,4));
  assert.equal(result.billableVideoSeconds+result.outputSeconds,34);
  assert.equal(result.estimatedUsd,2.5092);
  assert.equal(result.estimatedReleaseUsd,0);
});
test('replacing full reference with a five-second trimmed clip changes provider estimate',()=>{
  const quote=fixture(5,4),result=seedanceReferenceOwnerEstimate(quote);
  assert.equal(result.estimatedUsd,.6642);
  assert.equal(result.estimatedReleaseUsd,1.845);
});
test('browser trim fails closed when standards-compliant recording is unavailable',async()=>{
  assert.equal(supportedMotionTrimMime(),null);
  await assert.rejects(trimMotionReference(new Blob(['x']),0,5),/cannot export an upload-compatible motion clip/);
});
test('pre-submit duration is explicit in UI, price warning requires opt-in and cannot be bypassed',()=>{
  const html=source('lab/studio.html'),client=source('lab/lab.js'),media=source('lab/media-references.js');
  assert.match(html,/id="quote-reference-cost-warning"/);
  assert.match(html,/id="quote-reference-cost-ack"/);
  assert.match(client,/sourceBillable>0&&sourceBillable>q\.settings\.duration/);
  assert.match(client,/Billable duration: /);
  assert.match(client,/referenceCostWarning&&!\$\('quote-reference-cost-ack'\)\.checked/);
  assert.match(client,/if\(!\$\('quote-reference-cost-warning'\)\.hidden&&!\$\('quote-reference-cost-ack'\)\.checked\)return/);
  assert.match(media,/trimMotionReference\(item\.file,start,end\)/);
  assert.match(media,/const result=await inspect\(prepared,'video'\)/);
  assert.match(media,/groups\.video\[index\]=result/);
});
test('trim does not use an external media upload, fake metadata or unvalidated fragmented MP4',()=>{
  const helper=source('lab/video-motion-trim.js');
  assert.match(helper,/inspectUpscaleMp4\(new Uint8Array\(await blob\.arrayBuffer\(\)\)\)/);
  assert.doesNotMatch(helper,/fetch\(|XMLHttpRequest|spicyapi|api\/jobs/);
  assert.match(helper,/No clip was changed|Nothing was uploaded/);
});

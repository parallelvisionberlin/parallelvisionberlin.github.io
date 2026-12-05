import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {seedanceReferenceOwnerEstimate} from '../lab/video-reference-owner-quote.js';
const source=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const quote=(input,output)=>({
 provider:'SpicyAPI',maxUsd:(30+output)*.0738,priceIsEstimate:false,
 settings:{type:'video',engine:'seedance',mode:'reference',
 model:'bytedance/seedance-2.5/reference-to-video',
 referenceFixedChargeVersion:'reference-seconds-v1',
 referenceBillableVideoSeconds:input,referenceVideoIds:['clip'],duration:output,resolution:'480p'}
});
test('30s reference and 4s output have 34 billable seconds in provider estimate',()=>{
 const estimate=seedanceReferenceOwnerEstimate(quote(30,4));
 assert.equal(estimate.billableVideoSeconds+estimate.outputSeconds,34);
 assert.equal(estimate.estimatedUsd,2.5092);
});
test('a separately edited 5s source costs less than a 30s source',()=>{
 const estimate=seedanceReferenceOwnerEstimate(quote(5,4));
 assert.equal(estimate.estimatedUsd,.6642);
});
test('duration disclosure and required expensive-reference acknowledgement',()=>{
 const html=source('lab/studio.html'),ui=source('lab/lab.js'),refs=source('lab/media-references.js');
 assert.match(html,/id="quote-reference-cost-warning"/);
 assert.match(html,/id="quote-reference-cost-ack"/);
 assert.match(ui,/sourceBillable>0&&sourceBillable>q\.settings\.duration/);
 assert.match(ui,/Billable duration: /);
 assert.match(ui,/referenceCostWarning&&!\$\('quote-reference-cost-ack'\)\.checked/);
 assert.match(ui,/if\(!\$\('quote-reference-cost-warning'\)\.hidden&&!\$\('quote-reference-cost-ack'\)\.checked\)return/);
 assert.match(refs,/sourceSeconds\+outputSeconds/);
 assert.doesNotMatch(refs,/trimMotionReference|MediaRecorder|\.captureStream\(/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {
 seedanceExtendCostEstimate,seedanceExtendQuoteEstimate,
 SEEDANCE_EXTEND_ESTIMATE_VERSION
} from '../lab/seedance-extend-cost.js';
const settings=(source,output=5,resolution='480p')=>({
 type:'video',provider:'spicy',engine:'seedance',mode:'extend',
 model:'bytedance/seedance-2.5/video-extend',resolution,duration:output,
 extendEstimateVersion:SEEDANCE_EXTEND_ESTIMATE_VERSION,
 extendVerifiedSourceSeconds:source,
 extendBillableSourceSeconds:Math.min(30,Math.max(4,Math.ceil(source)))
});
const quote=(source,output=5,resolution='480p')=>{
 const per={'480p':.0738,'720p':.1659,'1080p':.4082}[resolution];
 return {provider:'SpicyAPI',maxUsd:(30+output)*per,settings:settings(source,output,resolution)};
};
test('actual original length sets estimated provider payment; maximum hold is separate',()=>{
 assert.deepEqual(seedanceExtendQuoteEstimate(quote(5)),{
  sourceSeconds:5,billableSourceSeconds:5,outputSeconds:5,
  expectedUsd:.738,maximumUsd:2.583,heldExcessUsd:1.845,
  billingBasis:SEEDANCE_EXTEND_ESTIMATE_VERSION
 });
 for(const [src,cost] of [[2,.6642],[5,.738],[10,1.107],[15,1.476],[30,2.583],[60,2.583]]){
  const x=seedanceExtendQuoteEstimate(quote(src));
  assert.ok(x,src+'s should estimate');
  assert.equal(Math.round(x.expectedUsd*1e6),Math.round(cost*1e6));
 }
});
test('model, resolution, quote expiry marker and source metadata must agree; unknown means no displayed estimate',()=>{
 for(const edited of [
  {provider:'Higgsfield'},
  {maxUsd:2.7},
  {settings:{...settings(5),extendEstimateVersion:'unverified'}},
  {settings:{...settings(5),extendVerifiedSourceSeconds:NaN}},
  {settings:{...settings(5),extendBillableSourceSeconds:30}},
  {settings:{...settings(5),model:'bytedance/seedance-2.5-spicy/video-extend'}},
 ])assert.equal(seedanceExtendQuoteEstimate({...quote(5),...edited}),null);
});
test('5s 720p and 1080p estimates use exact supplier rate and preserve max hold',()=>{
 for(const [resolution,rate] of [['720p',.1659],['1080p',.4082]]){
  const x=seedanceExtendQuoteEstimate(quote(5,5,resolution));
  assert.equal(Math.round(x.expectedUsd*1e6),Math.round(10*rate*1e6));
  assert.equal(Math.round(x.maximumUsd*1e6),Math.round(35*rate*1e6));
 }
});
test('input-only source affects expected cost; no customer credits or provider requests occur here',()=>{
 const p=quote(10,5);
 const input=structuredClone(p);
 const estimate=seedanceExtendQuoteEstimate(p);
 assert.ok(estimate);
 assert.deepEqual(p,input);
 assert.equal(estimate.maximumUsd,p.maxUsd);
});

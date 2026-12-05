import test from 'node:test';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {objectEraserInput,SPICY_OBJECT_ERASER_MODEL} from '../lab-worker/object-eraser.mjs';
import {precisionEditRoute} from '../lab-worker/precision-edit.mjs';

const owner='user_owner',ids=[
  'd37bb74d-ec39-4aba-9b92-a240da9cf256',
  'd37bb74d-ec39-4aba-9b92-a240da9cf257',
  'd37bb74d-ec39-4aba-9b92-a240da9cf258'
],url='https://parallel-vision-lab.parallelvision.workers.dev/api/precision/quote';
const signed=id=>'https://parallel-vision-lab.parallelvision.workers.dev/input/'+id+'?expires=1900000000&signature=synthetic';
const selection={originalSourceId:ids[0],sourceId:ids[1],maskSourceId:ids[2],strength:.75,allowJpegFallback:false};

function fixture(operation,prompt,customer=false){
  const requests=[],writes=[],signedAssets=[],sources=[];
  const meta=[
    {id:ids[0],mime:'image/jpeg',bytes:4000000},
    {id:ids[1],mime:'image/png',bytes:2000000},
    {id:ids[2],mime:'image/png',bytes:1000000}
  ];
  const fail=(status,message)=>{throw Object.assign(new Error(message),{status});};
  const d={
    customer,fail,
    body:async()=>({...selection,operation,prompt}),
    source:async(_env,own,id)=>{assert.equal(own,owner);sources.push(id);const row=meta.find(x=>x.id===id);if(!row)fail(404,'No source');return row;},
    falImageBytes:async()=>new Uint8Array([1,2,3,4]),
    storedImageDimensions:()=>({width:1024,height:768}),
    signedInput:async(_env,_url,id)=>{signedAssets.push(id);return signed(id);},
    requireConfigured:async()=>({key:'synthetic-spicy'}),
    vendorRequest:async(path,key,payload)=>{
      requests.push({path,key,payload});
      if(path!=='/jobs/quote')throw Error('An unexpected paid request was attempted.');
      return {currency:'USD',quoteId:'q_vendor',estimatedCost:'0.036',maxCharge:'0.036',
        expiresAt:new Date(Date.now()+250000).toISOString()};
    },
    micros:n=>Math.round(Number(n)*1_000_000),
    creditsForJobUsd:usd=>Math.max(7,Math.ceil(usd*460)),
    run:async(_env,sql,...args)=>{writes.push({sql,args});return {meta:{changes:1}};},
    json:value=>value
  };
  const req=new Request(url,{method:'POST',headers:{'Content-Type':'application/json'}});
  return {req,d,env:{LAB_SECRET:'test-only-private-secret',FAL_KEY:'legacy-key'},requests,writes,signedAssets,sources};
}
test('Object Eraser uses exact mask, never embeds arbitrary image data or invents prompt',()=>{
  assert.equal(SPICY_OBJECT_ERASER_MODEL,'spicyapi/object-eraser-v1/edit');
  assert.deepEqual(objectEraserInput({imageUrl:signed(ids[1]),maskUrl:signed(ids[2])}),{
    image_url:signed(ids[1]),mask_url:signed(ids[2]),output_format:'png'
  });
  assert.throws(()=>objectEraserInput({imageUrl:'http://evil.test',maskUrl:signed(ids[2])}),/HTTPS/);
  assert.throws(()=>objectEraserInput({imageUrl:signed(ids[1]),maskUrl:signed(ids[2]),prompt:'X'.repeat(1001)}),/1,000/);
});
for(const operation of ['remove','anatomy']){
  test('Owner-only '+operation+' obtains an exact, unbilled provider quote for stored source and mask',async()=>{
    const x=fixture(operation,operation==='remove'?'':'Repair only the selected anatomy.');
    const answer=await precisionEditRoute(x.req,x.env,owner,new URL(url),x.d);
    assert.match(answer.quoteId,/^[a-f0-9-]{36}$/i);
    assert.ok(answer.ticket.length>25);
    assert.ok(answer.creditCost>=7);
    assert.equal(answer.operation,operation);
    assert.equal(x.requests.length,1);
    assert.equal(x.requests[0].path,'/jobs/quote');
    assert.equal(x.requests[0].key,'synthetic-spicy');
    const input=x.requests[0].payload.input;
    assert.equal(input.mask_url,signed(ids[2]));
    assert.equal(input.image_url??input.image_urls?.[0],signed(ids[1]));
    assert.equal(x.requests[0].payload.model,operation==='remove'?'spicyapi/object-eraser-v1/edit':'alibaba/qwen-image-2.1/edit');
    assert.deepEqual(x.signedAssets,[ids[1],ids[2]]);
    assert.deepEqual(x.sources,ids);
    assert.equal(x.writes.length,1);
    const {sql,args}=x.writes[0];
    assert.match(sql,/INSERT INTO quotes/);
    const p=JSON.parse(args[3]),payload=JSON.parse(args[8]);
    assert.equal(p.precisionEdit,true);
    assert.equal(p.precisionOriginalId,ids[0]);
    assert.equal(p.maskSourceId,ids[2]);
    assert.equal(p.precisionOperation,operation);
    assert.equal(payload.model,p.model);
    assert.ok(!Object.hasOwn(payload,'quoteId'),'No submit should occur from pricing');
    assert.equal(p.customerChargeCredits,answer.creditCost);
  });
}
test('Large anatomy originals use provider-quoted 2K detail; small originals retain cheaper 1K',async()=>{
  const big=fixture('anatomy','Repair only this selected anatomical defect.');
  big.d.storedImageDimensions=()=>({width:2048,height:1152});
  const response=await precisionEditRoute(big.req,big.env,owner,new URL(url),big.d);
  assert.equal(big.requests[0].payload.input.resolution,'2k');
  assert.equal(response.operation,'anatomy');
  assert.equal(big.requests.length,1,'The only vendor request is for an exact quote, not generation');
  const small=fixture('anatomy','Repair the selected anatomy.');
  await precisionEditRoute(small.req,small.env,owner,new URL(url),small.d);
  assert.equal(small.requests[0].payload.input.resolution,'1k');
});
test('Customer cannot quote masked beta jobs or trigger the external provider',async()=>{
  const x=fixture('remove','',true);
  await assert.rejects(precisionEditRoute(x.req,x.env,owner,new URL(url),x.d),e=>e.status===403);
  assert.equal(x.requests.length,0);assert.equal(x.writes.length,0);
});
test('Unknown modes cannot be used as a generic image-to-image proxy',async()=>{
  const x=fixture('anything','');
  await assert.rejects(precisionEditRoute(x.req,x.env,owner,new URL(url),x.d),e=>e.status===400);
  assert.equal(x.requests.length,0);assert.equal(x.writes.length,0);
});

test('Frontend refuses a FLUX quote for Remove/Anatomy during staggered deployment',()=>{
  const source=readFileSync(new URL('../lab/precision-edit.js',import.meta.url),'utf8');
  assert.match(source,/quoted\.operation!==editOperation\|\|quoted\.model!==expectedModel/);
  assert.match(source,/No generation was submitted or charged/);
  assert.match(source,/spicy\?\{quoteId:snapshot\.quoteId,confirm:true\}:snapshot/);
});

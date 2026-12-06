import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {isPrivateConditioningAsset,customerAssetReadable,projectCustomerGeneration,protectCustomerGenerationResponse} from '../lab-worker/private-conditioning-policy.mjs';
const original=readFileSync(new URL('../lab/visuals/editorial-directions/platform/alpine-cantilever.webp',import.meta.url));
const a={id:'private',owner_id:'A',kind:'source',mime:'image/webp',bytes:original.length,object_key:'private'};
const b={...a,id:'upload',object_key:'upload'};
const c={...a,id:'other',owner_id:'B',object_key:'upload'};
const env={LAB_MEDIA:{get:async key=>({arrayBuffer:async()=>Uint8Array.from(key==='private'?original:Buffer.alloc(original.length,1)).buffer})}};
const rows=async(_env,sql,owner,...ids)=>{assert.match(sql,/owner_id=\?/);return [a,b,c].filter(x=>x.owner_id===owner&&ids.includes(x.id));};
test('exact legacy conditioning bytes are not customer-readable; unrelated same-size uploads are',async()=>{
  assert.equal(await isPrivateConditioningAsset(env,a),true);
  assert.equal(await isPrivateConditioningAsset(env,b),false);
  assert.equal(await customerAssetReadable(env,{kind:'customer',id:'A'},a),false);
  assert.equal(await customerAssetReadable(env,{kind:'customer',id:'A'},b),true);
  assert.equal(await customerAssetReadable(env,{kind:'customer',id:'A'},c),false);
  assert.equal(await customerAssetReadable(env,{kind:'guest',id:'A'},b),false);
  assert.equal(await customerAssetReadable(env,{kind:'owner',id:'A'},a),true);
});
test('unverified matching object fails closed',async()=>{
  await assert.rejects(customerAssetReadable({LAB_MEDIA:{get:async()=>null}},{kind:'customer',id:'A'},a),/provenance/);
});
test('history projection preserves stored jobs, output, aligned customer roles and original direction',async()=>{
  const job={id:'job',sourceId:'private',outputId:'output',settings:{prompt:'compiled',moodOriginalPrompt:'authored',referenceSourceIds:['private','upload','other'],referenceRoles:['style','identity','location'],moodReferenceManifest:['internal']}};
  const result=await projectCustomerGeneration(env,'A',{jobs:[job],active:job},rows);
  assert.deepEqual(result.jobs[0].settings.referenceSourceIds,['upload']);
  assert.deepEqual(result.jobs[0].settings.referenceRoles,['identity']);
  assert.equal(result.jobs[0].sourceId,null);
  assert.equal(result.jobs[0].outputId,'output');
  assert.equal(result.jobs[0].settings.prompt,'authored');
  assert.equal('moodReferenceManifest' in result.active.settings,false);
  assert.equal(job.settings.prompt,'compiled');
  assert.equal(job.settings.referenceSourceIds.length,3);
});
test('quote projection preserves prompt binding; owner response remains untouched',async()=>{
  const payload={settings:{prompt:'bound',referenceSourceIds:['private','upload'],referenceRoles:['style','identity']}};
  const make=()=>new Response(JSON.stringify(payload),{headers:{'content-type':'application/json'}});
  const owner=make();
  assert.equal(await protectCustomerGenerationResponse(env,{kind:'owner',id:'A'},owner,rows),owner);
  const res=await protectCustomerGenerationResponse(env,{kind:'customer',id:'A'},make(),rows);
  assert.equal(res.headers.get('cache-control'),'no-store');
  const view=await res.json();
  assert.equal(view.settings.prompt,'bound');
  assert.deepEqual(view.settings.referenceSourceIds,['upload']);
});

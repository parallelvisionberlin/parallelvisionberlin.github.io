import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {runInNewContext} from 'node:vm';

const source=readFileSync('.github/scripts/pvlab-reviewed-worker.mjs','utf8');
const code=source.slice(source.indexOf('async function cloudflare(phase){'),source.indexOf('\nconst phase=process.argv[2];'));
const old='fac813d2-4e3a-4aef-a93d-87f4d402134e',next='2cd1bb2d-d2d3-41c1-af1d-0a94e512e5ba';
function fixture({stale=2,split=false,changedBindings=false}={}){
  const bindings=['AI','IMAGES','LAB_DB','LAB_MEDIA','OWNER_DB'].map(name=>({name,type:'test'}));
  const digest=createHash('sha256').update(JSON.stringify(bindings.map(b=>Object.fromEntries(Object.entries(b).sort())).sort((a,b)=>a.name.localeCompare(b.name)))).digest('hex');
  let reads=0;const delays=[],receipts=[],calls=[];
  const vmAssert=Object.assign(Object.create(assert),{deepEqual:(a,b)=>assert.deepEqual(JSON.parse(JSON.stringify(a)),JSON.parse(JSON.stringify(b)))});
  const context={assert:vmAssert,createHash,join,JSON,console:{log(){}},
    env:{RELEASE_CF_TOKEN:'synthetic',RELEASE_SHA:'a'.repeat(40),RUNNER_TEMP:'/synthetic'},
    script:'https://api.cloudflare.com/synthetic',root:'https://api.cloudflare.com/synthetic',
    healthUrl:'https://worker.example/health',workerPath:'lab-worker/worker.mjs',timeout:()=>undefined,
    version:s=>s,git:()=> 'old-health',
    readFileSync:path=>path==='lab-worker/worker.mjs'?'new-health':JSON.stringify({digest,id:old}),
    delay:async ms=>delays.push(ms),writeReceipt:(...args)=>receipts.push(args),
    fetch:async(url,options={})=>{
      calls.push({url,method:options.method||'GET'});
      if(url.endsWith('/settings'))return Response.json({success:true,result:{bindings:changedBindings?[...bindings,{name:'UNEXPECTED',type:'plain_text'}]:bindings}});
      if(url.endsWith('/deployments'))return Response.json({success:true,result:{deployments:[{versions:[{version_id:reads++<stale?old:next,percentage:split?50:100}]}]}});
      assert.equal(url,'https://worker.example/health');return Response.json({ok:true,version:'new-health'});
    }
  };
  return {run:()=>runInNewContext(code+'\ncloudflare("after")',context),delays,receipts,calls,get reads(){return reads;}};
}
test('post-deploy verification waits for lagging metadata without uploading again',async()=>{
  const f=fixture();await f.run();
  assert.deepEqual(f.delays,[4000,4000]);assert.equal(f.reads,3);
  assert.deepEqual(f.receipts,[['a'.repeat(40),next]]);
  assert.ok(f.calls.every(c=>c.method==='GET'));
});
test('an immediately visible deployment does not add a wait',async()=>{
  const f=fixture({stale:0});await f.run();assert.equal(f.delays.length,0);assert.equal(f.receipts.length,1);
});
test('permanently stale metadata fails closed after the bounded wait',async()=>{
  const f=fixture({stale:100});await assert.rejects(f.run(),/Expected a new deployed version/);
  assert.equal(f.delays.length,8);assert.equal(f.receipts.length,0);
});
test('split traffic and changed bindings never produce a deployment receipt',async()=>{
  for(const options of [{stale:0,split:true},{stale:0,changedBindings:true}]){
    const f=fixture(options);await assert.rejects(f.run());assert.equal(f.receipts.length,0);
  }
});

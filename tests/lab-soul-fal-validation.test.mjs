import test from 'node:test';
import assert from 'node:assert/strict';
import {falErrorText,listCharacters} from '../lab-worker/soul.mjs';

const rejection={detail:[{
  loc:['body','images_data_url'],
  msg:'The content could not be processed because it contained material flagged by a content checker.',
  type:'content_policy_violation',
  categories:['sexual'],
  input:['data:application/octet-stream;base64,PRIVATE_FIXTURE']
}]};

test('structured FAL 422 never exposes raw input or [object Object]',()=>{
  const message=falErrorText(rejection,422);
  assert.match(message,/content policy/i);
  assert.match(message,/category: sexual/);
  assert.doesNotMatch(message,/\[object Object\]|PRIVATE_FIXTURE|data:application/);
  assert.equal(falErrorText({detail:[{msg:'Invalid ZIP',type:'value_error'}]},422),'Invalid ZIP');
  assert.equal(falErrorText(null,503),'HTTP 503');
});

async function simulate(t,result,status){
  const previousFetch=globalThis.fetch,requests=[];
  t.after(()=>{globalThis.fetch=previousFetch;});
  globalThis.fetch=async(url,options)=>{
    requests.push({url:String(url),method:options.method});
    if(String(url).includes('/status?logs=1')){
      return new Response(JSON.stringify({status:'COMPLETED'}),{status:200});
    }
    return new Response(JSON.stringify(result),{status});
  };
  const row={
    id:'synthetic-character',owner_id:'owner',dataset_id:'synthetic-dataset',
    state:'training',fal_request_id:'synthetic-request',
    trigger_word:'pvk_fixture_abcdef',last_poll:0,error:'',name:'Synthetic'
  },removed=[];
  const d={
    now:()=>100000,
    rows:async(_env,sql)=>sql.includes('soul_reinterpret_links')?[]:[row],
    first:async(_env,sql)=>sql.includes('soul_reinterpret_links')?null:
      sql.includes('soul_datasets')?{id:row.dataset_id,owner_id:'owner',object_key:'owner/soul/datasets/synthetic-dataset.zip'}:row,
    run:async(_env,sql,...values)=>{
      if(sql.includes('SET last_poll=')){row.last_poll=100000;return {meta:{changes:1}};}
      if(sql.includes("state='failed'")){row.state='failed';row.error=values[0];}
      else if(sql.includes('SET error=')){row.error=values[0];}
      return {meta:{changes:1}};
    }
  };
  const env={FAL_KEY:'test-only',LAB_MEDIA:{delete:async key=>removed.push(key)}};
  const characters=await listCharacters(env,'owner',d);
  return {row,characters,requests,removed};
}

test('definite 422 after completed FAL training marks failed, cleans ZIP and does not resubmit',async t=>{
  const result=await simulate(t,rejection,422);
  assert.equal(result.row.state,'failed');
  assert.equal(result.characters[0].state,'failed');
  assert.match(result.row.error,/content policy/);
  assert.doesNotMatch(result.row.error,/\[object Object\]/);
  assert.equal(result.requests.length,2,'one status GET, one result GET');
  assert.ok(result.requests.every(x=>x.method==='GET'),'must never trigger a second paid POST');
  assert.deepEqual(result.removed,['owner/soul/datasets/synthetic-dataset.zip']);
});

test('transient 503 on completed-result lookup preserves training for safe retry',async t=>{
  const result=await simulate(t,{message:'Provider temporarily unavailable'},503);
  assert.equal(result.row.state,'training');
  assert.equal(result.row.error,'FAL: Provider temporarily unavailable');
  assert.deepEqual(result.removed,[]);
  assert.ok(result.requests.every(x=>x.method==='GET'));
});

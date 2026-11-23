import test from 'node:test';
import assert from 'node:assert/strict';
import {recordedSoul2SubmittedPrompt,higgsfieldRoute,SOUL2_MODEL} from '../lab-worker/higgsfield.mjs';

const jobId='123e4567-e89b-12d3-a456-426614174000';
const owner='account-1';
const params={provider:'higgsfield',soulProModel:'soul2',model:SOUL2_MODEL,mode:'identity-edit',prompt:''};
const record={
  params:JSON.stringify(params),
  vendor_quote_id:'higgsfield-soul2-quote-v1',
  payload:JSON.stringify({model:SOUL2_MODEL,input:{prompt:'Reinterpret the supplied photograph with natural photographic detail.',image_url:'https://private.example/input?token=topsecret',enhance_prompt:true}})
};
const fail=(status,message)=>{const error=new Error(message);error.status=status;throw error;};
test('Only the actual previously submitted Soul image instruction is eligible',()=>{
  assert.equal(recordedSoul2SubmittedPrompt(record),'Reinterpret the supplied photograph with natural photographic detail.');
  for(const change of [
    {params:JSON.stringify({...params,moodId:'night-flash'})},
    {params:JSON.stringify({...params,model:'fal-ai/something'})},
    {params:JSON.stringify({...params,mode:'image'})},
    {vendor_quote_id:'another-provider'},
    {payload:'not-json'},
    {payload:JSON.stringify({input:{image_url:'https://private.example'}})}
  ])assert.equal(recordedSoul2SubmittedPrompt({...record,...change}),null);
});
test('Read-only history lookup scopes job to owner and returns text, never signed source URL',async()=>{
  const url=new URL('https://pvlab.studio/api/higgsfield/submitted-prompt?jobId='+jobId);
  let calls=0;
  const deps={fail,first:async (_env,sql,id,requestedOwner)=>{
    calls++;assert.match(sql,/j\.owner_id=\?/);assert.equal(id,jobId);assert.equal(requestedOwner,owner);return record;
  }};
  const response=await higgsfieldRoute(new Request(url),{},owner,url,deps);
  assert.deepEqual(response,{prompt:'Reinterpret the supplied photograph with natural photographic detail.',available:true,kind:'submitted-instruction'});
  assert.equal(calls,1);
  assert.doesNotMatch(JSON.stringify(response),/topsecret|image_url|private\.example/);
});
test('Unavailable historical quote does not fabricate an enhanced prompt',async()=>{
  const url=new URL('https://pvlab.studio/api/higgsfield/submitted-prompt?jobId='+jobId);
  const result=await higgsfieldRoute(new Request(url),{},owner,url,{fail,first:async()=>({...record,payload:null})});
  assert.deepEqual(result,{prompt:null,available:false,kind:'submitted-instruction'});
  await assert.rejects(higgsfieldRoute(new Request(url),{},owner,url,{fail,first:async()=>null}),{status:404});
  const bad=new URL('https://pvlab.studio/api/higgsfield/submitted-prompt?jobId=bogus');
  await assert.rejects(higgsfieldRoute(new Request(bad),{},owner,bad,{fail,first:async()=>{throw Error('must not query');}}),{status:400});
});

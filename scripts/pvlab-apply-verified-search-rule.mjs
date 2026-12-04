// Apply the reviewed, narrowly scoped Googlebot SBFM exception to the existing PV LAB zone rule.
// Fail closed on unknown Cloudflare state. Never create/reorder rules or touch Clerk/Worker auth.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

assert.equal(process.argv[2],'--apply','Explicit --apply is required.');
const desired=JSON.parse(readFileSync(new URL('../.github/cloudflare/pvlab-verified-search-public.json',import.meta.url),'utf8'));
const token=String(process.env.CLOUDFLARE_API_TOKEN||'').replace(/\s/g,'');
assert.ok(token.length>=15,'BLOCKED: Cloudflare zone API credential unavailable.');
const account='a40ce1725295563a7b7db9fc3160480a';
const ruleset='2bc239cd277d4b0ca734045503d3e89c';
const ruleId='c924364254b245d5a098fe3a9a1f28d7';
const expectedHost='http.host in {"pvlab.studio" "www.pvlab.studio"}';
assert.ok(desired.expression.includes(expectedHost),'Desired expression missing exact approved hosts.');
assert.equal(desired.action,'skip');
assert.deepEqual(desired.action_parameters,{phases:['http_request_sbfm']});
assert.equal(desired.enabled,true);
assert.deepEqual(desired.logging,{enabled:true});
assert.equal(desired.ref,'pvlab_verified_search_public_20261026');
const previous=desired.expression.replace(expectedHost,'http.host eq "pvlab.studio"');
assert.notEqual(previous,desired.expression);
const apiRoot='https://api.cloudflare.com/client/v4';
async function api(path,method='GET',body){
  const res=await fetch(apiRoot+path,{
    method,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
    ...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(25000)
  });
  const data=await res.json().catch(()=>({success:false}));
  if(!res.ok||data.success!==true)throw new Error('Cloudflare '+method+' failed: HTTP '+res.status+', code '+(data.errors?.[0]?.code??'unknown'));
  return data.result;
}
const found=(await api('/zones?name=pvlab.studio&per_page=10')).filter(z=>z.name==='pvlab.studio'&&z.account?.id===account);
assert.equal(found.length,1,'BLOCKED: exact PV LAB zone not uniquely identified.');
const path='/zones/'+found[0].id+'/rulesets/'+ruleset;
async function readRule(){
  const set=await api(path);
  assert.equal(set.id,ruleset,'BLOCKED: Cloudflare ruleset mismatch.');
  const matches=(set.rules||[]).filter(x=>x.id===ruleId);
  assert.equal(matches.length,1,'BLOCKED: existing crawler exception not found exactly once.');
  return matches[0];
}
const current=await readRule();
function stableProperties(rule){
  assert.equal(rule.id,ruleId);
  assert.equal(rule.action,desired.action,'BLOCKED: action was changed.');
  assert.deepEqual(rule.action_parameters,desired.action_parameters,'BLOCKED: skip scope changed.');
  assert.equal(rule.enabled,desired.enabled,'BLOCKED: active state changed.');
  assert.equal(rule.description,desired.description,'BLOCKED: rule description changed.');
  assert.equal(rule.ref,desired.ref,'BLOCKED: rule reference changed.');
  assert.deepEqual(rule.logging,desired.logging,'BLOCKED: rule logging changed.');
}
stableProperties(current);
if(current.expression===desired.expression){
  console.log('CLOUDFLARE_ALREADY_APPLIED: verified rule and scope match.');
  process.exit(0);
}
assert.equal(current.expression,previous,'BLOCKED: live expression differs from reviewed Oct 26 state. No write performed.');
const body={action:desired.action,action_parameters:desired.action_parameters,description:desired.description,
  enabled:desired.enabled,expression:desired.expression,logging:desired.logging,ref:desired.ref};
await api(path+'/rules/'+ruleId+'?dry_run=true','PATCH',body);
await api(path+'/rules/'+ruleId,'PATCH',body);
const after=await readRule();
stableProperties(after);
assert.equal(after.expression,desired.expression,'BLOCKED: Cloudflare readback differs from expected expression.');
console.log('CLOUDFLARE_RULE_APPLIED_AND_VERIFIED: exact crawler rule updated for apex and www.');

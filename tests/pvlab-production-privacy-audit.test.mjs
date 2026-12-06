import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {audit} from '../.github/scripts/pvlab-production-privacy-audit.mjs';
const roleNames=['administrator','customerA','customerB'];
const fixtures={controlledSyntheticAssets:true};
for(const [i,role] of roleNames.entries()){
  const video='00000000-0000-4000-8000-00000000000'+i;
  fixtures[role]={subject:'user_fixture'+i,canonicalId:'fixture'+i,video,signedVideoUrl:'https://parallel-vision-lab.parallelvision.workers.dev/video-file/'+video+'?expires=9999999999&signature=SENSITIVE_TEST_SIGNATURE',providerUrls:['https://fal.media/controlled-fixture-'+i]};
}
const json=result=>new Response(JSON.stringify({success:true,result}));
function mock({calls,managed=false,match=1,headStatus=200}){
  return async (url,opt)=>{
    calls.push({url,opt});
    if(url.includes('api.cloudflare.com')){
      assert.equal(opt.headers.Authorization,'Bearer mock-token');
      if(url.endsWith('/domains/managed'))return json({enabled:managed});
      if(url.endsWith('/domains/custom'))return json({domains:[]});
      if(url.endsWith('/settings'))return json({bindings:[{name:'LAB_MEDIA',bucket_name:'parallel-vision-lab-private'}]});
      if(url.endsWith('/query')){
        assert.equal(opt.method,'POST');
        const q=JSON.parse(opt.body);
        assert.match(q.sql,/^SELECT COUNT\(\*\)/);
        assert.equal(q.params.length,4);
        assert.ok(!q.sql.includes('fixture'));
        return json([{results:[{matches:match}]}]);
      }
    }
    assert.equal(opt.method,'HEAD');
    assert.equal(opt.redirect,'manual');
    assert.equal(opt.headers,undefined);
    assert.ok(!url.includes('/api/'));
    return new Response(null,{status:headStatus,headers:{'content-type':'video/mp4','cache-control':'private, no-store','cf-cache-status':'DYNAMIC'}});
  };
}
const status=(results,label)=>results.find(r=>r.label===label)?.status;
test('missing secrets never make a network request or report a security pass',async()=>{
  const results=await audit({fetcher:()=>{assert.fail('network');}});
  assert.ok(results.every(r=>r.status==='UNVERIFIED'));
});
test('dedicated credential only; existing broad credential ignored',async()=>{
  let called=false;
  await audit({env:{CLOUDFLARE_API_TOKEN:'broad'},fetcher:()=>{called=true;}});
  assert.equal(called,false);
});
test('canonical identities checked before anonymous HEAD, exposed signed video fails, no secret logs',async()=>{
  const calls=[],logs=[];
  const results=await audit({env:{PVLAB_PRIVACY_AUDIT_CF_TOKEN:'mock-token',PVLAB_PRIVACY_FIXTURES:JSON.stringify(fixtures)},fetcher:mock({calls}),emit:s=>logs.push(s)});
  assert.equal(status(results,'Distinct controlled canonical identities and video ownership'),'PASS');
  assert.equal(status(results,'administrator signed video anonymous replay'),'FAIL');
  assert.equal(status(results,'administrator signed video cache headers'),'PASS');
  assert.equal(status(results,'administrator provider output anonymous HEAD exposure'),'FAIL');
  assert.equal(status(results,'Live customer/customer authorization'),'UNVERIFIED');
  assert.equal(calls.filter(c=>c.opt.method==='POST').length,3);
  assert.equal(calls.filter(c=>c.opt.method==='HEAD').length,6);
  assert.doesNotMatch(logs.join('\n'),/mock-token|fixture[0-9]|SENSITIVE_TEST_SIGNATURE|https:|00000000/);
});
test('duplicate identities or unmatched ownership never probe assets',async()=>{
  for(const duplicate of [true,false]){
    const f=structuredClone(fixtures),calls=[];
    if(duplicate)f.customerB.canonicalId=f.customerA.canonicalId;
    const results=await audit({env:{PVLAB_PRIVACY_AUDIT_CF_TOKEN:'mock-token',PVLAB_PRIVACY_FIXTURES:JSON.stringify(f)},fetcher:mock({calls,match:0})});
    assert.equal(status(results,'Distinct controlled canonical identities and video ownership'),duplicate?'FAIL':'UNVERIFIED');
    assert.equal(calls.filter(c=>c.opt.method==='HEAD').length,0);
  }
});
test('denied HEAD remains inconclusive and public R2 is a failure',async()=>{
  const results=await audit({env:{PVLAB_PRIVACY_AUDIT_CF_TOKEN:'mock-token',PVLAB_PRIVACY_FIXTURES:JSON.stringify(fixtures)},fetcher:mock({calls:[],managed:true,headStatus:403})});
  assert.equal(status(results,'R2 managed public access'),'FAIL');
  assert.equal(status(results,'administrator signed video anonymous replay'),'UNVERIFIED');
});
test('network exceptions never leak details',async()=>{
  const logs=[];
  await audit({env:{PVLAB_PRIVACY_AUDIT_CF_TOKEN:'mock-token'},fetcher:()=>{throw Error('SECRET ERROR DETAIL');},emit:s=>logs.push(s)});
  assert.doesNotMatch(logs.join('\n'),/SECRET ERROR DETAIL/);
});
test('workflow isolates secrets from pull requests and uses dedicated credential only',()=>{
  const y=readFileSync(new URL('../.github/workflows/pvlab-production-privacy-audit.yml',import.meta.url),'utf8');
  assert.match(y,/permissions:\n  contents: read/);
  assert.match(y,/github.event_name == 'workflow_dispatch' && github.ref == 'refs\/heads\/main'/);
  assert.match(y,/needs: validate/);
  assert.match(y,/node --check/);
  assert.doesNotMatch(y.split('  audit:')[0],/secrets\./);
  assert.doesNotMatch(y,/secrets\.CLOUDFLARE_API_TOKEN|PVLAB_AUDIT_ADMIN_TOKEN|pull_request_target/);
});

// An open, reviewed PR is promoted on a separate release ref before Pages takes main.
// This route supports the prompt compiler and Worker entry changes without schema/config changes.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {appendFileSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
import {writeReceipt} from './pvlab-existing-worker.mjs';

const env=process.env;
const healthUrl='https://parallel-vision-lab.parallelvision.workers.dev/health';
const workerPath='lab-worker/worker.mjs';
const account=env.CLOUDFLARE_ACCOUNT_ID;
const root='https://api.cloudflare.com/client/v4/accounts/'+account;
const script=root+'/workers/scripts/parallel-vision-lab';
const timeout=()=>AbortSignal.timeout(25000);
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
const version=source=>{
  const match=source.match(/^export const VERSION='(pv-lab-[a-zA-Z0-9-]+)';$/m);
  assert.ok(match,'Missing release version');
  return match[1];
};
async function candidate(){
  const number=env.RELEASE_REF?.match(/^release\/pvlab-worker\/([1-9]\d*)$/)?.[1];
  assert.ok(number,'Expected a release branch named after the source PR');
  const get=async path=>{
    const response=await fetch('https://api.github.com/repos/'+env.GITHUB_REPOSITORY+path,{
      headers:{Authorization:'Bearer '+env.GH_TOKEN,Accept:'application/vnd.github+json'},signal:timeout()
    });
    assert.ok(response.ok,'GitHub release read failed '+response.status);
    return response.json();
  };
  const [pr,main,release]=await Promise.all([get('/pulls/'+number),get('/git/ref/heads/main'),get('/git/ref/heads/'+env.RELEASE_REF)]);
  assert.equal(release.object.sha,env.RELEASE_SHA,'Release pointer moved');
  const base=main.object.sha;
  assert.equal(pr.state,'open');assert.equal(pr.draft,false);
  assert.equal(pr.base.ref,'main');assert.equal(pr.head.repo.full_name,env.GITHUB_REPOSITORY);
  assert.equal(pr.head.sha,env.RELEASE_SHA,'Release pointer must match the current PR head');
  assert.equal(git('rev-parse','HEAD'),base,'Main moved while the release was queued');
  if(env.RELEASE_MAIN)assert.equal(base,env.RELEASE_MAIN);
  const comparison=await get('/compare/'+base+'...'+env.RELEASE_SHA);
  assert.equal(comparison.merge_base_commit.sha,base,'Integrate current main before staging the Worker');
  assert.equal(comparison.status,'ahead');
  assert.ok(comparison.files.length<300,'Cannot establish the complete release delta');
  const trusted=path=>path.startsWith('.github/scripts/pvlab-reviewed-worker')||path==='.github/scripts/pvlab-existing-worker.mjs'||
    path==='.github/workflows/pvlab-reviewed-worker.yml'||
    (path.startsWith('lab-worker/')&&path!==workerPath);
  assert.ok(!comparison.files.some(f=>trusted(f.filename)||(f.previous_filename&&trusted(f.previous_filename))),
    'This release path cannot change its controls, Worker dependencies, configuration or migrations');
  assert.ok(comparison.files.some(f=>f.filename===workerPath&&f.status==='modified'),'Expected a versioned Worker');
  git('fetch','--no-tags','--depth=1','origin',env.RELEASE_SHA);
  git('diff','--exit-code','HEAD','FETCH_HEAD','--','lab-worker',':(exclude)lab-worker/worker.mjs');
  git('restore','--source=FETCH_HEAD','--',workerPath,'lab/reference-guidance.js');
  appendFileSync(env.GITHUB_OUTPUT,'base='+base+'\n');
  console.log('Verified PR '+number+' at '+env.RELEASE_SHA+' against main '+base);
}
async function cloudflare(phase){
  const token=(env.RELEASE_CF_TOKEN||'').trim();
  assert.ok(token,'Missing deployment credential');
  console.log('::add-mask::'+token);
  const api=async(url,options={})=>{
    const result=await fetch(url,{...options,headers:{Authorization:'Bearer '+token,...options.headers},signal:timeout()});
    const data=await result.json();
    assert.ok(result.ok&&data.success,'Cloudflare preflight/verification failed with HTTP '+result.status);
    return data.result;
  };
  const expected=version(readFileSync(workerPath,'utf8'));
  const previous=version(git('show','HEAD:'+workerPath));
  assert.notEqual(expected,previous,'A distinct health marker is required');
  const settings=await api(script+'/settings');
  const resources=settings.bindings.filter(b=>!['plain_text','secret_text'].includes(b.type));
  assert.deepEqual(resources.map(b=>b.name).sort(),['AI','IMAGES','LAB_DB','LAB_MEDIA','OWNER_DB']);
  const digest=createHash('sha256').update(JSON.stringify(settings.bindings.map(b=>Object.fromEntries(Object.entries(b).sort())).sort((a,b)=>a.name.localeCompare(b.name)))).digest('hex');
  const snapshot=join(env.RUNNER_TEMP,'pvlab-reviewed-worker-settings');
  const readHealth=async()=>{
    const r=await fetch(healthUrl,{cache:'no-store',signal:timeout()});assert.ok(r.ok);
    const data=await r.json();assert.equal(data.ok,true);return data.version;
  };
  let deployment=await api(script+'/deployments');
  let versions=deployment.deployments?.[0]?.versions;
  // The upload can be live before the deployments metadata advances. Keep the
  // same binding and 100% traffic assertions; wait only for that metadata.
  if(phase==='after'){
    const before=JSON.parse(readFileSync(snapshot,'utf8'));
    for(let i=0;i<8&&versions?.[0]?.version_id===before.id;i++){
      await delay(4000);
      deployment=await api(script+'/deployments');
      versions=deployment.deployments?.[0]?.versions;
    }
  }
  assert.equal(versions?.length,1,'Expected one previous/current Worker version');
  assert.equal(versions[0].percentage,100,'Do not replace a partial traffic rollout');
  assert.ok(versions[0].version_id,'Missing Worker version identifier');
  console.log(phase+' deployment version '+versions[0].version_id);
  if(phase==='before'){
    assert.equal(await readHealth(),previous,'Live Worker does not match the reviewed main baseline');
    const db=resources.find(b=>b.name==='LAB_DB'&&b.type==='d1')?.id;
    assert.ok(db);
    const query=await api(root+'/d1/database/'+db+'/query',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({sql:"SELECT count(*) AS applied FROM lab_migrations WHERE id='0068-spicy-upscale-source-seconds'"})});
    assert.equal(Number(query[0]?.results?.[0]?.applied),1,'Required migration 0068 is missing');
    writeFileSync(snapshot,JSON.stringify({digest,id:versions[0].version_id}),{mode:0o600});
    appendFileSync(env.GITHUB_ENV,'CLOUDFLARE_API_TOKEN='+token+'\n');
    return;
  }
  const before=JSON.parse(readFileSync(snapshot,'utf8'));
  assert.equal(digest,before.digest,'Bindings or variables changed');
  assert.notEqual(versions[0].version_id,before.id,'Expected a new deployed version');
  for(let i=0;i<8;i++){
    if(await readHealth()===expected){
      console.log('Verified production '+expected+' and unchanged bindings');
      writeReceipt(env.RELEASE_SHA,versions[0].version_id);
      return;
    }
    if(i<7)await delay(4000);
  }
  throw Error('New health version did not propagate');
}
const phase=process.argv[2];
if(phase==='candidate')await candidate();
else if(phase==='before'||phase==='after')await cloudflare(phase);
else throw Error('Expected candidate, before or after');

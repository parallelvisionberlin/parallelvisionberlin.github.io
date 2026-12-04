import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {activeVersion,onlyControlFiles,receiptSource,writeReceipt} from '../.github/scripts/pvlab-existing-worker.mjs';

const sha='a'.repeat(40),version='00000000-0000-4000-8000-000000000001';
const helper=new URL('../.github/scripts/pvlab-existing-worker.mjs',import.meta.url).href;
function verifyBuildInputs(sha,dir){
  // The broad suite runs plain Node. Exercise the exact module-parser flag
  // used in the production workflow without changing flags for any other test.
  execFileSync(process.execPath,['--experimental-vm-modules','--input-type=module','-e',
    'const {sameWorkerSource}=await import(process.argv[1]);sameWorkerSource(process.argv[2],process.argv[3]);',
    helper,sha,dir],{stdio:['ignore','pipe','pipe']});
}
const deployed=versions=>({deployments:[{versions}]});
test('only a single deployment receiving all traffic qualifies',()=>{
  assert.equal(activeVersion(deployed([{version_id:version,percentage:100}])),version);
  assert.equal(activeVersion(deployed([{version_id:version,percentage:90}])),null);
  assert.equal(activeVersion(deployed([{version_id:version,percentage:50},{version_id:'old',percentage:50}])),null);
  assert.equal(activeVersion({}),null);
});
test('require a current release receipt with the exact source SHA and active version',()=>{
  const name='verified-pvlab-worker-'+sha+'-'+version;
  const receipt={name,expired:false};
  assert.equal(receiptSource([receipt],version),sha);
  assert.equal(receiptSource([{...receipt,expired:true}],version),null);
  assert.equal(receiptSource([receipt],'00000000-0000-4000-8000-000000000002'),null);
  assert.equal(receiptSource([{name:name.replace(sha,'short'),expired:false}],version),null);
  assert.equal(receiptSource([{name:'irrelevant',expired:false}],version),null);
  assert.equal(receiptSource([receipt],'bad'),null);
});
test('only workflow, test and owner-record paths qualify as release-control changes',()=>{
  const controls=['.github/workflows/release.yml','tests/lab.mjs','lab/owner-work-records.json'];
  assert.equal(onlyControlFiles(controls),true);
  for(const path of ['lab-worker/worker.mjs','lab-worker/wrangler.toml','lab/reference-guidance.js','package-lock.json','lab/studio.html'])
    assert.equal(onlyControlFiles([...controls,path]),false);
});
test('write the verified source and version as the only fields in the release receipt',t=>{
  const dir=mkdtempSync(join(tmpdir(),'pv-release-receipt-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const output=join(dir,'outputs');
  execFileSync(process.execPath,['--input-type=module','-e',
    'const {writeReceipt}=await import(process.argv[1]);writeReceipt(process.argv[2],process.argv[3]);',helper,sha,version],
    {env:{...process.env,RUNNER_TEMP:dir,GITHUB_OUTPUT:output}});
  assert.deepEqual(JSON.parse(readFileSync(join(dir,'pvlab-worker-receipt.json'),'utf8')),{source:sha,version});
  assert.equal(readFileSync(output,'utf8').trim(),'receipt=verified-pvlab-worker-'+sha+'-'+version);
  assert.throws(()=>writeReceipt('short',version),/identifiers/);
  assert.throws(()=>writeReceipt(sha,'invalid'),/identifiers/);
});
test('test and frontend entry changes can reuse the Worker, changed dependencies or configuration require deployment',t=>{
  const dir=mkdtempSync(join(tmpdir(),'pv-worker-proof-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const git=(...args)=>execFileSync('git',['-C',dir,...args],{encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
  git('init','-q');git('config','user.name','Fixture');git('config','user.email','fixture@example.invalid');
  for(const path of ['tests','lab-worker','lab','.github'])mkdirSync(join(dir,path));
  const file=path=>writeFileSync(join(dir,path),'fixture\n');
  writeFileSync(join(dir,'lab-worker/worker.mjs'),"export * from '../lab/reference-guidance.js';\n");
  writeFileSync(join(dir,'lab/reference-guidance.js'),"export * from './shared-input.js?v=1&release=test';\n");
  file('lab/shared-input.js');file('lab-worker/wrangler.toml');
  git('add','.');git('commit','-qm','Initial Worker');const before=git('rev-parse','HEAD');
  for(const path of ['tests/case.mjs','lab/studio.html','lab/character-studio.html','lab/character-studio-catalog.css','lab/full-editorial.html','lab/full-editorial.js','lab/full-editorial-atelier.css','lab/owner-work-records.json','.github/workflow-fixture'])file(path);
  git('add','.');git('commit','-qm','Frontend and verification');verifyBuildInputs(before,dir);
  for(const path of ['lab/shared-input.js','lab/reference-guidance.js','lab-worker/worker.mjs','lab-worker/wrangler.toml','package-lock.json']){
    const previous=git('rev-parse','HEAD');writeFileSync(join(dir,path),'updated\n');
    git('add','.');git('commit','-qm','Runtime change');assert.throws(()=>verifyBuildInputs(previous,dir));
  }
});

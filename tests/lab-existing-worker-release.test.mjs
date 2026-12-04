import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdirSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {activeVersion,reviewedSource} from '../.github/scripts/pvlab-existing-worker.mjs';

const sha='a'.repeat(40),base='b'.repeat(40),version='tested-version',marker='pv-lab-test';
const helper=new URL('../.github/scripts/pvlab-existing-worker.mjs',import.meta.url).href;
function verifyBuildInputs(sha,dir){
  // The broad suite runs plain Node. Exercise the exact module-parser flag
  // used in the production workflow without changing flags for any other test.
  execFileSync(process.execPath,['--experimental-vm-modules','--input-type=module','-e',
    'const {sameWorkerSource}=await import(process.argv[1]);sameWorkerSource(process.argv[2],process.argv[3]);',
    helper,sha,dir],{stdio:['ignore','pipe','pipe']});
}
const deployed=versions=>({deployments:[{versions}]});
const log=[
  'Verified PR 1327 at '+sha+' against main '+base,
  'after deployment version '+version,
  'Verified production '+marker+' and unchanged bindings'
].map(line=>'2026-12-04T03:20:53.7845409Z '+line).join('\r\n');

test('only a single deployment receiving all traffic qualifies',()=>{
  assert.equal(activeVersion(deployed([{version_id:version,percentage:100}])),version);
  assert.equal(activeVersion(deployed([{version_id:version,percentage:90}])),null);
  assert.equal(activeVersion(deployed([{version_id:version,percentage:50},{version_id:'old',percentage:50}])),null);
  assert.equal(activeVersion({}),null);
});
test('require the same active version, successful binding verification and exact reviewed SHA',()=>{
  assert.equal(reviewedSource(log,version,marker),sha);
  assert.equal(reviewedSource(log,'different-version',marker),null);
  assert.equal(reviewedSource(log,version,'other-marker'),null);
  assert.equal(reviewedSource(log.replace('unchanged bindings','different bindings'),version,marker),null);
  assert.equal(reviewedSource(log.replace('Verified PR','echo Verified PR'),version,marker),null);
  assert.equal(reviewedSource(log.replace(sha,'short'),version,marker),null);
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

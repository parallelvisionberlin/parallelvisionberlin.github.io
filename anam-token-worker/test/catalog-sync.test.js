import test from 'node:test';
import assert from 'node:assert/strict';
import { reconcile, nextDailyCatalogCheck } from '../src/catalog-sync.js';

const folder='75f26e37-a3a4-4025-b0ec-d393f441a95b';
function setup() {
  const prior={id:'old',filename:'06_Parallel_Vision_Artists_Releases_Shared_2026-12-04.md',hash:'old-hash',body:'Old release',probes:[{query:'old',terms:['Old release']}]};
  const target={hash:'new-hash',body:'New release',probes:[{query:'new',terms:['New release']}]};
  const job={state:{active:prior,next:0},control:'run',save:async()=>{}};
  const docs=[{...prior,knowledgeFolderId:folder,status:'READY'},{id:'protected',filename:'02_Biography.md',knowledgeFolderId:folder,status:'READY'}];
  const calls={list:0,uploads:0,removed:[]};
  const api={
    async list(){calls.list++;return structuredClone(docs);},
    async upload(v){calls.uploads++;const d={id:'upload-'+calls.uploads,filename:v.filename,body:v.body,status:'READY',knowledgeFolderId:folder};docs.push(d);return d;},
    async remove(id){calls.removed.push(id);docs.splice(docs.findIndex(d=>d.id===id),1);},
    async search(){return docs.map(d=>({documentId:d.id,content:d.body || ''}));}
  };
  return {job,target,docs,calls,api,run:()=>reconcile(job,api,async()=>target)};
}
test('two stable observations, verification, retirement, free no-op and verified rollback',async()=>{
  const {job,calls,docs,run}=setup();await run();assert.equal(calls.list,0);await run();
  assert.equal(job.state.status,'synchronized');assert.deepEqual(calls.removed,['old']);assert.equal(calls.uploads,1);
  const n=calls.list;await run();assert.equal(calls.list,n);assert.equal(job.state.status,'unchanged');
  job.control='rollback';await run();assert.equal(job.state.active.body,'Old release');assert.equal(job.state.status,'rolled_back');
  assert.ok(docs.some(d=>d.id==='protected'));assert.equal(calls.uploads,2);
});
test('retrieval from another document cannot retire a version; failed candidate is removed',async()=>{
  const {job,api,calls,run}=setup();api.search=async()=>[{documentId:'protected',content:'New release'}];
  for(let i=0;i<5;i++)await run();
  assert.equal(job.state.status,'candidate_rejected');assert.deepEqual(calls.removed,['upload-1']);assert.equal(job.state.active.id,'old');
  await run();assert.equal(calls.uploads,1);
});
test('lost upload response recovers by deterministic filename; an unknown outcome never resubmits blindly',async()=>{
  const {job,api,calls,run}=setup();const upload=api.upload;api.upload=async v=>{await upload(v);throw Error('timeout');};
  await run();await assert.rejects(run,/timeout/);await run();assert.equal(calls.uploads,1);assert.equal(job.state.status,'synchronized');
  const other=setup();other.api.upload=async()=>{throw Error('timeout');};
  await other.run();await assert.rejects(other.run,/timeout/);await other.run();assert.equal(other.job.state.status,'upload_outcome_unknown');
});
test('unexpected catalog or changed website cannot displace the active document',async()=>{
  const a=setup();a.docs.push({...a.docs[0],id:'other'});await a.run();await assert.rejects(a.run,/unmanaged_catalog/);assert.equal(a.calls.uploads,0);
  const b=setup();const upload=b.api.upload;b.api.upload=async v=>{const d=await upload(v);d.status='PROCESSING';return d;};
  await b.run();await b.run();b.target.hash='another';await b.run();assert.equal(b.job.state.status,'source_changed');assert.deepEqual(b.calls.removed,['upload-1']);
});
test('interruption after delete reconciles without a second destructive call',async()=>{
  const a=setup();const remove=a.api.remove;a.api.remove=async id=>{await remove(id);throw Error('interrupted');};
  await a.run();await assert.rejects(a.run,/interrupted/);await a.run();assert.equal(a.job.state.status,'synchronized');assert.deepEqual(a.calls.removed,['old']);
});

test('D1 lease prevents simultaneous uploads and serves only verified catalog content',async()=>{
  const { DatabaseSync }=await import('node:sqlite');
  const { syncPublicCatalog,publicCatalogResponse }=await import('../src/catalog-sync.js');
  const db=new DatabaseSync(':memory:');
  const binding={prepare(sql) {
    const stmt=db.prepare(sql);let params=[];
    return {bind(...v){params=v;return this;},async first(){return stmt.get(...params)||null;},async run(){return {meta:stmt.run(...params)};}};
  }};
  const env={NINA_MEMORY_DB:binding,ANAM_API_KEY:'synthetic',NINA_PUBLIC_KNOWLEDGE_FOLDER_ID:folder};
  const {api,calls,docs,target}=setup();
  docs[0].id='521331e9-07eb-4539-a813-c3e0e3958ff5';
  api.download=async()=>docs[0].body;
  const deps={collect:async()=>({...target,artists:12,releases:15}),api};
  await syncPublicCatalog(env,deps);
  assert.equal((await publicCatalogResponse('/catalog/public',env)).status,503);
  db.exec('UPDATE nina_public_catalog_sync SET next=0');
  await Promise.all([syncPublicCatalog(env,deps),syncPublicCatalog(env,deps)]);
  assert.equal(calls.uploads,1);
  assert.equal(await (await publicCatalogResponse('/catalog/public',env)).text(),target.body);
  const status=await (await publicCatalogResponse('/catalog/status',env)).json();
  assert.equal(status.status,'synchronized');assert.equal(status.activeHash,target.hash);db.close();
});

test('daily checks target 06:00 Berlin before and after DST transitions',()=>{
  for(const [now,next] of [
    ['2026-12-05T04:59:59Z','2026-12-05T05:00:00Z'],
    ['2026-12-05T05:00:00Z','2026-12-06T05:00:00Z'],
    ['2026-03-28T05:01:00Z','2026-03-29T04:00:00Z'],
    ['2026-10-24T04:01:00Z','2026-10-25T05:00:00Z'],
    ['2026-07-01T04:01:00Z','2026-07-02T04:00:00Z']
  ]) assert.equal(nextDailyCatalogCheck(Date.parse(now)),Date.parse(next));
});
test('settled catalog waits until daily check, but changed publication is confirmed after five minutes',async()=>{
  const {job,api,target}=setup();
  const now=Date.parse('2026-12-05T05:00:00Z');
  await reconcile(job,api,async()=>target,now);
  assert.equal(job.state.status,'confirming_publication');
  assert.equal(job.state.next,now+5*60000);
  await reconcile(job,api,async()=>target,now+5*60000);
  assert.equal(job.state.status,'synchronized');
  assert.equal(job.state.next,Date.parse('2026-12-06T05:00:00Z'));
  await reconcile(job,api,async()=>target,Date.parse('2026-12-06T05:00:00Z'));
  assert.equal(job.state.status,'unchanged');
  assert.equal(job.state.next,Date.parse('2026-12-07T05:00:00Z'));
});

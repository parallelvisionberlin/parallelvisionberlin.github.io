import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {libraryJobs} from '../lab-worker/asset-library.mjs';
import {MOODS} from '../lab/moods.js';
import {matchesImageHistoryFilters} from '../lab/image-history-filters.js';

const allowedMoodIds=new Set([...MOODS.map(m=>m.id),'custom']);
const parse=job=>({id:job.id,settings:JSON.parse(job.params)});
function fixture(){
  const db=new DatabaseSync(':memory:');
  db.exec('CREATE TABLE jobs(id TEXT PRIMARY KEY,owner_id TEXT NOT NULL,created_at INTEGER NOT NULL,params TEXT,output_id TEXT)');
  const env={LAB_DB:{prepare(sql){return {run:()=>db.exec(sql)};},async batch(statements){for(const statement of statements)statement.run();}}};
  const rows=async(_env,sql,...args)=>db.prepare(sql).all(...args);
  const deps={rows,uid:x=>x,fail:(status,message)=>{throw Object.assign(Error(message),{status});},jobView:parse,allowedMoodIds};
  const add=(id,createdAt,p,owner='a')=>db.prepare('INSERT INTO jobs VALUES(?,?,?,?,NULL)').run(id,owner,createdAt,JSON.stringify({type:'image',engine:'seedream55',...p}));
  const query=(q={})=>libraryJobs(env,'a',new URL('https://example.invalid/api/jobs?'+new URLSearchParams({library:'1',unfiled:'1',kind:'image',gallery:'image',...q})),deps);
  return {db,env,add,query,rows,deps};
}
test('Image Deck library route filters before pagination, including old Fisheye and Berlin Rave records',async()=>{
  const f=fixture();
  try{
    for(let i=0;i<50;i++)f.add('new-'+i,100+i,{moodId:'dreamcore'});
    f.add('fish-old',1,{prompt:'portrait\n\nPV LAB MOOD / Fisheye 2000: historic recipe'});
    f.add('fish-saved',2,{moodId:'fisheye-2000'});
    f.add('berlin-old',3,{moodReferenceVersion:'berlin-rave-refs-v1'});
    f.add('other-account',4,{moodId:'fisheye-2000'},'b');
    f.add('video',5,{type:'video',moodId:'fisheye-2000'});
    const fish=await f.query({mood:'fisheye-2000'});
    assert.deepEqual(fish.jobs.map(j=>j.id),['fish-saved','fish-old']);
    assert.equal(fish.next,null);
    assert.deepEqual((await f.query({mood:'berlin-rave'})).jobs.map(j=>j.id),['berlin-old']);
    const first=await f.query({mood:'dreamcore'});
    assert.equal(first.jobs.length,20);assert.ok(first.next);
    const second=await f.query({mood:'dreamcore',...first.next});
    const third=await f.query({mood:'dreamcore',...second.next});
    assert.equal(third.next,null);
    assert.equal(new Set([...first.jobs,...second.jobs,...third.jobs].map(j=>j.id)).size,50);
    for(const j of [...first.jobs,...second.jobs,...third.jobs])assert.equal(matchesImageHistoryFilters(j,{mood:'dreamcore'}),true);
  }finally{f.db.close();}
});
test('all Moods, models and characters use the actual library query; folders and favorites remain scoped',async()=>{
  const f=fixture();
  try{
    for(const [i,mood] of MOODS.entries())f.add(mood.id,i+1,{moodId:mood.id,characterId:'character-a'});
    f.add('custom',100,{customMoodBoardId:'board'});
    f.add('plain',101,{engine:'seedream'});
    f.add('filed',102,{moodId:'fisheye-2000',characterId:'character-a'});
    await f.query();
    f.db.exec("INSERT INTO library_members VALUES('a','folder-a','filed'); INSERT INTO library_favorites VALUES('a','filed')");
    for(const mood of MOODS){
      const data=await f.query({mood:mood.id,model:'Seedream 5.5',character:'saved'});
      assert.deepEqual(data.jobs.map(j=>j.id),[mood.id],mood.id);
    }
    assert.deepEqual((await f.query({mood:'custom'})).jobs.map(j=>j.id),['custom']);
    assert.deepEqual((await f.query({mood:'none',model:'Seedream 5 Pro',character:'none'})).jobs.map(j=>j.id),['plain']);
    assert.deepEqual((await f.query({mood:'fisheye-2000',unfiled:'0',folder:'folder-a'})).jobs.map(j=>j.id),['filed']);
    assert.deepEqual((await f.query({mood:'fisheye-2000',unfiled:'0',favorite:'1'})).jobs.map(j=>j.id),['filed']);
    assert.equal((await f.query({mood:'unknown'}).catch(e=>e.status)),400);
    assert.equal((await f.query({mood:"' OR 1=1 --"}).catch(e=>e.status)),400);
    assert.equal((await f.query({mood:'fisheye-2000',model:'Seedream 5 Pro'})).jobs.length,0);
  }finally{f.db.close();}
});
test('real Image Deck request reaches the library filter path, rather than the fallback History route',()=>{
  const worker=readFileSync(new URL('../lab-worker/worker.mjs',import.meta.url),'utf8');
  const frontend=readFileSync(new URL('../lab/lab.js',import.meta.url),'utf8');
  const library=readFileSync(new URL('../lab/assets.js',import.meta.url),'utf8');
  assert.match(library,/new URLSearchParams\(\{library:'1'\}\)/);
  assert.match(frontend,/q=assetLibrary\?\.query\(\)\|\|new URLSearchParams\(\)/);
  assert.match(frontend,/q\.set\('gallery','image'\)/);
  assert.match(worker,/libraryJobs\(env,owner,url,\{rows,uid,fail,jobView,allowedMoodIds:IMAGE_MOOD_IDS\}\)/);
});

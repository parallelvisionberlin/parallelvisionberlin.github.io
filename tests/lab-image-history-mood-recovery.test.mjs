import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {historyMoodId,HISTORY_MOOD_NAMES,HISTORY_MOOD_REFERENCE_VERSIONS} from '../lab/image-history-mood.js';
import {matchesImageHistoryFilters} from '../lab/image-history-filters.js';
import {imageGalleryHistoryQuery} from '../lab-worker/image-gallery-history.mjs';
import {MOODS} from '../lab/moods.js';

test('all public Mood headers have a matching canonical history identifier',()=>{
  for(const mood of MOODS)assert.equal(HISTORY_MOOD_NAMES[mood.id],mood.name,mood.id);
});
test('SQLite and client match historical Mood metadata identically before pagination',()=>{
  const db=new DatabaseSync(':memory:');
  try {
    db.exec('CREATE TABLE jobs (id INTEGER PRIMARY KEY, owner_id TEXT, params TEXT)');
    const records=[
      {moodId:'berlin-rave',prompt:'PV LAB MOOD / Dreamcore: conflicting explicit id'},
      {prompt:'a portrait\n\nPV LAB MOOD / Berlin Rave: saved app recipe'},
      {moodReferenceVersion:'berlin-rave-refs-v1'},
      {prompt:'A Berlin rave portrait with flash'},
      {prompt:'PV LAB MOOD / Berlin Rave: a\nPV LAB MOOD / Dreamcore: b'},
      {moodId:'dreamcore',moodReferenceVersion:'berlin-rave-refs-v1'},
      {moodReferenceVersion:'unknown-refs'},
      {customMoodBoardId:'saved-board'},
      {prompt:'PV LAB MOOD / Night Flash / 60%'},
      ...Object.entries(HISTORY_MOOD_NAMES).map(([id,name])=>({prompt:'PV LAB MOOD / '+name+': saved recipe'})),
      ...Object.keys(HISTORY_MOOD_REFERENCE_VERSIONS).map(moodReferenceVersion=>({moodReferenceVersion})),
      ...Array.from({length:30},()=>({prompt:'unrelated newer image'}))
    ].map(p=>({type:'image',...p}));
    const insert=db.prepare('INSERT INTO jobs VALUES(?,?,?)');
    records.forEach((p,i)=>insert.run(i+1,'a',JSON.stringify(p)));
    insert.run(999,'other',JSON.stringify({type:'image',moodId:'berlin-rave'}));
    insert.run(998,'a',JSON.stringify({type:'video',moodId:'berlin-rave'}));
    assert.deepEqual(records.slice(0,9).map(historyMoodId),['berlin-rave','berlin-rave','berlin-rave','','','dreamcore','','custom','night-flash']);
    for(const mood of [...MOODS.map(m=>m.id),'custom','none']){
      const query=imageGalleryHistoryQuery(new URLSearchParams({gallery:'image',mood}),new Set([...MOODS.map(m=>m.id),'custom']));
      const ids=db.prepare("SELECT id FROM jobs WHERE owner_id=?"+query.where+" ORDER BY id DESC").all('a',...query.args).map(r=>r.id);
      const expected=records.flatMap((p,i)=>matchesImageHistoryFilters({settings:p},{mood})?[i+1]:[]).reverse();
      assert.deepEqual(ids,expected,mood);
    }
    const q=imageGalleryHistoryQuery(new URLSearchParams({gallery:'image',mood:'berlin-rave'}),new Set(['berlin-rave']));
    assert.deepEqual(db.prepare("SELECT id FROM jobs WHERE owner_id=?"+q.where+" ORDER BY id DESC LIMIT 21").all('a',...q.args).map(r=>r.id),[...records.flatMap((p,i)=>historyMoodId(p)==='berlin-rave'?[i+1]:[])].reverse());
  } finally {db.close();}
});
test('filtered empty state displays only after the last page',()=>{
  const js=readFileSync(new URL('../lab/lab.js',import.meta.url),'utf8');
  const css=readFileSync(new URL('../lab/image-studio.css',import.meta.url),'utf8');
  assert.ok(js.includes("const filteredEmpty=filteredImage&&!next&&!$('history').children.length;"));
  assert.ok(css.includes('#emptyarchive.is-filtered-empty:not([hidden]) {display:block!important}'));
});

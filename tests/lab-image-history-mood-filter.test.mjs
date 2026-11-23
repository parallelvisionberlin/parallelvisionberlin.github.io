import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const html=readFileSync(new URL('../lab/studio.html',import.meta.url),'utf8');
const frontend=readFileSync(new URL('../lab/lab.js',import.meta.url),'utf8');
const styles=readFileSync(new URL('../lab/image-studio.css',import.meta.url),'utf8');
const worker=readFileSync(new URL('../lab-worker/worker.mjs',import.meta.url),'utf8');

test('Image gallery exposes an accessible Mood filter using the canonical Mood list',()=>{
  assert.match(html,/<select id="history-mood-filter"[^>]*aria-label="Filter saved images by Mood"/);
  assert.match(frontend,/import \{MOODS,createMoodSelector,moodById/);
  assert.match(frontend,/MOODS\.map\(mood=>new Option\(mood\.name,mood\.id\)\)/);
  assert.match(frontend,/new Option\('All moods',''\)/);
  assert.match(frontend,/new Option\('My Moods','custom'\)/);
  assert.match(frontend,/new Option\('Without a mood','none'\)/);
});

test('History query applies the selected Mood on the server before paginating',()=>{
  assert.match(frontend,/if\(tool==='image'&&!assetLibrary\?\.active\(\)&&historyMoodFilter\)q\.set\('mood',historyMoodFilter\)/);
  assert.match(worker,/if\(moodFilter&&moodFilter!=='none'&&!IMAGE_MOOD_IDS\.has\(moodFilter\)\)fail\(400/);
  assert.match(worker,/const list=await rows\(env,'SELECT \* FROM jobs WHERE owner_id=\? AND \(created_at<\? OR \(created_at=\? AND id<\?\)\)'\+moodWhere\+' ORDER BY created_at DESC,id DESC LIMIT 21'/);
  assert.match(worker,/json_extract\(params,'\$\.moodId'\)=\?/);
  assert.match(worker,/json_extract\(params,'\$\.type'\)='image'/);
});

test('Mood filtering preserves gallery controls, private selection, and filtered empty states',()=>{
  for(const id of ['history-select','refresh','image-gallery-view','history-preview-toggle','history-mood-filter']){
    assert.match(html,new RegExp('id="'+id+'"'));
  }
  assert.match(frontend,/historyMoodControl\.addEventListener\('change'/);
  assert.match(frontend,/historyMoodFilter=historyMoodControl\.value/);
  assert.match(frontend,/if\(historyMoodFilter&&!moodDiscoveryOpen&&owner&&tool==='image'/);
  assert.match(frontend,/if\(!matchesMood\(entry\)\)continue/);
  assert.match(styles,/#app:not\(\.image-studio-active\) #history-mood-filter/);
  assert.match(styles,/#history-mood-filter\{grid-column:1\/-1;grid-row:2\}/);
});

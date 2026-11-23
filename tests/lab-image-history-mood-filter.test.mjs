import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const html=readFileSync(new URL('../lab/studio.html',import.meta.url),'utf8');
const frontend=readFileSync(new URL('../lab/lab.js',import.meta.url),'utf8');
const styles=readFileSync(new URL('../lab/image-studio.css',import.meta.url),'utf8');

test('Private Image gallery Mood filter uses the canonical Mood list',()=>{
  assert.match(html,/<select id="history-mood-filter"[^>]*aria-label="Filter saved images by Mood"/);
  assert.match(frontend,/import \{MOODS,createMoodSelector,moodById/);
  assert.match(frontend,/MOODS\.map\(mood=>new Option\(mood\.name,mood\.id\)\)/);
  assert.match(frontend,/new Option\('All moods',''\)/);
  assert.match(frontend,/new Option\('My Moods','custom'\)/);
  assert.match(frontend,/new Option\('Without a mood','none'\)/);
});
test('Selected Mood filters all pages locally and does not require a Worker deployment',()=>{
  assert.match(frontend,/if\(tool==='image'&&historyMoodFilter\)/);
  assert.match(frontend,/job\.settings\?\.moodId===historyMoodFilter/);
  assert.match(frontend,/if\(append&&next\)\{q\.set\('before',next\.before\);q\.set\('afterId',next\.afterId\);\}/);
  assert.match(frontend,/next\?'Searching older generations…'/);
  assert.doesNotMatch(frontend,/q\.set\('mood',historyMoodFilter\)/);
});
test('Keep privacy, selection, sizing and filtered empty states',()=>{
  for(const id of ['history-select','refresh','image-gallery-view','history-preview-toggle','history-mood-filter'])assert.match(html,new RegExp('id="'+id+'"'));
  assert.match(frontend,/historyMoodControl\.addEventListener\('change'/);
  assert.match(frontend,/historyMoodFilter=historyMoodControl\.value/);
  assert.match(frontend,/if\(historyMoodFilter&&!moodDiscoveryOpen&&owner&&tool==='image'/);
  assert.match(styles,/#app:not\(\.image-studio-active\) #history-mood-filter/);
  assert.match(styles,/#history-mood-filter\{grid-column:1\/-1;grid-row:2\}/);
});

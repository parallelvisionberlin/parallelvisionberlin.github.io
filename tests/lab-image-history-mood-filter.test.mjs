import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {imageGalleryHistoryQuery} from '../lab-worker/image-gallery-history.mjs';

const html=readFileSync(new URL('../lab/studio.html',import.meta.url),'utf8');
const frontend=readFileSync(new URL('../lab/lab.js',import.meta.url),'utf8');
const worker=readFileSync(new URL('../lab-worker/worker.mjs',import.meta.url),'utf8');

test('private Image gallery preserves all canonical Moods in its filter choices',()=>{
  assert.match(html,/id="image-gallery-filters"/);
  assert.match(frontend,/mood:\[\['','All moods'\],\.\.\.MOODS\.map\(m=>\[m\.id,m\.name\]\),\['custom','My Moods'\],\['none','Without a mood'\]\]/);
  assert.match(frontend,/historyFilterEmptyLabel\(\)/);
});
test('selected Mood queries persisted metadata before cursor pagination',()=>{
  const params={get:name=>({gallery:'image',mood:'dream-blur'})[name]||null};
  const filters=imageGalleryHistoryQuery(params,new Set(['dream-blur']));
  assert.deepEqual(filters.args,['dream-blur']);
  assert.match(filters.where,/json_extract\(params,'\$\.moodId'\)=\?/);
  assert.match(worker,/galleryFilter=imageGalleryHistoryQuery\(url\.searchParams,IMAGE_MOOD_IDS\)/);
  assert.match(worker,/galleryFilter\.where\+' ORDER BY created_at DESC,id DESC LIMIT 21'/);
  assert.match(frontend,/if\(historyMoodFilter\)q\.set\('mood',historyMoodFilter\)/);
});
test('one-row icon menu and Discreet Mode controls survive the Mood filter',()=>{
  for(const id of ['history-select','refresh','image-gallery-view','history-preview-toggle','image-gallery-filters'])
    assert.match(html,new RegExp('id="'+id+'"'));
  assert.match(frontend,/syncGalleryFilterChrome\(\)/);
  assert.match(frontend,/if\(retainOld\)\{clearRenderedHistory\(\);renderPendingImageCards\(\);\}/);
});

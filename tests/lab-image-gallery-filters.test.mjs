import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {matchesImageHistoryFilters,usesSavedCharacter,hasImageHistoryFilter,IMAGE_HISTORY_MODEL_LABELS} from '../lab/image-history-filters.js';
import {imageGalleryHistoryQuery,HISTORY_IMAGE_MODEL_LABELS} from '../lab-worker/image-gallery-history.mjs';

const html=readFileSync(new URL('../lab/studio.html',import.meta.url),'utf8');
const js=readFileSync(new URL('../lab/lab.js',import.meta.url),'utf8');
const worker=readFileSync(new URL('../lab-worker/worker.mjs',import.meta.url),'utf8');
const css=readFileSync(new URL('../lab/image-studio.css',import.meta.url),'utf8');
const inspirationCSS=readFileSync(new URL('../lab/image-moods-return.css',import.meta.url),'utf8');

const dream={settings:{type:'image',engine:'seedream55',model:'bytedance/seedream-5.5/text-to-image',moodId:'dream-blur',characterId:'abc-123'}};
const plain={settings:{type:'image',engine:'seedream',model:'bytedance/seedream-5.0-pro/text-to-image'}};
const ref={settings:{type:'image',engine:'seedream55',moodId:'dream-blur',referenceRoles:[{elementId:'saved-photo-set',elementCategory:'characters'}]}};
const moodIds=new Set(['dream-blur','90s-cinema','custom']);
const params=values=>({get:name=>values[name]??null});

test('saved Character metadata is explicit, not visual guesswork',()=>{
  assert.equal(usesSavedCharacter(dream.settings),true);
  assert.equal(usesSavedCharacter(ref.settings),true);
  assert.equal(usesSavedCharacter(plain.settings),false);
  assert.equal(usesSavedCharacter({referenceRoles:[{elementId:'abc',elementCategory:'fabrics'}]}),false);
  assert.equal(usesSavedCharacter({referenceRoles:[{role:'identity'}]}),false);
});
test('Mood, model and Character combine accurately on cached saved jobs',()=>{
  assert.equal(matchesImageHistoryFilters(dream,{mood:'dream-blur',model:'Seedream 5.5',character:'saved'}),true);
  assert.equal(matchesImageHistoryFilters(dream,{mood:'dream-blur',model:'Seedream 5 Pro',character:'saved'}),false);
  assert.equal(matchesImageHistoryFilters(plain,{mood:'none',character:'none',model:'Seedream 5 Pro'}),true);
  assert.equal(matchesImageHistoryFilters(ref,{character:'saved',mood:'dream-blur'}),true);
  assert.equal(matchesImageHistoryFilters({settings:{type:'video',moodId:'dream-blur'}},{mood:'dream-blur'}),false);
  assert.equal(hasImageHistoryFilter({mood:'',model:'',character:''}),false);
  assert.equal(hasImageHistoryFilter({model:'Seedream 5.5'}),true);
});
test('backend returns only matching saved image rows before LIMIT 21',()=>{
  const f=imageGalleryHistoryQuery(params({gallery:'image',mood:'dream-blur',model:'Seedream 5.5',character:'saved'}),moodIds);
  assert.match(f.where,/json_extract\(params,'\$\.type'\)='image'/);
  assert.match(f.where,/json_extract\(params,'\$\.moodId'\)/);
  assert.match(f.where,/json_each\(params,'\$\.referenceRoles'\)/);
  assert.deepEqual(f.args,['dream-blur','Seedream 5.5']);
  assert.equal(imageGalleryHistoryQuery(params({}),moodIds).where,'');
  assert.equal(imageGalleryHistoryQuery(params({gallery:'image'}),moodIds).args.length,0);
  assert.throws(()=>imageGalleryHistoryQuery(params({gallery:'image',model:"' OR 1=1 --"}),moodIds),/Unknown gallery model/);
  assert.throws(()=>imageGalleryHistoryQuery(params({gallery:'image',mood:'made-up'}),moodIds),/Unknown gallery Mood/);
  assert.throws(()=>imageGalleryHistoryQuery(params({gallery:'image',character:'unknown'}),moodIds),/Unknown gallery Character/);
  for(const label of IMAGE_HISTORY_MODEL_LABELS)assert.ok(HISTORY_IMAGE_MODEL_LABELS.has(label),label+' is allowed server-side');
});
test('filter control is one slider icon with accessible accordion choices, not native selects',()=>{
  assert.match(html,/<details id="image-gallery-filters" class="image-gallery-filters">/);
  assert.match(html,/<summary class="text-button" aria-label="Filter image generations"/);
  for(const id of ['history-filter-mood-trigger','history-filter-model-trigger','history-filter-character-trigger','image-gallery-filter-clear']){
    assert.ok(html.includes('id="'+id+'"'));
  }
  assert.doesNotMatch(html,/id="history-filter-(mood|model|character)"/);
  assert.match(js,/galleryFilterChoices=/);
  assert.match(js,/setGalleryFilterSection\(which,open\)/);
  assert.match(js,/if\(tool==='image'&&hasGalleryFilters\(\)\)return matchesImageHistoryFilters\(job,imageHistoryFilterState\(\)\)/);
  assert.match(css,/#image-gallery-filters \.gallery-filter-choice/);
  assert.match(css,/#image-gallery-filters \.gallery-filter-options\[hidden\]/);
  assert.match(inspirationCSS,/grid-template-columns:minmax\(148px,1fr\) 54px 62px 74px 34px 12px 34px/);
});
test('filtered history requests use server metadata, avoiding the old empty-page flashing loop',()=>{
  assert.match(js,/q\.set\('gallery','image'\)/);
  assert.match(js,/if\(historyMoodFilter\)q\.set\('mood',historyMoodFilter\)/);
  assert.match(js,/if\(historyModelFilter\)q\.set\('model',historyModelFilter\)/);
  assert.match(js,/if\(historyCharacterFilter\)q\.set\('character',historyCharacterFilter\)/);
  assert.match(js,/if\(retainOld\)\{clearRenderedHistory\(\);renderPendingImageCards\(\);\}/);
  assert.match(js,/if\(append&&next\)\{q\.set\('before',next\.before\);q\.set\('afterId',next\.afterId\);\}/);
  // The current approved loading treatment retains the button footprint and blocks duplicate taps.
  assert.match(css,/#more\.image-gallery-more\[aria-busy='true'\]\{\s*visibility:visible;opacity:\.6;pointer-events:none\s*\}/);
  assert.match(js,/more\.disabled=historyLoading/);
  assert.match(worker,/galleryFilter=imageGalleryHistoryQuery\(url\.searchParams,IMAGE_MOOD_IDS\)/);
});

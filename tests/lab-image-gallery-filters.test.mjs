import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {matchesImageHistoryFilters,usesSavedCharacter,hasImageHistoryFilter,IMAGE_HISTORY_MODEL_LABELS} from '../lab/image-history-filters.js';

const html=readFileSync(new URL('../lab/studio.html',import.meta.url),'utf8');
const js=readFileSync(new URL('../lab/lab.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../lab/image-studio.css',import.meta.url),'utf8');
const inspirationCSS=readFileSync(new URL('../lab/image-moods-return.css',import.meta.url),'utf8');

const dream={settings:{type:'image',engine:'seedream55',model:'bytedance/seedream-5.5/text-to-image',moodId:'dream-blur',characterId:'abc-123'}};
const plain={settings:{type:'image',engine:'seedream',model:'bytedance/seedream-5.0-pro/text-to-image'}};
const ref={settings:{type:'image',engine:'seedream55',moodId:'dream-blur',referenceRoles:[{elementId:'saved-photo-set',elementCategory:'characters'}]}};

test('filter category derives only from saved character ID or Character element metadata',()=>{
  assert.equal(usesSavedCharacter(dream.settings),true);
  assert.equal(usesSavedCharacter(ref.settings),true);
  assert.equal(usesSavedCharacter(plain.settings),false);
  assert.equal(usesSavedCharacter({referenceRoles:[{elementId:'abc',elementCategory:'fabrics'}]}),false);
  assert.equal(usesSavedCharacter({referenceRoles:[{role:'identity'}]}),false);
});
test('Mood and Model and Character combine with AND, with no generated image inspection',()=>{
  assert.equal(matchesImageHistoryFilters(dream,{mood:'dream-blur',model:'Seedream 5.5',character:'saved'}),true);
  assert.equal(matchesImageHistoryFilters(dream,{mood:'dream-blur',model:'Seedream 5 Pro',character:'saved'}),false);
  assert.equal(matchesImageHistoryFilters(plain,{mood:'none',character:'none',model:'Seedream 5 Pro'}),true);
  assert.equal(matchesImageHistoryFilters(plain,{mood:'dream-blur'}),false);
  assert.equal(matchesImageHistoryFilters(ref,{character:'saved',mood:'dream-blur'}),true);
  assert.equal(matchesImageHistoryFilters({settings:{type:'video',moodId:'dream-blur'}},{mood:'dream-blur'}),false);
  assert.equal(hasImageHistoryFilter({mood:'',model:'',character:''}),false);
  assert.equal(hasImageHistoryFilter({model:'Seedream 5.5'}),true);
  assert.ok(IMAGE_HISTORY_MODEL_LABELS.includes('Seedream 5.5'));
});
test('Gallery has a compact accessible icon button, three selects and reset in one menu',()=>{
  assert.match(html,/<details id="image-gallery-filters" class="image-gallery-filters">/);
  assert.match(html,/<summary class="text-button" aria-label="Filter image generations"/);
  for(const id of ['history-filter-mood','history-filter-model','history-filter-character','image-gallery-filter-clear'])assert.ok(html.includes('id="'+id+'"'));
  assert.doesNotMatch(html,/id="history-mood-filter"/);
  assert.match(js,/for\(const el of \[historyFilterMood,historyFilterModel,historyFilterCharacter\]\)el.addEventListener\('change',applyGalleryFilters\)/);
  assert.match(js,/if\(tool==='image'&&hasGalleryFilters\(\)\)return matchesImageHistoryFilters\(job,imageHistoryFilterState\(\)\)/);
  assert.match(css,/#image-gallery-filters\.is-filtered>summary/);
  assert.match(inspirationCSS,/grid-template-columns:minmax\(148px,1fr\) 54px 62px 74px 34px 12px 34px/);
});

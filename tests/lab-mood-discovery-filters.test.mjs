import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {MOODS} from '../lab/moods.js';
import {MOOD_DISCOVERY_GROUPS,moodDiscoveryGroup,moodDiscoveryKind,moodDiscoveryDisclosure}
  from '../lab/mood-discovery-taxonomy.js';
const read=path=>readFileSync(new URL('../lab/'+path,import.meta.url),'utf8');

test('Mood Atlas classifies all 18 existing Moods without changing their backend categories',()=>{
  const html=read('moods.html');
  const ids=[...html.matchAll(/class="mc-look-card"[^>]*data-mood-id="([^"]+)"/g)].map(m=>m[1]);
  assert.deepEqual(MOOD_DISCOVERY_GROUPS,['All','Transformations','Photography','Cinema','Fashion']);
  assert.equal(ids.length,18);
  assert.equal(new Set(ids).size,18);
  assert.equal(MOODS.length,18);
  assert.deepEqual(new Set(ids),new Set(MOODS.map(m=>m.id)));
  const counts={Photography:0,Cinema:0,Fashion:0,Transformations:0};
  for(const mood of MOODS){
    const group=moodDiscoveryGroup(mood.id);
    assert.ok(group in counts,'valid discovery category for '+mood.id);
    counts[group]++;
    assert.ok(moodDiscoveryDisclosure(mood.id).length>25);
    assert.ok(['Photo treatment','Creative transformation'].includes(moodDiscoveryKind(mood.id)));
  }
  assert.deepEqual(counts,{Photography:6,Cinema:4,Fashion:2,Transformations:6});
  assert.equal(moodDiscoveryGroup('fallen-angel'),'Transformations');
  assert.equal(moodDiscoveryGroup('synthetic-romance'),'Transformations');
  assert.equal(moodDiscoveryKind('berlin-rave'),'Creative transformation');
  assert.match(moodDiscoveryDisclosure('fisheye-2000'),/higher intensity.*surroundings/);
  assert.match(html,/mood-atlas-filters\.css\?v=20261121-groups1/);
  assert.match(html,/mood-atlas-filters\.js\?v=20261121-groups1/);
});

test('Mood filtering keeps original gallery cards and direct Mood interactions',()=>{
  const js=read('mood-atlas-filters.js');
  const css=read('mood-atlas-filters.css');
  const explore=read('explore-moods.js');
  const moods=read('moods.js');
  const studio=read('studio.html');
  assert.match(js,/originalCards=\[\.\.\.grid\.querySelectorAll/);
  assert.match(js,/if\(originalCards\.length===18&&knownIds\.size===18/);
  assert.match(js,/grid\.append\(\.\.\.ordered,\.\.\.rest\)/);
  assert.match(js,/card\.hidden=!visible\.includes\(card\)/);
  assert.match(js,/a\.dataset\.moodId==='fallen-angel'/);
  assert.match(js,/choose\('All'\)/);
  assert.match(js,/originalNumbers\.get\(card\)/);
  assert.match(js,/String\(index\+1\)\.padStart\(2,'0'\)/);
  assert.doesNotMatch(js,/\.click\(|\.submit\(|fetch\(|\/api\//);
  assert.match(explore,/card\.onclick=\(\)=>showMood\(selected\)/);
  assert.match(css,/\.mc-look-card\[hidden\]\{display:none!important\}/);
  assert.match(css,/position:absolute;top:10px;right:10px/);
  assert.match(moods,/\[\.\.\.MOOD_DISCOVERY_GROUPS,'My Moods'\]/);
  assert.match(moods,/moodDiscoveryGroup\(mood\.id\)/);
  assert.match(moods,/nightFlashFinishCard\.hidden=!getOwner\(\)\|\|!\['All','Photography'\]/);
  assert.match(studio,/moods\.css\?v=[^"]+moodFilters=20261121v1/);
  assert.match(studio,/lab\.js\?v=20261121-moodfilters1/);
  assert.match(read('lab.js'),/moods\.js\?[^']+moodFilters=20261121v1/);
});

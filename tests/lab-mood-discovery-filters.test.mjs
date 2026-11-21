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
  assert.match(html,/mood-atlas-filters\.css\?v=20261121-clean-covers1/);
  assert.match(html,/mood-atlas-filters\.js\?v=20261121-clean-covers1/);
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
  assert.doesNotMatch(js,/mc-mood-effect-label|append\(label\)/,'Artwork has no added PHOTO or TRANSFORM overlay');
  assert.doesNotMatch(css,/mc-mood-effect-label/,'No overlay styles for public Mood Atlas');
  assert.doesNotMatch(moods,/moods-kind|kind\.textContent/,'No overlay badges in the Image composer Mood cards');
  assert.doesNotMatch(read('moods.css'),/moods-kind/,'Composer thumbnails remain unobstructed');
  assert.match(moods,/\[\.\.\.MOOD_DISCOVERY_GROUPS,'My Moods'\]/);
  assert.match(moods,/moodDiscoveryGroup\(mood\.id\)/);
  assert.match(moods,/nightFlashFinishCard\.hidden=!getOwner\(\)\|\|!\['All','Photography'\]/);
  assert.match(studio,/moods\.css\?v=[^"]+moodFilters=20261121-no-badges1/);
  assert.match(studio,/lab\.js\?v=20261121-moodfilters-clean1/);
  assert.match(read('lab.js'),/moods\.js\?[^']+moodFilters=20261121-no-badges1/);
});


test('Mood Atlas removes redundant collection strip and uses a white Try a Mood CTA',()=>{
  const html=read('moods.html');
  const css=read('explore-moods-editorial.css');
  assert.doesNotMatch(html,/class="mc-discovery-bar"/,'no duplicate editorial strip on any viewport');
  assert.doesNotMatch(html,/01 \/ THE MOOD ATLAS|SELECT AN ATMOSPHERE · MAKE IT YOURS/);
  assert.match(html,/class="mc-explore-collection" id="mood-collection"/);
  assert.match(html,/href="#mood-collection">Try a Mood<\/a>/,'CTA still scrolls to the gallery');
  assert.match(html,/explore-moods-editorial\.css\?v=20261121-white-cta-no-strip1/,'CSS cache is refreshed');
  assert.match(css,/\.mc-explore-page \.mc-discovery-actions a:first-child\{\s*color:#101112;background:#f5f5f2;border-color:#f5f5f2/,'CTA is neutral white');
  assert.match(css,/\.mc-explore-page \.mc-overline \.mc-signal\{[\s\S]*?background:#f5f5f2/,'hero accent is white');
  assert.match(html,/mood-atlas-filters\.js\?v=20261121-clean-covers1/,'new filters remain');
});

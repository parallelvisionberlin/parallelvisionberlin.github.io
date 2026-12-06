import {PUBLIC_DOLL_IDS} from '../lab/doll-universe-draft.js';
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
  assert.equal(MOODS.length,18+PUBLIC_DOLL_IDS.length);
  assert.deepEqual(new Set([...ids,...PUBLIC_DOLL_IDS]),new Set(MOODS.map(m=>m.id)));
  const counts={Photography:0,Cinema:0,Fashion:0,Transformations:0};
  for(const mood of MOODS){
    const group=moodDiscoveryGroup(mood.id);
    assert.ok(group in counts,'valid discovery category for '+mood.id);
    counts[group]++;
    assert.ok(moodDiscoveryDisclosure(mood.id).length>25);
    assert.ok(['Photo treatment','Creative transformation'].includes(moodDiscoveryKind(mood.id)));
  }
  assert.deepEqual(counts,{Photography:6,Cinema:4,Fashion:2,Transformations:6+PUBLIC_DOLL_IDS.length});
  assert.equal(moodDiscoveryGroup('fallen-angel'),'Transformations');
  assert.equal(moodDiscoveryGroup('synthetic-romance'),'Transformations');
  assert.equal(moodDiscoveryKind('berlin-rave'),'Creative transformation');
  assert.match(moodDiscoveryDisclosure('fisheye-2000'),/higher intensity.*surroundings/);
  assert.match(html,/mood-atlas-filters\.css\?v=20261121-stable-first-paint1/);
  assert.match(html,/mood-atlas-filters\.js\?v=20261121-stable-first-paint1/);
});

test('Mood filtering keeps original gallery cards and direct Mood interactions',()=>{
  const js=read('mood-atlas-filters.js');
  const css=read('mood-atlas-filters.css');
  const explore=read('explore-moods.js');
  const moods=read('moods.js');
  const studio=read('studio.html');
  assert.match(js,/originalCards=\[\.\.\.grid\.querySelectorAll/);
  assert.match(js,/if\(originalCards\.length===18&&knownIds\.size===18&&/);
  assert.match(js,/grid\.append\(\.\.\.ordered,\.\.\.rest\)/);
  assert.match(js,/card\.hidden=!visible\.includes\(card\)/);
  assert.match(js,/a\.dataset\.moodId==='fallen-angel'/);
  assert.match(js,/choose\('All',true\)/);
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
  assert.match(html,/mood-atlas-filters\.js\?v=20261121-stable-first-paint1/,'new filters remain');
});

test('Mood family navigation is an editorial gallery row, and selection changes only its hero',()=>{
  const html=read('moods.html');
  const css=read('mood-atlas-filters.css');
  const filters=read('mood-atlas-filters.js');
  const hero=read('explore-moods-hero.js');
  assert.match(css,/font:600 13px\/1\.15/,'labels are no longer thin');
  assert.match(css,/text-shadow:0 0 12px rgba\(231,255,234,\.55\)/,'subtle hover glow');
  assert.match(css,/border-bottom:1px solid rgba\(248,248,248,\.16\)/,'navigation integrated into collection');
  assert.match(filters,/window\.dispatchEvent\(new CustomEvent\('pv-mood-group-change'/);
  assert.match(hero,/window\.addEventListener\('pv-mood-group-change'/);
  assert.match(hero,/Transformations:\['dreamcore-train'/);
  assert.match(hero,/Photography:\['pool-memory'/);
  assert.match(hero,/Cinema:\['90s-cinema'/);
  assert.match(hero,/Fashion:\['white-suit'/);
  assert.match(hero,/category==='All'/,'All retains original slideshow');
  assert.match(hero,/changeToken/,'out-of-order transitions must not overwrite selection');
  assert.match(hero,/controls\.hidden=next!=='All'/,'no pause control on static categories');
  assert.match(hero,/prefers-reduced-motion: reduce/,'keeps accessible motion preference');
  assert.match(html,/explore-moods-hero\.js\?v=20261121-category-hero1/);
  assert.match(html,/mood-atlas-filters\.js\?v=20261121-stable-first-paint1/);
  assert.match(html,/mood-atlas-filters\.css\?v=20261121-stable-first-paint1/);
  assert.doesNotMatch(filters,/fetch\(|submit|\/api\//);
  assert.match(read('explore-moods.js'),/card\.onclick=\(\)=>showMood\(selected\)/,
    'Mood card still opens the existing editor');
});

test('Mood Atlas moves the first card captions above the desktop fold without changing thumbnails',()=>{
  const html=read('moods.html');
  const css=read('mood-atlas-filters.css');
  const original=read('explore-moods-editorial.css');
  assert.match(css,/min-height:56px;box-sizing:border-box;max-width:100%/);
  assert.match(css,/padding:9px 0 5px;margin:0 0 6px/);
  assert.match(css,/@media\(min-width:1101px\)\{/);
  assert.match(css,/height:clamp\(296px,calc\(23vw - 38px\),326px\)/);
  assert.match(css,/padding-top:clamp\(22px,2vw,32px\)/);
  assert.match(css,/margin-top:14px/);
  assert.match(css,/margin-top:12px;margin-bottom:13px/);
  assert.match(original,/\.mc-explore-page \.mc-look-photo\{\s*position:relative;inset:auto;aspect-ratio:1/,
    'square photography stays at the approved size');
  assert.match(original,/\.mc-explore-page \.mc-look-card \.mc-look-copy\{\s*position:static/,
    'captions remain below, not overlaid on the artwork');
  assert.match(html,/mood-atlas-filters\.css\?v=20261121-stable-first-paint1/);
});

test('Mood filters reserve their space in initial HTML and never shift cards on hydration',()=>{
  const html=read('moods.html');
  const js=read('mood-atlas-filters.js');
  const css=read('mood-atlas-filters.css');
  const nav=html.match(/<nav class="mc-mood-family-filters"[\s\S]*?<\/nav>/)?.[0];
  assert.ok(nav,'navigation is present in initial HTML instead of inserted asynchronously');
  assert.ok(html.indexOf('class="mc-mood-family-filters"')<html.indexOf('id="mc-look-grid"'),
    'the gallery has its category-row space from the first paint');
  assert.equal((nav.match(/data-mood-family=/g)||[]).length,5);
  for(const name of MOOD_DISCOVERY_GROUPS)
    assert.match(nav,new RegExp('data-mood-family="'+name+'"'));
  assert.match(nav,/data-mood-family="All" aria-pressed="true"/);
  assert.match(nav,/class="mc-mood-family-count" role="status" aria-live="polite">18 Moods/);
  assert.match(js,/collection\?\.querySelector\(':scope > \.mc-mood-family-filters'\)/);
  assert.doesNotMatch(js,/document\.createElement\('nav'\)|collection\.insertBefore\(nav,grid\)|nav\.insertBefore\(/,
    'do not inject an entire category row after render');
  assert.match(js,/if\(!initial\)grid\.append\(\.\.\.ordered,\.\.\.rest\)/,
    'only reorder after a real user filter change');
  assert.match(js,/choose\('All',true\)/,'first paint must keep source DOM order');
  assert.match(css,/min-height:56px;box-sizing:border-box/);
  assert.match(html,/mood-atlas-filters\.js\?v=20261121-stable-first-paint1/);
  assert.match(html,/mood-atlas-filters\.css\?v=20261121-stable-first-paint1/);
});

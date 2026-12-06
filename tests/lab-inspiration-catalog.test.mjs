import {PUBLIC_DOLL_IDS} from '../lab/doll-universe-draft.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {EXPLORE_MOOD_CARDS,INSPIRATION_SCENES,explorePhotoPreview,inspirationCatalogMoodId,inspirationSceneReference,resolveInspirationSceneReference} from '../lab/inspiration-catalog-data.js';
import {INSPIRATION_FILTERS,inspirationCategories} from '../lab/inspiration-filter-groups.js';
import {PUBLISHED_INSPIRATION_SCENE_IDS,INSPIRATION_REVIEW_NOTES,EXPLORE_INSPIRATION_LAYOUT} from '../lab/inspiration-approved-cards.js';

const read=path=>readFileSync(new URL('../lab/'+path,import.meta.url),'utf8');

test('Image Inspiration expands original eight cards without modifying Moods',()=>{
  const html=read('studio.html');
  const catalog=read('inspiration-catalog.js');
  const auth=read('lab.js');
  const guest=read('studio-guest-image.js');
  assert.equal((html.match(/data-guest-mood="/g)||[]).length,8);
  assert.equal((html.match(/data-welcome-mood="/g)||[]).length,8);
  assert.equal(INSPIRATION_SCENES.length,49);
  assert.match(read('inspiration-carousel.js'),/import '.\/inspiration-catalog\.js/);
  assert.match(catalog,/\.inspiration-carousel-shell/);
  assert.match(catalog,/inspiration-view-all/);
  assert.match(catalog,/showModal\(\)/);
  assert.match(catalog,/inspiration-catalog-data\.js/);
  assert.match(auth,/window\.addEventListener\('pv-inspiration-concept'/);
  assert.match(guest,/window\.addEventListener\('pv-inspiration-concept'/);
  assert.match(auth,/moodUI\.clear\(true\)/);
  assert.match(auth,/inspirationMoodId=null/);
  assert.match(auth,/scene\.applied=true/);
  assert.match(guest,/storeDraft\(\)/);
  assert.doesNotMatch(catalog,/\/api\/|fetch\(|submitImage|createGeneration/);
});

test('catalog has 49 unique scene concepts, eight categories, valid covers and editable photographic prompts',()=>{
  const ids=new Set(),names=new Set(),categories=new Set();
  for(const scene of INSPIRATION_SCENES){
    assert.ok(!ids.has(scene.id),'duplicate id '+scene.id);
    assert.ok(!names.has(scene.title),'duplicate name '+scene.title);
    ids.add(scene.id);names.add(scene.title);categories.add(scene.category);
    assert.ok(scene.prompt.length>110&&scene.prompt.length<=5000,scene.title+' prompt length');
    if(scene.id==='midnight-heat'){
      assert.ok(scene.cover.startsWith('https://v3b.fal.media/'),'owner reference is a separately hosted exact photograph');
      assert.equal(scene.sceneReference,scene.cover);
    }else if(scene.id==='eros-lingerie'){
      assert.equal(new URL(scene.cover).origin,'https://d2ol7oe51mr4n9.cloudfront.net','preserve the approved EROS hosted cover');
    }else{
      assert.ok(scene.cover.startsWith('./'),'asset stays on PV LAB origin');
      assert.ok(existsSync(new URL('../lab/'+scene.cover.slice(2),import.meta.url)),'missing preview '+scene.cover);
    }
  }
  assert.deepEqual([...categories].sort(),['Cinema','After Hours','Fashion','Analog','Street','Future','Intimacy','Atmospheres'].sort());
  const existing=['Dream Blur','Flash Leather','Fisheye 2000','Green Haze'];
  assert.ok(existing.every(name=>!names.has(name)),'original approved cards cannot be duplicated');
});

test('approved road photographs form two coherent cards with five distinct editable shots',()=>{
  const highway=INSPIRATION_SCENES.find(scene=>scene.id==='lost-highway');
  const desert=INSPIRATION_SCENES.find(scene=>scene.id==='desert-stop');
  assert.equal(highway.examples.length,3);
  assert.equal(desert.examples.length,2);
  const shots=[...highway.examples,...desert.examples];
  assert.equal(new Set(shots.map(shot=>shot.cover)).size,5);
  assert.equal(new Set(shots.map(shot=>shot.prompt)).size,5);
  for(const card of [highway,desert]){
    assert.equal(card.cover,card.examples[0].cover);
    assert.equal(card.prompt,card.examples[0].prompt);
    for(const shot of card.examples){
      assert.ok(existsSync(new URL('../lab/'+shot.cover.slice(2),import.meta.url)));
      assert.ok(shot.prompt.length<5000);
      assert.match(shot.prompt,/preserve their facial identity/);
      assert.match(shot.prompt,/adults only/);
    }
  }
  assert.ok(highway.examples.every(shot=>/on-camera flash/.test(shot.prompt)));
  assert.ok(desert.examples.every(shot=>/harsh afternoon sunlight/.test(shot.prompt)));
});


test('Inspiration hover frames use verified alternative photographs, not generated or reused card covers',()=>{
  const js=read('inspiration-catalog.js');
  const css=read('inspiration-catalog.css');
  const original=read('studio.html');
  const expected={
    '90s-cinema':'mood-previews/90s-cinema-kitchen.webp',
    'fisheye-2000':'mood-references/fisheye-2000/02-fisheye-flash.webp',
    'hong-kong-nights':'mood-references/hong-kong-nights/plaza-grill.webp',
    dreamcore:'mood-previews/dreamcore-pool-card-20261122.webp',
    '80s-film':'welcome-cards/sun-fade.webp'
  };
  for(const [id,file] of Object.entries(expected)){
    assert.ok(js.includes("'"+id+"':'./"+file+"'"),id+' has a registered hover shot');
    assert.ok(existsSync(new URL('../lab/'+file,import.meta.url)),id+' hover photo must exist');
    assert.ok(!original.includes('src="./'+file+'"'),id+' cover and hover shot must differ');
  }
  for(const id of ['lost-highway','desert-stop']){
    const scene=INSPIRATION_SCENES.find(item=>item.id===id);
    assert.ok(scene.examples.length>1&&scene.examples[0].cover!==scene.examples[1].cover);
  }
  assert.match(js,/item\?\.examples\?\.length>1\?item\.examples\[1\]\.cover/);
  assert.match(js,/button\.addEventListener\('pointerenter'/);
  assert.match(js,/overlay\.addEventListener\('load'/);
  assert.match(js,/button\.dataset\.hoverFrame=nextCover/);
  assert.match(js,/installHoverPreview\(button,cover\)/);
  assert.match(js,/OWNER_ORIGINAL_HOVER_FRAMES/);
  assert.match(js,/raverCard&&highwayCard/);
  assert.match(js,/hover:hover/);
  assert.doesNotMatch(js,/generateImage\(|fetch\(|\/api\//);
  assert.match(css,/pointer:fine/);
  assert.match(css,/\.pv-inspiration-hover-shot\.is-ready/);
  assert.match(css,/not\(\[aria-pressed="true"\]\)/);
  assert.match(css,/transition-delay:\.16s/);
  assert.match(css,/prefers-reduced-motion:reduce/);
});

test('Explore has a stable ranked, composition-aware gallery independent of the carousel',()=>{
  const ids=EXPLORE_INSPIRATION_LAYOUT.map(([id])=>id);
  assert.deepEqual(ids.slice(0,3),['dream-blur','hong-kong-nights','fashion-editorial']);
  assert.equal(new Set(ids).size,ids.length);
  const originals=['dream-blur','90s-cinema','fashion-editorial','fisheye-2000','chrome-couture','hong-kong-nights','dreamcore','80s-film'];
  assert.deepEqual(new Set(ids),new Set([...originals,...PUBLISHED_INSPIRATION_SCENE_IDS,...EXPLORE_MOOD_CARDS.map(card=>card.id)]));
  const shapes=new Set(EXPLORE_INSPIRATION_LAYOUT.map(([,w,h])=>Math.sign(w-h)));
  assert.deepEqual(shapes,new Set([-1,0,1]));
  const css=read('inspiration-catalog.css');
  assert.match(css,/overflow-x:hidden;overflow-y:scroll/);
  assert.match(css,/catalog-top\{position:sticky/);
});

test('Inspiration cards do not expose native hover titles, while keeping screen-reader labels',()=>{
  const html=read('studio.html');
  const catalog=read('inspiration-catalog.js');
  const chrome=[...html.matchAll(/<button\b[^>]*data-(?:guest|welcome)-mood="chrome-couture"[^>]*>/g)].map(m=>m[0]);
  assert.equal(chrome.length,2,'Public and signed-in Chrome Couture cards exist');
  for(const card of chrome){
    assert.doesNotMatch(card,/\btitle=/,'No browser tooltip on the card');
    assert.match(card,/\baria-label=/,'Screen reader name remains');
  }
  assert.doesNotMatch(catalog,/button\.title\s*=/,'Dynamic Inspiration cards have no browser-native titles');
  assert.match(catalog,/button\.setAttribute\('aria-label'/,'Dynamic cards keep accessible names');
});


test('Inspiration visual families classify every existing card without duplicating presets',()=>{
  assert.deepEqual(INSPIRATION_FILTERS,[
    'All','Fashion','Film & Analog','After Hours','Street','Future','Intimacy','Atmospheres'
  ]);
  const originalIds=['dream-blur','90s-cinema','fashion-editorial','fisheye-2000',
    'chrome-couture','hong-kong-nights','dreamcore','80s-film'];
  const all=[...originalIds.map(id=>({id,original:true})),...INSPIRATION_SCENES];
  assert.equal(all.length,57);
  const count=Object.fromEntries(INSPIRATION_FILTERS.slice(1).map(name=>[name,0]));
  for(const item of all){
    const tags=inspirationCategories(item);
    assert.ok(tags.length>=1&&tags.length<=3,'valid groups for '+item.id);
    assert.equal(new Set(tags).size,tags.length,'no duplicated tags for '+item.id);
    assert.ok(tags.every(tag=>INSPIRATION_FILTERS.includes(tag)&&tag!=='All'),
      'known filter group for '+item.id);
    count[tags[0]]++;
  }
  assert.deepEqual(count,{
    Fashion:8,'Film & Analog':14,'After Hours':8,Street:7,
    Future:6,Intimacy:7,Atmospheres:7
  });
  assert.ok(inspirationCategories({id:'eros-lingerie',category:'Intimacy'}).includes('Fashion'));
  assert.ok(inspirationCategories({id:'chrome-couture',original:true}).includes('Future'));
  assert.ok(inspirationCategories({id:'tokyo-4am',category:'After Hours'}).includes('Street'));
});

test('Image hero has no floating filter menu; Explore all keeps functional categories',()=>{
  const js=read('inspiration-catalog.js');
  const css=read('inspiration-catalog.css');
  const html=read('studio.html');
  const carousel=read('inspiration-carousel.js');
  assert.doesNotMatch(js,/pv-inspiration-quick-filters|filterRail|showCategory\(/);
  assert.doesNotMatch(css,/pv-inspiration-quick-filters|top:-39px;left:clamp/);
  assert.match(js,/viewAll\.textContent='Explore all'/);
  assert.match(js,/viewAll\.addEventListener\('click',openAll\)/);
  assert.match(js,/filters\.className='pv-inspiration-catalog-filters'/);
  assert.match(js,/for\(const name of categories\)/);
  assert.match(js,/category!=='All'&&!inspirationCategories\(item\)\.includes\(category\)/);
  assert.match(js,/button\.onclick=\(\)=>\{category=name;render\(\);resetCatalogScroll\(\);\}/);
  assert.match(js,/new CustomEvent\('pv-inspiration-original',\{detail\}\)/);
  assert.match(js,/showSelectionError\(\)/);
  assert.match(js,/top\.append\(header,filters,status\);dialog\.append\(top,scroller\)/);
  assert.match(js,/for\(const item of sorted\.slice\(0,7\)\)/);
  assert.match(js,/installHoverPreview\(button,cover\)/);
  assert.match(css,/\.inspiration-carousel-shell \.pv-inspiration-view-all\{/);
  assert.match(html,/inspiration-carousel\.js\?v=20261122-dreamcore-cover1/);
  assert.match(carousel,/inspiration-catalog\.js\?v=20261122-dreamcore-cover1/);
  assert.match(js,/inspiration-catalog\.css\?v=20261122-touch-audit1/);
  assert.doesNotMatch(js,/submitImage|generateImage|createGeneration|createCheckout|\/api\//);
});

test('Explore all hides misleading photo/title pairs while preserving every original recipe',()=>{
  const catalog=read('inspiration-catalog.js');
  const carousel=read('inspiration-carousel.js');
  const originalIds=['dream-blur','90s-cinema','fashion-editorial','fisheye-2000',
    'chrome-couture','hong-kong-nights','dreamcore','80s-film'];
  const approved=new Set(PUBLISHED_INSPIRATION_SCENE_IDS);
  assert.equal(approved.size,14,'14 approved supplemental concepts, no duplication');
  assert.equal(INSPIRATION_SCENES.length,49,'do not remove or rewrite any draft prompt');
  assert.ok(PUBLISHED_INSPIRATION_SCENE_IDS.every(id=>INSPIRATION_SCENES.some(item=>item.id===id)),
    'every published concept exists with its original direction');
  const published=[...originalIds.map(id=>({id,original:true})),
    ...INSPIRATION_SCENES.filter(item=>approved.has(item.id)),...EXPLORE_MOOD_CARDS];
  assert.equal(published.length,31+PUBLIC_DOLL_IDS.length,'eight featured looks, fourteen reviewed concepts and nine more public Moods');
  const covers=published.filter(item=>!item.original).map(item=>item.cover);
  assert.equal(new Set(covers).size,covers.length,'no repeated primary image among reviewed concepts');
  const categorySizes=new Map(INSPIRATION_FILTERS.slice(1).map(name=>[name,0]));
  for(const item of published)
    for(const category of inspirationCategories(item))
      categorySizes.set(category,categorySizes.get(category)+1);
  assert.ok([...categorySizes.values()].every(count=>count>=2),
    'Every category retains multiple real cards');
  for(const id of ['tokyo-4am','red-room','velvet-corridor','hotel-balcony','night-drive',
    'dressing-room','brutalist-runway','early-morning-city','blue-hour','golden-dust',
    'cloud-line','mexico-heights','hiroshima-room','private-cinema','berlin-2063']){
    assert.ok(INSPIRATION_REVIEW_NOTES[id],'document the mismatch for '+id);
    assert.ok(!approved.has(id),'do not publish misleading cover for '+id);
  }
  assert.match(catalog,/publishedSceneIds\.has\(item\.id\)/);
  assert.match(catalog,/PUBLISHED_INSPIRATION_SCENE_IDS/);
  assert.match(catalog,/sorted\.slice\(0,7\)/,'keep the existing carousel order');
  assert.match(catalog,/midnightCard/,'include the new card without displacing existing featured entries');
  assert.ok(INSPIRATION_SCENES.slice().sort((a,b)=>{
    const priority=['lost-highway','desert-stop','raver','eros-lingerie',
      'hotel-intimacy','post-human','desert-sculptures'];
    const rank=id=>{const at=priority.indexOf(id);return at<0?100:at;};
    return rank(a.id)-rank(b.id);
  }).slice(0,7).every(item=>approved.has(item.id)),
  'every existing featured concept remains in the curated gallery');
  assert.match(carousel,/inspiration-catalog\.js\?v=20261122-dreamcore-cover1/);
  assert.match(read('studio.html'),/inspiration-carousel\.js\?v=20261122-dreamcore-cover1/);
  assert.doesNotMatch(catalog,/fetch\(|\/api\/|submitImage|createGeneration/);
});

test('Dreamcore uses the supplied train cover and pool hover in both frontend Image cards',()=>{
  const html=read('studio.html');
  const catalog=read('inspiration-catalog.js');
  const cover='mood-previews/dreamcore-train-card-20261122.webp';
  const hover='mood-previews/dreamcore-pool-card-20261122.webp';
  for(const kind of ['guest','welcome']){
    const card=html.match(new RegExp('<button[^>]*data-'+kind+'-mood="dreamcore"[^>]*>[\\s\\S]*?<\\/button>'))?.[0];
    assert.ok(card,'Dreamcore '+kind+' card still exists');
    assert.ok(card.includes('src="./'+cover+'"'),'supplied train is the cover');
    assert.ok(card.includes('Dreamcore'),'renamed from Cloud Spa');
    assert.ok(card.includes('Choose Dreamcore'),'accessible selection remains Dreamcore');
  }
  assert.ok(catalog.includes("'dreamcore':'./"+hover+"'"));
  assert.ok(existsSync(new URL('../lab/'+cover,import.meta.url)));
  assert.ok(existsSync(new URL('../lab/'+hover,import.meta.url)));
  assert.doesNotMatch(html,/Choose Cloud Spa|>Cloud Spa</);
});

test('Dreamcore pool preview retains the approved native source and delivery bytes',()=>{
  assert.equal(explorePhotoPreview('./mood-previews/dreamcore-pool-card-20261122.webp'),'./mood-previews/dreamcore-pool-card-20261122.webp?v=20261205-native1');
  assert.match(read('studio.html'),/inspiration-carousel\.js\?[^"']*dreamcorePool=20261205-native1/);
  assert.match(read('inspiration-carousel.js'),/inspiration-catalog\.js\?[^"']*dreamcorePool=20261205-native1/);
  assert.match(read('inspiration-catalog.js'),/inspiration-catalog-data\.js\?[^"']*dreamcorePool=20261205-native1/);
  const digest=path=>createHash('sha256').update(readFileSync(new URL('../lab/'+path,import.meta.url))).digest('hex');
  assert.equal(digest('mood-bank/2026-10-11/dreamcore/originals/dreamcore-hallo.png'),'8482920b5a5548c131c08ceff071373e1e9b9049ccbcf4fe55403a86e9b5a446');
  assert.equal(digest('mood-previews/dreamcore-pool-card-20261122.webp'),'cdcff1fded11184c18e4382510488a6d312bad5a5d23ba4f82d835bf9e143ff7');
});


test('MIDNIGHT HEAT is a visible, removable scene attachment and never a Mood',()=>{
  const scene=INSPIRATION_SCENES.find(x=>x.id==='midnight-heat');
  assert.ok(scene&&scene.sceneReference===scene.cover);
  assert.ok(PUBLISHED_INSPIRATION_SCENE_IDS.includes(scene.id));
  const catalog=read('inspiration-catalog.js');
  const auth=read('lab.js');
  const guest=read('studio-guest-image.js');
  assert.match(catalog,/sceneReference:item.sceneReference\|\|null/);
  assert.match(auth,/async function attachCuratedSceneReference/);
  assert.match(auth,/item.inspirationSceneId=scene.id/);
  assert.match(auth,/imageReferenceMode='references'/);
  assert.match(auth,/marker.textContent=ref.inspirationSceneId\?'SCENE'/);
  assert.match(auth,/references.push\(item\)/);
  assert.match(auth,/if\(target.inspirationSceneId\)/);
  assert.match(auth,/scene-reference-pending/);
  assert.match(guest,/guestScene=typeof scene.sceneReference/);
  assert.match(guest,/guestScene=null;drawPhotos\(\);storeDraft\(\)/);
  assert.doesNotMatch(catalog,/submitImage|createGeneration|createCheckout/);
});

test('Soft Pastel uses the matching Moods photograph and selects its real Mood',()=>{
  const pastel=INSPIRATION_SCENES.find(s=>s.id==='soft-pastel-film');
  assert.equal(pastel.title,'Soft Pastel');
  assert.equal(pastel.cover,'./mood-bank/2026-10-11/soft-pastel-film/preview.webp');
  assert.equal(inspirationCatalogMoodId(pastel.id),pastel.id);
  assert.equal(inspirationSceneReference(pastel),null);
  const oldCover='./mood-previews/soft-pastel-film-portrait-f77111b4.webp';
  assert.deepEqual(resolveInspirationSceneReference('soft-focus',oldCover),{id:'soft-focus',sceneReference:oldCover});
  assert.equal(resolveInspirationSceneReference('soft-focus','https://example.invalid/anything'),null);
});

test('every public Mood is represented and each additional card carries its own editable prompt',()=>{
  const publicIds=new Set([...read('moods.html').matchAll(/data-mood-id="([^"]+)"/g)].map(match=>match[1]));
  const galleryIds=EXPLORE_INSPIRATION_LAYOUT.map(([id])=>id);
  assert.equal(publicIds.size,18);
  for(const id of PUBLIC_DOLL_IDS)publicIds.add(id);
  assert.deepEqual(new Set(galleryIds.filter(id=>publicIds.has(id))),publicIds);
  for(const item of EXPLORE_MOOD_CARDS){
    assert.ok(publicIds.has(item.id));
    assert.equal(inspirationCatalogMoodId(item.id),item.id);
    assert.equal(inspirationSceneReference(item),null);
    assert.ok(existsSync(new URL('../lab/'+item.cover,import.meta.url)));
    if(PUBLIC_DOLL_IDS.includes(item.id))assert.equal(item.prompt,'');
    else assert.ok(item.prompt.length>100);
  }
});

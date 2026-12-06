import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {platformLocation} from '../lab/visuals/editorial-directions/platform/catalog.js';
import {wardrobeCollections,wardrobeLooks} from '../lab/editorial-wardrobe-catalog.js';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const html=read('lab/full-editorial.html');
const js=read('lab/full-editorial.js');
const css=read('lab/full-editorial.css');
test('Platform has six distinct original WebPs, a single cover and twelve full-length variations',()=>{
 const {photographs,image,shots}=platformLocation;
 assert.equal(photographs.length,6);
 assert.ok(photographs.some(photo=>photo.src===image));
 const originals=photographs.map(photo=>readFileSync(new URL('../lab/'+photo.src,import.meta.url)));
 assert.ok(originals.every(bytes=>bytes.toString('ascii',8,12)==='WEBP'));
 assert.equal(new Set(originals.map(bytes=>bytes.toString('base64'))).size,6);
 assert.equal(new Set(shots).size,12);
});
test('The thirty wardrobe originals are individually loadable across all five collections',()=>{
 assert.equal(wardrobeLooks.length,30);
 assert.equal(new Set(wardrobeLooks.map(look=>look.id)).size,30);
 assert.equal(new Set(wardrobeLooks.map(look=>look.image)).size,30);
 const collectionIds=wardrobeCollections.map(collection=>collection.id);
 assert.equal(collectionIds.length,5);
 assert.deepEqual(new Set(wardrobeLooks.map(look=>look.family)),new Set(collectionIds));
 for(const look of wardrobeLooks){
  const original=readFileSync(new URL('../lab/'+look.image.slice(2),import.meta.url));
  assert.equal(original.readUInt16BE(0),0xffd8,'Expected original JPEG for '+look.title);
 }
});
test('Full Editorial has the approved hero and real four-step navigation',()=>{
 assert.match(html,/aria-label="Full Editorial Studio"/);
 assert.match(html,/editorial-hero-art[^>]*><img src="\.\/visuals\/character-casting\/bronze-cast03\.webp"/,'Use original bronze casting photograph for the public hero');
 assert.doesNotMatch(html,/d6c51742-8079-4412-a063-25ed134cec95\.png/,'Old flattened composite must not remain in the hero');
 assert.doesNotMatch(html,/src="\.\/visuals\/full-editorial-hero-clean-20261028\.jpg"/,'Old chrome portrait must not render as hero');
 assert.match(css,/PVLAB_ANGULAR_EDITORIAL_20261029/,'Responsive editorial image art direction is present');
 assert.match(html,/class="hero-title-italic">Studio\./);
 assert.match(html,/Create your editorial/);
 assert.match(html,/class="editorial-hero-process"/);
 assert.match(html,/class="editorial-flow-rail"/);
 assert.match(js,/item\.classList\.toggle\('is-current'/);
 assert.match(css,/PVLAB_EDITORIAL_COHERENCE_20261029/);
 assert.match(css,/min-width:278px;min-height:62px/);
 assert.match(read('lab/studios-menu.js'),/pv-studios-editorial-artwork/);
 assert.match(read('lab/studios-menu.css'),/pv-studios-editorial-copy/);
 for(const step of ['model','style','mood','generate','progress','results'])assert.match(html,new RegExp('id="panel-'+step+'"'));
 assert.doesNotMatch(html,/id="editorial-confirm"/);
 assert.match(html,/id="editorial-generate"/);
 assert.match(html,/id="model-files"[^>]+multiple/);
 assert.match(html,/id="outfit-files"[^>]+multiple/);
 assert.match(html,/id="location-files"[^>]+multiple/);
 assert.match(css,/\.editorial-hero-art img/);
 assert.match(css,/@media\(max-width:520px\)/);
});
test('Navigation routes Full Editorial to its own real page, including legacy links',()=>{
 assert.match(read('lab/studios-menu.js'),/url\('full-editorial\.html'\)/);
 assert.match(read('lab/studio.html'),/get\("workflow"\)==="editorial"\)location\.replace\("\.\/full-editorial\.html"/);
 assert.match(read('tests/lab-landing-ui.cjs'),/full-editorial\\\.html\$/);
});
test('Generation is server quoted, confirmed once, and attached to real jobs',()=>{
 assert.match(js,/\/api\/uploads/);
 assert.match(js,/\/api\/quotes/);
 assert.match(js,/\$\('editorial-generate'\)\.addEventListener/,'One visible Generate action submits the displayed bound quote');
 assert.match(js,/frozen\.revision!==revision/,'Changed settings cannot submit an old quote');
 assert.match(js,/\/api\/jobs/);
 assert.match(js,/\/api\/assets\//);
 assert.match(js,/confirm:true/);
 assert.match(js,/Math\.min\(4,remain\)/,'Spicy image batch limit is four');
 assert.match(js,/creditCost/);
 assert.match(js,/Number\(q\.expiresAt\)>Date\.now\(\)/);
 assert.match(js,/Never retry a paid submission/);
 assert.doesNotMatch(js,/fakeResult|sampleResult|mockJob|Math\.random\(\).*job/i);
 assert.match(js,/status==='completed'&&job\.outputId/,'Gallery only shows real completed image jobs');
});
test('Upload inputs, confirmed pricing and private exports remain bounded',()=>{
 assert.match(js,/20\*1024\*1024/);
 assert.match(js,/10-used/,'No more than ten photo references');
 assert.match(js,/model:8/,'Identity accepts 8 character reference photos');
 assert.match(js,/takeModelPhotos\(modelPhoto\)/,'All homepage photos are restored in Identity');
 assert.match(js,/count:1/,'Every art-directed image is quoted individually');
 assert.match(js,/editorialShotPlan/,'Distinct shot prompts and cast references are built for each image');
 assert.match(js,/function crc32/,'ZIP download is made from actual generated assets');
 assert.match(js,/new Blob\(parts,\{type:'application\/zip'\}\)/);
 assert.match(html,/Each photograph receives its own shot direction/);
 assert.match(html,/Only completed PV LAB jobs appear here/);
});

test('Atelier references remain real and the creative steps feed real generation settings',()=>{
 for(const token of ['data-sample-kind="model"','id="wardrobe-browse"','id="model-thumbs"','id="outfit-thumbs"','id="review-model-thumb"','id="review-outfit-thumb"','id="review-location-thumb"'])assert.ok(html.includes(token),token);
 for(const token of ['id="editorial-time"','id="editorial-atmosphere"','id="editorial-palette"','id="direction-summary"'])assert.ok(html.includes(token),token);
 assert.match(js,/async function toggleSample/);
 assert.match(js,/new File\(/);
 assert.match(js,/function updateSeriesSummary/);
 assert.match(js,/selectedDirections=\{location:null,moods:null,material:null\}/);
 assert.match(js,/const moodText=Object\.entries\(selectedDirections\)/);
 assert.match(html,/class="editorial-cast-pinned"/,'Create Character and Upload photos share one pinned casting tile');
 assert.match(html,/id="model-drop" class="editorial-own-cast editorial-cast-upload"/,'Original upload picker remains available');
 assert.match(html,/id="editorial-cast-track"/,'Casting references scroll independently');
 assert.match(html,/id="saved-character-gallery"/,'Saved characters are available inline');
 assert.match(html,/data-cast-composition="mixed"/,'Mixed editorial composition is available');
 assert.match(html,/data-cast-composition="alternating"/,'Individual portraits composition is available');
 assert.match(html,/data-cast-composition="together"/,'Together composition is available');
 assert.match(js,/castComposition==='together'/,'Together selection changes real shot references');
 assert.doesNotMatch(html,/id="identity-guide"/,'Redundant identity slider removed from casting step');
 assert.match(js,/function createModelGroup/,'Additional photos are grouped per model');
 assert.match(js,/function addSavedCharacter/,'Saved Character packs can join the cast');
 assert.match(js,/groupId===group.id/,'Shot references stay assigned to their person');
 assert.match(html,/aria-describedby="editorial-cost editorial-batch-note"/);
 assert.match(js,/Next 4 of/,'Sets beyond the concurrency limit retain explicit batch guidance');
 assert.match(html,/The credit cost is shown before generation/,'Review still discloses the credit cost before generation');
 assert.match(html,/full-editorial-atelier\.css/);
 assert.match(html,/id="editorial-mobile-menu"/);
});

test('Progress reuses the homepage ivory film and keeps results prominent',()=>{
 const film=html.match(/id="editorial-generation-film"[^>]*data-src="([^"]+)"/)[1];
 assert.ok(read('lab/index.html').includes('data-src="'+film+'"'),'Exact homepage Full Editorial film is reused');
 assert.doesNotMatch(html,/studios-original-reference.svg/);
 assert.match(js,/generationVideo.pause\(\)/);
 assert.match(js,/prefers-reduced-motion/);
 assert.match(read('lab/full-editorial-atelier.css'),/font-size:clamp\(34px,3.4vw,56px\)/);
});

test('My Characters swaps into the same Identity gallery instead of adding a second layout',()=>{
 const c=read('lab/full-editorial-identity-refresh.css');
 assert.match(c,/PVLAB_IDENTITY_SAVED_IN_PLACE_20261111/);
 assert.match(js,/castRail\.append\(savedRail\)/,'Saved rail is inserted in the existing photo frame');
 assert.match(js,/\$\('casting-reference-gallery'\)\.hidden=false/,'Pinned Create Character stays visible');
 assert.match(js,/\['editorial-cast-track','editorial-cast-prev','editorial-cast-next'\]/,'Only the portrait track and its arrows swap');
 assert.match(c,/#casting-reference-gallery \.editorial-cast-rail > #editorial-saved-rail:not\(\[hidden\]\)/);
 assert.match(c,/height:100%!important;min-height:0!important/,'Saved rail fills the existing portrait height');
 assert.match(c,/#panel-model\[data-model-mode="saved"\] \.editorial-casting-tabs/,'Saved tab keeps the same top tab geometry');
 assert.match(c,/#panel-model\[data-model-mode="saved"\] \.editorial-casting-top h3/,'No extra Choose your cast title');
 assert.match(c,/@media\(min-width:801px\)/,'Desktop change is scoped');
});

test('Identity casting uses the approved photographic layout rather than standalone form rows',()=>{
 const stage=html.slice(html.indexOf('id="panel-model"'),html.indexOf('id="panel-style"'));
 const top=stage.slice(stage.indexOf('editorial-casting-top'),stage.indexOf('id="casting-reference-gallery"'));
 assert.match(top,/id="editorial-cast-search"/,'Search shares casting heading');
 assert.match(stage,/class="atelier-source-tabs editorial-casting-tabs"/,'Casting tabs are below the heading');
 assert.match(top,/id="editorial-cast-search"/,'Search remains in the same casting toolbar');
 assert.match(stage,/id="editorial-cast-selection"/);
 assert.match(stage,/id="editorial-casting-controls"/);
 assert.ok(stage.indexOf('id="model-thumbs"')<stage.indexOf('id="model-selection-count"'),'Thumbnails appear before count and Clear all');
 assert.match(js,/editorial-footer-add/,'Footer + adds another model using existing picker');
 assert.match(js,/footer\.prepend\(selection\)/,'Selected models move into the only active footer dock');
 const identityCss=read('lab/full-editorial-identity-refresh.css');
 assert.match(identityCss,/scroll-snap-type:x mandatory/,'Casting supports a horizontal snap carousel');
 assert.match(identityCss,/position:sticky!important/,'Selection dock follows the active viewport');
 assert.match(html,/full-editorial-identity-refresh\.css\?v=20261123-thumb-chip-clip1/);

 const atelierCss=read('lab/full-editorial-atelier.css');
 assert.match(atelierCss,/PVLAB_IDENTITY_REFERENCE_MATCH_20261101/);
 assert.match(atelierCss,/#panel-model \.editorial-composition-option/);
 assert.match(atelierCss,/:has\(#panel-model:not\(\[hidden\]\)\)/,'Identity footer fills the remaining viewport height');
});

test('Identity starts empty and casting is always a deliberate selection',()=>{
 assert.ok(html.includes('full-editorial.js?v=20261130-location-deck1'),'Full Editorial loads the current casting gallery');
 assert.doesNotMatch(js,/seedApprovedExampleCast|initialExampleSeeded|initialExampleVersion/);
 assert.match(js,/renderDirections\(\);renderFiles\(\);updateOptions\(\);refreshSliderLabels\(\);updateSeriesSummary\(\);setIdentitySource\('casting'\);go\(directStart\?1:0\)/);
 assert.match(js,/region\.hidden=step!==1/,'Composition remains visible throughout Identity');
 assert.match(js,/button\.disabled=!ready/,'Composition requires at least two models');
 assert.match(js,/\$\('editorial-cast-empty'\)\.hidden=modelGroups\.length>0/,'Cast strip has explicit empty state');
 assert.match(js,/if\(modelPhoto\)\{/,'User-provided model photo still loads when supplied');
});

test('Composition remains visible for zero, one and several selected models',()=>{
 assert.match(html,/id="editorial-composition-toggle"/);
 assert.match(html,/id="editorial-composition-choices"/);
 assert.match(js,/region\.hidden=step!==1/);
 assert.match(js,/region\.dataset\.castState=count===0\?'empty':count===1\?'solo':'group'/);
 assert.match(js,/count===1\?kind==='alternating'/);
 assert.match(js,/button\.disabled=!ready/);
 assert.match(js,/button\.setAttribute\('aria-pressed',String\(active\)\)/);
 assert.match(js,/actionDock\.after\(composition\)/);
 assert.match(js,/workspace\.append\(composition\)/);
 const c=read('lab/full-editorial-identity-refresh.css');
 assert.match(c,/data-cast-state="empty"/);
 assert.match(c,/data-cast-state="solo"/);
 assert.match(c,/font-family:Impact/);
});

test('Styling matches Identity rhythm while keeping real wardrobe references and direction',()=>{
 const stage=html.slice(html.indexOf('id="panel-style"'),html.indexOf('id="panel-mood"'));
 const styleCss=read('lab/full-editorial-atelier.css');
 assert.match(html,/full-editorial-atelier\.css\?v=20261206-styling-ios-focus1/);
 assert.match(stage,/id="wardrobe-heading"/);
 assert.match(stage,/id="outfit-gallery"/);
 assert.match(stage,/id="outfit-files"/);
 assert.match(stage,/id="styling-direction"/);
 assert.match(stage,/id="garment-guide"/);
 assert.match(stage,/id="wardrobe-browse"[^>]*aria-controls="wardrobe-browser"/);
 assert.match(styleCss,/PVLAB_STYLING_IDENTITY_PARITY_20261101/);
 assert.match(styleCss,/#panel-style \.stage-visual\{height:clamp\(220px,26svh,266px\)\}/);
 assert.match(styleCss,/#panel-style \.atelier-look\{[\s\S]*?height:clamp\(300px,36svh,350px\)/);
 assert.match(styleCss,/:has\(#panel-style:not\(\[hidden\]\)\) #step-footer/);
 assert.match(styleCss,/#panel-model \.atelier-cast-gallery \.atelier-reference/,'Casting card height changed without modifying Identity data');
});

test('Campaign composition portraits have the approved 185px fashion-editorial treatment',()=>{
 const c=read('lab/full-editorial-atelier.css');
 const options=html.match(/data-cast-composition="(?:mixed|alternating|together)"/g)||[];
 assert.equal(options.length,3,'The existing three composition actions remain unchanged');
 assert.match(c,/PVLAB_EDITORIAL_COMPOSITION_185PX_20261101/);
 assert.match(c,/height:185px;min-height:185px/,'All three desktop choices have the full 185px height');
 assert.match(c,/grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/,'Desktop keeps three equal columns');
 assert.match(c,/brightness\(\.83\) saturate\(\.82\)/,'Photography is visibly brighter');
 assert.match(c,/\.editorial-composition-option::after/,'Gradient remains readable over photography');
 assert.match(c,/height:172px;min-height:172px/,'The mobile carousel maintains a comfortable card height');
});

test('Identity hero becomes 12px shorter and Composition cards 12px taller on regular desktop only',()=>{
 const c=read('lab/full-editorial-identity-refresh.css');
 assert.match(c,/PVLAB_IDENTITY_HERO_COMPOSITION_BALANCE_20261111/);
 assert.match(c,/clamp\(237px,calc\(29svh - 12px\),281px\)/,'Tall desktop hero preserves its responsive clamp');
 assert.match(c,/clamp\(236px,calc\(31svh - 12px\),273px\)/,'Regular desktop hero loses only 12px');
 assert.match(c,/@media\(min-width:801px\) and \(min-height:761px\)/,'Composition increase excludes mobile and short desktop');
 assert.match(c,/height:144px!important;min-height:144px!important/,'All three Composition cards gain 12px');
 assert.match(c,/height:110px!important;min-height:110px!important/,'Short-desktop compact cards remain unchanged');
 assert.match(c,/height:146px!important;min-height:146px!important/,'Phone composition remains unchanged');
});

test('Empty Identity fits compactly and final Generate has editorial visual hierarchy',()=>{
 const atelier=read('lab/full-editorial-atelier.css');
 assert.match(atelier,/PVLAB_EDITORIAL_COMPACT_EMPTY_AND_CTA_20261101/);
 assert.doesNotMatch(atelier.slice(atelier.indexOf('PVLAB_EDITORIAL_COMPACT_EMPTY_AND_CTA_20261101')),
  /:has\(#editorial-cast-empty:not\(\[hidden\]\)\)/,'No state-dependent casting geometry');
 assert.match(atelier,/height:clamp\(154px,20svh,190px\)/);
 assert.match(html,/id="editorial-generate"[^>]*class="primary full editorial-final-cta"/);
 assert.match(html,/class="editorial-final-cta-label"/);
 assert.match(html,/Generate editorial/);
 assert.match(html,/class="editorial-final-cta-icon"/);
 assert.match(atelier,/\.editorial-final-cta-icon/);
 assert.match(atelier,/border-radius:3px;background:#f1eee6/);
 assert.match(atelier,/#step-next:disabled/);
 assert.match(js,/\$\('editorial-generate'\)\.addEventListener/,'Original paid generation action remains intact');
});

test('Selecting or removing a model never changes Identity hero or portrait dimensions',()=>{
 const atelier=read('lab/full-editorial-atelier.css');
 const compact=atelier.slice(atelier.indexOf('PVLAB_EDITORIAL_COMPACT_EMPTY_AND_CTA_20261101'),atelier.indexOf('/* The actual paid Generate action'));
 assert.doesNotMatch(compact, /:has\(#editorial-cast-empty:not\(\[hidden\]\)\)/);
 assert.match(compact, /\.flow-main:has\(#panel-model:not\(\[hidden\]\)\) #panel-model \.stage-visual/);
 assert.match(compact, /height:clamp\(272px,33svh,295px\)/);
 assert.match(compact, /min-height:71px;margin-top:8px;padding:7px 14px/,'Strip reserves identical space before and after selection');
 assert.doesNotMatch(js, /status\('Added to '\+\(kind==='model'/,'Casting no longer inserts a below-footer success message');
 assert.match(js, /if\(group\)removeModelGroup\(group.id\);\s*status\(''\);return;/,'Removing a cast member clears the inline status');
});

test('Identity typography clears Back and progress rail; Continue uses a subdued dark action',()=>{
 const c=read('lab/full-editorial-atelier.css');
 assert.match(c,/PVLAB_IDENTITY_HERO_TEXT_CTA_20261101/);
 assert.match(c,/height:210px/);
 assert.match(c,/bottom:54px/);
 assert.match(c,/\.flow-main:has\(#panel-model:not\(\[hidden\]\)\) #step-next\{/);
 assert.match(c,/background:#131414/);
 assert.match(c,/content:'↗'/);
 assert.match(c,/#step-next:disabled/);
 assert.doesNotMatch(c.slice(c.indexOf('PVLAB_IDENTITY_HERO_TEXT_CTA_20261101')),/#editorial-cast-empty:not/,'No state-dependent hero geometry');
 assert.match(html,/id="step-next" class="primary"/,'Existing continue action and semantics unchanged');
 assert.match(html, /full-editorial\.css\?v=20261111-arrival-stability1/, 'Full Editorial loads updated primary stylesheet');
 assert.match(html, /rel="preload" href="\.\/fonts\/dm-sans-latin-v17\.woff2" as="font" type="font\/woff2" crossorigin/, 'DM Sans is fetched before the first hero paint');
 assert.match(css, /font-display:block/, 'Avoid visible fallback-font swap during arrival');
 assert.doesNotMatch(js, /getElementById\('editorial-hero'\)\.scrollIntoView/, 'Startup does not redundantly scroll the arrival hero');
 const labelCss=read('lab/full-editorial-identity-refresh.css');
 assert.match(labelCss,/transform:scaleY\(1\.1\)/,'Continue lettering grows taller without resizing button');
 assert.match(labelCss,/font-size:16px;\s*font-weight:650/,'Continue is marginally larger');
 assert.match(labelCss,/font-size:15\.5px;\s*font-weight:410/,'to styling remains lighter');
});

test('Identity carousel retains saved character, uploading and multi-cast controls',()=>{
 assert.match(html,/id="editorial-cast-track"[^>]*tabindex="0"/);
 assert.match(html,/id="editorial-cast-prev"/);
 assert.match(html,/id="editorial-cast-next"/);
 assert.match(html,/id="editorial-clear-cast"/);
 assert.equal((html.match(/data-sample-kind="model"/g)||[]).length,10,'Five original and five new casting models remain selectable');
 for(const id of ['slate','cobalt','pearl','acid','blossom']){
  assert.ok(html.includes('data-sample-src="./visuals/character-casting/'+id+'-cast-20261111.jpg"'),'New card '+id+' must have a selectable reference');
  assert.ok(existsSync(new URL('../lab/visuals/character-casting/'+id+'-cast-20261111.jpg',import.meta.url)),'Image asset must be present for '+id);
 }
 assert.match(html,/character-studio\.html\?view=create(?:&amp;|&)from=identity/,'Create Character deep link remains genuine');
 assert.match(js,/function moveCastCarousel/);
 assert.match(js,/document\.addEventListener\('keydown'/);
 assert.match(html,/id="editorial-saved-prev"/);
 assert.match(html,/id="editorial-saved-next"/);
 assert.match(js,/saved-character-gallery','editorial-saved-prev','editorial-saved-next'/);
 assert.match(js,/updateCastCarouselControls/);
 assert.match(js,/querySelectorAll\('\[data-cast-composition\]'\)/);
 assert.match(js,/covers=modelGroups\.map\(groupCover\)/,'Appearance previews use the chosen people');
 assert.match(js,/group\.files\.push\(\.\.\.accepted\)/,'Extra identity references remain attached');
});

test('Identity restores Composition illustrations and aligns the active mobile choice',()=>{
 const ui=read('lab/full-editorial-identity-refresh.css');
 assert.match(ui,/max-height:950px/);
 assert.match(js,/img\.dataset\.originalSrc/);
 assert.match(js,/count===0\?img\.dataset\.originalSrc/);
 assert.match(js,/region\.dataset\.scrollKey/);
 assert.match(js,/track\.scrollTo\(\{left:Math\.max\(0,left\),behavior:'instant'\}\)/);
});

test('Identity matches wide editorial reference without losing narrow desktop scrolling',()=>{
 const s=read('lab/full-editorial-identity-refresh.css');
 assert.doesNotMatch(s,/max-width:min\(100%,1180px\)/);
 assert.match(s,/min-width:1551px/);
 assert.match(s,/max-width:1550px/);
 assert.match(s,/max-width:1760px!important/);
 assert.match(s,/object-position:54% 24%/);
 assert.match(s,/height:clamp\(236px,calc\(31svh - 12px\),273px\)/);
 assert.match(s,/height:clamp\(258px,31svh,294px\)/);
});

test('Identity display typography avoids artificial bold and colliding letters',()=>{
 const s=read('lab/full-editorial-identity-refresh.css');
 assert.match(s,/font-weight:700!important;font-synthesis:none!important/);
 assert.match(s,/letter-spacing:\.02em!important/);
 assert.match(s,/letter-spacing:\.01em!important/);
 assert.match(s,/transform:scaleX\(\.90\)/);
 assert.doesNotMatch(s,/letter-spacing:-\.06em!important/);
 assert.doesNotMatch(s,/letter-spacing:-\.035em!important/);
 assert.doesNotMatch(s,/transform:scaleX\(\.84\)/);
});

test('Identity uses an available bundled bold fallback when Impact is missing',()=>{
 const s=read('lab/full-editorial-identity-refresh.css');
 assert.equal((s.match(/font-family:Impact,'Arial Narrow',DM,Arial,sans-serif!important/g)||[]).length,2);
 assert.match(s,/font-synthesis:none!important/);
 assert.doesNotMatch(s,/font-weight:900!important/);
});

test('Casting wheel is scoped to the whole fixed gallery and normal desktop deltas cannot snap back',()=>{
 const styles=read('lab/full-editorial-identity-refresh.css');
 assert.match(styles,/PVLAB_CASTING_WHEEL_NORMAL_DELTA_20261111/);
 assert.match(styles,/@media \(min-width:801px\)[\s\S]*?#editorial-cast-track\.editorial-cast-track\s*\{\s*scroll-snap-type:none!important/);
 assert.match(js,/\$\('casting-reference-gallery'\)\.addEventListener\('wheel',handleCastingWheel,\{passive:false\}\)/);
 assert.doesNotMatch(js,/\$\('editorial-cast-track'\)\.addEventListener\('wheel',handleCastingWheel/);
});

test('Identity features the approved five new faces first without removing the rest',()=>{
 const section=html.split('id="editorial-cast-track"')[1].split('</div>')[0];
 const labels=Array.from(section.matchAll(/data-sample-label="([^"]+) portrait"/g),m=>m[1]);
 assert.deepEqual(labels,['Slate','Cobalt','Pearl','Acid','Blossom','Silver','Bronze','Copper','Ivory','Nocturnal']);
 assert.match(js,/function showCastLimitNotice\(/);
 const selectSample=js.slice(js.indexOf('async function toggleSample'),js.indexOf('function renderDirections'));
 assert.match(selectSample,/if\(modelGroups.length>=MAX_EDITORIAL_CHARACTERS\)\{showCastLimitNotice\(\);return;\}/);
 assert.doesNotMatch(js,/Best results: up to 4 characters/);
 const styles=read('lab/full-editorial-identity-refresh.css');
 assert.match(styles,/\.editorial-cast-limit-toast\.is-visible/);
});

test('Mobile Identity swipe rails have native inertia without snapping',()=>{
 const css=read('lab/full-editorial-identity-refresh.css');
 const m=css.slice(css.indexOf('/* PVLAB_MOBILE_CAST_INERTIA_20261118'));
 assert.match(m,/@media\(max-width:800px\)/);
 for(const id of ['#editorial-cast-track.editorial-cast-track','#saved-character-gallery','#editorial-composition-choices.editorial-composition-grid'])
  assert.ok(m.includes(id),'Mobile rail '+id);
 assert.match(m,/scroll-snap-type:none!important/);
 assert.match(m,/scroll-behavior:auto!important/);
 assert.match(m,/-webkit-overflow-scrolling:touch/);
 assert.doesNotMatch(m,/touch-action:pan-x(?! pan-y)/);
});

test('Desktop casting wheel uses one exponential curve for every vertical delta',()=>{
 const source=read('lab/full-editorial.js');
 assert.match(source,/function coastCastingWheel\(now\)/);
 assert.match(source,/Math\.exp\(-dt\/105\)/);
 assert.match(source,/requestAnimationFrame\(coastCastingWheel\)/);
 assert.match(source,/castingReducedMotion\.matches/);
 assert.match(source,/addEventListener\('pointerdown',stopCastingWheelCoast/);
 assert.match(source,/event\.preventDefault\(\);\s*const delta=event\.deltaY/,'Wheel is contained at the gallery edge');
 assert.doesNotMatch(source,/Math\.abs\(event\.deltaY\)<36/,'Small and large wheel ticks get the same easing');
 assert.doesNotMatch(source,/castingWheelMotion\.velocity/,'No extra velocity layered on the immediate scroll');
});

test('Dynamic Composition previews use image-specific face framing',()=>{
 const source=read('lab/full-editorial.js');
 const styles=read('lab/full-editorial-identity-refresh.css');
 assert.match(source,/const compositionFaceFocals=\{/);
 for(const asset of ['slate-cast-20261111.jpg','cobalt-cast-20261111.jpg','pearl-cast-20261111.jpg','acid-cast-20261111.jpg','blossom-cast-20261111.jpg'])
  assert.ok(source.includes("'"+asset+"':{group:"),'Approved face focal for '+asset);
 assert.match(source,/\{fit:'contain',focus:'50%'\}/,'Unknown user image is never severely cropped');
 assert.match(styles,/PVLAB_COMPOSITION_FACE_SAFE_20261118/);
 assert.match(styles,/object-position:center var\(--composition-portrait-focus,28%\)!important/);
});


test('Styling and Generate reuse approved compact Identity stage without changing paid controls',()=>{
 const stage=read('lab/full-editorial-atelier.css');
 const documentHtml=read('lab/full-editorial.html');
 const scoped=stage.slice(stage.indexOf('/* PVLAB_FULL_EDITORIAL_STAGE_CONSISTENCY_20261123'));
 assert.ok(stage.includes('/* PVLAB_FULL_EDITORIAL_STAGE_CONSISTENCY_20261123'),'Scoped stage rules exist');
 assert.match(scoped,/#panel-style \.stage-copy h2/);
 assert.match(scoped,/font-family:Impact/);
 assert.match(scoped,/#panel-style \.atelier-source-tabs/);
 assert.match(scoped,/#panel-generate \.stage-visual--generate/);
 assert.match(scoped,/#panel-generate \.selection-summary/);
 assert.match(scoped,/grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
 assert.match(scoped,/@media\(max-width:800px\)/);
 assert.match(documentHtml,/class="stage-visual stage-visual--generate"/);
 assert.match(documentHtml,/<h2 id="settings-heading">Generate<\/h2>/);
 assert.match(documentHtml,/PHOTOGRAPHIC INSPIRATION \/ NOT A PREVIEW/);
 assert.match(documentHtml,/full-editorial-atelier\.css\?v=20261206-styling-ios-focus1/);
 assert.match(documentHtml,/id="editorial-generate"/);
 assert.match(documentHtml,/id="editorial-cost"/);
 assert.match(documentHtml,/id="review-model-text"/);
 assert.match(documentHtml,/id="count-options"/);
 assert.match(documentHtml,/id="ratio-options"/);
 const navigator=read('lab/full-editorial.js');
 assert.match(navigator,/seriesLabel\.textContent=\(curatedWorld\?'02 \/ 02':'04 \/ 04'\)\+'  THE SERIES'/);
 assert.match(documentHtml,/full-editorial\.js\?v=20261130-location-deck1/);
});

test('Styling exactly reuses Identity carousel ergonomics while preserving access to the full wardrobe catalog',()=>{
 const source=read('lab/full-editorial.html');
 const styling=source.split('id="panel-style"')[1].split('id="panel-mood"')[0];
 const rules=read('lab/full-editorial-atelier.css');
 const script=read('lab/full-editorial.js');
 assert.match(styling,/id="editorial-outfit-rail"/);
 assert.match(styling,/id="editorial-outfit-pinned-upload"/);
 assert.match(styling,/id="editorial-outfit-prev"/);
 assert.match(styling,/id="outfit-gallery" class="atelier-outfit-gallery editorial-outfit-track"/);
 assert.match(styling,/id="editorial-outfit-next"/);
 assert.ok(styling.indexOf('id="wardrobe-assignments"')>styling.indexOf('id="outfit-gallery"'),'Character assignments follow the garment rail');
 assert.match(styling,/id="outfit-thumbs"/);
 assert.match(styling,/id="add-outfits"/,'Upload route remains present outside Reference looks');
 assert.match(rules,/PVLAB_STYLING_IDENTITY_CAROUSEL_PARITY_20261123/);
 assert.match(rules,/object-position:center 24%!important/);
 assert.match(rules,/#panel-style #outfit-gallery\.editorial-outfit-track/);
 const finalCanon=rules.slice(rules.indexOf('/* PVLAB_IDENTITY_CANONICAL_STYLING_20261123'));
 assert.match(finalCanon,/flex:0 0 var\(--editorial-card-width\)!important/);
 assert.match(rules,/#panel-style #outfit-thumbs \.thumb/);
 assert.match(rules,/width:46px!important;height:50px!important/);
 assert.match(rules,/@media\(max-width:800px\)/);
 assert.match(rules,/#panel-style\[data-style-mode="upload"\] #editorial-outfit-rail/);
 assert.match(script,/function coastStylingWheel\(now\)/);
 assert.match(script,/Math\.exp\(-dt\/105\)/);
 assert.match(script,/function handleStylingWheel\(event\)/);
 assert.match(script,/\$\('outfit-gallery'\)\.addEventListener\('wheel',handleStylingWheel,\{passive:false\}\)/);
 assert.match(script,/'editorial-outfit-pinned-upload'[^\n]*addEventListener\('click',requestOutfitUpload\)/);
 assert.match(script,/if\(next!==2\)stopStylingWheelCoast\(\)/);
});

test('Styling shares Identity footer rather than placing selected garment minis below the gallery',()=>{
 const source=read('lab/full-editorial.html');
 const css=read('lab/full-editorial-atelier.css');
 const script=read('lab/full-editorial.js');
 const style=source.split('id="panel-style"')[1].split('id="panel-mood"')[0];
 assert.match(source,/id="editorial-footer-styling" hidden/);
 assert.match(source,/id="styling-selection-count"/);
 assert.match(source,/id="styling-clear-outfits"/);
 assert.match(source,/id="styling-selected-thumbs"/);
 assert.match(source,/id="styling-footer-add"/);
 assert.match(style,/id="styling-selection-home"/);
 assert.match(style,/id="outfit-thumbs"/,'Keep the single existing model for selected wardrobe thumbnails');
 assert.equal((source.match(/id="step-next"/g)||[]).length,1,'No duplicate Continue action');
 assert.match(script,/function renderStylingFooter\(\)/);
 assert.match(script,/note\.before\(footer\)/,'Same footer moves directly after wardrobe gallery');
 assert.match(script,/holder\.append\(thumbs\)/);
 assert.match(script,/staging\.append\(thumbs\)/,'Thumbnails restore on other steps');
 assert.match(script,/if\(next!==2&&\$\('step-footer'\)\.parentElement!==document\.querySelector\('\.flow-main'\)\)/,'Never leave shared footer inside a hidden Styling step');
 assert.match(css,/PVLAB_STYLING_FOOTER_IDENTITY_PARITY_20261123/);
 assert.match(css,/#panel-style #editorial-outfit-rail/);
 assert.match(css,/height:clamp\(280px,35svh,298px\)!important/);
 assert.match(css,/#styling-selected-thumbs #outfit-thumbs\.outfit-row/);
 assert.match(css,/width:46px!important;height:50px!important/);
 assert.match(css,/#styling-clear-outfits\[hidden\]/);
});

test('Styling matches approved Identity typography and Composition-like direction without new workflow actions',()=>{
 const html=read('lab/full-editorial.html');
 const js=read('lab/full-editorial.js');
 const css=read('lab/full-editorial-atelier.css');
 const markup=html.split('id="panel-style"')[1].split('id="panel-mood"')[0];
 const parity=css.slice(css.indexOf('/* PVLAB_STYLING_IDENTITY_FINAL_VISUAL_PARITY_20261123'));
 assert.ok(css.includes('/* PVLAB_STYLING_IDENTITY_FINAL_VISUAL_PARITY_20261123'),'Scoped parity rules');
 assert.match(js,/if\(next===1\|\|next===2\|\|next===3\)\{/,'All three steps use identical CTA DOM structure');
 assert.match(js,/target\.textContent=next===1\?' to styling':next===2\?' to location':' to review'/);
 assert.match(parity,/#step-next \.editorial-next-verb/);
 assert.match(parity,/font-size:16px;font-weight:650/);
 assert.match(parity,/#step-next \.editorial-next-target/);
 assert.match(parity,/font-size:15\.5px;font-weight:410/);
 assert.match(parity,/font-family:DM/);
 assert.match(parity,/height:clamp\(272px,33svh,295px\)!important/);
 assert.match(parity,/height:clamp\(290px,calc\(33svh \+ 10px\),324px\)!important/);
 assert.match(parity,/#editorial-outfit-pinned-upload/);
 assert.match(parity,/#panel-style \.atelier-source-tabs \.atelier-tab/);
 assert.match(parity,/font-size:12px!important;font-weight:650!important/);
 assert.match(parity,/letter-spacing:\.13em!important;text-transform:uppercase/);
 assert.match(markup,/class="editorial-styling-direction"/);
 assert.match(markup,/<h3 id="editorial-styling-direction-title">Direction<\/h3>/);
 assert.match(markup,/id="styling-direction" maxlength="800"/);
 assert.equal((markup.match(/id="styling-direction"/g)||[]).length,1);
 assert.equal((html.match(/id="step-next"/g)||[]).length,1);
 assert.match(markup,/id="wardrobe-characters" role="group"/);
 assert.match(parity,/@media\(max-width:800px\)/);
});


test('Identity selected model remove circles are not clipped, while Styling opens at its first look and matches details',()=>{
 const html=read('lab/full-editorial.html');
 const identity=read('lab/full-editorial-identity-refresh.css');
 const styling=read('lab/full-editorial-atelier.css');
 const script=read('lab/full-editorial.js');
 const idFix=identity.slice(identity.indexOf('/* PVLAB_IDENTITY_THUMB_REMOVE_OVERFLOW_FIX_20261123'));
 const outfitFix=styling.slice(styling.indexOf('/* PVLAB_STYLING_FINAL_IDENTITY_DETAILS_20261123'));
 assert.ok(identity.includes('/* PVLAB_IDENTITY_THUMB_REMOVE_OVERFLOW_FIX_20261123'));
 assert.match(idFix,/@media\(min-width:801px\)/);
 assert.match(idFix,/#model-thumbs\.editorial-selected-cast\{\s*overflow:visible!important/);
 assert.match(html,/full-editorial-identity-refresh\.css\?v=20261123-thumb-chip-clip1/);
 assert.match(html,/full-editorial-atelier\.css\?v=20261206-styling-ios-focus1/);
 assert.match(html,/full-editorial\.js\?v=20261130-location-deck1/);
 assert.match(html,/<p>Build your look\.<\/p>/);
 const approvedCanon=styling.slice(styling.indexOf('/* PVLAB_IDENTITY_CANONICAL_STYLING_20261123'));
 assert.match(approvedCanon,/grid-template-columns:var\(--editorial-upload-width\) minmax\(0,1fr\)!important/);
 assert.match(outfitFix,/#editorial-outfit-pinned-upload/);
 assert.match(outfitFix,/#styling-selected-thumbs #outfit-thumbs\.outfit-row\{\s*overflow:visible!important/);
 assert.match(outfitFix,/#panel-style \.atelier-reference-note/);
 assert.match(script,/const previousStep=step/);
 assert.match(script,/if\(next===2&&previousStep===1\)requestAnimationFrame/);
 assert.match(script,/\$\('outfit-gallery'\)\.scrollLeft=0/);
 assert.match(script,/\$\('outfit-gallery'\)\.addEventListener\('wheel',handleStylingWheel,\{passive:false\}\)/);
 assert.equal((html.match(/id="step-next"/g)||[]).length,1);
});


test('Styling uses FINAL approved Identity card rules rather than superseded styling rules',()=>{
 const source=read('lab/full-editorial.html');
 const style=read('lab/full-editorial-atelier.css');
 const identity=read('lab/full-editorial-identity-refresh.css');
 const script=read('lab/full-editorial.js');
 const body=source.slice(source.indexOf('id="panel-style"'),source.indexOf('id="panel-mood"'));
 const canon=style.slice(style.indexOf('/* PVLAB_IDENTITY_CANONICAL_STYLING_20261123'));
 assert.match(body,/class="editorial-outfit-pinned editorial-cast-pinned"/);
 assert.match(body,/id="editorial-outfit-pinned-upload" class="editorial-create-character"/);
 assert.match(body,/id="editorial-outfit-upload-action" class="editorial-cast-upload"/);
 assert.match(body,/id="outfit-gallery"[^>]*role="region"/);
 assert.equal((source.match(/id="step-next"/g)||[]).length,1);
 assert.match(script,/'editorial-outfit-upload-action'[^\n]*addEventListener\('click',requestOutfitUpload\)/);
 // Do not copy Identity's early 34px plus/boxed upload styles: final
 // approved rules are 57px plus, flat borderless pinned tile, 29px rule.
 assert.match(identity,/\.editorial-create-symbol\{font-size:57px;font-weight:200\}/);
 assert.match(identity,/\.editorial-cast-track \.atelier-reference\{[\s\S]*?flex-basis:clamp\(211px,17vw,254px\)!important/);
 assert.match(canon,/grid-template-columns:var\(--editorial-upload-width\) minmax\(0,1fr\)!important/);
 assert.match(canon,/gap:14px!important/);
 assert.match(canon,/border:0!important;border-radius:0!important/);
 assert.match(canon,/font-size:57px!important;font-weight:200!important/);
 assert.match(canon,/font-size:13px!important;font-weight:650!important/);
 assert.match(canon,/height:29px!important;min-height:29px!important;max-height:29px!important/);
 assert.match(canon,/border-top:1px solid #373839!important/);
 assert.match(canon,/background:transparent!important/);
 assert.match(canon,/--editorial-card-width:211px/);
 assert.match(canon,/--editorial-rail-height:clamp\(290px,calc\(33svh \+ 10px\),324px\)/);
 assert.match(canon,/--editorial-rail-height:clamp\(192px,32svh,238px\)/);
 assert.match(canon,/min-width:235px!important;max-width:none!important/);
 assert.match(canon,/height:auto!important;min-height:50px!important;max-height:none!important/);
 assert.match(canon,/--editorial-card-width:clamp\(215px,18vw,244px\)/);
 assert.match(canon,/width:var\(--editorial-card-width\)!important/);
 assert.match(canon,/@media\(min-width:1551px\)/);
 assert.match(canon,/--editorial-card-width:min\(280px,calc\(\(100cqw - 64px - var\(--editorial-reserved-width,0px\)\)\/5\)\)/);
 assert.match(source,/full-editorial-atelier\.css\?v=20261206-styling-ios-focus1/);
});

test('Identity, Styling and Location share responsive card dimensions and preserve the upload column',()=>{
 const id=read('lab/full-editorial-identity-refresh.css');
 const css=read('lab/full-editorial-atelier.css');
 const canon=css.slice(css.indexOf('/* PVLAB_IDENTITY_CANONICAL_STYLING_20261123'));
 assert.match(id,/@media\(min-width:801px\) and \(max-width:1550px\)/);
 assert.match(id,/@media\(min-width:1551px\)/);
 assert.match(canon,/--editorial-card-width:clamp\(215px,18vw,244px\)/);
 assert.match(canon,/@media\(min-width:1551px\)/);
 assert.match(canon,/--editorial-upload-width:clamp\(200px,14\.5vw,240px\)/);
 assert.match(canon,/--editorial-reserved-width:calc\(var\(--editorial-upload-width\) \+ 16px\)/);
 assert.match(canon,/#editorial-cast-track,#outfit-gallery,#direction-cards\)>:is\(\.atelier-reference,\.atelier-look,\.direction-card\)/);
 assert.match(canon,/--editorial-rail-height:216px;--editorial-card-width:154px/);
 assert.match(canon,/grid-template-rows:minmax\(0,1fr\)/);
 assert.match(id,/min-width:235px!important;min-height:50px!important/);
 assert.match(canon,/min-width:235px!important;max-width:none!important/);
 assert.doesNotMatch(canon,/min-width:260px!important/,'Do not force old 260px Styling width');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import path from 'node:path';

const root=process.cwd();
const presetSource=readFileSync(path.join(root,'lab/editorial-world-presets.js'),'utf8');
const {CHROME_DESERT,resolveEditorialWorld,nextEditorialStep,previousEditorialStep,needsStylingChoice}=
 await import('data:text/javascript,'+encodeURIComponent(presetSource));
const full=readFileSync(path.join(root,'lab/full-editorial.js'),'utf8');
const html=readFileSync(path.join(root,'lab/full-editorial.html'),'utf8');

test('Chrome Desert is explicitly allowlisted, not arbitrary URL-supplied prompt content',()=>{
 assert.equal(resolveEditorialWorld('?world=chrome-desert'),CHROME_DESERT);
 assert.equal(resolveEditorialWorld('?world=other'),null);
 assert.equal(resolveEditorialWorld('?world=https://evil.invalid'),null);
 assert.equal(CHROME_DESERT.environments.length,2);
 for(const reference of CHROME_DESERT.environments){assert.ok(existsSync(path.join(root,'lab',reference.src.slice(2))));assert.ok(!reference.crop,'Crop stays in approved static asset, not runtime');}
 for(const src of CHROME_DESERT.gallery)assert.ok(existsSync(path.join(root,'lab',src.slice(2))),src);
});
test('preset skips Styling and Location, ordinary Full Editorial retains four steps',()=>{
 assert.equal(nextEditorialStep(1,true),4);
 assert.equal(nextEditorialStep(2,true),4);
 assert.equal(nextEditorialStep(3,true),4);
 assert.equal(previousEditorialStep(4,true),1);
 assert.equal(nextEditorialStep(1,false),2);
 assert.equal(previousEditorialStep(4,false),3);
 assert.equal(needsStylingChoice(true,0,''),false);
 assert.equal(needsStylingChoice(false,0,''),true);
 assert.equal(needsStylingChoice(false,1,''),false);
});
test('preset handoff, crop, credit preflight and review are present',()=>{
 assert.match(full,/const curatedWorld=resolveEditorialWorld\(location\.search\)/);
 assert.match(full,/if\(curatedWorld\)void loadWorldReferences\(\)/);
 assert.match(full,/curatedWorld&&!platformSelected\(\)\?curatedWorld\.prompt/,'Chrome Desert supplies its prompt unless Platform replaces the environment');
 assert.match(full,/async function worldReferenceFile\(reference,worldName='Chrome Desert'\)/);
 assert.match(full,/blob\.type!==\(reference\.type\|\|'image\/jpeg'\)/,'Default Chrome Desert scenery must still be JPEG');
 assert.match(full,/await fetch\(reference\.src/);
 assert.match(full,/if\(curatedWorld&&!campaign\)\{await loadWorldReferences\(\);if\(worldLoadError\)throw worldLoadError/,'The active Chrome Desert preset must load successfully before quoting');
 assert.match(full,/previousEditorialStep\(step,Boolean\(curatedWorld\)\)/);
 assert.match(full,/nextEditorialStep\(step,Boolean\(curatedWorld\)\)/);
 assert.match(html,/id="editorial-world-preset" hidden/);
 assert.match(html,/id="editorial-review-world" hidden/);
 assert.match(html,/full-editorial-world-preset\.css/);
 assert.match(full,/for\(const plan of plans\)\{\s*if\(revisionId!==revision\)return;\s*const response=await api\('\/api\/quotes'/,'Review prices each current shot after the previous references have been verified');
 assert.match(full,/validQuote\(q\)/);
 assert.match(full,/if\(!profile\)\{await signIn\(\);return\}/);
});

test('curated-world context is compact on desktop and phone with no tab overlap',()=>{
 const css=readFileSync(path.join(root,'lab/full-editorial-world-preset.css'),'utf8');
 const compact=css.slice(css.indexOf('/* Compact featured-world context on all browsers.'));
 assert.ok(css.includes('/* Compact featured-world context on all browsers.'),'New scoped rules exist');
 assert.match(compact,/@media\(min-width:601px\)/);
 assert.match(compact,/@media\(max-width:600px\)/);
 assert.match(compact,/grid-template-columns:58px minmax\(0,1fr\) auto/);
 assert.match(compact,/grid-template-columns:48px minmax\(0,1fr\) auto/);
 assert.match(compact,/#panel-model\[data-model-mode="casting"\] \.editorial-casting-tabs/);
 assert.match(compact,/#panel-model\[data-model-mode="saved"\] \.editorial-casting-tabs/);
 assert.match(compact,/margin-top:0!important/);
 assert.match(compact,/\.editorial-world-preset-copy p\{\s*display:none/);
 assert.match(compact,/body\.editorial-web\.editorial-world-active #panel-model/);
 assert.match(html,/full-editorial-world-preset\.css\?v=20261123-world-compact-desktop-mobile1/);
 assert.match(html,/<small>World selected<\/small>/);
 assert.match(html,/href="\.\/full-editorial\.html\?start=1">Start from scratch<\/a>/);
});

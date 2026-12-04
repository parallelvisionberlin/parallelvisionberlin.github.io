import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import path from 'node:path';
import {runInNewContext} from 'node:vm';
const root=process.cwd();
const home=readFileSync(path.join(root,'lab/index.html'),'utf8');
const studio=readFileSync(path.join(root,'lab/studio.html'),'utf8');
const css=readFileSync(path.join(root,'lab/character-home.css'),'utf8');

test('character invitation follows Studio cards and precedes pricing',()=>{
  const tools=home.indexOf('class="studio-tools"');
  const character=home.indexOf('id="create-your-character"');
  const pricing=home.indexOf('class="lab-plans" id="pricing"');
  assert.ok(tools>=0&&character>tools&&pricing>character);
  assert.match(home,/<span>Make room for<\/span> <span>your character\.<\/span>/);
});
test('character invitation opens a model photo picker for Full Editorial',()=>{
  assert.match(home,/<button class="lab-character-home__plus"[^>]*data-model-upload/);
  assert.match(home,/<input id="home-model-photo" type="file" accept="image\/jpeg,image\/png,image\/webp" multiple hidden>/);
  const upload=readFileSync(path.join(root,'lab/character-home-upload.js'),'utf8');
  assert.match(upload,/input\.click\(\)/);
  assert.match(upload,/saveModelPhotos\(photos\)/);
  assert.match(upload,/addPhotos\(event\.dataTransfer\?\.files\)/);
  assert.match(upload,/const MAX=8/);
  assert.match(home,/id="home-model-dropzone"/);
  assert.match(home,/id="home-model-thumbs"/);
  assert.match(upload,/lab-character-home__thumb-remove/);
  assert.match(upload,/full-editorial\.html/);
});
test('casting invitation uses separate local portraits, loaded fonts and a contained phone rail',()=>{
  for(const img of ['night-cast03.webp','ivory-cast03.webp','chrome-cast03.webp','plum-cast03.webp','bronze-cast03.webp','copper-inertia.webp','android-inertia.webp','curls-inertia.webp']){
    assert.match(home,new RegExp(img.replace('.','\\.')));
    assert.ok(existsSync(path.join(root,'lab/visuals/character-casting',img)));
  }
  assert.match(home,/character-home\.css\?v=20261102-eight-photos1/);
  assert.match(css,/@media\(max-width:700px\)/);
  assert.match(css,/font-family:PV Casting Display/);
  assert.ok(css.includes('border-radius:999px'), 'character CTA should be rounded');
  assert.match(css,/overflow-x:auto/);
  assert.match(css,/scroll-snap-type:none/);
  assert.doesNotMatch(css,/84svh|__world|font-style:italic/);
  for(const file of ['russo-one-latin-v18.woff','rajdhani-medium-latin-v17.woff','rajdhani-semibold-latin-v17.woff']){
    assert.ok(existsSync(path.join(root,'lab/fonts',file)));
  }
  assert.doesNotMatch(css,/#studio-header|\.mc-home|\.pv-showcase/);
});
test('legacy character creation navigates to the dedicated form without billing or generation',()=>{
  const script=[...studio.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(match=>match[1])
    .find(source=>source.includes("get('createCharacter')"));
  assert.ok(script,'The legacy creation URL must still have a handler');
  for(const [search,redirects] of [['?createCharacter=1',true],['?tool=image&createCharacter=1',true],
    ['?tool=video&createCharacter=1',false],['?tool=image',false]]){
    const calls=[];
    runInNewContext(script,{URLSearchParams,URL,location:{search,href:'https://pvlab.studio/studio'+search,
      replace:url=>calls.push(String(url))}});
    assert.deepEqual(calls,redirects?['https://pvlab.studio/character-studio.html?view=create']:[]);
  }
});

test('character CTA follows the owner-approved text-only action design',()=>{
  const cta=home.match(/<button class="lab-character-home__action"[^>]*>(.*?)<\/button>/s)?.[1];
  assert.equal(cta,'Create your character');
});

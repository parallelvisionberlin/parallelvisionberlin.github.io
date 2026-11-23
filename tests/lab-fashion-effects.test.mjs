import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {FASHION_EFFECTS,getFashionEffect,validateFashionTemplatePhoto} from '../lab/fashion-effects.js';

const html=readFileSync(new URL('../lab/studio.html',import.meta.url),'utf8');
const js=readFileSync(new URL('../lab/lab.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../lab/fashion-effects.css',import.meta.url),'utf8');
const poster=readFileSync(new URL('../lab/visuals/effects-fashion/night-flash-couture.svg',import.meta.url),'utf8');

test('fashion collection is separate and follows the preserved six video templates',()=>{
  assert.equal(FASHION_EFFECTS.length,1);
  assert.equal(getFashionEffect('night-flash-couture').name,'Night Flash Couture');
  assert.equal(getFashionEffect('not-real'),null);
  const video=html.indexOf('id="video-effects-grid"');
  const videoNotice=html.indexOf('class="video-effects-disclaimer"',video);
  const fashion=html.indexOf('id="fashion-effects-section"',video);
  assert.ok(video>0&&videoNotice>video&&fashion>videoNotice);
  assert.equal((html.match(/id="fashion-effects-grid"/g)||[]).length,1);
  assert.match(css,/#fashion-effects-grid/);
  assert.match(css,/\.fashion-effect-input/);
  assert.match(html,/fashion-effects\.css\?v=20261123-fashion-templates1/);
});

test('source fashion photograph is a valid WebP embedded in a self-contained poster',()=>{
  const m=poster.match(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/);
  assert.ok(m,'Poster includes a local embedded photographic asset');
  const bytes=Buffer.from(m[1],'base64');
  assert.equal(bytes.subarray(0,4).toString(),'RIFF');
  assert.equal(bytes.subarray(8,12).toString(),'WEBP');
  assert.equal(getFashionEffect('night-flash-couture').posterImage,'./visuals/effects-fashion/night-flash-couture.svg');
});

test('prepare is priced Image Studio reference setup, not a hidden paid job',()=>{
  const fx=FASHION_EFFECTS[0];
  assert.match(fx.direction,/@Image1/);
  assert.match(fx.direction,/@Image2/);
  assert.match(fx.direction,/@Image3/);
  for(const role of ['base','identity','outfit'])assert.match(js,new RegExp("role:'"+role+"'"));
  assert.match(js,/mountFashionEffectsGallery\(\$\('fashion-effects-grid'\)/);
  assert.match(js,/if\(file\|\|references\.length\|\|\$\('prompt'\)\.value\.trim\(\)\|\|moodUI\.active\(\)\)/);
  assert.match(js,/await addReferences\(\[scene,uploads\.person,uploads\.garment\]/);
  assert.match(js,/Review the Image Studio settings and price before Generate/);
});

test('both person and garment files are validated without uploading or charging',()=>{
  const good={type:'image/jpeg',size:2048};
  assert.equal(validateFashionTemplatePhoto(good),good);
  assert.throws(()=>validateFashionTemplatePhoto(null),/JPG/);
  assert.throws(()=>validateFashionTemplatePhoto({type:'image/svg+xml',size:200}),/JPG/);
  assert.throws(()=>validateFashionTemplatePhoto({type:'image/png',size:21*1024*1024}),/20 MB/);
});

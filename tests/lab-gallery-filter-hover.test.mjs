import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const source=readFileSync(new URL('../lab/lab.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../lab/studio.html',import.meta.url),'utf8');

test('Image filter categories open on deliberate desktop mouse hover',()=>{
  assert.match(source,/trigger\.addEventListener\('pointerenter',event=>\{/);
  assert.match(source,/event\.pointerType!=='mouse'/);
  assert.match(source,/matchMedia\('\(hover: hover\) and \(pointer: fine\)'\)\.matches/);
  assert.match(source,/setTimeout\(\(\)=>\{\s*if\(\$\('image-gallery-filters'\)\.open&&trigger\.matches\(':hover'\)\)setGalleryFilterSection\(which,true\);\s*\},125\)/);
  assert.match(source,/trigger\.addEventListener\('pointerleave',\(\)=>clearTimeout\(galleryFilterHoverTimer\)\)/);
});
test('Click still toggles desktop/touch/keyboard categories; hover never changes selected filter',()=>{
  assert.match(source,/trigger\.addEventListener\('click',\(\)=>\{\s*clearTimeout\(galleryFilterHoverTimer\);\s*const expanded=trigger\.getAttribute\('aria-expanded'\)==='true';\s*setGalleryFilterSection\(which,!expanded\);/);
  assert.match(source,/function setGalleryFilterSection\(which,open\)/);
  assert.match(source,/galleryFilterHoverTimer=setTimeout/);
  assert.doesNotMatch(source.slice(source.indexOf("trigger.addEventListener('pointerenter'"),source.indexOf("trigger.addEventListener('pointerleave'")),/selectGalleryFilter\(/);
  assert.match(html,/lab\.js\?v=20261123-gallery-filter-nocatchall1/);
});

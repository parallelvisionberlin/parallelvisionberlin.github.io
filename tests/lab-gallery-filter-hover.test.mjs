import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const source=readFileSync(new URL('../lab/lab.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../lab/image-studio.css',import.meta.url),'utf8');
const html=readFileSync(new URL('../lab/studio.html',import.meta.url),'utf8');

test('desktop hover opens a category deliberately and closes it on leaving heading plus options',()=>{
  assert.match(source,/trigger\.addEventListener\('pointerenter',event=>\{/);
  assert.match(source,/event\.pointerType!=='mouse'/);
  assert.match(source,/matchMedia\('\(hover: hover\) and \(pointer: fine\)'\)\.matches/);
  assert.match(source,/galleryFilterHoverTimer=setTimeout\(\(\)=>\{/);
  assert.match(source,/galleryFilterHoverSection=which/);
  assert.match(source,/\},125\);/);
  assert.match(source,/trigger\.parentElement\.addEventListener\('pointerleave',event=>\{/);
  assert.match(source,/galleryFilterCloseTimer=setTimeout\(\(\)=>\{/);
  assert.match(source,/if\(galleryFilterHoverSection===which&&!trigger\.parentElement\.matches\(':hover'\)\)/);
  assert.match(source,/setGalleryFilterSection\('',false\);/);
  assert.match(source,/\},110\);/);
  assert.match(css,/#image-gallery-filters \.gallery-filter-section\.is-expanded\{z-index:6\}/);
});
test('click works on mobile and keyboard without unwanted hover-close; the menu is compact',()=>{
  assert.match(source,/trigger\.addEventListener\('click',\(\)=>\{/);
  assert.match(source,/galleryFilterHoverSection=''; \/\/ A deliberate click remains open until dismissed\./);
  assert.match(source,/function setGalleryFilterSection\(which,open\)/);
  const first=source.indexOf("trigger.addEventListener('pointerenter'");
  const last=source.indexOf("trigger.addEventListener('pointerleave'",first);
  assert.doesNotMatch(source.slice(first,last),/selectGalleryFilter\(/);
  assert.match(css,/width:296px;max-width:calc\(100vw - 18px\)/);
  assert.match(css,/position:absolute;top:100%;left:0;right:0;z-index:10/);
  assert.match(css,/box-sizing:border-box;max-height:min\(280px,54dvh\);overflow-y:auto/);
  assert.match(css,/#history-filter-mood-options\{\s*display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(html,/lab\.js\?v=20261123-gallery-dropdown-hoverclose1/);
  assert.match(html,/image-studio\.css\?v=20261123-dropdown-compact-hoverclose1/);
});

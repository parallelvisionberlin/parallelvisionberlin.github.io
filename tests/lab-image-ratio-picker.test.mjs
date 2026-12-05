import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ratioShape} from '../lab/image-ratio-picker.js';

const studio=readFileSync(new URL('../lab/studio.html',import.meta.url),'utf8');
const script=readFileSync(new URL('../lab/lab.js',import.meta.url),'utf8');
const picker=readFileSync(new URL('../lab/image-ratio-picker.js',import.meta.url),'utf8');
const styles=readFileSync(new URL('../lab/image-ratio-picker.css',import.meta.url),'utf8');

test('ratio pictograms are proportional and fit the compact menu',()=>{
  assert.deepEqual(ratioShape('16:9'),{width:19,height:11});
  assert.deepEqual(ratioShape('9:16'),{width:8,height:14});
  assert.deepEqual(ratioShape('1:1'),{width:14,height:14});
  assert.deepEqual(ratioShape('auto','Auto · 4:3'),{width:19,height:14});
  assert.deepEqual(ratioShape('source'),{width:17,height:11});
  assert.deepEqual(ratioShape('source','Auto · 3:4'),{width:11,height:14});
});
test('new popover keeps the original authoritative ratio select and model-limited options',()=>{
  assert.match(studio,/<select id="image-composer-ratio" data-deck-control="ratio" aria-label="Aspect ratio"><\/select>/);
  assert.match(studio,/id="image-composer-ratio-trigger"[^>]*aria-haspopup="listbox"/);
  assert.match(studio,/id="image-composer-ratio-menu" role="listbox"/);
  assert.match(script,/synchronizeComposerSelect\(copy,real\)/);
  assert.match(script,/imageRatioPicker\.sync\(\)/);
  assert.match(picker,/const choices=\(\)=>\[\.\.\.select\.options\]/);
  assert.match(picker,/select\.dispatchEvent\(new Event\('input'/);
  assert.match(picker,/select\.dispatchEvent\(new Event\('change'/);
  assert.match(picker,/root\.classList\.add\('pv-ratio-ready'\)/);
  assert.match(picker,/window\.__PV_LAB_NATIVE__===1/);
});
test('hover brightness and selected controls do not alter deck size or provider settings',()=>{
  assert.match(styles,/filter:brightness\(1\.10\)/);
  assert.match(styles,/\.pv-ratio-option\.is-selected/);
  assert.match(styles,/max-width:85px!important/);
  assert.match(styles,/#image-composer-ratio-menu\[hidden\]\s*\{\s*display:none!important/);
  assert.match(script,/\['image-composer-ratio','ratio'\]/);
  assert.match(studio,/image-ratio-picker\.css\?v=20261123-compact-coherent1/);
  assert.match(studio,/lab\.js\?v=20261123-ratio-coherent1/);
});

test('ratio popover matches compact reference hierarchy without stacking trigger contents',()=>{
  assert.match(styles,/\.composer-ratio-shell\.pv-ratio-ready #image-composer-ratio-trigger\{/);
  assert.doesNotMatch(styles,/\.composer-ratio-shell\.pv-ratio-ready \.composer-ratio-shell\.pv-ratio-ready #image-composer-ratio-trigger/);
  assert.match(styles,/flex-direction:row!important/);
  assert.match(styles,/flex-wrap:nowrap!important/);
  assert.match(styles,/width:85px!important/);
  assert.match(styles,/\.pv-ratio-heading/);
  assert.match(styles,/width:148px!important/);
  assert.match(picker,/visualOrder=\['9:16','3:4','2:3','1:1','4:3','16:9','3:2','21:9'\]/);
  assert.match(picker,/menu\.style\.left='0'/);
  assert.match(picker,/if\(keyboard\)trigger\.focus/);
});

test('PV Still has exactly one real aspect-ratio control, including with no source photo',()=>{
  assert.match(script,/\['image-composer-ratio',isSoul2\(\)\?'hf-bar-ratio':'ratio'\]/);
  assert.match(script,/const stillRatio=copy==='image-composer-ratio'&&isSoul2\(\)/);
  assert.match(script,/const control=\$\(stillRatio\?'hf-bar-ratio':real\)/);
  assert.match(script,/control\.dispatchEvent\(new Event\(stillRatio\?'change':'input'/);
  assert.match(script,/\$\('hf-bar-ratio'\)\.closest\('\.hf-bar-control'\)\.hidden=!active\|\|!native/);
  assert.match(script,/\$\('image-composer-ratio'\)\.parentElement\.hidden=!isSoul2\(\)&&\$\('ratio-control'\)\.hidden/);
  assert.match(script,/sourceOption\.textContent='Auto · '\+ratio/);
  assert.match(script,/sourceOption\.disabled=!sourceUrl/);
  assert.match(script,/realId==='hf-bar-ratio'&&option\.disabled/);
  assert.match(script,/if\(!sourceUrl&&\$\('hf-bar-ratio'\)\.value==='source'\)/);
  assert.match(script,/\$\('hf-bar-ratio'\)\.value='16:9'/);
  assert.match(picker,/current\?\.value==='source'\?'Auto'/);
  assert.match(studio,/lab\.js\?v=20261123-soul2-unified-ratio1/);
});

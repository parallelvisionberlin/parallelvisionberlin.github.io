import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

const manifest=JSON.parse(readFileSync(new URL('./fixtures/alter-skin-collection.json',import.meta.url),'utf8'));
const html=readFileSync(new URL('../lab/beauty.html',import.meta.url),'utf8');
const panel=html.slice(html.indexOf('id="beauty-panel-skin"'),html.indexOf('</fieldset>',html.indexOf('id="beauty-panel-skin"')));
const ids=['natural','dewy','matte','satin','refined','luminous','soft-matte','fresh'];

test('Skin retains every exact approved master, preview and card from the recovered release',()=>{
 assert.deepEqual(Object.keys(manifest),ids);
 for(const variants of Object.values(manifest)){
  assert.deepEqual(Object.keys(variants),['master','preview','card']);
  for(const [kind,asset] of Object.entries(variants)){
   const bytes=readFileSync(new URL('../'+asset.path,import.meta.url));
   assert.equal(bytes.length,asset.bytes);
   assert.equal(createHash('sha256').update(bytes).digest('hex'),asset.sha256,asset.path);
   assert.equal(bytes.subarray(0,4).toString(),'RIFF');
   assert.equal(bytes.subarray(8,12).toString(),'WEBP');
   assert.deepEqual(asset.dimensions,kind==='master'?[1122,1402]:kind==='preview'?[896,896]:[384,384]);
  }
 }
});

test('Skin compact cards and expanded previews use separate approved delivery files',()=>{
 assert.equal((panel.match(/data-beauty-original/g)||[]).length,1);
 assert.deepEqual([...panel.matchAll(/data-value="([^"]+)"/g)].map(match=>match[1]),['keep',...ids]);
 for(const id of ids){
  const variants=manifest[id];
  const button=panel.match(new RegExp('data-value="'+id+'"[^>]*>\\s*<span class="beauty-choice-photo" data-full-preview="([^"]+)" style="background-image:url\\(\\x27([^\\x27]+)\\x27\\)"'));
  assert.ok(button,id+' has an independent expanded preview');
  assert.equal(button[1],'./'+variants.preview.path.slice(4));
  assert.equal(button[2],'./'+variants.card.path.slice(4));
 }
 const css=readFileSync(new URL('../lab/beauty-category-labels.css',import.meta.url),'utf8');
 assert.match(css,/#beauty-panel-skin \.beauty-choice-list \.beauty-choice-photo \{filter:none\}/);
});

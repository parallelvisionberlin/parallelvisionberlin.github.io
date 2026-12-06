import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {beautyLookCatalog as catalog} from '../lab/beauty-look-catalog.js';

const manifest=JSON.parse(readFileSync(new URL('./fixtures/alter-light-collection.json',import.meta.url),'utf8'));
const html=readFileSync(new URL('../lab/beauty.html',import.meta.url),'utf8');
const panel=html.slice(html.indexOf('id="beauty-panel-light"'),html.indexOf('</fieldset>',html.indexOf('id="beauty-panel-light"')));
const ids=['daylight','softbox','flash','side','low-key','window','rim','high-key'];
const sha=b=>createHash('sha256').update(b).digest('hex');

test('ALTER Light preserves all eight approved native masters and both exact delivery derivatives',()=>{
 assert.deepEqual(Object.keys(manifest).sort(),[...ids].sort());
 const hashes=new Set();
 for(const id of ids){
  const variants=manifest[id];
  assert.deepEqual(Object.keys(variants).sort(),['card','master','preview']);
  for(const [kind,asset] of Object.entries(variants)){
   const size=kind==='master'?1254:kind==='preview'?896:384;
   assert.equal(asset.path,'lab/visuals/beauty/atelier/light-20261205/'+id+'-'+kind+(kind==='master'?'.png':'.webp'));
   const buf=readFileSync(new URL('../'+asset.path,import.meta.url));
   assert.equal(buf.length,asset.bytes,asset.path);
   assert.equal(sha(buf),asset.sha256,asset.path);
   assert.ok(!hashes.has(asset.sha256),'No duplicate assets: '+asset.path);
   hashes.add(asset.sha256);
   assert.deepEqual(asset.dimensions,[size,size]);
   if(kind==='master'){
    assert.equal(buf.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
    assert.equal(buf.subarray(12,16).toString(),'IHDR');
    assert.deepEqual([buf.readUInt32BE(16),buf.readUInt32BE(20)],[size,size]);
   }else{
    assert.equal(buf.subarray(0,4).toString(),'RIFF');
    assert.equal(buf.subarray(8,16).toString(),'WEBPVP8 ');
    assert.equal(buf.subarray(23,26).toString('hex'),'9d012a');
    assert.deepEqual([buf.readUInt16LE(26)&0x3fff,buf.readUInt16LE(28)&0x3fff],[size,size]);
   }
  }
 }
 assert.equal(hashes.size,24);
});

test('ALTER Light maps Original and eight presets to the matching independent card and expanded preview',()=>{
 assert.deepEqual(catalog.light.map(x=>x.id),['keep',...ids]);
 assert.equal(catalog.light[0].image,null);
 assert.equal(catalog.light[0].preview,'');
 assert.equal((panel.match(/data-beauty-original/g)||[]).length,1);
 assert.deepEqual([...panel.matchAll(/data-value="([^"]+)"/g)].map(m=>m[1]),['keep',...ids]);
 for(const id of ids){
  const {card,preview}=manifest[id];
  const option=catalog.light.find(x=>x.id===id);
  assert.equal(option.image,'./'+card.path.slice(4));
  assert.equal(option.preview,'./'+preview.path.slice(4));
  const button=panel.match(new RegExp('data-value="'+id+'"[^>]*>\\s*<span class="beauty-choice-photo" data-full-preview="([^"]+)" style="background-image:url\\(\\x27([^\\x27]+)\\x27\\)"'));
  assert.ok(button,id+' has its own full-size preview');
  assert.equal(button[1],option.preview);
  assert.equal(button[2],option.image);
  assert.ok(panel.includes('<span class="beauty-choice-name">'+option.label+'</span>'));
 }
 const css=readFileSync(new URL('../lab/beauty-category-labels.css',import.meta.url),'utf8');
 assert.match(css,/#beauty-panel-light \.beauty-choice-list \.beauty-choice-photo \{filter:none\}/);
});

for(const group of ['color']) test('ALTER '+group+': eight unique relevant photographic previews preserve labels and generation settings',()=>{
 const options=catalog[group];
 assert.equal(options.length,9);
 assert.equal(options[0].id,'keep');
 assert.equal(options[0].image,null);
 const images=options.slice(1).map(x=>x.image);
 assert.equal(new Set(images).size,8);
 for(const item of options.slice(1)){
  assert.match(item.image,new RegExp('^\\./visuals/beauty/atelier/alter-'+group+'-.*-20261107\\.webp$'));
  const url=item.image;
  const file=new URL('../lab/'+url.slice(2),import.meta.url);
  const img=readFileSync(file);
  assert.ok(img.length>5500);
  assert.equal(img.subarray(0,4).toString(),'RIFF');
  const button=html.match(new RegExp('<button type="button" data-beauty-choice="beauty-'+group+'" data-value="'+item.id+'"[^>]*?>\\s*<span class="beauty-choice-photo" style="background-image:url\\(\\x27([^\\x27]+)\\x27\\)"','s'));
  assert.ok(button,'Photo missing from visible '+group+'/'+item.id+' card');
  assert.equal(button[1],url);
  assert.ok(html.includes('<span class="beauty-choice-name">'+item.label+'</span>'));
 }
});

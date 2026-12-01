import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {beautyLookCatalog} from '../lab/beauty-look-catalog.js';
import {beautySettings,validateBeautyQuote} from '../lab/beauty-settings.js';
const html=readFileSync(new URL('../lab/beauty.html',import.meta.url),'utf8');
const css=readFileSync(new URL('../lab/beauty-makeup-expansion-20261108.css',import.meta.url),'utf8');
test('31 choices: 30 unique photographic makeup references and backend-safe settings',()=>{
 const catalog=beautyLookCatalog.makeup;
 assert.equal(catalog.length,31);
 assert.equal(catalog[0].id,'keep');
 assert.equal(new Set(catalog.map(x=>x.id)).size,31);
 assert.equal(new Set(catalog.slice(1).map(x=>x.image)).size,30);
 for(const option of catalog){
  assert.ok(html.includes('data-beauty-choice="beauty-makeup" data-value="'+option.id+'"'));
  if(option.id==='keep')continue;
  const p=new URL('../lab/'+option.image.slice(2),import.meta.url);
  assert.ok(statSync(p).size>(option.image.endsWith('-20261119.webp')?6000:11000),option.id);
  assert.ok(option.image.endsWith('-20261119.webp') || option.image==='./visuals/beauty/atelier/portraits-20261201/'+option.id+'-card.webp',option.id);
  const b=readFileSync(p);
  assert.equal(b.subarray(0,4).toString(),'RIFF');
  assert.equal(b.subarray(8,12).toString(),'WEBP');
  assert.ok(html.includes(option.image));
  const settings=beautySettings({makeup:option.id});
  assert.ok(settings.prompt.includes(option.instruction));
  const q={id:'test',creditCost:25,expiresAt:2000,settings:{...settings,referenceSourceIds:['source','makeup-reference']}};
  assert.equal(validateBeautyQuote(q,settings,'source',1000,'makeup-reference'),q);
 }
});
test('Makeup has internal vertical scroll, other four tabs and hero remain unchanged',()=>{
 assert.match(html,/beauty-makeup-expansion-20261108\.css\?v=20261108-makeup2/);
 assert.match(css,/#beauty-panel-makeup \.beauty-choice-list/);
 assert.match(css,/overflow-y:\s*auto/);
 assert.match(css,/grid-auto-rows/);
 assert.match(css,/calc\(100% - 8px\)/);
 assert.match(css,/background-position: center 37%/);
 assert.doesNotMatch(css,/background-image|\.beauty-editor-grid|\.beauty-photo|\.beauty-looks-list|\.beauty-edit-panel/);
 assert.equal((html.match(/data-beauty-choice="beauty-makeup"/g)||[]).length,31);
 for(const cat of ['hair','skin','light','color'])assert.equal((html.match(new RegExp('data-beauty-choice="beauty-'+cat+'"','g'))||[]).length,cat==='hair'?25:9);
 assert.equal((html.match(/data-look="/g)||[]).length,20);
});

import {makeupGenerationReferences,makeupGenerationReference} from '../lab/beauty-makeup-references.js';
test('Makeup presentation and generation references have independent explicit mappings',()=>{
 const choices=beautyLookCatalog.makeup.filter(x=>x.id!=='keep');
 assert.deepEqual(Object.keys(makeupGenerationReferences).sort(),choices.map(x=>x.id).sort());
 assert.equal(makeupGenerationReference('keep'),null);
 assert.throws(()=>makeupGenerationReference('missing'),/unavailable/);
 for(const option of choices){
  const ref=makeupGenerationReference(option.id);
  const bytes=readFileSync(new URL('../lab/'+ref.image.slice(2),import.meta.url));
  assert.equal(bytes.subarray(0,4).toString(),'RIFF');
  assert.equal(bytes.subarray(8,12).toString(),'WEBP');
  assert.ok(['thumbnail-fallback','approved-master'].includes(ref.quality));
  if(ref.quality==='thumbnail-fallback'){
   const original=option.image.includes('/portraits-20261201/')?'./visuals/beauty/atelier/alter-makeup-'+option.id+'-20261108-v2.webp':option.image;
   assert.equal(ref.image,original,'The approved generation input for '+option.id+' stays pinned');
  }
  else {
   assert.notEqual(ref.image,option.image);
   assert.ok(ref.image.startsWith('./visuals/beauty/references/'));
   const tag=bytes.subarray(12,16).toString();
   let w,h;
   if(tag==='VP8 '){w=bytes.readUInt16LE(26)&16383;h=bytes.readUInt16LE(28)&16383;}
   else if(tag==='VP8X'){w=1+bytes.readUIntLE(24,3);h=1+bytes.readUIntLE(27,3);}
   else if(tag==='VP8L'){const packed=bytes.readUInt32LE(21);w=1+(packed&16383);h=1+((packed>>>14)&16383);}
   assert.ok(Math.min(w,h)>=1024&&Math.max(w,h)<=1536,option.id+' master must meet native size target');
  }
  assert.equal(beautySettings({makeup:option.id}).referenceRoles.length,2);
 }
 const runtime=readFileSync(new URL('../lab/beauty.js',import.meta.url),'utf8');
 const settings=readFileSync(new URL('../lab/beauty-settings.js',import.meta.url),'utf8');
 assert.match(settings,/const option=makeupGenerationReference\(makeup\)/);
 assert.match(runtime,/for\(const option of beautyReferenceAssets\(controls\)\)/);
 assert.match(runtime,/fetch\(new URL\(option\.image,import\.meta\.url\)/);
 assert.doesNotMatch(runtime,/beautyLookCatalog\.makeup\.find/);
});

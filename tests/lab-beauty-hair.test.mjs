import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {beautySettings,beautyReferenceAssets,validateBeautyQuote} from '../lab/beauty-settings.js';
const inventory=JSON.parse(readFileSync(new URL('./fixtures/alter-hair-collection.json',import.meta.url)));
const html=readFileSync(new URL('../lab/beauty.html',import.meta.url),'utf8');
const styles=inventory.filter(entry=>entry.type==='hairstyle');
const colors=inventory.filter(entry=>entry.type==='color');

test('Each Hair option presents the approved thumbnail and stages a separate native-size derivative',()=>{
 assert.equal(styles.length,24);assert.equal(colors.length,6);
 assert.equal(new Set(inventory.map(entry=>entry.id)).size,30);
 assert.deepEqual([...new Set(inventory.map(entry=>entry.category))],['Sleek & Sculptural','Texture & Volume','Cuts & Silhouettes','Editorial & Couture','Hair Color']);
 for(const entry of inventory){
  const field=entry.type==='color'?'hairColor':'hair';
  const [asset]=beautyReferenceAssets({makeup:'keep',[field]:entry.id});
  assert.equal(asset.image,entry.reference);
  const button=html.split('data-value="'+entry.id+'"')[1].split('</button>')[0];
  assert.ok(button.includes(entry.preview));assert.notEqual(entry.preview,entry.reference);
  for(const kind of ['reference','preview']){
   const bytes=readFileSync(new URL('../lab/'+entry[kind],import.meta.url));
   assert.equal(createHash('sha256').update(bytes).digest('hex'),entry[kind+'Sha256']);
   if(kind==='reference'){
    assert.equal(bytes.toString('ascii',12,16),'VP8 ');
    assert.deepEqual([bytes.readUInt16LE(26)&16383,bytes.readUInt16LE(28)&16383],entry.nativeDimensions);
   }
  }
  const single=beautySettings({makeup:'keep',[field]:entry.id});
  assert.match(single.prompt,field==='hair'?/Preserve the original hair colour/:/Preserve the original haircut, hairstyle, length and texture/);
 }
});

test('All hairstyle and shade pairs bind the ordered references and suppress them at zero strength',()=>{
 for(const style of styles)for(const shade of colors){
  const controls={makeup:'keep',hair:style.id,hairColor:shade.id};
  const settings=beautySettings(controls);
  assert.deepEqual(beautyReferenceAssets(controls).map(asset=>asset.image),[style.reference,shade.reference]);
  assert.deepEqual(settings.referenceRoles.map(r=>r.role),['base','custom','custom']);
  const quote={id:'q',creditCost:25,expiresAt:2000,settings:{...settings,referenceSourceIds:['portrait','style','shade']}};
  assert.equal(validateBeautyQuote(quote,settings,'portrait',1000,['style','shade']),quote);
  assert.throws(()=>validateBeautyQuote(quote,settings,'portrait',1000,['shade','style']));
  assert.deepEqual(beautyReferenceAssets({...controls,strength:0}),[]);
  assert.equal(beautySettings({...controls,strength:0}).referenceRoles.length,1);
 }
});

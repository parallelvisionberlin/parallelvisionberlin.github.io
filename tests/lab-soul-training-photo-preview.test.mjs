import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const js=readFileSync('lab/soul.js','utf8');
const html=readFileSync('lab/studio.html','utf8');
const css=readFileSync('lab/soul.css','utf8');
const app=readFileSync('lab/lab.js','utf8');

test('training photos are visible, removable and accessible before submission',()=>{
  for(const id of ['soul-photo-preview','soul-photo-clear','soul-photo-drop','soul-photo-guidance','soul-photo-count'])
    assert.match(html,new RegExp('id="'+id+'"'));
  assert.match(html,/id="soul-photo-preview"[^>]*role="list"[^>]*hidden/);
  assert.match(js,/URL\.createObjectURL\(file\)/);
  assert.match(js,/URL\.revokeObjectURL\(url\)/);
  assert.match(js,/setAttribute\('role','listitem'\)/);
  assert.match(js,/aria-label','Remove training photo/);
  assert.match(js,/trainingPhotos\.splice\(index,1\)/);
});
test('picker and drop files accumulate into the same exact submitted dataset',()=>{
  assert.match(js,/let trainingPhotos=\[\]/);
  assert.match(js,/function addTrainingPhotos\(files\)/);
  assert.match(js,/trainingPhotos\.push\(file\)/);
  assert.match(js,/addTrainingPhotos\(\[\.\.\.\(\$\('soul-photos'\)\.files\|\|\[\]\)\]\)/);
  assert.match(js,/soulDrop\.addEventListener\('drop'/);
  assert.match(js,/const name=\$\('soul-name'\)\.value\.trim\(\),files=trainingPhotos\.slice\(\)/);
  assert.doesNotMatch(js,/const name=.+files=\[\.\.\.\(\$\('soul-photos'\)/);
  assert.match(js,/trainingPhotos\.length>=80/);
  assert.match(js,/if\(seen\.has\(key\)\)/);
  assert.match(js,/if\(files\.length<20\|\|files\.length>80\)/);
  assert.match(js,/clearTrainingPhotos\(\);\$\('soul-consent'\)\.checked=false/);
});
test('modal design stays scoped to Soul and is responsive',()=>{
  assert.match(css,/#soul-dialog \.soul-photo-preview\{display:grid/);
  assert.match(css,/@media\(max-width:620px\)/);
  assert.match(css,/#soul-dialog \.soul-training-fields/);
  assert.match(html,/soul\.css\?v=20261122-photo-gallery1/);
  assert.match(app,/soul\.js\?v=20261127-character-training1/);
  assert.match(html,/lab\.js\?v=20261128-history-sync1[^"]*&characterStudio=20261127-1/);
});

test('runtime: two picks, duplicates, removing, clearing and dropping use one photo collection',()=>{
  const elements=new Map(),revoked=[];let nextURL=0;
  function element(id=''){
    const flags=new Set();
    return {id,value:'',checked:false,files:[],textContent:'',hidden:false,readOnly:false,children:[],attributes:{},listeners:{},className:'',
      classList:{add(k){flags.add(k);},remove(k){flags.delete(k);},toggle(k,on){if(on)flags.add(k);else flags.delete(k);},contains(k){return flags.has(k);}},
      setAttribute(k,v){this.attributes[k]=v;},replaceChildren(...items){this.children=items;},append(...items){this.children.push(...items);},
      addEventListener(k,fn){this.listeners[k]=fn;},contains(){return false;},showModal(){},close(){}};
  }
  const document={getElementById(id){if(!elements.has(id))elements.set(id,element(id));return elements.get(id);},createElement:()=>element()};
  const fakeURL={createObjectURL(){return 'blob:fixture/'+ ++nextURL;},revokeObjectURL(url){revoked.push(url);}};
  // Only remove the module import. Execute the real controller with provider callbacks stubbed.
  const factory=new Function('document','URL','Option','setTimeout','clearTimeout',
    js.replace(/^import .+;\n/,'').replace('export function createSoulController','function createSoulController')+';return createSoulController;');
  const create=factory(document,fakeURL,function Option(label,value){return {label,value};},()=>0,()=>{});
  const controller=create({api:async()=>({characters:[]}),action:fn=>fn(),notify:()=>{},changed:()=>{},owner:()=>true});
  const $=id=>document.getElementById(id);
  const photo=id=>({name:'photo'+id+'.jpg',type:'image/jpeg',size:1000+id,lastModified:1700000000+id});
  controller.configure({soulTrainingEnabled:true});
  controller.prepareTraining({name:'Saved identity',files:[photo(99)]});
  assert.equal($('soul-name').value,'Saved identity');
  assert.equal($('soul-consent').checked,false);
  assert.equal($('soul-photo-count').textContent,'1 / 80');
  $('soul-photo-clear').onclick();
  revoked.length=0;
  const first=Array.from({length:9},(_,i)=>photo(i));
  $('soul-photos').files=first;$('soul-photos').onchange();
  assert.equal($('soul-photo-preview').children.length,9);
  assert.equal($('soul-photo-count').textContent,'9 / 80');
  $('soul-photos').files=Array.from({length:11},(_,i)=>photo(i+9));$('soul-photos').onchange();
  assert.equal($('soul-photo-count').textContent,'20 / 80');
  assert.ok($('soul-photo-count').classList.contains('is-ready'));
  $('soul-photos').files=[first[0]];$('soul-photos').onchange();
  assert.equal($('soul-photo-preview').children.length,20,'same file must not be duplicated');
  const tile=$('soul-photo-preview').children[4];
  tile.children.find(x=>x.className==='soul-photo-remove').onclick();
  assert.equal($('soul-photo-count').textContent,'19 / 80');
  assert.equal(revoked.length,1,'removal revokes its object URL');
  $('soul-photo-clear').onclick();
  assert.equal($('soul-photo-count').textContent,'0 / 80');
  assert.equal($('soul-photo-preview').hidden,true);
  assert.equal(revoked.length,20,'all remaining thumbnails release their object URLs');
  $('soul-photo-drop').listeners.drop({preventDefault(){},stopPropagation(){},dataTransfer:{files:[photo(27),photo(28)]}});
  assert.equal($('soul-photo-count').textContent,'2 / 80');
});

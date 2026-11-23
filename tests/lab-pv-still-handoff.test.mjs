import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';

const source=readFileSync(new URL('../lab/lab.js',import.meta.url),'utf8');
const helperStart=source.indexOf('// PV Still submits a single source File');
const helperEnd=source.indexOf('\nlet ratioSourceKey=',helperStart);
assert.ok(helperStart>0&&helperEnd>helperStart,'Scoped PV Still handoff functions must exist');
const helper=source.slice(helperStart,helperEnd);
const ref=(name,role='identity',id=null)=>({
  file:{name,size:1024,type:'image/png'},role,id,
  width:900,height:1200,url:'reference:'+name,
  thumbUrl:'thumb:'+name,note:'Keep the exact outfit'
});
function setup(references,previous={}){
  const filemeta={textContent:previous.fileMeta||'Previous image'};
  const revoked=[];
  let nextUrl=0;
  const context=createContext({
    references,
    file:previous.file||null,
    sourceId:previous.sourceId||null,
    sourceUrl:previous.sourceUrl||null,
    sourceWidth:previous.sourceWidth||0,
    sourceHeight:previous.sourceHeight||0,
    sourcePixels:previous.sourcePixels||0,
    imageRevision:0,
    URL:{createObjectURL:()=> 'pvstill:borrow'+(++nextUrl)},
    release:url=>revoked.push(url),
    $:id=>{assert.equal(id,'filemeta');return filemeta}
  });
  runInContext(helper+'; globalThis.pvStill={choosePvStillSourceReference,borrowPvStillSource,restorePvStillSource};',context);
  return {context,revoked,filemeta,...context.pvStill};
}
test('Base beats earlier Identity, with source File reused without losing or rewriting any reference',()=>{
  const identity=ref('face.png'),base=ref('pose.png','base','asset-10'),other=ref('outfit.png','outfit');
  const list=[identity,base,other],roles=list.map(r=>r.role),notes=list.map(r=>r.note);
  const oldFile={name:'separate-source.png'};
  const x=setup(list,{file:oldFile,sourceId:'old-id',sourceUrl:'old:source',sourceWidth:1600,sourceHeight:1000,sourcePixels:1600000,fileMeta:'Old file'});
  assert.equal(x.choosePvStillSourceReference(list),base);
  x.borrowPvStillSource();
  assert.equal(x.context.file,base.file);
  assert.equal(x.context.sourceId,'asset-10');
  assert.equal(x.context.sourceWidth,900);
  assert.equal(x.context.sourceHeight,1200);
  assert.equal(x.context.sourceUrl,'pvstill:borrow1');
  assert.deepEqual(list,[identity,base,other]);
  assert.deepEqual(list.map(r=>r.role),roles);
  assert.deepEqual(list.map(r=>r.note),notes);
  assert.deepEqual(x.revoked,[],'Borrow must never revoke Seedream or prior source URLs');
  x.borrowPvStillSource();
  assert.equal(x.context.sourceUrl,'pvstill:borrow1','Repeated model updates do not borrow again');
  x.restorePvStillSource();
  assert.equal(x.context.file,oldFile);
  assert.equal(x.context.sourceId,'old-id');
  assert.equal(x.context.sourceUrl,'old:source');
  assert.equal(x.context.sourceWidth,1600);
  assert.equal(x.context.sourceHeight,1000);
  assert.equal(x.filemeta.textContent,'Old file');
  assert.deepEqual(x.revoked,['pvstill:borrow1'],'Only borrowed URL is released');
  assert.deepEqual(list.map(r=>r.url),['reference:face.png','reference:pose.png','reference:outfit.png']);
});
test('When no Base exists PV Still borrows only the first reference and returns to an empty Seedream source',()=>{
  const first=ref('first.png','none'),second=ref('second.png','identity');
  const x=setup([first,second]);
  assert.equal(x.choosePvStillSourceReference([first,second]),first);
  x.borrowPvStillSource();
  assert.equal(x.context.file,first.file);
  assert.equal(x.context.sourceId,null);
  assert.equal(x.context.sourceUrl,'pvstill:borrow1');
  x.restorePvStillSource();
  assert.equal(x.context.file,null);
  assert.equal(x.context.sourceUrl,null);
  assert.deepEqual(x.revoked,['pvstill:borrow1']);
  assert.deepEqual([first.role,second.role],['none','identity']);
});
test('No input references leaves PV Still source empty without allocating media',()=>{
  const x=setup([]);
  x.borrowPvStillSource();
  assert.equal(x.context.file,null);
  assert.equal(x.context.sourceUrl,null);
  assert.deepEqual(x.revoked,[]);
});
test('Model switching wires one PV Still source, preserves roles and does not change providers',()=>{
  assert.match(source,/if\(pvStillSourceBeforeHandoff&&[\s\S]*?nextTool!=='image'\|\|imageEngine!=='soulpro'\|\|soulProModel!=='soul2'/);
  assert.match(source,/if\(isSoul2\(\)\)borrowPvStillSource\(\)/);
  assert.match(source,/function imageInputReferences\(\)\{return tool==='image'&&\(imageEngine==='zspicy'\|\|isSoul2\(\)\)\?\[\]:references;/);
  assert.match(source,/const items=isSoul2\(\)\?\[\]:references\.filter/);
  assert.match(source,/role\.value=r\.role\|\|'none';role\.disabled=busy\|\|imageEngine==='soulpro'/);
  assert.doesNotMatch(source,/if\(imageEngine==='soulpro'\)r\.role='identity'/);
  assert.match(source,/if\(tool==='image'&&pvStillSourceBeforeHandoff\)\{if\(pvStillSourceBeforeHandoff\.sourceUrl/);
  assert.match(source,/if\(isSoul2\(\)\)return \{engine:'soul2',referenceCount:file\?1:0,referenceMode:'base'\}/);
  const html=readFileSync(new URL('../lab/studio.html',import.meta.url),'utf8');
  assert.match(html,/lab\.js\?v=20261123-pvstill-image-handoff1/);
});

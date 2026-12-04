import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const script=readFileSync(new URL('../lab/lab.js',import.meta.url),'utf8');
const page=readFileSync(new URL('../lab/studio.html',import.meta.url),'utf8');
const start=script.indexOf("  const resolutionSelect=$('hf-bar-resolution');");
const end=script.indexOf("  const ratios=['16:9'",start);
assert.ok(start>0&&end>start,'Soul 2 resolution sync section exists');
const sync=script.slice(start,end);

function preview(native,value='1080p'){
  const select={
    value:'1080p',
    options:[{value:'1080p',textContent:'1080p'},{value:'720p',textContent:'720p'}],
    title:''
  };
  const controls={'hf-bar-resolution':select,'hf-resolution':{value}};
  runInNewContext(sync,{native,$:id=>controls[id]});
  return select;
}

test('PV Still web presents unclipped numeric resolution while preserving real provider values',()=>{
  for(const [value,label] of [['1080p','1080'],['720p','720']]){
    const select=preview(false,value);
    assert.equal(select.value,value);
    assert.equal(select.options.find(o=>o.value===value).textContent,label);
    assert.equal(select.title,'Output resolution · '+value);
  }
  assert.match(script,/\$\('hf-bar-resolution'\)\.onchange=\(\)=>\{\$\('hf-resolution'\)\.value=\$\('hf-bar-resolution'\)\.value/);
});
test('native Higgsfield controls keep their full resolution units',()=>{
  const select=preview(true);
  assert.deepEqual(select.options.map(o=>o.textContent),['1080p','720p']);
});
test('update is a display-only change, not a billing or provider settings change',()=>{
  assert.match(script,/resolutionSelect\.value=\$\('hf-resolution'\)\.value/);
  assert.match(script,/option\.textContent=native\?option\.value:option\.value\.slice\(0,-1\)/);
  assert.match(page,/lab\.js\?v=20261123-pvstill-resolution-glyph1/);
});

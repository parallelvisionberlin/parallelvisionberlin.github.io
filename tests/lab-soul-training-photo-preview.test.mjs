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
  assert.match(app,/soul\.js\?v=20261122-photo-gallery1/);
  assert.match(html,/lab\.js\?v=20261122-soul-photo-gallery1/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('Image details cards describe Replace and Edit operations accurately',()=>{
  const html=readFileSync(new URL('../lab/studio.html',import.meta.url),'utf8');
  const edit=html.match(/<button id="image-detail-edit"[^>]*>[\s\S]*?<\/button>/)?.[0]||'';
  const replace=html.match(/<button id="image-detail-replace"[^>]*>[\s\S]*?<\/button>/)?.[0]||'';
  assert.match(edit,/<strong>Edit<\/strong><small>Remove · Repair Anatomy<\/small>/);
  assert.match(replace,/<strong>Replace<\/strong><small>Character · Outfit · Object · Location<\/small>/);
  assert.doesNotMatch(edit,/Select · Brush · Retouch/);
});

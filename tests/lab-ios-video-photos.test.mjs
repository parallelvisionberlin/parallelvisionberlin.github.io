import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source=readFileSync(new URL('../lab/lab.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../lab/studio.html',import.meta.url),'utf8');
const css=readFileSync(new URL('../lab/video-film-dossier.css',import.meta.url),'utf8');

test('Video Studio offers a distinct Photos action without replacing original MP4 download',()=>{
  assert.match(html,/id="save-video-photos"[^>]*hidden[^>]*>Save to Photos<\/button>/);
  assert.match(html,/id="download" class="quiet" hidden>Download result<\/button>/);
  assert.match(source,/\$\('save-video-photos'\)\.onclick=/);
  assert.match(source,/\$\('download'\)\.onclick=downloadResult;/);
});

test('iOS share uses the authenticated already loaded original MP4 within a user gesture',()=>{
  assert.match(source,/let resultUrl=null, resultBlob=null, resultId=null/);
  assert.match(source,/resultUrl=decodedURL\|\|URL\.createObjectURL\(blob\);resultBlob=blob;/);
  assert.match(source,/resultBlob=null;resultId=null;resultSettings=null;\$\('save-video-photos'\)\.hidden=true/);
  const action=source.split("\\$('save-video-photos').onclick=()=>{")[1]?.split("\\n};")[0];
  assert.ok(action,'Photos click handler exists');
  assert.match(action,/new File\(\[resultBlob\]/);
  assert.match(action,/navigator\.share\(\{files:\[file\]\}\)/);
  assert.doesNotMatch(action,/await\s+(fetch|assetBlob)|assetBlob\(/);
  assert.match(action,/error\?\.name==='AbortError'/);
});

test('mobile stage uses width-based rather than scrolling dynamic-viewport height',()=>{
  assert.match(css,/height:clamp\(340px,112vw,560px\)!important/);
  assert.match(css,/\.canvas video:not\(\[hidden\]\)\{[\s\S]*?object-fit:contain!important;/);
  assert.match(css,/\.stagefoot:has\(#save-video-photos:not\(\[hidden\]\)\)/);
});

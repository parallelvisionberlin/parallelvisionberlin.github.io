import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createToolPromptDrafts} from '../lab/tool-prompt-drafts.js';

const sharedPrompt=()=>({value:''});
test('Wan Video and Image keep independent unsent prompts on repeated navigation',()=>{
  const drafts=createToolPromptDrafts(),field=sharedPrompt();
  field.value='A still portrait of Alma';
  drafts.switch('image','video',field);
  assert.equal(field.value,'','Entering Video cannot copy the Image prompt');
  field.value='Camera follows the subject through the room';
  drafts.switch('video','image',field);
  assert.equal(field.value,'A still portrait of Alma','Image draft is restored');
  drafts.switch('image','video',field);
  assert.equal(field.value,'Camera follows the subject through the room','Video draft is restored');
});

test('Upscaler is promptless and returning restores each editor draft',()=>{
  const drafts=createToolPromptDrafts(),field=sharedPrompt();
  field.value='Image draft';
  drafts.switch('image','upscale',field);
  assert.equal(field.value,'');
  drafts.switch('upscale','video',field);
  assert.equal(field.value,'');
  field.value='Video draft';
  drafts.switch('video','upscale',field);
  assert.equal(field.value,'');
  drafts.switch('upscale','image',field);
  assert.equal(field.value,'Image draft');
  drafts.switch('image','video',field);
  assert.equal(field.value,'Video draft');
});

test('Signing out clears both stored drafts for the next account',()=>{
  const drafts=createToolPromptDrafts(),field=sharedPrompt();
  field.value='Private Image text';drafts.switch('image','video',field);
  field.value='Private Video text';drafts.switch('video','image',field);
  drafts.reset();field.value='';
  drafts.switch('image','video',field);assert.equal(field.value,'');
  drafts.switch('video','image',field);assert.equal(field.value,'');
});

test('Studio tool switch, visible Image mirror and logout use the isolated drafts',()=>{
  const js=readFileSync(new URL('../lab/lab.js',import.meta.url),'utf8');
  const html=readFileSync(new URL('../lab/studio.html',import.meta.url),'utf8');
  assert.match(js,/toolPromptDrafts\.switch\(tool,nextTool,\$\('prompt'\)\)/);
  assert.match(js,/if\(nextTool==='image'\)\$\('image-composer-prompt'\)\.value=\$\('prompt'\)\.value/);
  assert.match(js,/toolPromptDrafts\.reset\(\)/);
  assert.match(js,/\$\('image-composer-prompt'\)\.value=''/);
  assert.match(html,/lab\.js\?v=20261122-prompt-isolation-and-motion-trim1/);
});

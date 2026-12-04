import test from 'node:test';
import assert from 'node:assert/strict';
import {gptImageParameters,gptImageInput,GPT_IMAGE_TEXT,GPT_IMAGE_EDIT,GPT_IMAGE_RATIOS} from '../lab-worker/gpt-image.mjs';
import {imageModelLabel} from '../lab/model-labels.js';
import {prepareMoodPrompt,MOOD_MODELS} from '../lab/moods.js';
import {supportsReferenceGuidance,builtInMoodReferenceCount,compileImagePrompt} from '../lab/reference-guidance.js';
import {modelImageInputIssue} from '../lab/image-model-limits.js';
import {HISTORY_IMAGE_MODEL_LABELS} from '../lab-worker/image-gallery-history.mjs';
const fail=(code,message)=>{throw Error(message);};
const settings={type:'image',engine:'gptimage',mode:'image',prompt:'Natural window light portrait',resolution:'1k',aspectRatio:'3:4'};
const parse=(overrides={},roles=[])=>gptImageParameters({...settings,...overrides},{fail,referenceRoles:roles});
test('GPT Image pins actual provider routes and medium quality independent of client overrides',()=>{
 const p=parse({model:'fake/cheap',provider:'fake',quality:'max',outputFormat:'jpeg'});
 assert.equal(p.provider,'spicy');assert.equal(p.model,GPT_IMAGE_TEXT);
 assert.equal(GPT_IMAGE_EDIT,'openai/gpt-image-2.6-sunburst/edit');
 assert.deepEqual(gptImageInput(p,0),{resolution:'1k',aspect_ratio:'3:4',quality:'medium',num_outputs:1,output_format:'png',background:'auto'});
 for(const resolution of ['1k','2k','4k'])for(const aspectRatio of GPT_IMAGE_RATIOS)assert.equal(parse({resolution,aspectRatio}).aspectRatio,aspectRatio);
 for(const bad of [{resolution:'1.5k'},{aspectRatio:'auto'},{prompt:'x'.repeat(5001)},{mode:'upscale'}])assert.throws(()=>parse(bad));
 assert.throws(()=>parse({},Array(11).fill({role:'none'})),/10 references/);
 assert.throws(()=>gptImageInput(parse(),11),/10 references/);
});
test('GPT references and Moods retain identity roles and actual saved model labels',()=>{
 const p=parse({},[{role:'base'},{role:'identity'}]);
 assert.ok(supportsReferenceGuidance(p));assert.ok(MOOD_MODELS.includes('gptimage'));
 const mood=prepareMoodPrompt(settings.prompt,'midnight-reverie',72,{engine:'gptimage',referenceCount:2});
 assert.equal(mood.error,'');assert.match(mood.prompt,/MIDNIGHT REVERIE/);
 assert.equal(builtInMoodReferenceCount({...p,moodId:'dreamcore'}),3);
 assert.equal(builtInMoodReferenceCount({...p,moodId:'hong-kong-nights'}),2);
 assert.equal(imageModelLabel({engine:'seedream',model:GPT_IMAGE_EDIT}),'GPT Image 2.6');
 assert.equal(imageModelLabel({engine:'gptimage'}),'GPT Image 2.6');
 assert.ok(HISTORY_IMAGE_MODEL_LABELS.has('GPT Image 2.6'));
 assert.match(compileImagePrompt('Preserve face',p.referenceRoles,{...p,referenceSourceIds:['a','b']}),/Preserve face/);
});
test('GPT files exceeding provider limits are blocked before uploads or pricing',()=>{
 assert.equal(modelImageInputIssue('gptimage',[{size:10000000}]),'');
 assert.match(modelImageInputIssue('gptimage',[{size:10000001}]),/10 MB/);
 assert.match(modelImageInputIssue('gptimage',Array(11).fill({size:100})),/10 reference/);
});

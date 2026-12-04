import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {imageModelLabel} from '../lab/model-labels.js';

// Provider-verified engine/model values occur in PV LAB's production jobs.
// The label must describe the model that generated the saved result,
// not the current Studio selection and never a blanket Seedream Pro fallback.
const cases=[
  [{engine:'seedream55',model:'bytedance/seedream-5.5/edit'},'Seedream 5.5'],
  [{engine:'seedream55',model:'bytedance/seedream-5.0-pro/edit'},'Seedream 5 Pro'],
  [{engine:'seedream',model:'bytedance/seedream-5.0-pro/edit'},'Seedream 5 Pro'],
  [{model:'bytedance/seedream-5.0-pro/edit'},'Seedream 5 Pro'], // early owner jobs
  [{engine:'seedreamlite',model:'bytedance/seedream-5.0-lite/text-to-image'},'Seedream 5 Lite'],
  [{engine:'seedreamlite',model:'bytedance/seedream-5.0-lite/edit'},'Seedream 5 Lite'],
  [{engine:'seedreamlite'},'Seedream 5 Lite'], // local preparing card / draft
  [{engine:'qwen3',model:'alibaba/qwen-image-3.0/text-to-image'},'Qwen Image 3.0'],
  [{engine:'qwen3',model:'alibaba/qwen-image-3.0/edit'},'Qwen Image 3.0'],
  [{engine:'zspicy',model:'alibaba/z-image-spicy/text-to-image'},'Z-Image Spicy'],
  [{engine:'flash',provider:'openrouter',model:'bytedance-seed/seedream-5-0-flash'},'Seedream Flash'],
  [{engine:'flash',provider:'spicy',model:'bytedance/seedream-5.0-flash/text-to-image'},'Seedream Flash'],
  [{engine:'flash',provider:'spicy',model:'bytedance/seedream-5.0-flash/edit'},'Seedream Flash'],
  [{engine:'kling',model:'fal-ai/kling-image/v3/text-to-image'},'Kling V3'],
  [{engine:'gemini',model:'gemini-3-pro-image'},'Nano Banana Pro'],
  [{engine:'gemini21',model:'gemini-nano-banana-2.1'},'Nano Banana 2.1'],
  [{engine:'gemini21'},'Nano Banana 2.1'],
  [{engine:'soulpro',soulProModel:'ideogram45',model:'ideogram/v4.5/edit'},'Ideogram 4.5'],
  [{engine:'soulpro',soulProModel:'kontextmax',model:'fal-ai/flux-pro/kontext/max/multi'},'FLUX Kontext Max'],
  [{engine:'soulpro',soulProModel:'soul2',model:'higgsfield-ai/soul/v2/image-to-image'},'Higgsfield Soul 2'],
  [{engine:'soulpro',provider:'higgsfield',mode:'identity-edit'},'PV Soul Pro'],
  [{provider:'higgsfield',mode:'soul-id-training'},'Soul ID training'],
  [{engine:'soul',mode:'reinterpret',model:'alibaba/z-image-turbo-lora/edit'},'PV Soul'],
  [{engine:'soul',model:'alibaba/qwen-image-2512-lora/text-to-image'},'PV Soul'],
  [{engine:'fal',mode:'controlled-pose',model:'fal-ai/flux-general'},'FLUX Controlled Pose'],
  [{engine:'fal',mode:'controlled-repair',model:'fal-ai/flux-general/inpainting'},'FLUX Precision Edit'],
  [{engine:'precision-spicy',provider:'spicy',mode:'controlled-repair',precisionOperation:'anatomy',model:'alibaba/qwen-image-2.1/edit'},'Qwen Image 2.1 Edit'],
  [{engine:'precision-spicy',provider:'spicy',mode:'controlled-repair',precisionOperation:'remove',model:'spicyapi/object-eraser-v1/edit'},'Object Eraser'],
  [{engine:'fashion',model:'fal-ai/fashn/tryon/v1.6'},'FASHN Try-On'],
  [{engine:'fashion',model:'tryon-max'},'FASHN Try-On Max']
];

test('Gallery and detail names preserve the exact image model recorded by every provider',()=>{
 for(const [settings,want] of cases)assert.equal(imageModelLabel(settings),want,JSON.stringify(settings));
});
test('A stale selected engine cannot override a confirmed different provider model',()=>{
 assert.equal(imageModelLabel({engine:'seedream',model:'bytedance/seedream-5.0-lite/edit'}),'Seedream 5 Lite');
 assert.equal(imageModelLabel({engine:'seedreamlite',model:'bytedance/seedream-5.0-pro/edit'}),'Seedream 5 Pro');
 assert.equal(imageModelLabel({engine:'gemini',model:'alibaba/qwen-image-3.0/edit'}),'Qwen Image 3.0');
 assert.equal(imageModelLabel({engine:'seedream',model:'another-provider/new-model'}),'Image model');
 assert.equal(imageModelLabel({engine:'soulpro',soulProModel:'ideogram45',model:'higgsfield-ai/soul/v2/image-to-image'}),'Higgsfield Soul 2');
});
test('Routed Spicy provider takes precedence over a stale FLUX edit mode',()=>{
  assert.equal(imageModelLabel({engine:'fal',mode:'controlled-repair',model:'alibaba/qwen-image-2.1/edit'}),'Qwen Image 2.1 Edit');
});
test('Unknown or incomplete records are never silently called Seedream Pro',()=>{
 for(const unknown of [{},null,{engine:'experimental',model:'next-gen/something'},{provider:'spicy'}])
   assert.equal(imageModelLabel(unknown),'Image model');
});
test('Pending result cards, History, Assets, viewer and price summary share exact model labels',()=>{
 const source=readFileSync(new URL('../lab/lab.js',import.meta.url),'utf8');
 const studio=readFileSync(new URL('../lab/studio.html',import.meta.url),'utf8');
 assert.match(source,/import \{imageModelLabel\} from '\.\/model-labels\.js\?v=/);
 assert.match(source,/function detailModelName\(job\)[\s\S]*?imageModelLabel\(settings\)/);
 assert.match(source,/function galleryImageModelName\(job\)[\s\S]*?return detailModelName\(job\)/);
 assert.match(source,/pendingImageCards\.set\(id,\{id,ratio,settings:selected,title:'Preparing',detail:detailModelName\(\{settings:selected\}\)/);
 assert.match(source,/\$\('image-detail-model'\)\.textContent=detailModelName\(job\)/);
 assert.match(source,/modelLabel=image\?galleryImageModelName\(j\)\.toUpperCase\(\)/);
 assert.match(source,/imageName=p\.mode==='upscale'\?'Upscale':imageModelLabel\(p\)/);
 assert.match(source,/\$\('reference-provider'\)\.textContent=imageModelLabel\(\{engine:imageEngine\}\)/);
 assert.ok(source.includes('isImage?`${imageModelLabel(q.settings)}'),'Quote uses the selected model name');
 assert.match(studio,/modelLabels=\d+/);
 assert.doesNotMatch(source,/function detailModelName\(job\)[\s\S]{0,800}return 'Seedream 5 Pro'/);
});

test('Seedream 5.5 leads the picker and retained 5 Pro is immediately below PV Still',()=>{
  const html=readFileSync(new URL('../lab/studio.html',import.meta.url),'utf8');
  const select=html.match(/<select id="image-engine">([\s\S]*?)<\/select>/)[1];
  const models=[...select.matchAll(/<option value="([^"]+)"[^>]*>/g)].map(x=>x[1]);
  assert.equal(models[0],'seedream55');
  assert.equal(models.indexOf('seedream'),models.indexOf('soulpro')+1);
  assert.equal(new Set(models).size,models.length);
  assert.match(select,/<option value="seedream55" selected>Seedream 5\.5<\/option>/);
});

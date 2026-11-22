import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {wan22LoraParameters,wan22LoraInput,wan22TrainingFamilyFromUrls,WAN22_T2V_LORA,WAN22_I2V_LORA} from '../lab-worker/wan22-lora.mjs';
const fail=(status,message)=>{throw Object.assign(new Error(message),{status});};
const weights={wanLoraHighUrl:'https://cdn.example.com/alma-high.safetensors',wanLoraLowUrl:'https://cdn.example.com/alma-low.safetensors'};
const base={type:'video',engine:'wanlora',mode:'text',prompt:'alma_neri walks across the room',duration:5,resolution:'480p',aspectRatio:'16:9',...weights};
test('Wan 2.2 T2V LoRA uses separate high/low files and no audio',()=>{
 const p=wan22LoraParameters(base,{fail});
 assert.equal(p.model,WAN22_T2V_LORA);
 assert.deepEqual(wan22LoraInput(p),{prompt:base.prompt,duration_seconds:5,resolution:'480p',aspect_ratio:'16:9',high_noise_loras:[{path:weights.wanLoraHighUrl,scale:1}],low_noise_loras:[{path:weights.wanLoraLowUrl,scale:1}]});
 assert.equal(p.audio,false);
});
test('Start frame uses I2V and never sends aspect ratio or unsupported inputs',()=>{
 const p=wan22LoraParameters({...base,mode:'start',duration:8,resolution:'720p',aspectRatio:'auto',wanLoraStrength:0.8,seed:123},{fail});
 assert.equal(p.model,WAN22_I2V_LORA);
 assert.deepEqual(wan22LoraInput(p,{imageUrl:'https://pvlab.example/source.png'}),{
  prompt:base.prompt,duration_seconds:8,resolution:'720p',image_url:'https://pvlab.example/source.png',seed:123,
  high_noise_loras:[{path:weights.wanLoraHighUrl,scale:0.8}],low_noise_loras:[{path:weights.wanLoraLowUrl,scale:0.8}]
 });
});
test('Invalid modes, duration, resolution, weights and non-HTTPS URLs are rejected',()=>{
 for(const overrides of [{mode:'reference'},{duration:6},{resolution:'1080p'},{wanLoraHighUrl:'',wanLoraLowUrl:''},{wanLoraHighUrl:'http://foo.example/a.safetensors'},{wanLoraLowUrl:'https://localhost/a'},{wanLoraStrength:2},{mode:'start',aspectRatio:'16:9'}]){
  assert.throws(()=>wan22LoraParameters({...base,...overrides},{fail}),{status:400});
 }
});
test('Owner only: Worker and customer model listing keep LoRA route unavailable to retail users',()=>{
 const worker=readFileSync(new URL('../lab-worker/worker.mjs',import.meta.url),'utf8');
 assert.match(worker,/if\(p.engine==='wanlora'\)[\s\S]*?isLabCustomer\(env,owner\)/);
 assert.match(worker,/if\(params.engine==='wanlora'&&customer\)/);
 assert.match(worker,/videoEngines:\[\.\.\.publicConfig\(c,!!env\.FAL_KEY\)\.videoEngines,'wanlora'\]/);
});

test('WaveSpeed photo-trained Alma T2V weights cannot be quoted as I2V',()=>{
 const urls={
  wanLoraHighUrl:'https://cdn.example.com/output/u_t2v_A14B_separate_high_noise_lora.safetensors',
  wanLoraLowUrl:'https://cdn.example.com/output/u_t2v_A14B_separate_low_noise_lora.safetensors'
 };
 assert.equal(wan22TrainingFamilyFromUrls(Object.values(urls)),'t2v');
 assert.throws(()=>wan22LoraParameters({...base,...urls,mode:'start',aspectRatio:'auto',wanLoraTrainingFamily:'t2v'},{fail}),{status:409});
 assert.throws(()=>wan22LoraParameters({...base,...urls,mode:'start',aspectRatio:'auto'},{fail}),{status:409});
 assert.throws(()=>wan22LoraParameters({...base,...urls,wanLoraTrainingFamily:'i2v'},{fail}),{status:400});
 const p=wan22LoraParameters({...base,...urls,wanLoraTrainingFamily:'t2v',wanLoraTriggerWord:'alma_neri',prompt:'An adult woman looks toward camera'},{fail});
 assert.equal(p.model,WAN22_T2V_LORA);
 assert.equal(p.prompt,'alma_neri, An adult woman looks toward camera');
 assert.equal(wan22LoraInput(p).high_noise_loras[0].path,urls.wanLoraHighUrl);
 const already=wan22LoraParameters({...base,...urls,wanLoraTriggerWord:'alma_neri',prompt:'alma_neri walks toward camera'},{fail});
 assert.equal(already.prompt,'alma_neri walks toward camera');
});
test('video-trained I2V LoRA remains available for Start Frame only',()=>{
 const urls={wanLoraHighUrl:'https://cdn.example.com/output/u_i2v_A14B_high_noise.safetensors',wanLoraLowUrl:'https://cdn.example.com/output/u_i2v_A14B_low_noise.safetensors'};
 assert.equal(wan22TrainingFamilyFromUrls(Object.values(urls)),'i2v');
 assert.throws(()=>wan22LoraParameters({...base,...urls,mode:'text',wanLoraTrainingFamily:'i2v'},{fail}),{status:409});
 const p=wan22LoraParameters({...base,...urls,mode:'start',aspectRatio:'auto',wanLoraTrainingFamily:'i2v'},{fail});
 assert.equal(p.model,WAN22_I2V_LORA);
});
test('owner UI carries training base and trigger into quote, with an upfront incompatibility guard',()=>{
 const studio=readFileSync(new URL('../lab/studio.html',import.meta.url),'utf8');
 const ui=readFileSync(new URL('../lab/lab.js',import.meta.url),'utf8');
 for(const id of ['wan-lora-training-family','wan-lora-trigger-word','wan-lora-family-note'])assert.match(studio,new RegExp('id="'+id+'"'));
 assert.match(ui,/wanLoraTrainingFamily:\$\('wan-lora-training-family'\)/);
 assert.match(ui,/wanLoraTriggerWord:\$\('wan-lora-trigger-word'\)/);
 assert.match(ui,/function wan22TrainingModeMismatch\(/);
 assert.match(ui,/!wan22TrainingModeMismatch\(\)/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {QWEN21_MASKED_EDIT_MODEL,QWEN21_MASKED_EDIT_TIERS,qwen21MaskedRetouchInput}
  from '../lab-worker/qwen21-masked-retouch.mjs';

const common={
  imageUrl:'https://parallel-vision-lab.parallelvision.workers.dev/input/a?expires=123&signature=x',
  maskUrl:'https://parallel-vision-lab.parallelvision.workers.dev/input/b?expires=123&signature=y',
  prompt:'Remove only the duplicated limb. Reconstruct the bedsheet and natural anatomy; preserve all remaining subjects.'
};

test('Qwen 2.1 Retouch uses the real masked SpicyAPI route with one server-signed source',()=>{
  assert.equal(QWEN21_MASKED_EDIT_MODEL,'alibaba/qwen-image-2.1/edit');
  assert.deepEqual([...QWEN21_MASKED_EDIT_TIERS],['1k','2k']);
  const out=qwen21MaskedRetouchInput(common);
  assert.deepEqual(out,{
    prompt:common.prompt,image_urls:[common.imageUrl],mask_url:common.maskUrl,
    resolution:'1k',output_format:'png',background:'opaque',enable_prompt_expansion:false
  });
  assert.equal('aspect_ratio' in out,false,'masked route must not reframe');
  assert.equal('enable_safety_checker' in out,false,'do not invent a safety-bypass flag');
  assert.equal('model' in out,false,'server chooses the exact route');
  assert.equal('price' in out,false,'only the live Spicy quote can determine charge');
});
test('2k and deterministic seeds are explicit, without changing original prompt',()=>{
  const p=qwen21MaskedRetouchInput({...common,resolution:'2k',seed:42});
  assert.equal(p.resolution,'2k');
  assert.equal(p.seed,42);
  assert.equal(p.prompt,common.prompt);
  assert.equal(p.mask_url,common.maskUrl);
});
test('Mask editing rejects unsupported tiers, multiple references, empty prompts and forged media links',()=>{
  assert.throws(()=>qwen21MaskedRetouchInput({...common,referenceCount:2}),/exactly one/);
  assert.throws(()=>qwen21MaskedRetouchInput({...common,resolution:'1.5k'}),/1k or 2k/);
  assert.throws(()=>qwen21MaskedRetouchInput({...common,prompt:'   '}),/prompt/);
  assert.throws(()=>qwen21MaskedRetouchInput({...common,seed:-1}),/seed/);
  assert.throws(()=>qwen21MaskedRetouchInput({...common,seed:1.5}),/seed/);
  assert.throws(()=>qwen21MaskedRetouchInput({...common,imageUrl:'http://unsafe.example/photo.png'}),/HTTPS/);
  assert.throws(()=>qwen21MaskedRetouchInput({...common,maskUrl:'https://example.com/a.png#frag'}),/HTTPS/);
  assert.throws(()=>qwen21MaskedRetouchInput({...common,maskUrl:'data:image/png;base64,AA'}),/HTTPS/);
});

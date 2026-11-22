import test from 'node:test';
import assert from 'node:assert/strict';
import {soulPromptIdentityMismatch as mismatch} from '../lab/soul-prompt-identity.mjs';

test('Alma lead subject warns when Nina LoRA is selected',()=>{
  assert.deepEqual(mismatch('Alma walking through Tokyo at night, black leather jacket.','Nina FOK',['Nina FOK']),
    {promptName:'Alma',activeName:'Nina FOK'});
  assert.deepEqual(mismatch('A portrait of Alma in Berlin.','Nina FOK',['Nina FOK']),
    {promptName:'Alma',activeName:'Nina FOK'});
});
test('another trained name anywhere in prompt warns',()=>{
  assert.deepEqual(mismatch('Dark hotel suite, portrait of Alma Neri.','Nina FOK',['Nina FOK','Alma Neri']),
    {promptName:'Alma Neri',activeName:'Nina FOK'});
});
test('correct identity, unnamed subjects and ordinary editorial text are uninterrupted',()=>{
  const names=['Nina FOK','Alma Neri'];
  for(const prompt of [
    'Nina walking through Tokyo at night.',
    'Portrait of Nina FOK in Tokyo.',
    'Nina FOK and Alma Neri together.',
    'A cinematic fashion editorial of an adult woman in Tokyo.',
    'Wide shot of a black leather jacket.',
    'Tokyo streets under neon lights.',
    'The model is standing in a hotel room.',
    'A portrait of a woman.',
    '',
  ])assert.equal(mismatch(prompt,'Nina FOK',names),null,prompt);
});
test('no warning when no active character and no substring false positives',()=>{
  assert.equal(mismatch('Alma walking through Tokyo.',null,['Alma']),null);
  assert.equal(mismatch('An Almanac in a dark room.','Nina FOK',[]),null);
});

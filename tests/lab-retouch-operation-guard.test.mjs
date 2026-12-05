import test from 'node:test';
import assert from 'node:assert/strict';
import {removePromptRequestsRepair} from '../lab/retouch-operation-guard.js';

test('Do not send anatomical repair prompts to object deletion model',()=>{
  for(const prompt of ['correct this leg so it makes sense','fix the wrong leg',
    'repair a malformed foot','reshape the shin','adjust anatomy','restore leg'])
    assert.equal(removePromptRequestsRepair(prompt),true,prompt);
});
test('Masked removal remains available with no prompt or genuine erase direction',()=>{
  for(const prompt of ['', 'remove unwanted leg and rebuild the bed',
    'Erase the marked extra object','remove selected body part, keep the adjacent foot',
    'remove the extra object and restore background'])
    assert.equal(removePromptRequestsRepair(prompt),false,prompt);
});

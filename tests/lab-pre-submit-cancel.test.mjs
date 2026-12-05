import test from 'node:test';
import assert from 'node:assert/strict';
import {PRE_SUBMIT_WINDOW_MS,preSubmitDelay,isPreSubmitCancelled,createImagePreparationGate} from '../lab/pre-submit-cancel.js';

function clocked(current=()=>true){
  let time=0,tick=null,clears=0;
  const gate=preSubmitDelay({
    now:()=>time,
    schedule:fn=>{tick=fn;return 1;},
    unschedule:id=>{assert.equal(id,1);clears++;},
    current
  });
  return {gate,advance:ms=>{time=ms;tick();},get clears(){return clears;}};
}

test('five-second grace period never resolves or submits early',async()=>{
  const c=clocked();
  let submissions=0;
  const task=c.gate.promise.then(()=>{submissions++;});
  c.advance(PRE_SUBMIT_WINDOW_MS-1);
  await Promise.resolve();
  assert.equal(submissions,0);
  c.advance(PRE_SUBMIT_WINDOW_MS);
  await task;
  assert.equal(submissions,1);
  assert.equal(c.clears,1);
  assert.equal(c.gate.cancel(),false);
});

test('cancel before expiry prevents any paid call',async()=>{
  const c=clocked();
  let submissions=0;
  const paid=c.gate.promise.then(()=>{submissions++;});
  c.advance(3200);
  assert.equal(c.gate.cancel(),true);
  await assert.rejects(paid,error=>isPreSubmitCancelled(error)&&/No credits charged/.test(error.message));
  assert.equal(submissions,0);
  assert.equal(c.clears,1);
  assert.equal(c.gate.cancel(),false);
});

test('changed account or tool invalidates outstanding grace window',async()=>{
  let valid=true;
  const c=clocked(()=>valid);
  valid=false;
  c.advance(2300);
  await assert.rejects(c.gate.promise,error=>isPreSubmitCancelled(error)&&/session or editor changed/.test(error.message));
  assert.equal(c.clears,1);
});

test('parallel generation holds stay isolated',async()=>{
  const first=clocked(),second=clocked();
  const a=first.gate.promise;
  const b=second.gate.promise;
  first.advance(2000);
  first.gate.cancel();
  await assert.rejects(a,isPreSubmitCancelled);
  second.advance(PRE_SUBMIT_WINDOW_MS);
  await b;
  assert.equal(first.clears,1);
  assert.equal(second.clears,1);
});

test('Image preparation gate dispatches immediately without a timer',()=>{
  const gate=createImagePreparationGate();
  let requests=0;
  gate.check();gate.dispatch();requests++;
  assert.equal(requests,1);
});
test('Image preparation cancellation prevents a paid handoff',()=>{
  const gate=createImagePreparationGate();
  assert.equal(gate.cancel(),true);
  assert.throws(()=>gate.dispatch(),error=>isPreSubmitCancelled(error)&&/No credits charged/.test(error.message));
  assert.equal(gate.cancel(),false);
});
test('Cancellation after a first dispatch does not claim that the first job was refunded',()=>{
  const gate=createImagePreparationGate();
  gate.dispatch();gate.cancel();
  assert.throws(()=>gate.dispatch(),error=>isPreSubmitCancelled(error)&&/Previously submitted images are unchanged/.test(error.message)&&!/No credits charged/.test(error.message));
});
test('Independent Image preparations and changed sessions cannot leak paid requests',()=>{
  let current=true;
  const first=createImagePreparationGate({current:()=>current}),second=createImagePreparationGate();
  current=false;
  assert.throws(()=>first.dispatch(),isPreSubmitCancelled);
  second.dispatch();second.close();
  assert.equal(second.cancel(),false);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const html=readFileSync(new URL('../lab/studio.html',import.meta.url),'utf8');
const start=html.indexOf('const restoreReadySurface=()=>{');
const end=html.indexOf('// A module import may block',start);
assert.ok(start>0&&end>start);

test('foreground restore dismisses only a finished loader and preserves every auth/route guard',()=>{
  for(const block of ['none','not-ready','native-route','studio-route','background']){
    const listeners={},boot={hidden:false};let unlocks=0;
    const document={hidden:block==='background',body:{classList:{contains:()=>block!=='not-ready'}},
      getElementById:id=>{assert.equal(id,'lab-boot');return boot;},addEventListener:(name,fn)=>listeners[name]=fn};
    const root={classList:{contains:name=>name==='pv-native-route-pending'?block==='native-route':block==='studio-route'}};
    new Function('document','root','window','scheduleBootUnlock',html.slice(start,end))(
      document,root,{addEventListener:(name,fn)=>listeners[name]=fn},()=>unlocks++);
    listeners.pageshow();listeners.visibilitychange();
    assert.equal(boot.hidden,block==='none',block);
    assert.equal(unlocks,block==='none'?2:0,block);
  }
});

test('mobile foreground update replaces a stale animation-frame reservation',()=>{
  const source=readFileSync(new URL('../lab/studio-mobile-entry.js',import.meta.url),'utf8');
  const listeners={},cancelled=[],updates=[];
  const classes={contains:()=>true,toggle:(name,value)=>updates.push({name,value})};
  const nodes={'studio-header':{classList:classes},gate:{hidden:true,classList:classes,dataset:{}},
    app:{hidden:false,classList:classes},'lab-welcome-start':{hidden:false},'image-gallery-empty':{hidden:false}};
  const doc={hidden:false,getElementById:id=>nodes[id],addEventListener:(name,fn)=>listeners[name]=fn};
  const win={matchMedia:()=>({matches:true}),scrollY:0,addEventListener:(name,fn)=>listeners[name]=fn,
    requestAnimationFrame:()=>77,cancelAnimationFrame:id=>cancelled.push(id)};
  new Function('window','document','MutationObserver',source)(win,doc,class{observe(){}});
  listeners.visibilitychange();
  assert.deepEqual(cancelled,[77]);
  assert.ok(updates.some(x=>x.name==='pv-mobile-entry-condensed'&&x.value===true));
});

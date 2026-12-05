import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const source=readFileSync(new URL('../lab/lab.js',import.meta.url),'utf8');
const start=source.indexOf('let historyLoadId='),end=source.indexOf('function surfaceHistoryJob',start);
assert.ok(start>0&&end>start);
const replacementStart=source.indexOf('function replacementPending('),replacementEnd=source.indexOf('\n}',replacementStart)+2;
assert.ok(replacementStart>0&&replacementEnd>replacementStart,'History uses the actual pending-replacement predicate');
const settle=async()=>{for(let i=0;i<8;i++)await Promise.resolve();};
function fixture(){
  const requests=[],notices=[],frames=new Map(),observations=[],previewEvents=[],finalizeRequests=[],finishedJobs=[];
  // The extracted History code uses the real account-preview publisher. Supply
  // its surrounding account/browser state instead of replacing that function.
  const window={},document=new EventTarget();
  document.addEventListener('pv-image-preview-account',event=>previewEvents.push(event.detail));
  const elements={more:{attributes:{},setAttribute(name,value){this.attributes[name]=value},getAttribute(name){return this.attributes[name]},classList:{toggle(){}}},emptyarchive:{classList:{toggle(){}}},history:{children:[],classList:{add(){},remove(){}},replaceChildren(){this.children=[];}}};
  let callback,frame=0;
  class Observer{
    constructor(fn,options){callback=fn;assert.equal(options.rootMargin,'0px 0px 600px 0px');}
    observe(element){observations.push(element);}
    disconnect(){observations.length=0;}
  }
  const rig=new Function('$','api','IntersectionObserver','requestAnimationFrame','cancelAnimationFrame','notify','window','document','CustomEvent','finalizeRequests','finishedJobs',`
    let owner=true,userId='account-a',next=null,historyRevision=0,tool='image',config={},keepHistoryDuringFilter=false,historyMoodFilter='',historyModelFilter='',historyCharacterFilter='';
    let filtered=false;
    const historySelected=new Set(),videoJobCache=new Map(),imageDetailCache=new Map(),cardUrls=new Set(),galleryPreviewQueue=[];
    const observer={disconnect(){}},assetLibrary={heading(){},query(){return new URLSearchParams({kind:tool});},active(){return false;}};
    const release=()=>{},updateHistorySelectionUi=()=>{},renderPendingImageCards=()=>{},setActiveJobs=()=>{},syncImageGalleryEmpty=()=>{},restoreLatestVideoSelection=()=>{},hasGalleryFilters=()=>filtered,historyFilterEmptyLabel=()=>'';
    const imageReplacement={finalize:job=>new Promise((resolve,reject)=>finalizeRequests.push({job,resolve,reject}))};
    const surfaceHistoryJob=job=>finishedJobs.push(job);
    function renderCards(jobs,{upsert}){for(const job of jobs){if(upsert)$('history').children.unshift(job);else $('history').children.push(job);}}
    ${source.slice(replacementStart,replacementEnd)}
    ${source.slice(start,end)}
    return {loadHistory,syncHistory,loadEarlierHistory,updateHistoryPagination,
      setFiltered(value){filtered=!!value;},
      changeKind(value){tool=value;return loadHistory();},
      signOut(){owner=false;userId='';syncImagePreviewAccount();historyRevision++;updateHistoryPagination();},
      selectAccount(value){owner=true;userId=value;syncImagePreviewAccount();return loadHistory();},
      state:()=>({next,historyLoading,historyAutoLoadPaused})};
  `)(id=>elements[id],url=>new Promise((resolve,reject)=>requests.push({url,resolve,reject})),Observer,
    fn=>{frames.set(++frame,fn);return frame;},id=>frames.delete(id),message=>notices.push(message),window,document,CustomEvent,finalizeRequests,finishedJobs);
  return {...rig,elements,requests,notices,observations,previewEvents,finalizeRequests,finishedJobs,window,
    near(){if(observations.includes(elements.more))callback([{isIntersecting:true,target:elements.more}]);},
    away(){callback([{isIntersecting:false,target:elements.more}]);},
    paint(){const pending=[...frames.values()];frames.clear();pending.forEach(fn=>fn());}};
}
const page=(id,next=null)=>({jobs:id?[{id,settings:{type:'image'}}]:[],next});
const cursor={before:100,afterId:'job-1'};

test('refresh failure retains the same private History and replaces it only on a valid response',async()=>{
  const r=fixture();
  const initial=r.loadHistory();r.requests.shift().resolve(page('saved-original'));await initial;
  const refresh=r.loadHistory();
  assert.equal(r.elements.history.children[0].id,'saved-original');
  r.requests.shift().reject(Error('Synthetic offline response'));
  await assert.rejects(refresh,/Synthetic offline/);
  assert.equal(r.elements.history.children[0].id,'saved-original');
  const retry=r.loadHistory();
  r.requests.shift().resolve(page('new-original'));await retry;
  assert.deepEqual(r.elements.history.children.map(job=>job.id),['new-original']);
  const otherAccount=r.selectAccount('account-b');
  assert.equal(r.elements.history.children.length,0,'A different account never inherits the previous private page');
  r.requests.shift().resolve(page('account-b-original'));await otherAccount;
});

test('approaching the bottom loads one cursor page, keeps existing work and stops at the end',async()=>{
  const r=fixture(),initial=r.loadHistory();
  r.requests[0].resolve(page('job-1',cursor));await initial;r.paint();
  assert.equal(r.observations.length,1);
  r.away();assert.equal(r.requests.length,1);
  r.near();r.near();void r.loadEarlierHistory();
  assert.equal(r.requests.length,2,'repeated intersections and clicks share one in-flight page');
  assert.match(r.requests[1].url,/before=100&afterId=job-1/);
  assert.equal(r.elements.more.disabled,true);
  assert.equal(r.elements.more.textContent,'Loading images…');
  r.requests[1].resolve(page('job-2'));await settle();r.paint();
  assert.deepEqual(r.elements.history.children.map(j=>j.id),['job-1','job-2']);
  assert.equal(r.elements.more.hidden,true);
  r.near();assert.equal(r.requests.length,2);
  const sync=r.syncHistory();r.requests[2].resolve(page('new-job',cursor));await sync;r.paint();
  assert.equal(r.state().next,null,'refreshing recent jobs must not reopen exhausted pages');
  assert.equal(r.observations.length,0);
  assert.deepEqual(r.previewEvents,[{userId:'account-a',hasHistory:true}],
    'Append and incremental refresh must not overwrite the initial account preview state');
});

test('short pages rearm the observer so older work continues without an extra scroll',async()=>{
  const r=fixture(),initial=r.loadHistory();
  r.requests[0].resolve(page('job-1',cursor));await initial;r.paint();r.near();
  r.requests[1].resolve(page(null,{before:50,afterId:'filtered-job'}));await settle();r.paint();
  assert.equal(r.observations.length,1);
  r.near();assert.match(r.requests[2].url,/before=50&afterId=filtered-job/);
  r.requests[2].resolve(page('older-job'));await settle();
});


test('filtered image History never auto-reloads a short result, but offers one manual page',async()=>{
  const r=fixture();r.setFiltered(true);
  const first=r.loadHistory();
  r.requests[0].resolve(page('nano-1',cursor));await first;r.paint();
  assert.equal(r.observations.length,0,'filtered results never attach a repeated page observer');
  assert.equal(r.elements.more.hidden,false);
  assert.equal(r.elements.more.textContent,'Load more images');
  r.near();r.paint();
  assert.equal(r.requests.length,1,'hover and scrolling near the footer cannot refetch filtered pages');
  const manual=r.loadEarlierHistory();
  assert.match(r.requests[1].url,/before=100&afterId=job-1/);
  assert.equal(r.elements.more.textContent,'Loading images…');
  assert.equal(r.elements.more.getAttribute('aria-busy'),'true');
  r.requests[1].resolve(page('nano-2'));
  await manual;r.paint();
  assert.deepEqual(r.elements.history.children.map(j=>j.id),['nano-1','nano-2']);
  assert.equal(r.elements.more.hidden,true);
});

test('failed pages pause automatic retries and retain the cursor for a manual retry',async()=>{
  const r=fixture(),initial=r.loadHistory();
  r.requests[0].resolve(page('job-1',cursor));await initial;r.paint();r.near();
  r.requests[1].reject(Error('Offline'));await settle();r.paint();
  assert.equal(r.observations.length,0);
  assert.equal(r.elements.more.disabled,false);
  assert.equal(r.elements.more.textContent,'Retry loading images');
  assert.equal(r.notices.length,1);
  r.near();assert.equal(r.requests.length,2,'errors must not start an automatic request loop');
  const retry=r.loadEarlierHistory();assert.equal(r.requests[2].url,r.requests[1].url);
  r.requests[2].resolve(page('job-2'));await retry;
  assert.equal(r.elements.more.hidden,true);
});

test('changing filters or signing out prevents stale older pages from entering the gallery',async()=>{
  const r=fixture(),initial=r.loadHistory();
  r.requests[0].resolve(page('image-1',cursor));await initial;r.paint();r.near();
  const changed=r.changeKind('video');
  assert.equal(r.elements.history.children.length,0);
  assert.match(r.requests[2].url,/kind=video$/);
  r.requests[1].resolve(page('stale-image',cursor));await settle();
  assert.equal(r.elements.history.children.length,0);
  assert.equal(r.state().historyLoading,true,'an old response must not clear the new request guard');
  assert.equal(r.previewEvents.length,1,'stale filtered results cannot publish preview state');
  r.requests[2].resolve(page('video-1',cursor));await changed;r.paint();r.near();r.signOut();
  assert.equal(r.elements.more.hidden,true);
  r.requests[3].resolve(page('stale-video'));await settle();r.paint();
  assert.deepEqual(r.elements.history.children.map(j=>j.id),['video-1']);
  assert.equal(r.observations.length,0);
  assert.deepEqual(r.previewEvents.at(-1),{userId:''},'stale signed-out results cannot restore private preview state');
});

test('initial History publishes empty and populated state for the authenticated account',async()=>{
  for(const id of [null,'image-1']){
    const r=fixture(),initial=r.loadHistory();
    assert.deepEqual(r.previewEvents,[],'History state waits for the authenticated response');
    r.requests[0].resolve(page(id));await initial;
    const expected={userId:'account-a',hasHistory:!!id};
    assert.deepEqual(r.previewEvents,[expected]);
    assert.deepEqual(r.window.__pvImagePreviewAccount,expected);
  }
});

test('switching accounts rejects stale initial History and publishes only the current account outcome',async()=>{
  const r=fixture(),old=r.loadHistory(),current=r.selectAccount('account-b');
  assert.deepEqual(r.previewEvents,[{userId:'account-b'}]);
  r.requests[0].resolve(page('private-account-a',cursor));await old;
  assert.equal(r.elements.history.children.length,0);
  assert.equal(r.previewEvents.length,1,'the previous account cannot set the new account preview preference');
  assert.equal(r.state().historyLoading,true);
  r.requests[1].resolve(page(null));await current;r.paint();
  assert.deepEqual(r.previewEvents,[{userId:'account-b'},{userId:'account-b',hasHistory:false}]);
  assert.deepEqual(r.window.__pvImagePreviewAccount,{userId:'account-b',hasHistory:false});
  assert.equal(r.state().next,null);
  assert.equal(r.observations.length,0);
});


test('desktop Video History grid retains normal lazy pagination',async()=>{
  const r=fixture();
  r.window.matchMedia=()=>({matches:true});
  const first=r.changeKind('video');
  r.requests[0].resolve(page('video-1',cursor));
  await first;r.paint();
  assert.equal(r.elements.more.hidden,false,'older records remain accessible');
  assert.equal(r.observations.length,1,'the grid uses its original automatic pagination observer');
  r.near();
  assert.equal(r.requests.length,2,'scrolling near the end loads the next page');
  r.requests[1].resolve(page('video-2'));
  await settle();r.paint();
  assert.deepEqual(r.elements.history.children.map(job=>job.id),['video-1','video-2']);
});

test('History resumes only completed pending replacements and surfaces the finished result',async()=>{
  const r=fixture(),initial=r.loadHistory();
  const pending={id:'pending',status:'completed',settings:{type:'image',replacement:{scope:'person'}}};
  r.requests[0].resolve({jobs:[
    pending,
    {id:'done',status:'completed',settings:{type:'image',replacement:{scope:'person'},replacementFinalized:true}},
    {id:'queued',status:'queued',settings:{type:'image',replacement:{scope:'person'}}}
  ]});
  await initial;
  assert.deepEqual(r.finalizeRequests.map(request=>request.job.id),['pending']);
  const finished={...pending,settings:{...pending.settings,replacementFinalized:true}};
  r.finalizeRequests[0].resolve(finished);await settle();
  assert.deepEqual(r.finishedJobs,[finished]);
});

test('replacement finishing from an old account cannot repaint the current History',async()=>{
  const r=fixture(),initial=r.loadHistory();
  const pending={id:'account-a-pending',status:'completed',settings:{type:'image',replacement:{scope:'person'}}};
  r.requests[0].resolve({jobs:[pending]});await initial;
  assert.equal(r.finalizeRequests.length,1);
  const switched=r.selectAccount('account-b');
  r.finalizeRequests[0].resolve({...pending,settings:{...pending.settings,replacementFinalized:true}});
  await settle();
  assert.deepEqual(r.finishedJobs,[],'account-a finishing must not enter account-b History');
  r.requests[1].resolve(page('account-b-image'));await switched;
  assert.deepEqual(r.elements.history.children.map(job=>job.id),['account-b-image']);
});

// Explore Moods single confirmed job, inline preview/download and optional Studio handoff, with mocked account/Worker calls.
// No paid request reaches a real provider.
import {pathToFileURL} from 'node:url';
import http from 'node:http';
import {readFileSync,existsSync,mkdirSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(pathToFileURL(process.env.PV_PLAYWRIGHT_MODULE||resolve('mobile-app/node_modules/@playwright/test/index.mjs')).href);
const root=resolve('.'),out='/tmp/pv-explore-generation';mkdirSync(out,{recursive:true});
const lab=readFileSync('lab/lab.js','utf8');
const entry=lab.slice(lab.indexOf('async function restoreStudioEntry('),lab.indexOf('let sourceUrl=null'));
assert.ok(entry.startsWith('async function restoreStudioEntry('),'Extract the current Studio entry function for the handoff regression');
const submit=lab.slice(lab.indexOf('async function submitQuotedGeneration('),lab.indexOf("$('generate').onclick="));
const harness=`<!doctype html><div id="notice"></div><input id="prompt"><input id="image-engine"><input id="resolution"><input id="image-count"><input id="ratio"><dialog id="quote-dialog"></dialog><script type="module">
import {takeMoodHandoff as readMoodHandoff,moodGenerationQuote} from './mood-handoff.js';
async function takeMoodHandoff(id){const packet=await readMoodHandoff(id);if(window.testExpired&&packet.generation)packet.generation.quote.expiresAt=Date.now()-1;return packet;}
import {moodById} from './moods.js';
let owner=true,ownerAccount=true,config={enabled:true},customerMode=false,customerGenerationReady=true,userId=window.testUser||'user_Test',epoch=1,busy=false,imageSubmissionPending=false,imageSubmissionStage='',references=[],imageEngine='',imageProcessing='',imageReferenceMode='',tool='image',previewRevision=0,autoPreview=null;
const $=id=>document.getElementById(id),studioRoute=()=>new URLSearchParams(location.search).get('tool')||'image',setTool=t=>tool=t,syncStudioRoute=()=>{},clearMedia=()=>references=[],update=()=>{},notify=s=>$('notice').textContent=s,submissionBlocked=()=>window.testBlocked||false;
const waitForGenerationWindow=async()=>{},isPreSubmitCancelled=e=>e?.code==='PV_LAB_PRE_SUBMIT_CANCELLED';
const moodUI={restore(value){window.restoredMood=value}},beginImageFeedback=()=>({phase(){},finish(){},fail(e){window.failure=e.message}});
async function addReferences(files,ids){references=files.map((file,i)=>({file,id:ids?.[i],width:480,height:640}));window.restoredFile=files[0]?.name;}
const resetPreview=()=>{},setActive=j=>window.job=j,surfaceHistoryJob=()=>{},refreshHistorySoon=()=>{},money=n=>'$'+n;
const syncDefaultRatio=()=>{$('ratio').value=references[0]?.width===480&&references[0]?.height===640?'3:4':'16:9';};
async function api(path,{body}){const r=await fetch('https://parallel-vision-lab.parallelvision.workers.dev'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});if(!r.ok)throw Error((await r.json()).error);return r.json();}
${entry}\n${submit}\nawait restoreStudioEntry();window.entryFinished=true;</script>`;
const server=http.createServer((req,res)=>{const requestedPath=new URL(req.url,'http://localhost').pathname;const pathname=requestedPath==='/lab/moods'?'/lab/moods.html':requestedPath;if(pathname==='/lab/studio.html'){res.setHeader('Content-Type','text/html');res.end(harness);return;}const path=resolve(root,'.'+pathname);if(!path.startsWith(root+'/')||!existsSync(path)){res.writeHead(404).end();return;}res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'})[extname(path)]||'application/octet-stream');res.end(readFileSync(path));});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,executablePath:process.env.PV_CHROMIUM_EXECUTABLE||chromium.executablePath()});
const accountSource=guest=>`const callbacks=[];const account={isSignedIn:${!guest},user:${guest?'null':"{id:'user_Test'}"},session:{id:'sess_Test',getToken:async()=> 'test.'+btoa(JSON.stringify({exp:Math.floor(Date.now()/1000)+120}))+'.fixture'},addListener(fn){callbacks.push(fn);fn(account);return()=>{}},openSignIn(){const button=document.createElement('button');button.id='mock-signin';button.textContent='Complete sign-in';button.style='position:fixed;inset:30%;z-index:999999;background:white;color:black';button.onclick=()=>{account.isSignedIn=true;account.user={id:'user_Test'};callbacks.forEach(fn=>fn(account));button.remove();};document.body.append(button);}};export async function loadLabAccount(){return account;}`;
const scenarioFailures=[];
try{for(const scenario of ['desktop','mobile','small','guest','zero','zero-mobile','text','changed','failure','draft','studio','slowquote','saving','compact','phone','card-oversize','variant-swap','paused','review','catalogue-phone','catalogue-desktop','longwait']){
 const page=await browser.newPage({viewport:{
  width:scenario==='small'?320:['mobile','phone','catalogue-phone','zero-mobile'].includes(scenario)?390:scenario==='compact'?1280:1440,
  height:scenario==='small'?640:scenario==='compact'?720:scenario==='phone'?700:900
 }});
 try{
 let paid=0,quotes=0,uploads=0,jobStatusChecks=0,funded=false,finishLongWait=false;const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',async route=>{const req=route.request(),url=new URL(req.url());
  if(url.pathname==='/lab/native-account.js')return route.fulfill({contentType:'text/javascript',body:accountSource(scenario==='guest')});
  if(url.hostname==='parallel-vision-lab.parallelvision.workers.dev'){
   const send=(data,status=200)=>route.fulfill({status,contentType:'application/json',body:JSON.stringify(data)});
   // Keep existing measurement and currency requests synthetic during UI QA.
   if(url.pathname==='/api/customer/mood-offer-event'&&req.method()==='POST')return send({ok:true});
   if(url.pathname==='/api/public/local-currency')return send({currency:'EUR',locale:'en-IE',rate:1,approximate:false});
   if(url.pathname==='/api/session')return send(scenario==='paused'
     ?{customer:true,generationReady:false,trialGenerationPaused:true,billingReady:true,config:{enabled:false}}
     :scenario==='review'
       ?{customer:true,generationReady:false,promotionReview:true,billingReady:true,config:{enabled:false}}
       :{customer:scenario!=='desktop',generationReady:true,...(scenario.startsWith('zero')?{balanceCredits:funded?300:0,billingReady:true}:{}),config:{enabled:true}});
   if(url.pathname==='/api/uploads')return send({id:'20000000-0000-4000-8000-'+String(++uploads).padStart(12,'0')});
   if(url.pathname==='/api/quotes'){quotes++;if(scenario==='slowquote')await new Promise(resolve=>setTimeout(resolve,1100));const data=req.postDataJSON();assert.doesNotMatch(JSON.stringify(data),/Stale direction must not reach generation/);assert.equal(data.settings.moodId,'hong-kong-nights');assert.equal(data.settings.resolution,'1k','Photobooth quotes the fast 1K resolution for web and mobile');assert.equal(data.settings.aspectRatio,'3:4','The first customer photo, not four internal mood photos, determines the output ratio');assert.equal(data.referenceSourceIds.length,1);assert.equal(new Set(data.referenceSourceIds).size,data.referenceSourceIds.length);assert.deepEqual(data.transferSourceIds,data.referenceSourceIds);assert.deepEqual(data.settings.referenceRoles.map(r=>r.role),['base']);return send({id:'quote-'+quotes,provider:'SpicyAPI',settings:data.settings,maxUsd:.22,creditCost:4,expiresAt:Date.now()+180000});}
   if(url.pathname==='/api/jobs'&&req.method()==='POST'){
     paid++;assert.deepEqual(req.postDataJSON(),{quoteId:'quote-'+quotes,confirm:true});
     if(scenario==='phone')await new Promise(resolve=>setTimeout(resolve,1150));
     if(scenario==='failure')return send({error:'Not enough credits.'},402);
     return send({job:{id:'job-test',status:'queued'}});
   }
   if(url.pathname==='/api/jobs/job-test/performance'&&req.method()==='POST'){
     assert.ok(req.postDataJSON().clientPreparationMs>=0);
     return send({ok:true});
   }
   if(url.pathname==='/api/jobs/job-test/preview'&&req.method()==='GET'){
     const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRmsAAAAASUVORK5CYII=','base64');
     return route.fulfill({status:200,contentType:'image/png',body:png});
   }
   if(url.pathname==='/api/jobs/job-test'&&req.method()==='GET'){
     if(scenario==='longwait'&&!finishLongWait)return send({job:{id:'job-test',status:'running'}});
     if(scenario==='saving'&&++jobStatusChecks===1)return send({job:{id:'job-test',status:'saving'}});
     return send({job:{id:'job-test',status:'completed',outputId:'result-1'}});
   }
   if(url.pathname==='/api/assets/result-1'&&req.method()==='GET'){
     // One-pixel PNG fixture, returned via the same authenticated asset path.
     const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRmsAAAAASUVORK5CYII=','base64');
     return route.fulfill({status:200,contentType:'image/png',body:png});
   }
   throw Error('Unexpected API '+url.pathname);
  }
  if(url.hostname!=='127.0.0.1')return route.abort();return route.continue();
 });
 if(scenario==='longwait')await page.clock.install();
 await page.goto(base+'/lab/moods');
 if(scenario.startsWith('catalogue-')){
  const ids=await page.locator('#mc-look-grid [data-mood-id]').evaluateAll(els=>els.map(el=>el.dataset.moodId));
  assert.equal(ids.length,18);
  assert.ok(await page.locator('.mc-photobooth-header img').evaluate(el=>el.complete&&el.naturalWidth>0),'Official PV LAB wordmark loads');
  for(const id of ids){
   await page.locator('[data-mood-id="'+id+'"]').click();
   assert.equal(await page.locator('#mc-look-direction').isVisible(),false);
   if(scenario==='catalogue-phone')assert.equal(await page.locator('.mc-photobooth-browse').evaluate(el=>getComputedStyle(el).fontSize),'10px','Mobile browse caption stays secondary');
   assert.equal(await page.locator('#mc-look-continue').isDisabled(),true);
   const layout=await page.evaluate(()=>{
    const rect=selector=>{const r=document.querySelector(selector).getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height};};
    return {dialog:rect('#mc-look-dialog'),drop:rect('#mc-look-dropzone'),plus:rect('#mc-look-upload-symbol'),generate:rect('#mc-look-continue'),vw:innerWidth,vh:innerHeight};
   });
   assert.ok(layout.dialog.left>=19&&layout.dialog.right<=layout.vw-19,id+': floating side margins');
   assert.ok(layout.dialog.top>=39&&layout.dialog.bottom<=layout.vh-39,id+': visible surrounding page');
   assert.ok(layout.generate.bottom<=layout.dialog.bottom,id+': Generate remains visible');
   if(scenario==='catalogue-phone'){
    const artwork=await page.locator('#mc-look-preview').evaluate(el=>{const image=el.getBoundingClientRect(),media=el.parentElement.getBoundingClientRect();return {gap:image.top-media.top,missingHeight:media.height-image.height};});
    assert.ok(Math.abs(artwork.gap)<1&&artwork.missingHeight<1,id+': photo fills behind logo with no reserved black header');
   }
   assert.ok(layout.drop.height>=150,id+': large separate upload box');
   assert.ok(Math.abs((layout.plus.left+layout.plus.width/2)-(layout.drop.left+layout.drop.width/2))<2,id+': centered plus');
   if(scenario==='catalogue-phone'){
    // Exercise the same mobile processing state for all 18 Moods without
    // uploading, requesting a price or submitting an image generation.
    const processing=await page.evaluate(()=>{
     const dialog=document.getElementById('mc-look-dialog');
     const result=document.getElementById('mc-look-result');
     const rect=el=>{const r=el.getBoundingClientRect();return {top:r.top,bottom:r.bottom,height:r.height};};
     const before=rect(dialog),savedHeight=dialog.style.getPropertyValue('--mc-editor-height');
     const savedTransition=result.style.transition;
     dialog.style.setProperty('--mc-editor-height',before.height+'px');
     dialog.classList.add('is-result-view');result.hidden=false;
     result.style.transition='none';result.classList.add('is-visible');
     const card=rect(dialog),frame=rect(document.getElementById('mc-look-result-frame'));
     const future=['mc-look-result-actions','mc-look-result-balance','mc-look-result-again']
      .map(id=>getComputedStyle(document.getElementById(id)).display);
     dialog.classList.remove('is-result-view');
     result.hidden=true;result.classList.remove('is-visible');
     result.style.transition=savedTransition;
     if(savedHeight)dialog.style.setProperty('--mc-editor-height',savedHeight);
     else dialog.style.removeProperty('--mc-editor-height');
     return {before,card,frame,future};
    });
    assert.ok(Math.abs(processing.card.height-processing.before.height)<2,
     id+': mobile processing retains the exact photo/editor card height '+JSON.stringify(processing));
    assert.ok(processing.frame.height>155,
     id+': mobile loading image receives the unused action area '+JSON.stringify(processing));
    assert.ok(processing.card.bottom-processing.frame.bottom>=0&&
     processing.card.bottom-processing.frame.bottom<=32,
     id+': no unused strip remains below the mobile generation image '+JSON.stringify(processing));
    assert.deepEqual(processing.future,['none','none','none'],
     id+': future result actions reserve no invisible rows while generating');
   }
   if(id==='night-flash')await page.screenshot({path:out+'/'+scenario+'.png'});
   await page.locator('#mc-look-close').click();
  }
  assert.equal(quotes,0);assert.equal(paid,0);assert.deepEqual(errors,[]);await page.close();console.log('PASS',scenario);continue;
 }
 if(['phone','small'].includes(scenario)){
   // Regression: opening the newest Fisheye card on an in-app-sized screen
   // must expose the actual actions without scrolling through a tall hero.
   await page.locator('[data-mood-id="fisheye-2000"]').click();
   const compact=await page.evaluate(()=>{
     const box=selector=>{
       const r=document.querySelector(selector).getBoundingClientRect();
       return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,height:r.height,width:r.width};
     };
     const dlg=document.getElementById('mc-look-dialog');
     return {screenHeight:innerHeight,screenWidth:innerWidth,
       dialog:box('#mc-look-dialog'),photo:box('.mc-look-dialog-media'),
       title:box('#mc-look-title'),drop:box('#mc-look-dropzone'),
       direction:box('#mc-look-direction'),
       generate:box('#mc-look-continue'),make:box('#mc-look-make'),
       footer:box('.mc-look-footer'),
       overflow:document.documentElement.scrollWidth-innerWidth,
       dialogScroll:dlg.scrollHeight-dlg.clientHeight,
       inputSize:getComputedStyle(document.querySelector('#mc-look-direction')).fontSize,
       placeholderSize:getComputedStyle(document.querySelector('#mc-look-direction'),'::placeholder').fontSize};
   });
   assert.equal(await page.locator('#mc-look-title').innerText(),'Fisheye 2000');
   assert.ok(compact.drop.height>=150,scenario+': separate photobooth upload box');
   assert.equal(compact.direction.height,0,scenario+': no prompt field');
   assert.ok(compact.photo.height<=274,scenario+': compact photographic header');
   assert.ok(compact.generate.height>=54,scenario+': approved larger Generate target');
   assert.ok(compact.title.top>=compact.photo.top&&compact.title.bottom<=compact.photo.bottom+2,scenario+': title remains inside artwork');
   assert.ok(compact.title.bottom<compact.drop.top,scenario+': title is above upload box');
   assert.ok(compact.generate.bottom<=compact.make.top+1,scenario+': secondary action sits below Generate');
   assert.ok(compact.generate.bottom<=compact.dialog.bottom+2,scenario+': Generate appears without scrolling the Mood dialog');
   assert.ok(compact.make.bottom<=compact.dialog.bottom+2,scenario+': secondary action appears without scrolling the Mood dialog');
   assert.ok(compact.dialog.bottom<=compact.screenHeight+2,scenario+': dialog stays within iPhone web viewport');
   assert.ok(compact.dialog.bottom-compact.footer.bottom<55,
     scenario+': modal fits compact body without a large blank area below the buttons '+JSON.stringify(compact));
   const matte=await page.evaluate(()=>{
     const d=document.getElementById('mc-look-dialog'),p=d.querySelector('.mc-look-dialog-media'),
       x=d.querySelector('.mc-look-close'),
       a=d.getBoundingClientRect(),b=p.getBoundingClientRect(),c=x.getBoundingClientRect();
     return {left:a.left,right:innerWidth-a.right,top:a.top,bottom:innerHeight-a.bottom,
       photoInset:b.left-a.left,photoTop:b.top,photoBottom:b.bottom,photoHeight:b.height,
       closeTop:c.top,closeBottom:c.bottom,
       outline:getComputedStyle(d).outlineStyle,width:a.width};
   });
   assert.ok(matte.left>=15&&matte.right>=15,
     scenario+': selected Mood floats with room on both sides '+JSON.stringify(matte));
   assert.ok(matte.photoInset<=2,scenario+': photographic header spans the floating card');
   assert.ok(matte.closeBottom<=matte.photoTop+54,scenario+': close control stays in the faded brand area');
   assert.equal(matte.outline,'none',
     scenario+': container has no Safari-blue programmatic focus ring');
   assert.equal(await page.locator('.mc-look-footer').evaluate(el=>getComputedStyle(el).fontSize),'0px',
     scenario+': explanatory paragraph is removed from compact mobile editor');
   assert.ok(matte.top>=12&&matte.bottom>=12,
     scenario+': compact modal has air above and below');
   assert.ok(compact.dialog.height<=compact.screenHeight-(scenario==='small'?44:70)+1,
     scenario+': photo-matte leaves a comfortable perimeter '+JSON.stringify(compact));
   assert.ok(compact.overflow<=2,scenario+': modal creates no horizontal overflow');
   await page.screenshot({path:out+'/fisheye-mobile-compact-'+scenario+'.png',fullPage:false});
   console.log('FISHEYE_COMPACT '+scenario+' '+JSON.stringify(compact));
   await page.locator('#mc-look-close').click();
 }
 if(scenario==='card-oversize'){
   const card=page.locator('[data-mood-id="hong-kong-nights"]');
   await card.click();
   const baseHeight=await page.locator('#mc-look-dialog').evaluate(el=>el.getBoundingClientRect().height);
   await page.locator('#mc-look-close').click();
   await page.evaluate(()=>{
     const dt=new DataTransfer();
     const file=new File([new Uint8Array(21*1024*1024)],'oversize-card.png',{type:'image/png'});
     dt.items.add(file);
     document.querySelector('[data-mood-id="hong-kong-nights"]').dispatchEvent(
       new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:dt})
     );
   });
   await page.locator('#mc-look-upload-error').waitFor({state:'visible'});
   assert.match(await page.locator('#mc-look-upload-error-title').textContent(),/Image too large/);
   assert.match(await page.locator('#mc-look-upload-error-detail').textContent(),/21\.0 MB selected\. Maximum 20 MB/);
   const after=await page.locator('#mc-look-dialog').evaluate(el=>el.getBoundingClientRect().height);
   assert.ok(Math.abs(after-baseHeight)<2,'Dropping an oversized photo never resizes a Mood dialog');
   assert.equal(await page.locator('#mc-look-continue').isDisabled(),true);
   assert.equal(paid,0);assert.equal(quotes,0);
   await page.screenshot({path:out+'/oversize-card.png'});
   await page.locator('#mc-look-upload-error-dismiss').click();
   assert.equal(await page.locator('#mc-look-upload-error').isVisible(),false);
   await page.locator('#mc-look-close').click();
   assert.deepEqual(errors,[]);
   await page.close();console.log('PASS',scenario);
   continue;
 }
 await page.locator('[data-mood-id="hong-kong-nights"]').click();
 const editorBounds=await page.locator('#mc-look-dialog').boundingBox();
 const editorArtwork=await page.locator('.mc-look-dialog-media').boundingBox();
 const editorHeight=editorBounds.height;
 const assertStable=async stage=>{
  if(scenario.startsWith('zero')||['paused','review'].includes(scenario))return;
  const current=await page.locator('#mc-look-dialog').boundingBox();
  for(const key of ['x','y','width','height'])assert.ok(Math.abs(current[key]-editorBounds[key])<2,scenario+': '+stage+' retains '+key+' '+JSON.stringify({editorBounds,current}));
 };
 const button=page.locator('#mc-look-continue');assert.equal(await button.textContent(),'Generate');assert.equal(await button.isDisabled(),true);assert.equal(paid,0);assert.equal(quotes,0);
 if(scenario==='text'){
  assert.equal(await page.locator('#mc-look-direction').isVisible(),false);
  await page.locator('#mc-look-direction').evaluate(el=>{el.value='Stale direction must not reach generation';el.dispatchEvent(new Event('input',{bubbles:true}));});
  assert.equal(await button.isDisabled(),true,'Hidden directions cannot enable photo-only generation');
  assert.equal(quotes,0);assert.equal(paid,0);
 }
 {const photo=Buffer.from(await page.evaluate(()=>{const c=document.createElement('canvas');c.width=480;c.height=640;return c.toDataURL().split(',')[1];}),'base64');await page.locator('#mc-look-file').setInputFiles({name:'source.png',mimeType:'image/png',buffer:photo});}
 // Uploading and pricing must never keep Generate disabled.
 const uploadedHeight=await page.locator('#mc-look-dialog').evaluate(el=>el.getBoundingClientRect().height);
 assert.ok(Math.abs(uploadedHeight-editorHeight)<2,
   scenario+': selecting a photo cannot resize the expanded Mood card');
 assert.equal(await button.textContent(),'Generate');
 if(scenario==='review'){
   await page.waitForFunction(()=>document.querySelector('#mc-look-dialog').classList.contains('is-generation-blocked'));
   assert.equal(await button.isDisabled(),true,'Account review keeps Generate disabled after photo selection');
 }else{
   assert.equal(await button.isDisabled(),false,'Generate is available as soon as photo or direction is present');
 }
 assert.equal(paid,0);
 if(scenario.startsWith('zero')){
   await page.locator('#mc-look-status.is-access-notice').waitFor({state:'attached'});
   assert.equal(await page.locator('#mc-look-prepay').isVisible(),false,'Preparing a photo must not open the offer');
   assert.equal(uploads,0);assert.equal(quotes,0);assert.equal(paid,0);
   await button.click();
   await page.locator('#mc-look-prepay').waitFor({state:'visible'});
   assert.match(await page.locator('.mc-prepay-lede').textContent(),/€3.*300 credits/);
   assert.match(await page.locator('.mc-prepay-terms').textContent(),/One-time purchase.*No subscription/);
   assert.equal(await page.locator('.mc-prepay-buy').getAttribute('href'),'./account.html?pack=topup3#balance');
   assert.equal(await page.locator('#mc-look-file-label-text').textContent(),'source.png');
   assert.equal(uploads,0);assert.equal(quotes,0);assert.equal(paid,0);
   // A synthetic payment return changes only this intercepted session response.
   // No real Stripe request, wallet change or provider request is possible here.
   funded=true;await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
   await page.waitForFunction(()=>!document.querySelector('#mc-look-credit-note').hidden);
   assert.equal(await page.locator('#mc-look-prepay').isVisible(),false);
   assert.equal(await page.locator('#mc-look-file-label-text').textContent(),'source.png');
   assert.equal(paid,0,'Returning with credits never automatically submits a job');
   await button.click();await page.locator('#mc-look-result-actions').waitFor({state:'visible'});
   assert.equal(paid,1,'A funded explicit Generate submits exactly one synthetic job');
   assert.deepEqual(errors,[]);await page.close();console.log('PASS',scenario);continue;
 }
 if(scenario==='paused'||scenario==='review'){
   if(scenario==='paused'){
     await page.waitForFunction(()=>document.querySelector('#mc-look-status').classList.contains('is-access-notice'));
     assert.equal(await button.isDisabled(),false,'Unfunded users may deliberately open the €3 offer');
     await button.click();
     await page.locator('#mc-look-prepay').waitFor({state:'visible'});
     assert.equal(await page.locator('.mc-prepay-buy').getAttribute('href'),'./account.html?pack=topup3#balance');
     assert.match(await page.locator('.mc-prepay-lede').textContent(),/€3.*300 credits/);
     assert.equal(await page.locator('#mc-look-file-label-text').textContent(),'source.png');
   }else{
     const action=page.locator('#mc-look-access-action');
     assert.equal(await button.isDisabled(),true,'Review holds prevent generation');
     assert.equal(await action.isVisible(),true,'Review holds provide a next step');
     assert.match(await action.textContent(),/Contact support/);
     assert.match(await page.locator('#mc-look-status').textContent(),/account review/);
   }
   assert.equal(await page.locator('#mc-look-result').isVisible(),false);
   assert.equal(quotes,0,'Unfunded or reviewed accounts cannot quote');
   assert.equal(uploads,0,'No source upload happens before payment');
   assert.equal(paid,0,'No provider job is submitted');
   await page.screenshot({path:out+'/blocked-'+scenario+'.png'});
   assert.deepEqual(errors,[]);await page.close();console.log('PASS',scenario);
   continue;
 }
 if(scenario==='guest'){
   await page.waitForFunction(()=>document.querySelector('#mc-look-status').textContent.includes('Sign in'));
   assert.equal(quotes,0);await button.click();
   await page.locator('#mc-look-prepay').waitFor({state:'visible'});
   assert.equal(await page.locator('#mc-look-file-label-text').textContent(),'source.png');
   assert.equal(uploads,0);assert.equal(quotes,0);assert.equal(paid,0);
   assert.deepEqual(errors,[]);await page.close();console.log('PASS',scenario);
   continue;
 }
 if(scenario!=='slowquote'){
   await page.waitForFunction(()=>document.querySelector('#mc-look-credit-note').hidden===false);
   assert.equal(await button.textContent(),'Generate','The button never displays a credit cost');
   assert.match(await page.locator('#mc-look-credit-note').textContent(),/credits per image/);
   if(['phone','small'].includes(scenario))assert.equal(
     await page.locator('#mc-look-credit-note').evaluate(el=>getComputedStyle(el).fontSize),
     '10px','Real credit quote remains readable in the photo-matte');
   assert.equal(paid,0);assert.equal(quotes,1);
 }
 if(scenario==='desktop'){
   const oversized=Buffer.alloc(21*1024*1024);
   await page.locator('#mc-look-file').setInputFiles({
     name:'too-big.png',mimeType:'image/png',buffer:oversized
   });
   await page.locator('#mc-look-upload-error').waitFor({state:'visible'});
   assert.equal(await page.locator('#mc-look-upload-error-title').textContent(),'Image too large');
   assert.match(await page.locator('#mc-look-upload-error-detail').textContent(),/21\.0 MB selected\. Maximum 20 MB/);
   assert.equal(await button.isDisabled(),true,'Rejected photo temporarily blocks Generate');
   assert.equal(await page.locator('#mc-look-file-preview').count(),1,
     'A previously selected valid photo is not silently deleted');
   assert.ok(Math.abs((await page.locator('#mc-look-dialog').evaluate(el=>el.getBoundingClientRect().height))-editorHeight)<2,
     'The oversize message stays inside the upload area');
   assert.equal(paid,0,'An oversize error never triggers an AI request');
   await page.screenshot({path:out+'/oversize-file-picker.png'});
   await page.locator('#mc-look-upload-error-dismiss').click();
   assert.equal(await page.locator('#mc-look-upload-error').isVisible(),false);
   assert.equal(await button.isDisabled(),false,'Dismissing restores the previous valid photo');
 }
 if(scenario==='changed'){
   const replacement=Buffer.from(await page.evaluate(()=>{const c=document.createElement('canvas');c.width=480;c.height=640;return c.toDataURL().split(',')[1];}),'base64');
   await page.locator('#mc-look-file').setInputFiles({name:'replacement.png',mimeType:'image/png',buffer:replacement});
   assert.equal(await button.isDisabled(),false,'Replacing the photo keeps Generate clickable');
   assert.equal(await button.textContent(),'Generate');
   await page.waitForFunction(()=>document.querySelector('#mc-look-credit-note').hidden===false);
   assert.equal(quotes,2);
 }
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.equal(await page.locator('#mc-look-dialog').evaluate(el=>el.scrollWidth>el.clientWidth),false);
 if(['desktop','mobile','small'].includes(scenario))await page.screenshot({path:out+'/'+scenario+'.png'});
 if(scenario==='draft'){
   await page.route('**/lab/mood-creator.html?*',route=>route.fulfill({contentType:'text/html',body:'<p>Creator</p>'}));
   await page.locator('#mc-look-make').click();
   await page.waitForURL('**/lab/mood-creator.html?*');
   assert.equal(paid,0);
 }else{
   await button.evaluate(el=>{el.click();el.click();});
   await page.waitForFunction(()=>document.querySelector('#mc-look-result')?.hidden===false);
   if(scenario==='phone'){
     assert.equal(await page.locator('#mc-look-result-loading').isVisible(),true,
       'Photo-matte displays genuine Silver Darkroom processing before mock backend responds');
     await page.waitForFunction(()=>document.querySelector('#mc-look-result')?.classList.contains('is-visible'));
     await page.waitForTimeout(410);
     assert.ok(await page.locator('#mc-look-result').evaluate(el=>Number(getComputedStyle(el).opacity))>.95,
       'The Silver Darkroom transition is settled and readable');
     await page.screenshot({path:out+'/preparing-photo-matte-phone.png',fullPage:false});
   }
   assert.equal(await page.locator('#mc-look-dialog').getAttribute('class'), 'mc-look-dialog mc-photobooth is-result-view',
     'Generation replaces the editor workspace inside the same photographic frame');
   await assertStable('preparation');
   assert.equal(await page.locator('#mc-look-dropzone').isVisible(),false);
   assert.equal(await page.locator('.mc-look-prompt').isVisible(),false);
   assert.equal(await page.locator('.mc-look-dialog-actions').isVisible(),false);
   assert.equal(await page.locator('#mc-look-result-wait-note').isVisible(),false,
     'Long-wait guidance must not appear immediately on Generate');
   if(['desktop','mobile','small','compact','phone'].includes(scenario)){
     const layout=await page.evaluate(()=>{
       const rect=id=>{const r=document.querySelector(id).getBoundingClientRect();
         return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,height:r.height,width:r.width};};
       return {
         viewport:{width:innerWidth,height:innerHeight},
         dialog:rect('#mc-look-dialog'),
         media:rect('.mc-look-dialog-media'),
         artwork:rect('#mc-look-preview'),
         frame:rect('#mc-look-result-frame'),
         output:rect('.mc-look-dialog-body')
       };
     });
     assert.ok(layout.dialog.bottom<=layout.viewport.height+2&&layout.dialog.top>=-2,
       'Entire modal stays within visible screen '+JSON.stringify(layout));
     if(layout.viewport.width>600){
       assert.ok(Math.abs(layout.media.bottom-layout.dialog.bottom)<3,
         'Mood artwork fills modal height with no dead strip '+JSON.stringify(layout));
       assert.ok(layout.frame.bottom<=layout.dialog.bottom+2,
         'Result loading/preview is not clipped beneath modal '+JSON.stringify(layout));
     }
     if(layout.viewport.width<=600&&await page.locator('#mc-look-result-loading').isVisible()){
       assert.ok(layout.dialog.bottom-layout.frame.bottom>=0&&
         layout.dialog.bottom-layout.frame.bottom<=32,
         scenario+': real mobile processing leaves no dead space under Silver Darkroom '+JSON.stringify(layout));
     }
     if(['phone','small'].includes(scenario)){
        const state=await page.evaluate(()=>{
          const d=document.getElementById('mc-look-dialog'),p=d.querySelector('.mc-look-dialog-media'),
            x=d.querySelector('.mc-look-close'),frame=d.querySelector('.mc-look-result-frame');
          const a=d.getBoundingClientRect(),b=p.getBoundingClientRect(),c=x.getBoundingClientRect(),
            f=frame.getBoundingClientRect();
          return {left:a.left,right:innerWidth-a.right,photoInset:b.left-a.left,
            photoHeight:b.height,photoTop:b.top,photoBottom:b.bottom,closeTop:c.top,
            closeBottom:c.bottom,resultBottom:f.bottom,dialogBottom:a.bottom,
            outline:getComputedStyle(d).outlineStyle};
        });
        assert.ok(state.left>=15&&state.right>=15,
          scenario+': processing card keeps same horizontal framing '+JSON.stringify(state));
        assert.ok(state.photoInset<=2&&Math.abs(state.photoHeight-editorArtwork.height)<2,
          scenario+': processing retains the full approved Mood artwork');
        assert.ok(state.closeTop>=state.photoTop&&state.closeBottom<=state.photoBottom+2,
          scenario+': processing close control overlays its photograph');
        assert.ok(state.resultBottom<=state.dialogBottom+2,
          scenario+': processing animation never extends outside the card');
        assert.equal(state.outline,'none',
          scenario+': processing has no Safari-blue focus outline');
      }
      await page.screenshot({path:out+'/generating-'+scenario+'.png'});
   }
   if(scenario==='slowquote'){
     const stage=await page.locator('#mc-look-result-frame').boundingBox();
     const exposure=await page.locator('#mc-look-result-loading').boundingBox();
     assert.ok(stage&&exposure&&Math.abs(stage.width-exposure.width)<3&&Math.abs(stage.height-exposure.height)<3,
       'The exposure fills the complete result frame, not a narrow center strip');
     assert.equal(await page.locator('.mc-look-exposure-cloud').isVisible(),true);
     assert.equal(await page.locator('.mc-look-exposure-story').isVisible(),true);
     assert.equal(await page.locator('.mc-look-exposure-plate').count(),0);
     await page.waitForFunction(()=>document.querySelector('#mc-look-result').classList.contains('is-visible'));
     await page.waitForTimeout(250);
     await page.screenshot({path:out+'/living-light-desktop.png'});
     assert.equal(await button.textContent(),'Preparing…','First click starts preparation immediately');
     assert.equal(await button.isDisabled(),true,'Repeated clicks are blocked after the first click');
     assert.equal(paid,0,'No paid request starts before the server quote');
   }
   assert.equal(new URL(page.url()).pathname,'/lab/moods','Generating keeps the modal on Explore Moods');
   if(scenario==='saving'){
     await page.waitForFunction(()=>document.querySelector('#mc-look-result-loading').classList.contains('is-finishing'));
     assert.equal(await page.locator('#mc-look-result-progress').textContent(),'Saving your photograph…');
     assert.equal(await page.locator('.mc-look-story-finish').textContent(),'ALMOST READY');
     await page.waitForTimeout(780);
     await page.screenshot({path:out+'/living-light-almost-ready.png'});
     assert.equal(paid,1,'Finalizing state never submits another generation');
   }
   if(scenario==='longwait'){
     await page.waitForFunction(()=>!document.querySelector('#mc-look-result-history').hidden);
     const before=await page.locator('.mc-look-exposure-copy').boundingBox();
     const frame=await page.locator('#mc-look-result-frame').boundingBox();
     await page.clock.runFor(46000);
     assert.equal(await page.locator('#mc-look-result-wait-note').isVisible(),true);
     assert.deepEqual(await page.locator('.mc-look-exposure-copy').boundingBox(),before,'Wait guidance appears without moving the loading copy');
     assert.deepEqual(await page.locator('#mc-look-result-frame').boundingBox(),frame,'Wait guidance leaves the photo frame fixed');
     await assertStable('45-second wait message');
     await page.screenshot({path:out+'/stable-long-wait.png'});
     finishLongWait=true;
     await page.clock.runFor(4000);
   }
   if(scenario==='failure'){
     await page.waitForFunction(()=>document.querySelector('#mc-look-result-progress').textContent.includes('Not enough credits.'));
     assert.equal(paid,1,'One confirmed attempt, no automatic retry');
     assert.equal(await page.locator('#mc-look-result-actions').isVisible(),false);
     assert.equal(await page.locator('#mc-look-result-wait-note').isVisible(),false,
       'A failed submission never displays a misleading continue-waiting hint');
     assert.equal(await page.locator('#mc-look-result-loading').getAttribute('class'),'mc-look-result-loading is-stopped',
       'A failed submission must not keep animating as if it were running');
   }else{
     await page.locator('#mc-look-result-image').waitFor({state:'visible'});
     await page.locator('#mc-look-result-actions').waitFor({state:'visible'});
     await assertStable('completed result');
     if(['desktop','mobile','small'].includes(scenario))await page.screenshot({path:out+'/stable-result-'+scenario+'.png'});
     assert.equal(paid,1,'One explicit click submits exactly one paid job');
     assert.equal(await page.locator('#mc-look-result-actions').isVisible(),true);
     assert.equal(await page.locator('#mc-look-result-wait-note').isVisible(),false,
       'A completed job never keeps the long-wait hint visible');
     assert.equal(await page.locator('#mc-look-result-again').isVisible(),true);
     const downloadEvent=page.waitForEvent('download');
     await page.locator('#mc-look-result-download').click();
     const saved=await downloadEvent;
     assert.match(saved.suggestedFilename(),/^pvlab-hong-kong-nights-result-1\.png$/);
     if(scenario==='studio'){
       await page.locator('#mc-look-result-studio').click();
       await page.waitForURL('**/lab/studio.html?*');
       await page.waitForFunction(()=>window.entryFinished);
       assert.equal(new URL(page.url()).searchParams.has('handoff'),false);
       assert.equal(await page.evaluate(()=>window.restoredFile),'pvlab-hong-kong-nights.png');
       assert.equal(paid,1,'Opening Studio never repeats a job');
     }else{
       if(['desktop','mobile','small'].includes(scenario)){
         await page.locator('#mc-look-result-again').click();
         await assertStable('Make another');
         assert.equal(await page.locator('#mc-look-file-preview').count(),1,'Make another retains the original source');
         await page.screenshot({path:out+'/stable-another-'+scenario+'.png'});
         assert.equal(await page.locator('#mc-look-result').isVisible(),false,
           'Make another returns to the editor with no extra paid job');
         assert.equal(await page.locator('#mc-look-dropzone').isVisible(),true);
         assert.equal(await page.locator('#mc-look-dialog').getAttribute('class'),'mc-look-dialog mc-photobooth');
         assert.equal(paid,1,'Make another must not submit a new job automatically');
         const remove=page.locator('#mc-look-file-clear');
         assert.equal(await remove.isVisible(),true);
         assert.equal(await remove.getAttribute('aria-label'),'Remove selected photo');
         assert.equal(await remove.getAttribute('title'),'Remove photo');
         assert.equal(await remove.locator('svg').count(),1,
           'The photo has a clear icon control, not a tiny text link');
         await remove.click();
         assert.equal(await page.locator('#mc-look-file-preview').count(),0);
         assert.equal(await button.isDisabled(),true);
         await assertStable('Remove photo');
         await page.screenshot({path:out+'/stable-empty-'+scenario+'.png'});
         assert.ok(Math.abs((await page.locator('#mc-look-dialog').evaluate(el=>el.getBoundingClientRect().height))-editorHeight)<2,
           'Removing the photo leaves the card dimensions untouched');
         assert.equal(paid,1,'Remove photo does not start another paid generation');
       }
       if(scenario==='variant-swap'){
         // New generations offer ONE canonical Hong Kong Nights, without
         // exposing the archival variations or triggering another paid job.
         assert.equal(await page.locator('#mc-hk-variation').isVisible(),false);
         assert.equal(await page.locator('[data-hk-variant="deep-green"]').isVisible(),false);
         assert.equal(await page.locator('[data-hk-variant="slow-shutter"]').isVisible(),false);
         assert.equal(await page.locator('#mc-look-result').isVisible(),true,
           'Collapsing historical variants must not hide a completed result');
         assert.equal(paid,1,'The single-look interface never submits extra work');
       }
       await page.locator('#mc-look-close').click();
       assert.equal(await page.locator('#mc-look-dialog').isVisible(),false);
     }
   }
 }
 assert.deepEqual(errors,[]);await page.close();console.log('PASS',scenario);
 }catch(error){scenarioFailures.push(scenario+': '+error.message);console.error('FAIL',scenario,error);await page.close();}
}
assert.deepEqual(scenarioFailures,[],'Every Explore Moods scenario must pass');
}finally{await browser.close();server.close();}


// Legacy model integration uses the retained options handler; the visible customer composer is covered separately.
async function clickAdvanced(page){const control=page.locator('#image-composer-more');if(await control.isVisible())await control.click();else await page.evaluate(()=>document.querySelector('#image-composer-more').click());}
async function imageAdvanced(page){await page.click('#tool-image');const open=await page.locator('#app').evaluate(el=>el.classList.contains('image-settings-open'));if(!open)await clickAdvanced(page);}
// Mock-only browser verification. No real credentials, private media or paid generations.
import assert from 'node:assert/strict';
import http from 'node:http';
import {readFileSync,existsSync,mkdirSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(pathToFileURL(process.env.PV_PLAYWRIGHT_MODULE).href);
const root=resolve('.'),source=readFileSync('lab/lab.js','utf8');
const boot=source.indexOf("try{clerk=await loadLabAccount();");assert.ok(boot>0);
const testSource=source.slice(0,boot)+source.slice(source.indexOf("\n// Soul composer:",boot))+`clerk={isSignedIn:true,user:{id:'test'},session:{id:'synthetic-session',getToken:async()=> 'synthetic-token'},signOut:async()=>{}};owner=true;ownerAccount=true;userId='test';config={enabled:true,dailyLimitUsd:10,videoEngines:['wan','seedance','magi2'],concurrency:{image:4,video:1}};applyConfig(config);$('app').hidden=false;$('gate').hidden=true;await loadHistory();await loadPacks();update();syncVideoStudioMode();window.__labTest={lock,setCustomer:()=>{customerMode=true;ownerAccount=false;customerGenerationReady=true;config.customer=true;wallet.connect({customer:true,balanceCredits:1000,billingReady:true});update();}};`;
const server=http.createServer((req,res)=>{const pathname=new URL(req.url,'http://localhost').pathname;const path=resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''));if(!path.startsWith(root+'/')||!existsSync(path)){res.writeHead(404).end();return;}res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg'})[extname(path)]||'application/octet-stream');res.end(pathname==='/lab/lab.js'?testSource:readFileSync(path));});
await new Promise(r=>server.listen(4183,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,...(process.env.PV_CHROMIUM_EXECUTABLE?{executablePath:process.env.PV_CHROMIUM_EXECUTABLE}:{})});
const ORIGIN='http://127.0.0.1:4183',API='https://parallel-vision-lab.parallelvision.workers.dev';
let passed=0,png;const ok=name=>{passed++;console.log('PASS '+name);};
const id=n=>'20000000-0000-4000-8000-'+String(n).padStart(12,'0');
const settings={type:'image',mode:'image',prompt:'A ceramic sculpture in soft daylight.',resolution:'2k',aspectRatio:'16:9',outputFormat:'png',referenceRoles:[],referenceSourceIds:[]};
async function workspace({failure='',width=1440,initial=[],quoteDelay=0}={}){
 const context=await browser.newContext({viewport:{width,height:1000},acceptDownloads:true}),page=await context.newPage();
 const requests=[],errors=[],dialogs=[],jobs=[...initial],quotes=new Map(),assets=new Map();let sequence=100,accepted=0,renewed=false;
 for(const entry of initial)if(entry.outputId&&entry.settings?.type==='video')assets.set(entry.outputId,{mime:'video/mp4',bytes:motion});
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack);});page.on('dialog',async d=>{dialogs.push(d.message());await d.accept();});
 await context.route('https://**/*',async route=>{
  const req=route.request(),url=new URL(req.url());if(!url.href.startsWith(API)){await route.abort();return;}
  const path=url.pathname,method=req.method(),data=req.headers()['content-type']?.startsWith('application/json')?req.postDataJSON():{};
  requests.push({path,method,data});
  const send=(body,status=200)=>route.fulfill({status,contentType:'application/json',body:JSON.stringify(body)});
  if(path==='/api/jobs'&&method==='GET')return send({jobs,activeJobs:jobs.filter(j=>['queued','running','saving','uncertain','submitting'].includes(j.status)),concurrency:{image:4,video:1},next:null});
  if(path==='/api/packs')return send({packs:[]});
  if(path==='/api/uploads'||path==='/api/reference-uploads'){const aid=id(sequence++);assets.set(aid,{mime:req.headers()['content-type'],bytes:req.postDataBuffer()});return send({id:aid},201);}
  if(path.startsWith('/api/assets/')){const a=assets.get(path.split('/').at(-1));return route.fulfill({status:200,contentType:a?.mime||'image/png',body:a?.bytes||png});}
  if(path==='/api/drafts'){const job={id:id(sequence++),sourceId:data.sourceId,settings:{...data.settings,referenceSourceIds:data.referenceSourceIds||[],lastSourceId:data.lastSourceId||null,referenceVideoIds:data.referenceVideoIds||[],referenceAudioIds:data.referenceAudioIds||[]},status:'draft',createdAt:Date.now()};jobs.unshift(job);return send({job},201);}
  if(path==='/api/quotes'){
   if(quoteDelay)await new Promise(r=>setTimeout(r,quoteDelay));
   if(failure==='quote')return send({error:'Provider quote unavailable. No generation submitted.'},502);
   const q={id:id(sequence++),creditCost:222,estimatedUsd:0.036,maxUsd:0.036,expiresAt:Date.now()+(failure==='expired'?-1:180000),settings:{...data.settings,mode:failure==='wrong-model'?(data.settings.mode==='upscale'?'image':'upscale'):data.settings.mode,referenceSourceIds:data.referenceSourceIds||[],referenceVideoIds:data.referenceVideoIds||[],referenceAudioIds:data.referenceAudioIds||[],lastSourceId:data.lastSourceId||null,model:data.settings.engine==='magi2'?'sand-ai/magi-2/'+({start:'image-to-video',text:'text-to-video',reference:'reference-to-video'})[data.settings.mode]:data.settings.engine==='seedance'?'bytedance/seedance-2.5/'+({start:'image-to-video',text:'text-to-video',reference:'reference-to-video'})[data.settings.mode]:'alibaba/wan-3.0/image-to-video',transferNotes:[]}};
   quotes.set(q.id,{q,data});return send(q);
  }
  if(path==='/api/jobs'&&method==='POST'){
   if(failure==='auth'&&!renewed){renewed=true;return send({error:'Sign-in expired or invalid. Please sign in again.'},401);}
   if(failure==='network')return route.abort('connectionfailed');
   if(failure==='budget')return send({error:'Daily spending limit reached. No generation submitted.'},409);
   if(failure==='server')return send({error:'Temporary server failure. Check History.'},502);
   assert.equal(data.confirm,true);const entry=quotes.get(data.quoteId);assert.ok(entry);
   const job={id:id(sequence++),sourceId:entry.data.sourceId,settings:entry.q.settings,status:'queued',createdAt:Date.now(),estimatedUsd:0.036,providerTaskId:'synthetic-job'};
   accepted++;jobs.unshift(job);return send({job},202);
  }
  if(path.startsWith('/api/jobs/')&&method==='GET'){const job=jobs.find(j=>path.endsWith('/'+j.id));return job?send({job}):send({error:'Not found.'},404);}
  return send({error:'Unmocked request '+path},404);
 });
 await page.goto(ORIGIN+'/lab/studio.html');await page.waitForFunction(()=>!!window.__labTest);
 if(!png)png=Buffer.from(await page.evaluate(()=>{const c=document.createElement('canvas');c.width=c.height=320;const x=c.getContext('2d');x.fillStyle='#333';x.fillRect(0,0,320,320);x.fillStyle='#aaa';x.fillRect(75,75,170,170);return c.toDataURL().split(',')[1];}),'base64');
 return {page,context,requests,errors,dialogs,jobs,accepted:()=>accepted};
}

const motion=Buffer.alloc(0);
try{
 for(const width of [1440,390])for(const customer of [false,true]){
  const x=await workspace({width});
  if(customer)await x.page.evaluate(()=>window.__labTest.setCustomer());
  await x.page.click('#tool-video');
  await x.page.click('#video-model-trigger');
  await x.page.locator('[data-model="magi2"]').click();
  assert.equal(await x.page.locator('#video-engine').inputValue(),'magi2');
  assert.equal(await x.page.locator('#resolution').inputValue(),'1080p');
  assert.equal(await x.page.locator('#duration').inputValue(),'5');
  assert.equal(await x.page.locator('#audio').isChecked(),false);
  assert.match(await x.page.locator('#video-model-note').textContent(),/Strict SFW/);
  assert.equal(await x.page.locator('#duration option').count(),27);
  await x.page.click('#mode-start');
  await x.page.locator('#image').setInputFiles({name:'sculpture.png',mimeType:'image/png',buffer:png});
  await x.page.waitForFunction(()=>!document.getElementById('generate').disabled);
  assert.equal(await x.page.locator('#last-image').count(),1);
  await x.page.click('#mode-text');
  await x.page.fill('#prompt','A ceramic sculpture rotating under studio lighting.');
  await x.page.selectOption('#ratio','9:16');
  await x.page.click('#generate');
  await x.page.waitForFunction(()=>document.getElementById('quote-dialog').open);
  assert.equal(x.accepted(),0,'Price review must not create a generation');
  const quote=x.requests.filter(r=>r.path==='/api/quotes').at(-1);
  assert.equal(quote.data.settings.engine,'magi2');assert.equal(quote.data.settings.mode,'text');
  assert.equal(quote.data.settings.resolution,'1080p');assert.equal(quote.data.settings.aspectRatio,'9:16');
  assert.equal(quote.data.sourceId,null,'Text mode never submits a hidden start frame');
  await x.page.evaluate(()=>document.getElementById('quote-dialog').close());
  await x.page.click('#mode-reference');
  await x.page.click('#video-motion-toggle');
  assert.equal(await x.page.locator('#reference-media').isVisible(),true);
  assert.equal(await x.page.locator('#audio-ref-count').textContent(),'0 / 5 · 0.0 / 30s');
  assert.equal(await x.page.locator('#video-ref-count').textContent(),'0 / 5 · 0.0 / 30s');
  assert.equal(await x.page.locator('#reference-drop').isVisible(),true);
  assert.equal(await x.page.locator('#reference-drop small').textContent(),'JPG / PNG / WebP · up to 10 photos');
  assert.equal(await x.page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
  assert.equal(x.accepted(),0);assert.deepEqual(x.errors,[]);
  mkdirSync('test-results',{recursive:true});
  await x.page.screenshot({path:'test-results/magi2-'+width+'-'+(customer?'customer':'owner')+'.png'});
  ok('MAGI-2 modes, bound price review, policy and limits '+width+' '+(customer?'customer':'owner'));
  // Park the Reference-set image when choosing Text, without sending hidden metadata.
  await x.page.locator('#reference-images').setInputFiles({name:'reference.png',mimeType:'image/png',buffer:png});
  await x.page.waitForFunction(()=>document.querySelectorAll('#reference-list .reference-item').length===1);
  await x.page.click('#mode-text');
  await x.page.click('#generate');
  await x.page.waitForFunction(()=>document.getElementById('quote-dialog').open);
  const textAgain=x.requests.filter(r=>r.path==='/api/quotes').at(-1).data;
  assert.deepEqual(textAgain.referenceSourceIds,[]);assert.deepEqual(textAgain.settings.referenceRoles,[]);
  assert.equal(textAgain.sourceId,null);assert.equal(x.accepted(),0);
  await x.context.close();
 }
}finally{await browser.close();await new Promise(r=>server.close(r));}

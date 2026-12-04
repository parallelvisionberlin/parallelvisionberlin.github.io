// Actual Moods modules and visible UI, synthetic account and intercepted Worker.
import assert from 'node:assert/strict';
import http from 'node:http';
import {readFileSync,existsSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(pathToFileURL(process.env.PV_PLAYWRIGHT_MODULE||resolve('mobile-app/node_modules/@playwright/test/index.mjs')).href);
const root=resolve('.'),png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRmsAAAAASUVORK5CYII=','base64');
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost'),path=resolve(root,'.'+(url.pathname==='/lab/moods'?'/lab/moods.html':url.pathname));
 if(!path.startsWith(root+'/'))return res.writeHead(403).end();
 if(!existsSync(path)){res.setHeader('Content-Type','image/png');res.end(png);return;}
 res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml'})[extname(path)]||'application/octet-stream');res.end(readFileSync(path));
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,...(process.env.PV_CHROMIUM_EXECUTABLE?{executablePath:process.env.PV_CHROMIUM_EXECUTABLE}:{})});
let passed=0;
try{for(const width of [390,1440])for(const scenario of ['lost','poll','asset','slow-reload','upload']){
 const page=await browser.newPage({viewport:{width,height:900}});let paid=0,uploads=0,reads=0,assets=0,finish=false,quoteSettings,quoteId;const failures=[];
 page.on('pageerror',error=>failures.push(error.message));
 await page.route('**/*',async route=>{
  const req=route.request(),url=new URL(req.url());
  if(url.pathname==='/lab/native-account.js')return route.fulfill({contentType:'text/javascript',body:`const a={isSignedIn:true,user:{id:'user_Recovery'},session:{id:'sess_Recovery',getToken:async()=> 'test.'+btoa(JSON.stringify({exp:Date.now()/1000+3600}))+'.fixture'},addListener(fn){fn(a);return()=>{}}};export async function loadLabAccount(){return a;}`});
  if(url.hostname==='parallel-vision-lab.parallelvision.workers.dev'){
   const send=(data,status=200)=>route.fulfill({status,contentType:'application/json',body:JSON.stringify(data)});
   if(url.pathname==='/api/session')return send({customer:true,balanceCredits:500,generationReady:true,config:{enabled:true}});
   if(url.pathname==='/api/public/local-currency')return send({currency:'EUR',rate:1,locale:'en-IE'});
   if(url.pathname==='/api/uploads'){uploads++;if(scenario==='upload')return route.abort('failed');return send({id:'upload-'+uploads});}
   if(url.pathname==='/api/quotes'){const data=req.postDataJSON();quoteSettings=data.settings;quoteId='11111111-1111-4111-8111-111111111111';return send({id:quoteId,provider:'SpicyAPI',settings:data.settings,maxUsd:.05,creditCost:25,expiresAt:Date.now()+180000});}
   const job=()=>({id:'job-recovery',status:scenario==='slow-reload'&&!finish?'running':'completed',outputId:scenario==='slow-reload'&&!finish?null:'generated-result',settings:quoteSettings});
   if(url.pathname==='/api/jobs'&&req.method()==='POST'){paid++;assert.equal(req.postDataJSON().quoteId,quoteId);if(scenario==='lost')return route.abort('failed');return send({job:job()});}
   if(url.pathname==='/api/jobs'&&url.searchParams.has('quoteId')){assert.equal(url.searchParams.get('quoteId'),quoteId);return send({job:job()});}
   if(url.pathname.endsWith('/performance'))return send({ok:true});
   if(url.pathname==='/api/jobs/job-recovery'){if(++reads===1&&scenario==='poll')return send({error:'Temporary failure'},503);return send({job:job()});}
   if(url.pathname==='/api/assets/generated-result'){if(++assets===1&&scenario==='asset')return route.abort('failed');return route.fulfill({contentType:'image/png',body:png});}
   throw Error('Unmocked API '+url.pathname);
  }
  // Fallen Angel uses two approved external Style references. Serve synthetic
  // bytes only for those exact URLs so the real reference preparation runs
  // without external network access or provider costs.
  if(url.hostname==='d2ol7oe51mr4n9.cloudfront.net'&&[
   '/user_36QWljeNVgnwNMkZtgtVQjVUBoW/b259ac39-d73c-4853-b591-f82809e699ea.png',
   '/user_36QWljeNVgnwNMkZtgtVQjVUBoW/c6409acb-695d-40d2-ab1b-05a17e077340.png'
  ].includes(url.pathname))return route.fulfill({contentType:'image/png',headers:{'Access-Control-Allow-Origin':'*'},body:png});
  if(url.hostname!=='127.0.0.1')return route.abort();return route.continue();
 });
 await page.goto(base+'/lab/moods');
 const mood=width===390?'dream-blur':'fallen-angel';
 await page.locator('[data-mood-id="'+mood+'"]').click();
 await page.locator('#mc-look-file').waitFor({state:'attached'});
 await page.waitForFunction(()=>!document.querySelector('#mc-look-file').disabled);
 const photo=Buffer.from(await page.evaluate(()=>{const c=document.createElement('canvas');c.width=480;c.height=640;return c.toDataURL().split(',')[1];}),'base64');
 await page.locator('#mc-look-file').setInputFiles({name:'source.png',mimeType:'image/png',buffer:photo});
 await page.locator('#mc-look-continue').click();
 if(scenario==='upload'){
  await page.waitForFunction(()=>document.querySelector('#mc-look-status').textContent.includes('upload was interrupted'));
  assert.equal(paid,0);assert.equal(await page.locator('#mc-look-file-preview').count(),1);
  assert.equal(await page.locator('#mc-look-result').isVisible(),false);
 }else{
  if(scenario==='slow-reload'){
   await page.waitForFunction(()=>document.querySelector('#mc-look-result-progress').textContent.includes('Generating'));
   await page.reload();finish=true;
   await page.locator('[data-mood-id="'+mood+'"]').click();
  }
  try{await page.locator('#mc-look-result-actions').waitFor({state:'visible',timeout:20000});}
  catch(error){throw Error(width+' '+mood+' '+scenario+': '+await page.locator('#mc-look-result-progress').textContent()+' / '+await page.locator('#mc-look-status').textContent(),{cause:error});}
  assert.equal(paid,1,'exactly one paid POST after '+scenario);
  if(mood==='fallen-angel')assert.equal(uploads,3,'Base and both curated Style references must upload exactly once');
  assert.equal(quoteSettings.moodId,mood);assert.equal(quoteSettings.engine,'seedream55');
  assert.equal(await page.locator('#mc-look-result-heading').textContent(),'GENERATED RESULT');
  assert.equal(await page.locator('#mc-look-result-image').isVisible(),true);
  assert.equal(await page.locator('#mc-look-result-image').getAttribute('src').then(s=>s.startsWith('blob:')),true);
  if(scenario==='poll')assert.ok(reads>=2);if(scenario==='asset')assert.equal(assets,2);
 }
 assert.deepEqual(failures,[]);await page.close();console.log('PASS',width,mood,scenario);passed++;
}}finally{await browser.close();server.close();}
assert.equal(passed,10);console.log('PASS all 10 desktop/mobile Mood recovery cases; zero real provider calls');

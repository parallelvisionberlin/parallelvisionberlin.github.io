// Non-billable integration: actual Character Studio, synthetic account/media responses.
import assert from 'node:assert/strict';
import http from 'node:http';
import {readFileSync,existsSync,mkdirSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(pathToFileURL(process.env.PV_PLAYWRIGHT_MODULE).href);
const root=resolve('.'),image=readFileSync('lab/visuals/character-casting/copper-inertia.webp');
let quotes=0,jobs=0,writes=0,packReads=0,roleReads=0,uploads=0,saves=0,analyses=0,failSave=false,loseReceipt=false;
const saved=new Map(),assets=new Map();
const boundQuotes=new Map();
let allowMockGeneration=false,reviewJob=null;
const initial={id:'pack-a',name:'PVSCENE1|characters|Private Test Actor',refs:[{id:'front',characterView:'face-front'},{id:'profile',characterView:'face-side'},{id:'body',characterView:'body-front'},{id:'rear',characterView:'body-back'}]};
const account=`const first=window.characterTestCustomer?'account-customer':'account-a';const clerk={isSignedIn:true,user:{id:first},session:{id:first,getToken:async()=>'synthetic'},addListener(fn){this.listener=fn;fn();}};window.changeTestAccount=id=>{clerk.isSignedIn=!!id;clerk.user=id?{id}:null;clerk.session=id?{id,getToken:async()=>'synthetic'}:null;clerk.listener?.();};export const isNativeLab=()=>false,accountBootstrapMessage=()=>'';export async function loadLabAccount(){return clerk;}`;
const server=http.createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost'),id=req.headers['x-test-account'];
 const send=(body,type='text/javascript')=>{res.setHeader('Content-Type',type);res.end(body)};
 const json=(body,code=200)=>{res.statusCode=code;send(JSON.stringify(body),'application/json')};
 if(req.method!=='GET')writes++;
 if(url.pathname==='/lab/native-account.js')return send(account);
 if(url.pathname==='/lab/session-request.js')return send(`export function createSessionRequest({getSession}){return (path,init={})=>fetch(path,{...init,headers:{...init.headers,'X-Test-Account':getSession()?.id||''}});}`);
 if(url.pathname.startsWith('/api/')&&!id)return json({error:'Sign in'},401);
 if(url.pathname==='/api/session'){
  roleReads++;const owner=id==='account-a';return json({owner,ownerId:id,customer:!owner,generationReady:true,balanceCredits:100,
    credits:{balance:100},config:{enabled:true,configured:true,soulTrainingEnabled:true,seedream55Enabled:true,concurrency:{image:4,video:1}}});
 }
 if(url.pathname==='/api/uploads'&&req.method==='POST'){
  for await(const chunk of req){}const key='upload-'+(++uploads);assets.set(key,id);return json({id:key},201);
 }
 if(url.pathname==='/api/packs'&&req.method==='POST'){
  const chunks=[];for await(const chunk of req)chunks.push(chunk);const body=JSON.parse(Buffer.concat(chunks));
  if(body.referenceSourceIds.some(key=>assets.get(key)!==id))return json({error:'Source image not found'},404);
  if(failSave){failSave=false;return json({error:'Mock interrupted save. Try again.'},503);}
  const pack={id:'saved-'+(++saves),name:body.name,refs:body.referenceRoles.map((ref,i)=>({...ref,id:body.referenceSourceIds[i]}))};
  saved.set(id,[...(saved.get(id)||[]),pack]);
  if(loseReceipt){loseReceipt=false;return json({error:'Gateway lost the save acknowledgment.'},502);}return json(pack,201);
 }
 if(url.pathname==='/api/packs'){
  packReads++;const original=id==='account-a'?[initial]:id==='account-customer'?[{id:'pack-c',name:'PVSCENE1|characters|Customer Actor',refs:[{id:'customer-front',characterView:'face-front'}]}]:[];
  return json({packs:[...original,...saved.get(id)||[]]});
 }
 if(url.pathname.startsWith('/api/assets/')){
  const key=url.pathname.split('/')[3],owner=assets.get(key)||(key==='customer-front'?'account-customer':'account-a');
  if(owner!==id)return json({error:'Not found'},404);return send(image,'image/webp');
 }
 if(/^\/api\/elements\/.+\/analyze$/.test(url.pathname)){analyses++;return json({profile:{summary:'Mock portrait'}});}
 if(url.pathname==='/api/quotes'&&req.method==='POST'){
  const chunks=[];for await(const chunk of req)chunks.push(chunk);const {settings}=JSON.parse(Buffer.concat(chunks));quotes++;
  const quote={id:crypto.randomUUID(),provider:'SpicyAPI',settings,creditCost:37,maxUsd:.04,estimatedUsd:.04,expiresAt:Date.now()+180000};
  boundQuotes.set(quote.id,{id,settings});return json(quote);
 }
 if(url.pathname==='/api/jobs'&&req.method==='POST'){
  jobs++;
  const chunks=[];for await(const chunk of req)chunks.push(chunk);
  const {quoteId,confirm}=JSON.parse(Buffer.concat(chunks)),bound=boundQuotes.get(quoteId);
  if(!allowMockGeneration||!confirm||bound?.id!==id)return json({error:'Unexpected generation'},400);
  allowMockGeneration=false;
  reviewJob={id:'review-job',outputId:'review-result',status:'completed',createdAt:Date.now(),settings:bound.settings};
  assets.set(reviewJob.outputId,id);
  return json({job:reviewJob},202);
 }
 if(reviewJob&&id===assets.get(reviewJob.outputId)){
  if(url.pathname==='/api/jobs')return json({jobs:[reviewJob],activeJobs:[],next:null});
  if(url.pathname==='/api/jobs/'+reviewJob.id)return json({job:reviewJob});
 }
 if(url.pathname.startsWith('/api/')){
  if(req.method!=='GET')return json({error:'Unexpected write'},400);
  return json({jobs:[],items:[],boards:[],assets:[],packs:[]});
 }
 // The receiving tests exercise the real page, Lab controller and private media. Independent
 // promotional scripts are outside this fixture and have their own visual regressions.
 if(url.pathname==='/lab/studio.html'){
  const html=readFileSync('lab/studio.html','utf8').replace(/<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/gi,(tag,src)=>
    src.startsWith('./lab.js?')?tag:'');
  return send(html,'text/html');
 }
 const path=resolve(root,'.'+url.pathname+(url.pathname.endsWith('/')?'index.html':''));
 if(path.startsWith(root+'/')&&!existsSync(path)&&/\.(?:avif|webp|jpe?g|png)$/i.test(path))return send(image,'image/webp');
 if(!path.startsWith(root+'/')||!existsSync(path)){res.statusCode=404;return res.end()}
 send(readFileSync(path),({'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'})[extname(path)]||'application/octet-stream');
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
mkdirSync('test-results/character-studio',{recursive:true});
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:900}}),errors=[];
  page.on('requestfailed',r=>{if(/\.(?:m?js)(?:\?|$)/.test(r.url())&&r.url().startsWith(base))console.error('Module failed',new URL(r.url()).pathname,r.failure());});
  page.on('pageerror',error=>{errors.push(error.message);console.error(error.message);});
  page.setDefaultTimeout(10000);page.setDefaultNavigationTimeout(16000);
 await page.route('https://**/*',route=>route.abort());
  const readsBefore=packReads,rolesBefore=roleReads;
  await page.goto(base+'/lab/character-studio.html');
  assert.equal(await page.locator('#cs-public-gallery .cs-card').count(),10);
  await page.locator('#cs-preview-name').waitFor();
  assert.equal(await page.locator('#cs-preview-name').textContent(),'SLATE','Slate is selected without leaving the catalog');
  assert.equal(await page.locator('#cs-preview-views .cs-view-card').count(),4,'Four Slate display angles are visible');
  assert.equal(await page.locator('#cs-preview-views figcaption').count(),0,'Canonical angle cards have no visible captions');
  assert.deepEqual(await page.locator('#cs-public-preview [data-cs-use]').allTextContents(),['Use in Image','Use in Video','Use in Editorial Studio'],'The public character offers three real tool actions');
  assert.equal(await page.locator('#cs-preview-views').evaluate(el=>getComputedStyle(el.querySelector('.cs-view-card')).aspectRatio),'2 / 3','Reference views use the approved tall portrait ratio');
  assert.equal(await page.locator('#cs-profile').isVisible(),false,'Fullscreen is a deliberate navigation action');
  assert.equal(roleReads,rolesBefore,'Discovery does not request owner training capabilities');
  const reference=await browser.newPage({viewport:{width,height:900}});
  await reference.route('https://**/*',route=>route.abort());
  await reference.goto(base+'/lab/full-editorial.html?start=1');
  await reference.locator('body.editorial-web #panel-model:visible').waitFor();
  const measure=page=>page.evaluate(async()=>{
   await document.fonts.ready;
   const images=[...document.querySelectorAll('#editorial-cast-track img')].filter(el=>el.getBoundingClientRect().left<innerWidth);
   await Promise.all(images.map(img=>{img.loading='eager';img.decoding='sync';return img.decode();}));
   await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
   await new Promise(resolve=>setTimeout(resolve,300));
   const box=el=>{const r=el.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round);};
   const selectors=['.editorial-header','.stage-visual','.editorial-casting-tabs','.editorial-cast-pinned','#editorial-cast-track .atelier-reference'];
   const hero=getComputedStyle(document.querySelector('.stage-copy h2'));
   const photo=getComputedStyle(document.querySelector('#editorial-cast-track img'));
   return {boxes:selectors.map(s=>box(document.querySelector(s))),font:[hero.fontFamily,hero.fontSize,hero.fontWeight,hero.transform],photo:[photo.objectFit,photo.objectPosition]};
  });
  const actual=await measure(page),canonical=await measure(reference);
  console.log('Geometry',width,JSON.stringify({actual,canonical}));
  await reference.screenshot({animations:'disabled',path:'test-results/character-studio/identity-'+width+'.png'});
  await reference.close();const afterReference=roleReads;await page.screenshot({animations:'disabled',path:'test-results/character-studio/discover-'+width+'.png'});
  const pinned=await page.locator('.editorial-cast-pinned').boundingBox();
  await page.locator('#cs-public-gallery .is-next').click();await page.waitForFunction(()=>document.querySelector('#editorial-cast-track').scrollLeft>8);
  assert.deepEqual(await page.locator('.editorial-cast-pinned').boundingBox(),pinned);
  await page.locator('#cs-public-gallery .is-previous').click();
  if(width>800){
    assert.equal(actual.font[0],canonical.font[0],'Shared typography family is unchanged');
    assert.ok(parseFloat(actual.font[1])<parseFloat(canonical.font[1]),'Character Studio uses an intentionally smaller headline');
   }else assert.deepEqual(actual.font,canonical.font,'Mobile typography remains canonical');
   assert.deepEqual(actual.photo,canonical.photo);
  if(width>800){
    assert.deepEqual(actual.boxes[0],canonical.boxes[0],'Shared site navigation remains unchanged');
    assert.ok(actual.boxes[1][3]>=150&&actual.boxes[1][3]<=185,'The approved Character Studio hero is compact');
    assert.ok(Math.abs(actual.boxes[3][3]-canonical.boxes[3][3])<2,'Create Character retains the approved Identity-size height');
    assert.ok(Math.abs(actual.boxes[4][3]-canonical.boxes[4][3])<2,'The casting portraits retain their full Identity-size height');
    for(const i of [2,3,4])assert.equal(actual.boxes[i][0],canonical.boxes[i][0],'The shared horizontal alignment is preserved');
   }else assert.deepEqual(actual.boxes,canonical.boxes,'Mobile retains the shared canonical geometry');
  await page.waitForFunction(()=>document.querySelector('#cs-private-track img')?.naturalWidth>0);
  assert.equal(await page.locator('#cs-private-gallery').isVisible(),false);
  assert.equal(packReads-readsBefore,1,'Private library and cover preloaded before the first click');
  await page.locator('#cs-mine-tab').click();
  assert.equal(await page.locator('#cs-private-status').textContent(),'');
  await page.locator('#cs-discover-tab').click();
  await page.locator('#cs-mine-tab').click();
  const actor=page.getByRole('button',{name:'Private Test Actor'});await actor.waitFor();
  assert.equal(roleReads,afterReference,'Saved cards render before the optional owner action is checked');
  await actor.click();
  assert.equal(await page.locator('#cs-name').textContent(),'Private Test Actor');
  assert.equal(packReads-readsBefore,1,'The initial Clerk session notification loads the library once');
  await page.locator('#cs-train').waitFor({state:'visible'});
  assert.ok(await page.locator('#cs-train').isVisible());
  assert.deepEqual(await page.locator('#cs-identity span').allTextContents(),['Front','Profile','Full body','Rear']);
  for(const [id,pattern] of [['cs-image',/tool=image&useCharacter=pack-a$/],['cs-video',/tool=video&useCharacter=pack-a$/],['cs-train',/tool=image&trainCharacter=pack-a$/]])assert.match(await page.locator('#'+id).getAttribute('href'),pattern);
  assert.match(page.url(),/view=mine&character=pack-a$/);
  const geometry=await page.evaluate(()=>({client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
  assert.ok(geometry.scroll<=geometry.client+1,'Private identity stays within mobile width');
  await page.screenshot({animations:'disabled',path:'test-results/character-studio/profile-'+width+'.png'});
  await page.reload();await page.locator('#cs-profile:not([hidden])').waitFor();
  assert.equal(await page.locator('#cs-name').textContent(),'Private Test Actor','Profile deep link restores only the authenticated pack');
  await page.evaluate(()=>window.changeTestAccount('account-b'));
  await page.getByText('Character not available in your account.',{exact:true}).waitFor();
  assert.equal(await page.locator('#cs-profile').isVisible(),false);
  assert.equal(await page.locator('#cs-portrait').getAttribute('src'),null);
  assert.equal(await page.locator('#cs-identity img').count(),0);
  assert.equal(await page.locator('#cs-train').getAttribute('href'),null,'Account changes clear the old private training target');
  await page.evaluate(()=>window.changeTestAccount('account-customer'));
  await page.getByRole('button',{name:'Customer Actor'}).click();
  assert.equal(await page.locator('#cs-train').isVisible(),false);
  assert.equal(await page.locator('#cs-train').getAttribute('href'),null,'Private customer profiles never expose a training target');
  await page.evaluate(()=>window.changeTestAccount(''));
  await page.locator('#cs-signin').waitFor();
  assert.equal(await page.locator('#cs-private-track .cs-card').count(),0);
  await page.goto(base+'/lab/character-studio.html?view=create');
  assert.equal(await page.getByRole('tab',{name:'Upload Photos'}).getAttribute('aria-selected'),'true');
  await page.waitForFunction(()=>!document.getElementById('cs-upload-fields').disabled);
  assert.equal(await page.locator('#scene-character-angles button[data-angle]').count(),4);
  assert.equal(await page.locator('#scene-library-dialog,#scene-category').count(),0);
  for(const size of width===1440?[1440,1920,1440]:[width]){
   await page.setViewportSize({width:size,height:900});
   const cards=await page.locator('#scene-character-angles .scene-angle-pick').evaluateAll(nodes=>nodes.map(el=>{
    const r=el.getBoundingClientRect();return {width:r.width,height:r.height,right:r.right};
   }));
   assert.ok(cards.every(card=>Math.abs(card.width/card.height-.75)<.012&&card.right<=size),'Each upload slot stays a visible 3:4 portrait at '+size);
  }
  await page.screenshot({animations:'disabled',fullPage:true,path:'test-results/character-studio/create-'+width+'.png'});
  await page.getByRole('tab',{name:'Describe'}).click();
  await page.screenshot({animations:'disabled',path:'test-results/character-studio/describe-'+width+'.png'});
  await page.locator('#cs-prompt').fill('An adult character with copper hair and freckles');
  await page.getByRole('button',{name:'Continue in Image'}).click();
  await page.waitForURL(/studio\.html\?tool=image/,{waitUntil:'commit'});
  await page.waitForFunction(()=>document.getElementById('prompt')?.value.includes('copper hair and freckles'),null,{timeout:13000});
  assert.equal(await page.evaluate(()=>sessionStorage.getItem('pv-character-description-v1')),null);
  assert.deepEqual(errors,[]);await page.close();
  console.log('PASS Character Studio '+width+': profiles, identity views, account isolation/logout, description and existing photo/training handoffs');
 }
 // Hold the original session's response across tab switches and an account change.
 const slow=await browser.newPage();
 await slow.route('https://**/*',route=>route.abort());
 let releaseFirst,started;
 const firstStarted=new Promise(resolve=>{started=resolve});
 const held=new Promise(resolve=>{releaseFirst=resolve});
 let oldReads=0;
 await slow.route('**/api/packs',async route=>{
  if(route.request().headers()['x-test-account']!=='account-a')return route.continue();
  oldReads++;
  started();
  await held;
  await route.fulfill({json:{packs:[{id:'stale',name:'PVSCENE1|characters|Stale Actor',refs:[{id:'old'}]}]}}).catch(()=>{});
 });
 await slow.goto(base+'/lab/character-studio.html');
 await firstStarted;
 await slow.locator('#cs-mine-tab').click();
 await slow.locator('#cs-discover-tab').click();
 await slow.locator('#cs-mine-tab').click();
 assert.equal(oldReads,1,'An early click joins the pending preload');
 await slow.locator('#cs-discover-tab').click();
 await slow.evaluate(()=>window.changeTestAccount('account-customer'));
 await slow.waitForFunction(()=>document.querySelector('#cs-private-track button')?.textContent==='Customer Actor');
 releaseFirst();
 await slow.locator('#cs-mine-tab').click();
 assert.deepEqual(await slow.locator('#cs-private-track button').allTextContents(),['Customer Actor']);
 await slow.evaluate(()=>window.changeTestAccount(''));
 assert.equal(await slow.locator('#cs-private-track img').count(),0);
 await slow.locator('#cs-signin').waitFor();
 await slow.close();
 console.log('PASS slow background load, tab re-entry, account replacement and logout');
 assert.equal(writes,0,'Browsing and preparing handoffs never submits jobs, uploads or training');

 // Run genuine entry pages against one account-bound in-memory pack store.
 const context=await browser.newContext({viewport:{width:1440,height:900}});
 await context.route('https://**/*',route=>route.abort());
 const page=await context.newPage();page.setDefaultTimeout(10000);page.setDefaultNavigationTimeout(16000);
 const otherTab=await context.newPage();await otherTab.goto(base+'/lab/character-studio.html?view=mine');
 await otherTab.getByRole('button',{name:'Private Test Actor'}).waitFor();
 const openPickers=await Promise.all(['image','video'].map(async tool=>{
  const receiver=await context.newPage();
  await receiver.goto(base+'/lab/studio.html?tool='+tool);
  if(tool==='image')await receiver.locator('#image-composer-prompt').click();
  await receiver.locator(tool==='image'?'#scene-characters-open':'#scene-video-open').click();
  await receiver.locator('#scene-library-dialog[open]').getByText('Private Test Actor',{exact:true}).first().waitFor();
  return receiver;
 }));
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 const fixture=name=>({name,mimeType:'image/webp',buffer:image});
 async function angle(ui,key,name){
  const picker=ui.locator('[data-angle="'+key+'"]').first();
  const chooser=page.waitForEvent('filechooser');await picker.click();await (await chooser).setFiles(fixture(name));
 }
 async function creator(){await page.goto(base+'/lab/character-studio.html?view=create');await page.locator('#cs-upload-fields:not([disabled])').waitFor();}
 await creator();
 await page.locator('#scene-name').fill('Workspace Actor');
 await page.locator('#scene-save').click();await page.getByText('Choose at least one photograph.',{exact:true}).waitFor();
 await angle(page,'face-front','front-old.webp');await angle(page,'face-front','front-final.webp');
 await angle(page,'face-side','profile.webp');await angle(page,'body-front','full.webp');await angle(page,'body-back','rear.webp');
 await page.locator('#scene-files').setInputFiles(Array.from({length:4},(_,i)=>fixture('extra-'+i+'.webp')));
 assert.equal(await page.locator('#scene-photo-count').textContent(),'8 / 8 images');
 await page.locator('#scene-files').setInputFiles(fixture('extra-over-limit.webp'));
 await page.getByText('Choose up to eight images per saved item.',{exact:true}).waitFor();
 for(let i=8;i>=5;i--)await page.getByRole('button',{name:'Remove selected photograph '+i,exact:true}).click();
 await page.getByRole('button',{name:'Move Face profile photo to Extras'}).click();
 await page.getByLabel('Assign angle to selected photograph 2').selectOption('face-side');
 await page.locator('#scene-save').click();await page.getByText(/Confirm that you are authorized/).waitFor();
 assert.equal(uploads,0);await page.locator('#scene-consent').check();
 await page.locator('#scene-name').fill('private test actor');await page.locator('#scene-save').click();
 await page.getByText(/You already saved/).waitFor();assert.equal(uploads,0);
 await page.locator('#scene-name').fill('Workspace Actor');await page.getByLabel(/Full appearance/).check();
 await page.locator('#scene-note').fill('Keep the freckles.');await page.locator('#scene-smart-analyze').uncheck();
 failSave=true;await page.locator('#scene-save').click();await page.getByText('Mock interrupted save. Try again.').waitFor();
 assert.equal(uploads,4);assert.equal(saves,0);
 loseReceipt=true;await page.locator('#scene-save').click();await page.waitForFunction(()=>document.querySelector('#cs-upload-status.is-error'));
 assert.equal(uploads,4);assert.equal(saves,1);
 await page.locator('#cs-create-form').evaluate(form=>{form.requestSubmit();form.requestSubmit()});
 await page.locator('#cs-profile:not([hidden])').waitFor();assert.equal(await page.locator('#cs-name').textContent(),'Workspace Actor');
 assert.equal(uploads,4);assert.equal(saves,1);assert.equal(analyses,0);
 await otherTab.getByRole('button',{name:'Workspace Actor'}).waitFor();await otherTab.close();
 for(const receiver of openPickers){
  await receiver.locator('#scene-library-dialog[open]').getByText('Workspace Actor',{exact:true}).first().waitFor();
  await receiver.close();
 }
 const pack=saved.get('account-a')[0];assert.deepEqual(pack.refs.map(r=>r.characterView),['face-front','face-side','body-front','body-back']);
 assert.equal(pack.refs[0].name,'front-final.webp');assert.ok(pack.refs.every(r=>r.role==='custom'&&r.note.includes('Keep the freckles.')));
 await page.goto(base+'/lab/character-studio.html?view=mine');await page.getByRole('button',{name:'Workspace Actor'}).click();
 // Image and Video execute their normal signed-in pack handoffs on the real pages.
 for(const tool of ['image','video']){
  await page.goto(base+'/lab/studio.html?tool='+tool+'&useCharacter='+pack.id);
  await page.waitForFunction(()=>!new URLSearchParams(location.search).has('useCharacter'),null,{timeout:15000});
  const group=page.locator('#reference-list [data-element-name="Workspace Actor"]');
  await group.waitFor({state:'attached'});assert.match(await group.textContent(),/4 attached \/ 4 saved photos/);
 }
 await page.goto(base+'/lab/full-editorial.html?start=1');
 await page.locator('#model-files').setInputFiles(fixture('temporary-editorial-cast.webp'));
 await page.waitForFunction(()=>!document.getElementById('step-next').disabled);
 const priorCast=await page.locator('#model-thumbs').textContent();
 const temporaryCover=await page.locator('#model-thumbs .editorial-model-cover img').getAttribute('src');
 await page.locator('.editorial-cast-pinned [data-create-character]').click();
 const frame=page.frameLocator('#editorial-character-frame iframe');await frame.locator('#cs-upload-fields:not([disabled])').waitFor();
 await frame.locator('#scene-name').fill('Editorial Actor');await angle(frame,'face-front','editorial.webp');await frame.locator('#scene-consent').check();
 await frame.locator('#scene-save').click();await frame.getByText('Character saved. Visual profile ready.').waitFor();assert.equal(analyses,1);
 await frame.locator('#cs-editorial').click();await page.locator('#saved-character-gallery').getByRole('button',{name:'Editorial Actor'}).waitFor();
 assert.equal(await page.locator('#model-thumbs').textContent(),priorCast,'Returning preserves the original cast');
 assert.equal(await page.locator('#model-thumbs .editorial-model-cover img').getAttribute('src'),temporaryCover);
 assert.equal(await page.evaluate(async url=>(await (await fetch(url)).blob()).size,temporaryCover),image.length);
 assert.equal(await page.locator('#saved-character-gallery [aria-pressed=true]').count(),0,'New character remains available for explicit selection');
 assert.equal(saves,2,'Temporary editorial casting does not write a private pack');
 await page.locator('#saved-character-gallery').getByRole('button',{name:'Editorial Actor'}).click();
 assert.equal(await page.locator('#model-thumbs .editorial-model-card').count(),2);
 await page.locator('.editorial-cast-pinned [data-create-character]').click();
 await frame.locator('#scene-name').fill('Unsubmitted private name');
 await page.evaluate(()=>window.changeTestAccount('account-b'));
 await page.waitForFunction(()=>!document.getElementById('editorial-character-workspace').open);
 assert.equal(await page.locator('#editorial-character-frame iframe,#saved-character-gallery .editorial-saved-cast,#model-thumbs .editorial-model-card').count(),0);
 // Switch accounts with an upload in flight. Late responses may never save or revive an old draft.
 await creator();await page.locator('#scene-name').fill('Stale draft');await angle(page,'face-front','stale.webp');await page.locator('#scene-consent').check();
 let began,release;const begun=new Promise(r=>began=r),uploadHeld=new Promise(r=>release=r);
 await page.route('**/api/uploads',async route=>{began();await uploadHeld;await route.fulfill({json:{id:'stale-upload'}}).catch(()=>{});});
 await page.locator('#scene-save').click();await begun;await page.evaluate(()=>window.changeTestAccount('account-customer'));release();
 await page.locator('#cs-upload-fields:not([disabled])').waitFor();assert.equal(await page.locator('#scene-name').inputValue(),'');
 assert.equal(await page.locator('#scene-photo-count').textContent(),'0 / 8 images');assert.equal(await page.locator('#scene-consent').isChecked(),false);
 assert.equal(saves,2);await page.evaluate(()=>window.changeTestAccount(''));await page.locator('#cs-create-signin').waitFor();
 assert.equal(await page.locator('#scene-save').isDisabled(),true);assert.deepEqual(errors,[]);
 await context.close();console.log('PASS photo validation, replacement, limits, consent, duplicate names, retries, lost acknowledgment, cross-studio receiving, draft return and stale upload');
 const customer=await browser.newPage({viewport:{width:1440,height:900}});
 await customer.addInitScript(()=>{window.characterTestCustomer=true;});
 await customer.route('https://**/*',route=>route.abort());
 await customer.goto(base+'/lab/studio.html?tool=image&createCharacter=1');
 await customer.waitForURL(/character-studio\.html\?view=create/);
 await customer.locator('#cs-upload-fields:not([disabled])').waitFor();await customer.getByRole('tab',{name:'Describe'}).click();
 await customer.locator('#cs-prompt').fill('A portrait with brown eyes.');await customer.getByRole('button',{name:'Continue in Image'}).click();
 await customer.waitForFunction(()=>[...document.querySelectorAll('button')].some(b=>b.offsetWidth>0&&/37/.test(b.getAttribute('data-credits')||b.getAttribute('aria-label')||'')),null,{timeout:15000});
 assert.ok(quotes>0);assert.equal(jobs,0,'Displaying the confirmed quote never submits generation');
 await customer.screenshot({path:'test-results/character-studio/quoted-portrait.png',animations:'disabled'});
 const beforeReview={uploads,saves};
 allowMockGeneration=true;await customer.locator('#image-composer-generate').click();
 const result=customer.locator('#history [data-job="review-job"]');
 await result.waitFor({state:'attached'});
 if(!await customer.locator('#image-lightbox').isVisible())await result.click();
 await customer.locator('#image-detail-approve-character:enabled').waitFor();
 await customer.screenshot({path:'test-results/character-studio/approve-portrait.png',animations:'disabled'});
 await customer.getByRole('button',{name:'Use this portrait in Character Studio'}).click();
 await customer.locator('#cs-upload-fields:not([disabled])').waitFor();
 await customer.getByLabel('Assign angle to selected photograph 1').selectOption('face-front');
 assert.deepEqual({uploads,saves},beforeReview,'Approving the preview neither uploads nor saves it');
 await customer.locator('#scene-name').fill('Reviewed portrait');
 await customer.locator('#scene-smart-analyze').uncheck();
 await customer.locator('#scene-consent').check();await customer.locator('#scene-save').click();
 await customer.getByRole('heading',{name:'Reviewed portrait'}).waitFor();
 assert.equal(jobs,1);assert.equal(uploads,beforeReview.uploads);assert.equal(saves,beforeReview.saves+1);
 const approved=saved.get('account-customer').find(pack=>pack.name.endsWith('|Reviewed portrait'));
 assert.deepEqual(approved.refs.map(ref=>[ref.id,ref.characterView]),[['review-result','face-front']]);
 await customer.evaluate(()=>{
  sessionStorage.setItem('pv-approved-character-portrait-v1',JSON.stringify({assetId:'front',sessionId:'account-a',at:Date.now()}));
 });
 await customer.goto(base+'/lab/character-studio.html?view=create&reviewPortrait=1');
 await customer.locator('#cs-upload-fields:not([disabled])').waitFor();
 assert.equal(await customer.locator('#scene-photo-count').textContent(),'0 / 8 images');
 assert.equal(await customer.evaluate(()=>sessionStorage.getItem('pv-approved-character-portrait-v1')),null);
 await customer.close();console.log('PASS legacy entry, server-priced manual mock generation, portrait approval and explicit private save with the original asset ID');

 // Public casting handoff uses a fresh one-use File, not a fictional private
 // pack ID. Image and Video only attach the original photograph; no job is sent.
 for(const destination of ['image','video']){
  const receiver=await browser.newPage({viewport:{width:390,height:844}});
  await receiver.route('https://**/*',route=>route.abort());
  const before=jobs;
  await receiver.goto(base+'/lab/character-studio.html?character=slate');
  await receiver.getByRole('button',{name:destination==='image'?'Use in Image':'Use in Video'}).click();
  await receiver.waitForURL(new RegExp('studio\\.html\\?tool='+destination));
  await receiver.waitForFunction(()=>document.getElementById('ref-count')?.textContent?.startsWith('1 /'),null,{timeout:16000});
  await receiver.waitForFunction(()=>!new URLSearchParams(location.search).has('publicCharacterPhoto'),null,{timeout:16000});
  assert.equal(new URL(receiver.url()).searchParams.has('publicCharacterPhoto'),false,'One-use public portrait token is consumed and removed');
  assert.equal(await receiver.evaluate(()=>sessionStorage.getItem('pv-lab-editorial-model-token-v1')),null,'The local handoff expires after attachment');
  assert.equal(jobs,before,'Attaching a public character to '+destination+' never submits a generation');
  if(destination==='image')assert.equal(await receiver.locator('#image-reference-mode').inputValue(),'references','Image uses identity references, not an edit of the portrait');
  if(destination==='video')assert.equal(await receiver.locator('#mode-reference').getAttribute('aria-selected'),'true','Video opens Reference mode');
  await receiver.close();
 }
 console.log('PASS public character attaches to Image and Video through one-use local handoffs, without paid jobs');

}finally{await browser.close();server.close()}

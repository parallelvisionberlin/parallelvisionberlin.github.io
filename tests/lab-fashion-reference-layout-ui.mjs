// Actual Studio + Fashion shadow root; synthetic accounts and intercepted APIs only.
import assert from 'node:assert/strict';
import http from 'node:http';
import {readFileSync,existsSync,statSync,mkdirSync} from 'node:fs';
import {resolve,relative,extname} from 'node:path';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(pathToFileURL(process.env.PV_PLAYWRIGHT_MODULE).href);
const root=resolve('.');
const server=http.createServer((req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname;
  const file=resolve(root,'.'+decodeURIComponent(pathname));
  if(relative(root,file).startsWith('..')||!existsSync(file)||!statSync(file).isFile())return res.writeHead(404).end();
  res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.avif':'image/avif'})[extname(file)]||'application/octet-stream');
  res.end(readFileSync(file));
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,executablePath:process.env.PV_CHROMIUM_EXECUTABLE||undefined});
mkdirSync('test-results',{recursive:true});
const image=readFileSync('lab/visuals/fashion-replace/garment.webp');
const account=`
const listeners=[];
const signed=window.__fashionRole!=='guest';
const account={isSignedIn:signed,user:signed?{id:'user_FashionTest',firstName:'Synthetic'}:null,
 session:signed?{id:'sess_FashionTest',getToken:async()=> 'synthetic-token'}:null,
 addListener:fn=>listeners.push(fn),openSignIn:()=>{window.__fashionSignins=(window.__fashionSignins||0)+1;},
 signOut:async()=>{account.isSignedIn=false;account.user=null;account.session=null;for(const fn of listeners)fn();}};
export const isNativeLab=()=>false;
export const accountBootstrapMessage=()=> 'Mock sign-in unavailable.';
export const loadLabAccount=async()=>account;
`;
const sourceIds=['11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222222'];
const job={id:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',status:'completed',outputId:'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',createdAt:Date.now(),settings:{type:'image',mode:'fashion',fashionModel:'fashnmax'}};
const quoteId='33333333-3333-4333-8333-333333333333';
try{
 for(const role of ['owner','customer','guest']){
  const context=await browser.newContext({viewport:{width:1672,height:941},reducedMotion:'reduce'});
  await context.addInitScript(role=>{window.__fashionRole=role;},role);
  await context.route('**/native-account.js*',route=>route.fulfill({contentType:'text/javascript',body:account}));
  const page=await context.newPage(),errors=[],calls=[];
  let uploads=0,submits=0;
  const mockPacks=[{name:'PVSCENE1|outfits|Atelier Coat',refs:[{id:sourceIds[1],name:'Front'},{id:'44444444-4444-4444-8444-444444444444',name:'Detail'}]}];
  page.on('pageerror',e=>errors.push(e.message));
  await context.route('https://**/*',async route=>{
   const req=route.request(),url=new URL(req.url()),path=url.pathname;
   if(url.hostname!=='parallel-vision-lab.parallelvision.workers.dev')return route.abort();
   calls.push({path,method:req.method(),body:req.postData()});
   if(path.startsWith('/api/assets/'))return route.fulfill({contentType:'image/webp',body:image});
   if(path==='/api/packs'&&req.method()==='POST'){
    const payload=req.postDataJSON();
    const pack={id:'66666666-6666-4666-8666-666666666666',name:payload.name,
      refs:payload.referenceSourceIds.map((id,i)=>({id,name:payload.referenceRoles[i]?.name||'Photograph'}))};
    mockPacks.push(pack);
    return route.fulfill({status:201,contentType:'application/json',body:JSON.stringify(pack)});
   }
   const data=path==='/api/session'?{owner:role==='owner',customer:role==='customer',generationReady:true,billingReady:true,balanceCredits:500,
     config:{enabled:true,customer:role==='customer',falEnabled:true,videoEngines:['seedance','wan'],upscaleEnabled:true}}:
    path==='/api/fashion/models'?{models:['fashnmax','fashn16','fluxvto'].map(id=>({id,available:true}))}:
    path==='/api/fashion/balance'?{connected:true,credits:{total:100,onDemand:100,subscription:0}}:
    path==='/api/jobs'?{jobs:[job],next:null}:
    path==='/api/packs'?{packs:mockPacks}:
    path==='/api/uploads'?{id:sourceIds[uploads++]}:
    path==='/api/fashion/quote'?{id:quoteId,estimatedUsd:.15,creditCost:20,expiresAt:Date.now()+600000,notice:'Confirm one generation.'}:
    path==='/api/fashion/submit'?(submits++,{job}):{items:[],jobs:[],packs:[],boards:[],models:[]};
   return route.fulfill({status:path==='/api/uploads'?201:200,contentType:'application/json',body:JSON.stringify(data)});
  });
  await page.goto(base+'/lab/studio.html?tool=fashion');
  const fashion=page.locator('#fashion-studio');
  try{await fashion.locator('#fashion-form').waitFor({state:'visible',timeout:15000});}
  catch(error){
   const diagnostic=await page.evaluate(()=>{
    const host=document.getElementById('fashion-studio');
    return {hostText:host?.textContent?.slice(0,900),hostBusy:host?.getAttribute('aria-busy'),
      shadow:!!host?.shadowRoot,inner:host?.shadowRoot?.textContent?.slice(0,700),
      route:new URL(location.href).searchParams.get('tool')};
   });
   console.error('Fashion startup diagnostic',JSON.stringify({role,errors,diagnostic}));
   throw error;
  }
  await page.evaluate(()=>document.fonts.ready);
  const headerBefore=await page.locator('#studio-header').evaluate(el=>({html:el.innerHTML,height:el.getBoundingClientRect().height}));
  for(const [width,height] of [[1672,900],[1672,941],[1440,900],[1024,768],[800,900],[390,844],[320,740]]){
   await page.setViewportSize({width,height});
   const layout=await fashion.evaluate(host=>{
    const root=host.shadowRoot,rect=s=>{const r=root.querySelector(s).getBoundingClientRect();return{top:r.top,bottom:r.bottom,left:r.left,right:r.right,width:r.width,height:r.height};};
    return {overflow:document.documentElement.scrollWidth>innerWidth,title:rect('#fashion-title'),person:rect('#person-slot'),garment:rect('#garment-slot'),controls:rect('.engine-section'),
     fields:['#model-select',...(root.querySelector('#fashnmax-options').hidden?[]:['#max-resolution','#max-mode']),'#direction','#quote'].map(rect),
     photos:[...root.querySelectorAll('.fashion-backdrop img')].map(img=>({loaded:img.complete&&img.naturalWidth>0,src:img.getAttribute('src')})),
     glyphs:root.querySelectorAll('.slot-glyph').length,
     resultVisible:root.querySelector('#result-stage').getBoundingClientRect().width>0};
   });
   assert.equal(layout.overflow,false,role+' no overflow at '+width);
   assert.equal(layout.photos.length,1,'The original backdrop is the only decorative photo');
   assert.equal(layout.glyphs,2,'Both upload boxes have outline symbols');
   assert.ok(layout.photos.every(x=>x.loaded&&!x.src.includes('reference.svg')),role+' clean photographs load');
   assert.ok(Math.abs(layout.person.top-layout.garment.top)<1,'Paired uploads at '+width);
   assert.equal(layout.resultVisible,false,'No decorative photo is presented as a generated result');
   if(width>800){
    assert.ok(layout.person.width<width*.22,'Compact left cards');
    assert.ok(layout.person.height<=height*.4,'Reduced reference card height');
    assert.ok(Math.max(...layout.fields.map(x=>x.top))-Math.min(...layout.fields.map(x=>x.top))<2,'All controls occupy one desktop row');
    assert.ok(layout.controls.height<125,'Compact desktop control bar');
    assert.ok(layout.controls.bottom<=height,'Controls fit first desktop viewport');
    if(width===1672&&height===900){
     assert.ok(layout.person.height<=351,'1672 x 900 cards stay at the reviewed compact height');
     assert.ok(layout.controls.bottom<=height-8,'Runway dock stays inside the first desktop viewport');
     assert.ok(layout.fields[1].width>=85,'Runway dock: resolution remains usable');
     assert.ok(layout.fields[2].width>=100,'Runway dock: quality selector remains usable');
    }
   }
   if(role==='owner')await page.screenshot({path:'test-results/fashion-reference-'+width+'.png',fullPage:true});
  }
  await page.setViewportSize({width:1440,height:900});
  // PR #648 keeps Look presets internal and manual styling text independent.
  const design=await fashion.evaluate(host=>{
    const root=host.shadowRoot,hero=root.querySelector('.fashion-backdrop img');
    const src=root.querySelector('#person-file');
    const looks=root.querySelector('.looks-section');
    const copy=root.querySelector('.intro-description').getBoundingClientRect();
    const heading=root.querySelector('#fashion-title').getBoundingClientRect();
    return {
      title:root.querySelector('#fashion-title').textContent,
      looksHidden:looks.hidden&&getComputedStyle(looks).display==='none',
      descriptionBeside:copy.left>heading.right-8,
      plus:getComputedStyle(root.querySelector('#person-hint .slot-plus'),':after').content,
      glyphOpacity:getComputedStyle(root.querySelector('#person-hint .slot-glyph')).opacity,
      heroFilter:getComputedStyle(hero).filter,
      actualUpload:src?.type,
      realResult:root.querySelector('#result-image').hidden
    };
  });
  assert.match(design.title,/Replace\s*outfit\./);
  assert.equal(design.looksHidden,true,'Style & Looks is removed from the visible Replace Outfit workflow');
  assert.equal(design.descriptionBeside,true,'Editorial description sits beside the desktop headline');
  assert.match(design.heroFilter,/brightness\(/,'Runway portrait is intentionally shadowed');
  assert.equal(design.actualUpload,'file','Original real upload is intact');
  assert.equal(design.realResult,true,'Examples never masquerade as generated results');
  assert.equal(calls.some(x=>x.path==='/api/fashion/quote'),false,'Presentation alone cannot quote, upload or spend credits');
  assert.equal(await fashion.locator('#person-file').getAttribute('type'),'file');
  assert.equal(await fashion.locator('#person-file').inputValue(),'','Example photos are never upload values');
  // Saved Outfit selection uses the same garment field, without navigation or charging credits.
  if(role!=='guest'){
   await fashion.locator('#fashion-wardrobe-open').click();
   await fashion.locator('#fashion-wardrobe').waitFor({state:'visible'});
   await fashion.locator('[data-curated-garment="mercury-skin"]').waitFor({state:'visible'});
   assert.equal(await fashion.locator('#fashion-wardrobe-title').textContent(),'The Wardrobe.','Editorial archive identity');
   assert.equal(await fashion.locator('#fashion-wardrobe-tab-curated').getAttribute('aria-selected'),'true');
   assert.equal(await fashion.locator('.wardrobe-curated-card').count(),30,'Canonical PV LAB catalog');
   assert.equal(await fashion.locator('.wardrobe-curated-section').count(),5,'Canonical collection families');
   await fashion.locator('#fashion-wardrobe-search').fill('Mercury Skin');
   assert.equal(await fashion.locator('.wardrobe-curated-card').count(),1);
   await fashion.locator('#fashion-wardrobe-search').fill('Metal Relics');
   assert.equal(await fashion.locator('.wardrobe-curated-card').count(),6);
   await fashion.locator('#fashion-wardrobe-search').fill('');
   await fashion.locator('[data-curated-garment="mercury-skin"]').click();
   assert.equal(await fashion.locator('[data-curated-garment="mercury-skin"]').getAttribute('aria-pressed'),'true');
   assert.match(await fashion.locator('#fashion-wardrobe-selection-name').textContent(),/Mercury Skin/);
   if(role==='owner')await page.screenshot({path:'test-results/fashion-reference-curated-desktop.png'});
   await page.setViewportSize({width:390,height:844});
   assert.equal(await fashion.locator('#fashion-wardrobe-use').isVisible(),true);
   const curatedBounds=await fashion.locator('#fashion-wardrobe').evaluate(el=>({width:el.clientWidth,scroll:el.scrollWidth,right:el.getBoundingClientRect().right,viewport:innerWidth}));
   assert.ok(curatedBounds.right<=curatedBounds.viewport&&curatedBounds.scroll<=curatedBounds.width+1,'Curated modal fits mobile');
   if(role==='owner')await page.screenshot({path:'test-results/fashion-reference-curated-mobile.png'});
   await fashion.locator('#fashion-wardrobe-use').click();
   await fashion.locator('#fashion-wardrobe').waitFor({state:'hidden'});
   assert.match(await fashion.locator('#fashion-wardrobe-selected').textContent(),/Mercury Skin/);
   assert.equal(await fashion.locator('#garment-file').inputValue(),'','Curated garment is not a customer-owned upload');
   assert.equal(await fashion.locator('#garment-preview').isVisible(),true);
   await page.waitForFunction(()=>{
    const image=document.querySelector('#fashion-studio').shadowRoot.querySelector('#garment-preview');
    return image.complete&&image.naturalWidth>0;
   },null,{timeout:10000});
   assert.equal(calls.some(x=>x.path==='/api/uploads'||x.path==='/api/fashion/quote'||x.path==='/api/fashion/submit'),false,'Browsing and selection alone make no paid or upload request');
   await fashion.locator('#fashion-garment-remove').click();
   assert.equal(await fashion.locator('#garment-preview').isVisible(),false);
   await page.setViewportSize({width:1440,height:900});
   await fashion.locator('#fashion-wardrobe-open').click();
   await fashion.locator('#fashion-wardrobe-tab-collections').click();
   await fashion.locator('.wardrobe-item').first().waitFor({state:'visible'});
   assert.equal(await fashion.locator('#fashion-wardrobe-tab-collections').getAttribute('aria-selected'),'true');
   assert.equal(await fashion.locator('.wardrobe-item').count(),1,'One saved Elements outfit is a collection');
   assert.equal(await fashion.locator('.wardrobe-add-card').count(),1,'Archive links to the real Elements creation flow');
   assert.equal(await fashion.locator('.wardrobe-add-card').getAttribute('type'),'button');
   await fashion.locator('#fashion-wardrobe-new').click();
   assert.equal(await fashion.locator('#wardrobe-create-form').isVisible(),true,'Create stays within the Wardrobe');
   assert.equal(await fashion.locator('#wardrobe-new-file').getAttribute('type'),'file','Creation uses a real local photograph');
   assert.equal(calls.some(x=>x.path==='/api/uploads'),false,'Opening creation cannot upload or spend credits');
   await fashion.locator('#wardrobe-new-cancel').click();
   assert.equal(await fashion.locator('.wardrobe-item').count(),1,'Cancel returns to saved collections');
   await fashion.locator('#fashion-wardrobe-tab-photos').click();
   assert.equal(await fashion.locator('.wardrobe-item').count(),2,'All photographs shows private outfit views');
   await fashion.locator('#fashion-wardrobe-tab-collections').click();
   assert.equal(await fashion.locator('.wardrobe-item').count(),1,'Collections view restores original saved outfits');
   if(role==='owner')await page.screenshot({path:'test-results/fashion-reference-wardrobe-archive-desktop.png'});
   await page.setViewportSize({width:390,height:844});
   const mobileWardrobe=await fashion.locator('#fashion-wardrobe').evaluate(el=>{
     const r=el.getBoundingClientRect();return {left:r.left,right:r.right,width:r.width,viewport:innerWidth,scroll:el.scrollWidth};
   });
   assert.ok(mobileWardrobe.left>=0&&mobileWardrobe.right<=mobileWardrobe.viewport,'Wardrobe fits phone viewport');
   assert.ok(mobileWardrobe.scroll<=mobileWardrobe.width+1,'No horizontal Wardrobe scroll on phones');
   if(role==='owner')await page.screenshot({path:'test-results/fashion-reference-wardrobe-archive-mobile.png'});
   await page.setViewportSize({width:1440,height:900});
   await fashion.locator('.wardrobe-item').click();
   assert.equal(await fashion.locator('.wardrobe-item').count(),2,'Saved collection opens its original photographs');
   await fashion.locator('.wardrobe-item').first().click();
   await fashion.locator('#fashion-wardrobe').waitFor({state:'hidden'});
   assert.equal(await fashion.locator('#garment-preview').isVisible(),true,'Outfit populates original garment field');
   assert.match(await fashion.locator('#fashion-wardrobe-selected').textContent(),/WARDROBE \/ Atelier Coat/);
   assert.equal(calls.some(x=>x.path==='/api/uploads'),false,'No duplicate upload for existing private asset');
   assert.equal(calls.some(x=>x.path==='/api/fashion/submit'),false,'Wardrobe cannot generate');
  }
  const [picker]=await Promise.all([page.waitForEvent('filechooser'),fashion.locator('#person-slot').click()]);
  await picker.setFiles({name:'synthetic-person.webp',mimeType:'image/webp',buffer:image});
  // Drop onto the garment card uses the original production drop handler.
  await fashion.locator('#garment-slot').evaluate((slot,bytes)=>{
   const transfer=new DataTransfer();transfer.items.add(new File([new Uint8Array(bytes)],'synthetic-garment.webp',{type:'image/webp'}));
   slot.dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:transfer}));
  },[...image]);
  assert.equal(await fashion.locator('#person-preview').isVisible(),true);
  assert.equal(await fashion.locator('#garment-preview').isVisible(),true);
  assert.equal(await fashion.locator('#person-hint').isVisible(),false);
  assert.equal(await fashion.locator('#garment-hint').isVisible(),false);
  assert.equal(await fashion.locator('#fashion-wardrobe-selected').isVisible(),false,'Manual upload replaces Wardrobe selection');
  if(role==='guest'){
   assert.equal(calls.length,0,'Guest previews make no private API requests');
   await fashion.locator('#quote').click();
   assert.equal(await page.evaluate(()=>window.__fashionSignins),1);
   assert.equal(calls.length,0,'Guest action requests account access before uploads or quotes');
   await context.close();continue;
  }
  assert.equal(await fashion.locator('#model-select option').count(),3);
  const manualQuote=page.waitForRequest(req=>new URL(req.url()).pathname==='/api/fashion/quote'&&req.postDataJSON()?.prompt==='Keep the silhouette.');
  await fashion.locator('#direction').fill('Keep the silhouette.');
  await manualQuote;
  const revisedQuote=page.waitForRequest(req=>new URL(req.url()).pathname==='/api/fashion/quote'&&req.postDataJSON()?.prompt==='Keep the silhouette. Open the jacket.');
  await fashion.locator('#direction').fill('Keep the silhouette. Open the jacket.');
  await revisedQuote;
  assert.equal(submits,0,'Optional styling only prepares a quote, without generating');
  await fashion.locator('#direction').fill('');
  for(const model of ['fashnmax','fashn16','fluxvto']){
   await fashion.locator('#model-select').selectOption(model);
   await page.setViewportSize({width:390,height:844});
   const alignment=await fashion.evaluate(host=>{
    const root=host.shadowRoot,a=root.querySelector('#quote').getBoundingClientRect(),b=root.querySelector('.fashion-details summary').getBoundingClientRect();
    return {delta:Math.abs(a.bottom-b.bottom),overflow:document.documentElement.scrollWidth>innerWidth};
   });
   assert.ok(alignment.delta<2,model+' mobile settings button follows the action row');
   assert.equal(alignment.overflow,false,model+' mobile controls have no overflow');
  }
  await page.setViewportSize({width:1440,height:900});
  await fashion.locator('#model-select').selectOption('fashn16');
  assert.equal(await fashion.locator('.looks-section').isVisible(),false,'Look presets stay hidden for every model');
  assert.equal(await fashion.locator('#fashn16-options').isVisible(),true);
  assert.equal(await fashion.locator('#fashnmax-options').isVisible(),false);
  await page.setViewportSize({width:1900,height:900});
  await page.waitForFunction(()=>document.querySelector('#fashion-studio').shadowRoot.querySelector('#quote').textContent==='Generate · 20 credits');
  await fashion.locator('#fashn16-category').focus();
  const focusStyle=await fashion.locator('#fashn16-category').evaluate(el=>{
   const style=getComputedStyle(el);return{border:style.borderWidth,outline:style.outlineStyle,shadow:style.boxShadow};
  });
  assert.deepEqual(focusStyle,{border:'1px',outline:'none',shadow:'none'},'Focused selectors use a single border');
  if(role==='owner')await page.screenshot({path:'test-results/fashion-minimal-single-focus-desktop.png',fullPage:true});

  await fashion.locator('#model-select').selectOption('fluxvto');
  assert.equal(await fashion.locator('#quote').isEnabled(),false,'FLUX retains required direction');
  await fashion.locator('#direction').fill('Keep the silhouette.');
  await fashion.locator('#quote').waitFor({state:'visible'});
  await fashion.locator('#model-select').selectOption('fashnmax');
  await fashion.locator('#max-resolution').selectOption('2k');
  await fashion.locator('#max-mode').selectOption('quality');
  await page.waitForFunction(()=>document.querySelector('#fashion-studio').shadowRoot.querySelector('#quote').textContent==='Generate · 20 credits');
  assert.equal(await fashion.locator('#quote').isEnabled(),true);
  assert.equal(uploads,2);
  assert.equal(submits,0,'Review price does not generate');
  assert.equal(await fashion.locator('#quote').innerText(),'Generate · 20 credits');
  assert.equal(await fashion.locator('#quote-box').count(),0);
  for(const width of [1900,1440,1024,390,320]){
   await page.setViewportSize({width,height:900});
   const action=await fashion.locator('#quote').evaluate(el=>({font:getComputedStyle(el).fontSize,arrow:getComputedStyle(el,':after').content,fits:el.scrollWidth<=el.clientWidth}));
   assert.equal(action.fits,true,'The complete credit label fits at '+width+'px');
   assert.equal(action.arrow,'none','Generate matches Image with text only');
   assert.equal(action.font,width===1024?'12px':'15px');
  }

  const settings=JSON.parse(calls.filter(x=>x.path==='/api/fashion/quote').at(-1).body);
  assert.deepEqual([settings.model,settings.resolution,settings.generationMode,settings.prompt],['fashnmax','2k','quality','Keep the silhouette.']);
  await page.setViewportSize({width:390,height:844});
  assert.equal(await fashion.locator('#quote').isVisible(),true,'Priced Generate is accessible on mobile');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  if(role==='owner'){
   await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
   await page.screenshot({path:'test-results/fashion-reference-quote-mobile.png',fullPage:true});
  }
  await fashion.locator('#quote').evaluate(button=>{button.click();button.click();});
  await fashion.locator('#result-image').waitFor({state:'visible'});
  assert.equal(submits,1,'Double-clicking priced Generate submits exactly once');
  assert.deepEqual(JSON.parse(calls.find(x=>x.path==='/api/fashion/submit').body),{quoteId,confirm:true});
  assert.equal(await fashion.locator('#download').isVisible(),true);
  assert.ok(await fashion.locator('#fashion-history .history-item').count()>0);
  // Saving a garment is private storage, not a new provider generation.
  if(role==='owner'){
   const uploadedBeforeSave=uploads,submitsBeforeSave=submits;
   await fashion.locator('#fashion-wardrobe-open').click();
   await fashion.locator('#fashion-wardrobe-tab-collections').click();
   await fashion.locator('.wardrobe-add-card').waitFor({state:'visible'});
   // The mobile archive intentionally hides the header CTA. The accessible
   // collection tile provides the same creation path at phone widths.
   await fashion.locator('.wardrobe-add-card').click();
   await fashion.locator('#wardrobe-new-name').fill('Test editorial jacket');
   await fashion.locator('.wardrobe-current-file').click();
   await fashion.locator('#wardrobe-new-submit').click();
   await fashion.locator('.wardrobe-detail-intro').waitFor({state:'visible'});
   assert.match(await fashion.locator('.wardrobe-detail-intro h3').textContent(),/Test editorial jacket/);
   assert.equal(uploads,uploadedBeforeSave,'Existing garment asset reused for saved Outfit');
   assert.equal(submits,submitsBeforeSave,'Saving a reference never starts priced generation');
   const saves=calls.filter(x=>x.path==='/api/packs'&&x.method==='POST');
   assert.equal(saves.length,1,'One explicit Outfit save');
   const payload=JSON.parse(saves[0].body);
   assert.equal(payload.name,'PVSCENE1|outfits|Test editorial jacket');
   assert.equal(payload.referenceRoles[0].role,'outfit');
   await fashion.locator('#fashion-wardrobe-close').click();
   // Brand imagery must never be misrepresented as a customer's stored library.
   // Exercise the genuine zero-Outfit response on desktop and mobile.
   const realPacks=mockPacks.splice(0);
   await page.setViewportSize({width:1440,height:900});
   await fashion.locator('#fashion-wardrobe-open').click();
   await fashion.locator('#fashion-wardrobe-tab-collections').click();
   await fashion.locator('.wardrobe-empty-hero').waitFor({state:'visible'});
   assert.equal(await fashion.locator('.wardrobe-item').count(),0,'Zero saved Outfits never becomes fake collections');
   assert.equal(await fashion.locator('.wardrobe-empty-example img').count(),4,'Approved empty composition shows four reference photos');
   await fashion.locator('.wardrobe-empty-examples').scrollIntoViewIfNeeded();
   await page.waitForFunction(()=>{
    const images=[...document.querySelector('#fashion-studio').shadowRoot.querySelectorAll('.wardrobe-empty-example img')];
    return images.length===4&&images.every(img=>img.complete&&img.naturalWidth>0);
   },null,{timeout:10000});
   const emptyDesktop=await fashion.locator('#fashion-wardrobe').evaluate(dialog=>{
     const shadow=dialog.getRootNode();
     const header=shadow.querySelector('.wardrobe-dialog-head');
     const title=shadow.querySelector('#fashion-wardrobe-title');
     const story=shadow.querySelector('.wardrobe-empty-story');
     const images=[...shadow.querySelectorAll('.wardrobe-empty-example img')];
     const disclos=shadow.querySelector('.wardrobe-empty-disclosure');
     return {headerHeight:header.getBoundingClientRect().height,
       titleSize:parseFloat(getComputedStyle(title).fontSize),
       tabsHidden:getComputedStyle(shadow.querySelector('.wardrobe-dialog-tools')).display==='none',
       addHeaderHidden:getComputedStyle(shadow.querySelector('#fashion-wardrobe-new')).display==='none',
       storyWidth:story.getBoundingClientRect().width,
       imagesLoaded:images.every(img=>img.complete&&img.naturalWidth>0),
       clearlyExamples:/PREVIEW ONLY.*NO SAVED OUTFITS/.test(disclos.textContent)};
   });
   assert.ok(emptyDesktop.headerHeight<195,'Wardrobe masthead remains restrained: '+JSON.stringify(emptyDesktop));
   assert.ok(emptyDesktop.titleSize<=59,'No giant duplicate heading');
   assert.ok(!emptyDesktop.tabsHidden&&emptyDesktop.addHeaderHidden,'Empty private archive keeps access to curated collections');
   assert.ok(emptyDesktop.storyWidth>350,'Editorial empty story has room to breathe');
   assert.equal(emptyDesktop.imagesLoaded,true,'Actual PV LAB photographic references load');
   assert.equal(emptyDesktop.clearlyExamples,true,'References are labelled as unsaved examples');
   await page.screenshot({path:'test-results/fashion-reference-wardrobe-approved-empty-desktop.png'});
   await page.setViewportSize({width:390,height:844});
   const emptyMobile=await fashion.locator('#fashion-wardrobe').evaluate(el=>{
     const shadow=el.getRootNode(),cards=shadow.querySelector('.wardrobe-empty-examples');
     return {right:el.getBoundingClientRect().right,viewport:innerWidth,
       cardWidth:cards.getBoundingClientRect().width,
       count:cards.querySelectorAll('img').length,
       overflow:document.documentElement.scrollWidth>innerWidth};
   });
   assert.ok(emptyMobile.right<=emptyMobile.viewport+1&&!emptyMobile.overflow,'Mobile empty archive does not overflow');
   assert.equal(emptyMobile.count,4,'Mobile preserves editorial reference photographs');
   await page.screenshot({path:'test-results/fashion-reference-wardrobe-approved-empty-mobile.png'});
   const beforeEmpty=uploads;
   await fashion.locator('.wardrobe-empty-explore').click();
   assert.equal(uploads,beforeEmpty,'Explore inspiration never uploads or bills');
   await fashion.locator('.wardrobe-empty-action').click();
   assert.equal(await fashion.locator('#wardrobe-create-form').isVisible(),true,'First-piece action opens the actual save form');
   await fashion.locator('#wardrobe-new-cancel').click();
   await fashion.locator('.wardrobe-empty-hero').waitFor({state:'visible'});
   await fashion.locator('#fashion-wardrobe-close').click();
   mockPacks.push(...realPacks);
  }
  // Use a curated garment with the already uploaded person; quote ID only, no duplicate upload.
  await page.setViewportSize({width:1440,height:900});
  const beforeCuratedUploads=uploads,beforeCuratedSubmits=submits;
  const beforePerson=await fashion.locator('#person-file').inputValue();
  const beforeModel=await fashion.locator('#model-select').inputValue();
  const beforePrompt=await fashion.locator('#direction').inputValue();
  const beforeResolution=await fashion.locator('#max-resolution').inputValue();
  const beforeQuality=await fashion.locator('#max-mode').inputValue();
  await fashion.locator('#fashion-wardrobe-open').click();
  await fashion.locator('[data-curated-garment="mercury-skin"]').click();
  const curatedQuote=page.waitForRequest(req=>new URL(req.url()).pathname==='/api/fashion/quote'&&req.postDataJSON()?.curatedGarmentId==='mercury-skin');
  await fashion.locator('#fashion-wardrobe-use').click();
  const curatedSettings=(await curatedQuote).postDataJSON();
  assert.equal(curatedSettings.modelSourceId,sourceIds[0]);
  assert.equal(curatedSettings.garmentSourceId,undefined);
  assert.equal(curatedSettings.model,beforeModel);
  assert.equal(curatedSettings.prompt,beforePrompt);
  assert.equal(curatedSettings.resolution,beforeResolution);
  assert.equal(curatedSettings.generationMode,beforeQuality);
  assert.equal(await fashion.locator('#person-file').inputValue(),beforePerson);
  assert.equal(uploads,beforeCuratedUploads,'Curated selection never duplicates customer uploads');
  assert.equal(submits,beforeCuratedSubmits,'Curated selection never submits a generation');
  await fashion.locator('#quote').waitFor({state:'visible'});
  await page.waitForFunction(()=>!document.querySelector('#fashion-studio').shadowRoot.querySelector('#quote').disabled);
  await fashion.locator('#fashion-wardrobe-open').click();
  await fashion.locator('[data-curated-garment="orbital-gold"]').click();
  const replacementQuote=page.waitForRequest(req=>new URL(req.url()).pathname==='/api/fashion/quote'&&req.postDataJSON()?.curatedGarmentId==='orbital-gold');
  await fashion.locator('#fashion-wardrobe-use').click();
  await replacementQuote;
  assert.match(await fashion.locator('#fashion-wardrobe-selected').textContent(),/Orbital Gold/);
  assert.equal(uploads,beforeCuratedUploads);
  assert.equal(submits,beforeCuratedSubmits);
  await fashion.locator('#fashion-history .history-item').first().click();
  assert.equal(submits,1,'History opens an existing result without generation');
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  await page.screenshot({path:'test-results/fashion-reference-'+role+'-result-mobile.png',fullPage:true});
  await page.setViewportSize({width:1440,height:900});
  await fashion.locator('.fashion-details summary').click();
  assert.equal(await fashion.locator('#check-fashn').isVisible(),true,'API controls retained in disclosure');
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  await page.screenshot({path:'test-results/fashion-reference-'+role+'-result-desktop.png',fullPage:true});
  const headerAfter=await page.locator('#studio-header').evaluate(el=>({html:el.innerHTML,height:el.getBoundingClientRect().height}));
  assert.deepEqual(headerAfter,headerBefore,'Shared header remains unchanged during Fashion operations');
  await fashion.locator('.result-actions a[href*="studio.html?tool=image"]').click();
  await page.waitForURL('**tool=image');
  await page.locator('#image-composer').waitFor({state:'visible'});
  assert.equal(submits,1,'Returning from an archived result cannot submit another generation');
  assert.deepEqual(errors,[]);
  await context.close();
  console.log('PASS '+role+': layout, uploads/drop, models, quote, bound confirmation, result and History');
 }
 console.log('PASS Fashion reference layout: desktop/mobile/guest; no live generation or production changes.');
}finally{await browser.close();await new Promise(done=>server.close(done));}

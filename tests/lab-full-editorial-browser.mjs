import assert from 'node:assert/strict';
import http from 'node:http';
import {readFileSync,existsSync,mkdirSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {pathToFileURL} from 'node:url';
import {verifyPlatformCampaign} from './lab-full-editorial-platform-check.mjs';
import {wardrobeLooks} from '../lab/editorial-wardrobe-catalog.js';
import {verifyWardrobeAssignments} from './lab-full-editorial-wardrobe-check.mjs';
const {chromium}=await import(pathToFileURL(process.env.PV_PLAYWRIGHT_MODULE).href);
const root=resolve('.');
let uploadCount=0,jobCount=0,quoteCount=0,quoteDelay=0,quoteTTL=300000,failSubmission=false;
let delayedQuotesInFlight=0,peakDelayedQuotes=0;
const quoted=new Map(),submitted=new Set(),quotedPrompts=[];
const platformUploads=new Map();
const mockAuth="export async function loadLabAccount(){return {isSignedIn:true,session:{id:'sess-editorial-mock',getToken:async()=> 'token'},user:{id:'user-editorial-mock'},addListener(){},openSignIn(){throw Error('Sign in should not be opened in mock');}}}";
const mockSession="export function createSessionRequest(){return async (path,init)=>fetch('http://127.0.0.1:4179'+path,init)}";
const image=readFileSync('lab/visuals/hero/pvlab-industrial-fashion-20261027.jpg');
const server=http.createServer(async(req,res)=>{
 const u=new URL(req.url,'http://127.0.0.1:4179');
 if(u.pathname==='/lab/native-account.js'){res.setHeader('Content-Type','text/javascript');res.end(mockAuth);return}
 if(u.pathname==='/lab/session-request.js'){res.setHeader('Content-Type','text/javascript');res.end(mockSession);return}
 const json=obj=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(obj));};
 if(u.pathname==='/api/session'){json({config:{enabled:true},credits:{balance:5000}});return}
 if(u.pathname==='/api/packs'){json({packs:[{name:'PVSCENE1|characters|Test Actor',refs:[{id:'saved-actor-1',name:'Saved actor front'}]}]});return}
 if(u.pathname==='/api/assets/saved-actor-1/thumbnail'){res.setHeader('Content-Type','image/jpeg');res.end(image);return}
 if(u.pathname==='/api/uploads'){
  const id='upload-'+(++uploadCount),name=req.headers['x-filename']||'';
  const garment=wardrobeLooks.find(look=>look.id+'.jpg'===name);
  const chunks=[];for await(const chunk of req){if(garment||name.startsWith('platform-'))chunks.push(chunk)}
  if(name.startsWith('platform-'))platformUploads.set(id,Buffer.concat(chunks));
  if(garment)assert.ok(Buffer.concat(chunks).equals(readFileSync('lab/'+garment.image.slice(2))),
   'The mock receives the full approved garment photograph, including after a detail preview');
  json({id});return;
 }
 if(u.pathname==='/api/quotes'){
  const chunks=[];for await(const chunk of req)chunks.push(chunk);
  const input=JSON.parse(Buffer.concat(chunks).toString());quoteCount++;
  assert.equal(input.count,1);assert.equal(input.referenceSourceIds.length,input.settings.referenceRoles.length);
  assert.ok(input.referenceSourceIds.length>=1&&input.referenceSourceIds.length<=10,'Each mock quote must use a bounded set of real references');
  assert.equal(new Set(input.referenceSourceIds).size,input.referenceSourceIds.length,'A shared garment appears once per shot');
  if(!input.settings.referenceRoles.some(ref=>ref.name==='campaign-location.jpg')){
   assert.ok([2,3].includes(input.referenceSourceIds.length),'Existing single-model and curated-world fixtures retain their two or three references');
  }
  quotedPrompts.push(input.settings.prompt);
  const list=Array.from({length:input.count},(_,i)=>({id:'quote-'+quoteCount+'-'+i,settings:input.settings,expiresAt:Date.now()+quoteTTL,creditCost:input.settings.resolution==='2k'?70:35}));
  for(const q of list)quoted.set(q.id,q);
  if(quoteDelay){
   delayedQuotesInFlight++;peakDelayedQuotes=Math.max(peakDelayedQuotes,delayedQuotesInFlight);
   await new Promise(ok=>setTimeout(ok,quoteDelay));delayedQuotesInFlight--;
  }
  json({quotes:list});return;
 }
 if(u.pathname==='/api/jobs'&&req.method==='POST'){
  const chunks=[];for await(const chunk of req)chunks.push(chunk);
  const input=JSON.parse(Buffer.concat(chunks).toString());
  assert.equal(input.confirm,true);assert.ok(quoted.has(input.quoteId));
  assert.equal(submitted.has(input.quoteId),false,'A paid quote is submitted only once');
  submitted.add(input.quoteId);jobCount++;
  if(failSubmission){res.statusCode=503;json({error:'Mock interrupted submission'});return}
  json({job:{id:'job-'+jobCount,status:'completed',outputId:'test-output-'+jobCount}});return;
 }
 if(/^\/api\/assets\/test-output-/.test(u.pathname)){res.setHeader('Content-Type','image/jpeg');res.end(image);return}
 if(/^\/api\/jobs\/job-/.test(u.pathname)){await new Promise(ok=>setTimeout(ok,400));const id=u.pathname.split('/').pop();json({job:{id,status:'completed',outputId:'test-output-'+id.slice(4)}});return}
 const path=resolve(root,'.'+u.pathname+(u.pathname.endsWith('/')?'index.html':''));
 if(!path.startsWith(root+'/')||!existsSync(path)){res.statusCode=404;res.end();return}
 res.setHeader('Content-Type',({'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2'})[extname(path)]||'application/octet-stream');
 res.end(readFileSync(path));
});
await new Promise(ok=>server.listen(4179,'127.0.0.1',ok));
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
mkdirSync('test-results/editorial',{recursive:true});

async function assertStylingFooterClearsCards(page){
 const clearance=await page.locator('#editorial-outfit-rail').evaluate(rail=>{
  const cards=rail.querySelectorAll('.editorial-outfit-pinned, .atelier-look');
  const bottom=Math.max(...Array.from(cards,card=>card.getBoundingClientRect().bottom));
  return document.getElementById('step-footer').getBoundingClientRect().top-bottom;
 });
 assert.ok(clearance>=0,`Styling footer covers ${-clearance}px of the garment row`);
}

try{
 await verifyWardrobeAssignments(browser);
 await verifyPlatformCampaign(browser,platformUploads);
 // Focused Location deck smoke runs first so an unrelated legacy casting
 // assertion cannot prevent the owner-requested visual evidence.
 for(const [width,height] of [[1919,910],[1440,900],[1366,720],[768,900],[390,844],[320,640]]){
  const page=await browser.newPage({viewport:{width,height}});
  try{
   await page.goto('http://127.0.0.1:4179/lab/full-editorial.html?start=1',{waitUntil:'domcontentloaded'});
   await page.locator('#panel-model').waitFor({state:'visible'});
   const identity=await page.locator('#editorial-cast-track .atelier-reference').first().boundingBox();
   if(width<=600){
    const hint=await page.locator('#editorial-cast-empty').boundingBox();
    assert.ok(hint.width>=120,'The empty casting message has room for a line of text on phones');
   }
   await page.locator('#editorial-cast-track .atelier-reference').first().click();
   await page.waitForFunction(()=>!document.getElementById('step-next').disabled);
   await page.locator('#step-next').click();
   await page.locator('#panel-style').waitFor({state:'visible'});
   await assertStylingFooterClearsCards(page);
   await page.locator('#outfit-gallery .atelier-look').first().click();
   await page.waitForFunction(()=>document.querySelector('#outfit-gallery .atelier-look').getAttribute('aria-pressed')==='true');
   await assertStylingFooterClearsCards(page);
   if(width<=600){
    // Describe must open the native keyboard without triggering WebKit focus zoom.
    // Chromium checks the 16px threshold, active focus and horizontal layout.
    // Physical iOS keyboard behavior still requires device verification.
    await page.locator('[data-style-view="describe"]').click();
    const focused=await page.locator('#styling-direction').evaluate(field=>({
      focused:document.activeElement===field,
      fontSize:parseFloat(getComputedStyle(field).fontSize),
      clientWidth:document.documentElement.clientWidth,
      scrollWidth:document.documentElement.scrollWidth
    }));
    assert.equal(focused.focused,true,'Describe focuses the existing Styling textarea');
    assert.ok(focused.fontSize>=16,'Styling textarea avoids automatic iPhone focus zoom: '+JSON.stringify(focused));
    assert.ok(focused.scrollWidth<=focused.clientWidth+1,'Describe focus does not widen the phone layout');
    await page.locator('[data-style-view="reference"]').click();
    assert.equal(await page.locator('#panel-style').getAttribute('data-style-mode'),'reference');
   }
   if(width<=600){
    const cta=await page.locator('#step-next').evaluate(button=>{
     const label=button.querySelector('.editorial-next-label'),style=getComputedStyle(label),r=label.getBoundingClientRect(),b=button.getBoundingClientRect();
     return {text:label.textContent,display:style.display,visibility:style.visibility,clip:style.clipPath,opacity:style.opacity,width:r.width,height:r.height,inside:r.left>=b.left-1&&r.right<=b.right+1&&r.top>=b.top-1&&r.bottom<=b.bottom+1};
    });
    assert.equal(cta.text,'Continue to location');
    assert.equal(cta.clip,'none','Phone Styling CTA is not clipped by the casting selector');
    assert.ok(cta.display!=='none'&&cta.visibility==='visible'&&Number(cta.opacity)>0&&cta.width>40&&cta.height>10&&cta.inside,'Phone Styling CTA visibly fits its button: '+JSON.stringify(cta));
    const ghost=await page.locator('#styling-selection-home').evaluate(panel=>{
     const row=panel.querySelector('#outfit-thumbs');return {empty:row.childElementCount===0,display:getComputedStyle(panel).display};
    });
    if(ghost.empty)assert.equal(ghost.display,'none','Phone Styling does not reserve an empty secondary thumbnail strip');
   }
   const styling=await page.locator('#panel-style').evaluate(panel=>({
    hero:panel.querySelector('.stage-visual').getBoundingClientRect().height,
    width:panel.querySelector('.atelier-look').getBoundingClientRect().width,
    card:panel.querySelector('.atelier-look').getBoundingClientRect().height
   }));
   if(width<=600){
    const tabs=await page.locator('#panel-style .atelier-source-tabs').evaluate(el=>({
     fits:el.scrollWidth<=el.clientWidth+1,
     targets:[...el.querySelectorAll('button')].map(tab=>tab.getBoundingClientRect().height)
    }));
    assert.ok(tabs.fits&&tabs.targets.every(h=>h>=44),'Phone Styling tabs show their full text and accept a finger tap');
   }
   await page.locator('#step-next').click();
   await page.locator('#panel-mood').waitFor({state:'visible'});
   await page.evaluate(()=>document.fonts.ready);
   await page.locator('.stage-visual--world img').evaluate(img=>img.decode().catch(()=>{}));
   const world=await page.locator('#panel-mood').evaluate(panel=>{
    const rect=el=>el.getBoundingClientRect();
    const hero=rect(panel.querySelector('.stage-visual')),rail=rect(panel.querySelector('#direction-cards'));
    const copy=rect(panel.querySelector('.stage-copy'));
    const card=rect(panel.querySelector('.direction-card')),footer=rect(document.getElementById('step-footer'));
    return {hero:hero.height,copyInset:copy.left-hero.left,railTop:rail.top,railBottom:rail.bottom,width:card.width,card:card.height,rail:rail.height,
     footerTop:footer.top,footerBottom:footer.bottom,viewport:innerHeight,
     overflow:document.documentElement.scrollWidth>innerWidth};
   });
   await page.screenshot({path:'test-results/editorial/'+width+'-location-focused.png',fullPage:false});
   console.log('Location deck geometry '+width+': '+JSON.stringify({styling,world}));
   assert.ok(world.hero<=250&&world.railTop<world.viewport,'Location cards immediately accessible');
   assert.ok(Math.abs(world.copyInset-(width>800?38:14))<=1,'Location heading inset fits its viewport');
   assert.ok(Math.abs(world.card-world.rail)<3,'Location cards fill one portrait rail');
   assert.equal(world.overflow,false,'Location does not overflow the page horizontally');
   for(const stage of [styling,world]){
    assert.ok(Math.abs(stage.width-identity.width)<1&&Math.abs(stage.card-identity.height)<1,
     'All three decks have the same photo dimensions at '+width+'px');
   }
   const cell=await page.locator('.direction-card-atlas').first().evaluate(card=>{
    const [imageWidth,imageHeight]=getComputedStyle(card).backgroundSize.split(' ').map(parseFloat);
    return {width:imageWidth/4,height:imageHeight/2};
   });
   assert.ok(Math.abs(cell.width-cell.height)<1&&cell.width>=Math.max(world.width,world.card)-1,
    'Each location card is filled by one undistorted frame from the four-by-two photo sheet');
   if(width<=600)assert.ok(Math.abs(styling.hero-world.hero)<1,'Phone Styling and Location keep their compact banners');
   if(width>800){
    assert.ok(world.railBottom<=world.viewport&&world.footerBottom<=world.viewport,'Deck and Continue fit the first viewport');
    assert.ok(world.footerTop>=world.railBottom-1,'Continue follows the cards');
   }
   if(width<=600){
    const label=page.locator('#step-next .editorial-next-mobile');
    assert.equal(await label.innerText(),'Continue');
    assert.ok((await label.boundingBox())?.width>20,'Phone Continue label is visible');
   }
   const track=page.locator('#direction-cards');
   if(width>800)await page.locator('#editorial-world-next').click();
   else{await track.hover();await page.mouse.wheel(250,0);}
   await page.waitForFunction(()=>document.getElementById('direction-cards').scrollLeft>12);
   await page.locator('#direction-cards .direction-card').first().click();
   await page.locator('[data-direction-tab="moods"]').click();
   await page.locator('#direction-cards .direction-card').first().click();
   await page.locator('[data-direction-tab="location"]').click();
   assert.equal(await page.locator('#direction-cards .direction-card').first().getAttribute('aria-pressed'),'true');
   assert.match(await page.locator('#direction-summary').textContent(),/Studio/);
   await page.locator('[data-direction-tab="material"]').click();
   await page.locator('#direction-cards .direction-card').first().click();
   const chooser=page.waitForEvent('filechooser');
   await page.locator('#add-location').click();
   await (await chooser).setFiles({name:'environment.jpg',mimeType:'image/jpeg',buffer:image});
   await page.locator('#location-thumbs img').first().waitFor();
   await page.locator('#step-next').click();
   await page.locator('#panel-generate').waitFor({state:'visible'});
   console.log('Location focused smoke passed '+width);
  }finally{await page.close();}
 }
 for(const width of [1440,390]){
  const page=await browser.newPage({viewport:{width,height:900},acceptDownloads:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:4179/lab/full-editorial.html',{waitUntil:'domcontentloaded'});
  await page.locator('.editorial-hero-art img').evaluate(img=>img.decode().catch(()=>{}));
  await page.evaluate(()=>document.fonts.ready);
  const arrival=await page.evaluate(()=>({
   scrollY:window.scrollY,
   heroTop:document.getElementById('editorial-hero').getBoundingClientRect().top,
   headerBottom:document.querySelector('.editorial-header').getBoundingClientRect().bottom
  }));
  assert.ok(Math.abs(arrival.scrollY)<2,'Hero arrival never moves page during initialization: '+JSON.stringify(arrival));
  assert.ok(Math.abs(arrival.heroTop-arrival.headerBottom)<3,'Hero stays directly below navigation: '+JSON.stringify(arrival));
  await page.screenshot({path:'test-results/editorial/'+width+'-hero.png',fullPage:width===390});
  await page.locator('#editorial-start').click();
  // A condensed display face is already heavy; do not artificially bold it
  // while applying negative letter spacing that causes overlapping glyphs.
  if(width>800){
   const typography=await page.evaluate(()=>{
    const info=selector=>{
     const el=document.querySelector(selector),s=getComputedStyle(el);
     const range=document.createRange();range.selectNodeContents(el);
     return {weight:s.fontWeight,family:s.fontFamily,spacing:parseFloat(s.letterSpacing),
      transform:s.transform,textWidth:range.getBoundingClientRect().width,
      available:el.parentElement.getBoundingClientRect().width};
    };
    return {hero:info('#panel-model .stage-copy h2'),
      composition:info('#editorial-composition-title')};
   });
   for(const [name,heading] of Object.entries(typography)){
    assert.equal(heading.weight,'700',name+' uses bundled bold fallback without synthesized Impact');
    assert.ok(heading.family.includes('DM'),name+' has reliable bundled font fallback');
    assert.ok(heading.spacing>0,name+' keeps letters separated: '+JSON.stringify(heading));
    assert.ok(heading.textWidth<=heading.available+2,name+' stays within its heading area: '+JSON.stringify(heading));
   }
   assert.match(typography.hero.transform,/matrix\(0\.9[, ]/,'Identity is not crushed to 84% width');
  }
  assert.equal(await page.locator('#model-thumbs .editorial-model-card').count(),0,'Fresh casting opens without a selected model');
  assert.equal(await page.locator('#editorial-casting-controls').isVisible(),true,'Composition is visible before picking a model');
  assert.equal(await page.locator('#editorial-casting-controls').getAttribute('data-cast-state'),'empty');
  assert.equal(await page.locator('[data-cast-composition="alternating"]').getAttribute('aria-pressed'),'false');
  assert.equal(await page.locator('[data-cast-composition="alternating"]').isDisabled(),true);
  assert.equal(await page.evaluate(()=>document.getElementById('step-footer').nextElementSibling?.id),'editorial-casting-controls');
   assert.equal(await page.locator('#editorial-cast-selection').isVisible(),true,'The one selected-cast dock is available at every width');
   assert.equal(await page.locator('#editorial-cast-empty').isVisible(),true,'The footer explains empty selection once');
   assert.equal(await page.locator('[data-cast-composition="mixed"]').isDisabled(),true);
   assert.equal(await page.locator('[data-cast-composition="together"]').isDisabled(),true);
   assert.equal(await page.locator('#step-next').isDisabled(),true);
   if(width>800){
    const fold=await page.locator('#editorial-composition-choices').evaluate(el=>({bottom:el.getBoundingClientRect().bottom,viewport:innerHeight}));
    assert.ok(fold.bottom<=fold.viewport-8,'Composition fully visible on initial 1440×900 viewport: '+JSON.stringify(fold));
   }
  for(const label of ['Bronze portrait','Copper portrait'])assert.equal(await page.locator('[data-sample-label="'+label+'"]').getAttribute('aria-pressed'),'false');
  const castTrack=page.locator('#editorial-cast-track');
  assert.equal(await page.locator('#panel-model .editorial-cast-pinned').count(),1,'One pinned Create Character and upload card');
  assert.match(await page.locator('#panel-model .editorial-create-character').getAttribute('href'),/character-studio\.html\?view=create(?:&amp;|&)from=identity/);
  const carouselState=await castTrack.evaluate(el=>({width:el.clientWidth,full:el.scrollWidth,count:el.querySelectorAll('.atelier-reference').length}));
  assert.equal(carouselState.count,10,'All ten casting references remain available');
  if(width<=800){
   const rails=await page.evaluate(()=>['#editorial-cast-track','#editorial-composition-choices','#saved-character-gallery'].map(selector=>{
    const computed=getComputedStyle(document.querySelector(selector));
    return {selector,snap:computed.scrollSnapType,behavior:computed.scrollBehavior};
   }));
   for(const rail of rails){
    assert.equal(rail.snap,'none','Phone rail must not snap: '+rail.selector);
    assert.equal(rail.behavior,'auto','Phone rail uses native touch momentum: '+rail.selector);
   }
  }
  assert.deepEqual(await castTrack.locator('.atelier-reference').evaluateAll(cards=>cards.map(card=>card.querySelector('span')?.textContent.trim())),
   ['06 / SLATE','07 / COBALT','08 / PEARL','09 / ACID','10 / BLOSSOM','01 / SILVER','02 / BRONZE','03 / COPPER','04 / IVORY','05 / NIGHT'],
   'Five featured portraits appear first, with all original numbers and remaining models retained');
  assert.ok(carouselState.full>carouselState.width+30,'The casting gallery scrolls horizontally');
  assert.equal(await page.locator('#editorial-cast-prev').isDisabled(),true);
  await page.locator('#editorial-cast-next').click();
  await page.waitForFunction(()=>document.getElementById('editorial-cast-track').scrollLeft>12);
  assert.equal(await page.locator('#casting-reference-gallery .atelier-reference[aria-pressed="true"]').count(),0,'Arrow navigation does not select a model');
  await castTrack.focus();
  await page.keyboard.press('ArrowLeft');
  await page.waitForFunction(()=>document.getElementById('editorial-cast-track').scrollLeft<9);
  assert.equal(await page.locator('#casting-reference-gallery .atelier-reference[aria-pressed="true"]').count(),0,'Keyboard browsing does not change selection');


  if(width>800){
   const before=await page.evaluate(()=>({
    left:document.getElementById('editorial-cast-track').scrollLeft,
    pinned:document.querySelector('.editorial-cast-pinned').getBoundingClientRect().toJSON(),
    pageY:scrollY
   }));
   await castTrack.locator('.atelier-reference').first().hover();
   await page.mouse.wheel(0,100);
   await page.waitForFunction(()=>document.getElementById('editorial-cast-track').scrollLeft>=80);
   const firstWheel=await castTrack.evaluate(el=>el.scrollLeft);
   assert.ok(firstWheel>=80&&firstWheel<=150,'A normal 100px wheel moves the portraits without snapping back: '+firstWheel);
   await page.mouse.wheel(0,35);
   await page.waitForFunction(left=>document.getElementById('editorial-cast-track').scrollLeft>left+18,firstWheel);
   await page.mouse.wheel(0,305);
   await page.waitForFunction(()=>document.getElementById('editorial-cast-track').scrollLeft>350);
   const after=await page.evaluate(()=>({
    left:document.getElementById('editorial-cast-track').scrollLeft,
    pinned:document.querySelector('.editorial-cast-pinned').getBoundingClientRect().toJSON(),
    pageY:scrollY
   }));
   assert.ok(after.left>before.left,'Wheel over gallery moves portraits horizontally');
   assert.ok(Math.abs(after.pinned.x-before.pinned.x)<1&&Math.abs(after.pinned.y-before.pinned.y)<1,'Create Character stays fixed');
   assert.ok(Math.abs(after.pageY-before.pageY)<1,'Scroll belongs to the gallery');
   assert.equal(await page.locator('#casting-reference-gallery .atelier-reference[aria-pressed="true"]').count(),0,'Wheel never selects a model');
   await page.mouse.wheel(0,-440);
   await page.waitForFunction(()=>document.getElementById('editorial-cast-track').scrollLeft<30);
   await page.locator('#panel-model .editorial-cast-pinned').hover();
   const pinnedBefore=await page.locator('#panel-model .editorial-cast-pinned').boundingBox();
   await page.mouse.wheel(0,100);
   const afterInput=await (await page.waitForFunction(()=>{
    const offset=document.getElementById('editorial-cast-track').scrollLeft;
    return offset>=80?offset:false;
   })).jsonValue();
   const pinnedAfter=await page.locator('#panel-model .editorial-cast-pinned').boundingBox();
   assert.ok(Math.abs(pinnedAfter.x-pinnedBefore.x)<1&&Math.abs(pinnedAfter.y-pinnedBefore.y)<1,'The Create Character tile remains fixed when wheel is over it');
   assert.equal(await page.locator('#casting-reference-gallery .atelier-reference[aria-pressed="true"]').count(),0,'Wheel does not select any model');
   await page.waitForTimeout(150);
   const duringCoast=await castTrack.evaluate(el=>el.scrollLeft);
   assert.ok(duringCoast>afterInput+8,'Wheel continues easing after the last input: '+JSON.stringify({afterInput,duringCoast}));
   await page.waitForTimeout(700);
   const beforeRest=await castTrack.evaluate(el=>el.scrollLeft);
   await page.waitForTimeout(130);
   const afterRest=await castTrack.evaluate(el=>el.scrollLeft);
   assert.ok(Math.abs(afterRest-beforeRest)<2,'Wheel fades naturally to a stop: '+JSON.stringify({beforeRest,afterRest}));
   await page.mouse.wheel(0,100000);
   await page.waitForFunction(()=>{const el=document.getElementById('editorial-cast-track');return el.scrollWidth-el.clientWidth-el.scrollLeft<2});
   const noPageScroll=await page.evaluate(()=>scrollY);
   await page.mouse.wheel(0,240);
   await page.waitForTimeout(100);
   assert.ok(Math.abs(await page.evaluate(()=>scrollY)-noPageScroll)<1,'Wheel at right edge does not scroll the page');
   await castTrack.evaluate(el=>el.scrollTo({left:0,behavior:'instant'}));
   await page.waitForFunction(()=>document.getElementById('editorial-cast-track').scrollLeft<3);
  }
  for(const id of ['slate','cobalt','pearl','acid','blossom']){
   const card=page.locator('#editorial-cast-track [data-sample-label="'+id[0].toUpperCase()+id.slice(1)+' portrait"]');
   assert.equal(await card.count(),1,'New casting card exists: '+id);
   assert.ok((await card.getAttribute('data-sample-src')).endsWith(id+'-cast-20261111.jpg'));
  }
  const slate=page.locator('#editorial-cast-track [data-sample-label="Slate portrait"]');
  await slate.click();
  await page.waitForFunction(()=>document.querySelectorAll('#model-thumbs .editorial-model-card').length===1);
  assert.equal(await slate.getAttribute('aria-pressed'),'true','New model selection sets identity');
  await slate.click();
  await page.waitForFunction(()=>document.querySelectorAll('#model-thumbs .editorial-model-card').length===0);
  assert.equal(await slate.getAttribute('aria-pressed'),'false','New model can be deselected');
  await castTrack.evaluate(track=>{track.style.scrollBehavior='auto';track.scrollLeft=0;track.style.scrollBehavior='';});
  await page.waitForFunction(()=>document.getElementById('editorial-cast-track').scrollLeft<3);

  let baselineCastSizes=null;
  if(width>800){
   baselineCastSizes=await page.evaluate(()=>{
    const r=selector=>document.querySelector(selector).getBoundingClientRect();
    return {hero:r('#panel-model .stage-visual').height,
     galleryCard:r('#casting-reference-gallery .atelier-reference').height};
   });
   const layout=await page.evaluate(()=>{
    const rect=selector=>document.querySelector(selector).getBoundingClientRect();
    const hero=rect('#panel-model .stage-visual'),header=rect('.editorial-header'),rail=rect('.editorial-flow-rail'),back=rect('.progress-top'),cards=rect('#casting-reference-gallery');
    return {heroBelowHeader:hero.top>=header.bottom,topGap:hero.top-header.bottom,heroHeight:hero.height,compositionHeight:rect('.editorial-composition-option').height,railHidden:getComputedStyle(document.querySelector('.editorial-flow-rail')).display==='none',backInside:back.top>=hero.top&&back.bottom<=hero.bottom,cardsVisible:cards.bottom<=innerHeight-12};
   });
   assert.equal(layout.heroBelowHeader,true,'Sticky header does not cover hero controls');
   assert.ok(layout.topGap<=13,'Hero begins immediately below the header');
   assert.ok(layout.heroHeight>=216&&layout.heroHeight<=234,'Approved Identity hero makes room for taller portraits: '+JSON.stringify(layout));
   assert.ok(Math.abs(layout.compositionHeight-144)<1,'Composition cards gain 12px at 1440px without changing card widths: '+JSON.stringify(layout));
   for(const key of ['railHidden','backInside','cardsVisible'])assert.equal(layout[key],true,key);
   const emptyBounds=await page.evaluate(()=>{
    const r=selector=>document.querySelector(selector).getBoundingClientRect();
    return {footerBottom:r('#step-footer').bottom,viewportHeight:innerHeight,
     cardHeight:r('#casting-reference-gallery .atelier-reference').height,
     buttonBackground:getComputedStyle(document.getElementById('step-next')).backgroundColor};
   });
   assert.ok(emptyBounds.footerBottom<=emptyBounds.viewportHeight-8,'Empty Identity action and cast all fit on the initial desktop screen: '+JSON.stringify(emptyBounds));
   assert.ok(emptyBounds.cardHeight>=298&&emptyBounds.cardHeight<=325,'Approved casting portraits are taller');
   const textClearance=await page.evaluate(()=>{
    const box=selector=>document.querySelector(selector).getBoundingClientRect();
    const button=document.getElementById('step-next');
    return {backBottom:box('#editorial-top-back').bottom,backLeft:box('#editorial-top-back').left,
     kickerTop:box('#panel-model .stage-index').top,heroTop:box('#panel-model .stage-visual').top,
     copyLeft:box('#panel-model .stage-copy').left,copyRight:box('#panel-model .stage-copy').right,
     subtitleBottom:box('#panel-model .stage-copy p').bottom,heroBottom:box('#panel-model .stage-visual').bottom,
     buttonRadius:getComputedStyle(button).borderRadius,
     disabledBackground:getComputedStyle(button).backgroundColor};
   });
   assert.ok(textClearance.kickerTop>=textClearance.backBottom+4||
    textClearance.copyRight<textClearance.backLeft-16,
    'Stage text must not collide with Back: '+JSON.stringify(textClearance));
   assert.ok(textClearance.kickerTop>=textClearance.heroTop-2,'Stage kicker remains inside photographic hero');
   assert.ok(textClearance.subtitleBottom<=textClearance.heroBottom-15,'Subtitle clears the hero edge: '+JSON.stringify(textClearance));
   assert.equal(textClearance.buttonRadius,'0px','Continue has square corners');
   await page.waitForFunction(()=>{
    const next=document.getElementById('step-next');
    return next.disabled&&getComputedStyle(next).backgroundColor!=='rgb(244, 241, 234)';
   },null,{timeout:5000});
   assert.notEqual(await page.locator('#step-next').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(244, 241, 234)','Disabled Continue is dark');
   assert.match(emptyBounds.buttonBackground,/rgba?\(\s*(?:0|1\d|2\d|3\d)/,'Disabled Continue uses dark editorial styling');
   await page.locator('#editorial-top-back').click();
   assert.equal(await page.locator('#editorial-hero').isVisible(),true,'Top Back returns to hero');
   await page.locator('#editorial-start').click();
  }else{
   assert.equal(await page.locator('#editorial-top-back').isVisible(),true,'Phone has one discreet Back above the compact progress');
   assert.equal(await page.locator('#step-back').isVisible(),false,'Phone Identity footer contains only selection and Continue');
   assert.equal(await page.locator('.editorial-flow-rail').isVisible(),true,'Compact phone progress remains visible');
   assert.equal(await page.locator('#panel-model .stage-copy').isVisible(),false,'No duplicate portrait hero on phone');
   assert.equal(await page.locator('#model-drop').isVisible(),true,'Pinned first card includes the photo uploader');
   for(const phoneWidth of [320,390,600]){
    await page.setViewportSize({width:phoneWidth,height:844});
    const geometry=await page.evaluate(()=>{
     const r=s=>document.querySelector(s).getBoundingClientRect();
     const cards=[...document.querySelectorAll('#casting-reference-gallery .atelier-reference')].map(e=>e.getBoundingClientRect());
     return {columns:getComputedStyle(document.querySelector('#casting-reference-gallery')).gridTemplateColumns.split(' ').length,
      headerHeight:r('.editorial-header').height,captionLeft:r('#casting-reference-gallery .atelier-reference>span').left-cards[0].left,captionRight:cards[0].right-r('#casting-reference-gallery .atelier-reference>span').right,imageBorder:getComputedStyle(document.querySelector('#casting-reference-gallery .atelier-reference img')).borderTopWidth,
      top:cards[0].top,firstLeft:cards[0].left,secondLeft:cards[1].left,thirdTop:cards[2].top,firstBottom:cards[0].bottom,
      footerBottom:r('#step-footer').bottom,footerTop:r('#step-footer').top,continue:r('#step-next').height,
      arrow:getComputedStyle(document.querySelector('#step-next'),'::after').content,overflow:document.documentElement.scrollWidth>innerWidth};
    });
    await page.screenshot({path:'test-results/editorial/'+phoneWidth+'-casting-layout.png'});
    console.log('PHONE_CASTING',phoneWidth,JSON.stringify(geometry));
    assert.ok(geometry.headerHeight<=61,'Phone header is compact');
    assert.ok(Math.abs(geometry.captionLeft)<=2&&Math.abs(geometry.captionRight)<=2,'Caption shading reaches both card edges without an inset rectangle');
    assert.equal(geometry.imageBorder,'0px','No second border inside the portrait');
    assert.equal(geometry.columns,2,'Pinned tile and gallery make two tracks');assert.ok(geometry.secondLeft>geometry.firstLeft);
    assert.ok(Math.abs(geometry.thirdTop-geometry.top)<=3.5,'Casting portraits remain in one horizontal row, including the 3px hover lift');
    assert.ok(geometry.top<320,'Real casting appears near the top: '+JSON.stringify(geometry));
    assert.ok(Math.abs(geometry.footerBottom-844)<2,'Continue stays at viewport bottom');
    assert.ok(geometry.continue>=44);assert.equal(geometry.arrow,'none');assert.equal(geometry.overflow,false);
   }
   await page.setViewportSize({width:390,height:900});
   assert.equal(await page.locator('.editorial-account .credits-link').isVisible(),false);
   assert.equal(await page.locator('.editorial-account .editorial-avatar').isVisible(),false);
   await page.locator('#editorial-mobile-menu').click();
   assert.equal(await page.locator('#editorial-menu-credits').isVisible(),true);
   assert.equal(await page.locator('#editorial-menu-account').isVisible(),true);
   assert.match(await page.locator('#editorial-menu-credits').getAttribute('href'),/account\.html#balance$/);
   await page.locator('#editorial-mobile-menu').click();
   assert.equal(await page.locator('#editorial-mobile-search').isVisible(),false,'Casting has no redundant search field');
   await page.locator('#saved-character').click();
   assert.equal(await page.locator('#casting-reference-gallery').isVisible(),true,'Phone My Characters keeps the existing casting gallery');
   assert.equal(await page.locator('#panel-model .editorial-cast-pinned').isVisible(),true,'Phone My Characters retains its pinned Create Character');
   assert.equal(await page.locator('#editorial-cast-track').isVisible(),false,'Phone public portraits are replaced by saved characters');
   await page.locator('#editorial-mobile-search').click();
   await page.locator('#editorial-cast-search').fill('Test Actor');
   await page.locator('#saved-character-gallery .editorial-saved-cast').first().waitFor();
  assert.equal(await page.locator('#editorial-saved-rail').isVisible(),true);
  assert.equal(await page.locator('#editorial-saved-prev').isDisabled(),true);
  assert.equal(await page.locator('#editorial-saved-next').isDisabled(),true);

   assert.equal(await page.locator('#saved-character-gallery .editorial-saved-cast:visible').count(),1,'Private saved characters still support search');
   await page.locator('#editorial-mobile-search').click();
   await page.locator('[data-source-view="casting"]').click();
   assert.equal(await page.locator('#casting-reference-gallery .atelier-reference:visible').count(),10);
   const uploadsBeforePicker=uploadCount;const picker=page.waitForEvent('filechooser');await page.locator('#model-drop').click();await picker;
   assert.equal(uploadCount,uploadsBeforePicker,'Opening the file chooser sends no upload or paid request');
   await page.screenshot({path:'test-results/editorial/390-mobile-casting.png'});
  }
  await page.locator('#editorial-top-back').click();
  assert.equal(await page.locator('#editorial-hero').isVisible(),true,'Back returns from Identity to hero');
  assert.equal(await page.locator('#editorial-flow').isVisible(),false);
  await page.locator('#editorial-start').click();
  // Composition and the selected cast dock must remain immobile on first selection.
  const beforeCastChoice=width>800?await page.evaluate(()=>{
   const r=selector=>document.querySelector(selector).getBoundingClientRect();
   return {compositionTop:r('#editorial-casting-controls').top,footerHeight:r('#step-footer').height,
    pinnedHeight:r('.editorial-cast-pinned').height,photoHeight:r('#editorial-cast-track .atelier-reference').height};
  }):null;
  await page.locator('#casting-reference-gallery .atelier-reference').first().click();
  await page.locator('#model-thumbs .thumb').waitFor({state:'visible'});
  if(width>800){
   const removeChip=await page.evaluate(()=>{
    const track=document.querySelector('#model-thumbs');
    const chip=track.querySelector('.editorial-model-remove');
    const trackRect=track.getBoundingClientRect(),chipRect=chip.getBoundingClientRect();
    return {overflowY:getComputedStyle(track).overflowY,
      chipAbovePhoto:chipRect.top<track.querySelector('.editorial-model-cover').getBoundingClientRect().top,
      withinFooter:chipRect.top>=document.getElementById('step-footer').getBoundingClientRect().top-12};
   });
   assert.equal(removeChip.overflowY,'visible','Identity selected model X is not clipped by the thumbnail scroller');
   assert.equal(removeChip.chipAbovePhoto,true,'Remove chip keeps its original over-photo placement');
   assert.equal(removeChip.withinFooter,true,'X remains close to the approved dock position');
  }
  if(width>800){
   const afterCastChoice=await page.evaluate(()=>{
    const r=selector=>document.querySelector(selector).getBoundingClientRect();
    const img=document.querySelector('#model-thumbs .editorial-model-cover img');
    return {compositionTop:r('#editorial-casting-controls').top,footerHeight:r('#step-footer').height,
     pinnedHeight:r('.editorial-cast-pinned').height,photoHeight:r('#editorial-cast-track .atelier-reference').height,
     thumbnailHeight:img?.getBoundingClientRect().height||0};
   });
   assert.ok(afterCastChoice.photoHeight>=298&&afterCastChoice.photoHeight<=325,
    'Desktop casting photos are moderately taller: '+JSON.stringify(afterCastChoice));
   assert.ok(Math.abs(afterCastChoice.compositionTop-beforeCastChoice.compositionTop)<1,
    'Selecting a portrait must not move Composition: '+JSON.stringify({beforeCastChoice,afterCastChoice}));
   assert.ok(Math.abs(afterCastChoice.footerHeight-beforeCastChoice.footerHeight)<1,
    'Selection dock height is constant');
   assert.ok(Math.abs(afterCastChoice.pinnedHeight-afterCastChoice.photoHeight)<1,
    'Create Character and casting cards stay aligned');
   assert.ok(afterCastChoice.thumbnailHeight<=afterCastChoice.footerHeight-12,
    'Selected model photo fits without resizing the dock');
  }
  if(width>800){
   const sizes=await page.evaluate(()=>{
    const r=selector=>document.querySelector(selector).getBoundingClientRect();
    return {hero:r('#panel-model .stage-visual').height,
     galleryCard:r('#casting-reference-gallery .atelier-reference').height};
   });
   assert.ok(Object.keys(sizes).every(k=>Math.abs(sizes[k]-baselineCastSizes[k])<.5),'Selecting a model cannot resize the hero or casting portraits');
  }
  assert.equal(await page.locator('#editorial-status').textContent(),'','Model click does not add redundant below-footer copy');
   assert.equal(await page.locator('#editorial-cast-empty').isVisible(),false);
   assert.equal(await page.locator('#editorial-casting-controls').isVisible(),true,'Composition stays visible with one model');
   assert.equal(await page.locator('#editorial-casting-controls').getAttribute('data-cast-state'),'solo');
   assert.equal(await page.locator('[data-cast-composition="alternating"]').getAttribute('aria-pressed'),'true','Solo only is automatic');
   if(width<=800){
    await page.waitForFunction(()=>{
     const track=document.getElementById('editorial-composition-choices'),item=track?.querySelector('[data-cast-composition="alternating"]');
     if(!track||!item)return false;
     const t=track.getBoundingClientRect(),r=item.getBoundingClientRect();
     return r.left>=t.left-3&&r.right<=t.right+3;
    });
   }
   assert.equal(await page.locator('[data-cast-composition="mixed"]').isDisabled(),true,'One model is not multi-cast');
   assert.equal(await page.locator('#step-next').isDisabled(),false,'One model can continue');
   if(width>800){
    await page.waitForFunction(()=>getComputedStyle(document.querySelector('#step-next')).backgroundColor==='rgb(244, 241, 234)');
    const surface=await page.locator('#step-next').evaluate(el=>({
     background:getComputedStyle(el).backgroundColor,
     border:getComputedStyle(el).borderColor,
     arrow:getComputedStyle(el,'::after').content
    }));
    assert.equal(surface.background,'rgb(244, 241, 234)','Continue becomes white after model selection');
    assert.match(surface.arrow,/→/,'Continue uses the editorial forward arrow');
   }
  await page.locator('.stage-visual--identity img').evaluate(img=>img.decode().catch(()=>{}));
  await page.screenshot({path:'test-results/editorial/'+width+'-identity.png',fullPage:width===390});
  assert.equal(await page.locator('#casting-reference-gallery .atelier-reference').first().getAttribute('aria-pressed'),'true');
  // Multiple photographs of one person remain one selected model.
  const pickExtra=page.waitForEvent('filechooser');
  await page.locator('#model-thumbs .editorial-add-view').click();
  await (await pickExtra).setFiles('lab/visuals/hero/pvlab-industrial-fashion-20261027.jpg');
  await page.waitForFunction(()=>document.querySelectorAll('#model-thumbs .editorial-model-extra-thumb').length===1);
  assert.equal(await page.locator('#model-thumbs .editorial-model-card').count(),1,'Extra identity photo does not add a person');
  await page.locator('#model-thumbs .editorial-model-extra-thumb button').click();
  await page.waitForFunction(()=>document.querySelectorAll('#model-thumbs .editorial-model-extra-thumb').length===0);
  // Selecting another casting portrait creates a distinct model, not another view.
  await page.locator('#casting-reference-gallery .atelier-reference').nth(1).click();
  await page.waitForFunction(()=>document.querySelectorAll('#model-thumbs .editorial-model-card').length===2);
  if(width>800){
   const sizes=await page.evaluate(()=>{
    const r=selector=>document.querySelector(selector).getBoundingClientRect();
    return {hero:r('#panel-model .stage-visual').height,
     galleryCard:r('#casting-reference-gallery .atelier-reference').height};
   });
   assert.ok(Object.keys(sizes).every(k=>Math.abs(sizes[k]-baselineCastSizes[k])<.5),'Two models retain the same Identity hero and portrait dimensions');
  }
  assert.equal(await page.locator('#editorial-casting-controls').isVisible(),true);
  const compositionLayout=await page.locator('#editorial-casting-controls').evaluate(root=>{
   const cards=Array.from(root.querySelectorAll('[data-cast-composition]'));
   const rects=cards.map(card=>card.getBoundingClientRect());
   const firstImg=cards[0].querySelector('.editorial-composition-art img');
   return {heights:rects.map(r=>r.height),widths:rects.map(r=>r.width),tops:rects.map(r=>r.top),
    shelfWidth:root.getBoundingClientRect().width,
    photosPosition:getComputedStyle(firstImg.parentElement).position,
    copyPosition:getComputedStyle(cards[0].querySelector('.editorial-composition-copy')).position,
    columns:getComputedStyle(root.querySelector('.editorial-composition-grid')).gridTemplateColumns,
    filter:getComputedStyle(firstImg).filter};
  });
  assert.ok(compositionLayout.heights.every(h=>Math.abs(h-(width>800?144:146))<2),'Three compact photographic Composition cards');
  assert.equal(compositionLayout.photosPosition,'absolute','Composition images fill their cards instead of flowing into columns');
  assert.equal(compositionLayout.copyPosition,'absolute','Composition labels overlay photographs');
  if(width>800){
   assert.ok(compositionLayout.shelfWidth>1100,'Composition uses full editorial width, not obsolete 650px form: '+JSON.stringify(compositionLayout));
   assert.ok(compositionLayout.widths.every(w=>w>185),'Three balanced Composition options, no narrow image strips: '+JSON.stringify(compositionLayout));
  }
  if(width>800)assert.ok(compositionLayout.tops.every(t=>Math.abs(t-compositionLayout.tops[0])<1),'Desktop choices share one row');
  assert.match(compositionLayout.filter,/brightness\(0\.83\)/,'Composition photos are brighter');
  assert.equal(await page.locator('[data-cast-composition="mixed"]').isEnabled(),true,'Second model enables composition');
  assert.equal(await page.locator('#editorial-casting-controls').getAttribute('data-cast-state'),'group');
  const compositionPreview=await page.locator('[data-cast-composition="mixed"] .editorial-composition-art img').evaluateAll(images=>images.map(img=>img.currentSrc||img.src));
  const selectedCovers=await page.locator('#model-thumbs .editorial-model-cover img').evaluateAll(images=>images.map(img=>img.currentSrc||img.src));
  assert.deepEqual(compositionPreview,selectedCovers.slice(0,2),'Composition uses selected identities');
  const frames=await page.locator('#editorial-composition-choices').evaluate(root=>({
   pair:[...root.querySelectorAll('[data-cast-composition="mixed"] .editorial-composition-art img')].map(img=>({
    focus:getComputedStyle(img).objectPosition,fit:getComputedStyle(img).objectFit
   })),
   solo:[...root.querySelectorAll('[data-cast-composition="alternating"] .editorial-composition-art img')].map(img=>({
    focus:getComputedStyle(img).objectPosition,fit:getComputedStyle(img).objectFit
   }))
  }));
  assert.deepEqual(frames.pair,[{focus:'50% 24%',fit:'cover'},{focus:'50% 6%',fit:'cover'}],
   'Both selected faces have individually focused group crops: '+JSON.stringify(frames));
  assert.deepEqual(frames.solo,[{focus:'50% 24%',fit:'cover'}],
   'Solo preview focuses the selected Slate face');
  await page.locator('#editorial-composition-toggle').click();
  assert.equal(await page.locator('#editorial-composition-toggle').getAttribute('aria-expanded'),'false');
  assert.equal(await page.locator('#editorial-composition-choices').isVisible(),false,'Composition folds');
  await page.locator('#editorial-composition-toggle').click();
  assert.equal(await page.locator('#editorial-composition-toggle').getAttribute('aria-expanded'),'true');
  assert.equal(await page.locator('#editorial-composition-choices').isVisible(),true);

  if(width>800){
   const addSize=await page.locator('#editorial-footer-cast .editorial-footer-add').evaluate(el=>el.getBoundingClientRect().width);
   assert.ok(addSize>=42&&addSize<=46,'Footer add control stays compact, never inherits the full CTA width: '+addSize);
  }
  await page.screenshot({path:'test-results/editorial/'+width+'-two-model-composition.png',fullPage:width===390});
  assert.equal(await page.locator('#model-selection-count').textContent(),'2 / 4 models selected');
  assert.equal(await page.locator('#editorial-footer-cast img').count(),2,'Footer shows the selected models');
  assert.equal(await page.locator('.editorial-footer-add').isVisible(),width>600,'Mobile upload stays in pinned tile');
  if(width<=600){
   const selectedPicker=page.waitForEvent('filechooser');
   await page.locator('#model-drop').click();await selectedPicker;
   assert.equal(await page.locator('#model-selection-count').textContent(),'2 / 4 models selected','Opening another upload retains the cast');
  }
  assert.equal(await page.locator('[data-cast-composition="mixed"]').getAttribute('aria-pressed'),'true','Mixed editorial is the default');
  await page.locator('[data-cast-composition="alternating"]').click();
  assert.equal(await page.locator('[data-cast-composition="alternating"]').getAttribute('aria-pressed'),'true');
  await page.locator('[data-cast-composition="together"]').click();
  assert.equal(await page.locator('[data-cast-composition="together"]').getAttribute('aria-pressed'),'true');
  // Four character identities maximum; additional reference views remain permitted.
  await page.locator('#casting-reference-gallery .atelier-reference').nth(2).click();
  await page.locator('#casting-reference-gallery .atelier-reference').nth(3).click();
  await page.waitForFunction(()=>document.querySelectorAll('#model-thumbs .editorial-model-card').length===4);
  assert.equal(await page.locator('#model-selection-count').textContent(),'4 / 4 models selected');
  assert.equal(await page.locator('.editorial-footer-add').isVisible(),false,'The extra + is hidden at four');
  if(width>800){
   assert.equal(await page.locator('#editorial-footer-cast .editorial-cast-limit-note').count(),0,'No extra cast guidance in the selection bar');
   const fit=await page.evaluate(()=>({
    last:document.querySelector('#model-thumbs .editorial-model-card:last-of-type').getBoundingClientRect().right,
    right:document.querySelector('#model-thumbs').getBoundingClientRect().right
   }));
   assert.ok(fit.last<=fit.right+2,'All four selected thumbnails fit without clipping: '+JSON.stringify(fit));
  }
  // The phone browser can finish scrolling the rail into view before pointerdown.
  // Measure from the real press so the invariant covers changes caused by selecting the fifth portrait.
  const fifthPortrait=page.locator('#casting-reference-gallery .atelier-reference').nth(4);
  await fifthPortrait.evaluate(button=>button.scrollIntoView({block:'center',inline:'center',behavior:'instant'}));
  await fifthPortrait.evaluate(button=>button.addEventListener('pointerdown',()=>{
   window.__castBeforeFifth={scrollY,documentHeight:document.documentElement.scrollHeight,
    footerTop:document.getElementById('step-footer').getBoundingClientRect().top,
    compositionTop:document.getElementById('editorial-casting-controls').getBoundingClientRect().top};
  },{once:true,capture:true}));
  const point=await fifthPortrait.evaluate(button=>{
   const rect=button.getBoundingClientRect(),x=rect.left+rect.width/2,y=rect.top+rect.height/2;
   return {x,y,visible:button.contains(document.elementFromPoint(x,y))};
  });
  assert.ok(point.visible,'The real fifth portrait is the pointer target');
  await page.mouse.click(point.x,point.y);
  const beforeFifth=await page.evaluate(()=>window.__castBeforeFifth);
  assert.ok(beforeFifth,'Measure the actual fifth-portrait press');
  assert.equal(await page.locator('#model-thumbs .editorial-model-card').count(),4,'Fifth distinct model is blocked');
  assert.equal(await page.locator('#editorial-status').textContent(),'','Four-character limit never creates a page-level error');
  await page.waitForFunction(()=>document.querySelector('.editorial-cast-limit-toast')?.classList.contains('is-visible'));
  assert.match(await page.locator('.editorial-cast-limit-toast').textContent(),/4 characters max.*Remove one/);
  assert.equal(await page.locator('.editorial-cast-limit-toast').getAttribute('aria-hidden'),'false');
  const afterFifth=await page.evaluate(()=>({scrollY,documentHeight:document.documentElement.scrollHeight,
   footerTop:document.getElementById('step-footer').getBoundingClientRect().top,
   compositionTop:document.getElementById('editorial-casting-controls').getBoundingClientRect().top}));
  for(const key of Object.keys(beforeFifth))assert.ok(Math.abs(beforeFifth[key]-afterFifth[key])<2,
   'Fifth character must not move the page: '+key+' '+JSON.stringify({beforeFifth,afterFifth}));
  await page.waitForFunction(()=>!document.querySelector('.editorial-cast-limit-toast')?.classList.contains('is-visible'),null,{timeout:5500});
  assert.equal(await page.locator('.editorial-cast-limit-toast').getAttribute('aria-hidden'),'true','Notice fades away on its own');
  await page.locator('#casting-reference-gallery .atelier-reference').nth(2).click();
  await page.locator('#casting-reference-gallery .atelier-reference').nth(3).click();
  await page.waitForFunction(()=>document.querySelectorAll('#model-thumbs .editorial-model-card').length===2);
  assert.equal(await page.locator('.editorial-footer-add').isVisible(),width>600,'Add returns below the cap');
  await page.locator('[data-cast-composition="alternating"]').click();
  await page.locator('#casting-reference-gallery .atelier-reference').nth(1).click();
  await page.waitForFunction(()=>document.querySelectorAll('#model-thumbs .editorial-model-card').length===1);
  assert.equal(await page.locator('#editorial-casting-controls').isVisible(),true,'Composition stays when removing the second model');
   assert.equal(await page.locator('#editorial-casting-controls').getAttribute('data-cast-state'),'solo');
   assert.equal(await page.locator('[data-cast-composition="alternating"]').getAttribute('aria-pressed'),'true');
   assert.equal(await page.locator('[data-cast-composition="alternating"]').isDisabled(),true);
   const remainingCover=await page.locator('#model-thumbs .editorial-model-cover img').first().getAttribute('src');
   const compositionImages=await page.locator('.editorial-composition-art img').evaluateAll(els=>els.map(img=>img.getAttribute('src')));
   assert.ok(compositionImages.every(src=>src===remainingCover),'Removed model is not retained in disabled Composition photos');
   // Swapping source tabs keeps the approved Identity frame, pinned card and
   // Composition shelf in precisely the same positions.
  const beforeSaved=await page.evaluate(()=>{
   const box=id=>{const r=document.querySelector(id).getBoundingClientRect();return {top:r.top,left:r.left,width:r.width,height:r.height}};
   return {gallery:box('#casting-reference-gallery'),pinned:box('.editorial-cast-pinned'),footer:box('#step-footer'),composition:box('#editorial-casting-controls')};
  });
  await page.locator('#saved-character').click();
  await page.locator('#saved-character-gallery .editorial-saved-cast').first().waitFor();
  assert.equal(await page.locator('#editorial-saved-rail').isVisible(),true);
  assert.equal(await page.locator('#casting-reference-gallery').isVisible(),true,'My Characters reuses the same visible gallery');
  assert.equal(await page.locator('#editorial-cast-track').isVisible(),false,'Public portraits are swapped out rather than displayed above saved characters');
  assert.equal(await page.locator('#panel-model .editorial-cast-pinned').isVisible(),true,'Create Character stays locked in the same place');
  assert.equal(await page.locator('#editorial-saved-rail').evaluate(el=>el.parentElement.classList.contains('editorial-cast-rail')),true,'Saved portraits render inside the original portrait rail');
  if(width>800){
   assert.equal(await page.locator('#panel-model .editorial-casting-top h3').isVisible(),false,'No second Choose your cast heading');
   assert.equal(await page.locator('#editorial-cast-search').isVisible(),true,'Saved character search remains available');
  }
  const afterSaved=await page.evaluate(()=>{
   const box=id=>{const r=document.querySelector(id).getBoundingClientRect();return {top:r.top,left:r.left,width:r.width,height:r.height}};
   return {gallery:box('#casting-reference-gallery'),pinned:box('.editorial-cast-pinned'),footer:box('#step-footer'),composition:box('#editorial-casting-controls')};
  });
  for(const key of Object.keys(beforeSaved))for(const property of Object.keys(beforeSaved[key]))
   assert.ok(Math.abs(beforeSaved[key][property]-afterSaved[key][property])<2,'My Characters must not resize/reposition '+key+'.'+property+': '+JSON.stringify({beforeSaved,afterSaved}));
  assert.equal(await page.locator('#editorial-saved-prev').isDisabled(),true);
  assert.equal(await page.locator('#editorial-saved-next').isDisabled(),true);

  await page.locator('#saved-character-gallery .editorial-saved-cast').first().click();
  await page.waitForFunction(()=>document.querySelectorAll('#model-thumbs .editorial-model-card').length===2);
  assert.equal(await page.locator('[data-cast-composition="alternating"]').getAttribute('aria-pressed'),'true','Composition choice survives changes to the cast');
  await page.getByRole('button',{name:'Remove Test Actor'}).click();
  await page.waitForFunction(()=>document.querySelectorAll('#model-thumbs .editorial-model-card').length===1);
  await page.locator('[data-source-view="casting"]').click();
  const identityCanon=width>800?await page.evaluate(()=>{
   const rect=sel=>document.querySelector(sel).getBoundingClientRect();
   const pin=rect('#panel-model .editorial-cast-pinned');
   const card=rect('#editorial-cast-track .atelier-reference');
   const cta=rect('#step-next');
   const hint=rect('#model-drop');
   const root=document.querySelector('#panel-model');
   const main=root.querySelector('.editorial-create-symbol');
   const hintEl=root.querySelector('#model-drop');
   const pinEl=root.querySelector('.editorial-cast-pinned');
   return {pinnedW:pin.width,pinnedH:pin.height,cardW:card.width,cardH:card.height,
     ctaW:cta.width,ctaH:cta.height,hintH:hint.height,
     plusFont:parseFloat(getComputedStyle(main).fontSize),
     pinnedBorder:getComputedStyle(pinEl).borderTopWidth,
     hintBorderTop:getComputedStyle(hintEl).borderTopWidth};
  }):null;
  await page.locator('#step-next').click();assert.equal(await page.locator('#panel-style').isVisible(),true);
  const stylingLayout=await page.evaluate(()=>{
   const hero=document.querySelector('#panel-style .stage-visual').getBoundingClientRect();
   const cards=Array.from(document.querySelectorAll('#outfit-gallery .atelier-look'));
   const first=cards[0].getBoundingClientRect(),footer=document.querySelector('#step-footer').getBoundingClientRect();
   const track=document.getElementById('outfit-gallery'),rail=document.getElementById('editorial-outfit-rail'),pinned=document.querySelector('.editorial-outfit-pinned').getBoundingClientRect(),style=getComputedStyle(track);
   return {heroHeight:hero.height,firstCardTop:first.top,firstCardHeight:first.height,firstCardWidth:first.width,
    cardCount:cards.length,viewportHeight:innerHeight,footerPosition:getComputedStyle(document.querySelector('#step-footer')).position,
    footerBelowCards:footer.top>=first.bottom,footerTop:footer.top,footerBottom:footer.bottom,
    footerBeforeDirection:footer.bottom<=document.querySelector('#panel-style .editorial-styling-direction').getBoundingClientRect().top+1,
    stylingDockVisible:document.getElementById('wardrobe-controls').getBoundingClientRect().width>0,
    trackOverflow:track.scrollWidth>track.clientWidth+4,
    pinnedFixed:pinned.right<=track.getBoundingClientRect().left,trackDisplay:style.display,railVisible:rail.getBoundingClientRect().height>0};
  });
  assert.equal(stylingLayout.cardCount,5,'Styling features five wardrobe photos before opening Browse all');
  if(width>800){
   await page.waitForFunction(()=>document.getElementById('outfit-gallery').scrollLeft<2);
   const firstCardAligned=await page.evaluate(()=>{
    const track=document.getElementById('outfit-gallery');
    const first=track.querySelector('.atelier-look').getBoundingClientRect();
    const bounds=track.getBoundingClientRect();
    return {scrollLeft:track.scrollLeft,firstLeft:first.left,trackLeft:bounds.left};
   });
   assert.ok(Math.abs(firstCardAligned.scrollLeft)<2,'First entry to Styling begins at Cobalt Collapse, not partially scrolled');
   assert.ok(Math.abs(firstCardAligned.firstLeft-firstCardAligned.trackLeft)<4,'First garment is fully visible');
   const parity=await page.evaluate(()=>{
    const rect=sel=>document.querySelector(sel).getBoundingClientRect();
    const pin=rect('#panel-style .editorial-outfit-pinned');
    const card=rect('#outfit-gallery .atelier-look');
    const cta=rect('#step-next');
    const hint=rect('#editorial-outfit-upload-action');
    const main=rect('#editorial-outfit-pinned-upload');
    return {pinnedW:pin.width,pinnedH:pin.height,cardW:card.width,cardH:card.height,
      ctaW:cta.width,ctaH:cta.height,hintH:hint.height,
      ctaMinW:getComputedStyle(document.getElementById('step-next')).minWidth,
      ctaFits:document.getElementById('step-next').scrollWidth<=document.getElementById('step-next').clientWidth+1,
      plusFont:parseFloat(getComputedStyle(document.querySelector('#editorial-outfit-pinned-upload .editorial-create-symbol')).fontSize),
      pinnedBorder:getComputedStyle(document.querySelector('.editorial-outfit-pinned')).borderTopWidth,
      hintBorderTop:getComputedStyle(document.querySelector('#editorial-outfit-upload-action')).borderTopWidth,
      mainDoesNotBlockUpload:main.bottom<=hint.top+10,uploadVisible:hint.width>80,
      hintWithinTile:hint.top>=pin.top&&hint.bottom<=pin.bottom+1};
   });
   for(const key of ['pinnedW','pinnedH','cardW','cardH','ctaW','ctaH','hintH']){
    assert.ok(Math.abs(parity[key]-identityCanon[key])<3,
      'Styling must reuse Identity '+key+' rather than drift: '+JSON.stringify({identityCanon,parity}));
   }
   assert.equal(parity.ctaMinW,'235px','Both Continue labels use the approved minimum width');
   assert.ok(parity.ctaW>=235&&parity.ctaFits,'The longer Location label fits the auto-width button');
   assert.ok(Math.abs(identityCanon.pinnedH-307)<3&&Math.abs(identityCanon.cardH-307)<3,'Identity keeps its 307px desktop rail');
   assert.equal(parity.mainDoesNotBlockUpload,true,'Main garment action respects the same 8px layered edge as Identity upload');
   assert.equal(parity.uploadVisible,true,'Styling retains a functional separate upload photo button');
   assert.ok(Math.abs(parity.plusFont-identityCanon.plusFont)<.5,'Styling plus symbol must match FINAL Identity sizing, not old 34px');
   assert.equal(identityCanon.plusFont,57,'Locked Identity uses approved 57px plus');
   assert.equal(parity.pinnedBorder,identityCanon.pinnedBorder,'Pinned tile has the same borderless finish');
   assert.equal(parity.hintBorderTop,identityCanon.hintBorderTop,'Upload photos uses the same underline treatment');
   assert.equal(parity.hintWithinTile,true,'Upload photos action must be visible within its pinned tile');
  }
  assert.equal(stylingLayout.railVisible,true,'Styling reference rail remains visible');
  assert.equal(stylingLayout.trackDisplay,'flex','Outfit cards use one horizontal rail');
  assert.equal(stylingLayout.pinnedFixed,true,'Fixed upload tile stays separate from scrolling wardrobe');
  assert.equal(stylingLayout.footerBelowCards,true,'Action footer cannot hide wardrobe photographs');
  if(width>800){
   assert.equal(stylingLayout.stylingDockVisible,true,'Desktop Styling count/miniature footer is displayed');
   const cta=await page.locator('#step-next').evaluate(button=>{
    const verb=button.querySelector('.editorial-next-verb'),target=button.querySelector('.editorial-next-target');
    return {text:button.textContent.trim(),verbSize:parseFloat(getComputedStyle(verb).fontSize),
      targetSize:parseFloat(getComputedStyle(target).fontSize),
      verbWeight:getComputedStyle(verb).fontWeight,
      targetWeight:getComputedStyle(target).fontWeight};
   });
   assert.equal(cta.text,'Continue to locationContinue','Styling CTA uses the same nested display/mobile structure as Identity');
   assert.ok(Math.abs(cta.verbSize-16)<.3,'Styling Continue matches Identity 16px headline');
   assert.ok(Math.abs(cta.targetSize-15.5)<.3,'Styling target matches Identity 15.5px style');
   const directionLayout=await page.locator('.editorial-styling-direction').evaluate(section=>{
    const heading=section.querySelector('.editorial-styling-direction-heading').getBoundingClientRect();
    const input=section.querySelector('#styling-direction').getBoundingClientRect();
    return {leftHeading:heading.left,leftInput:input.left,rowAlignment:Math.abs(heading.top-input.top)};
   });
   assert.ok(directionLayout.leftInput>directionLayout.leftHeading+150,'Direction mirrors Composition left heading and right controls');
   assert.ok(directionLayout.rowAlignment<45,'Direction split stays in one editorial row');
   assert.equal(stylingLayout.footerBeforeDirection,true,'Desktop Continue follows cards before optional text fields');
   assert.ok(stylingLayout.footerTop<stylingLayout.viewportHeight-30,'Continue is visible in first desktop viewport');
  }
  assert.notEqual(stylingLayout.footerPosition,'sticky','Styling action rail follows its content');
  if(width>800){
   assert.ok(stylingLayout.heroHeight<=267,'Styling has the same compact stage hero as Identity');
   assert.ok(stylingLayout.firstCardTop<stylingLayout.viewportHeight-100,'Wardrobe cards begin inside the first desktop viewport');
   const expectedHeight=stylingLayout.viewportHeight>760?Math.max(290,Math.min(324,stylingLayout.viewportHeight*.33+10)):Math.max(192,Math.min(238,stylingLayout.viewportHeight*.32));
   assert.ok(Math.abs(stylingLayout.firstCardHeight-expectedHeight)<4,'Styling card uses the exact Identity height clamp');
   assert.ok(Math.abs(stylingLayout.firstCardWidth-identityCanon.cardW)<3,'Wardrobe cards match Identity card width');
   if(stylingLayout.trackOverflow){
    const wardrobeTrack=page.locator('#outfit-gallery');
    const start=await wardrobeTrack.evaluate(el=>el.scrollLeft);
    await wardrobeTrack.hover();
    await page.mouse.wheel(0,220);
    await page.waitForFunction(()=>document.getElementById('outfit-gallery').scrollLeft>50);
    assert.ok((await wardrobeTrack.evaluate(el=>el.scrollLeft))>start+40,'Wheel scrolls wardrobes horizontally with casting easing');
    await wardrobeTrack.evaluate(el=>{el.scrollLeft=0});
   }
  }
  const firstLook=page.locator('#outfit-gallery .atelier-look').first();
  await firstLook.click();
  await page.waitForFunction(()=>document.querySelector('#outfit-gallery .atelier-look').getAttribute('aria-pressed')==='true');
  assert.match(await page.locator('#wardrobe-characters').textContent(),/Cobalt Collapse/i);
  await page.locator('#wardrobe-clear').click();
  assert.equal(await firstLook.getAttribute('aria-pressed'),'false','Clearing a character removes its selected look');
  await page.locator('#styling-direction').fill('Architectural black leather and natural tailoring.');
  await page.locator('#outfit-files').setInputFiles('lab/visuals/hero/pvlab-industrial-fashion-20261027.jpg');
  await page.locator('.stage-visual--style img').evaluate(img=>img.decode().catch(()=>{}));
  await page.screenshot({path:'test-results/editorial/'+width+'-styling.png',fullPage:width===390});
  await page.locator('#step-next').click();assert.equal(await page.locator('#panel-mood').isVisible(),true);
  const locationDeck=await page.locator('#panel-mood').evaluate(panel=>{
   const rect=el=>el.getBoundingClientRect();
   const rail=panel.querySelector('#direction-cards'),hero=panel.querySelector('.stage-visual');
   const footer=document.getElementById('step-footer'),card=rail.querySelector('.direction-card');
   return {desktop:innerWidth>800,heroHeight:rect(hero).height,railTop:rect(rail).top,
    railBottom:rect(rail).bottom,cardHeight:rect(card).height,railHeight:rect(rail).height,
    footerTop:rect(footer).top,footerBottom:rect(footer).bottom,footerInPanel:panel.contains(footer),
    viewport:innerHeight,overflow:document.documentElement.scrollWidth>innerWidth};
  });
  assert.ok(locationDeck.heroHeight<=250,'Location uses compact photographic hero');
  assert.ok(locationDeck.railTop<locationDeck.viewport,'Location photographs visible upon arrival');
  assert.ok(locationDeck.cardHeight>=locationDeck.railHeight-2,'Location uses one portrait rail');
  assert.equal(locationDeck.overflow,false,'Location has no page-level horizontal overflow');
  if(locationDeck.desktop){
   assert.ok(locationDeck.railBottom<=locationDeck.viewport,'Desktop photographs visible without scrolling');
   assert.ok(locationDeck.footerInPanel&&locationDeck.footerTop>=locationDeck.railBottom-1,'Shared Continue dock immediately follows the photographs');
   assert.ok(locationDeck.footerBottom<=locationDeck.viewport,'Desktop Continue visible without scrolling');
  }
  assert.equal(await page.locator('#step-footer').evaluate(el=>el.parentElement.classList.contains('flow-main')),width<=800,'Phone retains the shared workflow footer; desktop places the same footer directly under Location cards');
  assert.equal(await page.locator('#wardrobe-controls').isVisible(),false,'Wardrobe actions stay scoped to Styling');

  const sceneCards=await page.locator('#direction-cards .direction-card').evaluateAll(cards=>cards.map(card=>({name:card.querySelector('span')?.textContent,atlas:card.classList.contains('direction-card-atlas'),background:getComputedStyle(card).backgroundImage,position:getComputedStyle(card).backgroundPosition})));
  assert.deepEqual(sceneCards.map(card=>card.name),['Studio','Brutalist','Platform','Desert','Interior','Abstract','Urban']);
  const atlasCards=sceneCards.filter(card=>card.name!=='Platform');
  assert.ok(atlasCards.every(card=>card.atlas&&card.background.includes('environment-material-atlas-20261105.jpg')),'Six spaces use dedicated photographic frames');
  assert.equal(new Set(atlasCards.map(card=>card.position)).size,6,'No reused environment frame');
  const atlasResponse=await page.evaluate(async()=>{const r=await fetch('./visuals/editorial-directions/environment-material-atlas-20261105.jpg');return {ok:r.ok,type:r.headers.get('content-type')};});
  assert.equal(atlasResponse.ok,true,'Atlas asset loads locally');
  assert.equal(atlasResponse.type,'image/jpeg');
  await page.locator('[data-direction-tab="material"]').click();
  const materials=await page.locator('#direction-cards .direction-card').evaluateAll(cards=>cards.map(card=>({name:card.querySelector('span')?.textContent,atlas:card.classList.contains('direction-card-atlas'),position:getComputedStyle(card).backgroundPosition,img:card.querySelector('img')?.getAttribute('src')})));
  assert.deepEqual(materials.map(x=>x.name),['Black leather','Chrome & glass','Tailoring']);
  assert.equal(materials[0].atlas,true,'Leather is a material detail');
  assert.equal(materials[2].atlas,true,'Tailoring is a different material detail');
  assert.notEqual(materials[0].position,materials[2].position,'No repeated material frame');
  assert.equal(materials[1].img,'./visuals/studio-tools/video-liquid-dress.webp','Approved Chrome stays untouched');
  await page.locator('[data-direction-tab="location"]').click();
  await page.locator('.direction-card').first().click();
  assert.match(await page.locator('#direction-summary').textContent(),/Studio/);
  await page.locator('[data-direction-tab="moods"]').click();
  await page.locator('.direction-card').first().click();
  await page.locator('[data-direction-tab="location"]').click();
  assert.equal(await page.locator('.direction-card').first().getAttribute('aria-pressed'),'true','Location remains selected after switching category');
  await page.locator('#editorial-atmosphere').selectOption('analogue');
  await page.locator('.stage-visual--world img').evaluate(img=>img.decode().catch(()=>{}));
  await page.screenshot({path:'test-results/editorial/'+width+'-world.png',fullPage:width===390});
  await page.locator('#step-next').click();assert.equal(await page.locator('#panel-generate').isVisible(),true);
  assert.match(await page.locator('#review-model-text').textContent(),/1 model \/ 1 reference photo/);
  assert.ok((await page.locator('#review-wardrobe-pairs').textContent()).trim(),'Review names the model and its assigned garment');
  if(width<=800){
   const layout=await page.evaluate(()=>{
    const rect=id=>document.getElementById(id).getBoundingClientRect();
    const heading=rect('settings-heading'),summary=document.querySelector('.selection-summary').getBoundingClientRect(),stage=document.querySelector('#panel-generate .stage-visual--generate').getBoundingClientRect();
    return {heroHeight:stage.height,headingInsideHero:heading.top>=stage.top&&heading.bottom<=stage.bottom,summaryBottom:summary.bottom,heroAboveSummary:stage.bottom<=summary.top+1,titleSize:parseFloat(getComputedStyle(document.getElementById('settings-heading')).fontSize),footerPosition:getComputedStyle(document.getElementById('step-footer')).position,rows:Array.from(document.querySelectorAll('.selection-item')).map(el=>({height:el.getBoundingClientRect().height,editHeight:el.querySelector('button').getBoundingClientRect().height}))};
   });
   assert.ok(layout.heroHeight<=190,'Phone uses a compact inspiration header');
   assert.equal(layout.headingInsideHero,true,'Generate title stays within the short photo stage');
   assert.ok(layout.summaryBottom<650,'All three reference summaries are visible near the top');
   assert.equal(layout.heroAboveSummary,true,'Compact inspiration hero precedes functional controls');
   assert.ok(layout.titleSize<=38,'Phone Generate heading is compact');
   assert.equal(layout.footerPosition,'static','Back cannot float over reference rows');
   for(const row of layout.rows){assert.ok(row.height>=80,'Reference rows have independent spacing');assert.ok(row.editHeight>=44,'Edit remains a usable phone target')}
   for(const id of ['review-model-text','review-outfit-text','review-location-text']){
    await page.locator('#'+id).scrollIntoViewIfNeeded();
    assert.equal(await page.locator('#'+id).evaluate(el=>{const r=el.getBoundingClientRect(),footer=document.getElementById('step-footer').getBoundingClientRect();return r.bottom>footer.top&&r.top<footer.bottom}),false,'Back does not cover '+id);
   }
   await page.setViewportSize({width:320,height:900});
   const narrow=await page.locator('#ratio-options button').evaluateAll(buttons=>buttons.map(b=>({top:b.getBoundingClientRect().top,width:b.getBoundingClientRect().width})));
   assert.ok(narrow.every(b=>Math.abs(b.top-narrow[0].top)<1&&b.width>=44),'All five ratios remain separate usable targets on one row at 320 px');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,'No narrow-phone horizontal overflow');
   await page.screenshot({path:'test-results/editorial/320-phone-generate.png',fullPage:true});
   await page.setViewportSize({width,height:900});
   await page.locator('#settings-heading').scrollIntoViewIfNeeded();
  }

  await page.screenshot({path:'test-results/editorial/'+width+'-review.png',fullPage:width===390});
  const before=jobCount;
  await page.waitForFunction(()=>document.getElementById('editorial-cost').textContent==='140 credits');
  assert.equal(await page.locator('#editorial-model').inputValue(),'seedream55');
  assert.deepEqual(Array.from(quoted.values()).slice(-4).map(q=>q.settings.engine),Array(4).fill('seedream55'),'All four initial shot quotes use Seedream 5.5');
  assert.equal(jobCount,before,'Automatic quote preparation never submits a paid job');
  assert.equal(await page.locator('#editorial-confirm').count(),0,'No duplicate confirmation dialog');
  assert.equal(await page.locator('#step-next').isVisible(),false,'No duplicate footer Generate/review action');
  assert.match(await page.locator('#editorial-generate').textContent(),/Generate editorial/);
  const generateDesign=await page.locator('#editorial-generate').evaluate(button=>{
   const r=button.getBoundingClientRect(),style=getComputedStyle(button);
   const arrow=button.querySelector('.editorial-final-cta-icon');
   return {height:r.height,radius:style.borderRadius,display:style.display,
    arrowWidth:arrow.getBoundingClientRect().width,
    label:button.querySelector('.editorial-final-cta-label strong')?.textContent};
  });
  assert.ok(generateDesign.height>=69,'Generate has a substantial touch target');
  assert.equal(generateDesign.radius,'3px','Generate is a sharp editorial rectangle, not a pill');
  assert.equal(generateDesign.display,'flex','Generate retains its accessible action layout');
  if(width>600)assert.ok(generateDesign.arrowWidth>=42,'Desktop action layout is unchanged');
  else assert.equal(generateDesign.arrowWidth,0,'Phone Generate is text-only without a decorative arrow');
  assert.equal(generateDesign.label,'Generate editorial');
  assert.equal(await page.locator('#editorial-generation-film').getAttribute('src'),null,'Film is not loaded during setup');
  // A delayed response for old settings must never re-enable a stale purchase.
  peakDelayedQuotes=0;quoteDelay=350;
  await page.locator('.atelier-generate-advanced').evaluate(el=>el.open=true);
  const staleResponse=page.waitForResponse(r=>r.url().endsWith('/api/quotes'));
  await page.locator('#editorial-resolution').selectOption('2k');
  const staleRequest=page.waitForRequest(r=>r.url().endsWith('/api/quotes'));
  await staleRequest;
  await page.locator('#editorial-resolution').selectOption('1k');
  await staleResponse;
  await page.waitForFunction(()=>document.getElementById('editorial-cost').textContent==='140 credits'&&!document.getElementById('editorial-generate').disabled);
  quoteDelay=0;
  assert.equal(peakDelayedQuotes,1,'A campaign must never price overlapping shots concurrently');
  assert.equal(jobCount,before,'Changing settings only requotes');
  // Expiry refreshes the displayed price, without ever creating a job.
  quoteTTL=700;
  await page.locator('[data-ratio="4:3"]').click();
  await page.waitForFunction(()=>document.getElementById('editorial-cost').textContent==='140 credits');
  const expiringCount=quoteCount;quoteTTL=300000;
  await page.waitForFunction(n=>document.getElementById('editorial-cost').textContent==='Checking credits…',null,{timeout:4000});
  await page.waitForFunction(()=>document.getElementById('editorial-cost').textContent==='140 credits');
  assert.ok(quoteCount>expiringCount);assert.equal(jobCount,before);
  await page.locator('.atelier-generate-advanced').evaluate(el=>el.open=false);
  await page.screenshot({path:'test-results/editorial/'+width+'-direct-generate.png',fullPage:width===390});
  await page.locator('#editorial-generate').evaluate(button=>{button.click();button.click()});
  await page.locator('#panel-progress').waitFor({state:'visible'});
  assert.equal(await page.locator('#stage-navigation').isVisible(),false,'Wizard controls disappear during cinematic generation');
  assert.equal(await page.locator('#progress-results .generation-frame').count(),4,'Four photo frames are reserved while generating');
  assert.match(await page.locator('#generation-progress').textContent(),/Preparing your photographs|Creating your photographs|photographs ready/);
  await page.screenshot({path:'test-results/editorial/'+width+'-generating.png',fullPage:width===390});
  await page.locator('#editorial-results .result-card').last().waitFor({timeout:15000});
  assert.equal(await page.locator('#progress-results .generation-frame.is-ready').count(),4,'Actual photographs fill each reserved frame');
  assert.equal(await page.locator('#editorial-results .result-card').count(),4);
  assert.equal(new Set(quotedPrompts.slice(-4)).size,4,'Four distinct prompts generate four editorial compositions');
  await page.screenshot({path:'test-results/editorial/'+width+'-results.png',fullPage:width===390});
  assert.equal(jobCount,before+4,'Double-click submits exactly four individually bound jobs');
  const geometry=await page.evaluate(()=>({font:parseFloat(getComputedStyle(document.getElementById('results-heading')).fontSize),gap:document.getElementById('editorial-results').getBoundingClientRect().top-document.getElementById('panel-results').getBoundingClientRect().top}));
  assert.ok(geometry.font<=56,'Compact results title');assert.ok(geometry.gap<230,'Photos follow a compact results header');
  assert.equal(await page.locator('#editorial-generation-film').evaluate(video=>video.paused),true,'Film stops when results appear');
  await page.locator('#create-variations').click();
  await page.waitForFunction(()=>document.getElementById('editorial-cost').textContent==='140 credits');
  assert.match(await page.locator('#editorial-batch-note').textContent(),/^$/);
  assert.equal(jobCount,before+4,'Next batch waits for a new explicit Generate click');
  await page.locator('[data-count="12"]').click();
  await page.waitForFunction(()=>document.getElementById('editorial-cost').textContent==='140 credits');
  assert.match(await page.locator('#editorial-batch-note').textContent(),/Next 4 of 8/);
  // A network-ambiguous paid submission freezes further generation and is not retried.
  failSubmission=true;
  await page.locator('#editorial-generate').click();
  await page.waitForFunction(()=>document.getElementById('editorial-status').textContent.includes('Submission was not confirmed'));
  assert.equal(jobCount,before+5,'One failed submission, no automatic retry');
  await page.locator('#editorial-top-back').evaluate(button=>{button.click();button.click()});
  assert.equal(await page.locator('#editorial-generate').isDisabled(),true,'Uncertain submission blocks another purchase');
  failSubmission=false;
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);
  assert.equal(overflow,false,'Full Editorial has no horizontal overflow at '+width);
  assert.deepEqual(errors,[],'No browser errors at '+width);
  await page.close();
 }
 // Full-width desktop reference: five original portraits are completely visible,
 // without sacrificing genuine arrow/keyboard scrolling on narrower screens.
 {
  const page=await browser.newPage({viewport:{width:1680,height:900}});
  await page.goto('http://127.0.0.1:4179/lab/full-editorial.html?start=1',{waitUntil:'domcontentloaded'});
  await page.locator('#casting-reference-gallery .atelier-reference img').first().evaluate(img=>img.decode());
  const geometry=await page.evaluate(()=>{
   const get=s=>document.querySelector(s).getBoundingClientRect();
   const panel=get('.flow-main'),track=get('#editorial-cast-track'),
    cards=Array.from(document.querySelectorAll('#editorial-cast-track .atelier-reference')).map(el=>el.getBoundingClientRect());
   return {width:innerWidth,mainWidth:panel.width,heroHeight:get('#panel-model .stage-visual').height,
    trackWidth:track.width,firstLeft:cards[0].left,originalFifthRight:cards[4].right,lastRight:cards.at(-1).right,trackRight:track.right,
    fullWidth:document.getElementById('editorial-cast-track').scrollWidth,
    compositionBottom:get('#editorial-composition-choices').bottom};
  });
  assert.ok(geometry.mainWidth>1500,'Desktop casting frame extends to reference margins: '+JSON.stringify(geometry));
  assert.equal(geometry.width,1680);
  const titleFit=await page.evaluate(()=>{
   const el=document.querySelector('#editorial-composition-title');
   const r=document.createRange();r.selectNodeContents(el);
   return {text:r.getBoundingClientRect().width,available:el.parentElement.getBoundingClientRect().width};
  });
  assert.ok(titleFit.text<=titleFit.available+2,
   'COMPOSITION title stays legible at 1680px: '+JSON.stringify(titleFit));
  assert.equal(geometry.heroHeight,229,'Identity keeps its approved compact banner at 1680 × 900');
  const heroCopy=await page.evaluate(()=>{
   const hero=document.querySelector('#panel-model .stage-visual').getBoundingClientRect();
   const text=document.querySelector('#panel-model .stage-copy').getBoundingClientRect();
   const back=document.querySelector('#editorial-top-back').getBoundingClientRect();
   return {left:Math.round(text.left-hero.left),top:Math.round(text.top-hero.top),separated:text.right+16<back.left};
  });
  assert.ok(Math.abs(heroCopy.left)<=3,'Identity title is left-aligned with the hero: '+JSON.stringify(heroCopy));
  assert.ok(heroCopy.top>=0&&heroCopy.top<=45,'Hero intro begins high like the approved reference: '+JSON.stringify(heroCopy));
  assert.equal(heroCopy.separated,true,'Back control stays clear of the hero title');
  assert.ok(geometry.originalFifthRight<=geometry.trackRight+2,'Original five portraits remain visible on wide desktop: '+JSON.stringify(geometry));
  assert.ok(geometry.lastRight>geometry.trackRight+80,'Longer gallery scrolls horizontally: '+JSON.stringify(geometry));
  assert.ok(geometry.firstLeft<geometry.lastRight,'Original portraits in natural order');
  await page.locator('#casting-reference-gallery .atelier-reference').first().click();
  await page.locator('#casting-reference-gallery .atelier-reference').nth(2).click();
  await page.waitForFunction(()=>document.querySelectorAll('#model-thumbs .editorial-model-card').length===2);
  await page.waitForFunction(()=>{
   const button=document.getElementById('step-next');
   return !button.disabled&&getComputedStyle(button).backgroundColor==='rgb(244, 241, 234)'&&Number(getComputedStyle(button).opacity)>=.98;
  },null,{timeout:5000});
  assert.equal(await page.locator('#editorial-casting-controls').getAttribute('data-cast-state'),'group');
  await page.screenshot({path:'test-results/editorial/1680-reference-two-models.png'});
  await page.close();
 }
 // Guest mobile header keeps Sign in visible and billing/account reachable in the menu.
 {
  const page=await browser.newPage({viewport:{width:390,height:844}});
  const beforeGuest={uploads:uploadCount,jobs:jobCount,quotes:quoteCount};
  await page.route('**/native-account.js*',route=>route.fulfill({contentType:'text/javascript',body:"export async function loadLabAccount(){return {isSignedIn:false,session:null,addListener(){},openSignIn(){}}}"}));
  await page.goto('http://127.0.0.1:4179/lab/full-editorial.html?start=1',{waitUntil:'domcontentloaded'});
  await page.locator('#editorial-signin').waitFor({state:'visible'});
  assert.equal(await page.locator('.editorial-account .credits-link').isVisible(),false);
  assert.equal(await page.locator('.editorial-account .editorial-avatar').isVisible(),false);
  await page.locator('#editorial-mobile-menu').click();
  assert.equal(await page.locator('#editorial-menu-credits').isVisible(),true);
  assert.equal(await page.locator('#editorial-menu-account').isVisible(),true);
  const menuGap=await page.evaluate(()=>document.querySelector('#editorial-primary-nav').getBoundingClientRect().top-document.querySelector('.editorial-header').getBoundingClientRect().bottom);
  assert.ok(Math.abs(menuGap)<=1,'Mobile menu meets the compact header without a gap');
  await page.locator('#editorial-mobile-menu').click();
  await page.locator('#casting-reference-gallery img').first().evaluate(img=>img.decode());
  await page.screenshot({path:'test-results/editorial/390-guest-casting.png'});
  assert.deepEqual({uploads:uploadCount,jobs:jobCount,quotes:quoteCount},beforeGuest);
  await page.close();
 }
 for(const width of [1440,390]){
  const page=await browser.newPage({viewport:{width,height:900}});
  const beforeEntry={uploads:uploadCount,jobs:jobCount,quotes:quoteCount};
  await page.goto('http://127.0.0.1:4179/lab/index.html',{waitUntil:'domcontentloaded'});
  await page.locator('#featured-editorial .pv-feature-button').click();
  await page.locator('#editorial-flow').waitFor({state:'visible'});
  assert.equal(await page.locator('#panel-model').isVisible(),true,'Homepage CTA opens Identity directly');
  assert.equal(await page.locator('#model-thumbs .editorial-model-card').count(),0,'Homepage also opens with an empty cast');
  await page.locator('#editorial-casting-controls').waitFor({state:'visible',timeout:5000});
  assert.equal(await page.locator('#editorial-casting-controls').isVisible(),true,'Homepage Identity exposes Composition with disabled choices');
  assert.equal(await page.locator('#editorial-casting-controls').getAttribute('data-cast-state'),'empty');
  assert.equal(await page.locator('[data-cast-composition="together"]').isDisabled(),true,'Not selectable until two models');
  assert.equal(await page.locator('#editorial-hero').isVisible(),false,'No second arrival hero');
  assert.equal(new URL(page.url()).searchParams.has('start'),false,'Entry flag is consumed');
  assert.equal(await page.locator('[data-source-view="casting"]').getAttribute('aria-pressed'),'true','Casting remains the initial source');
  assert.deepEqual({uploads:uploadCount,jobs:jobCount,quotes:quoteCount},beforeEntry,'Opening Identity performs no paid preparation or generation');
  await page.locator('#editorial-top-back').click();
  assert.equal(await page.locator('#editorial-hero').isVisible(),true,'Direct entry retains Back to the arrival hero');
  await page.close();
 }
 for(const width of [1440,390]){
  const page=await browser.newPage({viewport:{width,height:900}});
  await page.goto('http://127.0.0.1:4179/lab/index.html',{waitUntil:'domcontentloaded'});
  const startUploads=uploadCount,startJobs=jobCount,startQuotes=quoteCount;
  const mockPhotos=Array.from({length:7},(_,i)=>({name:'character-'+i+'.jpg',mimeType:'image/jpeg',buffer:image}));
  const uploadsBeforePicker=uploadCount;const picker=page.waitForEvent('filechooser');
  await page.locator('.lab-character-home__prompt').click();
  await (await picker).setFiles(mockPhotos.slice(0,3));
  assert.equal(await page.locator('#home-model-count').textContent(),'3/8','Clicking the card selects multiple photos without redirect');
  assert.equal(await page.locator('#home-model-thumbs .lab-character-home__thumb').count(),3);
  assert.ok(page.url().endsWith('/lab/index.html'),'Collect multiple views on the homepage before continuing');
  // Simulate a real external file drag/drop, independently of the native picker.
  await page.locator('#home-model-dropzone').evaluate(zone=>{
   const bytes=Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScL/nwAAAABJRU5ErkJggg=='),c=>c.charCodeAt(0));
   const dt=new DataTransfer();dt.items.add(new File([bytes],'dropped.png',{type:'image/png'}));
   zone.dispatchEvent(new DragEvent('dragover',{bubbles:true,cancelable:true,dataTransfer:dt}));
   zone.dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:dt}));
  });
  assert.equal(await page.locator('#home-model-count').textContent(),'4/8','Drop appends to earlier picker photos');
  const firstCover=await page.locator('#home-model-cover').getAttribute('src');
  await page.locator('.lab-character-home__thumb-select').nth(2).click();
  assert.notEqual(await page.locator('#home-model-cover').getAttribute('src'),firstCover,'Tap/click a thumbnail to make it primary');
  const another=page.waitForEvent('filechooser');
  await page.locator('.lab-character-home__plus').click();
  await (await another).setFiles(mockPhotos.slice(3));
  assert.equal(await page.locator('#home-model-count').textContent(),'8/8');
  assert.equal(await page.locator('#home-model-thumbs .lab-character-home__thumb').count(),8);
  await page.locator('.lab-character-home__plus').click();
  assert.match(await page.locator('#home-model-status').textContent(),/8\/8/,'Maximum is explained in the card');
  assert.equal(uploadCount,startUploads,'Selecting all eight stays local');
  assert.equal(jobCount,startJobs);assert.equal(quoteCount,startQuotes);
  await page.locator('.lab-character-home__action').click();
  await page.waitForURL('**/full-editorial.html**');
  await page.locator('#model-thumbs img').first().waitFor({state:'visible'});
  assert.equal(await page.locator('#panel-model').isVisible(),true,'Explicit Create opens Identity directly');
  assert.equal(await page.locator('#editorial-hero').isVisible(),false,'Arrival hero is skipped');
  assert.equal(await page.locator('[data-source-view="casting"]').getAttribute('aria-pressed'),'true','Uploaded photos appear within the same casting workflow');
  assert.equal(await page.locator('#model-thumbs .editorial-model-card').count(),1,'Eight views are one selected character');
  assert.equal(await page.locator('#model-thumbs .editorial-model-extra-thumb').count(),7,'All eight reference photos arrive in order');
  assert.equal(new URL(page.url()).searchParams.has('modelPhoto'),false,'Consumed token removed from URL');
  await page.locator('#step-next').click();
  assert.equal(await page.locator('#panel-style').isVisible(),true,'Loaded model satisfies Identity');
  await page.locator('#editorial-top-back:visible, #step-back:visible').first().click();
  assert.equal(await page.locator('#model-thumbs .editorial-model-extra-thumb').count(),7,'Back retains every view');
  assert.equal(uploadCount,startUploads,'Transfer stays local until explicit credit review');
  assert.equal(jobCount,startJobs);assert.equal(quoteCount,startQuotes);
  await page.close();
 }
 // Chrome Desert's homepage CTA has a distinct two-step path; no generation on navigation.
 for(const width of [1440,390]){
  const page=await browser.newPage({viewport:{width,height:900}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const beforeJobs=jobCount,beforeQuotes=quoteCount;
  await page.goto('http://127.0.0.1:4179/lab/index.html',{waitUntil:'domcontentloaded'});
  await page.locator('#featured-photo-pack .pv-photo-pack-action').click();
  await page.waitForURL('**/full-editorial.html?world=chrome-desert');
  await page.locator('#editorial-world-preset').waitFor({state:'visible'});
  assert.equal(await page.locator('#panel-model').isVisible(),true,'World CTA opens Identity directly');
  assert.equal(await page.locator('#panel-style').isVisible(),false,'Styling is optional');
  assert.match(await page.locator('#progress-title').textContent(),/1 \/ 2/);
  try{
   await page.waitForFunction(()=>document.querySelectorAll('#location-thumbs img').length===2,null,{timeout:8000});
  }catch(error){
   const diagnostic=await page.evaluate(()=>({
    status:document.querySelector('#editorial-status')?.textContent,
    thumbnails:document.querySelectorAll('#location-thumbs img').length,
    worldLink:location.href,
    scenery:performance.getEntriesByType('resource').filter(r=>r.name.includes('chrome-desert')).map(r=>({name:r.name,status:r.responseStatus,duration:r.duration})),
    thumbnailMarkup:document.querySelector('#location-thumbs')?.innerHTML.slice(0,500),
    hasFile:typeof File
   }));
   throw new Error('Chrome Desert world references missing: '+JSON.stringify(diagnostic)+' / '+errors.join('|'),{cause:error});
  }
  assert.equal(jobCount,beforeJobs);
  assert.equal(quoteCount,beforeQuotes);
  await page.locator('#casting-reference-gallery .atelier-reference').first().click();
  await page.waitForFunction(()=>!document.getElementById('step-next').disabled);
  await page.locator('#step-next').click();
  assert.equal(await page.locator('#panel-generate').isVisible(),true,'Choose subject to go straight to review');
  assert.equal(await page.locator('#editorial-review-world').isVisible(),true);
  assert.match(await page.locator('#review-location-text').textContent(),/Chrome Desert/);
  await page.waitForFunction(()=>/^\d[\d,]* credits$/.test(document.getElementById('editorial-cost').textContent),null,{timeout:12000});
  assert.ok(quoteCount>=beforeQuotes+4,'Receives actual four-shot quotes');
  assert.equal(jobCount,beforeJobs,'Review never submits a paid job');
  assert.ok(quotedPrompts.some(p=>p.includes('Curated environment preset: Chrome Desert')),'Quote uses curated direction');
  await page.locator('#editorial-review-world [data-edit-step="3"]').click();
  assert.equal(await page.locator('#panel-mood').isVisible(),true,'Location can be edited');
  await page.locator('#step-next').click();
  assert.equal(await page.locator('#panel-generate').isVisible(),true,'Edit returns to review');
  const dimensions=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:innerWidth}));
  assert.ok(dimensions.scroll<=dimensions.viewport+3,'No horizontal overflow: '+JSON.stringify(dimensions));
  assert.equal(errors.length,0,'Browser exceptions: '+errors.join(' | '));
  await page.screenshot({path:'test-results/editorial/'+width+'-chrome-desert-world.png'});
  await page.close();
 }
 console.log('PASS Full Editorial 1440/390 steps, uploads, inline live quote, stale/expired quote guards, one-click batch, no ambiguous retries, real result assets and overflow');
}finally{await browser.close();server.close()}

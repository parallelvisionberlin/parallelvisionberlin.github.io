// Synthetic accounts and intercepted APIs only. No provider or payment requests.
import assert from 'node:assert/strict';
import {beautyAutoRatio} from '../lab/beauty-settings.js';
import http from 'node:http';
import {readFileSync,existsSync,statSync,mkdirSync} from 'node:fs';
import {resolve,extname,relative} from 'node:path';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(pathToFileURL(process.env.PV_PLAYWRIGHT_MODULE).href);
const root=resolve('.'),photo=readFileSync('lab/visuals/beauty/beauty-veil-editorial.webp');
const account=`const listeners=[];const role=window.__beautyRole||'guest';const account={isSignedIn:role!=='guest',user:{id:'user_BeautyTest',firstName:'Beauty',lastName:'Test'},session:role==='guest'?null:{id:'sess_BeautyTest',getToken:async()=> 'synthetic-token'},addListener:fn=>listeners.push(fn),openSignIn:()=>{window.__signins=(window.__signins||0)+1},signOut:async()=>{account.isSignedIn=false;account.session=null;for(const fn of listeners)fn()}};window.__beautyAccount=account;export const loadLabAccount=async()=>account;`;
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname,path=resolve(root,'.'+decodeURIComponent(pathname));
 if(relative(root,path).startsWith('..')||!existsSync(path)||!statSync(path).isFile())return res.writeHead(404).end();
 res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.avif':'image/avif'})[extname(path)]||'application/octet-stream');
 res.end(pathname==='/lab/native-account.js'?account:readFileSync(path));
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const base='http://127.0.0.1:'+server.address().port,browser=await chromium.launch({headless:true,executablePath:process.env.PV_CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
mkdirSync('test-results',{recursive:true});
async function scenario({role='customer',width=1448,height=1086,malformed=false,delayed=false,submitFailure=false,pendingJob=false,motion='reduce'}={}){
 const context=await browser.newContext({viewport:{width,height},hasTouch:width<=390,reducedMotion:motion}),page=await context.newPage();
 page.setDefaultTimeout(10000);
 await context.addInitScript(value=>{window.__beautyRole=value},role);
 const calls=[],quotes=[],jobs=[],errors=[],sources=new Map(),missingSources=new Set();let submits=0,uploads=0;
 page.on('pageerror',error=>errors.push(error.message));
 await page.route('https://**/*',async route=>{
  const request=route.request(),url=new URL(request.url());
  if(url.hostname!=='parallel-vision-lab.parallelvision.workers.dev')return route.abort();
  // Public homepage currency/traffic calls are not private Studio requests.
  // Only these exact endpoints/methods are mocked; every other Worker call
  // still requires the synthetic token and is counted for guest isolation.
  if(url.pathname==='/api/public/local-currency'&&request.method()==='GET'){
   assert.equal(request.headers().authorization,undefined,'Public currency must not carry private credentials');
   return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({currency:'EUR',rate:1,approximate:true,locale:'de-DE'})});
  }
  if(url.pathname==='/api/public/traffic'&&request.method()==='POST'){
   assert.equal(request.headers().authorization,undefined,'Public traffic must not carry private credentials');
   return route.fulfill({status:204,body:''});
  }
  calls.push({path:url.pathname,method:request.method()});
  assert.equal(request.headers().authorization,'Bearer synthetic-token',request.method()+' '+url.pathname+' requires session authorization');
  let result={};
  if(url.pathname==='/api/session')result={owner:role==='owner',customer:role!=='owner',balanceCredits:500,generationReady:true,billingReady:true,config:{enabled:true}};
  else if(url.pathname==='/api/uploads'){uploads++;result={id:'photo-'+uploads};sources.set(result.id,{body:request.postDataBuffer(),contentType:request.headers()['content-type']});}
  else if(url.pathname==='/api/quotes'){
   const body=request.postDataJSON(),number=quotes.length+1;
   const quoted={id:'quote-'+number,creditCost:malformed?'23':number===1?23:31,expiresAt:Date.now()+240000,settings:{...body.settings,aspectRatio:body.settings.referenceMode==='references'&&body.settings.aspectRatio==='auto'?'16:9':body.settings.aspectRatio,referenceSourceIds:body.referenceSourceIds}};quotes.push(quoted);
   if(delayed&&number===1)await new Promise(done=>setTimeout(done,1100));result=quoted;
  }else if(url.pathname==='/api/jobs'&&request.method()==='POST'){
   submits++;const body=request.postDataJSON();assert.equal(body.confirm,true);const q=quotes.find(q=>q.id===body.quoteId);assert.ok(q);
   if(submitFailure)return route.abort('failed');
   const job={id:'job-'+submits,status:pendingJob?'queued':'completed',outputId:pendingJob?null:'output-'+submits,createdAt:Date.now(),settings:q.settings};jobs.unshift(job);result={job};
  }else if(url.pathname==='/api/jobs'){
   result={jobs,activeJobs:jobs.filter(job=>['submitting','queued','running','saving'].includes(job.status))};
  }else if(url.pathname.startsWith('/api/jobs/')){
   result={job:jobs.find(job=>job.id===url.pathname.split('/').pop())};
  }
  else if(url.pathname.startsWith('/api/assets/')){
   const id=url.pathname.split('/').pop();
   if(missingSources.has(id))return route.fulfill({status:404,contentType:'application/json',body:'{}'});
   return route.fulfill({status:200,...(sources.get(id)||{contentType:'image/webp',body:photo})});
  }
  return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(result)});
 });
 await page.goto(base+'/lab/beauty.html');await page.waitForFunction(()=>!!window.__beautyAccount);
 if(role!=='guest')await page.locator('#beauty-account').waitFor({state:'visible'});
 return {context,page,calls,quotes,jobs,errors,sources,missingSources,get submits(){return submits},get uploads(){return uploads}};
}
const input={name:'portrait.webp',mimeType:'image/webp',buffer:photo};
const hairTab=(scope,setting)=>scope.locator('[data-hair-tab="'+setting+'"]');
async function testPhoto(page,width,height,colour){
 const data=await page.evaluate(({width,height,colour})=>{const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const ctx=canvas.getContext('2d');ctx.fillStyle=colour;ctx.fillRect(0,0,width,height);return canvas.toDataURL('image/png').split(',')[1];},{width,height,colour});
 return {name:`source-${width}x${height}.png`,mimeType:'image/png',buffer:Buffer.from(data,'base64')};
}
try{
 for(const [width,height] of [[1920,900],[1440,800],[1366,768],[1280,720],[1024,768]]){
  const s=await scenario({role:'guest',width,height}),{page}=s;
  await page.evaluate(()=>document.fonts.ready);
  const layout=await page.evaluate(()=>{
   const bounds=selector=>{const r=document.querySelector(selector).getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right};};
   return {title:bounds('h1'),photo:bounds('.beauty-photo'),notes:bounds('#beauty-direction'),panel:bounds('.beauty-edit-panel'),ratio:bounds('#beauty-ratio'),button:bounds('#beauty-generate'),height:innerHeight,width:innerWidth,scrollWidth:document.documentElement.scrollWidth};
  });
  assert.ok(layout.button.bottom<=height-12,'Generate fits the first viewport at '+width+'x'+height+': '+JSON.stringify(layout));
  assert.ok(layout.button.top>=layout.panel.top+8&&layout.button.bottom<=layout.panel.bottom-5,'Generate remains inside the visible Edit Look panel at '+width+'x'+height+': '+JSON.stringify(layout));
  assert.ok(layout.ratio.bottom<=layout.photo.bottom-8,'Aspect ratio stays visible above the bottom of the hero at '+width+'x'+height+': '+JSON.stringify(layout));
  assert.ok(layout.notes.bottom+8<=layout.button.top,'Creative direction and Generate never overlap at '+width+'x'+height+': '+JSON.stringify(layout));
  assert.ok(layout.title.bottom<=layout.photo.top && layout.photo.right+8<=layout.panel.left,'Title and upload canvas sit together to the left of Edit Look');
  assert.ok(layout.panel.left>=0 && layout.panel.right<=width && layout.scrollWidth<=width,'Workspace fits horizontally');
  const composition=await page.evaluate(()=>{
   const photo=document.querySelector('#beauty-photo-drop'),gallery=document.querySelector('#beauty-looks-list');
   return {
    fabric:getComputedStyle(photo).backgroundImage,
    galleryTop:gallery.getBoundingClientRect().top,
    galleryScrolls:gallery.scrollWidth>gallery.clientWidth,
    galleryCount:gallery.querySelectorAll('[data-look]').length,
    title:getComputedStyle(document.querySelector('h1')).fontSize
   };
  });
  assert.match(composition.fabric,/alter-fabric-20261205\.webp/);
  assert.ok(composition.galleryTop>=layout.panel.bottom && composition.galleryScrolls);
  assert.equal(composition.galleryCount,20);
  assert.ok(parseFloat(composition.title)<=46);
  await page.locator('.beauty-breadcrumb button').click({trial:true});
  assert.equal(await page.locator('link[rel="icon"]').getAttribute('href'),'./branding/pv-mark.png');
  await page.locator('#beauty-generate').click({trial:true});
  await page.screenshot({path:'test-results/beauty-fit-'+width+'x'+height+'.png',fullPage:true});
  await s.context.close();
 }
 // Visual shortcuts must control the native fields used by credit quotes and generation.
 {
  const s=await scenario({role:'guest',width:1448}),{page}=s;
  assert.equal(await page.locator('[data-beauty-choice]').count(),90,'All 30 Hair choices and independent Original controls are present');
  const src=await page.locator('.beauty-looks-list .beauty-look-photo').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('src')));
  assert.equal(src.length,20,'Twenty editorial cards are in the archive');
  assert.equal(new Set(src).size,20,'Every editorial direction has a distinct photographic asset');

  assert.equal(await page.locator('.beauty-looks-arrow').count(),0,'Removed arrow controls are absent, including from keyboard focus');
  // Larger cards intentionally overflow; keyboard/arrows must reach every card.
  const fit=await page.locator('.beauty-looks-list').evaluate(track=>{
   const rect=track.getBoundingClientRect();
   return [...track.querySelectorAll('[data-look]')].every(card=>{
    const r=card.getBoundingClientRect();
    return r.left>=rect.left-1&&r.right<=rect.right+1;
   });
  });
  assert.equal(fit,false,'The archive is a continuous scrollable track, not a forced six-column grid');
  const originalDirection=await page.locator('#beauty-direction').inputValue();
  await page.locator('.beauty-looks-heading strong').hover();
  await page.mouse.wheel(0,160);
  await page.waitForFunction(()=>document.querySelector('#beauty-looks-list').scrollLeft>0);
  assert.equal(await page.locator('#beauty-direction').inputValue(),originalDirection,'Wheel scrolling over the heading does not select a look');
  await page.locator('[data-look="natural"]').focus();
  assert.equal(await page.locator('#beauty-direction').inputValue(),originalDirection,'Browsing does not apply a look');
  await page.keyboard.press('ArrowLeft');
  assert.equal(await page.locator('[data-look="editorial"]').evaluate(el=>document.activeElement===el),true,'Left key moves focus back');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  assert.match(await page.locator('#beauty-direction').inputValue(),/natural light/i,'Enter applies the focused look');
  await page.locator('[data-beauty-choice="beauty-makeup"][data-value="bold"]').click();
  assert.equal(await page.locator('#beauty-makeup').inputValue(),'bold','Makeup card changes the generation setting');
  await page.locator('#beauty-reset-look').click();
  assert.equal(await page.locator('#beauty-makeup').inputValue(),'keep','Reset returns editing settings to defaults');
  await page.locator('[data-look="night"]').click();
  assert.match(await page.locator('#beauty-direction').inputValue(),/low-key evening/i,'Editorial mood cards produce real creative directions');
  await page.locator('[data-look="goldenhour"]').click();
  assert.equal(await page.locator('#beauty-color').inputValue(),'warm','Golden Hour applies warm colour');
  assert.equal(await page.locator('#beauty-light').inputValue(),'window','Golden Hour applies window light');
  await page.locator('[data-look="silverhalo"]').click();
  assert.equal(await page.locator('#beauty-color').inputValue(),'mono','Silver Halo applies monochrome');
  assert.equal(await page.locator('#beauty-light').inputValue(),'rim','Silver Halo applies rim lighting');

  await s.context.close();
 }

 // Compact selection is immediate; explicit Expand opens a reversible reference inspection.
 for(const width of [1440,390,320]){
  const s=await scenario({role:'customer',width,height:900}),{page}=s;
  const panel=page.locator('#beauty-panel-makeup'),grid=panel.locator('.beauty-choice-list');
  const tile=grid.locator('[data-value="pin-up"]');
  await tile.scrollIntoViewIfNeeded();
  const initialScroll=await grid.evaluate(el=>el.scrollTop);
  const requestCount=s.calls.length;
  if(width===1440)await tile.press('Enter');else await tile.tap();
  const selection=page.locator('#beauty-makeup'),open=page.locator('#beauty-reference-open');
  const expected=await tile.locator('.beauty-choice-photo').getAttribute('data-full-preview');
  const scrollTop=await grid.evaluate(el=>el.scrollTop);
  assert.equal(scrollTop,initialScroll);
  const dialog=page.locator('#beauty-reference-dialog');
  assert.equal(await selection.inputValue(),'pin-up');
  assert.equal(await tile.getAttribute('aria-pressed'),'true');
  assert.equal(await dialog.evaluate(el=>el.open),false,'Compact makeup selection must not open the expanded deck');
  await open.click();
  assert.equal(await dialog.evaluate(el=>el.open),true);
  assert.equal(await dialog.locator('img').getAttribute('src'),expected);
  await dialog.locator('img').evaluate(img=>img.decode());
  const colorTrigger=dialog.locator('#beauty-draft-color summary');
  assert.equal(await dialog.getByRole('radio').count(),0,'Choices stay collapsed on entry');
  assert.ok((await dialog.locator('img').boundingBox()).width>(await tile.boundingBox()).width*2);
  await colorTrigger.press('Enter');
  assert.equal(await dialog.getByText('Suggested for this look: Classic Red').isVisible(),true);
  const keepShade=dialog.getByRole('group',{name:'Lip color'}).getByRole('radio',{name:'Original'});
  assert.equal(await keepShade.isChecked(),true);
  await keepShade.press('ArrowRight');
  assert.equal(await dialog.getByRole('radio',{name:'Nude'}).isChecked(),true);
  await dialog.getByRole('radio',{name:'Berry'}).check();
  assert.match(await colorTrigger.innerText(),/Berry/);
  await colorTrigger.press('Enter');
  await page.keyboard.press('Escape');
  assert.equal(await dialog.evaluate(el=>el.open),true,'Escape first dismisses the open picker');
  await dialog.screenshot({path:'test-results/beauty-customize-'+width+'.png'});
  if(width===320)await dialog.getByRole('button',{name:'Cancel',exact:true}).click();else await page.keyboard.press('Escape');
  await open.evaluate(el=>new Promise(resolve=>requestAnimationFrame(()=>resolve())));
  assert.equal(await selection.inputValue(),'pin-up','Cancel preserves the compact selection');
  assert.equal(await page.locator('#beauty-lip-color').inputValue(),'keep');
  assert.equal(await grid.evaluate(el=>el.scrollTop),scrollTop);
  assert.equal(await open.evaluate(el=>document.activeElement===el),true);
  assert.equal(s.calls.length,requestCount);
  await open.click();await page.keyboard.press('Escape');
  assert.equal(await open.evaluate(el=>document.activeElement===el),true);
  await grid.locator('[data-value="graphic"]').click();
  assert.equal(await selection.inputValue(),'graphic');
  assert.equal(await dialog.evaluate(el=>el.open),false);
  await open.click();
  const preview=dialog.getByRole('img',{name:'Graphic liner makeup preview'});
  await preview.evaluate(img=>img.decode());
  assert.equal(await preview.evaluate(img=>img.naturalWidth),896);
  assert.equal(await dialog.getByText('Preset reference',{exact:true}).isVisible(),true);
  await dialog.screenshot({path:'test-results/beauty-graphic-preview-'+width+'.png'});
  await page.keyboard.press('Escape');
  const label=grid.locator('[data-value="no-makeup"] .beauty-choice-name');
  assert.ok(await label.evaluate(el=>el.scrollWidth<=el.clientWidth));
  await s.context.close();
 }

 // All five tabs share one reversible edit and one final validated quote.
 for(const width of [1440,390,320]){
  const s=await scenario({width,height:width===320?568:850}),{page}=s;
  const dialog=page.locator('#beauty-reference-dialog'),expand=page.getByRole('button',{name:'Expand Edit Look',exact:true});
  const apply=dialog.getByRole('button',{name:'Apply Look',exact:true});
  const tab=name=>dialog.getByRole('tab',{name,exact:true});
  const card=(name,value)=>dialog.locator('#expanded-gallery-'+name+' button[value="'+value+'"]');
  const readScroll=gallery=>gallery.evaluate(el=>[el.scrollLeft,el.scrollTop]);
  await page.locator('#beauty-photo').setInputFiles(input);
  await page.getByRole('button',{name:/Generate · 23 credits/}).waitFor();
  const count=s.quotes.length;
  let geometry,compactGeometry;
  for(const name of ['makeup','hair','skin','light','color']){
   await page.locator('#beauty-tab-'+name).click();
   const compactCards=page.locator('#beauty-panel-'+name+' .beauty-choice-list button:visible');
   const compactTile=await compactCards.first().boundingBox();
   const gridFits=await compactCards.evaluateAll(cards=>{
    const rects=cards.map(card=>card.getBoundingClientRect());
    return rects.every((r,i)=>Math.abs(r.width-r.height)<1 && Math.abs(r.width-rects[0].width)<1 && (i<3 || r.top>=rects[i-3].bottom+1));
   });
   assert.ok(gridFits,'Every compact row has non-overlapping square cards in '+name);
   if(!compactGeometry)compactGeometry=compactTile;
   assert.ok(Math.abs(compactTile.width-compactGeometry.width)<=1 && Math.abs(compactTile.height-compactGeometry.height)<=1,'Compact geometry: '+width+'/'+name+' '+JSON.stringify([compactTile,compactGeometry]));
   await expand.click();
   assert.equal(await dialog.locator('.expanded-tabs [aria-selected=true]').getAttribute('id'),'expanded-tab-'+name);
   const grid=dialog.locator(name==='hair'?'#expanded-gallery-hair .expanded-gallery:visible':'#expanded-gallery-'+name);
   const tiles=grid.locator('.expanded-card');
   const metrics=await tiles.evaluateAll(items=>items.map(item=>{
    const box=item.getBoundingClientRect(),img=item.firstElementChild.getBoundingClientRect(),label=item.lastElementChild;
    return [box.width,box.height,img.width,img.height,label.scrollWidth<=label.clientWidth+1];
   }));
   if(!geometry)geometry=metrics[0];
   for(const item of metrics){
    assert.ok(item[4] && item.slice(0,4).every((n,i)=>Math.abs(n-geometry[i])<=1.1),'Expanded geometry: '+width+'/'+name);
   }
   assert.ok(await grid.evaluate(el=>{
    const cards=[...el.children].map(c=>c.getBoundingClientRect());
    return el.scrollWidth<=el.clientWidth+1 && cards[0].top===cards[2].top && cards[3].top>cards[0].bottom;
   }),'Three stable columns in catalog order');
   const frame=await dialog.locator('.beauty-reference-frame').boundingBox();
   assert.ok(Math.abs(frame.width-frame.height)<=1,'Square reference preview');
   const modal=await dialog.boundingBox(), viewport=page.viewportSize();
   assert.ok(modal.x>=10 && modal.y>=10 && modal.x+modal.width<=viewport.width-10 && modal.y+modal.height<=viewport.height-10,'Original workspace remains visible around the modal');
   if(width>=390)assert.ok(metrics[0][0]>compactTile.width+2,'Expanded presets exceed compact card width at '+width);
   const listBox=await grid.boundingBox();
   if(width>650)assert.ok(listBox.x+listBox.width<=frame.x);
   else assert.ok(frame.y+frame.height<=listBox.y+1);
   await page.keyboard.press('Escape');
   assert.ok(await expand.evaluate(el=>el===document.activeElement));
  }
  await page.locator('#beauty-tab-makeup').click();await expand.click();
  if(width===1440){
   const list=dialog.locator('#expanded-gallery-makeup');
   const top=await page.evaluate(()=>scrollY);
   await dialog.locator('.beauty-reference-frame').hover();
   await page.mouse.wheel(0,310);
   await page.waitForFunction(()=>document.querySelector('#expanded-gallery-makeup').scrollTop>0);
   assert.equal(await page.evaluate(()=>scrollY),top);
   await list.evaluate(el=>el.scrollTop=0);
  }
  await card('makeup','twiggy-lashes').click();
  const caption=dialog.locator('.expanded-description'),title=dialog.locator('#beauty-reference-title');
  assert.match(await caption.innerText(),/individually painted lower lashes/);
  assert.ok(await title.evaluate(el=>parseFloat(getComputedStyle(el).fontSize)<=18));
  const photoBox=await dialog.locator('.beauty-reference-frame').boundingBox();
  for(const el of [title,caption]){
   const box=await el.boundingBox();
   assert.ok(box && box.x>=photoBox.x && box.y>=photoBox.y && box.x+box.width<=photoBox.x+photoBox.width+1 && box.y+box.height<=photoBox.y+photoBox.height+1,'Title and description sit inside the photograph');
  }
  if(width<=390){
   const browse=await dialog.locator('.expanded-browse').boundingBox();
   const intensity=await dialog.locator('.expanded-intensity').boundingBox();
   assert.ok(browse.y>=photoBox.y+photoBox.height && browse.y>=intensity.y+intensity.height,'Browse buttons leave the photograph and intensity control clear');
  }
  const first=card('makeup','clean-girl');await first.click();
  assert.match(await dialog.locator('.beauty-reference-frame').evaluate(el=>el.style.getPropertyValue('--preview-thumb')),/clean-girl-card/);
  const image=dialog.locator('#beauty-reference-image');
  await image.evaluate(img=>img.decode());
  assert.equal(await image.evaluate(img=>img.naturalWidth),896);
  await card('makeup','vinyl').click();
  await image.evaluate(img=>img.decode());assert.equal(await image.evaluate(img=>img.naturalWidth),896);
  await first.click();
  await dialog.locator('#beauty-draft-finish summary').click();
  await dialog.getByRole('radio',{name:'Gloss',exact:true}).check();
  const makeupScroll=await readScroll(dialog.locator('#expanded-gallery-makeup'));
  await tab('Hair').click();await card('hair','natural-afro').click();
  await image.evaluate(img=>img.decode());assert.ok(await image.evaluate(img=>img.naturalWidth>=1024));
  if(width<651){
   const shade=hairTab(dialog,'beauty-hair-color');
   await shade.tap();
   await card('hair','silver').tap();
   const nextColor=await card('hair','silver').evaluate(button=>button.nextElementSibling.textContent);
   await dialog.getByRole('button',{name:'Next reference'}).tap();
   assert.equal(await dialog.locator('#beauty-reference-title').innerText(),nextColor);
   assert.equal(await shade.getAttribute('aria-selected'),'true');
   assert.match(await hairTab(dialog,'beauty-hair').innerText(),/Natural Afro/);
   await hairTab(dialog,'beauty-hair').tap();
   assert.equal(await page.evaluate(()=>visualViewport.scale),1);
  }
  await card('hair','finger-waves').click();
  const intensity=dialog.getByRole('slider',{name:'Intensity'});
  await intensity.fill('70');
  const compare=dialog.getByRole('button',{name:'Original',exact:true});
  await compare.click();
  assert.equal(await image.getAttribute('src'),await page.locator('#beauty-photo-preview').getAttribute('src'));
  await compare.click();
  assert.match(await image.getAttribute('src'),/finger-waves/);
  assert.equal(await page.locator('#beauty-strength').inputValue(),'50');
  await hairTab(dialog,'beauty-hair-color').click();
  await card('hair','rich-copper').click();
  await hairTab(dialog,'beauty-hair').click();
  await tab('Makeup').click();
  assert.match(await dialog.locator('#beauty-draft-finish summary').innerText(),/Gloss/);
  assert.deepEqual(await readScroll(dialog.locator('#expanded-gallery-makeup')),makeupScroll);
  assert.equal(await page.locator('#beauty-makeup').inputValue(),'keep');
  assert.equal(await page.locator('#beauty-hair').inputValue(),'keep');
  assert.equal(s.quotes.length,count);assert.equal(s.submits,0);
  await image.evaluate(img=>img.decode());
  assert.ok(await apply.evaluate(el=>{const r=el.getBoundingClientRect();return r.bottom<=innerHeight && r.right<=innerWidth;}));
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await dialog.screenshot({path:'test-results/beauty-expanded-'+width+'.png'});
  await page.screenshot({path:'test-results/beauty-floating-workspace-'+width+'.png'});
  await apply.click();await page.getByRole('button',{name:/Generate · 31 credits/}).waitFor();
  assert.equal(s.quotes.length,count+1);
  assert.equal(await page.locator('#beauty-makeup').inputValue(),'clean-girl');
  assert.equal(await page.locator('#beauty-hair').inputValue(),'finger-waves');
  assert.equal(await page.locator('#beauty-hair-color').inputValue(),'rich-copper');
  assert.equal(await page.locator('#beauty-strength').inputValue(),'70');
  const settings=s.quotes.at(-1).settings;
  assert.deepEqual(settings.referenceSourceIds,['photo-1','photo-2','photo-3','photo-4']);
  assert.match(settings.prompt,/gloss/i);
  const expectedFiles=['atelier/alter-makeup-clean-girl-20261119.webp','references/hair/04-finger-waves.webp','references/hair/26-rich-copper.webp'];
  expectedFiles.forEach((file,i)=>assert.deepEqual(s.sources.get('photo-'+(i+2)).body,readFileSync('lab/visuals/beauty/'+file)));
  await expand.click();await card('makeup','bold').click();await tab('Hair').click();await card('hair','sleek-bun').click();
  await dialog.getByRole('button',{name:'Reset',exact:true}).click();
  assert.equal(await intensity.inputValue(),'50');
  await dialog.getByRole('button',{name:'Cancel',exact:true}).click();
  await expand.click();assert.equal(await intensity.inputValue(),'70');assert.equal(await first.getAttribute('aria-pressed'),'true');
  await tab('Hair').click();assert.equal(await card('hair','finger-waves').getAttribute('aria-pressed'),'true');
  await apply.click();await page.waitForTimeout(250);assert.equal(s.quotes.length,count+1);assert.equal(s.submits,0);
  if(width===1440){
   await page.locator('#beauty-generate').click();await page.waitForFunction(()=>!document.getElementById('beauty-result').hidden);
   assert.equal(s.submits,1);assert.deepEqual(s.jobs[0].settings,settings);
  }
  await page.locator('#beauty-reset-look').click();assert.equal(await page.locator('#beauty-hair-color').inputValue(),'keep');
  assert.equal(await page.locator('#beauty-lip-finish').inputValue(),'keep');
  const quick=page.getByRole('combobox',{name:'Quick select makeup'});
  assert.equal(await quick.isVisible(),true);await quick.selectOption('graphic');
  assert.equal(await dialog.isVisible(),false);
  assert.equal(await page.locator('#beauty-panel-makeup [data-value="graphic"]').getAttribute('aria-pressed'),'true');
  assert.deepEqual(s.errors,[]);await s.context.close();
 }
 // Quote-bound lip controls: a late price must never win over an applied edit.
 {
  const s=await scenario({delayed:true}),{page}=s;
  const open=page.locator('#beauty-reference-open'), dialog=page.locator('#beauty-reference-dialog');
  const color=dialog.getByRole('group',{name:'Lip color'}),finish=dialog.getByRole('group',{name:'Lip finish'});
  const openColor=()=>dialog.locator('#beauty-draft-color summary').click();
  const openFinish=()=>dialog.locator('#beauty-draft-finish summary').click();
  const apply=dialog.getByText('Apply Look',{exact:true});
  await open.click();assert.equal(await dialog.locator('img').isVisible(),false);await apply.click();
  await Promise.all([page.waitForRequest(r=>r.url().endsWith('/api/quotes')),page.locator('#beauty-photo').setInputFiles(input)]);
  await open.click();await openColor();await color.getByRole('radio',{name:'Classic Red',exact:true}).check();await apply.click();
  await page.getByRole('button',{name:/Generate · 31 credits/}).waitFor();
  assert.deepEqual(s.quotes.at(-1).settings.referenceSourceIds,['photo-1']);
  assert.match(s.quotes.at(-1).settings.prompt,/classic red lip colour/);
  assert.match(s.quotes.at(-1).settings.prompt,/Preserve the lip finish from the original photograph/);
  const n=s.quotes.length;
  await open.click();await apply.click();await page.waitForTimeout(240);assert.equal(s.quotes.length,n);
  const tile=page.locator('[data-beauty-choice="beauty-makeup"][data-value="old-hollywood"]');
  await tile.click();await open.click();await openColor();assert.equal(await color.getByRole('radio',{name:'Original'}).isChecked(),true);
  await openFinish();await finish.getByRole('radio',{name:'Gloss',exact:true}).check();await apply.click();
  await page.waitForFunction(()=>document.getElementById('beauty-generate').textContent.includes('credits'));
  assert.match(s.quotes.at(-1).settings.prompt,/Preserve the lip colour from Reference 2/);
  await tile.click();await open.click();await openFinish();assert.equal(await finish.getByRole('radio',{name:'Gloss'}).isChecked(),true);
  await openColor();await color.getByRole('radio',{name:'Nude',exact:true}).check();await apply.click();
  await page.waitForFunction(()=>document.getElementById('beauty-generate').textContent.includes('credits'));
  assert.deepEqual(s.quotes.at(-1).settings.referenceSourceIds,['photo-1','photo-2']);
  assert.match(s.quotes.at(-1).settings.prompt,/nude lip colour/);
  assert.doesNotMatch(s.quotes.at(-1).settings.prompt,/crimson/);
  assert.equal(s.submits,0);await page.locator('#beauty-generate').click();
  await page.waitForFunction(()=>!document.getElementById('beauty-result').hidden);
  assert.deepEqual(s.jobs[0].settings,s.quotes.at(-1).settings);assert.equal(s.submits,1);
  await page.locator('#beauty-reset-look').click();assert.equal(await page.locator('#beauty-lip-color').inputValue(),'keep');
  await s.context.close();
 }
 // Approved three-row editor, real bidirectional wheel/trackpad/drag/touch navigation.
 for(const width of [1440,390]){
  const s=await scenario({role:'guest',width,height:900}),{page}=s;
  const unchanged=()=>page.evaluate(()=>({values:['makeup','hair','skin','light','color','strength','direction'].map(k=>document.getElementById('beauty-'+k).value),selected:[...document.querySelectorAll('[data-look]')].map(n=>n.getAttribute('aria-pressed'))}));
  const initial=await unchanged();
  // Hidden-tab assets must be requested before any category is activated.
  await page.waitForFunction(()=>{
   const urls=[...document.querySelectorAll('.beauty-preset-group[hidden] .beauty-choice-photo:not([data-beauty-original])')].map(el=>new URL(el.style.backgroundImage.slice(5,-2),document.baseURI).href);
   const loaded=new Set(performance.getEntriesByType('resource').map(e=>e.name));
   return urls.length===54&&urls.every(url=>loaded.has(url));
  },null,{timeout:15000});

  const makeupTile=await page.locator('#beauty-panel-makeup .beauty-choice-list button').first().boundingBox();
  for(const tab of ['makeup','hair','skin','light','color']){
   await page.locator('#beauty-tab-'+tab).click();
   const geometry=await page.locator('#beauty-panel-'+tab+' .beauty-choice-list:visible').evaluate(el=>{
    const buttons=[...el.children].filter(button=>!button.hidden);const rects=buttons.map(n=>n.getBoundingClientRect());
    return {count:buttons.length,rows:new Set(rects.map(r=>Math.round(r.top))).size,cols:new Set(rects.map(r=>Math.round(r.left))).size,clipped:rects.some(r=>r.bottom>el.getBoundingClientRect().bottom+1)};
   });
   assert.equal(geometry.count,tab==='makeup'?31:tab==='hair'?25:9);
   assert.equal(geometry.rows,Math.ceil(geometry.count/3));
   assert.equal(geometry.cols,3);
   if(geometry.rows>3)assert.ok(geometry.clipped);
  }
  await page.locator('#beauty-tab-hair').click();
  const hairPanel=page.locator('#beauty-panel-hair');
  for(const [setting,count,first] of [
   ['beauty-hair',25,['keep','high-ponytail','blunt-bob']],
   ['beauty-hair-color',7,['keep','platinum-blonde','silver']]
  ]){
   await hairTab(hairPanel,setting).click();
   const grid=hairPanel.locator('.beauty-choice-list:visible'),tiles=grid.locator('button');
   assert.equal(await grid.count(),1);
   assert.equal(await tiles.count(),count);
   assert.deepEqual(await tiles.evaluateAll(cards=>cards.slice(0,3).map(card=>card.dataset.value)),first);
   assert.ok(await tiles.evaluateAll((items,id)=>items.every(card=>card.dataset.beautyChoice===id),setting));
   assert.equal(await grid.evaluate(el=>el.scrollTop),0);
   for(const tile of await tiles.all()){
    const box=await tile.boundingBox();
    assert.ok(Math.abs(box.width-makeupTile.width)<=1 && Math.abs(box.height-makeupTile.height)<=1,'Hair cards match Makeup at '+width);
    if(await tile.getAttribute('data-value')==='keep')continue;
    const shown=await tile.evaluate(async button=>{
     const photo=button.querySelector('.beauty-choice-photo'),img=new Image();
     img.src=photo.style.backgroundImage.slice(5,-2);await img.decode();
     const rect=photo.getBoundingClientRect(),label=button.querySelector('.beauty-choice-name').getBoundingClientRect();
     return getComputedStyle(photo).backgroundSize==='cover'&&rect.width>0&&rect.height>0&&label.top>=rect.top && Math.abs(label.bottom-rect.bottom)<=1;
    });
    assert.ok(shown,'Each preset carries its label along the lower edge');
   }
   await hairPanel.screenshot({path:'test-results/beauty-'+setting+'-'+width+'.png'});
   await grid.evaluate(el=>{el.scrollTop=el.scrollHeight;});
   assert.ok(await tiles.last().evaluate(tile=>{
    const rect=tile.getBoundingClientRect(),grid=tile.parentElement.getBoundingClientRect();
    return rect.top>=grid.top-1 && rect.bottom<=grid.bottom+1;
   }),'The last preset is reachable within '+setting);
  }
  await page.locator('#beauty-tab-makeup').click();
  // Inspect all 30 tiles, including rows beyond the initial scroll viewport.
  const makeupGrid=page.locator('#beauty-panel-makeup .beauty-choice-list');
  const faces=await makeupGrid.locator('button:not([data-value="keep"])').evaluateAll(async tiles=>Promise.all(tiles.map(async tile=>{
   const photo=tile.querySelector('.beauty-choice-photo'),label=tile.querySelector('.beauty-choice-name');
   const img=new Image();img.src=photo.style.backgroundImage.slice(5,-2);await img.decode();
   const style=getComputedStyle(photo), bounds=photo.getBoundingClientRect();
   return {preset:tile.dataset.value, boxWidth:bounds.width, boxHeight:bounds.height, position:style.backgroundPosition,
    full:photo.dataset.fullPreview,size:style.backgroundSize, top:label.getBoundingClientRect().top,
    labelBottom:label.getBoundingClientRect().bottom,bottom:photo.getBoundingClientRect().bottom,width:img.naturalWidth,height:img.naturalHeight};
  })));
  assert.equal(faces.length,30);
  assert.equal(faces.filter(face=>face.full).length,30);
  for(const face of faces){
   assert.ok(Math.abs(face.width-face.height)<=3,'All Makeup previews are square portraits');
   // Measured eye symmetry axes in the 256 px normalized presentation sources.
   const eyeAxis={bold:138,bronze:139,'clean-girl':134,crystal:139,'douyin-blush':137,editorial:139,
    'euphoria-glitter':137,'french-girl':136,'glass-skin':137,graphic:139,'grunge-smudge':139,
    'latina-glam':141,metallic:139,'mob-wife':141,natural:139,'no-makeup':136,nude:139,
    'old-hollywood':137,'pin-up':138,plum:138,rose:139,shimmer:140,'siren-eyes':139,smoky:139,
    'soft-glam':139,'soft-goth':139,'sunburnt-blush':137,'twiggy-lashes':138,vinyl:140,'wet-lid':139};
   const scale=Number(/^auto ([\d.]+)%$/.exec(face.size)?.[1])/100;
   assert.ok(scale>=1 && scale<=1.101,'Bound any photographic crop to preserve brows and chin');
   assert.equal(face.position,'100% 100%','Keep the bottom of the original photograph visible');
   const renderedWidth=face.boxHeight*scale*face.width/face.height;
   const eyeX=face.boxWidth-renderedWidth*(1-eyeAxis[face.preset]/256);
   assert.ok(Math.abs(eyeX/face.boxWidth-.5)<.045,'Centered Makeup eyes: '+face.preset);
   assert.ok(face.width>0&&face.height>0&&face.top<face.bottom && Math.abs(face.labelBottom-face.bottom)<1,'Label is inside the lower edge of the photograph');
  }
  const scrollMax=await makeupGrid.evaluate(el=>el.scrollHeight-el.clientHeight);
  const slices=Math.ceil(scrollMax/(await makeupGrid.evaluate(el=>el.clientHeight*.48)));
  for(let i=0;i<=slices;i++){
   await makeupGrid.evaluate((el,top)=>{el.scrollTop=top;},Math.round(scrollMax*i/slices));
   await page.waitForFunction(({top})=>Math.abs(document.querySelector('#beauty-panel-makeup .beauty-choice-list').scrollTop-top)<2,{top:Math.round(scrollMax*i/slices)});
   await makeupGrid.screenshot({path:'test-results/beauty-makeup-all-'+width+'-'+i+'.png'});
  }
  await makeupGrid.evaluate(el=>{el.scrollTop=0;});
  const track=page.locator('#beauty-looks-list');await track.scrollIntoViewIfNeeded();
  const offset=()=>track.evaluate(el=>el.scrollLeft);
  await page.locator('.beauty-looks-heading strong').hover();await page.mouse.wheel(0,140);
  await page.waitForFunction(()=>document.getElementById('beauty-looks-list').scrollLeft>20);
  const forward=await offset();await page.mouse.wheel(0,-90);
  await page.waitForFunction(x=>document.getElementById('beauty-looks-list').scrollLeft<x,forward);
  await track.hover();const beforeHorizontal=await offset();await page.mouse.wheel(90,0);
  await page.waitForFunction(x=>document.getElementById('beauty-looks-list').scrollLeft>x,beforeHorizontal);
  // Ctrl-wheel is browser zoom, never captured by the archive.
  assert.equal(await track.evaluate(el=>{const e=new WheelEvent('wheel',{deltaY:90,ctrlKey:true,bubbles:true,cancelable:true});el.dispatchEvent(e);return e.defaultPrevented;}),false);
  await track.evaluate(el=>el.scrollLeft=0);
  const box=await track.boundingBox();await page.mouse.move(box.x+box.width*.8,box.y+box.height*.5);await page.mouse.down();
  await page.mouse.move(box.x+box.width*.25,box.y+box.height*.5,{steps:8});await page.mouse.up();
  assert.ok(await offset()>30,'Mouse dragging scrolls the archive');
  assert.deepEqual(await unchanged(),initial,'Browsing does not apply presets or change generation fields');
  assert.equal(s.submits,0);assert.equal(s.quotes.length,0);
  await track.focus();await page.keyboard.press('End');
  assert.equal(await page.locator('[data-look="windblown"]').evaluate(el=>el===document.activeElement),true);
  const visible=await page.locator('[data-look="windblown"]').evaluate(el=>{const a=el.getBoundingClientRect(),b=el.parentElement.getBoundingClientRect();return a.right<=b.right+2&&a.left>=b.left-2;});assert.equal(visible,true);
  if(width===390){
   await track.evaluate(el=>el.scrollLeft=0);const r=await track.boundingBox();
   const client=await page.context().newCDPSession(page),x=r.x+r.width*.85,y=r.y+r.height*.5;
   await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
   for(let step=1;step<=6;step++){await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-step*30,y}]});await page.waitForTimeout(16);}
   await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   await page.waitForFunction(()=>document.getElementById('beauty-looks-list').scrollLeft>50);
   assert.deepEqual(await unchanged(),initial,'A native touch swipe does not select a card');await client.detach();
  }
  await page.locator('#beauty-tab-makeup').scrollIntoViewIfNeeded();
  await page.screenshot({path:'test-results/beauty-flow-'+width+'.png',fullPage:true});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await s.context.close();
 }

 // Hairstyle and color have independent Original cards in both editors.
 for(const width of [1440,390]){
  const s=await scenario({width,height:900}),{page}=s;
  const panel=page.locator('#beauty-panel-hair'),dialog=page.locator('#beauty-reference-dialog');
  const expand=page.locator('#beauty-reference-open'),generate=page.locator('#beauty-generate');
  const inputPhoto=page.locator('#beauty-photo'),source=page.locator('#beauty-photo-preview');
  const pick=(setting,value)=>panel.locator('[data-beauty-choice="'+setting+'"][data-value="'+value+'"]').click();
  const style='beauty-hair',color='beauty-hair-color';
  const compactOriginals=panel.locator('[data-value=keep] .beauty-choice-photo');
  const expandedOriginals=dialog.locator('#expanded-gallery-hair .expanded-card[value=keep] .expanded-card-photo');
  async function expectOriginals(url){
   for(const originals of [compactOriginals,expandedOriginals]){
    assert.equal(await originals.count(),2);
    for(const background of await originals.evaluateAll(items=>items.map(el=>getComputedStyle(el).backgroundImage))){
     assert.equal(background,url?'url("'+url+'")':'none','Both Original cards follow the uploaded source');
    }
   }
  }
  async function expectHairQuote(hairstyle,hairColor){
   await page.getByRole('button',{name:/Generate · \d+ credits/}).waitFor();
   const {referenceRoles,referenceSourceIds}=s.quotes.at(-1).settings;
   const expected=['ALTER makeup: Soft Goth'];
   if(hairstyle)expected.push('ALTER hairstyle: high-ponytail');
   if(hairColor)expected.push('ALTER hair color: Platinum Blonde');
   assert.deepEqual(referenceRoles.slice(1).map(role=>role.name),expected);
   assert.equal(new Set(referenceSourceIds).size,expected.length+1);
   assert.equal(await page.locator('#beauty-makeup').inputValue(),'soft-goth');
   assert.equal(s.submits,0,'Browsing, selecting and applying never submits a generation');
  }
  await page.locator('#beauty-tab-hair').click();
  await expand.click();
  await expectOriginals(null);
  await dialog.getByRole('button',{name:'Cancel',exact:true}).click();
  await inputPhoto.setInputFiles(input);
  await page.getByRole('button',{name:/Generate · 23 credits/}).waitFor();
  const firstUrl=await source.getAttribute('src');
  assert.ok(firstUrl);
  await expectOriginals(firstUrl);
  await page.locator('#beauty-tab-makeup').click();
  await page.locator('[data-beauty-choice="beauty-makeup"][data-value="soft-goth"]').click();
  await page.locator('#beauty-tab-hair').click();
  await pick(style,'high-ponytail');
  await hairTab(panel,color).click();
  await pick(color,'platinum-blonde');
  assert.match(await hairTab(panel,style).innerText(),/High Ponytail/);
  assert.match(await hairTab(panel,color).innerText(),/Platinum Blonde/);
  assert.ok(await generate.isEnabled());
  assert.doesNotMatch(await generate.innerText(),/checking price/i);
  await expectHairQuote(true,true);
  await panel.screenshot({path:'test-results/beauty-hair-color-selected-'+width+'.png'});
  await expand.click();
  assert.equal(await hairTab(dialog,color).getAttribute('aria-selected'),'true');
  assert.match(await hairTab(dialog,style).innerText(),/High Ponytail/);
  assert.match(await hairTab(dialog,color).innerText(),/Platinum Blonde/);
  await hairTab(dialog,style).click();
  await dialog.locator('.expanded-card[data-setting="beauty-hair"][value="keep"]').click();
  await dialog.getByRole('button',{name:'Apply Look',exact:true}).click();
  assert.equal(await hairTab(panel,style).getAttribute('aria-selected'),'true');
  assert.equal(await page.locator('#beauty-hair-color').inputValue(),'platinum-blonde');
  await expectHairQuote(false,true);
  await pick(style,'high-ponytail');
  await panel.screenshot({path:'test-results/beauty-hairstyle-selected-'+width+'.png'});
  await hairTab(panel,color).click();
  await pick(color,'keep');
  assert.equal(await page.locator('#beauty-hair').inputValue(),'high-ponytail');
  await expectHairQuote(true,false);
  await inputPhoto.setInputFiles(await testPhoto(page,240,320,'#8a5549'));
  await page.waitForFunction(prior=>{
   const img=document.getElementById('beauty-photo-preview');return img.src && img.src!==prior && !img.hidden;
  },firstUrl);
  await expectHairQuote(true,false);
  await expectOriginals(await source.getAttribute('src'));
  const settings=s.quotes.at(-1).settings;
  await generate.click(); // Intercepted /api/jobs accepts only a confirmed mock quote.
  await page.locator('#beauty-result').waitFor({state:'visible'});
  assert.equal(s.submits,1);
  assert.deepEqual(s.jobs[0].settings,settings);
  await page.locator('#beauty-remove-photo').click();
  await source.waitFor({state:'hidden'});
  await expectOriginals(null);
  assert.equal(await page.locator('#beauty-hair').inputValue(),'high-ponytail');
  assert.deepEqual(s.errors,[]);
  await s.context.close();
 }

 // Verify visible choices, quotes and preset/manual precedence use the same reviewed contract.
 for(const width of [1440,390]){
  const s=await scenario({role:'customer',width,height:900}),{page}=s;
  await page.locator('#beauty-photo').setInputFiles(input);
  await page.waitForFunction(()=>document.querySelector('#beauty-generate').textContent.includes('23 credits'));
  const catalog=(await import('../lab/beauty-look-catalog.js')).beautyLookCatalog;
  for(const [category,options] of Object.entries(catalog)){
   await page.locator('#beauty-tab-'+category).click();
   for(const option of options){
    const control=page.locator('[data-beauty-choice="beauty-'+category+'"][data-value="'+option.id+'"]');
    if(category==='hair' && option.id==='keep'){assert.match(await control.innerText(),/Original hairstyle/i);await control.click();continue;}
    assert.equal(await control.locator('.beauty-choice-name').innerText(),option.label);
    assert.equal(await control.locator('.beauty-choice-name').evaluate(el=>getComputedStyle(el).opacity),'1','Labels stay readable without hover');
    const before=await page.evaluate(()=>Object.fromEntries(['makeup','hair','skin','light','color'].map(k=>[k,document.getElementById('beauty-'+k).value])));
    await control.click();
    assert.equal(await page.locator('#beauty-reference-dialog').evaluate(el=>el.open),false,'Compact selection must not expand the deck');
    const after=await page.evaluate(()=>Object.fromEntries(['makeup','hair','skin','light','color'].map(k=>[k,document.getElementById('beauty-'+k).value])));
    assert.equal(after[category],option.id);
    for(const other of Object.keys(before))if(other!==category)assert.equal(after[other],before[other],'A category never changes another category');
    if(['skin','light'].includes(category) && option.id!=='keep'){
     const preview=control.locator('.beauty-choice-photo');
     const collection=category==='skin'?'skin-20261203':'light-20261205';
     assert.match(await preview.getAttribute('style'),new RegExp(collection+'/'+option.id+'-card\\.webp'));
     await page.locator('#beauty-reference-open').click();
     const dialog=page.locator('#beauty-reference-dialog');
     assert.equal(await dialog.locator('.expanded-tabs [aria-selected=true]').getAttribute('id'),'expanded-tab-'+category);
     await page.waitForFunction(()=>{
      const image=document.getElementById('beauty-reference-image');
      return image.complete&&image.naturalWidth===896&&image.naturalHeight===896;
     });
     assert.match(await dialog.locator('#beauty-reference-image').getAttribute('src'),new RegExp('/'+option.id+'-preview\\.webp
   }
  }
  await page.locator('#beauty-tab-hair').click();
  await hairTab(page.locator('#beauty-panel-hair'),'beauty-hair').click();
  await page.locator('[data-value="architectural-updo"]').click();
  await hairTab(page.locator('#beauty-panel-hair'),'beauty-hair-color').click();
  await page.locator('[data-value="dusty-pink"]').click();
  await page.waitForFunction(()=>document.querySelector('#beauty-generate').textContent.includes('credits'));
  assert.equal(await page.locator('#beauty-hair').inputValue(),'architectural-updo');
  assert.equal(await page.locator('#beauty-hair-color').inputValue(),'dusty-pink');
  assert.deepEqual(s.quotes.at(-1).settings.referenceRoles.slice(-2).map(r=>r.name),['ALTER hairstyle: architectural-updo','ALTER hair color: Dusty Pink']);
  assert.equal(s.submits,0,'Every option selection remains non-generating');
  await page.locator('[data-look="night"]').click();
  assert.equal(await page.locator('#beauty-light').inputValue(),'low-key','Night recipe is reflected in the actual Light field');
  await page.locator('#beauty-tab-light').click();
  await page.locator('[data-beauty-choice="beauty-light"][data-value="keep"]').click();
  assert.equal(await page.locator('#beauty-direction').inputValue(),'','Old automatic low-key instruction cannot override Original');
  await page.locator('#beauty-direction').fill('Keep my jacket exactly as uploaded.');
  await page.locator('[data-beauty-choice="beauty-light"][data-value="flash"]').click();
  assert.equal(await page.locator('#beauty-direction').inputValue(),'Keep my jacket exactly as uploaded.','Manual writing is never erased');
  assert.equal(await page.locator('[data-beauty-original].has-source').count(),6,'Original thumbnails use the current uploaded photo');
  await page.locator('#beauty-reset-look').click();
  for(const tab of ['makeup','hair','skin','light','color']){
   await page.locator('#beauty-tab-'+tab).click();
   await page.screenshot({path:'test-results/beauty-category-'+tab+'-'+width+'.png',fullPage:true});
  }
  await page.evaluate(()=>window.__beautyAccount.signOut());
  await page.waitForFunction(()=>document.querySelector('#beauty-photo-preview').hidden);
  assert.equal(await page.locator('[data-beauty-original].has-source').count(),0,'Sign-out removes every private source preview');
  assert.deepEqual(s.errors,[]);await s.context.close();
 }
 // Tab state, native generation settings, reset and busy controls remain connected.
 for(const width of [1440,390]){
  const s=await scenario({role:'customer',width,height:900}),{page}=s;
  const defaults=()=>page.evaluate(()=>Object.fromEntries(['makeup','hair','skin','light','color','strength'].map(k=>[k,document.getElementById('beauty-'+k).value])));
  assert.deepEqual(await defaults(),{makeup:'keep',hair:'keep',skin:'natural',light:'keep',color:'keep',strength:'50'});
  await page.locator('#beauty-photo').setInputFiles(input);
  await page.waitForFunction(()=>document.querySelector('#beauty-generate').textContent.includes('23 credits'));
  const buttonGeometry=()=>page.locator('#beauty-generate').evaluate(button=>{const a=button.getBoundingClientRect(),b=button.closest('.beauty-edit-panel').getBoundingClientRect();return {x:a.left-b.left,y:a.top-b.top,width:a.width,height:a.height};});
  const quoted=s.quotes.length,buttonBefore=await buttonGeometry();
  for(const tab of ['hair','skin','light','color','makeup'])await page.locator('#beauty-tab-'+tab).click();
  await page.waitForTimeout(500);
  assert.equal(s.quotes.length,quoted,'Tab browsing does not invalidate or reprice a quote');
  assert.equal(s.submits,0,'Tab browsing cannot generate');
  assert.deepEqual(await buttonGeometry(),buttonBefore,'Generate placement stays stable across tabs');
  for(const [tab,value] of [['makeup','metallic'],['hair','wet-look'],['skin','matte'],['light','flash'],['color','warm']]){
   await page.locator('#beauty-tab-'+tab).click();
   await page.locator(`[data-beauty-choice="beauty-${tab}"][data-value="${value}"]`).click();
   assert.equal(await page.locator('#beauty-reference-dialog').evaluate(el=>el.open),false,'Compact selection must not expand the deck');
  }
  await page.waitForFunction(()=>document.querySelector('#beauty-generate').textContent.includes('31 credits'));
  assert.deepEqual(await defaults(),{makeup:'metallic',hair:'wet-look',skin:'matte',light:'flash',color:'warm',strength:'50'});
  const prompt=s.quotes.at(-1).settings.prompt;
  for(const pattern of [/metallic fashion/,/wet look/i,/matte finish/,/on-camera flash/,/warm colour/])assert.match(prompt,pattern);
  assert.equal(s.submits,0,'Selecting look options only prepares a price');
  await page.locator('#beauty-tab-makeup').focus();await page.keyboard.press('ArrowRight');
  assert.equal(await page.locator('#beauty-tab-hair').getAttribute('aria-selected'),'true');
  await page.keyboard.press('End');assert.equal(await page.locator('#beauty-tab-color').getAttribute('aria-selected'),'true');
  await page.evaluate(()=>document.querySelector('#beauty-color').disabled=true);
  await page.waitForFunction(()=>document.querySelector('[data-beauty-choice="beauty-color"]').disabled);
  assert.equal(await page.locator('[data-beauty-choice="beauty-color"][data-value="cool"]').isDisabled(),true,'Native busy state disables visual choices');
  await page.evaluate(()=>document.querySelector('#beauty-color').disabled=false);
  await page.locator('#beauty-reset-look').click();
  assert.deepEqual(await defaults(),{makeup:'keep',hair:'keep',skin:'natural',light:'keep',color:'keep',strength:'50'});
  await page.locator('[data-look="editorial"]').focus();await page.keyboard.press('End');
  const visible=await page.locator('[data-look="windblown"]').evaluate(card=>{const a=card.getBoundingClientRect(),b=card.parentElement.getBoundingClientRect();return a.left>=b.left-3&&a.right<=b.right+3;});
  assert.equal(visible,true,'Last archive card is fully reachable by keyboard');
  assert.equal(await page.locator('#beauty-direction').inputValue(),'','Archive keyboard navigation does not apply the focused preset');
  await page.evaluate(()=>window.__beautyAccount.signOut());
  await page.waitForFunction(()=>document.querySelector('#beauty-photo-preview').hidden);
  assert.deepEqual(await defaults(),{makeup:'keep',hair:'keep',skin:'natural',light:'keep',color:'keep',strength:'50'});
  assert.equal(await page.locator('#beauty-tab-makeup').getAttribute('aria-selected'),'true','Sign-out resets visible tab');
  assert.equal(await page.locator('[data-beauty-choice="beauty-makeup"][data-value="keep"]').getAttribute('aria-pressed'),'true');
  assert.deepEqual(s.errors,[]);await s.context.close();
 }
 for(const width of [1448,1024,390,320]){
  const s=await scenario({role:'guest',width}),{page}=s;
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'Beauty has no horizontal overflow at '+width);
  const header=page.locator('.beauty-header'),nav=header.locator('nav[aria-label="Creative tools"]');
  const navLabels=await nav.locator(':scope > a:not([hidden]), :scope > .pv-studios-menu > .pv-studios-trigger').allTextContents();
  assert.deepEqual(navLabels,['Image','Video','Upscaler','Studios','Moods'],'Beauty uses the standard Studio menu, not its old standalone links');
  const headerBounds=await header.boundingBox();
  assert.equal(Math.round(headerBounds.y),0,'Global header aligns to the top edge');
  assert.equal(Math.round(headerBounds.height),width<=900?104:70,'Beauty retains Studio header proportions');
  assert.equal(await header.locator('.beauty-assets-link').getAttribute('href'),'./studio.html?tool=assets');
  assert.equal(await header.getByRole('link',{name:'Effects'}).isVisible(),false,'Effects remains owner-only');
  assert.equal(await header.getByRole('link',{name:'Pricing'}).count(),0,'No second Pricing header');
  assert.equal(await header.getByRole('link',{name:'Open studio'}).count(),0,'No duplicate Studio launch in header');
  assert.equal(await header.getByRole('link',{name:'Credits'}).count(),0,'Credit controls stay in the account menu');
  await page.locator('.pv-studios-trigger').click();
  await page.locator('.pv-studios-panel').waitFor({state:'visible'});
  assert.equal(await page.getByRole('link',{name:'Alter',exact:true}).isVisible(),true);
  assert.equal(await page.getByRole('link',{name:'Character Studio',exact:true}).isVisible(),true);
  assert.equal(await page.getByRole('link',{name:'Retouch Studio',exact:true}).count(),0);
  assert.equal(await page.getByRole('link',{name:'Outfit Studio',exact:true}).count(),0);
  assert.equal(await page.locator('.pv-studios-tile').count(),4);
  const bounds=await page.locator('.pv-studios-panel').boundingBox();assert.ok(bounds.x>=0&&bounds.x+bounds.width<=width+1);
  await page.screenshot({path:'test-results/beauty-menu-'+width+'.png',fullPage:true});
  await page.keyboard.press('Escape');assert.equal(await page.locator('.pv-studios-panel').isVisible(),false);
  await page.locator('#beauty-photo').setInputFiles(input);await page.locator('#beauty-photo-preview').waitFor({state:'visible'});
  assert.deepEqual(s.calls,[],'Guest selects local photo without private API requests');
  await page.locator('#beauty-generate').click();await page.waitForFunction(()=>window.__signins===1);
  assert.deepEqual(s.calls,[],'Guest Generate opens sign-in without uploading, quoting or submitting');
  await page.screenshot({path:'test-results/beauty-'+width+'.png',fullPage:true});assert.deepEqual(s.errors,[]);await s.context.close();
 }
 for(const options of [{role:'customer',width:1448},{role:'owner',width:1448},{role:'customer',width:390}]){
  const s=await scenario(options),{page}=s;
  assert.equal(await page.locator('#beauty-effects-link').isVisible(),options.role==='owner','Effects matches server-verified Studio owner visibility');
  assert.equal(await page.locator('.beauty-assets-link').getAttribute('href'),'./studio.html?tool=assets');
  assert.equal(await page.locator('#beauty-account').isVisible(),true,'Signed-in account menu is visible on Beauty');
  await page.locator('#beauty-photo').setInputFiles(input);
  await page.waitForFunction(()=>document.querySelector('#beauty-generate').textContent.includes('23 credits'));
  const dims=await page.locator('#beauty-photo-preview').evaluate(el=>({width:el.naturalWidth,height:el.naturalHeight}));
   assert.equal(s.quotes[0].settings.aspectRatio,beautyAutoRatio(dims.width,dims.height),'Auto quotes the uploaded photo\'s closest supported aspect ratio');
   assert.match(await page.locator('#beauty-ratio option[value="auto"]').textContent(),new RegExp(beautyAutoRatio(dims.width,dims.height).replace(':','\\:')));
  assert.equal(await page.locator('#beauty-ratio').inputValue(),'auto','Auto remains selected in the approved UI');
  assert.equal(s.submits,0,'Quoting does not generate');assert.equal(s.uploads,1);
  await page.evaluate(()=>{document.querySelector('#beauty-form').requestSubmit();document.querySelector('#beauty-form').requestSubmit()});
  await page.locator('#beauty-result').waitFor({state:'visible'});assert.equal(s.submits,1,'Double-click submits exactly once');
  await page.locator('#beauty-generate').click({trial:true});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'Completed result does not widen the page');
  await page.screenshot({path:'test-results/beauty-result-'+options.role+'-'+options.width+'.png',fullPage:true});
  assert.equal(await page.locator('#beauty-download').getAttribute('href').then(v=>v.startsWith('blob:')),true);

  const resultSrc=await page.locator('#beauty-result-image').getAttribute('src');
  await page.locator('#beauty-zoom-open').click();
  const viewer=page.locator('#beauty-zoom-dialog');
  assert.equal(await viewer.evaluate(el=>el.open),true,'Completed result opens the full-size viewer');
  assert.equal(await page.locator('#beauty-zoom-image').getAttribute('src'),resultSrc,'Zoom uses the exact private generated result');
  await page.locator('#beauty-zoom-image').evaluate(image=>image.decode());
  await page.locator('#beauty-zoom-in').click();
  await page.locator('#beauty-zoom-in').click();
  assert.equal(await page.locator('#beauty-zoom-level').textContent(),'150%','Zoom increases above native size');
  await page.locator('#beauty-zoom-fit').click();
  assert.equal(await page.locator('#beauty-zoom-level').textContent(),'Fit','Fit restores full composition');
  assert.equal(await page.locator('#beauty-zoom-download').getAttribute('href'),await page.locator('#beauty-download').getAttribute('href'),'Full-size viewer downloads the original output');
  await page.keyboard.press('Escape');
  assert.equal(await viewer.evaluate(el=>el.open),false,'Escape closes the viewer');
  assert.equal(s.submits,1,'Zoom and close do not request another generation');
   assert.equal(await page.locator('#beauty-result').getAttribute('data-before-source-id'),'photo-1','Before image belongs to the actual generated job source');
  await page.locator('#beauty-zoom-open').click();
  assert.equal(await page.locator('#beauty-zoom-dialog').evaluate(el=>el.open),true,'Zoom can be opened from a saved result');
  await page.evaluate(()=>window.__beautyAccount.signOut());
  await page.waitForFunction(()=>!document.querySelector('#beauty-zoom-dialog').open);
  assert.equal(await page.locator('#beauty-zoom-image').getAttribute('src'),null,'Sign-out removes private zoom image');
  await page.waitForFunction(()=>document.querySelector('#beauty-result').hidden&&document.querySelector('#beauty-photo-preview').hidden);
  assert.equal(await page.locator('#beauty-history').textContent(),'');assert.equal(await page.locator('#beauty-direction').inputValue(),'');assert.equal(await page.locator('#beauty-photo-preview').getAttribute('src'),null);
  assert.deepEqual(s.errors,[]);await s.context.close();
 }
 for(const width of [1440,390]){
  const s=await scenario({width,height:850}),{page}=s;
  const generate=page.locator('#beauty-generate'), remove=page.getByRole('button',{name:'Remove photo'});
  const fileInput=page.locator('#beauty-photo'), preview=page.locator('#beauty-photo-preview');
  const preset=page.locator('[data-beauty-choice="beauty-makeup"][data-value="bold"]');
  assert.equal(await remove.isVisible(),false);
  await fileInput.setInputFiles(input);
  await page.getByRole('button',{name:'Generate · 23 credits'}).waitFor();
  const changeBox=await page.getByRole('button',{name:'Change photo'}).boundingBox(),removeBox=await remove.boundingBox();
  assert.ok(removeBox.x>=changeBox.x+changeBox.width-1 && Math.abs(removeBox.y-changeBox.y)<6,'Source actions are side by side');

  let releaseQuote;
  const gate=new Promise(resolve=>{releaseQuote=resolve;});
  const holdPrice=async route=>{await gate;await route.fallback();};
  await page.route('**/api/quotes',holdPrice);
  const pricing=page.waitForRequest('**/api/quotes');
  await preset.click();
  await pricing;
  assert.equal(await generate.isEnabled(),true);
  assert.equal((await generate.innerText()).trim(),'Generate');
  assert.equal(await generate.getAttribute('aria-busy'),'false');
  await generate.click();
  await generate.click();
  assert.equal(s.submits,0);
  releaseQuote();
  await page.getByRole('button',{name:'Generate · 31 credits'}).waitFor();
  assert.equal(s.submits,0,'No pending click can spend a newly quoted amount');
  await page.unroute('**/api/quotes',holdPrice);
  await generate.dblclick();
  await page.locator('#beauty-result').waitFor({state:'visible'});
  assert.equal(s.submits,1);
  assert.deepEqual(s.jobs[0].settings,s.quotes.at(-1).settings);

  await page.locator('#beauty-history button').first().waitFor();
  const resultLayout=await page.evaluate(()=>({
   resultBottom:document.querySelector('#beauty-result').getBoundingClientRect().bottom,
   actionsTop:document.querySelector('#beauty-remove-photo').getBoundingClientRect().top
  }));
  assert.ok(resultLayout.actionsTop>=resultLayout.resultBottom-1,'Source actions outside comparison at '+width+': '+JSON.stringify(resultLayout));
  let releaseStale;
  const staleGate=new Promise(resolve=>{releaseStale=resolve;});
  await page.route('**/api/quotes',async route=>{await staleGate;await route.fallback();});
  const stale=page.waitForRequest('**/api/quotes');
  await page.locator('#beauty-direction').fill('Retain the selected makeup');
  await stale;
  await remove.click();
  const staleResponse=page.waitForResponse('**/api/quotes');
  releaseStale();await (await staleResponse).finished();
  assert.equal(await preview.getAttribute('src'),null);
  assert.ok(await page.locator('#beauty-photo-empty').isVisible());
  assert.equal(await remove.isVisible(),false);
  assert.equal(await page.locator('#beauty-change-photo').innerText(),'Upload image');
  assert.equal(await page.locator('#beauty-makeup').inputValue(),'bold');
  assert.equal(await page.locator('#beauty-direction').inputValue(),'Retain the selected makeup');
  assert.equal((await generate.innerText()).trim(),'Generate');
  assert.equal(s.submits,1);assert.equal(s.calls.some(call=>call.method==='DELETE'),false);
  assert.ok(await page.locator('#beauty-history button').first().isVisible());
  await fileInput.setInputFiles(input);
  await page.getByRole('button',{name:'Generate · 31 credits'}).waitFor();
  assert.ok(await remove.isVisible());
  assert.equal(s.submits,1);
  assert.deepEqual(s.errors,[]);
  await s.context.close();
 }
 {
  const s=await scenario({malformed:true}),{page}=s;await page.locator('#beauty-photo').setInputFiles(input);
  await page.waitForFunction(()=>document.querySelector('#beauty-status').textContent.includes('credit price'));
  await page.locator('#beauty-generate').click();assert.equal(s.submits,0,'Invalid credit quote cannot generate');await s.context.close();
 }
 {
  const s=await scenario({delayed:true}),{page}=s;
  // Checking begins during upload too. Exercise a genuinely in-flight stale quote.
  const pendingQuote=page.waitForRequest(request=>new URL(request.url()).pathname==='/api/quotes'&&request.method()==='POST');
  await page.locator('#beauty-photo').setInputFiles(input);
  await pendingQuote;
  assert.equal(s.submits,0,'Pending quote cannot submit automatically');
  await page.locator('#beauty-direction').fill('A different look');
  await page.waitForFunction(()=>document.querySelector('#beauty-generate').textContent.includes('31 credits'));
  await page.locator('#beauty-generate').click();await page.locator('#beauty-result').waitFor({state:'visible'});
  assert.equal(s.submits,1);assert.match(s.jobs[0].settings.prompt,/A different look/);assert.equal(s.uploads,1);await s.context.close();
 }
 {
  const s=await scenario({submitFailure:true}),{page}=s;await page.locator('#beauty-photo').setInputFiles(input);
  await page.waitForFunction(()=>document.querySelector('#beauty-generate').textContent.includes('23 credits'));
  await page.locator('#beauty-generate').click();await page.waitForFunction(()=>!document.querySelector('#beauty-check-history').hidden);
  await page.evaluate(()=>document.querySelector('#beauty-form').requestSubmit());assert.equal(s.submits,1,'Ambiguous submission is never retried automatically');
  await page.reload();await page.locator('#beauty-check-history').waitFor({state:'visible'});assert.equal(s.submits,1,'Reload cannot submit or reprice an ambiguous request');
  await s.context.close();
 }
 for(const width of [1448,390]){
  console.log('ALTER comparison checks at '+width+'px');
  const s=await scenario({width,height:844}),{page}=s;
  const portrait=await testPhoto(page,600,900,'#a52020'),landscape=await testPhoto(page,900,600,'#206030');
  await page.locator('#beauty-photo').setInputFiles(portrait);
  await page.waitForFunction(()=>document.querySelector('#beauty-generate').textContent.includes('23 credits'));
  assert.equal(s.quotes.at(-1).settings.aspectRatio,'2:3');
  assert.deepEqual(await page.locator('#beauty-model option').allTextContents(),['Seedream 5 Pro','Seedream 5.5','Seedream Flash']);
  assert.equal(await page.locator('#beauty-model').inputValue(),'seedream55');
  assert.equal(await page.locator('#beauty-resolution').inputValue(),'1.5k');
  assert.equal(s.quotes.at(-1).settings.engine,'seedream55');
  assert.equal(s.quotes.at(-1).settings.resolution,'1.5k');
  const illustrative=page.getByText('Illustrative directions. Actual results may vary.',{exact:true});
  await illustrative.scrollIntoViewIfNeeded();assert.equal(await illustrative.isVisible(),true);
  await page.locator('#beauty-generate').click();await page.locator('#beauty-result').waitFor({state:'visible'});
  const originalUrl=await page.locator('.beauty-before-image').getAttribute('src');
  assert.notEqual(originalUrl,await page.locator('#beauty-photo-preview').getAttribute('src'),'Comparison owns a URL independent of the upload tile');
  await page.locator('.beauty-before-image').evaluate(image=>image.decode());
  const slider=page.getByRole('slider',{name:'Before and after image comparison'});
  await slider.press('End');assert.equal(await slider.getAttribute('aria-valuenow'),'100');
  await slider.press('Home');await slider.press('ArrowRight');assert.equal(await slider.getAttribute('aria-valuenow'),'5');
  if(width===390){
   const box=await page.locator('#beauty-result').boundingBox();
   const handle=await slider.boundingBox(),cdp=await page.context().newCDPSession(page);
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:handle.x+handle.width/2,y:box.y+20}]});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:box.x+box.width*.75,y:box.y+20}]});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   assert.ok(Math.abs(Number(await slider.getAttribute('aria-valuenow'))-75)<=1,'Touch comparison uses the image position');
  }
  await page.locator('#beauty-generate').waitFor({state:'visible'});await page.waitForFunction(()=>!document.querySelector('#beauty-generate').disabled);
  await page.locator('#beauty-photo').setInputFiles(landscape);
  await page.locator('#beauty-photo-preview').waitFor({state:'visible'});
  assert.equal(await page.evaluate(async url=>(await fetch(url)).ok,originalUrl),true,'New upload must not revoke the displayed job original');
  await page.locator('#beauty-direction').fill('Another look');
  const secondQuoted=await page.waitForFunction(()=>document.querySelector('#beauty-generate').textContent.includes('31 credits'),null,{timeout:8000}).then(()=>true).catch(()=>false);
  if(!secondQuoted){
   const debug=await page.evaluate(()=>({button:document.querySelector('#beauty-generate').textContent,disabled:document.querySelector('#beauty-generate').disabled,status:document.querySelector('#beauty-status').textContent,photoSrc:document.querySelector('#beauty-photo-preview').getAttribute('src')?.slice(0,45),inputValue:document.querySelector('#beauty-photo').value,ratio:document.querySelector('#beauty-ratio').value,direction:document.querySelector('#beauty-direction').value}));
   console.error('ALTER second-quote debug',JSON.stringify({debug,calls:s.calls,quotes:s.quotes.map(q=>({id:q.id,ratio:q.settings.aspectRatio,sourceIds:q.settings.referenceSourceIds})),uploads:s.uploads,submits:s.submits,errors:s.errors}));
  }
  assert.equal(secondQuoted,true,'Second source quote should settle after uploading a new photograph');
  assert.equal(s.quotes.at(-1).settings.aspectRatio,'3:2');
  await page.locator('#beauty-model').selectOption('flash');
  await page.waitForFunction(()=>document.querySelector('#beauty-generate').textContent.includes('31 credits'));
  assert.equal(s.quotes.at(-1).settings.engine,'flash','Visible Flash choice selects the Flash engine');
  await page.locator('#beauty-ratio').selectOption('1:1');
  await page.waitForFunction(()=>document.querySelector('#beauty-generate').textContent.includes('31 credits'));
  assert.equal(s.quotes.at(-1).settings.aspectRatio,'1:1','Explicit ratio overrides the photo shape');
  await page.locator('#beauty-generate').click();await page.waitForFunction(()=>document.querySelectorAll('#beauty-history button').length===2);
  await page.locator('#beauty-generate').click({trial:true});
  const saved=page.locator('#beauty-history button').nth(1),viewer=page.locator('#beauty-zoom-dialog');
  const image=page.locator('#beauty-zoom-image'),download=page.locator('#beauty-zoom-download');
  const compare=page.locator('#beauty-zoom-compare'),sourceRequests=()=>s.calls.filter(call=>call.path==='/api/assets/photo-1').length;
  const deckUrl=await page.locator('#beauty-result-image').getAttribute('src'),beforeRequests=sourceRequests();
  if(width===390)await saved.tap();else await saved.click();
  await viewer.waitFor({state:'visible'});
  await page.waitForFunction(()=>document.querySelector('#beauty-zoom-download').download.includes('job-1'));
  const output=await download.getAttribute('href');
  assert.equal(await image.getAttribute('src'),output,'The viewer shows the selected output');
  assert.equal(sourceRequests(),beforeRequests,'Opening an output does not need its original');
  await compare.click();
  await page.waitForFunction(()=>document.querySelector('#beauty-zoom-image').naturalWidth===600);
  assert.deepEqual(await image.evaluate(el=>[el.naturalWidth,el.naturalHeight]),[600,900],'Comparison uses the original of the selected job');
  assert.equal(await download.getAttribute('href'),output,'Download still refers to the generated output while viewing its original');
  await compare.click();
  assert.equal(await image.getAttribute('src'),output);
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>document.activeElement===document.querySelectorAll('#beauty-history button')[1]);
  assert.equal(await page.locator('#beauty-result-image').getAttribute('src'),deckUrl);
  assert.equal(await page.locator('#beauty-result').getAttribute('data-before-source-id'),'photo-2');
  assert.equal(await page.locator('#beauty-photo-preview').evaluate(el=>el.naturalWidth),900,'The editor retains its upload and comparison');

  s.missingSources.add('photo-1');
  await saved.click();
  await page.waitForFunction(()=>document.querySelector('#beauty-zoom-download').download.includes('job-1'));
  const missing=page.waitForResponse(response=>response.url().endsWith('/api/assets/photo-1')&&response.status()===404);
  await compare.click();await missing;
  await page.waitForFunction(()=>{
   const button=document.querySelector('#beauty-zoom-compare');
   return button.hidden||button.disabled||document.querySelector('#beauty-zoom-dialog').textContent.toLowerCase().includes('unavailable');
  });
  assert.equal(await image.getAttribute('src'),await download.getAttribute('href'),'An unavailable original leaves the saved output visible and downloadable');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  assert.equal(s.submits,2,'Opening, comparing and closing a saved image never submits a job');
  await page.evaluate(()=>window.__beautyAccount.signOut());
  await viewer.waitFor({state:'hidden'});
  assert.equal(await image.getAttribute('src'),null);
  assert.equal(await download.getAttribute('href'),null);
  assert.deepEqual(s.errors,[]);await s.context.close();
 }
 // The approved generation reference stays independent of the new presentation assets.
 {
  const s=await scenario({role:'customer',width:1440}),{page}=s;
  await page.locator('#beauty-photo').setInputFiles(input);
  await page.waitForFunction(()=>document.querySelector('#beauty-generate').textContent.includes('23 credits'));
  await page.locator('[data-beauty-choice="beauty-makeup"][data-value="bold"]').click();
  await page.waitForFunction(()=>document.querySelector('#beauty-generate').textContent.includes('31 credits'));
  const q=s.quotes.at(-1),references=q.settings.referenceSourceIds;
  assert.deepEqual(references,['photo-1','photo-2'],'One uploaded person and one auto-staged makeup reference');
  assert.deepEqual(q.settings.referenceRoles.map(r=>r.role),['base','custom']);
  assert.match(q.settings.referenceRoles[1].note,/makeup colour, placement, shape/);
  assert.deepEqual(s.sources.get('photo-2').body,readFileSync('lab/visuals/beauty/atelier/alter-makeup-bold-20261108-v2.webp'));
  assert.equal(s.uploads,2);assert.equal(s.submits,0,'Preparing the reference never generates');
  await page.locator('#beauty-model').selectOption('seedream');
  assert.equal(await page.locator('#beauty-resolution').inputValue(),'1k');
  await page.locator('#beauty-model').selectOption('seedream55');
  await page.waitForFunction(()=>document.querySelector('#beauty-generate').textContent.includes('31 credits'));
  assert.equal(s.quotes.at(-1).settings.engine,'seedream55');
   assert.deepEqual(await page.locator('#beauty-resolution option').evaluateAll(opts=>opts.map(o=>o.value)),['1k','1.5k','2k']);
   assert.equal(await page.locator('#beauty-resolution').inputValue(),'1.5k','Seedream 5.5 must select its 1.5K default');
   assert.equal(s.quotes.at(-1).settings.resolution,'1.5k','The 1.5K choice must reach the bound quote');
  assert.deepEqual(s.quotes.at(-1).settings.referenceSourceIds,references,'Changing models reuses the makeup asset');
  assert.equal(s.uploads,2,'Repeated quotes do not upload the same makeup twice');
  await page.locator('#beauty-generate').click();
  await page.locator('#beauty-result').waitFor({state:'visible'});
  assert.equal(s.submits,1);assert.equal(await page.locator('#beauty-processing').isVisible(),false);
  assert.deepEqual(s.errors,[]);await s.context.close();
 }

 // Accepted jobs hand off to Results while the photo vanishes into a real-state
 // cinematic stage. New edit cannot resubmit the prior quote or lose its source.
 {
  const s=await scenario({role:'customer',width:1440,pendingJob:true,motion:'no-preference'}),{page}=s;
  await page.locator('#beauty-photo').setInputFiles(input);
  await page.waitForFunction(()=>document.querySelector('#beauty-generate').textContent.includes('23 credits'));
  await page.locator('#beauty-generate').click();
  await page.waitForFunction(()=>document.querySelector('#beauty-generate').textContent==='New edit');
  assert.equal(await page.locator('#beauty-generate').isEnabled(),true,'Accepted job unlocks New edit');
  assert.equal(await page.locator('#beauty-processing').isVisible(),true,'Live in-photo stage replaces source while generating');
  assert.equal(await page.locator('#beauty-processing canvas.pv-beauty-fabric').count(),1,'Procedural textile mounts once');
  await page.waitForTimeout(460);
  assert.equal(await page.locator('#beauty-photo-preview').evaluate(node=>getComputedStyle(node).opacity),'0','Source photograph fades out behind stage');
  await page.waitForFunction(()=>!!document.querySelector('#beauty-history button[data-beauty-pending]'));
  await page.locator('#beauty-generate').click();
  assert.equal(s.submits,1,'New edit does not send a second paid request');
  assert.equal(await page.locator('#beauty-processing').isVisible(),false,'Stage leaves the photo deck after handoff');
  assert.equal(await page.locator('#beauty-photo-preview').isVisible(),false,'New edit starts with empty photo canvas');
  assert.equal(await page.locator('#beauty-history button[data-beauty-pending]').count(),1,'Old job remains in Results');
  const newPhoto=await testPhoto(page,900,600,'#ad3020');
  await page.locator('#beauty-photo').setInputFiles(newPhoto);
  await page.waitForFunction(()=>document.querySelector('#beauty-generate').textContent.includes('31 credits'));
  assert.equal(s.submits,1,'New photo price preparation is not another generation');
  s.jobs[0].status='completed';s.jobs[0].outputId='output-1';
  await page.locator('#beauty-refresh').click();
  await page.waitForFunction(()=>!!document.querySelector('#beauty-history button img'));
  assert.equal(await page.locator('#beauty-result').isVisible(),false,'Background completion does not replace new draft');
  await page.locator('#beauty-history button').first().click();
  await page.waitForFunction(()=>document.querySelector('#beauty-zoom-dialog').open&&document.querySelector('#beauty-zoom-download').download.includes('job-1'));
  assert.equal(await page.locator('#beauty-result').isVisible(),false,'Viewing a saved result does not replace a new draft');
  assert.equal(await page.locator('#beauty-photo-preview').evaluate(el=>el.naturalWidth),900,'New draft is preserved independently of completed job');
  assert.equal(s.submits,1);
  assert.deepEqual(s.errors,[]);await s.context.close();
 }
 // A delayed gallery asset, a history refresh and a live completion can overlap.
 {
  const s=await scenario({role:'customer',width:390,height:844,pendingJob:true}),{page}=s;
  await page.locator('#beauty-photo').setInputFiles(input);
  await page.getByRole('button',{name:'Generate · 23 credits'}).waitFor();
  const settings=s.quotes[0].settings,createdAt=Date.now();
  const saved={id:'saved-fast',status:'completed',outputId:'fast-output',createdAt,settings};
  s.jobs.push({...saved,id:'saved-slow',outputId:'slow-output'},saved);
  let releaseSlow;
  const slow=new Promise(resolve=>{releaseSlow=resolve;});
  await page.route('**/api/assets/slow-output',async route=>{await slow;await route.fallback();});
  await page.locator('#beauty-generate').click();
  const history=page.locator('#beauty-history button'),viewer=page.locator('#beauty-zoom-dialog'),download=page.locator('#beauty-zoom-download');
  const pending=history.nth(0),slowTile=history.nth(1),fastTile=history.nth(2);
  await pending.waitFor();
  assert.equal(await pending.isDisabled(),true,'Queued results are status tiles');
  await slowTile.tap();
  await viewer.waitFor({state:'visible'});
  await page.locator('#beauty-zoom-close').tap();
  await viewer.waitFor({state:'hidden'});
  assert.equal(await page.locator('#beauty-processing').isVisible(),true);
  assert.equal(await page.locator('#beauty-generate').textContent(),'New edit');
  await fastTile.tap();
  await page.waitForFunction(()=>document.querySelector('#beauty-zoom-download').download.includes('saved-fast'));
  const visibleOutput=await download.getAttribute('href');
  const staleFinished=page.waitForResponse('**/api/assets/slow-output');
  releaseSlow();await staleFinished;
  s.jobs[0].status='completed';s.jobs[0].outputId='output-1';
  await page.waitForFunction(()=>document.querySelector('#beauty-download').download.includes('job-1')&&!document.querySelector('#beauty-result').hidden);
  await page.waitForFunction(()=>document.querySelectorAll('#beauty-history button img').length===3);
  assert.equal(await viewer.isVisible(),true,'Job completion leaves the selected gallery image open');
  assert.equal(await page.locator('#beauty-zoom-image').getAttribute('src'),visibleOutput);
  assert.equal(await download.getAttribute('href'),visibleOutput,'The selected output survives thumbnail refresh and older requests');
  assert.equal(await page.evaluate(async url=>(await fetch(url)).ok,visibleOutput),true,'The open output stays downloadable across history refresh');
  await page.locator('#beauty-zoom-close').tap();
  assert.equal(await page.locator('#beauty-processing').isVisible(),false,'The editor shows the completed active job on return');

  // Hold the saved portrait until after the modal's first layout at each viewport.
  const portrait=await testPhoto(page,1200,1600,'#32465b');
  s.sources.set('fast-output',{contentType:portrait.mimeType,body:portrait.buffer});
  const stage=viewer.locator('#beauty-zoom-stage');
  const geometry=()=>viewer.evaluate(dialog=>{
   const toolbar=dialog.querySelector('.beauty-zoom-toolbar'),stage=dialog.querySelector('#beauty-zoom-stage');
   const bounds=[dialog,toolbar,stage].map(node=>{const {x,y,width,height}=node.getBoundingClientRect();return [x,y,width,height];});
   return {bounds,overflow:[stage.scrollWidth-stage.clientWidth,stage.scrollHeight-stage.clientHeight]};
  });
  for(const viewport of [{width:390,height:844},{width:1910,height:913}]){
   await page.setViewportSize(viewport);
   let release;
   const held=new Promise(resolve=>{release=resolve;});
   await page.route('**/api/assets/fast-output',async route=>{await held;await route.fallback();},{times:1});
   const requested=page.waitForRequest('**/api/assets/fast-output');
   await page.locator('#beauty-refresh').click();await requested;
   await fastTile.click();
   await viewer.waitFor({state:'visible'});
   const loading=await geometry();
   release();
   await page.waitForFunction(()=>document.querySelector('#beauty-zoom-image').naturalWidth===1200);
   await page.locator('#beauty-zoom-image').evaluate(img=>img.decode());
   await page.getByRole('button',{name:'Show original'}).waitFor();
   const fitted=await geometry();
   assert.deepEqual(fitted.bounds,loading.bounds,'Opening a saved portrait keeps the modal, toolbar and stage in place at '+viewport.width);
   assert.deepEqual(loading.overflow,[0,0],'Loading does not introduce scrollbars');
   assert.deepEqual(fitted.overflow,[0,0],'The full portrait fits without scrollbars or rounding overflow');
   await page.getByRole('button',{name:'Zoom in'}).click();
   assert.ok(await stage.evaluate(node=>node.scrollHeight>node.clientHeight),'A native-size portrait can still be panned');
   await page.getByRole('button',{name:'Fit',exact:true}).click();
   assert.deepEqual(await geometry(),fitted,'Returning to Fit restores the original geometry');
   await page.locator('#beauty-zoom-close').click();
  }
  assert.equal(s.submits,1);assert.deepEqual(s.errors,[]);await s.context.close();
 }
 // The homepage uses the real new menu, retaining its original Fashion URL.
 {
  const s=await scenario({role:'guest'});await s.page.goto(base+'/lab/index.html');await s.page.locator('.pv-studios-trigger').click();
  assert.match(await s.page.getByRole('link',{name:'Fashion Studio',exact:true}).getAttribute('href'),/tool=fashion/);
  assert.match(await s.page.locator('.pv-studios-character-link').getAttribute('href'),/character-studio\.html$/);
  assert.match(await s.page.locator('#hero-title').textContent(),/PV LAB/);await s.context.close();
 }
 {
  const s=await scenario({role:'guest',width:390});await s.page.goto(base+'/lab/moods.html');
  await s.page.locator('.pv-studios-trigger').click();
  await s.page.getByRole('link',{name:'Alter',exact:true}).click();
  await s.page.waitForURL('**/lab/beauty.html');
  assert.equal(await s.page.locator('h1').textContent(),'ALTER Studio');await s.context.close();
 }
 console.log('PASS Beauty: desktop/mobile, menu, guest isolation, owner/customer, exact credits, one submit, stale quotes, ambiguity and logout privacy');
}finally{await browser.close();server.close();}
));
     if(category==='light'){
      assert.equal(await preview.evaluate(el=>getComputedStyle(el).filter),'none','Approved Light cards are not regraded');
      const expandedCard=dialog.locator('#expanded-gallery-light button[value="'+option.id+'"]');
      assert.equal(await expandedCard.getAttribute('data-preview'),await preview.getAttribute('data-full-preview'));
      await expandedCard.click();
      await dialog.locator('#beauty-reference-image').evaluate(img=>img.decode());
      assert.equal(await dialog.locator('#beauty-reference-image').getAttribute('src'),await preview.getAttribute('data-full-preview'));
     }
     if(['natural','fresh','daylight','rim'].includes(option.id))await dialog.screenshot({path:'test-results/beauty-'+category+'-'+option.id+'-'+width+'.png'});
     await dialog.getByRole('button',{name:category==='light'?'Apply Look':'Cancel',exact:true}).click();
     assert.equal(await page.locator('#beauty-'+category).inputValue(),option.id);
    }
   }
  }
  await page.locator('#beauty-tab-hair').click();
  await hairTab(page.locator('#beauty-panel-hair'),'beauty-hair').click();
  await page.locator('[data-value="architectural-updo"]').click();
  await hairTab(page.locator('#beauty-panel-hair'),'beauty-hair-color').click();
  await page.locator('[data-value="dusty-pink"]').click();
  await page.waitForFunction(()=>document.querySelector('#beauty-generate').textContent.includes('credits'));
  assert.equal(await page.locator('#beauty-hair').inputValue(),'architectural-updo');
  assert.equal(await page.locator('#beauty-hair-color').inputValue(),'dusty-pink');
  assert.deepEqual(s.quotes.at(-1).settings.referenceRoles.slice(-2).map(r=>r.name),['ALTER hairstyle: architectural-updo','ALTER hair color: Dusty Pink']);
  assert.equal(s.submits,0,'Every option selection remains non-generating');
  await page.locator('[data-look="night"]').click();
  assert.equal(await page.locator('#beauty-light').inputValue(),'low-key','Night recipe is reflected in the actual Light field');
  await page.locator('#beauty-tab-light').click();
  await page.locator('[data-beauty-choice="beauty-light"][data-value="keep"]').click();
  assert.equal(await page.locator('#beauty-direction').inputValue(),'','Old automatic low-key instruction cannot override Original');
  await page.locator('#beauty-direction').fill('Keep my jacket exactly as uploaded.');
  await page.locator('[data-beauty-choice="beauty-light"][data-value="flash"]').click();
  assert.equal(await page.locator('#beauty-direction').inputValue(),'Keep my jacket exactly as uploaded.','Manual writing is never erased');
  assert.equal(await page.locator('[data-beauty-original].has-source').count(),6,'Original thumbnails use the current uploaded photo');
  await page.locator('#beauty-reset-look').click();
  for(const tab of ['makeup','hair','skin','light','color']){
   await page.locator('#beauty-tab-'+tab).click();
   await page.screenshot({path:'test-results/beauty-category-'+tab+'-'+width+'.png',fullPage:true});
  }
  await page.evaluate(()=>window.__beautyAccount.signOut());
  await page.waitForFunction(()=>document.querySelector('#beauty-photo-preview').hidden);
  assert.equal(await page.locator('[data-beauty-original].has-source').count(),0,'Sign-out removes every private source preview');
  assert.deepEqual(s.errors,[]);await s.context.close();
 }
 // Tab state, native generation settings, reset and busy controls remain connected.
 for(const width of [1440,390]){
  const s=await scenario({role:'customer',width,height:900}),{page}=s;
  const defaults=()=>page.evaluate(()=>Object.fromEntries(['makeup','hair','skin','light','color','strength'].map(k=>[k,document.getElementById('beauty-'+k).value])));
  assert.deepEqual(await defaults(),{makeup:'keep',hair:'keep',skin:'natural',light:'keep',color:'keep',strength:'50'});
  await page.locator('#beauty-photo').setInputFiles(input);
  await page.waitForFunction(()=>document.querySelector('#beauty-generate').textContent.includes('23 credits'));
  const buttonGeometry=()=>page.locator('#beauty-generate').evaluate(button=>{const a=button.getBoundingClientRect(),b=button.closest('.beauty-edit-panel').getBoundingClientRect();return {x:a.left-b.left,y:a.top-b.top,width:a.width,height:a.height};});
  const quoted=s.quotes.length,buttonBefore=await buttonGeometry();
  for(const tab of ['hair','skin','light','color','makeup'])await page.locator('#beauty-tab-'+tab).click();
  await page.waitForTimeout(500);
  assert.equal(s.quotes.length,quoted,'Tab browsing does not invalidate or reprice a quote');
  assert.equal(s.submits,0,'Tab browsing cannot generate');
  assert.deepEqual(await buttonGeometry(),buttonBefore,'Generate placement stays stable across tabs');
  for(const [tab,value] of [['makeup','metallic'],['hair','wet-look'],['skin','matte'],['light','flash'],['color','warm']]){
   await page.locator('#beauty-tab-'+tab).click();
   await page.locator(`[data-beauty-choice="beauty-${tab}"][data-value="${value}"]`).click();
   assert.equal(await page.locator('#beauty-reference-dialog').evaluate(el=>el.open),false,'Compact selection must not expand the deck');
  }
  await page.waitForFunction(()=>document.querySelector('#beauty-generate').textContent.includes('31 credits'));
  assert.deepEqual(await defaults(),{makeup:'metallic',hair:'wet-look',skin:'matte',light:'flash',color:'warm',strength:'50'});
  const prompt=s.quotes.at(-1).settings.prompt;
  for(const pattern of [/metallic fashion/,/wet look/i,/matte finish/,/on-camera flash/,/warm colour/])assert.match(prompt,pattern);
  assert.equal(s.submits,0,'Selecting look options only prepares a price');
  await page.locator('#beauty-tab-makeup').focus();await page.keyboard.press('ArrowRight');
  assert.equal(await page.locator('#beauty-tab-hair').getAttribute('aria-selected'),'true');
  await page.keyboard.press('End');assert.equal(await page.locator('#beauty-tab-color').getAttribute('aria-selected'),'true');
  await page.evaluate(()=>document.querySelector('#beauty-color').disabled=true);
  await page.waitForFunction(()=>document.querySelector('[data-beauty-choice="beauty-color"]').disabled);
  assert.equal(await page.locator('[data-beauty-choice="beauty-color"][data-value="cool"]').isDisabled(),true,'Native busy state disables visual choices');
  await page.evaluate(()=>document.querySelector('#beauty-color').disabled=false);
  await page.locator('#beauty-reset-look').click();
  assert.deepEqual(await defaults(),{makeup:'keep',hair:'keep',skin:'natural',light:'keep',color:'keep',strength:'50'});
  await page.locator('[data-look="editorial"]').focus();await page.keyboard.press('End');
  const visible=await page.locator('[data-look="windblown"]').evaluate(card=>{const a=card.getBoundingClientRect(),b=card.parentElement.getBoundingClientRect();return a.left>=b.left-3&&a.right<=b.right+3;});
  assert.equal(visible,true,'Last archive card is fully reachable by keyboard');
  assert.equal(await page.locator('#beauty-direction').inputValue(),'','Archive keyboard navigation does not apply the focused preset');
  await page.evaluate(()=>window.__beautyAccount.signOut());
  await page.waitForFunction(()=>document.querySelector('#beauty-photo-preview').hidden);
  assert.deepEqual(await defaults(),{makeup:'keep',hair:'keep',skin:'natural',light:'keep',color:'keep',strength:'50'});
  assert.equal(await page.locator('#beauty-tab-makeup').getAttribute('aria-selected'),'true','Sign-out resets visible tab');
  assert.equal(await page.locator('[data-beauty-choice="beauty-makeup"][data-value="keep"]').getAttribute('aria-pressed'),'true');
  assert.deepEqual(s.errors,[]);await s.context.close();
 }
 for(const width of [1448,1024,390,320]){
  const s=await scenario({role:'guest',width}),{page}=s;
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'Beauty has no horizontal overflow at '+width);
  const header=page.locator('.beauty-header'),nav=header.locator('nav[aria-label="Creative tools"]');
  const navLabels=await nav.locator(':scope > a:not([hidden]), :scope > .pv-studios-menu > .pv-studios-trigger').allTextContents();
  assert.deepEqual(navLabels,['Image','Video','Upscaler','Studios','Moods'],'Beauty uses the standard Studio menu, not its old standalone links');
  const headerBounds=await header.boundingBox();
  assert.equal(Math.round(headerBounds.y),0,'Global header aligns to the top edge');
  assert.equal(Math.round(headerBounds.height),width<=900?104:70,'Beauty retains Studio header proportions');
  assert.equal(await header.locator('.beauty-assets-link').getAttribute('href'),'./studio.html?tool=assets');
  assert.equal(await header.getByRole('link',{name:'Effects'}).isVisible(),false,'Effects remains owner-only');
  assert.equal(await header.getByRole('link',{name:'Pricing'}).count(),0,'No second Pricing header');
  assert.equal(await header.getByRole('link',{name:'Open studio'}).count(),0,'No duplicate Studio launch in header');
  assert.equal(await header.getByRole('link',{name:'Credits'}).count(),0,'Credit controls stay in the account menu');
  await page.locator('.pv-studios-trigger').click();
  await page.locator('.pv-studios-panel').waitFor({state:'visible'});
  assert.equal(await page.getByRole('link',{name:'Alter',exact:true}).isVisible(),true);
  assert.equal(await page.getByRole('link',{name:'Character Studio',exact:true}).isVisible(),true);
  assert.equal(await page.getByRole('link',{name:'Retouch Studio',exact:true}).count(),0);
  assert.equal(await page.getByRole('link',{name:'Outfit Studio',exact:true}).count(),0);
  assert.equal(await page.locator('.pv-studios-tile').count(),4);
  const bounds=await page.locator('.pv-studios-panel').boundingBox();assert.ok(bounds.x>=0&&bounds.x+bounds.width<=width+1);
  await page.screenshot({path:'test-results/beauty-menu-'+width+'.png',fullPage:true});
  await page.keyboard.press('Escape');assert.equal(await page.locator('.pv-studios-panel').isVisible(),false);
  await page.locator('#beauty-photo').setInputFiles(input);await page.locator('#beauty-photo-preview').waitFor({state:'visible'});
  assert.deepEqual(s.calls,[],'Guest selects local photo without private API requests');
  await page.locator('#beauty-generate').click();await page.waitForFunction(()=>window.__signins===1);
  assert.deepEqual(s.calls,[],'Guest Generate opens sign-in without uploading, quoting or submitting');
  await page.screenshot({path:'test-results/beauty-'+width+'.png',fullPage:true});assert.deepEqual(s.errors,[]);await s.context.close();
 }
 for(const options of [{role:'customer',width:1448},{role:'owner',width:1448},{role:'customer',width:390}]){
  const s=await scenario(options),{page}=s;
  assert.equal(await page.locator('#beauty-effects-link').isVisible(),options.role==='owner','Effects matches server-verified Studio owner visibility');
  assert.equal(await page.locator('.beauty-assets-link').getAttribute('href'),'./studio.html?tool=assets');
  assert.equal(await page.locator('#beauty-account').isVisible(),true,'Signed-in account menu is visible on Beauty');
  await page.locator('#beauty-photo').setInputFiles(input);
  await page.waitForFunction(()=>document.querySelector('#beauty-generate').textContent.includes('23 credits'));
  const dims=await page.locator('#beauty-photo-preview').evaluate(el=>({width:el.naturalWidth,height:el.naturalHeight}));
   assert.equal(s.quotes[0].settings.aspectRatio,beautyAutoRatio(dims.width,dims.height),'Auto quotes the uploaded photo\'s closest supported aspect ratio');
   assert.match(await page.locator('#beauty-ratio option[value="auto"]').textContent(),new RegExp(beautyAutoRatio(dims.width,dims.height).replace(':','\\:')));
  assert.equal(await page.locator('#beauty-ratio').inputValue(),'auto','Auto remains selected in the approved UI');
  assert.equal(s.submits,0,'Quoting does not generate');assert.equal(s.uploads,1);
  await page.evaluate(()=>{document.querySelector('#beauty-form').requestSubmit();document.querySelector('#beauty-form').requestSubmit()});
  await page.locator('#beauty-result').waitFor({state:'visible'});assert.equal(s.submits,1,'Double-click submits exactly once');
  await page.locator('#beauty-generate').click({trial:true});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'Completed result does not widen the page');
  await page.screenshot({path:'test-results/beauty-result-'+options.role+'-'+options.width+'.png',fullPage:true});
  assert.equal(await page.locator('#beauty-download').getAttribute('href').then(v=>v.startsWith('blob:')),true);

  const resultSrc=await page.locator('#beauty-result-image').getAttribute('src');
  await page.locator('#beauty-zoom-open').click();
  const viewer=page.locator('#beauty-zoom-dialog');
  assert.equal(await viewer.evaluate(el=>el.open),true,'Completed result opens the full-size viewer');
  assert.equal(await page.locator('#beauty-zoom-image').getAttribute('src'),resultSrc,'Zoom uses the exact private generated result');
  await page.locator('#beauty-zoom-image').evaluate(image=>image.decode());
  await page.locator('#beauty-zoom-in').click();
  await page.locator('#beauty-zoom-in').click();
  assert.equal(await page.locator('#beauty-zoom-level').textContent(),'150%','Zoom increases above native size');
  await page.locator('#beauty-zoom-fit').click();
  assert.equal(await page.locator('#beauty-zoom-level').textContent(),'Fit','Fit restores full composition');
  assert.equal(await page.locator('#beauty-zoom-download').getAttribute('href'),await page.locator('#beauty-download').getAttribute('href'),'Full-size viewer downloads the original output');
  await page.keyboard.press('Escape');
  assert.equal(await viewer.evaluate(el=>el.open),false,'Escape closes the viewer');
  assert.equal(s.submits,1,'Zoom and close do not request another generation');
   assert.equal(await page.locator('#beauty-result').getAttribute('data-before-source-id'),'photo-1','Before image belongs to the actual generated job source');
  await page.locator('#beauty-zoom-open').click();
  assert.equal(await page.locator('#beauty-zoom-dialog').evaluate(el=>el.open),true,'Zoom can be opened from a saved result');
  await page.evaluate(()=>window.__beautyAccount.signOut());
  await page.waitForFunction(()=>!document.querySelector('#beauty-zoom-dialog').open);
  assert.equal(await page.locator('#beauty-zoom-image').getAttribute('src'),null,'Sign-out removes private zoom image');
  await page.waitForFunction(()=>document.querySelector('#beauty-result').hidden&&document.querySelector('#beauty-photo-preview').hidden);
  assert.equal(await page.locator('#beauty-history').textContent(),'');assert.equal(await page.locator('#beauty-direction').inputValue(),'');assert.equal(await page.locator('#beauty-photo-preview').getAttribute('src'),null);
  assert.deepEqual(s.errors,[]);await s.context.close();
 }
 for(const width of [1440,390]){
  const s=await scenario({width,height:850}),{page}=s;
  const generate=page.locator('#beauty-generate'), remove=page.getByRole('button',{name:'Remove photo'});
  const fileInput=page.locator('#beauty-photo'), preview=page.locator('#beauty-photo-preview');
  const preset=page.locator('[data-beauty-choice="beauty-makeup"][data-value="bold"]');
  assert.equal(await remove.isVisible(),false);
  await fileInput.setInputFiles(input);
  await page.getByRole('button',{name:'Generate · 23 credits'}).waitFor();
  const changeBox=await page.getByRole('button',{name:'Change photo'}).boundingBox(),removeBox=await remove.boundingBox();
  assert.ok(removeBox.x>=changeBox.x+changeBox.width-1 && Math.abs(removeBox.y-changeBox.y)<6,'Source actions are side by side');

  let releaseQuote;
  const gate=new Promise(resolve=>{releaseQuote=resolve;});
  const holdPrice=async route=>{await gate;await route.fallback();};
  await page.route('**/api/quotes',holdPrice);
  const pricing=page.waitForRequest('**/api/quotes');
  await preset.click();
  await pricing;
  assert.equal(await generate.isEnabled(),true);
  assert.equal((await generate.innerText()).trim(),'Generate');
  assert.equal(await generate.getAttribute('aria-busy'),'false');
  await generate.click();
  await generate.click();
  assert.equal(s.submits,0);
  releaseQuote();
  await page.getByRole('button',{name:'Generate · 31 credits'}).waitFor();
  assert.equal(s.submits,0,'No pending click can spend a newly quoted amount');
  await page.unroute('**/api/quotes',holdPrice);
  await generate.dblclick();
  await page.locator('#beauty-result').waitFor({state:'visible'});
  assert.equal(s.submits,1);
  assert.deepEqual(s.jobs[0].settings,s.quotes.at(-1).settings);

  await page.locator('#beauty-history button').first().waitFor();
  const resultLayout=await page.evaluate(()=>({
   resultBottom:document.querySelector('#beauty-result').getBoundingClientRect().bottom,
   actionsTop:document.querySelector('#beauty-remove-photo').getBoundingClientRect().top
  }));
  assert.ok(resultLayout.actionsTop>=resultLayout.resultBottom-1,'Source actions outside comparison at '+width+': '+JSON.stringify(resultLayout));
  let releaseStale;
  const staleGate=new Promise(resolve=>{releaseStale=resolve;});
  await page.route('**/api/quotes',async route=>{await staleGate;await route.fallback();});
  const stale=page.waitForRequest('**/api/quotes');
  await page.locator('#beauty-direction').fill('Retain the selected makeup');
  await stale;
  await remove.click();
  const staleResponse=page.waitForResponse('**/api/quotes');
  releaseStale();await (await staleResponse).finished();
  assert.equal(await preview.getAttribute('src'),null);
  assert.ok(await page.locator('#beauty-photo-empty').isVisible());
  assert.equal(await remove.isVisible(),false);
  assert.equal(await page.locator('#beauty-change-photo').innerText(),'Upload image');
  assert.equal(await page.locator('#beauty-makeup').inputValue(),'bold');
  assert.equal(await page.locator('#beauty-direction').inputValue(),'Retain the selected makeup');
  assert.equal((await generate.innerText()).trim(),'Generate');
  assert.equal(s.submits,1);assert.equal(s.calls.some(call=>call.method==='DELETE'),false);
  assert.ok(await page.locator('#beauty-history button').first().isVisible());
  await fileInput.setInputFiles(input);
  await page.getByRole('button',{name:'Generate · 31 credits'}).waitFor();
  assert.ok(await remove.isVisible());
  assert.equal(s.submits,1);
  assert.deepEqual(s.errors,[]);
  await s.context.close();
 }
 {
  const s=await scenario({malformed:true}),{page}=s;await page.locator('#beauty-photo').setInputFiles(input);
  await page.waitForFunction(()=>document.querySelector('#beauty-status').textContent.includes('credit price'));
  await page.locator('#beauty-generate').click();assert.equal(s.submits,0,'Invalid credit quote cannot generate');await s.context.close();
 }
 {
  const s=await scenario({delayed:true}),{page}=s;
  // Checking begins during upload too. Exercise a genuinely in-flight stale quote.
  const pendingQuote=page.waitForRequest(request=>new URL(request.url()).pathname==='/api/quotes'&&request.method()==='POST');
  await page.locator('#beauty-photo').setInputFiles(input);
  await pendingQuote;
  assert.equal(s.submits,0,'Pending quote cannot submit automatically');
  await page.locator('#beauty-direction').fill('A different look');
  await page.waitForFunction(()=>document.querySelector('#beauty-generate').textContent.includes('31 credits'));
  await page.locator('#beauty-generate').click();await page.locator('#beauty-result').waitFor({state:'visible'});
  assert.equal(s.submits,1);assert.match(s.jobs[0].settings.prompt,/A different look/);assert.equal(s.uploads,1);await s.context.close();
 }
 {
  const s=await scenario({submitFailure:true}),{page}=s;await page.locator('#beauty-photo').setInputFiles(input);
  await page.waitForFunction(()=>document.querySelector('#beauty-generate').textContent.includes('23 credits'));
  await page.locator('#beauty-generate').click();await page.waitForFunction(()=>!document.querySelector('#beauty-check-history').hidden);
  await page.evaluate(()=>document.querySelector('#beauty-form').requestSubmit());assert.equal(s.submits,1,'Ambiguous submission is never retried automatically');
  await page.reload();await page.locator('#beauty-check-history').waitFor({state:'visible'});assert.equal(s.submits,1,'Reload cannot submit or reprice an ambiguous request');
  await s.context.close();
 }
 for(const width of [1448,390]){
  console.log('ALTER comparison checks at '+width+'px');
  const s=await scenario({width,height:844}),{page}=s;
  const portrait=await testPhoto(page,600,900,'#a52020'),landscape=await testPhoto(page,900,600,'#206030');
  await page.locator('#beauty-photo').setInputFiles(portrait);
  await page.waitForFunction(()=>document.querySelector('#beauty-generate').textContent.includes('23 credits'));
  assert.equal(s.quotes.at(-1).settings.aspectRatio,'2:3');
  assert.deepEqual(await page.locator('#beauty-model option').allTextContents(),['Seedream 5 Pro','Seedream 5.5','Seedream Flash']);
  assert.equal(await page.locator('#beauty-model').inputValue(),'seedream55');
  assert.equal(await page.locator('#beauty-resolution').inputValue(),'1.5k');
  assert.equal(s.quotes.at(-1).settings.engine,'seedream55');
  assert.equal(s.quotes.at(-1).settings.resolution,'1.5k');
  const illustrative=page.getByText('Illustrative directions. Actual results may vary.',{exact:true});
  await illustrative.scrollIntoViewIfNeeded();assert.equal(await illustrative.isVisible(),true);
  await page.locator('#beauty-generate').click();await page.locator('#beauty-result').waitFor({state:'visible'});
  const originalUrl=await page.locator('.beauty-before-image').getAttribute('src');
  assert.notEqual(originalUrl,await page.locator('#beauty-photo-preview').getAttribute('src'),'Comparison owns a URL independent of the upload tile');
  await page.locator('.beauty-before-image').evaluate(image=>image.decode());
  const slider=page.getByRole('slider',{name:'Before and after image comparison'});
  await slider.press('End');assert.equal(await slider.getAttribute('aria-valuenow'),'100');
  await slider.press('Home');await slider.press('ArrowRight');assert.equal(await slider.getAttribute('aria-valuenow'),'5');
  if(width===390){
   const box=await page.locator('#beauty-result').boundingBox();
   const handle=await slider.boundingBox(),cdp=await page.context().newCDPSession(page);
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:handle.x+handle.width/2,y:box.y+20}]});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:box.x+box.width*.75,y:box.y+20}]});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   assert.ok(Math.abs(Number(await slider.getAttribute('aria-valuenow'))-75)<=1,'Touch comparison uses the image position');
  }
  await page.locator('#beauty-generate').waitFor({state:'visible'});await page.waitForFunction(()=>!document.querySelector('#beauty-generate').disabled);
  await page.locator('#beauty-photo').setInputFiles(landscape);
  await page.locator('#beauty-photo-preview').waitFor({state:'visible'});
  assert.equal(await page.evaluate(async url=>(await fetch(url)).ok,originalUrl),true,'New upload must not revoke the displayed job original');
  await page.locator('#beauty-direction').fill('Another look');
  const secondQuoted=await page.waitForFunction(()=>document.querySelector('#beauty-generate').textContent.includes('31 credits'),null,{timeout:8000}).then(()=>true).catch(()=>false);
  if(!secondQuoted){
   const debug=await page.evaluate(()=>({button:document.querySelector('#beauty-generate').textContent,disabled:document.querySelector('#beauty-generate').disabled,status:document.querySelector('#beauty-status').textContent,photoSrc:document.querySelector('#beauty-photo-preview').getAttribute('src')?.slice(0,45),inputValue:document.querySelector('#beauty-photo').value,ratio:document.querySelector('#beauty-ratio').value,direction:document.querySelector('#beauty-direction').value}));
   console.error('ALTER second-quote debug',JSON.stringify({debug,calls:s.calls,quotes:s.quotes.map(q=>({id:q.id,ratio:q.settings.aspectRatio,sourceIds:q.settings.referenceSourceIds})),uploads:s.uploads,submits:s.submits,errors:s.errors}));
  }
  assert.equal(secondQuoted,true,'Second source quote should settle after uploading a new photograph');
  assert.equal(s.quotes.at(-1).settings.aspectRatio,'3:2');
  await page.locator('#beauty-model').selectOption('flash');
  await page.waitForFunction(()=>document.querySelector('#beauty-generate').textContent.includes('31 credits'));
  assert.equal(s.quotes.at(-1).settings.engine,'flash','Visible Flash choice selects the Flash engine');
  await page.locator('#beauty-ratio').selectOption('1:1');
  await page.waitForFunction(()=>document.querySelector('#beauty-generate').textContent.includes('31 credits'));
  assert.equal(s.quotes.at(-1).settings.aspectRatio,'1:1','Explicit ratio overrides the photo shape');
  await page.locator('#beauty-generate').click();await page.waitForFunction(()=>document.querySelectorAll('#beauty-history button').length===2);
  await page.locator('#beauty-generate').click({trial:true});
  const saved=page.locator('#beauty-history button').nth(1),viewer=page.locator('#beauty-zoom-dialog');
  const image=page.locator('#beauty-zoom-image'),download=page.locator('#beauty-zoom-download');
  const compare=page.locator('#beauty-zoom-compare'),sourceRequests=()=>s.calls.filter(call=>call.path==='/api/assets/photo-1').length;
  const deckUrl=await page.locator('#beauty-result-image').getAttribute('src'),beforeRequests=sourceRequests();
  if(width===390)await saved.tap();else await saved.click();
  await viewer.waitFor({state:'visible'});
  await page.waitForFunction(()=>document.querySelector('#beauty-zoom-download').download.includes('job-1'));
  const output=await download.getAttribute('href');
  assert.equal(await image.getAttribute('src'),output,'The viewer shows the selected output');
  assert.equal(sourceRequests(),beforeRequests,'Opening an output does not need its original');
  await compare.click();
  await page.waitForFunction(()=>document.querySelector('#beauty-zoom-image').naturalWidth===600);
  assert.deepEqual(await image.evaluate(el=>[el.naturalWidth,el.naturalHeight]),[600,900],'Comparison uses the original of the selected job');
  assert.equal(await download.getAttribute('href'),output,'Download still refers to the generated output while viewing its original');
  await compare.click();
  assert.equal(await image.getAttribute('src'),output);
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>document.activeElement===document.querySelectorAll('#beauty-history button')[1]);
  assert.equal(await page.locator('#beauty-result-image').getAttribute('src'),deckUrl);
  assert.equal(await page.locator('#beauty-result').getAttribute('data-before-source-id'),'photo-2');
  assert.equal(await page.locator('#beauty-photo-preview').evaluate(el=>el.naturalWidth),900,'The editor retains its upload and comparison');

  s.missingSources.add('photo-1');
  await saved.click();
  await page.waitForFunction(()=>document.querySelector('#beauty-zoom-download').download.includes('job-1'));
  const missing=page.waitForResponse(response=>response.url().endsWith('/api/assets/photo-1')&&response.status()===404);
  await compare.click();await missing;
  await page.waitForFunction(()=>{
   const button=document.querySelector('#beauty-zoom-compare');
   return button.hidden||button.disabled||document.querySelector('#beauty-zoom-dialog').textContent.toLowerCase().includes('unavailable');
  });
  assert.equal(await image.getAttribute('src'),await download.getAttribute('href'),'An unavailable original leaves the saved output visible and downloadable');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  assert.equal(s.submits,2,'Opening, comparing and closing a saved image never submits a job');
  await page.evaluate(()=>window.__beautyAccount.signOut());
  await viewer.waitFor({state:'hidden'});
  assert.equal(await image.getAttribute('src'),null);
  assert.equal(await download.getAttribute('href'),null);
  assert.deepEqual(s.errors,[]);await s.context.close();
 }
 // The approved generation reference stays independent of the new presentation assets.
 {
  const s=await scenario({role:'customer',width:1440}),{page}=s;
  await page.locator('#beauty-photo').setInputFiles(input);
  await page.waitForFunction(()=>document.querySelector('#beauty-generate').textContent.includes('23 credits'));
  await page.locator('[data-beauty-choice="beauty-makeup"][data-value="bold"]').click();
  await page.waitForFunction(()=>document.querySelector('#beauty-generate').textContent.includes('31 credits'));
  const q=s.quotes.at(-1),references=q.settings.referenceSourceIds;
  assert.deepEqual(references,['photo-1','photo-2'],'One uploaded person and one auto-staged makeup reference');
  assert.deepEqual(q.settings.referenceRoles.map(r=>r.role),['base','custom']);
  assert.match(q.settings.referenceRoles[1].note,/makeup colour, placement, shape/);
  assert.deepEqual(s.sources.get('photo-2').body,readFileSync('lab/visuals/beauty/atelier/alter-makeup-bold-20261108-v2.webp'));
  assert.equal(s.uploads,2);assert.equal(s.submits,0,'Preparing the reference never generates');
  await page.locator('#beauty-model').selectOption('seedream');
  assert.equal(await page.locator('#beauty-resolution').inputValue(),'1k');
  await page.locator('#beauty-model').selectOption('seedream55');
  await page.waitForFunction(()=>document.querySelector('#beauty-generate').textContent.includes('31 credits'));
  assert.equal(s.quotes.at(-1).settings.engine,'seedream55');
   assert.deepEqual(await page.locator('#beauty-resolution option').evaluateAll(opts=>opts.map(o=>o.value)),['1k','1.5k','2k']);
   assert.equal(await page.locator('#beauty-resolution').inputValue(),'1.5k','Seedream 5.5 must select its 1.5K default');
   assert.equal(s.quotes.at(-1).settings.resolution,'1.5k','The 1.5K choice must reach the bound quote');
  assert.deepEqual(s.quotes.at(-1).settings.referenceSourceIds,references,'Changing models reuses the makeup asset');
  assert.equal(s.uploads,2,'Repeated quotes do not upload the same makeup twice');
  await page.locator('#beauty-generate').click();
  await page.locator('#beauty-result').waitFor({state:'visible'});
  assert.equal(s.submits,1);assert.equal(await page.locator('#beauty-processing').isVisible(),false);
  assert.deepEqual(s.errors,[]);await s.context.close();
 }

 // Accepted jobs hand off to Results while the photo vanishes into a real-state
 // cinematic stage. New edit cannot resubmit the prior quote or lose its source.
 {
  const s=await scenario({role:'customer',width:1440,pendingJob:true,motion:'no-preference'}),{page}=s;
  await page.locator('#beauty-photo').setInputFiles(input);
  await page.waitForFunction(()=>document.querySelector('#beauty-generate').textContent.includes('23 credits'));
  await page.locator('#beauty-generate').click();
  await page.waitForFunction(()=>document.querySelector('#beauty-generate').textContent==='New edit');
  assert.equal(await page.locator('#beauty-generate').isEnabled(),true,'Accepted job unlocks New edit');
  assert.equal(await page.locator('#beauty-processing').isVisible(),true,'Live in-photo stage replaces source while generating');
  assert.equal(await page.locator('#beauty-processing canvas.pv-beauty-fabric').count(),1,'Procedural textile mounts once');
  await page.waitForTimeout(460);
  assert.equal(await page.locator('#beauty-photo-preview').evaluate(node=>getComputedStyle(node).opacity),'0','Source photograph fades out behind stage');
  await page.waitForFunction(()=>!!document.querySelector('#beauty-history button[data-beauty-pending]'));
  await page.locator('#beauty-generate').click();
  assert.equal(s.submits,1,'New edit does not send a second paid request');
  assert.equal(await page.locator('#beauty-processing').isVisible(),false,'Stage leaves the photo deck after handoff');
  assert.equal(await page.locator('#beauty-photo-preview').isVisible(),false,'New edit starts with empty photo canvas');
  assert.equal(await page.locator('#beauty-history button[data-beauty-pending]').count(),1,'Old job remains in Results');
  const newPhoto=await testPhoto(page,900,600,'#ad3020');
  await page.locator('#beauty-photo').setInputFiles(newPhoto);
  await page.waitForFunction(()=>document.querySelector('#beauty-generate').textContent.includes('31 credits'));
  assert.equal(s.submits,1,'New photo price preparation is not another generation');
  s.jobs[0].status='completed';s.jobs[0].outputId='output-1';
  await page.locator('#beauty-refresh').click();
  await page.waitForFunction(()=>!!document.querySelector('#beauty-history button img'));
  assert.equal(await page.locator('#beauty-result').isVisible(),false,'Background completion does not replace new draft');
  await page.locator('#beauty-history button').first().click();
  await page.waitForFunction(()=>document.querySelector('#beauty-zoom-dialog').open&&document.querySelector('#beauty-zoom-download').download.includes('job-1'));
  assert.equal(await page.locator('#beauty-result').isVisible(),false,'Viewing a saved result does not replace a new draft');
  assert.equal(await page.locator('#beauty-photo-preview').evaluate(el=>el.naturalWidth),900,'New draft is preserved independently of completed job');
  assert.equal(s.submits,1);
  assert.deepEqual(s.errors,[]);await s.context.close();
 }
 // A delayed gallery asset, a history refresh and a live completion can overlap.
 {
  const s=await scenario({role:'customer',width:390,height:844,pendingJob:true}),{page}=s;
  await page.locator('#beauty-photo').setInputFiles(input);
  await page.getByRole('button',{name:'Generate · 23 credits'}).waitFor();
  const settings=s.quotes[0].settings,createdAt=Date.now();
  const saved={id:'saved-fast',status:'completed',outputId:'fast-output',createdAt,settings};
  s.jobs.push({...saved,id:'saved-slow',outputId:'slow-output'},saved);
  let releaseSlow;
  const slow=new Promise(resolve=>{releaseSlow=resolve;});
  await page.route('**/api/assets/slow-output',async route=>{await slow;await route.fallback();});
  await page.locator('#beauty-generate').click();
  const history=page.locator('#beauty-history button'),viewer=page.locator('#beauty-zoom-dialog'),download=page.locator('#beauty-zoom-download');
  const pending=history.nth(0),slowTile=history.nth(1),fastTile=history.nth(2);
  await pending.waitFor();
  assert.equal(await pending.isDisabled(),true,'Queued results are status tiles');
  await slowTile.tap();
  await viewer.waitFor({state:'visible'});
  await page.locator('#beauty-zoom-close').tap();
  await viewer.waitFor({state:'hidden'});
  assert.equal(await page.locator('#beauty-processing').isVisible(),true);
  assert.equal(await page.locator('#beauty-generate').textContent(),'New edit');
  await fastTile.tap();
  await page.waitForFunction(()=>document.querySelector('#beauty-zoom-download').download.includes('saved-fast'));
  const visibleOutput=await download.getAttribute('href');
  const staleFinished=page.waitForResponse('**/api/assets/slow-output');
  releaseSlow();await staleFinished;
  s.jobs[0].status='completed';s.jobs[0].outputId='output-1';
  await page.waitForFunction(()=>document.querySelector('#beauty-download').download.includes('job-1')&&!document.querySelector('#beauty-result').hidden);
  await page.waitForFunction(()=>document.querySelectorAll('#beauty-history button img').length===3);
  assert.equal(await viewer.isVisible(),true,'Job completion leaves the selected gallery image open');
  assert.equal(await page.locator('#beauty-zoom-image').getAttribute('src'),visibleOutput);
  assert.equal(await download.getAttribute('href'),visibleOutput,'The selected output survives thumbnail refresh and older requests');
  assert.equal(await page.evaluate(async url=>(await fetch(url)).ok,visibleOutput),true,'The open output stays downloadable across history refresh');
  await page.locator('#beauty-zoom-close').tap();
  assert.equal(await page.locator('#beauty-processing').isVisible(),false,'The editor shows the completed active job on return');

  // Hold the saved portrait until after the modal's first layout at each viewport.
  const portrait=await testPhoto(page,1200,1600,'#32465b');
  s.sources.set('fast-output',{contentType:portrait.mimeType,body:portrait.buffer});
  const stage=viewer.locator('#beauty-zoom-stage');
  const geometry=()=>viewer.evaluate(dialog=>{
   const toolbar=dialog.querySelector('.beauty-zoom-toolbar'),stage=dialog.querySelector('#beauty-zoom-stage');
   const bounds=[dialog,toolbar,stage].map(node=>{const {x,y,width,height}=node.getBoundingClientRect();return [x,y,width,height];});
   return {bounds,overflow:[stage.scrollWidth-stage.clientWidth,stage.scrollHeight-stage.clientHeight]};
  });
  for(const viewport of [{width:390,height:844},{width:1910,height:913}]){
   await page.setViewportSize(viewport);
   let release;
   const held=new Promise(resolve=>{release=resolve;});
   await page.route('**/api/assets/fast-output',async route=>{await held;await route.fallback();},{times:1});
   const requested=page.waitForRequest('**/api/assets/fast-output');
   await page.locator('#beauty-refresh').click();await requested;
   await fastTile.click();
   await viewer.waitFor({state:'visible'});
   const loading=await geometry();
   release();
   await page.waitForFunction(()=>document.querySelector('#beauty-zoom-image').naturalWidth===1200);
   await page.locator('#beauty-zoom-image').evaluate(img=>img.decode());
   await page.getByRole('button',{name:'Show original'}).waitFor();
   const fitted=await geometry();
   assert.deepEqual(fitted.bounds,loading.bounds,'Opening a saved portrait keeps the modal, toolbar and stage in place at '+viewport.width);
   assert.deepEqual(loading.overflow,[0,0],'Loading does not introduce scrollbars');
   assert.deepEqual(fitted.overflow,[0,0],'The full portrait fits without scrollbars or rounding overflow');
   await page.getByRole('button',{name:'Zoom in'}).click();
   assert.ok(await stage.evaluate(node=>node.scrollHeight>node.clientHeight),'A native-size portrait can still be panned');
   await page.getByRole('button',{name:'Fit',exact:true}).click();
   assert.deepEqual(await geometry(),fitted,'Returning to Fit restores the original geometry');
   await page.locator('#beauty-zoom-close').click();
  }
  assert.equal(s.submits,1);assert.deepEqual(s.errors,[]);await s.context.close();
 }
 // The homepage uses the real new menu, retaining its original Fashion URL.
 {
  const s=await scenario({role:'guest'});await s.page.goto(base+'/lab/index.html');await s.page.locator('.pv-studios-trigger').click();
  assert.match(await s.page.getByRole('link',{name:'Fashion Studio',exact:true}).getAttribute('href'),/tool=fashion/);
  assert.match(await s.page.locator('.pv-studios-character-link').getAttribute('href'),/character-studio\.html$/);
  assert.match(await s.page.locator('#hero-title').textContent(),/PV LAB/);await s.context.close();
 }
 {
  const s=await scenario({role:'guest',width:390});await s.page.goto(base+'/lab/moods.html');
  await s.page.locator('.pv-studios-trigger').click();
  await s.page.getByRole('link',{name:'Alter',exact:true}).click();
  await s.page.waitForURL('**/lab/beauty.html');
  assert.equal(await s.page.locator('h1').textContent(),'ALTER Studio');await s.context.close();
 }
 console.log('PASS Beauty: desktop/mobile, menu, guest isolation, owner/customer, exact credits, one submit, stale quotes, ambiguity and logout privacy');
}finally{await browser.close();server.close();}

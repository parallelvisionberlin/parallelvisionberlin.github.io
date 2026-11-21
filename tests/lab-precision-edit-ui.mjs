// Browser-only mock regression for Precision Edit. No fal.ai requests, credentials or paid jobs.
import assert from 'node:assert/strict';
import http from 'node:http';
import {readFileSync,existsSync,mkdirSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(pathToFileURL(process.env.PV_PLAYWRIGHT_MODULE).href);
const studio=readFileSync('lab/studio.html','utf8');
const start=studio.indexOf('<section id="precision-workspace"');
const end=studio.indexOf('<section id="image-studio"',start);
assert.ok(start>0&&end>start,'Real Precision Edit markup must be present in the studio');
const html='<html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
  +'<link rel="stylesheet" href="/lab/precision-edit.css"></head>'
  +'<body style="background:#101114;margin:0;color:white"><div id="app" class="retouch-studio-active" style="display:block;padding:12px;max-width:1400px;margin:auto">'
  +studio.slice(start,end)+'</div></body></html>';
const server=http.createServer((req,res)=>{
  const p=new URL(req.url,'http://localhost').pathname;
  if(p==='/test'){res.writeHead(200,{'Content-Type':'text/html'}).end(html);return;}
  const target=resolve('.',p.slice(1));
  if(!target.startsWith(resolve('.')+'/')||!existsSync(target)){res.writeHead(404).end();return;}
  res.writeHead(200,{'Content-Type':({'.js':'text/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg'}[extname(target)]||'text/plain')}).end(readFileSync(target));
});
await new Promise(resolve=>server.listen(4189,'127.0.0.1',resolve));
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
try{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:4189/test');
  await page.evaluate(async()=>{
    const {createPrecisionEditor}=await import('/lab/precision-edit.js');
    const blobs=new Map();let seq=0;window.pvRequests=[];window.pvJobs=[];window.pvExits=0;
    const make=async(kind)=>{
      const c=document.createElement('canvas');c.width=640;c.height=480;
      const x=c.getContext('2d');x.fillStyle=kind==='original'?'#456a82':kind==='raw'?'#f04422':'#000';
      x.fillRect(0,0,c.width,c.height);
      if(kind==='original'){x.fillStyle='#1e2227';x.fillRect(230,100,190,280);}
      if(kind==='mask'){x.fillStyle='#fff';x.fillRect(230,100,190,280);}
      return new Promise(r=>c.toBlob(r,'image/png'));
    };
    const original=await make('original'),raw=await make('raw'),magic=await make('mask');
    window.pvOriginal=original;window.pvComposite=null;window.pvCreditCost=150;
    const store=async file=>{const id='uploaded-'+(++seq);blobs.set(id,file);return id;};
    const api=async(path,{method='GET',body}={})=>{
      window.pvRequests.push({path,method,body});
      if(path==='/api/precision/segment'&&method==='POST')
        return {requestId:'synthetic-request',ticket:'synthetic-ticket',expires:Date.now()+3600000};
      if(path.startsWith('/api/precision/segment?'))return {status:'completed',maskSourceId:'magic-mask'};
      if(path==='/api/precision/quote')return {quoteId:'e38e4a07-4564-491a-9e1b-d2fd3a167411',ticket:'safe-quote',expiresAt:Date.now()+120000,estimatedUsd:.15,creditCost:window.pvCreditCost,priceIsEstimate:true};
      if(path==='/api/precision/submit')
        return {job:{id:'job-one',status:'queued',outputId:null,settings:{precisionEdit:true,precisionOriginalId:window.pvBaseId,maskSourceId:body.maskSourceId}}};
      if(path==='/api/jobs/job-one')
        return {job:{id:'job-one',status:'completed',outputId:'raw-result',settings:{precisionEdit:true,precisionOriginalId:window.pvBaseId,maskSourceId:window.pvMaskId}}};
      if(path==='/api/precision/commit'){
        window.pvComposite=blobs.get(body.compositeSourceId);
        return {job:{id:'job-one',status:'completed',outputId:body.compositeSourceId,settings:{precisionEdit:true,precisionFinalized:true,precisionOriginalId:window.pvBaseId,maskSourceId:window.pvMaskId}}};
      }
      throw new Error('Unexpected mock endpoint: '+path);
    };
    const assetBlob=async id=>{
      if(id==='magic-mask')return magic;
      if(id==='raw-result')return raw;
      if(id===window.pvBaseId)return original;
      if(id===window.pvMaskId)return blobs.get(id);
      if(blobs.has(id))return blobs.get(id);
      throw new Error('Unknown asset '+id);
    };
    const editor=createPrecisionEditor({customer:()=>!!window.pvCustomer,host:document.querySelector('#app'),api,assetBlob,
      uploadAsset:async file=>{const id=await store(file);if(file.name==='editorial.png')window.pvBaseId=id;if(file.name==='precision-selection.png')window.pvMaskId=id;return id;},
      notify:()=>{},owner:()=>true,falReady:()=>true,onExit:()=>{window.pvExits++;editor.close();},onJob:job=>window.pvJobs.push(job)});
    const file=new File([original],'editorial.png',{type:'image/png'});
    await editor.open({file});
    window.pvEditor=editor;
  });
  assert.equal(await page.locator('#precision-workspace').isVisible(),true);
  assert.equal(await page.locator('#precision-source-holder').isVisible(),true);
  assert.equal(await page.locator('#precision-output-empty').isVisible(),true);
  assert.equal(await page.locator('#precision-generate').isDisabled(),true);
  assert.equal(await page.locator('#precision-generate-action').textContent(),'Apply retouch',
    'Retouch uses a stable action label, never a generic Generate button');
  assert.equal(await page.locator('#precision-tool-magic').getAttribute('aria-pressed'),'true');
  assert.equal(await page.evaluate(()=>window.pvRequests.length),0,'Opening must not charge or submit any inference');
  assert.equal(await page.locator('#precision-zoom-controls').isVisible(),true,'Loaded photo exposes zoom and pan tools');
  const fit=await page.locator('#precision-zoom-value').textContent();assert.equal(fit,'Fit');
  await page.locator('#precision-zoom-in').click();
  assert.notEqual(await page.locator('#precision-zoom-value').textContent(),'Fit','Zoom must change the working view');
  await page.locator('#precision-tool-pan').click();
  const panBox=await page.locator('#precision-selection-canvas').boundingBox();
  await page.mouse.move(panBox.x+panBox.width/2,panBox.y+panBox.height/2);
  await page.mouse.down();await page.mouse.move(panBox.x+panBox.width/2-45,panBox.y+panBox.height/2,{steps:4});await page.mouse.up();
  await page.locator('#precision-zoom-fit').click();
  assert.equal(await page.locator('#precision-zoom-value').textContent(),'Fit');
  await page.locator('#precision-tool-magic').click();
  const source=page.locator('#precision-selection-canvas');
  const rect=await source.boundingBox();assert.ok(rect?.width>200&&rect?.height>100);
  await page.mouse.click(rect.x+rect.width*330/640,rect.y+rect.height*200/480);
  assert.equal(await page.locator('#precision-select-consent').count(),0,'No paid-selection popup');
  await page.waitForFunction(()=>document.querySelector('#precision-status-text').textContent.includes('Object selected'));
  assert.equal(await page.evaluate(()=>window.pvRequests.filter(r=>r.path==='/api/precision/segment'&&r.method==='POST').length),1);
  assert.equal(await page.locator('#precision-generate').isDisabled(),true,'Prompt is still required');
  await page.locator('#precision-tool-brush').click();
  assert.equal(await page.locator('#precision-tool-brush').getAttribute('aria-pressed'),'true');
  assert.match(await page.locator('#precision-status-text').textContent(),/Click and drag directly/);
  await page.mouse.click(rect.x+rect.width*.08,rect.y+rect.height*.08);
  const painted=await page.evaluate(()=>{const c=document.getElementById('precision-selection-canvas');return c.getContext('2d').getImageData(Math.floor(c.width*.08),Math.floor(c.height*.08),1,1).data[3];});
  assert.ok(painted>0,'Brush click must create a visible selection on the source image');
  await page.locator('#precision-expand').click();
  assert.equal(await page.locator('#precision-undo').isEnabled(),true);
  await page.locator('#precision-undo').click();
  await page.locator('#precision-prompt').fill('Change the selected dark garment to a vivid red material.');
  await page.waitForFunction(()=>document.querySelector('#precision-generate-price').textContent.includes('150 credits'));
  assert.equal(await page.locator('#precision-generate-action').textContent(),'Apply retouch',
    'Preparing the price never changes the action button label');
  assert.equal(await page.evaluate(()=>window.pvRequests.filter(r=>r.path==='/api/precision/submit').length),0,
    'Preparing the credit quote must not submit inference');
  await page.locator('#precision-generate').click();
  await page.waitForFunction(()=>window.pvJobs.length>0,{timeout:10000});
  assert.equal(await page.locator('#precision-tool-brush').isEnabled(),true,
    'Paid submission must release the editing controls while the job is in Queue');
  const progress=page.locator('#precision-job-feedback');
  await progress.waitFor({state:'visible'});
  assert.equal(await progress.getAttribute('data-phase'),'queued');
  assert.equal(await page.locator('#precision-job-feedback-title').textContent(),'In queue');
  assert.equal(await progress.locator('.precision-job-feedback-ring').count(),1,'Visible circular status matches Video');
  const inImage=page.locator('#precision-image-progress');
  assert.equal(await inImage.isVisible(),true,'Processing must be visible over the source photograph');
  assert.equal(await page.locator('#precision-source-canvas').isVisible(),true,'Do not hide original while processing');
  assert.equal(await page.locator('#precision-generate-action').textContent(),'Apply retouch',
    'Sending a paid job never changes the action label to Working or Generate');
  assert.equal(await inImage.locator('.precision-image-progress-spinner').count(),1,
    'Image-local progress shows an actual spinner, not fake percentages');
  assert.equal(await page.locator('#precision-status-text').textContent(),'',
    'Queued work must not duplicate the progress card as a tiny status line');
  await page.waitForFunction(()=>!!window.pvComposite,{timeout:18000});
  await page.locator('#precision-result-canvas').waitFor({state:'visible',timeout:10000});
  assert.equal(await progress.getAttribute('data-phase'),'completed','Spinner stops after final composite is saved');
  assert.equal(await page.locator('#precision-job-feedback-title').textContent(),'Edit ready');
  assert.equal(await inImage.isVisible(),false,'Image-local loading state ends after the result is available');
  assert.equal(await page.locator('#precision-result-canvas').isVisible(),true);
  assert.equal(await page.locator('#precision-download').isEnabled(),true);
  const colors=await page.evaluate(async()=>{
    const toPixels=async blob=>{const bit=await createImageBitmap(blob),c=document.createElement('canvas');c.width=bit.width;c.height=bit.height;const x=c.getContext('2d');x.drawImage(bit,0,0);return x;};
    const orig=await toPixels(window.pvOriginal),composed=await toPixels(window.pvComposite);
    const at=(ctx,x,y)=>Array.from(ctx.getImageData(x,y,1,1).data);
    return {beforeOutside:at(orig,560,420),afterOutside:at(composed,560,420),inside:at(composed,300,200)};
  });
  assert.deepEqual(colors.afterOutside,colors.beforeOutside,'Outside the selection must remain pixel-identical');
  assert.ok(colors.inside[0]>180&&colors.inside[2]<80,'Selected region must contain the generated edit');
  await page.locator('#precision-compare').evaluate(el=>{el.value='20';el.dispatchEvent(new Event('input',{bubbles:true}));});
  assert.equal(await page.locator('#precision-compare').inputValue(),'20');
  mkdirSync('test-results',{recursive:true});
  await page.screenshot({path:'test-results/pv-precision-desktop.png',fullPage:false});
  await page.setViewportSize({width:390,height:844});
  await page.screenshot({path:'test-results/pv-precision-mobile.png',fullPage:true});
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+3);
  assert.equal(overflow,false,'Precision Edit may not overflow horizontally on mobile');
  const priorRequests=await page.evaluate(()=>window.pvRequests.length);
  await page.locator('#precision-return').click();
  assert.equal(await page.locator('#precision-workspace').isVisible(),false);
  assert.equal(await page.evaluate(()=>window.pvExits),1,'Back delegates to the parent studio');
  await page.evaluate(()=>window.pvEditor.open());
  assert.equal(await page.locator('#precision-workspace').isVisible(),true,'Returning opens the Retouch workspace');
  assert.match(await page.locator('#precision-source-meta').textContent(),/editorial\.png/);
  assert.match(await page.locator('#precision-prompt').inputValue(),/vivid red material/);
  assert.equal(await page.evaluate(()=>window.pvRequests.length),priorRequests,'Returning does not resubmit paid work');
  assert.equal(await page.locator('#precision-continue').isEnabled(),true,'Completed edit offers direct iteration');
  await page.locator('#precision-continue').click();
  await page.waitForFunction(()=>document.getElementById('precision-source-meta').textContent.includes('retouch-next.png'));
  assert.equal(await page.locator('#precision-result-canvas').isVisible(),false,
    'Continuing an edit starts a fresh mask on the saved result');
  assert.equal(await page.evaluate(()=>window.pvRequests.length),priorRequests,
    'Continuing an edit reuses its existing asset ID without paid requests');
  // Large originals require explicit export risk acknowledgment before any
  // paid quote. Use a uniformly colored PNG so the synthetic test stays cheap.
  await page.evaluate(async()=>{
    const canvas=document.createElement('canvas');canvas.width=2500;canvas.height=2100;
    const ctx=canvas.getContext('2d');ctx.fillStyle='#4e535b';ctx.fillRect(0,0,2500,2100);
    const blob=await new Promise(done=>canvas.toBlob(done,'image/png'));
    await window.pvEditor.setBase(new File([blob],'large-original.png',{type:'image/png'}));
  });
  assert.equal(await page.locator('#precision-export-option').isVisible(),true,
    'Retouch must disclose JPEG backup before quoting large originals');
  assert.equal(await page.locator('#precision-allow-jpeg').isChecked(),false,
    'JPEG fallback must not be silently pre-approved');
  await page.locator('#precision-allow-jpeg').check();
  assert.equal(await page.locator('#precision-allow-jpeg').isChecked(),true);
  assert.equal(await page.evaluate(()=>window.pvRequests.filter(r=>r.path==='/api/precision/submit').length),1,
    'Changing export permission must never automatically submit a paid job');

  // First-visit discovery: a real PV sample opens with a free local selection.
  // No paid API inference, quote, SAM request or upload may occur here.
  await page.evaluate(async()=>{window.pvEditor.reset();await window.pvEditor.open();});
  assert.equal(await page.locator('#precision-demo').isVisible(),true);
  assert.equal(await page.locator('#precision-ideas').isVisible(),false);
  assert.equal(await page.locator('#precision-try-sample').isVisible(),true);
  assert.match(await page.locator('.precision-demo-honesty').innerText(),/not a generated result/);
  await page.waitForFunction(()=>{
    const image=document.querySelector('.precision-demo-frame img');
    return image.complete&&image.naturalWidth>0;
  });
  await page.setViewportSize({width:1440,height:900});
  await page.screenshot({path:'test-results/pv-precision-onboarding.png',fullPage:false});
  await page.setViewportSize({width:390,height:844});
  await page.screenshot({path:'test-results/pv-precision-onboarding-mobile.png',fullPage:true});
  const mobileDiscovery=await page.evaluate(()=>{
    const holder=document.getElementById('precision-output-holder').getBoundingClientRect();
    const description=document.getElementById('precision-empty-description').getBoundingClientRect();
    const disclaimer=document.querySelector('.precision-demo-honesty').getBoundingClientRect();
    return {holderBottom:holder.bottom,descriptionBottom:description.bottom,
      disclaimerBottom:disclaimer.bottom,scrollWidth:document.documentElement.scrollWidth,viewport:innerWidth};
  });
  assert.ok(mobileDiscovery.descriptionBottom<=mobileDiscovery.holderBottom+1&&
    mobileDiscovery.disclaimerBottom<=mobileDiscovery.holderBottom+1,
    'The animation and explanation must stay visible inside the mobile Result panel: '+JSON.stringify(mobileDiscovery));
  assert.ok(mobileDiscovery.scrollWidth<=mobileDiscovery.viewport+3,'Retouch onboarding must not overflow mobile width');
  await page.setViewportSize({width:1440,height:900});
  const beforeSample=await page.evaluate(()=>window.pvRequests.filter(r=>r.path==='/api/precision/submit'||r.path==='/api/precision/segment').length);
  await page.locator('#precision-try-sample').click();
  await page.waitForFunction(()=>document.querySelector('#precision-source-meta').textContent.includes('Fashion Sample'));
  assert.equal(await page.locator('#precision-demo').isVisible(),false);
  assert.equal(await page.locator('#precision-ideas').isVisible(),true);
  assert.equal(await page.locator('#precision-result-canvas').isVisible(),false,
    'The sample must never masquerade as a completed AI edit');
  assert.match(await page.locator('#precision-prompt').inputValue(),/matte black sculptural tailoring/i);
  const sampleMask=await page.evaluate(()=>{
    const canvas=document.getElementById('precision-selection-canvas');
    const ctx=canvas.getContext('2d');
    const point=(x,y)=>ctx.getImageData(Math.round(canvas.width*x),Math.round(canvas.height*y),1,1).data[3];
    return {chest:point(.5,.35),head:point(.5,.1),floor:point(.5,.88)};
  });
  assert.ok(sampleMask.chest>90&&sampleMask.head===0&&sampleMask.floor===0,
    'The free starter selection should cover the chrome garment, not the face or floor: '+JSON.stringify(sampleMask));
  await page.screenshot({path:'test-results/pv-precision-sample.png',fullPage:false});
  assert.equal(await page.evaluate(()=>window.pvRequests.filter(r=>r.path==='/api/precision/submit'||r.path==='/api/precision/segment').length),beforeSample,
    'Sample loading and local mask generation must not request paid inference');
  await page.locator('[data-retouch-idea="remove"]').click();
  assert.match(await page.locator('#precision-prompt').inputValue(),/Remove the selected object/);
  assert.equal(await page.evaluate(()=>window.pvRequests.filter(r=>r.path==='/api/precision/submit'||r.path==='/api/precision/segment').length),beforeSample,
    'Idea suggestions must not trigger paid inference');
  const submittedBefore=await page.evaluate(()=>window.pvRequests.filter(r=>r.path==='/api/precision/submit').length);
  await page.evaluate(async()=>{window.pvCustomer=true;window.pvCreditCost=222;await window.pvEditor.open();});
  await page.locator('#precision-prompt').fill('Remove the item and preserve the original scene.');
  await page.waitForFunction(()=>document.querySelector('#precision-generate').textContent.includes('222 credits'));
  assert.doesNotMatch(await page.locator('#precision-generate').innerText(),/[€$]|EUR|USD/);
  assert.doesNotMatch(await page.locator('#precision-tool-magic').getAttribute('title'),/[€$]/);
  assert.equal(await page.locator('#precision-price-review').count(),0);
  await page.evaluate(()=>{window.pvCreditCost=undefined;});
  await page.locator('#precision-prompt').fill('Remove only the selected object and keep the scene.');
  await page.waitForFunction(()=>document.getElementById('precision-status-text').textContent.includes('did not confirm a PV LAB credit price'));
  assert.equal(await page.evaluate(()=>window.pvRequests.filter(r=>r.path==='/api/precision/submit').length),submittedBefore,
    'An invalid credit quote must never submit a customer job');
  assert.deepEqual(errors,[]);
  console.log('PASS Retouch V2: zoom/pan, direct selection, brush guidance, inline credit quote and nonblocking queue, exact PNG pixels, mobile controls');
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}

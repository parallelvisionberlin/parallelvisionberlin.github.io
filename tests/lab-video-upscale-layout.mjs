// PV LAB one-workspace regression. Browser is isolated from Clerk and providers.
// Both modes use one .workspace and preserve the original image editor state.
import assert from 'node:assert/strict';
import http from 'node:http';
import {readFileSync,existsSync,mkdirSync} from 'node:fs';
import {resolve,extname,sep} from 'node:path';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(pathToFileURL(process.env.PV_PLAYWRIGHT_MODULE).href);
const root=resolve('.');
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 const path=resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''));
 if(!path.startsWith(root+sep)||!existsSync(path)){res.writeHead(404).end();return;}
 const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.mp4':'video/mp4'};
 res.setHeader('Content-Type',mime[extname(path)]||'text/plain');
 if(pathname==='/lab/lab.js'||pathname==='/lab/upscale-studio-v5.js'){res.end('// isolated mock');return;}
 res.end(readFileSync(path));
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const browser=await chromium.launch({headless:true});
mkdirSync('test-results',{recursive:true});
try{
 for(const [width,height,label] of [[1440,900,'desktop'],[390,844,'mobile']]){
  const context=await browser.newContext({viewport:{width,height},hasTouch:width<781,isMobile:width<781});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.route('https://**/*',route=>route.abort());
  await page.goto('http://127.0.0.1:'+server.address().port+'/lab/studio.html?tool=upscale',{waitUntil:'domcontentloaded'});
  await page.evaluate(async()=>{
   document.body.classList.add('lab-ready');
   const app=document.getElementById('app');app.hidden=false;
   document.getElementById('gate').hidden=true;
   app.classList.add('upscale-studio-active');
   // lab.js is intentionally mocked in this test. Mirror setTool('upscale')
   // hiding of unrelated Video Studio inputs, otherwise their offscreen
   // content creates a fake scrollbar in BOTH Image and Video modes.
   for(const id of ['duration-control','resolution-control','ratio-control','prompt-label','video-model-control','video-modes','prompt','save','generation-help','upscale-price','upscale-notice-slot']){
     document.getElementById(id)?.style.setProperty('display','none','important');
   }
   document.getElementById('upscale-scale-control').hidden=false;
   document.getElementById('upscale-model-display').hidden=false;
   document.getElementById('upscale-model-menu').hidden=false;
   const {createVideoUpscaler}=await import('/lab/video-upscale.js');
   window.__videoLayoutTest=createVideoUpscaler({
    api:async(...args)=>{if(window.__upscaleApiMock)return window.__upscaleApiMock(...args);throw Error('Unexpected provider request during layout test');},
    access:()=>({signedIn:true,falEnabled:true,generationReady:true}),
    onJob:()=>{throw Error('Unexpected paid job');},
    onModeChange:()=>{}
   });
   window.__videoLayoutTest.sync();
  });
  const original=await page.evaluate(()=>{
   const rect=sel=>{const r=document.querySelector(sel).getBoundingClientRect();return {top:r.top,left:r.left,right:r.right,bottom:r.bottom,width:r.width,height:r.height};};
   return {canvas:rect('#upscale-canvas'),action:rect('#generate'),picker:rect('#upscale-model-menu'),
    stage:rect('#app>.workspace>.stage'),head:rect('#app>.workspace>.stage>.stagehead'),foot:rect('#app>.workspace>.stage>.stagefoot'),
    workspaceCount:document.querySelectorAll('#app>.workspace').length,
    title:document.querySelector('#empty .pv-upscale-empty-center h2').textContent};
  });
  assert.equal(original.workspaceCount,1,label+': only one Upscaler editor');
  assert.equal(original.title,'Use a source frame.',label+': original Image title');
  assert.equal(await page.locator('#upscale-canvas').isVisible(),true,label+': Image canvas visible');
  assert.equal(await page.locator('#upscale-model-menu [data-upscale-engine]').first().isVisible(),true,label+': original Image model cards');
  assert.equal(await page.locator('#upscale-model-menu [data-video-upscale-model]').first().isVisible(),false,label+': Video cards hidden in Image');
  // Owner-approved shared design: the same heading, source and model sizes in both modes.
  const emptyImageScroll=await page.evaluate(()=>{
    const body=document.querySelector('#app>.workspace>.controls>.controls-body');
    return {scrollHeight:body.scrollHeight,clientHeight:body.clientHeight};
  });
  const imageCard=await page.locator('#upscale-model-menu [data-upscale-engine]').first().boundingBox();
  const heading=await page.locator('.pv-upscale-workspace-intro h2').boundingBox();
  const sourceBox=await page.locator('#pv-upscale-source-upload').boundingBox();
  const uploadGeometry=()=>page.evaluate(()=>{
    const selectors=['.pv-upscale-empty-center','.pv-upscale-empty-icon','#pv-upscale-hero-upload'];
    return selectors.map(selector=>{
      const r=document.querySelector(selector).getBoundingClientRect();
      const stage=document.querySelector('#upscale-canvas').getBoundingClientRect();
      return [r.x-stage.x,r.y-stage.y,r.width,r.height];
    });
  });
  const imageUploadGeometry=await uploadGeometry();
  await page.locator('[data-video-upscale-tab="video"]').click();
  const videoUploadGeometry=await uploadGeometry();
  for(let i=0;i<imageUploadGeometry.length;i++){
    assert.ok(imageUploadGeometry[i].every((v,j)=>Math.abs(v-videoUploadGeometry[i][j])<=1),
      label+': empty upload frame, plus and CTA must stay fixed: '+JSON.stringify({imageUploadGeometry,videoUploadGeometry}));
  }
  const videoCard=await page.locator('#upscale-model-menu [data-video-upscale-model]').first().boundingBox();
  assert.ok(imageCard&&videoCard,label+': both modes have a real model card');
  assert.deepEqual(await page.locator('.pv-upscale-workspace-intro h2').boundingBox(),heading,label+': heading stays fixed');
  assert.deepEqual(await page.locator('#pv-upscale-source-upload').boundingBox(),sourceBox,label+': source box stays fixed');
  assert.equal(await page.locator('.pv-upscale-workspace-intro p').isVisible(),false,label+': no redundant intro text');
  assert.ok(imageCard.height>=57,label+': Image uses the shared larger model card');
  assert.ok(Math.abs(imageCard.height-videoCard.height)<=1,label+': modes use identical model card heights');
  assert.ok(Math.abs(imageCard.x-videoCard.x)<=2&&Math.abs(imageCard.width-videoCard.width)<=2,label+': modes retain the shared inspector bounds');
  assert.equal(await page.locator('.controls-body > .parameter-grid').isVisible(),false,label+': no Image enlargement row in Video');
  assert.equal(await page.locator('.controls-body > #format-control').isVisible(),false,label+': no Image format row in Video');
  assert.equal(await page.locator('.pv-video-upscale-quote').isVisible(),false,label+': no credit prompt before a source video');
  assert.equal(await page.locator('.pv-video-upscale-inline-resolution').isVisible(),true,label+': resolution replaces Image controls');
  const emptyVideo=await page.evaluate(()=>{
    const body=document.querySelector('#app>.workspace>.controls>.controls-body');
    return {scrollHeight:body.scrollHeight,clientHeight:body.clientHeight,
      overflow:getComputedStyle(body).overflowY};
  });
  const childDiag=await page.evaluate(()=>{
    const body=document.querySelector('#app>.workspace>.controls>.controls-body');
    return [...body.children].map(el=>{
      const st=getComputedStyle(el),r=el.getBoundingClientRect();
      return {tag:el.tagName,id:el.id,className:typeof el.className==='string'?el.className.slice(0,50):'',
        display:st.display,position:st.position,hidden:el.hidden,top:Math.round(r.top),bottom:Math.round(r.bottom),height:Math.round(r.height)};
    }).filter(x=>x.display!=='none'&&x.height>0);
  });
  console.log('EMPTY_IMAGE_SCROLL',label,JSON.stringify(emptyImageScroll));
  console.log('EMPTY_VIDEO_CONTROLS',label,JSON.stringify(emptyVideo));
  console.log('VIDEO_VISIBLE_CHILDREN',label,JSON.stringify(childDiag));
  if(width>780)assert.ok(emptyVideo.scrollHeight<=Math.max(emptyVideo.clientHeight,emptyImageScroll.scrollHeight)+3,label+': Video adds no unnecessary sidebar overflow');
  await page.locator('[data-video-upscale-tab="image"]').click();
  assert.deepEqual(await page.locator('#upscale-model-menu [data-upscale-engine]').first().boundingBox(),imageCard,label+': returning to Image restores compact card geometry');
  // An uploaded Image must remain untouched when switching media modes.
  await page.evaluate(()=>{
   const c=document.createElement('canvas');c.width=400;c.height=400;
   c.getContext('2d').fillRect(0,0,400,400);
   const img=document.getElementById('preview');img.src=c.toDataURL('image/png');img.hidden=false;
   const thumb=document.getElementById('pv-upscale-source-thumb');thumb.src=img.src;thumb.hidden=false;
   document.getElementById('empty').hidden=true;
   document.getElementById('app').classList.add('pv-upscale-source-ready');
  });
  await page.locator('#preview').waitFor({state:'visible'});
  await page.locator('[data-video-upscale-tab="video"]').click();
  assert.equal(await page.locator('#upscale-canvas').isVisible(),true,label+': SAME source canvas remains');
  assert.equal(await page.locator('#app>.workspace').count(),1,label+': no second Video workspace');
  assert.equal(await page.locator('.pv-video-upscale-preview').isVisible(),false,label+': duplicate Video deck stays hidden');
  assert.equal(await page.locator('.pv-video-upscale-sidebar').isVisible(),false,label+': duplicate Video sidebar stays hidden');
  assert.equal(await page.locator('#upscale-model-menu [data-upscale-engine]').first().isVisible(),false,label+': Image model cards hidden');
  assert.equal(await page.locator('#upscale-model-menu [data-video-upscale-model]').first().isVisible(),true,label+': Video models in SAME picker');
  assert.equal(await page.locator('#upscale-model-menu [data-video-upscale-model]').count(),4,label+': four Video models');
  const resolutionDiag=await page.evaluate(()=>{
    const el=document.querySelector('.pv-video-upscale-inline-resolution');
    const st=getComputedStyle(el),rect=el.getBoundingClientRect();
    return {outer:el.outerHTML.slice(0,250),parent:el.parentElement?.className,hidden:el.hidden,
      display:st.display,visibility:st.visibility,rect:{width:rect.width,height:rect.height,top:rect.top},
      parentDisplay:getComputedStyle(el.parentElement).display,
      grandparent:el.parentElement?.parentElement?.className};
  });
  console.log('VIDEO_RESOLUTION_DIAG',label,JSON.stringify(resolutionDiag));
  assert.equal(await page.locator('.pv-video-upscale-inline-resolution').isVisible(),true,label+': Video resolution replaces Image controls');
  assert.equal(await page.locator('.controls-body > .parameter-grid').isVisible(),false,label+': Image-specific enlargement hidden');
  assert.equal(await page.locator('#empty .pv-upscale-empty-center h2').textContent(),'Insert a source video.',label+': exact Video source label');
  assert.equal(await page.locator('#pv-upscale-hero-upload span').textContent(),'Upload video',label+': SAME upload button');
  assert.equal(await page.locator('#preview').isVisible(),false,label+': saved Image preview hidden, not deleted');
  assert.equal(await page.locator('#pv-upscale-source-upload svg').isVisible(),true,label+': Video source icon remains visible after an Image thumbnail');
  assert.equal(await page.locator('#app').evaluate(el=>el.classList.contains('pv-upscale-source-ready')),false,label+': Video does not inherit loaded Image layout');
  const video=await page.evaluate(()=>{
   const rect=sel=>{const r=document.querySelector(sel).getBoundingClientRect();return {top:r.top,left:r.left,right:r.right,bottom:r.bottom,width:r.width,height:r.height};};
   return {canvas:rect('#upscale-canvas'),action:rect('#generate'),picker:rect('#upscale-model-menu'),
    photo:getComputedStyle(document.querySelector('#empty .pv-upscale-dropzone'),'::before').backgroundImage};
  });
  assert.ok(Math.abs(original.canvas.width-video.canvas.width)<=2,label+': identical source width');
  assert.ok(Math.abs(original.canvas.height-video.canvas.height)<=2,label+': identical source height');
  const stageDiag=await page.evaluate(()=>{
    const rect=sel=>{const el=document.querySelector(sel),r=el?.getBoundingClientRect();
      return {display:el?getComputedStyle(el).display:null,top:r?.top,bottom:r?.bottom,height:r?.height,scrollHeight:el?.scrollHeight};};
    return {workspace:rect('#app>.workspace'),stage:rect('#app>.workspace>.stage'),
      head:rect('#app>.workspace>.stage>.stagehead'),foot:rect('#app>.workspace>.stage>.stagefoot'),
      controls:rect('#app>.workspace>.controls'),body:rect('#app>.workspace>.controls>.controls-body'),
      canvas:rect('#upscale-canvas'),file:rect('#pv-video-upscale-file')};
  });
  console.log('ACTION_PARITY',label,JSON.stringify({image:original,video:video.action,stageDiag}));
  assert.ok(video.action.height>=44,label+': Video keeps an accessible Upscale action');
  assert.ok(Math.abs(original.picker.left-video.picker.left)<=2,label+': model cards stay in place');
  assert.match(video.photo,/upscaler-chrome-wool-option-1\.jpg/,label+': exact Image photograph remains');
  if(width>780)assert.ok(video.canvas.bottom<=height+2,label+': desktop stays within viewport');
  // A rejected source must report a visible error rather than looking inert.
  const rejectedChooser=page.waitForEvent('filechooser');
  await page.locator('#pv-upscale-hero-upload').click();
  await (await rejectedChooser).setFiles({name:'unsupported.avi',mimeType:'video/x-msvideo',buffer:Buffer.alloc(256,1)});
  assert.equal(await page.locator('#pv-video-upscale-message').isVisible(),true,label+': rejected upload has a visible message');
  assert.match(await page.locator('#pv-video-upscale-message').innerText(),/MP4/,label+': rejected upload explains accepted format');
  assert.equal(await page.locator('#pv-video-upscale-source').isVisible(),false,label+': invalid input did not load');
  // Rejections must be actionable before a source exists and never call APIs.
  async function selectVideo(payload){
    const pending=page.waitForEvent('filechooser');
    await page.locator('#pv-upscale-hero-upload').click();
    const chooser=await pending;
    assert.equal(chooser.isMultiple(),false,label+': one source per selection');
    await chooser.setFiles(payload);
  }
  await selectVideo({name:'large.mp4',mimeType:'video/mp4',buffer:Buffer.alloc(21*1024*1024)});
  await page.waitForFunction(()=>document.getElementById('pv-video-upscale-message').textContent.includes('could not be read'));
  assert.match(await page.locator('#pv-video-upscale-message').innerText(),/could not be read/);
  const uploadError=await page.locator('#pv-video-upscale-message').boundingBox();
  assert.ok(uploadError&&uploadError.y>=0&&uploadError.y+uploadError.height<=height,label+': upload error is inside viewport without scrolling');
  assert.equal(await page.locator('#generate').isEnabled(),false,label+': oversized source cannot review credits');
  await selectVideo({name:'broken.mp4',mimeType:'video/mp4',buffer:Buffer.alloc(256,1)});
  await page.waitForFunction(()=>document.getElementById('pv-video-upscale-message').classList.contains('error'));
  assert.match(await page.locator('#pv-video-upscale-message').innerText(),/read|preview/);
  assert.equal(await page.locator('#generate').isEnabled(),false,label+': unreadable MP4 cannot review credits');
  assert.equal(await page.locator('#pv-upscale-hero-upload').isVisible(),true,label+': failed preview offers another file');
  await selectVideo('tests/fixtures/video-upscale/overlong-31s.mp4');
  await page.waitForFunction(()=>!document.getElementById('generate').disabled);
  assert.equal(await page.locator('#generate').isEnabled(),true,label+': 31-second video is accepted');
  await page.locator('#clear').click();
  // Real native MP4 picker must open from the SAME image upload button.
  const chooser=page.waitForEvent('filechooser');
  await page.locator('#pv-upscale-hero-upload').click();
  const picker=await chooser;
  assert.equal(picker.isMultiple(),false,label+': single video file chooser');
  await picker.setFiles('tests/fixtures/video-upscale/valid-1s.mp4');
  await page.waitForFunction(()=>document.getElementById('pv-video-upscale-source').duration===1&&document.getElementById('generate').disabled===false);
  assert.equal(await page.locator('#pv-video-upscale-message').textContent(),'',label+': valid source clears the previous rejection');
  assert.equal(await page.locator('#pv-video-upscale-source').isVisible(),true,label+': Video renders in original source canvas');
  assert.equal(await page.locator('#pv-upscale-hero-upload').isVisible(),false,label+': plus replaced by video preview');
  await page.screenshot({path:'test-results/upscaler-single-video-'+label+'.png',fullPage:false});
  await page.locator('[data-video-upscale-tab="image"]').click();
  assert.equal(await page.locator('#preview').isVisible(),true,label+': Image preview restored without reupload');
  assert.equal(await page.locator('#app').evaluate(el=>el.classList.contains('pv-upscale-source-ready')),true,label+': loaded Image layout restored');
  assert.equal(await page.locator('#upscale-model-menu [data-upscale-engine]').first().isVisible(),true,label+': original Image models restored');
  assert.equal(await page.locator('#upscale-model-menu [data-video-upscale-model]').first().isVisible(),false,label+': Video models hidden');
  assert.equal(await page.locator('.pv-video-upscale-inline-resolution').isVisible(),false,label+': Video resolution hidden in Image');
  assert.equal(await page.locator('#empty .pv-upscale-empty-center h2').textContent(),'Use a source frame.',label+': Image title restored');
  await page.locator('[data-video-upscale-tab="video"]').click();
  assert.equal(await page.locator('#pv-video-upscale-source').isVisible(),true,label+': Video preview restored');
  assert.equal(await page.locator('#generate').isEnabled(),true,label+': validated video survives mode switching');
  await page.locator('#clear').click();
  assert.equal(await page.locator('#pv-upscale-hero-upload').isVisible(),true,label+': clear restores picker');
  // Drop uses the same validation and preview lifecycle as the picker.
  const mp4=[...readFileSync('tests/fixtures/video-upscale/valid-1s.mp4')];
  await page.evaluate(bytes=>{
    const data=new DataTransfer();data.items.add(new File([new Uint8Array(bytes)],'dropped.mp4',{type:'video/mp4'}));
    document.getElementById('pv-upscale-source-upload').dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:data}));
  },mp4);
  await page.waitForFunction(()=>document.getElementById('pv-video-upscale-source').duration===1&&!document.getElementById('generate').disabled);
  assert.equal(await page.locator('#pv-video-upscale-source').isVisible(),true,label+': dropped MP4 preview');
  const droppedURL=await page.locator('#pv-video-upscale-source').getAttribute('src');
  await page.evaluate(()=>{
    const data=new DataTransfer();data.items.add(new File([new Uint8Array(256)],'unsupported.avi',{type:'video/x-msvideo'}));
    document.getElementById('pv-upscale-source-upload').dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:data}));
  });
  assert.match(await page.locator('#pv-video-upscale-message').innerText(),/MP4/);
  assert.equal(await page.locator('#pv-video-upscale-source').getAttribute('src'),droppedURL,label+': rejected drop preserves original');
  await page.locator('#clear').click();
  await selectVideo('tests/fixtures/video-upscale/valid-1s.mov');
  await page.waitForFunction(()=>document.getElementById('pv-video-upscale-source').duration===1&&!document.getElementById('generate').disabled);
  assert.equal(await page.locator('#pv-video-upscale-message').textContent(),'',label+': same file can be selected again');
  // Browser decoder support must not reject a valid MOV container (e.g. HEVC).
  await page.evaluate(()=>document.getElementById('pv-video-upscale-source').dispatchEvent(new Event('error')));
  await page.waitForFunction(()=>document.getElementById('pv-video-upscale-message').textContent.includes('cannot preview'));
  assert.equal(await page.locator('#generate').isEnabled(),true,label+': valid MOV can quote without a browser decoder');
  // Isolated API stubs verify the existing two-click price review and the
  // uncertain-response lock. No network/provider generation can occur here.
  await page.evaluate(()=>{
    window.__upscaleApiCalls=[];
    window.__upscaleApiMock=async(path,options)=>{
      window.__upscaleApiCalls.push(path);
      if(path==='/api/reference-uploads'){if(options.headers['Content-Type']!=='video/quicktime')throw Error('MOV must keep its real MIME');return {id:'mock-source'};}
      if(path==='/api/quotes')return {id:'mock-quote',provider:'fal.ai',creditCost:10,
        settings:{engine:'video-upscale',videoUpscaleEngine:'bytedance',resolution:'1080p',duration:1},
        expiresAt:Date.now()+60000,priceIsEstimate:true,requiresPriceReview:true};
      throw Error('Simulated missing submission acknowledgement');
    };
  });
  await page.locator('#generate').click();
  await page.waitForFunction(()=>document.getElementById('generate').textContent.includes('Confirm & upscale'));
  assert.deepEqual(await page.evaluate(()=>window.__upscaleApiCalls),['/api/reference-uploads','/api/quotes'],label+': first click only uploads and quotes');
  await page.locator('#generate').click();
  await page.waitForFunction(()=>document.getElementById('pv-video-upscale-message').textContent.includes('unconfirmed'));
  const submittedSource=await page.locator('#pv-video-upscale-source').getAttribute('src');
  await page.evaluate(()=>document.getElementById('pv-video-upscale-source').dispatchEvent(new Event('error')));
  assert.equal(await page.locator('#pv-video-upscale-source').getAttribute('src'),submittedSource,label+': later playback error preserves submitted source');
  assert.equal(await page.locator('#generate').isEnabled(),false,label+': later playback error preserves uncertain submission lock');
  assert.match(await page.locator('#pv-video-upscale-message').innerText(),/History/);
  assert.deepEqual(await page.evaluate(()=>window.__upscaleApiCalls),['/api/reference-uploads','/api/quotes','/api/jobs'],label+': no paid retry after a playback error');
  // History uses signed streaming URLs rather than buffering full video blobs.
  await page.evaluate(async()=>{
    window.__upscaleApiMock=async(path)=>{
      if(!path.endsWith('/video-url'))throw Error('History must use a private streaming URL');
      return {url:location.origin+'/tests/fixtures/video-upscale/valid-1s.mp4',downloadUrl:location.origin+'/tests/fixtures/video-upscale/valid-1s.mp4?download=1',mime:'video/mp4',bytes:2563,filename:'saved-camera.mp4'};
    };
    await window.__videoLayoutTest.openJob({id:'history-completed',sourceId:'history-source',outputId:'history-output',status:'completed',settings:{engine:'video-upscale',videoUpscaleEngine:'proteus',resolution:'1080p',duration:1}});
  });
  await page.waitForFunction(()=>document.getElementById('pv-video-upscale-result').duration===1);
  assert.equal(await page.locator('#pv-video-upscale-result').isVisible(),true,label+': saved video streams in the result player');
  assert.equal(await page.locator('#pv-video-upscale-download').isVisible(),true,label+': saved video exposes download');
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
  assert.equal(overflow,false,label+': no horizontal overflow');
  assert.deepEqual(errors,[],label+': no page errors');
  console.log('PASS '+label+' one Upscaler DOM, stable dimensions, real MP4 upload and image preservation');
  await context.close();
 }
}finally{await browser.close();await new Promise(done=>server.close(done));}

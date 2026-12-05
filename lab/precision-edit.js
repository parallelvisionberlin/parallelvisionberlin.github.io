import {SAM_CANDIDATE_LIMIT,SAM_CLICK_MISS,samClickCandidate,preferSamCandidate,samForegroundCandidate,samBackgroundCandidate} from './sam-click-mask.js?v=20261108-regions1';
import {createSelectionFeedback} from './selection-feedback.js?v=20261108-picker1';
import {hasDistantMaskRegions} from './retouch-mask-regions.js?v=20261121-anatomy-mask1';
import {removePromptRequestsRepair} from './retouch-operation-guard.js?v=20261121-safe-remove1';
import {waitForGenerationWindow,isPreSubmitCancelled} from './pre-submit-cancel.js?v=20261204-window2';
/* Precision Edit: large base canvas, SAM 3 point segmentation, mask brushes,
   non-destructive FLUX inpainting and original-pixel client-side compositing. */
export function createPrecisionEditor({host,api,assetBlob,uploadAsset,notify,owner,falReady,magicReady=falReady,customer=()=>false,onJob,onExit}){
  const $=id=>document.getElementById(id);
  const view=$('precision-workspace'),sourceCanvas=$('precision-source-canvas'),
    overlay=$('precision-selection-canvas'),resultCanvas=$('precision-result-canvas');
  const sc=sourceCanvas.getContext('2d',{willReadFrequently:false});
  const oc=overlay.getContext('2d');
  const rc=resultCanvas.getContext('2d');
  const mask=document.createElement('canvas'),maskCtx=mask.getContext('2d',{willReadFrequently:true});
  const feedback=createSelectionFeedback({holder:$('precision-source-holder'),stage:$('precision-stage')});
  // Reuse the exact light sweep from Replace/Magic Select rather than a
  // second custom loading effect. The scan never hides or blocks the photo.
  const generationScan=document.createElement('span');
  generationScan.className='pv-selection-scan precision-generation-scan';
  generationScan.setAttribute('aria-hidden','true');generationScan.hidden=true;
  $('precision-stage').append(generationScan);
  const undoStack=[],maxUndo=12,finalizing=new Map();
  let externalMode=false, selectionTargetPrompt='', selectionMetricsCache=undefined,distantRegionCache=undefined;
  const multiAreaMessage='Two distant areas are selected. Repair one anatomical defect at a time. Use Mask eraser to clear the other area.';
  const wrongRemoveMessage='Remove erases the painted area. It cannot reshape anatomy. Clear the prompt for mask-only removal, or try Repair Anatomy (experimental).';
  let editOperation='legacy'; // Compatibility default for existing standalone Retouch and customers.
  const operationModes=[
    {id:'remove',label:'Remove',hint:'Erase only the painted selection and rebuild the background. It cannot repair a limb.'},
    {id:'anatomy',label:'Repair anatomy',hint:'Experimental: attempts local repairs, but overlapping limbs may not reconstruct correctly.'},
    {id:'legacy',label:'Classic Retouch',hint:'Original FLUX editor. Some adult images may be blocked.'}
  ];
  const operationRow=document.createElement('div');
  operationRow.className='precision-operation-choices';
  operationRow.setAttribute('role','group');
  operationRow.setAttribute('aria-label','Edit action');
  operationRow.hidden=true;
  operationRow.innerHTML=operationModes.map(m=>'<button type="button" data-precision-operation="'+m.id+'">'+m.label+'</button>').join('');
  const operationHint=document.createElement('p');operationHint.className='precision-operation-hint';operationHint.hidden=true;
  view.querySelector('.precision-deck-copy label[for="precision-prompt"]').before(operationRow,operationHint);

  let base=null,mode='magic',drawing=false,lastPoint=null,taskBusy=false,pending=null,quoteBusy=false,quoteFailure=false,quoteTimer=null;
  let selected=false,resultBlob=null,resultBitmap=null,disposed=false,workingId=null,session=0;
  let resultJob=null;
  let resultFormat='png',lastResultSourceId=null,zoom=1,panX=0,panY=0,panDrag=null,spaceHeld=false;
  let queueRevision=0,editEpoch=0,latestJobId=null,latestJobOperation='legacy';
  const pendingPolls=new Map();
  const exportRiskPixels=5000000;
  // An existing Parallel Vision editorial is used only as a free sample input.
  // There is no synthetic "after" image or hidden provider request here.
  const SAMPLE_URL=new URL('../assets/fashion-hero.png',import.meta.url);
  const ideaPrompts=Object.freeze({
    outfit:'Replace the selected garment with a structured black leather jacket. Preserve the pose, lighting and everything outside the selection.',
    material:'Transform only the selected material into realistic reflective liquid chrome. Keep the original light direction, background and pose.',
    remove:'Remove the selected object and naturally reconstruct what belongs behind it. Leave everything else untouched.',
    eyes:'Repair only the selected eye region: restore naturally varied iris texture, pupil shape and size, realistic eyelid anatomy and subtle catchlights coherent with the existing light. Keep the same person, eye color, exact gaze, expression and all surrounding facial features. Do not enlarge eyes, smooth skin or change anything outside the mask.',
    skin:'Give only the selected skin area a subtle glossy editorial finish. Preserve realistic skin texture, identity, lighting and surrounding details.'
  });
  const mimeTypes=new Set(['image/png','image/jpeg','image/webp']);
  const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const readBlob=(canvas,mime='image/png',quality)=>new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('Unable to export this image.')),mime,quality));
  const MAX_COMPOSITE=20*1024*1024;
  const setStatus=(message,error=false)=>{
    $('precision-status-text').textContent=message||'';
    $('precision-status-text').classList.toggle('is-error',error);
  };
  // Video-style progress card driven by the real job lifecycle, not a fake ETA.
  const setJobFeedback=(phase=null,operation=latestJobOperation)=>{
    const card=$('precision-job-feedback');
    // The actual Replace selection sweep is visible for any pending edit.
    // It is visual only; all stages come from submitted/polled job states.
    generationScan.hidden=!['submitting','queued','running','saving'].includes(phase)||
      !base||$('precision-source-holder').hidden||!isOpen();
    if(!phase){card.hidden=true;card.removeAttribute('data-phase');return;}
    const name=operation==='remove'?'Object Eraser':operation==='anatomy'?'Qwen 2.1':'Classic Retouch';
    const states={
      submitting:['Submitting',name+' · Sending your approved edit.'],
      queued:['In queue',name+' · Queued. You can keep working.'],
      running:['Generating',name+' · Processing your edit. You can keep working.'],
      saving:['Finalizing',name+' · Preserving original pixels outside your selection.'],
      completed:['Edit ready',name+' · Saved to History.'],
      failed:['Edit failed',name+' · Check Queue for details. No automatic retry.'],
      uncertain:['Check Queue',name+' · Status needs review. Do not submit twice.']
    };
    const [title,detail]=states[phase]||states.uncertain;
    if(!card.hidden&&card.dataset.phase===phase&&
       $('precision-job-feedback-title').textContent===title&&
       $('precision-job-feedback-detail').textContent===detail)return;
    $('precision-job-feedback-title').textContent=title;
    $('precision-job-feedback-detail').textContent=detail;
    card.dataset.phase=phase;card.hidden=false;
  };
  const isOpen=()=>!view.hidden;
  // Fit the complete original photograph to the available panel height.
  // The Retouch deck grows with the viewport; the brush overlay must follow
  // the same image scale rather than crop a tall canvas behind the footer.
  function syncPreviewFit(){
    if(!isOpen())return;
    if(base&&view.closest('#image-lightbox'))view.style.setProperty('--viewer-source-aspect',String(base.width/base.height));
    if(window.matchMedia('(max-width:900px)').matches&&!view.closest('#image-lightbox')){
      view.style.removeProperty('--precision-source-fit-height');
      view.style.removeProperty('--precision-result-fit-height');
      return;
    }
    for(const [id,property] of [
      ['precision-source-holder','--precision-source-fit-height'],
      ['precision-output-holder','--precision-result-fit-height']
    ]){
      const holder=$(id);
      if(holder.hidden)continue;
      const style=getComputedStyle(holder);
      const inset=view.closest('#image-lightbox')?parseFloat(style.paddingTop)+parseFloat(style.paddingBottom):22;
      const height=Math.max(110,Math.floor(holder.getBoundingClientRect().height-inset))+'px';
      if(view.style.getPropertyValue(property)!==height)view.style.setProperty(property,height);
    }
  }
  const previewResizeObserver=new ResizeObserver(()=>{syncPreviewFit();if(base)paintZoom();});
  previewResizeObserver.observe($('precision-source-holder'));
  previewResizeObserver.observe($('precision-output-holder'));
  window.addEventListener('resize',syncPreviewFit);
  function zoomBounds(){
    const holder=$('precision-source-holder'),stage=$('precision-stage');
    const style=getComputedStyle(holder);
    const availableWidth=Math.max(1,holder.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight));
    const availableHeight=Math.max(1,holder.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom));
    return {x:Math.max(0,(stage.offsetWidth*zoom-availableWidth)/2),
      y:Math.max(0,(stage.offsetHeight*zoom-availableHeight)/2)};
  }
  function paintZoom(){
    if(!base)return;
    const bounds=zoomBounds();
    panX=Math.max(-bounds.x,Math.min(bounds.x,panX));
    panY=Math.max(-bounds.y,Math.min(bounds.y,panY));
    $('precision-stage').style.transform='translate3d('+panX+'px,'+panY+'px,0) scale('+zoom+')';
    $('precision-zoom-value').textContent=zoom<=1.001?'Fit':Math.round(zoom*100)+'%';
    $('precision-zoom-out').disabled=zoom<=1.001;
    $('precision-zoom-in').disabled=zoom>=11.99;
    $('precision-zoom-fit').classList.toggle('is-active',zoom<=1.001);
    $('precision-tool-pan').classList.toggle('is-active',mode==='pan');
    overlay.style.cursor=panDrag?'grabbing':mode==='pan'||spaceHeld?'grab':'crosshair';
  }
  function setZoom(next,point=null){
    if(!base)return;
    const previous=zoom;
    zoom=Math.max(1,Math.min(12,Number(next)||1));
    if(zoom<=1.001){zoom=1;panX=0;panY=0;}
    else if(point){
      const bounds=$('precision-source-holder').getBoundingClientRect();
      const x=point.clientX-(bounds.left+bounds.width/2);
      const y=point.clientY-(bounds.top+bounds.height/2);
      panX=x-(x-panX)*(zoom/previous);
      panY=y-(y-panY)*(zoom/previous);
    }
    paintZoom();
  }
  function actualPreviewZoom(){
    if(!base)return 1;
    // "100%" references the 2,048px working preview, not the original
    // high-resolution source; the full original is retained for compositing.
    const rendered=Math.max(1,sourceCanvas.offsetWidth);
    return Math.max(1,Math.min(12,mask.width/rendered));
  }
  function resetZoom(){
    zoom=1;panX=0;panY=0;panDrag=null;
    $('precision-stage').style.transform='';
    if(base)paintZoom();
  }
  const maskChanged=()=>{
    selectionMetricsCache=undefined;distantRegionCache=undefined;editEpoch++;selected=hasSelection();renderMask();
    // A previous quote is bound to a specific mask PNG. Never allow it to
    // survive further selection edits, brush strokes or undo.
    pending=null;quoteFailure=false;clearTimeout(quoteTimer);quoteTimer=null;refreshButtons();
    view.dispatchEvent(new Event('precision-selection-change'));
  };
  function hasSelection(){
    if(!mask.width||!mask.height)return false;
    const image=maskCtx.getImageData(0,0,mask.width,mask.height).data;
    // Sample the whole image uniformly. Even a small brush mark is kept.
    let hits=0;for(let i=3;i<image.length;i+=4)if(image[i]>64){hits++;if(hits>2)return true;}
    return false;
  }
  function hasDistantAnatomyMasks(){
    if(!base||!selected||editOperation!=='anatomy'||externalMode)return false;
    if(distantRegionCache===undefined)
      distantRegionCache=hasDistantMaskRegions(maskCtx.getImageData(0,0,mask.width,mask.height));
    return distantRegionCache;
  }
  function selectionMetrics(){
    if(!base||!selected||!mask.width||!mask.height)return null;
    if(selectionMetricsCache!==undefined)return selectionMetricsCache;
    // Bound a potentially 4 MP scan to ~262k samples, after pointer-up only.
    const {width,height}=mask, data=maskCtx.getImageData(0,0,width,height).data;
    const step=Math.max(1,Math.ceil(Math.max(width,height)/512));
    let left=width,right=-1,top=height,bottom=-1;
    for(let y=0;y<height;y+=step)for(let x=0;x<width;x+=step){
      if(data[(y*width+x)*4+3]<65)continue;
      left=Math.min(left,x);right=Math.max(right,x);
      top=Math.min(top,y);bottom=Math.max(bottom,y);
    }
    selectionMetricsCache=right<left?null:{boxHeight:Math.min(1,(bottom-top+step)/height),boxWidth:Math.min(1,(right-left+step)/width)};
    return selectionMetricsCache;
  }
  function setSelectionTarget(target){
    selectionTargetPrompt=['face','person','clothing','background','protect-object'].includes(target)?target:'';
    view.dispatchEvent(new Event('precision-selection-target-change'));
  }
  function selectMode(next){
    if(!['magic','brush','erase','pan'].includes(next))return;
    if(next==='magic'&&!magicReady())next='brush';
    mode=next;
    for(const m of ['magic','brush','erase','pan']){
      const b=$('precision-tool-'+m);if(!b)continue;
      b.classList.toggle('is-selected',m===mode);
      b.setAttribute('aria-pressed',String(m===mode));
    }
    overlay.style.cursor=mode==='pan'?'grab':'crosshair';
    refreshGuidance();
    if(base&&next==='magic'&&view.classList.contains('is-guided-replace'))setStatus('Click what you want to replace.');
    if(base&&next==='brush')setStatus('Brush active. Click and drag directly on the photograph to paint your selection.');
    if(base&&next==='erase')setStatus('Eraser active. Drag on the photograph to remove parts of the selection.');
  }
  function refreshGuidance(){
    const message=$('precision-selection-message');
    if(!base){
      message.textContent='Start by dropping a photograph above.';
      $('precision-price-note').textContent='Add photo · Select area · Describe edit · Generate';
      $('precision-result-label').textContent='AWAITING EDIT';
    }else if(!selected){
      message.textContent=mode==='pan'?'Drag to move the view. Choose a selection tool to continue.':
        mode==='magic'?'Click a subject in the photograph to select it automatically':
        'Paint the area to change. Zoom or pan for precise edges.';
      $('precision-price-note').textContent='1 / Select an area to change · Local brush tools are free';
    }else{
      message.textContent=mode==='pan'?'Drag to inspect the selected area.':
        'Area selected · Refine its edges, then describe the change.';
      $('precision-price-note').textContent=$('precision-prompt').value.trim()?
        'Ready to generate · Credits shown on the button':
        '2 / Describe what should change inside the selection';
    }
  }
  function refreshButtons(){
    const have=!!base;
    // No tool is "selected" before a photograph exists. The empty state
    // communicates one action only: drop the original.
    for(const name of ['magic','brush','erase','pan']){
      const button=$('precision-tool-'+name);
      if(!button)continue;
      const active=have&&mode===name;
      button.classList.toggle('is-selected',active);
      button.setAttribute('aria-pressed',String(active));
    }
    for(const id of ['precision-tool-magic','precision-tool-brush','precision-tool-erase','precision-expand','precision-change-photo','precision-prompt','precision-brush-size','precision-strength'])
      $(id).disabled=!have||taskBusy;
    $('precision-tool-magic').disabled=!have||taskBusy||!magicReady();
    $('precision-expand').disabled=!selected||taskBusy;
    $('precision-clear-mask').disabled=!selected||taskBusy;
    $('precision-undo').disabled=!undoStack.length||taskBusy;
    const highRisk=!!(base&&base.width*base.height>=exportRiskPixels);
    const exportReady=!highRisk||$('precision-allow-jpeg').checked;
    const unsafeMultiArea=hasDistantAnatomyMasks();
    const wrongRemove=editOperation==='remove'&&removePromptRequestsRepair($('precision-prompt').value);
    const ready=!unsafeMultiArea&&!wrongRemove&&!externalMode&&isOpen()&&have&&selected&&
      (editOperation==='remove'||!!$('precision-prompt').value.trim())&&
      !taskBusy&&owner()&&(editOperation!=='legacy'||falReady())&&exportReady;
    operationRow.hidden=operationHint.hidden=externalMode||view.classList.contains('is-guided-replace')||customer();
    for(const button of operationRow.querySelectorAll('[data-precision-operation]')){
      button.setAttribute('aria-pressed',String(button.dataset.precisionOperation===editOperation));
      button.disabled=taskBusy;
    }
    operationHint.textContent=unsafeMultiArea?multiAreaMessage:wrongRemove?wrongRemoveMessage:
      operationModes.find(m=>m.id===editOperation)?.hint||'';
    operationHint.classList.toggle('is-mask-warning',unsafeMultiArea||wrongRemove);
    // Strength is a FLUX-only control; the Spicy masked endpoints do not accept it.
    $('precision-strength').hidden=editOperation!=='legacy';
    const quoted=ready&&pending&&Number.isSafeInteger(pending.creditCost)&&pending.creditCost>0&&pending.expiresAt>Date.now()+5000;
    $('precision-generate').disabled=!ready||(!quoted&&!quoteFailure);
    $('precision-change-photo').hidden=!have;
    $('precision-tool-magic').title=customer()?'Included with Retouch. Up to 5 automatic selections per photo and 12 per day.':'Click a subject to select it automatically.';
    const action=editOperation==='remove'?'Remove area':editOperation==='anatomy'?'Repair area':'Apply retouch';
    // Stable operation label. Approved price is quiet metadata, not part of
    // the animated status, and never changes to an ambiguous "Generate".
    $('precision-generate-action').textContent=action;
    $('precision-generate-price').textContent=quoted?pending.creditCost+' credits':'';
    $('precision-generate').title=quoted?action+', '+pending.creditCost+' credits':
      wrongRemove?wrongRemoveMessage:'Preparing a secure PV LAB credit quote.';
    $('precision-generate').setAttribute('aria-label',quoted?action+', '+pending.creditCost+' credits':action);
    if(ready&&!quoted&&!quoteBusy&&!quoteFailure&&!quoteTimer)
      quoteTimer=setTimeout(()=>{quoteTimer=null;void prepareQuote();},550);
    if(!ready&&quoteTimer){clearTimeout(quoteTimer);quoteTimer=null;}
    $('precision-zoom-controls').hidden=!have;
    $('precision-export-option').hidden=!highRisk;
    // The demo is an illustration only. Hide it immediately when any source
    // is loaded, and show editable prompt directions instead.
    $('precision-demo').hidden=have;
    $('precision-empty-icon').hidden=!have;
    $('precision-ideas').hidden=!have||!!resultBlob;
    for(const chip of view.querySelectorAll('[data-retouch-idea]'))
      chip.disabled=!have||taskBusy;
    $('precision-tool-pan').disabled=!have||taskBusy;
    $('precision-prompt').closest('.precision-deck').classList.toggle('is-ready',have&&selected&&!!$('precision-prompt').value.trim());
    view.dataset.phase=!have?'empty':!selected?'select':$('precision-prompt').value.trim()?'ready':'describe';
    refreshGuidance();
  }
  function renderMask(){
    oc.clearRect(0,0,overlay.width,overlay.height);
    if(!mask.width)return;
    // Alpha-only selection becomes a high-visibility PV yellow overlay.
    oc.globalCompositeOperation='source-over';
    oc.drawImage(mask,0,0);
    oc.globalCompositeOperation='source-in';oc.fillStyle=view.closest('#image-lightbox')?'rgba(175,113,203,.38)':'rgba(214,255,0,.58)';
    oc.fillRect(0,0,overlay.width,overlay.height);oc.globalCompositeOperation='source-over';
  }
  function saveUndo(){
    if(!mask.width)return;
    // Snapshot synchronously before the first brush mark. An async toBlob would race pointermove.
    undoStack.push(mask.toDataURL('image/png'));
    if(undoStack.length>maxUndo)undoStack.shift();
  }
  async function undo(){
    if(!undoStack.length||taskBusy)return;
    const snapshot=undoStack.pop(),blob=await (await fetch(snapshot)).blob(),bitmap=await createImageBitmap(blob);
    maskCtx.clearRect(0,0,mask.width,mask.height);
    maskCtx.drawImage(bitmap,0,0);bitmap.close();maskChanged();
  }
  function pointAt(event){
    const r=overlay.getBoundingClientRect();
    return {x:Math.max(0,Math.min(mask.width-1,(event.clientX-r.left)*mask.width/r.width)),
      y:Math.max(0,Math.min(mask.height-1,(event.clientY-r.top)*mask.height/r.height))};
  }
  function stroke(point){
    if(!lastPoint)lastPoint=point;
    const r=Math.max(2,Number($('precision-brush-size').value)*mask.width/Math.max(1,overlay.getBoundingClientRect().width)/2);
    maskCtx.save();maskCtx.globalCompositeOperation=mode==='erase'?'destination-out':'source-over';
    maskCtx.lineWidth=r*2;maskCtx.lineCap='round';maskCtx.lineJoin='round';
    maskCtx.strokeStyle='#fff';maskCtx.fillStyle='#fff';
    maskCtx.beginPath();maskCtx.moveTo(lastPoint.x,lastPoint.y);maskCtx.lineTo(point.x,point.y);maskCtx.stroke();
    maskCtx.beginPath();maskCtx.arc(point.x,point.y,r,0,Math.PI*2);maskCtx.fill();maskCtx.restore();
    lastPoint=point;renderMask();
  }
  async function growMask(){
    if(!selected||taskBusy)return;
    await saveUndo();
    // Grow by 6 working pixels, preserving individual garment fragments.
    for(let pass=0;pass<6;pass++){
      const tmp=document.createElement('canvas');tmp.width=mask.width;tmp.height=mask.height;
      const t=tmp.getContext('2d');
      for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++)t.drawImage(mask,x,y);
      maskCtx.clearRect(0,0,mask.width,mask.height);maskCtx.drawImage(tmp,0,0);
    }
    maskChanged();
    setStatus('Selection expanded. You can refine the edges with Add or Erase.');
  }
  function invertSelection(){
    if(!base||!selected||taskBusy)return;
    saveUndo();
    const pixels=maskCtx.getImageData(0,0,mask.width,mask.height);
    for(let i=0;i<pixels.data.length;i+=4){pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=255;pixels.data[i+3]=255-pixels.data[i+3];}
    maskCtx.putImageData(pixels,0,0);maskChanged();
    setStatus('Selection inverted. Only the purple area will change. Erase over anything else to keep.');
  }
  function resetSelection(){
    feedback.clear();selectionMetricsCache=undefined;distantRegionCache=undefined;editEpoch++;maskCtx.clearRect(0,0,mask.width,mask.height);
    undoStack.length=0;selected=false;pending=null;quoteFailure=false;clearTimeout(quoteTimer);quoteTimer=null;
    renderMask();refreshButtons();
    view.dispatchEvent(new Event('precision-selection-change'));
  }
  async function ensureBaseId(){
    if(!base)throw new Error('Add a base photograph first.');
    if(base.id)return base.id;
    const current=base,id=await uploadAsset(current.file);
    if(base!==current)throw new Error('Source changed during upload.');
    base.id=id;return id;
  }
  function resetRetouchScroll(){
    if(view.hidden||view.closest('#image-lightbox'))return;
    // This is the page scroller, not an inner canvas scroll. Avoid the browser
    // restoring an old Image/Assets position when the large canvas is mounted.
    window.scrollTo({top:0,left:0,behavior:'instant'});
    const scrolling=document.scrollingElement;
    if(scrolling)scrolling.scrollTop=0;
  }
  function settleRetouchScroll(){
    resetRetouchScroll();
    requestAnimationFrame(()=>{
      if(view.hidden)return;
      resetRetouchScroll();
      requestAnimationFrame(resetRetouchScroll);
    });
  }
  async function open({file=null,id=null}={}){
    if(!owner())throw new Error('Sign in to edit an image.');
    host.classList.add('is-precision-active');view.hidden=false;

    settleRetouchScroll();
    // Navigating between Image and Retouch must not clear a work-in-progress mask.
    // Only load a new source when it is actually a different photograph.
    if(file&&(!base||(id?base.id!==id:base.file!==file)))await setBase(file,id);
    else if(!base)setStatus('');
    if(!falReady())selectMode('brush');
    refreshButtons();
    syncPreviewFit();if(base)paintZoom();
    settleRetouchScroll();
  }
  function close(){
    feedback.clear();
    view.hidden=true;host.classList.remove('is-precision-active');

    // Keep a queued job in History; closing never resubmits or cancels it.
  }
  async function setBase(file,id=null){
    if(taskBusy)throw new Error('Wait for the current operation to finish.');
    if(!mimeTypes.has(file?.type))throw new Error('Choose a JPG, PNG or WebP photograph.');
    if(!file.size||file.size>20*1024*1024)throw new Error('Image too large or empty. Maximum size is 20 MB.');
    const account=session;
    const bitmap=await createImageBitmap(file);
    if(account!==session||!owner()){bitmap.close();throw Error('The image session changed.');}
    if(Math.min(bitmap.width,bitmap.height)<240||Math.max(bitmap.width,bitmap.height)>8192){
      bitmap.close();throw new Error('Use an image from 240 to 8192 pixels on each side.');
    }
    const originalRatio=bitmap.width/bitmap.height;
    if(Math.max(originalRatio,1/originalRatio)>8){bitmap.close();throw new Error('This photograph has an unsupported aspect ratio.');}
    if(base?.bitmap)base.bitmap.close();
    editEpoch++;base={file,id,bitmap,name:file.name||'Original image',width:bitmap.width,height:bitmap.height};
    // A prior job keeps finalizing in History, but cannot put its sweep
    // or terminal state over the newly opened photograph.
    latestJobId=null;setJobFeedback();
    const scale=Math.min(1,2048/Math.max(base.width,base.height));
    const w=Math.max(1,Math.round(base.width*scale)),h=Math.max(1,Math.round(base.height*scale));
    sourceCanvas.width=overlay.width=mask.width=w;
    sourceCanvas.height=overlay.height=mask.height=h;
    sc.clearRect(0,0,w,h);sc.drawImage(bitmap,0,0,w,h);
    const stage=$('precision-stage');stage.style.aspectRatio=String(w)+' / '+String(h);
    resetZoom();
    maskCtx.clearRect(0,0,w,h);resetSelection();workingId=null;resultBlob=null;
    if(resultBitmap){resultBitmap.close();resultBitmap=null;}
    lastResultSourceId=null;resultJob=null;
    resultCanvas.hidden=true;$('precision-output-empty').hidden=false;
    $('precision-continue').hidden=true;$('precision-continue').disabled=true;
    $('precision-empty-title').textContent='Ready to change one detail.';
    $('precision-empty-description').textContent='Select the area on the left, or try a creative direction below. No generation starts until you approve it.';
    $('precision-compare').value='100';$('precision-compare').disabled=true;
    $('precision-compare-control').hidden=true;$('precision-compare-idle').hidden=false;
    $('precision-download').disabled=true;$('precision-download').hidden=true;
    resultFormat='png';
    const highRes=base.width*base.height>=exportRiskPixels;
    $('precision-export-option').hidden=!highRes;
    $('precision-allow-jpeg').checked=false;
    $('precision-source-meta').textContent=base.width+' × '+base.height+' / '+base.name;
    $('precision-result-label').textContent='AWAITING EDIT';
    $('precision-drop').hidden=true;$('precision-source-holder').hidden=false;
    $('precision-selection-message').textContent='Click an object to select it. Brush tools refine your mask.';
    setStatus('');
    selectMode(magicReady()?'magic':'brush');refreshButtons();
    syncPreviewFit();paintZoom();
    // File-picker/drop imports may resize a previously empty panel. Keep the
    // heading visible after decoding instead of following an old scroll anchor.
    if(isOpen())settleRetouchScroll();
  }
  async function ensureWorkingId(){
    if(workingId)return workingId;
    const blob=await readBlob(sourceCanvas);
    workingId=await uploadAsset(new File([blob],'precision-working.png',{type:'image/png'}));
    return workingId;
  }
  function readSamCandidate(bitmap,point,target){
    if(Math.abs(bitmap.width/bitmap.height-mask.width/mask.height)>.006)
      throw Error('Automatic selection does not match the photograph dimensions.');
    const canvas=document.createElement('canvas');canvas.width=mask.width;canvas.height=mask.height;
    const context=canvas.getContext('2d',{willReadFrequently:true});context.imageSmoothingEnabled=false;
    context.drawImage(bitmap,0,0,canvas.width,canvas.height);
    const pixels=context.getImageData(0,0,canvas.width,canvas.height);
    return target==='background'?samForegroundCandidate(pixels.data,canvas.width,canvas.height,{scope:'person'}):samClickCandidate(pixels.data,canvas.width,canvas.height,point,{scope:target});
  }
  function applySamCandidate(candidate,operation='add'){
    const canvas=document.createElement('canvas');canvas.width=mask.width;canvas.height=mask.height;
    const context=canvas.getContext('2d'),image=context.createImageData(mask.width,mask.height);
    for(let i=0;i<candidate.values.length;i++){
      const offset=i*4;image.data[offset]=image.data[offset+1]=image.data[offset+2]=255;
      image.data[offset+3]=candidate.values[i];
    }
    context.putImageData(image,0,0);
    saveUndo();
    if(operation==='background')maskCtx.clearRect(0,0,mask.width,mask.height);
    maskCtx.save();maskCtx.globalCompositeOperation=operation==='protect-object'?'destination-out':'source-over';
    maskCtx.drawImage(canvas,0,0);maskCtx.restore();maskChanged();
  }
  async function magicSelect(point){
    if(!base||taskBusy)return;
    if(!magicReady()){setStatus('Magic Select is unavailable on this account. Use the Brush instead.',true);return;}
    const target=selectionTargetPrompt,background=target==='background',protecting=target==='protect-object';
    if(protecting&&!selected){setStatus('Select the background first, then choose an object to keep.',true);return;}
    const semantic=background?'person':protecting?'':target;
    const candidateMasks=['face','person','clothing'].includes(semantic);
    taskBusy=true;
    feedback.start({point,width:mask.width,height:mask.height,message:background?'Selecting background · protecting people…':protecting?'Protecting object…':'Selecting…'});
    refreshButtons();$('precision-source-holder').classList.add('is-busy');
    view.dispatchEvent(new CustomEvent('precision-selection-busy',{detail:{busy:true}}));
    const revision=++session;let changed=false;
    try{
      const sourceId=await ensureBaseId();
      setStatus(background?'Finding all people to protect…':'Selecting your subject…');
      const p=point?{x:Math.min(base.width-1,Math.round(point.x*base.width/mask.width)),y:Math.min(base.height-1,Math.round(point.y*base.height/mask.height))}:null;
      const reply=await api('/api/precision/segment',{method:'POST',body:{sourceId,...(background?{selectBackground:true}:{point:p}),...(semantic?{targetPrompt:semantic}:{}),...(candidateMasks?{candidateMasks:true}:{})}});
      if(!reply?.requestId||!reply.ticket)throw new Error('Segmentation did not return a request ID.');
      if(background&&reply.candidateMasks!==true)throw Error('Whole-background selection is not available on this server yet. Your selection is unchanged.');
      let ready=null;
      for(let attempt=0;attempt<65&&revision===session;attempt++){
        if(attempt)await sleep(1700);
        const qs=new URLSearchParams({sourceId,requestId:reply.requestId,expires:String(reply.expires),ticket:reply.ticket});
        if(reply.candidateMasks===true)qs.set('candidateMasks','1');
        const result=await api('/api/precision/segment?'+qs.toString());
        if(result?.status==='completed'){ready=result;break;}
      }
      if(revision!==session)throw new Error('The source photograph changed.');
      if(!ready?.maskSourceId)throw new Error('Automatic selection is still processing. Do not submit another request yet.');
      const ids=Array.isArray(ready.maskSourceIds)?ready.maskSourceIds:[ready.maskSourceId];
      if(!ids.length||ids.length>SAM_CANDIDATE_LIMIT||ids.some(id=>typeof id!=='string'||!id))throw Error('Invalid automatic selection candidates.');
      if(background&&ids.length>=SAM_CANDIDATE_LIMIT)throw Error('Too many people to protect automatically. Your selection is unchanged. Use Brush.');
      let best=null;const people=[];
      for(const id of new Set(ids)){
        if(revision!==session||!base)throw Error('The source photograph changed.');
        const blob=await assetBlob(id),bitmap=await createImageBitmap(blob);
        try{
          if(revision!==session||!base)throw Error('The source photograph changed.');
          const candidate=readSamCandidate(bitmap,point,target);
          if(background)people.push(candidate);else best=preferSamCandidate(best,candidate);
        }finally{bitmap.close();}
      }
      if(revision!==session||!base)throw Error('The source photograph changed.');
      if(background)best=samBackgroundCandidate(people);
      if(!best)throw Error(SAM_CLICK_MISS);
      applySamCandidate(best,background?'background':protecting?'protect-object':'add');changed=true;
      feedback.clear();
      setStatus(background?'Background selected. Review that every person is protected; use Keep object for props.':protecting?'Object protected. Only the remaining purple area can change.':view.classList.contains('is-guided-replace')?'Selection ready. Choose a replacement or describe it.':'Object selected. Refine with the brush.');
    }catch(e){
      if(/Magic Select limit reached/.test(e.message))selectMode('brush');
      if(isOpen())feedback.error(/did not match/.test(e.message)?'Selection did not match your click. Use Brush.':'Selection could not finish. See the message in the panel.');
      setStatus(e.message,true);
    }finally{
      taskBusy=false;$('precision-source-holder').classList.remove('is-busy');refreshButtons();
      view.dispatchEvent(new CustomEvent('precision-selection-busy',{detail:{busy:false,changed}}));
    }
  }
  function selectBackground(){
    if(!base||taskBusy)return;
    setSelectionTarget('background');selectMode('magic');return magicSelect(null);
  }
  function maskExport(){
    const c=document.createElement('canvas');c.width=mask.width;c.height=mask.height;
    const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);x.drawImage(mask,0,0);
    return c;
  }
  async function prepareQuote(){
    if(externalMode||!base||!selected||taskBusy||quoteBusy||!owner()||(editOperation==='legacy'&&!falReady()))return;
    if(hasDistantAnatomyMasks()){setStatus(multiAreaMessage,true);return;}
    const prompt=$('precision-prompt').value.trim();
    if(editOperation==='remove'&&removePromptRequestsRepair(prompt)){setStatus(wrongRemoveMessage,true);return;}
    if(!prompt&&editOperation!=='remove')return;
    const allowJpegFallback=$('precision-allow-jpeg').checked;
    if(base.width*base.height>=exportRiskPixels&&!allowJpegFallback)return;
    const epoch=editEpoch,originalBase=base;
    quoteBusy=true;refreshButtons();
    try{
      const originalSourceId=await ensureBaseId(),sourceId=await ensureWorkingId(),blob=await readBlob(maskExport());
      if(epoch!==editEpoch||base!==originalBase)return;
      const maskSourceId=await uploadAsset(new File([blob],'precision-selection.png',{type:'image/png'}));
      const strength=Number($('precision-strength').value);
      const body={originalSourceId,sourceId,maskSourceId,prompt,strength,allowJpegFallback,operation:editOperation};
      const quoted=await api('/api/precision/quote',{method:'POST',body});
      if(epoch!==editEpoch||base!==originalBase)return;
      if(!quoted?.quoteId||!quoted.ticket||!Number.isSafeInteger(quoted.creditCost)||quoted.creditCost<1)
        throw new Error('The server did not confirm a PV LAB credit price. Nothing was charged.');
      if(editOperation==='remove'||editOperation==='anatomy'){
        const expectedModel=editOperation==='remove'?'spicyapi/object-eraser-v1/edit':'alibaba/qwen-image-2.1/edit';
        // Frontend and Worker can publish at different times. Never accept an
        // old FLUX quote for a new Spicy model or send it to /api/jobs.
        if(quoted.operation!==editOperation||quoted.model!==expectedModel)
          throw new Error('This edit model is not live on the backend yet. No generation was submitted or charged.');
      }
      pending={...body,quoteId:quoted.quoteId,ticket:quoted.ticket,expiresAt:quoted.expiresAt,creditCost:quoted.creditCost};
      quoteFailure=false;setStatus('');
    }catch(e){
      if(epoch===editEpoch&&base===originalBase){
        pending=null;quoteFailure=true;setStatus('Could not prepare credits: '+e.message,true);
      }
    }finally{quoteBusy=false;refreshButtons();}
  }
  async function monitorSubmittedJob(initial,revision,sourceEpoch){
    let job=initial;
    try{
      for(let i=0;i<110&&revision===queueRevision;i++){
        if(['completed','failed','resolved','uncertain'].includes(job.status))break;
        await sleep(3000);
        if(revision!==queueRevision)return;
        const answer=await api('/api/jobs/'+encodeURIComponent(job.id));
        job=answer?.job;if(!job)throw new Error('The queued edit could not be refreshed. Check Queue.');
        if(i%4===0)onJob(job);
        if(initial.id===latestJobId&&isOpen()&&['queued','running','saving'].includes(job.status))
          setJobFeedback(job.status);
      }
      if(revision!==queueRevision)return;
      if(job.status==='completed'){
        if(initial.id===latestJobId&&isOpen())setJobFeedback('saving');
        if(sourceEpoch===editEpoch&&isOpen())setStatus('Finishing the original-preserving composite…');
        const final=await finalize(job);onJob(final);
        const sameEdit=initial.id===latestJobId&&sourceEpoch===editEpoch&&isOpen()&&base&&base.id===final.settings.precisionOriginalId;
        if(sameEdit){
          const output=await assetBlob(final.outputId);
          if(sourceEpoch!==editEpoch||revision!==queueRevision){
            if(revision===queueRevision&&initial.id===latestJobId&&isOpen())setJobFeedback('completed');
            return;
          }
          resultBlob=output;resultFormat=final.settings?.precisionOutputFormat==='jpeg'?'jpeg':'png';
          lastResultSourceId=final.outputId;resultJob=final;
          if(resultBitmap)resultBitmap.close();
          resultBitmap=await createImageBitmap(output);showResult(resultBitmap);
          setStatus(resultFormat==='jpeg'?
            'Retouch ready as JPEG. High-quality export re-encodes pixels beyond the edited area.':
            'Retouch ready. Pixels outside the selected area are preserved from the original.');
        }
        if(initial.id===latestJobId&&isOpen())setJobFeedback('completed');
      }else if(sourceEpoch===editEpoch&&initial.id===latestJobId&&isOpen()){
        if(job.status==='failed'||job.status==='resolved'){
          setJobFeedback('failed');
          $('precision-result-label').textContent='EDIT FAILED';
          if(!resultBlob){
            $('precision-output-empty').querySelector('strong').textContent='This edit did not complete.';
            $('precision-output-empty').querySelector('p').textContent='No automatic retry. Check Queue for the provider error.';
          }
          setStatus(job.error||'This edit failed. No automatic resubmission.',true);
        }else if(job.status==='uncertain'){
          setJobFeedback('uncertain');
          $('precision-result-label').textContent='CHECK QUEUE';
          setStatus('Provider status uncertain. Check Queue before trying again.',true);
        }else{
          setJobFeedback('queued');
          setStatus('Edit still processing in Queue. You can continue working.');
        }
      }else if(initial.id===latestJobId&&isOpen()){
        if(job.status==='failed'||job.status==='resolved')setJobFeedback('failed');
        else if(job.status==='uncertain')setJobFeedback('uncertain');
        else setJobFeedback('queued');
      }
    }catch(error){
      if(revision===queueRevision&&initial.id===latestJobId&&isOpen()){
        setJobFeedback('uncertain');
        if(sourceEpoch===editEpoch)
          setStatus('The job remains in Queue, but its automatic follow-up needs attention: '+error.message,true);
      }
    }finally{
      pendingPolls.delete(initial.id);
    }
  }
  async function submit(){
    if(externalMode||taskBusy)return;
    if(hasDistantAnatomyMasks()){setStatus(multiAreaMessage,true);return;}
    if(editOperation==='remove'&&removePromptRequestsRepair($('precision-prompt').value)){setStatus(wrongRemoveMessage,true);return;}
    if(!pending){quoteFailure=false;await prepareQuote();return;}
    if(Date.now()>=pending.expiresAt-5000){
      pending=null;quoteFailure=false;refreshButtons();setStatus('Refreshing the credit price…');return;
    }
    const snapshot={...pending};pending=null;
    taskBusy=true;refreshButtons();
    setJobFeedback(null);
    setStatus('');
    let dispatched=false;
    const sourceEpoch=editEpoch,sessionVersion=session;
    try{
      await waitForGenerationWindow({kind:'Retouch',current:()=>owner()&&isOpen()&&sourceEpoch===editEpoch&&sessionVersion===session});
      if(Date.now()>=snapshot.expiresAt)throw new Error('The Retouch price expired. Check the price again. Nothing charged.');
      setJobFeedback('submitting',snapshot.operation);
      const spicy=snapshot.operation==='remove'||snapshot.operation==='anatomy';
      // Existing SpicyAPI jobs path reserves one approved quote, debits once,
      // and refunds definitely failed provider submissions.
      dispatched=true;
      const response=await api(spicy?'/api/jobs':'/api/precision/submit',{
        method:'POST',body:spicy?{quoteId:snapshot.quoteId,confirm:true}:snapshot});
      const job=response?.job;
      if(!job?.id)throw new Error('No job ID was returned. Check Queue before retrying.');
      onJob(job);
      // Later submissions take ownership of the preview; older jobs are always
      // retained in History and cannot overwrite an active editing session.
      editEpoch++;latestJobId=job.id;latestJobOperation=snapshot.operation;
      $('precision-result-label').textContent='IN QUEUE';
      if(!resultBlob){
        $('precision-output-empty').querySelector('strong').textContent='Edit in Queue';
        $('precision-output-empty').querySelector('p').textContent='Your edit is processing. You can keep working here.';
      }
      setJobFeedback(['queued','running','saving'].includes(job.status)?job.status:'queued');setStatus('');
      if(!pendingPolls.has(job.id)){
        pendingPolls.set(job.id,true);
        // Follow-up and lossless compositing continue without holding the deck.
        void monitorSubmittedJob(job,queueRevision,editEpoch);
      }
    }catch(error){
      if(isPreSubmitCancelled(error)){setJobFeedback(null);setStatus(error.message);}
      else if(!dispatched){setJobFeedback(null);setStatus(error.message,true);}
      else{setJobFeedback('uncertain',snapshot.operation);setStatus('Generation was not confirmed. Check Queue before trying again: '+error.message,true);}
    }finally{
      taskBusy=false;refreshButtons();
    }
  }
  async function composeWithOriginal(original,provider,maskImage,{allowJpegFallback=false}={}){
    const w=original.width,h=original.height;
    const work=document.createElement('canvas');work.width=maskImage.width;work.height=maskImage.height;
    const wc=work.getContext('2d',{willReadFrequently:true});
    wc.drawImage(maskImage,0,0,work.width,work.height);
    const pixels=wc.getImageData(0,0,work.width,work.height);
    // Work only on the selected bounding region. A full-resolution original
    // may be 8K x 8K; three additional full-size canvases waste gigabytes.
    let minX=work.width,minY=work.height,maxX=-1,maxY=-1;
    for(let y=0;y<work.height;y++)for(let x=0;x<work.width;x++){
      const i=(y*work.width+x)*4;
      const a=pixels.data[i+3],v=(pixels.data[i]+pixels.data[i+1]+pixels.data[i+2])/3;
      const strength=a===0?0:Math.max(0,Math.min(255,Math.round(v)));
      pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=255;
      pixels.data[i+3]=strength;
      if(strength>0){
        minX=Math.min(minX,x);minY=Math.min(minY,y);
        maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);
      }
    }
    if(maxX<minX||maxY<minY)throw new Error('Select an area before generating a composite.');
    wc.putImageData(pixels,0,0);
    const feather=Math.max(1,Math.round(Math.max(w,h)/1900)),padding=Math.max(6,feather*4);
    const x0=Math.max(0,Math.floor(minX*w/work.width)-padding);
    const y0=Math.max(0,Math.floor(minY*h/work.height)-padding);
    const x1=Math.min(w,Math.ceil((maxX+1)*w/work.width)+padding);
    const y1=Math.min(h,Math.ceil((maxY+1)*h/work.height)+padding);
    const patch=document.createElement('canvas');patch.width=x1-x0;patch.height=y1-y0;
    const px=patch.getContext('2d');
    px.drawImage(provider,-x0,-y0,w,h);
    px.globalCompositeOperation='destination-in';
    px.filter='blur('+feather+'px)';
    px.drawImage(work,-x0,-y0,w,h);
    px.filter='none';px.globalCompositeOperation='source-over';
    const result=document.createElement('canvas');result.width=w;result.height=h;
    const cx=result.getContext('2d');cx.drawImage(original,0,0);cx.drawImage(patch,x0,y0);
    const png=await readBlob(result,'image/png');
    if(png.size<=MAX_COMPOSITE)return {blob:png,mime:'image/png',format:'png'};
    if(!allowJpegFallback)throw new Error('Lossless PNG exceeds 20 MB. Raw paid output is retained in History. Use a smaller photograph before retrying.');
    for(const quality of [.97,.93,.88,.83]){
      const jpeg=await readBlob(result,'image/jpeg',quality);
      if(jpeg.type==='image/jpeg'&&jpeg.size<=MAX_COMPOSITE)return {blob:jpeg,mime:'image/jpeg',format:'jpeg'};
    }
    throw new Error('This composite exceeds 20 MB even as JPEG. The raw paid output is retained in History. No automatic repeat charge.');
  }
  async function finalize(job){
    if(job?.settings?.precisionFinalized||!job?.settings?.precisionEdit)return job;
    if(finalizing.has(job.id))return finalizing.get(job.id);
    const promise=(async()=>{
      const settings=job.settings;
      if(job.status!=='completed'||!job.outputId)throw new Error('Precision Edit has no completed result to finalize.');
      const ids=[settings.precisionOriginalId,settings.maskSourceId,job.outputId];
      if(ids.some(id=>!id))throw new Error('Precision Edit provenance is incomplete; your raw result is retained in History.');
      const [originalBlob,maskBlob,generatedBlob]=await Promise.all(ids.map(assetBlob));
      const [original,selection,generated]=await Promise.all([createImageBitmap(originalBlob),createImageBitmap(maskBlob),createImageBitmap(generatedBlob)]);
      let composite;
      try{composite=await composeWithOriginal(original,generated,selection,{
        allowJpegFallback:settings.precisionAllowJpegFallback===true});}
      finally{original.close();selection.close();generated.close();}
      const ext=composite.format==='jpeg'?'jpg':'png';
      const compositeSourceId=await uploadAsset(new File([composite.blob],'precision-composite.'+ext,{type:composite.mime}));
      const response=await api('/api/precision/commit',{method:'POST',body:{jobId:job.id,compositeSourceId,expectedOutputId:job.outputId}});
      if(!response?.job?.settings?.precisionFinalized)throw new Error('Edited result was not confirmed by the private archive.');
      return response.job;
    })();
    finalizing.set(job.id,promise);
    try{return await promise;}finally{finalizing.delete(job.id);}
  }
  function showResult(bitmap){
    if(!base)return;
    resultCanvas.width=mask.width;resultCanvas.height=mask.height;
    $('precision-output-empty').hidden=true;resultCanvas.hidden=false;
    $('precision-result-label').textContent=resultFormat==='jpeg'?'EDIT COMPLETE / JPEG':'EDIT COMPLETE / PNG';
    $('precision-compare-control').hidden=false;$('precision-compare-idle').hidden=true;
    $('precision-compare').disabled=false;$('precision-download').disabled=!resultBlob;
    $('precision-download').hidden=false;
    $('precision-continue').hidden=!lastResultSourceId;
    $('precision-continue').disabled=!lastResultSourceId;
    $('precision-download').textContent='Download '+(resultFormat==='jpeg'?'JPG':'PNG');
    renderComparison();
  }
  function renderComparison(){
    if(!resultBitmap||!base)return;
    const w=resultCanvas.width,h=resultCanvas.height,r=Math.max(0,Math.min(1,Number($('precision-compare').value)/100));
    rc.clearRect(0,0,w,h);rc.drawImage(resultBitmap,0,0,w,h);
    if(r<1){rc.save();rc.beginPath();rc.rect(0,0,w*(1-r),h);rc.clip();rc.drawImage(base.bitmap,0,0,w,h);rc.restore();}
    if(r>0&&r<1){rc.fillStyle='rgba(255,255,255,.7)';rc.fillRect(w*(1-r)-1,0,2,h);}
  }
  async function download(){
    if(!resultBlob)return;
    const url=URL.createObjectURL(resultBlob),a=document.createElement('a');
    a.href=url;a.download='parallel-vision-retouch.'+(resultFormat==='jpeg'?'jpg':'png');document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),5000);
  }
  function reset(){
    session++;editEpoch++;clearTimeout(quoteTimer);quoteTimer=null;close();
    if(base?.bitmap)base.bitmap.close();base=null;
    if(resultBitmap)resultBitmap.close();resultBitmap=null;resultBlob=null;workingId=null;
    sourceCanvas.width=overlay.width=mask.width=0;sourceCanvas.height=overlay.height=mask.height=0;
    distantRegionCache=undefined;
    undoStack.length=0;selected=false;pending=null;taskBusy=false;resetZoom();
    queueRevision++;pendingPolls.clear();latestJobId=null;latestJobOperation='legacy';setJobFeedback();
    $('precision-allow-jpeg').checked=false;$('precision-export-option').hidden=true;
    $('precision-source-holder').hidden=true;$('precision-drop').hidden=false;
    $('precision-result-canvas').hidden=true;$('precision-output-empty').hidden=false;
    $('precision-compare-control').hidden=true;$('precision-compare-idle').hidden=false;
    $('precision-download').hidden=true;
    $('precision-continue').hidden=true;$('precision-continue').disabled=true;
    resultFormat='png';lastResultSourceId=null;resultJob=null;
    $('precision-source-meta').textContent='DROP IMAGE';
    $('precision-result-label').textContent='AWAITING EDIT';
    $('precision-empty-title').textContent='See what you can change.';
    $('precision-empty-description').textContent='Select one area. Describe the change. Keep the rest.';
    $('precision-prompt').value='';setStatus('');refreshButtons();
  }
  async function openSample(){
    if(taskBusy)return;
    const button=$('precision-try-sample');
    button.disabled=true;
    const originalLabel=button.innerHTML;
    button.textContent='Opening sample…';
    try{
      const response=await fetch(SAMPLE_URL,{cache:'force-cache'});
      if(!response.ok)throw new Error('The Parallel Vision sample is unavailable. Please try your own photograph.');
      const blob=await response.blob();
      if(blob.type!=='image/png')throw new Error('The sample did not load as a PNG photograph.');
      const file=new File([blob],'PV Lab Fashion Sample.png',{type:'image/png'});
      await setBase(file);
      // Locally painted free starter region, NOT a SAM 3 segmentation or AI edit.
      // This makes the example genuinely editable before any billable action.
      saveUndo();
      const w=mask.width,h=mask.height;
      maskCtx.save();maskCtx.fillStyle='#fff';
      // Approximate the chrome upper garment in the bundled fashion photograph
      // rather than drawing an unrelated oval across the model and floor.
      // This is intentionally a hand-painted LOCAL teaching selection,
      // not a claimed automatic or provider-generated segmentation.
      maskCtx.beginPath();
      maskCtx.moveTo(w*.445,h*.205);
      maskCtx.bezierCurveTo(w*.417,h*.212,w*.396,h*.221,w*.403,h*.282);
      maskCtx.bezierCurveTo(w*.407,h*.333,w*.429,h*.349,w*.435,h*.405);
      maskCtx.lineTo(w*.443,h*.551);
      maskCtx.quadraticCurveTo(w*.5,h*.575,w*.557,h*.551);
      maskCtx.lineTo(w*.565,h*.405);
      maskCtx.bezierCurveTo(w*.570,h*.349,w*.595,h*.333,w*.599,h*.282);
      maskCtx.bezierCurveTo(w*.603,h*.222,w*.577,h*.213,w*.555,h*.205);
      maskCtx.quadraticCurveTo(w*.531,h*.200,w*.516,h*.231);
      maskCtx.lineTo(w*.484,h*.231);
      maskCtx.quadraticCurveTo(w*.470,h*.200,w*.445,h*.205);
      maskCtx.closePath();
      maskCtx.fill();maskCtx.restore();
      maskChanged();
      selectMode('brush');
      $('precision-prompt').value='Change the selected chrome jacket and bodice into matte black sculptural tailoring with realistic fabric grain. Preserve the face, pose, ambient light and everything outside the selection.';
      $('precision-prompt').dispatchEvent(new Event('input',{bubbles:true}));
      $('precision-empty-title').textContent='Starter selection ready.';
      $('precision-empty-description').textContent='Refine the selected chrome garment with the free brush tools, or choose a different edit below. No AI result has been generated.';
      setStatus('PV Lab sample opened. The starter mask was painted locally, with no paid selection or generation request.');
    }finally{
      button.disabled=false;button.innerHTML=originalLabel;
    }
  }
  const handle=async promise=>{try{await promise;}catch(e){setStatus(e.message,true);notify(e.message,true);}};
  $('precision-return').onclick=()=>{if(typeof onExit==='function')onExit();else close();};
  $('precision-tool-magic').onclick=()=>selectMode('magic');
  $('precision-tool-pan').onclick=()=>selectMode(mode==='pan'?'brush':'pan');
  $('precision-zoom-fit').onclick=()=>setZoom(1);
  $('precision-zoom-out').onclick=()=>setZoom(zoom/1.45);
  $('precision-zoom-in').onclick=()=>setZoom(zoom*1.45);
  $('precision-zoom-actual').onclick=()=>setZoom(actualPreviewZoom());
  $('precision-source-holder').addEventListener('wheel',event=>{
    if(!base||taskBusy)return;
    event.preventDefault();
    const multiplier=Math.exp(-Math.max(-180,Math.min(180,event.deltaY))*.0025);
    setZoom(zoom*multiplier,event);
  },{passive:false});
  document.addEventListener('keydown',event=>{
    if(!isOpen()||event.code!=='Space'||event.repeat||event.target.closest('input,textarea,select,button,[contenteditable="true"]'))return;
    spaceHeld=true;event.preventDefault();if(base)paintZoom();
  });
  document.addEventListener('keyup',event=>{
    if(event.code==='Space'&&spaceHeld){spaceHeld=false;if(base)paintZoom();}
  });
  window.addEventListener('blur',()=>{spaceHeld=false;if(base&&isOpen())paintZoom();});
  $('precision-allow-jpeg').onchange=()=>{editEpoch++;pending=null;quoteFailure=false;clearTimeout(quoteTimer);quoteTimer=null;refreshButtons();};
  $('precision-tool-brush').onclick=()=>selectMode('brush');
  $('precision-tool-erase').onclick=()=>selectMode('erase');
  $('precision-undo').onclick=()=>handle(undo());
  $('precision-expand').onclick=()=>handle(growMask());
  $('precision-clear-mask').onclick=()=>resetSelection();
  $('precision-brush-size').oninput=()=>$('precision-size-label').textContent=$('precision-brush-size').value;
  $('precision-strength').oninput=()=>{editEpoch++;$('precision-strength-value').textContent=Number($('precision-strength').value).toFixed(2);pending=null;quoteFailure=false;clearTimeout(quoteTimer);quoteTimer=null;refreshButtons();};
  $('precision-prompt').oninput=()=>{editEpoch++;pending=null;quoteFailure=false;clearTimeout(quoteTimer);quoteTimer=null;refreshButtons();};
  $('precision-generate').onclick=()=>handle(submit());
  $('precision-compare').oninput=renderComparison;
  $('precision-download').onclick=download;
  $('precision-continue').onclick=()=>handle((async()=>{
    if(!resultBlob||!lastResultSourceId||taskBusy)return;
    const format=resultFormat,source=lastResultSourceId,blob=resultBlob;
    const file=new File([blob],'retouch-next.'+(format==='jpeg'?'jpg':'png'),{type:blob.type||('image/'+format)});
    await setBase(file,source);
    setStatus('Ready to refine the result. Your previous version remains in History.');
  })());
  $('precision-change-photo').onclick=()=>$('precision-photo-input').click();
  $('precision-photo-input').onchange=e=>{if(e.target.files?.[0])handle(setBase(e.target.files[0]));e.target.value='';};
  $('precision-drop').onclick=e=>{
    if(e.target.closest('button'))return;
    $('precision-photo-input').click();
  };
  $('precision-browse-photo').onclick=e=>{e.stopPropagation();$('precision-photo-input').click();};
  $('precision-try-sample').onclick=e=>{e.stopPropagation();handle(openSample());};
  for(const chip of view.querySelectorAll('[data-retouch-idea]')){
    chip.onclick=()=>{
      if(!base||taskBusy)return;
      const suggestion=ideaPrompts[chip.dataset.retouchIdea];
      if(!suggestion)return;
      $('precision-prompt').value=suggestion;
      $('precision-prompt').dispatchEvent(new Event('input',{bubbles:true}));
      setStatus('Creative direction added. Adjust the prompt as needed; no paid operation has started.');
    };
  }
  for(const name of ['dragenter','dragover'])$('precision-drop').addEventListener(name,e=>{e.preventDefault();$('precision-drop').classList.add('is-dragging');});
  $('precision-drop').addEventListener('dragleave',()=>{$('precision-drop').classList.remove('is-dragging');});
  $('precision-drop').addEventListener('drop',e=>{e.preventDefault();$('precision-drop').classList.remove('is-dragging');if(e.dataTransfer.files[0])handle(setBase(e.dataTransfer.files[0]));});
  const sourceHolder=$('precision-source-holder');
  for(const type of ['dragenter','dragover'])sourceHolder.addEventListener(type,e=>{
    if(!e.dataTransfer?.types?.includes('Files'))return;
    e.preventDefault();sourceHolder.classList.add('is-dragging');
  });
  sourceHolder.addEventListener('dragleave',e=>{
    if(!sourceHolder.contains(e.relatedTarget))sourceHolder.classList.remove('is-dragging');
  });
  sourceHolder.addEventListener('drop',e=>{
    if(!e.dataTransfer?.files?.length)return;
    e.preventDefault();sourceHolder.classList.remove('is-dragging');
    handle(setBase(e.dataTransfer.files[0]));
  });
  function attemptMagic(point){
    if(!base||taskBusy||!magicReady())return;
    handle(magicSelect(point));
  }
  overlay.onpointerdown=e=>{
    if(!base||taskBusy)return;
    const navigating=mode==='pan'||spaceHeld||e.button===1;
    if(e.button!==0&&!navigating)return;
    e.preventDefault();
    if(navigating){
      panDrag={x:e.clientX,y:e.clientY,panX,panY};
      overlay.setPointerCapture(e.pointerId);paintZoom();return;
    }
    const point=pointAt(e);
    if(mode==='magic'){attemptMagic(point);return;}
    drawing=true;lastPoint=point;overlay.setPointerCapture(e.pointerId);
    saveUndo();stroke(point);
  };
  overlay.onpointermove=e=>{
    if(panDrag){
      panX=panDrag.panX+(e.clientX-panDrag.x);
      panY=panDrag.panY+(e.clientY-panDrag.y);
      paintZoom();return;
    }
    if(drawing)stroke(pointAt(e));
  };
  for(const name of ['pointerup','pointercancel','lostpointercapture'])
    overlay.addEventListener(name,()=>{
      if(drawing){drawing=false;lastPoint=null;maskChanged();}
      if(panDrag){panDrag=null;paintZoom();}
    });
  function setExternalMode(value){
    externalMode=value===true;editEpoch++;pending=null;quoteFailure=false;
    clearTimeout(quoteTimer);quoteTimer=null;refreshButtons();
  }
  function setOperation(requested){
    if(taskBusy)return;
    const next=customer()?'legacy':operationModes.some(m=>m.id===requested)?requested:'legacy';
    if(next===editOperation){refreshButtons();return;}
    editOperation=next;editEpoch++;pending=null;quoteFailure=false;
    clearTimeout(quoteTimer);quoteTimer=null;
    // Switching modes preserves the photo and mask; never reuse a stale quote.
    $('precision-prompt').value=next==='anatomy'
      ?'Repair only this selected anatomical defect. Correct the extra or malformed body part in this area and reconstruct plausible, natural anatomy. Match the surrounding skin texture, fabric, lighting and grain. Preserve the original pose and everything outside the selection.':'';
    $('precision-prompt').placeholder=next==='remove'?'Optional: what should disappear?':
      next==='anatomy'?'Describe what anatomy needs correcting…':'Describe the local retouch…';
    refreshButtons();
  }
  for(const button of operationRow.querySelectorAll('[data-precision-operation]')){
    button.addEventListener('click',()=>setOperation(button.dataset.precisionOperation));
  }
  async function selectionSnapshot(){
    if(!owner()||!base||!selected||taskBusy)throw Error('Select an area before continuing.');
    if(base.width*base.height>5000000)throw Error('Use a photo up to 5 megapixels for lossless replacement.');
    const original=base,revision=editEpoch,account=session;
    const full=document.createElement('canvas');full.width=base.width;full.height=base.height;
    const context=full.getContext('2d');context.fillStyle='#000';context.fillRect(0,0,full.width,full.height);
    context.imageSmoothingEnabled=false;context.drawImage(mask,0,0,full.width,full.height);
    const blob=await readBlob(full);
    if(!owner()||base!==original||revision!==editEpoch||account!==session)
      throw Error('The selection changed. Review it before continuing.');
    return {file:original.file,id:original.id,width:original.width,height:original.height,mask:blob,selectionCurrent:()=>owner()&&base===original&&revision===editEpoch&&account===session};
  }
  // No source is opened automatically in the normal gallery. This workspace is opt-in.
  reset();
  return {open,close,isOpen,selectionMetrics,setSelectionTarget,getSelectionTarget:()=>selectionTargetPrompt,selectBackground,clearSelection:resetSelection,invertSelection,result:()=>resultJob,setMode:selectMode,setExternalMode,setOperation,getOperation:()=>editOperation,selectionSnapshot,hasSelection:()=>selected,isBusy:()=>taskBusy,preview:()=>{
    if(owner())return;
    host.classList.add('is-precision-active');view.hidden=false;
    refreshButtons();syncPreviewFit();settleRetouchScroll();
  },hasBase:()=>!!base,reset,finalize,setBase,
    suggest:name=>{const prompt=ideaPrompts[name];if(!prompt)return;
      $('precision-prompt').value=prompt;
      $('precision-prompt').dispatchEvent(new Event('input',{bubbles:true}));
      setStatus('Brush only the detail to repair, then generate with credits.');
    }};
}

import {inspectUpscaleVideoRanges,VIDEO_UPSCALE_MAX_BYTES} from './video-upscale-metadata.js?v=20261118-large-video2';
import {uploadUpscaleVideo} from './video-source-upload.js?v=20261118-large-video1';
import {waitForGenerationWindow,isPreSubmitCancelled} from './pre-submit-cancel.js?v=20261204-window2';
/* PV LAB / One Upscaler workspace, two media modes.
   Video shares the Image editor's real control and preview columns. The
   existing image controls stay mounted, preserving their inputs and results.
   One server quote, one explicit payment confirmation, no automatic retries. */
export function createVideoUpscaler({api,access,onJob,onModeChange}){
 const $=id=>document.getElementById(id),app=$('app'),bar=$('pv-video-upscale-mode'),panel=$('pv-video-upscale-panel');
 if(!bar||!panel)throw Error('Video Upscaler markup missing.');
 const workspace=app.querySelector(':scope > .workspace');
 const controls=workspace?.querySelector(':scope > .controls'),stageShell=workspace?.querySelector(':scope > .stage');
 const sidebar=panel.querySelector('.pv-video-upscale-sidebar');
 const controlBody=controls?.querySelector(':scope > .controls-body');
 const canvas=stageShell?.querySelector('#upscale-canvas');
 const picker=document.getElementById('upscale-model-menu');
 const originalEmpty=document.getElementById('empty');
 const imagePreview=document.getElementById('preview');
 const originalHero=document.getElementById('pv-upscale-hero-upload');
 const sharedGenerate=document.getElementById('generate');
 const sharedClear=document.getElementById('clear');
 if(!controls||!stageShell||!sidebar||!controlBody||!canvas||!picker||!originalEmpty||!originalHero||!sharedGenerate||!sharedClear)
   throw Error('Shared Upscaler editor is unavailable.');
 // There is ONE source stage and ONE model picker. Video inserts only the
 // controls that actually differ. Image nodes remain mounted and untouched.
 workspace.prepend(bar);
 const videoCards=[...sidebar.querySelectorAll('[data-video-upscale-model]')];
 for(const card of videoCards)picker.append(card);
 const resolutionField=sidebar.querySelector('.pv-video-upscale-resolution')||sidebar.querySelector('label.pv-video-upscale-field');
 const quoteField=sidebar.querySelector('.pv-video-upscale-quote');
 const messageField=sidebar.querySelector('#pv-video-upscale-message');
 if(!resolutionField||!quoteField||!messageField)throw Error('Video Upscaler options are unavailable.');
 resolutionField.classList.add('pv-video-upscale-inline-resolution');
 const outputSettings=controlBody.querySelector('#resolution-control')?.closest('.parameter-grid');
 if(!outputSettings)throw Error('Upscaler output settings row unavailable.');
 outputSettings.after(resolutionField);
 resolutionField.after(quoteField,messageField);
 // The shared editor must never expose the Video Upscaler inputs on other routes.
 resolutionField.hidden=true;quoteField.hidden=true;messageField.hidden=true;
 const preview=panel.querySelector('.pv-video-upscale-preview');
 for(const id of ['pv-video-upscale-source','pv-video-upscale-result','pv-video-upscale-working'])
   canvas.append(document.getElementById(id));
 const stageHead=stageShell.querySelector('.stagehead');
 for(const id of ['pv-video-upscale-original-button','pv-video-upscale-result-button','pv-video-upscale-download'])
   stageHead.append(document.getElementById(id));
 const filePicker=panel.querySelector('#pv-video-upscale-file');
 if(!filePicker)throw Error('Video source picker unavailable.');
 stageShell.append(filePicker);
 panel.hidden=true;
 const introKicker=controlBody.querySelector('.pv-upscale-workspace-intro .pv-upscale-kicker');
 const imageIntroKicker=introKicker?.textContent;
 const heroTitle=originalEmpty.querySelector('.pv-upscale-empty-center h2');
 const heroDescription=originalEmpty.querySelector('.pv-upscale-empty-center p');
 const heroButtonText=originalHero.querySelector('span');
 const heroHint=originalEmpty.querySelector('.pv-upscale-drop-hint');
 const sourceControl=document.querySelector('.pv-upscale-source-control');
 const dropzone=document.getElementById('pv-upscale-dropzone');
 const emptySection=originalEmpty.querySelector('.pv-upscale-empty-drop');
 const sourceUpload=document.getElementById('pv-upscale-source-upload');
 const sourceControlTitle=document.getElementById('pv-upscale-source-upload-title');
 const sourceControlFilename=document.getElementById('pv-upscale-source-filename');
 const sourceControlLabel=sourceControl?.querySelector('.pv-upscale-field-label');
 const originalCopy={title:heroTitle?.textContent,description:heroDescription?.textContent,
   button:heroButtonText?.textContent,hint:heroHint?.textContent,
   sourceTitle:sourceControlTitle?.textContent,sourceFilename:sourceControlFilename?.textContent,
   sourceLabel:sourceControlLabel?.textContent};
 let imageEmptyHidden=originalEmpty.hidden;
 let imagePreviewHidden=imagePreview.hidden;
 let imageSourceReady=app.classList.contains('pv-upscale-source-ready');
 const pick=$('pv-video-upscale-file'),src=$('pv-video-upscale-source'),result=$('pv-video-upscale-result');
 const stage=canvas,blank=originalEmpty,price=$('pv-video-upscale-price');
 const action=$('pv-video-upscale-action'),message=$('pv-video-upscale-message'),res=$('pv-video-upscale-resolution');
 const clear=sharedClear,download=$('pv-video-upscale-download');
 const variants={bytedance:{name:'ByteDance Standard',allowed:['1080p','2k','4k','6k','8k']},
   spicy:{name:'SpicyAPI Video Upscaler',allowed:['720p','1080p','2k','4k'],maxSeconds:60},
   proteus:{name:'Topaz Proteus',maxSeconds:300,allowed:['1080p','4k']},
   starlight:{name:'Topaz Starlight',maxSeconds:300,allowed:['1080p','4k']}};
 let media='image',model='bytedance',file=null,assetId=null,sourceURL=null,resultURL=null,resultDownloadURL=null,quote=null;
 let currentJob=null,loading=false,revision=0,showResult=false,submissionUncertain=false;
 let sourceDuration=0;
 const inputHint=()=>model==='spicy'?'MP4 · 3–60 seconds · up to 90 MB':model==='bytedance'?'MP4 or MOV · up to 20 GB':'MP4 or MOV · up to 5 minutes · 20 GB';
 let lastSyncedMode='image',sourceReady=false,sourceTimer=null,uploadNotice=false;
 const revoke=url=>{if(url?.startsWith('blob:'))URL.revokeObjectURL(url);};
 function placeMessage(){
   // On phones the controls are below the source. Upload feedback must be
   // beside the control just used, without requiring a search or a scroll.
   if(uploadNotice&&media==='video'){
     if(!file&&heroHint)heroHint.after(message);else canvas.append(message);
   }else quoteField.after(message);
 }
 const notice=(s,error=false,upload=false)=>{
   message.textContent=s||'';message.classList.toggle('error',error);
   uploadNotice=!!s&&error&&upload;placeMessage();
 };
 const ready=()=>{const a=access();return !!a.signedIn&&!!(model==='spicy'?a.spicyEnabled:a.falEnabled)&&!!a.generationReady;};
 const spicySourceError=()=>model==='spicy'&&file?(file.type==='video/quicktime'||/\.mov$/i.test(file.name)?'SpicyAPI accepts MP4 only. Choose ByteDance or Topaz for MOV.':file.size>90*1024*1024?'SpicyAPI accepts clips up to 90 MB. Choose another model for this larger video.':sourceReady&&sourceDuration<3?'SpicyAPI requires at least 3 seconds.':sourceReady&&sourceDuration>60?'SpicyAPI accepts up to 60 seconds. Choose another model for longer videos.':''):'';
 const stale=()=>{revision++;quote=null;};
 function sync(){
   const active=app.classList.contains('upscale-studio-active')&&!app.classList.contains('assets-active')&&!app.classList.contains('fashion-studio-active');
   bar.hidden=!active;panel.hidden=true;
   const videoMode=active&&media==='video';
   resolutionField.hidden=!videoMode;quoteField.hidden=!videoMode;messageField.hidden=!videoMode;
   placeMessage();
   app.classList.toggle('video-upscale-active',videoMode);
   app.classList.toggle('video-upscale-has-source',videoMode&&!!file);
   if(lastSyncedMode!==media){
     if(media==='video'){
       imageEmptyHidden=originalEmpty.hidden;
       imagePreviewHidden=imagePreview.hidden;
       imageSourceReady=app.classList.contains('pv-upscale-source-ready');
       imagePreview.hidden=true;
     }else{
       originalEmpty.hidden=imageEmptyHidden;
       imagePreview.hidden=imagePreviewHidden;
       app.classList.toggle('pv-upscale-source-ready',imageSourceReady);
     }
     lastSyncedMode=media;
   }
   if(videoMode){
     // Keep Image's real source and settings mounted, but mark its preview
     // hidden so loaded-photo :has() rules cannot resize the Video canvas.
     imagePreview.hidden=true;
     // Image's loaded-source CSS must not resize the Video editor.
     // Restore the saved class as soon as Image is selected again.
     app.classList.remove('pv-upscale-source-ready');
     if(introKicker)introKicker.textContent='PV LAB / VIDEO ENHANCEMENT';
     heroTitle.textContent='Insert a source video.';
     heroDescription.textContent='Upload a video to begin the upscale process.';
     heroButtonText.textContent='Upload video';
     heroHint.textContent=inputHint();
     originalHero.setAttribute('aria-label','Upload a source video for upscaling');
     dropzone?.setAttribute('aria-label','Drop a source video here or choose an MP4 or MOV file');
     emptySection?.setAttribute('aria-label','Upload a video to upscale');
     sourceUpload?.setAttribute('aria-label',file?'Replace source video for upscaling':'Choose source video for upscaling');
     if(sourceControlLabel)sourceControlLabel.textContent='Source video';
     if(sourceControlTitle)sourceControlTitle.textContent=file?'Replace video':'Choose video';
     if(sourceControlFilename)sourceControlFilename.textContent=file?file.name:inputHint();
     originalEmpty.hidden=!!file||!!resultURL;
   }else{
     if(introKicker)introKicker.textContent=imageIntroKicker;
     heroTitle.textContent=originalCopy.title;
     heroDescription.textContent=originalCopy.description;
     heroButtonText.textContent=originalCopy.button;
     heroHint.textContent=originalCopy.hint;
     originalHero.setAttribute('aria-label','Upload an image to upscale');
     dropzone?.setAttribute('aria-label','Drop a photo here or choose a file to upload');
     emptySection?.setAttribute('aria-label','Upload a photo to upscale');
     sourceUpload?.setAttribute('aria-label','Choose source image for upscaling');
     if(sourceControlLabel)sourceControlLabel.textContent=originalCopy.sourceLabel;
     const imageThumb=document.getElementById('pv-upscale-source-thumb');
     const hasImage=!!imageThumb&&!imageThumb.hidden&&!!imageThumb.getAttribute('src');
     if(sourceControlTitle)sourceControlTitle.textContent=hasImage?'Replace image':'Choose image';
     if(sourceControlFilename)sourceControlFilename.textContent=hasImage?
       (imageThumb.dataset.filename||'Original image')+(imageThumb.dataset.dimensions?' · '+imageThumb.dataset.dimensions:''):
       'PNG, JPEG or WebP · up to 20 MB';
   }
   picker.setAttribute('aria-label',videoMode?'Video upscaling model':'Upscaler model');
   for(const tab of bar.querySelectorAll('[data-video-upscale-tab]')){const yes=tab.dataset.videoUpscaleTab===media;tab.setAttribute('aria-selected',String(yes));tab.tabIndex=yes?0:-1;}
   for(const b of videoCards){b.setAttribute('aria-checked',String(b.dataset.videoUpscaleModel===model));b.disabled=loading;}
   for(const option of res.options)option.disabled=!variants[model].allowed.includes(option.value);
   res.disabled=loading;pick.disabled=loading;
   if(videoMode){clear.disabled=!file||loading;clear.textContent='Clear';}
   src.hidden=!videoMode||!file||showResult;result.hidden=!videoMode||!showResult||!resultURL;
   $('pv-video-upscale-working').hidden=!videoMode||!currentJob||!['submitting','queued','running','saving'].includes(currentJob.status);
   $('pv-video-upscale-original-button').hidden=!videoMode||!resultURL;
   $('pv-video-upscale-result-button').hidden=!videoMode||!resultURL;
   download.hidden=!videoMode||!resultURL;
   $('pv-video-upscale-info').textContent=file?file.name+' · '+(file.size/1048576).toFixed(1)+' MB':'Original media is preserved.';
   if(quote&&quote.expiresAt<=Date.now()){stale();notice('The estimate expired. Review credits again.',true);}
   if(!file){price.textContent='';action.textContent='Upscale';action.disabled=true;}
   else if(!sourceReady){price.textContent='Checking video…';action.textContent='Checking video…';action.disabled=true;}
   else if(spicySourceError()){price.textContent=spicySourceError();action.textContent='Choose a compatible source';action.disabled=true;}
   else if(variants[model].maxSeconds&&sourceDuration>variants[model].maxSeconds){price.textContent='This model cannot accept this longer video. Choose ByteDance instead.';action.textContent='Choose a compatible model';action.disabled=true;}
   else if(!ready()){price.textContent='Generation unavailable.';action.textContent='Provider unavailable';action.disabled=true;}
   else if(loading){action.textContent='Processing…';action.disabled=true;}
   else if(submissionUncertain){price.textContent='The last submission is unconfirmed. Check History before starting another paid job.';action.textContent='Review submission in History';action.disabled=true;}
   else if(currentJob&&['submitting','queued','running','saving','uncertain'].includes(currentJob.status)){price.textContent='See this request in private History.';action.textContent='Processing in History';action.disabled=true;}
   else if(quote){price.textContent=(model==='spicy'?'Credit price: ':'Estimated price: ')+quote.creditCost+' credits · '+quote.settings.duration.toFixed(1)+'s.'+(model==='spicy'?' Provider may temporarily reserve up to 60s; credits use verified length.':' Provider billing may differ.');action.textContent='Confirm & upscale · '+quote.creditCost+' credits';action.disabled=false;}
   else{price.textContent='Review credits before the paid request.';action.textContent='Review credits';action.disabled=false;}
   if(videoMode){
     sharedGenerate.textContent=action.textContent;
     sharedGenerate.disabled=action.disabled;
     if(sourceControlTitle)sourceControlTitle.textContent=file?'Replace video':'Choose video';
     if(sourceControlFilename)sourceControlFilename.textContent=file?file.name:inputHint();
   }
 }
 function changeTab(name){if(!['image','video'].includes(name)||media===name||loading)return;media=name;sync();onModeChange?.();}
 for(const tab of bar.querySelectorAll('[data-video-upscale-tab]'))tab.addEventListener('click',()=>changeTab(tab.dataset.videoUpscaleTab));
 function resetSource(){
   clearTimeout(sourceTimer);sourceTimer=null;sourceReady=false;sourceDuration=0;
   src.onloadedmetadata=null;src.onerror=null;
   stale();revoke(sourceURL);revoke(resultURL);sourceURL=null;resultURL=null;resultDownloadURL=null;file=null;assetId=null;currentJob=null;showResult=false;submissionUncertain=false;
   for(const video of [src,result]){video.pause();video.removeAttribute('src');video.load();}
 }
 function chooseFile(candidate,id=null){
   if(!candidate||candidate.size<128)
     throw Error('This file is empty or incomplete. Choose an MP4 or MOV video.');
   if(!['video/mp4','video/quicktime'].includes(candidate.type)&&!/\.(mp4|mov)$/i.test(candidate.name))
     throw Error('This format is not supported. Choose an MP4 or MOV up to 20 GB.');
   if(candidate.size>VIDEO_UPSCALE_MAX_BYTES)
     throw Error('This video exceeds the 20 GB private archive capacity.');
   resetSource();notice('Checking video…');file=candidate;assetId=id;media='video';
   const rejectSource=text=>{
     if(file!==candidate)return;
     // A later playback error must not clear a submitted job or its
     // uncertain-response lock. Only unsubmitted source validation resets.
     if(loading||submissionUncertain||currentJob){
       notice(text+' Check History for any submitted request.',true,true);return;
     }
     resetSource();notice(text,true,true);sync();
   };
   src.onloadedmetadata=()=>{
     if(file!==candidate)return;
     clearTimeout(sourceTimer);sourceTimer=null;
     if(!Number.isFinite(src.duration)||src.duration<0.5){
       rejectSource('Choose a video at least 0.5 seconds long.');return;
     }
     if(!src.videoWidth||!src.videoHeight){
       rejectSource('No readable video track. Export as a standard MP4 (H.264) and choose it again.');return;
     }
     sourceDuration=src.duration;sourceReady=true;notice('');sync();
   };
   // A valid camera MOV may use HEVC, which not every browser can preview.
   // Read local container metadata instead; the server independently rechecks
   // the original bytes before it prices anything. Never upload automatically.
   const previewUnavailable=async()=>{
     if(file!==candidate)return;
     if(loading||submissionUncertain||currentJob){rejectSource('Video preview unavailable.');return;}
     clearTimeout(sourceTimer);sourceTimer=null;sourceReady=false;
     try{
       const metadata=await inspectUpscaleVideoRanges(candidate.size,async(offset,length)=>candidate.slice(offset,offset+length).arrayBuffer());
       if(file!==candidate)return;
       sourceDuration=metadata.duration;sourceReady=true;notice('This browser cannot preview this video. You can still review credits and upscale the original.');sync();
     }catch(error){rejectSource('This video could not be read. '+error.message);}
   };
   src.onerror=()=>{void previewUnavailable();};
   sourceTimer=setTimeout(()=>{void previewUnavailable();},15000);
   sourceURL=URL.createObjectURL(candidate);src.src=sourceURL;
   sync();
 }
 const choose=()=>{if(!loading)pick.click();};
 $('pv-video-upscale-choose').onclick=choose;
 pick.onchange=()=>{const f=pick.files?.[0];pick.value='';if(!f)return;try{chooseFile(f);onModeChange?.();}catch(e){notice(e.message,true,true);}};
 for(const b of videoCards)b.onclick=()=>{
   if(loading||model===b.dataset.videoUpscaleModel)return;
   model=b.dataset.videoUpscaleModel;if(!variants[model].allowed.includes(res.value))res.value='1080p';stale();notice('');sync();
 };
 res.onchange=()=>{stale();notice('');sync();};
 clear.addEventListener('click',event=>{
   if(media!=='video'||!app.classList.contains('upscale-studio-active'))return;
   event.preventDefault();event.stopImmediatePropagation();
   if(loading)return;resetSource();notice('');sync();
 },true);
 for(const target of [stage,sourceUpload].filter(Boolean)){
 target.addEventListener('dragover',e=>{
   if(media!=='video'||!app.classList.contains('upscale-studio-active'))return;
   e.preventDefault();e.stopImmediatePropagation();
   if(e.dataTransfer?.types?.includes('Files')&&!loading)target.classList.add('dragging');
 },true);
 target.addEventListener('dragleave',()=>target.classList.remove('dragging'),true);
 target.addEventListener('drop',e=>{
   if(media!=='video'||!app.classList.contains('upscale-studio-active'))return;
   e.preventDefault();e.stopImmediatePropagation();target.classList.remove('dragging');
   if(loading||!e.dataTransfer?.files?.length)return;
   try{chooseFile(e.dataTransfer.files[0]);onModeChange?.();}catch(error){notice(error.message,true,true);}
 },true);
 }
 // The existing Upscale button remains the only action in both modes.
 // Capture before the Image handler so a Video click can never submit an
 // Image quote using the wrong media type.
 sharedGenerate.addEventListener('click',event=>{
   if(media!=='video'||!app.classList.contains('upscale-studio-active'))return;
   event.preventDefault();event.stopImmediatePropagation();
   if(!action.disabled)void action.onclick();
 },true);
 const routePicker=event=>{
   if(media!=='video'||!app.classList.contains('upscale-studio-active'))return;
   event.preventDefault();event.stopImmediatePropagation();choose();
 };
 originalHero.addEventListener('click',routePicker,true);
 document.getElementById('pv-upscale-source-upload')?.addEventListener('click',routePicker,true);
 document.getElementById('pv-upscale-dropzone')?.addEventListener('click',event=>{
   if(media!=='video'||!app.classList.contains('upscale-studio-active'))return;
   if(event.target.closest('button'))return;
   routePicker(event);
 },true);
 action.onclick=async()=>{
   if(!file){choose();return;}if(loading||!ready()||!sourceReady)return;
   const token=revision,original=file,sessionEpoch=access().sessionEpoch;loading=true;sync();
   try{
     if(!quote){
       if(spicySourceError())throw Error(spicySourceError());
       if(variants[model].maxSeconds&&sourceDuration>variants[model].maxSeconds)throw Error('This model cannot accept this video length.');
       notice('Checking source and credit estimate…');
       if(!assetId){
         const uploaded=await uploadUpscaleVideo(original,api,percent=>notice('Uploading video · '+percent+'%'));
         if(token!==revision||file!==original)throw Error('Source changed during upload.');
         assetId=uploaded.id;
       }
       const q=await api('/api/quotes',{method:'POST',body:{sourceId:assetId,settings:{type:'video',engine:'video-upscale',mode:'upscale',videoUpscaleEngine:model,resolution:res.value}}});
       if(token!==revision||file!==original)throw Error('Source or settings changed during quote.');
       if(!q?.id||q.provider!==(model==='spicy'?'SpicyAPI':'fal.ai')||q.settings?.engine!=='video-upscale'||q.settings.videoUpscaleEngine!==model||
           q.settings.resolution!==res.value||!Number.isSafeInteger(q.creditCost)||q.creditCost<1||
           !Number.isFinite(q.expiresAt)||q.expiresAt<=Date.now()||q.priceIsEstimate!==(model!=='spicy')||q.requiresPriceReview!==true)
         throw Error('No valid bound upscaling price. No job submitted.');
       quote=q;notice('Credits checked. Confirm to start one paid enhancement.');
     }else{
       const approved=quote;quote=null;
       await waitForGenerationWindow({kind:'Video upscale',current:()=>revision===token&&file===original&&access().signedIn&&access().sessionEpoch===sessionEpoch});
       if(Date.now()>=approved.expiresAt)throw Error('The upscale quote expired before submission. Nothing charged.');
       submissionUncertain=true;notice('Submitting the confirmed job…');
       const submitted=await api('/api/jobs',{method:'POST',body:{quoteId:approved.id,confirm:true}});
       if(!submitted?.job)throw Error('Submission acknowledgement missing. Check History before retrying.');
       submissionUncertain=false;currentJob=submitted.job;onJob?.(currentJob);
       notice(currentJob.status==='uncertain'?'Status uncertain. Check the provider in History before retrying.':'Enhancement queued in History.',currentJob.status==='uncertain');
     }
   }catch(error){if(token===revision){if(isPreSubmitCancelled(error))notice(error.message);else notice(submissionUncertain?'Submission response unconfirmed. Check History before starting another job. '+(error.message||''):error.message||'Upscaling could not be started.',true);if(/expired/i.test(error.message||''))quote=null;}}
   finally{loading=false;sync();}
 };
 function viewOriginal(){showResult=false;result.pause();sync();}
 function viewResult(){if(!resultURL)return;showResult=true;src.pause();sync();}
 $('pv-video-upscale-original-button').onclick=viewOriginal;
 $('pv-video-upscale-result-button').onclick=viewResult;
 download.onclick=()=>{if(!resultURL)return;const a=document.createElement('a');a.href=resultDownloadURL||resultURL;a.download='pv-lab-upscaled-'+(currentJob?.id||'video')+'.mp4';document.body.append(a);a.click();a.remove();};
 async function storedSource(id,settings){
   const sourceRevision=revision;
   const link=await api('/api/assets/'+id+'/video-url');
   if(sourceRevision!==revision)throw Error('Source changed while opening History.');
   if(!link?.url||!['video/mp4','video/quicktime'].includes(link.mime)||!link.bytes)throw Error('Saved source is unavailable.');
   resetSource();media='video';assetId=id;file={name:link.filename,size:link.bytes,type:link.mime};
   sourceDuration=Number(settings.duration)||0;sourceReady=true;sourceURL=link.url;src.src=sourceURL;notice('');sync();
 }
 async function openJob(job){
   if(job?.settings?.engine!=='video-upscale'||job.status!=='completed'||!job.outputId)throw Error('Choose a completed video upscale result.');
   if(job.sourceId&&assetId!==job.sourceId)await storedSource(job.sourceId,job.settings);
   const token=++revision;media='video';currentJob=job;quote=null;sync();
   const link=await api('/api/assets/'+job.outputId+'/video-url');
   if(token!==revision)return;
   if(link.mime!=='video/mp4'||!link.bytes||!link.url)throw Error('Saved result is not an MP4.');
   revoke(resultURL);resultURL=link.url;resultDownloadURL=link.downloadUrl;result.src=resultURL;showResult=true;sync();
 }
 async function restore(job){
   if(job?.settings?.engine!=='video-upscale'||!job.sourceId)throw Error('No original video available for reuse.');
   model=variants[job.settings.videoUpscaleEngine]?job.settings.videoUpscaleEngine:'bytedance';
   res.value=variants[model].allowed.includes(job.settings.resolution)?job.settings.resolution:'1080p';
   await storedSource(job.sourceId,job.settings);onModeChange?.();
 }

 return {mode:()=>media,sync,openJob,restore,
   onJob(job){
     if(!job||job.id!==currentJob?.id)return;currentJob=job;
     if(job.status==='completed'&&job.outputId&&!resultURL&&media==='video')void openJob(job).catch(e=>notice('Saved in History. '+e.message,true));
     else if(job.status==='failed')notice(job.error||'Video upscaling failed. View History.',true);
     sync();
   },
   reset(){resetSource();media='image';sync();}
 };
}

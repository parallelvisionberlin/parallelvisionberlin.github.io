/* ALTER's full-size viewer. History previews own their URLs independently of the editor. */
const $=id=>document.getElementById(id);
const result=$('beauty-result'),resultImage=$('beauty-result-image'),open=$('beauty-zoom-open');
const dialog=$('beauty-zoom-dialog'),image=$('beauty-zoom-image'),stage=$('beauty-zoom-stage');
const inputDownload=$('beauty-download'),modalDownload=$('beauty-zoom-download');
const zoomIn=$('beauty-zoom-in'),zoomOut=$('beauty-zoom-out'),fit=$('beauty-zoom-fit'),levelText=$('beauty-zoom-level');
const compare=$('beauty-zoom-compare'),notice=$('beauty-zoom-status');
const levels=[0,1,1.5,2,3];
let level=0,view=null;

function applyZoom(){
 if(!dialog.open||!image.naturalWidth||!image.naturalHeight)return;
 // Fit uses the stage's CSS bounds from the first paint, including fractional pixels.
 stage.classList.toggle('is-zoomed',level>0);
 image.style.width=level===0?'auto':Math.round(image.naturalWidth*levels[level])+'px';
 levelText.textContent=level===0?'Fit':Math.round(levels[level]*100)+'%';
 zoomOut.disabled=level===0;zoomIn.disabled=level===levels.length-1;
 if(level===0)return;
 requestAnimationFrame(()=>{
  if(!dialog.open||level===0)return;
  stage.scrollLeft=Math.max(0,(stage.scrollWidth-stage.clientWidth)/2);
  stage.scrollTop=Math.max(0,(stage.scrollHeight-stage.clientHeight)/2);
 });
}
function setLevel(value){level=Math.max(0,Math.min(levels.length-1,value));applyZoom();}
function message(text=''){notice.textContent=text;notice.hidden=!text;}
function clearPreview(){
 stage.classList.remove('is-zoomed');
 image.removeAttribute('src');image.style.removeProperty('width');
 modalDownload.removeAttribute('href');modalDownload.removeAttribute('download');modalDownload.hidden=true;
 for(const url of view?.urls||[])URL.revokeObjectURL(url);
 view=null;
 compare.hidden=true;compare.disabled=false;compare.textContent='Show original';
 level=0;levelText.textContent='Fit';zoomOut.disabled=true;zoomIn.disabled=true;
 message();
}
export function closeResultViewer(){
 if(dialog.open)dialog.close();
 finishPreview();
}
function finishPreview(){
 const trigger=view?.trigger;
 clearPreview();
 if(!trigger)return;
 if(trigger.isConnected&&!trigger.disabled)trigger.focus({preventScroll:true});
 else if(trigger.dataset.resultId){
  // Polling may have replaced the history row while the preview was open.
  const refreshed=$('beauty-history').querySelector('[data-result-id="'+CSS.escape(trigger.dataset.resultId)+'"]');
  (refreshed||$('beauty-refresh')).focus({preventScroll:true});
 }
}
function beginPreview(trigger,loadOriginal=null){
 clearPreview();
 // Reserve the final toolbar layout before showModal, including on narrow phones.
 modalDownload.hidden=false;
 compare.hidden=!loadOriginal;compare.disabled=true;
 view={trigger,urls:[],loadOriginal};
 dialog.showModal();
 return view;
}
function current(entry){return dialog.open&&view===entry;}
function displayOutput(url,filename){
 view.output=url;
 image.alt='Generated ALTER result at selectable zoom';image.src=url;
 modalDownload.href=url;modalDownload.download=filename;modalDownload.hidden=false;
}
export async function openSavedResult({trigger,loadOutput,filename,loadOriginal}){
 const entry=beginPreview(trigger,loadOriginal);
 message('Loading image…');
 try{
  const blob=await loadOutput();
  if(!current(entry))return;
  const url=URL.createObjectURL(blob);
  entry.urls.push(url);
  displayOutput(url,filename(blob));
  await image.decode();
  if(!current(entry))return;
  message();
  compare.disabled=!loadOriginal;
  applyZoom();
 }catch{
  if(current(entry)){
   image.removeAttribute('src');modalDownload.removeAttribute('href');
   message('This image could not be opened. Close the viewer and try again.');
  }
 }
}
open.addEventListener('click',()=>{
 if(result.hidden||!resultImage.getAttribute('src')||!inputDownload.getAttribute('href'))return;
 beginPreview(open);
 displayOutput(resultImage.src,inputDownload.download);
});
image.addEventListener('load',applyZoom);
image.addEventListener('error',()=>{
 if(view?.trigger===open&&image.getAttribute('src')===view.output)closeResultViewer();
});
compare.addEventListener('click',async()=>{
 const entry=view;
 if(!entry?.loadOriginal||compare.disabled)return;
 if(image.src===entry.original){
  image.alt='Generated ALTER result at selectable zoom';image.src=entry.output;compare.textContent='Show original';
  return;
 }
 compare.disabled=true;
 try{
  if(!entry.original){
   message('Loading original…');
   const blob=await entry.loadOriginal();
   if(!current(entry))return;
   entry.original=URL.createObjectURL(blob);entry.urls.push(entry.original);
   const original=new Image();original.src=entry.original;await original.decode();
   if(!current(entry))return;
  }
  message();
  image.alt='Original photograph';image.src=entry.original;compare.textContent='Show result';
 }catch{
  if(current(entry)){compare.hidden=true;message('The original photograph is unavailable.');}
 }finally{
  if(current(entry))compare.disabled=false;
 }
});
zoomIn.addEventListener('click',()=>setLevel(level+1));
zoomOut.addEventListener('click',()=>setLevel(level-1));
fit.addEventListener('click',()=>setLevel(0));
$('beauty-zoom-close').addEventListener('click',closeResultViewer);
dialog.addEventListener('click',event=>{if(event.target===dialog)closeResultViewer();});
dialog.addEventListener('keydown',event=>{
 if(event.target instanceof HTMLButtonElement&&(event.key===' '||event.key==='Enter'))return;
 if(event.key==='+'||event.key==='='){event.preventDefault();setLevel(level+1);}
 if(event.key==='-'){event.preventDefault();setLevel(level-1);}
 if(event.key==='0'){event.preventDefault();setLevel(0);}
});
dialog.addEventListener('close',()=>{if(!dialog.open&&view)finishPreview();});
// Only the foreground result borrows its URL from the editor.
function keepCurrent(){
 if(view?.trigger===open&&(result.hidden||resultImage.getAttribute('src')!==view.output))closeResultViewer();
}
new MutationObserver(keepCurrent).observe(result,{attributes:true,attributeFilter:['hidden']});
new MutationObserver(keepCurrent).observe(resultImage,{attributes:true,attributeFilter:['src']});
window.addEventListener('resize',applyZoom);

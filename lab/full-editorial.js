import {watchCharacterLibrary} from './character-library-events.js?v=20261203-1';
import {openLabSignIn} from './auth-google.js?v=20261117-pv-google1';
// Browser-only casting presentation; native app keeps its existing layout.
if(!window.__PV_LAB_NATIVE__)document.body.classList.add('editorial-web');
import {takeModelPhotos} from './editorial-model-handoff.js?v=20261102-eight-photos1';
import {resolveEditorialWorld,nextEditorialStep,previousEditorialStep} from './editorial-world-presets.js?v=20261111-chrome-desert1';
import {createEditorialWardrobe} from './editorial-wardrobe-ui.js?v=20261205-1';
import {platformLocation} from './visuals/editorial-directions/platform/catalog.js?v=20261204-1';
import {loadLabAccount} from './native-account.js?v=20261014-native-photo-picker1';
import {createSessionRequest} from './session-request.js?v=20261015-canonical-studio1';

const API='https://parallel-vision-lab.parallelvision.workers.dev';
const $=id=>document.getElementById(id);
const request=createSessionRequest({baseUrl:API,getSession:()=>clerk?.session});
const activeStates=new Set(['submitting','queued','running','saving']);
const mockupUrl='https://d2ol7oe51mr4n9.cloudfront.net/user_36QWljeNVgnwNMkZtgtVQjVUBoW/d6c51742-8079-4412-a063-25ed134cec95.png';
const sceneAtlas='./visuals/editorial-directions/environment-material-atlas-20261105.jpg';
const directionSets={
 moods:[
 {id:'studio',name:'Studio Fashion',image:'./mood-previews/hd/fashion-editorial-20261011.jpg',prompt:'A restrained studio fashion editorial, sculptural tailoring, believable materials, precise photographic lighting.'},
 {id:'hongkong',name:'Hong Kong Nights',image:'./mood-references/hong-kong-nights/supervalu.jpg',prompt:'Moody nocturnal city atmosphere, wet natural reflections, deep shadows, restrained cinematic halation, no neon clichés.'},
 {id:'industrial',name:'Industrial',image:'./visuals/fashion-replace/hero-model-oct24.jpg',prompt:'Industrial concrete architecture, dark editorial contrast, real atmospheric depth, textured surfaces and cinematic photography.'},
 {id:'sumi',name:'Japanese Sumi-e',image:'./mood-previews/hd/japanese-sumi-e-20261011.jpg',prompt:'Minimal ink wash influence, Yohji Yamamoto-inspired draping, neutral washi texture, realism with generous negative space.'},
 {id:'dreamblur',name:'Dream Blur',image:'./mood-previews/dream-blur-cover-20261024.webp',prompt:'Soft natural lens diffusion and gentle halation with believable faces and tactile analogue detail.'},
 {id:'fisheye',name:'Fish Eye 2000',image:'./mood-references/fisheye-2000/01-analog-daylight.webp',prompt:'Optical fisheye lens, direct flash, grounded early-2000s street fashion styling, realistic skin and materials.'}
 ],
 location:[
 {id:'industrial-room',name:'Industrial interior',image:'./visuals/fashion-replace/hero-model-oct24.jpg',prompt:'Concrete loft interior, weathered structural surfaces and natural urban light.'},
 {id:'night-street',name:'Night street',image:'./mood-previews/hd/90s-cinema-clean-final-20261011.jpg',prompt:'Night street with practical ambient lighting, reflective asphalt and natural perspective.'},
 {id:'studio-wall',name:'Studio set',image:'./visuals/studio-tools/image-ivory-suit.webp',prompt:'Neutral fashion studio, architectural shadows, purposeful controlled lighting.'}
 ],
 material:[
 {id:'leather',name:'Black leather',image:sceneAtlas,atlasFrame:6,prompt:'Tactile genuine leather, hand-stitched details, naturally creasing fabric.'},
 {id:'chrome',name:'Chrome & glass',image:'./visuals/studio-tools/video-liquid-dress.webp',prompt:'Physically plausible sculptural chrome and translucent glass integrated into real fashion.'},
 {id:'tailoring',name:'Tailoring',image:sceneAtlas,atlasFrame:7,prompt:'Architectural tailoring, precise seams, weighty fabric draping.'}
 ]
};
directionSets.location=[
 {id:'studio-set',name:'Studio',image:sceneAtlas,atlasFrame:0,prompt:'Fashion studio, controlled natural-light set, neutral architecture and believable shadows.'},
 {id:'brutalist',name:'Brutalist',image:sceneAtlas,atlasFrame:1,prompt:'Monumental concrete architecture, real spatial depth, weathered surfaces and directional light.'},
 platformLocation,
 {id:'desert',name:'Desert',image:sceneAtlas,atlasFrame:2,prompt:'Natural desert terrain, sculptural architectural intervention, warm dust and photographic sunlight.'},
 {id:'industrial-interior',name:'Interior',image:sceneAtlas,atlasFrame:3,prompt:'Industrial interior with plausible structural concrete, quiet shadows and real atmospheric scale.'},
 {id:'abstract-space',name:'Abstract',image:sceneAtlas,atlasFrame:4,prompt:'Minimal abstract installation of tangible sculptural materials in a grounded photographic environment.'},
 {id:'urban',name:'Urban',image:sceneAtlas,atlasFrame:5,prompt:'Contemporary urban environment with natural perspective, lived-in details and credible architectural light.'}
];
const curatedWorld=resolveEditorialWorld(location.search);
const featuredScenery=new WeakSet();
let platformCampaign=null;
let worldLoadPromise=null,worldLoadError=null,worldLoadVersion=0;
if(curatedWorld)document.body.classList.add('editorial-world-active');
function applyWorldDefaults(){
 if(!curatedWorld)return;
 selectedDirections.location='desert';
 $('editorial-time').value='golden';
 $('editorial-palette').value='warm';
 $('editorial-atmosphere').value='cinematic';
}
let clerk=null,profile=null,sessionKey='',epoch=0,step=0,directionTab='location',selectedDirections={location:null,moods:null,material:null};
let chosenCount=4,chosenRatio='3:4',castComposition='mixed',quote=null,quoteBusy=false,quoteError=false,quoteTimer=null,quoteExpiryTimer=null,submitting=false,uncertain=false,pollTimeout=null;
let files={model:[],location:[]},savedRefs={model:[],location:[]},uploaded=new Map(),results=[],targetCount=4,activeJobs=[],revision=0,progressBatchStart=0,progressBatchSize=4;
const objectUrls=new Map(),sampleFiles=new Map(),savedCharacterThumbnails=new Map();
const MAX_EDITORIAL_CHARACTERS=4;
let castLimitNoticeTimer=null;
let castLimitNoticeFrame=null;
let modelGroups=[],modelGroupSerial=0,modelUploadTarget=null,charactersLoadSequence=0;
let activeWardrobeId=null,wardrobeUploadTarget=null,uploadLookSerial=0;
const uploadedLooks=new Map();
const catalogFiles=new Map();
const originalWardrobe={id:'original',name:'Original outfit',original:true,refs:[]};
function activeWardrobeGroup(){
 return findModelGroup(activeWardrobeId)||(modelGroups.length===1?modelGroups[0]:null);
}
function wardrobeTarget(groupId){
 const group=groupId?findModelGroup(groupId):activeWardrobeGroup();
 if(!group)status('Choose the character you want to style.',true);
 return group;
}
function sourceKey(ref){return ref.catalog?.image||ref.file||ref.id}
function wardrobeRefs(groups=modelGroups){
 const unique=new Map();
 for(const group of groups)for(const ref of group.wardrobe?.refs||[])unique.set(sourceKey(ref),ref);
 return [...unique.values()];
}
function wardrobeImage(look){
 const ref=look?.refs[0];
 return ref?.catalog?.image||(ref?.file?preview(ref.file):ref?.url)||null;
}
function releaseWardrobe(look){
 const live=new Set([...wardrobeRefs(),...[...uploadedLooks.values()].flatMap(item=>item.refs)]);
 for(const ref of look?.refs||[]){
  if(live.has(ref))continue;
  if(ref.file)pruneFile(ref.file);
  if(ref.url)URL.revokeObjectURL(ref.url);
 }
}
function missingWardrobe(){return modelGroups.find(group=>!group.wardrobe)}
function renderWardrobe(){
 if(!findModelGroup(activeWardrobeId))activeWardrobeId=null;
 const active=activeWardrobeGroup(),locked=submitting||uncertain;
 const input=$('styling-direction'),description=active?.wardrobe?.description||'';
 if(input.value!==description)input.value=description;
 input.disabled=locked||!active;
 $('add-outfits').disabled=locked||!active;
 const uploads=[...uploadedLooks.values()].map(look=>({id:look.id,name:look.name,thumbnail:wardrobeImage(look)}));
 wardrobeUI.render({activeCharacterId:active?.id||null,locked,uploads,characters:modelGroups.map(group=>{
  const look=group.wardrobe;
  return {id:group.id,name:group.name,thumbnail:groupCover(group),look:look?{
   id:look.id,name:look.name,original:Boolean(look.original),thumbnail:wardrobeImage(look),description:look.description||''
  }:null};
 })});
 if(step===2)$('step-next').disabled=locked||Boolean(missingWardrobe());
}
function selectWardrobeCharacter(id){
 if(submitting||uncertain||!findModelGroup(id))return;
 activeWardrobeId=id;status('');renderWardrobe();renderStylingFooter();
}
function setWardrobe(id,look){
 if(submitting||uncertain)return false;
 const group=wardrobeTarget(id);if(!group)return false;
 const previous=group.wardrobe;
 group.wardrobe=look;
 if(totalReferences()>10){
  group.wardrobe=previous;
  status('This look would exceed ten photographs in one shot. Remove a reference or choose solo compositions.',true);
  return false;
 }
 releaseWardrobe(previous);invalidateQuote();renderWardrobe();renderStylingFooter();updateSeriesSummary();status('');return true;
}
function describeWardrobe(){
 const group=wardrobeTarget();if(!group||submitting||uncertain)return;
 const description=$('styling-direction').value;
 let look=group.wardrobe;
 if(!look||look.id==='described')look=description.trim()?{id:'described',name:'Described look',refs:[]}:null;
 if(look)look={...look,description};
 setWardrobe(group.id,look);
}
function requestOutfitUpload(){
 if(submitting||uncertain)return;
 const target=wardrobeTarget();if(!target)return;
 wardrobeUploadTarget=target.id;$('outfit-files').click();
}
function assignWardrobeUpload(list,id){
 const group=wardrobeTarget(id);if(!group||submitting||uncertain)return;
 const batch=Array.from(list||[]);
 if(!batch.length)return;
 if(batch.length>3||batch.some(file=>!['image/jpeg','image/png','image/webp'].includes(file.type)||!file.size||file.size>20*1024*1024)){
  status('Select up to three JPG, PNG or WebP photographs under 20 MB each for this look.',true);return;
 }
 const name=batch[0].name.replace(/\.[^.]+$/,'')+(batch.length>1?' + '+(batch.length-1):'');
 const look={id:'upload-'+(++uploadLookSerial),name,refs:batch.map(file=>({file}))};
 uploadedLooks.set(look.id,look);
 if(!setWardrobe(group.id,look))uploadedLooks.delete(look.id);
}
const wardrobeUI=createEditorialWardrobe({
 selectLook(look,id){
  const name=look.title.toLowerCase().replace(/\b[a-z]/g,letter=>letter.toUpperCase());
  setWardrobe(id,{id:look.id,name,refs:[{catalog:look}]});
 },
 selectUpload(lookId,id){const look=uploadedLooks.get(lookId);if(look)setWardrobe(id,look)},
 keepOriginal(id){setWardrobe(id,originalWardrobe)},
 clearLook(id){setWardrobe(id,null)},
 setActiveCharacter:selectWardrobeCharacter
});
const nameFor = (file)=>file?.name?.slice(0,120)||'Reference';
function effectiveCastMode(){return modelGroups.length>1?'cast':'one';}
// The approved portraits need different focal points in very wide Composition
// previews. This never changes the actual identity image or generation input.
const compositionFaceFocals={
 'slate-cast-20261111.jpg':{group:24,solo:24},
 'cobalt-cast-20261111.jpg':{group:6,solo:6},
 'pearl-cast-20261111.jpg':{group:10,solo:15},
 'acid-cast-20261111.jpg':{group:2,solo:5},
 'blossom-cast-20261111.jpg':{group:6,solo:4},
 'plum-cast03.webp':{group:12,solo:12},
 'bronze-cast03.webp':{group:7,solo:4},
 'copper-inertia.webp':{group:8,solo:5},
 'ivory-cast03.webp':{group:10,solo:9},
 'night-cast03.webp':{group:5,solo:3}
};
function compositionPortraitFraming(group,kind){
 if(!group)return {fit:'cover',focus:'28%'};
 const sample=[...sampleFiles].find(([,file])=>group.files.includes(file))?.[0];
 const imageName=sample?.dataset.sampleSrc?.split('/').pop();
 const preset=compositionFaceFocals[imageName];
 // Do not guess a crop for an unfamiliar user upload or private character.
 return preset?{fit:'cover',focus:(kind==='alternating'?preset.solo:preset.group)+'%'}:
  {fit:'contain',focus:'50%'};
}
function renderCastingControls(){
 const count=modelGroups.length,ready=count>=2;
 const region=$('editorial-casting-controls'),wasHidden=region.hidden;
 region.hidden=step!==1;
 region.dataset.castState=count===0?'empty':count===1?'solo':'group';
 region.classList.toggle('is-awaiting-cast',!ready);
 const covers=modelGroups.map(groupCover).filter(Boolean);
 for(const button of document.querySelectorAll('[data-cast-composition]')){
  const kind=button.dataset.castComposition;
  const active=count===1?kind==='alternating':ready&&kind===castComposition;
  button.disabled=!ready;
  button.classList.toggle('is-selected',active);
  button.setAttribute('aria-pressed',String(active));
  button.setAttribute('aria-disabled',String(!ready));
  // Restore example photographs after clearing a cast, not revoked private blob URLs.
  const images=button.querySelectorAll('.editorial-composition-art img');
  const photos=kind==='alternating'?covers.slice(0,1):covers.slice(0,2);
  images.forEach((img,i)=>{
   if(!img.dataset.originalSrc)img.dataset.originalSrc=img.getAttribute('src')||'';
   const next=count===0?img.dataset.originalSrc:(photos[i]||covers[0]||img.dataset.originalSrc);
   if(next&&img.getAttribute('src')!==next)img.src=next;
   const group=count?modelGroups[kind==='alternating'?0:Math.min(i,modelGroups.length-1)]:null;
   const frame=compositionPortraitFraming(group,kind);
   img.style.setProperty('--composition-portrait-focus',frame.focus);
   img.style.setProperty('--composition-portrait-fit',frame.fit);
  });
 }
 $('editorial-cast-summary').textContent=count===0?'Select a model to begin. Composition options become available when you select two or more.':
  count===1?'One model selected. Solo only is automatic. Add another model to choose group compositions.':
  count+' models selected · '+({mixed:'Solo + group',alternating:'Solo only',together:'Group only'}[castComposition]);
 if(step===1)$('step-next').disabled=count===0;
 // Solo Only is the second card: make that selected state visible on phones.
 const scrollKey=region.dataset.castState+(ready?'/'+castComposition:'');
 if(step===1&&(wasHidden||region.dataset.scrollKey!==scrollKey)){
  region.dataset.scrollKey=scrollKey;
  requestAnimationFrame(()=>{
   if(step!==1||innerWidth>800)return;
   const track=$('editorial-composition-choices');
   const chosen=count===1?'alternating':ready?castComposition:'mixed';
   const item=track?.querySelector('[data-cast-composition="'+chosen+'"]');
   if(!track||!item||track.clientWidth===0)return;
   const left=item.getBoundingClientRect().left-track.getBoundingClientRect().left+track.scrollLeft;
   track.scrollTo({left:Math.max(0,left),behavior:'instant'});
  });
 }
}
function renderIdentityFooter(){
 const footer=$('editorial-footer-cast'),selection=$('editorial-cast-selection');
 const actionDock=$('step-footer'),composition=$('editorial-casting-controls');
 const workspace=$('panel-model').querySelector('.atelier-workspace');
 // Dismiss a stale cast-limit notice when a slot opens or Identity is left.
 const limitNotice=selection.querySelector('.editorial-cast-limit-toast');
 if(limitNotice&&(step!==1||modelGroups.length<MAX_EDITORIAL_CHARACTERS)){
  clearTimeout(castLimitNoticeTimer);
  if(castLimitNoticeFrame!==null){cancelAnimationFrame(castLimitNoticeFrame);castLimitNoticeFrame=null}
  limitNotice.classList.remove('is-visible');
  limitNotice.setAttribute('aria-hidden','true');
 }
 footer.hidden=step!==1;
 // Composition follows the selection dock, matching the approved editorial reference.
 // Move back to its original panel when leaving Identity so other steps never expose it.
 if(step===1){
  if(composition.previousElementSibling!==actionDock)actionDock.after(composition);
 }else if(composition.parentElement!==workspace){workspace.append(composition)}
 renderCastingControls();
 if(footer.hidden)return;
 if(selection.parentElement!==footer)footer.prepend(selection);
 let add=footer.querySelector('.editorial-footer-add');
 if(!add){
  add=document.createElement('button');add.type='button';add.className='editorial-footer-add';
  add.textContent='+';add.setAttribute('aria-label','Add another model');
  add.addEventListener('click',()=>openModelPicker());
  footer.append(add);
 }
 add.hidden=modelGroups.length===0||modelGroups.length>=MAX_EDITORIAL_CHARACTERS;
 add.disabled=submitting||files.model.length+savedRefs.model.length>=8;
}
// Styling shares Identity's compact selection / Continue dock. On desktop the
// same footer moves immediately below the outfits; on phone preserve the
// existing responsive footer placement without overlaying the image rail.
function renderStylingFooter(){
 const active=step===2,dock=$('editorial-footer-styling');
 $('wardrobe-controls').hidden=!active;
 const footer=$('step-footer'),thumbs=$('outfit-thumbs');
 const staging=$('styling-selection-home'),holder=$('styling-selected-thumbs');
 const total=modelGroups.filter(group=>group.wardrobe).length;
 // Keep the phone's existing form/footer placement. This change is the
 // owner-approved desktop Identity layout, not a mobile workflow redesign.
 const desktop=matchMedia('(min-width:801px)').matches;
 const referenceMode=!['upload','describe'].includes($('panel-style').dataset.styleMode);
 const compact=active&&desktop&&referenceMode;
 const worldSummary=$('direction-summary'),worldControls=$('panel-mood').querySelector('.world-controls');
 const worldCompact=step===3&&desktop;
 if(!worldCompact&&worldSummary.parentElement===footer)worldControls.before(worldSummary);
 dock.hidden=!compact;
 if(!compact){
  if(thumbs.parentElement!==staging)staging.append(thumbs);
  if(worldCompact){
   if(footer.nextElementSibling!==worldControls)worldControls.before(footer);
   if(worldSummary.parentElement!==footer)footer.insertBefore(worldSummary,$('step-next'));
   return;
  }
  if(footer.parentElement!==document.querySelector('.flow-main')){
   document.querySelector('.flow-main').insertBefore(footer,$('editorial-status'));
  }
  return;
 }
 if(desktop){
  const note=$('panel-style').querySelector('.atelier-reference-note');
  if(footer.parentElement!==note.parentElement||footer.nextElementSibling!==note){
   note.before(footer);
  }
 }else if(footer.parentElement!==document.querySelector('.flow-main')){
  document.querySelector('.flow-main').insertBefore(footer,$('editorial-status'));
 }
 if(thumbs.parentElement!==holder)holder.append(thumbs);
 $('styling-selection-count').textContent=total+' / '+modelGroups.length+' styled';
 $('styling-clear-outfits').hidden=!total;
 const add=$('styling-footer-add');
 add.hidden=!activeWardrobeGroup();
 add.disabled=submitting;
}
// Responsive casting feedback without changing the document height.
function showCastLimitNotice(){
 if(step!==1)return;
 const selection=$('editorial-cast-selection');
 let notice=selection.querySelector('.editorial-cast-limit-toast');
 if(!notice){
  notice=document.createElement('span');
  notice.className='editorial-cast-limit-toast';
  notice.setAttribute('role','status');notice.setAttribute('aria-live','polite');
  notice.setAttribute('aria-hidden','true');
  notice.textContent='4 characters max. Remove one to select another.';
  selection.append(notice);
 }
 clearTimeout(castLimitNoticeTimer);
 if(castLimitNoticeFrame!==null)cancelAnimationFrame(castLimitNoticeFrame);
 notice.classList.remove('is-visible');
 notice.setAttribute('aria-hidden','false');
 castLimitNoticeFrame=requestAnimationFrame(()=>{
  notice.classList.add('is-visible');
  castLimitNoticeFrame=null;
 });
 castLimitNoticeTimer=setTimeout(()=>{
  notice.classList.remove('is-visible');
  notice.setAttribute('aria-hidden','true');
 },2600);
}
function createModelGroup(name,origin='upload'){
 if(modelGroups.length>=MAX_EDITORIAL_CHARACTERS)return null;
 const group={id:'cast-'+(++modelGroupSerial),name:name||'Your model',origin,files:[],saved:[],wardrobe:curatedWorld?originalWardrobe:null};
 modelGroups.push(group);return group;
}
function findModelGroup(id){return modelGroups.find(group=>group.id===id)}
function forgetModelFile(file){
 files.model=files.model.filter(x=>x!==file);
 for(const [button,sample] of sampleFiles)if(sample===file)sampleFiles.delete(button);
 pruneFile(file);
}
function removeModelGroup(id){
 if(submitting)return;
 const group=findModelGroup(id);if(!group)return;
 for(const file of group.files)forgetModelFile(file);
 for(const ref of group.saved){
  savedRefs.model=savedRefs.model.filter(x=>x!==ref);
  if(ref.url)URL.revokeObjectURL(ref.url);
 }
 modelGroups=modelGroups.filter(g=>g!==group);releaseWardrobe(group.wardrobe);
 invalidateQuote();renderFiles();
}
function removeModelReference(groupId,reference){
 if(submitting)return;
 const group=findModelGroup(groupId);if(!group)return;
 if(group.files.includes(reference)){group.files=group.files.filter(f=>f!==reference);forgetModelFile(reference)}
 else if(group.saved.includes(reference)){
  group.saved=group.saved.filter(r=>r!==reference);savedRefs.model=savedRefs.model.filter(r=>r!==reference);
  if(reference.url)URL.revokeObjectURL(reference.url);
 }
 if(!group.files.length&&!group.saved.length){modelGroups=modelGroups.filter(g=>g!==group);releaseWardrobe(group.wardrobe)}
 invalidateQuote();renderFiles();
}
function modelGroupReferences(group){return [...group.saved.map(ref=>({kind:'saved',value:ref})),...group.files.map(file=>({kind:'file',value:file}))]}
function groupCover(group){
 const refs=modelGroupReferences(group),first=refs[0];
 return first?(first.kind==='saved'?first.value.url:preview(first.value))||null:null;
}

const status=(text='',error=false)=>{$('editorial-status').textContent=text;$('editorial-status').classList.toggle('error',error)};
function preview(file){if(!objectUrls.has(file))objectUrls.set(file,URL.createObjectURL(file));return objectUrls.get(file);}
function pruneFile(file){const url=objectUrls.get(file);if(url){URL.revokeObjectURL(url);objectUrls.delete(file)} uploaded.delete(file);}
function platformSelected(){return selectedDirections.location===platformLocation.id}
function locationFiles(locationId=selectedDirections.location){
 return locationId===platformLocation.id?files.location.filter(file=>!featuredScenery.has(file)):files.location;
}
function referenceCount(kind,locationId=selectedDirections.location){
 if(kind==='location')return locationFiles(locationId).length+savedRefs.location.length+Number(locationId===platformLocation.id);
 return files[kind].length+savedRefs[kind].length;
}
function referenceLoad(groups,locationId=selectedDirections.location){
 const identities=groups.reduce((n,group)=>n+group.files.length+group.saved.length,0);
 return identities+wardrobeRefs(groups).length+referenceCount('location',locationId);
}
function totalReferences(locationId=selectedDirections.location){
 if(castComposition!=='alternating')return referenceLoad(modelGroups,locationId);
 return Math.max(referenceLoad([],locationId),...modelGroups.map(group=>referenceLoad([group],locationId)));
}
function modelReferenceSpace(groupId){
 if(castComposition!=='alternating')return 10-totalReferences();
 const target=findModelGroup(groupId);
 return 10-referenceLoad(target?[target]:[]);
}
function setPlatformLighting(active){
 for(const id of ['editorial-time','editorial-palette']){
  const control=$(id);
  if(active){
   control.dataset.previousValue=control.value;
   control.add(new Option('Match location photo','reference'));
   control.value=platformCampaign.lighting[id]||'reference';
  }else{
   platformCampaign.lighting[id]=control.value;
   control.querySelector('option[value="reference"]').remove();
   control.value=control.dataset.previousValue;delete control.dataset.previousValue;
  }
 }
}
function selectEnvironment(id){
 if(id===selectedDirections.location)return true;
 const entering=id===platformLocation.id;
 if(entering||platformSelected()){
  if(referenceCount('location',id)>2||totalReferences(id)>10){
   status('Remove a reference before changing environments. The limit is two location photos and ten references in total.',true);return false;
  }
  if(entering&&!platformCampaign){
   const photos=platformLocation.photographs;
   platformCampaign={reference:photos[Math.floor(Math.random()*photos.length)],file:null,lighting:{}};
  }
  setPlatformLighting(entering);
 }
 selectedDirections.location=id;
 renderFiles();
 return true;
}
function wipeResults(){for(const r of results)if(r.url)URL.revokeObjectURL(r.url);results=[];activeJobs=[];progressBatchStart=0;progressBatchSize=4;renderResults();}
function resetAll(){invalidateQuote();clearTimeout(pollTimeout);submitting=false;uncertain=false;wipeResults();
 if(platformSelected())setPlatformLighting(false);
 if(platformCampaign?.file)pruneFile(platformCampaign.file);
 platformCampaign=null;
 const oldWardrobes=[...modelGroups.map(group=>group.wardrobe),...uploadedLooks.values()];modelGroups=[];uploadedLooks.clear();
 for(const look of oldWardrobes)releaseWardrobe(look);
 activeWardrobeId=null;wardrobeUploadTarget=null;catalogFiles.clear();uploaded=new Map();
 const savedDialog=$('saved-elements-dialog');if(savedDialog.open)savedDialog.close();
 $('saved-elements-list').replaceChildren();
 for(const collection of Object.values(files))collection.forEach(pruneFile);files={model:[],location:[]};sampleFiles.clear();modelUploadTarget=null;charactersLoadSequence++;
 for(const url of savedCharacterThumbnails.values())URL.revokeObjectURL(url);savedCharacterThumbnails.clear();for(const ref of Object.values(savedRefs).flat())if(ref.url)URL.revokeObjectURL(ref.url);savedRefs={model:[],location:[]};
 for(const id of ['styling-direction','location-direction','editorial-prompt'])$(id).value='';
 $('panel-style').dataset.styleMode='reference';
 for(const tab of document.querySelectorAll('[data-style-view]')){
  const selected=tab.dataset.styleView==='reference';tab.classList.toggle('is-selected',selected);tab.setAttribute('aria-pressed',String(selected));
 }
 $('garment-guide').value='70';$('mood-guide').value='60';
 chosenCount=4;chosenRatio='3:4';castComposition='mixed';selectedDirections={location:null,moods:null,material:null};directionTab='location';for(const id of ['editorial-time','editorial-atmosphere','editorial-palette'])$(id).selectedIndex=0;
 worldLoadVersion++;worldLoadPromise=null;worldLoadError=null;applyWorldDefaults();
 for(const input of ['model-files','outfit-files','location-files'])$(input).value='';
 renderFiles();renderDirections();updateOptions();refreshSliderLabels();setIdentitySource('casting');go(curatedWorld?1:0);status('');
 if(curatedWorld)void loadWorldReferences();
}
function go(next){const previousStep=step;if(next!==1)stopCastingWheelCoast();if(next!==2)stopStylingWheelCoast();step=next;const panels=['model','style','mood','generate','progress','results'];
 for(let i=0;i<panels.length;i++)$('panel-'+panels[i]).hidden=i!==Math.max(0,next-1);
 $('editorial-hero').hidden=next!==0;$('editorial-flow').hidden=next===0;
 document.body.classList.toggle('editorial-is-generating',next===5);
 document.body.classList.toggle('editorial-world-editing',Boolean(curatedWorld&&(next===2||next===3)));
 const navigation=$('stage-navigation'),stage=$('panel-'+panels[Math.max(0,next-1)])?.querySelector('.stage-visual');
 if(stage)stage.append(navigation);else document.querySelector('.flow-main').prepend(navigation);
 $('step-footer').hidden=next>=5||next<=0;
 // Restore the shared footer before Identity repositions Composition.
 // A footer stranded inside hidden Styling would put Composition there too.
 if(next!==2&&$('step-footer').parentElement!==document.querySelector('.flow-main')){
  document.querySelector('.flow-main').insertBefore($('step-footer'),$('editorial-status'));
 }
 // The curated world has a two-stage shortcut; show its true step number on
 // the shared Generate hero without changing navigation, quotes or jobs.
 const seriesLabel=$('panel-generate').querySelector('.stage-index');
 seriesLabel.textContent=(curatedWorld?'02 / 02':'04 / 04')+'  THE SERIES';
 $('progress-title').textContent=next>=1&&next<=4?'STEP '+next+' / 4':next===5?'GENERATING':next===6?'YOUR EDITORIAL':'GET STARTED';
 $('step-indicator').style.width=Math.min(100,Math.max(25,(next>=5?4:next)*25))+'%';
 for(const item of document.querySelectorAll('[data-flow-step]')){
  const index=Number(item.dataset.flowStep),current=next>=5?4:next;
  item.classList.toggle('is-current',index===current);
  item.classList.toggle('is-complete',index<current);
  if(index===current)item.setAttribute('aria-current','step');else item.removeAttribute('aria-current');
 }
 $('step-next').hidden=next===4;
 $('step-next').textContent=({1:'Continue to styling',2:'Continue to location',3:'Continue to review'}[next]||'Next');
 // Use the same split-weight editorial CTA typography in Identity and Styling.
 // Never introduce a second Continue button; reuse #step-next and its handler.
 if(next===1||next===2||next===3){
  const label=document.createElement('span');label.className='editorial-next-label';
  const verb=document.createElement('span');verb.className='editorial-next-verb';verb.textContent='Continue';
  const target=document.createElement('span');target.className='editorial-next-target';target.textContent=next===1?' to styling':next===2?' to location':' to review';
  label.append(verb,target);
  const compact=document.createElement('span');compact.className='editorial-next-mobile';compact.textContent='Continue';compact.setAttribute('aria-hidden','true');
  $('step-next').replaceChildren(label,compact);
 }
 if(curatedWorld){
  if(next===1){
   $('progress-title').textContent='STEP 1 / 2';$('step-indicator').style.width='50%';
   const label=$('step-next').querySelector('.editorial-next-label');if(label)label.textContent='Continue to review';
  }else if(next===4){
   $('progress-title').textContent='STEP 2 / 2';$('step-indicator').style.width='100%';
  }else if(next===2||next===3){
   $('step-next').textContent='Save and review';
  }
 }
 $('step-next').disabled=next===1&&modelGroups.length===0;
 renderIdentityFooter();renderStylingFooter();renderWardrobe();invalidateQuote();updateGenerationMotion();
 // The casting track has width 0 on the welcome screen; measure only once Identity is visible.
 if(next>=1&&next<=3)requestAnimationFrame(updateCastCarouselControls);
 // On first entry from Identity show Chrome in full; keep the user's chosen
 // scroll position when returning from Location or a later editing step.
 if(next===2&&previousStep===1)requestAnimationFrame(()=>{
  if(step!==2)return;
  stopStylingWheelCoast();
  $('outfit-gallery').scrollLeft=0;
  updateCastCarouselControls();
 });
 if(next===4)updateSeriesSummary();
 if(next===0){window.scrollTo({top:0,left:0,behavior:'instant'});}else{document.getElementById('editorial-flow').scrollIntoView({block:'start',behavior:'instant'});}
}
function updateOptions(){for(const b of $('count-options').querySelectorAll('button'))b.classList.toggle('is-selected',Number(b.dataset.count)===chosenCount);
 for(const b of $('ratio-options').querySelectorAll('button'))b.classList.toggle('is-selected',b.dataset.ratio===chosenRatio);}
function refreshSliderLabels(){for(const [input,id] of [['garment-guide','garment-value'],['mood-guide','mood-value']])$(id).value=$(input).value+'%'}
function renderModelGroups(){
 const box=$('model-thumbs');box.replaceChildren();
 $('editorial-cast-selection').hidden=false;
 $('editorial-cast-empty').hidden=modelGroups.length>0;
 $('model-selection-heading').hidden=modelGroups.length===0;
 $('model-selection-count').textContent=modelGroups.length+' / '+MAX_EDITORIAL_CHARACTERS+' models selected';
 for(const [index,group] of modelGroups.entries()){
  const card=document.createElement('article');card.className='editorial-model-card thumb';card.title=group.name;
  const hero=document.createElement('div');hero.className='editorial-model-cover';
  const cover=groupCover(group);
  if(cover){const img=document.createElement('img');img.src=cover;img.alt=group.name;hero.append(img)}
  else{const blank=document.createElement('span');blank.textContent='Photo';hero.append(blank)}
  const remove=document.createElement('button');remove.type='button';remove.className='editorial-model-remove';
  remove.textContent='×';remove.setAttribute('aria-label','Remove '+group.name);
  remove.addEventListener('click',()=>removeModelGroup(group.id));hero.append(remove);
  const copy=document.createElement('div');copy.className='editorial-model-info';
  const name=document.createElement('strong');name.textContent=String(index+1).padStart(2,'0')+' / '+group.name;
  const count=document.createElement('small');count.textContent=(group.files.length+group.saved.length)+' reference photo'+(group.files.length+group.saved.length===1?'':'s');
  copy.append(name,count);
  const refs=document.createElement('div');refs.className='editorial-model-extra';
  for(const [i,ref] of modelGroupReferences(group).entries()){
   if(i===0)continue;
   const tile=document.createElement('div');tile.className='editorial-model-extra-thumb';
   const img=document.createElement('img');img.alt='Additional view of '+group.name;
   img.src=ref.kind==='saved'?ref.value.url||'./visuals/studio-tools/image-ivory-suit.webp':preview(ref.value);
   tile.append(img);
   const rm=document.createElement('button');rm.type='button';rm.textContent='×';rm.setAttribute('aria-label','Remove extra view of '+group.name);
   rm.addEventListener('click',()=>removeModelReference(group.id,ref.value));tile.append(rm);refs.append(tile);
  }
  const add=document.createElement('button');add.type='button';add.className='editorial-add-view';
  add.textContent='+';add.title='Add reference photograph of '+group.name;add.disabled=submitting||files.model.length+savedRefs.model.length>=8;
  add.setAttribute('aria-label','Add another photograph of '+group.name);
  add.addEventListener('click',()=>openModelPicker(group.id));
  card.append(hero,copy,refs,add);box.append(card);
 }
 renderCastingControls();renderIdentityFooter();
 for(const card of document.querySelectorAll('#saved-character-gallery .editorial-saved-cast')){
  const selected=modelGroups.some(group=>group.origin===card.dataset.savedPack);
  card.classList.toggle('is-selected',selected);card.setAttribute('aria-pressed',String(selected));
 }
}
function renderFiles(){
 renderModelGroups();
 const kind='location',box=$('location-thumbs');box.replaceChildren();
  for(const file of locationFiles()){const item=document.createElement('div');item.className='thumb';
   const img=document.createElement('img');img.src=preview(file);img.alt=nameFor(file);item.append(img);
   const remove=document.createElement('button');remove.type='button';remove.setAttribute('aria-label','Remove '+nameFor(file));remove.textContent='×';
   remove.addEventListener('click',()=>{if(submitting)return;files[kind]=files[kind].filter(f=>f!==file);pruneFile(file);invalidateQuote();renderFiles()});item.append(remove);box.append(item)}
  for(const ref of savedRefs[kind]){const item=document.createElement('div');item.className='thumb saved-thumb';
   const img=document.createElement('img');img.alt=ref.name;img.src=ref.url||'./visuals/studio-tools/image-ivory-suit.webp';item.append(img);
   const remove=document.createElement('button');remove.type='button';remove.textContent='×';remove.setAttribute('aria-label','Remove saved '+ref.name);
   remove.addEventListener('click',()=>{if(submitting)return;savedRefs[kind]=savedRefs[kind].filter(r=>r!==ref);if(ref.url)URL.revokeObjectURL(ref.url);invalidateQuote();renderFiles()});item.append(remove);
   const badge=document.createElement('small');badge.className='saved-badge';badge.textContent='ELEMENT';item.append(badge);box.append(item)}
 renderWardrobe();renderStylingFooter();updateSeriesSummary();refreshSampleStates();
}
function openModelPicker(target=null){
 if(submitting)return;
 if(!target&&modelGroups.length>=MAX_EDITORIAL_CHARACTERS){showCastLimitNotice();return;}
 modelUploadTarget=target;$('model-files').click();
}
function addFiles(kind,list,groupId=null,label=null){
 if(submitting)return;
 const incoming=Array.from(list||[]),limit=kind==='model'?8:2;
 const accept=incoming.filter(file=>['image/jpeg','image/png','image/webp'].includes(file.type)&&file.size<=20*1024*1024&&file.size>0);
 if(accept.length!==incoming.length)status('Use JPG, PNG or WebP photographs under 20 MB each.',true);
 const space=kind==='model'?modelReferenceSpace(groupId):10-totalReferences();
 const allowed=Math.min(Math.max(0,limit-referenceCount(kind)),Math.max(0,space));
 const accepted=accept.slice(0,allowed);
 if(kind==='model'&&accepted.length){
  const group=groupId?findModelGroup(groupId):createModelGroup(label||'Your model '+(modelGroups.length+1));
  if(!group){
   if(!groupId&&modelGroups.length>=MAX_EDITORIAL_CHARACTERS){showCastLimitNotice();return;}
   status('The selected model is unavailable. Choose it again.',true);return;
  }
  group.files.push(...accepted);
 }
 files[kind].push(...accepted);
 if(accept.length>allowed)status('Reference limit reached. Choose up to eight identity photos and two locations, with ten references per shot.',true);
 invalidateQuote();renderFiles();
}

function updateSeriesSummary(){
 const model=$('review-model-text');if(!model)return;
 const source=kind=>files[kind][0]?preview(files[kind][0]):savedRefs[kind][0]?.url||null;
 function showImage(id,url){
  const el=$(id);if(!el)return;el.replaceChildren();
  if(url){const img=document.createElement('img');img.src=url;img.alt='';el.append(img)}
  else{const span=document.createElement('span');span.textContent='+';el.append(span)}
 }
 const count=kind=>files[kind].length+savedRefs[kind].length;
 showImage('review-model-thumb',source('model'));
 model.textContent=modelGroups.length?(modelGroups.length+' model'+(modelGroups.length===1?'':'s')+' / '+count('model')+' reference photo'+(count('model')===1?'':'s')+(modelGroups.length>1?' / '+({mixed:'Solo + group',alternating:'Solo only',together:'Group only'}[castComposition]):'')):'No model selected';
 const styled=modelGroups.filter(group=>group.wardrobe).length;
 showImage('review-outfit-thumb',modelGroups.map(group=>wardrobeImage(group.wardrobe)).find(Boolean));
 $('review-outfit-text').textContent=styled?styled+' of '+modelGroups.length+' models assigned':'No wardrobe selected';
 const picks=Object.entries(selectedDirections).map(([k,id])=>directionSets[k].find(d=>d.id===id)).filter(Boolean);
 const featured=curatedWorld&&!platformSelected();
 $('editorial-world-preset').hidden=!featured;
 $('editorial-review-world').hidden=!featured;
 showImage('review-location-thumb',platformSelected()?platformCampaign.reference.src:curatedWorld?.hero||source('location')||picks[0]?.image||null);
 $('review-location-text').textContent=featured?'Chrome Desert / '+count('location')+' environment reference'+(count('location')===1?'':'s'):picks.length?picks.map(d=>d.name).join(' / '):count('location')?count('location')+' uploaded location reference'+(count('location')===1?'':'s'):$('location-direction').value.trim()?'Custom location direction':'Unspecified / natural';
}
function refreshSampleStates(){
 for(const button of document.querySelectorAll('[data-sample-kind]')){
  const file=sampleFiles.get(button),active=Boolean(file&&files[button.dataset.sampleKind]?.includes(file));
  button.classList.toggle('is-selected',active);button.setAttribute('aria-pressed',String(active));
 }
}
async function toggleSample(button){
 if(submitting||button.disabled)return;
 const existing=sampleFiles.get(button);
 if(existing&&files.model.includes(existing)){
  const group=modelGroups.find(g=>g.files.includes(existing));
  if(group)removeModelGroup(group.id);
  status('');return;
 }
 if(modelGroups.length>=MAX_EDITORIAL_CHARACTERS){showCastLimitNotice();return;}
 if(referenceCount('model')>=8){status('You can select up to eight model photographs.',true);return}
 button.disabled=true;
 try{
  const response=await fetch(new URL(button.dataset.sampleSrc,location.href),{credentials:'same-origin'});
  if(!response.ok)throw Error('Reference photograph is unavailable.');
  const blob=await response.blob();
  const type=['image/jpeg','image/png','image/webp'].includes(blob.type)?blob.type:(button.dataset.sampleSrc.endsWith('.jpg')?'image/jpeg':'image/webp');
  const file=new File([blob],'model-reference-'+Date.now()+'.'+(type==='image/jpeg'?'jpg':type==='image/png'?'png':'webp'),{type});
  addFiles('model',[file],null,button.dataset.sampleLabel.replace(/ portrait$/i,''));
  if(files.model.includes(file)){sampleFiles.set(button,file);renderFiles();status('')}
 }catch(error){status(error.message,true)}
 finally{button.disabled=false;refreshSampleStates()}
}
function renderDirections(){
 const container=$('direction-cards'),scroll=container.scrollLeft;container.replaceChildren();
 const list=directionSets[directionTab],active=selectedDirections[directionTab];
 for(const dir of list){
  const selected=dir.id===active,card=document.createElement('button');
  card.type='button';card.className='direction-card'+(selected?' is-selected':'');
  card.setAttribute('aria-pressed',String(selected));
  if(Number.isInteger(dir.atlasFrame)){
   card.classList.add('direction-card-atlas');
   card.style.backgroundImage=`url("${dir.image}")`;
   card.style.setProperty('--atlas-column',dir.atlasFrame%4);
   card.style.setProperty('--atlas-row',Math.floor(dir.atlasFrame/4));
  }else{
   const img=document.createElement('img');img.src=dir.image;img.alt='';img.loading='lazy';
   card.append(img);
  }
  const name=document.createElement('span');name.textContent=dir.name;
  card.append(name);
  card.addEventListener('click',()=>{
   if(directionTab==='location'){if(!selectEnvironment(dir.id))return}
   else selectedDirections[directionTab]=selected?null:dir.id;
   invalidateQuote();renderDirections();status('');
  });
  container.append(card);
 }
 for(const tab of document.querySelectorAll('[data-direction-tab]')){
  const selected=tab.dataset.directionTab===directionTab;
  tab.classList.toggle('is-selected',selected);tab.classList.toggle('has-choice',Boolean(selectedDirections[tab.dataset.directionTab]));
  tab.setAttribute('aria-selected',String(selected));
 }
 const names=Object.entries(selectedDirections).map(([kind,id])=>directionSets[kind].find(d=>d.id===id)?.name).filter(Boolean);
 $('direction-summary').textContent=names.length?'Selected: '+names.join(' / '):'Choose an environment and optionally a mood or material.';
 container.scrollLeft=scroll;updateCastCarouselControls();
 updateSeriesSummary();
}
function validateStep(){if(step===1&&modelGroups.length<1){status('Add at least one photograph of your model.',true);$('model-drop').focus();return false;}
 if(step===2&&missingWardrobe()){selectWardrobeCharacter(missingWardrobe().id);status('Choose a look or keep the original outfit for each character.',true);return false;}
 return true;}
async function worldReferenceFile(reference,worldName='Chrome Desert'){
 const response=await fetch(reference.src,{cache:'force-cache'});
 if(!response.ok)throw new Error(worldName+' environment could not load.');
 const blob=await response.blob();
 if(blob.type!==(reference.type||'image/jpeg')||blob.size===0||blob.size>20*1024*1024)throw new Error(worldName+' scenery file is invalid.');
 return new File([blob],reference.name,{type:blob.type});
}
async function loadWorldReferences(){
 if(!curatedWorld)return;
 if(worldLoadPromise)return worldLoadPromise;
 const token=++worldLoadVersion;worldLoadError=null;
 worldLoadPromise=(async()=>{
  const references=await Promise.all(curatedWorld.environments.map(ref=>worldReferenceFile(ref)));
  if(token!==worldLoadVersion)return;
  if(files.location.length===0){
   references.forEach(file=>featuredScenery.add(file));
   if(platformSelected())files.location.push(...references);
   else addFiles('location',references);
  }
 })().catch(error=>{
  if(token===worldLoadVersion){worldLoadError=error;if(!platformSelected())status(error.message||'Chrome Desert could not load.',true)}
 });
 return worldLoadPromise;
}
async function api(path,{method='GET',body,headers={}}={}){
 const version=epoch;const init={method,headers:{...headers}};
 if(body!==undefined){if(body instanceof Blob)init.body=body;else{init.headers['Content-Type']='application/json';init.body=JSON.stringify(body)}}
 const res=await request(path,init);const data=await res.json().catch(()=>({}));
 if(version!==epoch)throw Error('Your account changed. Sign in again.');
 if(!res.ok){
  if(path==='/api/quotes'&&/^Reference preparation failed:/i.test(data.error||''))
   throw Error('We couldn’t verify all your photos. Your selections are still here. Try checking the price again. No credits were used.');
  throw Error(data.error||'PV LAB returned HTTP '+res.status);
 }
 return data;
}
async function fetchBlob(path){const version=epoch;const response=await request(path);if(!response.ok)throw Error('Could not load the saved image.');const blob=await response.blob();if(version!==epoch)throw Error('Account changed');return blob;}
function getSettings(){
 const moodText=Object.entries(selectedDirections).map(([kind,id])=>directionSets[kind].find(d=>d.id===id)?.prompt||'').filter(Boolean).join(' ');
 const lighting={reference:'Match the direction, softness and exposure of the light in the Platform photograph.',natural:'Natural daylight with plausible exposure.',golden:'Golden hour, long shadows and warm natural light.',overcast:'Overcast daylight, diffuse shadows.',blue:'Blue hour, believable mixed twilight.',night:'Night, physically plausible practical illumination.'}[$('editorial-time').value]||'';
 const atmosphere={cinematic:'Cinematic contrast without artificial oversharpening.',analogue:'Analogue photographic texture, subtle organic grain.',soft:'Soft diffused contrast and restrained halation.',contrast:'Strong directional contrast, preserved shadow detail.'}[$('editorial-atmosphere').value]||'';
 const palette={reference:'Keep the location photograph’s color palette throughout the series.',natural:'Natural desaturated tonal palette.',mono:'Monochrome photographic palette.',warm:'Warm earthy color relationships.',cool:'Cool mineral color relationships.'}[$('editorial-palette').value]||'';
 const identity=80,emphasis=Number($('garment-guide').value),mood=Number($('mood-guide').value);
 const parts=[
  'PV LAB Full Editorial series. Photorealistic high-fashion campaign photography, grounded natural skin texture, convincing fabric and plausible anatomy. Cohesive visual direction across the series, realistic lighting, non-plastic skin and restrained retouching.',
  'Preserve the recognizable facial identity from identity reference photographs as faithfully as the model can; use them for facial features, not the original pose or background. Identity importance '+identity+' percent as creative guidance.',
  curatedWorld&&modelGroups.every(group=>group.wardrobe?.original)
   ?"Keep the chosen subject's own clothing where possible. Do not copy any clothing, face or pose from curated-world scenery photographs."
   :'Translate garment references onto the selected person or cast without copying the original reference wearer. Prioritize believable cloth fit and material detail. Garment importance '+emphasis+' percent as creative guidance.',
  'Editorial art direction: '+(curatedWorld&&!platformSelected()?curatedWorld.prompt+' ':'')+moodText+' '+lighting+' '+atmosphere+' '+palette+' Mood importance '+mood+' percent as creative guidance.',
  $('location-direction').value.trim(),$('editorial-prompt').value.trim(),
  platformSelected()?'Vary the pose and camera angle within the centered, full-length composition.':'Frame one standalone photograph with a considered editorial pose. Maintain the same selected identity or cast, palette, materials and location language across the series; vary framing and body posture naturally between distinct images.'
 ];
 const prompt=parts.filter(Boolean).join('\n');
 if(prompt.length>($('editorial-model').value==='seedreamlite'?2250:3850))throw Error('The editorial direction is too long for distinct shot briefs. Shorten your custom text.');
 return {type:'image',engine:$('editorial-model').value,processing:'normal',mode:'image',referenceMode:'references',
  prompt,resolution:$('editorial-resolution').value,aspectRatio:chosenRatio,outputFormat:'png',referenceRoles:[],exactPrompt:false};
}
const editorialShots=[
 'Wide environmental establishing photograph: reveal the location and architectural scale, with the model clearly visible and natural negative space.',
 'Full-length silhouette: show the whole garment, material behavior and precise tailoring, with a grounded fashion pose.',
 'Mid-shot editorial composition: expressive body language, interaction with the setting and distinctive off-center framing.',
 'Close portrait and couture craft: natural facial expression, credible skin detail, seams and garment texture.',
 'Fashion in motion: a natural walking or turning moment, physically realistic fabric movement and perspective.',
 'Seated or leaning fashion composition: grounded contact with the architecture and asymmetric framing.',
 'Material study: deliberate close framing of folds, texture and construction, with recognizable human context.',
 'Environmental perspective: new camera elevation and architectural geometry without repeating an earlier composition.',
 'Three-quarter full-body angle: show another side of the fashion silhouette with believable fit.',
 'Profile portrait: natural expression, dramatic but physically plausible light and strong background geometry.',
 'Low-angle fashion photograph: architectural scale without distorting bodies or clothing.',
 'Closing campaign hero: a memorable composition unifying the wardrobe, visual world and atmosphere.'
];
// One immutable shot direction and reference subset per quote, not four
// provider calls sharing the same prompt.
function editorialShotPlan(index,total,references,base){
 const cast=modelGroups.length>1;
 const groupShot=cast&&(castComposition==='together'||(castComposition==='mixed'&&index%4===3));
 const participants=groupShot?modelGroups:[modelGroups[index%modelGroups.length]];
 const groupSize=participants.length;
 const identities=participants.flatMap(group=>references.filter(ref=>ref.role==='identity'&&ref.groupId===group.id));
 const garmentKeys=new Set(wardrobeRefs(participants).map(sourceKey));
 const garments=references.filter(ref=>ref.role==='outfit'&&garmentKeys.has(ref.key));
 const shotReferences=[...identities,...garments,...references.filter(ref=>ref.role==='room')];
 if(shotReferences.length>10)throw Error('A shot exceeds ten reference photographs. Reduce the reference views or choose solo compositions.');
 const imageNumbers=refs=>refs.map(ref=>'Image '+(shotReferences.indexOf(ref)+1)).join(', ');
 const originalPhotos=new Set();
 const wardrobeDirections=participants.map(group=>{
  const look=group.wardrobe;if(!look)throw Error('Choose a look or keep the original outfit for '+group.name+'.');
  const identityPhotos=identities.filter(ref=>ref.groupId===group.id);
  const identity=imageNumbers(identityPhotos);
  if(look.original)originalPhotos.add(identityPhotos[0]);
  const keys=new Set(look.refs.map(sourceKey));
  const garment=imageNumbers(garments.filter(ref=>keys.has(ref.key)));
  const clothing=look.original?'keep the original outfit shown in '+imageNumbers(identityPhotos.slice(0,1)):
   garment?'wear '+(look.refs[0]?.catalog?.title||look.name)+' from '+garment+'; transfer the clothing only, never the wearer':'use the described styling';
  return 'Model '+(modelGroups.indexOf(group)+1)+' ('+group.name+', identity '+identity+'): '+clothing+'. '+(look.description||'');
 }).join('\n');
 const personInstruction=cast?(groupShot
  ?'Exactly '+groupSize+' distinct adult models appear together in the same coherent photograph. Each model may have multiple reference views. Preserve each individual identity without blending, adding, or swapping faces.'
  :'Exactly one adult model appears using all selected views of the same person. No second figure or blended facial features.')
  :'Exactly one adult model appears. All identity photographs are reference views of that same person, not separate people.';
 const shots=platformSelected()?platformLocation.shots:editorialShots;
 const prompt=base.prompt+'\n'+wardrobeDirections+'\nCAMPAIGN SHOT '+(index+1)+' OF '+total+': '+shots[index%shots.length]+' '+personInstruction+' Keep the same creative world, wardrobe, location, palette, lighting and photographic treatment across this series. One photograph only, never a collage or contact sheet.';
 if(prompt.length>(base.engine==='seedreamlite'?3000:5000))throw Error('The combined shot brief exceeds the selected model prompt limit. Shorten the creative text.');
 // The stock Identity role excludes clothing. Assign both properties to the first
 // view for Keep Original; other views still reinforce facial identity only.
 const referenceRoles=shotReferences.map(ref=>originalPhotos.has(ref)
  ?{role:'custom',name:nameFor(ref.file),note:'IDENTITY FIRST: Preserve this model’s recognizable facial identity, facial structure, natural eye shape and color, hairline, hair and skin. Keep the original visible clothing on this person. Allow the requested pose, background and lighting to change.'}
  :{role:ref.role,name:nameFor(ref.file),note:ref.note||''});
 return {references:shotReferences,settings:{...base,prompt,referenceRoles}};
}
async function signIn(){if(!clerk)clerk=await loadLabAccount();const href=location.href;openLabSignIn(clerk,{forceRedirectUrl:href,signInForceRedirectUrl:href,signUpForceRedirectUrl:href})}
async function sync(){
 const prev=sessionKey;const next=clerk?.session?.id||'';
 if(prev&&prev!==next){
  epoch++;profile=null;characterSaved=false;$('editorial-balance').textContent='';
  if(characterWorkspace.open){
   characterWorkspace.close();
   characterFrame?.remove();characterFrame=null;
  }
  $('saved-character-gallery').replaceChildren();
  uploaded.clear();quote=null;uncertain=false;submitting=false;resetAll();
 }
 sessionKey=next;
 if(!clerk?.isSignedIn||!next){profile=null;$('editorial-signin').hidden=false;$('editorial-balance').textContent='';return;}
 const version=epoch;
 try{profile=await api('/api/session');$('editorial-signin').hidden=true;const characterId=new URLSearchParams(location.search).get('useCharacter');if(characterId){const currentEpoch=epoch;try{const response=await api('/api/packs');if(currentEpoch!==epoch)return;const pack=(response.packs||[]).find(p=>p.id===characterId&&typeof p.name==='string'&&p.name.startsWith('PVSCENE1|characters|')&&Array.isArray(p.refs)&&p.refs.length);if(!pack)throw Error('Character not available in your account.');go(1);setIdentitySource('saved');addSavedCharacter(pack,pack.refs.filter(r=>typeof r.id==='string'&&r.id));const clean=new URL(location.href);clean.searchParams.delete('useCharacter');history.replaceState(history.state,'',clean);}catch(error){if(currentEpoch===epoch)status(error.message,true);}}if(step===4)invalidateQuote();if($('panel-model').dataset.modelMode==='saved')void showSavedCharacters();const credits=profile?.credits?.balance??profile?.balanceCredits??profile?.wallet?.balance;if(Number.isSafeInteger(credits))$('editorial-balance').textContent=credits.toLocaleString()+' credits';}catch(error){if(version!==epoch)return;profile=null;status('Your account could not be checked: '+error.message,true);}
}
async function fileForCatalog(look){
 let pending=catalogFiles.get(look.image);
 if(!pending){
  pending=(async()=>{
   const response=await fetch(new URL(look.image,location.href),{credentials:'same-origin'});
   if(!response.ok)throw Error('The wardrobe photograph could not load. Try checking the price again.');
   const blob=await response.blob();
   if(!blob.size||blob.size>20*1024*1024||blob.type!=='image/jpeg')throw Error('The wardrobe photograph could not be verified.');
   return new File([blob],look.id+'.jpg',{type:'image/jpeg'});
  })();
  catalogFiles.set(look.image,pending);
  pending.catch(()=>{if(catalogFiles.get(look.image)===pending)catalogFiles.delete(look.image)});
 }
 return pending;
}
async function uploadReferences(platformFile,revisionId){
 const cache=uploaded;
 // Use the same ordered views as the cast portrait, including a saved
 // Character with additional uploads. Its first view defines Keep Original.
 const selected=modelGroups.flatMap(group=>modelGroupReferences(group).map(({kind,value})=>({
  groupId:group.id,role:'identity',...(kind==='saved'?{id:value.id,file:{name:value.name}}:{file:value})
 })));
 for(const ref of wardrobeRefs()){
  const file=ref.catalog?await fileForCatalog(ref.catalog):ref.file||{name:ref.name};
  selected.push({file,id:ref.id,key:sourceKey(ref),role:'outfit'});
 }
 selected.push(...locationFiles().map(file=>({file,role:'room'})),
  ...savedRefs.location.map(ref=>({id:ref.id,file:{name:ref.name},role:'room'})));
 if(platformFile)selected.push({file:platformFile,role:'room',note:'Primary location for every campaign shot. Preserve this platform and its surroundings.'});
 for(const item of selected){
  if(revisionId!==revision)return [];
  if(item.id)continue;
  let id=cache.get(item.file);
  if(!id){
   const response=await api('/api/uploads',{method:'POST',body:item.file,headers:{'Content-Type':item.file.type,'X-Filename':encodeURIComponent(item.file.name)}});
   if(!response?.id)throw Error('PV LAB did not confirm the uploaded photograph.');
   id=response.id;cache.set(item.file,id);
  }
  item.id=id;
 }
 return selected;
}

// The editor owns the files and unsaved cast in memory. Keep that document alive
// and read the private list again when the customer returns from Character Studio.
const characterWorkspace=$('editorial-character-workspace');
watchCharacterLibrary(()=>{if(profile&&step===1&&!characterWorkspace.open&&$('panel-model').dataset.modelMode==='saved')void showSavedCharacters();});
let characterFrame=null,characterSaved=false;
for(const link of document.querySelectorAll('[data-create-character]')){
 link.addEventListener('click',event=>{
  if(event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  event.preventDefault();if(characterWorkspace.open)return;
  characterSaved=false;characterFrame=document.createElement('iframe');
  characterFrame.title='Create a character';characterFrame.src=link.href;
  $('editorial-character-frame').replaceChildren(characterFrame);characterWorkspace.showModal();
 });
}
window.addEventListener('message',event=>{
 if(!characterWorkspace.open||!characterFrame||event.source!==characterFrame.contentWindow||event.origin!==location.origin)return;
 if(event.data?.type==='pv-character-saved')characterSaved=true;
 if(event.data?.type==='pv-character-return'){characterSaved=true;characterWorkspace.close();}
});
$('editorial-return-identity').onclick=()=>characterWorkspace.close();
characterWorkspace.addEventListener('close',()=>{
 if(characterWorkspace.open)return;
 let imageHandoff=false;
 try{imageHandoff=/\/studio(?:\.html)?$/.test(characterFrame?.contentWindow.location.pathname||'');}catch{}
 $('editorial-character-frame').replaceChildren();characterFrame=null;
 if(step===1&&(characterSaved||imageHandoff||$('panel-model').dataset.modelMode==='saved'))setIdentitySource('saved');
 characterSaved=false;
});
function setIdentitySource(source){
 const saved=source==='saved';
 // Browser Identity keeps one locked casting frame. My Characters swaps the
 // portrait rail in place, rather than adding a second gallery below it.
 if(document.body.classList.contains('editorial-web')){
  const castRail=document.querySelector('#casting-reference-gallery .editorial-cast-rail');
  const savedRail=$('editorial-saved-rail');
  if(castRail&&savedRail.parentElement!==castRail)castRail.append(savedRail);
  $('casting-reference-gallery').hidden=false;
  $('casting-reference-gallery').setAttribute('aria-label',saved?'Your saved characters and Create Character':'PV LAB example character references');
  for(const id of ['editorial-cast-track','editorial-cast-prev','editorial-cast-next'])$(id).hidden=saved;
 }else{
  $('casting-reference-gallery').hidden=saved;
 }
 $('saved-character-gallery').hidden=!saved;
 $('editorial-saved-rail').hidden=!saved;
 $('panel-model').dataset.modelMode=saved?'saved':'casting';
 requestAnimationFrame(updateCastCarouselControls);
 // Search only private saved characters; five public examples are a browsable gallery.
 document.querySelector('#panel-model .editorial-cast-search').hidden=!saved;
 $('editorial-mobile-search').hidden=!saved;
 if(!saved){
  $('editorial-cast-search').value='';
  $('editorial-mobile-search').setAttribute('aria-expanded','false');
  $('panel-model').classList.remove('is-search-open');
 }
 for(const button of document.querySelectorAll('[data-source-view]')){
  const active=button.dataset.sourceView===source;
  button.classList.toggle('is-selected',active);button.setAttribute('aria-pressed',String(active));
 }
 if(saved)void showSavedCharacters();
 filterCastingGallery();
}
function filterCastingGallery(){
 const query=$('editorial-cast-search').value.trim().toLocaleLowerCase();
 for(const card of document.querySelectorAll('#casting-reference-gallery .atelier-reference')){
  card.hidden=Boolean(query&&!String(card.dataset.sampleLabel||'').toLocaleLowerCase().includes(query));
 }
 for(const card of document.querySelectorAll('#saved-character-gallery .editorial-saved-cast')){
  card.hidden=Boolean(query&&!card.textContent.toLocaleLowerCase().includes(query));
 }
 requestAnimationFrame(updateCastCarouselControls);
}
async function showSavedCharacters(){
 const container=$('saved-character-gallery');container.replaceChildren();
 if(!profile){
  const note=document.createElement('span');note.textContent='Sign in to browse your private characters.';
  const button=document.createElement('button');button.type='button';button.textContent='Sign in';
  button.className='secondary editorial-character-signin';
  button.addEventListener('click',()=>void signIn().catch(e=>status(e.message,true)));
  container.append(note,button);return;
 }
 const version=++charactersLoadSequence,session=epoch;
 container.textContent='Loading your saved characters…';
 try{
  const response=await api('/api/packs');
  if(version!==charactersLoadSequence||session!==epoch)return;
  const packs=(response.packs||[]).filter(p=>typeof p.name==='string'&&p.name.startsWith('PVSCENE1|characters|')&&Array.isArray(p.refs)&&p.refs.length);
  container.replaceChildren();
  if(!packs.length){container.textContent='No saved characters yet. Choose a casting model or add your own photograph.';return}
  for(const pack of packs){
   const card=document.createElement('button');card.type='button';card.className='editorial-saved-cast atelier-reference';card.setAttribute('aria-pressed',String(modelGroups.some(g=>g.origin===pack.name)));card.dataset.savedPack=pack.name;
   if(modelGroups.some(g=>g.origin===pack.name))card.classList.add('is-selected');
   const key=pack.name+'|'+pack.refs[0].id,photo=document.createElement('img');
   photo.alt='';photo.loading='lazy';
   const cached=savedCharacterThumbnails.get(key);
   if(cached)photo.src=cached;
   const label=document.createElement('span');label.textContent=pack.name.split('|').slice(2).join('|');
   card.append(photo,label);container.append(card);
   const valid=pack.refs.filter(r=>typeof r.id==='string'&&r.id);
   card.addEventListener('click',()=>addSavedCharacter(pack,valid));
   if(!cached){
    void fetchBlob('/api/assets/'+encodeURIComponent(pack.refs[0].id)+'/thumbnail').then(blob=>{
     if(version!==charactersLoadSequence||session!==epoch)return;
     const url=URL.createObjectURL(blob);savedCharacterThumbnails.set(key,url);
     if(card.isConnected)photo.src=url;
    }).catch(()=>{});
   }
  }
   filterCastingGallery();
  }catch(error){if(version===charactersLoadSequence&&session===epoch)container.textContent=error.message}
}
function addSavedCharacter(pack,refs){
 if(submitting)return;
 const name=pack.name.split('|').slice(2).join('|');
 if(modelGroups.some(group=>group.origin===pack.name)){status('That character is already in your cast. Use Add reference for another photo.',true);return}
 if(modelGroups.length>=MAX_EDITORIAL_CHARACTERS){showCastLimitNotice();return;}
 const available=4-files.model.length-savedRefs.model.length;
 const space=modelReferenceSpace(null);
 if(Math.min(available,space)<=0){status('Four model reference photos maximum. Remove one before adding another model.',true);return}
 const count=Math.min(available,space,2);
 const selected=refs.filter(ref=>![...Object.values(savedRefs).flat(),...wardrobeRefs()].some(x=>x.id===ref.id)).slice(0,count);
 if(!selected.length){status('These saved views are already selected.',true);return}
 const group=createModelGroup(name,pack.name);
 for(const ref of selected){
  const record={id:ref.id,name:ref.name||name,role:'model',url:null};
  savedRefs.model.push(record);group.saved.push(record);
  void fetchBlob('/api/assets/'+encodeURIComponent(ref.id)+'/thumbnail').then(blob=>{
   if(!group.saved.includes(record))return;
   record.url=URL.createObjectURL(blob);renderFiles();
  }).catch(()=>{});
 }
 invalidateQuote();renderFiles();status('');
}

const elementTypes={model:'characters',outfit:'outfits',location:'locations'};
async function openSaved(kind){
 const target=kind==='outfit'?wardrobeTarget():null;if(kind==='outfit'&&!target)return;
 if(!profile){await signIn();return}
 const dlg=$('saved-elements-dialog'),container=$('saved-elements-list');container.replaceChildren();dlg.showModal();
 const loading=document.createElement('p');loading.textContent='Loading private '+elementTypes[kind]+'…';container.append(loading);
 try{
  const response=await api('/api/packs'),packs=(response.packs||[]).filter(pack=>typeof pack.name==='string'&&pack.name.startsWith('PVSCENE1|'+elementTypes[kind]+'|')&&Array.isArray(pack.refs)&&pack.refs.length);
  container.replaceChildren();if(!packs.length){container.textContent='No saved '+elementTypes[kind]+' yet. Add a photograph instead, or create an Element in Image Studio.';return}
  for(const pack of packs){
   const row=document.createElement('button');row.type='button';row.className='saved-element-option';
   const name=document.createElement('strong');name.textContent=pack.name.split('|').slice(2).join('|');
   const detail=document.createElement('small');detail.textContent=pack.refs.length+' saved view'+(pack.refs.length===1?'':'s');
   row.append(name,detail);container.append(row);
   row.addEventListener('click',async()=>{
    if(kind==='outfit'){
     if(!findModelGroup(target.id)||submitting||uncertain)return;
     const previous=wardrobeRefs();
     const seen=new Set([...savedRefs.model,...savedRefs.location].map(ref=>ref.id));
     const refs=[];
     for(const r of pack.refs){
      if(!r.id||typeof r.id!=='string'||seen.has(r.id))continue;
      seen.add(r.id);refs.push(previous.find(ref=>ref.id===r.id)||{id:r.id,name:r.name||name.textContent,url:null});
      if(refs.length===3)break;
     }
     if(!refs.length){status('No usable wardrobe photographs are available in this outfit.',true);return}
     if(!setWardrobe(target.id,{id:'saved:'+pack.id,name:name.textContent,refs}))return;
     dlg.close();
     for(const ref of refs)if(!ref.url)void fetchBlob('/api/assets/'+encodeURIComponent(ref.id)+'/thumbnail').then(blob=>{
      if(!wardrobeRefs().includes(ref)||ref.url)return;
      ref.url=URL.createObjectURL(blob);renderFiles();
     }).catch(()=>{});
     return;
    }
    const max={model:8,location:2}[kind];
    const existing=referenceCount(kind);
    const used=totalReferences();
    const allowed=Math.min(max-existing,10-used,2);
    if(allowed<=0){status('This category already has its maximum reference images.',true);dlg.close();return}
    const refs=pack.refs.filter(r=>typeof r.id==='string'&&r.id&&![...Object.values(savedRefs).flat(),...wardrobeRefs()].some(e=>e.id===r.id)).slice(0,allowed);
    for(const r of refs){
     const record={id:r.id,name:r.name||name.textContent,role:kind,url:null};savedRefs[kind].push(record);
     void fetchBlob('/api/assets/'+encodeURIComponent(r.id)+'/thumbnail').then(blob=>{if(!savedRefs[kind].includes(record))return;record.url=URL.createObjectURL(blob);renderFiles()}).catch(()=>{});
    }
    invalidateQuote();renderFiles();dlg.close();status(refs.length?'Added '+refs.length+' saved reference image'+(refs.length===1?'':'s')+'.':'No new views were available.');
   });
  }
 }catch(error){container.textContent=error.message;}
}

function validQuote(q){return q&&typeof q.id==='string'&&q.id&&Number.isSafeInteger(q.creditCost)&&q.creditCost>0&&Number(q.expiresAt)>Date.now()&&q.settings?.type==='image';}
function syncGenerateAction(){
 const ready=quote&&quote.revision===revision&&quote.quotes.every(validQuote);
 $('editorial-generate').disabled=Boolean(submitting||uncertain||(profile&&!ready&&!quoteError));
 $('editorial-generate').setAttribute('aria-busy',String(quoteBusy));
 $('editorial-cost').textContent=ready?quote.quotes.reduce((sum,q)=>sum+q.creditCost,0).toLocaleString()+' credits':!profile?'Sign in to see credit cost':quoteError?'Credit cost unavailable. Select Generate editorial to check the price again.':'Checking credits…';
 const remaining=Math.max(0,chosenCount-results.length);
 $('editorial-batch-note').textContent=remaining>4?'Next 4 of '+remaining+' images. Generate each set separately.':'';
}
function invalidateQuote(){
 revision++;quote=null;quoteError=false;clearTimeout(quoteTimer);clearTimeout(quoteExpiryTimer);
 syncGenerateAction();
 if(step===4&&profile&&!submitting&&!uncertain)quoteTimer=setTimeout(()=>void prepareBatch(),250);
}
async function prepareBatch(){
 if(quoteBusy||submitting||uncertain||step!==4||!profile)return;
 if(!modelGroups.length){status('Choose a model or select a saved Character.',true);go(1);return}
 const remain=Math.max(0,chosenCount-results.length);
 if(!remain){go(6);return}
 const revisionId=revision;quoteBusy=true;quoteError=false;syncGenerateAction();
 try{
  const campaign=platformSelected()?platformCampaign:null;
  if(campaign&&!campaign.file)campaign.file=await worldReferenceFile(campaign.reference,'Platform');
  else if(curatedWorld&&!campaign){await loadWorldReferences();if(worldLoadError)throw worldLoadError;}
  if(revisionId!==revision)return;
  if(missingWardrobe()){go(2);selectWardrobeCharacter(missingWardrobe().id);status('Choose a look or keep the original outfit for each character.',true);return}
  const settings=getSettings();const references=await uploadReferences(campaign?.file,revisionId);if(revisionId!==revision)return;
  const plans=Array.from({length:Math.min(4,remain)},(_,i)=>editorialShotPlan(results.length+i,chosenCount,references,settings));
  // Preflight is non-billable. No paid job is submitted until the user presses Generate.
  // Each shot reuses the previous shot's verified photos. Concurrent cold quotes
  // would each acquire tickets for the same wardrobe before the cache is ready.
  const quotes=[];
  for(const plan of plans){
   if(revisionId!==revision)return;
   const response=await api('/api/quotes',{method:'POST',body:{sourceId:null,lastSourceId:null,referenceSourceIds:plan.references.map(r=>r.id),settings:plan.settings,count:1}});
   if(Array.isArray(response.quotes)&&response.quotes.length!==1)throw Error('Expected one quote per campaign photograph.');
   quotes.push(Array.isArray(response.quotes)?response.quotes[0]:response);
  }
  if(revisionId!==revision)return;
  if(quotes.length!==plans.length||quotes.some((q,i)=>!validQuote(q)||q.settings.engine!==plans[i].settings.engine||q.settings.resolution!==plans[i].settings.resolution||q.settings.aspectRatio!==plans[i].settings.aspectRatio||q.settings.prompt!==plans[i].settings.prompt))throw Error('The server did not return a complete, matching credit quote.');
  quote={quotes,remaining:remain,settings,revision:revisionId};
  quoteExpiryTimer=setTimeout(invalidateQuote,Math.max(0,Math.min(...quotes.map(q=>Number(q.expiresAt)))-Date.now()));
  status('');
 }catch(error){if(revisionId===revision){quote=null;quoteError=true;status(error.message,true)}}
 finally{
  quoteBusy=false;syncGenerateAction();
  if(revisionId!==revision&&step===4&&profile&&!submitting&&!uncertain){clearTimeout(quoteTimer);quoteTimer=setTimeout(()=>void prepareBatch(),250)}
 }
}
async function generateEditorial(){
 if(submitting||quoteBusy||uncertain)return;
 if(!profile){await signIn();return}
 if(!quote||quote.revision!==revision||!quote.quotes.every(validQuote)){
  invalidateQuote();clearTimeout(quoteTimer);await prepareBatch();return;
 }
 await submitBatch();
}
const generationVideo=$('editorial-generation-film');
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
function updateGenerationMotion(){
 const play=step===5&&!document.hidden&&!reducedMotion.matches&&!navigator.connection?.saveData;
 if(!play){generationVideo.pause();return}
 if(!generationVideo.src){generationVideo.src=generationVideo.dataset.src;generationVideo.load()}
 generationVideo.play()?.catch(()=>{});
}
document.addEventListener('visibilitychange',updateGenerationMotion);
reducedMotion.addEventListener('change',updateGenerationMotion);
function updateGenerationProgress(phase='working'){
 const ready=Math.max(0,Math.min(progressBatchSize,results.length-progressBatchStart));
 $('generation-progress').textContent=phase==='submitting'?'Preparing your photographs':ready===progressBatchSize?'Your photographs are ready':ready===0?'Creating your photographs':ready+' of '+progressBatchSize+' photographs ready';
}
function renderResults(){
 const holder=$('editorial-results'),strip=$('progress-results');holder.replaceChildren();
 for(const [index,result] of results.entries()){
  const box=document.createElement('div');box.className='result-card'+(result.selected?' is-selected':'');
  const img=document.createElement('img');img.alt='Editorial image '+(index+1);img.src=result.url;img.loading='lazy';box.append(img);
  const toggle=document.createElement('button');toggle.type='button';toggle.textContent=result.selected?'✓':'○';toggle.setAttribute('aria-label',(result.selected?'Deselect':'Select')+' editorial image '+(index+1));toggle.addEventListener('click',()=>{result.selected=!result.selected;renderResults()});box.append(toggle);
  const info=document.createElement('div');info.className='result-caption';info.textContent='Editorial '+String(index+1).padStart(2,'0');box.append(info);holder.append(box);
  // The generation contact sheet shows only photographs from the active batch.
 }
 const batch=results.slice(progressBatchStart,progressBatchStart+progressBatchSize);
 for(let index=0;index<progressBatchSize;index++){
  const result=batch[index],jobId=result?.jobId||'pending';
  if(strip.children[index]?.dataset.jobId===jobId)continue;
  const frame=document.createElement('div');frame.dataset.jobId=jobId;
  frame.className='generation-frame'+(result?' is-ready':'');
  frame.setAttribute('aria-label',result?'Photograph '+(index+1)+' ready':'Photograph '+(index+1)+' pending');
  if(result){const photo=document.createElement('img');photo.src=result.url;photo.alt='';photo.loading='lazy';frame.append(photo)}
  else{const pending=document.createElement('span');pending.className='generation-frame-number';pending.textContent=String(index+1).padStart(2,'0');frame.append(pending)}
  const label=document.createElement('small');label.textContent=String(index+1).padStart(2,'0');frame.append(label);
  if(strip.children[index])strip.children[index].replaceWith(frame);else strip.append(frame);
 }
 while(strip.children.length>progressBatchSize)strip.lastElementChild.remove();
 strip.setAttribute('aria-label',batch.length+' of '+progressBatchSize+' editorial photographs ready');
 if(step===5)updateGenerationProgress();
 $('result-summary').textContent=results.length+' of '+chosenCount+' editorial images created. '+(results.length<chosenCount?'You can generate another set of four after reviewing its credit cost.':'Series complete.');
 $('create-variations').textContent=results.length<chosenCount?'Generate next '+Math.min(4,chosenCount-results.length)+' images':'Generate variations';
}
async function showJob(job){
 if(job.status==='completed'&&job.outputId){
   const blob=await fetchBlob('/api/assets/'+encodeURIComponent(job.outputId));
   if(!blob.type.startsWith('image/'))throw Error('The completed output was not an image.');
   if(!results.some(r=>r.jobId===job.id)){results.push({jobId:job.id,blob,url:URL.createObjectURL(blob),selected:true});renderResults();}
 }else if(job.status==='failed'||job.status==='resolved')throw Error(job.error||'An image generation failed. Review your History for refunded credits.');
 else if(job.status==='uncertain'){uncertain=true;throw Error('One job needs account review. Check Image Studio History before making any more requests.');}
}
function sleep(ms){return new Promise(resolve=>setTimeout(resolve,ms))}
async function pollJob(id,version){
 let tries=0;
 while(version===epoch){
  const {job}=await api('/api/jobs/'+encodeURIComponent(id));if(!job||job.id!==id)throw Error('Job record is unavailable. Check Image Studio History.');
  if(job.status==='completed'||job.status==='failed'||job.status==='resolved'||job.status==='uncertain'){await showJob(job);return}
  if(!activeStates.has(job.status))throw Error('Generation state '+job.status+' needs review in History.');
  if(++tries>120)throw Error('The job is still processing. Open History to check the result; do not submit it again.');
  await sleep(4000);
 }
}
async function submitBatch(){
 if(submitting||uncertain||!quote)return;
 const frozen=quote;quote=null;
 if(frozen.revision!==revision||frozen.quotes.some(q=>!validQuote(q))){invalidateQuote();status('The credit cost is refreshing. Check it before generating.',true);return}
 if(!profile){status('Sign in again to confirm the charge.',true);return}
 submitting=true;clearTimeout(quoteExpiryTimer);progressBatchStart=results.length;progressBatchSize=frozen.quotes.length;go(5);renderResults();updateGenerationProgress('submitting');const version=epoch;
 try{
  const started=[];
  // Submit the four distinct bound quotes promptly before any one image
  // finishes, so the remaining quotes do not expire while the first runs.
  for(const [index,q] of frozen.quotes.entries()){
   updateGenerationProgress('submitting');
   $('batch-status').textContent='Submitting '+(index+1)+' of '+frozen.quotes.length+' confirmed images.';
   let response;
   // Never retry a paid submission. On uncertainty, stop and send the user to History.
   try{response=await api('/api/jobs',{method:'POST',body:{quoteId:q.id,confirm:true}})}
   catch(error){uncertain=true;throw Error('Submission was not confirmed: '+error.message+' Check Image Studio History. Do not submit again until its status is clear.');}
   if(!response.job?.id){uncertain=true;throw Error('No job receipt. Check Image Studio History before continuing.');}
   activeJobs.push(response.job.id);started.push(response.job.id);
  }
  $('batch-status').textContent='All '+started.length+' jobs submitted. Each photograph will appear below as it finishes.';
  updateGenerationProgress();
  // Poll accepted IDs only. No paid submission can be repeated by polling.
  await Promise.all(started.map(id=>pollJob(id,version)));
  activeJobs=[];
  go(6);status('Editorial images are saved to your PV LAB account.');
 }catch(error){
  // A request may have reached the provider even when polling or network I/O fails.
  // Freeze further payments until the user checks the authoritative job History.
  if(activeJobs.length)uncertain=true;
  status(error.message,true);$('batch-status').textContent=error.message;renderResults();
  if(results.length){go(6);status(error.message,true)}
 }finally{submitting=false;generationVideo.pause();syncGenerateAction()}
}
function pushZipPart(parts,values){parts.push(new Uint8Array(values))}
function crc32(bytes){let c=0xffffffff;for(const byte of bytes){c^=byte;for(let i=0;i<8;i++)c=(c>>>1)^(0xedb88320&-(c&1))}return(c^0xffffffff)>>>0}
function le16(n){return[n&255,(n>>>8)&255]}function le32(n){return[n&255,(n>>>8)&255,(n>>>16)&255,(n>>>24)&255]}
async function makeZip(selected){
 const encoder=new TextEncoder(),parts=[],central=[];let offset=0;
 for(const [index,item] of selected.entries()){
  const bytes=new Uint8Array(await item.blob.arrayBuffer()),name=encoder.encode('PVLAB-EDITORIAL-'+String(index+1).padStart(2,'0')+(item.blob.type==='image/jpeg'?'.jpg':item.blob.type==='image/webp'?'.webp':'.png')),crc=crc32(bytes);
  const local=new Uint8Array([...le32(0x04034b50),...le16(20),...le16(0),...le16(0),...le16(0),...le16(0),...le32(crc),...le32(bytes.length),...le32(bytes.length),...le16(name.length),...le16(0)]);
  parts.push(local,name,bytes);
  central.push(new Uint8Array([...le32(0x02014b50),...le16(20),...le16(20),...le16(0),...le16(0),...le16(0),...le16(0),...le32(crc),...le32(bytes.length),...le32(bytes.length),...le16(name.length),...le16(0),...le16(0),...le16(0),...le16(0),...le32(0),...le32(offset)]),name);
  offset+=local.length+name.length+bytes.length;
 }
 const centralSize=central.reduce((n,v)=>n+v.length,0);parts.push(...central,new Uint8Array([...le32(0x06054b50),...le16(0),...le16(0),...le16(selected.length),...le16(selected.length),...le32(centralSize),...le32(offset),...le16(0)]));
 return new Blob(parts,{type:'application/zip'});
}
async function downloadSelected(){
 const selected=results.filter(r=>r.selected);if(!selected.length){status('Select one or more results first.',true);return}
 const blob=await makeZip(selected),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='PVLAB-Full-Editorial-'+new Date().toISOString().slice(0,10)+'.zip';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
}
const mobileMenu=$('editorial-mobile-menu'),siteHeader=document.querySelector('.editorial-header');
function closeMobileMenu(){siteHeader.classList.remove('menu-open');mobileMenu.setAttribute('aria-expanded','false');mobileMenu.setAttribute('aria-label','Open site navigation')}
mobileMenu.addEventListener('click',()=>{const expanded=siteHeader.classList.toggle('menu-open');mobileMenu.setAttribute('aria-expanded',String(expanded));mobileMenu.setAttribute('aria-label',expanded?'Close site navigation':'Open site navigation')});
document.addEventListener('keydown',event=>{if(event.key==='Escape')closeMobileMenu()});
siteHeader.querySelector('nav').addEventListener('click',event=>{if(event.target.closest('a'))closeMobileMenu()});
document.addEventListener('click',event=>{if(!siteHeader.contains(event.target))closeMobileMenu()});
$('editorial-start').addEventListener('click',()=>{go(1);status('')});
$('step-back').addEventListener('click',()=>{if(!submitting){go(previousEditorialStep(step,Boolean(curatedWorld)));status('')}});
$('editorial-top-back').addEventListener('click',()=>{if(!submitting){go(previousEditorialStep(step,Boolean(curatedWorld)));status('')}});
$('step-next').addEventListener('click',()=>{if(submitting)return;if(step===4)return;if(validateStep()){go(nextEditorialStep(step,Boolean(curatedWorld)));status('')}});
$('editorial-generate').addEventListener('click',()=>void generateEditorial().catch(error=>status(error.message,true)));
$('editorial-reset').addEventListener('click',()=>{if(submitting){status('A paid generation is running. Open History before starting another.',true);return}resetAll()});
for(const b of document.querySelectorAll('[data-sample-kind="model"]'))b.addEventListener('click',()=>void toggleSample(b));
for(const b of document.querySelectorAll('[data-source-view]'))b.addEventListener('click',()=>setIdentitySource(b.dataset.sourceView));
for(const b of document.querySelectorAll('[data-style-view]'))b.addEventListener('click',()=>{
 stopStylingWheelCoast();
 $('panel-style').dataset.styleMode=b.dataset.styleView;
 renderStylingFooter();
 for(const t of document.querySelectorAll('[data-style-view]')){const active=t===b;t.classList.toggle('is-selected',active);t.setAttribute('aria-pressed',String(active))}
 if(b.dataset.styleView==='upload')$('add-outfits').focus();
 if(b.dataset.styleView==='describe')$('styling-direction').focus();
});
for(const b of document.querySelectorAll('[data-edit-step]'))b.addEventListener('click',()=>{if(!submitting)go(Number(b.dataset.editStep))});

function updateCastCarouselControls(){
 for(const [trackId,prevId,nextId] of [
  ['editorial-cast-track','editorial-cast-prev','editorial-cast-next'],
  ['saved-character-gallery','editorial-saved-prev','editorial-saved-next'],
  ['outfit-gallery','editorial-outfit-prev','editorial-outfit-next'],
  ['direction-cards','editorial-world-prev','editorial-world-next']
 ]){
  const track=$(trackId);if(!track)continue;
  const max=Math.max(0,track.scrollWidth-track.clientWidth);
  $(prevId).disabled=max<4||track.scrollLeft<=3;
  $(nextId).disabled=max<4||track.scrollLeft>=max-3;
 }
}
// Mouse-wheel momentum only. Trackpad and touch retain their native scrolling.
// A single eased target for all desktop vertical wheel deltas. Unlike the
// old double-movement path, no instant jump or size-dependent velocity tail.
const castingReducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const castingWheelMotion={frame:0,target:0,position:0,lastFrame:0};
function stopCastingWheelCoast(){
 if(castingWheelMotion.frame)cancelAnimationFrame(castingWheelMotion.frame);
 castingWheelMotion.frame=0;castingWheelMotion.lastFrame=0;
 castingWheelMotion.target=$('editorial-cast-track')?.scrollLeft||0;
}
function coastCastingWheel(now){
 castingWheelMotion.frame=0;
 if(document.hidden||step!==1||$('panel-model').dataset.modelMode!=='casting'||castingReducedMotion.matches){
  stopCastingWheelCoast();return;
 }
 const track=$('editorial-cast-track'),max=Math.max(0,track.scrollWidth-track.clientWidth);
 if(max<=4){stopCastingWheelCoast();return;}
 const dt=castingWheelMotion.lastFrame?Math.min(40,Math.max(1,now-castingWheelMotion.lastFrame)):16;
 castingWheelMotion.lastFrame=now;
 castingWheelMotion.target=Math.max(0,Math.min(max,castingWheelMotion.target));
 const distance=castingWheelMotion.target-castingWheelMotion.position;
 if(Math.abs(distance)<.65){
  track.scrollLeft=castingWheelMotion.target;
  stopCastingWheelCoast();return;
 }
 // Keep fractional motion between frames when Chromium rounds scrollLeft to a pixel.
 castingWheelMotion.position+=distance*(1-Math.exp(-dt/105));
 track.scrollLeft=castingWheelMotion.position;
 castingWheelMotion.frame=requestAnimationFrame(coastCastingWheel);
}
function moveCastCarousel(direction,source){
 if(source==='outfit')stopStylingWheelCoast();else if(source!=='world')stopCastingWheelCoast();
 const track=$(source==='world'?'direction-cards':source==='outfit'?'outfit-gallery':source==='saved'?'saved-character-gallery':'editorial-cast-track');if(!track)return;
 const first=track.querySelector(source==='world'?'.direction-card':source==='outfit'?'.atelier-look:not([hidden])':'.atelier-reference:not([hidden])');
 const gap=parseFloat(getComputedStyle(track).columnGap)||12;
 const distance=(first?.getBoundingClientRect().width||220)+gap;
 track.scrollBy({left:direction*distance,behavior:castingReducedMotion.matches?'instant':'smooth'});
}
function handleCastingWheel(event){
 // Vertical wheel input within the gallery moves portraits, not the page.
 // Native horizontal trackpad gestures, touch and browser zoom remain untouched.
 if(step!==1||$('panel-model').dataset.modelMode!=='casting'||event.ctrlKey||event.metaKey||innerWidth<=800)return;
 if(!event.deltaY||Math.abs(event.deltaX)>=Math.abs(event.deltaY))return;
 const track=$('editorial-cast-track'),max=Math.max(0,track.scrollWidth-track.clientWidth);
 if(max<=4)return;
 // Consume wheel at both edges too, preventing a sudden vertical page jump.
 event.preventDefault();
 const delta=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?track.clientWidth:1);
 if(castingReducedMotion.matches){
  stopCastingWheelCoast();
  track.scrollLeft=Math.max(0,Math.min(max,track.scrollLeft+delta));return;
 }
 if(!castingWheelMotion.frame){
  castingWheelMotion.position=track.scrollLeft;
  castingWheelMotion.target=track.scrollLeft;
  castingWheelMotion.lastFrame=0;
 }
 castingWheelMotion.target=Math.max(0,Math.min(max,castingWheelMotion.target+delta));
 if(!castingWheelMotion.frame)castingWheelMotion.frame=requestAnimationFrame(coastCastingWheel);
}
// Styling uses the same exponential, frame-rate independent wheel
// as Identity, with independent motion state so switching steps cannot
// leave animation frames running against a hidden track.
const stylingWheelMotion={frame:0,target:0,lastFrame:0};
function stopStylingWheelCoast(){
 if(stylingWheelMotion.frame)cancelAnimationFrame(stylingWheelMotion.frame);
 stylingWheelMotion.frame=0;stylingWheelMotion.lastFrame=0;
 stylingWheelMotion.target=$('outfit-gallery')?.scrollLeft||0;
}
function coastStylingWheel(now){
 stylingWheelMotion.frame=0;
 if(document.hidden||step!==2||$('panel-style').dataset.styleMode==='upload'||
    $('panel-style').dataset.styleMode==='describe'||castingReducedMotion.matches){
  stopStylingWheelCoast();return;
 }
 const track=$('outfit-gallery'),max=Math.max(0,track.scrollWidth-track.clientWidth);
 if(max<=4){stopStylingWheelCoast();return;}
 const dt=stylingWheelMotion.lastFrame?Math.min(40,Math.max(1,now-stylingWheelMotion.lastFrame)):16;
 stylingWheelMotion.lastFrame=now;
 stylingWheelMotion.target=Math.max(0,Math.min(max,stylingWheelMotion.target));
 const distance=stylingWheelMotion.target-track.scrollLeft;
 if(Math.abs(distance)<.65){
  track.scrollLeft=stylingWheelMotion.target;stopStylingWheelCoast();return;
 }
 const eased=track.scrollLeft+distance*(1-Math.exp(-dt/105));
 track.scrollLeft=Math.max(0,Math.min(max,eased));
 stylingWheelMotion.frame=requestAnimationFrame(coastStylingWheel);
}
function handleStylingWheel(event){
 if(step!==2||$('panel-style').dataset.styleMode==='upload'||
    $('panel-style').dataset.styleMode==='describe'||
    event.ctrlKey||event.metaKey||innerWidth<=800)return;
 if(!event.deltaY||Math.abs(event.deltaX)>=Math.abs(event.deltaY))return;
 const track=$('outfit-gallery'),max=Math.max(0,track.scrollWidth-track.clientWidth);
 if(max<=4)return;
 event.preventDefault();
 const delta=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?track.clientWidth:1);
 if(castingReducedMotion.matches){
  stopStylingWheelCoast();
  track.scrollLeft=Math.max(0,Math.min(max,track.scrollLeft+delta));return;
 }
 if(!stylingWheelMotion.frame){
  stylingWheelMotion.target=track.scrollLeft;stylingWheelMotion.lastFrame=0;
 }
 stylingWheelMotion.target=Math.max(0,Math.min(max,stylingWheelMotion.target+delta));
 if(!stylingWheelMotion.frame)stylingWheelMotion.frame=requestAnimationFrame(coastStylingWheel);
}
function setupCastCarousel(){
 for(const [source,trackId,prevId,nextId] of [
  ['casting','editorial-cast-track','editorial-cast-prev','editorial-cast-next'],
  ['saved','saved-character-gallery','editorial-saved-prev','editorial-saved-next'],
  ['outfit','outfit-gallery','editorial-outfit-prev','editorial-outfit-next'],
  ['world','direction-cards','editorial-world-prev','editorial-world-next']
 ]){
  const track=$(trackId);
  $(prevId).addEventListener('click',()=>moveCastCarousel(-1,source));
  $(nextId).addEventListener('click',()=>moveCastCarousel(1,source));
  track.addEventListener('scroll',updateCastCarouselControls,{passive:true});
  if('ResizeObserver' in window)new ResizeObserver(updateCastCarouselControls).observe(track);
 }
 if('MutationObserver' in window)new MutationObserver(updateCastCarouselControls)
  .observe($('saved-character-gallery'),{childList:true});
 // New pointer gestures and native horizontal scrolling cancel residual coast.
 $('casting-reference-gallery').addEventListener('pointerdown',stopCastingWheelCoast,{passive:true});
 $('editorial-cast-track').addEventListener('wheel',event=>{
  if(Math.abs(event.deltaX)>Math.abs(event.deltaY))stopCastingWheelCoast();
 },{passive:true});
 castingReducedMotion.addEventListener('change',stopCastingWheelCoast);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopCastingWheelCoast()});
 // Wheel over the entire casting gallery advances portraits, not the pinned tile.
 $('casting-reference-gallery').addEventListener('wheel',handleCastingWheel,{passive:false});
 // The Styling outfit track uses the same wheel response and native touch swipe.
 $('outfit-gallery').addEventListener('wheel',handleStylingWheel,{passive:false});
 $('editorial-outfit-rail').addEventListener('pointerdown',stopStylingWheelCoast,{passive:true});
 $('outfit-gallery').addEventListener('wheel',event=>{
  if(Math.abs(event.deltaX)>Math.abs(event.deltaY))stopStylingWheelCoast();
 },{passive:true});
 castingReducedMotion.addEventListener('change',stopStylingWheelCoast);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopStylingWheelCoast()});
 document.addEventListener('keydown',event=>{
  if(step!==2||!['ArrowLeft','ArrowRight'].includes(event.key))return;
  if(event.ctrlKey||event.altKey||event.metaKey)return;
  const focus=document.activeElement,track=$('outfit-gallery');
  if(focus?.closest('input,textarea,select,[contenteditable="true"]'))return;
  if(!track.contains(focus))return;
  event.preventDefault();
  moveCastCarousel(event.key==='ArrowRight'?1:-1,'outfit');
 });
 const worldTrack=$('direction-cards');
 worldTrack.addEventListener('keydown',event=>{
  if(step!==3||!['ArrowLeft','ArrowRight'].includes(event.key)||event.ctrlKey||event.altKey||event.metaKey)return;
  event.preventDefault();moveCastCarousel(event.key==='ArrowRight'?1:-1,'world');
 });
 worldTrack.addEventListener('wheel',event=>{
  if(step!==3||innerWidth<=800||event.ctrlKey||event.metaKey||!event.deltaY||Math.abs(event.deltaX)>=Math.abs(event.deltaY))return;
  const max=worldTrack.scrollWidth-worldTrack.clientWidth;
  if(max<=4||(event.deltaY<0&&worldTrack.scrollLeft<=0)||(event.deltaY>0&&worldTrack.scrollLeft>=max-1))return;
  event.preventDefault();worldTrack.scrollLeft+=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?worldTrack.clientWidth:1);
 },{passive:false});
 window.addEventListener('resize',()=>{updateCastCarouselControls();if(step===2||step===3)renderStylingFooter()});
 document.addEventListener('keydown',event=>{
  if(step!==1||!['ArrowLeft','ArrowRight'].includes(event.key))return;
  if(event.ctrlKey||event.altKey||event.metaKey)return;
  const focused=document.activeElement;
  if(focused?.closest('input,textarea,select,[contenteditable="true"]'))return;
  const source=$('panel-model').dataset.modelMode==='saved'?'saved':'casting';
  const gallery=source==='saved'?$('editorial-saved-rail'):$('casting-reference-gallery');
  if(gallery.hidden)return;
  const inside=gallery.contains(focused);
  const hovered=gallery.matches(':hover')&&(focused===document.body||focused===document.documentElement);
  if(!inside&&!hovered)return;
  event.preventDefault();
  moveCastCarousel(event.key==='ArrowRight'?1:-1,source);
 });
 requestAnimationFrame(updateCastCarouselControls);
}
setupCastCarousel();

$('editorial-composition-toggle').addEventListener('click',()=>{
 const shelf=$('editorial-casting-controls'),folded=shelf.classList.toggle('is-collapsed');
 const toggle=$('editorial-composition-toggle');
 toggle.setAttribute('aria-expanded',String(!folded));
 toggle.setAttribute('aria-label',folded?'Expand composition options':'Collapse composition options');
});
$('model-drop').addEventListener('click',()=>openModelPicker());
$('model-drop').addEventListener('dragover',event=>event.preventDefault());
$('model-drop').addEventListener('drop',event=>{event.preventDefault();addFiles('model',event.dataTransfer.files)});

for(const id of ['add-outfits','editorial-outfit-pinned-upload','editorial-outfit-upload-action','styling-footer-add'])$(id).addEventListener('click',requestOutfitUpload);
$('styling-clear-outfits').addEventListener('click',()=>{if(activeWardrobeGroup())setWardrobe(activeWardrobeGroup().id,null)});
for(const button of document.querySelectorAll('[data-cast-composition]'))button.addEventListener('click',()=>{if(submitting||uncertain)return;const previous=castComposition;castComposition=button.dataset.castComposition;
 if(totalReferences()>10){castComposition=previous;status('A group photograph would exceed ten references. Remove a reference before changing composition.',true);return}invalidateQuote();renderCastingControls();updateSeriesSummary()});
$('editorial-mobile-upload').addEventListener('click',()=>openModelPicker());
$('editorial-mobile-search').addEventListener('click',()=>{
 const toggle=$('editorial-mobile-search'),panel=$('panel-model');
 const open=toggle.getAttribute('aria-expanded')!=='true';
 toggle.setAttribute('aria-expanded',String(open));
 panel.classList.toggle('is-search-open',open);
 if(open)$('editorial-cast-search').focus();
 else{$('editorial-cast-search').value='';filterCastingGallery();}
});
$('editorial-cast-search').addEventListener('input',filterCastingGallery);
$('editorial-clear-cast').addEventListener('click',()=>{if(submitting)return;for(const group of [...modelGroups])removeModelGroup(group.id);status('')});
$('saved-outfit').addEventListener('click',()=>void openSaved('outfit'));
$('saved-location').addEventListener('click',()=>void openSaved('location'));
$('saved-elements-close').addEventListener('click',()=>$('saved-elements-dialog').close());
$('add-location').addEventListener('click',()=>$('location-files').click());
$('model-files').addEventListener('change',event=>{const target=modelUploadTarget;modelUploadTarget=null;addFiles('model',event.target.files,target);event.target.value=''});
$('outfit-files').addEventListener('change',event=>{
 const target=wardrobeUploadTarget||activeWardrobeGroup()?.id;wardrobeUploadTarget=null;
 if(target&&findModelGroup(target))assignWardrobeUpload(event.target.files,target);
 event.target.value='';
});
$('location-files').addEventListener('change',event=>{addFiles('location',event.target.files);event.target.value=''});
$('styling-direction').addEventListener('input',describeWardrobe);
for(const id of ['location-direction','editorial-prompt','editorial-model','editorial-resolution'])$(id).addEventListener('input',()=>{invalidateQuote();updateSeriesSummary()});
for(const id of ['garment-guide','mood-guide'])$(id).addEventListener('input',()=>{invalidateQuote();refreshSliderLabels()});

$('count-options').addEventListener('click',event=>{const b=event.target.closest('[data-count]');if(!b)return;chosenCount=Number(b.dataset.count);invalidateQuote();updateOptions()});
$('ratio-options').addEventListener('click',event=>{const b=event.target.closest('[data-ratio]');if(!b)return;chosenRatio=b.dataset.ratio;invalidateQuote();updateOptions()});
for(const tab of document.querySelectorAll('[data-direction-tab]'))tab.addEventListener('click',()=>{if(directionTab!==tab.dataset.directionTab)$('direction-cards').scrollLeft=0;directionTab=tab.dataset.directionTab;renderDirections()});
for(const id of ['editorial-time','editorial-atmosphere','editorial-palette'])$(id).addEventListener('change',()=>{invalidateQuote();updateSeriesSummary()});
$('download-selected').addEventListener('click',()=>void downloadSelected().catch(e=>status(e.message,true)));
$('create-variations').addEventListener('click',()=>{if(submitting||uncertain)return;if(results.length>=chosenCount&&chosenCount<12){chosenCount+=4;updateOptions()}go(4);status('Review the next set of four and its real credit price before generating.')});
$('edit-selection').addEventListener('click',()=>{location.assign('./studio.html?tool=retouch');});
$('progress-history').addEventListener('click',()=>location.assign('./studio.html?tool=image'));
$('editorial-signin').addEventListener('click',()=>void signIn().catch(e=>status(e.message,true)));
window.addEventListener('pagehide',()=>{for(const url of savedCharacterThumbnails.values())URL.revokeObjectURL(url);for(const url of objectUrls.values())URL.revokeObjectURL(url);for(const r of results)if(r.url)URL.revokeObjectURL(r.url)});
const entryUrl=new URL(location.href),modelPhoto=entryUrl.searchParams.get('modelPhoto');
const directStart=entryUrl.searchParams.get('start')==='1'||Boolean(curatedWorld);
if(directStart){entryUrl.searchParams.delete('start');history.replaceState(history.state,'',entryUrl.href)}
if(curatedWorld){
 $('editorial-world-preset').hidden=false;
 $('editorial-review-world').hidden=false;
 const rail=document.querySelector('.editorial-flow-rail [data-flow-step="4"] small');if(rail)rail.textContent='02';
 applyWorldDefaults();
}
renderDirections();renderFiles();updateOptions();refreshSliderLabels();updateSeriesSummary();setIdentitySource('casting');go(directStart?1:0);
if(curatedWorld)void loadWorldReferences();
if(modelPhoto){
 entryUrl.searchParams.delete('modelPhoto');history.replaceState(history.state,'',entryUrl.href);
 try{
  const photos=await takeModelPhotos(modelPhoto);addFiles('model',photos,null,'Your character');
  setIdentitySource('casting');
  go(1);status(photos.length+' character reference photo'+(photos.length===1?'':'s')+' loaded.');
 }catch(error){go(1);status(error.message,true)}
}
try{clerk=await loadLabAccount();await sync();clerk.addListener(()=>void sync())}catch(error){status('The account service is temporarily unavailable. You can still build your concept. '+error.message,true)}


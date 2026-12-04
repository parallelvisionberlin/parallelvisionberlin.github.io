import {notifyCharacterLibraryChanged,watchCharacterLibrary} from './character-library-events.js?v=20261203-1';
import {takeCharacterPortrait} from './character-portrait-handoff.js?v=20261203-1';
import {mountCharacterCreator} from './character-studio-create.js?v=20261203-identity2';
import {saveModelPhotos} from './editorial-model-handoff.js?v=20261102-eight-photos1';
import {loadLabAccount} from './native-account.js?v=20261103-browser-bootstrap1&createGallery=20261014-1&generateStable=20261014-1&studioAuth=20261015-1&providerPolicy=20261015-google-only1';
import {createSessionRequest} from './session-request.js?v=20261203-character-studio1';
import {openLabSignIn} from './auth-google.js?v=20261117-pv-google1';
const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search);
const publicCard=[...document.querySelectorAll('#cs-public-gallery .cs-card')].find(card=>new URL(card.href).searchParams.get('character')===query.get('character'));
const mobile=$('editorial-mobile-menu');
function closeMobile(){document.querySelector('.editorial-header').classList.remove('menu-open');mobile.setAttribute('aria-expanded','false');mobile.setAttribute('aria-label','Open site navigation');}
document.addEventListener('keydown',event=>{if(event.key==='Escape')closeMobile()});
document.addEventListener('click',event=>{if(!event.target.closest('.editorial-header,.pv-studios-panel'))closeMobile()});
mobile?.addEventListener('click',()=>{const next=mobile.getAttribute('aria-expanded')!=='true';mobile.setAttribute('aria-expanded',String(next));document.querySelector('.editorial-header').classList.toggle('menu-open',next);mobile.setAttribute('aria-label',next?'Close site navigation':'Open site navigation');});
let clerk,epoch=0,sessionId='',activePack=null,view='discover',controller=null;
let libraryLoad=null,sessionListener=false,pageActive=true,allPacks=[],creator=null;
const createPage=query.get('view')==='create'||query.get('createCharacter')==='1';
let portraitPending=createPage&&query.get('reviewPortrait')==='1',approvedPortrait=null;
const inEditorial=query.get('from')==='identity'&&window.parent!==window;
function tellEditorial(type){if(inEditorial)window.parent.postMessage({type},location.origin);}
function signIn(){if(clerk)openLabSignIn(clerk,{forceRedirectUrl:location.href,signInForceRedirectUrl:location.href,signUpForceRedirectUrl:location.href});}
const urls=new Set(),thumbnailRequests=new WeakMap();
let libraryRevision=0;
function releaseImages(container){
 for(const image of container.querySelectorAll('img')){if(urls.delete(image.src))URL.revokeObjectURL(image.src);}
}
const request=createSessionRequest({baseUrl:'https://parallel-vision-lab.parallelvision.workers.dev',getSession:()=>clerk?.session});
function clearPrivate(){
 epoch++;controller?.abort();controller=null;libraryLoad=null;allPacks=[];approvedPortrait=null;creator?.reset();
 $('cs-analyze-retry').hidden=true;$('cs-analyze-retry').onclick=null;
 $('cs-private-status').textContent='';$('cs-signin').hidden=true;
 for(const url of urls)URL.revokeObjectURL(url);urls.clear();
 $('cs-private-track').replaceChildren();$('cs-identity').replaceChildren();
 if(activePack){$('cs-portrait').removeAttribute('src');$('cs-image').href='./studio.html?tool=image';$('cs-video').href='./studio.html?tool=video';$('cs-editorial').onclick=null;$('cs-name').textContent='';$('cs-profile').hidden=true;$('cs-discover').hidden=false;}
 activePack=null;$('cs-private-actions').hidden=true;
 $('cs-train').hidden=true;$('cs-train').removeAttribute('href');
}
function current(version,id){return version===epoch&&!!id&&clerk?.session?.id===id}
async function thumbnail(ref,img,version,id){
 const ticket={};thumbnailRequests.set(img,ticket);
 try{const response=await request('/api/assets/'+encodeURIComponent(ref.id)+'/thumbnail',{signal:controller?.signal});
 if(!response.ok)throw Error('Photo unavailable');
 const blob=await response.blob();if(!current(version,id)||!img.isConnected||thumbnailRequests.get(img)!==ticket)return;
 if(urls.delete(img.src))URL.revokeObjectURL(img.src);
 const url=URL.createObjectURL(blob);urls.add(url);img.src=url;
 }catch{if(current(version,id)&&thumbnailRequests.get(img)===ticket)img.alt='Reference unavailable';}
}
async function showTrainingIfAvailable(pack,version,id){
 try{
  const response=await request('/api/session',{signal:controller.signal});
  if(!response.ok)return;
  const profile=await response.json();
  if(!current(version,id)||activePack!==pack)return;
  if(profile.owner===true&&profile.customer!==true&&profile.config?.soulTrainingEnabled===true){
   $('cs-train').href='./studio.html?tool=image&trainCharacter='+encodeURIComponent(pack.id);
   $('cs-train').hidden=false;
  }
 }catch{ /* The optional owner action stays hidden if the capability check fails. */ }
}
function privateProfile(pack,version,id){
 if(!current(version,id))return;
 activePack=pack;view='profile';$('editorial-flow').hidden=true;$('cs-create-view').hidden=true;$('cs-discover').hidden=true;$('cs-profile').hidden=false;
 history.replaceState(history.state,'','?view=mine&character='+encodeURIComponent(pack.id)+(inEditorial?'&from=identity':''));
 const name=pack.name.split('|').slice(2).join('|');
 $('cs-name').textContent=name;$('cs-profile-label').textContent='PV LAB / MY CHARACTERS';
 $('cs-public-reference').hidden=true;$('cs-private-actions').hidden=false;$('cs-identity').hidden=false;releaseImages($('cs-identity'));$('cs-identity').replaceChildren();
 $('cs-status').textContent='';$('cs-analyze-retry').hidden=true;$('cs-portrait').removeAttribute('src');
 const front=pack.refs.find(r=>r.characterView==='face-front')||pack.refs[0];
 void thumbnail(front,$('cs-portrait'),version,id);
 for(const ref of pack.refs){
 const card=document.createElement('div');card.className='cs-card';const image=document.createElement('img');image.alt='Identity reference';
 const label=document.createElement('span');label.textContent=({'face-front':'Front','face-side':'Profile','face-profile':'Profile','face-three-quarter':'Three-quarter','body-front':'Full body','body-back':'Rear'})[ref.characterView]||'Reference';
 card.append(image,label);$('cs-identity').append(card);void thumbnail(ref,image,version,id);
 }
 for(const [button,tool] of [['cs-image','image'],['cs-video','video']])$(button).href='./studio.html?tool='+tool+'&useCharacter='+encodeURIComponent(pack.id);
 $('cs-train').hidden=true;$('cs-train').removeAttribute('href');
 void showTrainingIfAvailable(pack,version,id);
 $('cs-editorial').textContent=inEditorial?'Return to Identity':'Use in Full Editorial';
 $('cs-editorial').onclick=()=>{if(!current(version,id))return;if(inEditorial)tellEditorial('pv-character-return');else location.assign('./full-editorial.html?start=1&useCharacter='+encodeURIComponent(pack.id));};
}
function sessionChanged(){
 const next=clerk?.session?.id||'';
 if(next===sessionId)return;
 sessionId=next;
 clearPrivate();
 if(!pageActive)return;
 if(view==='profile'||view==='mine')myCharacters();
 else prepareLibrary();
}
function prepareLibrary(){
 if(libraryLoad)return;
 const version=epoch;
 $('cs-private-status').textContent='Loading your characters…';
 libraryLoad=loadLibrary(version).catch(error=>{
  if(version!==epoch)return;
  libraryLoad=null;creator?.account('error',error.message||'Could not load your library.');
  $('cs-private-status').textContent=error.message||'Could not load your characters.';
 });
}
async function loadLibrary(version){
 const account=await loadLabAccount();
 if(version!==epoch)return;
 clerk=account;
 const id=clerk?.session?.id||'';
 sessionId=id;
 if(!sessionListener){
  sessionListener=true;
  clerk.addListener(sessionChanged);
 }
 if(version!==epoch)return;
 const status=$('cs-private-status');
 if(!clerk.isSignedIn||!id){
  status.textContent='Sign in to view your private characters.';
  $('cs-signin').hidden=false;creator?.account('guest');
  return;
 }
 controller=new AbortController();
 const revision=++libraryRevision,data=await readPacks();
 if(!current(version,id))return;
 if(revision===libraryRevision)renderPacks(data,version,id);
 if(!portraitPending){creator?.account('ready');return;}
 approvedPortrait??=takeCharacterPortrait(id);
 let message='Reopen the portrait in Image Studio to use it here, or upload photos below.';
 if(approvedPortrait){
  const signal=AbortSignal.any([controller.signal,AbortSignal.timeout(20000)]);
  const response=await request('/api/assets/'+encodeURIComponent(approvedPortrait)+'/thumbnail',{signal});
  if(!response.ok&&response.status!==404)throw Error('Could not load your selected portrait. Retry loading.');
  if(response.ok){
   const preview=await response.blob();
   if(!current(version,id))return;
   if(!preview.size||!preview.type.startsWith('image/'))throw Error('Could not read the portrait preview. Retry loading.');
   creator.addApprovedPortrait(approvedPortrait,preview);
   message='Portrait added. Choose its angle if known, enter a name and confirm to save.';
  }
 }
 if(!current(version,id))return;
 portraitPending=false;approvedPortrait=null;
 const url=new URL(location.href);url.searchParams.delete('reviewPortrait');history.replaceState(history.state,'',url);
 creator.account('ready',message);
}
async function readPacks(){
 const version=epoch,id=sessionId;
 const signal=AbortSignal.any([controller.signal,AbortSignal.timeout(20000)]);
 let response=await request('/api/packs',{signal});
 if(response.status===409&&response.headers.get('X-PV-Lab-Onboarding')==='required'&&current(version,id)){
  await privateApi('/api/session');
  if(!current(version,id))throw Error('Session changed.');
  response=await request('/api/packs',{signal});
 }
 if(!response.ok)throw Error('Could not load your characters.');
 const data=await response.json();if(!current(version,id))throw Error('Session changed.');
 if(!Array.isArray(data.packs))throw Error('Could not read your character library.');
 return data.packs;
}
async function privateApi(path,{method='GET',headers={},body}={}){
 const version=epoch,id=sessionId;
 if(!current(version,id))throw Error('Sign in to save a character.');
 if(body!==undefined&&!(body instanceof Blob)){headers={...headers,'Content-Type':'application/json'};body=JSON.stringify(body);}
 const signal=AbortSignal.any([controller.signal,AbortSignal.timeout(65000)]);
 const response=await request(path,{method,headers,body,signal,credentials:'omit',cache:'no-store'});
 const data=await response.json().catch(()=>({}));if(!current(version,id))throw Error('Session changed.');
 if(!response.ok)throw Error(data.error||'The request failed. Please try again.');
 return data;
}
function renderPacks(data,version,id){
 allPacks=data;
 const packs=data.filter(p=>typeof p.id==='string'&&typeof p.name==='string'&&p.name.startsWith('PVSCENE1|characters|')&&Array.isArray(p.refs)&&p.refs.length&&p.refs.every(r=>typeof r.id==='string'));
 const status=$('cs-private-status');status.textContent=packs.length?'':'No saved characters yet.';
 releaseImages($('cs-private-track'));$('cs-private-track').replaceChildren();
 const covers=[];
 for(const pack of packs){
  const button=document.createElement('button');button.type='button';button.className='cs-card atelier-reference';
  const image=document.createElement('img');image.alt='';
  const label=document.createElement('span');label.textContent=pack.name.split('|').slice(2).join('|');
  button.append(image,label);$('cs-private-track').append(button);
  button.onclick=()=>privateProfile(pack,version,id);
  covers.push({ref:pack.refs.find(r=>r.characterView==='face-front')||pack.refs[0],image});
 }
 // Start with the first cards and limit background traffic while Discover is visible.
 let nextCover=0;
 async function loadCovers(){
  while(nextCover<covers.length&&current(version,id)){
   const {ref,image}=covers[nextCover++];
   await thumbnail(ref,image,version,id);
  }
 }
 for(let i=0;i<Math.min(4,covers.length);i++)void loadCovers();
 const selected=new URLSearchParams(location.search).get('character');if(view==='mine'&&selected){const pack=packs.find(pack=>pack.id===selected);if(pack)privateProfile(pack,version,id);else status.textContent='Character not available in your account.';}
}
function libraryTab(mine){
 if(clerk&&(clerk.session?.id||'')!==sessionId)sessionChanged();
 if($('panel-model').classList.contains('cs-create-mode')){
  $('panel-model').classList.remove('cs-create-mode');$('model-heading').textContent='Character Studio';$('cs-mobile-title').textContent='Character Studio';
  $('cs-tagline').textContent="Create someone who doesn't exist.";$('cs-cover').src='./visuals/character-casting/copper-inertia.webp';$('cs-create-back').hidden=true;
 }
 view=mine?'mine':'discover';
 $('editorial-flow').hidden=false;$('cs-profile').hidden=true;$('cs-discover').hidden=false;$('cs-create-view').hidden=true;
 $('cs-public-gallery').hidden=mine;$('cs-private-gallery').hidden=!mine;$('cs-private-message').hidden=!mine;
 for(const [button,active] of [[$('cs-discover-tab'),!mine],[$('cs-mine-tab'),mine]]){
  button.classList.toggle('is-selected',active);button.setAttribute('aria-pressed',String(active));
 }
 prepareLibrary();
}
watchCharacterLibrary(()=>{
 const version=epoch,id=sessionId;if(!pageActive||!current(version,id))return;
 const revision=++libraryRevision;
 void readPacks().then(packs=>{if(current(version,id)&&revision===libraryRevision)renderPacks(packs,version,id);}).catch(()=>{});
});
function myCharacters(){libraryTab(true);}
$('cs-signin').onclick=signIn;
$('cs-mine-tab').onclick=()=>{history.replaceState(history.state,'','?view=mine');myCharacters();};
$('cs-discover-tab').onclick=()=>{history.replaceState(history.state,'',location.pathname);libraryTab(false);};
for(const track of document.querySelectorAll('.editorial-cast-track')){
 const rail=track.parentElement,prev=rail.querySelector('.is-previous'),next=rail.querySelector('.is-next');
 const update=()=>{const max=track.scrollWidth-track.clientWidth;prev.disabled=track.scrollLeft<3;next.disabled=track.scrollLeft>=max-3;};
 function move(direction){const card=track.firstElementChild;if(!card)return;
  const step=card.getBoundingClientRect().width+(parseFloat(getComputedStyle(track).columnGap)||0);
  track.scrollBy({left:step*direction,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}
 prev.onclick=()=>move(-1);next.onclick=()=>move(1);
 track.onkeydown=event=>{if(['ArrowLeft','ArrowRight'].includes(event.key)){event.preventDefault();move(event.key==='ArrowLeft'?-1:1);}};
 track.addEventListener('scroll',update,{passive:true});new ResizeObserver(update).observe(track);
 new MutationObserver(update).observe(track,{childList:true});update();
 track.addEventListener('wheel',event=>{
  if(innerWidth<=800||event.ctrlKey||event.metaKey||Math.abs(event.deltaX)>=Math.abs(event.deltaY))return;
  const previous=track.scrollLeft;track.scrollLeft+=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?track.clientWidth:1);
  if(previous!==track.scrollLeft)event.preventDefault();
 },{passive:false});
}
function analyzeProfile(pack,version,id){
 const visible=()=>current(version,id)&&activePack===pack;
 $('cs-analyze-retry').hidden=true;$('cs-status').textContent='Character saved. Preparing visual profile…';
 void privateApi('/api/elements/'+encodeURIComponent(pack.id)+'/analyze',{method:'POST'}).then(data=>{
  if(!visible())return;
  if(!data.profile)throw Error('Visual profile unavailable.');
  pack.profile=data.profile;$('cs-status').textContent='Character saved. Visual profile ready.';
 }).catch(()=>{if(!visible())return;$('cs-status').textContent='Character saved. Optional visual analysis is unavailable.';
  $('cs-analyze-retry').hidden=false;$('cs-analyze-retry').onclick=()=>analyzeProfile(pack,version,id);});
}
function saved(pack,analyze){
 const version=epoch,id=sessionId;if(!current(version,id))return;
 libraryRevision++;notifyCharacterLibraryChanged();
 renderPacks([...allPacks.filter(p=>p.id!==pack.id),pack],version,id);privateProfile(pack,version,id);
 $('cs-status').textContent='Character saved.';window.scrollTo(0,0);$('cs-name').focus();
 tellEditorial('pv-character-saved');
 if(analyze&&!pack.profile)analyzeProfile(pack,version,id);
}
window.addEventListener('pagehide',()=>{pageActive=false;clearPrivate()});
window.addEventListener('pageshow',event=>{
 pageActive=true;if(!event.persisted||publicCard)return;
 if(new URLSearchParams(location.search).get('view')==='mine')myCharacters();else prepareLibrary();
});
if(createPage){
 view='create';$('panel-model').classList.add('cs-create-mode');$('cs-discover').hidden=true;$('cs-create-view').hidden=false;
 $('cs-mobile-title').textContent='Create Character';$('model-heading').textContent='Create Character';$('cs-tagline').textContent='Build a reusable creative identity.';
 $('cs-cover').src='./visuals/character-casting/cobalt-cast-20261111.jpg';$('cs-create-back').hidden=inEditorial;
 creator=mountCharacterCreator({getSession:()=>clerk?.session?.id||'',readPacks,request:privateApi,onSaved:saved,onSignIn:signIn,reload:prepareLibrary});
 prepareLibrary();
}else if(publicCard){
 const image=publicCard.querySelector('img'),name=image.alt,src=image.src;
 $('editorial-flow').hidden=true;$('cs-discover').hidden=true;$('cs-profile').hidden=false;
 $('cs-name').textContent=name;$('cs-portrait').src=src;$('cs-reference').src=src;$('cs-reference').alt=name+' casting reference';
 $('cs-editorial').onclick=async()=>{const button=$('cs-editorial');button.disabled=true;try{const response=await fetch(src);if(!response.ok)throw Error('Reference unavailable.');const blob=await response.blob();const id=await saveModelPhotos([new File([blob],name+'.'+(blob.type==='image/webp'?'webp':'jpg'),{type:blob.type})]);location.assign('./full-editorial.html?start=1&modelPhoto='+encodeURIComponent(id));}catch(error){$('cs-status').textContent=error.message;button.disabled=false;}};
}else if(query.get('view')==='mine')myCharacters();else prepareLibrary();

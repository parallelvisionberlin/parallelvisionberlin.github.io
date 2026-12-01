import {saveModelPhotos} from './editorial-model-handoff.js?v=20261102-eight-photos1';
import {loadLabAccount} from './native-account.js?v=20261103-browser-bootstrap1&createGallery=20261014-1&generateStable=20261014-1&studioAuth=20261015-1&providerPolicy=20261015-google-only1';
import {createSessionRequest} from './session-request.js?v=20261015-canonical-studio1';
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
let libraryLoad=null,sessionListener=false,pageActive=true;
const urls=new Set();
const request=createSessionRequest({baseUrl:'https://parallel-vision-lab.parallelvision.workers.dev',getSession:()=>clerk?.session});
function clearPrivate(){
 epoch++;controller?.abort();controller=null;libraryLoad=null;
 $('cs-private-status').textContent='';$('cs-signin').hidden=true;
 for(const url of urls)URL.revokeObjectURL(url);urls.clear();
 $('cs-private-track').replaceChildren();$('cs-identity').replaceChildren();
 if(activePack){$('cs-portrait').removeAttribute('src');$('cs-image').href='./studio.html?tool=image';$('cs-video').href='./studio.html?tool=video';$('cs-editorial').onclick=null;$('cs-name').textContent='';$('cs-profile').hidden=true;$('cs-discover').hidden=false;}
 activePack=null;$('cs-private-actions').hidden=true;
 $('cs-train').hidden=true;$('cs-train').removeAttribute('href');
}
function current(version,id){return version===epoch&&!!id&&clerk?.session?.id===id}
async function thumbnail(ref,img,version,id){
 try{const response=await request('/api/assets/'+encodeURIComponent(ref.id)+'/thumbnail',{signal:controller?.signal});
 if(!response.ok)throw Error('Photo unavailable');
 const blob=await response.blob();if(!current(version,id)||!img.isConnected)return;
 const url=URL.createObjectURL(blob);urls.add(url);img.src=url;
 }catch{if(current(version,id))img.alt='Reference unavailable';}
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
 activePack=pack;view='profile';$('cs-discover').hidden=true;$('cs-profile').hidden=false;
 history.replaceState(history.state,'','?view=mine&character='+encodeURIComponent(pack.id));
 const name=pack.name.split('|').slice(2).join('|');
 $('cs-name').textContent=name;$('cs-profile-label').textContent='PV LAB / MY CHARACTERS';
 $('cs-public-reference').hidden=true;$('cs-private-actions').hidden=false;$('cs-identity').hidden=false;$('cs-identity').replaceChildren();
 $('cs-status').textContent='';$('cs-portrait').removeAttribute('src');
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
 $('cs-editorial').onclick=()=>{if(current(version,id))location.assign('./full-editorial.html?start=1&useCharacter='+encodeURIComponent(pack.id))};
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
  libraryLoad=null;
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
  $('cs-signin').hidden=false;
  return;
 }
 controller=new AbortController();
 const response=await request('/api/packs',{signal:controller.signal});
 if(!response.ok)throw Error('Could not load your characters.');
 const data=await response.json();
 if(!current(version,id))return;
 const packs=(data.packs||[]).filter(p=>typeof p.id==='string'&&typeof p.name==='string'&&p.name.startsWith('PVSCENE1|characters|')&&Array.isArray(p.refs)&&p.refs.length&&p.refs.every(r=>typeof r.id==='string'));
 status.textContent=packs.length?'':'No saved characters yet.';
 const create=document.createElement('a');create.className='cs-create';create.href='./character-studio.html?view=create';create.textContent='+ Create character';$('cs-private-track').append(create);
 const covers=[];
 for(const pack of packs){
  const button=document.createElement('button');button.type='button';button.className='cs-card';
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
function myCharacters(){
 if(clerk&&(clerk.session?.id||'')!==sessionId)sessionChanged();
 view='mine';
 $('cs-profile').hidden=true;$('cs-discover').hidden=false;
 $('cs-public-gallery').hidden=true;$('cs-private-gallery').hidden=false;
 $('cs-discover-tab').removeAttribute('aria-current');$('cs-mine-tab').setAttribute('aria-current','page');
 prepareLibrary();
}
const hasLibraryTabs=!publicCard&&query.get('view')!=='create';
if(hasLibraryTabs)prepareLibrary();
$('cs-signin').onclick=()=>{if(clerk)openLabSignIn(clerk,{forceRedirectUrl:location.href,signInForceRedirectUrl:location.href,signUpForceRedirectUrl:location.href})};
$('cs-mine-tab').onclick=()=>{history.replaceState(history.state,'','?view=mine');void myCharacters()};
$('cs-discover-tab').onclick=()=>{view='discover';$('cs-profile').hidden=true;$('cs-discover').hidden=false;$('cs-private-gallery').hidden=true;$('cs-public-gallery').hidden=false;$('cs-mine-tab').removeAttribute('aria-current');$('cs-discover-tab').setAttribute('aria-current','page');history.replaceState(history.state,'',location.pathname)};
window.addEventListener('pagehide',()=>{pageActive=false;clearPrivate()});
window.addEventListener('pageshow',event=>{
 pageActive=true;
 if(!event.persisted||!hasLibraryTabs)return;
 if(new URLSearchParams(location.search).get('view')==='mine')myCharacters();
 else prepareLibrary();
});
if(query.get('view')==='create'){
 $('cs-discover').hidden=true;$('cs-create-view').hidden=false;
}else if(publicCard){
 const image=publicCard.querySelector('img'),name=image.alt,src=image.src;
 $('cs-discover').hidden=true;$('cs-profile').hidden=false;
 $('cs-name').textContent=name;$('cs-portrait').src=src;$('cs-reference').src=src;$('cs-reference').alt=name+' casting reference';
 $('cs-editorial').onclick=async()=>{const button=$('cs-editorial');button.disabled=true;try{const response=await fetch(src);if(!response.ok)throw Error('Reference unavailable.');const blob=await response.blob();const id=await saveModelPhotos([new File([blob],name+'.'+(blob.type==='image/webp'?'webp':'jpg'),{type:blob.type})]);location.assign('./full-editorial.html?start=1&modelPhoto='+encodeURIComponent(id));}catch(error){$('cs-status').textContent=error.message;button.disabled=false;}};
}else if(query.get('view')==='mine')void myCharacters();

$('cs-describe').addEventListener('submit',event=>{event.preventDefault();const prompt=$('cs-prompt').value.trim();if(!prompt)return;try{sessionStorage.setItem('pv-character-description-v1',JSON.stringify({prompt,at:Date.now()}));location.assign('./studio.html?tool=image&characterDescription=1');}catch{$('cs-describe-status').textContent='Could not transfer your description. Copy it into Image Studio instead.';}});

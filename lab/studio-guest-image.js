import {MOODS,moodPreviewURL} from './moods.js?ownerNightFlashRelight=20261107v1&v=20261018-girard-originals2&20261011-midnight-reverie1&flashStyle=20261018-inspiration1&seedreamlite=1&deckLabelCenter=1&filmDeck=2&filmOptics=2&hd=20261011&raveBudget=1&editorialHD=2&moodImageHD=1&moodDeckSpace=1&raveNight=4&syntheticBudget=1&hongKongRefs=4&dreamcore=7&syntheticRefs=1&raveIdentity=1&filmRevision=4&hkContinuity=4&hkScene=5&hkCinematography=1&midnightFlashV2=1&qwen3-zimage=1&nano21=1&moodLock=20261014-mood-consistency1&dreamBlur=20261024default80&filmCapture=20261016-preserve1&moodDefault2k=20261017v1&hkPhoto=20261018v1&hkVariants=20261018-real1&hkRestore=20261018v1&hkFidelity=20261018v2&hkAtmosphere=20261019v1&kreaMoods=20261020v1&hkCanon=20261020v1&hkImage3=20261020v1&hkLight=20261021v10&fisheye=20261020v1&fisheyeCover=20261021v1&hkRefs=20261023two1&dreamBlurBase=20261024v1&fisheyeY2K=20261024v1&eightiesTape=20261024v3&hyperPopMaterial=20261024v1&dreamBlurCover=20261024v1&hkCinema=20261025v1&dreamBlurExposure=20261102v2&nightFlashSoul=20261106v1&wonKarNight=20261106v1&nightFlashPreset=20261107v1&cinemaNatural=20261107v1&fallenAngel=20261112-syntaxfix1&seedream55=1&moodFilters=20261121-no-badges1&gptImage=20261125v1';
import {resolveInspirationSceneReference} from './inspiration-catalog-data.js?v=20261123-scene1&desertScene=20261125v1&moodPairs=20261125v2';
import {openLabSignIn} from './auth-google.js?v=20261117-pv-google1';
import {INSPIRATION_VARIATIONS,createInspirationRotation,CHROME_COUTURE_DEFAULTS,syncMoodInspirationPreview} from './inspiration-looks.js?v=20261019-chrome1&fisheyeCover=20261021v1&fisheyeY2K=20261024v1&chromeQwen20=20261031v1&dreamBlurExposure=20261102v2&sunFadeInspiration=20261104v1&promptSwitch=20261112v1&dreamcorePairs=20261125v1&moodPairs=20261125v2&fisheyeIdentity=20261125v1';
// Public-only Image Studio preview. No authentication, wallet or generation API calls.
const gate=document.getElementById('gate');
const composer=document.getElementById('pv-guest-composer');
const prompt=document.getElementById('pv-guest-prompt');
const cards=[...document.querySelectorAll('[data-guest-mood]')];
const moodButton=document.getElementById('pv-guest-moods');
const draftKey='pv-lab-guest-image-draft-v1';
const inspirationRotation=createInspirationRotation(sessionStorage);

const publicMoods=MOODS.filter(mood=>!mood.ownerOnly);
let selected='',guestScene=null,manualMood=false,moodDialog=null;
const selectedPublicMood=()=>publicMoods.find(mood=>mood.id===(selected==='chrome-couture'?'fashion-editorial':selected));
function showSelection(){
  for(const button of cards)button.setAttribute('aria-pressed',String(!manualMood&&button.dataset.guestMood===selected));
  const mood=selectedPublicMood();
  const label=moodButton?.querySelector('[data-guest-mood-label]');
  if(label)label.textContent=mood?.name||'Moods';
  if(moodButton){moodButton.classList.toggle('is-mood-selected',!!mood);moodButton.title=mood?'Change '+mood.name+' Mood':'Choose a Mood';}
  for(const choice of moodDialog?.querySelectorAll('[data-guest-mood-choice]')||[])
    choice.setAttribute('aria-pressed',String(choice.dataset.guestMoodChoice===(mood?.id||'')));
  // Guest UI only previews the authenticated model and does not submit a job.
  const chrome=selected==='chrome-couture';
  const model=composer?.querySelector('.pv-guest-model-label');
  const logo=composer?.querySelector('.pv-guest-model-symbol img');
  const resolution=document.getElementById('pv-guest-resolution');
  if(model)model.textContent=chrome?'Qwen Image 3.0':'Seedream 5.5';
  if(logo)logo.src=chrome?'./branding/qwen.svg':'./branding/bytedance.svg';
  if(resolution?.firstChild?.nodeType===3)resolution.firstChild.nodeValue=chrome?CHROME_COUTURE_DEFAULTS.resolution.toUpperCase()+' ':'1.5K ';
}
function storeDraft(){
  try{sessionStorage.setItem(draftKey,JSON.stringify({prompt:prompt.value.slice(0,5000),mood:selected,manualMood,moodIntensity:manualMood?(selectedPublicMood()?.defaultIntensity||60):null,sceneId:guestScene?.id||null,sceneCover:guestScene?.cover||null,at:Date.now()}));}catch{}
}
try{
  const saved=JSON.parse(sessionStorage.getItem(draftKey)||'null');
  if(saved&&Number.isFinite(saved.at)&&Date.now()-saved.at<30*60*1000&&saved.at<Date.now()+60000){
    prompt.value=typeof saved.prompt==='string'?saved.prompt.slice(0,5000):'';
    manualMood=saved.manualMood===true&&publicMoods.some(mood=>mood.id===saved.mood);
    selected=manualMood||Object.hasOwn(INSPIRATION_VARIATIONS,saved.mood)||saved.mood==='night-flash'?saved.mood:'';
    if(!manualMood)syncMoodInspirationPreview(selected,prompt.value);
    const scene=resolveInspirationSceneReference(saved.sceneId,saved.sceneCover);
    guestScene=scene?{id:scene.id,cover:scene.sceneReference}:null;
  }
}catch{}
showSelection();
cards.forEach(button=>button.addEventListener('click',()=>{
  const choice=inspirationRotation.select(button.dataset.guestMood,prompt.value,{replace:true,paired:true});
  if(!choice)return;
  selected=button.dataset.guestMood;
  manualMood=false;
  guestScene=null;drawPhotos();
  prompt.value=choice.prompt;
  syncMoodInspirationPreview(selected,choice.prompt);
  prompt.dispatchEvent(new Event('input',{bubbles:true}));
  prompt.scrollTop=0;
  showSelection();storeDraft();
  // Selecting a Mood prepares the prompt without invoking the iOS keyboard.
  // On phones bring the full editor and Generate button into view instead.
  if(window.matchMedia('(max-width:680px)').matches){
    if(document.activeElement===prompt)prompt.blur();
    // The phone editor is viewport-fixed. Calling scrollIntoView() on it
    // scrolls the document behind the dock and reveals an empty lower page.
    // Nonfixed fallback layouts retain the original reveal behavior.
    if(composer&&getComputedStyle(composer).position!=='fixed'){
      window.requestAnimationFrame(()=>composer.scrollIntoView({
        behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',
        block:'start'
      }));
    }
  }
  // Desktop also keeps focus on the chosen card. Editing starts only after
  // the user intentionally clicks the prompt deck.
}));
window.addEventListener('pv-inspiration-concept',event=>{
  const scene=event.detail;
  if(!scene||typeof scene.prompt!=='string'||!scene.prompt.trim()||!gate||gate.hidden)return;
  selected=scene.moodId==='night-flash'?'night-flash':'';
  manualMood=false;
  guestScene=typeof scene.sceneReference==='string'&&scene.sceneReference?{id:scene.id,cover:scene.sceneReference}:null;
  drawPhotos();
  prompt.value=scene.prompt.slice(0,5000);
  showSelection();
  // Catalog selections are programmatic writes: notify the same deck sizing
  // controller as typing or choosing a built-in Inspiration card.
  prompt.dispatchEvent(new Event('input',{bubbles:true}));
  prompt.scrollTop=0;
  storeDraft();
  scene.applied=true;
  if(window.matchMedia('(max-width:680px)').matches&&document.activeElement===prompt)prompt.blur();
});
prompt.addEventListener('input',storeDraft);

// Guest photos are previews held as File objects in this tab. They are never
// sent to R2 or a provider before the real authenticated Studio takes over.
const photoPicker=document.getElementById('pv-guest-image-file');
const photoStrip=document.getElementById('pv-guest-attachments');
const uploadButton=document.getElementById('pv-guest-add');
const baseButton=document.getElementById('pv-guest-base');
const photos=[];
let previewUrls=[];
window.__pvLabGuestFiles=photos;
const allowedPhotos=new Set(['image/png','image/jpeg','image/webp']);
function drawPhotos(){
  for(const url of previewUrls)URL.revokeObjectURL(url);
  previewUrls=[];
  photoStrip.replaceChildren();
  if(guestScene){
    const tile=document.createElement('div');tile.className='pv-guest-photo pv-guest-scene';
    const photo=document.createElement('img');photo.src=guestScene.cover;photo.alt='Scene Reference';
    const marker=document.createElement('span');marker.textContent='SCENE';marker.className='pv-guest-scene-marker';
    const remove=document.createElement('button');remove.type='button';
    remove.className='pv-guest-photo-remove';remove.textContent='×';remove.setAttribute('aria-label','Remove Scene Reference');
    remove.onclick=()=>{guestScene=null;drawPhotos();storeDraft();};
    tile.append(photo,marker,remove);photoStrip.append(tile);
  }
  for(const [index,file] of photos.entries()){
    const tile=document.createElement('div');
    tile.className='pv-guest-photo';
    const photo=document.createElement('img');
    const url=URL.createObjectURL(file);
    previewUrls.push(url);
    photo.src=url;
    photo.alt=file.name;
    const remove=document.createElement('button');
    remove.type='button';
    remove.className='pv-guest-photo-remove';
    remove.setAttribute('aria-label','Remove '+file.name);
    remove.textContent='×';
    remove.addEventListener('click',()=>{
      photos.splice(index,1);drawPhotos();storeDraft();
    });
    tile.append(photo,remove);
    photoStrip.append(tile);
  }
  photoStrip.hidden=photos.length===0&&!guestScene;
  window.dispatchEvent(new Event('pv-guest-photos-changed'));
}
drawPhotos();
function choosePhotos(){
  photoPicker?.click();
}
uploadButton?.addEventListener('click',choosePhotos);
baseButton?.addEventListener('click',choosePhotos);
photoPicker?.addEventListener('change',()=>{
  let issue='';
  for(const file of photoPicker.files||[]){
    if(photos.length>=8){issue='You can preview up to eight photographs.';break;}
    if(!allowedPhotos.has(file.type)||file.size===0||file.size>20*1024*1024){
      issue='Choose a JPEG, PNG or WebP photograph under 20 MB.';continue;
    }
    if(photos.some(item=>item.name===file.name&&item.size===file.size&&item.lastModified===file.lastModified))continue;
    photos.push(file);
  }
  photoPicker.value='';
  drawPhotos();storeDraft();
  const notice=document.getElementById('auth-status');
  if(notice)notice.textContent=issue||'Photos are ready on this device. Sign in only when you choose Generate.';
});
window.addEventListener('pagehide',()=>{
  for(const url of previewUrls)URL.revokeObjectURL(url);
  previewUrls=[];
});
// Public Mood selection is local-only. Use the canonical Mood list and
// the existing editorial gallery dialog styles, not the Inspiration scenes.
function chooseGuestMood(id){
  if(id!==''&&!publicMoods.some(mood=>mood.id===id))return false;
  selected=id;manualMood=!!id;
  // Keep the written direction, Scene reference and personal photos intact.
  showSelection();storeDraft();
  moodDialog?.close();
  return true;
}
function openGuestMoodPicker(){
  if(!gate||gate.hidden||gate.dataset.guestTool!=='image')return;
  if(!moodDialog){
    moodDialog=document.createElement('dialog');
    moodDialog.id='pv-guest-mood-picker';
    moodDialog.className='pv-inspiration-catalog';
    moodDialog.setAttribute('aria-labelledby','pv-guest-mood-picker-title');
    const header=document.createElement('div');header.className='pv-inspiration-catalog-header';
    const copy=document.createElement('div');
    const title=document.createElement('h2');title.id='pv-guest-mood-picker-title';title.textContent='Moods';
    copy.append(title);
    const close=document.createElement('button');close.type='button';close.className='pv-inspiration-catalog-close';close.textContent='Close';
    close.onclick=()=>moodDialog.close();header.append(copy,close);
    const filters=document.createElement('div');filters.className='pv-inspiration-catalog-filters';
    const none=document.createElement('button');none.type='button';none.textContent='No Mood';none.dataset.guestMoodChoice='';
    none.onclick=()=>chooseGuestMood('');filters.append(none);
    const scroll=document.createElement('div');scroll.className='pv-inspiration-catalog-scroll';
    const grid=document.createElement('div');grid.className='pv-inspiration-catalog-grid';
    for(const mood of publicMoods){
      const card=document.createElement('button');card.type='button';card.className='pv-inspiration-catalog-card';
      card.dataset.guestMoodChoice=mood.id;card.setAttribute('aria-label','Select '+mood.name);
      const image=document.createElement('img');image.src=moodPreviewURL(mood);image.alt='';image.loading='lazy';image.decoding='async';
      const name=document.createElement('strong');name.textContent=mood.name;
      const description=document.createElement('small');description.textContent=mood.description;
      card.append(image,name,description);card.onclick=()=>chooseGuestMood(mood.id);grid.append(card);
    }
    scroll.append(grid);moodDialog.append(header,filters,scroll);
    moodDialog.addEventListener('click',event=>{if(event.target===moodDialog)moodDialog.close();});
    moodDialog.addEventListener('close',()=>{moodButton.setAttribute('aria-expanded','false');moodButton.focus({preventScroll:true});});
    document.body.append(moodDialog);
  }
  if(document.activeElement===prompt)prompt.blur();
  showSelection();
  if(!moodDialog.open){moodDialog.showModal();moodButton.setAttribute('aria-expanded','true');}
}
moodButton?.addEventListener('click',openGuestMoodPicker);
async function requestSignIn(){
  storeDraft();
  const notice=document.getElementById('auth-status');
  const closed=document.getElementById('pv-guest-closed-state');
  if(closed&&!closed.hidden){
    notice.textContent='This previous PV LAB account is closed. Sign out to register a new account.';
    document.getElementById('pv-guest-closed-signout')?.focus();
    return;
  }
  const signIn=document.getElementById('signin');
  if(signIn&&!signIn.disabled){signIn.click();return;}
  // The public page can paint before Clerk finishes loading. A direct
  // user click may finish that same shared Clerk bootstrap, never guessing
  // that an already signed-in closed identity is a new customer.
  let bootMessage=null;
  try{
    const {loadLabAccount,accountBootstrapMessage}=await import('./native-account.js?v=20261103-browser-bootstrap1&createGallery=20261014-1&generateStable=20261014-1&studioAuth=20261015-1&providerPolicy=20261015-google-only1');
    bootMessage=accountBootstrapMessage;
    const account=await loadLabAccount();
    if(account.isSignedIn){
      notice.textContent='Your account is signed in but Studio setup has not completed. Reload to check its status.';
      document.getElementById('auth-retry').hidden=false;
      return;
    }
    await openLabSignIn(account,{forceRedirectUrl:location.href,signUpForceRedirectUrl:location.href});
  }catch(error){
    notice.textContent=bootMessage?bootMessage(error):'Sign-in did not finish. Retry or open PV LAB in Safari.';
    document.getElementById('auth-retry').hidden=false;
  }
}
window.addEventListener('pv-studio-auth-required',requestSignIn);
// Account-only tools share the real Clerk entry point; none navigate to an
// arbitrary public page or advertise unsupported anonymous generation.
composer?.querySelectorAll('[data-guest-signin]').forEach(button=>
  button.addEventListener('click',requestSignIn)
);
composer?.addEventListener('submit',event=>{
  event.preventDefault();
  requestSignIn();
});
// Keep a requested public tool on its own route. The signed-out gate used to
// render Image for ALL destinations, including Video and Upscaler, obscuring
// what the visitor actually chose. Image's approved guest deck is unchanged.
const guestToolPages=Object.freeze({
  image:{name:'Image',title:'Start with a feeling.',description:'Choose a mood or imagine your own.'},
  video:{name:'Video',title:'Video Studio',description:'Create motion from a prompt, starting frame, or reference media.'},
  upscale:{name:'Upscaler',title:'Upscaler',description:'Enlarge and restore photographic detail in your own images.'},
  retouch:{name:'Retouch',title:'Retouch',description:'Make selected changes to a photograph while keeping the original.'},
  fashion:{name:'Fashion',title:'Fashion Studio',description:'Open your fashion-focused creative workspace.'},
  assets:{name:'Assets',title:'Your Assets',description:'Find your private photographs, generated images, and videos.'}
});
const app=document.getElementById('app');
const guestBrowsing=()=>!gate.hidden||app.hasAttribute('data-guest-preview');
const guestContent=gate?.querySelector('.pv-guest-content');
const guestTitle=document.getElementById('pv-guest-title');
const guestKicker=guestContent?.querySelector('.pv-guest-kicker');
const guestSubtitle=guestContent?.querySelector('.pv-guest-subtitle');
const guestToolPanel=document.createElement('section');
guestToolPanel.id='pv-guest-selected-tool';
guestToolPanel.className='pv-guest-selected-tool';
guestToolPanel.hidden=true;
const guestToolNote=document.createElement('p');
const guestToolAction=document.createElement('button');
guestToolAction.type='button';
guestToolAction.addEventListener('click',requestSignIn);
guestToolPanel.append(guestToolNote,guestToolAction);
guestSubtitle?.after(guestToolPanel);
function syncGuestToolRoute(){
  if(!gate||!guestBrowsing())return;
  const requested=new URLSearchParams(location.search).get('tool')||'image';
  const characterIntent=requested==='image'&&new URLSearchParams(location.search).get('createCharacter')==='1';
  const route=characterIntent?'character':Object.hasOwn(guestToolPages,requested)?requested:'image';
  const entry=characterIntent?{name:'Character Studio',title:'Create your character.',description:'Save a consistent identity using your own reference photographs.'}:guestToolPages[route];
  gate.dataset.guestTool=route;
  // The Image composer has force-display rules for its editorial desktop/mobile
  // deck. Suppress those at the element level for every non-Image guest route.
  // Remove the override entirely when returning to Image.
  for(const element of [gate.querySelector('.pv-guest-carousel'),composer]){
    if(!element)continue;
    element.hidden=route!=='image';
    if(route==='image')element.style.removeProperty('display');
    else element.style.setProperty('display','none','important');
  }
  guestKicker.textContent='PV LAB / '+entry.name.toUpperCase();
  guestTitle.textContent=entry.title;
  guestSubtitle.textContent=entry.description;
  guestToolPanel.hidden=route!=='assets'&&route!=='character';
  window.dispatchEvent(new CustomEvent('pv-studio-public-route',{detail:route}));
  if(route==='image'||route==='assets'||route==='character'){
    if(gate.hidden)gate.hidden=false;
  }
  if(route==='assets'){
    guestToolNote.textContent='Sign in to open '+entry.name+'. Your account and saved work remain private.';
    guestToolAction.textContent='Sign in to '+entry.name;
  }
  if(route==='character'){
    guestToolNote.textContent='Sign in to upload and save your character. Your photographs and saved characters stay private.';
    guestToolAction.textContent='Sign in to create character';
  }
  for(const button of document.querySelectorAll('#studio-header .tool-tab')){
    const current=button.id==='tool-'+route;
    button.classList.toggle('active',current);
    button.setAttribute('aria-pressed',String(current));
  }
}
// A guest may examine another tool before deciding to sign in. Do not force
// the sign-in modal or navigate them back to Image on every toolbar click.
document.querySelectorAll('#studio-header .tool-tab').forEach(button=>{
  button.addEventListener('click',event=>{
    if(!gate||!guestBrowsing())return;
    const selected=button.id.replace(/^tool-/,'');
    if(!Object.hasOwn(guestToolPages,selected))return;
    event.preventDefault();event.stopImmediatePropagation();
    const url=new URL(location.href);
    if(url.searchParams.get('tool')!==selected||url.searchParams.has('createCharacter')){
      url.searchParams.delete('createCharacter');
      url.searchParams.set('tool',selected);
      history.pushState(history.state,'',url);
    }
    syncGuestToolRoute();
  },true);
});
if(gate)new MutationObserver(syncGuestToolRoute).observe(gate,{attributes:true,attributeFilter:['hidden']});
window.addEventListener('popstate',syncGuestToolRoute);
syncGuestToolRoute();

window.addEventListener('pv-studio-public-ready',syncGuestToolRoute);

window.addEventListener('pv-studio-public-navigate',event=>{
  if(!guestBrowsing()||!Object.hasOwn(guestToolPages,event.detail))return;
  const url=new URL(location.href);url.searchParams.delete('createCharacter');url.searchParams.set('tool',event.detail);
  history.pushState(history.state,'',url);syncGuestToolRoute();
});

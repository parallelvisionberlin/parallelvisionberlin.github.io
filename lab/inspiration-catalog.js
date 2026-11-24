// Image Studio Inspiration expansion. Deliberately separate from Moods.
// No automatic generation, credit changes, uploads or model/provider changes.
import {INSPIRATION_SCENES} from './inspiration-catalog-data.js?v=20261117-owner1&sceneRef=20261123';
import {OWNER_ORIGINAL_HOVER_FRAMES} from './inspiration-owner-scenes.js?v=20261117-owner1';
import {INSPIRATION_FILTERS,inspirationCategories} from './inspiration-filter-groups.js?v=20261121-filter1';
import {PUBLISHED_INSPIRATION_SCENE_IDS} from './inspiration-approved-cards.js?v=20261121-curated1';
const categories=INSPIRATION_FILTERS;
const priority=['lost-highway','desert-stop','raver','eros-lingerie','hotel-intimacy','post-human','desert-sculptures','chrome-skin','berlin-club','italian-1963','tokyo-4am','red-room'];
const rank=new Map(priority.map((id,index)=>[id,index]));
const sorted=[...INSPIRATION_SCENES].sort((a,b)=>(rank.get(a.id)??100)-(rank.get(b.id)??100));
const originals=[...document.querySelectorAll('#pv-guest-cards > [data-guest-mood]')].map(button=>({
  id:button.dataset.guestMood,
  title:button.querySelector('span')?.firstChild?.textContent?.trim()||'Inspiration',
  category:inspirationCategories({id:button.dataset.guestMood,original:true})[0],
  cover:button.querySelector('img')?.getAttribute('src'),
  original:true
}));
const existingNames=new Set(originals.map(item=>item.title.toLowerCase()));
// Publication is a display-only gate. Do not delete draft prompt recipes or data.
const publishedSceneIds=new Set(PUBLISHED_INSPIRATION_SCENE_IDS);
const entries=[...originals,...sorted.filter(item=>publishedSceneIds.has(item.id)&&!existingNames.has(item.title.toLowerCase()))];
function photo(item){
  const img=document.createElement('img');
  img.src=item.cover;img.alt='';img.loading='lazy';img.decoding='async';
  return img;
}
// Only photographs from the curated owner archive. A missing second
// shot is intentionally left static rather than substituted with another mood.
const originalHoverFrames=Object.freeze({
  '90s-cinema':'./mood-previews/90s-cinema-record-shop-20261010.webp',
  'fisheye-2000':'./mood-references/fisheye-2000/02-fisheye-flash.webp',
  'hong-kong-nights':'./mood-references/hong-kong-nights/plaza-grill.webp',
  'dreamcore':'./mood-previews/dreamcore-pool-card-20261122.webp',
  '80s-film':'./welcome-cards/sun-fade.webp',
  ...OWNER_ORIGINAL_HOVER_FRAMES
});
function installHoverPreview(button,cover){
  if(!cover||!window.matchMedia('(hover:hover) and (pointer:fine)').matches)return;
  button.dataset.hoverFrame=cover;
  // Load only when a visitor first explores the card, avoiding a second
  // background image request for every item on the landing surface.
  button.addEventListener('pointerenter',()=>{
    const overlay=document.createElement('img');
    overlay.className='pv-inspiration-hover-shot';
    overlay.alt='';
    overlay.setAttribute('aria-hidden','true');
    overlay.loading='lazy';
    overlay.decoding='async';
    overlay.addEventListener('load',()=>overlay.classList.add('is-ready'));
    overlay.addEventListener('error',()=>overlay.remove());
    button.insertBefore(overlay,button.querySelector('span,strong'));
    overlay.src=button.dataset.hoverFrame;
  },{once:true});
}
const selectedExamples=new Map();
function select(item){
  const index=item.examples?((selectedExamples.get(item.id)??-1)+1)%item.examples.length:0;
  const example=item.examples?.[index]||item;
  const accepted={id:item.id,prompt:example.prompt,sceneReference:item.sceneReference||null,applied:false};
  window.dispatchEvent(new CustomEvent('pv-inspiration-concept',{detail:accepted}));
  if(!accepted.applied)return false;
  if(item.examples)selectedExamples.set(item.id,index);
  for(const button of document.querySelectorAll('[data-inspiration-concept]')){
    button.setAttribute('aria-pressed',String(button.dataset.inspirationConcept===item.id));
    if(item.examples&&button.dataset.inspirationConcept===item.id){
      button.querySelector('img').src=example.cover;
      const nextCover=item.examples[(index+1)%item.examples.length].cover;
      button.dataset.hoverFrame=nextCover;
      const overlay=button.querySelector('.pv-inspiration-hover-shot');
      if(overlay&&overlay.src!==new URL(nextCover,document.baseURI).href){
        overlay.classList.remove('is-ready');
        overlay.src=nextCover;
      }
    }
  }
  for(const button of document.querySelectorAll('[data-welcome-mood],[data-guest-mood]'))
    button.setAttribute('aria-pressed','false');
  return true;
}
function carouselCard(item,guest){
  const button=document.createElement('button');
  button.type='button';button.dataset.inspirationConcept=item.id;
  button.className=guest?'pv-guest-card':'lab-welcome-preset';
  button.setAttribute('aria-pressed','false');
  button.setAttribute('aria-label','Select '+item.title+' Inspiration');
  button.append(photo(item));
  if(guest){
    const caption=document.createElement('span');
    caption.textContent=item.title;
    const small=document.createElement('small');small.textContent=item.category.toUpperCase();
    caption.append(small);button.append(caption);
  }else{
    const strong=document.createElement('strong');strong.textContent=item.title;
    button.append(strong);
  }
  button.addEventListener('click',()=>select(item));
  return button;
}
let dialog,restoreFocus,resetCatalogScroll;
const phoneCatalog=matchMedia('(max-width:720px)');
function closeCatalog({restore=true}={}){
  if(!dialog?.open)return;
  const target=restore?restoreFocus:null;
  restoreFocus=null;
  dialog.close();
  if(target?.isConnected&&!document.hidden)requestAnimationFrame(()=>{
    if(!dialog.open)target.focus({preventScroll:true});
  });
}
// A suspended native modal can retain the iOS top-layer/backdrop after resume.
// Release it before suspension; do not reload the page or discard the draft.
window.addEventListener('pagehide',()=>closeCatalog({restore:false}));
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)closeCatalog({restore:false});
});
window.addEventListener('pageshow',event=>{
  if(event.persisted)closeCatalog({restore:false});
});
function openAll(event){
  if(!dialog){
    dialog=document.createElement('dialog');
    dialog.className='pv-inspiration-catalog';
    dialog.setAttribute('aria-labelledby','pv-inspiration-catalog-title');
    const header=document.createElement('div');header.className='pv-inspiration-catalog-header';
    const copy=document.createElement('div');
    const title=document.createElement('h2');title.id='pv-inspiration-catalog-title';title.textContent='Inspiration';
    const subtitle=document.createElement('p');subtitle.textContent='Explore a world. Edit its prompt. Generate when you choose.';
    copy.append(title,subtitle);
    const close=document.createElement('button');close.type='button';close.className='pv-inspiration-catalog-close';
    close.textContent='Close';close.setAttribute('aria-label','Close Inspiration gallery');
    close.onclick=()=>closeCatalog();
    header.append(copy,close);
    const filters=document.createElement('div');filters.className='pv-inspiration-catalog-filters';
    filters.setAttribute('role','group');filters.setAttribute('aria-label','Inspiration categories');
    const scroller=document.createElement('div');scroller.className='pv-inspiration-catalog-scroll';
    const gallery=document.createElement('div');gallery.className='pv-inspiration-catalog-grid';
    scroller.append(gallery);
    const top=document.createElement('div');top.className='pv-inspiration-catalog-top';
    resetCatalogScroll=()=>{dialog.scrollTop=0;scroller.scrollTop=0;};
    const status=document.createElement('p');status.className='pv-inspiration-catalog-status';
    status.setAttribute('role','status');status.hidden=true;
    const showSelectionError=()=>{
      status.textContent='Could not load this look. Return to Image Studio and try again.';
      status.hidden=false;
    };
    let category='All';
    function render(){
      status.hidden=true;
      gallery.replaceChildren();
      for(const item of entries){
        if(category!=='All'&&!inspirationCategories(item).includes(category))continue;
        const button=document.createElement('button');button.type='button';
        button.className='pv-inspiration-catalog-card';button.setAttribute('aria-label','Select '+item.title);
        if(!item.original){button.dataset.inspirationConcept=item.id;button.setAttribute('aria-pressed','false');}
        const image=photo(item);
        // Catalog is deliberately small; eager image decode avoids stale lazy
        // intersection tracking in a restored iOS modal scrolling layer.
        image.loading='eager';button.append(image);
        const name=document.createElement('strong');name.textContent=item.title;
        const sub=document.createElement('small');sub.textContent=inspirationCategories(item)[0];
        button.append(name,sub);
        button.onclick=()=>{
          // Both original and scene selections use their existing deck
          // handlers directly. Never click an inert background control or
          // close/reopen the native dialog to attempt the handoff.
          let applied=false;
          if(item.original){
            const detail={id:item.id,applied:false};
            window.dispatchEvent(new CustomEvent('pv-inspiration-original',{detail}));
            applied=detail.applied===true;
          }else applied=select(item);
          if(applied)closeCatalog({restore:false});
          else showSelectionError();
        };
        gallery.append(button);
      }
      for(const b of filters.querySelectorAll('button'))
        b.setAttribute('aria-pressed',String(b.dataset.category===category));
    }
    for(const name of categories){
      const button=document.createElement('button');button.type='button';
      button.dataset.category=name;button.textContent=name;button.setAttribute('aria-pressed',String(name===category));
      button.onclick=()=>{category=name;render();resetCatalogScroll();};
      filters.append(button);
    }
    top.append(header,filters,status);dialog.append(top,scroller);
    dialog.addEventListener('click',event=>{if(event.target===dialog&&
      !phoneCatalog.matches)closeCatalog();});
    dialog.addEventListener('cancel',event=>{event.preventDefault();closeCatalog();});
    document.body.append(dialog);render();
  }
  if(dialog.open)return;
  restoreFocus=event?.currentTarget||document.activeElement;
  dialog.showModal();
  resetCatalogScroll();
}
for(const shell of document.querySelectorAll('.inspiration-carousel-shell')){
  const track=shell.querySelector('.pv-guest-cards,.lab-welcome-presets');
  if(!track)continue;
  const guest=track.classList.contains('pv-guest-cards');
  const inTrack=new Set([...track.querySelectorAll(':scope > button')].map(button=>
    (button.querySelector('span,strong')?.firstChild?.textContent||'').trim().toLowerCase()));
  for(const item of sorted.slice(0,7))if(!inTrack.has(item.title.toLowerCase()))track.append(carouselCard(item,guest));
  // One additional owner-approved scene. Keep the existing seven featured scenes.
  const midnight=sorted.find(item=>item.id==='midnight-heat');
  if(midnight&&!inTrack.has(midnight.title.toLowerCase()))track.append(carouselCard(midnight,guest));
  // Swap existing nodes so every card keeps its original selection behavior.
  for(const [mood,concept] of [['90s-cinema','desert-stop'],['hong-kong-nights','lost-highway']]){
    const original=track.querySelector('[data-'+(guest?'guest':'welcome')+'-mood="'+mood+'"]');
    const featured=track.querySelector('[data-inspiration-concept="'+concept+'"]');
    if(!original||!featured)continue;
    const following=featured.nextSibling;
    original.before(featured);
    track.insertBefore(original,following);
  }
  // Keep the newly commissioned Raver card immediately after Lost Highway.
  const raverCard=track.querySelector('[data-inspiration-concept="raver"]');
  const highwayCard=track.querySelector('[data-inspiration-concept="lost-highway"]');
  if(raverCard&&highwayCard)highwayCard.after(raverCard);
  const midnightCard=track.querySelector('[data-inspiration-concept="midnight-heat"]');
  if(midnightCard){const afterRaver=track.querySelector('[data-inspiration-concept="raver"]');if(afterRaver)afterRaver.after(midnightCard);}
  // Attach only to the carousel, not the full Explore All catalog.
  for(const button of track.querySelectorAll(':scope > button')){
    const item=sorted.find(scene=>scene.id===button.dataset.inspirationConcept);
    const cover=item?.examples?.length>1?item.examples[1].cover:
      originalHoverFrames[button.dataset.guestMood||button.dataset.welcomeMood];
    installHoverPreview(button,cover);
  }
  // Family filters belong in the full Explore all gallery, not as a floating
  // overlay over the Image Studio hero carousel. Featured cards stay intact.
  const viewAll=document.createElement('button');
  viewAll.type='button';viewAll.className='pv-inspiration-view-all';
  viewAll.textContent='Explore all';viewAll.setAttribute('aria-label','Explore all Inspiration looks');
  viewAll.addEventListener('click',openAll);shell.append(viewAll);
}
const stylesheet=document.createElement('link');
stylesheet.rel='stylesheet';stylesheet.href='./inspiration-catalog.css?v=20261122-touch-audit1&mobileLifecycle=20261125v1&sceneRef=20261123';
document.head.append(stylesheet);

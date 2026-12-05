// Image Studio Inspiration expansion. Deliberately separate from Moods.
// No automatic generation, credit changes, uploads or model/provider changes.
import {EXPLORE_MOOD_CARDS,INSPIRATION_SCENES,explorePhotoPreview,inspirationCatalogMoodId,inspirationSceneReference} from './inspiration-catalog-data.js?v=20261123-scene1&explore=20261204&pastel=20261204&dreamcorePool=20261205-native1';
import {HOTEL_EXPLORE_COVER,OWNER_ORIGINAL_HOVER_FRAMES} from './inspiration-owner-scenes.js?v=20261117-owner1&explore=20261204';
import {INSPIRATION_FILTERS,inspirationCategories} from './inspiration-filter-groups.js?v=20261121-filter1';
import {PUBLISHED_INSPIRATION_SCENE_IDS,EXPLORE_INSPIRATION_LAYOUT} from './inspiration-approved-cards.js?v=20261121-curated1&explore=20261204&pastel=20261204';
import {MOOD_INSPIRATION_SHOTS} from './inspiration-looks.js?v=20261019-chrome1&fisheyeCover=20261021v1&fisheyeY2K=20261024v1&chromeQwen20=20261031v1&dreamBlurExposure=20261102v2&sunFadeInspiration=20261104v1&promptSwitch=20261112v1&explore=20261204&cinema90s=20261205v2';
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
const entries=[...originals,...sorted.filter(item=>publishedSceneIds.has(item.id)&&!existingNames.has(item.title.toLowerCase())),...EXPLORE_MOOD_CARDS];
const byId=new Map(entries.map(item=>[item.id,item]));
function photo(item,deferred=false){
  const img=document.createElement('img');
  img.alt='';img.loading='lazy';img.decoding='async';
  if(deferred)img.dataset.src=item.cover;
  else img.src=item.cover;
  return img;
}
// Only photographs from the curated owner archive. A missing second
// shot is intentionally left static rather than substituted with another mood.
const originalHoverFrames=Object.freeze({
  '90s-cinema':'./mood-references/90s-cinema/01-car-interior.webp',
  'fisheye-2000':'./mood-references/fisheye-2000/02-fisheye-flash.webp',
  'hong-kong-nights':'./mood-references/hong-kong-nights/plaza-grill.webp',
  'dreamcore':'./mood-previews/dreamcore-pool-card-20261122.webp',
  '80s-film':'./welcome-cards/sun-fade.webp',
  ...OWNER_ORIGINAL_HOVER_FRAMES
});
function installHoverPreview(button,cover){
  if(!cover||!window.matchMedia('(hover:hover) and (pointer:fine)').matches)return;
  button.dataset.hoverFrame=cover;
  const preload=(button.dataset.guestMood||button.dataset.welcomeMood)==='90s-cinema';
  function loadOverlay(){
    const overlay=document.createElement('img');
    overlay.className='pv-inspiration-hover-shot';
    overlay.alt='';
    overlay.setAttribute('aria-hidden','true');
    overlay.loading=preload?'eager':'lazy';
    overlay.decoding='async';
    overlay.addEventListener('load',()=>overlay.classList.add('is-ready'));
    overlay.addEventListener('error',()=>overlay.remove());
    button.insertBefore(overlay,button.querySelector('span,strong'));
    overlay.src=button.dataset.hoverFrame;
  }
  if(preload)loadOverlay();
  else button.addEventListener('pointerenter',loadOverlay,{once:true});
}
const selectedExamples=new Map();
function select(item,catalogExample){
  const index=item.examples?((selectedExamples.get(item.id)??-1)+1)%item.examples.length:0;
  const example=catalogExample||item.examples?.[index]||item;
  const accepted={id:item.id,prompt:example.prompt,sceneReference:item.sceneReference||null,applied:false};
  if(catalogExample){
    accepted.catalog=true;
    accepted.moodId=inspirationCatalogMoodId(item.id);
    accepted.sceneReference=inspirationSceneReference(item,catalogExample);
  }
  window.dispatchEvent(new CustomEvent('pv-inspiration-concept',{detail:accepted}));
  if(!accepted.applied)return false;
  if(item.examples)selectedExamples.set(item.id,item.examples.indexOf(example));
  for(const button of document.querySelectorAll('[data-inspiration-concept]')){
    button.setAttribute('aria-pressed',String(button.dataset.inspirationConcept===item.id));
    if(item.examples&&button.dataset.inspirationConcept===item.id&&!button.classList.contains('pv-inspiration-catalog-card')){
      button.querySelector('img').src=explorePhotoPreview(example.cover);
      const nextCover=item.examples[(item.examples.indexOf(example)+1)%item.examples.length].cover;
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
let dialog,restoreFocus,resetCatalogScroll,layoutCatalog;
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
    const brand=document.createElement('div');brand.className='pv-inspiration-catalog-brand';
    const logo=document.createElement('img');logo.src='./branding/pvlab-wordmark-bold.svg?v=20261022-bold1';logo.alt='PV LAB';
    const credit=document.createElement('small');credit.textContent='By Parallel Vision';brand.append(logo,credit);
    const copy=document.createElement('div');copy.className='pv-inspiration-catalog-copy';
    const title=document.createElement('h2');title.id='pv-inspiration-catalog-title';title.textContent='Inspiration';
    const subtitle=document.createElement('p');subtitle.textContent='Explore a world. Make it yours.';
    copy.append(title,subtitle);
    const close=document.createElement('button');close.type='button';close.className='pv-inspiration-catalog-close';
    close.textContent='Close';close.setAttribute('aria-label','Close Inspiration gallery');
    close.onclick=()=>closeCatalog();
    header.append(brand,copy,close);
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
    // Assign each entry to the shortest column, with ties going left to right.
    // The DOM, Tab sequence and visual top edges all follow the editorial list.
    layoutCatalog=()=>{
      if(!dialog.open)return;
      dialog.style.scrollPaddingTop=top.offsetHeight+'px';
      const style=getComputedStyle(gallery);
      const columns=Number(style.getPropertyValue('--columns'));
      const gap=parseFloat(style.getPropertyValue('--gap'));
      const width=(gallery.clientWidth-gap*(columns-1))/columns;
      const bottoms=Array(columns).fill(0);
      for(const card of gallery.children){
        const column=bottoms.indexOf(Math.min(...bottoms));
        card.style.left=column*(width+gap)+'px';
        card.style.top=bottoms[column]+'px';
        bottoms[column]+=width*Number(card.dataset.heightRatio)+gap;
      }
      const height=Math.max(...bottoms)-gap;
      gallery.style.height=Math.max(0,height)+'px';
    };
    let lastWidth=0;
    new ResizeObserver(([entry])=>{
      if(entry.contentRect.width!==lastWidth){lastWidth=entry.contentRect.width;layoutCatalog();}
    }).observe(gallery);

    const pendingPhotos='IntersectionObserver' in window?new IntersectionObserver(changes=>{
      for(const change of changes){
        if(!change.isIntersecting)continue;
        const image=change.target;
        image.src=image.dataset.src;
        delete image.dataset.src;
        pendingPhotos.unobserve(image);
      }
    },{root:dialog,rootMargin:'180px 0px'}):null;
    let category='All';
    function render(){
      status.hidden=true;
      pendingPhotos?.disconnect();
      const cards=document.createDocumentFragment();
      for(const [id,width,height,position] of EXPLORE_INSPIRATION_LAYOUT){
        const item=byId.get(id);
        if(!item||category!=='All'&&!inspirationCategories(item).includes(category))continue;
        const button=document.createElement('button');button.type='button';
        button.className='pv-inspiration-catalog-card';button.setAttribute('aria-label','Select '+item.title);
        button.dataset.exploreId=id;button.dataset.heightRatio=height/width;
        button.style.aspectRatio=width+'/'+height;
        if(position)button.style.setProperty('--crop',position);
        const shots=item.original?MOOD_INSPIRATION_SHOTS[id]:(item.examples||[item]);
        const frame=id==='hotel-intimacy'?shots.find(shot=>shot.cover===HOTEL_EXPLORE_COVER):
          shots[id==='hong-kong-nights'?1:0];
        // Hotel has one approved editorial cover for this placement.
        const alternative=id!=='hotel-intimacy'&&shots.length>1?shots.find(shot=>shot!==frame):null;
        const image=photo({cover:explorePhotoPreview(frame.cover)},!!pendingPhotos);
        image.width=width*100;image.height=height*100;button.append(image);
        const caption=document.createElement('span');
        const name=document.createElement('strong');name.textContent=item.title;
        const sub=document.createElement('small');sub.textContent=inspirationCategories(item)[0];
        caption.append(name,sub);button.append(caption);
        if(!item.original){button.dataset.inspirationConcept=id;button.setAttribute('aria-pressed','false');}
        if(alternative)installHoverPreview(button,explorePhotoPreview(alternative.cover));
        button.onclick=()=>{
          // A loaded alternate is itself a selectable photograph. Use its
          // canonical original for the handoff, even when showing a thumbnail.
          const overlay=button.querySelector('.pv-inspiration-hover-shot.is-ready');
          const selected=alternative&&overlay&&Number(getComputedStyle(overlay).opacity)>=0.5?alternative:frame;
          let applied=false;
          if(item.original){
            const detail={id,cover:selected.cover,applied:false};
            window.dispatchEvent(new CustomEvent('pv-inspiration-original',{detail}));
            applied=detail.applied===true;
          }else applied=select(item,selected);
          if(applied)closeCatalog({restore:false});
          else showSelectionError();
        };
        cards.append(button);
      }
      gallery.replaceChildren(cards);
      layoutCatalog();
      for(const image of gallery.querySelectorAll('img[data-src]'))pendingPhotos.observe(image);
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
  layoutCatalog();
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
    if((button.dataset.guestMood||button.dataset.welcomeMood)==='hong-kong-nights'){
      const image=button.querySelector('img');
      const previousCover=image.getAttribute('src');
      image.src=cover;
      installHoverPreview(button,previousCover);
    }else{
      installHoverPreview(button,cover);
    }
  }
  // Family filters belong in the full Explore all gallery, not as a floating
  // overlay over the Image Studio hero carousel. Featured cards stay intact.
  const viewAll=document.createElement('button');
  viewAll.type='button';viewAll.className='pv-inspiration-view-all';
  viewAll.textContent='Explore all';viewAll.setAttribute('aria-label','Explore all Inspiration looks');
  viewAll.addEventListener('click',openAll);shell.append(viewAll);
}
const stylesheet=document.createElement('link');
stylesheet.rel='stylesheet';stylesheet.href='./inspiration-catalog.css?v=20261122-touch-audit1&sceneRef=20261123&explore=20261204&galleryScroll=20261205&cinema90s=20261205v2';
document.head.append(stylesheet);

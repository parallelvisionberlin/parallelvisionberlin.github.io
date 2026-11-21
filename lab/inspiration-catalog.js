// Image Studio Inspiration expansion. Deliberately separate from Moods.
// No automatic generation, credit changes, uploads or model/provider changes.
import {INSPIRATION_SCENES} from './inspiration-catalog-data.js?v=20261117-owner1';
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
  'dreamcore':'./welcome-cards/cloud-spa.webp',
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
  const accepted={id:item.id,prompt:example.prompt,applied:false};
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
let dialog,restoreFocus;
function openAll(){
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
    close.onclick=()=>dialog.close();
    header.append(copy,close);
    const filters=document.createElement('div');filters.className='pv-inspiration-catalog-filters';
    filters.setAttribute('role','group');filters.setAttribute('aria-label','Inspiration categories');
    const gallery=document.createElement('div');gallery.className='pv-inspiration-catalog-grid';
    let category='All';
    function render(){
      gallery.replaceChildren();
      for(const item of entries){
        if(category!=='All'&&!inspirationCategories(item).includes(category))continue;
        const button=document.createElement('button');button.type='button';
        button.className='pv-inspiration-catalog-card';button.setAttribute('aria-label','Select '+item.title);
        if(!item.original){button.dataset.inspirationConcept=item.id;button.setAttribute('aria-pressed','false');}
        button.append(photo(item));
        const name=document.createElement('strong');name.textContent=item.title;
        const sub=document.createElement('small');sub.textContent=inspirationCategories(item)[0];
        button.append(name,sub);
        button.onclick=()=>{
          if(item.original){
            const owner=!!document.querySelector('#app.image-studio-active:not([hidden]) #lab-welcome-start:not([hidden])');
            const target=document.querySelector(owner?
              '[data-welcome-mood="'+item.id+'"]':'[data-guest-mood="'+item.id+'"]');
            dialog.close();target?.click();
          }else if(select(item))dialog.close();
        };
        gallery.append(button);
      }
      for(const b of filters.querySelectorAll('button'))
        b.setAttribute('aria-pressed',String(b.dataset.category===category));
    }
    for(const name of categories){
      const button=document.createElement('button');button.type='button';
      button.dataset.category=name;button.textContent=name;button.setAttribute('aria-pressed',String(name===category));
      button.onclick=()=>{category=name;gallery.scrollTop=0;render();};
      filters.append(button);
    }
    dialog.append(header,filters,gallery);
    dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
    dialog.addEventListener('close',()=>restoreFocus?.focus({preventScroll:true}));
    document.body.append(dialog);render();
  }
  restoreFocus=document.activeElement;dialog.showModal();
}
for(const shell of document.querySelectorAll('.inspiration-carousel-shell')){
  const track=shell.querySelector('.pv-guest-cards,.lab-welcome-presets');
  if(!track)continue;
  const guest=track.classList.contains('pv-guest-cards');
  const inTrack=new Set([...track.querySelectorAll(':scope > button')].map(button=>
    (button.querySelector('span,strong')?.firstChild?.textContent||'').trim().toLowerCase()));
  for(const item of sorted.slice(0,7))if(!inTrack.has(item.title.toLowerCase()))track.append(carouselCard(item,guest));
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
  // Attach only to the carousel, not the full Explore All catalog.
  for(const button of track.querySelectorAll(':scope > button')){
    const item=sorted.find(scene=>scene.id===button.dataset.inspirationConcept);
    const cover=item?.examples?.length>1?item.examples[1].cover:
      originalHoverFrames[button.dataset.guestMood||button.dataset.welcomeMood];
    installHoverPreview(button,cover);
  }
  // Keep the original featured All carousel exactly as authored. A category
  // reveals additional matching catalog scenes only on demand.
  const featuredCards=[...track.querySelectorAll(':scope > button')];
  const featuredSet=new Set(featuredCards);
  const cardIds=new Set(featuredCards.map(button=>
    button.dataset.inspirationConcept||button.dataset.guestMood||button.dataset.welcomeMood));
  const scenesById=new Map(entries.map(item=>[item.id,item]));
  const filterRail=document.createElement('div');
  filterRail.className='pv-inspiration-quick-filters';
  filterRail.setAttribute('role','group');
  filterRail.setAttribute('aria-label','Filter Inspiration by visual family');
  const filterButtons=[];
  function showCategory(category){
    if(category!=='All'){
      for(const item of entries){
        if(item.original||cardIds.has(item.id)||!inspirationCategories(item).includes(category))continue;
        const card=carouselCard(item,guest);
        track.append(card);cardIds.add(item.id);
        installHoverPreview(card,item.examples?.length>1?item.examples[1].cover:originalHoverFrames[item.id]);
      }
    }
    for(const card of track.querySelectorAll(':scope > button')){
      if(category==='All'){
        card.hidden=!featuredSet.has(card);
      }else{
        const id=card.dataset.inspirationConcept||card.dataset.guestMood||card.dataset.welcomeMood;
        card.hidden=!inspirationCategories(scenesById.get(id)).includes(category);
      }
    }
    for(const button of filterButtons)
      button.setAttribute('aria-pressed',String(button.dataset.category===category));
    track.scrollLeft=0;
    // The existing arrow controller recalculates overflow on scroll.
    track.dispatchEvent(new Event('scroll'));
  }
  for(const category of categories){
    const button=document.createElement('button');
    button.type='button';button.dataset.category=category;
    button.textContent=category;
    button.setAttribute('aria-pressed',String(category==='All'));
    button.addEventListener('click',()=>showCategory(category));
    filterRail.append(button);filterButtons.push(button);
  }
  shell.append(filterRail);
  const viewAll=document.createElement('button');
  viewAll.type='button';viewAll.className='pv-inspiration-view-all';
  viewAll.textContent='Explore all';viewAll.setAttribute('aria-label','Explore all Inspiration looks');
  viewAll.addEventListener('click',openAll);shell.append(viewAll);
  // Anchor the category row to the same visible header line as "Explore all".
  // Previous absolute -39px positioning could end up across the photos when
  // guest / signed-in layouts changed. This measures the actual live heading
  // control instead, without resizing the cards or moving the prompt deck.
  const alignFilters=()=>{
    if(!shell.getClientRects().length||!viewAll.getClientRects().length||
      getComputedStyle(filterRail).display==='none')return;
    const buttonRect=viewAll.getBoundingClientRect();
    const shellRect=shell.getBoundingClientRect();
    const railHeight=filterRail.getBoundingClientRect().height||33;
    filterRail.style.top=Math.round(buttonRect.top-shellRect.top+(buttonRect.height-railHeight)/2)+'px';
  };
  const anchorObserver=new ResizeObserver(alignFilters);
  anchorObserver.observe(shell);
  anchorObserver.observe(viewAll);
  window.addEventListener('resize',alignFilters,{passive:true});
  requestAnimationFrame(alignFilters);
}
const stylesheet=document.createElement('link');
stylesheet.rel='stylesheet';stylesheet.href='./inspiration-catalog.css?v=20261121-filterrow2';
document.head.append(stylesheet);

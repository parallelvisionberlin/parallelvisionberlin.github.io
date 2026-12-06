import {PUBLIC_DOLL_IDS,mountDollAtlasCards} from './doll-universe-draft.js';
// Filter the existing 18 Mood Atlas cards without creating a second gallery.
// No Mood ID, prompt recipe, upload handler or generation action is modified.
import {MOOD_DISCOVERY_GROUPS,moodDiscoveryGroup,moodDiscoveryKind,moodDiscoveryDisclosure}
  from './mood-discovery-taxonomy.js?v=20261121-groups1';

const grid=document.getElementById('mc-look-grid');
const collection=grid?.parentElement;
const nav=collection?.querySelector(':scope > .mc-mood-family-filters');
if(grid&&collection&&nav){
  mountDollAtlasCards(grid);
  const originalCards=[...grid.querySelectorAll(':scope > .mc-look-card[data-mood-id]')];
  const knownIds=new Set(originalCards.map(card=>card.dataset.moodId));
  const originalNumbers=new Map(originalCards.map(card=>[card,card.querySelector('.mc-look-index')?.textContent||'']));
  // Avoid partial filters if HTML and the taxonomy drift apart.
  const buttons=new Map([...nav.querySelectorAll('button[data-mood-family]')]
    .map(button=>[button.dataset.moodFamily,button]));
  const count=nav.querySelector('.mc-mood-family-count');
  const completeCatalog=originalCards.length===18+PUBLIC_DOLL_IDS.length&&knownIds.size===18+PUBLIC_DOLL_IDS.length&&PUBLIC_DOLL_IDS.every(id=>knownIds.has(id));
  const validCatalog=originalCards.every(card=>moodDiscoveryGroup(card.dataset.moodId))&&
    count&&buttons.size===MOOD_DISCOVERY_GROUPS.length&&
    MOOD_DISCOVERY_GROUPS.every(name=>buttons.has(name));
  if(originalCards.length===18&&knownIds.size===18&&validCatalog&&!PUBLIC_DOLL_IDS.length||completeCatalog&&validCatalog){
    let dollOnly=false;
    const dollFilter=PUBLIC_DOLL_IDS.length?buttons.get('Transformations').cloneNode(false):null;
    if(dollFilter){dollFilter.removeAttribute('data-mood-family');dollFilter.dataset.moodCollection='doll-universe';dollFilter.textContent='Doll Universe';nav.insertBefore(dollFilter,count);dollFilter.addEventListener('click',()=>{dollOnly=!dollOnly;choose('Transformations');});}
    function choose(category,initial=false){
      const visible=originalCards.filter(card=>(category==='All'||moodDiscoveryGroup(card.dataset.moodId)===category)&&(!dollOnly||PUBLIC_DOLL_IDS.includes(card.dataset.moodId)));
      // Restore the approved photo sequence in All. Fallen Angel leads only the
      // transformation family, with keyboard and reading order matching the visual order.
      const ordered=category==='Transformations'?
        [...visible].sort((a,b)=>(a.dataset.moodId==='fallen-angel'?-1:b.dataset.moodId==='fallen-angel'?1:0)):visible;
      const rest=originalCards.filter(card=>!visible.includes(card));
      // Initial All is already correct in server HTML. Moving 18 card nodes
      // on hydration causes needless reflow and may shift the first paint.
      if(!initial)grid.append(...ordered,...rest);
      for(const card of originalCards)card.hidden=!visible.includes(card);
      for(const [index,card] of ordered.entries()){
        const number=card.querySelector('.mc-look-index');
        if(number)number.textContent=category==='All'?originalNumbers.get(card):String(index+1).padStart(2,'0');
      }
      for(const [name,button] of buttons){
        button.setAttribute('aria-pressed',String(name===category));
        button.classList.toggle('is-active',name===category);
      }
      if(dollFilter){dollFilter.hidden=category!=='Transformations';dollFilter.style.display=dollFilter.hidden?'none':'';dollFilter.setAttribute('aria-pressed',String(dollOnly));dollFilter.classList.toggle('is-active',dollOnly);}
      grid.dataset.category=category;
      count.textContent=visible.length+' Moods';
      // The hero remains a separate visual: browsing filters changes its
      // photography, but never selects a Mood or starts a generation.
      window.dispatchEvent(new CustomEvent('pv-mood-group-change',{
        detail:{category}
      }));
    }
    for(const [name,button] of buttons)
      button.addEventListener('click',()=>{dollOnly=false;choose(name);});
    for(const card of originalCards){
      const id=card.dataset.moodId;
      // Keep the photography unobstructed. Type is conveyed through the
      // selected collection and accessible description, never as an image badge.
      card.setAttribute('aria-description',moodDiscoveryDisclosure(id));
      if(moodDiscoveryKind(id)==='Creative transformation'){
        const name=card.querySelector('.mc-look-copy strong')?.textContent?.trim()||'this Mood';
        card.setAttribute('aria-label','Explore '+name+' creative transformation. Add your photograph.');
      }
    }
    choose('All',true);
  }
}

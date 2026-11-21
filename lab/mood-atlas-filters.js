// Filter the existing 18 Mood Atlas cards without creating a second gallery.
// No Mood ID, prompt recipe, upload handler or generation action is modified.
import {MOOD_DISCOVERY_GROUPS,moodDiscoveryGroup,moodDiscoveryKind,moodDiscoveryDisclosure}
  from './mood-discovery-taxonomy.js?v=20261121-groups1';

const grid=document.getElementById('mc-look-grid');
const collection=grid?.parentElement;
if(grid&&collection){
  const originalCards=[...grid.querySelectorAll(':scope > .mc-look-card[data-mood-id]')];
  const knownIds=new Set(originalCards.map(card=>card.dataset.moodId));
  const originalNumbers=new Map(originalCards.map(card=>[card,card.querySelector('.mc-look-index')?.textContent||'']));
  // Avoid partial filters if HTML and the taxonomy drift apart.
  if(originalCards.length===18&&knownIds.size===18&&originalCards.every(card=>moodDiscoveryGroup(card.dataset.moodId))){
    const nav=document.createElement('nav');
    nav.className='mc-mood-family-filters';
    nav.setAttribute('aria-label','Explore Moods by effect');
    const buttons=new Map();
    const count=document.createElement('span');
    count.className='mc-mood-family-count';
    count.setAttribute('aria-live','polite');
    nav.append(count);
    function choose(category){
      const visible=originalCards.filter(card=>category==='All'||moodDiscoveryGroup(card.dataset.moodId)===category);
      // Restore the approved photo sequence in All. Fallen Angel leads only the
      // transformation family, with keyboard and reading order matching the visual order.
      const ordered=category==='Transformations'?
        [...visible].sort((a,b)=>(a.dataset.moodId==='fallen-angel'?-1:b.dataset.moodId==='fallen-angel'?1:0)):visible;
      const rest=originalCards.filter(card=>!visible.includes(card));
      grid.append(...ordered,...rest);
      for(const card of originalCards)card.hidden=!visible.includes(card);
      for(const [index,card] of ordered.entries()){
        const number=card.querySelector('.mc-look-index');
        if(number)number.textContent=category==='All'?originalNumbers.get(card):String(index+1).padStart(2,'0');
      }
      for(const [name,button] of buttons){
        button.setAttribute('aria-pressed',String(name===category));
        button.classList.toggle('is-active',name===category);
      }
      grid.dataset.category=category;
      count.textContent=visible.length+' Moods';
      // The hero remains a separate visual: browsing filters changes its
      // photography, but never selects a Mood or starts a generation.
      window.dispatchEvent(new CustomEvent('pv-mood-group-change',{
        detail:{category}
      }));
    }
    for(const name of MOOD_DISCOVERY_GROUPS){
      const button=document.createElement('button');
      button.type='button';
      button.textContent=name;
      button.setAttribute('aria-pressed',String(name==='All'));
      button.addEventListener('click',()=>choose(name));
      nav.insertBefore(button,count);
      buttons.set(name,button);
    }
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
    collection.insertBefore(nav,grid);
    choose('All');
  }
}

// Shared Studios navigation. Preserve approved Beauty and Fashion artwork; Full Editorial and Retouch retain their artwork.
// Do not redraw original photography or baked-in typography.
(()=>{
 const script=document.currentScript,base=new URL('./',script?.src||location.href);
 const url=path=>new URL(path,base).href;
 // Preserve approved artwork; warm the menu images without competing with the landing hero.
 const beautyHero=url('visuals/beauty/beauty-veil-editorial.webp');
 const fashionHero='https://d2ol7oe51mr4n9.cloudfront.net/user_36QWljeNVgnwNMkZtgtVQjVUBoW/7cb87d27-a1f0-41a8-8e27-42f6432362e7.png';
 const retouchHero='https://d2ol7oe51mr4n9.cloudfront.net/user_36QWljeNVgnwNMkZtgtVQjVUBoW/1904c918-0012-4c9c-9784-f2f14adc2b5a.png';
 const editorialHero='https://d2ol7oe51mr4n9.cloudfront.net/user_36QWljeNVgnwNMkZtgtVQjVUBoW/0e71ba24-0b09-4eaf-b9d7-dec03b803e7a.png';
 const warmed=[];
 function warmArtwork(){
  if(warmed.length)return;
  for(const src of [beautyHero,fashionHero,editorialHero,retouchHero]){
   const img=new Image();img.fetchPriority='low';img.decoding='async';img.src=src;warmed.push(img);
   if(img.decode)img.decode().catch(()=>{});
  }
 }
 if(document.readyState==='complete')warmArtwork();else window.addEventListener('load',warmArtwork,{once:true});
 const foot=caption=>'<div class="pv-studios-foot"><span class="pv-studios-foot-label">'+caption+'</span></div>';
 const headers=document.querySelectorAll('.landing-header,.studio-header,.beauty-header');
 for(const header of headers){
  if(header.querySelector('.pv-studios-trigger'))continue;
  const original=header.querySelector('#tool-fashion')||[...header.querySelectorAll('nav a')].find(a=>a.getAttribute('href')?.includes('tool=fashion'));
  if(!original)continue;
  const shell=document.createElement('span');shell.className='pv-studios-menu';
  const trigger=document.createElement('button');trigger.type='button';trigger.className='pv-studios-trigger';trigger.innerHTML='Studios<svg viewBox="0 0 12 8" aria-hidden="true"><path d="m1 1 5 5 5-5"/></svg>';trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-controls','pv-studios-panel');
  const panel=document.createElement('div');panel.id='pv-studios-panel';panel.className='pv-studios-panel';panel.hidden=true;panel.setAttribute('role','region');panel.setAttribute('aria-label','Studios');
  panel.innerHTML='<div class="pv-studios-panel-head"><span class="pv-studios-kicker">STUDIOS</span><div class="pv-studios-secondary"><a class="pv-studios-character-link" href="'+url('studio.html?tool=image&createCharacter=1')+'">Character Studio</a></div></div>'+
   '<div class="pv-studios-grid">'+
     '<section class="pv-studios-tile pv-studios-beauty"><div class="pv-studios-photo"><img class="pv-studios-beauty-artwork" alt="" loading="eager" fetchpriority="low" decoding="async" src="'+beautyHero+'"></div><div class="pv-studios-meta"><strong><span>ALTER</span></strong>'+foot('Portrait &amp; Transformation')+'</div><a aria-label="Alter" href="'+url('beauty.html')+'"></a></section>'+
     '<section class="pv-studios-tile pv-studios-fashion"><div class="pv-studios-photo"><img class="pv-studios-fashion-artwork" alt="" loading="eager" fetchpriority="low" decoding="async" src="'+fashionHero+'"></div><div class="pv-studios-meta"><strong><span>Fashion</span><span>Studio</span></strong>'+foot('Style &amp; Campaign')+'</div></section>'+
     '<section class="pv-studios-tile pv-studios-editorial"><div class="pv-studios-photo"><img class="pv-studios-editorial-artwork" alt="" loading="eager" fetchpriority="low" decoding="async" src="'+editorialHero+'"></div><div class="pv-studios-editorial-copy"><strong><span>Full</span><span>Editorial</span></strong>'+foot('Complete Fashion Story')+'</div><a aria-label="Full Editorial" href="'+url('full-editorial.html')+'"></a></section>'+
     '<section class="pv-studios-tile pv-studios-retouch"><div class="pv-studios-photo"><img class="pv-studios-retouch-artwork" alt="" loading="eager" fetchpriority="low" decoding="async" src="'+retouchHero+'"></div><div class="pv-studios-meta"><strong><span>Retouch</span><span>Studio</span></strong>'+foot('Precision Edits')+'</div><a class="pv-studios-retouch-link" aria-label="Retouch Studio" href="'+url('studio.html?tool=retouch')+'"></a></section>'+
   '</div>';
  // Keep the trigger in the header, but portal the floating gallery to body.
  // Mobile Safari clips fixed descendants inside horizontal scrolling nav bars.
  original.before(shell);shell.append(trigger);document.body.append(panel);
  panel.querySelector('.pv-studios-fashion').append(original);
  // Keep the original live Fashion element so its ID, handlers and return-to-draft behavior survive.
  original.classList.add('pv-studios-fashion-link');original.textContent='';original.setAttribute('aria-label','Fashion Studio');
  const existingRetouch=header.querySelector('#tool-retouch')||[...header.querySelectorAll('nav a')].find(a=>a.getAttribute('href')?.includes('tool=retouch'));
  const retouchLink=panel.querySelector('.pv-studios-retouch-link');
  if(existingRetouch?.tagName==='A')retouchLink.href=existingRetouch.href;
  if(existingRetouch?.tagName==='BUTTON')retouchLink.addEventListener('click',event=>{event.preventDefault();existingRetouch.click();});
  const active=()=>trigger.classList.toggle('is-active',(location.pathname.endsWith('/beauty.html')||location.pathname.endsWith('/full-editorial.html')||location.pathname.endsWith('/full-editorial'))||original.getAttribute('aria-pressed')==='true'||existingRetouch?.getAttribute('aria-pressed')==='true');active();
  new MutationObserver(active).observe(original,{attributes:true,attributeFilter:['aria-pressed']});
  if(existingRetouch?.tagName==='BUTTON')new MutationObserver(active).observe(existingRetouch,{attributes:true,attributeFilter:['aria-pressed']});
  function position(){
   const rect=trigger.getBoundingClientRect(),wide=innerWidth>900,width=Math.min(wide?1210:620,innerWidth-28),left=Math.max(14,Math.min(rect.left-(wide?116:14),innerWidth-width-14));
   const viewport=window.visualViewport,visibleTop=viewport?.offsetTop||0,visibleHeight=viewport?.height||innerHeight;
   const top=Math.max(visibleTop+8,rect.bottom+9),available=Math.max(0,visibleTop+visibleHeight-top-12);
   if(rect.bottom<visibleTop){close();return;}
   panel.style.setProperty('--pv-studios-available-height',available+'px');
   Object.assign(panel.style,{width:width+'px',left:left+'px',top:top+'px',maxHeight:available+'px'});
  }
  // Hover is for fine pointers only. Keep keyboard/touch activation separate and accessible.
  let hoverCloseTimer=0,openedByHover=false;
  const fineHover=()=>window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hoverPointer=event=>fineHover()&&(event.pointerType==='mouse'||event.pointerType==='pen');
  function cancelHoverClose(){if(hoverCloseTimer){clearTimeout(hoverCloseTimer);hoverCloseTimer=0;}}
  function close(restore=false){
   cancelHoverClose();panel.hidden=true;openedByHover=false;
   trigger.setAttribute('aria-expanded','false');if(restore)trigger.focus();
  }
  function open(focusFirst=false,fromHover=false){
   cancelHoverClose();
   warmArtwork();
   if(panel.hidden){
    for(const img of panel.querySelectorAll('img'))img.fetchPriority='high';
    for(const other of document.querySelectorAll('.pv-studios-trigger[aria-expanded="true"]'))
     if(other!==trigger)other.dispatchEvent(new Event('pv-studios-close'));
    panel.hidden=false;openedByHover=fromHover;trigger.setAttribute('aria-expanded','true');position();
   }
   // Opening on mouse hover must not steal keyboard focus or cause page scrolling.
   if(focusFirst)panel.querySelector('.pv-studios-tile a,.pv-studios-tile button')?.focus({preventScroll:true});
  }
  function scheduleHoverClose(){
   cancelHoverClose();
   hoverCloseTimer=setTimeout(()=>{
    hoverCloseTimer=0;
    // A short grace interval lets the cursor cross the gap to the floating card panel.
    if(!shell.matches(':hover')&&!panel.matches(':hover')&&!panel.contains(document.activeElement))close();
   },220);
  }
  trigger.addEventListener('pointerenter',event=>{if(hoverPointer(event))open(false,true);});
  trigger.addEventListener('pointerleave',event=>{if(hoverPointer(event))scheduleHoverClose();});
  panel.addEventListener('pointerenter',event=>{if(hoverPointer(event))cancelHoverClose();});
  panel.addEventListener('pointerleave',event=>{if(hoverPointer(event))scheduleHoverClose();});
  trigger.addEventListener('pv-studios-close',()=>close());
  trigger.addEventListener('click',event=>{
   // A first mouse click after auto-hover should not accidentally collapse the menu.
   if(!panel.hidden&&openedByHover&&event.detail>0){openedByHover=false;return;}
   if(panel.hidden)open(event.detail===0);
   else close();
  });
  trigger.addEventListener('keydown',event=>{if(event.key==='ArrowDown'){event.preventDefault();open(true);}});
  document.addEventListener('keydown',event=>{if(!panel.hidden&&event.key==='Escape'){event.preventDefault();close(true);}});
  const insideMenu=target=>shell.contains(target)||panel.contains(target);
  document.addEventListener('pointerdown',event=>{if(!insideMenu(event.target))close();});
  document.addEventListener('focusin',event=>{if(!panel.hidden&&!insideMenu(event.target))close();});
  panel.addEventListener('click',event=>{if(event.target.closest('a,button'))close();});
  window.addEventListener('resize',()=>{if(!panel.hidden)position();},{passive:true});
  document.addEventListener('scroll',()=>{if(!panel.hidden)position();},{capture:true,passive:true});
  for(const event of ['resize','scroll'])window.visualViewport?.addEventListener(event,()=>{if(!panel.hidden)position();},{passive:true});
 }
})();

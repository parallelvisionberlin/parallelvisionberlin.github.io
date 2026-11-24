/* Collapse only PV LAB's mobile Image entrance masthead while scrolling.
   No changes to browser chrome, desktop navigation, other tools or wallet state. */
(()=>{
  const header=document.getElementById('studio-header');
  const gate=document.getElementById('gate');
  const app=document.getElementById('app');
  const welcome=document.getElementById('lab-welcome-start');
  const empty=document.getElementById('image-gallery-empty');
  if(!header||!gate||!app||!welcome||!empty)return;
  const mobile=window.matchMedia('(max-width:680px)');
  let frame=0;
  let wasImageEntry=false;
  const historySwitch=document.getElementById('history-moods-toggle');
  const welcomeTitle=welcome.querySelector('h2');
  // The History switch is absolutely positioned on Inspiration. On narrow
  // screens it can cross the heading even when the desktop layout is correct.
  // Move the title only if the rendered rectangles actually intersect.
  // This leaves working Safari positions untouched and never moves the cards.
  function avoidHistoryTitleOverlap(imageEntry){
    if(!welcomeTitle||!historySwitch)return;
    welcomeTitle.style.removeProperty('translate');
    if(!imageEntry||!app.classList.contains('pv-moods-discovery-open')||
      !historySwitch.getClientRects().length)return;
    const titleRect=welcomeTitle.getBoundingClientRect();
    const backRect=historySwitch.getBoundingClientRect();
    const crossing=backRect.left<titleRect.right&&backRect.right>titleRect.left&&
      backRect.top<titleRect.bottom&&backRect.bottom>titleRect.top;
    if(crossing)welcomeTitle.style.translate='0 '+Math.ceil(backRect.bottom-titleRect.top+12)+'px';
  }
  function update(){
    frame=0;
    const guestImage=!gate.hidden&&gate.classList.contains('pv-guest-image')&&
      gate.dataset.guestTool==='image';
    const firstImage=!app.hidden&&app.classList.contains('image-studio-active')&&
      !welcome.hidden&&!empty.hidden;
    const active=mobile.matches&&window.__PV_LAB_NATIVE__!==1;
    const imageEntry=active&&(firstImage||guestImage);
    // Both guests and signed-in first-image users keep the same 78px masthead.
    // Scroll thresholds must never resize it underneath a viewport-fixed dock.
    header.classList.toggle('pv-mobile-entry-condensed',imageEntry);
    avoidHistoryTitleOverlap(imageEntry);
    if(imageEntry&&!wasImageEntry&&window.scrollY>0)window.scrollTo(0,0);
    wasImageEntry=imageEntry;
  }
  function schedule(){
    if(frame)return;
    frame=window.requestAnimationFrame(update);
  }
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule,{passive:true});
  window.addEventListener('pageshow',schedule);
  // Recalculate the iOS gallery/header geometry after returning from another app.
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule();});
  const observer=new MutationObserver(schedule);
  for(const node of [gate,app,welcome,empty]){
    // Public tool navigation updates data-guest-tool without hiding the gate.
    // Restore the ordinary header immediately on Video/Upscaler/Fashion routes.
    observer.observe(node,{attributes:true,
      attributeFilter:node===gate?['hidden','class','data-guest-tool']:['hidden','class']});
  }
  schedule();
})();

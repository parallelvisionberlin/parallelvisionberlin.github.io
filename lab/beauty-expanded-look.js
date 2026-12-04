// Only Apply writes to ALTER's generation controls. All browsing happens in this draft.
export function createExpandedLook({dialog,trigger,source,buttonRows,groups,lipControls,updateDraft,commit}){
 const find=selector=>dialog.querySelector(selector);
 const compactTabs=[...document.querySelectorAll('[data-beauty-tab]')];
 const tabs=new Map(), galleries=new Map(), cards=new Map(), visited=new Set();
 const stagePhoto=find('#beauty-reference-image'), title=find('#beauty-reference-title');
 const controls=[find('#expanded-option-control'),find('#expanded-shade-control')];
 let draft,category,opener,activeHair='beauty-hair',lastHair=activeHair;
 const red=new Set(['french-girl','pin-up','old-hollywood']);
 const berry=new Set(['bold','plum','soft-goth','grunge-smudge','rose','euphoria-glitter']);
 const setting=id=>document.getElementById(id);
 const key=(id,value)=>id+'/'+value;
 function currentCard(){
  const id=category==='hair'?activeHair:'beauty-'+category;
  return cards.get(key(id,draft[id]));
 }
 function reveal(card){
  if(!card?.parentElement)return;
  const grid=card.parentElement, bounds=grid.getBoundingClientRect(), box=card.getBoundingClientRect();
  if(box.left<bounds.left)grid.scrollLeft+=box.left-bounds.left;
  else if(box.right>bounds.right)grid.scrollLeft+=box.right-bounds.right;
  if(box.top<bounds.top)grid.scrollTop+=box.top-bounds.top;
  else if(box.bottom>bounds.bottom)grid.scrollTop+=box.bottom-bounds.bottom;
 }
 stagePhoto.addEventListener('load',()=>stagePhoto.classList.remove('loading-reference'));
 // Wheel movement over the desktop photograph browses the same visible list.
 find('.beauty-reference-frame').addEventListener('wheel',event=>{
  if(event.ctrlKey || !matchMedia('(min-width:651px)').matches || !event.deltaY)return;
  const grid=galleries.get(category);
  if(!grid || grid.scrollHeight<=grid.clientHeight)return;
  event.preventDefault();
  const unit=event.deltaMode===1?16:event.deltaMode===2?grid.clientHeight:1;
  grid.scrollTop+=event.deltaY*unit;
 },{passive:false});
 function renderPhoto(){
  const card=currentCard(), original=card?.value==='keep';
  const label=card?.lastElementChild.textContent || setting('beauty-'+category).selectedOptions[0]?.textContent || 'Original';
  const url=original?(!source.hidden && source.getAttribute('src')):card?.dataset.preview;
  title.textContent=label;
  stagePhoto.hidden=!url;
  find('#beauty-reference-empty').hidden=!!url;
  find('#beauty-reference-empty').textContent=original?'Upload a photo to see your original reference.':'This preset has no reference photograph.';
  const frame=stagePhoto.parentElement;
  frame.dataset.preset=card?.value||'';
  const kind=find('.expanded-reference-kind');
  kind.hidden=category!=='hair'||original;
  kind.textContent=activeHair==='beauty-hair-color'?'Color reference':'Style reference';
  frame.dataset.category=original?'original':category;
  frame.style.setProperty('--preview-thumb',!original && url?card.firstElementChild.style.backgroundImage:'none');
  if(url && stagePhoto.getAttribute('src')!==url){
   stagePhoto.classList.add('loading-reference');
   stagePhoto.src=url;
   if(stagePhoto.complete && stagePhoto.naturalWidth)stagePhoto.classList.remove('loading-reference');
  }
  if(!url)stagePhoto.removeAttribute('src');
  stagePhoto.alt=label+' '+category+' preview';
  find('#beauty-ref-caption').textContent=original?'Original photograph':'Preset reference';
 }
 function populateControl(control,id,label){
  control.hidden=!id;
  if(!id)return;
  const select=control.querySelector('select');
  if(select.dataset.setting!==id || ![...select.options].some(option=>option.value===draft[id])){
   select.dataset.setting=id;
   const options=[...setting(id).options].filter(option=>cards.has(key(id,option.value))||option.value===draft[id]);
   select.replaceChildren(...options.map(option=>option.cloneNode(true)));
   control.firstElementChild.textContent=label;
  }
  select.value=draft[id];
 }
 function render(){
  const isMakeup=category==='makeup',isHair=category==='hair';
  for(const {picker} of lipControls)picker.hidden=!isMakeup;
  const makeup=draft['beauty-makeup'],suggestion=find('#beauty-shade-suggestion');
  suggestion.hidden=makeup==='keep';
  suggestion.textContent='Suggested for this look: '+(red.has(makeup)?'Classic Red':berry.has(makeup)?'Berry':'Nude');
  populateControl(controls[0],isMakeup?null:'beauty-'+category,isHair?'Hairstyle':tabs.get(category).textContent);
  populateControl(controls[1],isHair?'beauty-hair-color':null,'Hair color');
  const focused=currentCard();
  const items=[...galleries.get(category).children],index=items.indexOf(focused);
  for(const button of find('.expanded-browse').querySelectorAll('button')){
   button.disabled=Number(button.dataset.step)<0?index<=0:index===items.length-1;
  }
  controls[1].dataset.shade=draft['beauty-hair-color'];

  for(const card of galleries.get(category).children){
   card.setAttribute('aria-pressed',String(draft[card.dataset.setting]===card.value));
   card.tabIndex=card===focused?0:-1;
  }
  if(!focused?.isConnected)galleries.get(category).firstElementChild.tabIndex=0;
  updateDraft();
  renderPhoto();
 }
 function pick(id,value,showCard=true){
  if(id==='beauty-makeup' && draft[id]!==value){
   for(const control of lipControls)control.draft.value='keep';
  }
  draft[id]=value;
  if(showCard && (id==='beauty-hair'||id==='beauty-hair-color'))activeHair=id;
  render();
 }
 function activate(next){
  category=next;
  for(const [name,tab] of tabs){
   const active=name===next;
   tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;
   galleries.get(name).hidden=!active;
  }
  for(const {picker} of lipControls)picker.open=false;
  render();
  if(dialog.open && !visited.has(next)){reveal(currentCard());visited.add(next);}
 }
 function build(){
  for(const compact of compactTabs){
   const name=compact.dataset.beautyTab;
   const tab=document.createElement('button'),grid=document.createElement('div');
   tab.type='button';tab.textContent=compact.textContent;
   tab.id='expanded-tab-'+name;tab.setAttribute('role','tab');
   grid.id='expanded-gallery-'+name;grid.className='expanded-gallery';
   grid.setAttribute('role','tabpanel');grid.setAttribute('aria-labelledby',tab.id);
   tab.setAttribute('aria-controls',grid.id);tab.addEventListener('click',()=>activate(name));
   tabs.set(name,tab);galleries.set(name,grid);
   find('.expanded-tabs').append(tab);find('.expanded-lists').append(grid);
   for(const original of buttonRows.filter(button=>button.closest('#beauty-panel-'+name))){
    const id=original.dataset.beautyChoice,value=original.dataset.value;
    const photo=original.querySelector('.beauty-choice-photo');
    const card=document.createElement('button'),thumb=document.createElement('span'),label=document.createElement('span');
    card.type='button';card.className='expanded-card';card.dataset.setting=id;card.value=value;
    card.setAttribute('aria-label',original.getAttribute('aria-label'));
    label.className='expanded-card-name';thumb.className='expanded-card-photo';
    label.textContent=original.querySelector('.beauty-choice-name')?.textContent || original.textContent.trim();
    if(value!=='keep' && photo){
     thumb.style.backgroundImage=photo.style.backgroundImage;
     if(name==='hair')thumb.style.backgroundPosition=getComputedStyle(photo).backgroundPosition;
     card.dataset.preview=photo.dataset.fullPreview||photo.style.backgroundImage.slice(5,-2);
    }
    card.append(thumb,label);
    if(name!=='hair'||value!=='keep')grid.append(card);
    cards.set(key(id,value),card);
    card.addEventListener('click',()=>pick(id,value));
   }
   grid.addEventListener('keydown',event=>{
    const items=[...grid.children],index=items.indexOf(event.target);
    const columns=window.matchMedia('(max-width:650px)').matches?1:3;
    const next={ArrowRight:index+1,ArrowLeft:index-1,ArrowDown:index+columns,ArrowUp:index-columns,Home:0,End:items.length-1}[event.key];
    if(index<0||next===undefined)return;
    event.preventDefault();
    const card=items[Math.max(0,Math.min(next,items.length-1))];
    card.click();card.focus({preventScroll:true});reveal(card);
   });
  }
  find('.expanded-tabs').addEventListener('keydown',event=>{
   const items=[...tabs.keys()],index=items.indexOf(category);
   const next={ArrowRight:(index+1)%items.length,ArrowLeft:(index+items.length-1)%items.length,Home:0,End:items.length-1}[event.key];
   if(next===undefined)return;
   event.preventDefault();activate(items[next]);tabs.get(category).focus({preventScroll:true});
  });
 }
 function refreshOriginal(){
  for(const card of cards.values())if(card.value==='keep'){
   const thumb=card.firstElementChild;
   thumb.style.backgroundImage=source.hidden?'none':'url('+JSON.stringify(source.getAttribute('src'))+')';
   thumb.textContent=source.hidden?'↶':'';
  }
  if(dialog.open)renderPhoto();
 }
 function open(button){
  if(dialog.open||setting('beauty-makeup').disabled)return;
  if(!tabs.size)build();
  opener=button;visited.clear();
  draft=Object.fromEntries(groups.map(id=>[id,setting(id).value]));
  for(const control of lipControls){control.draft.value=control.applied.value;control.picker.open=false;}
  activeHair=lastHair;
  if(draft[activeHair]==='keep' && draft['beauty-hair']!=='keep')activeHair='beauty-hair';
  else if(draft[activeHair]==='keep' && draft['beauty-hair-color']!=='keep')activeHair='beauty-hair-color';
  if(button.dataset.beautyChoice && draft[button.dataset.beautyChoice]!==button.dataset.value){
   draft[button.dataset.beautyChoice]=button.dataset.value;
   for(const control of lipControls)control.draft.value='keep';
  }
  activate(compactTabs.find(tab=>tab.getAttribute('aria-selected')==='true').dataset.beautyTab);
  visited.add(category);
  refreshOriginal();
  dialog.showModal();
  tabs.get(category).focus({preventScroll:true});
  reveal(currentCard());
 }
 for(const button of find('.expanded-browse').querySelectorAll('button')){
  button.addEventListener('click',()=>{
   const items=[...galleries.get(category).children];
   const card=items[items.indexOf(currentCard())+Number(button.dataset.step)];
   if(card){pick(card.dataset.setting,card.value);reveal(card);}
  });
 }
 trigger.addEventListener('click',()=>open(trigger));
 for(const control of controls)control.querySelector('select').addEventListener('change',event=>{
  const id=event.target.dataset.setting;
  pick(id,event.target.value,id!=='beauty-hair-color'||draft['beauty-hair']==='keep');
  reveal(currentCard());
 });
 dialog.querySelector('form').addEventListener('submit',event=>{
  if(event.submitter?.value!=='apply'||setting('beauty-makeup').disabled)return;
  const changed=groups.some(id=>setting(id).value!==draft[id]);
  if(changed||lipControls.some(control=>control.applied.value!==control.draft.value))commit(draft,changed);
  lastHair=activeHair;
 });
 dialog.addEventListener('close',()=>{
  stagePhoto.removeAttribute('src');opener?.focus({preventScroll:true});
 });
 return {open,refreshOriginal,rememberHair(id){lastHair=id;}};
}

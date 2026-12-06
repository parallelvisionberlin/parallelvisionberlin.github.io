/* PV LAB public Character Studio flow. Public angles are display previews only. */
import {saveModelPhotos} from './editorial-model-handoff.js?v=20261102-eight-photos1';
const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search);
const cards=[...document.querySelectorAll('#cs-public-gallery .cs-card')];
const editorialFrame=query.get('from')==='identity' && window.parent!==window;
const originalAngles=[['Front','front'],['Side','side'],['Full Body','full-body'],['Back','back']];
let selectedCard;
const who=card=>{
 const img=card.querySelector('img');
 return {slug:new URL(card.href,location.href).searchParams.get('character'),name:img.alt,src:img.src};
};
const getCard=slug=>cards.find(card=>who(card).slug===slug);
function paintViews(target,person){
 target.replaceChildren();
 const refList=person.slug==='slate'?originalAngles:[['Original','original']];
 for(const [label,angle] of refList){
  const figure=document.createElement('figure');figure.className='cs-view-card';figure.setAttribute('role','img');figure.setAttribute('aria-label',person.name+' '+label+' view');
  if(angle==='original'){
   const image=document.createElement('img');image.src=person.src;image.alt=person.name+' original casting reference';image.loading='lazy';figure.append(image);
  }else{
   const sprite=document.createElement('div');sprite.className='cs-view-sprite cs-view-'+angle;
   sprite.setAttribute('aria-hidden','true');figure.append(sprite);
  }
  target.append(figure);
 }
 return refList.length;
}
async function handoff(person,button,status,destination='editorial'){
 button.disabled=true;status.textContent='';
 try{
  const response=await fetch(person.src);
  if(!response.ok)throw Error('Reference unavailable.');
  const blob=await response.blob();
  const file=new File([blob],person.name+'.'+(blob.type==='image/webp'?'webp':'jpg'),{type:blob.type});
  const id=await saveModelPhotos([file]);
  const target=destination==='editorial'
   ?'./full-editorial.html?start=1&modelPhoto='+encodeURIComponent(id)
   :'./studio.html?tool='+destination+'&publicCharacterPhoto='+encodeURIComponent(id);
  location.assign(target);
 }catch(e){status.textContent=e.message||'Character unavailable.';button.disabled=false;}
}
const panel=document.createElement('section');panel.id='cs-public-preview';panel.className='cs-public-preview';
panel.hidden=true;panel.setAttribute('aria-labelledby','cs-preview-name');
panel.innerHTML=[
 '<a id="cs-explore" class="cs-preview-photo" href="./character-studio.html?view=immersive&character=slate" aria-label="Explore selected character fullscreen"><img id="cs-preview-image" alt="" decoding="async"></a>',
 '<div class="cs-preview-details"><h2 id="cs-preview-name"></h2><nav class="cs-preview-actions" aria-label="Use selected character">',
  '<button class="cs-preview-action" type="button" data-cs-use="image"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="1"/><circle cx="8" cy="9" r="1.3"/><path d="m4 18 5-6 4 3 3-4 5 7"/></svg><span>Use in Image</span></button>',
  '<button class="cs-preview-action" type="button" data-cs-use="video"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4 20 12 7 20Z"/></svg><span>Use in Video</span></button>',
  '<button class="cs-preview-action" type="button" data-cs-use="editorial"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 21 8 12 13 3 8Z M3 12l9 5 9-5 M3 16l9 5 9-5"/></svg><span>Use in Editorial Studio</span></button>',
 '</nav><p id="cs-preview-status" role="status"></p></div>',
 '<div id="cs-preview-views" class="cs-view-grid" aria-label="Available character reference angles"></div>'
].join('');
$('cs-discover')?.after(panel);
function choose(card,updateUrl=true){
 if(!card)return;
 selectedCard=card;const person=who(card);
 document.body.classList.remove('cs-fullscreen');
 $('editorial-flow').hidden=false;$('cs-profile').hidden=true;$('cs-discover').hidden=false;
 $('cs-create-view').hidden=true;panel.hidden=false;
 $('cs-public-gallery').hidden=false;$('cs-private-gallery').hidden=true;$('cs-private-message').hidden=true;
 for(const item of cards){
  item.classList.toggle('is-selected',item===card);
  if(item===card)item.setAttribute('aria-current','true');else item.removeAttribute('aria-current');
 }
 document.querySelector('.cs-create')?.classList.remove('is-selected');
 $('cs-preview-name').textContent=person.name;
 $('cs-preview-image').src=person.src;$('cs-preview-image').alt=person.name+' casting portrait';
 paintViews($('cs-preview-views'),person);
 $('cs-preview-status').textContent='';
 for(const button of panel.querySelectorAll('[data-cs-use]')){
  button.disabled=false;
  button.onclick=()=>handoff(person,button,$('cs-preview-status'),button.dataset.csUse);
 }
 $('cs-explore').href='./character-studio.html?view=immersive&character='+encodeURIComponent(person.slug);
 $('cs-explore').setAttribute('aria-label','Explore '+person.name+' fullscreen');
 if(updateUrl){
  const url=new URL(location.href);url.searchParams.set('character',person.slug);
  for(const key of ['view','createCharacter','reviewPortrait'])url.searchParams.delete(key);
  history.replaceState(history.state,'',url);
 }
}
function immersive(card){
 const person=who(card);document.body.classList.add('cs-fullscreen');
 $('editorial-flow').hidden=true;panel.hidden=true;$('cs-profile').hidden=false;
 $('cs-profile').querySelector('.cs-back').href='./character-studio.html?character='+encodeURIComponent(person.slug);
 if(person.slug!=='slate')return;
 const description=$('cs-profile').querySelector('.cs-profile-copy p:nth-of-type(2)');
 if(description)description.textContent='A contemporary cinematic identity for editorial, fashion and narrative projects.';
 const heading=$('cs-profile').querySelector('.cs-section-title');
 if(heading)heading.textContent='Reference Views';
 const section=$('cs-public-reference');section.querySelector('img')?.setAttribute('hidden','');
 section.querySelector('p')?.setAttribute('hidden','');
 const bar=document.createElement('div');bar.className='cs-refs-head';bar.innerHTML='<h3>REFERENCE VIEWS</h3><span>4 VIEWS</span>';
 const grid=document.createElement('div');grid.id='cs-immersive-views';grid.className='cs-view-grid';
 paintViews(grid,person);section.append(bar,grid);
}
if(!editorialFrame){
 for(const card of cards)card.addEventListener('click',event=>{event.preventDefault();choose(card);});
$('cs-mine-tab')?.addEventListener('click',()=>{panel.hidden=true;});
$('cs-discover-tab')?.addEventListener('click',()=>{choose(selectedCard||cards[0],false);});
const active=getCard(query.get('character'));
if(query.get('view')==='immersive'&&active)immersive(active);
else if(query.get('view')==='create'||query.get('createCharacter')==='1'){
 $('cs-discover').hidden=false;$('cs-create-view').hidden=false;panel.hidden=true;
 $('panel-model').classList.remove('cs-create-mode');$('model-heading').textContent='Character Studio';
 $('cs-mobile-title').textContent='Character Studio';$('cs-tagline').textContent="Create someone who doesn't exist.";
 $('cs-cover').src='./visuals/character-casting/copper-inertia.webp';
 $('cs-create-back').hidden=true;document.querySelector('.cs-create')?.classList.add('is-selected');
}else if(query.get('view')!=='mine')choose(active||cards[0],false);
}

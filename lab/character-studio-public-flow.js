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
  const figure=document.createElement('figure');figure.className='cs-view-card';
  if(angle==='original'){
   const image=document.createElement('img');image.src=person.src;image.alt=person.name+' original casting reference';image.loading='lazy';figure.append(image);
  }else{
   const sprite=document.createElement('div');sprite.className='cs-view-sprite cs-view-'+angle;
   sprite.setAttribute('role','img');sprite.setAttribute('aria-label',person.name+' '+label+' preview');figure.append(sprite);
  }
  const caption=document.createElement('figcaption');caption.textContent=label;figure.append(caption);target.append(figure);
 }
 return refList.length;
}
async function handoff(person,button,status){
 button.disabled=true;status.textContent='';
 try{
  const response=await fetch(person.src);
  if(!response.ok)throw Error('Reference unavailable.');
  const blob=await response.blob();
  const file=new File([blob],person.name+'.'+(blob.type==='image/webp'?'webp':'jpg'),{type:blob.type});
  const id=await saveModelPhotos([file]);
  location.assign('./full-editorial.html?start=1&modelPhoto='+encodeURIComponent(id));
 }catch(e){status.textContent=e.message||'Character unavailable.';button.disabled=false;}
}
const panel=document.createElement('section');panel.id='cs-public-preview';panel.className='cs-public-preview';
panel.hidden=true;panel.setAttribute('aria-labelledby','cs-preview-name');
panel.innerHTML=[
 '<div class="cs-preview-photo"><img id="cs-preview-image" alt="" decoding="async"></div>',
 '<div class="cs-preview-details"><div class="cs-preview-head">',
 '<div><p class="cs-preview-eyebrow">PV LAB / CASTING REFERENCE</p><h2 id="cs-preview-name"></h2></div>',
 '<button id="cs-preview-use" type="button" class="cs-ivory-action">Use Character</button></div>',
 '<p id="cs-preview-note" class="cs-preview-note"></p>',
 '<div class="cs-refs-head"><h3>REFERENCE VIEWS</h3><span id="cs-preview-count"></span></div>',
 '<div id="cs-preview-views" class="cs-view-grid"></div>',
 '<div class="cs-preview-tail"><a id="cs-explore" href="#">Explore fullscreen</a><p role="status" id="cs-preview-status"></p></div></div>'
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
 $('cs-preview-note').textContent=person.slug==='slate'
  ?'A contemporary cinematic identity for editorial, fashion and narrative projects.'
  :'Explore the original casting reference.';
 const n=paintViews($('cs-preview-views'),person);$('cs-preview-count').textContent=n+(n===1?' VIEW':' VIEWS');
 $('cs-preview-status').textContent='';$('cs-preview-use').disabled=false;
 $('cs-preview-use').onclick=()=>handoff(person,$('cs-preview-use'),$('cs-preview-status'));
 $('cs-explore').href='./character-studio.html?view=immersive&character='+encodeURIComponent(person.slug);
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

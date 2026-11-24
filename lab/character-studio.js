import {saveModelPhotos} from './editorial-model-handoff.js?v=20261102-eight-photos1';
const byId=id=>document.getElementById(id);
const selected=[...document.querySelectorAll('.cs-card')].find(card=>new URL(card.href).searchParams.get('character')===new URLSearchParams(location.search).get('character'));
const nav=byId('editorial-primary-nav'),mobile=byId('editorial-mobile-menu');
mobile?.addEventListener('click',()=>{const next=mobile.getAttribute('aria-expanded')!=='true';mobile.setAttribute('aria-expanded',String(next));nav.classList.toggle('is-open',next);});
if(selected){
 const image=selected.querySelector('img'),name=image.alt,src=image.src;
 byId('cs-discover').hidden=true;byId('cs-profile').hidden=false;
 byId('cs-name').textContent=name;byId('cs-portrait').src=src;byId('cs-reference').src=src;byId('cs-reference').alt=name+' casting reference';
 byId('cs-editorial').addEventListener('click',async()=>{const button=byId('cs-editorial');button.disabled=true;try{const response=await fetch(src);if(!response.ok)throw Error('Reference unavailable.');const blob=await response.blob();const id=await saveModelPhotos([new File([blob],name+'.'+(blob.type==='image/webp'?'webp':'jpg'),{type:blob.type})]);location.assign('./full-editorial.html?start=1&modelPhoto='+encodeURIComponent(id));}catch(error){byId('cs-status').textContent=error.message;button.disabled=false;}});
}

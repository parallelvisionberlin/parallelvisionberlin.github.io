import {wardrobeCollections, wardrobeLooks, wardrobeLookById} from './editorial-wardrobe-catalog.js?v=20261205-1';

const featuredLooks = ['cobalt-collapse', 'orbital-gold', 'mercury-skin', 'white-fungus', 'night-passenger'];
const displayTitle = title => title.toLowerCase().replace(/\b[a-z]/g, letter => letter.toUpperCase());
const byId = id => document.getElementById(id);

function photo(src, className) {
 const image = document.createElement('img');
 image.className = className;
 image.alt = '';
 image.draggable = false;
 image.decoding = 'async';
 if(src) image.src = src;
 return image;
}

function lookCard(look) {
 const button = document.createElement('button');
 button.type = 'button';
 button.className = 'atelier-look wardrobe-card';
 button.dataset.wardrobeLook = look.id;
 button.setAttribute('aria-pressed', 'false');
 const full = photo(look.image, 'wardrobe-full');
 full.loading = 'lazy';
 const detail = photo(null, 'wardrobe-detail');
 const label = document.createElement('span');
 label.textContent = displayTitle(look.title);
 button.append(full, detail, label);
 // Download the second photograph only when a visitor can see the detail.
 const requestDetail = () => {
  if(detail.hasAttribute('src')) return;
  detail.addEventListener('load', () => detail.classList.add('is-ready'), {once:true});
  detail.src = look.image.replace('/editorial-wardrobe/', '/editorial-wardrobe/details/').replace(/\.jpg$/, '.webp');
 };
 button.addEventListener('pointerenter', event => {
  if(event.pointerType !== 'touch') requestDetail();
 });
 button.addEventListener('focus', () => {
  if(button.matches(':focus-visible')) requestDetail();
 });
 return button;
}

export function createEditorialWardrobe({selectLook, selectUpload, keepOriginal, clearLook, setActiveCharacter}) {
 const gallery = byId('outfit-gallery');
 const characterList = byId('wardrobe-characters');
 const dialog = byId('wardrobe-browser');
 const collections = byId('wardrobe-collections');
 const original = byId('wardrobe-original');
 const clear = byId('wardrobe-clear');
 let activeId = null, locked = false, pendingLook = null;
 let featuredTail = featuredLooks.at(-1);
 gallery.replaceChildren(...featuredLooks.map(id => lookCard(wardrobeLookById.get(id))));

 function assignOrChooseCharacter(action, name) {
  if(activeId !== null) {
   action(activeId);
   return;
  }
  pendingLook = action;
  const hint = byId('wardrobe-pick-target');
  hint.textContent = 'Choose who wears ' + name + '.';
  hint.hidden = false;
  characterList.querySelector('button')?.focus();
 }

 function chooseLook(event) {
  const button = event.target.closest('button[data-wardrobe-look]');
  if(!button || locked) return;
  const look = wardrobeLookById.get(button.dataset.wardrobeLook);
  if(!look) return;
  if(dialog.open) dialog.close();
  assignOrChooseCharacter(id => selectLook(look, id), displayTitle(look.title));
 }

 function updateSelectedCards(id) {
  for(const container of [gallery, collections]) {
   for(const card of container.querySelectorAll('[data-wardrobe-look]')) {
    const selected = id === card.dataset.wardrobeLook;
    card.setAttribute('aria-pressed', String(selected));
    card.classList.toggle('is-selected', selected);
    card.disabled = locked;
   }
  }
 }

 gallery.addEventListener('click', chooseLook);
 collections.addEventListener('click', chooseLook);
 const uploadLibrary = byId('wardrobe-upload-library');
 uploadLibrary.addEventListener('click', event => {
  const button = event.target.closest('[data-wardrobe-upload]');
  if(button && !locked) assignOrChooseCharacter(id => selectUpload(button.dataset.wardrobeUpload, id), button.textContent);
 });
 const browse = byId('wardrobe-browse');
 let selectedLookId = null;
 browse.addEventListener('click', () => {
  if(locked) return;
  if(!collections.childElementCount) {
   for(const family of wardrobeCollections) {
    const section = document.createElement('section');
    section.dataset.wardrobeCollection = family.id;
    const heading = document.createElement('h3');
    heading.id = 'wardrobe-family-' + family.id;
    heading.textContent = displayTitle(family.name);
    section.setAttribute('aria-labelledby', heading.id);
    const grid = document.createElement('div');
    grid.className = 'wardrobe-collection-grid';
    grid.append(...wardrobeLooks.filter(look => look.family === family.id).map(lookCard));
    section.append(heading, grid);
    collections.append(section);
   }
  }
  updateSelectedCards(selectedLookId);
  dialog.showModal();
 });
 byId('wardrobe-close').addEventListener('click', () => dialog.close());
 characterList.addEventListener('click', event => {
  const button = event.target.closest('[data-wardrobe-character]');
  if(!button || locked) return;
  const id = button.dataset.wardrobeCharacter;
  const requested = pendingLook;
  pendingLook = null;
  setActiveCharacter(id);
  if(requested) requested(id);
 });
 original.addEventListener('change', () => {
  if(locked || activeId === null) return;
  if(original.checked) keepOriginal(activeId);
  else clearLook(activeId);
 });
 clear.addEventListener('click', () => {
  if(!locked && activeId !== null) clearLook(activeId);
 });

 function characterCard(person, existing) {
  let button = existing;
  if(!button) {
   button = document.createElement('button');
   button.type = 'button';
   button.className = 'wardrobe-character';
   button.dataset.wardrobeCharacter = person.id;
   const copy = document.createElement('span');
   copy.className = 'wardrobe-character-copy';
   copy.append(document.createElement('strong'), document.createElement('small'));
   button.append(photo(null, 'wardrobe-portrait'), copy, photo(null, 'wardrobe-assigned-thumb'));
  }
  for(const [selector, src] of [['.wardrobe-portrait', person.thumbnail], ['.wardrobe-assigned-thumb', person.look?.thumbnail]]) {
   const image = button.querySelector(selector);
   image.hidden = !src;
   if(src && image.getAttribute('src') !== src) image.src = src;
   if(!src) image.removeAttribute('src');
  }
  const lookName = person.look?.name || 'Choose a look';
  button.querySelector('strong').textContent = person.name;
  button.querySelector('small').textContent = lookName;
  button.setAttribute('aria-label', 'Style ' + person.name + ', ' + lookName);
  button.setAttribute('aria-pressed', String(person.id === activeId));
  button.disabled = locked;
  return button;
 }

 function renderUploads(uploads) {
  const existing = new Map(Array.from(uploadLibrary.children, node => [node.dataset.wardrobeUpload, node]));
  for(const item of uploads) {
   let button = existing.get(item.id);
   existing.delete(item.id);
   if(!button) {
    button = document.createElement('button');
    button.type = 'button';
    button.className = 'wardrobe-upload';
    button.dataset.wardrobeUpload = item.id;
    button.append(photo(null, 'wardrobe-upload-thumb'), document.createElement('span'));
    uploadLibrary.append(button);
   }
   const thumbnail = button.querySelector('img');
   thumbnail.hidden = !item.thumbnail;
   if(item.thumbnail && thumbnail.getAttribute('src') !== item.thumbnail) thumbnail.src = item.thumbnail;
   button.querySelector('span').textContent = item.name;
   button.setAttribute('aria-pressed', String(item.id === selectedLookId));
   button.disabled = locked;
  }
  for(const stale of existing.values()) stale.remove();
 }

 function render({characters, activeCharacterId, uploads = [], locked: isLocked = false}) {
  activeId = activeCharacterId ?? null;
  locked = isLocked;
  if(!characters.length || activeId !== null) pendingLook = null;
  if(!pendingLook) byId('wardrobe-pick-target').hidden = true;
  if(!characters.length && dialog.open) dialog.close();
  const active = characters.find(person => person.id === activeId);
  selectedLookId = active?.look?.id ?? null;
  const tail = wardrobeLookById.has(selectedLookId) && !featuredLooks.includes(selectedLookId) ? selectedLookId : featuredLooks.at(-1);
  if(tail !== featuredTail) {
   gallery.lastElementChild.replaceWith(lookCard(wardrobeLookById.get(tail)));
   featuredTail = tail;
  }
  renderUploads(uploads);
  byId('wardrobe-heading').textContent = active ? 'Wardrobe for ' + active.name : 'Wardrobe';
  browse.disabled = locked || !characters.length;
  original.disabled = locked || !active;
  original.checked = Boolean(active?.look?.original);
  byId('wardrobe-original-label').textContent = 'Keep original outfit' + (active ? ' (' + active.name + ')' : '');
  clear.hidden = !active?.look || Boolean(active.look.original);
  clear.disabled = locked;
  const styled = characters.filter(person => person.look).length;
  byId('wardrobe-count').textContent = styled + (styled === 1 ? ' model styled' : ' models styled');
  byId('wardrobe-assignments').hidden = !characters.length;
  updateSelectedCards(selectedLookId);
  const existing = new Map(Array.from(characterList.children, node => [node.dataset.wardrobeCharacter, node]));
  // Keep the active button in the DOM so keyboard focus survives assignment changes.
  for(const [index, person] of characters.entries()) {
   const button = characterCard(person, existing.get(person.id));
   existing.delete(person.id);
   if(characterList.children[index] !== button) characterList.insertBefore(button, characterList.children[index] || null);
  }
  for(const stale of existing.values()) stale.remove();
  const review = byId('review-wardrobe-pairs');
  review.hidden = !characters.length;
  review.replaceChildren(...characters.map(person => {
   const row = document.createElement('li');
   if(person.thumbnail) row.append(photo(person.thumbnail, 'wardrobe-review-portrait'));
   const name = document.createElement('strong');
   name.textContent = person.name;
   const look = document.createElement('span');
   look.textContent = person.look?.name || 'No look selected';
   row.append(name, look);
   return row;
  }));
 }
 return {render};
}

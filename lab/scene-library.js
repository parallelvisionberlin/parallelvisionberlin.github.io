// PV LAB Scene Library. Uses existing private photo packs and reference APIs.
// No new provider calls, training jobs, credit charges or automatic generations.
import {notifyCharacterLibraryChanged} from './character-library-events.js?v=20261203-1';
const PREFIX='PVSCENE1|';
const CHARACTER_ANGLES=new Map([
  ['face-front','Face front'],
  ['face-side','Face profile'],
  ['body-front','Full body front'],
  ['body-back','Full body back']
]);
const CATEGORIES=[
  {id:'characters',label:'Characters',role:'identity',help:'People, AI models and robots'},
  {id:'outfits',label:'Outfits',role:'outfit',help:'Clothing and complete looks'},
  {id:'props',label:'Props',role:'object',help:'Objects, products and vehicles'},
  {id:'locations',label:'Locations',role:'room',help:'Places, interiors and sets'}
];
const SCENE_NOTE_SUGGESTIONS=Object.freeze({
    "characters": "Keep recognizable facial features, hair, proportions and skin details consistent. Do not copy the original background.",
    "outfits": "Preserve garment silhouette, fabric, colors, patterns and distinctive details; fit naturally to the new scene.",
    "props": "Preserve the object shape, size, materials, markings and color. Do not replace, duplicate or redesign it.",
    "locations": "Preserve the architecture, layout, objects and distinctive details. Do not add, remove, replace or rearrange elements."
  });
export const suggestedSceneNote=categoryId=>SCENE_NOTE_SUGGESTIONS[categoryId]||'';
export const isSceneLibraryPack=pack=>typeof pack?.name==='string'&&/^PVSCENE1\|(characters|outfits|props|locations)\|.{1,80}$/.test(pack.name);
// Choose a source image closest to the card's aspect ratio. Keep saved source
// order unchanged so the image generator receives references in their original order.
export function sceneCoverId(refs,ratios=[],targetRatio=1.55){
  if(!Array.isArray(refs))return null;
  let chosen=refs.find(ref=>typeof ref?.id==='string'&&ref.id)?.id||null;
  let best=Infinity;
  refs.forEach((ref,i)=>{
    if(typeof ref?.id!=='string'||!ref.id)return;
    const ratio=ratios[i];
    if(!Number.isFinite(ratio)||ratio<=0)return;
    const score=Math.abs(Math.log(ratio/targetRatio));
    if(score<best){best=score;chosen=ref.id;}
  });
  return chosen;
}
// Select a small, prompt-relevant view subset from ONE saved visual entity.
// Profile shot descriptions come from optional one-time image analysis. Without
// analysis, preserve input order. Never pretend that this is a trained LoRA.
export function selectElementViews(item,prompt='',limit=2){
  const refs=Array.isArray(item?.refs)?item.refs:[];
  const max=Math.max(0,Math.min(refs.length,Number.isInteger(limit)?limit:2));
  if(!max)return [];
  const profile=item?.profile;
  const stop=new Set(['the','and','for','with','from','in','on','at','this','that','inside','into','a','an',
    'of','to','de','la','el','en','con','un','una','del','los','las','por','que','room','location']);
  const tokens=String(prompt||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .split(/[^\p{L}\p{N}]+/u).filter(x=>x.length>2&&!stop.has(x));
  const shots=Array.isArray(profile?.shots)?profile.shots:[];
  const ranked=refs.map((ref,index)=>{
    const shot=shots.find(s=>s.index===index);
    const words=[...(shot?.keywords||[]),shot?.description||'',ref?.name||'']
      .join(' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
      .split(/[^\p{L}\p{N}]+/u).filter(Boolean);
    const matched=tokens.filter(t=>words.some(w=>w===t||w.startsWith(t)||t.startsWith(w)));
    return {index,score:new Set(matched).size*10+Math.min((shot?.keywords||[]).length,6)*0.01};
  });
  ranked.sort((a,b)=>b.score-a.score||a.index-b.index);
  const chosen=ranked.slice(0,max).map(x=>x.index);
  return chosen;
}
export function elementAttachmentIndices(item,prompt,capacity){
  if(item.category==='characters'){
    const refs=Array.isArray(item.refs)?item.refs:[];
    if(!refs.length||refs.some(ref=>!ref?.id))throw Error('This Character has missing photographs. Open it and check its saved photos.');
    if(refs.length>capacity)throw Error('@'+item.title+' has '+refs.length+' saved photos, but the selected model has '+Math.max(0,capacity)+' reference slots available. Choose a model with room for all '+refs.length+' photos or save a smaller Character. Nothing was attached.');
    return refs.map((_,index)=>index);
  }
  return selectElementViews(item,prompt,Math.min(capacity,item.category==='props'?1:2));
}
export function elementReferenceNote(item,selectedIndex){
  // Preserve the user's authored saved note (including full appearance/props)
  // before adding only the visual facts that fit the provider's note budget.
  const authored=String(item.refs?.[selectedIndex]?.note||'').slice(0,300);
  const identity=String(item.profile?.signature||item.profile?.summary||'').slice(0,145);
  const shot=item.profile?.shots?.find(s=>s.index===selectedIndex);
  const view=String(shot?.description||'').slice(0,65);
  const notes=[authored||'@'+String(item.title||'').slice(0,70)+' is one consistent '+item.category+'.'];
  if(identity)notes.push('Visual signature: '+identity);
  if(view)notes.push('View: '+view);
  return notes.join(' ').slice(0,300);
}

// Keep the full authored note independent of the existing private visual
// profile. The compiler can share its signature across the selected views.
export function characterPhotoMetadata(item,index){
  if(item.category!=='characters')return {};
  const shot=item.profile?.shots?.find(shot=>shot.index===index);
  return {note:item.refs[index].note||'',characterView:item.refs[index].characterView,
    characterSignature:item.profile?.signature||item.profile?.summary,characterShot:shot?.description};
}

const category=id=>CATEGORIES.find(c=>c.id===id)||CATEGORIES[0];
const safeName=value=>String(value||'').trim().replace(/[\r\n|]+/g,' ').replace(/\s+/g,' ').slice(0,70);

function referenceNote(cat,title,appearance,extra){
  let note='';
  if(cat.id==='characters'){
    note=appearance==='full'
      ?'Character @'+title+': use this person, including recognizable face, hair and clothing. Do not copy the original background or pose.'
      :'Character @'+title+': match facial identity only. Do not copy clothing, pose, light or background.';
  }else if(cat.id==='outfits')note='Outfit @'+title+': transfer this clothing, not the model or setting.';
  else if(cat.id==='props')note='Prop @'+title+': preserve object design; adapt scale and lighting to the scene.';
  else note='Location @'+title+': use this setting, without copying incidental people.';
  return (note+(extra?' '+extra:'')).slice(0,300);
}

// The reference modal and Character Studio mount the same photo and note controls.
export function bindReferencePhotos({photos,selectedCategory,isWorking,isEditing,assetPhoto,setStatus,hideSceneToast}) {
  const $=id=>document.getElementById(id);
  function releasePhoto(photo){
    if(photo.owned&&photo.url)URL.revokeObjectURL(photo.url);
  }
  function removePhoto(i){
    releasePhoto(photos[i]);
    const view=photos[i].characterView;
    photos.splice(i,1);renderPhotos();
    if(view)$('scene-character-angles').querySelector('[data-angle="'+view+'"]')?.focus();
  }
  function clearPhotos(){
    photos.forEach(releasePhoto);
    photos.splice(0);renderPhotos();
  }
  function renderDraftPhoto(host,item){
    const preview=document.createElement('span');preview.className='scene-draft-preview';
    if(item.url){
      const img=document.createElement('img');img.src=item.url;img.alt='';
      preview.append(img);
    }else assetPhoto(preview,item.id);
    host.append(preview);
  }
  function photoRemoveButton(i,label){
    const remove=document.createElement('button');remove.type='button';remove.textContent='×';
    remove.setAttribute('aria-label','Remove '+label);remove.disabled=isWorking();
    remove.onclick=()=>{if(!isWorking())removePhoto(i);};
    return remove;
  }
  function acceptPhotoDrop(node,view){
    node.addEventListener('dragover',event=>{
      if(!event.dataTransfer.types.includes('Files'))return;
      event.preventDefault();node.classList.toggle('is-dragging',!isWorking());
    });
    node.addEventListener('dragleave',()=>node.classList.remove('is-dragging'));
    node.addEventListener('drop',event=>{
      if(!event.dataTransfer.files.length)return;
      event.preventDefault();event.stopPropagation();node.classList.remove('is-dragging');
      if(isWorking())return;
      try{appendPhotos(event.dataTransfer.files,view);}catch(error){setStatus(error.message,true);}
    });
  }
  function renderPhotos(){
    const tray=$('scene-photos'),angles=$('scene-character-angles');
    const character=selectedCategory().id==='characters';
    tray.replaceChildren();angles.replaceChildren();
    if(character)for(const [view,label] of CHARACTER_ANGLES){
      const index=photos.findIndex(item=>item.characterView===view),item=photos[index];
      const slot=document.createElement('div');slot.className='scene-angle-slot';
      const caption=document.createElement('strong');caption.textContent=label;
      const pick=document.createElement('button');pick.type='button';pick.dataset.angle=view;
      pick.className='scene-angle-pick';pick.disabled=isWorking();
      pick.setAttribute('aria-label',(item?'Replace ':'Add ')+label+' photo');
      pick.onclick=()=>{
        const input=$('scene-angle-file');input.dataset.angle=view;input.click();
      };
      if(item)renderDraftPhoto(pick,item);
      const hint=document.createElement('span');hint.textContent=item?'Replace':'+ Add photo';
      pick.append(hint);slot.append(caption,pick);
      if(item){
        const remove=photoRemoveButton(index,label+' photo');remove.className='scene-angle-remove';
        const unassign=document.createElement('button');unassign.type='button';
        unassign.className='scene-angle-unassign';unassign.textContent='Move to Extras';
        unassign.setAttribute('aria-label','Move '+label+' photo to Extras');unassign.disabled=isWorking();
        unassign.onclick=()=>{
          delete item.characterView;renderPhotos();
          tray.querySelector('[aria-label="Assign angle to selected photograph '+(index+1)+'"]')?.focus();
        };
        slot.append(remove,unassign);
      }
      acceptPhotoDrop(slot,view);angles.append(slot);
    }
    photos.forEach((item,i)=>{
      if(character&&CHARACTER_ANGLES.has(item.characterView))return;
      const box=document.createElement('div');box.className='scene-photo';
      const label='selected photograph '+(i+1);
      renderDraftPhoto(box,item);
      box.append(photoRemoveButton(i,label));
      if(character){
        const assign=document.createElement('select');
        assign.setAttribute('aria-label','Assign angle to '+label);
        assign.append(new Option('Extra',''),...[...CHARACTER_ANGLES].map(([view,title])=>new Option(title,view)));
        assign.disabled=isWorking();
        assign.onchange=()=>{
          const view=assign.value;
          const previous=photos.find(photo=>photo.characterView===view);
          if(previous)delete previous.characterView;
          item.characterView=view;renderPhotos();
          angles.querySelector('[data-angle="'+view+'"]')?.focus();
        };
        box.append(assign);
      }
      tray.append(box);
    });
    $('scene-photo-count').textContent=photos.length+' / 8 images';
    $('scene-photo-hint').hidden=!!photos.length;
  }
  function appendPhotos(list,view=''){
    if(isWorking())return;
    const incoming=Array.from(list||[]);
    if(!incoming.length)return;
    const index=view?photos.findIndex(photo=>photo.characterView===view):-1;
    if(view&&incoming.length!==1)throw Error('Drop one photograph in this angle.');
    if(incoming.length>8-photos.length+(index>=0?1:0))throw Error('Choose up to eight images per saved item.');
    const ids=new Set(photos.filter((_,i)=>i!==index).map(photo=>photo.id).filter(Boolean));
    for(const entry of incoming){
      const file=entry.file||entry;
      if(!file||!String(file.type||'').startsWith('image/')||!file.size)
        throw Error('Choose a valid image file.');
      if(entry.file&&entry.id){
        if(ids.has(entry.id))throw Error('This photograph is already in the saved set.');
        ids.add(entry.id);
      }
    }
    for(const entry of incoming){
      const file=entry.file||entry;
      const externalUrl=entry.file&&(entry.thumbUrl||entry.url);
      const photo={file,id:entry.file?entry.id||null:null,url:externalUrl||URL.createObjectURL(file),owned:!externalUrl,characterView:view};
      if(index<0)photos.push(photo);
      else{releasePhoto(photos[index]);photos[index]=photo;}
    }
    if(isEditing())$('scene-consent').checked=false;
    renderPhotos();
    hideSceneToast();setStatus('');
  }
  function syncNoteUi(){
    const field=$('scene-note'),counter=$('scene-note-count');
    counter.textContent=field.value.length+' / '+field.maxLength;
    counter.classList.toggle('is-full',field.value.length>=field.maxLength);
    field.placeholder=({
      characters:'What facial or personal details must stay consistent?',
      outfits:'Which clothing details should stay unchanged?',
      props:'What makes this object recognizable?',
      locations:'What must stay the same in this location?'
    })[selectedCategory().id]||'Details you want the model to preserve';
  }
  function updateAppearance(){
    const isCharacter=selectedCategory().id==='characters';
    $('scene-character-angles').hidden=!isCharacter;
    $('scene-extras-label').hidden=!isCharacter;
    $('scene-upload-label').textContent=isCharacter?'+ Add extras':'+ Upload photos';
    $('scene-photo-hint').textContent=isCharacter
      ?'Angles are optional. Add up to eight photos in total.'
      :'Select 1 to 8 images.';
    $('scene-identity-options').hidden=!isCharacter;
    $('scene-consent-wrap').hidden=!isCharacter;
    $('scene-create-description').textContent=isCharacter
      ?'Use clear photographs of the same adult. Identity only guides the face without copying wardrobe or background.'
      :'Save reference images for future scenes. Roles are applied automatically when you use them.';
    syncNoteUi();renderPhotos();
  }
  $('scene-note').addEventListener('input',syncNoteUi);
  $('scene-note-suggest').onclick=()=>{
    if(isWorking())return;
    const field=$('scene-note'),suggestion=suggestedSceneNote(selectedCategory().id);
    if(!suggestion)return;
    if(field.value.trim()&&field.value.trim()!==suggestion
      &&!window.confirm('Replace your current note with the suggested note?'))return;
    field.value=suggestion;syncNoteUi();field.focus();
    field.setSelectionRange(field.value.length,field.value.length);
  };
  acceptPhotoDrop($('scene-files').closest('label'),'');
  acceptPhotoDrop($('scene-photos'),'');
  $('scene-angle-file').onchange=event=>{
    try{
      const view=event.target.dataset.angle;
      if(CHARACTER_ANGLES.has(view)&&selectedCategory().id==='characters'){
        appendPhotos(event.target.files,view);
        $('scene-character-angles').querySelector('[data-angle="'+view+'"]')?.focus();
      }
    }catch(error){setStatus(error.message,true);}
    event.target.value='';
  };
  $('scene-files').onchange=event=>{
    try{appendPhotos(event.target.files);}catch(error){setStatus(error.message,true);}
    event.target.value='';
  };
  return {appendPhotos,clearPhotos,renderPhotos,updateAppearance};
}

export function referencePackDraft({categoryId,name,consent,photos,packs,appearance,notes,original,editAppearance,editNote}) {
  const cat=category(categoryId),title=safeName(name);
  if(!title)throw Error('Name your '+cat.label.toLowerCase().slice(0,-1)+' first.');
  if(!photos.length)throw Error('Choose at least one photograph.');
  if(cat.id==='characters'&&!consent)throw Error('Confirm that you are authorized to use the person’s photos.');
  const packName=PREFIX+cat.id+'|'+title;
  if(!original&&packs.length>=40)throw Error('You can save up to 40 reference collections and photo packs.');
  if(packs.some(p=>p.id!==original?.id&&p.name?.toLowerCase()===packName.toLowerCase()))throw Error('You already saved '+title+' in '+cat.label+'. Use another name.');
  const extra=String(notes||'').trim().slice(0,120),role=cat.id==='characters'&&appearance==='full'?'custom':cat.role;
  const labels=photos.map((item,i)=>{
    const ref=item.ref;
    const label={
      name:ref?.name||item.file?.name||title+'-'+(i+1),role,
      ...(role==='outfit'?{target:'full'}:role==='object'?{target:'prop'}:{}),
      note:referenceNote(cat,title,appearance,extra)
    };
    if(ref&&appearance===editAppearance&&extra===editNote){
      const oldPrefix=referenceNote(cat,original.title,editAppearance,'');
      label.note=ref.note?.startsWith(oldPrefix)
        ?(referenceNote(cat,title,appearance,'')+ref.note.slice(oldPrefix.length)).slice(0,300)
        :ref.note||'';
      label.role=ref.role;
    }
    if(cat.id==='characters'&&item.characterView)label.characterView=item.characterView;
    return label;
  });
  return {cat,title,packName,labels};
}

export async function persistReferencePack({api,uploadAsset,prepareElementPhoto,photos,draft,original,check=()=>{},progress=()=>{}}) {
  const {packName,labels}=draft;
  for(const [index,item] of photos.entries()){
    check();
    if(item.id)continue;
    progress('Uploading photo '+(index+1)+' of '+photos.length+'…');
    const file=await prepareElementPhoto(item.file);
    check();
    const assetId=await uploadAsset(file);
    check();
    if(typeof assetId!=='string'||!assetId)throw Error('The server did not confirm the photo upload. Try again.');
    item.id=assetId;
  }
  check();
  const ids=photos.map(item=>item.id);
  progress('Saving references privately…');
  const updated=await api(original?'/api/packs/'+encodeURIComponent(original.id):'/api/packs',{
    method:'POST',body:{name:packName,engine:'seedance',referenceSourceIds:ids,referenceRoles:labels,
      ...(original?{expected:{name:original.name,refs:original.refs}}:{})}
  });
  check();
  if(typeof updated?.id!=='string'||!updated.id)throw Error('The server did not confirm the save. Check your library or retry.');
  const samePhotos=original&&original.refs.length===ids.length&&original.refs.every((ref,i)=>ref.id===ids[i]);
  return {id:updated.id,name:packName,refs:updated.refs||labels.map((label,i)=>({id:ids[i],...label})),
    created_at:original?.created_at||Date.now(),...(samePhotos&&original.profile?{profile:original.profile}:{})};
}

export function uploadReferenceAsset(api,file,{replacementJobId=null}={}) {
  return api('/api/uploads',{method:'POST',headers:{'Content-Type':file.type,'X-Filename':encodeURIComponent(file.name||'source.png'),
    ...(replacementJobId?{'X-Replacement-Job-Id':replacementJobId}:{})},body:file}).then(result=>result.id);
}

export function createSceneLibrary({api,uploadAsset,assetFile,prepareElementPhoto,assetPhoto,getAssetRatio,getReferences,getReferenceLimit,getContext,prepareUse,addReferences,loadPacks,getAllPacks,notify,action,closeOverlays,openPhotoPacks}) {
  const $=id=>document.getElementById(id);
  const dialog=$('scene-library-dialog');
  if(!dialog)return {open(){},sync(){},renderSelected(){},fromGallery(){}};
  const elementsInfo=$('scene-elements-info');
  const elementsInfoTriggers=[$('scene-elements-info-toggle'),$('scene-elements-info-toggle-mobile')].filter(Boolean);
  let elementsInfoFocus=elementsInfoTriggers[0]||null;
  function setElementsInfoOpen(visible){
    if(!elementsInfo)return;
    elementsInfo.hidden=!visible;
    for(const button of elementsInfoTriggers)button.setAttribute('aria-expanded',String(visible));
  }
  for(const button of elementsInfoTriggers){
    button.addEventListener('click',()=>{
      elementsInfoFocus=button;
      setElementsInfoOpen(elementsInfo.hidden);
    });
  }
  dialog.addEventListener('click',event=>{
    if(!elementsInfo?.hidden&&!elementsInfo.contains(event.target)
      &&!elementsInfoTriggers.some(button=>button.contains(event.target)))setElementsInfoOpen(false);
  });
  let current='characters',entries=[],allPacks=[],view='browse',photos=[],working=false,selectedId=null,featuredExpanded=false,selectedPhotoIndex=0,sortMode='recent',viewMode='grid';
  const coverChoices=new Map(),coverRequests=new Map();
   const pendingProfiles=new Map(),failedProfiles=new Map();
  const sceneToast=$('scene-toast'),leaveConfirm=$('scene-leave-confirm');
  let pendingNavigation=null,editing=null,editBaseline='',editNote='',editAppearance='',cardMenu=null;
  function hideSceneToast(){if(sceneToast)sceneToast.hidden=true;}
  function showSceneToast(message){
    if(!sceneToast)return;
    $('scene-toast-message').textContent=String(message||'');
    sceneToast.hidden=false;
  }
  if($('scene-toast-dismiss'))$('scene-toast-dismiss').onclick=hideSceneToast;
  let coverRevision=0;
  function renderCover(host,item){
    const refs=item?.refs||[];
    const front=refs.find(ref=>ref.characterView==='face-front');
    if(front){assetPhoto(host,front.id);return;}
    const first=sceneCoverId(refs);
    if(!first){assetPhoto(host,null);return;}
    const chosen=coverChoices.get(item.id)||first;
    // The authenticated thumbnail renderer takes a container, never an IMG.
    // It inserts an image only after successfully decoding it.
    assetPhoto(host,chosen);
    if(refs.length<2||typeof getAssetRatio!=='function'||coverChoices.has(item.id))return;
    let pending=coverRequests.get(item.id);
    if(!pending){
      const revision=coverRevision;
      pending=(async()=>{
        // The visible cover gets first priority. Reading every source immediately
        // can force multiple cold Cloudflare thumbnail transformations at once.
        const ratios=Array(refs.length).fill(null);
        const firstIndex=refs.findIndex(ref=>ref?.id===first);
        if(firstIndex>=0){
          try{ratios[firstIndex]=await getAssetRatio(first);}catch{}
        }
        if(revision!==coverRevision)return null;
        // Give the thumbnail a chance to paint before refining the crop.
        await new Promise(resolve=>{
          if(typeof window.requestIdleCallback==='function')
            window.requestIdleCallback(resolve,{timeout:1000});
          else window.setTimeout(resolve,80);
        });
        if(revision!==coverRevision)return null;
        const remaining=refs.map((ref,i)=>({ref,i}))
          .filter(({ref,i})=>i!==firstIndex&&ref?.id);
        let next=0;
        // Cover matching is optional background work, never a four-image burst
        // competing with the first visible card.
        await Promise.all(Array.from({length:Math.min(2,remaining.length)},async()=>{
          while(next<remaining.length&&revision===coverRevision){
            const {ref,i}=remaining[next++];
            try{ratios[i]=await getAssetRatio(ref.id);}catch{}
          }
        }));
        if(revision!==coverRevision)return null;
        const best=sceneCoverId(refs,ratios)||first;
        coverChoices.set(item.id,best);
        return best;
      })().catch(()=>first);
      coverRequests.set(item.id,pending);
    }
    void pending.then(best=>{
      if(best&&best!==chosen&&host.isConnected&&entries.includes(item))
        assetPhoto(host,best);
    });
  }
  // The visual profile is not a trained model. Surface only verified state:
  // stored result, in-flight request, local failure, or not yet analyzed.
  function profileSignal(item){
    const state=item.profile?'ready':pendingProfiles.has(item.id)?'analyzing':failedProfiles.has(item.id)?'failed':'idle';
    const labels={ready:'Visual profile ready',analyzing:'Adding visual details',failed:'Photos ready',idle:'Photos ready'};
    const badge=document.createElement('span');
    badge.className='scene-profile-status';badge.dataset.state=state==='failed'?'idle':state;
    badge.setAttribute('role','status');
    badge.title=state==='ready'?'Visual details saved for reuse.':
      state==='analyzing'?'Preparing optional visual details.':
      'Saved photographs are ready to use. Optional visual analysis can improve reference selection.';
    const dot=document.createElement('i');dot.setAttribute('aria-hidden','true');
    badge.append(dot,document.createTextNode(labels[state]));
    return badge;
  }
  const itemFromPack=pack=>{
    if(!isSceneLibraryPack(pack))return null;
    const name=pack.name.slice(PREFIX.length).split('|');
    return {...pack,category:name[0],title:name.slice(1).join('|')};
  };
  const setStatus=(message,error=false)=>{
    for(const id of ['scene-library-status','scene-browse-status']){
      const node=$(id);
      if(node){node.textContent=message||'';node.classList.toggle('is-error',!!error);}
    }
    // Validation and upload errors must be readable without scrolling.
    if(error&&view==='create')showSceneToast(message);
  };
  // The editor action wrapper shows the usual account notification. Keep the
  // same error in the library, so users can correct their selection in place.
  const runTask=task=>action(async()=>{try{await task();}catch(error){setStatus(error.message,true);throw error;}});
  function setWorking(value){
    working=!!value;
    $('scene-save').disabled=working;
    $('scene-new').disabled=working||allPacks.length>=40;
    $('scene-done').disabled=working;
    for(const id of ['scene-back','scene-cancel','scene-close'])$(id).disabled=working;
    $('scene-attached').disabled=working;
    $('scene-files').disabled=working;
    $('scene-angle-file').disabled=working;
    $('scene-name').disabled=working;
    $('scene-note').disabled=working;
    $('scene-category').disabled=working||!!editing;
    dialog.querySelectorAll('#scene-character-angles button,#scene-photos button,#scene-photos select,#scene-create input[type=radio],#scene-create input[type=checkbox]').forEach(el=>el.disabled=working);
    $('scene-note-suggest').disabled=working;
    dialog.querySelectorAll('[data-scene-use],[data-scene-delete],[data-scene-edit],[data-scene-actions]').forEach(btn=>btn.disabled=working);
  }
  const {appendPhotos,clearPhotos,updateAppearance}=bindReferencePhotos({photos,selectedCategory:() => category($('scene-category').value),
    isWorking:()=>working,isEditing:()=>!!editing,assetPhoto,setStatus,hideSceneToast});
  function appearanceValue(){
    return dialog.querySelector('input[name="scene-appearance"]:checked')?.value||'identity';
  }
  function draftSnapshot(){
    return JSON.stringify([$('scene-name').value,$('scene-note').value,appearanceValue(),
      $('scene-consent').checked,$('scene-smart-analyze').checked,
      photos.map(photo=>[photo.url||photo.id,photo.characterView||''])]);
  }
  function create(categoryId=current,starting=[],item=null){
    if(working)return;
    current=category(categoryId).id;view='create';setStatus('');hideSceneToast();
    editing=item;closeCardMenu();clearPhotos();
    const cat=category(current),first=item?.refs[0];
    editAppearance=first?.role==='custom'?'full':'identity';
    const originalNote=first?.note||'',prefix=referenceNote(cat,item?.title,editAppearance,'');
    editNote=item&&originalNote.startsWith(prefix)?originalNote.slice(prefix.length).trim():'';
    $('scene-editor-title').textContent=item?'Edit character':current==='characters'?'New character':'Save reference';
    $('scene-save').textContent=item?'Save changes':'Save item';
    $('scene-category').value=current;
    $('scene-category').disabled=!!item;
    $('scene-name').value=item?.title||'';
    $('scene-note').value=editNote;
    $('scene-consent').checked=!!item;
    $('scene-smart-analyze').checked=!item||!!item.profile;
    dialog.querySelector('input[name="scene-appearance"][value="'+editAppearance+'"]').checked=true;
    if(item)photos.push(...item.refs.map(ref=>({id:ref.id,ref,characterView:ref.characterView})));
    $('scene-browser').hidden=true;
    $('scene-create').hidden=false;
    updateAppearance();
    if(starting.length)appendPhotos(starting);
    editBaseline=draftSnapshot();
    $('scene-name').focus();
  }
  function browse(){
    view='browse';editing=null;setStatus('');hideSceneToast();clearPhotos();
    $('scene-create').hidden=true;$('scene-browser').hidden=false;
    render();
  }
  function open(categoryId){
    if(!getContext().owner){notify('Sign in to use Saved References.',true);return;}
    if(getContext().busy){notify('Wait for the current operation to finish.',true);return;}
    if(categoryId)current=category(categoryId).id;
    selectedId=null;selectedPhotoIndex=0;featuredExpanded=false;
    closeOverlays();
    view='browse';editing=null;$('scene-create').hidden=true;$('scene-browser').hidden=false;
    dialog.classList.toggle('scene-from-image',getContext().tool==='image');
    if(getContext().tool==='image'){
      const anchor=$('scene-image-open')?.getBoundingClientRect();
      dialog.style.setProperty('--scene-dialog-bottom',Math.ceil(Math.max(80,window.innerHeight-(anchor?.top||window.innerHeight-130)+10))+'px');
    }
    setStatus('');
    setElementsInfoOpen(false);
    if(!dialog.open)dialog.showModal();
    render();
  }
  function close(){
    if(working)return;
    if(leaveConfirm?.open)leaveConfirm.close();
    pendingNavigation=null;
    if(dialog.open)dialog.close();
    setElementsInfoOpen(false);
    hideSceneToast();clearPhotos();setStatus('');
  }
  function hasUnsavedDraft(){
    if(view!=='create')return false;
    if(editing)return draftSnapshot()!==editBaseline;
    return !!(photos.length||$('scene-name').value.trim()||$('scene-note').value.trim()
      ||$('scene-category').value!==current
      ||dialog.querySelector('input[name="scene-appearance"]:checked')?.value==='full'
      ||$('scene-consent').checked||$('scene-smart-analyze')?.checked===false);
  }
  function navigateTo(destination){
    if(destination?.type==='close'){close();return;}
    if(destination?.type==='packs'){close();openPhotoPacks?.();return;}
    if(destination?.type==='category'){
      current=category(destination.id).id;
      selectedId=null;selectedPhotoIndex=0;featuredExpanded=false;
      $('scene-search').value='';
    }
    browse();
  }
  function requestNavigation(destination){
    if(working)return;
    if(!hasUnsavedDraft()){navigateTo(destination);return;}
    if(!leaveConfirm)return;
    const active=category($('scene-category').value);
    const target=destination.type==='category'?category(destination.id).label:
      destination.type==='packs'?'Photo packs':destination.type==='close'?'Image Studio':'your library';
    $('scene-leave-title').textContent='Save your '+active.label.toLowerCase().slice(0,-1)+'?';
    const needs=[];
    if(!$('scene-name').value.trim())needs.push('a name');
    if(!photos.length)needs.push('at least one photo');
    $('scene-leave-message').textContent='You have unsaved changes. Save before opening '+target+', discard them, or keep editing.'
      +(needs.length?' To save, add '+needs.join(' and ')+'.':'');
    pendingNavigation=destination;
    if(!leaveConfirm.open)leaveConfirm.showModal();
    $('scene-leave-stay').focus();
  }
  if(leaveConfirm){
    $('scene-leave-stay').onclick=()=>{
      leaveConfirm.close();pendingNavigation=null;$('scene-name').focus();
    };
    $('scene-leave-discard').onclick=()=>{
      const destination=pendingNavigation;
      leaveConfirm.close();pendingNavigation=null;
      navigateTo(destination);
    };
    $('scene-leave-save').onclick=()=>{
      const destination=pendingNavigation;
      leaveConfirm.close();pendingNavigation=null;
      void save(()=>navigateTo(destination));
    };
    // A queued close event from a previous confirmation must never erase
    // the destination of a confirmation opened immediately afterward.
    leaveConfirm.addEventListener('close',()=>{if(!leaveConfirm.open)pendingNavigation=null;});
  }

  const iconPaths={
    characters:'<circle cx="12" cy="7.5" r="3.5"/><path d="M5 20v-2.2c0-3.8 14-3.8 14 0V20Z"/>',
    outfits:'<path d="M9 4 7 6 3 8l3 5 2-1v9h8v-9l2 1 3-5-4-2-2-2c-.9 2-5.1 2-6 0Z"/>',
    props:'<path d="m12 2.8 8 4.5v9.4l-8 4.5-8-4.5V7.3Z"/><path d="m4 7.3 8 4.5 8-4.5M12 11.8v9.4"/>',
    locations:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>'
  };
  const categoryDescriptions={
    characters:'People and identities for your projects.',
    outfits:'Clothing and complete looks for your projects.',
    props:'Objects and details for your projects.',
    locations:'Places and environments for your projects.'
  };
  function closeCardMenu(restoreFocus=false){
    if(!cardMenu)return;
    const {trigger,panel}=cardMenu;cardMenu=null;
    trigger.setAttribute('aria-expanded','false');panel.hidden=true;
    trigger.closest('.scene-card').classList.remove('scene-card-menu-open');
    if(restoreFocus)trigger.focus();
  }
  function characterActions(item){
    const host=document.createElement('div');host.className='scene-card-menu';
    const trigger=document.createElement('button');trigger.type='button';trigger.className='scene-delete';
    trigger.textContent='···';trigger.setAttribute('aria-label','Actions for '+item.title);
    trigger.dataset.sceneActions='';trigger.disabled=working;
    trigger.setAttribute('aria-expanded','false');
    const panel=document.createElement('div');panel.className='scene-card-menu-panel';panel.hidden=true;
    panel.id='scene-actions-'+item.id;trigger.setAttribute('aria-controls',panel.id);
    const edit=document.createElement('button');edit.type='button';edit.textContent='Edit';
    edit.onclick=()=>create(item.category,[],item);
    const remove=document.createElement('button');remove.type='button';remove.textContent='Delete';
    remove.onclick=()=>{closeCardMenu(true);void deleteItem(item);};
    trigger.onclick=()=>{
      if(cardMenu?.trigger===trigger){closeCardMenu(true);return;}
      closeCardMenu();
      cardMenu={trigger,panel};panel.hidden=false;
      trigger.setAttribute('aria-expanded','true');
      host.closest('.scene-card').classList.add('scene-card-menu-open');
      edit.focus();
    };
    panel.append(edit,remove);host.append(trigger,panel);
    return host;
  }
  // An opened Character is its own workspace. The archive grid belongs to the
  // library overview, never underneath the selected item.
  function renderFeatured(item){
    const host=$('scene-feature');
    host.replaceChildren();
    host.hidden=!item||!item.refs?.length;
    if(host.hidden)return;
    host.setAttribute('aria-label',item.title+' details');
    const back=document.createElement('button');back.type='button';
    back.className='scene-detail-back';back.textContent='Back to '+category(current).label;
    back.setAttribute('aria-label','Back to '+category(current).label);
    back.onclick=()=>{selectedId=null;selectedPhotoIndex=0;render();};
    const photo=document.createElement('div');photo.className='scene-feature-cover';
    photo.setAttribute('role','img');photo.setAttribute('aria-label',item.title+' selected photograph');
    const index=Math.max(0,Math.min(item.refs.length-1,selectedPhotoIndex));
    assetPhoto(photo,item.refs[index].id);
    const content=document.createElement('div');content.className='scene-feature-content';
    const eyebrow=document.createElement('span');eyebrow.className='scene-feature-eyebrow';
    eyebrow.textContent=current==='characters'?'SAVED CHARACTER':'SAVED ELEMENT';
    const title=document.createElement('h3');title.textContent=item.title;
    const summary=document.createElement('p');
    summary.textContent=item.refs.length+' saved photograph'+(item.refs.length===1?'':'s')+' · Reusable visual reference, not a trained model.';
    const actions=document.createElement('div');actions.className='scene-feature-action-row';
    // Saved photos work without optional visual analysis. Never gate paid
    // image/video work on an unrelated free-analysis quota or provider outage.
    const use=document.createElement('button');use.type='button';
    use.className='scene-feature-attach';use.dataset.sceneUse='';
    const attached=getReferences().some(r=>r.elementId===item.id)||
      item.refs.every(ref=>getReferences().some(r=>r.id===ref.id));
    use.textContent=attached?'Already in scene':'Use in scene';
    use.disabled=attached||working;
    use.onclick=()=>{void useItem(item);};
    actions.append(use);
    if(!item.profile){
      const retry=document.createElement('button');retry.type='button';
      retry.className='scene-feature-details scene-feature-analyze';
      retry.textContent=pendingProfiles.has(item.id)?'Analyzing…':'Analyze photos';
      retry.disabled=working||pendingProfiles.has(item.id);
      retry.onclick=()=>{setStatus('Adding visual details to @'+item.title+'…');void analyzeSavedElement(item,true);};
      actions.append(retry);
    }
    if(item.category==='characters'){
      const edit=document.createElement('button');edit.type='button';
      edit.className='scene-muted-button';edit.textContent='Edit character';
      edit.dataset.sceneEdit='';edit.disabled=working;
      edit.onclick=()=>create(item.category,[],item);
      actions.append(edit);
    }
    content.append(eyebrow,title,profileSignal(item),summary,actions);
    const details=document.createElement('div');details.className='scene-feature-expanded';
    const photos=document.createElement('div');photos.className='scene-feature-photos';
    photos.setAttribute('aria-label',item.title+' saved photographs');
    const buttons=[];
    const note=document.createElement('small');note.className='scene-feature-photo-note';
    const photoLabel=i=>CHARACTER_ANGLES.get(item.refs[i].characterView);
    note.textContent=photoLabel(index)||'Choose a photograph to preview';
    item.refs.forEach((ref,i)=>{
      if(!ref.id)return;
      const tile=document.createElement('button');tile.type='button';
      tile.className='scene-feature-shot';
      const label=photoLabel(i);
      tile.setAttribute('aria-label',label?'View '+label:'View photograph '+(i+1)+' of '+item.refs.length);
      tile.setAttribute('aria-pressed',String(i===index));
      assetPhoto(tile,ref.id);
      if(label)tile.title=label;
      tile.onclick=()=>{
        selectedPhotoIndex=i;assetPhoto(photo,ref.id);
        note.textContent=label||'Choose a photograph to preview';
        buttons.forEach(button=>button.setAttribute('aria-pressed',String(button===tile)));
      };
      buttons.push(tile);photos.append(tile);
    });
    details.append(photos,note);
    host.append(back,photo,content,details);
  }

  function render(){
    if(view!=='browse'||!dialog.open)return;
    closeCardMenu();
    const categoryData=category(current);
    const tabs=$('scene-tabs');tabs.replaceChildren();
    for(const cat of CATEGORIES){
      const btn=document.createElement('button');btn.type='button';
      btn.className='scene-category-tab'+(current===cat.id?' is-selected':'');
      btn.setAttribute('aria-pressed',String(current===cat.id));
      const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
      icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('fill','none');
      icon.setAttribute('stroke','currentColor');icon.setAttribute('stroke-width','1.7');
      icon.setAttribute('stroke-linecap','round');icon.setAttribute('stroke-linejoin','round');
      icon.setAttribute('aria-hidden','true');icon.innerHTML=iconPaths[cat.id];
      const label=document.createElement('span');label.textContent=cat.label;
      const arrow=document.createElement('span');arrow.className='scene-tab-chevron';
      arrow.textContent='›';arrow.setAttribute('aria-hidden','true');
      btn.append(icon,label,arrow);
      btn.onclick=()=>requestNavigation({type:'category',id:cat.id});
      tabs.append(btn);
    }
    const packsLink=document.createElement('button');packsLink.type='button';
    packsLink.className='scene-category-tab scene-photo-packs-link';
    packsLink.setAttribute('aria-label','Open Photo packs');
    packsLink.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.2" y="5.3" width="17.6" height="13.4" rx="2"/><circle cx="8.1" cy="9.4" r="1.5"/><path d="m4 16 5-5 4 3 3-3 4 4"/></svg><span>Photo packs</span><span class="scene-tab-chevron" aria-hidden="true">›</span>';
    packsLink.onclick=()=>requestNavigation({type:'packs'});
    tabs.append(packsLink);
    $('scene-library-title').textContent=categoryData.label;
    $('scene-description').textContent=categoryDescriptions[current];
    $('scene-search').placeholder='Search '+categoryData.label.toLowerCase()+'...';
    $('scene-search').setAttribute('aria-label','Search '+categoryData.label.toLowerCase());
    const query=String($('scene-search').value||'').trim().toLowerCase();
    const categoryItems=entries.filter(x=>x.category===current);
    const list=categoryItems.filter(x=>x.title.toLowerCase().includes(query));
    if(sortMode==='name')list.sort((a,b)=>a.title.localeCompare(b.title));
    else if(sortMode==='name-desc')list.sort((a,b)=>b.title.localeCompare(a.title));
    else {
      // Photo Packs defaults to recent, retaining API order when timestamps
      // are unavailable. Sorting is presentation-only, never saved to D1.
      const stamp=item=>Date.parse(item.updatedAt||item.updated_at||item.createdAt||item.created_at||'')||0;
      if(list.some(item=>stamp(item)))list.sort((a,b)=>stamp(b)-stamp(a));
    }
    // A saved item is not automatically selected; its private photograph
    // belongs to the card, not in place of the collection heading.
    const selected=list.find(i=>i.id===selectedId)||null;
    if(!selected)selectedId=null;
    const hero=$('scene-category-hero');
    hero.dataset.category=current;
    hero.setAttribute('aria-label',categoryData.label+' collection');
    $('scene-category-hero-title').textContent=categoryData.label;
    $('scene-category-hero-subtitle').textContent=categoryDescriptions[current];
    // The collection heading belongs to the overview only. F removes category
    // artwork, while a selected Character still opens its existing detail view.
    hero.hidden=!!selected;
    dialog.classList.toggle('scene-item-open',!!selected);
    renderFeatured(selected);
    $('scene-active-label').textContent='All '+categoryData.label.toLowerCase();
    $('scene-library-count').textContent=query
      ?list.length+' matching · '+categoryItems.length+' saved'
      :categoryItems.length+' saved';
    const singular={characters:'character',outfits:'outfit',props:'prop',locations:'location'}[current];
    const createButton=$('scene-new');
    createButton.setAttribute('aria-label','New '+singular);
    createButton.title='New '+singular;
    $('scene-new-label').textContent='New '+singular;
    createButton.disabled=working||allPacks.length>=40;
    $('scene-sort').setAttribute('aria-label','Sort '+categoryData.label.toLowerCase());
    const grid=$('scene-grid');grid.replaceChildren();grid.dataset.view=viewMode;
    $('scene-grid-view').setAttribute('aria-pressed',String(viewMode==='grid'));
    $('scene-list-view').setAttribute('aria-pressed',String(viewMode==='list'));
    for(const item of list){
      const card=document.createElement('article');card.className='scene-card'+(item.id===selectedId?' is-selected':'');
      const select=document.createElement('button');select.type='button';select.className='scene-card-select';
      select.setAttribute('aria-label','Preview '+item.title);
      select.setAttribute('aria-pressed',String(item.id===selectedId));
      const top=document.createElement('div');top.className='scene-card-image';
      top.setAttribute('role','img');top.setAttribute('aria-label',item.title+' cover');
      renderCover(top,item);
      const title=document.createElement('strong');title.textContent=item.title;
      const meta=document.createElement('small');meta.textContent=item.refs.length+' image'+(item.refs.length===1?'':'s');
      const details=document.createElement('div');details.className='scene-card-details';details.append(title,meta,profileSignal(item));
      select.append(top,details);
      select.onclick=()=>{
        selectedId=item.id;selectedPhotoIndex=Math.max(0,item.refs.findIndex(ref=>ref.characterView==='face-front'));
        featuredExpanded=false;render();
      };
      const actions=document.createElement('div');actions.className='scene-card-actions';
      // Every saved Element can be attached, including when optional analysis is unavailable.
      const use=document.createElement('button');use.type='button';use.className='scene-use';
      const already=getReferences().some(active=>active.elementId===item.id)||item.refs.every(ref=>getReferences().some(active=>active.id===ref.id));
      use.textContent=already?'Added ✓':'Use in scene';use.disabled=already||working;
      use.dataset.sceneUse='';use.onclick=()=>{void useItem(item);};
      actions.append(use);
      if(item.category==='characters')actions.append(characterActions(item));
      else{
        const remove=document.createElement('button');remove.type='button';remove.className='scene-delete';
        remove.textContent='···';remove.title='Delete '+item.title;remove.setAttribute('aria-label','Delete '+item.title);
        remove.dataset.sceneDelete='';remove.onclick=()=>{void deleteItem(item);};
        actions.append(remove);
      }
      card.append(select,actions);grid.append(card);
    }
    const empty=$('scene-empty');
    empty.hidden=!!list.length;
    $('scene-empty-heading').textContent=query?'No matching '+categoryData.label.toLowerCase():'No '+categoryData.label.toLowerCase()+' yet';
    $('scene-empty-description').textContent=query
      ?'Try a different search.'
      :'Save reusable reference photographs and find them here next time.';
    renderSelected();
  }
  function renderSelected(){
    const host=$('scene-video-selected');
    if(!host)return;
    host.replaceChildren();
    const selected=entries.filter(e=>getReferences().some(a=>a.elementId===e.id)||(e.refs.length&&e.refs.every(r=>getReferences().some(a=>a.id===r.id))));
    host.hidden=!selected.length||getContext().tool==='video';
    if(host.hidden)return;
    const label=document.createElement('small');label.textContent='Saved in this scene';
    host.append(label);
    for(const e of selected){
      const chip=document.createElement('span');chip.className='scene-attached-chip';
      chip.textContent='@'+e.title;
      chip.title=category(e.category).label+' · Remove individual images from References to detach';
      host.append(chip);
    }
  }
  // An Element that was saved while Gemini was down must be re-indexable.
  // Share in-flight requests, never cache failed promises, and keep originals intact.
  function analyzeSavedElement(item,showFailure=false){
    if(item.profile)return Promise.resolve(item.profile);
    const existing=pendingProfiles.get(item.id);
    if(existing)return existing;
    failedProfiles.delete(item.id);
    const pending=api('/api/elements/'+encodeURIComponent(item.id)+'/analyze',{method:'POST'})
      .then(async result=>{
        if(!result?.profile)throw Error('No visual profile was returned.');
        item.profile=result.profile;
        failedProfiles.delete(item.id);
        await loadPacks();
        if(dialog.open&&view==='browse'&&current===item.category)
          setStatus('@'+item.title+' visual analysis ready. Saved photos are unchanged.');
        return result.profile;
      })
      .catch(error=>{
        failedProfiles.set(item.id,String(error?.message||'Optional visual analysis failed.'));
        if(showFailure&&dialog.open&&view==='browse'&&current===item.category)
          setStatus('@'+item.title+' is saved and ready to use. Optional visual analysis is unavailable right now.');
        return null;
      })
      .finally(()=>{
        if(pendingProfiles.get(item.id)===pending)pendingProfiles.delete(item.id);
        if(dialog.open&&view==='browse')render();
      });
    pendingProfiles.set(item.id,pending);
    if(dialog.open&&view==='browse')render();
    return pending;
  }
  async function useItem(item){
    if(working)return;
    // The stored photos and their individual guidance remain useful even
    // before a visual profile is built. Do not start analysis on attachment.
    const context=getContext();
    if(context.tool==='video'&&!['reference','extend','transform'].includes(context.mode)){setStatus('Open Saved References from Video Reference set, Extend or Transform.',true);return;}
    if(context.tool==='image'&&!context.supportsReferences){setStatus('Choose an Image model that supports image references.',true);return;}
    const currentRefs=getReferences();
    if(currentRefs.some(ref=>ref.elementId===item.id)||item.refs.every(ref=>currentRefs.some(active=>active.id===ref.id))){
      setStatus(item.title+' is already attached.');return;
    }
    const capacity=getReferenceLimit()-currentRefs.length;
    if(capacity<1){setStatus('This model has no free reference slots. Remove an image or choose a model with more references.',true);return;}
    let indices;
    try{indices=elementAttachmentIndices(item,context.prompt||'',capacity);}
    catch(error){setStatus(error.message,true);return;}
    let attached=false;
    setWorking(true);setStatus('Preparing @'+item.title+' as one Element…');
    try{
      await runTask(async()=>{
        // Characters send every saved photo, in saved order, with its own note.
        // Other Element categories retain their existing relevant-view selection.
        const chosen=indices.map(i=>({ref:item.refs[i],i})).filter(x=>x.ref?.id);
        if(!chosen.length)throw Error('This Element has no usable photographs.');
        const files=await Promise.all(chosen.map(({ref,i})=>assetFile(ref.id,safeName(item.title)+'-'+(i+1))));
        if(context.tool==='image'&&!currentRefs.length)prepareUse();
        const labels=chosen.map(({ref,i})=>({...ref,
          elementId:item.id,elementName:item.title,elementCategory:item.category,
          elementView:i,elementCount:item.refs.length,
          note:elementReferenceNote(item,i),
          ...(context.tool==='image'?characterPhotoMetadata(item,i):{})
        }));
        await addReferences(files,chosen.map(({ref})=>ref.id),labels);
        // Video prepares upload-safe copies of saved photographs, so a prepared
        // reference can have a new upload ID (or no ID while uploading). Match
        // the saved Element and its original view index, not the asset ID.
        // This checks deck attachment only; video uploads have their own status.
        if(!chosen.every(({i})=>getReferences().some(active=>active.elementId===item.id&&active.elementView===i&&active.file)))
          throw Error('Not all selected views were attached. Please try again.');
        attached=true;
        setStatus('@'+item.title+' added as one Element · '+chosen.length+' photo'+(chosen.length===1?'':'s')+' attached.');
      });
    }finally{
      setWorking(false);
      if(attached&&dialog.open){
        // Returning to the existing Image deck is navigation only. The saved
        // Element is already represented by one @name thumbnail; do not insert
        // text into the user's prompt or start a paid generation.
        close();
        if(context.tool==='image'&&window.matchMedia('(min-width:821px)').matches)
          requestAnimationFrame(()=>{
            if(!dialog.open&&getContext().owner&&getContext().tool==='image')
              $('image-composer-prompt')?.focus({preventScroll:true});
          });
      }else render();
    }
  }
  async function deleteItem(item){
    if(working||!window.confirm('Delete '+item.title+' from Saved References? Generations already made will remain in History.'))return;
    setWorking(true);setStatus('Removing saved item…');
    try{
      await runTask(async()=>{
        await api('/api/packs/'+encodeURIComponent(item.id),{method:'DELETE'});
        await loadPacks();
        setStatus('Removed '+item.title+'.');
      });
    }finally{setWorking(false);render();}
  }
  async function save(afterSuccess=null){
    if(working)return;
    const original=editing,analyze=$('scene-smart-analyze').checked;
    let draft;
    try{draft=referencePackDraft({categoryId:$('scene-category').value,name:$('scene-name').value,consent:$('scene-consent').checked,
      photos,packs:allPacks,appearance:appearanceValue(),notes:$('scene-note').value,original,editAppearance,editNote});}
    catch(error){setStatus(error.message,true);return;}
    const {cat,title}=draft,revision=editorRevision;
    const check=()=>{if(revision!==editorRevision)throw Error('Session changed.');};
    let saved=false;
    setWorking(true);hideSceneToast();setStatus('Saving references privately…');
    try{
      await runTask(async()=>{
        const updatedPack=await persistReferencePack({api,uploadAsset,prepareElementPhoto,photos,draft,original,check});
        const ids=updatedPack.refs.map(ref=>ref.id);
        const samePhotos=original&&original.refs.length===ids.length&&original.refs.every((ref,i)=>ref.id===ids[i]);
        sync([...allPacks.filter(pack=>pack.id!==updatedPack.id),updatedPack]);
        saved=true;
        if(cat.id==='characters')notifyCharacterLibraryChanged();
        selectedId=updatedPack.id;
        if(!title.toLowerCase().includes($('scene-search').value.trim().toLowerCase()))$('scene-search').value='';
        selectedPhotoIndex=Math.max(0,updatedPack.refs.findIndex(ref=>ref.characterView==='face-front'));
        featuredExpanded=false;
        current=cat.id;browse();
        setStatus(title+(original?' updated.':' saved to '+cat.label+'. No generation was started.'));
        const savedElement=entries.find(item=>item.id===updatedPack.id);
        if(analyze&&savedElement&&!savedElement.profile){
          setStatus('@'+title+' saved. Preparing its reusable visual profile…');
          const pending=pendingProfiles.get(savedElement.id);
          if(pending&&!samePhotos){
            void pending.then(()=>{
              const latest=entries.find(item=>item.id===savedElement.id);
              if(latest?.refs.length===ids.length&&latest.refs.every((ref,i)=>ref.id===ids[i]))
                return analyzeSavedElement(latest,true);
            });
          }else void analyzeSavedElement(savedElement,true);
        }
      });
    }finally{
      if(revision===editorRevision)setWorking(false);
      if(saved&&typeof afterSuccess==='function')afterSuccess();
    }
  }
  let editorRevision=0;
  function reset(){editorRevision++;working=false;if(leaveConfirm?.open)leaveConfirm.close();pendingNavigation=null;if(dialog.open)dialog.close();hideSceneToast();clearPhotos();allPacks=[];entries=[];selectedId=null;selectedPhotoIndex=0;featuredExpanded=false;coverRevision++;coverChoices.clear();coverRequests.clear();pendingProfiles.clear();failedProfiles.clear();setStatus('');renderSelected();}
  function sync(packs){
    allPacks=Array.isArray(packs)?packs:[];
    coverRevision++;coverChoices.clear();coverRequests.clear();
    entries=allPacks.map(itemFromPack).filter(Boolean);
    render();
    renderSelected();
  }
  async function fromGallery(job){
    if(!job?.outputId){notify('Choose a completed image in Gallery first.',true);return;}
    try{
      const file=await assetFile(job.outputId,'gallery-character');
      open('characters');create('characters',[file]);
      setStatus('Gallery image ready. Choose the category, add more photos if needed, and save.');
    }catch(error){notify('Could not load the Gallery image: '+error.message,true);}
  }
  $('scene-close').onclick=()=>requestNavigation({type:'close'});
  $('scene-done').onclick=()=>requestNavigation({type:'close'});
  $('scene-back').onclick=()=>requestNavigation({type:'library'});
  $('scene-cancel').onclick=()=>requestNavigation({type:'library'});
  $('scene-new').onclick=()=>create(current);
  $('scene-search').addEventListener('input',render);
  $('scene-sort').addEventListener('change',event=>{
    if(!['recent','name','name-desc'].includes(event.target.value))return;
    sortMode=event.target.value;featuredExpanded=false;render();
  });
  $('scene-grid-view').onclick=()=>{viewMode='grid';render();};
  $('scene-list-view').onclick=()=>{viewMode='list';render();};
  $('scene-category').onchange=updateAppearance;
  $('scene-attached').onclick=()=>{
    try{
      if(!getReferences().length)throw Error('Add reference photos to the editor first, or upload them here.');
      appendPhotos(getReferences());setStatus('Attached photos selected. Remove unrelated images before saving.');
    }catch(error){setStatus(error.message,true);}
  };
  $('scene-save').onclick=()=>{void save();};
  dialog.addEventListener('click',event=>{
    if(cardMenu&&!cardMenu.trigger.parentElement.contains(event.target))closeCardMenu();
  });
  dialog.addEventListener('cancel',event=>{
    if(cardMenu){event.preventDefault();closeCardMenu(true);return;}
    if(elementsInfo&&!elementsInfo.hidden){
      event.preventDefault();setElementsInfoOpen(false);elementsInfoFocus?.focus();return;
    }
    if(working){event.preventDefault();return;}
    if(hasUnsavedDraft()){event.preventDefault();requestNavigation({type:'close'});}
  });
  dialog.addEventListener('close',()=>{
    closeCardMenu();editing=null;
    setElementsInfoOpen(false);
    if(!working){hideSceneToast();clearPhotos();setStatus('');}
  });
  return {open,close,reset,sync,renderSelected,fromGallery,
    items:()=>entries.slice(),useById:async id=>{
      const item=entries.find(entry=>entry.id===id);
      if(!item)return false;
      await useItem(item);return true;
    }
  };
}

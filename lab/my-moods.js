import {MOODS,userFacingImagePrompt,moodById} from './moods.js?v=20261011-midnight-reverie1&hd=20261011&raveBudget=1&editorialHD=2&moodImageHD=1&raveNight=4&dreamcore=7&syntheticRefs=1&raveIdentity=1&filmRevision=4&hkContinuity=4&hkScene=5&hkCinematography=1&midnightFlashV2=1&moodLock=20261014-mood-consistency1&dreamBlur=20261015v1&filmCapture=20261016v2&hkLight=20261021v10&fisheye=20261020v1&fisheyeCover=20261021v1&hkRefs=20261023two1&dreamBlurBase=20261024v1&fisheyeY2K=20261024v1&eightiesTape=20261024v3&hyperPopMaterial=20261024v1&dreamBlurExposure=20261102v2&softPastelV2=20261111a&cinema90s=20261205v2';

// Personal moodboards: authenticated, private, and independent of paid generation.
// Reference photos are inspiration only; they are not secretly sent to a model.
export function createMyMoods({api,assetBlob,moodUI,notify,active}){
  const $=id=>document.getElementById(id);
  const dialog=$('moodboard-editor');
  const form=$('moodboard-form');
  const title=$('moodboard-editor-title'),targetRow=$('moodboard-target-row');
  const target=$('moodboard-target'),name=$('moodboard-name'),direction=$('moodboard-direction');
  const base=$('moodboard-base'),intensity=$('moodboard-intensity');
  const imageList=$('moodboard-images'),imageCount=$('moodboard-images-count');
  const save=$('moodboard-save'),remove=$('moodboard-delete'),message=$('moodboard-editor-status');
  const upload=$('moodboard-upload');
  let boards=[],editing=null,fromJob=null,stagedIds=[],stagedFiles=[],saving=false,epoch=0,loading=null;
  const urls=new Map();
  function find(id){return boards.find(board=>board.id===id)||null;}
  function all(){return [...boards];}
  function flash(text,error=false){message.textContent=text;message.classList.toggle('error',!!error);}
  function getPayload(){return {
    name:name.value.trim(),
    direction:direction.value.trim(),
    baseMoodId:base.value||null,
    intensity:Number(intensity.value),
    imageIds:[...stagedIds]
  };}
  function clearStagedFiles(){
    for(const item of stagedFiles)URL.revokeObjectURL(item.url);
    stagedFiles=[];
    upload.value='';
  }
  async function uploadStagedFiles(){
    const ids=[];
    for(const item of stagedFiles){
      if(!item.assetId){
        const answer=await api('/api/uploads',{method:'POST',headers:{
          'Content-Type':item.file.type,'X-Filename':encodeURIComponent(item.file.name)
        },body:item.file});
        item.assetId=answer.id;
      }
      ids.push(item.assetId);
    }
    return ids;
  }
  function updatePersonal(){
    moodUI.setPersonalMoods(boards.map(board=>({...board,
      previewUrl:urls.get(board.imageIds?.[0])||moodById(board.baseMoodId)?.preview||''
    })));
  }
  async function imageUrl(id){
    if(!id||!active())return null;
    if(urls.has(id))return urls.get(id);
    const current=epoch,blob=await assetBlob(id);
    if(current!==epoch||!active())return null;
    if(!blob?.type?.startsWith('image/'))return null;
    const url=URL.createObjectURL(blob);urls.set(id,url);return url;
  }
  async function previews(){
    const current=epoch;
    // Load covers progressively, without downloading an entire Pinterest-style board.
    for(const board of boards.slice(0,12)){
      if(current!==epoch||!active())return;
      const id=board.imageIds?.[0];if(!id||urls.has(id))continue;
      try{await imageUrl(id);if(current===epoch)updatePersonal();}catch{/* Missing thumbnails should not hide saved recipes. */}
    }
  }
  async function refresh(){
    if(!active())return;
    if(loading)return loading;
    const current=epoch;
    loading=(async()=>{
      const data=await api('/api/moodboards');
      if(!active()||current!==epoch)return;
      boards=Array.isArray(data.moodboards)?data.moodboards:[];
      updatePersonal();
      void previews();
    })();
    try{await loading;}finally{loading=null;}
  }
  function reset(){
    ++epoch;boards=[];editing=null;fromJob=null;stagedIds=[];clearStagedFiles();loading=null;
    for(const url of urls.values())URL.revokeObjectURL(url);
    urls.clear();moodUI.setPersonalMoods([]);
    if(dialog.open)dialog.close();
  }
  function populate(){
    target.replaceChildren(new Option('Create a new Mood',''));
    for(const item of boards)target.add(new Option(item.name+' · '+item.imageIds.length+' images',item.id));
    base.replaceChildren(new Option('Custom look, no curated base',''));
    for(const mood of MOODS)base.add(new Option(mood.name,mood.id));
  }
  async function renderImages(){
    imageList.replaceChildren();
    imageCount.textContent=stagedIds.length+stagedFiles.length+' / 12 images';
    const current=epoch;
    for(const id of stagedIds){
      const tile=document.createElement('div');tile.className='moodboard-image-tile';
      const img=document.createElement('img');img.alt='Moodboard inspiration image';
      const removeButton=document.createElement('button');removeButton.type='button';removeButton.className='moodboard-image-remove';
      removeButton.textContent='×';removeButton.setAttribute('aria-label','Remove image from this moodboard');
      removeButton.onclick=()=>{stagedIds=stagedIds.filter(x=>x!==id);void renderImages();};
      tile.append(img,removeButton);imageList.append(tile);
      void imageUrl(id).then(url=>{
        if(current===epoch&&stagedIds.includes(id)&&tile.isConnected&&url)img.src=url;
      }).catch(()=>{});
    }
    for(const item of stagedFiles){
      const tile=document.createElement('div');tile.className='moodboard-image-tile';
      const img=document.createElement('img');img.alt='Local inspiration image to be saved';img.src=item.url;
      const removeButton=document.createElement('button');removeButton.type='button';
      removeButton.className='moodboard-image-remove';removeButton.textContent='×';
      removeButton.setAttribute('aria-label','Remove this inspiration image');
      removeButton.onclick=()=>{
        stagedFiles=stagedFiles.filter(x=>x!==item);URL.revokeObjectURL(item.url);void renderImages();
      };
      tile.append(img,removeButton);imageList.append(tile);
    }
  }
  function setMode(mode){
    const existing=mode==='edit',adding=mode==='add';
    targetRow.hidden=existing||!fromJob;
    for(const el of form.querySelectorAll('.moodboard-config'))el.hidden=adding;
    name.required=!adding;
    remove.hidden=!existing;
    title.textContent=existing?'Edit your Mood':adding?'Add to Mood':'Create a Mood';
    save.textContent=existing?'Save changes':adding?'Add image to Mood':'Save Mood';
    flash('');
  }
  async function openCreate(job=null){
    if(!active())return;
    try{await refresh();}catch(error){notify('My Moods is unavailable. '+error.message,true);return;}
    clearStagedFiles();
    populate();editing=null;fromJob=job;stagedIds=job?.outputId?[job.outputId]:[];
    const settings=job?.settings||{};
    const existingCustom=settings.moodId==='custom'?find(settings.customMoodBoardId):null;
    target.value=existingCustom?.id||'';
    name.value='';direction.value='';
    base.value=moodById(settings.moodId)?.id||existingCustom?.baseMoodId||'';
    intensity.value=String(settings.moodIntensity||existingCustom?.intensity||60);
    // The result's written prompt may describe a subject, not a reusable style.
    // Never silently turn that into the saved Mood's style direction.
    setMode(target.value?'add':'create');
    void renderImages();
    if(!dialog.open)dialog.showModal();
    if(target.value)target.focus();else name.focus();
  }
  function openEdit(board){
    if(!active())return;
    const found=find(board?.id);if(!found){notify('This Mood is no longer available. Refresh My Moods.',true);return;}
    clearStagedFiles();
    editing=found;fromJob=null;stagedIds=[...found.imageIds];
    populate();name.value=found.name;direction.value=found.direction;
    base.value=found.baseMoodId||'';intensity.value=String(found.intensity||60);
    setMode('edit');void renderImages();
    if(!dialog.open)dialog.showModal();
    name.focus();
  }
  upload.addEventListener('change',()=>{
    for(const file of upload.files||[]){
      if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size<=0||file.size>20*1024*1024){
        flash('Use JPG, PNG or WebP images under 20 MB.',true);continue;
      }
      if(stagedIds.length+stagedFiles.length>=12){flash('A Moodboard can contain up to 12 images.',true);break;}
      const url=URL.createObjectURL(file);stagedFiles.push({file,url,assetId:null});
    }
    upload.value='';void renderImages();
  });
  target.addEventListener('change',()=>{setMode(target.value?'add':'create');});
  $('moodboard-cancel').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{editing=null;fromJob=null;stagedIds=[];clearStagedFiles();saving=false;flash('');});
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if(saving||!active())return;
    void (async()=>{
      saving=true;save.disabled=true;remove.disabled=true;flash('Saving to your private account…');
      try{
        const selected=fromJob&&target.value?find(target.value):null;
        const proposed=selected?null:getPayload();
        if(proposed){
          if(!proposed.name)throw Error('Give this Mood a name.');
          if(!proposed.direction&&!proposed.baseMoodId)throw Error('Write a style direction or choose a curated Mood.');
        }
        if((selected?selected.imageIds.length:stagedIds.length)+stagedFiles.length>12)
          throw Error('A Mood can contain at most 12 images.');
        const uploadedIds=await uploadStagedFiles();
        if(selected){
          const ids=[...new Set([...selected.imageIds,...stagedIds,...uploadedIds])];
          if(ids.length>12)throw Error('This Mood already has 12 images. Edit the board to make space.');
          await api('/api/moodboards/'+encodeURIComponent(selected.id),{method:'POST',body:{
            name:selected.name,direction:selected.direction,baseMoodId:selected.baseMoodId,intensity:selected.intensity,imageIds:ids
          }});
        }else{
          const payload={...proposed,imageIds:[...new Set([...proposed.imageIds,...uploadedIds])]};
          if(payload.imageIds.length>12)throw Error('A Mood can contain at most 12 images.');
          if(editing)await api('/api/moodboards/'+encodeURIComponent(editing.id),{method:'POST',body:payload});
          else await api('/api/moodboards',{method:'POST',body:payload});
        }
        const wasEditing=!!editing;
        dialog.close();await refresh();
        notify(selected?'Image added to '+selected.name+'.':wasEditing?'Mood updated.':'Mood saved to My Moods. No generation charged.');
      }catch(error){flash(error.message,true);}
      finally{saving=false;save.disabled=false;remove.disabled=false;}
    })();
  });
  remove.addEventListener('click',()=>{
    if(!editing||saving||!confirm('Delete this Mood? Your original images and History will remain.'))return;
    void (async()=>{
      saving=true;remove.disabled=true;
      try{
        await api('/api/moodboards/'+encodeURIComponent(editing.id),{method:'DELETE'});
        dialog.close();await refresh();notify('Mood deleted. Your images remain in History.');
      }catch(error){flash(error.message,true);}
      finally{saving=false;remove.disabled=false;}
    })();
  });
  return {refresh,reset,all,find,openCreate,openEdit};
}

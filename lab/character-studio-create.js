import {bindReferencePhotos,referencePackDraft,persistReferencePack,uploadReferenceAsset} from './scene-library.js?v=20261203-character-workspace1';
import {prepareElementPhoto} from './photo-input.js?v=20261027-character-working1';

// A fresh draft lives only in this page. IDs already uploaded by this account
// survive a recoverable save failure, and are discarded on identity changes.
export function mountCharacterCreator({getSession,readPacks,request,onSaved,onSignIn,reload}) {
  const $=id=>document.getElementById(id);
  const form=$('cs-create-form'),fields=$('cs-upload-fields'),photos=[];
  let working=false,ready=false,revision=0,unconfirmed=null;
  function status(message,error=false){
    const node=$('cs-upload-status');node.textContent=message;
    node.classList.toggle('is-error',error);
  }
  const photoEditor=bindReferencePhotos({photos,selectedCategory:()=>({id:'characters'}),isWorking:()=>working,
    isEditing:()=>false,setStatus:status,hideSceneToast:()=>{}});
  function reset(){
    revision++;working=false;ready=false;unconfirmed=null;
    form.reset();fields.disabled=true;photoEditor.clearPhotos();photoEditor.updateAppearance();
    $('cs-prompt').value='';$('cs-describe-status').textContent='';
    $('cs-create-signin').hidden=true;$('cs-create-retry').hidden=true;
    $('cs-describe-tab').disabled=false;status('Loading your workspace…');
  }
  function account(state,message=''){
    ready=state==='ready';fields.disabled=!ready||working;
    $('cs-create-signin').hidden=state!=='guest';$('cs-create-retry').hidden=state!=='error';
    status(message||(state==='guest'?'Sign in to save a private character.':''),state==='error');
  }
  function tab(describe){
    for(const [id,selected] of [['cs-upload-tab',!describe],['cs-describe-tab',describe]]){
      const button=$(id);button.classList.toggle('is-selected',selected);
      button.setAttribute('aria-selected',String(selected));button.tabIndex=selected?0:-1;
    }
    $('cs-upload').hidden=describe;$('cs-description').hidden=!describe;
  }
  $('cs-upload-tab').onclick=()=>tab(false);$('cs-describe-tab').onclick=()=>tab(true);
  $('cs-create-view').querySelector('[role=tablist]').addEventListener('keydown',event=>{
    if(working||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
    event.preventDefault();const describe=event.key==='End'||(event.key!=='Home'&&event.target.id==='cs-upload-tab');
    tab(describe);$(describe?'cs-describe-tab':'cs-upload-tab').focus();
  });
  $('cs-create-signin').onclick=onSignIn;$('cs-create-retry').onclick=reload;
  $('cs-describe').onsubmit=event=>{
    event.preventDefault();const prompt=$('cs-prompt').value.trim();if(!prompt)return;
    try{
      const fromIdentity=window.parent!==window&&new URLSearchParams(location.search).get('from')==='identity';
      sessionStorage.setItem('pv-character-description-v1',JSON.stringify({prompt,at:Date.now(),sessionId:getSession(),fromIdentity}));
      location.assign('./studio.html?tool=image&characterDescription=1');
    }catch{$('cs-describe-status').textContent='Could not transfer your description. Copy it into Image Studio instead.';}
  };
  form.onsubmit=async event=>{
    event.preventDefault();if(working||!ready||!getSession())return;
    const version=revision,session=getSession();
    const check=()=>{if(version!==revision||session!==getSession())throw Error('Session changed.');};
    const values={categoryId:'characters',name:$('scene-name').value,consent:$('scene-consent').checked,photos,
      appearance:form.querySelector('[name=scene-appearance]:checked').value,notes:$('scene-note').value};
    const analyze=$('scene-smart-analyze').checked;
    try{
      const proposed=referencePackDraft({...values,packs:[]});
      working=true;fields.disabled=true;$('cs-describe-tab').disabled=true;status('Checking your library…');
      const packs=await readPacks();check();
      // A gateway can lose the response after the database commits. Only resume a
      // matching draft. A changed name, reference or note goes through normal validation.
      let pack;
      if(unconfirmed&&proposed.packName===unconfirmed.name&&JSON.stringify(proposed.labels)===unconfirmed.roles&&
        photos.length===unconfirmed.ids.length&&photos.every((photo,i)=>photo.id===unconfirmed.ids[i])){
        pack=packs.find(item=>item.name===unconfirmed.name&&item.refs?.length===photos.length&&item.refs.every((ref,i)=>
          ref.id===photos[i].id&&ref.role===proposed.labels[i].role&&ref.note===proposed.labels[i].note&&
          (ref.characterView||'')===(proposed.labels[i].characterView||'')));
      }
      if(!pack){
        const draft=referencePackDraft({...values,packs});
        const api=async(path,options)=>{
          check();
          if(path==='/api/packs'&&options?.method==='POST'){
            unconfirmed={name:draft.packName,roles:JSON.stringify(draft.labels),ids:[...options.body.referenceSourceIds]};
          }
          const result=await request(path,options);check();return result;
        };
        pack=await persistReferencePack({api,uploadAsset:file=>uploadReferenceAsset(api,file),prepareElementPhoto,
          photos,draft,check,progress:status});
      }
      check();unconfirmed=null;form.reset();photoEditor.clearPhotos();photoEditor.updateAppearance();
      onSaved(pack,analyze);
    }catch(error){if(version===revision)status(error.message||'Could not save your character. Try again.',true);}
    finally{if(version===revision){working=false;fields.disabled=!ready;$('cs-describe-tab').disabled=false;}}
  };
  function addApprovedPortrait(id,preview){
    const file=new File([preview],'Selected portrait',{type:preview.type});
    photoEditor.appendPhotos([{id,file}]);
  }
  reset();tab(false);return {reset,account,addApprovedPortrait};
}

import {waitForGenerationWindow,isPreSubmitCancelled,createImagePreparationGate} from './pre-submit-cancel.js?v=20261204-window2&imageInCard=1';
import {watchCharacterLibrary} from './character-library-events.js?v=20261203-1';
import {takeModelPhotos} from './editorial-model-handoff.js?v=20261102-eight-photos1';
import {returnWithCharacterPortrait} from './character-portrait-handoff.js?v=20261203-1';
import {openLabSignIn} from './auth-google.js?v=20261117-pv-google1';
import {createImageRatioPicker} from './image-ratio-picker.js?v=20261123-soul2-unified-ratio1';
import {prepareViewerReferenceImages} from './viewer-reference-preparation.js?v=20261108-picker1';
import {createVideoReferenceUploader} from './video-reference-upload.js?v=20261111-preupload1';
import {soulNightFlashQuoteMatches} from './night-flash-soul.js?v=20261106v1&wonKarNight=20261106v1&ownerNightFlash=20261107v1';
import {replacementIntent,replacementIntentIssue} from './image-replacement-intent.js?v=20261106-replacement1';
import {createImageReplacement} from './image-replacement.js?v=20261106-replacement1';
import {videoInputAction} from './video-input-action.js?v=20261030-1';
import {createToolPromptDrafts} from './tool-prompt-drafts.js?v=20261122-1';
import {styleVideoHistoryCard} from './video-history-cards.js?v=20261104-refined1';
import {createStudioPublicPreview} from './studio-public-preview.js?v=20261023-1&upscaleModelCards=pr486final1';
import {createAccountMenu} from './account-menu.js?v=20261027-partners1';
import {createSceneLibrary,isSceneLibraryPack,uploadReferenceAsset} from './scene-library.js?v=20261027-compact-f1&characterAllViews=20261103v1&extendCharacter=20261031-1&deckReturn=20261018v1&aboutElements=20261018v1&draftNavigation=20261018v1&geminiRepair=20261020v1&characterEditor=20261108-v1&elementsCustomerUX=20261120v1&characterWorkspace=20261203-1&charViews=1';
import {normalizeImageReferenceOrder,assignImageBase} from './reference-order.js?v=20261103-base-replacement1';
const studioAccount=createAccountMenu(document.getElementById('studio-account-menu'));
import {createFilmFinishControls,HONG_KONG_FILM_FINISH,FILM_FINISH_OFF,EIGHTIES_100_FILM_FINISH,eightiesBaseFinish,FILM_FINISH_RENDER_REVISION} from './film-finish.js?v=20261013-green-preserving-v3&hkPhoto=20261018v1&hkRestore=20261018v1&hkFilmV8=20261019&hkLight=20261021v10&eightiesFinish=20261024v1&hkCinema=20261025v1&seedream55=1';
import {preparePhotoInput,prepareUpscaleInput,prepareElementPhoto} from './photo-input.js?v=20261027-character-working1';
import {createMoodReferenceLoader,moodReferencePlan,isMoodStyleReference,shouldOmitAutomaticMoodReferencesForInspiration} from './mood-references.js?hkPhotoOriginals=20261018v2&dreamBlurBudget=20261016v1&v=20261013-compact-map2&seedreamlite=1&raveIdentity=1&filmRevision=4&hkContinuity=4&hkScene=5&hkCinematography=1&midnightFlashV2=1&nano21=1&refMode=20261014-contextual-reference1&moodLock=20261014-mood-consistency1&dreamBlur=20261015v1&internalReference=20261016v2&refOnlyDreamBlurFix=20261018v1&hkPhoto=20261018v1&hkVariants=20261018-real1&hkRestore=20261018v1&fisheye=20261020v1&hkRefs=20261023two1&fisheyeY2K=20261024v1&hyperPopMaterial=20261024v1&eightiesStyle=20261024v1&dreamBlurInspirationRefs=20261102v1&dreamBlurExposure=20261102v2&fallenAngel=20261112a&seedream55=1&gptImage=20261125v1&referenceBudget=20261203v1&charViews=1&referenceInterpretation=20261206v4';
import {visibleImageReferenceIds} from './image-detail-references.js?v=20261016-hidden-preset1&fisheye=20261020v1&hkRefs=20261023two1&fisheyeY2K=20261024v1&hyperPopMaterial=20261024v1&fallenAngel=20261112a';
import {createPrivateMediaCache} from './private-media-cache.js?v=20261012-cache1';
import {loadLabAccount,accountBootstrapMessage} from './native-account.js?v=20261103-browser-bootstrap1&createGallery=20261014-1&generateStable=20261014-1&studioAuth=20261015-1&providerPolicy=20261015-google-only1';
import {createAssetLibrary} from './assets.js?v=20261021-svg-play1';
import {createPrecisionEditor} from './precision-edit.js?v=20261121-replace-scan1&stability=20261204-1';
import {createImageViewerEditor} from './image-viewer-editor.js?v=20261121-masked-retouch1&charViews=1';
import {createPricingOverlay} from './pricing-overlay.js?signupResume=20261021-1&v=20261102-local-currency';
import {createCustomerWallet} from './customer-wallet.js?v=20261017-pricing-overlay1&creditPurchaseFlow=20261104v1&partnerMenu=20261027-bellini1&model-rates=1&metaCheckout=20261015-1&freeTrialPause=20261017-1&creditNotice=20261021-owner1&cookies=20261101-v1&conversionFlow=20261102-1';
import {createCustomerImagePricing} from './customer-image-pricing.js?v=20261016-instant-price1&credits=1&creditPurchaseFlow=20261104v1';
import {customerImagePriceKey,pricedBoundQuotes,imageAutoRatio} from './image-credit-preview.js?v=20261010-customer-credits1&imageRatio=20261016-inherit1';
import {captureReferralCode,claimReferral} from './referral-capture.js?v=20261010-referrals1';
captureReferralCode();
import {createSoul2UI} from './higgsfield-ui.js?v=20261123-identity-default1&characterPicker=20261205v1&previous=20261013-character-studio1&publicStill=1';
import {VIDEO_MODELS,engineFor,videoLabel} from './video-models.js?v=20261127-magi2-v1&previous=20261009-extend1&seedance15-4k=1&publicLabels=20261017-1';
import {mountVideoEffectsGallery,resolveVideoEffect} from './video-effects.js?v=20261123-effects-posters1';
import {createVideoModelPicker} from './video-model-picker.js?v=20261127-magi2-v1&previous=20261111-spicy-extend1';
import {readProviderPolicyDetails} from './model-policy-preferences.js?v=20261028-1';
import {videoCustomerQuoteLabels,videoCreditPreview} from './video-euro-pricing.js?creditPreview=20261029-1&v=20261024-credits1';
import {transformEditQuoteEstimate} from './video-transform-quote.js?v=20261119-quote-hold1';
import {seedanceReferenceOwnerEstimate} from './video-reference-owner-quote.js?v=20261119-owner-v1';
import {seedanceExtendQuoteEstimate} from './seedance-extend-cost.js?v=20261122-source-final-v1';
import {IMAGE_HISTORY_MODEL_LABELS,usesSavedCharacter,hasImageHistoryFilter,matchesImageHistoryFilters} from './image-history-filters.js?v=20261128-history-sync1&gptImage=20261125v1';
import {imageModelLabel} from './model-labels.js?v=20261121-retouch-actual-model1&nano21=1&seedream55=1&gptImage=20261125v1';
import {REFERENCE_ROLES,REFERENCE_TARGETS,normalizeReferenceLabel,compileImagePrompt,originalImageDirection,AUTO_IMAGE_REINTERPRET_PROMPT,AUTO_IDENTITY_PERSON_TRANSFER_PROMPT,referenceGuidanceError,referenceRoleAdvisories,canUseReferenceGuidance,builtInMoodReferenceCount} from './reference-guidance.js?characterAllViews=20261103v1&dreamBlurBudget=20261016v1&v=20261013-compact-map2&seedreamlite=1&dreamcore=7&syntheticRefs=1&raveIdentity=1&qwen3-zimage=1&nano21=1&refMode=20261014-contextual-reference1&quality=20261016-fashion2&refOnlyDreamBlurFix=20261018v1&elements=20261018-visual-profile1&fisheye=20261020v1&hkRefs=20261023two1&photoOnlyAuto=20261022v3&hkCinema=20261025v1&replaceCompact=20261108-v1&fallenAngel=20261112a&seedream55=1&blankIdentity=20261122v1&gptImage=20261125v1&referenceBudget=20261203v1&charViews=1&referenceInterpretation=20261206v4';
import {inspirationCatalogMoodId,resolveInspirationSceneReference} from './inspiration-catalog-data.js?v=20261123-scene1&explore=20261204&pastel=20261204';
import {catalogMoodShot,createInspirationRotation,INSPIRATION_VARIATIONS,CHROME_COUTURE_DEFAULTS} from './inspiration-looks.js?v=20261019-chrome1&fisheyeCover=20261021v1&fisheyeY2K=20261024v1&chromeQwen20=20261031v1&dreamBlurExposure=20261102v2&sunFadeInspiration=20261104v1&promptSwitch=20261112v1&explore=20261204';
import {MOODS,createMoodSelector,moodById,userFacingImagePrompt,imageHistoryCaption} from './moods.js?ownerNightFlashRelight=20261107v1&v=20261018-girard-originals2&20261011-midnight-reverie1&flashStyle=20261018-inspiration1&seedreamlite=1&deckLabelCenter=1&filmDeck=2&filmOptics=2&hd=20261011&raveBudget=1&editorialHD=2&moodImageHD=1&moodDeckSpace=1&raveNight=4&syntheticBudget=1&hongKongRefs=4&dreamcore=7&syntheticRefs=1&raveIdentity=1&filmRevision=4&hkContinuity=4&hkScene=5&hkCinematography=1&midnightFlashV2=1&qwen3-zimage=1&nano21=1&moodLock=20261014-mood-consistency1&dreamBlur=20261024default80&filmCapture=20261016-preserve1&moodDefault2k=20261017v1&hkPhoto=20261018v1&hkVariants=20261018-real1&hkRestore=20261018v1&hkFidelity=20261018v2&hkAtmosphere=20261019v1&kreaMoods=20261020v1&hkCanon=20261020v1&hkImage3=20261020v1&hkLight=20261021v10&fisheye=20261020v1&fisheyeCover=20261021v1&hkRefs=20261023two1&dreamBlurBase=20261024v1&fisheyeY2K=20261024v1&eightiesTape=20261024v3&hyperPopMaterial=20261024v1&dreamBlurCover=20261024v1&hkCinema=20261025v1&dreamBlurExposure=20261102v2&nightFlashSoul=20261106v1&wonKarNight=20261106v1&nightFlashPreset=20261107v1&cinemaNatural=20261107v1&fallenAngel=20261112-syntaxfix1&seedream55=1&moodFilters=20261121-no-badges1&gptImage=20261125v1&referenceInterpretation=20261206v4';
import {HONG_KONG_VARIANTS} from './hong-kong-variants.js?v=20261018-user-originals2&hkRestore=20261018v1&hkFidelity=20261018v2&hkRefs=20261023two1&hkCinema=20261025v1';
import {createMyMoods} from './my-moods.js?v=20261011-midnight-reverie1&hd=20261011&raveBudget=1&editorialHD=2&editorialHD=2&moodImageHD=1&raveNight=4&hongKongRefs=4&dreamcore=7&syntheticRefs=1&raveIdentity=1&filmRevision=4&hkContinuity=4&hkScene=5&hkCinematography=1&midnightFlashV2=1&moodLock=20261014-mood-consistency1&fisheye=20261020v1&fisheyeCover=20261021v1&dreamBlurBase=20261024v1&fisheyeY2K=20261024v1&eightiesTape=20261024v3&hyperPopMaterial=20261024v1&dreamBlurExposure=20261102v2';
import {takeMoodHandoff,moodGenerationQuote} from './mood-handoff.js?v=20261012-generate1';
import {saveStudioReturnDraft,readStudioReturnDraft,clearStudioReturnDraft,storedImageFile} from './studio-return-draft.js?v=20261016-moods-return1';
import {createMediaReferences} from './media-references.js?v=20261127-magi2-v1&previous=20261122-motion-cost-warning1&priceIdentity=20261029-1&metroEffects=20261111-1';
import { createSessionRequest } from './session-request.js?v=20261015-canonical-studio1';
import { createSoulController } from './soul.js?v=20261127-character-training1';
import { PROVIDER_IMAGE_LIMIT, QWEN_IMAGE_LIMIT, SEEDREAM_INPUT_MAX_PIXELS, UPSCALE_PIXELS, imageDimensions, providerWorkingCopy, qwenWorkingCopy, seedreamWorkingCopy, canPrepareImagesInBackground, wanUltrawideWorkingCopy, imagePreview, imageReferencePreview, cancelImagePreparation } from './image-tools.js?v=20261111-qwen-working-copy1';
import {modelImageInputIssue} from './image-model-limits.js?v=20261111-qwen-auto-copy1&gptImage=20261125v1';
import {createImageSubmitHandoff,IMAGE_SUBMIT_COOLDOWN_MS} from './image-submit-handoff.js?v=20261124-one-second1';
import {createUpscaleResultUI} from './upscale-result-ui.js?v=20261111-restore-result-strip2';
import {createVideoUpscaler} from './video-upscale.js?v=20261122-spicy-upscale-duo1&stability=20261204-1';
import {createSeedreamReferencePreparer,seedreamPrepKind} from './seedream-reference-prep.js?v=20261111-qwen-auto-copy1';
import {createReferencePackStudio} from './reference-pack-studio.js?v=20261018-gallery-create2';
import {createVideoStartFrameMaker,attachVideoReferenceBrowserDrop,attachVideoReferenceTileDrop} from './video-start-frame-maker.js?v=20261031-reference-tile-drop1';
// General-purpose private image-to-video workspace. Credentials never enter browser storage.
const API='https://parallel-vision-lab.parallelvision.workers.dev';
const $=id=>document.getElementById(id);
const imageRatioPicker=createImageRatioPicker({root:$('image-composer-ratio-shell'),select:$('image-composer-ratio')});
const activeStates=new Set(['submitting','queued','running','saving','uncertain']), slotStates=new Set(['submitting','queued','running','uncertain']);
let customerVideoProfile={},customerCreditBalance=0;
let clerk, owner=false, ownerAccount=false, customerMode=false, customerGenerationReady=false, customerTrialGenerationPaused=false, customerBillingReady=false, customerImagePricing=null, videoPricing=null, videoPriceClickPending=false, imageRatioExplicit=false, soulRatioExplicit=false, userId='', epoch=0, syncing=false, config={}, file=null, sourceId=null, imageRevision=0, busy=false;
let imageSubmissionPending=false,imageSubmissionStage='Sending…',customerPriceIntentPending=false;
let imageReplacement=null,replacementReviewPending=false;
let frameMaker=null;
const fastImageHandoff=createImageSubmitHandoff();
const moodReferences=createMoodReferenceLoader({upload:uploadAsset});
const pendingImageCards=new Map();
// Move only the currently edited Image workspace when navigating to Explore.
// IndexedDB stores File blobs privately, and the token is specific to this tab.
function studioReturnPhoto(item){
  if(!item?.file)return null;
  return {file:item.file,name:item.file.name,type:item.file.type,lastModified:item.file.lastModified,
    id:item.id||null,role:item.role||'none',note:item.note||'',target:item.target||'',nonBaseRole:item.nonBaseRole||'',
    elementId:item.elementId||null,elementName:item.elementName||'',elementCategory:item.elementCategory||'',
    characterView:item.characterView,roleExplicit:item.roleExplicit,characterSignature:item.characterSignature,characterShot:item.characterShot,
    elementView:item.elementView,elementCount:item.elementCount};
}
async function saveImageForMoods({returnReason='moods'}={}){
  if(!owner||tool!=='image'||fashionActive)return false;
  if(busy||imageSubmissionPending)throw Error('Wait until the current Image action finishes before opening Moods.');
  const state={
    returnReason,settings:settings(),prompt:$('prompt').value,model:imageEngine,processing:imageProcessing,
    referenceMode:imageReferenceMode,imageRatioExplicit,soulRatioExplicit,
    ratio:$('ratio').value,resolution:$('resolution').value,
    count:$('image-count').value,outputFormat:$('output-format').value,
    exactPrompt:$('composer-exact-prompt').checked,source:studioReturnPhoto(file?{file,id:sourceId}:null),
    references:references.map(studioReturnPhoto),replacement:reviewedReplacement()?imageReplacement.snapshot():null,
    mood:{selected:moodUI.selected(),intensity:moodUI.intensity(),variant:moodUI.variant()},
    soulCharacter:$('soul-character').value,
    poseStrength:$('pose-strength').value,identityStrength:$('identity-strength').value,
    controlledPoseSeed:$('controlled-pose-seed').value
  };
  await saveStudioReturnDraft(userId,state);
  return true;
}
async function restoreStudioFromMoods({checkoutOnly=false}={}){
  const state=await readStudioReturnDraft(userId);
  if(!state)return false;
  if(checkoutOnly&&state.returnReason!=='checkout')return false;
  const p=state.settings||{};
  if(p.type!=='image'||!state.model||typeof state.prompt!=='string')
    throw Error('The temporary Image workspace could not be validated.');
  if(busy||imageSubmissionPending)throw Error('Finish the active Image task before restoring your workspace.');
  clearMedia();
  imageEngine=state.model;
  imageProcessing=state.processing==='batch'?'batch':'normal';
  imageReferenceMode=state.referenceMode==='references'?'references':'base';
  $('image-engine').value=imageEngine;
  $('image-processing').value=imageProcessing;
  $('composer-exact-prompt').checked=state.exactPrompt===true;
  if(imageEngine==='soul'){soul.setSelected(p.characterId||state.soulCharacter||'');soul.restore(p);}
  if(imageEngine==='soulpro'){
    soulProModel=['soul2','kontextmax'].includes(p.soulProModel)?p.soulProModel:'ideogram45';
    if(soulProModel==='soul2'){hf.select(p.characterId||'');$('hf-bar-ratio').value=p.aspectRatio||'source';$('hf-resolution').value=p.resolution==='720p'?'720p':'1080p';}
    soulProQuality=['very_low','low','medium','high'].includes(p.soulProQuality)?p.soulProQuality:'medium';
    $('soul-pro-model').value=soulProModel;$('soul-pro-quality').value=soulProQuality;
    $('soul-pro-seed').value=p.seed??'';updateSoulProModelUi();
  }
  setTool('image');
  if(state.mood?.selected?.startsWith('custom:'))await myMoods.refresh();
  moodUI.restore(p.moodId? p : {moodId:state.mood?.selected,moodIntensity:state.mood?.intensity,moodVariant:state.mood?.variant},true);
  const chosen=Array.isArray(state.references)?state.references:[];
  if(state.source)await setImage(storedImageFile(state.source),state.source.id||null);
  if(chosen.length){
    await addReferences(chosen.map(storedImageFile),chosen.map(r=>r.id||null),chosen);
    // Preserve non-base role for a later toggle back to References only.
    for(let i=0;i<chosen.length;i++)if(references[i])references[i].nonBaseRole=chosen[i].nonBaseRole||'none';
  }
  const selectIfAvailable=(id,value)=>{
    const select=$(id);
    if([...select.options].some(o=>o.value===String(value)))select.value=String(value);
  };
  selectIfAvailable('resolution',state.resolution);
  selectIfAvailable('ratio',state.ratio);
  selectIfAvailable('image-count',state.count);
  selectIfAvailable('output-format',state.outputFormat);
  if(imageEngine==='fal'){
    $('pose-strength').value=state.poseStrength||'1';
    $('identity-strength').value=state.identityStrength||'0.7';
    $('controlled-pose-seed').value=state.controlledPoseSeed||'';
  }
  imageRatioExplicit=state.imageRatioExplicit===true;
  soulRatioExplicit=state.soulRatioExplicit===true;
  $('prompt').value=state.prompt;
  if(state.replacement&&JSON.stringify(state.settings?.replacement)===JSON.stringify(state.replacement.replacement)&&
      currentReplacementIntent()?.scope===state.replacement.replacement.scope&&
      references[0]?.id===state.replacement.replacement.originalSourceId&&
      state.replacement.replacement.referenceSourceIds.every(id=>references.slice(1).some(ref=>ref.id===id)))
    imageReplacement?.restore({...state.replacement,key:replacementDraftKey()});
  update();
  await clearStudioReturnDraft();
  if(!checkoutOnly)notify('Your Image workspace is restored. No generation was started.');
  return true;
}
function bindExploreMoodsReturn(){
  // Studio has several ways to reach Moods: the Explore link, the account
  // dropdown's My Moods link and the footer. Intercept all same-tab links,
  // without altering the visual design or a modified/open-in-new-tab click.
  document.addEventListener('click',event=>{
    const link=event.target.closest('a[href]');
    if(!link||event.defaultPrevented||event.button!==0||
      event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const destination=new URL(link.href,location.href);
    if(destination.origin!==location.origin||
      !/\/(?:moods|moods\.html|mood-creator\.html)$/.test(destination.pathname))return;
    if(!owner||tool!=='image'||fashionActive)return;
    event.preventDefault();
    if(link.dataset.savingDraft==='1')return;
    link.dataset.savingDraft='1';link.setAttribute('aria-busy','true');
    void saveImageForMoods().then(()=>location.assign(destination.href)).catch(error=>{
      notify('Could not preserve your Image workspace: '+error.message,true);
      link.removeAttribute('aria-busy');delete link.dataset.savingDraft;
    });
  });
}
bindExploreMoodsReturn();
function renderPendingImageCards(){
  const visible=owner&&tool==='image'&&!fashionActive&&!assetLibrary?.active();
  const matchesMood=entry=>!hasGalleryFilters()||matchesImageHistoryFilters({settings:entry?.settings},imageHistoryFilterState());
  for(const card of $('history').querySelectorAll('[data-local-submission]')){
    const entry=pendingImageCards.get(card.dataset.localSubmission);
    // A price lookup is not a generation. Keep its provisional card out of
    // History, while preserving real submissions and actionable failures.
    if(!visible||!entry||entry.title==='Checking live price'&&!entry.error||!matchesMood(entry))card.remove();
  }
  if(!visible)return;
  for(const entry of [...pendingImageCards.values()].reverse()){
    if(!matchesMood(entry)||entry.title==='Checking live price'&&!entry.error)continue;
    let card=[...$('history').children].find(el=>el.dataset.localSubmission===entry.id);
    if(!card){
      card=document.createElement('article');card.className='card submission-card';
      card.dataset.localSubmission=entry.id;card.dataset.job=entry.id;card.dataset.kind='image';card.dataset.deletable='false';card.dataset.ratio=String(entry.ratio);
      const content=document.createElement('div');content.className='submission-progress';
      const mark=document.createElement('span');mark.className='submission-mark';mark.setAttribute('aria-hidden','true');
      const title=document.createElement('strong');title.className='submission-title';
      const detail=document.createElement('span');detail.className='submission-detail';
      const dismiss=document.createElement('button');dismiss.className='submission-dismiss';dismiss.type='button';dismiss.textContent='Dismiss';
      dismiss.onclick=()=>{pendingImageCards.delete(entry.id);syncImageGalleryEmpty();};
      const cancel=document.createElement('button');cancel.className='submission-cancel';cancel.type='button';cancel.textContent='Cancel';
      cancel.onclick=()=>entry.cancel?.();
      content.append(mark,title,detail,cancel,dismiss);card.append(content);$('history').prepend(card);
    }
    card.dataset.state=entry.error?'submission-error':'preparing';card.setAttribute('aria-busy',String(!entry.error));
    card.querySelector('.submission-title').textContent=entry.title;
    card.querySelector('.submission-detail').textContent=entry.detail;
    const cancel=card.querySelector('.submission-cancel');
    cancel.hidden=!entry.cancel||entry.error;
    cancel.textContent=entry.cancelLabel||'Cancel';
    cancel.setAttribute('aria-label',entry.cancelLabel==='Cancel remaining'?'Cancel remaining images before submission':'Cancel image before generation');
    card.querySelector('.submission-dismiss').hidden=!entry.error;
  }
  if(pendingImageCards.size)$('emptyarchive').hidden=true;
}
function beginImageFeedback(count,selected,ratio,{current=null}={}){
  for(const [id,entry] of pendingImageCards)if(entry.error)pendingImageCards.delete(id);
  const ids=Array.from({length:count},()=> 'local-'+crypto.randomUUID());
  // A hidden tab is still an authorized, open editor. Only explicit cancellation,
  // page departure or an invalid session/editor may stop unsent preparation.
  const gate=current?createImagePreparationGate({current}):null;
  let inFlight=0,started=false,drivesComposerButton=true;
  let signalCancel;
  const cancelSignal=new Promise(resolve=>{signalCancel=resolve;});
  const cancelRemaining=()=>{
    if(!gate||ids.length<=inFlight||!gate.cancel())return;
    for(const id of ids.splice(inFlight))pendingImageCards.delete(id);
    signalCancel(gate.error());
    syncImageGalleryEmpty();
  };
  for(const id of ids)pendingImageCards.set(id,{id,ratio,settings:selected,title:'Preparing',detail:detailModelName({settings:selected}),error:false,cancel:gate?cancelRemaining:null});
  if(gate){
    window.addEventListener('pagehide',cancelRemaining);
    // Reveal the existing output area immediately, including a first image.
    if(moodDiscoveryOpen||!$('lab-welcome-start').hidden)setMoodDiscoveryOpen(false);
  }
  syncImageGalleryEmpty();
  const feedback={
    detachButton(){drivesComposerButton=false;},
    check(){gate?.check();},
    waitForPreparation(promise){return Promise.race([promise,cancelSignal.then(error=>{throw error;})]);},
    get cancelled(){return gate?.cancelled===true;},
    cancellationError(){return gate?.error();},
    phase(title,detail=''){
      const publicTitle=gate&&['Checking live price','Checking price'].includes(title)?'Preparing':title==='Preparing provider files'?'Preparing image':title;
      for(const id of ids){const entry=pendingImageCards.get(id);if(entry){entry.title=publicTitle;entry.detail='';}}
      if(drivesComposerButton&&imageSubmissionPending){
        imageSubmissionStage=publicTitle+'…';
        const status=$('image-composer-status');
        if(status){status.textContent=imageSubmissionStage;status.hidden=false;}
      }
      renderPendingImageCards();
    },
    dispatch(count=1){
      gate?.dispatch();
      started=true;
      inFlight=Math.min(count,ids.length);
      feedback.phase('Submitting');
      for(let i=0;i<ids.length;i++){
        const entry=pendingImageCards.get(ids[i]);if(!entry)continue;
        entry.title=i<inFlight?'Submitting':'Preparing';
        entry.cancel=gate&&i>=inFlight?cancelRemaining:null;
        entry.cancelLabel=started?'Cancel remaining':'Cancel';
      }
      renderPendingImageCards();
    },
    accept(job){
      const id=ids.shift();
      if(inFlight>0)inFlight--;
      if(id){
        const local=[...$('history').children].find(el=>el.dataset.localSubmission===id);
        pendingImageCards.delete(id);
        if(local&&job?.id){
          const existing=[...$('history').children].find(el=>el.dataset.job===job.id);
          // Keep the placeholder's position when the authoritative job arrives.
          if(existing)local.remove();
          else{delete local.dataset.localSubmission;local.dataset.job=job.id;}
        }
      }
      renderPendingImageCards();
    },
    fail(error,dispatched){
      const first=ids.shift();
      for(const id of ids.splice(0))pendingImageCards.delete(id);
      const entry=pendingImageCards.get(first);
      if(entry){entry.error=true;entry.cancel=null;entry.title=dispatched?'Request not confirmed':'Could not prepare';entry.detail=dispatched?'Check History before trying again. '+error.message:error.message;}
      syncImageGalleryEmpty();
    },
    finish(){
      gate?.close();
      if(gate)window.removeEventListener('pagehide',cancelRemaining);
      for(const id of ids)pendingImageCards.delete(id);
      syncImageGalleryEmpty();
    }
  };
  return feedback;
}

let assetLibrary=null;
let sceneLibrary=null;
let retouchActive=false;
let fashionActive=false,fashionController=null,fashionMount=null;
function navigateStudioTool(value){
  if(owner)setTool(value);
  else window.dispatchEvent(new CustomEvent('pv-studio-public-navigate',{detail:value}));
}
function studioRoute(){const value=new URLSearchParams(location.search).get('tool');return ['image','retouch','video','upscale','assets','fashion'].includes(value)?value:'image';}
function syncStudioRoute(value,{push=false,retouchFrom=null}={}){
  if(!owner)return;
  const url=new URL(location.href);
  if(url.searchParams.get('tool')===value)return;
  url.searchParams.set('tool',value);
  const state={...(history.state||{}),pvLabRetouchEntry:push&&value==='retouch',pvLabRetouchFrom:push&&value==='retouch'?retouchFrom:null};
  if(push)history.pushState(state,'',url);
  else history.replaceState(state,'',url);
}
async function restoreStudioEntry(requestedRoute=studioRoute()){
  const route=requestedRoute,query=new URLSearchParams(location.search);
  if(customerMode&&['success','cancel'].includes(query.get('billing')))
    await restoreStudioFromMoods({checkoutOnly:true});
  if(query.get('returnToDraft')==='1'){
    // This is navigation only; never auto-generate or submit a quote.
    await restoreStudioFromMoods();
    const clean=new URL(location.href);
    clean.searchParams.delete('returnToDraft');
    history.replaceState(history.state,'',clean);
    if(route==='retouch')await openRetouch({push:false,autofill:false});
    else if(route==='fashion')await openFashionStudio();
    else if(route==='assets')await assetLibrary.open();
    else if(route!=='image')setTool(route);
    return;
  }
  if(route==='assets')await assetLibrary.open();
  else if(route==='fashion')await openFashionStudio();
  else if(route==='retouch')await openRetouch({push:false,autofill:false});
  else if(route==='image'&&(query.has('moodboard')||query.has('mood'))){
    // Plain Mood links only select a look. A one-shot, priced Generate
    // handoff is the only entry point that submits a job here.
    const moodId=query.get('mood'),boardId=query.get('moodboard');
    if(moodId&&!moodById(moodId)){
      notify('That curated Mood no longer exists. Choose another look in Moods.',true);
      return;
    }
    if(boardId&&!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(boardId)){
      notify('Invalid personal Mood link.',true);return;
    }
    try{
      setTool('image');
      let title='Mood';
      if(boardId){
        await myMoods.refresh();
        const personal=myMoods.find(boardId);
        if(!personal)throw Error('This saved Mood is not available on your account.');
        moodUI.restore({moodId:'custom',customMoodBoardId:boardId,moodIntensity:personal.intensity},true);
        title=personal.name;
      }else{
        const mood=moodById(moodId);
        moodUI.restore({moodId:mood.id,moodIntensity:mood.defaultIntensity||70,...(mood.id==='hong-kong-nights'?{moodVariant:query.get('variation')||'original'}:{})},true);
        title=mood.name;
      }
      if(!ownerAccount&&imageEngine==='seedream')$('resolution').value='2k';
      let hadPhoto=false,generation=null;
      if(query.has('handoff')){
        try{
          const packet=await takeMoodHandoff(query.get('handoff'));
          if(packet.generation){
            generation=packet.generation;
            // Restore the exact default used to price this request, even if
            // the previous Image workspace used another model or batch size.
            clearMedia();imageEngine='seedream';imageProcessing='normal';imageReferenceMode='base';
            $('image-engine').value='seedream';setTool('image');
            $('resolution').value='2k';$('image-count').value='1';
          }
          if(packet.file){await addReferences([packet.file],generation?.sourceId?[generation.sourceId]:[]);hadPhoto=true;}
          if(generation){
            // First uploaded Base controls ratio, not the internal Mood optics.
            if(hadPhoto)syncDefaultRatio(true);
            else $('ratio').value='16:9';
          }
          if(packet.prompt)$('prompt').value=packet.prompt;
        }finally{
          // The handoff token is one-shot; a refresh may still re-select the
          // Mood but cannot accidentally replay a private draft photograph.
          const clean=new URL(location.href);
          clean.searchParams.delete('handoff');
          history.replaceState(history.state,'',clean);
        }
      }
      update();
      if(generation){await submitMoodGeneration(generation,moodId);return;}
      notify(title+' is selected. '+(hadPhoto?'Your photograph is ready. ':'')+'Press Generate when you are ready. No generation was submitted.');
    }catch(error){notify('Could not prepare your Mood. '+error.message,true);}
  }else if(['image','video','upscale'].includes(route)){
    // Direct tool links must win over any stale editor selection from boot or config.
    // Never silently convert a Video/Upscaler URL into an Image URL.
    if(tool!==route)setTool(route);
    else syncStudioRoute(route);
  }
}
async function submitMoodGeneration(generation,moodId){
  const q=moodGenerationQuote(generation,{userId,moodId});
  if(!owner||!config.enabled||customerMode&&!customerGenerationReady)throw Error('Image generation is not available for this account yet.');
  if(busy||imageSubmissionPending||submissionBlocked())throw Error('The generation queue is busy. Review Image before trying again.');
  const sessionEpoch=epoch;
  imageSubmissionPending=true;imageSubmissionStage='Generating…';update();
  const ratio=references[0]?.width/references[0]?.height;
  const feedback=beginImageFeedback(1,q.settings,ratio>0?ratio:16/9,{current:()=>owner&&epoch===sessionEpoch&&tool==='image'});
  let dispatched=false;
  try{
    feedback.dispatch();
    dispatched=true;
    await submitQuotedGeneration(q,sessionEpoch,job=>feedback.accept(job));
    feedback.finish();
  }catch(error){
    if(isPreSubmitCancelled(error)){feedback.finish();notify(error.message);}
    else{feedback.fail(error,dispatched);notify(error.message,true);}
  }finally{
    feedback.finish();
    if(epoch===sessionEpoch){imageSubmissionPending=false;imageSubmissionStage='Sending…';update();}
  }
}
let sourceUrl=null, lastFile=null, lastSourceId=null, lastUrl=null, references=[], mode='start';
let lastVideoCreateMode='reference',initialVideoEntryConfigured=false;
let engine='seedance', imageEngine='seedream55', imageProcessing='normal', soulProModel='soul2', soulProQuality='medium', soulProIdentity={configured:false,count:0,refs:[]}, soulProPackSelection=[], soulProPackUrls=[], poseMapSourceId=null, repairTarget=null, repairImage=null, repairMaskCanvas=null, repairMaskDirty=false;
let tool='image', packs=[],resultKind='video',resultExt='mp4';
const videoModelPicker=createVideoModelPicker({select:$('video-engine'),getBusy:()=>busy,isActive:()=>tool==='video'&&owner&&!fashionActive&&!assetLibrary?.active(),getPolicyDetails:()=>readProviderPolicyDetails(userId)});
let resultUrl=null, resultBlob=null, resultId=null, resultSettings=null, previewRevision=0, autoPreview=null, currentQuote=null, next=null, activeJob=null, timer=null, historyRevision=0;
let transformOriginalURL=null,transformCompareJobId=null,transformCompareRevision=0;
let activeJobs=[], polling=false, historySelectMode=false, historySelected=new Set();
let historyMoodFilter='',historyModelFilter='',historyCharacterFilter='',keepHistoryDuringFilter=false;
const galleryFilterChoices={
  mood:[...MOODS.map(m=>[m.id,m.name]),['custom','My Moods'],['none','Without a mood']],
  model:IMAGE_HISTORY_MODEL_LABELS.map(name=>[name,name]),
  character:[['saved','Saved Character used'],['none','Without saved Character']]
};
// Subtle editorial color cues. Color never determines filter state; the selected
// value also has a visible check and aria-pressed.
const galleryMoodColors=Object.freeze({
  'night-flash':'#ebece8','hong-kong-nights':'#91ae9c',
  'dream-blur':'#b2a9ca','midnight-reverie':'#9fa8bf',
  '90s-cinema':'#c6b3a3','polaroid-600':'#cbb5a7',
  'fashion-editorial':'#c3c2bf','berlin-rave':'#afaac4',
  'soft-pastel-film':'#c7bac7','fisheye-2000':'#acc2c6',
  'dreamcore':'#b9acc9','frutiger-aero':'#a1c2c9',
  'hyper-pop':'#caa8ba','synthetic-romance':'#c6abb4',
  'sumi-ink':'#bdc0b8','80s-film':'#c8b5a0',
  'fallen-angel':'#c2bdc5','kodak-gold':'#cbb996',
  'custom':'#b6b0c6','none':'#9b9fa5'
});
function imageHistoryFilterState(){return {mood:historyMoodFilter,model:historyModelFilter,character:historyCharacterFilter};}
function hasGalleryFilters(){return hasImageHistoryFilter(imageHistoryFilterState());}
function currentFilterValue(which){
  return which==='mood'?historyMoodFilter:which==='model'?historyModelFilter:historyCharacterFilter;
}
function selectGalleryFilter(which,value){
  // Click an active option again to return to the unfiltered state.
  const nextValue=currentFilterValue(which)===value?'':value;
  if(which==='mood')historyMoodFilter=nextValue;
  else if(which==='model')historyModelFilter=nextValue;
  else historyCharacterFilter=nextValue;
  syncGalleryFilterChrome();
  if(moodDiscoveryOpen)setMoodDiscoveryOpen(false);
  setHistorySelectMode(false);
  keepHistoryDuringFilter=true;
  void action(()=>loadHistory());
}
function syncGalleryFilterChrome(){
  const active=hasGalleryFilters();
  $('image-gallery-filter-indicator').hidden=!active;
  $('image-gallery-filter-clear').hidden=!active;
  $('image-gallery-filters').classList.toggle('is-filtered',active);
  for(const which of ['mood','model','character']){
    const value=currentFilterValue(which),options=galleryFilterChoices[which];
    const current=$(`history-filter-${which}-current`);
    current.textContent=value?(options.find(o=>o[0]===value)?.[1]||''):'';
    current.hidden=!value;
    for(const button of $(`history-filter-${which}-options`).querySelectorAll('button[data-filter-value]')){
      const chosen=button.dataset.filterValue===value;
      button.setAttribute('aria-pressed',String(chosen));button.classList.toggle('is-selected',chosen);
    }
  }
}
let galleryFilterHoverTimer=null,galleryFilterCloseTimer=null,galleryFilterHoverSection='';
function setGalleryFilterSection(which,open){
  if(!open)galleryFilterHoverSection='';
  for(const key of ['mood','model','character']){
    const expanded=key===which&&open;
    $(`history-filter-${key}-options`).hidden=!expanded;
    $(`history-filter-${key}-trigger`).setAttribute('aria-expanded',String(expanded));
    $(`history-filter-${key}-trigger`).parentElement.classList.toggle('is-expanded',expanded);
  }
}
for(const which of ['mood','model','character']){
  const options=$(`history-filter-${which}-options`);
  options.replaceChildren(...galleryFilterChoices[which].map(([value,label])=>{
    const button=document.createElement('button');button.type='button';button.dataset.filterValue=value;button.dataset.filterGroup=which;
    button.setAttribute('aria-pressed','false');
    button.className='gallery-filter-choice';
    const title=document.createElement('span');title.className='gallery-filter-choice-title';title.textContent=label;
    const marker=document.createElement('span');marker.className='gallery-filter-check';marker.setAttribute('aria-hidden','true');marker.textContent='✓';
    // One color accent per Mood, expressed through the name alone.
    // Remove the redundant colored dot; selection stays explicit via check/aria-pressed.
    if(which==='mood')button.style.setProperty('--gallery-mood-tone',galleryMoodColors[value]||'#b6b8bf');
    button.append(title,marker);
    button.addEventListener('click',()=>{setGalleryFilterSection(which,false);selectGalleryFilter(which,value);});
    return button;
  }));
  const trigger=$(`history-filter-${which}-trigger`);
  trigger.addEventListener('click',()=>{
    clearTimeout(galleryFilterHoverTimer);
    clearTimeout(galleryFilterCloseTimer);
    const expanded=trigger.getAttribute('aria-expanded')==='true';
    setGalleryFilterSection(which,!expanded);
    galleryFilterHoverSection=''; // A deliberate click remains open until dismissed.
  });
  // Desktop pointer users can scan categories by hovering. Click remains the
  // only opening mechanism for touch, stylus, keyboard and reduced-precision pointers.
  trigger.addEventListener('pointerenter',event=>{
    if(event.pointerType!=='mouse'||!window.matchMedia('(hover: hover) and (pointer: fine)').matches)return;
    clearTimeout(galleryFilterHoverTimer);
    clearTimeout(galleryFilterCloseTimer);
    galleryFilterHoverTimer=setTimeout(()=>{
      if($('image-gallery-filters').open&&trigger.matches(':hover')){
        setGalleryFilterSection(which,true);
        galleryFilterHoverSection=which;
      }
    },125);
  });
  trigger.addEventListener('pointerleave',()=>clearTimeout(galleryFilterHoverTimer));
  // The heading and its dropdown are one hover region. Leaving both dismisses
  // only hover-opened choices, with a brief gap tolerance for precise pointers.
  trigger.parentElement.addEventListener('pointerleave',event=>{
    if(event.pointerType!=='mouse'||galleryFilterHoverSection!==which)return;
    clearTimeout(galleryFilterHoverTimer);
    clearTimeout(galleryFilterCloseTimer);
    galleryFilterCloseTimer=setTimeout(()=>{
      if(galleryFilterHoverSection===which&&!trigger.parentElement.matches(':hover'))
        setGalleryFilterSection('',false);
    },110);
  });
}
function historyFilterEmptyLabel(){
  const selected=[
    historyMoodFilter?(historyMoodFilter==='none'?'Without a mood':moodById(historyMoodFilter)?.name||'My Moods'):'',
    historyModelFilter,
    historyCharacterFilter==='saved'?'Saved Character':historyCharacterFilter==='none'?'Without saved Character':''
  ].filter(Boolean);
  return 'No generations match '+selected.join(' · ')+'.';
}
syncGalleryFilterChrome();
const downloadUrls=new Set();
const workingCopies=new Map();
// Prefetch only local files. Uploads, quotes and credits remain at their
// existing explicit generation/price-check boundaries.
const seedreamPreparer=createSeedreamReferencePreparer({
  pixelCopy:seedreamWorkingCopy,byteCopy:providerWorkingCopy,
  canBackground:canPrepareImagesInBackground
});
const qwenPreparer=createSeedreamReferencePreparer({
  pixelCopy:qwenWorkingCopy,byteCopy:qwenWorkingCopy,
  kindFor:item=>seedreamPrepKind(item,{pixelLimit:72000000,byteLimit:QWEN_IMAGE_LIMIT}),
  canBackground:canPrepareImagesInBackground
});
function prewarmSeedreamReference(item){
  if(!owner||tool!=='image')return;
  const preparer=['seedream','seedream55'].includes(imageEngine)?seedreamPreparer:imageEngine==='qwen3'?qwenPreparer:null;
  if(!preparer)return;
  const task=preparer.warm(item);
  // Speculative failures stay silent. Generate can retry the normal path.
  if(task)void task.catch(()=>{});
}
function prewarmSeedreamDeck(){
  if(!owner||tool!=='image'||!['seedream55','seedream','qwen3'].includes(imageEngine))return;
  for(const item of references)prewarmSeedreamReference(item);
}
let upscaleQuote=null,upscaleQuoteNeedsCheck=false,upscaleQuoteTimer=null,upscalePriceMessage='',upscaleManualReviewRequired=false,upscaleManualReviewKey='';
let upscaleEngine='seedvr2',videoUpscaler=null;
// UI-only: collapsed Precision retains its selected engine and version.
let upscalePrecisionExpanded=false;
const UPSCALE_MODELS=Object.freeze({
  seedvr2:{name:'SeedVR2',provider:'ByteDance · fal.ai',model:'fal-ai/seedvr/upscale/image',pricing:'https://fal.ai/models/fal-ai/seedvr/upscale/image',price:'Provider estimate: $0.001 per output megapixel.',description:'Restore photographic detail in hair, skin and fabric. Choose 2× or 4× enlargement, up to 32 megapixels. Generative restoration can subtly alter details.'},
  spicy:{name:'Image Upscaler v1',provider:'SpicyAPI',model:'spicyapi/image-upscaler-v1/upscale',pricing:'https://spicyapi.ai/models/image-upscaler-v1',price:'Published price: $0.012 per image, the same for every size and file format.',description:'Enlarge one finished image, keeping its framing and aspect ratio. Size tiers are approximately 4, 17 and 67 megapixels. Choose a tier above your source size. No prompt, creativity or face controls.'},
  'topaz-precision':{name:'Topaz Precision',provider:'FAL',model:'topaz/upscale/image/precision',pricing:'https://fal.ai/models/topaz/upscale/image/precision',price:'Published price: $0.08 per started 24 megapixels of output.',description:'Enlarge while preserving the photograph. Standard V2 is the general option; High Fidelity V3 is for detailed sources. Choose 2× or 4× width and height. Face enhancement and cropping stay off.'},
  'topaz-wonder':{name:'Topaz Wonder 3.5',provider:'FAL',model:'topaz/upscale/image/generative',pricing:'https://fal.ai/models/topaz/upscale/image/generative',price:'Published price: $0.08 per started 8 megapixels of output.',description:'Restore small or blurry images with reconstructed detail. Texture and facial details may change. Choose 2× or 4× width and height. Face enhancement and cropping stay off.'}
});
let sourcePixels=0, sourceWidth=0, sourceHeight=0;
// Upscaler, Video Start frame and Image edits must never inherit each other's
// uploaded source when changing tabs. A deliberate History handoff still calls
// setImage() in the target studio.
const toolSourceStates=new Map();
// Each editor owns its reference collection. The shared #reference-images input
// and #reference-list are merely the visible picker/tray for the current tool.
// Never use these UI elements as a cross-studio reference store.
const toolReferenceStates=new Map();
const toolPromptDrafts=createToolPromptDrafts();
function swapToolReferences(nextTool){
  toolReferenceStates.set(tool,references);
  references=toolReferenceStates.get(nextTool)||[];
  $('reference-images').value='';
  $('reference-progress').textContent='';
  $('reference-upload-meter').hidden=true;
  $('reference-list').removeAttribute('aria-busy');
  closeInputPreview();
}
function clearStoredToolReferences(){
  for(const saved of toolReferenceStates.values())
    for(const ref of saved)releaseReference(ref);
  toolReferenceStates.clear();
}
function swapToolSource(nextTool){
  toolSourceStates.set(tool,{
    file,sourceId,sourceUrl,sourceWidth,sourceHeight,sourcePixels,
    lastFile,lastSourceId,lastUrl,
    fileMeta:$('filemeta').textContent,lastFileMeta:$('last-filemeta').textContent
  });
  const saved=toolSourceStates.get(nextTool);
  ++imageRevision;
  file=saved?.file||null;sourceId=saved?.sourceId||null;sourceUrl=saved?.sourceUrl||null;
  sourceWidth=saved?.sourceWidth||0;sourceHeight=saved?.sourceHeight||0;sourcePixels=saved?.sourcePixels||0;
  lastFile=saved?.lastFile||null;lastSourceId=saved?.lastSourceId||null;lastUrl=saved?.lastUrl||null;
  // A shared native input is only a picker. Mirror the active studio's files
  // without dispatching "change" or silently loading them into another tool.
  for(const [inputId,selected] of [['image',file],['last-image',lastFile]]){
    const input=$(inputId);input.value='';
    if(selected&&typeof DataTransfer==='function'){
      try{const transfer=new DataTransfer();transfer.items.add(selected);input.files=transfer.files;}
      catch{/* The stored File remains authoritative on restricted browsers. */}
    }
  }
  $('filemeta').textContent=saved?.fileMeta||'';
  $('last-filemeta').textContent=saved?.lastFileMeta||'Leave empty for an open ending.';
}
function clearStoredToolSources(){
  for(const saved of toolSourceStates.values()){release(saved.sourceUrl);release(saved.lastUrl);}
  toolSourceStates.clear();
}
// PV Still submits a single source File while Seedream keeps its own reference
// deck. Borrow Base (or first photo) without deleting or changing references.
let pvStillSourceBeforeHandoff=null;
function choosePvStillSourceReference(items){
  return items.find(ref=>ref.role==='base')||items[0]||null;
}
function restorePvStillSource(){
  if(!pvStillSourceBeforeHandoff)return;
  const saved=pvStillSourceBeforeHandoff;
  pvStillSourceBeforeHandoff=null;
  if(sourceUrl&&sourceUrl!==saved.sourceUrl)release(sourceUrl);
  file=saved.file;sourceId=saved.sourceId;sourceUrl=saved.sourceUrl;
  sourceWidth=saved.sourceWidth;sourceHeight=saved.sourceHeight;
  sourcePixels=saved.sourcePixels;
  $('filemeta').textContent=saved.fileMeta;
  ++imageRevision;
}
function borrowPvStillSource(){
  if(pvStillSourceBeforeHandoff||!references.length)return;
  const selected=choosePvStillSourceReference(references);
  if(!selected?.file)return;
  pvStillSourceBeforeHandoff={
    file,sourceId,sourceUrl,sourceWidth,sourceHeight,sourcePixels,
    fileMeta:$('filemeta').textContent
  };
  // This URL belongs to PV Still. The original reference's URLs and File
  // stay owned by Seedream and remain usable when switching models back.
  file=selected.file;
  sourceId=selected.id||null;
  sourceUrl=URL.createObjectURL(selected.file);
  sourceWidth=selected.width||0;
  sourceHeight=selected.height||0;
  sourcePixels=sourceWidth*sourceHeight;
  $('filemeta').textContent=(selected.file.name||'Base image')+
    ' / '+sourceWidth+' × '+sourceHeight;
  ++imageRevision;
}
let ratioSourceKey='';
// New image drafts start by editing their first photo. Existing saved jobs
// and explicit References only selections still restore per draft.
function preferredImageReferenceMode(){return 'base';}
let imageReferenceMode=preferredImageReferenceMode();
let referenceIntentOpen=false;
let myMoods=null;
// Inspiration presets are text-only except Dream Blur, which needs four optical Style photographs.
let inspirationMoodId=null;
// A curated Scene Reference is an ordinary visible attachment, never a Base/Mood.
let inspirationSceneRevision=0, inspirationScenePending=false;
// New catalog Moods use their Studio intensity. Established Inspiration looks keep their preset values.
function inspirationMoodDefaultIntensity(id){
  if(id==='dream-blur'||(id!=='night-flash'&&inspirationCatalogMoodId(id)))return moodById(id).defaultIntensity??60;
  return id==='fisheye-2000'?75:60;
}
const moodUI=createMoodSelector({panel:$('composer-moods'),button:$('image-composer-moods'),getEngine:()=>isSoul2()?'soul2':imageEngine,getOwner:()=>ownerAccount,
  chooseEngine:engine=>{if(busy)return;if(engine==='soul2'){if(!ownerAccount)return;soulProModel='soul2';$('soul-pro-model').value='soul2';engine='soulpro';}$('image-engine').value=engine;$('image-engine').dispatchEvent(new Event('change',{bubbles:true}));},
  onOpen:()=>{
    closeReferenceIntent();closeImageModelMenu();closeComposerLibrary();closeComposerAddMenu();toggleImageSettings(false);
    if(myMoods)void myMoods.refresh().catch(()=>{/* Curated Moods remain usable while personal boards are unavailable. */});
  },
  onCreatePersonal:()=>location.assign('./mood-creator.html?start=idea'),
  onEditPersonal:board=>location.assign('./mood-creator.html?board='+encodeURIComponent(board.id)),
  onChange:change=>{
    if(change?.selectedMood||!moodUI.active())inspirationMoodId=null;
    // Seedream 5 Pro customer Moods retain 2K. Seedream 5.5 Moods keep
    // the deck's 1.5K default or the user's explicit resolution selection.
    if(change?.selectedMood&&moodUI.selected()&&imageEngine==='seedream'&&!ownerAccount&&!busy)
      $('resolution').value='2k';
    autoPreview=null;update();
    // Bypass the generic typing debounce on an intentional Mood selection.
    if(change?.selectedMood)customerImagePricing?.prime();
  }
});
myMoods=createMyMoods({api,assetBlob,moodUI,notify:(...args)=>notify(...args),active:()=>owner});
$('image-reference-mode').onchange=()=>setImageReferenceMode($('image-reference-mode').value);
function referencesOnly(){return usesReferenceGuidance()&&imageReferenceMode==='references';}
function closeReferenceIntent(){
  const panel=$('composer-reference-intent'),toggle=$('composer-reference-intent-toggle');
  const restoreFocus=panel.contains(document.activeElement);
  referenceIntentOpen=false;
  panel.hidden=true;
  toggle.setAttribute('aria-expanded','false');
  if(restoreFocus&&!toggle.hidden&&!toggle.disabled)toggle.focus({preventScroll:true});
}
function positionReferenceIntent(){
  const panel=$('composer-reference-intent');
  if(panel.hidden||document.documentElement.classList.contains('pv-native-lab'))return;
  const parent=panel.offsetParent;
  if(!parent)return;
  const anchor=$('composer-reference-intent-toggle').getBoundingClientRect();
  if(!anchor.width||!anchor.height){closeReferenceIntent();return;}
  const origin=parent.getBoundingClientRect();
  const viewport=window.visualViewport;
  const viewportLeft=viewport?.offsetLeft??0,viewportTop=viewport?.offsetTop??0;
  const viewportRight=viewportLeft+(viewport?.width??document.documentElement.clientWidth);
  const viewportBottom=viewportTop+(viewport?.height??window.innerHeight);
  const margin=8,gap=6;
  const left=Math.max(viewportLeft+margin,Math.min(anchor.left,viewportRight-panel.offsetWidth-margin));
  const above=anchor.top-panel.offsetHeight-gap;
  const top=above>=viewportTop+margin?above
    :Math.max(viewportTop+margin,Math.min(anchor.bottom+gap,viewportBottom-panel.offsetHeight-margin));
  panel.style.left=(left-origin.left-parent.clientLeft)+'px';
  panel.style.top=(top-origin.top-parent.clientTop)+'px';
}
function syncReferenceIntentUi(){
  const eligible=tool==='image'&&usesReferenceGuidance();
  const toggle=$('composer-reference-intent-toggle'),panel=$('composer-reference-intent');
  const identityRefs=referencesOnly()?references:references.slice(1);
  const identityButton=$('composer-reference-same-person');
  identityButton.hidden=!eligible||(referencesOnly()?identityRefs.length<2:identityRefs.length<1);
  identityButton.disabled=busy;
  identityButton.setAttribute('aria-pressed',String(identityRefs.length>0&&identityRefs.every(ref=>ref.role==='identity')));
  toggle.hidden=!eligible;toggle.disabled=busy;
  if(!eligible){closeReferenceIntent();return;}
  toggle.textContent=(referencesOnly()?'References only':'Base image')+' ⌄';
  // Only narrow phones use this short display label; the control action stays unchanged.
  toggle.dataset.compactLabel=referencesOnly()?'Refs ⌄':'Base ⌄';
  if(document.documentElement.classList.contains('pv-native-lab'))
    toggle.title=referencesOnly()?'Create a new composition using all images as references.':'Build on the first image. Your prompt can change anything.';
  toggle.setAttribute('aria-expanded',String(referenceIntentOpen));
  panel.hidden=!referenceIntentOpen;
  for(const button of panel.querySelectorAll('[data-reference-intent]')){
    button.setAttribute('aria-pressed',String(button.dataset.referenceIntent===imageReferenceMode));
    button.disabled=busy||(imageEngine==='kling'&&button.dataset.referenceIntent==='references');
  }
}
function openReferenceIntent(){
  if(busy||tool!=='image'||!usesReferenceGuidance())return;
  moodUI.close();closeImageModelMenu();closeComposerLibrary();toggleImageSettings(false);
  referenceIntentOpen=true;syncReferenceIntentUi();
  positionReferenceIntent();
  if(!document.documentElement.classList.contains('pv-native-lab'))
    $('composer-reference-intent').querySelector('[data-reference-intent]:not(:disabled)')?.focus({preventScroll:true});
}
function setImageReferenceMode(value){
  if(busy||!usesReferenceGuidance()||!['base','references'].includes(value)||(imageEngine==='kling'&&value==='references'))return;
  if(imageReferenceMode===value){closeReferenceIntent();update();return;}
  imageReferenceMode=value;
  autoPreview=null;
  closeReferenceIntent();renderReferences();syncDefaultRatio(!imageRatioExplicit);update();
}
function setBaseReference(ref){
  if(busy||!usesReferenceGuidance()||!assignImageBase(references,ref))return;
  imageReferenceMode='base';autoPreview=null;
  closeReferenceIntent();closeInputPreview();
  renderReferences();refreshInputPreview();syncDefaultRatio(!imageRatioExplicit);update();
}
function applySamePerson(){
  if(busy||!usesReferenceGuidance()||!references.length)return;
  const targets=referencesOnly()?references:references.slice(1);
  if(!targets.length)return;
  for(const ref of targets){ref.role='identity';ref.roleExplicit=true;ref.nonBaseRole='identity';ref.target='';}
  autoPreview=null;closeReferenceIntent();renderReferences();update();
}
$('composer-reference-intent-toggle').onclick=()=>referenceIntentOpen?closeReferenceIntent():openReferenceIntent();
$('composer-reference-intent-close').onclick=closeReferenceIntent;
for(const button of $('composer-reference-intent').querySelectorAll('[data-reference-intent]'))
  button.onclick=()=>setImageReferenceMode(button.dataset.referenceIntent);
$('composer-reference-same-person').onclick=applySamePerson;
document.addEventListener('pointerdown',event=>{
  if(referenceIntentOpen&&!event.target.closest('#composer-reference-intent,#composer-reference-intent-toggle'))closeReferenceIntent();
});
document.addEventListener('keydown',event=>{
  if(referenceIntentOpen&&event.key==='Escape')closeReferenceIntent();
});
window.addEventListener('resize',positionReferenceIntent);
window.visualViewport?.addEventListener('resize',positionReferenceIntent);
const cardUrls=new Set(), requestControllers=new Set();
// Private, bounded session cache. Gallery and viewer share original bytes and
// in-flight reads; each surface owns its own revocable object URL.
const deviceMediaCache=createPrivateMediaCache();
const assetBlobs=new Map(),assetReads=new Map();
const thumbnailBlobs=new Map(),thumbnailReads=new Map();
let assetBlobBytes=0,thumbnailBytes=0;
function clearAssetCache(){
  assetBlobs.clear();assetReads.clear();assetBlobBytes=0;
  imageDetailPrefetchQueue.length=0;releaseImageDetailPreview();
  thumbnailBlobs.clear();thumbnailReads.clear();thumbnailBytes=0;
}
// Retry only an interrupted private GET, never a generation, upload or payment.
async function readOriginalAsset(id,generation){
  const assertCurrent=()=>{if(!owner||generation!==epoch)throw Error('Session changed.');};
  for(let attempt=0;attempt<2;attempt++){
    assertCurrent();
    try{
      const blob=await api('/api/assets/'+encodeURIComponent(id),{blob:true});
      assertCurrent();
      if(!blob?.size)throw Error('Original file is empty.');
      return blob;
    }catch(error){
      assertCurrent();
      if(error?.name!=='AbortError'&&error?.name!=='TypeError')throw error;
      if(attempt===1)throw Error('Could not retrieve the original file. Please try again.');
    }
  }
}
async function assetBlob(id){
  if(!owner)throw new Error('Sign in first.');
  const cached=assetBlobs.get(id);
  if(cached){assetBlobs.delete(id);assetBlobs.set(id,cached);return cached;}
  if(assetReads.has(id))return assetReads.get(id);
  const generation=epoch;
  const pending=(async()=>{
    const local=await deviceMediaCache.get('original:'+id);
    if(!owner||generation!==epoch)throw Error('Session changed.');
    if(local)return local;
    const blob=await readOriginalAsset(id,generation);
    if(owner&&generation===epoch)void deviceMediaCache.put('original:'+id,blob);
    return blob;
  })().then(blob=>{
    if(owner&&generation===epoch&&blob.type.startsWith('image/')&&blob.size>0&&blob.size<=32*1048576){
      assetBlobs.set(id,blob);assetBlobBytes+=blob.size;
      while(assetBlobs.size>24||assetBlobBytes>96*1048576){
        const oldest=assetBlobs.keys().next().value;
        assetBlobBytes-=assetBlobs.get(oldest).size;assetBlobs.delete(oldest);
      }
    }
    return blob;
  }).finally(()=>{if(assetReads.get(id)===pending)assetReads.delete(id);});
  assetReads.set(id,pending);return pending;
}
// Image cards use lightweight private R2 WebP previews. Image viewers, Download,
// Reuse, Upscale and source editing still call assetBlob() for the original.
async function assetThumbnailBlob(id){
  if(!owner)throw new Error('Sign in first.');
  const cached=thumbnailBlobs.get(id);
  if(cached){thumbnailBlobs.delete(id);thumbnailBlobs.set(id,cached);return cached;}
  if(thumbnailReads.has(id))return thumbnailReads.get(id);
  const generation=epoch;
  const pending=(async()=>{
    const local=await deviceMediaCache.get('preview:'+id);
    if(!owner||generation!==epoch)throw Error('Session changed.');
    if(local)return local;
    const blob=await api('/api/assets/'+encodeURIComponent(id)+'/thumbnail',{blob:true});
    if(owner&&generation===epoch)void deviceMediaCache.put('preview:'+id,blob);
    return blob;
  })().then(blob=>{
    if(!blob?.type?.startsWith('image/')||!blob.size)throw Error('Thumbnail unavailable');
    if(owner&&generation===epoch&&blob.size<=2*1048576){
      thumbnailBlobs.set(id,blob);thumbnailBytes+=blob.size;
      while(thumbnailBlobs.size>80||thumbnailBytes>12*1048576){
        const oldest=thumbnailBlobs.keys().next().value;
        thumbnailBytes-=thumbnailBlobs.get(oldest).size;thumbnailBlobs.delete(oldest);
      }
    }
    return blob;
  }).catch(error=>{if(!owner||generation!==epoch)throw error;return assetBlob(id);}).finally(()=>{
    if(thumbnailReads.get(id)===pending)thumbnailReads.delete(id);
  });
  thumbnailReads.set(id,pending);return pending;
}
const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:4}).format(n);
// Keep Upscaler progress and confirmation alongside its paid action controls.
function syncNoticePlacement(){
  const notice=$('notice'),slot=$('upscale-notice-slot'),inline=tool==='upscale'&&owner&&!assetLibrary?.active()&&!fashionActive;
  if(inline&&notice.parentElement!==slot)slot.append(notice);
  else if(!inline&&notice.parentElement===slot)$('archive-rest-anchor').before(notice);
  slot.hidden=!inline||!notice.textContent.trim()||!notice.classList.contains('error');
}
function syncUpscaleQueueBlock(){
  const block=$('upscale-queue-block'),reason=$('upscale-queue-reason'),generate=$('generate');
  const active=tool==='upscale'&&owner&&videoUpscaler?.mode()!=='video'&&!assetLibrary?.active()&&!fashionActive&&!retouchActive;
  const blocked=active&&submissionBlocked();
  block.hidden=!blocked;
  if(blocked){
    const interrupted=activeJobs.some(j=>j.status==='uncertain'&&jobProvider(j)===currentProvider()&&(!isFalUpscale()||j.settings?.mode==='upscale'));
    reason.textContent=interrupted?'An earlier upscale has an unconfirmed result. Review it in Queue before starting another.':'All image processing slots are busy. Wait for a request to finish.';
  }else reason.textContent='';
  $('upscale-review-queue').disabled=busy;
  const descriptions=new Set((generate.getAttribute('aria-describedby')||'').split(/\s+/).filter(Boolean));
  if(blocked)descriptions.add(reason.id);else descriptions.delete(reason.id);
  if(descriptions.size)generate.setAttribute('aria-describedby',[...descriptions].join(' '));
  else generate.removeAttribute('aria-describedby');
}
$('upscale-review-queue').onclick=()=>{
  if(busy||tool!=='upscale'||videoUpscaler?.mode()==='video'||!submissionBlocked())return;
  $('active').open=true;
  $('active').querySelector('summary').focus();
};
function clearImageComposerNotice(){
  const status=$('image-composer-status');
  if(!status)return;
  status.hidden=true;status.replaceChildren();status.classList.remove('is-import-error');
  status.setAttribute('role','status');
}
function isContentRestriction(message){
  // All generation providers use different refusal wording. Match content-policy
  // refusals, not transport errors, payment failures or generic provider rejection.
  const reason=String(message||'');
  return /content[_\s-]*policy[_\s-]*violation|flagged by (?:a )?content (?:checker|filter)|(?:content|safety)[_\s-]*(?:checker|filter)[_\s-]*(?:blocked|rejected|flagged)|(?:blocked|rejected|flagged) (?:by|for|due to) (?:a |the )?(?:content|safety|moderation)|moderation[_\s-]*(?:rejected|blocked|failed)|\bNSFW\b|prohibited (?:sexual |adult )?content|sexual(?:ly)? explicit content (?:is )?not allowed|\b(?:blocked|rejected|refused|denied|flagged)\b.{0,120}\b(?:content|safety)[_\s-]*(?:moderation|policy|filter|guidelines)\b|\b(?:content|safety)[_\s-]*(?:moderation|policy|filter|guidelines)\b.{0,120}\b(?:blocked|rejected|refused|denied|flagged|violation)\b|unsafe[_\s-]*content/i.test(reason);
}
function contentRestrictionGuidance(job){
  const label=job?.settings?.type==='video'?videoLabel(job.settings):galleryImageModelName(job);
  return label+" couldn't process this request under its content guidelines. Try a different direction or explore another model.";
}
function jobCreditsReturned(job){
  return !!(customerMode&&job?.status==='failed'&&Number(job.creditCost)>0);
}
function jobCreditNotice(job){return jobCreditsReturned(job)?'Credits restored':customerMode&&job?.status==='uncertain'?'Request pending review':'';}
function imageFailureHeading(message){
  const reason=String(message||'').replace(/^Generation failed:\s*/i,'');
  if(isContentRestriction(reason))return 'Not with this model.';
  if(/^Image too small for /i.test(reason))return 'Image too small for model';
  if(/^Unsupported image proportions for /i.test(reason))return 'Unsupported image ratio';
  if(/^(?:Image too large for |Batch input too large for |SpicyAPI image uploads are limited|Nano Banana Pro references exceed|Use smaller reference images:|Kling needs |This Batch would exceed|File or request is too large)/i.test(reason)||/\bHTTP 413\b/i.test(reason))return 'Image exceeds model limit';
  return 'Generation failed';
}
function showImageComposerError(message){
  const reason=String(message||'').replace(/^Generation failed:\s*/i,'');
  if(tool!=='image'||!owner||assetLibrary?.active())return;
  const status=$('image-composer-status');if(!status)return;
  const large=reason.match(/^Image too large: (.+) \(([\d.]+) MB\)\./);
  const small=reason.match(/^Image too small: (.+) \((\d+) × (\d+) px\)\./);
  const dimensions=reason.match(/^Image dimensions too large: (.+) \((\d+) × (\d+) px\)\./);
  const dimensionsLimit=dimensions?reason.match(/Maximum ([\d,]+) pixels per side\./)?.[1]||'8,000':null;
  const proportions=reason.match(/^Unsupported image proportions: (.+) \((\d+) × (\d+) px\)\./);
  const format=reason.match(/^Unsupported image format: (.+)\. Use JPG, PNG or WebP\.$/);
  const fileName=large?.[1]||small?.[1]||dimensions?.[1]||proportions?.[1]||format?.[1]||'';
  const originalDimensions=small||dimensions||proportions;
  const measurement=large?large[2]+' MB':originalDimensions?originalDimensions[2]+' × '+originalDimensions[3]+' px':'';
  const moderation=isContentRestriction(reason);
  const modelHeading=imageFailureHeading(reason),isModelInputError=modelHeading!=='Generation failed'&&!moderation;
  const isFileError=!!(fileName||reason.startsWith('This image is empty.')||reason.startsWith('No image was provided.')||isModelInputError);
  const heading=reason.startsWith('Concurrent generation limit reached.')?'Generation limit reached':large?'Image too large':small?'Image too small':dimensions?'Image dimensions too large':proportions?'Unsupported proportions':format?'Unsupported format':reason.startsWith('This image is empty.')?'Empty file':moderation?'Not with this model.':isModelInputError?modelHeading:isFileError?'Image unavailable':message.startsWith('Generation failed:')||imageSubmissionPending?'Generation failed':'Request failed';
  const detail=large?'Maximum file size is 20 MB. Compress this image and try again.':
    small?'Minimum dimensions are 240 × 240 px. Choose a larger image.':
    dimensions?'Each side must be '+dimensionsLimit+' px or smaller. Resize this image.':
    proportions?'Image proportions exceed the supported 8:1 range.':
    format?'Use a JPG, PNG or WebP image.':
    reason.startsWith('This image is empty.')?'Choose an image containing actual picture data.':
    reason.startsWith('No image was provided.')?'Drop or browse for an image file.':moderation?'This model could not process the request under its content guidelines. Edit the prompt or choose another model.':reason;
  const el=(tag,className,text)=>{const node=document.createElement(tag);node.className=className;if(text!==undefined)node.textContent=text;return node;};
  const icon=el('span','import-toast-icon','!');icon.setAttribute('aria-hidden','true');
  const copy=el('span','import-toast-copy');
  copy.append(el('span','import-toast-kicker',isFileError?'PV LAB / IMAGE INPUT':'PV LAB / NOTICE'));
  copy.append(el('strong','import-toast-title',heading));
  if(fileName){
    const file=el('span','import-toast-file');
    const name=el('span','import-toast-filename',fileName);name.title=fileName;
    file.append(name);
    if(measurement)file.append(el('span','import-toast-measure',measurement));
    copy.append(file);
  }
  copy.append(el('span','import-toast-detail',detail));
  if(isFileError){
    const limits=el('span','import-toast-limits');
    if(isModelInputError){
      limits.append(el('span','import-toast-limit',modelHeading==='Image too small for model'?'MODEL MINIMUM':modelHeading==='Unsupported image ratio'?'MODEL ASPECT RATIO':'MODEL SIZE LIMIT'));
      limits.append(el('span','import-toast-limit','ORIGINAL KEPT'));
    }else{
      limits.append(el('span','import-toast-limit','MIN 240 × 240 PX'));
      limits.append(el('span','import-toast-limit','MAX 20 MB'));
      limits.append(el('span','import-toast-limit','JPG / PNG / WEBP'));
    }
    copy.append(limits);
  }
  const dismiss=el('button','import-toast-dismiss','×');dismiss.type='button';
  dismiss.setAttribute('aria-label','Dismiss PV Lab notification');
  dismiss.onclick=clearImageComposerNotice;
  status.replaceChildren(icon,copy,dismiss);
  status.classList.add('is-import-error');
  status.setAttribute('role','alert');
  status.hidden=false;
}
const notify=(text,error=false)=>{
  const notice=$('notice');notice.textContent=text;notice.classList.toggle('error',error);
  syncNoticePlacement();
  if(error)showImageComposerError(text);
  else clearImageComposerNotice();
};
function release(url){if(url)URL.revokeObjectURL(url);}
function isSoul2(){return tool==='image'&&imageEngine==='soulpro'&&soulProModel==='soul2';}
const hf=createSoul2UI({api,uploadAsset,assetPhoto:composerAssetPhoto,notify,getPacks:()=>packs,onChange:()=>{composerLibraryKey='';update();},onJob:job=>{if(activeStates.has(job.status))setActive(job);surfaceHistoryJob(job);refreshHistorySoon();}});
function referenceRoles(){return references.map(r=>normalizeReferenceLabel({
  name:r.file.name,role:r.role,note:r.note,target:r.target,elementId:r.elementId,
  elementName:r.elementName,elementCategory:r.elementCategory,elementView:r.elementView,elementCount:r.elementCount,
  characterView:r.characterView,roleExplicit:r.roleExplicit,characterSignature:r.characterSignature,characterShot:r.characterShot
}));}
// Switching to a text-only model parks photos in the editor, it never deletes them.
function imageInputReferences(){return tool==='image'&&(imageEngine==='zspicy'||isSoul2())?[]:references;}
function imageMoodOptions(){
  if(isSoul2())return {engine:'soul2',referenceCount:file?1:0,referenceMode:'base'};
  const inputs=imageInputReferences(),referenceMode=imageEngine==='zspicy'?'base':imageReferenceMode;
  const ownerNightFlashBase=ownerAccount&&tool==='image'&&['seedream','seedream55'].includes(imageEngine)&&moodUI.selected()==='night-flash'&&
    referenceMode==='base'&&inputs.length===1&&inputs[0].role==='base';
  return {engine:imageEngine,referenceCount:inputs.length,referenceMode,ownerNightFlashBase};
}
function imageMood(){
  const options=imageMoodOptions();
  const direction=options.ownerNightFlashBase?$('prompt').value.trim():effectiveImagePrompt();
  return moodUI.enrich(direction,options);
}
function soulNightFlashUnavailable(){return customerMode&&isSoul2()&&moodUI.selected()==='night-flash'&&config.soulNightFlashEnabled!==true;}
function imageMoodArguments(){const p=imageMoodOptions();return [p.engine,$('prompt').value,p.referenceCount,p.referenceMode];}
function usesReferenceGuidance(){return tool==='image'&&['gptimage','seedream55','seedream','seedreamlite','gemini','gemini21','flash','kling','qwen3','krea3'].includes(imageEngine);}
function imageGuidance(){
  const labels=referenceRoles(),mood=imageMood();
  const current={type:'image',mode:'image',engine:imageEngine,referenceMode:imageReferenceMode,exactPrompt:$('composer-exact-prompt').checked,...mood.metadata,customerPrompt:$('prompt').value,...(reviewedReplacement()?{replacement:reviewedReplacement(),referenceSourceIds:references.map(ref=>ref.id)}: {})};
  try{
    // Dream Blur Inspiration also uses its four curated optical Style photographs.
    const planned=shouldOmitAutomaticMoodReferencesForInspiration(inspirationMoodId,current.moodId)
      ?{settings:{...current,prompt:mood.prompt,referenceRoles:labels},references:[]}
      :moodReferencePlan({...current,prompt:mood.prompt,referenceRoles:labels});
    const prompt=compileImagePrompt(planned.settings.prompt,planned.settings.referenceRoles,current);
    const limit=imageEngine==='seedreamlite'?3000:5000;
    const over=prompt.length-limit;
    const budgetError=over>0?'Direction, Mood and reference instructions exceed '+limit.toLocaleString()+' characters by '+over.toLocaleString()+'. Keep the Mood; shorten your direction or optional reference notes.':'';
    return {prompt,error:(imageEngine==='qwen3'&&labels.length>3?'Qwen Image 3.0 supports at most three reference photographs. Remove the others.':'')||referenceGuidanceError(labels,current)||budgetError||mood.error};
  }catch(error){return {prompt:compileImagePrompt(mood.prompt,labels,current),error:error.message};}
}
function updateComposerPromptBudget(){
  const counter=$('composer-prompt-budget');
  if(!counter)return;
  const visible=tool==='image'&&usesReferenceGuidance()&&(moodUI.active()||references.length>0);
  const promptTop=$('image-composer').querySelector('.image-composer-top');
  // Keep numbers invisible while writing. Warn only when the full compiled
  // prompt exceeds its limit, without adding an extra deck row.
  counter.hidden=true;
  promptTop.classList.remove('has-prompt-budget');
  if(!visible)return;
  const {prompt}=imageGuidance(),limit=imageEngine==='seedreamlite'?3000:5000;
  const remaining=limit-prompt.length;
  const over=remaining<0;
  counter.textContent=over?(-remaining).toLocaleString()+' characters over limit':remaining.toLocaleString()+' left';
  counter.classList.toggle('is-over',over);
  counter.hidden=!over;
  promptTop.classList.toggle('has-prompt-budget',over);
  counter.title=prompt.length.toLocaleString()+' / '+limit.toLocaleString()+' characters including written direction, Mood and reference instructions.';
}
function updateReferenceGuidance(){
  $('ref-count').textContent=references.length+' / '+referenceLimit();
  $('reference-drop').querySelector('small').textContent=tool==='image'&&imageEngine==='zspicy'?'Text-only model · no reference photos':'JPG / PNG / WebP · up to '+referenceLimit()+' photos';
  const panel=$('reference-guidance'),active=usesReferenceGuidance();panel.hidden=!active||!references.length;
  if(!active)return;
  const {prompt,error}=imageGuidance();
  $('reference-guidance-text').textContent=prompt;
  $('reference-guidance-count').textContent=prompt.length.toLocaleString()+' / '+(imageEngine==='seedreamlite'?'3,000':'5,000')+' characters';
  const warning=$('reference-guidance-warning'),advisories=referenceRoleAdvisories(referenceRoles());
  warning.textContent=[error,...advisories].filter(Boolean).join(' ');warning.hidden=!error&&!advisories.length;warning.classList.toggle('error',!!error);
  const referenceVendor=['kling','krea3'].includes(imageEngine)?'FAL':['gemini','gemini21'].includes(imageEngine)?'Google':'SpicyAPI';
  $('reference-provider').textContent=imageModelLabel({engine:imageEngine})+' · '+referenceVendor;
  $('reference-help').textContent=referencesOnly()?'Create a new composition from references. Auto interprets relevant visual properties; General is optional. Assigned roles specify exactly what each image contributes.':'The first photo is the Base. Auto interprets the other photos from your direction; assign a role whenever you want precise control.';
  $('prompt-label').textContent=references.length?'Image direction (optional)':'Image direction';
}
function isReinterpret(){return tool==='image'&&imageEngine==='soul'&&soul.mode()==='reinterpret';}
function sourceHelp(){return tool==='upscale'?'Choose the finished image to enlarge. Its framing and aspect ratio are kept.':tool==='image'&&imageEngine==='soulpro'?'Choose the exact source photograph. It controls pose, body, camera and scene.':'Choose the exact opening frame.';}
function isFalUpscale(){return tool==='upscale'&&upscaleEngine!=='spicy';}
function upscaleMode(p){return Object.hasOwn(UPSCALE_MODELS,p?.upscaleEngine)?p.upscaleEngine:'seedvr2';}
function upscaleName(p){const model=UPSCALE_MODELS[upscaleMode(p)];return model.name+(upscaleMode(p)==='topaz-precision'?' / '+(p.topazModel||'Standard V2'):'')+' · '+model.provider;}
function upscaleSize(p){return p.targetWidth&&p.targetHeight?p.targetWidth+' × '+p.targetHeight:p.scale?p.scale+'×':String(p.resolution||'').toUpperCase();}
const UPSCALE_PUBLIC_ENGINES=Object.freeze(['seedvr2','spicy','topaz-precision','topaz-wonder']);
const UPSCALE_MODEL_UI=Object.freeze({
  seedvr2:{brand:'ByteDance Premium',version:'SeedVR2'},
  spicy:{brand:'SpicyAPI',version:'Image Upscaler v1'},
  'topaz-precision':{brand:'Topaz Precision',version:'Standard V2'},
  'topaz-wonder':{brand:'Topaz Wonder',version:'3.5'}
});
// The model cards stay visible in Upscaler. Only the native selects remain
// authoritative for provider, quote, credit and History restoration.
function closeUpscaleModelMenu(){
  $('upscale-model-menu').hidden=true;
}
function updateUpscaleModel(){
  // Provider diagnostics are for the verified PV LAB owner, never customer accounts.
  for(const diagnostic of $('upscale-info').querySelectorAll('[data-upscale-owner-only]'))diagnostic.hidden=!ownerAccount;
  const active=tool==='upscale',fal=isFalUpscale(),model=UPSCALE_MODELS[upscaleEngine];$('upscale-model-control').hidden=true;$('upscale-model-display').hidden=!active;$('upscale-topaz-control').hidden=!active||upscaleEngine!=='topaz-precision';$('upscale-scale-control').hidden=!fal;$('mode-heading').parentElement.classList.toggle('upscale-mode',active);
  const picker=$('upscale-model-menu'),precisionSelected=active&&upscaleEngine==='topaz-precision';
  const precisionOpen=precisionSelected&&upscalePrecisionExpanded;
  picker.hidden=!active;
  $('upscale-precision-options').hidden=!precisionOpen;
  $('upscale-precision-trigger').setAttribute('aria-expanded',String(precisionOpen));
  const shown=UPSCALE_MODEL_UI[upscaleEngine]||UPSCALE_MODEL_UI.seedvr2;
  $('upscale-engine').value=upscaleEngine;
  $('upscale-model-brand').textContent=shown.brand;
  $('upscale-model-id').textContent=upscaleEngine==='topaz-precision'?$('upscale-topaz-model').value:shown.version;
  // Keep the original hidden native input and selected quality in sync. Disable
  // only unavailable account actions, never change what a provider receives.
  for(const item of picker.querySelectorAll('[data-upscale-engine]'))item.setAttribute('aria-checked',String(item.dataset.upscaleEngine===upscaleEngine));
  for(const item of picker.querySelectorAll('[data-upscale-quality]'))item.setAttribute('aria-checked',String(precisionSelected&&item.dataset.upscaleQuality===$('upscale-topaz-model').value));
  for(const item of picker.querySelectorAll('button'))item.disabled=!active||busy||(!(item.dataset.upscaleEngine==='spicy'?config.enabled:config.falEnabled)&&!$('app').hasAttribute('data-guest-preview'));
  for(const option of $('upscale-engine').options)option.disabled=!(option.value==='spicy'?config.enabled:config.falEnabled);
  if(!active)return;
  $('resolution-control').hidden=fal;$('engine-name').textContent=model.name.toUpperCase()+' · '+model.provider.toUpperCase();
  const liveUpscaleSettings=settings();
  $('upscale-technical-summary').textContent=upscaleName(liveUpscaleSettings)+' / '+upscaleSize(liveUpscaleSettings)+' / source ratio';
  $('upscale-model-name').textContent=upscaleName(liveUpscaleSettings);$('upscale-model-description').textContent=model.description+(fal&&upscaleEngine!=='seedvr2'?' Lab output limit: approximately 67 megapixels.':'');$('upscale-published-price').textContent=model.price;$('upscale-pricing-link').href=model.pricing;
  $('upscale-content-label').textContent=fal?'FAL content restrictions':'No added SpicyAPI filter';$('upscale-content-note').textContent=fal?'Sexually explicit content is not allowed.':'The model may still refuse an input.';$('upscale-content-link').href=fal?'https://fal.ai/legal/acceptable-use-policy':model.pricing;
  $('upscale-price-help').textContent='Optional · no generation charge';
  $('generation-help').textContent=fal?'Premium Upscale starts one paid upscaling job. PV LAB checks the provider estimate and output dimensions before submission; provider billing is authoritative.':'Upscale starts one paid upscaling job. You can check its live price above first; there is no extra price-review popup. Inputs over 10 MiB need a working copy; the Lab prepares it automatically and keeps the original.';
}
function upscalePriceKey(){return JSON.stringify({epoch,imageRevision,sourceId,tool,settings:tool==='upscale'?settings():null});}
function clearUpscalePrice(){clearTimeout(upscaleQuoteTimer);upscaleQuoteTimer=null;upscaleQuote=null;upscaleQuoteNeedsCheck=false;upscalePriceMessage='';upscaleManualReviewRequired=false;upscaleManualReviewKey='';}
function invalidateUpscalePrice(message){
  clearTimeout(upscaleQuoteTimer);upscaleQuoteTimer=null;
  if(upscaleQuote||upscaleQuoteNeedsCheck||upscaleManualReviewRequired){upscaleQuote=null;upscaleQuoteNeedsCheck=true;upscalePriceMessage=message;upscaleManualReviewRequired=false;upscaleManualReviewKey='';}
}
function expireUpscalePrice(message){
  clearTimeout(upscaleQuoteTimer);upscaleQuoteTimer=null;upscaleQuote=null;upscaleQuoteNeedsCheck=false;upscalePriceMessage=message;upscaleManualReviewRequired=false;upscaleManualReviewKey='';
}
function requireUpscaleManualReview(key,message){
  clearTimeout(upscaleQuoteTimer);upscaleQuoteTimer=null;upscaleQuote=null;upscaleQuoteNeedsCheck=true;upscaleManualReviewRequired=true;upscaleManualReviewKey=key;upscalePriceMessage=message;
}
function updateUpscalePrice(){
  const active=tool==='upscale',fal=isFalUpscale(),key=upscalePriceKey();$('upscale-price').hidden=!active;
  if(upscaleManualReviewRequired&&upscaleManualReviewKey&&upscaleManualReviewKey!==key){upscaleManualReviewRequired=false;upscaleManualReviewKey='';upscaleQuoteNeedsCheck=false;upscalePriceMessage='Settings changed. A fresh estimate will be checked automatically when you upscale.';}
  if(upscaleQuote&&upscaleQuote.key!==key)invalidateUpscalePrice(fal?'Image or settings changed. A fresh estimate will be checked automatically when you upscale.':'Image or settings changed. Check live price again before upscaling.');
  if(upscaleQuote&&Date.now()>=upscaleQuote.quote.expiresAt)expireUpscalePrice(fal?'Estimate expired. A fresh estimate will be checked when you upscale.':'Live quote expired. A fresh price will be checked when you upscale.');
  if(active&&(upscaleQuoteNeedsCheck||upscaleManualReviewRequired))$('upscale-info').open=true;
  $('upscale-check-price').disabled=!active||!owner||!file||busy||!(fal?config.falEnabled:config.enabled);
  $('upscale-check-price').textContent=fal?(upscaleQuoteNeedsCheck?'Check price & size again':'Check price & size'):(upscaleQuoteNeedsCheck?'Check live price again':'Check live price');
  const q=upscaleQuote?.quote;
  $('upscale-price-status').textContent=customerMode&&q?('Estimated credit charge: '+(Number.isSafeInteger(q.creditCost)?q.creditCost+' credits':wallet.describe(q.maxUsd))+'. Valid until '+new Date(q.expiresAt).toLocaleTimeString()+'. No generation submitted.'):q?(q.priceIsEstimate?('Estimated charge: '+money(q.estimatedUsd)+' USD. '+q.settings.sourceWidth+' × '+q.settings.sourceHeight+' to '+q.settings.targetWidth+' × '+q.settings.targetHeight+' output. Not a guaranteed maximum. Valid until '+new Date(q.expiresAt).toLocaleTimeString()+'. No generation submitted.'):('Live price: '+money(q.estimatedUsd)+' USD'+(q.maxUsd!==q.estimatedUsd?' · maximum '+money(q.maxUsd)+' USD':'')+'. Valid until '+new Date(q.expiresAt).toLocaleTimeString()+'. No generation submitted.')):upscalePriceMessage;
  $('upscale-price-status').hidden=!$('upscale-price-status').textContent;
  if(active&&(fal&&!config.falEnabled||(!fal&&upscaleQuoteNeedsCheck)||upscaleManualReviewRequired))$('generate').disabled=true;
  if(active&&q)$('generate').textContent=customerMode?'Upscale · '+(Number.isSafeInteger(q.creditCost)?q.creditCost+' credits':wallet.describe(q.maxUsd)):'Upscale · '+(q.priceIsEstimate?'est. ':q.maxUsd!==q.estimatedUsd?'max ':'')+money(q.priceIsEstimate?q.estimatedUsd:q.maxUsd);
  else if(active&&customerMode)$('generate').textContent=upscaleEngine==='seedvr2'?'Upscale · '+(Number($('upscale-scale').value)===4?18:10)+' credits':'Upscale';
}
function validateUpscaleQuote(q,selected){
  const which=upscaleMode(selected),fal=which!=='spicy',p=q?.settings,wrong=!q||!p||q.provider!==(fal?'fal.ai':'SpicyAPI')||p.model!==UPSCALE_MODELS[which].model||p.type!=='image'||p.mode!=='upscale'||upscaleMode(p)!==which||p.outputFormat!==selected.outputFormat||!q.id||!Number.isFinite(q.estimatedUsd)||q.estimatedUsd<0||!Number.isFinite(q.maxUsd)||q.maxUsd<q.estimatedUsd||!Number.isFinite(q.expiresAt)||q.expiresAt<=Date.now();
  if(wrong||customerMode&&(!Number.isSafeInteger(q.creditCost)||q.creditCost<1)||fal&&(q.priceIsEstimate!==true||q.requiresPriceReview!==true||p.scale!==selected.scale||(which!=='seedvr2'&&p.topazModel!==selected.topazModel)||![p.sourceWidth,p.sourceHeight,p.targetWidth,p.targetHeight].every(n=>Number.isSafeInteger(n)&&n>0)||p.targetWidth!==p.sourceWidth*selected.scale||p.targetHeight!==p.sourceHeight*selected.scale)||!fal&&p.resolution!==selected.resolution)throw new Error('No usable upscale quote was returned for these settings. Nothing was submitted.');
}
function effectiveImagePrompt(){const typed=$('prompt').value.trim();if(typed)return typed;const base=tool==='image'&&imageReferenceMode==='base'&&imageInputReferences().length>0&&['gptimage','seedream55','seedream','seedreamlite','flash','kling','qwen3','gemini','gemini21','krea3'].includes(imageEngine);if(!base)return '';const roles=referenceRoles();if(moodUI.active()&&roles.some(ref=>!['base','none'].includes(ref.role)))return '';if(moodUI.active())return moodUI.selected()==='80s-film'&&moodUI.intensity()===100?'':'Create a natural photographic variation of the base image, preserving its subject and overall composition.';if(roles.some(ref=>ref.role==='identity'&&!ref.roleExplicit))return AUTO_IDENTITY_PERSON_TRANSFER_PROMPT;if(roles.some(ref=>!['base','none'].includes(ref.role)))return '';return AUTO_IMAGE_REINTERPRET_PROMPT;}
function replacementDraftKey(){
  if(tool!=='image')return '';
  return JSON.stringify([epoch,imageRevision,imageEngine,imageProcessing,imageReferenceMode,
    $('prompt').value,$('ratio').value,$('resolution').value,$('image-count').value,$('output-format').value,
    $('composer-exact-prompt').checked,moodUI.selected(),moodUI.intensity(),moodUI.variant(),
    references.map(ref=>[ref.file?.name,ref.file?.size,ref.file?.lastModified,ref.role,ref.note,
      ref.target,ref.elementId,ref.elementName,ref.elementCategory,ref.characterView,ref.roleExplicit,ref.characterSignature,ref.characterShot])]);
}
function currentReplacementIntent(){
  if(!imageReplacement||tool!=='image'||fashionActive||imageReferenceMode!=='base')return null;
  return replacementIntent($('prompt').value,referenceRoles());
}
function reviewedReplacement(){
  return imageReplacement?.settings(replacementDraftKey())||null;
}
function replacementPending(job){
  return job?.status==='completed'&&job.settings?.replacement&&!job.settings.replacementFinalized;
}
function preserveReplacementRatio(){
  const choices=[...$('ratio').options].map(option=>option.value);
  if(choices.includes('auto')){$('ratio').value='auto';imageRatioExplicit=false;return;}
  const base=references[0],ratio=base?.width/base?.height;
  const matching=choices.find(value=>{const [width,height]=value.split(':').map(Number);return width>0&&height>0&&Math.abs((width/height)/ratio-1)<=.01;});
  if(!matching)throw Error('This model cannot keep the Base photo crop. Choose a model with Auto aspect ratio.');
  $('ratio').value=matching;imageRatioExplicit=true;
}
function settings(){if(tool==='upscale')return isFalUpscale()?{type:'image',mode:'upscale',upscaleEngine,scale:Number($('upscale-scale').value),...(upscaleEngine==='topaz-precision'?{topazModel:$('upscale-topaz-model').value}:upscaleEngine==='topaz-wonder'?{topazModel:'Wonder 3.5'}:{}),prompt:'',resolution:$('upscale-scale').value+'x',aspectRatio:'source',outputFormat:$('output-format').value,referenceRoles:[]}:{type:'image',mode:'upscale',upscaleEngine:'spicy',prompt:'',resolution:$('resolution').value,aspectRatio:'auto',outputFormat:$('output-format').value,referenceRoles:[]};if(isSoul2()){const mood=moodUI.enrich($('prompt').value.trim(),imageMoodOptions());return {type:'image',provider:'higgsfield',engine:'soulpro',soulProModel:'soul2',mode:'identity-edit',prompt:mood.prompt,...mood.metadata,...hf.parameters(),seed:$('soul-pro-seed').value,aspectRatio:$('hf-bar-ratio').value,outputFormat:'png',referenceRoles:[]};}if(tool==='image'&&imageEngine==='soulpro')return {type:'image',provider:'fal',engine:'soulpro',mode:'identity-edit',soulProModel,soulProQuality,prompt:$('prompt').value.trim(),sourceWidth,sourceHeight,seed:$('soul-pro-seed').value,resolution:'source',aspectRatio:'source',outputFormat:'png',referenceRoles:[]};if(tool==='image'&&imageEngine==='fal')return {type:'image',provider:'fal',engine:'fal',mode:'controlled-pose',prompt:$('prompt').value.trim(),resolution:'1k',aspectRatio:$('ratio').value,outputFormat:'png',poseStrength:Number($('pose-strength').value),identityStrength:Number($('identity-strength').value),seed:$('controlled-pose-seed').value,referenceRoles:referenceRoles()};if(tool==='image'){const mood=imageMood();const base={type:'image',engine:imageEngine,processing:imageProcessing,referenceMode:imageEngine==='zspicy'?'base':imageReferenceMode,mode:'image',prompt:mood.prompt,...mood.metadata,...(usesReferenceGuidance()?{customerPrompt:$('prompt').value}:{}),...(mood.metadata?.moodId?{moodOriginalPrompt:$('prompt').value.trim()}:{}),resolution:imageEngine==='soul'?'native':$('resolution').value,aspectRatio:$('ratio').value,outputFormat:['gptimage','seedream55','seedream','seedreamlite','flash','kling','qwen3','krea3','zspicy'].includes(imageEngine)?'png':$('output-format').value,referenceRoles:['soul','zspicy'].includes(imageEngine)?[]:referenceRoles(),exactPrompt:$('composer-exact-prompt').checked===true,...(reviewedReplacement()?{replacement:reviewedReplacement(),outputFormat:'png'}: {})};return imageEngine==='soul'?{...base,provider:soul.isKrea()?'fal':'spicy',trainer:soul.isKrea()?'krea2':'qwen2512',characterId:soul.selectedId(),identityStrength:soul.strength(),...(isReinterpret()?{...soul.reinterpretSettings(),resolution:$('resolution').value,aspectRatio:'source'}:{})}:base;}return {type:'video',engine,mode,...(mode==='transform'?{transformType:'replace-character'}:{}),...(mode==='transform'?{provider:'spicy'}:mode==='extend'?{provider:'spicy'}:{}),referenceVideos:['reference','extend','transform'].includes(mode)?mediaRefs.labels('video'):[],referenceAudio:mode==='reference'?mediaRefs.labels('audio'):[],prompt:mode==='transform'?($('prompt').value.trim()||'Replace the person in the source video using the attached character identity. Preserve the original motion, setting and camera.'): $('prompt').value.trim(),duration:mode==='transform'?Math.max(4,Math.min(30,Math.round(mediaRefs.firstVideo()?.seconds||5))):Number($('duration').value),resolution:$('resolution').value,aspectRatio:['extend','transform'].includes(mode)?'auto':$('ratio').value,seed:['extend','transform'].includes(mode)||engine==='kling3'?null:$('seed').value,audio:$('audio').checked,cameraFixed:engine==='seedance15'&&$('video-camera-lock').checked,referenceRoles:engine==='magi2'&&mode!=='reference'?[]:referenceRoles(),referencePixels:engine==='h3maxfal'?references.map(r=>r.width*r.height):[]};}
function hasInput(){if(tool==='video'&&mode==='extend')return mediaRefs.labels('video').length===1&&!!$('prompt').value.trim();if(tool==='video'&&mode==='transform')return mediaRefs.labels('video').length===1&&references.length>=1;if(tool==='upscale')return !!file;if(tool==='image'&&imageEngine==='soulpro')return isSoul2()?hf.ready()&&(!!file||!!$('prompt').value.trim()):!!file&&soulProIdentity.configured;if(tool==='image'&&imageEngine==='fal'){const roles=referenceRoles(),poses=roles.filter(r=>r.role==='pose').length,identities=roles.filter(r=>r.role==='identity').length;return !!$('prompt').value.trim()&&references.length>=2&&references.length<=5&&poses===1&&identities>=1&&identities<=4&&poses+identities===references.length;}if(tool==='image'&&imageEngine==='soul')return isReinterpret()?soul.reinterpretReady()&&!!file:soul.ready()&&!!$('prompt').value.trim();if(tool==='image'&&imageEngine==='zspicy')return !!$('prompt').value.trim();if(usesReferenceGuidance())return !imageGuidance().error&&(!!effectiveImagePrompt()||references.length>0);return tool==='image'||mode==='text'?(tool==='image'?!!effectiveImagePrompt():!!$('prompt').value.trim()):mode==='start'?!!file:references.length>0||(['seedance','magi2'].includes(engine)&&mediaRefs.count()>0);}
function syncVideoFrameCards(){
  for(const [id,buttonId,url] of [['video-start-thumb','remove-start-frame',sourceUrl],['video-end-thumb','remove-end-frame',lastUrl]]){
    const img=$(id),button=$(buttonId);
    if(!img)continue;
    img.hidden=!url;
    img.parentElement.classList.toggle('has-frame',!!url);
    if(url&&img.getAttribute('src')!==url)img.src=url;
    else if(!url)img.removeAttribute('src');
    // One actual picker label, never a second CSS-generated action.
    const label=img.parentElement.querySelector('.video-frame-label');
    if(label)label.textContent=url?'Replace image':'Choose image';
    if(button){button.hidden=!url||tool!=='video';button.disabled=busy||!owner;}
  }
}
// Delete only the selected frame. Preserve the other frame, prompt, settings
// and saved history; Clear remains the separate full-editor reset.
function removeVideoFrame(which){
  if(tool!=='video'||!owner||busy)return;
  if(which==='start'){
    if(!file)return;
    ++imageRevision;release(sourceUrl);
    file=null;sourceId=null;sourceUrl=null;
    sourceWidth=0;sourceHeight=0;sourcePixels=0;
    $('image').value='';
    $('filemeta').textContent=sourceHelp();
    videoStartFrameHandoff=false;
  }else if(which==='end'){
    if(!lastFile)return;
    release(lastUrl);lastFile=null;lastSourceId=null;lastUrl=null;
    $('last-image').value='';
    $('last-filemeta').textContent='Leave empty for an open ending.';
  }else return;
  currentQuote=null;
  if($('quote-dialog').open)$('quote-dialog').close();
  resetPreview();update();
}
function currentImageSubmissionKey(selected=null,count=null){
  if(tool!=='image')return '';
  const frozen=selected||settings();
  const sourceMode=imageEngine==='soulpro'||isReinterpret();
  const imageSources=sourceMode?[sourceUrl||sourceId||'']:imageInputReferences().map(r=>r.url||r.id||'');
  return JSON.stringify([frozen,imageSources,count??(Number($('image-count').value)||1)]);
}
function imageCreditQuoteSnapshot(){
  if(!customerMode||!owner||!customerGenerationReady||customerCreditBalance<=0||tool!=='image'||fashionActive||busy||imageSubmissionPending||!hasInput()||soulNightFlashUnavailable())return null;
  const selected=structuredClone(settings());
  const count=Math.max(1,Math.min(imageEngine==='gemini'&&imageProcessing==='batch'?20:4,Number($('image-count').value)||1));
  const sourceMode=imageEngine==='soulpro'||isReinterpret();
  const chosen=sourceMode?(file?[{file,id:sourceId,url:sourceUrl,width:sourceWidth,height:sourceHeight}]:[]):
    imageEngine==='soul'?[]:imageInputReferences().map(ref=>({file:ref.file,id:ref.id,url:ref.url,width:ref.width,height:ref.height,ref}));
  const key=customerImagePriceKey({
    sessionEpoch:epoch,settings:selected,count,images:sourceMode?[]:chosen,
    source:sourceMode&&file?{file,url:sourceUrl,width:sourceWidth,height:sourceHeight}:null
  });
  return {key,settings:selected,count,chosen,sourceMode,provider:currentProvider(),
    disableAutoMoodReferences:shouldOmitAutomaticMoodReferencesForInspiration(inspirationMoodId,selected.moodId)};
}
function customerImageProviderReady(){
  const provider=currentProvider();
  return provider==='higgsfield'?!!config.higgsfieldEnabled:
    provider==='gemini'?!!config.geminiEnabled:
    provider==='fal'?!!config.falEnabled:
    !!config.enabled;
}
async function fetchCustomerImagePrice(s,check){
  const {provider,count,chosen,sourceMode}=s;
  let selected=s.settings;
  if(provider==='spicy'||provider==='higgsfield'){
    const originals=[];
    for(const item of chosen){
      check();
      let id=item.id;
      if(!id){
        id=await uploadAsset(item.file);check();
        if(item.ref&&references.includes(item.ref)&&item.ref.file===item.file)item.ref.id=id;
        if(sourceMode&&file===item.file)sourceId=id;
      }
      originals.push({id,file:item.file,width:item.width,height:item.height});
    }
    check();
    const curated=s.disableAutoMoodReferences
      ?{settings:selected,references:[]}
      :await moodReferences.prepare(selected,{sessionKey:epoch,check});
    selected=curated.settings;originals.push(...curated.references);
    let inputs={sourceId:sourceMode?originals[0]?.id||null:null,lastSourceId:null,
      referenceSourceIds:sourceMode?[]:originals.map(item=>item.id)};
    if(provider==='spicy'){
      inputs=await prepareQuoteInputs(inputs,{originals,engine:selected.engine,onProgress:s.onProgress,detached:!!s.onProgress,viewerReplacement:s.viewerReplacement===true,checkCurrent:check});check();
      if(!inputs)throw new Error('Price checking was cancelled. Nothing was charged.');
      s.onProgress?.('Checking price','Images ready; requesting the confirmed price. No generation submitted.');
      const reply=await api('/api/quotes',{method:'POST',
        body:{...inputs,settings:selected,...(count>1?{count}:{})}});
      check();
      const priced=pricedBoundQuotes(reply,count,'SpicyAPI');
      if(priced.quotes.some(q=>q.settings?.engine!==selected.engine||q.settings?.type!=='image'||q.settings?.resolution!==selected.resolution))
        throw new Error('Provider priced a different image model.');
      return {...priced,provider,inputs};
    }
    const quotes=[];
    for(let i=0;i<count;i++){
      check();
      const quote=await api('/api/higgsfield/quote',{method:'POST',body:{...inputs,settings:selected}});
      check();
      if(quote.settings?.characterId!==selected.characterId||quote.sourceId!==inputs.sourceId||!soulNightFlashQuoteMatches(selected,quote.settings))
        throw new Error('The PV Still price does not match the selected character or photograph.');
      quotes.push(quote);
    }
    const priced=pricedBoundQuotes({quotes},count,'Higgsfield');
    return {...priced,provider,inputs};
  }
  const priced=await api('/api/customer/image-price',{
    method:'POST',body:{settings:selected,count}
  });
  check();
  if(priced?.kind!=='server-estimate'||priced.source!=='backend-model-rate'||
     priced.count!==count||!Number.isSafeInteger(priced.credits)||priced.credits<1)
    throw new Error('PV Lab could not verify this model price.');
  return {...priced,provider};
}
function applyCustomerImagePriceToGenerate(){
  if(!customerMode||tool!=='image'||fashionActive){
    customerImagePricing?.sync(false);return;
  }
  // The customer's first Generate click may be waiting on its live bound quote.
  // Do not cancel that exact quote while the one-click intent is pending.
  if(customerPriceIntentPending)return;
  const button=$('generate');
  if(!customerGenerationReady){
    customerImagePricing?.sync(false);
    delete button.dataset.credits;
    // A genuine signed-in customer may prepare a prompt and local photographs
    // while complimentary generation is paused. Generate opens pricing, never
    // submits a disabled job, without creating any account privileges.
    const showPlans=customerTrialGenerationPaused&&customerBillingReady&&
      window.__PV_LAB_NATIVE__!==1&&hasInput()&&!busy&&!imageSubmissionPending;
    button.disabled=!showPlans;
    button.textContent='Generate';
    button.title=showPlans
      ?'Choose credits to start creating. Your prompt and photographs will be preserved.'
      :customerTrialGenerationPaused?'Choose credits when you are ready to create.'
      :'Customer generation and checkout are not enabled yet.';
    return;
  }
  if(busy||imageSubmissionPending||!hasInput()||button.disabled||!customerImageProviderReady()){
    customerImagePricing?.sync(false);return;
  }
  delete button.dataset.credits;
  const quote=customerImagePricing?.sync(true);
  if(quote?.status==='ready'){
    const estimated=quote.kind==='server-estimate';
    button.textContent='Generate';
    button.dataset.credits=(estimated?'~':'')+quote.credits.toLocaleString()+' credits';
    button.title=estimated?'Backend-calculated estimate. The server validates the cost again before submission.':
      'Live, bound provider quote. The amount updates with your selections.';
  }else if(quote?.status==='error'){
    button.textContent='Generate';
    button.title=(quote.message||'Could not check price. No generation was submitted.')+' Click Generate to retry the quote.';
  }else if(quote?.status==='checking'){
    button.textContent='Generate';
    // A live quote still has to arrive before any paid submission, but it
    // must not block the button. A click will reuse/await that exact quote.
    button.title='Ready to generate. The verified credit price is being confirmed before submission.';
  }
}

// Choosing a model prepares a local draft; only generation uses spending eligibility.
function videoSelectionEngines(){
  return customerMode&&!customerGenerationReady
    ?config.videoPreparationEngines||config.videoEngines||[]
    :config.videoEngines||[];
}
function customerVideoAccess(){
  if(customerVideoProfile.accountClosed)return {label:'Account closed',message:'This account is closed. Contact PV LAB support for account or billing help.'};
  if(customerVideoProfile.billingReview)return {label:'Generation paused',message:'A refund or dispute is under review. Contact PV LAB support; your saved work remains available.'};
  if(customerTrialGenerationPaused&&customerBillingReady)return {pricing:true,label:'Generate',message:''};
  if(customerVideoProfile.promotionReview)return {label:'Generation paused',message:'Free generation is unavailable for this account. Contact PV LAB support for a review; your saved work remains available.'};
  return {label:'Video temporarily unavailable',message:'Video generation is currently unavailable for this account. Your prompt and photographs stay in place. Contact PV LAB support for help.'};
}
// Seedance Extend appends to a source video. Reference mode takes images + video
// as guidance for a NEW shot, not an extension. Never silently drop attachments.
function seedanceExtendHasExtraPhotos(){
  return tool==='video'&&engine==='seedance'&&mode==='extend'&&references.length>0;
}
function seedanceExtendReferencesBlocked(){
  return seedanceExtendHasExtraPhotos();
}
function seedanceExtendQuoteMatches(q,selected){
  return selected.provider==='spicy'&&q.settings?.provider==='spicy'&&q.provider==='SpicyAPI';
}
function syncSeedanceExtendReferenceHelp(){
  const conflict=seedanceExtendReferencesBlocked();
  $('extend-help-description').textContent=conflict
    ?'SpicyAPI Extend accepts only the source video, not extra character photos. Remove photos to continue this clip, or choose Reference set for a new shot with your references. Nothing submitted or charged.'
    :'SpicyAPI Extend continues your source video. Describe what happens next. Character photos are supported in Reference set for a new shot, not in Extend.';
  $('extend-reference-switch').hidden=!conflict;
  $('extend-reference-switch').disabled=busy;
}
// Photos attached to Video must finish their private upload before price review.
// Avoid making Generate appear ready while it is still waiting for source files.
function videoReferenceUploadsPending(){
  return tool==='video'&&['reference','transform','extend'].includes(mode)&&
    (!customerMode||customerGenerationReady&&customerCreditBalance>0)&&
    references.some(ref=>!ref.id);
}
function applyVideoUploadReadyGate(){
  if(!videoReferenceUploadsPending())return;
  const failed=references.some(ref=>!ref.id&&videoReferenceUploads.status(ref).state==='error');
  const button=$('generate');
  button.disabled=true;
  button.textContent=failed?'Retry reference upload':'Uploading references…';
  delete button.dataset.credits;
  button.classList.remove('has-video-credit-cost');
  button.removeAttribute('aria-label');
  button.title=failed
    ?'Use Retry upload on the failed reference. No video was generated or charged.'
    :'Your reference photos are uploading privately. Generate will become available after the upload completes.';
}
// Preview an actual server quote, never derive retail credits in the browser.
function videoCreditSnapshot(){
  if(seedanceExtendReferencesBlocked()||videoReferenceUploadsPending())return null;
  if(!owner||tool!=='video'||fashionActive||$('quote-dialog').open||!hasInput()||(!settings().prompt&&!(engine==='magi2'&&mode==='start'))||
     customerMode&&(!customerGenerationReady||customerCreditBalance<=0))return null;
  const selected=structuredClone(settings());
  const provider=currentProvider();
  if(!(provider==='higgsfield'?config.higgsfieldEnabled:provider==='fal'?config.falEnabled:config.enabled))return null;
  return {key:JSON.stringify([epoch,selected,sourceUrl,lastUrl,references.map(r=>r.url),mediaRefs.identity()]),settings:selected};
}
async function fetchVideoCreditPrice(snapshot,check){
  check();
  const originals=await ensureInputs();check();
  const inputs=await prepareQuoteInputs(originals);check();
  const q=await api('/api/quotes',{method:'POST',body:{...inputs,settings:snapshot.settings}});check();
  if(snapshot.settings.engine==='seedance'&&snapshot.settings.mode==='extend'&&!seedanceExtendQuoteMatches(q,snapshot.settings))
    throw new Error('Seedance Extend quote does not match the selected provider. Nothing generated or charged.');
  return videoCreditPreview(q,snapshot.settings);
}
function applyVideoCreditPrice(){
  const button=$('generate');
  if(tool!=='video'){
    videoPricing?.reset();
    if(button.dataset.videoCreditPreview){delete button.dataset.credits;delete button.dataset.videoCreditPreview;button.classList.remove('has-video-credit-cost');button.removeAttribute('aria-label');button.title='';}
    return;
  }
  button.dataset.videoCreditPreview='true';
  delete button.dataset.credits;
  button.classList.remove('has-video-credit-cost');
  if(busy)return;
  const price=videoPricing?.sync(!!videoCreditSnapshot());
  if(price?.status==='ready'){
    const amount=(price.estimated?'~':'')+price.credits.toLocaleString()+' credits';
    button.dataset.credits=amount;
    button.classList.add('has-video-credit-cost');
    button.setAttribute('aria-label','Generate · '+amount);
    button.title=price.estimated?'Server estimate. Review the final credit price before confirming.':'Verified credit price. No credits used until you confirm.';
  }else{
    button.removeAttribute('aria-label');
    if(price?.status==='checking')button.title='Checking credit cost. No generation submitted.';
    else if(price?.status==='error')button.title='Price unavailable. Generate will check again before confirmation.';
  }
}
function missingVideoInputAction(){
  return videoInputAction({video:tool==='video',allowed:owner&&(!customerMode||customerGenerationReady&&customerCreditBalance>0),
    busy,hasPrompt:!!$('prompt').value.trim(),hasInput:hasInput(),hasSourceVideo:mediaRefs.labels('video').length===1,mode});
}
function applyVideoInputAction(){
  const action=missingVideoInputAction(),button=$('generate');
  const previousAction=button.classList.contains('is-input-action');
  button.classList.toggle('is-input-action',!!action);
  if(!action){
    if(previousAction&&tool==='video'&&mode==='transform'){
      button.removeAttribute('aria-label');
      button.removeAttribute('title');
    }
    return;
  }
  button.textContent=action.label;button.disabled=false;
  button.setAttribute('aria-label',action.label);
  button.title='Attach the required media, or choose Text to generate from a prompt alone.';
}
function applyCustomerVideoAccess(){
  $('generation-help').style.display='';
  if(!customerMode||tool!=='video')return;
  const button=$('generate');
  // Provider setup belongs to the owner, never to a retail customer.
  if(customerGenerationReady){button.textContent='Generate';button.title='';return;}
  const access=customerVideoAccess();
  button.textContent=access.label;button.title=access.message;
  if(!access.pricing)button.disabled=true;
  $('generation-help').textContent=access.message;
  $('generation-help').style.display=access.message?'block':'none';
}
function syncUpscaleSourceChip(){
  if(tool!=='upscale')return;
  const thumb=$('pv-upscale-source-thumb');
  if(!thumb)return;
  const ready=!!file&&!!sourceUrl;
  thumb.hidden=!ready;
  if(ready){
    if(thumb.getAttribute('src')!==sourceUrl)thumb.src=sourceUrl;
    thumb.dataset.filename=file.name||'Original image';
    thumb.dataset.dimensions=sourceWidth&&sourceHeight?sourceWidth+' × '+sourceHeight:'';
  }else{
    thumb.removeAttribute('src');
    delete thumb.dataset.filename;delete thumb.dataset.dimensions;
  }
  $('app').classList.toggle('pv-upscale-source-ready',ready&&videoUpscaler?.mode()!=='video');
}
function update(){syncReferenceRemovalState();syncVideoFrameCards();syncSeedanceExtendReferenceHelp();mediaRefs.syncBillable();syncUpscaleSourceChip();$('app').classList.toggle('extension-loaded',tool==='video'&&mode==='extend'&&mediaRefs.labels('video').length>0);if(tool==='video'&&['extend','transform'].includes(mode))$('video-ref-count').textContent=mediaRefs.labels('video').length+' / 1';$('save').textContent=tool==='video'?'Save draft':tool==='upscale'?'Save upscale draft':'Save draft';$('clear').textContent=tool==='image'?'Reset editor':'Clear';if($('soul-base-preview')){$('soul-base-preview').hidden=!sourceUrl;if(sourceUrl)$('soul-base-preview').src=sourceUrl;else $('soul-base-preview').removeAttribute('src');$('soul-base-name').textContent=file?.name||'';}const current=settings(),p=resultSettings||current,ratio=p.aspectRatio==='auto'?(p.mode==='reference'?'adaptive':'source ratio'):p.aspectRatio,imageName=p.mode==='upscale'?'Upscale':imageModelLabel(p),resolution=p.resolution==='native'?'native':String(p.resolution||'').toUpperCase();$('settings-summary').textContent=p.mode==='upscale'?upscaleName(p)+' / '+upscaleSize(p)+' / source ratio':p.type==='image'?imageName+' / '+resolution+' / '+ratio:`${videoLabel(p)} / ${p.duration}s / ${p.resolution} / ${ratio}`;$('save').disabled=!owner||!hasInput()||busy||seedanceExtendReferencesBlocked();$('clear').disabled=(!file&&!lastFile&&!references.length&&!mediaRefs.count()&&!resultUrl&&!$('prompt').value.trim()&&!(tool==='video'&&selectedVideoJob))||busy;const provider=currentProvider(),ready=provider==='openrouter'?config.openrouterEnabled:provider==='higgsfield'?config.higgsfieldEnabled:provider==='gemini'?config.geminiEnabled:provider==='fal'?config.falEnabled:config.enabled,soulBlocked=tool==='image'&&imageEngine==='soul'&&(!config.soulTrainingEnabled||!soul.ready()||(isReinterpret()&&!soul.reinterpretReady()));$('generate').disabled=!owner||seedanceExtendReferencesBlocked()||(tool==='video'&&mode==='transform'&&customerMode&&!config.videoTransformCustomerEnabled)||!hasInput()||(tool!=='upscale'&&!isReinterpret()&&imageEngine!=='soulpro'&&!current.prompt&&!(tool==='video'&&engine==='magi2'&&mode==='start')&&!(usesReferenceGuidance()&&references.length>0))||busy||imageSubmissionPending||customerPriceIntentPending||(tool==='image'&&fastImageHandoff.has(currentImageSubmissionKey()))||submissionBlocked()||soulBlocked||soulNightFlashUnavailable()||(tool==='image'&&moodUI.invalid(...imageMoodArguments()))||(tool==='upscale'&&((!isFalUpscale()&&upscaleQuoteNeedsCheck)||upscaleManualReviewRequired));$('generate').textContent=ready?(tool==='image'?'Generate':tool==='upscale'?'Upscale':'Generate'):(provider==='openrouter'?'Connect OpenRouter':provider==='higgsfield'?'Higgsfield API not connected':provider==='gemini'?'Gemini API not connected':provider==='fal'?'FAL API not connected':'Connect generation provider');$('generation-help').textContent=tool==='image'&&imageEngine==='qwen3'?'Qwen Image 3.0 · text or up to 3 image references · 2K by default. SpicyAPI returns a bound quote including references.':tool==='image'&&imageEngine==='zspicy'?'Z-Image Spicy · text-to-image only · up to 1536 pixels per side. A bound SpicyAPI quote appears before generation.':tool==='image'&&imageEngine==='seedreamlite'?'Seedream 5 Lite · 2K · up to 10 photo references · live SpicyAPI quote.':tool==='image'&&imageEngine==='flash'?'Seedream Flash · $0.018 estimated per image · OpenRouter. '+(config.openrouterEnabled?'':'Add OPENROUTER_API_KEY in the Worker secrets to connect. '):tool==='image'&&imageEngine==='kling'?'Kling V3 · $0.028 estimated per image · FAL. Text or one base image; 1K / 2K.':isSoul2()?'PV Still accepts an optional base photo and an optional trained character. '+(hf.current()?'Selected character: '+hf.current().name+'. ':'')+(customerMode?'Generate uses the verified credit total for your selection.':'Generate checks the live price against your spending limit.'):tool==='image'&&imageEngine==='soulpro'?(soulProIdentity.configured?(soulProModel==='ideogram45'?'One base image only. Nina identity loads automatically. Ideogram Precise keeps edit_precision=high; selected quality estimate: '+({very_low:'$0.008',low:'$0.03',medium:'$0.06',high:'$0.22'}[soulProQuality]||'$0.06')+' per image.':'One base image only. Nina identity loads automatically. Kontext Max uses the base plus up to 3 identity refs because its total image limit is 4. Estimate: $0.08 per image.'):'Set Nina identity once, then every Soul Pro render needs only one base image.'):tool==='image'&&imageEngine==='fal'?'Controlled Pose uses FAL DWPose + FLUX EasyControl. One Pose role and 1–4 Identity roles are required. Preview Pose is a small separate fal.ai compute charge.':tool==='image'&&imageEngine==='soul'?(isReinterpret()?'One base photograph and a separately trained Soul identity. High fidelity may keep the original face; lower it for more change. The live provider quote controls the charge.':'PV Soul Text uses your trained Qwen Image 2512 identity. The live provider quote is authoritative.'):tool==='image'&&imageEngine==='gemini'?(imageProcessing==='batch'?'Batch uses the same Nano Banana Pro model at 50% of standard API price. It runs asynchronously and can take minutes or hours; Google targets completion within 24 hours.':'Normal sends Nano Banana Pro immediately. 1K/2K are estimated at $0.134 per image and 4K at $0.24; Google billing is authoritative.'):(tool==='image'?'Generate starts one paid image at the live provider price, within your daily spending limit. No price-review popup.':tool==='upscale'?'Upscale starts one paid upscaling job. You can check its live price above first; there is no extra price-review popup.':'A live quote appears before any paid video.')+' Some providers may charge content refusals; check the model billing terms. Final settlement is authoritative. Inputs over 10 MiB need a working copy; the Lab prepares it automatically and keeps the original. Saving a draft does not generate or charge.';for(const el of document.querySelectorAll('.controls input,.controls select,.controls textarea,.mode-tab,.tool-tab'))el.disabled=busy;updateReferenceGuidance();updateUpscaleModel();updateUpscalePrice();applyCustomerVideoAccess();applyVideoCreditPrice();applyVideoInputAction();applyVideoUploadReadyGate();applyCustomerImagePriceToGenerate();syncImageComposer();videoModelPicker.sync();frameMaker?.sync();videoUpscaler?.sync();syncUpscaleQueueBlock();}
function options(id,values,value){$(id).replaceChildren(...values.map(v=>new Option(v==='auto'?'Follow reference':v==='source'?'Source':v.toUpperCase(),v)));$(id).value=value;}
function syncDefaultRatio(force=false){
  const select=$('ratio'),values=[...select.options].map(o=>o.value);
  if(tool==='upscale'||(tool==='image'&&(imageEngine==='soulpro'||isReinterpret())))return;
  if(force)imageRatioExplicit=false;
  const ref=referencesOnly()||tool==='image'&&imageEngine==='zspicy'?null:references.find(r=>r.role==='base')||references.find(r=>r.role==='pose')||references[0];
  const source=referencesOnly()||tool==='image'&&imageEngine==='zspicy'?null:tool==='image'&&imageEngine==='soul'?null:tool==='video'&&mode==='text'?null:
    tool==='video'&&mode==='start'?(file?{width:sourceWidth,height:sourceHeight}:null):ref||((tool==='image'&&file)?{width:sourceWidth,height:sourceHeight}:null);
  const key=[tool,imageEngine,imageReferenceMode,mode,source?.width||0,source?.height||0,ref?.url||sourceUrl||'',values.join(',')].join(':');
  if(!force&&key===ratioSourceKey)return;
  ratioSourceKey=key;
  select.value=imageAutoRatio({values,reference:source,explicit:tool==='image'&&imageRatioExplicit&&!force,current:select.value,defaultRatio:'16:9',resolveSourceRatio:tool==='image'});
}

function setFashionActive(active){
  if(fashionActive===active)return;
  fashionActive=active;
  $('app').classList.toggle('fashion-studio-active',active);
  $('fashion-studio').hidden=!active;
  for(const name of ['image','video','upscale','fashion']){
    const selected=active?name==='fashion':!retouchActive&&name===tool;
    $('tool-'+name).classList.toggle('active',selected);
    $('tool-'+name).setAttribute('aria-pressed',String(selected));
  }
  syncImageStudioMode();syncVideoStudioMode();syncStudioNav();
}
async function openFashionStudio({preview=false}={}){
  if(!owner&&!preview)return;
  if(busy)return;
  if(retouchActive)leaveRetouch();
  ++previewRevision;syncStudioRoute('fashion');
  assetLibrary?.close();
  if($('soul-pro-identity-dialog').open)$('soul-pro-identity-dialog').close();
  $('video').pause();
  setFashionActive(true);
  const host=$('fashion-studio');
  const sessionClient={
    get session(){return owner?clerk?.session:null;},
    get isSignedIn(){return owner&&!!clerk?.session;},
    openSignIn:()=>window.dispatchEvent(new Event('pv-studio-auth-required'))
  };
  try{
    if(!fashionMount){
      host.setAttribute('aria-busy','true');
      fashionMount=import('./fashion-studio.js?v=20261105-approved-empty2&publicPreview=20261023-1&firstReady=20261015-1&singleFooter=20261015-1&creditCurrency=20261024v1&publicLabels=20261026&fashionPrice=20261026-inline1&fashionDeck=20261028-runway1&fashionArt=20261031-approved1&hoverLooks=20261031-1&looksFluid=20261031-2&singleLookTitle=20261031-3&fashionFocus=20261031-4&stability=20261204-1')
        .then(({mountFashionStudio})=>mountFashionStudio(host,{sessionClient,onNavigate:navigateStudioTool,publicPreview:()=>!owner&&$('app').hasAttribute('data-guest-preview')}))
        .then(controller=>{fashionController=controller;return controller;})
        .catch(error=>{fashionMount=null;throw error;});
    }
    const controller=await fashionMount;
    if(!owner)controller.lock();else await controller.sync();
  }catch(error){
    notify(error.message,true);
    if(!host.shadowRoot){
      const retry=document.createElement('button');retry.type='button';retry.textContent='Retry loading Fashion';
      retry.onclick=()=>void openFashionStudio();host.replaceChildren(retry);
    }
  }finally{host.setAttribute('aria-busy','false');}
}

function setTool(value){
  if(value==='retouch'){void openRetouch({autofill:true});return;}
  // Retouch keeps the Image composer mounted. Do not reset its settings on return.
  if(value==='image'&&retouchActive&&tool==='image'){
    leaveRetouch();syncStudioRoute('image');syncStudioNav();return;
  }
  if(retouchActive)leaveRetouch();
  if(value==='fashion'){void openFashionStudio();return;}
  if(value==='assets'){void viewMedia(()=>assetLibrary.open());return;}
  setFashionActive(false);
  const nextTool=['image','video','upscale'].includes(value)?value:'image';
  const galleryChanged=nextTool!==tool||!!assetLibrary?.active();
  assetLibrary?.close();
  if($('soul-pro-identity-dialog').open)$('soul-pro-identity-dialog').close();
  const toolChanged=tool!==nextTool;
  // Restore the Seedream source before switching away from PV Still.
  if(pvStillSourceBeforeHandoff&&
     (nextTool!=='image'||imageEngine!=='soulpro'||soulProModel!=='soul2'))
    restorePvStillSource();
  if(toolChanged){
    if(nextTool==='video')videoHistoryAutoSuppressed=false;
    toolPromptDrafts.switch(tool,nextTool,$('prompt'));
    // The Image deck has its own visible textarea mirrored to #prompt.
    // Refresh it even if it retained focus during programmatic navigation.
    if(nextTool==='image')$('image-composer-prompt').value=$('prompt').value;
    swapToolReferences(nextTool);
    swapToolSource(nextTool);
    if(tool==='upscale'||nextTool==='upscale')clearUpscalePrice();
  }
  if(effectViewOpen){effectViewOpen=false;updateEffectUrl(false);}
  if(nextTool!=='video')activeVideoEffect=null;
  tool=nextTool;
  if(isSoul2())borrowPvStillSource();
  syncStudioRoute(tool);const image=tool==='image',upscale=tool==='upscale',video=tool==='video';
  // Seedance Create begins in a reference-friendly editor. Explicit opening-image
  // handoffs and subsequent choices retain their original provider mode.
  if(video&&!initialVideoEntryConfigured){initialVideoEntryConfigured=true;if(engine==='seedance'&&mode==='start'&&!file)mode='reference';}
  $('app').classList.toggle('upscale-studio-active',upscale);
  if(toolChanged){$('notice').textContent='';$('notice').classList.remove('error');}
  syncNoticePlacement();
  for(const name of ['image','video','upscale']){$('tool-'+name).classList.toggle('active',tool===name);$('tool-'+name).setAttribute('aria-pressed',String(tool===name));}$('soul-launch').hidden=!image;
  $('video-modes').hidden=!video;$('duration-control').hidden=!video||mode==='transform';$('image-model-control').hidden=!image;$('engine-name').hidden=image;$('image-processing-control').hidden=!image||imageEngine!=='gemini';$('soul-pro-settings').hidden=!image||imageEngine!=='soulpro';$('controlled-pose-settings').hidden=!image||imageEngine!=='fal';$('image-count-control').hidden=!image||imageEngine==='fal'||imageEngine==='soulpro'&&!isSoul2()||imageEngine==='soul'&&soul.isKrea();$('video-utilities').hidden=!video;$('format-control').hidden=video||(image&&['gptimage','seedream55','seedream','seedreamlite','flash','kling','qwen3','krea3','zspicy','gemini','gemini21','fal','soulpro'].includes(imageEngine));$('soul-controls').hidden=!image||imageEngine!=='soul';
  $('start-mode').hidden=(image&&imageEngine!=='soulpro')||video&&mode!=='start';$('reference-mode').hidden=upscale||video&&mode!=='reference'||image&&['soul','soulpro','zspicy'].includes(imageEngine);
  $('last-upload').hidden=upscale||image&&imageEngine==='soulpro';$('start-label').textContent=upscale?'Image to upscale':image&&imageEngine==='soulpro'?'Base image':'Start frame';
  $('upscale-info').hidden=!upscale;$('prompt').hidden=upscale;$('prompt-label').hidden=upscale;$('resolution-control').hidden=image&&(imageEngine==='soul'&&!isReinterpret()||imageEngine==='fal'||imageEngine==='soulpro');$('ratio-control').hidden=upscale||image&&imageEngine==='soulpro';
  $('mode-heading').textContent=upscale?'03 / Image Upscale':isSoul2()?'02 / PV Still':image&&imageEngine==='soulpro'?'02 / PV Soul Pro · Nina Reinterpret':image?'02 / Text to Image + Reference Edit':'01 / Image to Video';
  $('engine-name').textContent=upscale?'BYTEDANCE SEEDVR2':image?(imageEngine==='gptimage'?'GPT IMAGE 2.6':imageEngine==='gemini21'?'NANO BANANA 2.1':imageEngine==='gemini'?'NANO BANANA PRO':imageEngine==='soulpro'?'PV SOUL PRO':imageEngine==='soul'?'PV SOUL':imageEngine==='fal'?'CONTROLLED POSE · FAL':imageEngine==='seedream55'?'SEEDREAM 5.5':imageEngine==='seedreamlite'?'SEEDREAM 5 LITE':imageEngine==='qwen3'?'QWEN IMAGE 3.0':imageEngine==='zspicy'?'Z-IMAGE SPICY':'SEEDREAM 5.0 PRO'):'WAN 3.0';
  $('prompt-label').textContent=image?'Image direction':'Motion direction';$('prompt').maxLength=image?(imageEngine==='seedreamlite'?3000:5000):6000;
  $('prompt').placeholder=image?(imageEngine==='zspicy'?'Describe an original image from words. This model does not accept photographs.':'Describe the image. Add references for identity, wardrobe, a room or an object, or start with text only.'):'One clear action, one camera move, light, atmosphere and sound.';
  options('resolution',upscale?['2k','4k','8k']:image?(imageEngine==='soulpro'?['source']:imageEngine==='fal'?['1k']:['gptimage','gemini','gemini21'].includes(imageEngine)?['1k','2k','4k']:imageEngine==='zspicy'?['1k','1.5k']:imageEngine==='seedream55'?['1k','1.5k','2k']:imageEngine==='seedreamlite'?['2k']:imageEngine==='soul'?(isReinterpret()?['1k','1.5k']:['native']):['1k','2k']):['480p','720p','1080p'],upscale?'4k':image?(imageEngine==='soulpro'?'source':imageEngine==='soul'?(isReinterpret()?'1.5k':'native'):imageEngine==='zspicy'?'1.5k':imageEngine==='seedream55'?'1.5k':['gptimage','fal','seedream','kling'].includes(imageEngine)?'1k':'2k'):engine==='seedance'?'720p':'1080p');
  if(upscale)for(const option of $('resolution').options)option.textContent=option.value.toUpperCase()+' · ~'+({'2k':4,'4k':17,'8k':67}[option.value])+' MP';
  options('output-format',upscale&&!isFalUpscale()?['png','jpeg','webp']:['png','jpeg'],'png');
  if(!file)$('filemeta').textContent=sourceHelp();
  options('ratio',image?(imageEngine==='soulpro'?['source']:['seedream55','qwen3','zspicy','seedreamlite','krea3'].includes(imageEngine)?['1:1','16:9','9:16','4:3','3:4','3:2','2:3','21:9']:['flash','kling'].includes(imageEngine)?['auto','16:9','9:16','1:1','4:3','3:4','3:2','2:3','21:9']:imageEngine==='fal'?['1:1','4:3','3:4','16:9','9:16','21:9']:imageEngine==='gptimage'?['1:1','16:9','9:16','4:3','3:4','3:2','2:3','21:9','9:21','2:1','1:2','3:1','1:3','5:4','4:5']:['gemini','gemini21'].includes(imageEngine)?['auto','1:1','2:3','3:2','3:4','4:3','4:5','5:4','9:16','16:9','21:9']:imageEngine==='soul'?(isReinterpret()?['source']:['1:1','16:9','9:16','4:3','3:4','3:2','2:3','21:9','9:21']):['auto','1:1','4:3','3:4','16:9','9:16','3:2','2:3','4:5','5:4','21:9','9:21','2:1','1:2','3:1','1:3']):['auto','16:9','9:16','1:1','4:3','3:4'],image&&imageEngine==='gptimage'?'1:1':image&&imageEngine==='soulpro'?'source':image&&imageEngine==='soul'?(isReinterpret()?'source':'1:1'):image&&imageEngine==='fal'?'3:4':image&&['seedream55','qwen3','zspicy','seedreamlite','krea3'].includes(imageEngine)?'16:9':'auto');
  if(image){const values=isSoul2()?[1,2]:(imageEngine==='fal'||imageEngine==='soulpro'||imageEngine==='soul'&&soul.isKrea())?[1]:imageEngine==='gemini'&&imageProcessing==='batch'?[1,2,4,10,20]:[1,2,3,4],selected=Math.min(Number($('image-count').value)||1,values.at(-1));$('image-count').replaceChildren(...values.map(n=>new Option(n+' image'+(n===1?'':'s'),String(n))));$('image-count').value=String(values.includes(selected)?selected:1);}
  if(isReinterpret()){$('prompt-label').textContent='Optional changes';$('prompt').placeholder='Optional changes: black shirt, wet hair, warmer bedside lamp…';$('prompt').maxLength=3000;}
  if(image&&imageEngine==='soulpro'){
    $('prompt-label').textContent='Optional changes';
    $('prompt').placeholder='Leave empty for identity transfer only. Or describe one deliberate change while preserving the source structure.';
    $('prompt').maxLength=3500;
    $('filemeta').textContent=file?$('filemeta').textContent:'Choose the exact source photograph. It controls pose, body, camera and scene.';
    $('soul-pro-identity-status').textContent=soulProIdentity.configured?'Saved Nina identity · '+soulProIdentity.count+' reference'+(soulProIdentity.count===1?'':'s'):'Nina identity not set yet';
    $('reference-mode').hidden=true;
  }else{
    const drop=$('reference-drop');drop.querySelector('span').textContent='Add identity, wardrobe or set references';drop.querySelector('small').textContent='Up to 10 images';
    $('reference-help').textContent='Reference numbers, filenames, roles and notes are added to your generation prompt. They guide the model; they do not guarantee identity matching.';
  }
  configureVideoControls();syncDefaultRatio(true);renderReferences();prewarmSeedreamDeck();resetPreview();refreshCanvasImport();update();syncImageStudioMode();syncVideoStudioMode();syncStudioNav();
  if(owner&&assetLibrary&&galleryChanged){setHistorySelectMode(false);void loadHistory().catch(e=>notify(e.message,true));}
  refreshEffectsView();
}

/* Floating Image Studio: one gallery, one real backend, no duplicate submissions.
   The composer mirrors the existing hidden advanced controls, which remain
   authoritative for pricing, authentication, model limits and provider calls. */
const imageStudio = $('image-studio');
const imageComposer = $('image-composer');
imageReplacement=createImageReplacement({host:$('app'),api,assetBlob,uploadAsset,notify,
  ensureReferences:()=>ensureReferences(),onChange:()=>{customerImagePricing?.reset();update();}});
const precisionEditor=createPrecisionEditor({host:$('app'),api,assetBlob,uploadAsset,notify,
  owner:()=>owner,customer:()=>!ownerAccount,falReady:()=>!!config.falEnabled&&(!customerMode||customerGenerationReady),magicReady:()=>!!config.falEnabled&&(!customerMode||customerGenerationReady),
  onExit:()=>{if(!imageViewerEditor.close())returnToImageFromRetouch();},
  onJob:job=>{surfaceHistoryJob(job);refreshHistorySoon();}});
const imageViewerEditor=createImageViewerEditor({editor:precisionEditor,onPrepare:stageViewerReplacement,onResult:job=>openVideo(job,{scroll:false,detail:true}),notify,
  getSavedReferences:async()=>{await loadPacks();return [...sceneLibrary.items(),...packs];},
  readReference:assetFile,renderReference:composerAssetPhoto,
  getReferenceLimit:()=>({qwen3:3,krea3:4,kling:1}[imageEngine]??10),account:()=>userId,session:()=>epoch});
// Retouch remains available as a standalone route. Contextual actions stay in the viewer.
let lastNativeStudioTab='';
function syncStudioNav(){
  const selected=retouchActive?'retouch':assetLibrary?.active()?'assets':fashionActive?'fashion':tool;
  for(const name of ['image','retouch','video','upscale','assets','fashion']){
    const tab=$('tool-'+name);if(!tab)continue;
    const active=selected===name;
    tab.classList.toggle('active',active);
    tab.setAttribute('aria-pressed',String(active));
  }
  // Native tab navigation is owned by the Expo shell. Notify it only after
  // its first destination command has resolved, avoiding a false Create flash.
  // This also keeps Back to Image in the Retouch workspace in sync.
  if(window.__PV_LAB_NATIVE__===1&&window.__pvNativeRouteResolved===true&&window.ReactNativeWebView){
    const nativeTab=selected==='assets'?'gallery':selected==='retouch'?'retouch':selected==='image'?'create':null;
    if(nativeTab&&nativeTab!==lastNativeStudioTab){
      lastNativeStudioTab=nativeTab;
      window.ReactNativeWebView.postMessage(JSON.stringify({type:'PV_LAB_TAB',tab:nativeTab}));
    }
  }
}
function imageBaseForRetouch(){
  if(tool!=='image')return null;
  if(imageEngine==='soulpro'||isReinterpret())return file?{file,id:sourceId}:null;
  if(referencesOnly())return null;
  const source=references.find(ref=>ref.role==='base')||references[0];
  return source?{file:source.file,id:source.id}:null;
}
function leaveRetouch(){
  if(!retouchActive&&!precisionEditor.isOpen())return;
  retouchActive=false;precisionEditor.close();
  history.scrollRestoration='auto';
  $('app').classList.remove('retouch-studio-active');
  syncImageStudioMode();syncVideoStudioMode();syncStudioNav();
}
async function openRetouch({file:chosenFile=null,id=null,autofill=false,push=true,allowBusy=false}={}){
  if(!owner||(busy&&!allowBusy))return;
  const from=studioRoute();
  // A Retouch visit is not a continuation of Image's old scroll position.
  // Suppress automatic browser restoration for this route and its image decode.
  history.scrollRestoration='manual';
  const selected=chosenFile?{file:chosenFile,id}:
    autofill&&!precisionEditor.hasBase()?imageBaseForRetouch():null;
  if($('image-lightbox').open)closeImageDetail();
  if($('soul-pro-identity-dialog').open)$('soul-pro-identity-dialog').close();
  setFashionActive(false);
  if(assetLibrary?.active())assetLibrary.close();
  retouchActive=true;
  $('app').classList.add('retouch-studio-active');
  $('precision-access-note').hidden=!customerMode;
  syncStudioRoute('retouch',{push:push&&from!=='retouch',retouchFrom:from});
  syncImageStudioMode();syncVideoStudioMode();syncStudioNav();
  // Reuse the exact File object and uploaded asset ID. Do not upload or bill here.
  try{await precisionEditor.open(selected||{});}
  catch(error){notify(error.message,true);}
}
function returnToImageFromRetouch(){
  if(!retouchActive)return;
  if(!owner){navigateStudioTool('image');return;}
  // A Retouch shortcut opened from Image has a genuine Image history entry.
  if(history.state?.pvLabRetouchEntry&&history.state.pvLabRetouchFrom==='image'){
    history.back();return;
  }
  if(tool==='image'){leaveRetouch();syncStudioRoute('image');syncStudioNav();}
  else setTool('image');
}
window.addEventListener('popstate',()=>{
  if(!owner)return;
  const route=studioRoute();
  if(route==='retouch'){void openRetouch({push:false});return;}
  if(retouchActive)leaveRetouch();
  if(route==='assets'){void assetLibrary?.open();return;}
  if(route==='fashion'){void openFashionStudio();return;}
  if(['image','video','upscale'].includes(route)){
    if(tool!==route||fashionActive||assetLibrary?.active())setTool(route);
    else{syncImageStudioMode();syncVideoStudioMode();syncStudioNav();}
  }
});
const archive = document.querySelector('.archive');
let imageMenuOpen = false;

const composerPortraits=new Map();
const composerHomes=new Map();
let composerLibraryKey='',composerPortraitKey='',soulProEditingCurrent=false;
function composerAssetPhoto(host,id,characterName='',characterId=''){
  // Never insert an <img> until its image has actually loaded: an empty src
  // makes Chromium paint its native broken-image symbol and alt text.
  const token=Symbol('composer-photo');
  host._composerPhotoToken=token;
  host.replaceChildren();
  host.classList.remove('is-photo-loading','is-photo-unavailable');
  host.removeAttribute('aria-busy');
  host.removeAttribute('title');
  const cover=/^nina[\s._-]*fok$/i.test(characterName.trim())?'/assets/optimized/nina-fok/Canon.webp':null;
  const initials=characterName.trim().split(/\s+/).filter(Boolean).map(s=>s[0]).slice(0,2).join('').toUpperCase();
  const current=()=>host._composerPhotoToken===token;
  const placeholder=(failed=false)=>{
    if(!current())return;
    host.replaceChildren();
    host.classList.remove('is-photo-loading');
    host.classList.toggle('is-photo-unavailable',failed);
    host.removeAttribute('aria-busy');
    if(!failed){host.textContent=initials||'+';return;}
    host.title='Preview unavailable';
    if(initials){host.textContent=initials;return;}
    const icon=document.createElement('span');
    icon.className='composer-photo-fallback';
    icon.setAttribute('aria-hidden','true');
    icon.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m4 17 5-5 4 4 3-3 4 4"/></svg>';
    host.append(icon);
  };
  if(!id&&!cover&&!characterId){placeholder();return;}
  host.classList.add('is-photo-loading');
  host.setAttribute('aria-busy','true');
  const reveal=url=>{
    if(!current()||!host.isConnected)return;
    if(!url){placeholder(true);return;}
    const img=new Image();
    img.alt=''; // The card name is already visible beneath the decorative image.
    img.decoding='async';
    img.onload=()=>{
      if(!current()||!host.isConnected)return;
      if(!img.naturalWidth){placeholder(true);return;}
      host.replaceChildren(img);
      host.classList.remove('is-photo-loading','is-photo-unavailable');
      host.removeAttribute('aria-busy');
    };
    img.onerror=()=>{if(current())placeholder(true);};
    img.src=url;
  };
  if(cover){reveal(cover);return;}
  const cacheKey=characterId?'character:'+characterId:id;
  if(!composerPortraits.has(cacheKey)){
    const revision=epoch;
    // Preview the private 480px thumbnail rather than download every full original.
    // The thumbnail helper already falls back to original bytes when needed.
    const photo=characterId
      ? api('/api/soul/characters/'+encodeURIComponent(characterId)+'/preview',{blob:true}).catch(error=>{if(id)return assetThumbnailBlob(id);throw error;})
      : assetThumbnailBlob(id);
    const pending=photo.then(blob=>{
      if(epoch!==revision||!owner||!blob?.type?.startsWith('image/')||!blob.size)return null;
      return URL.createObjectURL(blob);
    }).catch(()=>null);
    composerPortraits.set(cacheKey,pending);
    // A temporary failure should retry when the gallery is reopened.
    void pending.then(url=>{if(!url&&composerPortraits.get(cacheKey)===pending)composerPortraits.delete(cacheKey);});
  }
  void composerPortraits.get(cacheKey).then(reveal);
}
// Reuse the authenticated lightweight thumbnail pipeline for aspect-ratio
// matching. This never accesses public image URLs or paid generation APIs.
async function sceneAssetRatio(id){
  const blob=await assetThumbnailBlob(id);
  if(!blob?.type?.startsWith('image/')||!blob.size)return null;
  const bitmap=await createImageBitmap(blob);
  try{return bitmap.width&&bitmap.height?bitmap.width/bitmap.height:null;}
  finally{bitmap.close();}
}
function composerCharacterAsset(id){
  const job=[...imageDetailCache.values()].find(j=>j.settings?.characterId===id&&j.outputId);
  return job?.outputId||null;
}
// Independent modal only for standard photo-reference engines. PV Soul's trained
// identity library and its native/mobile picker retain their original flow.
const packStudio=createReferencePackStudio({
  getPacks:()=>packs,getReferences:()=>references,getRoleLabels:referenceRoles,
  ensureReferences,uploadAsset,api,loadPacks,assetPhoto:composerAssetPhoto,
  onUse:id=>{$('pack-select').value=id;$('pack-load').click();},
  notify,isOwner:()=>owner,isBusy:()=>busy,session:()=>epoch,
  openElementCategory:categoryId=>sceneLibrary?.open(categoryId)
});
sceneLibrary=createSceneLibrary({
  api,uploadAsset,assetFile,prepareElementPhoto,assetPhoto:composerAssetPhoto,getAssetRatio:sceneAssetRatio,
  getReferences:()=>references,getReferenceLimit:referenceLimit,
  getContext:()=>({owner,busy,tool,mode,prompt:$('prompt').value.trim(),supportsReferences:usesReferenceGuidance()&&imageEngine!=='kling'}),
  prepareUse:()=>{
    // A saved item starts a new composition rather than silently making
    // its first image the Base. Preserve any existing Base/editor photos.
    if(tool==='image'&&usesReferenceGuidance()&&!references.length){
      imageReferenceMode='references';closeReferenceIntent();syncReferenceIntentUi();
    }
  },
  addReferences,loadPacks,getAllPacks:()=>packs,notify,action,
  openPhotoPacks:()=>packStudio.open(),
  closeOverlays:()=>{sceneImageMenuClose();closeComposerLibrary();closeImageModelMenu();closeReferenceIntent();moodUI.close();toggleImageSettings(false);}
});
$('scene-video-open').onclick=()=>sceneLibrary.open('characters');
$('scene-characters-open').onclick=()=>sceneLibrary.open('characters');

function sceneImageMenuClose(){
  $('scene-image-menu').hidden=true;
  $('scene-image-open').setAttribute('aria-expanded','false');
}
$('scene-image-open').onclick=()=>{
  if(busy)return;
  if(!owner){notify('Sign in to use your library.',true);return;}
  const menu=$('scene-image-menu');
  if(!menu.hidden){sceneImageMenuClose();return;}
  closeComposerLibrary();closeImageModelMenu();closeReferenceIntent();
  moodUI.close();toggleImageSettings(false);
  menu.hidden=false;
  $('scene-image-open').setAttribute('aria-expanded','true');
  document.querySelector('#scene-image-menu [data-scene-target="characters"]')?.focus({preventScroll:true});
};
$('scene-menu-packs').onclick=()=>{
  sceneImageMenuClose();
  // Preserve the working, private Photo Packs selector and its existing callbacks.
  $('composer-add-saved-toggle').click();
};
for(const button of document.querySelectorAll('#scene-image-menu [data-scene-target]')){
  button.onclick=()=>{const id=button.dataset.sceneTarget;sceneImageMenuClose();sceneLibrary.open(id);};
}
document.addEventListener('click',event=>{
  if(!$('scene-image-library-wrap').contains(event.target))sceneImageMenuClose();
});
document.addEventListener('keydown',event=>{
  if(event.key!=='Escape'||$('scene-image-menu').hidden)return;
  sceneImageMenuClose();
  $('scene-image-open').focus({preventScroll:true});
});


function composerMove(id,target){
  const node=$(id);if(!node)return;
  if(!composerHomes.has(id)){const anchor=document.createComment('Home: '+id);node.before(anchor);composerHomes.set(id,anchor);}
  if(target){if(node.parentElement!==target)target.append(node);}
  else composerHomes.get(id).after(node);
}
function syncComposerOptions(){
  const image=tool==='image',target=$('composer-options-fields');
  for(const id of ['format-control','image-processing-control','soul-controls','soul-pro-settings','controlled-pose-settings','reference-list','composer-reference-same-person','reference-guidance'])composerMove(id,image?target:null);
  // Draft and reset remain available to Video/Upscaler, not as Image toolbar controls.
  for(const id of ['save','clear'])composerMove(id,null);
  if(!image){$('reference-list').hidden=false;return;}
  $('composer-exact-prompt-option').hidden=!usesReferenceGuidance();
  $('composer-exact-prompt').disabled=busy;
  target.dataset.engine=imageEngine;
  target.dataset.compact=String(imageEngine==='soul'&&!isReinterpret());
  $('reference-list').hidden=['soul','soulpro','zspicy'].includes(imageEngine);
  for(const el of target.querySelectorAll('input,select,textarea'))el.disabled=busy;
  const identity=imageEngine==='soulpro',trained=imageEngine==='soul';
  const selected=isSoul2()?(hf.current()?.name||'Choose character'):identity?'Nina FOK':trained?($('soul-character').selectedOptions[0]?.textContent||'Character'):packs.find(p=>p.id===$('pack-select').value)?.name||'References';
  const portraitTile=isSoul2()&&window.__PV_LAB_NATIVE__!==1;
  $('composer-character-name').textContent=portraitTile&&!hf.current()?'Character':selected;
  $('composer-character').classList.toggle('has-selected-character',isSoul2()&&!!hf.current());
  if(isSoul2())$('composer-character').title=hf.current()?'Selected character: '+selected:'Choose a saved character. Without one, the face may change.';
  $('composer-character').disabled=busy;
  const remove=$('composer-character-remove');
  remove.hidden=!portraitTile||!hf.current();
  remove.disabled=busy;
  const portrait=isSoul2()?hf.current()?.portraitAssetId:identity?soulProIdentity.refs?.[0]?.id:trained?composerCharacterAsset($('soul-character').value):packs.find(p=>p.id===$('pack-select').value)?.refs?.[0]?.id;
  const key=selected+':'+(portrait||'')+':'+(trained?$('soul-character').value:'');
  if(key!==composerPortraitKey){composerPortraitKey=key;composerAssetPhoto($('composer-character-photo'),portrait,trained&&$('soul-character').value?selected:'',trained?$('soul-character').value:'');}
  if(!$('composer-library').hidden)renderComposerLibrary();
}
function closeComposerLibrary(){
  if(packStudio.isOpen())packStudio.close();
  $('composer-library').hidden=true;
  $('composer-character').setAttribute('aria-expanded','false');
  $('composer-add-saved-toggle').setAttribute('aria-expanded','false');
}
function closeComposerAddMenu(){
  // The + opens the native file chooser directly. Saved packs have their own arrow.
}
function chooseComposerCharacter(id){
  if(busy||!isSoul2())return;
  hf.select(id);
  closeComposerLibrary();
  update();
  $('composer-character').focus({preventScroll:true});
}
function openComposerLibrary(){
  if(busy)return;
  toggleImageSettings(false);closeImageModelMenu();closeComposerAddMenu();
  $('composer-library').hidden=false;
  $('composer-character').setAttribute('aria-expanded','true');
  $('composer-add-saved-toggle').setAttribute('aria-expanded','true');
  renderComposerLibrary();
}
function renderComposerLibrary(){
  $('composer-library').classList.toggle('is-character-library',isSoul2());
  $('composer-character-create').hidden=!isSoul2();
  $('composer-library-create').hidden=isSoul2();
  if(isSoul2()){
    $('composer-library-title').textContent='MAKE YOUR OWN CHARACTER';$('composer-library-note').textContent='Upload photos from different angles to create your character. Then use the same identity across new images in PV Lab.';
    $('composer-library-create').textContent='Create Soul ID';$('composer-library-manage').hidden=false;$('composer-library-manage').textContent='Manage characters';$('composer-library-delete').hidden=true;
    hf.renderLibrary($('composer-library-cards'),chooseComposerCharacter);return;
  }

  const trained=imageEngine==='soul',identity=imageEngine==='soulpro';
  const entries=trained?[...$('soul-character').options].filter(o=>o.value).map(o=>({id:o.value,name:o.textContent,photo:composerCharacterAsset(o.value)})):packs.filter(p=>p.refs?.length).map(p=>({...p,photo:p.refs[0].id}));
  if(identity&&soulProIdentity.configured)entries.unshift({id:'current-identity',name:'Active Nina photos',photo:soulProIdentity.refs?.[0]?.id});
  const key=JSON.stringify([imageEngine,entries.map(p=>[p.id,p.name,p.photo]),$('soul-character').value,$('pack-select').value,busy]);
  $('composer-library-title').textContent=trained?'Trained LoRAs':identity?'Reference photo packs':'Saved photo packs';
  $('composer-library-note').textContent=trained?'Choose a trained character for text-to-image generation.':identity?'Photo edit uses reference photos, not a LoRA. Choose a pack, then select up to 4 photos.':'Saved photos with their roles. These packs are not trained LoRAs.';
  $('composer-library-create').textContent=trained?'Train a LoRA':identity?'Edit active photos':'Save current photos';
  $('composer-library-manage').hidden=!trained;
  $('composer-library-manage').textContent='Manage trained LoRAs';
  $('composer-library-delete').hidden=trained;
  $('composer-library-delete').disabled=busy||!$('pack-select').value;
  $('composer-library-create').disabled=busy||(!trained&&!identity&&!references.length);
  $('composer-library-create').title=!trained&&!identity&&!references.length?'Add photos before saving a pack':'';
  if(key===composerLibraryKey)return;composerLibraryKey=key;
  const grid=$('composer-library-cards');grid.replaceChildren();
  for(const entry of entries){
    const card=document.createElement('button');card.type='button';card.className='composer-library-card';card.disabled=busy;
    card.setAttribute('aria-pressed',String(entry.id===(trained?$('soul-character').value:identity?'current-identity':$('pack-select').value)));
    const photo=document.createElement('span');photo.className='composer-library-photo';
    const title=document.createElement('strong');title.textContent=entry.name;
    const kind=document.createElement('small');kind.textContent=trained?'Trained LoRA':entry.id==='current-identity'?soulProIdentity.count+' active photos':entry.refs.length+' reference photos';
    card.append(photo,title,kind);grid.append(card);composerAssetPhoto(photo,entry.photo,trained?entry.name:'',trained?entry.id:'');
    card.onclick=()=>{
      if(busy)return;
      if(entry.id==='current-identity'){$('soul-pro-identity-manage').click();return;}
      if(trained){$('soul-character').value=entry.id;$('soul-character').dispatchEvent(new Event('change',{bubbles:true}));closeComposerLibrary();}
      else if(identity){$('soul-pro-identity-manage').click();$('soul-pro-pack-select').value=entry.id;$('soul-pro-pack-select').dispatchEvent(new Event('change',{bubbles:true}));closeComposerLibrary();}
      else{$('pack-select').value=entry.id;$('pack-load').click();closeComposerLibrary();}
    };
  }
  if(!entries.length){const empty=document.createElement('p');empty.className='fine';empty.textContent=trained?'No trained characters yet. Train one to keep it here.':'No saved packs yet. Add photos and save a pack to reuse it here.';grid.append(empty);}
}
$('composer-character').onclick=()=>{if(busy)return;if($('composer-library').hidden)openComposerLibrary();else closeComposerLibrary();};
$('composer-character-remove').onclick=()=>chooseComposerCharacter('');
$('composer-library-close').onclick=closeComposerLibrary;
$('composer-character-create').onclick=()=>{if(busy)return;closeComposerLibrary();void hf.open({create:true});};
$('composer-library-delete').onclick=()=>{if(!busy)$('pack-delete').click();};
$('composer-options-close').onclick=()=>toggleImageSettings(false);
$('composer-exact-prompt').addEventListener('change',()=>{if(!busy){updateReferenceGuidance();update();}});
$('composer-library-create').onclick=()=>{if(busy)return;if(isSoul2()){closeComposerLibrary();void hf.open({create:true});return;}if(imageEngine==='soul')$('soul-manage').click();else if(imageEngine==='soulpro')$('soul-pro-identity-manage').click();else $('pack-save').click();};
$('composer-library-manage').onclick=()=>{if(busy)return;if(isSoul2()){closeComposerLibrary();void hf.open();return;}(imageEngine==='soulpro'?$('soul-pro-identity-manage'):$('soul-manage')).click();};
function setModelIcon(element,engine){
  const paths={seedream55:'bytedance.svg',seedream:'bytedance.svg',seedreamlite:'bytedance.svg',flash:'bytedance.svg',qwen3:'qwen.svg',zspicy:'z-image.svg',gemini:'google.svg',gemini21:'google.svg',soulpro:'pv-mark.png',soul:'pv-mark.png'};
  const path=paths[engine];element.replaceChildren();
  if(path){const img=document.createElement('img');img.src='./branding/'+path+(engine==='qwen3'?'?v=20261013-mono1':'');img.alt='';img.width=20;img.height=20;element.append(img);}
  else element.textContent='◈';
}
const imageModelDescriptions = Object.freeze({
  gptimage:'OpenAI · 1K, 2K, 4K · up to 10 reference images',
  seedream55:'Image creation and reference-guided edits · up to 10 references',
  seedream:'Image creation and reference-guided edits',
  seedreamlite:'2K · text or up to 10 reference images',
  flash:'Fast · from $0.029/image · up to 10 references',
  qwen3:'2K · text or 1–3 reference photos',
  krea3:'Editorial image editing · 1K or 2K · up to 4 references · fal.ai safety checking',
  zspicy:'Z-Image Spicy · text-only · up to 1536 px',
  kling:'Kling V3 · $0.028/image · text or one base image',
  gemini:'Nano Banana Pro · image and reference editing',
  gemini21:'Google · 1K, 2K, 4K · reference editing',
  soul2:'Higgsfield Soul 2 · Text or photo · Optional character',
  soulpro:'Create from text or a photo · Optional saved character',
  soul:'Krea 2 / Qwen · identity LoRA training',
  fal:'Controlled Pose · FAL FLUX image controls'
});
function imageStudioModelTitle(){
  if(isSoul2())return 'PV Still';
  if(tool==='image'&&imageEngine==='soul')return soul.isKrea()?'Krea 2 LoRA':'Character LoRAs';
  const select=$('image-engine');
  return select.options[select.selectedIndex]?.textContent || 'Image model';
}
function referenceRatioLabel(){
  const ref=references.find(r=>r.role==='base')||references[0];
  if(!ref?.width||!ref?.height)return '16:9';
  const ratios=[...$('ratio').options].map(o=>o.value).filter(v=>/^\d+:\d+$/.test(v));
  const distance=r=>{const [w,h]=r.split(':').map(Number);return Math.abs(Math.log(w/h/(ref.width/ref.height)));};
  return ratios.reduce((a,b)=>distance(b)<distance(a)?b:a,ratios[0]||'16:9');
}
function synchronizeComposerSelect(composerId,realId){
  const mirror=$(composerId),real=$(realId);
  if(!mirror || !real)return;
  const current=[...real.options].filter(option=>!(realId==='ratio'&&referencesOnly()&&option.value==='auto')&&!(realId==='hf-bar-ratio'&&option.disabled)).map(option=>[option.value,realId==='ratio'&&option.value==='auto'?'Auto · '+referenceRatioLabel():option.textContent]);
  const previous=[...mirror.options].map(option=>[option.value,option.textContent]);
  if(JSON.stringify(current)!==JSON.stringify(previous))
    mirror.replaceChildren(...current.map(([value,label])=>new Option(label,value)));
  if(mirror.value!==real.value)mirror.value=real.value;
}
let moodDiscoveryOpen=false;
function syncImageGalleryEmpty(){
  renderPendingImageCards();
  const imageCards=$('history').querySelectorAll('.card[data-kind="image"]').length;
  // A cleared gallery is not proof that History is empty while a tab switch is loading.
  // Show the first-image welcome only after the current History page has resolved.
  $('image-gallery-empty').hidden=!moodDiscoveryOpen&&(hasGalleryFilters()||!historyHasPage||imageCards>0);
  // A filtered empty result is not a new account. Keep the gallery and filter visible.
  if(hasGalleryFilters()&&!moodDiscoveryOpen&&owner&&tool==='image'&&!assetLibrary?.active()){
    $('lab-welcome-start').hidden=true;
    $('lab-image-empty-intro').hidden=false;
  }
  // Empty History always returns to the approved Inspiration entrance.
  // Do not revive the older landscape/quick-actions screen after a refresh
  // or after closing Inspiration before the first image exists.
  if(historyHasPage&&!imageCards&&!hasGalleryFilters()&&owner&&tool==='image'&&!assetLibrary?.active()
    &&!document.documentElement.classList.contains('pv-native-lab')
    &&!document.documentElement.classList.contains('pv-image-previews-hidden')){
    $('lab-welcome-start').hidden=false;
    $('lab-image-empty-intro').hidden=true;
  }
  // The customer welcome has no saved image to select. Synchronize History
  // actions when a first result appears (or the empty welcome returns), too.
  if(tool==='image')updateHistorySelectionUi();
}

// A one-time, text-first welcome path. Authentication, wallet funding, model
// quotations and final Generate all remain owned by their existing flows.
const welcomeRequested=new URLSearchParams(location.search).get('welcome')==='1';
const welcomePrompts=INSPIRATION_VARIATIONS;
const inspirationRotation=createInspirationRotation(sessionStorage);
// Consume only a short-lived text draft deliberately created in the public Studio.
// Never touch identity, wallet, pricing or job state before authenticated /api/session.
function restoreGuestImageDraft(){
  if(!owner||tool!=='image')return;
  const key='pv-lab-guest-image-draft-v1';let draft;
  try{draft=JSON.parse(sessionStorage.getItem(key)||'null');}catch{return;}
  if(!draft||!Number.isFinite(draft.at)||Date.now()-draft.at>30*60*1000||draft.at>Date.now()+60000){
    try{sessionStorage.removeItem(key);}catch{}return;
  }
  // Photos chosen before sign-in stay on the device until the session is
  // verified. Move those File objects into the real reference composer only
  // when Clerk signs in without a full-page redirect. No guest upload occurs.
  const stagedFiles=Array.isArray(window.__pvLabGuestFiles)
    ?window.__pvLabGuestFiles.filter(value=>value instanceof File).slice(0,8):[];
  window.__pvLabGuestFiles=[];
  const restoredPhotos=stagedFiles.length?addReferences(stagedFiles).catch(error=>
    notify('Your photographs could not be attached. Please add them again. '+error.message,true)):Promise.resolve();
  const prompt=typeof draft.prompt==='string'?draft.prompt.slice(0,5000):'';
  if(!prompt.trim()||$('prompt').value.trim())return;
  // Chrome Couture is an Inspiration look based on the existing Fashion Editorial Mood.
  // Keep the 16-Mood backend allowlist unchanged, including on public sign-in handoff.
  const draftMood=draft.mood==='chrome-couture'?'fashion-editorial':draft.mood;
  if(typeof draftMood==='string'&&moodById(draftMood)){
    const draftEngine=draft.mood==='chrome-couture'?CHROME_COUTURE_DEFAULTS.engine:'seedream55';
    if(imageEngine!==draftEngine){$('image-engine').value=draftEngine;$('image-engine').dispatchEvent(new Event('change',{bubbles:true}));}
    moodUI.restore({moodId:draftMood,moodIntensity:inspirationMoodDefaultIntensity(draftMood)},true);
    // A draft from the public six-card preview remains a visible-prompt-only Inspiration selection.
    inspirationMoodId=draftMood;
    if(draft.catalogMood||draftMood==='fisheye-2000')inspirationMoodId=null;
    $('resolution').value=imageEngine==='seedream55'?'1.5k':ownerAccount&&imageEngine==='seedream'?'1k':'2k';
    if(draft.mood==='chrome-couture'&&!stagedFiles.length){$('ratio').value=CHROME_COUTURE_DEFAULTS.aspectRatio;$('image-count').value=String(CHROME_COUTURE_DEFAULTS.count);}
  }
  $('prompt').value=prompt;
  $('prompt').dispatchEvent(new Event('input',{bubbles:true}));
  update();
  const selectedScene=resolveInspirationSceneReference(draft.sceneId,draft.sceneCover);
  if(selectedScene){
    const revision=++inspirationSceneRevision;
    void restoredPhotos.then(()=>{
      if(revision===inspirationSceneRevision)void attachCuratedSceneReference(selectedScene,revision);
    });
  }
  try{sessionStorage.removeItem(key);}catch{}
}
function resetWelcomeStart(){
  const panel=$('lab-welcome-start'),intro=$('lab-image-empty-intro');
  if(panel)panel.hidden=true;
  if(intro)intro.hidden=false;
  document.querySelectorAll('[data-welcome-mood]').forEach(button=>button.setAttribute('aria-pressed','false'));
}
function setMoodDiscoveryOpen(next){
  if(next&&(!owner||tool!=='image'||!$('app').classList.contains('image-studio-active')||assetLibrary?.active()||document.documentElement.classList.contains('pv-image-previews-hidden')))return;
  moodDiscoveryOpen=!!next;
  $('app').classList.toggle('pv-moods-discovery-open',moodDiscoveryOpen);
  const panel=$('lab-welcome-start'),intro=$('lab-image-empty-intro'),button=$('history-moods-toggle');
  if(moodDiscoveryOpen){
    $('image-gallery-filters').open=false;
    panel.hidden=false;intro.hidden=true;
    const balanceLine=panel.querySelector('.lab-welcome-balance');
    if(balanceLine)balanceLine.hidden=!customerMode;
    if(customerMode){
      const walletText=$('lab-wallet-toggle')?.textContent.trim()||'';
      if(/^\d[\d,.\s]*\s+credits?$/i.test(walletText))$('lab-welcome-balance').textContent=walletText;
    }
  }else{
    panel.hidden=true;intro.hidden=false;
    const balanceLine=panel.querySelector('.lab-welcome-balance');
    if(balanceLine)balanceLine.hidden=false;
  }
  if(button){
    button.querySelector('.mood-view-label').textContent=moodDiscoveryOpen?'History':'Inspiration';
    button.setAttribute('aria-pressed',String(moodDiscoveryOpen));
    button.setAttribute('aria-label',moodDiscoveryOpen?'Back to image History':'Open Inspiration gallery');
    button.title=moodDiscoveryOpen?'Back to History':'Open Inspiration';
  }
  syncImageGalleryEmpty();
}
$('history-moods-toggle')?.addEventListener('click',()=>setMoodDiscoveryOpen(!moodDiscoveryOpen));
function showWelcomeStart(session){
  const panel=$('lab-welcome-start');
  if(!panel)return;
  if(moodDiscoveryOpen){syncImageGalleryEmpty();return;}
  // Do not infer new-user eligibility from the URL or a localStorage flag.
  // Show only after authenticated /api/session and history have both arrived.
  // Normal Image entry is as eligible as the promotional welcome link.
  // The approved six-card Image welcome is a visual entry state, not a
  // credit/grant/generation entitlement. New signed-in customers must see it
  // even with zero credits or while generation permissions are settling.
  // Server-side permission and wallet checks still govern actual generation.
  const eligible=(welcomeRequested||tool==='image')&&owner
    &&session?.accountClosed!==true
    &&!$('history').querySelector('.card[data-kind="image"]');
  if(!eligible){resetWelcomeStart();return;}
  const amount=$('lab-welcome-balance');
  const balance=Number.isSafeInteger(session.balanceCredits)?session.balanceCredits:null;
  if(amount)amount.textContent=balance===null?'Your credits':balance.toLocaleString('en-GB')+' credits';
  const creditStatus=$('lab-welcome-credit-status');
  if(creditStatus)creditStatus.textContent=balance===0?'on your account. Choose a plan when you are ready.':'available to create.';
  panel.hidden=false;
  $('lab-image-empty-intro').hidden=true;
  syncImageGalleryEmpty();
}
function useWelcomeMood(id,cover){
  if(!Object.prototype.hasOwnProperty.call(welcomePrompts,id)||!owner
    ||tool!=='image'||busy||imageSubmissionPending||$('lab-welcome-start')?.hidden)return false;
  // Commit the user-visible choice before running model/mood synchronization.
  // The decorative deck expansion must never be the only result of a click.
  const choice=cover?catalogMoodShot(id,cover):inspirationRotation.select(id,$('prompt').value,{replace:true});
  if(!choice)return false;
  ++inspirationSceneRevision;
  inspirationScenePending=false;
  $('image-composer-generate')?.classList.remove('scene-reference-pending');
  detachCuratedSceneReference();
  const selectedPrompt=choice.prompt;
  const preserveWorkspace=choice.preserved||references.length>0||!!file;
  const visiblePrompt=$('image-composer-prompt');
  $('prompt').value=selectedPrompt;
  if(visiblePrompt){
    visiblePrompt.value=selectedPrompt;
    visiblePrompt.dispatchEvent(new Event('input',{bubbles:true}));
  }
  document.querySelectorAll('[data-welcome-mood]').forEach(button=>{
    button.setAttribute('aria-pressed',String(button.dataset.welcomeMood===id));
  });
  // Chrome Couture defaults to Qwen; other Inspiration looks keep Seedream.
  // Uploaded photos and a manually edited prompt still take precedence.
  const preferredEngine=id==='chrome-couture'?CHROME_COUTURE_DEFAULTS.engine:'seedream55';
  const moodCompatible=['gptimage','seedream55','seedream','seedreamlite','gemini','gemini21','qwen3','zspicy'].includes(imageEngine);
  if(imageEngine!==preferredEngine&&(!preserveWorkspace||!moodCompatible)){
    $('image-engine').value=preferredEngine;
    $('image-engine').dispatchEvent(new Event('change',{bubbles:true}));
  }else if(tool!=='image')setTool('image');
  // Keep customer settings and user-uploaded photographs when applying the aesthetic to their own work.
  if(!preserveWorkspace){
    imageProcessing='normal';$('image-processing').value='normal';
    $('resolution').value=imageEngine==='seedream55'?'1.5k':ownerAccount&&imageEngine==='seedream'?'1k':'2k';$('image-count').value='1';
    if(!references.length&&!file){$('ratio').value='16:9';imageRatioExplicit=false;}
  }
  // A seventh look can provide a distinct visible prompt without creating
  // an unsupported seventeenth server Mood or changing credit/provider routing.
  const underlyingMood=id==='chrome-couture'?'fashion-editorial':id;
  if(moodById(underlyingMood))moodUI.restore({moodId:underlyingMood,moodIntensity:inspirationMoodDefaultIntensity(underlyingMood)},true);
  inspirationMoodId=underlyingMood;
  // Fisheye is the same approved Mood from Explore, including its two Style references.
  if(cover||underlyingMood==='fisheye-2000')inspirationMoodId=null;
  $('prompt').value=selectedPrompt;
  $('prompt').dispatchEvent(new Event('input',{bubbles:true}));
  syncImageComposer();
  // Apply after all synchronous Mood sync work, including any composer update.
  if(visiblePrompt){
    visiblePrompt.value=selectedPrompt;
    visiblePrompt.dispatchEvent(new Event('input',{bubbles:true}));
  }
  update();
  // Curated first-image looks are deliberate selections, not keystrokes.
  // Start the read-only price request now instead of waiting 850 ms.
  customerImagePricing?.prime();
  // A Mood tap is not a request to type. A focused textarea would open
  // the mobile keyboard and hide the selected style and Generate button.
  const composerField=$('image-composer-prompt');
  if(window.matchMedia('(max-width:680px)').matches && window.__PV_LAB_NATIVE__!==1){
    if(document.activeElement===composerField)composerField.blur();
    const dock=$('image-composer');
    // Result galleries use a fixed dock, already visible. If a future welcome
    // treatment puts it in document flow, navigate there without keyboard focus.
    if(dock && getComputedStyle(dock).position!=='fixed'){
      requestAnimationFrame(()=>dock.scrollIntoView({
        behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',
        block:'start'
      }));
    }
  }
  // Desktop Mood selection also keeps the deck compact. The prompt is
  // already loaded; opening the editor is a separate deliberate click.
  return true;
}
window.addEventListener('pv-inspiration-original',event=>{
  if(event.detail?.applied||!owner||$('app').hidden)return;
  event.detail.applied=useWelcomeMood(event.detail.id,event.detail.cover)===true;
});
document.querySelectorAll('[data-welcome-mood]').forEach(button=>{
  button.addEventListener('click',()=>useWelcomeMood(button.dataset.welcomeMood));
});
// Remove only the auto-attached Scene tile. Personal references remain untouched.
function detachCuratedSceneReference(){
  const idx=references.findIndex(ref=>ref.inspirationSceneId);
  if(idx<0)return;
  const removed=references.splice(idx,1)[0];
  releaseReference(removed);
  if(!references.length){imageReferenceMode=preferredImageReferenceMode();closeReferenceIntent();}
  autoPreview=null;renderReferences();refreshInputPreview();update();
}
async function attachCuratedSceneReference(scene,revision){
  if(!scene.sceneReference||!owner||tool!=='image')return;
  if(!usesReferenceGuidance()||imageEngine==='kling'||references.length>=referenceLimit()){
    notify('Scene reference is not supported with these image settings. The prompt is ready; choose a compatible model or free a reference slot.',true);
    return;
  }
  inspirationScenePending=true;
  const selectedEngine=imageEngine,selectedReferences=references,selectedEpoch=epoch;
  const stillActive=()=>revision===inspirationSceneRevision&&owner&&tool==='image'&&imageEngine===selectedEngine&&references===selectedReferences&&epoch===selectedEpoch;
  const generateButton=$('image-composer-generate');
  if(generateButton)generateButton.classList.add('scene-reference-pending');
  try{
    // Public catalog asset; downloaded only after deliberate card selection.
    // Never upload or generate merely because a card is browsed.
    const response=await fetch(scene.sceneReference,{mode:'cors',cache:'force-cache'});
    if(!response.ok)throw Error('Image unavailable');
    const blob=await response.blob();
    if(!['image/png','image/jpeg','image/webp'].includes(blob.type)||!blob.size||blob.size>20*1024*1024)
      throw Error('Unsupported reference image');
    if(!stillActive())return;
    const ext=blob.type==='image/png'?'png':blob.type==='image/webp'?'webp':'jpg';
    const file=new File([blob],scene.id+'-scene.'+ext,{type:blob.type});
    let issue=modelImageInputIssue(imageEngine,[...references,{file}]);
    if(issue||references.length>=referenceLimit())throw Error(issue||'Reference limit reached');
    const item=await inspectImage(file,{referenceOnly:true});
    if(!stillActive()||!usesReferenceGuidance()||imageEngine==='kling'){
      releaseReference(item);return;
    }
    issue=modelImageInputIssue(imageEngine,[...references,{file:item.file}]);
    if(issue||references.length>=referenceLimit()){releaseReference(item);throw Error(issue||'Reference limit reached');}
    item.role='none';
    item.note='Use the selected composition, setting, palette, lighting and cinematography as scene guidance. Preserve any user-supplied identity. Do not copy the reference model identity.';
    item.inspirationSceneId=scene.id;
    if(!references.length)imageReferenceMode='references';
    // The exact same reference array is used for visible tiles, price and submission.
    references.push(item);
    renderReferences();refreshInputPreview();update();
    prewarmSeedreamReference(item);
  }catch(error){
    if(revision===inspirationSceneRevision)notify('Scene reference could not be attached. Prompt remains editable: '+error.message,true);
  }finally{
    if(revision===inspirationSceneRevision){
      inspirationScenePending=false;
      generateButton?.classList.remove('scene-reference-pending');
      update();
    }
  }
}
// Do not allow a fast Generate tap to silently omit a still-loading scene image.
$('image-composer-generate')?.addEventListener('click',event=>{
  if(!inspirationScenePending)return;
  event.preventDefault();event.stopImmediatePropagation();
  notify('Scene Reference is still loading. Generate when its thumbnail appears.',true);
},true);
window.addEventListener('pv-inspiration-concept',event=>{
  const scene=event.detail;
  if(!scene||typeof scene.prompt!=='string'||!scene.prompt.trim()||!owner
    ||tool!=='image'||busy||imageSubmissionPending||$('lab-welcome-start')?.hidden)return;
  const text=scene.prompt.slice(0,5000);
  ++inspirationSceneRevision;
  inspirationScenePending=false;
  $('image-composer-generate')?.classList.remove('scene-reference-pending');
  detachCuratedSceneReference();
  const moodId=inspirationCatalogMoodId(scene.moodId);
  if(moodId){
    moodUI.restore({moodId,moodIntensity:inspirationMoodDefaultIntensity(moodId)},true);
  }else if(scene.catalog||!scene.sceneReference)moodUI.clear(true);
  inspirationMoodId=null;
  $('prompt').value=text;
  $('prompt').dispatchEvent(new Event('input',{bubbles:true}));
  const visible=$('image-composer-prompt');
  if(visible){
    visible.value=text;
    visible.dispatchEvent(new Event('input',{bubbles:true}));
  }
  document.querySelectorAll('[data-welcome-mood]').forEach(button=>button.setAttribute('aria-pressed','false'));
  syncImageComposer();
  update();
  customerImagePricing?.prime();
  scene.applied=true;
  if(scene.sceneReference)void attachCuratedSceneReference(scene,inspirationSceneRevision);
  if(window.matchMedia('(max-width:680px)').matches && document.activeElement===visible)visible.blur();
});

// Empty-gallery shortcuts dispatch the same existing composer actions.
// They never bypass review, price checks, or explicit Generate.
$('image-empty-add')?.addEventListener('click',()=>{
  if(owner&&tool==='image')$('image-composer-add')?.click();
});
$('image-empty-write')?.addEventListener('click',()=>{
  if(owner&&tool==='image')$('image-composer-prompt')?.focus({preventScroll:true});
});
$('image-empty-moods')?.addEventListener('click',()=>{
  if(owner&&tool==='image')$('image-composer-moods')?.click();
});
let draggedComposerReference=null;
// Keep reference previews mounted while unrelated editor/pricing state changes.
let composerReferenceRenderKey=null;
function moveComposerReference(ref,target,after=false){
  if(busy||ref===target)return;
  const from=references.indexOf(ref);if(from<0||!references.includes(target))return;
  references.splice(from,1);
  const group=target.elementId?references.filter(item=>item.elementId===target.elementId):[target];
  const boundary=after?group.at(-1):group[0];
  references.splice(references.indexOf(boundary)+(after?1:0),0,ref);
  if(usesReferenceGuidance()&&!referencesOnly()&&references[0]===ref&&!ref.elementId)assignImageBase(references,ref);
  autoPreview=null;if(imageEngine==='fal')poseMapSourceId=null;
  closeInputPreview();renderReferences();refreshInputPreview();update();
}
function syncImageReferences(){
  const tray=$('image-composer-references');
  if(!tray)return;
  if(tool!=='image'||imageEngine==='zspicy'||imageEngine==='soul'&&!isReinterpret()){
    if(tray.childElementCount)tray.replaceChildren();
    composerReferenceRenderKey=null;
    tray.hidden=true;return;
  }
  const items=isSoul2()?[]:references.filter((ref,i)=>!ref.elementId||references.findIndex(other=>other.elementId===ref.elementId)===i);
  if((imageEngine==='soulpro'||isReinterpret())&&sourceUrl)items.unshift({thumbUrl:sourceUrl,file,width:sourceWidth,height:sourceHeight,isBase:true});
  const renderKey=JSON.stringify([imageEngine,imageReferenceMode,usesReferenceGuidance(),isSoul2(),
    items.map(ref=>[ref.thumbUrl||ref.url,ref.url,ref.role,ref.file?.name,!!ref.isBase,ref.elementId||'',ref.elementName||'',ref.elementCount||0,ref.inspirationSceneId||''])]);
  if(renderKey===composerReferenceRenderKey&&tray.childElementCount===items.length){
    // Maintain the upload lock but do not reset already decoded thumbnail elements.
    for(const [i,ref] of items.entries()){
      const tile=tray.children[i];
      if(!ref.isBase&&!ref.elementId)tile.draggable=!busy;
      const role=tile.querySelector('.composer-reference-role');if(role)role.disabled=busy;
      const remove=tile.querySelector('.composer-reference-remove');if(remove)remove.disabled=busy;
    }
    tray.hidden=!items.length;
    return;
  }
  composerReferenceRenderKey=renderKey;
  tray.replaceChildren();
  for(let i=0;i<items.length;i++){
    const ref=items[i],tile=document.createElement('div');
    tile.className='composer-reference-tile'+(ref.elementId?' composer-element-tile':'');tile.title=ref.inspirationSceneId?'Scene Reference · '+ref.inspirationSceneId:ref.elementId?'@'+ref.elementName+' · saved '+(ref.elementCount||1)+' views':ref.file?.name||'Reference image';
    tile.classList.toggle('role-general',usesReferenceGuidance()&&!ref.isBase&&(!ref.role||['none','auto'].includes(ref.role)));
    const img=document.createElement('img');
    img.src=ref.thumbUrl||ref.url;img.alt=(ref.isBase?'Base image':'Image reference '+(i+1));
    // Working previews are already reduced, local assets; display them immediately.
    img.loading='eager';img.decoding='async';img.draggable=false;
    if(!ref.elementId&&(!ref.isBase||isSoul2())){
      img.tabIndex=0;
      img.setAttribute('role','button');
      img.setAttribute('aria-label',ref.isBase?'Preview base image':'Preview input reference '+(i+1));
      const preview=()=>{
        if(!owner||busy)return;
        if(ref.isBase&&ref.thumbUrl!==sourceUrl)return;
        const index=ref.isBase?i:references.indexOf(ref);
        if(index>=0)viewReference(ref,index);
      };
      img.addEventListener('click',event=>{event.stopPropagation();preview();});
      img.addEventListener('keydown',event=>{
        if(event.key!=='Enter'&&event.key!==' ')return;
        event.preventDefault();event.stopPropagation();preview();
      });
    }
    img.addEventListener('error',()=>{
      if(img.dataset.previewFallback!=='1'&&ref.url&&img.src!==ref.url){
        img.dataset.previewFallback='1';img.src=ref.url;return;
      }
      img.hidden=true;tile.classList.add('preview-unavailable');
      tile.title='Preview unavailable. Remove and add this reference again.';
    });
    tile.append(img);
    if(!ref.isBase&&!ref.elementId){
      tile.draggable=!busy;tile.tabIndex=0;tile.setAttribute('aria-label','Image '+(i+1)+'. Drag to reorder, or use Alt and arrow keys.');
      tile.addEventListener('dragstart',e=>{
        if(busy||e.target.closest('button,select')){e.preventDefault();return;}
        draggedComposerReference=ref;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/x-pv-reference',String(references.indexOf(ref)));tile.classList.add('is-reordering');
      });
      tile.addEventListener('dragover',e=>{if(!draggedComposerReference||draggedComposerReference===ref)return;e.preventDefault();e.stopPropagation();e.dataTransfer.dropEffect='move';const after=e.clientX>tile.getBoundingClientRect().left+tile.offsetWidth/2;tile.classList.toggle('drop-after',after);tile.classList.toggle('drop-before',!after);});
      tile.addEventListener('dragleave',()=>tile.classList.remove('drop-before','drop-after'));
      tile.addEventListener('drop',e=>{if(!draggedComposerReference)return;e.preventDefault();e.stopPropagation();const moving=draggedComposerReference;draggedComposerReference=null;const after=e.clientX>tile.getBoundingClientRect().left+tile.offsetWidth/2;moveComposerReference(moving,ref,after);});
      tile.addEventListener('dragend',()=>{draggedComposerReference=null;tray.querySelectorAll('.composer-reference-tile').forEach(t=>t.classList.remove('is-reordering','drop-before','drop-after'));});
      tile.addEventListener('keydown',e=>{if(e.target!==tile||!e.altKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();const next=references.indexOf(ref)+(e.key==='ArrowLeft'?-1:1);if(references[next]){moveComposerReference(ref,references[next],e.key==='ArrowRight');tray.querySelectorAll('.composer-reference-tile')[next]?.focus();}});
    }
    if(ref.elementId){
      // The grouped Character can receive a drop without becoming the Base itself.
      tile.addEventListener('dragover',e=>{if(!draggedComposerReference)return;e.preventDefault();e.stopPropagation();e.dataTransfer.dropEffect='move';});
      tile.addEventListener('drop',e=>{if(!draggedComposerReference)return;e.preventDefault();e.stopPropagation();const moving=draggedComposerReference;draggedComposerReference=null;const after=e.clientX>tile.getBoundingClientRect().left+tile.offsetWidth/2;moveComposerReference(moving,ref,after);});
    }
    const marker=document.createElement('span');marker.className='composer-reference-index';
    marker.textContent=ref.inspirationSceneId?'SCENE':ref.elementId?'@'+ref.elementName:ref.isBase||ref.role==='base'?'BASE':ref.role&&ref.role!=='none'?ref.role.toUpperCase():String(i+1);
    marker.setAttribute('aria-hidden','true');if(isSoul2())marker.hidden=true;tile.append(marker);
    if(usesReferenceGuidance()&&(i>0||referencesOnly())&&!ref.elementId&&!ref.inspirationSceneId){
      marker.hidden=true;
      const role=document.createElement('select');role.className='composer-reference-role';role.setAttribute('aria-label','Role for image '+(i+1));role.disabled=busy;
      for(const [value,label] of REFERENCE_ROLES)role.add(new Option(value==='none'?'General':label,value));
      role.value=ref.role||'none';role.title=role.value==='auto'?'Auto: use direction and saved metadata to interpret this photograph.':role.value==='none'?'General reference. Choose a role for more precise guidance.':'Reference role: '+role.value;
      role.onchange=()=>{if(role.value==='base'){setBaseReference(ref);return;}ref.role=role.value;ref.roleExplicit=true;ref.target=role.value==='outfit'?'full':'';if(referencesOnly())ref.nonBaseRole=ref.role;autoPreview=null;renderReferences();update();};tile.append(role);
    }

    if(ref.isBase&&!isSoul2()){
      tile.tabIndex=0;tile.setAttribute('role','button');tile.setAttribute('aria-label','Replace base image');
      tile.onclick=()=>{if(!busy)$('soul-base-image').click();};
      tile.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tile.click();}};
    }
    if(!ref.isBase||isSoul2()){
      const remove=document.createElement('button');
      remove.type='button';remove.className='composer-reference-remove';remove.textContent='×';
      remove.setAttribute('aria-label','Remove reference '+(i+1));
      remove.disabled=busy;
      const target=ref;
      remove.onclick=e=>{
        e.stopPropagation();
        if(busy)return;
        if(target.isBase){file=null;sourceId=null;release(sourceUrl);sourceUrl=null;sourceWidth=0;sourceHeight=0;sourcePixels=0;update();return;}
        const idx=references.indexOf(target);if(idx<0)return;
        closeInputPreview();
        if(target.elementId){
          for(let at=references.length-1;at>=0;at--)if(references[at].elementId===target.elementId){releaseReference(references[at]);references.splice(at,1);}
        }else{releaseReference(target);references.splice(idx,1);}
        if(target.inspirationSceneId){++inspirationSceneRevision;inspirationScenePending=false;}
        if(!references.length){imageReferenceMode=preferredImageReferenceMode();closeReferenceIntent();}
        if(imageEngine==='fal')poseMapSourceId=null;
        renderReferences();refreshInputPreview();update();
      };
      tile.append(remove);
    }
    tray.append(tile);
  }
  // Keep upload and saved packs in the clearly labelled toolbar control.
  tray.hidden=!items.length;
}
// Keep even very long pasted prompts inside the scrollable editor. The
// textarea is never allowed to determine the height of the floating dock.
function fitImageComposerPrompt(){
  const textbox=$('image-composer-prompt');
  if(!textbox)return;
  // syncImageComposer() owns the contextual placeholder. Do not overwrite its
  // approved Base-image text while measuring the textarea's height.
  const narrow=window.innerWidth<=740;
  const short=window.innerHeight<=640;
  const minimum=narrow?47:42;
  const viewport=window.visualViewport?.height||window.innerHeight;
  // Expand pasted direction until the bounded scroll height. Seedream must not
  // collapse to a single 56px line on desktop.
  const maximum=Math.max(minimum,Math.min(narrow?122:136,Math.floor(viewport*(short ? 0.21 : narrow ? 0.22 : 0.25))));
  const previousScroll=textbox.scrollTop;
  // Start each fit from the original padding, before aligning scroll overflow.
  textbox.style.removeProperty('padding-bottom');
  const top=imageComposer.querySelector('.image-composer-top');
  top.style.removeProperty('min-height');
  textbox.style.height=minimum+'px';
  const naturalHeight=textbox.scrollHeight;
  textbox.style.height=Math.min(maximum,Math.max(minimum,naturalHeight))+'px';
  textbox.style.overflowY=naturalHeight>maximum?'auto':'hidden';
  // Keep the latest lines visible without exposing a partial line at the top.
  if(window.innerWidth>=900&&naturalHeight>maximum&&!imageComposer.classList.contains('is-pv-soul')){
    const style=getComputedStyle(textbox);
    const lineHeight=parseFloat(style.lineHeight);
    const topPadding=parseFloat(style.paddingTop);
    const bottomPadding=parseFloat(style.paddingBottom);
    if(Number.isFinite(lineHeight)&&lineHeight>0){
      const lines=Math.floor((textbox.clientHeight-topPadding-bottomPadding)/lineHeight);
      if(lines>0){
        const alignedBottom=Math.max(bottomPadding,textbox.clientHeight-lines*lineHeight-2);
        textbox.style.setProperty('padding-bottom',alignedBottom+'px','important');
      }
    }
  }
  textbox.scrollTop=Math.min(previousScroll,Math.max(0,textbox.scrollHeight-textbox.clientHeight));
  // Soul's first grid row otherwise sizes to the textarea's one-line intrinsic
  // minimum and flex-shrinks even when the textarea has a bounded inline height.
  if(imageComposer.classList.contains('is-pv-soul')){
    const tray=$('image-composer-references');
    const referencesHeight=!tray.hidden?Math.ceil(tray.getBoundingClientRect().height):0;
    const fittedHeight=Math.min(maximum,Math.max(minimum,naturalHeight));
    top.style.minHeight=(fittedHeight+referencesHeight+(referencesHeight?8:0))+'px';
  }else top.style.removeProperty('min-height');
}
function syncImageComposer(){
  if(!imageStudio)return;
  const image=tool==='image';
  imageComposer.classList.toggle('is-text-only',image&&imageEngine==='zspicy');
  moodUI.sync({visible:image,locked:busy});
  imageStudio.hidden=!image;
  syncComposerOptions();
  if(!image){closeComposerAddMenu();imageRatioPicker.close();return;}
  // Keep the two-mode selection synchronized without adding another toolbar button.
  $('image-reference-mode-wrap').hidden=true;
  $('image-reference-mode').value=imageReferenceMode;$('image-reference-mode').disabled=busy;
  syncReferenceIntentUi();
  const textbox=$('image-composer-prompt');
  if(document.activeElement!==textbox && textbox.value!==$('prompt').value)
    textbox.value=$('prompt').value;
  const hasPhotoReferences=imageInputReferences().length>0;
  const hasBasePhoto=(imageEngine==='soulpro'||isReinterpret())&&!!sourceUrl;
  textbox.placeholder=window.__PV_LAB_NATIVE__===1
    ?'Anything else? Add a direction (optional)'
    :!hasPhotoReferences&&!hasBasePhoto
      ?'What do you imagine?'
      :referencesOnly()||imageEngine==='fal'
        ?'Describe the image you want to create...'
        :'What would you like to change?';
  updateComposerPromptBudget();
  syncSoulBar();
  // Trained characters keep their identity tile. Reference image models use only the left +.
  const trainedCharacterTile=imageEngine==='soul'||imageEngine==='soulpro';
  imageComposer.classList.toggle('has-character-picker',window.__PV_LAB_NATIVE__===1&&(imageEngine==='soul'||imageEngine==='soulpro')&&!isSoul2());
  $('composer-character').hidden=!trainedCharacterTile;
  textbox.disabled=busy || $('prompt').disabled;
  $('image-composer-model-label').textContent=imageStudioModelTitle();
  setModelIcon(document.querySelector('.composer-model-symbol'),imageEngine);
  // The visible ratio pill always mirrors the model's actual submission field.
  // Soul 2 uses #hf-bar-ratio, not the unrelated Seedream #ratio selector.
  for(const [copy,real] of [
    ['image-composer-ratio',isSoul2()?'hf-bar-ratio':'ratio'],
    ['image-composer-resolution','resolution'],
    ['image-composer-count','image-count']
  ])synchronizeComposerSelect(copy,real);
  // The stepper presents the exact same allowed image counts as the existing
  // selection control, so provider limits, pricing and submit logic stay unchanged.
  const countChoices=[...$('image-composer-count').options].map(option=>option.value);
  const countIndex=countChoices.indexOf($('image-composer-count').value);
  $('image-composer-count-status').textContent=
    ($('image-composer-count').value||'1')+'/'+(countChoices.at(-1)||'1');
  $('image-composer-count-decrease').disabled=busy||countIndex<=0;
  $('image-composer-count-increase').disabled=busy||countIndex>=countChoices.length-1;
  $('image-composer-count-wrap').hidden=$('image-count-control').hidden;
  $('image-composer-resolution').parentElement.hidden=$('resolution-control').hidden;
  // The same single picker stays in the deck for PV Still, including text-only.
  $('image-composer-ratio').parentElement.hidden=!isSoul2()&&$('ratio-control').hidden;
  for(const id of ['image-composer-ratio','image-composer-resolution','image-composer-count'])
    $(id).disabled=busy;
  imageRatioPicker.sync();
  $('image-composer-model').disabled=busy;
  $('image-composer-edit-area').disabled=busy||!owner||customerMode;
  // Retouch now lives in the image viewer; retain this legacy hook for native routing.
  $('image-composer-edit-area').hidden=true;
  $('image-composer-add').disabled=busy;
  $('composer-add-saved-toggle').disabled=busy;
  // Only genuinely model-specific or reference-detail controls need the menu.
  // The standard image workflow has just the small inline Exact switch.
  const strengthOnly=imageEngine==='soul'&&!isReinterpret();
  const referenceDetails=usesReferenceGuidance()&&references.length>0;
  const specialSettings=['gemini','fal','soul','soulpro'].includes(imageEngine);
  const showSettings=(specialSettings||referenceDetails)&&(!isSoul2()||!!hf.current());
  const settingsLabel=isSoul2()?'Soul ID':strengthOnly?'Identity '+Number($('soul-strength').value).toFixed(2):imageEngine==='fal'?'Pose':imageEngine==='gemini'?'Batch':referenceDetails?'Refs':'Controls';
  const more=$('image-composer-more');
  more.querySelector('.composer-more-label').textContent=settingsLabel;
  more.classList.toggle('is-identity-adjustment',strengthOnly);
  more.setAttribute('aria-label',isSoul2()?'Soul ID settings':strengthOnly?'Adjust identity strength':imageEngine==='gemini'?'Batch processing':imageEngine==='fal'?'Pose controls':referenceDetails?'Reference details':'Model controls');
  more.title=more.getAttribute('aria-label');
  $('composer-options').querySelector('.composer-panel-head strong').textContent=isSoul2()?'Soul 2 settings':strengthOnly?'Identity strength':referenceDetails&&!specialSettings?'Reference details':'Model controls';
  more.disabled=busy;
  more.hidden=!showSettings;
  $('composer-more-anchor').hidden=!showSettings;
  if(!showSettings&&!$('composer-options').hidden)toggleImageSettings(false);
  const clearMood=$('image-composer-moods-clear');
  if(clearMood){
    clearMood.hidden=!moodUI.active();
    clearMood.disabled=busy;
    clearMood.title=moodUI.active()?'Remove '+($('image-composer-moods').textContent||'selected mood').trim():'Remove selected mood';
  }
  imageComposer.classList.toggle('is-gemini',tool==='image'&&imageEngine==='gemini');
  const addHidden=imageEngine==='zspicy'||imageEngine==='soul'&&!isReinterpret();
  $('composer-add-wrap').hidden=addHidden;
  $('image-composer-add').hidden=addHidden;
  if(addHidden)closeComposerAddMenu();
  const savedLabel=isSoul2()?'Soul IDs':imageEngine==='soul'?'Trained LoRAs':'Saved photo packs';
  $('composer-add-saved-toggle').setAttribute('aria-label','Open '+savedLabel);
  $('composer-add-saved-toggle').title=savedLabel;
  $('composer-character').setAttribute('aria-label',isSoul2()?(hf.current()?'Change character: '+hf.current().name:'Choose character'):'Choose trained character');
  const generate=$('image-composer-generate');
  const generationButton=$('generate');
  const web=window.__PV_LAB_NATIVE__!==1;
  const exactPreparing=fastImageHandoff.has(currentImageSubmissionKey());
  const queueBlocked=!busy&&owner&&generationButton.disabled&&submissionBlocked();
  const showQueueState=web&&queueBlocked&&!exactPreparing&&!imageSubmissionPending&&
    !customerPriceIntentPending&&!replacementReviewPending;
  generate.dataset.queueBlocked=String(showQueueState);
  const needsReplacementReview=!!currentReplacementIntent()&&!reviewedReplacement();
  const generateActionLabel=showQueueState?'Generate':
    replacementReviewPending?'Reviewing selection':needsReplacementReview?'Review selection':generationButton.textContent;
  const creditCost=showQueueState||needsReplacementReview?'':generationButton.dataset.credits||'';
  const priceState=customerMode?customerImagePricing?.current():null;
  const awaitingCreditPrice=customerMode&&customerGenerationReady&&
    (customerPriceIntentPending||priceState?.status==='checking')&&!creditCost;
  const priceUnavailable=customerMode&&customerGenerationReady&&priceState?.status==='error'&&!creditCost;
  // Reserve a second line even during pricing so Generate never changes size.
  // Keep the button settled while a bound quote loads. Never display an invented credit amount.
  generate.dataset.credits=creditCost||(!showQueueState&&priceUnavailable?'Retry credit check':'');
  generate.classList.toggle('has-credit-cost',!!creditCost);
  generate.classList.toggle('has-price-pending',!showQueueState&&!creditCost&&(awaitingCreditPrice||priceUnavailable));
  generate.setAttribute('aria-label',creditCost?'Generate · '+creditCost:generateActionLabel);
  generate.removeAttribute('aria-controls');
  generate.classList.remove('is-submitting');
  // Acknowledge the click without changing the fixed button geometry or price.
  generate.dataset.accepting=String(imageSubmissionPending||customerPriceIntentPending||exactPreparing);
  generate.classList.toggle('is-long-label',generateActionLabel.length>16);
  const generateDisabled=generationButton.disabled||replacementReviewPending;
  generate.disabled=generateDisabled&&!showQueueState;
  generate.setAttribute('aria-busy',String(imageSubmissionPending));
  generate.querySelector('.composer-generate-label').textContent=generateActionLabel;
  const generateSparkle=generate.querySelector('.composer-generate-sparkle');
  if(generateSparkle)generateSparkle.hidden=generateActionLabel.startsWith('Connect ')||generateActionLabel.includes('not connected');
  // Pricing is contained inside Generate; the external status is for an
  // actual click/submission, not an inactive preflight that moves the deck.
  const progress=imageSubmissionPending?imageSubmissionStage:
    customerPriceIntentPending?'Preparing your image…':'';
  const progressLine=$('image-composer-status');
  // Do not overwrite a file-validation or generation error while controls
  // refresh. Its dismiss button (or the next valid upload) clears it explicitly.
  if(progressLine&&!progressLine.classList.contains('is-import-error')){
    progressLine.textContent=progress;
    // A price check is automatic for every account. Keep billing validation,
    // but do not show its transient diagnostic beneath Generate.
    progressLine.hidden=!progress||/^Checking price(?:\.{3}|…)?$/i.test(progress.trim());
  }
  const block=$('composer-generation-block'),reason=$('composer-generation-reason'),review=$('composer-review-queue');
  let message='';
  if(generateDisabled){
    if(imageSubmissionPending)message='';
    // The action button already indicates busy state. Keep upload preparation out of
    // document flow so the deck does not temporarily acquire a third row.
    else if(busy)message='';
    else if(!owner)message='Sign in to generate.';
    else if(queueBlocked)message=activeJobs.some(j=>j.status==='uncertain'&&jobProvider(j)===currentProvider())?'A previous request has an unknown status. Review it before generating again.':'The active generation limit has been reached. Wait for a job to finish.';
    else if(exactPreparing)message='Request started. You can generate another variation in a moment.';
    else if(soulNightFlashUnavailable())message='Night Flash with PV Soul is awaiting provider validation.';
    else if(isSoul2()&&!config.higgsfieldEnabled)message='Connect your Higgsfield API credential in Cloudflare. Open Identity strength for setup details.';
    else if(isSoul2()&&!hf.ready())message='Choose or create a completed Soul ID using the Soul ID control.';
    else if(isSoul2()&&!file&&!$('prompt').value.trim())message='Add a Base image or describe what you want to create.';
    else if(imageEngine==='soulpro'&&!isSoul2()&&!file)message='Add a base image.';
    else if(imageEngine==='soulpro'&&!isSoul2()&&!soulProIdentity.configured)message='Choose and save the identity reference photos.';
    else if(imageEngine==='soul'&&!soul.ready())message='Choose a trained LoRA.';
    else if(imageEngine==='soul'&&isReinterpret()&&!soul.reinterpretReady())message='This character needs a trained Reinterpret identity.';
    else if(!hasInput()&&imageEngine==='fal')message='Add one pose image, 1–4 identity photos and a prompt.';
    else if(usesReferenceGuidance()&&imageGuidance().error)message=imageGuidance().error;
    else if(moodUI.invalid(...imageMoodArguments()))message=moodUI.error(...imageMoodArguments());
    else if(!$('prompt').value.trim())message='';
  }
  // Queue details stay in the existing popover and never add a deck row.
  // A selected look without a prompt or photo already has a disabled Generate
  // button and a tooltip. Repeating the hint inline adds an unwanted third row.
  const idleMoodNeedsInput=moodUI.active()&&!imageInputReferences().length&&!$('prompt').value.trim()||(isSoul2()&&!file&&!$('prompt').value.trim());
  // Controlled Pose instructions belong to accessible hover guidance, not a
  // third row that changes the approved Image deck geometry.
  const soulNeedsSetup=window.__PV_LAB_NATIVE__!==1&&imageEngine==='soulpro'&&!isSoul2()&&(!file||!soulProIdentity.configured);
  const inlineMessage=imageEngine==='fal'||queueBlocked||exactPreparing||idleMoodNeedsInput?'':message;
  // Resolve the owner Mood/model mismatch in a dialog, without moving the deck.
  block.hidden=!inlineMessage||ownerSoulMoodMismatch()||soulNeedsSetup;reason.textContent=block.hidden?'':inlineMessage;review.hidden=true;
  const poseHint='Controlled Pose: add one Pose photo, 1–4 Identity photos, and a prompt.';
  const modelButton=$('image-composer-model');
  if(imageEngine==='fal'){
    const hint=poseHint;
    modelButton.title=hint;
    modelButton.setAttribute('aria-description',hint);
  }else{
    modelButton.removeAttribute('title');
    modelButton.removeAttribute('aria-description');
  }
  const soulHint=isSoul2()?'Generate starts the selected images after checking the live price. PV Still accepts one base photo and an optional trained character.':'';
  const description=message||(!generateDisabled?soulHint:'');
  if(description)generate.setAttribute('aria-description',description);
  else generate.removeAttribute('aria-description');
  if(web&&(!message||queueBlocked||exactPreparing||imageSubmissionPending||customerPriceIntentPending))generate.removeAttribute('title');
  else generate.title=message?(message+(queueBlocked?' Open Queue at the top right to review it.':'')):soulHint;
  syncImageReferences();
  fitImageComposerPrompt();
  syncImageGalleryEmpty();
}
function fitImageModelMenu(){
  // Natural height when all models fit. For overflow, show whole model rows
  // and preserve at least 15px of clearance below the Studio navigation.
  const menu=$('image-composer-model-menu'),trigger=$('image-composer-model'),header=$('studio-header');
  if(!menu||!trigger||menu.hidden)return;
  const available=Math.max(0,Math.floor(trigger.getBoundingClientRect().top-Math.max(0,header?.getBoundingClientRect().bottom||0)-24));
  menu.style.setProperty('--pv-model-menu-available',available+'px');
  menu.style.removeProperty('--pv-model-menu-fit');
  menu.classList.remove('has-overflow');
  const items=$('image-composer-model-items');
  if(items){
    // Measure the actual rows: descriptions can wrap on smaller viewports.
    const chrome=menu.getBoundingClientRect().height-items.getBoundingClientRect().height;
    const style=getComputedStyle(items);
    const topPadding=parseFloat(style.paddingTop)||0,bottomPadding=parseFloat(style.paddingBottom)||0;
    const space=Math.max(0,available-chrome-topPadding-bottomPadding);
    const rows=[...items.children];
    let fitted=0,rowsHeight=0;
    for(const row of rows){
      const height=row.getBoundingClientRect().height;
      if(rowsHeight+height>space+.25)break;
      rowsHeight+=height;
      fitted++;
    }
    // Keep Search visible; only the model list scrolls.
    if(fitted>0&&fitted<rows.length){
      menu.style.setProperty('--pv-model-menu-fit',Math.min(available,Math.ceil(chrome+topPadding+rowsHeight))+'px');
      menu.classList.add('has-overflow');
    }
  }
  // Clamp horizontal positioning to the visual viewport on mobile.
  menu.style.left='0px';
  const rect=menu.getBoundingClientRect(),parent=menu.parentElement.getBoundingClientRect();
  if(rect.width){
    const limit=Math.max(12,window.innerWidth-rect.width-12);
    const visualLeft=Math.max(12,Math.min(rect.left,limit));
    menu.style.left=Math.round(visualLeft-parent.left)+'px';
  }
}
window.addEventListener('resize',()=>{if(imageMenuOpen)fitImageModelMenu();});
window.visualViewport?.addEventListener('resize',()=>{if(imageMenuOpen)fitImageModelMenu();});
function closeImageModelMenu(){
  imageMenuOpen=false;$('image-composer-model-menu').hidden=true;
  $('image-composer-model').setAttribute('aria-expanded','false');
}
function populateImageModelMenu(query=''){
  const items=$('image-composer-model-items'),value=query.trim().toLowerCase();
  items.replaceChildren();
  for(const option of $('image-engine').options){
    if(option.hidden)continue;
    const publicDescriptions={flash:'Fast · up to 10 references',kling:'Kling V3 · text or one base image'};
    const model=option.value==='soulpro'&&soulProModel==='soul2'?'soul2':option.value;
    const name=option.textContent,detail=(!ownerAccount&&publicDescriptions[model])||imageModelDescriptions[model]||'Image creation';
    if(value&&!(name+' '+detail+(readProviderPolicyDetails(userId)?' provider policy':'')).toLowerCase().includes(value))continue;
    const row=document.createElement('button');row.type='button';
    row.className='composer-model-option';row.dataset.value=option.value;row.disabled=busy||option.disabled;
    row.setAttribute('role','option');row.setAttribute('aria-selected',String(option.value===imageEngine));
    const icon=document.createElement('span');icon.className='composer-model-icon';setModelIcon(icon,option.value);
    const info=document.createElement('span');info.className='composer-model-info';
    const title=document.createElement('strong');title.textContent=name;
    const heading=document.createElement('span');heading.className='composer-model-heading';heading.append(title);
    const caption=document.createElement('small');caption.textContent=detail;caption.title=detail;
    info.append(heading,caption);
    if(readProviderPolicyDetails(userId)&&['gptimage','seedream55','seedream','seedreamlite','flash','zspicy'].includes(option.value)){
      const policy=document.createElement('small');policy.className='composer-model-policy';
      policy.textContent='No additional SpicyAPI content scan. Model rules still apply.';
      info.append(policy);
    }
    const active=document.createElement('span');active.className='composer-model-check';
    active.textContent=option.value===imageEngine?'✓':'';
    row.append(icon,info,active);
    row.onclick=()=>{
      if(busy)return;
      $('image-engine').value=option.value;
      $('image-engine').dispatchEvent(new Event('change',{bubbles:true}));
      closeImageModelMenu();
    };
    items.append(row);
  }
  if(!items.children.length){
    const empty=document.createElement('p');empty.className='composer-model-no-match';
    empty.textContent='No matching models';items.append(empty);
  }
}
function toggleImageSettings(force){
  const open=typeof force==='boolean'?force:!$('app').classList.contains('image-settings-open');
  $('app').classList.toggle('image-settings-open',open);
  $('image-settings-scrim').hidden=true;
  $('composer-options').hidden=!open;
  $('image-composer-more').setAttribute('aria-expanded',String(open));
  if(open){closeImageModelMenu();closeComposerLibrary();closeComposerAddMenu();}
}
function syncImageStudioMode(){
  const isImage=tool==='image'&&!fashionActive&&!retouchActive;
  $('app').classList.toggle('image-studio-active',isImage);
  imageStudio.hidden=!isImage;
  if(!isImage){$('image-gallery-filters').open=false;sceneImageMenuClose();if(moodDiscoveryOpen)setMoodDiscoveryOpen(false);closeComposerLibrary();closeComposerAddMenu();}
  if(isImage){
    if(archive.parentElement!==$('image-gallery-host'))$('image-gallery-host').append(archive);
  }else{
    $('archive-rest-anchor').after(archive);
    closeImageModelMenu();toggleImageSettings(false);
  }
  syncImageComposer();
}
// Elements autocomplete changes only the text entry experience. Its underlying
// selected images and profiles remain in the existing private reference pipeline.
const elementSuggestions=$('scene-element-suggestions');
let elementMentionMatches=[];
// Keep accepted @Elements from being offered again when their input event
// synchronizes the prompt, while allowing another @ to open fresh suggestions.
const committedElementMentions=[];
function closeElementSuggestions(){
  elementSuggestions.hidden=true;elementSuggestions.replaceChildren();elementMentionMatches=[];
}
function elementMentionContext(){
  const field=$('image-composer-prompt');
  const cursor=field.selectionStart;
  const prefix=field.value.slice(0,cursor);
  const found=/(?:^|[\s(])@([^@\n,;]{0,70})$/.exec(prefix);
  if(!found)return null;
  const phrase=found[1],start=cursor-phrase.length-1;
  if(committedElementMentions.some(m=>m.start===start&&prefix.slice(start).startsWith(m.token)))return null;
  return {start,end:cursor,query:phrase.trim().toLocaleLowerCase()};
}
function updateElementSuggestions(){
  if(tool!=='image'||busy||!owner){closeElementSuggestions();return;}
  const found=elementMentionContext();
  if(!found){closeElementSuggestions();return;}
  const available=sceneLibrary?.items?.()||[];
  const matches=available.filter(entry=>entry.title.toLocaleLowerCase().includes(found.query)).slice(0,6);
  if(!matches.length){closeElementSuggestions();return;}
  elementMentionMatches=matches;
  elementSuggestions.replaceChildren();
  for(const entry of matches){
    const choice=document.createElement('button');choice.type='button';choice.className='scene-element-choice';
    choice.setAttribute('role','option');
    const name=document.createElement('strong');name.textContent='@'+entry.title;
    const kind=document.createElement('small');kind.textContent=entry.category.slice(0,-1)+' · '+entry.refs.length+' saved view'+(entry.refs.length===1?'':'s');
    choice.append(name,kind);
    choice.onmousedown=event=>event.preventDefault();
    choice.onclick=()=>{void chooseElementMention(entry);};
    elementSuggestions.append(choice);
  }
  elementSuggestions.hidden=false;
}
async function chooseElementMention(entry){
  const field=$('image-composer-prompt'),found=elementMentionContext();
  if(!found){closeElementSuggestions();return;}
  const token='@'+entry.title;
  field.value=field.value.slice(0,found.start)+token+field.value.slice(found.end);
  committedElementMentions.push({start:found.start,token});
  const cursor=found.start+token.length;
  field.focus();field.setSelectionRange(cursor,cursor);
  closeElementSuggestions();
  field.dispatchEvent(new Event('input',{bubbles:true}));
  await sceneLibrary?.useById?.(entry.id);
}
$('image-composer-prompt').addEventListener('keydown',event=>{
  if(elementSuggestions.hidden)return;
  if(event.key==='Escape'){closeElementSuggestions();event.stopPropagation();}
  if(event.key==='Enter'&&elementMentionMatches.length){
    event.preventDefault();void chooseElementMention(elementMentionMatches[0]);
  }
});
document.addEventListener('pointerdown',event=>{
  if(!event.target.closest('#scene-element-suggestions,#image-composer-prompt'))
    closeElementSuggestions();
});
$('image-composer-prompt').addEventListener('input',event=>{
  if(busy)return;
  const textbox=$('image-composer-prompt');
  const pastedAtEnd=event.inputType==='insertFromPaste'&&textbox.selectionEnd===textbox.value.length;
  // Removing or changing a selected mention makes it eligible again.
  for(let i=committedElementMentions.length-1;i>=0;i--){
    const mention=committedElementMentions[i];
    if(textbox.value.slice(mention.start,mention.start+mention.token.length)!==mention.token)
      committedElementMentions.splice(i,1);
  }
  $('prompt').value=textbox.value;
  $('prompt').dispatchEvent(new Event('input',{bubbles:true}));
  updateElementSuggestions();
  // A long paste at the end should land on the newest lines, not on the first.
  // Wait for the normal composer sync to fit the field, then scroll the field only.
  if(pastedAtEnd)requestAnimationFrame(()=>{
    if(document.activeElement!==textbox)return;
    fitImageComposerPrompt();
    textbox.scrollTop=textbox.scrollHeight;
  });
});
for(const [copy,real] of [
  ['image-composer-ratio','ratio'],['image-composer-resolution','resolution'],
  ['image-composer-count','image-count']
]){
  // Keep the visible composer authoritative for every explicit user selection.
  // Some browsers fire input before change on selects; handle both consistently.
  const syncFromComposer=()=>{
    if(busy)return;
    const next=$(copy).value;
    const stillRatio=copy==='image-composer-ratio'&&isSoul2();
    const control=$(stillRatio?'hf-bar-ratio':real);
    const option=[...control.options].find(option=>option.value===next);
    if(!option||option.disabled||control.value===next)return;
    control.value=next;
    // Soul 2 owns a change handler that marks explicit/manual ratio selection
    // and refreshes its real Higgsfield quote. Other model mirrors keep input.
    control.dispatchEvent(new Event(stillRatio?'change':'input',{bubbles:true}));
  };
  $(copy).addEventListener('input',syncFromComposer);
  $(copy).addEventListener('change',syncFromComposer);
}
for(const [id,step] of [['image-composer-count-decrease',-1],['image-composer-count-increase',1]]){
  $(id).addEventListener('click',()=>{
    if(busy||$('image-composer-count-wrap').hidden)return;
    const mirror=$('image-composer-count');
    const choices=[...mirror.options].map(option=>option.value);
    const next=choices[choices.indexOf(mirror.value)+step];
    if(!next)return;
    mirror.value=next;
    // Existing mirror input propagation updates the real selector and credit quote.
    mirror.dispatchEvent(new Event('input',{bubbles:true}));
  });
}
$('composer-review-queue').onclick=()=>{$('active').open=true;$('active').scrollIntoView({behavior:'smooth',block:'start'});$('active').querySelector('summary')?.focus();};
const imageGenerateButton=$('image-composer-generate');
const imageQueueAction=()=>imageGenerateButton.dataset.queueBlocked==='true';
let imageQueuePress=false;
// A slot can open between press and click. A blocked press must never submit a job.
imageGenerateButton.addEventListener('pointerdown',()=>{imageQueuePress=imageQueueAction();});
imageGenerateButton.addEventListener('pointercancel',()=>{imageQueuePress=false;});
imageGenerateButton.addEventListener('keydown',event=>{
  if(event.key!=='Enter'&&event.key!==' ')return;
  if(event.repeat){
    if(imageQueuePress||imageQueueAction())event.preventDefault();
    return;
  }
  imageQueuePress=imageQueueAction();
});
imageGenerateButton.onclick=({currentTarget:button})=>{
  const blockedPress=imageQueuePress||imageQueueAction();
  imageQueuePress=false;
  if(button.disabled||busy||tool!=='image')return;
  if(blockedPress||submissionBlocked()){
    const interrupted=activeJobs.some(j=>j.status==='uncertain'&&jobProvider(j)===currentProvider())&&
      !(customerMode&&currentProvider()==='gemini');
    showImageComposerError(interrupted?'A previous request has an unknown status. Review Queue before generating again.':
      'Concurrent generation limit reached. Please wait for an active generation to finish.');
    const status=$('image-composer-status'),notice=status?.firstElementChild;
    if(notice)setTimeout(()=>{if(status.firstElementChild===notice)clearImageComposerNotice();},4500);
    return;
  }
  // Show prices only after the customer's explicit Generate click, keeping
  // the editor and references intact. Never attempt unpaid provider work.
  if(customerMode&&customerBillingReady&&window.__PV_LAB_NATIVE__!==1&&
     (customerCreditBalance<=0||customerTrialGenerationPaused&&!customerGenerationReady)){
    void pricingOverlay.open();
    return;
  }
  if(!$('generate').disabled)$('generate').click();
};
$('image-composer-moods-clear').onclick=event=>{
  event.preventDefault();event.stopPropagation();
  if(!busy&&moodUI.active())moodUI.clear();
};
$('image-composer-edit-area').onclick=()=>{
  if(busy||tool!=='image')return;
  const photo=imageBaseForRetouch();
  void openRetouch({file:photo?.file||null,id:photo?.id||null});
};
function openComposerPhotoInput(){
  const input=imageEngine==='soulpro'||isReinterpret()?$('soul-base-image'):$('reference-images');
  if(input&&!input.disabled)input.click();
}
$('image-composer-add').onclick=()=>{
  if(busy)return;
  if(imageEngine==='soul'&&!isReinterpret()){$('composer-character').click();return;}
  closeComposerLibrary();closeImageModelMenu();closeReferenceIntent();toggleImageSettings(false);moodUI.close();
  openComposerPhotoInput();
};
$('composer-add-saved-toggle').onclick=()=>{
  if(busy)return;
  if(window.__PV_LAB_NATIVE__!==1&&tool==='image'&&!['soul','soulpro'].includes(imageEngine)){
    if(packStudio.isOpen()){packStudio.close();return;}
    closeReferenceIntent();moodUI.close();closeImageModelMenu();toggleImageSettings(false);closeComposerLibrary();
    packStudio.open();
    $('composer-add-saved-toggle').setAttribute('aria-expanded','true');
    return;
  }
  if(!$('composer-library').hidden){closeComposerLibrary();return;}
  openComposerLibrary();
};
$('image-composer-more').onclick=()=>toggleImageSettings();
$('image-settings-scrim').onclick=()=>toggleImageSettings(false);
$('image-composer-model').onclick=()=>{
  moodUI.close();
  if(busy)return;
  closeComposerAddMenu();closeComposerLibrary();toggleImageSettings(false);
  imageMenuOpen=!imageMenuOpen;
  if(imageMenuOpen)closeReferenceIntent();
  $('image-composer-model-menu').hidden=!imageMenuOpen;
  $('image-composer-model').setAttribute('aria-expanded',String(imageMenuOpen));
  if(imageMenuOpen){$('image-composer-model-search').value='';populateImageModelMenu();fitImageModelMenu();$('image-composer-model-search').focus();}
};
$('image-composer-model-search').oninput=()=>{populateImageModelMenu($('image-composer-model-search').value);$('image-composer-model-items').scrollTop=0;fitImageModelMenu();};
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){moodUI.close();if($('soul-pro-identity-dialog').open){$('soul-pro-identity-dialog').close();return;}closeComposerAddMenu();closeImageModelMenu();toggleImageSettings(false);closeComposerLibrary();}
});
document.addEventListener('click',e=>{
  if(imageMenuOpen&&!e.target.closest('.composer-model-wrap'))closeImageModelMenu();
  if(!$('composer-options').hidden&&!e.target.closest('#composer-options,#image-composer-more'))toggleImageSettings(false);
  if(!e.target.closest('#composer-moods,#image-composer-moods'))moodUI.close();
});
const HISTORY_IMAGE_DRAG_TYPE='application/x-pvlab-history-asset';
let historyDragTicket=null;
imageComposer.addEventListener('dragover',e=>{
  const types=Array.from(e.dataTransfer?.types||[]);
  if(types.includes('Files')||types.includes(HISTORY_IMAGE_DRAG_TYPE)){
    e.preventDefault();
    e.dataTransfer.dropEffect='copy';
    imageComposer.classList.add('is-dragging');
  }
});
imageComposer.addEventListener('dragleave',e=>{
  if(!imageComposer.contains(e.relatedTarget))imageComposer.classList.remove('is-dragging');
});
imageComposer.addEventListener('drop',e=>{
  e.preventDefault();imageComposer.classList.remove('is-dragging');
  if(!owner||tool!=='image')return;
  if(busy){notify('Please wait for the current action to finish before adding a reference.',true);return;}
  if(imageEngine==='zspicy'){notify('Z-Image creates from text only. Your photos are saved for when you switch back to an image model.',true);return;}
  // History uses small 480px gallery WebPs. Native image dragging may include
  // that thumbnail as a File, even when the saved original is much larger.
  // Prefer the authenticated saved output ID over the browser's preview file.
  if(Array.from(e.dataTransfer?.types||[]).includes(HISTORY_IMAGE_DRAG_TYPE)){
    const assetId=e.dataTransfer.getData(HISTORY_IMAGE_DRAG_TYPE);
    const ticket=historyDragTicket;historyDragTicket=null;
    const available=/^[a-z0-9_-]{8,128}$/i.test(assetId)&&
      ((ticket?.id===assetId&&ticket.epoch===epoch)||
      [...$('history').querySelectorAll('.history-media.is-result img[data-asset]')]
        .some(img=>img.dataset.asset===assetId&&img.dataset.result==='true'));
    if(!available){
      notify('Could not locate that original in History. Refresh the gallery and try again.',true);
      return;
    }
    const session=epoch,selectedModel=imageEngine;
    void action(async()=>{
      const original=await assetFile(assetId,'history-image');
      if(!owner||session!==epoch||tool!=='image'||imageEngine!==selectedModel)return;
      if(imageEngine==='soulpro')await setImage(original,assetId);
      else await addReferences([original],[assetId]);
      syncImageComposer();
    });
    return;
  }
  const list=[...(e.dataTransfer?.files||[])];
  // External file drops retain existing validation and reference behavior.
  if(!list.length)return;
  const unsupported=window.__PV_LAB_NATIVE__===1?null:list.find(f=>!['image/jpeg','image/png','image/webp'].includes(f.type));
  if(unsupported){notify('Unsupported image format: '+(unsupported.name||'file')+'. Use JPG, PNG or WebP.',true);return;}
  void action(async()=>{
    if(imageEngine==='soulpro'){
      if(list.length!==1)throw new Error('Choose exactly one base image for Soul Pro.');
      await setImage(list[0]);
    }else await addReferences(list);
    syncImageComposer();
  });
});
$('image-composer-prompt').addEventListener('paste',e=>{
  const files=[...(e.clipboardData?.files||[])].filter(f=>f.type.startsWith('image/'));
  if(!files.length||busy||!owner)return;
  e.preventDefault();
  if(imageEngine==='zspicy'){notify('Z-Image creates from text only. Switch models to reuse your saved photos.',true);return;}
  void action(async()=>{if(imageEngine==='soulpro')await setImage(files[0]);else await addReferences(files);});
});


/* Video Studio: the composer remains pinned while the center history stream scrolls.
   The existing stage, History cards and backend are moved, not duplicated. */
const videoFeedCenter=$('video-feed-center');
const videoInspector=$('video-inspector');
const mainWorkspace=document.querySelector('#app>.workspace');
const mediaStage=mainWorkspace.querySelector('.stage');
const videoJobCache=new Map();
let selectedVideoJob=null;
let videoDetailPromptKey='',videoDetailPromptExpanded=false;
// Clear and explicit Create mode changes keep the invitation visible until the
// user chooses a saved video or starts a new generation. Never bill or submit here.
let videoHistoryAutoSuppressed=false;
let videoStartFrameHandoff=false;
let videoSelectionRevision=0;
let videoLoadJobId=null,videoLoadErrorJobId=null;

/* Effects reuses the existing Video quote, submit, history and credit pipeline. */
let effectViewOpen=false,activeVideoEffect=null,effectGalleryTicket=0,applyingVideoEffect=false,effectsReturnScrollY=0;
const studioDocumentTitle=document.title;
const effectPicker=$('effect-gallery-picker'),effectPickerUrls=new Set();
function setEffectsGalleryTab(next,{scroll=true}={}){
  // Fashion and Video are separate collections, not scroll anchors within one page.
  const fashion=next==='fashion';
  $('video-effects-video-panel').hidden=fashion;
  $('fashion-effects-section').hidden=!fashion;
  $('effects-tab-video').setAttribute('aria-selected',String(!fashion));
  $('effects-tab-fashion').setAttribute('aria-selected',String(fashion));
  const preview=$('fashion-effects-section').querySelector('video.fashion-effect-preview');
  if(preview){
    if(fashion&&effectViewOpen&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      preview.play().catch(()=>{});
    else preview.pause();
  }
  // Old anchor links must never leave this Effects route scrolled into a clipped state.
  if(location.hash==='#fashion-effects-section'||location.hash==='#video-effects-explore'){
    const url=new URL(location.href);url.hash='';
    history.replaceState(history.state,'',url);
  }
  if(scroll&&effectViewOpen)window.scrollTo({top:0,behavior:'instant'});
}
function refreshEffectsView(){
  // "owner" means signed-in here. The server-verified session "owner: true" is separate.
  const effectsAllowed=owner&&ownerAccount;
  $('tool-effects').hidden=!effectsAllowed;
  if(!effectsAllowed){
    effectViewOpen=false;
    activeVideoEffect=null;
    // Direct /studio?effects=1 links must not open a public work-in-progress.
    if(owner&&new URLSearchParams(location.search).has('effects'))updateEffectUrl(false);
  }
  const explorer=effectViewOpen&&effectsAllowed&&tool==='video'&&!fashionActive&&!retouchActive&&!assetLibrary?.active();
  // Effects replaces the visible Studio document. Only its own page can scroll.
  document.body.classList.toggle('pv-effects-page',explorer);
  document.title=explorer?'Effects | PV LAB':studioDocumentTitle;
  $('app').classList.toggle('effects-explore-active',explorer);
  $('video-effects-explore').hidden=!explorer;
  if(!explorer)$('fashion-effects-section').querySelector('video.fashion-effect-preview')?.pause();
  mainWorkspace.hidden=explorer;
  const chip=!!activeVideoEffect&&owner&&tool==='video'&&!explorer&&mode===activeVideoEffect.mode&&engine===activeVideoEffect.engine;
  $('video-effect-active').hidden=!chip;
  if(chip)$('video-effect-name').textContent=activeVideoEffect.name+($('prompt').value.trim()===activeVideoEffect.prompt?'':' · Edited');
  $('tool-effects').classList.toggle('active',explorer);
  $('tool-effects').setAttribute('aria-pressed',String(explorer));
  if(tool==='video'){
    $('tool-video').classList.toggle('active',!explorer);
    $('tool-video').setAttribute('aria-pressed',String(!explorer));
  }
}
function updateEffectUrl(open){
  const url=new URL(location.href);
  if(open)url.searchParams.set('effects','1');else url.searchParams.delete('effects');
  if(url.href!==location.href)history.replaceState(history.state,'',url);
}
function closeEffectsView({restoreScroll=false}={}){
  const wasOpen=effectViewOpen;
  effectViewOpen=false;updateEffectUrl(false);refreshEffectsView();
  if(wasOpen)window.scrollTo({top:restoreScroll?effectsReturnScrollY:0,behavior:'instant'});
}
function openEffectsView({scroll=true}={}){
  if(!owner||!ownerAccount||busy)return;
  if(tool!=='video')setTool('video');
  if(!effectViewOpen)effectsReturnScrollY=window.scrollY;
  effectViewOpen=true;updateEffectUrl(true);
  setEffectsGalleryTab('video',{scroll:false});
  refreshEffectsView();
  // Never scroll the Video canvas into view when entering the Effects route.
  if(scroll)window.scrollTo({top:0,behavior:'instant'});
}
function clearEffectPickerUrls(){
  ++effectGalleryTicket;
  for(const url of effectPickerUrls)URL.revokeObjectURL(url);
  effectPickerUrls.clear();$('effect-gallery-picker-grid').replaceChildren();
}
function closeEffectPicker(){if(effectPicker.open)effectPicker.close();else clearEffectPickerUrls();}
effectPicker.addEventListener('close',clearEffectPickerUrls);
$('effect-gallery-picker-close').onclick=closeEffectPicker;
async function openEffectImagePicker(){
  if(!owner||!ownerAccount||tool!=='video'||busy)return;
  clearEffectPickerUrls();
  const ticket=effectGalleryTicket,requestEpoch=epoch,grid=$('effect-gallery-picker-grid'),status=$('effect-gallery-picker-status');
  status.textContent='Loading your saved images…';effectPicker.showModal();
  try{
    const jobs=[],seen=new Set();let cursor=null;
    for(let page=0;page<5&&jobs.length<24;page++){
      const q=new URLSearchParams();
      if(cursor?.before&&cursor?.afterId){q.set('before',cursor.before);q.set('afterId',cursor.afterId);}
      const data=await api('/api/jobs?'+q.toString());
      if(!owner||requestEpoch!==epoch||ticket!==effectGalleryTicket)return;
      for(const job of data.jobs||[]){
        if(job.settings?.type!=='image'||job.status!=='completed'||!job.outputId||seen.has(job.outputId))continue;
        seen.add(job.outputId);jobs.push(job);if(jobs.length===24)break;
      }
      cursor=data.next;if(!cursor)break;
    }
    if(!jobs.length){status.textContent='No completed images in recent History. You can upload a photograph instead.';return;}
    status.textContent='Choose one of your '+jobs.length+' recent images. The full-resolution original will be used.';
    let selecting=false,nextThumb=0;
    const thumbnails=[];
    for(const job of jobs){
      const button=document.createElement('button');button.type='button';button.className='effect-gallery-choice';
      button.setAttribute('aria-label','Use saved photograph in the selected video template');
      const img=document.createElement('img');img.alt='Saved image preview';img.loading='lazy';
      const title=document.createElement('span');title.textContent=(job.settings?.engine||'Image')+' · Open';
      button.append(img,title);grid.append(button);thumbnails.push({id:job.outputId,img});
      button.onclick=()=>{
        if(selecting||!owner||requestEpoch!==epoch)return;
        selecting=true;status.textContent='Loading the full-resolution photograph…';
        void action(async()=>{
          try{
            const original=await assetFile(job.outputId,'effect-start-frame');
            if(!owner||requestEpoch!==epoch||ticket!==effectGalleryTicket)return;
            if(activeVideoEffect?.mode==='transform'&&mode==='transform'){
              await addReferences([original],[job.outputId],[{role:'identity'}]);
              closeEffectPicker();
              notify('Saved identity photograph attached. Review the video and exact credit quote before generating.');
            }else if(await setImage(original,job.outputId)){
              closeEffectPicker();
              notify('Saved photograph loaded as your start frame. Review the motion prompt and live price to generate.');
            }
          }finally{selecting=false;if(effectPicker.open)status.textContent='Choose a saved image.';}
        });
      };
    }
    const workers=Array.from({length:4},async()=>{
      while(nextThumb<thumbnails.length){
        const item=thumbnails[nextThumb++];
        try{
          const blob=await assetThumbnailBlob(item.id);
          if(!owner||requestEpoch!==epoch||ticket!==effectGalleryTicket)return;
          const url=URL.createObjectURL(blob);effectPickerUrls.add(url);item.img.src=url;
        }catch{/* Original remains selectable if its thumbnail is unavailable. */}
      }
    });
    void Promise.all(workers);
  }catch(error){
    if(owner&&requestEpoch===epoch&&ticket===effectGalleryTicket)status.textContent='Could not open Gallery: '+error.message;
  }
}
async function chooseVideoEffect(id,identityPhoto=null){
  if(!owner||!ownerAccount||busy)return;
  const resolved=resolveVideoEffect(id,config.videoEngines);
  if(!resolved.ok)throw new Error(resolved.message);
  const {effect,settings:plan}=resolved;
  const choice=identityPhoto&&!Array.isArray(identityPhoto)&&Array.isArray(identityPhoto.photos)?identityPhoto:null;
  const photos=choice?choice.photos:Array.isArray(identityPhoto)?identityPhoto:(identityPhoto?[identityPhoto]:[]);
  const subject=effect.selectableRoles?choice?.replace:null;
  if(effect.selectableRoles&&(!['woman','man','both'].includes(subject)||photos.length!==(subject==='both'?2:1)))
    throw new Error('Choose the correct person to replace and upload the matching photo(s).');
  if(effect.photoSlots===2&&!effect.selectableRoles&&photos.length!==2)throw new Error('Night Drive Duo requires a woman photo and a man photo.');
  if(plan.mode!=='transform')throw new Error('This template requires the Transform editor.');
  if(tool!=='video')setTool('video');
  const replaceExisting=!!file||!!lastFile||references.length>0||mediaRefs.count()>0;
  if(replaceExisting&&!confirm('Load '+effect.name+' and replace current unsaved Video inputs? Saved History remains unchanged.'))return;
  // Read the owner-provided template video before changing the current editor.
  // The media reference module performs the normal 20 MiB / 4-30s checks.
  const session=epoch;
  let response;
  try{response=await fetch(effect.previewVideo,{mode:'cors',credentials:'omit'});}
  catch{throw new Error(effect.name+' video could not be loaded. Your existing Video work was not changed.');}
  if(!response.ok)throw new Error(effect.name+' video is unavailable ('+response.status+'). Your Video work was not changed.');
  const declaredSize=Number(response.headers.get('content-length'))||0;
  if(declaredSize>20*1048576)throw new Error('The template video exceeds the supported Transform source limit.');
  const clip=await response.blob();
  if(!clip.size||clip.size>20*1048576)throw new Error('The template source is not a valid video under 20 MiB.');
  if(!owner||!ownerAccount||epoch!==session||!effectViewOpen)throw new Error('Your session or page changed while loading the template.');
  const sourceVideo=new File([clip],effect.sourceFilename,{type:'video/mp4'});
  if(replaceExisting)clearMedia();
  if(engine!==plan.engine){
    $('video-engine').value=plan.engine;
    $('video-engine').onchange();
    if(engine!==plan.engine)throw new Error('Seedance 2.5 Transform is not enabled. Nothing generated.');
  }
  setMode('transform');
  $('duration').value=String(plan.duration);
  $('resolution').value=plan.resolution;
  $('audio').checked=plan.audio;
  const womanSide=effect.subjectSides?.woman||'left',manSide=effect.subjectSides?.man||'right';
  const layoutDirective=womanSide==='right'&&manSide==='left'?'SUBJECT-LAYOUT: MAN-LEFT WOMAN-RIGHT. ':'';
  $('prompt').value=effect.selectableRoles
    ?(subject==='both'?'TWO-SUBJECT TEMPLATE: ':subject==='woman'?'SINGLE-SUBJECT TEMPLATE: WOMAN: ':'SINGLE-SUBJECT TEMPLATE: MAN: ')+layoutDirective+plan.prompt
    :plan.prompt;
  $('seed').value='';
  await mediaRefs.addVideoFiles([sourceVideo]);
  if(photos.length){
    const labels=effect.selectableRoles?(subject==='both'?[
      {role:'identity',note:'@Image1 is only the woman on frame '+womanSide.toUpperCase()+'.'},
      {role:'identity',note:'@Image2 is only the man on frame '+manSide.toUpperCase()+'.'}
    ]:[{role:'identity',note:subject==='woman'?'@Image1 is only the woman on frame '+womanSide.toUpperCase()+'.':'@Image1 is only the man on frame '+manSide.toUpperCase()+'.'}])
      :effect.photoSlots===2?[
        {role:'identity',note:'ONLY the woman seated on the LEFT, mapping @Image1.'},
        {role:'identity',note:'ONLY the man seated on the RIGHT, mapping @Image2.'}
      ]:[];
    await addReferences(photos,[],labels);
  }
  activeVideoEffect=effect;
  closeEffectsView();update();refreshEffectsView();
  notify(effect.name+' is ready in Transform. '+(effect.selectableRoles?(subject==='both'?'Both characters selected.':'Replace '+subject+' selected.'):effect.photoSlots===2?'Both separately mapped identity photos are attached.':photos.length?'Your identity photo is attached.':'Add your identity photograph.')+' Review the exact credit price before Generate.');
}
mountVideoEffectsGallery($('video-effects-grid'),(id,photo)=>{
  if(applyingVideoEffect||busy||!owner||!ownerAccount)return;
  applyingVideoEffect=true;
  void chooseVideoEffect(id,photo).catch(error=>{if(owner)notify(error.message,true);}).finally(()=>{
    applyingVideoEffect=false;
  });
},message=>{if(owner&&ownerAccount)notify(message,true);});
$('effects-tab-video').onclick=()=>setEffectsGalleryTab('video');
$('effects-tab-fashion').onclick=()=>setEffectsGalleryTab('fashion');
$('tool-effects').onclick=()=>openEffectsView();
$('video-effects-custom').onclick=closeEffectsView;
$('video-effect-change').onclick=()=>openEffectsView();
$('video-effect-upload').onclick=()=>{if(!owner||!ownerAccount||busy)return;if(activeVideoEffect?.mode==='transform'&&mode==='transform')$('reference-images').click();else if(!$('image').disabled)$('image').click();};
$('video-effect-from-gallery').onclick=()=>void openEffectImagePicker();
$('prompt').addEventListener('input',refreshEffectsView);

function bringVideoPlayerIntoView(){
  if(tool!=='video')return;
  // The history feed scrolls independently on desktop, so opening a video
  // without returning to the player above makes its cards appear unresponsive.
  videoFeedCenter.scrollTo({top:0,behavior:'instant'});
  if(window.matchMedia('(max-width:820px)').matches)
    mediaStage.scrollIntoView({behavior:'instant',block:'start'});
}
function showVideoJobStage(job){
  if(tool!=='video'||!job||job.settings?.type!=='video')return;
  const status=String(job.status||'submitting');
  const phase=status==='completed'
    ?!hasResult(job)?'missing':videoLoadErrorJobId===job.id?'load-error':videoLoadJobId===job.id?'loading':'completed'
    :status;
  const states={
    submitting:['Submitting','Starting your video','Your confirmed request is being submitted.'],
    queued:['Queued','Video queued','Waiting for the video model to begin processing.'],
    running:['Generating','Generating video','Your video is being created. You can leave this page and return to History.'],
    saving:['Finalizing','Finishing your video','Saving your result to private History.'],
    uncertain:['Review needed','Status unconfirmed','Check History before submitting another paid generation.'],
    failed:['Failed','Video generation failed','No video was returned. Review this record in History before trying again.'],
    resolved:['Unavailable','Video unavailable','This request did not produce a downloadable video.'],
    completed:['Saved','Video saved in History','Select the video thumbnail to open the player.'],
    loading:['Loading','Opening video','Loading the saved video for playback.'],
    'load-error':['Unavailable','Could not open video','The saved video could not be loaded. Select its thumbnail to retry.'],
    missing:['Unavailable','Video file unavailable','This job is marked completed, but no saved video file is available.']
  };
  const words=states[phase]||['Processing','Generating video','Your request is in progress.'];
  const stage=$('video-job-stage');
  if(job.outputId&&resultId===job.outputId&&resultUrl){stage.hidden=true;return;}
  stage.dataset.phase=phase;
  $('video-job-stage-state').textContent=words[0];
  $('video-job-stage-title').textContent=words[1];
  $('video-job-stage-message').textContent=words[2];
  const details=job.settings||{};
  $('video-job-stage-meta').textContent=[
    videoLabel(details),
    details.duration?details.duration+' sec':null,
    details.resolution?String(details.resolution).toUpperCase():null,
    details.aspectRatio&&details.aspectRatio!=='auto'?details.aspectRatio:null
  ].filter(Boolean).join(' · ');
  $('preview').hidden=true;$('video').pause();$('video').hidden=true;
  $('empty').hidden=true;$('download').hidden=true;
  $('preview-label').textContent=words[0]+' / Video';
  stage.hidden=false;
  if(!job.id){
    $('video-inspector-selected').hidden=true;
    $('video-inspector-empty').hidden=false;
    $('video-detail-status').textContent=words[0];
    // Preserve Current scene fields used by the live inspector renderer.
    $('video-inspector-empty').querySelector('.pv-video-sidebar-footnote').textContent=words[2];
  }
}
// The Video inspector only previews the real media bound to the selected job.
// Every thumbnail uses PV LAB's authenticated private-thumbnail helper.
function updateVideoInspectorReferences(job){
  const section=$('pv-video-detail-references'),strip=$('pv-video-detail-reference-strip');
  if(!section||!strip)return;
  const setting=job?.settings||{};
  const ids=Array.isArray(setting.referenceSourceIds)?setting.referenceSourceIds.filter(Boolean).slice(0,8):[];
  if(!ids.length&&setting.mode==='start'&&job?.sourceId)ids.push(job.sourceId);
  const key=job?.id?job.id+':'+ids.join(','):'';
  section.hidden=!ids.length;
  if(strip.dataset.key===key)return;
  strip.dataset.key=key;
  strip.replaceChildren();
  for(let i=0;i<ids.length;i++){
    const tile=document.createElement('div');
    tile.className='pv-video-ref-thumb';
    const role=setting.referenceRoles?.[i]?.role||'image';
    tile.title='Original '+role+' reference '+(i+1);
    tile.setAttribute('aria-label','Original '+role+' reference '+(i+1));
    strip.append(tile);
    composerAssetPhoto(tile,ids[i]);
  }
}
function syncVideoDetailPromptToggle(){
  const prompt=$('video-detail-prompt'),toggle=$('video-detail-prompt-toggle');
  if(!selectedVideoJob||$('video-inspector-selected').hidden){
    toggle.hidden=true;
    return;
  }
  toggle.hidden=!(videoDetailPromptExpanded||prompt.scrollHeight>prompt.clientHeight+2);
  toggle.textContent=videoDetailPromptExpanded?'Show less':'Show more';
  toggle.setAttribute('aria-expanded',String(videoDetailPromptExpanded));
}
// Display the aspect of the actual saved file when its dimensions are known.
// An "auto" generation setting alone does not describe a finished portrait film.
function displaySavedVideoRatio(job){
  const video=$('video');
  let width=0,height=0;
  if(job?.outputId&&resultId===job.outputId&&video?.videoWidth>0&&video?.videoHeight>0){
    width=video.videoWidth;height=video.videoHeight;
  }else{
    const geometry=job?.settings?.galleryDimensions;
    if(geometry?.assetId===job?.outputId&&geometry?.width>0&&geometry?.height>0){
      width=geometry.width;height=geometry.height;
    }
  }
  if(width>0&&height>0){
    const actual=width/height;
    const common=[[16,9],[9,16],[1,1],[4,3],[3,4],[3,2],[2,3],[21,9]];
    let closest=null,difference=Infinity;
    for(const [w,h] of common){
      const error=Math.abs(Math.log(actual/(w/h)));
      if(error<difference){closest=w+':'+h;difference=error;}
    }
    if(difference<0.045)return closest;
    const gcd=(a,b)=>b?gcd(b,a%b):a;
    const divisor=gcd(Math.round(width),Math.round(height));
    return Math.round(width)/divisor+':'+Math.round(height)/divisor;
  }
  return String(job?.settings?.aspectRatio||'Source');
}
function updateVideoInspector(job){
  if(!videoInspector)return;
  const isSelected=tool==='video'&&!!job;
  $('app').classList.toggle('pv-video-history-selected',isSelected);
  const back=$('pv-video-history-back');if(back)back.hidden=!isSelected;
  $('video-inspector-empty').hidden=!!job;
  $('video-inspector-selected').hidden=!job;
  const actionsMenu=$('pv-video-scene-actions');
  if(actionsMenu){
    const key=job?.id||'';
    if(actionsMenu.dataset.record!==key)actionsMenu.open=false;
    actionsMenu.dataset.record=key;
    actionsMenu.hidden=!job;
  }
  updateVideoInspectorReferences(job);
  if(!job){
    videoDetailPromptKey='';videoDetailPromptExpanded=false;
    $('video-detail-copy-prompt').hidden=true;
    $('video-detail-prompt-toggle').hidden=true;
    $('video-detail-prompt').classList.remove('is-expanded');
    $('video-detail-status').textContent=videoStartFrameHandoff&&file?'Start frame':'';
    const sceneFoot=$('video-inspector-empty').querySelector('.pv-video-sidebar-footnote');
    if(sceneFoot)sceneFoot.textContent=tool==='video'&&mode==='start'&&!!file?'Start frame ready. Describe its motion to generate a video.':'Settings for your next video. Nothing has been generated.';
    for(const card of $('history').querySelectorAll('.is-current-video'))card.classList.remove('is-current-video');
    return;
  }
  const settings=job.settings||{},ready=hasResult(job);
  $('video-detail-status').textContent=jobCreditNotice(job)|| (job.status==='failed'&&isContentRestriction(job.error)?'Restricted':String(job.status||'').replace(/^./,c=>c.toUpperCase()));
  $('video-detail-model').textContent=videoLabel(settings);
  const savedPrompt=settings.prompt||'No motion direction saved.';
  const promptKey=String(job.id||'')+'\n'+savedPrompt;
  if(promptKey!==videoDetailPromptKey){
    videoDetailPromptKey=promptKey;videoDetailPromptExpanded=false;
    const copy=$('video-detail-copy-prompt');
    copy.dataset.tip='Copy prompt';copy.title='Copy prompt';
    copy.setAttribute('aria-label','Copy prompt');copy.classList.remove('is-copied');
  }
  const copy=$('video-detail-copy-prompt');
  copy.hidden=!(typeof settings.prompt==='string'&&settings.prompt.trim());
  $('video-detail-prompt').textContent=savedPrompt;
  $('video-detail-prompt').classList.toggle('is-expanded',videoDetailPromptExpanded);
  const seconds=Number(settings.duration);
  $('video-detail-duration').textContent=Number.isFinite(seconds)&&seconds>0?seconds.toFixed(1)+'s':'Not set';
  $('video-detail-resolution').textContent=String(settings.resolution||'Not set').toLowerCase();
  $('video-detail-ratio').textContent=displaySavedVideoRatio(job);
  $('video-detail-date').textContent=detailDate(job.createdAt);
  const extendCostRow=$('video-detail-cost-row');
  if(extendCostRow){
    const show=job.settings?.engine==='seedance'&&job.settings?.mode==='extend';
    extendCostRow.hidden=!show;
    if(show){
      const actual=job.settledUsd;
      $('video-detail-cost-label').textContent=customerMode?'PV LAB credits':'SpicyAPI final cost';
      $('video-detail-cost').textContent=customerMode
        ?(jobCreditsReturned(job)?'Refunded':wallet.jobCharge(job))
        :actual!==null&&actual!==undefined&&Number.isFinite(actual)
          ?money(actual)+' · Settled'
          :job.status==='completed'?'Awaiting final supplier settlement'
            :job.status==='failed'?'Final supplier billing not reported'
              :'Final supplier charge not yet reported';
    }
  }
  requestAnimationFrame(()=>{
    if(selectedVideoJob?.id===job.id&&videoDetailPromptKey===promptKey)syncVideoDetailPromptToggle();
  });
  $('video-detail-watch').disabled=!ready;
  $('video-detail-download').disabled=!ready;
  $('video-detail-delete').disabled=activeStates.has(job.status);
  fillDetailExtraActions(job,'video');
  for(const card of $('history').querySelectorAll('.card[data-kind="video"]'))
    card.classList.toggle('is-current-video',card.dataset.job===job.id);
}
function showVideoHistoryRecord(job,{play=true,reveal=false}={}){
  if(!job||!owner)return;
  if(selectedVideoJob?.id&&selectedVideoJob.id!==job.id)++previewRevision;
  videoHistoryAutoSuppressed=false;
  videoStartFrameHandoff=false;
  selectedVideoJob=job;
  const selection=++videoSelectionRevision;
  const alreadyLoaded=!!(resultUrl&&resultId===job.outputId);
  const load=play&&hasResult(job)&&!alreadyLoaded;
  videoLoadJobId=load?job.id:null;
  videoLoadErrorJobId=null;
  updateVideoInspector(job);
  if(tool==='video'){
    if(autoPreview?.id&&autoPreview.id!==job.id)autoPreview=null;
    if(resultUrl&&resultId!==job.outputId)clearResult();
    showVideoJobStage(job);
    if(reveal)bringVideoPlayerIntoView();
    update(); // Clear stays available while a saved video is loading.
    if(load)void viewMedia(async()=>{
      try{await openVideo(job,{scroll:false});}
      catch(error){
        if(tool==='video'&&selection===videoSelectionRevision&&selectedVideoJob?.id===job.id){
          videoLoadErrorJobId=job.id;
          showVideoJobStage(job);
        }
        throw error;
      }finally{
        if(selection===videoSelectionRevision&&selectedVideoJob?.id===job.id){
          videoLoadJobId=null;
          if(tool==='video'&&(!resultUrl||resultId!==job.outputId))showVideoJobStage(job);
        }
      }
    });
  }
}
// History opens the latest completed video by default, without autoplay.
// A manually chosen video stays selected across refreshes; Clear/Back restores
// the original creation artwork until another video is selected or generated.
function clearVideoHistorySelection({reset=true,suppressAuto=false}={}){
  ++videoSelectionRevision;videoLoadJobId=null;videoLoadErrorJobId=null;
  if(suppressAuto)videoHistoryAutoSuppressed=true;
  selectedVideoJob=null;updateVideoInspector(null);
  $('video-job-stage').hidden=true;
  if(reset&&tool==='video')resetPreview();
  if(tool==='video')update();
}
function restoreLatestVideoSelection(){
  if(tool!=='video'||!owner||assetLibrary?.active())return;
  const available=[...videoJobCache.values()];
  $('video-feed-empty').hidden=available.length>0;
  if(videoStartFrameHandoff&&!resultId){
    selectedVideoJob=null;updateVideoInspector(null);$('video-job-stage').hidden=true;return;
  }
  if(selectedVideoJob&&videoJobCache.has(selectedVideoJob.id)){
    selectedVideoJob=videoJobCache.get(selectedVideoJob.id);
    updateVideoInspector(selectedVideoJob);
    if(hasResult(selectedVideoJob)&&resultId!==selectedVideoJob.outputId&&
       videoLoadJobId!==selectedVideoJob.id&&videoLoadErrorJobId!==selectedVideoJob.id){
      showVideoHistoryRecord(selectedVideoJob,{play:true});
    }else showVideoJobStage(selectedVideoJob);
    return;
  }
  // Wait for the complete History page before choosing a latest result.
  // Intermediate card renders must not launch competing asset downloads.
  if(historyLoading)return;
  if(selectedVideoJob)clearVideoHistorySelection();
  if(!videoHistoryAutoSuppressed){
    const latest=available.filter(job=>job.settings?.type==='video'&&
      job.settings?.engine!=='video-upscale'&&job.status==='completed'&&hasResult(job))
      .sort((a,b)=>(new Date(b.createdAt||0).getTime()||0)-(new Date(a.createdAt||0).getTime()||0))[0];
    if(latest){showVideoHistoryRecord(latest,{play:true,reveal:false});return;}
  }
  updateVideoInspector(null);
  $('video-job-stage').hidden=true;
}
function syncVideoStudioMode(){
  if(!mainWorkspace)return;
  const videoMode=tool==='video'&&!fashionActive&&!retouchActive;
  $('app').classList.toggle('video-studio-active',videoMode);
  // Apply the final Video track widths in the same render as the video route.
  // A later MutationObserver-only toggle causes the brief rightward layout jump.
  $('app').classList.toggle('pv-video-ergonomic',videoMode);
  $('app').classList.toggle('pv-video-seedance',videoMode&&engine==='seedance');
  $('app').classList.toggle('pv-video-wan',videoMode&&['wan','wanprime'].includes(engine));
  mainWorkspace.classList.toggle('video-layout',videoMode);
  videoFeedCenter.hidden=!videoMode;
  videoInspector.hidden=!videoMode;
  if(videoMode){
    if(mediaStage.parentElement!==videoFeedCenter)
      videoFeedCenter.prepend(mediaStage);
    if(archive.parentElement!==videoFeedCenter)
      videoFeedCenter.append(archive);
    mainWorkspace.classList.add('video-layout');
    restoreLatestVideoSelection();
  }else{
    if(mediaStage.parentElement!==mainWorkspace)
      mainWorkspace.insertBefore(mediaStage,videoFeedCenter);
    if(archive.parentElement===videoFeedCenter)
      $('archive-rest-anchor').after(archive);
  }
}
$('pv-video-history-back').onclick=()=>{
  if(tool!=='video'||busy)return;
  clearVideoHistorySelection({suppressAuto:true});
  videoFeedCenter.scrollTo({top:0,behavior:'instant'});
};
$('video').addEventListener('loadedmetadata',()=>{
  if(tool!=='video'||!selectedVideoJob||resultId!==selectedVideoJob.outputId)return;
  $('video-detail-ratio').textContent=displaySavedVideoRatio(selectedVideoJob);
});
$('video-detail-prompt-toggle').onclick=()=>{
  if(!selectedVideoJob)return;
  videoDetailPromptExpanded=!videoDetailPromptExpanded;
  $('video-detail-prompt').classList.toggle('is-expanded',videoDetailPromptExpanded);
  syncVideoDetailPromptToggle();
};
// The saved prompt is copied verbatim, never the visually clamped preview.
$('video-detail-copy-prompt').onclick=async()=>{
  const job=selectedVideoJob,fullPrompt=job?.settings?.prompt;
  if(typeof fullPrompt!=='string'||!fullPrompt.trim())return;
  const control=$('video-detail-copy-prompt');
  try{
    if(navigator.clipboard?.writeText){
      await navigator.clipboard.writeText(fullPrompt);
    }else{
      const temporary=document.createElement('textarea');
      temporary.value=fullPrompt;
      temporary.setAttribute('readonly','');
      temporary.style.cssText='position:fixed;left:-9999px;opacity:0';
      document.body.append(temporary);
      temporary.select();
      let copied=false;
      try{copied=document.execCommand('copy');}finally{temporary.remove();}
      if(!copied)throw new Error('Copy unavailable');
    }
    if(selectedVideoJob?.id!==job.id)return;
    control.dataset.tip='Copied';
    control.title='Copied';
    control.setAttribute('aria-label','Prompt copied');
    control.classList.add('is-copied');
    setTimeout(()=>{
      if(selectedVideoJob?.id!==job.id)return;
      control.dataset.tip='Copy prompt';
      control.title='Copy prompt';
      control.setAttribute('aria-label','Copy prompt');
      control.classList.remove('is-copied');
    },1500);
  }catch{
    if(selectedVideoJob?.id===job.id)notify('Could not copy the prompt. Check clipboard permission.',true);
  }
};
window.addEventListener('resize',()=>requestAnimationFrame(syncVideoDetailPromptToggle),{passive:true});
$('video-detail-watch').onclick=()=>{
  if(selectedVideoJob&&hasResult(selectedVideoJob))
    void viewMedia(()=>openVideo(selectedVideoJob,{scroll:false}));
};
$('video-detail-reuse').onclick=()=>{
  if(selectedVideoJob&&!busy)void action(()=>restore(selectedVideoJob));
};
$('video-detail-download').onclick=()=>{
  if(selectedVideoJob&&hasResult(selectedVideoJob))
    void viewMedia(()=>downloadJob(selectedVideoJob));
};
$('video-detail-delete').onclick=()=>{
  const job=selectedVideoJob;
  if(!job||busy||activeStates.has(job.status))return;
  if(!confirm('Delete this History record and its unshared files? This cannot be undone.'))return;
  void action(async()=>{
    await api('/api/jobs/'+job.id,{method:'DELETE'});
    const card=[...$('history').children].find(el=>el.dataset.job===job.id);
    if(card){cleanupHistoryCard(card);card.remove();}
    videoJobCache.delete(job.id);clearVideoHistorySelection();
    await syncHistory();restoreLatestVideoSelection();
    notify('Video record deleted. Spending history is unchanged.');
  });
};

/* The canvas is a genuine import surface, not a dead decorative placeholder. */
/* Studio entry actions are UI only: never trigger paid requests. */
function emptyExperience(){
  if(tool==='upscale')return {
    title:'Upscaler',
    description:'Restore fine detail and resolution while keeping your original composition.',
    action:'source',button:'Upload image',secondary:'',secondaryAction:'',
    footnote:'UPSCALED OUTPUTS ARE SAVED IN ASSETS'
  };
  if(tool==='video'){
    if(mode==='transform')return {title:'Replace the character.',description:'Upload the original video and add the replacement character photographs.',action:'transform',button:'Choose source video',secondary:'Add character references',secondaryAction:'references',footnote:'KEEP THE ORIGINAL MOTION AND SCENE'};
    if(mode==='extend')return {title:'Continue the scene.',description:'Upload a video and describe what happens next.',action:'extend',button:'Choose a video',secondary:'Write the direction',secondaryAction:'prompt',footnote:'YOUR ORIGINAL VIDEO STAYS UNCHANGED'};
    if(mode==='text')return {
      title:'Describe the scene',
      description:'Write the movement, setting and sound for your video.',
      action:'prompt',button:'Write a direction',secondary:'Create an image first',secondaryAction:'image',
      footnote:'START WITH A DIRECTION'
    };
    if(mode==='reference')return {
      title:'Animate your references',
      description:'',
      action:'references',button:'Upload images',secondary:'Write the direction',secondaryAction:'prompt',
      footnote:'YOUR REFERENCES STAY SEPARATE FROM GENERATED RESULTS'
    };
    return {
      title:'Your next scene starts here',
      description:'Choose an opening image to animate. Add an end frame only if you need a specific finish.',
      action:'source',button:'Choose start frame',secondary:'Create an image first',secondaryAction:'image',
      footnote:'A STILL IS ONLY THE BEGINNING'
    };
  }
  if(imageEngine==='soulpro')return {
    title:isSoul2()?'Your image, reimagined.':'Another identity. Same frame.',
    description:isSoul2()?'Reinterpret a photograph. Add a trained character whenever you want.':'Choose a photograph. Your saved Nina identity can become part of the scene.',
    action:'source',button:'Choose base image',secondary:'Add an instruction',secondaryAction:'prompt',
    footnote:'YOUR BASE PHOTOGRAPH CONTROLS THE COMPOSITION'
  };
  if(imageEngine==='zspicy')return {
    title:'Start from an idea.',
    description:'Describe an original frame and choose a Mood. This text-only model cannot use photographs.',
    action:'prompt',button:'Write an image prompt',secondary:'',secondaryAction:'',
    footnote:'TEXT-TO-IMAGE ONLY'
  };
  if(imageEngine==='fal')return {
    title:'A composition you control.',
    description:'Combine pose and identity references, then direct the image.',
    action:'references',button:'Add references',secondary:'Write the direction',secondaryAction:'prompt',
    footnote:'NO GENERATED IMAGE YET'
  };
  if(imageEngine==='soul'&&!isReinterpret())return {
    title:'A character in a new frame.',
    description:'Write a direction for your trained character, then make the image.',
    action:'prompt',button:'Write a direction',secondary:'',secondaryAction:'',
    footnote:'NO GENERATED IMAGE YET'
  };
  return {
    title:'Give an idea a form.',
    description:'Begin with a few words, or bring visual references into the frame.',
    action:'prompt',button:'Write an image prompt',secondary:'Add references',secondaryAction:'references',
    footnote:'NO GENERATED IMAGE YET'
  };
}
function refreshCanvasImport(){
  const main=$('canvas-import'),secondary=$('canvas-secondary');
  if(!main||!secondary)return;
  const experience=emptyExperience();
  $('empty-title').textContent=experience.title;
  $('empty-description').textContent=experience.description;
  $('empty-footnote').textContent=experience.footnote;
  main.dataset.action=experience.action;
  const mainText=main.firstChild;
  if(mainText&&mainText.nodeType===Node.TEXT_NODE)mainText.textContent=experience.button+' ';
  secondary.hidden=!experience.secondary;
  secondary.dataset.action=experience.secondaryAction;
  if(experience.secondary){
    const label=secondary.firstChild;
    if(label&&label.nodeType===Node.TEXT_NODE)label.textContent=experience.secondary+' ';
  }
}
function runCanvasEntry(action){
  if(busy||!owner)return;
  if(action==='image'){$('tool-image').click();return;}
  if(action==='prompt'){
    if(!$('prompt').hidden&&!$('prompt').disabled)$('prompt').focus();
    return;
  }
  const input=['extend','transform'].includes(action)?$('video-references'):action==='references' ? $('reference-images') : $('image');
  if(input&&!input.disabled)input.click();
}
$('canvas-import').addEventListener('click',()=>runCanvasEntry($('canvas-import').dataset.action));
document.querySelector('.pv-video-add-frame')?.addEventListener('click',()=>$('canvas-import').click());
$('canvas-secondary').addEventListener('click',()=>runCanvasEntry($('canvas-secondary').dataset.action));
$('soul-use').onclick=()=>{if(busy)return;imageEngine='soul';$('image-engine').value='soul';setTool('image');window.scrollTo({top:0,behavior:'smooth'});};
$('soul-launch-manage').onclick=()=>{if(busy)return;imageEngine='soul';$('image-engine').value='soul';setTool('image');$('soul-dialog').showModal();void soul.load().catch(e=>notify(e.message,true));};
$('tool-upscale').onclick=()=>{if(!busy)setTool('upscale');};
// Compact inline model cards. Main models select an engine; Precision alone
// reveals Standard V2 / High Fidelity V3 as real sub-options.
$('upscale-model-menu').addEventListener('click',event=>{
  const option=event.target.closest('[data-upscale-engine],[data-upscale-quality]');
  if(!option||!$('upscale-model-menu').contains(option)||option.disabled||busy)return;
  const quality=option.dataset.upscaleQuality,value=quality?'topaz-precision':option.dataset.upscaleEngine;
  if(!UPSCALE_PUBLIC_ENGINES.includes(value)||quality&&!['Standard V2','High Fidelity V3'].includes(quality))return;
  // A second click on the selected Precision card closes its versions without
  // changing the engine, saved quality, quote, credits, or uploaded photo.
  if(!quality&&value==='topaz-precision'&&upscaleEngine==='topaz-precision'){
    upscalePrecisionExpanded=!upscalePrecisionExpanded;
    updateUpscaleModel();
    return;
  }
  if(!quality)upscalePrecisionExpanded=value==='topaz-precision';
  $('upscale-engine').value=value;
  $('upscale-engine').dispatchEvent(new Event('change',{bubbles:true}));
  if(quality&&$('upscale-topaz-model').value!==quality){
    $('upscale-topaz-model').value=quality;
    $('upscale-topaz-model').dispatchEvent(new Event('change',{bubbles:true}));
  }
  updateUpscaleModel();
});
$('upscale-model-menu').addEventListener('keydown',event=>{
  if(!['ArrowUp','ArrowDown','Home','End'].includes(event.key))return;
  const choices=[...$('upscale-model-menu').querySelectorAll('button')].filter(button=>!button.disabled&&button.getClientRects().length);
  if(!choices.length)return;
  const index=choices.indexOf(document.activeElement);
  event.preventDefault();
  const next=event.key==='Home'?0:event.key==='End'?choices.length-1:event.key==='ArrowUp'?(index-1+choices.length)%choices.length:(index+1)%choices.length;
  choices[next]?.focus({preventScroll:true});
});
$('upscale-engine').onchange=()=>{
  if(busy){$('upscale-engine').value=upscaleEngine;return;}
  const value=$('upscale-engine').value;
  if(!UPSCALE_PUBLIC_ENGINES.includes(value)){$('upscale-engine').value=upscaleEngine;return;}
  if(value===upscaleEngine){updateUpscaleModel();return;}
  upscaleEngine=value;
  upscalePrecisionExpanded=value==='topaz-precision';
  clearUpscalePrice();
  // A new engine selection uses Precision's existing default; History restores its saved quality directly.
  if(value==='topaz-precision')$('upscale-topaz-model').value='Standard V2';
  $('notice').textContent='';$('notice').classList.remove('error');
  update();
};
for(const id of ['upscale-topaz-model','upscale-scale'])$(id).onchange=()=>{if(busy)return;invalidateUpscalePrice(id==='upscale-topaz-model'?'':'Upscale settings changed. Check the price and output size again.');update();};
$('tool-fashion').onclick=()=>void openFashionStudio();
$('tool-retouch').onclick=()=>{if(!busy)void openRetouch({autofill:true});};
$('tool-image').onclick=()=>{if(!busy)setTool('image');};
$('tool-video').onclick=()=>{if(!busy)setTool('video');};
function ownerSoulMoodMismatch(){
  return ownerAccount&&tool==='image'&&moodById(moodUI.selected())?.ownerOnly===true&&!isSoul2();
}
function resolveOwnerSoulMood(useSoul){
  if(ownerSoulMoodMismatch()){
    if(useSoul){
      soulProModel='soul2';$('soul-pro-model').value='soul2';
      $('image-engine').value='soulpro';$('image-engine').dispatchEvent(new Event('change',{bubbles:true}));
    }else moodUI.clear();
  }
  $('soul-mood-dialog').close();
}
$('soul-mood-use').onclick=()=>resolveOwnerSoulMood(true);
$('soul-mood-remove').onclick=()=>resolveOwnerSoulMood(false);
$('soul-mood-dialog').addEventListener('cancel',event=>{
  event.preventDefault();resolveOwnerSoulMood(true);
});
$('soul-mood-dialog').addEventListener('close',()=>{
  if(owner&&tool==='image')$('image-composer-model').focus({preventScroll:true});
});
$('image-engine').onchange=()=>{if(busy)return;closeComposerAddMenu();closeComposerLibrary();const value=$('image-engine').value;imageRatioExplicit=false;soulRatioExplicit=false;imageEngine=['gptimage','seedream55','flash','kling','qwen3','krea3','zspicy','seedreamlite','gemini21'].includes(value)?value:value==='gemini'?'gemini':value==='soulpro'?'soulpro':value==='soul'?'soul':value==='fal'?'fal':'seedream';if(imageEngine==='kling'&&imageReferenceMode==='references')imageReferenceMode='base';poseMapSourceId=null;$('pose-preview-status').textContent='';if(imageEngine==='gemini21')imageProcessing='normal';$('image-processing').value=imageProcessing;setTool('image');renderReferences();prewarmSeedreamDeck();if(ownerSoulMoodMismatch()){$('soul-mood-name').textContent=moodById(moodUI.selected()).name;moodUI.close();$('soul-mood-dialog').showModal();}if(imageEngine==='zspicy')$('image-composer-prompt').focus({preventScroll:true});};
$('image-processing').onchange=()=>{if(busy)return;imageProcessing=$('image-processing').value==='batch'?'batch':'normal';setTool('image');};
function updateSoulProModelUi(){
  $('hf-settings').hidden=soulProModel!=='soul2';$('soul-pro-reference-profile').hidden=soulProModel==='soul2';
  $('soul-pro-seed').min=soulProModel==='soul2'?'1':'0';$('soul-pro-seed').max=soulProModel==='soul2'?'1000000':'2147483647';
  $('soul-pro-quality-row').hidden=soulProModel!=='ideogram45';
  $('soul-pro-note').textContent=soulProModel==='soul2'?'Official Higgsfield Soul 2. Create Soul IDs from photos in this Lab; Qwen LoRAs are not compatible.':soulProModel==='ideogram45'?'Precise Edit stays enabled at every quality tier. Medium is the default at $0.06; High is optional at $0.22.':'Kontext Max accepts 4 images total, so PV Lab sends the base image first plus up to 3 saved Nina identity references. Fixed estimate: $0.08 per image.';
}
$('soul-pro-model').onchange=()=>{if(busy)return;soulProModel=['soul2','kontextmax'].includes($('soul-pro-model').value)?$('soul-pro-model').value:'ideogram45';updateSoulProModelUi();setTool('image');};
$('soul-pro-quality').onchange=()=>{if(busy)return;soulProQuality=['very_low','low','medium','high'].includes($('soul-pro-quality').value)?$('soul-pro-quality').value:'medium';update();};
let newCustomerGrant=null;
const sessionRequest=createSessionRequest({
  baseUrl:API,getSession:()=>clerk?.session,
  onNewCustomer:grant=>{if(grant.sessionId===clerk?.session?.id)newCustomerGrant=grant;}
});
function hideFirstCreditToast(){
  const toast=$('pv-credit-toast');
  if(toast){toast.classList.remove('is-visible');toast.hidden=true;}
}
function showFirstCreditToast(profile){
  // The complimentary toast must not appear for purchased credit balances.
  if(profile?.welcomeCreditsPaused===true){newCustomerGrant=null;return;}
  const grant=newCustomerGrant;
  if(!grant||!profile?.customer||profile.owner!==false||
    grant.ownerId!==profile.ownerId||grant.sessionId!==clerk?.session?.id||
    !Number.isSafeInteger(profile.balanceCredits)||profile.balanceCredits<200)return;
  newCustomerGrant=null;
  const toast=$('pv-credit-toast');
  if(!toast)return;
  toast.hidden=false;
  requestAnimationFrame(()=>toast.classList.add('is-visible'));
  setTimeout(()=>{
    toast.classList.remove('is-visible');
    setTimeout(()=>{if(!toast.classList.contains('is-visible'))toast.hidden=true;},420);
  },3500);
}
async function api(path,options={}) {
  const generation=epoch;
  if(!owner&&path!=='/api/session')throw new Error('Sign in first.');
  const assertCurrent=()=>{if(generation!==epoch)throw new Error('Session changed.');};
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(new DOMException('The request timed out.', 'AbortError')),options.timeoutMs|| (path==='/api/session'?18000:path==='/api/gemini/jobs'||path==='/api/image-models/generate'?240000:path==='/api/fal/soul-pro'||path==='/api/fal/krea'||path==='/api/quotes'||path==='/api/jobs'&&options.method==='POST'?150000:path==='/api/soul/datasets'?120000:65000));requestControllers.add(controller);
  try{
    const headers={...options.headers};let b=options.body;
    if(b!==undefined&&!(b instanceof Blob)&&!(b instanceof ArrayBuffer)){headers['Content-Type']='application/json';b=JSON.stringify(b);}
    const r=await sessionRequest(path,{method:options.method||'GET',headers,body:b,cache:'no-store',credentials:'omit',signal:controller.signal},assertCurrent);
    assertCurrent();
    if(!r.ok){
      const d=await r.json().catch(()=>({}));
      const fundingError=customerMode&&((r.status===402&&/^(?:Insufficient (?:PV Lab )?credits\b|Add PV Lab credits before (?:uploading files|using Magic Select)\b)/i.test(String(d.error||'')))||
        (r.status===403&&/complimentary generation is paused/i.test(String(d.error||''))));
      let creditPurchaseOpened=false;
      if(fundingError){
        void wallet.refresh();
        // A background preview quote is preparation, not a request to buy.
        // Open plans only inside an explicit Generate action, preserving drafts.
        const generating=imageSubmissionPending||customerPriceIntentPending||
          busy&&(tool==='video'||tool==='upscale');
        if(generating&&options.method==='POST'&&!path.startsWith('/api/billing/')&&!path.startsWith('/api/customer/')){
          void pricingOverlay.open();
          creditPurchaseOpened=true;
        }
      }
      const error=new Error(fundingError?'Choose credits when you are ready to generate. Your prompt and photographs stay in place.':d.error||`Request failed (${r.status}).`);
      if(fundingError){error.code='PV_LAB_CREDITS_REQUIRED';error.creditPurchaseOpened=creditPurchaseOpened;}
      throw error;
    }
    const value=options.blob?await r.blob():await r.json();assertCurrent();
    // Refresh the real wallet after a reserved job or a confirmed failed job. Never infer a debit locally.
    if(customerMode&&((options.method==='POST'&&(value?.job||Array.isArray(value?.jobs)))||(/^\/api\/jobs\/[^/]+$/.test(path)&&value?.job?.status==='failed')))void wallet.refresh();
    if(options.method==='DELETE'||path==='/api/jobs/bulk-delete'){clearAssetCache();void deviceMediaCache.clear();}return value;
  }finally{clearTimeout(timeout);requestControllers.delete(controller);}
}
async function action(fn){if(busy)return;busy=true;update();try{await fn();}catch(e){if(isPreSubmitCancelled(e))notify(e.message);else notify(e.name==='AbortError'?'Request interrupted. Refresh history before trying another generation.':e.message,true);}finally{busy=false;update();}}
async function viewMedia(fn){const generation=epoch;try{await fn();}catch(e){if(owner&&generation===epoch)notify(e.message,true);}}
const soul=createSoulController({api,action,notify,changed:update,owner:()=>owner,modeChanged:()=>setTool('image')});
const upscaleResultUI=createUpscaleResultUI({
  download:()=>downloadResult(),
  again:()=>{
    const button=$('generate');
    button.scrollIntoView({behavior:'smooth',block:'center'});
    button.focus({preventScroll:true});
  },
  loadSource:id=>assetBlob(id)
});
videoUpscaler=createVideoUpscaler({api,
  access:()=>({signedIn:owner,sessionEpoch:epoch,falEnabled:!!config.falEnabled,spicyEnabled:!!config.enabled,generationReady:!customerMode||customerGenerationReady}),
  onJob:job=>{setActive(job);surfaceHistoryJob(job);refreshHistorySoon();},
  onModeChange:()=>{update();if(owner)void loadHistory().catch(e=>notify(e.message,true));}
});
function resetTransformComparison(){
  ++transformCompareRevision;
  transformCompareJobId=null;
  const compare=$('video-transform-compare');
  if(compare)compare.hidden=true;
  $('video-transform-original')?.setAttribute('aria-pressed','false');
  $('video-transform-result')?.setAttribute('aria-pressed','true');
  if(transformOriginalURL){release(transformOriginalURL);transformOriginalURL=null;}
}
function showTransformComparison(job){
  const enabled=tool==='video'&&job?.settings?.mode==='transform'&&
    typeof job.sourceId==='string'&&!!job.sourceId&&hasResult(job);
  resetTransformComparison();
  if(!enabled)return;
  transformCompareJobId=job.id;
  $('video-transform-compare').hidden=false;
}
function transformVideoSwitch(original){
  if(!owner||!transformCompareJobId||!resultUrl||!resultId)return;
  const job=selectedVideoJob;
  if(!job||job.id!==transformCompareJobId||job.outputId!==resultId)return;
  const player=$('video');
  if(player.hidden)return;
  const before=Number.isFinite(player.currentTime)?player.currentTime:0;
  const wasPlaying=!player.paused;
  const apply=url=>{
    if(job.id!==transformCompareJobId||resultId!==job.outputId)return;
    if(player.src===url)return;
    player.pause();
    player.src=url;
    player.load();
    player.addEventListener('loadedmetadata',()=>{
      if(job.id!==transformCompareJobId||player.src!==url)return;
      const end=Number.isFinite(player.duration)?Math.max(0,player.duration-0.15):before;
      player.currentTime=Math.max(0,Math.min(before,end));
      if(wasPlaying)void player.play().catch(()=>{});
    },{once:true});
    $('video-transform-original').setAttribute('aria-pressed',String(original));
    $('video-transform-result').setAttribute('aria-pressed',String(!original));
  };
  if(!original){++transformCompareRevision;apply(resultUrl);return;}
  if(transformOriginalURL){apply(transformOriginalURL);return;}
  const token=++transformCompareRevision;
  void viewMedia(async()=>{
    const blob=await assetBlob(job.sourceId);
    if(blob.type!=='video/mp4'&&blob.type!=='video/quicktime')throw new Error('Original video is not available as MP4 or MOV.');
    if(!owner||token!==transformCompareRevision||job.id!==transformCompareJobId||job.outputId!==resultId)return;
    transformOriginalURL=URL.createObjectURL(blob);
    apply(transformOriginalURL);
  });
}
$('video-transform-original').onclick=()=>transformVideoSwitch(true);
$('video-transform-result').onclick=()=>transformVideoSwitch(false);
function clearResult(){resetTransformComparison();$('video-job-stage').hidden=true;upscaleResultUI.clear();previewRevision++;if(resultUrl){$('preview').removeAttribute('src');$('preview').hidden=true;}release(resultUrl);resultUrl=null;resultBlob=null;resultId=null;resultSettings=null;$('save-video-photos').hidden=true;$('video').pause();$('video').removeAttribute('src');$('video').load();$('video').hidden=true;$('download').hidden=true;}
function resetPreview(){
  clearResult();
  if(tool==='video'&&['extend','transform'].includes(mode)&&mediaRefs.firstVideo()){const clip=mediaRefs.firstVideo();$('video').src=clip.url;$('video').hidden=false;$('preview').hidden=true;$('empty').hidden=true;$('preview-label').textContent=mode==='transform'?'Original video / Transform':'Video to extend';return;}
  // Video References has its own composition area. Even with real reference
  // photos attached, show their montage rather than treating Reference 1 as
  // an unrelated full-canvas generated result. The inputs are unchanged.
  // Image generation has a result-only canvas. Inputs remain in the reference list.
  const item=tool==='image'&&imageEngine!=='soulpro'||tool==='video'&&['text','reference','transform'].includes(mode)?null:(tool==='upscale'||mode==='start')?
    (sourceUrl?{url:sourceUrl,label:tool==='upscale'?'Upscale input':'Start frame'}:null):
    (references[0]?{url:references[0].url,label:'Reference 1 / input'}:null);
  $('preview').alt='Uploaded source image, not a generated result';
  if(item){$('preview').src=item.url;$('preview').hidden=false;$('empty').hidden=true;$('preview-label').textContent=tool==='upscale'?'Original · '+sourceWidth+' × '+sourceHeight+' px':tool==='video'?item.label:item.label+' / not a result';if(tool==='upscale')upscaleResultUI.source({width:sourceWidth,height:sourceHeight});}
  else{
    $('preview').removeAttribute('src');$('preview').hidden=true;$('empty').hidden=false;
    $('preview-label').textContent=tool==='image'?'Result / Image':'Source / preview';
    refreshCanvasImport();
  }
}
function refreshInputPreview(){autoPreview=null;if(tool!=='image'||!resultUrl)resetPreview();}
function releaseReference(item){seedreamPreparer.forget(item.file);qwenPreparer.forget(item.file);release(item.url);release(item.thumbUrl);}
function closeInputPreview(){const dialog=$('input-preview-dialog');if(dialog.open)dialog.close();$('input-preview-image').removeAttribute('src');}
function viewReference(item,index){
  if(!owner)return;
  $('input-preview-title').textContent='Reference '+(index+1)+' / Input';
  $('input-preview-description').textContent=item.file.name+' / '+item.width+' × '+item.height+' pixels in the original. Display preview only, not a generated result.';
  const dialog=$('input-preview-dialog');
  // A PV Still source has a reduced thumbnail. Open its original File on demand.
  const url=item.url||URL.createObjectURL(item.file);
  if(!item.url)dialog.addEventListener('close',()=>release(url),{once:true});
  $('input-preview-image').src=url;
  dialog.showModal();
}
$('input-preview-dialog').addEventListener('close',()=>{$('input-preview-image').removeAttribute('src');});

function clearMedia(){if(tool==='image'&&pvStillSourceBeforeHandoff){if(pvStillSourceBeforeHandoff.sourceUrl&&pvStillSourceBeforeHandoff.sourceUrl!==sourceUrl)release(pvStillSourceBeforeHandoff.sourceUrl);pvStillSourceBeforeHandoff=null;}toolSourceStates.delete(tool);toolReferenceStates.delete(tool);$('reference-list').removeAttribute('aria-busy');if(tool==='video'){videoLoadJobId=null;videoLoadErrorJobId=null;++videoSelectionRevision;videoStartFrameHandoff=false;mediaRefs.clear();frameMaker?.clear();}if(tool==='image'){++inspirationSceneRevision;inspirationScenePending=false;$('image-composer-generate')?.classList.remove('scene-reference-pending');inspirationMoodId=null;imageReferenceMode=preferredImageReferenceMode();closeReferenceIntent();imageRatioExplicit=false;soulRatioExplicit=false;customerImagePricing?.reset();if(!fastImageHandoff.active())cancelImagePreparation();seedreamPreparer.clear();qwenPreparer.clear();poseMapSourceId=null;$('pose-preview-status').textContent='';}if(tool==='upscale')clearUpscalePrice();closeInputPreview();$('reference-progress').textContent='';imageRevision++;sourcePixels=0;sourceWidth=0;sourceHeight=0;release(sourceUrl);release(lastUrl);sourceUrl=null;lastUrl=null;file=null;sourceId=null;lastFile=null;lastSourceId=null;$('image').value='';$('last-image').value='';for(const r of references)releaseReference(r);references=[];$('reference-images').value='';$('filemeta').textContent=sourceHelp();$('last-filemeta').textContent='Leave empty for an open ending.';renderReferences();clearResult();resetPreview();update();}
async function inspectImage(candidate,{referenceOnly=false}={}){
  if(tool==='upscale'&&candidate?.size>20*1024*1024)candidate=await prepareUpscaleInput(candidate,{maxBytes:20*1024*1024});
  if(window.__PV_LAB_NATIVE__===1)candidate=await preparePhotoInput(candidate,{maxBytes:20*1024*1024});
  if(!candidate)throw new Error('No image was provided. Drop a JPG, PNG or WebP photograph.');
  // Video uses an upload-safe temporary copy. Saved Elements and local originals stay unchanged.
  if(tool==='video')candidate=await prepareElementPhoto(candidate,{maxSide:engine==='seedance'?6000:8000,maxBytes:10*1024*1024});
  if(candidate.size>20*1024*1024)throw new Error('Image too large: '+(candidate.name||'photograph')+' ('+(Math.ceil(candidate.size/104857.6)/10).toFixed(1)+' MB). Maximum size is 20 MB per image. Compress it and try again.');
  if(!['image/jpeg','image/png','image/webp'].includes(candidate.type))throw new Error('Unsupported image format: '+(candidate.name||'file')+'. Use JPG, PNG or WebP.');
  if(!candidate.size)throw new Error('This image is empty. Choose another JPG, PNG or WebP photograph.');
  // Image previews already enforce 72 MP, and Seedream builds a separate <=34 MP provider working copy.
  // Keep uploaded originals untouched; do not reject a valid 6048 x 8064 (48.8 MP) camera photo by 64 pixels.
  const seedanceInput=tool==='video'&&engine==='seedance',maxSide=tool==='upscale'?16000:seedanceInput?6000:tool==='image'?12000:8000;
  if(tool==='image'&&imageEngine==='kling'){
    const issue=modelImageInputIssue('kling',[{file:candidate}]);if(issue)throw new Error(issue);
  }
  // Only Image Deck references skip the unused 1280px conversion.
  // Source frames and other studios retain their original preview behavior.
  const fastReference=tool==='image'&&referenceOnly;
  const prepared=await (fastReference?imageReferencePreview(candidate):imagePreview(candidate)),{width,height}=prepared;
  if(tool==='image'&&imageEngine==='kling'){
    const issue=modelImageInputIssue('kling',[{file:candidate,width,height}]);if(issue)throw new Error(issue);
  }
  const minimum=seedanceInput?300:240;
  if(Math.min(width,height)<minimum)throw new Error('Image too small: '+(candidate.name||'photograph')+' ('+width+' × '+height+' px). Minimum '+minimum+' × '+minimum+' px.');
  if(Math.max(width,height)>maxSide)throw new Error('Image dimensions too large: '+(candidate.name||'photograph')+' ('+width+' × '+height+' px). Maximum '+maxSide.toLocaleString()+' pixels per side.');
  if(Math.max(width/height,height/width)>(seedanceInput?2.5:8))throw new Error('Unsupported image proportions: '+(candidate.name||'photograph')+' ('+width+' × '+height+' px). Choose a less extreme aspect ratio.');
  return {file:candidate,id:null,url:URL.createObjectURL(fastReference?candidate:prepared.preview),thumbUrl:URL.createObjectURL(prepared.thumbnail),width,height};
}

async function setImage(candidate,id=null){clearImageComposerNotice();const revision=++imageRevision,item=await inspectImage(candidate);release(item.thumbUrl);if(revision!==imageRevision||!owner){release(item.url);return false;}release(sourceUrl);clearResult();file=item.file;sourceId=item.file===candidate?id:null;sourceUrl=item.url;sourceWidth=item.width;sourceHeight=item.height;sourcePixels=item.width*item.height;if(isSoul2()&&!soulRatioExplicit)$('hf-bar-ratio').value='source';syncDefaultRatio(!imageRatioExplicit);$('filemeta').textContent=`${candidate.name||'Start frame'} / ${item.width} × ${item.height} / ${(candidate.size/1048576).toFixed(1)} MB`;resetPreview();update();return true;}
async function setLastImage(candidate,id=null){const e=epoch,item=await inspectImage(candidate);release(item.thumbUrl);if(e!==epoch||!owner){release(item.url);return false;}release(lastUrl);lastFile=item.file;lastSourceId=item.file===candidate?id:null;lastUrl=item.url;$('last-filemeta').textContent=`${candidate.name||'Last frame'} / ${item.width} × ${item.height} / ${(candidate.size/1048576).toFixed(1)} MB`;update();return true;}

const videoReferenceUploads=createVideoReferenceUploader({
  upload:file=>uploadAsset(file),
  isCurrent:Object.assign(
    (ref,session)=>owner&&session===epoch&&
      (references.includes(ref)||toolReferenceStates.get('video')?.includes(ref)),
    {session:()=>epoch}
  ),
  onChange:ref=>{
    if(tool==='video'&&references.includes(ref)){
      renderReferences();
      update();
    }
  }
});
function startVideoReferenceUpload(ref,{retry=false}={}){
  return videoReferenceUploads.start(ref,{retry});
}
function syncVideoReferenceUploadProgress(){
  const meter=$('reference-upload-meter');
  if(tool!=='video'||!references.length){
    meter.hidden=true;meter.value=0;
    if(tool==='video')$('reference-progress').textContent='';
    return;
  }
  const states=references.map(ref=>videoReferenceUploads.status(ref).state);
  const complete=states.filter(state=>state==='ready').length;
  const failed=states.filter(state=>state==='error').length;
  const inFlight=states.filter(state=>state==='uploading').length;
  meter.max=references.length;meter.value=complete;meter.hidden=!inFlight&&!failed;
  const status=$('reference-progress');
  status.textContent=failed
    ?failed+' upload'+(failed===1?'':'s')+' failed. Use Retry upload below. No generation submitted.'
    :inFlight?'Uploading references · '+complete+' of '+references.length+' uploaded'
    :complete===references.length?'All '+complete+' references uploaded.'
    :'References attached · '+complete+' of '+references.length+' uploaded';
  status.dataset.uploadState=failed?'error':inFlight?'uploading':complete===references.length?'ready':'idle';
}

function syncReferenceRemovalState(){
  for(const button of document.querySelectorAll('#reference-list .reference-element-item .reference-actions button'))button.disabled=busy;
}
function renderReferences(){
  if(usesReferenceGuidance()&&references.length){
    imageReferenceMode=normalizeImageReferenceOrder(references,imageReferenceMode);
  }
  const box=$('reference-list'),scroll=box.scrollTop,fragment=document.createDocumentFragment();
  references.forEach((r,i)=>{
    if(r.elementId&&references.findIndex(x=>x.elementId===r.elementId)!==i)return;
    if(r.elementId){
      const item=document.createElement('div');item.className='reference-item reference-element-item';
      const img=document.createElement('img');img.src=r.thumbUrl||r.url;img.alt='Element @'+r.elementName;img.width=68;img.height=82;
      const fields=document.createElement('div');fields.className='reference-fields';
      const name=document.createElement('strong');
      const type=r.elementCategory==='characters'?'Character':(r.elementCategory||'Element');
      name.textContent=r.elementName;
      item.dataset.elementCategory=r.elementCategory||'';
      item.dataset.elementName=r.elementName||'';
      const count=references.filter(x=>x.elementId===r.elementId).length;
      const hint=document.createElement('small');
      hint.textContent=type+' · '+count+' attached / '+(r.elementCount||count)+' saved photos';
      hint.title=count+' reference photo'+(count===1?'':'s')+' will be sent with their saved notes. This is a visual reference, not a trained model.';
      fields.append(name,hint);
      const controls=document.createElement('div');controls.className='reference-actions';
      const remove=document.createElement('button');remove.type='button';remove.textContent='Remove';remove.setAttribute('aria-label','Remove '+type+' '+r.elementName);remove.disabled=busy;
      remove.onclick=()=>{if(busy)return;closeInputPreview();for(let j=references.length-1;j>=0;j--){if(references[j].elementId===r.elementId){releaseReference(references[j]);references.splice(j,1);}}
        if(!references.length){imageReferenceMode=preferredImageReferenceMode();closeReferenceIntent();}
        renderReferences();refreshInputPreview();update();};
      controls.append(remove);
      if(typeof tool!=='undefined'&&tool==='video'){
        const group=references.filter(ref=>ref.elementId===r.elementId);
        const failures=group.filter(ref=>videoReferenceUploads.status(ref).state==='error');
        const uploading=group.some(ref=>videoReferenceUploads.status(ref).state==='uploading');
        const complete=group.filter(ref=>videoReferenceUploads.status(ref).state==='ready').length;
        const status=document.createElement('small');
        status.className='pv-ref-upload-state'+(failures.length?' is-error':'');
        status.textContent=failures.length?failures.length+' upload failed':
          uploading?'Uploading '+complete+' of '+group.length+'…':
          complete===group.length?'All '+complete+' uploaded':'Waiting to upload';
        fields.append(status);
        if(failures.length){
          const retry=document.createElement('button');retry.type='button';
          retry.className='pv-ref-upload-retry';retry.textContent='Retry upload';
          retry.disabled=busy;retry.setAttribute('aria-label','Retry uploads for '+r.elementName);
          retry.onclick=()=>{if(!busy&&owner)for(const ref of failures)
            void startVideoReferenceUpload(ref,{retry:true}).catch(()=>{});};
          controls.append(retry);
        }
      }
      item.append(img,fields,controls);fragment.append(item);return;
    }
    const item=document.createElement('div');item.className='reference-item';
    const img=document.createElement('img');img.src=r.thumbUrl;img.alt='Input reference '+(i+1);img.width=68;img.height=82;img.decoding='async';
    img.tabIndex=0;img.setAttribute('role','button');img.setAttribute('aria-label','Preview input reference '+(i+1));
    img.onclick=()=>{if(!busy)viewReference(r,i);};img.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();img.click();}};
    const fields=document.createElement('div');fields.className='reference-fields';
    const title=document.createElement('strong');title.textContent='Reference '+(i+1)+' / '+r.file.name;title.title=title.textContent;
    const role=document.createElement('select');role.setAttribute('aria-label','Role for reference '+(i+1));
    const available=usesReferenceGuidance()?REFERENCE_ROLES:REFERENCE_ROLES.filter(([id])=>!['auto','base','composition','detail'].includes(id));
    for(const [value,label] of available)role.add(new Option(label,value));
    if(r.role&&!available.some(([id])=>id===r.role))role.add(new Option(r.role+' (image role)',r.role));
    role.value=r.role||'none';role.disabled=busy||imageEngine==='soulpro';if(imageEngine==='soulpro')role.hidden=true;
    role.onchange=()=>{
      if(role.value==='base'&&usesReferenceGuidance()){setBaseReference(r);return;}
      r.role=role.value;r.roleExplicit=true;r.target=r.role==='outfit'?'full':'';autoPreview=null;
      if(imageEngine==='fal'){poseMapSourceId=null;$('pose-preview-status').textContent='Pose changed. Preview again if you want to inspect it.';}
      renderReferences();update();
    };
    const note=document.createElement('input');note.type='text';note.maxLength=300;note.placeholder='Use only the outfit, keep the room…';note.setAttribute('aria-label','Note for reference '+(i+1));note.value=r.note||'';note.disabled=busy;
    note.placeholder=r.role==='detail'?'Optional: left hand, shorter nails…':'Optional instruction for this reference';
    note.oninput=()=>{r.note=note.value;autoPreview=null;update();};if(imageEngine==='soulpro')note.hidden=true;fields.append(title,role);
    if(usesReferenceGuidance()&&REFERENCE_TARGETS[r.role]){
      const target=document.createElement('select');target.setAttribute('aria-label','Target for reference '+(i+1));
      if(r.role!=='outfit')target.add(new Option(r.role==='detail'?'Choose detail':'Whole object',''));
      for(const [value,label] of REFERENCE_TARGETS[r.role])target.add(new Option(label,value));
      target.value=r.target||(r.role==='outfit'?'full':'');target.disabled=busy;
      target.onchange=()=>{r.target=target.value;autoPreview=null;update();};fields.append(target);
    }
    fields.append(note);
    const controls=document.createElement('div');controls.className='reference-actions';
    const remove=document.createElement('button');remove.type='button';remove.textContent='Remove';remove.onclick=()=>{if(busy)return;closeInputPreview();releaseReference(r);references.splice(i,1);if(!references.length){imageReferenceMode=preferredImageReferenceMode();closeReferenceIntent();}if(imageEngine==='fal')poseMapSourceId=null;renderReferences();refreshInputPreview();update();};
    const up=document.createElement('button');up.type='button';up.textContent='Up';up.disabled=i===0||(usesReferenceGuidance()&&i===1&&references[0].role==='base');up.onclick=()=>{if(busy||i===0)return;closeInputPreview();[references[i-1],references[i]]=[references[i],references[i-1]];if(imageEngine==='fal')poseMapSourceId=null;renderReferences();refreshInputPreview();update();};
    controls.append(up,remove);
    if(tool==='video'){
      const upload=videoReferenceUploads.status(r);
      const status=document.createElement('small');
      status.className='pv-ref-upload-state is-'+upload.state;
      status.textContent=upload.state==='ready'?'Uploaded':
        upload.state==='uploading'?'Uploading…':
        upload.state==='error'?'Upload failed':'Waiting to upload';
      if(upload.message)status.title=upload.message;
      fields.append(status);
      if(upload.state==='error'){
        const retry=document.createElement('button');
        retry.type='button';retry.className='pv-ref-upload-retry';
        retry.textContent='Retry upload';
        retry.setAttribute('aria-label','Retry upload of reference '+(i+1));
        retry.disabled=busy;
        retry.onclick=()=>{if(!busy&&owner)void startVideoReferenceUpload(r,{retry:true}).catch(()=>{});};
        controls.prepend(retry);
      }
    }
    item.append(img,fields,controls);fragment.append(item);
  });
  syncDefaultRatio();box.replaceChildren(fragment);box.scrollTop=scroll;$('ref-count').textContent=`${references.length} / ${referenceLimit()}`;
  const transformPhotos=$('pv-transform-reference-strip');
  if(transformPhotos){
    const active=tool==='video'&&mode==='transform'&&references.length>0;
    transformPhotos.hidden=!active;
    transformPhotos.replaceChildren();
    if(active){
      const chosen=references.slice(0,4);
      for(let i=0;i<chosen.length;i++){
        const img=document.createElement('img');
        img.src=chosen[i].thumbUrl||chosen[i].url;
        img.alt='Character reference '+(i+1);
        img.loading='lazy';img.decoding='async';img.width=64;img.height=76;
        transformPhotos.append(img);
      }
      if(references.length>chosen.length){
        const more=document.createElement('span');more.textContent='+'+(references.length-chosen.length);
        more.className='pv-transform-extra-photos';transformPhotos.append(more);
      }
      if(references.length<referenceLimit()){
        const add=document.createElement('button');add.type='button';add.textContent='+';
        add.setAttribute('aria-label','Add another character reference photograph');
        add.title='Add character reference';
        add.onclick=()=>{if(!busy&&owner)$('reference-images').click();};
        transformPhotos.append(add);
      }
    }
  }
  sceneLibrary?.renderSelected();
  if(typeof tool!=='undefined'&&tool==='video')syncVideoReferenceUploadProgress();
}
async function addReferences(list,ids=[],labels=[]){
  clearImageComposerNotice();
  const e=epoch,selectedTool=tool,selectedReferences=references,incoming=[...list];if(imageEngine==='fal')poseMapSourceId=null;if(references.length+incoming.length>referenceLimit())throw new Error('This mode supports up to '+referenceLimit()+' image references.');
  const explicitBaseAfterElement=tool==='image'&&usesReferenceGuidance()&&references.length>0&&
    references.every(ref=>ref.elementCategory==='characters')&&incoming.length>0&&
    incoming.every((_,i)=>!labels[i]?.elementId)&&!references.some(ref=>ref.role==='base');
  autoPreview=null;$('reference-list').setAttribute('aria-busy','true');let added=0;const toWarm=[];
  try{
    for(let i=0;i<incoming.length;i++){
      $('reference-progress').textContent='Preparing reference '+(i+1)+' of '+incoming.length+'…';
      if(tool==='image'){
        const issue=modelImageInputIssue(imageEngine,[...references,{file:incoming[i]}]);if(issue)throw new Error(issue);
      }
      const item=await inspectImage(incoming[i],{referenceOnly:true});
      if(e!==epoch||!owner||tool!==selectedTool||references!==selectedReferences){releaseReference(item);return;}
      item.id=item.file===incoming[i]?(ids[i]||null):null;item.role=imageEngine==='soulpro'?'identity':labels[i]?.role||(usesReferenceGuidance()?'auto':'none');item.note=imageEngine==='soulpro'?'':labels[i]?.note||'';item.target=labels[i]?.target||'';
       item.elementId=labels[i]?.elementId||null;item.elementName=labels[i]?.elementName||'';item.elementCategory=labels[i]?.elementCategory||'';
       item.characterView=labels[i]?.characterView;item.roleExplicit=labels[i]?.roleExplicit;item.characterSignature=labels[i]?.characterSignature;item.characterShot=labels[i]?.characterShot;
       item.elementView=labels[i]?.elementView;item.elementCount=labels[i]?.elementCount;if(usesReferenceGuidance()){if(!referencesOnly()&&!references.length){item.nonBaseRole=item.role==='base'?'auto':item.role;item.role='base';}else if(item.role==='base')item.role='auto';}
       const characterIndex=tool==='image'&&usesReferenceGuidance()&&!item.elementId?references.findIndex(ref=>ref.elementCategory==='characters'):-1;
       if(characterIndex>=0)references.splice(characterIndex,0,item);else references.push(item);added++;toWarm.push(item);
       if(explicitBaseAfterElement&&i===0&&!item.elementId){
         imageReferenceMode='base';assignImageBase(references,item);closeReferenceIntent();
       }
      // Preparing a reference is a deliberate attachment. Transfer it now,
      // without triggering a provider quote, generation or wallet debit.
      // The price preview and Generate reuse this exact in-flight promise.
      if(tool==='video'&&['reference','transform','extend'].includes(mode)&&
         (!customerMode||customerGenerationReady&&customerCreditBalance>0))
        void startVideoReferenceUpload(item).catch(()=>{});
      renderReferences();refreshInputPreview();update();
      await new Promise(resolve=>setTimeout(resolve,0));
    }
  }finally{
    if(e===epoch&&tool===selectedTool&&references===selectedReferences){
      $('reference-list').setAttribute('aria-busy','false');
      const attachedName=labels[0]?.elementName;
      if(tool==='video')syncVideoReferenceUploadProgress();
      else $('reference-progress').textContent=added?(attachedName?'Character '+attachedName+' attached.':'Reference images ready.'):'';
      update();
      // Load every thumbnail first; prewarming must not delay the next preview
      // behind an expensive 34 MP decode/encode in the image-worker queue.
      for(const item of toWarm)if(references.includes(item))prewarmSeedreamReference(item);
    }
  }
}

function referenceLimit(){if(tool==='image'&&['seedream','seedream55'].includes(imageEngine)&&moodUI.selected()==='80s-film'&&moodUI.intensity()===100&&imageReferenceMode==='base')return 9;if(tool==='image'&&moodUI.selected()==='hong-kong-nights'){const slots={gptimage:8,seedream55:7,seedream:7,seedreamlite:7,gemini:7,gemini21:7,krea3:1,qwen3:0};if(Object.hasOwn(slots,imageEngine))return slots[imageEngine];}if(tool==='image'&&(moodUI.selected()==='fisheye-2000'||(moodUI.selected()==='hyper-pop'&&moodUI.intensity()>34))&&['gptimage','seedream55','seedream','seedreamlite','gemini','gemini21'].includes(imageEngine))return 8;if(tool==='image'&&imageEngine==='krea3')return 4;if(tool==='image'&&imageEngine==='flash')return 10;if(tool==='image'&&imageEngine==='qwen3')return 3;if(tool==='image'&&imageEngine==='zspicy')return 0;if(tool==='image'&&imageEngine==='kling')return 1;return tool==='video'&&mode==='transform'?8:tool==='video'?VIDEO_MODELS[engine].maxImages:tool==='image'&&imageEngine==='soulpro'?4:tool==='image'&&imageEngine==='soul'?soul.referenceLimit():tool==='image'&&imageEngine==='fal'?5:10-builtInMoodReferenceCount({type:tool,mode:'image',engine:imageEngine,moodId:moodUI.selected()});}
function configureVideoControls(){
  const isVideo=tool==='video',model=VIDEO_MODELS[engine],sd=engine==='seedance',sd15=engine==='seedance15',sd4k=engine==='seedance4k',kling3=engine==='kling3',magi=engine==='magi2',
    h3=engine==='h3',h3max=engine==='h3max',h3spicy=engine==='h3spicy',h3maxfal=engine==='h3maxfal',omni=engine==='omni',minimax=h3||h3max||h3spicy||h3maxfal;
  // Resolve unsupported modes before calculating which panels are visible.
  if(!model.modes.includes(mode))mode=model.modes[0];
  $('app').classList.toggle('video-extend-active',isVideo&&mode==='extend');
  $('app').classList.toggle('video-transform-active',isVideo&&mode==='transform');
  $('app').classList.toggle('pv-video-seedance',isVideo&&engine==='seedance');
  $('app').classList.toggle('pv-video-wan',isVideo&&['wan','wanprime'].includes(engine));
  $('video-camera-lock-wrap').hidden=!isVideo||!sd15;
  $('video-task-switch').hidden=!isVideo||!sd;
  $('video-create-task').setAttribute('aria-selected',String(!['extend','transform'].includes(mode)));
  $('mode-transform').setAttribute('aria-selected',String(mode==='transform'));
  $('mode-transform').hidden=!isVideo||!sd;
  $('mode-transform').disabled=!!(customerMode&&!config.videoTransformCustomerEnabled);
  $('mode-transform').title=$('mode-transform').disabled?'Transform is in early access. No paid customer generations are available yet.':'Replace a character in an original video.';
  $('mode-extend').setAttribute('aria-selected',String(mode==='extend'));
  $('video-modes').hidden=!isVideo||['extend','transform'].includes(mode);
  $('pv-transform-source-duration').hidden=!isVideo||mode!=='transform';
  $('pv-transform-reference-strip').hidden=!(isVideo&&mode==='transform'&&references.length);
  $('video-reference-heading').textContent=mode==='transform'?'Replacement character':'Reference images';
  $('pv-mode-reference-label').textContent=isVideo?'Reference set':'References';
  $('extend-help').hidden=!isVideo||mode!=='extend';
  $('video-media-label').textContent=mode==='transform'?'Original video':mode==='extend'?'Video to extend':'Video references';
  $('video-media-title').textContent=mode==='transform'?'Drop video or browse':mode==='extend'?'Add a video':'Add motion or camera references';
  $('video-references').multiple=!['extend','transform'].includes(mode);
  $('video-media-drop').querySelector('small').textContent=mode==='transform'?'MP4 · 4–30 sec · up to 20 MiB':'MP4 / MOV · 2–30 sec · up to 20 MiB';
  $('video-model-control').hidden=!isVideo;$('video-engine').value=engine;
  $('mode-start').hidden=!isVideo||!model.modes.includes('start');
  $('mode-reference').hidden=!isVideo||!model.modes.includes('reference');
  $('mode-text').hidden=!isVideo||!model.modes.includes('text');
  for(const m of ['start','reference','text']){$('mode-'+m).classList.toggle('active',mode===m);$('mode-'+m).setAttribute('aria-selected',String(mode===m));}
  $('start-mode').hidden=tool==='image'&&imageEngine!=='soulpro'||isVideo&&mode!=='start';$('reference-mode').hidden=tool==='upscale'||isVideo&&!['reference','extend','transform'].includes(mode)||tool==='image'&&['soul','soulpro'].includes(imageEngine);
  $('reference-media').hidden=!isVideo||!(sd||magi)||!['reference','extend','transform'].includes(mode);
  $('start-frame-maker').hidden=!isVideo||mode!=='reference'||!['wan','wanprime','h3','omni'].includes(engine);
  if(isVideo){
    $('duration-control').hidden=false;
    $('duration').hidden=mode==='transform';
    const ratio=$('ratio').value,duration=Number($('duration').value)||15;
    const ratios=['extend','transform'].includes(mode)?['auto']:magi?model.ratios.filter(r=>r!=='auto'||mode==='start'):kling3?(mode==='start'?['auto']:['16:9','9:16','1:1']):omni?model.ratios:(sd||sd4k||minimax)&&mode==='start'?['auto']:(!sd&&!minimax&&mode==='start'?[...model.ratios,'21:9']:model.ratios);
    const defaultRatio=omni?'16:9':sd&&mode==='start'?'auto':ratios.includes(ratio)?ratio:(ratios.includes('auto')?'auto':ratios[0]);
    options('ratio',ratios,defaultRatio);
    $('ratio').parentElement.hidden=['extend','transform'].includes(mode)||kling3&&mode==='start'||(sd||sd4k||minimax)&&mode==='start'&&!omni;
    const durations=(sd||sd15||sd4k||minimax||omni||kling3||magi)?Array.from({length:model.maxSeconds-model.minSeconds+1},(_,i)=>i+model.minSeconds):[5,10,15,30];
    $('duration').replaceChildren(...durations.map(n=>new Option(n+' sec',String(n))));
    if(duration>=model.minSeconds&&duration<=30&&!([...$('duration').options].some(o=>Number(o.value)===duration)))$('duration').add(new Option(duration+' sec',String(duration)));
    $('duration').value=duration>=model.minSeconds&&duration<=model.maxSeconds?duration:Math.max(5,model.minSeconds);
    const currentResolution=$('resolution').value;
    $('resolution').replaceChildren(...model.resolutions.map(r=>new Option(r.toUpperCase(),r)));
    $('resolution').value=model.resolutions.includes(currentResolution)?currentResolution:(model.resolutions.includes('768p')?'768p':model.resolutions[0]);
    $('engine-name').textContent=model.label.toUpperCase();
    $('mode-heading').textContent=mode==='transform'?'Transform video':'Create video';
    $('prompt').maxLength=magi?15000:kling3?2500:h3maxfal||omni?6000:minimax?7000:sd||sd15||sd4k?5000:6000;
    $('prompt-label').textContent='Prompt';
    $('prompt').placeholder=mode==='transform'?'Optional: refine the character replacement…':mode==='extend'?'Describe what happens next…':'Describe the movement, scene and sound…';
    $('seed').closest('details').hidden=['extend','transform'].includes(mode)||kling3||sd15&&$('resolution').value==='1080p';
    $('video-price-hint').textContent=mode==='transform'?'Source and output video can both be billed. Review the live credit price before confirming.':sd15?'Low-cost choice · 720p with audio off is especially economical. Your exact price is reviewed before generation.':sd?'Longer scenes cost more. For inexpensive short clips, choose Seedance 1.5 Pro. Exact price is checked before generation.':'Your exact video price is checked before generation.';
    $('video-model-note').textContent=magi?'MAGI-2 by Sand.ai via SpicyAPI / 1080p / 4–30s / Text, Start frame with optional end frame, or Reference set with up to 10 images, 5 videos and 5 audio clips. Strict SFW filters apply. Your exact price is checked before confirmation.':kling3?'Kling 3.0 via SpicyAPI · 1080p · 3–15s · Text or one Start frame, optional end frame. Audio starts off. Your exact PV credit price comes from the live provider quote before generation. Kling applies its own content restrictions.':sd15?'Seedance 1.5 Pro / 4–12s / 480p–1080p / Start or Text / optional camera lock. Switch sound off for economical motion loops. SpicyAPI describes this route as uncensored, meaning no added platform scan. The model may still reject requests and its content rules apply. At 1080p no closing frame or fixed seed is supported.':sd4k?'Seedance 2.5 · 4K / 4–30s / Start frame / upscaled 4K delivery from a native up-to-1080p render. This premium output costs substantially more. Review the live credit price before creating.':sd&&mode==='transform'?'Seedance Video Edit via Higgsfield / Replace Character / one 4–30s source video + up to eight identity photographs / 480p–1080p. Original scene and motion are edit guidance, not a guaranteed frame-perfect lock. Source and output may both be billable. Provider policies still apply.':sd?'Seedance 2.5 Standard / 4–30s / up to 1080p. Start frame follows your image ratio. Reference mode supports image, video and audio guidance. SpicyAPI describes Start, Text and Reference modes as uncensored: it adds no content scan, but the model can still refuse. Extend continues one source video through SpicyAPI only, without extra photos. Reference set accepts images plus video but creates a new shot. Review the bound price before confirming; provider and model rules apply.':h3maxfal?'H3 Max Reference on fal.ai / 5–15s / 480p–1080p / up to 12 image references. fal.ai safety checking is enabled, and provider/model/account rules can reject a request.':omni?'Gemini Omni Flash 1.1 on fal.ai / 3–10s / 360p–4K / Start, Reference and Text modes. Google/fal safety filters apply.':engine==='wanprime'?'Wan 3.0 Prime / faster Wan render / 2–30s / 480p–1080p / same Start frame and Reference modes as Wan 3.0. Higher live provider price.':engine==='h3'||engine==='h3max'||engine==='h3spicy'?'MiniMax H3 family on SpicyAPI. Available modes and resolution depend on the selected variant.':'Wan 3.0 / Start frame or image references. 21:9 start-frame mode makes a private local center crop, keeps your original, then uses Wan adaptive ratio because Wan rejects an explicit 21:9 parameter. Provider policies and model refusals apply.';
  }
  $('reference-drop').querySelector('small').textContent=tool==='image'&&imageEngine==='zspicy'?'Text-only model · no reference photos':'JPG / PNG / WebP · up to '+referenceLimit()+' photos';
  $('reference-drop').querySelector('span').textContent=isVideo&&mode==='transform'?'Add character photographs':isVideo?'Upload images':'Add identity, wardrobe or set references';
  const savedRefLabel=$('scene-video-open').querySelector('span');
  const savedRefHelp=$('scene-video-open').querySelector('small');
  if(savedRefLabel)savedRefLabel.textContent=isVideo&&mode==='transform'?'Add Element':'Saved References';
  if(savedRefHelp)savedRefHelp.textContent=isVideo&&mode==='transform'?'Characters, objects & looks':'Characters, outfits & more';
  $('reference-drop').setAttribute('aria-label',isVideo?'Drop JPG, PNG or WebP images here, or click to browse':'Add reference images, drop or browse');
  $('ref-count').textContent=references.length+' / '+referenceLimit();
  videoModelPicker.sync();
}
function setMode(nextMode){
  if(tool==='video'&&selectedVideoJob)clearVideoHistorySelection({reset:false,suppressAuto:true});
  const modes=VIDEO_MODELS[engine].modes;mode=modes.includes(nextMode)?nextMode:modes[0];
  if(mode!=='extend'&&['text','start','reference'].includes(mode))lastVideoCreateMode=mode;
  if(activeVideoEffect&&mode!==activeVideoEffect.mode)activeVideoEffect=null;
  configureVideoControls();if(engine==='magi2')mediaRefs.syncLimits();resetPreview();update();refreshEffectsView();
}
$('mode-extend').onclick=()=>{if(!busy)setMode('extend');};
$('extend-reference-switch').onclick=()=>{if(!busy&&seedanceExtendReferencesBlocked()){
  setMode('reference');
  notify('Video and character photos preserved. Reference set generates a new shot, not an appended extension.');
}};
$('mode-transform').onclick=()=>{if(!busy&&engine==='seedance')setMode('transform');};
$('video-create-task').onclick=()=>{if(!busy)setMode(VIDEO_MODELS[engine].modes.includes(lastVideoCreateMode)?lastVideoCreateMode:'reference');};
$('mode-text').onclick=()=>{if(!busy)setMode('text');};
$('video-engine').onchange=()=>{
  if(busy){videoModelPicker.sync();return;}
  const requested=$('video-engine').value;
  if(!Object.hasOwn(VIDEO_MODELS,requested)||!videoSelectionEngines().includes(requested)){$('video-engine').value=engine;notify('The backend has not enabled this model yet.',true);videoModelPicker.sync();return;}
  if(references.length>VIDEO_MODELS[requested].maxImages){$('video-engine').value=engine;notify('Remove excess references or save an image pack before choosing this model.',true);videoModelPicker.sync();return;}
  if(!['seedance','magi2'].includes(requested)&&mediaRefs.count()){$('video-engine').value=engine;notify('Remove video/audio references before changing model. Your inputs have been kept.',true);videoModelPicker.sync();return;}
  if(requested==='magi2'&&(mediaRefs.labels('video').length>5||mediaRefs.labels('audio').length>5)){$('video-engine').value=engine;notify('MAGI-2 accepts at most five video and five audio references. Remove excess references first.',true);videoModelPicker.sync();return;}
  const previousEngine=engine;
  engine=requested;activeVideoEffect=null;currentQuote=null;if($('quote-dialog').open)$('quote-dialog').close();
  if(engine==='seedance'&&previousEngine!=='seedance'&&mode==='start'&&!file)mode='reference';
  if(engine==='seedance'){$('duration').value='5';$('resolution').value='720p';$('audio').checked=true;}
  else if(engine==='seedance15'){$('duration').value='5';$('resolution').value='720p';$('audio').checked=false;$('video-camera-lock').checked=false;}
  else if(engine==='seedance4k'){$('duration').value='5';$('resolution').value='4k';}
  else if(engine==='magi2'){$('duration').value='5';$('resolution').value='1080p';$('audio').checked=false;}
  else if(engine==='kling3'){$('duration').value='5';$('resolution').value='1080p';$('audio').checked=false;}
  else if(engine==='h3'){$('duration').value='5';$('resolution').value='768p';}
  else if(engine==='h3max'){$('duration').value='5';$('resolution').value='768p';}
  else if(engine==='h3spicy'){$('duration').value='5';$('resolution').value='768p';}
  else if(engine==='h3maxfal'){$('duration').value='5';$('resolution').value='768p';mode='reference';}
  else if(engine==='omni'){$('duration').value='8';$('resolution').value='720p';}
  configureVideoControls();mediaRefs.syncLimits();resetPreview();update();refreshEffectsView();
};
const mediaRefs=createMediaReferences({element:$,owner:()=>owner,busy:()=>busy,epoch:()=>epoch,action,changed:()=>{autoPreview=null;if(tool==='video'&&['extend','transform'].includes(mode))resetPreview();update();},
  videoMax:()=>tool==='video'&&['extend','transform'].includes(mode)?1:engine==='magi2'?5:10,
  audioMax:()=>engine==='magi2'?5:10,
   videoMin:()=>tool==='video'&&mode==='transform'?4:2,
    videoCostEnabled:()=>tool==='video'&&engine==='seedance'&&mode==='reference',
    quoteDuration:()=>Number($('duration').value),
    referenceTag:(kind,i)=>engine==='magi2'?'@'+(kind==='video'?'video_':'audio_')+(i+1):'@'+(kind==='video'?'Video':'Audio')+(i+1),
   upload:async snapshot=>(await api('/api/reference-uploads',{method:'POST',headers:{'Content-Type':snapshot.type,'X-Filename':encodeURIComponent(snapshot.name||'reference')},body:snapshot})).id,assetFile});
function uploadAsset(snapshot,options){return uploadReferenceAsset(api,snapshot,options);}
async function ensureSource(){if(sourceId)return sourceId;const snapshot=file,rev=imageRevision,session=epoch,selectedTool=tool;if(!snapshot)throw new Error(tool==='upscale'?'Choose an image to upscale first.':'Choose a start frame first.');const id=await uploadAsset(snapshot);if(!owner||epoch!==session||tool!==selectedTool||file!==snapshot||rev!==imageRevision)throw new Error('Image or Studio changed during upload. Please try again.');sourceId=id;return id;}
async function ensureLast(){
  if(!lastFile)return null;
  if(lastSourceId)return lastSourceId;
  const selected=lastFile,selectedTool=tool,session=epoch;
  const id=await uploadAsset(selected);
  if(epoch!==session||tool!==selectedTool||lastFile!==selected)
    throw new Error('Studio or End frame changed during upload. Nothing submitted.');
  lastSourceId=id;return id;
}
async function ensureReferences(){
  // The reference collection that initiated a provider upload remains its owner.
  // A late completion must never attach asset IDs to another studio.
  const selected=references,selectedTool=tool,session=epoch;
  const valid=()=>owner&&epoch===session&&tool===selectedTool&&references===selected;
  if(!selected.length)throw new Error('Add at least one reference image.');
  for(let i=0;i<selected.length;i++){
    if(!valid())throw new Error('Studio changed during reference upload. Nothing submitted.');
    const r=selected[i];
    if(!r.id){
      if(tool==='video'){
        await startVideoReferenceUpload(r);
      }else{
        notify('Uploading original reference '+(i+1)+' of '+selected.length+'…');
        r.id=await uploadAsset(r.file);
      }
      if(!valid()||selected[i]!==r)throw new Error('References changed during upload. Nothing submitted.');
    }
  }
  return selected.map(r=>r.id);
}
async function ensureInputs(){if(tool==='video'&&['extend','transform'].includes(mode)){const ids=references.length?await ensureReferences():[];const inputs=await mediaRefs.inputs();if(inputs.referenceVideoIds.length!==1)throw new Error(mode==='transform'?'Choose one original video to transform.':'Choose exactly one video to extend.');if(mode==='transform'&&!ids.length)throw new Error('Add character reference photographs before transforming.');return {sourceId:inputs.referenceVideoIds[0],lastSourceId:null,referenceSourceIds:ids,referenceVideoIds:inputs.referenceVideoIds,referenceAudioIds:[]};}if(imageEngine==='soulpro'&&tool==='image')return {sourceId:await ensureSource(),lastSourceId:null,referenceSourceIds:[]};if(isReinterpret())return {sourceId:await ensureSource(),lastSourceId:null,referenceSourceIds:[]};if(tool==='image'&&imageEngine==='soul'){if(references.length)throw new Error('This LoRA mode cannot edit an input photo. Nothing was submitted.');return {sourceId:null,lastSourceId:null,referenceSourceIds:[]};}if(tool==='video'&&engine==='kling3'&&mode==='text')return {sourceId:null,lastSourceId:null,referenceSourceIds:[]};if(tool==='video'&&['seedance','seedance15','h3','h3max','h3maxfal','omni','magi2'].includes(engine)){if(mode==='text')return {sourceId:null,lastSourceId:null,referenceSourceIds:[],referenceVideoIds:[],referenceAudioIds:[]};if(mode==='reference'){const ids=references.length?await ensureReferences():[];return {sourceId:ids[0]||null,lastSourceId:null,referenceSourceIds:ids,...(['seedance','magi2'].includes(engine)?await mediaRefs.inputs():{referenceVideoIds:[],referenceAudioIds:[]})};}}if(tool==='upscale')return {sourceId:await ensureSource(),lastSourceId:null,referenceSourceIds:[]};if(tool==='image'&&!imageInputReferences().length)return {sourceId:null,lastSourceId:null,referenceSourceIds:[]};if(tool==='image'||mode==='reference'){const ids=await ensureReferences();return {sourceId:ids[0],lastSourceId:null,referenceSourceIds:ids};}return {sourceId:await ensureSource(),lastSourceId:await ensureLast(),referenceSourceIds:[]};}
function applyConfig(c){c={...config,...c};config=c;const gptOption=$('image-engine').querySelector('[value=gptimage]');if(gptOption)gptOption.disabled=c.gptImageEnabled!==true;if(imageEngine==='gptimage'&&c.gptImageEnabled!==true){imageEngine='seedream';$('image-engine').value='seedream';setTool(tool);}const seedream55Option=$('image-engine').querySelector('[value=seedream55]');if(seedream55Option)seedream55Option.disabled=c.seedream55Enabled!==true;if(imageEngine==='seedream55'&&c.seedream55Enabled!==true){imageEngine='seedream';$('image-engine').value='seedream';setTool(tool);}hf.configure(c.higgsfieldEnabled);updateSoulProModelUi();soul.configure(c);$('soul-launch-note').textContent=c.soulTrainingEnabled?'FAL training is ready. Train from 20–80 photos, then use the character in Image.':'FAL training is not available on this Worker.';$('soul-launch-manage').disabled=!c.soulTrainingEnabled;const soulOption=$('image-engine').querySelector('[value=soul]'),soulProOption=$('image-engine').querySelector('[value=soulpro]'),falOption=$('image-engine').querySelector('[value=fal]');if(soulOption){soulOption.hidden=!!c.customer||!owner;soulOption.disabled=!c.soulTrainingEnabled||!!c.customer;}if(soulProOption)soulProOption.disabled=false;if(falOption)falOption.disabled=!c.falEnabled;if((imageEngine==='soul'&&!c.soulTrainingEnabled)||((imageEngine==='fal'||imageEngine==='soulpro'&&!isSoul2())&&!c.falEnabled)){imageEngine=c.seedream55Enabled===true?'seedream55':'seedream';$('image-engine').value=imageEngine;setTool(tool);}for(const option of $('video-engine').options){option.disabled=!videoSelectionEngines().includes(option.value);}$('connection-status').textContent=(c.enabled?'SpicyAPI connected':'SpicyAPI disconnected')+(c.geminiEnabled?' · Gemini connected':'')+(c.openrouterEnabled?' · OpenRouter connected':'')+(c.soulTrainingEnabled?' · FAL training ready':'')+(c.falEnabled?' · FAL controls ready':'')+' / Private archive ready';update();}
function connection(){if(!owner||customerMode)return;$('api-key').value='';$('daily-limit').value=config.dailyLimitUsd||10;$('terms').checked=false;$('disconnect').hidden=!config.configured;$('key-note').textContent=config.configured?'A key is stored encrypted. Leave blank to keep it, or paste a replacement.':'Stored encrypted on your private backend. Never committed to GitHub or saved in browser storage.';$('connect-notice').textContent='';$('connect-dialog').showModal();}
$('connect-form').addEventListener('submit',async e=>{e.preventDefault();$('connect-save').disabled=true;try{const data=await api('/api/settings',{method:'POST',body:{apiKey:$('api-key').value,dailyLimitUsd:Number($('daily-limit').value),enabled:true,termsConfirmed:$('terms').checked}});$('api-key').value='';applyConfig(data.config);$('connect-dialog').close();notify('Provider key connected. Images and Upscale start on click; Video keeps price review.');}catch(error){$('connect-notice').textContent=error.message;}finally{$('connect-save').disabled=false;}});
$('disconnect').onclick=async()=>{if(!confirm('Remove the stored provider key? Your private history stays.'))return;try{applyConfig((await api('/api/settings',{method:'DELETE'})).config);$('api-key').value='';$('connect-dialog').close();notify('Generation disconnected.');}catch(e){$('connect-notice').textContent=e.message;}};
for(const button of document.querySelectorAll('[data-close]'))button.onclick=()=>$(button.dataset.close).close();
$('connect-dialog').addEventListener('close',()=>{$('api-key').value='';});
$('quote-dialog').addEventListener('close',()=>{currentQuote=null;if(owner)$('generate').focus();});
$('setup').onclick=connection;$('connection').onclick=connection;
$('mode-start').onclick=()=>setMode('start');$('mode-reference').onclick=()=>setMode('reference');
$('image').onchange=e=>action(async()=>{if(e.target.files[0])await setImage(e.target.files[0]);});
$('soul-base-image').onchange=e=>action(async()=>{if(e.target.files[0])await setImage(e.target.files[0]);e.target.value='';});
$('last-image').onchange=e=>action(async()=>{if(e.target.files[0])await setLastImage(e.target.files[0]);});
$('reference-images').onchange=e=>action(async()=>{if(e.target.files.length)await addReferences(e.target.files);e.target.value='';});
function bindDrop(zone,input,handler,enabled=()=>true){for(const name of ['dragenter','dragover'])$(zone).addEventListener(name,e=>{if(!enabled())return;e.preventDefault();$(zone).classList.add('drag');});for(const name of ['dragleave','drop'])$(zone).addEventListener(name,e=>{if(!enabled())return;e.preventDefault();$(zone).classList.remove('drag');});$(zone).addEventListener('drop',e=>{if(!enabled())return;return action(async()=>{await handler(e.dataTransfer.files);$(input).value='';});});}
bindDrop('soul-base-drop','soul-base-image',async files=>{if(files.length!==1)throw new Error('Choose exactly one base image.');await setImage(files[0]);});
bindDrop('drop','image',async files=>{if(files[0])await setImage(files[0]);});
bindDrop('upscale-canvas','image',async files=>{if(tool==='upscale'&&videoUpscaler?.mode()!=='video'&&files[0])await setImage(files[0]);},()=>tool==='upscale'&&videoUpscaler?.mode()!=='video');
bindDrop('pv-upscale-source-upload','image',async files=>{if(files[0])await setImage(files[0]);},()=>tool==='upscale'&&videoUpscaler?.mode()!=='video');
bindDrop('last-drop','last-image',async files=>{if(files[0])await setLastImage(files[0]);});
// Image keeps the shared upload handler. Video gets a dedicated tile drop
// handler below, so one drop cannot create duplicate reference attachments.
bindDrop('reference-drop','reference-images',async files=>{if(files.length)await addReferences(files);},()=>tool!=='video');
attachVideoReferenceTileDrop({
  target:$('reference-drop'),
  enabled:()=>owner&&!busy&&!selectedVideoJob&&!$('start-frame-dialog').open&&
    tool==='video'&&['reference','extend','transform'].includes(mode)&&!$('reference-mode').hidden&&
    VIDEO_MODELS[engine].maxImages>0,
  onFiles:files=>{void action(async()=>{await addReferences(files);});},
  onInvalid:message=>notify(message,true)
});
// The photographic Video canvas and its plus use the same native inputs as the
// settings tiles. Preserve their validation, session checks and price review.
const videoCanvas=$('empty').closest('.canvas');
const videoCanvasFiles=event=>tool==='video'&&event.dataTransfer?.types.includes('Files');
for(const name of ['dragenter','dragover'])videoCanvas.addEventListener(name,event=>{
  if(!videoCanvasFiles(event))return;
  event.preventDefault();
  if(owner&&!busy&&mode!=='text'&&!selectedVideoJob){
    event.dataTransfer.dropEffect='copy';videoCanvas.classList.add('pv-video-file-drag');
  }
});
for(const name of ['dragleave','drop'])videoCanvas.addEventListener(name,event=>{
  if(name==='dragleave'&&videoCanvas.contains(event.relatedTarget))return;
  videoCanvas.classList.remove('pv-video-file-drag');
});
videoCanvas.addEventListener('drop',event=>{
  if(!videoCanvasFiles(event))return;
  event.preventDefault();event.stopPropagation();
  document.body.classList.remove('pv-video-reference-browser-drag');
  if(!owner||busy||selectedVideoJob||$('start-frame-dialog').open||mode==='text')return;
  const input=$(['extend','transform'].includes(mode)?'video-references':mode==='reference'?'reference-images':'image');
  if(input.disabled||!event.dataTransfer.files.length)return;
  input.files=event.dataTransfer.files;
  input.dispatchEvent(new Event('change',{bubbles:true}));
});

attachVideoReferenceBrowserDrop({
  doc:document,target:$('reference-drop'),input:$('reference-images'),
  enabled:()=>owner&&!busy&&!$('start-frame-dialog').open&&tool==='video'&&['reference','transform'].includes(mode)&&VIDEO_MODELS[engine].maxImages>0,
  onFiles:files=>{void action(async()=>{await addReferences(files);});}
});
frameMaker=createVideoStartFrameMaker({
  element:$,
  context:()=>({
    engine,references,busy,aspectRatio:$('ratio').value,motionPrompt:$('prompt').value,
    allowed:owner&&tool==='video'&&mode==='reference'&&['wan','wanprime','h3','omni'].includes(engine),
    providerReady:!!config.enabled&&(!customerMode||customerGenerationReady)
  }),
  session:()=>epoch,
  active:requestEpoch=>owner&&epoch===requestEpoch,
  action,ensureReferences,prepareQuoteInputs,referenceRoles,
  compilePrompt:compileImagePrompt,
  validateReferences:referenceGuidanceError,
  api,
  onAccepted:job=>{setActive(job);surfaceHistoryJob(job);refreshHistorySoon();},
  loadPreview:assetBlob,
  useFrame:async job=>{
    const requestEpoch=epoch;
    const frame=await assetFile(job.outputId,'seedream-opening-frame');
    if(!owner||requestEpoch!==epoch||tool!=='video')
      throw Error('Your video workspace changed. Find the opening image in History.');
    setMode('start');
    if(!await setImage(frame,job.outputId))
      throw Error('Could not load the opening frame. Find the image in History.');
    videoStartFrameHandoff=true;
    selectedVideoJob=null;updateVideoInspector(null);update();
    notify('Opening image loaded into Start Frame. Reference photos remain available when you switch back to References. Wan will animate only the opening frame.');
  },
  imageQueueAvailable:()=>!activeJobs.some(j=>j.status==='uncertain'&&jobProvider(j)==='spicy')&&
    activeJobs.filter(j=>slotStates.has(j.status)&&j.settings?.type==='image'&&jobProvider(j)==='spicy').length<limitFor('image'),
  describePrice:q=>{
    if(customerMode){
      if(!Number.isSafeInteger(q.creditCost)||q.creditCost<1)
        throw Error('The Seedream quote did not return a valid credit price. No image submitted.');
      return q.creditCost.toLocaleString()+' credits';
    }
    return money(q.maxUsd)+' USD maximum';
  }
});
$('remove-start-frame').onclick=()=>removeVideoFrame('start');
$('remove-end-frame').onclick=()=>removeVideoFrame('end');
$('clear').onclick=()=>{if(tool==='video')clearVideoHistorySelection({reset:false,suppressAuto:true});moodUI.clear(true);clearMedia();notify('Editor cleared. Saved work is unchanged.');};
$('video-camera-lock').addEventListener('change',()=>{autoPreview=null;update();});
for(const id of ['prompt','duration','resolution','ratio','seed','audio','output-format','image-count','pose-strength','identity-strength','controlled-pose-seed'])$(id).addEventListener('input',()=>{if(id==='resolution'&&tool==='video'&&engine==='seedance15'){const hd=$('resolution').value==='1080p';$('seed').closest('details').hidden=hd;if(hd)$('seed').value='';}autoPreview=null;if(id==='ratio'&&tool==='image')imageRatioExplicit=true;if(id==='pose-strength')$('pose-strength-value').textContent=Number($('pose-strength').value).toFixed(2);if(id==='identity-strength')$('identity-strength-value').textContent=Number($('identity-strength').value).toFixed(2);update();});
$('preview-pose').onclick=()=>action(async()=>{
  if(imageEngine!=='fal')throw new Error('Choose Controlled Pose first.');
  const poseIndexes=references.map((r,i)=>r.role==='pose'?i:-1).filter(i=>i>=0);
  if(poseIndexes.length!==1)throw new Error('Assign exactly one reference as Pose.');
  const ids=await ensureReferences(),poseSourceId=ids[poseIndexes[0]];
  $('pose-preview-status').textContent='Extracting pose with DWPose…';
  const data=await api('/api/fal/pose-preview',{method:'POST',body:{poseSourceId}});
  poseMapSourceId=data.assetId;
  const blob=await api('/api/assets/'+poseMapSourceId,{blob:true}),url=URL.createObjectURL(blob);
  clearResult();resultUrl=url;resultId=poseMapSourceId;resultKind='image';resultExt='png';resultSettings={type:'image',engine:'fal',mode:'pose-preview',resolution:'preview',aspectRatio:'source'};
  $('preview').src=url;$('preview').alt='Detected DWPose preview';$('preview').hidden=false;$('video').hidden=true;$('empty').hidden=true;$('download').hidden=true;$('preview-label').textContent='Detected pose / preview';$('pose-preview-status').textContent='Pose ready. Generation will reuse this pose map.';update();
});
$('save').onclick=()=>action(async()=>{const inputs=await ensureInputs();await api('/api/drafts',{method:'POST',body:{...inputs,settings:settings()}});await syncHistory();notify(tool==='upscale'?'Upscale draft saved in Assets. No generation charge.':'Saved privately with the original media and settings. No generation charge.');});
$('upscale-check-price').onclick=()=>action(async()=>{
  if(tool!=='upscale'||!file)throw new Error('Choose an image to upscale first.');
  if(isFalUpscale()&&!config.falEnabled)throw new Error('FAL upscaling is not connected.');
  if(!isFalUpscale()&&!config.enabled){connection();return;}
  clearTimeout(upscaleQuoteTimer);upscaleQuoteTimer=null;upscaleQuote=null;upscaleQuoteNeedsCheck=true;upscaleManualReviewRequired=false;upscaleManualReviewKey='';upscalePriceMessage=isFalUpscale()?'Checking estimated price and output dimensions. No generation submitted.':'Checking the live price. No generation submitted.';updateUpscalePrice();
  const sessionEpoch=epoch;
  try{
    const originals=await ensureInputs(),inputs=isFalUpscale()?originals:await prepareQuoteInputs(originals);
    if(!inputs){upscalePriceMessage='Price check cancelled. No generation submitted.';return;}
    const key=upscalePriceKey(),selected=settings(),q=await api('/api/quotes',{method:'POST',body:{...inputs,settings:selected}});
    if(!owner||epoch!==sessionEpoch||tool!=='upscale'||key!==upscalePriceKey())throw new Error('Image, settings or session changed. Check the price again. Nothing was submitted.');
    validateUpscaleQuote(q,selected);upscaleQuote={quote:q,key,manual:true};upscaleQuoteNeedsCheck=false;upscaleManualReviewRequired=false;upscaleManualReviewKey='';upscalePriceMessage='';
    upscaleQuoteTimer=setTimeout(()=>{if(upscaleQuote?.quote.id===q.id){expireUpscalePrice(q.priceIsEstimate?'Estimate expired. A fresh estimate will be checked when you upscale.':'Live quote expired. A fresh price will be checked when you upscale.');update();}},Math.max(0,q.expiresAt-Date.now()));
    notify(isFalUpscale()?'Upscale estimate and dimensions checked. No generation submitted.':'Live upscale price checked. No generation submitted.');
  }catch(e){if(epoch===sessionEpoch){upscalePriceMessage='The price could not be checked. Try the price check again. Nothing was submitted.';}throw e;}
});
// Image Generate and Upscale authorize a paid request on click. Video keeps the quote dialog.
async function submitQuotedGeneration(q, expectedEpoch=epoch, onImageAccepted=null) {
  if(!owner||epoch!==expectedEpoch)throw new Error('Session changed.');
  if(!q||!Number.isFinite(q.expiresAt)||Date.now()>=q.expiresAt)throw new Error('Quote expired. No generation submitted. Please try again.');
  if(tool==='upscale'&&q.settings?.mode==='upscale'){
    await waitForGenerationWindow({kind:'Upscale',current:()=>owner&&epoch===expectedEpoch&&tool==='upscale'});
    if(Date.now()>=q.expiresAt)throw new Error('Upscale quote expired before submission. Nothing charged.');
  }
  // Retain the same quote ID through the session-safe request helper. Never reprice/retry a paid task here.
  const data=await api(q.provider==='Higgsfield'&&q.settings?.type==='image'?'/api/higgsfield/generate':'/api/jobs',{method:'POST',body:{quoteId:q.id,confirm:true}});
  if(!data?.job?.id)throw new Error('No generation record returned. Check History before retrying.');
  if(q.settings?.type==='image'&&moodDiscoveryOpen)setMoodDiscoveryOpen(false);
  if($('quote-dialog').open)$('quote-dialog').close();
  onImageAccepted?.(data.job);
  resetPreview();setActive(data.job);surfaceHistoryJob(data.job);
  if(q.settings?.type==='video'&&tool==='video'){
    showVideoHistoryRecord(data.job,{play:hasResult(data.job)});
    videoFeedCenter.scrollTo({top:0,behavior:'instant'});
  }
  if(!onImageAccepted)autoPreview={id:data.job.id,revision:previewRevision};refreshHistorySoon();
  if(q.settings?.mode==='upscale'){
    if(hasResult(data.job))await openVideo(data.job,{scroll:false,justFinished:true});
    else if(activeStates.has(data.job.status)&&data.job.status!=='uncertain')upscaleResultUI.processing();
  }
  const failed=['failed','uncertain','resolved'].includes(data.job.status);
  if(onImageAccepted&&!failed){notify('');}
  else if(q.settings?.type==='video'&&!failed){
    // The Video stage already shows the accepted request and its live status.
    notify('');
  }else{
    const destination=q.settings.mode==='upscale'?'Upscaled images below and Assets':'History';
    notify(failed?([jobCreditNotice(data.job), (isContentRestriction(data.job.error)?'The selected model declined this request under its content guidelines. Edit your prompt or explore another model in History.':data.job.error||(q.settings.mode==='upscale'?'The upscale was not confirmed. Check Queue and Upscaled images before trying again.':'The generation was not confirmed. Check History before another attempt.'))].filter(Boolean).join('. ')):
      (['image','upscale'].includes(q.settings.mode)?(q.settings.mode==='upscale'?'Upscale requested.':'Image requested.')+(customerMode?' '+wallet.jobCharge(q)+' reserved. Results appear in '+destination+'.':q.priceIsEstimate?' Estimated provider charge: '+money(q.estimatedUsd)+' USD. Not a guaranteed maximum. Results appear in '+destination+'.':' Quoted maximum: '+money(q.maxUsd)+' USD. Results appear in '+destination+'.'):''),failed);
  }
  return data.job;
}
$('generate').onclick=async()=>{if(tool==='image')return submitImageSnapshot();
  if(customerMode&&tool==='video'){
    if(!customerGenerationReady){
      const access=customerVideoAccess();
      if(access.pricing)void pricingOverlay.open({oneTime:true});
      else notify(access.message,true);
      return;
    }
    if(customerBillingReady&&customerCreditBalance<=0){void pricingOverlay.open({oneTime:true});return;}
  }
  const missingInput=missingVideoInputAction();
  if(missingInput){$(missingInput.inputId).click();return;}
  // Await the same preview request so clicking cannot start competing uploads.
  let previewQuote=null;
  const previewKey=videoCreditSnapshot()?.key;
  if(videoPriceClickPending)return;
  if(previewKey&&videoPricing){
    videoPriceClickPending=true;
    try{await videoPricing.readyForClick(previewKey);previewQuote=videoPricing.consume(previewKey)?.quote;}
    catch(error){if(videoCreditSnapshot()?.key===previewKey)notify(error.message||'Could not check the video price. Nothing generated.',true);return;}
    finally{videoPriceClickPending=false;}
  }
  return action(async()=>{
  if(tool==='upscale'&&!isFalUpscale())notify('Preparing your image and checking the live price. Nothing submitted yet…');
  const provider=currentProvider();if(provider==='spicy'&&!config.enabled){connection();return;}if(provider==='gemini'&&!config.geminiEnabled)throw new Error('Gemini API key is not available on the Lab backend.');if(provider==='fal'&&!config.falEnabled)throw new Error('FAL API key is not available on the Lab backend.');
  if(submissionBlocked())throw new Error('An active-job limit or an interrupted request blocks another generation. Check History.');
  const selectedTool=tool,sessionEpoch=epoch;
  if(selectedTool==='upscale'&&isFalUpscale()){
    updateUpscalePrice();
    let checked=upscaleQuote;
    if(!checked||upscaleQuoteNeedsCheck||checked.key!==upscalePriceKey()){
      const originals=await ensureInputs(),key=upscalePriceKey(),selected=settings();
      upscaleQuoteNeedsCheck=true;upscalePriceMessage='Checking Premium Upscale price and output dimensions…';updateUpscalePrice();
      const q=await api('/api/quotes',{method:'POST',body:{...originals,settings:selected}});
      if(!owner||epoch!==sessionEpoch||tool!=='upscale'||key!==upscalePriceKey())throw new Error('Image, settings or session changed before Premium Upscale submission. Nothing was submitted.');
      validateUpscaleQuote(q,selected);
      checked={quote:q,key,manual:false};upscaleQuote=checked;upscaleQuoteNeedsCheck=false;upscaleManualReviewRequired=false;upscaleManualReviewKey='';upscalePriceMessage='';updateUpscalePrice();
    }else{
      validateUpscaleQuote(checked.quote,settings());
    }
    const usedManualEstimate=checked.manual===true,reviewKey=checked.key;
    invalidateUpscalePrice('Submitting Premium Upscale with the checked estimate. If interrupted, refresh History before another attempt.');
    await submitQuotedGeneration(checked.quote,sessionEpoch);
    if(usedManualEstimate)requireUpscaleManualReview(reviewKey,'Estimate used. Check price & size again before another upscale.');
    else clearUpscalePrice();
    return;
  }
  if(selectedTool==='upscale'&&(upscaleQuote||upscaleQuoteNeedsCheck)){
    updateUpscalePrice();const checked=upscaleQuote;
    if(!checked||upscaleQuoteNeedsCheck)throw new Error('Check the upscale price before generating. Nothing was submitted.');
    validateUpscaleQuote(checked.quote,settings());
    if(checked.key!==upscalePriceKey())throw new Error('Image or settings changed. Check the price again. Nothing was submitted.');
    invalidateUpscalePrice('Submitting the checked quote. If interrupted, refresh History before another attempt.');
    await submitQuotedGeneration(checked.quote,sessionEpoch);clearUpscalePrice();
    return;
  }
  if(tool==='video'&&engine==='seedance'&&!config.videoEngines?.includes('seedance'))throw new Error('Seedance is not enabled on this backend.');
  if(tool==='video'&&engine==='kling3'&&!config.enabled)throw new Error('SpicyAPI is not connected to this Lab. No Kling video submitted.');




  const inputs=previewQuote?null:await prepareQuoteInputs(await ensureInputs());if(!previewQuote&&!inputs)return;

  notify(selectedTool==='upscale'?'Checking live upscale price before submission…':'Requesting a live price. No generation submitted.');
  const q=previewQuote||await api('/api/quotes',{method:'POST',body:{...inputs,settings:settings()}});
  if(!owner||epoch!==sessionEpoch||tool!==selectedTool)throw new Error('Session or tool changed. No generation submitted.');
  if(selectedTool==='video'&&engine==='seedance'&&mode==='extend'&&!seedanceExtendQuoteMatches(q,settings()))
    throw new Error('Seedance Extend quote does not match the selected provider. Nothing generated or charged.');
  if(selectedTool==='upscale'){
    if(q.settings.type!=='image'||q.settings.mode!=='upscale')throw new Error('Unexpected upscale quote. No generation submitted.');
    await submitQuotedGeneration(q,sessionEpoch);
    return;
  }
  if(selectedTool==='video'&&['seedance','seedance15','seedance4k','h3maxfal','omni','kling3','magi2'].includes(engine)&&(q.settings.engine!==engine||q.settings.mode!==mode||q.settings.model!==VIDEO_MODELS[engine].endpoints[mode]))throw new Error('Provider quote does not match the selected video model and mode. Nothing was submitted.');
  if(customerMode&&(!Number.isSafeInteger(q.creditCost)||q.creditCost<1))throw new Error('No verified PV LAB credit price was returned. Nothing submitted.');
  currentQuote=q;const isImage=q.settings.type==='image',modeName=q.settings.mode==='transform'?'Replace Character / Video Edit':q.settings.mode==='extend'?'Extend Video':q.settings.mode==='text'?'Text to Video':q.settings.mode==='reference'?'Reference to Video':'Image to Video';
  $('quote-settings').textContent=q.settings.mode==='upscale'?`Image Upscaler / ${q.settings.resolution.toUpperCase()} / ${q.settings.outputFormat.toUpperCase()} / source ratio kept`:isImage?`${imageModelLabel(q.settings)} / ${q.settings.referenceSourceIds.length?'Reference Edit':'Text to Image'} / ${q.settings.resolution.toUpperCase()} / ${q.settings.aspectRatio}`:q.settings.mode==='transform'?`${videoLabel(q.settings)} / Replace Character / ${q.settings.sourceDurationSeconds}s original / ${q.settings.resolution}`:`${videoLabel(q.settings)} / ${modeName} / ${q.settings.duration}s / ${q.settings.resolution} / ${customerMode?'PV LAB':q.provider}`;
  const quotedCredits=Number.isSafeInteger(q.creditCost)&&q.creditCost>0?q.creditCost.toLocaleString()+' credits':'Price unavailable';
  const videoLabels=customerMode&&!isImage?videoCustomerQuoteLabels(q.creditCost):null;
  const editEstimate=transformEditQuoteEstimate(q);
  const referenceOwnerEstimate=!customerMode?seedanceReferenceOwnerEstimate(q):null;
  const sourceBillable=q.settings.engine==='seedance'&&q.settings.mode==='reference'&&Number.isInteger(q.settings.referenceBillableVideoSeconds)?q.settings.referenceBillableVideoSeconds:0;
  const referenceCostWarning=sourceBillable>0&&sourceBillable>q.settings.duration;
  const conservativeExtend=q.settings.type==='video'&&q.settings.engine==='seedance'&&q.settings.mode==='extend'&&q.settings.provider==='spicy';
  const extendFinalEstimate=conservativeExtend&&!customerMode?seedanceExtendQuoteEstimate(q):null;
  const fixedTransformRetail=customerMode&&q.settings.mode==='transform'&&q.settings.transformFixedChargeVersion==='source-seconds-v1'&&Number.isSafeInteger(q.creditCost)&&q.creditCost>=7;
  // Never expose supplier preauthorization mechanics in the customer price review.
  // Customers must still see the actual maximum PV credits debited on confirmation:
  // showing only the estimated final cost would misrepresent the temporary debit.
  $('quote-price').textContent=conservativeExtend?(customerMode?q.creditCost.toLocaleString()+' PV credits':extendFinalEstimate?'~'+money(extendFinalEstimate.expectedUsd):'Up to '+money(q.maxUsd)):referenceOwnerEstimate?money(referenceOwnerEstimate.estimatedUsd):fixedTransformRetail?q.creditCost.toLocaleString()+' PV credits':editEstimate?(customerMode?'Up to '+quotedCredits:'~'+money(editEstimate.estimatedUsd)):(videoLabels?.primary||(customerMode?quotedCredits:money(q.estimatedUsd)));
  $('quote-limit').textContent=conservativeExtend
    ?(customerMode?`Upper-bound PV LAB charge: ${q.creditCost.toLocaleString()} credits for ${q.settings.duration}s generated plus up to 30s original video context. This is the amount charged on confirmation; no automatic partial credit refund is promised for lower provider settlement.`
      :extendFinalEstimate
        ?`Estimated final supplier cost: ${money(extendFinalEstimate.expectedUsd)} for ${extendFinalEstimate.billableSourceSeconds}s of verified source context + ${extendFinalEstimate.outputSeconds}s generated. Supplier hold: ${money(q.maxUsd)}. Unused hold should be released after settlement. The actual charge will appear in History when SpicyAPI reports it.`
        :`SpicyAPI maximum authorization: ${money(q.maxUsd)} USD. Source duration could not be verified for a final-cost estimate. The actual supplier charge will appear in History after settlement; no guess is displayed.`)
    :referenceOwnerEstimate
    ?`Expected provider usage: ${referenceOwnerEstimate.billableVideoSeconds}s motion reference + ${referenceOwnerEstimate.outputSeconds}s generated. SpicyAPI temporarily reserves ${money(referenceOwnerEstimate.maxUsd)} USD, then releases any unused amount after settlement.`
    :fixedTransformRetail?`${Number(q.settings.sourceDurationSeconds).toFixed(1)}s original video · ${q.settings.transformBillableSeconds} billed seconds. One fixed PV LAB credit charge.`:editEstimate
    ?(customerMode?`Estimated final cost: ${editEstimate.estimatedCredits.toLocaleString()} PV credits for ${editEstimate.billedSeconds}s of source video. Unused credits return to your balance automatically after completion.`
      :`Expected final cost for ${editEstimate.billedSeconds}s of source at ${q.settings.resolution}. Internal supplier authorization limit: ${money(q.maxUsd)} USD.`)
    :(videoLabels?.detail||(customerMode?`Maximum charged before generation: ${quotedCredits}`:q.priceIsEstimate?`Estimated provider charge: ${money(q.maxUsd)} USD`:`Quoted maximum: ${money(q.maxUsd)} USD`));
  if(sourceBillable){$('quote-limit').textContent='Billable duration: '+sourceBillable+'s uploaded motion reference + '+q.settings.duration+'s generated = '+(sourceBillable+q.settings.duration)+'s total. '+$('quote-limit').textContent;}
  $('quote-reference-cost-warning').hidden=!referenceCostWarning;
  $('quote-reference-cost-ack').checked=false;
  $('quote-reference-cost-ack').onchange=()=>{$('confirm-generation').disabled=referenceCostWarning&&!$('quote-reference-cost-ack').checked;};
  $('confirm-generation').textContent=conservativeExtend&&customerMode?`Generate · ${q.creditCost.toLocaleString()} credits`:fixedTransformRetail?`Generate · ${q.creditCost.toLocaleString()} credits`:editEstimate?(customerMode?`Generate · up to ${quotedCredits}`:'Confirm & generate'):(videoLabels?.confirm||'Confirm & generate');
  $('quote-expiry').textContent='Valid until '+new Date(q.expiresAt).toLocaleTimeString()+'. No automatic repricing. '+(q.settings.transferNotes||[]).join(' ');
  $('quote-provider-caution').textContent=conservativeExtend
    ?'This is an estimate based on the verified original clip and SpicyAPI\'s source-plus-output billing description, not a settled invoice. The English documentation differs. The supplier maximum remains reserved until the provider confirms the actual charge. No generation starts without confirmation.'
    :referenceOwnerEstimate
    ?'Expected cost is calculated from verified source duration and the provider quote, not a final SpicyAPI settlement. The provider can temporarily hold the quoted maximum; its final charge can differ. A completed generation may still be charged even if you dislike the result.'
    :'Your prompt and selected inputs are shared with the provider only after confirmation. Provider estimates and final billed amounts may differ. A result you dislike can still be charged. PV LAB never automatically submits a second generation.';
  $('quote-notice').textContent=conservativeExtend?'The full quoted amount is reserved for provider capacity. It may be the final charge. Failed generations follow the existing refund policy.':fixedTransformRetail?'This is the total PV LAB credit charge for this edit. No additional credit hold or later debit is taken from your balance. Failed jobs are refunded under the generation policy.':editEstimate&&customerMode
    ?'A successful edit is billed according to the original video length. Remaining PV credits return automatically after the provider confirms the final cost. A completed generation is charged even if you dislike the result.'
    :(editEstimate?'A supplier preauthorization is separate from the final measured usage. ':'')+(q.notice||'');
  $('confirm-generation').disabled=referenceCostWarning;$('quote-dialog').showModal();
});};
$('confirm-generation').onclick=async()=>{
  const q=currentQuote;if(!q||busy)return;
  if(!$('quote-reference-cost-warning').hidden&&!$('quote-reference-cost-ack').checked)return;
  if(Date.now()>=q.expiresAt){$('quote-notice').textContent='Quote expired. Close and review a new price.';return;}
  $('confirm-generation').disabled=true;
  const isVideo=q.settings?.type==='video'&&tool==='video',confirmedTool=tool;
  if($('quote-dialog').open)$('quote-dialog').close();
  let accepted=false,cancelled=false,submissionAttempted=false;
  await action(async()=>{
    const sessionEpoch=epoch;
    try{
      if(confirmedTool!=='upscale')await waitForGenerationWindow({kind:isVideo?'Video':'Image',current:()=>owner&&epoch===sessionEpoch&&tool===confirmedTool});
    }catch(error){if(isPreSubmitCancelled(error))cancelled=true;throw error;}
    if((q.imageQuotes||[q]).some(quote=>!Number.isFinite(quote.expiresAt)||Date.now()>=quote.expiresAt))
      throw new Error('Price expired during the cancellation window. No generation submitted.');
    if(isVideo){
      // Preserve the previous result until the cancellation grace period ends.
      videoHistoryAutoSuppressed=true;
      autoPreview=null;selectedVideoJob=null;videoStartFrameHandoff=false;
      if(resultUrl)clearResult();
      showVideoJobStage({settings:q.settings,status:'submitting'});
    }
    for(const quote of q.imageQuotes||[q]){
      submissionAttempted=true;
      const job=await submitQuotedGeneration(quote,sessionEpoch);accepted=true;
      if(['failed','uncertain','resolved'].includes(job.status))break;
    }
  });
  if(isVideo&&submissionAttempted&&!accepted&&!cancelled&&owner&&tool==='video')
    showVideoJobStage({settings:q.settings,status:'uncertain'});
};
function limitFor(kind){const n=Number(config.concurrency?.[kind]);return Number.isInteger(n)&&n>0?n:1;}
function currentProvider(){if(tool==='image'&&imageEngine==='soul'&&soul.isKrea())return 'fal';if(tool==='video'&&engine==='seedance'&&(mode==='transform'||seedanceExtendHasExtraPhotos()))return 'higgsfield';if(tool==='image'&&['kling','krea3'].includes(imageEngine))return 'fal';if(isSoul2())return 'higgsfield';return isFalUpscale()?'fal':tool==='image'&&['gemini','gemini21'].includes(imageEngine)?'gemini':tool==='image'&&['fal','soulpro'].includes(imageEngine)?'fal':tool==='video'&&['h3maxfal','omni'].includes(engine)?'fal':'spicy';}
function jobProvider(j){const s=j?.settings||{};if(s.provider==='openrouter')return 'openrouter';if(s.provider==='higgsfield')return 'higgsfield';return s.provider==='gemini'||s.engine==='gemini'||String(s.model||'').startsWith('gemini-')?'gemini':s.provider==='fal'||['fal','soulpro','h3maxfal','omni'].includes(s.engine)||String(s.model||'').startsWith('fal-ai/')?'fal':'spicy';}
function submissionBlocked(){
  const kind=tool==='upscale'?'image':tool,provider=currentProvider(),falUpscale=tool==='upscale'&&provider==='fal';
  // An unconfirmed Gemini request retains its own reserved credits and History
  // record, but customers can explicitly start a NEW paid image after review.
  const customerGemini=customerMode&&provider==='gemini';
  const interrupted=!customerGemini&&activeJobs.some(j=>j.status==='uncertain'&&jobProvider(j)===provider&&(!falUpscale||j.settings?.mode==='upscale'));
  const active=activeJobs.filter(j=>{const jobKind=j.settings?.type==='image'?'image':'video',backgroundBatch=j.settings?.provider==='gemini'&&j.settings?.processing==='batch';return slotStates.has(j.status)&&!(customerGemini&&j.status==='uncertain')&&jobKind===kind&&!backgroundBatch&&jobProvider(j)===provider;}).length;
  const preparing=tool==='image'?fastImageHandoff.slots(provider):0;
  return interrupted||active+preparing>=(provider==='higgsfield'?2:limitFor(kind));
}
function schedulePoll(delay=10000){clearTimeout(timer);timer=null;if(owner&&activeJobs.some(j=>j.status!=='uncertain')&&!polling)timer=setTimeout(poll,delay);}
function setActiveJobs(list){
  activeJobs=[...new Map((list||[]).filter(j=>j&&activeStates.has(j.status)).map(j=>[j.id,j])).values()];
  activeJob=activeJobs.find(j=>j.status==='uncertain')||activeJobs[0]||null;
  $('active').hidden=!activeJobs.length;
  const uncertainCount=activeJobs.filter(j=>j.status==='uncertain').length;
  const workingCount=activeJobs.length-uncertainCount;
  $('queue-count').textContent=[
    workingCount?workingCount+' active':'',
    uncertainCount?uncertainCount+' to review':''
  ].filter(Boolean).join(' · ')||'0 jobs';
  $('active').classList.toggle('has-uncertain',uncertainCount>0);
  const queueSummary=$('active').querySelector('summary');
  const queueHint=uncertainCount?uncertainCount+' interrupted request'+(uncertainCount===1?'':'s')+'. Open Queue to review before submitting another generation.':activeJobs.length?activeJobs.length+' generation request'+(activeJobs.length===1?'':'s')+' in Queue.':'Show live generation queue';
  queueSummary.title=queueHint;
  queueSummary.setAttribute('aria-label',queueHint);
  if(!activeJobs.length)$('active').open=false;
  const saving=activeJobs.filter(j=>j.status==='saving').length;
  const batchImages=activeJobs.filter(j=>slotStates.has(j.status)&&j.settings?.type==='image'&&jobProvider(j)==='gemini'&&j.settings?.processing==='batch').length;
  const spicyImages=activeJobs.filter(j=>slotStates.has(j.status)&&j.settings?.type==='image'&&jobProvider(j)==='spicy').length;
  const geminiRunning=activeJobs.filter(j=>slotStates.has(j.status)&&j.status!=='uncertain'&&j.settings?.type==='image'&&jobProvider(j)==='gemini'&&j.settings?.processing!=='batch').length;
  const geminiInterrupted=activeJobs.filter(j=>j.status==='uncertain'&&j.settings?.type==='image'&&jobProvider(j)==='gemini').length;
  const falImages=activeJobs.filter(j=>slotStates.has(j.status)&&j.settings?.type==='image'&&jobProvider(j)==='fal').length;
  const videos=activeJobs.filter(j=>slotStates.has(j.status)&&j.settings?.type!=='image').length;
  $('active-status').textContent='Seedream '+spicyImages+' / '+limitFor('image')+' · Nano '+geminiRunning+' / '+limitFor('image')+(geminiInterrupted?' · '+geminiInterrupted+(customerMode?' Nano result(s) to review':' old Nano interrupted'):'')+(batchImages?' · '+batchImages+' Nano batch queued':'')+' · Controlled Pose '+falImages+' / '+limitFor('image')+' · videos '+videos+' / '+limitFor('video')+(saving?' · '+saving+' saving (no generation slot)':'');
  const labels={submitting:'Submitting',queued:'Queued',running:'Generating',saving:'Saving to private archive',uncertain:customerMode?'Result unconfirmed; original credits under review':'Interrupted: check provider before another attempt'};
  const providerLabel=j=>jobProvider(j)==='gemini'?'Gemini':jobProvider(j)==='openrouter'?'OpenRouter':jobProvider(j)==='fal'?'FAL':'SpicyAPI';
  $('active-detail').textContent=activeJobs.map((j,i)=>(i+1)+'. '+(j.settings?.type==='image'?'Image':'Video')+' · '+providerLabel(j)+' · '+labels[j.status]+(j.error?' · '+j.error:'')+(j.providerTaskId?' · '+j.providerTaskId:'')).join('\n')+(customerMode&&uncertainCount?'\nPV LAB cannot confirm this earlier result. No automatic retry or duplicate charge. Its credits remain reserved for provider review. A new generation has a separate charge. Contact support for the original request.':'');
  $('active-detail').style.whiteSpace='pre-line';
  $('resolve').hidden=customerMode||!activeJobs.some(j=>j.status==='uncertain');
  if($('queue-support'))$('queue-support').hidden=!customerMode||!uncertainCount;
  if(tool==='video'&&selectedVideoJob){
    const updated=activeJobs.find(j=>j.id===selectedVideoJob.id);
    if(updated){
      selectedVideoJob=updated;videoJobCache.set(updated.id,updated);
      updateVideoInspector(updated);showVideoJobStage(updated);
    }
  }
  schedulePoll();update();
}
function setActive(job){if(!job)return;setActiveJobs([...activeJobs.filter(j=>j.id!==job.id),job]);frameMaker?.onJob(job);videoUpscaler?.onJob(job);}
async function poll(){
  if(!owner||!activeJobs.length||polling)return;
  const startedEpoch=epoch,snapshot=activeJobs.filter(j=>j.status!=='uncertain');
  if(!snapshot.length)return;
  clearTimeout(timer);timer=null;polling=true;
  try{
    const responses=await Promise.allSettled(snapshot.map(j=>api('/api/jobs/'+j.id)));
    if(!owner||startedEpoch!==epoch)return;
    const finished=[];let error=null;
    responses.forEach((result,i)=>{
      if(result.status==='fulfilled'){
        const job=result.value.job;setActive(job);
        if(tool==='image'&&!assetLibrary?.active()&&job.settings?.type==='image'&&job.settings.mode!=='upscale')surfaceHistoryJob(job);
        if(!activeStates.has(job.status))finished.push(job);
      }else error=result.reason;
    });
    if(finished.length){
      const chosen=finished.find(j=>autoPreview?.id===j.id);
      const show=chosen&&autoPreview.revision===previewRevision&&(!busy||chosen.settings?.mode==='upscale');
      if(chosen)autoPreview=null;
      await syncHistory();
      if(!owner||startedEpoch!==epoch)return;
      if(chosen&&chosen.settings?.mode==='upscale'&&!hasResult(chosen))upscaleResultUI.finishedWithoutResult();
       if(show&&hasResult(chosen))await openVideo(chosen,{scroll:false,justFinished:chosen.settings?.mode==='upscale'});
      const ready=finished.filter(hasResult).length,failed=finished.filter(j=>j.status==='failed');
      if(failed.length)notify(isContentRestriction(failed[0].error)?'This model declined the request under its content guidelines. Your prompt is saved in History. Edit it or explore another model.':'Generation failed: '+(failed.length>1?failed.length+' jobs failed. ':'')+(failed[0].error||'The provider did not return an image. Check History.'),true);
      // Successful results are already available in the viewer and History; avoid a redundant toast.
      else if(!ready)notify(isContentRestriction(finished[0].error)?'This model declined the request under its content guidelines. Edit the prompt or choose another model in History.':finished[0].error||'No output file was returned. Nothing is available to download.',true);
    }
    if(error)notify(error.message,true);
  }catch(e){if(owner&&startedEpoch===epoch)notify(e.message,true);}
  finally{if(startedEpoch===epoch){polling=false;schedulePoll();}}
}
$('resolve').onclick=()=>action(async()=>{const interrupted=activeJobs.find(j=>j.status==='uncertain'&&jobProvider(j)===currentProvider())||activeJobs.find(j=>j.status==='uncertain');if(!interrupted||!confirm('First check '+({openrouter:'OpenRouter',gemini:'Google AI Studio',fal:'FAL',higgsfield:'Higgsfield',spicy:'SpicyAPI'}[jobProvider(interrupted)])+' activity and charges for request '+interrupted.id+'. This clears only this interrupted request without sending another generation. Continue only after checking.'))return;await api('/api/jobs/'+interrupted.id+'/resolve',{method:'POST',body:{confirm:true}});await syncHistory();});
/* The queue is a small navigation popover, not a persistent bottom status slab. */
document.addEventListener('pointerdown',event=>{
  const queue=$('active');
  if(queue?.open&&!queue.contains(event.target))queue.open=false;
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&$('active')?.open)$('active').open=false;
});
function button(text,fn,run=action){const b=document.createElement('button');b.className='quiet';b.textContent=text;b.onclick=()=>run(fn);return b;}
async function assetFile(id,name='source'){const generation=epoch,blob=await assetBlob(id);if(!owner||generation!==epoch)throw Error('Session changed.');const ext=({'image/jpeg':'jpg','video/quicktime':'mov','audio/mpeg':'mp3','audio/x-wav':'wav'})[blob.type]||blob.type.split('/')[1];return new File([blob],name+'.'+ext,{type:blob.type});}
async function restore(job){
  if(job?.settings?.engine==='video-upscale'){
    if(tool!=='upscale')setTool('upscale');
    await videoUpscaler.restore(job);return;
  }
  const p=job.settings||{};
  const destination=p.mode==='upscale'?'upscale':p.type||'video';
  if(tool!==destination)setTool(destination);
  clearMedia();engine=engineFor(p);imageReferenceMode=p.referenceMode==='references'?'references':'base';$('composer-exact-prompt').checked=p.exactPrompt===true;
  if(p.mode==='upscale'){
    upscaleEngine=UPSCALE_PUBLIC_ENGINES.includes(p.upscaleEngine)?p.upscaleEngine:'seedvr2';$('upscale-engine').value=upscaleEngine;
    upscalePrecisionExpanded=upscaleEngine==='topaz-precision';
    $('upscale-scale').value=String(p.scale===4?4:2);
    $('upscale-topaz-model').value=p.topazModel==='High Fidelity V3'?'High Fidelity V3':'Standard V2';
  }else if(p.type==='image'){
    imageEngine=['gptimage','seedream55','flash','kling','qwen3','krea3','zspicy','seedreamlite','gemini21'].includes(p.engine)?p.engine:p.engine==='gemini'||p.provider==='gemini'?'gemini':p.engine==='soulpro'?'soulpro':p.engine==='soul'?'soul':p.engine==='fal'||p.provider==='fal'?'fal':'seedream';
    imageProcessing=p.processing==='batch'?'batch':'normal';$('image-engine').value=imageEngine;$('image-processing').value=imageProcessing;
    if(imageEngine==='soul'){soul.setSelected(p.characterId||'');soul.restore(p);}
    if(imageEngine==='soulpro'){
      soulProModel=['soul2','kontextmax'].includes(p.soulProModel)?p.soulProModel:'ideogram45';if(soulProModel==='soul2'){hf.select(p.characterId||'');$('hf-bar-ratio').value=['16:9','9:16','4:3','3:4','1:1','2:3','3:2'].includes(p.aspectRatio)?p.aspectRatio:'source';$('hf-resolution').value=p.resolution==='720p'?'720p':'1080p'};soulProQuality=['very_low','low','medium','high'].includes(p.soulProQuality)?p.soulProQuality:'medium';
      $('soul-pro-model').value=soulProModel;$('soul-pro-quality').value=soulProQuality;$('soul-pro-seed').value=p.seed??'';updateSoulProModelUi();
    }
    if(imageEngine==='fal')poseMapSourceId=p.poseMapSourceId||null;
  }
  setTool(p.mode==='upscale'?'upscale':p.type||'video');setMode(p.mode||'start');
  const soulPro=tool==='image'&&imageEngine==='soulpro',controlledPose=tool==='image'&&imageEngine==='fal';
  if(tool==='image'&&!soulPro){$('start-mode').hidden=true;$('reference-mode').hidden=imageEngine==='soul';}
  if(soulPro){if(job.sourceId)await setImage(await assetFile(job.sourceId,'base-image'),job.sourceId);}
  else{
    const refs=tool==='image'&&imageEngine!=='soul'||['reference','extend','transform'].includes(p.mode);
    if(refs){
      // Curated Style inputs belong to the selected Mood. Restore only user
      // images; the loader reattaches styles if that Mood is still selected.
      const saved=(p.referenceSourceIds||[]).map((id,i)=>({id,label:p.referenceRoles?.[i]||{name:'reference-'+(i+1),role:'none'}}))
        .filter(ref=>!isMoodStyleReference(ref.label));
      if(saved.length){const files=await Promise.all(saved.map(ref=>assetFile(ref.id,(ref.label.name||'reference').replace(/\.[^.]+$/,''))));await addReferences(files,saved.map(ref=>ref.id),saved.map(ref=>ref.label));}
    }
    else if(job.sourceId&&!['extend','transform'].includes(p.mode)){await setImage(await assetFile(job.sourceId,'start-frame'),job.sourceId);if(p.lastSourceId)await setLastImage(await assetFile(p.lastSourceId,'last-frame'),p.lastSourceId);}
  }
  if(controlledPose)poseMapSourceId=p.poseMapSourceId||null;moodUI.restore(p,true);$('prompt').value=usesReferenceGuidance()?originalImageDirection(p).text:p.moodOriginalPrompt??p.prompt??'';
  if(soulPro){$('soul-pro-model').value=soulProModel;$('soul-pro-seed').value=p.seed??'';}
  if(p.duration&&!([...$('duration').options].some(o=>Number(o.value)===p.duration)))$('duration').add(new Option(p.duration+' sec',String(p.duration)));
  $('duration').value=p.duration||15;
  if(!isFalUpscale())$('resolution').value=p.resolution||(tool==='upscale'?'4k':tool==='image'?(imageEngine==='seedream55'?'1.5k':ownerAccount&&imageEngine==='seedream'?'1k':'2k'):'1080p');
  $('ratio').value=p.aspectRatio||'auto';$('seed').value=p.seed??'';$('audio').checked=p.audio!==false;$('video-camera-lock').checked=p.cameraFixed===true;$('output-format').value=p.outputFormat||'jpeg';
  if(controlledPose){$('pose-strength').value=String(p.poseStrength??1);$('identity-strength').value=String(p.identityStrength??0.7);$('controlled-pose-seed').value=p.seed??'';$('pose-strength-value').textContent=Number(p.poseStrength??1).toFixed(2);$('identity-strength-value').textContent=Number(p.identityStrength??0.7).toFixed(2);$('pose-preview-status').textContent=poseMapSourceId?'Saved pose map will be reused.':'';}
  if(p.engine==='seedance'||engineFor(p)==='seedance')await mediaRefs.restore(p);
  configureVideoControls();update();
  notify(tool==='upscale'?'Original image restored with Premium Upscale. Nothing generated or charged.':soulPro?'Base image, prompt and engine restored. The current saved Nina identity will be used. Nothing generated or charged.':'Original media, reference roles, prompt and settings restored. Nothing generated or charged.');
  $(tool==='upscale'?'upscale-check-price':'prompt').focus();window.scrollTo({top:0,behavior:'smooth'});
}
// A reference is never a result. Downloads always address the stored output asset.
function hasResult(job){return job.status==='completed'&&typeof job.outputId==='string'&&!!job.outputId;}
function resultFormat(blob){
  const formats={'image/jpeg':['image','jpg'],'image/png':['image','png'],'image/webp':['image','webp'],'video/mp4':['video','mp4'],'video/webm':['video','webm']};
  const format=formats[blob.type.split(';')[0]];
  if(!blob.size||!format)throw new Error('The output file could not be opened. Refresh History and try View or Download again.');
  return format;
}

/* Image detail: full viewport artwork plus a persistent metadata inspector. */
let imageDetailJob=null;
let characterPortraitReview=null;
function reviewingCharacterPortrait(){
  return characterPortraitReview&&characterPortraitReview.epoch===epoch&&
    characterPortraitReview.sessionId===clerk?.session?.id;
}
const approveCharacterPortrait=$('image-detail-character-template').content.firstElementChild;
approveCharacterPortrait.onclick=()=>{
  const job=imageDetailJob;
  if(!reviewingCharacterPortrait()||!job||!hasResult(job))return;
  try{returnWithCharacterPortrait(job.outputId,characterPortraitReview.sessionId,characterPortraitReview.fromIdentity);}
  catch{notify('Could not return this portrait to Character Studio. Reopen it and try again.',true);}
};
$('image-detail-scene-save').onclick=()=>{const job=imageDetailJob;if(!job||!hasResult(job)){notify('Choose a completed Gallery image first.',true);return;}closeImageDetail();void sceneLibrary.fromGallery(job);};
const imageDetailFavoritePending=new Set();
function paintImageDetailFavorite(){
  const job=imageDetailJob,button=$('image-detail-favorite');
  const favorite=!!job?.favorite;
  button.disabled=!job||job.favorite===undefined||imageDetailFavoritePending.has(job.id);
  button.setAttribute('aria-pressed',String(favorite));
  button.setAttribute('aria-label',favorite?'Remove from favorites':'Add to favorites');
  button.title=button.getAttribute('aria-label');
}
const filmPanel=$('image-film-finish');
const filmControls=createFilmFinishControls(filmPanel,{onChange:()=>{
  if(filmBusy||!imageDetailJob)return;
  filmPanel.dataset.filmPending='true';
  filmStatus.textContent='Changes not applied';
  filmStatus.title='Press Apply finish to update the displayed image.';
}});
const filmActions=document.createElement('div');filmActions.className='film-finish-actions';
const filmApply=document.createElement('button');filmApply.id='image-film-apply';filmApply.type='button';filmApply.textContent='Apply finish';
const filmOriginal=document.createElement('button');filmOriginal.id='image-film-original';filmOriginal.type='button';filmOriginal.textContent='Download original';
const filmStatus=document.createElement('span');filmStatus.className='film-finish-status';filmStatus.setAttribute('role','status');
filmActions.append(filmApply,filmOriginal);filmPanel.append(filmActions);
filmPanel.querySelector('strong')?.append(filmStatus);
let filmBusy=false;
filmApply.onclick=async()=>{
  const job=imageDetailJob,requestEpoch=epoch;if(!owner||!hasResult(job)||filmBusy)return;
  filmBusy=true;filmControls.lock(true);filmApply.disabled=true;filmStatus.textContent='Applying…';
  try{
    const response=await api('/api/jobs/'+job.id+'/film-finish',{method:'POST',body:{outputId:job.outputId,settings:filmControls.get()}});
    if(!owner||epoch!==requestEpoch)return;
    imageDetailCache.set(job.id,response.job);
    surfaceHistoryJob(response.job);
    if(imageDetailJob?.id===job.id&&$('image-lightbox').open)await openVideo(response.job,{scroll:false,detail:true});
    notify('Film finish saved. No new AI generation or credit charge.');
  }catch(e){if(owner&&epoch===requestEpoch&&imageDetailJob?.id===job.id)filmStatus.textContent=e.message;}
  finally{filmBusy=false;filmControls.lock(false);filmApply.disabled=false;}
};
filmOriginal.onclick=async()=>{
  const job=imageDetailJob,requestEpoch=epoch;if(!owner||!hasResult(job))return;
  try{const id=job.settings.filmOriginalId||job.outputId,blob=await assetBlob(id);if(!owner||epoch!==requestEpoch)return;
    const [,ext]=resultFormat(blob),url=URL.createObjectURL(blob);downloadUrls.add(url);saveDownload(url,id,ext);
    setTimeout(()=>{release(url);downloadUrls.delete(url);},30000);
  }catch(e){notify(e.message,true);}
};
const imageDetailCache=new Map();
let imageDetailPreviewURL=null;
let imageDetailNavDirection=1,imageDetailPrefetchReads=0;
const imageDetailPrefetchQueue=[];
function releaseImageDetailPreview(){
  release(imageDetailPreviewURL);imageDetailPreviewURL=null;
}
function imageDetailPreview(id){
  const blob=thumbnailBlobs.get(id);
  if(blob)return imageDetailPreviewURL=URL.createObjectURL(blob);
  // Reuse the already painted gallery preview even if its Blob was evicted.
  const card=[...$('history').querySelectorAll('img[data-asset]')]
    .find(img=>img.dataset.asset===id&&img.complete&&img.naturalWidth);
  return card?.currentSrc||'';
}
function prefetchImageDetailNeighbors(){
  const items=imageDetailSequence(),position=items.findIndex(job=>job.id===imageDetailJob?.id);
  imageDetailPrefetchQueue.length=0;
  if(position<0||!owner||!$('image-lightbox').open)return;
  for(const offset of [imageDetailNavDirection,-imageDetailNavDirection,2*imageDetailNavDirection]){
    const id=items[position+offset]?.outputId;
    if(id&&!assetBlobs.has(id)&&!assetReads.has(id))imageDetailPrefetchQueue.push(id);
  }
  pumpImageDetailPrefetch();
}
function pumpImageDetailPrefetch(){
  // Bound speculative downloads; current navigation uses the shared in-flight
  // read immediately and never waits behind this queue. The 96 MB cache owns bytes.
  while(owner&&$('image-lightbox').open&&imageDetailPrefetchReads<1&&imageDetailPrefetchQueue.length){
    const id=imageDetailPrefetchQueue.shift();
    if(assetBlobs.has(id)||assetReads.has(id))continue;
    imageDetailPrefetchReads++;
    void assetBlob(id).catch(()=>{}).finally(()=>{imageDetailPrefetchReads--;pumpImageDetailPrefetch();});
  }
}
const imageDetailSourceURLs=new Set(); // small inspector previews
let imageDetailSourceIds=[];
let imageDetailSourceOriginalURL=null; // full resolution, only while opened
let imageDetailSourceOriginalMime=null;
let imageDetailSourceAssetId=null;
let imageDetailSourceRevision=0,imageDetailSourceOpenRevision=0;
function imageDetailSequence(){
  return [...$('history').querySelectorAll('.card[data-kind="image"]')]
    .map(card=>imageDetailCache.get(card.dataset.job))
    .filter(job=>job&&hasResult(job));
}
function refreshImageDetailNavigation(){
  const items=imageDetailSequence();
  const pos=items.findIndex(job=>job.id===imageDetailJob?.id);
  $('image-lightbox-counter').textContent=pos>=0?(pos+1)+' / '+items.length:'Image archive';
  $('image-detail-prev').hidden=pos<=0;
  $('image-detail-next').hidden=pos<0||pos>=items.length-1;
  $('image-detail-prev').disabled=false;
  $('image-detail-next').disabled=false;
}
async function navigateImageDetail(direction){
  if(!owner||!$('image-lightbox').open||$('image-source-lightbox').open)return;
  const items=imageDetailSequence(),position=items.findIndex(job=>job.id===imageDetailJob?.id);
  const next=items[position+direction];
  if(!next||position<0)return;
  imageDetailNavDirection=direction<0?-1:1;
  try{await openVideo(next,{scroll:false,detail:true});}
  catch(error){if(owner)notify('Unable to open this image. '+error.message,true);}
  finally{refreshImageDetailNavigation();}
}
function closeImageSourceViewer(){
  ++imageDetailSourceOpenRevision;
  if($('image-source-lightbox').open)$('image-source-lightbox').close();
  $('image-source-preview').removeAttribute('src');
  if(imageDetailSourceOriginalURL){release(imageDetailSourceOriginalURL);imageDetailSourceOriginalURL=null;}
  imageDetailSourceOriginalMime=null;
  $('image-source-download').disabled=true;
}
function releaseImageDetailSource(){
  ++imageDetailSourceRevision;
  closeImageSourceViewer();
  $('image-source-preview').removeAttribute('src');
  for(const url of imageDetailSourceURLs)release(url);
  imageDetailSourceURLs.clear();imageDetailSourceIds=[];
  imageDetailSourceAssetId=null;
  $('image-detail-reference-strip').replaceChildren();
  $('image-detail-reference-wrap').hidden=true;
}
function imageDetailReferenceIds(job){
  return visibleImageReferenceIds(job);
}
function showImageDetailSource(job){
  releaseImageDetailSource();
  const refIds=imageDetailReferenceIds(job);
  if(!refIds.length)return;
  const revision=imageDetailSourceRevision;
  imageDetailSourceIds=refIds;
  $('image-detail-reference-caption').textContent=refIds.length===1?'Source image':'References · '+refIds.length;
  $('image-detail-reference-wrap').hidden=false;
  refIds.forEach((assetId,index)=>{
    const button=document.createElement('button');button.type='button';
    button.className='image-detail-reference-item';
    button.setAttribute('aria-label','Open original reference '+(index+1)+' of '+refIds.length);
    button.setAttribute('aria-haspopup','dialog');button.title='View original reference '+(index+1);
    const img=document.createElement('img');img.alt='';img.width=58;img.height=68;img.hidden=true;
    if(index===0)img.id='image-detail-reference-thumb';
    const number=document.createElement('span');number.textContent=String(index+1);number.setAttribute('aria-hidden','true');
    button.append(img,number);button.onclick=()=>openImageDetailSource(assetId);
    $('image-detail-reference-strip').append(button);
    void assetThumbnailBlob(assetId).then(blob=>{
      if(!owner||revision!==imageDetailSourceRevision||imageDetailJob?.id!==job.id||!$('image-lightbox').open)return;
      if(!blob?.type.startsWith('image/'))return;
      const url=URL.createObjectURL(blob);imageDetailSourceURLs.add(url);
      img.src=url;img.hidden=false;
    }).catch(()=>{/* The numbered tile still opens the original when its thumbnail is unavailable. */});
  });
}

function openImageDetailSource(assetId){
  if(!owner||!$('image-lightbox').open||!imageDetailSourceIds.includes(assetId)||$('image-detail-reference-wrap').hidden)return;
  const dialog=$('image-source-lightbox');
  if(dialog.open)return;
  imageDetailSourceAssetId=assetId;
  $('image-source-title').textContent=imageDetailSourceIds.length===1?'Original image':'Reference '+(imageDetailSourceIds.indexOf(assetId)+1)+' of '+imageDetailSourceIds.length;
  const stage=$('image-source-stage'),img=$('image-source-preview');
  const sourceRevision=imageDetailSourceRevision;
  const openRevision=++imageDetailSourceOpenRevision;
  stage.classList.remove('is-zoomed');
  stage.setAttribute('aria-busy','true');
  $('image-source-fit').textContent='Fit';
  $('image-source-fit').setAttribute('aria-pressed','false');
  $('image-source-fit').disabled=true;
  $('image-source-download').disabled=true;
  imageDetailSourceOriginalMime=null;
  $('image-source-dimensions').textContent='LOADING ORIGINAL IMAGE…';
  $('image-source-unavailable').textContent='Loading original image…';
  $('image-source-unavailable').hidden=false;
  img.removeAttribute('src');img.hidden=true;
  dialog.showModal();
  $('image-source-close').focus();
  void assetBlob(assetId).then(blob=>{
    if(!owner||openRevision!==imageDetailSourceOpenRevision||sourceRevision!==imageDetailSourceRevision||!dialog.open||imageDetailSourceAssetId!==assetId)return;
    if(!blob?.type?.startsWith('image/'))throw Error('Original image unavailable');
    imageDetailSourceOriginalURL=URL.createObjectURL(blob);
    imageDetailSourceOriginalMime=blob.type.split(';')[0];
    img.src=imageDetailSourceOriginalURL;
    img.hidden=false;
    $('image-source-unavailable').hidden=true;
  }).catch(()=>{
    if(openRevision!==imageDetailSourceOpenRevision||!dialog.open)return;
    stage.setAttribute('aria-busy','false');
    $('image-source-unavailable').textContent='The full-resolution original could not be opened.';
    $('image-source-unavailable').hidden=false;
  });
}
function updateImageSourceDimensions(){
  const img=$('image-source-preview');
  if(!$('image-source-lightbox').open||!img.naturalWidth||!img.naturalHeight)return;
  $('image-source-stage').setAttribute('aria-busy','false');
  $('image-source-fit').disabled=false;
  $('image-source-download').disabled=!imageDetailSourceOriginalURL||!imageDetailSourceOriginalMime;
  $('image-source-dimensions').textContent=img.naturalWidth+' × '+img.naturalHeight+' / ORIGINAL RATIO';
}

function detailModelName(job){
  const settings=job?.settings||{};
  return settings.mode==='upscale'?upscaleName(settings):imageModelLabel(settings);
}
function galleryImageModelName(job){
  // One source of truth across Assets, History, pending cards and image details.
  return detailModelName(job);
}
function detailDate(value){
  const date=new Date(value);
  return Number.isFinite(date.valueOf())?date.toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'}):'Unknown';
}
function fillDetailExtraActions(job,kind){
  const extra=$(kind==='image'?'image-detail-extra':'video-detail-extra');
  const box=$(kind==='image'?'image-detail-extra-list':'video-detail-extra-list');
  if(!extra||!box)return;
  box.replaceChildren();extra.open=false;
  const card=[...$('history').children].find(item=>item.dataset.job===job.id);
  const standard=kind==='image'
    ? new Set(['Download image','View image','Reuse','Repair','Upscale','Use in Video','Delete'])
    : new Set(['Download video','View video','Reuse','Delete']);
  if(card){
    for(const original of card.querySelectorAll('.cardactions button')){
      if(standard.has(original.textContent)||original.disabled)continue;
      const btn=document.createElement('button');btn.type='button';
      btn.textContent=original.textContent;btn.className='detail-extra-action';
      btn.onclick=()=>{
        if(kind==='image')closeImageDetail();
        original.click();
      };
      box.append(btn);
    }
  }
  extra.hidden=kind==='image'?false:box.children.length===0;
}
function showImageDetail(job,hasOutput,loading=false){
  if(!job||!owner)return;
  if(reviewingCharacterPortrait()&&hasResult(job)){
    if(!approveCharacterPortrait.isConnected)$('image-detail-character-template').after(approveCharacterPortrait);
    approveCharacterPortrait.disabled=loading||!hasOutput;
  }else if(approveCharacterPortrait.isConnected)approveCharacterPortrait.remove();
  const changed=imageDetailJob?.id!==job.id;
  imageDetailJob=job;
  const params=job.settings||{},dialog=$('image-lightbox'),stage=$('image-lightbox-stage');
  stage.setAttribute('aria-busy',String(loading));
  stage.classList.remove('is-zoomed');stage.scrollTo({top:0,left:0,behavior:'instant'});
  $('image-lightbox-fit').setAttribute('aria-pressed','false');
  $('image-lightbox-fit').textContent='Fit';
  $('image-lightbox-fit').disabled=!hasOutput||loading;
  $('image-lightbox-title').textContent=hasOutput||loading?'Image result':'Image record';
  const contentRestricted=job.status==='failed'&&isContentRestriction(job.error);
  $('image-detail-status').textContent=jobCreditNotice(job)||(contentRestricted?'Restricted':job.status?.charAt(0).toUpperCase()+String(job.status||'').slice(1));
  $('image-detail-status').dataset.status=contentRestricted?'restricted':job.status||'';
  paintImageDetailFavorite();
  filmPanel.hidden=!(params.moodId==='hong-kong-nights'||eightiesBaseFinish(params))||!hasResult(job);
  if(!filmPanel.hidden){
    filmControls.set(params.filmFinish||(eightiesBaseFinish(params)?EIGHTIES_100_FILM_FINISH:FILM_FINISH_OFF));filmControls.lock(filmBusy||loading);
    filmApply.disabled=filmBusy||loading;filmOriginal.disabled=loading;
    filmPanel.dataset.filmPending='false';
    const earlierFilm=params.filmFinishStatus==='applied'&&params.filmFinishRevision!==FILM_FINISH_RENDER_REVISION;
    filmStatus.textContent=params.filmFinishStatus==='failed'?'Finish failed':earlierFilm?'Earlier finish':params.filmFinishStatus==='applied'?'Applied':params.filmFinishStatus==='off'?'Original shown':eightiesBaseFinish(params)?'Analog finish available':'Not applied';
    filmStatus.title=params.filmFinishStatus==='failed'?String(params.filmFinishError||'Film processing failed.'):
      earlierFilm?'An older film finish was saved. Press Apply finish to update it.':
      params.filmFinishStatus==='applied'?'The displayed image has this finish applied.':
      'Slider settings are selected but the image has not been processed. Press Apply finish.';
  }

  const mood=moodById(params.moodId),customMood=params.moodId==='custom'&&params.customMoodName;
  const moodName=customMood?String(params.customMoodName):mood?.name||'';
  const promptText=userFacingImagePrompt(params);
  // The provider's compiled styling stays private, only authored text is displayed.
  $('image-detail-mood-feature').hidden=!moodName;
  $('image-detail-mood-name').textContent=moodName;
  const intensity=Number(params.moodIntensity);
  $('image-detail-mood-strength').textContent=moodName&&Number.isFinite(intensity)?Math.round(intensity)+'% intensity':'';
  const hasWrittenDirection=!!promptText;
  const hasPromptRecords=typeof params.customerPrompt==='string';
  $('image-detail-prompt-header').hidden=!hasWrittenDirection&&!hasPromptRecords;
  $('image-detail-prompt').hidden=!hasWrittenDirection&&!hasPromptRecords;
  $('image-detail-enhancement-section').hidden=typeof params.promptEnhancement!=='string';
  $('image-detail-enhancement').textContent=params.promptEnhancement||'No automatic enhancement.';
  $('image-detail-provider-section').hidden=typeof params.providerPrompt!=='string';
  $('image-detail-provider-prompt').textContent=params.providerPrompt||'';
  $('image-detail-copy').disabled=!hasWrittenDirection;
  $('image-detail-prompt-heading').textContent=hasPromptRecords?'Original customer prompt':moodName?'Your direction':'Prompt';
  $('image-detail-prompt').textContent=promptText||(hasPromptRecords?'No written direction.':'');
  $('image-detail-prompt').classList.toggle('is-collapsible',promptText.length>160);
  $('image-detail-prompt').classList.remove('is-expanded');
  $('image-detail-expand').setAttribute('aria-expanded','false');
  $('image-detail-expand').innerHTML='Show more <span aria-hidden="true">⌄</span>';
  $('image-detail-expand').hidden=promptText.length<=160;
  $('image-detail-metadata').open=true;
  document.querySelector('#image-detail-metadata .image-detail-secondary-data').open=false;
  $('image-detail-model').textContent=detailModelName(job);
  $('image-detail-mood-row').hidden=!!moodName || !params.moodId;
  const photoLook=params.moodId==='hong-kong-nights'&&params.moodVariant&&params.moodVariant!=='original'?(HONG_KONG_VARIANTS[params.moodVariant]?.label||''):'';
  $('image-detail-mood-value').textContent=params.moodId?[moodName||'Mood',photoLook,(params.moodIntensity||60)+'%'].filter(Boolean).join(' · '):'';
  $('image-detail-resolution').textContent=String(params.resolution||'Source').toUpperCase();
  $('image-detail-pixels').textContent='';
  $('image-detail-ratio').textContent=params.aspectRatio==='auto'?'Adaptive':String(params.aspectRatio||'Original');
  $('image-detail-created').textContent=detailDate(job.createdAt);
  $('image-detail-references').textContent=String(imageDetailReferenceIds(job).length);
  $('image-detail-price').textContent=customerMode?(jobCreditsReturned(job)?'Credits returned':job.estimatedUsd!=null?wallet.jobCharge(job):'Not charged'):job.settledUsd!=null?money(job.settledUsd):job.estimatedUsd!=null?'Estimate '+money(job.estimatedUsd):'Not reported';
  $('image-detail-dimensions').textContent=loading?(hasOutput?'PREVIEW / LOADING FULL IMAGE…':'Loading image…'):hasOutput?'FIT TO VIEW / ORIGINAL RATIO':contentRestricted?'CONTENT RESTRICTION':'NO RESULT AVAILABLE';
  $('image-lightbox-img').hidden=!hasOutput;
  stage.classList.toggle('is-content-restricted',contentRestricted);
  $('image-lightbox-content-notice').hidden=!contentRestricted;
  $('image-lightbox-content-description').textContent=contentRestricted?contentRestrictionGuidance(job):'';
  $('image-lightbox-content-credits').hidden=!jobCreditsReturned(job);
  $('image-lightbox-unavailable').hidden=hasOutput||loading||contentRestricted;
  $('image-lightbox-unavailable').textContent=job.status==='uncertain'?'Provider status is unknown. Nothing will be resubmitted automatically.':job.status==='draft'?'Saved draft. Choose Reuse to continue editing.':'No finished output file is available for this record.';
  $('image-detail-status-help').hidden=contentRestricted||!['failed','uncertain'].includes(job.status);
  $('image-detail-status-help').textContent=contentRestricted?'':job.error||(job.status==='uncertain'?'Verify the provider request before trying again.':'The provider did not return an output.');
  for(const id of ['image-detail-replace','image-detail-edit','image-detail-video','image-detail-reference','image-detail-upscale','image-detail-repair','image-detail-edit-area','image-detail-mood','image-detail-save-mood','image-lightbox-download'])
    $(id).disabled=!hasOutput||loading;
  $('image-detail-delete').disabled=activeStates.has(job.status);
  fillDetailExtraActions(job,'image');
  // Keep the app's one-piece result scroller at the photo when opening or
  // navigating to a different image. Do not jump during async preview upgrades.
  const resetViewerScroll=changed||!dialog.open;
  if(!dialog.open)dialog.showModal();
  if(resetViewerScroll)dialog.querySelector('.image-detail-layout')?.scrollTo({top:0,left:0,behavior:'instant'});
  if(changed)showImageDetailSource(job);
  refreshImageDetailNavigation();
}
async function openImageRecord(job){
  if(!job||(!['image','upscale'].includes(tool)&&!assetLibrary?.active()))return;
  if(hasResult(job))return openVideo(job,{scroll:false,detail:true});
  $('image-lightbox-img').removeAttribute('src');
  showImageDetail(job,false);
}
function closeImageDetail(){
  closeImageSourceViewer();
  if($('image-lightbox').open)$('image-lightbox').close();
}
function executeImageDetail(fn){
  const job=imageDetailJob;
  if(!job||busy||!owner)return;
  closeImageDetail();
  void action(()=>fn(job));
}
async function applyMoodToImage(job){
  if(!hasResult(job))throw new Error('Choose a completed image first.');
  const base=await assetFile(job.outputId,'mood-base-image');
  if((references.length||file||$('prompt').value.trim())&&!confirm('Replace the current unsaved editor to apply a mood to this image?'))return;
  moodUI.clear(true);clearMedia();
  if(!['gptimage','seedream55','seedream','seedreamlite','gemini','gemini21'].includes(imageEngine)){imageEngine='seedream55';$('image-engine').value='seedream55';}
  setTool('image');await addReferences([base],[job.outputId]);
  $('prompt').value='';update();moodUI.open();
  notify('Image loaded as the base. Choose a mood, then press Generate. Nothing has been submitted.');
}
async function useImageAsReference(job){
  if(!hasResult(job))throw new Error('Choose a completed image first.');
  if(tool!=='image'||assetLibrary?.active())setTool('image');
  if(['soul','soulpro'].includes(imageEngine)){
    imageEngine='seedream55';$('image-engine').value='seedream55';setTool('image');
  }
  const source=await assetFile(job.outputId,'image-reference');
  await addReferences([source],[job.outputId]);
  notify('Image added to the current references. Choose its role in Controls if needed.');
}
$('image-lightbox-close').onclick=closeImageDetail;
$('image-source-close').onclick=closeImageSourceViewer;
$('image-source-back').onclick=closeImageSourceViewer;
$('image-source-download').onclick=()=>{
  // The actual original is already loaded inside the source viewer. Never
  // download its compressed card thumbnail, and never request a second copy.
  if(!owner||!$('image-source-lightbox').open||!imageDetailSourceOriginalURL||!imageDetailSourceAssetId)return;
  const ext=({'image/jpeg':'jpg','image/png':'png','image/webp':'webp'})[imageDetailSourceOriginalMime];
  if(!ext||$('image-source-download').disabled)return;
  saveDownload(imageDetailSourceOriginalURL,'source-'+imageDetailSourceAssetId,ext);
};
$('image-source-stage').onclick=event=>{
  if(event.target===$('image-source-stage'))closeImageSourceViewer();
};
$('image-source-fit').onclick=()=>{
  const stage=$('image-source-stage'),zoom=!stage.classList.contains('is-zoomed');
  stage.classList.toggle('is-zoomed',zoom);
  $('image-source-fit').textContent=zoom?'100%':'Fit';
  $('image-source-fit').setAttribute('aria-pressed',String(zoom));
  stage.scrollTo({top:0,left:0,behavior:'instant'});
};
$('image-source-preview').onload=updateImageSourceDimensions;
$('image-source-preview').onerror=()=>{
  if(!$('image-source-lightbox').open)return;
  $('image-source-stage').setAttribute('aria-busy','false');
  $('image-source-preview').hidden=true;
  $('image-source-fit').disabled=true;
  $('image-source-download').disabled=true;
  $('image-source-unavailable').hidden=false;
  $('image-source-dimensions').textContent='ORIGINAL IMAGE UNAVAILABLE';
};
$('image-source-lightbox').addEventListener('close',()=>{
  if($('image-source-lightbox').open)return; // Ignore a delayed close event if already reopened.
  ++imageDetailSourceOpenRevision;
  if(imageDetailSourceOriginalURL){release(imageDetailSourceOriginalURL);imageDetailSourceOriginalURL=null;}
  imageDetailSourceOriginalMime=null;
  $('image-source-download').disabled=true;
  $('image-source-preview').removeAttribute('src');
  $('image-source-stage').classList.remove('is-zoomed');
  $('image-source-stage').setAttribute('aria-busy','false');
  $('image-source-unavailable').hidden=true;
  $('image-source-fit').textContent='Fit';
  $('image-source-fit').setAttribute('aria-pressed','false');
  $('image-source-fit').disabled=true;
});
$('image-detail-prev').onclick=()=>void navigateImageDetail(-1);
$('image-detail-next').onclick=()=>void navigateImageDetail(1);
$('image-detail-expand').onclick=()=>{
  const expanded=$('image-detail-prompt').classList.toggle('is-expanded');
  $('image-detail-expand').setAttribute('aria-expanded',String(expanded));
  $('image-detail-expand').innerHTML=expanded?'Show less <span aria-hidden="true">⌃</span>':'Show more <span aria-hidden="true">⌄</span>';
};
document.addEventListener('keydown',event=>{
  if(!$('image-lightbox').open||imageViewerEditor.active()||$('image-source-lightbox').open||event.altKey||event.ctrlKey||event.metaKey||event.target.closest('input,textarea,select,[contenteditable="true"]'))return;
  if(event.key==='Escape'&&$('image-detail-extra').open){
    event.preventDefault();$('image-detail-extra').open=false;
    $('image-detail-extra').querySelector('summary').focus();return;
  }
  if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
    event.preventDefault();
    void navigateImageDetail(event.key==='ArrowLeft'?-1:1);
  }
});
let detailTouchStart=null;
$('image-lightbox-stage').addEventListener('touchstart',event=>{
  if(event.touches.length===1)detailTouchStart={x:event.touches[0].clientX,y:event.touches[0].clientY};
},{passive:true});
$('image-lightbox-stage').addEventListener('touchend',event=>{
  if(!detailTouchStart||!event.changedTouches.length)return;
  const dx=event.changedTouches[0].clientX-detailTouchStart.x;
  const dy=event.changedTouches[0].clientY-detailTouchStart.y;
  detailTouchStart=null;
  if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.4)void navigateImageDetail(dx<0?1:-1);
},{passive:true});
$('image-lightbox-stage').addEventListener('touchcancel',()=>{detailTouchStart=null;},{passive:true});
$('image-lightbox-fit').onclick=()=>{
  const stage=$('image-lightbox-stage'),zoom=!stage.classList.contains('is-zoomed');
  stage.classList.toggle('is-zoomed',zoom);
  $('image-lightbox-fit').setAttribute('aria-pressed',String(zoom));
  $('image-lightbox-fit').textContent=zoom?'100%':'Fit';
  stage.scrollTo({top:0,left:0,behavior:'instant'});
};
$('image-lightbox-img').onload=()=>{
  const img=$('image-lightbox-img');
  if($('image-lightbox-stage').getAttribute('aria-busy')==='true')return;
  if(img.naturalWidth&&img.naturalHeight&&resultId===imageDetailJob?.outputId){
    $('image-detail-dimensions').textContent=img.naturalWidth+' × '+img.naturalHeight+' / ORIGINAL RATIO';
    $('image-detail-pixels').textContent=img.naturalWidth+' × '+img.naturalHeight+' px';
  }
};
$('image-detail-copy').onclick=async()=>{
  if(!imageDetailJob)return;
  try{
    const text=userFacingImagePrompt(imageDetailJob.settings);if(!text)return;
    await navigator.clipboard.writeText(text);
    $('image-detail-copy').textContent='Copied ✓';
    $('image-detail-copy').dataset.copied='true';
  }catch{
    $('image-detail-copy').textContent='Copy unavailable';
  }
};
$('image-detail-video').onclick=()=>executeImageDetail(animateImage);
$('image-lightbox').addEventListener('click',event=>{
  const menu=$('image-detail-extra');if(menu.open&&!menu.contains(event.target))menu.open=false;
});
$('image-detail-favorite').onclick=async()=>{
  const job=imageDetailJob,requestEpoch=epoch;
  if(!owner||!job||job.favorite===undefined||imageDetailFavoritePending.has(job.id))return;
  const favorite=!job.favorite;
  imageDetailFavoritePending.add(job.id);paintImageDetailFavorite();
  try{
    await api('/api/library/members',{method:'POST',body:{ids:[job.id],favorite}});
    if(!owner||epoch!==requestEpoch)return;
    job.favorite=favorite;
    const cached=imageDetailCache.get(job.id);if(cached)cached.favorite=favorite;
    if(imageDetailJob?.id===job.id)imageDetailJob.favorite=favorite;
    // Refresh the existing gallery heart and Favorites view from the saved state.
    if(assetLibrary?.active())await loadHistory();else await syncHistory();
  }catch(error){if(owner&&epoch===requestEpoch)notify(error.message,true);}
  finally{imageDetailFavoritePending.delete(job.id);if(owner&&epoch===requestEpoch)paintImageDetailFavorite();}
};
$('image-detail-reuse').onclick=()=>executeImageDetail(restore);
$('image-lightbox-content-edit').onclick=()=>executeImageDetail(restore);
$('image-detail-reference').onclick=()=>executeImageDetail(useImageAsReference);
$('image-detail-mood').onclick=()=>executeImageDetail(applyMoodToImage);
$('image-detail-save-mood').onclick=()=>{
  if(!owner||!imageDetailJob||!hasResult(imageDetailJob))return;
  // Reuse this completed result as private board inspiration in the full editor.
  location.assign('./mood-creator.html?fromJob='+encodeURIComponent(imageDetailJob.id));
};
$('image-detail-upscale').onclick=()=>executeImageDetail(upscaleImage);
$('image-detail-repair').onclick=()=>executeImageDetail(openRepair);
async function openViewerEditor(mode){
  const job=imageDetailJob,requestEpoch=epoch;
  if(!job||!hasResult(job)||!owner||busy||imageSubmissionPending)return;
  try{
    const photo=await assetFile(job.outputId,'viewer-original');
    if(!owner||requestEpoch!==epoch||imageDetailJob?.id!==job.id||!$('image-lightbox').open)return;
    await imageViewerEditor.open({file:photo,id:job.outputId,action:mode});
  }catch(error){if(owner&&requestEpoch===epoch)notify(error.message,true);}
}
$('image-detail-replace').onclick=()=>void openViewerEditor('replace');
$('image-detail-edit').onclick=()=>void openViewerEditor('edit');
$('image-detail-edit-area').onclick=()=>void openViewerEditor('edit');
async function stageViewerReplacement(selection){
  // A private viewer draft: do not clear or overwrite the main Image composer.
  const requestEpoch=epoch,model=imageEngine,provider=currentProvider(),resolution=$('resolution').value;
  const check=()=>{if(!owner||epoch!==requestEpoch||imageEngine!==model||!selection.isCurrent()||!selection.selectionCurrent())
    throw Error('The image or selection changed. Nothing further was submitted.');};
  check();
  if(busy||imageSubmissionPending)throw Error('Finish the current Image action first.');
  if(!config.imageReplacementEnabled)throw Error('Reference replacement is unavailable.');
  if(!['gptimage','seedream55','seedream','seedreamlite','flash','gemini','gemini21','qwen3','krea3'].includes(model))
    throw Error('This model does not support reference replacement. Choose Seedream, Nano Banana, Qwen or Krea in Image.');
  if(tool!=='image'||!customerImageProviderReady())throw Error('Open this image in Image Studio with an available model.');
  if(customerMode&&(!customerGenerationReady||customerCreditBalance<=0))throw Error('Add credits before generating. Your selection is saved.');
  const roles={face:'identity',person:'identity',outfit:'outfit',object:'object'};
  if(!roles[selection.scope])throw Error('Choose the reference type.');
  const destinations=selection.references?.length?selection.references:[{file:selection.reference}];
  if(!destinations.length||destinations.length>9||destinations.some(ref=>!ref?.file))throw Error('Choose valid replacement photographs.');
  if(destinations.some(ref=>ref.label?.elementCategory&&ref.label.elementCategory!==({face:'characters',person:'characters',outfit:'outfits',object:'props'}[selection.scope])))
    throw Error('The saved reference does not match the selected replacement type.');
  const proposed=[{file:selection.file,id:selection.id},...destinations];
  const issue=modelImageInputIssue(model,proposed);if(issue)throw Error(issue);
  const ratio=selection.width/selection.height,choices=[...$('ratio').options].map(o=>o.value);
  const crop=choices.includes('auto')?'auto':choices.find(value=>{const [w,h]=value.split(':').map(Number);return w>0&&h>0&&Math.abs(w/h/ratio-1)<=.01;});
  if(!crop)throw Error('This model cannot preserve this crop. Choose a model with Auto aspect ratio.');
  const inspected=[];
  async function inspectReplacementSource(item){
    if(!item.id)return inspectImage(item.file);
    // A private saved asset was already validated on upload. Measure its original
    // dimensions without creating a preview + thumbnail for all eight views.
    const candidate=item.file;
    if(!candidate?.size||candidate.size>20*1024*1024||!['image/png','image/jpeg','image/webp'].includes(candidate.type))
      throw Error('A saved reference is missing or exceeds the supported image limits.');
    const {width,height}=await imageDimensions(candidate);
    if(Math.min(width,height)<240||Math.max(width,height)>12000||Math.max(width/height,height/width)>8)
      throw Error('A saved reference has unsupported dimensions.');
    return {file:candidate,id:item.id,width,height,url:null,thumbUrl:null};
  }
  try{
    for(let start=0;start<proposed.length;start+=3){
      const batch=await Promise.allSettled(proposed.slice(start,start+3).map(inspectReplacementSource));
      for(const result of batch)if(result.status==='fulfilled')inspected.push(result.value);
      const failed=batch.find(result=>result.status==='rejected');
      if(failed)throw failed.reason;
      check();
      selection.onProgress?.('Preparing '+Math.min(start+batch.length,proposed.length)+' / '+proposed.length+' source photographs. Nothing submitted.');
    }
    if(inspected[0].file!==selection.file)throw Error('The original must remain unchanged for lossless replacement.');
    const originalId=selection.id||await uploadAsset(selection.file);check();
    const referenceIds=[];
    for(let i=0;i<destinations.length;i++){
      referenceIds.push(destinations[i].id&&inspected[i+1].file===destinations[i].file?destinations[i].id:await uploadAsset(inspected[i+1].file));check();
    }
    const maskSourceId=await uploadAsset(new File([selection.mask],'replacement-selection.png',{type:'image/png'}));check();
    const selected={type:'image',engine:model,processing:'normal',referenceMode:'base',mode:'image',
      prompt:'Replace the selected '+selection.scope+' using the provided reference. Keep the original camera, perspective, lighting, and the other people exactly as they are. Preserve every overlapping hand, arm, contact point, and visible garment unless it is within the purple selection and explicitly requested. Do not invent or relocate limbs, tattoos, accessories, faces, or extra subjects. Fit the new identity to the original pose and photograph.'+(selection.direction?' '+selection.direction:''),
      resolution,aspectRatio:crop,outputFormat:'png',exactPrompt:false,
      referenceRoles:[{name:'Original image',role:'base',note:'',target:''},...destinations.map(ref=>({...ref.label,name:ref.label?.name||'Replacement reference',role:ref.label?.role||roles[selection.scope],note:ref.label?.note||'',target:ref.label?.target||''}))],
      replacement:{version:1,originalSourceId:originalId,maskSourceId,scope:selection.scope,referenceSourceIds:referenceIds}};
    const inputs={sourceId:null,lastSourceId:null,referenceSourceIds:[originalId,...referenceIds]};
    const chosen=inspected.map((item,i)=>({file:item.file,id:inputs.referenceSourceIds[i],width:item.width,height:item.height}));
    selection.onProgress?.('Checking the exact credit price and preparing references…');
    const priced=await fetchCustomerImagePrice({settings:selected,count:1,chosen,sourceMode:false,provider,disableAutoMoodReferences:true,viewerReplacement:true,
      onProgress:(phase,detail)=>selection.onProgress?.(phase+(detail?': '+detail:''))},check);check();
    if(!Number.isSafeInteger(priced?.credits)||priced.credits<1||!Number.isFinite(priced.expiresAt)||priced.expiresAt<=Date.now()+15000)
      throw Error('A valid price could not be confirmed. Nothing was charged.');
    const bound=priced.quotes?.[0];
    if(provider==='spicy'&&(!bound||bound.settings?.prompt!==selected.prompt||JSON.stringify(bound.settings?.replacement)!==JSON.stringify(selected.replacement)))
      throw Error('The quote does not match this edit. Nothing was charged.');
    let attempted=false;
    const record=job=>{if(!owner||epoch!==requestEpoch)return;if(activeStates.has(job.status))setActive(job);surfaceHistoryJob(job);refreshHistorySoon();};
    return {expiresAt:priced.expiresAt,label:!customerMode&&Number.isFinite(bound?.estimatedUsd)?money(bound.estimatedUsd):(priced.kind==='server-estimate'?'~':'')+priced.credits+' credits',
      wasSubmitted:()=>attempted,
      submit:async()=>{
        check();
        if(attempted)throw Error('This generation was already sent. Check Queue.');
        if(Date.now()+5000>=priced.expiresAt)throw Error('The price expired. Update the edit to check it again.');
        if(customerMode&&priced.credits>customerCreditBalance)throw Error('Not enough credits. Add credits before generating.');
        if(provider==='spicy'&&activeJobs.filter(j=>slotStates.has(j.status)&&j.settings?.type==='image'&&jobProvider(j)==='spicy').length>=limitFor('image'))
          throw Error('Your image queue is full. Try once a generation finishes.');
        if(provider==='gemini'&&activeJobs.some(j=>j.status==='uncertain'&&jobProvider(j)==='gemini')&&!confirm('An earlier Nano Banana request is unconfirmed. This is a new paid generation. Continue?'))throw Error('Cancelled. Nothing submitted.');
        await waitForGenerationWindow({kind:'Retouch',current:()=>owner&&epoch===requestEpoch&&selection.isCurrent()&&selection.selectionCurrent()});
        check();
        if(Date.now()>=priced.expiresAt)throw Error('The edit price expired during the cancellation window. Nothing was charged.');
        attempted=true;
        let response;
        try{
          response=provider==='spicy'?await api('/api/jobs',{method:'POST',body:{quoteId:bound.id,confirm:true}}):
            provider==='fal'?await api('/api/fal/krea-3',{method:'POST',body:{...inputs,settings:selected}}):
            await api('/api/gemini/jobs',{method:'POST',body:{...inputs,count:1,settings:selected,confirmNewCharge:true}});
        }catch(error){throw Error('Generation was not confirmed. Check Queue before retrying. '+error.message);}
        const job=response?.job||response?.jobs?.[0];
        if(!job?.id)throw Error('No job was confirmed. Check Queue before retrying.');
        record(job);return job;
      },
      result:async(initial,visible)=>{
        let job=initial;
        for(let n=0;n<110&&visible()&&owner&&epoch===requestEpoch;n++){
          if(job.status==='completed'){
            const final=await imageReplacement.finalize(job);
            if(!owner||epoch!==requestEpoch)return null;
            record(final);return final;
          }
          if(['failed','uncertain','resolved'].includes(job.status))throw Error(job.error||'The edit did not complete. Check Queue before retrying.');
          await new Promise(resolve=>setTimeout(resolve,3000));
          if(!visible()||!owner||epoch!==requestEpoch)return null;
          const answer=await api('/api/jobs/'+encodeURIComponent(job.id));
          if(!answer?.job)throw Error('The edit remains in Queue. Its status could not be read.');
          job=answer.job;
        }
        return null;
      }};
  }finally{for(const item of inspected)releaseReference(item);}
}
$('image-detail-fix-eyes').onclick=()=>executeImageDetail(async job=>{
  const photo=await assetFile(job.outputId,'eye-repair-original');
  await openRetouch({file:photo,allowBusy:true});
  precisionEditor.suggest('eyes');
});
$('image-detail-delete').onclick=()=>{
  const job=imageDetailJob;
  if(!job||busy||activeStates.has(job.status)||!confirm('Delete this History record and its unshared files? This cannot be undone.'))return;
  closeImageDetail();
  void action(async()=>{
    await api('/api/jobs/'+job.id,{method:'DELETE'});
    const card=[...$('history').children].find(el=>el.dataset.job===job.id);
    if(card){cleanupHistoryCard(card);card.remove();}
    imageDetailCache.delete(job.id);clearResult();await syncHistory();syncImageGalleryEmpty();
    notify('History record deleted. Spending history is unchanged.');
  });
};
$('image-lightbox').addEventListener('close',()=>{
  if($('image-lightbox').open)return; // Ignore a delayed close event after reopening.
  ++previewRevision; // Cancel an in-flight next/previous asset fetch.
  imageDetailPrefetchQueue.length=0;releaseImageDetailPreview();
  releaseImageDetailSource();
  $('image-lightbox-img').removeAttribute('src');
  $('image-lightbox-stage').classList.remove('is-zoomed');
  $('image-detail-copy').textContent='Copy ⧉';
  $('image-detail-prompt').classList.remove('is-expanded');
  imageDetailJob=null;
  refreshImageDetailNavigation();
});

async function openVideo(job,{scroll=true,detail=false,justFinished=false}={}){
  if(replacementPending(job))job=await imageReplacement.finalize(job);
  if(job?.settings?.precisionEdit&&!job.settings.precisionFinalized&&job.status==='completed'){
    try{job=await precisionEditor.finalize(job);}catch(error){notify('The raw edit is saved, but preserving original pixels needs attention: '+error.message,true);}
  }
  if(!hasResult(job))throw new Error('This job has no completed output to view or download.');
  const imageDetail=job.settings?.type==='image'&&(tool==='image'||assetLibrary?.active()||detail);
  if(imageDetail)clearResult(); // Never leave the previous image's download active.
  const revision=++previewRevision;
  const current=()=>owner&&revision===previewRevision&&(!imageDetail||$('image-lightbox').open);
  if(imageDetail){
    releaseImageDetailPreview();
    const img=$('image-lightbox-img'),preview=imageDetailPreview(job.outputId);
    if(preview)img.src=preview;else img.removeAttribute('src');
    showImageDetail(job,!!preview,true);
    if(!preview&&!assetBlobs.has(job.outputId))void assetThumbnailBlob(job.outputId).then(blob=>{
      if(!current())return;
      releaseImageDetailPreview();imageDetailPreviewURL=URL.createObjectURL(blob);
      img.src=imageDetailPreviewURL;showImageDetail(job,true,true);
    }).catch(()=>{});
  }
  let blob,kind,ext,decodedURL=null;
  try{
    const original=assetBlob(job.outputId);
    if(imageDetail)prefetchImageDetailNeighbors();
    blob=await original;[kind,ext]=resultFormat(blob);
    if(!current())return;
    if(imageDetail){
      if(kind!=='image')throw Error('Image unavailable');
      // Keep the preview visible until the full-resolution pixels are decoded.
      decodedURL=URL.createObjectURL(blob);
      const decoded=new Image();decoded.src=decodedURL;
      await decoded.decode();
    }
  }catch(error){
    release(decodedURL);
    if(!current())return;
    if(imageDetail){
      const preview=!!$('image-lightbox-img').getAttribute('src');
      showImageDetail(job,preview,true);
      $('image-lightbox-stage').setAttribute('aria-busy','false');
      $('image-detail-dimensions').textContent=preview?'PREVIEW / FULL IMAGE UNAVAILABLE':'IMAGE UNAVAILABLE';
      $('image-lightbox-unavailable').hidden=preview;
      $('image-lightbox-unavailable').textContent='Image could not load. Close and reopen to retry.';
    }
    throw error;
  }
  if(!current()){release(decodedURL);return;}
  clearResult();
  resultUrl=decodedURL||URL.createObjectURL(blob);resultBlob=blob;resultId=job.outputId;resultKind=kind;resultExt=ext;resultSettings={...job.settings,type:kind};
  if(kind==='image'){$('preview').src=resultUrl;$('preview').alt='Generated image result';$('preview').hidden=false;$('video').hidden=true;}
  else{$('video').src=resultUrl;$('video').hidden=false;$('preview').hidden=true;showTransformComparison(job);}
  $('empty').hidden=true;$('download').hidden=false;$('download').textContent='Download '+kind+' / '+ext.toUpperCase();
  syncVideoPhotosSave();
  $('preview-label').textContent='Generated result / '+(kind==='image'?'Image':job.settings.duration+'s');update();
  if(tool==='upscale'&&kind==='image'&&job.settings?.mode==='upscale'){
    upscaleResultUI.ready({url:resultUrl,ext,scale:job.settings.scale,
      sourceWidth:job.settings.sourceWidth||(job.sourceId&&job.sourceId===sourceId?sourceWidth:0),
      sourceHeight:job.settings.sourceHeight||(job.sourceId&&job.sourceId===sourceId?sourceHeight:0),
      outputWidth:job.settings.targetWidth,outputHeight:job.settings.targetHeight,
      sourceUrl:null,sourceAssetId:job.sourceId,announce:justFinished});
  }
  if((tool==='image'||assetLibrary?.active()||detail)&&kind==='image'){
    $('image-lightbox-img').src=resultUrl;
    releaseImageDetailPreview();
    showImageDetail(job,true);
    prefetchImageDetailNeighbors();
    return;
  }
  if(assetLibrary?.active()&&kind==='video'){$('asset-video-player').src=resultUrl;$('asset-video-dialog').showModal();return;}
  if(scroll&&tool==='video')videoFeedCenter.scrollTo({top:0,behavior:'smooth'});
  else if(scroll&&tool==='upscale')document.querySelector('.stage').scrollIntoView({behavior:'auto',block:'nearest'});
}
// Safari downloads go to Files. Share the already loaded MP4 through iOS
// instead: the person can choose Save Video to add it to Photos. Nothing is
// uploaded, recompressed or generated by this action.
function syncVideoPhotosSave(){
  const ios=/iPad|iPhone|iPod/i.test(navigator.userAgent)||
    (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  $('save-video-photos').hidden=!(ios&&typeof navigator.share==='function'&&
    tool==='video'&&owner&&resultId&&resultBlob&&resultKind==='video'&&resultExt==='mp4');
}
$('save-video-photos').onclick=()=>{
  // File creation and navigator.share MUST happen in this same user gesture;
  // fetching a private asset here would lose Safari's user activation.
  if(!owner||!resultId||!resultBlob||resultKind!=='video'||resultExt!=='mp4')return;
  try{
    const file=new File([resultBlob],'parallel-vision-'+resultId+'.mp4',{type:'video/mp4'});
    if(typeof navigator.share!=='function'||
      (typeof navigator.canShare==='function'&&!navigator.canShare({files:[file]}))){
      notify('iPhone sharing is unavailable. Use Download MP4, then Share > Save Video in Files.',true);
      return;
    }
    Promise.resolve(navigator.share({files:[file]})).catch(error=>{
      if(error?.name==='AbortError')return; // The person dismissed the share sheet.
      notify('Could not open iPhone sharing. Use Download MP4 and save the video from Files.',true);
    });
  }catch(error){
    notify('Could not prepare the video for Photos. Download the original MP4 instead.',true);
  }
};
function saveDownload(url,id,ext){const a=document.createElement('a');a.href=url;a.download='parallel-vision-'+id+'.'+ext;document.body.append(a);a.click();a.remove();}
function downloadResult(){if(!owner||!resultUrl||!resultId)return;saveDownload(resultUrl,resultId,resultExt);}
async function downloadJob(job){
  if(replacementPending(job))job=await imageReplacement.finalize(job);
  return downloadSavedOutput(job);
}
async function downloadRawReplacement(job){
  if(!replacementPending(job))throw new Error('This job does not need a raw replacement download.');
  return downloadSavedOutput(job);
}
async function downloadSavedOutput(job){
  if(!hasResult(job))throw new Error('No output file exists for this job. The reference is not a generated result.');
  if(resultUrl&&resultId===job.outputId){downloadResult();return;}
  const generation=epoch,blob=await assetBlob(job.outputId);if(!owner||generation!==epoch)return;
  const [,ext]=resultFormat(blob),url=URL.createObjectURL(blob);downloadUrls.add(url);
  saveDownload(url,job.outputId,ext);
  setTimeout(()=>{release(url);downloadUrls.delete(url);},30000);
}
$('asset-video-download').onclick=downloadResult;
$('asset-video-close').onclick=()=>$('asset-video-dialog').close();
$('asset-video-dialog').addEventListener('close',()=>{const v=$('asset-video-player');v.pause();v.removeAttribute('src');v.load();});
$('download').onclick=downloadResult;
$('image-lightbox-download').onclick=downloadResult;



function redrawRepairCanvas(){
  if(!repairImage||!repairMaskCanvas)return;
  const canvas=$('repair-canvas'),ctx=canvas.getContext('2d');ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(repairImage,0,0,canvas.width,canvas.height);
  ctx.save();ctx.globalAlpha=.45;ctx.drawImage(repairMaskCanvas,0,0);ctx.restore();
}
async function openRepair(job){
  if(!config.falEnabled)throw new Error('FAL image controls are not available on this backend.');
  if(!hasResult(job)||job.settings.type!=='image')throw new Error('Choose a completed image first.');
  repairTarget=job;repairMaskDirty=false;$('repair-prompt').value='';$('repair-status').textContent='';$('repair-strength').value='0.75';$('repair-strength-value').textContent='0.75';
  const blob=await api('/api/assets/'+job.outputId,{blob:true}),url=URL.createObjectURL(blob),img=new Image();
  await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=url;});
  repairImage=img;const canvas=$('repair-canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
  repairMaskCanvas=document.createElement('canvas');repairMaskCanvas.width=canvas.width;repairMaskCanvas.height=canvas.height;
  redrawRepairCanvas();$('repair-dialog').showModal();
  $('repair-dialog').addEventListener('close',()=>{release(url);repairImage=null;repairMaskCanvas=null;repairTarget=null;repairMaskDirty=false;},{once:true});
}
function repairPoint(event){
  const canvas=$('repair-canvas'),rect=canvas.getBoundingClientRect();
  return {x:(event.clientX-rect.left)*canvas.width/rect.width,y:(event.clientY-rect.top)*canvas.height/rect.height};
}
let repairDrawing=false,repairLast=null;
$('repair-canvas').addEventListener('pointerdown',e=>{if(!repairMaskCanvas)return;repairDrawing=true;repairLast=repairPoint(e);$('repair-canvas').setPointerCapture(e.pointerId);});
$('repair-canvas').addEventListener('pointermove',e=>{
  if(!repairDrawing||!repairMaskCanvas)return;const next=repairPoint(e),ctx=repairMaskCanvas.getContext('2d'),size=Number($('repair-brush').value)*repairMaskCanvas.width/Math.max(1,$('repair-canvas').clientWidth);
  ctx.strokeStyle='#fff';ctx.lineWidth=size;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(repairLast.x,repairLast.y);ctx.lineTo(next.x,next.y);ctx.stroke();repairLast=next;repairMaskDirty=true;redrawRepairCanvas();
});
for(const name of ['pointerup','pointercancel','pointerleave'])$('repair-canvas').addEventListener(name,()=>{repairDrawing=false;repairLast=null;});
$('repair-clear').onclick=()=>{if(!repairMaskCanvas)return;repairMaskCanvas.getContext('2d').clearRect(0,0,repairMaskCanvas.width,repairMaskCanvas.height);repairMaskDirty=false;redrawRepairCanvas();};
$('repair-strength').oninput=()=>{$('repair-strength-value').textContent=Number($('repair-strength').value).toFixed(2);};
$('repair-close').onclick=()=>$('repair-dialog').close();
$('repair-submit').onclick=()=>action(async()=>{
  if(!repairTarget||!repairMaskCanvas||!repairImage)throw new Error('Open a completed image for repair first.');
  const prompt=$('repair-prompt').value.trim();if(!prompt)throw new Error('Describe what should change inside the painted region.');if(!repairMaskDirty)throw new Error('Paint the region you want to repair.');
  const exportCanvas=document.createElement('canvas');exportCanvas.width=repairMaskCanvas.width;exportCanvas.height=repairMaskCanvas.height;const ctx=exportCanvas.getContext('2d');ctx.fillStyle='#000';ctx.fillRect(0,0,exportCanvas.width,exportCanvas.height);ctx.drawImage(repairMaskCanvas,0,0);
  const maskBlob=await new Promise((resolve,reject)=>exportCanvas.toBlob(b=>b?resolve(b):reject(new Error('Could not create the repair mask.')),'image/png'));
  const maskFile=new File([maskBlob],'repair-mask.png',{type:'image/png'}),maskSourceId=await uploadAsset(maskFile);
  const sourceId=repairTarget.outputId,keepRefs=repairTarget.settings?.provider==='fal'||repairTarget.settings?.engine==='fal';
  const referenceSourceIds=keepRefs?(repairTarget.settings.referenceSourceIds||[]):[],referenceRoles=keepRefs?(repairTarget.settings.referenceRoles||[]):[];
  const settings={type:'image',provider:'fal',engine:'fal',model:'fal-ai/flux-general/inpainting',mode:'controlled-repair',prompt,resolution:'source',aspectRatio:'source',outputFormat:'png',strength:Number($('repair-strength').value),poseStrength:Number(repairTarget.settings?.poseStrength??0.65),identityStrength:Number(repairTarget.settings?.identityStrength??0.7),sourceWidth:repairImage.naturalWidth,sourceHeight:repairImage.naturalHeight,seed:'',referenceRoles};
  $('repair-status').textContent='Submitting repair to FAL…';
  const data=await api('/api/fal/repair',{method:'POST',body:{sourceId,maskSourceId,referenceSourceIds,poseMapSourceId:keepRefs?repairTarget.settings?.poseMapSourceId||null:null,settings}});
  if(data.job&&activeStates.has(data.job.status))setActive(data.job);if(data.job)autoPreview={id:data.job.id,revision:previewRevision};
  $('repair-dialog').close();await syncHistory();notify('Repair requested. The original image is unchanged; the repaired version will appear as a new History item.');
});
async function prepareQuoteInputs(inputs,snapshot=null){
  if(!snapshot&&tool==='video'){
    if((engine==='wan'||engine==='wanprime')&&mode==='start'&&$('ratio').value==='21:9'){
      const sessionEpoch=epoch, originals=[{id:inputs.sourceId,file},...(inputs.lastSourceId&&lastFile?[{id:inputs.lastSourceId,file:lastFile}]:[])],transferSourceIds=[];
      for(const item of originals){
        const cacheKey='wan21x9:'+item.id;let copy=workingCopies.get(cacheKey);
        if(!copy||Date.now()-copy.at>900000){
          notify('Preparing a private 21:9 working crop of '+item.file.name+'…');
          const prepared=await wanUltrawideWorkingCopy(item.file);
          if(epoch!==sessionEpoch||!owner)throw new Error('Session changed.');
          const id=await uploadAsset(prepared);copy={id,at:Date.now()};workingCopies.set(cacheKey,copy);
        }
        transferSourceIds.push(copy.id);
      }
      if(epoch!==sessionEpoch||!owner)throw new Error('Session changed.');
      return {...inputs,transferSourceIds};
    }
    if(['seedance','seedance15','seedance4k'].includes(engine)&&!['text','extend','transform'].includes(mode)){
      const sessionEpoch=epoch;
      const originals=mode==='reference'?references:[{id:inputs.sourceId,file},...(inputs.lastSourceId&&lastFile?[{id:inputs.lastSourceId,file:lastFile}]:[])];
      const oversized=originals.filter(r=>r.file.size>PROVIDER_IMAGE_LIMIT);
      if(!oversized.length)return inputs;
      const transferSourceIds=[];
      for(const item of originals){
        if(item.file.size<=PROVIDER_IMAGE_LIMIT){transferSourceIds.push(item.id);continue;}
        const cacheKey='seedance:'+item.id;let copy=workingCopies.get(cacheKey);
        if(!copy||Date.now()-copy.at>900000){
          notify('Preparing a Seedance working copy of '+item.file.name+'…');
          const prepared=await providerWorkingCopy(item.file);
          if(epoch!==sessionEpoch||!owner)throw new Error('Session changed.');
          const id=await uploadAsset(prepared);copy={id,at:Date.now()};workingCopies.set(cacheKey,copy);
        }
        transferSourceIds.push(copy.id);
      }
      if(epoch!==sessionEpoch||!owner)throw new Error('Session changed.');
      return {...inputs,transferSourceIds};
    }
    return inputs;
  }
  const sessionEpoch=epoch;
  if(!snapshot&&tool==='upscale'&&!isFalUpscale()&&sourcePixels>UPSCALE_PIXELS[$('resolution').value]&&!confirm('This size tier is smaller than your source and would reduce its resolution. Continue with this tier?'))return null;
  const originals=snapshot?snapshot.originals:tool==='upscale'||isReinterpret()?[{id:inputs.sourceId,file}]:imageEngine==='soul'&&tool==='image'?[]:references;
  const selectedEngine=snapshot?.engine??(tool==='image'?imageEngine:null);
  const transferSourceIds=[];
  const checkPreparation=()=>{if(epoch!==sessionEpoch||!owner)throw new Error('Session changed.');snapshot?.checkCurrent?.();};
  const prepareOne=async(item)=>{
    checkPreparation();
    // Dimensions are known from inspectImage. If a legacy input omitted them,
    // decode it before quoting rather than silently passing through an unsafe ID.
    const seedreamInput=['seedream55','seedream','seedreamlite'].includes(selectedEngine)&&(snapshot?true:tool==='image');
    const qwenInput=selectedEngine==='qwen3'&&(snapshot?true:tool==='image');
    const hasDimensions=Number.isSafeInteger(Number(item.width))&&Number(item.width)>0
      &&Number.isSafeInteger(Number(item.height))&&Number(item.height)>0;
    // Legacy restored drafts may lack width/height. Pass measured dimensions
    // into the same prewarm cache so pixel-limited inputs are never skipped.
    const prepareItem=seedreamInput&&!hasDimensions
      ?{...item,...(await imageDimensions(item.file))}
      :item;
    const pixels=seedreamInput?Number(prepareItem.width)*Number(prepareItem.height):0;
    const resizeForSeedream=pixels>SEEDREAM_INPUT_MAX_PIXELS;
    if(!resizeForSeedream&&item.file.size<=(qwenInput?QWEN_IMAGE_LIMIT:PROVIDER_IMAGE_LIMIT)){
      checkPreparation();return item.id;
    }
    const cacheKey=qwenInput?'qwen:'+item.id:resizeForSeedream?'seedream-pixels:'+item.id:item.id;
    let copy=workingCopies.get(cacheKey);
    if(!copy||Date.now()-copy.at>900000){
      snapshot?.onProgress?.('Optimizing references',
        resizeForSeedream?'Fitting source pixels to Seedream; original kept.':'Preparing a smaller encoded copy; original kept.');
      if(!snapshot?.detached)notify(resizeForSeedream
        ?'Preparing a Seedream-compatible working copy of '+item.file.name+' ('+(pixels/1000000).toFixed(1)+' MP). Original unchanged.'
        :'Preparing a same-dimension working copy of '+item.file.name+'…');
      // Reuse the already-running background preparation or its 15-minute
      // local result. No local work is duplicated when Generate is pressed.
      const prepared=seedreamInput
        ?await seedreamPreparer.forSubmission(prepareItem)
        :qwenInput?await qwenPreparer.forSubmission(item)
        :(resizeForSeedream?await seedreamWorkingCopy(item.file):await providerWorkingCopy(item.file));
      if(!prepared||qwenInput&&prepared.size>QWEN_IMAGE_LIMIT)
        throw new Error('Qwen needs a reference under 10 MB. The original is unchanged. Nothing submitted.');
      checkPreparation();
      const id=await uploadAsset(prepared);checkPreparation();copy={id,at:Date.now()};
      workingCopies.set(cacheKey,copy);
    }
    checkPreparation();return copy.id;
  };
  if(snapshot?.viewerReplacement){
    transferSourceIds.push(...await prepareViewerReferenceImages(originals,prepareOne,{check:checkPreparation,onProgress:snapshot.onProgress}));
  }else{
    for(const item of originals)transferSourceIds.push(await prepareOne(item));
  }
  checkPreparation();
  return {...inputs,transferSourceIds};
}
async function upscaleImage(job){
  if(!hasResult(job)||job.settings.type!=='image')throw new Error('Choose a completed image first.');
  // This is an explicit handoff. Reset only the target Upscaler, preserving
  // the Image workspace and its references for navigation back.
  setTool('upscale');clearMedia();
  await setImage(await assetFile(job.outputId,'image-to-upscale'),job.outputId);
  update();notify(isFalUpscale()?'Image loaded for upscaling. Choose the Topaz model and scale, then click Upscale. PV Lab will check price and output size automatically before submitting.':'Image loaded for upscaling. Choose the size, then click Upscale to start one paid job. Nothing has been submitted yet.');
  window.scrollTo({top:0,behavior:'smooth'});
}

async function animateImage(job){
  if(!hasResult(job)||job.settings.type!=='image')throw new Error('Choose a completed image first.');
  const requestEpoch=epoch,firstFrame=await assetFile(job.outputId,'generated-image');
  if(!owner||epoch!==requestEpoch)return;
  // Use in Video is the only transfer here: leave Image references intact,
  // clear the destination Video editor, then load the chosen start frame.
  setTool('video');clearMedia();videoStartFrameHandoff=true;selectedVideoJob=null;setMode('start');
  if(!await setImage(firstFrame,job.outputId)||!owner||epoch!==requestEpoch)return;
  $('prompt').value='';update();restoreLatestVideoSelection();
  notify('');
  videoFeedCenter.scrollTo({top:0,behavior:'instant'});
  window.scrollTo({top:0,behavior:'smooth'});
}
async function refineInSeedream(job,preset='full'){
  if(!hasResult(job)||job.settings.type!=='image')throw new Error('Choose a completed image first.');
  if(!config.enabled)throw new Error('SpicyAPI is not connected.');
  const prompts={
    full:'Preserve this exact adult person, identity, face, body proportions, pose, camera angle, framing, composition, room, lighting and overall image. Refine only photographic quality and anatomical detail. Improve hands, fingers, feet, toes, garment construction, fabric edges, hair strands, skin pores and subtle natural skin variation. Correct small anatomical or clothing artifacts without redesigning the person or scene. Keep the result realistic and unretouched, with natural texture, coherent shadows and restrained photographic detail. No body reshaping, no slimmer body, no enlarged features, no beauty-filter face, no plastic skin, no CGI look.',
    face:'Preserve the entire image exactly. Refine only facial fidelity and photographic facial detail: coherent eyes, eyelids, nose, lips, teeth if visible, freckles, skin pores and individual hair strands. Keep the same adult identity, expression, face shape, body, pose, clothing, background, framing and lighting. No beauty-filter face, no facial redesign, no body changes.',
    extremities:'Preserve the entire image exactly. Refine only hands, fingers, feet and toes for anatomically coherent realistic detail. Keep the exact adult identity, face, body proportions, pose, clothing, composition, room, camera and lighting unchanged. Do not reshape the body.',
    clothing:'Preserve the exact adult person, identity, body proportions, pose, composition, camera and lighting. Refine only garment construction and textile realism: clean seams, straps, hems, closures, fabric tension, folds and edges. Remove fused or impossible clothing artifacts. Do not redesign the outfit or body.'
  };
  setTool('image');clearMedia();imageEngine='seedream55';$('image-engine').value='seedream55';setTool('image');
  const file=await assetFile(job.outputId,'pv-soul-refine-source');
  await addReferences([file],[job.outputId],[{name:file.name,role:'none',note:'Primary image. Preserve identity, body, pose, composition, camera and lighting; refine only requested defects.'}]);
  $('prompt').value=prompts[preset]||prompts.full;
  $('resolution').value='1.5k';$('ratio').value='auto';$('image-count').value='1';update();
  notify('Loaded into Seedream Refine. Review the preset prompt, then click Generate. Nothing has been submitted yet.');
  window.scrollTo({top:0,behavior:'smooth'});
}

watchCharacterLibrary(()=>{if(owner)void loadPacks().catch(()=>{});});
async function loadPacks(){const data=await api('/api/packs');sceneLibrary?.sync(data.packs);packs=data.packs.filter(p=>!isSceneLibraryPack(p));$('pack-select').replaceChildren(new Option('Choose a saved pack',''),...packs.map(p=>new Option(p.name,p.id)));if($('soul-pro-pack-select'))$('soul-pro-pack-select').replaceChildren(new Option('Choose a saved pack',''),...packs.filter(p=>p.refs?.length>=1).map(p=>new Option(p.name+' · '+p.refs.length+' ref'+(p.refs.length===1?'':'s'),p.id)));composerLibraryKey='';syncImageComposer();packStudio.refresh();}
$('pack-save').onclick=()=>action(async()=>{if(!references.length)throw new Error('Add reference images first.');const name=window.prompt('Name this reference pack, for example Nina FOK / Editorial');if(!name?.trim())return;const ids=await ensureReferences();await api('/api/packs',{method:'POST',body:{name:name.trim(),engine:tool==='video'?engine:'wan',referenceSourceIds:ids,referenceRoles:referenceRoles()}});await loadPacks();notify('Reference pack saved privately. No generation charge.');});
$('pack-load').onclick=()=>action(async()=>{
  const pack=packs.find(p=>p.id===$('pack-select').value);
  if(!pack)throw new Error('Choose a saved pack.');
  if(tool==='image'&&imageEngine==='fal'){
    const identities=pack.refs.filter(r=>r.role==='identity').slice(0,4);
    if(!identities.length)throw new Error('This pack has no references marked Identity.');
    const pose=references.find(r=>r.role==='pose')||null;
    const keep=pose?[pose]:[];
    for(const r of references)if(r!==pose)releaseReference(r);
    references=keep;
    const files=await Promise.all(identities.map(r=>assetFile(r.id,r.name.replace(/\.[^.]+$/,''))));
    await addReferences(files,identities.map(r=>r.id),identities);
    notify((pose?'Pose kept. ':'')+identities.length+' Nina identity reference'+(identities.length===1?'':'s')+' loaded from '+pack.name+'.');
    return;
  }
  if(usesReferenceGuidance()&&!referencesOnly()&&references.length){
    const base=references[0];
    if(pack.refs.length+1>referenceLimit())throw new Error('Keep the base and choose a pack with up to '+(referenceLimit()-1)+' references.');
    const files=await Promise.all(pack.refs.map(r=>assetFile(r.id,r.name.replace(/\.[^.]+$/,''))));
    for(const r of references.slice(1))releaseReference(r);references=[base];base.role='base';
    await addReferences(files,pack.refs.map(r=>r.id),pack.refs.map(r=>({...r,role:r.role==='base'?'none':r.role})));
    notify('Base kept. Reference pack loaded.');return;
  }
  if(pack.refs.length>referenceLimit())throw new Error('This pack contains more than '+referenceLimit()+' images for the current mode.');
  if(references.length&&!confirm('Replace the current references with this pack?'))return;
  const files=await Promise.all(pack.refs.map(r=>assetFile(r.id,r.name.replace(/\.[^.]+$/,''))));
  references.forEach(releaseReference);references=[];
  await addReferences(files,pack.refs.map(r=>r.id),pack.refs);
  notify('Pack loaded with reference order, roles and notes.');
});
$('pack-delete').onclick=()=>action(async()=>{const id=$('pack-select').value;if(!id||!confirm('Delete this reference pack? Existing generation history remains.'))return;await api('/api/packs/'+id,{method:'DELETE'});await loadPacks();notify('Reference pack deleted.');});
async function loadSoulProIdentity(){
  if(!owner)return;
  soulProIdentity=await api('/api/soul-pro/identity');
  if($('soul-pro-identity-status'))$('soul-pro-identity-status').textContent=soulProIdentity.configured?'Saved Nina identity · '+soulProIdentity.count+' reference'+(soulProIdentity.count===1?'':'s'):'Nina identity not set yet';
  update();
}
function clearSoulProPackPreview(){
  for(const url of soulProPackUrls)release(url);soulProPackUrls=[];soulProPackSelection=[];
  $('soul-pro-pack-grid').replaceChildren();$('soul-pro-pack-preview').hidden=true;$('soul-pro-pack-count').textContent='0 / 4 selected';
}
async function renderSoulProPack(pack){
  clearSoulProPackPreview();if(!pack)return;
  $('soul-pro-pack-preview').hidden=false;$('soul-pro-identity-dialog-status').textContent='Loading '+pack.refs.length+' pack image'+(pack.refs.length===1?'':'s')+'…';
  const chosen=new Set(pack.refs.slice(0,Math.min(4,pack.refs.length)).map(r=>r.id));
  soulProPackSelection=[...chosen];
  for(const ref of pack.refs){
    const label=document.createElement('label');label.className='soul-pro-pack-item';
    const box=document.createElement('input');box.type='checkbox';box.checked=chosen.has(ref.id);box.value=ref.id;
    const img=document.createElement('img');img.alt=ref.name||'Identity reference';
    const name=document.createElement('span');name.textContent=ref.name||'Reference';
    box.onchange=()=>{
      const selected=[...$('soul-pro-pack-grid').querySelectorAll('input:checked')];
      if(selected.length>4){box.checked=false;$('soul-pro-identity-dialog-status').textContent='Choose at most 4 images.';}
      soulProPackSelection=[...$('soul-pro-pack-grid').querySelectorAll('input:checked')].map(x=>x.value);
      $('soul-pro-pack-count').textContent=soulProPackSelection.length+' / 4 selected';
    };
    label.append(box,img,name);$('soul-pro-pack-grid').append(label);
    api('/api/assets/'+ref.id,{blob:true}).then(blob=>{
      if(!blob.type.startsWith('image/')||!blob.size)throw new Error('Preview unavailable');
      const url=URL.createObjectURL(blob);soulProPackUrls.push(url);img.src=url;
    }).catch(()=>{img.alt='Preview unavailable';});
  }
  $('soul-pro-pack-count').textContent=soulProPackSelection.length+' / 4 selected';
  $('soul-pro-identity-dialog-status').textContent='';
}
$('soul-pro-identity-manage').onclick=()=>{
  if(busy)return;closeComposerLibrary();toggleImageSettings(false);clearSoulProPackPreview();
  $('soul-pro-pack-select').value='';$('soul-pro-identity-dialog-status').textContent='';$('soul-pro-identity-files').value='';
  soulProEditingCurrent=soulProIdentity.configured;
  imageComposer.append($('soul-pro-identity-dialog'));
  $('soul-pro-identity-dialog').show();
  if(soulProEditingCurrent)void renderSoulProPack({refs:soulProIdentity.refs});
};
$('soul-pro-identity-files').onchange=()=>{
  soulProEditingCurrent=false;clearSoulProPackPreview();$('soul-pro-pack-select').value='';
  const files=[...$('soul-pro-identity-files').files];
  $('soul-pro-identity-dialog-status').textContent=files.length>4?'Choose at most 4 photos.':files.length+' new reference photos selected.';
};
$('soul-pro-pack-select').onchange=()=>action(async()=>{soulProEditingCurrent=false;$('soul-pro-identity-files').value='';const pack=packs.find(p=>p.id===$('soul-pro-pack-select').value);await renderSoulProPack(pack);});
$('soul-pro-save-identity').onclick=()=>action(async()=>{
  const status=$('soul-pro-identity-dialog-status'),files=[...$('soul-pro-identity-files').files],pack=packs.find(p=>p.id===$('soul-pro-pack-select').value);
  if(files.length&&soulProPackSelection.length){status.textContent='Use one source: uploaded images OR selected pack images.';return;}
  let ids=[],sourceLabel='';
  try{
    if(files.length){
      if(files.length>4){status.textContent='Choose at most 4 Nina identity images.';return;}
      status.textContent='Uploading '+files.length+' Nina image'+(files.length===1?'':'s')+'…';
      for(const file of files){await inspectImage(file).then(item=>{release(item.url);release(item.thumbUrl);});ids.push(await uploadAsset(file));}
      sourceLabel=files.length+' uploaded image'+(files.length===1?'':'s');
    }else if(pack||soulProEditingCurrent){
      ids=[...soulProPackSelection];
      if(ids.length<1||ids.length>4){status.textContent='Select 1 to 4 images from this pack.';return;}
      sourceLabel=ids.length+' selected image'+(ids.length===1?'':'s')+' from '+(pack?.name||'active Nina photos');
    }else{
      status.textContent='Upload 1–4 Nina images or choose images from a saved pack.';
      return;
    }
    status.textContent='Saving Nina identity…';
    soulProIdentity=await api('/api/soul-pro/identity',{method:'POST',body:{referenceSourceIds:ids}});
    clearSoulProPackPreview();$('soul-pro-identity-dialog').close();await loadPacks();update();
    notify('Nina identity saved from '+sourceLabel+'. '+(activeJobs.some(j=>j.status==='uncertain'&&jobProvider(j)==='fal')?'The previous FAL request still needs review in History before another generation.':'Add one base image, then Generate identity edit.'));
  }catch(error){
    status.textContent=error.name==='AbortError'?'Identity save was interrupted. Try again.':error.message;
    throw error;
  }
});
$('soul-pro-identity-dialog').addEventListener('close',()=>{
  clearSoulProPackPreview();
  if(owner&&tool==='image'&&imageEngine==='soulpro'){
    $('composer-library').hidden=false;$('composer-character').setAttribute('aria-expanded','true');
    composerLibraryKey='';renderComposerLibrary();$('composer-library-create').focus();
  }
});
$('soul-pro-clear-identity').onclick=()=>action(async()=>{
  if(!soulProIdentity.configured)return;if(!confirm('Clear the saved Nina identity? Existing generation history remains.'))return;
  soulProIdentity=await api('/api/soul-pro/identity',{method:'DELETE'});$('soul-pro-identity-dialog').close();update();notify('Saved Nina identity cleared.');
});

// Full-size archive media should not all compete for network bandwidth when a
// gallery page becomes visible. Prioritize the first visible cards and bound
// private image downloads while keeping the existing full-resolution viewer.
const MAX_GALLERY_PREVIEW_READS=4;
const galleryPreviewQueue=[];
let galleryPreviewReads=0;
function pumpGalleryPreviewQueue(){
  while(galleryPreviewReads<MAX_GALLERY_PREVIEW_READS&&galleryPreviewQueue.length){
    const {img,rev}=galleryPreviewQueue.shift();
    if(!owner||rev!==historyRevision||!img.isConnected)continue;
    galleryPreviewReads++;
    void assetThumbnailBlob(img.dataset.asset).then(blob=>{
      if(!owner||rev!==historyRevision||!img.isConnected)return;
      if(!blob.type.startsWith('image/')||!blob.size)throw new Error('Preview unavailable');
      const u=URL.createObjectURL(blob);cardUrls.add(u);img.dataset.objectUrl=u;img.src=u;
    }).catch(()=>{
      if(!owner||rev!==historyRevision||!img.isConnected)return;
      historyPreviewFailed(img);
    }).finally(()=>{
      galleryPreviewReads--;
      pumpGalleryPreviewQueue();
    });
  }
}
const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(!entry.isIntersecting)continue;
    const img=entry.target;observer.unobserve(img);
    galleryPreviewQueue.push({img,rev:historyRevision});
  }
  pumpGalleryPreviewQueue();
},{rootMargin:'200px'});
function historyPreviewFailed(img){
  const figure=img.closest('.history-media');if(!figure)return;
  img.classList.add('history-asset-loading');
  figure.classList.remove('has-image');figure.classList.add('is-unavailable');
  figure.setAttribute('aria-busy','false');
  if(!figure.querySelector('.history-preview-unavailable')){
    const fallback=document.createElement('span');fallback.className='history-preview-unavailable';
    fallback.textContent='Preview unavailable';figure.append(fallback);
  }
}
function historyImage(assetId,label,isResult=false){
  const figure=document.createElement('figure');figure.className='history-media'+(isResult?' is-result':'');
  figure.setAttribute('aria-busy','true');figure.setAttribute('aria-label',label);
  const img=document.createElement('img');img.alt=label;img.dataset.asset=assetId;img.dataset.result=String(isResult);img.loading='lazy';
  img.classList.add('history-asset-loading');
  img.onload=()=>{
    img.classList.remove('history-asset-loading');figure.classList.add('has-image');
    figure.classList.remove('is-unavailable');figure.setAttribute('aria-busy','false');
    figure.querySelector('.history-preview-unavailable')?.remove();
  };
  img.onerror=()=>historyPreviewFailed(img);
  const caption=document.createElement('figcaption');caption.textContent=label;figure.append(img,caption);return {figure,img};
}
function historyFingerprint(j){return JSON.stringify([j.status,j.outputId||'',j.providerTaskId||'',j.error||'',j.estimatedUsd??null,j.settledUsd??null,j.updatedAt||'',j.favorite,j.settings]);}
function isEmptyCustomerImageWelcome(){
  return customerMode&&tool==='image'&&!moodDiscoveryOpen&&
    $('app').classList.contains('image-studio-active')&&
    !$('lab-welcome-start').hidden&&!$('image-gallery-empty').hidden&&
    !$('history').querySelector('.card[data-kind="image"]');
}
function updateHistorySelectionUi(){
  const emptyCustomerWelcome=isEmptyCustomerImageWelcome();
  // Do not expose a meaningless "0 selected" selection bar over a brand-new
  // customer's six-Mood welcome. Owner accounts with saved images keep the
  // existing History Select flow and Discreet Mode is independent.
  if(emptyCustomerWelcome&&historySelectMode){
    historySelectMode=false;
    historySelected.clear();
  }
  $('history-selection').hidden=!historySelectMode;
  $('history-select').hidden=historySelectMode||emptyCustomerWelcome;
  $('history').classList.toggle('is-selecting',historySelectMode);
  for(const card of $('history').querySelectorAll('.card')){
    const selectable=historySelectMode&&card.dataset.deletable==='true',selected=historySelected.has(card.dataset.job);
    card.classList.toggle('is-selectable',selectable);card.classList.toggle('is-selected',selected);
    if(card.dataset.localSubmission){card.removeAttribute('tabindex');card.removeAttribute('role');card.removeAttribute('aria-selected');continue;}
    if(selectable){card.tabIndex=0;card.removeAttribute('role');card.setAttribute('aria-selected',String(selected));}
    else{card.tabIndex=0;card.setAttribute('role','button');card.setAttribute('aria-label',card.dataset.kind==='image'?'Open image details':card.dataset.state==='completed'?'Open saved video in large player':'View video generation status');card.removeAttribute('aria-selected');}
    const box=card.querySelector('.history-select-box');if(box){box.hidden=!historySelectMode;const input=box.querySelector('input');if(input)input.checked=selected;}
  }
  $('history-selection-count').textContent=historySelected.size+' selected';
  $('history-delete-selected').disabled=historySelected.size===0;
  assetLibrary?.selection();
}
function setHistorySelectMode(on){
  historySelectMode=!!on;if(!historySelectMode)historySelected.clear();updateHistorySelectionUi();
}
function cleanupHistoryCard(card){if(!card)return;for(const img of card.querySelectorAll('img')){observer.unobserve(img);const u=img.dataset.objectUrl;if(u){release(u);cardUrls.delete(u);}}}
function historyJobVisible(job){
  if(assetLibrary?.active())return true;
  if(tool==='image'&&hasGalleryFilters())return matchesImageHistoryFilters(job,imageHistoryFilterState());
  return tool==='upscale'?job.settings?.mode==='upscale'&&job.settings?.type===(videoUpscaler?.mode()==='video'?'video':'image'):job.settings?.type===tool;
}
function renderCards(jobs,{upsert=false}={}){
  const items=upsert?[...jobs].reverse():jobs;
  for(const j of items){
    if(!historyJobVisible(j))continue;
    const existing=[...$('history').children].find(el=>el.dataset.job===j.id),fingerprint=historyFingerprint(j);
    if(existing?.dataset.fingerprint===fingerprint)continue;
    if(j.settings.type==='image')imageDetailCache.set(j.id,j);
    const card=document.createElement('article');card.className='card';card.dataset.kind=j.settings.type==='image'?'image':'video';card.dataset.job=j.id;card.dataset.state=j.status;card.dataset.fingerprint=fingerprint;card.dataset.deletable=String(!activeStates.has(j.status));
    const proportions=String(j.settings.aspectRatio||'16:9').split(':').map(Number);const geometry=j.settings.galleryDimensions;card.dataset.ratio=String(geometry&&geometry.assetId===j.outputId&&geometry.width>0&&geometry.height>0?geometry.width/geometry.height:proportions[0]/proportions[1]||16/9);
    if(j.settings.type==='video')videoJobCache.set(j.id,j);
    const openCard=()=>{
      if(!owner||historySelectMode)return;
      if(j.settings.type==='image')void viewMedia(()=>openImageRecord(j));
      else if(assetLibrary?.active())void viewMedia(()=>openVideo(j));else if(tool==='upscale'&&j.settings.engine==='video-upscale')void viewMedia(()=>videoUpscaler.openJob(j));else if(tool==='video')showVideoHistoryRecord(j,{play:true,reveal:true});
    };
    card.addEventListener('click',event=>{
      if(historySelectMode||event.target.closest('button,input,select,textarea,a,label'))return;
      openCard();
    });
    card.addEventListener('keydown',event=>{
      if(historySelectMode||event.target!==card||!['Enter',' '].includes(event.key))return;
      event.preventDefault();openCard();
    });
    if(!activeStates.has(j.status)){
      const select=document.createElement('label');select.className='history-select-box';select.hidden=!historySelectMode;
      const checkbox=document.createElement('input');checkbox.type='checkbox';checkbox.checked=historySelected.has(j.id);checkbox.setAttribute('aria-label','Select this History item');
      const toggleSelection=()=>{checkbox.checked=!checkbox.checked;if(checkbox.checked)historySelected.add(j.id);else historySelected.delete(j.id);updateHistorySelectionUi();};
      checkbox.onchange=()=>{if(checkbox.checked)historySelected.add(j.id);else historySelected.delete(j.id);updateHistorySelectionUi();};
      select.append(checkbox);card.append(select);
      card.addEventListener('click',event=>{if(!historySelectMode)return;if(event.target.closest('.history-select-box'))return;event.preventDefault();event.stopImmediatePropagation();toggleSelection();},true);
      card.addEventListener('keydown',event=>{if(event.target!==card||!historySelectMode||!['Enter',' '].includes(event.key))return;event.preventDefault();toggleSelection();});
    }
    const image=j.settings.type==='image',finishingReplacement=replacementPending(j),ready=hasResult(j)&&!finishingReplacement,previews=[];
    const contentRestricted=j.status==='failed'&&isContentRestriction(j.error);
    if(ready&&image){
      const {figure,img}=historyImage(j.outputId,'Generated image',true);previews.push(img);card.append(figure);
      img.tabIndex=0;img.setAttribute('role','button');img.setAttribute('aria-label','View generated image at full size');
      img.title='Drag to the Image deck to reuse the full-resolution original';
      figure.draggable=true;img.draggable=true;
      figure.addEventListener('dragstart',event=>{
        historyDragTicket=null;
        if(!owner||historySelectMode||!event.dataTransfer||!j.outputId){
          event.preventDefault();return;
        }
        event.dataTransfer.effectAllowed='copy';
        event.dataTransfer.setData(HISTORY_IMAGE_DRAG_TYPE,j.outputId);
        historyDragTicket={id:j.outputId,epoch};
      });
      figure.addEventListener('dragend',()=>{historyDragTicket=null;imageComposer.classList.remove('is-dragging');});
      img.onclick=e=>{e.stopPropagation();openCard();};img.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();img.click();}};
     }else if(ready&&j.settings.engine==='video-upscale'){
      // Use the existing private, range-streamed video URL. Never download a
      // potentially multi-GB output as a gallery thumbnail.
      const figure=document.createElement('figure');figure.className='history-media history-video-thumb pv-video-upscale-history';
      figure.setAttribute('aria-label','Enhanced video preview');
      const video=document.createElement('video');video.className='pv-video-upscale-history-frame';
      video.muted=true;video.playsInline=true;video.preload='metadata';video.setAttribute('aria-hidden','true');
      const fallback=document.createElement('span');fallback.className='pv-video-upscale-history-fallback';
      fallback.textContent='Loading video preview…';
      const play=document.createElement('span');play.className='pv-video-upscale-history-play';
      play.setAttribute('aria-hidden','true');play.textContent='▶';
      const label=document.createElement('strong');label.className='pv-video-upscale-history-label';
      label.textContent='ENHANCED VIDEO';
      figure.append(video,fallback,play,label);card.append(figure);
      const unavailable=()=>{if(!card.isConnected)return;figure.classList.add('is-unavailable');fallback.textContent='Preview unavailable · Open video to play';};
      video.addEventListener('loadeddata',()=>{
        if(!card.isConnected)return;
        figure.classList.add('has-image');figure.classList.remove('is-unavailable');
        fallback.hidden=true;
      });
      video.addEventListener('error',unavailable);
      video.addEventListener('loadedmetadata',()=>{
        if(!card.isConnected)return;
        // Seek slightly into the clip to paint a real frame while paused.
        if(Number.isFinite(video.duration)&&video.duration>0.2){
          try{video.currentTime=Math.min(0.2,video.duration/2);}catch{}
        }
      });
      const previewObserver=new IntersectionObserver(entries=>{
        if(!entries.some(entry=>entry.isIntersecting))return;
        previewObserver.disconnect();
        if(!owner||!card.isConnected||!j.outputId)return;
        void api('/api/assets/'+encodeURIComponent(j.outputId)+'/video-url').then(link=>{
          if(!owner||!card.isConnected)return;
          if(!link?.url||link.mime!=='video/mp4')throw Error('No playable video link');
          video.src=link.url;
        }).catch(unavailable);
      },{rootMargin:'200px'});
      previewObserver.observe(card);
    }else if(ready&&j.sourceId){
      const {figure,img}=historyImage(j.sourceId,'Original start frame thumbnail, not the video');previews.push(img);
      figure.classList.add('history-video-thumb');
      const playLabel=document.createElement('span');playLabel.className='history-video-play';playLabel.setAttribute('aria-hidden','true');
      playLabel.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m9 5 10 7-10 7Z"/></svg><span>PLAY VIDEO</span>';figure.append(playLabel);card.append(figure);
    }else{
      const empty=document.createElement('div');empty.className='history-no-result';
      if(contentRestricted){
        empty.classList.add('is-content-restricted');
        const kicker=document.createElement('small');kicker.className='content-restriction-kicker';kicker.textContent='PV LAB / CONTENT GUIDELINES';
        const title=document.createElement('strong');title.textContent='Not with this model.';
        const detail=document.createElement('p');detail.className='content-restriction-copy';detail.textContent=contentRestrictionGuidance(j);
        const edit=button('Reuse prompt',()=>restore(j));edit.classList.add('content-restriction-edit');
        const foot=document.createElement('div');foot.className='content-restriction-foot';
        const saved=document.createElement('small');saved.textContent='Your prompt is saved.';foot.append(saved);
        if(jobCreditsReturned(j)){
          const refunded=document.createElement('small');refunded.className='content-restriction-credits';refunded.textContent='Credits returned';foot.append(refunded);
        }
        empty.append(kicker,title,detail,edit,foot);
      }else{
        const title=document.createElement('strong'),detail=document.createElement('span');
        title.textContent=finishingReplacement?'Finish replacement':j.settings.mode==='soul-id-training'&&j.status==='completed'?'Soul ID ready':j.status==='draft'?'Saved draft':j.status==='failed'?imageFailureHeading(j.error):j.status==='uncertain'?'Status unknown':activeStates.has(j.status)?({submitting:'Submitting',queued:'Queued',running:'Generating',saving:'Saving'}[j.status]||'Result pending'):ready?'Video saved':j.status==='completed'?'Output unavailable':'No result';
        detail.textContent=finishingReplacement?'Your generated edit is saved. Finish preserving the original photo, or download the raw image if finishing cannot complete.':j.settings.mode==='soul-id-training'&&j.status==='completed'?'Choose this identity from the Soul ID photo tile to generate.':j.status==='draft'?'No generation submitted.':j.status==='failed'?(j.error||'The provider ended this request without a generated file.'):j.status==='uncertain'?'PV Lab could not confirm the provider state. Check the provider before retrying; nothing will be resubmitted automatically.':activeStates.has(j.status)?'The finished output will appear here.':ready?'Select this record to load and play the saved video.':'No generated file is available to view or download.';
        if(jobCreditNotice(j)){const creditNotice=document.createElement('small');creditNotice.className='content-restriction-credits';creditNotice.textContent=jobCreditNotice(j);empty.append(creditNotice);}
        if(image&&j.settings.mode!=='upscale'&&['submitting','queued','running','saving'].includes(j.status)){
          const mark=document.createElement('span');mark.className='submission-mark';mark.setAttribute('aria-hidden','true');empty.classList.add('image-job-progress');empty.append(mark);
        }
        empty.append(title,detail);
      }
      card.append(empty);
    }
    if(ready){
      // Overlay controls remain accessible when the Assets grid hides card metadata.
      const quickDownload=document.createElement('button');quickDownload.type='button';quickDownload.className='history-hover-download'+(image?'':' history-video-download');
      quickDownload.title=image?'Download full-resolution image':'Download video';quickDownload.setAttribute('aria-label',quickDownload.title);
      quickDownload.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>';
      quickDownload.onclick=event=>{event.preventDefault();event.stopPropagation();if(!historySelectMode)void viewMedia(()=>downloadJob(j));};
      card.append(quickDownload);
    }
    const body=document.createElement('div');body.className='cardbody';
    const meta=document.createElement('div');meta.className='cardmeta';
    const imageLabel=image?(j.settings.mode==='upscale'?'UPSCALE':j.settings.mode==='soul-id-training'?'SOUL ID TRAINING':j.settings.mode==='reinterpret'?'IMAGE · REINTERPRET':'IMAGE'):j.settings.engine==='video-upscale'?'VIDEO UPSCALE / '+({bytedance:'ByteDance Standard',proteus:'Topaz Proteus',starlight:'Topaz Starlight'}[j.settings.videoUpscaleEngine]||'Video')+' / '+j.settings.duration+'s':videoLabel(j.settings)+' / '+j.settings.duration+'s';
    const modelLabel=image?galleryImageModelName(j).toUpperCase():null;
    const resolutionLabel=j.settings.mode==='upscale'?upscaleSize(j.settings):j.settings.resolution;
    meta.textContent=[j.status.toUpperCase(),imageLabel,modelLabel,resolutionLabel,new Date(j.createdAt).toLocaleDateString()].filter(Boolean).join(' / ');
    if(finishingReplacement)meta.textContent=meta.textContent.replace(/^COMPLETED/,'FINISHING REPLACEMENT');
    meta.title=image?'Model: '+galleryImageModelName(j):'Video model: '+videoLabel(j.settings);
    const p=document.createElement('p');p.textContent=image?imageHistoryCaption(j.settings):(j.settings.prompt||'No direction saved.');
    const actions=document.createElement('div');actions.className='cardactions';
    if(finishingReplacement){
      actions.append(button('Finish replacement',async()=>{const finished=await imageReplacement.finalize(j);surfaceHistoryJob(finished);await openImageRecord(finished);},viewMedia));
      actions.append(button('Download raw image',()=>downloadRawReplacement(j),viewMedia));
    }else if(ready){
      const download=button(image?'Download image':'Download video',()=>downloadJob(j),viewMedia);download.classList.add('result-download');actions.append(download);
      actions.append(button(image?'View image':'View video',()=>image?openImageRecord(j):tool==='upscale'&&j.settings.engine==='video-upscale'?videoUpscaler.openJob(j):openVideo(j),viewMedia));
    }else{
      const download=button(image?'Download image':'Download video',async()=>{});download.disabled=true;download.title='Available only when a completed output file exists.';actions.append(download);
    }
    actions.append(button('Reuse',()=>restore(j)));
    if(ready&&image){
      if(j.settings?.engine==='soul')actions.append(button('Refine in Seedream',()=>refineInSeedream(j,'full')));
      actions.append(button('Repair',()=>openRepair(j)));actions.append(button('Upscale',()=>upscaleImage(j)));actions.append(button('Use in Video',()=>animateImage(j)));
    }
    if(j.status==='failed'&&jobProvider(j)==='fal'&&j.providerTaskId)actions.append(button('Recover FAL output',async()=>{
      notify('Checking fal.ai for an existing output. No generation will be submitted.');
      const data=await api('/api/jobs/'+j.id+'/recover',{method:'POST'});
      await syncHistory();
      if(data.job&&hasResult(data.job))await openVideo(data.job,{scroll:false});
      notify(data.job&&hasResult(data.job)?'Recovered the existing fal.ai output into private History.':'No recoverable fal.ai output was found.',!(data.job&&hasResult(data.job)));
    }));
    const canReconcile=j.status==='uncertain'&&j.settings.provider==='fal'&&!j.providerTaskId&&(j.settings.engine==='soulpro'&&['inline-data-uri','fal-cdn'].includes(j.settings.inputTransport)||j.settings.type==='image'&&j.settings.mode==='upscale');
    if(canReconcile)actions.append(button('Check FAL status',async()=>{
      notify('Checking FAL for the original request. No generation will be submitted.');
      await api('/api/jobs/'+j.id+'/reconcile',{method:'POST',body:{}});
      await syncHistory();
      notify('FAL status checked. History refreshed. No generation submitted.');
    }));
    if(j.status==='uncertain'&&!customerMode)actions.append(button('Mark reviewed',async()=>{
      if(!confirm('Have you checked this '+(jobProvider(j)==='openrouter'?'OpenRouter':jobProvider(j)==='fal'?'FAL':jobProvider(j)==='gemini'?'Google':'SpicyAPI')+' request in the provider dashboard? This closes only this interruption. The reserved estimate stays in spending history. It does not generate, retry, cancel or refund anything.'))return;
      await api('/api/jobs/'+j.id+'/resolve',{method:'POST',body:{confirm:true}});
      await syncHistory();notify('This interruption was marked reviewed. Nothing was generated or resubmitted.');
    }));
    if(!activeStates.has(j.status))actions.append(button('Delete',async()=>{
      if(!confirm('Delete this saved record and its unshared files? This cannot be undone.'))return;
      await api('/api/jobs/'+j.id,{method:'DELETE'});cleanupHistoryCard(card);card.remove();await syncHistory();notify('Record deleted. Spending history is unchanged.');
    }));
    const cost=document.createElement('div');cost.className='fine';
    const provider=jobProvider(j),falEstimate=provider==='fal'&&j.estimatedUsd!=null;
    cost.textContent=customerMode?(j.estimatedUsd==null?'Draft / no credits used':j.status==='failed'?'Credits refunded after confirmed failure: '+wallet.jobCharge(j):j.status==='uncertain'?'Credits reserved, provider status unknown: '+wallet.jobCharge(j):'PV Lab charge: '+wallet.jobCharge(j)):j.settledUsd!=null?'Provider settled: '+money(j.settledUsd):falEstimate&&j.status==='failed'?'Lab estimate released: '+money(j.estimatedUsd)+' · provider billing not reported':falEstimate&&j.status==='uncertain'?'Lab estimate reserved: '+money(j.estimatedUsd)+' · provider status unknown':falEstimate?'Lab estimate reserved: '+money(j.estimatedUsd):j.estimatedUsd!=null?'Budget reserved: '+money(j.estimatedUsd):'Draft / no generation charge';
    if(!customerMode&&j.settings?.engine==='seedance'&&j.settings?.mode==='extend'){
      cost.textContent=j.settledUsd!==null&&j.settledUsd!==undefined&&Number.isFinite(j.settledUsd)
        ?'Actual SpicyAPI charge: '+money(j.settledUsd)
        :j.status==='completed'
          ?'Final SpicyAPI charge pending · maximum held: '+money(j.estimatedUsd||0)
          :j.status==='failed'?'Supplier charge not reported; see provider settlement'
            :j.estimatedUsd!=null?'Maximum supplier hold: '+money(j.estimatedUsd)+' · actual charge pending'
              :'No provider charge';
    }
    body.append(meta,p,actions,cost);if(canReconcile){const help=document.createElement('p');help.className='fine';help.textContent='Find the original request; never submits a generation.';body.append(help);}if(j.settings.transferNotes?.length){const note=document.createElement('p');note.className='fine history-error';note.textContent=j.settings.transferNotes.join(' ');body.append(note);}
    if(j.error&&!contentRestricted){const error=document.createElement('p');error.className='fine history-error';error.textContent=j.error;body.append(error);}
    if(!ready&&j.sourceId&&j.settings.engine!=='video-upscale'){
      const refs=document.createElement('details');refs.className='history-source';const summary=document.createElement('summary');summary.textContent='Uploaded reference / not a result';
      const {figure,img}=historyImage(j.sourceId,'Original uploaded reference');previews.push(img);refs.append(summary,figure);body.append(refs);
    }
    if(j.providerTaskId){const task=document.createElement('div');task.className='fine history-task';task.textContent='Provider task: '+j.providerTaskId;body.append(task);}
    card.append(body);assetLibrary?.decorate(card,j);
    if(tool==='video'&&!assetLibrary?.active()&&j.settings.type==='video')styleVideoHistoryCard(card,j,{modelLabel:videoLabel(j.settings),creditNotice:jobCreditNotice(j),openDetails:()=>showVideoHistoryRecord(j,{play:false,reveal:true})});
    if(existing){cleanupHistoryCard(existing);existing.replaceWith(card);}else if(upsert)$('history').prepend(card);else $('history').append(card);
    for(const img of previews)observer.observe(img);
  }
  updateHistorySelectionUi();
  if(tool==='video'&&!assetLibrary?.active())restoreLatestVideoSelection();
}
let historyLoadId=0,historyLoading=false,historyHasPage=false,historyAutoLoadPaused=false,historyPaginationFrame=0;
const historyPageObserver=new IntersectionObserver(entries=>{
  if(entries.some(entry=>entry.isIntersecting)&&!historyAutoLoadPaused)void loadEarlierHistory();
},{rootMargin:'0px 0px 600px 0px'});
function updateHistoryPagination(){
  historyPageObserver.disconnect();cancelAnimationFrame(historyPaginationFrame);
  const more=$('more');
  more.hidden=!owner||!next;more.disabled=historyLoading;
  const imageGallery=tool==='image'&&!assetLibrary?.active();
  more.classList.toggle('image-gallery-more',imageGallery);
  more.textContent=imageGallery?(historyLoading?'Loading images…':historyAutoLoadPaused?'Retry loading images':'Load more images')
    :historyLoading?'Loading earlier work…':historyAutoLoadPaused?'Retry loading earlier work':'Load earlier work';
  more.setAttribute('aria-busy',String(historyLoading));
  if(owner&&next&&!historyLoading&&!historyAutoLoadPaused&&!(imageGallery&&hasGalleryFilters())){
    // Active image filters load only matching records. Leave their pagination
    // manual so an in-view sentinel cannot repeatedly flash or refetch.
    // Recheck after the gallery has laid out the appended cards, including short
    // pages that still leave the end of the gallery inside the viewport.
    historyPaginationFrame=requestAnimationFrame(()=>historyPageObserver.observe(more));
  }
}
async function loadEarlierHistory(){
  if(!owner||!next||historyLoading)return;
  const rev=historyRevision;
  historyAutoLoadPaused=false;
  try{await loadHistory(true);}catch(error){
    if(owner&&rev===historyRevision&&error.name!=='AbortError')notify('Could not load earlier work. Tap Retry to try again.',true);
  }
}
// Preview visibility is presentation state belonging to this account.
function syncImagePreviewAccount(hasHistory){
  const detail={userId,...(typeof hasHistory==='boolean'?{hasHistory}:{})};
  window.__pvImagePreviewAccount=detail;
  document.dispatchEvent(new CustomEvent('pv-image-preview-account',{detail}));
}
let renderedHistoryScope='';
function clearRenderedHistory(){
  renderedHistoryScope='';
  videoJobCache.clear();imageDetailCache.clear();
  observer.disconnect();galleryPreviewQueue.length=0;
  cardUrls.forEach(release);cardUrls.clear();$('history').replaceChildren();
}
async function loadHistory(append=false,incremental=false){
  if(!owner||(append&&(!next||historyLoading)))return;
  assetLibrary?.heading();
  const historyScope=JSON.stringify([userId,tool,assetLibrary?.query()?.toString()||'',historyMoodFilter,historyModelFilter,historyCharacterFilter]);
  const retainOld=!append&&!incremental&&((keepHistoryDuringFilter&&tool==='image'&&!assetLibrary?.active())||renderedHistoryScope===historyScope);
  if(!append&&!incremental){
    // Changing gallery filters leaves the previous page visible (dimmed) until
    // its single metadata-filtered response arrives. No blank flashing gallery.
    const emptyImageGallery=$('image-gallery-empty');
    if(emptyImageGallery&&!moodDiscoveryOpen)emptyImageGallery.hidden=true;
    historySelected.clear();next=null;historyHasPage=false;historyAutoLoadPaused=false;
    historyRevision++;
    if(!retainOld)clearRenderedHistory();
    else $('history').classList.add('is-gallery-filter-pending');
    updateHistorySelectionUi();
  }
  renderPendingImageCards();
  const rev=historyRevision,loadId=++historyLoadId,q=assetLibrary?.query()||new URLSearchParams();
  if(tool==='image'&&!assetLibrary?.active()){
    q.set('gallery','image');
    if(historyMoodFilter)q.set('mood',historyMoodFilter);
    if(historyModelFilter)q.set('model',historyModelFilter);
    if(historyCharacterFilter)q.set('character',historyCharacterFilter);
  }
  if(append&&next){q.set('before',next.before);q.set('afterId',next.afterId);}
  historyLoading=true;updateHistoryPagination();
  try{
    const data=await api('/api/jobs?'+q);
    if(!owner||rev!==historyRevision||loadId!==historyLoadId)return;
    if(retainOld){clearRenderedHistory();renderPendingImageCards();}
    if(!append&&!incremental&&!assetLibrary?.active()&&!hasGalleryFilters())syncImagePreviewAccount((data.jobs||[]).length>0);
    renderCards(data.jobs,{upsert:incremental});
    renderedHistoryScope=historyScope;
    void (async()=>{
      for(const job of data.jobs||[]){
        if(!owner||rev!==historyRevision||loadId!==historyLoadId)return;
        if(!replacementPending(job))continue;
        try{
          const finished=await imageReplacement.finalize(job);
          if(owner&&rev===historyRevision&&loadId===historyLoadId)surfaceHistoryJob(finished);
        }catch(error){if(owner&&rev===historyRevision)console.warn('Replacement finishing pending:',error.message);}
      }
    })();
    // A completed provider result may need local pixel-preserving compositing after a reload.
    for(const job of data.jobs||[])if(job?.status==='completed'&&job.settings?.precisionEdit&&!job.settings?.precisionFinalized)
      void precisionEditor.finalize(job).then(updated=>surfaceHistoryJob(updated)).catch(error=>{
        if(owner)console.warn('Precision Edit composite pending:',error.message);
      });
    if(!incremental||!historyHasPage)next=data.next;historyHasPage=true;
    const filteredImage=tool==='image'&&hasGalleryFilters()&&!assetLibrary?.active();
    const filteredEmpty=filteredImage&&!next&&!$('history').children.length;
    $('emptyarchive').classList.toggle('is-filtered-empty',filteredEmpty);
    $('emptyarchive').hidden=$('history').children.length>0||(filteredImage&&!!next);
    $('emptyarchive').textContent=assetLibrary?.active()?'No items here yet. Add work using Select to Add to folder, or mark a heart for Favorites.'
      :tool==='image'&&hasGalleryFilters()?historyFilterEmptyLabel()
      :tool==='upscale'?'No upscaled images yet':'No saved work yet.';
    if(data.concurrency)config.concurrency=data.concurrency;setActiveJobs(data.activeJobs||(data.active?[data.active]:[]));syncImageGalleryEmpty();if(tool==='video'&&!assetLibrary?.active())restoreLatestVideoSelection();
  }catch(error){
    if(append&&rev===historyRevision&&loadId===historyLoadId)historyAutoLoadPaused=true;
    throw error;
  }finally{
    if(loadId===historyLoadId){
      historyLoading=false;keepHistoryDuringFilter=false;
      $('history').classList.remove('is-gallery-filter-pending');
      updateHistoryPagination();if(owner&&tool==='video'&&!assetLibrary?.active())restoreLatestVideoSelection();
    }
  }
}
async function syncHistory(){return loadHistory(false,true);}
function surfaceHistoryJob(job){
  if(!job||!owner||!historyJobVisible(job))return;
  if(assetLibrary?.active()){void syncHistory().catch(e=>notify(e.message,true));return;}
  renderCards([job],{upsert:true});$('emptyarchive').hidden=true;if(tool==='video'&&!assetLibrary?.active())restoreLatestVideoSelection();
}
let lastHistoryWake=0;
function refreshHistoryOnWake(){
  if(!owner||document.hidden||historyLoading)return;
  // Owner jobs can finish server-side while the page is suspended or the
  // original browser tab is in the background. Refresh only when the Video
  // selection/feed still includes a nonterminal job; never resubmit a job.
  const pendingVideo=tool==='video'&&(activeStates.has(selectedVideoJob?.status)||
    [...videoJobCache.values()].some(job=>job.settings?.type==='video'&&activeStates.has(job.status)));
  if(!customerMode&&!pendingVideo)return;
  const now=Date.now();if(now-lastHistoryWake<10000)return;
  lastHistoryWake=now;
  void syncHistory().catch(error=>{if(owner)console.warn('History refresh failed:',error.message);});
}
window.addEventListener('focus',refreshHistoryOnWake);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshHistoryOnWake();});
function refreshHistorySoon(){
  const expectedEpoch=epoch;
  queueMicrotask(()=>syncHistory().catch(error=>{if(owner&&epoch===expectedEpoch)notify('History refresh delayed. Your queued job is safe. '+error.message,true);}));
}
$('refresh').onclick=()=>action(()=>loadHistory());$('more').onclick=loadEarlierHistory;
$('image-gallery-filter-clear').addEventListener('click',()=>{
  historyMoodFilter='';historyModelFilter='';historyCharacterFilter='';
  setGalleryFilterSection('',false);
  syncGalleryFilterChrome();setHistorySelectMode(false);
  keepHistoryDuringFilter=true;
  void action(()=>loadHistory());
});
$('image-gallery-filters').addEventListener('toggle',()=>{
  if($('image-gallery-filters').open)$('image-gallery-view').open=false;
  else{
    clearTimeout(galleryFilterHoverTimer);
    clearTimeout(galleryFilterCloseTimer);
    setGalleryFilterSection('',false);
  }
});
$('image-gallery-view').addEventListener('toggle',()=>{
  if($('image-gallery-view').open)$('image-gallery-filters').open=false;
});
document.addEventListener('click',event=>{
  const panel=$('image-gallery-filters');
  if(panel.open&&!panel.contains(event.target))panel.open=false;
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&$('image-gallery-filters').open)$('image-gallery-filters').open=false;
});
for(const id of ['refresh','history-select'])$(id)?.addEventListener('click',()=>{if(moodDiscoveryOpen)setMoodDiscoveryOpen(false);});
$('history-select').onclick=()=>setHistorySelectMode(true);
$('history-cancel-select').onclick=()=>setHistorySelectMode(false);
$('history-select-all').onclick=()=>{
  historySelected=new Set([...$('history').querySelectorAll('.card[data-deletable="true"]')].filter(card=>card.getClientRects().length).map(card=>card.dataset.job));
  for(const box of $('history').querySelectorAll('.history-select-box input'))box.checked=true;
  updateHistorySelectionUi();
};
$('history-delete-selected').onclick=()=>action(async()=>{
  const ids=[...historySelected];if(!ids.length)return;
  if(!confirm('Delete '+ids.length+' selected History item'+(ids.length===1?'':'s')+' and their unshared files? This cannot be undone.'))return;
  const result=await api('/api/jobs/bulk-delete',{method:'POST',body:{ids}});
  setHistorySelectMode(false);await loadHistory();if(assetLibrary?.active())await assetLibrary.load();notify((result.deleted||ids.length)+' History item'+((result.deleted||ids.length)===1?'':'s')+' deleted. Spending history is unchanged.');
});
function finishLabBoot(){window.__pvLabFinishBoot?.();document.documentElement.classList.remove('pv-studio-route-pending');}
function lock(){imageViewerEditor.reset();imageReplacement?.reset();replacementReviewPending=false;videoUpscaler?.reset();videoPricing?.reset();$('app').removeAttribute('data-guest-preview');const pvStrip=$('pv-video-detail-reference-strip');if(pvStrip){pvStrip.replaceChildren();pvStrip.dataset.key='';}const pvRefPanel=$('pv-video-detail-references');if(pvRefPanel)pvRefPanel.hidden=true;sceneLibrary?.reset();setMoodDiscoveryOpen(false);customerPriceIntentPending=false;customerImagePricing?.reset();packStudio.forceClose();newCustomerGrant=null;hideFirstCreditToast();resetWelcomeStart();studioAccount.update();moodReferences.clear();void deviceMediaCache.signOut();document.documentElement.classList.remove('pv-native-route-pending');retouchActive=false;history.scrollRestoration='auto';precisionEditor.reset();$('app').classList.remove('retouch-studio-active');customerMode=false;customerVideoProfile={};customerCreditBalance=0;customerGenerationReady=false;customerTrialGenerationPaused=false;customerBillingReady=false;customerImagePricing?.reset();wallet.connect({customer:false});$('studio-invite-friends').hidden=true;fashionController?.lock();setFashionActive(false);assetLibrary?.reset();hf.reset();epoch++;imageSubmissionPending=false;pendingImageCards.clear();moodUI.clear(true);clearAssetCache();for(const p of composerPortraits.values())p.then(url=>{if(url)release(url);});composerPortraits.clear();composerLibraryKey='';composerPortraitKey='';closeComposerLibrary();historySelected.clear();historySelectMode=false;keepHistoryDuringFilter=false;historyMoodFilter='';historyModelFilter='';historyCharacterFilter='';$('image-gallery-filters').open=false;setGalleryFilterSection('',false);syncGalleryFilterChrome();clearSoulProPackPreview();soulProIdentity={configured:false,count:0,refs:[]};workingCopies.clear();fastImageHandoff.clear();autoPreview=null;downloadUrls.forEach(release);downloadUrls.clear();myMoods.reset();owner=false;ownerAccount=false;updateHistoryPagination();userId='';syncImagePreviewAccount();soul.reset();historyRevision++;galleryPreviewQueue.length=0;clearTimeout(timer);timer=null;activeJob=null;activeJobs=[];polling=false;requestControllers.forEach(c=>c.abort());requestControllers.clear();observer.disconnect();cardUrls.forEach(release);cardUrls.clear();clearMedia();clearStoredToolSources();clearStoredToolReferences();toolPromptDrafts.reset();mediaRefs.clear();frameMaker?.clear();$('prompt').value='';$('image-composer-prompt').value='';$('history').replaceChildren();$('app').hidden=true;$('gate').hidden=false;$('connection').hidden=true;$('logout').hidden=true;$('api-key').value='';for(const d of document.querySelectorAll('dialog[open]'))d.close();currentQuote=null;config={};packs=[];$('pack-select').replaceChildren(new Option('Choose a saved pack',''));closeImageModelMenu();toggleImageSettings(false);$('app').classList.remove('image-studio-active');imageStudio.hidden=true;imageDetailCache.clear();releaseImageDetailSource();videoJobCache.clear();selectedVideoJob=null;videoHistoryAutoSuppressed=false;effectViewOpen=false;activeVideoEffect=null;closeEffectPicker();syncVideoStudioMode();refreshEffectsView();$('pv-guest-closed-state').hidden=true;finishLabBoot();}
const pricingOverlay=createPricingOverlay({
  buy:(sku,report)=>wallet.buyPlan(sku,report),
  getAccount:()=>({signedIn:owner,customer:customerMode}),
  onSignIn:()=>$('signin')?.click()
});
const wallet=createCustomerWallet({
  api,notify,onBalance:value=>{customerCreditBalance=Number(value)||0;studioAccount.updateBalance(value);},
  beforeCheckout:async()=>{if(customerMode&&tool==='image'&&!fashionActive)await saveImageForMoods({returnReason:'checkout'});},
  onClosed:async()=>{lock();await clerk.signOut();},
  openPricing:options=>pricingOverlay.open(options)
});
videoPricing=createCustomerImagePricing({snapshot:videoCreditSnapshot,quote:fetchVideoCreditPrice,changed:()=>update()});
customerImagePricing=createCustomerImagePricing({snapshot:imageCreditQuoteSnapshot,quote:fetchCustomerImagePrice,changed:()=>update()});
async function sync(){if(syncing)return;syncing=true;try{if(!clerk.isSignedIn){lock();$('auth-status').textContent='';$('signin').hidden=false;$('signin').disabled=false;$('auth-retry').hidden=true;return;}if(owner&&userId===clerk.user.id)return;if(owner&&userId!==clerk.user.id)lock();
  // Preserve the loading screen until the requested Studio destination is ready.
  // This also covers a sign-in without a browser reload.
  document.documentElement.classList.add('pv-studio-boot-lock');
  document.documentElement.classList.add('pv-studio-route-pending');
  document.body.classList.remove('lab-ready');
  window.__pvLabBootStage?.('Verifying your account');
  const data=await api('/api/session');
  // Preserve the user's requested destination before any config reconciliation.
  const requestedRoute=studioRoute();
  const characterHandoff=new URLSearchParams(location.search).get('useCharacter');
  const publicCharacterPhoto=new URLSearchParams(location.search).get('publicCharacterPhoto');
  $('app').removeAttribute('data-guest-preview');window.__pvLabBootStage?.('Preparing your workspace');owner=true;ownerAccount=data.owner===true&&data.customer!==true;customerMode=!!data.customer;customerVideoProfile=customerMode?data:{};customerGenerationReady=!!data.generationReady;customerTrialGenerationPaused=!!data.trialGenerationPaused;customerBillingReady=!!data.billingReady;userId=clerk.user.id;syncImagePreviewAccount();void deviceMediaCache.select(userId);wallet.connect(data);studioAccount.update({signed:true,user:clerk.user,profile:data});hf.setCustomerPricing(customerMode?{trainingCredits:data.soulIdTrainingCredits,imageCredits:data.soul2ImageCredits}:null);if(customerMode)void claimReferral(code=>api('/api/customer/referrals/claim',{method:'POST',body:{code}}));applyConfig(data.config);refreshEffectsView();$('identity').textContent=customerMode?'My workspace':'Owner workspace';if(window.__PV_LAB_NATIVE__===1&&!window.__pvNativeRouteResolved)document.documentElement.classList.add('pv-native-route-pending');$('gate').hidden=true;$('app').hidden=false;$('signin').hidden=true;$('signin').disabled=true;showFirstCreditToast(data);$('connection').hidden=customerMode;$('logout').hidden=false;
    if(data.accountClosed){
      // The old Clerk identity can remain signed in while deletion is queued.
      // Never show a purchasable wallet or a fake "sign-in is loading" state.
      await deviceMediaCache.signOut();$('studio-invite-friends').hidden=true;
      $('app').hidden=true;$('gate').hidden=false;$('signin').disabled=true;
      $('lab-wallet-toggle').hidden=true;$('lab-add-credits').hidden=true;
      $('pv-guest-closed-state').hidden=false;
      $('auth-status').textContent='This previous PV LAB account is closed. Sign out before registering a new account. Deletion may still be processing; no payments or generations can be made from this identity.';
      return;
    }
    if(!customerMode&&new URLSearchParams(location.search).get('settings')==='connection')connection();
    // Do not reveal the former empty-gallery layout while private History is
    // still resolving. The final first-image cards must already be selected
    // before the loading overlay disappears.
    $('emptyarchive').textContent='Loading your images…';
    $('history').setAttribute('aria-busy','true');
    // Resolve direct Fashion, Retouch, Assets, or Mood entries before revealing
    // the application. Never flash the Image editor in place of another tool.
    const restoreEffects=new URLSearchParams(location.search).get('effects')==='1';
    try{await restoreStudioEntry(requestedRoute);}catch(error){
      notify('Requested '+requestedRoute+' workspace could not open. Your work is still available. '+error.message,true);
      // A loading error is not permission to send the visitor to Image.
      if(owner&&['image','video','upscale'].includes(requestedRoute))setTool(requestedRoute);
    }
    if(restoreEffects&&ownerAccount&&tool==='video')openEffectsView({scroll:false});
    if(customerMode&&new URLSearchParams(location.search).get('referrals')==='1')wallet.openReferrals();
    // Private History can be slow, but it must not lock an already verified Studio.
    // Results still arrive through loadHistory and are checked against the session epoch.
    const historyEpoch=epoch;
    let historyResolved=false;
    window.__pvLabBootStage?.('Loading your saved work');
    const historyReady=loadHistory().catch(error=>{
      if(owner&&epoch===historyEpoch)notify('History could not refresh. Your saved work is unchanged. Try Refresh or Assets. '+error.message,true);
    }).finally(()=>{
      if(epoch!==historyEpoch)return;
      historyResolved=true;
      $('history').removeAttribute('aria-busy');
      if(owner&&userId===clerk?.user?.id&&document.body.classList.contains('lab-ready'))showWelcomeStart(data);
    });
    // Non-essential account resources no longer delay the first visible frame.
    void Promise.all([loadPacks().catch(error=>console.warn('Photo packs could not load:',error)),
      soul.load().catch(error=>console.warn('Saved characters could not load:',error)),
      loadSoulProIdentity().catch(error=>console.warn('Saved identity could not load:',error))]);
    // A slow library request must not leave a signed-in customer on the splash.
    // Until the verified History arrives, keep an explicit loading placeholder.
    await Promise.race([historyReady,new Promise(resolve=>setTimeout(resolve,5000))]);
    if(!historyResolved&&owner&&epoch===historyEpoch){
      $('emptyarchive').hidden=false;
      $('emptyarchive').textContent='Loading your saved work…';
      const galleryEmpty=$('image-gallery-empty');if(galleryEmpty&&!moodDiscoveryOpen)galleryEmpty.hidden=true;
    }
    void myMoods.refresh().catch(()=>{/* Personal boards must not block image Studio sign-in. */});
    syncVideoStudioMode();
    if(historyResolved)showWelcomeStart(data);
    restoreGuestImageDraft();
    window.__pvLabBootStage?.('Workspace ready');
    finishLabBoot();
    // One-use text-only entry; let the existing Image composer and quote flow handle generation.
    if(requestedRoute==='image'&&tool==='image'&&new URLSearchParams(location.search).get('characterDescription')==='1'){
      try{
        const raw=sessionStorage.getItem('pv-character-description-v1');
        sessionStorage.removeItem('pv-character-description-v1');
        const data=JSON.parse(raw||'null');
        if(!data||(data.sessionId&&data.sessionId!==clerk?.session?.id)||typeof data.prompt!=='string'||!data.prompt.trim()||data.prompt.length>1500||!Number.isFinite(data.at)||Date.now()-data.at>600000||data.at>Date.now()+1000)throw Error('Your character description expired. Open Character Studio and try again.');
        const prompt=data.prompt.trim()+'\nPhotorealistic studio casting portrait, head and shoulders, neutral expression, natural skin texture, neutral background.';
        clearMedia();imageEngine=config.seedream55Enabled===true?'seedream55':'seedream';$('image-engine').value=imageEngine;setTool('image');moodUI.restore({moodId:'none'},true);$('image-count').value='1';
        characterPortraitReview={epoch,sessionId:clerk.session.id,fromIdentity:data.fromIdentity===true};
        $('prompt').value=prompt;update();
      }catch(error){notify(error.message,true);}
      finally{const clean=new URL(location.href);clean.searchParams.delete('characterDescription');history.replaceState(history.state,'',clean);}
    }
    // Prepare the existing LoRA dialog only. Consent and paid submission remain explicit.
    const trainingCharacter=new URLSearchParams(location.search).get('trainCharacter');
    if(trainingCharacter&&owner&&requestedRoute==='image'&&tool==='image'){
      try{
        if(!ownerAccount||!config.soulTrainingEnabled)throw Error('LoRA training is unavailable for this account.');
        const trainingEpoch=epoch;await loadPacks();
        if(!owner||epoch!==trainingEpoch)throw Error('Your account changed.');
        const item=sceneLibrary.items().find(pack=>pack.id===trainingCharacter&&pack.category==='characters');
        if(!item)throw Error('Character not available in your account.');
        const files=await Promise.all(item.refs.map((ref,index)=>assetFile(ref.id,'character-training-'+(index+1))));
        if(!owner||epoch!==trainingEpoch)throw Error('Your account changed.');
        soul.prepareTraining({name:item.title,files});
      }catch(error){notify(error.message,true);}
      finally{const clean=new URL(location.href);clean.searchParams.delete('trainCharacter');history.replaceState(history.state,'',clean);}
    }
    // Character Studio only attaches an existing authenticated reference pack. No job is submitted.
    if(characterHandoff&&owner&&['image','video'].includes(requestedRoute)&&tool===requestedRoute){
      try{
        const handoffEpoch=epoch;await loadPacks();
        if(!owner||epoch!==handoffEpoch)throw Error('Your account changed.');
        const item=sceneLibrary.items().find(p=>p.id===characterHandoff&&p.category==='characters');
        if(!item)throw Error('Character not available in your account.');
        if(tool==='video'&&mode!=='reference'&&VIDEO_MODELS[engine].modes.includes('reference'))setMode('reference');
        sceneLibrary.open('characters');
        await sceneLibrary.useById(item.id);
        if(!owner||epoch!==handoffEpoch)throw Error('Your account changed.');
        if(!references.some(ref=>ref.elementId===item.id))throw Error('Choose a compatible model with enough reference slots, then select your character.');
        const clean=new URL(location.href);clean.searchParams.delete('useCharacter');history.replaceState(history.state,'',clean);
      }catch(error){notify(error.message,true);}
    }
    // A public casting portrait enters the requested tool as a one-use, same-tab
    // File. Never invent a private pack ID, submit a job, or spend credits.
    if(publicCharacterPhoto&&owner&&['image','video'].includes(requestedRoute)&&tool===requestedRoute){
      try{
        const handoffEpoch=epoch;
        const [photo]=await takeModelPhotos(publicCharacterPhoto);
        if(!owner||epoch!==handoffEpoch)throw Error('Your account changed.');
        if(tool==='video'){
          if(!VIDEO_MODELS[engine].modes.includes('reference')||VIDEO_MODELS[engine].maxImages<1){
            const available=videoSelectionEngines().find(id=>VIDEO_MODELS[id]?.modes.includes('reference')&&VIDEO_MODELS[id].maxImages>=1);
            if(!available)throw Error('No compatible Reference-to-Video model is available for this account.');
            engine=available;$('video-engine').value=engine;
          }
          setMode('reference');
        }else{
          if(!usesReferenceGuidance()||imageEngine==='kling'){
            imageEngine=config.seedream55Enabled===true?'seedream55':'seedream';
            $('image-engine').value=imageEngine;setTool('image');
          }
          if(usesReferenceGuidance())setImageReferenceMode('references');
        }
        await addReferences([photo],[],[{role:'identity',roleExplicit:true}]);
        if(!owner||epoch!==handoffEpoch)throw Error('Your account changed.');
        notify('Character reference attached. Describe what to create, then review the price before generating.');
      }catch(error){notify('Could not attach the selected character. '+error.message,true);}
      finally{
        const clean=new URL(location.href);clean.searchParams.delete('publicCharacterPhoto');
        history.replaceState(history.state,'',clean);
      }
    }
    void pricingOverlay.resumeAfterSignIn().catch(()=>{});
    if(!fashionActive&&fashionController)void fashionController.sync();if(customerMode&&new URLSearchParams(location.search).get('billing')==='success'){void wallet.refresh();}}catch(e){
  const stillSignedIn=!!clerk?.isSignedIn;
  // A new V2 Clerk identity is not yet a funded PV LAB wallet. Only redirect
  // after the authenticated migration endpoint confirms the identity is unlinked.
  // Do not guess from email or treat a temporary /api/session failure as a new user.
  const migrationCheckNeeded=/set up your new PV LAB account|unlinked|not linked|migration|connect existing account/i.test(String(e?.message||''));
  // Network timeouts and backend errors are NOT evidence of an unlinked account.
  // Avoid an extra migration probe that can hide the real failure behind the splash.
  if(stillSignedIn&&!owner&&migrationCheckNeeded&&['pvlab.studio','www.pvlab.studio','pvlab-studio.pages.dev'].includes(location.hostname.toLowerCase())){
    try{
      const migrationController=new AbortController();
      const migrationTimer=setTimeout(()=>migrationController.abort(),6000);
      let response;
      try{response=await sessionRequest('/api/migration/status',{cache:'no-store',credentials:'omit',signal:migrationController.signal});}
      finally{clearTimeout(migrationTimer);}
      if(response.ok){
        const migration=await response.json();
        if(migration?.linked===false){
          const next=location.pathname+location.search+location.hash;
          location.replace('./connect-account.html?next='+encodeURIComponent(next));
          return;
        }
      }
    }catch{}
  }
  lock();$('auth-status').textContent=stillSignedIn?'Studio setup could not finish. '+e.message+' Reload to retry.':e.message;$('signin').hidden=stillSignedIn;$('signin').disabled=stillSignedIn;$('auth-retry').hidden=!stillSignedIn;$('logout').hidden=!stillSignedIn;studioAccount.update({signed:stillSignedIn,user:clerk?.user});}finally{syncing=false;finishLabBoot();if(owner&&window.__PV_LAB_NATIVE__===1){
      window.ReactNativeWebView?.postMessage(JSON.stringify({type:'PV_LAB_READY'}));
      // Older shells may reload without sending a destination command.
      // Release the restored workspace rather than leave an endless loader.
      setTimeout(()=>document.documentElement.classList.remove('pv-native-route-pending'),12000);
    }}}
$('studio-invite-friends').onclick=()=>location.assign('./account.html#referrals');
$('auth-retry').onclick=()=>location.reload();$('signin').onclick=()=>openLabSignIn(clerk,{forceRedirectUrl:location.href,signUpForceRedirectUrl:location.href});$('logout').onclick=async()=>{lock();await clerk?.signOut();$('auth-status').textContent='Signed out. Your archive remains private.';};
$('pv-guest-closed-signout').onclick=()=>$('logout').click();
assetLibrary=createAssetLibrary({api,notify,archive,app:$('app'),selected:()=>historySelected,selectMode:setHistorySelectMode,reload:()=>loadHistory(),restoreStudio:()=>{syncImageStudioMode();syncVideoStudioMode();syncStudioNav();},beforeOpen:()=>{++previewRevision;$('video').pause();if(retouchActive)leaveRetouch();setFashionActive(false);syncStudioRoute('assets');},kind:()=>tool==='upscale'?(videoUpscaler?.mode()==='video'?'video-upscale':'upscale'):tool==='video'?'video':'image',ready:()=>owner});
setTool(['fashion','assets','retouch'].includes(studioRoute())?'image':studioRoute());
const publicPreview=createStudioPublicPreview({app:$('app'),gate:$('gate'),authorized:()=>owner,
  setTool,retouch:{close:leaveRetouch,preview:()=>{
    retouchActive=true;syncImageStudioMode();syncVideoStudioMode();syncStudioNav();precisionEditor.preview();
  }},fashion:openFashionStudio,closeFashion:()=>setFashionActive(false)});
window.addEventListener('pv-studio-public-route',event=>void publicPreview.show(event.detail));
window.dispatchEvent(new Event('pv-studio-public-ready'));
// Commands from the trusted app shell reuse the same editor and never submit jobs.
if(window.__PV_LAB_NATIVE__===1&&window.ReactNativeWebView){
  window.__PV_LAB_COMMAND__=async command=>{
    if(!owner)return;
    try{
      if(command?.action==='gallery'){await assetLibrary.open();return;}
      // Ready for a fifth native tab. Retouch opens the existing workspace;
      // the native shell still owns the bottom navigation and selected icon.
      if(command?.action==='retouch'){await openRetouch({push:false,autofill:true});return;}
      if(command?.action==='credits'){if(customerMode)$('lab-wallet-toggle').click();else notify('Owner workspace. Provider costs appear before generation.');return;}
      if(command?.action==='create'||command?.action==='mood'){
        assetLibrary.close();if(tool!=='image'||retouchActive||fashionActive)setTool('image');else{syncStudioRoute('image');syncImageStudioMode();syncStudioNav();}
        if(command.action==='mood'){
          if(command.moodboard){await myMoods.refresh();const board=myMoods.find(command.moodboard);if(!board)throw Error('This Mood is unavailable.');moodUI.restore({moodId:'custom',customMoodBoardId:board.id,moodIntensity:board.intensity});}
          else {const mood=moodById(command.mood);if(!mood)throw Error('This Mood is unavailable.');moodUI.restore({moodId:mood.id,moodIntensity:mood.defaultIntensity||70});}
          if(!ownerAccount&&imageEngine==='seedream')$('resolution').value='2k';
          update();
        }
        if(command.handoff){
          const packet=await takeMoodHandoff(command.handoff);
          if(packet.file)await addReferences([packet.file]);
          if(packet.prompt)$('prompt').value=packet.prompt;
          update();
        }
        window.scrollTo({top:0,behavior:'smooth'});
      }
    }catch(e){notify(e.message,true);}
    finally{window.__pvNativeRouteResolved=true;document.documentElement.classList.remove('pv-native-route-pending');}
  };
}

window.__pvLabBootStage?.('Connecting your account');
try{clerk=await loadLabAccount();clerk.addListener(()=>void sync());await sync();}catch(error){window.__pvLabBootStage?.('Account connection failed');document.documentElement.classList.remove('pv-native-route-pending');$('gate').hidden=false;$('auth-retry').hidden=false;$('signin').disabled=true;$('auth-status').textContent=accountBootstrapMessage(error);finishLabBoot();}






// Soul composer: capabilities use the shared web Image deck. Legacy layout classes belong only to the native app.
function syncSoulBar(){
  const active=isSoul2(),native=window.__PV_LAB_NATIVE__===1;imageComposer.classList.toggle('is-pv-soul',active&&native);imageComposer.classList.toggle('is-seedream',tool==='image'&&['gptimage','seedream55','seedream','seedreamlite','flash','kling','qwen3','krea3','zspicy','gemini','gemini21'].includes(imageEngine));imageComposer.classList.toggle('has-soul-source',active&&!!sourceUrl);
  imageComposer.classList.toggle('has-pv-still-character',active&&!native);
  if(!native){
    const character=$('composer-character'),controls=imageComposer.querySelector('.composer-controls');
    const target=active?imageComposer.querySelector('.image-composer-toolbar'):controls;
    character.dataset.deckControl=active?'character':'identity';
    character.classList.add('composer-settings-pill');
    if(character.parentElement!==target)target.insertBefore(character,$(active?'composer-character-remove':'image-composer-edit-area'));
    $('scene-characters-open').hidden=active;
  }
  document.querySelectorAll('.hf-bar-control').forEach(el=>el.hidden=!active);
  // The existing web Image picker now mirrors this actual Soul 2 selector.
  // Keep the legacy inline Higgsfield ratio only in the native shell.
  $('hf-bar-ratio').closest('.hf-bar-control').hidden=!active||!native;
  $('hf-bar-source').hidden=!active||!!sourceUrl||!native;
  if(!active)return;
  const resolutionSelect=$('hf-bar-resolution');
  resolutionSelect.value=$('hf-resolution').value;
  // Web's compact 1080p chip clipped the final small "p" against its caret,
  // making it look like a mark on the zero. Keep the provider value untouched.
  for(const option of resolutionSelect.options){
    if(!['1080p','720p'].includes(option.value))continue;
    option.textContent=native?option.value:option.value.slice(0,-1);
  }
  resolutionSelect.title='Output resolution · '+resolutionSelect.value;
  const ratios=['16:9','9:16','4:3','3:4','1:1','2:3','3:2'];
  const ratio=sourceWidth&&sourceHeight?ratios.reduce((a,b)=>{const d=r=>{const [w,h]=r.split(':').map(Number);return Math.abs(Math.log(w/h/(sourceWidth/sourceHeight)));};return d(b)<d(a)?b:a;},'16:9'):'16:9';
  const sourceOption=$('hf-bar-ratio').options[0];
  sourceOption.textContent='Auto · '+ratio;
  sourceOption.disabled=!sourceUrl;
  // Without a photo there is no "source" aspect to follow. The worker
  // resolves text-only source to 16:9, so show that *actual* default.
  if(!sourceUrl&&$('hf-bar-ratio').value==='source'){
    $('hf-bar-ratio').value='16:9';
    soulRatioExplicit=false;
  }
  const img=$('hf-bar-source-photo');img.hidden=!sourceUrl;
  if(sourceUrl&&img.getAttribute('src')!==sourceUrl)img.src=sourceUrl;
  if(!sourceUrl)img.removeAttribute('src');
  $('hf-bar-source').classList.toggle('has-photo',!!sourceUrl);
  $('hf-bar-source').disabled=busy;$('hf-bar-ratio').disabled=busy;$('hf-bar-resolution').disabled=busy;
}
$('hf-bar-source').onclick=()=>{if(!busy)$('soul-base-image').click();};
$('hf-bar-ratio').onchange=()=>{soulRatioExplicit=$('hf-bar-ratio').value!=='source';resultSettings=null;update();};
$('hf-bar-resolution').onchange=()=>{$('hf-resolution').value=$('hf-bar-resolution').value;resultSettings=null;update();};
window.addEventListener('resize',()=>{if(!imageComposer.hidden)fitImageComposerPrompt();});
window.visualViewport?.addEventListener('resize',()=>{if(!imageComposer.hidden)fitImageComposerPrompt();});

// The editor stays interactive: a paid submission only reads this captured request.
async function submitImageSnapshot(){
  if(imageEngine==='gptimage'&&config.gptImageEnabled!==true){notify('GPT Image is awaiting its backend update. Refresh Image Studio.',true);return;}
  if(imageEngine==='seedream55'&&config.seedream55Enabled!==true){notify('Seedream 5.5 is awaiting its backend update. Choose Seedream 5 Pro for now.',true);return;}
  if(busy||imageSubmissionPending||customerPriceIntentPending||!owner||!hasInput()||submissionBlocked()||fastImageHandoff.has(currentImageSubmissionKey()))return;
  if(customerMode&&customerBillingReady&&window.__PV_LAB_NATIVE__!==1&&
     (customerCreditBalance<=0||customerTrialGenerationPaused&&!customerGenerationReady)){
    void pricingOverlay.open();return;
  }
  const replacementIssue=tool==='image'&&imageReferenceMode==='base'?replacementIntentIssue($('prompt').value,referenceRoles()):'';
  if(replacementIssue){notify(replacementIssue,true);return;}
  const replacementProposal=currentReplacementIntent();
  if(replacementProposal&&!config.imageReplacementEnabled){notify('Replacement is being updated. Refresh Image before preparing this selection.',true);return;}
  if(replacementProposal&&!reviewedReplacement()){
    if(replacementReviewPending)return;
    const reviewEpoch=epoch;
    replacementReviewPending=true;update();
    try{
      if(!['gptimage','seedream55','seedream','seedreamlite','flash','gemini','gemini21','qwen3','krea3'].includes(imageEngine))
        throw Error('Choose Seedream, Nano Banana, Qwen or Krea for replacement references.');
      preserveReplacementRatio();
      const key=replacementDraftKey();
      const accepted=await imageReplacement.review({key,prompt:$('prompt').value,
        labels:referenceRoles(),references:[...references],intent:replacementProposal,autoSelect:true});
      if(accepted&&owner&&epoch===reviewEpoch){
        if(key!==replacementDraftKey())throw Error('The Image draft changed. Review the area again before generating.');
        notify('Selection saved. Press Generate to create the replacement.');
      }
    }catch(error){if(owner&&epoch===reviewEpoch)notify(error.message,true);}
    finally{if(epoch===reviewEpoch){replacementReviewPending=false;customerImagePricing?.reset();update();}}
    return;
  }
  if(usesReferenceGuidance()){
    const advisories=referenceRoleAdvisories(referenceRoles());
    if(advisories.length&&!confirm('Check these reference roles before spending credits:\n\n'+advisories.join('\n\n')+'\n\nGenerate anyway?'))return;
  }
  const previousNanoUnconfirmed=customerMode&&currentProvider()==='gemini'&&activeJobs.some(j=>j.status==='uncertain'&&jobProvider(j)==='gemini');
  // A fresh paid request is NEVER a retry of an unknown provider transaction.
  // Confirm this *before* consuming the customer's current price snapshot.
  if(previousNanoUnconfirmed&&!confirm('A previous Nano Banana Pro result could not be confirmed. Its credits remain reserved for review. This starts a NEW image and uses additional credits. No earlier request will be retried or cancelled. Continue?'))return;
  // The preview quote remains authoritative. If it is still being prepared,
  // one explicit Generate click immediately waits for/reuses that exact quote
  // and submits once. No additional click or speculative customer price.
  const priceEpoch=epoch;
  let feedback=null;
  const newFeedback=()=>{
    const s=structuredClone(settings()),p=currentProvider(),count=Math.max(1,Math.min(imageProcessing==='batch'?20:4,Number($('image-count').value)||1));
    const parts=String(s.aspectRatio||'').split(':').map(Number);
    const inputRatio=imageEngine==='soulpro'||isReinterpret()?sourceWidth/sourceHeight:imageInputReferences()[0]?.width/imageInputReferences()[0]?.height;
    const ratio=parts.length===2&&parts.every(n=>n>0)?parts[0]/parts[1]:inputRatio>0?inputRatio:16/9;
    return beginImageFeedback(p==='fal'&&!['flash','kling','krea3'].includes(s.engine)?1:count,s,ratio,{current:()=>owner&&epoch===priceEpoch&&tool==='image'});
  };
  const snapshot=customerMode?imageCreditQuoteSnapshot():null;
  const displayedStillPrice=snapshot?.provider==='higgsfield'?customerImagePricing.current():null;
  let customerPriced=customerMode?customerImagePricing?.consume(snapshot?.key):null;
  if(customerMode&&!customerPriced){
    if(!customerGenerationReady||!snapshot?.key||!customerImageProviderReady())return;
    feedback=newFeedback();
    customerPriceIntentPending=true;update();
    try{
      const refreshedPrice=await feedback.waitForPreparation(customerImagePricing.readyForClick(snapshot.key));
      feedback.check();
      if(!owner||epoch!==priceEpoch){feedback.finish();return;}
      if(displayedStillPrice?.status==='ready'&&displayedStillPrice.key===snapshot.key&&refreshedPrice.credits!==displayedStillPrice.credits){
        feedback.finish();
        customerPriceIntentPending=false;update();
        notify('The price is now '+refreshedPrice.credits.toLocaleString()+' credits. Press Generate to use the updated total.');
        return;
      }
      customerPriced=customerImagePricing.consume(snapshot.key);
      if(!customerPriced)throw new Error('The live image price expired. Nothing was charged.');
      $('generate').dataset.credits=(customerPriced.kind==='server-estimate'?'~':'')+
        customerPriced.credits.toLocaleString()+' credits';
    }catch(error){
      if(feedback.cancelled)error=feedback.cancellationError();
      feedback.finish();
      if(!owner||epoch!==priceEpoch)return;
      customerPriceIntentPending=false;
      if(isPreSubmitCancelled(error)){notify(error.message);update();return;}
      if(owner&&error.code==='PV_LAB_CREDITS_REQUIRED'&&!error.creditPurchaseOpened)void pricingOverlay.open({oneTime:true});
      if(owner&&error.code!=='PV_LAB_CREDITS_REQUIRED')notify('Image price could not be confirmed. '+error.message,true);
      update();return;
    }
  }
  if(customerMode&&Number.isSafeInteger(customerPriced?.credits)&&customerPriced.credits>customerCreditBalance){
    feedback?.finish();
    customerPriceIntentPending=false;
    clearImageComposerNotice();
    void pricingOverlay.open({oneTime:true});
    update();return;
  }
  const sessionEpoch=epoch,provider=currentProvider();
  let selected=structuredClone(settings());
  const disableAutoMoodReferences=shouldOmitAutomaticMoodReferencesForInspiration(inspirationMoodId,selected.moodId);
  const requested=Math.max(1,Math.min(imageProcessing==='batch'?20:4,Number($('image-count').value)||1));
  const selectedPose=poseMapSourceId,selectedBase=file,selectedSourceId=sourceId;
  const sourceMode=imageEngine==='soulpro'||isReinterpret();
  const chosen=sourceMode?(selectedBase?[{file:selectedBase,id:selectedSourceId,width:sourceWidth,height:sourceHeight}]:[]):imageEngine==='soul'?[]:imageInputReferences().map(ref=>({file:ref.file,id:ref.id,width:ref.width,height:ref.height,ref}));
  const ownerStill=window.__PV_LAB_NATIVE__!==1&&ownerAccount&&selected.soulProModel==='soul2'&&provider==='higgsfield';
  const fastEligible=!customerMode&&requested===1&&(['seedream','seedream55'].includes(selected.engine)&&provider==='spicy'||ownerStill);
  const requestKey=fastEligible?currentImageSubmissionKey(selected,requested):'';
  const checkSession=()=>{if(!owner||epoch!==sessionEpoch)throw new Error('Session changed. No further requests submitted.');};
  const check=()=>{checkSession();feedback?.check();};
  let dispatched=false,detached=false,fastTicket=null;
  const record=job=>{
    if(!job)return;
    checkSession();dispatched=false;
    if(moodDiscoveryOpen)setMoodDiscoveryOpen(false);
    // The real server queue replaces the local preparation reservation only
    // when the provider-bound job has been acknowledged.
    if(fastTicket){fastImageHandoff.release(fastTicket);fastTicket=null;}
    feedback?.accept(job);
    if(activeStates.has(job.status))setActive(job);
    surfaceHistoryJob(job);refreshHistorySoon();
    if(detached)update();
  };
  const send=async(path,body,detail='Waiting for the provider to confirm.')=>{
    check();
    feedback?.dispatch(path==='/api/gemini/jobs'?body.count||1:1);
    dispatched=true;
    const timeoutMs=path.startsWith('/api/fal/')||path==='/api/higgsfield/generate'?150000:undefined;
    return api(path,{method:'POST',body,timeoutMs});
  };
  customerPriceIntentPending=false;
  imageSubmissionPending=true;imageSubmissionStage='Preparing…';update();
  let submitted=0;
  try{
    if(provider==='spicy'&&!config.enabled){connection();return;}
    if(['flash','kling','krea3'].includes(selected.engine)&&chosen.length>(selected.engine==='flash'?10:selected.engine==='krea3'?4:1))throw new Error(selected.engine==='kling'?'Kling V3 accepts one base image. Remove extra references or choose Flash.':selected.engine==='krea3'?'Krea 3 accepts up to four photographs. Remove extra references.':'Flash accepts up to 10 references.');
    if(provider==='gemini'&&!config.geminiEnabled)throw new Error('Gemini API is not connected.');
    if(provider==='fal'&&!config.falEnabled)throw new Error('FAL API is not connected.');
    if(provider==='higgsfield'&&!config.higgsfieldEnabled)throw new Error('Higgsfield API is not connected.');
    if(provider==='spicy'){
      const used=activeJobs.filter(j=>slotStates.has(j.status)&&j.settings?.type==='image'&&jobProvider(j)==='spicy').length+fastImageHandoff.slots('spicy');
      if(requested>Math.max(0,limitFor('image')-used))throw new Error('Not enough available image slots for this batch.');
    }
    if(provider==='higgsfield'){
      const used=activeJobs.filter(j=>slotStates.has(j.status)&&jobProvider(j)==='higgsfield').length+fastImageHandoff.slots('higgsfield');
      if(requested>Math.max(0,2-used))throw new Error('PV Still has two image slots. Choose fewer images or wait for the current requests.');
    }
    const modelInputError=modelImageInputIssue(selected.engine,chosen,{count:requested,processing:selected.processing});
    if(modelInputError)throw new Error(modelInputError);
    const ratioParts=String(selected.aspectRatio||'').split(':').map(Number);
    const inputRatio=sourceMode?sourceWidth/sourceHeight:chosen[0]?.ref?.width/chosen[0]?.ref?.height;
    const ratio=ratioParts.length===2&&ratioParts.every(n=>n>0)?ratioParts[0]/ratioParts[1]:inputRatio>0?inputRatio:16/9;
    if(!feedback)feedback=beginImageFeedback(provider==='fal'&&!['flash','kling','krea3'].includes(selected.engine)?1:requested,selected,ratio,{current:()=>owner&&epoch===sessionEpoch&&tool==='image'});
    check();
    if(fastEligible){
      fastTicket=fastImageHandoff.reserve(requestKey,provider,requested);
      if(!fastTicket)throw new Error('Please wait a moment before generating another variation.');
      detached=true;feedback.detachButton();
      // Each deliberate click owns a frozen request and a separate slot.
      // A matching draft becomes available after the double-click cooldown,
      // even if uploads or provider acknowledgement are still pending.
      imageSubmissionPending=false;imageSubmissionStage='Sending…';update();
      setTimeout(()=>{if(owner&&epoch===sessionEpoch)update();},IMAGE_SUBMIT_COOLDOWN_MS);
    }
    // Upload up to three original references at once, retaining snapshot order
    // and successful IDs for reuse. No paid call starts before every upload succeeds.
    const originals=new Array(chosen.length),missing=chosen.filter(item=>!item.id).length;
    let cursor=0,uploaded=0,uploadError=null;
    if(missing)feedback.phase('Uploading references','0 / '+missing);
    const uploadNext=async()=>{
      while(!uploadError&&cursor<chosen.length){
        const index=cursor++,item=chosen[index];
        try{
          check();const id=item.id||await uploadAsset(item.file);check();originals[index]={id,file:item.file,width:item.width,height:item.height};
          if(item.ref&&references.includes(item.ref))item.ref.id=id;
          if(sourceMode&&file===selectedBase)sourceId=id;
          if(!item.id){uploaded++;feedback.phase('Uploading references',uploaded+' / '+missing);}
        }catch(error){uploadError=error;}
      }
    };
    await Promise.all(Array.from({length:Math.min(3,chosen.length)},uploadNext));
    if(uploadError)throw uploadError;
    check();
    const curated=disableAutoMoodReferences
      ?{settings:selected,references:[]}
      :await moodReferences.prepare(selected,{sessionKey:sessionEpoch,check});
    selected=curated.settings;originals.push(...curated.references);
    let inputs={sourceId:sourceMode?originals[0]?.id||null:null,lastSourceId:null,referenceSourceIds:sourceMode?[]:originals.map(r=>r.id)};
    if(selected.engine==='kling'){
      for(let i=0;i<requested;i++){
        const data=await send('/api/image-models/generate',{...inputs,settings:selected});
        if(!data.job)throw new Error('No generation record returned. Check History before retrying.');
        record(data.job);submitted++;
        if(data.job.error)throw new Error(data.job.error);
      }
    }else if(provider==='higgsfield'){
      // Price checking does not submit a paid job. Keep the compose settings frozen in this quote.
      if(!customerMode)feedback.phase('Checking live price','No image has been generated or charged.');
      const cached=customerPriced?.kind==='bound'&&customerPriced.provider==='higgsfield'&&customerPriced.count===requested?customerPriced.quotes:null;
      if(customerMode&&!cached)throw new Error('The PV Still price changed. Check the updated total and try again.');
      const quotes=cached?[...cached]:[];
      if(!cached)for(let i=0;i<requested;i++){
        check();quotes.push(await api('/api/higgsfield/quote',{method:'POST',body:{...inputs,settings:selected}}));
      }
      check();
      if(quotes.length!==requested||new Set(quotes.map(q=>q?.id)).size!==requested)
        throw new Error('PV Still did not return independent prices for every image. Nothing submitted.');
      for(const q of quotes){
        if(!q?.id||q.provider!=='Higgsfield'||q.settings?.provider!=='higgsfield'||(q.settings.characterId||'')!==(selected.characterId||'')||q.sourceId!==inputs.sourceId||!soulNightFlashQuoteMatches(selected,q.settings)||!Number.isFinite(q.estimatedUsd)||q.estimatedUsd<=0||!Number.isFinite(q.expiresAt)||q.expiresAt<=Date.now())throw new Error('The PV Still price does not match your selected photo or character. Nothing submitted.');
        if(customerMode&&(!Number.isSafeInteger(q.creditCost)||q.creditCost<1))throw new Error('No verified credit price was returned for PV Still. Nothing submitted.');
      }
      if(customerMode){
        // Generate authorizes only the individually bound quotes behind its displayed batch total.
        const total=quotes.reduce((sum,q)=>sum+q.creditCost,0);
        if(total!==customerPriced.credits)throw new Error('The PV Still total changed. Check the updated price and try again.');
        check();
        if(quotes.some(q=>q.expiresAt<=Date.now()))throw new Error('The PV Still price expired. Nothing submitted.');
        for(const q of quotes){
          check();
          if(q.expiresAt<=Date.now())throw new Error('The PV Still price expired. No further images submitted.');
          feedback.dispatch();
          dispatched=true;
          const job=await submitQuotedGeneration(q,sessionEpoch,job=>feedback.accept(job));
          dispatched=false;submitted++;
          if(['failed','uncertain','resolved'].includes(job.status))return;
        }
        return;
      }else if(ownerAccount){
        for(const q of quotes){
          check();
          if(Date.now()>=q.expiresAt)throw new Error('Quote expired. Nothing further submitted.');
          const data=await send('/api/higgsfield/generate',{quoteId:q.id,confirm:true});
          if(!data.job)throw new Error('No generation record returned. Check History before retrying.');
          record(data.job);submitted++;
          if(['failed','uncertain','resolved'].includes(data.job.status)){
            notify(data.job.error||'Request needs review in History.',true);return;
          }
        }
      }else{
        // Keep explicit review for older sessions without an owner or customer role.
        const q=quotes[0];
        const totalUsd=quotes.reduce((sum,quote)=>sum+quote.estimatedUsd,0);
        feedback.finish();feedback=null;
        currentQuote=quotes.length===1?q:{...q,imageQuotes:quotes,expiresAt:Math.min(...quotes.map(quote=>quote.expiresAt))};
        $('quote-settings').textContent='PV Still / '+(q.settings.characterName||'No character selected')+' / '+q.settings.resolution.toUpperCase()+' / '+q.settings.aspectRatio+' / '+(q.sourceId?'Base photo':'Text to image');
        $('confirm-generation').textContent='Confirm & generate';
        $('quote-price').textContent=money(totalUsd);
        $('quote-limit').textContent='Live estimate for '+quotes.length+' image'+(quotes.length===1?'':'s')+': '+money(totalUsd)+' USD.';
        $('quote-expiry').textContent='Valid until '+new Date(currentQuote.expiresAt).toLocaleTimeString()+'. '+quotes.length+' image'+(quotes.length===1?'':'s')+'. No generation or charge yet.';
        $('quote-notice').textContent=q.settings.characterName?'Selected character: '+q.settings.characterName+'.':'';$('confirm-generation').disabled=false;$('quote-dialog').showModal();
        return;
      }
    }else if(provider==='fal'){
      const path=selected.engine==='krea3'?'/api/fal/krea-3':selected.engine==='soul'&&selected.trainer==='krea2'?'/api/fal/krea':selected.engine==='soulpro'?'/api/fal/soul-pro':'/api/fal/controlled-pose';
      for(let i=0;i<(selected.engine==='krea3'?requested:1);i++){
        const data=await send(path,{...inputs,settings:selected,...(selected.engine==='fal'?{poseMapSourceId:selectedPose}:{})});
        if(!data.job)throw new Error('No generation record returned. Check History before retrying.');
        record(data.job);submitted++;if(data.job.error)throw new Error(data.job.error);
      }
    }else if(provider==='gemini'){
      const batch=selected.processing==='batch';
      for(let i=0;i<(batch?1:requested);i++){
        const data=await send('/api/gemini/jobs',{...inputs,count:batch?requested:1,settings:selected,confirmNewCharge:previousNanoUnconfirmed});
        if(!data.jobs?.length)throw new Error('No generation record returned. Check History before retrying.');
        for(const job of data.jobs){record(job);submitted++;}
        if(data.jobs.some(job=>['failed','uncertain','resolved'].includes(job.status)))break;
      }
    }else{
      const bound=customerPriced?.kind==='bound'&&customerPriced.provider==='spicy'&&customerPriced.count===requested?customerPriced:null;
      if(bound){
        if(JSON.stringify(bound.inputs.referenceSourceIds)!==JSON.stringify(inputs.referenceSourceIds)||
           (bound.inputs.sourceId||null)!==(inputs.sourceId||null))
          throw new Error('References changed after the price check. Nothing submitted.');
        inputs=bound.inputs;
      }else inputs=await prepareQuoteInputs(inputs,{originals,engine:selected.engine,detached,checkCurrent:check,onProgress:(...args)=>feedback.phase(...args)});
      if(!inputs)return;
      const batchSeedream=['gptimage','seedream55','seedream','flash'].includes(selected.engine)&&requested>1;
      const refCount=inputs.referenceSourceIds?.length||0;
      const pricingTitle=refCount?'Preparing provider files':'Checking price';
      const priceDetail=refCount?refCount+' references · '+requested+' price'+(requested===1?'':'s')+' · no paid generation yet':requested+' live price'+(requested===1?'':'s')+' · no paid generation yet';
      feedback.phase(pricingTitle,priceDetail);
      let pricingTimer=null;const pricingStarted=Date.now();
      const quotes=[];
      try{
        if(bound)quotes.push(...bound.quotes);
        else{
        pricingTimer=setInterval(()=>feedback?.phase(pricingTitle,priceDetail+' · '+Math.floor((Date.now()-pricingStarted)/1000)+'s'),2500);
        if(batchSeedream){
          // A single request stages the reference bytes once and returns independently
          // bound prices for each image. The provider still receives unique paid jobs.
          const priced=await api('/api/quotes',{method:'POST',body:{...inputs,settings:selected,count:requested}});
          if(!Array.isArray(priced?.quotes)||priced.quotes.length!==requested)throw new Error('Seedream did not return the complete set of independent prices. Nothing submitted.');
          quotes.push(...priced.quotes);
        }else{
          for(let i=0;i<requested;i++){
            check();const q=await api('/api/quotes',{method:'POST',body:{...inputs,settings:selected}});
            quotes.push(q);
          }
        }
        }
      }finally{clearInterval(pricingTimer);}
      check();
      if(new Set(quotes.map(q=>q?.id)).size!==quotes.length)throw new Error('Price identifiers were duplicated. Nothing submitted.');
      for(const q of quotes){
        if(!q||q.settings?.type!=='image'||q.settings.mode!==selected.mode||selected.engine==='soul'&&(q.settings.engine!=='soul'||q.settings.characterId!==selected.characterId||q.settings.preset!==selected.preset)||!Number.isFinite(q.maxUsd)||q.maxUsd<0)
          throw new Error('Unexpected image quote. No images submitted.');
      }
      for(let i=0;i<quotes.length;i++){
        const q=quotes[i];
        check();if(!Number.isFinite(q.expiresAt)||Date.now()>=q.expiresAt)throw new Error('Quote expired. Nothing further submitted.');
        const data=await send('/api/jobs',{quoteId:q.id,confirm:true},'Sending image '+(i+1)+' of '+quotes.length+' to the provider.');
        if(!data.job)throw new Error('No generation record returned. Check History before retrying.');
        record(data.job);submitted++;
        if(['failed','uncertain','resolved'].includes(data.job.status)){notify(data.job.error||'Request needs review in History.',true);return;}
      }
    }
    checkSession();notify('');
  }catch(e){if(owner&&epoch===sessionEpoch){
    if(!dispatched&&feedback?.cancelled)e=feedback.cancellationError();
    if(isPreSubmitCancelled(e)){
      feedback?.finish();
      notify(e.message);
    }else if(e.code==='PV_LAB_CREDITS_REQUIRED'){
      // A definitive wallet rejection did not submit this image. Leave only
      // the purchase window, without inventing a failed/uncertain History job.
      feedback?.finish();clearImageComposerNotice();
      if(!e.creditPurchaseOpened)void pricingOverlay.open({oneTime:true});
    }else{
      const interrupted=e.name==='AbortError'||e.name==='TypeError';
      const message=interrupted
        ?dispatched?'Connection interrupted after submission. Check History for the result before generating again.'
          :'Connection interrupted during preparation. No further generation was submitted.'
        :e.message;
      feedback?.fail(new Error(message),dispatched);
      notify((submitted?submitted+' request(s) recorded. ':'')+message,true);
      if(dispatched){
        refreshHistorySoon();
        if(customerMode)void wallet.refresh();
      }
    }
  }}
  finally{
    feedback?.finish();
    if(fastTicket)fastImageHandoff.release(fastTicket);
    if(epoch===sessionEpoch){
      // Detached calls must not reset the input lock of a newer non-detached
      // submission that may be using the same editor.
      if(!detached){imageSubmissionPending=false;imageSubmissionStage='Sending…';}
      update();
    }
  }
}







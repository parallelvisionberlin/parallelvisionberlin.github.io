import {recoverMoodRead,moodJobStore} from './mood-job-recovery.js?v=20261127-recovery1';
import {isMoodNetworkError,readMoodResource} from './mood-network.js';
import {openLabSignIn} from './auth-google.js?v=20261117-pv-google1';
import {loadLabAccount} from './native-account.js?v=20261012-unified-header1&studioAuth=20261015-1';
import {createSessionRequest} from './session-request.js?v=20260927-auth1&studioAuth=20261015-1';
import {prepareMoodPrompt} from './moods.js?hkRealPhotos=20261018v2&filmOptics=2&app=5&raveNight=4&syntheticBudget=1&hongKongRefs=4&dreamcore=7&syntheticRefs=1&raveIdentity=1&filmRevision=4&hkContinuity=4&hkScene=5&hkCinematography=1&midnightFlashV2=1&moodLock=20261014-mood-consistency1&dreamBlur=20261015v1&filmCapture=20261016-preserve1&hkPhoto=20261018v1&hkVariants=20261018-real1&hkRestore=20261018v1&hkFidelity=20261018v2&hkAtmosphere=20261019v1&hkCanon=20261020v1&hkImage3=20261020v1&hkLight=20261021v10&fisheye=20261020v1&hkRefs=20261023two1&dreamBlurBase=20261024v1&fisheyeY2K=20261024v1&eightiesTape=20261024v3&hyperPopMaterial=20261024v1&hkCinema=20261025v1&dreamBlurExposure=20261102v2&softPastelV2=20261111a&fallenAngel=20261112a&cinema90s=20261205v2';
import {createMoodReferenceLoader,moodReferencePlan} from './mood-references.js?hkRealPhotos=20261018v2&dreamBlurBudget=20261016v1&v=20261013-compact-map2&raveIdentity=1&filmRevision=4&hkContinuity=4&hkScene=5&hkCinematography=1&midnightFlashV2=1&refMode=20261014-contextual-reference1&moodLock=20261014-mood-consistency1&dreamBlur=20261015v1&internalReference=20261016v2&dreamBlurNotes=20261018v1&refOnlyDreamBlurFix=20261018v1&hkPhoto=20261018v1&hkVariants=20261018-real1&hkRestore=20261018v1&fisheye=20261020v1&hkRefs=20261023two1&fisheyeY2K=20261024v1&hyperPopMaterial=20261024v1&eightiesStyle=20261024v1&dreamBlurExposure=20261102v2&fallenAngel=20261112a&moodNetwork=1&cinema90s=20261205v2';
import {normalizeReferenceLabel} from './reference-guidance.js?dreamBlurBudget=20261016v1&v=20261013-compact-map2&dreamcore=7&syntheticRefs=1&raveIdentity=1&refMode=20261014-contextual-reference1&refOnlyDreamBlurFix=20261018v1&fisheye=20261020v1&hkRefs=20261023two1&hkCinema=20261025v1&fallenAngel=20261112a';
import {imageDimensions,seedreamWorkingCopy,providerWorkingCopy,PROVIDER_IMAGE_LIMIT} from './image-tools.js?v=20261011-reference-prewarm1';
import {pricedBoundQuotes,imageAutoRatio} from './image-credit-preview.js?v=20261010-customer-credits1&imageRatio=20261016-inherit1';

// Reuse the authenticated Worker, original uploads, Mood recipes and bound quotes.
// Browsing is public. Neither preparing a price nor selecting a photo submits a job.
export function createAppMoodGeneration(){
  let account=null,loading=null,revision=0,sourceSession=null,sourceUploads=new WeakMap();
  let storage;try{storage=globalThis.sessionStorage;}catch{}
  const pending=moodJobStore(storage);
  const request=createSessionRequest({baseUrl:'https://parallel-vision-lab.parallelvision.workers.dev',getSession:()=>account?.session});
  async function identity(){
    if(account)return account;
    if(!loading)loading=loadLabAccount().then(value=>{account=value;return value;}).finally(()=>{loading=null;});
    return loading;
  }
  async function api(path,{body,blob=false,timeoutMs,...options}={},assertCurrent){
    const headers={...options.headers};
    if(body!==undefined&&!(body instanceof Blob)){headers['Content-Type']='application/json';body=JSON.stringify(body);}
    const response=await request(path,{...options,headers,body,cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(timeoutMs??(path==='/api/quotes'||path==='/api/jobs'?150000:65000))},assertCurrent);
    if(!response.ok){const data=await response.json().catch(()=>({}));const error=Error(data.error||'Request failed. Please try again.');error.status=response.status;throw error;}
    return blob?response.blob():response.json();
  }
  async function findSubmitted(quoteId,check=()=>{}){
    // An accepted POST can outlive its lost response. Search the exact saved
    // quote using authenticated reads, including when it has since expired.
    for(let attempt=0;attempt<6;attempt++){
      const response=await recoverMoodRead(()=>api('/api/jobs?quoteId='+encodeURIComponent(quoteId)),{check});
      if(response?.job?.id)return response;
      if(attempt<5)await new Promise(resolve=>setTimeout(resolve,2000));
      check();
    }
    throw Error('Submission could not be confirmed. Check Image History before trying again. No second generation was sent.');
  }
  async function resolveSaved(record,userId,check=()=>{}){
    const response=record.jobId?await recoverMoodRead(()=>api('/api/jobs/'+encodeURIComponent(record.jobId)),{check}):await findSubmitted(record.quoteId,check);
    pending.set(userId,record.moodId,{...record,jobId:response.job.id});
    return response;
  }
  async function upload(file){
    // Allow larger mobile uploads enough time at roughly 64 KiB/s, up to six minutes.
    const timeoutMs=Math.min(360000,65000+Math.ceil(file.size/65536)*1000);
    try{
      return await api('/api/uploads',{method:'POST',timeoutMs,headers:{'Content-Type':file.type,'X-Filename':encodeURIComponent(file.name||'source.png')},body:file});
    }catch(error){
      if(!isMoodNetworkError(error))throw error;
      throw new Error('Image upload was interrupted. Your photo is still selected. Press Generate to try again.',{cause:error});
    }
  }
  const moodReferences=createMoodReferenceLoader({upload});
  // An unchanged photograph is uploaded once per authenticated session, even
  // if its direction is edited several times before final confirmation.
  function uploadSourceOnce(file,sessionId){
    if(sourceSession!==sessionId){sourceSession=sessionId;sourceUploads=new WeakMap();}
    let pending=sourceUploads.get(file);
    if(!pending){
      pending=upload(file);
      sourceUploads.set(file,pending);
      pending.catch(()=>{if(sourceUploads.get(file)===pending)sourceUploads.delete(file);});
    }
    return pending;
  }
  return {
    // Read-only status and result routes. The quote's submit() remains the sole
    // paid action; polling and fetching assets never create another job.
    async accountState(){
      const user=await identity();
      if(!user.isSignedIn)return null;
      const sessionId=user.session.id;
      const state=await api('/api/session');
      if(!account?.isSignedIn||account.session?.id!==sessionId)return null;
      return state;
    },
    async trackMoodOffer(event){
      const user=await identity();
      if(!user.isSignedIn)return null;
      return api('/api/customer/mood-offer-event',{method:'POST',body:{event}});
    },
    async pendingMood(moodId){const user=await identity();return user.isSignedIn?pending.get(user.user.id,moodId):null;},
    async recoverPending(record){
      const user=await identity();
      if(!user.isSignedIn||pending.get(user.user.id,record.moodId)?.quoteId!==record.quoteId)throw Error('Session changed. Open Image History.');
      const check=()=>{if(!account?.isSignedIn||account.user.id!==user.user.id)throw Error('Session changed. Open Image History.');};
      return resolveSaved(record,user.user.id,check);
    },
    async finishPending(moodId,jobId){const user=await identity();if(!user.isSignedIn)return;const record=pending.get(user.user.id,moodId);if(record?.jobId===jobId)pending.clear(user.user.id,moodId,record.quoteId);},
    jobStatus(id){return api('/api/jobs/'+encodeURIComponent(id));},
    outputBlob(id){return api('/api/assets/'+encodeURIComponent(id),{blob:true});},
    previewBlob(id){return api('/api/jobs/'+encodeURIComponent(id)+'/preview',{blob:true});},
    cancel(){revision++;},
    async onAccountChange(listener){return (await identity()).addListener(listener);},
    async signIn(){const user=await identity();if(!user.isSignedIn)openLabSignIn(user);return user.isSignedIn;},
    async prepare(file,mood,direction,moodVariant='original'){
      const preparationStarted=performance.now();
      const stamp=++revision,user=await identity();
      if(!user.isSignedIn){const error=Error('Sign in to generate. Your photograph stays here.');error.code='SIGN_IN';throw error;}
      const sessionId=user.session.id;
      const check=()=>{if(stamp!==revision||!account?.isSignedIn||account.session?.id!==sessionId)throw Error('The photograph or session changed. Please try again.');};
      // Image metadata and authenticated session validation can happen together.
      const [session,dimensions]=await Promise.all([
        readMoodResource(()=>api('/api/session',{},check),'Could not connect to your account. Check your connection and try again.'),
        file?imageDimensions(file):Promise.resolve(null)
      ]);check();
      if(session.customer&&!session.generationReady){
        // Respect production rollout, payment and account-review restrictions.
        // Surface the actual reason rather than suggesting a broken Mood/model.
        let code='GENERATION_UNAVAILABLE';
        let message='Image generation is not available for this account right now. No credits were spent.';
        if(session.accountClosed){
          code='ACCOUNT_CLOSED';message='This PV LAB account is closed. Image generation is unavailable.';
        }else if(session.billingReview){
          code='BILLING_REVIEW';message='Generation is paused while billing is under review. Contact support for help.';
        }else if(session.trialGenerationPaused&&session.billingReady){
          code='TRIAL_PAUSED';message='Choose a credit pack to continue creating. Your existing balance and saved work are kept.';
        }else if(session.promotionReview){
          code='ACCOUNT_REVIEW';message='Free generation is unavailable for this account. Contact PV LAB support for an account review.';
        }
        const error=new Error(message);error.code=code;throw error;
      }
      // Avoid photo uploads or quote/provider work for zero-credit accounts.
      if(session.customer&&session.balanceCredits===0){
        const error=Error('Start with 300 credits for €3. Your photo and Mood stay here.');
        error.code='INSUFFICIENT_CREDITS';throw error;
      }
      if(!session.config?.enabled)throw Error('Image generation is currently unavailable.');
      if(!file&&!direction.trim())throw Error('Add a photograph or describe what you want to create.');
      check();
      if(dimensions&&(Math.min(dimensions.width,dimensions.height)<240||Math.max(dimensions.width,dimensions.height)>8000||Math.max(dimensions.width/dimensions.height,dimensions.height/dimensions.width)>8))throw Error('Choose a photograph between 240 and 8,000 pixels per side.');
      const recipe=prepareMoodPrompt(direction,mood.id,mood.defaultIntensity||70,{engine:'seedream55',referenceCount:file?1:0,referenceMode:'base',moodVariant});
      if(recipe.error)throw Error(recipe.error);
      // Photobooth favors faster first results at 1K. Studio keeps its independent HD selector.
      const settings={type:'image',engine:'seedream55',processing:'normal',referenceMode:'base',mode:'image',prompt:recipe.prompt,...recipe.metadata,resolution:'1k',aspectRatio:imageAutoRatio({values:['16:9','9:16','1:1','4:3','3:4','3:2','2:3','21:9'],reference:dimensions}),outputFormat:'png',referenceRoles:file?[normalizeReferenceLabel({name:file.name,role:'base'})]:[]};
      moodReferencePlan(settings); // Validate the complete prompt before any source or Style upload.
      // Prepare the person's Base photo and any curated Mood Style images in parallel.
      // Quote is still requested only once all exact input IDs are validated.
      const prepareBase=async()=>{
        const original=file?await uploadSourceOnce(file,sessionId):null;check();
        let transfer=original?.id,copy=file;
        if(dimensions&&dimensions.width*dimensions.height>36000000){copy=await seedreamWorkingCopy(copy);check();}
        if(copy&&copy.size>PROVIDER_IMAGE_LIMIT){copy=await providerWorkingCopy(copy);check();}
        if(copy&&copy!==file){transfer=(await upload(copy)).id;check();}
        return {original,transfer};
      };
      const [{original,transfer},curated]=await Promise.all([
        prepareBase(),moodReferences.prepare(settings,{sessionKey:sessionId,check})
      ]);check();
      const styleIds=curated.references.map(ref=>ref.id);
      const quote=await api('/api/quotes',{method:'POST',body:{sourceId:null,lastSourceId:null,referenceSourceIds:[...(original?[original.id]:[]),...styleIds],transferSourceIds:[...(transfer?[transfer]:[]),...styleIds],settings:curated.settings}}).catch(error=>{
        if(!isMoodNetworkError(error))throw error;
        throw new Error('Could not confirm the price. Your photo is still selected. Press Generate to try again.',{cause:error});
      });check();
      if(!quote?.id||quote.settings?.engine!=='seedream55'||quote.settings?.moodId!==mood.id||quote.settings?.moodVariant!==recipe.metadata.moodVariant||!Number.isFinite(quote.expiresAt)||quote.expiresAt<=Date.now()||!Number.isFinite(quote.maxUsd))throw Error('Could not verify the generation price. Try again.');
      // Owner and customer see the exact same server-bound retail credit cost.
      // Owner testing is not a wallet charge; the label previews customer pricing.
      const imageCredits=pricedBoundQuotes(quote,1,'SpicyAPI').credits;
      if(session.customer&&Number.isSafeInteger(session.balanceCredits)&&imageCredits>session.balanceCredits){
        const error=Error('You have '+session.balanceCredits+' credits. This image costs '+imageCredits+'. Add credits to continue. Your remaining balance is saved.');
        error.code='INSUFFICIENT_CREDITS';
        throw error;
      }
      const label=imageCredits+' credits';
      let submitted=false;
      const preparationMs=Math.round(performance.now()-preparationStarted);
      return {label,creditCost:imageCredits,expiresAt:quote.expiresAt,handoff(){check();if(submitted)throw Error('This request was already sent. Check Image.');if(Date.now()>=quote.expiresAt)throw Error('Price expired. Check the price again.');return {userId:user.user.id,quote,sourceId:original?.id||null};},async submit(){
        check();if(submitted)throw Error('This request was already sent. Check Gallery.');
        if(Date.now()>=quote.expiresAt)throw Error('Price expired. Check the price again.');
        submitted=true;
        const submittedAt=performance.now();
        const prior=pending.get(user.user.id,mood.id);
        if(prior)return resolveSaved(prior,user.user.id,check);
        const record={quoteId:quote.id,moodId:mood.id,creditCost:imageCredits};
        pending.set(user.user.id,mood.id,record);
        let response;
        try{response=await api('/api/jobs',{method:'POST',body:{quoteId:quote.id,confirm:true}});}
        catch(error){
          if(!isMoodNetworkError(error)&&!(error instanceof SyntaxError)&&!(error.status>=500)&&![408,429].includes(error.status)){
            // Only a definitive client rejection proves no accepted job.
            if(error.status>=400&&error.status<500)pending.clear(user.user.id,mood.id,quote.id);
            throw error;
          }
          response=await findSubmitted(quote.id,check);
        }
        if(!response?.job?.id)response=await findSubmitted(quote.id,check);
        pending.set(user.user.id,mood.id,{...record,jobId:response.job.id});
        const jobId=response?.job?.id;
        // Metrics are non-billable and best effort; timing never delays the result.
        if(jobId)void api('/api/jobs/'+encodeURIComponent(jobId)+'/performance',{method:'POST',
          body:{clientPreparationMs:preparationMs,clientSubmitMs:Math.round(performance.now()-submittedAt)}
        }).catch(()=>{});
        return response;
      }};
    }
  };
}

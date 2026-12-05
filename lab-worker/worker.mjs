import {customerAssetReadable,protectCustomerGenerationResponse} from './private-conditioning-policy.mjs';
import {REFERENCE_REVIEW_POLICY,referenceUploadMetadata} from './reference-review-policy.mjs';
import {localCurrency} from './local-currency.mjs';
import {musicPublicRoute,musicAdminRoute,pruneMusicEvents,MUSIC_LINKS_VERSION} from './music-links.mjs';
import {refreshPartnerCostFx} from './partner-generation-costs.mjs';
import {reconcileProviderSettlements} from './provider-settlement.mjs';
import {agencyPublicRoute,agencyAdminRoute,processAgencyNotifications,pruneAgencyData} from './agency-enquiries.mjs';
import {filmFinishSettings,HONG_KONG_FILM_FINISH,EIGHTIES_100_FILM_FINISH,eightiesBaseFinish} from '../lab/film-finish.js';
import {checkCustomerPromptSafety} from './prompt-safety.mjs';
import {verifySpicyCallback,spicyWakeToken,equalWakeToken} from './spicy-webhook.mjs';
import {prepareFilmAsset,FILM_RENDER_REVISION} from './film-finish.mjs';
import {assertCustomerOpen,processAccountClosures} from './customer-lifecycle.mjs';
import {deleteClosedStudioIdentity,finishClosedStudioIdentity,processStudioIdentityDeletions} from './studio-identity-deletion.mjs';
import {processSignupWelcomeEmails} from './signup-welcome-email.mjs';
import {allowedLabParty} from './native-auth.mjs';
import {BROWSER_ORIGINS,LEGACY_ISSUER,STUDIO_ISSUER,originsForClerkSession} from './clerk-issuer-policy.mjs';
import {linkedStudioIdentity,migrationRoute} from './clerk-migration.mjs';
import {mcpOwner,imageCatalog,prepareImages,submitImages,statusImages,ownerIntentRoute,generationEnabled} from './mcp-generation.mjs';
import {prepareCharacterTransform,characterTransformPrompt,TRANSFORM_MAX_ESTIMATE_MICROS} from './higgsfield-video-transform.mjs';
import {magiParameters,prepareMagi,MAGI_VERSION} from './magi.mjs';
import {klingSpicyParameters,prepareKlingSpicyInput} from './kling-spicy.mjs';
import {ensureCustomer,isLabCustomer,customerSession,customerRoute,stripeWebhook,creditsForUsd,verifyClosureBilling} from './customer-billing.mjs';
import {recordMoodOfferEvent,pruneMoodOfferEvents} from './mood-offer-funnel.mjs';
import {canCustomerGenerate} from './customer-rollout.mjs';
import {quoteCustomerImageCredits} from './customer-image-pricing.mjs';
import {referralRoute} from './referrals.mjs';
import {partnerWorkspace,partnerDashboardRoute,ownerPartnerDashboardRoute,publicPartnerLink} from './partner-dashboard.mjs';
import {partnerVoucherRoute} from './partner-vouchers.mjs';
import {partnerPayoutRoute} from './partner-payouts.mjs';
import {labAdminRoute,voucherCustomerRoute,syncCustomerEmail,scheduledClerkBackfill} from './promotions.mjs';
import {ownerOperationsRoute,OWNER_OPERATIONS_VERSION} from './owner-operations.mjs';
import {recordLabTraffic,pruneLabTraffic} from './traffic.mjs';
import {pruneGenerationReviewAudit} from './generation-review.mjs';
import {fashionRoute,refreshFashionJob} from './fashion-tools.mjs';
import {precisionEditRoute} from './precision-edit.mjs';
import {normalizeImageReplacement,validateImageReplacement,imageReplacementRoute,replacementUploadContext,storeReplacementUpload} from './image-replacement.mjs';
import {IMAGE_PRICES,IMAGE_RATIOS,imageModelParameters,buildImageModelInput} from './image-models.mjs';
import {KREA3_EDIT,KREA3_TEXT,krea3Parameters,krea3EstimateMicros,krea3Input} from './krea3.mjs';
import {FLASH_TEXT,FLASH_EDIT,seedreamFlashParameters,seedreamFlashInput} from './seedream-flash.mjs';
import {GPT_IMAGE_TEXT,GPT_IMAGE_EDIT,gptImageParameters,gptImageInput} from './gpt-image.mjs';
import {QWEN3_TEXT,QWEN3_EDIT,Z_IMAGE_SPICY,experimentalImageParameters,buildExperimentalImageInput} from './experimental-image-models.mjs';
import {ensureGalleryDimensions} from './gallery-dimensions.mjs';
import {serveGalleryThumbnail,galleryThumbnailKey} from './gallery-thumbnails.mjs';
import {analyzeElementProfile,elementCategoryFromName} from './element-profiles.mjs';
import {libraryRoute,libraryJobs} from './asset-library.mjs';
import {higgsfieldRoute,refreshHiggsfield,SOUL2_PRICES,soul2Parameters} from './higgsfield.mjs';
import {publicSoulPresets} from './soul-presets.mjs';
import {KREA_MODEL,isKreaTrigger,kreaEstimateMicros,kreaInferenceInput} from './krea-soul.mjs';
import {reinterpretParameters,buildReinterpretInput} from './soul-reinterpret.mjs';
/* Parallel Vision Lab. Private owner-only workspace, no public media bucket.
   The hosted provider is opt-in; no provider key or moderation bypass in source. */
import {seedanceParameters, prepareSeedance, mediaLabels, REFERENCE_MIME, sniffReference} from './seedance.mjs';
import {seedanceExtendCostEstimate,SEEDANCE_EXTEND_ESTIMATE_VERSION} from '../lab/seedance-extend-cost.js';
import {seedanceVariantParameters,prepareSeedanceVariant} from './seedance-variants.mjs';
import {seedreamLiteParameters,seedreamLiteInput,SEEDREAM_LITE_TEXT,SEEDREAM_LITE_EDIT} from './seedream-lite.mjs';
import {creditsForJobUsd,isFixedTransformRetail,TRANSFORM_FIXED_RETAIL_VERSION,isFixedReferenceRetail,REFERENCE_FIXED_RETAIL_VERSION,isFixedSpicyVideoUpscaleRetail,SPICY_VIDEO_UPSCALE_RETAIL_VERSION} from './job-pricing.mjs';
import {settledProviderCostMicros} from './spicy-settlement-cost.mjs';
import {NANO21_MODEL,NANO21_STANDARD_MICROS,nano21Request,nano21ImagePart} from './nano-banana-21.mjs';
import {FAL_CONTROLLED_POSE,FAL_CONTROLLED_INPAINT,FAL_DWPOSE,controlledPoseParameters,controlledRepairParameters,controlledPoseRefs,controlledRepairRefs,controlledPoseEstimateMicros,controlledRepairEstimateMicros,buildControlledPoseInput,buildRepairInput,isBlockedFalInpaintingResult,falSubmit,falStatus,falResult,falAwait} from './fal-controlled-pose.mjs';
import {falVideoParameters,falVideoEstimateMicros,buildFalVideoInput} from './fal-video.mjs';
import {falUpscaleParameters,storedImageDimensions,setFalUpscaleDimensions,falUpscaleEstimateMicros,buildFalUpscaleInput} from './fal-upscale.mjs';
import {videoSourceUploadRoute,abandonVideoUpload,VIDEO_UPLOAD_PENDING} from './video-source-upload.mjs';
import {videoUpscaleParameters,inspectUpscaleMp4,inspectUpscaleVideoRanges,quotedVideoUpscale,videoUpscaleEstimateMicros,buildVideoUpscaleInput,VIDEO_UPSCALE_MAX_BYTES,SPICY_VIDEO_UPSCALE_MAX_BYTES,spicyVideoUpscaleBillable} from './video-upscale.mjs';
import {SOUL_PRO_MODELS,soulProParameters,soulProEstimateMicros,buildSoulProInput} from './soul-pro.mjs';
import {findFalRequest} from './fal-recovery.mjs';
import {falUploadImage} from './fal-storage.mjs';
import {REFERENCE_ROLES,normalizeReferenceLabel,supportsReferenceGuidance,compileImagePrompt,canUseReferenceGuidance,referenceGuidanceError,builtInMoodReferenceCount} from '../lab/reference-guidance.js';
import {BERLIN_RAVE_REFERENCES,BERLIN_RAVE_REFERENCE_VERSION} from './berlin-rave-references.mjs';
import {HONG_KONG_REFERENCES,HONG_KONG_REFERENCE_VERSION} from './hong-kong-references.mjs';
import {hongKongReferenceError,HONG_KONG_REFERENCE_MANIFEST} from '../lab/hong-kong-reference-policy.js';
import {DREAMCORE_REFERENCES,DREAMCORE_REFERENCE_VERSION} from './dreamcore-references.mjs';
import {SYNTHETIC_ROMANCE_REFERENCES,SYNTHETIC_ROMANCE_REFERENCE_VERSION} from './synthetic-romance-references.mjs';
import {moodBoardsRoute} from './moodboards.mjs';
import {moodCreatorRoute} from './mood-creator-service.mjs';
import {characterPreview as soulCharacterPreview,SOUL_TEXT_MODEL,readyReinterpretCharacter,listCharacters as listSoulCharacters,createDataset as createSoulDataset,createCharacter as createSoulCharacter,deleteCharacter as deleteSoulCharacter,resolveCharacter as resolveSoulCharacter,retryCharacter as retrySoulCharacter,publicDataset as publicSoulDataset,publicWeight as publicSoulWeight,readyCharacter as readySoulCharacter,weightUrl as soulWeightUrl,maintenance as soulMaintenance} from './soul.mjs';
export const VERSION='pv-lab-2026-12-05-editorial-reference-verification';
// Production redeploy sync: PV Soul frontend/backend.
const UPSCALER = 'spicyapi/image-upscaler-v1/upscale';
const CONCURRENCY = Object.freeze({image:10,video:3});
const ORIGINS = BROWSER_ORIGINS; // CORS preflight only; JWTs are checked against their issuer's own origin set.
const VENDOR = 'https://api.spicyapi.ai/api/v1';
const MODEL_IMAGE = 'alibaba/wan-3.0/image-to-video';
const MODEL_REFERENCE = 'alibaba/wan-3.0/reference-to-video';
const SEEDREAM55_TEXT='bytedance/seedream-5.5/text-to-image';
const SEEDREAM55_EDIT='bytedance/seedream-5.5/edit';
const SEEDREAM55_RATIOS=['1:1','4:3','3:4','16:9','9:16','3:2','2:3','21:9'];
const STILL_TEXT = 'bytedance/seedream-5.0-pro/text-to-image';
const STILL_EDIT = 'bytedance/seedream-5.0-pro/edit';
const GEMINI_MODEL = 'gemini-3-pro-image';
const GEMINI_API = 'https://generativelanguage.googleapis.com/v1beta';
const GEMINI_RATIOS = ['auto','1:1','2:3','3:2','3:4','4:3','4:5','5:4','9:16','16:9','21:9'];
const RATIOS = ['auto','1:1','4:3','3:4','16:9','9:16','3:2','2:3','4:5','5:4','21:9','9:21','2:1','1:2','3:1','1:3'];
const MODEL = MODEL_IMAGE; // Stable encryption context for existing stored provider keys.
const DOC = 'https://spicyapi.ai/models/wan-3-0';
import {imageGalleryHistoryQuery} from './image-gallery-history.mjs';
const RESOLUTIONS = new Set(['480p','720p','1080p']);
const SOUL_PRO_IDENTITY_PACK='__pv_soul_pro_nina__';
// No hard-coded provider price. A live, bound quote is required before each paid request.
function micros(value) {
  const text=String(value); if(!/^\d{1,6}(\.\d{1,6})?$/.test(text))fail(502,'Provider returned an invalid USD amount.');
  const [whole,fraction='']=text.split('.');return Number(whole)*1000000+Number(fraction.padEnd(6,'0'));
}
const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
const ACTIVE = new Set(['submitting','queued','running','saving','uncertain']);
const MAX_IMAGE = 20 * 1024 * 1024, MAX_VIDEO = 150 * 1024 * 1024, MAX_STORAGE = 20 * 1024 * 1024 * 1024;
const enc = new TextEncoder(), dec = new TextDecoder();
const jwksCache = new Map(); // Never reuse JWKS across independently owned Clerk issuers.
class HttpError extends Error { constructor(status,message) { super(message); this.status=status; } }
const fail = (status,message) => { throw new HttpError(status,message); };
const now = () => Date.now();
const json = (x,status=200) => new Response(JSON.stringify(x),{status,headers:{'Content-Type':'application/json'}});
const stmt = (env,sql,...p) => env.LAB_DB.prepare(sql).bind(...p);
const first = (env,sql,...p) => stmt(env,sql,...p).first();
const run = (env,sql,...p) => stmt(env,sql,...p).run();
const rows = async (env,sql,...p) => (await stmt(env,sql,...p).all()).results;
const uid = value => UUID.test(value || '') ? value : fail(400,'Invalid record identifier.');
const hfDeps = () => ({fail,now,body,first,run,rows,config,source,sources,signedInput,assembledPrompt,jobView,copyResult,safeVideoUrl,storedImageDimensions,isLabCustomer});
const soulDeps = () => ({fail,now,body,limitedBody,first,run,rows,uid,derived,base,unbase});
function unbase(s) { return Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(s.length/4)*4,'=')),c=>c.charCodeAt(0)); }
function base(b) { let s=''; for(const n of new Uint8Array(b))s+=String.fromCharCode(n); return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); }
async function limitedBody(request,max) {
  const length=Number(request.headers.get('content-length'));
  if(length>max)fail(413,'File or request is too large.');
  const reader=request.body?.getReader(); if(!reader)return new Uint8Array();
  const parts=[]; let total=0;
  while(true){ const {done,value}=await reader.read(); if(done)break; total+=value.byteLength;
    if(total>max){await reader.cancel();fail(413,'File or request is too large.');} parts.push(value); }
  const all=new Uint8Array(total);let offset=0;for(const part of parts){all.set(part,offset);offset+=part.length;}return all;
}
async function body(request) {
  if(!request.headers.get('content-type')?.startsWith('application/json'))fail(415,'Send JSON.');
  try{const value=JSON.parse(dec.decode(await limitedBody(request,32000)));if(!value||typeof value!=='object'||Array.isArray(value))fail(400,'Send a JSON object.');return value;}catch(e){if(e instanceof HttpError)throw e;fail(400,'Invalid JSON.');}
}
function decorate(response,origin) {
  const h=new Headers(response.headers);
  h.set('Cache-Control','no-store'); h.set('X-Content-Type-Options','nosniff');h.set('Referrer-Policy','no-referrer');h.set('X-Robots-Tag','noindex, nofollow, noarchive');
  h.set('Vary','Origin'); if(ORIGINS.has(origin)){h.set('Access-Control-Allow-Origin',origin);h.set('Access-Control-Expose-Headers','Content-Disposition, Content-Length, Content-Range, X-PV-Lab-Onboarding');}
  return new Response(response.body,{status:response.status,headers:h});
}
async function getJwks(issuer,refresh=false) {
  const cached=jwksCache.get(issuer);
  if(!refresh&&cached&&now()-cached.at<600000)return cached.keys;
  // issuer is an exact-match, trusted constant selected by originsForClerkSession.
  const r=await fetch(issuer+'/.well-known/jwks.json',{signal:AbortSignal.timeout(10000)});
  if(!r.ok)fail(503,'Sign-in verification is temporarily unavailable.');
  const data=await r.json();if(!Array.isArray(data.keys))fail(503,'Sign-in verification is temporarily unavailable.');
  jwksCache.set(issuer,{keys:data.keys,at:now()});return data.keys;
}
async function authenticate(request,env,{music=false}={}) {
  const header=request.headers.get('authorization') || '';
  if(!/^Bearer [A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(header) || header.length>10000)fail(401,'Sign in with your Parallel Vision owner account.');
  const token=header.slice(7), [a,b,c]=token.split('.');let h,p;
  try{h=JSON.parse(dec.decode(unbase(a)));p=JSON.parse(dec.decode(unbase(b)));}catch{fail(401,'Invalid sign-in token.');}
  const t=Math.floor(now()/1000),issuerOrigins=originsForClerkSession(p.iss,p.sub,env);
  const requestOrigin=request.headers.get('Origin')||'';
  // An old-issued token is never accepted from the new PV LAB origin, or vice versa.
  if(h.alg!=='RS256'||typeof h.kid!=='string'||!issuerOrigins||
    (requestOrigin&&!issuerOrigins.has(requestOrigin))||
    !/^user_[A-Za-z0-9]+$/.test(p.sub||'')||!allowedLabParty(p,request,issuerOrigins)||
    !Number.isFinite(p.exp)||p.exp<=t||!Number.isFinite(p.iat)||p.iat>t+5||
    (p.nbf!==undefined&&(!Number.isFinite(p.nbf)||p.nbf>t+5)))fail(401,'Sign-in expired or invalid. Please sign in again.');
  let key=(await getJwks(p.iss)).find(k=>k.kid===h.kid&&k.kty==='RSA');
  if(!key)key=(await getJwks(p.iss,true)).find(k=>k.kid===h.kid&&k.kty==='RSA');
  if(!key)fail(401,'Unknown sign-in key.');
  let valid=false;
  try{const k=await crypto.subtle.importKey('jwk',key,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);valid=await crypto.subtle.verify('RSASSA-PKCS1-v1_5',k,unbase(c),enc.encode(a+'.'+b));}catch{}
  if(!valid)fail(401,'Invalid sign-in signature.');
  if(music&&p.iss!==LEGACY_ISSUER)fail(403,'Use your Parallel Vision account for Smart Links.');
  // Two independently verified Clerk subjects are never matched by email.
  if(p.iss===STUDIO_ISSUER){
    const link=await linkedStudioIdentity(env,p.sub);
    if(!link)return {id:null,kind:null,issuer:p.iss,subject:p.sub};
    if(link.kind==='owner'){
      // Re-check Nina's owner role after the original user linked accounts.
      const active=await env.OWNER_DB.prepare(
        "SELECT id FROM users WHERE id=? AND auth_provider='clerk' AND role='owner' LIMIT 1"
      ).bind(link.canonical_id).first();
      if(!active)fail(403,'Owner access has been revoked.');
    }else if(link.kind==='customer'){
      if(!await isLabCustomer(env,link.canonical_id)){
        // Repair only a genuine freshly created V2 account whose link insert
        // succeeded before the welcome-wallet insert was interrupted.
        if(link.canonical_id!=='user_PvLabV2'+p.sub.slice(5))
          fail(403,'Linked customer account is unavailable.');
        await ensureCustomer(env,link.canonical_id);
      }
    }else fail(403,'Unrecognized PV Lab account link.');
    return {id:link.canonical_id,kind:link.kind,issuer:p.iss,subject:p.sub};
  }
  // Preserve the old Nina owner identity and its existing billing/media namespace.
  const owner=await env.OWNER_DB.prepare(
    "SELECT id FROM users WHERE auth_provider='clerk' AND auth_subject=? AND role='owner' LIMIT 1"
  ).bind(p.sub).first();
  if(owner)return {id:owner.id,kind:'owner',issuer:p.iss,subject:p.sub};
  if(music&&p.iss===LEGACY_ISSUER)return {id:p.sub,kind:'music',issuer:p.iss,subject:p.sub};
  if(env.LAB_CUSTOMER_SIGNUPS_ENABLED!=='true')fail(403,'PV Lab registration is not enabled.');
  const id=await ensureCustomer(env,p.sub);
  return {id,kind:'customer',issuer:p.iss,subject:p.sub};
}
async function derived(env,label,algorithm,usages) {
  if(!env.LAB_SECRET || env.LAB_SECRET.length<40)fail(503,'Private storage is not configured.');
  const bytes=await crypto.subtle.digest('SHA-256',enc.encode(label+':'+env.LAB_SECRET));
  return crypto.subtle.importKey('raw',bytes,algorithm,false,usages);
}
async function encryptKey(env,key) {
  const k=await derived(env,'credential','AES-GCM',['encrypt']),iv=crypto.getRandomValues(new Uint8Array(12));
  const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(MODEL)},k,enc.encode(key));
  return base(iv)+'.'+base(cipher);
}
async function decryptKey(env,value) {
  const [iv,cipher]=value.split('.');const key=await derived(env,'credential','AES-GCM',['decrypt']);
  return dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:unbase(iv),additionalData:enc.encode(MODEL)},key,unbase(cipher)));
}
async function config(env,owner) {
  // Customer credit wallets, not an owner-style daily estimate budget, cap purchases.
  // Always use the isolated customer provider secret, even if a legacy settings row exists.
  if(await isLabCustomer(env,owner)){
    if(!canCustomerGenerate(env,owner))return null;
    return {owner_id:owner,encrypted_key:await encryptKey(env,env.LAB_CUSTOMER_SPICY_API_KEY),
      enabled:1,terms_confirmed:1,daily_limit_microusd:Number.MAX_SAFE_INTEGER,customer_no_daily_cap:true};
  }
  return first(env,'SELECT * FROM settings WHERE owner_id=?',owner);
}
function publicConfig(c,falEnabled=false) {return {concurrency:CONCURRENCY,gptImageEnabled:true,seedream55Enabled:true,imageReplacementEnabled:true,configured:!!c,enabled:!!(c?.enabled&&c?.terms_confirmed),dailyLimitUsd:c?.customer_no_daily_cap?null:(c?.daily_limit_microusd||10000000)/1000000,provider:'SpicyAPI',videoEngines:['wan','wanprime','h3','h3max','h3spicy','seedance','seedance15','seedance4k','kling3','magi2',...(falEnabled?['h3maxfal','omni']:[])],model:'Wan 3.0 / Wan Prime / MiniMax H3 / H3 Max / H3 Spicy / H3 Max Reference FAL / Gemini Omni Flash 1.1 / Seedance 2.5 / Kling 3.0 / MAGI-2 / Seedream 5.0 Pro / Image Upscaler',documentation:DOC,pricingNote:'SpicyAPI videos use a live bound quote. fal.ai video routes use the current published per-second estimate shown before confirmation. Provider billing remains authoritative.'};}
async function vendorRequest(path,key,data,idempotency,method=data?'POST':'GET',timeoutMs=20000) {
  let r;
  const referenceOperation=path==='/common/upload-url'||/^\/files\/[^/]+\/commit$/.test(path);
  const referenceTransportError=error=>{
    const e=new HttpError(502,'The provider could not be reached.');
    e.referenceRetryable=true;e.referenceFailure=error?.name==='TimeoutError'||error?.name==='AbortError'?'timeout':'transport';return e;
  };
  try {
    r=await fetch(VENDOR+path,{method,headers:{Authorization:'Bearer '+key,'Accept':'application/json',...(data?{'Content-Type':'application/json'}:{}),...(idempotency?{'Idempotency-Key':idempotency}:{})},body:data?JSON.stringify(data):undefined,signal:AbortSignal.timeout(timeoutMs),redirect:'follow'});
  } catch(error) {
    if(referenceOperation)throw referenceTransportError(error);
    const paid=path==='/jobs/createTask';
    const e=new HttpError(502,paid?'Submission could not be confirmed. Check history and the provider before retrying.':'The provider could not be reached. No generation was submitted by this request.');e.definite=!paid;throw e;
  }
  let raw;
  try{raw=await r.text();}catch(error){if(referenceOperation)throw referenceTransportError(error);throw error;}
  let result=null;
  try{result=raw?JSON.parse(raw):null;}catch{}
  if(!r.ok || !result || Number(result.code)!==200){
    const code=Number(result?.code);
    const quote=path==='/jobs/quote', submission=path==='/jobs/createTask';
    // Only the documented refusal proves a paid task was never accepted.
    // The legacy message is also safe to explain on a non-billable quote.
    const unavailable=(quote||submission)&&!result?.data?.taskId&&!result?.taskId&&
      (code===50301||(quote&&/^model is currently unavailable[.!]?$/i.test(result?.msg||'')));
    const definite=unavailable||(r.status>=400&&r.status<500&&r.status!==408)||[400,401,403,40201,40202,40301,40302,40303,40901,422].includes(code);
    let message;
    if(unavailable){
      const label=data?.model===SEEDREAM55_EDIT?'Seedream 5.5 image editing':data?.model===SEEDREAM55_TEXT?'Seedream 5.5':'The selected model';
      message=label+' is currently unavailable. '+(quote?'No generation was submitted.':'The provider declined this generation.')+' No credits were spent on this request. Try again later.';
    }else if(code===40901)message='Provider quote expired or changed. Review a new price before generating.';
    else if(code===40201)message='SpicyAPI [40201]: insufficient available provider balance for this request. Check Billing, including funds held for pending jobs. '+cleanProviderDetail(result?.msg)+' This is separate from your Lab daily budget. No new generation was submitted.';
    else if(code===40202)message='SpicyAPI [40202]: a provider spending limit was reached. '+cleanProviderDetail(result?.msg)+' Check the named limit in API Keys or Team; a platform limit can only reset. This is separate from your Lab daily budget. No new generation was submitted.';
    else if(code===40301)message='This API key is not allowed to use the selected model. Enable that model route in your provider API-key settings.';
    else if(code===40302)message='SpicyAPI rejected this server address. Set the API key IP allowlist to Any address.';
    else if(code===40303)message='SpicyAPI is not available from this backend region.';
    else if(code===401||r.status===401)message='SpicyAPI rejected this API key. Use the key beginning sk-spicy- and make sure it has not expired or been revoked.';
    else if(code===403||r.status===403)message='SpicyAPI refused the API request. Check email verification, key restrictions and provider account status.';
    else if(!result)message='SpicyAPI returned an unexpected response (HTTP '+r.status+'). Check the request status before retrying.';
    else message=typeof result.msg==='string'&&result.msg?('SpicyAPI: '+result.msg):'Provider rejected the request. Check its console for details.';
    const e=new HttpError(unavailable?503:definite?422:502,message);e.definite=definite;
    if(referenceOperation){
      // A commit conflict can also mean expired or rejected. Only poll a busy verifier.
      const busyMessage=/verification (?:is )?(?:busy|(?:already )?(?:running|in progress))|(?:already|currently) (?:being verified|verifying)|verifier is busy/i.test(result?.msg||'');
      const commitBusy=path.endsWith('/commit')&&(r.status===429||
        (busyMessage&&(r.ok||[409,500,502,503,504].includes(r.status))));
      e.referenceHttpStatus=r.status;
      e.referenceCode=Number.isSafeInteger(code)?code:null;
      e.referenceRetryable=commitBusy||(!definite&&[408,500,502,503,504].includes(r.status));
      e.referenceFailure=commitBusy?'verification_busy':'http';
      if(commitBusy){
        const header=r.headers.get('Retry-After')?.trim()||'';
        const delay=/^\d+$/.test(header)?Number(header)*1000:Date.parse(header)-now();
        e.referenceRetryAfterMs=Number.isNaN(delay)?0:Math.max(0,delay);
      }
    }
    throw e;
  }
  return result.data;
}
async function requireConfigured(env,owner) {
  const c=await config(env,owner);if(!c?.enabled||!c.terms_confirmed)fail(409,'Rendering is not enabled. A compatible provider and your API key are still required.');
  return {c,key:await decryptKey(env,c.encrypted_key)};
}
function sniff(bytes,mime) {
  if(mime==='image/png')return bytes.length>=8&&[137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v);
  if(mime==='image/jpeg')return bytes.length>=3&&bytes[0]===255&&bytes[1]===216&&bytes[2]===255;
  return mime==='image/webp'&&bytes.length>=12&&dec.decode(bytes.slice(0,4))==='RIFF'&&dec.decode(bytes.slice(8,12))==='WEBP';
}
function referenceLabels(value,max=10) {
  if(value==null)return [];
  if(!Array.isArray(value)||value.length>max)fail(400,'Use up to '+max+' reference labels.');
  return value.map(x=>{
    if(x?.role&&!REFERENCE_ROLES.some(([role])=>role===x.role))fail(400,'Unknown reference role. Reload the Lab and choose a supported role.');
    return normalizeReferenceLabel(x);
  });
}
// Keep the curated mood IDs synchronized with the Image selector and My Moods;
// Berlin Rave explicitly changes clothing while retaining face and scene.
const IMAGE_MOOD_IDS=new Set(['hong-kong-nights','90s-cinema','night-flash','fashion-editorial','berlin-rave','80s-film','kodak-gold','soft-pastel-film','frutiger-aero','dreamcore','sumi-ink','hyper-pop','polaroid-600','synthetic-romance','midnight-reverie','dream-blur','fisheye-2000','fallen-angel','custom']);
function imageMoodMetadata(value){
  if(value.moodId==null||value.moodId==='')return {};
  if(!IMAGE_MOOD_IDS.has(value.moodId))fail(400,'Unknown image mood.');
  const moodIntensity=Number(value.moodIntensity),moodOriginalPrompt=value.moodOriginalPrompt;
  if(!Number.isInteger(moodIntensity)||moodIntensity<1||moodIntensity>100||typeof moodOriginalPrompt!=='string'||moodOriginalPrompt.length>5000)
    fail(400,'Invalid image mood intensity or original prompt.');
  if(value.moodId==='custom'){
    const name=typeof value.customMoodName==='string'?value.customMoodName.trim():'';
    const boardId=value.customMoodBoardId;
    if(!name||name.length>64||!UUID.test(boardId||''))fail(400,'Choose a valid saved Mood.');
    return {moodId:'custom',moodIntensity,moodOriginalPrompt,customMoodName:name,customMoodBoardId:boardId};
  }
  // Default only new Hong Kong quotes. An explicit zero preset remains off.
  let filmFinish=value.moodId==='hong-kong-nights'?HONG_KONG_FILM_FINISH:undefined;
  if(value.filmFinish!=null){
    if(value.moodId!=='hong-kong-nights')fail(400,'Film finish is available for Hong Kong Nights.');
    try{filmFinish=filmFinishSettings(value.filmFinish);}catch(e){fail(400,e.message);}
  }
  let moodVariant=null;
  if(value.moodVariant!=null){
    if(value.moodId!=='hong-kong-nights'||!['original','deep-green','slow-shutter'].includes(value.moodVariant))
      fail(400,'Choose an available Hong Kong Nights photographic direction.');
    moodVariant=value.moodVariant;
  }
  return {moodId:value.moodId,moodIntensity,moodOriginalPrompt,
    ...(moodVariant?{moodVariant}:{}),...(filmFinish?{filmFinish}:{})};
}
function parseParameters(value) {
  if(!value||typeof value!=='object'||Array.isArray(value))fail(400,'Invalid settings.');
  if(value.type==='video'&&value.engine==='video-upscale'&&value.mode==='upscale')return videoUpscaleParameters(value,{fail});
  if(value.type==='image'&&value.mode==='upscale'){
    const upscaleEngine=value.upscaleEngine??'seedvr2';
    if(upscaleEngine!=='spicy')return falUpscaleParameters({...value,upscaleEngine},{fail});
    if(!['2k','4k','8k'].includes(value.resolution)||!['jpeg','png','webp'].includes(value.outputFormat||'jpeg'))fail(400,'Choose 2K, 4K or 8K and JPEG, PNG or WebP.');
    return {type:'image',provider:'spicy',upscaleEngine:'spicy',model:UPSCALER,mode:'upscale',prompt:'',resolution:value.resolution,aspectRatio:'auto',outputFormat:value.outputFormat||'jpeg',referenceRoles:[]};
  }
  if(value.type!=='image'&&['h3maxfal','omni'].includes(value.engine))return falVideoParameters(value,{fail,referenceLabels});
  if(value.type!=='image'&&value.engine==='seedance')return seedanceParameters(value,{fail,referenceLabels});
  if(value.type!=='image'&&value.engine==='magi2')return magiParameters(value,{fail,referenceLabels,mediaLabels});
  if(value.type!=='image'&&value.engine==='kling3')return klingSpicyParameters(value,{fail});
  if(value.type!=='image'&&['seedance15','seedance4k'].includes(value.engine))return seedanceVariantParameters(value,{fail});
  if(value.engine&&!['wan','wanprime','h3','h3max','h3spicy'].includes(value.engine)&&value.type!=='image')fail(400,'Unknown video model.');
  const prompt=typeof value.prompt==='string'?value.prompt.trim():'';
  const referenceMode=value.referenceMode==='references'?'references':'base';
  const referenceRoles=referenceLabels(value.referenceRoles,10);
  if(value.type==='image'&&['gptimage','seedream55','seedream','seedreamlite','gemini','gemini21','flash','kling','qwen3','krea3'].includes(value.engine)&&referenceMode==='references'){
    for(const r of referenceRoles)if(r.role==='base')r.role='none';
    if(!value.aspectRatio||value.aspectRatio==='auto')value={...value,aspectRatio:'16:9'};
  }
  if(value.type==='image'&&value.engine==='gptimage')return gptImageParameters({...value,referenceMode},{fail,referenceRoles,moodMetadata:imageMoodMetadata});
  if(value.type==='image'&&value.engine==='flash')return seedreamFlashParameters({...value,referenceMode},{fail,referenceRoles,moodMetadata:imageMoodMetadata});
  if(value.type==='image'&&value.engine==='kling')return imageModelParameters({...value,referenceMode},{fail,referenceRoles});
  if(value.type==='image'&&value.engine==='krea3')return {...krea3Parameters({...value,referenceMode},{fail,referenceRoles}),...imageMoodMetadata(value)};
  if(value.type==='image'&&['qwen3','zspicy'].includes(value.engine))return experimentalImageParameters(value,{fail,referenceRoles,moodMetadata:imageMoodMetadata});
  if(value.type==='image'&&value.engine==='seedreamlite')return seedreamLiteParameters(value,{fail,referenceRoles,moodMetadata:imageMoodMetadata});
  if(value.type==='image'&&value.engine==='soulpro'&&value.soulProModel==='soul2')return soul2Parameters(value,fail);
  if(value.type==='image'&&value.engine==='soulpro')return soulProParameters({...value,referenceRoles},{fail,referenceLabels});
  if(value.type==='image'&&value.engine==='fal')return value.mode==='controlled-repair'?controlledRepairParameters({...value,referenceRoles},{fail}):controlledPoseParameters({...value,referenceRoles},{fail});
  if(value.type==='image'&&value.engine==='soul'){
    if(value.mode==='reinterpret')return reinterpretParameters(value,{fail});
    if(prompt.length<1||prompt.length>4700)fail(400,'PV Soul prompts must be 1 to 4,700 characters.');
    if(referenceRoles.length)fail(400,'PV Soul v0.1 uses the trained identity in text-to-image mode. Reference-conditioned identity generation is disabled until a matching edit-model trainer is verified.');
    const strength=Number(value.identityStrength),ratio=value.aspectRatio||'1:1';
    const soulRatios=['1:1','16:9','9:16','4:3','3:4','3:2','2:3','21:9','9:21'];
    if(!UUID.test(value.characterId||''))fail(400,'Choose a trained PV Soul character.');
    if(!Number.isFinite(strength)||strength<0.25||strength>1.75)fail(400,'Identity strength must be between 0.25 and 1.75.');
    if(!soulRatios.includes(ratio)||!['png','jpeg'].includes(value.outputFormat||'jpeg'))fail(400,'Choose a supported PV Soul aspect ratio and PNG or JPEG.');
    return {type:'image',provider:value.trainer==='krea2'?'fal':'spicy',engine:'soul',trainer:value.trainer==='krea2'?'krea2':'qwen2512',model:value.trainer==='krea2'?KREA_MODEL:SOUL_TEXT_MODEL,mode:'image',prompt,characterId:value.characterId,identityStrength:strength,resolution:'native',aspectRatio:ratio,outputFormat:value.outputFormat||'jpeg',referenceRoles};
  }
  if(value.type==='image'&&['gemini','gemini21'].includes(value.engine)){
    const is21=value.engine==='gemini21',processing=value.processing==='batch'?'batch':'normal',ratio=value.aspectRatio||'auto';
    if(is21&&processing==='batch')fail(400,'Nano Banana 2.1 uses immediate generation, not Batch.');
    if(prompt.length>5000||!['1k','2k','4k'].includes(value.resolution)||!GEMINI_RATIOS.includes(ratio))fail(400,'Nano Banana supports 1K, 2K or 4K and the listed image ratios. Maximum prompt length is 5,000.');
    return {type:'image',provider:'gemini',engine:value.engine,processing,referenceMode,model:is21?NANO21_MODEL:GEMINI_MODEL,mode:'image',prompt,resolution:value.resolution,aspectRatio:ratio,outputFormat:'auto',referenceRoles,...imageMoodMetadata(value)};
  }
  if(value.type==='image'&&value.engine==='seedream55'){
    const ratio=value.aspectRatio||'1:1';
    if(prompt.length>5000||!['1k','1.5k','2k'].includes(value.resolution)||!SEEDREAM55_RATIOS.includes(ratio))fail(400,'Seedream 5.5 supports 1K, 1.5K or 2K and the listed image ratios. Maximum prompt length is 5,000.');
    if(!['png','jpeg'].includes(value.outputFormat||'png'))fail(400,'Choose PNG or JPEG.');
    return {type:'image',provider:'spicy',engine:'seedream55',referenceMode,model:SEEDREAM55_TEXT,mode:'image',prompt,resolution:value.resolution,aspectRatio:ratio,outputFormat:value.outputFormat||'png',referenceRoles,...imageMoodMetadata(value)};
  }
  if(value.type==='image'){
    if(prompt.length>5000||!['1k','2k'].includes(value.resolution)||!RATIOS.includes(value.aspectRatio||'1:1'))fail(400,'Choose 1K or 2K and a supported image ratio. Maximum prompt length is 5,000.');
    if(!['png','jpeg'].includes(value.outputFormat||'jpeg'))fail(400,'Choose PNG or JPEG.');
    return {type:'image',provider:'spicy',engine:'seedream',referenceMode,model:STILL_TEXT,mode:'image',prompt,resolution:value.resolution,aspectRatio:value.aspectRatio||'1:1',outputFormat:value.outputFormat||'jpeg',referenceRoles,...imageMoodMetadata(value)};
  }
  if(prompt.length>6000)fail(400,'Use no more than 6,000 prompt characters.');
  const duration=Number(value.duration),resolution=value.resolution;
  const isH3=['h3','h3max','h3spicy'].includes(value.engine);
  if(!Number.isInteger(duration)||duration<2||duration>30||(!isH3&&!RESOLUTIONS.has(resolution)))fail(400,'Choose a supported duration and resolution.');
  const mode=value.mode==='reference'?'reference':value.mode==='text'?'text':'start',ratio=value.aspectRatio||'auto';
  const videoRatios=mode==='start'?['auto','16:9','9:16','1:1','4:3','3:4','21:9']:['auto','16:9','9:16','1:1','4:3','3:4'];
  if(!videoRatios.includes(ratio))fail(400,'Invalid video aspect ratio.');
  const seed=value.seed==null||value.seed===''?null:Number(value.seed);
  if(seed!==null&&(!Number.isInteger(seed)||seed<0||seed>2147483647))fail(400,'Seed must be a whole number from 0 to 2147483647.');
  if(['h3','h3max','h3spicy'].includes(value.engine)){
    const h3=value.engine,limits=h3==='h3'?{min:4,max:15,res:['480p','768p','2k'],modes:['start','reference','text']}:
      h3==='h3max'?{min:5,max:15,res:['768p'],modes:['start','text']}:{min:3,max:15,res:['480p','540p','768p','1080p'],modes:['start']};
    const hmode=value.mode==='reference'?'reference':value.mode==='text'?'text':'start';
    if(!limits.modes.includes(hmode))fail(400,'This MiniMax H3 variant does not support that video mode.');
    if(!Number.isInteger(duration)||duration<limits.min||duration>limits.max||!limits.res.includes(resolution))fail(400,'Choose a supported MiniMax H3 duration and resolution.');
    const endpoint=h3==='h3'?('minimax/h3/'+(hmode==='reference'?'reference-to-video':hmode==='text'?'text-to-video':'image-to-video')):
      h3==='h3max'?('minimax/h3-max/'+(hmode==='text'?'text-to-video':'image-to-video')):'minimax/h3-spicy/image-to-video';
    return {type:'video',engine:h3,model:endpoint,mode:hmode,prompt,duration,resolution,aspectRatio:ratio,seed:null,audio:true,referenceRoles};
  }
  const prime=value.engine==='wanprime';
  return {type:'video',engine:prime?'wanprime':'wan',model:prime?(mode==='reference'?'alibaba/wan-3.0-prime/reference-to-video':'alibaba/wan-3.0-prime/image-to-video'):(mode==='reference'?MODEL_REFERENCE:MODEL_IMAGE),mode,prompt,duration,resolution,aspectRatio:ratio,seed,audio:value.audio!==false,referenceRoles};
}
function parameters(value){
  const p=parseParameters(value);
  const hkError=hongKongReferenceError(p,p.referenceRoles?.length||0);if(hkError)fail(400,hkError);
  // Exact Prompt skips optional quality guidance but retains all reference instructions.
  if(p?.type==='image'&&supportsReferenceGuidance(p)&&value?.exactPrompt===true)p.exactPrompt=true;
  const replacement=normalizeImageReplacement(value?.replacement,p,fail);
  if(replacement){p.replacement=replacement;p.replacementFinalized=false;}
  return p;
}
function builtInMoodReferences(p){
  if(!builtInMoodReferenceCount(p))return [];
  const [refs,version]=p.moodId==='hong-kong-nights'?[HONG_KONG_REFERENCES,HONG_KONG_REFERENCE_VERSION]:p.moodId==='synthetic-romance'?[SYNTHETIC_ROMANCE_REFERENCES,SYNTHETIC_ROMANCE_REFERENCE_VERSION]:p.moodId==='dreamcore'?[DREAMCORE_REFERENCES,DREAMCORE_REFERENCE_VERSION]:[BERLIN_RAVE_REFERENCES,BERLIN_RAVE_REFERENCE_VERSION];
  p.moodReferenceVersion=version;
  p.moodReferenceCount=refs.length;
  if(p.moodId==='hong-kong-nights')p.moodReferenceManifest=HONG_KONG_REFERENCE_MANIFEST.map(({name,sha256},i)=>({name,sha256,reference:(p.referenceSourceIds?.length||0)+i+1,role:'style'}));
  return refs;
}
function assembledPrompt(p) {
  if(supportsReferenceGuidance(p)){
    const count=p.referenceSourceIds?.length||0,labels=p.referenceRoles||[];
    if(labels.length&&labels.length!==count)fail(400,'Reference roles must match the selected images in order.');
    p.referenceRoles=Array.from({length:count},(_,i)=>normalizeReferenceLabel(labels[i]));
    const error=referenceGuidanceError(p.referenceRoles,p);if(error)fail(400,error);
    const prompt=compileImagePrompt(p.prompt,p.referenceRoles,p);
    if(prompt.length>5000)fail(400,'Prompt plus automatic reference instructions is too long. Shorten the direction or reference notes.');
    return prompt;
  }
  const labels=(p.referenceRoles||[]).slice(0,p.referenceSourceIds?.length||0).map((r,i)=>r.role!=='none'||r.note?'Reference '+(i+1)+(r.name?' ('+r.name+')':'')+': '+(r.role!=='none'?r.role+'. ':'')+r.note:'').filter(Boolean);
  if(p.engine==='seedance')for(let i=0;i<labels.length;i++)labels[i]=labels[i].replace(/^Reference (\d+)/,'@Image$1');
  else if(p.engine==='magi2')for(let i=0;i<labels.length;i++)labels[i]=labels[i].replace(/^Reference (\d+)/,'@image_$1');
  else if(p.engine==='h3maxfal')for(let i=0;i<labels.length;i++)labels[i]=labels[i].replace(/^Reference (\d+)/,'Image $1');
  else if(p.engine==='omni')for(let i=0;i<labels.length;i++)labels[i]=labels[i].replace(/^Reference (\d+)/,(_,n)=>'<IMAGE_REF_'+(Number(n)-1)+'>');
  const mediaLabels=p.engine==='seedance'?['referenceVideos','referenceAudio'].flatMap((key,k)=>(p[key]||[]).slice(0,p[k===0?'referenceVideoIds':'referenceAudioIds']?.length||0).map((r,i)=>'@'+(k===0?'Video':'Audio')+(i+1)+(r.name?' ('+r.name+')':'')+(r.note?': '+r.note:''))):[];
  const magiMedia=p.engine==='magi2'?['referenceVideos','referenceAudio'].flatMap((key,k)=>(p[key]||[]).slice(0,p[k===0?'referenceVideoIds':'referenceAudioIds']?.length||0).map((r,i)=>'@'+(k===0?'video_':'audio_')+(i+1)+(r.note?': '+r.note:''))):[];
  const prompt=[p.prompt,...labels,...mediaLabels,...magiMedia].join('\n');
  if(prompt.length>(p.engine==='magi2'?15000:p.type==='image'||p.engine==='seedance'?5000:6000))fail(400,'Prompt plus reference notes is too long. Shorten the notes.');
  return prompt;
}
async function prepareInput(env,owner,data,p,url) {
  await validateImageReplacement(env,owner,data,p,{fail,source,falImageBytes,storedImageDimensions});
  if(p.engine==='seedance'&&p.mode==='transform'){
    const {original,images}=await prepareCharacterTransform(env,owner,data,p,{fail,source,sources});
    // Customer retail price must follow the actual MP4's video timing, NOT the
    // editable browser label or the 30-second wholesale preauthorization.
    // Keep owner-only Transform unchanged.
    if(await isLabCustomer(env,owner)){
      let metadata;
      try{
        metadata=await inspectUpscaleVideoRanges(original.bytes,async(offset,length)=>{
          const chunk=await env.LAB_MEDIA.get(original.object_key,{range:{offset,length}});
          if(!chunk)throw Error('Source video is missing from private storage.');
          return chunk.arrayBuffer();
        });
      }catch(error){fail(400,'Cannot verify the uploaded Transform video duration. Export as a standard H.264 MP4 before checking the price.');}
      const verified=metadata.duration;
      if(!Number.isFinite(verified)||verified<4||verified>30)
        fail(400,'Transform source video must be between 4 and 30 seconds.');
      if(Math.abs(verified-p.sourceDurationSeconds)>0.5)
        fail(409,'Video duration changed. Reopen the source and review a fresh price.');
      p.sourceDurationSeconds=verified;
      p.transformBillableSeconds=Math.ceil(verified);
      p.transformFixedChargeVersion=TRANSFORM_FIXED_RETAIL_VERSION;
      p.duration=p.transformBillableSeconds;
    }
    return {primary:original,input:{
      video_url:await signedInput(env,url,original.id,3600),
      reference_image_urls:await Promise.all(images.map(a=>signedInput(env,url,a.id,3600))),
      prompt:characterTransformPrompt(p),resolution:p.resolution,generate_audio:p.audio,output_format:'mp4'
    }};
  }
  if(p.engine==='kling'){if(url)fail(400,'Use the Kling image generation route.');const ids=data.referenceSourceIds||[],refs=ids.length?await sources(env,owner,ids,1):[];p.referenceSourceIds=refs.map(a=>a.id);return {primary:refs[0]||null,input:{}};}
  if(p.engine==='magi2')return prepareMagi(env,owner,data,p,url,{fail,source,sources,signedInput,assembledPrompt});
  if(p.engine==='kling3')return prepareKlingSpicyInput(env,owner,data,p,url,{fail,source,signedInput});
  if(p.provider==='higgsfield'){if(url)fail(400,'Use the Soul 2 generation route.');const primary=await source(env,owner,data.sourceId);return {primary,input:{}};}
  if(p.mode==='upscale'&&p.provider==='fal'){
    if(data.lastSourceId||data.referenceSourceIds?.length||data.transferSourceIds?.length)fail(400,'Upscale uses one original source image and no extra references or compressed working copies.');
    const prepared=await readFalUpscaleSource(env,owner,data.sourceId);
    setFalUpscaleDimensions(p,prepared.dimensions,{fail});
    return {primary:prepared.asset,input:buildFalUpscaleInput(p),prepared};
  }
  if(['seedance15','seedance4k'].includes(p.engine))
    return prepareSeedanceVariant(env,owner,data,p,url,{fail,source,sources,signedInput});
  if(p.engine==='seedance'){
    const prepared=await prepareSeedance(env,owner,data,p,url,{fail,source,sources,signedInput});
    // The browser's video-length label is not a billing authority. Inspect the
    // stored reference bytes before constructing any customer retail quote.
    if(p.mode==='reference'&&p.referenceVideoIds?.length){
      let exactTotal=0,verifiedAll=true;
      const billedCustomer=await isLabCustomer(env,owner);
      for(let i=0;i<p.referenceVideoIds.length;i++){
        const video=await source(env,owner,p.referenceVideoIds[i]);
        let metadata;
        try{
          metadata=await inspectUpscaleVideoRanges(video.bytes,async(offset,length)=>{
            const chunk=await env.LAB_MEDIA.get(video.object_key,{range:{offset,length}});
            if(!chunk)throw Error('Stored reference video is unavailable.');
            return chunk.arrayBuffer();
          });
        }catch(error){
          // Existing owner-only synthetic/legacy clips retain their old preview,
          // but no customer can receive a discounted unverified quote.
          if(billedCustomer)fail(400,'Cannot verify the motion reference duration. Re-upload a standard MP4 or MOV before checking the price.');
          verifiedAll=false;break;
        }
        const seconds=metadata.duration;
        if(!Number.isFinite(seconds)||seconds<2||seconds>30)
          fail(400,'Motion reference videos must each be between 2 and 30 seconds.');
        if(Math.abs(seconds-Number(p.referenceVideos[i]?.seconds))>0.5)
          fail(409,'Motion reference duration changed. Reopen the clip and review a fresh price.');
        exactTotal+=seconds;
      }
      if(verifiedAll){
        const billableTotal=Math.ceil(exactTotal);
        if(exactTotal>30.05||billableTotal>30)
          fail(400,'Use reference video clips with at most 30 billed seconds combined.');
        p.referenceBillableVideoSeconds=billableTotal;
        p.referenceFixedChargeVersion=REFERENCE_FIXED_RETAIL_VERSION;
      }
    }
    if(p.mode==='extend'&&prepared.primary){
      // Verify source duration from PRIVATE media bytes. Browser labels are not
      // billing evidence, and unsupported containers must never be guessed.
      let metadata=null;
      try{
        const video=prepared.primary;
        metadata=await inspectUpscaleVideoRanges(video.bytes,async(offset,length)=>{
          const chunk=await env.LAB_MEDIA.get(video.object_key,{range:{offset,length}});
          if(!chunk)throw Error('Original video is missing.');
          return chunk.arrayBuffer();
        });
      }catch{/* No source-derived estimate; provider maximum remains visible. */}
      if(metadata){
        const seconds=metadata.duration;
        if(!Number.isFinite(seconds)||seconds<2||seconds>60)
          fail(400,'Extend source duration must be between 2 and 60 seconds.');
        if(Math.abs(seconds-Number(p.referenceVideos?.[0]?.seconds))>0.5)
          fail(409,'Original video timing changed. Reopen the clip and review a fresh price.');
        p.extendVerifiedSourceSeconds=seconds;
        // Do not change customer charge, quote reservation or supplier input.
      }
    }
    if(p.prompt)prepared.input.prompt=p.mode==='extend'?p.prompt:assembledPrompt(p);return prepared;
  }
  if(p.provider==='fal'&&['h3maxfal','omni'].includes(p.engine)){
    let primary=null,imageUrls=[],imageUrl=null,endImageUrl=null;
    p.referenceSourceIds=[];p.lastSourceId=null;
    if(p.mode==='reference'){
      const max=p.engine==='h3maxfal'?12:10,refs=await sources(env,owner,data.referenceSourceIds,max);
      primary=refs[0];p.referenceSourceIds=refs.map(a=>a.id);p.referenceRoles=(p.referenceRoles||[]).slice(0,refs.length);
      if(p.engine==='h3maxfal'){
        if(p.referencePixels.length&&p.referencePixels.length!==refs.length)fail(400,'H3 Max reference dimensions must match the selected images.');
        if(!p.referencePixels.length)p.referencePixels=refs.map(()=>1048576);
      }
      if(url)imageUrls=await Promise.all(refs.map(a=>signedInput(env,url,a.id,86400)));
    }else if(p.mode==='start'){
      if(data.referenceSourceIds?.length)fail(400,'Start-frame mode cannot be combined with reference mode.');
      primary=await source(env,owner,data.sourceId);const last=data.lastSourceId?await source(env,owner,data.lastSourceId):null;p.lastSourceId=last?.id||null;p.referenceRoles=[];
      if(url){imageUrl=await signedInput(env,url,primary.id,86400);if(last)endImageUrl=await signedInput(env,url,last.id,86400);}
    }else{
      if(data.sourceId||data.lastSourceId||data.referenceSourceIds?.length)fail(400,'Text-to-video does not accept source images.');
      p.referenceRoles=[];
    }
    const prompt=p.mode==='reference'?assembledPrompt(p):p.prompt;
    const input=buildFalVideoInput({...p,prompt},{imageUrls,imageUrl,endImageUrl});
    return {primary,input};
  }
  if(p.engine==='h3'&&p.mode==='reference'){
    const refs=await sources(env,owner,data.referenceSourceIds,9);p.referenceSourceIds=refs.map(a=>a.id);p.lastSourceId=null;
    const input={resolution:p.resolution,duration_seconds:p.duration,aspect_ratio:p.aspectRatio==='auto'?'16:9':p.aspectRatio};
    if(url)input.reference_image_urls=await Promise.all(refs.map(a=>signedInput(env,url,a.id)));
    if(p.prompt)input.prompt=assembledPrompt(p).replace(/^Reference (\d+)/gm,'Picture $1');
    return {primary:refs[0],input};
  }
  if(p.provider==='fal'&&p.engine==='soulpro'){
    if(data.lastSourceId)fail(400,'PV Soul Pro does not use a last frame.');
    const primary=await source(env,owner,data.sourceId);
    if(!primary.mime?.startsWith('image/'))fail(400,'PV Soul Pro base must be an image.');
    const refs=await sources(env,owner,data.referenceSourceIds,4);
    if(refs.some(a=>!a.mime?.startsWith('image/')))fail(400,'PV Soul Pro identity references must be images.');
    p.referenceSourceIds=refs.map(a=>a.id);p.referenceRoles=(p.referenceRoles||[]).slice(0,refs.length);p.lastSourceId=null;
    const input=url?buildSoulProInput(p,{
      sourceUrl:await signedInput(env,url,primary.id,86400),
      identityUrls:await Promise.all(refs.map(a=>signedInput(env,url,a.id,86400)))
    }):{};
    return {primary,input};
  }
  if(p.provider==='fal'||p.engine==='fal'){
    const refs=data.referenceSourceIds?.length?await sources(env,owner,data.referenceSourceIds,5):[];
    if(p.mode==='controlled-pose'){
      const roles=controlledPoseRefs(p.referenceRoles,refs.length,{fail});
      p.referenceSourceIds=refs.map(a=>a.id);p.referenceRoles=p.referenceRoles.slice(0,refs.length);p.lastSourceId=null;
      return {primary:refs[roles.pose],input:{}};
    }
    if(p.mode==='controlled-repair'){
      p.referenceSourceIds=refs.map(a=>a.id);p.referenceRoles=p.referenceRoles.slice(0,refs.length);p.maskSourceId=uid(data.maskSourceId);p.repairSourceId=uid(data.sourceId);p.lastSourceId=null;
      return {primary:await source(env,owner,data.sourceId),input:{}};
    }
  }
  let primary=null,input;
  if(p.type==='image'&&p.mode==='upscale'){
    primary=await source(env,owner,data.sourceId);p.referenceSourceIds=[];p.lastSourceId=null;
    input={resolution:p.resolution,output_format:p.outputFormat};
    if(url)input.image_url=await signedInput(env,url,primary.id);
  }else if(p.type==='image'&&p.engine==='soul'&&p.mode==='reinterpret'){
    if(data.referenceSourceIds?.length||data.lastSourceId)fail(400,'Reinterpret needs exactly one base image and no other references.');
    primary=await source(env,owner,data.sourceId);
    const character=await readyReinterpretCharacter(env,owner,p.characterId,soulDeps());
    p.referenceSourceIds=[];p.lastSourceId=null;p.reinterpretAdapterId=character.id;
    input=buildReinterpretInput(p,{triggerWord:character.trigger_word,weightsUrl:url?await soulWeightUrl(env,url,character,soulDeps()):null,imageUrl:url?await signedInput(env,url,primary.id):null});
  }else if(p.type==='image'&&p.engine==='soul'){
    if(p.trainer==='krea2')fail(400,'Use the dedicated FAL Krea endpoint, not the SpicyAPI quote route.');
    if(await first(env,'SELECT * FROM soul_reinterpret_links WHERE adapter_id=?',p.characterId))fail(400,'Use this secondary identity through its original Soul in Reinterpret mode.');
    const character=await readySoulCharacter(env,owner,p.characterId,soulDeps());
    if(data.referenceSourceIds?.length)fail(400,'PV Soul v0.1 does not accept reference images. Use the trained character with a text prompt, or switch to Seedream / Nano Banana for reference editing.');
    primary=null;p.referenceSourceIds=[];p.lastSourceId=null;p.model=SOUL_TEXT_MODEL;p.triggerWord=character.trigger_word;
    const direction=assembledPrompt(p);
    const prefix='The subject is the trained adult character '+character.trigger_word+'. Preserve that trained identity.';
    const finalPrompt=prefix+'\n'+direction;if(finalPrompt.length>5000)fail(400,'PV Soul prompt plus identity instruction is too long.');
    input={prompt:finalPrompt,output_format:p.outputFormat,aspect_ratio:p.aspectRatio};
    if(url){const weights=await soulWeightUrl(env,url,character,soulDeps());input.loras=[{path:weights,scale:p.identityStrength}];}
  }else if(p.type==='image'&&p.engine==='flash'){
    const ids=data.referenceSourceIds||[];
    if(!Array.isArray(ids))fail(400,'Reference photographs must be a list.');
    const refs=ids.length?await sources(env,owner,ids,10):[];
    if(refs.some(a=>!['image/jpeg','image/png','image/webp'].includes(a.mime)))
      fail(400,'Seedream Flash accepts JPEG, PNG or WebP reference images.');
    primary=refs[0]||null;p.referenceSourceIds=refs.map(a=>a.id);p.lastSourceId=null;
    p.model=refs.length?FLASH_EDIT:FLASH_TEXT;
    input=seedreamFlashInput(p,refs.length);
    if(refs.length&&url)input.image_urls=await Promise.all(refs.map(a=>signedInput(env,url,a.id)));
  }else if(p.type==='image'&&p.engine==='seedreamlite'){
    const refs=data.referenceSourceIds?.length?await sources(env,owner,data.referenceSourceIds,10):[];
    if(refs.some(a=>!['image/jpeg','image/png','image/webp'].includes(a.mime)))
      fail(400,'Seedream Lite only accepts JPEG, PNG or WebP references.');
    primary=refs[0]||null;p.referenceSourceIds=refs.map(a=>a.id);p.lastSourceId=null;
    p.model=refs.length||builtInMoodReferenceCount(p)?SEEDREAM_LITE_EDIT:SEEDREAM_LITE_TEXT;
    input=seedreamLiteInput(p,{prompt:assembledPrompt(p)});
    if(refs.length&&url)input.image_urls=await Promise.all(refs.map(a=>signedInput(env,url,a.id)));
  }else if(p.type==='image'&&p.engine==='gptimage'){
    const ids=data.referenceSourceIds||[];
    if(!Array.isArray(ids)||ids.length>10)fail(400,'GPT Image accepts up to 10 reference images in PV LAB.');
    const refs=ids.length?await sources(env,owner,ids,10):[];
    if(refs.some(a=>!['image/jpeg','image/png','image/webp'].includes(a.mime)||a.bytes>10000000))fail(400,'GPT Image references must be JPEG, PNG or WebP up to 10 MB each.');
    primary=refs[0]||null;p.referenceSourceIds=refs.map(a=>a.id);p.lastSourceId=null;
    p.model=refs.length||builtInMoodReferenceCount(p)?GPT_IMAGE_EDIT:GPT_IMAGE_TEXT;
    input=gptImageInput(p,refs.length+builtInMoodReferenceCount(p));
    if(refs.length&&url)input.image_urls=await Promise.all(refs.map(a=>signedInput(env,url,a.id)));
  }else if(p.type==='image'&&['qwen3','zspicy'].includes(p.engine)){
    const ids=data.referenceSourceIds||[];
    if(!Array.isArray(ids))fail(400,'Reference photos must be a list.');
    if(p.engine==='zspicy'&&(ids.length||data.sourceId||data.lastSourceId||data.transferSourceIds?.length))
      fail(400,'Z-Image Spicy is text-to-image only. Remove all photographs or select Qwen Image 3.0.');
    if(p.engine==='qwen3'&&ids.length>3)
      fail(400,'Qwen Image 3.0 accepts at most three reference photographs.');
    const refs=ids.length?await sources(env,owner,ids,3):[];
    if(refs.some(r=>!r.mime?.startsWith('image/')))fail(400,'Qwen Image 3.0 references must be photographs.');
    primary=refs[0]||null;p.referenceSourceIds=refs.map(ref=>ref.id);p.lastSourceId=null;
    p.model=p.engine==='qwen3'?(refs.length||builtInMoodReferenceCount(p)?QWEN3_EDIT:QWEN3_TEXT):Z_IMAGE_SPICY;
    input=buildExperimentalImageInput(p,refs.length);
    if(refs.length&&url)input.image_urls=await Promise.all(refs.map(ref=>signedInput(env,url,ref.id)));
  }else if(p.type==='image'){
    const refs=data.referenceSourceIds?.length?await sources(env,owner,data.referenceSourceIds):[];
    primary=refs[0]||null;p.referenceSourceIds=refs.map(a=>a.id);p.lastSourceId=null;p.model=p.engine==='seedream55'?(refs.length||builtInMoodReferenceCount(p)?SEEDREAM55_EDIT:SEEDREAM55_TEXT):(refs.length||builtInMoodReferenceCount(p)?STILL_EDIT:STILL_TEXT);
    input={resolution:p.resolution,aspect_ratio:p.aspectRatio==='auto'&&!refs.length?'1:1':p.aspectRatio,output_format:p.outputFormat,...(p.engine==='seedream'&&p.model===STILL_EDIT&&p.moodId!=='hong-kong-nights'?{enable_thinking:true}:{})};
    if(refs.length&&url)input.image_urls=await Promise.all(refs.map(a=>signedInput(env,url,a.id)));
  }else if(['h3','h3max','h3spicy'].includes(p.engine)){
    p.referenceSourceIds=[];p.lastSourceId=null;
    input={resolution:p.resolution,duration_seconds:p.duration};
    if(p.mode==='text'){
      primary=null;
      if(p.aspectRatio!=='auto')input.aspect_ratio=p.aspectRatio;
    }else{
      primary=await source(env,owner,data.sourceId);
      const last=data.lastSourceId?await source(env,owner,data.lastSourceId):null;p.lastSourceId=last?.id||null;
      if(url){input.image_url=await signedInput(env,url,primary.id);if(last)input.last_image_url=await signedInput(env,url,last.id);}
    }
  }else if(p.mode==='reference'){
    const refs=await sources(env,owner,data.referenceSourceIds);primary=refs[0];p.referenceSourceIds=refs.map(a=>a.id);p.lastSourceId=null;
    input={resolution:p.resolution,duration_seconds:p.duration,generate_audio:p.audio,enable_prompt_expansion:false,aspect_ratio:p.aspectRatio==='auto'?'adaptive':p.aspectRatio};
    if(url)input.reference_image_urls=await Promise.all(refs.map(a=>signedInput(env,url,a.id)));
  }else{
    primary=await source(env,owner,data.sourceId);const last=data.lastSourceId?await source(env,owner,data.lastSourceId):null;p.referenceSourceIds=[];p.lastSourceId=last?.id||null;
    input={resolution:p.resolution,duration_seconds:p.duration,generate_audio:p.audio,enable_prompt_expansion:false};
    if(url&&p.aspectRatio==='21:9'){
      const ids=data.transferSourceIds;
      const expected=last?2:1;
      if(!Array.isArray(ids)||ids.length!==expected||new Set(ids).size!==ids.length)fail(400,'Wan 21:9 needs the Lab-prepared 21:9 working frame'+(last?'s':'')+'. Review the price again.');
      const transfers=await sources(env,owner,ids);p.transferSourceIds=transfers.map(a=>a.id);
      p.transferNotes=['Wan 21:9 uses a private local center crop as the provider working frame; your original upload is retained unchanged.'];
      input.image_url=await signedInput(env,url,transfers[0].id);if(last)input.last_image_url=await signedInput(env,url,transfers[1].id);
      input.aspect_ratio='adaptive';
    }else{
      if(url){input.image_url=await signedInput(env,url,primary.id);if(last)input.last_image_url=await signedInput(env,url,last.id);}
      if(p.aspectRatio!=='auto'&&p.aspectRatio!=='21:9')input.aspect_ratio=p.aspectRatio;
    }
  }
  if((p.prompt||supportsReferenceGuidance(p))&&p.engine!=='soul')input.prompt=assembledPrompt(p);
  if(p.engine==='seedreamlite'&&(input.prompt?.length<3||input.prompt.length>3000))
    fail(400,'Seedream Lite direction, Mood and reference instructions must fit 3,000 characters. Shorten your direction or notes.');
  if(p.type!=='image'&&p.seed!==null)input.seed=p.seed;
  return {primary,input};
}
async function source(env,owner,id) {
  const a=await first(env,"SELECT * FROM assets WHERE id=? AND owner_id=? AND kind='source'",uid(id),owner);
  if(!a)fail(404,'Source image not found. Upload it again.');return a;
}
async function sources(env,owner,ids,max=10) {
  if(!Array.isArray(ids)||ids.length<1||ids.length>max)fail(400,'Reference mode needs 1 to '+max+' images.');
  const validIds=ids.map(uid);if(new Set(validIds).size!==validIds.length)fail(400,'The same source image is listed more than once. Remove the duplicate reference so image roles stay aligned.');
  const out=[];
  for(const id of validIds)out.push(await source(env,owner,id));
  if(!out.length)fail(400,'Add at least one reference image.');return out;
}
const CHARACTER_VIEWS=new Set(['face-front','face-side','body-front','body-back']);
async function packReferences(env,owner,data,name) {
  const character=elementCategoryFromName(name)?.category==='characters';
  const max=character?8:data.engine==='seedance'?30:10;
  const list=await sources(env,owner,data.referenceSourceIds,max);
  const labels=referenceLabels(data.referenceRoles,max);
  if(list.some(a=>!a.mime.startsWith('image/')))fail(400,'Reference packs contain images only.');
  if(labels.length&&labels.length!==list.length)fail(400,'Reference roles must match the selected images in order.');
  const usedViews=new Set();
  return list.map((asset,i)=>{
    const ref={id:asset.id,...normalizeReferenceLabel({...labels[i],name:asset.filename})};
    if(!character)delete ref.characterView;
    const view=data.referenceRoles?.[i]?.characterView;
    if(character&&view!=null){
      if(!CHARACTER_VIEWS.has(view)||usedViews.has(view))fail(400,'Choose one photograph per Character angle.');
      usedViews.add(view);ref.characterView=view;
    }
    return ref;
  });
}
function linkedSourceIds(row) {
  const ids=new Set();
  if(row?.source_id&&UUID.test(row.source_id))ids.add(row.source_id);
  try{
    const p=JSON.parse(row?.params||'{}');
    for(const key of ['lastSourceId','maskSourceId','repairSourceId','precisionOriginalId','poseMapSourceId','filmOriginalId','replacementRawOutputId'])
      if(UUID.test(p[key]||''))ids.add(p[key]);
    for(const key of ['referenceSourceIds','transferSourceIds','referenceVideoIds','referenceAudioIds'])
      if(Array.isArray(p[key]))for(const id of p[key])if(UUID.test(id||''))ids.add(id);
    const replacement=p.replacement;
    for(const id of [replacement?.originalSourceId,replacement?.maskSourceId,...(replacement?.referenceSourceIds||[])])
      if(UUID.test(id||''))ids.add(id);
  }catch{}
  return [...ids];
}
async function sourceReferenced(env,owner,id) {
  const jobs=await rows(env,'SELECT source_id,output_id,params FROM jobs WHERE owner_id=?',owner);for(const row of jobs)if(row.output_id===id||linkedSourceIds(row).includes(id))return true;
  const packs=await rows(env,'SELECT refs FROM packs WHERE owner_id=?',owner);for(const pack of packs)if(JSON.parse(pack.refs).some(r=>r.id===id))return true;
  const boards=await rows(env,'SELECT image_ids FROM moodboards WHERE owner_id=?',owner);
  for(const board of boards)if(JSON.parse(board.image_ids).includes(id))return true;
  const quotes=await rows(env,'SELECT source_id,params FROM quotes WHERE owner_id=?',owner);for(const row of quotes)if(linkedSourceIds(row).includes(id))return true;
  return false;
}
async function pruneSource(env,owner,id) {
  if(await sourceReferenced(env,owner,id))return;
  const a=await first(env,"SELECT * FROM assets WHERE id=? AND owner_id=? AND kind='source'",id,owner);if(!a)return;
  if(a.mime===VIDEO_UPLOAD_PENDING){await abandonVideoUpload(env,a,{run});return;}
  await env.LAB_MEDIA.delete(a.object_key);
  if(a.mime?.startsWith('image/'))await env.LAB_MEDIA.delete(galleryThumbnailKey(a));
  await run(env,'DELETE FROM assets WHERE id=? AND owner_id=?',id,owner);
}
async function signedInput(env,url,id,ttl=1800,videoFile=false) {
  const expires=Math.floor(now()/1000)+ttl,key=await derived(env,'input-url',{name:'HMAC',hash:'SHA-256'},['sign']);
  const sig=base(await crypto.subtle.sign('HMAC',key,enc.encode((videoFile?'video:':'')+id+':'+expires)));
  return url.origin+(videoFile?'/video-file/':'/input/')+id+'?expires='+expires+'&signature='+sig;
}
async function publicInput(request,env,url,videoFile=false) {
  const id=uid(url.pathname.split('/')[2]),expires=Number(url.searchParams.get('expires')),signature=url.searchParams.get('signature')||'';
  if(!Number.isInteger(expires)||expires<Math.floor(now()/1000)||expires>Math.floor(now()/1000)+86405||!signature||signature.length>100)fail(403,'Expired input link.');
  const key=await derived(env,'input-url',{name:'HMAC',hash:'SHA-256'},['verify']);let valid=false;
  try{valid=await crypto.subtle.verify('HMAC',key,unbase(signature),enc.encode((videoFile?'video:':'')+id+':'+expires));}catch{}
  if(!valid)fail(403,'Invalid input link.');
  const a=await first(env,videoFile?'SELECT * FROM assets WHERE id=?':"SELECT * FROM assets WHERE id=? AND kind='source'",id);if(!a)fail(404,'Not found.');
  if(videoFile&&!['video/mp4','video/quicktime'].includes(a.mime))fail(404,'Video not found.');
  const owner=await env.OWNER_DB.prepare("SELECT id FROM users WHERE id=? AND role='owner' AND auth_provider='clerk'").bind(a.owner_id).first();
  if(!owner){if(!await isLabCustomer(env,a.owner_id))fail(403,'Access revoked.');await assertCustomerOpen(env,a.owner_id);}
  const response=await media(request,env,a);
  if(videoFile&&url.searchParams.get('download')==='1')response.headers.set('Content-Disposition','attachment; filename="pv-lab-video-'+id+(a.mime==='video/quicktime'?'.mov':'.mp4')+'"');
  return response;
}
async function media(request,env,a) {
  const rangeRequested=request.method==='GET'&&request.headers.has('range');
  const obj=request.method==='HEAD'&&env.LAB_MEDIA.head?await env.LAB_MEDIA.head(a.object_key):await env.LAB_MEDIA.get(a.object_key,rangeRequested?{range:request.headers}:{});
  if(!obj)fail(404,'Stored file is unavailable.');
  // R2 may describe the full object with range metadata even for an ordinary GET.
  // Only an explicit ranged GET may produce a partial-content HTTP response.
  const partial=rangeRequested&&obj.range;
  const h=new Headers({'Content-Type':a.mime,'Accept-Ranges':'bytes','Content-Disposition':`inline; filename="${a.kind==='video'?'parallel-vision-'+a.id+'.mp4':'source-'+a.id+'.'+(a.mime==='image/jpeg'?'jpg':a.mime.split('/')[1])}"`});
  h.set('Content-Length',String(partial?partial.length:obj.size));
  if(partial)h.set('Content-Range',`bytes ${partial.offset}-${partial.offset+partial.length-1}/${obj.size}`);
  return new Response(request.method==='HEAD'?null:obj.body,{status:partial?206:200,headers:h});
}
function jobView(j) {const p=JSON.parse(j.params);return {creditCost:j.estimate_microusd>0?(Number.isSafeInteger(p.customerChargeCredits)&&p.customerChargeCredits>=7?p.customerChargeCredits:creditsForJobUsd(j.estimate_microusd/1000000,p)):null,id:j.id,sourceId:j.source_id,settings:JSON.parse(j.params),status:j.state,outputId:j.output_id,estimatedUsd:j.estimate_microusd>0?j.estimate_microusd/1000000:null,settledUsd:j.settled_cost,providerTaskId:j.provider_id,error:j.error,createdAt:j.created_at,updatedAt:j.updated_at};}
function safeVideoUrl(value) {
  const u=new URL(value);const host=u.hostname.toLowerCase();
  if(u.protocol!=='https:'||u.username||u.password||(u.port&&u.port!=='443')||!(host==='spicyapi.ai'||host.endsWith('.spicyapi.ai')||host==='higgsfield.ai'||host.endsWith('.higgsfield.ai')||host==='fal.media'||host.endsWith('.fal.media')||host==='cdn.fashn.ai'||host==='media.fashn.ai'||host.endsWith('.r2.cloudflarestorage.com')||host.endsWith('.cloudfront.net')))throw new Error('Unexpected provider output location.');
  return u.href;
}
function assetInsert(env,a){
  return stmt(env,'INSERT OR IGNORE INTO assets(id,owner_id,object_key,kind,mime,filename,bytes,created_at) VALUES(?,?,?,?,?,?,?,?)',a.id,a.owner_id,a.object_key,a.kind,a.mime,a.filename,a.bytes,a.created_at);
}
async function completeImageResult(env,j,original,storedBytes){
  const params=JSON.parse(j.params||'{}');let output=original;
  const eighties=eightiesBaseFinish(params);
  const finish=eighties||(params.moodId==='hong-kong-nights'?params.filmFinish:null);
  if(finish){
    params.filmOriginalId=original.id;
    if(eighties)params.filmFinish=EIGHTIES_100_FILM_FINISH;
    try{
      output=await prepareFilmAsset(env,original,finish,{first,remaining:MAX_STORAGE-storedBytes-original.bytes,
        variant:eighties?'eighties':'v10'});
      params.filmFinishStatus=output.id===original.id?'off':'applied';
      if(output.id!==original.id)params.filmFinishRevision=FILM_RENDER_REVISION;
      delete params.filmFinishError;
    }catch(e){
      // A failed optical finish never destroys or re-bills an AI result. The
      // original remains downloadable, and the viewer can retry locally.
      params.filmFinishStatus='failed';params.filmFinishError=String(e.message||'Film processing is unavailable.').slice(0,180);
    }
  }
  await env.LAB_DB.batch([
    assetInsert(env,original),...(output.id!==original.id?[assetInsert(env,output)]:[]),
    stmt(env,"UPDATE jobs SET state='completed',output_id=?,params=json_patch(params,?),remote_url=NULL,error='',updated_at=? WHERE id=? AND owner_id=?",output.id,
      JSON.stringify(params.filmFinishStatus?{
        ...(eighties?{filmFinish:params.filmFinish}:{}),
        filmOriginalId:params.filmOriginalId,filmFinishStatus:params.filmFinishStatus,
        filmFinishError:params.filmFinishError||null,filmFinishRevision:params.filmFinishRevision||null
      }:{}),now(),j.id,j.owner_id)
  ]);
  await ensureGalleryDimensions(env,{...j,params:JSON.stringify(params),output_id:output.id});
}
async function copyResult(env,j,url) {
  let target=safeVideoUrl(url),r;
  for(let i=0;i<4;i++){
    r=await fetch(target,{redirect:'manual',signal:AbortSignal.timeout(JSON.parse(j.params).engine==='video-upscale'?1800000:30000)});
    if(r.status>=300&&r.status<400){const next=r.headers.get('location');if(!next)throw new Error('No output location.');target=safeVideoUrl(new URL(next,target).href);continue;}break;
  }
  if(!r?.ok)throw new Error('Output download failed.');
  const params=JSON.parse(j.params),isImage=params.type==='image';
  const mime=(r.headers.get('content-type')||'').split(';')[0];
  if(isImage?!['image/png','image/jpeg','image/webp'].includes(mime):!['video/mp4','application/octet-stream'].includes(mime))throw new Error('Unexpected output format.');
  const finalMime=isImage?mime:'video/mp4',ext=isImage?({'image/png':'png','image/jpeg':'jpg','image/webp':'webp'}[mime]):'mp4';
  const limit=params.engine==='video-upscale'?MAX_STORAGE:params.mode==='upscale'?256*1024*1024:isImage?MAX_IMAGE:MAX_VIDEO;
  const declared=Number(r.headers.get('content-length')||0);
  if(!Number.isSafeInteger(declared)||declared<0||declared>limit)throw new Error('Output exceeds the archive limit.');
  const stored=await first(env,'SELECT COALESCE(SUM(bytes),0) AS n FROM assets WHERE owner_id=?',j.owner_id);
  if(stored.n>=MAX_STORAGE||(declared>0&&stored.n+declared>MAX_STORAGE))throw new Error('Private archive storage limit reached.');
  const objectKey=`${j.owner_id}/results/${j.id}.${ext}`;let bytes=0;
  if(declared>0&&declared<=16*1024*1024||!env.LAB_MEDIA.createMultipartUpload){
    const buffer=await limitedBody(r,Math.min(limit,16*1024*1024));bytes=buffer.length;
    if(!bytes||isImage&&!sniff(buffer,mime))throw new Error('Invalid image output.');
    if(declared&&bytes!==declared)throw new Error('Incomplete output download.');
    if(stored.n+bytes>MAX_STORAGE)throw new Error('Private archive storage limit reached.');
    await env.LAB_MEDIA.put(objectKey,buffer,{httpMetadata:{contentType:finalMime}});
  }else{
    const upload=await env.LAB_MEDIA.createMultipartUpload(objectKey,{httpMetadata:{contentType:finalMime}});
    const reader=r.body.getReader(),parts=[],prefix=new Uint8Array(12);let prefixUsed=0,verified=!isImage;
    let buffer=new Uint8Array(8*1024*1024),used=0,part=1;
    try{
      while(true){
        const item=await reader.read();if(item.done)break;
        const chunk=item.value;bytes+=chunk.length;if(bytes>limit)throw new Error('Output exceeds archive limit.');if(stored.n+bytes>MAX_STORAGE)throw new Error('Private archive storage limit reached.');
        if(!verified){const n=Math.min(prefix.length-prefixUsed,chunk.length);prefix.set(chunk.subarray(0,n),prefixUsed);prefixUsed+=n;if(prefixUsed===12){if(!sniff(prefix,mime))throw new Error('Invalid image output.');verified=true;}}
        let offset=0;while(offset<chunk.length){const n=Math.min(buffer.length-used,chunk.length-offset);buffer.set(chunk.subarray(offset,offset+n),used);used+=n;offset+=n;if(used===buffer.length){parts.push(await upload.uploadPart(part++,buffer));used=0;}}
      }
      if(!bytes||!verified&&!sniff(prefix.subarray(0,prefixUsed),mime))throw new Error('Invalid or empty output.');
      if(declared&&bytes!==declared)throw new Error('Incomplete output download.');
      if(used)parts.push(await upload.uploadPart(part,buffer.slice(0,used)));
      await upload.complete(parts);
    }catch(e){await reader.cancel().catch(()=>{});await upload.abort().catch(()=>{});throw e;}
  }
  if(isImage){
    await completeImageResult(env,j,{id:j.id,owner_id:j.owner_id,object_key:objectKey,kind:'source',mime:finalMime,filename:'parallel-vision-'+j.id+'.'+ext,bytes,created_at:now()},stored.n);
    if(params.moodId)try{await run(env,'UPDATE lab_mood_performance SET archived_at=COALESCE(archived_at,?) WHERE job_id=?',now(),j.id);}catch{}
    return;
  }
  await env.LAB_DB.batch([
    stmt(env,'INSERT OR IGNORE INTO assets(id,owner_id,object_key,kind,mime,filename,bytes,created_at) VALUES(?,?,?,?,?,?,?,?)',j.id,j.owner_id,objectKey,isImage?'source':'video',finalMime,'parallel-vision-'+j.id+'.'+ext,bytes,now()),
    stmt(env,"UPDATE jobs SET state='completed',output_id=?,remote_url=NULL,error='',updated_at=? WHERE id=?",j.id,now(),j.id)
  ]);
}

async function storeRemoteImage(env,owner,url,prefix='fal-image'){
  let target=safeVideoUrl(url),response;
  for(let i=0;i<4;i++){
    response=await fetch(target,{redirect:'manual',signal:AbortSignal.timeout(30000)});
    if(response.status>=300&&response.status<400){const next=response.headers.get('location');if(!next)throw new Error('No image output location.');target=safeVideoUrl(new URL(next,target).href);continue;}break;
  }
  if(!response?.ok)throw new Error('Image output download failed.');
  const mime=(response.headers.get('content-type')||'').split(';')[0];
  if(!['image/png','image/jpeg','image/webp'].includes(mime))throw new Error('Unexpected pose preview format.');
  const bytes=await limitedBody(response,MAX_IMAGE);
  if(!bytes.length||!sniff(bytes,mime))throw new Error('Invalid pose preview image.');
  const stored=await first(env,'SELECT COALESCE(SUM(bytes),0) AS n FROM assets WHERE owner_id=?',owner);
  if(stored.n+bytes.length>MAX_STORAGE)throw new Error('Private archive storage limit reached.');
  const id=crypto.randomUUID(),ext=mime==='image/jpeg'?'jpg':mime.split('/')[1],objectKey=`${owner}/sources/${id}.${ext}`;
  await env.LAB_MEDIA.put(objectKey,bytes,{httpMetadata:{contentType:mime}});
  try{await run(env,"INSERT INTO assets(id,owner_id,object_key,kind,mime,filename,bytes,created_at) VALUES(?,?,?,'source',?,?,?,?)",id,owner,objectKey,mime,prefix+'-'+id+'.'+ext,bytes.length,now());}
  catch(e){await env.LAB_MEDIA.delete(objectKey);throw e;}
  return id;
}
async function createFalPoseMap(env,owner,url,poseAsset,existingId=null){
  if(existingId){
    const existing=await source(env,owner,existingId);if(!existing.mime.startsWith('image/'))fail(400,'Pose map must be an image.');return existing;
  }
  const poseUrl=await signedInput(env,url,poseAsset.id,86400);
  const completed=await falAwait(FAL_DWPOSE,env.FAL_KEY,{image_url:poseUrl,draw_mode:'full-pose'},{timeoutMs:45000,pollMs:750});
  const output=completed.result?.image?.url;if(typeof output!=='string'||!output)throw new Error('fal.ai DWPose completed without a pose image.');
  const id=await storeRemoteImage(env,owner,output,'dwpose');
  return source(env,owner,id);
}
// Stage original image bytes with the provider before quoting. No generation here.
const MAX_PROVIDER_IMAGE = 10 * 1024 * 1024;
const FILE_URI = /^spicy:\/\/f\/fil_[A-Za-z0-9_-]{8,128}$/;
function validUploadUrl(value) {
  let u;try{u=new URL(value);}catch{throw new Error('Invalid upload ticket URL.');}
  const host=u.hostname.toLowerCase();
  if(u.protocol!=='https:'||u.username||u.password||(u.port&&u.port!=='443')||
    !(host.endsWith('.r2.cloudflarestorage.com')||host==='spicyapi.ai'||host.endsWith('.spicyapi.ai')))
    throw new Error('Unexpected provider upload location.');
  return u.href;
}
// Reference preparation only; never pass a quote or paid task submission here.
// A lost upload-ticket response may leave one unused ticket to expire. SpicyAPI
// ignores idempotency keys on ticket creation; committing the same file is idempotent.
// https://docs.spicyapi.ai/docs/media and https://docs.spicyapi.ai/docs/idempotency
async function referencePreparationStep(stage,deadline,operation) {
  for(let attempt=1;;attempt++){
    const remaining=deadline-now();
    if(remaining<=0)throw new Error(stage+' exceeded the reference preparation time limit.');
    try{return await operation(Math.min(20000,remaining));}
    catch(error){
      const busy=error?.referenceFailure==='verification_busy';
      const delay=busy?Math.max(1000*2**(attempt-1),error.referenceRetryAfterMs):500;
      const retry=error?.referenceRetryable===true&&attempt<(busy?4:2)&&delay<=10000&&deadline-now()>delay+500;
      console.warn('PV LAB reference preparation',{stage,attempt,outcome:retry?'retry':'failed',
        kind:error?.referenceFailure||'rejected',httpStatus:error?.referenceHttpStatus||null,
        providerCode:error?.referenceCode??null,delayMs:retry?delay:null});
      if(!retry){
        if(busy)throw new HttpError(503,'Your photos are still being verified. Try checking the price again in a moment. No generation was submitted and no credits were used.');
        const failure=new Error(stage+': '+cleanProviderDetail(error?.message||'Provider request failed.'));
        failure.referenceExpired=stage==='Upload commit'&&(error?.referenceHttpStatus===404||
          (error?.referenceHttpStatus===409&&/expired/i.test(error.message)));
        throw failure;
      }
      await new Promise(resolve=>setTimeout(resolve,delay));
    }
  }
}
async function stageImageReferences(env,owner,ids,key,max=10,maxPixels=0,builtIn=[],forceFresh=false,deadline=now()+100000) {
  const assets=[...(ids.length?await sources(env,owner,ids,max):[]),...builtIn];
  if(assets.length>max)fail(400,'Too many image references for this model.');
  // Validate the entire batch before any transfer. Keep the private originals unchanged.
  for(const a of assets)if(!['image/jpeg','image/png','image/webp'].includes(a.mime)||a.bytes<=0||a.bytes>MAX_PROVIDER_IMAGE)
    fail(400,'SpicyAPI image uploads are limited to 10 MiB per file. Prepare a working copy in the Lab before requesting a price. Your original remains unchanged. No generation was submitted.');
  // Provider file URIs last about a day; reuse only the owner's exact bytes,
  // under the same API key, well before the confirmed expiration.
  const keyHashBytes=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key)));
  const providerKeyFingerprint=Array.from(keyHashBytes,x=>x.toString(16).padStart(2,'0')).join('');
  const result=new Array(assets.length);let cursor=0,stopped=false;
  const work=async()=>{
    while(!stopped){
      const i=cursor++;if(i>=assets.length)return;
      try{
        const a=assets[i];let bytes;
        if(a.data)bytes=Uint8Array.from(atob(a.data),c=>c.charCodeAt(0));
        else{
          const object=await env.LAB_MEDIA.get(a.object_key);
          if(!object)throw new Error('Stored reference image is unavailable.');
          bytes=await limitedBody(new Response(object.body),MAX_PROVIDER_IMAGE);
        }
        if(bytes.length!==a.bytes||!sniff(bytes,a.mime))throw new Error('Stored reference image failed verification.');
        const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
        const referenceKey=(a.data?'builtin:':'asset:')+(a.name||a.id||'')+':'+digest;
        if(maxPixels){
          let dimensions;
          try{dimensions=storedImageDimensions(bytes,a.mime);}
          catch{fail(400,'Cannot verify the reference dimensions. Upload a valid image before pricing; no generation submitted.');}
          if(dimensions.width*dimensions.height>maxPixels)
            fail(400,'Seedream accepts at most 36 megapixels per input image. PV Lab must prepare a resized working copy first. Reload the editor and try again. No paid generation was submitted.');
        }
        const existing=await first(env,
          'SELECT uri,expires_at FROM lab_spicy_reference_cache WHERE owner_id=? AND provider_key_fingerprint=? AND ref_key=? AND expires_at>?',
          owner,providerKeyFingerprint,referenceKey,now());
        if(!forceFresh&&existing?.expires_at>now()+15*60000&&FILE_URI.test(existing.uri)){result[i]=existing.uri;continue;}
        // A bare file ID records a successful PUT awaiting verification. It is never a model input.
        const pending=!forceFresh&&/^fil_[A-Za-z0-9_-]{8,128}$/.test(existing?.uri||'');
        const reference=i<ids.length?'Uploaded photo '+(i+1):'Built-in mood reference '+(i-ids.length+1);
        const upload=()=>transferReference(bytes,a,key,deadline,reference);
        let ticket=pending?{fileId:existing.uri,expiresAt:existing.expires_at}:await upload();
        const commit=()=>referencePreparationStep('Upload commit',deadline,timeoutMs=>vendorRequest('/files/'+ticket.fileId+'/commit',key,undefined,undefined,'POST',timeoutMs));
        let committed;
        try{
          try{committed=await commit();}
          catch(error){
            if(!pending||!error.referenceExpired)throw error;
            ticket=await upload();committed=await commit();
          }
        }catch(error){
          if(error instanceof HttpError&&error.status===503){
            // A concurrent verifier may already have published a ready URI. Keep that winner.
            try{await run(env,`INSERT INTO lab_spicy_reference_cache(owner_id,provider_key_fingerprint,ref_key,uri,expires_at,touched_at) VALUES(?,?,?,?,?,?)
              ON CONFLICT(owner_id,provider_key_fingerprint,ref_key) DO UPDATE SET uri=excluded.uri,expires_at=excluded.expires_at,touched_at=excluded.touched_at
              WHERE lab_spicy_reference_cache.uri NOT LIKE 'spicy://%' OR lab_spicy_reference_cache.expires_at<=?`,
              owner,providerKeyFingerprint,referenceKey,ticket.fileId,ticket.expiresAt,now(),now()+15*60000);}catch{}
          }
          throw error;
        }
        if(!committed||committed.status!=='ready'||committed.fileId!==ticket.fileId||
          committed.bytes!==bytes.length||committed.contentType!==a.mime||!FILE_URI.test(committed.uri||'')||
          committed.uri!=='spicy://f/'+ticket.fileId||!Number.isFinite(Date.parse(committed.expiresAt))||
          Date.parse(committed.expiresAt)<=now()+600000)throw new Error('Provider has not verified a usable reference upload.');
        if(typeof committed.sha256!=='string'||committed.sha256.toLowerCase()!==digest)
          throw new Error('Provider reference checksum does not match the original image.');
        // Only a fully verified URI can replace the pending file ID and be used for pricing.
        // A failed cache write must not block the already verified image transfer.
        try{
          await run(env,
            'INSERT INTO lab_spicy_reference_cache(owner_id,provider_key_fingerprint,ref_key,uri,expires_at,touched_at) VALUES(?,?,?,?,?,?) ON CONFLICT(owner_id,provider_key_fingerprint,ref_key) DO UPDATE SET uri=excluded.uri,expires_at=excluded.expires_at,touched_at=excluded.touched_at',
            owner,providerKeyFingerprint,referenceKey,committed.uri,Math.min(Date.parse(committed.expiresAt),now()+12*3600000),now());
        }catch{}
        result[i]=committed.uri;
      }catch(e){stopped=true;throw e;}
    }
  };
  const attempts=await Promise.allSettled(Array.from({length:Math.min(3,assets.length)},()=>work()));
  const failure=attempts.find(r=>r.status==='rejected');
  // Validation failures must remain actionable 400s, not generic provider 502s.
  if(failure?.reason instanceof HttpError&&[400,503].includes(failure.reason.status))throw failure.reason;
  if(failure){
    const detail=cleanProviderDetail(failure.reason?.message||'Upload timed out.').replace(/\s*No (?:new )?generation was submitted(?: by this request)?\./gi,'');
    fail(502,'Reference preparation failed: '+detail+' No generation was submitted.');
  }
  return result;
}
async function transferReference(bytes,a,key,deadline,reference){
  const ticket=await referencePreparationStep('Upload ticket',deadline,timeoutMs=>vendorRequest('/common/upload-url',key,{contentType:a.mime,bytes:bytes.length},undefined,'POST',timeoutMs));
  if(!ticket||!/^fil_[A-Za-z0-9_-]{8,128}$/.test(ticket.fileId||'')||ticket.method!=='PUT'||
    !Number.isSafeInteger(ticket.maxBytes)||ticket.maxBytes<bytes.length||
    !Number.isFinite(Date.parse(ticket.expiresAt))||Date.parse(ticket.expiresAt)<=now()+30000)
    throw new Error('Provider did not return a usable upload ticket.');
  const target=validUploadUrl(ticket.uploadUrl),headers=new Headers(ticket.headers);
  if(headers.has('authorization')||headers.has('cookie')||headers.get('content-type')!==a.mime||
    headers.get('content-length')!==String(bytes.length))throw new Error('Provider upload headers do not match the reference file.');
  // Retry only identical bytes, signed URL and headers; never retry task creation.
  await referencePreparationStep('Reference transfer',deadline,async timeoutMs=>{
    let put;
    try{put=await fetch(target,{method:'PUT',headers,body:bytes,redirect:'manual',signal:AbortSignal.timeout(timeoutMs)});}
    catch(error){
      const e=new Error('The provider upload connection failed.');
      e.referenceRetryable=true;e.referenceFailure=error?.name==='TimeoutError'||error?.name==='AbortError'?'timeout':'transport';throw e;
    }
    try{await put.body?.cancel();}catch{}
    if(!put.ok){
      const e=new Error(reference+' could not be transferred (HTTP '+put.status+').');
      e.referenceHttpStatus=put.status;e.referenceFailure='http';e.referenceRetryable=[408,500,502,503,504].includes(put.status);throw e;
    }
  });
  return {fileId:ticket.fileId,expiresAt:Date.parse(ticket.expiresAt)};
}
function cleanProviderDetail(value) {
  return (typeof value==='string'||typeof value==='number')?String(value)
    .replace(/https?:\/\/[^\s"'<>]+/gi,'[redacted URL]')
    .replace(/Bearer\s+\S+|sk-spicy-[A-Za-z0-9_-]+/gi,'[redacted credential]')
    .replace(/[\u0000-\u001f\u007f]+/g,' ').trim().slice(0,600):'';
}
function providerFailure(result) {
  const code=cleanProviderDetail(result?.errorCode??result?.error_code??result?.failCode??result?.error?.code);
  const message=cleanProviderDetail(result?.errorMessage??result?.error_message??result?.failMsg??result?.error?.message??(typeof result?.error==='string'?result.error:''));
  const requestId=cleanProviderDetail(result?.request_id??result?.requestId);
  return 'SpicyAPI reported '+cleanProviderDetail(result?.state||'failed')+(code?' ['+code+']':'')+': '+
    (message||'No specific failure reason was supplied by the provider.')+(requestId?' Request: '+requestId:'')+
    ' | No new generation was submitted.';
}
async function backfillFailureDetails(env) {
  const jobs=await rows(env,"SELECT * FROM jobs WHERE state='failed' AND provider_id IS NOT NULL AND error=? AND created_at>? ORDER BY created_at DESC LIMIT 3",'The provider ended this job without a downloadable result. Check its dashboard for billing details.',now()-86400000);
  for(const job of jobs){
    const owner=await env.OWNER_DB.prepare("SELECT id FROM users WHERE id=? AND role='owner' AND auth_provider='clerk'").bind(job.owner_id).first();
    if(!owner&&!await isLabCustomer(env,job.owner_id))continue;
    try{
      const c=await config(env,job.owner_id);if(!c)continue;
      const result=await vendorRequest('/jobs/recordInfo?taskId='+encodeURIComponent(job.provider_id),await decryptKey(env,c.encrypted_key));
      if(['failed','cancelled','canceled','expired'].includes(result.state))await run(env,"UPDATE jobs SET error=? WHERE id=? AND state='failed'",providerFailure(result),job.id);
    }catch{}
  }
}


function geminiEstimateMicros(p){
  if(p.engine==='gemini21')return NANO21_STANDARD_MICROS[p.resolution];
  const standard=p.resolution==='4k'?240000:134000;
  return p.processing==='batch'?Math.ceil(standard/2):standard;
}
function standardBase64(bytes){
  let out='';const a=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes);
  for(let i=0;i<a.length;i+=0x8000)out+=String.fromCharCode(...a.subarray(i,Math.min(i+0x8000,a.length)));
  return btoa(out);
}
async function falImageBytes(env,a){
  if(!['image/jpeg','image/png','image/webp'].includes(a.mime))fail(400,'FAL image inputs must be JPG, PNG or WebP.');
  const obj=await env.LAB_MEDIA.get(a.object_key);if(!obj)fail(404,'A FAL input image is missing from private storage.');
  const bytes=new Uint8Array(await new Response(obj.body).arrayBuffer());if(bytes.length!==a.bytes||!sniff(bytes,a.mime))fail(409,'A stored FAL input image failed verification.');
  return bytes;
}
async function falImageDataUri(env,a){
  const bytes=await falImageBytes(env,a);
  return {url:'data:'+a.mime+';base64,'+standardBase64(bytes),bytes:bytes.length};
}
async function readFalUpscaleSource(env,owner,id){
  const asset=await source(env,owner,id);
  if(!['image/jpeg','image/png','image/webp'].includes(asset.mime)||asset.bytes<=0||asset.bytes>MAX_IMAGE)fail(400,'Upscale needs one PNG, JPEG or WebP source up to 20 MiB.');
  const object=await env.LAB_MEDIA.get(asset.object_key);if(!object)fail(404,'The upscale source is missing from private storage.');
  const bytes=await limitedBody(new Response(object.body),MAX_IMAGE);
  if(bytes.length!==asset.bytes||!sniff(bytes,asset.mime))fail(409,'The stored upscale source failed verification. Upload it again.');
  let dimensions;try{dimensions=storedImageDimensions(bytes,asset.mime);}catch(e){fail(400,e.message);}
  const sha256=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
  return {asset,bytes,dimensions,sha256};
}
function geminiImagePart(response){
  const candidates=response?.candidates||[];
  for(const candidate of candidates)for(const part of candidate?.content?.parts||[]){
    const d=part.inlineData||part.inline_data;
    if(d?.data&&typeof d.data==='string'&&/^image\/(png|jpeg|webp)$/i.test(d.mimeType||d.mime_type||''))return {data:d.data,mime:(d.mimeType||d.mime_type).toLowerCase()};
  }
  return null;
}
async function geminiFetch(env,path,{method='GET',body:payload,timeout=60000}={}){
  if(!env.GEMINI_API_KEY)fail(503,'Gemini API key is not configured on this Worker.');
  let r;
  try{
    // Workers supports manual/follow redirects, but rejects redirect:'error'
    // before any network request. Never forward the provider key to a redirect.
    r=await fetch(GEMINI_API+path,{method,headers:{'x-goog-api-key':env.GEMINI_API_KEY,'Accept':'application/json',...(payload?{'Content-Type':'application/json'}:{})},body:payload?JSON.stringify(payload):undefined,signal:AbortSignal.timeout(timeout),redirect:'manual'});
  }catch{
    const e=new HttpError(502,'Gemini request could not be confirmed. Check Google AI Studio usage before retrying to avoid a duplicate charge.');e.definite=false;throw e;
  }
  if(r.status>=300&&r.status<400){
    await r.body?.cancel().catch(()=>{});
    const e=new HttpError(502,'Gemini API returned an unexpected redirect. It was not followed. Check Google AI Studio usage before retrying to avoid a duplicate charge.');e.definite=false;throw e;
  }
  // If Google's headers arrived but reading the response fails, the request
  // could still have generated an image. Do not classify it as a free failure.
  let raw;try{raw=await r.text();}
  catch{const e=new HttpError(502,'Gemini response could not be confirmed. Check the original provider activity before retrying.');e.definite=false;throw e;}
  let data=null;try{data=raw?JSON.parse(raw):{};}catch{}
  if(!r.ok||!data){
    const detail=String(data?.error?.message||('HTTP '+r.status)).replace(/[\r\n]+/g,' ').slice(0,500);
    const e=new HttpError(r.status>=400&&r.status<500?422:502,'Gemini API: '+detail);
    // Google explicitly rejected HTTP 429 (RESOURCE_EXHAUSTED). No image
    // generation was accepted. Treat it as failed, refund customer credits,
    // and free the provider spending slot, NOT as an unknown paid request.
    // HTTP 408/network timeouts remain uncertain and are never replayed.
    e.definite=r.status===429||(r.status>=400&&r.status<500&&r.status!==408);
    throw e;
  }
  return data;
}
async function geminiParts(env,owner,p,referenceSourceIds=[]){
  const ids=Array.isArray(referenceSourceIds)?referenceSourceIds:[];
  await validateImageReplacement(env,owner,{referenceSourceIds:ids},p,{fail,source,falImageBytes,storedImageDimensions});
  if(ids.length>10)fail(400,'Nano Banana accepts up to 10 uploaded image references in this Lab.');
  const refs=ids.length?await sources(env,owner,ids):[];p.referenceSourceIds=refs.map(a=>a.id);
  const parts=[{text:assembledPrompt(p)}];
  const builtIn=builtInMoodReferences(p);
  let total=builtIn.reduce((n,a)=>n+a.bytes,0);
  for(let i=0;i<refs.length;i++){
    const a=refs[i];if(!['image/jpeg','image/png','image/webp'].includes(a.mime))fail(400,'Nano Banana Pro references must be JPG, PNG or WebP.');
    total+=a.bytes;if(total>14*1024*1024)fail(413,'Nano Banana Pro references exceed the 14 MiB inline-input limit for this Lab. Use fewer or smaller reference images.');
    const obj=await env.LAB_MEDIA.get(a.object_key);if(!obj)fail(404,'A reference image is missing from private storage.');
    const bytes=new Uint8Array(await obj.arrayBuffer());if(bytes.length!==a.bytes||!sniff(bytes,a.mime))fail(409,'A stored reference image failed verification.');
    const label=p.referenceRoles?.[i],note=[label?.role&&label.role!=='none'?label.role:'',label?.note||''].filter(Boolean).join('. ');
    if(note)parts.push({text:'Reference '+(i+1)+': '+note});
    parts.push({inlineData:{mimeType:a.mime,data:standardBase64(bytes)}});
  }
  for(const a of builtIn)parts.push({inlineData:{mimeType:a.mime,data:a.data}});
  return {parts,refs,totalBytes:total};
}
// The Gemini REST responseFormat.image fields are enums, NOT display strings.
// Sending "2K" or "16:9" produces a confirmed HTTP 400, as observed in PV LAB.
const GEMINI_RESPONSE_SIZES=Object.freeze({
  '1k':'IMAGE_SIZE_ONE_K','2k':'IMAGE_SIZE_TWO_K','4k':'IMAGE_SIZE_FOUR_K'
});
const GEMINI_RESPONSE_RATIOS=Object.freeze({
  '1:1':'ASPECT_RATIO_ONE_BY_ONE','2:3':'ASPECT_RATIO_TWO_BY_THREE',
  '3:2':'ASPECT_RATIO_THREE_BY_TWO','3:4':'ASPECT_RATIO_THREE_BY_FOUR',
  '4:3':'ASPECT_RATIO_FOUR_BY_THREE','4:5':'ASPECT_RATIO_FOUR_BY_FIVE',
  '5:4':'ASPECT_RATIO_FIVE_BY_FOUR','9:16':'ASPECT_RATIO_NINE_BY_SIXTEEN',
  '16:9':'ASPECT_RATIO_SIXTEEN_BY_NINE','21:9':'ASPECT_RATIO_TWENTY_ONE_BY_NINE'
});
function geminiGenerateRequest(p,parts){
  const image={imageSize:GEMINI_RESPONSE_SIZES[p.resolution]};
  if(p.aspectRatio&&p.aspectRatio!=='auto')image.aspectRatio=GEMINI_RESPONSE_RATIOS[p.aspectRatio];
  if(!image.imageSize||(p.aspectRatio&&p.aspectRatio!=='auto'&&!image.aspectRatio))
    fail(400,'Unsupported Nano Banana Pro image size or ratio.');
  return {contents:[{role:'user',parts}],generationConfig:{responseModalities:['IMAGE'],responseFormat:{image}}};
}
async function saveGeminiImage(env,j,response){
  const part=geminiImagePart(response);if(!part)throw new Error('Gemini completed without an image output.');
  let bytes;try{bytes=Uint8Array.from(atob(part.data),x=>x.charCodeAt(0));}catch{throw new Error('Gemini returned invalid image data.');}
  if(!bytes.length||bytes.length>MAX_IMAGE||!sniff(bytes,part.mime))throw new Error('Gemini returned an invalid or oversized image.');
  const stored=await first(env,'SELECT COALESCE(SUM(bytes),0) AS n FROM assets WHERE owner_id=?',j.owner_id);
  if(stored.n+bytes.length>MAX_STORAGE)throw new Error('Private archive storage limit reached.');
  const ext=part.mime==='image/jpeg'?'jpg':part.mime.split('/')[1],objectKey=`${j.owner_id}/results/${j.id}.${ext}`;
  await env.LAB_MEDIA.put(objectKey,bytes,{httpMetadata:{contentType:part.mime}});
  await completeImageResult(env,j,{id:j.id,owner_id:j.owner_id,object_key:objectKey,kind:'source',mime:part.mime,filename:'parallel-vision-'+j.id+'.'+ext,bytes:bytes.length,created_at:now()},stored.n);
}
async function refreshGeminiJob(env,j,p){
  if(p.processing!=='batch'||!j.provider_id)return;
  const lock=await run(env,'UPDATE jobs SET last_poll=? WHERE id=? AND last_poll<?',now(),j.id,now()-8000);if(!lock.meta.changes)return;
  let status;
  try{status=await geminiFetch(env,'/'+j.provider_id,{timeout:20000});}
  catch(e){await run(env,'UPDATE jobs SET error=? WHERE id=?','Gemini polling: '+String(e.message).slice(0,300),j.id);return;}
  const state=status?.metadata?.state||status?.state||'JOB_STATE_PENDING';
  if(state==='JOB_STATE_SUCCEEDED'){
    const responses=status?.response?.inlinedResponses||status?.dest?.inlinedResponses||[];
    const siblings=await rows(env,"SELECT * FROM jobs WHERE owner_id=? AND provider_id=? AND state IN ('queued','running','saving') ORDER BY created_at,id",j.owner_id,j.provider_id);
    for(let i=0;i<siblings.length;i++){
      const row=siblings[i],idx=Number(JSON.parse(row.params||'{}').batchIndex??i),entry=responses[idx];
      try{
        if(entry?.error)throw new Error(entry.error.message||JSON.stringify(entry.error));
        await saveGeminiImage(env,row,entry?.response||entry);
      }catch(e){await run(env,"UPDATE jobs SET state='failed',error=?,updated_at=? WHERE id=?",String(e.message||'Gemini batch image failed.').slice(0,500),now(),row.id);}
    }
    return;
  }
  if(['JOB_STATE_FAILED','JOB_STATE_CANCELLED','JOB_STATE_EXPIRED'].includes(state)){
    const msg=String(status?.error?.message||('Gemini batch ended with '+state)).slice(0,500);
    await run(env,"UPDATE jobs SET state='failed',error=?,updated_at=? WHERE owner_id=? AND provider_id=? AND state IN ('queued','running','saving')",msg,now(),j.owner_id,j.provider_id);return;
  }
  await run(env,"UPDATE jobs SET state=?,error='',updated_at=? WHERE owner_id=? AND provider_id=? AND state IN ('queued','running')",state==='JOB_STATE_RUNNING'?'running':'queued',now(),j.owner_id,j.provider_id);
}

function falOutputUrl(result,isVideo){
  return isVideo?(result?.video?.url||result?.videos?.find?.(x=>typeof x?.url==='string'&&x.url)?.url):(result?.images?.find?.(x=>typeof x?.url==='string'&&x.url)?.url||result?.image?.url);
}
// A completed HTTP 200 is not a usable edit when fal.ai explicitly flags
// its inpainting image as blocked. The existing D1 failed-state trigger refunds
// customer credits exactly once; delete spend to release the owner budget hold.
async function rejectBlockedFalEdit(env,j,p,result){
  if(!isBlockedFalInpaintingResult(p,result))return false;
  const message='The image provider blocked this edit and returned an unusable result. Any charged PV LAB credits were refunded automatically.';
  await env.LAB_DB.batch([
    stmt(env,"UPDATE jobs SET state='failed',error=?,updated_at=? WHERE id=? AND state IN ('queued','running','saving')",message,now(),j.id),
    stmt(env,'DELETE FROM spend WHERE job_id=?',j.id)
  ]);
  return true;
}
async function recoverFalOutput(env,j,p){
  if(!env.FAL_KEY||!j.provider_id)return false;
  const endpoint=p.model||FAL_CONTROLLED_POSE;
  const result=await falResult(endpoint,env.FAL_KEY,j.provider_id);
  if(await rejectBlockedFalEdit(env,j,p,result))return true;
  const output=falOutputUrl(result,p.type==='video');
  if(typeof output!=='string'||!output)return false;
  const safe=safeVideoUrl(output);
  await env.LAB_DB.batch([
    stmt(env,"UPDATE jobs SET state='saving',remote_url=?,error='',updated_at=? WHERE id=?",safe,now(),j.id),
    stmt(env,'INSERT OR IGNORE INTO spend(job_id,owner_id,estimate_microusd,created_at) VALUES(?,?,?,?)',j.id,j.owner_id,j.estimate_microusd,j.created_at)
  ]);
  await copyResult(env,j,safe);
  return true;
}
async function deleteJobRecord(env,owner,j){
  if(ACTIVE.has(j.state))fail(409,'Active or uncertain jobs cannot be deleted.');
  const linked=linkedSourceIds(j);
  await run(env,'DELETE FROM jobs WHERE id=? AND owner_id=?',j.id,owner);
  if(j.quote_id)await run(env,'DELETE FROM quotes WHERE id=?',j.quote_id);
  if(j.output_id){
    const a=await first(env,'SELECT * FROM assets WHERE id=? AND owner_id=?',j.output_id,owner);
    if(a){
      if(a.kind==='source')await pruneSource(env,owner,a.id);
      else{await env.LAB_MEDIA.delete(a.object_key);if(a.mime?.startsWith('image/'))await env.LAB_MEDIA.delete(galleryThumbnailKey(a));await run(env,'DELETE FROM assets WHERE id=?',a.id);}
    }
  }
  for(const sourceId of linked)await pruneSource(env,owner,sourceId);
}
async function refreshFalJob(env,j,p){
  let resultPhase=false;
  if(!env.FAL_KEY){await run(env,"UPDATE jobs SET error=?,updated_at=? WHERE id=?",'fal.ai is not configured on the Lab backend. The existing request remains active.',now(),j.id);return;}
  const lock=await run(env,'UPDATE jobs SET last_poll=? WHERE id=? AND last_poll<?',now(),j.id,now()-8000);if(!lock.meta.changes)return;
  try{
    const endpoint=p.model||FAL_CONTROLLED_POSE,status=await falStatus(endpoint,env.FAL_KEY,j.provider_id),state=String(status?.status||'').toUpperCase();
    if(state==='COMPLETED'){
      resultPhase=true;
      const result=await falResult(endpoint,env.FAL_KEY,j.provider_id),isVideo=p.type==='video';
      if(await rejectBlockedFalEdit(env,j,p,result))return;
      const output=falOutputUrl(result,isVideo);
      if(typeof output!=='string'||!output)throw new Error('fal.ai completed without a compatible '+(isVideo?'video':'image')+' output.');
      const safe=safeVideoUrl(output);
      await run(env,"UPDATE jobs SET state='saving',remote_url=?,error='',updated_at=? WHERE id=?",safe,now(),j.id);
      await copyResult(env,j,safe);return;
    }
    if(['FAILED','CANCELLED','CANCELED'].includes(state)){
      try{if(await recoverFalOutput(env,j,p))return;}catch{}
      const bits=[];
      const rawDetail=status?.error??status?.detail??status?.message;
      if(rawDetail){
        const detail=typeof rawDetail==='string'?rawDetail:(Array.isArray(rawDetail)?rawDetail.map(item=>typeof item==='string'?item:item&&typeof item==='object'?[Array.isArray(item.loc)?item.loc.join('.'):'',item.msg||item.message||'',item.type||''].filter(Boolean).join(': '):String(item)).filter(Boolean).join(' | '):JSON.stringify(rawDetail));
        if(detail)bits.push(String(detail));
      }
      if(Array.isArray(status?.logs))for(const item of status.logs){
        const msg=typeof item==='string'?item:item?.message||item?.msg;
        if(typeof msg==='string'&&msg.trim()&&!bits.includes(msg.trim()))bits.push(msg.trim());
      }
      if(!bits.length||bits.every(x=>/provider rejected the request/i.test(x))){
        try{await falResult(endpoint,env.FAL_KEY,j.provider_id);}
        catch(resultError){
          const msg=String(resultError?.message||'').replace(/^fal\.ai:\s*/,'').trim();
          if(msg&&!bits.includes(msg))bits.push(msg);
        }
      }
      const prefix=p.engine==='soulpro'?'Soul Pro / '+(p.soulProModel==='ideogram45'?'Ideogram 4.5':'FLUX Kontext Max')+': ':'fal.ai: ';
      const message=(prefix+(bits.filter(Boolean).join(' | ')||'Provider ended the request without an output.')).replace(/[\r\n]+/g,' ').slice(0,900);
      await env.LAB_DB.batch([
        stmt(env,"UPDATE jobs SET state='failed',error=?,updated_at=? WHERE id=?",message,now(),j.id),
        stmt(env,'DELETE FROM spend WHERE job_id=?',j.id)
      ]);return;
    }
    await run(env,"UPDATE jobs SET state=?,error='',updated_at=? WHERE id=?",state==='IN_PROGRESS'?'running':'queued',now(),j.id);
  }catch(e){
    const raw=String(e?.message||'fal.ai polling error').replace(/[\r\n]+/g,' ').slice(0,400);
    const detail=/^fal\.ai(?:\s|:)/.test(raw)?raw:'fal.ai: '+raw;
    // A queue lookup/auth/routing error says nothing about the paid job's outcome.
    // Only a completed request's explicit result rejection is terminal here.
    if(resultPhase&&e.status===422){
      await env.LAB_DB.batch([
        stmt(env,"UPDATE jobs SET state='failed',error=?,updated_at=? WHERE id=?",detail,now(),j.id),
        stmt(env,'DELETE FROM spend WHERE job_id=?',j.id)
      ]);
      return;
    }
    await run(env,'UPDATE jobs SET error=?,updated_at=? WHERE id=?',detail,now(),j.id);
  }
}

async function refreshJob(env,j,ctx=null,forcedByBoundCallback=false) {
  if(!j.provider_id||!['queued','running','saving','uncertain'].includes(j.state))return;
  const params=JSON.parse(j.params||'{}');
  // Reconcile only an acknowledged task, never submit or infer a refund.
  // Unknown IDs and every other provider retain their existing review policy.
  if(j.state==='uncertain'&&!['higgsfield','spicy','spicyapi'].includes(params.provider))return;
  if(params.provider==='openrouter'){if(j.state==='saving'){const lock=await run(env,'UPDATE jobs SET last_poll=? WHERE id=? AND last_poll<?',now(),j.id,now()-8000);if(lock.meta.changes)try{await saveFlashResult(env,j);}catch(e){await run(env,'UPDATE jobs SET error=? WHERE id=?','Archive retry: '+String(e.message).slice(0,300),j.id);}}return;}if(params.provider==='gemini')return refreshGeminiJob(env,j,params);
  if(j.state==='saving'&&j.remote_url){
    const saveLock=await run(env,'UPDATE jobs SET last_poll=? WHERE id=? AND last_poll<?',now(),j.id,now()-8000);if(!saveLock.meta.changes)return;
    try{await copyResult(env,j,j.remote_url);}
    catch(e){const detail=String(e?.message||'temporary archive error').replace(/[\r\n]/g,' ').slice(0,220);await run(env,'UPDATE jobs SET error=?,updated_at=? WHERE id=?','Archive retry: '+detail+' The provider result is safe; generation slots are released while saving retries.',now(),j.id);}
    return;
  }
  if(params.provider==='higgsfield'){
    const knownStatus={...params,statusUrl:params.statusUrl||'/requests/'+encodeURIComponent(j.provider_id)+'/status'};
    return refreshHiggsfield(env,j,knownStatus,hfDeps());
  }
  if(params.provider==='fal')return refreshFalJob(env,j,params);
  if(params.provider==='fashn')return refreshFashionJob(env,j,{run,stmt,copyResult});
  const lock=await run(env,'UPDATE jobs SET last_poll=? WHERE id=? AND last_poll<?',now(),j.id,now()-(forcedByBoundCallback?1000:8000));
  if(!lock.meta.changes)return;
  try {
    const c=await config(env,j.owner_id);if(!c)return;
    const key=await decryptKey(env,c.encrypted_key);
    const result=await vendorRequest('/jobs/recordInfo?taskId='+encodeURIComponent(j.provider_id),key);
    // SpicyAPI may report a terminal output before final billing is readable.
    // A null/overprecise/malformed cost must not strand an already-paid video.
    // Unknown settlement is left NULL for later financial reconciliation.
    if(result.settled===true){
      const cost=settledProviderCostMicros(result.cost);
      if(cost!==null)await run(env,'UPDATE jobs SET settled_cost=? WHERE id=?',cost/1000000,j.id);
    }
    if(result.state==='succeeded') {
      const kind=JSON.parse(j.params).type==='image'?'image/':'video/';
      const asset=result.output?.assets?.find(a=>a.mime?.startsWith(kind)&&a.url);
      if(!asset&&result.output?.assets?.some(a=>a.pending===true)){await run(env,"UPDATE jobs SET state='running',error='Provider is preparing the output file.',updated_at=? WHERE id=?",now(),j.id);return;}
      const output=asset?.url;if(typeof output!=='string')throw new Error('No compatible output file yet.');
      const safe=safeVideoUrl(output);
      await run(env,"UPDATE jobs SET state='saving',remote_url=?,updated_at=? WHERE id=?",safe,now(),j.id);
      if(params.type==='image'&&params.moodId&&params.engine==='seedream')
        try{await run(env,'UPDATE lab_mood_performance SET provider_finished_at=COALESCE(provider_finished_at,?) WHERE job_id=?',
          Number.isFinite(Date.parse(result.completedAt||''))?Date.parse(result.completedAt):now(),j.id);}catch{}
      if(env.LAB_EARLY_PREVIEW_ENABLED==='true'&&ctx&&params.type==='image'&&params.moodId&&params.engine==='seedream'){
        ctx.waitUntil(copyResult(env,j,safe).catch(async e=>{
          await run(env,'UPDATE jobs SET error=? WHERE id=? AND state=?',
            'Archive retry: '+String(e?.message||'private save failed').slice(0,180),j.id,'saving').catch(()=>{});
        }));
        return;
      }
      await copyResult(env,j,safe);
    }else if(['failed','cancelled','canceled','expired'].includes(result.state)){
      await run(env,"UPDATE jobs SET state='failed',error=?,updated_at=? WHERE id=?",providerFailure(result),now(),j.id);
    }else{
      await run(env,"UPDATE jobs SET state=?,updated_at=?,error='' WHERE id=?",result.state==='running'?'running':'queued',now(),j.id);
    }
  }catch(e){
    const detail=String(e?.message||'temporary provider/archive error').replace(/[\r\n]/g,' ').slice(0,220);
    await run(env,'UPDATE jobs SET error=?,updated_at=? WHERE id=?','Archive retry: '+detail+' The provider result is safe; generation slots are released while saving retries.',now(),j.id);
  }
}
async function reserveFalImageJob(env,owner,sourceId,p,estimate,approvedQuoteId=null){
  // Precision Edit reuses its explicitly approved quote. jobs.quote_id is UNIQUE,
  // so two requests cannot reserve or submit two paid jobs for one approval.
  if(approvedQuoteId){
    const existing=await first(env,'SELECT * FROM jobs WHERE quote_id=? AND owner_id=?',approvedQuoteId,owner);
    if(existing)return {...existing,_precisionReused:true};
    const approved=await first(env,"SELECT * FROM quotes WHERE id=? AND owner_id=? AND expires_at>? AND vendor_quote_id='fal-precision-edit'",approvedQuoteId,owner,now());
    if(!approved||approved.source_id!==sourceId||approved.estimate_microusd!==estimate)
      fail(409,'Precision Edit quote expired or does not match the selected image. Check price again.');
  }
  // Bind every direct fal.ai image reservation to the same server price that
  // the atomic customer wallet debit will calculate.
  p.customerChargeCredits=creditsForJobUsd(estimate/1000000,p);
  const c=await config(env,owner),limit=c?.daily_limit_microusd||10000000,t=now(),day=Math.floor(t/86400000)*86400000,id=crypto.randomUUID(),quoteId=approvedQuoteId||crypto.randomUUID();
  if(!approvedQuoteId)await run(env,'INSERT INTO quotes(id,owner_id,source_id,params,estimate_microusd,expires_at,vendor_quote_id,expected_cost,payload) VALUES(?,?,?,?,?,?,?,?,?)',
    quoteId,owner,sourceId||null,JSON.stringify(p),estimate,t+600000,p.provider+'-direct',String(estimate/1000000),'{}');
  const provider=p.provider==='openrouter'?'openrouter':'fal',falSql="COALESCE(json_extract(params,'$.provider'),'')='"+provider+"'";
  let inserted;
  try{inserted=await run(env,"INSERT INTO jobs(id,owner_id,source_id,quote_id,params,state,estimate_microusd,created_at,updated_at) SELECT ?,?,?,?,?, 'submitting',?,?,? WHERE NOT EXISTS(SELECT 1 FROM jobs WHERE owner_id=? AND state='uncertain' AND "+falSql+") AND (SELECT COUNT(*) FROM jobs WHERE owner_id=? AND state IN ('submitting','queued','running','uncertain') AND "+falSql+" AND json_extract(params,'$.type')='image')<? AND (SELECT COALESCE(SUM(estimate_microusd),0) FROM spend WHERE owner_id=? AND created_at>=?)+?<=?",
    id,owner,sourceId||null,quoteId,JSON.stringify(p),estimate,t,t,owner,owner,CONCURRENCY.image,owner,day,estimate,limit);}
  catch(e){
    // Concurrent submission may win the UNIQUE quote lease after our first read.
    if(approvedQuoteId){
      const existing=await first(env,'SELECT * FROM jobs WHERE quote_id=? AND owner_id=?',quoteId,owner);
      if(existing)return {...existing,_precisionReused:true};
    }
    throw e;
  }
  if(!inserted.meta.changes){
    if(!approvedQuoteId)await run(env,'DELETE FROM quotes WHERE id=?',quoteId);
    const uncertain=(await first(env,"SELECT COUNT(*) AS n FROM jobs WHERE owner_id=? AND state='uncertain' AND "+falSql,owner)).n;
    const active=(await first(env,"SELECT COUNT(*) AS n FROM jobs WHERE owner_id=? AND state IN ('submitting','queued','running','uncertain') AND "+falSql+" AND json_extract(params,'$.type')='image'",owner)).n;
    const spent=(await first(env,'SELECT COALESCE(SUM(estimate_microusd),0) AS n FROM spend WHERE owner_id=? AND created_at>=?',owner,day)).n;
    if(uncertain)fail(409,'No generation submitted: a provider request is interrupted. Resolve that provider request before retrying.');
    if(active>=CONCURRENCY.image)fail(409,'No generation submitted: '+active+' / '+CONCURRENCY.image+' image slots are already active.');
    if(spent+estimate>limit)fail(409,'No generation submitted: this image request would exceed your Lab daily spending limit.');
    fail(409,'No generation submitted because capacity changed. Refresh History and try again.');
  }
  return first(env,'SELECT * FROM jobs WHERE id=? AND owner_id=?',id,owner);
}
async function submitReservedFalJob(env,j,p,input){
  let providerAccepted=false,requestId=null,submissionStarted=false;
  try{
    if(typeof input==='function')input=await input();
    // Persist the exact submitted input so a lost acknowledgement can be matched
    // to provider history even after the identity pack or source changes.
    await run(env,'UPDATE quotes SET payload=? WHERE id=?',JSON.stringify({model:p.model,input}),j.quote_id);
    submissionStarted=true;
    requestId=await falSubmit(p.model,env.FAL_KEY,input);providerAccepted=true;
    await run(env,"UPDATE jobs SET provider_id=?,state='queued',updated_at=? WHERE id=?",requestId,now(),j.id);
  }catch(e){
    const uncertain=providerAccepted||submissionStarted&&e?.definite!==true,state=uncertain?'uncertain':'failed';
    const detail=String(e?.message||'fal.ai request failed.').replace(/[\r\n]+/g,' ').slice(0,500);
    const msg=uncertain?detail+' Check FAL status in History before retrying; no generation will be resubmitted automatically.':detail;
    if(uncertain)await run(env,'UPDATE jobs SET state=?,provider_id=COALESCE(provider_id,?),error=?,updated_at=? WHERE id=?',state,requestId,msg,now(),j.id);
    else await env.LAB_DB.batch([
      stmt(env,'UPDATE jobs SET state=?,error=?,updated_at=? WHERE id=?',state,msg,now(),j.id),
      stmt(env,'DELETE FROM spend WHERE job_id=?',j.id)
    ]);
  }
  return first(env,'SELECT * FROM jobs WHERE id=?',j.id);
}

async function submitFalUpscaleQuote(env,owner,q,p,payload){
  if(!env.FAL_KEY)fail(503,'fal.ai upscaling is not configured on this Worker.');
  if(q.vendor_quote_id!=='fal-upscale-v1'||payload?.model!==p.model||payload?.source?.id!==q.source_id)fail(409,'Review a new upscale estimate. Nothing was submitted.');
  const verified=await readFalUpscaleSource(env,owner,q.source_id);
  if(verified.sha256!==payload.source.sha256||verified.asset.mime!==payload.source.mime||verified.bytes.length!==payload.source.bytes)fail(409,'The source changed since its estimate. Review the price again. Nothing was submitted.');
  if(q.expires_at<=now())fail(409,'Quote expired. Review the cost again.');
  const input={...payload.input};
  const c=await config(env,owner),limit=c?.daily_limit_microusd||10000000,id=crypto.randomUUID(),t=now(),day=Math.floor(t/86400000)*86400000;
  const falSql="(COALESCE(json_extract(params,'$.provider'),'')='fal' OR COALESCE(json_extract(params,'$.engine'),'') IN ('fal','soulpro','h3maxfal','omni') OR COALESCE(json_extract(params,'$.model'),'') LIKE 'fal-ai/%' OR COALESCE(json_extract(params,'$.model'),'') LIKE 'topaz/%')";
  // A distinct upscale cannot retry an interrupted identity edit. Keep unknown
  // upscale submissions blocked across FAL engines; all FAL jobs still count
  // toward the shared image capacity and every held estimate still counts spend.
  const uncertainUpscaleSql=falSql+" AND COALESCE(json_extract(params,'$.mode'),'')='upscale'";
  try{
    const inserted=await run(env,"INSERT INTO jobs(id,owner_id,source_id,quote_id,params,state,estimate_microusd,created_at,updated_at) SELECT ?,?,?,?,?,'submitting',?,?,? WHERE NOT EXISTS(SELECT 1 FROM jobs WHERE owner_id=? AND state='uncertain' AND "+uncertainUpscaleSql+") AND (SELECT COUNT(*) FROM jobs WHERE owner_id=? AND state IN ('submitting','queued','running','uncertain') AND "+falSql+" AND json_extract(params,'$.type')='image')<? AND (SELECT COALESCE(SUM(estimate_microusd),0) FROM spend WHERE owner_id=? AND created_at>=?)+?<=?",
      id,owner,q.source_id,q.id,q.params,q.estimate_microusd,t,t,owner,owner,CONCURRENCY.image,owner,day,q.estimate_microusd,limit);
    if(!inserted.meta.changes){
      const old=await first(env,'SELECT * FROM jobs WHERE quote_id=? AND owner_id=?',q.id,owner);if(old)return old;
      const uncertain=(await first(env,"SELECT COUNT(*) AS n FROM jobs WHERE owner_id=? AND state='uncertain' AND "+uncertainUpscaleSql,owner)).n;
      const active=(await first(env,"SELECT COUNT(*) AS n FROM jobs WHERE owner_id=? AND state IN ('submitting','queued','running','uncertain') AND "+falSql+" AND json_extract(params,'$.type')='image'",owner)).n;
      const spent=(await first(env,'SELECT COALESCE(SUM(estimate_microusd),0) AS n FROM spend WHERE owner_id=? AND created_at>=?',owner,day)).n;
      if(uncertain)fail(409,'No upscale submitted: a fal.ai upscale is interrupted. Check that upscale in History before retrying.');
      if(active>=CONCURRENCY.image)fail(409,'No upscale submitted: all '+CONCURRENCY.image+' fal.ai image slots are active.');
      if(spent+q.estimate_microusd>limit)fail(409,'No upscale submitted: this estimate would exceed your Lab daily spending limit.');
      fail(409,'No upscale submitted because capacity changed. Refresh History and try again.');
    }
  }catch(e){const old=await first(env,'SELECT * FROM jobs WHERE quote_id=? AND owner_id=?',q.id,owner);if(old)return old;throw e;}
  let providerAccepted=false,requestId=null,submissionStarted=false;
  try{
    input.image_url=await falUploadImage(env.FAL_KEY,verified.bytes,verified.asset.mime);
    await run(env,'UPDATE quotes SET payload=? WHERE id=?',JSON.stringify({...payload,submittedInput:input}),q.id);
    submissionStarted=true;
    requestId=await falSubmit(p.model,env.FAL_KEY,input);providerAccepted=true;
    await run(env,"UPDATE jobs SET provider_id=?,state='queued',updated_at=? WHERE id=?",requestId,now(),id);
  }catch(e){
    if((!submissionStarted||e.definite===true)&&!providerAccepted)await env.LAB_DB.batch([
      stmt(env,"UPDATE jobs SET state='failed',error=?,updated_at=? WHERE id=?",String(e.message||'fal.ai rejected this upscale.').slice(0,600),now(),id),
      stmt(env,'DELETE FROM spend WHERE job_id=?',id)
    ]);
    else await run(env,"UPDATE jobs SET state='uncertain',provider_id=COALESCE(provider_id,?),error=?,updated_at=? WHERE id=?",requestId,String(e?.message||'fal.ai upscale acknowledgement was lost.').slice(0,500)+' Check History and the provider before retrying; nothing will be resubmitted automatically.',now(),id);
  }
  return first(env,'SELECT * FROM jobs WHERE id=?',id);
}

async function saveFlashResult(env,j){
  const key=j.owner_id+'/pending-images/'+j.id+'.json',cached=await env.LAB_MEDIA.get(key);
  if(!cached)throw new Error('OpenRouter result archive is missing. Check provider activity before retrying.');
  const result=await cached.json(),image=result.data[0],mime=image.media_type||'image/png';
  if(!['image/png','image/jpeg','image/webp'].includes(mime))throw new Error('Unsupported OpenRouter image format.');
  await saveGeminiImage(env,j,{candidates:[{content:{parts:[{inlineData:{mimeType:mime,data:image.b64_json}}]}}]});
  if(Number.isFinite(result.usage?.cost)&&result.usage.cost>=0)await run(env,'UPDATE jobs SET settled_cost=? WHERE id=?',result.usage.cost,j.id);
  await env.LAB_MEDIA.delete(key);
}

async function privateMoodEarlyPreview(env,job){
  const p=JSON.parse(job.params||'{}');
  // Hong Kong Nights' optional photochemical finish must be applied privately
  // before revealing an image; never show the unprocessed provider intermediate.
  if(env.LAB_EARLY_PREVIEW_ENABLED!=='true'||p.type!=='image'||p.engine!=='seedream'||!p.moodId||
    !!p.filmFinish||job.state!=='saving'||!job.remote_url)return new Response(null,{status:425});
  // Serve through this owner's authenticated Worker route. Signed provider
  // URLs are NEVER returned to the browser, saved in a public cache, or redirected.
  let target=safeVideoUrl(job.remote_url),res;
  for(let i=0;i<4;i++){
    res=await fetch(target,{redirect:'manual',signal:AbortSignal.timeout(30000)});
    if(res.status>=300&&res.status<400){
      const location=res.headers.get('location');
      if(!location)throw Error('Provider preview unavailable.');
      target=safeVideoUrl(new URL(location,target).href);
      continue;
    }
    break;
  }
  if(!res?.ok)throw Error('Provider preview is not ready.');
  const mime=(res.headers.get('content-type')||'').split(';')[0];
  if(!['image/png','image/jpeg','image/webp'].includes(mime))throw Error('Invalid image preview type.');
  const data=await limitedBody(res,MAX_IMAGE);
  if(!data.length||!sniff(data,mime))throw Error('Invalid image preview.');
  try{await run(env,'UPDATE lab_mood_performance SET first_preview_at=COALESCE(first_preview_at,?) WHERE job_id=?',now(),job.id);}catch{}
  return new Response(data,{status:200,headers:{
    'Content-Type':mime,'Cache-Control':'private, no-store, max-age=0',
    'X-Content-Type-Options':'nosniff','Content-Disposition':'inline'
  }});
}


async function receiveSpicyMoodWakeup(request,env,ctx){
  // The provider's body is untrusted. Authentication is an unguessable
  // per-quote HMAC URL derived from the existing protected LAB_SECRET.
  // This endpoint ONLY requests fresh job status from SpicyAPI, which remains
  // the sole authority on outcome, billing and downloadable output.
  if(request.method!=='POST')return new Response(null,{status:405});
  const url=new URL(request.url);
  const token=url.searchParams.get('v')||'';
  if(!/^[A-Za-z0-9_-]{43}$/.test(token))return new Response(null,{status:401});
  const length=Number(request.headers.get('content-length')||0);
  if(!Number.isSafeInteger(length)||length<0||length>256*1024)
    return new Response(null,{status:413});
  const quoteId=uid(url.pathname.split('/').at(-1));
  const job=await first(env,'SELECT * FROM jobs WHERE quote_id=?',quoteId);
  if(!job?.id)return new Response(null,{status:503}); // Delivery may precede task storage.
  const params=JSON.parse(job.params||'{}');
  if(params.provider!=='spicy'||params.engine!=='seedream'||!params.moodId||
     params.type!=='image')return new Response(null,{status:404});
  const valid=equalWakeToken(await spicyWakeToken(env.LAB_SECRET,quoteId),token);
  if(!valid)return new Response(null,{status:401});
  if(['completed','failed','resolved'].includes(job.state))
    return new Response(null,{status:204});
  if(!job.provider_id||!['queued','running','saving'].includes(job.state))
    return new Response(null,{status:503}); // Delivery may precede provider ID persistence.
  // Bypass the usual eight-second polling delay for this one validated wake.
  // Rechecking the provider never starts a paid job.
  const work=refreshJob(env,job,ctx,true);
  if(ctx?.waitUntil)ctx.waitUntil(work.catch(()=>{}));
  else await work.catch(()=>{});
  return new Response(null,{status:204,headers:{'Cache-Control':'no-store'}});
}

async function receiveSpicyMoodCallback(request,env,ctx){
  if(typeof env.SPICY_WEBHOOK_SECRET!=='string'||env.SPICY_WEBHOOK_SECRET.length<16)
    return new Response(null,{status:503});
  let verified;
  try{verified=await verifySpicyCallback(request,env.SPICY_WEBHOOK_SECRET);}
  catch{return new Response(null,{status:401});}
  const {taskId,event}=verified;
  // Signatures never bypass owner-specific task matching or provider URL validation.
  const job=await first(env,'SELECT * FROM jobs WHERE provider_id=? LIMIT 1',taskId);
  if(!job)return new Response(null,{status:503});
  const p=JSON.parse(job.params||'{}');
  if(p.provider!=='spicy'||p.engine!=='seedream'||!p.moodId)
    return new Response(null,{status:204});
  if(['completed','failed','resolved'].includes(job.state))return new Response(null,{status:204});
  if(event.settled===true&&event.cost!==undefined){
    try{await run(env,'UPDATE jobs SET settled_cost=? WHERE id=?',micros(event.cost)/1000000,job.id);}catch{}
  }
  if(event.state==='succeeded'){
    const asset=event.output?.assets?.find(a=>a.mime?.startsWith('image/')&&typeof a.url==='string'&&a.url);
    if(!asset)return new Response(null,{status:503});
    let url;try{url=safeVideoUrl(asset.url);}catch{return new Response(null,{status:400});}
    const updated=await run(env,
      "UPDATE jobs SET state='saving',remote_url=?,error='',updated_at=?,last_poll=? WHERE id=? AND provider_id=? AND state IN ('queued','running')",
      url,now(),now(),job.id,taskId);
    if(updated.meta.changes){
      try{await run(env,'UPDATE lab_mood_performance SET provider_finished_at=COALESCE(provider_finished_at,?) WHERE job_id=?',
        Number.isFinite(Date.parse(event.completedAt||''))?Date.parse(event.completedAt):now(),job.id);}catch{}
      ctx.waitUntil(copyResult(env,{...job,state:'saving',remote_url:url},url).catch(async error=>{
        await run(env,'UPDATE jobs SET error=? WHERE id=? AND state=?',
          'Archive retry: '+String(error?.message||'temporary private archive error').slice(0,180),job.id,'saving').catch(()=>{});
      }));
    }
    return new Response(null,{status:204});
  }
  if(['failed','cancelled','canceled','expired'].includes(event.state))
    await run(env,"UPDATE jobs SET state='failed',error=?,updated_at=? WHERE id=? AND provider_id=? AND state IN ('queued','running')",
      providerFailure(event),now(),job.id,taskId);
  return new Response(null,{status:204});
}

async function route(request,env,ctx,mcpIdentity=null) {
  const url=new URL(request.url),origin=request.headers.get('origin')||'';
  if(origin&&!ORIGINS.has(origin))fail(403,'Origin not allowed.');
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers:{'Access-Control-Allow-Methods':'GET,HEAD,POST,DELETE,OPTIONS','Access-Control-Allow-Headers':'Authorization,Content-Type,X-Filename,X-Photo-Count,Range,X-PV-Lab-Client,X-Replacement-Job-Id','Access-Control-Max-Age':'600'}});
  if(url.pathname==='/api/public/local-currency'&&request.method==='GET')return localCurrency(request);
  if(url.pathname==='/health'&&request.method==='GET')return json({ok:true,magi2:MAGI_VERSION,privateMcpImages:'20261126-private-images-v1',version:VERSION,nativeAppAuth:'mobile-v1',musicLinks:MUSIC_LINKS_VERSION,operations:OWNER_OPERATIONS_VERSION,imageReplacement:'20261106-replacement1',seedanceExtendReferences:'20261112-extend-refs1',seedanceExtendProvider:'spicy-only-20261121',seedream55:'20261113-seedream55-1',amatistaPlayground:'20261121-private-workspace-1',amatistaStudio:'20261121-name-v2',amatistaReferral:'20261121-verified-alias-v1',esteroStudio:'20261124-verified-studio-v1',teranStudio:'20261126-partner-deck-v1',videoUpscaleInputs:'20261118-large-video-2',spicyVideoUpscale:'20261122-source-seconds-v1',videoTransformProvider:'spicyapi-seedance25-edit-20261119',videoTransformCreditRate:'20261119-seedance25-160',videoTransformRetailCharge:'20261119-source-seconds-v1',videoReferenceRetailCharge:'20261119-reference-seconds-v1',videoExtendPricing:'20261122-conservative-supplier-max-v1',videoExtendEstimate:'20261122-source-verified-final-estimate-v1',videoSettlementRecovery:'20261119-spicy-settlement-null-v1',maskedRetouchBeta:'20261121-owner-spicy-mask-v1',galleryHistoryFilters:'20261128-history-sync1',libraryHistoryFilters:'20261130-library-filter-v1',gptImage:'20261125-gpt-image26-v1',ownerReferenceReview:REFERENCE_REVIEW_POLICY});
  if(url.pathname.startsWith('/api/music/public/'))return musicPublicRoute(request,env);
  // PV LAB anonymous traffic uses its own origin-checked, bounded payload.
  if(url.pathname==='/api/public/traffic'&&request.method==='POST')return recordLabTraffic(request,env);
  if(url.pathname.startsWith('/api/public/agency/'))return agencyPublicRoute(request,env,ctx);

  if(url.pathname.startsWith('/input/')&&(request.method==='GET'||request.method==='HEAD'))return publicInput(request,env,url);
  if(url.pathname.startsWith('/video-file/')&&(request.method==='GET'||request.method==='HEAD'))return publicInput(request,env,url,true);
  if(url.pathname.startsWith('/soul-dataset/')&&request.method==='GET')return publicSoulDataset(request,env,url,soulDeps());
  if(url.pathname.startsWith('/soul-weight/')&&(request.method==='GET'||request.method==='HEAD'))return publicSoulWeight(request,env,url,soulDeps());
  if(url.pathname==='/api/stripe/webhook'&&request.method==='POST')return stripeWebhook(request,env,ctx);
  if(url.pathname.startsWith('/api/webhooks/spicy/wakeup/'))return receiveSpicyMoodWakeup(request,env,ctx);
  if(url.pathname==='/api/webhooks/spicy'&&request.method==='POST')return receiveSpicyMoodCallback(request,env,ctx);
  if(!url.pathname.startsWith('/api/'))fail(404,'Not found.');
  if(/^\/api\/partners\/(vitolas|bellini|robin|amatista|teran)\/link$/.test(url.pathname)||url.pathname==='/api/partners/teran/go')return publicPartnerLink(request,env);
  const identity=mcpIdentity||await authenticate(request,env,{music:url.pathname.startsWith('/api/music/admin/')});
  const response=await authenticatedRoute(request,env,ctx,identity,url);
  if(identity.kind==='customer'&&/^\/api\/(jobs|quotes|drafts|gemini\/jobs|image-models\/generate|fal|higgsfield|precision|fashion|replacement)(\/|$)/.test(url.pathname))return protectCustomerGenerationResponse(env,identity,response,rows);
  return response;
}
async function authenticatedRoute(request,env,ctx,identity,url) {
  const {id:owner,issuer:authIssuer}=identity,path=url.pathname,method=request.method;
  if(path.startsWith('/api/migration/')){
    const answer=await migrationRoute(request,env,identity);
    // New PV LAB wallet only. Delivery is asynchronous, never part of login.
    if(path==='/api/migration/new'&&method==='POST'&&answer.status===201&&ctx?.waitUntil)
      ctx.waitUntil(processSignupWelcomeEmails(env,{
        customerId:'user_PvLabV2'+identity.subject.slice(5)
      }).catch(()=>{}));
    return answer;
  }
  if(!owner){
    return new Response(JSON.stringify({error:'Set up your new PV LAB account to continue.',code:'PVLAB_ONBOARDING_REQUIRED'}),{
      status:409,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-PV-Lab-Onboarding':'required'}
    });
  }
  if(path.startsWith('/api/mcp/intents/'))return ownerIntentRoute(request,env,identity);
  if(path.startsWith('/api/music/admin/'))return musicAdminRoute(request,env,owner);
  if(path==='/api/admin/partner-payouts'||/^\/api\/admin\/partners\/(bellini-studio|robin-studio)\/payouts/.test(path))return partnerPayoutRoute(request,env,owner,{ownerView:true});
  if(/^\/api\/admin\/partners\/(vitolas-studio|bellini-studio|robin-studio)\//.test(path))return partnerVoucherRoute(request,env,owner,{ownerView:true});
  if(/^\/api\/admin\/partners\/(vitolas-studio|bellini-studio|robin-studio|amatista-playground|estero-estudio|teran-studio)$/.test(path))return ownerPartnerDashboardRoute(request,env,owner);
  if(path.startsWith('/api/admin/agency/'))return agencyAdminRoute(request,env,owner);
  if(path==='/api/admin/operations')return ownerOperationsRoute(request,env,owner);
  if(path.startsWith('/api/admin/'))return labAdminRoute(request,env,owner,{decryptKey});
  const customer=await isLabCustomer(env,owner);
  if(customer&&path==='/api/session'&&ctx?.waitUntil&&
    await first(env,'SELECT 1 AS closed FROM lab_account_closures WHERE customer_id=?',owner))
    ctx.waitUntil(finishClosedStudioIdentity(env,owner).catch(()=>{}));
  if(customer&&path==='/api/session'&&
     (env.LAB_CLERK_SECRET_KEY||env.CLERK_SECRET_KEY||env.LAB_CLERK_V2_SECRET_KEY)){
    // Only an enabled welcome campaign needs Clerk email verification before
    // returning /api/session. Contact sync remains independent of free gifts:
    // paused campaigns still refresh verified emails without delaying login.
    if(env.LAB_WELCOME_CREDITS_ENABLED==='true'||env.LAB_IMAGE_TRIAL_ENABLED==='true'){
      const granted=await first(env,"SELECT 1 AS ok FROM lab_credit_entries WHERE customer_id=? AND reference=?",owner,'welcome:'+owner);
      if(!granted)await syncCustomerEmail(env,owner).catch(()=>false);
      else if(ctx?.waitUntil)ctx.waitUntil(syncCustomerEmail(env,owner).catch(()=>false));
    }else if(ctx?.waitUntil)ctx.waitUntil(syncCustomerEmail(env,owner).catch(()=>false));
  }
  if(customer&&!['/api/session','/api/customer/wallet','/api/customer/account','/api/billing/portal'].includes(path)){
    const creativePost=method==='POST'&&!path.startsWith('/api/customer/')&&!path.startsWith('/api/billing/');
    await assertCustomerOpen(env,owner,{spending:method==='POST'&&!path.startsWith('/api/customer/'),promotion:creativePost});
  }
  if(path.startsWith('/api/customer/')||path.startsWith('/api/billing/')){
    if(!customer)fail(403,'Only customer accounts use the PV Lab credit wallet.');
    if(path==='/api/customer/mood-offer-event')return recordMoodOfferEvent(request,env,owner);
    if(path==='/api/customer/image-price'&&method==='POST'){
      // A read-only, server-calculated quote. The client cannot supply a price.
      // Live provider quotes for Seedream and Higgsfield use their existing,
      // authenticated quote endpoints instead.
      if(!canCustomerGenerate(env,owner))
        fail(503,'Customer generation pricing is not available for this account.');
      const data=await body(request),p=parameters(data.settings);
      try{return json(quoteCustomerImageCredits(p,Number(data.count??1),{geminiEstimateMicros}));}
      catch(e){fail(400,String(e?.message||'This model cannot be quoted.').slice(0,260));}
    }
    if(path.startsWith('/api/customer/vouchers'))return voucherCustomerRoute(request,env,owner);
    if(path.startsWith('/api/customer/partner/payouts'))return partnerPayoutRoute(request,env,owner);
    if(path.startsWith('/api/customer/partner/'))return partnerVoucherRoute(request,env,owner);
    if(path==='/api/customer/partner')return partnerDashboardRoute(request,env,owner);
    if(path.startsWith('/api/customer/referrals')){
      try{return await referralRoute(request,env,owner);}
      catch(e){if(Number.isInteger(e?.status)&&e.status>=400&&e.status<=599)fail(e.status,e.message);throw e;}
    }
    if(path==='/api/customer/account'&&method==='DELETE'){
      const result=await customerRoute(request,env,owner);
      if(result.status!==202)return result;
      // Do not report success and sign out while Google still resolves to the
      // closed identity. The dedicated login must be deleted in this request.
      // Creative cleanup stays queued under the inaccessible old customer ID.
      try{
        const identityDeleted=await deleteClosedStudioIdentity(env,owner,verifyClosureBilling);
        if(identity.issuer===STUDIO_ISSUER&&!identityDeleted)throw Error('Dedicated identity deletion is not confirmed.');
        return json({accepted:true,identityDeleted},202);
      }catch{
        fail(503,'Account deletion has not finished. Please retry the deletion. Your account remains closed and cannot spend credits.');
      }
    }
    return customerRoute(request,env,owner);
  }
  // Until payment/webhooks and shared vendor credentials have been tested, customer
  // accounts are read-only. Do not accidentally spend admin provider balances.
  const billable=method==='POST'&&(
    ['/api/jobs','/api/quotes','/api/gemini/jobs','/api/image-models/generate'].includes(path)||
    path.startsWith('/api/higgsfield/')||path.startsWith('/api/fal/')||path.startsWith('/api/precision/')||
    path.startsWith('/api/fashion/')||
    path.startsWith('/api/soul/characters/')||
    ['/api/soul/datasets','/api/soul/characters'].includes(path)
  );
  if(customer&&billable&&!canCustomerGenerate(env,owner))
    fail(503,'Customer generation is not yet available for this account. No job submitted.');
  // Screen creative text when a customer actually submits a generation.
  // Price checks never consume AI moderation calls; Image UI remains untouched.
  const safetyDirectSubmit=method==='POST'&&(
    ['/api/gemini/jobs','/api/image-models/generate','/api/precision/submit','/api/fashion/submit'].includes(path)||
    (path.startsWith('/api/fal/')&&path!=='/api/fal/pose-preview')
  );
  if(customer&&safetyDirectSubmit&&env.LAB_MINOR_PROMPT_SAFETY_ENABLED==='true')
    await checkCustomerPromptSafety(env,request);
  // Dataset training and the metered pose-preview route have no job-wallet charge yet.
  if(customer&&method==='POST'&&(
    path==='/api/soul/datasets'||path==='/api/soul/characters'||
    path.endsWith('/retry')&&path.startsWith('/api/soul/characters/')||
    path==='/api/fal/pose-preview'))
    fail(403,'This feature is not yet enabled for customer billing.');
  // A paid replacement may consume the customer's final credits. Its one
  // source-sized PNG still needs to finish saving after that debit.
  const replacementJobId=path==='/api/uploads'&&method==='POST'?request.headers.get('x-replacement-job-id'):null;
  const replacementUpload=replacementJobId?await replacementUploadContext(env,owner,replacementJobId,request.headers.get('content-type')?.split(';')[0],{fail,first,source,falImageBytes,storedImageDimensions}):null;
  // Unfunded trial accounts must not consume unbounded private R2 storage.
  if(customer&&method==='POST'&&['/api/uploads','/api/reference-uploads','/api/video-uploads'].includes(path)){
    const wallet=await first(env,'SELECT balance_credits FROM lab_customers WHERE id=?',owner);
    if(!wallet?.balance_credits&&!replacementUpload)fail(402,'Add PV Lab credits before uploading files.');
  }
  if(path==='/api/library'||path.startsWith('/api/library/'))return json(await libraryRoute(request,env,owner,url,{body,uid,fail,rows,first,run}));
  // Explicit creative-direction analysis and private low-res board uploads.
  // Must precede /api/moodboards/:id so "analyze"/"image" are not parsed as IDs.
  if((path==='/api/moodboards/analyze'||path==='/api/moodboards/image')&&method==='POST')
    return moodCreatorRoute(request,env,owner,url,{limitedBody,fail,json,first,run,rows,now,sniff,maxStorage:MAX_STORAGE});
  if(path==='/api/moodboards'||path.startsWith('/api/moodboards/'))
    return moodBoardsRoute(request,env,owner,url,{body,uid,fail,rows,first,run,json,now});
  // FASHN balance reports our wholesale API account balance, not the customer's credits.
  if(customer&&path==='/api/fashion/balance'&&method==='GET')return json({connected:!!env.FASHN_API_KEY,credits:null,note:'Your generation allowance is shown in your PV Lab credit wallet.'});
  if(path.startsWith('/api/replacement/'))return imageReplacementRoute(request,env,owner,url,{
    fail,body,first,run,source,storedImageDimensions,falImageBytes,jobView,json
  });
  if(path.startsWith('/api/precision/'))return precisionEditRoute(request,env,owner,url,{
    customer,fail,body,first,run,source,signedInput,config,storedImageDimensions,falImageBytes,
    reserveFalImageJob,submitReservedFalJob,jobView,json,limitedBody,sniff,creditsForJobUsd,
    requireConfigured,vendorRequest,micros
  });
  if(path.startsWith('/api/fashion/'))return json(await fashionRoute(request,env,owner,url,{fail,body,first,run,stmt,jobView,source,signedInput,config,storedImageDimensions,falImageBytes,falSubmit}),path==='/api/fashion/submit'?202:200);
  if(path.startsWith('/api/higgsfield/')){
    // For customer accounts require separate commercial API resale permission.
    // Keep the existing owner-only creative service unchanged.
    if(customer&&env.LAB_CUSTOMER_HIGGSFIELD_ENABLED!=='true')fail(403,'Higgsfield models are not yet offered to PV Lab customers. No request submitted.');
    const deps=hfDeps();
    // Higgsfield submits only a quote ID, so screen its stored bound prompt once.
    if(customer&&method==='POST'&&path==='/api/higgsfield/generate'&&env.LAB_MINOR_PROMPT_SAFETY_ENABLED==='true'){
      const submission=await body(request);
      // The request stream is single-use. The route must receive this same validated object.
      deps.body=()=>submission;
      if(submission.confirm===true&&UUID.test(submission.quoteId||'')){
        const already=await first(env,'SELECT id FROM jobs WHERE quote_id=? AND owner_id=?',submission.quoteId,owner);
        if(!already){
          const bound=await first(env,'SELECT params FROM quotes WHERE id=? AND owner_id=?',submission.quoteId,owner);
          if(bound){
            const checkRequest=new Request(request.url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({settings:JSON.parse(bound.params||'{}')})});
            await checkCustomerPromptSafety(env,checkRequest);
          }
        }
      }
    }
    return json(await higgsfieldRoute(request,env,owner,url,deps),method==='POST'?202:200);
  }
  if(path==='/api/session'&&method==='GET'){
    if(customer){
      const account=await customerSession(env,owner);
      const partnerDashboard=account.accountClosed?null:await partnerWorkspace(env,owner);
      const c=await config(env,owner);
      const ready=account.generationReady;
      return json({...account,partnerDashboard,owner:false,ownerId:owner,version:VERSION,config:{...publicConfig(c,ready&&!!env.FAL_KEY),enabled:ready,configured:ready,customer:true,videoPreparationEngines:publicConfig(c,!!env.FAL_KEY).videoEngines,videoEngines:ready?publicConfig(c,!!env.FAL_KEY).videoEngines:[],higgsfieldEnabled:ready&&!!env.HF_CREDENTIALS&&env.LAB_CUSTOMER_HIGGSFIELD_ENABLED==='true',seedanceExtendReferencesEnabled:false,soulNightFlashEnabled:ready&&!!env.HF_CREDENTIALS&&env.LAB_CUSTOMER_HIGGSFIELD_ENABLED==='true'&&env.LAB_CUSTOMER_SOUL_NIGHT_FLASH_ENABLED==='true',videoTransformCustomerEnabled:ready&&!!env.HF_CREDENTIALS&&env.LAB_CUSTOMER_HIGGSFIELD_ENABLED==='true'&&env.LAB_CUSTOMER_VIDEO_TRANSFORM_ENABLED==='true',geminiEnabled:ready&&!!env.GEMINI_API_KEY,soulTrainingEnabled:false,soulReinterpretEnabled:false,soulPresets:publicSoulPresets(),falEnabled:ready&&!!env.FAL_KEY}});
    }
    await run(env,"DELETE FROM spend WHERE owner_id=? AND job_id IN (SELECT id FROM jobs WHERE owner_id=? AND state='failed' AND COALESCE(json_extract(params,'$.provider'),'')='fal')",owner,owner);
    const c=await config(env,owner),spent=await first(env,'SELECT COALESCE(SUM(estimate_microusd),0) AS n FROM spend WHERE owner_id=? AND created_at>=?',owner,Math.floor(now()/86400000)*86400000);
    return json({owner:true,ownerId:owner,version:VERSION,config:{...publicConfig(c,!!env.FAL_KEY),videoEngines:publicConfig(c,!!env.FAL_KEY).videoEngines,higgsfieldEnabled:!!env.HF_CREDENTIALS,seedanceExtendReferencesEnabled:false,higgsfieldPrices:SOUL2_PRICES,geminiEnabled:!!env.GEMINI_API_KEY,soulTrainingEnabled:!!env.FAL_KEY,soulReinterpretEnabled:true,soulPresets:publicSoulPresets(),falEnabled:!!env.FAL_KEY},estimatedSpentToday:spent.n/1000000});
  }
  if(path==='/api/soul-pro/identity'&&method==='GET'){
    const pack=await first(env,'SELECT id,refs,created_at FROM packs WHERE owner_id=? AND name=? ORDER BY created_at DESC LIMIT 1',owner,SOUL_PRO_IDENTITY_PACK);
    const refs=pack?JSON.parse(pack.refs):[];
    return json({configured:refs.length>0,count:refs.length,refs:refs.map(r=>({id:r.id,name:r.name}))});
  }
  if(path==='/api/soul-pro/identity'&&method==='POST'){
    const data=await body(request);let refs=[];
    if(data.packId){
      const pack=await first(env,'SELECT refs FROM packs WHERE owner_id=? AND id=?',owner,uid(data.packId));if(!pack)fail(404,'Reference pack not found.');
      refs=JSON.parse(pack.refs).slice(0,4);
    }else{
      const ids=Array.isArray(data.referenceSourceIds)?data.referenceSourceIds:[];
      const assets=await sources(env,owner,ids,4);
      refs=assets.map(a=>({id:a.id,name:a.filename,role:'identity',note:''}));
    }
    if(refs.length<1||refs.length>4)fail(400,'Choose 1 to 4 Nina identity images.');
    const assets=await sources(env,owner,refs.map(r=>r.id),4);if(assets.some(a=>!a.mime.startsWith('image/')))fail(400,'Nina identity references must be images.');
    await run(env,'DELETE FROM packs WHERE owner_id=? AND name=?',owner,SOUL_PRO_IDENTITY_PACK);
    const id=crypto.randomUUID();await run(env,'INSERT INTO packs(id,owner_id,name,refs,created_at) VALUES(?,?,?,?,?)',id,owner,SOUL_PRO_IDENTITY_PACK,JSON.stringify(refs),now());
    return json({configured:true,count:refs.length,refs:refs.map(r=>({id:r.id,name:r.name}))},201);
  }
  if(path==='/api/soul-pro/identity'&&method==='DELETE'){
    await run(env,'DELETE FROM packs WHERE owner_id=? AND name=?',owner,SOUL_PRO_IDENTITY_PACK);return json({configured:false,count:0,refs:[]});
  }
  if(path==='/api/soul/characters'&&method==='GET')return json({characters:await listSoulCharacters(env,owner,soulDeps())});
  if(path==='/api/soul/datasets'&&method==='POST')return json(await createSoulDataset(request,env,owner,soulDeps()),201);
  if(path==='/api/soul/characters'&&method==='POST')return json({character:await createSoulCharacter(request,env,owner,url,soulDeps())},202);
  if(path.startsWith('/api/soul/characters/')){
    const parts=path.split('/'),id=parts[4];
    if(parts[5]==='preview'&&method==='GET')return soulCharacterPreview(env,owner,id,soulDeps());
    if(parts[5]==='retry'&&method==='POST')return json({character:await retrySoulCharacter(request,env,owner,id,url,soulDeps())},202);
    if(parts[5]==='resolve'&&method==='POST')return json(await resolveSoulCharacter(request,env,owner,id,soulDeps()));
    if(method==='DELETE')return json(await deleteSoulCharacter(env,owner,id,soulDeps()));
  }
  if(path==='/api/settings'&&method==='POST') {
    if(customer)fail(403,'API provider settings are managed by PV Lab.');
    const data=await body(request),old=await config(env,owner);
    const limit=Number(data.dailyLimitUsd??10);if(!Number.isFinite(limit)||limit<1||limit>100)fail(400,'Daily estimate limit must be between $1 and $100.');
    if(data.enabled===true&&data.termsConfirmed!==true)fail(400,'Confirm provider suitability and terms before enabling paid generation.');
    const active=await first(env,"SELECT id FROM jobs WHERE owner_id=? AND state IN ('submitting','queued','running','uncertain')",owner);
    if(data.apiKey&&active)fail(409,'Wait for or resolve the active job before changing the API account.');
    let encrypted=old?.encrypted_key;
    if(typeof data.apiKey==='string'&&data.apiKey.trim()) {
      const key=data.apiKey.trim();if(key.length<16||key.length>512||/\s/.test(key))fail(400,'Invalid API key format.');
      // Read-only credential check. This never generates or purchases anything.
      await vendorRequest('/chat/credit',key);
      encrypted=await encryptKey(env,key);
    }
    if(!encrypted)fail(400,'Enter your provider API key.');
    await run(env,'INSERT INTO settings(owner_id,encrypted_key,enabled,terms_confirmed,daily_limit_microusd,updated_at) VALUES(?,?,?,?,?,?) ON CONFLICT(owner_id) DO UPDATE SET encrypted_key=excluded.encrypted_key,enabled=excluded.enabled,terms_confirmed=excluded.terms_confirmed,daily_limit_microusd=excluded.daily_limit_microusd,updated_at=excluded.updated_at',owner,encrypted,data.enabled===true?1:0,data.termsConfirmed===true?1:0,Math.round(limit*1000000),now());
    return json({config:publicConfig(await config(env,owner),!!env.FAL_KEY)});
  }
  if(path==='/api/settings'&&method==='DELETE') {
    if(customer)fail(403,'API provider settings are managed by PV Lab.');
    if(await first(env,"SELECT id FROM jobs WHERE owner_id=? AND state IN ('submitting','queued','running','uncertain')",owner))fail(409,'Wait for or resolve the active job before removing its API key.');
    await run(env,'DELETE FROM settings WHERE owner_id=?',owner);return json({config:publicConfig(null,!!env.FAL_KEY)});
  }
  if(path.startsWith('/api/elements/')&&path.endsWith('/analyze')&&method==='POST'){
    const parts=path.split('/');
    if(parts.length!==5||parts[4]!=='analyze')fail(404,'Unknown Element action.');
    return json(await analyzeElementProfile(env,owner,uid(parts[3]),ctx,{first,run,now,fail}));
  }
  if(path==='/api/packs'&&method==='GET'){
    // Preserve the exact old Photo Packs data path. Only actual Elements need
    // a second profile lookup; normal packs remain unaffected by the new table.
    const list=await rows(env,'SELECT id,name,refs,created_at FROM packs WHERE owner_id=? AND name<>? ORDER BY name',owner,SOUL_PRO_IDENTITY_PACK);
    const hasElements=list.some(p=>/^PVSCENE1\|(characters|outfits|props|locations)\|/.test(p.name));
    const savedProfiles=hasElements?await rows(env,'SELECT pack_id,profile_json FROM element_visual_profiles WHERE owner_id=?',owner):[];
    const profiles=new Map(savedProfiles.map(p=>[p.pack_id,p.profile_json]));
    return json({packs:list.map(p=>({...p,refs:JSON.parse(p.refs),
      ...(profiles.has(p.id)?{profile:JSON.parse(profiles.get(p.id))}:{})}))});
  }
  if(path==='/api/packs'&&method==='POST'){
    const data=await body(request),name=String(data.name||'').trim().slice(0,100);
    if(!name)fail(400,'Give the pack a name.');
    if(elementCategoryFromName(name)?.category==='characters'){
      const refs=await packReferences(env,owner,data,name),serialized=JSON.stringify(refs),id=crypto.randomUUID();
      // Competing tabs or a lost response must not create another private identity.
      // SQLite evaluates both guards in the insert, so separate requests cannot race the checks.
      const inserted=await run(env,`INSERT INTO packs(id,owner_id,name,refs,created_at)
        SELECT ?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM packs WHERE owner_id=? AND name=? COLLATE NOCASE)
        AND (SELECT COUNT(*) FROM packs WHERE owner_id=?)<40`,id,owner,name,serialized,now(),owner,name,owner);
      if(inserted.meta.changes)return json({id,name,refs},201);
      const existing=await first(env,'SELECT id,name,refs FROM packs WHERE owner_id=? AND name=? COLLATE NOCASE ORDER BY created_at,id LIMIT 1',owner,name);
      if(existing?.name===name&&existing.refs===serialized)return json({id:existing.id,name,refs});
      if(existing)fail(409,'You already saved a Character with this name. Choose another name.');
      fail(409,'Keep up to 40 reference packs.');
    }
    if((await first(env,'SELECT COUNT(*) AS n FROM packs WHERE owner_id=?',owner)).n>=40)fail(409,'Keep up to 40 reference packs.');
    const refs=await packReferences(env,owner,data,name);
    const id=crypto.randomUUID();await run(env,'INSERT INTO packs(id,owner_id,name,refs,created_at) VALUES(?,?,?,?,?)',id,owner,name,JSON.stringify(refs),now());
    return json({id,name,refs},201);
  }
  if(/^\/api\/packs\/[^/]+$/.test(path)&&method==='POST'){
    const id=uid(path.split('/')[3]),data=await body(request);
    const pack=await first(env,'SELECT name,refs FROM packs WHERE id=? AND owner_id=?',id,owner);
    if(!pack||elementCategoryFromName(pack.name)?.category!=='characters')fail(404,'Character not found.');
    const name=String(data.name||'').trim();
    if(elementCategoryFromName(name)?.category!=='characters')fail(400,'Give the Character a name.');
    const refs=await packReferences(env,owner,data,name),serialized=JSON.stringify(refs);
    const oldRefs=JSON.parse(pack.refs);
    if(name===pack.name&&serialized===JSON.stringify(oldRefs))return json({id,name,refs});
    const conflict='This Character changed or its name is already in use. Reopen the library and check the saved Character before retrying.';
    if(data.expected?.name!==pack.name||JSON.stringify(data.expected?.refs)!==JSON.stringify(oldRefs))fail(409,conflict);
    const guard=`id=? AND owner_id=? AND name=? AND refs=?
      AND NOT EXISTS(SELECT 1 FROM packs AS other WHERE other.owner_id=? AND other.id<>? AND lower(other.name)=lower(?))`;
    const args=[id,owner,pack.name,pack.refs,owner,id,name];
    const update=stmt(env,'UPDATE packs SET name=?,refs=? WHERE '+guard,name,serialized,...args);
    const samePhotos=oldRefs.length===refs.length&&oldRefs.every((ref,i)=>ref.id===refs[i].id);
    // Profile shot indices describe a particular set of photos in saved order.
    // Guard both writes so stale edits cannot invalidate the winning profile.
    const result=samePhotos?await update.run():(await env.LAB_DB.batch([
      stmt(env,'DELETE FROM element_visual_profiles WHERE pack_id=? AND owner_id=? AND EXISTS(SELECT 1 FROM packs WHERE '+guard+')',id,owner,...args),
      update
    ]))[1];
    if(!result.meta.changes)fail(409,conflict);
    // Detached assets can still be in open studio drafts. Saving edits only
    // changes this pack and its profile.
    return json({id,name,refs});
  }
  if(path.startsWith('/api/packs/')&&method==='DELETE'){
    const id=uid(path.split('/')[3]),pack=await first(env,'SELECT refs FROM packs WHERE id=? AND owner_id=?',id,owner);
    if(!pack)fail(404,'Pack not found.');await run(env,'DELETE FROM packs WHERE id=? AND owner_id=?',id,owner);
    for(const a of JSON.parse(pack.refs))await pruneSource(env,owner,a.id);return json({ok:true});
  }
  if(path==='/api/video-uploads'||path.startsWith('/api/video-uploads/'))
    return videoSourceUploadRoute(request,env,owner,url,{fail,first,run,rows,now,json,limitedBody});
  if(path==='/api/reference-uploads'&&method==='POST') {
    const mime=request.headers.get('content-type')?.split(';')[0];
    if(!REFERENCE_MIME.has(mime))fail(415,'Choose an MP4/MOV video or MP3/WAV audio reference.');
    const bytes=await limitedBody(request,mime.startsWith('audio/')?15*1024*1024:MAX_IMAGE);
    if(!bytes.length||!sniffReference(bytes,mime))fail(400,'Reference file contents do not match the selected media type.');
    const usage=await first(env,'SELECT COALESCE(SUM(bytes),0) AS n FROM assets WHERE owner_id=?',owner);
    if(usage.n+bytes.length>MAX_STORAGE)fail(413,'Private archive storage limit reached (20 GiB).');
    const id=crypto.randomUUID(),objectKey=`${owner}/sources/${id}`;let filename='reference';
    try{filename=decodeURIComponent(request.headers.get('x-filename')||filename).replace(/[\r\n\x00-\x1f]/g,'').slice(0,180);}catch{}
    await env.LAB_MEDIA.put(objectKey,bytes,{httpMetadata:{contentType:mime}});
    try{await run(env,"INSERT INTO assets(id,owner_id,object_key,kind,mime,filename,bytes,created_at) VALUES(?,?,?,'source',?,?,?,?)",id,owner,objectKey,mime,filename,bytes.length,now());}catch(e){await env.LAB_MEDIA.delete(objectKey);throw e;}
    return json({id,filename,bytes:bytes.length},201);
  }
  if(path==='/api/uploads'&&method==='POST') {
    const mime=request.headers.get('content-type')?.split(';')[0];if(!['image/jpeg','image/png','image/webp'].includes(mime))fail(415,'Choose a JPG, PNG or WebP image.');
    const bytes=await limitedBody(request,MAX_IMAGE);if(!bytes.length||!sniff(bytes,mime))fail(400,'File contents do not match a supported image.');
    const usage=await first(env,'SELECT COALESCE(SUM(bytes),0) AS n FROM assets WHERE owner_id=?',owner);
    if(usage.n+bytes.length>MAX_STORAGE)fail(413,'Private archive storage limit reached (20 GiB).');
    if(replacementUpload)return json(await storeReplacementUpload(env,owner,replacementUpload,bytes,{fail,first,run,storedImageDimensions}),201);
    const id=crypto.randomUUID(),key=`${owner}/sources/${id}`;let filename='source.'+(mime==='image/jpeg'?'jpg':mime.split('/')[1]);
    try{filename=decodeURIComponent(request.headers.get('x-filename')||filename).replace(/[\r\n\x00-\x1f]/g,'').slice(0,180);}catch{}
    await env.LAB_MEDIA.put(key,bytes,{httpMetadata:{contentType:mime},customMetadata:referenceUploadMetadata(env)});
    try{await run(env,"INSERT INTO assets(id,owner_id,object_key,kind,mime,filename,bytes,created_at) VALUES(?,?,?,'source',?,?,?,?)",id,owner,key,mime,filename,bytes.length,now());}catch(e){await env.LAB_MEDIA.delete(key);throw e;}
    return json({id,filename,bytes:bytes.length},201);
  }
  if(path.startsWith('/api/assets/')&&path.endsWith('/video-url')&&method==='GET'){
    const id=uid(path.split('/')[3]),asset=await first(env,'SELECT * FROM assets WHERE id=? AND owner_id=?',id,owner);
    if(!asset||!['video/mp4','video/quicktime'].includes(asset.mime))fail(404,'Video not found.');
    const link=await signedInput(env,url,id,86400,true);
    return json({url:link,downloadUrl:link+'&download=1',mime:asset.mime,filename:asset.filename,bytes:asset.bytes});
  }
  if(path.startsWith('/api/assets/')&&path.endsWith('/thumbnail')&&method==='GET') {
    const parts=path.split('/');if(parts.length!==5||parts[4]!=='thumbnail')fail(404,'Unknown preview.');
    const a=await first(env,'SELECT * FROM assets WHERE id=? AND owner_id=?',uid(parts[3]),owner);
    if(!await customerAssetReadable(env,identity,a))fail(404,'File not found.');
    return serveGalleryThumbnail(env,a,ctx);
  }
  if(path.startsWith('/api/assets/')&&method==='GET') {
    const a=await first(env,'SELECT * FROM assets WHERE id=? AND owner_id=?',uid(path.split('/')[3]),owner);if(!await customerAssetReadable(env,identity,a))fail(404,'File not found.');return media(request,env,a);
  }
  if(path==='/api/drafts'&&method==='POST') {
    const data=await body(request),p=parameters(data.settings),id=crypto.randomUUID();
    const {primary}=await prepareInput(env,owner,data,p,null);
    await run(env,"INSERT INTO jobs(id,owner_id,source_id,params,state,created_at,updated_at) VALUES(?,?,?,?,'draft',?,?)",id,owner,primary?.id||null,JSON.stringify(p),now(),now());
    return json({job:jobView(await first(env,'SELECT * FROM jobs WHERE id=?',id))},201);
  }
  if(path==='/api/image-models/generate'&&method==='POST'){
    // This legacy endpoint is reserved for FAL Kling. Flash is priced and submitted
    // exclusively through SpicyAPI /api/quotes and /api/jobs.
    const data=await body(request),p=parameters(data.settings);
    if(p.engine!=='kling')fail(400,'Use the live SpicyAPI quote route for Seedream Flash.');
    if(!env.FAL_KEY)fail(503,'FAL API is not connected.');
    const ids=data.referenceSourceIds||[];
    if(!Array.isArray(ids))fail(400,'Invalid image references.');
    await validateImageReplacement(env,owner,data,p,{fail,source,falImageBytes,storedImageDimensions});
    const refs=ids.length?await sources(env,owner,ids,1):[];
    p.referenceSourceIds=refs.map(a=>a.id);p.referenceRoles=p.referenceRoles.slice(0,refs.length);
    if(refs.reduce((n,a)=>n+a.bytes,0)>16*1024*1024)fail(413,'Use smaller reference images: this route accepts up to 16 MiB combined.');
    const verified=[];
    for(const ref of refs){
      const bytes=await falImageBytes(env,ref),dimensions=storedImageDimensions(bytes,ref.mime);
      if(bytes.length>10000000||dimensions.width<300||dimensions.height<300||dimensions.width/dimensions.height<0.4||dimensions.width/dimensions.height>2.5)
        fail(400,'Kling needs a PNG, JPEG or WebP under 10 MB, at least 300 × 300 pixels, with a ratio between 0.4 and 2.5.');
      verified.push({ref,bytes,dimensions});
    }
    if(p.aspectRatio==='auto'){
      const first=p.referenceMode==='base'?verified[0]?.dimensions:null;
      p.aspectRatio=first?IMAGE_RATIOS.reduce((a,b)=>{const d=r=>Math.abs(Math.log(r.split(':')[0]/r.split(':')[1]/(first.width/first.height)));return d(b)<d(a)?b:a;},'16:9'):'16:9';
    }
    const prompt=assembledPrompt(p);
    if(!prompt.trim())fail(400,'Add a prompt or at least one reference photograph. No generation started.');
    if(prompt.length>2500)fail(400,'Kling prompt plus reference instructions exceeds 2,500 characters. Shorten the direction or notes.');
    p.model='fal-ai/kling-image/v3/'+(refs.length?'image-to-image':'text-to-image');
    buildImageModelInput(p,refs.map(()=>''),prompt);
    const reserved=await reserveFalImageJob(env,owner,refs[0]?.id||null,p,IMAGE_PRICES.kling);
    const job=await submitReservedFalJob(env,reserved,p,async()=>{
      const urls=await Promise.all(verified.map(({ref,bytes})=>falUploadImage(env.FAL_KEY,bytes,ref.mime)));
      return buildImageModelInput(p,urls,prompt);
    });
    return json({job:jobView(job)},202);
  }
  if(path==='/api/gemini/jobs'&&method==='POST') {
    if(!env.GEMINI_API_KEY)fail(503,'Gemini API key is not configured on this Worker.');
    const data=await body(request),p=parameters(data.settings);
    if(p.provider!=='gemini'||!['gemini','gemini21'].includes(p.engine)||(!p.prompt&&!(Array.isArray(data.referenceSourceIds)&&data.referenceSourceIds.length>0)))fail(400,'Choose Nano Banana Pro and add a prompt or reference photograph.');
    const count=Number(data.count||1),max=p.processing==='batch'?20:1;
    if(!Number.isInteger(count)||count<1||count>max)fail(400,p.processing==='batch'?'Batch supports 1 to 20 images.':'Normal mode submits one Nano Banana Pro image per request.');
    const geminiSql="(COALESCE(json_extract(params,'$.provider'),'')='gemini' OR COALESCE(json_extract(params,'$.engine'),'')='gemini' OR COALESCE(json_extract(params,'$.model'),'') LIKE 'gemini-%')";
    const interrupted=(await first(env,"SELECT COUNT(*) AS n FROM jobs WHERE owner_id=? AND state='uncertain' AND "+geminiSql,owner)).n;
    if(interrupted){
      // The owner checks the vendor directly; customers cannot access that dashboard.
      // An explicitly confirmed NEW paid request is permitted for customers only.
      // The uncertain original is never replayed, credited or silently discarded.
      if(!customer)fail(409,'No generation submitted: a Gemini request is interrupted. Verify it in Google AI Studio before resolving.');
      if(data.confirmNewCharge!==true)fail(409,'A previous Nano Banana Pro result is unconfirmed. Review Queue and explicitly confirm a NEW credit charge before creating another image. The previous image will not be retried.');
    }
    if(p.processing==='normal'){
      const active=(await first(env,"SELECT COUNT(*) AS n FROM jobs WHERE owner_id=? AND state IN ('submitting','queued','running') AND "+geminiSql+" AND COALESCE(json_extract(params,'$.processing'),'normal')!='batch'",owner)).n;
      if(active>=CONCURRENCY.image)fail(409,'No generation submitted: '+active+' / '+CONCURRENCY.image+' Nano Banana Pro slots are already active. Saving results do not use generation slots.');
    }
    const c=await config(env,owner),limit=c?.daily_limit_microusd||10000000,t=now(),day=Math.floor(t/86400000)*86400000,estimate=geminiEstimateMicros(p),totalEstimate=estimate*count;
    const spent=(await first(env,'SELECT COALESCE(SUM(estimate_microusd),0) AS n FROM spend WHERE owner_id=? AND created_at>=?',owner,day)).n;
    if(spent+totalEstimate>limit)fail(409,'No generation submitted: this Nano Banana Pro request would exceed your Lab daily spending limit.');
    const prepared=await geminiParts(env,owner,p,data.referenceSourceIds||[]),primary=prepared.refs[0]||null;
    if(p.processing==='batch'&&prepared.totalBytes*count*1.38>18*1024*1024)fail(413,'This Batch would exceed Google inline batch size because the reference images are repeated for each request. Use fewer images, fewer references, or Normal mode.');
    const ids=Array.from({length:count},()=>crypto.randomUUID());
    for(let i=0;i<count;i++){
      const params={...p,referenceSourceIds:prepared.refs.map(a=>a.id),batchIndex:i,batchCount:count,
        customerChargeCredits:creditsForJobUsd(estimate/1000000,p)};
      await run(env,"INSERT INTO jobs(id,owner_id,source_id,params,state,estimate_microusd,created_at,updated_at) VALUES(?,?,?,?, 'submitting',?,?,?)",ids[i],owner,primary?.id||null,JSON.stringify(params),estimate,t+i,t+i);
      await run(env,'INSERT INTO spend(job_id,owner_id,estimate_microusd,created_at) VALUES(?,?,?,?)',ids[i],owner,estimate,t+i);
    }
    if(p.processing==='normal'){
      const id=ids[0],j=await first(env,'SELECT * FROM jobs WHERE id=?',id);
      try{
        const is21=p.engine==='gemini21';
        const response=await geminiFetch(env,is21?'/interactions':'/models/'+GEMINI_MODEL+':generateContent',{
          method:'POST',body:is21?nano21Request(p,prepared.parts):geminiGenerateRequest(p,prepared.parts),timeout:180000
        });
        // Interactions 2.1 and generateContent Pro both use the established private R2 save path.
        const normalized=is21?(()=>{const output=nano21ImagePart(response);return {candidates:[{content:{parts:[{inlineData:{mimeType:output.mime,data:output.data}}]}}]};})():response;
        await run(env,"UPDATE jobs SET provider_id=?,state='saving',updated_at=? WHERE id=?",is21?'gemini-interactions':'gemini-standard',now(),id);
        await saveGeminiImage(env,{...j,provider_id:is21?'gemini-interactions':'gemini-standard'},normalized);
      }catch(e){
        const certain=e.definite!==false;
        await run(env,'UPDATE jobs SET state=?,error=?,updated_at=? WHERE id=?',certain?'failed':'uncertain',String(e.message||'Gemini generation failed.').slice(0,500),now(),id);
        // A known provider rejection did not incur Gemini generation cost.
        // D1 automatically refunds customer credits on this failed state.
        if(certain)await run(env,'DELETE FROM spend WHERE job_id=?',id);
      }
      return json({jobs:[jobView(await first(env,'SELECT * FROM jobs WHERE id=?',id))]},202);
    }
    const requests=ids.map((id,i)=>({request:geminiGenerateRequest(p,prepared.parts),metadata:{key:id,index:i}}));
    try{
      const created=await geminiFetch(env,'/models/'+GEMINI_MODEL+':batchGenerateContent',{method:'POST',body:{batch:{display_name:'PV Lab '+new Date(t).toISOString(),input_config:{requests:{requests}}}},timeout:30000});
      const name=created?.name;if(typeof name!=='string'||!/^batches\/[A-Za-z0-9._-]+$/.test(name))throw new Error('Gemini did not return a valid batch job name.');
      await run(env,"UPDATE jobs SET provider_id=?,state='queued',updated_at=? WHERE owner_id=? AND id IN ("+ids.map(()=>'?').join(',')+")",name,now(),owner,...ids);
    }catch(e){
      const state=e.definite===false?'uncertain':'failed',msg=String(e.message||'Gemini batch submission failed.').slice(0,500);
      for(const id of ids){
        await run(env,'UPDATE jobs SET state=?,error=?,updated_at=? WHERE id=?',state,msg,now(),id);
        if(state==='failed')await run(env,'DELETE FROM spend WHERE job_id=?',id);
      }
    }
    const jobs=[];for(const id of ids)jobs.push(jobView(await first(env,'SELECT * FROM jobs WHERE id=?',id)));
    return json({jobs},202);
  }

  if(path==='/api/fal/pose-preview'&&method==='POST'){
    if(!env.FAL_KEY)fail(503,'fal.ai is not configured on this Worker.');
    const data=await body(request),pose=await source(env,owner,data.poseSourceId);
    const map=await createFalPoseMap(env,owner,url,pose,null);
    return json({assetId:map.id,billingNote:'DWPose preview uses fal.ai metered compute and is billed by fal.ai separately from the Lab image estimate.'},201);
  }
  if(path==='/api/fal/krea-3'&&method==='POST'){
    if(!env.FAL_KEY)fail(503,'Krea 3 requires a configured fal.ai API key.');
    const data=await body(request),p=parameters(data.settings);
    if(p.engine!=='krea3'||p.provider!=='fal'||p.mode!=='image')fail(400,'Choose Krea 3.');
    if(data.sourceId||data.lastSourceId||data.transferSourceIds?.length)
      fail(400,'Krea 3 uses only the listed image references; the Base is Reference 1.');
    const ids=data.referenceSourceIds||[];
    if(!Array.isArray(ids)||ids.length>4||new Set(ids).size!==ids.length)
      fail(400,'Krea 3 accepts up to four distinct image references.');
    const refs=ids.length?await sources(env,owner,ids,4):[];
    if(refs.length!==p.referenceRoles.length)fail(400,'Krea 3 reference roles must match the images.');
    p.referenceSourceIds=refs.map(a=>a.id);
    if(refs.reduce((n,a)=>n+a.bytes,0)>32*1024*1024)
      fail(413,'Krea 3 accepts at most 32 MiB of input photographs combined.');
    const prompt=assembledPrompt(p),builtIn=builtInMoodReferences(p);
    if(!prompt.trim())fail(400,'Krea 3 needs a direction or a photograph.');
    const inputCount=refs.length+builtIn.length;
    p.model=inputCount?KREA3_EDIT:KREA3_TEXT;
    const estimate=krea3EstimateMicros(p,inputCount);
    const reserved=await reserveFalImageJob(env,owner,refs[0]?.id||null,p,estimate);
    const job=await submitReservedFalJob(env,reserved,p,async()=>{
      const uploaded=await Promise.all([...refs.map(async a=>falUploadImage(env.FAL_KEY,await falImageBytes(env,a),a.mime)),
        ...builtIn.map(a=>falUploadImage(env.FAL_KEY,Uint8Array.from(atob(a.data),c=>c.charCodeAt(0)),a.mime))]);
      return krea3Input(p,uploaded,prompt);
    });
    return json({job:jobView(job)},202);
  }
  if(path==='/api/fal/krea'&&method==='POST'){
    // Trial-only owner generation: do not expose an unpriced customer model.
    if(customer)fail(403,'Krea 2 LoRA is not yet available for customer credits.');
    if(!env.FAL_KEY)fail(503,'fal.ai is not configured on this Worker.');
    const data=await body(request),p=parameters(data.settings);
    if(p.provider!=='fal'||p.engine!=='soul'||p.trainer!=='krea2'||p.model!==KREA_MODEL||p.mode!=='image')
      fail(400,'Choose a trained Krea 2 character.');
    if(data.sourceId||data.lastSourceId||!Array.isArray(data.referenceSourceIds||[])||data.referenceSourceIds?.length)
      fail(400,'Krea 2 LoRA accepts a prompt and trained identity only, not reference photos.');
    if(await first(env,'SELECT adapter_id FROM soul_reinterpret_links WHERE adapter_id=?',p.characterId))
      fail(400,'Secondary Z-Image adapters cannot generate through Krea 2.');
    const character=await readySoulCharacter(env,owner,p.characterId,soulDeps());
    if(!isKreaTrigger(character.trigger_word))fail(409,'This character uses a different LoRA base. Select a trained Krea 2 identity.');
    p.triggerWord=character.trigger_word;
    const estimate=kreaEstimateMicros(p.aspectRatio),reserved=await reserveFalImageJob(env,owner,null,p,estimate);
    const job=await submitReservedFalJob(env,reserved,p,async()=>{
      const weights=await soulWeightUrl(env,url,character,soulDeps());
      return kreaInferenceInput({prompt:p.prompt,triggerWord:p.triggerWord,weightUrl:weights,identityStrength:p.identityStrength,aspectRatio:p.aspectRatio,outputFormat:p.outputFormat});
    });
    return json({job:jobView(job)},202);
  }
  if(path==='/api/fal/soul-pro'&&method==='POST'){
    if(!env.FAL_KEY)fail(503,'fal.ai is not configured on this Worker.');
    const data=await body(request),p=parameters(data.settings);
    if(p.provider!=='fal'||p.engine!=='soulpro'||p.mode!=='identity-edit')fail(400,'Choose PV Soul Pro Identity Edit.');
    const base=await source(env,owner,data.sourceId);
    if(!base.mime?.startsWith('image/'))fail(400,'PV Soul Pro base must be an image.');
    let identityIds=Array.isArray(data.referenceSourceIds)&&data.referenceSourceIds.length?data.referenceSourceIds:null;
    if(!identityIds){
      const pack=await first(env,'SELECT refs FROM packs WHERE owner_id=? AND name=? ORDER BY created_at DESC LIMIT 1',owner,SOUL_PRO_IDENTITY_PACK);
      if(pack)identityIds=JSON.parse(pack.refs).map(r=>r.id);
    }
    if(!identityIds?.length)fail(409,'Set the persistent Nina identity once before using PV Soul Pro.');
    const refs=await sources(env,owner,identityIds,4);
    if(refs.some(a=>!a.mime?.startsWith('image/')))fail(400,'PV Soul Pro identity references must be images.');
    p.referenceSourceIds=refs.map(a=>a.id);p.referenceRoles=refs.map(a=>({name:a.filename,role:'identity',note:''}));
    if([base,...refs].reduce((n,a)=>n+a.bytes,0)>14*1024*1024)fail(413,'PV Soul Pro inputs exceed the 14 MiB total-input limit. Use smaller identity images.');
    p.inputTransport='fal-cdn';
    const estimate=soulProEstimateMicros(p),reserved=await reserveFalImageJob(env,owner,base.id,p,estimate);
    const job=await submitReservedFalJob(env,reserved,p,async()=>{
      const assets=[base,...(p.soulProModel==='kontextmax'?refs.slice(0,3):refs)];
      const uploaded=await Promise.allSettled(assets.map(async a=>falUploadImage(env.FAL_KEY,await falImageBytes(env,a),a.mime)));
      const failed=uploaded.find(r=>r.status==='rejected');if(failed)throw failed.reason;
      const urls=uploaded.map(r=>r.value);
      return buildSoulProInput(p,{sourceUrl:urls[0],identityUrls:urls.slice(1)});
    });
    return json({job:jobView(job)},202);
  }
  if(path==='/api/fal/controlled-pose'&&method==='POST'){
    if(!env.FAL_KEY)fail(503,'fal.ai is not configured on this Worker.');
    const data=await body(request),p=parameters(data.settings);
    if(p.provider!=='fal'||p.engine!=='fal'||p.mode!=='controlled-pose')fail(400,'Choose Controlled Pose and add a prompt.');
    const refs=await sources(env,owner,data.referenceSourceIds,5),roles=controlledPoseRefs(p.referenceRoles,refs.length,{fail});
    p.referenceSourceIds=refs.map(a=>a.id);p.referenceRoles=p.referenceRoles.slice(0,refs.length);
    const pose=refs[roles.pose],identity=roles.identity.map(i=>refs[i]);
    const poseMap=await createFalPoseMap(env,owner,url,pose,data.poseMapSourceId||null);p.poseMapSourceId=poseMap.id;
    const poseMapUrl=await signedInput(env,url,poseMap.id,86400),identityUrls=await Promise.all(identity.map(a=>signedInput(env,url,a.id,86400)));
    const input=buildControlledPoseInput(p,{poseMapUrl,identityUrls}),estimate=controlledPoseEstimateMicros(p);
    const reserved=await reserveFalImageJob(env,owner,pose.id,p,estimate),job=await submitReservedFalJob(env,reserved,p,input);
    return json({job:jobView(job)},202);
  }
  if(path==='/api/fal/repair'&&method==='POST'){
    if(!env.FAL_KEY)fail(503,'fal.ai is not configured on this Worker.');
    const data=await body(request),p=parameters(data.settings);
    if(p.provider!=='fal'||p.engine!=='fal'||p.mode!=='controlled-repair')fail(400,'Choose Repair Region and add a prompt.');
    const image=await source(env,owner,data.sourceId),mask=await source(env,owner,data.maskSourceId);
    p.repairSourceId=image.id;p.maskSourceId=mask.id;
    const refs=Array.isArray(data.referenceSourceIds)&&data.referenceSourceIds.length?await sources(env,owner,data.referenceSourceIds,5):[];
    p.referenceSourceIds=refs.map(a=>a.id);p.referenceRoles=(p.referenceRoles||[]).slice(0,refs.length);
    const roles=controlledRepairRefs(p.referenceRoles,refs.length,{fail});
    let poseMap=null;
    if(roles.pose!==null){poseMap=await createFalPoseMap(env,owner,url,refs[roles.pose],data.poseMapSourceId||null);p.poseMapSourceId=poseMap.id;}
    const identity=roles.identity.map(i=>refs[i]),identityUrls=await Promise.all(identity.map(a=>signedInput(env,url,a.id,86400)));
    const input=buildRepairInput(p,{imageUrl:await signedInput(env,url,image.id,86400),maskUrl:await signedInput(env,url,mask.id,86400),poseMapUrl:poseMap?await signedInput(env,url,poseMap.id,86400):null,identityUrls});
    const estimate=controlledRepairEstimateMicros(p),reserved=await reserveFalImageJob(env,owner,image.id,p,estimate),job=await submitReservedFalJob(env,reserved,p,input);
    return json({job:jobView(job)},202);
  }

  if(path==='/api/quotes'&&method==='POST') {
    const quoteStartedAt=now();
    const data=await body(request),p=parameters(data.settings);
    const quoteCount=data.count===undefined?1:Number(data.count);
    if(!Number.isInteger(quoteCount)||quoteCount<1||quoteCount>4)fail(400,'Choose 1 to 4 images for one price check.');
    if(quoteCount>1&&!(p.type==='image'&&['gptimage','seedream55','seedream','seedreamlite','flash','qwen3','zspicy'].includes(p.engine)&&p.mode==='image'&&p.provider==='spicy'))fail(400,'Multiple prices in one request are supported only for SpicyAPI image generation.');
    if(!['upscale','reinterpret'].includes(p.mode)&&!p.prompt&&!(p.engine==='magi2'&&p.mode==='start'&&data.sourceId)&&!(p.engine==='seedance'&&p.mode==='transform')&&!(supportsReferenceGuidance(p)&&Array.isArray(data.referenceSourceIds)&&data.referenceSourceIds.length>0))fail(400,'Add a prompt or at least one reference photograph.');
    // SpicyAPI Extend only accepts one source video. Never switch providers
    // or silently omit attached identity photos when quoting a continuation.
    if(p.engine==='seedance'&&p.mode==='extend'&&
      (data.referenceSourceIds?.length||data.transferSourceIds?.length||p.referenceRoles?.length))
      fail(400,'SpicyAPI Extend uses the source video only. Remove character photos to extend it, or use Reference set for a new shot. Nothing generated or charged.');
    if(p.engine==='seedance'&&p.mode==='transform'&&customer&&env.LAB_CUSTOMER_VIDEO_TRANSFORM_ENABLED!=='true')
      fail(403,'Transform customer billing is not enabled. Nothing submitted.');
    if(p.provider==='spicy'&&p.engine==='video-upscale'){
      if(data.lastSourceId||data.referenceSourceIds?.length||data.transferSourceIds?.length)
        fail(400,'SpicyAPI video upscaling uses one original MP4, without extra references.');
      const primary=await source(env,owner,data.sourceId);
      if(primary.mime!=='video/mp4'||!primary.bytes||primary.bytes>SPICY_VIDEO_UPSCALE_MAX_BYTES)
        fail(400,'SpicyAPI accepts an MP4 up to 90 MB. Choose another model for MOV or larger videos.');
      const head=await env.LAB_MEDIA.head(primary.object_key);
      if(!head)fail(404,'Source video is missing from private storage.');
      if(head.size!==primary.bytes)fail(409,'Source video changed. Upload again.');
      let metadata;
      try{metadata=await inspectUpscaleVideoRanges(primary.bytes,async(offset,length)=>{
        const part=await env.LAB_MEDIA.get(primary.object_key,{range:{offset,length}});
        if(!part)throw Error('Source MP4 is missing.');return part.arrayBuffer();
      });}catch(error){fail(400,String(error.message).slice(0,300));}
      const quoted=quotedVideoUpscale(p,metadata,{fail});
      const bill=spicyVideoUpscaleBillable(quoted);
      quoted.spicyUpscaleBillableSeconds=bill.seconds;
      quoted.spicyUpscaleFixedPriceVersion=SPICY_VIDEO_UPSCALE_RETAIL_VERSION;
      const {key}=await requireConfigured(env,owner);
      const input=buildVideoUpscaleInput(quoted,await signedInput(env,url,primary.id,86400));
      const payload={model:quoted.model,input};
      const providerQuote=await vendorRequest('/jobs/quote',key,payload);
      const maximum=micros(providerQuote.maxCharge),estimated=micros(providerQuote.estimatedCost);
      const expiresAt=Date.parse(providerQuote.expiresAt);
      // Supplier docs: video length is billed at its real ceiling; a quote may
      // reserve the maximum 60 seconds. Fail closed if rates or holds change.
      if(providerQuote.currency!=='USD'||!providerQuote.quoteId||
         !Number.isFinite(expiresAt)||expiresAt<=now()||
         estimated>maximum||maximum<bill.actualMicros||maximum>bill.maxMicros)
        fail(409,'SpicyAPI video upscale pricing differs from the verified 3–60-second schedule. No charge or generation. Review the supplier quote.');
      const creditCost=creditsForJobUsd(maximum/1000000,quoted);
      if(!isFixedSpicyVideoUpscaleRetail(quoted))
        fail(409,'Video duration pricing could not be verified. Nothing submitted.');
      const id=crypto.randomUUID(),expires=Math.min(expiresAt,now()+290000);
      await run(env,'INSERT INTO quotes(id,owner_id,source_id,params,estimate_microusd,expires_at,vendor_quote_id,expected_cost,payload) VALUES(?,?,?,?,?,?,?,?,?)',
        id,owner,primary.id,JSON.stringify({...quoted,customerChargeCredits:creditCost}),
        maximum,expires,providerQuote.quoteId,String(providerQuote.estimatedCost),JSON.stringify(payload));
      return json({id,provider:'SpicyAPI',settings:quoted,estimatedUsd:bill.actualMicros/1000000,
        maxUsd:maximum/1000000,creditCost,expiresAt:expires,
        priceIsEstimate:false,requiresPriceReview:true,
        notice:'Credits are priced from the verified '+bill.seconds+' source seconds. SpicyAPI may temporarily reserve up to 60 seconds on the provider wallet. The final provider charge can differ. No task submitted.'});
    }
    if(p.provider==='fal'&&p.engine==='video-upscale'){
      if(!env.FAL_KEY)fail(503,'fal.ai video upscaling is not configured on this Worker.');
      if(data.lastSourceId||data.referenceSourceIds?.length||data.transferSourceIds?.length)
        fail(400,'Choose one original video, without extra references.');
      const primary=await source(env,owner,data.sourceId);
      if(!['video/mp4','video/quicktime'].includes(primary.mime)||!primary.bytes||primary.bytes>VIDEO_UPSCALE_MAX_BYTES)
        fail(400,'Choose an MP4 or MOV video up to 20 GB.');
      const head=await env.LAB_MEDIA.head(primary.object_key);
      if(!head)fail(404,'Source video is missing from private storage.');
      if(head.size!==primary.bytes)fail(409,'Source video changed. Upload again.');
      let metadata;
      try{metadata=await inspectUpscaleVideoRanges(primary.bytes,async(offset,length)=>{
        const object=await env.LAB_MEDIA.get(primary.object_key,{range:{offset,length}});
        if(!object)throw Error('Source video is missing.');return object.arrayBuffer();
      });}catch(e){fail(400,String(e.message).slice(0,300));}
      const quoted=quotedVideoUpscale(p,metadata,{fail});
      const estimate=videoUpscaleEstimateMicros(quoted),creditCost=creditsForJobUsd(estimate/1000000,quoted);
      const input=buildVideoUpscaleInput(quoted,await signedInput(env,url,primary.id,86400));
      const id=crypto.randomUUID(),expires=now()+290000;
      await run(env,'INSERT INTO quotes(id,owner_id,source_id,params,estimate_microusd,expires_at,vendor_quote_id,expected_cost,payload) VALUES(?,?,?,?,?,?,?,?,?)',
        id,owner,primary.id,JSON.stringify({...quoted,customerChargeCredits:creditCost}),estimate,expires,
        'fal-video-upscale-v1',String(estimate/1000000),JSON.stringify({model:quoted.model,input,source:{id:primary.id,bytes:primary.bytes}}));
      return json({id,estimatedUsd:estimate/1000000,maxUsd:estimate/1000000,creditCost,expiresAt:expires,
        settings:quoted,provider:'fal.ai',priceIsEstimate:true,requiresPriceReview:true,
        notice:'Estimated from verified video duration, frame timing and output resolution. Includes provider-rounding allowance. No upscaling job has been submitted.'});
    }
    if(p.provider==='fal'&&p.type==='image'&&p.mode==='upscale'){
      if(!env.FAL_KEY)fail(503,'fal.ai upscaling is not configured on this Worker.');
      const {primary,input,prepared}=await prepareInput(env,owner,data,p,url),estimate=falUpscaleEstimateMicros(p),id=crypto.randomUUID(),expires=now()+290000;
      const payload={model:p.model,input,source:{id:primary.id,mime:primary.mime,bytes:prepared.bytes.length,sha256:prepared.sha256}};
      await run(env,'INSERT INTO quotes(id,owner_id,source_id,params,estimate_microusd,expires_at,vendor_quote_id,expected_cost,payload) VALUES(?,?,?,?,?,?,?,?,?)',id,owner,primary.id,JSON.stringify({...p,customerChargeCredits:creditsForJobUsd(estimate/1000000,p)}),estimate,expires,'fal-upscale-v1',String(estimate/1000000),JSON.stringify(payload));
      return json({id,estimatedUsd:estimate/1000000,maxUsd:estimate/1000000,creditCost:creditsForJobUsd(estimate/1000000,p),expiresAt:expires,settings:p,provider:'fal.ai',priceIsEstimate:true,requiresPriceReview:true,notice:'Estimated from verified source dimensions and the published output-megapixel price. Not a guaranteed provider charge. No upscale was submitted.'});
    }
    if(p.provider==='fal'&&p.type==='video'){
      if(!env.FAL_KEY)fail(503,'fal.ai video is not configured on this Worker.');
      const {primary,input}=await prepareInput(env,owner,data,p,url),estimate=falVideoEstimateMicros(p),creditCost=creditsForJobUsd(estimate/1000000,p),id=crypto.randomUUID(),expires=now()+290000,payload={model:p.model,input};
      await run(env,'INSERT INTO quotes(id,owner_id,source_id,params,estimate_microusd,expires_at,vendor_quote_id,expected_cost,payload) VALUES(?,?,?,?,?,?,?,?,?)',id,owner,primary?.id||null,JSON.stringify({...p,customerChargeCredits:creditCost}),estimate,expires,'fal-direct-video',String(estimate/1000000),JSON.stringify(payload));
      return json({id,estimatedUsd:estimate/1000000,maxUsd:estimate/1000000,creditCost,expiresAt:expires,settings:p,provider:'fal.ai',priceIsEstimate:true,notice:'fal.ai does not return a bound preflight quote for this route. This is the current pricing estimate for the selected duration, resolution and supplied references; fal.ai billing remains authoritative.'});
    }
    const {key}=await requireConfigured(env,owner);
    const {primary,input}=await prepareInput(env,owner,data,p,url);
    if(p.type==='video'&&Array.isArray(input.reference_image_urls)&&p.referenceSourceIds?.length){
      const ids=data.transferSourceIds??p.referenceSourceIds;
      if(!Array.isArray(ids)||ids.length!==p.referenceSourceIds.length||new Set(ids).size!==ids.length)fail(400,'Prepared video references must match the selected images in order.');
      const transfers=await sources(env,owner,ids,p.engine==='seedance'?30:10);
      p.transferSourceIds=transfers.map(a=>a.id);
      input.reference_image_urls=await stageImageReferences(env,owner,p.transferSourceIds,key,p.engine==='seedance'?30:10,0,[],false,quoteStartedAt+100000);
    }
    if(p.type==='image'){
      const originals=['upscale','reinterpret'].includes(p.mode)?[primary.id]:p.referenceSourceIds;
      const builtIn=builtInMoodReferences(p);
      if(originals.length){
        const ids=data.transferSourceIds??originals;
        if(!Array.isArray(ids)||ids.length!==originals.length||new Set(ids).size!==ids.length)fail(400,'Working copies must match the original images in order.');
        const transfers=await sources(env,owner,ids);
        const originalsData=await sources(env,owner,originals);
        p.transferSourceIds=transfers.map(a=>a.id);
        p.transferNotes=transfers.map((a,i)=>a.id===originals[i]?'':originalsData[i].filename+': original '+(originalsData[i].bytes/1048576).toFixed(2)+' MiB; provider working copy '+(a.bytes/1048576).toFixed(2)+' MiB.').filter(Boolean);
      }
      if(originals.length||builtIn.length){
        const uris=await stageImageReferences(env,owner,p.transferSourceIds||[],key,10,['seedream55','seedream','seedreamlite','flash'].includes(p.engine)?36000000:0,builtIn,false,quoteStartedAt+100000);
        if(['upscale','reinterpret'].includes(p.mode))input.image_url=uris[0];else input.image_urls=uris;
      }
    }
    // Stage the exact reference bytes once, then price each image independently.
    // Identical provider inputs may share a vendor quote ID, while each PV LAB
    // quote and paid task still has its own internal ID; no paid inference begins here.
    // The callback must match the priced request exactly. For Spicy accounts
    // without a webhook signing key, bind the wake-up URL to a private quote ID
    // generated before pricing, not to the later paid job ID.
    const callbackEnabled=typeof env.SPICY_WEBHOOK_SECRET==='string'&&env.SPICY_WEBHOOK_SECRET.length>=16&&
      p.type==='image'&&p.engine==='seedream'&&!!p.moodId;
    const wakeQuoteId=!callbackEnabled&&quoteCount===1&&p.type==='image'&&p.engine==='seedream'&&!!p.moodId
      ?crypto.randomUUID():null;
    const wakeToken=wakeQuoteId?await spicyWakeToken(env.LAB_SECRET,wakeQuoteId):null;
    const callBackUrl=callbackEnabled
      ?'https://parallel-vision-lab.parallelvision.workers.dev/api/webhooks/spicy'
      :wakeQuoteId?'https://parallel-vision-lab.parallelvision.workers.dev/api/webhooks/spicy/wakeup/'+wakeQuoteId+'?v='+wakeToken:null;
    const payload={model:p.model,input,...(callBackUrl?{callBackUrl}:{})};
    let replies;
    try{
      replies=await Promise.all(Array.from({length:quoteCount},()=>vendorRequest('/jobs/quote',key,payload)));
    }catch(error){
      // An account may destroy staged reference URIs after a previous task.
      // Repair only a clearly rejected media preflight, once and before payment.
      const badReference=p.engine==='seedream'&&p.type==='image'&&Array.isArray(input.image_urls)&&
        input.image_urls.length>0&&[400,422].includes(error.status)&&
        /file|reference|image_url|staged|expired|asset|uri/i.test(String(error.message||''));
      if(!badReference)throw error;
      const references=await stageImageReferences(env,owner,p.transferSourceIds||[],key,10,36000000,
        builtInMoodReferences(p),true,quoteStartedAt+100000);
      payload.input.image_urls=references;
      replies=await Promise.all(Array.from({length:quoteCount},()=>vendorRequest('/jobs/quote',key,payload)));
    }
    const time=now(),payloadJson=JSON.stringify(payload);
    const priced=replies.map(q=>{
      const estimate=micros(q.estimatedCost),maximum=micros(q.maxCharge),expiry=Date.parse(q.expiresAt);
      if(p.engine==='seedance'&&p.mode==='transform'&&maximum>TRANSFORM_MAX_ESTIMATE_MICROS)
        fail(409,'SpicyAPI Transform quote exceeds the $20 provider safety limit. Choose a shorter MP4 or lower resolution. Nothing submitted.');
      if(p.engine==='seedance'&&p.mode==='extend'){
        // Source billing is disputed across SpicyAPI's own model page,
        // localized model page and its 2026-10-13 changelog. Respect the
        // full quoted customer authorization until the real settlement policy
        // is confirmed. No unverified output-only retail discount.
        const rate={'480p':73800,'720p':165900,'1080p':408200}[p.resolution];
        const expectedMax=(rate||0)*(30+p.duration);
        if(!expectedMax||maximum!==expectedMax)
          fail(409,'Seedance Extend supplier price changed. No generation or customer debit occurred. Review the provider rate before continuing.');
        // An explanatory final-charge estimate is only available when the
        // source duration was verified and the LIVE supplier hold matches rate.
        const expected=seedanceExtendCostEstimate({
          resolution:p.resolution,sourceSeconds:p.extendVerifiedSourceSeconds,
          outputSeconds:p.duration,maximumMicros:maximum
        });
        if(expected){
          p.extendEstimateVersion=SEEDANCE_EXTEND_ESTIMATE_VERSION;
          p.extendBillableSourceSeconds=expected.billableSourceSeconds;
        }
      }
      if((customer||isFixedReferenceRetail(p))&&p.engine==='seedance'&&p.mode==='reference'&&p.referenceVideoIds?.length){
        // A 30-second vendor preauthorization is NOT a customer price. The
        // maximum must match the live published tier before prorating retail.
        const rateMicros={'480p':73800,'720p':165900,'1080p':408200}[p.resolution];
        const verifiedMaximum=rateMicros*(30+p.duration);
        if(!isFixedReferenceRetail(p)||Math.abs(maximum-verifiedMaximum)>10000)
          fail(409,'Reference-video pricing changed at the provider. No generation or customer debit occurred. Review the rate before continuing.');
      }
      if(customer&&p.engine==='seedance'&&p.mode==='transform'){
        // Only a live, genuinely 30s-bound provider quote can be prorated into
        // a fixed customer price. If SpicyAPI changes its rates or pricing basis,
        // fail closed rather than silently undercharge or mislead customers.
        const published30SecondMicros={'480p':6120000,'720p':13680000,'1080p':34200000}[p.resolution];
        if(!isFixedTransformRetail(p)||!published30SecondMicros||
           Math.abs(maximum-published30SecondMicros)>10000)
          fail(409,'Transform fixed price could not be verified against the live provider quote. Nothing submitted.');
      }
      if(q.currency!=='USD'||typeof q.quoteId!=='string'||!q.quoteId||maximum<estimate||
         (customer&&maximum===0)||!Number.isFinite(expiry)||expiry<=time)
        fail(502,'Provider did not return a usable, bounded quote. Nothing submitted.');
      const id=wakeQuoteId||crypto.randomUUID(),expires=Math.min(expiry,time+290000);
      return {id,estimatedUsd:estimate/1000000,maxUsd:maximum/1000000,expiresAt:expires,
        settings:p,provider:'SpicyAPI',vendorQuoteId:q.quoteId,expectedCost:String(q.estimatedCost),
        notice:'This quote is bound to your exact input. Generation starts only when you confirm. Provider terms apply; a result you dislike is still a paid generation.'};
    });
    // The vendor quote identifies an exact payload and price, not a paid task.
    // It may be repeated for identical requests. Keep independent internal quote
    // IDs and submission idempotency keys, but reject inconsistent bound prices.
    const sharedProviderQuotes=new Map();
    for(const q of priced){
      const prior=sharedProviderQuotes.get(q.vendorQuoteId);
      if(prior){
        if(prior.expectedCost!==q.expectedCost||prior.estimatedUsd!==q.estimatedUsd||prior.maxUsd!==q.maxUsd)
          fail(502,'The provider returned inconsistent amounts for a shared price identifier. Nothing generated; please retry the price check.');
        prior.expiresAt=Math.min(prior.expiresAt,q.expiresAt);
      }else sharedProviderQuotes.set(q.vendorQuoteId,{...q});
    }
    for(const q of priced)q.expiresAt=sharedProviderQuotes.get(q.vendorQuoteId).expiresAt;
    const statement='INSERT INTO quotes(id,owner_id,source_id,params,estimate_microusd,expires_at,vendor_quote_id,expected_cost,payload) VALUES(?,?,?,?,?,?,?,?,?)';
    const insertArgs=q=>[q.id,owner,primary?.id||null,JSON.stringify({...p,customerChargeCredits:creditsForJobUsd(q.maxUsd,p)}),Math.round(q.maxUsd*1000000),q.expiresAt,q.vendorQuoteId,q.expectedCost,payloadJson];
    if(quoteCount===1)await run(env,statement,...insertArgs(priced[0]));
    else await env.LAB_DB.batch(priced.map(q=>stmt(env,statement,...insertArgs(q))));
    if(p.engine==='seedream'&&p.moodId){
      const quotedAt=now();
      for(const item of priced)
        try{await run(env,'INSERT OR IGNORE INTO lab_mood_performance(quote_id,owner_id,quote_started_at,quote_ready_at) VALUES(?,?,?,?)',
          item.id,owner,quoteStartedAt,quotedAt);}catch{}
    }
    const response=priced.map(({vendorQuoteId,expectedCost,...publicQuote})=>({...publicQuote,creditCost:creditsForJobUsd(publicQuote.maxUsd,publicQuote.settings)}));
    return json(quoteCount===1?response[0]:{quotes:response});
  }
  if(path==='/api/jobs'&&method==='POST') {
    const data=await body(request);if(data.confirm!==true)fail(400,'Confirm the estimated charge.');
    const quoteId=uid(data.quoteId);
    let old=await first(env,'SELECT * FROM jobs WHERE quote_id=? AND owner_id=?',quoteId,owner);if(old)return json({job:jobView(old)});
    const q=await first(env,'SELECT * FROM quotes WHERE id=? AND owner_id=? AND expires_at>?',quoteId,owner,now());
    if(!q)fail(409,'Quote expired. Review the cost again.');
    const params=JSON.parse(q.params||'{}'),savedPayload=JSON.parse(q.payload);
    // Customer accounts cannot redeem old owner-only beta quotes.
    if(params.engine==='precision-spicy'){
      if(customer||!params.precisionEdit||
         !['remove','anatomy'].includes(params.precisionOperation)||
         savedPayload.model!==params.model||
         savedPayload.model!==(params.precisionOperation==='remove'
           ?'spicyapi/object-eraser-v1/edit':'alibaba/qwen-image-2.1/edit')||
         !params.precisionOriginalId||!params.maskSourceId||!params.repairSourceId||
         !savedPayload.input?.mask_url)
        fail(403,'This masked Retouch quote is not authorized. Nothing generated or charged.');
    }
    // Recheck bound quotes at submission, including quotes made before rollout.
    if(customer&&env.LAB_MINOR_PROMPT_SAFETY_ENABLED==='true'){
      const checkRequest=new Request(request.url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({settings:params})});
      await checkCustomerPromptSafety(env,checkRequest);
    }
    if(params.engine==='klinghf'||/^kling-video\/v3\.0\/pro\//.test(params.model||''))
      fail(409,'Legacy Higgsfield Kling quotes are disabled. Select Kling 3.0 and review a fresh SpicyAPI price. Nothing submitted.');
    if(customer&&params.engine==='seedance'&&params.mode==='reference'&&params.referenceVideoIds?.length&&
       !isFixedReferenceRetail(params))
      fail(409,'Reference-video pricing has changed. Review a fresh duration-based quote; nothing submitted.');
    if(params.engine==='seedance'&&params.mode==='transform'){
      if(params.provider!=='spicy'||q.vendor_quote_id==='higgsfield-video-transform-character-v1')
        fail(409,'This is an old Higgsfield Transform quote. Review a new SpicyAPI price; nothing submitted.');
      if(customer&&env.LAB_CUSTOMER_VIDEO_TRANSFORM_ENABLED!=='true')
        fail(403,'Transform customer billing is not enabled. Nothing submitted.');
      if(customer&&!isFixedTransformRetail(params))
        fail(409,'Transform pricing has changed. Review a new source-duration price; nothing submitted.');
      if(q.estimate_microusd>TRANSFORM_MAX_ESTIMATE_MICROS||savedPayload.model!=='bytedance/seedance-2.5/video-edit'||
         !savedPayload.input?.video_url||!Array.isArray(savedPayload.input.reference_image_urls)||
         savedPayload.input.reference_image_urls.length!==params.referenceSourceIds?.length)
        fail(409,'Transform input or quoted cost is invalid. Review a fresh SpicyAPI price; nothing submitted.');
    }
    // Refuse historical mixed-Extend quotes even when they were issued before
    // this release. A fresh SpicyAPI quote is mandatory before spending.
    if(params.engine==='seedance'&&params.mode==='extend'&&
       (params.extendFixedChargeVersion||
        params.provider!=='spicy'||q.vendor_quote_id==='higgsfield-video-extend'||
        params.referenceSourceIds?.length||savedPayload.model!=='bytedance/seedance-2.5/video-extend'||
        !!savedPayload.input?.image_urls))
      fail(409,'Old or incompatible Extend quote. Remove character photos and review a new SpicyAPI price. Nothing submitted or charged.');
    if(params.provider==='spicy'&&params.engine==='video-upscale'){
      const expected=spicyVideoUpscaleBillable(params);
      if(!isFixedSpicyVideoUpscaleRetail(params)||!q.source_id||
         savedPayload.model!=='spicyapi/video-upscaler-v1/upscale'||
         savedPayload.input?.resolution!==params.resolution||
         typeof savedPayload.input?.video_url!=='string'||
         q.estimate_microusd<expected.actualMicros||q.estimate_microusd>expected.maxMicros)
        fail(409,'Video upscaler price or source has changed. Review a fresh quote before payment.');
      await source(env,owner,q.source_id);
    }
    if(params.provider==='fal'&&params.type==='image'&&params.mode==='upscale')return json({job:jobView(await submitFalUpscaleQuote(env,owner,q,params,savedPayload))},202);
    if(params.provider==='fal'&&params.type==='video'){
      if(!env.FAL_KEY)fail(503,'fal.ai video is not configured on this Worker.');
      for(const assetId of linkedSourceIds(q))await source(env,owner,assetId);
      const c=await config(env,owner),limit=c?.daily_limit_microusd||10000000,id=crypto.randomUUID(),t=now(),day=Math.floor(t/86400000)*86400000;
      const falSql="COALESCE(json_extract(params,'$.provider'),'')='fal'";
      const inserted=await run(env,"INSERT INTO jobs(id,owner_id,source_id,quote_id,params,state,estimate_microusd,created_at,updated_at) SELECT ?,?,?,?,?,'submitting',?,?,? WHERE NOT EXISTS(SELECT 1 FROM jobs WHERE owner_id=? AND state='uncertain' AND "+falSql+") AND (SELECT COUNT(*) FROM jobs WHERE owner_id=? AND state IN ('submitting','queued','running','uncertain') AND "+falSql+" AND CASE WHEN json_extract(params,'$.type')='image' THEN 'image' ELSE 'video' END='video')<? AND (SELECT COALESCE(SUM(estimate_microusd),0) FROM spend WHERE owner_id=? AND created_at>=?)+?<=?",id,owner,q.source_id,q.id,q.params,q.estimate_microusd,t,t,owner,owner,CONCURRENCY.video,owner,day,q.estimate_microusd,limit);
      if(!inserted.meta.changes){
        const uncertain=(await first(env,"SELECT COUNT(*) AS n FROM jobs WHERE owner_id=? AND state='uncertain' AND "+falSql,owner)).n;
        const active=(await first(env,"SELECT COUNT(*) AS n FROM jobs WHERE owner_id=? AND state IN ('submitting','queued','running','uncertain') AND "+falSql+" AND CASE WHEN json_extract(params,'$.type')='image' THEN 'image' ELSE 'video' END='video'",owner)).n;
        const spent=(await first(env,'SELECT COALESCE(SUM(estimate_microusd),0) AS n FROM spend WHERE owner_id=? AND created_at>=?',owner,day)).n;
        if(uncertain)fail(409,'No generation submitted: a fal.ai request is interrupted. Resolve it in History before retrying.');
        if(active>=CONCURRENCY.video)fail(409,'No generation submitted: '+active+' / '+CONCURRENCY.video+' fal.ai video slots are already active.');
        if(spent+q.estimate_microusd>limit)fail(409,'No generation submitted: this fal.ai video estimate would exceed your Lab daily spending limit.');
        fail(409,'No generation submitted because fal.ai video capacity changed. Refresh History and try again.');
      }
      try{
        const requestId=await falSubmit(params.model,env.FAL_KEY,savedPayload.input);
        await run(env,"UPDATE jobs SET provider_id=?,state='queued',updated_at=? WHERE id=?",requestId,now(),id);
      }catch(e){
        const uncertain=e?.uncertain===true||e?.definite===false,state=uncertain?'uncertain':'failed';
        const msg=uncertain?'fal.ai submission status is uncertain. Check the fal dashboard before retrying to avoid a duplicate charge.':String(e?.message||'fal.ai rejected the video request.').slice(0,500);
        if(uncertain)await run(env,'UPDATE jobs SET state=?,error=?,updated_at=? WHERE id=?',state,msg,now(),id);
        else await env.LAB_DB.batch([
          stmt(env,'UPDATE jobs SET state=?,error=?,updated_at=? WHERE id=?',state,msg,now(),id),
          stmt(env,'DELETE FROM spend WHERE job_id=?',id)
        ]);
      }
      return json({job:jobView(await first(env,'SELECT * FROM jobs WHERE id=?',id))},202);
    }
    const {c,key}=await requireConfigured(env,owner);
    if(params.type==='image'&&params.moodId==='hong-kong-nights'&&(params.moodReferenceVersion!==HONG_KONG_REFERENCE_VERSION||params.moodReferenceCount!==HONG_KONG_REFERENCES.length||savedPayload.input?.image_urls?.length!==(params.referenceSourceIds?.length||0)+HONG_KONG_REFERENCES.length))
      fail(409,'Hong Kong Nights reference pack changed. Refresh the generation price to attach both original Style photos. Nothing was submitted.');
    if([SEEDREAM55_EDIT,STILL_EDIT,QWEN3_EDIT,SEEDREAM_LITE_EDIT,FLASH_EDIT].includes(savedPayload.model)&&(!Array.isArray(savedPayload.input?.image_urls)||!savedPayload.input.image_urls.length||savedPayload.input.image_urls.some(uri=>!FILE_URI.test(uri))))
      fail(409,'This image quote uses the old reference transfer. Review a fresh price to verify your images before generating. Nothing was submitted.');
    if(savedPayload.model===UPSCALER&&!FILE_URI.test(savedPayload.input?.image_url||''))fail(409,'Review a fresh upscale quote to verify the input file. Nothing was submitted.');
    for(const assetId of linkedSourceIds(q))await source(env,owner,assetId);
    const id=crypto.randomUUID(),t=now(),day=Math.floor(t/86400000)*86400000;
    try {
      const kind=JSON.parse(q.params).type==='image'?'image':'video';
      // Reserve both a per-kind slot and spending atomically. Concurrent tabs cannot overbook.
      // Other providers do not consume SpicyAPI slots or block them with interrupted jobs, including legacy rows without a provider field.
      const spicySql="NOT (COALESCE(json_extract(params,'$.provider'),'') IN ('gemini','fal','higgsfield','openrouter') OR COALESCE(json_extract(params,'$.engine'),'') IN ('gemini','fal','soulpro','h3maxfal','omni') OR COALESCE(json_extract(params,'$.model'),'') LIKE 'gemini-%' OR COALESCE(json_extract(params,'$.model'),'') LIKE 'fal-ai/%')";
      const inserted=await run(env,"INSERT INTO jobs(id,owner_id,source_id,quote_id,params,state,estimate_microusd,created_at,updated_at) SELECT ?,?,?,?,?,'submitting',?,?,? WHERE NOT EXISTS(SELECT 1 FROM jobs WHERE owner_id=? AND state='uncertain' AND "+spicySql+") AND (SELECT COUNT(*) FROM jobs WHERE owner_id=? AND state IN ('submitting','queued','running','uncertain') AND "+spicySql+" AND CASE WHEN json_extract(params,'$.type')='image' THEN 'image' ELSE 'video' END=?)<? AND (SELECT COALESCE(SUM(estimate_microusd),0) FROM spend WHERE owner_id=? AND created_at>=?)+?<=?",id,owner,q.source_id,q.id,q.params,q.estimate_microusd,t,t,owner,owner,kind,CONCURRENCY[kind],owner,day,q.estimate_microusd,c.daily_limit_microusd);
      if(!inserted.meta.changes){
        const uncertain=(await first(env,"SELECT COUNT(*) AS n FROM jobs WHERE owner_id=? AND state='uncertain' AND "+spicySql,owner)).n;
        const active=(await first(env,"SELECT COUNT(*) AS n FROM jobs WHERE owner_id=? AND state IN ('submitting','queued','running','uncertain') AND "+spicySql+" AND CASE WHEN json_extract(params,'$.type')='image' THEN 'image' ELSE 'video' END=?",owner,kind)).n;
        const spent=(await first(env,'SELECT COALESCE(SUM(estimate_microusd),0) AS n FROM spend WHERE owner_id=? AND created_at>=?',owner,day)).n;
        if(uncertain)fail(409,'No generation submitted: a SpicyAPI request is interrupted. Resolve that SpicyAPI request in History before retrying.');
        if(active>=CONCURRENCY[kind])fail(409,'No generation submitted: '+active+' / '+CONCURRENCY[kind]+' '+kind+' slots are already active on SpicyAPI.');
        if(spent+q.estimate_microusd>c.daily_limit_microusd)fail(409,'No generation submitted: your Lab daily spending limit would be exceeded. Increase the daily limit or wait for the UTC reset.');
        fail(409,'No generation submitted because capacity changed while the request was being reserved. Refresh History and try once more.');
      }
    }catch(e){old=await first(env,'SELECT * FROM jobs WHERE quote_id=? AND owner_id=?',quoteId,owner);if(old)return json({job:jobView(old)});throw e;}
    // Reuse the exact input URL and settings covered by the quote, never silently reprice.
    const payload={...JSON.parse(q.payload),quoteId:q.vendor_quote_id,expectedCost:q.expected_cost};
    // Never alter the exact provider payload after pricing. Callback and image
    // instructions were already bound to the quote before this paid request.
    let providerAccepted=false;
    try {
      const result=await vendorRequest('/jobs/createTask',key,payload,id);
      providerAccepted=true;
      if(typeof result.taskId!=='string'||!result.taskId||result.taskId.length>200)throw new Error('Missing provider task ID.');
      await run(env,"UPDATE jobs SET provider_id=?,state='queued',updated_at=? WHERE id=?",result.taskId,now(),id);
    }catch(e){
      const rejected=e.definite===true&&!providerAccepted;
      if(rejected)await env.LAB_DB.batch([
        stmt(env,"UPDATE jobs SET state='failed',error=?,updated_at=? WHERE id=?",e.message,now(),id),
        stmt(env,'DELETE FROM spend WHERE job_id=?',id)
      ]);
      else await run(env,"UPDATE jobs SET state='uncertain',error=?,updated_at=? WHERE id=?",'Submission status is uncertain. Do not resubmit: first check the provider console to avoid a duplicate charge.',now(),id);
    }
    if(params.engine==='seedream'&&params.moodId)
      try{await run(env,'UPDATE lab_mood_performance SET job_id=?,submitted_at=COALESCE(submitted_at,?) WHERE quote_id=? AND owner_id=?',
        id,now(),quoteId,owner);}catch{}
    return json({job:jobView(await first(env,'SELECT * FROM jobs WHERE id=?',id))},202);
  }
  // Read-only recovery of an acknowledged generation whose POST response was
  // lost. Exact quote and authenticated owner scope prevent history guessing.
  if(path==='/api/jobs'&&method==='GET'&&url.searchParams.has('quoteId')){
    const quoteId=uid(url.searchParams.get('quoteId'));
    const job=await first(env,'SELECT * FROM jobs WHERE quote_id=? AND owner_id=?',quoteId,owner);
    return json({job:job?jobView(job):null});
  }
  if(path==='/api/jobs'&&method==='GET'&&url.searchParams.get('library')==='1'){
    const data=await libraryJobs(env,owner,url,{rows,uid,fail,jobView,allowedMoodIds:IMAGE_MOOD_IDS});
    const active=await rows(env,"SELECT * FROM jobs WHERE owner_id=? AND state IN ('submitting','queued','running','saving','uncertain') ORDER BY created_at,id",owner);
    const activeJobs=active.map(jobView);return json({...data,activeJobs,active:activeJobs[0]||null,concurrency:CONCURRENCY});
  }
  if(path==='/api/jobs'&&method==='GET') {
    const before=Number(url.searchParams.get('before')||now()+1),afterId=url.searchParams.get('afterId')||'~';
    if(!Number.isSafeInteger(before)||before<0||afterId.length>40)fail(400,'Invalid history cursor.');
    // The Image gallery receives already-filtered pages. Filter on persisted JSON
    // metadata BEFORE LIMIT instead of repeatedly downloading 20 unrelated jobs.
    let galleryFilter;
    try{galleryFilter=imageGalleryHistoryQuery(url.searchParams,IMAGE_MOOD_IDS);}
    catch(error){fail(400,error.message);}
    const list=await rows(env,'SELECT * FROM jobs WHERE owner_id=? AND (created_at<? OR (created_at=? AND id<?))'+galleryFilter.where+' ORDER BY created_at DESC,id DESC LIMIT 21',owner,before,before,afterId,...galleryFilter.args);
    const more=list.length>20;if(more)list.pop();const last=list.at(-1);
    const active=await rows(env,"SELECT * FROM jobs WHERE owner_id=? AND state IN ('submitting','queued','running','saving','uncertain') ORDER BY created_at,id",owner);
    const activeJobs=active.map(jobView);
    // Keep the previous field for old cached clients; new clients track every active job.
    return json({jobs:list.map(jobView),active:activeJobs[0]||null,activeJobs,concurrency:CONCURRENCY,next:more?{before:last.created_at,afterId:last.id}:null});
  }
  if(path==='/api/jobs/bulk-delete'&&method==='POST'){
    const data=await body(request),ids=Array.isArray(data.ids)?[...new Set(data.ids)]:[];
    if(ids.length<1||ids.length>100)fail(400,'Select between 1 and 100 History items.');
    const jobs=[];
    for(const value of ids){const id=uid(value),j=await first(env,'SELECT * FROM jobs WHERE id=? AND owner_id=?',id,owner);if(!j)fail(404,'One selected History item no longer exists. Refresh History.');if(ACTIVE.has(j.state))fail(409,'Active or uncertain jobs cannot be bulk deleted.');jobs.push(j);}
    for(const j of jobs)await deleteJobRecord(env,owner,j);
    return json({ok:true,deleted:jobs.length});
  }
  if(path.startsWith('/api/jobs/')) {
    const id=uid(path.split('/')[3]);let j=await first(env,'SELECT * FROM jobs WHERE id=? AND owner_id=?',id,owner);if(!j)fail(404,'Job not found.');
    if(path.endsWith('/preview')&&method==='GET')
      return privateMoodEarlyPreview(env,j);
    if(path.endsWith('/performance')&&method==='GET'){
      const metrics=await first(env,'SELECT quote_started_at,quote_ready_at,submitted_at,provider_finished_at,archived_at,first_preview_at,client_preparation_ms,client_submit_ms FROM lab_mood_performance WHERE job_id=? AND owner_id=?',id,owner);
      return json({performance:metrics||null});
    }
    if(path.endsWith('/performance')&&method==='POST'){
      const data=await body(request);
      const preparation=data.clientPreparationMs,submit=data.clientSubmitMs;
      if(![preparation,submit].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=600000))fail(400,'Invalid timing data.');
      await run(env,'UPDATE lab_mood_performance SET client_preparation_ms=?,client_submit_ms=? WHERE job_id=? AND owner_id=?',
        preparation,submit,id,owner);
      return json({ok:true});
    }
    if(path.endsWith('/film-finish')&&method==='POST'){
      const data=await body(request),p=JSON.parse(j.params||'{}');
      if(j.state!=='completed'||!j.output_id||p.type!=='image'||!(p.moodId==='hong-kong-nights'||eightiesBaseFinish(p)))fail(409,'Choose a completed Hong Kong Nights or 100% 80s Film Base image.');
      let finish;try{finish=filmFinishSettings(data.settings);}catch(e){fail(400,e.message);}
      if(data.outputId!==j.output_id)fail(409,'This image changed. Reopen it before applying the finish.');
      const original=await source(env,owner,p.filmOriginalId||j.output_id);
      const stored=await first(env,'SELECT COALESCE(SUM(bytes),0) AS n FROM assets WHERE owner_id=?',owner);
      let output;try{output=await prepareFilmAsset(env,original,finish,{first,remaining:MAX_STORAGE-stored.n,variant:eightiesBaseFinish(p)?'eighties':'v10'});}
      catch(e){fail(422,String(e.message||'Could not apply film finish. Your current image is unchanged.').slice(0,200));}
      const settings={...p,filmFinish:finish,filmOriginalId:original.id,filmFinishStatus:output.id===original.id?'off':'applied',filmFinishRevision:output.id===original.id?null:FILM_RENDER_REVISION};
      delete settings.filmFinishError;delete settings.galleryDimensions;
      const writes=await env.LAB_DB.batch([
        assetInsert(env,output),
        stmt(env,"UPDATE jobs SET output_id=?,params=?,updated_at=? WHERE id=? AND owner_id=? AND state='completed' AND params=? AND output_id=?",output.id,JSON.stringify(settings),now(),j.id,owner,j.params,j.output_id)
      ]);
      if(!writes[1].meta.changes)fail(409,'This image changed while processing. Reopen it to see the saved finish.');
      const changed={...j,output_id:output.id,params:JSON.stringify(settings)};
      await ensureGalleryDimensions(env,changed);
      if(j.output_id!==original.id&&j.output_id!==output.id)await pruneSource(env,owner,j.output_id);
      return json({job:jobView(await first(env,'SELECT * FROM jobs WHERE id=? AND owner_id=?',j.id,owner))});
    }
    if(path.endsWith('/reconcile')&&method==='POST'){
      const p=JSON.parse(j.params||'{}');
      const soulPro=p.engine==='soulpro'&&['inline-data-uri','fal-cdn'].includes(p.inputTransport)&&Object.hasOwn(SOUL_PRO_MODELS,p.soulProModel)&&SOUL_PRO_MODELS[p.soulProModel].id===p.model;
      const upscale=p.mode==='upscale'&&['topaz/upscale/image/precision','topaz/upscale/image/generative','fal-ai/seedvr/upscale/image'].includes(p.model);
      if(j.state!=='uncertain'||j.provider_id||p.provider!=='fal'||!soulPro&&!upscale)fail(409,'Only interrupted Soul Pro or FAL upscale requests without a provider task can be checked here.');
      if(!env.FAL_KEY)fail(503,'fal.ai is not configured on this Worker.');
      let input,match;
      if(p.inputTransport==='fal-cdn'||upscale){
        const q=await first(env,'SELECT payload FROM quotes WHERE id=? AND owner_id=?',j.quote_id,owner),saved=JSON.parse(q?.payload||'{}');
        input=upscale?saved.submittedInput:saved.input;
        if(saved.model!==p.model||!input||typeof input!=='object'||Array.isArray(input))fail(409,'The original FAL submission input is unavailable. The request remains interrupted.');
      }else{
        if(!Array.isArray(p.referenceSourceIds)||p.referenceSourceIds.length<1||p.referenceSourceIds.length>4||new Set(p.referenceSourceIds).size!==p.referenceSourceIds.length)fail(409,'The original identity references are unavailable. The request remains interrupted.');
        // Keep reconciliation for historical inline requests. Never re-upload or
        // rebuild a new request from the current identity pack during recovery.
        const base=await source(env,owner,j.source_id),refs=await sources(env,owner,p.referenceSourceIds,4);
        const preparedBase=await falImageDataUri(env,base),identityUrls=[];let inlineBytes=preparedBase.bytes;
        for(const ref of refs){const prepared=await falImageDataUri(env,ref);inlineBytes+=prepared.bytes;if(inlineBytes>14*1024*1024)fail(413,'The original input is too large to verify safely. The request remains interrupted.');identityUrls.push(prepared.url);}
        input=buildSoulProInput(p,{sourceUrl:preparedBase.url,identityUrls});
      }
      try{match=await findFalRequest({key:env.FAL_KEY,endpoint:p.model,input,createdAt:j.created_at,updatedAt:j.updated_at,nowMs:now()});}
      catch(e){if(e?.code?.startsWith('history_'))fail(e.status,e.message);throw e;}
      // A paid provider request may be claimed by only one local job, including
      // when another history item submitted identical input around the same time.
      await run(env,"UPDATE jobs SET provider_id=?,state='queued',error='',updated_at=? WHERE id=? AND owner_id=? AND state='uncertain' AND provider_id IS NULL AND NOT EXISTS(SELECT 1 FROM jobs other WHERE other.id<>? AND other.provider_id=?)",match.requestId,now(),id,owner,id,match.requestId);
      j=await first(env,'SELECT * FROM jobs WHERE id=? AND owner_id=?',id,owner);
      if(j.state==='uncertain'&&!j.provider_id)fail(409,'That FAL request is already linked to another History item. This request remains interrupted.');
      await refreshJob(env,j);
      return json({job:jobView(await first(env,'SELECT * FROM jobs WHERE id=? AND owner_id=?',id,owner))});
    }
    if(path.endsWith('/resolve')&&method==='POST') {
      if(customer)fail(403,'PV LAB support must review uncertain provider requests. Customers cannot clear a reserved charge.');
      const data=await body(request);if(j.state!=='uncertain'||data.confirm!==true)fail(409,'Confirm you checked the provider dashboard first.');
      await run(env,"UPDATE jobs SET state='resolved',updated_at=?,error=? WHERE id=?",now(),'Owner resolved the interrupted request. No generation was resubmitted.',id);return json({ok:true});
    }
    if(path.endsWith('/recover')&&method==='POST'){
      const p=JSON.parse(j.params||'{}');if(j.state!=='failed'||p.provider!=='fal'||!j.provider_id)fail(409,'Only failed fal.ai jobs with a provider task can be recovered.');
      try{if(!await recoverFalOutput(env,j,p))fail(409,'fal.ai has no downloadable output for this task.');}
      catch(e){if(e instanceof HttpError)throw e;const detail=String(e?.message||'fal.ai output could not be recovered.').replace(/[\r\n]+/g,' ').slice(0,700);fail(409,detail);}
      return json({job:jobView(await first(env,'SELECT * FROM jobs WHERE id=?',id))});
    }
    if(method==='GET') {await refreshJob(env,j,ctx);return json({job:jobView(await first(env,'SELECT * FROM jobs WHERE id=?',id))});}
    if(method==='DELETE') {await deleteJobRecord(env,owner,j);return json({ok:true});}
  }
  fail(404,'Not found.');
}
async function maintenance(env) {
  await backfillFailureDetails(env);
  await soulMaintenance(env,soulDeps());
  // Gemini Normal can legitimately take 180 seconds. The prior global 120s
  // cleanup falsely classified active requests, disabling Nano Banana Pro.
  // Leave at least a full provider timeout and 60s grace before review.
  const checkedAt=now();
  await run(env,"UPDATE jobs SET state='uncertain',error='Submission was interrupted. No new generation was sent; check provider activity before retrying.',updated_at=? WHERE state='submitting' AND ((COALESCE(json_extract(params,'$.provider'),'')='gemini' AND updated_at<?) OR (COALESCE(json_extract(params,'$.provider'),'')!='gemini' AND updated_at<?))",checkedAt,checkedAt-240000,checkedAt-120000);
  const pending=await rows(env,"SELECT * FROM jobs WHERE state IN ('queued','running','saving') OR (state='uncertain' AND provider_id IS NOT NULL AND json_extract(params,'$.provider') IN ('higgsfield','spicy','spicyapi')) ORDER BY last_poll LIMIT 5");
  for(const j of pending){const owner=await env.OWNER_DB.prepare("SELECT id FROM users WHERE id=? AND role='owner' AND auth_provider='clerk'").bind(j.owner_id).first();if(owner||await isLabCustomer(env,j.owner_id))await refreshJob(env,j);}
  await run(env,'DELETE FROM quotes WHERE expires_at<? AND NOT EXISTS(SELECT 1 FROM jobs WHERE jobs.quote_id=quotes.id)',now());
  const unused=await rows(env,"SELECT * FROM assets WHERE kind='source' AND created_at<? ORDER BY created_at LIMIT 30",now()-86400000);
  for(const a of unused)await pruneSource(env,a.owner_id,a.id);
}
async function accountMaintenance(env){
  try{await processAccountClosures(env,verifyClosureBilling);}
  finally{await processStudioIdentityDeletions(env);}
}
// Only the named Cloudflare RPC entrypoint exports this capability. Public HTTP
// cannot inject an identity, method, URL, owner ID or arbitrary provider input.
export async function mcpBridge(subject,operation,args,env,ctx) {
  const identity=await mcpOwner(env,subject);
  const allowed=new Set(['catalog','prepare','submit','status','upload']);
  if(!allowed.has(operation))fail(403,'Unsupported private operation.');
  async function call(path,method='GET',data=null,binary=null){
    const permitted=method==='GET'?/^\/api\/(jobs\/[a-f0-9-]{36}|assets\/[a-f0-9-]{36}(?:\/thumbnail)?)$/.test(path):
      new Set(['/api/quotes','/api/jobs','/api/higgsfield/quote','/api/higgsfield/generate','/api/fal/krea-3','/api/image-models/generate','/api/gemini/jobs','/api/uploads']).has(path);
    if(!permitted)fail(403,'Private route not permitted.');
    const request=new Request('https://parallel-vision-lab.parallelvision.workers.dev'+path,{
      method,headers:method==='POST'?{'Content-Type':binary?.mime||'application/json',...(binary?{'X-Filename':'chatgpt-reference'}:{})}:{},
      body:method==='POST'?(binary?.bytes||JSON.stringify(data)):undefined
    });
    const result=await route(request,env,ctx,identity);
    if(!result.ok)fail(result.status,'PV LAB operation unavailable. No automatic retry.');
    return result.headers.get('content-type')?.startsWith('application/json')?result.json():result;
  }
  if(operation==='catalog')return imageCatalog(env,identity);
  if(operation==='prepare')return prepareImages(env,identity,args,parameters);
  if(operation==='submit')return submitImages(env,identity,args.requestId,call);
  if(operation==='upload'){
    generationEnabled(env);
    if(!args||!['image/png','image/jpeg','image/webp'].includes(args.mimeType)||typeof args.base64!=='string'||args.base64.length>5592408||args.base64.length%4!==0||!/^[A-Za-z0-9+/]*={0,2}$/.test(args.base64))fail(400,'Use a PNG, JPEG or WebP up to 4 MiB.');
    const bytes=Uint8Array.from(atob(args.base64),c=>c.charCodeAt(0));
    if(!bytes.length||bytes.length>4*1024*1024)fail(413,'Reference image exceeds 4 MiB.');
    const result=await call('/api/uploads','POST',null,{bytes,mime:args.mimeType});
    return {assetId:result.asset?.id||result.id};
  }
  return statusImages(env,identity,args.requestId,call,true,async assetId=>{
    const response=await call('/api/assets/'+uid(assetId)+'/thumbnail');
    const bytes=await limitedBody(response,2*1024*1024);
    const mimeType=response.headers.get('Content-Type')?.split(';')[0];
    if(!['image/png','image/jpeg','image/webp'].includes(mimeType))fail(415,'Image preview unavailable.');
    let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
    return {base64:btoa(binary),mimeType,downloadUrl:await signedInput(env,new URL('https://parallel-vision-lab.parallelvision.workers.dev'),assetId,1800)};
  });
}
export default {
  async fetch(request,env,ctx) {
    let response;try{response=await route(request,env,ctx);}catch(e){const known=e instanceof HttpError||(Number.isInteger(e?.status)&&e.status>=400&&e.status<=599);const depleted=/Insufficient PV Lab credits/.test(String(e?.message||''));response=json({error:depleted?'Insufficient PV Lab credits. Add credits before generating.':known?e.message:'The Lab could not finish this request. Your stored work is unchanged.'},depleted?402:known?e.status:500);}
    return decorate(response,request.headers.get('origin')||'');
  },
  async scheduled(event,env,ctx) {
    // Customer-email repair is isolated from potentially failing generation maintenance.
    ctx.waitUntil(scheduledClerkBackfill(env));
    ctx.waitUntil(refreshPartnerCostFx(env).catch(()=>{}));
    ctx.waitUntil(processSignupWelcomeEmails(env).catch(()=>{}));
    ctx.waitUntil(processAgencyNotifications(env).catch(()=>{}));
    // Account erasure must not wait for a provider poll, training recovery or
    // an unrelated source-file cleanup to succeed.
    ctx.waitUntil(accountMaintenance(env));
    ctx.waitUntil(reconcileProviderSettlements(env,{fetchSettlement:async job=>{const c=await config(env,job.owner_id);if(!c)throw Error('Provider not connected');return vendorRequest('/jobs/recordInfo?taskId='+encodeURIComponent(job.provider_task_id),await decryptKey(env,c.encrypted_key));}}));
    ctx.waitUntil(maintenance(env));
    // Discard aggregate counts older than 90 days, once per UTC day.
    const clock=Number(event?.scheduledTime)||Date.now();
    const when=new Date(clock);
    if(when.getUTCHours()===3&&when.getUTCMinutes()<5)
      ctx.waitUntil(Promise.all([
        pruneMusicEvents(env,{clock:()=>clock}),
        pruneLabTraffic(env,{clock:()=>clock}),
        pruneMoodOfferEvents(env,{clock:()=>clock}),
        pruneAgencyData(env,{clock:()=>clock}),
        pruneGenerationReviewAudit(env,{clock:()=>clock})
      ]));
  }
};



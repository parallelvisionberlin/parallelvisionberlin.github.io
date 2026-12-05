import { createMemoryWorkspace } from "./nina-memory-workspace.js?v=20260914";
import { Clerk } from "https://esm.sh/@clerk/clerk-js@6?bundle";

const DEVELOPMENT = location.protocol === "http:";
const API_ORIGIN = DEVELOPMENT ? `http://${location.hostname}:8787` : "https://parallel-vision-anam-token.parallelvision.workers.dev";
const CLERK = DEVELOPMENT ? { key:"pk_test_Y2xpbWJpbmctd29tYmF0LTI3MTcuY2xlcmsuYWNjb3VudHMuZGV2JA", domain:"climbing-wombat-2717.clerk.accounts.dev" } : { key:"pk_live_Y2xlcmsucGFyYWxsZWx2aXNpb25sYWJlbC5jb20k", domain:"clerk.parallelvisionlabel.com" };
const REFERRAL_CODE_KEY = "pv_nina_referral_code_v1";
const REFERRAL_CODE_PATTERN = /^[A-HJ-NP-Z2-9]{8}$/;
const ACCOUNT_SECTION_IDS = new Set(["profile","referral","credits","redeemForm","billing","memory","newsletter"]);
const $ = id => document.getElementById(id);
const elements = { identity:$("accountIdentity"), content:$("accountContent"), signIn:$("accountSignIn"), signOut:$("accountSignOut"), profileForm:$("profileForm"), name:$("preferredName"), profileLanguage:$("profileLanguage"), profileStatus:$("profileStatus"), referralLink:$("referralLink"), copyReferral:$("copyReferralLink"), referralStatus:$("referralStatus"), balance:$("accountBalance"), liveTime:$("accountLiveTime"), credits:$("creditHistory"), redeemForm:$("redeemForm"), redeemCode:$("redeemCode"), redeemStatus:$("redeemStatus"), billing:$("billingHistory"), newsletterForm:$("newsletterForm"), newsletter:$("newsletterUpdates"), nina:$("ninaTransmissions"), newsletterStatus:$("newsletterStatus"), forget:$("forgetMemory"), confirm:$("memoryConfirm"), cancel:$("memoryCancel"), delete:$("memoryDelete"), memoryStatus:$("memoryStatus"), deleteAccountNav:$("deleteAccountNav"), deleteAccountSection:$("deleteAccountSection"), deleteAccount:$("deleteAccount"), deleteAccountConfirm:$("accountDeleteConfirm"), deleteAccountInput:$("accountDeleteConfirmation"), deleteAccountCancel:$("accountDeleteCancel"), deleteAccountFinal:$("accountDeleteFinal"), deleteAccountStatus:$("accountDeleteStatus"), language:$("accountLanguage") };
let clerk;
const memoryWorkspace = createMemoryWorkspace({root:$("ninaMemoryWorkspace"),api});
let language = localStorage.getItem("pvLanguage") === "de" ? "de" : "en";
let initialHashHandled = false;
let redeemPending = false;
let creditSnapshotVersion = 0;
const copy = {
  en:{accountTitle:"Account",accountIntro:"Account settings, Signal Credits and Nina continuity.",signIn:"Sign in",profile:"Profile",profileCopy:"Explicit profile data is separate from Nina’s conversational memory.",preferredName:"Preferred name",language:"Language",saveProfile:"Save profile",referFriend:"Refer a friend",referralCopy:"Share your invite link. When a referred friend purchases 100 or more Signal Credits, you receive 100 Signal Credits.",copyInvite:"Copy invite link",credits:"Signal Credits",balance:"Signal Credits",liveTime:"Live Nina time",getCredits:"Get Signal Credits",billing:"Billing",billingCopy:"Signal Credit purchase records associated with this account.",pack:"Pack",amount:"Amount",status:"Status",date:"Date",memory:"Memory",memoryCopy:"Nina remembers relevant conversations to create continuity over time.",forgetMemory:"Forget Nina’s memory",newsletter:"Newsletter",newsletterCopy:"Preferences are stored now. Email delivery infrastructure is not connected yet.",pvUpdates:"Parallel Vision updates",ninaUpdates:"Nina transmissions",savePreferences:"Save preferences",signOut:"Sign out",confirmTitle:"Forget Nina’s memory?",confirmCopy:"This permanently deletes Nina’s stored conversational and relationship memory for this account. Your profile, Signal Credits, purchases and Clerk account remain.",cancel:"Cancel",confirmDelete:"Delete Nina’s memory",deleteAccount:"Delete account",deleteAccountCopy:"Permanently delete your Parallel Vision account, Nina memory and associated data.",accountDeleteConfirmTitle:"Delete your account permanently?",accountDeleteConfirmCopy:"This will remove your account, Nina memory, relationship history, preferences and associated account data. This action cannot be undone.",typeDelete:"Type DELETE to confirm"},
  de:{accountTitle:"Konto",accountIntro:"Kontoeinstellungen, Signal Credits und Ninas Kontinuität.",signIn:"Anmelden",profile:"Profil",profileCopy:"Explizite Profildaten sind von Ninas Gesprächserinnerung getrennt.",preferredName:"Bevorzugter Name",language:"Sprache",saveProfile:"Profil speichern",referFriend:"Freund einladen",referralCopy:"Teile deinen Einladungslink. Wenn eine eingeladene Person 100 oder mehr Signal Credits kauft, erhältst du 100 Signal Credits.",copyInvite:"Einladungslink kopieren",credits:"Signal Credits",balance:"Signal Credits",liveTime:"Live Nina Zeit",getCredits:"Signal Credits kaufen",billing:"Zahlungen",billingCopy:"Signal-Credit-Käufe, die diesem Konto zugeordnet sind.",pack:"Paket",amount:"Betrag",status:"Status",date:"Datum",memory:"Erinnerung",memoryCopy:"Nina erinnert sich an relevante Gespräche, um über Zeit Kontinuität zu schaffen.",forgetMemory:"Ninas Erinnerung löschen",newsletter:"Newsletter",newsletterCopy:"Die Präferenzen werden gespeichert. Der E-Mail-Versand ist noch nicht verbunden.",pvUpdates:"Parallel Vision Updates",ninaUpdates:"Nina Übertragungen",savePreferences:"Präferenzen speichern",signOut:"Abmelden",confirmTitle:"Ninas Erinnerung löschen?",confirmCopy:"Dies löscht dauerhaft Ninas gespeicherte Gesprächs- und Beziehungserinnerung für dieses Konto. Profil, Signal Credits, Käufe und Clerk-Konto bleiben bestehen.",cancel:"Abbrechen",confirmDelete:"Ninas Erinnerung löschen",deleteAccount:"Konto löschen",deleteAccountCopy:"Lösche dein Parallel-Vision-Konto, Ninas Erinnerung und zugehörige Daten dauerhaft.",accountDeleteConfirmTitle:"Dein Konto dauerhaft löschen?",accountDeleteConfirmCopy:"Dies entfernt dein Konto, Ninas Erinnerung, den Beziehungsverlauf, Einstellungen und zugehörige Kontodaten. Diese Aktion kann nicht rückgängig gemacht werden.",typeDelete:"Zum Bestätigen DELETE eingeben"}
};

function applyLanguage(){document.documentElement.lang=language;document.querySelectorAll("[data-copy]").forEach(el=>{const value=copy[language][el.dataset.copy];if(value)el.textContent=value});document.querySelectorAll("[data-language]").forEach(el=>el.classList.toggle("is-active",el.dataset.language===language));localStorage.setItem("pvLanguage",language)}
async function loadClerkUI(){if(window.__internal_ClerkUICtor)return window.__internal_ClerkUICtor;await new Promise((resolve,reject)=>{const script=document.createElement("script");script.src=`https://${CLERK.domain}/npm/@clerk/ui@1/dist/ui.browser.js`;script.onload=resolve;script.onerror=reject;document.head.appendChild(script)});return window.__internal_ClerkUICtor}
async function authHeaders(){const token=await clerk?.session?.getToken?.();return token?{"Authorization":`Bearer ${token}`,"Content-Type":"application/json","Accept":"application/json"}:{"Content-Type":"application/json"}}
async function api(path,options={}){const response=await fetch(`${API_ORIGIN}${path}`,{cache:"no-store",...options,headers:{...(await authHeaders()),...(options.headers||{})}});const data=await response.json().catch(()=>({}));if(!response.ok){const error=new Error(data.error||"Request failed");error.code=data.code;error.status=response.status;throw error}return data}
const normalizedReferralCode=value=>{const code=typeof value==="string"?value.trim().toUpperCase():"";return REFERRAL_CODE_PATTERN.test(code)?code:""};
function captureReferralCode(){try{if(normalizedReferralCode(localStorage.getItem(REFERRAL_CODE_KEY)))return;const code=normalizedReferralCode(new URLSearchParams(location.search).get("ref"));if(code)localStorage.setItem(REFERRAL_CODE_KEY,code)}catch{}}
async function submitCapturedReferral(account){let code="";try{code=normalizedReferralCode(localStorage.getItem(REFERRAL_CODE_KEY))}catch{return}if(!code)return;if(code===normalizedReferralCode(account?.referral_code)){localStorage.removeItem(REFERRAL_CODE_KEY);return}try{const response=await fetch(`${API_ORIGIN}/api/account/referral`,{method:"POST",cache:"no-store",headers:await authHeaders(),body:JSON.stringify({referralCode:code})});if(response.ok||[400,404,409].includes(response.status))localStorage.removeItem(REFERRAL_CODE_KEY)}catch{}}
const money=(amount,currency)=>new Intl.NumberFormat(language,{style:"currency",currency:currency||"EUR"}).format(amount);
const date=value=>value?new Intl.DateTimeFormat(language,{dateStyle:"medium"}).format(new Date(value)):"—";
const liveTime=seconds=>{const safe=Math.max(0,Number.isSafeInteger(seconds)?seconds:0),minutes=Math.floor(safe/60),remainder=safe%60;return remainder?`${minutes} min ${remainder} sec`:`${minutes} min`};
const billingStatus=status=>({
  en:{paid:"COMPLETED",open:"NOT COMPLETED",failed:"FAILED",expired:"EXPIRED"},
  de:{paid:"ABGESCHLOSSEN",open:"NICHT ABGESCHLOSSEN",failed:"FEHLGESCHLAGEN",expired:"ABGELAUFEN"}
})[language][status]||({en:"NOT COMPLETED",de:"NICHT ABGESCHLOSSEN"})[language];
function list(container,rows,renderer){container.innerHTML="";if(!rows.length){const p=document.createElement("p");p.className="account-list-empty";p.textContent=language==="de"?"Noch keine Einträge.":"No records yet.";container.append(p);return}rows.forEach(row=>{const item=document.createElement("div");item.className="account-list-row";renderer(item,row);container.append(item)})}
function scrollToInitialAccountSection(){if(initialHashHandled)return;initialHashHandled=true;const id=window.location.hash.slice(1);if(!ACCOUNT_SECTION_IDS.has(id))return;requestAnimationFrame(()=>$(id)?.scrollIntoView({behavior:"auto",block:"start"}))}
async function loadAccount(){const snapshotVersion=creditSnapshotVersion;const [account,credits,history,billing]=await Promise.all([api("/api/account"),api("/api/nina/credits"),api("/api/nina/credits/history?limit=8"),api("/api/account/billing?limit=12")]);const deletable=account.role==="user";elements.deleteAccountNav.hidden=!deletable;elements.deleteAccountSection.hidden=!deletable;await submitCapturedReferral(account);elements.name.value=account.preferences.preferredName||account.displayName||"";elements.referralLink.value=typeof account.referral_link==="string"?account.referral_link:"";elements.profileLanguage.value=account.preferences.language||language;elements.newsletter.checked=account.preferences.newsletterUpdates;elements.nina.checked=account.preferences.ninaTransmissions;if(snapshotVersion===creditSnapshotVersion){elements.balance.textContent=Number(credits.walletBalance ?? credits.balance).toLocaleString(language);elements.liveTime.textContent=liveTime(credits.remainingSeconds)}list(elements.credits,history.transactions||[],(item,row)=>{item.innerHTML=`<strong>${row.amount>0?"+":""}${row.amount} credits</strong><span>${row.source==="anam_session"?"Live Nina · ":""}${date(row.createdAt)}</span>`});list(elements.billing,billing.purchases||[],(item,row)=>{const status=["paid","open","failed","expired"].includes(row.status)?row.status:"open";item.classList.add("account-billing-row",`account-billing-row-${status}`);item.innerHTML=`<strong>${row.credits} credits</strong><span>${money(row.amount,row.currency)}</span><span class="account-billing-row-status">${billingStatus(status)}</span><span>${date(row.paidAt||row.createdAt)}</span>`})}
function syncAuth(){const signedIn=Boolean(clerk?.isSignedIn&&clerk?.session);memoryWorkspace.setIdentity(signedIn?clerk.user?.id:"");elements.content.hidden=!signedIn;elements.signIn.hidden=signedIn;elements.identity.textContent=signedIn?(clerk.user?.fullName||clerk.user?.primaryEmailAddress?.emailAddress||"Parallel Vision account"):(language==="de"?"Melde dich an, um dein Konto zu öffnen.":"Sign in to open your account.");if(signedIn)loadAccount().then(scrollToInitialAccountSection).catch(()=>{elements.identity.textContent=language==="de"?"Konto vorübergehend nicht verfügbar.":"Account temporarily unavailable."})}
function openConfirm(){elements.confirm.hidden=false;elements.confirm.setAttribute("aria-hidden","false");document.body.classList.add("account-modal-open");elements.cancel.focus()}
function closeConfirm(){elements.confirm.hidden=true;elements.confirm.setAttribute("aria-hidden","true");document.body.classList.remove("account-modal-open");elements.forget.focus()}
function clearLocalNinaMemory(){for(let index=localStorage.length-1;index>=0;index-=1){const key=localStorage.key(index);if(key?.startsWith("nina_fok_memory_v2:")||key==="nina_fok_alejandro_memory_v1")localStorage.removeItem(key)}}
function openAccountDeleteConfirm(){elements.deleteAccountInput.value="";elements.deleteAccountFinal.disabled=true;elements.deleteAccountStatus.textContent="";elements.deleteAccountConfirm.hidden=false;elements.deleteAccountConfirm.setAttribute("aria-hidden","false");document.body.classList.add("account-modal-open");elements.deleteAccountInput.focus()}
function closeAccountDeleteConfirm(){elements.deleteAccountConfirm.hidden=true;elements.deleteAccountConfirm.setAttribute("aria-hidden","true");document.body.classList.remove("account-modal-open");elements.deleteAccount.focus()}
function clearDeletedAccountStorage(){const visitorId=localStorage.getItem("nina_fok_visitor_id_v1")||"";if(visitorId)localStorage.removeItem(`nina_fok_memory_v2:${visitorId}`);localStorage.removeItem("nina_fok_visitor_id_v1")}

elements.language.addEventListener("click",()=>{language=language==="de"?"en":"de";elements.profileLanguage.value=language;applyLanguage();if(clerk?.isSignedIn)void loadAccount().catch(()=>{});else syncAuth()});
elements.signIn.addEventListener("click",()=>clerk?.openSignIn());
elements.signOut.addEventListener("click",async()=>{await clerk?.signOut();syncAuth()});
elements.copyReferral.addEventListener("click",async()=>{if(!elements.referralLink.value)return;try{await navigator.clipboard.writeText(elements.referralLink.value);elements.referralStatus.textContent=language==="de"?"Einladungslink kopiert.":"Invite link copied."}catch{elements.referralStatus.textContent=language==="de"?"Link konnte nicht kopiert werden.":"Unable to copy invite link."}});
elements.redeemForm.addEventListener("submit",async event=>{
  event.preventDefault();
  if(redeemPending)return;
  redeemPending=true;
  const sessionId=clerk?.session?.id;
  const sameSession=()=>Boolean(sessionId&&clerk?.session?.id===sessionId);
  const button=elements.redeemForm.querySelector('button[type="submit"]');
  const code=elements.redeemCode.value;
  button.disabled=true;elements.redeemCode.disabled=true;
  ++creditSnapshotVersion;
  elements.redeemStatus.textContent=language==="de"?"Code wird eingelöst…":"Redeeming code…";
  const updateBalance=(balance,seconds)=>{
    if(!sameSession()||!Number.isSafeInteger(balance)||balance<0)return false;
    ++creditSnapshotVersion;
    elements.balance.textContent=balance.toLocaleString(language);
    elements.liveTime.textContent=liveTime(seconds);
    return true;
  };
  try{
    const result=await api("/api/nina/credits/redeem",{method:"POST",body:JSON.stringify({code})});
    if(!sameSession())return;
    if(!Number.isSafeInteger(result.balance)||result.balance<0)throw new Error("Missing redemption confirmation");
    ++creditSnapshotVersion;
    elements.balance.textContent=result.balance.toLocaleString(language);
    // Daily allowance is included only by the authoritative credits endpoint.
    // Avoid temporarily presenting wallet-only time as total conversation time.
    try{const credits=await api("/api/nina/credits");updateBalance(credits.walletBalance ?? credits.balance,credits.remainingSeconds)}catch{if(sameSession())elements.liveTime.textContent="—"}
    if(!sameSession())return;
    elements.redeemCode.value="";
    const amount=Number.isSafeInteger(result.creditAmount)&&result.creditAmount>0?result.creditAmount:null;
    elements.redeemStatus.textContent=amount
      ? (language==="de"?`+${amount} Signal Credits hinzugefügt.`:`+${amount} Signal Credits added.`)
      : (language==="de"?"Code eingelöst.":"Code redeemed.");
    // An unrelated account/history refresh must never turn a successful grant into an error.
    void loadAccount().catch(()=>{});
  }catch(error){
    if(!sameSession())return;
    if(error.code==="already_redeemed"){
      let refreshed=false;
      try{const credits=await api("/api/nina/credits");refreshed=updateBalance(credits.walletBalance ?? credits.balance,credits.remainingSeconds)}catch{}
      if(!sameSession())return;
      elements.redeemCode.value="";
      elements.redeemStatus.textContent=language==="de"
        ? "Dieser Code wurde deinem Konto bereits gutgeschrieben. Keine weiteren Credits hinzugefügt."+(refreshed?"":" Bitte lade die Seite neu, um dein Guthaben zu sehen.")
        : "This code has already been applied to your account. No additional credits were added."+(refreshed?"":" Refresh the page to see your balance.");
      void loadAccount().catch(()=>{});
    }else if(error.code&&[400,401,404,409].includes(error.status)&&error.code!=="redemption_failed"){
      elements.redeemStatus.textContent=error.message;
    }else{
      try{const credits=await api("/api/nina/credits");updateBalance(credits.walletBalance ?? credits.balance,credits.remainingSeconds)}catch{}
      if(sameSession())elements.redeemStatus.textContent=language==="de"?"Einlösung konnte nicht bestätigt werden. Prüfe dein Guthaben vor einem erneuten Versuch.":"Redemption could not be confirmed. Check your balance before retrying.";
    }
  }finally{
    redeemPending=false;button.disabled=false;elements.redeemCode.disabled=false;
  }
});
elements.profileForm.addEventListener("submit",async event=>{event.preventDefault();elements.profileStatus.textContent="Saving…";try{language=elements.profileLanguage.value==="de"?"de":"en";await api("/api/account/profile",{method:"PUT",body:JSON.stringify({preferredName:elements.name.value,language})});applyLanguage();elements.profileStatus.textContent=language==="de"?"Profil gespeichert.":"Profile saved."}catch{elements.profileStatus.textContent=language==="de"?"Profil konnte nicht gespeichert werden.":"Unable to save profile."}});
elements.newsletterForm.addEventListener("submit",async event=>{event.preventDefault();elements.newsletterStatus.textContent="Saving…";try{await api("/api/account/preferences",{method:"PUT",body:JSON.stringify({newsletterUpdates:elements.newsletter.checked,ninaTransmissions:elements.nina.checked})});elements.newsletterStatus.textContent=language==="de"?"Präferenzen gespeichert.":"Preferences saved."}catch{elements.newsletterStatus.textContent=language==="de"?"Speichern fehlgeschlagen.":"Unable to save preferences."}});
elements.forget.addEventListener("click",openConfirm);elements.cancel.addEventListener("click",closeConfirm);elements.confirm.addEventListener("click",event=>{if(event.target===elements.confirm)closeConfirm()});elements.delete.addEventListener("click",async()=>{elements.delete.disabled=true;try{await api("/memory",{method:"DELETE",body:"{}"});clearLocalNinaMemory();void memoryWorkspace.refresh();closeConfirm();elements.memoryStatus.textContent=language==="de"?"Ninas Erinnerung wurde gelöscht.":"Nina’s memory was deleted."}catch{elements.memoryStatus.textContent=language==="de"?"Erinnerung konnte nicht gelöscht werden.":"Unable to delete memory."}finally{elements.delete.disabled=false}});
elements.deleteAccount.addEventListener("click",openAccountDeleteConfirm);elements.deleteAccountCancel.addEventListener("click",closeAccountDeleteConfirm);elements.deleteAccountConfirm.addEventListener("click",event=>{if(event.target===elements.deleteAccountConfirm)closeAccountDeleteConfirm()});elements.deleteAccountInput.addEventListener("input",()=>{elements.deleteAccountFinal.disabled=elements.deleteAccountInput.value!=="DELETE"});elements.deleteAccountFinal.addEventListener("click",async()=>{if(elements.deleteAccountInput.value!=="DELETE")return;elements.deleteAccountFinal.disabled=true;elements.deleteAccountStatus.textContent=language==="de"?"Konto wird gelöscht…":"Deleting account…";try{await api("/api/account",{method:"DELETE",body:JSON.stringify({confirmation:"DELETE"})});clearDeletedAccountStorage();await clerk?.signOut();elements.deleteAccountConfirm.hidden=true;document.body.classList.remove("account-modal-open");elements.content.hidden=true;elements.identity.textContent=language==="de"?"Konto gelöscht.":"Account deleted.";setTimeout(()=>{location.href="./index.html"},900)}catch{elements.deleteAccountStatus.textContent=language==="de"?"Konto konnte nicht gelöscht werden.":"Unable to delete account.";elements.deleteAccountFinal.disabled=false}});
document.addEventListener("keydown",event=>{if(event.key!=="Escape")return;if(!elements.deleteAccountConfirm.hidden)closeAccountDeleteConfirm();else if(!elements.confirm.hidden)closeConfirm()});

captureReferralCode();
applyLanguage();
try{const ClerkUI=await loadClerkUI();clerk=new Clerk(CLERK.key);await clerk.load({ui:{ClerkUI}});clerk.addListener?.(syncAuth);syncAuth()}catch{elements.identity.textContent=language==="de"?"Anmeldung ist vorübergehend nicht verfügbar.":"Sign-in is temporarily unavailable."}

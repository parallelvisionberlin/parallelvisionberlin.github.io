import { attachConversationDiagnostics } from "./nina-diagnostics.js?v=20261007-end-reasons";
import { watchNinaLiveMedia, streamNinaVideoForAttempt } from "./nina-live-media.js?v=20261007-close-reason";
import { speechConstraints, openSpeechMicrophone, microphoneFailure } from "./nina-audio-input.js?v=20261007-noise-control02";
import { createNinaTrialPromotion } from "./nina-trial-promotion.js?v=20260905";
import { isNinaWebsite, createConversationProgress, createAudioCheck } from "./nina-web-flow.js?v=20261007-first-reply-recovery";
/* The access gate is theatrical client-side UI; its public hash is not authorization. */
import { createClient, AnamEvent } from "./vendor/anam-sdk-4.27.0-pv1.js";


const NINA_WEB_FLOW = isNinaWebsite(window.location.pathname);
let ninaWebAudio = null;
let ninaWebProgress = null;
let ninaWebQualityTimer = null;
let ninaWebQualityPending = false;
let ninaWebQualityDone = false;
let ninaWebAuthResuming = false;

const DEVELOPMENT = window.location.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);
const ANAM_SESSION_TOKEN_ENDPOINT = DEVELOPMENT
  ? `http://${window.location.hostname}:8787/session-token`
  : "https://parallel-vision-anam-token.parallelvision.workers.dev/session-token";
const ANAM_PERSONA_ID = "a5663da5-5f5c-4600-b545-cbb58bd4e155";
const CLERK_CONFIGURATION = DEVELOPMENT
  ? {
      publishableKey: "pk_test_Y2xpbWJpbmctd29tYmF0LTI3MTcuY2xlcmsuYWNjb3VudHMuZGV2JA",
      frontendDomain: "climbing-wombat-2717.clerk.accounts.dev"
    }
  : {
      publishableKey: "pk_live_Y2xlcmsucGFyYWxsZWx2aXNpb25sYWJlbC5jb20k",
      frontendDomain: "clerk.parallelvisionlabel.com"
    };
const byId = id => document.getElementById(id);
const ninaTrialPromotion = createNinaTrialPromotion();
const ninaOverlay = byId("ninaOverlay");
if (NINA_WEB_FLOW) ninaOverlay?.classList.add("nina-web-flow");
const openNina = byId("openNina");
const openNinaArtist = byId("openNinaArtist");
const ninaOpenTriggers = Array.from(document.querySelectorAll("[data-nina-open]"));
const ninaAccess = byId("ninaAccess");
const ninaAccessPanel = ninaAccess?.querySelector(".nina-access-panel");
const ninaAccessForm = byId("ninaAccessForm");
const ninaAccessCode = byId("ninaAccessCode");
const ninaAccessError = byId("ninaAccessError");
const ninaAccessSubmit = byId("ninaAccessSubmit");
const ninaAccessCancel = byId("ninaAccessCancel");
const ninaPrivateAccessToggle = byId("ninaPrivateAccessToggle");
const ninaWindow = document.querySelector(".nina-window");
const ninaFullscreen = byId("ninaFullscreen");
const closeNina = byId("closeNina");
const startNina = byId("startNina");
const ninaVideo = byId("nina-anam-video");
const ninaStatus = byId("ninaStatus");
const ninaScrim = document.querySelector(".nina-call-scrim");
const ninaScrimTitle = byId("ninaScrimTitle");
const ninaScrimSubtitle = byId("ninaScrimSubtitle");
const ninaScrimMessage = byId("ninaScrimMessage");
const ninaScrimButton = byId("ninaScrimButton");
const ninaTimeWarning = byId("ninaTimeWarning");
const ninaPostSignalActions = byId("ninaPostSignalActions");
const ninaPostSignalReturn = byId("ninaPostSignalReturn");
const ninaMicrophone = byId("ninaMicrophone");
const ninaMicrophoneToggle = byId("ninaMicrophoneToggle");
const ninaMicrophonePicker = byId("ninaMicrophonePicker");
const ninaMicrophoneName = byId("ninaMicrophoneName");
const ninaMicrophoneSelect = byId("ninaMicrophoneSelect");
const ninaMicrophoneStatus = byId("ninaMicrophoneStatus");
const ninaEligibilityStatus = byId("ninaEligibilityStatus");
const ninaReferralEntry = byId("ninaReferralEntry");
const ninaReferralPanel = byId("ninaReferralPanel");
const ninaReferralClose = byId("ninaReferralClose");
const ninaReferralCode = byId("ninaReferralCode");
const ninaReferralCopy = byId("ninaReferralCopy");
const ninaReferralStatus = byId("ninaReferralStatus");
const ninaMemoryIndicator = byId("ninaMemoryIndicator");
const ninaForgetMemory = byId("ninaForgetMemory");
const ninaSignIn = byId("ninaSignIn");
const ninaSignInEmail = byId("ninaSignInEmail");
const ninaAccessAuthActions = ninaAccess?.querySelector(".nina-access-auth-actions");
const ninaEmailSignInForm = byId("ninaEmailSignInForm");
const ninaEmailSignInBack = byId("ninaEmailSignInBack");
const ninaEmailAddress = byId("ninaEmailAddress");
const ninaEmailPassword = byId("ninaEmailPassword");
const ninaEmailSignInError = byId("ninaEmailSignInError");
const ninaEmailSignInSubmit = byId("ninaEmailSignInSubmit");
const ninaEmailCreateAccount = byId("ninaEmailCreateAccount");
const ninaEmailForgotPassword = byId("ninaEmailForgotPassword");
const ninaAccountShell = byId("ninaAccountShell");
const ninaAccountToggle = byId("ninaAccountToggle");
const ninaAccountPanel = byId("ninaAccountPanel");
const ninaAccountLoggedOut = byId("ninaAccountLoggedOut");
const ninaAccountLoggedIn = byId("ninaAccountLoggedIn");
const ninaAccountSignIn = byId("ninaAccountSignIn");
const ninaAccountSignUp = byId("ninaAccountSignUp");
const ninaAccountBuyCredits = byId("ninaAccountBuyCredits");
const ninaAccountCreditsInfoTrigger = byId("ninaAccountCreditsInfoTrigger");
const ninaAccountCreditsInfo = byId("ninaAccountCreditsInfo");
const ninaAccountCreditsInfoClose = byId("ninaAccountCreditsInfoClose");
const ninaAccountName = byId("ninaAccountName");
const ninaAccountAnalytics = byId("ninaAccountAnalytics");
const ninaAccountAgency = byId("ninaAccountAgency");
const ninaAccountLab = byId("ninaAccountLab");
const ninaAccountNewsletter = byId("ninaAccountNewsletter");
const ninaSignalCredits = byId("ninaSignalCredits");
const ninaLiveTime = byId("ninaLiveTime");
const ninaAccountSignOut = byId("ninaAccountSignOut");
let ninaCommerce = null;
let ninaPublicCatalog = null;
let ninaPublicCatalogRequest = null;
let ninaCommerceRefresh;
const NINA_CREDIT_CHECKOUT_STATE_KEY = "nina_signal_credit_checkout_v1";
const NINA_CREDIT_SNAPSHOT_KEY = "nina_signal_credit_snapshot_v1";
const NINA_CREDIT_SNAPSHOT_TTL_MS = 10 * 60 * 1000;
const NINA_ANALYTICS_HEARTBEAT_MS = 10000;
const ninaAccessHash = "d3ec7a14e4fefc8da57d4045a6ee28d28b328b78126c1e22bc0b541adf0f215c";
const NINA_PREFERRED_MICROPHONE_KEY = "ninaPreferredMicrophoneId";
const NINA_VISITOR_ID_KEY = "nina_fok_visitor_id_v1";
const NINA_USER_PROFILE_KEY = "nina_fok_user_profile_v1";
const NINA_OWNER_CREDENTIAL_KEY = "nina_fok_owner_credential_v2";
const NINA_LEGACY_OWNER_TOKEN_KEY = "nina_fok_owner_token_v1";
const NINA_MEMORY_KEY_PREFIX = "nina_fok_memory_v2:";
const NINA_LEGACY_MEMORY_KEY = "nina_fok_alejandro_memory_v1";
const NINA_REFERRAL_CODE_KEY = "pv_nina_referral_code_v1";
const NINA_AUTH_RETURN_KEY = "nina_auth_return_v1";
const NINA_AUTH_FUNNEL_KEY = "nina_auth_funnel_v1";
const NINA_META_TEST_KEY = "nina_meta_test_v1";
const NINA_REFERRAL_CODE_PATTERN = /^[A-HJ-NP-Z2-9]{8}$/;
const NINA_MEMORY_LIMIT = 20;
const NINA_SIGNUP_TRIAL_GRACE_MS = 60000;
const NINA_VISITOR_ID_PATTERN = /^(?:[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}|visitor-[a-z0-9-]+)$/i;
let ninaAccessSubmitting = false;
let ninaAccessVerifiedForCurrentOpen = false;
let ninaPrivateAccessVerified = false;
let ninaConnecting = false;
let ninaClient = null;
let ninaLiveMedia = null;
let ninaVideoReady = false;
let ninaAttempt = 0;
let ninaTokenAbortController = null;
let ninaMicrophoneStream = null;
let ninaMicrophoneSetupPromise = null;
let ninaMicrophoneSequence = 0;
let ninaMicrophoneCleanup = () => {};
let ninaStoppingPromise = null;
let lastNinaTrigger = null;
let ninaScrollPosition = 0;
let ninaMemoryLoadedForSession = false;
let ninaMemoryListenerCleanup = null;
let ninaSessionMessageKeys = new Set();
let ninaServerConversationId = "";
let ninaDiagnostics = null;
let ninaMemorySyncPromise = Promise.resolve();
let ninaAuthInitialization = null;
let ninaClerk = null;
let ninaClerkUILoading = null;
let ninaCreditsUserId = "";
let ninaCreditsRequest = 0;
let ninaCreditsBalance = null;
let ninaCreditsLoadPromise = null;
let ninaCreditsLoadUserId = "";
let ninaOwnerBypass = false;
let ninaAccountLookup = null;
let ninaEligibilityRevision = 0;
let ninaObservedSession = null;
let ninaCreditsPurchasePending = false;
let ninaCheckoutReturnPromise = null;
let ninaCreditsPurchaseTrigger = null;
let ninaCreditsPurchaseModal = null;
let ninaCreditsPurchaseTitle = null;
let ninaCreditsPurchaseLead = null;
let ninaCreditsPurchaseStatus = null;
let ninaCreditsPackList = null;
let ninaCreditsPackButtons = [];
let ninaCreditsPurchaseClose = null;
let ninaCreditsReturnFocus = null;
let ninaLiveTimeControls = null;
let ninaLiveCountdown = null;
let ninaGetMoreTime = null;
let ninaLiveCountdownTimer = null;
let ninaLiveCountdownDeadline = 0;
let ninaUsageSessionId = "";
let ninaUsageActive = false;
let ninaUsageEnding = false;
let ninaUsageTimer = null;
let ninaTrialGraceTimer = null;
let ninaTrialGraceReadyPromise = null;
let ninaTrialActivationPending = false;
let ninaUsageWarningTimer = null;
let ninaUsageWarningShown = false;
let ninaUsageRemainingSeconds = null;
let ninaUsageSettlementSeconds = null;
let ninaScrimAction = "connect";
let ninaUsageActivationPromise = null;
let ninaUsageSettlementFailures = 0;
let ninaReferralAttributionPromise = null;
let ninaReferralLink = "";
let ninaReferralCodeValue = "";
let ninaPrimaryAction = "connect";
let ninaTalkToNinaTracked = false;
let ninaAnalyticsEntryId = "";
let ninaAnalyticsSessionId = "";
let ninaAnalyticsStartPromise = null;
let ninaAnalyticsHeartbeatTimer = null;
let ninaAnalyticsHeaders = null;
const ninaFunnelEvents = new Set();
const ninaMetaTestFromUrl = new URLSearchParams(window.location.search).get("meta_test") === "TEST14543";
try { if (ninaMetaTestFromUrl) sessionStorage.setItem(NINA_META_TEST_KEY, "TEST14543"); } catch { /* Test mode persistence is optional. */ }

function ninaMetaTestEnabled() {
  if (ninaMetaTestFromUrl) return true;
  try { return sessionStorage.getItem(NINA_META_TEST_KEY) === "TEST14543"; }
  catch { return false; }
}

function readNinaMetaCookie(name) {
  const prefix = `${name}=`;
  const cookie = document.cookie.split(";").map(value => value.trimStart()).find(value => value.startsWith(prefix));
  return cookie ? cookie.slice(prefix.length) : "";
}

async function sendNinaMetaServerEvent(eventName, eventId) {
  try {
    const headers = { "Content-Type": "application/json" };
    const token = await ninaClerk?.session?.getToken?.();
    if (token) headers.Authorization = `Bearer ${token}`;
    const payload = {
      eventName,
      eventId,
      eventSourceUrl: window.location.href,
      fbp: readNinaMetaCookie("_fbp") || readNinaMetaCookie("fbp"),
      fbc: readNinaMetaCookie("_fbc")
    };
    if (ninaMetaTestEnabled()) payload.testEventCode = "TEST14543";
    await fetch(`${ANAM_SESSION_TOKEN_ENDPOINT.replace(/\/session-token$/, "")}/api/nina/meta-event`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      keepalive: true
    });
  } catch (error) { logDevelopmentError(`Meta CAPI ${eventName} unavailable.`, error); }
}

function trackNinaFunnelEvent(name, parameters) {
  const key = parameters?.method ? `${name}:${parameters.method}` : name;
  if (ninaFunnelEvents.has(key) || typeof window.fbq !== "function") return false;
  try {
    const eventId = crypto.randomUUID();
    window.fbq("trackCustom", name, parameters || {}, { eventID: eventId });
    ninaFunnelEvents.add(key);
    void sendNinaMetaServerEvent(name, eventId);
    if (DEVELOPMENT) console.info(`[Meta Pixel] ${name} fired`, parameters || "");
    return true;
  } catch (error) {
    logDevelopmentError(`Meta Pixel ${name} unavailable.`, error);
    return false;
  }
}

function markNinaAuthStarted(method) {
  try { sessionStorage.setItem(NINA_AUTH_FUNNEL_KEY, method); } catch { /* Funnel persistence is optional. */ }
  trackNinaFunnelEvent("NinaSignupStarted", { method });
}

function trackNinaAuthCompleted() {
  let started = false;
  try {
    started = Boolean(sessionStorage.getItem(NINA_AUTH_FUNNEL_KEY));
    sessionStorage.removeItem(NINA_AUTH_FUNNEL_KEY);
  } catch { /* Completion still depends on this page's tracked flow. */ }
  if (started || ninaFunnelEvents.has("NinaSignupStarted:google") || ninaFunnelEvents.has("NinaSignupStarted:email")) {
    trackNinaFunnelEvent("NinaAuthCompleted");
  }
}

function storeNinaAuthReturn(action = "") {
  const url = new URL(window.location.href);
  sessionStorage.setItem(NINA_AUTH_RETURN_KEY, JSON.stringify({ path: `${url.pathname}${url.search}${url.hash}`, action }));
}

function readNinaAuthReturn() {
  const stored = sessionStorage.getItem(NINA_AUTH_RETURN_KEY);
  if (stored === "signal") return { path: "", action: "signal" };
  try {
    const value = JSON.parse(stored || "null");
    const url = new URL(value?.path || "", window.location.origin);
    if (url.origin !== window.location.origin || !value?.path?.startsWith("/")) return null;
    return { path: `${url.pathname}${url.search}${url.hash}`, action: ["signal", "credits"].includes(value.action) ? value.action : "" };
  } catch { return null; }
}

const delay = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));
const logDevelopmentError = (message, error) => { if (DEVELOPMENT) console.error(message, error); };
const nativeFullscreenElement = () => document.fullscreenElement || document.webkitFullscreenElement || null;
const ninaIsFullscreen = () => nativeFullscreenElement() === ninaWindow || ninaWindow.classList.contains("is-fallback-fullscreen");
const formatLiveTime = seconds => {
  const safe = Math.max(0, Number.isSafeInteger(seconds) ? seconds : 0);
  const minutes = Math.floor(safe / 60);
  const remainder = safe % 60;
  return remainder ? `${minutes} min ${remainder} sec` : `${minutes} min`;
};

function clearSignalCreditSnapshot() {
  try { localStorage.removeItem(NINA_CREDIT_SNAPSHOT_KEY); } catch { /* Display cache is optional. */ }
}

function readSignalCreditSnapshot(userId) {
  try {
    const snapshot = JSON.parse(localStorage.getItem(NINA_CREDIT_SNAPSHOT_KEY) || "null");
    const valid = snapshot?.userId === userId &&
      Number.isSafeInteger(snapshot.balance) && snapshot.balance >= 0 &&
      Number.isSafeInteger(snapshot.remainingSeconds) && snapshot.remainingSeconds >= 0 &&
      Number.isSafeInteger(snapshot.timestamp) &&
      Date.now() >= snapshot.timestamp && Date.now() - snapshot.timestamp <= NINA_CREDIT_SNAPSHOT_TTL_MS;
    if (valid) return snapshot;
    if (snapshot) clearSignalCreditSnapshot();
  } catch { clearSignalCreditSnapshot(); }
  return null;
}

function writeSignalCreditSnapshot(userId, balance, remainingSeconds) {
  if (!userId || !Number.isSafeInteger(balance) || balance < 0 ||
      !Number.isSafeInteger(remainingSeconds) || remainingSeconds < 0) return;
  try {
    localStorage.setItem(NINA_CREDIT_SNAPSHOT_KEY, JSON.stringify({ userId, balance, remainingSeconds, timestamp: Date.now() }));
  } catch { /* Display cache is optional. */ }
}

function renderSignalCreditDisplay(balance, remainingSeconds) {
  if (ninaSignalCredits) {
    ninaSignalCredits.textContent = `${balance.toLocaleString()} credits`;
    ninaSignalCredits.removeAttribute("data-state");
  }
  if (ninaLiveTime) ninaLiveTime.textContent = formatLiveTime(remainingSeconds);
}

function normalizedReferralCode(value) {
  const code = typeof value === "string" ? value.trim().toUpperCase() : "";
  return NINA_REFERRAL_CODE_PATTERN.test(code) ? code : "";
}

function captureReferralCode() {
  try {
    if (normalizedReferralCode(localStorage.getItem(NINA_REFERRAL_CODE_KEY))) return;
    const code = normalizedReferralCode(new URLSearchParams(location.search).get("ref"));
    if (code) localStorage.setItem(NINA_REFERRAL_CODE_KEY, code);
  } catch { /* Referral capture is optional when browser storage is unavailable. */ }
}

async function submitCapturedReferral(clerk, account, token) {
  if (ninaReferralAttributionPromise || !clerk?.isSignedIn || !token) return ninaReferralAttributionPromise;
  let code = "";
  try { code = normalizedReferralCode(localStorage.getItem(NINA_REFERRAL_CODE_KEY)); } catch { return null; }
  if (!code) return null;
  if (code === normalizedReferralCode(account?.referral_code)) {
    localStorage.removeItem(NINA_REFERRAL_CODE_KEY);
    return null;
  }
  ninaReferralAttributionPromise = (async () => {
    const response = await fetch(`${ANAM_SESSION_TOKEN_ENDPOINT.replace(/\/session-token$/, "")}/api/account/referral`, {
      method: "POST",
      headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({ referralCode: code })
    });
    if (response.ok || [400, 404, 409].includes(response.status)) localStorage.removeItem(NINA_REFERRAL_CODE_KEY);
  })().catch(error => logDevelopmentError("Referral attribution unavailable.", error)).finally(() => { ninaReferralAttributionPromise = null; });
  return ninaReferralAttributionPromise;
}

captureReferralCode();

function syncAccountLanguage(language = document.documentElement.lang) {
  renderNinaCommerce(language);
  const german = language === "de";
  const explanation = ninaAccountLoggedOut?.querySelector(".nina-account-explanation");
  if (explanation) explanation.textContent = german ? "Melde dich an, um Erinnerungen zu speichern, Signal Credits zu verwalten und deine Geschichte mit Nina fortzusetzen." : "Sign in to save memory, manage Signal Credits and continue your history with Nina.";
  if (ninaAccountSignIn) ninaAccountSignIn.textContent = german ? "Anmelden" : "Sign in";
  if (ninaAccountSignUp) ninaAccountSignUp.textContent = german ? "Konto erstellen" : "Create account";
  const labels = {profile: ["Profile", "Profil"], referral: ["Refer a friend", "Freund einladen"], redeemForm: ["Redeem code", "Code einlösen"], credits: ["Signal Credits", "Signal Credits"], billing: ["Billing", "Zahlungen"], memory: ["Memory", "Erinnerung"], newsletter: ["Newsletter", "Newsletter"]};
  ninaAccountPanel?.querySelectorAll(".nina-account-menu a").forEach(link => { const key = new URL(link.href, location.href).hash.slice(1); if (labels[key]) link.textContent = labels[key][german ? 1 : 0]; });
  syncNinaAccountCreditActions(ninaCreditsBalance, language);
  if (ninaAccountSignOut) ninaAccountSignOut.textContent = german ? "Abmelden" : "Sign out";
  const creditLabels = ninaAccountPanel?.querySelectorAll(".nina-account-credits span");
  if (creditLabels?.[1]) creditLabels[1].textContent = german ? "Live Nina Zeit" : "Live Nina Time";
  const about = ninaCreditsPurchaseModal?.querySelector(".nina-credits-about-copy");
  if (about) about.innerHTML = german
    ? "<p>Signal Credits halten Live Nina am Laufen.</p><p data-nina-trial-offer hidden>Jedes neue verifizierte Konto beginnt mit 3 kostenlosen Minuten.</p><p>Danach kannst du jederzeit mehr Live-Zeit hinzufügen, wenn du das Signal erneut öffnen möchtest.</p><p>Textgespräche verwenden keine Signal Credits.</p><p>Live Nina nutzt Echtzeit-Sprach-, Sprachmodell- und visuelle Systeme, solange die Verbindung aktiv ist.</p><p>Wenn das Signal endet, bleibt deine Geschichte mit Nina erhalten.</p>"
    : "<p>Signal Credits keep Live Nina running.</p><p data-nina-trial-offer hidden>Every new verified account begins with 3 minutes free.</p><p>After that, you can add more live time whenever you want to open the signal again.</p><p>Text conversations do not use Signal Credits.</p><p>Live Nina uses real-time voice, language and visual systems while the connection is active.</p><p>When the signal ends, your history with Nina remains.</p>";
}

function syncNinaFullscreen() {
  const isFullscreen = ninaIsFullscreen();
  ninaFullscreen.classList.toggle("is-exit", isFullscreen);
  ninaFullscreen.setAttribute("aria-label", isFullscreen ? "Exit fullscreen" : "Enter fullscreen");
  ninaFullscreen.setAttribute("aria-pressed", String(isFullscreen));
  document.body.classList.toggle("nina-fullscreen-active", ninaWindow.classList.contains("is-fallback-fullscreen"));
}

async function exitNinaFullscreen() {
  ninaWindow.classList.remove("is-fallback-fullscreen");
  try {
    if (nativeFullscreenElement()) {
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      if (exit) await Promise.resolve(exit.call(document));
    }
  } catch (error) {
    logDevelopmentError("Unable to exit Nina fullscreen cleanly.", error);
  }
  syncNinaFullscreen();
}

async function toggleNinaFullscreen() {
  if (ninaIsFullscreen()) {
    await exitNinaFullscreen();
    return;
  }
  const request = ninaWindow.requestFullscreen || ninaWindow.webkitRequestFullscreen;
  if (request) {
    try {
      await Promise.resolve(request.call(ninaWindow));
      if (nativeFullscreenElement() === ninaWindow) {
        syncNinaFullscreen();
        return;
      }
    } catch (error) {
      logDevelopmentError("Native Nina fullscreen unavailable; using viewport fallback.", error);
    }
  }
  ninaWindow.classList.add("is-fallback-fullscreen");
  syncNinaFullscreen();
}

function createAnonymousVisitorId() {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return `visitor-${Date.now().toString(36)}-${crypto.getRandomValues(new Uint32Array(2)).join("-")}`;
}

function getNinaVisitorId() {
  try {
    const stored = localStorage.getItem(NINA_VISITOR_ID_KEY);
    if (stored && stored.length <= 128 && NINA_VISITOR_ID_PATTERN.test(stored)) return stored;
    const visitorId = createAnonymousVisitorId();
    localStorage.setItem(NINA_VISITOR_ID_KEY, visitorId);
    return visitorId;
  } catch {
    return createAnonymousVisitorId();
  }
}

const ninaVisitorId = getNinaVisitorId();
const ninaMemoryKey = `${NINA_MEMORY_KEY_PREFIX}${ninaVisitorId}`;

function validateNinaUserProfile(profile) {
  if (!profile || typeof profile !== "object") return null;
  const displayName = typeof profile.displayName === "string" ? profile.displayName.trim() : "";
  const profileType = profile.profileType === "owner" || profile.profileType === "visitor" ? profile.profileType : "";
  if (!displayName || displayName.length > 50 || !profileType) return null;
  return { displayName, profileType };
}

function readNinaUserProfile() {
  try {
    return validateNinaUserProfile(JSON.parse(localStorage.getItem(NINA_USER_PROFILE_KEY) || "null"));
  } catch {
    return null;
  }
}

window.enrollNinaAlejandro = async enrollmentToken => {
  if (typeof enrollmentToken !== "string" || enrollmentToken.trim().length < 32 || enrollmentToken.trim().length > 256) {
    throw new Error("A valid one-time owner enrollment token is required.");
  }
  const response = await fetch(`${ANAM_SESSION_TOKEN_ENDPOINT.replace(/\/session-token$/, "")}/owner/enroll`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${enrollmentToken.trim()}` },
    body: JSON.stringify({ visitorId: ninaVisitorId })
  });
  if (!response.ok) throw new Error("Owner enrollment was denied.");
  const data = await response.json();
  if (typeof data.ownerCredential !== "string" || data.ownerCredential.length < 32) {
    throw new Error("Owner enrollment returned an invalid credential.");
  }
  const profile = { displayName: "Alejandro", profileType: "owner" };
  localStorage.setItem(NINA_USER_PROFILE_KEY, JSON.stringify(profile));
  localStorage.setItem(NINA_OWNER_CREDENTIAL_KEY, data.ownerCredential);
  localStorage.removeItem(NINA_LEGACY_OWNER_TOKEN_KEY);
  return profile;
};

window.clearNinaUserProfile = () => {
  localStorage.removeItem(NINA_USER_PROFILE_KEY);
  localStorage.removeItem(NINA_OWNER_CREDENTIAL_KEY);
  localStorage.removeItem(NINA_LEGACY_OWNER_TOKEN_KEY);
};

function readNinaOwnerCredential() {
  try {
    const credential = localStorage.getItem(NINA_OWNER_CREDENTIAL_KEY) || "";
    return credential.length >= 32 && credential.length <= 512 ? credential : "";
  } catch { return ""; }
}

function removeLegacyNinaOwnerToken() {
  try { localStorage.removeItem(NINA_LEGACY_OWNER_TOKEN_KEY); } catch { /* Legacy credential is never read. */ }
}

function legacyOwnerMemoryHeaders() {
  const credential = readNinaOwnerCredential();
  return credential ? { "Content-Type": "application/json", "Authorization": `Bearer ${credential}` } : { "Content-Type": "application/json" };
}

function updateNinaAccountControls(clerk = ninaClerk) {
  ninaTrialPromotion.setUser(clerk?.isSignedIn ? clerk.user : null);
  const signedIn = Boolean(clerk?.isSignedIn && clerk?.session);
  if (ninaSignIn) ninaSignIn.hidden = signedIn;
  if (ninaSignIn) ninaSignIn.disabled = false;
  if (ninaSignInEmail) ninaSignInEmail.hidden = signedIn;
  if (ninaSignInEmail) ninaSignInEmail.disabled = false;
  if (ninaAccountShell) ninaAccountShell.hidden = false;
  if (ninaAccountLoggedOut) ninaAccountLoggedOut.hidden = signedIn;
  if (ninaAccountLoggedIn) ninaAccountLoggedIn.hidden = !signedIn;
  if (ninaAccountAnalytics) ninaAccountAnalytics.hidden = true;
  if (ninaAccountAgency) ninaAccountAgency.hidden = true;
  if (ninaAccountLab) ninaAccountLab.hidden = true;
  if (ninaAccountNewsletter) ninaAccountNewsletter.hidden = true;
  const userLabel = clerk?.user?.fullName || clerk?.user?.firstName || clerk?.user?.primaryEmailAddress?.emailAddress || "Connected account";
  if (ninaAccountName) ninaAccountName.textContent = userLabel;
  const session = signedIn ? clerk.session : null;
  if (ninaObservedSession !== session) {
    ninaObservedSession = session;
    ninaAccountLookup = null;
    ninaCreditsRequest += 1;
    ninaCreditsLoadPromise = null;
    ninaCommerce = null;
    renderNinaCommerce();
    ninaCreditsBalance = null;
    ninaOwnerBypass = false;
    if (ninaOverlay?.classList.contains("is-open") && !ninaConnecting && !ninaClient) {
      void refreshNinaEligibility();
    }
  }
  if (signedIn) {
    void loadAccountDisplayName(clerk, userLabel);
    void loadSignalCreditBalance(clerk);
  }
  else {
    ninaCreditsUserId = "";
    ninaCreditsRequest += 1;
    ninaCommerce = null;
    renderNinaCommerce();
    ninaCreditsBalance = null;
    ninaCreditsLoadPromise = null;
    ninaCreditsLoadUserId = "";
    ninaOwnerBypass = false;
    clearSignalCreditSnapshot();
    syncNinaAccountCreditActions(null);
    if (ninaSignalCredits) {
      ninaSignalCredits.textContent = "Loading…";
      ninaSignalCredits.removeAttribute("data-state");
    }
    if (ninaLiveTime) ninaLiveTime.textContent = "—";
    if (ninaAccountPanel && !ninaAccountPanel.hidden) ninaAccountSignIn?.focus({ preventScroll: true });
  }
}

function syncNinaAccountCreditActions(balance, language = document.documentElement.lang) {
  const canTransmit = Number.isSafeInteger(balance) && balance > 0;
  const german = language === "de";
  if (ninaAccountBuyCredits) {
    ninaAccountBuyCredits.textContent = canTransmit
      ? (german ? "Mit Nina sprechen" : "Talk to Nina")
      : (german ? "Signal Credits kaufen" : "Buy Signal Credits");
    ninaAccountBuyCredits.dataset.action = canTransmit ? "transmit" : "credits";
  }
  if (ninaCreditsPurchaseTrigger) {
    ninaCreditsPurchaseTrigger.textContent = german ? "Signal Credits hinzufügen" : "Add Signal Credits";
    ninaCreditsPurchaseTrigger.hidden = !canTransmit;
  }
}

// Only these authenticated reads may retry a 401. Never replay a session or payment POST.
async function readNinaAccountEndpoint(session, path) {
  const controller = new AbortController();
  const url = ANAM_SESSION_TOKEN_ENDPOINT.replace(/\/session-token$/, "") + path;
  const read = async () => {
    for (const refresh of [false, true]) {
      const token = await session.getToken(refresh ? { skipCache: true } : undefined);
      if (controller.signal.aborted) throw new Error("Account check cancelled");
      if (!token) throw Object.assign(new Error("Sign in required"), { code: "sign_in_required" });
      const response = await fetch(url, {
        signal: controller.signal, cache: "no-store",
        headers: { Authorization: `Bearer ${token}`, Accept: "application/json" }
      });
      if (response.status === 401 && !refresh) continue;
      const data = await response.json();
      if (!response.ok) throw Object.assign(new Error("Account check failed"), {
        code: response.status === 401 ? "sign_in_required" : data?.code
      });
      return { data, token };
    }
  };
  try { return await withNinaDeadline(read()); }
  finally { controller.abort(); }
}

async function loadAccountDisplayName(clerk = ninaClerk, fallback = "Connected account") {
  if (ninaAccountNewsletter) ninaAccountNewsletter.hidden = true;
  if (ninaAccountAgency) ninaAccountAgency.hidden = true;
  if (!ninaAccountName || !clerk?.isSignedIn || !clerk?.session) return;
  const session = clerk.session;
  if (ninaAccountLookup?.session === session) return ninaAccountLookup.promise;
  const lookup = { session };
  ninaAccountLookup = lookup;
  lookup.promise = (async () => {
    try {
      const { data, token } = await readNinaAccountEndpoint(session, "/api/account");
      if (clerk.session !== session || ninaAccountLookup !== lookup) return;
      if (typeof data.displayName === "string" && data.displayName.trim()) ninaAccountName.textContent = data.displayName.trim();
      if (ninaAccountAnalytics) ninaAccountAnalytics.hidden = data.role !== "owner";
      if (ninaAccountAgency) ninaAccountAgency.hidden = data.role !== "owner";
      if (ninaAccountLab) ninaAccountLab.hidden = data.role !== "owner";
      if (ninaAccountNewsletter) ninaAccountNewsletter.hidden = data.role !== "user";
      ninaReferralCodeValue = normalizedReferralCode(data.referral_code);
      ninaReferralLink = typeof data.referral_link === "string" ? data.referral_link : "";
      void submitCapturedReferral(clerk, data, token);
      return data.role;
    } catch {
      if (clerk.session === session && ninaAccountLookup === lookup) ninaAccountName.textContent = fallback;
    } finally {
      if (ninaAccountLookup === lookup) ninaAccountLookup = null;
    }
  })();
  return lookup.promise;
}

function loadSignalCreditBalance(clerk = ninaClerk, force = false) {
  if (!ninaSignalCredits || !clerk?.isSignedIn || !clerk?.session) return Promise.resolve(null);
  const userId = clerk.user?.id || clerk.session.user?.id || "signed-in";
  if (ninaCreditsLoadPromise && ninaCreditsLoadUserId === userId) return ninaCreditsLoadPromise;
  if (!force && ninaCreditsUserId === userId && Number.isSafeInteger(ninaCreditsBalance)) return Promise.resolve(ninaCreditsBalance);
  const userChanged = Boolean(ninaCreditsUserId && ninaCreditsUserId !== userId);
  if (userChanged) {
    ninaCommerce = null;
    renderNinaCommerce();
    ninaCreditsBalance = null;
    ninaOwnerBypass = false;
    syncNinaAccountCreditActions(null);
    clearSignalCreditSnapshot();
  }
  ninaCreditsUserId = userId;
  const requestId = ++ninaCreditsRequest;
  const snapshot = readSignalCreditSnapshot(userId);
  if (snapshot) renderSignalCreditDisplay(snapshot.balance, snapshot.remainingSeconds);
  else {
    ninaSignalCredits.textContent = "Loading…";
    if (ninaLiveTime) ninaLiveTime.textContent = "Loading…";
    ninaSignalCredits.removeAttribute("data-state");
  }
  ninaCreditsLoadUserId = userId;
  ninaCreditsLoadPromise = (async () => {
    try {
      const { data } = await readNinaAccountEndpoint(clerk.session, "/api/nina/credits");
      if (!Number.isSafeInteger(data?.balance) || data.balance < 0) throw new Error("Invalid Signal Credit balance");
      if (requestId !== ninaCreditsRequest) return null;
      ninaTrialPromotion.observeUsage(clerk.user, data);
      clearTimeout(ninaCommerceRefresh);
      if (data.daily?.paidUntil) {
        const boundary = Math.min(data.daily.paidUntil*1000,Date.parse(data.daily.nextReset));
        ninaCommerceRefresh = setTimeout(()=>{ if (ninaCreditsUserId===userId) void loadSignalCreditBalance(clerk,true); },
          Math.max(1000,boundary-Date.now()+250));
      }
      ninaCommerce = data;
      renderNinaCommerce();
      ninaCreditsBalance = data.balance;
      ninaOwnerBypass = data.ownerBypass === true;
      syncNinaAccountCreditActions(data.balance);
      renderSignalCreditDisplay(data.walletBalance ?? data.balance, data.remainingSeconds);
      writeSignalCreditSnapshot(userId, data.walletBalance ?? data.balance, data.remainingSeconds);
      return data.balance;
    } catch (error) {
      if (requestId !== ninaCreditsRequest) return null;
      ninaCommerce = null;
      renderNinaCommerce();
      ninaCreditsBalance = null;
      ninaOwnerBypass = false;
      syncNinaAccountCreditActions(null);
      const verificationRequired = error?.code === "email_verification_required";
      if (verificationRequired) {
        ninaSignalCredits.textContent = "Confirm email";
        if (ninaLiveTime) ninaLiveTime.textContent = "Verification required";
      } else {
        ninaSignalCredits.textContent = "Unavailable";
        if (ninaLiveTime) ninaLiveTime.textContent = "Unavailable";
      }
      ninaSignalCredits.dataset.state = verificationRequired ? "verification-required" : error?.code === "sign_in_required" ? "signin" : "unavailable";
      logDevelopmentError("Signal Credit balance unavailable.", error);
      return null;
    }
  })().finally(() => {
    if (requestId === ninaCreditsRequest) {
      ninaCreditsLoadPromise = null;
      ninaCreditsLoadUserId = "";
    }
  });
  return ninaCreditsLoadPromise;
}

function loadNinaClerkUI() {
  if (window.__internal_ClerkUICtor) return Promise.resolve(window.__internal_ClerkUICtor);
  if (!ninaClerkUILoading) ninaClerkUILoading = withNinaDeadline(new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `https://${CLERK_CONFIGURATION.frontendDomain}/npm/@clerk/ui@1/dist/ui.browser.js`;
    script.async = true;
    script.crossOrigin = "anonymous";
    script.addEventListener("load", () => window.__internal_ClerkUICtor
      ? resolve(window.__internal_ClerkUICtor)
      : reject(new Error("Clerk UI did not initialize")), { once: true });
    script.addEventListener("error", () => reject(new Error("Unable to load Clerk UI")), { once: true });
    document.head.appendChild(script);
  })).catch(error => {
    ninaClerkUILoading = null;
    throw error;
  });
  return ninaClerkUILoading;
}

async function loadWebClerk() {
  const { Clerk } = await import("https://esm.sh/@clerk/clerk-js@6?bundle");
  const ClerkUI = await loadNinaClerkUI();
  const clerk = new Clerk(CLERK_CONFIGURATION.publishableKey);
  await clerk.load({ ui: { ClerkUI } });
  return clerk;
}

async function initializeNinaAuth() {
  // The app uses its native session, not a second Clerk browser client.
  if (location.pathname === "/nina-app.html" && window.__PV_NINA_AUTH_PROVIDER__) {
    if (!ninaAuthInitialization) ninaAuthInitialization = withNinaDeadline(window.__PV_NINA_AUTH_PROVIDER__())
      .then(clerk => { ninaClerk = clerk; updateNinaAccountControls(clerk); return clerk; })
      .catch(() => { ninaAuthInitialization = null; return null; });
    return ninaAuthInitialization;
  }
  if (!ninaAuthInitialization) ninaAuthInitialization = (async () => {
    if (ninaSignIn) ninaSignIn.disabled = true;
    if (ninaSignInEmail) ninaSignInEmail.disabled = true;
    const clerk = ninaClerk || await withNinaDeadline(loadWebClerk(), 15000);
    if (!ninaClerk) {
      ninaClerk = clerk;
      clerk.addListener?.(() => {
        updateNinaAccountControls(clerk);
        if (NINA_WEB_FLOW) queueMicrotask(() => resumeNinaWebAuth(clerk));
        if (clerk.isSignedIn && new URLSearchParams(window.location.search).get("ninaCredits") === "success") {
          queueMicrotask(() => void handleSignalCreditReturn());
        }
      });
    }
    updateNinaAccountControls(clerk);
    const callbackUrl = new URL(window.location.href);
    if (callbackUrl.searchParams.get("nina_clerk_callback") === "1") {
      callbackUrl.searchParams.delete("nina_clerk_callback");
      await withNinaDeadline(clerk.handleRedirectCallback({
        redirectUrl: callbackUrl.href,
        afterSignInUrl: callbackUrl.href,
        afterSignUpUrl: callbackUrl.href
      }), 15000);
      if (clerk.isSignedIn && clerk.session) trackNinaAuthCompleted();
      return clerk;
    }
    return clerk;
  })().catch(error => {
    logDevelopmentError("Clerk authentication unavailable.", error);
    ninaAuthInitialization = null;
    if (ninaSignIn) {
      ninaSignIn.hidden = false;
      ninaSignIn.disabled = false;
    }
    if (ninaSignInEmail) {
      ninaSignInEmail.hidden = false;
      ninaSignInEmail.disabled = false;
    }
    if (ninaAccountShell) ninaAccountShell.hidden = false;
    if (ninaAccountLoggedOut) ninaAccountLoggedOut.hidden = false;
    if (ninaAccountLoggedIn) ninaAccountLoggedIn.hidden = true;
    return null;
  });
  return ninaAuthInitialization;
}

async function authenticationHeaders() {
  const clerk = await initializeNinaAuth();
  const token = await withNinaDeadline(clerk?.session?.getToken?.());
  if (token) return { "Content-Type": "application/json", "Authorization": `Bearer ${token}` };
  return clerk ? { "Content-Type": "application/json" } : legacyOwnerMemoryHeaders();
}

function loadPublicNinaCatalog() {
  if (ninaPublicCatalogRequest) return ninaPublicCatalogRequest;
  const url = new URL("/api/nina/credits/catalog", ANAM_SESSION_TOKEN_ENDPOINT);
  ninaPublicCatalogRequest = (async () => {
    try {
      const response = await fetch(url, { credentials: "omit", signal: AbortSignal.timeout(8000) });
      if (response.ok) {
        const catalog = await response.json();
        ninaPublicCatalog = { packs: Array.isArray(catalog.packs) ? catalog.packs : [] };
      } else {
        // Older Workers have no public endpoint. They support the two shared packs.
        ninaPublicCatalog = response.status === 404 ? {} : { packs: [] };
      }
    } catch {
      ninaPublicCatalog = { packs: [] };
    } finally {
      ninaPublicCatalogRequest = null;
      renderNinaCommerce();
    }
  })();
  return ninaPublicCatalogRequest;
}

function renderNinaCommerce(language = document.documentElement.lang) {
  const list = ninaCreditsPackList;
  if (!list) return;
  const de = language === "de";
  const offers = list.querySelector(".nina-commerce-offers");
  const summary = list.querySelector(".nina-commerce-summary");
  const guest = !ninaClerk?.isSignedIn;
  const data = ninaCommerce || (NINA_WEB_FLOW ? ninaPublicCatalog : null);
  const signIn = list.querySelector("[data-nina-catalog-sign-in]");
  signIn.hidden = !(guest && NINA_WEB_FLOW);
  signIn.textContent = de ? "Anmelden" : "Sign in";
  if (!data) {
    summary.textContent = de ? "Angebote werden geprüft." : "Checking available packs.";
    offers.replaceChildren();
    ninaCreditsPackButtons = [];
    return;
  }
  const money = cents => new Intl.NumberFormat(de ? "de-DE" : "en-IE",{style:"currency",currency:"EUR"}).format(cents/100);
  const daily = data.daily;
  const names = de ? {none:"Kein Abo",active:"Aktiv",canceling:"Gekündigt",past_due:"Zahlung ausstehend",pending:"Ausstehend",canceled:"Beendet"}
    : {none:"No subscription",active:"Active",canceling:"Ends after paid period",past_due:"Payment overdue",pending:"Pending",canceled:"Ended"};
  const accountDetails = [
    !ninaCommerce && (guest ? (de ? "Zum Kaufen anmelden." : "Sign in at checkout.")
      : (de ? "Guthaben derzeit nicht verfügbar." : "Balance temporarily unavailable.")),
    ninaCommerce && (data.ownerBypass ? (de ? "Owner-Signal · unbegrenzt" : "Owner signal · unmetered")
      : (de ? "Guthaben" : "Credit balance") + " · " + (data.walletBalance ?? data.balance)),
    ninaCommerce && !data.ownerBypass && (de ? "Live-Zeit" : "Live time") + " · " + formatLiveTime(data.remainingSeconds),
    daily && daily.status !== "none" && "Daily Signal · " + (names[daily.status] || (de ? "Zahlung prüfen" : "Check payment status")),
    daily?.paidUntil && (de ? "Heute verfügbar" : "Available today") + " · " + formatLiveTime(daily.remainingSeconds ?? daily.remaining*6),
    daily?.paidUntil && (de ? "Täglicher Neustart" : "Next reset") + " · " + daily.nextReset.slice(0,10) + " 00:00 UTC"
  ];
  summary.textContent = accountDetails.filter(Boolean).join("\n");
  const buttons = [];
  const existingButtons = new Map(Array.from(offers.querySelectorAll(".nina-credits-pack[data-pack-id]")).map(button => [button.dataset.packId, button]));
  function offer(id,title,detail,price,featured,enabled) {
    const button = existingButtons.get(id) || document.createElement("button");
    button.type = "button";
    button.className = "nina-credits-pack" + (featured ? " nina-credits-pack-featured" : "");
    button.dataset.packId = id;
    button.dataset.available = String(enabled);
    button.disabled = !enabled || ninaCreditsPurchasePending;
    let copy = button.querySelector(".nina-credits-pack-copy");
    if (!copy) {
      copy = document.createElement("span");
      copy.className = "nina-credits-pack-copy";
      const name = document.createElement("span");
      name.className = "nina-credits-pack-time";
      const description = document.createElement("span");
      description.className = "nina-credits-pack-title";
      copy.append(name, description);
      button.append(copy, document.createElement("strong"));
      button.addEventListener("click", () => startSignalCreditCheckout(id));
    }
    copy.querySelector(".nina-credits-pack-time").textContent = title;
    copy.querySelector(".nina-credits-pack-title").textContent = detail;
    button.querySelector("strong").textContent = price;
    buttons.push(button);
  }
  if (!Object.hasOwn(data, "packs")) {
    // Both Worker versions accept these IDs. Stripe displays the server's quote.
    for (const minutes of [30, 60]) {
      offer("signal_" + minutes * 10, minutes + " MIN", minutes * 10 + " Signal Credits",
        de ? "Preis im Checkout" : "See price at checkout", minutes === 30, true);
    }
  } else if (Array.isArray(data.packs)) {
    const packs = data.packs.filter(pack => pack && typeof pack.packId === "string" &&
      /^signal_[0-9]+$/.test(pack.packId) && Number.isSafeInteger(pack.credits) && pack.credits > 0 &&
      Number.isSafeInteger(pack.amountEurCents) && pack.amountEurCents > 0);
    // Keep the five durations in ascending order, matching the approved terminal layout.
    packs.sort((a, b) => a.credits - b.credits);
    for (const pack of packs) {
      offer(pack.packId, pack.credits / 10 + " MIN", pack.credits + " Signal Credits",
        money(pack.amountEurCents), pack.packId === "signal_300", pack.enabled === true);
    }
  }
  if (daily?.manageable) offer("daily_portal","Daily Signal",de ? "Abonnement verwalten" : "Manage subscription","",false,true);
  else if (daily?.available && !daily.paidUntil) offer("daily_signal","Daily Signal",de ? "10 Min. pro UTC-Tag · ohne Übertrag" : "10 min per UTC day · no rollover",
    money(daily.amountEurCents)+(de ? " / Monat" : " / month"),false,daily.available && !daily.paidUntil);
  if (!buttons.some(button => button.dataset.available === "true")) {
    summary.textContent += "\n" + (de ? "Zurzeit sind keine Angebote verfügbar." : "No offers are available right now.");
  }
  if (offers.children.length !== buttons.length || buttons.some((button, index) => offers.children[index] !== button)) {
    offers.replaceChildren(...buttons);
  }
  ninaCreditsPackButtons = buttons;
}

function initializeSignalCreditPurchaseUI() {
  if (!ninaAccountPanel || !ninaAccountSignOut || ninaCreditsPurchaseModal) return;
  ninaCreditsPurchaseTrigger = document.createElement("button");
  ninaCreditsPurchaseTrigger.className = "nina-account-add-credits";
  ninaCreditsPurchaseTrigger.type = "button";
  ninaCreditsPurchaseTrigger.textContent = "Add Signal Credits";
  ninaCreditsPurchaseTrigger.hidden = true;
  ninaAccountBuyCredits.insertAdjacentElement("afterend", ninaCreditsPurchaseTrigger);

  const modal = document.createElement("div");
  modal.className = "nina-credits-purchase";
  modal.hidden = true;
  modal.setAttribute("aria-hidden", "true");
  modal.innerHTML = `
    <section class="nina-credits-purchase-panel" role="dialog" aria-modal="true" aria-labelledby="ninaCreditsPurchaseTitle" aria-describedby="ninaCreditsPurchaseLead">
      <button class="nina-credits-purchase-close" type="button" aria-label="Close Signal Credits panel">×</button>
      <p class="nina-credits-purchase-code">Parallel Vision / Account Signal</p>
      <h2 class="nina-credits-purchase-title" id="ninaCreditsPurchaseTitle">Signal Credits</h2>
      <p class="nina-credits-purchase-lead" id="ninaCreditsPurchaseLead" style="font-size:1.06em">Access Nina's live transmissions.</p>
      <div class="nina-credits-pack-list">
        <p class="nina-commerce-summary" aria-live="polite"></p>
        <div class="nina-commerce-offers"></div>
        <button type="button" class="nina-account-add-credits" data-nina-catalog-sign-in hidden>Sign in</button>
      </div>
      <details class="nina-credits-about">
        <summary><span class="nina-credits-about-closed">About Signal Credits +</span><span class="nina-credits-about-open">About Signal Credits −</span></summary>
        <div class="nina-credits-about-copy" style="font-size:1.06em">
          <p>Signal Credits keep Live Nina running.</p>
          <p data-nina-trial-offer hidden>Every new verified account begins with 3 minutes free.</p>
          <p>After that, you can add more live time whenever you want to open the signal again.</p>
          <p>Live Nina uses real-time voice, language and visual systems while the connection is active.</p>

          <p>When the signal ends, your history with Nina remains.</p>
        </div>
      </details>
      <p class="nina-credits-purchase-status" role="status" aria-live="polite"></p>
    </section>`;
  document.body.appendChild(modal);
  ninaCreditsPurchaseModal = modal;
  ninaCreditsPurchaseTitle = modal.querySelector(".nina-credits-purchase-title");
  ninaCreditsPurchaseLead = modal.querySelector(".nina-credits-purchase-lead");
  ninaCreditsPurchaseStatus = modal.querySelector(".nina-credits-purchase-status");
  ninaCreditsPackList = modal.querySelector(".nina-credits-pack-list");
  ninaCreditsPackButtons = Array.from(modal.querySelectorAll(".nina-credits-pack"));
  ninaCreditsPurchaseClose = modal.querySelector(".nina-credits-purchase-close");

  modal.querySelector("[data-nina-catalog-sign-in]").addEventListener("click", signInForCreditPurchase);
  initializeNinaLiveTimeControls();
  ninaCreditsPurchaseTrigger.addEventListener("click", () => openSignalCreditPurchase());
  ninaAccountBuyCredits.addEventListener("click", event => {
    if (Number.isSafeInteger(ninaCreditsBalance) && ninaCreditsBalance > 0) {
      closeNinaAccountPanel();
      void routeNinaTrigger(event.currentTarget);
    } else openSignalCreditPurchase();
  });
  document.querySelectorAll("[data-nina-buy]").forEach(button => {
    button.addEventListener("click", () => openSignalCreditPurchase());
  });
  syncAccountLanguage();
  ninaCreditsPurchaseClose.addEventListener("click", () => closeSignalCreditPurchase(true));
  modal.addEventListener("click", event => {
    event.stopPropagation();
    if (event.target === modal) closeSignalCreditPurchase(true);
  });
  modal.addEventListener("keydown", event => {
    if (event.key !== "Tab") return;
    const controls = Array.from(modal.querySelectorAll("button:not(:disabled), summary"))
      .filter(control => control.getClientRects().length);
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (!first) { event.preventDefault(); return; }
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  renderNinaCommerce();
}

function addNinaPurchaseReturn(verified) {
  if (!NINA_WEB_FLOW || !ninaCreditsPurchaseModal) return;
  let button = ninaCreditsPurchaseModal.querySelector("[data-return-nina]");
  if (!button) {
    button = document.createElement("button");
    button.type = "button";
    button.className = "nina-web-return";
    button.dataset.returnNina = "true";
    button.textContent = "RETURN TO NINA";
    button.addEventListener("click", () => {
      closeSignalCreditPurchase(false);
      openNinaExperience();
    });
    ninaCreditsPurchaseStatus.insertAdjacentElement("afterend", button);
  }
  button.hidden = !verified;
}

function setSignalCreditPurchaseView({ title, lead, status = "", packsVisible = true }) {
  if (!ninaCreditsPurchaseModal) return;
  ninaCreditsPurchaseTitle.textContent = title;
  ninaCreditsPurchaseLead.textContent = lead;
  ninaCreditsPurchaseStatus.textContent = status;
  ninaCreditsPackList.hidden = !packsVisible;
  addNinaPurchaseReturn(false);
  ninaCreditsPurchaseModal.querySelector("[data-check-payment]")?.remove();
}

function openSignalCreditPurchase(view = null) {
  if (!ninaCreditsPurchaseModal || (!ninaCreditsPurchaseModal.hidden && !view)) return;
  if (ninaClerk?.isSignedIn) {
    void loadSignalCreditBalance(ninaClerk, true).then(balance => {
      if (balance === null && NINA_WEB_FLOW && view?.packsVisible !== false && !ninaCreditsPurchaseModal.hidden) {
        void loadPublicNinaCatalog();
      }
    });
  } else if (NINA_WEB_FLOW && view?.packsVisible !== false) {
    void loadPublicNinaCatalog();
  }
  ninaCreditsReturnFocus = document.activeElement;
  const inCall = ninaOverlay.classList.contains("is-open");
  // Keep the dialog inside native/fallback fullscreen without touching the stream.
  (inCall ? ninaWindow : document.body).appendChild(ninaCreditsPurchaseModal);
  ninaCreditsPurchaseModal.classList.toggle("is-in-call", inCall);
  closeNinaAccountPanel();
  setSignalCreditPurchaseView(view || {
    title: "Signal Credits",
    lead: "Access Nina's live transmissions.",
    status: ninaUsageActive ? "Your live time continues while you browse. Choosing a pack opens secure checkout and leaves this call." : "",
    packsVisible: true
  });
  ninaCreditsPurchaseModal.hidden = false;
  ninaCreditsPurchaseModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("nina-credits-purchase-active");
  setTimeout(() => {
    if (ninaCreditsPurchaseModal?.hidden) return;
    (view?.packsVisible === false ? ninaCreditsPurchaseClose : ninaCreditsPackButtons.find(button => !button.disabled) || ninaCreditsPurchaseClose)?.focus({ preventScroll: true });
  }, 0);
}

function closeSignalCreditPurchase(returnFocus = false) {
  if (!ninaCreditsPurchaseModal || ninaCreditsPurchasePending) return;
  ninaCreditsPurchaseModal.hidden = true;
  ninaCreditsPurchaseModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("nina-credits-purchase-active");
  if (returnFocus) {
    const target = ninaCreditsReturnFocus?.isConnected && ninaCreditsReturnFocus.getClientRects().length
      ? ninaCreditsReturnFocus : ninaAccountToggle;
    target?.focus({ preventScroll: true });
  }
}

function initializeNinaLiveTimeControls() {
  const stage = ninaWindow?.querySelector(".nina-stage");
  if (!stage || ninaLiveTimeControls) return;
  ninaLiveTimeControls = document.createElement("div");
  ninaLiveTimeControls.className = "nina-live-time-controls";
  ninaLiveTimeControls.hidden = true;
  ninaLiveTimeControls.innerHTML = '<span class="nina-live-countdown" role="timer" aria-label="Live time remaining"></span><button type="button" class="nina-get-more-time" aria-haspopup="dialog">Get more time</button>';
  stage.appendChild(ninaLiveTimeControls);
  ninaLiveCountdown = ninaLiveTimeControls.querySelector(".nina-live-countdown");
  ninaGetMoreTime = ninaLiveTimeControls.querySelector("button");
  if (NINA_WEB_FLOW) ninaGetMoreTime.textContent = "Buy credits";
  ninaGetMoreTime.addEventListener("click", () => openSignalCreditPurchase());
}

function clearNinaLiveCountdown() {
  clearInterval(ninaLiveCountdownTimer);
  ninaLiveCountdownTimer = null;
  if (ninaLiveTimeControls) ninaLiveTimeControls.hidden = true;
}

function syncNinaLiveCountdown() {
  clearNinaLiveCountdown();
  if (!ninaLiveTimeControls || !ninaUsageActive || !Number.isSafeInteger(ninaUsageRemainingSeconds)) return;
  // Display only: the server remains authoritative for balance and session expiry.
  ninaLiveCountdownDeadline = Date.now() + ninaUsageRemainingSeconds * 1000;
  const render = () => {
    const seconds = Math.max(0, Math.ceil((ninaLiveCountdownDeadline - Date.now()) / 1000));
    ninaLiveCountdown.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")} remaining`;
  };
  render();
  ninaLiveTimeControls.hidden = false;
  ninaLiveCountdownTimer = setInterval(render, 1000);
}

function setCheckoutPending(pending) {
  ninaCreditsPurchasePending = pending;
  ninaCreditsPackButtons.forEach(button => { button.disabled = pending || button.dataset.available !== "true"; });
  if (ninaCreditsPurchaseClose) ninaCreditsPurchaseClose.disabled = pending;
}

function resetCheckoutAfterHistoryRestore(event) {
  const navigation = performance.getEntriesByType?.("navigation")?.[0];
  if (!event.persisted && navigation?.type !== "back_forward") return;
  setCheckoutPending(false);
  if (ninaCreditsPurchaseStatus?.textContent === "Preparing checkout...") {
    ninaCreditsPurchaseStatus.textContent = "";
  }
}

function rememberSignalCreditCheckout(sessionId, packId) {
  try {
    sessionStorage.setItem(NINA_CREDIT_CHECKOUT_STATE_KEY, JSON.stringify({
      sessionId: typeof sessionId === "string" ? sessionId : "",
      packId: typeof packId === "string" ? packId : "",
      startedAt: new Date().toISOString()
    }));
  } catch { /* Exact return URL still identifies the Checkout Session. */ }
}

function readSignalCreditCheckoutState() {
  try {
    const state = JSON.parse(sessionStorage.getItem(NINA_CREDIT_CHECKOUT_STATE_KEY) || "null");
    return state && typeof state === "object" ? state : {};
  } catch { return {}; }
}

function clearSignalCreditCheckoutState() {
  try { sessionStorage.removeItem(NINA_CREDIT_CHECKOUT_STATE_KEY); } catch { /* No persistent state to clear. */ }
}

async function signInForCreditPurchase() {
  try {
    const clerk = await withNinaDeadline(initializeNinaAuth());
    if (!clerk) throw new Error("Sign-in unavailable");
    if (clerk.isSignedIn) return openSignalCreditPurchase();
    closeSignalCreditPurchase(true);
    storeNinaAuthReturn("credits");
    await clerk.openSignIn();
  } catch {
    openSignalCreditPurchase();
    ninaCreditsPurchaseStatus.textContent = document.documentElement.lang === "de"
      ? "Anmeldung nicht verfügbar. Bitte erneut versuchen." : "Sign-in is unavailable. Please try again.";
  }
}

async function startSignalCreditCheckout(packId) {
  if (ninaCreditsPurchasePending || !ninaCreditsPackButtons.some(button => button.dataset.packId === packId && !button.disabled)) return;
  if ((ninaClient || ninaUsageSessionId) && !window.confirm("End your conversation with Nina and continue to secure checkout?")) return;
  setCheckoutPending(true);
  ninaCreditsPurchaseStatus.textContent = "Preparing checkout...";
  const checkoutEndpoint = `${ANAM_SESSION_TOKEN_ENDPOINT.replace(/\/session-token$/, "")}/api/nina/credits/checkout`;
  const endpointUrl = new URL(checkoutEndpoint);
  try {
    const clerk = await withNinaDeadline(initializeNinaAuth());
    if (NINA_WEB_FLOW && clerk && !clerk.isSignedIn) {
      setCheckoutPending(false);
      await signInForCreditPurchase();
      return;
    }
    const token = await withNinaDeadline(clerk?.session?.getToken?.());
    if (!clerk?.isSignedIn || !token) {
      console.warn("Signal Credit checkout has no authenticated session.", {
        status: 0,
        code: "auth_unavailable",
        message: "Clerk session token unavailable",
        endpointOrigin: endpointUrl.origin,
        endpointPath: endpointUrl.pathname
      });
      throw new Error("Account authentication unavailable");
    }
    const response = await fetch(checkoutEndpoint, {
      method: "POST",
      signal: AbortSignal.timeout(15000),
      headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({ packId })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const safeCode = typeof data?.code === "string" ? data.code.slice(0, 80) : "request_failed";
      const safeMessage = typeof data?.error === "string" ? data.error.slice(0, 160) : "Checkout request failed";
      console.warn("Signal Credit checkout rejected.", {
        status: response.status,
        code: safeCode,
        message: safeMessage,
        endpointOrigin: endpointUrl.origin,
        endpointPath: endpointUrl.pathname
      });
      throw new Error("Checkout request rejected");
    }
    let checkoutUrl = null;
    try { checkoutUrl = new URL(data?.url || ""); } catch { /* Invalid responses are handled below. */ }
    const checkoutSessionId = typeof data?.sessionId === "string" ? data.sessionId.trim() : "";
    if (packId === "daily_portal" && checkoutUrl?.origin === "https://billing.stripe.com") {
      if (clerk.session !== ninaObservedSession) throw new Error("Account changed");
      window.location.assign(checkoutUrl.href);
      return;
    }
    if (!checkoutUrl || checkoutUrl.protocol !== "https:" || checkoutUrl.hostname !== "checkout.stripe.com" || !checkoutSessionId.startsWith("cs_")) {
      console.warn("Signal Credit checkout returned an invalid destination.", {
        status: response.status,
        code: "invalid_checkout_response",
        message: "Checkout URL or session ID missing or invalid",
        endpointOrigin: endpointUrl.origin,
        endpointPath: endpointUrl.pathname
      });
      throw new Error("Invalid checkout response");
    }
    if (packId !== "daily_signal") rememberSignalCreditCheckout(checkoutSessionId, packId);
    if (ninaClient || ninaUsageSessionId) await stopNinaSession("checkout");
    window.location.assign(checkoutUrl.href);
  } catch (error) {
    if (error instanceof TypeError) console.warn("Signal Credit checkout could not reach the endpoint.", {
      status: 0,
      code: "network_error",
      message: "Checkout endpoint unavailable",
      endpointOrigin: endpointUrl.origin,
      endpointPath: endpointUrl.pathname
    });
    logDevelopmentError("Signal Credit checkout unavailable.", error);
    ninaCreditsPurchaseStatus.textContent = "Checkout unavailable. Please try again.";
    setCheckoutPending(false);
  }
}

function cleanSignalCreditReturnUrl() {
  const url = new URL(window.location.href);
  url.searchParams.delete("ninaCredits");
  url.searchParams.delete("session_id");
  history.replaceState(history.state, "", `${url.pathname}${url.search}${url.hash}`);
}

function addNinaPaymentCheck(signIn = false) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "nina-web-return";
  button.dataset.checkPayment = "true";
  button.textContent = signIn ? "SIGN IN" : "CHECK PAYMENT";
  button.addEventListener("click", () => {
    if (signIn) { closeSignalCreditPurchase(false); openNinaAccess(); }
    else void handleSignalCreditReturn();
  });
  ninaCreditsPurchaseStatus.insertAdjacentElement("afterend", button);
}

async function handleSignalCreditReturn() {
  if (ninaCheckoutReturnPromise) return ninaCheckoutReturnPromise;
  ninaCheckoutReturnPromise = confirmSignalCreditReturn();
  try { await ninaCheckoutReturnPromise; }
  catch {
    setSignalCreditPurchaseView({ title: "Payment Not Yet Confirmed",
      lead: "Payment verification is temporarily unavailable. Check the same payment again before purchasing more time.", packsVisible: false });
    addNinaPaymentCheck();
  }
  finally { ninaCheckoutReturnPromise = null; }
}

async function confirmSignalCreditReturn() {
  const params = new URLSearchParams(window.location.search);
  if (params.has("ninaDaily") || params.get("credits")==="1") {
    initializeSignalCreditPurchaseUI();
    openSignalCreditPurchase();
    return;
  }
  const returnState = params.get("ninaCredits");
  if (returnState !== "success" && returnState !== "cancel") return;
  initializeSignalCreditPurchaseUI();
  if (returnState === "cancel") {
    cleanSignalCreditReturnUrl();
    clearSignalCreditCheckoutState();
    openSignalCreditPurchase({
      title: "Transmission Cancelled",
      lead: "No changes were made to your Signal Credits.",
      status: "",
      packsVisible: false
    });
    return;
  }

  openSignalCreditPurchase({
    title: "Checking Payment",
    lead: "Confirming your Signal Credits with Stripe...",
    status: "",
    packsVisible: false
  });
  const checkoutState = readSignalCreditCheckoutState();
  const sessionId = (params.get("session_id") || checkoutState.sessionId || "").trim();
  if (!sessionId.startsWith("cs_")) {
    setSignalCreditPurchaseView({
      title: "Payment Not Yet Confirmed",
      lead: "We could not identify this checkout. Check your account before paying again.",
      status: "", packsVisible: false
    });
    return;
  }
  const clerk = await withNinaDeadline(initializeNinaAuth());
  const token = await withNinaDeadline(clerk?.session?.getToken?.());
  if (!clerk?.isSignedIn || !token) {
    setSignalCreditPurchaseView({
      title: "Sign In to Confirm Payment",
      lead: "Use the same account that opened this checkout.",
      status: "", packsVisible: false
    });
    addNinaPaymentCheck(true);
    return;
  }
  const statusEndpoint = `${ANAM_SESSION_TOKEN_ENDPOINT.replace(/\/session-token$/, "")}/api/nina/credits/checkout/status?sessionId=${encodeURIComponent(sessionId)}`;
  let result = null;
  for (const wait of [0, 700, 1400, 2400]) {
    if (wait) await delay(wait);
    try {
      const response = await fetch(statusEndpoint, { headers: { "Authorization": `Bearer ${token}`, "Accept": "application/json" }, cache: "no-store", signal: AbortSignal.timeout(8000) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (response.status === 404) { result = { status: "not_found" }; break; }
        continue;
      }
      result = data;
      if (data?.sessionId !== sessionId) { result = null; continue; }
      if (["paid", "failed", "expired"].includes(data?.status)) break;
    } catch { /* Retry exact Checkout Session verification below. */ }
  }
  if (result?.status === "paid" && result.paymentStatus === "paid") {
    await loadSignalCreditBalance(clerk, true);
    cleanSignalCreditReturnUrl();
    clearSignalCreditCheckoutState();
    setSignalCreditPurchaseView({
      title: "Signal Credits Added",
      lead: Number.isSafeInteger(ninaCreditsBalance) ? `${ninaCreditsBalance.toLocaleString()} credits available.` : "Your balance has been updated.",
      status: "", packsVisible: false
    });
    addNinaPurchaseReturn(true);
    return;
  }
  if (["failed", "expired"].includes(result?.status)) {
    cleanSignalCreditReturnUrl();
    clearSignalCreditCheckoutState();
    setSignalCreditPurchaseView({
      title: "Payment Not Completed",
      lead: "No Signal Credits were added. You can choose a pack again whenever you're ready.",
      status: "", packsVisible: true
    });
    return;
  }
  setSignalCreditPurchaseView({
    title: "Payment Not Yet Confirmed",
    lead: result?.status === "not_found"
      ? "This checkout belongs to another account or could not be found. Sign in with the account that opened it before paying again."
      : "Stripe has not confirmed this checkout yet. Check this payment again before making another purchase.",
    status: "", packsVisible: false
  });
  addNinaPaymentCheck();
}

function clerkAccountDisplayName() {
  const name = ninaClerk?.user?.fullName || ninaClerk?.user?.firstName || "";
  return typeof name === "string" ? name.trim().slice(0, 80) : "";
}

async function canUseServerMemory() {
  const headers = await authenticationHeaders();
  return Boolean(headers.Authorization);
}

let ninaDiagnosticsSyncPromise = Promise.resolve();
const ninaPendingMemoryBatches = new Map();
const ninaMessageCompletions = new WeakMap();

function ninaMemoryIdentityKey() {
  return ninaClerk?.session?.id || ninaClerk?.user?.id || ninaVisitorId;
}

async function sendNinaMemoryRequest(request) {
  const retryable = request.method === "POST" && ["/memory/messages", "/memory/conversations/end", "/api/nina/conversation-events"].includes(request.path);
  for (let retry = 0; ; retry++) {
    let controller;
    try {
      const headers = await withNinaDeadline(authenticationHeaders(), 6000);
      if (!headers.Authorization || request.identity !== ninaMemoryIdentityKey()) {
        const error = new Error("Memory authentication changed or is unavailable");
        error.retryable = false;
        throw error;
      }
      controller = new AbortController();
      return await withNinaDeadline((async () => {
        const response = await fetch(`${ANAM_SESSION_TOKEN_ENDPOINT.replace(/\/session-token$/, "")}${request.path}`, {
          method: request.method, headers, body: request.payload, signal: controller.signal, keepalive: true
        });
        if (!response.ok) {
          const error = new Error("Memory request failed");
          error.retryable = [408, 425, 429, 500, 502, 503, 504].includes(response.status);
          throw error;
        }
        return response.json();
      })(), 8000);
    } catch (error) {
      if (!retryable || retry >= 1 || error?.retryable === false) throw error;
    } finally {
      // A deadline also aborts a fetch that has not settled, including its body read.
      controller?.abort();
    }
  }
}

function queueOwnerMemoryRequest(path, body, method = "POST") {
  // Capture the payload and identity before joining the queue. A later call or sign-in
  // must not change the owner, IDs or pause commands of a pending request.
  const request = { path, method, identity: ninaMemoryIdentityKey(), payload: JSON.stringify({ visitorId: ninaVisitorId, ...body }) };
  if (path === "/api/nina/conversation-events") {
    // Diagnostic delivery must not hold up personal memory, or vice versa.
    ninaDiagnosticsSyncPromise = ninaDiagnosticsSyncPromise.catch(() => null).then(() => sendNinaMemoryRequest(request));
    return ninaDiagnosticsSyncPromise;
  }
  ninaMemorySyncPromise = ninaMemorySyncPromise.catch(() => null).then(async () => {
    const key = `${request.identity}:${body?.conversationId || ""}`;
    let pending = ninaPendingMemoryBatches.get(key);
    if (path === "/memory/messages") {
      if (!pending) { pending = []; ninaPendingMemoryBatches.set(key, pending); }
      pending.push(request);
    }
    let result;
    // Keep failed messages in order. Later messages and the close request cannot
    // overtake a pause/resume marker whose acknowledgement was lost.
    if (pending && ["/memory/messages", "/memory/conversations/end"].includes(path)) {
      while (pending.length) {
        result = await sendNinaMemoryRequest(pending[0]);
        pending.shift();
      }
      ninaPendingMemoryBatches.delete(key);
    }
    if (path !== "/memory/messages") result = await sendNinaMemoryRequest(request);
    if (path === "/memory" && method === "DELETE") ninaPendingMemoryBatches.clear();
    return result;
  });
  return ninaMemorySyncPromise;
}

const NINA_TURN_HARD_LIMIT = 750;
const NINA_TURN_LOOP_PATTERN = /\b(?:i(?:'m| am) waiting|still waiting|your turn|go on|tell me|come on|say it|i(?:'m| am) listening)\b/gi;

function shouldInterruptNinaOutput(content) {
  const text = typeof content === "string" ? content.trim() : "";
  if (!text) return false;
  if (text.length >= NINA_TURN_HARD_LIMIT) return true;
  if (text.length >= 240 && (text.match(NINA_TURN_LOOP_PATTERN) || []).length >= 4) return true;
  return false;
}

function trackNinaMessageCompletion(client, attempt) {
  const messages = new Map();
  ninaMessageCompletions.set(client, messages);
  const eventName = AnamEvent?.MESSAGE_STREAM_EVENT_RECEIVED;
  const interruptRunaway = () => {
    try { client.interruptPersona?.(); } catch { /* Emergency-only best effort. */ }
  };
  const onStream = event => {
    if (attempt !== ninaAttempt || client !== ninaClient || event?.role !== "persona" || typeof event.id !== "string") return;
    let message = messages.get(event.id);
    if (!message) {
      message = { content: "", fullContent: "", interrupted: false, completed: [], segment: 0, runawayInterrupted: false };
      messages.set(event.id, message);
    }
    const chunk = typeof event.content === "string" ? event.content : "";
    message.content += chunk;
    message.fullContent += chunk;
    message.interrupted ||= Boolean(event.interrupted);
    if (!message.runawayInterrupted && shouldInterruptNinaOutput(message.fullContent)) {
      message.runawayInterrupted = true;
      message.interrupted = true;
      interruptRunaway();
    }
    if (event.endOfSpeech) {
      const segmentId = Number.isSafeInteger(event.contentIndex) ? event.contentIndex : message.segment;
      if (!message.interrupted && message.content.trim()) message.completed.push({
        id: `${event.id}:speech:${segmentId}`,
        role: "persona", content: message.content.trim()
      });
      message.segment++;
      message.content = "";
      message.interrupted = message.runawayInterrupted;
    }
  };
  if (eventName) client.addListener(eventName, onStream);
  return () => {
    if (eventName) client.removeListener(eventName, onStream);
    if (ninaMessageCompletions.get(client) === messages) ninaMessageCompletions.delete(client);
  };
}

function isStoredMemoryMessage(message) {
  return message &&
    (message.role === "user" || message.role === "persona") &&
    typeof message.content === "string" &&
    Boolean(message.content.trim());
}

function readNinaMemory() {
  try {
    const parsed = JSON.parse(localStorage.getItem(ninaMemoryKey) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isStoredMemoryMessage).slice(-NINA_MEMORY_LIMIT);
  } catch {
    return [];
  }
}

function writeNinaMemory(messages) {
  try {
    localStorage.setItem(ninaMemoryKey, JSON.stringify(messages.slice(-NINA_MEMORY_LIMIT)));
    return true;
  } catch {
    return false;
  }
}

function migrateLegacyNinaMemory() {
  try {
    if (localStorage.getItem(ninaMemoryKey)) return;
    const legacy = JSON.parse(localStorage.getItem(NINA_LEGACY_MEMORY_KEY) || "[]");
    if (!Array.isArray(legacy)) return;
    const migrated = legacy.map(message => ({
      ...message,
      role: message?.role === "ALEJANDRO" ? "user" : message?.role === "NINA" ? "persona" : message?.role,
      content: typeof message?.content === "string" ? message.content.trim() : ""
    })).filter(isStoredMemoryMessage).slice(-NINA_MEMORY_LIMIT);
    if (migrated.length) writeNinaMemory(migrated);
    localStorage.removeItem(NINA_LEGACY_MEMORY_KEY);
  } catch { /* Ignore malformed legacy memory. */ }
}

function setNinaMemoryIndicator(state) {
  const labels = {
    paused: "PERSONAL MEMORY / PAUSED",
    empty: "MEMORY / EMPTY",
    standby: "MEMORY / STANDBY",
    loaded: "MEMORY / LOADED",
    cleared: "MEMORY / CLEARED",
    unavailable: "MEMORY / UNAVAILABLE"
  };
  ninaMemoryIndicator.textContent = labels[state] || labels.standby;
  ninaMemoryIndicator.classList.toggle("is-loaded", state === "loaded");
}

function resetNinaMemoryIndicator() {
  ninaMemoryLoadedForSession = false;
  setNinaMemoryIndicator(readNinaMemory().length ? "standby" : "empty");
}

function memoryMessageKey(message, sessionId) {
  const id = typeof message.id === "string" ? message.id.trim() : "";
  if (id) return `${sessionId}::${id}`;
  return `${sessionId}::${message.role}::${message.content.trim()}`;
}

function storeCompletedNinaMessages(history, client, attempt) {
  if (attempt !== ninaAttempt || client !== ninaClient || !Array.isArray(history)) return [];
  const sessionId = client.getActiveSessionId?.();
  if (!sessionId) return [];
  const archive = readNinaMemory();
  const knownKeys = new Set(archive.map(message => message.messageId
    ? `${message.sessionId}::${message.messageId}`
    : `${message.sessionId}::${message.role}::${message.content}`));
  let changed = false;
  const completedMessages = [];
  // SDK 4.27.0 publishes the whole history on any endOfSpeech, including a user's.
  // That history can still contain a persona chunk awaiting its own completion.
  const completedHistory = history.flatMap(message => message?.role === "persona"
    ? ninaMessageCompletions.get(client)?.get(message.id)?.completed || [] : [message]);
  completedHistory.forEach(message => {
    const content = typeof message?.content === "string" ? message.content.trim() : "";
    const role = message?.role === "user" || message?.role === "persona" ? message.role : "";
    if (!role || !content || message?.interrupted || message?.streaming) return;
    const key = memoryMessageKey({ ...message, content }, sessionId);
    if (knownKeys.has(key) || ninaSessionMessageKeys.has(key)) return;
    knownKeys.add(key);
    ninaSessionMessageKeys.add(key);
    const completedMessage = {
      role,
      content,
      timestamp: new Date().toISOString(),
      sessionId,
      ...(typeof message.id === "string" && message.id.trim() ? { messageId: message.id.trim() } : {})
    };
    archive.push(completedMessage);
    completedMessages.push(completedMessage);
    changed = true;
  });
  if (changed && !writeNinaMemory(archive)) setNinaMemoryIndicator("unavailable");
  if (completedMessages.length && ninaServerConversationId) {
    const conversationId = ninaServerConversationId;
    void queueOwnerMemoryRequest("/memory/messages", {
      conversationId,
      messages: completedMessages
    }).then(result => { if (attempt === ninaAttempt && client === ninaClient && conversationId === ninaServerConversationId && result && typeof result.personalMemoryPaused === "boolean") setNinaMemoryIndicator(result.personalMemoryPaused ? "paused" : "loaded"); }).catch(() => {
      if (attempt === ninaAttempt && client === ninaClient && conversationId === ninaServerConversationId) setNinaMemoryIndicator("unavailable");
    });
  }
  return completedMessages;
}

async function forgetNinaMemory() {
  if (!window.confirm("Forget Nina's complete conversation memory on this browser and, for the owner profile, on the server?")) return;
  try {
    if (await canUseServerMemory()) await queueOwnerMemoryRequest("/memory", {}, "DELETE");
    localStorage.removeItem(ninaMemoryKey);
    ninaMemoryLoadedForSession = false;
    setNinaMemoryIndicator("cleared");
  } catch {
    setNinaMemoryIndicator("unavailable");
  }
}

const readPreferredMicrophone = () => {
  try { return localStorage.getItem(NINA_PREFERRED_MICROPHONE_KEY) || ""; }
  catch { return ""; }
};
const savePreferredMicrophone = deviceId => {
  try {
    if (deviceId) localStorage.setItem(NINA_PREFERRED_MICROPHONE_KEY, deviceId);
    else localStorage.removeItem(NINA_PREFERRED_MICROPHONE_KEY);
  } catch { /* Selection still works for this visit when storage is unavailable. */ }
};

async function hashNinaAccessCode(code) {
  const encodedCode = new TextEncoder().encode(code);
  const digest = await crypto.subtle.digest("SHA-256", encodedCode);
  return Array.from(new Uint8Array(digest)).map(byte => byte.toString(16).padStart(2, "0")).join("");
}

function setNinaScrim(title, subtitle = "", message = "", buttonText = "") {
  ninaScrimTitle.textContent = title;
  ninaScrimSubtitle.textContent = subtitle;
  ninaScrimMessage.textContent = message;
  ninaScrimButton.textContent = buttonText;
  ninaScrimButton.tabIndex = buttonText ? 0 : -1;
  if (ninaPostSignalActions) ninaPostSignalActions.hidden = true;
  if (ninaPostSignalReturn) ninaPostSignalReturn.tabIndex = -1;
  document.body.classList.remove("nina-post-signal-visible");
  document.body.classList.toggle("nina-scrim-action", Boolean(buttonText));
}

function showNinaReady(balance = ninaCreditsBalance, statusOverride = "") {
  const intro = ninaOverlay.querySelector(".nina-intro-subtitle");
  if (intro) intro.textContent = "She’s in Berlin, 2063. Start a conversation.";
  document.body.classList.remove("nina-connecting-mode", "nina-call-visible", "nina-conversation-live", "nina-scrim-visible", "nina-scrim-action");
  const creditStatus = statusOverride || (Number.isSafeInteger(balance)
    ? `${balance.toLocaleString()} CREDITS · ${formatLiveTime(balance * 6).toUpperCase()}`
    : "SIGNAL CREDIT BALANCE UNAVAILABLE");
  if (ninaEligibilityStatus) ninaEligibilityStatus.textContent = creditStatus;
  setNinaScrim(NINA_WEB_FLOW ? "YOUR SIGNAL IS READY" : "NINA IS READY", creditStatus, "Enter when you're ready.", NINA_WEB_FLOW ? "START CONVERSATION" : "TALK TO NINA");
  ninaStatus.textContent = "NINA IS READY";
  startNina.disabled = false;
  startNina.textContent = "Talk to Nina";
  ninaPrimaryAction = "connect";
  if (ninaReferralEntry) ninaReferralEntry.hidden = !ninaClerk?.isSignedIn;
  if (ninaMicrophone) ninaMicrophone.hidden = false;
  if (location.pathname !== "/nina-app.html") void setupNinaMicrophones();
  ninaScrimAction = "connect";
  resetNinaMemoryIndicator();
}

function showNinaEligibilityLoading() {
  document.body.classList.remove("nina-connecting-mode", "nina-call-visible", "nina-conversation-live");
  document.body.classList.add("nina-scrim-visible");
  setNinaScrim("NINA IS READY", "CHECKING SIGNAL CREDITS", "", "");
  if (ninaEligibilityStatus) ninaEligibilityStatus.textContent = "CHECKING SIGNAL CREDITS";
  ninaStatus.textContent = "CHECKING SIGNAL CREDITS";
  startNina.disabled = true;
  ninaPrimaryAction = "connect";
  if (ninaReferralEntry) ninaReferralEntry.hidden = true;
  if (ninaMicrophone) ninaMicrophone.hidden = true;
  collapseNinaMicrophonePicker();
}

function showNinaSignInRequired() {
  document.body.classList.remove("nina-connecting-mode", "nina-conversation-live");
  document.body.classList.add("nina-scrim-visible", "nina-scrim-action");
  setNinaScrim("SIGN IN TO OPEN THE SIGNAL", "", "Memory and Signal Credits are connected to your account.", "SIGN IN");
  if (ninaEligibilityStatus) ninaEligibilityStatus.textContent = "SIGN IN TO OPEN THE SIGNAL";
  ninaStatus.textContent = "SIGN IN REQUIRED";
  startNina.disabled = false;
  startNina.textContent = "SIGN IN";
  ninaPrimaryAction = "signin";
  ninaScrimAction = "signin";
}

function showNinaEligibilityError(message) {
  showNinaFailure(message);
  if (ninaEligibilityStatus) ninaEligibilityStatus.textContent = message;
  ninaPrimaryAction = ninaScrimAction = "eligibility";
}

async function checkNinaAccess(clerk) {
  const session = clerk.session;
  // The account Worker verifies this role. Session creation independently authenticates it again.
  const role = await loadAccountDisplayName(clerk);
  if (clerk.session !== session || !clerk.isSignedIn) return { state: "signin" };
  if (role === "owner") return { state: "owner" };
  const balance = await loadSignalCreditBalance(clerk, true);
  if (clerk.session !== session || !clerk.isSignedIn) return { state: "signin" };
  if (ninaOwnerBypass) return { state: "owner" };
  if (balance === 0) return { state: "empty" };
  if (Number.isSafeInteger(balance) && balance > 0) return { state: "ready", balance };
  return { state: ninaSignalCredits?.dataset.state || "unavailable" };
}

function showNinaAccessResult(result) {
  if (result.state === "owner") showNinaReady(null, "OWNER SIGNAL · UNMETERED");
  else if (result.state === "ready") showNinaReady(result.balance);
  else if (result.state === "empty") showNoSignalCredits();
  else if (result.state === "signin") showNinaSignInRequired();
  else showNinaEligibilityError(result.state === "verification-required"
    ? "Confirm your email to open the signal."
    : "Unable to confirm your Signal Credits. Try again.");
}

async function refreshNinaEligibility() {
  const revision = ++ninaEligibilityRevision;
  const current = () => revision === ninaEligibilityRevision && ninaOverlay.classList.contains("is-open") && !ninaConnecting && !ninaClient;
  if (!current()) return;
  showNinaEligibilityLoading();
  const clerk = await initializeNinaAuth();
  if (!current()) return;
  if ((!clerk?.isSignedIn || !clerk.session) && ninaPrivateAccessVerified) return showNinaReady(null, "PRIVATE ACCESS VERIFIED");
  if (!clerk) return showNinaEligibilityError("Unable to reach sign-in. Try again.");
  const result = clerk.isSignedIn && clerk.session ? await checkNinaAccess(clerk) : { state: "signin" };
  if (current()) showNinaAccessResult(result);
}

function stopNinaMicrophone() {
  ninaMicrophoneSequence += 1;
  ninaMicrophoneCleanup();
  ninaMicrophoneCleanup = () => {};
  const stream = ninaMicrophoneStream;
  ninaMicrophoneStream = null;
  stream?.getTracks().forEach(track => track.stop());
}

let ninaMicrophoneSwitch = null;
async function switchLiveNinaMicrophone(deviceId = "") {
  if (ninaMicrophoneSwitch) return ninaMicrophoneSwitch;
  const client = ninaClient, attempt = ninaAttempt;
  if (!client) return;
  const current = () => client === ninaClient && attempt === ninaAttempt;
  const task = (async () => {
    const previousStream = ninaMicrophoneStream;
    ninaMicrophoneStatus.textContent = "SWITCHING MICROPHONE";
    // Detach our old-track callbacks before the SDK intentionally stops that track.
    ninaMicrophoneCleanup();
    ninaMicrophoneCleanup = () => {};
    try {
      const microphones = await listMicrophones();
      if (!current()) return;
      const target = microphones.find(d => d.deviceId === deviceId)
        || microphones.find(d => d.deviceId === "default") || microphones[0];
      if (!target) throw new Error("No replacement microphone");
      // Keep this listener until the SDK's capture request settles, even if a
      // timeout or closing removes the session's ordinary lifecycle listeners.
      const inputEvent = AnamEvent?.INPUT_AUDIO_STREAM_STARTED;
      const onInput = stream => {
        if (!current()) { stream?.getTracks?.().forEach(track => track.stop()); return; }
        adoptNinaMicrophoneStream(stream);
      };
      if (inputEvent) client.addListener(inputEvent, onInput);
      const replacement = Promise.resolve().then(() => client.changeAudioInputDevice(target.deviceId)).finally(() => {
        if (inputEvent) client.removeListener(inputEvent, onInput);
      });
      await withNinaDeadline(replacement, 8000);
      if (!current()) return;
      // INPUT_AUDIO_STREAM_STARTED adopts and watches the SDK's new capture.
      // Never stop that replacement when this asynchronous switch completes.
      if (ninaMicrophoneStream === previousStream) {
        previousStream?.getTracks().forEach(track => track.stop());
        ninaMicrophoneStream = null;
      }
      savePreferredMicrophone(target.deviceId);
      renderMicrophones(microphones, target.deviceId);
      ninaMicrophoneStatus.textContent = "MICROPHONE READY";
    } catch (error) {
      if (!current()) return;
      logDevelopmentError("Microphone switch failed.", error);
      await stopNinaSession();
      if (ninaOverlay.classList.contains("is-open")) showNinaFailure("Could not switch microphones. Connect a microphone, then try again.");
    }
  })();
  ninaMicrophoneSwitch = task;
  try { await task; } finally { if (ninaMicrophoneSwitch === task) ninaMicrophoneSwitch = null; }
}

async function handleNinaMicrophoneInterruption(stream) {
  if (stream !== ninaMicrophoneStream) return;
  if (ninaClient && !ninaConnecting) {
    await switchLiveNinaMicrophone();
  } else if (ninaClient || ninaConnecting) {
    await stopNinaSession();
    if (ninaOverlay.classList.contains("is-open")) showNinaFailure("The microphone disconnected while connecting. Try again.");
  } else {
    stopNinaMicrophone();
    ninaMicrophoneStatus.textContent = "MICROPHONE DISCONNECTED";
  }
}

function microphoneConstraints(deviceId = "") {
  const supported = navigator.mediaDevices.getSupportedConstraints?.() || {};
  return speechConstraints(deviceId, supported);
}

async function listMicrophones() {
  const devices = await navigator.mediaDevices.enumerateDevices();
  return devices.filter(device => device.kind === "audioinput");
}

function renderMicrophones(microphones, preferredId = "") {
  ninaMicrophoneSelect.replaceChildren();
  microphones.forEach((microphone, index) => {
    const option = document.createElement("option");
    option.value = microphone.deviceId;
    option.textContent = microphone.label || `Microphone ${index + 1}`;
    ninaMicrophoneSelect.appendChild(option);
  });
  const savedExists = microphones.some(microphone => microphone.deviceId === preferredId);
  if (savedExists) ninaMicrophoneSelect.value = preferredId;
  else {
    savePreferredMicrophone("");
    ninaMicrophoneSelect.selectedIndex = 0;
  }
  updateNinaMicrophoneName();
  return savedExists ? preferredId : (ninaMicrophoneSelect.value || "");
}

function updateNinaMicrophoneName() {
  if (!ninaMicrophoneName) return;
  ninaMicrophoneName.textContent = ninaMicrophoneSelect.selectedOptions[0]?.textContent?.trim() || "SYSTEM DEFAULT";
}

function collapseNinaMicrophonePicker() {
  if (!ninaMicrophonePicker || !ninaMicrophoneToggle) return;
  ninaMicrophonePicker.hidden = true;
  ninaMicrophoneToggle.setAttribute("aria-expanded", "false");
}

function adoptNinaMicrophoneStream(stream) {
  const track = stream.getAudioTracks()[0];
  // The SDK preserves the user's mute setting by disabling a live replacement
  // track before announcing it. Disabled capture is not a disconnected device.
  if (!track || track.readyState !== "live") {
    stream.getTracks().forEach(item => item.stop());
    throw new Error("No active microphone was returned");
  }
  if (stream === ninaMicrophoneStream) return stream;
  ninaMicrophoneCleanup();
  ninaMicrophoneStream?.getTracks().forEach(item => item.stop());
  ninaMicrophoneStream = stream;
  ninaMicrophoneStatus.textContent = "MICROPHONE READY";
  // SDK-created replacement capture uses its own defaults. Reapply the same
  // optional processing preferences without reopening or delaying the stream.
  const preferences = microphoneConstraints().audio;
  if (track.applyConstraints && preferences && typeof preferences === "object") {
    Promise.resolve().then(() => track.applyConstraints(preferences)).catch(error => {
      logDevelopmentError("Microphone processing preferences unavailable.", error);
    });
  }
  let muteTimer = null;
  const ended = () => void handleNinaMicrophoneInterruption(stream);
  const muted = () => {
    clearTimeout(muteTimer);
    muteTimer = setTimeout(() => { if (track.muted) ended(); }, 5000);
  };
  const unmuted = () => { clearTimeout(muteTimer); muteTimer = null; };
  track.addEventListener?.("ended", ended);
  track.addEventListener?.("mute", muted);
  track.addEventListener?.("unmute", unmuted);
  ninaMicrophoneCleanup = () => {
    clearTimeout(muteTimer);
    track.removeEventListener?.("ended", ended);
    track.removeEventListener?.("mute", muted);
    track.removeEventListener?.("unmute", unmuted);
  };
  if (track.muted) muted();
  return stream;
}

async function acquireNinaMicrophone(deviceId = "") {
  const sequence = ++ninaMicrophoneSequence;
  let stream;
  try {
    stream = await openSpeechMicrophone(navigator.mediaDevices, deviceId, () => sequence === ninaMicrophoneSequence);
  } catch (error) {
    if (sequence !== ninaMicrophoneSequence) {
      throw Object.assign(new Error("Microphone request cancelled"), { name: "AbortError" });
    }
    throw error;
  }
  if (sequence !== ninaMicrophoneSequence) {
    stream.getTracks().forEach(track => track.stop());
    throw Object.assign(new Error("Microphone request cancelled"), { name: "AbortError" });
  }
  if (stream.getAudioTracks()[0]?.enabled === false) {
    stream.getTracks().forEach(track => track.stop());
    throw new Error("No active microphone was returned");
  }
  return adoptNinaMicrophoneStream(stream);
}

async function setupNinaMicrophones() {
  if (ninaMicrophoneSetupPromise) return ninaMicrophoneSetupPromise;
  ninaMicrophoneSetupPromise = (async () => {
    const attempt = ninaAttempt;
    let sequence = ninaMicrophoneSequence;
    ninaMicrophoneSelect.disabled = true;
    ninaMicrophoneStatus.textContent = "";
    startNina.disabled = true;
    try {
      if (!navigator.mediaDevices?.getUserMedia || !navigator.mediaDevices?.enumerateDevices) {
        ninaMicrophoneSelect.replaceChildren(new Option("System default microphone", ""));
        updateNinaMicrophoneName();
        ninaMicrophoneStatus.textContent = "DEFAULT MICROPHONE";
        startNina.disabled = false;
        return;
      }
      const savedId = readPreferredMicrophone();
      const capture = acquireNinaMicrophone(savedId);
      sequence = ninaMicrophoneSequence;
      await withNinaDeadline(capture, 15000);
      const microphones = await withNinaDeadline(listMicrophones());
      if (attempt !== ninaAttempt || sequence !== ninaMicrophoneSequence) return;
      if (!microphones.length) {
        stopNinaMicrophone();
        ninaMicrophoneSelect.replaceChildren(new Option("No microphone detected", ""));
        updateNinaMicrophoneName();
        ninaMicrophoneStatus.textContent = "NO MICROPHONE DETECTED";
        startNina.disabled = true;
        return;
      }
      renderMicrophones(microphones, savedId);
      startNina.disabled = false;
    } catch (error) {
      // Closing or starting another capture invalidates this setup attempt.
      // Its late permission result must not stop a newer call's microphone.
      if (attempt !== ninaAttempt || sequence !== ninaMicrophoneSequence || error?.name === "AbortError") return;
      stopNinaMicrophone();
      logDevelopmentError("Microphone setup failed.", error);
      ninaMicrophoneSelect.replaceChildren(new Option(microphoneFailure(error), ""));
      updateNinaMicrophoneName();
      ninaMicrophoneStatus.textContent = microphoneFailure(error);
      startNina.disabled = false;
    } finally {
      ninaMicrophoneSelect.disabled = false;
      ninaMicrophoneSetupPromise = null;
    }
  })();
  return ninaMicrophoneSetupPromise;
}

async function refreshNinaMicrophones() {
  if (!ninaOverlay.classList.contains("is-open") || !navigator.mediaDevices?.enumerateDevices) return;
  const attempt = ninaAttempt, sequence = ninaMicrophoneSequence;
  try {
    const selectedId = ninaMicrophoneSelect.value || readPreferredMicrophone();
    const microphones = await listMicrophones();
    if (attempt !== ninaAttempt || sequence !== ninaMicrophoneSequence || !ninaOverlay.classList.contains("is-open")) return;
    if (!microphones.length) {
      if (ninaMicrophoneSwitch) return;
      if (ninaClient || ninaConnecting) {
        await stopNinaSession();
        if (ninaOverlay.classList.contains("is-open")) showNinaFailure("No microphone is connected. Reconnect your microphone and try again.");
      } else stopNinaMicrophone();
      ninaMicrophoneSelect.replaceChildren(new Option("No microphone detected", ""));
      updateNinaMicrophoneName();
      ninaMicrophoneStatus.textContent = "NO MICROPHONE DETECTED";
      startNina.disabled = true;
      return;
    }
    const selectedStillExists = !selectedId || microphones.some(device => device.deviceId === selectedId);
    renderMicrophones(microphones, selectedId);
    const hasLiveInput = ninaMicrophoneStream?.getAudioTracks().some(track => track.readyState === "live");
    if (!selectedStillExists || (ninaClient && !hasLiveInput)) {
      savePreferredMicrophone("");
      ninaMicrophoneStatus.textContent = "SELECTED MICROPHONE UNAVAILABLE";
      if (ninaClient) {
        await switchLiveNinaMicrophone();
        return;
      }
      await acquireNinaMicrophone();
    }
    startNina.disabled = false;
  } catch (error) {
    logDevelopmentError("Unable to refresh microphones.", error);
  }
}

function showNinaConnecting() {
  document.body.classList.add("nina-connecting-mode");
  document.body.classList.remove("nina-call-visible", "nina-scrim-visible", "nina-scrim-action");
  ninaStatus.textContent = "CONNECTING TO NINA";
  startNina.disabled = true;
  startNina.textContent = "CONNECTING TO NINA";
  ninaPrimaryAction = "connect";
}

function showNinaFailure(message = "Please check microphone access and try again.") {
  document.body.classList.remove("nina-connecting-mode", "nina-conversation-live");
  document.body.classList.add("nina-scrim-visible", "nina-scrim-action");
  setNinaScrim("CONNECTION FAILED", "", message, "TRY AGAIN");
  const intro = ninaOverlay.querySelector(".nina-intro-subtitle");
  if (intro) intro.textContent = message;
  ninaStatus.textContent = "CONNECTION FAILED";
  startNina.disabled = false;
  startNina.textContent = "TRY AGAIN";
  ninaPrimaryAction = "connect";
  ninaScrimAction = "connect";
}

function showNinaCannotHear() {
  document.body.classList.remove("nina-connecting-mode", "nina-conversation-live", "nina-call-visible");
  document.body.classList.add("nina-scrim-visible", "nina-scrim-action");
  setNinaScrim("WE CAN'T HEAR YOU", "", "Check your microphone and try again.", "TRY AGAIN");
  ninaStatus.textContent = "MICROPHONE CHECK";
  startNina.disabled = false;
  startNina.textContent = "TRY AGAIN";
  ninaPrimaryAction = "connect";
  ninaScrimAction = "connect";
}

function showNoSignalCredits() {
  document.body.classList.remove("nina-connecting-mode", "nina-conversation-live");
  document.body.classList.remove("nina-scrim-visible", "nina-scrim-action");
  if (ninaEligibilityStatus) ninaEligibilityStatus.textContent = "0 CREDITS · 0 MIN";
  ninaStatus.textContent = "SIGNAL STANDBY";
  startNina.disabled = false;
  startNina.textContent = "GET SIGNAL CREDITS";
  ninaPrimaryAction = "credits";
  if (ninaReferralEntry) ninaReferralEntry.hidden = !ninaClerk?.isSignedIn;
  if (ninaMicrophone) ninaMicrophone.hidden = true;
  collapseNinaMicrophonePicker();
  ninaScrimAction = "credits";
}

async function openNinaReferralPanel() {
  if (!ninaReferralPanel) return;
  const clerk = ninaClerk || await initializeNinaAuth();
  if (!clerk?.isSignedIn) return;
  ninaReferralCode.textContent = "Loading…";
  ninaReferralCopy.disabled = true;
  ninaReferralStatus.textContent = "";
  ninaReferralPanel.hidden = false;
  ninaReferralClose.focus({ preventScroll: true });
  if (!ninaReferralCodeValue || !ninaReferralLink) await loadAccountDisplayName(clerk);
  ninaReferralCode.textContent = ninaReferralCodeValue || "Unavailable";
  ninaReferralCopy.disabled = !ninaReferralLink;
}

function closeNinaReferralPanel(returnFocus = false) {
  if (!ninaReferralPanel || ninaReferralPanel.hidden) return;
  ninaReferralPanel.hidden = true;
  if (returnFocus) ninaReferralEntry?.focus({ preventScroll: true });
}

async function copyNinaReferralLink() {
  if (!ninaReferralLink) return;
  try {
    await navigator.clipboard.writeText(ninaReferralLink);
    ninaReferralStatus.textContent = "INVITE LINK COPIED";
  } catch {
    ninaReferralStatus.textContent = "COPY UNAVAILABLE";
  }
}

function showSignalEnded() {
  document.body.classList.remove("nina-connecting-mode", "nina-conversation-live", "nina-call-visible");
  document.body.classList.add("nina-scrim-visible", "nina-scrim-action");
  setNinaScrim("THE SIGNAL ENDED", "", "Your history with Nina remains.", "GET MORE SIGNAL CREDITS");
  if (ninaPostSignalActions) ninaPostSignalActions.hidden = false;
  if (ninaPostSignalReturn) ninaPostSignalReturn.tabIndex = 0;
  document.body.classList.add("nina-post-signal-visible");
  ninaScrim?.setAttribute("aria-hidden", "false");
  ninaStatus.textContent = "SIGNAL ENDED";
  ninaScrimAction = "credits";
  requestAnimationFrame(() => ninaScrimButton.focus({ preventScroll: true }));
}

function markNinaOnline() {
  ninaTrialPromotion.connected(ninaClerk?.isSignedIn ? ninaClerk.user : null);
  if (!ninaOverlay.classList.contains("is-open")) return;
  ninaConnecting = false;
  ninaStatus.textContent = "NINA ONLINE";
  document.body.classList.add("nina-call-visible", "nina-conversation-live");
  document.body.classList.remove("nina-connecting-mode", "nina-scrim-visible", "nina-scrim-action");
  ninaScrim?.setAttribute("aria-hidden", "true");
  if (!ninaTalkToNinaTracked && typeof window.fbq === "function") {
    ninaTalkToNinaTracked = true;
    trackNinaFunnelEvent("TalkToNina");
  }
  void startNinaAnalyticsSession();
}

function clearNinaAnalyticsHeartbeat() {
  if (ninaAnalyticsHeartbeatTimer) clearInterval(ninaAnalyticsHeartbeatTimer);
  ninaAnalyticsHeartbeatTimer = null;
}

function ninaAnalyticsRequest(path, body, keepalive = false, headers = ninaAnalyticsHeaders) {
  return fetch(`${ANAM_SESSION_TOKEN_ENDPOINT.replace(/\/session-token$/, "")}${path}`, {
    method: "POST",
    headers: headers || { "Content-Type": "application/json" },
    body: JSON.stringify({ visitorId: ninaVisitorId, ...body }),
    keepalive
  });
}

async function startNinaAnalyticsSession() {
  if (!ninaAnalyticsEntryId || ninaAnalyticsSessionId) return ninaAnalyticsSessionId;
  if (ninaAnalyticsStartPromise) return ninaAnalyticsStartPromise;
  const entryId = ninaAnalyticsEntryId;
  const conversationId = ninaServerConversationId || null;
  ninaAnalyticsStartPromise = (async () => {
    try {
      const headers = await authenticationHeaders();
      if (entryId !== ninaAnalyticsEntryId) return "";
      ninaAnalyticsHeaders = headers;
      const response = await ninaAnalyticsRequest("/api/nina/analytics/start", { clientEntryId: entryId, conversationId });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || typeof data.sessionId !== "string") return "";
      if (entryId !== ninaAnalyticsEntryId) return data.sessionId; // The pending end owns this response.
      ninaAnalyticsSessionId = data.sessionId;
      clearNinaAnalyticsHeartbeat();
      ninaAnalyticsHeartbeatTimer = setInterval(() => {
        if (!ninaAnalyticsSessionId || entryId !== ninaAnalyticsEntryId) return;
        const sessionId = ninaAnalyticsSessionId;
        void (async () => {
          // Clerk credentials can expire during a call. Keep the cached copy
          // fresh for the final keepalive request as well as each heartbeat.
          const headers = await authenticationHeaders();
          if (entryId !== ninaAnalyticsEntryId || sessionId !== ninaAnalyticsSessionId) return;
          ninaAnalyticsHeaders = headers;
          const response = await ninaAnalyticsRequest("/api/nina/analytics/heartbeat", {
            sessionId, clientEntryId: entryId
          });
          if (!response.ok) throw new Error(`Analytics heartbeat returned ${response.status}.`);
        })().catch(error => logDevelopmentError("Nina analytics heartbeat unavailable.", error));
      }, NINA_ANALYTICS_HEARTBEAT_MS);
      return ninaAnalyticsSessionId;
    } catch (error) {
      logDevelopmentError("Nina analytics session unavailable.", error);
      return "";
    }
  })().finally(() => { if (entryId === ninaAnalyticsEntryId) ninaAnalyticsStartPromise = null; });
  return ninaAnalyticsStartPromise;
}

function endNinaAnalyticsSession(reason = "ended") {
  clearNinaAnalyticsHeartbeat();
  const idOrPendingStart = ninaAnalyticsSessionId || ninaAnalyticsStartPromise;
  const clientEntryId = ninaAnalyticsEntryId;
  const headers = ninaAnalyticsHeaders;
  ninaAnalyticsSessionId = "";
  ninaAnalyticsEntryId = "";
  ninaAnalyticsStartPromise = null;
  if (!idOrPendingStart || !clientEntryId) return Promise.resolve(null);
  return Promise.resolve(idOrPendingStart).then(sessionId => sessionId
    ? ninaAnalyticsRequest("/api/nina/analytics/end", { sessionId, clientEntryId, reason }, true, headers) : null)
    .catch(error => logDevelopmentError("Nina analytics end unavailable.", error));
}

function clearNinaUsageTimer() {
  if (ninaUsageTimer) clearTimeout(ninaUsageTimer);
  ninaUsageTimer = null;
}

function clearNinaTrialGraceTimer() {
  if (ninaTrialGraceTimer) clearTimeout(ninaTrialGraceTimer);
  ninaTrialGraceTimer = null;
}

function clearNinaWebSession() {
  clearInterval(ninaWebQualityTimer);
  ninaWebQualityTimer = null;
  ninaWebAudio?.dispose();
  ninaWebAudio = null;
  ninaWebProgress = null;
  ninaWebQualityPending = false;
  ninaWebQualityDone = false;
}

function setupNinaWebSession(attempt, client) {
  if (!NINA_WEB_FLOW || ninaOwnerBypass) return;
  clearNinaWebSession();
  ninaWebProgress = createConversationProgress();
  const current = () => attempt === ninaAttempt && client === ninaClient && ninaOverlay.classList.contains("is-open");
  ninaWebAudio = createAudioCheck({
    stage: ninaWindow.querySelector(".nina-stage"), video: ninaVideo, isCurrent: current,
    onProblem: async () => {
      ninaWebProgress?.fail();
      await stopNinaSession("audio_help");
      if (ninaOverlay.classList.contains("is-open")) showNinaFailure("The call has stopped. Check media volume, Bluetooth output and microphone access. Then try again. Unused credits remain in your account.");
    }
  });
  ninaWebQualityTimer = setInterval(() => void reportNinaQualifiedConversation(attempt, client), 10000);
}

async function reportNinaQualifiedConversation(attempt, client) {
  if (!NINA_WEB_FLOW || ninaOwnerBypass || ninaWebQualityPending || ninaWebQualityDone ||
      attempt !== ninaAttempt || client !== ninaClient || !ninaUsageActive || !ninaClerk?.isSignedIn) return;
  const playing = !ninaVideo.paused && !ninaVideo.muted && ninaVideo.readyState >= 2 && ninaVideo.volume > 0;
  if (!ninaWebProgress?.qualifies(ninaWebAudio?.confirmed(), document.visibilityState === "visible", playing)) return;
  const conversationId = ninaServerConversationId;
  const usageSessionId = ninaUsageSessionId;
  ninaWebQualityPending = true;
  try {
    await ninaMemorySyncPromise.catch(() => null);
    if (attempt !== ninaAttempt || client !== ninaClient) return;
    const response = await fetch(`${ANAM_SESSION_TOKEN_ENDPOINT.replace(/\/session-token$/, "")}/api/nina/web/qualified`, {
      method: "POST", headers: await authenticationHeaders(),
      body: JSON.stringify({ conversationId, usageSessionId, audioConfirmed: true,
        eventSourceUrl: `${location.origin}${location.pathname}`,
        marketingAllowed: typeof window.fbq === "function" && !ninaMetaTestEnabled(),
        fbp: readNinaMetaCookie("_fbp"), fbc: readNinaMetaCookie("_fbc") })
    });
    const data = await response.json().catch(() => ({}));
    if (attempt !== ninaAttempt || client !== ninaClient || !response.ok) return;
    if (data.qualified && data.eventId) {
      const key = `nina_qualified_pixel_v1:${ninaClerk.user.id}`;
      if (data.emitPixel && typeof window.fbq === "function" && !ninaMetaTestEnabled()) {
        let sent = false;
        try { sent = localStorage.getItem(key) === data.eventId; } catch { /* Optional dedup cache. */ }
        if (!sent) {
          window.fbq("trackCustom", "NinaQualifiedConversation", {}, { eventID: data.eventId });
          try { localStorage.setItem(key, data.eventId); } catch { /* Server event ID remains stable. */ }
        }
      }
      ninaWebQualityDone = data.metaSent || !data.marketingAllowed;
    } else if (data.excluded) ninaWebQualityDone = true;
  } catch (error) { logDevelopmentError("Qualified conversation measurement unavailable.", error); }
  finally { if (attempt === ninaAttempt) ninaWebQualityPending = false; }
}

function beginNinaTrialGrace(attempt, client) {
  if (attempt !== ninaAttempt || client !== ninaClient || !ninaTrialActivationPending) return Promise.resolve(false);
  markNinaOnline();
  if (NINA_WEB_FLOW) ninaWebAudio?.show(true);
  if (!ninaTrialGraceReadyPromise) {
    ninaTrialGraceReadyPromise = requestNinaUsage("ready").then(result => {
      const pending = result.trialActivationPending === true;
      if (!pending || attempt !== ninaAttempt || client !== ninaClient) return pending;
      const serverSeconds = Number.isSafeInteger(result.graceSeconds) ? Math.max(0, result.graceSeconds) : Math.floor(NINA_SIGNUP_TRIAL_GRACE_MS / 1000);
      const recoverySeconds = Number.isSafeInteger(result.recoverySeconds) ? Math.max(0, result.recoverySeconds) : 0;
      if (!ninaTrialGraceTimer) {
        ninaTrialGraceTimer = setTimeout(async () => {
          if (attempt !== ninaAttempt || client !== ninaClient || !ninaTrialActivationPending || ninaUsageActive) return;
          // A captured utterance may be awaiting its server acknowledgment.
          // The activation request has its own deadline and must finish first.
          if (ninaUsageActivationPromise) return;
          ninaTrialActivationPending = false;
          await stopNinaSession();
          if (ninaOverlay.classList.contains("is-open")) {
            if (NINA_WEB_FLOW) showNinaFailure("Trial setup could not finish. Check your microphone and try again. No trial credits were used by this attempt.");
            else showNinaCannotHear();
          }
        }, (serverSeconds || recoverySeconds) * 1000);
      }
      return pending;
    }).catch(async error => {
      logDevelopmentError("Unable to start signup-trial grace period.", error);
      if (attempt !== ninaAttempt || client !== ninaClient) return false;
      ninaTrialActivationPending = false;
      await stopNinaSession();
      if (ninaOverlay.classList.contains("is-open")) showNinaFailure("Live time verification is unavailable. Please try again.");
      return false;
    });
  }
  return ninaTrialGraceReadyPromise;
}

function clearNinaUsageWarning() {
  if (ninaUsageWarningTimer) clearTimeout(ninaUsageWarningTimer);
  ninaUsageWarningTimer = null;
  document.body.classList.remove("nina-time-warning-visible");
  ninaTimeWarning?.setAttribute("aria-hidden", "true");
}

function showNinaUsageWarning() {
  if (ninaUsageWarningShown || !ninaUsageActive || !ninaUsageSessionId || !ninaOverlay.classList.contains("is-open")) return;
  ninaUsageWarningShown = true;
  document.body.classList.add("nina-time-warning-visible");
  ninaTimeWarning?.setAttribute("aria-hidden", "false");
}

function scheduleNinaUsageWarning() {
  clearNinaUsageWarning();
  if (ninaUsageWarningShown || !ninaUsageActive || !ninaUsageSessionId || !Number.isSafeInteger(ninaUsageRemainingSeconds)) return;
  if (ninaUsageRemainingSeconds <= 30) {
    if (ninaUsageRemainingSeconds > 0) showNinaUsageWarning();
    return;
  }
  ninaUsageWarningTimer = setTimeout(showNinaUsageWarning, (ninaUsageRemainingSeconds - 30) * 1000);
}

async function withNinaDeadline(promise, milliseconds = 8000) {
  let timer;
  try {
    return await Promise.race([promise, new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error("Nina request timed out")), milliseconds);
    })]);
  } finally { clearTimeout(timer); }
}

async function requestNinaUsage(action, keepalive = false) {
  const sessionId = ninaUsageSessionId;
  if (!sessionId) return { bypass: true, status: action === "end" ? "ended" : "active" };
  const response = await fetch(`${ANAM_SESSION_TOKEN_ENDPOINT.replace(/\/session-token$/, "")}/api/nina/live/${action}`, {
    method: "POST",
    headers: await withNinaDeadline(authenticationHeaders()),
    body: JSON.stringify({ sessionId }),
    signal: AbortSignal.timeout(8000),
    keepalive
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(typeof data.error === "string" ? data.error : "Live Nina time unavailable");
    error.code = typeof data.code === "string" ? data.code : "usage_unavailable";
    error.status = response.status;
    throw error;
  }
  return data;
}

function scheduleNinaUsageSettlement() {
  clearNinaUsageTimer();
  syncNinaLiveCountdown();
  if (!ninaUsageActive || !ninaUsageSessionId) return;
  if (!Number.isSafeInteger(ninaUsageSettlementSeconds) || ninaUsageSettlementSeconds < 1) return;
  scheduleNinaUsageWarning();
  const delaySeconds = Math.max(1, Math.min(ninaUsageSettlementSeconds, Number.isSafeInteger(ninaUsageRemainingSeconds) ? ninaUsageRemainingSeconds : ninaUsageSettlementSeconds));
  ninaUsageTimer = setTimeout(() => void settleNinaUsage(false), delaySeconds * 1000);
}

async function activateNinaUsage(attempt, client) {
  if (attempt !== ninaAttempt || client !== ninaClient) return false;
  if (!ninaVideoReady) return false;
  // Completed user speech starts the trial. Output-audio help is never an activation gate.
  if (NINA_WEB_FLOW && ninaTrialActivationPending && !ninaWebProgress?.hasSpeech()) return false;
  if (ninaTrialActivationPending) {
    const gracePending = await beginNinaTrialGrace(attempt, client);
    if (attempt !== ninaAttempt || client !== ninaClient) return false;
    if (!gracePending) ninaTrialActivationPending = false;
  }
  if (!ninaUsageSessionId) {
    markNinaOnline();
    return true;
  }
  if (ninaUsageActive) return true;
  if (!ninaUsageActivationPromise) {
    ninaUsageActivationPromise = requestNinaUsage("activate").then(result => {
      if (attempt !== ninaAttempt || client !== ninaClient) return false;
      if (result.status !== "active") throw new Error("Live session did not activate");
      ninaUsageActive = true;
      ninaTrialActivationPending = false;
      clearNinaTrialGraceTimer();
      ninaUsageSettlementFailures = 0;
      ninaUsageRemainingSeconds = Number.isSafeInteger(result.remainingSeconds) ? result.remainingSeconds : null;
      ninaUsageSettlementSeconds = Number.isSafeInteger(result.settlementSeconds) ? result.settlementSeconds : ninaUsageSettlementSeconds;
      markNinaOnline();
      if (NINA_WEB_FLOW) ninaWebAudio?.active();
      scheduleNinaUsageSettlement();
      return true;
    }).finally(() => { ninaUsageActivationPromise = null; });
  }
  return ninaUsageActivationPromise;
}

async function settleNinaUsage(end = false, keepalive = false) {
  if (!ninaUsageSessionId || ninaUsageEnding) return null;
  const sessionId = ninaUsageSessionId;
  if (end) ninaUsageEnding = true;
  clearNinaUsageTimer();
  clearNinaTrialGraceTimer();
  try {
    const result = await requestNinaUsage(end ? "end" : "settle", keepalive);
    if (sessionId !== ninaUsageSessionId) return result;
    ninaUsageSettlementFailures = 0;
    if (Number.isSafeInteger(result.balance)) {
      ninaCreditsBalance = result.balance;
      if (ninaSignalCredits) ninaSignalCredits.textContent = `${result.balance.toLocaleString()} credits`;
    }
    if (Number.isSafeInteger(result.remainingSeconds)) {
      ninaUsageRemainingSeconds = result.remainingSeconds;
      if (ninaLiveTime) ninaLiveTime.textContent = formatLiveTime(result.remainingSeconds);
    }
    writeSignalCreditSnapshot(ninaCreditsUserId, ninaCreditsBalance, ninaUsageRemainingSeconds);
    if (Number.isSafeInteger(result.settlementSeconds)) ninaUsageSettlementSeconds = result.settlementSeconds;
    if (result.status === "exhausted" && !end) {
      ninaUsageActive = false;
      ninaUsageSessionId = "";
      await stopNinaSession();
      showSignalEnded();
    } else if (!end && ["ended", "failed"].includes(result.status)) {
      ninaUsageActive = false;
      await stopNinaSession();
      if (ninaOverlay.classList.contains("is-open")) showNinaFailure("The connection expired. Try again to continue with your remaining credits.");
    } else if (!end) scheduleNinaUsageSettlement();
    return result;
  } catch (error) {
    logDevelopmentError("Live Nina settlement unavailable.", error);
    if (sessionId !== ninaUsageSessionId) return null;
    if (!end) {
      ninaUsageSettlementFailures += 1;
      if (ninaUsageSettlementFailures === 1) {
        ninaUsageTimer = setTimeout(() => void settleNinaUsage(false), 3000);
      } else {
        ninaUsageActive = false;
        await stopNinaSession();
        if (ninaOverlay.classList.contains("is-open")) showNinaFailure("Live time verification ended. Reconnect when your account is available.");
      }
    }
    return null;
  } finally {
    if (end) ninaUsageEnding = false;
  }
}

async function stopNinaSession(reason = "ended") {
  if (ninaStoppingPromise) return ninaStoppingPromise;
  ninaMicrophoneSwitch = null;
  ninaStoppingPromise = (async () => {
    if (NINA_WEB_FLOW) clearNinaWebSession();
    clearNinaLiveCountdown();
    void endNinaAnalyticsSession(reason);
    const serverConversationId = ninaServerConversationId;
    ninaServerConversationId = "";
    if (serverConversationId) {
      void queueOwnerMemoryRequest("/memory/conversations/end", { conversationId: serverConversationId }).catch(() => {});
    }
    ninaAttempt += 1;
    ninaConnecting = false;
    ninaTokenAbortController?.abort();
    ninaTokenAbortController = null;
    ninaLiveMedia?.dispose();
    ninaLiveMedia = null;
    ninaVideoReady = false;
    ninaDiagnostics?.stop(reason);
    ninaDiagnostics = null;
    ninaMemoryListenerCleanup?.();
    ninaMemoryListenerCleanup = null;
    ninaMemoryLoadedForSession = false;
    ninaSessionMessageKeys = new Set();
    clearNinaUsageTimer();
    clearNinaUsageWarning();
    clearNinaTrialGraceTimer();
    const client = ninaClient;
    ninaClient = null;
    ninaVideo.pause();
    ninaVideo.srcObject = null;
    stopNinaMicrophone();
    const mediaStopped = client
      ? withNinaDeadline(Promise.resolve().then(() => client.stopStreaming()), 3000).catch(error => logDevelopmentError("Unable to stop Nina cleanly.", error))
      : Promise.resolve();
    if (ninaUsageSessionId) await settleNinaUsage(true, true);
    ninaUsageSessionId = "";
    ninaUsageActive = false;
    ninaTrialActivationPending = false;
    ninaTrialGraceReadyPromise = null;
    ninaUsageRemainingSeconds = null;
    ninaUsageSettlementSeconds = null;
    ninaUsageActivationPromise = null;
    ninaUsageSettlementFailures = 0;
    await mediaStopped;
  })();
  try { await ninaStoppingPromise; }
  finally { ninaStoppingPromise = null; }
}

async function requestSessionToken(signal, history) {
  if (ANAM_SESSION_TOKEN_ENDPOINT.includes("REPLACE-WITH-WORKER")) throw new Error("Anam token endpoint is not configured.");
  const response = await fetch(ANAM_SESSION_TOKEN_ENDPOINT, {
    method: "POST",
    headers: await authenticationHeaders(),
    body: JSON.stringify({
      visitorId: ninaVisitorId,
      accountDisplayName: clerkAccountDisplayName(),
      ...(NINA_WEB_FLOW ? { webFlowVersion: 1 } : {}),
      recentMessages: history
    }),
    signal
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(typeof data.error === "string" ? data.error : `Token endpoint returned ${response.status}.`);
    error.code = typeof data.code === "string" ? data.code : "session_unavailable";
    error.status = response.status;
    throw error;
  }
  if (typeof data.sessionToken !== "string" || !data.sessionToken) throw new Error("Token endpoint did not return a session token.");
  return {
    sessionToken: data.sessionToken,
    dailyEngine: data.dailyEngine === true,
    conversationDiagnosticsEnabled: data.conversationDiagnosticsEnabled === true,
    conversationId: typeof data.conversationId === "string" ? data.conversationId : "",
    usageSessionId: typeof data.usageSessionId === "string" ? data.usageSessionId : "",
    creditBypass: data.creditBypass === true,
    balance: Number.isSafeInteger(data.balance) ? data.balance : null,
    remainingSeconds: Number.isSafeInteger(data.remainingSeconds) ? data.remainingSeconds : null,
    settlementSeconds: Number.isSafeInteger(data.settlementSeconds) ? data.settlementSeconds : null,
    trialActivationPending: data.trialActivationPending === true
  };
}

function bindAnamLifecycle(client, attempt) {
  ninaMemoryListenerCleanup?.();
  const stopMessageTracking = trackNinaMessageCompletion(client, attempt);
  const onConnectionEstablished = () => {
    if (attempt !== ninaAttempt || client !== ninaClient) return;
    ninaDiagnostics?.record('connection_opened');
  };
  const onVideoPlayStarted = () => {
    if (attempt !== ninaAttempt || client !== ninaClient) return;
    ninaVideoReady = true;
    ninaDiagnostics?.record('video_started');
    if (ninaTrialActivationPending) {
      beginNinaTrialGrace(attempt, client);
      if (!NINA_WEB_FLOW || !ninaWebProgress?.hasSpeech()) return;
    }
    void activateNinaUsage(attempt, client).catch(async error => {
      if (attempt !== ninaAttempt || client !== ninaClient) return;
      reportAppConnectionError("activation", error);
      await stopNinaSession();
      if (ninaOverlay.classList.contains("is-open")) {
        if (error?.code === "insufficient_credits") showNoSignalCredits();
        else showNinaFailure("Live time verification is unavailable. Please try again.");
      }
    });
  };
  const onHistoryUpdated = history => {
    const completedMessages = storeCompletedNinaMessages(history, client, attempt);
    if (NINA_WEB_FLOW) ninaWebProgress?.observe(completedMessages);
    if (!ninaTrialActivationPending || !completedMessages.some(message => message.role === "user")) return;
    void activateNinaUsage(attempt, client).catch(async error => {
      logDevelopmentError("Unable to activate Live Nina time after user speech.", error);
      reportAppConnectionError("activation", error);
      await stopNinaSession();
      if (ninaOverlay.classList.contains("is-open")) {
        if (error?.code === "trial_grace_expired") showNinaCannotHear();
        else showNinaFailure("Live time verification is unavailable. Please try again.");
      }
    });
  };
  const onInput = stream => {
    if (attempt !== ninaAttempt || client !== ninaClient) {
      stream?.getTracks?.().forEach(track => track.stop());
      return;
    }
    adoptNinaMicrophoneStream(stream);
  };
  const onClosed = (reason, details) => {
    if (attempt !== ninaAttempt || client !== ninaClient) return;
    ninaDiagnostics?.record('connection_closed', { reason: String(reason || ''), errorMessage: typeof details === 'string' ? details : '' });
    void endNinaAnalyticsSession("disconnected");
  };
  if (AnamEvent?.CONNECTION_ESTABLISHED) client.addListener(AnamEvent.CONNECTION_ESTABLISHED, onConnectionEstablished);
  if (AnamEvent?.VIDEO_PLAY_STARTED) client.addListener(AnamEvent.VIDEO_PLAY_STARTED, onVideoPlayStarted);
  if (AnamEvent?.CONNECTION_CLOSED) client.addListener(AnamEvent.CONNECTION_CLOSED, onClosed);
  if (AnamEvent?.MESSAGE_HISTORY_UPDATED) client.addListener(AnamEvent.MESSAGE_HISTORY_UPDATED, onHistoryUpdated);
  if (AnamEvent?.INPUT_AUDIO_STREAM_STARTED) client.addListener(AnamEvent.INPUT_AUDIO_STREAM_STARTED, onInput);
  ninaMemoryListenerCleanup = () => {
    stopMessageTracking();
    if (AnamEvent?.CONNECTION_ESTABLISHED) client.removeListener(AnamEvent.CONNECTION_ESTABLISHED, onConnectionEstablished);
    if (AnamEvent?.VIDEO_PLAY_STARTED) client.removeListener(AnamEvent.VIDEO_PLAY_STARTED, onVideoPlayStarted);
    if (AnamEvent?.CONNECTION_CLOSED) client.removeListener(AnamEvent.CONNECTION_CLOSED, onClosed);
    if (AnamEvent?.MESSAGE_HISTORY_UPDATED) client.removeListener(AnamEvent.MESSAGE_HISTORY_UPDATED, onHistoryUpdated);
    if (AnamEvent?.INPUT_AUDIO_STREAM_STARTED) client.removeListener(AnamEvent.INPUT_AUDIO_STREAM_STARTED, onInput);
  };
}

function reportAppConnectionError(phase, error) {
  ninaDiagnostics?.record('media_failure', { phase, reason: String(error?.code || error?.name || 'unknown'), errorMessage: String(error?.message || '') });
  if (window.location.pathname !== "/nina-app.html") return;
  try { window.__PV_NINA_REPORT_CONNECTION_ERROR__?.(phase, error); }
  catch { /* Diagnostics cannot alter cleanup or authorization. */ }
}

async function connectNina() {
  if (ninaStoppingPromise) await ninaStoppingPromise;
  if (ninaConnecting || ninaClient || !ninaOverlay.classList.contains("is-open")) return;
  ninaConnecting = true; // Guards duplicate eligibility and connection requests.
  const opening = ninaAttempt;
  const clerk = await initializeNinaAuth();
  if (opening !== ninaAttempt) return;
  const signedIn = Boolean(clerk?.isSignedIn && clerk?.session);
  if (!signedIn && !ninaPrivateAccessVerified) {
    ninaConnecting = false;
    if (clerk) showNinaSignInRequired();
    else showNinaEligibilityError("Unable to reach sign-in. Try again.");
    return;
  }
  if (signedIn) {
    const result = await checkNinaAccess(clerk);
    if (opening !== ninaAttempt || !ninaOverlay.classList.contains("is-open")) return;
    if (result.state !== "ready" && result.state !== "owner") {
      ninaConnecting = false;
      showNinaAccessResult(result);
      return;
    }
  }
  const attempt = ++ninaAttempt;
  ninaTalkToNinaTracked = false;
  ninaAnalyticsEntryId = crypto.randomUUID();
  ninaAnalyticsSessionId = "";
  ninaAnalyticsHeaders = null;
  showNinaConnecting();
  let connectionPhase = "microphone";
  try {
    if (!ninaMicrophoneStream?.getAudioTracks().some(track => track.readyState === "live")) {
      await withNinaDeadline(acquireNinaMicrophone(ninaMicrophoneSelect.value), 15000);
    }
    if (attempt !== ninaAttempt || !ninaOverlay.classList.contains("is-open")) return;
    connectionPhase = "memory";
    const restoredHistory = readNinaMemory();
    ninaMemoryLoadedForSession = restoredHistory.length > 0;
    setNinaMemoryIndicator(ninaMemoryLoadedForSession ? "loaded" : "empty");
    ninaTokenAbortController = new AbortController();
    connectionPhase = "session";
    const session = await requestSessionToken(ninaTokenAbortController.signal, restoredHistory);
    ninaTokenAbortController = null;
    if (attempt !== ninaAttempt || !ninaOverlay.classList.contains("is-open")) return;
    ninaServerConversationId = session.conversationId;
    ninaUsageSessionId = session.usageSessionId;
    ninaTrialActivationPending = session.trialActivationPending;
    ninaUsageWarningShown = false;
    ninaUsageRemainingSeconds = session.remainingSeconds;
    ninaUsageSettlementSeconds = session.settlementSeconds;
    connectionPhase = "avatar";
    const client = session.dailyEngine
      ? createClient(session.sessionToken, {
          api: { baseUrl: new URL("/api/nina/daily-engine/" + encodeURIComponent(session.usageSessionId), ANAM_SESSION_TOKEN_ENDPOINT).href }
        })
      : createClient(session.sessionToken);
    ninaClient = client;
    ninaVideoReady = false;
    setupNinaWebSession(attempt, client);
    bindAnamLifecycle(client, attempt);
    if(session.conversationDiagnosticsEnabled&&session.conversationId) {
      try { ninaDiagnostics=attachConversationDiagnostics({client,events:AnamEvent,conversationId:session.conversationId,
        stream:ninaMicrophoneStream,active:()=>attempt===ninaAttempt&&client===ninaClient,
        send:body=>queueOwnerMemoryRequest('/api/nina/conversation-events',body)}); } catch { /* Optional diagnostics never block audio. */ }
    }
    const current = () => attempt === ninaAttempt && client === ninaClient;
    const media = watchNinaLiveMedia({ client, events: AnamEvent, video: ninaVideo, isCurrent: current,
      record: (kind, data) => {
        if (kind === 'connection_closed') ninaDiagnostics?.record('connection_closed', { reason: data.reason });
      },
      onFailure: async error => {
        if (!current()) return;
        const durationLimit = error?.code === 'connection_closed' && /max duration|duration limit/i.test(String(error?.message || ''));
        reportAppConnectionError('playback', error);
        await stopNinaSession(durationLimit ? "provider_duration_limit" : "playback_failed");
        if (ninaOverlay.classList.contains("is-open")) {
          showNinaFailure(durationLimit
            ? "This transmission reached the provider session maximum. Try again to continue with your remaining Signal Credits."
            : "The video connection stopped. Try again to continue with your remaining credits.");
        }
      }
    });
    ninaLiveMedia = media;
    const startup = streamNinaVideoForAttempt(client, "nina-anam-video", ninaMicrophoneStream,
      () => current() && ninaOverlay.classList.contains("is-open"));
    await Promise.all([startup, media.ready]);
    if (attempt !== ninaAttempt || client !== ninaClient || !ninaOverlay.classList.contains("is-open")) {
      await client.stopStreaming();
      return;
    }
    if (ninaTrialActivationPending) beginNinaTrialGrace(attempt, client);
    else { connectionPhase = "activation"; await activateNinaUsage(attempt, client); if (NINA_WEB_FLOW) ninaWebAudio?.show(false); }
  } catch (error) {
    if (attempt !== ninaAttempt || error?.name === "AbortError") return;
    logDevelopmentError("Nina connection failed.", error);
    reportAppConnectionError(connectionPhase, error);
    await stopNinaSession();
    if (ninaOverlay.classList.contains("is-open")) {
      if (error?.code === "insufficient_credits") showNoSignalCredits();
      else if (error?.code === "email_verification_required") showNinaFailure("Confirm your email to open the signal.");
      else if (error?.code === "sign_in_required") showNinaSignInRequired();
      else if (connectionPhase === "microphone") {
        ninaMicrophoneStatus.textContent = microphoneFailure(error);
        showNinaFailure(microphoneFailure(error));
      } else showNinaFailure("Nina could not connect. Please try again.");
    }
  } finally {
    if (attempt === ninaAttempt) ninaConnecting = false;
  }
}

function closeNinaAccountPanel(returnFocus = false) {
  if (!ninaAccountPanel || !ninaAccountToggle) return;
  ninaAccountPanel.hidden = true;
  ninaAccountToggle.setAttribute("aria-expanded", "false");
  if (returnFocus) ninaAccountToggle.focus({ preventScroll: true });
}

function openNinaCreditsInfo() {
  if (!ninaAccountCreditsInfo) return;
  closeNinaAccountPanel();
  ninaAccountCreditsInfo.hidden = false;
  ninaAccountCreditsInfoClose?.focus({ preventScroll: true });
}

function closeNinaCreditsInfo(returnFocus = false) {
  if (!ninaAccountCreditsInfo || ninaAccountCreditsInfo.hidden) return;
  ninaAccountCreditsInfo.hidden = true;
  if (returnFocus) ninaAccountToggle?.focus({ preventScroll: true });
}

function toggleNinaAccountPanel() {
  if (!ninaAccountPanel || !ninaAccountToggle) return;
  const willOpen = ninaAccountPanel.hidden;
  ninaAccountPanel.hidden = !willOpen;
  ninaAccountToggle.setAttribute("aria-expanded", String(willOpen));
  if (willOpen) {
    if (ninaClerk?.isSignedIn) void loadSignalCreditBalance(ninaClerk, true);
    (ninaClerk?.isSignedIn ? ninaAccountPanel.querySelector(".nina-account-menu a") : ninaAccountSignIn)?.focus?.({ preventScroll: true });
  }
}

function lockNinaAccessScroll() {
  ninaScrollPosition = window.scrollY;
  document.body.style.top = `-${ninaScrollPosition}px`;
  document.body.classList.add("nina-access-active");
}

function unlockNinaAccessScroll() {
  document.body.classList.remove("nina-access-active");
  document.body.style.top = "";
  window.scrollTo(0, ninaScrollPosition);
}

function openNinaExperience(checkEligibility = true) {
  if (!ninaAccessVerifiedForCurrentOpen) ninaScrollPosition = window.scrollY;
  ninaAccessVerifiedForCurrentOpen = true;
  if (ninaAccess.classList.contains("is-open")) closeNinaAccess(true);
  ninaOverlay.classList.add("is-open");
  ninaOverlay.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  if (checkEligibility) void refreshNinaEligibility();
}

function openNinaAccess() {
  ninaScrollPosition = window.scrollY;
  ninaAccessVerifiedForCurrentOpen = false;
  ninaPrivateAccessVerified = false;
  closeNinaAccountPanel();
  ninaOverlay.classList.remove("is-open");
  ninaOverlay.setAttribute("aria-hidden", "true");
  ninaAccess.classList.add("is-open");
  ninaAccess.setAttribute("aria-hidden", "false");
  trackNinaFunnelEvent("NinaAuthModalOpened");
  ninaAccessError.textContent = "";
  ninaAccessCode.value = "";
  ninaAccessForm.hidden = true;
  ninaAccessForm.setAttribute("aria-hidden", "true");
  ninaPrivateAccessToggle.setAttribute("aria-expanded", "false");
  resetInlineEmailSignIn();
  lockNinaAccessScroll();
  setTimeout(() => ninaSignIn?.focus({ preventScroll: true }), 50);
}

function closeNinaAccess(keepVerification = false) {
  if (!keepVerification) {
    ninaAccessVerifiedForCurrentOpen = false;
    ninaPrivateAccessVerified = false;
  }
  ninaAccess.classList.remove("is-open");
  ninaAccess.setAttribute("aria-hidden", "true");
  ninaAccessError.textContent = "";
  ninaAccessCode.value = "";
  ninaAccessForm.hidden = true;
  ninaAccessForm.setAttribute("aria-hidden", "true");
  ninaPrivateAccessToggle.setAttribute("aria-expanded", "false");
  resetInlineEmailSignIn();
  unlockNinaAccessScroll();
  (lastNinaTrigger || openNina)?.focus({ preventScroll: true });
}

async function verifyNinaAccess(event) {
  event.preventDefault();
  if (ninaAccessSubmitting) return;
  ninaAccessSubmitting = true;
  ninaAccessSubmit.disabled = true;
  ninaAccessCancel.disabled = true;
  ninaAccessSubmit.textContent = "VERIFYING RESONANCE...";
  ninaAccessError.textContent = "";
  try {
    if (await hashNinaAccessCode(ninaAccessCode.value) !== ninaAccessHash) {
      ninaAccessError.textContent = "RESONANCE MISMATCH / ACCESS DENIED";
      ninaAccessCode.select();
      return;
    }
    ninaAccessVerifiedForCurrentOpen = true;
    ninaPrivateAccessVerified = true;
    ninaAccessError.textContent = "IDENTITY VERIFIED";
    await delay(500);
    ninaAccessError.textContent = "OPENING CHANNEL...";
    await delay(650);
    openNinaExperience();
  } catch (error) {
    logDevelopmentError("Nina access verification unavailable.", error);
    ninaAccessError.textContent = "RESONANCE MISMATCH / ACCESS DENIED";
  } finally {
    ninaAccessSubmitting = false;
    ninaAccessSubmit.disabled = false;
    ninaAccessCancel.disabled = false;
    ninaAccessSubmit.textContent = "USE ACCESS CODE";
  }
}

async function closeNinaWindow() {
  await exitNinaFullscreen();
  ninaOverlay.classList.remove("is-open");
  ninaOverlay.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  window.scrollTo(0, ninaScrollPosition);
  ninaAccessVerifiedForCurrentOpen = false;
  ninaPrivateAccessVerified = false;
  await stopNinaSession("user_close");
  document.body.classList.remove("nina-connecting-mode", "nina-call-visible", "nina-conversation-live", "nina-scrim-visible", "nina-scrim-action", "nina-post-signal-visible", "nina-time-warning-visible");
  ninaScrim?.setAttribute("aria-hidden", "true");
  (lastNinaTrigger || openNina)?.focus({ preventScroll: true });
}

async function routeNinaTrigger(trigger) {
  lastNinaTrigger = trigger || openNina;
  const clerk = await initializeNinaAuth();
  if (!clerk) {
    openNinaExperience(false);
    showNinaEligibilityError("Unable to reach sign-in. Try again.");
  } else if (clerk.isSignedIn && clerk.session) openNinaExperience();
  else openNinaAccess();
}

new Set([openNina, openNinaArtist, ...ninaOpenTriggers].filter(Boolean)).forEach(trigger => {
  trigger.addEventListener("click", event => {
    trackNinaFunnelEvent("TalkToNinaClicked");
    void routeNinaTrigger(event.currentTarget);
  });
});

function resetInlineEmailSignIn() {
  if (!ninaEmailSignInForm) return;
  ninaEmailSignInForm.hidden = true;
  ninaEmailSignInForm.setAttribute("aria-hidden", "true");
  if (ninaAccessAuthActions) ninaAccessAuthActions.hidden = false;
  ninaSignInEmail?.setAttribute("aria-expanded", "false");
  ninaEmailSignInError.textContent = "";
  ninaEmailPassword.value = "";
  ninaEmailSignInSubmit.disabled = false;
  ninaEmailSignInSubmit.textContent = "SIGN IN";
}

function resumeNinaWebAuth(clerk) {
  if (!NINA_WEB_FLOW || ninaWebAuthResuming || !clerk?.isSignedIn || !clerk?.session) return;
  const intent = readNinaAuthReturn();
  if (!["signal", "credits"].includes(intent?.action)) return;
  if (new URLSearchParams(window.location.search).has("ninaCredits")) return;
  // OAuth callback must finish before changing its URL or opening the call UI.
  if (new URLSearchParams(window.location.search).has("nina_clerk_callback")) return;
  ninaWebAuthResuming = true;
  try {
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (intent.path && intent.path !== current) { window.location.replace(intent.path); return; }
    sessionStorage.removeItem(NINA_AUTH_RETURN_KEY);
    trackNinaAuthCompleted();
    clerk.closeSignUp?.();
    clerk.closeSignIn?.();
    if (intent.action === "credits") openSignalCreditPurchase();
    else if (!ninaClient && !ninaOverlay.classList.contains("is-open")) openNinaExperience();
  } finally { ninaWebAuthResuming = false; }
}

async function completeNinaClerkSignIn(clerk, attempt) {
  if (attempt?.status !== "complete" || !attempt.createdSessionId) return false;
  await clerk.setActive({ session: attempt.createdSessionId });
  trackNinaAuthCompleted();
  updateNinaAccountControls(clerk);
  if (ninaAccess.classList.contains("is-open")) openNinaExperience();
  else if (ninaOverlay.classList.contains("is-open")) void refreshNinaEligibility();
  return true;
}

async function startNinaGoogleSignIn() {
  const clerk = await initializeNinaAuth();
  if (!clerk) return;
  const callbackUrl = new URL(window.location.href);
  callbackUrl.searchParams.set("nina_clerk_callback", "1");
  storeNinaAuthReturn("signal");
  markNinaAuthStarted("google");
  await clerk.client.signIn.authenticateWithRedirect({
    strategy: "oauth_google",
    redirectUrl: callbackUrl.href,
    redirectUrlComplete: callbackUrl.href
  });
}

function showInlineEmailSignIn(event) {
  event?.preventDefault();
  if (!ninaEmailSignInForm) return;
  ninaSignInEmail?.setAttribute("aria-expanded", "true");
  if (ninaAccessAuthActions) ninaAccessAuthActions.hidden = true;
  ninaEmailSignInForm.removeAttribute("hidden");
  ninaEmailSignInForm.setAttribute("aria-hidden", "false");
  markNinaAuthStarted("email");
  requestAnimationFrame(() => {
    ninaEmailAddress?.focus({ preventScroll: true });
  });
}

function leaveInlineEmailSignIn() {
  resetInlineEmailSignIn();
  requestAnimationFrame(() => ninaSignInEmail?.focus({ preventScroll: true }));
}

async function submitInlineEmailSignIn(event) {
  event.preventDefault();
  const clerk = await initializeNinaAuth();
  if (!clerk) return;
  ninaEmailSignInSubmit.disabled = true;
  ninaEmailSignInSubmit.textContent = "SIGNING IN...";
  ninaEmailSignInError.textContent = "";
  try {
    const attempt = await clerk.client.signIn.create({
      identifier: ninaEmailAddress.value.trim(),
      password: ninaEmailPassword.value
    });
    if (await completeNinaClerkSignIn(clerk, attempt)) return;
    ninaEmailSignInError.textContent = "ADDITIONAL VERIFICATION IS REQUIRED.";
  } catch (error) {
    logDevelopmentError("Clerk email sign-in failed.", error);
    ninaEmailSignInError.textContent = "SIGN-IN DETAILS COULD NOT BE VERIFIED.";
  } finally {
    ninaEmailSignInSubmit.disabled = false;
    ninaEmailSignInSubmit.textContent = "SIGN IN";
  }
}

function togglePrivateNinaAccess() {
  const willOpen = ninaAccessForm.hidden;
  ninaAccessForm.hidden = !willOpen;
  ninaAccessForm.setAttribute("aria-hidden", String(!willOpen));
  ninaPrivateAccessToggle.setAttribute("aria-expanded", String(willOpen));
  if (willOpen) ninaAccessCode.focus({ preventScroll: true });
  else ninaPrivateAccessToggle.focus({ preventScroll: true });
}

ninaAccessForm.addEventListener("submit", verifyNinaAccess);
ninaAccess.addEventListener("click", event => { if (event.target === ninaAccess) closeNinaAccess(); });
ninaAccessPanel?.addEventListener("click", event => event.stopPropagation());
ninaAccessPanel?.addEventListener("pointerdown", event => event.stopPropagation());
ninaAccessCancel.addEventListener("click", () => closeNinaAccess());
ninaPrivateAccessToggle.addEventListener("click", togglePrivateNinaAccess);
closeNina.addEventListener("click", closeNinaWindow);
ninaFullscreen.addEventListener("click", toggleNinaFullscreen);
ninaForgetMemory.addEventListener("click", forgetNinaMemory);
ninaSignIn?.addEventListener("click", () => void startNinaGoogleSignIn());
ninaSignInEmail?.addEventListener("click", showInlineEmailSignIn);
ninaEmailSignInBack?.addEventListener("click", leaveInlineEmailSignIn);
ninaEmailSignInForm?.addEventListener("submit", submitInlineEmailSignIn);
ninaEmailCreateAccount?.addEventListener("click", async () => {
  const clerk = await initializeNinaAuth();
  if (clerk) {
    storeNinaAuthReturn(NINA_WEB_FLOW ? "signal" : "");
    await clerk.openSignUp({ initialValues: { emailAddress: ninaEmailAddress.value.trim() } });
  }
});
ninaEmailForgotPassword?.addEventListener("click", async () => {
  const clerk = await initializeNinaAuth();
  if (clerk) {
    storeNinaAuthReturn(NINA_WEB_FLOW ? "signal" : "");
    await clerk.openSignIn({ initialValues: { emailAddress: ninaEmailAddress.value.trim() } });
  }
});
async function signInForNinaAccess() {
  const clerk = await initializeNinaAuth();
  if (!clerk) return showNinaEligibilityError("Unable to reach sign-in. Try again.");
  try {
    // A twice-rejected token may still look signed in to the SDK. End only
    // this session, and only after the visitor explicitly chooses SIGN IN.
    if (clerk.isSignedIn && clerk.session?.id && clerk.signOut) {
      await withNinaDeadline(clerk.signOut({ sessionId: clerk.session.id }));
    }
    await openNinaAccountAuth("signin");
  } catch {
    showNinaEligibilityError("Unable to reach sign-in. Try again.");
  }
}

async function openNinaAccountAuth(mode) {
  const clerk = await initializeNinaAuth();
  if (!clerk) return;
  storeNinaAuthReturn(NINA_WEB_FLOW ? "signal" : "");
  if (mode === "signup") {
    clerk.closeSignIn?.();
    await clerk.openSignUp();
    return;
  }
  clerk.closeSignUp?.();
  await clerk.openSignIn();
}

ninaAccountSignIn?.addEventListener("click", () => void openNinaAccountAuth("signin"));
ninaAccountSignUp?.addEventListener("click", () => void openNinaAccountAuth("signup"));
ninaAccountCreditsInfoTrigger?.addEventListener("click", openNinaCreditsInfo);
ninaAccountCreditsInfoClose?.addEventListener("click", () => closeNinaCreditsInfo(true));
ninaAccountCreditsInfo?.addEventListener("click", event => {
  if (event.target === ninaAccountCreditsInfo) closeNinaCreditsInfo(true);
});
ninaAccountToggle?.addEventListener("click", event => {
  event.stopPropagation();
  toggleNinaAccountPanel();
});
ninaAccountPanel?.addEventListener("click", event => event.stopPropagation());
ninaAccountSignOut?.addEventListener("click", async () => {
  ninaAccountSignOut.disabled = true;
  try {
    const clerk = await initializeNinaAuth();
    await clerk?.signOut();
    updateNinaAccountControls();
  } finally {
    ninaAccountSignOut.disabled = false;
  }
});
document.addEventListener("click", () => closeNinaAccountPanel());
window.addEventListener("scroll", () => {
  if (window.innerWidth <= 560 && ninaAccountPanel && !ninaAccountPanel.hidden) closeNinaAccountPanel();
}, { passive: true });
window.addEventListener("pv-language-change", event => { syncAccountLanguage(event.detail?.language); ninaTrialPromotion.render(); });
window.addEventListener("focus", () => { if (ninaClerk?.isSignedIn) void ninaClerk.user.reload().then(user => ninaTrialPromotion.setUser(user)).catch(() => {}); });
document.addEventListener("fullscreenchange", syncNinaFullscreen);
document.addEventListener("webkitfullscreenchange", syncNinaFullscreen);
startNina.addEventListener("click", () => {
  if (ninaPrimaryAction === "credits") openSignalCreditPurchase();
  else if (ninaPrimaryAction === "eligibility") void refreshNinaEligibility();
  else if (ninaPrimaryAction === "signin") void signInForNinaAccess();
  else connectNina();
});
ninaReferralEntry?.addEventListener("click", () => void openNinaReferralPanel());
ninaReferralClose?.addEventListener("click", () => closeNinaReferralPanel(true));
ninaReferralCopy?.addEventListener("click", () => void copyNinaReferralLink());
ninaMicrophoneToggle?.addEventListener("click", () => {
  const willOpen = ninaMicrophonePicker.hidden;
  ninaMicrophonePicker.hidden = !willOpen;
  ninaMicrophoneToggle.setAttribute("aria-expanded", String(willOpen));
  if (willOpen) ninaMicrophoneSelect.focus({ preventScroll: true });
});
ninaReferralPanel?.addEventListener("click", event => {
  if (event.target === ninaReferralPanel) closeNinaReferralPanel(true);
});
ninaScrimButton.addEventListener("click", () => {
  if (ninaScrimAction === "credits") openSignalCreditPurchase();
  else if (ninaScrimAction === "eligibility") void refreshNinaEligibility();
  else if (ninaScrimAction === "signin") void signInForNinaAccess();
  else connectNina();
});
ninaPostSignalReturn?.addEventListener("click", () => void closeNinaWindow());
ninaMicrophoneSelect.addEventListener("change", async () => {
  const selectedId = ninaMicrophoneSelect.value;
  savePreferredMicrophone(selectedId);
  ninaMicrophoneSelect.disabled = true;
  ninaMicrophoneStatus.textContent = "";
  const hadLiveClient = Boolean(ninaClient);
  try {
    if (hadLiveClient) {
      await switchLiveNinaMicrophone(selectedId);
    } else {
      await acquireNinaMicrophone(selectedId);
    }
  } catch (error) {
    logDevelopmentError("Selected microphone unavailable.", error);
    savePreferredMicrophone("");
    ninaMicrophoneStatus.textContent = "SELECTED MICROPHONE UNAVAILABLE";
    await refreshNinaMicrophones();
  } finally {
    ninaMicrophoneSelect.disabled = false;
    updateNinaMicrophoneName();
    collapseNinaMicrophonePicker();
  }
});

navigator.mediaDevices?.addEventListener?.("devicechange", refreshNinaMicrophones);
document.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  if (ninaReferralPanel && !ninaReferralPanel.hidden) {
    closeNinaReferralPanel(true);
    return;
  }
  if (ninaAccountCreditsInfo && !ninaAccountCreditsInfo.hidden) {
    closeNinaCreditsInfo(true);
    return;
  }
  if (ninaCreditsPurchaseModal && !ninaCreditsPurchaseModal.hidden) {
    event.preventDefault();
    closeSignalCreditPurchase(true);
    return;
  }
  if (ninaAccessSubmitting) return;
  if (ninaAccountPanel && !ninaAccountPanel.hidden) {
    closeNinaAccountPanel(true);
    return;
  }
  if (ninaIsFullscreen()) {
    event.preventDefault();
    exitNinaFullscreen();
    return;
  }
  if (ninaAccess.classList.contains("is-open")) closeNinaAccess();
  else if (ninaOverlay.classList.contains("is-open")) closeNinaWindow();
});
window.addEventListener("online", () => {
  if (ninaPrimaryAction === "eligibility") void refreshNinaEligibility();
});
window.addEventListener("pagehide", () => void stopNinaSession("pagehide"));
window.addEventListener("beforeunload", () => void stopNinaSession("beforeunload"));
window.addEventListener("pageshow", resetCheckoutAfterHistoryRestore);
if (new URLSearchParams(window.location.search).get("nina") === "1") void routeNinaTrigger(openNina);
migrateLegacyNinaMemory();
removeLegacyNinaOwnerToken();
resetNinaMemoryIndicator();
initializeSignalCreditPurchaseUI();
syncAccountLanguage();
void handleSignalCreditReturn();
void initializeNinaAuth().then(clerk => {
  const authReturn = clerk?.isSignedIn ? readNinaAuthReturn() : null;
  if (authReturn?.path) {
    const currentPath = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (currentPath !== authReturn.path) {
      window.location.replace(authReturn.path);
      return;
    }
  }
  if (authReturn) {
    sessionStorage.removeItem(NINA_AUTH_RETURN_KEY);
    if (authReturn.action === "credits") { openSignalCreditPurchase(); return; }
    if (authReturn.action === "signal") {
      openNinaExperience();
      return;
    }
  }
  if (clerk?.isSignedIn && new URLSearchParams(window.location.search).get("credits") === "1") openSignalCreditPurchase();
});
void ANAM_PERSONA_ID;


document.querySelectorAll(".nina-entry-discover").forEach(link => {
  link.addEventListener("click", async event => {
    const destination = new URL(link.href, window.location.href);
    if (destination.pathname !== window.location.pathname) return;
    event.preventDefault();
    await closeNinaWindow();
    window.location.hash = destination.hash;
    document.getElementById("question")?.scrollIntoView({ block: "start" });
  });
});

// Explicit app integration points. No DOM click polling or duplicate sign-in UI.
export async function closeNativeNina() {
  const client = ninaClient;
  ninaClient = null;
  stopNinaMicrophone();
  ninaVideo.pause();
  ninaVideo.srcObject = null;
  await Promise.allSettled([client?.stopStreaming(), closeNinaWindow()]);
  await ninaMemorySyncPromise.catch(() => null);
}
export { routeNinaTrigger, stopNinaSession, showNinaFailure, refreshNinaEligibility };

// Read-only stream access for the opt-in native presentation. Capture ownership stays here.
export function getNinaDeckStream() {
  return window.location.pathname === "/nina-app.html" && new URLSearchParams(window.location.search).get("pv_deck") === "04" ? ninaMicrophoneStream : null;
}

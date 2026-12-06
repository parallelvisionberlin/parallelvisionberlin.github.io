# Offline Chromium regression tests. All auth/media/payment endpoints are mocked.
# Requires Python playwright and Chromium; no real customer data or payments.
import re,json
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parents[1]
out=Path(__import__('os').environ.get('NINA_TEST_ARTIFACTS','/tmp/nina-web-tests'));out.mkdir(parents=True,exist_ok=True)
html=(root/'index.html').read_text();html=re.sub(r'<script\b[^>]*>[\s\S]*?</script>','',html,flags=re.I)
html=re.sub(r'<(link|img|source|iframe)\b[^>]*>','',html,flags=re.I)
html=html.replace('</head>','<style>'+(root/'css/nina-access.css').read_text()+'</style></head>')
helper=(root/'js/nina-web-flow.js').read_text().replace('export function','function')
audiohelper=(root/'js/nina-audio-input.js').read_text().replace('export async function','async function').replace('export function','function').replace('export const','const')
mediahelper=(root/'js/nina-live-media.js').read_text().replace('export function','function')
source=(root/'js/nina-access.js').read_text()
source=re.sub(r'^import .*?;\s*','',source,flags=re.M)
source=source.replace('const { Clerk } = await import("https://esm.sh/@clerk/clerk-js@6?bundle");','const Clerk = class { constructor(){return window.testClerk} };')
source=source.replace('export async function','async function').replace('export function','function');source=re.sub(r'^export \{.*?\};','',source,flags=re.M)
source=source.replace('window.location','testLocation');source=re.sub(r'(?<![\w.])location\.', 'testLocation.',source)
trialmodule=(root/'js/nina-trial-promotion.js').read_text()

# Keep actual trial promotion code, with local environment substitutions.
trialmodule=trialmodule.replace('export function','function').replace('export const','const')
trialmodule=trialmodule.replace('window.location','testLocation');trialmodule=re.sub(r'(?<![\w.])location\.', 'testLocation.',trialmodule)
setup=r'''
crypto.randomUUID=()=> '44444444-4444-4444-8444-444444444444';
const testLocation=new URL('https://parallelvisionlabel.com/index.html');
testLocation.assign=url=>{window.assigned=url}; testLocation.replace=url=>{window.replaced=url};
const makeStorage=()=>{const data=new Map();return {getItem(k){return data.get(k)??null},setItem(k,v){data.set(k,String(v))},removeItem(k){data.delete(k)}}};
Object.defineProperty(window,'localStorage',{value:makeStorage(),configurable:true});Object.defineProperty(window,'sessionStorage',{value:makeStorage(),configurable:true});
window.history.replaceState=()=>{};window.__internal_ClerkUICtor=function(){};window.requests=[];window.events=[];window.fbq=(...args)=>events.push(args);
window.makeTestMedia=()=>{const track=new EventTarget();Object.assign(track,{readyState:'live',enabled:true,muted:false,stop(){this.readyState='ended'}});return {getAudioTracks(){return [track]},getTracks(){return [track]}}};
window.captureRequests=[];
Object.defineProperty(navigator,'mediaDevices',{value:{getSupportedConstraints(){return {echoCancellation:true,noiseSuppression:true,autoGainControl:true,voiceIsolation:true}},async getUserMedia(constraints){captureRequests.push(constraints);return makeTestMedia()},async enumerateDevices(){return [{kind:'audioinput',deviceId:'default',label:'Microphone'},{kind:'audioinput',deviceId:'usb',label:'USB Microphone'}]},addEventListener(){}}});
HTMLMediaElement.prototype.play=async function(){if(window.failPlay)throw new Error('blocked');this._testPlaying=true}; HTMLMediaElement.prototype.pause=function(){this._testPlaying=false};
Object.defineProperty(HTMLMediaElement.prototype,'srcObject',{set(v){this._src=v},get(){return this._src}});
Object.defineProperty(HTMLMediaElement.prototype,'paused',{get(){return !this._testPlaying}});
Object.defineProperty(HTMLMediaElement.prototype,'readyState',{get(){return this._testPlaying?4:0}});
Object.defineProperty(HTMLMediaElement.prototype,'currentTime',{get(){return this._testPlaying?performance.now()/1000:0}});
HTMLVideoElement.prototype.requestVideoFrameCallback=function(callback){return setTimeout(()=>callback(performance.now(),{}),30)};
HTMLVideoElement.prototype.cancelVideoFrameCallback=function(handle){window.clearTimeout(handle)};
window.testClerk={isSignedIn:true,user:{id:'normal-user',fullName:'Test',reload:async()=>testClerk.user},session:{getToken:async()=>'token'},async load(){},addListener(fn){this.listener=fn},closeSignIn(){},closeSignUp(){},client:{signIn:{authenticateWithRedirect:async()=>{},create:async()=>({})}},async openSignUp(){this.openedSignup=true},async openSignIn(){}};
window.testHoldVideo=true;
const AnamEvent={CONNECTION_ESTABLISHED:'connected',VIDEO_PLAY_STARTED:'playing',CONNECTION_CLOSED:'closed',MESSAGE_HISTORY_UPDATED:'history',MESSAGE_STREAM_EVENT_RECEIVED:'stream',INPUT_AUDIO_STREAM_STARTED:'input'};
function createClient(){const c={handlers:{},switches:0,addListener(k,f){(this.handlers[k]??=[]).push(f)},removeListener(k,f){this.handlers[k]=(this.handlers[k]||[]).filter(x=>x!==f)},getActiveSessionId(){return 'sdk1'},emit(k,arg){for(const f of [...(this.handlers[k]||[])])f(arg)},startVideo(){window.testHoldVideo=false;this.video._testPlaying=true;this.emit('playing')},async streamToVideoElement(id,stream){this.video=document.getElementById(id);this.video.srcObject=stream;this.emit('input',stream);this.emit('connected');if(!window.testHoldVideo)this.startVideo()},async changeAudioInputDevice(id){this.switches++;this.emit('input',await navigator.mediaDevices.getUserMedia({audio:{deviceId:{exact:id}},video:false}))},async stopStreaming(){this.video?.pause()}};window.testClient=c;return c}
window.fetch=async(url,options={})=>{requests.push({url:String(url),body:options.body});let data={};
 if(String(url).endsWith('/api/nina/credits/catalog')) return new Response(JSON.stringify(window.publicCatalog),{status:window.publicCatalog ? 200 : 404});
 if(String(url).includes('/session-token'))data={sessionToken:'t',conversationId:'22222222-2222-4222-8222-222222222222',usageSessionId:'33333333-3333-4333-8333-333333333333',balance:30,remainingSeconds:180,settlementSeconds:30,trialActivationPending:true};
 else if(String(url).includes('/credits/checkout/status'))data={status:window.paymentVerified?'paid':'open',paymentStatus:window.paymentVerified?'paid':'unpaid',sessionId:'cs_test_return',balance:window.paymentVerified?90:30};
 else if(String(url).includes('/credits/checkout'))return new Response(JSON.stringify({error:'Synthetic provider failure'}),{status:502});
 else if(String(url).includes('/credits'))data={balance:window.unrelatedCredits||window.paymentVerified?90:30,remainingSeconds:180,ownerBypass:false,...window.testCatalog};
 else if(String(url).includes('/live/ready'))data={trialActivationPending:true};
 else if(String(url).includes('/live/activate'))data={remainingSeconds:30,settlementSeconds:30,status:'active'};
 else if(String(url).includes('/live/end'))data={remainingSeconds:180,balance:30,status:'ended'};
 else if(String(url).includes('/analytics/start'))data={sessionId:'test-analytics'};
 return new Response(JSON.stringify(data),{status:200,headers:{'Content-Type':'application/json'}});
};
'''
# Make lexical helpers testable without touching production exports.
end='''window.testRefreshBalance=()=>loadSignalCreditBalance(window.testClerk,true);window.testState=()=>({action:ninaScrimAction,pending:ninaCreditsPurchasePending,web:NINA_WEB_FLOW,disabled:ninaScrimButton.disabled});window.testOpen=openNinaExperience; window.testRender=renderNinaCommerce; window.testCreditOpen=openSignalCreditPurchase; window.testEnd=showSignalEnded; window.testConnect=connectNina;window.testAuthResume=resumeNinaWebAuth;window.testPurchaseReturn=handleSignalCreditReturn;window.testLocation=testLocation;window.testStoreAuth=storeNinaAuthReturn;window.testPurchase=()=>{testLocation.search='?ninaCredits=success&session_id=cs_test_return'; sessionStorage.setItem('nina_signal_credit_checkout_v1',JSON.stringify({sessionId:'cs_test_return',packId:'signal_60',startedAt:new Date().toISOString()}));};void 0;'''
# Inspect the real pre-call pages with local styles/assets and scripts disabled.
# No authentication, microphone access, payments or Anam sessions.
def verify_precall_composition(browser):
 from urllib.parse import urlsplit, unquote
 import mimetypes
 for filename in ('index.html','nina-project.html'):
  source_html=(root/filename).read_text()
  source_html=re.sub(r'<script\b[^>]*>[\s\S]*?</script>','',source_html,flags=re.I)
  source_html=re.sub(r'<(img|source|iframe)\b[^>]*>','',source_html,flags=re.I)
  for width,height in [(1672,829),(1280,900),(390,844),(390,600)]:
   page=browser.new_page(viewport={'width':width,'height':height})
   def route_local(r):
    u=urlsplit(r.request.url)
    if u.hostname!='parallelvisionlabel.com': return r.abort()
    path=unquote(u.path).lstrip('/')
    if path==filename: return r.fulfill(body=source_html,content_type='text/html')
    if path.endswith('.css') or path=='assets/optimized/nina-fok/NinaV3-Canon.webp':
     f=root/path
     if f.is_file(): return r.fulfill(path=str(f),content_type=mimetypes.guess_type(str(f))[0] or 'application/octet-stream')
    return r.abort()
   page.route('**/*',route_local)
   page.goto('https://parallelvisionlabel.com/'+filename,wait_until='domcontentloaded')
   page.evaluate("document.getElementById('ninaOverlay').classList.add('is-open')")
   page.wait_for_timeout(150)
   geometry=page.evaluate("""()=>{
    const intro=document.querySelector('#ninaOverlay .nina-intro'), bounds=intro.getBoundingClientRect(), s=getComputedStyle(intro,'::before');
    const cue=document.querySelector('#ninaOverlay .nina-intro-code').getBoundingClientRect();
    const subtitle=document.querySelector('#ninaOverlay .nina-intro-subtitle').getBoundingClientRect();
    const button=document.getElementById('startNina').getBoundingClientRect();
    return {height:bounds.height,photo:parseFloat(s.height),image:s.backgroundImage,animation:s.animationName,duration:s.animationDuration,origin:s.transformOrigin,top:parseFloat(s.top),cue:cue.top-bounds.top,cueBottom:cue.bottom-bounds.top,subtitle:subtitle.top-bounds.top,subtitleBottom:subtitle.bottom-bounds.top,button:button.top-bounds.top,buttonBottom:button.bottom-bounds.top};
   }""")
   assert 'NinaV3-Canon.webp' in geometry['image'], (filename,width,geometry)
   assert geometry['animation']=='ninaPortraitBreath' and geometry['duration']=='10s', geometry
   assert geometry['top']==0 and geometry['origin'].split()[1]=='0px', geometry
   # The canonical portrait's chin is at about 82% of its height. Test at the
   # maximum 1.035x breathing scale so the invitation never crosses the face.
   assert geometry['photo']>0 and geometry['cue'] >= geometry['photo']*.82*1.035-2, (filename,width,height,geometry)
   assert geometry['cueBottom'] <= geometry['subtitle']+2 and geometry['subtitleBottom'] <= geometry['button']+2, geometry
   assert geometry['buttonBottom'] <= geometry['height'], geometry
   assert page.evaluate("""()=>new Promise(resolve=>{const i=new Image();i.onload=()=>resolve(i.naturalWidth===2048&&i.naturalHeight===1152);i.onerror=()=>resolve(false);i.src='/assets/optimized/nina-fok/NinaV3-Canon.webp';})"""), 'Canonical portrait missing'
   page.screenshot(path=str(out/f'precall-composition-{filename}-{width}x{height}.png'))
   page.close()
   print('PASS pre-call composition',filename,width,height,flush=True)

# Exercise the actual pre-call controls with a signed-in session and isolated
# dependencies. A retry or network recovery must never start a billable call.
def verify_access_recovery(browser):
 scenarios = {
  'owner': 'OWNER SIGNAL · UNMETERED', 'funded': '30 CREDITS', 'empty': '0 CREDITS',
  'guest': 'SIGN IN', 'expired': 'SIGN IN', 'refreshed': '30 CREDITS',
  'unverified': 'Confirm your email', 'credits': 'Try again', 'body': 'Try again',
  'token': 'Try again', 'auth': 'Try again', 'interrupted': 'Try again'
 }
 for mode, expected in scenarios.items():
  page = browser.new_page(viewport={'width':390, 'height':844}, has_touch=True, is_mobile=True)
  errors = []
  page.on('pageerror', lambda error: errors.append(str(error)))
  page.set_content(html, wait_until='domcontentloaded')
  instrumentation = r"""
    window.scenario = MODE;
    const pending = () => new Promise(() => {});
    const originalTimeout = window.setTimeout.bind(window);
    window.setTimeout = (fn, ms, ...args) => originalTimeout(fn, [8000,15000].includes(ms) ? 250 : ms, ...args);
    testClerk.isSignedIn = scenario !== 'guest';
    testClerk.session.id = 'controlled-session';
    testClerk.signOut = async options => {
      if (options.sessionId !== testClerk.session.id) throw new Error('Wrong session');
      testClerk.isSignedIn = false;
    };
    testClerk.openSignIn = async () => { window.promptedSignIn = true; };
    testClerk.load = async () => { if (scenario === 'auth') await pending(); };
    testClerk.session.getToken = async options => scenario === 'token' ? pending() : options?.skipCache ? 'fresh' : 'token';
    const originalFetch = window.fetch;
    window.fetch = async (url, options={}) => {
      url=String(url);
      const account = url.endsWith('/api/account'), credits = url.endsWith('/api/nina/credits');
      if (!account && !credits) return originalFetch(url, options);
      requests.push({url});
      if (scenario === 'expired' || (scenario === 'refreshed' && options.headers.Authorization !== 'Bearer fresh'))
        return new Response('{}', {status:401});
      if (account) return new Response(JSON.stringify({role:scenario === 'owner' ? 'owner' : 'user'}));
      if (scenario === 'owner' || scenario === 'credits') return pending();
      if (scenario === 'body') return {ok:true, json:pending};
      if (scenario === 'interrupted') throw new TypeError('Network interrupted');
      if (scenario === 'unverified') return new Response(JSON.stringify({code:'email_verification_required'}),{status:403});
      const balance = scenario === 'empty' ? 0 : 30;
      return new Response(JSON.stringify({balance, remainingSeconds:balance*6}));
    };
  """.replace('MODE', json.dumps(mode))
  page.evaluate('\n'.join([setup,instrumentation,trialmodule,helper,audiohelper,mediahelper,source,end]))
  page.locator('[data-nina-open]').first.dispatch_event('click')
  if mode == 'guest':
   expect(page.locator('#ninaAccess')).to_have_class(re.compile('is-open'))
   page.evaluate("document.getElementById('ninaAccess').classList.remove('is-open')")
   page.evaluate("""window.publicCatalog={packs:[{packId:'signal_200', credits:200, amountEurCents:1199, enabled:true}]}""")
   page.locator('.home-utility-controls [data-nina-buy]').dispatch_event('click')
   guest_pack=page.locator('[data-pack-id="signal_200"]')
   guest_signin=page.locator('[data-nina-catalog-sign-in]')
   expect(guest_signin).to_be_visible()
   guest_signin.click()
   page.wait_for_function('window.promptedSignIn')
   assert page.evaluate("JSON.parse(sessionStorage.getItem('nina_auth_return_v1')).action") == 'credits'
   page.evaluate("window.promptedSignIn=false")
   page.locator('.home-utility-controls [data-nina-buy]').dispatch_event('click')
   expect(guest_pack).to_contain_text('20 MIN')
   expect(guest_pack).to_contain_text('11.99')
   guest_pack.click()
   page.wait_for_function('window.promptedSignIn')
   assert page.evaluate("JSON.parse(sessionStorage.getItem('nina_auth_return_v1')).action") == 'credits'
   page.evaluate("testClerk.isSignedIn=true;testClerk.listener()")
   expect(page.locator('.nina-credits-purchase')).to_be_visible()
   expect(page.locator('.nina-credits-pack-featured')).to_contain_text('30 MIN')
   assert not page.evaluate("requests.some(r=>r.url.endsWith('/credits/checkout'))"), page.evaluate("requests")

  else:
   expect(page.locator('#ninaEligibilityStatus')).to_contain_text(expected)
   expect(page.locator('#startNina')).to_be_enabled()
  if mode == 'owner':
   page.evaluate("window.publicCatalog={packs:[{packId:'signal_200',credits:200,amountEurCents:1199,enabled:true}]}")
   page.locator('.nina-balance-buy').dispatch_event('click')
   expect(page.locator('[data-pack-id="signal_200"]')).to_contain_text('11.99')
   expect(page.locator('.nina-commerce-summary')).to_have_text('Balance temporarily unavailable.')
   expect(page.locator('[data-nina-catalog-sign-in]')).to_be_hidden()
   assert not page.evaluate("requests.some(r=>r.url.endsWith('/credits/checkout'))")
   page.keyboard.press('Escape')
  if mode == 'expired':
   page.locator('#startNina').dispatch_event('click')
   page.wait_for_function('window.promptedSignIn && !testClerk.isSignedIn')
  if mode in ('credits','body','token','auth','interrupted'):
   page.evaluate("window.scenario='funded'")
   if mode == 'interrupted':
    page.evaluate("window.dispatchEvent(new Event('online'))")
   else:
    page.locator('#startNina').dispatch_event('click')
   expect(page.locator('#ninaEligibilityStatus')).to_contain_text('30 CREDITS')
  assert not page.evaluate(r"requests.some(r=>/session-token$|checkout|live\//.test(r.url))"), (mode,page.evaluate("requests"))
  assert not errors, (mode, errors)
  page.close()
 print('PASS 12 mobile eligibility scenarios', flush=True)

results=[]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=__import__('os').environ.get('CHROMIUM_PATH'),headless=True,args=['--no-sandbox'])
 verify_access_recovery(browser)
 verify_precall_composition(browser)
 for width,height in [(390,844),(1280,900)]:
  page=browser.new_page(viewport={'width':width,'height':height});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content(html,wait_until='domcontentloaded');page.evaluate(setup+'\n'+trialmodule+'\n'+helper+'\n'+audiohelper+'\n'+mediahelper+'\n'+source+'\n'+end)
  page.locator('.home-utility-controls [data-nina-buy]').click()
  expect(page.locator('.nina-credits-purchase')).to_be_visible()
  # Measure the standalone desktop dialog, not the live-stage embedded variant.
  standalone=page.locator('.nina-credits-purchase-panel').evaluate("el=>({width:el.getBoundingClientRect().width,scroll:el.scrollHeight,inner:el.clientHeight})")
  if width == 1280: assert 540 <= standalone['width'] <= 590, standalone
  assert standalone['scroll'] <= standalone['inner'] + 2, standalone
  page.locator('.nina-credits-purchase-close').click()
  page.evaluate('testOpen()');page.wait_for_timeout(200)
  page.locator('.nina-balance-buy').click()
  expect(page.locator('.nina-credits-purchase')).to_be_visible()
  page.locator('.nina-credits-purchase-close').click()
  page.evaluate('void testConnect()');page.wait_for_function('Boolean(window.testClient)')
  assert page.evaluate("requests.filter(x=>x.url.includes('/live/activate')).length")==0
  assert page.locator('#ninaStatus').text_content()!='NINA ONLINE', 'Signalling is not video playback'
  page.evaluate('testClient.startVideo()');page.wait_for_selector('.nina-web-audio-check:not([hidden])')
  capture=page.evaluate('captureRequests.at(-1).audio')
  assert capture['echoCancellation']=={'ideal':True} and capture['noiseSuppression']=={'ideal':True}
  assert capture['voiceIsolation']=={'ideal':True} and capture['autoGainControl']=={'ideal':False}
  assert page.evaluate("requests.filter(x=>x.url.includes('/live/activate')).length")==0
  page.evaluate("testClient.emit('stream',{id:'greet',role:'persona',content:'Hi',endOfSpeech:true});testClient.emit('history',[{id:'greet',role:'persona',content:'Hi'},{id:'u1',role:'user',content:'Hello'}])")
  page.wait_for_timeout(150)
  assert page.evaluate("requests.filter(x=>x.url.includes('/live/activate')).length")==1
  page.evaluate("testClient.emit('history',[{id:'greet',role:'persona',content:'Hi'},{id:'u1',role:'user',content:'Hello'},{id:'u2',role:'user',content:'Are you from Berlin?'}])")
  page.wait_for_timeout(100)
  assert page.evaluate("requests.filter(x=>x.url.includes('/live/activate')).length")==1
  assert page.locator('[data-nina-heard]').count()==0
  page.wait_for_timeout(1200);page.screenshot(path=str(out/f'nina-speech-first-{width}.png'))
  expect(page.locator('#ninaTimeWarning')).to_have_attribute('aria-hidden','false')
  expect(page.locator('.nina-get-more-time')).to_have_text('Buy credits')
  page.locator('.nina-get-more-time').click()
  page.once('dialog', lambda dialog: dialog.dismiss())
  page.locator('[data-pack-id="signal_300"]').click()
  assert not page.evaluate("requests.some(r=>r.url.includes('/credits/checkout') || r.url.includes('/live/end'))")
  page.locator('.nina-credits-purchase-close').click()
  # Switching input preserves the live media/billing session. A later genuine
  # connection close must still release the session and allow another call.
  page.evaluate("const s=document.getElementById('ninaMicrophoneSelect');s.value='usb';s.dispatchEvent(new Event('change',{bubbles:true}))")
  page.wait_for_function("testClient.switches===1 && document.getElementById('ninaMicrophoneStatus').textContent==='MICROPHONE READY'")
  assert page.evaluate("requests.filter(x=>x.url.includes('/live/end')).length")==0
  assert page.evaluate("requests.filter(x=>x.url.includes('/live/activate')).length")==1
  page.evaluate("testClient.emit('closed','CONNECTION_FAILURE')")
  page.wait_for_selector('#ninaScrimButton:has-text("TRY AGAIN")')
  assert 'video connection stopped' in page.locator('#ninaScrimMessage').text_content()
  assert page.evaluate("requests.filter(x=>x.url.includes('/live/end')).length")>=1
  page.locator('#ninaScrimButton').click();page.wait_for_selector('.nina-web-audio-check:not([hidden])')
  page.evaluate("testClient.emit('history',[{id:'greet2',role:'persona',content:'Hi again'},{id:'u3',role:'user',content:'Hello again'}])")
  page.wait_for_timeout(150)
  assert page.evaluate("requests.filter(x=>x.url.includes('/live/activate')).length")==2
  # Playback assistance stays optional and cannot issue another activation.
  page.evaluate("window.failPlay=true;const video=document.getElementById('nina-anam-video');video.pause();video.muted=true;video.dispatchEvent(new Event('pause'));video.dispatchEvent(new Event('volumechange'))")
  expect(page.locator('[data-nina-enable-sound]')).to_be_visible()
  page.locator('[data-nina-enable-sound]').click();page.wait_for_timeout(100)
  assert page.evaluate("requests.filter(x=>x.url.includes('/live/activate')).length")==2
  page.evaluate('window.failPlay=false');page.locator('[data-nina-enable-sound]').click();page.wait_for_timeout(150)
  assert page.evaluate("requests.filter(x=>x.url.includes('/live/activate')).length")==2
  page.locator('[data-nina-audio-help]').click(force=True)
  expect(page.locator('#ninaScrimMessage')).to_contain_text('The call has stopped.')
  expect(page.locator('#ninaScrimButton')).to_have_text('TRY AGAIN')
  assert page.evaluate("requests.some(x=>x.url.includes('/live/end'))")
  assert page.locator('.nina-web-audio-check').count()==0
  page.evaluate('testEnd()');page.wait_for_timeout(450)
  page.screenshot(path=str(out/f'nina-continuation-{width}.png'))
  expect(page.locator('#ninaScrimButton')).to_have_text('GET MORE SIGNAL CREDITS')
  page.locator('#ninaScrimButton').click();page.wait_for_timeout(200)
  expect(page.locator('.nina-credits-purchase')).to_be_visible()
  assert page.evaluate("requests.filter(x=>x.url.includes('/credits/checkout')).length")==0
  featured=page.locator('.nina-credits-pack-featured[data-pack-id="signal_300"]')
  expect(featured).to_contain_text('30 MIN')
  expect(featured).to_contain_text('See price at checkout')
  expect(page.locator('.nina-commerce-offers button')).to_have_count(2)
  def refresh_catalog(catalog):
   page.evaluate("catalog => { window.testCatalog = catalog; return window.testRefreshBalance(); }",catalog)
  refresh_catalog({'packs':[]})
  expect(page.locator('.nina-commerce-summary')).to_contain_text('No offers are available')
  expect(page.locator('.nina-commerce-offers button')).to_have_count(0)
  refresh_catalog({'packs':[{'packId':'signal_200','credits':200,'amountEurCents':1199,'enabled':False},
                            {'packId':'signal_300','credits':300,'amountEurCents':1599,'enabled':True}]})
  expect(featured).to_contain_text('15.99')
  expect(page.locator('.nina-commerce-offers button').first).to_have_attribute('data-pack-id','signal_200')
  expect(page.locator('[data-pack-id="signal_200"]')).to_be_disabled()
  tier_values=[(200,1199),(300,1599),(600,2799),(1200,4999),(3000,9999)]
  refresh_catalog({'ownerBypass':True,'daily':{'available':False,'amountEurCents':7999,'status':'none'},
                   'packs':[{'packId':f'signal_{credits}','credits':credits,'amountEurCents':cents,'enabled':True}
                            for credits,cents in tier_values]})
  expect(page.locator('.nina-commerce-summary')).to_contain_text('Owner signal · unmetered')
  expect(page.locator('.nina-credits-pack-list')).not_to_contain_text('Daily Signal')
  expect(page.locator('.nina-commerce-offers button')).to_have_count(5)
  expect(page.locator('.nina-commerce-offers button').first).to_have_attribute('data-pack-id','signal_200')
  for credits,cents in tier_values:
   pack=page.locator(f'[data-pack-id="signal_{credits}"]')
   expect(pack).to_contain_text(f'{credits//10} MIN')
   expect(pack).to_contain_text(f'{cents/100:.2f}')
  # Refreshing wallet/catalog must not tear down the open dialog or its focused purchase controls.
  page.evaluate("""() => {
    window.__creditOfferNode = document.querySelector('[data-pack-id="signal_300"]');
    window.testRender();
    window.testRender();
    window.testCreditOpen();
  }""")
  assert page.evaluate("document.querySelector('[data-pack-id=\"signal_300\"]') === window.__creditOfferNode")
  assert page.locator('.nina-credits-purchase').is_visible()
  page.locator('.nina-credits-purchase-close').click()
  page.evaluate("window.testRender();window.testRender()")
  expect(page.locator('.nina-credits-purchase')).to_be_hidden()
  page.evaluate("window.testCreditOpen()")
  expect(page.locator('.nina-credits-purchase')).to_be_visible()
  # Full catalog may be embedded in the caller's smaller live stage; retain
  # its functional visibility check without applying the desktop geometry contract.
  expect(page.locator('.nina-credits-purchase-title')).to_have_text('Signal Credits')
  assert page.locator('.nina-credits-pack-featured').evaluate("el => getComputedStyle(el).borderTopWidth") == '1px'
  page.screenshot(path=str(out/f'nina-credit-packs-{width}.png'))
  if width == 390: refresh_catalog({})
  page.locator('[data-pack-id="signal_300"]').evaluate('(el)=>{el.click();el.click()}')
  page.wait_for_timeout(200)
  assert page.evaluate("requests.filter(x=>x.url.includes('/credits/checkout')).length")==1
  checkout=page.evaluate("requests.filter(x=>x.url.includes('/credits/checkout')).at(-1)")
  assert checkout and json.loads(checkout['body'])=={'packId':'signal_300'}
  assert page.locator('.nina-credits-purchase-status').text_content()=='Checkout unavailable. Please try again.'
  # Pure auth resume uses the real production listener and stored return intent.
  page.evaluate("testLocation.search=''; document.getElementById('ninaOverlay').classList.remove('is-open');testStoreAuth('signal');testClerk.listener()")
  page.wait_for_timeout(150);assert page.locator('#ninaOverlay').evaluate("el=>el.classList.contains('is-open')")
  assert page.evaluate("sessionStorage.getItem('nina_auth_return_v1')") is None
  page.evaluate("window.paymentVerified=false;window.unrelatedCredits=true;testPurchase();testPurchaseReturn()")
  page.wait_for_timeout(5200)
  assert page.locator('#ninaCreditsPurchaseTitle').text_content()=='Payment Not Yet Confirmed'
  assert not page.locator('[data-return-nina]').is_visible()
  page.evaluate("window.unrelatedCredits=false;window.paymentVerified=true;testPurchase();testPurchaseReturn()")
  page.wait_for_timeout(300)
  assert page.locator('#ninaCreditsPurchaseTitle').text_content()=='Signal Credits Added'
  expect(page.locator('#ninaSignalCredits')).to_have_text('90 credits')
  assert page.locator('[data-return-nina]').is_visible()
  page.locator('[data-return-nina]').click();page.wait_for_timeout(200)
  assert page.locator('#ninaOverlay').evaluate("el=>el.classList.contains('is-open')")
  assert page.locator('.nina-credits-purchase').is_hidden()
  assert not errors,errors
  results.append({'width':width,'checks':['no billing or online state before video playback','no billing before speech','first speech activates without any confirmation click','duplicate speech never double-activates','active microphone change preserves the call','connection closure cleans up and permits retry','audio help stops and cleans up','continuation opens Signal Credit pack selector without auto-purchase','provider failure shown in modal','same-page signup resumes Nina','unrelated credits cannot falsely confirm checkout','verified added credits show Return to Nina'],'passed':True})
  page.close()
 browser.close()
print(json.dumps(results,indent=2));(out/'results.json').write_text(json.dumps(results,indent=2))

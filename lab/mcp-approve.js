import {loadLabAccount} from './native-account.js?v=20261015-clerk-v2';
import {openLabSignIn} from './auth-google.js?v=20261117-pv-google1';
import {createSessionRequest} from './session-request.js?v=20261015-direct-studio1';
const $=id=>document.getElementById(id),requestId=location.hash.slice(1);
let clerk,current,busy=false;
const request=createSessionRequest({baseUrl:'https://parallel-vision-lab.parallelvision.workers.dev',getSession:()=>clerk?.session});
const status=text=>{$('status').textContent=text;};
async function call(suffix='',init={}){
  const response=await request('/api/mcp/intents/'+requestId+suffix,init),data=await response.json();
  if(!response.ok)throw Error(data.error||'Request unavailable. Return to ChatGPT; do not submit another paid attempt.');
  return data;
}
async function refresh(){
  $('request').hidden=true;$('sign-in').hidden=!!clerk?.isSignedIn;
  if(!clerk?.isSignedIn){status('Sign in with your PV LAB owner account to view this request.');return;}
  current=await call();const r=current.request;
  for(const [key,value] of Object.entries({model:r.model,count:r.count,size:r.resolution+' / '+r.aspectRatio,references:r.referenceIds.length+' photos'+(r.characterPackId?' + character pack':'')+(r.soulCharacterId?' + trained Soul ID':''),mood:r.moodId?(r.moodId+' / '+r.moodIntensity+'%'):'None',prompt:r.prompt}))$(key).textContent=String(value);
  $('request').hidden=false;$('approve').disabled=current.state!=='pending'||Date.now()>=current.expiresAt;
  $('approve').textContent='Authorize '+r.count+' image'+(r.count===1?'':'s');
  status(current.state==='pending'?'Check that these are the images you requested. No images have been generated.':'This request is '+current.state+'. Return to ChatGPT to check its status.');
}
$('sign-in').onclick=async()=>{try{await openLabSignIn(clerk,{forceRedirectUrl:location.href,signUpForceRedirectUrl:location.href});}catch{status('Sign-in could not open. Reload and try again.');}};
$('approve').onclick=async()=>{
  if(busy||!current)return;busy=true;$('approve').disabled=true;
  try{await call('/approve',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({requestHash:current.requestHash})});status('Authorized for this batch only. Return to ChatGPT to submit this request once.');}
  catch(e){status(e.message);}finally{busy=false;}
};
try{
  if(location.hostname!=='pvlab.studio'||!/^[a-f0-9-]{36}$/i.test(requestId))throw Error('Open the complete secure approval link returned by your private PV LAB connection.');
  clerk=await loadLabAccount();clerk.addListener(()=>{void refresh().catch(e=>status(e.message));});await refresh();
}catch(e){status(e.message);}

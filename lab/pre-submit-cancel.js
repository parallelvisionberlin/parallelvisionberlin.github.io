// The five-second grace period is entirely pre-submission. A cancelled hold
// never calls a paid Worker route, never creates a job, and never reserves credits.
// Once the hold finishes, the caller must verify its frozen quote/session again.
export const PRE_SUBMIT_WINDOW_MS=5000;

export class PreSubmitCancelledError extends Error {
  constructor(message='Generation cancelled before submission. No credits charged.'){
    super(message);
    this.name='PreSubmitCancelledError';
    this.code='PV_LAB_PRE_SUBMIT_CANCELLED';
  }
}
export const isPreSubmitCancelled=error=>error?.code==='PV_LAB_PRE_SUBMIT_CANCELLED';

// Kept independent of the DOM for deterministic boundary/cancellation tests.
export function preSubmitDelay({
  durationMs=PRE_SUBMIT_WINDOW_MS,
  now=()=>Date.now(),
  schedule=(fn,ms)=>setInterval(fn,ms),
  unschedule=id=>clearInterval(id),
  current=()=>true,
  onTick=()=>{}
}={}){
  let stop=()=>false,settled=false,timer=null;
  const begun=now();
  const promise=new Promise((resolve,reject)=>{
    const cleanup=()=>{if(timer!==null){unschedule(timer);timer=null;}};
    const cancel=(message)=>{
      if(settled)return false;
      settled=true;cleanup();
      reject(new PreSubmitCancelledError(message));
      return true;
    };
    stop=()=>cancel();
    const tick=()=>{
      if(settled)return;
      if(!current()){cancel('Generation was cancelled because the session or editor changed. No credits charged.');return;}
      const remaining=Math.max(0,durationMs-(now()-begun));
      onTick(remaining,durationMs);
      if(remaining===0){settled=true;cleanup();resolve();}
    };
    timer=schedule(tick,80);
    tick();
  });
  return {promise,cancel:()=>stop()};
}

function installStyle(doc){
  if(doc.getElementById('pv-pre-submit-style'))return;
  const style=doc.createElement('style');
  style.id='pv-pre-submit-style';
  style.textContent=`
    .pv-pre-submit-stack{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:10px;max-width:min(360px,calc(100vw - 32px));width:340px;z-index:2147483646;pointer-events:none}
    .pv-pre-submit{pointer-events:auto;border:1px solid rgba(255,255,255,.18);border-radius:12px;padding:15px 16px 13px;background:#171717;color:#f2f2f0;box-shadow:0 14px 42px rgba(0,0,0,.38);font:500 13px/1.4 Arial,Helvetica,sans-serif;letter-spacing:.01em}
    .pv-pre-submit-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px}
    .pv-pre-submit-head strong{font-size:13px;font-weight:700;letter-spacing:.025em}
    .pv-pre-submit-time{font-size:12px;font-variant-numeric:tabular-nums;color:#c3c3c3}
    .pv-pre-submit-copy{margin:5px 0 11px;font-size:12px;line-height:1.4;color:#bcbcbc}
    .pv-pre-submit-track{height:2px;background:#484848;overflow:hidden;border-radius:2px;margin-bottom:12px}
    .pv-pre-submit-track span{display:block;height:100%;width:0%;background:#f1f1ef;transition:width .08s linear}
    .pv-pre-submit-cancel{display:block;width:100%;min-height:36px;border:1px solid #a6a6a6;border-radius:5px;background:transparent;color:#fff;font:700 12px Arial,Helvetica,sans-serif;cursor:pointer}
    .pv-pre-submit-cancel:hover,.pv-pre-submit-cancel:focus-visible{background:#e9e9e6;color:#111;outline-offset:3px}
    @media(max-width:520px){.pv-pre-submit-stack{left:12px;right:12px;bottom:max(12px,env(safe-area-inset-bottom));max-width:none;width:auto}}
    @media(prefers-reduced-motion:reduce){.pv-pre-submit-track span{transition:none}}
  `;
  (doc.head||doc.documentElement).append(style);
}

export async function waitForGenerationWindow({kind='Generation',current=()=>true}={}){
  const doc=document;
  installStyle(doc);
  // A Retouch/Viewer/quote modal lives on the browser top layer, so mount
  // inside it; a body overlay would be invisible behind an open dialog.
  const host=doc.querySelector('dialog:modal')||doc.body;
  let stack=Array.from(host.children).find(node=>node.classList?.contains('pv-pre-submit-stack'));
  if(!stack){
    stack=doc.createElement('div');
    stack.className='pv-pre-submit-stack';
    host.append(stack);
  }
  const card=doc.createElement('aside');
  card.className='pv-pre-submit';
  card.setAttribute('role','status');
  card.setAttribute('aria-label',kind+' cancellation window');
  const head=doc.createElement('div');head.className='pv-pre-submit-head';
  const title=doc.createElement('strong');title.textContent=kind+' ready to send';
  const seconds=doc.createElement('span');seconds.className='pv-pre-submit-time';
  head.append(title,seconds);
  const copy=doc.createElement('p');copy.className='pv-pre-submit-copy';
  copy.textContent='Cancel before generation starts. No credits have been charged.';
  const track=doc.createElement('div');track.className='pv-pre-submit-track';
  const progress=doc.createElement('span');track.append(progress);
  const button=doc.createElement('button');button.type='button';button.className='pv-pre-submit-cancel';
  button.textContent='Cancel job';button.setAttribute('aria-label','Cancel '+kind.toLowerCase()+' before generation');
  card.append(head,copy,track,button);stack.append(card);
  const gate=preSubmitDelay({current,onTick:(remaining,duration)=>{
    seconds.textContent=Math.ceil(remaining/1000)+'s';
    progress.style.width=(((duration-remaining)/duration)*100).toFixed(1)+'%';
  }});
  const onLeave=()=>gate.cancel();
  const onVisibility=()=>{if(doc.hidden)gate.cancel();};
  button.addEventListener('click',onLeave);
  window.addEventListener('pagehide',onLeave,{once:true});
  doc.addEventListener('visibilitychange',onVisibility);
  try{await gate.promise;}
  finally{
    button.removeEventListener('click',onLeave);
    window.removeEventListener('pagehide',onLeave);
    doc.removeEventListener('visibilitychange',onVisibility);
    card.remove();
    if(!stack.childElementCount)stack.remove();
  }
}


// Image Deck does not wait on a timer. The caller checks this gate at every
// async preparation boundary and locks each paid handoff synchronously.
export function createImagePreparationGate({current=()=>true}={}){
  let cancelled=false,started=false,closed=false;
  const error=()=>new PreSubmitCancelledError(started
    ?'Remaining images cancelled before submission. Previously submitted images are unchanged.'
    :'Generation cancelled before submission. No credits charged.');
  function check(){
    if(cancelled||closed||!current()){cancelled=true;throw error();}
  }
  return {
    check,
    dispatch(){check();started=true;},
    cancel(){if(closed||cancelled)return false;cancelled=true;return true;},
    close(){closed=true;},
    get cancelled(){return cancelled;},
    error
  };
}

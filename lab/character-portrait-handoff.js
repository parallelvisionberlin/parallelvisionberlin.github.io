// Only the approved asset ID crosses pages. The receiving Studio reads its own
// authenticated thumbnail and the Worker checks ownership again when saving.
const storageKey='pv-approved-character-portrait-v1';

export function returnWithCharacterPortrait(assetId,sessionId,fromIdentity){
  if(!assetId||!sessionId)throw Error('Sign in to use this portrait.');
  sessionStorage.setItem(storageKey,JSON.stringify({assetId,sessionId,at:Date.now()}));
  const url=new URL('./character-studio.html',location.href);
  url.searchParams.set('view','create');
  url.searchParams.set('reviewPortrait','1');
  if(fromIdentity&&window.parent!==window)url.searchParams.set('from','identity');
  location.assign(url.href);
}

export function takeCharacterPortrait(sessionId){
  const raw=sessionStorage.getItem(storageKey);
  sessionStorage.removeItem(storageKey);
  if(!raw)return null;
  try{
    const data=JSON.parse(raw),age=Date.now()-data.at;
    if(data.sessionId===sessionId&&typeof data.assetId==='string'&&data.assetId&&
       Number.isFinite(age)&&age>=0&&age<=600000)return data.assetId;
  }catch{/* An invalid handoff leaves the normal upload form available. */}
  return null;
}

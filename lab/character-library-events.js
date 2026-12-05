// Other tabs re-read their own authenticated packs. No pack ID, name or photo is broadcast.
const changedKey='pv-character-library-change';
export function notifyCharacterLibraryChanged(){
  try{localStorage.setItem(changedKey,crypto.randomUUID());}catch{/* Storage may be disabled. */}
}
export function watchCharacterLibrary(callback){
  window.addEventListener('storage',event=>{if(event.key===changedKey)callback();});
}

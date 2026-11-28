import {isMoodNetworkError} from './mood-network.js';

// GETs only. Never wrap uploads, quotes or generation submissions in this retry.
export async function recoverMoodRead(read,{check=()=>{},onRetry=()=>{},wait=ms=>new Promise(r=>setTimeout(r,ms)),attempts=5}={}){
  for(let attempt=0;;attempt++){
    check();
    try{const value=await read();check();return value;}
    catch(error){
      check();
      if(!isMoodNetworkError(error)&&![408,429,500,502,503,504].includes(error?.status))throw error;
      if(attempt>=attempts-1)throw new Error('Connection interrupted. Your generation is saved. Open Image History to recover it without generating again.',{cause:error});
      onRetry();await wait(Math.min(2000*2**attempt,16000));
    }
  }
}

// Persist identifiers only, never private photographs, prompts or auth tokens.
export function moodJobStore(storage){
  const memory=new Map();
  const key=(userId,moodId)=>'pv-mood-job-v1:'+userId+':'+moodId;
  return {
    get(userId,moodId){
      const k=key(userId,moodId);
      try{const record=JSON.parse(storage?.getItem(k)||'null');if(record?.quoteId)return record;}catch{}
      return memory.get(k)||null;
    },
    set(userId,moodId,record){const k=key(userId,moodId);memory.set(k,record);try{storage?.setItem(k,JSON.stringify(record));}catch{}},
    clear(userId,moodId,quoteId){const k=key(userId,moodId);if(this.get(userId,moodId)?.quoteId!==quoteId)return;memory.delete(k);try{storage?.removeItem(k);}catch{}}
  };
}

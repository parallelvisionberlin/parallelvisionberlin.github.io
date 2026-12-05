// Only transient fetch failures qualify. HTTP, validation and session errors propagate.
export function isMoodNetworkError(error){
  return error?.name==='AbortError'||error?.name==='TimeoutError'||
    (error instanceof TypeError&&/fetch|network|load failed/i.test(error.message));
}

export async function readMoodResource(operation,unavailableMessage){
  try{return await operation();}
  catch(error){if(!isMoodNetworkError(error))throw error;}
  // Callers supply reads only. The operation creates a fresh timeout on each attempt.
  try{return await operation();}
  catch(error){
    if(!isMoodNetworkError(error))throw error;
    throw new Error(unavailableMessage,{cause:error});
  }
}

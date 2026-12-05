// Recorded on new original uploads only, after the matching privacy notice is live.
// Reusing an old asset in a new generation never changes its collection conditions.
export const REFERENCE_REVIEW_POLICY='20261124-restricted-qa-v1';

export function prospectiveReferenceReview(env){
  return env.OWNER_REFERENCE_REVIEW_ENABLED==='true'&&
    env.OWNER_REFERENCE_REVIEW_POLICY===REFERENCE_REVIEW_POLICY;
}

export function referenceUploadMetadata(env){
  return prospectiveReferenceReview(env)?{ownerQualityReview:REFERENCE_REVIEW_POLICY}:{};
}

export function referenceReviewBlocked(env,customer){
  try{
    const blocked=JSON.parse(env.OWNER_REFERENCE_REVIEW_BLOCKED_CUSTOMERS||'[]');
    return !Array.isArray(blocked)||blocked.includes(customer);
  }catch{return true;}
}

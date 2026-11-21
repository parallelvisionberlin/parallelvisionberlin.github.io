// Standard Seedance 2.5 Extend bills the newly generated segment. The vendor
// may preauthorize a larger 30s source allowance. Only display a calculated
// final-cost expectation after the Worker verifies the live bound quote.
const RATES=Object.freeze({'480p':73800,'720p':165900,'1080p':408200});
export function seedanceExtendOwnerEstimate(quote){
  const s=quote?.settings||{};
  if(quote?.provider!=='SpicyAPI'||quote.priceIsEstimate===true||
     s.type!=='video'||s.provider!=='spicy'||s.engine!=='seedance'||
     s.mode!=='extend'||s.model!=='bytedance/seedance-2.5/video-extend'||
     s.extendFixedChargeVersion!=='output-seconds-v1'||
     !Number.isInteger(s.duration)||s.duration<4||s.duration>30||
     !Array.isArray(s.referenceVideoIds)||s.referenceVideoIds.length!==1||
     !Array.isArray(s.referenceSourceIds)||s.referenceSourceIds.length!==0)return null;
  const rate=RATES[s.resolution],maxUsd=Number(quote.maxUsd);
  if(!rate||!Number.isFinite(maxUsd)||maxUsd<=0||
     !Number.isSafeInteger(Math.round(maxUsd*1000000)))return null;
  const maxMicros=Math.round(maxUsd*1000000);
  if(Math.abs(maxMicros-rate*(30+s.duration))>10000)return null;
  return {estimatedUsd:rate*s.duration/1000000,maxUsd,
    estimatedReleaseUsd:(maxMicros-rate*s.duration)/1000000,
    generatedSeconds:s.duration};
}

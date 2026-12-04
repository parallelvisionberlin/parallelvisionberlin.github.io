// An explanatory Seedance 2.5 standard Extend estimate, never a settled bill.
// SpicyAPI's Oct 13 changelog and localized model price use source context
// (up to 30 seconds, minimum 4) plus requested output; the English model
// summary is contradictory. A returned provider settlement remains authoritative.
export const SEEDANCE_EXTEND_ESTIMATE_VERSION='source-context-20261122-v1';
export const SEEDANCE_EXTEND_RATE_MICROS=Object.freeze({
  '480p':73800,'720p':165900,'1080p':408200
});
export function seedanceExtendCostEstimate({resolution,sourceSeconds,outputSeconds,maximumMicros}={}){
  const rate=SEEDANCE_EXTEND_RATE_MICROS[resolution];
  if(!rate||!Number.isFinite(sourceSeconds)||sourceSeconds<2||sourceSeconds>60||
     !Number.isInteger(outputSeconds)||outputSeconds<4||outputSeconds>30||
     !Number.isSafeInteger(maximumMicros)||maximumMicros!==rate*(30+outputSeconds))
    return null;
  const billableSourceSeconds=Math.min(30,Math.max(4,Math.ceil(sourceSeconds)));
  const expectedMicros=rate*(billableSourceSeconds+outputSeconds);
  if(expectedMicros>maximumMicros)return null;
  return {sourceSeconds,billableSourceSeconds,outputSeconds,
    expectedUsd:expectedMicros/1000000,maximumUsd:maximumMicros/1000000,
    heldExcessUsd:(maximumMicros-expectedMicros)/1000000,
    billingBasis:SEEDANCE_EXTEND_ESTIMATE_VERSION};
}
export function seedanceExtendQuoteEstimate(quote){
  const s=quote?.settings||{};
  if(quote?.provider!=='SpicyAPI'||quote?.priceIsEstimate===true||
     s.engine!=='seedance'||s.mode!=='extend'||s.provider!=='spicy'||
     s.model!=='bytedance/seedance-2.5/video-extend'||
     s.extendEstimateVersion!==SEEDANCE_EXTEND_ESTIMATE_VERSION||
     !Number.isInteger(s.extendBillableSourceSeconds)||s.extendBillableSourceSeconds<4||
     s.extendBillableSourceSeconds>30||!Number.isFinite(Number(quote.maxUsd)))return null;
  const maximumMicros=Math.round(Number(quote.maxUsd)*1000000);
  const result=seedanceExtendCostEstimate({
    resolution:s.resolution,sourceSeconds:s.extendVerifiedSourceSeconds,
    outputSeconds:s.duration,maximumMicros
  });
  return result?.billableSourceSeconds===s.extendBillableSourceSeconds?result:null;
}

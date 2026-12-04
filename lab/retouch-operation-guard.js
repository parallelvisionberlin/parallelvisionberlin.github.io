// The mask-based Object Eraser deletes content; it cannot reconstruct or
// reshape a limb. Reject clear requests for *repair* before quoting credits.
// Mask-only removal and removal-oriented descriptions remain supported.
export function removePromptRequestsRepair(prompt){
  return /^(?:correct|fix|repair|reshape|adjust|straighten|restore)\b/i.test(String(prompt||'').trim());
}

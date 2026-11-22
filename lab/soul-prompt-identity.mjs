// Warn only for a likely person named in a Soul prompt. Free-text prompts
// are not reliable identity selectors; never switch trained weights implicitly.
const esc=value=>value.replace(/[^\p{L}\p{N}\s]/gu,'\\$&');
const PERSON_ACTIONS='walking|walks|wearing|wears|standing|stands|sitting|sits|posing|poses|dancing|dances|running|runs|smiling|smiles|looking|looks|leaning|leans|lying|lies|driving|drives|holding|holds|inside|outside|in|on|at|with|by|is';
const firstName=name=>String(name||'').trim().split(/\s+/)[0]||'';
const wordUsed=(prompt,name)=>{
  if(!name)return false;
  return new RegExp('(?:^|[^\\p{L}])'+esc(name)+'(?=$|[^\\p{L}])','iu').test(prompt);
};

export function soulPromptIdentityMismatch(prompt,activeName,savedNames=[]){
  const text=String(prompt||'').trim(),selected=String(activeName||'').trim();
  if(!text||!selected)return null;
  // A prompt can deliberately describe two people. When it explicitly names
  // the active identity, don't block the correct LoRA merely for a second name.
  if(wordUsed(text,selected)||wordUsed(text,firstName(selected)))return null;

  const others=[...new Set(savedNames.map(name=>String(name||'').trim()).filter(name=>
    name&&name.toLocaleLowerCase()!==selected.toLocaleLowerCase()))]
    .sort((a,b)=>b.length-a.length);
  let named=others.find(name=>wordUsed(text,name));
  if(!named)named=others.find(name=>wordUsed(text,firstName(name)));

  // Catch explicit lead subjects such as "Alma walking..." even when Alma
  // has not been trained in the legacy Soul library.
  if(!named){
    const candidate=text.match(new RegExp(
      '^(?:[Aa]\\s+|[Aa]n\\s+|[Tt]he\\s+)?(?:(?:cinematic|editorial|fashion|full.body)\\s+)?(?:photo(?:graph)?|portrait|picture|shot|image)\\s+of\\s+([\\p{Lu}][\\p{L}\\p{M}\u0027’-]{1,39})|^([\\p{Lu}][\\p{L}\\p{M}\u0027’-]{1,39})\\s+(?:'+PERSON_ACTIONS+')(?=\\b|[\\s,.])','u'));
    named=candidate?.[1]||candidate?.[2]||'';
  }
  if(!named||firstName(named).toLocaleLowerCase()===firstName(selected).toLocaleLowerCase())return null;
  return {promptName:named,activeName:selected};
}

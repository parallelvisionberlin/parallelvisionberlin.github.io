// The Image and Video decks share a legacy #prompt control, but not a draft.
// Keep each editor's unsent text private to that editor. Upscaler has no prompt.
const EDITORS=new Set(['image','video']);
export function createToolPromptDrafts(){
  const drafts=new Map();
  return {
    switch(from,to,field){
      if(from===to||!field)return;
      if(EDITORS.has(from))drafts.set(from,field.value);
      field.value=EDITORS.has(to)?drafts.get(to)??'':'';
    },
    reset(){drafts.clear();}
  };
}

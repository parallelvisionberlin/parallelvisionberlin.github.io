import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {DOLL_UNIVERSE,DOLL_UNIVERSE_PUBLISHED,PUBLIC_DOLL_IDS,dollMoodLink,dollCampaignLink,prepareDollMoodPrompt} from '../lab/doll-universe-draft.js';
import {MOODS,MOOD_MODELS,moodById} from '../lab/moods.js';
import {compileImagePrompt} from '../lab/reference-guidance.js';
const lab=new URL('../lab/',import.meta.url);
const read=name=>readFileSync(new URL(name,lab),'utf8');
const enabledSource=read('doll-universe-draft.js').replace(/DOLL_UNIVERSE_PUBLISHED=false/, 'DOLL_UNIVERSE_PUBLISHED=true');
const dataURL=source=>'data:text/javascript;base64,'+Buffer.from(source).toString('base64');
const enabledURL=dataURL(enabledSource);
async function enabledModule(name){
  const source=read(name).replace(/(from\s+)(['"])(\.\/[^'"]+)\2/g,(_,prefix,quote,path)=>
    prefix+quote+(path==='./doll-universe-draft.js'?enabledURL:new URL(path,lab).href)+quote);
  return import(dataURL(source));
}
const ids=['plastic-fantasy','cyber-doll','porcelain','dollhouse','dark-doll','collectors-edition','dream-doll'];
const base={role:'base',name:'base.webp',note:''};
const person=[
 {role:'identity',name:'face.webp',note:'Use facial identity.',elementCategory:'characters',characterView:'face-front',elementId:'ad4b7111-39f4-47a9-898b-45a1cf07a030',elementName:'Test Character',elementView:0,elementCount:4},
 {role:'identity',name:'profile.webp',note:'Use facial profile.',elementCategory:'characters',characterView:'face-profile',elementId:'ad4b7111-39f4-47a9-898b-45a1cf07a030',elementName:'Test Character',elementView:1,elementCount:4},
 {role:'body',name:'body.webp',note:'Use build.',elementCategory:'characters',characterView:'body-front',elementId:'ad4b7111-39f4-47a9-898b-45a1cf07a030',elementName:'Test Character',elementView:2,elementCount:4},
 {role:'body',name:'rear.webp',note:'Use visible physique.',elementCategory:'characters',characterView:'body-back',elementId:'ad4b7111-39f4-47a9-898b-45a1cf07a030',elementName:'Test Character',elementView:3,elementCount:4}
];
test('Doll Universe gate preserves original catalog and does not expose unfinished cards',()=>{
  assert.deepEqual(DOLL_UNIVERSE.map(m=>m.id),ids);
  assert.deepEqual(PUBLIC_DOLL_IDS,DOLL_UNIVERSE_PUBLISHED?ids:[]);
  assert.equal(MOODS.length,18+PUBLIC_DOLL_IDS.length);
  for(const mood of DOLL_UNIVERSE){
    assert.equal(mood.category,'Transformations');assert.equal(mood.collection,'Doll Universe');
    assert.equal(mood.preview,'/lab/mood-previews/doll-universe/'+mood.id+'.webp');
    assert.equal(!!moodById(mood.id),DOLL_UNIVERSE_PUBLISHED);
    if(DOLL_UNIVERSE_PUBLISHED){
      const cover=new URL('..'+mood.preview,lab);
      assert.ok(existsSync(cover),mood.id+' approved cover is required');
      assert.ok(statSync(cover).size>0,mood.id+' approved cover is empty');
    }
  }
});
test('all seven direct links select a Mood, never submit a job',()=>{
  for(const id of ids){
    const link=new URL(dollMoodLink(id),'https://pvlab.studio');
    assert.equal(link.pathname,'/lab/studio.html');
    assert.deepEqual([...link.searchParams.entries()],[['tool','image'],['mood',id]]);
    const campaign=new URL(dollCampaignLink(id),'https://pvlab.studio');
    assert.equal(campaign.pathname,'/lab/moods.html');
    assert.deepEqual([...campaign.searchParams.entries()],[['mood',id]]);
  }
  assert.equal(dollMoodLink('unknown'),null);assert.equal(dollCampaignLink('unknown'),null);
});
test('all seven recipes preserve optional direction and reject empty or oversized requests',()=>{
  for(const mood of DOLL_UNIVERSE)for(const engine of MOOD_MODELS){
    const options={engine,referenceCount:1};
    const blank=prepareDollMoodPrompt('',mood.id,85,options);
    assert.equal(blank.error,'');assert.equal(blank.metadata.moodOriginalPrompt,'');
    assert.equal(blank.metadata.moodId,mood.id);assert.equal(blank.metadata.moodIntensity,85);
    assert.ok(blank.prompt.includes(mood.direction));
    assert.match(blank.prompt,/Assigned Identity and Body sources take priority/);
    const typed='Keep my hair color and the red jacket.';
    const authored=prepareDollMoodPrompt(typed,mood.id,100,options);
    assert.equal(authored.error,'');assert.ok(authored.prompt.startsWith(typed+'\n\n'));
    assert.equal(authored.metadata.moodOriginalPrompt,typed);
    assert.match(authored.prompt,/Explicit user direction and assigned reference roles override/);
    assert.ok(prepareDollMoodPrompt('',mood.id,85,{engine}).error);
    assert.ok(prepareDollMoodPrompt('Create a doll.'.repeat(600),mood.id,85,{engine}).error);
    assert.equal(prepareDollMoodPrompt('A person in a library.',mood.id,85,{engine}).error,'');
  }
});
test('enabled catalog and History round-trip without publishing assets or sending requests',async()=>{
  const [enabled,history,taxonomy]=await Promise.all([enabledModule('moods.js'),enabledModule('image-history-mood.js'),enabledModule('mood-discovery-taxonomy.js')]);
  assert.equal(enabled.MOODS.length,25);
  for(const id of ids){
    const mood=enabled.moodById(id);
    assert.ok(mood);assert.equal(taxonomy.moodDiscoveryGroup(id),'Transformations');
    const recipe=enabled.prepareMoodPrompt('',id,85,{engine:'seedream55',referenceCount:1});
    assert.equal(recipe.error,'');assert.equal(recipe.metadata.moodId,id);
    assert.equal(history.historyMoodId({prompt:recipe.prompt}),id);
    assert.equal(enabled.userFacingImagePrompt({prompt:recipe.prompt,...recipe.metadata}),'');
    assert.equal(enabled.imageHistoryCaption(recipe.metadata),mood.name+' · 85%');
    const incompatible=enabled.prepareMoodPrompt('',id,85,{engine:'soul2',referenceCount:1});
    assert.ok(incompatible.error);
  }
});
test('shared reference compiler retains assigned roles and authored notes across compatible doll recipes',()=>{
  for(const id of ids)for(const engine of ['seedream55','seedream','seedreamlite','gemini','gemini21','qwen3','krea3','gptimage']){
    const settings={type:'image',mode:'image',engine,moodId:id,referenceMode:'base'};
    for(const [refs,mode] of [[[base],'base'],[[base,...person],'base'],[person,'references']]){
      const typed='Keep the red jacket.';
      const recipe=prepareDollMoodPrompt(typed,id,85,{engine,referenceCount:refs.length,referenceMode:mode});
      assert.equal(recipe.error,'');
      const original=JSON.stringify(refs);
      const full=compileImagePrompt(recipe.prompt,refs,{...settings,referenceMode:mode});
      assert.ok(full.includes(typed),id+' retains user direction');
      assert.ok(full.includes('PV LAB MOOD / '),id+' retains Mood recipe');
      assert.ok(full.includes('assigned reference roles'),id+' retains role priority');
      assert.equal(JSON.stringify(refs),original);
      assert.ok(full.length<=(engine==='seedreamlite'?3000:5000),id+' '+engine+' '+mode+' '+full.length);
    }
  }
});

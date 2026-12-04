import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {VIDEO_EFFECTS,getVideoEffect,resolveVideoEffect,validateEffectIdentityPhoto} from '../lab/video-effects.js';
import {VIDEO_MODELS} from '../lab/video-models.js';

test('Effects lists six owner templates with the existing Transform model',()=>{
  assert.deepEqual(VIDEO_EFFECTS.map(x=>x.id),['metro-blonde','private-jet-muse','nina-superclub','night-drive-duo','afterhours-kiss','backseat-trouble']);
  assert.equal(getVideoEffect('missing'),null);
  const effect=getVideoEffect('metro-blonde'),model=VIDEO_MODELS[effect.engine];
  assert.equal(effect.engine,'seedance');
  assert.ok(model.modes.includes('transform'));
  assert.ok(model.resolutions.includes(effect.resolution));
  assert.ok(effect.duration>=model.minSeconds&&effect.duration<=model.maxSeconds);
  assert.equal(effect.audio,false);
  assert.ok(effect.prompt.length>150&&effect.prompt.length<=5000);
  assert.match(effect.prompt,/Replace the blonde woman/i);
  assert.match(effect.prompt,/original.*video/i);
  assert.match(effect.previewVideo,/^https:\/\/v3b\.fal\.media\/files\//);
  assert.equal(effect.sourceFilename,'METROBLONDE.mp4');
  const jet=getVideoEffect('private-jet-muse');
  assert.equal(jet.engine,'seedance');
  assert.equal(jet.mode,'transform');
  assert.equal(jet.duration,5);
  assert.ok(jet.duration>=model.minSeconds&&jet.duration<=model.maxSeconds);
  assert.ok(model.resolutions.includes(jet.resolution));
  assert.equal(jet.audio,false);
  assert.equal(jet.sourceFilename,'PRIVATE_JET_MUSE.mp4');
  assert.match(jet.previewVideo,/^https:\/\/v3b\.fal\.media\/files\//);
  assert.match(jet.prompt,/Replace the adult woman seated/i);
  assert.match(jet.prompt,/five-second continuous camera movement/i);
  assert.equal(resolveVideoEffect(jet.id,[jet.engine]).settings.duration,5);
  const club=getVideoEffect('nina-superclub');
  assert.equal(club.name,'Superclub');
  assert.equal(club.engine,'seedance');
  assert.equal(club.mode,'transform');
  assert.equal(club.duration,10);
  assert.ok(club.duration>=model.minSeconds&&club.duration<=model.maxSeconds);
  assert.ok(model.resolutions.includes(club.resolution));
  assert.equal(club.audio,false);
  assert.equal(club.sourceFilename,'NINA_SUPERCLUB_10S.mp4');
  assert.match(club.previewVideo,/^https:\/\/v3b\.fal\.media\/files\//);
  assert.match(club.prompt,/Replace only the principal adult woman/i);
  assert.match(club.prompt,/android and other clubgoers as separate unchanged/i);
  assert.equal(resolveVideoEffect(club.id,[club.engine]).settings.duration,10);
  const duo=getVideoEffect('night-drive-duo');
  assert.equal(duo.photoSlots,2);
  assert.equal(duo.duration,5);
  assert.equal(duo.mode,'transform');
  assert.equal(duo.sourceFilename,'NIGHT_DRIVE_DUO_5S.mp4');
  assert.match(duo.prompt,/TWO-SUBJECT TEMPLATE:/);
  assert.match(duo.prompt,/@Image1/);
  assert.match(duo.prompt,/@Image2/);
  assert.equal(resolveVideoEffect(duo.id,[duo.engine]).settings.duration,5);
  const kiss=getVideoEffect('afterhours-kiss');
  assert.equal(kiss.photoSlots,2);
  assert.equal(kiss.selectableRoles,true);
  assert.equal(kiss.duration,5);
  assert.equal(kiss.metadata.collection,'Romance');
  assert.ok(kiss.metadata.moods.includes('Dreamy'));
  const backseat=getVideoEffect('backseat-trouble');
  assert.equal(backseat.name,'Backseat Trouble');
  assert.equal(backseat.sourceFilename,'BACKSEAT_TROUBLE_5S.mp4');
  assert.equal(backseat.duration,5);
  assert.equal(backseat.photoSlots,2);
  assert.equal(backseat.selectableRoles,true);
  assert.deepEqual(backseat.subjectSides,{woman:'right',man:'left'});
  assert.equal(backseat.metadata.collection,'Fashion Editorial');
  assert.ok(backseat.metadata.moods.includes('Night Flash'));
  assert.ok(backseat.metadata.functions.includes('Replace Couple'));
  assert.match(backseat.previewVideo,/^https:\/\/v3b\.fal\.media\/files\//);
  for(const item of VIDEO_EFFECTS){
    assert.match(item.posterImage,/^https:\/\/v3b\.fal\.media\/files\/.*\.webp$/);
    assert.notEqual(item.posterImage,item.previewVideo,'Still poster is not a full video');
    assert.notEqual(new URL(item.posterImage).pathname,new URL(item.previewVideo).pathname);
  }
  for(const item of VIDEO_EFFECTS){
    assert.ok(item.metadata.collection);
    assert.ok(item.metadata.moods.length);
    assert.ok(item.metadata.functions.length);
    assert.ok(Array.isArray(item.metadata.tags));
  }
  const resolved=resolveVideoEffect(effect.id,[effect.engine]);
  assert.equal(resolved.ok,true);
  assert.equal(resolved.settings.mode,'transform');
  assert.equal(resolved.settings.engine,effect.engine);
  assert.equal(resolved.settings.prompt,effect.prompt);
});

test('effect selection fails closed and validates identity photos without generating',()=>{
  assert.equal(resolveVideoEffect('unknown',['seedance']).ok,false);
  assert.equal(resolveVideoEffect('metro-blonde',[]).ok,false);
  assert.equal(resolveVideoEffect('metro-blonde',undefined).ok,false);
  assert.equal(resolveVideoEffect('metro-blonde',['seedance15']).ok,false);
  assert.equal(resolveVideoEffect('metro-blonde',['seedance']).settings.engine,'seedance');
  const file={type:'image/jpeg',size:250000};
  assert.equal(validateEffectIdentityPhoto(file),file);
  assert.throws(()=>validateEffectIdentityPhoto({type:'application/pdf',size:300}),/JPG/);
  assert.throws(()=>validateEffectIdentityPhoto({type:'image/png',size:25*1048576}),/20 MB/);
});

test('Effects stay attached to existing owner Studio, Transform and paid review',()=>{
  const html=readFileSync(new URL('../lab/studio.html',import.meta.url),'utf8');
  const js=readFileSync(new URL('../lab/lab.js',import.meta.url),'utf8');
  const css=readFileSync(new URL('../lab/video-effects.css',import.meta.url),'utf8');
  const media=readFileSync(new URL('../lab/media-references.js',import.meta.url),'utf8');
  for(const id of ['tool-effects','video-effects-explore','video-effects-grid','video-effect-active',
    'video-effect-upload','video-effect-from-gallery','effect-gallery-picker','effect-gallery-picker-grid']){
    assert.equal((html.match(new RegExp('id="'+id+'"','g'))||[]).length,1,'One UI element: '+id);
  }
  assert.match(html,/video-effects\.css\?v=20261123-five-templates1/);
  assert.match(html,/effectsGallery=20261123-effects-posters1/);
  assert.match(js,/video-effects\.js\?v=20261123-effects-posters1/);
  assert.match(js,/new File\(\[clip\],effect\.sourceFilename/);
  assert.match(readFileSync(new URL('../lab/video-effects.js',import.meta.url),'utf8'),/note\.textContent=effect\.duration/);
  assert.match(js,/mountVideoEffectsGallery/);
  assert.match(js,/resolveVideoEffect\(id,config\.videoEngines\)/);
  assert.match(js,/fetch\(effect\.previewVideo/);
  assert.match(js,/setMode\('transform'\)/);
  assert.match(js,/await mediaRefs\.addVideoFiles\(\[sourceVideo\]\)/);
  assert.match(js,/await addReferences\(photos,\[\],labels\)/);
  assert.match(readFileSync(new URL('../lab/video-effects.js',import.meta.url),'utf8'),/video\.poster=effect\.posterImage/);
  assert.match(readFileSync(new URL('../lab/video-effects.js',import.meta.url),'utf8'),/if\(!video\.src\)\{video\.preload='auto';video\.src=video\.dataset\.src;\}/);
  assert.match(media,/addVideoFiles:files=>add\(files,'video'\)/);
  assert.match(js,/\$\('generate'\)\.onclick/);
  assert.match(js,/\$\('quote-dialog'\)\.showModal\(\)/);
  assert.match(js,/\$\('confirm-generation'\)\.onclick/);
  assert.match(css,/#video-effects-grid\{display:grid;grid-template-columns:repeat\(6/);
  assert.match(css,/\.video-effect-duo-slots/);
  assert.match(css,/\.video-effect-role-picker/);
  assert.match(js,/effect\.photoSlots===2/);
  assert.match(css,/prefers-reduced-motion/);
});

test('Effects remain hidden until server owner role verification',()=>{
  const html=readFileSync(new URL('../lab/studio.html',import.meta.url),'utf8');
  const js=readFileSync(new URL('../lab/lab.js',import.meta.url),'utf8');
  const css=readFileSync(new URL('../lab/video-effects.css',import.meta.url),'utf8');
  assert.match(html,/<button id="tool-effects"[^>]*\shidden(?:\s|>)/);
  assert.match(css,/#tool-effects\[hidden\]\{display:none!important\}/);
  assert.match(js,/ownerAccount=data\.owner===true&&data\.customer!==true/);
  assert.match(js,/\$\('tool-effects'\)\.hidden=!effectsAllowed/);
  assert.match(js,/if\(restoreEffects&&ownerAccount&&tool==='video'\)/);
  assert.match(js,/function openEffectsView\(\{scroll=true\}=\{\}\)\{\s*if\(!owner\|\|!ownerAccount\|\|busy\)return/);
  assert.match(js,/function chooseVideoEffect\(id,identityPhoto=null\)\{\s*if\(!owner\|\|!ownerAccount\|\|busy\)return/);
  assert.match(js,/myMoods\.reset\(\);owner=false;ownerAccount=false/);
});

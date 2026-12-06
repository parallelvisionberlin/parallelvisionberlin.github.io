import test from 'node:test';
import assert from 'node:assert/strict';
import {compileImagePrompt,normalizeReferenceLabel,referenceGuidanceError,resolveAutoReferenceRoles,originalImageDirection,imagePromptRecords} from '../lab/reference-guidance.js';
test('reference-only composition has no inherited base instructions',()=>{
 const roles=[{role:'identity'},{role:'body'},{role:'detail',target:'hair'}].map(normalizeReferenceLabel);
 assert.equal(referenceGuidanceError(roles),'');assert.equal(roles[1].role,'body');
 const prompt=compileImagePrompt('Full body, front view, new studio setting',roles);
 assert.match(prompt,/There is no base image/);assert.match(prompt,/body proportions/);assert.match(prompt,/REQUESTED IMAGE/);
 assert.doesNotMatch(prompt,/Base supplies|base photograph|base perspective|REQUESTED EDIT/);
});
test('base editing and plain text retain their original behavior',()=>{
 const prompt=compileImagePrompt('Change the jacket',[{role:'base'},{role:'outfit'}]);
 assert.match(prompt,/Base supplies everything else/);assert.match(prompt,/REQUESTED IMAGE/);
 assert.equal(compileImagePrompt('A quiet room',[]),'A quiet room');
});

test('compact reference map preserves roles and notes while leaving room for direction',()=>{
 const direction='A'.repeat(3500);
 const roles=[
  {role:'base'}, {role:'identity',note:'Preserve the small scar and distinctive eye shape.'},
  {role:'pose'}, {role:'lighting'}
 ].map(normalizeReferenceLabel);
 const result=compileImagePrompt(direction,roles,{moodId:'midnight-reverie',referenceMode:'base'});
 assert.ok(result.length<5000,'Four roles must fit beside a 3,500-character direction');
 assert.ok(result.includes(direction),'The user direction must remain intact');
 assert.match(result,/Reference 2 \[Identity\]/);
 assert.match(result,/Reference 3 \[Pose only\]/);
 assert.match(result,/Reference 4 \[Lighting\]/);
 assert.match(result,/Note: Preserve the small scar and distinctive eye shape\./);
 assert.match(result,/Base supplies everything else/);
});

test('without a Mood, Base photo uses original detailed reference instructions',()=>{
 const labels=[
  {role:'base',name:'scene.png'},
  {role:'identity',name:'face.png',note:'Preserve distinctive eyes.'},
  {role:'pose',name:'pose.png'},
  {role:'detail',target:'hands',name:'hands.png'}
 ];
 const prompt=compileImagePrompt('Change the jacket',labels,{referenceMode:'base'});
 assert.match(prompt,/REFERENCE MAP \(same order as the attached images\)/);
 assert.match(prompt,/Use as the base photograph\. Preserve its framing, camera, pose, scene and lighting/);
 assert.match(prompt,/Use for the subject identity and consistent facial features/);
 assert.match(prompt,/Use only the body pose and limb placement/);
 assert.match(prompt,/localized visual reference\. Match it to the final composition perspective/);
 assert.match(prompt,/Note: Preserve distinctive eyes\./);
});
test('Mood plus Base uses compact reference instructions only',()=>{
 const labels=[{role:'base'},{role:'identity',note:'Keep my real eye shape.'},{role:'pose'}];
 const mood={moodId:'midnight-reverie',referenceMode:'base'};
 const compact=compileImagePrompt('Same person and place',labels,mood);
 const detailed=compileImagePrompt('Same person and place',labels,{referenceMode:'base'});
 assert.ok(compact.length<detailed.length);
 assert.match(compact,/REFERENCE MAP \(attached image order\)/);
 assert.match(compact,/Match the subject’s facial identity and features/);
 assert.ok(compact.includes('Note: Keep my real eye shape.'));
 assert.doesNotMatch(compact,/Use for the subject identity and consistent facial features/);
 const custom=compileImagePrompt('Same person and place',labels,{moodId:'custom',referenceMode:'base'});
 assert.equal(custom,compact,'Saved Moods also use compact instructions with Base');
});
test('Mood plus References only preserves full original role control',()=>{
 const labels=[{role:'identity',note:'Use my real eye shape.'},{role:'pose',note:'Only posture.'},{role:'body'}];
 const full=compileImagePrompt('Create a new editorial portrait',labels,{moodId:'midnight-reverie',referenceMode:'references'});
 const original=compileImagePrompt('Create a new editorial portrait',labels,{referenceMode:'references'});
 assert.equal(full,original);
 assert.match(full,/There is no base image/);
 assert.match(full,/Use for the subject identity and consistent facial features/);
 assert.match(full,/Use only the body pose and limb placement/);
 assert.match(full,/Use only the subject body proportions, build and anatomy/);
 assert.match(full,/Note: Use my real eye shape\./);
 assert.match(full,/Note: Only posture\./);
 assert.equal(compileImagePrompt('Create a new editorial portrait',labels,{moodId:'custom',referenceMode:'references'}),original);
});
test('References-only explicitly wins even if an old draft still carries a Base role',()=>{
 const roles=[{role:'base'},{role:'identity'}];
 const full=compileImagePrompt('Create',roles,{moodId:'hong-kong-nights',referenceMode:'references'});
 assert.equal(full,compileImagePrompt('Create',roles,{referenceMode:'references'}));
});


test('blank Base plus Identity defaults to a complete person transfer, not face-only',()=>{
 const refs=[{role:'base'},{role:'identity'},{role:'identity'}];
 const settings={type:'image',mode:'image',engine:'seedream55',referenceMode:'base'};
 const blank=compileImagePrompt('',refs,settings);
 assert.match(blank,/No written direction: replace the main Base person/);
 assert.match(blank,/body shape and proportions wherever supported/);
 const written=compileImagePrompt('Change background only',refs,settings);
 assert.doesNotMatch(written,/No written direction: replace the main Base person/);
 assert.match(written,/other roles change only their assigned property/);
});

test('References only recovers a 652-character overflow while keeping the complete authored Mood and notes',()=>{
  const labels=[
    {role:'none',note:'Use the metal texture, including its scratches.'},
    {role:'identity',note:'Keep the original skin texture and the small scar.'}
  ];
  const settings={type:'image',mode:'image',referenceMode:'references',moodId:'midnight-reverie',moodIntensity:77,exactPrompt:true};
  const recipe='\n\nMood direction: warm, soft light with cool shadows.';
  for(const [engine,budget] of [['seedream55',5000],['seedreamlite',3000]]){
    const options={...settings,engine};
    const overhead=compileImagePrompt('X',labels,options).length-1;
    const direction='Preserve the café.\nHEX VALUES: ["#8b7761", "#a99884"].';
    const textAt=length=>direction.padEnd(length-overhead-recipe.length,'.')+recipe;
    const atLimit=compileImagePrompt(textAt(budget),labels,options);
    assert.equal(atLimit.length,budget);
    assert.match(atLimit,/same order as the attached images/);
    const justOver=compileImagePrompt(textAt(budget+1),labels,options);
    assert.match(justOver,/REFERENCE MAP \(attached image order\)/,'Use the existing compact map first');
    const protectedText=textAt(budget+652);
    const recovered=compileImagePrompt(protectedText,labels,options);
    assert.ok(recovered.length<=budget);
    assert.ok(recovered.endsWith(protectedText));
    for(const [i,name] of ['General reference','Identity'].entries()){
      const line=recovered.split('\n').find(s=>s.startsWith('Reference '+(i+1)+' ['+name+']'));
      assert.ok(line.endsWith(labels[i].note));
    }
    const remaining=budget-recovered.length;
    assert.equal(compileImagePrompt(protectedText+'x'.repeat(remaining+1),labels,options).length,budget+1);
  }
});

test('multiple Character views share only automatic role wording, preserving every ordered view and note',()=>{
  const group={elementId:'f35c9ba6-9f4d-40c5-8535-e3b12b748cab',elementName:'Model',elementCategory:'characters',elementCount:6};
  const roles=['none','identity','identity','body','identity','body','identity'];
  const labels=roles.map((role,i)=>({role,note:'View '+i+': keep its visible detail exactly.',...(i?{...group,elementView:i-1}:{})}));
  const before=structuredClone(labels);
  const options={type:'image',mode:'image',engine:'seedream55',referenceMode:'references',exactPrompt:true};
  const existing=compileImagePrompt('X',labels,options);
  assert.match(existing,/REFERENCE MAP \(attached image order\)/);
  const direction='Match the supplied views.\n'.padEnd(5652-existing.length+1,'.');
  const result=compileImagePrompt(direction,labels,options);
  assert.ok(result.length<=5000);
  assert.ok(result.endsWith(direction));
  assert.ok(result.includes('@Model: the 6 selected viewpoints describe ONE consistent person'));
  const mapped=result.split('\n').filter(line=>/^Reference \d+ \[/.test(line));
  assert.equal(mapped.length,labels.length);
  for(const [i,line] of mapped.entries()){
    const name={none:'General reference',identity:'Identity',body:'Body'}[roles[i]];
    assert.ok(line.startsWith('Reference '+(i+1)+' ['+name+']'));
    assert.ok(line.endsWith(labels[i].note));
  }
  assert.deepEqual(labels,before);
});

test('a manual reference role takes precedence over a Character angle in References Only and with a Mood',()=>{
  const group={elementId:'f35c9ba6-9f4d-40c5-8535-e3b12b748cab',elementName:'Model',elementCategory:'characters'};
  const refs=[
    {...group,characterView:'body-front',role:'identity',roleExplicit:true,note:'Use only the eyes.'},
    {...group,characterView:'face-side',role:'pose',note:'Use the tilt.'}
  ];
  const options={type:'image',mode:'image',engine:'seedream55',referenceMode:'references',moodId:'dreamcore'};
  const compiled=compileImagePrompt('A photographic portrait in mist.',refs,options);
  assert.match(compiled,/Photo 1 \(body-front\): use only visible facial details/);
  assert.doesNotMatch(compiled,/Photo 2 \(face-side\): profile: facial geometry/);
  assert.match(compiled,/Reference 1 \[Identity\].*Use only the eyes/);
  assert.match(compiled,/Reference 2 \[Pose only\].*Use the tilt/);
  assert.match(compiled,/DREAMCORE BUILT-IN REFERENCES 3, 4, 5/);
  assert.match(compiled,/There is no base image/);
});

test('legacy untagged Character photos preserve manual roles and incomplete stored scope still opens',()=>{
  const ref=normalizeReferenceLabel({elementId:'f35c9ba6-9f4d-40c5-8535-e3b12b748cab',
    elementCategory:'characters',role:'identity',roleExplicit:true,note:'Use the eyes only.'});
  assert.equal(ref.roleExplicit,true);
  const compiled=compileImagePrompt('A portrait.',[ref],{replacement:{scope:'face'}});
  assert.ok(compiled.includes('Use the eyes only.'));
  assert.ok(compiled.includes('facial identity only'));
});

test('typed direction retains whole-person Character transfer and every saved note',()=>{
  const group={elementId:'f35c9ba6-9f4d-40c5-8535-e3b12b748cab',elementName:'Test Character',elementCategory:'characters',elementCount:8};
  const refs=[{role:'base'},...Array.from({length:8},(_,i)=>({...group,role:'identity',elementView:i,note:'Authored view '+i,characterView:['face-front','face-side','body-front','body-back'][i%4]}))];
  const before=structuredClone(refs);
  const settings={type:'image',mode:'image',engine:'seedream55',referenceMode:'base'};
  const direction='Keep the pose; make the lighting softer.';
  const compiled=compileImagePrompt(direction,refs,settings);
  assert.match(compiled,/WHOLE-PERSON TRANSFER/);
  assert.match(compiled,/do not retain or blend the original Base person/i);
  assert.ok(compiled.includes(direction));
  for(let i=0;i<8;i++)assert.ok(compiled.includes('Authored view '+i));
  assert.ok(compiled.length<=5000);
  assert.deepEqual(refs,before);
  assert.doesNotMatch(compileImagePrompt('Replace the face only.',refs,settings),/WHOLE-PERSON TRANSFER/);
  assert.doesNotMatch(compileImagePrompt(direction,refs.map(r=>({...r,roleExplicit:true})),settings),/WHOLE-PERSON TRANSFER/);
  assert.match(compileImagePrompt(direction,refs,{...settings,moodId:'dreamcore'}),/WHOLE-PERSON TRANSFER/);
});

test('Auto uses a requested property and fails closed on unclear intent',()=>{
 const refs=[{role:'base'},{role:'auto'},{role:'none'},{role:'body',roleExplicit:true}];
 const settings={customerPrompt:'Use reference 2 for clothing.'};
 const result=resolveAutoReferenceRoles(settings.customerPrompt,refs,settings);
 assert.equal(result.issue,'');
 assert.deepEqual(result.effective.map(ref=>ref.role),['base','outfit','none','body']);
 assert.match(referenceGuidanceError(refs.slice(0,2),{customerPrompt:''}),/Reference 2: what should/);
 assert.equal(referenceGuidanceError(refs,{customerPrompt:''}),'','An explicitly assigned Body reference resolves the edit without another dialog.');
 assert.match(compileImagePrompt(settings.customerPrompt,refs,{...settings,engine:'seedream55'}),/Reference 2 \[Clothing/);
});
test('empty customer direction stays empty; generated prompt never becomes Reuse input',()=>{
 const settings={customerPrompt:'',prompt:'An automatic direction'};
 const records=imagePromptRecords(settings,'REFERENCE MAP\nREQUESTED IMAGE: An automatic direction');
 assert.equal(records.customerPrompt,'');
 assert.equal(records.promptEnhancement,records.providerPrompt);
 assert.equal(originalImageDirection({...settings,...records}).text,'');
 assert.equal(originalImageDirection({prompt:records.providerPrompt}).text,'');
 const written={customerPrompt:'A natural portrait',prompt:'A natural portrait'};
 const first=imagePromptRecords(written,'Reference instructions\nREQUESTED IMAGE: A natural portrait');
 assert.equal(first.promptEnhancement,'Reference instructions');
 assert.equal(originalImageDirection({...written,...first}).text,'A natural portrait');
});

test('Auto does not ask for clarification when references-only composition or a saved Character already resolves the intention',()=>{
 const base={role:'base'},auto={role:'auto'},character={role:'identity',elementCategory:'characters',elementId:'f35c9ba6-9f4d-40c5-8535-e3b12b748cab'};
 assert.equal(referenceGuidanceError([auto],{customerPrompt:'',referenceMode:'references',moodId:'dream-blur'}),'');
 assert.equal(referenceGuidanceError([base,auto,character],{customerPrompt:''}),'');
 assert.equal(referenceGuidanceError([base,auto],{customerPrompt:'Create a cinematic portrait.'}),'');
 assert.match(referenceGuidanceError([base,auto],{customerPrompt:'Use reference 2.'}),/what should/);
 const resolved=resolveAutoReferenceRoles('Copy the lighting and keep the original face.',[base,auto],{});
 assert.equal(resolved.effective[1].role,'lighting');
 assert.equal(resolveAutoReferenceRoles('Use reference 2 for clothing.',[base,{role:'body',roleExplicit:true}],{}).effective[1].role,'body');
});
test('Operation-specific changes preserve other properties and do not inject the generic Base refinement',()=>{
 const base={role:'base'};
 const opts={type:'image',mode:'image',engine:'seedream55',referenceMode:'base',customerPrompt:''};
 for(const [role,pattern] of [['identity',/FACE-ONLY TRANSFER/],['body',/BODY TRANSFER/],['outfit',/CLOTHING REPLACEMENT/],['room',/ENVIRONMENT REPLACEMENT/],['style',/STYLE TRANSFORMATION/],['lighting',/LIGHTING EDIT/]]){
   const out=compileImagePrompt('',[base,{role,roleExplicit:true}],opts);
   assert.match(out,pattern);assert.doesNotMatch(out,/Refine the supplied image conservatively/);
 }
 const out=compileImagePrompt('',[base,{role:'identity',roleExplicit:true},{role:'body',roleExplicit:true}],opts);
 assert.match(out,/ASSIGNED PROPERTY EDIT/);
 assert.match(out,/Reference 2 \[Identity\]/);assert.match(out,/Reference 3 \[Body\]/);
});

test('Auto accepts a single named reference in a new composition without a clarification',()=>{
  const references=[{role:'auto'}];
  assert.equal(referenceGuidanceError(references,{customerPrompt:'Use reference 1.',referenceMode:'references'}),'');
  const resolved=resolveAutoReferenceRoles('Copy the lighting.',[{role:'base'},{role:'lighting',roleExplicit:true},{role:'auto'}],{});
  assert.equal(resolved.issue,'');
  assert.equal(resolved.effective[1].role,'lighting');
  assert.equal(resolved.effective[2].role,'auto','Do not duplicate a property already assigned explicitly');
});

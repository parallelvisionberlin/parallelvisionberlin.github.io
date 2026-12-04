// PV LAB owner-only Effects templates. Preview media is user-supplied, not a generated result.
// Selection prepares the existing priced Seedance Transform workflow; it never generates.
// Every template must supply an actual source-frame WebP poster. This makes the
// cards visible immediately, even before large MP4 previews have started/decoded.
export const VIDEO_EFFECTS=Object.freeze([
  Object.freeze({
    id:'metro-blonde',metadata:Object.freeze({"collection":"Fashion Editorial","moods":["Noir","Urban Night"],"functions":["Replace Character"],"tags":["fashion-film","metro","solo"]}),name:'Metro Blonde',category:'FASHION / REPLACE CHARACTER',
    description:'Take the lead in a nocturnal underground fashion film.',
    posterImage:'https://v3b.fal.media/files/b/0ab39d95/wOGQWwmdTqFILycPjt-Aj_frame_0001.webp',
    previewVideo:'https://v3b.fal.media/files/b/0ab20f45/14erHeV1g2-yYVnPAn42K_METROBLONDE.mp4',
    sourceFilename:'METROBLONDE.mp4',
    engine:'seedance',mode:'transform',duration:10,resolution:'720p',audio:false,
    prompt:'Replace the blonde woman in the supplied original underground-train video with the adult person in the attached identity photograph(s). Keep exactly one principal subject. Follow the original clip closely: same train interior, windows, dark reflective surfaces, passing light streaks, camera angles and movements, shot timing, expressions and natural head turns. Preserve the subject’s real facial structure, complexion, hair texture and proportions from the identity references rather than inheriting the original actress’s face. Keep the black editorial clothing, real fabric and skin texture, believable reflections and grainy photographic lighting. Natural human motion; preserve scene continuity, camera direction and original cinematic pacing. No additional characters, face melting, synthetic plastic skin, sudden cuts, fantasy effects or changes to the train setting.'
  }),
  Object.freeze({
    id:'private-jet-muse',metadata:Object.freeze({"collection":"Luxury","moods":["Cinematic","Warm"],"functions":["Replace Character"],"tags":["private-jet","fashion","solo"]}),name:'Private Jet Muse',category:'LUXURY / REPLACE CHARACTER',
    description:'Star in a restrained private-jet close-up with a slow cinematic push-in.',
    posterImage:'https://v3b.fal.media/files/b/0ab39d95/RuUaci5t7H7CvZMCmhJer_frame_0001.webp',
    previewVideo:'https://v3b.fal.media/files/b/0ab38d49/C8HLvyQeqemV2N_iyT8he_ebb91cc4-c9be-478b-9fe2-a5b685209498.mp4',
    sourceFilename:'PRIVATE_JET_MUSE.mp4',
    engine:'seedance',mode:'transform',duration:5,resolution:'720p',audio:false,
    prompt:'Replace the adult woman seated in the supplied original private-jet video with the adult person in the attached identity photograph(s). Preserve the complete original five-second continuous camera movement: a very slow, steady push-in from the seated composition to the face, without cuts or acceleration. Keep the same ivory tailored suit and trousers, beige jet seat, cabin windows, warm interior lighting, centered seated pose, direct gaze, restrained facial microexpressions and minimal natural breathing. Use the identity photographs for the replacement person\'s distinctive facial structure, complexion, hair and body proportions, rather than the original actress\'s identity. Keep exactly one subject, realistic skin and hands, subtle fabric detail and precise shot continuity. No extra people, distorted face, sudden head turns, added gestures, clothing changes or camera shake.'
  }),
  Object.freeze({
    id:'nina-superclub',metadata:Object.freeze({"collection":"Sci-Fi","moods":["Futuristic","Nightlife"],"functions":["Replace Character"],"tags":["superclub","underground","solo"]}),name:'Superclub',category:'SCI-FI / REPLACE CHARACTER',
    description:'Become the protagonist entering a futuristic underground nightclub.',
    posterImage:'https://v3b.fal.media/files/b/0ab39d95/JsX-XZ6S07fEYLcu4Y2tz_frame_0001.webp',
    previewVideo:'https://v3b.fal.media/files/b/0ab39c1d/G4MswxAFm-ZZBmOLR_Wei_output.mp4',
    sourceFilename:'NINA_SUPERCLUB_10S.mp4',
    engine:'seedance',mode:'transform',duration:10,resolution:'720p',audio:false,
    prompt:'Replace only the principal adult woman in the black leather jacket in the supplied original ten-second Superclub video with the adult person from the attached identity photograph(s). Track the same principal subject across the opening rear view entering the raw concrete nightclub, the profile shot facing the illuminated futuristic android and the subsequent red-lit crowd sequence. Keep the exact original ten-second shot sequence, camera movement, pacing, wardrobe, venue, colored light, silhouettes and realistic photographic texture. Use the identity reference for the replacement person’s face, skin tone, hair and proportions rather than copying the original actress’s identity. Preserve the android and other clubgoers as separate unchanged background characters. Natural human body movement and consistent identity across cuts, including profile and back views. Do not replace background people, introduce extra subjects, alter the robot, add captions, change clothing or lighting, or invent extra cuts.'
  }),
  Object.freeze({
    id:'night-drive-duo',metadata:Object.freeze({"collection":"Romance","moods":["Afterhours","Cinematic"],"functions":["Replace Character","Replace Couple"],"tags":["luxury-car","couple","night-drive"]}),name:'Night Drive Duo',category:'AFTERHOURS / REPLACE TWO',
    description:'Enter the luxury backseat scene as two separate characters.',
    posterImage:'https://v3b.fal.media/files/b/0ab39d95/bEZ5esQivpS_9uKQ0Lqle_frame_0001.webp',
    previewVideo:'https://v3b.fal.media/files/b/0ab39bcd/N5m6bBt0VDSBH5hQoq-kY_output.mp4',sourceFilename:'NIGHT_DRIVE_DUO_5S.mp4',
    engine:'seedance',mode:'transform',duration:5,resolution:'720p',audio:false,photoSlots:2,
    prompt:'TWO-SUBJECT TEMPLATE: Replace the adult blonde woman on the LEFT in the original car video ONLY with @Image1. Replace the dark-haired adult man on the RIGHT ONLY with @Image2. These are different people, never blend the identities or swap the subjects. Preserve the black lace top, leather jacket, dark suit and white shirt, black luxury car interior, direct flash lighting, seating positions, expressions, natural interaction and final look at the camera. Keep the exact five-second motion, photographic realism, stable facial features and natural anatomy. No extra characters, clothing alterations, face morphing, or invented camera cuts.'
  }),
  Object.freeze({
    id:'afterhours-kiss',name:'Afterhours Kiss',category:'ROMANCE / REPLACE CHARACTER',
    metadata:Object.freeze({collection:'Romance',moods:['Dreamy','Cinematic','Intimate'],functions:['Replace Character','Replace Couple'],tags:['kiss','couple','romantic','afterhours','vertical']}),
    description:'Step into an intimate cinematic kiss as one or both characters.',
    posterImage:'https://v3b.fal.media/files/b/0ab39d95/mmCmuQ3jBFYw0-ujOymda_frame_0001.webp',
    previewVideo:'https://v3b.fal.media/files/b/0ab39bf6/Yo5h9Ggw7YZlMnm1iG0aA_output.mp4',
    sourceFilename:'AFTERHOURS_KISS_5S.mp4',engine:'seedance',mode:'transform',duration:5,resolution:'720p',audio:false,
    photoSlots:2,selectableRoles:true,
    prompt:'Preserve the original five-second close-up of two adults kissing. The long dark-haired woman is on frame LEFT and the short dark-haired man is on frame RIGHT. Maintain their embrace, kiss, expressions, warm lighting, shot continuity, framing, clothing and genuine photographic texture. Replace only the explicitly selected identities. Do not change the unselected person. No extra people, face morphing, outfit changes, camera cuts or synthetic skin.'
  }),
  Object.freeze({
    id:'backseat-trouble',name:'Backseat Trouble',category:'FASHION / REPLACE COUPLE',
    metadata:Object.freeze({collection:'Fashion Editorial',moods:['Night Flash','Afterhours','Playful'],functions:['Replace Character','Replace Couple'],tags:['rockstar','limousine','couple','laughter','direct-flash','nightlife','fashion-film']}),
    description:'A spontaneous, flash-lit laugh in the back of a limousine after dark.',
    posterImage:'https://v3b.fal.media/files/b/0ab39d95/-zzOkpDEIQ1iyhU2tPi8m_frame_0001.webp',
    previewVideo:'https://v3b.fal.media/files/b/0ab39c9e/UoQwJKVwwiaT6bg2JwgtI_output.mp4',sourceFilename:'BACKSEAT_TROUBLE_5S.mp4',
    engine:'seedance',mode:'transform',duration:5,resolution:'720p',audio:false,
    photoSlots:2,selectableRoles:true,subjectSides:Object.freeze({woman:'right',man:'left'}),
    prompt:'Preserve the single continuous five-second luxury limo video at night. The adult man in a tailored black suit and tie is on frame LEFT. The blonde adult woman in a black evening outfit with long flowing hair is on frame RIGHT. They make eye contact, smile and spontaneously laugh together under direct candid flash photography. Keep their original seats and positions, lively but natural expressions, flash highlights, city lights behind the rear window, dark leather vehicle interior, exact camera framing, movement, realistic clothing, skin texture and body anatomy. Replace only the selected character or characters with the matching supplied identity, preserving the untouched person exactly. No outfit changes, invented shots, face morphs, unrealistic anatomy, new people or fake studio lighting.'
  })
]);
export function getVideoEffect(id){return VIDEO_EFFECTS.find(effect=>effect.id===id)||null;}
export function resolveVideoEffect(id,enabledEngines){
  const effect=getVideoEffect(id);
  if(!effect)return {ok:false,message:'This template is unavailable.'};
  if(!Array.isArray(enabledEngines)||!enabledEngines.includes(effect.engine))
    return {ok:false,message:effect.name+' requires Seedance 2.5 Transform, which is not enabled for this account. Nothing was submitted.'};
  return {ok:true,effect,settings:{
    engine:effect.engine,mode:effect.mode,duration:effect.duration,
    resolution:effect.resolution,audio:effect.audio,prompt:effect.prompt
  }};
}
const PHOTO_TYPES=new Set(['image/jpeg','image/png','image/webp']);
export function validateEffectIdentityPhoto(file){
  if(!file||!PHOTO_TYPES.has(file.type)||!file.size||file.size>20*1048576)
    throw new Error('Choose a JPG, PNG or WebP identity photograph under 20 MB.');
  return file;
}
export function mountVideoEffectsGallery(root,onSelect,onError=()=>{}){
  if(!root||typeof onSelect!=='function')throw Error('Effects gallery needs its container and selection handler.');
  root.replaceChildren();
  const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
    for(const entry of entries){
      const video=entry.target;
      if(entry.isIntersecting){
        if(!video.src){video.preload='auto';video.src=video.dataset.src;}
        if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)video.play().catch(()=>{});
      }else video.pause();
    }
  },{rootMargin:'160px 0px'}):null;
  VIDEO_EFFECTS.forEach((effect,index)=>{
    const card=document.createElement('article');card.className='video-effect-card';card.dataset.effect=effect.id;
    const video=document.createElement('video');video.className='video-effect-card-video';
    video.muted=true;video.loop=true;video.playsInline=true;video.preload='none';video.disablePictureInPicture=true;
    // Browser paints the small real frame while the MP4 buffers, preventing
    // empty black cards and avoiding six eager heavyweight video downloads.
    video.poster=effect.posterImage;
    video.dataset.src=effect.previewVideo;video.setAttribute('aria-hidden','true');video.setAttribute('tabindex','-1');
    if(observer)observer.observe(video);
    const shade=document.createElement('div');shade.className='video-effect-card-shade';shade.setAttribute('aria-hidden','true');
    const marker=document.createElement('span');marker.className='video-effect-card-marker';marker.textContent='TEMPLATE / '+String(index+1).padStart(2,'0');
    const action=document.createElement('button');action.type='button';action.className='video-effect-card-activate';
    action.setAttribute('aria-label','Use '+effect.name+' template');
    const copy=document.createElement('span');copy.className='video-effect-card-copy';
    const category=document.createElement('small');category.textContent=effect.category;
    const title=document.createElement('strong');title.textContent=effect.name;
    const note=document.createElement('span');note.textContent=effect.duration+' SEC · VIDEO / REPLACE';
    copy.append(category,title,note);action.append(copy);
    if(effect.photoSlots===2){
      card.classList.add('video-effect-card-duo');
      if(effect.selectableRoles)card.classList.add('video-effect-card-choice');
      const duo=document.createElement('div');duo.className='video-effect-duo-slots';
      const selectedPhotos=[null,null],photoUrls=[null,null];
      let roleChoice='woman';
      const selector=document.createElement('select');
      if(effect.selectableRoles){
        selector.className='video-effect-role-picker';
        selector.setAttribute('aria-label','Choose character to replace in '+effect.name);
        for(const [value,label] of [['woman','Replace woman'],['man','Replace man'],['both','Replace both']])selector.add(new Option(label,value));
        selector.addEventListener('change',()=>{roleChoice=selector.value;syncSlots();});
      }
      function syncSlots(){
        if(effect.selectableRoles)[...duo.children].forEach((slot,i)=>{slot.hidden=roleChoice!=='both'&&roleChoice!==(i===0?'woman':'man');});
      }
      for(let i=0;i<2;i++){
        const photo=document.createElement('label');photo.className='video-effect-photo-drop video-effect-duo-photo';
        const input=document.createElement('input');input.type='file';input.accept='image/jpeg,image/png,image/webp';
        input.className='video-effect-photo-input';
        const person=i===0?'woman':'man';
        const side=effect.subjectSides?.[person]||(i===0?'left':'right');
        input.setAttribute('aria-label','Upload '+person+' '+side+' identity photograph for '+effect.name);
        const icon=document.createElement('span');icon.className='video-effect-photo-icon';icon.textContent='+';
        const label=document.createElement('span');label.className='video-effect-photo-label';label.textContent=i===0?'WOMAN':'MAN';
        const thumb=document.createElement('img');thumb.hidden=true;thumb.alt=i===0?'Woman reference':'Man reference';
        photo.append(input,thumb,icon,label);
        const usePhoto=next=>{
          try{
            validateEffectIdentityPhoto(next);
            if(photoUrls[i])URL.revokeObjectURL(photoUrls[i]);
            selectedPhotos[i]=next;photoUrls[i]=URL.createObjectURL(next);
            thumb.src=photoUrls[i];thumb.hidden=false;photo.classList.add('has-identity');
          }catch(error){onError(error.message);}
        };
        input.addEventListener('change',()=>{if(input.files?.[0])usePhoto(input.files[0]);});
        photo.addEventListener('dragover',event=>{event.preventDefault();event.dataTransfer.dropEffect='copy';photo.classList.add('is-dragging');});
        photo.addEventListener('dragleave',()=>photo.classList.remove('is-dragging'));
        photo.addEventListener('drop',event=>{
          event.preventDefault();photo.classList.remove('is-dragging');
          if(event.dataTransfer.files?.[0])usePhoto(event.dataTransfer.files[0]);
        });
        duo.append(photo);
      }
      action.addEventListener('click',()=>{
        if(effect.selectableRoles){
          const indexes=roleChoice==='both'?[0,1]:[roleChoice==='woman'?0:1];
          if(indexes.some(i=>!selectedPhotos[i])){onError('Upload '+(roleChoice==='both'?'both photos':roleChoice+' photo')+' first. Nothing submitted.');return;}
          onSelect(effect.id,{photos:indexes.map(i=>selectedPhotos[i]),replace:roleChoice});return;
        }
        if(selectedPhotos.some(photo=>!photo)){
          onError('Add both the WOMAN and MAN photographs to use '+effect.name+'. Nothing was submitted.');return;
        }
        onSelect(effect.id,[...selectedPhotos]);
      });
      if(effect.selectableRoles){card.append(selector);syncSlots();}
      card.append(video,shade,action,marker,duo);root.append(card);return;
    }
    const photo=document.createElement('label');photo.className='video-effect-photo-drop';
    photo.title='Drop your photograph or click to choose';
    const input=document.createElement('input');input.type='file';input.accept='image/jpeg,image/png,image/webp';
    input.className='video-effect-photo-input';input.setAttribute('aria-label','Upload your identity photograph for '+effect.name);
    const icon=document.createElement('span');icon.className='video-effect-photo-icon';icon.textContent='+';
    const label=document.createElement('span');label.className='video-effect-photo-label';label.textContent='YOUR PHOTO';
    const thumb=document.createElement('img');thumb.hidden=true;thumb.alt='Your selected identity photograph';
    photo.append(input,thumb,icon,label);
    let selectedPhoto=null,photoUrl=null;
    const usePhoto=next=>{
      try{
        validateEffectIdentityPhoto(next);
        if(photoUrl)URL.revokeObjectURL(photoUrl);
        selectedPhoto=next;photoUrl=URL.createObjectURL(next);thumb.src=photoUrl;thumb.hidden=false;
        card.classList.add('has-identity');label.textContent='CHANGE PHOTO';
      }catch(error){onError(error.message);}
    };
    input.addEventListener('change',()=>{if(input.files?.[0])usePhoto(input.files[0]);});
    photo.addEventListener('dragover',event=>{event.preventDefault();event.dataTransfer.dropEffect='copy';photo.classList.add('is-dragging');});
    photo.addEventListener('dragleave',()=>photo.classList.remove('is-dragging'));
    photo.addEventListener('drop',event=>{
      event.preventDefault();photo.classList.remove('is-dragging');
      if(event.dataTransfer.files?.[0])usePhoto(event.dataTransfer.files[0]);
    });
    action.addEventListener('click',()=>onSelect(effect.id,selectedPhoto));
    card.append(video,shade,action,marker,photo);
    root.append(card);
  });
}

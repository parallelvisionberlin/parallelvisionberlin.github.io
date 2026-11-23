// Fashion scene templates prepare the existing Image Studio quote flow; never submit or charge.
// Person, garment and the original scene remain three explicit references.
export const FASHION_EFFECTS=Object.freeze([
  Object.freeze({
    id:'night-flash-couture',
    name:'Night Flash Couture',
    collection:'FASHION / NIGHT FLASH',
    posterImage:'./visuals/effects-fashion/night-flash-couture.svg',
    description:'Your person. Your garment. A midnight fashion frame.',
    direction:'Use @Image1 as the scene and composition anchor: a single adult woman seated on the edge of a dark wet street at night, knees raised, wearing a voluminous black coat, with direct camera flash, natural deep shadows and a low candid camera angle. Replace the original subject with the adult PERSON from @Image2, preserving their actual face, skin tone, proportions and recognizable hairstyle. Dress this person in the exact garment design from @Image3, adapting it to their body naturally: preserve the fabric, silhouette, seams, color and garment details. Where the new garment differs from the reference coat, make it wearable while keeping the source pose and dramatic nighttime setting. Keep the same curb, pavement, composition, practical lighting and direct-flash realism; fine texture without heavy added grain or beauty smoothing. One real human, believable hands and legs, correctly fitted garment and no duplicate people or limbs. This is a fashion movie still, not an artificial advertising render.'
  })
]);
export const getFashionEffect=id=>FASHION_EFFECTS.find(e=>e.id===id)||null;
export function validateFashionTemplatePhoto(file){
  if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type)||!file.size||file.size>20*1024*1024)
    throw new Error('Use a JPG, PNG or WebP photograph up to 20 MB.');
  return file;
}
export function mountFashionEffectsGallery(root,onSelect,onError=()=>{}){
  if(!root||typeof onSelect!=='function')throw Error('Fashion Templates need a gallery and preparation handler.');
  const urlPool=new Set();
  const urls=new WeakMap();
  const makeUpload=(title,kind,card,selection,sync)=>{
    const label=document.createElement('label');label.className='fashion-effect-upload';
    const caption=document.createElement('span');caption.className='fashion-effect-upload-caption';caption.textContent=title;
    const symbol=document.createElement('span');symbol.className='fashion-effect-upload-symbol';symbol.textContent='+';
    const preview=document.createElement('img');preview.alt=title+' preview';preview.hidden=true;
    const input=document.createElement('input');input.type='file';input.accept='image/jpeg,image/png,image/webp';input.className='fashion-effect-input';
    input.setAttribute('aria-label','Upload '+kind+' photograph for '+card.name);
    label.append(input,preview,symbol,caption);
    const apply=file=>{
      try{
        validateFashionTemplatePhoto(file);
        const prior=urls.get(input);if(prior){URL.revokeObjectURL(prior);urlPool.delete(prior);}
        const url=URL.createObjectURL(file);urls.set(input,url);urlPool.add(url);
        selection[kind]=file;preview.src=url;preview.hidden=false;
        label.classList.add('has-photo');sync();
      }catch(error){onError(error.message);input.value='';}
    };
    input.addEventListener('change',()=>{if(input.files?.[0])apply(input.files[0]);});
    label.addEventListener('dragover',e=>{e.preventDefault();e.dataTransfer.dropEffect='copy';label.classList.add('drag-over');});
    label.addEventListener('dragleave',()=>label.classList.remove('drag-over'));
    label.addEventListener('drop',e=>{e.preventDefault();label.classList.remove('drag-over');if(e.dataTransfer?.files?.[0])apply(e.dataTransfer.files[0]);});
    return label;
  };
  for(const effect of FASHION_EFFECTS){
    const card=document.createElement('article');card.className='fashion-effect-card';card.dataset.fashionEffect=effect.id;
    const art=document.createElement('img');art.className='fashion-effect-art';art.src=effect.posterImage;art.alt='Source scene: nighttime street fashion with a black coat';art.loading='lazy';art.decoding='async';
    const shade=document.createElement('div');shade.className='fashion-effect-shade';shade.setAttribute('aria-hidden','true');
    const marker=document.createElement('span');marker.className='fashion-effect-marker';marker.textContent='SCENE / 01';
    const uploads=document.createElement('div');uploads.className='fashion-effect-uploads';
    const selection={person:null,garment:null};
    const use=document.createElement('button');use.type='button';use.className='fashion-effect-use';use.disabled=true;use.textContent='Add person + garment';
    const sync=()=>{use.disabled=!(selection.person&&selection.garment);use.textContent=use.disabled?'Add person + garment':'Prepare this look';};
    uploads.append(makeUpload('PERSON','person',effect,selection,sync),makeUpload('GARMENT','garment',effect,selection,sync));
    const copy=document.createElement('div');copy.className='fashion-effect-copy';
    const eyebrow=document.createElement('small');eyebrow.textContent=effect.collection;
    const heading=document.createElement('strong');heading.textContent=effect.name;
    const caption=document.createElement('span');caption.textContent='IMAGE / PERSON + GARMENT + SCENE';
    copy.append(eyebrow,heading,caption);
    use.addEventListener('click',()=>{if(selection.person&&selection.garment)onSelect(effect.id,{...selection});});
    card.append(art,shade,marker,uploads,copy,use);root.append(card);
  }
  return ()=>{for(const url of urlPool)URL.revokeObjectURL(url);urlPool.clear();};
}

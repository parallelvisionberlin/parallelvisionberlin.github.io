import {makeupGenerationReference} from './beauty-makeup-references.js?v=20261128-ref-separation1';
import {hairGenerationReference} from './beauty-hair-references.js?v=20261201-hair1';
import {archiveHairInstructions,beautyChoiceMap,beautyLookCatalog} from './beauty-look-catalog.js?v=20261201-hair1';
// Auto follows the uploaded photo's shape using the nearest supported provider aspect ratio.
export function beautyAutoRatio(sourceWidth,sourceHeight,model='seedream'){
 const width=Number(sourceWidth),height=Number(sourceHeight);
 if(!(width>0&&height>0&&Number.isFinite(width)&&Number.isFinite(height)))return '16:9';
 const ratios=model==='seedream55'?['1:1','4:3','3:4','16:9','9:16','3:2','2:3','21:9']:['1:1','4:3','3:4','16:9','9:16','3:2','2:3','4:5','5:4','21:9','9:21','2:1','1:2','3:1','1:3'];
 return ratios.reduce((best,ratio)=>{
  const [w,h]=ratio.split(':').map(Number),[bw,bh]=best.split(':').map(Number);
  return Math.abs(Math.log(width/height/(w/h)))<Math.abs(Math.log(width/height/(bw/bh)))?ratio:best;
 },'1:1');
}
export const BEAUTY_PROMPT_PREFIX='Beauty Studio portrait edit.';
const makeup=beautyChoiceMap('makeup');
const hair=beautyChoiceMap('hair');
const skin=beautyChoiceMap('skin');
// Light and Color only extend the existing portrait-edit prompt. Original contributes
// nothing, preserving byte-identical legacy prompts and quote validation by default.
const light=beautyChoiceMap('light');
const color=beautyChoiceMap('color');
// The same ordered list binds each prompt role to its uploaded asset.
export function beautyReferenceAssets({makeup='editorial',hair='keep',hairColor='keep',strength=50}) {
 if (Number(strength) === 0) return [];
 const assets=[];
 if (makeup !== 'keep') {
  const option=makeupGenerationReference(makeup);
  assets.push({...option,key:'makeup-'+makeup});
 }
 if (hair !== 'keep' && !Object.hasOwn(archiveHairInstructions,hair)) {
  assets.push({...hairGenerationReference(hair,'hairstyle'),key:'style-'+hair});
 }
 if (hairColor !== 'keep') assets.push({...hairGenerationReference(hairColor,'color'),key:'color-'+hairColor});
 return assets;
}
export function beautySettings({makeup:makeupId='editorial',lipColor='keep',lipFinish='keep',hair:hairId='keep',hairColor='keep',skin:skinId='natural',light:lightId='keep',color:colorId='keep',strength=50,direction='',model='seedream',resolution,aspectRatio='4:5',sourceWidth=0,sourceHeight=0,filename='Your photo'}={}){
 const value=Number(strength),selectedResolution=resolution??(model==='seedream55'?'1.5k':'1k');
 if(!Object.hasOwn(makeup,makeupId)||(!Object.hasOwn(hair,hairId)&&!Object.hasOwn(archiveHairInstructions,hairId))||!Object.hasOwn(skin,skinId)||!Object.hasOwn(light,lightId)||!Object.hasOwn(color,colorId)||!Number.isInteger(value)||value<0||value>100)throw Error('Choose valid beauty settings.');
 if(!['seedream55','seedream','seedream-pro','flash'].includes(model)||!(model==='seedream55'?['1k','1.5k','2k']:['1k','2k']).includes(selectedResolution)||!['4:5','1:1','3:4','9:16','auto'].includes(aspectRatio))throw Error('Choose valid image settings.');
 if(model==='seedream55'&&aspectRatio==='4:5')throw Error('Seedream 5.5 does not support 4:5. Choose 3:4 or Auto.');
 const extra=String(direction).trim();if(extra.length>1500)throw Error('Keep the extra direction within 1,500 characters.');
 const makeupChoice=value>0&&makeupId!=='keep'?beautyLookCatalog.makeup.find(c=>c.id===makeupId):null;
 const makeupReference=makeupChoice?makeupGenerationReference(makeupChoice.id):null;
 const shades={nude:'nude','classic-red':'classic red',berry:'berry'};
 const finishes={satin:'satin',matte:'matte',gloss:'glossy'};
 if((lipColor!=='keep'&&!Object.hasOwn(shades,lipColor))||(lipFinish!=='keep'&&!Object.hasOwn(finishes,lipFinish)))throw Error('Choose valid lip settings.');
 const customLips=value>0&&(lipColor!=='keep'||lipFinish!=='keep');
 let makeupDirection=makeup[makeupId];
 if(customLips){
  const base=makeupReference?'Match the '+makeupChoice.label+' makeup in Reference 2 on the eyes, cheeks and lips. Preserve the natural lip outline and proportions of the person in Reference 1.':'Keep the original makeup everywhere except the lips.';
  const origin=makeupReference?'Reference 2':'the original photograph';
  const shade=lipColor==='keep'?'Preserve the lip colour from '+origin+'.':'Use '+shades[lipColor]+' lip colour.';
  const finish=lipFinish==='keep'?'Preserve the lip finish from '+origin+'.':'Use a '+finishes[lipFinish]+' lip finish.';
  makeupDirection=[base,shade,finish].join(' ');
 }
 const hairShade=hairGenerationReference(hairColor,'color');
 const styleRef=hairId!=='keep' && !Object.hasOwn(archiveHairInstructions,hairId);
 let hairDirection=Object.hasOwn(hair,hairId)?hair[hairId]:archiveHairInstructions[hairId];
 if (hairShade && hairId==='keep') hairDirection='Preserve the original haircut, hairstyle, length and texture.';
 if (hairShade && !styleRef && hairId!=='keep') hairDirection=hairDirection.replace(' without changing its colour','').replace('length and colour','length').replace('length, hairline and colour','length and hairline');
 if (styleRef && !hairShade) hairDirection+=' Preserve the original hair colour from Reference 1.';
 if (hairShade) hairDirection+=' Apply '+hairShade.label.toLowerCase()+' hair colour only.';
 const prompt=[BEAUTY_PROMPT_PREFIX,(colorId==='mono'&&value>0?'Edit the supplied photograph of this same person. Preserve their identity, facial structure, age, relative skin luminance, body proportions, pose and background. Apply the requested monochrome treatment without changing identity. Do not add a veil, clothing, jewellery or props unless explicitly requested.':'Edit the supplied photograph of this same person. Preserve their identity, facial structure, age, skin tone, body proportions, pose and background. Make only the requested beauty changes. Do not add a veil, clothing, jewellery or props unless explicitly requested.'),
 value===0?'Keep the original look without an intentional transformation.':[makeupDirection,colorId==='mono'?hairDirection.replace(/hair colour/g,'relative hair tone').replace(/colour/g,'relative tonal value'):hairDirection,skin[skinId],`Look intensity: ${value}/100; scale the beauty changes accordingly.`].join(' '),
 value===0?'':[light[lightId],color[colorId],lightId!=='keep'||colorId!=='keep'?`Apply the requested lighting and colour at ${value}/100 intensity. These settings do not change makeup, hairstyle, facial structure, clothing or background objects.`:''].filter(Boolean).join(' '),
 'Believable fashion photography, realistic skin and hair; no plastic smoothing or reshaped anatomy.',extra&&value>0?`Additional direction: ${extra}`:''].filter(Boolean).join('\n');
 // Resolve Auto before quoting so the provider's reference-edit fallback cannot silently force 16:9.
 const quotedAspectRatio=aspectRatio==='auto'?beautyAutoRatio(sourceWidth,sourceHeight,model):aspectRatio;
 const referenceRoles=[{name:String(filename).slice(0,160),role:'base',note:'Use Reference 1 as the sole source of facial identity. Keep the exact person, facial features, skin tone, pose, framing, clothes and background. Preserve original lighting unless the Light control requests a change.'}];
 if(makeupReference)referenceRoles.push({name:'ALTER makeup: '+makeupChoice.label,role:'custom',note:customLips?'Transfer only makeup onto Reference 1. Follow the explicit lip instructions for colour and finish. '+(styleRef||hairShade?'Ignore the makeup reference’s hair.':'Preserve the identity, hair, lighting and background of Reference 1.'):'Transfer only the precise makeup on this face onto Reference 1. Match makeup colour, placement, shape, edges, blending and finish. Never copy the reference face, anatomy, hair, skin, lighting or background.'});
 if (value>0 && (styleRef || hairShade)) {
  const exclude=' Never transfer the reference person’s identity, facial features, makeup, clothing, background or lighting.';
  if (styleRef) referenceRoles.push({name:'ALTER hairstyle: '+hairId,role:'custom',note:'Transfer only the hairstyle silhouette, length and texture onto the person in Reference 1. Ignore this reference’s hair colour.'+exclude});
  if (hairShade) referenceRoles.push({name:'ALTER hair color: '+hairShade.label,role:'custom',note:'Use only the hair colour from this image. Ignore its haircut, hair shape and texture.'+exclude});
 }
 return {type:'image',mode:'image',engine:model==='seedream-pro'?'seedream':model,referenceMode:'base',prompt,resolution:selectedResolution,aspectRatio:quotedAspectRatio,outputFormat:'png',referenceRoles};
}
export function validateBeautyQuote(quote,settings,sourceId,at=Date.now(),additionalSources=[]){
 if(typeof quote?.id!=='string'||!quote.id||quote.id.length>100||!Number.isSafeInteger(quote.creditCost)||quote.creditCost<1||!Number.isFinite(quote.expiresAt)||quote.expiresAt<=at)throw Error('The server could not confirm a current credit price. Nothing was generated.');
 const ids=[sourceId,...(Array.isArray(additionalSources)?additionalSources:additionalSources?[additionalSources]:[])];
 const expectedCount=settings.referenceRoles?.length;
 if(expectedCount!==ids.length || ids.some(id=>typeof id!=='string'||!id) || new Set(ids).size!==ids.length)throw Error('The reference list did not match the selected look. Nothing generated.');
 const returned=quote.settings;
 if(returned?.referenceMode!=='base'||returned.referenceRoles?.length!==expectedCount||
    settings.referenceRoles.some((expected,index)=>{
     const actual=returned.referenceRoles[index];
     return actual?.role!==expected.role||actual.note!==expected.note;
    }))throw Error('The quote did not preserve the base photo and its reference instructions. Nothing was generated.');
 if(!returned||returned.type!=='image'||returned.mode!=='image'||returned.engine!==settings.engine||returned.prompt!==settings.prompt||returned.resolution!==settings.resolution||returned.aspectRatio!==settings.aspectRatio||returned.referenceSourceIds?.length!==ids.length||ids.some((id,i)=>returned.referenceSourceIds[i]!==id))throw Error('The price did not match this photograph and these settings. Nothing was generated.');
 return quote;
}

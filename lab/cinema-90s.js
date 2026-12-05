// Owner-approved 90s Cinema V2: one public ID, two unchanged photographic style sources.
export const CINEMA_90S=Object.freeze({
  "id": "90s-cinema",
  "name": "90s Cinema",
  "category": "Cinema",
  "preview": "/lab/mood-references/90s-cinema/02-apartment.webp",
  "previewFull": "/lab/mood-references/90s-cinema/02-apartment.webp",
  "description": "Observational 35mm cinema, organic grain and source-adaptive color",
  "direction": "Authentic 1990s analog cinema, photographed on 35mm color-negative motion-picture film. Observational cinematography, emotionally grounded realism, spontaneous and imperfect compositions, rich chromatic shadows, natural color separation, organic film grain, subtle optical softness, gentle highlight halation and smooth tonal transitions.\n\nPreserve realistic skin texture, natural imperfections, believable materials and atmospheric depth. Use available daylight, practical interior lighting, mixed color temperatures and environmental reflections when appropriate to the requested scene.\n\nAllow rich reds, muted cyan, deep greens, warm amber and natural skin tones without forcing a fixed color palette or golden-hour treatment. Lighting and color must respond naturally to the user’s subject, environment and narrative.\n\nThe result should feel like an authentic frame from an independent 1990s motion picture rather than a contemporary fashion advertisement, digital beauty campaign or artificial vintage filter.\n\nUse reference images exclusively for photographic language, film response, grain, contrast, optical character and atmospheric qualities.\n\nPreserve the user’s requested subject, identity, pose, clothing, composition, location, narrative and historical period. Do not introduce people, objects, nudity, vehicles or environments from the style references unless explicitly requested.\n\nAvoid excessive digital sharpness, plastic skin, HDR processing, artificial cinematic color grading, exaggerated golden backlighting, glossy commercial aesthetics, artificial lens flares, fake film borders, sprocket holes, scratches, excessive dust, text, watermarks and decorative overlays.",
  "subtle": "1–34% / QUIET FILM: slight emulsion grain and subtle optical softness; preserve natural source color and light.",
  "moderate": "35–75% / MOODY FILM: richer chromatic shadow detail, organic grain and film-print tonality; adapt contrast and color to actual light.",
  "intense": "76–89% / STRONG CINEMA: richer film density, coherent color separation, tactile midtones and restrained halation at existing highlights.",
  "climax": "90–100% / MAXIMUM BELIEVABLE CINEMA: strongest credible film density, organic grain and optical response; keep the subject naturally integrated with the background. Never create glowing rim outlines, invented lights or forced period props.",
  "avoid": "Artificial digital polish, plastic skin, HDR, fixed golden grading, new light sources, copied reference content, borders, sprocket holes, scratches, excessive dust, text or overlays",
  "compact": "Authentic 1990s independent cinema on 35mm color-negative film. Observational realism, natural skin and materials, organic grain, rich chromatic shadows, subtle lens softness and gentle highlight halation. Respond to actual light, subject and narrative; never force warm backlight, a fixed palette or a retro setting. Style photos guide optics only, never people, clothing, nudity, vehicles, composition or place. Honor explicit user direction and assigned reference roles. No plastic skin, HDR, commercial polish, invented flares, borders, sprocket holes, dust, scratches, text or overlays.",
  "compactAvoid": "HDR, plastic skin, invented lights, forced color casts, copied reference content, fake borders, scratches or overlays",
  "hover": "/lab/mood-references/90s-cinema/01-car-interior.webp",
  "mobilePreview": false
});
export const CINEMA_90S_REFERENCES=Object.freeze([
  {file:'01-car-interior.webp',url:CINEMA_90S.hover,sha256:'24a07e5a284c17e22dde901dacf16e23e4dc39df2e3bfa12ba499dacfdde3dd3',note:'Optics only: chromatic shadows, layered reflections, color response and film grain. Never copy vehicles, signage or period.'},
  {file:'02-apartment.webp',url:CINEMA_90S.preview,sha256:'03dd7a6ca1ed5119c711894a61166b58f84168550d48c464c78181288293bbee',note:'Optics only: natural skin, tonal depth, film texture and directional light. Never copy the person, nudity, clothing, room or pose.'}
].map(ref=>Object.freeze({...ref,type:'image/webp',label:Object.freeze({name:'90s Cinema style - '+ref.file,role:'style',note:ref.note})})));
export const CINEMA_90S_STYLE_ENGINES=Object.freeze(['gptimage','seedream55','seedream','seedreamlite','gemini','gemini21','qwen3','krea3']);
export function cinema90sCustomerReferenceLimit(engine){return CINEMA_90S_STYLE_ENGINES.includes(engine)?(engine==='qwen3'?1:engine==='krea3'?2:8):null;}
export function prepareCinema90s(input='',amount=60,{engine='seedream',referenceCount=0,referenceMode='base',hasBase=undefined}={}){
  const original=String(input||'').trim();
  const intensity=Math.max(1,Math.min(100,Math.round(Number(amount)||60)));
  const count=hasBase===undefined?referenceCount:(hasBase?1:0);
  if(engine==='soul2'&&(count>1||referenceMode==='references'))return {prompt:original,metadata:{},error:'90s Cinema on PV Still accepts one Base photograph and an optional trained Soul ID.'};
  const limit=engine==='seedreamlite'?3000:engine==='soul2'?3500:5000;
  const strength=intensity<=34?CINEMA_90S.subtle:intensity<=75?CINEMA_90S.moderate:intensity<=89?CINEMA_90S.intense:CINEMA_90S.climax;
  const guard='Source light is authoritative unless explicitly edited; preserve its direction and physical logic. Keep person and environment in one coherent exposure, without added film frames, perforations, light leaks or scratches.';
  const preserve=count&&referenceMode!=='references'?'Base and assigned customer reference roles govern identity, anatomy, expression, clothing, coverage, pose, composition, camera, environment and era. Explicit user edits take priority.':'With text or reference-only input, follow the requested subject, assigned roles, composition, location and era; style sources never become a Base.';
  const soul=engine==='soul2'?'If a trained Soul ID is explicitly selected, it controls person identity while the Base supplies pose, clothing, composition and scene; otherwise preserve Base identity. Use the text treatment only, without curated style photographs.':'';
  const prompt=[original,'PV LAB MOOD / 90s Cinema: '+(engine==='seedreamlite'?CINEMA_90S.compact:CINEMA_90S.direction),guard,preserve,soul,'CINEMA STRENGTH '+intensity+'/100: vary film response only. '+strength].filter(Boolean).join('\n\n');
  return {prompt,metadata:{moodId:'90s-cinema',moodIntensity:intensity,moodOriginalPrompt:original},error:prompt.length>limit?'Direction and Mood exceed '+limit.toLocaleString('en-US')+' characters by '+(prompt.length-limit).toLocaleString('en-US')+'. The Mood stays unchanged; shorten your direction.':!original&&!count?'Describe a subject or add an image before generating with a mood.':''};
}
// Hover is presentation-only; never add a reference to the customer workspace.
export function bindCinema90sHover(card,image){
  if(!image)return;
  let hovered=false,ready=false;
  const alternate=new Image();
  alternate.onload=()=>{ready=true;if(hovered)image.src=CINEMA_90S.hover;};
  card.addEventListener('mouseenter',()=>{if(!window.matchMedia('(hover: hover) and (pointer: fine)').matches)return;hovered=true;if(ready)image.src=CINEMA_90S.hover;else if(!alternate.getAttribute('src'))alternate.src=CINEMA_90S.hover;});
  card.addEventListener('mouseleave',()=>{if(hovered){hovered=false;image.src=CINEMA_90S.preview;}});
}

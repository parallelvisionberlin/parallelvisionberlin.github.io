import {WON_KAR_NIGHT,prepareWonKarNight} from './won-kar-night.js?v=20261106v1';
import {MOOD_DISCOVERY_GROUPS,moodDiscoveryGroup,moodDiscoveryDisclosure} from './mood-discovery-taxonomy.js?v=20261121-groups1';
import {prepareSoulNightFlash} from './night-flash-soul.js?v=20261106v1';
import {EIGHTIES_TAPE_RECIPE} from './80s-film-recipe.js?v=20261024v3';
import {prepareDreamBlurBasePrompt} from './dream-blur-base.js?v=20261024v1&dreamBlurExposure=20261102v2';
import {HONG_KONG_FILM_FINISH,filmFinishSettings,createFilmFinishControls} from './film-finish.js?v=20261013-green-preserving-v3&hkRestore=20261018v1&hkFilmV8=20261019&hkLight=20261021v10&hkCinema=20261025v1&seedream55=1';
import {HONG_KONG_VARIANTS,hongKongVariant} from './hong-kong-variants.js?v=20261018-user-originals2&hkRestore=20261018v1&hkFidelity=20261018v2&hkCinema=20261025v1';
/* PV Lab Moods V1. Editorial generation directions, not pixel filters. */
const NIGHT_FLASH_HEADER='NIGHT FLASH / AUTHENTIC PAPARAZZI-EDITORIAL PHOTOGRAPHY. ';
const NIGHT_FLASH_LIGHT='with bold, bare frontal on-camera flash: the flash sharply freezes the real subject, creates crisp directional cast shadows and brilliant but controlled specular highlights on actual skin, hair, leather, metal and glass, then falls off quickly into deep underexposed ambient darkness. Real night photography, not a pasted lighting filter. Let existing practical lights and naturally reflective surfaces retain selective detail in the black background. Give the image spontaneous early-2000s fashion-party / street-arrival energy';
const NIGHT_FLASH_FINISH='fine integrated color-negative film grain, restrained source-bound halation, organic shadow texture, natural pores and tactile fabrics. KEEP THE CUSTOMER BASE PHOTOGRAPH AUTHORITATIVE: identical recognizable face, age, facial structure, expression, hair, natural skin tone, body proportions, person count, exact outfit and skin coverage, primary pose, viewing direction, camera distance, lens perspective, framing, crop and defining scene geometry. Relight the existing subject and environment coherently, including daylight-to-night where requested, without replacing the person, costume, location or composition. Explicit user-authored changes take priority; do not infer a new outfit, pose, vehicle, street, rain or extra person.';
const ALL_MOODS=Object.freeze([
  {
    "id": "dream-blur",
    "name": "Dream Blur",
    "category": "Analog",
    "preview": "/lab/mood-previews/dream-blur-cover-20261024.webp",
    "description": "Original-frame long exposure, intimate analog film grain and imperfect light leaks",
    "defaultIntensity": 80,
    "direction": "DREAM BLUR V2 / REAL ANALOG RE-EXPOSURE. When a Base photo is provided, EDIT its original photographic moment. LOCK PEOPLE AND PLACE: same face, hair, anatomy, people count, pose, gaze, wardrobe, skin coverage, camera viewpoint, subject scale, crop, objects and architecture. A full-body image remains full-body; a rear view remains rear-facing. At 70–89%, including the default 80%, CHANGE THE LIGHT THROUGH THE WHOLE IMAGE: real handheld slow-shutter streaks come from existing practical lights, windows and reflections, drifting through foreground, people AND background. Transform contrast, exposure, shadows and optical softness enough to look genuinely re-photographed, not like a few added blue streaks. Keep facial identity recognizable and physical geometry intact. FILM: tactile late-1980s/1990s pushed 35mm color negative with uneven embedded emulsion grain on skin, fabric and shadows, dye drift, lens halation, restrained fringing, imperfect highlight shoulder and rich textured blacks. Source-adaptive color: follow original light and explicit direction, whether tungsten amber, red, sodium gold, green, neutral daylight, cobalt/cyan or mixed. Four Style photos demonstrate optics ONLY; never copy their faces, outfits, places or mandatory blue color. Avoid Gaussian blur, lasers, graphic ribbons, uniform blue overlay, new people, face overlays or rebuilt environment. One believable imperfect exposure.",
    "routing": "READ THE BASE FIRST. PORTRAIT -> original face location, camera distance and expression remain; streak light through existing highlights, never overlay a larger eye or head. FULL BODY -> retain whole body, pose, background and crop exactly, with light passing in front or behind. REAR VIEW -> keep rear view, no facial reconstruction. ARCHITECTURE -> retain room and objects, only change exposure behavior. NO BASE -> follow the text prompt; 16:9 framing. Style photos never supply subjects or settings.",
    "subtle": "1–34%: gentle physical light drag, analog soft focus and integrated high-ISO 35mm grain; source framing unchanged.",
    "moderate": "35–69%: clear source-bound handheld streaks, altered highlight exposure, imperfect film color separation, source-colored halation and embedded grain; same place and subject.",
    "immersive": "70–89%: pronounced natural shutter drag THROUGH the scene, changing actual highlights, contrast, halation and atmosphere across people AND surroundings; source-colored light, dense embedded emulsion grain and deep textured blacks. Preserve identity and physical geometry.",
    "intense": "90–99%: long imperfect light trails and intense film damage-like highlight bloom; KEEP same person, entire pose, camera distance, crop and location.",
    "climax": "100%: maximum real shutter streaks, light leaks, halation and pushed-film texture OVER THE SAME FRAMING. The original face, body orientation, wardrobe, scene and number of people remain. Never recrop, insert another face or stage a different photograph.",
    "compact": "DREAM BLUR V2: EDIT original exposure, not subject. Preserve same face, people, body, pose, outfit, crop, camera and location. Genuine slow-shutter light drag across foreground, subject AND setting from existing lamps, windows and reflections; visibly transform exposure and atmosphere, never merely blur edges. Retro 1980s/1990s pushed-35mm scan, embedded uneven grain, physical halation, imperfect dye drift and deep textured blacks. Follow source light whether amber, red, daylight, green, blue or mixed. The four Style photos guide OPTICS ONLY, never identity, scene or a mandatory cyan palette.",
    "compactRouting": "BODY -> keep full body and original view; FACE -> same scale and position; ROOM -> same furniture and perspective; TEXT ONLY -> follow subject, 16:9.",
    "compactSubtle": "minor directional light streaks, old-film grain and softly exposed highlights",
    "compactModerate": "realistic light dragging, aged film texture and analog soft focus",
    "compactImmersive": "strong source-bound light leaks with source frame unchanged and dense 35mm grain",
    "compactIntense": "large practical streaks and deep film shadows; no new crop or subject",
    "compactClimax": "maximum analog motion and grain over original composition, never replace image",
    "avoid": "different person or face, superimposed giant eyes, inserted portrait overlays, changed viewpoint or image crop, newly invented places, scene replacement, additional people, altered body proportions, different clothing, face beautification, airbrush skin, modern sterile digital rendering, uniformly blue tones, neon laser graphics, digital vector streaks, pasted noise overlay, fake film borders, duplicate anatomy, lettering",
    "compactAvoid": "new face, face overlay, altered crop, body change, new location, different outfit, digital lasers, modern glossy plastic skin, flat tint, pasted noise"
  },
  {
    "id": "midnight-reverie",
    "name": "Midnight Reverie",
    "category": "Cinema",
    "preview": "/lab/mood-previews/midnight-reverie-original-20261011.png",
    "description": "Slow-sync flash, cobalt afterglow and dreamlike 35mm night film",
    "defaultIntensity": 82,
    "direction": "MIDNIGHT REVERIE V2 / SLOW-SYNC FLASH MEMORY. One physical-looking 35mm night photograph, not a blue filter. CAPTURE: a short soft near-axis flash freezes the SAME real face, eyes, skin, hair and clothes, with slightly burned creamy glints and quick natural falloff. A slower ambient shutter exposes vivid cobalt-blue/cyan light in the actual surrounding room, street or background, recording humid luminous air and tiny directional afterimage streaks on moving lights, reflections and loose hair tips. The flash holds a clear face; the blue ambient supplies the moving dream. Relight a clean daylight photograph into physically believable nocturnal exposure across subject AND setting, not just cooler white balance. If an existing flash already makes beautiful warm hot highlights, preserve them rather than double-flash; add nocturnal blue ambient and optical diffusion behind. OPTICS: Black-Pro-Mist-like bloom around real lamps/windows, wide cyan light scatter into depth, soft focus falloff toward outer edges, near-white hot light-source centers, creamy highlight shoulder, visible fine organic pushed-35mm grain and shadow texture. COLOR: saturated cobalt/azure and blue-turquoise ambient against deep petrol-black pockets, with restrained warm flash on real skin and existing amber/red practicals. Keep eyes, lips, identity and materials legible; background and moving reflections may blur, the face must not. Preserve original person, body, wardrobe, camera, composition and recognizable location.",
    "subtle": "1–34%: a faint flash-kiss, blue ambient depth, real practical diffusion and fine film; eyes clear.",
    "intense": "90–99%: narcotic intense cobalt-cyan air, flash-frozen realistic skin, deep blacks, luminous soft bloom and moving-light afterimages; no body blur.",
    "avoid": "uniform cyan cast, global blur, face duplication or double exposure, AI plastic skin, beauty retouch, invented lights or people, added cars/rain, glow outlines, underwater look, greenwashed skin, flat daylight unchanged, impossible anatomy, noisy overlay, film borders, text",
    "routing": "VISUAL SCENE ROUTING from the Base: DAY/FLAT INTERIOR: dim whole room into blue nighttime, shape one soft flash-pop on person with credible shadows and cobalt practical glow behind. EXISTING FLASH: retain hot realistic frontal flash imprint; expose blue ambient and background afterglow, no duplicate flash. DARK INTERIOR/NIGHT PRACTICAL: actual lamp or window becomes a strong soft cyan halo, dark areas stay dark. PORTRAIT: eyes and face crisp, motion drag only on hair tips and background. EXTERIOR: trailing moving lights and dimensional cold air, no invented rain or cars. Single generated exposure, not multiple calls.",
    "compact": "MIDNIGHT REVERIE V2: one slow-sync flash night portrait. Short soft flash freezes original person's face, eyes, skin and outfit; longer cobalt-blue/cyan ambient exposure makes real lamps bloom into humid blue air and moving background lights leave delicate trails. Warm lightly burned flash highlights versus deep petrol-black shadows, strong optical diffusion, mild peripheral lens softness and tactile 35mm grain. Relight flat daylight into night across subject AND setting, never a plain blue cast or doubled body. Preserve identity, camera, clothes and place.",
    "compactRouting": "SCENE: DAY/FLAT -> blue-night room relight plus soft flash imprint; ALREADY FLASHED -> keep warm flash and add blue ambient drag; NIGHT LAMP -> cyan source-bound haze, black gaps; PORTRAIT -> eyes crisp, only moving lights and hair tips smear. No new scene.",
    "ultra": "MIDNIGHT V2: soft flash freezes face while slower cobalt ambient makes cyan practical-light haze and moving background trails. Creamy burned glints, black gaps and film grain, no global blur.",
    "ultraRouting": "DAY -> nocturnal blue room; FLASH -> retain warm flash, add cobalt ambient; LAMP -> source glow; keep same eyes, anatomy, clothes, place.",
    "moderate": "35–69%: obvious flash-frozen subject against saturated cobalt/turquoise night in the same room, strong practical light haze, soft background shutter trails, warm natural skin. Not merely cool white balance.",
    "immersive": "70–89%: voluptuous electric cobalt memory with creamy sharp flash-lit face, deep blue humid glow from actual lamps/windows, trailing distant lights, fine 35mm grain and delicate lens-edge softness, eyes intact.",
    "climax": "100%: sublime cobalt flash dream, near-axis flash freezes real expressive face and warm glints while long blue ambient exposure radiates humid light and drifting highlights behind. Dense blue spatial haze, soft optical highlights, analog grain, no duplicated face or underwater effect.",
    "compactSubtle": "subtle flash, azure night background, real face",
    "compactModerate": "clear warm flash on subject, strong cyan room haze, gentle motion in distant lights",
    "compactImmersive": "vivid cobalt night and soft frozen flash, radiant lamps, sharp eyes, 35mm",
    "compactIntense": "intense blue light source bloom, amber flash accents, dark blacks, only background blur",
    "compactClimax": "maximum flash-frozen subject + radiant cobalt humid light, afterimages behind, single sharp face",
    "ultraSubtle": "faint flash + cobalt ambient",
    "ultraModerate": "flash-frozen person + vivid cyan room",
    "ultraImmersive": "intense cobalt practical haze, sharp real face",
    "ultraIntense": "cyan source bloom, flash and moving light trails",
    "ultraClimax": "maximum blue flash dream, sharp person",
    "compactAvoid": "uniform blue or green paint, blurred eyes, double faces, invented lamps, replacement scene or clothes, CGI neon"
  },
  {
    "id": "hong-kong-nights",
    "name": "Hong Kong Nights",
    "category": "Cinema",
    "preview": "https://d2ol7oe51mr4n9.cloudfront.net/user_36QWljeNVgnwNMkZtgtVQjVUBoW/e06ac253-47c4-47b4-80e0-b90df2949f45.png",
    "description": "Nocturnal movie light, green humid fog, wet streets and dark cinematic edges",
    "direction": "Dreamlike 1990s Hong Kong night-film photography. Turn the light into a believable dark, moody film scene, not a flat green filter. Cinematic darkened frame edges, deep neutral shadow pockets, warm believable skin and rare red or amber practicals. Visible translucent petrol-green mist hangs in distant air and near backlit real light sources or existing windows, never sprayed over the subject. Night exteriors show convincing rain-slick existing pavement with broken tungsten and green reflections, even if originally dry; do not invent streets, lamps or a rainstorm. Indoors the furniture and floor stay dry; atmospheric humidity can appear through an existing window. Two photographic references guide optical night depth and humid street reflections, never their people, cars, signs or locations. Preserve the original Base person, clothing, camera, framing and architecture. Organic pushed 35mm texture without plastic green faces, graphic borders or pasted fog.",
    "subtle": "Restrained film-night light, dark corners, faint source-lit green humid depth and outdoor surface sheen. Preserve original people, geometry and clothing.",
    "intense": "At high intensity deepen existing shadow pockets and movie-night edge falloff, reveal stronger translucent green backlit fog in the background and gleaming wet exterior reflections, while keeping warm skin and precise architecture. No painted teal filter or indoor rain.",
    "avoid": "flat teal LUT, plastic green faces, copied reference people or locations, invented cars or neon, indoor rain or wet furniture, opaque pasted-on fog, graphic black borders or letterbox bars, coarse noise, blurred eyes, harsh sharpening, changed clothing, poses, faces or architecture",
    "defaultIntensity": 60
  },
  {
    "id": "night-flash",
    "name": "Night Flash",
    "category": "Fashion",
    "preview": "/lab/mood-previews/hd/night-flash-20261011.jpg",
    "previewFull": "/lab/mood-bank/2026-10-11/night-flash/originals/night-flash.png",
    "description": "Raw after-dark paparazzi fashion photography",
    "direction": NIGHT_FLASH_HEADER+"Make one physically credible after-dark fashion photograph "+NIGHT_FLASH_LIGHT+", sophisticated styling, a slightly imperfect documentary 35mm framing, "+NIGHT_FLASH_FINISH,
    "subtle": "1–34%: a restrained but recognizable direct-flash exposure, crisp believable shadows, slightly darker ambient falloff, subtle integrated 35mm grain and richer natural blacks. Keep the source face, outfit, body, pose, original location and framing unchanged.",
    "intense": "76–100%: dramatic physically believable hard frontal flash, luminous sharp subject detail, fast falloff into deep near-black night, punchy real reflective highlights, rich textured shadow pockets and clearly photographic analog 35mm grain. Intensify the light and camera response, not the person. Preserve the exact Base identity, expression, hairstyle, outfit, proportions, pose, subject count, crop and scene structure.",
    "avoid": "changed identity, facial features, expression, outfit, body, pose, crop, location or extra people; plastic or airbrushed skin, smoothing filters, fake gloss, fake paparazzi text, watermarks, tabloid graphics, cyberpunk neon, artificial street replacement, invented rain or cars, hard fake glow, excessive bloom, gritty grunge styling, smeared makeup, CGI or HDR finish, fake film borders, coarse pasted noise, flat grey blacks, crushed face detail, anatomy distortions",
    "defaultIntensity": 100,
    "fixedIntensity": true
  },
  {
    "id": "fisheye-2000",
    "name": "Fisheye 2000",
    "category": "Fashion",
    "preview": "/lab/mood-references/fisheye-2000/01-analog-daylight.webp",
    "previewFull": "/lab/mood-references/fisheye-2000/01-analog-daylight.webp",
    "description": "True fisheye perspective, raw Y2K street fashion and direct flash",
    "defaultIntensity": 75,
    "direction": "FISHEYE 2000 / ORIGINAL STREET-FASHION BRIEF. Face: use the uploaded identity photograph as main visual reference if provided. Keep exactly the same face, bone structure, expression and natural skin tone, with sharply illuminated but real skin, no personality changes. Pose: two young city-dwellers in a close-range editorial frame when no Base specifies otherwise; one dominates near the camera, extending an arm toward the lens so the real fisheye exaggerates its foreground scale, while a second stands behind, clearly separated by near/far perspective. Clothing: oversized grey hoodie, black wide-leg trousers, massive silver chain necklace, stacked rings and a small leopard-print accent unless another outfit is explicitly requested. Background: a narrow lived-in Tokyo alley, densely layered Japanese storefront signs, overhead power lines, utility poles covered in stickers, imperfect walls and credible urban clutter. Lighting: bare direct on-camera flash is the key, frontal and hard, with rapid falloff from brilliantly illuminated foreground skin and fabric into naturally underexposed ambient background. Camera: actual Canon EOS 5D Mark IV documentary photograph, true 15mm fisheye lens with curved edges and natural central facial geometry; f/4, ISO 400, 1/200s flash sync. Color: Kodak Portra-like 35mm negative color, gently crushed black levels, saturated signs with restrained natural skin, fine INTEGRATED silver-grain texture, a glossy underground magazine scan. Atmosphere: immediate, candid, bold Y2K street-fashion energy and cinematic street reality. Real proportions, believable joints, true optical barrel distortion and physical depth, not digital warping. User-authored subject, location, wardrobe and person count always take priority over these defaults.",
    "baseDirection": "FISHEYE 2000 / USER PHOTO FIRST, Y2K WORLD. Keep IMAGE 1's exact recognizable people, facial identity, hair, natural skin tone, expression, body proportions, subject count, wardrobe, skin coverage and primary pose. Preserve contact with seats, tables and held objects as the setting changes. Re-photograph them as a candid circa-1998-2003 Japanese street-fashion magazine photograph, with a true 15mm fisheye lens, believable near/far scale and naturally curved peripheral architecture; central faces stay truthful. Bare direct on-camera flash catches real skin and fabric with fast ambient falloff. Make the period visible across subject AND surroundings: muted slightly green-warm color-negative dyes, dense fine emulsion grain in skin and shadows, soft magazine-scan microcontrast, imperfect highlight halation and restrained black lift. Follow the intensity-specific scene direction below; at high intensity the Japanese street environment is part of the requested Mood, not just a lens overlay. Explicit user location instructions and assigned Environment references take priority over the default Tokyo setting. Never import the Style photographs' models, clothes, reaching arm or second person.",
    "compact": "FISHEYE 2000 / real early-2000s Japanese alley street-fashion snapshot: dominant near-camera subject with arm towards the true 15mm fisheye lens, second figure in depth when requested, hoodies/baggy trousers/large silver chain and leopard accent as original styling, layered shop signs/powerlines/stickers as scene cues. Real Canon EOS 5D IV on-camera bare flash at f/4 ISO400 1/200s: hard frontal illumination and natural dark falloff. Muted Kodak Portra-like color, tactile shadow grain, strong optical edges and real skin. The user's subject, clothing and setting override these example details.",
    "compactBase": "FISHEYE 2000 / BASE PHOTO FIRST: exact facial identity, hair, skin, body, expression, people count, outfit, coverage and pose. Keep supports/held objects coherent. True 15mm fisheye, raw direct flash, dark ambient falloff. Circa-2000 film: muted green-warm dyes, tactile grain on skin AND shadows, soft magazine-scan contrast, slight halation. Apply scene strength; explicit user location/Environment locks win.",
    "baseSubtle": "SCENE 1-34%: retain the original place and objects. Add modest barrel perspective, direct flash and a visible period film-scan finish; do not relocate the subject.",
    "baseModerate": "SCENE 35-74%: keep the scene structure recognizable; reinterpret background storefronts and surfaces with restrained circa-2000 Japanese shop lettering, paper notices and aged materials where spatially plausible. Stronger analog exposure and grain.",
    "baseIntense": "SCENE 75-89%: rebuild surroundings as a circa-2000 Tokyo side street: physical Japanese shop signs, narrow storefronts, posters, utility wires and worn concrete. Match depth and lighting; keep people, pose and foreground supports. Explicit user location/Environment locks win.",
    "baseClimax": "SCENE 90-100%: fully transform the background into a dense circa-2000 Tokyo alley: Japanese shop signs, old awnings, paper notices, wires, worn concrete. The original background need not remain. Keep people, pose and supports; maximum film-scan atmosphere and real 15mm flash, no black-circle overlay. Explicit user location/Environment locks win.",
    "baseAvoid": "AI-plastic skin, face or body redesign, changed ethnicity, extra people, invented limbs, copied reference outfits, pasted-on pseudo-lettering, generic cyberpunk neon, obligatory rain, artificial grime, uniform noise overlays, HDR sharpness and melting architecture",
    "baseLiteAvoid": "changed identity/body/outfit, extra people/limbs, pasted lettering, cyberpunk neon, plastic skin, digital noise and fake lens overlay",
    "subtle": "At 1–34%: visible but modest wide-angle barrel perspective and modest flash punch; preserve recognizable framing, skin and natural location.",
    "moderate": "At 35–74%: convincing documentary wide-angle, hard frontal flash, mildly curved edges and ambient falloff; never add unrelated subjects, wardrobe or signage.",
    "intense": "At 75–89%: strong real 15mm fisheye near/far hierarchy, pronounced optical peripheral curve and black border only where lens coverage warrants, raw sharp flash over credible background exposure.",
    "climax": "At 90–100%: extreme true fisheye viewpoint and near-camera scale ONLY for existing or explicitly requested close objects; protect face geometry, anatomy, outfit, scene, and person count. Not an AI swirl or fisheye overlay.",
    "avoid": "AI-plastic skin, synthetic beauty retouch, symmetry correction, duplicate fingers, exaggerated faces, warped teeth, invented arm, invented second person, fake Japanese text pasted on the customer's environment, generic cyberpunk neon, fake wet streets, blanket grime, pasted grain noise, HDR edge outlines, CGI material, melting architecture",
    "liteAvoid": "plastic skin, reshaped face, cloned subject, invented outfits or streets, paste-on grain, CGI lens and anatomy errors"
  },
  {
    "id": "dreamcore",
    "name": "Dreamcore",
    "category": "Experimental",
    "preview": "/lab/mood-bank/2026-10-11/dreamcore/preview.webp",
    "previewFull": "/lab/mood-bank/2026-10-11/dreamcore/originals/dreamcore-one.png",
    "description": "Luminous skin, pearlescent clothing and immersive dream atmosphere",
    "direction": "PV LAB DREAMCORE V7: Photograph the real subject and place as one immersive dream. Transform the subject, clothing, light, supports and spatial atmosphere together. Preserve identity and camera, not ordinary garment colors or obsolete furniture details. A coherent dream-film treatment covers the whole frame: pearl cyan/lilac/rose color separation, creamy highlight rolloff, softened microcontrast and broad optical diffusion, with readable shadows and texture.",
    "subtle": "SUBTLE 1-34%: Gentle dream-film diffusion, faint halo, luminous skin and restrained clothing color shift; preserve support geometry.",
    "moderate": "ATMOSPHERIC 35-69%: Visible pearly skin and garment color/material shifts, soft light halos and layered mist across subject and space. Keep needed support credible.",
    "immersive": "IMMERSIVE 70-89%: Strong garment recoloring and opalescent material, luminous skin, broad highlight bloom and spatial mist. Adapt incompatible cushions or backrests to the transformed space. Built environments gain radiant openings and deep atmosphere. A shiny jacket and ankle fog alone are insufficient.",
    "intense": "IMPOSSIBLE REALITY 90-99%: Bold pearly garment colors, luminous skin and whole-frame optical diffusion. Integrate subject supports physically; only minimal contact adjustments. One coherent distant light impossibility, real foreground texture.",
    "climax": "MAXIMUM 100%: Complete subject-and-space transformation. Recolor and rematerialize the outfit; skin is unmistakably luminous and pearlescent. Broad optical bloom and a cohesive dream-film grade connect all surfaces. Replace incompatible support details with believable contact surfaces. ORGANIC: luminous water/foam/foliage. ARCHITECTURE: keep the real building and perspective, with extraordinary luminous depth. No ordinary dark outfit left untouched.",
    "avoid": "lost identity, changed body proportions, changed garment cut or coverage, unchanged dark clothing at high intensity, glitter patches, sequins, speckled rainbow spray, white halo outlines, plastic skin, leftover cushions or backrests, hovering bodies, unsupported limbs, palaces, CGI buildings, copied pools or trains, cloud wallpaper, indoor floods, pasted fog",
    "person": "PERSON INTEGRATION: Preserve facial identity, expression, proportions, garment cut and coverage. Skin may become realistically pearlescent with broad luminous reflections, pores and subsurface warmth. At strong intensity visibly recolor dark/neutral garments into pearl ivory, lilac, icy cyan or rose; turn existing fabric/leather opalescent while retaining folds and construction. Treat the whole outfit and skin, never isolated glitter. For seated/reclining subjects, remove incompatible cushions, backrests or armrests and reconstruct hidden surfaces. Rebuild only the necessary support as a scene-compatible seat, ledge or continuous surface. Keep the main gesture; minimally adjust arm, hand or head contact only when necessary. Preserve weight, contact shadows and natural anatomy; no hovering or furniture fragments.",
    "atmosphere": "FOG PHYSICS: Fog occupies real volume and scatters light at different depths, with foreground texture and shadows still readable. Strong optical diffusion creates broad soft bloom around luminous openings, backlit hair, skin and clothing highlights, never a drawn outline. Apply a coherent dreamy photographic grade throughout subject and background. No sequins, rainbow speckle, glitter patches, gray fog veil or pasted smoke.",
    "compact": "PV LAB DREAMCORE V7: Transform subject AND space into one photographed dream. Route ORGANIC if beach or nature dominates; ARCHITECTURE for rooms/cities/industry; otherwise PORTRAIT. At selected strength on EVERY route, skin gains broad pearly luminosity with pores; recolor garments into pearl ivory/lilac/icy cyan/rose and opalescent satin or leather, keeping cut, coverage and folds. No background-only effect or glitter patches. WHOLE FRAME dream-film grade: creamy highlights, soft contrast, broad optical bloom at lit edges. Mist has depth; shadows remain readable. Strong intensities: remove incompatible cushions/backrests, rebuild scene-compatible support and hidden surfaces; minimally adjust contact points only if needed. Preserve identity, subject count, proportions, main gesture, camera and recognizable place. ORGANIC: luminous nature. ARCHITECTURE: deep luminous openings, rough concrete, pearly reflections.",
    "compactSubtle": "SUBTLE 1-34%: Gentle diffusion, faint halo, soft skin luminosity and restrained clothing color shift; preserve supports.",
    "compactModerate": "ATMOSPHERIC 35-69%: Clearly visible skin and garment color/material shifts, soft halos and spatial mist; credible support.",
    "compactImmersive": "IMMERSIVE 70-89%: Strong outfit recoloring, pearly skin, broad bloom and deep atmosphere. Adapt incompatible supports; shiny patches and ankle fog alone are insufficient.",
    "compactIntense": "IMPOSSIBLE REALITY 90-99%: Bold pearl garments and skin, integrated supports, whole-frame dream-film diffusion and one distant light impossibility.",
    "compactClimax": "MAXIMUM 100%: Fully recolor/rematerialize the outfit, luminous pearly skin, broad soft halation and dream-film grade throughout. Replace incompatible supports with believable contact. ORGANIC luminous water/foliage; ARCHITECTURE real building with extraordinary depth.",
    "compactAvoid": "untreated dark outfits at high intensity, glitter patches, sequins, white outlines, leftover furniture, hovering limbs, mannequin skin, lost identity, copied pools/trains, cloud wallpaper, floods",
    "routing": "SOURCE ROUTING: Inspect source and choose ONE route. ORGANIC if sea, foam, water, beach, wet rocks, vegetation or natural landscape dominates, EVEN WHEN A PERSON IS PRESENT. ARCHITECTURE if houses, streets, factories, industrial yards, transit spaces, corridors or interiors dominate, EVEN WITH A PERSON. Otherwise PORTRAIT for a person with a simple background. Every person follows PERSON INTEGRATION; retain the recognizable place.",
    "organic": "ORGANIC ROUTE, STRONGEST: REAL foam, water, wet rock, foliage and skin become luminous and pearlescent within physical mist. Retain recognizable terrain, horizon and subjects; apply the person and wardrobe transformation fully even in nature. No invented architecture.",
    "portrait": "PORTRAIT ROUTE: Transform existing garment colors and materials alongside luminous skin. Preserve identity and garment coverage; use a coherent dreamy film grade and broad optical bloom. Rebuild local support only where it conflicts with the transformed space. No ordinary cutout person against a dream background.",
    "architecture": "ARCHITECTURE ROUTE: Keep recognizable buildings and perspective. Cities and industrial scenes gain luminous depth through real openings, light scattering between structures and material-specific pearl reflections. Rough concrete and brick keep pores; glass/metal carry light. Coherently transform near and far space. No imported trains, pools or flooding."
  },
  {
    "id": "90s-cinema",
    "name": "90s Cinema",
    "category": "Cinema",
    "preview": "/lab/mood-previews/hd/90s-cinema-clean-final-20261011.jpg",
    "previewFull": "/lab/mood-bank/2026-10-11/90s-cinema/originals/90s-film.png",
    "description": "Moody 1990s 35mm cinema, natural light and tactile film color",
    "direction": "90s CINEMA / BELIEVABLE 35MM MOVIE STILL. Give the requested photograph the intimate, lived-in character of late-1990s independent cinema rather than a decorative retro filter. With a Base photograph, keep the exact recognizable person, face, expression, hair, anatomy, body proportions, pose, clothing, person count, original location, camera angle, crop and scene geometry; explicit user changes take priority. With text or reference-only input, follow the requested subject, reference roles and location. Source light is authoritative: preserve the original direction, position and logic of sunlight, windows, lamps, ambient shadows and contact shadows. If already backlit, gently roll off those existing highlights into the surroundings; otherwise DO NOT create backlight, golden sunset, new spotlights or glowing hair/body contours. The person and environment must share one coherent exposure, never a bright cut-out against a darkened backdrop. Use refined 35mm color-negative and print response: subtle olive/cool separation in natural shadows, honest warm skin and practical highlights, dense but readable blacks, rich imperfect midtones, creamy highlight roll-off, slight real-lens softness and fine organically integrated emulsion grain. Restrained halation only around real bright light sources, not around the silhouette. Keep the original photograph edge-to-edge, without added film frames, perforations, light leaks or scratches.",
    "subtle": "1–34% / QUIET FILM: gentle 1990s print-color response, preserved original exposure direction, soft highlight shoulder, fine embedded 35mm grain, honest skin and lightly muted cool shadows. Do not add dramatic lighting.",
    "moderate": "35–75% / MOODY FILM: visibly richer late-90s cinema color and density, softly lowered midtone exposure where plausible, nuanced olive/cool shadow separation, deeper readable blacks, practical warmth and tactile grain. Preserve real skin and the original scene light. No new rim lights.",
    "intense": "76–89% / STRONG CINEMA: expressive independent-film mood with deeper naturally shaped shadows, richer photochemical color separation, imperfect midtones, gently luminous EXISTING practical highlights and clearly photographic grain. Preserve real face detail and environmental contact; no halo, theatrical relighting or staged sunset.",
    "climax": "90–100% / MAXIMUM BELIEVABLE CINEMA: strongest physically credible 1990s film-print character. Deep, textured and still readable movie shadows; moody olive-amber color separation without green skin; pronounced but organic 35mm emulsion detail; soft real highlight roll-off and natural lens response. Intensify photographic density and atmosphere, not the number or direction of light sources. Even at 100%, preserve the original daylight/night logic and keep the subject naturally integrated with the background. Never create glowing rim outlines, a white-gold body halo, fabricated backlight or film-border graphics.",
    "avoid": "white or gold outlines around hair and shoulders, disconnected cut-out subject, glowing silhouette, invented strong backlight, fake golden sunset, isolated spotlight or bright background patch, forced teal-orange LUT, green skin, harsh HDR sharpening, glossy digital beauty lighting, plastic retouching, excessive bloom, generic cyberpunk, pasted grain, film-gate borders, sprocket holes, perforations, artificial light leaks, scratches, frame overlays, substituted faces or people, changed pose, outfit, camera or setting unless explicitly requested",
    "compact": "90s CINEMA / TRUE 35MM. Source light is authoritative: keep original sun, window, lamp directions and natural shadows. If already backlit, soften existing highlights; otherwise no invented golden backlight, silhouette halo or artificial spotlight. With Base, preserve face, expression, anatomy, clothing, pose, person count, camera, crop and location. For text-only or References, follow the user's subject and reference roles. Person and background share one coherent exposure, never cut-out lighting. Re-create moody late-90s photochemical color: natural skin and warm practical highlights, muted olive/cool shadows, deep readable blacks, fine integrated 35mm grain, softly rolled highlights and subtle source-only halation. Keep original image edge-to-edge without added film frames, perforations, light leaks or scratches.",
    "compactAvoid": "fake golden body halo or rim light, invented sunset or lamps, cut-out foreground, teal-orange LUT, green skin, overbloom, digital HDR, plastic skin, pasted grain, film frame/perforations/scratches/leaks, altered face, clothes, pose or place"
  },
  {
    "id": "polaroid-600",
    "name": "Polaroid 600",
    "category": "Analog",
    "preview": "/lab/mood-previews/hd/polaroid-600-20261011.jpg",
    "description": "Intimate instant-film color, imperfect flash and tactile chemistry",
    "defaultIntensity": 75,
    "direction": "PV LAB POLAROID 600 / REAL INSTANT FILM. Transform the source into a believable single exposure on integral instant color film, with the physical character of a late-1980s/1990s Polaroid 600 photograph. Personal, spontaneous, tactile and editorial, never a digital retro preset. Moderate optical softness and reduced microcontrast, thick creamy highlights, compressed but detailed shadows, restrained warm/green and cyan/magenta dye irregularities, gently imperfect exposure, rich but imperfect color density and finely textured emulsion. Use credible straight-on camera flash only where source lighting and perspective allow; it can lift a nearby subject while the room falls into natural darkness, but do not invent a new night scene. Maintain the original face, identity, skin, body, clothing, pose, crop and surroundings. These are characteristics of the photograph, NOT instructions to introduce a white Polaroid paper border. Keep the image edge-to-edge unless the user explicitly asks for a print frame. Analog intimacy; considered underground fashion photography.",
    "subtle": "Subtle instant-film softness and gentle tonal compression, lightly creamy highlights, warm-cool emulsion color variation and faint organic mottling. Keep the subject and original light recognizable. No print border.",
    "moderate": "Distinct Polaroid 600 color density and soft optical definition, characterful skin texture, compressed shadows, believable close flash where motivated, delicate chemical irregularities and modest exposure drift. No pasted frames or scratches.",
    "immersive": "Unmistakable integral instant-film rendering: intimate flash falloff when credible, creamy bright exposure rolloff, dense slightly unstable dyes, soft photographic edges, organic emulsion variation and imperfect yet sophisticated fashion-documentary character. Preserve the original scene and anatomy.",
    "intense": "Strong authentic instant-film personality with substantial optical softness, uneven but physically plausible emulsion color, naturally washed highlight areas, dark flash falloff, conspicuous analog dye shifts and tactile photographic density. Keep realistic skin and the exact person; no artificial paper frame.",
    "climax": "Maximum believable Polaroid 600 chemistry, exposure accident and editorial immediacy without losing subject recognition. Strong creamy flash exposure, moody muted shadow density, wonderfully inconsistent dye color, significant analog softness and faint uneven chemical development. Edge-to-edge photograph only, never automatic white borders or digital vintage stickers.",
    "avoid": "automatic white Polaroid frame, scrapbook collage, printed text or handwriting, fake date stamps, fake film scratches, fake light leaks, all-over sepia filter, VHS artifacts, digital HDR clarity, artificial skin smoothing, plastic faces, forced night scenery, changing identity or wardrobe, exaggerated chemical destruction, blurred faces"
  },
  {
    "id": "fashion-editorial",
    "name": "Fashion Editorial",
    "category": "Fashion",
    "preview": "/lab/mood-previews/hd/fashion-editorial-20261011.jpg",
    "previewFull": "/lab/mood-bank/2026-10-11/fashion-editorial/originals/fashion-editoral.png",
    "description": "Refined fashion art direction",
    "direction": "High-end European fashion editorial as a photographic treatment, not a fixed person or outfit. Deliberate direct or off-axis flash when motivated by the requested scene, deep sculptural blacks, controlled highlight falloff, tactile leather and fabric texture where those materials exist, restrained 50mm lens character, unretouched skin detail and considered negative space. Respect the written subject, age, face, hairstyle, identity, wardrobe, pose, setting and composition. Never introduce a default wet-haired woman or force a black leather jacket.",
    "subtle": "Natural photographed contrast, material texture and restrained fashion lighting while keeping the user's exact subject and wardrobe.",
    "intense": "Bolder editorial flash and deeper tonal separation with honest material detail, but retain the written person or scene, clothing, anatomy and composition.",
    "avoid": "generic e-commerce photo, cloned faces, wet-hair portrait default, forced leather outfit, airbrushed skin, glossy AI-plastic surfaces, physically impossible fabrics"
  },
  {
    "id": "berlin-rave",
    "name": "Berlin Rave",
    "category": "Fashion",
    "preview": "/lab/mood-previews/berlin-rave-grid-20261015.webp",
    "previewFull": "/lab/mood-previews/berlin-rave-detail-20261015.webp",
    "description": "Hard flash. Sleek leather, latex and minimal rave couture",
    "defaultIntensity": 80,
    "direction": "BERLIN RAVE V5 / CHARACTER-FIRST RAVE COUTURE. Edit the Base photograph into a believable Berlin underground fashion photograph at night. Character consistency outranks styling intensity, including at 100%. Preserve facial structure, expression, original skin tone, body proportions and human/robot/cyborg nature. Dress the SAME character. Existing robot plating, joints, cables and mechanical limbs remain mechanically intact beneath and between garments; never replace machinery with human skin or add machinery to a human. With text alone, follow the requested character and composition. Explicit user instructions and assigned reference roles override these Mood defaults.\n\nWARDROBE: redesign each adult subject's visible outfit in supple black leather and glossy latex. Adapt garments to the existing anatomy and presentation, never reshape the wearer to fit a reference. For masculine styling, favor a narrow harness or open fitted vest with trousers and asymmetric straps; bralettes and lingerie are not the default. Use feminine or androgynous cuts when appropriate to the source or requested. Minimal fitted pieces, narrow harness straps, small opaque panels, precise cutouts, slender belts and real fastenings. At high intensity, openings expose the ORIGINAL skin or ORIGINAL mechanical surfaces. Fine edges, natural tension, leather grain and creases, narrow latex reflections. Add restrained dystopian tailoring through worn gunmetal fittings and utilitarian asymmetry, without new armor or generic cyberpunk. Distinct coordinated outfits per subject.\n\nLIGHT AND LOCATION: hard direct on-camera flash, readable faces, crisp shadows and rapid falloff. Relight the SAME location at night without rebuilding its geometry. Nearby walls may catch neutral flash; distant surroundings darken. Retain small existing practical lights, detail in black garments and fine photographic grain. Light may change exposure, never whiten or change the underlying skin tone.\n\nCONTINUITY: keep subject count, main pose, facing direction, camera distance, perspective, subject size and crop. Allow only small garment-fit adjustments to limbs. Full-length stays full-length; back-facing stays back-facing. Clothing refs supply garments; Style refs supply photographic treatment. Hairstyle cues may style existing hair while preserving hairline, texture and character design; never add human hair to a robot without it. References never supply a replacement face, body, skin tone, character or pose. No invented subjects or DJ equipment.",
    "subtle": "1-34% / RAVE ACCENTS: keep the original outfit recognizable, introducing restrained leather, latex and hardware accents. Night exposure and direct flash; character unchanged.",
    "moderate": "35-69% / SLEEK CLUBWEAR: replace the visible outfit with fitted leather-and-latex clubwear tailored to the source anatomy and presentation. Relight the same location at night.",
    "immersive": "70-89% / MINIMAL RAVE COUTURE: bold minimal leather-and-latex pieces, fine straps and small gunmetal fittings; openings expose original skin or machinery. Hard flash; keep the original character and shot.",
    "intense": "90-99% / DARING CUTS: complete minimal rave couture, substantial cutouts, original skin or machinery visible, thin supple materials and distinct looks per subject. Identity and anatomy stay unchanged.",
    "climax": "100% / COMPLETE WARDROBE REDESIGN: minimal leather-and-latex couture, substantial cutouts and precise harness construction. Expose original skin or machinery. Night exposure and hard flash required. Maximum styling, unchanged character, skin tone and anatomy; only small pose adjustments.",
    "compact": "BERLIN RAVE V5: identity outranks intensity, even at 100%. Keep face, expression, skin tone, proportions and human/robot/cyborg nature. Dress the SAME character; preserve robot plating, joints, cables and limbs, never humanize. Reinterpret adult outfits in supple black leather and glossy latex fitted to source anatomy/presentation. Masculine: harness/vest with trousers, not default lingerie. Narrow harness straps, cutouts, real fastenings; show ORIGINAL skin or machinery. Worn gunmetal, utilitarian asymmetry: restrained dystopia. Leather grain/creases, narrow latex reflections. Hard direct on-camera flash, crisp shadows, rapid falloff; SAME location at night. Nearby walls catch neutral flash; retain practicals, fine grain, original skin tone. Clothing refs supply garments; Style refs supply photographic treatment. Hair styling preserves hairline, texture and character design. Explicit user instructions and assigned reference roles override these Mood defaults.",
    "compactSubtle": "1-34%: recognizable original outfit, leather/latex/hardware accents; night flash.",
    "compactModerate": "35-69%: replace visible outfit with fitted leather/latex clubwear adapted to the character.",
    "compactImmersive": "70-89%: bold minimal couture, fine straps, gunmetal; openings show original skin or machinery.",
    "compactIntense": "90-99%: daring minimal leather/latex, substantial cutouts, original skin or machinery visible.",
    "compactClimax": "100%: complete wardrobe redesign, substantial cutouts, original skin or machinery visible; unchanged character.",
    "avoid": "face replacement, altered skin tone or anatomy, humanized robots, copied reference bodies or poses, new bulky armor, heavy coats, uniform catsuits, added crowd or DJ props, red neon wash, plastic skin, painted texture, text, logos",
    "compactAvoid": "face/body replacement, humanized robots, copied reference poses, new bulky armor, added crowd/DJ props, plastic skin"
  },
  {
    "id": "soft-pastel-film",
    "name": "Soft Pastel Film",
    "category": "Analog",
    "preview": "/lab/mood-bank/2026-10-11/soft-pastel-film/preview.webp",
    "previewFull": "/lab/mood-bank/2026-10-11/soft-pastel-film/originals/soft-paste-1-.png",
    "description": "Quiet creamy daylight",
    "defaultIntensity": 70,
    "direction": "SOFT PASTEL FILM V2 / SOURCE-AWARE 35MM COLOR NEGATIVE. Edit the supplied photograph, never restage it. Apply an unmistakably photographic, softly pastel analog color response: creamy ivory highlight roll-off, delicate powder-rose and peach notes only where the source colors support them, subtle cool pastel separation in environmental neutrals, fine irregular film grain naturally embedded in skin, fabrics and shadows, and gentle optical diffusion with preserved facial detail. Follow existing natural or practical light direction and time of day. Retain photographic midtone depth, real dark materials, readable shadows and highlight texture. Dark, indoor or low-key originals remain atmospheric rather than becoming bright morning scenes. Preserve the original skin complexion, freckles, pores, facial structure, hair and eye color. No uniform milky wash, beautification or invented daylight. If there is a Base, retain the exact person, garment, body proportions, pose, camera viewpoint, crop and setting. Explicit user edits and reference roles take priority.",
    "subtle": "1-34% / DELICATE: gently soften hard color, add fine emulsion texture and creamy roll-off to already bright areas. Keep the source exposure and contrast almost unchanged.",
    "moderate": "35-69% / VISIBLE FILM: add warm-cream highlight separation, subtle blush/cool-pastel color response and naturally integrated grain. Keep existing dark exposure and facial texture.",
    "immersive": "70-89% / SIGNATURE PASTEL FILM: confidently visible but restrained analog color, luminous creamy highlights without clipping, soft optical edges and fine grain. Faces and original shadow density retain depth; no global exposure lift.",
    "intense": "90-99% / EXPRESSIVE FILM: stronger powder-color separation, print-like color density, more tactile grain and plausible gentle halation around existing bright edges. Preserve skin hue, shadow depth, highlight detail and original lighting.",
    "climax": "100% / MAXIMUM PHOTOGRAPHIC FILM: the richest credible pastel color-negative treatment, distinct creamy print hues and optical texture across the entire frame. Strong analog personality without bleaching skin, lifting blacks to white, changing wardrobe or place, or inventing sunlight. Original identity and composition are non-negotiable.",
    "avoid": "overexposed white void, washed-out faces, clipped blonde hair, bleached complexions, flat grey or milky shadows, uniform pink filter, excessive exposure lift, changed hair or eye color, invented morning sunlight or windows, beauty airbrushing, plastic skin, blurred facial details, pose or crop drift, fake borders, pasted grain"
  },
  {
    "id": "80s-film",
    "name": "80s Film",
    "category": "Analog",
    "preview": "/lab/mood-previews/hd/80s-film-20261011.jpg",
    "previewFull": "/lab/mood-bank/2026-10-11/80s-film/originals/80s-film.png",
    ...EIGHTIES_TAPE_RECIPE
  },
  {
    "id": "synthetic-romance",
    "name": "Synthetic Romance",
    "category": "Cinema",
    "preview": "/lab/mood-previews/synthetic-romance-canon-kiss-20261011.webp?v=hd-20261011",
    "description": "Black chrome, human longing and 1980s synthetic cinema",
    "defaultIntensity": 82,
    "direction": "SYNTHETIC ROMANCE / PARALLEL VISION CANON. Rebuild the uploaded person as an extraordinary human-machine hybrid in the photographic world of the user's original canon references: dark industrial retro-futurism, intimate artificial beings, 1980s photochemical science-fiction cinema. This is an INVASIVE PHYSICAL BODY TRANSFORMATION, not a color grade or costume. Read the actual source person, visible body, pose, expression, number of people, camera and spatial relationships. Reengineer visible anatomy: replace or integrate parts of head, temples, neck, shoulders, arms, torso, hands or legs with precise functional-looking mechanical structures. Choose ONE coherent morphology, not a checklist: almost-human with invasive exposed neck mechanisms; recognizable human face with a complete engineered black-chrome body; segmented cyborg skin with embedded cables and visible internals; or a nearly total android with residual human facial character. Different subjects may have different transformation degrees. Mechanical joints must actually connect, with believable thickness, articulated plates, fasteners, cable routing, contact shadows and worn interfaces. Preserve the source pose, number of subjects, camera perspective and readable identity when a human face is visible; clothing and body surfaces MAY be physically replaced by engineered anatomy, particularly at high intensity. Do not automatically create another robot, a couple, a kiss or an embrace. The photograph must have narrative tension and emotion without repeating the thumbnail scene. MATERIALS: smoked mirror chrome, black nickel, graphite titanium, subtly abraded polished steel, oxidized seams, organic skin, fine condensation and surface wear. REAL OPTICAL GLOSS: reflected narrow fluorescent tubes and broad dim practical sources produce long specular ribbons tracking curved metal anatomy, dark reflection bands between lights, roughness variation, restrained red highlights, physically plausible reflections and imperfect local contrast. No fake gloss overlay. CINEMATOGRAPHY: photographed as an early-1980s 35mm feature-film negative, fine irregular grain in shadows, dense readable blacks, restrained soft halation around actual light sources, subtle lens softness, imperfect photochemical colors and authentic highlight rolloff. Sparse red practicals, cold-white fluorescent spill, blue-grey ambient darkness, motivated backlight and thin atmospheric haze. Wet concrete or reflective flooring only when a new environment is allowed and physically credible. Environment should be functional, aged and industrial, with analog machinery, not neon decoration. At strong intensities, rebuild a bland source environment into a coherent retro-futurist industrial interior without changing subject geometry; at lower intensity keep the location recognizable. Emotion: synthetic romance, loneliness, desire, vulnerability, quiet menace and human tenderness. Respect assigned references and explicit user directions. Create a different visually intelligent transformation each time.",
    "subtle": "1-34% / SUBTLE MUTATION: clearly introduce engineered mechanical implants around visible temples, neck, shoulders or hands, plus tactile 1980s film photography. The person remains predominantly human, pose and location recognizable. Even low intensity must change anatomy, not just grading.",
    "moderate": "35-69% / PARTIAL CYBORG: substantially replace several visible body regions with real black-chrome anatomy, articulated plates and plausible internal cabling. Preserve recognizable facial structure and composition. Film lighting and atmosphere deepen.",
    "immersive": "70-89% / MAJOR SYNTHETIC RECONSTRUCTION: extensively replace the visible body with functional biomechanical construction, chrome and routed cables. Keep the human face if suitable, with a visible physical transition into the machinery. Bold industrial film atmosphere, source pose and identity respected.",
    "intense": "90-99% / RADICAL ANDROID: transform nearly the entire visible body into engineered reflective dark metal, retaining recognizable human facial cues where possible. Expose meaningful cables, mechanical joints and intricate assembly. Rebuild atmosphere and background as a credible aged 1980s industrial film set.",
    "climax": "100% / TOTAL SYNTHETIC LIBERATION: full artistic freedom for a breathtaking cyborg or android transformation. Human face can remain within a fully engineered head and body, or become partly synthetic; retain enough source facial structure to anchor identity if Lock Identity is requested. Extreme physical reconstruction, never a generic robot suit. Cinematic analog realism and restrained color remain nonnegotiable.",
    "avoid": "generic cyberpunk, neon city, Blade Runner scene recreation, flying cars, holograms, luminous circuit skin, glowing eyes by default, superhero armor, glossy plastic, CGI showroom shine, perfect chrome gradient, rubbery AI skin, mirror liquid blobs, pasted fog, random cables, floating machinery, fake red light overlay, excessive teal orange grading, contemporary digital HDR, 3D render, video game, anime, changing pose, inventing extra people, automatic kissing, identical robots, anatomical distortions, losing facial identity when requested, fake film scratches and VHS effects",
    "compact": "FACE IDENTITY FIRST when a Base or Identity face is supplied: reproduce its exact visible facial likeness, eye shape, eyelids, gaze, nose, mouth, jaw, age, skin tone, expression and hairline without reshaping, beautifying, covering or replacing any facial feature. Metal may surround the face on the outer skull and neck but must not cross or hide facial landmarks. With no facial source, invent the face according to the requested subject. INVASIVE PHYSICAL BODY TRANSFORMATION: human-machine anatomy, not a costume or color grade. One coherent morphology per person; joints, plates, fasteners and routed cables connect with real thickness and contact shadows. Smoked mirror chrome, black nickel, graphite titanium, abraded steel, oxidized seams, organic skin and fine condensation. OPTICAL GLOSS: narrow fluorescent reflections and dim broad sources form curved specular ribbons, dark reflection bands and varied roughness, never a gloss overlay. Early-1980s 35mm negative: irregular shadow grain, dense readable blacks, soft halation at real lights, lens softness, imperfect photochemical color and highlight rolloff. Sparse red practicals, cold-white spill, blue-grey darkness, motivated backlight and thin spatial haze. Aged functional industrial machinery; reflective floors only when credible. Intimacy, loneliness, vulnerability, human tenderness and quiet menace.",
    "compactSubtle": "1-34% / SUBTLE MUTATION: outer-temple, neck or hand implants outside all facial landmarks; original face unchanged, recognizable location. Anatomy changes below/around the face.",
    "compactModerate": "35-69% / PARTIAL CYBORG: replace several body regions with black-chrome joints and cabling; keep every visible feature of the original human face unchanged.",
    "compactImmersive": "70-89% / MAJOR SYNTHETIC RECONSTRUCTION: extensively engineered body and skull surround the unchanged original face; the transition to machinery starts at the neck and outer skull, not across facial features. Industrial atmosphere.",
    "compactIntense": "90-99% / RADICAL ANDROID: nearly complete dark-metal body, functional internals and engineered head surround the exact original face without modifying its features; aged industrial film set.",
    "compactClimax": "100% / TOTAL SYNTHETIC LIBERATION: fully engineered body and outer head; with a Base or Identity face, the original face must remain entirely unchanged even at 100% strength. Never a robot suit.",
    "compactAvoid": "changed face, facial plating or mask, new expression, different age or person, copied style-reference face, generic cyberpunk, neon, glowing eyes, CGI/plastic skin, liquid blobs, random cables, fake gloss/fog, extra people, automatic kissing, VHS"
  },
  {
    "id": "kodak-gold",
    "name": "Kodak Gold",
    "category": "Analog",
    "preview": "/lab/visuals/greenhouse-portrait.webp",
    "description": "Bold golden negative-film color and grain",
    "direction": "Visibly strong Kodak Gold-inspired 35mm color negative and printed-photo character, not a faint warm preset. Radiant honey-gold highlights, brilliant luminous yellows, rich emerald film greens, dense summer blues with cool shadow color separation, colorful warm reds, punchy but tactile analog contrast and striking organic fine-to-medium grain. Soft halation around real bright sources, creamy highlight shoulder, subtle imperfect scan color and a wonderfully saturated 1990s summer print feeling. Keep skin realistically warm and preserve intricate photographic texture.",
    "subtle": "Visible golden color-negative print influence: warm honey-colored highlights, rich but natural film colors, optical glow, modest but clearly discernible organic grain and a gentle photographic print curve.",
    "intense": "At HIGH and 100% intensity, make this unabashedly colorful and filmic: luminous golden-yellow highlights, highly saturated yet photographic greens and blues, deep rich print contrast, bold warm-cool negative-film color separation, abundant visibly organic 35mm grain, gentle color-channel irregularities, noticeable realistic highlight halation and joyful sunlit 1990s photo-print atmosphere. Do not turn the face orange or create a monochrome sepia wash; preserve beautiful real skin.",
    "avoid": "orange skin, entire scene dyed yellow, beige flatness, plastic smoothing, fake film borders, arbitrary dust scratches, cheap filter overlays, clipped skin highlights"
  },
  {
    "id": "frutiger-aero",
    "name": "Frutiger Aero",
    "category": "Experimental",
    "preview": "/lab/mood-previews/hd/frutiger-aero-20261011.jpg",
    "previewFull": "/lab/mood-bank/2026-10-11/frutiger-aero/originals/frutiger-aero.png",
    "description": "Translucent Y2K optimism",
    "direction": "Early 2000s technology-optimist Frutiger Aero design: luminous pale blue-white light, convincing translucent objects, watery reflections, subtle soft gradients, airy modern materials and elegant utopian visual optimism.",
    "subtle": "Clean airy blue-white color and believable reflections, no new distracting elements.",
    "intense": "Translucent glasslike spatial accents and playful Y2K optimism, anchored in credible photographic materials.",
    "avoid": "childish vector stickers, floating UI icons, grim cyberpunk"
  },
  {
    "id": "hyper-pop",
    "name": "Hyper Pop",
    "category": "Experimental",
    "preview": "/lab/visuals/reptare-detail.webp",
    "description": "Liquid-chrome couture, sculptural white foam and reflective orb materials",
    "defaultIntensity": 75,
    "compact": "HYPER POP / CHROME CLOUD COUTURE. Physically believable liquid chrome, clustered ivory vapor foam and embedded mirror orb hardware, with occasional clear-glass details. Make new wearable tailoring and complementary set materials, silver/white/black, true skin, controlled editorial flash. Fashion dominates the setting; use references for material physics, not their people.",
    "compactSubtle": "LOW: Keep source outfit and location. Improve metallic highlights only; no new foam or chrome outfit.",
    "compactModerate": "MID: Add selected chrome garment panels, small sculptural foam and orb details, with one matching surface in the existing set. Keep recognizable garment type.",
    "compactIntense": "HIGH: Make tailored liquid-alloy couture with physically integrated ivory foam and mirror orbs. Echo materials in plausible floor or set reflections without replacing the whole place.",
    "compactClimax": "MAXIMUM: Build bespoke flowing chrome-cloud couture and a matching but subordinate material environment. Keep wearer visible, original camera, pose, recognizable identity and location geometry.",
    "compactAvoid": "new face, copied reference outfit or model, new body, altered pose, fake armor, pasted floating spheres, snow, neon overlays, AI plastic skin",
    "direction": "HYPER POP / MATERIAL COUTURE. Editorial fashion translated through physically believable flowing liquid chrome, polished mirror-alloy orbs, clustered ivory vapor-foam volumes and selective translucent bubble-glass accents. These materials belong to couture construction, wearable accessories and complementary set surfaces, not flat graphic overlays. Prioritize sculptural, body-aware styling, high-end early-2000s fashion photography, tactile reflections, controlled flash, genuine skin and natural detail. Base palette: silver, pearl white, charcoal, black; tiny icy-blue or warm practical reflections only when plausible. Person or main subject is the hero: fashion approximately 70%, supporting environment 30%. Never add a model or change the subject's gender by default.",
    "subtle": "LOW 1-34: Editorial finish only. Preserve original wardrobe, person, composition and environment. Gently enrich existing metallic details, highlight separation and material gloss; no new outfit, foam buildup, spheres or invented set.",
    "moderate": "MID 35-69: Translate material vocabulary into selected garment panels or accessories: liquid-alloy edging, a few sculptural ivory foam clusters and restrained integrated chrome-orb nodes. Echo one material on an appropriate existing background surface. Keep original outfit type recognizable and location intact.",
    "intense": "HIGH 70-89: Reinterpret clothing as tailored liquid-metal couture with physically supported vapor-foam volumes around shoulder, torso or hips and embedded mirrored orbs. Form a coherent silhouette, not applied stickers. Echo materials in local floor reflections or set details while retaining original scene geometry and subject dominance.",
    "climax": "MAXIMUM 90-100: Fully art-direct bespoke chrome-cloud couture around the existing person and pose: flowing mirror-alloy construction, couture-integrated foamy volumes, orb hardware and a few clear-glass details. Let these substances reshape compatible floor, wall or set surfaces, creating one connected fashion world. Outfit remains wearable and person visible; set supports the fashion. Preserve Base identity, anatomy, number of people, main pose, camera and essential scene geometry. No pasted elements or copied reference model.",
    "avoid": "reference faces, copied reference garments or rooms, replaced identity, distorted anatomy, skin turned to metal, fake armor plating, floating chrome stickers, synthetic snow, bubble-wrap clutter, rainbow saturation, pink neon by default, cyberpunk clichés, childish Y2K icons, cheap overlays, plastic skin, illegible text and logos"
  },
  {
    "id": "sumi-ink",
    "name": "Japanese Sumi-e",
    "category": "Experimental",
    "preview": "/lab/mood-previews/hd/japanese-sumi-e-20261011.jpg",
    "previewFull": "/lab/mood-bank/2026-10-11/sumi-ink/originals/parallel-vision-8c5ceb4a-42e5-47e4-8009-550de60d84ef-2-.png",
    "description": "Canonical black-ink wash on warm washi",
    "direction": "Canonical Japanese sumi-e (suibokuga), physically painted with black sumi ink and diluted gray washes on handmade warm ivory washi with subtle paper fibers. Authentic brush economy, decisive irregular dry-brush contours, soft ink bleeding, delicate gray gradients, asymmetry and generous unpainted negative space. Keep portraits softly photographic at the face, eyes and natural skin detail so the person stays recognizable. Express the supplied image through authentic brushwork without restaging its person or location; for text-only requests, compose the user's described scene.",
    "subtle": "Light photographic and sumi-e fusion with fine paper grain and gentle ink edges; original clothing, person, background and framing remain readily recognizable.",
    "intense": "At full expressive strength make a confidently executed Japanese ink-wash painting with black dry-brush gestures and ivory negative space while retaining the recognizable person, clothing identity, pose and essential scene geometry.",
    "avoid": "anime, manga, ink cartoon outlines, digital grayscale filters, generic watercolor, geisha or samurai costumes, forced kimonos, random kanji or seals, pasted paint splatters, invented faces or limbs, changed crop, relocated streets, glossy artificial skin"
  },
  {
    "id": "fallen-angel",
    "name": "Fallen Angel",
    "category": "Cinema",
    "preview": "https://d2ol7oe51mr4n9.cloudfront.net/user_36QWljeNVgnwNMkZtgtVQjVUBoW/b259ac39-d73c-4853-b591-f82809e699ea.png",
    "previewFull": "https://d2ol7oe51mr4n9.cloudfront.net/user_36QWljeNVgnwNMkZtgtVQjVUBoW/b259ac39-d73c-4853-b591-f82809e699ea.png",
    "mobilePreview": false,
    "description": "Become a colossal-winged angel beneath an apocalyptic sun",
    "defaultIntensity": 85,
    "direction": "FALLEN ANGEL / CINEMATIC TRANSFORMATION. Turn the supplied person into the protagonist of a vast apocalyptic angel photograph. Two gigantic, believable ivory feathered wings grow from the correct anatomical point behind the shoulders, each feather tactile, irregular and physically attached. Place the person on a real brutalist rooftop high over a distant city, with an immense red-orange setting sun, smoke-dark sky, deep natural shadows and wind. A weathered ivory silk garment drapes naturally around the subject, unless the customer explicitly locks their wardrobe. The subject must retain their own face, age, natural skin tone, hair color, hairstyle, physique and unmistakable identity; NEVER copy the red-haired model in the reference pictures. Monumental high-fashion cinematography, analog film texture, natural pores, real fabric and realistic atmospheric scale. Scene and wardrobe transformation are intentional, NOT a color filter.",
    "subtle": "1–34: authentic full-sized feathered wings and sunset rooftop world still appear. Restrain smoke, distress and infernal fire.",
    "moderate": "35–69: sweeping architectural rooftop, vast sunset, tactile white wings and flowing ivory fabrics, restrained fire at feather tips.",
    "intense": "70–89: colossal wings dominate the frame, enormous apocalyptic orange sun, dramatic wind and storm haze, monumental cinematic architecture.",
    "climax": "90–100: the most spectacular physical wings and vast infernal sky, subtly burning feather edges and deep black atmospheric scale, while preserving the uploaded person's identity and single coherent anatomy.",
    "avoid": "the red-haired reference woman's identity or hairstyle, altered facial features, changed skin tone, extra people, duplicate heads or wings, wings detached from shoulders, plastic skin, artificial symmetry, digital fantasy painting, CGI render, game character aesthetics, fake feather stickers, text or watermark"
  }
]);
// Keep the public catalogue shared by Studio, My Moods and Mood Creator.
export const MOODS=ALL_MOODS;
export const OWNER_MOODS=Object.freeze([WON_KAR_NIGHT]);
export function moodPreviewURL(mood,{detail=false}={}){
  if(!mood.ownerOnly&&typeof window!=='undefined'&&window.__PV_LAB_NATIVE__===1&&mood.id!=='fisheye-2000'&&mood.mobilePreview!==false)
    return '/lab/mood-previews/mobile/v1/'+mood.id+(detail?'-detail':'')+'.jpg';
  return detail?(mood.previewFull||mood.preview):mood.preview;
}

export const MOOD_MODELS=Object.freeze(['gptimage','seedream55','seedream','seedreamlite','krea3','gemini','gemini21','qwen3','zspicy']);
export const moodById=id=>ALL_MOODS.find(m=>m.id===id)||OWNER_MOODS.find(m=>m.id===id)||null;
// This is intentionally presentation-only. Jobs retain the full provider prompt for
// reproduction, but the viewer and History show only user-authored text.
export function userFacingImagePrompt(settings={}){
  const raw=typeof settings?.prompt==='string'?settings.prompt.trim():'';
  const marker=raw.search(/(?:^|\n)\s*PV LAB MOOD\s*\//i);
  if(settings?.moodId){
    if(typeof settings.moodOriginalPrompt==='string')return settings.moodOriginalPrompt.trim();
    return marker>=0?raw.slice(0,marker).trim():'';
  }
  return marker>=0?raw.slice(0,marker).trim():raw;
}
export function imageHistoryCaption(settings={}){
  const text=userFacingImagePrompt(settings),mood=moodById(settings?.moodId);
  if(mood){
    const intensity=Number(settings.moodIntensity);
    const strength=Number.isInteger(intensity)&&intensity>=1&&intensity<=100?intensity+'%':'';
    const look=mood.id==='hong-kong-nights'&&settings.moodVariant&&settings.moodVariant!=='original'?HONG_KONG_VARIANTS[hongKongVariant(settings.moodVariant)].label:'';
    return [mood.name,look,strength,text].filter(Boolean).join(' · ');
  }
  if(settings?.moodId==='custom')return [settings.customMoodName||'My Mood',Number.isInteger(settings.moodIntensity)?settings.moodIntensity+'%':'',text].filter(Boolean).join(' · ');
  if(settings?.moodId)return ['Mood',text].filter(Boolean).join(' · ');
  if(settings?.mode==='upscale')return 'Image upscale / '+String(settings.resolution||'').toUpperCase();
  return text||'No direction saved.';
}


export function prepareMoodPrompt(input='',id='',amount=60,{engine='seedream',referenceCount=0,referenceMode='base',filmFinish=undefined,moodVariant='original',ownerNightFlashBase=false}={}){
  const original=String(input||'').trim(),mood=moodById(id);
  if(!mood)return {prompt:original,metadata:{},error:''};
  const intensity=mood.fixedIntensity?mood.defaultIntensity:Math.max(1,Math.min(100,Math.round(Number(amount)||60)));
  if(mood.ownerOnly){
    if(engine!=='soul2')return {prompt:original,metadata:{},error:'Choose PV Soul to test Won Kar Night.'};
    if(referenceCount>1||referenceMode==='references')return {prompt:original,metadata:{},error:'Won Kar Night accepts one Base photograph and an optional trained Soul ID.'};
    return prepareWonKarNight(original,amount,{hasBase:referenceCount===1});
  }
  if(engine==='soul2'){
    if(mood.id!=='night-flash')return {prompt:original,metadata:{},error:'Soul supports Night Flash here. Choose another image model for this Mood.'};
    if(referenceCount>1||referenceMode==='references')return {prompt:original,metadata:{},error:'Soul Night Flash accepts one base photograph and an optional trained Soul ID.'};
    return prepareSoulNightFlash(original,intensity,{hasBase:referenceCount===1});
  }
  if(!MOOD_MODELS.includes(engine))return {prompt:original,metadata:{},error:'This image model does not support Moods. Choose Seedream Pro or Lite, Krea 3, Nano Banana, Qwen Image 3.0 or Z-Image Spicy.'};
  // Maximum optical reinterpretation is isolated to an actual Base photograph.
  if(mood.id==='fallen-angel'){
    if(engine==='zspicy')return {prompt:original,metadata:{},error:'Fallen Angel needs a model with curated image references. Choose Seedream, Nano Banana, Qwen Image or Krea.'};
    const hasBase=referenceCount>0&&referenceMode!=='references';
    const strength=intensity<=34?mood.subtle:intensity<=69?mood.moderate:intensity<=89?mood.intense:mood.climax;
    // This Mood intentionally rebuilds scene and garment but never changes the
    // source person's identity. Backend-curated Style images are NOT identity.
    const identity=hasBase
      ?'REFERENCE 1 IS THE REAL PERSON: keep their recognizable face, eyes, age, natural skin tone, hair color and hairstyle, body shape and subject count. The angel photographed in curated references is NOT the customer. Rebuild rooftop environment and optional clothing, add wings, but do not face-swap, recolor hair or reconstruct a different person. Re-stage pose and camera to match the cinematic angel scene when needed. The original photo defines the subject\'s identity, not the original background, outfit or crop.'
      :'If an Identity or Base image is provided, preserve that person above all curated references; otherwise create only the described subject.';
    const compact=engine==='seedreamlite';
    const core=compact
      ?'FALLEN ANGEL: Transform the uploaded person into an angel on an immense dark brutalist rooftop, enormous orange-red sun, smoky skyline and monumental white feathered wings attached behind the shoulders. Weathered ivory fabric if outfit not locked. Realistic skin, original identity and hair, 35mm movie-grain, strong wind, physically real wings, deep cinematic shadows. Curated scene and feather images are not identity sources.'
      :mood.direction;
    const prompt=[original,'PV LAB MOOD / Fallen Angel: '+core+' '+identity+' '+strength+' Avoid: '+mood.avoid+'.'].filter(Boolean).join('\n\n');
    const budget=compact?3000:5000,over=prompt.length-budget;
    return {prompt,metadata:{moodId:mood.id,moodIntensity:intensity,moodOriginalPrompt:original},
      error:over>0?'Direction and Fallen Angel Mood exceed '+budget.toLocaleString()+' characters by '+over.toLocaleString()+'. Shorten your direction.':(!original&&!referenceCount?'Add a person photograph or describe a subject to create the angel.':'')};
  }
  // All lower strengths and text/References Only recipes remain unchanged.
  if(mood.id==='dream-blur'&&intensity===100&&referenceCount>0&&referenceMode!=='references'){
    const prompt=prepareDreamBlurBasePrompt(original,{engine});
    const budget=engine==='seedreamlite'?3000:5000,over=prompt.length-budget;
    return {prompt,metadata:{moodId:mood.id,moodIntensity:intensity,moodOriginalPrompt:original},
      error:over>0?'Your direction and this Mood exceed '+budget.toLocaleString()+' characters by '+over.toLocaleString()+'. The Mood stays unchanged; shorten your direction.':''};
  }
  // Fisheye 2000 uses the owner's original Y2K flash/fisheye brief and the
  // two photographic Style sources. Base identity stays fixed while the
  // requested Y2K environment scales with intensity; explicit location locks win.
  if(mood.id==='fisheye-2000'){
    const editingBase=referenceCount>0&&referenceMode!=='references';
    const lite=engine==='seedreamlite';
    const style=lite?(editingBase?mood.compactBase:mood.compact):(editingBase?mood.baseDirection:mood.direction);
    const level=editingBase
      ?(intensity<=34?mood.baseSubtle:intensity<=74?mood.baseModerate:intensity<=89?mood.baseIntense:mood.baseClimax)
      :(intensity<=34?mood.subtle:intensity<=74?mood.moderate:intensity<=89?mood.intense:mood.climax);
    const guidance=editingBase
      ?'IDENTITY LOCK: keep face, body, expression, people count, pose and outfit. Style photos guide era, optics and street context, never identity. Explicit user edits and Environment/location locks override the Mood scene.'
      :referenceCount>0
        ?'REFERENCES ONLY: assigned Identity photographs determine the face, never the two built-in Style people. Compose the requested scene with original-brief defaults only where not superseded.'
        :'NO BASE: compose the user-requested subject and space. The two built-in photos provide photographic optics only, never their actual faces or outfits.';
    const avoid=editingBase?(lite?mood.baseLiteAvoid:mood.baseAvoid):(lite?mood.liteAvoid:mood.avoid);
    const prompt=[original,'PV LAB MOOD / '+mood.name+': '+style+' '+level+' '+guidance+' Avoid: '+avoid+'.'].filter(Boolean).join('\n\n');
    const budget=lite?3000:5000,over=prompt.length-budget;
    return {prompt,metadata:{moodId:mood.id,moodIntensity:intensity,moodOriginalPrompt:original},
      error:over>0?'Direction and Mood exceed '+budget.toLocaleString()+' characters by '+over.toLocaleString()+'. The Mood stays unchanged; shorten your direction.':(!original&&!referenceCount?'Describe a subject or add an image before generating with a mood.':'')};
  }
  // Japanese Sumi-e edits the supplied Base rather than restaging a different scene.
  // Continuous creative intensity; wardrobe reinterpretation is conditional.
  if(mood.id==='sumi-ink'){
    const editingBase=referenceCount>0&&referenceMode!=='references';
    const lite=engine==='seedreamlite';
    const reduction=Math.round(intensity*.4);
    const expression='ARTISTIC STRENGTH '+intensity+'/100. Smoothly scale authentic brush strokes, diluted gray washes, paper texture and negative space, not pixel opacity. At 30 preserve a mostly photographic person, wardrobe and setting with light ink; at 60 balance expressive ink with fewer peripheral details; at 100 create a confidently executed Japanese ink-wash painting. Aim to simplify about '+reduction+'% of NONESSENTIAL background linework at this strength. Do not erase defining objects, change location or break perspective. Retain readable original facial structure, eyes and subtle natural skin warmth even at 100%.';
    const fashion=lite
      ?'WARDROBE: keep source garments recognizable. Gradually suggest Japanese avant-garde asymmetrical black draping or kimono-inspired tailoring only on compatible garments. No forced costumes or altered coverage. Explicit outfit directions win.'
      :'WARDROBE: retain the original garment type, skin coverage and identifiable silhouette. As strength increases, selectively suggest contemporary Japanese avant-garde / Yohji Yamamoto-inspired asymmetrical black tailoring, softly draped layers or kimono-inspired jacket lines only where the existing garment permits. Never force a kimono or replace incompatible outfits. For text-only scenes, Japanese-inspired fashion is optional and must suit the user prompt. Explicit wardrobe instructions take priority.';
    const preservation=editingBase
      ?lite
        ?'EDIT IMAGE 1, not a new scene. Keep identity, person count, anatomy, pose, original outfit, framing, crop, location and defining objects. Only unimportant background strokes may dissolve into washi. Follow user edits.'
        :'EDIT IMAGE 1, not a new scene. Preserve facial identity, age, eyes, expression, hair, anatomy, body proportions, skin coverage, number of people, pose, orientation, viewpoint, framing, crop and perspective. Keep original clothing identifiable and preserve the real architecture, furniture, street geometry and defining objects. Only unimportant peripheral strokes may dissolve into washi. Follow explicit user edits.'
      :referenceCount>0
        ?'REFERENCES ONLY: respect assigned Identity, Body, Pose and Style roles. Compose the requested scene without importing unrelated reference faces, clothing or locations.'
        :'NO BASE: follow the written subject, clothing and location. Never force a Japanese location or disregard requested garments.';
    const look=lite
      ?'Physical black sumi ink, diluted gray wash, dry-brush breaks, subtle warm ivory washi texture, gentle ink diffusion, recognizable realistic face and controlled negative space.'
      :mood.direction;
    const prompt=[original,'PV LAB MOOD / '+mood.name+': '+look+' '+expression+' '+fashion+' '+preservation+' Avoid: '+mood.avoid+'.'].filter(Boolean).join('\n\n');
    const budget=lite?3000:5000,over=prompt.length-budget;
    return {prompt,metadata:{moodId:mood.id,moodIntensity:intensity,moodOriginalPrompt:original},
      error:over>0?'Direction and Mood exceed '+budget.toLocaleString()+' characters by '+over.toLocaleString()+'. The Mood stays unchanged; shorten your direction.':(!original&&!referenceCount?'Describe a subject or add an image before generating with a mood.':'')};
  }
  // Hong Kong Nights: restore the approved October 10 photographic recipe.
  // One short art direction and the user's own photograph; no scene rebuilding
  // instructions, automatic cinematography reference map, or extra AI pass.
  // Expose one canonical creative direction while preserving historical
  // variation identifiers in saved History. 35mm Film Finish defaults on for new jobs.
  if(mood.id==='hong-kong-nights'){
    const variant=hongKongVariant(moodVariant);
    const film=filmFinish===null?null:filmFinishSettings(filmFinish??HONG_KONG_VARIANTS[variant].filmFinish);
    const strength=intensity<=34?mood.subtle:intensity>=76?mood.direction+' '+mood.intense:mood.direction;
    const variantDirection=variant==='original'?'':HONG_KONG_VARIANTS[variant].direction;
    // Keep a consistent optical recipe over the entire 1-100% strength range.
    // A supplied Base is a photograph to finish, not a brief to re-stage an
    // imagined Hong Kong street. The original open-ended 1990s night-film
    // direction is retained for text-only and References-only compositions.
    const editingBase=referenceCount>0&&referenceMode!=='references';
    const originalImageLock='EDIT IMAGE 1, not a new scene. Keep identical face, expression, age, hair, body, pose, outfit, framing, camera and every background building, sign and street element. Hong Kong Nights is a photographic light-and-air treatment, not an instruction to move anyone to Asia or add neon. Keep natural expressive beauty, warm healthy skin and softly visible eyes. Turn daylight into a dark, moody 1990s movie still while preserving the same people and geometry. Add softly darker frame borders and black pockets, never graphic bars. Visible translucent petrol-green fog recedes BEHIND the subject through real backlighting or existing windows, not over skin. Preserve selective petrol-green light around existing lamps and warm tungsten. Give existing outdoor pavement rain-slick wet sheen and reflected practicals without rain or new objects. Interior floor and furniture stay dry. Organic pushed 35mm texture; User direction takes priority.';
    // The Worker attaches two verified optical Style photos after the Base.
    // They guide light and atmosphere, never the original person or location.
    // The Lite edit input has a hard 3K compiled prompt budget. Keep the
    // complete user instruction and use a fixed concise canon, not truncation.
    const liteBaseLock='EDIT IMAGE 1, not a new scene. Keep identical face, expression, age, hair, body, pose, outfit, framing, camera and every background building, sign and street element. Hong Kong Nights is a photographic light-and-air treatment, not an instruction to move anyone to Asia or add neon. Keep natural expressive beauty, warm healthy skin and softly visible eyes. Same scene as a dark film-night still: shadowed frame edges, translucent background green fog, wet existing outdoor paving, unchanged people. Interiors dry. Fine 35mm texture. User direction takes priority.';
    const primaryOptics=engine==='seedreamlite'
      ?'OPTICS: tiny green practical lights recede into black; warm reflections outdoors, real skin.'
      :'PRIMARY FILM REFERENCE DNA (OPTICS ONLY): city taxi at night -> sparse green practicals receding into black intervals; wet night street -> broken amber reflections in humid night air. Transfer light only, never reference faces, cars, streets, signs, camera or location.';
    const sourceLightRouting=engine==='seedreamlite'
      ?'SCENE: PORTRAIT original face and outfit; STREET wet paving and green fog; ROOM dry interior, warm lamps, mist beyond existing windows.'
      :'SCENE ADAPTATION, only what IMAGE 1 visibly supports: FASHION PORTRAIT -> same face and outfit, dim film-night edges and green-lit distant fog. STREET OR TRANSIT -> original architecture and camera, wet existing paving and misty reflections. BEDROOM OR INTERIOR -> original dry furniture, warm lamps, humidity only beyond windows. No invented lamps, neon, cars or people.';
    const approvedPhotoStrength=intensity<=34
      ?'Subtle: quiet warm/cool film response, darker edges, delicate practical bloom.'
      :intensity<=69
        ?'Editorial: luminous natural skin against dark movie shadows, visible distant green-lit haze, dark edges, wet exterior reflections. No flat green veil.'
        :'Expressive: deeper natural night blacks, dark borders, clearly translucent green BACKGROUND fog, wet outdoor reflections and warm practical bloom. Preserve face and location.';
    // Smooth intensity: the 90% and 91% prompts have exactly the same structure.
    const continuousAtmosphere=engine==='seedreamlite'
      ?'MOOD STRENGTH '+intensity+'/100. At 60: dark film edges, green background haze, wet exterior ground. At 100: deeper fog and shadows, no green skin or wet rooms.'
      :'MOOD STRENGTH '+intensity+'/100. Scale atmospheric depth and bloom around existing practical lights; deepen real dark gaps and extend localized luminous falloff. From 60%, show dark movie-frame edges, translucent petrol-green BACKGROUND mist and wet outdoor paving. At higher strengths deepen receding humid depth, never tint skin green. Keep unaffected dry interiors, natural warm skin and unchanged architecture. No fog overlays, added lamps, digital noise or restaged locations.';
    const photoStrength=approvedPhotoStrength;
    const sceneAtmosphere=sourceLightRouting;
    const preservation=editingBase?'':referenceCount>0
      ?'The uploaded images only supply their assigned reference roles. Keep referenced people recognisable without copying unintended people.'
      :'Honor the requested subject and composition.';
    // Lite's documented 3K provider cap gets a fixed, equally source-safe
    // recipe. No user text is shortened, and model choice alone selects it.
    const liteTextStrength='1990s Hong Kong movie night: dark frame corners, warm skin, translucent green backlit distance, warm practical lights, wet existing outdoor ground and reflected lights. Fine 35mm grain; keep subject and place. '+(intensity>=76?'Deeper atmosphere, never a flat green filter.':intensity<=34?'Gently restrained mood.':'Clearly nocturnal and humid.');
    const look=editingBase?[engine==='seedreamlite'?liteBaseLock:originalImageLock,primaryOptics,sceneAtmosphere,photoStrength,continuousAtmosphere,variantDirection].filter(Boolean).join(' '):
      [engine==='seedreamlite'?liteTextStrength:strength,continuousAtmosphere,variantDirection].filter(Boolean).join(' ');
    const avoid=engine==='seedreamlite'?'green filter, fake fog/grain, copied faces, invented neon, indoor wetness, changed people or places':mood.avoid;
    const prompt=[original,'PV LAB MOOD / '+mood.name+': '+look+' '+preservation+' Avoid: '+avoid+'.'].filter(Boolean).join('\n\n');
    const budget=engine==='seedreamlite'?3000:5000,over=prompt.length-budget;
    return {prompt,metadata:{moodId:mood.id,moodIntensity:intensity,moodOriginalPrompt:original,moodVariant:variant,...(film?{filmFinish:film}:{})},
      error:over>0?'Direction and Mood exceed '+budget.toLocaleString()+' characters by '+over.toLocaleString()+'. The Mood stays unchanged; shorten your direction.':(!original&&!referenceCount?'Describe a subject or add an image before generating with a mood.':'')};
  }
  const hkVariant=mood.id==='hong-kong-nights'?hongKongVariant(moodVariant):null;
  const finish=hkVariant&&filmFinish!==null?filmFinishSettings(filmFinish??HONG_KONG_VARIANTS[hkVariant].filmFinish):null;
  const hkLook=hkVariant?HONG_KONG_VARIANTS[hkVariant].direction:'';
  const dreamcore=mood.id==='dreamcore',cinematic80s=mood.id==='80s-film',berlinRave=mood.id==='berlin-rave',syntheticRomance=mood.id==='synthetic-romance',midnightReverie=mood.id==='midnight-reverie',dreamBlur=mood.id==='dream-blur';
  // FIXED MOOD RECIPE: never switch between full/compact/ultra based on
  // direction length, reference count or whether a budget is almost exhausted.
  // Only the selected model and the Mood itself determine its established recipe.
  // Seedream Lite has a fixed 3,000-character model-specific formulation.
  // Hong Kong Nights uses its existing compact optical recipe on all 5K models
  // because its four Style photos and their reference guidance must also fit.
  // Other compact presets below are existing authored recipes, not truncations.
  const lite=engine==='seedreamlite';
  const compactDreamBlur=dreamBlur&&lite;
  const compactMidnight=midnightReverie&&lite;
  const ultraMidnight=midnightReverie&&lite;
  const compactHongKong=mood.id==='hong-kong-nights';
  const ultraHongKong=compactHongKong&&lite;
  const compactBerlinRave=berlinRave;
  const compactSyntheticRomance=syntheticRomance;
  const compactDreamcore=dreamcore;
  const compact80s=cinematic80s&&lite;
  const immersive80sBase=cinematic80s&&!lite&&intensity===100&&referenceCount>0&&referenceMode!=='references';
  const hyperPop=mood.id==='hyper-pop';
  const hyperLook=intensity<=34?(lite?mood.compactSubtle:mood.subtle):intensity<=69?(lite?mood.compactModerate:mood.moderate):intensity<=89?(lite?mood.compactIntense:mood.intense):(lite?mood.compactClimax:mood.climax);
  const dreamcoreTier=intensity<=34?'Subtle':intensity<=69?'Moderate':intensity<=89?'Immersive':intensity<=99?'Intense':'Climax';
  const dreamcoreKey=intensity<=34?'subtle':intensity<=69?'moderate':intensity<=89?'immersive':intensity<=99?'intense':'climax';
  const context=referenceCount===0?'No Base: use the written subject.':referenceMode==='references'?'Reference-only: follow requested output and explicitly assigned roles.':'Inspect the first Base image to choose PERSON or SCENE.';
  const eightyCore=compact80s
    ?intensity<=34?mood.compactLow:intensity<=69?mood.compactMid:mood.compact
    :intensity<=34?mood.lowDirection:intensity<=69?mood.midDirection:mood.direction;
  // Keep the chosen morphology stable for a given intensity. Rebuilding a
  // quote or updating references must not randomly alter the Mood instruction.
  const syntheticMorphologies=[
    'SELECTED MORPHOLOGY: identical original human face, engineered outer temples beyond facial landmarks, neck, exposed cable spine and shoulders.',
    'SELECTED MORPHOLOGY: human face emerging from an almost entirely black-chrome android body with articulated torso and limbs.',
    'SELECTED MORPHOLOGY: asymmetrical synthetic anatomy, partial organic skin, exposed functional cabling and intricate mechanical joints.',
    'SELECTED MORPHOLOGY: nearly complete humanoid robot with precise cranial plating around the unchanged original face, and complex internal mechanisms.',
    'SELECTED MORPHOLOGY: unmodified original face with radical torso and arm reconstruction, layered smoked-metal plates and routed cables.'
  ];
  const syntheticMorphology=syntheticRomance&&intensity>=35?syntheticMorphologies[Math.floor((intensity-35)/13)%syntheticMorphologies.length]:'';
  const ownerRelight=ownerNightFlashBase&&mood.id==='night-flash'&&['seedream','seedream55'].includes(engine)&&referenceMode==='base'&&referenceCount===1;
  const style=ownerRelight
    ?NIGHT_FLASH_HEADER+'Edit this exact Base photograph. Change only its lighting, color and film grain. Preserve every face with the original facial geometry, exact head angle, eye direction and expression. Preserve the pose, camera perspective, framing and crop. Relight the existing scene '+NIGHT_FLASH_LIGHT+', '+NIGHT_FLASH_FINISH+' '+mood.intense
    :hyperPop
    ?[lite?mood.compact:mood.direction,'CREATIVE INTENSITY '+intensity+'/100: change wardrobe materials and matching local set, NOT a saturation filter.',hyperLook].join(' ')
    :syntheticRomance
    ?[compactSyntheticRomance?mood.compact:mood.direction,syntheticMorphology,'Creative intensity '+intensity+'/100: physical reconstruction, NOT a pixel filter.',compactSyntheticRomance?mood['compact'+dreamcoreTier]:mood[dreamcoreKey]].join(' ')
    :berlinRave
    ?[compactBerlinRave?mood.compact:mood.direction,
      'Creative intensity '+intensity+'/100: wardrobe, night lighting and atmosphere transformation, NOT a pixel-opacity filter.',
      compactBerlinRave?mood['compact'+dreamcoreTier]:mood[dreamcoreKey]
    ].join(' ')
    :dreamcore
    ?[compactDreamcore?mood.compact:[mood.direction,mood.routing,mood.person,mood.organic,mood.portrait,mood.architecture,mood.atmosphere].join(' '),
      context,'Creative intensity '+intensity+'/100; artistic instruction strength, NOT literal pixel opacity.',
      compactDreamcore?mood['compact'+dreamcoreTier]:mood[dreamcoreKey]
    ].join(' ')
    :cinematic80s
      ?immersive80sBase
        ?[mood.base100Direction,context].join(' ')
        :[eightyCore,context,
          'Creative intensity '+intensity+'/100; cinematic generation instructions, NOT a pixel filter.',
          compact80s?mood['compact'+dreamcoreTier]:mood[dreamcoreKey]
        ].join(' ')
      :dreamBlur
        ?[
          compactDreamBlur?mood.compact:mood.direction,
          compactDreamBlur?mood.compactRouting:mood.routing,
          'Shutter-drag intensity '+intensity+'/100: a visibly re-exposed photograph with scene-wide optics, not graphics or a uniform filter.',
          compactDreamBlur?mood['compact'+dreamcoreTier]:mood[dreamcoreKey],
          'IDENTITY FIRST / BASE FRAME LOCK: if the customer supplied a photograph, preserve identical crop, subject size, orientation, pose, body and camera viewpoint. Light and film texture may change strongly, the scene cannot be replaced. Style photos never control identity or composition.'
        ].join(' ')
      :midnightReverie
        ?[
          ultraMidnight?mood.ultra:compactMidnight?mood.compact:mood.direction,
          ultraMidnight?mood.ultraRouting:compactMidnight?mood.compactRouting:mood.routing,
          ultraMidnight?'One flash plus cobalt ambient, one image.':'CAPTURE then AMBIENT AFTERIMAGE in ONE real-looking exposure and one generation, never two API calls.',
          ultraMidnight?mood['ultra'+dreamcoreTier]:compactMidnight?mood['compact'+dreamcoreTier]:mood[dreamcoreKey],
          ultraMidnight
            ?'IDENTITY FIRST: same face, eyes, outfit, pose and camera. Blur only background moving light.'
            :'IDENTITY FIRST: same face, eyes, age, anatomy, clothing, pose, camera angle, person count and location. Flash freezes real person; trailing glow lives on lights, not cheeks or limbs.'
        ].join(' ')
      :mood.id==='hong-kong-nights'
        ?ultraHongKong
          ?[
            mood.ultra, mood.ultraRouting,hkLook,
            intensity===100?'MAXIMUM 100%: dense luminous humid air; thin black letterbox bars top/bottom without hiding the subject.':intensity>=70?'Strong night atmosphere and luminous haze with rich dark gaps.':'Gentle photographic night atmosphere.',
            'IDENTITY FIRST: keep Base/Identity facial geometry, expression, hairline, anatomy, outfit, pose, place and framing. Style references guide optics, not faces. GRAIN: fine integrated film texture. BLOOM: optical softness of people and setting. HALATION: only existing lamps, windows and specular reflections, no body halo or bright backdrop patch. WET / GLOSS: plausible glass and polished surfaces, no invented rain.'
          ].join(' ')
          :[
          compactHongKong?mood.compact:mood.direction,
          compactHongKong?mood.compactRouting:mood.cinematography,
          'Photographic treatment strength '+intensity+'/100: reconstruct cinematic scene lighting, NOT a green overlay or post-process filter.',
          intensity<=34?mood.subtle:intensity<=69?mood.moderate:intensity<100?mood.intense:mood.climax,
          hkLook,
          compactHongKong
            ?'IDENTITY FIRST: Base/Identity images control facial geometry, eyes, age, expression and hairline. Preserve body, pose, wardrobe, camera and original scene. Style references are optics only. GRAIN: fine integrated texture, no coarse generated noise. BLOOM: motivated scene-wide optical softness. HALATION: spread only at existing lamps, windows and specular reflections, no body halo or bright backdrop patch. WET / GLOSS: moisture sheen only on believable existing surfaces.'
            :'IDENTITY FIRST at every strength: Base/Identity references govern facial geometry, age, expression and hairline. Keep the Base location, architecture, subject, wardrobe, body, pose, camera and composition while allowing pores, hair and fabric edges to soften optically without reshaping the face. Style references contribute optical lighting, never other people. WET / GLOSS: integrate reflective moisture only into appropriate glass, floors and surfaces; no water on sofas or skin. GRAIN: fine natural photochemical texture, no coarse generated noise. BLOOM: luminous light spread across the real environment and subject, not a flat filter. HALATION: luminous spill tied to existing lamps, windows and specular reflections, no body outline, glowing silhouette or bright backdrop patch.'
        ].join(' ')
        :mood.id==='90s-cinema'
          ?[lite?mood.compact:mood.direction,
            'CINEMA STRENGTH '+intensity+'/100: increase original-light film density and atmosphere, never add theatrical light sources or decorative film borders.',
            intensity<=34?mood.subtle:intensity<=75?mood.moderate:intensity<=89?mood.intense:mood.climax
          ].join(' ')
        :mood.id==='soft-pastel-film'
          ?[mood.direction,
            'FILM STRENGTH '+intensity+'/100: photographic color and emulsion character only, not a change of identity, location, time of day or exposure logic.',
            intensity<=34?mood.subtle:intensity<=69?mood.moderate:intensity<=89?mood.immersive:intensity<100?mood.intense:mood.climax
          ].join(' ')
        :intensity<=34?mood.subtle:intensity>=76?mood.direction+' '+mood.intense:mood.direction;
  const preservation=referenceCount>0
    ?referenceMode==='references'
      ?'The uploaded images only supply their assigned reference roles. Keep referenced people recognisable without copying unintended people.'
      :hyperPop
        ?(lite?'BASE: keep recognizable face, skin, hair, number of people, body, pose, camera and scene geometry. At moderate/high strength ALLOW outfit and compatible background material transformation. Style sources only supply material vocabulary, never their person, exact garment or place. Respect explicit customer constraints.':'BASE PHOTO / IDENTITY AND CAMERA ANCHOR: preserve recognizable face, age, skin tone, hair, number of people, proportions, principal pose, lens angle, framing and essential scene geometry. The selected Mood explicitly authorizes graduated MATERIAL CHANGES to clothing and compatible surrounding surfaces at medium/high strength. At low strength original clothing and set remain. Style photographs inform material physics and tailoring vocabulary, NEVER their pictured models, faces, exact outfits or scenes. Honor explicit garment, body coverage, location and identity constraints. No extra people or anatomical change.')
      :syntheticRomance
        ?compactSyntheticRomance
          ?'Base/Identity FACE: keep the exact original facial features, expression, gaze and age untouched regardless of intensity. Keep subject count, proportions, pose, crop and camera. ALLOW replacement of wardrobe, body skin, limbs and torso by machinery; high intensity allows industrial scene reconstruction. Honor assigned roles and explicit user edits.'
          :'The first reference is the Base person: preserve facial identity when visible, number of subjects, pose, crop, anatomy proportions and camera. Explicitly ALLOW replacement of wardrobe, skin, limbs, torso and body surfaces with engineered machinery. At high intensity ALLOW industrial scene reconstruction. Respect assigned reference roles and Lock Identity guidance; preservation is not guaranteed.'
      :berlinRave
        ?'Base: keep the same character, subject count, main pose, facing direction, camera distance, subject size, crop and location geometry. Full-length stays full-length; back-facing stays back-facing. Only small limb adjustments for garment fit. Style visible areas only.'
        :mood.id==='dreamcore'
        ?compactDreamcore
          ?'Base: preserve identity, main gesture, camera and garment coverage. Allow mood-driven recoloring, materials and compatible support reconstruction; respect assigned roles.'
          :'Base: preserve identity, proportions, main gesture, camera and garment coverage. Allow clothing recoloring, material changes and local support reconstruction with minimal contact corrections. Keep the scene recognizable and respect assigned roles.'
        :dreamBlur
        ?'BASE IMAGE FIRST: exact original subject count, pose, body orientation, clothing and skin coverage, scene objects, background, lens perspective and framing. If the original was full length, DO NOT zoom into a headshot. Style photographs are only for analog optics. Respect explicit customer-directed edits.'
        :compactHongKong
          ?'Honor assigned reference roles.'
        :cinematic80s
          ?'The first reference is the base photograph. Preserve identity, expression, hair, body, pose, camera, framing and actual place. '+(intensity>=70?'Only small period clothing details and already-visible modern objects may change; retain garment category, colors, material and coverage.':'Keep clothes and environmental details unchanged.')+' Explicit user instructions and assigned roles take priority.'
          :'The first reference is the base photograph. Preserve face, identity, real body proportions, pose, camera, wardrobe and composition unless the user specifically asks to change them. Preservation is guidance, not a guarantee.'
    :'Honor the requested subject and composition.';
  const prompt=[original,'PV LAB MOOD / '+mood.name+': '+style+' '+preservation+' Avoid: '+(compactDreamBlur||compactMidnight||ultraMidnight?mood.compactAvoid:compactHongKong?'flat green tint, direct flash unchanged, plastic skin, body halos, invented lamps, facial reshaping, flat fog, copied Style scenes':((mood.id==='90s-cinema'&&lite)||compactDreamcore||compact80s||compactBerlinRave||compactSyntheticRomance||(hyperPop&&lite))?mood.compactAvoid:mood.avoid)+'.'].filter(Boolean).join('\n\n');
  const budget=lite?3000:5000,over=prompt.length-budget;
  return {prompt,metadata:{moodId:mood.id,moodIntensity:intensity,moodOriginalPrompt:original,...(hkVariant?{moodVariant:hkVariant}:{}),...(finish?{filmFinish:finish}:{})},
    error:over>0?'Direction and Mood exceed '+budget.toLocaleString()+' characters by '+over.toLocaleString()+'. The Mood stays unchanged; shorten your direction.':(!original&&!referenceCount?'Describe a subject or add an image before generating with a mood.':'')};
}

/* Keep the Mood gallery's height independent of the image composer height.
   The deck may grow when references are added; move the popup over its dimmed
   upper edge when necessary rather than compressing the gallery rows. */
export function moodsPanelViewportGeometry({composerTop,viewportTop=0,viewportHeight,viewportWidth,panelHeight}){
  const mobile=viewportWidth<=740;
  const topInset=mobile?14:28,bottomInset=mobile?10:16,gap=mobile?10:14;
  const viewportSpace=Math.max(160,Math.floor(viewportHeight-topInset-bottomInset));
  const maxHeight=Math.min(720,viewportSpace,mobile?Math.floor(viewportHeight*.7):720);
  const displayedHeight=Math.min(maxHeight,Number.isFinite(panelHeight)?Math.max(0,panelHeight):(mobile?295:325));
  const above=Math.floor(composerTop-viewportTop-topInset-gap);
  return {gap,maxHeight,overlap:Math.ceil(Math.max(0,displayedHeight-above)),tight:maxHeight<(mobile?420:310)};
}

export function preparePersonalMoodPrompt(input='',mood,intensity=60,options={}){
  const original=String(input||'').trim();
  if(!mood||!mood.id)return {prompt:original,metadata:{},error:'Choose a saved Mood.'};
  const title=String(mood.name||'My Mood').trim().slice(0,64);
  const direction=String(mood.direction||'').trim();
  const baseId=moodById(mood.baseMoodId)?.id||null;
  const strength=Math.max(1,Math.min(100,Math.round(Number(intensity)||60)));
  // Saved Moods use the same fixed recipe as their curated base.
  // Never silently recompile the base direction when a user adds text or refs.
  const base=baseId?prepareMoodPrompt(original,baseId,strength,{...options,filmFinish:null}):{prompt:original,error:''};
  const added='PV LAB MY MOOD / '+title+': Apply this REUSABLE LOOK to the current requested image, not as a replacement subject or scenery. '+direction+'. Preserve explicitly assigned reference roles and the user\'s subject and composition. Style guidance only; saved board images are inspiration and are not automatically attached to this request.';
  const prompt=[base.prompt,added].filter(Boolean).join('\n\n');
  const budget=options.engine==='seedreamlite'?3000:5000,over=prompt.length-budget;
  const referenceCount=Number(options.referenceCount)||0;
  const nonBudgetError=base.error&&!/exceed \d[\d,]* characters by/.test(base.error)?base.error:'';
  return {prompt,metadata:{moodId:'custom',customMoodName:title,customMoodBoardId:mood.id,moodIntensity:strength,moodOriginalPrompt:original},
    error:nonBudgetError||(over>0?'Direction and saved Mood exceed '+budget.toLocaleString()+' characters by '+over.toLocaleString()+'. The Mood stays unchanged; shorten your direction or edit your saved Mood.':base.error||(!original&&!referenceCount?'Describe a subject or add an image before using this Mood.':''))};
}

export function createMoodSelector({panel,button,getEngine,getOwner=()=>false,chooseEngine,onChange,onOpen,onCreatePersonal=()=>{},onEditPersonal=()=>{},onNightFlashFinish}){
  const grid=panel.querySelector('#composer-moods-grid');
  const createMoodButton=panel.querySelector('#composer-moods-create');
  const filters=panel.querySelector('#composer-moods-filters');
  const slider=panel.querySelector('#composer-moods-intensity');
  const intensityLabel=panel.querySelector('label[for="composer-moods-intensity"]');
  const amount=panel.querySelector('#composer-moods-amount');
  const browseCount=panel.querySelector('#composer-moods-browse-count');
  const summary=panel.querySelector('#composer-moods-summary');
  const selection=panel.querySelector('#composer-moods-selection');
  const selectedLabel=panel.querySelector('#composer-moods-current-label');
  const hint=panel.querySelector('#composer-moods-compat');
  const switcher=panel.querySelector('#composer-moods-switch');
  const publicSwitcherText=switcher.textContent;
  const done=panel.querySelector('#composer-moods-done');
  const clearButton=panel.querySelector('#composer-moods-none');
  const aboutButton=panel.querySelector('#composer-moods-about');
  const aboutDetails=panel.querySelector('#composer-moods-explanation');
  const backdrop=panel.parentElement.querySelector('#composer-moods-backdrop');
  let selected=null,intensity=60,category='All',personalMoods=[],hkVariation='original';
  const finishPanel=document.createElement('div');finishPanel.hidden=true;
  const finishControls=createFilmFinishControls(finishPanel,{onChange:()=>onChange(),compact:true});
  const controlDeck=panel.querySelector('.moods-controls');
  controlDeck?.insertBefore(finishPanel,controlDeck.querySelector('.moods-actions'));
  const variationBar=document.createElement('div');
  variationBar.className='hk-variation-bar';variationBar.hidden=true;
  variationBar.setAttribute('role','group');
  variationBar.setAttribute('aria-label','Hong Kong Nights photographic direction');
  const variationCaption=document.createElement('span');
  variationCaption.className='hk-variation-caption';
  variationCaption.textContent='Photo direction';
  variationBar.append(variationCaption);
  const variationChoices=document.createElement('div');
  variationChoices.className='hk-variation-choices';
  const variationButtons=new Map();
  for(const [id,look] of Object.entries(HONG_KONG_VARIANTS)){
    const variantButton=document.createElement('button');
    variantButton.type='button';variantButton.className='hk-variation-choice';
    variantButton.textContent=look.label;variantButton.title=look.direction;
    variantButton.setAttribute('aria-pressed','false');
    variantButton.onclick=()=>{
      if(selected!=='hong-kong-nights'||hkVariation===id)return;
      hkVariation=id;finishControls.set(look.filmFinish);render();fitPanelViewport();onChange();
    };
    variationChoices.append(variantButton);variationButtons.set(id,variantButton);
  }
  variationBar.append(variationChoices);
  controlDeck?.insertBefore(variationBar,finishPanel);
  const boardById=id=>personalMoods.find(board=>'custom:'+board.id===id)||null;
  const findMood=id=>moodById(id)||boardById(id);
  const desktopGridColumns=5,initiallyVisibleRows=2;
  // Keep the full creative directions available while making the grid scannable.
  const captions={
    'dream-blur':'Light leaks, motion, feelings',
    'midnight-reverie':'Flash-frozen, cobalt afterglow',
    'hong-kong-nights':'Emerald haze, night romance',
    'night-flash':'After-dark flash',
    'fisheye-2000':'Raw fisheye, hard flash, Y2K',
    'dreamcore':'Pearl light, liminal spaces',
    '90s-cinema':'35mm warmth and texture',
    'polaroid-600':'Instant film, imperfect flash',
    'fashion-editorial':'Refined fashion direction',
    'berlin-rave':'Underground couture',
    'soft-pastel-film':'Quiet creamy daylight',
    '80s-film':'Burned light, saturated color',
    'synthetic-romance':'Black chrome, human longing',
    'fallen-angel':'Colossal wings, apocalyptic light',
    'kodak-gold':'Golden color, organic grain',
    'frutiger-aero':'Translucent Y2K optimism',
    'hyper-pop':'Chrome-cloud couture',
    'sumi-ink':'Black ink on warm washi'
  };
  const tabs=new Map(),cards=new Map();
  for(const name of [...MOOD_DISCOVERY_GROUPS,'My Moods']){
    const tab=document.createElement('button');tab.type='button';tab.className='moods-filter';tab.textContent=name;
    tab.onclick=()=>{category=name;grid.scrollTop=0;render();fitGridViewport();fitPanelViewport();};filters.append(tab);tabs.set(name,tab);
  }
  const emptyPersonal=document.createElement('div');
  emptyPersonal.className='moods-my-empty';emptyPersonal.hidden=true;
  const emptyTitle=document.createElement('strong');emptyTitle.textContent='Your private moodboards';
  const emptyNote=document.createElement('p');emptyNote.textContent='Save a look from an image result or create a style of your own.';
  const createButton=document.createElement('button');createButton.type='button';createButton.textContent='+ Create a Mood';
  const startPersonalMood=()=>{close();onCreatePersonal();};
  createButton.onclick=startPersonalMood;
  emptyPersonal.append(emptyTitle,emptyNote,createButton);grid.append(emptyPersonal);
  function appendMoodCard(mood,onChoose){
    const card=document.createElement('button');card.type='button';card.className='moods-card';
    card.setAttribute('aria-label','Select '+mood.name);if(!onChoose)card.setAttribute('aria-pressed','false');
    card.title=mood.description;card.setAttribute('aria-description',moodDiscoveryGroup(mood.id)?mood.description+' '+moodDiscoveryDisclosure(mood.id):mood.description);
    const media=document.createElement('span');media.className='moods-card-media moods-look-'+mood.id;
    const image=document.createElement('img');image.src=moodPreviewURL(mood);image.onerror=()=>{image.onerror=null;image.src=mood.preview;};image.alt='';image.loading='lazy';image.decoding='async';media.append(image);
    const info=document.createElement('span');info.className='moods-card-copy';
    const title=document.createElement('strong');title.textContent=mood.name;
    const subtitle=document.createElement('small');subtitle.textContent=onChoose?mood.description:mood.ownerOnly?'PV Soul · Owner test':captions[mood.id]||mood.description;info.append(title,subtitle);
    card.append(media,info);
    if(onChoose)card.onclick=onChoose;else card.onclick=()=>{selected=selected===mood.id?null:mood.id;if(mood.ownerOnly&&!getOwner()){selected=null;render();return;}if(selected==='hong-kong-nights'){hkVariation='original';finishControls.set(HONG_KONG_FILM_FINISH);}if(selected&&mood.defaultIntensity)intensity=mood.defaultIntensity;if(selected&&mood.ownerOnly)chooseEngine('soul2');render();fitPanelViewport();onChange({selectedMood:true});};
    grid.append(card);cards.set(mood.id,card);
  }
  const nightFlashFinishId='night-flash-photo-finish';
  for(const mood of MOODS){
    appendMoodCard(mood);
    if(mood.id==='night-flash'&&onNightFlashFinish){
      appendMoodCard({...mood,id:nightFlashFinishId,ownerOnly:true,name:'Night Flash · Photo Finish',description:'Keep your Base photo · Owner test'},()=>{
        if(!getOwner())return;
        close();onNightFlashFinish();
      });
    }
  }
  function syncOwnerCards(){
    for(const mood of OWNER_MOODS){
      const card=cards.get(mood.id);
      if(getOwner()){if(!card)appendMoodCard(mood);}
      else{card?.remove();cards.delete(mood.id);if(selected===mood.id)selected=null;}
    }
  }
  function render(){
    syncOwnerCards();
    const nightFlashFinishCard=cards.get(nightFlashFinishId);
    if(nightFlashFinishCard)nightFlashFinishCard.hidden=!getOwner()||!['All','Photography'].includes(category);
    for(const [name,tab] of tabs){tab.classList.toggle('is-selected',category===name);tab.setAttribute('aria-pressed',String(category===name));}
    for(const mood of [...MOODS,...(getOwner()?OWNER_MOODS:[]),...personalMoods]){
      const key=mood.category==='My Moods'?'custom:'+mood.id:mood.id,card=cards.get(key);
      if(!card)continue;
      const group=mood.category==='My Moods'?'My Moods':moodDiscoveryGroup(mood.id)||
        (mood.category==='Experimental'?'Transformations':mood.category==='Analog'?'Photography':mood.category);
      const hidden=category!=='All'&&category!==group;
      card.hidden=hidden;if(card.customWrap)card.customWrap.hidden=hidden;
      card.classList.toggle('is-selected',key===selected);
      card.setAttribute('aria-pressed',String(key===selected));
    }
    emptyPersonal.hidden=category!=='My Moods'||personalMoods.length>0;
    const fixedIntensity=!!moodById(selected)?.fixedIntensity;
    intensityLabel.hidden=amount.hidden=slider.hidden=fixedIntensity;
    slider.value=String(intensity);slider.style.setProperty('--moods-progress',((intensity-1)/99*100).toFixed(2)+'%');slider.disabled=!selected||fixedIntensity;amount.textContent=intensity+'%';
    finishPanel.hidden=selected!=='hong-kong-nights';
    variationBar.hidden=true; // New generations use a single Hong Kong Nights treatment.
    for(const [id,b] of variationButtons){b.classList.toggle('is-selected',hkVariation===id);b.setAttribute('aria-pressed',String(hkVariation===id));}
    controlDeck?.classList.toggle('has-film-finish',!finishPanel.hidden);
    const chosen=findMood(selected);
    summary.textContent=chosen?chosen.name:'';
    summary.title=chosen?.description||chosen?.direction||'';
    selection.hidden=!chosen;
    selectedLabel.hidden=!chosen;
    const soulNightFlash=getEngine()==='soul2';
    const privateMood=chosen?.ownerOnly===true;
    const compatible=privateMood?soulNightFlash:MOOD_MODELS.includes(getEngine())||(soulNightFlash&&(!selected||selected==='night-flash'));
    hint.textContent=compatible?'':privateMood?'Choose PV Soul to test Won Kar Night.':soulNightFlash?'Soul supports Night Flash here. Choose another image model for this Mood.':'This image model does not support Moods. Try Seedream Pro or Lite, Krea 3, Nano Banana, Qwen Image 3.0 or Z-Image Spicy.';
    switcher.textContent=privateMood?'Use PV Soul':publicSwitcherText;
    hint.hidden=compatible;
    switcher.hidden=compatible;
    switcher.disabled=!chosen;
    done.hidden=!compatible;
    done.disabled=!chosen;
    clearButton.disabled=!chosen;
    const moodLabel=button.querySelector('.composer-mood-label');
    if(moodLabel)moodLabel.textContent=chosen?chosen.name:'Moods';
    else button.textContent=chosen?'✦ '+chosen.name:'✦ Moods';
    button.classList.toggle('is-mood-selected',!!chosen);
    button.setAttribute('aria-expanded',String(!panel.hidden));
  }
  function fitPanelViewport(){
    if(panel.hidden||document.documentElement.classList.contains('pv-native-lab'))return;
    const visual=window.visualViewport;
    const frame={
      composerTop:panel.parentElement.getBoundingClientRect().top,
      viewportTop:visual?.offsetTop||0,
      viewportHeight:visual?.height||window.innerHeight,
      viewportWidth:window.innerWidth
    };
    // First restore the full viewport-based height. Measuring before this step
    // would read a compressed panel left over from the previous deck state.
    const available=moodsPanelViewportGeometry(frame);
    panel.style.setProperty('--moods-anchor-gap',available.gap+'px');
    panel.style.setProperty('--moods-available-height',available.maxHeight+'px');
    panel.classList.toggle('is-viewport-tight',available.tight);
    const placed=moodsPanelViewportGeometry({...frame,panelHeight:panel.getBoundingClientRect().height});
    panel.style.setProperty('--moods-overlap',placed.overlap+'px');
    updateBrowseCount();
  }
  function setPersonalMoods(next=[]){
    for(const old of personalMoods){const key='custom:'+old.id,card=cards.get(key);card?.customWrap?.remove();cards.delete(key);}
    personalMoods=next.filter(board=>board&&typeof board.id==='string'&&typeof board.name==='string').slice(0,30).map(board=>({...board,category:'My Moods'}));
    for(const board of personalMoods){
      const key='custom:'+board.id,wrap=document.createElement('div');
      wrap.className='moods-board-wrap';
      const card=document.createElement('button');card.type='button';card.className='moods-card';
      card.setAttribute('aria-label','Use saved mood '+board.name);
      card.setAttribute('aria-pressed',String(selected===key));
      const media=document.createElement('span');media.className='moods-card-media moods-board-cover';
      if(board.previewUrl){const img=document.createElement('img');img.src=board.previewUrl;img.alt='';img.decoding='async';img.loading='lazy';media.append(img);}
      else{const placeholder=document.createElement('span');placeholder.className='moods-board-placeholder';placeholder.textContent='✦';media.append(placeholder);}
      if(board.imageIds?.length>1){const number=document.createElement('small');number.className='moods-board-count';number.textContent=board.imageIds.length+' images';media.append(number);}
      const copy=document.createElement('span');copy.className='moods-card-copy';
      const title=document.createElement('strong');title.textContent=board.name;
      const sub=document.createElement('small');sub.textContent=board.direction||((moodById(board.baseMoodId)?.name||'Saved')+' creative direction');
      card.title=sub.textContent;card.setAttribute('aria-description',sub.textContent);
      copy.append(title,sub);card.append(media,copy);
      card.onclick=()=>{selected=key;intensity=board.intensity||60;render();onChange({selectedMood:true});};
      const edit=document.createElement('button');edit.type='button';edit.className='moods-board-edit';edit.textContent='Edit';
      edit.setAttribute('aria-label','Edit moodboard '+board.name);
      edit.onclick=event=>{event.stopPropagation();close();onEditPersonal(board);};
      wrap.append(card,edit);card.customWrap=wrap;grid.append(wrap);cards.set(key,card);
    }
    if(selected?.startsWith('custom:')&&!boardById(selected)){selected=null;intensity=60;onChange();}
    render();
    if(!panel.hidden){fitGridViewport();fitPanelViewport();}
  }
  // Show exactly two complete rows before scrolling reveals the remaining Moods.
  function fitGridViewport(){
    if(panel.hidden||document.documentElement.classList.contains('pv-native-lab'))return;
    const visible=[...cards.values()].filter(card=>!card.hidden);
    grid.style.maxHeight='';
    if(window.innerWidth<=740||visible.length<=desktopGridColumns*initiallyVisibleRows){
      grid.tabIndex=visible.length>desktopGridColumns?0:-1;
      return;
    }
    const last=visible[desktopGridColumns*initiallyVisibleRows-1];
    const bounds=grid.getBoundingClientRect(),cardBounds=last.getBoundingClientRect();
    const bottomPadding=parseFloat(getComputedStyle(grid).paddingBottom)||0;
    const firstTwoRows=Math.ceil(cardBounds.bottom-bounds.top+grid.scrollTop+bottomPadding);
    if(firstTwoRows>0)grid.style.maxHeight=firstTwoRows+'px';
    grid.tabIndex=0;
  }
  function updateBrowseCount(){
    if(!browseCount||panel.hidden)return;
    const visible=[...cards.values()].filter(card=>!card.hidden);
    browseCount.hidden=!visible.length;
    if(!visible.length)return;
    const bounds=grid.getBoundingClientRect();
    let revealed=0;
    visible.forEach((card,index)=>{if(card.getBoundingClientRect().bottom<=bounds.bottom+2)revealed=index+1;});
    browseCount.textContent=grid.scrollHeight>grid.clientHeight+2
      ?revealed+' of '+visible.length+' moods'
      :visible.length+' mood'+(visible.length===1?'':'s');
  }
  grid.addEventListener('scroll',updateBrowseCount,{passive:true});
  function closeAbout(restoreFocus=false){
    if(aboutDetails.hidden)return;
    aboutDetails.hidden=true;
    aboutButton.setAttribute('aria-expanded','false');
    if(restoreFocus&&!panel.hidden)aboutButton.focus();
  }
  function close(restoreFocus=false){
    const wasOpen=!panel.hidden;
    closeAbout();panel.hidden=true;backdrop.hidden=true;
    panel.parentElement.classList.remove('is-moods-open');
    button.setAttribute('aria-expanded','false');
    if(restoreFocus&&wasOpen&&!button.hidden)button.focus();
  }
  function open(){
    if(button.disabled)return;
    onOpen();closeAbout();panel.hidden=false;backdrop.hidden=false;
    panel.parentElement.classList.add('is-moods-open');
    render();grid.scrollTop=0;fitGridViewport();fitPanelViewport();
    if(selected==='sumi-ink'){
      const card=cards.get(selected),viewport=grid.getBoundingClientRect();
      if(card&&card.getBoundingClientRect().bottom>viewport.bottom)
        grid.scrollTop+=card.getBoundingClientRect().bottom-viewport.bottom+4;
    }
    panel.querySelector('#composer-moods-title')?.focus();
  }
  function clear(silent=false){selected=null;intensity=60;hkVariation='original';finishControls.set();close(!silent);render();if(!silent)onChange();}
  function restore(settings,silent=false){
    const mood=moodById(settings?.moodId);
    selected=settings?.moodId==='custom'&&typeof settings.customMoodBoardId==='string'?'custom:'+settings.customMoodBoardId:mood?.id||null;
    intensity=mood?.fixedIntensity?mood.defaultIntensity:Math.min(100,Math.max(1,Number(settings?.moodIntensity)||60));
    hkVariation='original'; // Historic look IDs remain in History; Reuse starts canonical.
    finishControls.set(settings?.filmFinish||(selected==='hong-kong-nights'?HONG_KONG_VARIANTS[hkVariation].filmFinish:HONG_KONG_FILM_FINISH));
    close();render();if(!silent)onChange();
  }
  function enrich(prompt,options={}){
    if(moodById(selected)?.ownerOnly&&!getOwner())return {prompt:String(prompt||'').trim(),metadata:{},error:'This Mood is available to the owner only.'};
    if(selected?.startsWith('custom:')){
      if(options.engine==='soul2')return {prompt:String(prompt||'').trim(),metadata:{},error:'Soul supports the built-in Night Flash Mood here. Choose another image model for saved Moods.'};
      const mood=boardById(selected);
      return mood?preparePersonalMoodPrompt(prompt,mood,intensity,options):{prompt:String(prompt||'').trim(),metadata:{},error:'This saved Mood is not available. Open My Moods and choose another.'};
    }
    return prepareMoodPrompt(prompt,selected,intensity,{...options,moodVariant:hkVariation,filmFinish:finishControls.get()});
  }
  function error(engine,prompt,count=0,referenceMode='base'){return enrich(prompt,{engine,referenceCount:count,referenceMode}).error;}
  function sync({visible=true,locked=false}={}){button.hidden=!visible;button.disabled=locked;finishControls.lock(locked);if(!visible||locked)close();if(visible)render();}
  slider.addEventListener('input',()=>{if(slider.disabled)return;intensity=Number(slider.value);render();onChange();});
  button.onclick=()=>{if(panel.hidden)open();else close();};
  // Close when clicking anywhere outside the popup; consume that first click
  // so an underlying gallery card or Generate button is not activated.
  document.addEventListener('click',event=>{
    if(panel.hidden||panel.contains(event.target)||event.target===button)return;
    event.preventDefault();event.stopPropagation();
    close(true);
  },true);
  backdrop.onclick=()=>close(true);
  panel.querySelector('#composer-moods-close').onclick=()=>close(true);
  done.onclick=()=>close(true);
  clearButton.onclick=()=>clear();
  createMoodButton.onclick=startPersonalMood;
  aboutButton.addEventListener('click',()=>{
    const opening=aboutDetails.hidden;
    aboutDetails.hidden=!opening;
    aboutButton.setAttribute('aria-expanded',String(opening));
  });
  panel.addEventListener('click',event=>{
    if(!event.target.closest('.moods-about'))closeAbout();
  });
  panel.addEventListener('keydown',event=>{
    if(event.key==='Escape'){
      event.preventDefault();event.stopPropagation();
      if(!aboutDetails.hidden)closeAbout(true);
      else close(true);
    }
    if(event.key==='Tab'){
      const tabbables=[...panel.querySelectorAll('button:not(:disabled),input:not(:disabled)')]
        .filter(el=>!el.hidden&&!el.closest('[hidden]')&&el.getClientRects().length>0);
      if(!tabbables.length)return;
      const first=tabbables[0],last=tabbables[tabbables.length-1];
      if(event.shiftKey&&(document.activeElement===first||document.activeElement===panel.querySelector('#composer-moods-title'))){
        event.preventDefault();last.focus();
      }else if(!event.shiftKey&&document.activeElement===last){
        event.preventDefault();first.focus();
      }
    }
  });
  switcher.onclick=()=>{chooseEngine(moodById(selected)?.ownerOnly?'soul2':'seedream55');render();onChange({selectedMood:true});};
  grid.setAttribute('aria-label','Available moods; scroll down to explore more looks');
  function refreshViewport(){
    if(panel.hidden||document.documentElement.classList.contains('pv-native-lab'))return;
    fitGridViewport();fitPanelViewport();
  }
  window.addEventListener('resize',refreshViewport);
  window.visualViewport?.addEventListener('resize',refreshViewport);
  window.visualViewport?.addEventListener('scroll',refreshViewport);
  document.fonts?.ready.then(refreshViewport);
  if(typeof ResizeObserver==='function'){
    const observer=new ResizeObserver(refreshViewport);
    observer.observe(panel.parentElement);
  }
  render();
  return {active:()=>!!selected,selected:()=>selected,intensity:()=>intensity,variant:()=>selected==='hong-kong-nights'?hkVariation:null,enrich,error,setPersonalMoods,
    invalid:(engine,prompt,count=0,referenceMode='base')=>!!error(engine,prompt,count,referenceMode),
    sync,open,close,clear,restore};
}

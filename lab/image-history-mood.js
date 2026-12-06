import {PUBLIC_DOLL_MOODS} from './doll-universe-draft.js';
// History-only recovery: explicit saved identifiers win. Only known PV LAB
// recipe headers or saved reference manifests recover missing metadata.
// Do not modify jobs, prompts, generation settings or provider requests.
export const HISTORY_MOOD_NAMES=Object.freeze({
  ...Object.fromEntries(PUBLIC_DOLL_MOODS.map(m=>[m.id,m.name])),
  'dream-blur':'Dream Blur','midnight-reverie':'Midnight Reverie',
  'hong-kong-nights':'Hong Kong Nights','night-flash':'Night Flash',
  'fisheye-2000':'Fisheye 2000','dreamcore':'Dreamcore','90s-cinema':'90s Cinema',
  'polaroid-600':'Polaroid 600','fashion-editorial':'Fashion Editorial',
  'berlin-rave':'Berlin Rave','soft-pastel-film':'Soft Pastel Film','80s-film':'80s Film',
  'synthetic-romance':'Synthetic Romance','kodak-gold':'Kodak Gold',
  'frutiger-aero':'Frutiger Aero','hyper-pop':'Hyper Pop','sumi-ink':'Japanese Sumi-e',
  'fallen-angel':'Fallen Angel','won-kar-night':'Won Kar Night'
});
export const HISTORY_MOOD_REFERENCE_VERSIONS=Object.freeze({
  'berlin-rave-refs-v1':'berlin-rave','dreamcore-refs-v1':'dreamcore',
  'synthetic-romance-refs-v1':'synthetic-romance','hk-two-optical-refs-20261023-v1':'hong-kong-nights'
});
export const historyMoodHeaders=(id,name)=>[
  '\nPV LAB MOOD / '+name+':',
  ...(['night-flash','won-kar-night'].includes(id)?['\nPV LAB MOOD / '+name+' / ']:[])
];
export function historyMoodId(p={}){
  if(typeof p.moodId==='string'&&p.moodId!=='')return p.moodId;
  if(typeof p.customMoodBoardId==='string'&&p.customMoodBoardId!=='')return 'custom';
  if(Object.hasOwn(HISTORY_MOOD_REFERENCE_VERSIONS,p.moodReferenceVersion))
    return HISTORY_MOOD_REFERENCE_VERSIONS[p.moodReferenceVersion];
  const prompt='\n'+(typeof p.prompt==='string'?p.prompt:'');
  if(!prompt.includes('\nPV LAB MOOD / '))return '';
  const matches=Object.entries(HISTORY_MOOD_NAMES).filter(([id,name])=>
    historyMoodHeaders(id,name).some(header=>prompt.includes(header)));
  return matches.length===1?matches[0][0]:'';
}

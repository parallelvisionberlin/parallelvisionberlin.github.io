// Public short-link resolver. Never strip attribution, substitute a fallback,
// or let untrusted API content redirect visitors to another origin.
export async function resolvePartnerLink(alias,fetchImpl=fetch){
  if(!/^[a-z0-9-]{2,30}$/.test(alias))throw Error('Invalid partner alias.');
  const response=await fetchImpl('https://parallel-vision-lab.parallelvision.workers.dev/api/partners/'+alias+'/link',{
    headers:{Accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(8000)});
  if(!response.ok)throw Error('El enlace todavía no está disponible.');
  const data=await response.json(),target=new URL(data.url);
  if(target.origin!=='https://pvlab.studio'||target.pathname!=='/'||target.username||target.password||
    !/^[A-HJ-NP-Z2-9]{8}$/.test(target.searchParams.get('ref')||''))throw Error('La invitación no es válida.');
  target.search=new URLSearchParams({ref:target.searchParams.get('ref')}).toString();target.hash='';
  return target.href;
}

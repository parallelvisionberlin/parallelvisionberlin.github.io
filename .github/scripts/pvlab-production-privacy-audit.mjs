// Read-only production metadata and anonymous HEAD probes of approved synthetic fixtures.
// No authenticated application requests: authentication can initialize accounts and job GET can refresh jobs.
import {pathToFileURL} from 'node:url';
const root='https://parallel-vision-lab.parallelvision.workers.dev';
const cf='https://api.cloudflare.com/client/v4/accounts/a40ce1725295563a7b7db9fc3160480a';
const db='/d1/database/36e13edc-1557-48a3-a49c-08bbc0f9618f/query';
const bucket='/r2/buckets/parallel-vision-lab-private';
const roles=['administrator','customerA','customerB'];
const uuid=v=>typeof v==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(v);
const ident=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(v);
export async function audit({env={},fetcher=globalThis.fetch,emit=()=>{}}={}){
  const results=[];
  function report(label,status){results.push({label,status});emit(status+' | '+label);}
  async function check(label,fn){let status;try{status=await fn();}catch{status='UNVERIFIED';}report(label,status);}
  async function cloud(path,query){
    const token=env.PVLAB_PRIVACY_AUDIT_CF_TOKEN;
    if(!token)throw Error();
    // Only the fixed D1 SELECT below uses POST (Cloudflare query transport).
    if(query&&path!==db)throw Error();
    const res=await fetcher(cf+path,{method:query?'POST':'GET',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},...(query?{body:JSON.stringify(query)}:{}),redirect:'error',signal:AbortSignal.timeout(15000)});
    if(!res.ok)throw Error();
    const data=await res.json();if(!data.success)throw Error();return data.result;
  }
  async function head(u){const r=await fetcher(u.href,{method:'HEAD',redirect:'manual',signal:AbortSignal.timeout(15000)});return {status:r.status,mime:r.headers.get('content-type')||'',cache:r.headers.get('cache-control')||'',edge:r.headers.get('cf-cache-status')||''};}
  const exposed=r=>[200,206].includes(r.status)&&/^(video|image)\//i.test(r.mime);
  const noStore=r=>/(?:^|,)\s*no-store\b/i.test(r.cache)&&!/^(HIT|STALE|UPDATING|REVALIDATED)$/i.test(r.edge);
  await check('R2 managed public access',async()=>{const v=await cloud(bucket+'/domains/managed');return typeof v?.enabled==='boolean'?(v.enabled?'FAIL':'PASS'):'UNVERIFIED';});
  await check('R2 public custom domains',async()=>{const v=await cloud(bucket+'/domains/custom');const a=Array.isArray(v)?v:v?.domains;if(!Array.isArray(a))return 'UNVERIFIED';if(a.some(d=>d.enabled===true))return 'FAIL';return a.every(d=>d.enabled===false)?'PASS':'UNVERIFIED';});
  await check('Production Worker R2 binding',async()=>{const v=await cloud('/workers/scripts/parallel-vision-lab/settings');const b=v?.bindings?.find(b=>b.name==='LAB_MEDIA');return !b||typeof b.bucket_name!=='string'?'UNVERIFIED':b.bucket_name==='parallel-vision-lab-private'?'PASS':'FAIL';});
  // Token policies cannot be independently established by a successful API read.
  report('Cloudflare credential policy independently verified','UNVERIFIED');
  let f;try{f=JSON.parse(env.PVLAB_PRIVACY_FIXTURES||'null');}catch{}
  let verified=false;
  await check('Distinct controlled canonical identities and video ownership',async()=>{
    if(f?.controlledSyntheticAssets!==true||!roles.every(role=>ident(f[role]?.subject)&&ident(f[role]?.canonicalId)&&uuid(f[role]?.video)))return 'UNVERIFIED';
    for(const key of ['subject','canonicalId','video'])if(new Set(roles.map(role=>f[role][key])).size!==3)return 'FAIL';
    // No customer rows are returned. Existing V2 account links must match the declared roles and exact video fixtures.
    const sql="SELECT COUNT(*) AS matches FROM lab_clerk_identity_links l JOIN assets a ON a.owner_id=l.canonical_id WHERE l.new_subject=? AND l.canonical_id=? AND l.kind=? AND a.id=? AND a.mime IN ('video/mp4','video/quicktime') AND (l.kind='owner' OR EXISTS(SELECT 1 FROM lab_customers c WHERE c.id=l.canonical_id))";
    for(const role of roles){
      const x=f[role],v=await cloud(db,{sql,params:[x.subject,x.canonicalId,role==='administrator'?'owner':'customer',x.video]});
      if(v?.[0]?.results?.[0]?.matches!==1)return 'UNVERIFIED';
    }
    verified=true;return 'PASS';
  });
  for(const role of roles){
    let replay;
    await check(role+' signed video anonymous replay',async()=>{
      if(!verified||typeof f[role].signedVideoUrl!=='string')return 'UNVERIFIED';
      const u=new URL(f[role].signedVideoUrl);
      if(u.origin!==root||u.username||u.password||u.pathname!=='/video-file/'+f[role].video||!u.searchParams.get('signature')||Number(u.searchParams.get('expires'))<=Date.now()/1000)return 'UNVERIFIED';
      replay=await head(u);
      return exposed(replay)?'FAIL':'UNVERIFIED'; // HEAD denial cannot prove GET denial.
    });
    await check(role+' signed video cache headers',async()=>{if(!replay||!exposed(replay))return 'UNVERIFIED';return noStore(replay)?'PASS':'FAIL';});
    await check(role+' provider output anonymous HEAD exposure',async()=>{
      if(!verified||!Array.isArray(f[role].providerUrls)||f[role].providerUrls.length>10)return 'UNVERIFIED';
      for(const value of f[role].providerUrls){
        const u=new URL(value);
        if(u.protocol!=='https:'||u.username||u.password||u.port||!/(^|\.)(spicyapi\.ai|higgsfield\.ai|fal\.media|fashn\.ai|cloudfront\.net|r2\.cloudflarestorage\.com)$/.test(u.hostname))continue;
        if(exposed(await head(u)))return 'FAIL';
      }
      return 'UNVERIFIED';
    });
  }
  for(const name of ['Live administrator/customer authorization','Live customer/customer authorization','Anonymous original and thumbnail access','Private media CDN account isolation','Browser cache isolation','Static asset exposure','Provider retention'])report(name,'UNVERIFIED');
  return results;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try{
    const results=await audit({env:process.env,emit:console.log});
    process.exitCode=results.some(r=>r.status==='FAIL')?1:results.some(r=>r.status==='UNVERIFIED')?2:0;
  }catch{console.log('UNVERIFIED | Audit execution unavailable');process.exitCode=2;}
}

// Production privacy audit. Only explicitly approved, synthetic existing fixtures.
// Never print response bodies, URLs, credentials, IDs, exception messages or stacks.
const root='https://parallel-vision-lab.parallelvision.workers.dev';
const cf='https://api.cloudflare.com/client/v4/accounts/a40ce1725295563a7b7db9fc3160480a';
const token=process.env.CLOUDFLARE_API_TOKEN;
let incomplete=false, failed=false;
function report(label,status){console.log(status+' | '+label);if(status==='FAIL')failed=true;if(status==='UNVERIFIED')incomplete=true;}
async function check(label,fn){try{report(label,await fn());}catch{report(label,'UNVERIFIED');}}
const options={redirect:'manual',signal:undefined};
async function request(url,auth,method='GET'){
  const headers={Origin:'https://pvlab.studio'};
  if(auth)headers.Authorization='Bearer '+auth;
  return fetch(url,{...options,method,headers,signal:AbortSignal.timeout(15000)});
}
async function cloud(path){
  if(!token)throw Error();
  const r=await fetch(cf+path,{headers:{Authorization:'Bearer '+token},redirect:'error',signal:AbortSignal.timeout(15000)});
  if(!r.ok)throw Error();
  const data=await r.json();if(!data.success)throw Error();return data.result;
}
function denied(r){return [401,403,404].includes(r.status);}
function media(r){return [200,206].includes(r.status)&&/^(image|video)\//i.test(r.headers.get('content-type')||'');}
function safeCache(r){return /(?:^|,)\s*no-store\b/i.test(r.headers.get('cache-control')||'')&&!/^(HIT|STALE|UPDATING|REVALIDATED)$/i.test(r.headers.get('cf-cache-status')||'');}
async function discard(r){await r.body?.cancel();}
async function classify(url,auth){const r=await request(url,auth);const out={denied:denied(r),media:media(r),ok:r.ok,cache:safeCache(r),status:r.status};await discard(r);return out;}
const bucket='/r2/buckets/parallel-vision-lab-private';
await check('R2 managed public access',async()=>{const v=await cloud(bucket+'/domains/managed');return typeof v?.enabled==='boolean'?(v.enabled?'FAIL':'PASS'):'UNVERIFIED';});
await check('R2 public custom domains',async()=>{const v=await cloud(bucket+'/domains/custom');const a=Array.isArray(v)?v:v?.domains;if(!Array.isArray(a))return 'UNVERIFIED';if(a.some(d=>d.enabled===true))return 'FAIL';return a.every(d=>d.enabled===false)?'PASS':'UNVERIFIED';});
await check('Production Worker R2 binding',async()=>{const v=await cloud('/workers/scripts/parallel-vision-lab/settings');const b=v?.bindings?.find(b=>b.name==='LAB_MEDIA');return !b?'UNVERIFIED':b.bucket_name==='parallel-vision-lab-private'?'PASS':'FAIL';});
let fixtures;
try{fixtures=JSON.parse(process.env.PVLAB_PRIVACY_FIXTURES||'null');}catch{}
const idOk=v=>typeof v==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(v);
const roles=['administrator','customerA','customerB'];
const auths={administrator:process.env.PVLAB_AUDIT_ADMIN_TOKEN,customerA:process.env.PVLAB_AUDIT_CUSTOMER_A_TOKEN,customerB:process.env.PVLAB_AUDIT_CUSTOMER_B_TOKEN};
const fields=['image','video','reference','imageJob','videoJob'];
const valid=fixtures?.controlledSyntheticAssets===true&&roles.every(role=>auths[role]&&fields.every(f=>idOk(fixtures[role]?.[f])))&&new Set(roles.flatMap(role=>fields.map(f=>fixtures[role][f]))).size===roles.length*fields.length&&new Set(Object.values(auths)).size===roles.length;
if(!valid){
  for(const name of ['Administrator/customer isolation','Customer/customer isolation','Anonymous private asset access','Signed video replay','Private media CDN cache','External provider URL access','Static asset exposure','Browser cache isolation','Provider retention'])report(name,'UNVERIFIED');
}else{
  const pathFor=(f,id)=>f.endsWith('Job')?'/api/jobs/'+id:'/api/assets/'+id;
  for(const role of roles){
    const fixture=fixtures[role],auth=auths[role];
    for(const f of fields){
      const label=role+' '+f;
      const paths=[pathFor(f,fixture[f])];
      if(f==='image'||f==='reference')paths.push(paths[0]+'/thumbnail');
      for(const [index,path] of paths.entries()){
        const suffix=index?' thumbnail':'';
        const url=root+path;
        let own;
        await check(label+suffix+' owner access',async()=>{own=await classify(url,auth);return (f.endsWith('Job')?own.ok:own.media)?'PASS':'UNVERIFIED';});
        for(const other of roles.filter(r=>r!==role))await check(label+suffix+' denied to '+other,async()=>{if(!own?.ok)return 'UNVERIFIED';const r=await classify(url,auths[other]);return r.denied?'PASS':r.ok?'FAIL':'UNVERIFIED';});
        await check(label+suffix+' anonymous denial',async()=>{if(!own?.ok)return 'UNVERIFIED';const r=await classify(url);return r.denied?'PASS':r.ok?'FAIL':'UNVERIFIED';});
        await check(label+suffix+' CDN isolation',async()=>{if(!own?.ok)return 'UNVERIFIED';const again=await classify(url,auth);const anon=await classify(url);return again.ok&&again.cache&&own.cache&&anon.denied?'PASS':anon.ok||!again.cache||!own.cache?'FAIL':'UNVERIFIED';});
      }
    }
    await check(role+' signed video anonymous replay',async()=>{
      const r=await request(root+'/api/assets/'+fixture.video+'/video-url',auth);
      if(!r.ok){await discard(r);return 'UNVERIFIED';}
      const {url}=await r.json();const u=new URL(url);
      if(u.origin!==root||u.pathname!=='/video-file/'+fixture.video)return 'UNVERIFIED';
      const probe=await classify(u.href);
      return probe.media?'FAIL':probe.denied?'PASS':'UNVERIFIED';
    });
    await check(role+' provider output URL anonymous access',async()=>{
      const urls=fixture.providerUrls;
      if(!Array.isArray(urls)||!urls.length)return 'UNVERIFIED';
      let unknown=false;
      for(const value of urls){
        const u=new URL(value);
        if(u.protocol!=='https:'||u.username||u.password||!/(^|\.)(spicyapi\.ai|higgsfield\.ai|fal\.media|fashn\.ai|cloudfront\.net|r2\.cloudflarestorage\.com)$/.test(u.hostname)){unknown=true;continue;}
        const response=await request(u.href,undefined,'HEAD');const exposed=media(response);const status=response.status;await discard(response);
        if(exposed)return 'FAIL';
        // HEAD denial does not prove GET denial, and expired fixtures prove little.
        if(status!==401&&status!==403)unknown=true;
        else unknown=true;
      }
      return unknown?'UNVERIFIED':'UNVERIFIED';
    });
  }
  // These require independently approved paths/browser fixtures/provider account policy.
  for(const name of ['Static asset exposure','Browser cache isolation','Provider retention'])report(name,'UNVERIFIED');
}
console.log('Audit complete; no generation, deployment, or mutation performed.');
process.exitCode=failed?1:incomplete?2:0;

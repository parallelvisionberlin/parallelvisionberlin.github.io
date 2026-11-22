// Read-only production verification for owner Wan 2.2 LoRA.
import {readFileSync} from 'node:fs';
import {verifyRelease} from './verify-pvlab-release.mjs';

const sha=process.env.GITHUB_SHA,repo=process.env.GITHUB_REPOSITORY,token=process.env.GITHUB_TOKEN;
if(!/^[a-f0-9]{40}$/.test(sha||'')||!token||!repo)throw Error('Missing trusted GitHub workflow context.');
const asset='lab/lab.js',version='20261122-wanlora-rebased1';
const sourceBytes=readFileSync(asset);
let status='error',description='PV LAB production evidence unavailable',pagesState='not-checked',workerState='not-checked';
try{
  for(let attempt=0;attempt<18;attempt++){
    try {
      const result=await verifyRelease({sha,asset,version,sourceBytes});
      pagesState=result.state;
      const health=await fetch('https://parallel-vision-lab.parallelvision.workers.dev/health',
        {cache:'no-store',signal:AbortSignal.timeout(15000)});
      if(health.ok){
        const data=await health.json();
        workerState=data.ok&&data.wan22LoraOwner==='20261122-spicy-weight-pair-v1'?'LIVE_VERIFIED':'MISSING_MARKER';
      }else workerState='HTTP_'+health.status;
    }catch(error){pagesState='ERROR '+String(error.message).slice(0,120);}
    console.log('Wan LoRA release read-only check '+(attempt+1)+': Pages='+pagesState+', Worker='+workerState);
    if(pagesState==='LIVE_VERIFIED'&&workerState==='LIVE_VERIFIED'){status='success';description='PV LAB owner Wan LoRA Pages and Worker live';break;}
    if(attempt<17)await new Promise(resolve=>setTimeout(resolve,10000));
  }
}finally{
  const response=await fetch('https://api.github.com/repos/'+repo+'/statuses/'+sha,{
    method:'POST',
    headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','Content-Type':'application/json','X-GitHub-Api-Version':'2022-11-28'},
    body:JSON.stringify({state:status,context:'pvlab/wan22-owner-live',description,target_url:'https://pvlab.studio/studio'}),
    signal:AbortSignal.timeout(30000)
  });
  if(!response.ok)throw Error('Could not report verified production status: HTTP '+response.status);
}
if(status!=='success')throw Error('Production not verified: Pages '+pagesState+', Worker '+workerState);
console.log('LIVE_VERIFIED: exact Cloudflare Pages and protected Wan LoRA Worker live.');

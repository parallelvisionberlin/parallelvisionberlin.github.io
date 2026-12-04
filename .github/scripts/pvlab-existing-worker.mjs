import {execFileSync} from 'node:child_process';
import {appendFileSync,readFileSync} from 'node:fs';
import {dirname,join,normalize} from 'node:path';
import {pathToFileURL} from 'node:url';
import vm from 'node:vm';

export function activeVersion(deployments){
  const versions=deployments.deployments?.[0]?.versions;
  return versions?.length===1&&versions[0].percentage===100?versions[0].version_id:null;
}

export function reviewedSource(log,active,marker){
  if(!active||!marker)return null;
  const records=log.split(/\r?\n/).map(line=>line.replace(/^\d{4}-\d\d-\d\dT[\d:.]+Z /,''));
  if(!records.includes('after deployment version '+active)||
     !records.includes('Verified production '+marker+' and unchanged bindings'))return null;
  const proof=records.map(line=>line.match(/^Verified PR [1-9]\d* at ([0-9a-f]{40}) against main [0-9a-f]{40}$/)).find(Boolean);
  return proof?.[1]??null;
}

const git=(...args)=>execFileSync('git',args,{stdio:['ignore','pipe','pipe']});
export function sameWorkerSource(sha,repo=process.cwd()){
  const paths=(...args)=>git('-C',repo,...args).toString().split('\0').filter(Boolean);
  const changes=new Set(paths('diff','--no-renames','--name-only','-z',sha,'HEAD'));
  if([...changes].some(path=>! /^(lab|tests|\.github)\//.test(path)))
    throw Error('Worker source, build configuration or another deployment input changed.');
  const config=readFileSync(join(repo,'lab-worker/wrangler.toml'),'utf8');
  if(/^\s*\[+\s*(assets|site|build|rules)\b|^\s*(find_additional_modules|no_bundle|assets)\s*=/m.test(config))
    throw Error('Custom build or asset inputs require the standard deployment.');
  // Parse static module declarations without executing code. The graph covers
  // shared browser/Worker libraries as well as modules under lab-worker.
  const queue=paths('ls-files','-z','--','lab-worker').filter(path=>/\.[cm]?js$/.test(path));
  if(!queue.length)throw Error('Missing Worker modules.');
  const visited=new Set();
  for(const path of queue){
    if(visited.has(path))continue;
    visited.add(path);
    if(changes.has(path))throw Error('A deployed module changed.');
    const source=readFileSync(join(repo,path),'utf8');
    if(/\b(?:import|require)\s*\(|\bimport\.meta/.test(source))
      throw Error('Dynamic build inputs require the standard deployment.');
    for(const spec of new vm.SourceTextModule(source).dependencySpecifiers){
      if(/^(node|cloudflare):/.test(spec))continue;
      const [file,query]=spec.split('?');
      if(!file.startsWith('.')||!/[.][cm]?js$/.test(file)||
        (query&&!/^[\w-]+=[\w.-]+(?:&[\w-]+=[\w.-]+)*$/.test(query)))throw Error('Unresolved build input.');
      queue.push(normalize(join(dirname(path),file)));
    }
  }
}

async function findVerifiedDeployment(){
  const env=process.env,health=await fetch('https://parallel-vision-lab.parallelvision.workers.dev/health',
    {cache:'no-store',signal:AbortSignal.timeout(15000)});
  if(!health.ok)return null;
  const marker=readFileSync('lab-worker/worker.mjs','utf8').match(/^export const VERSION='(pv-lab-[a-zA-Z0-9-]+)';$/m)?.[1];
  const live=await health.json();
  if(!live.ok||!marker||live.version!==marker)return null;
  const active=activeVersion(JSON.parse(readFileSync(join(env.RUNNER_TEMP,'retouch-previous-deployment.json'),'utf8')));
  if(!active)return null;
  const api=path=>execFileSync('gh',['api','repos/'+env.GITHUB_REPOSITORY+'/actions/'+path],
    {encoding:'utf8',stdio:['ignore','pipe','pipe'],maxBuffer:12*1024*1024,timeout:25000});
  const runs=JSON.parse(api('workflows/pvlab-reviewed-worker.yml/runs?branch=main&event=workflow_run&status=success&per_page=5')).workflow_runs;
  for(const run of runs){
    const jobs=JSON.parse(api('runs/'+run.id+'/jobs?filter=latest')).jobs;
    const promotion=jobs.find(job=>job.name==='release'&&job.conclusion==='success');
    if(!promotion)continue;
    const proof=reviewedSource(api('jobs/'+promotion.id+'/logs'),active,marker);
    if(!proof)continue;
    git('fetch','--no-tags','--depth=1','origin',proof);
    sameWorkerSource(proof);
    return {sha:proof,version:active,run:run.id};
  }
  return null;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  let proof=null;
  try{proof=await findVerifiedDeployment();}
  catch{console.log('Could not establish an identical reviewed deployment. The existing release path will run.');}
  if(proof)console.log('Verified active Worker '+proof.version+' from '+proof.sha+' in trusted run '+proof.run+'.');
  appendFileSync(process.env.GITHUB_OUTPUT,'matches='+Boolean(proof)+'\n');
}

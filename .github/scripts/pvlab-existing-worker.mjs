import {execFileSync} from 'node:child_process';
import {appendFileSync,readFileSync,writeFileSync} from 'node:fs';
import {dirname,join,normalize} from 'node:path';
import {pathToFileURL} from 'node:url';
import vm from 'node:vm';

export function activeVersion(deployments){
  const versions=deployments.deployments?.[0]?.versions;
  return versions?.length===1&&versions[0].percentage===100?versions[0].version_id:null;
}

const shaPattern=/^[a-f0-9]{40}$/;
const uuidPattern=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const prefix='verified-pvlab-worker-';
export function receiptSource(artifacts,version){
  if(!uuidPattern.test(version))return null;
  for(const artifact of artifacts){
    if(artifact.expired||!artifact.name.startsWith(prefix)||!artifact.name.endsWith('-'+version))continue;
    const source=artifact.name.slice(prefix.length,-(version.length+1));
    if(shaPattern.test(source))return source;
  }
  return null;
}
export function writeReceipt(source,version){
  if(!shaPattern.test(source)||!uuidPattern.test(version))throw Error('Missing verified release identifiers.');
  writeFileSync(join(process.env.RUNNER_TEMP,'pvlab-worker-receipt.json'),JSON.stringify({source,version})+'\n');
  appendFileSync(process.env.GITHUB_OUTPUT,'receipt='+prefix+source+'-'+version+'\n');
}

const git=(...args)=>execFileSync('git',args,{stdio:['ignore','pipe','pipe']});
export function sameWorkerSource(sha,repo=process.cwd()){
  const paths=(...args)=>git('-C',repo,...args).toString().split('\0').filter(Boolean);
  const changes=new Set(paths('diff','--no-renames','--name-only','-z',sha,'HEAD'));
  if([...changes].some(path=>!/^(lab|tests|\.github)\//.test(path)))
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

function fetchCommit(sha){
  if(!shaPattern.test(sha))throw Error('Invalid source commit.');
  try{git('cat-file','-e',sha+'^{commit}');}
  catch{
    try{git('fetch','--quiet','--no-tags','--depth=1','origin',sha);}
    catch{throw Error('The verified source commit could not be fetched.');}
  }
}
export function onlyControlFiles(files){
  return files.every(path=>path.startsWith('.github/')||path.startsWith('tests/')||path==='lab/owner-work-records.json');
}
async function actions(path){
  const response=await fetch('https://api.github.com/repos/'+process.env.GITHUB_REPOSITORY+'/actions/'+path,
    {headers:{Authorization:'Bearer '+process.env.GH_TOKEN,Accept:'application/vnd.github+json'},signal:AbortSignal.timeout(20000)});
  if(!response.ok)throw Error('GitHub Actions metadata returned HTTP '+response.status+'.');
  return response.json();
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
  // Run 47262862403 published this immutable version immediately before native receipts existed.
  const bootstrap={sha:'328c0994f24becc10a45dd1a6d9dca350cc75e3a',version:'368dc07a-18ff-4e66-8800-f68cc4ddda8d',run:47262862403};
  let proof=null;
  const workflows=[['pvlab-reviewed-worker.yml','workflow_run'],['release-masked-retouch-worker.yml','push'],['release-masked-retouch-worker.yml','workflow_dispatch']];
  if(active===bootstrap.version&&marker==='pv-lab-2026-12-04-character-studio')proof=bootstrap;
  else for(const [workflow,event] of workflows){
    const runs=await actions('workflows/'+workflow+'/runs?branch=main&event='+event+'&status=success&per_page=5');
    for(const run of runs.workflow_runs){
      const {artifacts}=await actions('runs/'+run.id+'/artifacts');
      const sha=receiptSource(artifacts,active);
      if(sha){proof={sha,version:active,run:run.id};break;}
    }
    if(proof)break;
  }
  if(proof){fetchCommit(proof.sha);sameWorkerSource(proof.sha);}
  return proof;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  fetchCommit(process.env.PUSH_BEFORE);
  const files=git('diff','--no-renames','--name-only','-z',process.env.PUSH_BEFORE,'HEAD').toString().split('\0').filter(Boolean);
  const controlsOnly=onlyControlFiles(files);
  let proof=null;
  try{proof=await findVerifiedDeployment();}
  catch(error){
    const reason=/^(The verified source commit|Worker source, build configuration|Custom build or asset inputs|Missing Worker modules|A deployed module|Dynamic build inputs|Unresolved build input|GitHub Actions metadata returned HTTP)/.test(error.message)?error.message:'Release metadata or module graph unavailable.';
    console.log('The previous deployment could not be matched. '+reason);
  }
  if(proof)console.log('Verified active Worker '+proof.version+' from '+proof.sha+' in trusted run '+proof.run+'.');
  if(controlsOnly)console.log('The push only changed release controls, tests or release records.');
  appendFileSync(process.env.GITHUB_OUTPUT,'matches='+Boolean(proof)+'\ncontrols_only='+controlsOnly+'\n');
}

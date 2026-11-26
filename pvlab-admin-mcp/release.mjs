// Consolidated, disabled-first release using the existing GitHub deployment secret.
// Never prints live variables or secret values. No provider or wallet operations.
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
const account='a40ce1725295563a7b7db9fc3160480a';
const token=(process.env.CLOUDFLARE_API_TOKEN||'').replace(/\s/g,'');
if(!token)throw Error('Existing Cloudflare deployment secret is unavailable.');
const api='https://api.cloudflare.com/client/v4/accounts/'+account;
async function request(path,init={}){
  const r=await fetch(api+path,{...init,headers:{Authorization:'Bearer '+token,...init.headers},signal:AbortSignal.timeout(30000)}),body=await r.json();
  if(!r.ok||!body.success)throw Error('Cloudflare operation failed (HTTP '+r.status+'). No secret values are logged.');return body.result;
}
const names=bindings=>bindings.filter(b=>!['plain_text','secret_text'].includes(b.type)).map(b=>b.name).sort();
const canonical=bindings=>JSON.stringify(bindings.map(b=>Object.fromEntries(Object.entries(b).sort())).sort((a,b)=>a.name.localeCompare(b.name)));
const beforeLab=await request('/workers/scripts/parallel-vision-lab/settings');
const beforeAdmin=await request('/workers/scripts/pvlab-admin-mcp/settings');
if(JSON.stringify(names(beforeLab.bindings))!==JSON.stringify(['AI','IMAGES','LAB_DB','LAB_MEDIA','OWNER_DB']))throw Error('Unexpected Lab resource bindings; release stopped.');
if(JSON.stringify(names(beforeAdmin.bindings))!==JSON.stringify(['LAB_DB'])&&JSON.stringify(names(beforeAdmin.bindings))!==JSON.stringify(['LAB_DB','PVLAB_IMAGES']))throw Error('Unexpected admin resource bindings; release stopped.');
if(beforeAdmin.bindings.find(b=>b.name==='MCP_ENABLED')?.text!=='false')throw Error('This disabled-first release requires the admin connector disabled. Use a separate reviewed activation.');
if(beforeLab.bindings.find(b=>b.name==='LAB_MCP_GENERATION_ENABLED')?.text==='true')throw Error('This release must not change an active generation connection.');
const db=beforeLab.bindings.find(b=>b.name==='LAB_DB'&&b.type==='d1');
if(db?.id!=='36e13edc-1557-48a3-a49c-08bbc0f9618f')throw Error('Unexpected generation database.');
async function query(sql){return request('/d1/database/'+db.id+'/query',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sql})});}
const prerequisites=await query("SELECT COUNT(*) AS n FROM lab_migrations WHERE id='0068-spicy-upscale-source-seconds'");
if(Number(prerequisites?.[0]?.results?.[0]?.n)!==1)throw Error('Production credit migration 0068 is not verified; no Worker release.');
await query(readFileSync(resolve(root,'lab-worker/migrations/0069-private-mcp-generation.sql'),'utf8'));
const wrangler=resolve(root,'pvlab-admin-mcp/node_modules/wrangler/bin/wrangler.js');
function deploy(cwd){
  const r=spawnSync(process.execPath,[wrangler,'deploy','--keep-vars'],{cwd:resolve(root,cwd),env:{...process.env,CLOUDFLARE_API_TOKEN:token,CLOUDFLARE_ACCOUNT_ID:account,WRANGLER_SEND_METRICS:'false'},stdio:'pipe',encoding:'utf8'});
  // Wrangler prints variables. Keep its output private; report only bounded status.
  if(r.status!==0)throw Error('Worker publication failed for '+cwd+'. Inspect deployment permissions; live configuration values were withheld.');
  console.log('Published '+cwd+' with existing variables preserved.');
}
deploy('lab-worker');
if(canonical((await request('/workers/scripts/parallel-vision-lab/settings')).bindings)!==canonical(beforeLab.bindings))throw Error('Lab bindings changed; inspect the deployment before activation.');
deploy('pvlab-admin-mcp');
const afterAdmin=await request('/workers/scripts/pvlab-admin-mcp/settings');
const service=afterAdmin.bindings.find(b=>b.name==='PVLAB_IMAGES');
if(service?.type!=='service'||service.service!=='parallel-vision-lab'||service.entrypoint!=='PVLabPrivateImages')throw Error('Private RPC binding was not verified.');
if(canonical(afterAdmin.bindings.filter(b=>b.name!=='PVLAB_IMAGES'))!==canonical(beforeAdmin.bindings.filter(b=>b.name!=='PVLAB_IMAGES')))throw Error('Existing admin bindings changed.');
const lab=await fetch('https://parallel-vision-lab.parallelvision.workers.dev/health',{signal:AbortSignal.timeout(15000)}).then(r=>r.json());
if(lab.privateMcpImages!=='20261126-private-images-v1'||lab.privateMcpGenerationEnabled!==false)throw Error('Disabled generation health marker not verified.');
const health=await fetch('https://admin-mcp.pvlab.studio/health',{signal:AbortSignal.timeout(15000)}).then(r=>r.json());
const denied=await fetch('https://admin-mcp.pvlab.studio/mcp',{signal:AbortSignal.timeout(15000)});
if(health.enabled!==false||denied.status!==503)throw Error('Admin disabled-mode verification failed.');
console.log('VERIFIED: new backend and RPC binding published, existing variables/resources preserved, generation disabled, no paid requests.');

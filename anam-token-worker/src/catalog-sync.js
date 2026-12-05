import { collectCatalog, fingerprint, publicCatalogUrl } from './public-catalog.js';

import { lookupCatalog, searchCatalog } from './catalog.js';

const folder='75f26e37-a3a4-4025-b0ec-d393f441a95b';
const manual={
  id:'521331e9-07eb-4539-a813-c3e0e3958ff5',
  filename:'06_Parallel_Vision_Artists_Releases_Shared_2026-12-04.md',
  hash:'1689cdee5b9ad42c3e3592987f0d6055a7577bfcd26c63828a5b8a88f934de0e',
  probes:[{query:'Amazonia release on Beatport',terms:['Amazonia','13 November 2026']},
    {query:'Current public website roster',terms:['Current public website roster','Alejandro']}]
};
const minute=60000;
const berlinClock=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'});
function berlinParts(ms) {
  return Object.fromEntries(berlinClock.formatToParts(new Date(ms)).filter(p=>p.type!=='literal').map(p=>[p.type,Number(p.value)]));
}
function berlinDay(ms) {
  const {year,month,day}=berlinParts(ms);
  return Date.UTC(year,month-1,day);
}
// 06:00 is outside Berlin's DST transition hours. Derive the offset
// at the target date, not the current date, to handle both clock changes.
export function nextDailyCatalogCheck(now) {
  const day=berlinDay(now);
  function atSix(utcDay) {
    const nominal=utcDay+6*60*minute;
    return nominal-(berlinParts(nominal).hour-6)*60*minute;
  }
  const today=atSix(day);
  return today>now?today:atSix(day+24*60*minute);
}
const filename=hash=>'06_Parallel_Vision_Public_Catalog_'+hash+'.md';
const belongs=d=>d && d.knowledgeFolderId===folder;
const looksManaged=d=>/^06_Parallel_Vision_.*(?:Catalog|Artists_Releases)/i.test(d.filename);
const same=(d,v)=>belongs(d) && d.id===v?.id && d.filename===v.filename;
function insist(ok,code){if(!ok)throw new Error(code);}

function anamApi(key, fetcher=fetch) {
  async function api(path,options={}) {
    const r=await fetcher('https://api.anam.ai/v1/knowledge/'+path,{...options,redirect:'manual',signal:AbortSignal.timeout(12000),
      headers:{...options.headers,Authorization:'Bearer '+key}});
    insist(r.ok,'anam_'+r.status);
    return r.status===204?null:r;
  }
  return {
    list:async()=> (await api('groups/'+folder+'/documents')).json(),
    async download(v) {
      const {downloadUrl}=await (await api('documents/'+v.id+'/download')).json();
      const u=new URL(downloadUrl);insist(u.protocol==='https:' && !u.username && !u.password,'invalid_backup_url');
      const r=await fetcher(u.href,{redirect:'manual',signal:AbortSignal.timeout(12000)});
      insist(r.ok,'backup_unavailable');
      const body=await r.text();insist(body.length<180000 && await fingerprint(body)===v.hash,'backup_mismatch');return body;
    },
    async upload(v) {
      const form=new FormData();form.append('file',new Blob([v.body],{type:'text/markdown'}),v.filename);
      return (await api('groups/'+folder+'/documents',{method:'POST',body:form})).json();
    },
    async search(query) {
      return (await api('groups/'+folder+'/search',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({query,limit:16})})).json();
    },
    async remove(id) {await api('documents/'+id,{method:'DELETE'});}
  };
}
async function prove(api,version) {
  for(const probe of version.probes) {
    const results=await api.search(probe.query);
    const normalize=s=>s.toLowerCase().replace(/\s+/gu,' ').trim();
    if(!results.some(r=>r.documentId===version.id &&
      probe.terms.every(term=>normalize(r.content).includes(normalize(term))))) return false;
  }
  return true;
}

const initial=()=>({active:{...manual},previous:null,pending:null,retire:null,checked:0,next:0,status:'waiting_for_publication'});
const table='nina_public_catalog_sync';
async function acquire(db,now) {
  const token=crypto.randomUUID();
  const claim=()=>db.prepare(`UPDATE ${table} SET lease=?, expires=? WHERE id=1 AND expires<=? AND next<=? AND control!='pause' RETURNING state,control`).bind(token,now+4*minute,now,now).first();
  let row;
  try {row=await claim();} catch(e) {
    if(!String(e.message).includes('no such table')) throw e;
    await db.prepare(`CREATE TABLE IF NOT EXISTS ${table}(id INTEGER PRIMARY KEY CHECK(id=1), state TEXT NOT NULL, lease TEXT, expires INTEGER NOT NULL DEFAULT 0, next INTEGER NOT NULL DEFAULT 0, control TEXT NOT NULL DEFAULT 'run')`).run();
    await db.prepare(`INSERT OR IGNORE INTO ${table}(id,state) VALUES(1,?)`).bind(JSON.stringify(initial())).run();
    row=await claim();
  }
  if(!row && !(await db.prepare(`SELECT id FROM ${table} WHERE id=1`).first())) {
    await db.prepare(`INSERT OR IGNORE INTO ${table}(id,state) VALUES(1,?)`).bind(JSON.stringify(initial())).run();
    row=await claim();
  }
  if(!row)return null;
  const state=JSON.parse(row.state);
  async function save(done=false,control=null) {
    const n=Date.now();
    const res=await db.prepare(`UPDATE ${table} SET state=?,next=?,expires=?,lease=?,control=COALESCE(?,control)
      WHERE id=1 AND lease=? AND expires>? AND control=?`).bind(JSON.stringify(state),state.next,done?0:n+4*minute,done?null:token,control,token,n,row.control).run();
    insist(res.meta.changes===1,'lease_lost');
  }
  return {state,control:row.control,save};
}

function catalogInventory(docs,s) {
  insist(Array.isArray(docs) && docs.every(belongs),'wrong_folder_inventory');
  const current=docs.find(d=>same(d,s.active));
  insist(current?.status==='READY','active_missing');
  const candidates=s.pending?docs.filter(d=>d.filename===s.pending.filename && !same(d,s.active)): [];
  insist(candidates.length<=1,'duplicate_candidates');
  insist(!docs.some(d=>looksManaged(d) && !same(d,s.active) && !same(d,s.retire) && !candidates.includes(d)),'unmanaged_catalog');
  if(s.pending?.id && candidates.length) insist(candidates[0].id===s.pending.id,'candidate_identity_changed');
  return candidates[0];
}

// Every mutation is preceded by a durable intention. Other canon documents are never candidates.
export async function reconcile(job,api,collect=collectCatalog,now=Date.now()) {
  const {state:s,save,control}=job;
  const checkedAtStart=!!s.pending;
  const finish=async(status,delay=null,mode=null)=>{
    s.status=status;s.checked=now;s.next=delay===null?nextDailyCatalogCheck(now):now+delay*minute;await save(true,mode || (control==='retry'?'run':null));
  };
  if(s.retire) {
    const docs=await api.list();catalogInventory(docs,s);
    const d=docs.find(x=>same(x,s.retire));
    if(d){
      insist(s.previous?.body && s.previous.id===d.id && s.active.id!==d.id,'backup_missing');
      insist(await prove(api,s.active),'active_retrieval_failed');
      await save();await api.remove(d.id);
      const after=await api.list();catalogInventory(after,s);
      insist(!after.some(x=>x.id===d.id),'retirement_pending');
    }
    s.retire=null;
    return finish(control==='rollback'?'rolled_back':'synchronized',null,control==='rollback'?'pause':null);
  }
  if(!s.pending) {
    const target=control==='rollback'?s.previous:await collect();
    insist(target?.body && target.probes?.length,'no_rollback_version');
    if(s.active.hash===target.hash) {
      // Detect out-of-band deletions and conflicting manual replacements without per-poll Anam calls.
      if(berlinDay(now)>berlinDay(s.auditedAt||s.active.verifiedAt||0)) {
        catalogInventory(await api.list(),s);
        insist(await prove(api,s.active),'active_retrieval_failed');
        s.auditedAt=now;
      }
      return finish('unchanged',null,control==='rollback'?'pause':null);
    }
    if(s.rejected===target.hash && control!=='retry')return finish('candidate_rejected');
    // Two production observations prevent cutover during a partially propagated website release.
    if(control!=='rollback' && s.observed!==target.hash) {s.observed=target.hash;return finish('confirming_publication',5);}
    s.pending={...target,id:null,filename:filename(target.hash),attempted:false,misses:0,rollback:control==='rollback'};
    await save();
  }
  const p=s.pending;
  // A paused or recovered update must still match today's published facts before retirement.
  if(!p.rollback && checkedAtStart && (await collect()).hash!==p.hash) p.obsolete=true;
  const docs=await api.list();
  let d=catalogInventory(docs,s);
  if(!s.active.body) {s.active.body=await api.download(s.active);await save();}
  if(p.obsolete && !d && !p.attempted){s.pending=null;return finish('source_changed',5);}
  if(!d) {
    if(p.attempted) return finish('upload_outcome_unknown',30);
    p.attempted=true;await save();
    d=await api.upload(p);
    insist(belongs(d) && d.filename===p.filename && d.id && d.id!==s.active.id,'unexpected_upload');
    p.id=d.id;await save();
  } else {p.id=d.id;}
  if(p.obsolete || d.status==='FAILED' || p.misses>=3) {
    insist(same(d,p) && !same(d,s.active),'unsafe_candidate');
    await save();await api.remove(d.id);
    insist(!(await api.list()).some(x=>x.id===d.id),'candidate_cleanup_pending');
    if(!p.obsolete)s.rejected=p.hash;
    s.pending=null;s.observed=null;return finish(p.obsolete?'source_changed':'candidate_rejected',p.obsolete?5:null);
  }
  if(d.status!=='READY')return finish('indexing',5);
  if(!await prove(api,p)) {p.misses++;return finish('validating_retrieval',5);}
  // Recheck identity and READY after retrieval, immediately before switching.
  const checked=catalogInventory(await api.list(),s);
  insist(same(checked,p) && checked.status==='READY','candidate_changed');
  const {attempted,misses,obsolete,rollback,...version}=p;
  s.previous=s.active;s.active={...version,verifiedAt:now};s.retire={id:s.previous.id,filename:s.previous.filename};
  s.pending=null;s.rejected=null;s.observed=null;s.auditedAt=now;
  await save();
  return reconcile(job,api,collect,now);
}

export async function syncPublicCatalog(env,dependencies={}) {
  if(env.NINA_PUBLIC_KNOWLEDGE_FOLDER_ID!==folder || !env.ANAM_API_KEY || !env.NINA_MEMORY_DB) throw new Error('catalog_configuration');
  const job=await acquire(env.NINA_MEMORY_DB,Date.now());
  if(!job)return;
  try {
    await reconcile(job,dependencies.api || anamApi(env.ANAM_API_KEY),dependencies.collect || (()=>collectCatalog(fetch,undefined,job.state.active)));
  } catch(e) {
    // Only controlled diagnostic codes can be exposed. Provider bodies and signed URLs stay private.
    const msg=String(e.message);
    job.state.status=/^[a-z][a-z_0-9]{2,50}$/.test(msg)?msg:'sync_error';
    job.state.checked=Date.now();job.state.next=Date.now()+10*minute;
    await job.save(true);
  }
}
export async function lookupSyncedCatalog(query,env) {
  let row;
  try {
    row=await env.NINA_MEMORY_DB.prepare(`SELECT json_extract(state,'$.active.lookupEntries') AS entries,
      json_extract(state,'$.active.verifiedAt') AS verified FROM ${table} WHERE id=1`).first();
  } catch(e) {if(!String(e.message).includes('no such table')) throw e;}
  if(!row?.entries)return lookupCatalog(query);
  return searchCatalog(query,JSON.parse(row.entries),publicCatalogUrl,row.verified);
}

export async function publicCatalogResponse(path,env) {
  let row;
  try {row=await env.NINA_MEMORY_DB.prepare(`SELECT state,control,next FROM ${table} WHERE id=1`).first();}
  catch {return Response.json({status:'unavailable'},{status:503});}
  const s=row?JSON.parse(row.state):initial();
  if(path==='/catalog/status')return Response.json({status:s.status,control:row?.control,checkedAt:s.checked?new Date(s.checked).toISOString():null,
    nextCheckAt:row?.control==='pause'||!row?.next?null:new Date(row.next).toISOString(),activeHash:s.active.hash,lastRetrievalVerifiedAt:s.auditedAt?new Date(s.auditedAt).toISOString():null,artists:s.active.artists,releases:s.active.releases,discrepancies:s.active.alerts||[]},{headers:{'Cache-Control':'no-store'}});
  if(!s.active.artists)return new Response('Public catalog awaiting verification.',{status:503});
  return new Response(s.active.body,{headers:{'Content-Type':'text/markdown; charset=utf-8','Cache-Control':'public, max-age=60','ETag':'"'+s.active.hash+'"'}});
}

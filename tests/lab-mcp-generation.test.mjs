import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {normalizeRequest,mcpOwner,prepareImages,submitImages,statusImages,ownerIntentRoute} from '../lab-worker/mcp-generation.mjs';
import worker,{mcpBridge} from '../lab-worker/worker.mjs';
class DB{
  constructor(sql=''){this.sql=new DatabaseSync(':memory:');this.sql.exec(sql);}
  prepare(sql){return {bind:(...args)=>({first:async()=>this.sql.prepare(sql).get(...args)||null,all:async()=>({results:this.sql.prepare(sql).all(...args)}),run:async()=>({meta:{changes:Number(this.sql.prepare(sql).run(...args).changes)}})})};}
  async batch(statements){this.sql.exec('BEGIN');try{const result=[];for(const s of statements)result.push(await s.run());this.sql.exec('COMMIT');return result;}catch(e){this.sql.exec('ROLLBACK');throw e;}}
}
const identity={id:'owner-canonical',subject:'user_McpOwner',kind:'owner',issuer:'https://clerk.pvlab.studio'};
function fixture(){
  const db=new DB(readFileSync(new URL('../lab-worker/schema.sql',import.meta.url),'utf8'));
  db.sql.exec(readFileSync(new URL('../lab-worker/migrations/0069-private-mcp-generation.sql',import.meta.url),'utf8'));
  db.sql.exec("CREATE TABLE lab_customers(id TEXT PRIMARY KEY);INSERT INTO lab_clerk_identity_links(new_subject,canonical_id,kind,created_at) VALUES('user_McpOwner','owner-canonical','owner',1)");
  const owner=new DB("CREATE TABLE users(id TEXT,auth_provider TEXT,role TEXT);INSERT INTO users VALUES('owner-canonical','clerk','owner')");
  const env={LAB_DB:db,OWNER_DB:owner,LAB_MCP_GENERATION_ENABLED:'true',LAB_MCP_OWNER_SUBJECT:identity.subject};
  const calls=[];
  const call=async(path,method,data)=>{
    calls.push({path,method,data});
    if(path==='/api/quotes'){
      const q=crypto.randomUUID();
      await db.prepare('INSERT INTO quotes(id,owner_id,params,estimate_microusd,expires_at,vendor_quote_id,expected_cost,payload) VALUES(?,?,?,?,?,?,?,?)').bind(q,identity.id,JSON.stringify(data.settings),10000,Date.now()+60000,'fixture','0.01',JSON.stringify({input:{num_outputs:1}})).run();
      return {id:q};
    }
    if(path==='/api/jobs'&&method==='POST'){
      const j=crypto.randomUUID(),q=await db.prepare('SELECT params FROM quotes WHERE id=?').bind(data.quoteId).first();
      await db.prepare("INSERT INTO jobs(id,owner_id,quote_id,params,state,estimate_microusd,created_at,updated_at) VALUES(?,?,?,?,'queued',10000,?,?)").bind(j,identity.id,data.quoteId,q.params,Date.now(),Date.now()).run();
      return {job:{id:j,status:'queued'}};
    }
    if(path.startsWith('/api/jobs/')&&method==='GET')return {};
    throw Error('Unexpected request');
  };
  return {env,db,calls,call};
}
const input=(extra={})=>({requestKey:crypto.randomUUID(),model:'seedream55',prompt:'A fully clothed editorial portrait',count:3,resolution:'1k',aspectRatio:'9:16',...extra});
const session=scope=>Buffer.from(JSON.stringify({sid:'sess_OwnerSession',...(scope?{scope}:{})})).toString('base64url');
function browserRequest(r,approve=true,extra={}){return new Request('https://parallel-vision-lab.parallelvision.workers.dev/api/mcp/intents/'+r.requestId+(approve?'/approve':''),{
  method:approve?'POST':'GET',headers:{Origin:'https://pvlab.studio',Authorization:'Bearer x.'+session()+'.x','Content-Type':'application/json',...extra},body:approve?JSON.stringify({requestHash:r.requestHash}):undefined});}
const prepare=(f,v=input())=>prepareImages(f.env,identity,v,p=>{assert.equal(p.type,'image');});
const approve=(f,r)=>ownerIntentRoute(browserRequest(r),f.env,identity);

test('request schema requires an explicit supported model and exact bounded integer count; self-authorization is rejected',()=>{
  for(const change of [{count:0},{count:5},{count:2.5},{count:'3'},{model:'automatic'},{authorized:true},{confirm:true},{resolution:'8k'},{aspectRatio:'999:1'}])assert.throws(()=>normalizeRequest(input(change)));
  assert.equal(normalizeRequest(input()).count,3);
});
test('private owner resolution checks exact subject, canonical owner role and rejects customer wallets',async()=>{
  const f=fixture();assert.equal((await mcpOwner(f.env,identity.subject)).id,identity.id);
  await assert.rejects(mcpOwner(f.env,'user_Other'));
  f.db.sql.exec("INSERT INTO lab_customers VALUES('owner-canonical')");await assert.rejects(mcpOwner(f.env,identity.subject));
});
test('disabled generation and missing authorization perform zero provider submissions',async()=>{
  const f=fixture();await assert.rejects(prepareImages({...f.env,LAB_MCP_GENERATION_ENABLED:'false'},identity,input(),()=>{}));
  const r=await prepare(f);await assert.rejects(submitImages(f.env,identity,r.requestId,f.call));assert.equal(f.calls.length,0);
});
test('preparation is immutable, idempotent and cannot accept foreign references or unsupported character limits',async()=>{
  const f=fixture(),v=input(),r=await prepare(f,v);assert.equal((await prepare(f,v)).requestId,r.requestId);
  await assert.rejects(prepare(f,{...v,prompt:'changed'}));assert.equal(f.calls.length,0);
  const foreign=crypto.randomUUID();f.db.sql.prepare("INSERT INTO assets VALUES(?,?,'private-object','source','image/png','photo',1,1)").run(foreign,'other-owner');
  await assert.rejects(prepare(f,input({referenceIds:[foreign]})));
  await assert.rejects(prepare(f,input({model:'zspicy',referenceIds:[foreign]})));
});
test('only an independent PV LAB session can approve; OAuth token, other origin, hash mismatch and replay fail',async()=>{
  const f=fixture(),r=await prepare(f);
  await assert.rejects(ownerIntentRoute(browserRequest(r,true,{Authorization:'Bearer x.'+session('pvlab:read pvlab:generate')+'.x'}),f.env,identity));
  await assert.rejects(ownerIntentRoute(browserRequest(r,true,{Origin:'https://chatgpt.com'}),f.env,identity));
  await assert.rejects(ownerIntentRoute(browserRequest({...r,requestHash:'forged'}),f.env,identity));
  await assert.rejects(ownerIntentRoute(browserRequest(r),f.env,{...identity,issuer:'https://clerk.parallelvisionlabel.com'}));
  assert.equal((await approve(f,r)).status,200);await assert.rejects(approve(f,r));assert.equal(f.calls.length,0);
});
test('expired authorization cannot submit and another owner cannot read or consume it',async()=>{
  const f=fixture(),r=await prepare(f);await approve(f,r);
  f.db.sql.prepare('UPDATE lab_mcp_intents SET expires_at=1 WHERE id=?').run(r.requestId);
  await assert.rejects(submitImages(f.env,identity,r.requestId,f.call));
  await assert.rejects(statusImages(f.env,{...identity,id:'other'},r.requestId,f.call));assert.equal(f.calls.length,0);
});
test('concurrent submissions and repeated calls submit exactly three images, one batch, with existing spend records',async()=>{
  const f=fixture(),r=await prepare(f);await approve(f,r);
  await Promise.all(Array.from({length:8},()=>submitImages(f.env,identity,r.requestId,f.call)));
  await submitImages(f.env,identity,r.requestId,f.call);
  assert.equal(f.calls.filter(c=>c.path==='/api/jobs'&&c.method==='POST').length,3);
  assert.equal(f.db.sql.prepare('SELECT COUNT(*) n FROM jobs').get().n,3);
  assert.equal(f.db.sql.prepare('SELECT COUNT(*) n FROM spend').get().n,3);
  const status=await statusImages(f.env,identity,r.requestId,f.call);assert.equal(status.requestedCount,3);assert.equal(status.attemptedCount,3);
});
test('lost provider acknowledgement, failed jobs and fresh request keys never authorize retries or remaining slots',async()=>{
  const f=fixture(),r=await prepare(f);await approve(f,r);let submissions=0;
  const lost=async(...args)=>{if(args[0]==='/api/jobs'&&args[1]==='POST'){submissions++;throw Error('Lost acknowledgement');}return f.call(...args);};
  assert.equal((await submitImages(f.env,identity,r.requestId,lost)).state,'uncertain');
  await submitImages(f.env,identity,r.requestId,lost);assert.equal(submissions,1);
  const newRequest=await prepare(f);await assert.rejects(submitImages(f.env,identity,newRequest.requestId,lost));assert.equal(submissions,1);
});
test('polling delivers only the owned completed output; status never submits a replacement',async()=>{
  const f=fixture(),r=await prepare(f,input({count:1}));await approve(f,r);await submitImages(f.env,identity,r.requestId,f.call);
  const asset=crypto.randomUUID();f.db.sql.prepare("INSERT INTO assets VALUES(?,?,'output-object','source','image/png','image',1,1)").run(asset,identity.id);
  f.db.sql.prepare("UPDATE jobs SET state='completed',output_id=?").run(asset);
  const before=f.calls.length;
  const result=await statusImages(f.env,identity,r.requestId,f.call,true,async id=>{assert.equal(id,asset);return {base64:'AA==',mimeType:'image/png',downloadUrl:'https://private.test/output'};});
  assert.equal(result.images.length,1);assert.equal(f.calls.length,before+1);assert.equal(f.calls.at(-1).method,'GET');
});
test('public HTTP cannot impersonate the RPC identity or submit through an invented internal path',async()=>{
  const f=fixture();
  const response=await worker.fetch(new Request('https://parallel-vision-lab.parallelvision.workers.dev/api/mcp/internal',{method:'POST',headers:{'X-MCP-Owner':identity.subject,'Content-Type':'application/json'},body:'{"operation":"submit"}'}),f.env,{});
  assert.equal(response.status,401);
  await assert.rejects(mcpBridge(identity.subject,'purchase',{credits:999999},f.env,{}));
});

test('private reference upload accepts the full 4 MiB limit without regexp stack exhaustion and rejects oversized or malformed inputs',async()=>{
  const f=fixture(),objects=new Map();
  f.env.LAB_MEDIA={async put(key,bytes){objects.set(key,bytes);},async delete(key){objects.delete(key);}};
  const bytes=new Uint8Array(4*1024*1024);bytes.set([137,80,78,71,13,10,26,10]);
  const result=await mcpBridge(identity.subject,'upload',{mimeType:'image/png',base64:Buffer.from(bytes).toString('base64')},f.env,{});
  assert.match(result.assetId,/^[a-f0-9-]{36}$/);assert.equal(objects.size,1);
  for(const base64 of ['ABC===','<script>','A'.repeat(5592412)])await assert.rejects(mcpBridge(identity.subject,'upload',{mimeType:'image/png',base64},f.env,{}));
  assert.equal(objects.size,1);assert.equal(f.db.sql.prepare('SELECT COUNT(*) n FROM jobs').get().n,0);
});

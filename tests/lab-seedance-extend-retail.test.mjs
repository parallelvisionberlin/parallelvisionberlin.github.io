import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {creditsForJobMicros,isFixedExtendRetail,extendProviderMaximumMicros,extendOutputMicros} from '../lab-worker/job-pricing.mjs';
import {seedanceExtendOwnerEstimate} from '../lab/video-extend-owner-quote.js';
const sql=p=>readFileSync(new URL('../lab-worker/'+p,import.meta.url),'utf8');
const user='user_ExtendOutputRetail',now=Date.UTC(2026,10,22,12);
const rates={'480p':73800,'720p':165900,'1080p':408200};
function settings(resolution='480p',duration=5){
 return {type:'video',engine:'seedance',provider:'spicy',mode:'extend',
  model:'bytedance/seedance-2.5/video-extend',resolution,duration,audio:true,
  referenceVideoIds:['source-video'],referenceSourceIds:[],
  extendFixedChargeVersion:'output-seconds-v1'};
}
function fixture(t){
 const db=new DatabaseSync(':memory:');t.after(()=>db.close());db.exec(sql('schema.sql'));
 for(const name of ['0006-customers-billing','0011-customer-lifecycle',
 '0015-lab-promotional-credits','0024-owner-acquisition','0025-promo-generation-holds',
 '0020-wan-seedance-budget-pricing','0021-spicy-image-credit-steps',
 '0028-generation-finance-ledger','0029-pricing-debit-parity',
 '0062-transform-seedance-credit-parity','0063-transform-final-credit-settlement',
 '0064-transform-source-seconds-retail','0065-reference-video-source-seconds-retail',
 '0066-extend-output-seconds-retail'])db.exec(sql('migrations/'+name+'.sql'));
 const run=(s,...v)=>db.prepare(s).run(...v),get=(s,...v)=>db.prepare(s).get(...v);
 run('INSERT INTO lab_customers(id,clerk_subject,created_at,updated_at) VALUES(?,?,?,?)',user,user,now,now);
 run("INSERT INTO lab_credit_entries(id,customer_id,delta_credits,kind,reference,created_at) VALUES('seed-funds',?,150000,'purchase','checkout:seed',?)",user,now);
 const balance=()=>get('SELECT balance_credits AS n FROM lab_customers WHERE id=?',user).n;
 const charge=id=>get("SELECT -delta_credits AS n FROM lab_credit_entries WHERE reference='job:'||?",id)?.n;
 const job=(id,p=settings(),maximum=extendProviderMaximumMicros(p),amount=creditsForJobMicros(maximum,p))=>
  run("INSERT INTO jobs(id,owner_id,params,state,estimate_microusd,created_at,updated_at) VALUES(?,?,?,'submitting',?,?,?)",
   id,user,JSON.stringify({...p,customerChargeCredits:amount}),maximum,now+1,now+1);
 return {db,run,get,balance,charge,job};
}
test('5-second 480p Extend displays $0.369 expected, not $2.583 supplier hold',t=>{
 const f=fixture(t),s=settings(),q={provider:'SpicyAPI',maxUsd:2.583,priceIsEstimate:false,settings:s};
 assert.equal(isFixedExtendRetail(s),true);
 assert.equal(extendProviderMaximumMicros(s),2583000);
 assert.equal(extendOutputMicros(s),369000);
 assert.deepEqual(seedanceExtendOwnerEstimate(q),{
  estimatedUsd:0.369,maxUsd:2.583,estimatedReleaseUsd:2.214,generatedSeconds:5});
 assert.equal(creditsForJobMicros(2583000,s),60);
 f.job('extend-five');
 assert.equal(f.charge('extend-five'),60);
 assert.equal(f.balance(),149940);
 f.run("UPDATE jobs SET state='completed',settled_cost=0.369 WHERE id='extend-five'");
 assert.equal(f.balance(),149940,'Settlement must not retroactively bill 30s source reservation');
});
test('every resolution and duration has exact integer JS/SQLite credit parity',t=>{
 const f=fixture(t);
 for(const [resolution,rate] of Object.entries(rates))
  for(const duration of [4,5,12,30]){
   const s=settings(resolution,duration),maximum=(30+duration)*rate;
   assert.equal(extendProviderMaximumMicros(s),maximum);
   const expected=Math.max(7,Math.ceil(rate*duration*160/1000000));
   assert.equal(creditsForJobMicros(maximum,s),expected);
   const id=resolution+'-'+duration;
   f.job(id,s,maximum);
   assert.equal(f.charge(id),expected);
  }
});
test('failed Extend jobs refund one fixed output-only credit charge',t=>{
 const f=fixture(t);f.job('refund');
 f.run("UPDATE jobs SET state='failed' WHERE id='refund'");
 assert.equal(f.balance(),150000);
 f.run("UPDATE jobs SET state='queued' WHERE id='refund'");
 f.run("UPDATE jobs SET state='failed' WHERE id='refund'");
 assert.equal(f.balance(),150000);
 assert.equal(f.get("SELECT COUNT(*) AS n FROM lab_credit_entries WHERE reference='refund:job:refund'").n,1);
});
test('tampered fixed price, incompatible inputs and unsupported models fail closed',t=>{
 const f=fixture(t),s=settings();
 assert.throws(()=>f.job('wrong-wallet-price',s,2583000,414),/quote and debit disagree/);
 assert.throws(()=>f.job('extra-photos',{...s,referenceSourceIds:['someone']},2583000,60),/Invalid Extend output-seconds price/);
 assert.throws(()=>f.job('missing-photo-array',{...s,referenceSourceIds:undefined},2583000,60),/Invalid Extend output-seconds price/);
 assert.throws(()=>f.job('wrong-provider',{...s,provider:'higgsfield'},2583000,60),/Invalid Extend output-seconds price/);
 assert.throws(()=>f.job('unpriced-duration',{...s,duration:31},2583000,60),/Invalid Extend output-seconds price/);
 assert.throws(()=>f.job('tampered-hold',s,2700000,60),/Invalid Extend output-seconds price/);
 assert.equal(f.balance(),150000);
 assert.equal(f.get('SELECT COUNT(*) AS n FROM jobs').n,0);
});
test('Reference and Transform retain their own prices after new migration',t=>{
 const f=fixture(t),reference={...settings('720p',5),
  mode:'reference',model:'bytedance/seedance-2.5/reference-to-video',
  referenceFixedChargeVersion:'reference-seconds-v1',referenceBillableVideoSeconds:13,
  referenceSourceIds:['one'],extendFixedChargeVersion:undefined};
 const transform={...settings('720p',5),
  mode:'transform',model:'bytedance/seedance-2.5/video-edit',
  transformFixedChargeVersion:'source-seconds-v1',transformBillableSeconds:8,
  extendFixedChargeVersion:undefined};
 assert.equal(creditsForJobMicros(5806500,reference),478);
 f.job('reference-unchanged',reference,5806500,478);
 assert.equal(f.charge('reference-unchanged'),478);
 assert.equal(creditsForJobMicros(13680000,transform),584);
 f.job('transform-unchanged',transform,13680000,584);
 assert.equal(f.charge('transform-unchanged'),584);
});
test('owner quote helper refuses old, unbound or mismatched supplier prices',()=>{
 const q={provider:'SpicyAPI',maxUsd:2.583,settings:settings()};
 for(const input of [
  {...q,maxUsd:2.7},
  {...q,settings:{...q.settings,extendFixedChargeVersion:undefined}},
  {...q,settings:{...q.settings,mode:'reference'}},
  {...q,settings:{...q.settings,provider:'higgsfield'}},
  {...q,settings:{...q.settings,referenceSourceIds:['photo']}},
  {...q,priceIsEstimate:true}
 ])assert.equal(seedanceExtendOwnerEstimate(input),null);
});

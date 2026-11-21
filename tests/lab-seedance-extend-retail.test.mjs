import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {creditsForJobMicros} from '../lab-worker/job-pricing.mjs';
const sql=p=>readFileSync(new URL('../lab-worker/'+p,import.meta.url),'utf8');
const user='user_ExtendConservative',now=Date.UTC(2026,10,22,12);
const rates={'480p':73800,'720p':165900,'1080p':408200};
function settings(resolution='480p',duration=5){
 return {type:'video',engine:'seedance',provider:'spicy',mode:'extend',
  model:'bytedance/seedance-2.5/video-extend',resolution,duration,
  referenceVideoIds:['source-video'],referenceSourceIds:[],audio:true};
}
function fixture(t){
 const db=new DatabaseSync(':memory:');t.after(()=>db.close());db.exec(sql('schema.sql'));
 for(const name of ['0006-customers-billing','0011-customer-lifecycle','0015-lab-promotional-credits',
 '0024-owner-acquisition','0025-promo-generation-holds','0020-wan-seedance-budget-pricing',
 '0021-spicy-image-credit-steps','0028-generation-finance-ledger','0029-pricing-debit-parity',
 '0062-transform-seedance-credit-parity','0063-transform-final-credit-settlement',
 '0064-transform-source-seconds-retail','0065-reference-video-source-seconds-retail',
 '0066-extend-output-seconds-retail','0067-extend-conservative-maximum'])
  db.exec(sql('migrations/'+name+'.sql'));
 const run=(s,...v)=>db.prepare(s).run(...v),get=(s,...v)=>db.prepare(s).get(...v);
 run('INSERT INTO lab_customers(id,clerk_subject,created_at,updated_at) VALUES(?,?,?,?)',user,user,now,now);
 run("INSERT INTO lab_credit_entries(id,customer_id,delta_credits,kind,reference,created_at) VALUES('seed-funds',?,150000,'purchase','checkout:seed',?)",user,now);
 const balance=()=>get('SELECT balance_credits AS n FROM lab_customers WHERE id=?',user).n;
 const charge=id=>get("SELECT -delta_credits AS n FROM lab_credit_entries WHERE reference='job:'||?",id)?.n;
 const job=(id,p=settings(),maximum=(30+p.duration)*rates[p.resolution],amount=creditsForJobMicros(maximum,p))=>
  run("INSERT INTO jobs(id,owner_id,params,state,estimate_microusd,created_at,updated_at) VALUES(?,?,?,'submitting',?,?,?)",
   id,user,JSON.stringify({...p,customerChargeCredits:amount}),maximum,now+1,now+1);
 return {db,run,get,balance,charge,job};
}
test('5s 480p Extend reserves the honest $2.583 supplier maximum, 414 credits',t=>{
 const f=fixture(t),p=settings();
 assert.equal(creditsForJobMicros(2583000,p),414);
 f.job('max-five');
 assert.equal(f.charge('max-five'),414);
 assert.equal(f.balance(),149586);
 f.run("UPDATE jobs SET state='completed',settled_cost=0.738 WHERE id='max-five'");
 assert.equal(f.balance(),149586,'No unpromised partial credit refund after supplier settlement');
});
test('every output duration and resolution has JS/SQLite max-price parity',t=>{
 const f=fixture(t);
 for(const [resolution,rate] of Object.entries(rates))for(const duration of [4,5,12,30]){
  const p=settings(resolution,duration),maximum=(30+duration)*rate;
  const expected=Math.max(7,Math.ceil(maximum*160/1000000));
  assert.equal(creditsForJobMicros(maximum,p),expected);
  const id=resolution+'-'+duration;f.job(id,p,maximum);
  assert.equal(f.charge(id),expected);
 }
});
test('old discounted quotes are rejected by the SQL guard without billing',t=>{
 const f=fixture(t),bad={...settings(),extendFixedChargeVersion:'output-seconds-v1'};
 assert.throws(()=>f.job('old',bad,2583000,60),/Old Extend discounted quote/);
 assert.equal(f.get('SELECT COUNT(*) AS n FROM jobs').n,0);
 assert.equal(f.balance(),150000);
});
test('failed jobs refund the full displayed customer amount exactly once',t=>{
 const f=fixture(t);f.job('refund');
 f.run("UPDATE jobs SET state='failed' WHERE id='refund'");
 assert.equal(f.balance(),150000);
 f.run("UPDATE jobs SET state='queued' WHERE id='refund'");
 f.run("UPDATE jobs SET state='failed' WHERE id='refund'");
 assert.equal(f.balance(),150000);
 assert.equal(f.get("SELECT COUNT(*) AS n FROM lab_credit_entries WHERE reference='refund:job:refund'").n,1);
});
test('quote/debit parity rejects forged maximum credit labels',t=>{
 const f=fixture(t);
 assert.throws(()=>f.job('low-price',settings(),2583000,60),/quote and debit disagree/);
 assert.equal(f.balance(),150000);
});
test('Reference and Transform retain their original pricing and safeguards',t=>{
 const f=fixture(t),s=settings('720p',5);
 const reference={...s,mode:'reference',model:'bytedance/seedance-2.5/reference-to-video',
  referenceFixedChargeVersion:'reference-seconds-v1',referenceBillableVideoSeconds:13,referenceSourceIds:['identity']};
 const transform={...s,mode:'transform',model:'bytedance/seedance-2.5/video-edit',
  transformFixedChargeVersion:'source-seconds-v1',transformBillableSeconds:8};
 assert.equal(creditsForJobMicros(5806500,reference),478);f.job('ref',reference,5806500);assert.equal(f.charge('ref'),478);
 assert.equal(creditsForJobMicros(13680000,transform),584);f.job('edit',transform,13680000);assert.equal(f.charge('edit'),584);
});

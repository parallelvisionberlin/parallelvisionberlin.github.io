// Fixed incident window. Print aggregates only, with no account, media or prompt data.
const account=process.env.CLOUDFLARE_ACCOUNT_ID;
const root='https://api.cloudflare.com/client/v4/accounts/'+account;
const headers={Authorization:'Bearer '+process.env.CLOUDFLARE_API_TOKEN,'Content-Type':'application/json'};
const from=Date.parse('2026-12-03T18:15:00Z'),to=Date.parse('2026-12-03T18:35:00Z');
async function read(path,body){
  const response=await fetch(root+path,{headers,method:body?'POST':'GET',body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(30000)});
  const data=await response.json();
  if(!response.ok||!data.success)throw Error('Cloudflare read returned HTTP '+response.status);
  return data.result;
}
const settings=await read('/workers/scripts/parallel-vision-lab/settings');
console.log('Production Worker observability enabled:',settings.observability?.enabled??'unknown');
try{
  const result=await read('/workers/observability/telemetry/query',{
    queryId:'seedream-dec03',timeframe:{from,to},view:'events',limit:100,
    parameters:{datasets:['cloudflare-workers'],filters:[
      {key:'$workers.scriptName',type:'string',operation:'eq',value:'parallel-vision-lab'}
    ]}
  });
  const events=result.events?.events;
  if(!Array.isArray(events))throw Error('No events result returned');
  const matched=events.filter(event=>/model is currently unavailable|50301/i.test(JSON.stringify(event)));
  console.log('Incident telemetry:',{returned:events.length,total:result.events.count,modelUnavailable:matched.length,
    quote:matched.filter(e=>JSON.stringify(e).includes('/api/quotes')).length,
    submission:matched.filter(e=>JSON.stringify(e).includes('/api/jobs')).length});
}catch(error){console.log('Historical telemetry unavailable:',error.message);}
const database=settings.bindings.find(b=>b.name==='LAB_DB'&&b.type==='d1')?.id;
if(!database)throw Error('Missing production LAB_DB binding.');
const sql=`SELECT j.state,COUNT(*) AS jobs,COUNT(d.reference) AS customer_debits,
  COUNT(r.reference) AS customer_refunds,SUM(COALESCE(d.delta_credits,0)+COALESCE(r.delta_credits,0)) AS net_generation_credits
  FROM jobs j LEFT JOIN lab_credit_entries d ON d.reference='job:'||j.id AND d.kind='generation'
  LEFT JOIN lab_credit_entries r ON r.reference='refund:job:'||j.id AND r.kind='refund'
  WHERE j.created_at>=? AND j.created_at<? AND json_extract(j.params,'$.model')='bytedance/seedream-5.5/edit'
  GROUP BY j.state`;
const results=await read('/d1/database/'+database+'/query',{sql,params:[from,to]});
if(!Array.isArray(results[0]?.results))throw Error('No D1 audit result returned.');
console.log('Seedream 5.5 edit job and ledger aggregates, 18:15–18:35 UTC:',JSON.stringify(results[0].results));

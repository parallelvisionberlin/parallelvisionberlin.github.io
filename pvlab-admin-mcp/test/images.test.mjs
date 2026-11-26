import test from 'node:test';
import assert from 'node:assert/strict';
import {WebStandardStreamableHTTPServerTransport} from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import {makeServer} from '../worker.mjs';
async function rpc(binding,method,params={},audit=()=>{}){
  const server=makeServer({},audit,{binding,subject:'owner-fixture'}),transport=new WebStandardStreamableHTTPServerTransport({sessionIdGenerator:undefined,enableJsonResponse:true});
  await server.connect(transport);
  try{const r=await transport.handleRequest(new Request('https://example.test/mcp',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json, text/event-stream','MCP-Protocol-Version':'2025-06-18'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})}));return (await r.json()).result;}finally{await server.close();}
}
test('image tools advertise separate OAuth scope and generation is never the default',async()=>{
  const tools=(await rpc({},'tools/list')).tools;
  assert.equal(tools.length,8);
  const image=tools.filter(t=>t.name.startsWith('pvlab_'));assert.equal(image.length,5);
  assert.ok(image.every(t=>t._meta.securitySchemes[0].scopes.includes('pvlab:generate')));
  assert.equal(image.find(t=>t.name==='pvlab_generate_images').annotations.readOnlyHint,false);
  const init=await rpc({},'initialize',{protocolVersion:'2025-06-18',capabilities:{},clientInfo:{name:'mock-client',version:'1'}});
  assert.match(init.instructions,/ChatGPT Image remains the default/);assert.match(init.instructions,/previous request never authorizes a future task/);
});
test('assistant cannot add consent, count, model, balance or arbitrary backend operations to submission',async()=>{
  let calls=0;const binding={invoke(){calls++;throw Error('must not call');}};
  for(const args of [{requestId:crypto.randomUUID(),authorized:true},{requestId:crypto.randomUUID(),count:99},{requestId:crypto.randomUUID(),model:'other'}]){
    assert.equal((await rpc(binding,'tools/call',{name:'pvlab_generate_images',arguments:args})).isError,true);
  }
  for(const name of ['approve_generation','buy_credits','set_balance','retry_generation'])assert.equal((await rpc(binding,'tools/call',{name,arguments:{}})).isError,true);
  assert.equal(calls,0);
});
test('MCP returns image blocks and original links without putting base64 in structured content',async()=>{
  const binding={async invoke(subject,op,args){assert.equal(subject,'owner-fixture');assert.equal(op,'status');return {requestId:args.requestId,jobs:[{state:'completed'}],images:[{base64:'AA==',mimeType:'image/png',downloadUrl:'https://parallel-vision-lab.parallelvision.workers.dev/input/fixture?expires=1&sig=fixture'}]};}};
  const result=await rpc(binding,'tools/call',{name:'pvlab_generation_status',arguments:{requestId:crypto.randomUUID()}});
  assert.equal(result.content[1].type,'image');assert.equal(result.content[1].data,'AA==');assert.ok(!JSON.stringify(result.structuredContent).includes('AA=='));
});
test('audit failures and malformed backend images fail closed and provider errors never leak secrets',async()=>{
  let calls=0;const binding={async invoke(){calls++;throw Error('sk-provider-secret https://signed.private/object');}};
  const args={name:'pvlab_generation_status',arguments:{requestId:crypto.randomUUID()}};
  const audited=await rpc(binding,'tools/call',args,()=>{throw Error('no audit');});assert.equal(audited.isError,true);assert.equal(calls,0);
  const error=await rpc(binding,'tools/call',args);assert.equal(error.isError,true);assert.ok(!JSON.stringify(error).includes('sk-provider-secret'));
  const malformed=await rpc({async invoke(){return {images:[{mimeType:'text/html',base64:'AA=='}]};}},'tools/call',args);assert.equal(malformed.isError,true);
});

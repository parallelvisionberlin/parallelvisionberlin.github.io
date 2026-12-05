import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { validateEvidence } from '../src/public-catalog.js';

const require=createRequire(import.meta.url);
const { Miniflare, convertV4MiniflareOptions }=createRequire(require.resolve('wrangler'))('miniflare');
const read=p=>readFile(new URL(p,import.meta.url),'utf8');

test('only approved evidence fields can enter the public projection',async()=>{
  const data=JSON.parse(await read('../../catalog/public-evidence.json'));
  assert.doesNotThrow(()=>validateEvidence(data));
  assert.throws(()=>validateEvidence({...data,ownerNotes:'never publish'}));
  data.releases[0].source='https://example.com/anything';
  assert.throws(()=>validateEvidence(data));
});

test('project published HTML in the Worker parser; compare sources and ignore unrelated markup',async()=>{
  const modules=await Promise.all(['public-catalog','catalog'].map(async name=>({
    type:'ESModule',path:name+'.js',contents:await read('../src/'+name+'.js')
  })));
  let variation='';
  const seen=new Set();
  const mf=new Miniflare(convertV4MiniflareOptions({modules:[
    {type:'ESModule',path:'test-worker.js',contents:`import {collectCatalog} from './public-catalog.js';
    export default {async fetch(){return Response.json(await collectCatalog(fetch,'2026-12-05'))}}`},...modules],
    compatibilityDate:'2026-08-18',
    outboundService:async req=>{
      const path=new URL(req.url).pathname;
      assert.equal(new URL(req.url).origin,'https://parallelvisionlabel.com');
      seen.add(path);
      let body=await read('../..'+path);
      if(path==='/index.html')body=body.replace('</head>',variation+'</head>');
      if(path==='/come-back.html' && variation==='date') body=body.replace('04 Dec 2026','05 Dec 2026');
      return new Response(body,{headers:{'Content-Type':path.endsWith('.json')?'application/json':'text/html'}});
    }}));
  try {
    async function get(){const r=await mf.dispatchFetch('https://example.org');const body=await r.text();assert.equal(r.status,200,body);return JSON.parse(body);}
    const initial=await get();
    assert.match(initial.body,/Label release date \(label page\): unannounced/);
    assert.match(initial.body,/Beatport \(reviewed external listing\): 2026-11-13/);
    assert.match(initial.body,/Juan Soto Disco Mix/);
    assert.match(initial.body,/2026-12-18 \(upcoming\)/);
    assert.match(initial.body,/All-platform date unconfirmed/);
    assert.match(initial.body,/Amatista\(444\) appeared in the October 2026/);
    assert.ok(initial.artists>=12 && initial.releases>=15);
    assert.ok(initial.alerts.some(a=>a.includes('Amazonia')));
    assert.ok(!seen.has('/account.html'));
    variation='<meta name="private-notes" content="never-index-this">';
    assert.equal((await get()).hash,initial.hash);
    variation='date';
    const changed=await get();
    assert.notEqual(changed.hash,initial.hash);
    assert.ok(changed.alerts.some(a=>a.includes('Come Back: conflicting Beatport')));
  } finally {await mf.dispose();}
});

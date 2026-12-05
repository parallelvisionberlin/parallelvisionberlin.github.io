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
  let variation='', fixture=false;
  // Fixed small examples exercise conflicting dates even after the real website corrects them.
  const fixtureHome='<head><link rel="alternate" type="text/markdown" href="https://parallel-vision-anam-token.parallelvision.workers.dev/catalog/public"></head><body><div class="artists-roster-meta"><b>CURRENT ROSTER / 1 ARTIST</b></div><div id="artists"><a class="artist-index-row" href="https://example.org/"><span class="artist-index-name">Artist</span></a></div><div id="releases">'+
    ['Amazonia','Come Back'].map((name,i)=>`<a class="release-card" href="/${i?'come-back':'amazonia'}.html"><span class="release-title">${name}</span><span class="release-meta">Artist</span><span class="release-meta">${i?'PV014 / 2026':'Re-release'}</span></a>`).join('')+'</div></body>';
  const fixtureEvidence={schema:1,visibility:'public',history:[],releases:[
    {key:'unlisted',title:'Unannounced future record',artist:'Artist',facts:[],dates:{},source:'https://www.beatport.com/'},
    {key:'Amazonia',title:'Amazonia',artist:'Artist',facts:[],dates:{Beatport:{date:'2026-11-13',source:'https://www.beatport.com/'},'Amazon Music':{date:'2026-11-27',source:'https://music.amazon.com/'}},source:'https://www.beatport.com/'},
    {key:'PV014',title:'Come Back',artist:'Artist',facts:[],dates:{Beatport:{date:'2026-12-04',source:'https://www.beatport.com/'}},source:'https://www.beatport.com/'}
  ]};
  const fixed={'/index.html':fixtureHome,'/catalog/public-evidence.json':JSON.stringify(fixtureEvidence),
    '/amazonia.html':'<section class="catalog"><div><span>Release date</span><strong>To be announced</strong></div></section><section class="editorial"><p>Public concept</p></section>',
    '/come-back.html':'<section class="hero"><p class="intro">Published release.</p></section><dl class="dates"><dt>Beatport</dt><dd>04 Dec 2026</dd><dt>All platforms</dt><dd>18 Dec 2026</dd></dl><div class="track"><span class="track-version">Juan Soto Disco Mix</span></div>'};
  const seen=new Set();
  const mf=new Miniflare(convertV4MiniflareOptions({modules:[
    {type:'ESModule',path:'test-worker.js',contents:`import {collectCatalog} from './public-catalog.js';
    export default {async fetch(){return Response.json(await collectCatalog(fetch,'2026-12-05'))}}`},...modules],
    compatibilityDate:'2026-08-18',
    outboundService:async req=>{
      const path=new URL(req.url).pathname;
      assert.equal(new URL(req.url).origin,'https://parallelvisionlabel.com');
      seen.add(path);
      let body=path==='/refrakt/'?'<section class="intro"><h2>Artist archive</h2></section>':(fixture && fixed[path]) || await read('../..'+path);
      if(path==='/index.html')body=body.replace('</head>',variation+'</head>').replace('</body>','<div hidden><article class="release-card"><span class="release-title">Private draft</span></article></div></body>');
      if(path==='/come-back.html' && variation==='date') body=body.replace('04 Dec 2026','05 Dec 2026');
      return new Response(body,{headers:{'Content-Type':path.endsWith('.json')?'application/json':'text/html'}});
    }}));
  try {
    async function get(){const r=await mf.dispatchFetch('https://example.org');const body=await r.text();assert.equal(r.status,200,body);return JSON.parse(body);}
    const published=await get();
    assert.ok(published.artists && published.releases && published.body.includes('Current website roster'));
    fixture=true;
    const initial=await get();
    assert.ok(!initial.body.includes('Private draft'));assert.ok(!initial.body.includes('Unannounced future record'));
    assert.match(initial.body,/Amazon Music \(reviewed external listing\): 2026-11-27/);
    assert.match(initial.body,/Label release date \(label page\): unannounced/);
    assert.match(initial.body,/Beatport \(reviewed external listing\): 2026-11-13/);
    assert.match(initial.body,/Juan Soto Disco Mix/);
    assert.match(initial.body,/2026-12-18 \(upcoming\)/);
    assert.match(initial.body,/All-platform date unconfirmed/);
    assert.equal(initial.artists,1);assert.equal(initial.releases,2);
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

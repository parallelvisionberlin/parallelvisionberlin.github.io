import { CATALOG_URL, parseCatalog } from './catalog.js';

const site = new URL(CATALOG_URL).origin;
export const publicCatalogUrl = 'https://parallel-vision-anam-token.parallelvision.workers.dev/catalog/public';
const evidencePath = '/catalog/public-evidence.json';
const normalize = s => String(s).replace(/\s+/gu, ' ').trim();
const approvedHosts = new Set(['parallelvisionlabel.com','www.beatport.com','music.amazon.com','github.com']);
const profiles = {
  'alejandro-molinari.html': '.statement p.reveal',
  'awake-dreaming.html': '.identity p:not(.archive-label)',
  'refrakt/': '.intro h2, #releases .release-label strong',
  'badwolf.html': '.bio p:not(.bio-kicker)',
  'blex.html': '.bio p:not(.bio-kicker)',
  'cabizbajo.html': '.identity p:not(.archive-label)',
  'estero.html': '.identity p:not(.kicker)',
  'nina-fok.html': '.intro p.reveal:not(.intro-label)',
  'elorian.html': '.bio p:not(.bio-kicker)',
  'diana-lopez.html': '.profile p:not(.label)',
  'julia-payne.html': '.profile p:not(.label)'
};
const projects = {'berlin-2063.html':'.worlds-intro > p, .archive-carousel-heading h2, .archive-carousel-description','future-fashion.html':'.fashion-research-copy p'};
const releases = {
  'amazonia.html': {keys:'.catalog div span', values:'.catalog div strong', prose:'.editorial p:not(.eyebrow)'},
  'come-back.html': {keys:'.dates dt', values:'.dates dd', prose:'.hero p.intro, .track .track-version, .track p'},
  'siento.html': {keys:'.release-data dt', values:'.release-data dd', prose:'.story-reading p'},
  'tanzen-im-kreis.html': {prose:'.release-object p.body, .video-note p'}
};
const joinLines = values => values.filter(Boolean).join('\n');

function check(condition, code='public_schema') {
  if (!condition) throw new Error(code);
}
function fact(s) {
  check(typeof s === 'string' && s.trim() && s.length <= 4000 && !/[<>\u0000-\u0008]/.test(s));
  return normalize(s);
}
function source(s) {
  const u = new URL(s);
  check(u.protocol === 'https:' && approvedHosts.has(u.hostname) && !u.username && !u.password && !u.search && !u.hash);
  return u.href;
}
function keys(obj, fields) {
  check(obj && Object.keys(obj).sort().join() === [...fields].sort().join());
}
function isoDate(s) {
  check(/^\d{4}-\d{2}-\d{2}$/.test(s) && new Date(s).toISOString().slice(0,10) === s);
  return s;
}
export function validateEvidence(data) {
  keys(data,['schema','visibility','releases','history']);
  check(data.schema === 1 && data.visibility === 'public' && Array.isArray(data.releases) && data.releases.length < 500);
  const seen = new Set();
  for (const row of data.releases) {
    keys(row,['key','title','artist','dates','facts','source']);
    [row.key,row.title,row.artist,...row.facts].forEach(fact);
    check(!seen.has(row.key)); seen.add(row.key);
    source(row.source);
    for (const [channel,value] of Object.entries(row.dates)) {
      check(['Beatport','All platforms','Apple Music','Amazon Music','Spotify'].includes(channel)); keys(value,['date','source']); isoDate(value.date); source(value.source);
    }
  }
  check(Array.isArray(data.history) && data.history.length < 100);
  for (const h of data.history) { keys(h,['fact','source']); fact(h.fact); source(h.source); }
  return data;
}

async function publicFile(path, fetcher, mime, maxBytes) {
  const response = await fetcher(new URL(path,site).href,{redirect:'manual',signal:AbortSignal.timeout(10000)});
  check(response.ok && response.headers.get('content-type')?.includes(mime), 'public_source_unavailable');
  const bytes = await response.arrayBuffer();
  check(bytes.byteLength <= maxBytes,'public_source_too_large');
  return new TextDecoder().decode(bytes);
}

async function publicMarkup(html) {
  const visible=new HTMLRewriter();
  for(const selector of ['[hidden]','[aria-hidden="true"]','[inert]','[data-private]','[data-draft]','[data-visibility="private"]','[data-visibility="unannounced"]','template','script','style']) {
    visible.on(selector,{element(el){el.remove();}});
  }
  visible.on('[style]',{element(el){
    if(/(?:display:\s*none|visibility:\s*hidden)\b/i.test(el.getAttribute('style')))el.remove();
  }});
  return visible.transform(new Response(html)).text();
}

// Only the selected, publicly presented fields enter the projection. No link crawler.
async function fields(html, specs) {
  const data = {};
  const parser = new HTMLRewriter();
  for (const [name, spec] of Object.entries(specs)) {
    const [selector,attribute] = Array.isArray(spec) ? spec : [spec];
    const collected = data[name] = [];
    let parts;
    // HTMLRewriter parses single selectors. Each alternative has its own handler.
    for (const sel of selector.split(', ')) parser.on(sel, {
      element(el) {
        if (attribute) { collected.push(el.getAttribute(attribute) || ''); return; }
        parts = [];
        el.onEndTag(() => { collected.push(normalize(parts.join(''))); parts = null; });
      },
      text(chunk) { if (parts) parts.push(chunk.text); }
    });
  }
  await parser.transform(new Response(html)).arrayBuffer();
  // HTMLRewriter text tokens retain HTML character references.
  const unescape = s => s.replace(/&(?:amp|nbsp|quot|apos|lt|gt|#39|#x27|#\d+|#x[0-9a-f]+);/gi, x => {
    const k=x.slice(1,-1).toLowerCase();
    if (k[0] !== '#') return {amp:'&',nbsp:' ',quot:'"',apos:"'",lt:'<',gt:'>'}[k];
    const n=k[1]==='x'?parseInt(k.slice(2),16):Number(k.slice(1));
    return n>0 && n<=0x10ffff?String.fromCodePoint(n):'';
  });
  return Object.fromEntries(Object.entries(data).map(([k,a])=>[k,a.map(s=>normalize(unescape(s)))]));
}
const localPage = href => {
  if (!href) return '';
  const u=new URL(href,CATALOG_URL);
  return u.origin===site && !u.search && !u.hash ? u.pathname.slice(1) : '';
};
const fingerprint = async text => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),b=>b.toString(16).padStart(2,'0')).join('');
export { fingerprint };

function dateClaim(value) {
  if (/^(?:to be announced|tba|coming soon)$/i.test(value)) return 'unannounced';
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return isoDate(value);
  check(/^\d{1,2} [A-Za-z]{3,9} \d{4}$/.test(value),'unrecognized_public_date');
  const d=new Date(value+' 00:00:00 GMT');
  check(Number.isFinite(d.getTime()),'unrecognized_public_date');
  return d.toISOString().slice(0,10);
}

function releaseSection(entry, detail, record, today, alerts) {
  const title=entry?.title || record.title;
  const lines=[`## ${title}`];
  if (entry) lines.push(`Label credit: ${entry.artist}. ${entry.details}.`);
  else lines.push('Historical release evidence. Current homepage placement is unconfirmed.');
  if (entry?.status && !/^(?:current release|beatport\b)/i.test(entry.status)) lines.push(entry.status);
  const claims=[];
  if(detail) {
    check(detail.keys?.length === detail.values?.length);
    for(let i=0;i<(detail.keys?.length || 0);i++) {
      const field=detail.keys[i], value=detail.values[i];
      if (/^(?:beatport(?: release)?|all platforms|release date)$/i.test(field)) {
        const channel=/^beatport/i.test(field)?'Beatport':/^all platforms/i.test(field)?'All platforms':'Label release date';
        claims.push({channel,date:dateClaim(value),where:'label page'});
      } else lines.push(`${field}: ${value}.`);
    }
  }
  if(record) {
    const folded=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
    if(entry && folded(entry.title)!==folded(record.title)) throw new Error('archive_title_mismatch');
    if(entry && folded(entry.artist)!==folded(record.artist)) alerts.push(title+': homepage and archive credit strings differ; both are attributed.');
    lines.push(`Public archive credit: ${record.artist}.`,...record.facts);
    for (const [channel,claim] of Object.entries(record.dates)) claims.push({channel,date:claim.date,where:'reviewed external listing',source:claim.source});
  }
  if (entry?.status && /^beatport\b/i.test(entry.status)) {
    const year=entry.details.match(/\b(20\d\d)\b/)?.[1];
    check(year,'unrecognized_homepage_date');
    for(const part of entry.status.split('·')) {
      const match=part.trim().match(/^(Beatport|All platforms)\s+(\d{1,2} [A-Za-z]+)(?: (\d{4}))?$/i);
      check(match,'unrecognized_homepage_date');
      claims.push({channel:/beatport/i.test(match[1])?'Beatport':'All platforms',date:dateClaim(match[2]+' '+(match[3]||year)),where:'homepage'});
    }
  }
  for(const c of claims) lines.push(`${c.channel} (${c.where}): ${c.date}${c.date!=='unannounced' && c.date>today?' (upcoming)':''}.`);
  for(const channel of new Set(claims.map(c=>c.channel))) {
    if(new Set(claims.filter(c=>c.channel===channel).map(c=>c.date)).size>1) {
      const msg=`${title}: conflicting ${channel} dates. The sources disagree.`;
      alerts.push(msg); lines.push(msg);
    }
  }
  if(claims.some(c=>c.channel==='Label release date' && c.date==='unannounced') && claims.some(c=>c.channel!=='Label release date' && c.date!=='unannounced')) {
    const msg=`${title}: the label date is unannounced while a platform lists its own date.`;
    alerts.push(msg); lines.push(msg);
  }
  if(!claims.some(c=>c.channel==='All platforms' && c.date!=='unannounced')) lines.push('All-platform date unconfirmed.');
  if(detail) lines.push(...detail.prose);
  lines.push(...new Set([entry ? CATALOG_URL : '',entry?.url,record?.source,...claims.map(c=>c.source)].filter(Boolean)));
  return joinLines(lines);
}

export async function collectCatalog(fetcher=fetch, today=new Date().toISOString().slice(0,10), prior={}) {
  const [homepage, raw]=await Promise.all([publicFile('/index.html',fetcher,'text/html',350000),publicFile(evidencePath,fetcher,'application/json',100000)]);
  const evidence=validateEvidence(JSON.parse(raw));
  const html=await publicMarkup(homepage);
  const home=await fields(html,{
    authority:['link[rel="alternate"][type="text/markdown"]','href'],names:'#artists .artist-index-row .artist-index-name',
    profiles:['#artists .artist-index-row','href'],rosterCount:'.artists-roster-meta b',cards:'#releases .release-card .release-title',
    listeningTitles:'.listening-track-info strong',listeningCredits:'.listening-track-info span',featured:'#current-release-title'
  });
  check(home.authority.includes(publicCatalogUrl),'website_not_published');
  const count=Number(home.rosterCount.join(' ').match(/(\d+) ARTISTS?/i)?.[1]);
  check(count>0 && count===home.names.length && count===home.profiles.length && new Set(home.names).size===count,'incomplete_roster');
  const entries=parseCatalog(html);
  for (const e of entries) if(e.url) {
    const u=new URL(e.url);
    check(!u.username && !u.password,'invalid_release_link');
    u.search='';u.hash='';e.url=u.href;
  }
  check(entries.length>=1 && entries.length===home.cards.length && entries.every(e=>e.title && e.artist),'incomplete_releases');
  const sections=['# Parallel Vision public catalog','## Current website roster\n'+home.names.join(', ')+'.\nOnly this list establishes current website roster membership. Release and remix credits are historical facts.\n'+CATALOG_URL];
  const roster=home.names.map((name,i)=>({name,link:new URL(home.profiles[i],CATALOG_URL).href}));
  const reports=new Map();
  const pages = [...new Set([...entries.map(e=>localPage(e.url)).filter(p=>Object.hasOwn(releases,p)),
    ...roster.map(a=>localPage(a.link)).filter(p=>Object.hasOwn(profiles,p)),...Object.keys(projects)])];
  // Bound parallel origin requests. Only explicitly reviewed page paths are fetched.
  for(let i=0;i<pages.length;i+=4) await Promise.all(pages.slice(i,i+4).map(async p=>{
    const d=await fields(await publicMarkup(await publicFile('/'+p,fetcher,'text/html',600000)),releases[p]||{prose:profiles[p]||projects[p]});
    check(d.prose.length && d.prose.some(Boolean) && (!releases[p]?.keys || d.keys.length),'incomplete_detail');
    reports.set(p,d);
  }));
  const remaining = new Map(evidence.releases.map(r=>[r.key,r]));
  // The December 4 public archive independently established Vision (Remixes).
  // An unmatched new evidence row cannot announce a release.
  const historicalKeys=new Set(['Vision (Remixes)',...(prior.knownReleaseKeys||[])]);
  const publishedKeys=[];
  const alerts=[], probes=[], lookupEntries=[];
  for(const e of entries) {
    const id=e.details.match(/\bPV\d+\b/)?.[0] || e.title;
    const r=remaining.get(id);remaining.delete(id);publishedKeys.push(id);
    const section=releaseSection(e,reports.get(localPage(e.url)),r,today,alerts);
    sections.push(section);
    lookupEntries.push({...e,dates:section.split('\n').filter(l=>/^(?:Beatport|All platforms|Amazon Music|Apple Music|Spotify|Label release date) \(/.test(l)).join(' ')});

    if(e.title==='Amazonia' || !probes.length) {
      const checkLine=section.split('\n').find(l=>l.startsWith('Beatport (')) || `Label credit: ${e.artist}`;
      probes.push({query:`${e.title} ${e.artist} Beatport release date`,terms:[e.title,checkLine]});
    }
  }
  for(const r of remaining.values()) {
    if(!historicalKeys.has(r.key))continue;
    sections.push(releaseSection(null,null,r,today,alerts));
    lookupEntries.push({title:r.title,artist:r.artist,details:r.key,status:'Historical catalog evidence',url:r.source});
  }
  for(const a of roster) {
    const copy=reports.get(localPage(a.link))?.prose || [];
    sections.push(joinLines(['## Artist profile: '+a.name,...(localPage(a.link)==='refrakt/'?['Artist archive. Entries here establish artist credits only.']:[]),...copy,a.link]));
  }
  const knownArtists=[...new Set([...(prior.knownArtists||[]),...home.names])].sort();
  const credits=entries.map(e=>e.title+' / '+e.artist);
  const knownCredits=[...new Set([...(prior.knownCredits||[]),...credits])].sort();
  const pastArtists=knownArtists.filter(n=>!home.names.includes(n));
  const pastCredits=knownCredits.filter(n=>!credits.includes(n));
  if(pastArtists.length) sections.push('## Earlier website roster listings\n'+pastArtists.join(', ')+'. Current membership is unconfirmed.');
  if(pastCredits.length) sections.push('## Earlier published release credits\n'+pastCredits.join('\n')+'\nHistorical homepage credits.');
  for(const p of Object.keys(projects)) sections.push(joinLines(['## Artistic project: '+(p==='berlin-2063.html'?'Berlin 2063':'Fashion After Fabric'),...reports.get(p).prose,site+'/'+p]));
  for(const h of evidence.history) sections.push('## Public archive\n'+h.fact+'\n'+h.source);
  if(home.featured.length) sections.push('## Homepage editorial feature\n'+home.featured.join(', ')+'. Editorial placement is independent of release chronology.');
  check(home.listeningTitles.length===home.listeningCredits.length,'incomplete_listening_room');
  if(home.listeningTitles.length) sections.push('## Selected listening room\n'+home.listeningTitles.map((t,i)=>t+' / '+home.listeningCredits[i]).join('\n'));
  probes.push({query:'Parallel Vision current website roster artist list',terms:['Current website roster',home.names[0],home.names.at(-1)]});
  const body=sections.join('\n\n')+'\n';
  check(body.length<180000,'catalog_too_large');
  check(!/-----BEGIN [A-Z ]*PRIVATE KEY-----|\b(?:sk_(?:live|test)_|gh[pousr]_|github_pat_)[a-zA-Z0-9_]{12,}|\bBearer [a-zA-Z0-9._~+/-]{16,}|\b(?:password|client_secret|api_key)\s*[:=]\s*\S{6,}|\b(?:strictly confidential|owner.only notes|unpublished contract)\b/i.test(body),'private_content_marker');
  return {body,hash:await fingerprint(body),probes,alerts,lookupEntries,knownArtists,knownCredits,knownReleaseKeys:[...new Set([...historicalKeys,...publishedKeys])].sort(),artists:count,releases:lookupEntries.length};
}

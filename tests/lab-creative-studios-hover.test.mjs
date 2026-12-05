import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const html=readFileSync(resolve(root,'lab/index.html'),'utf8');
const css=readFileSync(resolve(root,'lab/home-creative-features.css'),'utf8');
const section=html.split('<section class="pv-creative" id="creative-studios"')[1]?.split('</section>')[0];
const cards=[...section.matchAll(/<a class="pv-creative-card" href="([^"]+)"[^>]*>.*?<img class="pv-creative-hover-photo" src="([^"]+)" alt="" aria-hidden="true" loading="lazy" decoding="async">.*?<span class="pv-card-copy">/g)];

test('Creative Studios reuses four distinct existing approved portfolio assets and preserves destinations',()=>{
 assert.ok(section,'Creative Studios section exists');
 assert.deepEqual(cards.map(c=>c[1]),[
  './beauty.html','./studio.html?tool=fashion','./full-editorial.html','./character-studio.html'
 ]);
 assert.deepEqual(cards.map(c=>c[2]),[
  './visuals/beauty/atelier/archive-beauty-refined-20261112.webp',
  './visuals/character-casting/ivory-cast03.webp',
  './visuals/featured-worlds/chrome-desert/hero.jpg',
  './visuals/beauty/atelier/archive-beauty-portrait-20261112.webp'
 ]);
 for(const [,href,src] of cards){
  assert.ok(href.startsWith('./'),'Original studio link retained');
  const file=resolve(root,'lab',src.slice(2));
  assert.ok(existsSync(file),src+' exists');
  assert.ok(statSync(file).size>5000,src+' is a real asset');
 }
 assert.equal(new Set(cards.map(c=>c[2])).size,4,'Every Studio hover is visually distinct');
});
test('Default precomposed artwork remains, with fine-pointer-only hover and accessible labels',()=>{
 assert.match(html,/home-creative-features\.css\?v=20261201-character-studio1/);
 assert.match(css,/\.pv-creative-card>img,\.pv-creative-card \.pv-card-copy[^\n]*display:none!important/);
 assert.match(css,/@media \(hover:hover\) and \(pointer:fine\)/);
 assert.match(css,/#creative-studios \.pv-creative-card:hover > img\.pv-creative-hover-photo/);
 assert.match(css,/#creative-studios \.pv-creative-card:focus-visible > img\.pv-creative-hover-photo/);
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
 assert.match(section,/aria-label="Open Fashion Studio"/);
 assert.match(section,/aria-label="Open Full Editorial Studio"/);
 assert.match(section,/aria-label="Open Character Studio"/);
 assert.match(section,/data-character-studio aria-label="Open Character Studio"><img class="pv-creative-character-photo" src="\.\/visuals\/character-casting\/copper-inertia\.webp"/);
 assert.match(css,/#creative-studios \[data-character-studio\] > \.pv-card-copy\{visibility:visible;opacity:1\}/);
 assert.doesNotMatch(section,/tool=retouch|Retouch Studio/);
 assert.match(section,/<strong>Beauty<br>Studio<\/strong>/);
});

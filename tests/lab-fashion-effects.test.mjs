import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const html=readFileSync(new URL('../lab/studio.html',import.meta.url),'utf8');
const js=readFileSync(new URL('../lab/lab.js',import.meta.url),'utf8');
const fashionCss=readFileSync(new URL('../lab/fashion-effects.css',import.meta.url),'utf8');
const videoCss=readFileSync(new URL('../lab/video-effects.css',import.meta.url),'utf8');

test('Effects keeps two independent tabs and accessible panels, not page anchor jumps',()=>{
  assert.match(html,/id="effects-tab-video"[^>]*role="tab" aria-selected="true" aria-controls="video-effects-video-panel"/);
  assert.match(html,/id="effects-tab-fashion"[^>]*role="tab" aria-selected="false" aria-controls="fashion-effects-section"/);
  assert.match(html,/id="video-effects-video-panel" role="tabpanel"/);
  assert.match(html,/id="fashion-effects-section" role="tabpanel"[^>]*hidden/);
  assert.doesNotMatch(html,/href="#fashion-effects-section"/);
  assert.doesNotMatch(html,/class="fashion-effects-back"/);
  assert.match(videoCss,/#video-effects-video-panel\[hidden\],#fashion-effects-section\[hidden\]\{display:none!important\}/);
  assert.match(js,/function setEffectsGalleryTab\(next,\{scroll=true\}=\{\}\)/);
  assert.match(js,/\$\('effects-tab-video'\)\.onclick=\(\)=>setEffectsGalleryTab\('video'\)/);
  assert.match(js,/\$\('effects-tab-fashion'\)\.onclick=\(\)=>setEffectsGalleryTab\('fashion'\)/);
  assert.match(js,/setEffectsGalleryTab\('video',\{scroll:false\}\)/);
});

test('Video Effects maintains six real cards and their 9:16 proportions',()=>{
  const video=html.indexOf('id="video-effects-grid"'), fashion=html.indexOf('id="fashion-effects-section"');
  assert.ok(video>0&&fashion>video);
  assert.match(js,/mountVideoEffectsGallery\(\$\('video-effects-grid'\)/);
  assert.match(videoCss,/#video-effects-explore #video-effects-grid > \.video-effect-card\{aspect-ratio:9\/16!important;height:auto!important/);
  assert.match(videoCss,/#video-effects-explore #video-effects-grid\{grid-auto-rows:max-content;overflow:visible\}/);
  assert.match(html,/video-effects\.css\?v=20261124-tabs1/);
});

test('Fashion shows only approved Night Flash Film rather than a fake STILL card',()=>{
  assert.match(html,/data-fashion-template="night-flash-video"/);
  assert.doesNotMatch(html,/data-fashion-template="night-flash-image"/);
  assert.doesNotMatch(html,/SCENE SOURCE PENDING/);
  assert.match(html,/class="fashion-effect-preview"/);
  assert.match(html,/boVyD3WrvOLabNNfYgg5Z_pv-lab-video-9873399b-5fec-45b2-ba7f-374099736a1d\.mp4/);
  assert.match(html,/Source video ready · Replacement testing pending/);
  assert.match(html,/No uploads, jobs or credits are triggered here/);
  assert.match(fashionCss,/#fashion-effects-grid\{grid-template-columns:210px;align-items:start\}/);
  assert.match(fashionCss,/#fashion-effects-section\{margin:2px 0 0;padding:0;border:0\}/);
  assert.match(html,/fashion-effects\.css\?v=20261124-tabs1/);
});

test('Fashion tab pauses preview when hidden and cannot submit jobs or touch Fashion Studio',()=>{
  assert.match(js,/preview\.play\(\)\.catch/);
  assert.match(js,/else preview\.pause\(\)/);
  assert.match(js,/if\(!explorer\).*fashion-effect-preview.*pause\(\)/);
  assert.doesNotMatch(js,/mountFashionEffectsGallery/);
  assert.doesNotMatch(html,/class="fashion-effect-input"/);
  assert.match(html,/section id="fashion-studio" aria-label="Fashion studio" hidden/);
  assert.match(videoCss,/#app\.effects-explore-active > :not\(#video-effects-explore\):not\(#notice\)/);
});

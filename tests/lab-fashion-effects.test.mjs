import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const html=readFileSync(new URL('../lab/studio.html',import.meta.url),'utf8');
const js=readFileSync(new URL('../lab/lab.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../lab/fashion-effects.css',import.meta.url),'utf8');

test('Fashion Templates are a separate development section below the existing Effects gallery',()=>{
  const video=html.indexOf('id="video-effects-grid"');
  const fashion=html.indexOf('id="fashion-effects-section"',video);
  assert.ok(video>0&&fashion>video);
  assert.equal((html.match(/id="fashion-effects-section"/g)||[]).length,1);
  assert.match(html,/id="fashion-effects-title"/);
  assert.match(html,/fashion-effects\.css\?v=20261123-compact-back1/);
  assert.match(css,/#fashion-effects-grid/);
  assert.match(css,/@media\(max-width:580px\)/);
});

test('Fashion image blueprint remains unbound while approved Night Flash film has real MP4 preview',()=>{
  assert.match(html,/data-fashion-template="night-flash-image"/);
  assert.match(html,/data-fashion-template="night-flash-video"/);
  assert.match(html,/Source image required/);
  assert.match(html,/class="fashion-effect-preview"/);
  assert.match(html,/src="https:\/\/v3b\.fal\.media\/files\/b\/0ab3a31b\/boVyD3WrvOLabNNfYgg5Z_pv-lab-video-9873399b-5fec-45b2-ba7f-374099736a1d\.mp4"/);
  assert.match(html,/Source video ready · Replacement testing pending/);
  assert.match(html,/No uploads, jobs or credits are triggered here/);
});

test('Fashion blueprints do not auto-submit, ask for photos or modify standalone Fashion Studio',()=>{
  assert.doesNotMatch(html,/class="fashion-effect-input"/);
  assert.doesNotMatch(html,/id="fashion-effects-grid"[^>]*><button/);
  assert.doesNotMatch(js,/fashion-effects\.js/);
  assert.doesNotMatch(js,/mountFashionEffectsGallery/);
  assert.match(js,/mountVideoEffectsGallery\(\$\('video-effects-grid'\)/);
  assert.match(html,/section id="fashion-studio" aria-label="Fashion studio" hidden/);
  assert.doesNotMatch(css,/\.fashion-effect-use/);
});

test('Fashion Templates are discoverable through a visible Effects header link',()=>{
  assert.match(html,/<a class="video-effects-fashion-jump" href="#fashion-effects-section">Fashion Templates<\/a>/);
  assert.match(css,/\.video-effects-fashion-jump\{/);
  assert.match(css,/#fashion-effects-section\{scroll-margin-top:95px\}/);
  assert.ok(html.indexOf('video-effects-fashion-jump')<html.indexOf('id="video-effects-grid"'));
});

test('compact Fashion cards do not grow with unused grid columns and the section has a return link',()=>{
  assert.match(css,/#fashion-effects-grid\{display:grid;grid-template-columns:repeat\(auto-fill,minmax\(0,210px\)\)/);
  assert.doesNotMatch(css,/#fashion-effects-grid\{grid-template-columns:repeat\([345],minmax\(0,1fr\)\)\}/);
  assert.match(html,/<a class="fashion-effects-back" href="#video-effects-explore" aria-label="Back to Video Templates">/);
  assert.match(css,/#video-effects-explore\{scroll-margin-top:80px\}/);
  assert.match(css,/@media\(max-width:580px\)\{#fashion-effects-grid\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)\}/);
  assert.match(html,/Source video ready · Replacement testing pending/);
});

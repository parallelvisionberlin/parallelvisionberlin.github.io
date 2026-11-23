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
  assert.match(html,/fashion-effects\.css\?v=20261123-fashion-templates1/);
  assert.match(css,/#fashion-effects-grid/);
  assert.match(css,/@media\(max-width:580px\)/);
});

test('one Image and one Video template blueprint with explicit missing sources',()=>{
  assert.match(html,/data-fashion-template="night-flash-image"/);
  assert.match(html,/data-fashion-template="night-flash-video"/);
  assert.match(html,/Source image required/);
  assert.match(html,/Source video required/);
  assert.match(html,/No source image or video is attached yet/);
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

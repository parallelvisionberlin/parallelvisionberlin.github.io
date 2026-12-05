import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {wardrobeLooks} from '../lab/editorial-wardrobe-catalog.js';

const featured = ['cobalt-collapse','orbital-gold','mercury-skin','white-fungus','night-passenger'];

function assertShot(shot, participants, expectedLooks) {
 const {referenceRoles: roles, prompt} = shot.settings;
 const looks = participants.map(index => expectedLooks[index]);
 const distinctLooks = [...new Set(looks.filter(Boolean))];
 assert.deepEqual(roles.map(ref => ref.role), [
  ...participants.map(index => expectedLooks[index] ? 'identity' : 'custom'), ...distinctLooks.map(() => 'outfit'), 'room'
 ]);
 assert.deepEqual(roles.filter(ref => ref.role === 'outfit').map(ref => ref.name),
  distinctLooks.map(id => id+'.jpg'));
 assert.equal(roles.at(-1).name,'campaign-location.jpg');
 assert.equal(new Set(shot.referenceSourceIds).size,roles.length);
 for (const [index, person] of ['Slate','Cobalt'].entries()) {
  const position = participants.indexOf(index);
  if (position === -1) {
   assert.doesNotMatch(prompt,new RegExp('Model '+(index+1)+' \\('));
   continue;
  }
  if (!expectedLooks[index]) {
   assert.match(roles[position].note,/identity/i);
   assert.match(roles[position].note,/original.*cloth/i,'Keep Original preserves both the person and their clothing');
  }
  const assignment = 'Model '+(index+1)+' ('+person+', identity Image '+(position+1)+'): ';
  const id = expectedLooks[index];
  const expected = id ? 'wear '+wardrobeLooks.find(look => look.id === id).title+
   ' from Image '+(participants.length+distinctLooks.indexOf(id)+1) : 'keep the original outfit';
  assert.ok(prompt.includes(assignment+expected),'Quote must bind identity and garment to their actual image positions');
 }
}

export async function verifyWardrobeAssignments(browser) {
 for (const width of [1680,390]) {
  const touch = width < 600;
  const page = await browser.newPage({viewport:{width,height:900},hasTouch:touch});
  const quotes=[],uploadedNames=[],jobs=[];
  const interact = button => touch ? button.tap() : button.click();
  page.on('request',request=>{
   if(request.method() !== 'POST') return;
   const path = new URL(request.url()).pathname;
   if(path === '/api/quotes') quotes.push(request.postDataJSON());
   if(path === '/api/jobs') jobs.push(request.postDataJSON());
   if(path === '/api/uploads') {
    const name = decodeURIComponent(request.headers()['x-filename']||'');
    uploadedNames.push(name);
   }
  });
  try {
   await page.goto('http://127.0.0.1:4179/lab/full-editorial.html?start=1',{waitUntil:'domcontentloaded'});
   const cast = page.locator('#editorial-cast-track .atelier-reference');
   await interact(cast.nth(0));
   await interact(cast.nth(1));
   await page.waitForFunction(()=>document.querySelectorAll('#model-thumbs .editorial-model-card').length===2);
   const identitySize = await cast.first().boundingBox();
   await interact(page.locator('#step-next'));
   const cards = page.locator('#outfit-gallery [data-wardrobe-look]');
   const people = page.locator('#wardrobe-characters [data-wardrobe-character]');
   await cards.first().waitFor({state:'visible'});
   assert.deepEqual(await cards.evaluateAll(nodes=>nodes.map(node=>node.dataset.wardrobeLook)),featured);
   const cardSize = await cards.first().boundingBox();
   assert.ok(Math.abs(cardSize.height-identitySize.height)<2 && Math.abs(cardSize.width-identitySize.width)<2,
    'Wardrobe and Identity use the same card geometry at '+width);
   const rail = await page.locator('#editorial-outfit-rail').boundingBox();
   const assignments = await page.locator('#wardrobe-assignments').boundingBox();
   assert.ok(assignments.y>=rail.y+rail.height-1,'Character assignments must be below the garment photographs');
   if(!touch) {
    const fifth = await cards.last().boundingBox();
    assert.ok(fifth.x+fifth.width<=rail.x+rail.width+2,'All five featured garments fit on a wide desktop');
    const first = cards.first();
    await first.hover();
    await page.waitForFunction(()=>{const image=document.querySelector('.wardrobe-detail');return image.naturalWidth>0&&+getComputedStyle(image).opacity>.99});
    assert.equal(await first.getAttribute('aria-pressed'),'false');
    assert.deepEqual(await first.boundingBox(),cardSize,'Detail preview preserves the card bounds');
    await page.locator('#wardrobe-heading').hover();
    await page.waitForFunction(()=>+getComputedStyle(document.querySelector('.wardrobe-detail')).opacity<.01);
    await page.locator('#wardrobe-browse').focus();
    await page.keyboard.press('Tab');
    await first.focus();
    await page.waitForFunction(()=>+getComputedStyle(document.querySelector('.wardrobe-detail')).opacity>.99);
    assert.equal(await first.getAttribute('aria-pressed'),'false','Keyboard focus only previews');
   }
   await interact(page.locator('#wardrobe-browse'));
   const dialog=page.locator('#wardrobe-browser');
   assert.equal(await dialog.locator('[data-wardrobe-collection]').count(),5);
   assert.equal(await dialog.locator('[data-wardrobe-look]').count(),30);
   await interact(page.locator('#wardrobe-close'));
   assert.equal(await page.locator('#step-next').isDisabled(),true);

   // An initial two-person cast requires an explicit target before assigning a garment.
   await interact(cards.nth(0));
   await page.locator('#wardrobe-pick-target').waitFor({state:'visible'});
   assert.match(await people.nth(0).textContent(),/Choose a look/);
   await interact(people.nth(0));
   assert.match(await people.nth(0).textContent(),/Cobalt Collapse/i);
   assert.equal(await page.locator('#step-next').isDisabled(),true);
   await interact(people.nth(1));
   await interact(cards.nth(1));
   assert.match(await people.nth(1).textContent(),/Orbital Gold/i);
   assert.match(await people.nth(0).textContent(),/Cobalt Collapse/i);
   assert.equal(await page.locator('#step-next').isEnabled(),true);
   assert.deepEqual([uploadedNames.length,quotes.length,jobs.length],[0,0,0],'Styling never submits or prices a job');

   await interact(page.locator('#step-next'));
   await page.locator('#location-files').setInputFiles({name:'campaign-location.jpg',mimeType:'image/jpeg',
    buffer:readFileSync('lab/visuals/hero/pvlab-industrial-fashion-20261027.jpg')});
   await interact(page.locator('#step-next'));
   async function verifySeries(expectedLooks) {
    await page.waitForFunction(()=>document.querySelector('#editorial-cost').textContent==='140 credits');
    const batch=quotes.slice(-4);
    assert.equal(batch.length,4);
    [[0],[1],[0],[0,1]].forEach((participants,i)=>assertShot(batch[i],participants,expectedLooks));
    assert.equal(jobs.length,0,'Reviewing the quoted series does not submit a paid job');
   }
   await verifySeries(['cobalt-collapse','orbital-gold']);
   const originalIdentityIds = quotes.at(-1).referenceSourceIds.slice(0,2);
   assert.equal(await page.locator('#review-wardrobe-pairs li').count(),2);
   assert.equal(uploadedNames.filter(name=>name==='cobalt-collapse.jpg').length,1);
   assert.equal(uploadedNames.filter(name=>name==='orbital-gold.jpg').length,1);

   for(const alternative of ['shared','original']) {
    await interact(page.locator('#panel-generate [data-edit-step="2"]'));
    await interact(people.nth(1));
    if(alternative==='shared') await interact(cards.nth(0));
    else await page.locator('#wardrobe-original').check();
    assert.match(await people.nth(0).textContent(),/Cobalt Collapse/i,'Changing one look preserves the other');
    await interact(page.locator('#step-next'));
    if(await page.locator('#panel-mood').isVisible()) await interact(page.locator('#step-next'));
    await verifySeries(['cobalt-collapse',alternative==='shared'?'cobalt-collapse':null]);
    assert.deepEqual(quotes.at(-1).referenceSourceIds.slice(0,2),originalIdentityIds,'Wardrobe changes preserve both original identity images');
   }
   assert.equal(uploadedNames.filter(name=>name==='cobalt-collapse.jpg').length,1,'A shared garment reuses its original upload');
   console.log('PASS wardrobe '+width+'px: five looks, thirty-item catalog, independent assignment, shared references and original outfit');
  } finally {await page.close()}
 }
}

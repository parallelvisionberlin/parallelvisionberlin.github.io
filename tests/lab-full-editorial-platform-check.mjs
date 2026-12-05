import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {platformLocation} from '../lab/visuals/editorial-directions/platform/catalog.js';

export async function verifyPlatformCampaign(browser,platformUploads){
 for(const [width,entry] of [[390,'start=1'],[1440,'world=chrome-desert']]){
  const featured=entry.startsWith('world=');
  const page=await browser.newPage({viewport:{width,height:900}});
  const quotes=[],uploads=[],jobs=[];
  page.on('request',req=>{
   const path=new URL(req.url()).pathname;
   if(req.method()!=='POST')return;
   if(path==='/api/quotes')quotes.push(req.postDataJSON());
   if(path==='/api/jobs')jobs.push(req.postDataJSON());
   if(path==='/api/uploads'&&req.headers()['x-filename']?.startsWith('platform-'))uploads.push(req);
  });
  try{
   await page.goto('http://127.0.0.1:4179/lab/full-editorial.html?'+entry,{waitUntil:'domcontentloaded'});
   await page.locator('#editorial-cast-track .atelier-reference').first().click();
   await page.locator('#step-next').click();
   if(featured){
    await page.locator('#review-location-text + [data-edit-step="3"]').click();
   }else{
    await page.locator('#outfit-gallery .atelier-look').first().click();
    await page.waitForFunction(()=>document.querySelector('#outfit-gallery .atelier-look').getAttribute('aria-pressed')==='true');
    await page.locator('#step-next').click();
   }
   const card=page.getByRole('button',{name:'Platform',exact:true});
   assert.equal(await card.locator('img').getAttribute('src'),platformLocation.image);
   await card.click();
   const thumb=page.locator('#review-location-thumb img');
   const src=await thumb.getAttribute('src');
   const original=platformLocation.photographs.find(p=>p.src===src);
   assert.ok(original,'Review identifies one of the six approved photos');
   await page.getByRole('button',{name:featured?'Desert':'Studio',exact:true}).click();
   await card.click();
   assert.equal(await thumb.getAttribute('src'),src,'Editing the location retains the campaign choice');
   const initialPlatformQuotes=()=>quotes.filter(q=>q.settings.referenceRoles.some(r=>r.name===original.name));
   if(featured){
    let failOnce=true;
    await page.route('**/platform/*.webp',route=>{
     if(route.request().resourceType()==='fetch'&&failOnce){
      failOnce=false;return route.fulfill({status:503,body:''});
     }
     return route.continue();
    });
   }
   await page.locator('#step-next').click();
   if(featured){
    await page.waitForFunction(()=>document.querySelector('#editorial-status').textContent.includes('Platform environment could not load'));
    assert.equal(initialPlatformQuotes().length,0);
    assert.equal(jobs.length,0);
    await page.locator('#editorial-generate').click();
   }
   const priced=()=>page.waitForFunction(()=>document.querySelector('#editorial-cost').textContent==='140 credits');
   await priced();
   assert.equal(jobs.length,0,'Selecting Platform and preparing quotes cannot submit a job');
   if(!featured){
    for(let batch=1;batch<=2;batch++){
     await page.locator('#editorial-generate').click();
     await page.locator('#panel-results').waitFor({state:'visible'});
     await page.locator('#create-variations').click();
     await priced();
    }
   }
   const shots=initialPlatformQuotes();
   assert.equal(shots.length,featured?4:12);
   const roomIds=new Set(),briefs=new Set();
   for(const shot of shots){
    const roles=shot.settings.referenceRoles,room=roles.findIndex(r=>r.role==='room'&&r.name===original.name);
    assert.ok(room>=0&&roles[room].note.includes('Primary location'));
    assert.equal(roles.filter(r=>r.role==='room').length,1);
    if(featured)assert.ok(roles.some(r=>r.role==='custom'&&/identity/i.test(r.note)&&/original.*cloth/i.test(r.note)),
     'The featured world keeps the subject’s identity and original clothing');
    else assert.ok(roles.some(r=>r.role==='identity'));
    if(!featured)assert.ok(roles.some(r=>r.role==='outfit'));
    assert.doesNotMatch(shot.settings.prompt,/Chrome Desert|Mid-shot editorial|Close portrait|deliberate close framing/);
    assert.match(shot.settings.prompt,/Center the selected model or cast/);
    assert.match(shot.settings.prompt,/head to toe/);
    assert.match(shot.settings.prompt,/front edge/);
    roomIds.add(shot.referenceSourceIds[room]);
    briefs.add(platformLocation.shots.find(brief=>shot.settings.prompt.includes(brief)));
   }
   assert.equal(briefs.has(undefined),false);
   assert.equal(briefs.size,shots.length);
   assert.equal(roomIds.size,1,'Every shot uses the same server reference ID');
   assert.equal(uploads.length,1,'The full-resolution reference uploads once per campaign');
   const originalBytes=readFileSync('lab/'+src.slice(2));
   assert.ok(platformUploads.get([...roomIds][0])?.equals(originalBytes),'Server received the chosen original bytes');
   assert.equal(await thumb.getAttribute('src'),src);
   console.log('Platform '+entry+': '+shots.length+' distinct full-body briefs, one original and one room ID');
  }finally{await page.close();}
 }
}

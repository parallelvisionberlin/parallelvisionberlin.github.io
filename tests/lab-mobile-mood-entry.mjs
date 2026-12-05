// Mobile Image welcome: selecting a Mood must reveal Generate, not summon a keyboard.
// Uses the real published HTML, CSS and local scripts with authentication mocked away.
import assert from 'node:assert/strict';
import http from 'node:http';
import {readFileSync,existsSync,mkdirSync} from 'node:fs';
import {resolve,extname,sep} from 'node:path';
import {pathToFileURL} from 'node:url';
import {MOODS} from '../lab/moods.js';
import {MOOD_INSPIRATION_SHOTS} from '../lab/inspiration-looks.js';
import {EXPLORE_MOOD_CARDS,INSPIRATION_SCENES,explorePhotoPreview} from '../lab/inspiration-catalog-data.js';

const {chromium}=await import(pathToFileURL(process.env.PV_PLAYWRIGHT_MODULE).href);
const root=resolve('.');
const studio=readFileSync('lab/studio.html','utf8');
const signed=readFileSync('lab/lab.js','utf8');
const handler=signed.slice(signed.indexOf('function useWelcomeMood(id,cover)'),signed.indexOf("\n}\ndocument.querySelectorAll('[data-welcome-mood]')",signed.indexOf('function useWelcomeMood(id,cover)')));
assert.match(handler,/window\.matchMedia\('\(max-width:680px\)'\)\.matches/,
  'Authenticated welcome taps must have a mobile-only no-keyboard path');
assert.match(handler,/composerField\.blur\(\)/,
  'Authenticated Mood taps dismiss any already-focused composer textarea');
assert.match(studio,/studio-mobile-entry\.js\?v=/,
  'The compact Image header controller must be loaded on the Studio route');

const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css',
  '.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.avif':'image/avif','.woff2':'font/woff2','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
  const pathname=new URL(req.url,'http://127.0.0.1').pathname;
  const path=resolve(root,'.'+pathname);
  if(!path.startsWith(root+sep)||!existsSync(path)){res.writeHead(404).end();return;}
  res.setHeader('Content-Type',mime[extname(path)]||'application/octet-stream');
  res.end(readFileSync(path));
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const url='http://127.0.0.1:'+server.address().port+'/lab/studio.html?tool=image';
const browser=await chromium.launch({headless:true});
async function openViewport(width,height,engine=browser){
  const context=await engine.newContext({
    viewport:{width,height},isMobile:width<=680,hasTouch:width<=680,
    reducedMotion:'reduce'
  });
  const page=await context.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route(/\/lab\/[^/]+\.js(?:\?.*)?$/,route=>{
    const pathname=new URL(route.request().url()).pathname;
    // The production guest module imports this named sign-in function.
    // Supply only the auth export in this isolated, unsigned browser.
    if(pathname.endsWith('/auth-google.js'))
      return route.fulfill({status:200,contentType:'text/javascript',
        body:'export function openLabSignIn() {}'});
    // Keep the complete Inspiration import graph real. Mocking even one
    // named scene export prevents the carousel and its click handlers loading.
    if(pathname.endsWith('/studio-guest-image.js')||
       (pathname.startsWith('/lab/inspiration-')&&pathname.endsWith('.js'))||
       pathname.endsWith('/studio-mobile-entry.js')||
       pathname.endsWith('/image-editorial-deck.js')||
       pathname.endsWith('/mobile-composer-polish.js'))return route.continue();
    return route.fulfill({status:200,contentType:'text/javascript',body:''});
  });
  await page.route('https://**/*',route=>route.abort());
  await page.goto(url,{waitUntil:'load'});
  await page.evaluate(()=>{
    document.body.classList.remove('lab-booting');
    document.body.classList.add('lab-ready');
    document.documentElement.classList.remove('pv-studio-boot-lock','pv-studio-route-pending');
    document.getElementById('lab-boot').style.display='none';
    document.getElementById('gate').hidden=false;
    document.getElementById('app').hidden=true;
  });
  await page.locator('[data-guest-mood="90s-cinema"]').waitFor({state:'visible'});
  // A visible photo alone is insufficient. The public module must have
  // actually attached its click handler and filled the editable prompt.
  await page.waitForFunction(()=>!!window.__pvLabGuestFiles, null,{timeout:5000});
  assert.deepEqual(errors,[],'No script/bootstrap errors before mobile interaction');
  return {page,context,errors};
}
async function verifyFilterStability(){
  const desktop=await chromium.launch({headless:true,ignoreDefaultArgs:['--hide-scrollbars']});
  try{
    const {page}=await openViewport(1920,1080,desktop);
    await page.locator('#gate .pv-inspiration-view-all').click();
    const dialog=page.locator('dialog.pv-inspiration-catalog');
    for(const category of ['Future','Film & Analog']){
      await dialog.getByRole('button',{name:category,exact:true}).click();
      const widths=await dialog.evaluate(async el=>{
        const grid=el.querySelector('.pv-inspiration-catalog-grid');
        const nextFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
        // Size the dialog just above the height of this masonry with a classic
        // scrollbar. Without a reserved gutter the wider layout then overflows.
        el.style.overflowY='scroll';
        await nextFrame();await nextFrame();
        if(el.offsetWidth-el.clientWidth-2*el.clientLeft<=0)
          throw new Error('The regression requires a visible classic scrollbar');
        const content=el.querySelector('.pv-inspiration-catalog-scroll').getBoundingClientRect();
        el.style.height=Math.ceil(content.bottom-el.getBoundingClientRect().top+el.clientTop+1)+'px';
        el.style.removeProperty('overflow-y');
        await nextFrame();await nextFrame();
        const samples=[];
        for(let i=0;i<16;i++){
          await nextFrame();
          samples.push(grid.clientWidth);
        }
        el.style.removeProperty('height');
        return samples;
      });
      assert.equal(new Set(widths).size,1,category+' gallery width oscillated: '+widths);
    }
  }finally{await desktop.close();}
}
async function verifyEditorialCatalog(){
  const {page,context,errors}=await openViewport(1536,1024);
  const dialog=page.locator('dialog.pv-inspiration-catalog');
  const explore=page.locator('#gate .pv-inspiration-view-all');
  const cards=dialog.locator('[data-explore-id]');
  const requests=[];
  page.on('request',req=>requests.push(req.url()));
  const rail=()=>page.locator('#pv-guest-cards > button').evaluateAll(nodes=>nodes.map(b=>b.textContent));
  const before=await rail();
  await explore.focus();
  await page.keyboard.press('Enter');
  try{
    for(const [width,height,columns] of [[1536,1024,5],[1280,800,4],[820,900,3],[390,844,2],[320,568,2]]){
      await page.setViewportSize({width,height});
      await page.waitForFunction(count=>{
        const cards=[...document.querySelectorAll('[data-explore-id]')];
        return new Set(cards.map(n=>Math.round(n.getBoundingClientRect().left))).size===count;
      },columns);
      const positions=await cards.evaluateAll(nodes=>nodes.map(n=>{
        const {left,top,width,height}=n.getBoundingClientRect();
        return {id:n.dataset.exploreId,left,top,width,height};
      }));
      assert.deepEqual(positions.slice(0,3).map(p=>p.id),['dream-blur','hong-kong-nights','fashion-editorial']);
      for(const [i,card] of positions.entries()){
        assert.ok(!i||card.top>=positions[i-1].top-.1,'Visual order matches Tab order');
        assert.ok(card.width>100&&card.height>75&&card.left>=0&&card.left+card.width<=width,'Card stays visible');
        const above=positions.slice(0,i).filter(p=>Math.abs(p.left-card.left)<1).at(-1);
        if(above){
          const gap=card.top-above.top-above.height;
          assert.ok(gap>=9.8&&gap<=12.2,'Masonry column keeps its gutter');
        }
      }
      const visibleReady=()=>[...document.querySelectorAll('[data-explore-id]')].every(b=>{
        const box=b.getBoundingClientRect();const photo=b.querySelector('img');
        return box.top>=innerHeight||box.bottom<=0||photo.complete&&photo.naturalWidth>0;
      });
      await page.waitForFunction(visibleReady);
      assert.ok(await cards.last().locator('img').evaluate(i=>!i.hasAttribute('src')),'Below-fold tail is deferred');
      assert.equal(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
      if(process.env.PV_EXPLORE_SCREENSHOTS&&(width===1536||width===390)){
        await page.evaluate(async ()=>{
          const visible=[...document.querySelectorAll('[data-explore-id] > img:first-child')].filter(i=>i.getBoundingClientRect().top<innerHeight);
          await Promise.all(visible.map(i=>i.decode()));
          await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
        });
        await page.screenshot({animations:'disabled',path:resolve(process.env.PV_EXPLORE_SCREENSHOTS,width===1536?'Explore-Desktop.png':'Explore-Mobile.png')});
      }
    }
    await page.setViewportSize({width:1536,height:1024});
    await dialog.getByRole('button',{name:'Atmospheres',exact:true}).click();
    assert.deepEqual(await cards.evaluateAll(ns=>ns.map(n=>n.dataset.exploreId)),['dream-blur','frutiger-aero','dreamcore','sumi-ink','fallen-angel']);
    await dialog.getByRole('button',{name:'All',exact:true}).click();
    assert.equal(await dialog.evaluate(d=>d.scrollTop),0);
    const green=dialog.locator('[data-explore-id="hong-kong-nights"]');
    await green.focus();
    await page.keyboard.press('Enter');
    assert.match(await page.locator('#pv-guest-prompt').inputValue(),/rain-covered window/);
    assert.equal(MOODS.length,18);
    for(const width of [1536,390]){
      await page.setViewportSize({width,height:900});
      for(const {id} of MOODS){
        await explore.click();
        await page.mouse.move(0,0);
        const card=dialog.locator('[data-explore-id="'+id+'"]');
        await card.scrollIntoViewIfNeeded();
        await card.focus();
        await page.waitForFunction(id=>{
          const image=document.querySelector('[data-explore-id="'+id+'"] > img:first-child');
          return image?.complete&&image.naturalWidth>0;
        },id);
        const cover=await card.locator('img:first-child').getAttribute('src');
        const concept=EXPLORE_MOOD_CARDS.find(item=>item.id===id)||INSPIRATION_SCENES.find(item=>item.id===id);
        const shots=MOOD_INSPIRATION_SHOTS[id]||(concept.examples||[concept]);
        const expected=shots.find(shot=>explorePhotoPreview(shot.cover)===cover);
        assert.ok(expected,'The visible photograph belongs to '+id);
        await page.keyboard.press('Enter');
        const draft=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('pv-lab-guest-image-draft-v1')));
        assert.equal(draft.mood,id);
        assert.equal(draft.catalogMood,true);
        assert.equal(draft.sceneCover,null);
        assert.equal(draft.prompt,expected.prompt,'The selected photograph supplies its own prompt');
        assert.equal(draft.prompt,await page.locator('#pv-guest-prompt').inputValue());
        assert.equal(await dialog.isVisible(),false);
        assert.equal(await page.locator('#pv-guest-prompt').evaluate(el=>document.activeElement===el),false);
      }
    }
    await page.setViewportSize({width:1536,height:1024});
    await explore.click();
    const dreamcore=dialog.locator('[data-explore-id="dreamcore"]');
    await dreamcore.hover();
    const pool=dreamcore.locator('img.pv-inspiration-hover-shot.is-ready');
    await pool.waitFor();
    await page.waitForFunction(()=>Number(getComputedStyle(document.querySelector('[data-explore-id="dreamcore"] .pv-inspiration-hover-shot')).opacity)>.5);
    assert.deepEqual(await pool.evaluate(image=>[image.naturalWidth,image.naturalHeight]),[648,1080]);
    await dreamcore.click();
    const poolDraft=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('pv-lab-guest-image-draft-v1')));
    assert.equal(poolDraft.mood,'dreamcore');
    assert.equal(poolDraft.sceneCover,null);
    assert.equal(poolDraft.prompt,MOOD_INSPIRATION_SHOTS.dreamcore.find(shot=>shot.cover.endsWith('dreamcore-pool-card-20261122.webp')).prompt);
    await explore.click();
    const desert=dialog.locator('[data-explore-id="desert-sculptures"]');
    await desert.hover();
    await desert.locator('img.pv-inspiration-hover-shot.is-ready').waitFor();
    await desert.click();
    const draft=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('pv-lab-guest-image-draft-v1')));
    assert.match(draft.sceneCover,/20-sculpture-desert-editorial\.webp$/);
    assert.equal(draft.sceneId,'desert-sculptures');
    assert.ok(draft.prompt.includes('folded steel'));
    await explore.click();
    await dialog.evaluate(el=>{el.scrollTop=el.scrollHeight;});
    for(const name of ['Close Inspiration gallery','Film & Analog']){
      assert.ok((await dialog.getByRole('button',{name,exact:true}).boundingBox()).y<150);
    }
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>document.activeElement?.classList.contains('pv-inspiration-view-all'));
    assert.deepEqual(await rail(),before);
    assert.deepEqual(errors,[]);
    assert.ok(!requests.some(url=>url.includes('/api/jobs')));
    console.log('EDITORIAL_CATALOG_OK: 5/4/3/2 columns, layout, lazy photos, filters, keyboard, selected Mood and hover Scene');
  }finally{await context.close();}
}
try{
  if(process.argv.includes('--editorial-catalog-only')){
    await verifyFilterStability();
    await verifyEditorialCatalog();
  }
  else{
  mkdirSync('test-results',{recursive:true});
  // Run the exact reported no-keyboard catalog selection *before* older
  // unrelated public/signed-in deck parity tests, which can fail independently.
  for(const [phoneWidth,phoneHeight] of [[390,600],[390,844]]){
    const selected=await openViewport(phoneWidth,phoneHeight);
    try{
      const applied=await selected.page.evaluate(()=>{
        const scene={
          id:'berlin-club',
          prompt:'Two adult clubgoers leave an underground Berlin basement party at 6 AM, wet hair, black coats, chipped concrete and documentary 35mm film grain at dawn.'
        };
        window.dispatchEvent(new CustomEvent('pv-inspiration-concept',{detail:scene}));
        return scene.applied===true;
      });
      assert.equal(applied,true,'New catalog Inspiration prompt must be applied');
      await selected.page.waitForFunction(()=>document.getElementById('pv-guest-composer').classList.contains('pv-deck-expanded'));
      const actual=await selected.page.evaluate(()=>{
        const card=document.querySelector('#pv-guest-cards .pv-guest-card').getBoundingClientRect();
        const deck=document.getElementById('pv-guest-composer').getBoundingClientRect();
        const header=document.getElementById('studio-header').getBoundingClientRect();
        return {cardBottom:card.bottom,deckTop:deck.top,headerBottom:header.bottom,
          active:document.activeElement?.id,scrollY:window.scrollY,
          lift:document.querySelector('#gate .pv-guest-content').classList.contains('pv-phone-inspiration-lift')};
      });
      assert.notEqual(actual.active,'pv-guest-prompt','Concept selection does not open the keyboard');
      assert.equal(actual.scrollY,0,'Concept selection does not scroll the page behind the dock');
      assert.equal(actual.lift,true,'Card clearance is recomputed for a catalog concept');
      assert.ok(actual.cardBottom<=actual.deckTop+2,
        'Expanded no-keyboard Inspiration cards clear fixed dock on '+phoneWidth+'x'+phoneHeight+': '+JSON.stringify(actual));
      assert.deepEqual(selected.errors,[]);
      console.log('MOBILE_INSPIRATION_SELECTION_CLEAR=1 '+phoneWidth+'x'+phoneHeight+' '+JSON.stringify(actual));
    }finally{await selected.context.close();}
  }
  // Real touch taps, modal inner-scroll and prompt handoff, not just a
  // synthetic custom event. Keep both original and catalog scene coverage.
  {
    const {page,context,errors}=await openViewport(390,844);
    try{
      const track=page.locator('#pv-guest-cards');
      const mode=await track.evaluate(el=>({
        display:getComputedStyle(el).display,
        width:el.clientWidth,
        first:el.querySelector('button').getBoundingClientRect().width,
        gap:parseFloat(getComputedStyle(el).columnGap)
      }));
      assert.equal(mode.display,'flex','iOS Image gallery must use stable native flex');
      assert.ok(Math.abs(mode.first*2+mode.gap-mode.width)<3,
        'Exactly two card widths fit the touch rail: '+JSON.stringify(mode));
      await page.locator('#pv-guest-cards > [data-guest-mood="dream-blur"]').tap();
      assert.ok((await page.locator('#pv-guest-prompt').inputValue()).length>70,
        'A real touch tap on a featured Mood writes the prompt');
      await page.locator('#gate .pv-inspiration-view-all').tap();
      const dlg=page.locator('dialog.pv-inspiration-catalog');
      assert.equal(await dlg.isVisible(),true);
      assert.equal(await dlg.locator('.pv-inspiration-catalog-card').count(),31);
      const bottom=await dlg.evaluate(el=>{
        el.scrollTop=el.scrollHeight;
        const last=el.querySelector('.pv-inspiration-catalog-card:last-child').getBoundingClientRect();
        const frame=el.getBoundingClientRect();
        return {lastBottom:last.bottom,frameBottom:frame.bottom,scrollTop:el.scrollTop};
      });
      assert.ok(bottom.scrollTop>0&&bottom.lastBottom<=bottom.frameBottom+3,
        'Catalog scrolls to its last selectable card: '+JSON.stringify(bottom));
      await dlg.locator('.pv-inspiration-catalog-card:last-child').tap();
      assert.equal(await dlg.isVisible(),false,'Selected catalog concept closes its modal');
      assert.ok((await page.locator('#pv-guest-prompt').inputValue()).length>110,
        'Catalog touch selection writes its editable prompt');
      await page.locator('#gate .pv-inspiration-view-all').tap();
      await page.locator('.pv-inspiration-catalog-card[aria-label="Select Chrome Couture"]').tap();
      assert.equal(await dlg.isVisible(),false,'Original catalog Mood applies and closes');
      assert.ok((await page.locator('#pv-guest-prompt').inputValue()).length>110,
        'Original Mood from Explore all writes its editable prompt');
      await page.locator('#gate .pv-inspiration-view-all').tap();
      await dlg.getByRole('button',{name:'Fashion',exact:true}).tap();
      assert.equal(await dlg.evaluate(el=>el.scrollTop),0,'Category change resets actual scroll surface');
      await dlg.evaluate(el=>{el.scrollTop=el.scrollHeight;});
      await dlg.getByRole('button',{name:'Close Inspiration gallery'}).tap();
      assert.equal(await dlg.isVisible(),false,'Close stays usable after scrolling');
      const beforeWake=await page.locator('#pv-guest-prompt').inputValue();
      await page.locator('#gate .pv-inspiration-view-all').tap();
      await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true})));
      assert.equal(await dlg.isVisible(),false,'Page suspension releases native modal');
      await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})));
      assert.equal(await page.locator('#pv-guest-prompt').inputValue(),beforeWake,'Resume preserves the deck draft');
      await page.locator('#gate .pv-inspiration-view-all').tap();
      assert.equal(await dlg.isVisible(),true,'Catalog can open again after resume');
      await dlg.getByRole('button',{name:'Close Inspiration gallery'}).tap();
      assert.deepEqual(errors,[],'No browser script errors in Inspiration touch path');
      console.log('MOBILE_INSPIRATION_TOUCH_CATALOG=1');
    }finally{await context.close();}
  }
  for(const [width,height] of [[320,740],[390,844],[430,932],[390,600]]){
    const {page,context,errors}=await openViewport(width,height);
    try{
      const metrics=()=>page.evaluate(()=>{
        const rect=id=>{const e=document.getElementById(id),r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom,font:parseFloat(getComputedStyle(e).fontSize)}};
        return {deck:rect('pv-guest-composer'),prompt:rect('pv-guest-prompt'),generate:rect('pv-guest-generate'),
          tools:['pv-guest-add','pv-guest-library','pv-guest-model','pv-guest-moods','pv-guest-mobile-more'].map(rect),
          doc:document.documentElement.scrollWidth,viewport:innerWidth};
      });
      const before=await metrics();
      assert.equal(before.prompt.font,16,'Public phone prompt prevents undersized-input focus zoom');
      assert.ok(before.deck.x>=0&&before.deck.right<=width&&before.deck.bottom<=height,'Entire dock fits the phone');
      assert.ok(before.doc<=width+1,'No horizontal page overflow');
      await page.waitForFunction(()=>document.getElementById('studio-header')?.classList.contains('pv-mobile-entry-condensed'));
      const resting=await page.evaluate(()=>{
        const card=document.querySelector('#pv-guest-cards .pv-guest-card').getBoundingClientRect();
        const deck=document.getElementById('pv-guest-composer').getBoundingClientRect();
        const header=document.getElementById('studio-header').getBoundingClientRect();
        return {rootOverflow:getComputedStyle(document.documentElement).overflowY,
          bodyOverflow:getComputedStyle(document.body).overflowY,
          scrollHeight:document.documentElement.scrollHeight,viewport:innerHeight,
          scrollY:window.scrollY,cardBottom:card.bottom,deckTop:deck.top,
          headerHeight:header.height};
      });
      assert.equal(resting.rootOverflow,'hidden','Guest Image must not scroll into an empty page: '+JSON.stringify(resting));
      assert.equal(resting.bodyOverflow,'hidden','Body must not rubber-band: '+JSON.stringify(resting));
      assert.ok(resting.scrollHeight<=height+4,'Resting guest Image fits the phone viewport: '+JSON.stringify(resting));
      assert.ok(resting.cardBottom<resting.deckTop-3,'Mood photographs clear the fixed deck: '+JSON.stringify(resting));
      const idleCards=await page.evaluate(()=>{
        const card=document.querySelector('#pv-guest-cards .pv-guest-card').getBoundingClientRect();
        const title=document.querySelector('#gate h1').getBoundingClientRect();
        const shelf=document.querySelector('#gate .pv-guest-carousel');
        return {height:card.height,top:card.top,titleGap:card.top-title.bottom,
          margin:parseFloat(getComputedStyle(shelf).marginTop)};
      });
      if(height>=690){
        assert.ok(idleCards.margin>=20,'Restore the original positive mobile Inspiration margin from Image 2');
        assert.ok(idleCards.titleGap>=34,'Original title-to-photo breathing room is preserved: '+JSON.stringify(idleCards));
      }
      assert.ok(resting.headerHeight>=76&&resting.headerHeight<=80,'Guest masthead stays stable: '+JSON.stringify(resting));
      await page.mouse.wheel(0,950);
      assert.equal(await page.evaluate(()=>window.scrollY),0,'A swipe cannot reveal blank space');
      for(const tool of before.tools){
        assert.ok(Math.abs(tool.y-before.tools[0].y)<2,'All five primary controls share one row: '+JSON.stringify(before));
        assert.ok(tool.width>0&&tool.right<=before.deck.right,'Every primary tool is visible');
      }
      assert.equal(await page.locator('#pv-guest-ratio').isVisible(),false,'Secondary controls start collapsed');
      await page.locator('#pv-guest-mobile-more').click();
      assert.equal(await page.locator('#pv-guest-mobile-more').getAttribute('aria-expanded'),'true');
      assert.notEqual(await page.evaluate(()=>getComputedStyle(document.documentElement).overflowY),'hidden',
        'Options must unlock scrolling when the controls expand');
      for(const id of ['pv-guest-ratio','pv-guest-resolution','pv-guest-count'])
        assert.equal(await page.locator('#'+id).isVisible(),true,'Disclosure reveals '+id);
      await page.locator('#pv-guest-mobile-more').click();
      assert.equal(await page.locator('#pv-guest-count').isVisible(),false);
      const field=page.locator('#pv-guest-prompt');
      await field.fill('Photographic detail and natural texture. '.repeat(100));
      assert.notEqual(await page.evaluate(()=>getComputedStyle(document.documentElement).overflowY),'hidden',
        'Text focus must allow keyboard-safe scrolling');
      let long=await metrics();
      if(height>=690){
        const expandedCards=await page.evaluate(()=>{
          const card=document.querySelector('#pv-guest-cards .pv-guest-card').getBoundingClientRect();
          const title=document.querySelector('#gate h1').getBoundingClientRect();
          const shelf=document.querySelector('#gate .pv-guest-carousel');
          return {height:card.height,top:card.top,titleGap:card.top-title.bottom,
            margin:parseFloat(getComputedStyle(shelf).marginTop)};
        });
        assert.ok(expandedCards.height>=185&&expandedCards.height<=265,
          'Selected Mood photos use the largest portrait height that fits the locked page: '+JSON.stringify(expandedCards));
        assert.ok(expandedCards.height>=idleCards.height-2,
          'Selected Mood must not shrink photos: '+JSON.stringify({idleCards,expandedCards}));
        assert.ok(expandedCards.titleGap>=18,
          'Photo must clear Start with a feeling: '+JSON.stringify(expandedCards));
        assert.ok(expandedCards.margin>=7&&expandedCards.margin<=10,
          'Selected Mood retains the approved restrained photo spacing');
      }
      assert.ok(long.prompt.height>=100&&long.prompt.height<=133,'Long public prompt stays bounded');
      // Expanded Inspiration must make room for the fixed Generate deck,
      // including small iOS in-app browser viewports.
      const guestClearance=await page.evaluate(()=>{
        const card=document.querySelector('#pv-guest-cards .pv-guest-card').getBoundingClientRect();
        const dock=document.getElementById('pv-guest-composer').getBoundingClientRect();
        const title=document.getElementById('pv-guest-title').getBoundingClientRect();
        const header=document.getElementById('studio-header').getBoundingClientRect();
        return {cardBottom:card.bottom,deckTop:dock.top,titleTop:title.top,headerBottom:header.bottom,
          lifted:document.querySelector('#gate .pv-guest-content').classList.contains('pv-phone-inspiration-lift')};
      });
      assert.equal(guestClearance.lifted,true,'Expanded public Inspiration computes a safe top lift');
      // A focused textarea permits keyboard-safe document scrolling.
      // If the browser has shifted the fixed dock to within 170px of the
      // header, full photographs physically cannot fit; test the no-keyboard
      // card-selection state below instead of demanding impossible geometry.
      if(guestClearance.deckTop-guestClearance.headerBottom>=170)
        assert.ok(guestClearance.cardBottom<=guestClearance.deckTop-8,
          'Public Inspiration clears the fixed dock where the viewport allows it: '+JSON.stringify(guestClearance));
      assert.ok(long.generate.bottom<=height&&long.doc<=width+1,'Long prompt does not clip Generate or widen the page');
      const stateBeforeScroll=await page.evaluate(()=>{
        const deck=document.getElementById('pv-guest-composer');
        const generate=document.getElementById('pv-guest-generate');
        return {position:getComputedStyle(deck).position,
          deck:deck.getBoundingClientRect().toJSON(),
          generate:generate.getBoundingClientRect().toJSON()};
      });
      assert.equal(stateBeforeScroll.position,'fixed','Expanded guest composer is viewport-fixed, never document-relative');
      assert.ok(stateBeforeScroll.generate.bottom<=height,
        'Generate stays inside mobile viewport even with a long prompt');
      await field.evaluate(el=>el.blur());
      await page.mouse.wheel(0,750);
      const afterWheel=await page.evaluate(()=>{
        const deck=document.getElementById('pv-guest-composer');
        const generate=document.getElementById('pv-guest-generate');
        return {scrollY:window.scrollY,bodyOverflow:getComputedStyle(document.body).overflowY,
          deck:deck.getBoundingClientRect().toJSON(),
          generate:generate.getBoundingClientRect().toJSON()};
      });
      assert.equal(afterWheel.scrollY,0,'Page remains locked instead of scrolling the composer off-screen');
      assert.equal(afterWheel.bodyOverflow,'hidden','Body remains locked after input focus ends');
      assert.ok(Math.abs(afterWheel.deck.top-stateBeforeScroll.deck.top)<2,
        'Composer does not drift when scrolling');
      assert.ok(Math.abs(afterWheel.generate.bottom-stateBeforeScroll.generate.bottom)<2,
        'Generate must remain fixed and tappable after scrolling');
      await field.press('Tab');
      assert.equal((await metrics()).prompt.font,16,'Blur preserves safe text size');
      await field.fill('');await field.press('Tab');
      assert.ok(Math.abs((await metrics()).deck.height-before.deck.height)<2,'Clearing restores compact geometry');
      await page.screenshot({path:`test-results/mobile-image-guest-${width}-${height}.png`});
      if(width===390&&height===600){
        // The lock belongs to Image only. The public tool switch keeps its
        // existing route and must restore scrolling and normal header spacing.
        await page.locator('#tool-video').click();
        await page.waitForFunction(()=>document.getElementById('gate').dataset.guestTool==='video'&&
          !document.getElementById('studio-header').classList.contains('pv-mobile-entry-condensed'));
        assert.notEqual(await page.evaluate(()=>getComputedStyle(document.documentElement).overflowY),'hidden',
          'Video does not inherit the guest Image scroll lock');
        await page.locator('#tool-image').click();
        await page.waitForFunction(()=>document.getElementById('gate').dataset.guestTool==='image'&&
          document.getElementById('studio-header').classList.contains('pv-mobile-entry-condensed'));
        await page.evaluate(()=>document.activeElement?.blur?.());
        assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).overflowY),'hidden',
          'Image restores its stationary entrance after returning from Video');
      }
      // Use the real authenticated shell/styles without a real account or API.
      await page.evaluate(()=>{
        document.getElementById('gate').hidden=true;
        const app=document.getElementById('app');app.hidden=false;app.classList.add('image-studio-active');
        document.getElementById('image-studio').hidden=false;
        document.getElementById('image-composer').hidden=false;
        document.getElementById('image-composer').classList.add('is-seedream');
        document.getElementById('image-composer-references').hidden=true;
      });
      assert.equal(await page.locator('#image-composer-prompt').evaluate(e=>parseFloat(getComputedStyle(e).fontSize)),16,'Authenticated phone prompt also avoids undersized text');
      assert.equal(await page.locator('#image-composer-mobile-more').isVisible(),true);
      const signed=await page.evaluate(()=>{
        const rect=id=>{const r=document.getElementById(id).getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}};
        return {deck:rect('image-composer'),tools:['image-composer-add','scene-image-open','image-composer-model','image-composer-moods','image-composer-mobile-more'].map(rect)};
      });
      assert.ok(Math.abs(signed.deck.height-before.deck.height)<=5,'Public and signed compact decks share their height');
      assert.equal(signed.deck.width,before.deck.width,'Public and signed dock widths match');
      for(let i=0;i<signed.tools.length;i++){
        assert.ok(Math.abs(signed.tools[i].y-signed.tools[0].y)<2,'Signed primary controls also stay on one row');
        assert.ok(Math.abs(signed.tools[i].width-before.tools[i].width)<=2,'Public and signed primary tool widths match: '+JSON.stringify({width,i,signed:signed.tools,guest:before.tools}));
      }
      const signedMore=page.locator('#image-composer-mobile-more');
      await signedMore.click();
      assert.equal(await signedMore.getAttribute('aria-expanded'),'true','Extra options still open');
      assert.equal(await page.locator('#image-composer-edit-area').isVisible(),false,
        'The duplicate Retouch action is hidden only in the phone Image deck');
      const expandedOptions=await page.evaluate(()=>{
        const box=id=>document.getElementById(id).getBoundingClientRect();
        return {model:box('image-composer-model'),more:box('image-composer-mobile-more'),
          ratio:box('image-composer-ratio'),viewport:document.documentElement.scrollWidth};
      });
      assert.ok(expandedOptions.more.top>=expandedOptions.model.bottom-2,
        'More moves into the second options row after opening: '+JSON.stringify(expandedOptions));
      assert.ok(Math.abs(expandedOptions.more.top-expandedOptions.ratio.top)<7,
        'More occupies the space vacated by Retouch beside the ratio: '+JSON.stringify(expandedOptions));
      assert.ok(expandedOptions.viewport<=width+1,'Expanded Image settings do not overflow the phone');
      await signedMore.click();
      assert.equal(await signedMore.getAttribute('aria-expanded'),'false','More can still close');
      // Real signed-in welcome layout uses the same original photograph spacing.
      // Expand the genuine textarea through input, without a generated job.
      await page.evaluate(()=>{
        document.getElementById('image-gallery-empty').hidden=false;
        document.getElementById('lab-welcome-start').hidden=false;
      });
      const signedCards=()=>page.evaluate(()=>{
        const card=document.querySelector('#lab-welcome-presets .lab-welcome-preset').getBoundingClientRect();
        const title=document.getElementById('lab-welcome-title').getBoundingClientRect();
        const shelf=document.querySelector('#lab-welcome-start .lab-welcome-carousel');
        return {height:card.height,titleGap:card.top-title.bottom,
          margin:parseFloat(getComputedStyle(shelf).marginTop)};
      });
      const signedRest=await signedCards();
      assert.ok(signedRest.margin>=12,'Signed-in iPhone Inspiration keeps the original positive card spacing');
      await page.locator('#image-composer-prompt').fill('Analog atmosphere. '.repeat(60));
      await page.waitForFunction(()=>document.getElementById('image-composer').classList.contains('pv-deck-expanded'));
      const signedExpanded=await signedCards();
      assert.ok(Math.abs(signedExpanded.height-signedRest.height)<1,
        'Signed-in Image photos remain full size when the prompt expands');
      assert.ok(signedExpanded.titleGap>=12&&signedExpanded.titleGap<=signedRest.titleGap+2,
        'Signed-in Image photos keep enough title clearance while moving toward the prompt dock: '+JSON.stringify({signedRest,signedExpanded}));
      const signedClearance=await page.evaluate(()=>{
        const card=document.querySelector('#lab-welcome-presets .lab-welcome-preset').getBoundingClientRect();
        const dock=document.getElementById('image-composer').getBoundingClientRect();
        return {cardBottom:card.bottom,deckTop:dock.top,
          lifted:document.getElementById('lab-welcome-start').classList.contains('pv-phone-inspiration-lift')};
      });
      assert.equal(signedClearance.lifted,true,'Expanded signed-in Inspiration computes a safe top lift');
      if(signedClearance.deckTop>=240)
        assert.ok(signedClearance.cardBottom<=signedClearance.deckTop-8,
          'Signed-in Inspiration clears the dock where focused editing leaves space: '+JSON.stringify(signedClearance));
      await page.screenshot({path:`test-results/mobile-image-signed-${width}-${height}.png`});
      assert.deepEqual(errors,[]);
      console.log('PASS compact guest Image, disclosure, bounded text, blur/clear and signed font at '+width+'x'+height);
    }finally{await context.close();}
  }
  let {page,context,errors}=await openViewport(390,844);
  try{
    assert.equal(await page.locator('.pv-guest-card').count(),14,'Eight original cards plus six featured Inspiration scenes');
    const motion=await page.locator('#pv-guest-cards').evaluate(track=>({
     snap:getComputedStyle(track).scrollSnapType,behavior:getComputedStyle(track).scrollBehavior,
     scrollable:track.scrollWidth>track.clientWidth
    }));
    assert.deepEqual(motion,{snap:'none',behavior:'auto',scrollable:true},
     'Guest phone Inspiration scrolls freely while all cards remain accessible');
    const height=await page.locator('.pv-guest-card').first().evaluate(e=>e.getBoundingClientRect().height);
    assert.ok(height>185&&height<216,'390px phone keeps the cards about 15% shorter: '+height);
    const forward=page.locator('#gate .inspiration-nav-next');
    await forward.waitFor({state:'visible'});
    await forward.click();
    await page.waitForFunction(()=>document.getElementById('pv-guest-cards').scrollLeft>30);
    await page.locator('#gate .inspiration-nav-prev').click();
    await page.waitForFunction(()=>document.getElementById('pv-guest-cards').scrollLeft<5);
    await page.locator('[data-guest-mood="90s-cinema"]').click();
    assert.match(await page.locator('#pv-guest-prompt').inputValue(),/vinyl records/);
    assert.equal(await page.locator('[data-guest-mood="90s-cinema"]').getAttribute('aria-pressed'),'true');
    assert.notEqual(await page.evaluate(()=>document.activeElement?.id),'pv-guest-prompt',
      'Mood selection must not focus the textarea or open the software keyboard');
    assert.equal(await page.locator('#pv-guest-composer').evaluate(el=>el.classList.contains('pv-deck-expanded')),true,
      'On phones the selected Mood displays its multi-line prompt without keyboard focus');
    assert.ok(await page.locator('#pv-guest-prompt').evaluate(el=>el.getBoundingClientRect().height)>=99,
      'The loaded prompt should be readable on mobile');
    // The current shorter entrance can already fit the expanded composer.
    // Require the actual outcome, whether scrollIntoView needs to scroll or not.
    await page.waitForFunction(()=>{
      const composer=document.getElementById('pv-guest-composer').getBoundingClientRect();
      const header=document.getElementById('studio-header').getBoundingClientRect();
      return composer.top>=header.bottom-2&&composer.bottom<=innerHeight+2;
    },null,{timeout:4000});
    await page.waitForFunction(()=>document.getElementById('studio-header').classList.contains('pv-mobile-entry-condensed'),null,{timeout:3000});
    const state=await page.evaluate(()=>{
      const composer=document.getElementById('pv-guest-composer').getBoundingClientRect();
      const header=document.getElementById('studio-header').getBoundingClientRect();
      const generate=document.getElementById('pv-guest-generate').getBoundingClientRect();
      return {scrollY,composerTop:composer.top,generateBottom:generate.bottom,headerHeight:header.height,
        viewportHeight:innerHeight,documentWidth:document.documentElement.scrollWidth,
        focusedId:document.activeElement?.id};
    });
    assert.equal(state.scrollY,0,'Selecting an Inspiration card must not move the document behind the fixed dock');
    assert.ok(state.composerTop>=state.headerHeight-2&&state.generateBottom<=state.viewportHeight+2,
      'Selection brings the prompt into view below the compact header: '+JSON.stringify(state));
    assert.ok(state.generateBottom<=state.viewportHeight+2,
      'Generate must also be visible after selecting a Mood: '+JSON.stringify(state));
    const lockedMood=await page.evaluate(()=>{
      const deck=document.getElementById('pv-guest-composer');
      const card=document.querySelector('#pv-guest-cards .pv-guest-card').getBoundingClientRect();
      const d=deck.getBoundingClientRect(),g=document.getElementById('pv-guest-generate').getBoundingClientRect();
      return {position:getComputedStyle(deck).position,cardBottom:card.bottom,
        deckTop:d.top,deckBottom:d.bottom,generateBottom:g.bottom,
        rootOverflow:getComputedStyle(document.documentElement).overflowY};
    });
    assert.equal(lockedMood.position,'fixed','Selecting a Mood never changes the fixed composer layout');
    assert.ok(lockedMood.cardBottom<=lockedMood.deckTop+2,
      'Full photos must not be covered by the fixed prompt deck: '+JSON.stringify(lockedMood));
    assert.equal(lockedMood.rootOverflow,'hidden','Image canvas is viewport locked after Mood selection');
    assert.ok(lockedMood.generateBottom<=state.viewportHeight+2,'Generate remains visible within the viewport, not compared to card height: '+JSON.stringify(lockedMood));
    // A new View all concept writes the prompt without focusing iOS' keyboard.
    // This is the actual reported regression: cards were clipped after selection.
    const sceneAccepted=await page.evaluate(()=>{
      const scene={id:'berlin-club',prompt:'Two adult clubgoers leave a Berlin basement party in 35mm at dawn, with authentic film grain, dark coats, morning light and the city behind them.'};
      window.dispatchEvent(new CustomEvent('pv-inspiration-concept',{detail:scene}));
      return scene.applied===true;
    });
    assert.equal(sceneAccepted,true,'The extended Inspiration catalog loads into the public Image prompt');
    assert.match(await page.locator('#pv-guest-prompt').inputValue(),/Berlin basement party/);
    assert.notEqual(await page.evaluate(()=>document.activeElement?.id),'pv-guest-prompt',
      'Catalog selection must not open the iPhone keyboard');
    const sceneGeometry=await page.evaluate(()=>{
      const card=document.querySelector('#pv-guest-cards .pv-guest-card').getBoundingClientRect();
      const dock=document.getElementById('pv-guest-composer').getBoundingClientRect();
      return {cardBottom:card.bottom,deckTop:dock.top};
    });
    assert.ok(sceneGeometry.cardBottom<=sceneGeometry.deckTop+2,
      'Selecting a new catalog scene lifts cards above the fixed Image editor: '+JSON.stringify(sceneGeometry));
    await page.mouse.wheel(0,700);
    assert.equal(await page.evaluate(()=>window.scrollY),0,'Page cannot scroll into an empty lower area');
    assert.ok(state.headerHeight<=80&&state.headerHeight>=76,
      'The compact mobile header retains its existing tool navigation: '+JSON.stringify(state));
    assert.ok(state.documentWidth<=390+1,'Mobile Image entry must not overflow horizontally');
    assert.deepEqual(errors,[],'Guest preview should not throw script errors');
    console.log('MOBILE_GUEST_MOOD_NO_KEYBOARD=1 '+JSON.stringify(state));
  }finally{await context.close();}
  ({page,context,errors}=await openViewport(1440,900));
  try{
    const oldDesktopHeight=await page.locator('.pv-guest-card').first().evaluate(e=>e.getBoundingClientRect().height);
    assert.ok(oldDesktopHeight>=275,'Desktop card geometry remains unchanged');
    await page.keyboard.press('ArrowRight');
    await page.waitForFunction(()=>document.getElementById('pv-guest-cards').scrollLeft>30);
    await page.keyboard.press('ArrowLeft');
    await page.waitForFunction(()=>document.getElementById('pv-guest-cards').scrollLeft<4);
    const guest=page.locator('#pv-guest-composer');
    const field=page.locator('#pv-guest-prompt');
    for(const id of ['tool-image','tool-video','tool-upscale','tool-fashion','tool-explore-moods'])
      assert.equal(await page.locator('#'+id).isVisible(),true,'The original public navigation stays visible: '+id);
    assert.equal(await page.locator('#tool-retouch').isVisible(),false,'Retouch is only in Studios');
    const originalFrame=await guest.boundingBox();
    await page.evaluate(()=>{window.__navSignIns=0;document.getElementById('signin').addEventListener('click',()=>window.__navSignIns++);});
    await page.locator('#tool-video').click();
    assert.equal(new URL(page.url()).searchParams.get('tool'),'video');
    assert.equal(await page.locator('#pv-guest-title').innerText(),'Video Studio');
    assert.equal(await page.locator('#pv-guest-selected-tool').isVisible(),false,
      'The Image-only fixture must never reintroduce the generic gate; full tool decks are covered in lab-public-studio-ui');
    assert.equal(await page.locator('#pv-guest-composer').isVisible(),false,'Video must never reuse the Image deck');
    assert.equal(await page.evaluate(()=>window.__navSignIns),0,'Examining another tool does not force sign in');
    await page.locator('#tool-image').click();
    assert.equal(await page.locator('#pv-guest-title').innerText(),'Start with a feeling.');
    assert.deepEqual(await guest.boundingBox(),originalFrame,'Returning through the original menu preserves the approved Image deck');
    assert.equal(await page.locator('#auth-status').innerText(),'','Remove the default sign-in sentence, retaining the status element for actual errors');

    assert.equal(await guest.evaluate(el=>el.classList.contains('pv-deck-expanded')),false,
      'Signed-out first paint keeps the small approved prompt');
    for(const id of ['pv-guest-library','pv-guest-base','pv-guest-resolution'])
      assert.equal(await page.locator('#'+id).isVisible(),true,'Compact guest keeps its visible tool '+id);
    await field.click();
    assert.equal(await guest.evaluate(el=>el.classList.contains('pv-deck-expanded')),true,
      'Clicking a guest prompt opens the full two-row editor without an inner frame');
    for(const id of ['pv-guest-library','pv-guest-base','pv-guest-resolution'])
      assert.equal(await page.locator('#'+id).isVisible(),true,'Opening the lower portion exposes '+id);
    const emptyFocus=await field.evaluate(el=>{
      const input=getComputedStyle(el),box=el.getBoundingClientRect();
      return {outline:input.outlineStyle,border:input.borderTopWidth,
        shadow:input.boxShadow,height:box.height};
    });
    assert.equal(emptyFocus.outline,'none','Guest caret needs no nested focus rectangle');
    assert.equal(emptyFocus.border,'0px','Guest textarea must not draw an interior border');
    assert.equal(emptyFocus.shadow,'none');
    assert.ok(emptyFocus.height>=50&&emptyFocus.height<=150,
      'Expanded empty input is useful, never an oversized empty inner box: '+JSON.stringify(emptyFocus));
    await field.fill('A quiet portrait in Berlin');
    assert.equal(await guest.evaluate(el=>el.classList.contains('pv-deck-expanded')),true,
      'An edited brief prompt retains the genuine two-row instrument');
    await field.fill('');
    const beforeMoodUrl=page.url();
    await page.locator('#pv-guest-moods').click();
    assert.equal(page.url(),beforeMoodUrl,'Moods must stay on the guest page, not navigate away');
    assert.equal(await page.evaluate(()=>document.activeElement?.dataset.guestMood),'dream-blur',
      'The Moods control should point to the existing Inspiration cards');
    await page.locator('[data-guest-mood="dream-blur"]').click();
    assert.notEqual(await page.evaluate(()=>document.activeElement?.id),'pv-guest-prompt',
      'Picking a guest Mood must not force text focus or the virtual keyboard');
    assert.equal(await guest.evaluate(el=>el.classList.contains('pv-deck-expanded')),true,
      'Real multi-line Mood content opens the matching two-row editor');
    const grid=await page.evaluate(()=>{
      const get=id=>document.getElementById(id).getBoundingClientRect();
      const deck=get('pv-guest-composer'),editor=get('pv-guest-prompt'),
        settings=document.querySelector('.pv-guest-settings').getBoundingClientRect(),
        generate=get('pv-guest-generate');
      return {display:getComputedStyle(document.getElementById('pv-guest-composer')).display,
        height:deck.height,promptRight:editor.right,generateLeft:generate.left,
        settingsTop:settings.top,editorBottom:editor.bottom,settingsRight:settings.right,
        generateBottom:generate.bottom,deckBottom:deck.bottom,
        maxScroll:document.documentElement.scrollWidth-innerWidth};
    });
    assert.equal(grid.display,'grid','The public long prompt uses the real two-row deck layout');
    assert.ok(grid.height>=105&&grid.height<260,
      'Expanded guest deck must fit its prompt, not create an oversized blank box: '+JSON.stringify(grid));
    assert.ok(grid.promptRight<grid.generateLeft&&
      grid.editorBottom<=grid.settingsTop+3&&
      grid.settingsRight<grid.generateLeft&&grid.generateBottom<=grid.deckBottom+2,
      'Guest prompt, toolbar and Generate must occupy real nonoverlapping rows: '+JSON.stringify(grid));
    assert.ok(grid.maxScroll<=3,'Expanded guest dock must not introduce horizontal overflow');
    await field.click();
    await page.keyboard.press('ArrowRight');
    assert.ok(await page.locator('#pv-guest-cards').evaluate(el=>el.scrollLeft)<4,
      'Arrow keys edit guest text without moving the photo carousel');
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'pv-guest-prompt');
    await field.fill('Visual poetry in an everyday street. '.repeat(45));
    assert.equal(await field.evaluate(el=>el.scrollHeight>el.clientHeight),true,
      'Long guest prompts scroll inside the writing area, not an extra nested box');
    await field.fill('');
    assert.equal(await guest.evaluate(el=>el.classList.contains('pv-deck-expanded')),true,
      'Desktop public editor follows the same focused-empty state as the real editor');
    await page.locator('#pv-guest-title').click();
    await page.waitForFunction(()=>!document.getElementById('pv-guest-composer').classList.contains('pv-deck-expanded'));
    await field.fill('A long portrait instruction. '.repeat(12));
    await page.evaluate(()=>{
      const signIn=document.getElementById('signin');
      signIn.disabled=false;
      window.__guestSignInClicks=0;
      signIn.addEventListener('click',()=>window.__guestSignInClicks++);
    });
    const photoInput=page.locator('#pv-guest-image-file');
    await photoInput.setInputFiles({
      name:'guest-preview.png',mimeType:'image/png',
      buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/mAAAAABJRU5ErkJggg==','base64')
    });
    assert.equal(await page.evaluate(()=>window.__guestSignInClicks),0,
      'Selecting a local photo never triggers sign in or upload');
    assert.equal(await page.locator('#pv-guest-attachments .pv-guest-photo').count(),1,
      'Guest image preview is visible above the composer tools');
    assert.equal(await guest.evaluate(el=>el.classList.contains('pv-deck-expanded')),true,
      'A chosen photograph opens the expanded composer without hiding its toolbar');
    for(const id of ['pv-guest-library','pv-guest-model','pv-guest-retouch','pv-guest-ratio','pv-guest-resolution','pv-guest-count','pv-guest-exact']){
      const before=await page.evaluate(()=>window.__guestSignInClicks);
      await page.locator('#'+id).click();
      assert.equal(await page.evaluate(()=>window.__guestSignInClicks),before+1,
        id+' must invoke the shared real sign-in entry');
      assert.equal(page.url(),beforeMoodUrl,'Account tools must not redirect into unrelated pages');
    }
    await page.evaluate(()=>window.__guestSignInClicks=0);
    await page.locator('#pv-guest-generate').click();
    assert.equal(await page.evaluate(()=>window.__guestSignInClicks),1,
      'Only Generate from the guest deck requests sign-in; no paid request');
    assert.equal(await page.locator('#studio-header').evaluate(e=>e.classList.contains('pv-mobile-entry-condensed')),false);
    assert.deepEqual(errors,[]);
    console.log('DESKTOP_WELCOME_UNCHANGED=1');
  }finally{await context.close();}
}
}finally{
  await browser.close();
  await new Promise(done=>server.close(done));
}

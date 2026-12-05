// Production Studio/controller, synthetic sessions and mocked provider boundaries.
import assert from 'node:assert/strict';
import http from 'node:http';
import {readFileSync,existsSync,mkdirSync} from 'node:fs';
import {resolve,extname,sep} from 'node:path';
import {pathToFileURL} from 'node:url';
import {soul2Parameters,SOUL2_TEXT_MODEL} from '../lab-worker/higgsfield.mjs';
const {chromium}=await import(pathToFileURL(process.env.PV_PLAYWRIGHT_MODULE).href);
const root=resolve('.'),source=readFileSync('lab/lab.js','utf8');
const start=source.indexOf('try{clerk=await loadLabAccount();'),end=source.indexOf('\n',start);
assert.ok(start>=0&&end>start);
const mock=source.slice(0,start)+source.slice(end+1)+`
clerk={isSignedIn:true,user:{id:'night-flash-mock'},session:{id:'night-flash-session',getToken:async()=> 'synthetic-token'}};
owner=true;ownerAccount=new URL(location.href).searchParams.get('mockRole')!=='customer';customerMode=!ownerAccount;
customerGenerationReady=true;customerBillingReady=true;customerCreditBalance=1000;userId='night-flash-mock';
function setFixtureBalance(credits){
  wallet.connect({customer:customerMode,balanceCredits:credits,billingReady:true,products:[]});
}
setFixtureBalance(1000);
window.__nightFlashBalance=setFixtureBalance;
applyConfig({enabled:true,configured:true,geminiEnabled:true,falEnabled:true,higgsfieldEnabled:true,concurrency:{image:4,video:1}});
$('app').hidden=false;$('gate').hidden=true;setTool('image');await loadHistory();finishLabBoot();update();
window.__nightFlashRead=()=>({settings:settings(),source:!!file,mood:moodUI.selected(),pending:imageSubmissionPending,busy,pricingPending:customerPriceIntentPending});
window.__nightFlashGate=value=>applyConfig({soulNightFlashEnabled:value});
window.__nightFlashReuse=job=>restore(job);
window.__nightFlashChoosePro=model=>{soulProModel=model;$('soul-pro-model').value=model;$('image-engine').value='soulpro';$('image-engine').dispatchEvent(new Event('change',{bubbles:true}));updateSoulProModelUi();update();};
window.__nightFlashReady=true;
`;
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname,file=resolve(root,'.'+pathname);
  if(!file.startsWith(root+sep)||!existsSync(file)){res.writeHead(404).end();return;}
  res.setHeader('Content-Type',mime[extname(file)]||'text/plain');res.end(pathname==='/lab/lab.js'?mock:readFileSync(file));
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const browser=await chromium.launch({headless:true,executablePath:process.env.PV_CHROMIUM_EXECUTABLE||undefined});mkdirSync('test-results',{recursive:true});
try{
  for(const viewport of [{width:1440,height:900},{width:390,height:844}])for(const role of ['owner','customer']){
    const context=await browser.newContext({viewport,hasTouch:viewport.width===390,reducedMotion:'reduce'}),page=await context.newPage();
    const errors=[],quotes=new Map(),jobs=new Map(),requests=[];let generated=0,seq=1,failQuote=false;
    let batchQuoteFailure=false,batchUncertain=false,batchQuoteNumber=0;
    let creditCost=7,quoteClockOffset=0,heldQuote=null;
    const id=()=> '30000000-0000-4000-8000-'+String(seq++).padStart(12,'0');
    const characterId=id(),pendingId=id(),portraitId=id();
    page.on('pageerror',e=>errors.push(e.message));
    await context.route('https://**/*',async route=>{
      const req=route.request(),url=new URL(req.url());
      if(url.origin!=='https://parallel-vision-lab.parallelvision.workers.dev')return route.abort();
      const path=url.pathname,data=req.headers()['content-type']?.includes('application/json')?req.postDataJSON():{};
      requests.push({path,method:req.method(),data});
      const send=(body,status=200)=>route.fulfill({status,contentType:'application/json',body:JSON.stringify(body)});
      if(path==='/api/jobs'&&req.method()==='GET')return send({jobs:[],activeJobs:[],next:null,concurrency:{image:4,video:1}});
      if(path==='/api/packs')return send({packs:[]});
      if(path==='/api/moodboards')return send({moodboards:[]});
      if(path==='/api/soul-pro/identity')return send({configured:false,count:0,refs:[]});
      if(path==='/api/higgsfield/characters')return send({characters:[{id:characterId,name:'Fixture identity',state:'completed',portraitAssetId:portraitId},{id:pendingId,name:'Still training',state:'queued',portraitAssetId:portraitId}]});
      if(path.startsWith('/api/assets/'))return route.fulfill({contentType:'image/jpeg',body:readFileSync('lab/mood-previews/hd/night-flash-20261011.jpg')});
      if(path==='/api/uploads')return send({id:id()},201);
      if(path==='/api/higgsfield/quote'){
        batchQuoteNumber++;
        if(failQuote||batchQuoteFailure&&batchQuoteNumber%2===0)return send({error:'Fixture provider estimate unavailable'},503);
        if(heldQuote)await heldQuote.promise;
        await new Promise(done=>setTimeout(done,100));
        const p=soul2Parameters(data.settings,(status,message)=>{throw new Error(message);},{hasBase:!!data.sourceId});
        if(!data.sourceId){p.model=SOUL2_TEXT_MODEL;p.mode='image';}
        if(p.aspectRatio==='source')p.aspectRatio='3:4';
        const q={id:id(),provider:'Higgsfield',sourceId:data.sourceId||null,settings:p,estimatedUsd:.0057,maxUsd:.0057,creditCost,expiresAt:Date.now()+quoteClockOffset+300000};
        quotes.set(q.id,q);return send(q);
      }
      if(path==='/api/higgsfield/generate'){
        assert.equal(data.confirm,true);assert.ok(quotes.has(data.quoteId));generated++;
        const q=quotes.get(data.quoteId),job={id:id(),status:batchUncertain?'uncertain':'queued',error:batchUncertain?'Fixture result unconfirmed':undefined,settings:q.settings,sourceId:q.sourceId,createdAt:Date.now(),estimatedUsd:.0057};jobs.set(job.id,job);return send({job},202);
      }
      if(path.startsWith('/api/jobs/'))return send({job:jobs.get(path.split('/')[3])});
      return send({error:'Unmocked '+path},404);
    });
    try{
      await page.goto('http://127.0.0.1:'+server.address().port+'/lab/studio.html?tool=image&mockRole='+role);
      await page.waitForFunction(()=>window.__nightFlashReady===true);
      const shell=()=>page.locator('#image-composer').evaluate(el=>{
        const b=el.querySelector('#image-composer-generate').getBoundingClientRect(),d=el.getBoundingClientRect();
        return {width:d.width,height:d.height,buttonWidth:b.width,buttonHeight:b.height,buttonBottom:b.bottom,radius:getComputedStyle(el).borderRadius};
      });
      const normal=await shell();
      if(role==='owner'){
        await page.evaluate(()=>window.__nightFlashChoosePro('kontextmax'));
        const pro=await shell();
        for(const key of ['width','buttonWidth','buttonHeight','buttonBottom','radius'])assert.equal(pro[key],normal[key],'Soul Pro keeps normal '+key);
        assert.equal(await page.locator('#composer-generation-block').isVisible(),false,'Missing Pro setup stays in accessible help, not a new deck row');
        assert.equal(await page.locator('.composer-controls > #composer-character').count(),1,'Pro identity uses the shared toolbar');
        await page.evaluate(()=>window.__nightFlashChoosePro('soul2'));
      }
      await page.locator('#image-composer-model').click();
      await page.locator('.composer-model-option[data-value="soulpro"]').click();
      assert.equal(await page.locator('#image-composer-generate').isEnabled(),false,'Empty Soul needs a prompt or Base, not a mandatory Soul ID');
      assert.match(await page.locator('#image-composer-generate').getAttribute('title'),/Add a Base image or describe/);
      assert.equal(await page.locator('#composer-generation-block').isVisible(),false,'Missing-input help does not add a row to the deck');
      await page.locator('#image-composer-prompt').fill('A woman arriving at a club.');
      assert.equal(await page.locator('#image-composer-generate').isEnabled(),true,'Text alone enables Soul with no Soul ID selected');
      await page.locator('#image-composer-moods').click();
      await page.getByRole('button',{name:'Select Night Flash',exact:true}).click();
      assert.equal(await page.locator('#composer-moods-intensity').isVisible(),false,'Night Flash has a single treatment');
      assert.equal(await page.locator('#composer-moods-amount').isVisible(),false);
      assert.equal(await page.locator('label[for="composer-moods-intensity"]').isVisible(),false);
      await page.locator('#composer-moods-done').click();
      let state=await page.evaluate(()=>window.__nightFlashRead());
      assert.equal(state.settings.provider,'higgsfield');assert.equal(state.settings.moodId,'night-flash');
      assert.equal(state.settings.moodIntensity,100);assert.equal(state.settings.moodOriginalPrompt,'A woman arriving at a club.');
      assert.match(state.settings.prompt,/subject and setting described by the user/);
      assert.equal(generated,0,'Selecting a Mood never generates');
      const palettes=await page.evaluate(()=>{
        const deck=document.getElementById('image-composer'),mood=document.getElementById('image-composer-moods'),clear=document.getElementById('image-composer-moods-clear');
        const s=getComputedStyle(mood);
        return {soul:{color:s.color,clear:getComputedStyle(clear).color},legacyLayout:deck.classList.contains('is-pv-soul'),identityInToolbar:deck.querySelector('.composer-controls').contains(document.getElementById('composer-character'))};
      });
      assert.equal(palettes.legacyLayout,false,'Soul uses the normal web deck');
      assert.equal(palettes.identityInToolbar,false,'PV Still identity is the approved portrait tile beside Generate');
      assert.equal(await page.locator('.image-composer-toolbar > #composer-character').count(),1,'Only one PV Still character control');
      assert.equal(await page.locator('#scene-characters-open').isVisible(),false,'Duplicate character shortcut is hidden');
      assert.equal(await page.locator('#composer-character-name').textContent(),'Character','Empty tile caption');
      assert.equal(palettes.soul.color,'rgb(220, 255, 0)','Mood text remains legible on the dark control');
      assert.equal(palettes.soul.clear,palettes.soul.color,'Clear action remains legible too');
      if(viewport.width>=1180){
        const labelFit=await page.evaluate(()=>{
          const mood=document.getElementById('image-composer-moods');
          const label=mood.querySelector('.composer-mood-label');
          const clear=document.getElementById('image-composer-moods-clear');
          const icon=mood.querySelector('.composer-mood-icon');
          return {text:label.textContent,buttonWidth:mood.getBoundingClientRect().width,
            fontSize:parseFloat(getComputedStyle(mood).fontSize),
            labelRight:label.getBoundingClientRect().right,clearLeft:clear.getBoundingClientRect().left,
            labelScroll:label.scrollWidth,labelClient:label.clientWidth,
            iconVisible:icon.getBoundingClientRect().width>0,
            clearVisible:getComputedStyle(clear).display!=='none',
            deckClasses:document.getElementById('image-composer').className,
            selectedPadding:getComputedStyle(mood).paddingRight};
        });
        assert.equal(labelFit.text,'Night Flash','Selected Mood keeps the complete name');
        assert.ok(Math.abs(labelFit.buttonWidth-104)<=1,'Keep the original Mood slot size: '+JSON.stringify(labelFit));
        assert.ok(labelFit.fontSize<=11.5,'Selected text must fit alongside the clear icon: '+JSON.stringify(labelFit));
        assert.ok(labelFit.clearVisible&&labelFit.iconVisible,'The Mood star and separate clear action remain');
        assert.ok(labelFit.labelScroll<=labelFit.labelClient+1&&labelFit.labelRight+2<=labelFit.clearLeft,
          'Night Flash text cannot clip or overlap the clear X: '+JSON.stringify(labelFit));
      }

      if(role==='customer'){
        assert.equal(await page.locator('#image-composer-generate').isEnabled(),false,'Night Flash customer gate defaults closed');
        assert.equal(requests.filter(r=>r.path==='/api/higgsfield/quote'&&r.data.settings?.moodId==='night-flash').length,0,'Closed gate does not request a Mood quote');
        await page.evaluate(()=>window.__nightFlashGate(true)); // Fixture-only future launch state.
      }
      await page.locator('#image-composer-moods').click();
      await page.getByRole('button',{name:'Select Dreamcore',exact:true}).click();
      assert.equal(await page.locator('#composer-moods-intensity').isVisible(),true,'Other Moods keep their slider');
      assert.equal(await page.locator('#image-composer-generate').isEnabled(),false,'Unsupported Soul Mood blocks generation');
      await page.getByRole('button',{name:'Select Night Flash',exact:true}).click();
      await page.locator('#composer-moods-done').click();
      const sourceChooser=page.waitForEvent('filechooser');
      await page.locator('#image-composer-add').click();
      await (await sourceChooser).setFiles(resolve('lab/mood-previews/hd/night-flash-20261011.jpg'));
      await page.waitForFunction(()=>window.__nightFlashRead().source===true);
      await page.locator('#image-composer-moods').click();
      assert.equal(await page.getByRole('button',{name:'Select Night Flash · Photo Finish',exact:true}).count(),0,
        'The paused Photo Finish trial stays out of Studio for both roles');
      assert.equal(await page.getByRole('button',{name:'Select Night Flash',exact:true}).isVisible(),true);
      await page.locator('#composer-moods-done').click();

      await page.locator('#image-composer-prompt').fill('Keep the expression.');
      state=await page.evaluate(()=>window.__nightFlashRead());
      assert.match(state.settings.prompt,/Relight the existing subject/);
      assert.equal(state.settings.moodOriginalPrompt,'Keep the expression.');
      assert.equal(await page.locator('#image-composer-generate').isEnabled(),true);
      const tile=page.locator('#composer-character');
      const picker=page.locator('#composer-library');
      const saved=picker.getByRole('button',{name:/Fixture identity/});
      const remove=page.locator('#composer-character-remove');
      const activate=control=>viewport.width===390?control.tap():control.click();
      const assertPickerClosed=async()=>{
        assert.equal(await picker.isHidden(),true,'Choosing a character dismisses the picker');
        assert.equal(await tile.evaluate(el=>el===document.activeElement),true,'Focus returns to the Character tile');
      };
      await activate(tile);
      assert.equal(await picker.getByRole('button',{name:/Still training/}).isEnabled(),false);
      await activate(saved);
      await assertPickerClosed();
      await page.waitForFunction(()=>document.querySelector('#composer-character-photo img')?.naturalWidth>0);
      assert.equal(await page.locator('#composer-character-name').textContent(),'Fixture identity','Selected name appears over the portrait');
      assert.equal(await page.locator('#composer-character').getAttribute('aria-label'),'Change character: Fixture identity');
      const portrait=await page.locator('#composer-character').evaluate(tile=>{
        const photo=tile.querySelector('img'),box=tile.getBoundingClientRect(),image=photo.getBoundingClientRect();
        const generate=document.getElementById('image-composer-generate').getBoundingClientRect();
        const controls=tile.closest('#image-composer').querySelector('.composer-controls').getBoundingClientRect();
        return {width:box.width,height:box.height,imageWidth:image.width,imageHeight:image.height,fit:getComputedStyle(photo).objectFit,generateHeight:generate.height,bottom:box.bottom,generateBottom:generate.bottom,left:box.x,right:box.right,generateLeft:generate.x,controlsRight:controls.right};
      });
      await page.screenshot({path:'test-results/night-flash-soul-character-selected-'+role+'-'+viewport.width+'.png'});
      if(viewport.width>=1180)assert.ok(portrait.controlsRight+6<=portrait.left,'Selected-character controls fit before the tile: '+JSON.stringify(portrait));
      assert.ok(portrait.right+6<=portrait.generateLeft,'Portrait tile never overlaps Generate: '+JSON.stringify(portrait));
      assert.ok(Math.abs(portrait.width-portrait.height)<1,'Character box remains square');
      assert.ok(portrait.height<portrait.generateHeight&&portrait.height>=portrait.generateHeight*.85,'Character box is only slightly shorter than Generate');
      assert.ok(Math.abs(portrait.bottom-portrait.generateBottom)<1,'Tile and Generate share a bottom edge');
      assert.ok(portrait.imageWidth>=portrait.width-3&&portrait.imageHeight>=portrait.height-3,'Portrait fills the Character box');
      assert.equal(portrait.fit,'cover');
      assert.equal(await remove.isVisible(),true,'Selected PV Still character has a visible ×');
      const inside=await remove.evaluate(button=>{
        const box=document.getElementById('composer-character').getBoundingClientRect();
        const x=button.getBoundingClientRect();
        return x.left>=box.left-1&&x.right<=box.right+1&&x.top>=box.top-1&&x.bottom<=box.bottom+1;
      });
      assert.ok(inside,'× sits within the selected portrait');
      await activate(remove);
      assert.equal(await remove.isHidden(),true,'× hides after clearing the current selection');
      assert.equal(await picker.isHidden(),true,'Removing a character leaves the picker closed');
      assert.equal(await page.locator('#composer-character-photo img').count(),0,'× clears the previous portrait');
      assert.equal(await page.locator('#composer-character-name').textContent(),'Character');
      assert.equal(await page.locator('#image-composer-prompt').inputValue(),'Keep the expression.');
      state=await page.evaluate(()=>window.__nightFlashRead());
      assert.ok(!state.settings.characterId,'The next image has no selected character');
      assert.ok(state.source,'Removing a character keeps the attached Base photo');
      assert.equal(state.settings.moodId,'night-flash','Removing a character keeps the selected Mood');
      assert.equal(generated,0,'Selecting and removing a character never generates an image');
      await activate(tile);
      assert.equal(await saved.isEnabled(),true,'The saved character remains available to select again');
      await activate(saved);
      await assertPickerClosed();
      await activate(tile);
      await activate(picker.getByRole('button',{name:'No character',exact:true}));
      await assertPickerClosed();
      assert.equal(await remove.isHidden(),true,'No character also clears the selection');
      await activate(tile);
      await activate(saved);
      await assertPickerClosed();
      await page.waitForFunction(()=>document.querySelector('#composer-character-photo img')?.naturalWidth>0);
      await page.locator('#image-composer-model').click();
      await page.locator('.composer-model-option[data-value="seedream"]').click();
      assert.equal(await remove.isHidden(),true,'The PV Still remove action hides on other models');
      assert.equal(await page.locator('#composer-character').isVisible(),false,'Seedream has no separate Character tile');
      assert.equal(await page.locator('#scene-characters-open').isVisible(),true,'Seedream retains its toolbar character shortcut');
      await page.locator('#image-composer-model').click();
      await page.locator('.composer-model-option[data-value="soulpro"]').click();
      await page.waitForFunction(()=>document.querySelector('#composer-character-photo img')?.naturalWidth>0);
      assert.equal(await page.locator('#scene-characters-open').isVisible(),false,'Returning to PV Still restores the single tile');
      if(viewport.width<=899&&!await page.locator('#image-composer-more').isVisible())await page.locator('#image-composer-mobile-more').click();
      await page.locator('#image-composer-more').click();
      assert.equal(await page.locator('#hf-strength').count(),0,'Soul 2 has no identity strength slider');
      assert.equal(await page.locator('#composer-options .composer-panel-head strong').textContent(),'Soul 2 settings');
      assert.equal(await page.locator('#image-composer-more .composer-more-label').textContent(),'Soul ID');
      await page.locator('#composer-options-close').click();
      state=await page.evaluate(()=>window.__nightFlashRead());
      assert.equal(state.settings.characterId,characterId);assert.equal(state.settings.identityStrength,1);
      const geometry=await page.evaluate(()=>{
        const ids=['image-composer','image-composer-generate','image-composer-prompt'];
        return {width:innerWidth,height:innerHeight,overflow:document.documentElement.scrollWidth>innerWidth+1,boxes:ids.map(id=>({id,...document.getElementById(id).getBoundingClientRect().toJSON()}))};
      });
      assert.equal(geometry.overflow,false);
      for(const box of geometry.boxes)assert.ok(box.width>0&&box.height>0&&box.x>=0&&box.right<=viewport.width+1&&box.bottom<=viewport.height+2,JSON.stringify({role,viewport,geometry}));
      await page.screenshot({path:'test-results/night-flash-soul-'+role+'-'+viewport.width+'.png'});
      const generate=page.locator('#image-composer-generate');
      if(role==='customer'){
        await page.waitForFunction(()=>document.getElementById('image-composer-generate').getAttribute('aria-label')==='Generate · 7 credits');
        assert.equal(generated,0,'Showing a bound credit price never submits an image');
      }
      const accepted=page.waitForResponse(r=>r.url().endsWith('/api/higgsfield/generate'));
      await generate.evaluate(button=>{button.click();button.click();});
      await accepted;
      await page.waitForFunction(()=>!window.__nightFlashRead().pending);
      assert.equal(generated,1,'Rapid clicks submit the selected image once');
      assert.equal(await page.locator('#quote-dialog').isVisible(),false,'Generate needs no second price confirmation');
      const selectedQuote=[...quotes.values()].at(-1);
      assert.equal(selectedQuote.settings.moodId,'night-flash');assert.ok(selectedQuote.sourceId);
      assert.equal(selectedQuote.settings.moodOriginalPrompt,'Keep the expression.');
      assert.equal(selectedQuote.settings.characterId,characterId);assert.equal(selectedQuote.settings.identityStrength,1);
      assert.equal(requests.filter(r=>r.path==='/api/higgsfield/characters'&&r.method==='POST').length,0,'No training');
      const job=[...jobs.values()].at(-1);
      const legacyJob={...job,settings:{...job.settings,moodIntensity:50}};
      await page.evaluate(job=>window.__nightFlashReuse(job),legacyJob);
      state=await page.evaluate(()=>window.__nightFlashRead());
      assert.equal(state.settings.characterId,characterId);assert.equal(state.settings.identityStrength,1);
      assert.equal(state.settings.moodIntensity,100,'Reuse adopts the preset for the next generation');assert.equal(state.settings.moodOriginalPrompt,'Keep the expression.');
      const seedreamJob={...job,sourceId:null,settings:{type:'image',engine:'seedream',mode:'image',resolution:'1k',aspectRatio:'16:9',
        moodId:'night-flash',moodIntensity:100,moodOriginalPrompt:'',referenceMode:'base',
        referenceSourceIds:[job.sourceId],referenceRoles:[{role:'base',name:'fixture-base.jpg'}]}};
      await page.evaluate(job=>window.__nightFlashReuse(job),seedreamJob);
      state=await page.evaluate(()=>window.__nightFlashRead());
      assert.equal(state.settings.engine,'seedream');
      assert.equal(state.settings.moodId,'night-flash');
      assert.deepEqual(state.settings.referenceRoles.map(ref=>ref.role),['base']);
      assert.equal(state.settings.moodOriginalPrompt,'');
      if(role==='owner'){
        assert.match(state.settings.prompt,/Edit this exact Base photograph/);
        assert.doesNotMatch(state.settings.prompt,/photographic variation|imperfect documentary 35mm framing/);
      }else{
        assert.match(state.settings.prompt,/Create a natural photographic variation/);
        assert.doesNotMatch(state.settings.prompt,/Edit this exact Base photograph/);
      }
      await page.evaluate(job=>window.__nightFlashReuse(job),legacyJob);
      await page.locator('#image-composer-moods').click();
      const ownerCard=page.getByRole('button',{name:'Select Won Kar Night',exact:true});
      if(role==='customer')assert.equal(await ownerCard.count(),0,'Owner experiment never enters the customer catalogue DOM');
      else{
        // Starting on another model proves the private card explicitly selects PV Soul.
        await page.locator('#composer-moods-done').click();
        await page.locator('#image-composer-model').click();
        await page.locator('.composer-model-option[data-value="seedream"]').click();
        await page.locator('#image-composer-moods').click();
        await ownerCard.click();
        await page.locator('#composer-moods-done').click();
        state=await page.evaluate(()=>window.__nightFlashRead());
        assert.equal(state.settings.provider,'higgsfield');assert.equal(state.settings.moodId,'won-kar-night');
        assert.equal(state.settings.moodIntensity,75);assert.match(state.settings.prompt,/emerald/i);
        assert.equal(generated,1,'Selecting the private card never generates');
        await page.screenshot({path:'test-results/night-flash-soul-won-kar-night-'+viewport.width+'.png'});
        const switchModel=async()=>{
          await page.locator('#image-composer-model').click();
          await page.locator('.composer-model-option[data-value="gemini"]').click();
          await page.locator('#soul-mood-dialog').waitFor({state:'visible'});
          assert.equal(await page.locator('#composer-generation-block').isVisible(),false,'Compatibility help never adds a deck row');
          assert.equal(await page.locator('#image-composer-generate').isEnabled(),false,'Incompatible Mood stays blocked');
          assert.equal(generated,1,'Opening compatibility popup never submits');
        };
        await switchModel();
        const popup=await page.locator('#soul-mood-dialog').boundingBox();
        assert.ok(popup.x>=0&&popup.x+popup.width<=viewport.width&&popup.y>=0&&popup.y+popup.height<=viewport.height,'Popup fits the viewport');
        await page.screenshot({path:'test-results/night-flash-soul-model-choice-'+viewport.width+'.png'});
        await page.locator('#soul-mood-use').click();
        state=await page.evaluate(()=>window.__nightFlashRead());
        assert.equal(state.settings.provider,'higgsfield');assert.equal(state.mood,'won-kar-night');
        assert.equal(state.source,true,'Use PV Soul preserves Base');
        await switchModel();
        await page.keyboard.press('Escape');
        state=await page.evaluate(()=>window.__nightFlashRead());
        assert.equal(state.settings.provider,'higgsfield');assert.equal(state.mood,'won-kar-night','Escape keeps the original compatible combination');
        failQuote=true;
        const failed=page.waitForResponse(r=>r.url().endsWith('/api/higgsfield/quote')&&r.status()===503);
        await page.locator('#image-composer-generate').click();await failed;
        await page.waitForFunction(()=>!window.__nightFlashRead().pending);
        assert.equal(generated,1,'A failed live quote never generates or retries');
        failQuote=false;
        await switchModel();
        const blockedDeck=await page.locator('#image-composer').boundingBox();
        await page.locator('#soul-mood-remove').click();
        state=await page.evaluate(()=>window.__nightFlashRead());
        assert.equal(state.settings.engine,'gemini');assert.equal(state.mood,null);assert.equal(state.source,true);
        assert.equal(state.settings.prompt,'Keep the expression.','Remove mood preserves authored direction');
        assert.equal(await page.locator('#soul-mood-dialog').isVisible(),false);
        const resolvedDeck=await page.locator('#image-composer').boundingBox();
        assert.equal(Math.round(blockedDeck.height),Math.round(resolvedDeck.height),'Resolving compatibility does not add/remove a status row');
        assert.equal(generated,1,'Both popup choices and Escape never generate');

      }
      const scenarios=['two images','cancel preparation','second quote fails','first result unconfirmed'];
      if(role==='customer')scenarios.push('insufficient credits','expired price changes');
      for(const scenario of scenarios){
        batchQuoteFailure=scenario==='second quote fails';
        batchUncertain=scenario==='first result unconfirmed';
        batchQuoteNumber=0;
        if(scenario==='expired price changes')await page.clock.install();
        await page.reload();
        await page.waitForFunction(()=>window.__nightFlashReady===true);
        await page.locator('#image-composer-model').click();
        await page.locator('.composer-model-option[data-value="soulpro"]').click();
        if(scenario==='two images'){
          await page.locator('#soul-base-image').setInputFiles(resolve('lab/mood-previews/hd/night-flash-20261011.jpg'));
          await page.waitForFunction(()=>window.__nightFlashRead().source);
          await page.locator('#image-composer-ratio').selectOption('9:16',{force:true});
        }
        if(scenario==='insufficient credits')await page.evaluate(()=>window.__nightFlashBalance(7));
        const counter=page.locator('#image-composer-count-wrap');
        if(viewport.width<=899&&!await counter.isVisible())await page.locator('#image-composer-mobile-more').click();
        assert.equal(await counter.isVisible(),true,'PV Still has the shared quantity control');
        assert.equal(await page.locator('#image-composer-count-status').innerText(),'1/2');
        await page.locator('#image-composer-count-increase').click();
        assert.equal(await page.locator('#image-composer-count-status').innerText(),'2/2');
        assert.equal(await page.locator('#image-count').inputValue(),'2');
        assert.equal(await page.locator('#image-composer-count-increase').isDisabled(),true);
        if(scenario==='cancel preparation')heldQuote=Promise.withResolvers();
        await page.locator('#image-composer-prompt').fill('A ceramic still life. '+scenario);
        const beforeGenerated=generated,startRequest=requests.length;
        const batchGenerate=page.locator('#image-composer-generate');
        if(role==='customer'&&!batchQuoteFailure&&scenario!=='cancel preparation'){
          await page.waitForFunction(()=>document.getElementById('image-composer-generate').getAttribute('aria-label')==='Generate · 14 credits');
          assert.equal(generated,beforeGenerated,'The batch price is visible before either job is submitted');
          assert.doesNotMatch(await page.locator('#generation-help').textContent(),/Nina/i);
        }
        if(scenario==='expired price changes'){
          // Simulate a suspended tab returning just before its automatic refresh timer runs.
          quoteClockOffset=301000;creditCost=8;
          await page.clock.setSystemTime(new Date(Date.now()+quoteClockOffset));
        }
        await batchGenerate.evaluate(button=>{button.click();button.click();});
        if(scenario==='expired price changes'){
          await page.waitForFunction(()=>document.getElementById('image-composer-generate').getAttribute('aria-label')==='Generate · 16 credits');
          assert.equal(generated,beforeGenerated,'A click on the old total cannot submit at the refreshed price');
          assert.equal(await page.locator('.pv-pre-submit').count(),0,'The outdated price never starts a submission countdown');
          await batchGenerate.click();
          await page.waitForFunction(()=>{const state=window.__nightFlashRead();return !state.pending&&!state.pricingPending;});
          assert.equal(generated-beforeGenerated,2,'A new click authorizes exactly the updated batch');
        }else if(scenario==='cancel preparation'){
          const local=page.locator('[data-local-submission]');
          await local.first().waitFor({state:'visible'});
          assert.equal(await local.count(),2,'One pending card per requested image');
          assert.equal(await page.locator('.pv-pre-submit').count(),0);
          await local.first().getByRole('button',{name:'Cancel image before generation'}).click();
          await local.first().waitFor({state:'detached'});
          heldQuote.resolve();heldQuote=null;
          await page.waitForFunction(()=>{const state=window.__nightFlashRead();return !state.pending&&!state.pricingPending;});
          assert.equal(generated,beforeGenerated,'Cancelling the unsubmitted batch prevents both jobs');
        }else if(scenario==='insufficient credits'){
          await page.locator('#lab-pricing-overlay[open]').waitFor();
          assert.equal(generated,beforeGenerated,'A customer with only 7 credits cannot submit either image in a 14-credit batch');
          assert.equal(await page.locator('#quote-dialog').isVisible(),false);
        }else if(batchQuoteFailure){
          await page.waitForFunction(()=>document.getElementById('image-composer-status').textContent.includes('Fixture provider estimate unavailable'));
          assert.equal(generated,beforeGenerated,'An incomplete batch price cannot submit its first image');
          assert.equal(await page.locator('#quote-dialog').isVisible(),false);
        }else{
          await page.waitForFunction(()=>{
            const state=window.__nightFlashRead();
            return !state.pending&&!state.busy&&!state.pricingPending;
          });
          assert.equal(await page.locator('#quote-dialog').isVisible(),false,'Both images use the initial Generate action');
          assert.equal(generated-beforeGenerated,batchUncertain?1:2,'The batch stops on an unconfirmed result and otherwise submits the two requested images');
          const submitted=requests.slice(startRequest).filter(r=>r.path==='/api/higgsfield/generate');
          assert.equal(new Set(submitted.map(r=>r.data.quoteId)).size,submitted.length,'Each image uses its own bound quote');
          if(scenario==='two images'){
            for(const {data} of submitted){
              const quote=quotes.get(data.quoteId);
              assert.ok(quote.sourceId,'Each image retains its base photograph');
              assert.equal(quote.settings.aspectRatio,'9:16');
              assert.equal(quote.settings.resolution,'1080p');
              assert.ok(!quote.settings.characterId,'A trained identity is optional');
            }
          }
          if(batchUncertain){
            await batchGenerate.dispatchEvent('click');
            assert.equal(generated-beforeGenerated,1,'An unconfirmed first image blocks further paid requests');
          }else{
            await page.screenshot({path:'test-results/night-flash-soul-pv-still-count-'+role+'-'+viewport.width+'.png'});
          }
        }
        console.log('PASS PV Still '+scenario+' '+role+' '+viewport.width+'px');
      }
      assert.deepEqual(errors,[]);
      console.log('PASS Won Kar Night owner visibility, Soul selection and no automatic generation '+role+' '+viewport.width+'px');
      console.log('PASS Soul Night Flash '+role+' '+viewport.width+'px: selection, text/base, unsupported Mood, geometry, bound quote, one-click submission and compatibility popup');
    }finally{await context.close();}
  }
}finally{await browser.close();await new Promise(done=>server.close(done));}

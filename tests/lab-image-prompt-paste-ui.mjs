// Mock-only browser check: no Clerk login, generation or provider requests.
// Exercises the production Studio styles and the actual prompt sizing/input handlers.
import assert from 'node:assert/strict';
import http from 'node:http';
import {readFileSync,existsSync,mkdirSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {pathToFileURL} from 'node:url';

assert.ok(process.env.PV_PLAYWRIGHT_MODULE,'Playwright module is required');
const {chromium}=await import(pathToFileURL(process.env.PV_PLAYWRIGHT_MODULE).href);
const root=resolve('.');
const source=readFileSync('lab/lab.js','utf8');
const html=readFileSync('lab/studio.html','utf8');
for(const id of ['pv-guest-prompt','image-composer-prompt']){
  const element=html.match(new RegExp('<textarea\\s+id="'+id+'"[^>]*>'))?.[0];
  assert.ok(element,'Image prompt field must exist: '+id);
  assert.match(element,/\\bspellcheck="false"/,'Image prompt editor should not show browser red spellcheck underlines: '+id);
}
const sizingStart=source.indexOf('function fitImageComposerPrompt(){');
const sizingEnd=source.indexOf('\nfunction syncImageComposer(){',sizingStart);
assert.ok(sizingStart>0&&sizingEnd>sizingStart);
const handlerStart=source.indexOf("$('image-composer-prompt').addEventListener('input',");
const handlerEnd=source.indexOf('\nfor(const [copy,real]',handlerStart);
assert.ok(handlerStart>0&&handlerEnd>handlerStart);
const sizing=source.slice(sizingStart,sizingEnd);
const handler=source.slice(handlerStart,handlerEnd);
const positionStart=source.indexOf('function positionReferenceIntent(){');
const positionEnd=source.indexOf('\nfunction syncReferenceIntentUi(){',positionStart);
assert.ok(positionStart>0&&positionEnd>positionStart);
const positionReferenceIntent=source.slice(positionStart,positionEnd);
assert.match(handler,/inputType==='insertFromPaste'/);
assert.match(html,/image-composer-stable\.css\?v=\d{8}-[a-z0-9-]+/);
const stable=readFileSync('lab/image-composer-stable.css','utf8');
assert.match(stable,/font-size:15\.5px!important/);
assert.doesNotMatch(stable,/height:54px!important;min-height:54px!important/);
assert.match(stable,/grid-template-rows:minmax\(64px,max-content\) 41px!important/);

const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp'};
const server=http.createServer((req,res)=>{
  const p=new URL(req.url,'http://localhost').pathname;
  const file=resolve(root,'.'+p);
  if(!file.startsWith(root+'/')||!existsSync(file)){res.writeHead(404).end();return;}
  res.setHeader('Content-Type',mime[extname(file)]||'text/plain');
  if(p==='/lab/lab.js'||p==='/lab/gallery-layout.js'){res.end('export {};');return;}
  res.end(readFileSync(file));
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const port=server.address().port;
const browser=await chromium.launch({headless:true});
const longPrompt=Array.from({length:52},(_,i)=>
  'Frame '+(i+1)+': faithful photographic detail, composition, skin texture, soft lighting and material precision.'
).join('\n');
const checks=[];
try{
  for(const viewport of [{width:1440,height:900},{width:1100,height:700},{width:390,height:844},{width:390,height:600}]){
    const context=await browser.newContext({viewport});
    const page=await context.newPage();
    try{
      await page.route('https://**/*',route=>route.abort());
      await page.goto('http://127.0.0.1:'+port+'/lab/studio.html?tool=image',{waitUntil:'domcontentloaded'});
      await page.evaluate(()=>{
        document.body.classList.remove('lab-booting');
        document.body.classList.add('lab-ready');
        const app=document.getElementById('app');
        app.hidden=false;
        app.classList.add('image-studio-active');
        document.getElementById('image-studio').hidden=false;
        document.getElementById('image-composer').classList.add('is-seedream');
        document.getElementById('image-composer-references').hidden=true;
      });
      await page.addScriptTag({content:
        "const $=id=>document.getElementById(id);const busy=false;const imageComposer=$('image-composer');const committedElementMentions=[];function updateElementSuggestions(){}function effectiveImagePrompt(){return '';}" +
        sizing+'\n'+handler+'\n'+positionReferenceIntent+
        "\n$('prompt').addEventListener('input',fitImageComposerPrompt);fitImageComposerPrompt();"
      });
      // Measure the shared tool surface, including the phone's open More row.
      const toolbar=await page.evaluate(()=>{
        const composer=document.getElementById('image-composer');
        const mobile=matchMedia('(max-width:899px)').matches;
        const settings=composer.dataset.mobileSettings;
        const base=document.getElementById('composer-reference-intent-toggle');
        const baseHidden=base.hidden;
        base.hidden=false;
        if(mobile)composer.dataset.mobileSettings='open';
        const rect=element=>{
          const r=element.getBoundingClientRect();
          const style=getComputedStyle(element);
          return {id:element.id,left:r.left,right:r.right,top:r.top,width:r.width,height:r.height,
            display:style.display,border:style.borderTopWidth,radius:style.borderRadius,
            background:style.backgroundColor,fontSize:style.fontSize};
        };
        const measure=id=>rect(document.getElementById(id));
        const layout={
          deck:rect(composer),
          generate:measure('image-composer-generate'),
          select:measure('image-composer-count'),
          count:measure('image-composer-count-wrap'),
          minus:measure('image-composer-count-decrease'),
          plus:measure('image-composer-count-increase'),
          status:measure('image-composer-count-status'),
          tools:[...composer.querySelectorAll('[data-deck-control],#image-composer-mobile-more')]
            .map(rect).filter(tool=>tool.width>0&&tool.height>0)
        };
        if(matchMedia('(min-width:1180px) and (min-height:680px)').matches){
          const label=base.textContent, compactLabel=base.getAttribute('data-compact-label');
          const modeStyle=()=>{
            const style=getComputedStyle(base),icon=getComputedStyle(base,'::before');
            return {font:style.font,letterSpacing:style.letterSpacing,padding:style.paddingInline,
              gap:style.columnGap,icon:icon.maskImage,width:base.getBoundingClientRect().width};
          };
          layout.baseStyle=modeStyle();
          base.textContent='References only ⌄';
          base.dataset.compactLabel='Refs ⌄';
          layout.referencesStyle=modeStyle();
          const text=document.createRange();
          text.selectNodeContents(base);
          const bounds=text.getBoundingClientRect(), button=base.getBoundingClientRect();
          const style=getComputedStyle(base);
          layout.referencesLabelFits=bounds.left>=button.left+parseFloat(style.paddingLeft)+13+parseFloat(style.columnGap)-1
            &&bounds.right<=button.right-parseFloat(style.paddingRight)+1;
          base.textContent=label;
          if(compactLabel===null)delete base.dataset.compactLabel;
          else base.dataset.compactLabel=compactLabel;
        }
        base.hidden=baseHidden;
        if(mobile){
          if(settings===undefined)delete composer.dataset.mobileSettings;
          else composer.dataset.mobileSettings=settings;
        }
        return layout;
      });
      const {count,deck}=toolbar;
      const phone=viewport.width<=899;
      assert.equal(toolbar.select.display,'none','The original select stays hidden on web');
      assert.equal(toolbar.status.fontSize,phone?'11px':'13px','Count shares the toolbar type scale');
      for(const tool of toolbar.tools){
        assert.equal(tool.height,phone?35:34,tool.id+' shares the toolbar height');
        assert.equal(tool.border,'0px',tool.id+' has a borderless surface');
        assert.equal(tool.radius,'8px',tool.id+' shares the toolbar corner radius');
        assert.equal(tool.background,'rgb(50, 52, 55)',tool.id+' shares the matte charcoal surface');
        assert.ok(tool.left>=deck.left&&tool.right<=deck.right,tool.id+' stays inside the deck');
      }
      if(viewport.width>=1180){
        for(const tool of toolbar.tools){
          assert.ok(Math.abs(tool.top-count.top)<=1,tool.id+' aligns with the desktop toolbar');
          assert.ok(tool.right<=toolbar.generate.left,tool.id+' clears Generate');
        }
        const icons=toolbar.tools.filter(tool=>['image-composer-add','scene-characters-open','scene-image-open'].includes(tool.id));
        assert.deepEqual(icons.map(tool=>tool.width),[34,34,34],'Desktop icon buttons use one square size');
        assert.equal(count.width,80,'The count stepper preserves its desktop slot');
        assert.deepEqual(toolbar.referencesStyle,toolbar.baseStyle,'Both image modes use the same type, icon and spacing');
        assert.notEqual(toolbar.baseStyle.icon,'none','Both image modes show the photo icon');
        assert.equal(toolbar.referencesLabelFits,true,'The full References only label fits beside its icon');
      }
      for(const part of ['minus','status','plus']){
        const item=toolbar[part];
        assert.ok(item.width>0&&item.left>=count.left&&item.right<=count.right,
          part+' stays inside the count stepper');
      }
      const intent=await page.evaluate(()=>{
        const base=document.getElementById('composer-reference-intent-toggle');
        const menu=document.getElementById('composer-reference-intent');
        const deck=document.getElementById('image-composer');
        const bounds=el=>el.getBoundingClientRect().toJSON();
        const wasHidden=base.hidden;
        const mobileSettings=deck.getAttribute('data-mobile-settings');
        base.hidden=false;
        if(matchMedia('(max-width:899px)').matches)deck.dataset.mobileSettings='open';
        const before=bounds(deck);
        menu.hidden=false;
        positionReferenceIntent();
        return {before,after:bounds(deck),button:bounds(base),menu:bounds(menu),wasHidden,mobileSettings,
          width:document.documentElement.clientWidth,height:innerHeight,
          heading:getComputedStyle(menu.querySelector('.reference-intent-heading')).display,
          choices:[...menu.querySelectorAll('.reference-intent-choice')].map(bounds)};
      });
      assert.deepEqual(intent.before,intent.after,'Opening the Base picker leaves the deck in place');
      assert.equal(intent.heading,'none','The web picker has no heading row');
      assert.ok(intent.menu.width<=224&&intent.menu.height<=104,'The Base picker stays compact');
      assert.ok(intent.menu.left>=7&&intent.menu.right<=intent.width-7&&intent.menu.top>=7&&intent.menu.bottom<=intent.height-7,
        'The Base picker remains inside the viewport: '+JSON.stringify(intent));
      assert.ok(Math.abs(intent.button.top-intent.menu.bottom-6)<=1&&intent.menu.left<=intent.button.left+1&&intent.menu.right>=intent.button.right-1,
        'The Base picker opens from the toolbar button: '+JSON.stringify(intent));
      assert.ok(intent.choices.every(choice=>choice.height>=(phone?44:36)),'Mode choices keep comfortable targets');
      if(viewport.width===1440||viewport.height===844){
        mkdirSync('test-artifacts/prompt-deck',{recursive:true});
        await page.screenshot({path:'test-artifacts/prompt-deck/base-mode-'+viewport.width+'.png'});
        if(viewport.width===1440){
          await page.evaluate(()=>{
            const base=document.getElementById('composer-reference-intent-toggle');
            base.textContent='References only ⌄';base.dataset.compactLabel='Refs ⌄';
            document.getElementById('composer-reference-intent').hidden=true;
          });
          await page.screenshot({path:'test-artifacts/prompt-deck/references-only-type.png'});
          await page.evaluate(()=>{
            const base=document.getElementById('composer-reference-intent-toggle');
            base.textContent='Base image ⌄';delete base.dataset.compactLabel;
          });
        }
      }
      await page.evaluate(({wasHidden,mobileSettings})=>{
        document.getElementById('composer-reference-intent').hidden=true;
        document.getElementById('composer-reference-intent-toggle').hidden=wasHidden;
        const deck=document.getElementById('image-composer');
        if(mobileSettings===null)delete deck.dataset.mobileSettings;
        else deck.dataset.mobileSettings=mobileSettings;
      },intent);
      const editor=page.locator('#image-composer-prompt');
      // The sizing helper must never replace the contextual copy already
      // chosen by syncImageComposer() for a selected Base photograph.
      await editor.evaluate(el=>{
        el.placeholder='What would you like to change?';
        fitImageComposerPrompt();
      });
      assert.equal(await editor.getAttribute('placeholder'),'What would you like to change?',
        'Prompt height measurement must preserve approved Base-image placeholder');
      const empty=await page.locator('#image-composer').evaluate(el=>el.getBoundingClientRect().height);
      assert.equal(await page.locator('#image-composer').evaluate(el=>el.classList.contains('pv-deck-expanded')),false,
        'The empty Image deck must start compact');
      // This fixture has no visible welcome panel, so it is the locked
      // History presentation, independent of the card-view focus behavior.
      await editor.focus();
      assert.equal(await page.locator('#image-composer').evaluate(el=>el.classList.contains('pv-deck-expanded')),false,
        'An empty signed-in prompt stays compact when focused');
      await editor.fill('A quiet Berlin street portrait.');
      assert.equal(await page.locator('#image-composer').evaluate(el=>el.classList.contains('pv-deck-expanded')),false,
        'A one-line prompt should not expand an editor that already fits it');
      await editor.fill('');
      await editor.evaluate((el,text)=>{
        el.focus({preventScroll:true});
        el.value=text;
        el.setSelectionRange(text.length,text.length);
        el.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertFromPaste',data:text}));
      },longPrompt);
      // Wait for the actual deck height transition before sampling the completed layout.
      await page.waitForFunction(()=>{
        const h=document.getElementById('image-composer-prompt').getBoundingClientRect().height;
        return h>=(innerWidth>899?125:95);
      },null,{timeout:2500});
      // The paste handler scrolls to the latest lines on the next frame,
      // then aligns the first visible text row to avoid cropped lettering.
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
      await page.waitForFunction(()=>{
        const field=document.getElementById('image-composer-prompt');
        return field.scrollHeight>field.clientHeight+140 &&
          field.scrollTop>=field.scrollHeight-field.clientHeight-3;
      },null,{timeout:2500});
      const result=await page.evaluate(()=>{
        const rect=selector=>{
          const r=document.querySelector(selector).getBoundingClientRect();
          return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,width:r.width,height:r.height};
        };
        const editor=document.getElementById('image-composer-prompt');
        return {
          composer:rect('#image-composer'),field:rect('#image-composer-prompt'),
          generate:rect('#image-composer-generate'),controls:rect('.composer-controls'),
          viewport:{w:innerWidth,h:innerHeight},
          scrollTop:editor.scrollTop,scrollMax:editor.scrollHeight-editor.clientHeight,
          overflow:getComputedStyle(editor).overflowY,
          value:editor.value,fontSize:parseFloat(getComputedStyle(editor).fontSize),docWidth:document.documentElement.scrollWidth,
          topTextOffset:(()=>{
            const style=getComputedStyle(editor),lh=parseFloat(style.lineHeight);
            const paddingTop=parseFloat(style.paddingTop);
            return (paddingTop-(editor.scrollTop%lh)+lh)%lh;
          })()
        };
      });
      assert.equal(result.value,longPrompt,'Pasted text is preserved');
      // The later editorial deck (promptType=20261106-13px-compact1) supersedes
      // image-composer-stable.css's older 15.5px desktop typography.
      if(viewport.width>=900)assert.equal(result.fontSize,13,'Desktop Image prompt uses the requested smaller 13px type');
      else if(viewport.width>=741)assert.equal(result.fontSize,15.5,'Tablet Image prompt retains the existing 15.5px type');
      else assert.equal(result.fontSize,16,'Phone prompt uses readable text to avoid iOS focus zoom');
      assert.equal(result.overflow,'auto','Long prompt scrolls in its own field');
      assert.ok(result.scrollMax>140,'The input must contain hidden text beyond the visible area');
      assert.ok(result.scrollTop>=result.scrollMax-3,'Pasting a long prompt keeps its latest lines visible');
      if(viewport.width>=900)assert.ok(result.topTextOffset<=5,
        'The first visible text row must not be clipped at the top: '+JSON.stringify(result));
      assert.ok(result.field.height>= (viewport.width>899?125:95),'Prompt expands beyond one strip: '+JSON.stringify(result));
      assert.ok(result.field.height<= (viewport.width>899?138:124),'Prompt remains bounded');
      assert.ok(result.composer.height>empty+(viewport.width>899?70:40),'Composer grows only when needed');
      assert.ok(result.composer.height<Math.min(viewport.height-40,410),'Composer cannot cover the gallery');
      assert.ok(result.composer.top>=0&&result.composer.bottom<=viewport.height+2,'Composer stays in view');
      assert.ok(result.generate.top>=result.composer.top&&result.generate.bottom<=result.composer.bottom+1,'Generate stays in the dock');
      assert.ok(result.controls.bottom<=result.composer.bottom+1,'Toolbar stays in the dock');
      assert.ok(result.docWidth<=viewport.width+3,'No horizontal overflow');
      // Pasting within the prompt must not force the reader back down to the end.
      await editor.evaluate(el=>{
        el.scrollTop=0;
        el.setSelectionRange(25,25);
        el.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertFromPaste',data:'X'}));
      });
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      assert.ok((await editor.evaluate(el=>el.scrollTop))<10,'Editing earlier lines keeps existing scroll');
      await editor.fill('');
      if(viewport.width<=899)await editor.blur();
      await page.waitForTimeout(275);
      const cleared=await page.locator('#image-composer').evaluate(el=>el.getBoundingClientRect().height);
      if(viewport.width>899){
        const compact=await page.evaluate(()=>({
          expanded:document.getElementById('image-composer').classList.contains('pv-deck-expanded'),
          fieldHeight:document.getElementById('image-composer-prompt').getBoundingClientRect().height,
          hasFocus:document.activeElement?.id==='image-composer-prompt'
        }));
        assert.equal(compact.expanded,false,
          'Deleting all prompt text must immediately clear the desktop expanded state');
        assert.equal(compact.hasFocus,true,
          'The textarea must remain focused after deleting its text');
        assert.ok(compact.fieldHeight<=65,
          'Empty desktop textarea must shrink from the previous long height: '+JSON.stringify(compact));
        assert.ok(Math.abs(cleared-empty)<=4,
          'Empty deck must recover the same compact footprint as before typing: '+JSON.stringify({cleared,empty,compact}));

        // Screenshot regression: populated History uses the two-row deck, and
        // clearing a large prompt must restore its own compact baseline too.
        const historyBaseline=await page.evaluate(()=>{
          document.getElementById('image-gallery-empty').hidden=true;
          return document.getElementById('image-composer').getBoundingClientRect().height;
        });
        await editor.blur();
        await editor.focus();
        assert.equal(await page.locator('#image-composer').evaluate(el=>el.classList.contains('pv-deck-expanded')),false,
          'History must not expand an empty prompt just because it was clicked');
        assert.ok(Math.abs(await page.locator('#image-composer').evaluate(el=>el.getBoundingClientRect().height)-historyBaseline)<4,
          'History deck keeps its original dimensions on focus');
        await editor.fill(longPrompt);
        await page.waitForFunction(()=>document.getElementById('image-composer-prompt')
          .getBoundingClientRect().height>=125,null,{timeout:2500});
        const historyTall=await page.locator('#image-composer').evaluate(el=>el.getBoundingClientRect().height);
        assert.ok(historyTall>historyBaseline+55,
          'Typing in History must expand the two-row deck: '+JSON.stringify({historyTall,historyBaseline}));
        await editor.fill('A quiet Berlin street portrait.');
        assert.equal(await page.locator('#image-composer').evaluate(el=>el.classList.contains('pv-deck-expanded')),false,
          'Shortening a long History prompt should collapse before it is empty');
        assert.ok(Math.abs(await page.locator('#image-composer').evaluate(el=>el.getBoundingClientRect().height)-historyBaseline)<4,
          'The old tall inline editor height cannot keep History expanded');
        await editor.fill('');
        await page.waitForTimeout(75);
        const historyRestored=await page.evaluate(()=>({
          height:document.getElementById('image-composer').getBoundingClientRect().height,
          fieldHeight:document.getElementById('image-composer-prompt').getBoundingClientRect().height,
          expanded:document.getElementById('image-composer').classList.contains('pv-deck-expanded')
        }));
        assert.equal(historyRestored.expanded,false,'History must collapse as soon as its prompt is empty');
        assert.ok(historyRestored.fieldHeight<=65,
          'History must not keep an empty multi-line textarea: '+JSON.stringify(historyRestored));
        assert.ok(Math.abs(historyRestored.height-historyBaseline)<=4,
          'History deck returns to exactly the compact pretyping size: '+JSON.stringify({historyRestored,historyBaseline}));

        // Existing reference guidance remains expanded even without typed text.
        await page.evaluate(()=>{
          const tray=document.getElementById('image-composer-references');
          tray.hidden=false;
          const ref=document.createElement('div');
          ref.className='composer-reference-tile';
          tray.append(ref);
        });
        await page.waitForFunction(()=>document.getElementById('image-composer')
          .classList.contains('pv-deck-expanded'),null,{timeout:2000});
        // A Base photograph stays attached while the Owner deletes a short
        // direction. Neither the deck nor Generate may grow or jump.
        await editor.fill('Keep the photograph intact, remove only the icons.');
        await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
        const baseFilled=await page.evaluate(()=>{
          const deck=document.getElementById('image-composer').getBoundingClientRect();
          const button=document.getElementById('image-composer-generate').getBoundingClientRect();
          return {height:deck.height,bottom:deck.bottom,buttonBottom:button.bottom,fieldHeight:document.getElementById('image-composer-prompt').getBoundingClientRect().height};
        });
        await editor.fill('');
        await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
        const baseCleared=await page.evaluate(()=>{
          const deck=document.getElementById('image-composer').getBoundingClientRect();
          const button=document.getElementById('image-composer-generate').getBoundingClientRect();
          return {height:deck.height,bottom:deck.bottom,buttonBottom:button.bottom,fieldHeight:document.getElementById('image-composer-prompt').getBoundingClientRect().height};
        });
        assert.ok(Math.abs(baseCleared.height-baseFilled.height)<=1,
          'Deleting a short Base prompt cannot resize the attached-photo deck: '+JSON.stringify({baseFilled,baseCleared}));
        assert.ok(Math.abs(baseCleared.bottom-baseFilled.bottom)<=1 &&
          Math.abs(baseCleared.buttonBottom-baseFilled.buttonBottom)<=1,
          'Deleting a Base prompt cannot move the deck or Generate: '+JSON.stringify({baseFilled,baseCleared}));
        assert.ok(Math.abs(baseCleared.fieldHeight-baseFilled.fieldHeight)<=1,
          'The empty Base writing row matches the short text row: '+JSON.stringify({baseFilled,baseCleared}));
        await page.evaluate(()=>{
          // Reproduce stale inline height after an uploaded photo is removed.
          const field=document.getElementById('image-composer-prompt');
          field.style.height='78px';
          const tray=document.getElementById('image-composer-references');
          tray.replaceChildren();
          tray.hidden=true;
        });
        await page.waitForFunction(()=>!document.getElementById('image-composer')
          .classList.contains('pv-deck-expanded'),null,{timeout:2000});
        const afterLastReference=await page.evaluate(()=>({
          height:document.getElementById('image-composer').getBoundingClientRect().height,
          fieldHeight:document.getElementById('image-composer-prompt').getBoundingClientRect().height
        }));
        assert.ok(afterLastReference.fieldHeight<=65,
          'Removing last reference must discard stale inline editor height: '+JSON.stringify(afterLastReference));
        assert.ok(Math.abs(afterLastReference.height-historyBaseline)<=4,
          'Removing last reference must return the identical compact History deck: '+JSON.stringify({afterLastReference,historyBaseline}));
      }else assert.ok(cleared>=90&&cleared<Math.min(viewport.height-40,350),
        'Mobile Image composer remains bounded after blur: '+JSON.stringify({cleared,empty}));
      checks.push({viewport,promptHeight:Math.round(result.field.height),dockHeight:Math.round(result.composer.height),scrollMax:result.scrollMax});
    }finally{await context.close();}
  }
  console.log('PASS image prompt paste expansion, scroll, Generate/toolbar stability: '+JSON.stringify(checks));

  // Actual desktop entrance cards must clear both public and signed-in decks
  // after long paste, photo attachment, viewport resize and returning to empty.
  // The separate History check verifies the deck without a welcome surface.
  const clearance=[];
  for(const role of ['guest','signed-in','owner-inspiration','history']){
    const context=await browser.newContext({viewport:{width:1920,height:900},reducedMotion:'reduce'});
    const page=await context.newPage();
    await page.route('https://**/*',route=>route.abort());
    try{
      await page.goto('http://127.0.0.1:'+port+'/lab/studio.html?tool=image',{waitUntil:'domcontentloaded'});
      await page.evaluate(role=>{
        document.body.classList.remove('lab-booting');document.body.classList.add('lab-ready');
        document.documentElement.classList.remove('pv-studio-boot-lock','pv-studio-route-pending');
        document.getElementById('lab-boot').hidden=true;
        const app=document.getElementById('app'),gate=document.getElementById('gate');
        app.hidden=role==='guest';app.classList.toggle('image-studio-active',role!=='guest');
        gate.hidden=role!=='guest';gate.classList.add('pv-guest-image');gate.dataset.guestTool='image';
        app.classList.toggle('pv-moods-discovery-open',role==='owner-inspiration');
        document.querySelector('#lab-welcome-start .lab-welcome-balance').hidden=role==='owner-inspiration';
        document.getElementById('image-studio').hidden=false;
        document.getElementById('image-gallery-empty').hidden=role==='history';
        document.getElementById('lab-welcome-start').hidden=role==='history';
        document.getElementById('lab-image-empty-intro').hidden=true;
        document.getElementById('image-composer').classList.add('is-seedream');
        document.getElementById('image-composer-references').hidden=true;
      },role);
      await page.addScriptTag({content:"const $=id=>document.getElementById(id);const imageComposer=$('image-composer');"+
        sizing+"\nwindow.__fitDeckTest=fitImageComposerPrompt;"});
      for(const viewport of [{width:390,height:844},{width:1920,height:900},{width:1440,height:900},{width:1280,height:720}]){
        // Phone is covered by the original paste assertions above. Crossing
        // its breakpoint here also verifies desktop measurements reset cleanly.
        await page.setViewportSize(viewport);
        if(viewport.width<1180)continue;
        const selector=role==='guest'?'#pv-guest-prompt':'#image-composer-prompt';
        let restingGeometry;
        for(const state of ['empty','long','references','cleared']){
          await page.locator(selector).evaluate((field,{state,text,role})=>{
            const refs=document.getElementById('image-composer-references');
            const attachments=document.getElementById('pv-guest-attachments');
            refs.replaceChildren();refs.hidden=true;attachments.hidden=true;
            if(state==='references'){
              if(role==='guest')attachments.hidden=false;
              else{
                refs.hidden=false;
                const tile=document.createElement('div');tile.className='composer-reference-tile';refs.append(tile);
              }
            }
            field.value=state==='long'||state==='references'?text:'';
            field.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertFromPaste'}));
            if(role!=='guest')window.__fitDeckTest();
            field.blur();window.dispatchEvent(new Event('pv-guest-photos-changed'));
          },{state,text:longPrompt,role});
          await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(done)))));
          const geometry=await page.evaluate(role=>{
            const guest=role==='guest';
            const deck=document.querySelector(guest?'#pv-guest-composer':'#image-composer').getBoundingClientRect();
            const field=document.querySelector(guest?'#pv-guest-prompt':'#image-composer-prompt');
            const cards=[...document.querySelectorAll(guest?'.pv-guest-card':'.lab-welcome-preset')].filter(el=>el.getBoundingClientRect().width>0);
            const title=document.querySelector(guest?'#gate h1':'#lab-welcome-start h2').getBoundingClientRect();
            return {deckTop:deck.top,deckBottom:deck.bottom,deckHeight:deck.height,
              cardBottom:Math.max(...cards.map(el=>el.getBoundingClientRect().bottom)),
              rowBottom:cards[0]?.closest('.inspiration-carousel-shell')?.getBoundingClientRect().bottom,
              cardTop:Math.min(...cards.map(el=>el.getBoundingClientRect().top)),
              cardHeight:cards[0]?.getBoundingClientRect().height,
              baseCardHeight:parseFloat(getComputedStyle(document.querySelector(guest?'.pv-guest-content':'#lab-welcome-start')).getPropertyValue('--pv-welcome-card-height')),
              titleBottom:title.bottom,titleTop:title.top,headerBottom:document.getElementById('studio-header').getBoundingClientRect().bottom,
              font:parseFloat(getComputedStyle(field).fontSize),promptHeight:field.getBoundingClientRect().height,
              scrollWidth:document.documentElement.scrollWidth,value:field.value};
          },role);
          const label=JSON.stringify({role,viewport,state,geometry});
          if(role!=='history'){
            if(state==='empty')restingGeometry=geometry;
            assert.ok(geometry.cardHeight>=geometry.baseCardHeight+20,'Desktop cards are visibly taller than the original row: '+label);
            assert.ok(Math.abs(geometry.cardBottom-geometry.rowBottom)<1,'Taller cards retain the original row bottom: '+label);
            assert.ok(geometry.cardTop>=geometry.titleBottom+23,'Taller cards keep a clear gap below the heading: '+label);
            for(const key of ['titleTop','cardTop','cardBottom'])assert.ok(Math.abs(geometry[key]-restingGeometry[key])<1,
              'Desktop heading/cards stay fixed while the prompt grows: '+key+' '+label);
          }
          assert.ok(geometry.deckBottom<=viewport.height-28,'Generate stays above the browser bottom: '+label);
          assert.ok(geometry.promptHeight<=138,'Long desktop prompts stop at the smaller height: '+label);
          assert.equal(geometry.font,13,'Both desktop views use 13px prompt text: '+label);
          assert.ok(geometry.scrollWidth<=viewport.width+2,'No horizontal overflow: '+label);
          assert.equal(geometry.value,state==='long'||state==='references'?longPrompt:'','Sizing preserves all authored text');
          if(role!=='history')assert.ok(geometry.titleTop>=geometry.headerBottom+14,'Heading remains below navigation: '+label);
          clearance.push({role,viewport,state,gap:Math.round(geometry.deckTop-geometry.cardBottom),height:geometry.deckHeight});
          if(viewport.width===1440&&state==='long'){
            mkdirSync('test-artifacts/prompt-deck',{recursive:true});
            await page.screenshot({path:'test-artifacts/prompt-deck/'+role+'-long.png'});
          }
        }
      }
    }finally{await context.close();}
  }
  console.log('PASS stable desktop Inspiration and compact prompt text: '+JSON.stringify(clearance));

}finally{
  await browser.close();
  await new Promise(done=>server.close(done));
}

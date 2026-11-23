// Real Chromium layout regression for the Image ratio picker, with mocked Lab
// modules and no login, API calls, customer credits or paid generations.
import assert from 'node:assert/strict';
import http from 'node:http';
import {readFileSync,existsSync,mkdirSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {pathToFileURL} from 'node:url';

assert.ok(process.env.PV_PLAYWRIGHT_MODULE,'Missing Playwright module');
const {chromium}=await import(pathToFileURL(process.env.PV_PLAYWRIGHT_MODULE).href);
const root=resolve('.');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const server=http.createServer((req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  const file=resolve(root,'.'+path);
  if(!file.startsWith(root+'/')||!existsSync(file)){res.writeHead(404).end();return;}
  res.setHeader('Content-Type',mime[extname(file)]||'text/plain');
  // The user interface and styles are real, but no live account may initialize.
  if(path==='/lab/lab.js'){res.end('export {};');return;}
  res.end(readFileSync(file));
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const port=server.address().port;
const browser=await chromium.launch({headless:true});
mkdirSync('test-results',{recursive:true});
try{
  for(const width of [1440,390]){
    const context=await browser.newContext({viewport:{width,height:844}});
    const page=await context.newPage();
    try{
      await page.route('https://**/*',route=>route.abort());
      await page.goto('http://127.0.0.1:'+port+'/lab/studio.html?tool=image',{waitUntil:'domcontentloaded'});
      await page.evaluate(async()=>{
        document.body.classList.remove('lab-booting');
        document.body.classList.add('lab-ready');
        document.documentElement.classList.remove('pv-studio-boot-lock','pv-native-lab');
        const splash=document.getElementById('lab-boot');if(splash)splash.hidden=true;
        const app=document.getElementById('app');
        app.hidden=false;
        app.classList.add('image-studio-active');
        document.getElementById('gate').hidden=true;
        document.getElementById('image-studio').hidden=false;
        const deck=document.getElementById('image-composer');
        deck.hidden=false;
        deck.classList.add('pv-editorial-deck');
        const wrap=document.getElementById('image-composer-ratio-shell');
        wrap.hidden=false;
        const native=document.getElementById('image-composer-ratio');
        native.replaceChildren(...['1:1','16:9','9:16','4:3','3:4','3:2','2:3','21:9'].map(value=>new Option(value,value)));
        native.value='16:9';
        native.disabled=false;
        const {createImageRatioPicker}=await import('/lab/image-ratio-picker.js');
        window.__ratioPicker=createImageRatioPicker({root:wrap,select:native});
      });
      const trigger=page.locator('#image-composer-ratio-trigger');
      assert.equal(await trigger.isVisible(),true);
      const before=await trigger.evaluate(button=>{
        const box=button.getBoundingClientRect();
        const icon=button.querySelector('.pv-ratio-preview').getBoundingClientRect();
        const label=button.querySelector('#image-composer-ratio-current').getBoundingClientRect();
        return {width:box.width,height:box.height,left:box.left,top:box.top,
          display:getComputedStyle(button).display,direction:getComputedStyle(button).flexDirection,
          wrapped:getComputedStyle(button).flexWrap,iconY:icon.y+icon.height/2,
          labelY:label.y+label.height/2,labelX:label.x,iconRight:icon.right};
      });
      assert.equal(Math.round(before.width),width===1440?85:58,'Ratio control retains its original toolbar width');
      assert.equal(before.direction,'row','Icon and 16:9 MUST share one horizontal row');
      assert.equal(before.wrapped,'nowrap','Ratio button never wraps text under its icon');
      assert.ok(Math.abs(before.iconY-before.labelY)<3,'Icon and ratio label have the same vertical center');
      assert.ok(before.labelX>=before.iconRight,'The label is to the right of the icon');
      await trigger.click();
      const menu=page.locator('#image-composer-ratio-menu');
      assert.equal(await menu.isVisible(),true);
      const layout=await page.evaluate(()=>{
        const b=document.getElementById('image-composer-ratio-trigger').getBoundingClientRect();
        const m=document.getElementById('image-composer-ratio-menu').getBoundingClientRect();
        return {triggerLeft:b.left,triggerTop:b.top,menuLeft:m.left,menuRight:m.right,menuBottom:m.bottom,
          viewport:innerWidth,title:document.querySelector('.pv-ratio-heading')?.textContent,
          choices:[...document.querySelectorAll('.pv-ratio-option')].map(item=>item.dataset.value),
          selected:document.querySelector('.pv-ratio-option.is-selected')?.dataset.value};
      });
      assert.equal(layout.title,'Aspect ratio');
      assert.equal(layout.selected,'16:9');
      assert.deepEqual(layout.choices,['9:16','3:4','2:3','1:1','4:3','16:9','3:2','21:9']);
      assert.ok(Math.abs(layout.menuLeft-layout.triggerLeft)<2,'Popover aligns with the button left edge');
      assert.ok(layout.menuRight<layout.viewport,'Popover stays inside viewport');
      assert.ok(layout.menuBottom<=layout.triggerTop+1,'Popover opens above the deck');
      await page.screenshot({path:'test-results/pv-ratio-picker-'+width+'.png'});
      await page.locator('.pv-ratio-option[data-value="9:16"]').click();
      assert.equal(await page.locator('#image-composer-ratio').inputValue(),'9:16');
      assert.equal(await page.locator('#image-composer-ratio-current').textContent(),'9:16');
      assert.equal(await menu.isVisible(),false,'Selecting a size closes the menu');
      // PV Still always uses source dimensions; it must not offer an
      // attractive-but-ineffective manual dropdown.
      await page.evaluate(()=>window.__ratioPicker.sync({sourceLocked:true,sourceWidth:900,sourceHeight:1200}));
      assert.equal(await trigger.getAttribute('aria-disabled'),'true');
      assert.equal(await page.locator('#image-composer-ratio-auto').textContent(),'Auto');
      assert.equal(await page.locator('#image-composer-ratio-current').textContent(),'3:4');
      assert.equal(await trigger.getAttribute('aria-haspopup'),null);
      await trigger.click();
      assert.equal(await menu.isVisible(),false,'PV Still cannot open a nonfunctional manual-ratio menu');
      assert.equal(await page.locator('#image-composer-ratio').inputValue(),'9:16','Read-only UI never modifies underlying ratio settings');
      await page.evaluate(()=>window.__ratioPicker.sync({sourceLocked:true,sourceWidth:0,sourceHeight:0}));
      assert.equal(await page.locator('#image-composer-ratio-current').textContent(),'','No photo means no invented source shape');
      await page.evaluate(()=>window.__ratioPicker.sync({sourceLocked:false}));
      assert.equal(await trigger.getAttribute('aria-disabled'),null);
      await trigger.click();
      assert.equal(await menu.isVisible(),true,'Other models recover their normal editable ratio menu');
      console.log('RATIO_MENU_LAYOUT_OK',JSON.stringify({width,before,layout}));
    }finally{await context.close();}
  }
}finally{
  await browser.close();
  await new Promise(done=>server.close(done));
}

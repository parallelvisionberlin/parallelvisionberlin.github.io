// Non-billable integration: actual Character Studio, synthetic account/media responses.
import assert from 'node:assert/strict';
import http from 'node:http';
import {readFileSync,existsSync,mkdirSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(pathToFileURL(process.env.PV_PLAYWRIGHT_MODULE).href);
const root=resolve('.'),image=readFileSync('lab/visuals/character-casting/copper-inertia.webp');
let writes=0,packReads=0,roleReads=0;
const account=`const clerk={isSignedIn:true,session:{id:'account-a'},addListener(fn){this.listener=fn;fn();}};window.changeTestAccount=id=>{clerk.isSignedIn=!!id;clerk.session=id?{id}:null;clerk.listener?.();};export async function loadLabAccount(){return clerk;}`;
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 const send=(body,type='text/javascript')=>{res.setHeader('Content-Type',type);res.end(body)};
 if(req.method!=='GET')writes++;
 if(url.pathname==='/lab/native-account.js')return send(account);
 if(url.pathname==='/lab/session-request.js')return send(`export function createSessionRequest({getSession}){return (path,init={})=>fetch(path,{...init,headers:{'X-Test-Account':getSession()?.id||''}});}`);
 if(url.pathname==='/api/session'){
  roleReads++;
  const owner=req.headers['x-test-account']==='account-a';
  return send(JSON.stringify({owner,customer:!owner,config:{soulTrainingEnabled:true}}),'application/json');
 }
 if(url.pathname==='/api/packs'){
 packReads++;
 const customer=req.headers['x-test-account']==='account-customer';
 if(customer)return send(JSON.stringify({packs:[{id:'pack-c',name:'PVSCENE1|characters|Customer Actor',refs:[{id:'customer-front',characterView:'face-front'}]}]}),'application/json');
 const a=req.headers['x-test-account']==='account-a';
 return send(JSON.stringify({packs:a?[{id:'pack-a',name:'PVSCENE1|characters|Private Test Actor',refs:[{id:'front',characterView:'face-front'},{id:'profile',characterView:'face-side'},{id:'body',characterView:'body-front'},{id:'rear',characterView:'body-back'}]}]:[]}), 'application/json');
 }
 if(url.pathname.startsWith('/api/assets/'))return send(image,'image/webp');
 if(url.pathname==='/lab/studio.html')return send('<h1>Existing Image Studio</h1>','text/html');
 const path=resolve(root,'.'+url.pathname);
 if(!path.startsWith(root+'/')||!existsSync(path)){res.statusCode=404;return res.end()}
 send(readFileSync(path),({'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'})[extname(path)]||'application/octet-stream');
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
mkdirSync('test-results/character-studio',{recursive:true});
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:900}}),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.route('https://**/*',route=>route.abort());
  const readsBefore=packReads,rolesBefore=roleReads;
  await page.goto(base+'/lab/character-studio.html');
  assert.equal(await page.locator('#cs-public-gallery .cs-card').count(),10);
  assert.ok(await page.locator('#cs-public-gallery .cs-card img').evaluateAll(images=>images.every(img=>getComputedStyle(img).objectPosition==='50% 0%')));
  await page.waitForFunction(()=>document.querySelector('#cs-private-track img')?.naturalWidth>0);
  assert.equal(await page.locator('#cs-private-gallery').isVisible(),false);
  assert.equal(packReads-readsBefore,1,'Private library and cover preloaded before the first click');
  await page.locator('#cs-mine-tab').click();
  assert.equal(await page.locator('#cs-private-status').textContent(),'');
  await page.locator('#cs-discover-tab').click();
  await page.locator('#cs-mine-tab').click();
  const actor=page.getByRole('button',{name:'Private Test Actor'});await actor.waitFor();
  assert.equal(roleReads,rolesBefore,'Saved cards render before the optional owner action is checked');
  await actor.click();
  assert.equal(await page.locator('#cs-name').textContent(),'Private Test Actor');
  assert.equal(packReads-readsBefore,1,'The initial Clerk session notification loads the library once');
  await page.locator('#cs-train').waitFor({state:'visible'});
  assert.ok(await page.locator('#cs-train').isVisible());
  assert.deepEqual(await page.locator('#cs-identity span').allTextContents(),['Front','Profile','Full body','Rear']);
  for(const [id,pattern] of [['cs-image',/tool=image&useCharacter=pack-a$/],['cs-video',/tool=video&useCharacter=pack-a$/],['cs-train',/tool=image&trainCharacter=pack-a$/]])assert.match(await page.locator('#'+id).getAttribute('href'),pattern);
  assert.match(page.url(),/view=mine&character=pack-a$/);
  const geometry=await page.evaluate(()=>({client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
  assert.ok(geometry.scroll<=geometry.client+1,'Private identity stays within mobile width');
  await page.screenshot({path:'test-results/character-studio/profile-'+width+'.png'});
  await page.reload();await page.locator('#cs-profile:not([hidden])').waitFor();
  assert.equal(await page.locator('#cs-name').textContent(),'Private Test Actor','Profile deep link restores only the authenticated pack');
  await page.evaluate(()=>window.changeTestAccount('account-b'));
  await page.getByText('Character not available in your account.',{exact:true}).waitFor();
  assert.equal(await page.locator('#cs-profile').isVisible(),false);
  assert.equal(await page.locator('#cs-portrait').getAttribute('src'),null);
  assert.equal(await page.locator('#cs-identity img').count(),0);
  assert.equal(await page.locator('#cs-train').getAttribute('href'),null,'Account changes clear the old private training target');
  await page.evaluate(()=>window.changeTestAccount('account-customer'));
  await page.getByRole('button',{name:'Customer Actor'}).click();
  assert.equal(await page.locator('#cs-train').isVisible(),false);
  assert.equal(await page.locator('#cs-train').getAttribute('href'),null,'Private customer profiles never expose a training target');
  await page.evaluate(()=>window.changeTestAccount(''));
  await page.locator('#cs-signin').waitFor();
  assert.equal(await page.locator('#cs-private-track .cs-card').count(),0);
  await page.goto(base+'/lab/character-studio.html?view=create');
  assert.match(await page.getByRole('link',{name:'Upload photos',exact:true}).getAttribute('href'),/tool=image&createCharacter=1$/);
  await page.locator('#cs-prompt').fill('An adult character with copper hair and freckles');
  await page.getByRole('button',{name:'Continue in Image'}).click();
  assert.match(page.url(),/tool=image&characterDescription=1$/);
  const draft=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('pv-character-description-v1')));
  assert.equal(draft.prompt,'An adult character with copper hair and freckles');assert.ok(Number.isFinite(draft.at));
  assert.deepEqual(errors,[]);await page.close();
  console.log('PASS Character Studio '+width+': profiles, identity views, account isolation/logout, description and existing photo/training handoffs');
 }
 // Hold the original session's response across tab switches and an account change.
 const slow=await browser.newPage();
 await slow.route('https://**/*',route=>route.abort());
 let releaseFirst,started;
 const firstStarted=new Promise(resolve=>{started=resolve});
 const held=new Promise(resolve=>{releaseFirst=resolve});
 let oldReads=0;
 await slow.route('**/api/packs',async route=>{
  if(route.request().headers()['x-test-account']!=='account-a')return route.continue();
  oldReads++;
  started();
  await held;
  await route.fulfill({json:{packs:[{id:'stale',name:'PVSCENE1|characters|Stale Actor',refs:[{id:'old'}]}]}}).catch(()=>{});
 });
 await slow.goto(base+'/lab/character-studio.html');
 await firstStarted;
 await slow.locator('#cs-mine-tab').click();
 await slow.locator('#cs-discover-tab').click();
 await slow.locator('#cs-mine-tab').click();
 assert.equal(oldReads,1,'An early click joins the pending preload');
 await slow.locator('#cs-discover-tab').click();
 await slow.evaluate(()=>window.changeTestAccount('account-customer'));
 await slow.waitForFunction(()=>document.querySelector('#cs-private-track button')?.textContent==='Customer Actor');
 releaseFirst();
 await slow.locator('#cs-mine-tab').click();
 assert.deepEqual(await slow.locator('#cs-private-track button').allTextContents(),['Customer Actor']);
 await slow.evaluate(()=>window.changeTestAccount(''));
 assert.equal(await slow.locator('#cs-private-track img').count(),0);
 await slow.locator('#cs-signin').waitFor();
 await slow.close();
 console.log('PASS slow background load, tab re-entry, account replacement and logout');
 assert.equal(writes,0,'Browsing and preparing handoffs never submits jobs, uploads or training');
}finally{await browser.close();server.close()}

// Role-isolated synthetic browser check, no real partner access or spend.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
const {chromium}=await import(process.env.PV_PLAYWRIGHT_MODULE||'playwright');
const root=resolve('.'),output=resolve('test-results/estero');
await mkdir(output,{recursive:true});
const server=createServer(async(req,res)=>{
 const path=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
 if(!path.startsWith(root+'/'))return res.writeHead(403).end();
 try{res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'})[extname(path)]||'application/octet-stream');res.end(await readFile(path));}
 catch{res.writeHead(404).end();}
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true});
const mock="const listeners=[];const account={isSignedIn:true,user:{id:'u_estero',fullName:'Estero Test'},session:{id:'test',getToken:async()=> 'test'},addListener(fn){listeners.push(fn)},openSignIn(){},async signOut(){this.isSignedIn=false;this.user=null;this.session=null;listeners.forEach(fn=>fn())}};window.mockAccount=account;export async function loadLabAccount(){return account}";
let count=0;
try{
 for(const width of [390,1440]){
  const context=await browser.newContext({viewport:{width,height:900}}),page=await context.newPage();
  const errors=[];let owner=false,allowed=true,waiting=false;
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/native-account.js?**',route=>route.fulfill({contentType:'text/javascript',body:mock}));
  await page.route('https://parallel-vision-lab.parallelvision.workers.dev/**',route=>{
   const path=new URL(route.request().url()).pathname;
   const send=(data,status=200)=>route.fulfill({status,contentType:'application/json',body:JSON.stringify(data)});
   if(path==='/api/session')return send({owner,customer:!owner,accountClosed:false,balanceCredits:0,partnerDashboard:allowed&&!owner?{slug:'estero-estudio',name:'Estero Estudio'}:null});
   if(path==='/api/customer/partner'||path==='/api/admin/partners/estero-estudio'){
    if(!allowed||owner!==path.startsWith('/api/admin/'))return send({error:'Denied'},403);
    if(waiting)return send({workspace:{slug:'estero-estudio',name:'Estero Estudio'},ownerView:true,awaitingPartner:true});
    return send({workspace:{slug:'estero-estudio',name:'Estero Estudio'},ownerView:owner,
      shareUrl:'https://pvlab.studio/?ref=ABCDEFGH',referralUrl:'https://pvlab.studio/?ref=ABCDEFGH',
      totals:{registered:1,payingCustomers:1,activeSubscriptions:0,purchases:2},
      customers:[{registeredAt:Date.now(),email:'buyer@example.test',paid:1,subscribed:0,purchases:2,closed:0}],nextOffset:null,commissions:null});
   }
   return send({error:'Not found'},404);
  });
  await page.goto(origin+'/lab/estero-estudio.html');
  assert.match(page.url(),/\/lab\/estero-estudio\.html$/);count++;
  await page.locator('#estero-shell:not([hidden])').waitFor();
  assert.equal(await page.locator('#estero-registered').textContent(),'1');count++;
  assert.equal(await page.getByRole('tab').count(),5);count++;
  assert.equal(await page.getByRole('tab',{name:'Resumen'}).isVisible(),true);count++;
  assert.equal(await page.evaluate(()=>{const y=[...document.querySelectorAll('.estero-tabs [role=tab]')].map(el=>el.getBoundingClientRect().top);return Math.max(...y)-Math.min(...y)<4;}),true,'All 5 partner tabs must remain in one row');count++;
  assert.equal(await page.locator('.estero-metrics strong').first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize)<=41),true);count++;
  assert.equal(await page.getByRole('link',{name:'Entrar al estudio'}).count(),0);count++;
  assert.equal(await page.locator('.estero-tools').count(),0);count++;
  assert.equal(await page.locator('#estero-referral-url').inputValue(),'https://pvlab.studio/?ref=ABCDEFGH');count++;
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);count++;
  await page.locator('#account-menu summary').click();
  assert.equal(await page.locator('[data-account-partner]').isVisible(),true);count++;
  await page.locator('#account-menu summary').click();
  await page.getByRole('tab',{name:'Clientes'}).click();
  await page.waitForFunction(()=>document.getElementById('estero-client-rows').textContent.includes('buyer@example.test'));count++;
  await page.getByRole('tab',{name:'Comisiones'}).click();
  assert.match(await page.locator('#estero-comisiones').textContent(),/Acuerdo comercial por definir/);count++;
  await page.getByRole('tab',{name:'Guía'}).click();
  assert.equal(await page.locator('.estero-guide-grid article').count(),4);count++;
  assert.equal(await page.locator('[data-partner-payouts]').count(),0);count++;
  assert.equal(await page.locator('#estero-comisiones').textContent().then(x=>/50%|20%|45%/.test(x)),false);count++;
  await page.getByRole('tab',{name:'Resumen'}).click();
  await page.screenshot({path:output+'/partner-'+width+'.png',fullPage:true});
  owner=true;waiting=true;await page.reload();
  await page.locator('#estero-shell:not([hidden])').waitFor();
  assert.match(await page.locator('#partner-status').textContent(),/debe iniciar sesión/);count++;
  assert.equal(await page.locator('#estero-copy').isDisabled(),true);count++;
  waiting=false;await page.reload();
  await page.locator('#estero-shell:not([hidden])').waitFor();
  assert.equal(await page.locator('#estero-registered').textContent(),'1');count++;
  await page.screenshot({path:output+'/owner-'+width+'.png',fullPage:true});
  allowed=false;await page.reload();
  await page.waitForFunction(()=>document.getElementById('partner-status').textContent.includes('no tiene acceso'));
  assert.equal(await page.locator('#estero-shell').isHidden(),true);count++;
  assert.deepEqual(errors,[]);count++;
  await context.close();
 }
 console.log(count+' Estero Estudio synthetic browser assertions passed');
}finally{await browser.close();await new Promise(ok=>server.close(ok));}

#!/usr/bin/env node
// PV LAB partner deck scaffolder. Reuses the reviewed Teran layout and shared
// controller/styles; never grants access, money, credits or commission rights.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
const [alias,name,email]=process.argv.slice(2);
const normalized=(email||'').trim().toLowerCase();
if(!/^[a-z][a-z0-9-]{1,26}$/.test(alias||'')||!/^[\p{L}0-9 .&'-]{3,70}$/u.test(name||'')||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized||'')){
  console.error('Usage: node scripts/scaffold-pvlab-partner.mjs <slug> "<Studio Name>" <verified-email>');
  process.exitCode=2;
}else{
  const studio=alias+'-studio';
  const root=new URL('../',import.meta.url).pathname;
  const safeName=name.replaceAll('&','&amp;');
  const p1=join(root,'lab',studio+'.html'),p2=join(root,'lab',alias+'.html');
  if(existsSync(p1)||existsSync(p2)){console.error('A partner page already exists. No files overwritten.');process.exitCode=3;}
  else{
    const html=readFileSync(join(root,'lab/teran-studio.html'),'utf8')
      .replaceAll('TERAN STUDIO',name.toUpperCase())
      .replaceAll('Teran Studio',safeName)
      .replace('<h1 id="partner-title">Teran <em>Studio.</em></h1>','<h1 id="partner-title">'+safeName+'</h1>')
      .replaceAll('data-partner-workspace="teran-studio"','data-partner-workspace="'+studio+'"')
      .replaceAll('data-partner-alias="teran"','data-partner-alias="'+alias+'"');
    const short=readFileSync(join(root,'lab/teran.html'),'utf8')
      .replaceAll('TERAN STUDIO',name.toUpperCase())
      .replaceAll('Teran Studio',name)
      .replaceAll("resolvePartnerLink('teran')","resolvePartnerLink('"+alias+"')")
      .replaceAll('enlace de Tony','enlace del colaborador')
      .replaceAll('Tony debe entrar','El colaborador debe entrar');
    writeFileSync(p1,html,{flag:'wx'});writeFileSync(p2,short,{flag:'wx'});
    const hash=createHash('sha256').update(normalized).digest('hex');
    console.log('Created lab/'+studio+'.html and lab/'+alias+'.html');
    console.log('Next: add approved email hash to lab-worker/partner-dashboard.mjs, authorized Worker route, Owner and account menu links, and the two /_redirects short paths.');
    console.log('Partner registry: {workspace:Object.freeze({slug:'+JSON.stringify(studio)+',name:'+JSON.stringify(name)+'}),alias:'+JSON.stringify(alias)+',emailHash:'+JSON.stringify(hash)+'}');
    console.log('Run access tests and separate Worker/Pages releases. Verify the personal code and auth before emailing. No financial agreement is created.');
  }
}

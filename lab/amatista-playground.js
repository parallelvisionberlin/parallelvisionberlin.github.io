import {loadLabAccount} from './native-account.js?v=20261012-unified-header1&studioAuth=20261015-1';
import {createSessionRequest} from './session-request.js?v=20260927-auth1&studioAuth=20261015-1';
import {createAccountMenu} from './account-menu.js?v=20261126-teran1';

const $=id=>document.getElementById(id);
const slug='amatista-playground';
const menu=createAccountMenu($('account-menu'));
let clerk=null,revision=0,customerRequest=0,customerOffset=null,clients=[],filter='all',searchDelay=null,ownerWaiting=false,basePath='',customerLoaded=false,customerLoading=false,customerError=false;
const customerCache=new Map();
const cacheTTL=30000;
const customerKey=()=>JSON.stringify([filter,$('opal-search').value.trim().toLowerCase()]);
function saveCustomers(key){customerCache.set(key,{clients:[...clients],offset:customerOffset,at:Date.now()});}
function restoreCustomers(key){let cached=customerCache.get(key);if(!cached||Date.now()-cached.at>cacheTTL){const all=customerCache.get(JSON.stringify(['all','']));if(!all||all.offset!==null||Date.now()-all.at>cacheTTL)return false;const [kind,q]=JSON.parse(key);if(q)return false;cached={at:all.at,offset:null,clients:all.clients.filter(p=>(kind==='all'||(kind==='registered'&&!p.paid)||(kind==='paying'&&p.paid)||(kind==='subscribed'&&p.subscribed))&&(!q||(!p.closed&&typeof p.email==='string'&&p.email.toLowerCase().includes(q))))};}clients=[...cached.clients];customerOffset=cached.offset;customerLoaded=true;customerError=false;return true;}
const request=createSessionRequest({baseUrl:'https://parallel-vision-lab.parallelvision.workers.dev',getSession:()=>clerk?.session});

async function api(path){
  const response=await request(path),body=await response.json().catch(()=>({}));
  if(!response.ok)throw Error(response.status===403?'Esta cuenta no tiene acceso a Amatista Studio.':body.error||'No pudimos cargar este espacio.');
  return body;
}
function status(message){$('partner-status').textContent=message;}
function clearLink(){
  $('opal-referral-url').value='';$('opal-invite-url').value='';
  $('opal-copy').disabled=true;$('opal-invite-copy').disabled=true;
  $('opal-copy-status').textContent='';$('opal-invite-status').textContent='';
}
function setLink(value){
  const url=new URL(value);
  const validBranded=url.origin==='https://pvlab.studio'&&url.pathname==='/amatista'&&!url.search&&!url.hash;
  const validPersonal=['https://pvlab.studio','https://www.pvlab.studio'].includes(url.origin)&&url.pathname==='/'&&
    /^[A-HJ-NP-Z2-9]{8}$/.test(url.searchParams.get('ref')||'');
  if(url.username||url.password||!(validBranded||validPersonal))
    throw Error('El enlace todavía no está disponible.');
  $('opal-referral-url').value=url.href;$('opal-invite-url').value=url.href;
  $('opal-copy').disabled=false;$('opal-invite-copy').disabled=false;
}
async function copyLink(target){
  const value=$('opal-referral-url').value,notice=$(target);
  if(!value)return;
  try{await navigator.clipboard.writeText(value);notice.textContent='Enlace copiado.';}
  catch{
    $('opal-referral-url').focus({preventScroll:true});$('opal-referral-url').select();
    notice.textContent='Selecciona y copia el enlace.';
  }
}
$('opal-copy').onclick=()=>copyLink('opal-copy-status');
$('opal-invite-copy').onclick=()=>copyLink('opal-invite-status');

const tabs=[...document.querySelectorAll('[data-opal-view]')];
function showView(name,write=true){
  if(!['inicio','clientes','invitaciones','comisiones','guia'].includes(name))name='inicio';
  for(const tab of tabs){const selected=tab.dataset.opalView===name;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;}
  for(const section of document.querySelectorAll('.opal-view'))section.hidden=section.id!=='opal-'+name;
  if(write){const url=new URL(location.href);url.hash=name==='inicio'?'':name;history.replaceState(null,'',url);}
  if(name==='clientes'&&!ownerWaiting&&basePath&&!customerLoading){if(!customerLoaded||!restoreCustomers(customerKey()))void loadCustomers();else {$('opal-client-status').textContent='';renderClients();}}
}
for(const tab of tabs){
  tab.onclick=()=>showView(tab.dataset.opalView);
  tab.addEventListener('keydown',event=>{
    let index=tabs.indexOf(tab);
    if(event.key==='ArrowRight')index=(index+1)%tabs.length;
    else if(event.key==='ArrowLeft')index=(index+tabs.length-1)%tabs.length;
    else if(event.key==='Home')index=0;
    else if(event.key==='End')index=tabs.length-1;
    else return;
    event.preventDefault();tabs[index].focus();showView(tabs[index].dataset.opalView);
  });
}
window.addEventListener('hashchange',()=>showView(location.hash.slice(1),false));

const date=n=>n?new Date(n).toLocaleDateString('es',{day:'numeric',month:'short',year:'numeric'}):'—';
function drawTotals(data){
  for(const [id,key] of [['opal-registered','registered'],['opal-paying','payingCustomers'],['opal-subscribed','activeSubscriptions'],['opal-purchases','purchases']])
    $(id).textContent=Number(data?.[key]||0).toLocaleString('es');
}
function renderClients(){
  const tbody=$('opal-client-rows');tbody.replaceChildren();
  for(const person of clients){
    const row=tbody.insertRow();
    const label=person.closed?'Cuenta cerrada':person.email||'Correo pendiente de verificación';
    const kind=person.closed?'Cerrada':person.subscribed?'Suscripción activa':person.paid?'De pago':'Registrada';
    for(const value of [label,date(person.registeredAt),kind,String(person.purchases||0)])
      row.insertCell().textContent=value;
  }
  if(!clients.length&&(ownerWaiting||customerLoaded)){
    const cell=tbody.insertRow().insertCell();
    cell.colSpan=4;cell.textContent=ownerWaiting?'La cuenta de Amatista todavía no está activa.':'Aún no hay contactos con este filtro.';
  }
  $('opal-client-count').textContent=customerLoaded?clients.length+' contactos mostrados':'';
  $('opal-more').disabled=ownerWaiting||customerLoading||customerError||customerOffset===null;
}
function queryPath(offset=0){
  const params=new URLSearchParams({filter,offset:String(offset)});
  params.set('workspace',slug);
  const q=$('opal-search').value.trim();if(q)params.set('q',q);
  return basePath+'?'+params.toString();
}
async function loadCustomers(more=false){
  if(ownerWaiting||!basePath)return;
  if(more&&customerLoading)return;
  const token=++customerRequest,rev=revision,key=customerKey();
  const offset=more?customerOffset:0;
  if(offset===null)return;
  if(!more&&restoreCustomers(key)){customerLoading=false;$('opal-client-status').textContent='';renderClients();return;}
  customerLoading=true;customerError=false;
  $('opal-client-status').textContent='Cargando contactos…';
  if(!more){clients=[];customerOffset=null;customerLoaded=false;}
  renderClients();
  try{
    const data=await api(queryPath(offset));
    if(token!==customerRequest||rev!==revision)return;
    if(data.workspace?.slug!==slug)throw Error('Acceso no válido.');
    clients=more?[...clients,...data.customers]:data.customers;
    customerOffset=data.nextOffset;customerLoaded=true;customerLoading=false;saveCustomers(key);renderClients();
    $('opal-client-status').textContent='';
  }catch(error){
    if(token===customerRequest&&rev===revision){customerLoading=false;customerError=true;customerCache.clear();clients=[];customerOffset=null;customerLoaded=false;$('opal-client-status').textContent=error.message;renderClients();}
  }
}
for(const button of document.querySelectorAll('[data-opal-filter]'))button.onclick=()=>{
  if(filter===button.dataset.opalFilter)return;
  clearTimeout(searchDelay);filter=button.dataset.opalFilter;
  for(const item of document.querySelectorAll('[data-opal-filter]'))item.setAttribute('aria-pressed',String(item===button));
  void loadCustomers();
};
$('opal-search').oninput=()=>{clearTimeout(searchDelay);++customerRequest;customerLoading=true;customerLoaded=false;customerError=false;clients=[];customerOffset=null;$('opal-client-status').textContent='Buscando contactos…';renderClients();searchDelay=setTimeout(()=>void loadCustomers(),280);};
$('opal-more').onclick=()=>void loadCustomers(true);
for(const button of document.querySelectorAll('[data-opal-jump]')){
  button.onclick=()=>{
    const target=button.dataset.opalJump;
    const requestedFilter=button.dataset.opalFilterJump;
    if(requestedFilter&&filter!==requestedFilter){
      filter=requestedFilter;
      for(const item of document.querySelectorAll('[data-opal-filter]'))
        item.setAttribute('aria-pressed',String(item.dataset.opalFilter===filter));
      // Force a refreshed request with the chosen filter, never reuse previous rows.
      clearTimeout(searchDelay);++customerRequest;clients=[];customerOffset=null;customerLoaded=false;customerLoading=false;
    }
    showView(target);
  };
}
function activityItems(node,people,empty){
  node.replaceChildren();
  if(!people.length){const p=document.createElement('p');p.textContent=empty;node.append(p);return;}
  for(const person of people.slice(0,4)){
    const item=document.createElement('div');item.className='opal-activity-row';
    const label=document.createElement('span');
    label.textContent=person.closed?'Cuenta cerrada':person.email||'Correo pendiente';
    const when=document.createElement('small');when.textContent=date(person.registeredAt);
    item.append(label,when);node.append(item);
  }
}
function drawRecent(data){
  const people=Array.isArray(data)?data:[];
  activityItems($('opal-latest-signups'),people,'Todavía no hay registros.');
  activityItems($('opal-latest-purchases'),people.filter(p=>p.paid),'Todavía no hay clientes de pago.');
}

function reset(){
  ++customerRequest;clearTimeout(searchDelay);
  ownerWaiting=false;basePath='';clients=[];customerOffset=null;filter='all';customerCache.clear();customerLoaded=false;customerLoading=false;customerError=false;
  $('opal-search').value='';
  for(const button of document.querySelectorAll('[data-opal-filter]'))button.setAttribute('aria-pressed',String(button.dataset.opalFilter==='all'));
  $('opal-shell').hidden=true;
  $('opal-client-status').textContent='';
  drawTotals(null);clearLink();renderClients();drawRecent([]);menu.update();
}
async function refresh(){
  const current=++revision;reset();
  if(!clerk?.isSignedIn){
    $('partner-signin').hidden=false;$('partner-signin').disabled=false;
    status('Inicia sesión para acceder a tu espacio privado.');
    return;
  }
  $('partner-signin').hidden=true;status('Comprobando la cuenta y los permisos…');
  try{
    const profile=await api('/api/session');if(current!==revision)return;
    menu.update({signed:true,user:clerk.user,profile});
    basePath=profile.owner===true?'/api/admin/partners/'+slug:'/api/customer/partner';
    const url=basePath+(profile.owner===true?'':'?workspace='+slug);
    const data=await api(url);
    if(current!==revision)return;
    if(data.workspace?.slug!==slug)throw Error('No tienes acceso a este espacio.');
    ownerWaiting=data.awaitingPartner===true;
    menu.update({signed:true,user:clerk.user,profile:{...profile,partnerDashboard:data.workspace}});
    drawTotals(data.totals);
    drawRecent(data.customers);
    if(!ownerWaiting){clients=data.customers;customerOffset=data.nextOffset;customerLoaded=true;saveCustomers(customerKey());renderClients();}
    if(ownerWaiting){
      for(const id of ['opal-registered','opal-paying','opal-subscribed','opal-purchases'])$(id).textContent='—';
    }else{
      try{setLink(data.shareUrl||data.referralUrl);}
      catch{
        clearLink();
        $('opal-copy-status').textContent='Enlace pendiente de activación.';
        $('opal-invite-status').textContent='Enlace pendiente de activación.';
      }
    }
    $('opal-shell').hidden=false;
    showView(location.hash.slice(1),false);
    if(ownerWaiting)status('Vista de administrador disponible. Amatista debe iniciar sesión con su correo verificado para activar su red y su enlace.');
    else status('');
    if(current===revision&&ownerWaiting)renderClients();
  }catch(error){if(current===revision){$('opal-shell').hidden=true;status(error.message);}}
}
$('partner-signin').onclick=()=>clerk?.openSignIn();
$('partner-signout').onclick=async()=>{
  ++revision;reset();status('Cerrando sesión…');
  try{await clerk?.signOut();await refresh();}catch{status('No se pudo cerrar sesión. Vuelve a intentarlo.');}
};
window.addEventListener('pagehide',()=>{++revision;reset();});
window.addEventListener('pageshow',event=>{if(event.persisted)void refresh();});
function accountKey(){
  return JSON.stringify([!!clerk?.isSignedIn,clerk?.user?.id||null,clerk?.session?.id||null,clerk?.user?.primaryEmailAddressId||null,
    (clerk?.user?.emailAddresses||[]).map(v=>[v.id,v.emailAddress,v.verification?.status])]);
}
try{
  clerk=await loadLabAccount();let key=accountKey();
  clerk.addListener(()=>{const next=accountKey();if(next===key)return;key=next;void refresh();});
  await refresh();
}catch{status('No pudimos cargar el inicio de sesión. Recarga la página.');}

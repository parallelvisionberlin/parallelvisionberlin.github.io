import {loadLabAccount} from './native-account.js?v=20261012-unified-header1&studioAuth=20261015-1';
import {createSessionRequest} from './session-request.js?v=20260927-auth1&studioAuth=20261015-1';
import {createAccountMenu} from './account-menu.js?v=20261124-estero1';

const $=id=>document.getElementById(id);
const slug='estero-estudio';
const menu=createAccountMenu($('account-menu'));
let clerk=null,revision=0,customerRequest=0,customerOffset=null,clients=[],filter='all',searchDelay=null,ownerWaiting=false,basePath='';
const request=createSessionRequest({baseUrl:'https://parallel-vision-lab.parallelvision.workers.dev',getSession:()=>clerk?.session});

async function api(path){
  const response=await request(path),body=await response.json().catch(()=>({}));
  if(!response.ok)throw Error(response.status===403?'Esta cuenta no tiene acceso a Estero Estudio.':body.error||'No pudimos cargar este espacio.');
  return body;
}
function status(message){$('partner-status').textContent=message;}
function clearLink(){
  $('estero-referral-url').value='';$('estero-invite-url').value='';
  $('estero-copy').disabled=true;$('estero-invite-copy').disabled=true;
  $('estero-copy-status').textContent='';$('estero-invite-status').textContent='';
}
function setLink(value){
  const url=new URL(value);
  // Estero receives only his own code after verified account sign-in.
  // Do not advertise a vanity alias until its exact redirect is verified in production.
  const validPersonal=['https://pvlab.studio','https://www.pvlab.studio'].includes(url.origin)&&url.pathname==='/'&&
    url.searchParams.size===1&&/^[A-HJ-NP-Z2-9]{8}$/.test(url.searchParams.get('ref')||'');
  if(url.username||url.password||!validPersonal)
    throw Error('El enlace todavía no está disponible.');
  $('estero-referral-url').value=url.href;$('estero-invite-url').value=url.href;
  $('estero-copy').disabled=false;$('estero-invite-copy').disabled=false;
}
async function copyLink(target){
  const value=$('estero-referral-url').value,notice=$(target);
  if(!value)return;
  try{await navigator.clipboard.writeText(value);notice.textContent='Enlace copiado.';}
  catch{
    $('estero-referral-url').focus({preventScroll:true});$('estero-referral-url').select();
    notice.textContent='Selecciona y copia el enlace.';
  }
}
$('estero-copy').onclick=()=>copyLink('estero-copy-status');
$('estero-invite-copy').onclick=()=>copyLink('estero-invite-status');

const tabs=[...document.querySelectorAll('[data-estero-view]')];
function showView(name,write=true){
  if(!['inicio','clientes','invitaciones','comisiones','guia'].includes(name))name='inicio';
  for(const tab of tabs){const selected=tab.dataset.esteroView===name;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;}
  for(const section of document.querySelectorAll('.estero-view'))section.hidden=section.id!=='estero-'+name;
  if(write){const url=new URL(location.href);url.hash=name==='inicio'?'':name;history.replaceState(null,'',url);}
  if(name==='clientes'&&!ownerWaiting&&basePath&&clients.length===0)void loadCustomers();
}
for(const tab of tabs){
  tab.onclick=()=>showView(tab.dataset.esteroView);
  tab.addEventListener('keydown',event=>{
    let index=tabs.indexOf(tab);
    if(event.key==='ArrowRight')index=(index+1)%tabs.length;
    else if(event.key==='ArrowLeft')index=(index+tabs.length-1)%tabs.length;
    else if(event.key==='Home')index=0;
    else if(event.key==='End')index=tabs.length-1;
    else return;
    event.preventDefault();tabs[index].focus();showView(tabs[index].dataset.esteroView);
  });
}
window.addEventListener('hashchange',()=>showView(location.hash.slice(1),false));

const date=n=>n?new Date(n).toLocaleDateString('es',{day:'numeric',month:'short',year:'numeric'}):'—';
function drawTotals(data){
  for(const [id,key] of [['estero-registered','registered'],['estero-paying','payingCustomers'],['estero-subscribed','activeSubscriptions'],['estero-purchases','purchases']])
    $(id).textContent=Number(data?.[key]||0).toLocaleString('es');
}
function renderClients(){
  const tbody=$('estero-client-rows');tbody.replaceChildren();
  for(const person of clients){
    const row=tbody.insertRow();
    const label=person.closed?'Cuenta cerrada':person.email||'Correo pendiente de verificación';
    const kind=person.closed?'Cerrada':person.subscribed?'Suscripción activa':person.paid?'De pago':'Registrada';
    for(const value of [label,date(person.registeredAt),kind,String(person.purchases||0)])
      row.insertCell().textContent=value;
  }
  if(!clients.length){
    const cell=tbody.insertRow().insertCell();
    cell.colSpan=4;cell.textContent=ownerWaiting?'La cuenta de Estero todavía no está activa.':'Aún no hay contactos con este filtro.';
  }
  $('estero-client-count').textContent=clients.length+' contactos mostrados';
  $('estero-more').disabled=ownerWaiting||customerOffset===null;
}
function queryPath(offset=0){
  const params=new URLSearchParams({filter,offset:String(offset)});
  const q=$('estero-search').value.trim();if(q)params.set('q',q);
  return basePath+'?'+params.toString();
}
async function loadCustomers(more=false){
  if(ownerWaiting||!basePath)return;
  const token=++customerRequest,rev=revision;
  const offset=more?customerOffset:0;
  if(offset===null)return;
  $('estero-client-status').textContent='Cargando contactos…';$('estero-more').disabled=true;
  if(!more){clients=[];customerOffset=null;renderClients();}
  try{
    const data=await api(queryPath(offset));
    if(token!==customerRequest||rev!==revision)return;
    if(data.workspace?.slug!==slug)throw Error('Acceso no válido.');
    clients=more?[...clients,...data.customers]:data.customers;
    customerOffset=data.nextOffset;renderClients();
    $('estero-client-status').textContent='';
  }catch(error){
    if(token===customerRequest&&rev===revision){$('estero-client-status').textContent=error.message;renderClients();}
  }
}
for(const button of document.querySelectorAll('[data-estero-filter]'))button.onclick=()=>{
  if(filter===button.dataset.esteroFilter)return;
  filter=button.dataset.esteroFilter;
  for(const item of document.querySelectorAll('[data-estero-filter]'))item.setAttribute('aria-pressed',String(item===button));
  void loadCustomers();
};
$('estero-search').oninput=()=>{clearTimeout(searchDelay);++customerRequest;searchDelay=setTimeout(()=>void loadCustomers(),280);};
$('estero-more').onclick=()=>void loadCustomers(true);
for(const button of document.querySelectorAll('[data-estero-jump]')){
  button.onclick=()=>{
    const target=button.dataset.esteroJump;
    const requestedFilter=button.dataset.esteroFilterJump;
    if(requestedFilter&&filter!==requestedFilter){
      filter=requestedFilter;
      for(const item of document.querySelectorAll('[data-estero-filter]'))
        item.setAttribute('aria-pressed',String(item.dataset.esteroFilter===filter));
      // Force a refreshed request with the chosen filter, never reuse previous rows.
      ++customerRequest;clients=[];customerOffset=null;
    }
    showView(target);
  };
}
function activityItems(node,people,empty){
  node.replaceChildren();
  if(!people.length){const p=document.createElement('p');p.textContent=empty;node.append(p);return;}
  for(const person of people.slice(0,4)){
    const item=document.createElement('div');item.className='estero-activity-row';
    const label=document.createElement('span');
    label.textContent=person.closed?'Cuenta cerrada':person.email||'Correo pendiente';
    const when=document.createElement('small');when.textContent=date(person.registeredAt);
    item.append(label,when);node.append(item);
  }
}
function drawRecent(data){
  const people=Array.isArray(data)?data:[];
  activityItems($('estero-latest-signups'),people,'Todavía no hay registros.');
  activityItems($('estero-latest-purchases'),people.filter(p=>p.paid),'Todavía no hay clientes de pago.');
}

function reset(){
  ++customerRequest;clearTimeout(searchDelay);
  ownerWaiting=false;basePath='';clients=[];customerOffset=null;filter='all';
  $('estero-search').value='';
  for(const button of document.querySelectorAll('[data-estero-filter]'))button.setAttribute('aria-pressed',String(button.dataset.esteroFilter==='all'));
  $('estero-shell').hidden=true;
  $('estero-client-status').textContent='';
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
    if(ownerWaiting){
      for(const id of ['estero-registered','estero-paying','estero-subscribed','estero-purchases'])$(id).textContent='—';
    }else{
      try{setLink(data.shareUrl||data.referralUrl);}
      catch{
        clearLink();
        $('estero-copy-status').textContent='Enlace pendiente de activación.';
        $('estero-invite-status').textContent='Enlace pendiente de activación.';
      }
    }
    $('estero-shell').hidden=false;
    showView(location.hash.slice(1),false);
    if(ownerWaiting)status('Vista de administrador disponible. Estero debe iniciar sesión con su correo verificado para activar su red y su enlace.');
    else status('');
    if(current===revision&&ownerWaiting)renderClients();
  }catch(error){if(current===revision){$('estero-shell').hidden=true;status(error.message);}}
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

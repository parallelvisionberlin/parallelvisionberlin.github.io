// Visual ratio picker for the web Image deck. The existing select remains the
// single source of truth for model limits, automatic ratio, billing and quotes.
export function ratioShape(value,label=''){
  const match=String(value==='auto'||value==='source'?label:value).match(/(\d+)\s*:\s*(\d+)/);
  if(!match)return {width:17,height:11};
  const width=Number(match[1]),height=Number(match[2]);
  if(!width||!height)return {width:17,height:11};
  const scale=Math.min(19/width,14/height);
  return {width:Math.max(5,Math.round(width*scale)),height:Math.max(5,Math.round(height*scale))};
}

export function createImageRatioPicker({root,select}={}){
  if(!root||!select)return {sync(){}};
  const trigger=root.querySelector('#image-composer-ratio-trigger');
  const caption=root.querySelector('#image-composer-ratio-current');
  const icon=root.querySelector('#image-composer-ratio-icon');
  const menu=root.querySelector('#image-composer-ratio-menu');
  if(!trigger||!caption||!icon||!menu)return {sync(){}};
  let signature='';
  const choices=()=>[...select.options].filter(option=>!option.hidden);
  const activeChoice=()=>choices().find(option=>option.value===select.value);
  // Display-only order matches the reference design. Never add or remove a
  // ratio: the original model-specific <select> defines the actual choices.
  const visualOrder=['9:16','3:4','2:3','1:1','4:3','16:9','3:2','21:9'];
  const menuChoices=()=>choices().sort((a,b)=>{
    const rank=option=>{const index=visualOrder.indexOf(option.value);return index<0?99:index;};
    return rank(a)-rank(b);
  });
  const setShape=(element,value,label)=>{
    const shape=ratioShape(value,label);
    element.style.width=shape.width+'px';
    element.style.height=shape.height+'px';
  };
  const close=()=>{
    if(menu.hidden)return;
    menu.hidden=true;
    trigger.setAttribute('aria-expanded','false');
  };
  const selectValue=(value,keyboard=false)=>{
    if(select.disabled||!choices().some(option=>option.value===value&&!option.disabled))return;
    const changed=select.value!==value;
    select.value=value;
    // Forward to the existing composer mirror, then to the real ratio selector.
    if(changed){
      select.dispatchEvent(new Event('input',{bubbles:true}));
      select.dispatchEvent(new Event('change',{bubbles:true}));
    }
    close();
    sync();
    if(keyboard)trigger.focus({preventScroll:true});
  };
  function sync(){
    const opts=menuChoices();
    const key=opts.map(option=>[option.value,option.textContent,option.disabled]).join('|');
    if(key!==signature){
      signature=key;
      const heading=document.createElement('div');
      heading.className='pv-ratio-heading';
      heading.textContent='Aspect ratio';
      heading.setAttribute('role','presentation');
      menu.replaceChildren(heading,...opts.map(option=>{
        const item=document.createElement('button');
        item.type='button';
        item.className='pv-ratio-option';
        item.setAttribute('role','option');
        item.dataset.value=option.value;
        item.disabled=option.disabled;
        item.setAttribute('aria-label',option.textContent.trim());
        const preview=document.createElement('span');
        preview.className='pv-ratio-preview';
        preview.setAttribute('aria-hidden','true');
        const shape=document.createElement('span');
        shape.className='pv-ratio-shape';
        shape.setAttribute('aria-hidden','true');
        setShape(shape,option.value,option.textContent);
        preview.append(shape);
        const text=document.createElement('span');
        text.className='pv-ratio-name';
        text.textContent=option.textContent;
        const check=document.createElement('span');
        check.className='pv-ratio-check';
        check.textContent='✓';
        check.setAttribute('aria-hidden','true');
        item.append(preview,text,check);
        item.addEventListener('click',event=>selectValue(option.value,event.detail===0));
        return item;
      }));
    }
    const current=activeChoice();
    caption.textContent=current?.value==='source'?'Auto':current?.value==='auto'?(current?.textContent.match(/\d+\s*:\s*\d+/)?.[0]||'Auto'):current?.value||select.value||'16:9';
    trigger.title=current?.textContent?.trim()||'Aspect ratio';
    trigger.disabled=select.disabled||root.hidden||!opts.length;
    setShape(icon,current?.value||'16:9',current?.textContent||'');
    for(const item of menu.querySelectorAll('.pv-ratio-option')){
      const active=item.dataset.value===select.value;
      item.classList.toggle('is-selected',active);
      item.setAttribute('aria-selected',String(active));
    }
    if(trigger.disabled)close();
  }
  const focusOption=index=>{
    const buttons=[...menu.querySelectorAll('.pv-ratio-option:not(:disabled)')];
    if(buttons.length)buttons[(index+buttons.length)%buttons.length].focus();
  };
  const positionMenu=()=>{
    // Keep the upward-opening menu fully on screen, including narrow phones.
    const anchor=root.getBoundingClientRect();
    menu.style.maxHeight=Math.max(100,Math.min(334,Math.floor(anchor.top-14)))+'px';
    // Anchor the left edge to the toolbar button, as in the reference.
    // Shift only when a narrow viewport would clip the menu.
    menu.style.right='auto';
    menu.style.left='0';
    const popup=menu.getBoundingClientRect();
    const left=Math.max(8,Math.min(popup.left,window.innerWidth-popup.width-8));
    menu.style.left=(left-anchor.left)+'px';
  };
  const open=(keyboard=false)=>{
    if(trigger.disabled)return;
    sync();
    menu.hidden=false;
    trigger.setAttribute('aria-expanded','true');
    positionMenu();
    if(keyboard){
      const options=[...menu.querySelectorAll('.pv-ratio-option:not(:disabled)')];
      const selected=options.findIndex(button=>button.dataset.value===select.value);
      focusOption(Math.max(selected,0));
    }
  };
  trigger.addEventListener('click',()=>menu.hidden?open(false):close());
  trigger.addEventListener('keydown',event=>{
    if(['ArrowDown','ArrowUp','Enter',' '].includes(event.key)){
      event.preventDefault();
      if(menu.hidden)open(true);
      else if(event.key==='ArrowUp'||event.key==='ArrowDown')
        focusOption(event.key==='ArrowUp'?-1:1);
    }
  });
  menu.addEventListener('keydown',event=>{
    if(event.key==='Escape'){
      event.preventDefault();close();trigger.focus();return;
    }
    const buttons=[...menu.querySelectorAll('.pv-ratio-option:not(:disabled)')];
    const index=buttons.indexOf(document.activeElement);
    if(event.key==='ArrowDown'||event.key==='ArrowUp'||event.key==='Home'||event.key==='End'){
      event.preventDefault();
      const target=event.key==='Home'?0:event.key==='End'?buttons.length-1:index+(event.key==='ArrowUp'?-1:1);
      focusOption(target);
    }else if(event.key==='Tab')close();
  });
  document.addEventListener('pointerdown',event=>{if(!root.contains(event.target))close();});
  window.addEventListener('resize',()=>{if(!menu.hidden)positionMenu();});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!menu.hidden){close();trigger.focus();}});
  select.addEventListener('input',sync);
  select.addEventListener('change',sync);
  const native=window.__PV_LAB_NATIVE__===1||document.documentElement.classList.contains('pv-native-lab');
  if(!native){
    root.classList.add('pv-ratio-ready');
    trigger.hidden=false;
    select.tabIndex=-1;
  }
  sync();
  return {sync,close};
}

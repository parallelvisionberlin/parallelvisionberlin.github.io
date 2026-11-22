// Local reference-media preparation. No generation calls and no public media uploads.
import {supportedMotionTrimMime,trimMotionReference} from './video-motion-trim.js?v=20261122-cost-guard1';
export function createMediaReferences({element,owner,busy,epoch,action,changed,upload,assetFile,videoMax=()=>10,videoMin=()=>2,videoTrimEnabled=()=>false,quoteDuration=()=>5}) {
  const groups={video:[],audio:[]};
  const limits={video:20*1048576,audio:15*1048576};
  const types={video:['video/mp4','video/quicktime'],audio:['audio/mpeg','audio/wav','audio/x-wav']};
  const release=item=>{if(item.url)URL.revokeObjectURL(item.url);};
  const billableHint=document.createElement('p');billableHint.className='pv-motion-billable-hint';billableHint.hidden=true;
  element('video-reference-list').after(billableHint);
  function syncBillable(){
    const enabled=videoTrimEnabled()&&groups.video.length>0;
    billableHint.hidden=!enabled;
    if(!enabled)return;
    const inputSeconds=Math.ceil(groups.video.reduce((n,r)=>n+r.seconds,0));
    const outputSeconds=Number(quoteDuration())||5;
    const high=inputSeconds>outputSeconds;
    billableHint.textContent=inputSeconds+'s motion reference + '+outputSeconds+'s generated = approximately '+(inputSeconds+outputSeconds)+' billable seconds. '+
      (high?'Your motion reference costs more than the generated footage. Trim it before checking the price.':'The full reference duration is billable, even when generating a shorter clip.');
    billableHint.classList.toggle('is-expensive',high);
  }
  function render(kind){
    const box=element(kind+'-reference-list');box.replaceChildren();
    groups[kind].forEach((item,i)=>{
      const row=document.createElement('div');row.className='reference-media-item';
      const media=document.createElement(kind);media.controls=true;media.preload='metadata';media.src=item.url;if(kind==='video')media.playsInline=true;
      const label=document.createElement('strong');label.textContent='@'+(kind==='video'?'Video':'Audio')+(i+1)+' / '+item.file.name+' / '+item.seconds.toFixed(2)+'s';
      const note=document.createElement('input');note.type='text';note.maxLength=300;note.placeholder=kind==='video'?'Motion, camera or pacing guidance':'Music, atmosphere or voice guidance';note.value=item.note;note.setAttribute('aria-label','Note for '+kind+' reference '+(i+1));note.oninput=()=>{item.note=note.value;changed();};
      const controls=document.createElement('div');controls.className='reference-actions';
      for(const [text,fn] of [['Up',()=>{if(i){[groups[kind][i-1],groups[kind][i]]=[item,groups[kind][i-1]];}}],['Remove',()=>{release(item);groups[kind].splice(i,1);}]] ){
        const b=document.createElement('button');b.type='button';b.textContent=text;b.disabled=text==='Up'&&i===0;b.onclick=()=>{if(busy())return;fn();render(kind);changed();};controls.append(b);
      }
      if(kind==='video'&&videoTrimEnabled()&&item.seconds>2.1){
        const trim=document.createElement('button');trim.type='button';trim.textContent='Trim';trim.className='pv-motion-trim-trigger';
        const editor=document.createElement('div');editor.className='pv-motion-trim-editor';editor.hidden=true;
        const notice=document.createElement('small');notice.textContent='Choose the actual motion segment. The original is untouched; audio is not included in the trim.';
        const startLabel=document.createElement('label');startLabel.textContent='From (s)';
        const startInput=document.createElement('input');startInput.type='number';startInput.min='0';startInput.max=String(Math.max(0,item.seconds-2));startInput.step='0.1';startInput.value='0';startInput.setAttribute('aria-label','Trim start seconds');startLabel.append(startInput);
        const endLabel=document.createElement('label');endLabel.textContent='To (s)';
        const endInput=document.createElement('input');endInput.type='number';endInput.min='2';endInput.max=String(item.seconds);endInput.step='0.1';endInput.value=String(Math.min(5,Math.floor(item.seconds*10)/10));endInput.setAttribute('aria-label','Trim end seconds');endLabel.append(endInput);
        const apply=document.createElement('button');apply.type='button';apply.textContent='Use trimmed clip';
        const hint=document.createElement('small');hint.textContent=supportedMotionTrimMime()?'Export is local. PV LAB verifies the actual MP4 before accepting it.':'Your browser cannot export standard MP4. Trim in a video editor and upload the shorter file.';
        apply.disabled=!supportedMotionTrimMime();
        trim.onclick=()=>{if(busy())return;if(!editor.dataset.ready){editor.append(notice,startLabel,endLabel,apply,hint);editor.dataset.ready='1';}editor.hidden=!editor.hidden;trim.setAttribute('aria-expanded',String(!editor.hidden));};
        apply.onclick=()=>void action(async()=>{
          const start=Number(startInput.value),end=Number(endInput.value);
          if(!Number.isFinite(start)||!Number.isFinite(end)||end-start<2||end>item.seconds+.01)
            throw new Error('Choose a valid section of at least 2 seconds.');
          const prepared=await trimMotionReference(item.file,start,end);
          const result=await inspect(prepared,'video');
          const index=groups.video.indexOf(item);
          if(index<0){release(result);throw new Error('Source video changed during trim. Nothing uploaded.');}
          if(groups.video.reduce((n,r)=>n+(r===item?result.seconds:r.seconds),0)>30.05){
            release(result);throw new Error('Combined motion references cannot exceed 30 seconds.');
          }
          result.note=item.note;groups.video[index]=result;release(item);render('video');changed();
        });
        controls.append(trim);row.append(editor);
      }
      row.append(label,media,note,controls);box.append(row);
    });
    element(kind+'-ref-count').textContent=groups[kind].length+' / '+(kind==='video'?videoMax():10)+' · '+groups[kind].reduce((n,r)=>n+r.seconds,0).toFixed(1)+' / 30s';
    if(kind==='video')syncBillable();
  }
  async function inspect(file,kind){
    if(!types[kind].includes(file.type)||!file.size||file.size>limits[kind])throw new Error(kind==='video'?'Use MP4 or MOV references up to 20 MiB each.':'Use MP3 or WAV references up to 15 MiB each.');
    const url=URL.createObjectURL(file),media=document.createElement(kind);media.preload='metadata';
    try{
      await new Promise((resolve,reject)=>{const timer=setTimeout(()=>{cleanup();reject(new Error('Reference metadata could not load. Use a browser-compatible file.'));},15000);const cleanup=()=>{clearTimeout(timer);media.onloadedmetadata=null;media.onerror=null;};media.onloadedmetadata=()=>{cleanup();resolve();};media.onerror=()=>{cleanup();reject(new Error('Cannot read this reference. For video, use MP4 with H.264 encoding.'));};media.src=url;});
      const seconds=media.duration;
      const minimum=kind==='video'?videoMin():2;
      if(!Number.isFinite(seconds)||seconds<minimum||seconds>30)throw new Error('Each '+kind+' reference must be between '+minimum+' and 30 seconds.');
      if(kind==='video'&&(Math.min(media.videoWidth,media.videoHeight)<300||Math.max(media.videoWidth,media.videoHeight)>6000))throw new Error('Video references must be between 300 and 6,000 pixels per side.');
      return {file,id:null,url,seconds,note:''};
    }catch(e){URL.revokeObjectURL(url);throw e;}finally{media.removeAttribute('src');media.load();}
  }
  async function add(files,kind,ids=[],labels=[]){
    const start=epoch(),list=[...files];
    const maximum=kind==='video'?videoMax():10;
    if(groups[kind].length+list.length>maximum)throw new Error(kind==='video'&&maximum===1?'This task accepts one source video. Remove the existing video first.':'Use at most '+maximum+' '+kind+' references.');
    for(let i=0;i<list.length;i++){
      const item=await inspect(list[i],kind);
      if(!owner()||start!==epoch()){release(item);throw new Error('Session changed.');}
      if(groups[kind].reduce((n,r)=>n+r.seconds,0)+item.seconds>30.05){release(item);throw new Error('Combined '+kind+' references must not exceed 30 seconds.');}
      item.id=ids[i]||null;item.note=labels[i]?.note||'';groups[kind].push(item);render(kind);changed();
    }
  }
  for(const kind of ['video','audio']){
    const input=element(kind+'-references');
    input.onchange=e=>action(async()=>{try{await add(e.target.files,kind);}finally{e.target.value='';}});
    const drop=input.closest('label');
    if(!drop)continue;
    const hasFiles=e=>Array.from(e.dataTransfer?.types||[]).includes('Files');
    const canDrop=()=>owner()&&!busy()&&!input.disabled&&!drop.closest('[hidden]');
    const clear=()=>drop.classList.remove('is-media-drag-over');
    for(const name of ['dragenter','dragover'])drop.addEventListener(name,e=>{
      if(!hasFiles(e))return;
      e.preventDefault();e.stopPropagation();
      const enabled=canDrop();
      e.dataTransfer.dropEffect=enabled?'copy':'none';
      drop.classList.toggle('is-media-drag-over',enabled);
    },true);
    drop.addEventListener('dragleave',e=>{
      if(e.relatedTarget&&drop.contains(e.relatedTarget))return;
      clear();
    },true);
    drop.addEventListener('drop',e=>{
      if(!hasFiles(e))return;
      e.preventDefault();e.stopPropagation();
      clear();
      if(!canDrop())return;
      const files=[...e.dataTransfer.files];
      if(!files.length)return;
      void action(async()=>{await add(files,kind);input.value='';});
    },true);
    drop.addEventListener('dragend',clear);
  }
  return {
    identity:()=>['video','audio'].map(kind=>groups[kind].map(r=>r.url)),
    firstVideo:()=>groups.video[0]||null,
    syncBillable,
    refresh:()=>{render('video');render('audio');},
    // Reuse the normal local video validation for curated owner Effects templates.
    addVideoFiles:files=>add(files,'video'),
    count:()=>groups.video.length+groups.audio.length,
    labels:kind=>groups[kind].map(r=>({name:r.file.name,seconds:r.seconds,note:r.note})),
    clear(){for(const kind of ['video','audio']){groups[kind].forEach(release);groups[kind]=[];element(kind+'-references').value='';render(kind);}},
    async inputs(){const result={};for(const [kind,key] of [['video','referenceVideoIds'],['audio','referenceAudioIds']]){for(const item of groups[kind])if(!item.id)item.id=await upload(item.file);result[key]=groups[kind].map(r=>r.id);}return result;},
    async restore(settings){for(const [kind,key,label] of [['video','referenceVideoIds','referenceVideos'],['audio','referenceAudioIds','referenceAudio']]){const ids=settings[key]||[];for(let i=0;i<ids.length;i++){const file=await assetFile(ids[i],(settings[label]?.[i]?.name||kind+'-'+(i+1)).replace(/\.[^.]+$/,''));await add([file],kind,[ids[i]],[settings[label]?.[i]||{}]);}}}
  };
}

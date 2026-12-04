// Local reference-media preparation. No generation calls and no public media uploads.
export function createMediaReferences({element,owner,busy,epoch,action,changed,upload,assetFile,videoMax=()=>10,audioMax=()=>10,videoMin=()=>2,videoCostEnabled=()=>false,quoteDuration=()=>5,referenceTag=(kind,i)=>'@'+(kind==='video'?'Video':'Audio')+(i+1)}) {
  const groups={video:[],audio:[]};
  const limits={video:20*1048576,audio:15*1048576};
  const types={video:['video/mp4','video/quicktime'],audio:['audio/mpeg','audio/wav','audio/x-wav']};
  const release=item=>{if(item.url)URL.revokeObjectURL(item.url);};
  const billableHint=document.createElement('p');billableHint.className='pv-motion-billable-hint';billableHint.hidden=true;
  element('video-reference-list').after(billableHint);
  function syncBillable(){
    const enabled=videoCostEnabled()&&groups.video.length>0;billableHint.hidden=!enabled;
    if(!enabled)return;
    const sourceSeconds=Math.ceil(groups.video.reduce((seconds,item)=>seconds+item.seconds,0));
    const outputSeconds=Number(quoteDuration())||5;
    const disproportionate=sourceSeconds>outputSeconds;
    billableHint.textContent=sourceSeconds+'s motion reference + '+outputSeconds+'s generated = about '+(sourceSeconds+outputSeconds)+' billable seconds. '+
      (disproportionate?'The reference is longer than the output and increases the cost. Upload a shorter MP4/MOV before generating.':'The entire reference duration is billable, even when the output is short.');
    billableHint.classList.toggle('is-expensive',disproportionate);
  }
  function render(kind){
    const box=element(kind+'-reference-list');box.replaceChildren();
    groups[kind].forEach((item,i)=>{
      const row=document.createElement('div');row.className='reference-media-item';
      const media=document.createElement(kind);media.controls=true;media.preload='metadata';media.src=item.url;if(kind==='video')media.playsInline=true;
      const label=document.createElement('strong');label.textContent=referenceTag(kind,i)+' / '+item.file.name+' / '+item.seconds.toFixed(2)+'s';
      const note=document.createElement('input');note.type='text';note.maxLength=300;note.placeholder=kind==='video'?'Motion, camera or pacing guidance':'Music, atmosphere or voice guidance';note.value=item.note;note.setAttribute('aria-label','Note for '+kind+' reference '+(i+1));note.oninput=()=>{item.note=note.value;changed();};
      const controls=document.createElement('div');controls.className='reference-actions';
      for(const [text,fn] of [['Up',()=>{if(i){[groups[kind][i-1],groups[kind][i]]=[item,groups[kind][i-1]];}}],['Remove',()=>{release(item);groups[kind].splice(i,1);}]] ){
        const b=document.createElement('button');b.type='button';b.textContent=text;b.disabled=text==='Up'&&i===0;b.onclick=()=>{if(busy())return;fn();render(kind);changed();};controls.append(b);
      }
      row.append(label,media,note,controls);box.append(row);
    });
    element(kind+'-ref-count').textContent=groups[kind].length+' / '+(kind==='video'?videoMax():audioMax())+' · '+groups[kind].reduce((n,r)=>n+r.seconds,0).toFixed(1)+' / 30s';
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
    const maximum=kind==='video'?videoMax():audioMax();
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
    syncLimits(){render('video');render('audio');},
    // Reuse the normal local video validation for curated owner Effects templates.
    addVideoFiles:files=>add(files,'video'),
    count:()=>groups.video.length+groups.audio.length,
    labels:kind=>groups[kind].map(r=>({name:r.file.name,seconds:r.seconds,note:r.note})),
    clear(){for(const kind of ['video','audio']){groups[kind].forEach(release);groups[kind]=[];element(kind+'-references').value='';render(kind);}},
    async inputs(){const result={};for(const [kind,key] of [['video','referenceVideoIds'],['audio','referenceAudioIds']]){for(const item of groups[kind])if(!item.id)item.id=await upload(item.file);result[key]=groups[kind].map(r=>r.id);}return result;},
    async restore(settings){for(const [kind,key,label] of [['video','referenceVideoIds','referenceVideos'],['audio','referenceAudioIds','referenceAudio']]){const ids=settings[key]||[];for(let i=0;i<ids.length;i++){const file=await assetFile(ids[i],(settings[label]?.[i]?.name||kind+'-'+(i+1)).replace(/\.[^.]+$/,''));await add([file],kind,[ids[i]],[settings[label]?.[i]||{}]);}}}
  };
}

// Local, opt-in motion-reference crop. Never upload or alter the original.
// Fail closed unless the browser writes a *standard, unfragmented* MP4 that
// PV LAB's existing private Worker metadata validator can actually inspect.
import {inspectUpscaleMp4} from './video-upscale-metadata.js?v=20261118-large-video2';
const MIME_TYPES=['video/mp4;codecs=avc1.42E01E','video/mp4'];
export function supportedMotionTrimMime(){
  if(typeof MediaRecorder==='undefined'||typeof HTMLCanvasElement==='undefined'||
     !HTMLCanvasElement.prototype.captureStream)return null;
  return MIME_TYPES.find(type=>MediaRecorder.isTypeSupported(type))||null;
}
const fail=message=>new Error(message||'This browser cannot export an upload-compatible motion clip. Trim it in a video editor and upload a standard H.264 MP4.');
export async function trimMotionReference(file,start,end,{maxBytes=20*1048576}={}){
  const mime=supportedMotionTrimMime();
  if(!mime)throw fail();
  if(!file||!Number.isFinite(start)||!Number.isFinite(end)||start<0||end-start<2||end-start>30)
    throw Error('Select at least 2 and no more than 30 seconds to trim.');
  const url=URL.createObjectURL(file),video=document.createElement('video');
  video.muted=true;video.playsInline=true;video.preload='auto';
  const wait=(event,timeout=12000)=>new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>{cleanup();reject(fail('Video processing timed out. No clip was changed.'));},timeout);
    const cleanup=()=>{clearTimeout(timer);video.removeEventListener(event,onReady);video.removeEventListener('error',onError);};
    const onReady=()=>{cleanup();resolve();},onError=()=>{cleanup();reject(fail('Cannot decode this video in your browser.'));};
    video.addEventListener(event,onReady,{once:true});video.addEventListener('error',onError,{once:true});
  });
  let stream=null,raf=0,interval=0,watchdog=0,recorder=null;
  try{
    video.src=url;
    if(video.readyState<1)await wait('loadedmetadata');
    if(!Number.isFinite(video.duration)||end>video.duration+.01)
      throw Error('Trim range exceeds the original clip.');
    video.currentTime=start;
    if(video.seeking)await wait('seeked');
    if(!video.videoWidth||!video.videoHeight)throw fail('Cannot read video frames from this clip.');
    const canvas=document.createElement('canvas');
    canvas.width=video.videoWidth;canvas.height=video.videoHeight;
    const ctx=canvas.getContext('2d',{alpha:false});
    if(!ctx)throw fail('Canvas video export is unavailable in this browser.');
    const draw=()=>{if(video.readyState>=2)ctx.drawImage(video,0,0,canvas.width,canvas.height);
      raf=requestAnimationFrame(draw);
    };
    draw();stream=canvas.captureStream(24);
    recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:2400000});
    const parts=[];
    const blob=await new Promise(async(resolve,reject)=>{
      let finished=false;
      const done=(error,result)=>{
        if(finished)return;finished=true;
        clearInterval(interval);clearTimeout(watchdog);
        error?reject(error):resolve(result);
      };
      recorder.ondataavailable=e=>{if(e.data?.size)parts.push(e.data);};
      recorder.onerror=e=>done(fail(e.error?.message||'Video encoding failed. No clip was changed.'));
      recorder.onstop=()=>done(null,new Blob(parts,{type:'video/mp4'}));
      try{
        recorder.start(250);
        await video.play();
        interval=setInterval(()=>{if(video.currentTime>=end-.025||video.ended){
          video.pause();if(recorder.state!=='inactive')recorder.stop();
        }},35);
        watchdog=setTimeout(()=>{video.pause();if(recorder.state!=='inactive')recorder.stop();},
          Math.ceil((end-start)*1000)+2500);
      }catch(e){if(recorder.state!=='inactive')recorder.stop();done(e);}
    });
    if(!blob.size||blob.size>maxBytes)throw fail('The trimmed clip is empty or exceeds 20 MiB. Export a shorter H.264 MP4.');
    const metadata=inspectUpscaleMp4(new Uint8Array(await blob.arrayBuffer()));
    if(Math.abs(metadata.duration-(end-start))>0.75||metadata.duration<2||metadata.duration>30)
      throw fail('The exported video duration was not accurate. No clip was changed.');
    const name=(file.name||'motion').replace(/\.[^.]*$/,'')+'-trimmed.mp4';
    return new File([blob],name,{type:'video/mp4'});
  }catch(error){
    if(/unfragmented|valid video track|MP4|no readable index|frame timing|video has no/.test(error?.message||''))
      throw fail('Your browser exported an MP4 format PV LAB cannot verify. Nothing was uploaded. Trim the source in a video editor and upload a standard H.264 MP4.');
    throw error;
  }finally{
    clearInterval(interval);clearTimeout(watchdog);cancelAnimationFrame(raf);
    if(recorder?.state==='recording')recorder.stop();
    stream?.getTracks().forEach(track=>track.stop());
    video.pause();video.removeAttribute('src');video.load();URL.revokeObjectURL(url);
  }
}

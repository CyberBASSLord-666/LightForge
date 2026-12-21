/* Mel-Band RoFormer Deux, original Float32 inference from FP16 author weights.
 * Integration MIT; model and converted weights CC BY-NC 4.0, becruily.
 * Full 13-second context; exact attention split along queries (no truncation).
 * Independent band/frame batches bound attention intermediates on Android.
 */
(function(root){'use strict';
const RATE=44100,NFFT=2048,HOP=441,FRAMES=1301,SAMPLES=573300,HALO=66150,CORE=441000,STRIDE=220500,MIN_SIGNAL_PEAK=1e-7;
const FRAME_BATCH=128,FULL_OUTPUT={first:0,end:FRAMES};
// A centered inverse FFT at f contributes to [f*HOP-NFFT/2, f*HOP+NFFT/2).
// Only frames 148..1152 intersect the 10 s core. Keep their row positions
// modulo 16 and round out to whole batches of 128, giving [144,1168).
const firstNeeded=Math.floor((HALO-NFFT/2)/HOP)+1,endNeeded=Math.ceil((HALO+CORE+NFFT/2)/HOP);
const firstOutput=Math.floor(firstNeeded/16)*16;
const CORE_OUTPUT={first:firstOutput,end:Math.min(FRAMES,firstOutput+Math.ceil((endNeeded-firstOutput)/FRAME_BATCH)*FRAME_BATCH)};
function localStageClock(){
 const finite=value=>typeof value==='number'&&Number.isFinite(value)?value:null;
 const read=(object,key)=>{try{return object==null?undefined:object[key];}catch(_){return undefined;}};
 const select=key=>{const receiver=read(root,key),callable=read(receiver,'now');if(typeof callable!=='function')return null;try{const value=finite(callable.call(receiver));return value===null?null:{receiver,callable,value};}catch(_){return null;}};
 const performance=select('performance'),selected=performance||select('Date'),start=selected?.value??0;let last=start,unavailable=!selected;
 const now=()=>{if(unavailable)return null;try{const value=finite(selected.callable.call(selected.receiver));if(value===null||value<last){unavailable=true;return null;}last=value;return value;}catch(_){unavailable=true;return null;}};
 return {start,seconds:()=>{const end=now();return end===null?0:Math.max(0,end-start)/1000;}};
}
function stageClock(){
 let factory;try{factory=root.LightForgeDiagnosticClock;}catch(_){factory=null;}
 if(factory&&typeof factory.create==='function')try{const clock=factory.create(root);if(clock&&typeof clock.measure==='function'&&typeof clock.source==='string'&&Number.isFinite(clock.start)){const mark={milliseconds:clock.start,source:clock.source};return {start:mark,seconds:()=>{try{const result=clock.measure(mark);return result?.measured&&Number.isFinite(result.milliseconds)?Math.max(0,result.milliseconds)/1000:0;}catch(_){return 0;}}};}}catch(_){}
 return localStageClock();
}
class Transform{
 constructor(){this.fft=new root.LightForgeDSP.FFT(NFFT);this.re=new Float64Array(NFFT);this.im=new Float64Array(NFFT);this.window=Float64Array.from({length:NFFT},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/NFFT));this.norm=new Float64Array(SAMPLES+NFFT);for(let f=0;f<FRAMES;f++)for(let i=0;i<NFFT;i++)this.norm[f*HOP+i]+=this.window[i]**2;}
 encode(stereo){const spectrum=new Float32Array(2050*FRAMES*2),{re,im,window}=this;
  for(let c=0;c<2;c++)for(let f=0;f<FRAMES;f++){
   const start=f*HOP-NFFT/2;for(let i=0;i<NFFT;i++){let at=start+i;if(at<0)at=-at;if(at>=SAMPLES)at=2*SAMPLES-at-2;const v=stereo[c][at];if(!Number.isFinite(v))throw Error('Invalid source audio for studio separation.');re[i]=v*window[i];im[i]=0;}this.fft.run(re,im);
   for(let b=0;b<=NFFT/2;b++){const at=((b*2+c)*FRAMES+f)*2;spectrum[at]=re[b];spectrum[at+1]=im[b];}
  }return spectrum;
 }
 decode(spectrum,mask,manifest,coreOnly=false){
  if(mask.length!==manifest.indices.length*FRAMES*2)throw Error('Studio separator returned an invalid mask.');
  const summed=new Float32Array(spectrum.length),{re,im,window}=this,{first,end}=coreOnly?CORE_OUTPUT:FULL_OUTPUT;
  for(let j=0;j<manifest.indices.length;j++){const dst=manifest.indices[j]*FRAMES*2,src=j*FRAMES*2;for(let i=first*2;i<end*2;i++)summed[dst+i]+=mask[src+i];}
  const pcm=new Float32Array(SAMPLES+NFFT);
  for(let c=0;c<2;c++)for(let f=first;f<end;f++){
   re.fill(0);im.fill(0);for(let b=0;b<=NFFT/2;b++){const at=((b*2+c)*FRAMES+f)*2,d=manifest.bandsPerFrequency[b],ar=spectrum[at],ai=spectrum[at+1],mr=summed[at]/Math.max(1e-8,d),mi=summed[at+1]/Math.max(1e-8,d),r=ar*mr-ai*mi,v=ar*mi+ai*mr;if(!Number.isFinite(r)||!Number.isFinite(v))throw Error('Studio separation produced invalid audio.');re[b]=r;im[b]=v;if(b&&b<NFFT/2){re[NFFT-b]=r;im[NFFT-b]=-v;}}
   this.fft.run(re,im,true);for(let i=0;i<NFFT;i++)pcm[f*HOP+i]+=re[i]*window[i]*.5;
  }
  // Keep the fixed-size checkpoint layout. No consumer of a process() passage
  // ever reads the context samples, including when a later passage reuses it.
  const out=new Float32Array(SAMPLES),from=coreOnly?HALO:0,to=coreOnly?HALO+CORE:SAMPLES;
  for(let i=from;i<to;i++)out[i]=pcm[i+NFFT/2]/Math.max(1e-12,this.norm[i+NFFT/2]);return out;
 }
}
// Both schedules run identical tensors. A lane owns every other complete
// batch, so no attention reduction or FFT sum crosses a worker boundary.
async function blockPass({ort,values,temporal,coreOnly,run,scratch,lane=0,lanes=1,
                          direct=true,timed=(_,fn)=>fn(),progress=()=>{}}){
 const {first:start,end}=temporal?{first:0,end:60}:coreOnly?CORE_OUTPUT:FULL_OUTPUT;
 const step=temporal?4:FRAME_BATCH;
 let runs=0;
 for(let first=start+lane*step;first<end;first+=step*lanes){
  const count=Math.min(step,end-first);
  const data=timed('preprocessing',()=>{
   if(!temporal)return direct?values.subarray(first*60*256,(first+count)*60*256):values.slice(first*60*256,(first+count)*60*256);
   const data=scratch||new Float32Array(count*FRAMES*256);
   for(let b=0;b<count;b++)for(let f=0;f<FRAMES;f++)data.set(values.subarray((f*60+first+b)*256,(f*60+first+b+1)*256),(b*FRAMES+f)*256);
   return data;
  });
  const input=new ort.Tensor('float32',data,temporal?[count,FRAMES,256]:[count,60,256]);let output;
  try{
   output=await run(input);
   timed('postprocessing',()=>{
    const result=output.data;
    if(!(result instanceof Float32Array)||result.length!==count*(temporal?FRAMES:60)*256)throw Error('Studio block returned invalid features.');
    if(temporal){
     for(let b=0;b<count;b++)for(let f=0;f<FRAMES;f++)values.set(result.subarray((b*FRAMES+f)*256,(b*FRAMES+f+1)*256),(f*60+first+b)*256);
    }else values.set(result,first*60*256);
   });
  }finally{input.dispose();output?.dispose();}
  runs++;progress((first+count-start)/(end-start));
 }
 return runs;
}
async function create({ort,baseUrl,onProgress=()=>{},checkpoint,nativePredict,telemetry,desktopWorkers=true}){
 // These disjoint spans measure local work only; native bridge waits are not model inference.
 const timed=(name,fn)=>telemetry?.measure?telemetry.measure('performance.'+name,fn,{component:'deux'}):fn();
 const timedAsync=(name,fn)=>telemetry?.measureAsync?telemetry.measureAsync('performance.'+name,fn,{component:'deux',runtime:'onnxruntime-web-wasm'}):fn();
 const manifest=await(await fetch(new URL('manifest.json',baseUrl))).json();
 let transform=null,closed=false,session=null,sessionName=null,stopTeam=null;
 // The outer worker admits eight threads only on qualified, isolated desktops.
 let canSplit=false;
 try{
  canSplit=desktopWorkers&&!nativePredict&&ort.env?.wasm?.numThreads===8&&ort.env.wasm.proxy!==true&&
   root.crossOriginIsolated===true&&typeof root.Worker==='function'&&typeof SharedArrayBuffer==='function';
 }catch(_){/* Hardware hints and worker support are optional. */}
 if(manifest.execution!=='bounded-independent-batches-v1'||manifest.headFrames!==FRAME_BATCH||manifest.frames!==FRAMES||manifest.samples!==SAMPLES||manifest.indices.length!==3958||manifest.bandsPerFrequency.length!==1025)throw Error('Studio separation model configuration is invalid.');
 async function releaseStage(){const previous=session;session=null;sessionName=null;if(previous)await previous.release();}
 async function stage(name,input){
  if(closed)throw Error('Studio separation is closed.');
  if(sessionName!==name){await releaseStage();session=await timedAsync('model_initialization',()=>ort.InferenceSession.create(new URL(name+'.onnx',baseUrl).href,{executionProviders:['wasm'],graphOptimizationLevel:'all',enableCpuMemArena:false,enableMemPattern:false}));sessionName=name;}
  return (await timedAsync('model_inference',()=>session.run({input}))).output;
 }
 // The analysis worker runs ORT directly. It copies only the input view into
 // WASM. A proxy can transfer the entire backing buffer and detach other
 // batches, so keep owned copies for that execution mode.
 const direct=ort.env?.wasm?.proxy!==true;
 const frames=(values,first,count)=>timed('preprocessing',()=>direct
  ?values.subarray(first*60*256,(first+count)*60*256)
  :values.slice(first*60*256,(first+count)*60*256));
 // Keep a private copy of the last completed block until both lanes finish.
 // An unavailable worker or damaged response falls back at the same block.
 async function splitBlocks(values,coreOnly,progress){
  const team=[],pending=new Set();
  let shared,controller,failed=false;
  const stop=()=>{
   controller?.abort();
   for(const worker of team)worker.terminate();
   for(const fail of pending)fail();
   team.length=0;
  };
  stopTeam=stop;
  function dispatch(worker,lane,message){
   return new Promise((resolve,reject)=>{
    function finish(error){
     clearTimeout(timer);pending.delete(fail);
     worker.onmessage=null;
     if(error)reject(error);else resolve();
    }
    const fail=()=>finish(Error('Studio batch worker is unavailable.'));
    const timer=setTimeout(fail,60000);pending.add(fail);
    worker.onmessage=({data})=>{
     const total=message.temporal?15:message.coreOnly?8:11;
     if(data?.failed||data?.id!==message.id||data.lane!==lane||data.runs!==Math.ceil((total-lane)/2))return fail();
     finish();
    };
    try{worker.postMessage({...message,values:shared,lane});}catch(_){fail();}
   });
  }
  async function pass(i,temporal){
   const name='block-'+String(i).padStart(2,'0')+(temporal?'-time':'-frequency');
   const graph=await timedAsync('model_initialization',async()=>{
    const response=await fetch(new URL(name+'.onnx',baseUrl),{signal:controller.signal});
    if(!response.ok)throw Error('Studio block unavailable.');
    return new Uint8Array(await response.arrayBuffer());
   });
   if(closed||failed)throw Error('Studio batch worker is unavailable.');
   if(!team.length){
    const url=new URL('../../deux-batches.js',baseUrl);
    for(let lane=0;lane<2;lane++){
     const worker=new root.Worker(url);
     team.push(worker);
     worker.onerror=worker.onmessageerror=event=>{
      event.preventDefault?.();failed=true;
      for(const fail of pending)fail();
     };
    }
   }
   const message={id:name,temporal,coreOnly:i===11&&coreOnly,graph};
   await timedAsync('block_workers',()=>Promise.all(team.map((worker,lane)=>dispatch(worker,lane,message))));
  }
  let completed=0;
  try{
   while(completed<12){
    try{
     if(!shared){
      controller=new AbortController();
      shared=new Float32Array(new SharedArrayBuffer(values.byteLength));
      shared.set(values);
     }
     await pass(completed,true);
     await pass(completed,false);
    }catch(error){
     if(closed||error?.name==='AbortError')throw error;
     canSplit=false;telemetry?.increment?.('deux.blockFallback');
     break;
    }
    // The previous stage has finished on both lanes. No lane can touch
    // these values again until the next dispatch.
    if(closed)throw Error('Studio separation is closed.');
    values.set(shared);completed++;progress((1+completed)/15);
   }
  }finally{stop();stopTeam=null;}
  if(completed===12)telemetry?.increment?.('deux.parallelPassages');
  return completed;
 }
 async function predict(stereo,progress=()=>{},coreOnly=false){
  // Native, fully restored and silent passages never need a WASM STFT workspace.
  if(!transform)transform=new Transform();
  const spectrum=timed('preprocessing',()=>transform.encode(stereo)),input=new ort.Tensor('float32',direct?spectrum:spectrum.slice(),[1,2050,FRAMES,2]);let front;
  try{
   // CPU output belongs to this tensor until disposal. Its frame-major
   // storage is the working set for all blocks and both reconstruction heads.
   try{front=await stage('front',input);}finally{input.dispose();}
   const values=front.data;
   if(!(values instanceof Float32Array)||values.length!==FRAMES*60*256)throw Error('Studio separation returned invalid features.');
   progress(1/15);
   const outputFrames=coreOnly?CORE_OUTPUT:FULL_OUTPUT;
   let completed=0;
   if(canSplit){
    await releaseStage();
    completed=await splitBlocks(values,coreOnly,progress);
   }
   // All temporal blocks need the entire 13 s input. Only the last frequency
   // pass and heads have no subsequent dependency across frames.
   const scratch=direct&&completed<12?timed('preprocessing',()=>new Float32Array(4*FRAMES*256)):null;
   for(let i=completed;i<12;i++)for(const temporal of [true,false]){
    const name='block-'+String(i).padStart(2,'0')+(temporal?'-time':'-frequency');
    await blockPass({ort,values,temporal,coreOnly:i===11&&coreOnly,scratch,direct,timed,run:input=>stage(name,input),
     progress:p=>progress((1+i+(temporal?.75*p:.75+.25*p))/15)});
   }
   // Both heads overwrite the same frame range at its original offsets.
   const {first:start,end}=outputFrames;
   const out={},mask=new Float32Array(manifest.indices.length*FRAMES*2);
   for(let role=0;role<2;role++){
    for(let first=start;first<end;first+=FRAME_BATCH){
     const count=Math.min(FRAME_BATCH,end-first),input=new ort.Tensor('float32',frames(values,first,count),[1,count,60,256]);let y;
     try{
      y=await stage('head-'+role,input);
      const result=y.data;
      if(result.length!==manifest.indices.length*count*2)throw Error('Studio separator returned an invalid mask batch.');
      timed('postprocessing',()=>{for(let bin=0;bin<manifest.indices.length;bin++)mask.set(result.subarray(bin*count*2,(bin+1)*count*2),(bin*FRAMES+first)*2);});
     }finally{input.dispose();y?.dispose();}
     progress((13+role+(first+count-start)/(end-start))/15);
    }
    // Model creation temporarily copies weights. Release each large head before
    // decoding or opening the next one, and never carry it into another passage.
    await releaseStage();out[role===0?'vocals':'accompaniment']=timed('postprocessing',()=>transform.decode(spectrum,mask,manifest,coreOnly));
   }
   return out;
  }finally{front?.dispose();await releaseStage();}
 }
 function validChannel(pcm){
  if(!(pcm instanceof Float32Array)||pcm.length!==SAMPLES)return false;
  for(let i=0;i<pcm.length;i++)if(!Number.isFinite(pcm[i]))return false;
  return true;
 }
 const validCheckpoint=cached=>cached?.length===2&&validChannel(cached[0])&&validChannel(cached[1]);
 function hasDigest(){
  try{return typeof root.crypto?.subtle?.digest==='function';}catch(_){return false;}
 }
 async function fingerprint(samples){
  try{
   const hash=new Uint8Array(await root.crypto.subtle.digest('SHA-256',samples));
   return hash.length===32?Array.from(hash,b=>b.toString(16).padStart(2,'0')).join(''):null;
  }catch(error){
   if(closed||error?.name==='AbortError')throw error;
   return null;
  }
 }
 function passagePeak(stereo){
  if(!Array.isArray(stereo)||stereo.length!==2||stereo.some(x=>!(x instanceof Float32Array)||x.length!==SAMPLES))throw Error('Studio separation requires complete stereo chunks.');
  return timed('preprocessing',()=>{let peak=0;for(const channel of stereo)for(let i=0;i<channel.length;i++)peak=Math.max(peak,Math.abs(channel[i]));return peak;});
 }
 async function passageHasSignal(read,start){
  if(read.immutableSource===true&&typeof read.hasPcm16Signal44100==='function'){
   const activity=await read.hasPcm16Signal44100(start,SAMPLES,MIN_SIGNAL_PEAK);
   if(typeof activity==='boolean')return activity;
   if(closed)throw Error('Studio separation is closed.');
  }
  const stereo=await read(start,SAMPLES);
  if(closed)throw Error('Studio separation is closed.');
  const peak=passagePeak(stereo);
  if(Number.isNaN(peak))return null;
  return peak>=MIN_SIGNAL_PEAK;
 }
 async function usefulPassages(read,passageCount,onProgress,canReuse,total){
  // Retain only one classification and at most one donor key per passage.
  // The native preflight can check exact repeats only on pinned project audio.
  let probe=canReuse&&read.immutableSource===true&&typeof read.pcm16WindowProbe==='function';
  const prefixes=new Map(),digests=new Map(),donors=[],restored=[],inputs=[];
  let shared=null,rolling=null,previousStart=null;
  if(probe&&read.studioWindowId&&checkpoint.deuxWindowIndex)try{
   shared=await checkpoint.deuxWindowIndex(read.studioWindowId);
  }catch(error){if(closed||error?.name==='AbortError'||error?.code==='analysis-cache-stale')throw error;}
  async function readWindow(start){
   // Adjacent inputs overlap by eight seconds. Keep just one window and
   // fetch five new seconds, including the exact padding at the song end.
   const advance=shared&&rolling&&start===previousStart+STRIDE;
   const first=start-HALO+(advance?SAMPLES-STRIDE:0),count=advance?STRIDE:SAMPLES;
   const pcm16=first>=total?new Uint8Array(count*4):
    (await read.pcm16WindowProbe(first,count,MIN_SIGNAL_PEAK,'window'))?.pcm16;
   if(!(pcm16 instanceof Uint8Array)||pcm16.length!==count*4)return null;
   if(!shared)return pcm16;
   if(advance){
    rolling.copyWithin(0,STRIDE*4);
    rolling.set(pcm16,(SAMPLES-STRIDE)*4);
   }else rolling=new Uint8Array(pcm16); // Never mutate a reader-owned view.
   previousStart=start;
   return rolling;
  }
  async function identify(start,windowBytes){
   if(closed)throw Error('Studio separation is closed.');
   if(!probe)return;
   const pcm16=windowBytes||await readWindow(start);
   if(!pcm16){probe=false;return;}
   const digest=await fingerprint(pcm16);
   if(!digest){probe=false;return;}
   const previous=digests.get(digest);
   if(!previous)digests.set(digest,'deux-'+start);
   if(shared)inputs[start/STRIDE]=digest;
   return previous||shared?.lookup(digest);
  }
  const useful=new Uint8Array(passageCount),presence=new Uint8Array(passageCount);let remaining=0;
  for(let index=0;index<passageCount;index++){
   try{
    if(closed)throw Error('Studio separation is closed.');
    const start=index*STRIDE,cached=await checkpoint?.readFloats('deux-'+start);
    if(closed)throw Error('Studio separation is closed.');
    if(validCheckpoint(cached)){
     if(probe)restored.push(start);
    }else{
     // The index requires every active input's full digest. Use those same
     // bytes for the peak gate instead of issuing a separate WAV request.
     // The reader only supplies a window when one PCM step reaches the
     // threshold. A queued restored donor may overwrite the rolling buffer.
     const pcm16=shared&&probe&&!restored.length?await readWindow(start):null;
     const info=!pcm16&&probe?await read.pcm16WindowProbe(start-HALO,SAMPLES,MIN_SIGNAL_PEAK):null;
     let active;
     if(pcm16){
      active=false;
      for(let i=0;i<pcm16.length;i++)if(pcm16[i]!==0){active=true;break;}
     }else active=typeof info?.active==='boolean'?info.active:await passageHasSignal(read,start-HALO);
     if(closed)throw Error('Studio separation is closed.');
     if(active===null)return null; // An indeterminate peak cannot calibrate native work.
     if(active){
      presence[index]=2;
      if(shared&&(pcm16||Number.isInteger(info?.prefix))){
       for(const prior of restored)await identify(prior);
       restored.length=0;
       donors[index]=await identify(start,pcm16);
      }else if(Number.isInteger(info?.prefix)){
       // Only a missing, active target needs earlier restored donors. A full
       // cache hit still reads no source PCM. Queue keys, never model output.
       for(const prior of restored){
        if(closed)throw Error('Studio separation is closed.');
        const saved=await read.pcm16WindowProbe(prior-HALO,SAMPLES,MIN_SIGNAL_PEAK);
        if(saved?.active!==true||!Number.isInteger(saved.prefix))continue;
        if(!prefixes.has(saved.prefix))prefixes.set(saved.prefix,[]);
        prefixes.get(saved.prefix).push(prior);
       }
       restored.length=0;
       // Hash each complete padded stereo window at most once, and only
       // when an uncached passage shares its prefix. A match nominates a
       // donor that process() must reopen through the current checkpoint.
       const candidates=prefixes.get(info.prefix);
       if(!candidates)prefixes.set(info.prefix,[start]);
       else{
        for(const prior of candidates)await identify(prior);
        candidates.length=0;
        donors[index]=await identify(start);
       }
      }
      if(!donors[index]){useful[index]=1;remaining++;}
     }
     else presence[index]=1;
    }
   }catch(error){
    if(closed||error?.name==='AbortError'||error?.code==='analysis-cache-stale')throw error;
    // A budget is optional. A failed look-ahead must not spend calibration on
    // unknown work or prevent normal processing from saving earlier passages.
    return null;
   }
   onProgress({progress:0,processedSeconds:0,passageCount,passagesCompleted:0,restoredPassages:0,checkpointSaved:false,message:'Checking upcoming passages '+(index+1)+' of '+passageCount});
  }
  shared?.endLookup();
  return {useful,presence,remaining,donors,inputs,shared};
 }
 return {manifest,predict,async process(read,total,onChunk,onProgress=()=>{}){
  if(!Number.isSafeInteger(total)||total<1||total>RATE*14401)throw Error('Invalid studio separation length.');
  // Only a caller with a pinned, immutable source may reuse pre-scan results.
  // Generic readers can change between reads and keep the original recheck.
  const immutableSource=read?.immutableSource===true;
  let pending=null,weights=null,emitted=0,chunks=0,restoredPassages=0;const timing=stageClock(),passageCount=1+Math.max(0,Math.ceil((total-CORE)/STRIDE));
  const canReuse=(passageCount>1||read?.studioWindowId)&&typeof checkpoint?.readFloats==='function'&&typeof checkpoint?.writeFloats==='function'&&hasDigest();
  const usefulPlan=nativePredict?await usefulPassages(read,passageCount,onProgress,canReuse,total):null;
  let decoded=!nativePredict&&canReuse?new Map():null;
  for(let start=0;start<total;start+=STRIDE){
   if(closed)throw Error('Studio separation is closed.');
   const keep=Math.min(CORE,total-start),last=start+CORE>=total;
   let stereo,peak;
   if(!immutableSource){stereo=await read(start-HALO,SAMPLES);peak=passagePeak(stereo);}
   const key='deux-'+start,cached=await checkpoint?.readFloats(key);
   const restored=validCheckpoint(cached);
   if(immutableSource&&!restored){
    const presence=nativePredict&&usefulPlan?.presence[chunks];
    if(presence===1)peak=0;
    else if(presence===2)peak=MIN_SIGNAL_PEAK;
    else{stereo=await read(start-HALO,SAMPLES);peak=passagePeak(stereo);}
   }
   let digest,donor=usefulPlan?.donors[chunks];
   if(decoded&&!restored&&Number.isFinite(peak)&&peak>=MIN_SIGNAL_PEAK){
    // Browser inference already has the complete, padded Float32 inputs.
    // Hash each view directly, including both halos and respecting byteOffset.
    const left=await fingerprint(stereo[0]),right=left&&await fingerprint(stereo[1]);
    if(right){digest=left+right;donor=decoded.get(digest);}
    else decoded=null;
   }
   // Never keep model output in the index. Reopen the donor through the
   // checksummed, generation-fenced store and recompute if it disappeared.
   const previous=!restored&&donor?await (typeof donor==='function'?donor():checkpoint.readFloats(donor)):null;
   const reused=validCheckpoint(previous);
   if(closed)throw Error('Studio separation is closed.');
   const usefulAfterCurrent=usefulPlan?usefulPlan.remaining-usefulPlan.useful[chunks]:-1;
   const report=(p,extra={})=>onProgress({progress:Math.min(1,(start+(last?keep:STRIDE)*p)/total),processedSeconds:start/RATE,passageIndex:chunks+1,passageCount,passagesCompleted:chunks,restoredPassages,checkpointSaved:false,message:'Studio · passage '+(chunks+1)+' of '+passageCount+' · '+Math.round(p*100)+'%',...extra});
   report(0);
   const saved=restored?cached:reused?previous:null;
   // Authorize exactly the adjacent useful window, never a restoration,
   // repeat, quiet span or a guess about an unpinned source.
   const adjacent=immutableSource&&usefulPlan?.useful[chunks]===1&&usefulPlan.useful[chunks+1]===1;
   const estimated=saved?{vocals:saved[0],accompaniment:saved[1]}:peak<MIN_SIGNAL_PEAK?{vocals:new Float32Array(SAMPLES),accompaniment:new Float32Array(SAMPLES)}:nativePredict?await nativePredict(start-HALO,p=>report(p),usefulPlan?usefulAfterCurrent+1:-1,adjacent):await predict(stereo,p=>report(p),true);
   if(usefulPlan)usefulPlan.remaining=usefulAfterCurrent;
   if(!validChannel(estimated?.vocals)||!validChannel(estimated?.accompaniment))throw Error('Studio separation returned invalid passage audio.');
   let checkpointSaved=restored;
   if(!restored&&checkpoint&&peak>=MIN_SIGNAL_PEAK){
    await checkpoint.writeFloats(key,[estimated.vocals,estimated.accompaniment]);checkpointSaved=true;
    if(digest)decoded.set(digest,key);
   }
   if(saved)restoredPassages++;
   if(closed)throw Error('Studio separation is closed.');
   const count=last?keep:STRIDE;if(start!==emitted)throw Error('Studio separation lost the source clock.');
   const chunk=timed('postprocessing',()=>{
    // Every non-final core has two full strides. Keep only its second half
    // privately and mix directly into independently owned output buffers.
    const tail=last?null:pending||{vocals:new Float32Array(STRIDE),accompaniment:new Float32Array(STRIDE)};
    if(pending&&!weights){
     // Retain the original double-precision weights until the Float32 store.
     weights=new Float64Array(STRIDE);
     for(let i=0;i<STRIDE;i++)weights[i]=.5-.5*Math.cos(Math.PI*(i+.5)/STRIDE);
    }
    const chunk={startSample:start,sampleRate:RATE},overlap=pending?STRIDE:0;
    for(const role of ['vocals','accompaniment']){
     const source=estimated[role],out=new Float32Array(count),previous=pending?.[role];
     for(let i=0;i<overlap;i++){
      const weight=weights[i];
      out[i]=previous[i]*(1-weight)+source[HALO+i]*weight;
     }
     if(count>overlap)out.set(source.subarray(HALO+overlap,HALO+count),overlap);
     if(tail)tail[role].set(source.subarray(HALO+STRIDE,HALO+CORE));
     chunk[role]=out;
    }
    pending=tail;
    return chunk;
   });
   await onChunk(chunk);
   if(closed)throw Error('Studio separation is closed.');
   emitted+=count;chunks++;
   onProgress({progress:emitted/total,processedSeconds:emitted/RATE,passageIndex:chunks,passageCount,passagesCompleted:chunks,restoredPassages,checkpointSaved,message:saved?(reused?'Reused matching passage ':'Restored completed passage ')+chunks+' of '+passageCount:'Studio · passage '+chunks+' of '+passageCount+' complete'});if(last)break;
  }
  if(emitted!==total)throw Error('Studio separation ended before the audio.');
  await usefulPlan?.shared?.commit(usefulPlan.inputs);
  if(closed)throw Error('Studio separation is closed.');
  return {name:'Mel-Band RoFormer Deux',modelId:manifest.id,modelSha256:manifest.checkpointSHA256,runtime:nativePredict?'onnxruntime-android-cpu':'onnxruntime-web-wasm',sourceSeparated:true,sampleRate:RATE,sourceChannels:2,stems:['vocals','accompaniment'],method:'Dual trained stereo source separation; Float32 bounded transformer with complete attention',contextSeconds:13,coreSeconds:10,overlapSeconds:5,chunks,restoredPassages,estimated:true,analysisSeconds:timing.seconds(),alignment:'Original PCM clock; centered STFT and normalized overlap-add with complementary chunk crossfades',limitations:['Vocal and instrumental estimates can contain bleed; neither is an isolated bass instrument.','Lead and backing singers share one vocal source; no lyrics or word alignment.']};
 },async release(){if(closed)return;closed=true;stopTeam?.();await releaseStage();}};
}
root.LightForgeDeux={create,Transform,blockPass};if(typeof module!=='undefined'&&module.exports)module.exports=root.LightForgeDeux;
})(typeof self!=='undefined'?self:globalThis);

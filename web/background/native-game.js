/* Optional Android execution of the unchanged GAME graphs and diffusion steps. */
(function(root){'use strict';
 const ANALYSIS_CACHE_PROFILE='native-game-onnxruntime-android-1.25.1-v1';
 // Largest multiple of both a Float32 sample and a Base64 triplet below 64 KiB.
 const RATE=44100,MAX_SAMPLES=16*RATE,RAW_CHUNK=65532,MODEL='game-large-1.0.3-lightforge-1',PAIR_PROTOCOL='native-game-pair-v1',QUAD_PROTOCOL='native-game-quad-v1';
 const retryPairs=Symbol('recheck refused four passages'),littleEndian=new Uint8Array(Uint32Array.of(1).buffer)[0]===1;
 const abortError=()=>new DOMException('Analysis cancelled','AbortError');
 const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 const waiting=new Map(),wake=token=>waiting.get(token)?.();
 async function waitForStatus(token,ms){
  let timer;
  try{await new Promise(resolve=>{waiting.set(token,resolve);timer=setTimeout(resolve,ms);});}
  finally{waiting.delete(token);if(typeof clearTimeout==='function')clearTimeout(timer);}
 }
 const parse=raw=>{const value=JSON.parse(raw);if(!value||typeof value!=='object'||value.error)throw Error(value?.error||'Invalid native singing response.');return value;};
 function retirementError(){const error=Error('Native singing cleanup could not be confirmed. Restart LightForge before resuming analysis.');error.code='native-game-retirement-pending';return error;}
 function pack(pcm){
  // Take one private snapshot before progress callbacks can mutate the input.
  const bytes=new Uint8Array(pcm.byteLength);
  if(littleEndian){
   bytes.set(new Uint8Array(pcm.buffer,pcm.byteOffset,pcm.byteLength));
   const values=new Float32Array(bytes.buffer);
   for(let i=0;i<values.length;i++)if(!Number.isFinite(values[i]))throw Error('Singing input contains invalid samples.');
  }else{
   const view=new DataView(bytes.buffer);
   for(let i=0;i<pcm.length;i++){
    if(!Number.isFinite(pcm[i]))throw Error('Singing input contains invalid samples.');
    view.setFloat32(i*4,pcm[i],true);
   }
  }
  return bytes;
 }
 function encode(bytes){
  if(typeof bytes.toBase64==='function')return bytes.toBase64();
  // Keep the fallback bounded on older WebViews, including the final partial chunk.
  let text='';
  for(let i=0;i<bytes.length;i+=8192)text+=String.fromCharCode.apply(null,bytes.subarray(i,i+8192));
  return btoa(text);
 }
 function result(state,samples,language,seed){
  if(state.sampleRate!==RATE||state.samples!==samples||state.language!==language||state.seed!==seed||state.steps!==8||state.model!==MODEL||!Array.isArray(state.notes)||state.notes.length>1601)throw Error('Native singing result identity is invalid.');
  let end=0;const duration=samples/RATE;
  return state.notes.map(note=>{
   if(!note||!Number.isFinite(note.start)||!Number.isFinite(note.end)||!Number.isFinite(note.midi)||note.start<0||note.start<end-1e-6||note.end-note.start<.06-1e-6||note.end>duration+.001||note.midi<0||note.midi>127)throw Error('Native singing notes are invalid.');
   end=note.end;return {start:note.start,end:note.end,midi:note.midi};
  });
 }
 function create(bridge,jobId,onCompatibility=()=>{}){
  if(!bridge||['Availability','Begin','Append','Run','Status','Cancel','Release'].some(name=>typeof bridge['nativeGame'+name]!=='function'))return undefined;
  let batchAvailable=false,quadAvailable=false,groupAvailable=false;
  try{
   const availability=parse(bridge.nativeGameAvailability(jobId));
   if(availability.available!==true){onCompatibility('Native singing acceleration is unavailable; using verified WebAssembly.');return undefined;}
   batchAvailable=availability.batchProtocol===PAIR_PROTOCOL&&availability.maxBatchPassages===2&&availability.maxBatchInputBytes===2*MAX_SAMPLES*4&&typeof bridge.nativeGameBeginBatch==='function';
   quadAvailable=batchAvailable&&availability.quadProtocol===QUAD_PROTOCOL&&availability.maxQuadPassages===4&&availability.maxQuadInputBytes===4*MAX_SAMPLES*4;
   groupAvailable=availability.maxPcmGroupBytes===4*RAW_CHUNK&&typeof bridge.nativeGameAppendGroup==='function'&&typeof Uint8Array.prototype.toBase64==='function';
  }catch(error){root.LightForgeDiagnostics?.log('warn','native-game-compatibility',error);onCompatibility('Native singing acceleration is unavailable; using verified WebAssembly.');return undefined;}
  let released=false,disabled=false,busy=false,token=null,activeCall=null,cleanupUnknown=false;
  const cancel=()=>{if(token){wake(token);try{bridge.nativeGameCancel(jobId,token);}catch{}}};
  async function retire(){
   if(cleanupUnknown)throw retirementError();
   if(token){
    let terminal=false;
    for(let attempt=0;attempt<200;attempt++){
     let state;try{state=parse(bridge.nativeGameStatus(jobId,token));}catch{throw retirementError();}
     if(state.token!==token)throw retirementError();
     if(['completed','failed','cancelled'].includes(state.state)){terminal=true;break;}
     if(!['running','uploading'].includes(state.state))throw retirementError();
     cancel();await delay(100);
    }
    if(!terminal)throw retirementError();
   }
   try{parse(bridge.nativeGameRelease(jobId));}catch{throw retirementError();}
   token=null;
  }
  function batchIdentity(state,requests){
   if(state.batchProtocol!==(requests.length===4?QUAD_PROTOCOL:PAIR_PROTOCOL)||!Array.isArray(state.passages)||state.passages.length!==requests.length)throw Error('Native singing batch identity is invalid.');
   for(let i=0;i<requests.length;i++){const descriptor=state.passages[i],request=requests[i];if(!descriptor||Object.keys(descriptor).length!==3||descriptor.samples!==request.pcm.length||descriptor.language!==request.language||descriptor.seed!==request.seed)throw Error('Native singing batch passage identity is invalid.');}
  }
  const invoke=async(requests,count,signal,onProgress=()=>{})=>{
   const batch=count>1;
   if(released)throw Error('Native singing transcription is closed.');
   if(disabled)return undefined;
   if(busy)throw Error('A native singing passage is already active.');
   if(signal?.aborted)throw abortError();
   if(!Array.isArray(requests)||requests.length!==count||Array.from(requests).some(r=>!r||(count===4&&r.pcm?.length!==MAX_SAMPLES)))throw Error('Invalid native singing input.');
   const payloads=requests.map(request=>{if(!request||!(request.pcm instanceof Float32Array)||request.pcm.length<1||request.pcm.length>MAX_SAMPLES||![0,1,2,3,4].includes(request.language)||!Number.isInteger(request.seed)||request.seed<0||request.seed>0xffffffff)throw Error('Invalid native singing input.');return pack(request.pcm);});
   const descriptors=requests.map(({pcm,language,seed})=>({samples:pcm.length,language,seed}));busy=true;
   const call=(async()=>{
    try{
     const request=requests[0],started=parse(batch?bridge.nativeGameBeginBatch(jobId,JSON.stringify(descriptors)):bridge.nativeGameBegin(jobId,payloads[0].length,request.language,request.seed));
     // The service may decline before allocating any token. Only this
     // exact response permits retrying as pairs without a retirement.
     if(count===4&&started.retryPairs===true&&Object.keys(started).length===1)return retryPairs;
     token=started.token;
     if(typeof token!=='string'||!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(token)){cleanupUnknown=true;throw retirementError();}
     if(batch)batchIdentity(started,requests);
     signal?.addEventListener('abort',cancel,{once:true});
     const chunkSize=groupAvailable?4*RAW_CHUNK:RAW_CHUNK;
     for(const bytes of payloads)for(let first=0;first<bytes.length;first+=chunkSize){
      if(signal?.aborted||released)throw abortError();
      const encoded=encode(bytes.subarray(first,first+chunkSize));
      const state=parse(groupAvailable?bridge.nativeGameAppendGroup(jobId,token,encoded):bridge.nativeGameAppend(jobId,token,encoded));
      if(state.token!==token||state.state!=='uploading')throw Error('Native singing input upload stopped.');
      if(batch)batchIdentity(state,requests);
      onProgress({progress:Math.max(0,Math.min(.2,Number(state.progress)||0)),message:'Sending singing passage to Android'});
     }
     if(signal?.aborted||released)throw abortError();
     let state=parse(bridge.nativeGameRun(jobId,token)),quickChecks=5;
     while(true){
      if(signal?.aborted||released)throw abortError();
      if(state.token!==token)throw Error('Native singing passage identity changed.');
      if(batch)batchIdentity(state,requests);
      if(state.state==='completed'){
       if(batch&&(!Array.isArray(state.notes)||state.notes.length!==count))throw Error('Native singing batch notes are incomplete.');
       const notes=batch?requests.map((request,index)=>result({...state,...descriptors[index],notes:state.notes[index]},request.pcm.length,request.language,request.seed)):result(state,request.pcm.length,request.language,request.seed);await retire();
       onProgress({progress:1,message:'Native singing transcription complete'});
       if(signal?.aborted||released)throw abortError();return notes;
      }
      if(state.state!=='running')throw Error('Native singing transcription stopped.');
      const progress=Math.max(.2,Math.min(.99,Number(state.progress)||0));
      onProgress({progress,message:'Running singing transcription on Android'});
      // NativeGameTask reports .1 + .8 * model progress. At .9 the final
      // notes are ready but retirement still has to succeed. Split one poll.
      const finishing=progress>=.9&&quickChecks>0;
      if(finishing)quickChecks--;
      if(signal?.aborted||released)throw abortError();
      await waitForStatus(token,finishing?50:250);
      if(signal?.aborted||released)throw abortError();
      state=parse(bridge.nativeGameStatus(jobId,token));
     }
    }catch(error){
     cancel();await retire();
     if(signal?.aborted||released)throw abortError();
     if(error?.name==='AbortError')throw error;
     disabled=true;root.LightForgeDiagnostics?.log('warn','native-game-fallback',error);
     onCompatibility('Native singing acceleration stopped; restarting with verified WebAssembly.');return undefined;
    }finally{signal?.removeEventListener('abort',cancel);}
   })();
   activeCall=call;try{return await call;}finally{busy=false;if(activeCall===call)activeCall=null;}
  };
  const predict=(pcm,language,seed,signal,onProgress)=>invoke([{pcm,language,seed}],1,signal,onProgress);
  if(batchAvailable)predict.batch=(requests,signal,onProgress)=>invoke(requests,2,signal,onProgress);
  if(quadAvailable)predict.quad=async(requests,signal,onProgress=()=>{})=>{
   const value=await invoke(requests,4,signal,onProgress);
   if(value!==retryPairs)return value;
   const notes=[];
   for(let i=0;i<2;i++){
    const pair=await invoke(requests.slice(2*i,2*i+2),2,signal,p=>onProgress({...p,progress:(i+p.progress)/2}));
    if(!pair)return undefined;
    notes.push(...pair);
   }
   return notes;
  };
  predict.release=async()=>{
   if(released&&!activeCall&&!token&&!cleanupUnknown)return;
   released=true;cancel();if(activeCall)await activeCall.catch(()=>{});await retire();
  };
  predict.analysisCacheProfile=ANALYSIS_CACHE_PROFILE;
  return predict;
 }
 root.LightForgeNativeGame={create,wake,analysisCacheProfile:ANALYSIS_CACHE_PROFILE,constants:{RATE,MAX_SAMPLES,MODEL}};
})(window);

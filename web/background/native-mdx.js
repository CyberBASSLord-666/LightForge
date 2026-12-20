/* Optional Android bridge for the unchanged balanced UVR MDX graph. */
(function(root){'use strict';
 const ANALYSIS_CACHE_PROFILE='native-mdx-onnxruntime-android-1.25.1-v1';
 const ENSEMBLE_PROTOCOL='mdx-polarity-v1',littleEndian=new Uint8Array(Uint32Array.of(1).buffer)[0]===1;
 const BINS=3072,FRAMES=256,INPUT_FLOATS=4*BINS*FRAMES,INPUT_BYTES=INPUT_FLOATS*4,RAW_CHUNK=48*1024;
 const abortError=()=>new DOMException('Analysis cancelled','AbortError');
 const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 // The wake only prompts an owner-checked status read. A lost signal or
 // older service still completes through the normal polling interval.
 const waiting=new Map(),wake=token=>waiting.get(token)?.();
 async function waitForStatus(token){
  let timer;
  try{await new Promise(resolve=>{waiting.set(token,resolve);timer=setTimeout(resolve,250);});}
  finally{waiting.delete(token);if(typeof clearTimeout==='function')clearTimeout(timer);}
 }
 function parse(raw){const value=JSON.parse(raw);if(value?.error)throw Error(value.error);return value;}
 function encode(bytes){
  if(typeof bytes.toBase64==='function')return bytes.toBase64();
  // Older WebViews need a binary string. Bound the argument list and avoid
  // expanding every byte through a typed-array iterator.
  let text='';
  for(let i=0;i<bytes.length;i+=8192)text+=String.fromCharCode.apply(null,bytes.subarray(i,i+8192));
  return btoa(text);
 }
 function decodeAudio(buffer){
  const view=new DataView(buffer);
  if(view.byteLength!==INPUT_BYTES)throw Error('Native balanced audio is incomplete.');
  const output=new Float32Array(buffer);
  if(!littleEndian){
   for(let i=0;i<output.length;i++)output[i]=view.getFloat32(i*4,true);
  }
  for(let i=0;i<output.length;i++)if(!Number.isFinite(output[i]))throw Error('Native balanced audio contains invalid samples.');
  return output;
 }
 function create(bridge,jobId,onCompatibility=()=>{}){
  if(!bridge||typeof bridge.nativeMdxBegin!=='function'||typeof bridge.nativeMdxAppend!=='function'||typeof bridge.nativeMdxRun!=='function')return undefined;
  let ensembleAvailable=false;
  try{
   const availability=parse(bridge.nativeMdxAvailability?.(jobId)||'{"available":false}');
   if(typeof availability.available!=='boolean')throw Error('Invalid native balanced compatibility response.');
   if(!availability.available){onCompatibility('Balanced native acceleration is unavailable; using the verified WebAssembly separator.');return undefined;}
   ensembleAvailable=availability.ensembleProtocol===ENSEMBLE_PROTOCOL&&availability.inputBytes===INPUT_BYTES&&
    availability.graph==='mdx'&&availability.runtime==='1.25.1'&&typeof bridge.nativeMdxRunEnsemble==='function';
  }catch(error){
   // The bridge is deliberately optional. A model/runtime mismatch must not
   // prevent the quality-checked WebAssembly path from completing the show.
   root.LightForgeDiagnostics?.log('warn','native-mdx-compatibility',error);
   onCompatibility('Balanced native acceleration is unavailable; using the verified WebAssembly separator.');
   return undefined;
  }
  let released=false,disabled=false,token=null,activeCall=null;
  const invoke=async function(paired,encoded,signal,onProgress=()=>{}){
   if(released)throw Error('The native balanced separator is closed.');
   if(disabled)return undefined;
   if(activeCall)throw Error('A native balanced passage is already running.');
   if(signal?.aborted)throw abortError();
   if(!(encoded instanceof Float32Array)||encoded.length!==INPUT_FLOATS)throw Error('The native balanced separator received an invalid spectrum.');
   const call=(async()=>{
    let current=null;
    const cancel=()=>{if(current){wake(current);try{bridge.nativeMdxCancel(jobId,current);}catch{}}};
    try{
     const started=parse(bridge.nativeMdxBegin(jobId,encoded.byteLength));current=started.token;token=current;
     if(typeof current!=='string'||!/^[a-f0-9-]{36}$/.test(current))throw Error('Invalid native balanced passage response.');
     signal?.addEventListener('abort',cancel,{once:true});
     const bytes=new Uint8Array(encoded.buffer,encoded.byteOffset,encoded.byteLength);
     for(let first=0;first<bytes.length;first+=RAW_CHUNK){
      if(signal?.aborted||released)throw abortError();
      const state=parse(bridge.nativeMdxAppend(jobId,current,encode(bytes.subarray(first,first+RAW_CHUNK))));
      if(state.token!==current||state.state!=='uploading')throw Error(state.message||'Native balanced input upload stopped.');
      onProgress({progress:Math.max(0,Math.min(.25,Number(state.progress)||0)),message:state.message||'Sending balanced spectrum'});
     }
     if(signal?.aborted||released)throw abortError();
     let state=parse(paired?bridge.nativeMdxRunEnsemble(jobId,current):bridge.nativeMdxRun(jobId,current));
     while(true){
      if(signal?.aborted||released)throw abortError();
      if(state.token!==current)throw Error('Native balanced passage identity changed.');
      if(paired?state.ensembleProtocol!==ENSEMBLE_PROTOCOL:state.ensembleProtocol!==undefined)throw Error('Native balanced polarity mode changed.');
      if(state.state==='completed'){
       if(paired&&state.modelPasses!==2)throw Error('Native balanced polarity ensemble is incomplete.');
       const expected='https://appassets.androidplatform.net/background/native-mdx/'+current+'.bin';
       if(state.url!==expected)throw Error('Invalid native balanced audio response.');
       onProgress({progress:1,message:state.message||'Balanced MDX complete'});
       if(signal?.aborted||released)throw abortError();
       const response=await fetch(state.url,{cache:'no-store',signal});if(!response.ok)throw Error('Native balanced audio could not be read.');
       const output=await response.arrayBuffer();
       if(signal?.aborted||released)throw abortError();
       return decodeAudio(output);
      }
      if(state.state!=='running')throw Error(state.message||'Native balanced analysis stopped.');
      onProgress({progress:Math.max(.25,Math.min(.99,Number(state.progress)||0)),message:state.message||'Running balanced MDX'});
      if(signal?.aborted||released)throw abortError();
      await waitForStatus(current);if(signal?.aborted||released)throw abortError();state=parse(bridge.nativeMdxStatus(jobId,current));
     }
    }catch(error){
     cancel();
     if(signal?.aborted||released)throw abortError();
     if(error?.name==='AbortError')throw error;
     disabled=true;
     root.LightForgeDiagnostics?.log('warn','native-mdx-fallback',error);
     onCompatibility('Balanced native acceleration stopped; continuing with the verified WebAssembly separator.');
     return undefined;
    }finally{signal?.removeEventListener('abort',cancel);}
   })();
   activeCall=call;
   try{return await call;}finally{if(activeCall===call)activeCall=null;}
  };
  const predict=(encoded,signal,onProgress)=>invoke(false,encoded,signal,onProgress);
  if(ensembleAvailable)predict.ensemble=(encoded,signal,onProgress)=>invoke(true,encoded,signal,onProgress);
  predict.release=async()=>{
   if(released)return;released=true;wake(token);
   if(activeCall)await activeCall.catch(()=>{});
   if(token&&typeof bridge.nativeMdxStatus==='function'){
    for(let i=0;i<80;i++){
     let state;try{state=parse(bridge.nativeMdxStatus(jobId,token));}catch{break;}
     if(state.state!=='running'&&state.state!=='uploading')break;
     try{bridge.nativeMdxCancel(jobId,token);}catch{}await delay(100);
    }
   }
   if(typeof bridge.nativeMdxRelease==='function')try{const value=parse(bridge.nativeMdxRelease(jobId));if(value.error)throw Error(value.error);}catch(error){root.LightForgeDiagnostics?.log('warn','native-mdx-release',error);}
  };
  // A predictor-specific profile cannot leak onto the fallback wasm path.
  predict.analysisCacheProfile=ANALYSIS_CACHE_PROFILE;
  return predict;
 }
 root.LightForgeNativeMdx={create,wake,analysisCacheProfile:ANALYSIS_CACHE_PROFILE,constants:{BINS,FRAMES,INPUT_FLOATS,INPUT_BYTES}};
})(window);

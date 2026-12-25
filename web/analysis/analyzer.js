/* A fresh worker per model stage releases its entire WASM heap before the next.
 * Completed model work is retained under the source/settings/runtime identity.
 */
(function(scope){'use strict';
const base=new URL('.',document.currentScript.src),BASE_STAGES=Object.freeze(['rhythm','separation','voice','bass']);
const ANALYSIS_PIPELINE_REVISION='bounded-analysis-v3',ASSET_MANIFEST='ASSET_MANIFEST.json',HEX_256=/^[a-f0-9]{64}$/;
const REQUIRED_IMPLEMENTATION_ASSETS=Object.freeze(['analyzer.js','worker.js','models/features.json','models/model-manifest.json']);
let implementationAssets;
const qualityFor=options=>options?.analysisQuality==='quick'?'quick':options?.analysisQuality==='balanced'?'balanced':'precision';
function stagesFor(options){
 const stages=qualityFor(options)==='quick'?['rhythm']:BASE_STAGES;
 return options?.recurrenceAnalysis===true?[...stages,'recurrence']:stages;
}
const CACHE_QUERY_EXECUTIONS=Object.freeze({
 'wasm-v1':'wasm',
 'native-deux-v1':'native-deux',
 'native-mdx-v1':'native-mdx',
 'native-game-v1':'native-game',
 'native-deux-v1+native-game-v1':'native-deux+native-game',
 'native-mdx-v1+native-game-v1':'native-mdx+native-game'
});
const normalizeRefreshEpoch=value=>typeof value==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[1-5][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(value)?value.toLowerCase():null;
const validRefreshEpoch=value=>normalizeRefreshEpoch(value)!==null;
const suppliedRefreshEpochIsInvalid=value=>value!==undefined&&value!==null&&value!==''&&!validRefreshEpoch(value);
const validNativeProfile=value=>typeof value==='string'&&/^[A-Za-z0-9._:+-]{1,160}$/.test(value);
function nativeCapabilities(options={}){
 if(qualityFor(options)==='quick'){
  const invalid=options.cacheIdentityQuery===true&&(options.cacheIdentityExecution!=='wasm-v1'||options.cacheIdentityNativeRuntimeProfile!=='wasm');
  return {hasNative:false,hasMdx:false,hasGame:false,execution:invalid?'invalid-cache-query':'wasm-v1'};
 }
 if(options.cacheIdentityQuery===true){
  const execution=options.cacheIdentityExecution,profile=options.cacheIdentityNativeRuntimeProfile,kind=CACHE_QUERY_EXECUTIONS[execution],quality=options.analysisQuality==='balanced'?'balanced':'precision';
  const parts=typeof profile==='string'?profile.split('+'):[],kinds=kind?.split('+')||[];
  const valid=kind==='wasm'?profile==='wasm':validNativeProfile(profile)&&parts.length===kinds.length&&kinds.length>0&&kinds.every((component,i)=>parts[i].startsWith(component+'-')&&(component!=='native-deux'||quality==='precision')&&(component!=='native-mdx'||quality==='balanced'));
  if(valid)return {hasNative:kinds.includes('native-deux'),hasMdx:kinds.includes('native-mdx'),hasGame:kinds.includes('native-game'),execution};
  return {hasNative:false,hasMdx:false,hasGame:false,execution:'invalid-cache-query'};
 }
 const hasNative=typeof options.nativePredict==='function'&&options.analysisQuality!=='balanced',hasMdx=typeof options.nativeMdx==='function'&&options.analysisQuality==='balanced',hasGame=typeof options.nativeGame==='function';
 return {hasNative,hasMdx,hasGame,execution:[hasNative?'native-deux-v1':null,hasMdx?'native-mdx-v1':null,hasGame?'native-game-v1':null].filter(Boolean).join('+')||'wasm-v1'};
}
function nativeRuntimeProfile(options,hasNative,hasMdx,hasGame){
 if(options.cacheIdentityQuery===true){
  const profile=options.cacheIdentityNativeRuntimeProfile;
  return validNativeProfile(profile)?profile:null;
 }
 if(!hasNative&&!hasMdx&&!hasGame)return 'wasm';
 const profile=options.nativeRuntimeProfile;
 if(hasGame){const parts=typeof profile==='string'?profile.split('+'):[],kinds=[hasNative?'native-deux':null,hasMdx?'native-mdx':null,'native-game'].filter(Boolean);if(parts.length!==kinds.length||!kinds.every((kind,i)=>parts[i].startsWith(kind+'-')))return null;}
 return validNativeProfile(profile)?profile:null;
}
function validAssetRecord(value){return !!value&&Number.isSafeInteger(value.bytes)&&value.bytes>0&&typeof value.sha256==='string'&&HEX_256.test(value.sha256);}
// Each MDX pass returns over three million floats on the WebView thread.
// Scan the exact view without a generic array callback per element.
function allFinite(samples){
 for(let i=0,n=samples.length;i<n;i++)if(!Number.isFinite(samples[i]))return false;
 return true;
}
async function assetsFingerprint(signal){
 if(implementationAssets)return implementationAssets;
 const response=await fetch(new URL(ASSET_MANIFEST,base),{cache:'no-store',signal});
 if(!response||!response.ok)throw Error('Analysis asset manifest is unavailable.');
 const raw=await response.text(),manifest=JSON.parse(raw);
 for(const path of REQUIRED_IMPLEMENTATION_ASSETS)if(!validAssetRecord(manifest?.[path]))throw Error('Analysis asset manifest is incomplete.');
 const fingerprint=await scope.LightForgeAnalysisStore.hash(new TextEncoder().encode(raw));
 if(!HEX_256.test(fingerprint))throw Error('Analysis asset manifest fingerprint is invalid.');
 implementationAssets={fingerprint,manifest};return implementationAssets;
}
async function implementationFingerprint(options,hasNative,hasMdx,hasGame,signal){
 const native=nativeRuntimeProfile(options,hasNative,hasMdx,hasGame);
 try{
  const assets=(await assetsFingerprint(signal)).fingerprint;
  if(!native)throw Error('Native analysis cache profile is unavailable.');
  const fingerprint=await scope.LightForgeAnalysisStore.hash(new TextEncoder().encode(JSON.stringify({schemaVersion:1,pipeline:ANALYSIS_PIPELINE_REVISION,assets,native})));
  if(!HEX_256.test(fingerprint))throw Error('Analysis implementation fingerprint is invalid.');
  return {fingerprint,assets,native,verified:true};
 }catch(error){
  if(error?.name==='AbortError')throw error;
  // A manifest/profile that cannot be proven current must never reuse a
  // completed semantic timeline. Keep analysis available with a fresh,
  // nonpersistent identity and leave verified assets as the only memoized data.
  scope.LightForgeDiagnostics?.log('error','analysis-cache-identity',error);
  return {fingerprint:'unverified-'+crypto.randomUUID(),assets:'unverified',native:native||'unverified',verified:false};
 }
}
async function analysisCacheIdentity(options={},signal,refreshEpoch=null){
 const {hasNative,hasMdx,hasGame,execution}=nativeCapabilities(options),sourcePersistent=HEX_256.test(options.analysisIdentity||''),identity=sourcePersistent?options.analysisIdentity:crypto.randomUUID(),isQuery=options.cacheIdentityQuery===true;
 const queryEpoch=isQuery?normalizeRefreshEpoch(options.cacheIdentityRefreshEpoch):null,explicitEpoch=normalizeRefreshEpoch(refreshEpoch),invalidEpoch=(isQuery&&suppliedRefreshEpochIsInvalid(options.cacheIdentityRefreshEpoch))||(!isQuery&&suppliedRefreshEpochIsInvalid(refreshEpoch));
 const invalidQuery=(isQuery&&execution==='invalid-cache-query')||invalidEpoch,epoch=explicitEpoch||queryEpoch;
 const implementation=invalidQuery?{fingerprint:'unverified-'+crypto.randomUUID(),assets:'unverified',native:'unverified',verified:false}:await implementationFingerprint(options,hasNative,hasMdx,hasGame,signal),persistent=sourcePersistent&&implementation.verified===true&&!invalidQuery;
 const quality=qualityFor(options);
 const binding={pipeline:ANALYSIS_PIPELINE_REVISION,release:scope.LightForgeVersion?.name||'unknown',identity,refreshEpoch:epoch,quality,sensitivity:options.sensitivity??.82,bpmOverride:options.bpmOverride??null,estimatedPercussionEvidence:quality==='quick'||options.enableEstimatedPercussionEvidence===true,...(quality!=='quick'&&options.instrumentDetail===true?{instrumentDetail:true}:{}),execution,implementationFingerprint:implementation.fingerprint};
 const workId=await scope.LightForgeAnalysisStore.hash(new TextEncoder().encode(JSON.stringify(binding)));
 return {schemaVersion:1,pipeline:ANALYSIS_PIPELINE_REVISION,persistent,verified:implementation.verified===true,workId,execution,refreshEpoch:epoch,implementationFingerprint:implementation.fingerprint,assetFingerprint:implementation.assets,nativeRuntimeProfile:implementation.native};
}
// Studio separation and singing inference use the original 44.1 kHz WAV and
// its sample clock. Neither consumes a beat grid, user overrides or a project
// name. Only these stages can share a namespace. A forced refresh (including
// its retries) stays entirely inside the original epoch-scoped namespace.
async function studioWorkIdentity(options,identity,windowScope=false){
 const store=scope.LightForgeAnalysisStore,pcm=options.studioPcmSha256;
 if(!identity.persistent||!identity.verified||identity.refreshEpoch||qualityFor(options)!=='precision'||
    typeof pcm!=='string'||!HEX_256.test(pcm)||typeof store.contentAddress!=='function')return null;
 try{
  // Only a fully hashed native input window may cross a source revision.
  // Keep all other Studio records, including stems, scoped to the whole song.
  const key=await store.contentAddress(windowScope?'studio-deux-windows':'studio-stems',{
   version:1,pipeline:identity.pipeline,release:scope.LightForgeVersion?.name||'unknown',
   quality:'precision',pcm:windowScope?null:pcm,execution:identity.execution,implementationFingerprint:identity.implementationFingerprint
  });
  return typeof key==='string'&&HEX_256.test(key)?key:null;
 }catch(error){
  if(error?.name==='AbortError')throw error;
  return null;
 }
}
// The service owns this immutable WAV and hashes it before starting the job.
// Track every separator input, including the Android kernels outside the
// worker directory. A graphics release or new singing graph cannot affect
// this stage. A missing binding keeps the older release-scoped fallback.
async function nativeStudioScope(audioUrl,options,identity){
 const project=options.projectId,profile=identity.nativeRuntimeProfile?.split('+')[0];
 const manifest=implementationAssets?.manifest;
 if(!identity.persistent||!identity.verified||identity.refreshEpoch||!manifest||
    implementationAssets.fingerprint!==identity.assetFingerprint||
    typeof project!=='string'||!/^[A-Za-z0-9_-]{1,80}$/.test(project)||
    String(audioUrl)!=='https://appassets.androidplatform.net/project/'+project+'/audio.wav'||
    !profile?.startsWith('native-deux-')||options.nativePredict?.analysisCacheProfile!==profile)return null;
 const paths=['deux-native-identity.json','models/deux/manifest.json',
  'models/deux/front.onnx','models/deux/head-0.onnx','models/deux/head-1.onnx',
  'worker.js','wav-reader.js','work-store.js','separator-deux.js','deux-batches.js'];
 for(let i=0;i<12;i++)for(const axis of ['time','frequency'])
  paths.push('models/deux/block-'+String(i).padStart(2,'0')+'-'+axis+'.onnx');
 if(paths.some(path=>!validAssetRecord(manifest[path]))||
    !validAssetRecord(manifest['models/features.json'])||!validAssetRecord(manifest['stem-cache.js']))return null;
 try{
  const store=scope.LightForgeAnalysisStore;
  const windows=await store.contentAddress('native-deux-inputs',{
   version:1,pipeline:identity.pipeline,profile,inputs:paths.map(path=>[path,manifest[path]])
  });
  if(!HEX_256.test(windows))return null;
  const stems=await store.contentAddress('native-deux-stems',{
   version:1,windows,pcm:options.studioPcmSha256,features:manifest['models/features.json'],writer:manifest['stem-cache.js']
  });
  return HEX_256.test(stems)&&windows!==stems?{windows,stems}:null;
 }catch(error){
  if(error?.name==='AbortError')throw error;
  return null;
 }
}
// A GAME failure happens after separation has committed. Only this live
// invocation may hand its upstream result to a replacement voice worker.
// The completed analysis describes the separator actually used, while the
// downstream checkpoint namespace also binds the precise stem generation.
async function voiceRetryPlan(options,producer,studioWorkId,cacheKey,value,signal){
 const store=scope.LightForgeAnalysisStore,meta=value?.stemCache,model=value?.separation;
 const sourceId=studioWorkId||options.projectId||'';
 if(!producer.persistent||!producer.verified||typeof store.contentAddress!=='function'||
    meta?.version!==2||meta.key!==cacheKey||meta.sourceId!==sourceId||
    !model?.sourceSeparated||!model.modelId||!HEX_256.test(model.modelSha256)||
    !Number.isSafeInteger(model.chunks)||model.chunks<1)return null;
 const {hasNative,hasMdx}=nativeCapabilities(options);
 const nativeSeparator=hasNative||(hasMdx&&model.nativeModelPasses>0);
 if(model.runtime!==(nativeSeparator?'onnxruntime-android-cpu':'onnxruntime-web-wasm'))return null;
 try{
  const nativeRuntimeProfile=hasNative||hasMdx?producer.nativeRuntimeProfile.split('+')[0]:undefined;
  const identity=await analysisCacheIdentity({...options,nativeGame:undefined,nativeRuntimeProfile},signal,producer.refreshEpoch);
  if(!identity.persistent||identity.assetFingerprint!==producer.assetFingerprint)return null;
  const workId=await store.contentAddress('wasm-voice-retry',{
   version:1,producer:producer.workId,consumer:identity.workId,stemCache:meta,model:model.modelSha256
  });
  if(!HEX_256.test(workId)||[studioWorkId,producer.workId,identity.workId].includes(workId))return null;
  return {identity,workId,source:{workId:studioWorkId||producer.workId,sourceId}};
 }catch(error){
  if(error?.name==='AbortError'||error?.code==='analysis-cache-stale')throw error;
  return null;
 }
}
function createDiagnosticClock(){
 let factory;try{factory=scope.LightForgeDiagnosticClock;}catch(_){return {start:0,now:()=>null,elapsed:()=>0};}
 if(factory&&typeof factory.create==='function')try{
  const clock=factory.create(scope);
  if(clock&&typeof clock.now==='function'&&typeof clock.elapsed==='function')return clock;
 }catch(_){ }
 // Timing is optional. A missing or hostile runtime clock must not prevent
 // analysis, cache recovery, or FSEQ compilation from completing.
 return {start:0,now:()=>null,elapsed:()=>0};
}
function resourceDiagnostics(timings,scheduler,totalWallClockMs){
 const api=scope.LightForgeResourceDiagnostics;
 if(!api||typeof api.pipeline!=='function'||typeof api.validate!=='function')return null;
 const stages={};
 for(const [stage,timing] of Object.entries(timings)){
  const resources=timing?.profile?.resources;
  if(!resources)return null;
  try{if(api.validate(resources)!==true)return null;}catch(_){return null;}
  stages[stage]=resources;
 }
 try{return api.pipeline(stages,scheduler,totalWallClockMs);}catch(error){scope.LightForgeDiagnostics?.log('error','analysis-resource-diagnostics',error);return null;}
}
async function analyze(audioUrl,options={},onProgress=()=>{},signal){
 const aborted=()=>new DOMException('Analysis cancelled','AbortError');
 if(signal?.aborted)throw aborted();
 const {nativePredict,nativeMdx,nativeGame,readStudioThreads,analysisImplementationFingerprint:ignoredImplementationFingerprint,analysisAssetFingerprint:ignoredAssetFingerprint,nativeRuntimeProfile:ignoredNativeRuntimeProfile,cacheIdentityQuery:ignoredCacheIdentityQuery,cacheIdentityNativeRuntimeProfile:ignoredCacheIdentityNativeRuntimeProfile,cacheIdentityExecution:ignoredCacheIdentityExecution,cacheIdentityRefreshEpoch:ignoredCacheIdentityRefreshEpoch,analysisRefreshEpoch:requestedRefreshEpoch,analysisNativeFallback:requestedNativeFallback,onNativeFallback:requestedNativeFallbackPersistence,...serializableOptions}=options;
 const actualOptions={...serializableOptions,nativePredict,nativeMdx,nativeGame,nativeRuntimeProfile:options.nativeRuntimeProfile};
 if(suppliedRefreshEpochIsInvalid(requestedRefreshEpoch))throw Error('Analysis refresh epoch is invalid. Start a fresh analysis again.');
 const refreshEpoch=normalizeRefreshEpoch(requestedRefreshEpoch);
 const {hasNative,hasMdx,hasGame}=nativeCapabilities(actualOptions),cacheIdentity=await analysisCacheIdentity(actualOptions,signal,refreshEpoch),persistent=cacheIdentity.persistent,workId=cacheIdentity.workId;
 const studioWorkId=await studioWorkIdentity(actualOptions,cacheIdentity);
 const portable=studioWorkId&&hasNative?await nativeStudioScope(audioUrl,actualOptions,cacheIdentity):null;
 const studioSeparationId=portable?.stems||null;
 const studioWindowId=portable?.windows||(studioWorkId&&hasNative?await studioWorkIdentity(actualOptions,cacheIdentity,true):null);
 // The Android rhythm pass has a second WAV. It is only portable with
 // both source digests. Browser imports use the original Blob throughout.
 let studioRhythmId=null;
 if(studioWorkId){
  const rhythm=actualOptions.analysisUrl?actualOptions.studioRhythmSha256:actualOptions.studioPcmSha256;
  if(typeof rhythm==='string'&&HEX_256.test(rhythm))try{
   studioRhythmId=await scope.LightForgeAnalysisStore.contentAddress('studio-beat-this',{
    version:1,studioWorkId,rhythm,source:actualOptions.analysisUrl?'analysis':'original'
   });
  }catch(error){if(error?.name==='AbortError')throw error;}
 }
 const id=(studioSeparationId||studioWorkId||workId).slice(0,32),cacheKey='stem-'+[id.slice(0,8),id.slice(8,12),id.slice(12,16),id.slice(16,20),id.slice(20)].join('-');
 // Only opaque addresses go to the stage workers. Ignore any caller-supplied
 // address, including a previous native execution's address on WASM fallback.
 delete serializableOptions.studioPcmSha256;
 delete serializableOptions.studioRhythmSha256;
 delete serializableOptions.studioRhythmId;
 delete serializableOptions.studioWorkId;
 delete serializableOptions.studioWindowId;
 delete serializableOptions.studioSeparationId;
 delete serializableOptions.androidThreads;
 const fallbackDiagnostic=requestedNativeFallback&&typeof requestedNativeFallback==='object'&&typeof requestedNativeFallback.attemptedExecution==='string'&&typeof requestedNativeFallback.reason==='string'?{schemaVersion:1,attemptedExecution:requestedNativeFallback.attemptedExecution.slice(0,80),reason:requestedNativeFallback.reason.slice(0,120),resultExecution:'wasm-v1'}:null;
 const clock=createDiagnosticClock(),runOptions={...serializableOptions,cacheKey,workId,supportsNativeDeux:hasNative,supportsNativeMdx:hasMdx,supportsNativeMdxEnsemble:hasMdx&&typeof nativeMdx.ensemble==='function',supportsNativeGame:hasGame,supportsNativeGameBatch:hasGame&&typeof nativeGame.batch==='function',supportsNativeGameQuad:hasGame&&typeof nativeGame.batch==='function'&&typeof nativeGame.quad==='function',analysisImplementationFingerprint:cacheIdentity.implementationFingerprint,analysisAssetFingerprint:cacheIdentity.assetFingerprint,nativeRuntimeProfile:cacheIdentity.nativeRuntimeProfile},stages=stagesFor(actualOptions),timings={},started=clock.start;let value={},progress=0;
 let voiceRetry=null,fallbackPersisted=false;
 async function persistFallback(reason){
  if(signal?.aborted)throw aborted();
  if(!fallbackPersisted&&typeof requestedNativeFallbackPersistence==='function'){
   const persisted=await requestedNativeFallbackPersistence({attemptedExecution:cacheIdentity.execution,reason});
   if(persisted!==true)throw Error('The native fallback checkpoint could not be persisted safely.');
   fallbackPersisted=true;
  }
  if(signal?.aborted)throw aborted();
 }
 function runStage(stage){return new Promise((resolve,reject)=>{
  if(signal?.aborted){reject(aborted());return;}
  const retryStart=stage==='voice'&&voiceRetry?progress:null;
  scope.LightForgeDiagnostics?.log('info','analysis-worker','Stage started: '+stage);
  const worker=new Worker(new URL('worker.js',base)),controller=new AbortController();let finished=false,lastActivity=clock.now(),nativeActive=false,nativeMdxActive=false,nativeGameActive=false;
  const watchdog=setInterval(()=>{if(clock.elapsed(lastActivity)>12*60*1000)end(new Error('Analysis stopped making progress during '+stage+'. Completed passages are saved; resume to continue.'));},15000);
  function cleanup(){clearInterval(watchdog);worker.terminate();controller.abort();signal?.removeEventListener('abort',abort);}
  function end(error,result){if(finished)return;finished=true;scope.LightForgeDiagnostics?.log(error&&error.name!=='AbortError'?'error':'info','analysis-worker',error||'Stage completed: '+stage);cleanup();error?reject(error):resolve(result);}
  function abort(){end(aborted());}
  signal?.addEventListener('abort',abort,{once:true});
  worker.onmessage=e=>{
   if(finished)return;const m=e.data;lastActivity=clock.now();
   if(m.type==='progress'){
    let next=Math.min(1,Number(m.value.progress)||0),update=m.value;
    if(runOptions.analysisQuality==='quick'&&stage==='rhythm'){
     // Rhythm owns the first 40% of a separated pass, but almost the
     // whole Quick Mix pass. Keep the final slice for optional recurrence.
     next=Math.min(1,next/.4)*(runOptions.recurrenceAnalysis===true ? .94 : 1);
    }
    if(retryStart!==null){
     // Fit the new voice pass into the remaining part of its 82–98.5% range.
     // Otherwise a late failure can leave the overall progress stuck for minutes.
     next=retryStart+Math.max(0,.985-retryStart)*Math.min(1,Math.max(0,(next-.82)/.165));
     update={...update,detail:'Vocal retry · '+(update.detail||update.stage)};
    }
    progress=Math.max(progress,next);
    scope.LightForgeDiagnostics?.progress('analysis-worker',{...update,stage,progress});
    try{onProgress({...update,analysisStage:stage,progress,elapsedSeconds:clock.elapsed(started)/1000,completedStages:Object.keys(timings).length,restoredStages:Object.values(timings).filter(t=>t.restored).length});}catch(error){end(error);}return;
   }
   if(m.type==='native-deux'){
    const remainingUseful=m.remainingUseful===undefined?-1:m.remainingUseful;
    if(stage!=='separation'||!hasNative||nativeActive||!Number.isSafeInteger(m.requestId)||!Number.isSafeInteger(m.startSample)||(remainingUseful!==-1&&(!Number.isSafeInteger(remainingUseful)||remainingUseful<1||remainingUseful>2880))){end(new Error('Invalid native studio request.'));return;}
    nativeActive=true;let nativeProgress=-1,nativeMessage='';
    const reportNative=p=>{
     if(finished||!p||!Number.isFinite(p.progress))return;
     if(p.progress<=nativeProgress&&p.message===nativeMessage)return;
     lastActivity=clock.now();nativeProgress=Math.max(nativeProgress,p.progress);nativeMessage=p.message;
     worker.postMessage({type:'native-deux-progress',requestId:m.requestId,value:{progress:Math.max(0,Math.min(1,p.progress)),message:String(p.message||'Studio analysis')}});
    };
    Promise.resolve().then(()=>nativePredict(m.startSample,controller.signal,reportNative,remainingUseful,m.adjacent===true&&remainingUseful>=2)).then(result=>{
     if(finished)return;if(typeof result?.url!=='string')throw Error('Native studio output is unavailable.');
     nativeActive=false;lastActivity=clock.now();worker.postMessage({type:'native-deux-result',requestId:m.requestId,url:result.url});
    }).catch(error=>{if(!finished){scope.LightForgeDiagnostics?.log(error?.name==='AbortError'?'info':'error','analysis',error);nativeActive=false;if(error?.name==='AbortError')worker.postMessage({type:'native-deux-result',requestId:m.requestId,aborted:true,message:error.message||'Analysis cancelled'});else worker.postMessage({type:'native-deux-result',requestId:m.requestId,fallback:true,message:typeof error?.message==='string'?error.message.slice(0,320):undefined});}});return;
   }
   if(m.type==='native-mdx'){
    const ensemble=m.ensemble===true;
    if(stage!=='separation'||!hasMdx||nativeMdxActive||!Number.isSafeInteger(m.requestId)||!(m.buffer instanceof ArrayBuffer)||
       (m.ensemble!==undefined&&typeof m.ensemble!=='boolean')||
       (ensemble&&(!runOptions.supportsNativeMdxEnsemble||m.buffer.byteLength!==4*3072*256*4))){end(new Error('Invalid native balanced request.'));return;}
    nativeMdxActive=true;let nativeProgress=-1,nativeMessage='';const expectedFloats=m.buffer.byteLength/Float32Array.BYTES_PER_ELEMENT;
    const reportNative=p=>{
     if(finished||!p||!Number.isFinite(p.progress))return;
     if(p.progress<=nativeProgress&&p.message===nativeMessage)return;
     lastActivity=clock.now();nativeProgress=Math.max(nativeProgress,p.progress);nativeMessage=p.message;
     worker.postMessage({type:'native-mdx-progress',requestId:m.requestId,value:{progress:Math.max(0,Math.min(1,p.progress)),message:String(p.message||'Balanced MDX analysis')}});
    };
    const predict=ensemble?nativeMdx.ensemble:nativeMdx;
    Promise.resolve().then(()=>predict(new Float32Array(m.buffer),controller.signal,reportNative)).then(result=>{
     if(finished)return;nativeMdxActive=false;lastActivity=clock.now();
     const valid=result instanceof Float32Array&&result.length===expectedFloats&&allFinite(result);
     if(!valid){worker.postMessage({type:'native-mdx-result',requestId:m.requestId,fallback:true});return;}
     // Transfer only a standalone full ArrayBuffer. Shared buffers and subviews
     // are copied so unrelated samples never cross the worker boundary.
     const fullArrayBuffer=result.buffer instanceof ArrayBuffer&&result.byteOffset===0&&result.byteLength===result.buffer.byteLength;
     const buffer=fullArrayBuffer?result.buffer:Float32Array.from(result).buffer;
     worker.postMessage({type:'native-mdx-result',requestId:m.requestId,buffer,...(ensemble?{ensemble:true}:{})},[buffer]);
    }).catch(error=>{if(!finished){scope.LightForgeDiagnostics?.log(error?.name==='AbortError'?'info':'error','analysis',error);nativeMdxActive=false;if(error?.name==='AbortError')worker.postMessage({type:'native-mdx-result',requestId:m.requestId,aborted:true,message:error.message||'Analysis cancelled'});else worker.postMessage({type:'native-mdx-result',requestId:m.requestId,fallback:true,message:typeof error?.message==='string'?error.message.slice(0,320):undefined});}});return;
   }
   if(m.type==='native-game-batch'){
    const validPassage=passage=>passage&&Object.keys(passage).length===3&&passage.buffer instanceof ArrayBuffer&&passage.buffer.byteLength>=4&&passage.buffer.byteLength<=44100*16*4&&passage.buffer.byteLength%4===0&&[0,1,2,3,4].includes(passage.language)&&Number.isInteger(passage.seed)&&passage.seed>=0&&passage.seed<=0xffffffff;
    const count=Array.isArray(m.passages)?m.passages.length:0;
    if(stage!=='voice'||voiceRetry||!hasGame||!runOptions.supportsNativeGameBatch||nativeGameActive||!Number.isSafeInteger(m.requestId)||
       (count!==2&&!(count===4&&runOptions.supportsNativeGameQuad))||
       !Array.from(m.passages).every(p=>validPassage(p)&&(count!==4||p.buffer.byteLength===44100*16*4))||
       new Set(m.passages.map(p=>p.buffer)).size!==count){end(new Error('Invalid native singing pair request.'));return;}
    const requests=m.passages.map(passage=>({pcm:new Float32Array(passage.buffer),language:passage.language,seed:passage.seed}));
    if(requests.some(request=>!allFinite(request.pcm))){end(new Error('Invalid native singing audio.'));return;}
    nativeGameActive=true;let nativeProgress=-1,nativeMessage='';
    const reportNative=p=>{
     if(finished||!p||!Number.isFinite(p.progress))return;
     if(p.progress<=nativeProgress&&p.message===nativeMessage)return;
     lastActivity=clock.now();nativeProgress=Math.max(nativeProgress,p.progress);nativeMessage=p.message;
     worker.postMessage({type:'native-game-batch-progress',requestId:m.requestId,value:{progress:Math.max(0,Math.min(1,p.progress)),message:String(p.message||'Singing transcription')}});
    };
    Promise.resolve().then(()=>nativeGame[count===4?'quad':'batch'](requests,controller.signal,reportNative)).then(notes=>{
     if(finished)return;nativeGameActive=false;lastActivity=clock.now();
     worker.postMessage({type:'native-game-batch-result',requestId:m.requestId,...(Array.isArray(notes)&&notes.length===count&&Array.from(notes).every(Array.isArray)?{notes}:{fallback:true})});
    }).catch(error=>{if(!finished){scope.LightForgeDiagnostics?.log(error?.name==='AbortError'?'info':'error','analysis',error);nativeGameActive=false;if(error?.name==='AbortError')worker.postMessage({type:'native-game-batch-result',requestId:m.requestId,aborted:true,message:error.message||'Analysis cancelled'});else worker.postMessage({type:'native-game-batch-result',requestId:m.requestId,fallback:error?.code!=='native-game-retirement-pending',code:error?.code==='native-game-retirement-pending'?error.code:undefined,message:typeof error?.message==='string'?error.message.slice(0,320):undefined});}});return;
   }
   if(m.type==='native-game'){
    if(stage!=='voice'||voiceRetry||!hasGame||nativeGameActive||!Number.isSafeInteger(m.requestId)||!(m.buffer instanceof ArrayBuffer)||m.buffer.byteLength<4||m.buffer.byteLength>44100*16*4||m.buffer.byteLength%4!==0||![0,1,2,3,4].includes(m.language)||!Number.isInteger(m.seed)||m.seed<0||m.seed>0xffffffff){end(new Error('Invalid native singing request.'));return;}
    const pcm=new Float32Array(m.buffer);if(!allFinite(pcm)){end(new Error('Invalid native singing audio.'));return;}
    nativeGameActive=true;let nativeProgress=-1,nativeMessage='';
    const reportNative=p=>{
     if(finished||!p||!Number.isFinite(p.progress))return;
     if(p.progress<=nativeProgress&&p.message===nativeMessage)return;
     lastActivity=clock.now();nativeProgress=Math.max(nativeProgress,p.progress);nativeMessage=p.message;
     worker.postMessage({type:'native-game-progress',requestId:m.requestId,value:{progress:Math.max(0,Math.min(1,p.progress)),message:String(p.message||'Singing transcription')}});
    };
    Promise.resolve().then(()=>nativeGame(pcm,m.language,m.seed,controller.signal,reportNative)).then(notes=>{
     if(finished)return;nativeGameActive=false;lastActivity=clock.now();
     // The GAME adapter validates complete unrounded notes before checkpoint
     // writes or shared stitching. Undefined is an explicit fenced restart.
     worker.postMessage({type:'native-game-result',requestId:m.requestId,...(Array.isArray(notes)?{notes}:{fallback:true})});
    }).catch(error=>{if(!finished){scope.LightForgeDiagnostics?.log(error?.name==='AbortError'?'info':'error','analysis',error);nativeGameActive=false;if(error?.name==='AbortError')worker.postMessage({type:'native-game-result',requestId:m.requestId,aborted:true,message:error.message||'Analysis cancelled'});else worker.postMessage({type:'native-game-result',requestId:m.requestId,fallback:error?.code!=='native-game-retirement-pending',code:error?.code==='native-game-retirement-pending'?error.code:undefined,message:typeof error?.message==='string'?error.message.slice(0,320):undefined});}});return;
   }
   if(m.type==='result'){timings[stage]={seconds:Number.isFinite(m.seconds)?m.seconds:0,restored:!!m.restored,profile:m.profile&&m.profile.schemaVersion===1?m.profile:null};end(null,m.value);}
   else{const error=new Error(m.message||'Music analysis failed during '+stage+'.');if(typeof m.code==='string')error.code=m.code;if(typeof m.stack==='string')error.stack=m.stack.slice(0,8192);end(error);}
  };
  worker.onerror=e=>end(new Error(e.message||'The '+stage+' engine stopped. Completed passages are saved; reopen and resume.'));
  worker.onmessageerror=()=>end(new Error('The '+stage+' engine returned an unreadable response.'));
  // Recheck immediately before each heavy stage, including a WASM retry.
  // The callback stays on the service thread and cannot be restored from JSON.
  let androidThreads;
  if(typeof readStudioThreads==='function'){
   androidThreads=0;
   if(qualityFor(runOptions)==='precision'&&['rhythm','separation','voice'].includes(stage))try{
    const threads=readStudioThreads();
    if([1,2,3,4,8].includes(threads))androidThreads=threads;
   }catch(_){/* Older WebViews keep the original limits. */}
  }
  const workerOptions={...runOptions,studioWorkId,studioRhythmId,studioWindowId,studioSeparationId,androidThreads,voiceRetrySource:undefined};
  if(voiceRetry)Object.assign(workerOptions,{
   workId:voiceRetry.workId,voiceRetrySource:stage==='voice'?voiceRetry.source:undefined,
   studioWorkId:null,studioRhythmId:null,studioWindowId:null,studioSeparationId:null,
   supportsNativeDeux:false,supportsNativeMdx:false,supportsNativeMdxEnsemble:false,
   supportsNativeGame:false,supportsNativeGameBatch:false,supportsNativeGameQuad:false,
   nativeRuntimeProfile:voiceRetry.identity.nativeRuntimeProfile,analysisImplementationFingerprint:voiceRetry.identity.implementationFingerprint
  });
  try{worker.postMessage({audioUrl:String(audioUrl),options:workerOptions,stage,value});}catch(error){end(error);}
 });}
 let schedulerLease=null,schedulerDiagnostics=null,restartWithWasm=false,restartProgress=0,restartReason=null;
 try{
  // This admission gate owns no audio/model state. It only prevents two
  // complete model pipelines from contending for bounded heap/checkpoint IO.
  const scheduler=scope.LightForgeAnalysisScheduler;
  if(scheduler&&typeof scheduler.acquire==='function')try{
   schedulerLease=await scheduler.acquire({key:workId,signal});
   if(schedulerLease&&typeof schedulerLease.diagnostics==='function')schedulerDiagnostics=schedulerLease.diagnostics();
  }catch(error){
   if(error?.name==='AbortError')throw error;
   // Coordination is optional. A buggy/unsupported Web Locks implementation
   // must not turn an otherwise valid offline analysis into a failed show.
   scope.LightForgeDiagnostics?.log('error','analysis-scheduler',error);
  }
  for(const stage of stages){
   try{value=await runStage(stage);}
   catch(error){
    // runStage aborts the native request before releasing its model resources.
    // An in-flight native call can still be winding down; the service owns its
    // final cleanup, and a release error must not mask the original failure.
    if(stage==='separation'){
     if(hasNative&&typeof nativePredict.release==='function')try{await nativePredict.release();}catch{}
     if(hasMdx&&typeof nativeMdx.release==='function')try{await nativeMdx.release();}catch{}
     if((hasMdx&&error?.code==='native-mdx-fallback')||(hasNative&&error?.code==='native-deux-fallback')){restartWithWasm=true;restartProgress=progress;restartReason=error.code;break;}
    }
    if(stage==='voice'){
     if(hasGame&&typeof nativeGame.release==='function')try{await nativeGame.release();}catch(releaseError){if(error?.name!=='AbortError')throw releaseError;}
     if(hasGame&&error?.code==='native-game-fallback'){
      // The failed worker has fenced its native notes and JNI has retired.
      // Keep the same scheduler lease until the replacement confirms the
      // upstream commit, including the hashes of the three private WAVs.
      await persistFallback(error.code);
      voiceRetry=await voiceRetryPlan(actualOptions,cacheIdentity,studioSeparationId||studioWorkId,cacheKey,value,signal);
      if(voiceRetry){
       try{value=await runStage('voice');continue;}
       catch(retryError){if(retryError?.code!=='voice-retry-unavailable')throw retryError;}
      }
      restartWithWasm=true;restartProgress=progress;restartReason=error.code;break;
     }
    }
    throw error;
   }
   // The worker has fetched and committed every native output by this point.
   // Release native direct buffers before GAME creates its own model heap,
   // including when the separation worker restored a completed checkpoint.
   if(stage==='separation'){
    if(hasNative&&typeof nativePredict.release==='function')await nativePredict.release();
    if(hasMdx&&typeof nativeMdx.release==='function')await nativeMdx.release();
   }
   if(stage==='voice'&&hasGame&&typeof nativeGame.release==='function')await nativeGame.release();
  }
  if(!restartWithWasm){
   if(signal?.aborted)throw aborted();
   if(!value?.engine)throw Error('Music analysis ended without a complete result.');
   value.engine.analysisSeconds=Math.round(clock.elapsed(started)/100)/10;
   value.engine.stages=timings;value.engine.recoverable=persistent;
   value.engine.cacheIdentity={...(voiceRetry?.identity||cacheIdentity)};
   if(schedulerDiagnostics)value.engine.scheduler=schedulerDiagnostics;
   if(fallbackDiagnostic)value.engine.nativeFallback=fallbackDiagnostic;
   if(voiceRetry)value.engine.nativeFallback={schemaVersion:1,attemptedExecution:cacheIdentity.execution,reason:'native-game-fallback',resultExecution:voiceRetry.identity.execution,voiceExecution:'wasm-v1',reusedSeparation:true};
   const resources=resourceDiagnostics(timings,schedulerDiagnostics,clock.elapsed(started));
   if(resources)value.engine.resourceDiagnostics=resources;
   // Sources without a durable fingerprint can still audition their stems.
   // Do not retain their unreachable checkpoint namespace after success.
   if(!persistent)await Promise.allSettled([scope.LightForgeAnalysisStore.discard(workId)]);
   return value;
  }
 }catch(error){
  if(!persistent)await Promise.allSettled([scope.LightForgeStemCache.discard(cacheKey),scope.LightForgeAnalysisStore.discard(workId)]);
  throw error;
 }finally{
  // release waits for the origin-wide Web Lock before admitting a queued job.
  // Never replace a completed analysis with an optional diagnostics failure.
  if(schedulerLease&&typeof schedulerLease.release==='function')try{await schedulerLease.release();}catch(error){scope.LightForgeDiagnostics?.log('error','analysis-scheduler',error);}
 }
 if(restartWithWasm){
  // The worker fenced/aborted every native write before reporting this
  // sentinel. A nonpersistent native namespace is intentionally disposable;
  // clear it only after its lease is released and before WASM can be admitted.
  if(!persistent)await Promise.allSettled([scope.LightForgeStemCache.discard(cacheKey),scope.LightForgeAnalysisStore.discard(workId)]);
  // Make the effective runtime durable before opening the new WASM namespace.
  // If that trusted checkpoint cannot be written, fail rather than create
  // retry work that a later process could misidentify as native.
  await persistFallback(restartReason||'native-fallback');
  // Retry only under a distinct verified WASM identity while retaining this
  // fresh-run epoch.
  return analyze(audioUrl,{...actualOptions,readStudioThreads,nativePredict:undefined,nativeMdx:undefined,nativeGame:undefined,nativeRuntimeProfile:undefined,analysisRefreshEpoch:refreshEpoch,analysisNativeFallback:{attemptedExecution:cacheIdentity.execution,reason:restartReason||'native-fallback'}},value=>{
   const next=Math.max(restartProgress,Math.min(1,Number(value?.progress)||0));
   onProgress({...value,progress:next});
  },signal);
 }
}
scope.MusicAnalyzer={analyze,cacheIdentity:analysisCacheIdentity,version:scope.LightForgeVersion.name,engine:'Beat This! transformer · offline'};
})(window);

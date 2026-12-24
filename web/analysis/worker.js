/* Private worker: bounded PCM chunks -> exact log-mel -> pretrained Beat This! transformer. */
'use strict';
importScripts('diagnostic-clock.js','resource-diagnostics.js','telemetry.js','semantic-timeline.js','stem-routing.js','salience.js','rhythm-hierarchy.js','wav-reader.js','dsp.js','bass-notes.js','vocal.js','vocal-detail.js','vocal-semantics.js','stem-cache.js','work-store.js','feature-store.js','separator-mdx.js','separator-deux.js','game.js','vendor/ort.wasm.min.js');
const report=(progress,stage,detail='',extra={})=>postMessage({type:'progress',value:{...extra,progress,stage,detail}});
function createTelemetry(stage,metadata){
 const factory=self.LightForgeAnalysisTelemetry;
 if(factory&&typeof factory.create==='function')try{
  const telemetry=factory.create(stage,metadata);
  if(telemetry&&typeof telemetry.begin==='function'&&typeof telemetry.end==='function'&&typeof telemetry.measure==='function'&&typeof telemetry.measureAsync==='function'&&typeof telemetry.cache==='function'&&typeof telemetry.snapshot==='function')return telemetry;
 }catch(_){}
 // Profiling must never make a resumable analysis fail when a test harness,
 // older WebView cache, or constrained worker cannot load its optional module.
 return {begin:()=>null,end:()=>{},measure:(_name,fn)=>fn(),measureAsync:(_name,fn)=>fn(),cache:()=>{},resource:null,snapshot:()=>null};
}
function createDiagnosticClock(){
 let factory;try{factory=self.LightForgeDiagnosticClock;}catch(_){factory=null;}
 if(factory&&typeof factory.create==='function')try{
  const clock=factory.create(self);
  if(clock&&typeof clock.mark==='function'&&typeof clock.measure==='function')return clock;
 }catch(_){ }
 return {mark:()=>({milliseconds:0,source:'unavailable'}),measure:()=>({milliseconds:0,measured:false,status:'unavailable',reason:'clock-unavailable',source:'unavailable'})};
}
function fullResolutionStemClock(stemCache){
 const samples=stemCache?.fullSamples,duration=stemCache?.duration;
 // The verified full-resolution vocal cache is bound to this original sample
 // clock. It intentionally never uses elapsed-time telemetry.
 if(!Number.isSafeInteger(samples)||!Number.isFinite(duration)||Math.abs(samples/44100-duration)>1/44100)throw Error('Re-analyze to recover full-resolution voice audio.');
 return {samples,duration:samples/44100};
}
// Bind the singing stage to this release and one committed set of WAVs.
// A new generation cannot inherit partial classifier or GAME records, even
// if a rebuilt separator produced byte-identical files.
const validStudioGeneration=value=>typeof value==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(value);
async function studioVoiceStore(options,meta,telemetry,readOnly=false){
 if(meta?.sourceId!==options.studioSeparationId||meta.version!==2||meta.key!==options.cacheKey||
    !meta.files||!Number.isSafeInteger(meta.fullSamples)||!validStudioGeneration(meta.studioGeneration))
  throw Error('Studio voice source changed.');
 const id=await LightForgeAnalysisStore.contentAddress('native-deux-voice',{
  version:1,studio:options.studioWorkId,stems:meta.sourceId,files:meta.files,samples:meta.fullSamples,generation:meta.studioGeneration
 });
 return LightForgeAnalysisStore.open(id,{sourceId:id,resourceDiagnostics:telemetry.resource,readOnly});
}
// Only the finished, project-independent voice evidence can survive a stem
// repair. The original Studio store binds it to the PCM, models and execution
// profile. Never carry classifier, GAME or project-stage records across a fence.
async function studioVoiceCandidate(store,cached,studio,options){
 const meta=cached.stemCache,model=cached.separation;
 if(meta?.version!==2||meta.sourceId!==studio||meta.key!==options.cacheKey||!LightForgeStemCache.validKey(meta.key)||
    !Number.isSafeInteger(meta.fullSamples)||meta.fullSamples<44100||meta.duration!==meta.fullSamples/44100||
    meta.sampleRate!==22050||meta.samples!==Math.ceil(meta.fullSamples/2)||
    !model?.modelId||!model.modelSha256||model.runtime!==(options.supportsNativeDeux?'onnxruntime-android-cpu':'onnxruntime-web-wasm'))return null;
 const voice=await store.read('voice'),vocals=voice?.vocals,transcription=vocals?.transcription;
 if(typeof voice?.studioRevision!=='string'||!voice.studioRevision||!vocals?.model?.id||!transcription?.model||
    transcription.runtime!==(options.supportsNativeGame?'onnxruntime-android-cpu':undefined)||
    !Array.isArray(vocals.warnings)||!Array.isArray(vocals.phrases)||!Array.isArray(vocals.accents)||
    !LightForgeGAME.validNotes(transcription.notes,meta.fullSamples)||!LightForgeGAME.validNotes(vocals.notes,meta.fullSamples))return null;
 return {meta,model,vocals,revision:voice.studioRevision};
}
function identicalStudioRepair({meta,model},{stemCache,separation}){
 // createdAt changes on a repair. Both sample clocks, the execution path and
 // all three complete WAVs (including the backing input for vocal detail) must agree.
 return ['modelId','modelSha256','runtime'].every(key=>model[key]===separation[key])&&
  ['version','key','sourceId','sampleRate','samples','duration','fullSamples'].every(key=>meta[key]===stemCache[key])&&
  ['vocals.wav','accompaniment.wav','voice-full.wav'].every(name=>{
   const before=meta.files?.[name],after=stemCache.files?.[name];
   return before&&after&&before.bytes===after.bytes&&before.sha256===after.sha256;
  });
}
// The retry is allowed to consume a completed separator, never a native
// classifier, note passage or whole-result checkpoint. Check the donor before
// opening the retry store, even on a downstream cache hit. fullVoice verifies
// both half-rate stems and the full-rate voice in this new worker.
async function verifyVoiceRetry(options,result,telemetry,quality){
 const source=options.voiceRetrySource,meta=result?.stemCache,model=result?.separation;
 report(.82,'Retrying vocal analysis','Checking the saved separation before retrying singing');
 try{
  if(meta?.version!==2||meta.key!==options.cacheKey||meta.sourceId!==source.sourceId||
     meta.sampleRate!==22050||!Number.isSafeInteger(meta.fullSamples)||meta.fullSamples<44100||
     meta.duration!==meta.fullSamples/44100||meta.samples!==Math.ceil(meta.fullSamples/2)||
     options.supportsNativeGame||!model?.sourceSeparated||model.sampleRate!==44100)throw Error('Invalid separated audio.');
  const studio=quality==='precision';
  const manifest=await(await fetch(studio?'models/deux/manifest.json':'models/separator-mdx-model.json')).json();
  if(model.modelId!==manifest.id||model.modelSha256!==(studio?manifest.checkpointSHA256:manifest.sha256))
   throw Error('Separation model changed.');
  const donor=await LightForgeAnalysisStore.open(source.workId,{sourceId:source.sourceId,readOnly:true,resourceDiagnostics:telemetry.resource});
  await LightForgeStemCache.fullVoice(meta,telemetry,options.androidThreads===8);
  const saved=await donor?.read('separation');
  if(!saved||JSON.stringify(saved.stemCache)!==JSON.stringify(meta)||JSON.stringify(saved.separation)!==JSON.stringify(model))
   throw Error('Separation checkpoint changed.');
 }catch(error){
  if(error?.name==='AbortError'||error?.code==='analysis-cache-stale')throw error;
  throw Object.assign(Error('Rebuilding unverified separation for the vocal retry.'),{code:'voice-retry-unavailable'});
 }
 report(.82,'Retrying vocal analysis','Reusing '+model.chunks+' separated '+(model.chunks===1?'passage':'passages')+' and retrying singing on this device');
}
function safeValidation(api,value,context){
 // Checkpoints are persisted independently from the worker script. Treat a
 // validator exception as corrupt/stale evidence so analysis can rebuild.
 try{return api&&typeof api.validate==='function'?api.validate(value,context):null;}catch(_){return null;}
}
function ensureSemanticTimeline(result){
 const api=self.LightForgeSemanticTimeline;
 if(!api||typeof api.build!=='function'||typeof api.validate!=='function')throw Error('Semantic timeline module is unavailable.');
 if(result&&result.semanticTimeline){
  const existing=safeValidation(api,result.semanticTimeline);
  if(existing&&existing.valid)return result.semanticTimeline;
 }
 const timeline=api.build(result),check=safeValidation(api,timeline);
 if(!check||!check.valid)throw Error('Semantic timeline validation failed: '+(check?.errors||[]).join('; ').slice(0,512));
 result.semanticTimeline=timeline;
 return timeline;
}
function ensureStemRouting(result){
 const api=self.LightForgeStemRouting;
 if(!api||typeof api.ensureAnalysis!=='function'||typeof api.validate!=='function')throw Error('Stem-routing module is unavailable.');
 const attached=api.ensureAnalysis(result),routing=attached?.routing,check=api.validate(routing);
 if(!check||!check.valid)throw Error('Stem-routing validation failed: '+(check?.errors||[]).join('; ').slice(0,512));
 return {routing,rebuilt:attached.rebuilt===true};
}
function ensureMusicSalience(result,timeline){
 const api=self.LightForgeMusicSalience;
 if(!api||typeof api.build!=='function'||typeof api.validate!=='function')throw Error('Music salience module is unavailable.');
 const semanticTimeline=timeline||ensureSemanticTimeline(result);
 if(result&&result.musicSalience){
  const existing=safeValidation(api,result.musicSalience,semanticTimeline);
  if(existing&&existing.valid)return result.musicSalience;
 }
 const musicSalience=api.build(semanticTimeline),check=safeValidation(api,musicSalience,semanticTimeline);
 if(!check||!check.valid)throw Error('Music salience validation failed: '+(check?.errors||[]).join('; ').slice(0,512));
 result.musicSalience=musicSalience;
 return musicSalience;
}
// Finalize the same rhythm evidence on both the cold and restored paths.
// Keep the checkpoint itself a rhythm record. No stem or pitch model ran.
function finishQuickMix(result,selected,frontend){
 result.analysisVersion=8;
 result.roleAnalysis={version:5,clock:'Original decoded audio',sourceSeparated:false,lyricsAligned:false,
  vocalSource:null,bassSource:null,accompanimentStemSeparated:false,bassInstrumentSeparated:false};
 result.engine={quality:'quick',name:'Quick Mix · Beat This! compact',neural:true,
  detail:'Beat timing, section energy and attacks measured in the full mix. No separated audio or vocal, lead and bass note transcription.',
  model:selected.model,modelId:selected.id,modelSha256:selected.sha256,frontendSha256:frontend.sha256,
  runtime:'ONNX Runtime Web 1.20.1'};
 result.recommendedAudio={sampleRate:44100,channels:2,format:'PCM16 WAV'};
 ensureStemRouting(result);
 ensureMusicSalience(result,ensureSemanticTimeline(result));
}
function recurrenceAnalysisEnabled(options){return options?.recurrenceAnalysis===true;}
function clearRecurrenceAnalysis(result){
 if(!result)return;
 delete result.recurrenceAnalysis;
 delete result.recurrenceEvidence;
 delete result.recurrenceSidecar;
}
function recurrenceMarker(api,evidence,sidecar){
 return {schemaVersion:1,enabled:true,cacheDomain:'recurrence',engineVersion:api.version,sidecarSchemaVersion:sidecar.schemaVersion,
  clock:sidecar.clock,duration:sidecar.duration,timelineFingerprint:sidecar.timelineFingerprint,evidenceFingerprint:sidecar.evidenceFingerprint};
}
function recurrenceCacheValid(record,timeline,currentEvidence,api,restoredQuick=null){
 try{
  if(!record||record.schemaVersion!==1||record.kind!=='recurrence-analysis-cache'||record.engineVersion!==api.version||typeof record.timelineFingerprint!=='string'||typeof record.evidenceFingerprint!=='string'||!record.evidence||!record.sidecar)return false;
  // The rhythm checkpoint has no pitch bins. On a shared cache miss, compare
  // the job's saved bins against the reconstructed timeline and current energy.
  // These bins are only used for validation, never to build a new sidecar.
  if(restoredQuick&&record.evidence.chroma!==null){
   const {chroma,chromaStep}=record.evidence;
   if(currentEvidence.chroma!==null||chromaStep!==.2||!Array.isArray(chroma)||
      chroma.length!==Math.ceil(Math.ceil(restoredQuick.duration*50)/10)*12||
      api.timelineFingerprint(self.LightForgeSemanticTimeline.build(restoredQuick))!==record.timelineFingerprint)return false;
   currentEvidence={...currentEvidence,chroma,chromaStep};
  }
  const currentEvidenceCheck=api.validateEvidence(currentEvidence,timeline);
  if(!currentEvidenceCheck?.valid)return false;
  const evidenceCheck=api.validateEvidence(record.evidence,timeline);
  if(!evidenceCheck?.valid)return false;
  const sidecarCheck=api.validate(record.sidecar,timeline,record.evidence);
  return !!sidecarCheck?.valid&&record.timelineFingerprint===record.sidecar.timelineFingerprint&&record.evidenceFingerprint===record.sidecar.evidenceFingerprint&&record.timelineFingerprint===api.timelineFingerprint(timeline)&&record.evidenceFingerprint===api.evidenceFingerprint(record.evidence)&&record.evidenceFingerprint===api.evidenceFingerprint(currentEvidence);
 }catch(_){return false;}
}
function attachRecurrenceAnalysis(result,api,evidence,sidecar){
 result.recurrenceEvidence=evidence;
 result.recurrenceSidecar=sidecar;
 result.recurrenceAnalysis=recurrenceMarker(api,evidence,sidecar);
 return result.recurrenceAnalysis;
}
async function ensureRecurrenceAnalysis(result,options,store,telemetry,featureConfig){
 if(!recurrenceAnalysisEnabled(options)){
  clearRecurrenceAnalysis(result);
  return {enabled:false,restored:false,sidecar:null};
 }
 const api=self.LightForgeRecurrence;
 if(!api||typeof api.captureEvidence!=='function'||typeof api.validateEvidence!=='function'||typeof api.evidenceFingerprint!=='function'||typeof api.timelineFingerprint!=='function'||typeof api.build!=='function'||typeof api.validate!=='function')throw Error('Recurrence analysis module is unavailable.');
 clearRecurrenceAnalysis(result);
 const timeline=ensureSemanticTimeline(result);
 const evidenceInput=await recurrenceEvidenceInput(result,options,featureConfig,telemetry);
 // Recurrence is an optional bounded descriptor. A valid four-hour base
 // analysis can exceed this sidecar's two-hour energy or section capacity.
 // Preserve the complete evidence and finish the show without a motif hint;
 // never truncate/downsample it or discard completed neural work to retry.
 const limits=api.constants||{},exceeded=[];
 if(Number.isSafeInteger(limits.MAX_SECTIONS)&&timeline.events.filter(event=>event.type==='section').length>limits.MAX_SECTIONS)exceeded.push('section-limit');
 if(Number.isSafeInteger(limits.MAX_ENERGY_FRAMES)&&evidenceInput.energy?.length>limits.MAX_ENERGY_FRAMES)exceeded.push('energy-frame-limit');
 if(Number.isSafeInteger(limits.MAX_CHROMA_FRAMES)&&evidenceInput.chroma?.length>limits.MAX_CHROMA_FRAMES*12)exceeded.push('chroma-frame-limit');
 if(exceeded.length){
  result.recurrenceAnalysis={schemaVersion:1,requested:true,enabled:false,status:'unavailable',reason:'evidence-size-limit',limits:exceeded};
  telemetry.increment?.('recurrence_evidence_size_limit');
  return {enabled:false,requested:true,unavailable:true,reason:'evidence-size-limit',restored:false,sidecar:null};
 }
 const evidence=telemetry.measure('performance.structural_analysis',()=>api.captureEvidence(evidenceInput,timeline),{scope:'optional-recurrence-feature-evidence'}),evidenceCheck=api.validateEvidence(evidence,timeline);
 if(!evidenceCheck?.valid)throw Error('Recurrence evidence validation failed: '+(evidenceCheck?.errors||[]).join('; ').slice(0,512));
 let cached=null;
 try{cached=await store.read('recurrence');}catch(_){telemetry.cache('recurrence','corrupt');}
 const quick=options.analysisQuality==='quick';
 const restoredQuick=quick&&typeof options.workId==='string'&&/^[a-f0-9]{64}$/.test(options.workId)&&
  evidenceInput.quickRhythmWorkId===options.workId&&store.key===options.workId?result:null;
 if(cached&&(!quick||cached.workId===options.workId)&&recurrenceCacheValid(cached,timeline,evidence,api,restoredQuick)){
  attachRecurrenceAnalysis(result,api,cached.evidence,cached.sidecar);
  telemetry.cache('recurrence','restore');
  return {enabled:true,restored:true,sidecar:cached.sidecar};
 }
 if(cached){
  telemetry.cache('recurrence','invalidate');
  try{await store.invalidate(['recurrence']);}catch(_){ }
 }
 telemetry.cache('recurrence','miss');
 // captureEvidence has a strict whitelist: canonical section spans plus the
 // existing normalized energy/chroma features. It cannot promote labels or
 // create events from stems, lyrics, or raw PCM.
 const sidecar=telemetry.measure('performance.structural_analysis',()=>api.build(timeline,evidence),{scope:'optional-recurrence-sidecar-construction'}),sidecarCheck=api.validate(sidecar,timeline,evidence);
 if(!sidecarCheck?.valid)throw Error('Recurrence sidecar validation failed: '+(sidecarCheck?.errors||[]).join('; ').slice(0,512));
 const record={schemaVersion:1,kind:'recurrence-analysis-cache',engineVersion:api.version,timelineFingerprint:sidecar.timelineFingerprint,evidenceFingerprint:sidecar.evidenceFingerprint,evidence,sidecar};
 if(quick)record.workId=options.workId;
 await store.write('recurrence',record);
 attachRecurrenceAnalysis(result,api,evidence,sidecar);
 telemetry.cache('recurrence','write');
 return {enabled:true,restored:false,sidecar};
}
function vocalSemanticsEnabled(options){return options?.vocalSemanticEnrichment===true;}
function persistableAnalysis(result){
 const {vocalSemantics,vocalSemanticLinks,recurrenceAnalysis,recurrenceEvidence,recurrenceSidecar,...persisted}=result||{};
 return persisted;
}
async function ensureVocalSemantics(result,options,store,telemetry){
 if(!vocalSemanticsEnabled(options)){
  if(result){delete result.vocalSemantics;delete result.vocalSemanticLinks;}
  return null;
 }
 const api=self.LightForgeVocalSemantics;
 if(!api||typeof api.build!=='function'||typeof api.validate!=='function'||typeof api.linkTimeline!=='function')throw Error('Vocal semantic enrichment module is unavailable.');
 if(!result?.vocals||!Number.isFinite(result.duration)||result.duration<=0)throw Error('Vocal semantic enrichment requires completed vocal analysis on the original audio clock.');
 delete result.vocalSemanticLinks;
 const input={duration:result.duration,vocals:result.vocals},phase=telemetry.begin('vocal.semantics');
 let cached=null;
 try{cached=await store.read('vocal-semantics');}catch(_){telemetry.cache('vocal-semantics','corrupt');}
 if(cached){
  const check=safeValidation(api,cached,input);
  if(check?.valid){result.vocalSemantics=cached;telemetry.cache('vocal-semantics','restore');telemetry.end(phase,{restored:true,phraseCount:cached.summary.phraseCount,articulationCount:cached.summary.articulationCount});return cached;}
  if(!check)telemetry.cache('vocal-semantics','corrupt');
  telemetry.cache('vocal-semantics','invalidate');
  try{await store.invalidate(['vocal-semantics']);}catch(_){}
 }
 telemetry.cache('vocal-semantics','miss');
 const sidecar=api.build(input),check=safeValidation(api,sidecar,input);
 if(!check?.valid)throw Error('Vocal semantic enrichment validation failed: '+(check?.errors||[]).join('; ').slice(0,512));
 await store.write('vocal-semantics',sidecar);
 result.vocalSemantics=sidecar;
 telemetry.end(phase,{restored:false,phraseCount:sidecar.summary.phraseCount,articulationCount:sidecar.summary.articulationCount});
 return sidecar;
}
function linkVocalSemantics(result){
 if(!result?.vocalSemantics){if(result)delete result.vocalSemanticLinks;return null;}
 const api=self.LightForgeVocalSemantics,input={duration:result.duration,vocals:result.vocals},check=safeValidation(api,result.vocalSemantics,input);
 if(!check?.valid)throw Error('Vocal semantic enrichment no longer matches vocal analysis.');
 const link=api.linkTimeline(result.vocalSemantics,result.semanticTimeline);
 result.vocalSemanticLinks=link;
 return link;
}
function ensureRhythmHierarchy(result,options={}){
 if(options?.rhythmHierarchy!==true)return {enabled:false,attached:false,reused:false};
 const api=self.LightForgeRhythmHierarchy;
 if(!api||typeof api.attach!=='function'||typeof api.validate!=='function')throw Error('Rhythm hierarchy module is unavailable.');
 const outcome=api.attach(result);
 if(!outcome?.hierarchy)throw Error('Rhythm hierarchy rejected unvalidated rhythm evidence.');
 const check=api.validate(outcome.hierarchy,result);
 if(!check||!check.valid)throw Error('Rhythm hierarchy validation failed: '+(check?.reason||'unknown'));
 return {enabled:true,attached:outcome.attached===true,reused:outcome.reused===true,hierarchy:outcome.hierarchy};
}
function normalizeBassProvenance(result){
 const analysis=result?.bassAnalysis;
 if(!analysis||typeof analysis!=='object')return false;
 // Earlier releases conflated a vocal-separated accompaniment mixture with an
 // isolated bass stem. Keep that context, but never promote it to bass isolation.
 const legacy=analysis.source==='separated-accompaniment'&&analysis.sourceSeparated===true&&analysis.instrumentSeparated===undefined;
 const inputStem=analysis.inputStem==='bass'?'bass':analysis.inputStem==='accompaniment'||legacy?'accompaniment':(analysis.inputStem||'mixture');
 const inputStemSeparated=analysis.inputStemSeparated===true||legacy;
 const instrumentSeparated=analysis.instrumentSeparated===true;
 const source=instrumentSeparated?'isolated-bass-stem':inputStem==='accompaniment'?'accompaniment-mixture-estimate':(analysis.source||'mixture-estimate');
 const limitation=inputStem==='accompaniment'?'Bass notes are estimated from a vocal-separated accompaniment mixture, not an isolated bass stem.':null;
 const oldLimitations=Array.isArray(analysis.limitations)?analysis.limitations:[];
 const limitations=limitation&&!oldLimitations.includes(limitation)?[...oldLimitations,limitation]:oldLimitations;
 const tag=value=>value&&typeof value==='object'?{...value,source,inputStem,inputStemSeparated,instrumentSeparated,sourceSeparated:instrumentSeparated,estimated:value.estimated!==false}:value;
 const noteChanged=Array.isArray(result.bassNotes)&&result.bassNotes.some(value=>value&&typeof value==='object'&&(value.source!==source||value.inputStem!==inputStem||value.inputStemSeparated!==inputStemSeparated||value.instrumentSeparated!==instrumentSeparated||value.sourceSeparated!==instrumentSeparated||value.estimated===undefined));
 const phraseChanged=Array.isArray(analysis.phrases)&&analysis.phrases.some(value=>value&&typeof value==='object'&&(value.source!==source||value.inputStem!==inputStem||value.inputStemSeparated!==inputStemSeparated||value.instrumentSeparated!==instrumentSeparated||value.sourceSeparated!==instrumentSeparated||value.estimated===undefined));
 const role=result?.roleAnalysis,roleBassSource=inputStem==='accompaniment'?'Low-register harmonics in a vocal-separated accompaniment mixture; not an isolated bass stem.':role?.bassSource;
 const roleChanged=!!role&&(Number(role.version||0)<5||role.bassSource!==roleBassSource||role.bassInputStem!==inputStem||role.accompanimentStemSeparated!==(inputStem==='accompaniment'&&inputStemSeparated)||role.bassInstrumentSeparated!==instrumentSeparated);
 const changed=legacy||analysis.source!==source||analysis.inputStem!==inputStem||analysis.inputStemSeparated!==inputStemSeparated||analysis.instrumentSeparated!==instrumentSeparated||analysis.sourceSeparated!==instrumentSeparated||analysis.estimated===undefined||limitations!==oldLimitations||noteChanged||phraseChanged||roleChanged;
 result.bassAnalysis={...analysis,source,inputStem,inputStemSeparated,instrumentSeparated,sourceSeparated:instrumentSeparated,estimated:analysis.estimated!==false,limitations,phrases:Array.isArray(analysis.phrases)?analysis.phrases.map(tag):analysis.phrases};
 if(Array.isArray(result.bassNotes))result.bassNotes=result.bassNotes.map(tag);
 if(roleChanged)result.roleAnalysis={...role,version:Math.max(5,Number(role.version||0)),bassSource:roleBassSource,bassInputStem:inputStem,accompanimentStemSeparated:inputStem==='accompaniment'&&inputStemSeparated,bassInstrumentSeparated:instrumentSeparated};
 if(changed&&Number(result.analysisVersion||0)<8)result.analysisVersion=8;
 return changed;
}
let nativeSequence=0;const nativeRequests=new Map();
let nativeMdxSequence=0;const nativeMdxRequests=new Map();
let nativeGameSequence=0;const nativeGameRequests=new Map();
const NATIVE_DEUX_FALLBACK_CODE='native-deux-fallback',NATIVE_MDX_FALLBACK_CODE='native-mdx-fallback',NATIVE_GAME_FALLBACK_CODE='native-game-fallback';
function nativeFallbackError(code,cause){const detail=typeof cause?.message==='string'?cause.message.replace(/[\r\n\t]+/g,' ').trim().slice(0,320):'';const error=new Error('Native separation requested a verified WASM restart.'+(detail?' '+detail:''));error.code=code;return error;}
function nativeDeuxFallbackError(cause){return nativeFallbackError(NATIVE_DEUX_FALLBACK_CODE,cause);}
function nativeMdxFallbackError(cause){return nativeFallbackError(NATIVE_MDX_FALLBACK_CODE,cause);}
function nativeGameFallbackError(cause){return nativeFallbackError(NATIVE_GAME_FALLBACK_CODE,cause);}
function nativeTransportError(detail){return new Error(typeof detail==='string'&&detail.trim()?detail.slice(0,320):'Native runtime output is unavailable.');}
function nativeAbortError(message){try{return new DOMException(message||'Analysis cancelled','AbortError');}catch(_){const error=new Error(message||'Analysis cancelled');error.name='AbortError';return error;}}
async function normalizeNativeFailure(error,onFallback,fallback){
 if(error?.name==='AbortError'||error?.code==='native-game-retirement-pending')throw error;
 if(error?.code===fallback().code)throw error;
 await onFallback();throw fallback(error);
}
const nativeLittleEndian=new Uint8Array(new Uint16Array([1]).buffer)[0]===1;
function nativePredict(startSample,onProgress=()=>{},onFallback=()=>{},remainingUseful=-1,adjacent=false){return new Promise((resolve,reject)=>{const requestId=++nativeSequence;nativeRequests.set(requestId,{resolve,reject,onProgress,onFallback});try{postMessage({type:'native-deux',requestId,startSample,remainingUseful,...(adjacent?{adjacent:true}:{})});}catch(error){nativeRequests.delete(requestId);reject(error);}}).then(async url=>{
 if(typeof url!=='string')throw Error('Native studio audio is unavailable.');
 const response=await fetch(url);if(!response.ok)throw Error('Native studio audio could not be read.');const bytes=await response.arrayBuffer(),samples=573300;
 if(bytes.byteLength!==samples*8)throw Error('Native studio audio is incomplete.');
 const view=nativeLittleEndian?null:new DataView(bytes),result={};let at=0;
 for(const role of ['vocals','accompaniment']){
  const pcm=view?new Float32Array(samples):new Float32Array(bytes,at,samples);
  if(view)for(let i=0;i<samples;i++)pcm[i]=view.getFloat32(at+i*4,true);
  for(let i=0;i<samples;i++)if(!Number.isFinite(pcm[i]))throw Error('Native studio audio contains invalid samples.');
  result[role]=pcm;at+=pcm.byteLength;
 }
 return result;
}).catch(error=>normalizeNativeFailure(error,onFallback,nativeDeuxFallbackError));}
function nativeMdxPredict(encoded,onProgress=()=>{},onFallback=()=>{},ensemble=false){
 const payload=encoded.slice();
 return new Promise((resolve,reject)=>{const requestId=++nativeMdxSequence,expectedBytes=payload.byteLength;nativeMdxRequests.set(requestId,{resolve,reject,onProgress,onFallback,expectedBytes,ensemble});try{postMessage({type:'native-mdx',requestId,buffer:payload.buffer,...(ensemble?{ensemble:true}:{})},[payload.buffer]);}catch(error){nativeMdxRequests.delete(requestId);reject(error);}}).catch(error=>normalizeNativeFailure(error,onFallback,nativeMdxFallbackError));
}
// Only fullVoice's single-use file slices can be transferred directly.
// Unknown readers, shared buffers and subviews retain their original data.
function gamePayload(pcm,owned){
 return owned&&pcm.buffer instanceof ArrayBuffer&&pcm.byteOffset===0&&pcm.byteLength===pcm.buffer.byteLength?pcm:Float32Array.from(pcm);
}
function nativeGameInfer(pcm,language,seed,onProgress=()=>{},onFallback=()=>{},owned=false){
 const payload=gamePayload(pcm,owned);
 return new Promise((resolve,reject)=>{const requestId=++nativeGameSequence;nativeGameRequests.set(requestId,{resolve,reject,onProgress,samples:pcm.length});try{postMessage({type:'native-game',requestId,buffer:payload.buffer,language,seed},[payload.buffer]);}catch(error){nativeGameRequests.delete(requestId);reject(error);}}).catch(async error=>{
  if(error?.name==='AbortError'||error?.code==='native-game-retirement-pending')throw error;
  try{await onFallback();}catch(fenceError){fenceError.code='native-game-fence-failed';throw fenceError;}
  throw nativeGameFallbackError(error);
 });
}
function nativeGameInferBatch(requests,onProgress=()=>{},onFallback=()=>{},owned=false){
 const unique=owned&&new Set(requests.map(r=>r.pcm.buffer)).size===requests.length;
 const passages=requests.map(({pcm,language,seed})=>({buffer:gamePayload(pcm,unique).buffer,language,seed}));
 return new Promise((resolve,reject)=>{const requestId=++nativeGameSequence;nativeGameRequests.set(requestId,{resolve,reject,onProgress,batch:true,samples:requests.map(request=>request.pcm.length)});try{postMessage({type:'native-game-batch',requestId,passages},passages.map(passage=>passage.buffer));}catch(error){nativeGameRequests.delete(requestId);reject(error);}}).catch(async error=>{
  if(error?.name==='AbortError'||error?.code==='native-game-retirement-pending')throw error;
  try{await onFallback();}catch(fenceError){fenceError.code='native-game-fence-failed';throw fenceError;}
  throw nativeGameFallbackError(error);
 });
}
function separationStoragePlan(total,quality){
 const samples=quality==='precision'?573300:LightForgeMdxSeparator.constants.INPUT_LENGTH;
 const core=quality==='precision'?441000:LightForgeMdxSeparator.constants.CORE,stride=quality==='precision'?220500:LightForgeMdxSeparator.constants.STRIDE;
 const passages=[];
 for(let start=0;start<total;start+=stride){passages.push({name:(quality==='precision'?'deux-':'mdx-ensemble-')+start,counts:quality==='precision'?[samples,samples]:[samples]});if(start+core>=total)break;}
 return {passages,stemBytes:132+Math.ceil(total/2)*8+total*4};
}
const dispose=outputs=>{for(const value of Object.values(outputs))if(value.dispose)value.dispose();};
const sigmoid=x=>1/(1+Math.exp(-Math.max(-50,Math.min(50,x))));
// Full-track mel coordinates with real neighbouring audio, even at inference seams.
// Two extra hops on each side isolate STFT's 512-sample reflection halo.
async function melForFrames(reader,session,first,frames,config,telemetry){
 const halo=2,start=(first-halo)*441,count=(frames+halo*2-1)*441+1;
 const pcm=await reader.mono22050(start,count,config),total=Math.ceil(reader.duration*22050);
 const tensor=telemetry.measure('performance.preprocessing',()=>{
  for(let i=0;i<pcm.length;i++){const at=start+i;if(at<0){const source=-at-start;if(source<pcm.length)pcm[i]=pcm[source];}else if(at>=total){const source=2*(total-1)-at-start;if(source>=0)pcm[i]=pcm[source];}}
  return new ort.Tensor('float32',pcm,[1,pcm.length]);
 },{scope:'rhythm-frontend-reflection-and-tensor'});let output;
 try{output=await telemetry.measureAsync('performance.feature_generation',()=>telemetry.measureAsync('performance.model_inference',()=>session.run({audio_pcm:tensor}),{scope:'rhythm-mel-session-run'}),{scope:'rhythm-mel-model-frontend'});return telemetry.measure('performance.postprocessing',()=>{const mel=output.mel_spectrogram;return new Float32Array(mel.data.subarray(halo*128,(halo+frames)*128));},{scope:'rhythm-mel-halo-trim'});}finally{if(output)dispose(output);tensor.dispose();}
}
const RHYTHM_FEATURE='rhythm-dsp-v2',RHYTHM_FEATURE_VERSION='dsp-feature-extractor-v2',RHYTHM_PREPROCESSING='pcm-44100-mono22050-reflect-v1';
const RHYTHM_FIELDS=Object.freeze(['rms','bass','mid','high','colour','fineRms','chroma']);
const floatFeature=(value,length)=>value instanceof Float32Array&&value.length===length;
const rhythmFeatureLengths=n=>[n,n,n,n,n*3,n*4,Math.ceil(n/10)*12];
const rhythmFeatureSamples=n=>rhythmFeatureLengths(n).reduce((total,length)=>total+length,0);
function rhythmFeatureBundle(data,n){const lengths=rhythmFeatureLengths(n),packed=new Float32Array(rhythmFeatureSamples(n));let offset=0;for(let index=0;index<RHYTHM_FIELDS.length;index++){const value=data[RHYTHM_FIELDS[index]];if(!floatFeature(value,lengths[index]))throw Error('Invalid rhythm feature bundle.');packed.set(value,offset);offset+=value.length;}return {arrays:[packed],metadata:{version:2,frameCount:n,duration:data.duration,chromaStep:data.chromaStep,fieldOrder:[...RHYTHM_FIELDS]}};}
function validRhythmFeature(hit,n,duration){const metadata=hit?.metadata,packed=hit?.arrays?.[0];return !!metadata&&metadata.version===2&&metadata.frameCount===n&&metadata.duration===duration&&metadata.chromaStep===.2&&Array.isArray(metadata.fieldOrder)&&metadata.fieldOrder.length===RHYTHM_FIELDS.length&&metadata.fieldOrder.every((name,index)=>name===RHYTHM_FIELDS[index])&&Array.isArray(hit.arrays)&&hit.arrays.length===1&&floatFeature(packed,rhythmFeatureSamples(n));}
function rhythmDataFromFeature(hit,n){const data={duration:hit.metadata.duration,beat:new Float32Array(n),down:new Float32Array(n),chromaStep:hit.metadata.chromaStep},packed=hit.arrays[0],lengths=rhythmFeatureLengths(n);let offset=0;for(let index=0;index<RHYTHM_FIELDS.length;index++){const length=lengths[index];data[RHYTHM_FIELDS[index]]=packed.subarray(offset,offset+length);offset+=length;}return data;}
function rhythmTransform(audioIdentity,configIdentity,config,duration){
 const n=Math.ceil(duration*50),component=(name,shape,hopSamples,kind,samples,offsetSamples)=>({name,shape,frameOriginSamples:0,hopSamples,window:{kind,samples,offsetSamples},padding:'zero'});
 return {version:1,feature:RHYTHM_FEATURE,source:{role:'original-mix',sha256:audioIdentity},clock:{sampleRate:22050,originSeconds:0},frontend:{id:RHYTHM_FEATURE_VERSION,configSha256:configIdentity},dtype:'float32',arithmetic:'float64',shape:[rhythmFeatureSamples(n)],components:[
  component('rms',[n],441,'rectangular',1411,-705),
  ...['bass','mid','high'].map(name=>component(name,[n],441,'symmetric-hann-positive-first-difference',config.windowLength,-705)),
  component('colour',[n,3],441,'symmetric-hann',config.windowLength,-705),
  // Quarter-hop boundaries are rounded individually by FeatureExtractor;
  // the alternating integer window lengths must not be described as 110.
  component('fine-rms',[n*4],441/4,'rounded-quarter-hop-rectangular',null,Math.floor(config.windowLength/2)-705),
  component('chroma',[Math.ceil(n/10),12],4410,'ten-frame-symmetric-hann-sum-divided-by-ten',config.windowLength,-705)
 ]};
}
function studioRhythmIdentity(options){
 const valid=id=>typeof id==='string'&&/^[a-f0-9]{64}$/.test(id);
 return options.analysisQuality!=='balanced'&&options.analysisQuality!=='quick'&&valid(options.studioWorkId)&&valid(options.studioRhythmId)?options.studioRhythmId:null;
}
// Persist the transformer's two Float32 outputs before tempo decoding. A hit
// still runs summarize() and rhythm hierarchy with this project's controls.
async function studioBeatCache(options,n,telemetry){
 const key=studioRhythmIdentity(options);
 if(!key)return {};
 try{
  const store=await LightForgeAnalysisStore.open(key,{sourceId:key,resourceDiagnostics:telemetry.resource});
  const arrays=await store.readFloats('beat-this');
  const valid=arrays?.length===2&&arrays.every(channel=>{
   if(!floatFeature(channel,n))return false;
   for(let i=0;i<n;i++)if(!(channel[i]>=0&&channel[i]<=1))return false;
   return true;
  });
  telemetry.cache('beat-this',valid?'hit':arrays?'corrupt':'miss');
  if(valid)return {beat:arrays[0],down:arrays[1]};
  return {save:async data=>{
   try{await store.writeFloats('beat-this',[data.beat,data.down]);telemetry.cache('beat-this','write');}
   catch(error){if(error?.name==='AbortError')throw error;telemetry.cache('beat-this','corrupt');}
  }};
 }catch(error){
  if(error?.name==='AbortError')throw error;
  telemetry.cache('beat-this','corrupt');
  return {};
 }
}
async function reusableRhythmFeatures(options,config,resourceDiagnostics=null,duration=null){
 const audioIdentity=studioRhythmIdentity(options)||options.analysisIdentity,assetFingerprint=options.analysisAssetFingerprint,api=self.LightForgeFeatureStore,store=self.LightForgeAnalysisStore;
 if(typeof audioIdentity!=='string'||!/^[a-f0-9]{64}$/.test(audioIdentity)||typeof assetFingerprint!=='string'||!/^[a-f0-9]{64}$/.test(assetFingerprint)||!api||typeof api.open!=='function'||!store||typeof store.contentAddress!=='function')return null;
 try{
  if(!Number.isFinite(duration)||duration<=0)return null;
  const configIdentity=await store.contentAddress('dsp-feature-config',config),transform=rhythmTransform(audioIdentity,configIdentity,config,duration);
  return await api.open({audioIdentity,transform,preprocessingVersion:RHYTHM_PREPROCESSING,modelVersions:{'analysis-assets':assetFingerprint,'dsp-config':configIdentity,'dsp-extractor':RHYTHM_FEATURE_VERSION},analysisConfiguration:{analysisRate:22050,featureChunk:500,frameHopSamples:441,frameRateHz:50,chromaStep:.2,reflectionHaloHops:2}},{resourceDiagnostics});
 }catch(_){return null;}
}
async function recurrenceEvidenceInput(result,options,config,telemetry){
 const input={duration:result?.duration,sections:result?.sections,energy:result?.energy,energyStep:result?.energyStep};
 if(result?.chroma!==undefined||result?.chromaStep!==undefined){input.chroma=result.chroma;input.chromaStep=result.chromaStep;return input;}
 const current=result?.quickTones;
 if(current&&options.analysisQuality==='quick'&&typeof options.workId==='string'&&
    /^[a-f0-9]{64}$/.test(options.workId)&&current.workId===options.workId&&
    current.duration===result.duration&&current.chromaStep===.2&&
    floatFeature(current.chroma,Math.ceil(Math.ceil(result.duration*50)/10)*12)&&
    current.chroma.every(x=>Number.isFinite(x)&&x>=0)){
  input.chroma=current.chroma;input.chromaStep=current.chromaStep;
  return input;
 }
 // The rhythm stage already owns these feature frames. Reuse an exact,
 // version-bound shared record when it is available; no new decode, FFT, or
 // resample is permitted for recurrence analysis.
 const featureStore=config?await reusableRhythmFeatures(options,config,telemetry.resource,result?.duration):null;
 const missing=()=>current===undefined&&result?.quickRhythmWorkId?
  {...input,quickRhythmWorkId:result.quickRhythmWorkId}:input;
 if(!featureStore)return missing();
 let hit;
 const phase=telemetry.begin('shared-feature.recurrence.read');
 try{hit=await featureStore.readFloat32(RHYTHM_FEATURE);}catch(_){telemetry.cache('shared-features','corrupt');}
 telemetry.end(phase,{hit:!!hit});
 if(hit===null)return missing();
 const frames=Math.ceil(Number(result?.duration||0)*50);
 if(hit&&!validRhythmFeature(hit,frames,result.duration)){
  telemetry.cache('shared-features','corrupt');
  try{await featureStore.invalidate([RHYTHM_FEATURE]);}catch(_){}
  hit=null;
 }
 if(!hit)return input;
 telemetry.cache('shared-features','recurrence-restore');
 const data=rhythmDataFromFeature(hit,frames);
 input.chroma=data.chroma;
 input.chromaStep=data.chromaStep;
 return input;
}
// GAME owns 12 s cores with two seconds of context on each side.
// One WebAssembly runtime serves the entire voice stage. Keep its smaller
// pool if *any* window has a short or irregular shape. The final window
// includes the left context, so its checked lengths are 10 or 14 seconds.
function wideVoiceWindows(samples){
 if(!Number.isSafeInteger(samples)||samples<=0)return false;
 const second=44100,core=12*second;
 if(samples<=core)return samples===10*second;
 const remainder=samples%core;
 return remainder===0||remainder===8*second;
}
function wasmThreadCount(fullModel=false,androidThreads){
 // Privacy wrappers may intentionally deny hardware-concurrency access. The
 // safe fallback keeps analysis running single-threaded instead of turning a
 // diagnostic capability probe into a worker-stage failure.
 try{
  if(!self.crossOriginIsolated||typeof SharedArrayBuffer!=='function')return 1;
  const nav=typeof navigator==='undefined'?null:navigator,reported=nav&&nav.hardwareConcurrency;
  const cores=typeof reported==='number'&&Number.isFinite(reported)&&reported>0?reported:2;
  // A service-owned Android job gets its capacity from a fresh OS check.
  // An unavailable hint uses the original conservative WebView ceiling.
  if(androidThreads!==undefined){
   if(fullModel&&androidThreads===8)return 8;
   return Math.min(4,Math.max(1,Math.floor(cores/2)),[1,2,3,4].includes(androidThreads)?androidThreads:4);
  }
  if(fullModel&&cores>=9)try{
   if(nav.userAgentData?.mobile===false&&typeof nav.deviceMemory==='number'&&Number.isFinite(nav.deviceMemory)&&nav.deviceMemory>=8)return 8;
  }catch(_){/* Optional device hints can be withheld independently. */}
  return Math.min(4,Math.max(1,Math.floor(cores/2)));
 }catch(_){return 1;}
}
function workerTimingAttributes(timing){
 return {workerClockStatus:timing.status,workerClockSource:timing.source,workerClockMeasured:timing.measured,workerClockReason:timing.reason||'none'};
}
function workerTimingSeconds(timing){return timing.measured?timing.milliseconds/1000:0;}
self.onmessage=async e=>{
 if(e.data?.type==='native-deux-result'||e.data?.type==='native-deux-progress'){
  const pending=nativeRequests.get(e.data.requestId);if(!pending)return;
  if(e.data.type==='native-deux-progress'){pending.onProgress(e.data.value.progress,e.data.value.message);return;}
  nativeRequests.delete(e.data.requestId);
  if(e.data.aborted){pending.reject(nativeAbortError(e.data.message));return;}
  if(e.data.fallback||e.data.error||typeof e.data.url!=='string')Promise.resolve().then(()=>pending.onFallback()).then(()=>pending.reject(nativeDeuxFallbackError(nativeTransportError(e.data.message||e.data.error))),error=>pending.reject(error));
  else pending.resolve(e.data.url);
  return;
 }
 if(e.data?.type==='native-mdx-result'||e.data?.type==='native-mdx-progress'){
  const pending=nativeMdxRequests.get(e.data.requestId);if(!pending)return;
  if(e.data.type==='native-mdx-progress'){pending.onProgress(e.data.value);return;}
  nativeMdxRequests.delete(e.data.requestId);
  if(e.data.aborted){pending.reject(nativeAbortError(e.data.message));return;}
  if(e.data.fallback||e.data.error||(e.data.ensemble??false)!==pending.ensemble||!(e.data.buffer instanceof ArrayBuffer)||e.data.buffer.byteLength!==pending.expectedBytes||e.data.buffer.byteLength%Float32Array.BYTES_PER_ELEMENT!==0)Promise.resolve().then(()=>pending.onFallback()).then(()=>pending.reject(nativeMdxFallbackError(nativeTransportError(e.data.message||e.data.error))),error=>pending.reject(error));
  else pending.resolve(new Float32Array(e.data.buffer));
  return;
 }
 if(['native-game-result','native-game-progress','native-game-batch-result','native-game-batch-progress'].includes(e.data?.type)){
  const pending=nativeGameRequests.get(e.data.requestId);if(!pending)return;
  if(e.data.type==='native-game-progress'||e.data.type==='native-game-batch-progress'){if(e.data.type===(pending.batch?'native-game-batch-progress':'native-game-progress')&&Number.isFinite(e.data.value?.progress))pending.onProgress(e.data.value.progress);return;}
  nativeGameRequests.delete(e.data.requestId);
  if(e.data.aborted){pending.reject(nativeAbortError(e.data.message));return;}
  if(e.data.code==='native-game-retirement-pending'){const error=nativeTransportError(e.data.message);error.code=e.data.code;pending.reject(error);return;}
  const valid=e.data.type===(pending.batch?'native-game-batch-result':'native-game-result')&&(pending.batch?Array.isArray(e.data.notes)&&e.data.notes.length===pending.samples.length&&pending.samples.every((count,i)=>LightForgeGAME.validNotes(e.data.notes[i],count)):LightForgeGAME.validNotes(e.data.notes,pending.samples));
  if(e.data.fallback||e.data.error||!valid)pending.reject(nativeTransportError(e.data.message||e.data.error));
  else pending.resolve(e.data.notes);
  return;
 }
 let session,melSession,separator,game,cacheWriter;let nativeMdxFallback=false,nativeDeuxFallback=false,nativeMdxFencing=false,nativeDeuxFencing=false,nativeMdxFence=null,nativeDeuxFence=null;const workerClock=createDiagnosticClock(),started=workerClock.mark();try{
 const {audioUrl,options={},stage}=e.data;
 if(!['rhythm','separation','voice','bass','recurrence'].includes(stage))throw Error('Invalid music analysis stage.');
 const quick=options.analysisQuality==='quick';
 if(quick&&stage!=='rhythm'&&stage!=='recurrence')throw Error('Quick Mix does not run separated audio stages.');
 const cacheKey=options.cacheKey,quality=quick?'quick':options.analysisQuality==='balanced'?'balanced':'precision';
 const telemetry=createTelemetry(stage,{quality});
 if(stage==='voice'&&options.voiceRetrySource)await verifyVoiceRetry(options,e.data.value,telemetry,quality);
 const storeOpen=telemetry.begin('store.open');
 let studio=quality==='precision'&&typeof options.studioWorkId==='string'&&/^[a-f0-9]{64}$/.test(options.studioWorkId)?options.studioWorkId:null;
 const portable=studio&&options.supportsNativeDeux===true&&/^[a-f0-9]{64}$/.test(options.studioSeparationId||'')?options.studioSeparationId:null;
 if(portable&&stage==='separation')studio=portable;
 const shared=studio&&(stage==='separation'||stage==='voice');
 const sourceId=shared?studio:options.projectId||'';
 const store=portable&&stage==='voice'?await studioVoiceStore(options,e.data.value?.stemCache,telemetry):
  await LightForgeAnalysisStore.open(shared?studio:options.workId,{sourceId,resourceDiagnostics:telemetry.resource});
 telemetry.end(storeOpen);
 if(stage==='recurrence'){
  if(!self.LightForgeRecurrence)importScripts('recurrence.js');
  const result=e.data.value||{};
  let featureConfig=null;
  if(typeof options.analysisIdentity==='string'&&/^[a-f0-9]{64}$/.test(options.analysisIdentity)){
   const featureConfigPhase=telemetry.begin('shared-feature.recurrence.config');
   featureConfig=await(await fetch('models/features.json')).json();
   telemetry.end(featureConfigPhase);
  }
  const recurrencePhase=telemetry.begin('structure.recurrence');
  const recurrence=await ensureRecurrenceAnalysis(result,options,store,telemetry,featureConfig),sidecar=recurrence.sidecar;
  delete result.quickTones;
  delete result.quickRhythmWorkId;
  telemetry.end(recurrencePhase,{enabled:recurrence.enabled,unavailable:recurrence.unavailable===true,reason:recurrence.reason||null,restored:recurrence.restored,motifCount:sidecar?.summary?.motifCount||0,repeatedSectionCount:sidecar?.summary?.repeatedSectionCount||0});
  if(recurrence.enabled)report(1,'Mapping recurring material','Validated generic repeated-section evidence saved',{checkpointSaved:true,analysisStage:stage});
  else report(1,'Mapping recurring material',recurrence.unavailable?'Base analysis complete; optional recurrence exceeds its evidence limit':'Opt-in recurrence analysis is disabled');
  const recurrenceTiming=workerClock.measure(started);
  postMessage({type:'result',value:result,restored:recurrence.restored,seconds:recurrence.restored?0:workerTimingSeconds(recurrenceTiming),profile:telemetry.snapshot({performanceProbeVersion:1,restored:recurrence.restored,...workerTimingAttributes(recurrenceTiming)})});
  return;
 }
 const manifestLoad=telemetry.begin('model.manifest');
 const config=await(await fetch('models/features.json')).json(),models=await(await fetch('models/model-manifest.json')).json(),selected=models[quick?'balanced':quality];
 telemetry.end(manifestLoad);
 const cacheRead=telemetry.begin('cache.read');
 let result=e.data.value||{};
 clearRecurrenceAnalysis(result);
 let cached=await store.read(stage),voiceRepair=null,repairDonor=null;
 // Quick Mix must have the original-mix detector's provenance, never
 // a saved accompaniment or detected notes from a different mode.
 if(quick&&cached&&(cached.percussionAnalysis?.source!=='mix-feature-estimate'||
    cached.stemCache||cached.separation||cached.vocals||cached.bassNotes||cached.leadAnalysis))cached=null;
 telemetry.end(cacheRead,{hit:!!cached});
 if(cached&&stage==='separation')try{
  const meta=cached.stemCache;
  if(shared&&(meta?.version!==2||meta.key!==cacheKey||meta.sourceId!==studio))throw Error('Studio stem identity changed.');
  if(portable){
   const manifest=await(await fetch('models/deux/manifest.json')).json(),m=cached.separation;
   if(m?.runtime!=='onnxruntime-android-cpu'||m.sourceSeparated!==true||m.sourceChannels!==2||
      m.modelId!==manifest.id||m.modelSha256!==manifest.checkpointSHA256||m.sampleRate!==44100||
      m.contextSeconds!==13||m.coreSeconds!==10||m.overlapSeconds!==5||
      !validStudioGeneration(meta.studioGeneration)||meta.sampleRate!==22050||!Number.isSafeInteger(meta.fullSamples)||meta.fullSamples<44100||
      meta.samples!==Math.ceil(meta.fullSamples/2)||meta.duration!==meta.fullSamples/44100||
      m.chunks!==1+Math.max(0,Math.ceil((meta.fullSamples-441000)/220500)))throw Error('Studio separator identity changed.');
   cached={separation:m,stemCache:meta};
  }else await LightForgeStemCache.files(meta,options.androidThreads===8);
  // fullVoice reopens and verifies both half-rate WAVs as well as the
  // full-rate one. No extra pass over the portable files is needed.
  await LightForgeStemCache.fullVoice(meta,null,options.androidThreads===8);
 }catch(error){
  if(error?.name==='AbortError'||error?.code==='analysis-cache-stale')throw error;
  if(portable){
   try{
    repairDonor=await studioVoiceStore(options,cached.stemCache,telemetry,true);
    if(repairDonor)voiceRepair=await studioVoiceCandidate(repairDonor,cached,studio,options);
   }catch(donorError){
    if(donorError?.name==='AbortError'||donorError?.code==='analysis-cache-stale')throw donorError;
    // An absent or damaged voice donor can always be rebuilt.
   }
  }else if(shared)voiceRepair=await studioVoiceCandidate(store,cached,studio,options);
  cached=null;telemetry.cache(stage,'corrupt');
 }
 if(stage==='separation'&&!cached){telemetry.cache(stage,'invalidate');await store.invalidate(['separation','voice','vocal-semantics','game','bass','recurrence']);}
 // A project can outlive the shared stems. A bass record holds the *whole*
 // result, so it must never overwrite newly rebuilt vocal evidence, even
 // after the shared namespace was evicted and recreated under the same key.
 if(cached&&shared&&stage==='voice'&&(!cached.studioRevision||!cached.vocals))cached=null;
 if(cached&&studio&&stage==='bass'&&(!result.studioRevision||cached.studioRevision!==result.studioRevision||
    JSON.stringify(cached.stemCache)!==JSON.stringify(result.stemCache))){
  telemetry.cache(stage,'invalidate');await store.invalidate(['bass','vocal-semantics','recurrence']);cached=null;
 }
 if(stage==='bass'&&options.instrumentDetail===true){
  if(!self.LightForgeInstruments)importScripts('percussion.js');
  if(cached&&!LightForgeInstruments.valid(cached)){
   telemetry.cache(stage,'invalidate');await store.invalidate(['bass','recurrence']);cached=null;
  }
 }
 if(cached){
  telemetry.cache(stage,'restore');
  const restored={...result,...cached};
  if(stage==='rhythm'){
   if(options.rhythmHierarchy===true){
    const hierarchyPhase=telemetry.begin('rhythm.hierarchy');
    const hierarchy=ensureRhythmHierarchy(restored,options);
    telemetry.end(hierarchyPhase,{restored:true,attached:hierarchy.attached,reused:hierarchy.reused,beatCount:hierarchy.hierarchy.beats.length,barCount:hierarchy.hierarchy.bars.length});
    if(hierarchy.attached)await store.write(stage,restored);
   }else if(Object.prototype.hasOwnProperty.call(restored,'rhythmHierarchy'))delete restored.rhythmHierarchy;
   if(quick){
    finishQuickMix(restored,selected,models.frontend);
    if(recurrenceAnalysisEnabled(options))restored.quickRhythmWorkId=store.key;
   }
  }
  // For shared voice inference, build the optional sidecar once in the
  // project-specific bass stage using the current project's reconciled clock.
  if(stage==='voice'&&!shared)await ensureVocalSemantics(restored,options,store,telemetry);
  if(stage==='bass'){
   const provenanceChanged=normalizeBassProvenance(restored),cachedStemRouting=restored.stemRouting;
   const vocalSemantics=await ensureVocalSemantics(restored,options,store,telemetry);
   const stemRoutingPhase=telemetry.begin('stem.routing');
   const stemRouting=ensureStemRouting(restored),stemRoutingWasCurrent=cachedStemRouting===stemRouting.routing;
   telemetry.end(stemRoutingPhase,{restored:true,stemCount:stemRouting.routing.stems.length,rebuilt:stemRouting.rebuilt,cacheReused:stemRoutingWasCurrent});
   const cachedTimeline=restored.semanticTimeline,timelinePhase=telemetry.begin('semantic.timeline');
   const timeline=ensureSemanticTimeline(restored),timelineWasCurrent=cachedTimeline===timeline;
   telemetry.end(timelinePhase,{restored:true,eventCount:timeline.events.length,provenanceMigrated:provenanceChanged,cacheReused:timelineWasCurrent});
   const cachedSalience=restored.musicSalience,saliencePhase=telemetry.begin('semantic.salience');
   const musicSalience=ensureMusicSalience(restored,timeline),salienceWasCurrent=cachedSalience===musicSalience;
   telemetry.end(saliencePhase,{restored:true,eventCount:musicSalience.events.length,profile:musicSalience.summary.context.profile,cacheReused:salienceWasCurrent});
   if(!stemRoutingWasCurrent||!timelineWasCurrent||!salienceWasCurrent||provenanceChanged)await store.write(stage,persistableAnalysis(restored));
   if(vocalSemantics)linkVocalSemantics(restored);
   delete restored.studioRevision;
  }
  report(({rhythm:.4,separation:.82,voice:.985,bass:1})[stage],'Restoring saved progress','Completed '+stage+' work restored',{checkpointSaved:true,restoredStage:stage});
  const restoredTiming=workerClock.measure(started);
  // Restored work remains zero-cost in analyzer stage accounting. The clock
  // evidence is attached only to diagnostics, so a hostile runtime cannot
  // alter cache semantics or any downstream FSEQ/default behavior.
  postMessage({type:'result',value:restored,restored:true,seconds:0,profile:telemetry.snapshot({performanceProbeVersion:1,restored:true,...workerTimingAttributes(restoredTiming)})});
  return;
 }
 telemetry.cache(stage,'miss');
 ort.env.wasm.wasmPaths=new URL('vendor/',self.location.href).href;
 const fullModel=quality==='precision'&&((stage==='separation'&&!options.supportsNativeDeux)||
  (stage==='voice'&&!options.supportsNativeGame&&wideVoiceWindows(result.stemCache?.fullSamples)));
 if(stage!=='rhythm'){
  ort.env.wasm.numThreads=wasmThreadCount(fullModel,options.androidThreads);
  telemetry.increment?.('wasm.threads',ort.env.wasm.numThreads);
 }
 ort.env.wasm.proxy=false;
 const sessionOptions={executionProviders:['wasm'],graphOptimizationLevel:'all',enableCpuMemArena:false,enableMemPattern:false};
 if(stage==='rhythm'){
  report(.01,'Opening music','Reading your music locally');const reader=new LightForgeWavReader(options.analysisUrl||audioUrl,telemetry);await reader.open();
 const n=Math.ceil(reader.duration*50),chunk=1500,border=6,stride=chunk-border*2;
 // Only full 1500-frame transformer batches have been checked at eight
 // threads. Shorter songs retain the original execution schedule.
 ort.env.wasm.numThreads=wasmThreadCount(quality==='precision'&&n>=stride&&options.androidThreads!==undefined,options.androidThreads);
 telemetry.increment?.('wasm.threads',ort.env.wasm.numThreads);
 const featureStore=await reusableRhythmFeatures(options,config,telemetry.resource,reader.duration);let featureHit=null;
 if(featureStore){
  const featureRead=telemetry.begin('shared-feature.read');
  try{featureHit=await featureStore.readFloat32(RHYTHM_FEATURE);}catch(_){featureHit=null;}
  telemetry.end(featureRead,{hit:!!featureHit});
 }
 if(featureHit&&!validRhythmFeature(featureHit,n,reader.duration)){telemetry.cache('shared-features','corrupt');try{await featureStore.invalidate([RHYTHM_FEATURE]);}catch(_){}featureHit=null;}
 let data=featureHit?rhythmDataFromFeature(featureHit,n):null;
 if(data){telemetry.allocation?.(n*8,2);telemetry.cache('shared-features','hit');report(.025,'Restoring musical detail','Verified reusable energy and tonal features restored');}
 else{
  if(featureStore)telemetry.cache('shared-features','miss');
  const chromaCount=Math.ceil(n/10)*12,rhythmBytes=(n*6+n*3+n*4+chromaCount)*4;
  data={duration:reader.duration,beat:new Float32Array(n),down:new Float32Array(n),rms:new Float32Array(n),bass:new Float32Array(n),mid:new Float32Array(n),high:new Float32Array(n),colour:new Float32Array(n*3),fineRms:new Float32Array(n*4),chroma:new Float32Array(chromaCount),chromaStep:.2};
  telemetry.allocation?.(rhythmBytes,9);
  const extractor=new LightForgeDSP.FeatureExtractor(config,telemetry),featureChunk=500;
  report(.025,'Listening to musical detail','Measuring attacks, tonal colour and quiet passages');
  for(let first=0;first<n;first+=featureChunk){const frames=Math.min(featureChunk,n-first),samples=await reader.mono22050(first*441-705,(frames-1)*441+1411,config),f=extractor.extract(samples,0,frames);for(const name of ['rms','bass','mid','high'])data[name].set(f[name],first);data.colour.set(f.colour,first*3);data.fineRms.set(f.fineRms,first*4);for(let i=0;i<frames;i++)for(let b=0;b<12;b++)data.chroma[Math.floor((first+i)/10)*12+b]+=f.chroma[i*12+b]/10;report(.03+.18*(first+frames)/n,'Listening to musical detail',`${Math.min(reader.duration,(first+frames)*.02).toFixed(0)} / ${reader.duration.toFixed(0)} seconds`);}
  if(featureStore){
   const featureWrite=telemetry.begin('shared-feature.write');
   try{const bundle=rhythmFeatureBundle(data,n);telemetry.allocation?.(bundle.arrays[0].byteLength,1);telemetry.copy?.(bundle.arrays[0].byteLength,1);await featureStore.writeFloat32(RHYTHM_FEATURE,bundle.arrays,{...bundle.metadata,producer:RHYTHM_FEATURE_VERSION});telemetry.cache('shared-features','write');}catch(_){telemetry.cache('shared-features','corrupt');}
   telemetry.end(featureWrite);
  }
 }
 const beatCache=await studioBeatCache(options,n,telemetry);
 if(beatCache.beat){
  data.beat=beatCache.beat;data.down=beatCache.down;
  report(.39,'Updating beat timing','Reusing verified beat and downbeat measurements');
 }else{
  report(.22,'Loading music AI',quality==='precision'?'Beat This! full transformer • entirely on this device':'Beat This! compact transformer • entirely on this device');

  const starts=[];for(let s=-border;s<n-border;s+=stride)starts.push(s);if(n>stride)starts[starts.length-1]=n-(chunk-border);
  let copiedUntil=0;
  for(let k=0;k<starts.length;k++){
   const first=starts[k],length=Math.min(chunk,n+border-first),lo=Math.max(0,first),hi=Math.min(n,first+length);let peak=0;for(let i=lo;i<hi;i++)peak=Math.max(peak,data.rms[i]);
   // The last window shifts back to fill its context. In Quick Mix, split
   // that extra overlap where the two windows have equal edge distance.
   // Ordinary strides still meet at the border. Silence owns the same span.
   const nominalEnd=Math.min(n,first+length-border);
   const end=quick&&k+1<starts.length?Math.min(nominalEnd,Math.floor((first+length+starts[k+1])/2)):nominalEnd;
   if(peak<=1e-7){copiedUntil=Math.max(copiedUntil,end);report(.24+.15*(k+1)/starts.length,'Recognizing a quiet passage','Keeping complete silence clear of invented beats');continue;}
   if(!session){session=await telemetry.measureAsync('performance.model_initialization',()=>ort.InferenceSession.create(new URL('models/'+selected.file,self.location.href).href,sessionOptions),{scope:'rhythm-transformer-session'});melSession=await telemetry.measureAsync('performance.model_initialization',()=>ort.InferenceSession.create(new URL('models/'+models.frontend.file,self.location.href).href,sessionOptions),{scope:'rhythm-mel-session'});}
   const features=new Float32Array(length*128),mel=await melForFrames(reader,melSession,lo,hi-lo,config,telemetry);telemetry.allocation?.(features.byteLength,1);features.set(mel,(lo-first)*128);telemetry.copy?.(mel.byteLength,1);
   const input=new ort.Tensor('float32',features,[1,length,128]);let out;
   try{out=await telemetry.measureAsync('performance.model_inference',()=>session.run({spectrogram:input}),{scope:'rhythm-transformer-session-run'});telemetry.measure('performance.postprocessing',()=>{const beats=out.beat.data,down=out.downbeat.data;const begin=Math.max(copiedUntil,0,first+border);for(let i=begin;i<end;i++){const b=sigmoid(beats[i-first]),d=sigmoid(down[i-first]);data.beat[i]=Math.max(0,b-d);data.down[i]=d;}copiedUntil=Math.max(copiedUntil,end);},{scope:'rhythm-probability-stitch'});}finally{if(out)dispose(out);input.dispose();}
   report(.24+.15*(k+1)/starts.length,'Understanding beats and bar accents',`${Math.min(reader.duration,copiedUntil*.02).toFixed(0)} / ${reader.duration.toFixed(0)} seconds • ${quick?'Quick Mix':quality==='precision'?'Precision':'Balanced'}`);
  }
  if(copiedUntil!==n)throw new Error('The music analysis did not cover the full track. Please try again.');
  if(session)await session.release();session=null;if(melSession)await melSession.release();melSession=null;
  await beatCache.save?.(data);
 }
 report(.40,'Recognizing musical structure','Finding recurring passages, groove and confident movement moments');
 result=LightForgeDSP.summarize(data,{...options,...(quick?{enableEstimatedPercussionEvidence:true}:{}),decoder:'transformer',telemetry});
 if(options.rhythmHierarchy===true){
  const hierarchyPhase=telemetry.begin('rhythm.hierarchy');
  const hierarchy=ensureRhythmHierarchy(result,options);
  telemetry.end(hierarchyPhase,{restored:false,attached:hierarchy.attached,reused:hierarchy.reused,beatCount:hierarchy.hierarchy.beats.length,barCount:hierarchy.hierarchy.bars.length});
 }
 // Quick Mix runs recurrence immediately after rhythm. A shared cache may
 // fail to write or be evicted in between, so pass the measured 5 Hz bins
 // directly. On a hit, copy only this view, never the entire packed buffer.
 let quickTones=null;
 if(quick&&recurrenceAnalysisEnabled(options)){
  const chroma=featureHit?data.chroma.slice():data.chroma;
  if(featureHit){telemetry.allocation?.(chroma.byteLength,1);telemetry.copy?.(chroma.byteLength,1);}
  quickTones={workId:options.workId,duration:data.duration,chroma,chromaStep:data.chromaStep};
 }
 data=null;

  await store.write(stage,result);
  if(quick)finishQuickMix(result,selected,models.frontend);
  if(quickTones)result.quickTones=quickTones;
  // OPFS has a durable, checksummed rhythm result even before the Java
  // checkpoint is committed. Surface that fact immediately so a killed
  // renderer offers Resume instead of reporting a blank status.
  report(.40,'Recognizing musical structure','Progress saved',{checkpointSaved:true,analysisStage:stage});
 }else if(stage==='separation'){
  const sourceReader=new LightForgeWavReader(audioUrl,telemetry);
  await sourceReader.open();
  telemetry.increment?.('source_wav_reader_opens');
 const storagePlan=separationStoragePlan(sourceReader.samples,quality);
 report(.405,'Checking analysis storage','Protecting enough space for this song and its saved progress');
 await LightForgeStemCache.prune(cacheKey,storagePlan.stemBytes);
 await store.reserve({...storagePlan,onProgress:(done,total)=>report(.405,'Checking saved analysis storage','Verified '+done+' / '+total+' passage checkpoints')});
 report(.41,'Separating voice and instruments','Recoverable passages • your music stays on this device');
 cacheWriter=await LightForgeStemCache.create(cacheKey,sourceReader.samples,config,sourceId,telemetry,options.androidThreads===8);
 const markNativeDeuxFallback=()=>{
  if(nativeDeuxFence)return nativeDeuxFence;
  nativeDeuxFencing=true;
  // Fence all DEUX-dependent passages before the parent can admit the new
  // WASM identity. Do not mark fallback complete until invalidation succeeds.
  nativeDeuxFence=Promise.resolve().then(()=>store.invalidate(['separation','deux','voice','vocal-semantics','game','bass','recurrence'])).then(()=>{nativeDeuxFallback=true;});
  return nativeDeuxFence;
 };
 const markNativeMdxFallback=()=>{
  if(nativeMdxFence)return nativeMdxFence;
  nativeMdxFencing=true;
  // Fence all MDX-dependent passages before the parent can admit the new
  // WASM identity. Do not mark fallback complete until invalidation succeeds.
  nativeMdxFence=Promise.resolve().then(()=>store.invalidate(['separation','mdx','voice','vocal-semantics','game','bass','recurrence'])).then(()=>{nativeMdxFallback=true;});
  return nativeMdxFence;
 };
 const nativeStudioPredict=quality==='precision'&&options.supportsNativeDeux?(start,onProgress,remainingUseful,adjacent)=>nativePredict(start,onProgress,markNativeDeuxFallback,remainingUseful,adjacent):undefined;
 const nativeBalancedPredict=quality==='balanced'&&options.supportsNativeMdx?(encoded,onProgress)=>nativeMdxPredict(encoded,onProgress,markNativeMdxFallback):undefined;
 if(nativeBalancedPredict&&options.supportsNativeMdxEnsemble===true)
  nativeBalancedPredict.ensemble=(encoded,onProgress)=>nativeMdxPredict(encoded,onProgress,markNativeMdxFallback,true);
 separator=await (quality==='precision'?LightForgeDeux:LightForgeMdxSeparator).create({ort,telemetry,desktopWorkers:options.androidThreads===undefined,baseUrl:new URL(quality==='precision'?'models/deux/':'models/',self.location.href).href,onProgress:p=>report(.41,'Loading studio vocal separation',p.message),checkpoint:store,nativePredict:nativeStudioPredict||nativeBalancedPredict});
 const readStudio=(start,count)=>sourceReader.stereo44100(start,count);
 // Android hashes this private project audio into the analysis identity and
 // blocks project imports/changes while its background job is active.
 if(/^[a-f0-9]{64}$/i.test(options.analysisIdentity||'')&&/^https:\/\/appassets\.androidplatform\.net\/project\/[A-Za-z0-9_-]{1,80}\/audio\.wav$/.test(audioUrl)){
  readStudio.immutableSource=true;
  if(shared&&nativeStudioPredict)readStudio.studioWindowId=options.studioWindowId;
  readStudio.hasPcm16Signal44100=(start,count,minPeak)=>sourceReader.hasPcm16Signal44100(start,count,minPeak);
  readStudio.pcm16WindowProbe=sourceReader.pcm16WindowProbe?.bind(sourceReader);
 }
 result.separation=await separator.process(readStudio,sourceReader.samples,chunk=>{
  if(nativeMdxFallback||nativeDeuxFallback||nativeMdxFencing||nativeDeuxFencing)return;
  return cacheWriter.append(chunk);
 },p=>report(.42+.40*p.progress,'Separating voice and instruments',`${p.message} • ${Math.min(sourceReader.duration,p.processedSeconds||0).toFixed(0)} / ${sourceReader.duration.toFixed(0)} seconds`,p));
 await separator.release();separator=null;
 if(nativeDeuxFallback)throw nativeDeuxFallbackError();
 if(nativeMdxFallback)throw nativeMdxFallbackError();
 result.stemCache=await cacheWriter.finish();cacheWriter=null;
 if(portable)result.stemCache.studioGeneration=crypto.randomUUID();

   await store.write(stage,{separation:result.separation,stemCache:result.stemCache});
   if(voiceRepair&&identicalStudioRepair(voiceRepair,result)){
    // Reopen the just-committed marker and verify all three files on disk.
    // Use the original store handle so a concurrent invalidation blocks the
    // write. A new revision forces each project to rebuild its own bass result.
    await LightForgeStemCache.fullVoice(result.stemCache,telemetry,options.androidThreads===8);
    const target=portable?await studioVoiceStore(options,result.stemCache,telemetry):store;
    if(portable&&((await repairDonor.read('voice'))?.studioRevision!==voiceRepair.revision||
        (await store.read('separation'))?.stemCache?.studioGeneration!==result.stemCache.studioGeneration))
     throw Object.assign(Error('Saved Studio work changed. Resume to use the current files.'),{code:'analysis-cache-stale'});
    await target.write('voice',{vocals:voiceRepair.vocals,studioRevision:crypto.randomUUID()});
    telemetry.cache('voice','write',{repaired:true});
   }
   report(.82,'Separating voice and instruments','Progress saved',{checkpointSaved:true,analysisStage:stage});
  }else if(stage==='voice'){
 const stems=await LightForgeStemCache.readers(result.stemCache,telemetry,options.androidThreads===8),fullVoice=await LightForgeStemCache.fullVoice(result.stemCache,telemetry,options.androidThreads===8),sourceClock=fullResolutionStemClock(result.stemCache);
 report(.83,'Recognizing the isolated voice','Distinguishing singing, speech and remaining instrument bleed');
 const classified=await store.read('voice-classifier')||await LightForgeVocals.analyze(stems.vocals,config,{ort,telemetry,includeClassifierScores:true,report:(p,stage,detail)=>report(.83+.075*p,'Recognizing the isolated voice',detail)});
 await store.write('voice-classifier',classified);
 const detailExtractor=new LightForgeVocalDetail.Extractor({sampleRate:22050,duration:sourceClock.duration}),detailCount=result.stemCache.samples,detailChunk=22050*8;
 for(let start=0;start<detailCount;start+=detailChunk){const count=Math.min(detailChunk,detailCount-start),voice=await stems.vocals.mono22050(start,count,config),backing=await stems.accompaniment.mono22050(start,count,config);telemetry.measure('performance.feature_generation',()=>detailExtractor.push(voice,start,backing),{scope:'vocal-detail-features'});report(.905+.035*(start+count)/detailCount,'Following vocal expression','Measuring entrances, syllabic attacks, held notes and pauses');}
 report(.942,'Transcribing sung notes','GAME Large • identifying entrances, pitch changes and held notes');
 let nativeGameFence=null;
 const markNativeGameFallback=()=>{
  // No native note passage or derived complete voice/bass/timeline may be
  // reused by the all-WASM restart, even when a later passage fails.
  if(!nativeGameFence)nativeGameFence=Promise.resolve().then(()=>store.invalidate(['voice','vocal-semantics','game','bass','recurrence']));
  return nativeGameFence;
 };
 const nativeSingingInfer=options.supportsNativeGame?(pcm,language,seed,onProgress)=>nativeGameInfer(pcm,language,seed,onProgress,markNativeGameFallback,fullVoice.singleUse===true):undefined;
 if(nativeSingingInfer&&options.supportsNativeGameBatch===true)nativeSingingInfer.batch=(requests,onProgress)=>nativeGameInferBatch(requests,onProgress,markNativeGameFallback,fullVoice.singleUse===true);
 if(nativeSingingInfer?.batch&&options.supportsNativeGameQuad===true&&options.androidThreads===8){
  nativeSingingInfer.quad=nativeSingingInfer.batch;
  nativeSingingInfer.groupTime=()=>performance.now();
 }
 game=await LightForgeGAME.create({ort,telemetry,baseUrl:new URL('models/game/',self.location.href).href,onProgress:detail=>report(.942,'Loading singing transcription',detail),checkpoint:store,nativeInfer:nativeSingingInfer});
 let transcription;
 try{transcription=await game.process(fullVoice,sourceClock.samples,{onProgress:(p,info)=>report(.945+.04*p,'Transcribing sung notes','GAME Large • '+Math.round(p*100)+'%',info)});}
 catch(error){if(error?.code===NATIVE_GAME_FALLBACK_CODE)await markNativeGameFallback();throw error;}
 result.vocals=telemetry.measure('performance.postprocessing',()=>LightForgeGAME.fuse(detailExtractor.finish({classifier:classified.classifier,model:classified.model,transcription}),transcription),{scope:'vocal-detail-finalization-and-game-fusion'});classified.classifier=null;await game.release();game=null;
 if(shared)result.studioRevision=crypto.randomUUID();
 else await ensureVocalSemantics(result,options,store,telemetry);
   await store.write(stage,{vocals:result.vocals,...(shared?{studioRevision:result.studioRevision}:{})});
   report(.985,'Recognizing the isolated voice','Progress saved',{checkpointSaved:true,analysisStage:stage});
  }else{
   const stems=await LightForgeStemCache.readers(result.stemCache,telemetry,options.androidThreads===8);
 report(.985,'Following bass notes','Listening beneath the separated singing');
 const instruments=options.instrumentDetail===true?LightForgeInstruments.create({duration:stems.accompaniment.duration,telemetry}):null;
 const bass=await LightForgeBass.analyze(stems.accompaniment,config,{
  telemetry,onAccompaniment:instruments?.consume,
  onProgress:p=>report(.985+.014*p,instruments?'Following drums, bass and melody':'Following bass notes',
   instruments?'Checking the backing track for drum attacks and sustained pitches':'Distinguishing sustained low notes from brief drum attacks')
 });
 if(instruments){
  Object.assign(result,instruments.finish(bass.notes,result.duration));
  // Stale timelines may have come from the optional original-mix heuristic.
  // A changed event map requires fresh semantic and salience evidence.
  delete result.semanticTimeline;delete result.musicSalience;
 }
 const {notes,...bassAnalysis}=bass;result.bassNotes=notes;result.bassAnalysis={...bassAnalysis,source:'accompaniment-mixture-estimate',inputStem:'accompaniment',inputStemSeparated:true,instrumentSeparated:false,sourceSeparated:false,limitations:[...(bassAnalysis.limitations||[]),'Bass notes are estimated from a vocal-separated accompaniment mixture, not an isolated bass stem.']};
 normalizeBassProvenance(result);
 result.analysisVersion=8;
 result.roleAnalysis={version:5,clock:'Original decoded audio',vocalSource:'Separated vocal waveform with singing and speech evidence',bassSource:'Low-register harmonics in a vocal-separated accompaniment mixture; not an isolated bass stem',bassInputStem:'accompaniment',accompanimentStemSeparated:true,bassInstrumentSeparated:false,sourceSeparated:true,lyricsAligned:false};
 for(const warning of [...(result.vocals.warnings||[]),...(result.separation.limitations||[])])if(!result.warnings.includes(warning))result.warnings.push(warning);
  const engineTiming=workerClock.measure(started);
  result.engine={name:'Beat This! '+(quality==='precision'?'full + Deux':'compact + MDX')+' + GAME Large',neural:true,detail:'Bundled pretrained rhythm transformer, stereo vocal separation, isolated-voice singing and speech classification, GAME Large neural sung-note transcription, measured source expression, and independent accompaniment bass tracking. All audio stays on this device.',model:selected.model,modelId:selected.id,modelSha256:selected.sha256,frontendSha256:models.frontend.sha256,vocalModel:result.vocals.model,noteModel:result.vocals.transcription.model,separationModel:result.separation,bassMethod:result.bassAnalysis.method,quality,runtime:(result.separation.nativeModelPasses>0||result.separation.runtime==='onnxruntime-android-cpu'||result.vocals.transcription.runtime==='onnxruntime-android-cpu')?'ONNX Runtime Android CPU + ONNX Runtime Web 1.20.1':'ONNX Runtime Web 1.20.1',analysisSeconds:Math.round(workerTimingSeconds(engineTiming)*10)/10};
 if(instruments)result.engine.detail+=' Drum classes and a dominant instrumental line are estimated from the accompaniment.';
 const vocalSemantics=await ensureVocalSemantics(result,options,store,telemetry);
 const stemRoutingPhase=telemetry.begin('stem.routing');
 const stemRouting=ensureStemRouting(result);
 telemetry.end(stemRoutingPhase,{stemCount:stemRouting.routing.stems.length,rebuilt:stemRouting.rebuilt});
 const timelinePhase=telemetry.begin('semantic.timeline');
 const semanticTimeline=ensureSemanticTimeline(result);
 telemetry.end(timelinePhase,{eventCount:semanticTimeline.events.length,tiers:semanticTimeline.summary.countByTier});
 const saliencePhase=telemetry.begin('semantic.salience');
 const musicSalience=ensureMusicSalience(result,semanticTimeline);
 telemetry.end(saliencePhase,{eventCount:musicSalience.events.length,tiers:musicSalience.summary.countByTier,profile:musicSalience.summary.context.profile});
 if(vocalSemantics)linkVocalSemantics(result);
 result.recommendedAudio={sampleRate:44100,channels:2,format:'PCM16 WAV'};report(1,'Music understood',(result.bpm?result.bpm+' BPM':'No pulse detected')+' • '+result.sections.length+' sections');

   await store.write(stage,persistableAnalysis(result));
   delete result.studioRevision;
   report(1,'Music understood','Progress saved',{checkpointSaved:true,analysisStage:stage});
  }
 const completionTiming=workerClock.measure(started);
 postMessage({type:'result',value:result,restored:false,seconds:workerTimingSeconds(completionTiming),profile:telemetry.snapshot({performanceProbeVersion:1,restored:false,...workerTimingAttributes(completionTiming)})});
 }catch(error){
  if(cacheWriter)try{await cacheWriter.abort();}catch(_){}
  postMessage({type:'error',message:String(error.message||error).slice(0,3072),code:typeof error.code==='string'?error.code:undefined,stack:typeof error.stack==='string'?error.stack.slice(0,8192):undefined});
 }finally{
  if(game)try{await game.release();}catch(_){}if(separator)try{await separator.release();}catch(_){}
  if(session)try{await session.release();}catch(_){}if(melSession)try{await melSession.release();}catch(_){}
 }};

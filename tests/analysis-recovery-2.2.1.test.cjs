'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{webcrypto}=require('node:crypto');
const root=path.resolve(__dirname,'..'),source=name=>fs.readFileSync(path.join(root,'web/analysis',name),'utf8');
const missing=()=>new DOMException('Missing','NotFoundError');
function opfs(){
 const control={failWrite:false};
 class FileHandle{
  constructor(){this.kind='file';this.data=Buffer.alloc(0);this.time=Date.now();this.writers=0;}
  async getFile(){const file=new Blob([this.data]);file.lastModified=this.time;return file;}
  async createWritable(){
   this.writers++;const handle=this,parts=[];let ended=false;
   return {async write(data){if(control.failWrite){control.failWrite=false;throw new DOMException('Full','QuotaExceededError');}parts.push(Buffer.from(typeof data==='string'?data:data instanceof ArrayBuffer?new Uint8Array(data):data));},async close(){assert.equal(ended,false);handle.data=Buffer.concat(parts);handle.time=Date.now();handle.writers--;ended=true;},async abort(){if(!ended){ended=true;handle.writers--;}}};
  }
 }
 class Directory{
  constructor(){this.kind='directory';this.children=new Map();}
  async getDirectoryHandle(name,{create=false}={}){if(!this.children.has(name)){if(!create)throw missing();this.children.set(name,new Directory());}const value=this.children.get(name);if(value.kind!=='directory')throw Error('Wrong type');return value;}
  async getFileHandle(name,{create=false}={}){if(!this.children.has(name)){if(!create)throw missing();this.children.set(name,new FileHandle());}const value=this.children.get(name);if(value.kind!=='file')throw Error('Wrong type');return value;}
  async removeEntry(name){if(!this.children.has(name))throw missing();this.children.delete(name);}
  async *entries(){yield* [...this.children.entries()];}
 }
 const directory=new Directory();
 return {directory,control,async file(...names){let d=directory;for(const name of names.slice(0,-1))d=await d.getDirectoryHandle(name);return d.getFileHandle(names.at(-1));},storage:{getDirectory:async()=>directory,estimate:async()=>({quota:control.quota??8*1024**3,usage:control.usage??0})}};
}
function loadStore(disk=opfs()){
 const context=vm.createContext({crypto:webcrypto,TextEncoder,TextDecoder,ArrayBuffer,DataView,Uint8Array,Float32Array,Blob,DOMException,setTimeout,clearTimeout,navigator:{storage:disk.storage}});context.self=context;
 vm.runInContext(source('work-store.js'),context);vm.runInContext(source('stem-cache.js'),context);return {disk,context,store:context.LightForgeAnalysisStore,stems:context.LightForgeStemCache};
}
const key='a'.repeat(64),other='b'.repeat(64);
test('analysis checkpoints round-trip precise floats and reject changed, swapped and truncated records',async()=>{
 const {disk,store}=loadStore(),work=await store.open(key,{sourceId:'song-one'}),pcm=Float32Array.of(-.25,1e-8,0,Math.fround(Math.PI));
 await work.write('rhythm',{duration:2,values:pcm});await work.writeFloats('deux-0',[pcm,Float32Array.of(.5)]);
 assert.deepEqual((await work.read('rhythm')).values,pcm);assert.deepEqual((await work.readFloats('deux-0'))[0],pcm);
 const json=await disk.file('lightforge-analysis-v1',key,'rhythm.json'),original=Buffer.from(json.data);const altered=JSON.parse(json.data);altered.payload=altered.payload.replace('"duration":2','"duration":9');json.data=Buffer.from(JSON.stringify(altered));assert.equal(await work.read('rhythm'),null);json.data=original;
 const foreign=await store.open(other,{sourceId:'song-two'});await foreign.write('rhythm',{duration:9});(await disk.file('lightforge-analysis-v1',other,'rhythm.json')).data=original;assert.equal(await foreign.read('rhythm'),null,'Valid checksum from another source accepted');
 await work.write('voice',{duration:2});(await disk.file('lightforge-analysis-v1',key,'voice.json')).data=original;assert.equal(await work.read('voice'),null,'Valid checksum from another stage accepted');
 const binary=await disk.file('lightforge-analysis-v1',key,'deux-0.bin'),valid=Buffer.from(binary.data);binary.data[binary.data.length-1]^=1;assert.equal(await work.readFloats('deux-0'),null);binary.data=valid.subarray(0,10);assert.equal(await work.readFloats('deux-0'),null);
 await assert.rejects(work.writeFloats('deux-1',[Float32Array.of(NaN)]),/invalid audio/);await assert.rejects(work.write('voice',{score:Infinity}),/invalid number/);await assert.rejects(work.read('../outside'),/Invalid analysis checkpoint name/);
});
test('failed atomic replacement keeps the last committed passage and a damaged identity invalidates every saved stage',async()=>{
 const {disk,store}=loadStore(),work=await store.open(key,{sourceId:'song'});await work.write('rhythm',{duration:2});await work.writeFloats('deux-0',[Float32Array.of(.125)]);
 disk.control.failWrite=true;await assert.rejects(work.writeFloats('deux-0',[Float32Array.of(.75)]),/storage filled/);assert.deepEqual((await work.readFloats('deux-0'))[0],Float32Array.of(.125));
 await assert.rejects(store.open(key,{sourceId:'wrong-song'}),/different audio/);
 (await disk.file('lightforge-analysis-v1',key,'identity.json')).data=Buffer.from('{damaged');const repaired=await store.open(key,{sourceId:'song'});assert.equal(await repaired.read('rhythm'),null);assert.equal(await repaired.readFloats('deux-0'),null);
});
test('invalidating downstream voice work preserves expensive separation passages and unrelated rhythm',async()=>{
 const {store}=loadStore(),work=await store.open(key);for(const name of ['rhythm','separation','voice','voice-classifier','game-0-0','bass'])await work.write(name,{ok:true});await work.writeFloats('deux-0',[Float32Array.of(.25)]);
 await work.invalidate(['separation','voice','game','bass']);for(const name of ['separation','voice','voice-classifier','game-0-0','bass'])assert.equal(await work.read(name),null);assert.equal((await work.read('rhythm')).ok,true);assert.deepEqual((await work.readFloats('deux-0'))[0],Float32Array.of(.25));
});
test('rebuilding an audition cache removes its commit marker before independent stem writes',async()=>{
 const {stems}=loadStore(),config=require('../web/analysis/models/features.json'),cacheKey='stem-11111111-1111-1111-1111-111111111111',samples=44101;
 const first=await stems.create(cacheKey,samples,config,'song');await first.append({sampleRate:44100,startSample:0,vocals:new Float32Array(samples),accompaniment:new Float32Array(samples)});const meta=await first.finish();await stems.files(meta);
 const interrupted=await stems.create(cacheKey,samples,config,'song');await assert.rejects(stems.files(meta),e=>e.name==='NotFoundError');await interrupted.abort();
});
function analyzerHarness({behavior,native=false,configureClock,implementationTag='a',failImplementationManifest=false,assetManifest}={}){
 const workers=[],discarded=[],stageStarts=[];let active=0,maxActive=0;
 const implementationManifest=JSON.stringify(assetManifest||{'analyzer.js':{bytes:1,sha256:'a'.repeat(64)},'worker.js':{bytes:1,sha256:'b'.repeat(64)},'models/features.json':{bytes:1,sha256:'c'.repeat(64)},'models/model-manifest.json':{bytes:1,sha256:'d'.repeat(64)},tag:implementationTag});
 const fetch=async url=>{
  if(!String(url).endsWith('ASSET_MANIFEST.json'))throw Error('Unexpected analyzer fetch: '+url);
  if(failImplementationManifest)throw Error('Asset manifest unavailable');
  return {ok:true,text:async()=>implementationManifest};
 };
 const context=vm.createContext({URL,crypto:webcrypto,TextEncoder,DOMException,AbortController,performance,setInterval,clearInterval,console,fetch,LightForgeVersion:{name:'2.2.1'},document:{currentScript:{src:'https://app.test/analysis/analyzer.js'}},LightForgeAnalysisStore:{hash:async bytes=>Buffer.from(await webcrypto.subtle.digest('SHA-256',bytes)).toString('hex'),discard:async id=>discarded.push(['work',id])},LightForgeStemCache:{discard:async id=>discarded.push(['stem',id])}});context.window=context;
 configureClock?.(context);
 context.Worker=class{
  constructor(){this.closed=false;workers.push(this);active++;maxActive=Math.max(maxActive,active);}
  terminate(){if(!this.closed){this.closed=true;active--;}}
  postMessage(message){const m=structuredClone(message);if(m.stage){this.request=m;stageStarts.push(m.stage);}setImmediate(()=>{if(this.closed)return;if(behavior)return behavior(this,m);if(m.stage)this.finish(m);});}
  emit(data){if(!this.closed)this.onmessage({data});}
  finish(m=this.request){this.emit({type:'progress',value:{progress:{rhythm:.4,separation:.82,voice:.985,bass:1}[m.stage],stage:m.stage}});if(!this.closed)this.emit({type:'result',value:{...m.value,engine:{name:'test'},[m.stage]:true},seconds:1,restored:m.stage==='rhythm'});}
 };
 vm.runInContext(source('diagnostic-clock.js'),context);vm.runInContext(source('analyzer.js'),context);return {analyze:context.MusicAnalyzer.analyze,workers,discarded,stageStarts,context,get maxActive(){return maxActive;}};
}
function workerClockHarness(configureClock){
 const messages=[],context=vm.createContext({
  console,URL,Float32Array,ArrayBuffer,DataView,Map,Number,setTimeout,clearTimeout,performance,
  fetch:async url=>String(url).endsWith('features.json')?{json:async()=>({})}:{json:async()=>({precision:{},balanced:{}})},
  LightForgeAnalysisStore:{open:async()=>({read:async()=>({}),write:async()=>{},invalidate:async()=>{}})},
  // Keep the full optional telemetry interface while isolating the worker's
  // diagnostic clock from any additional samples by the timing accumulator.
  LightForgeAnalysisTelemetry:{create:()=>({begin:()=>null,end:()=>{},measure:(_name,fn)=>fn(),measureAsync:async(_name,fn)=>fn(),cache:()=>{},snapshot:attributes=>attributes})}
 });
 configureClock(context);context.self=context;context.location={href:'https://app.test/analysis/worker.js'};
 context.importScripts=(...names)=>{if(names.includes('diagnostic-clock.js'))vm.runInContext(source('diagnostic-clock.js'),context);};context.postMessage=message=>messages.push(message);
 vm.runInContext(source('worker.js'),context);
 return {messages,run:()=>context.onmessage({data:{stage:'rhythm',audioUrl:'/song.wav',value:{duration:1},options:{workId:key,cacheKey:'test'}}})};
}
test('public analyzer destroys each model heap before the next stage and clears only transient work after success',async()=>{
 const h=analyzerHarness(),progress=[],music=await h.analyze('/song.wav',{},p=>progress.push(p));assert.equal(h.maxActive,1);assert.deepEqual(h.stageStarts,['rhythm','separation','voice','bass']);assert.ok(h.workers.every(w=>w.closed));assert.equal(music.engine.stages.rhythm.restored,true);assert.equal(music.engine.recoverable,false);assert.deepEqual(h.discarded.map(x=>x[0]),['work']);assert.equal(progress.at(-1).completedStages,3);assert.equal(progress.at(-1).restoredStages,1);assert.ok(progress.every((p,i)=>i===0||p.progress>=progress[i-1].progress));
});
test('analyzer survives unavailable and late hostile diagnostic clocks without changing stage recovery',async()=>{
 const epoch=1789000000000,scenarios=[
  context=>{context.performance={};context.Date={};},
  context=>{context.Date={now:()=>epoch};context.performance={};Object.defineProperty(context.performance,'now',{get(){throw Error('blocked performance getter');}});},
  context=>{let calls=0;context.Date={now:()=>epoch};context.performance={};Object.defineProperty(context.performance,'now',{get(){calls++;if(calls===1)return ()=>100;throw Error('late performance getter');}});},
  context=>{let calls=0;context.Date={now:()=>epoch};context.performance={now(){calls++;if(calls===1)return 100;throw Error('late performance call');}};}
 ];
 for(const configureClock of scenarios){
  const h=analyzerHarness({configureClock}),music=await h.analyze('/song.wav',{analysisIdentity:key});
  assert.deepEqual(h.stageStarts,['rhythm','separation','voice','bass']);assert.equal(music.engine.analysisSeconds,0);assert.equal(music.engine.recoverable,true);
 }
});
test('worker restores checkpoints through unavailable and late hostile diagnostic clocks',async()=>{
 const epoch=1789000000000,scenarios=[
  [context=>{context.performance={};context.Date={};},'unavailable'],
  [context=>{context.Date={now:()=>epoch};context.performance={};Object.defineProperty(context.performance,'now',{get(){throw Error('blocked performance getter');}});},'fallback'],
  [context=>{let calls=0;context.Date={now:()=>epoch};context.performance={};Object.defineProperty(context.performance,'now',{get(){calls++;if(calls===1)return ()=>100;throw Error('late performance getter');}});},'available'],
  [context=>{let calls=0;context.Date={now:()=>epoch};context.performance={now(){calls++;if(calls===1)return 100;throw Error('late performance call');}};},'observed-error']
 ];
 for(const [configureClock,status] of scenarios){
  const h=workerClockHarness(configureClock);await h.run();const result=h.messages.at(-1);
  assert.equal(result.type,'result');assert.equal(result.restored,true);assert.equal(result.seconds,0);assert.equal(result.profile.workerClockStatus,status);assert.equal(result.value.duration,1);
 }
});
test('analysis cache identity separates analysis evidence while choreography and vehicle choices reuse heavy work',async()=>{
 const h=analyzerHarness(),options={analysisIdentity:key,analysisQuality:'precision',projectId:'song'};
 await h.analyze('/song.wav',options);await h.analyze('/song.wav',options);await h.analyze('/song.wav',{...options,enableEstimatedPercussionEvidence:false});await h.analyze('/song.wav',{...options,analysisQuality:'balanced'});await h.analyze('/song.wav',{...options,sensitivity:.7});
 await h.analyze('/song.wav',{...options,enableEstimatedPercussionEvidence:true});
 await h.analyze('/song.wav',{...options,semanticChoreography:true,motifEvolution:true,vehicleProfile:{revision:'calibrated-v2'}});
 assert.equal(h.workers[0].request.options.workId,h.workers[4].request.options.workId);assert.equal(h.workers[0].request.options.workId,h.workers[8].request.options.workId,'explicit false must share the default analysis namespace');
 assert.notEqual(h.workers[0].request.options.workId,h.workers[12].request.options.workId);assert.notEqual(h.workers[0].request.options.workId,h.workers[16].request.options.workId);
 assert.notEqual(h.workers[0].request.options.workId,h.workers[20].request.options.workId,'estimated percussion must not reuse a default rhythm cache');
 assert.equal(h.workers[20].request.options.enableEstimatedPercussionEvidence,true);
 assert.equal(h.workers[0].request.options.workId,h.workers[24].request.options.workId,'choreography/vehicle changes must not invalidate completed music analysis');
 assert.deepEqual(h.discarded,[]);
});
test('analysis implementation identity invalidates only changed model/runtime evidence and fails cache reuse closed',async()=>{
 const options={analysisIdentity:key,analysisQuality:'precision',projectId:'song'};
 const idFor=async harness=>{const music=await harness.analyze('/song.wav',options);return {id:harness.workers[0].request.options.workId,music,options:harness.workers[0].request.options};};
 const first=await idFor(analyzerHarness({implementationTag:'assets-a'})),same=await idFor(analyzerHarness({implementationTag:'assets-a'})),changed=await idFor(analyzerHarness({implementationTag:'assets-b'}));
 assert.equal(first.id,same.id,'identical verified model inventory must reuse heavy analysis');
 assert.notEqual(first.id,changed.id,'a changed verified analysis inventory reused a completed timeline');
 assert.equal(first.music.engine.cacheIdentity.workId,first.id);
 const fallback=await idFor(analyzerHarness({implementationTag:'assets-a'}));
 const forged=analyzerHarness({implementationTag:'assets-a'});await forged.analyze('/song.wav',{...options,analysisImplementationFingerprint:'0'.repeat(64),analysisAssetFingerprint:'1'.repeat(64),nativeRuntimeProfile:'forged-profile'});
 const forgedOptions=forged.workers[0].request.options;
 assert.equal(forgedOptions.nativeRuntimeProfile,'wasm','a caller profile cannot label a wasm fallback native');
 assert.notEqual(forgedOptions.analysisImplementationFingerprint,'0'.repeat(64),'caller implementation identity reached a worker');
 assert.notEqual(forgedOptions.analysisAssetFingerprint,'1'.repeat(64),'caller asset identity reached a worker');
 assert.equal(fallback.id,first.id,'a forged wasm profile changed a valid analysis namespace');
 const nativeA=analyzerHarness({implementationTag:'assets-a'}),nativeB=analyzerHarness({implementationTag:'assets-a'});
 await nativeA.analyze('/song.wav',{...options,nativePredict:async()=>{},nativeRuntimeProfile:'native-test-a'});
 await nativeB.analyze('/song.wav',{...options,nativePredict:async()=>{},nativeRuntimeProfile:'native-test-b'});
 assert.notEqual(nativeA.workers[0].request.options.workId,nativeB.workers[0].request.options.workId,'native runtime revision did not invalidate its cache namespace');
 assert.equal(nativeA.workers[0].request.options.nativeRuntimeProfile,'native-test-a');
 const failedA=analyzerHarness({implementationTag:'assets-a',failImplementationManifest:true}),failedB=analyzerHarness({implementationTag:'assets-a',failImplementationManifest:true});
 await failedA.analyze('/song.wav',options);await failedB.analyze('/song.wav',options);
 assert.notEqual(failedA.workers[0].request.options.workId,failedB.workers[0].request.options.workId,'an unverified asset manifest reused a durable analysis namespace');
 assert.equal(failedA.workers[0].request.options.analysisAssetFingerprint,'unverified');
});
test('shared rhythm feature namespace binds data to the verified analysis asset inventory',()=>{
 const worker=source('worker.js');
 assert.match(worker,/assetFingerprint=options\.analysisAssetFingerprint/);
 assert.match(worker,/'analysis-assets':assetFingerprint/);
 assert.match(worker,/typeof assetFingerprint!=='string'\|\|!\/\^\[a-f0-9\]\{64\}\$\//);
});
test('cancellation and stage failures preserve durable work and never start a downstream model',async()=>{
 const h=analyzerHarness(),controller=new AbortController();await assert.rejects(h.analyze('/song.wav',{analysisIdentity:key},p=>{if(p.stage==='separation')controller.abort();},controller.signal),e=>e.name==='AbortError');assert.deepEqual(h.stageStarts,['rhythm','separation']);assert.deepEqual(h.discarded,[]);assert.ok(h.workers.every(w=>w.closed));
 const transient=analyzerHarness({behavior(w,m){if(m.stage==='rhythm')w.emit({type:'error',message:'model failure'});}});await assert.rejects(transient.analyze('/song.wav'),/model failure/);assert.deepEqual(transient.discarded.map(x=>x[0]).sort(),['stem','work']);
});
test('native acceleration callback stays outside structured clone and its result returns to the requesting worker',async()=>{
 let invocation=0,progressForwarded=0;
 const h=analyzerHarness({behavior(w,m){if(m.stage==='separation')w.emit({type:'native-deux',requestId:7,startSample:-66150});else if(m.type==='native-deux-progress'){progressForwarded++;assert.equal(m.requestId,7);}else if(m.type==='native-deux-result'){assert.equal(m.requestId,7);assert.equal(m.url,'https://app.test/result.bin');w.finish();}else if(m.stage)w.finish(m);}});
 await h.analyze('/song.wav',{analysisIdentity:key,nativePredict:async(start,signal,progress,remainingUseful)=>{invocation++;assert.equal(remainingUseful,-1);assert.equal(start,-66150);assert.equal(signal.aborted,false);progress({progress:.5,message:'Transformer'});progress({progress:.5,message:'Transformer'});return {url:'https://app.test/result.bin'};}});assert.equal(invocation,1);assert.equal(progressForwarded,1);assert.equal(h.workers[1].request.options.supportsNativeDeux,true);assert.equal('nativePredict' in h.workers[1].request.options,false);
});
test('analyzer forwards verified useful budget and rejects malformed worker metadata before native work',async()=>{
 for(const budget of [1,2880,-1,null,0,-2,2881,1.5,'2',NaN]){
  let calls=0;const h=analyzerHarness({behavior(w,m){if(m.stage==='separation')w.emit({type:'native-deux',requestId:7,startSample:-66150,remainingUseful:budget});else if(m.type==='native-deux-result')w.finish();else if(m.stage)w.finish(m);}});
  const run=h.analyze('/song.wav',{analysisIdentity:key,nativePredict:async(start,signal,progress,remainingUseful)=>{calls++;assert.equal(remainingUseful,budget);return {url:'https://app.test/result.bin'};}});
  if([-1,1,2880].includes(budget)){await run;assert.equal(calls,1);}else{await assert.rejects(run,/Invalid native studio request/);assert.equal(calls,0);}
 }
});
test('aborting native acceleration cancels its operation and retains all completed passages',async()=>{
 const controller=new AbortController();let nativeSignal;
 const h=analyzerHarness({behavior(w,m){if(m.stage==='separation')w.emit({type:'native-deux',requestId:1,startSample:0});else if(m.stage)w.finish(m);}});
 await assert.rejects(h.analyze('/song.wav',{analysisIdentity:key,nativeRuntimeProfile:'native-deux-test-v1',nativePredict:(start,signal)=>{nativeSignal=signal;setImmediate(()=>controller.abort());return new Promise(()=>{});}},()=>{},controller.signal),e=>e.name==='AbortError');assert.equal(nativeSignal.aborted,true);assert.deepEqual(h.discarded,[]);assert.deepEqual(h.stageStarts,['rhythm','separation']);
});
function gameHarness(){
 const records=new Map(),runs={encoder:0,loaded:0,graphs:[]},manifest={id:'game-large-test'};
 class Tensor{constructor(type,data,dims){Object.assign(this,{type,data,dims});}dispose(){}}
 const f=(...v)=>new Tensor('float32',Float32Array.from(v),[1,v.length]),mask=()=>new Tensor('bool',Uint8Array.of(1),[1,1]);
 const ort={Tensor,InferenceSession:{create:async(url,options)=>{assert.deepEqual(Array.from(options.executionProviders),['wasm']);runs.loaded++;const name=path.basename(new URL(url).pathname,'.onnx');return {release:async()=>{},run:async feed=>{
  runs.graphs.push(name);
  if(name==='encoder'){runs.encoder++;runs.waveform=feed.waveform.data;return {maskT:mask(),x_seg:f(1),x_est:f(1)};}
  if(name==='dur2bd'||name==='segmenter')return {boundaries:f(1)};
  if(name==='bd2dur')return {durations:f(.5),maskN:mask()};
  if(name==='estimator')return {scores:f(60),presence:mask()};throw Error(name);
 }}}}};
 const context=vm.createContext({URL,Float32Array,BigInt64Array,console,fetch:async()=>({json:async()=>manifest})});context.self=context;vm.runInContext(source('game.js'),context);
 const checkpoint={read:async key=>records.get(key)||null,write:async(key,value)=>records.set(key,structuredClone(value))};
 return {ort,records,runs,checkpoint,create:()=>context.LightForgeGAME.create({ort,baseUrl:'https://app.test/',checkpoint})};
}
test('GAME resumes completed passages with identical note boundaries and without rereading or reloading cached inference',async()=>{
 const h=gameHarness(),rate=44100,total=rate*25+1,reads=[];const read=async(first,count)=>{reads.push(first);return new Float32Array(count).fill(.1);};
 let game=await h.create();await assert.rejects(game.process(read,total,{onProgress:(p,info)=>{if(info.checkpointSaved&&info.passagesCompleted===1)throw Error('Interrupted');}}),/Interrupted/);await game.release();assert.equal(h.runs.encoder,1);assert.equal(h.records.size,1);
 game=await h.create();const progress=[],result=await game.process(read,total,{onProgress:(p,info)=>progress.push(info)});await game.release();assert.equal(h.runs.encoder,3);assert.deepEqual(reads,[0,rate*10,rate*22]);assert.equal(progress.at(-1).restoredPassages,1);assert.equal(progress.at(-1).passagesCompleted,3);
 const before=h.runs.loaded;game=await h.create();const restored=await game.process(()=>{throw Error('Cached audio reread');},total);await game.release();assert.equal(h.runs.loaded,before,'Cached work loaded GAME model graphs');assert.deepEqual(restored,result);
 h.records.get('game-0-0').notes[0].midi=999;game=await h.create();await game.process(read,total);await game.release();assert.equal(h.runs.encoder,4,'Invalid checkpoint pitch was accepted');
});
function workerHarness({cached=null,brokenStems=false,nativeBytes=null,nativeBudget=undefined,quotaFailure=false,configureCapabilities=null}={}){
 const messages=[],invalidations=[],writes=[],received=[],progress=[],reservations=[];let created=0,aborted=0,released=0;
 const context=vm.createContext({console,URL,Float32Array,ArrayBuffer,DataView,performance,Map,Number,setTimeout,crypto:webcrypto,navigator:{hardwareConcurrency:2},importScripts(){},ort:{env:{wasm:{}}},LightForgeAnalysisStore:{open:async()=>({read:async()=>cached,write:async(name,value)=>writes.push([name,value]),invalidate:async prefixes=>invalidations.push(Array.from(prefixes)),reserve:async plan=>{reservations.push(plan);if(quotaFailure)throw Error('Free at least 500 MB of device storage, then resume this song.');}})},LightForgeStemCache:{prune:async()=>{},files:async()=>{if(brokenStems)throw Error('Missing stems');},fullVoice:async()=>{},create:async()=>{created++;return {append:async chunk=>received.push(chunk),finish:async()=>({key:'rebuilt'}),abort:async()=>{aborted++;}};}},LightForgeWavReader:class{constructor(){this.samples=44100;this.duration=1;}async open(){}async stereo44100(){throw Error('Unexpected source read');}},fetch:async url=>{
  if(String(url).endsWith('features.json'))return {json:async()=>({})};if(String(url).endsWith('model-manifest.json'))return {json:async()=>({precision:{},balanced:{}})};
  return {ok:true,arrayBuffer:async()=>nativeBytes};
 },LightForgeMdxSeparator:{constants:require('../web/analysis/separator-mdx.js').constants},LightForgeDeux:{create:async options=>({release:async()=>{released++;},process:async(read,total,onChunk,onProgress)=>{
  const result=options.nativePredict?await options.nativePredict(-66150,(p,message)=>progress.push([p,message]),nativeBudget):{vocals:new Float32Array(1),accompaniment:new Float32Array(1)};
  await onChunk({sampleRate:44100,startSample:0,...result});onProgress({progress:1,processedSeconds:1,message:'Done',passagesCompleted:1,passageCount:1,checkpointSaved:true});return {modelId:'same-model'};
 }})}});context.self=context;configureCapabilities?.(context);context.location={href:'https://app.test/analysis/worker.js'};
 context.postMessage=m=>{messages.push(m);if(m.type==='native-deux')setImmediate(async()=>{await context.onmessage({data:{type:'native-deux-progress',requestId:m.requestId,value:{progress:.5,message:'Block'}}});await context.onmessage({data:{type:'native-deux-result',requestId:m.requestId,url:'https://app.test/native.bin'}});});};
 vm.runInContext(source('worker.js'),context);
 return {messages,invalidations,writes,received,progress,reservations,storagePlan:context.separationStoragePlan,get created(){return created;},get aborted(){return aborted;},get released(){return released;},get wasmThreads(){return context.ort.env.wasm.numThreads;},run:(extra={})=>context.onmessage({data:{stage:'separation',audioUrl:'/song.wav',value:{duration:1},options:{workId:key,cacheKey:'test',supportsNativeDeux:nativeBytes!==null,...extra}}})};
}
test('worker capability getters fall back to one WASM thread without aborting recovery',async()=>{
 const hostile=[
  context=>{context.SharedArrayBuffer=SharedArrayBuffer;Object.defineProperty(context,'crossOriginIsolated',{configurable:true,get(){throw Error('hostile isolation getter');}});},
  context=>{context.SharedArrayBuffer=SharedArrayBuffer;context.crossOriginIsolated=true;Object.defineProperty(context,'navigator',{configurable:true,get(){throw Error('hostile navigator getter');}});},
  context=>{context.SharedArrayBuffer=SharedArrayBuffer;context.crossOriginIsolated=true;context.navigator={};Object.defineProperty(context.navigator,'hardwareConcurrency',{configurable:true,get(){throw Error('hostile core getter');}});},
  context=>{context.SharedArrayBuffer=SharedArrayBuffer;context.crossOriginIsolated=true;context.navigator=undefined;},
  context=>{context.SharedArrayBuffer=SharedArrayBuffer;context.crossOriginIsolated=true;context.navigator={hardwareConcurrency:Infinity};}
 ];
 for(const configureCapabilities of hostile){const h=workerHarness({configureCapabilities});await h.run();assert.equal(h.messages.at(-1).type,'result');assert.equal(h.wasmThreads,1);}
 const available=workerHarness({configureCapabilities:context=>{context.SharedArrayBuffer=SharedArrayBuffer;context.crossOriginIsolated=true;context.navigator={hardwareConcurrency:8};}});await available.run();assert.equal(available.messages.at(-1).type,'result');assert.equal(available.wasmThreads,4);
});
test('worker restores completed separation without creating a model or replacing audition audio',async()=>{
 const h=workerHarness({cached:{separation:{modelId:'same-model'},stemCache:{key:'saved'}}});await h.run();assert.equal(h.created,0);assert.equal(h.invalidations.length,0);assert.equal(h.messages.at(-1).restored,true);assert.equal(h.messages.at(-1).value.duration,1);assert.equal(h.messages.at(-1).value.stemCache.key,'saved');
});
test('worker invalidates derived stages when committed stems are missing and keeps passage checkpoint storage available',async()=>{
 const h=workerHarness({cached:{separation:{modelId:'same-model'},stemCache:{key:'missing'}},brokenStems:true});await h.run();assert.deepEqual(h.invalidations,[['separation','voice','vocal-semantics','game','bass','recurrence']]);assert.equal(h.created,1);assert.equal(h.writes[0][0],'separation');assert.equal(h.messages.at(-1).value.stemCache.key,'rebuilt');assert.equal(h.released,1);assert.ok(h.messages.some(m=>m.type==='progress'&&m.value.checkpointSaved));
});
test('worker native transport preserves raw source floats and rejects truncated and non-finite output transactionally',async()=>{
 const bytes=new ArrayBuffer(573300*8),view=new DataView(bytes);view.setFloat32(0,1e-8,true);view.setFloat32(573300*4,-.25,true);const valid=workerHarness({nativeBytes:bytes});await valid.run();assert.equal(valid.received[0].vocals[0],Math.fround(1e-8));assert.equal(valid.received[0].accompaniment[0],-.25);assert.deepEqual(valid.progress,[[.5,'Block']]);assert.equal(valid.messages.at(-1).type,'result');
 for(const data of [new ArrayBuffer(8),bytes]){if(data===bytes)view.setFloat32(0,NaN,true);const broken=workerHarness({nativeBytes:data});await broken.run();assert.equal(broken.received.length,0);assert.equal(broken.aborted,1);assert.equal(broken.released,1);assert.equal(broken.messages.at(-1).type,'error');assert.match(broken.messages.at(-1).message,/incomplete|invalid samples/);assert.equal(broken.writes.length,0);}
});
test('worker transports useful passage metadata with conservative legacy default',async()=>{
 for(const nativeBudget of [undefined,-1,1,35]){
  const h=workerHarness({nativeBytes:new ArrayBuffer(573300*8),nativeBudget});await h.run();
  assert.equal(h.messages.find(message=>message.type==='native-deux').remainingUseful,nativeBudget===undefined?-1:nativeBudget);
  assert.equal(h.messages.at(-1).type,'result');
 }
});
test('native resources release after the worker consumes output and before the voice model starts',async()=>{
 const events=[];let fetched=false;
 const nativePredict=async()=>{events.push('native-result');return {url:'https://app.test/result.bin'};};
 nativePredict.release=async()=>{assert.equal(fetched,true,'Released before the worker consumed native output');events.push('release-start');await new Promise(r=>setImmediate(r));events.push('released');};
 const h=analyzerHarness({behavior(w,m){
  if(m.stage==='separation')w.emit({type:'native-deux',requestId:1,startSample:0});
  else if(m.type==='native-deux-result'){assert.deepEqual(events,['native-result']);setImmediate(()=>{fetched=true;events.push('worker-consumed');w.finish();});}
  else if(m.stage){if(m.stage==='voice'){assert.equal(events.at(-1),'released');events.push('voice-start');}w.finish(m);}
 }});
 await h.analyze('/song.wav',{analysisIdentity:key,nativePredict});assert.deepEqual(events,['native-result','worker-consumed','release-start','released','voice-start']);
});
test('restored separation still releases idle native resources before voice analysis',async()=>{
 const events=[],nativePredict=async()=>{throw Error('Cached separation requested inference');};nativePredict.release=async()=>events.push('released');
 const h=analyzerHarness({behavior(w,m){if(m.stage==='separation')w.emit({type:'result',restored:true,value:m.value});else if(m.stage){if(m.stage==='voice'){assert.deepEqual(events,['released']);events.push('voice-start');}w.finish(m);}}});
 await h.analyze('/song.wav',{analysisIdentity:key,nativePredict});assert.deepEqual(events,['released','voice-start']);
});
test('native cancellation precedes best-effort release and retains the original interruption error',async()=>{
 const events=[],controller=new AbortController();
 const nativePredict=(start,signal)=>{signal.addEventListener('abort',()=>events.push('cancelled'));setImmediate(()=>controller.abort());return new Promise(()=>{});};
 nativePredict.release=async()=>{events.push('release-attempt');throw Error('Native model still stopping');};
 const h=analyzerHarness({behavior(w,m){if(m.stage==='separation')w.emit({type:'native-deux',requestId:1,startSample:0});else if(m.stage)w.finish(m);}});
 await assert.rejects(h.analyze('/song.wav',{analysisIdentity:key,nativeRuntimeProfile:'native-deux-test-v1',nativePredict},()=>{},controller.signal),e=>e.name==='AbortError');assert.deepEqual(events,['cancelled','release-attempt']);assert.deepEqual(h.stageStarts,['rhythm','separation']);assert.deepEqual(h.discarded,[]);
});
test('native release failure blocks the next model heap after successful separation',async()=>{
 const nativePredict=async()=>{throw Error('Unexpected inference');};nativePredict.release=async()=>{throw Error('Native resources could not close');};
 const h=analyzerHarness();await assert.rejects(h.analyze('/song.wav',{analysisIdentity:key,nativeRuntimeProfile:'native-deux-test-v1',nativePredict}),/Native resources could not close/);assert.deepEqual(h.stageStarts,['rhythm','separation']);assert.deepEqual(h.discarded,[]);
});
test('storage admission includes remaining passages and final stems while crediting valid completed work on retry',async()=>{
 const {store,disk}=loadStore(),work=await store.open(key),counts=[4096,4096],perPassage=4096*8+4100,stemBytes=10000,headroom=64*1024*1024;
 const passages=[0,1,2].map(i=>({name:'deux-'+i,counts}));
 disk.control.quota=stemBytes+headroom+perPassage*2;disk.control.usage=0;
 await assert.rejects(work.reserve({passages,stemBytes}),/Free at least 1 MB.*resume.*Completed passages stay saved/);
 await work.writeFloats('deux-0',[new Float32Array(4096),new Float32Array(4096)]);
 const resumed=await work.reserve({passages,stemBytes});assert.equal(resumed.creditedPassages,1);assert.equal(resumed.requiredBytes,stemBytes+headroom+perPassage*2);
 await work.writeFloats('deux-1',[new Float32Array(4096),new Float32Array(4096)]);
 disk.control.quota=stemBytes+headroom+perPassage;const advanced=await work.reserve({passages,stemBytes});assert.equal(advanced.creditedPassages,2);
 const saved=await disk.file('lightforge-analysis-v1',key,'deux-1.bin');saved.data[saved.data.length-1]^=1;
 await assert.rejects(work.reserve({passages,stemBytes}),/Free at least 1 MB/);assert.notEqual(await work.readFloats('deux-0'),null,'Admission destroyed completed work');
});
test('storage admission skips redundant checkpoint validation when quota already covers worst-case work',async()=>{
 const {store,disk}=loadStore(),work=await store.open(key);let reads=0;
 const parent=await disk.directory.getDirectoryHandle('lightforge-analysis-v1'),directory=await parent.getDirectoryHandle(key),original=directory.getFileHandle.bind(directory);
 directory.getFileHandle=async(...args)=>{if(args[0].endsWith('.bin'))reads++;return original(...args);};
 const result=await work.reserve({passages:[{name:'deux-0',counts:[573300,573300]}],stemBytes:44100*8});assert.equal(result.checked,true);assert.equal(reads,0);
 await assert.rejects(work.reserve({passages:[{name:'deux-0',counts:[2]},{name:'deux-0',counts:[2]}]}),/Invalid analysis storage plan/);
});
test('worker reserves passage storage before opening model output writers and skips reservation for committed separation',async()=>{
 const full=workerHarness({quotaFailure:true});await full.run();assert.equal(full.reservations.length,1);assert.equal(full.created,0);assert.equal(full.received.length,0);assert.equal(full.messages.at(-1).type,'error');assert.match(full.messages.at(-1).message,/Free at least 500 MB/);
 const restored=workerHarness({cached:{separation:{modelId:'same-model'},stemCache:{key:'saved'}},quotaFailure:true});await restored.run();assert.equal(restored.reservations.length,0);assert.equal(restored.messages.at(-1).restored,true);
 for(const quality of ['precision','balanced'])for(const total of [44100,441000,441001,44100*25+1,44100*241+1]){
  const plan=full.storagePlan(total,quality),constants=require('../web/analysis/separator-mdx.js').constants,core=quality==='precision'?441000:constants.CORE,stride=quality==='precision'?220500:constants.STRIDE;
  assert.equal(plan.passages.length,1+Math.ceil(Math.max(0,total-core)/stride));assert.equal(plan.stemBytes,132+Math.ceil(total/2)*8+total*4);
  const count=quality==='precision'?573300:constants.INPUT_LENGTH;assert.ok(plan.passages.every(p=>p.counts.length===(quality==='precision'?2:1)&&p.counts.every(n=>n===count)));
 }
});

test('cached bass provenance migrates accompaniment mixtures without rereading stems',async()=>{
 const cached={duration:8,analysisVersion:7,beats:[0,.5,1,1.5],downbeats:[0],sections:[{start:0,end:8,energy:.5,label:'Groove'}],phrases:[],bassNotes:[{start:1.1,end:2.2,confidence:.8,strength:.7,midi:40}],bassAnalysis:{source:'separated-accompaniment',sourceSeparated:true,phrases:[{start:1.1,end:2.2,confidence:.8,strength:.7}]},vocals:{phrases:[],notes:[],accents:[]},roleAnalysis:{version:4,bassSource:'Low-register harmonics in separated accompaniment',sourceSeparated:true},warnings:[]};
 const messages=[],writes=[],context=vm.createContext({console,URL,Float32Array,ArrayBuffer,DataView,performance,Map,Number,setTimeout,crypto:webcrypto,navigator:{hardwareConcurrency:2},importScripts(){},ort:{env:{wasm:{}}},LightForgeSemanticTimeline:require('../web/analysis/semantic-timeline.js'),LightForgeMusicSalience:require('../web/analysis/salience.js'),LightForgeStemRouting:require('../web/analysis/stem-routing.js'),LightForgeAnalysisStore:{open:async()=>({read:async()=>structuredClone(cached),write:async(name,value)=>writes.push([name,structuredClone(value)]),invalidate:async()=>{},reserve:async()=>{}})},fetch:async()=>({json:async()=>({precision:{},balanced:{},frontend:{}})}),postMessage:m=>messages.push(m)});
 context.self=context;context.location={href:'https://app.test/analysis/worker.js'};vm.runInContext(source('worker.js'),context);
 await context.onmessage({data:{stage:'bass',audioUrl:'/song.wav',value:{},options:{workId:key,projectId:'song'}}});
 const result=messages.at(-1);assert.equal(result.type,'result');assert.equal(result.restored,true);assert.equal(result.value.analysisVersion,8);assert.equal(result.value.bassAnalysis.source,'accompaniment-mixture-estimate');assert.equal(result.value.bassAnalysis.sourceSeparated,false);assert.equal(result.value.bassAnalysis.instrumentSeparated,false);assert.equal(result.value.bassNotes[0].sourceSeparated,false);assert.equal(result.value.roleAnalysis.version,5);assert.equal(result.value.roleAnalysis.bassInstrumentSeparated,false);assert.equal(result.value.semanticTimeline.schemaVersion,2);assert.equal(result.value.semanticTimeline.summary.hasSeparatedBass,false);assert.equal(result.value.semanticTimeline.summary.hasSeparatedAccompaniment,true);assert.equal(result.value.musicSalience.schemaVersion,1);assert.equal(require('../web/analysis/salience.js').validate(result.value.musicSalience,result.value.semanticTimeline).valid,true);assert.equal(writes[0][1].musicSalience.schemaVersion,1);assert.equal(writes.length,1);
});

test('analyzer acquires one heavy-job lease and releases it after success, failure, or optional-lock fallback',async()=>{
 const calls=[];
 const successful=analyzerHarness();successful.context.LightForgeAnalysisScheduler={acquire:async request=>{calls.push({kind:'acquire',request});return {diagnostics:()=>({schemaVersion:1,resourceClass:'analysis-heavy',capacity:1,crossContextMode:'single-context',waitMs:0,admissionTicket:1}),release:async()=>{calls.push({kind:'release'});return true;}};}};
 const result=await successful.analyze('/song.wav',{analysisIdentity:key});assert.equal(calls[0].request.key.length,64);assert.equal(calls[0].request.signal,undefined);assert.deepEqual({...result.engine.scheduler},{schemaVersion:1,resourceClass:'analysis-heavy',capacity:1,crossContextMode:'single-context',waitMs:0,admissionTicket:1});assert.equal(calls.filter(call=>call.kind==='release').length,1);
 const failing=analyzerHarness({behavior(worker,message){if(message.stage==='rhythm')worker.emit({type:'error',message:'scheduled model failure'});}}),failureCalls=[];failing.context.LightForgeAnalysisScheduler={acquire:async()=>({diagnostics:()=>({schemaVersion:1,resourceClass:'analysis-heavy',capacity:1,crossContextMode:'web-locks',waitMs:3,admissionTicket:2}),release:async()=>{failureCalls.push('released');return true;}})};
 await assert.rejects(failing.analyze('/song.wav',{analysisIdentity:key}),/scheduled model failure/);assert.deepEqual(failureCalls,['released']);
 const fallback=analyzerHarness(),logs=[];fallback.context.LightForgeDiagnostics={log:(...entry)=>logs.push(entry),progress:()=>{}};fallback.context.LightForgeAnalysisScheduler={acquire:async()=>{throw Error('optional lock unavailable');}};
 const recovered=await fallback.analyze('/song.wav',{analysisIdentity:key});assert.equal(recovered.engine.scheduler,undefined);assert.deepEqual(fallback.stageStarts,['rhythm','separation','voice','bass']);assert.ok(logs.some(entry=>entry[1]==='analysis-scheduler'));
});

test('Studio scopes inference to the audio and implementation while projects and rhythm controls keep independent results',async()=>{
 async function run(override={},setup={}){
  const h=analyzerHarness(setup);
  vm.runInContext(source('work-store.js'),h.context);
  const options={analysisIdentity:key,studioPcmSha256:'1'.repeat(64),projectId:'one',analysisQuality:'precision',...override};
  const music=await h.analyze('/song.wav',options);
  const request=h.workers[0].request.options;
  assert.equal(Object.hasOwn(request,'studioPcmSha256'),false);
  assert.equal(Object.hasOwn(request,'studioRhythmSha256'),false);
  assert.equal(music.engine.cacheIdentity.workId,request.workId);
  assert.equal(h.workers.every(w=>w.request.options.studioWorkId===request.studioWorkId),true);
  return request;
 }
 const a=await run(),b=await run({projectId:'two',analysisIdentity:'2'.repeat(64),sensitivity:.65,bpmOverride:140});
 assert.match(a.studioWorkId,/^[a-f0-9]{64}$/);
 assert.match(a.studioRhythmId,/^[a-f0-9]{64}$/);
 assert.notEqual(a.studioWorkId,a.studioRhythmId);
 assert.equal(a.studioWorkId,b.studioWorkId);assert.equal(a.studioRhythmId,b.studioRhythmId);
 assert.equal(a.cacheKey,b.cacheKey);assert.notEqual(a.workId,b.workId);
 const different=await run({studioPcmSha256:'3'.repeat(64)});
 assert.notEqual(a.studioWorkId,different.studioWorkId);assert.notEqual(a.studioRhythmId,different.studioRhythmId);
 const android=await run({analysisUrl:'/analysis.wav',studioRhythmSha256:'4'.repeat(64)});
 assert.equal(android.studioWorkId,a.studioWorkId);
 assert.notEqual(android.studioRhythmId,a.studioRhythmId);
 assert.notEqual(android.studioRhythmId,(await run({analysisUrl:'/analysis.wav',studioRhythmSha256:'5'.repeat(64)})).studioRhythmId);
 assert.equal((await run({analysisUrl:'/analysis.wav'})).studioRhythmId,null);
 for(const options of [{analysisQuality:'balanced'},{analysisIdentity:null},{studioPcmSha256:null},{studioPcmSha256:'invalid'},
    {analysisRefreshEpoch:'47e111a1-b82b-4229-b337-c9abb2ad69bc'}]){
  const bypass=await run({...options,studioWorkId:a.studioWorkId,studioRhythmId:a.studioRhythmId});
  assert.equal(bypass.studioWorkId,null);assert.equal(bypass.studioRhythmId,null);
  assert.notEqual(bypass.cacheKey,a.cacheKey);
 }
 assert.equal((await run({},{failImplementationManifest:true})).studioWorkId,null);
 assert.notEqual(a.studioWorkId,(await run({},{implementationTag:'changed'})).studioWorkId);
 const native=await run({nativePredict:async()=>{},nativeRuntimeProfile:'native-deux-1'});
 assert.notEqual(a.studioWorkId,native.studioWorkId);
 assert.notEqual(native.studioWorkId,(await run({nativePredict:async()=>{},nativeRuntimeProfile:'native-deux-2'})).studioWorkId);
 assert.equal(a.studioWindowId,null);
 assert.match(native.studioWindowId,/^[a-f0-9]{64}$/);
 const opts={nativePredict:async()=>{},nativeRuntimeProfile:'native-deux-1',studioWindowId:native.studioWindowId};
 assert.equal((await run({...opts,studioPcmSha256:'3'.repeat(64)})).studioWindowId,native.studioWindowId);
 assert.notEqual((await run({...opts,nativeRuntimeProfile:'native-deux-2'})).studioWindowId,native.studioWindowId);
 assert.notEqual((await run(opts,{implementationTag:'changed'})).studioWindowId,native.studioWindowId);
 for(const override of [{analysisRefreshEpoch:'47e111a1-b82b-4229-b337-c9abb2ad69bc'},{analysisQuality:'balanced'},{studioPcmSha256:null},{analysisIdentity:null},{nativePredict:undefined}]){
  assert.equal((await run({...opts,...override})).studioWindowId,null);
 }
 assert.equal((await run(opts,{failImplementationManifest:true})).studioWindowId,null);
});

test('shared Studio restores only checksummed stems with the correct opaque source and cache key',async()=>{
 const studioWorkId='1'.repeat(64),options={studioWorkId,projectId:'private-project'};
 const stemCache={key:'test',version:2,sourceId:studioWorkId};
 for(const [meta,match] of [[stemCache,true],[{...stemCache,version:1},false],[{...stemCache,key:'wrong'},false],[{...stemCache,sourceId:options.projectId},false]]){
  const opened=[],h=workerHarness({cached:{stemCache:meta,separation:{}},configureCapabilities:ctx=>{
   const open=ctx.LightForgeAnalysisStore.open;
   ctx.LightForgeAnalysisStore.open=async(id,info)=>{opened.push([id,info.sourceId]);return open(id,info);};
  }});
  await h.run(options);
  assert.deepEqual(opened,[[studioWorkId,studioWorkId]]);
  assert.equal(h.messages.at(-1).type,'result');
  assert.equal(h.messages.at(-1).restored,match);
  assert.equal(h.created,match?0:1);
 }
});

// Run the replacement voice worker with real OPFS records and WAV integrity
// checks. Supply a mock GAME runtime to exercise inference on a non-silent stem.
async function lateVoiceFailure({balanced=false,epoch=null,damage,controller,game}={}){
 const {disk,store,stems}=loadStore(),events=[],progress=[],samples=44101;
 const vocals=new Float32Array(samples);
 if(game)for(let i=0;i<samples;i++)vocals[i]=.25*Math.sin(2*Math.PI*261.63*i/44100);
 const manifest=require('../web/analysis/models/'+(balanced?'separator-mdx-model.json':'deux/manifest.json'));
 const config=require('../web/analysis/models/features.json');
 const separatorProfile=balanced?'native-mdx-test':'native-deux-test';
 const separator=async()=>assert.fail('second native separation request');
 separator.release=async()=>events.push('separator released');
 const nativeGame=async()=>assert.fail('native singing was already fenced');
 nativeGame.release=async()=>events.push('singing released');
 let donor,record;
 async function run(worker,message){
  const {stage,options:o,value}=message;
  if(stage==='separation'&&o.supportsNativeGame){
   const sourceId=o.studioWorkId||o.projectId;
   donor=await store.open(o.studioWorkId||o.workId,{sourceId});
   const writer=await stems.create(o.cacheKey,samples,config,sourceId);
   await writer.append({sampleRate:44100,startSample:0,vocals,accompaniment:new Float32Array(samples)});
   const separation={modelId:manifest.id,modelSha256:manifest.sha256||manifest.checkpointSHA256,sampleRate:44100,
    chunks:1,sourceSeparated:true,runtime:'onnxruntime-android-cpu',nativeModelPasses:2};
   record={separation,stemCache:await writer.finish()};
   await donor.write('separation',record);
   return worker.emit({type:'result',value:{...value,...record},seconds:12});
  }
  if(stage==='voice'&&o.supportsNativeGame){
   await donor.invalidate(['voice','game','bass','vocal-semantics','recurrence']);
   worker.emit({type:'progress',value:{progress:.96}});
   return worker.emit({type:'error',code:'native-game-fallback'});
  }
  if(stage==='voice'&&o.voiceRetrySource){
   events.push('retry');
   const {context}=loadStore(disk);
   Object.assign(context,{URL,performance,location:{href:'https://app.test/analysis/worker.js'},importScripts(){},
    fetch:async path=>({json:async()=>JSON.parse(source(String(path).replace('https://app.test/analysis/','')))}),
    LightForgeVocals:{analyze:async()=>({classifier:[],model:{id:'test'}})},
    LightForgeVocalDetail:{Extractor:class{push(){}finish(){return {phrases:game?[{kind:'singing',start:0,end:1,confidence:.9}]:[],envelope:[.8],accents:[],pitchContour:{midi:[]}};}}},
    ort:{env:{wasm:{}},...game?.ort},postMessage:data=>worker.emit(structuredClone(data))});
   for(const name of ['wav-reader.js','game.js','worker.js'])vm.runInContext(source(name),context);
   return context.onmessage({data:message});
  }
  worker.finish();
 }
 const h=analyzerHarness({behavior:(worker,m)=>run(worker,m).catch(error=>worker.emit({type:'error',message:error.stack}))});
 h.context.LightForgeAnalysisStore=store;
 const options={analysisIdentity:key,studioPcmSha256:other,projectId:'song',analysisQuality:balanced?'balanced':'precision',
  nativeGame,[balanced?'nativeMdx':'nativePredict']:separator,nativeRuntimeProfile:separatorProfile+'+native-game-test',
  analysisRefreshEpoch:epoch,recurrenceAnalysis:true,voiceRetrySource:{workId:'forged'},
  onNativeFallback:async()=>{events.push('persist');await damage?.({record,donor,disk});return true;}};
 const music=await h.analyze('/song.wav',options,p=>progress.push(p),controller?.signal);
 return {h,music,record,events,progress,separatorProfile,store,vocals};
}
test('late native singing fallback reuses verified separation with a distinct retry namespace in Studio and Balanced',async()=>{
 for(const mode of [{},{balanced:true},{epoch:'47e111a1-b82b-4229-b337-c9abb2ad69bc'}]){
  const {h,music,record,events,progress,separatorProfile}=await lateVoiceFailure(mode);
  assert.deepEqual(h.stageStarts,['rhythm','separation','voice','voice','bass','recurrence']);
  assert.deepEqual(events,['separator released','singing released','persist','retry']);
  assert.equal(h.maxActive,1);
  const original=h.workers[1].request.options,retry=h.workers[3].request.options;
  assert.equal(original.voiceRetrySource,undefined);
  assert.equal(retry.voiceRetrySource.workId,original.studioWorkId||original.workId);
  assert.equal(retry.voiceRetrySource.sourceId,original.studioWorkId||'song');
  assert.notEqual(retry.workId,original.workId);
  assert.notEqual(retry.workId,music.engine.cacheIdentity.workId);
  for(const worker of h.workers.slice(3)){
   const o=worker.request.options;
   assert.equal(o.workId,retry.workId);
   assert.ok(!o.supportsNativeGame&&!o.supportsNativeDeux&&!o.supportsNativeMdx&&!o.studioWorkId);
  }
  assert.ok(progress.some(p=>p.detail?.includes('Reusing 1 separated passage')));
  assert.ok(progress.some(p=>p.detail?.includes('Vocal retry')&&p.progress>.96&&p.progress<.985));
  assert.ok(progress.every((p,i)=>!i||progress[i-1].progress<=p.progress));
  assert.equal(music.engine.stages.separation.seconds,12);
  assert.equal(music.engine.nativeFallback.reusedSeparation,true);
  assert.equal(music.engine.nativeFallback.voiceExecution,'wasm-v1');
  assert.equal(music.engine.cacheIdentity.execution,mode.balanced?'native-mdx-v1':'native-deux-v1');
  assert.equal(music.engine.cacheIdentity.nativeRuntimeProfile,separatorProfile);
  assert.equal(music.engine.cacheIdentity.refreshEpoch,mode.epoch||null);
  assert.deepEqual(music.stemCache,structuredClone(record.stemCache));
  assert.equal(music.vocals.transcription.runtime,undefined);
 }
});
test('non-silent vocal retry runs all WASM graphs on the separated stem and saves its notes without separating twice',async()=>{
 const game=gameHarness(),{h,music,store,vocals}=await lateVoiceFailure({game});
 assert.deepEqual(h.stageStarts,['rhythm','separation','voice','voice','bass','recurrence']);
 assert.equal(game.runs.loaded,5);
 assert.deepEqual(game.runs.graphs,['encoder','dur2bd',...Array(8).fill('segmenter'),'bd2dur','estimator']);
 assert.deepEqual(game.runs.waveform,vocals);
 const {workId,projectId}=h.workers[3].request.options;
 const retry=await store.open(workId,{sourceId:projectId});
 const passage=await retry.read('game-0-0'),saved=await retry.read('voice');
 assert.deepEqual(structuredClone(passage.notes),[{start:0,end:.5,midi:60}]);
 assert.equal(passage.execution,undefined);
 assert.deepEqual(structuredClone(saved.vocals),music.vocals);
 assert.deepEqual(music.vocals.notes.map(({start,end,midi})=>({start,end,midi})),[{start:0,end:.5,midi:60}]);
 assert.equal(music.vocals.transcription.runtime,undefined);
});
test('damaged, replaced or fenced separation falls back once without using old native work',async()=>{
 for(const damage of [
  async({disk,record})=>{(await disk.file('lightforge-stems-v1',record.stemCache.key,'voice-full.wav')).data[50]^=1;},
  async({donor})=>donor.invalidate(['separation']),
  async({donor,record})=>donor.write('separation',{...record,stemCache:{...record.stemCache,createdAt:0}})
 ]){
  const {h,music,events}=await lateVoiceFailure({damage});
  assert.deepEqual(h.stageStarts,['rhythm','separation','voice','voice','rhythm','separation','voice','bass','recurrence']);
  assert.equal(events.filter(s=>s==='persist').length,1);
  assert.equal(music.engine.cacheIdentity.execution,'wasm-v1');
  assert.equal(music.engine.nativeFallback.reusedSeparation,undefined);
 }
});
test('cancellation during singing fallback persistence prevents opening another worker',async()=>{
 const controller=new AbortController();
 await assert.rejects(lateVoiceFailure({controller,damage:()=>controller.abort()}),error=>error.name==='AbortError');
});

async function repairStudio({edit=()=>{},corruptVoice=false,afterCommit,interrupt=false,native=true}={}){
 const {disk,store,stems}=loadStore(),work=await store.open(key,{sourceId:key});
 const cacheKey='stem-aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',options={workId:other,studioWorkId:key,cacheKey,supportsNativeDeux:native,supportsNativeGame:native};
 const config=require('../web/analysis/models/features.json'),samples=44101;
 const model={modelId:'deux',modelSha256:other,runtime:native?'onnxruntime-android-cpu':'onnxruntime-web-wasm'};
 const chunk={sampleRate:44100,startSample:0,vocals:new Float32Array(samples).fill(.25),accompaniment:new Float32Array(samples).fill(-.125)};
 const original=await stems.create(cacheKey,samples,config,key);await original.append(chunk);
 const meta=await original.finish();meta.createdAt=1;
 const saved={separation:{...model},stemCache:meta},notes=[{start:.1,end:.8,midi:60}];
 const voice={studioRevision:webcrypto.randomUUID(),vocals:{model:{id:'classifier'},warnings:[],phrases:[],accents:[],notes,transcription:{model:'game',notes}}};
 if(native)voice.vocals.transcription.runtime='onnxruntime-android-cpu';
 edit(saved,voice);
 await work.write('separation',saved);await work.write('voice',voice);
 for(const name of ['voice-classifier','game-0-0','bass','vocal-semantics','recurrence'])await work.write(name,{old:true});
 if(corruptVoice)(await disk.file('lightforge-analysis-v1',key,'voice.json')).data[10]^=1;
 await stems.discard(cacheKey); // Evict only the audition audio, retaining analysis checkpoints.
 let worker;
 const h=workerHarness({configureCapabilities(ctx){
  worker=ctx;vm.runInContext(source('game.js'),ctx);
  ctx.LightForgeAnalysisStore=store;ctx.LightForgeStemCache=stems;
  ctx.LightForgeWavReader=class{constructor(){this.samples=samples;this.duration=samples/44100;}async open(){}};
  ctx.fetch=async url=>({json:async()=>String(url).endsWith('features.json')?config:{precision:{}}});
  ctx.LightForgeDeux.create=async()=>({async release(){},async process(read,total,append){
   await append(chunk);
   if(interrupt)throw new DOMException('Cancelled','AbortError');
   return model;
  }});
  if(afterCommit){
   const fullVoice=stems.fullVoice;
   stems.fullVoice=async meta=>{
    assert.ok(await work.read('separation'));assert.equal(await work.read('voice'),null);
    await afterCommit({work,disk,cacheKey});
    return fullVoice(meta);
   };
  }
 }});
 await h.run(options);
 const result=h.messages.at(-1);
 return {result,voice,work,async restore(){
  await worker.onmessage({data:{stage:'voice',options,value:{...result.value,bpm:147}}});
  return h.messages.at(-1);
 }};
}
for(const native of [true,false])test('Studio repairs evicted stems and restores the verified '+(native?'Android':'WASM')+' voice under a new revision',async()=>{
 const {work,result,voice,restore}=await repairStudio({native});
 assert.equal(result.type,'result');assert.equal(result.value.stemCache.fullSamples,44101);
 const saved=await work.read('voice');assert.ok(saved?.studioRevision);assert.notEqual(saved.studioRevision,voice.studioRevision);
 assert.deepEqual(structuredClone(saved.vocals),voice.vocals);
 for(const name of ['voice-classifier','game-0-0','bass','vocal-semantics','recurrence'])assert.equal(await work.read(name),null);
 const hit=await restore();assert.equal(hit.restored,true);assert.equal(hit.value.bpm,147);
 assert.equal(hit.value.studioRevision,saved.studioRevision);assert.deepEqual(structuredClone(hit.value.vocals),voice.vocals);
});
test('Studio never carries voice through changed inputs, model, execution, corrupt notes or a corrupt checkpoint',async()=>{
 const edits=[
  saved=>saved.stemCache.version=1,saved=>saved.stemCache.key='wrong',saved=>saved.stemCache.sourceId=other,
  saved=>saved.stemCache.samples--,saved=>saved.stemCache.fullSamples--,saved=>saved.stemCache.duration-=1/44100,
  saved=>saved.stemCache.sampleRate=44100,saved=>saved.separation.modelSha256=key,
  saved=>saved.separation.runtime='onnxruntime-web-wasm',(_,v)=>delete v.vocals.transcription.runtime,
  (_,v)=>delete v.studioRevision,(_,v)=>v.vocals.transcription.notes=[{start:0,end:.4,midi:128}],
  (_,v)=>v.vocals.notes=[{start:0,end:2,midi:60}],saved=>delete saved.stemCache.files['voice-full.wav'],
  saved=>saved.stemCache.files['vocals.wav'].bytes++,
  ...['accompaniment.wav','vocals.wav','voice-full.wav'].map(name=>saved=>saved.stemCache.files[name].sha256=key)
 ];
 for(const scenario of [...edits.map(edit=>({edit})),{corruptVoice:true}]){
  const {work,result}=await repairStudio(scenario);
  assert.equal(result.type,'result');assert.ok(await work.read('separation'));
  assert.equal(await work.read('voice'),null,String(scenario.edit||'corrupt checkpoint'));
 }
});
test('interruption, a damaged replacement WAV or an intervening voice fence blocks Studio repair',async()=>{
 const aborted=await repairStudio({interrupt:true});
 assert.equal(aborted.result.type,'error');assert.equal(await aborted.work.read('separation'),null);assert.equal(await aborted.work.read('voice'),null);
 const damaged=await repairStudio({afterCommit:async({disk,cacheKey})=>{
  (await disk.file('lightforge-stems-v1',cacheKey,'accompaniment.wav')).data[99]^=1;
 }});
 assert.match(damaged.result.message,/integrity/);assert.equal(await damaged.work.read('voice'),null);
 const fenced=await repairStudio({afterCommit:({work})=>work.invalidate(['voice'])});
 assert.equal(fenced.result.code,'analysis-cache-stale');assert.equal(await fenced.work.read('voice'),null);
});

test('Studio uses eight WASM threads only with positive desktop capacity and isolation signals',async()=>{
 const desktop={hardwareConcurrency:9,userAgentData:{mobile:false},deviceMemory:8};
 for(const [navigator,isolated,expected] of [[desktop,true,8],[desktop,false,1],[{...desktop,hardwareConcurrency:8},true,4],
   [{...desktop,deviceMemory:4},true,4],[{...desktop,userAgentData:{mobile:true}},true,4],[{...desktop,userAgentData:undefined},true,4],
   [{...desktop,get deviceMemory(){throw Error('withheld');}},true,4]]){
  const h=workerHarness({configureCapabilities:context=>{context.SharedArrayBuffer=SharedArrayBuffer;context.crossOriginIsolated=isolated;context.navigator=navigator;}});
  await h.run();assert.equal(h.wasmThreads,expected);
 }
});

test('Android refreshes the live CPU budget per heavy stage and ignores saved thread settings',async()=>{
 const h=analyzerHarness(),sequence=[8,4,8];
 await h.analyze('/song.wav',{analysisIdentity:key,androidThreads:7,readStudioThreads(){return sequence.shift();}});
 assert.deepEqual(h.workers.map(w=>w.request.options.androidThreads),[8,4,8,0]);
 for(const w of h.workers)assert.equal(Object.hasOwn(w.request.options,'readStudioThreads'),false);
 const imported=analyzerHarness();
 await imported.analyze('/song.wav',{analysisIdentity:key,androidThreads:8,readStudioThreads:'8'});
 assert.ok(imported.workers.every(w=>w.request.options.androidThreads===undefined));
 const unavailable=analyzerHarness();
 await unavailable.analyze('/song.wav',{analysisIdentity:key,readStudioThreads(){throw Error('Service retired');}});
 assert.ok(unavailable.workers.every(w=>w.request.options.androidThreads===0));
});

test('Android uses eight threads for admitted Studio fallback only in an isolated WebView',async()=>{
 for(const [budget,isolated,expected] of [[8,true,8],[8,false,1],[4,true,4],[6,true,4],[7,true,4],[0,true,4],[1,true,1],['8',true,4]]){
  const h=workerHarness({configureCapabilities:c=>{
   c.SharedArrayBuffer=SharedArrayBuffer;c.crossOriginIsolated=isolated;
   c.navigator={hardwareConcurrency:8,userAgentData:{mobile:true},deviceMemory:8};
  }});
  await h.run({androidThreads:budget});
  assert.equal(h.wasmThreads,expected);assert.equal(h.messages.at(-1).type,'result');
 }
});

test('one voice pool covers the entire song only with checked GAME window lengths',()=>{
 const c=vm.createContext({importScripts(){}});c.self=c;vm.runInContext(source('worker.js'),c);
 for(const seconds of [10,20,24,32,36,120,180])assert.equal(c.wideVoiceWindows(seconds*44100),true);
 for(const samples of [undefined,0,NaN,10*44100+1,180*44100-1,...[2,6,8,12,14,16,26,64].map(n=>n*44100)])
  assert.equal(c.wideVoiceWindows(samples),false);
});

function nativeWindows(seconds=64){
 const {createHash}=require('node:crypto'),disk=opfs(),self={};
 // Keep the million-sample Float32 scans in the same realm as their arrays.
 vm.compileFunction(source('work-store.js'),['self','navigator'])(self,{storage:disk.storage});
 const store=self.LightForgeAnalysisStore;
 const Reader=require('../web/analysis/wav-reader.js'),Deux=require('../web/analysis/separator-deux.js');
 const manifest=JSON.parse(source('models/deux/manifest.json'));
 const stride=220500,halo=66150,samples=573300,total=44100*seconds,scope='e'.repeat(64);
 const raw=new Uint8Array(total*4).fill(1);
 // Distinct, non-musical test bytes for every stride.
 for(let i=0;i*stride<total;i++)raw[i*stride*4]=i+3;
 async function run(id,{windowScope=scope,immutable=true,beforeDonor,failIndexWrite=false,stopAfter}={}){
  const checkpoint=await store.open(id,{sourceId:id});
  if(beforeDonor){
   const readLocal=checkpoint.readFloats;
   let lookAhead=true;
   checkpoint.readFloats=async name=>{
    if(!lookAhead)await beforeDonor();
    lookAhead=false;
    return readLocal(name);
   };
  }
  const reader=Object.assign(new Reader('/private.wav'),{samples:total,rate:44100,offset:0,channels:2,format:1,bits:16,align:4});
  reader.bytes=async(first,last)=>raw.buffer.slice(first,last+1);
  const requests=[],prefixes=[],calls=[],budgets=[],emitted=createHash('sha256');
  const read=reader.stereo44100.bind(reader);
  read.immutableSource=immutable;read.studioWindowId=windowScope;
  read.pcm16WindowProbe=(...args)=>{
   if(args[3]==='window')requests.push(args[1]);else prefixes.push(args[1]);
   return reader.pcm16WindowProbe(...args);
  };
  const nativePredict=async(start,report,remaining)=>{
   calls.push(start);budgets.push(remaining);
   // Every output sample depends on the entire input including both halos.
   const {pcm16}=await reader.pcm16WindowProbe(start,samples,1e-7,'window');
   const digest=createHash('sha256').update(pcm16).digest();
   return {vocals:new Float32Array(samples).fill(digest.readInt32LE(0)/2**31),
    accompaniment:new Float32Array(samples).fill(digest.readInt32LE(4)/2**31)};
  };
  const original=global.fetch;let separator;
  try{
   global.fetch=async()=>({json:async()=>manifest});
   separator=await Deux.create({ort:{},baseUrl:'https://models.invalid/',nativePredict,checkpoint});
   let position=0;
   const result=await separator.process(read,total,chunk=>{
    assert.equal(chunk.startSample,position);position+=chunk.vocals.length;
    emitted.update(chunk.vocals);emitted.update(chunk.accompaniment);
   },p=>{
    if(p.checkpointSaved&&p.passagesCompleted===stopAfter)throw new DOMException('Cancelled','AbortError');
    if(failIndexWrite&&p.progress===1&&p.checkpointSaved)disk.control.failWrite=true;
   });
   assert.equal(position,total);
   return {calls,budgets,requests,prefixes,checkpoint,result,output:emitted.digest('hex')};
  }finally{global.fetch=original;await separator?.release();}
 }
 return {run,raw,disk,store,scope,stride,halo,samples};
}

test('a one-bit Studio edit reruns only the affected complete native windows and matches a cold mix',async()=>{
 const {run,raw,stride,halo,samples}=nativeWindows();
 const original=await run(key);
 assert.equal(original.calls.length,12);
 assert.deepEqual(original.prefixes,[],'no duplicate prefix reads in indexed preflight');
 assert.deepEqual(original.requests,[samples,...Array(11).fill(stride)]);
 // Flip the low bit in the right channel of window zero's final halo sample.
 raw[(samples-halo)*4-2]^=1;
 const edited=await run(other);
 assert.deepEqual(edited.calls,[-halo,stride-halo,2*stride-halo]);
 assert.deepEqual(edited.budgets,[3,2,1]);
 assert.equal(edited.result.restoredPassages,9);
 assert.notEqual(edited.output,original.output);
 const cold=await run('c'.repeat(64),{windowScope:null});
 assert.equal(cold.calls.length,12);
 assert.equal(cold.output,edited.output);
 const resume=await run(other);
 assert.deepEqual(resume.requests,[]);assert.deepEqual(resume.calls,[]);assert.equal(resume.output,cold.output);
});

test('cross-revision Studio hints require pinned audio and reject different scopes or missing donors',async()=>{
 const {run,store,raw}=nativeWindows(3);
 await run(key);
 assert.equal((await run(other,{immutable:false})).calls.length,1);
 assert.equal((await run('c'.repeat(64),{windowScope:'f'.repeat(64)})).calls.length,1);
 await store.discard(key);
 const missing=await run('d'.repeat(64));
 assert.equal(missing.calls.length,1);
 raw[0]^=1;
 assert.equal((await run(key)).calls.length,1);
});

test('a cancelled Studio run publishes no partial index and can index earlier verified work on resume',async()=>{
 const {run,disk,raw,scope,stride,halo}=nativeWindows(21);
 await assert.rejects(run(key,{stopAfter:2}),{name:'AbortError'});
 await assert.rejects(disk.file('lightforge-analysis-v1',key,'deux-'+scope+'.json'),{name:'NotFoundError'});
 assert.deepEqual((await run(key)).calls,[2*stride-halo,3*stride-halo]);
 raw[raw.length-1]^=1;
 assert.deepEqual((await run(other)).calls,[2*stride-halo,3*stride-halo]);
});

test('cross-revision donors are reopened after look-ahead and checked against the indexed output and current fences',async()=>{
 for(const fault of ['replace','fence','corrupt','control','quota']){
  const {run,disk}=nativeWindows(2),first=await run(key,{failIndexWrite:fault==='quota'});
  const file=name=>disk.file('lightforge-analysis-v1',key,name);
  const original=await file('deux-0.bin'),size=original.data.length;
  if(fault==='control')(await file('cache-control.json')).data=Buffer.from('bad');
  const second=await run(other,{beforeDonor:async()=>{
   if(fault==='corrupt')original.data[size-1]^=1;
   if(fault==='replace')await first.checkpoint.writeFloats('deux-0',[new Float32Array(573300),new Float32Array(573300)]);
   if(fault==='fence')await first.checkpoint.invalidate(['deux']);
  }});
  if(fault==='control'){
   assert.equal((await file('cache-control.json')).data.toString(),'bad');
   assert.equal(original.data.length,size,'read-only donor lookup deleted another namespace');
  }
  assert.equal(second.calls.length,1,fault);
  assert.deepEqual(second.budgets,[1]);
  assert.equal(second.output,first.output);
 }
});

test('native Studio separates the stage identity from project, GAME, release and optional instrument evidence',async()=>{
 const manifest=JSON.parse(source('ASSET_MANIFEST.json')),profile='native-deux-test-v1';
 const url='https://appassets.androidplatform.net/project/one/audio.wav';
 const predictor=name=>Object.assign(async()=>{},{analysisCacheProfile:name});
 async function run({assets=manifest,release='first',audioUrl=url,...overrides}={}){
  const h=analyzerHarness({assetManifest:assets});
  vm.runInContext(source('work-store.js'),h.context);
  h.context.LightForgeVersion.name=release;
  await h.analyze(audioUrl,{projectId:'one',analysisIdentity:key,studioPcmSha256:other,
   analysisQuality:'precision',nativePredict:predictor(profile),nativeRuntimeProfile:profile,
   studioSeparationId:key,studioWindowId:key,...overrides});
  return h.workers[1].request.options;
 }
 const a=await run();
 assert.match(a.studioSeparationId,/^[a-f0-9]{64}$/);assert.notEqual(a.studioSeparationId,key);
 assert.notEqual(a.studioSeparationId,a.studioWorkId);assert.notEqual(a.studioWindowId,key);
 for(const change of [{release:'next'},{instrumentDetail:true},{nativeGame:async()=>{},nativeRuntimeProfile:profile+'+native-game-v2'},
                      {assets:{...manifest,'game.js':{bytes:100,sha256:key}}}]){
  const b=await run(change);assert.notEqual(b.workId,a.workId);
  assert.equal(b.studioSeparationId,a.studioSeparationId);assert.equal(b.studioWindowId,a.studioWindowId);
  assert.equal(b.cacheKey,a.cacheKey);
 }
 const edited=await run({studioPcmSha256:'1'.repeat(64)});
 assert.notEqual(edited.studioSeparationId,a.studioSeparationId);assert.equal(edited.studioWindowId,a.studioWindowId);
 for(const name of ['deux-native-identity.json','worker.js','wav-reader.js','separator-deux.js','work-store.js','deux-batches.js',
                    ...Object.keys(manifest).filter(name=>name.startsWith('models/deux/')&&(name.endsWith('.onnx')||name.endsWith('manifest.json')))]){
  const b=await run({assets:{...manifest,[name]:{bytes:5,sha256:key}}});
  assert.notEqual(b.studioWindowId,a.studioWindowId,name);assert.notEqual(b.studioSeparationId,a.studioSeparationId,name);
 }
 for(const name of ['stem-cache.js','models/features.json']){
  const b=await run({assets:{...manifest,[name]:{bytes:5,sha256:key}}});
  assert.equal(b.studioWindowId,a.studioWindowId);assert.notEqual(b.studioSeparationId,a.studioSeparationId);
 }
 const newProfile=profile+'-changed';
 const next=await run({nativeRuntimeProfile:newProfile,nativePredict:predictor(newProfile)});
 assert.notEqual(next.studioWindowId,a.studioWindowId);assert.notEqual(next.studioSeparationId,a.studioSeparationId);
 for(const change of [{audioUrl:'/song.wav'},{projectId:'two'},{analysisQuality:'balanced'},{nativePredict:null},
                      {nativeRuntimeProfile:newProfile},{studioPcmSha256:null},{analysisIdentity:null},
                      {analysisRefreshEpoch:'12345678-1234-4234-8234-123456789abc'},
                      {assets:{...manifest,'deux-native-identity.json':undefined}}]){
  const b=await run(change);assert.equal(b.studioSeparationId,null);assert.notEqual(b.cacheKey,a.cacheKey);
 }
});

test('native Studio restores only the exact model, clock and verified files across releases',async()=>{
 const manifest=JSON.parse(source('models/deux/manifest.json'));
 const model={modelId:manifest.id,modelSha256:manifest.checkpointSHA256,sampleRate:44100,sourceChannels:2,
  runtime:'onnxruntime-android-cpu',sourceSeparated:true,contextSeconds:13,coreSeconds:10,overlapSeconds:5,chunks:1};
 const stemCache={key:'test',version:2,sourceId:other,sampleRate:22050,samples:22050,duration:1,fullSamples:44100,studioGeneration:webcrypto.randomUUID()};
 for(const [changes,meta,corrupt] of [[{},{}],[{runtime:'onnxruntime-web-wasm'},{}],[{modelSha256:key},{}],
   [{chunks:2},{}],[{overlapSeconds:4},{}],[{sampleRate:22050},{}],[{sourceSeparated:false},{}],
   [{},{sourceId:key}],[{},{studioGeneration:'bad'}],[{},{samples:22051}],[{},{fullSamples:44101}],[{},{},true]]){
  const valid=!Object.keys(changes).length&&!Object.keys(meta).length&&!corrupt;
  const opened=[];
  const h=workerHarness({nativeBytes:new ArrayBuffer(573300*8),cached:{stemCache:{...stemCache,...meta},separation:{...model,...changes},duration:99},configureCapabilities:ctx=>{
   const open=ctx.LightForgeAnalysisStore.open,fetch=ctx.fetch;
   ctx.LightForgeAnalysisStore.open=(id,opts)=>{opened.push([id,opts.sourceId]);return open(id,opts);};
   ctx.fetch=path=>String(path).endsWith('deux/manifest.json')?{json:async()=>manifest}:fetch(path);
   ctx.LightForgeStemCache.fullVoice=async()=>{if(corrupt)throw Error('digest differs');};
  }});
  await h.run({studioWorkId:key,studioSeparationId:other});
  assert.deepEqual(opened,[[other,other]]);
  assert.equal(h.messages.at(-1).type,'result',h.messages.at(-1).message);
  assert.equal(h.messages.at(-1).value.duration,1);
  assert.equal(h.created,valid?0:1);
  assert.equal(h.invalidations.length,valid?0:1);
 }
});

test('one PCM step in a trailing right channel survives the shared gate and exact zero padding',async()=>{
 const {run,raw}=nativeWindows(17);raw.fill(0);
 const silence=await run(key);assert.deepEqual(silence.calls,[]);assert.deepEqual(silence.prefixes,[]);
 raw[raw.length-2]=1;
 const edited=await run(other),cold=await run('c'.repeat(64),{windowScope:null});
 assert.deepEqual(edited.calls,[2*220500-66150]);assert.deepEqual(edited.calls,cold.calls);
 assert.deepEqual(edited.prefixes,[]);assert.equal(edited.output,cold.output);
});

test('portable separation verifies all WAVs on a release change and binds repaired voice to a new generation',async()=>{
 const {disk,store,stems}=loadStore(),manifest=JSON.parse(source('models/deux/manifest.json')),config=JSON.parse(source('models/features.json'));
 const cacheKey='stem-aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',options={cacheKey,workId:other,studioWorkId:other,studioSeparationId:key,
  supportsNativeDeux:true,supportsNativeGame:true,androidThreads:8};
 const model={modelId:manifest.id,modelSha256:manifest.checkpointSHA256,sampleRate:44100,sourceChannels:2,
  runtime:'onnxruntime-android-cpu',sourceSeparated:true,contextSeconds:13,coreSeconds:10,overlapSeconds:5,chunks:1};
 let worker,runs=0;
 const h=workerHarness({configureCapabilities(ctx){
  worker=ctx;vm.runInContext(source('game.js'),ctx);
  ctx.LightForgeAnalysisStore=store;ctx.LightForgeStemCache=stems;
  ctx.fetch=async url=>({json:async()=>String(url).endsWith('features.json')?config:String(url).endsWith('deux/manifest.json')?manifest:{precision:{}}});
  ctx.LightForgeDeux.create=async()=>({async release(){},async process(read,total,append){
   runs++;
   await append({sampleRate:44100,startSample:0,vocals:new Float32Array(total).fill(.125),accompaniment:new Float32Array(total).fill(-.25)});
   return model;
  }});
 }});
 await h.run(options);
 const first=h.messages.at(-1);assert.equal(first.type,'result',first.message);assert.equal(runs,1);
 const original=first.value.stemCache;
 const voice={studioRevision:webcrypto.randomUUID(),vocals:{model:{id:'classifier'},warnings:[],phrases:[],accents:[],notes:[],
  transcription:{model:'game',runtime:'onnxruntime-android-cpu',notes:[]}}};
 const initialStore=await worker.studioVoiceStore(options,original,{});
 await initialStore.write('voice',voice);await initialStore.write('game-0-0',{stale:true});
 const next={...options,studioWorkId:'c'.repeat(64)};
 await h.run(next);
 const restored=h.messages.at(-1);assert.equal(restored.restored,true);assert.equal(runs,1);
 assert.equal((await (await worker.studioVoiceStore(next,original,{})).read('voice')),null);
 for(const name of ['accompaniment.wav','vocals.wav','voice-full.wav']){
  (await disk.file('lightforge-stems-v1',cacheKey,name)).data[111]^=1;
  worker.LightForgeStemCache=loadStore(disk).stems; // Fresh verification set, as in each production worker.
  const before=runs;
  await h.run(options);
  const repaired=h.messages.at(-1);
  assert.equal(repaired.type,'result',repaired.message);assert.equal(runs,before+1,name);
  const replacement=repaired.value.stemCache;
  assert.notEqual(replacement.studioGeneration,original.studioGeneration);
  assert.deepEqual(structuredClone(replacement.files),structuredClone(original.files));
  const target=await worker.studioVoiceStore(options,replacement,{});
  assert.equal(await target.read('game-0-0'),null);
  const saved=await target.read('voice');
  assert.deepEqual(structuredClone(saved.vocals),voice.vocals);assert.notEqual(saved.studioRevision,voice.studioRevision);
  await worker.onmessage({data:{stage:'voice',options,value:repaired.value}});
  assert.equal(h.messages.at(-1).restored,true);
 }
});

'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const Timeline=require('../web/analysis/semantic-timeline.js');
const Recurrence=require('../web/analysis/recurrence.js');

const workerSource=fs.readFileSync(path.join(__dirname,'../web/analysis/worker.js'),'utf8');
const key='b'.repeat(64);

function fixture(cap){
 const music={duration:12,beats:[0,.5,1,1.5,2,2.5,3,3.5,4,4.5,5,5.5,6,6.5,7,7.5,8,8.5,9,9.5,10,10.5,11,11.5],
  downbeats:[0,2,4,6,8,10],beatDetails:[{time:0,barPosition:1,confidence:.9},{time:2,barPosition:1,confidence:.9},{time:4,barPosition:1,confidence:.9},{time:6,barPosition:1,confidence:.9},{time:8,barPosition:1,confidence:.9}],
  sections:[{start:0,end:4,energy:.42,confidence:.92,recurrenceGroup:'repeat-a',similarity:0,repetitionIndex:0},{start:4,end:8,energy:.28,confidence:.92,recurrenceGroup:'single-b',similarity:0,repetitionIndex:0},{start:8,end:12,energy:.64,confidence:.92,recurrenceGroup:'repeat-a',similarity:.992,repetitionIndex:1}],
  energy:new Array(60).fill(.5),energyStep:.2,phrases:[],vocals:{phrases:[],notes:[],accents:[]},bassNotes:[],bassAnalysis:{phrases:[]}};
 if(cap!==undefined)music.percussionAnalysis={source:'mix-feature-estimate',method:'bounded test evidence',inputStem:'mixture',inputStemSeparated:false,sourceSeparated:false,estimated:true,salienceCap:cap,
  events:[{time:2.04,kind:'kick',confidence:.52,strength:.55,estimated:true,salienceCap:cap}]};
 music.semanticTimeline=Timeline.build(music);
 return music;
}
function withTimelineCap(music,cap){
 const event=music.semanticTimeline.events.find(value=>value.type==='beat');
 assert.ok(event&&event.salience<=cap,'fixture cap must remain valid');
 event.salienceCap=cap;
 assert.equal(Timeline.validate(music.semanticTimeline).valid,true);
 return music;
}

function memoryStore(){
 const values=new Map(),invalidations=[];
 return {values,invalidations,read:async key=>values.get(key)||null,write:async(key,value)=>values.set(key,structuredClone(value)),invalidate:async keys=>{
  invalidations.push(keys.slice());for(const key of keys)values.delete(key);
 }};
}

async function run(options,value,store){
 const messages=[],imports=[];
 const context={console,performance:{now:()=>100},postMessage:value=>messages.push(value),
  LightForgeSemanticTimeline:Timeline,
  LightForgeAnalysisStore:{open:async()=>store}};
 context.importScripts=(...names)=>{imports.push(...names);if(names.includes('recurrence.js'))context.LightForgeRecurrence=Recurrence;};
 context.self=context;vm.createContext(context);
 vm.runInContext(workerSource,context,{filename:'worker.js'});
 await context.onmessage({data:{audioUrl:'memory://fixture',options:{...options,workId:key},stage:'recurrence',value}});
 const result=messages.find(message=>message.type==='result');
 const error=messages.find(message=>message.type==='error');
 if(error)throw Error(error.message);
 return {imports,messages,result:result?.value,restored:result?.restored};
}

test('recurrence worker stage is explicit, separately cached, and never leaks into the base checkpoint',async()=>{
 const handlerOffset=workerSource.indexOf('self.onmessage=');
 assert.ok(handlerOffset>0,'worker message handler must be present');
 assert.doesNotMatch(workerSource.slice(0,handlerOffset),/importScripts\([^)]*recurrence\.js/,
  'the normal worker bootstrap must not load recurrence analysis');
 assert.match(workerSource,/if\(!self\.LightForgeRecurrence\)importScripts\('recurrence\.js'\);/,
  'only the explicit recurrence stage may load the sidecar engine');
 const store=memoryStore(),firstInput=fixture(),first=await run({recurrenceAnalysis:true},firstInput,store);
 assert.ok(first.imports.includes('recurrence.js'));
 assert.equal(first.restored,false);
 assert.ok(first.result?.recurrenceEvidence);
 assert.ok(first.result?.recurrenceSidecar);
 assert.deepEqual(JSON.parse(JSON.stringify(first.result?.recurrenceAnalysis)),{schemaVersion:1,enabled:true,cacheDomain:'recurrence',engineVersion:Recurrence.version,sidecarSchemaVersion:1,
  clock:first.result.recurrenceSidecar.clock,duration:12,timelineFingerprint:first.result.recurrenceSidecar.timelineFingerprint,evidenceFingerprint:first.result.recurrenceSidecar.evidenceFingerprint});
 const record=store.values.get('recurrence');
 assert.equal(record.kind,'recurrence-analysis-cache');
 assert.equal(record.timelineFingerprint,first.result.recurrenceSidecar.timelineFingerprint);
 assert.equal(Recurrence.validate(record.sidecar,first.result.semanticTimeline,record.evidence).valid,true);

 const second=await run({recurrenceAnalysis:true},fixture(),store);
 assert.equal(second.restored,true,'a matching recurrence record must restore without recomputing the sidecar');
 assert.deepEqual(second.result.recurrenceSidecar,first.result.recurrenceSidecar);

 const defaultResult=await run({},structuredClone(first.result),store);
 assert.equal(defaultResult.result.recurrenceAnalysis,undefined);
 assert.equal(defaultResult.result.recurrenceEvidence,undefined);
 assert.equal(defaultResult.result.recurrenceSidecar,undefined);

 const persisted=vm.runInNewContext(workerSource+'\n;persistableAnalysis(value);',{value:first.result,self:{},importScripts(){}});
 assert.equal(persisted.recurrenceAnalysis,undefined);
 assert.equal(persisted.recurrenceEvidence,undefined);
 assert.equal(persisted.recurrenceSidecar,undefined);
});

test('recurrence cache rejects cap-only and wrong-clock changes, then rebuilds only from canonical evidence',async()=>{
 const store=memoryStore(),original=await run({recurrenceAnalysis:true},withTimelineCap(fixture(),.50),store);
 const originalFingerprint=original.result.recurrenceAnalysis.timelineFingerprint;
 const recapped=await run({recurrenceAnalysis:true},withTimelineCap(fixture(),.51),store);
 assert.equal(recapped.restored,false,'a cap-only canonical timeline mutation cannot reuse the prior recurrence cache');
 assert.notEqual(recapped.result.recurrenceAnalysis.timelineFingerprint,originalFingerprint);
 assert.ok(store.invalidations.some(keys=>keys.includes('recurrence')));
 assert.equal(Recurrence.validate(recapped.result.recurrenceSidecar,recapped.result.semanticTimeline,recapped.result.recurrenceEvidence).valid,true);

 const reweighted=withTimelineCap(fixture(),.51);
 reweighted.energy[0]=.49;
 const reweightedResult=await run({recurrenceAnalysis:true},reweighted,store);
 assert.equal(reweightedResult.restored,false,'a feature-only evidence mutation cannot reuse the prior recurrence cache');
 assert.equal(reweightedResult.result.recurrenceAnalysis.timelineFingerprint,recapped.result.recurrenceAnalysis.timelineFingerprint);
 assert.notEqual(reweightedResult.result.recurrenceAnalysis.evidenceFingerprint,recapped.result.recurrenceAnalysis.evidenceFingerprint);

 const wrongClock=withTimelineCap(fixture(),.51),canonicalClock=wrongClock.semanticTimeline.clock;
 wrongClock.semanticTimeline.clock='resampled-clock';
 assert.equal(Timeline.validate(wrongClock.semanticTimeline).valid,false,'the test must begin with a rejected clock');
 const repaired=await run({recurrenceAnalysis:true},wrongClock,store);
 assert.equal(repaired.result.semanticTimeline.clock,canonicalClock,'worker must rebuild canonical evidence rather than accept a wrong-clock timeline');
 assert.equal(repaired.result.recurrenceAnalysis.clock,canonicalClock);
 assert.equal(Recurrence.validate(repaired.result.recurrenceSidecar,repaired.result.semanticTimeline,repaired.result.recurrenceEvidence).valid,true);
});

test('analyzer adds the recurrence stage only for an explicit analysis option in every mode',async()=>{
 const analyzer=fs.readFileSync(path.join(__dirname,'../web/analysis/analyzer.js'),'utf8');
 const calls=[];
 const context=vm.createContext({
  URL,TextEncoder,crypto,DOMException,AbortController,setInterval,clearInterval,
  LightForgeVersion:{name:'test'},document:{currentScript:{src:'https://app.test/analysis/analyzer.js'}},
  fetch:async()=>({ok:true,text:async()=>fs.readFileSync(path.join(__dirname,'../web/analysis/ASSET_MANIFEST.json'),'utf8')}),
  Worker:class {
   terminate(){}
   postMessage(request){
    calls.push(structuredClone(request));
    this.onmessage({data:{type:'progress',value:{progress:request.stage==='rhythm'?.4:1}}});
    this.onmessage({data:{type:'result',value:{engine:{}}}});
   }
  }
 });
 context.window=context;context.self=context;
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../web/analysis/work-store.js'),'utf8'),context);
 vm.runInContext(analyzer,context);
 const ids=new Set();
 for(const analysisQuality of ['precision','balanced','quick']){
  const base=analysisQuality==='quick'?['rhythm']:['rhythm','separation','voice','bass'];
  const options={analysisQuality,analysisIdentity:key,studioPcmSha256:key};
  const identity=await context.MusicAnalyzer.cacheIdentity(options);
  assert.equal(identity.persistent,true);
  ids.add(identity.workId);
  for(const recurrenceAnalysis of [undefined,false,'true',true]){
   calls.length=0;
   const progress=[];
   const provided=analysisQuality==='quick'?{nativePredict(){},nativeMdx(){},nativeGame(){}}:{};
   const result=await context.MusicAnalyzer.analyze('song.wav',{...options,...provided,recurrenceAnalysis},p=>progress.push(p.progress));
   assert.deepEqual(calls.map(c=>c.stage),recurrenceAnalysis===true?[...base,'recurrence']:base);
   assert.equal(progress.at(-1),1);
   assert.equal(result.engine.cacheIdentity.workId,identity.workId);
   if(analysisQuality==='quick'){
    assert.ok(calls.every(({options:o})=>!o.supportsNativeDeux&&!o.supportsNativeMdx&&!o.supportsNativeGame&&!o.studioWorkId));
    if(recurrenceAnalysis===true)assert.ok(progress[0]<1);
   }
  }
 }
 assert.equal(ids.size,3,'quality-specific checkpoints must never alias');
});


test('default-enabled recurrence cannot fail a supported long show after neural work is complete',async()=>{
 const music=fixture();music.duration=7200.02;music.energyStep=.02;music.energy=new Array(360001).fill(.5);music.sections=[{start:0,end:music.duration,energy:.5,confidence:.9}];music.semanticTimeline=Timeline.build(music);
 const before=JSON.stringify(music),store=memoryStore(),result=await run({recurrenceAnalysis:true},music,store);
 assert.equal(result.result.duration,7200.02);assert.equal(result.result.energy.length,360001,'never truncate or resample original evidence');
 assert.equal(result.result.recurrenceAnalysis.enabled,false);assert.equal(result.result.recurrenceAnalysis.requested,true);assert.equal(result.result.recurrenceAnalysis.reason,'evidence-size-limit');assert.deepEqual(Array.from(result.result.recurrenceAnalysis.limits),['energy-frame-limit']);
 assert.equal(result.result.recurrenceSidecar,undefined);assert.equal(result.result.recurrenceEvidence,undefined);assert.equal(store.values.has('recurrence'),false);
 const {recurrenceAnalysis,...retained}=result.result;assert.equal(JSON.stringify(retained),before,'complete base analysis remains unchanged');
 assert.ok(result.messages.some(message=>message.type==='progress'&&message.value.detail.includes('optional recurrence exceeds')));
});

test('excess section count completes without inventing or caching a partial recurrence descriptor',async()=>{
 const music=fixture();music.duration=1026;music.energy=new Array(5130).fill(.5);music.sections=Array.from({length:513},(_,i)=>({start:i*2,end:(i+1)*2,energy:.5,confidence:.9}));music.semanticTimeline=Timeline.build(music);
 const result=await run({recurrenceAnalysis:true},music,memoryStore());
 assert.equal(result.result.sections.length,513);assert.equal(result.result.recurrenceAnalysis.enabled,false);assert.deepEqual(Array.from(result.result.recurrenceAnalysis.limits),['section-limit']);assert.equal(result.result.recurrenceSidecar,undefined);
});

'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),vm=require('node:vm');
const {execFileSync}=require('node:child_process');
const {webcrypto}=require('node:crypto');
const D=require('../play/scnet-dynamics.js'),Q=require('../play/scnet-qa.js');
const root=path.join(__dirname,'..'),web=path.join(root,'web');

// Exercise the real isolated staging transform in a tiny throw-away APK tree.
// Read common imports from the shared source when the QA build leaves them alone.
function stage(folder){
  const assets=path.join(folder,'assets');
  fs.mkdirSync(path.join(assets,'engine'),{recursive:true});
  fs.writeFileSync(path.join(folder,'AndroidManifest.xml'),'<manifest><application/></manifest>');
  for(const file of ['index.html','engine/worker.js','engine/show-engine.js'])
    fs.copyFileSync(path.join(web,file),path.join(assets,file));
  execFileSync('python3',['-B','-c',
    'import sys;sys.path.insert(0,"tools");from pathlib import Path;from build_scnet_qa import inject;inject(Path(sys.argv[1]))',folder],{cwd:root});
  return assets;
}

async function worker(dir,data){
  const messages=[],context=vm.createContext({crypto:webcrypto,TextEncoder,TextDecoder,Uint8Array,ArrayBuffer,DataView,
    Blob,Response,ReadableStream,CompressionStream,DecompressionStream,btoa,atob,setTimeout,performance,
    postMessage:message=>messages.push(message)});
  context.self=context;
  context.importScripts=(...files)=>{
    for(const file of files){
      const staged=path.resolve(dir,'engine',file);
      const source=fs.existsSync(staged)?staged:path.resolve(web,'engine',file);
      vm.runInContext(fs.readFileSync(source,'utf8'),context,{filename:file});
    }
  };
  context.importScripts('worker.js');
  await context.onmessage({data:structuredClone(data)});
  const last=messages.at(-1);
  if(last?.type==='error')throw Error(last.message);
  assert.equal(last?.type,'result');
  return structuredClone(last.value);
}

function fixture(){
  const duration=24,beats=Array.from({length:48},(_,i)=>i*.5),times=beats.map(t=>t+.12);
  return {duration,beats,downbeats:beats.filter((_,i)=>i%4===0),beatConfidence:.95,bpm:120,
    engine:{quality:'quick'},scnet:{provider:Q.PROVIDER},
    sections:[{start:0,end:12,energy:.4},{start:12,end:24,energy:.85}],
    waveform:[.8],energyStep:.02,energy:Array.from({length:1200},(_,i)=>i<600?.4:.85),
    onsets:times.map(time=>({time,band:'mid',strength:.94})),
    nativeCues:{version:1,rate:44100,lanes:226,provider:Q.PROVIDER,frames:duration*44100,
      events:[[4410,1,700,0]],melody:times.map((t,i)=>[Math.round(t*44100),7,810,52+i%6*3,660])}};
}

test('the versioned profile does not mutate history or leak to Quick Mix',()=>{
  assert.equal(D.PROVIDER,Q.PROVIDER);
  const music=fixture(),prior=structuredClone(music),enabled=D.configure(music,true);
  assert.deepEqual(music,prior);
  assert.equal(enabled.scnet.backingProfile,D.PROFILE);
  assert.deepEqual(D.configure(enabled,false),prior);
  assert.deepEqual(Q.quick(enabled),Q.quick(prior));
  assert.throws(()=>D.configure({...music,scnet:{provider:Q.TREBLE}},true));
});

test('staged SCNet worker preserves unprofiled projects and ranks frozen takes before shaping',async t=>{
  const folder=fs.mkdtempSync(path.join(os.tmpdir(),'lightforge-phrase-'));
  t.after(()=>fs.rmSync(folder,{recursive:true,force:true}));
  const dir=stage(folder);
  const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
  assert.match(html,/scnet-dynamics\.js.*scnet-qa\.js/);
  const settings={nativeAccents:true,sourceAccents:true,motifEvolution:true,dance:'off',stepMs:20};
  const input={action:'generate',music:fixture(),settings};
  const original=await worker(web,input),unchanged=await worker(dir,input);
  assert.deepEqual(unchanged.compiled,original.compiled);
  const old=await worker(dir,{...input,action:'restore',compiled:original.compiled});
  assert.deepEqual(old.show.frames,original.show.frames);
  const profiled={...input,music:D.configure(input.music,true)};
  const trial=await worker(dir,profiled);
  assert.notEqual(trial.compiled.inputDigest,original.compiled.inputDigest);
  assert.notEqual(trial.compiled.sha256,original.compiled.sha256);
  assert(trial.show.choreography.lighting.backingDynamics.shorter>0);
  D.verify(original.show.frames,trial.show.frames,original.show.lightEvents);
  await assert.rejects(worker(dir,{...profiled,action:'restore',compiled:original.compiled}),/does not match/);
  await assert.rejects(worker(dir,{...profiled,action:'select',expectedHash:original.compiled.sha256}),/different arrangement/);
  const chosen=await worker(dir,{...profiled,action:'select',expectedHash:trial.compiled.sha256});
  const base=await worker(web,{...input,action:'select',expectedHash:original.compiled.sha256});
  assert.deepEqual(chosen.settings,base.settings);
  assert.deepEqual(chosen.show.choreography.takeSelection.candidates,base.show.choreography.takeSelection.candidates);
  assert.equal(chosen.show.choreography.takeSelection.scoreScope,'before-phrase-dynamics');
  D.verify(base.show.frames,chosen.show.frames,base.show.lightEvents);
  const replay=await worker(dir,{...profiled,settings:chosen.settings});
  assert.deepEqual(replay.show.frames,chosen.show.frames);
  const restored=await worker(dir,{...profiled,settings:chosen.settings,action:'restore',compiled:chosen.compiled});
  assert.deepEqual(restored.show.frames,chosen.show.frames);
  const noAccents=await worker(dir,{...profiled,settings:{...settings,sourceAccents:false}});
  assert.equal(noAccents.show.choreography.lighting.backingDynamics,undefined);
  const unknown=structuredClone(profiled);
  unknown.music.scnet.backingProfile='future';
  await assert.rejects(worker(dir,unknown),/Unsupported phrase dynamics/);
});

test('staged profile requires linked recurrence evidence before echoing a phrase',async t=>{
  const folder=fs.mkdtempSync(path.join(os.tmpdir(),'lightforge-returns-'));
  t.after(()=>fs.rmSync(folder,{recursive:true,force:true}));
  const dir=stage(folder),music=D.configure(fixture(),true);
  const timeline=require('../web/analysis/semantic-timeline.js');
  const recurrence=require('../web/analysis/recurrence.js');
  music.semanticTimeline=timeline.build(music);
  const chroma=Array.from({length:120*12},(_,i)=>+((Math.floor(i/12)%40)**2%11===i%12));
  music.recurrenceEvidence=recurrence.captureEvidence({...music,chroma,chromaStep:.2},music.semanticTimeline);
  const sidecar=music.recurrenceSidecar=recurrence.build(music.semanticTimeline,music.recurrenceEvidence);
  music.recurrenceAnalysis={schemaVersion:1,enabled:true,cacheDomain:'recurrence',engineVersion:sidecar.engineVersion,
    sidecarSchemaVersion:sidecar.schemaVersion,clock:sidecar.clock,duration:sidecar.duration,
    timelineFingerprint:sidecar.timelineFingerprint,evidenceFingerprint:sidecar.evidenceFingerprint};
  const request={action:'generate',music,settings:{nativeAccents:true,sourceAccents:true,motifEvolution:true,dance:'off'}};
  const trial=await worker(dir,request);
  assert(trial.show.choreography.lighting.backingDynamics.returns.matchedSeconds>0);
  music.recurrenceEvidence.chroma[0]+=.2;
  const stale=await worker(dir,request);
  assert.equal(stale.show.choreography.lighting.backingDynamics.returns,undefined);
  assert.deepEqual(D.lampTimes(trial.show.frames),D.lampTimes(stale.show.frames));
});

test('staged arc persists through selection and restore, and source-bound automatic takes retain restraint',async t=>{
  const folder=fs.mkdtempSync(path.join(os.tmpdir(),'lightforge-arc-'));
  t.after(()=>fs.rmSync(folder,{recursive:true,force:true}));
  const dir=stage(folder),music=fixture();
  music.scnet={...music.scnet,motifRouting:'paired-v3',arrangement:'arc-v2'};
  music.impacts=[{time:12,strength:.94}];
  const settings={nativeAccents:true,sourceAccents:true,motifEvolution:true,dance:'off',stepMs:20,mainBeamAccents:true};
  const input={action:'generate',music:D.configure(music,true),settings};
  const trial=await worker(dir,input);
  const selected=await worker(dir,{...input,action:'select',expectedHash:trial.compiled.sha256});
  assert(selected.show.choreography.lighting.arrangement.removedCues>0);
  const restored=await worker(dir,{...input,settings:selected.settings,action:'restore',compiled:selected.compiled});
  assert.deepEqual(restored.show.frames,selected.show.frames);
  const takes=require('../web/engine/section-takes.js');
  const overrides={};
  for(const scene of trial.show.sections){
    const row=takes.settingsFor({},scene,'dramatic',2).sectionOverrides[scene.index];
    row.take.sourceProvider=Q.PROVIDER;
    overrides[scene.index]=row;
  }
  const direct=await worker(dir,{...input,settings:{...settings,sectionOverrides:overrides}});
  assert(direct.show.choreography.lighting.arrangement.removedCues>0);
  for(const row of Object.values(overrides))delete row.take.sourceProvider;
  const manual=await worker(dir,{...input,settings:{...settings,sectionOverrides:overrides}});
  assert.equal(manual.show.choreography.lighting.arrangement.removedCues,0);
});

'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),{webcrypto,createHash}=require('node:crypto');
const E=require('../web/engine/show-engine.js'),P=require('../web/engine/light-planner.js');
const V=require('../web/engine/vehicle-profile.js'),T=require('../web/engine/take-selection.js');
const Q=require('../play/scnet-qa.js'),D=require('../play/scnet-dynamics.js');
const {arrangementMetrics}=require('../qa/show-comparison/arrangement-metrics.cjs');
const code=fs.readFileSync(require.resolve('../play/scnet-qa.js'),'utf8');

test('returns require distinct onsets and complete pulses on the same lamp and motif position',()=>{
  const before={frames:new Uint8Array(6000),frameCount:30,stepMs:20,stats:{lightTransitions:8}};
  const cue=a=>({id:'left-signature',a,b:a+5,sourceAccent:'melody',sourceEventTime:a/50,melodicMotif:2,motifSlot:1});
  const show={...structuredClone(before),settings:{offsetMs:0},lightEvents:[cue(2),cue(14)]};
  const channel=V.outputs.find(o=>o.id==='left-signature').channels[0]-1;
  for(const c of show.lightEvents)for(let i=c.a;i<c.b;i++)show.frames[i*200+channel]=255;
  const metrics=()=>Q.differences(before,show);
  assert.equal(metrics().verifiedReturningSlots,1);
  show.lightEvents[1].motifSlot=2;
  assert.equal(metrics().verifiedReturningSlots,0);
  show.lightEvents[1]=cue(2);
  assert.equal(metrics().verifiedReturningSlots,0);
  show.lightEvents[1]=cue(14);
  show.frames[16*200+channel]=0;
  assert.equal(metrics().edgeErrors,1);
  assert.equal(metrics().verifiedReturningSlots,0);
});

// Simulate only the bridge, DOM and native model. Run the real gesture,
// frame, profile, validation, FSEQ and four-take selection code.
function editor({phrase=false,repeat=false,arranged=false,storage=new Map(),bridge={},onRender}={}){
  const duration=24,beats=Array.from({length:48},(_,i)=>i*.5),times=beats.map(t=>t+.12);
  const song={duration,engine:{quality:'quick'},beats,downbeats:beats.filter((_,i)=>i%4===0),beatConfidence:.95,bpm:120,
    waveform:[.8],energyStep:.02,energy:Array.from({length:1200},(_,i)=>i<600?.4:.85),
    onsets:times.map(time=>({time,band:'mid',strength:.94})),sections:[{start:0,end:12,energy:.4},{start:12,end:24,energy:.85}]};
  if(arranged)song.arrangementProfile='phrases-v2';
  const cues={version:1,rate:44100,frames:44100*duration,lanes:226,provider:Q.PROVIDER,events:[[4410,1,700,0]],
    melody:times.map((t,i)=>[Math.round(t*44100),7,810,52+i%6*3,660])};
  const state={settings:{dance:'off',stepMs:20,motifEvolution:true},music:song,project:{id:'first'}};
  const quick=()=>{state.show=E.generate(state.music,state.settings);};
  quick();
  let launch,update,report,fresh=0,now=0,generations=0;
  const checkbox={},opt={querySelector:key=>key==='input'?checkbox:{}};
  const element=()=>({querySelector:()=>({}),setAttribute(){},append(){},showModal(){},close(){},after(){},pause(){}});
  const sourceSHA256='a'.repeat(64);
  const android={scnetBenchmarkRequested:()=>true,scnetBenchmarkRepeat:()=>repeat,scnetBenchmarkPhrase:()=>phrase,
    importScnetFixture(){state.project={duration,id:'fixture',sourceSHA256};return true;},
    startScnetFresh(){fresh++;return 'fresh';},startScnet:()=>'cached',cancelScnet(){},
    pollScnet:token=>JSON.stringify({status:'complete',modelSHA256:Q.MODEL,sourceSHA256,cues,elapsedMs:40,
      windows:3,cached:token==='cached',computedWindows:token==='cached'?0:3,inferenceMs:token==='cached'?0:39}),
    scnetBenchmarkGate:()=>0,scnetBenchmarkReport:json=>{report=JSON.parse(json);return true;},...bridge};
  function result(show,music){
    D.apply(show,music);
    return {show,compiled:{sha256:createHash('sha256').update(show.frames).digest('hex')}};
  }
  const compiler={generate(music,settings){
      const output=result(E.generate(music,settings),music);
      onRender?.(music,output.show,state);
      return output;
    },
    select(music,settings){
      const chosen=T.select(D.configure(music,false),settings);
      return {...result(chosen.show,music),settings:chosen.settings};
    }};
  const app={state,currentShowMatches:()=>true,captureSnapshot:()=>({...state}),generate(){generations++;quick();},
    saveProject:()=>true,restoreSnapshot:snap=>Object.assign(state,snap)};
  vm.runInNewContext(code,{arrangementMetrics,Android:android,LightForgeApp:app,ShowCompiler:compiler,ShowEngine:E,
    VehicleProfile:V,LightPlanner:P,ScnetDynamics:D,AbortController,performance:{now:()=>now},crypto:webcrypto,
    setInterval:fn=>{update=fn;},setTimeout:(fn,n)=>{if(n===1300)launch=fn;else{now+=n;fn();}},
    localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
    document:{createElement:key=>key==='label'?opt:element(),body:element(),querySelector:element,
      getElementById:element,addEventListener(){}}});
  return {state,checkbox,update,run:async()=>{await launch();return {report,fresh,generations};}};
}

test('new eligible shows default on, opting out survives reopen and existing projects retain their setting',()=>{
  const storage=new Map(),one=editor({storage});
  assert.equal(one.checkbox.checked,true);
  one.checkbox.checked=false;one.checkbox.onchange();
  const two=editor({storage});
  assert.equal(two.checkbox.checked,false);
  two.state.music={...two.state.music,scnet:{provider:Q.PROVIDER,backingProfile:D.PROFILE}};
  two.update();assert.equal(two.checkbox.checked,true);
  two.state.music.scnet.backingProfile=D.LEGACY_PROFILE;
  two.update();assert.equal(two.checkbox.checked,true);
  const old=editor();
  old.state.music={...old.state.music,scnet:{provider:Q.PROVIDER}};
  old.update();assert.equal(old.checkbox.checked,false);
});

test('unmarked benchmark stays unprofiled despite the new enhancement preference',async()=>{
  const e=editor();
  const {report,fresh}=await e.run();
  assert.equal(report.passed,true,JSON.stringify(report));
  assert.equal(fresh,1);
  assert.equal(report.phase,8);
  assert.equal(report.phrase,undefined);
  assert.equal(report.quickArrangement,undefined);
  assert.equal(e.state.music.scnet.backingProfile,undefined);
});

test('an explicit Quick Mix opt-out adds no comparison renders or extra baseline',async()=>{
  let controls=0;
  const e=editor({arranged:true,onRender(music){if(!music.scnet)controls++;}});
  e.state.settings.phraseSpacing=false;
  const {report}=await e.run();
  assert(report.passed&&report.quickArrangement===undefined);
  assert.equal(controls,0);
  assert.equal(e.state.settings.phraseSpacing,false);
});

test('paused benchmark waits for resume at both SCNet starts without rerunning Quick Mix',async()=>{
  const gate=[1,1,0,1,0];
  const {report,fresh,generations}=await editor({bridge:{scnetBenchmarkGate:()=>gate.shift()}}).run();
  assert.equal(report.passed,true,JSON.stringify(report));
  assert.equal(generations,1);
  assert.equal(fresh,1);
  assert.equal(report.foregroundWaitMs,500);
  assert.equal(report.cacheForegroundWaitMs,250);
  assert.equal(report.pollMs,0);
  assert.equal(report.cachePollMs,0);
  assert.equal(gate.length,0);
});

test('foreground wait expires and other bridge blockers fail immediately without starting SCNet',async()=>{
  for(const blocked of [1,2,3]){
    const {report,fresh}=await editor({bridge:{scnetBenchmarkGate:()=>blocked}}).run();
    assert.equal(report.phase,4);
    assert.equal(report.passed,false);
    assert.equal(report.blocked,blocked);
    assert.equal(report.foregroundWaitMs,blocked===1?90000:undefined);
    assert.equal(fresh,0);
  }
});

test('resuming after a project switch does not start a stale native job',async()=>{
  let paused=true;
  const e=editor({bridge:{scnetBenchmarkGate(){
    if(paused){paused=false;return 1;}
    e.state.project={id:'other'};
    return 0;
  }}});
  const {report,fresh}=await e.run();
  assert.equal(fresh,0);
  assert.equal(report.passed,false);
  assert.equal(report.foregroundWaitMs,250);
  assert.equal(e.state.project.id,'other');
});

test('SCNet failures distinguish start, native and protocol errors without copying private details',async()=>{
  let attempts=0;
  for(const [field,bridge] of [
    ['startRejected',{startScnetFresh:()=>{attempts++;return '';}}],
    ['nativeFailed',{pollScnet:()=>JSON.stringify({status:'error',message:'private path'})}],
    ['invalidResult',{pollScnet:()=>'private path'}],
    ['invalidResult',{pollScnet:()=>JSON.stringify({status:'complete',cached:true})}],
    ['analysisTimedOut',{pollScnet:()=>''}]
  ]){
    const {report}=await editor({bridge}).run();
    assert.equal(report.phase,4);
    assert.equal(report.passed,false);
    assert.equal(report[field],true,JSON.stringify(report));
    assert(!JSON.stringify(report).includes('private path'));
  }
  assert.equal(attempts,1);
});

test('cache-start failure keeps fresh inference evidence and the original show',async()=>{
  const e=editor({bridge:{startScnet:()=>''}});
  const {report,fresh}=await e.run();
  assert.equal(fresh,1);
  assert.equal(report.phase,6);
  assert.equal(report.passed,false);
  assert.equal(report.computedWindows,3);
  assert.equal(report.cacheFailure.startRejected,true);
  assert.equal(e.state.music.scnet,undefined);
});

test('profiled Quick Mix compares exact controls once and keeps both fresh separations on the original transition cap',async()=>{
  const quick=[],prior=[];
  const e=editor({phrase:true,repeat:true,arranged:true,onRender(music,show){
    if(!music.scnet)quick.push({profile:music.arrangementProfile,values:arrangementMetrics(show,music),
      transitions:show.stats.lightTransitions});
    if(music.scnet?.arrangement==='arc-v3'){
      assert.equal(music.scnet.motifRouting,'paired-v3');
      assert.equal(music.scnet.backingProfile,'returns-v2');
      prior.push(arrangementMetrics(show,music));
    }
  }});
  const {report,fresh}=await e.run();
  assert.equal(report.passed,true,JSON.stringify(report));
  assert.equal(report.phase,10);
  assert.equal(fresh,2);
  assert.equal(report.sameOutput,true);
  assert.deepEqual(quick.map(r=>r.profile),[undefined,'phrases-v2']);
  assert.equal(e.state.music.arrangementProfile,'phrases-v2');
  assert.equal(prior.length,2);
  const q=report.quickArrangement;
  assert(q.valid&&q.deterministic&&q.darkEnd&&!q.outsideExterior);
  assert.deepEqual(q.before,quick[0].values);
  assert.deepEqual(q.after,quick[1].values);
  assert.equal(q.beforeTransitions,quick[0].transitions);
  assert.equal(q.afterTransitions,quick[1].transitions);
  assert(q.changedFrames>0&&q.afterTransitions<q.beforeTransitions);
  assert(Buffer.byteLength(JSON.stringify(report))<16*1024);
  for(const r of [report,report.warm]){
    assert.deepEqual(r.arrangement.priorArc,prior.shift());
    assert.equal(r.priorRouting.groups,r.groups);
    assert(r.priorRouting.verifiedReturningSlots<=r.verifiedReturningSlots);
    assert(r.priorRouting.repeatSequences<=r.repeatSequences);
    for(const control of [r,r.legacy,r.prior,r.baseline,r.arrangement.previous])
      assert.equal(control.beforeTransitions,q.beforeTransitions);
    assert(r.legacy&&r.prior&&r.baseline&&r.phrase.enabled&&r.phrase.changedFrames>0);
    assert.equal(r.phrase.diagnostics.chromaFrames,0);
    assert.equal(r.phrase.diagnostics.linked,0);
    assert.equal(r.prior.extendedMotifs,0);
    assert(r.repeatTriples<=r.repeatSequences&&r.extendedMotifs<=r.motifs);
    assert.equal(r.selectedReturningSlots,r.verifiedReturningSlots);
    assert.equal(r.verifiedReturningSlots,r.returningSlots);
    assert.equal(r.cacheWindows,0);
    assert(r.takeReplays&&r.takes===4);
  }
  assert.equal(e.state.music.scnet.motifRouting,'paired-v4');
  assert.equal(e.state.music.scnet.arrangement,'arc-v5');
  assert(report.arrangement.sourceTimesPreserved);
  assert.equal(report.arrangement.changes.version,5);
  assert.equal(report.arrangement.selectedChanges.version,5);
  // ScnetQaFiles rejects non-digest strings at any nesting depth.
  JSON.stringify(report,function(key,value){
    if(Array.isArray(this)){assert(Number.isFinite(value));return value;}
    if(key)assert.match(key,/^[A-Za-z][A-Za-z0-9_]{0,47}$/);
    if(typeof value==='string')assert.match(value,/^[a-fA-F0-9]{64}$/);
    return value;
  });
  assert(report.arrangement.after.starts<=report.arrangement.before.starts);
  assert.equal(e.state.music.scnet.backingProfile,D.PROFILE);
});

test('a stale control, invalid replay or different Quick Mix FSEQ blocks inference and adoption',async()=>{
  for(const fault of ['stale','invalid','changed']){
    const e=editor({arranged:true,onRender(music,show,state){
      if(!music.arrangementProfile&&fault==='stale')state.project={id:'different'};
      if(music.arrangementProfile&&fault==='invalid')show.validation.valid=false;
      if(music.arrangementProfile&&fault==='changed')show.frames[0]=show.frames[0]?0:255;
    }});
    const {report,fresh}=await e.run();
    assert.equal(report.passed,false);
    assert.equal(report.phase,3);
    assert.equal(fresh,0);
    assert.equal(e.state.music.scnet,undefined);
    assert.equal(e.state.music.arrangementProfile,'phrases-v2');
    if(fault==='changed')assert.equal(report.quickArrangement.deterministic,false);
  }
});

test('switching a saved v3 arrangement off and on restores its release rules',async()=>{
  const e=editor({phrase:true});
  const {report}=await e.run();
  assert.equal(report.passed,true);
  e.state.music.scnet.arrangement='arc-v3';
  e.update();
  e.checkbox.checked=false;await e.checkbox.onchange();
  assert.equal(e.state.music.scnet.arrangement,undefined);
  e.checkbox.checked=true;await e.checkbox.onchange();
  assert.equal(e.state.music.scnet.arrangement,'arc-v3');
  assert.equal(e.state.music.scnet.pausedArrangement,undefined);
  assert.equal(e.state.show.choreography.lighting.arrangement.profile,'arc-v3');
});

test('earlier QA bridges retain native foreground enforcement without the optional status method',async()=>{
  const old={scnetBenchmarkGate:undefined};
  const {report}=await editor({bridge:old,phrase:true}).run();
  assert.equal(report.passed,true);
  const rejected=await editor({bridge:{...old,startScnetFresh:()=>''}}).run();
  assert.equal(rejected.report.passed,false);
  assert.equal(rejected.report.startRejected,true);
});

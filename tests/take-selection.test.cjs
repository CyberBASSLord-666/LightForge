'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const Engine=require('../web/engine/show-engine.js');
const SectionTakes=require('../web/engine/section-takes.js');
const Takes=require('../web/engine/take-selection.js');
const Timeline=require('../web/analysis/semantic-timeline.js');
const Salience=require('../web/analysis/salience.js');

function synthetic(){
 const duration=20,beats=Array.from({length:40},(_,i)=>i*.5);
 return {duration,bpm:120,beatConfidence:.95,beats,downbeats:beats.filter((_,i)=>i%4===0),
  waveform:Array(1000).fill(.7),activityRanges:[{start:0,end:duration}],energy:Array.from({length:1000},(_,i)=>i<400?.36:.88),
  sections:[{start:0,end:8,energy:.36},{start:8,end:16,energy:.92},{start:16,end:20,energy:.63}],
  onsets:[{time:8,strength:.98,band:'bass'},{time:8.2,strength:.6,band:'high'}],
  impacts:[{time:8,strength:.98,kind:'impact'},{time:13,strength:.89,kind:'accent'}]};
}

function fixture(){
  const song=JSON.parse(fs.readFileSync(path.join(__dirname,'../qa/release-1.6.0/actual-music-user-glass-prefix64-analysis.json')));
  song.semanticTimeline=Timeline.build(song);
  song.musicSalience=Salience.build(song.semanticTimeline);
  return song;
}

function selectorWith(generate){
  const scope={ShowEngine:{...Engine,generate},SectionTakes,LightPlanner:require('../web/engine/light-planner.js')};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../web/engine/take-selection.js'),'utf8'),scope);
  return scope.TakeSelection;
}

function primaryFixture(){
 return {duration:6,bpm:120,beatConfidence:.95,beats:Array.from({length:11},(_,i)=>.5+i*.5),
  waveform:[.8],energy:[.8],sections:[{start:0,end:6,energy:.8}],
  onsets:[1,2,3,4].flatMap(time=>['bass','mid','high'].map(band=>({time,band,strength:1}))),
  impacts:[{time:2,strength:1,kind:'impact'}]};
}

for(const stepMs of [15,20])test('final primary hits include overlaps with structural cues and retain calibrated timing at '+stepMs+' ms',()=>{
 const song=primaryFixture(),settings={dance:'off',mainBeamAccents:true,stepMs,offsetMs:37,applyLampTiming:true,
  vehicleTimingCalibration:{version:1,enabled:true,calibrationId:'paired',outputs:{
   'left-outer':{activationLatencyMs:74},'right-outer':{activationLatencyMs:51}}}};
 const original=Engine.generate(song,settings),beams=original.choreography.lighting.mainBeams;
 assert.deepEqual(beams.targetFrames,[1,2,3,4].map(time=>Math.round((time+.037)/(stepMs/1000))));
 assert.equal(beams.realized,3);
 assert.equal(beams.matched,4);
 assert.deepEqual(beams.highlights,[beams.targetFrames[1]],'loop the musical attack, not the lamp advance');
 assert.equal(beams.structural,1);
 assert.equal(beams.paired,4);
 assert.equal(beams.enabledSides,2);
 const left=original.lightEvents.find(e=>e.id==='left-outer'&&e.mainAccent);
 const right=original.lightEvents.find(e=>e.id==='right-outer'&&e.mainAccent);
 assert.notEqual(left.a,right.a);
 assert.equal(left.lampTiming.originalFrame,right.lampTiming.originalFrame);
 const report=Takes.select(song,settings,{original}).report;
 assert.equal(report.candidates[0].metrics.mainBeams,100);
 const stale={...original,lightEvents:original.lightEvents.map(cue=>cue===left?
   {...cue,lampTiming:{...cue.lampTiming,calibrationId:'stale'}}:cue)};
 const changed=selectorWith(()=>stale).select(song,settings,{original});
 assert.equal(changed.report.eligible,1);
 assert.equal(changed.report.candidates[1].metrics.mainBeams,87.5);
});

test('a muted attack, previous hold and combined aliases are judged from the final physical channels',()=>{
 const song=primaryFixture(),settings={dance:'off',mainBeamAccents:true,stepMs:20,
  outputEnabled:{'left-outer':false,'right-outer':false,'left-inner':false,'right-inner':false},
  manualCues:[
   {id:'left',outputId:'left-combined',value:0,start:1,end:1.24},
   {id:'right',outputId:'right-combined',value:0,start:1,end:1.24},
   {id:'hold',outputId:'right-combined',value:255,start:1.92,end:2.1}
  ]};
 const original=Engine.generate(song,settings),beams=original.choreography.lighting.mainBeams;
 assert.equal(beams.primary,'combined');
 assert.equal(beams.selected,4);
 assert.equal(beams.matched,3);
 assert.equal(beams.paired,2);
 assert.equal(beams.highlights.length,1);
 assert.ok(beams.targetFrames.slice(2).includes(beams.highlights[0]),'skip held or muted commands');
 assert.equal(beams.structural,1);
 const result=Takes.select(song,settings,{original});
 assert.equal(result.report.candidates[0].metrics.mainBeams,62.5);
 const single=Takes.select(song,{dance:'off',mainBeamAccents:true,outputEnabled:{'right-outer':false}});
 assert.equal(single.show.choreography.lighting.mainBeams.paired,0);
 assert.equal(single.show.choreography.lighting.mainBeams.enabledSides,1);
 assert.equal(single.report.candidates[0].metrics.mainBeams,100);
});

test('a challenger cannot erase a primary target, move one side or claim a different timestamp to improve its score',()=>{
 const song=primaryFixture(),settings={mainBeamAccents:true,dance:'off'},original=Engine.generate(song,settings);
 const changed=original.frames.slice(),frame=original.choreography.lighting.mainBeams.targetFrames[0];
 changed[frame*200]=0;
 const altered={...original,frames:changed};
 const result=selectorWith(()=>altered).select(song,settings,{original});
 assert.equal(result.report.eligible,1);
 for(const candidate of result.report.candidates.slice(1)){
  assert.equal(candidate.metrics.mainBeams,87.5);
  assert.match(candidate.reason,/main beam/);
 }
 // The allocator metadata is unchanged. Reading the real frame data must
 // also allow the better take to win when we reverse this comparison.
 const better=selectorWith(()=>original).select(song,settings,{original:altered});
 assert.equal(better.report.changed,true);
 assert.ok(better.report.improved.includes('mainBeams'));
 assert.equal(better.report.candidates[0].metrics.mainBeams,87.5);
 assert.equal(better.report.candidates[1].metrics.mainBeams,100);
});

test('legacy scores stay identical and unselected flashes never produce a beam score',()=>{
 const m=primaryFixture(),legacy=Takes.select(m,{dance:'off'}),off=Takes.select(m,{dance:'off',mainBeamAccents:false});
 assert.deepEqual(legacy.report,off.report);
 const noHits=Takes.select({...m,onsets:[]},{dance:'off',mainBeamAccents:true});
 for(const result of [legacy,noHits])for(const candidate of result.report.candidates){
  if(candidate.metrics)assert.equal('mainBeams' in candidate.metrics,false);
 }
});

test('each alternative is checked against the original timeline, even after it proposes fewer hits',()=>{
 const song=primaryFixture(),settings={mainBeamAccents:true,dance:'off'},original=Engine.generate(song,settings);
 const shorter=Engine.generate({...song,onsets:song.onsets.filter(o=>o.time!==3)},settings);
 assert.equal(shorter.choreography.lighting.mainBeams.selected,3);
 const result=selectorWith(()=>shorter).select(song,settings,{original});
 assert.equal(result.report.eligible,1);
 assert.equal(result.report.candidates[1].metrics.mainBeams,75);
 assert.match(result.report.candidates[1].reason,/main beam/);
 const crop=Engine.generate(song,{...settings,offsetMs:-1440});
 assert.deepEqual(crop.choreography.lighting.mainBeams.targetFrames,[28,78,128]);
});

test('best take ranks a recorded show using the saved analysis and keeps all selected attacks',()=>{
  const song=fixture(),settings={seed:2025,style:'festival',stepMs:20,dance:'expressive',semanticChoreography:true,
    vocalChoreography:true,motifEvolution:true,recurrenceAnalysis:true,analysisQuality:'precision'};
  const original=Engine.generate(song,settings),before=JSON.stringify({song,settings}),progress=[];
  const result=Takes.select(song,settings,{original,onProgress:f=>progress.push(f)});
  const {show,report}=result;
  assert.deepEqual(progress,[.25,.5,.75,1]);
  assert.equal(report.attempted,4);
  assert.equal(report.eligible,report.candidates.filter(c=>c.eligible).length);
  assert.ok(report.eligible>=2);
  assert.equal(report.changed,true);
  assert.ok(report.improved.length);
  assert.ok(report.reason.includes(report.candidates[report.winner].name));
  assert.equal(report.candidates[report.winner].score,Math.max(...report.candidates.filter(c=>c.eligible).map(c=>c.score)));
  assert.ok(report.candidates.every(c=>!c.eligible||c.score>=0&&c.score<=100));
  assert.equal(report.candidates[3].name,'Voice and bass');
  assert.ok(original.synchronization.matched>0);
  for(const role of ['vocals','bass'])assert.ok(show.synchronization.roles[role].matched>=original.synchronization.roles[role].matched);
  const hits=s=>s.synchronization.eventEvidence.filter(e=>e.realizationStatus==='matched')
    .map(e=>JSON.stringify([e.eventClass,e.desiredPerceptualTime,e.commandTime]));
  const selected=new Set(hits(show));
  for(const key of hits(original))assert.ok(selected.has(key),key);
  assert.equal(JSON.stringify({song,settings}),before);
  assert.equal(original.choreography.takeSelection,undefined);
  assert.equal(show.choreography.takeSelection,report);
  assert.equal(result.settings.analysisQuality,'precision');
  // Only one compact comparison report belongs in the saved project.
  assert.ok(JSON.stringify(report).length<4096);
  const restored=Engine.generate(song,JSON.parse(JSON.stringify(result.settings)));
  assert.deepEqual(Engine.fseq(show),Engine.fseq(restored));
});

for(const stepMs of [15,20])test('motion, locked sections, muted lights and edited tracks stay byte-exact at '+stepMs+' ms',()=>{
  const song=synthetic(),settings={
    stepMs,seed:19,offsetMs:35,enabled:{trunk:false},outputEnabled:{'right-inner':false},
    sectionOverrides:{1:{seed:212,style:'cinematic'}},
    manualCues:[{id:'headlight',outputId:'left-inner',value:255,start:1.4,end:1.6},
      {id:'cab',outputId:'rgb-dash',rgb:[20,40,65],start:3,end:4}],
    musicCues:[{id:'voice',role:'vocals',action:'accent',start:8,end:8.3}]
  };
  const base=Engine.generate(song,settings);
  const result=Takes.select(song,settings,{original:base}),again=Takes.select(song,settings);
  assert.deepEqual(result.report,again.report);
  assert.deepEqual(result.show.frames,again.show.frames);
  assert.deepEqual(result.settings.sectionOverrides[1],settings.sectionOverrides[1]);
  assert.deepEqual(result.settings.musicCues,settings.musicCues);
  assert.deepEqual(result.settings.manualCues,settings.manualCues);
  assert.equal(result.show.synchronization.manual[0].status,base.synchronization.manual[0].status);
  const begin=Math.floor(8000/stepMs)*200,end=Math.ceil(16035/stepMs)*200;
  assert.deepEqual(result.show.frames.subarray(begin,end),base.frames.subarray(begin,end));
  const channels=[3,4,35,36,37,38,39,40,41,46,185,186,187];
  for(let p=0;p<base.frames.length;p+=200){
    for(const ch of channels)assert.equal(result.show.frames[p+ch-1],base.frames[p+ch-1]);
    assert.equal(result.show.frames[p+3],0);
  }
  assert.ok(Engine.validate(result.show,song).valid);
});

test('equal scores, silence, protected sections and a fully muted exterior keep the current take',()=>{
  const song=synthetic(),settings={dance:'off',seed:1};
  const original=Engine.generate(song,settings);
  let count=0;
  const tied=selectorWith(()=>{count++;return original;}).select(song,settings,{original});
  assert.equal(count,3,'the already checked original was reused');
  assert.equal(tied.report.winner,0);
  assert.equal(tied.report.changed,false);
  assert.equal(tied.settings,settings);
  assert.deepEqual(tied.show.frames,original.frames);
  const off=Object.fromEntries(Engine.getCapabilities().outputs.filter(o=>o.kind==='light'&&o.available).map(o=>[o.id,false]));
  const muted=Takes.select(song,{...settings,outputEnabled:off});
  assert.equal(muted.report.attempted,1);
  assert.equal(muted.report.changed,false);
  const silent=Takes.select({...song,waveform:[0]},settings);
  assert.equal(silent.report.winner,0);
  assert.equal(silent.report.attempted,1);
  assert.ok(silent.show.frames.every(v=>v===0));
  const locked=Takes.select(song,{...settings,sectionOverrides:{0:{seed:1},1:{intensity:.6},2:{seed:3}}});
  assert.equal(locked.report.attempted,1);
  assert.match(locked.report.reason,/edited or locked/);
});

test('candidate errors and lower salience cannot overwrite a checked original',()=>{
  const song=synthetic(),settings={seed:7,dance:'off'},original=Engine.generate(song,settings);
  let i=0;
  const result=selectorWith(()=>{
    if(++i===1)throw Error('candidate compiler failure');
    if(i===2)return {...original,validation:{valid:false}};
    const sync=original.synchronization;
    return {...original,synchronization:{...sync,targets:{...sync.targets,highSalienceCollisionLoss:sync.targets.highSalienceCollisionLoss+1}}};
  }).select(song,settings,{original});
  assert.equal(result.report.eligible,1);
  assert.equal(result.report.changed,false);
  assert.deepEqual(result.show.frames,original.frames);
  assert.match(result.report.candidates[3].reason,/priority/);
  assert.ok(result.report.candidates.slice(1).every(row=>!row.eligible&&row.reason));
  const broken={...original,frames:original.frames.slice()};
  broken.frames[broken.frames.length-1]=255;
  assert.throws(()=>Takes.select(song,settings,{original:broken}),/invalid/);
  assert.throws(()=>selectorWith(()=>{throw Object.assign(Error('cancelled'),{name:'AbortError'});})
    .select(song,settings,{original}),/cancelled/);
});

test('identical match counts cannot hide a shifted attack or a damaged lock',()=>{
  const song=synthetic(),settings={sectionOverrides:{1:{seed:45}},musicCues:[{id:'v1',role:'vocals',action:'accent',start:8,end:8.3}]};
  const original=Engine.generate(song,settings);
  const sync=original.synchronization;
  assert.ok(sync.matched>0);
  let index=0;
  const result=selectorWith(()=>{
    if(++index===1)return {...original,synchronization:{...sync,eventEvidence:sync.eventEvidence.map(e=>({...e,commandTime:e.commandTime+.02}))}};
    if(index===2){
      const frames=original.frames.slice();frames[500*200+184]^=1;
      return {...original,frames};
    }
    return {...original,lightEvents:[]};
  }).select(song,settings,{original});
  assert.equal(result.report.eligible,1);
  assert.match(result.report.candidates[1].reason,/synchronized cue/);
  assert.match(result.report.candidates[2].reason,/edited section/);
  assert.match(result.report.candidates[3].reason,/musical attack/);
});

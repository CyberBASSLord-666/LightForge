'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'..'),runWorker=require('./worker-harness.cjs');
const Engine=require('../web/engine/show-engine.js'),Timeline=require('../web/analysis/semantic-timeline.js'),Salience=require('../web/analysis/salience.js'),Vocal=require('../web/analysis/vocal-semantics.js'),Recurrence=require('../web/analysis/recurrence.js');
const expressionKeys=['vocalSemanticEnrichment','recurrenceAnalysis','semanticChoreography','vocalChoreography','motifEvolution'];
function fixture(){
 const duration=24,beats=Array.from({length:48},(_,i)=>i*.5);
 return {analysisVersion:8,duration,bpm:120,beatConfidence:.94,beats,downbeats:beats.filter((_,i)=>i%4===0),beatDetails:beats.map((time,i)=>({time,confidence:.94,barPosition:i%4+1,localBpm:120})),waveform:Array(240).fill(.65),energy:Array(240).fill(.65),energyStep:.1,activityRanges:[{start:0,end:24}],
  sections:[{start:0,end:8,energy:.42,confidence:.92,recurrenceGroup:'repeat-a',repetitionIndex:0},{start:8,end:16,energy:.28,confidence:.92},{start:16,end:24,energy:.64,confidence:.92,recurrenceGroup:'repeat-a',similarity:.992,repetitionIndex:1}],phrases:[],onsets:[{time:1.2,strength:.8,band:'mid'}],impacts:[{time:16,strength:.9,kind:'transition'}],
  vocals:{available:true,presence:'detected',source:'separated-vocals',sourceSeparated:true,confidence:.94,phrases:[{start:1,end:4,releaseTime:3.8,confidence:.94,strength:.9,kind:'singing'}],notes:[{start:1.5,end:2.8,midi:60,confidence:.92,strength:.88},{start:3,end:3.7,midi:67,confidence:.92,strength:.88}],accents:[{time:1.2,kind:'syllabic-accent',confidence:.95,strength:.97,source:'separated-vocals'}],pitchContour:{step:.04,midi:[],confidence:[]},envelope:[],envelopeStep:.02},
  bassNotes:[{start:2,end:2.8,confidence:.96,strength:.94,midi:40}],bassAnalysis:{confidence:.96,phrases:[{start:2,end:2.8,confidence:.96,strength:.94}]}};
}
function harness(saved,analysis=fixture){
 const dom=new JSDOM(fs.readFileSync(path.join(root,'web/index.html'),'utf8'),{url:'https://lightforge.test/',runScripts:'outside-only'}),w=dom.window,d=w.document,calls=[];
 w.scrollTo=()=>{};w.requestAnimationFrame=()=>0;w.cancelAnimationFrame=()=>{};w.matchMedia=()=>({matches:true,addEventListener(){}});w.HTMLMediaElement.prototype.pause=function(){};w.HTMLMediaElement.prototype.load=function(){};Object.defineProperty(w.HTMLMediaElement.prototype,'readyState',{get:()=>4});
 w.VehiclePreview=class{render(){}setCamera(){}setStage(){}setQuality(){}resize(){}};
 Object.assign(w,{LightForgeVersion:require('../web/version.js'),ShowEngine:Engine,VehicleProfile:require('../web/engine/vehicle-profile.js'),MusicCues:require('../web/engine/music-cues.js'),LightForgeSemanticTimeline:Timeline,LightForgeMusicSalience:Salience,LightForgeVocalSemantics:Vocal,LightForgeRecurrence:Recurrence});
 w.ShowCompiler={generate:(music,settings)=>runWorker(path.join(root,'web/engine'),{action:'generate',music,settings}),restore:(compiled,music,settings)=>runWorker(path.join(root,'web/engine'),{action:'restore',compiled,music,settings})};
 w.MusicAnalyzer={analyze:async(_url,options)=>{calls.push(options);return analysis();}};
 w.Android={pickAudio(){},getBootstrap:()=>JSON.stringify({projects:[]}),saveProject:()=>true};w.fetch=async()=>({ok:true,json:async()=>structuredClone(saved)});
 w.eval(fs.readFileSync(path.join(root,'web/app.js'),'utf8'));
 return {dom,w,d,calls,app:w.LightForgeApp};
}
test('new shows enable expression while saved projects keep original frames and explicit off choices',async()=>{
 const raw=fixture(),h=harness({settings:{dance:'off',seed:17},music:raw});
 try{
  for(const key of expressionKeys)assert.equal(h.app.state.settings[key],true,'new Studio default '+key);
  await h.app.selectProject({id:'saved',duration:24,audioUrl:'song.wav',projectUrl:'project.json'});
  for(const key of expressionKeys)assert.equal(h.app.state.settings[key],false,'historical absence stays off '+key);
  const old=h.app.state.show.frames.slice(),originalMusic=JSON.stringify(h.app.state.music),baseline=Engine.generate(raw,h.app.state.settings);
  assert.deepEqual(Array.from(old),Array.from(baseline.frames));
  h.d.getElementById('musicalExpression').checked=true;await h.d.getElementById('musicalExpression').onchange();
  assert.equal(h.calls.length,0,'expression enrichment must never invoke model analysis');assert.equal(h.app.state.needAnalysis,false);assert.equal(h.app.state.analysisExecutionMode,'resume');
  const active=h.app.state.show,activeFrames=active.frames.slice();
  assert.equal(active.validation.valid,true);assert.equal(active.choreography.vocalChoreography.active,true);assert.equal(active.choreography.semanticStrategy.active,true);assert.equal(active.choreography.motifEvolution.active,true);
  assert.ok(active.choreography.vocalChoreography.applied.matchedEventCount>0);assert.ok(active.choreography.motifEvolution.appliedSectionCount>0);assert.notDeepEqual(Array.from(activeFrames),Array.from(old));
  assert.equal(Vocal.validate(h.app.state.music.vocalSemantics,h.app.state.music).valid,true);assert.equal(Recurrence.validate(h.app.state.music.recurrenceSidecar,h.app.state.music.semanticTimeline,h.app.state.music.recurrenceEvidence).valid,true);
  await h.app.undo();assert.deepEqual(Array.from(h.app.state.show.frames),Array.from(old));assert.equal(JSON.stringify(h.app.state.music),originalMusic);
  await h.app.redo();assert.deepEqual(Array.from(h.app.state.show.frames),Array.from(activeFrames));
  h.d.getElementById('musicalExpression').checked=false;await h.d.getElementById('musicalExpression').onchange();assert.deepEqual(Array.from(h.app.state.show.frames),Array.from(old));assert.equal(h.calls.length,0);
  await h.app.selectProject({id:'new',duration:24,audioUrl:'new.wav'},true);for(const key of expressionKeys)assert.equal(h.app.state.settings[key],true,'new project selects recommendations');
  await h.app.generate();assert.equal(h.calls.length,1);assert.equal(h.calls[0].vocalSemanticEnrichment,true);assert.equal(h.calls[0].recurrenceAnalysis,true);
 }finally{h.w.close();}
});
test('incomplete saved evidence requests resumable enrichment and keeps explicit opt-outs on restore',async()=>{
 const h=harness({settings:{dance:'off',vocalSemanticEnrichment:false,recurrenceAnalysis:false,vocalChoreography:false,semanticChoreography:false,motifEvolution:false},music:{...fixture(),analysisVersion:5}});
 try{
  await h.app.selectProject({id:'old',duration:24,audioUrl:'old.wav',projectUrl:'project.json'});
  assert.equal(h.d.getElementById('musicalExpression').checked,false);
  h.d.getElementById('musicalExpression').checked=true;await h.d.getElementById('musicalExpression').onchange();
  assert.equal(h.app.state.needAnalysis,true);assert.equal(h.app.state.analysisExecutionMode,'resume');assert.equal(h.calls.length,0);
 }finally{h.w.close();}
});
test('toggling a chroma-backed saved arrangement off and on preserves its exact recurrence and frames',async()=>{
 const music=fixture();music.sections=music.sections.map((section,index)=>({...section,energy:index===1?.34:.58,recurrenceGroup:undefined,similarity:0,repetitionIndex:0}));
 const chroma=[];for(let frame=0;frame<240;frame++)for(let bin=0;bin<12;bin++)chroma.push(bin===(frame>=80&&frame<160?5:0)?1:.015);
 music.semanticTimeline=Timeline.build(music);music.musicSalience=Salience.build(music.semanticTimeline);music.vocalSemantics=Vocal.build(music);music.vocalSemanticLinks=Vocal.linkTimeline(music.vocalSemantics,music.semanticTimeline);
 music.recurrenceEvidence=Recurrence.captureEvidence({...music,chroma,chromaStep:.1},music.semanticTimeline);music.recurrenceSidecar=Recurrence.build(music.semanticTimeline,music.recurrenceEvidence);
 const sidecar=music.recurrenceSidecar;music.recurrenceAnalysis={schemaVersion:1,enabled:true,cacheDomain:'recurrence',engineVersion:Recurrence.version,sidecarSchemaVersion:sidecar.schemaVersion,clock:sidecar.clock,duration:sidecar.duration,timelineFingerprint:sidecar.timelineFingerprint,evidenceFingerprint:sidecar.evidenceFingerprint};
 assert.equal(sidecar.summary.evidence.chromaEnergyMotifCount,1);assert.equal(music.chroma,undefined,'real worker stores chroma in the evidence receipt only');
 const h=harness({settings:{dance:'off',...Object.fromEntries(expressionKeys.map(key=>[key,true]))},music});
 try{
  await h.app.selectProject({id:'chroma',duration:24,audioUrl:'chroma.wav',projectUrl:'project.json'});const frames=h.app.state.show.frames.slice(),evidence=JSON.stringify(h.app.state.music.recurrenceEvidence);
  const toggle=h.d.getElementById('musicalExpression');toggle.checked=false;await toggle.onchange();toggle.checked=true;await toggle.onchange();
  assert.equal(JSON.stringify(h.app.state.music.recurrenceEvidence),evidence);assert.deepEqual(Array.from(h.app.state.show.frames),Array.from(frames));assert.equal(h.calls.length,0);
 }finally{h.w.close();}
});
function quickMixFixture(){
 const music=fixture();
 music.engine={quality:'quick'};
 delete music.vocals;delete music.bassNotes;delete music.bassAnalysis;
 music.sections=music.sections.map((s,i)=>({...s,energy:i===1?.34:.58,recurrenceGroup:undefined,similarity:0,repetitionIndex:0}));
 const chroma=Array.from({length:120*12},(_,i)=>i%12===(i>=40*12&&i<80*12?5:0)?1:.015);
 music.semanticTimeline=Timeline.build(music);music.musicSalience=Salience.build(music.semanticTimeline);
 music.recurrenceEvidence=Recurrence.captureEvidence({...music,chroma,chromaStep:.2},music.semanticTimeline);
 const sidecar=music.recurrenceSidecar=Recurrence.build(music.semanticTimeline,music.recurrenceEvidence);
 music.recurrenceAnalysis={schemaVersion:1,enabled:true,cacheDomain:'recurrence',engineVersion:Recurrence.version,sidecarSchemaVersion:1,clock:sidecar.clock,duration:sidecar.duration,timelineFingerprint:sidecar.timelineFingerprint,evidenceFingerprint:sidecar.evidenceFingerprint};
 assert.equal(sidecar.summary.evidence.chromaEnergyMotifCount,1);
 return music;
}
test('Quick Mix binds the last returning section to an odd playback sample count without losing chroma',async()=>{
 const music=quickMixFixture(),duration=(24*44100-1)/44100;
 const chroma=music.recurrenceEvidence.chroma;
 const h=harness(undefined,()=>structuredClone(music));
 try{
  await h.app.selectProject({id:'odd',duration,audioUrl:'odd.wav'},true);
  const {state}=h.app;
  state.settings.analysisQuality='quick';
  await h.app.generate();
  assert.equal(state.show.choreography.motifEvolution.appliedSectionCount,2);
  assert.equal(state.music.semanticTimeline.duration,duration);
  assert.equal(state.music.recurrenceEvidence.duration,duration);
  assert.equal(Recurrence.validate(state.music.recurrenceSidecar,state.music.semanticTimeline,state.music.recurrenceEvidence).valid,true);
  const frames=state.show.frames.slice();
  const toggle=h.d.getElementById('musicalExpression');
  toggle.checked=false;await toggle.onchange();toggle.checked=true;await toggle.onchange();
  assert.equal(state.music.recurrenceEvidence.chroma?.length,chroma.length);
  assert.deepEqual(state.music.recurrenceEvidence.chroma,chroma);
  assert.deepEqual(state.show.frames,frames);
  assert.equal(h.calls.length,1);
 }finally{h.w.close();}
});
test('saved Quick Mix only rebinds verified single-sample evidence when expression is re-enabled',async()=>{
 for(const change of ['none','chroma','energy','onset','clock']){
  const music=quickMixFixture(),duration=(24*44100-(change==='clock'?3:1))/44100;
  music.duration=duration;music.sections.at(-1).end=duration;
  if(change==='chroma')music.recurrenceEvidence.chroma[0]=.6;
  if(change==='energy')music.energy[0]=.6;
  if(change==='onset')music.onsets[0].time+=.02;
  const h=harness({settings:{analysisQuality:'quick',dance:'off'},music});
  try{
   await h.app.selectProject({id:'saved',duration,audioUrl:'odd.wav',projectUrl:'project.json'});
   const {state}=h.app;
   assert.equal(state.music.recurrenceEvidence.duration,24,'opening a saved input must not migrate it');
   const toggle=h.d.getElementById('musicalExpression');toggle.checked=true;await toggle.onchange();
   assert.equal(state.music.recurrenceEvidence.duration,duration);
   assert.deepEqual(state.music.recurrenceEvidence.chroma,change==='none'?music.recurrenceEvidence.chroma:null,change);
   assert.equal(h.calls.length,0);
  }finally{h.w.close();}
 }
});
test('optional recurrence limits leave completed vocal evidence usable without a neural rerun',async()=>{
 const h=harness({settings:{dance:'off'},music:fixture()});
 try{
  await h.app.selectProject({id:'bounded',duration:24,audioUrl:'bounded.wav',projectUrl:'project.json'});
  h.w.LightForgeRecurrence={...Recurrence,captureEvidence(){throw Error('Invalid energy evidence length');}};
  const toggle=h.d.getElementById('musicalExpression');toggle.checked=true;await toggle.onchange();
  assert.equal(h.calls.length,0);assert.equal(h.app.state.needAnalysis,false);assert.equal(h.app.state.show.validation.valid,true);assert.equal(h.app.state.show.choreography.vocalChoreography.active,true);
  assert.equal(h.app.state.music.recurrenceAnalysis.enabled,false);assert.equal(h.app.state.show.choreography.motifEvolution.active,false);assert.equal(h.app.state.music.recurrenceSidecar,undefined);
 }finally{h.w.close();}
});

test('new-project recommended settings activate instrumental hierarchy and preserve explicit expression opt-out',async()=>{
 // Real analyzer output includes validated semantic sidecars; no neural model is run here.
 const instrumental=()=>{const music=fixture();delete music.vocals;delete music.bassNotes;delete music.bassAnalysis;music.semanticTimeline=Timeline.build(music);music.musicSalience=Salience.build(music.semanticTimeline);return music;};
 const h=harness(undefined,instrumental);
 try{
  await h.app.selectProject({id:'new-instrumental',duration:24,audioUrl:'instrumental.wav'},true);
  for(const key of expressionKeys)assert.equal(h.app.state.settings[key],true,'actual app default '+key);
  await h.app.generate();
  const active=h.app.state.show;
  assert.equal(h.calls.length,1);assert.equal(active.validation.valid,true);
  assert.equal(active.choreography.semanticStrategy.active,true);
  assert.ok(active.choreography.semanticStrategy.hierarchy.boostedCandidateCount>0);
  assert.equal(active.stats.vocalCues,0);assert.equal(active.stats.bassNoteCues,0);
  const toggle=h.d.getElementById('musicalExpression');toggle.checked=false;await toggle.onchange();
  for(const key of expressionKeys)assert.equal(h.app.state.settings[key],false,'explicit opt-out '+key);
  assert.notEqual(h.app.state.show.choreography.semanticStrategy?.active,true);
  const legacyFrames=h.app.state.show.frames.slice();
  toggle.checked=true;await toggle.onchange();toggle.checked=false;await toggle.onchange();
  assert.deepEqual(Array.from(h.app.state.show.frames),Array.from(legacyFrames));
  assert.equal(h.calls.length,1,'toggle reuses analyzed evidence rather than rerunning models');
 }finally{h.w.close();}
});
test('main beams and Beat heatmap preserve old choices, recompose offline and undo without analysis',async()=>{
 const raw=fixture();
 raw.onsets=[.5,1,1.68,2,2.5,3].flatMap(time=>['bass','mid','high'].map(band=>({time,band,strength:1})));
 const h=harness({settings:{dance:'off',palette:'fire'},music:raw});
 try{
  const {state}=h.app,beam=h.d.getElementById('mainBeamAccents'),palette=h.d.getElementById('palette');
  assert.equal(beam.checked,true);
  assert.equal(palette.value,'heat');
  await h.app.selectProject({id:'saved',duration:24,audioUrl:'song.wav',projectUrl:'project.json'});
  assert.equal(beam.checked,false);
  assert.equal(palette.value,'fire');
  assert.equal(Object.hasOwn(state.settings,'mainBeamAccents'),false);
  const before=state.compiled.sha256;
  beam.checked=true;beam.onchange();
  const waitForRender=async()=>{
   const until=Date.now()+10000;
   while(state.composing&&Date.now()<until)await new Promise(resolve=>setTimeout(resolve,25));
   assert.equal(state.composing,false);
   assert.equal(state.show.validation.valid,true);
  };
  await waitForRender();
  assert.ok(state.show.lightEvents.some(cue=>cue.mainAccent));
  const after=state.compiled.sha256;
  assert.notEqual(after,before);
  palette.value='heat';palette.onchange();await waitForRender();
  assert.equal(state.show.settings.palette,'heat');
  assert.equal(h.d.getElementById('heatLegend').hidden,false);
  assert.notEqual(state.compiled.sha256,after);
  assert.equal(state.needAnalysis,false);
  assert.equal(h.calls.length,0);
  await h.app.undo();assert.equal(state.compiled.sha256,after);
  await h.app.undo();assert.equal(state.compiled.sha256,before);
  assert.equal(beam.checked,false);assert.equal(palette.value,'fire');
 }finally{h.w.close();}
});
test('custom heatmap edits preview locally, persist on commit and restore exactly on undo and reset',async()=>{
 const h=harness({settings:{dance:'off',palette:'heat'},music:fixture()});
 try{
  const {state}=h.app,get=id=>h.d.getElementById(id);
  await h.app.selectProject({id:'saved',duration:24,audioUrl:'song.wav',projectUrl:'project.json'});
  const before=state.compiled.sha256;
  assert.equal(get('resetHeat').hidden,true);
  const initial=get('heatGradient').style.backgroundImage;
  const waitForRender=async()=>{
   const until=Date.now()+10000;
   while(state.composing&&Date.now()<until)await new Promise(resolve=>setTimeout(resolve,25));
   assert.equal(state.composing,false);
   assert.equal(state.show.validation.valid,true);
  };
  const picker=get('heatBeat');
  picker.value='#20e6ff';picker.oninput();
  assert.notEqual(get('heatGradient').style.backgroundImage,initial);
  assert.equal(state.compiled.sha256,before);
  assert.equal(state.settings.heatColors,undefined);
  picker.onchange();await waitForRender();
  const after=state.compiled.sha256;
  assert.notEqual(before,after);
  assert.equal(state.settings.heatColors[1],'#20e6ff');
  assert.equal(h.app.projectJson().settings.heatColors[1],'#20e6ff');
  assert.equal(get('resetHeat').hidden,false);
  get('resetHeat').click();await waitForRender();
  assert.equal(state.compiled.sha256,before);
  assert.equal(state.settings.heatColors,undefined);
  assert.equal(picker.value,Engine.defaultHeatColors[1]);
  await h.app.undo();assert.equal(state.compiled.sha256,after);
  assert.equal(picker.value,'#20e6ff');
  await h.app.undo();assert.equal(state.compiled.sha256,before);
  assert.equal(state.needAnalysis,false);assert.equal(h.calls.length,0);
 }finally{h.w.close();}
});

'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
require('../web/analysis/dsp.js');
require('../web/analysis/bass-notes.js');
const kit=require('../web/analysis/percussion.js');
const Timeline=require('../web/analysis/semantic-timeline.js'),Salience=require('../web/analysis/salience.js');
const Engine=require('../web/engine/show-engine.js');
const SR=22050;
function readerFor(duration,events){
 const pcm=new Float32Array(Math.ceil(SR*duration)),reads=[];
 let seed=5602;
 const noise=()=>{seed=Math.imul(seed,1664525)+1013904223|0;return seed/2147483648;};
 for(const [start,kind,length=.36,freq=440] of events){
  let prev=0;
  for(let i=0;i<SR*length;i++){
   const t=i/SR,n=noise(),h=n-prev,phase=2*Math.PI*t;
   let a=0;
   switch(kind){
    case 'kick':a=Math.sin(phase*54+12*(1-Math.exp(-50*t)))*Math.exp(-17*t)+n*.2*Math.exp(-200*t);break;
    case 'snare':a=.5*n*Math.exp(-20*t)+Math.sin(phase*196)*.46*Math.exp(-36*t);break;
    case 'hat':a=.42*h*Math.exp(-48*t);break;
    case 'crash':a=.38*h*Math.exp(-4*t);break;
    case 'tone':a=(Math.sin(phase*freq)+.25*Math.sin(phase*freq*2))*.4;break;
    case 'noise':a=.5*n;break;
    default:throw Error('Unknown fixture');
   }
   pcm[i+Math.round(SR*start)]+=a;prev=n;
  }
 }
 return {duration,reads,async mono22050(start,count){
  reads.push([start,count]);
  const out=new Float32Array(count);
  out.set(pcm.subarray(Math.max(0,start),Math.min(pcm.length,start+count)),Math.max(0,-start));
  return out;
 }};
}
const attacks=[[.101,'kick'],[.502,'snare'],[.905,'hat'],[1.31,'crash']];
const song=[...attacks,[2,'tone',.51,63],[2.6,'tone',.6,440],[3.39,'snare'],[3.53,'snare'],[3.66,'snare'],[3.8,'snare']];
async function detect(reader,chunkFrames=500){
 const duration=reader.duration,tracker=kit.create({duration});
 const bass=await LightForgeBass.analyze(reader,{},{chunkFrames,onAccompaniment:tracker.consume});
 const result={duration,...tracker.finish(bass.notes)};
 assert.ok(kit.valid(result));
 return {bass,result};
}
test('accompaniment transients, cymbal decay, roll and melody share the exact bass reads',async()=>{
 const reader=readerFor(4.03,song),baseline=readerFor(4.03,song);
 const {bass,result}=await detect(reader);
 const baseBass=await LightForgeBass.analyze(baseline,{});
 assert.deepEqual(bass,baseBass);assert.deepEqual(reader.reads,baseline.reads);
 assert.equal(bass.notes.length,1);assert.ok(Math.abs(bass.notes[0].frequency-63)<.5);
 const {percussionAnalysis:drums,leadAnalysis:lead}=result;
 assert.equal(drums.sourceSeparated,false);assert.equal(drums.inputStemSeparated,true);
 assert.equal(drums.inputStem,'accompaniment');assert.equal(drums.instrumentSeparated,false);
 assert.deepEqual(drums.events.map(e=>e.kind),['kick','snare','hat','crash','snare','fill','snare','snare','snare']);
 for(const [t,kind] of attacks){
  const hit=drums.events.find(e=>e.kind===kind);
  assert.ok(Math.abs(hit.time-t)<.011,kind);assert.ok(hit.confidence>.65&&hit.estimated);
 }
 const fill=drums.events.find(e=>e.kind==='fill');
 assert.ok(Math.abs(fill.time-3.39)<.011&&Math.abs(fill.duration-.27)<.011);
 assert.equal(lead.notes.length,1);
 assert.ok(Math.abs(lead.notes[0].midi-69)<.1&&Math.abs(lead.notes[0].start-2.6)<.03);
 const split=await detect(readerFor(4.03,song),7);
 assert.deepEqual(split.result,result,'Moving every read boundary must preserve even sub-frame confidence and timing');
});
test('different sample phases preserve independent drum classes, and stable tones stay tonal',async()=>{
 for(const kind of ['kick','snare','hat','crash','noise','tone']){
  const fixture=Array.from({length:6},(_,j)=>[.1+.503*j,kind,.42,80]);
  const {result}=await detect(readerFor(3.3,fixture),89);
  assert.deepEqual(result.percussionAnalysis.events.map(e=>e.kind),
    ['tone','noise'].includes(kind)?[]:Array(6).fill(kind),kind);
 }
 const quiet=(await detect(readerFor(3,[]))).result;
 assert.deepEqual(quiet.percussionAnalysis.events,[]);assert.deepEqual(quiet.leadAnalysis.notes,[]);
 // A truncated hold, a sustained noisy sound, and the beginning of a crash
 // lack enough real signal to establish a decay. EOF padding must not count.
 for(const [time,kind] of [[.91,'tone'],[.93,'noise'],[.95,'crash']]){
  const ending=(await detect(readerFor(1,[[time,kind,.5,64]]))).result;
  assert.deepEqual(ending.percussionAnalysis.events,[],kind);
 }
});
test('a lead coincident with a bass harmonic is suppressed and invalid streams fail closed',async()=>{
 const tracker=kit.create({duration:2});
 const r=readerFor(2,[[.2,'tone',1,440]]);
 await LightForgeBass.analyze(r,{},{onAccompaniment:tracker.consume});
 assert.deepEqual(tracker.finish([{start:.2,end:1.2,frequency:110}]).leadAnalysis.notes,[]);
 assert.throws(()=>tracker.finish(),/Incomplete/);
 const partial=kit.create({duration:2});
 assert.throws(()=>partial.consume(new Float32Array(2048),-1024,1,2),/Invalid/);
 assert.throws(()=>partial.finish(),/Incomplete/);
 const corrupt=new Float32Array(2048);corrupt[1024]=NaN;
 assert.throws(()=>partial.consume(corrupt,-1024,0,1),/Corrupt/);
});
test('simultaneous strikes remain distinct while ambiguous chords do not invent a lead',async()=>{
 const mixture=[[.1,'kick'],[.1,'hat'],[.5,'kick'],[.5,'snare'],[1.1,'kick'],[1.1,'crash'],
  [2,'tone',1.5,329.6],[2,'tone',1.5,440]];
 const {result}=await detect(readerFor(4,mixture));
 assert.deepEqual(result.percussionAnalysis.events.map(e=>e.kind),['kick','hat','kick','snare','kick','crash']);
 assert.deepEqual(result.leadAnalysis.notes,[]);
});
function musicFor(result){
 const duration=result.duration,beats=Array.from({length:Math.floor(duration*2)},(_,i)=>i/2);
 return {...result,waveform:Array(300).fill(.8),bpm:120,beatConfidence:.9,beats,
  sections:[{start:0,end:duration,label:'Peak',energy:.86}],activityRanges:[{start:0,end:duration}]};
}
test('accompaniment drum estimates stay secondary even when bass coincides',async()=>{
 const {result}=await detect(readerFor(4.03,song));
 const music=musicFor(result);
 music.bassNotes=[{start:.1,end:.4,confidence:.94,frequency:65,strength:.85}];
 const timeline=Timeline.build(music),salience=Salience.build(timeline);
 const drums=timeline.events.filter(x=>x.source==='drums');
 assert.ok(drums.some(x=>x.type==='kick_bass_coincidence'));
 assert.equal(timeline.summary.percussion.acceptedEventCount,result.percussionAnalysis.events.length);
 assert.ok(drums.every(x=>x.salience<=.41&&x.estimated));
 const ids=new Set(drums.map(x=>x.id));
 assert.ok(salience.events.filter(x=>ids.has(x.id)).every(x=>x.score<=.41));
 assert.equal(salience.summary.context.evidence.percussion,0);
 const plain=Timeline.build({...music,percussionAnalysis:null});
 assert.deepEqual(timeline.events.filter(x=>x.source!=='drums').map(x=>[x.id,x.salience]),
  plain.events.map(x=>[x.id,x.salience]),'The backing track cannot count as both a bass and a separate drum stem');
 const sparse=Timeline.build({duration:60,percussionAnalysis:music.percussionAnalysis});
 assert.equal(Salience.build(sparse).summary.context.profile,'sparse');
});
test('dedicated lanes preserve every existing lamp command and manual cue at 15 and 20 ms',async()=>{
 const pattern=[[.243,'kick'],[.783,'snare'],[1.25,'hat'],[1.727,'crash'],[2.262,'tone',.42,440],
  [3.23,'snare'],[3.35,'snare'],[3.49,'snare'],[3.62,'snare'],[4.25,'kick']];
 const music=musicFor((await detect(readerFor(5,pattern))).result);
 const baseline={dance:'off',style:'festival',seed:2025,offsetMs:20,manualCues:[
  {id:'quiet-brake',outputId:'brakes',start:.1,end:.48,value:0}
 ]};
 for(const stepMs of [15,20]){
  const base=Engine.generate(music,{...baseline,stepMs});
  const detailed=Engine.generate(music,{...baseline,stepMs,instrumentDetail:true});
  assert.ok(detailed.validation.valid);assert.equal(base.choreography.lighting.instruments,undefined);
  const detail=detailed.choreography.lighting.instruments;
  assert.ok(detail.active);assert.deepEqual(Object.keys(detail.accepted).filter(k=>detail.accepted[k]===0),[]);
  const accents=detailed.lightEvents.filter(x=>x.instrument);
  for(const e of accents){
   assert.ok(Math.abs(e.actualStart-e.sourceEventTime-.02)<=stepMs/2000+1e-6);
   assert.ok(e.estimated);assert.ok(e.sourceConfidence>.6);
   assert.ok(!(e.id==='brakes'&&e.start<.48));
   for(const ch of Engine.getCapabilities().outputs.find(o=>o.id===e.id).channels){
    assert.equal(detailed.frames[e.a*200+ch-1],255);
    if(e.a>0)assert.equal(detailed.frames[(e.a-1)*200+ch-1],0);
   }
  }
  const inherited=detailed.lightEvents.filter(e=>!e.instrument);
  assert.deepEqual(inherited,base.lightEvents);
  for(let i=0;i<base.frames.length;i++)if(base.frames[i]!==0&&base.frames[i]!==detailed.frames[i])assert.fail('Changed protected frame '+i);
  const disabled=Engine.generate(music,{...baseline,stepMs,instrumentDetail:false});
  assert.deepEqual(disabled.frames,base.frames);
  const legacy=Engine.generate({...music,percussionAnalysis:{source:'mix-feature-estimate',events:music.percussionAnalysis.events},leadAnalysis:null},
    {...baseline,stepMs,instrumentDetail:true});
  assert.deepEqual(legacy.frames,base.frames);
 }
});
test('activity, muted lamps, weak evidence and manually dark ranges block automatic decoration',async()=>{
 const music=musicFor((await detect(readerFor(4.03,song))).result);
 const s={dance:'off',instrumentDetail:true};
 const muted=Object.fromEntries(Engine.getCapabilities().outputs.filter(o=>o.kind==='light'&&o.available).map(o=>[o.id,false]));
 assert.equal(Engine.generate(music,{...s,outputEnabled:muted}).lightEvents.length,0);
 const hat={...music,leadAnalysis:null,percussionAnalysis:{...music.percussionAnalysis,events:music.percussionAnalysis.events.filter(x=>x.kind==='hat')}};
 assert.ok(Engine.generate(hat,s).lightEvents.some(x=>x.instrument==='hat'));
 const slow=Object.fromEntries(['left-repeater','left-front-turn'].map(id=>[id,{activationLatencyMs:75,minimumUsefulDurationMs:200}]));
 const calibrated=Engine.generate(hat,{...s,vehicleTimingCalibration:{version:1,enabled:true,calibrationId:'slow-lamps',outputs:slow}});
 assert.equal(calibrated.lightEvents.filter(x=>x.instrument).length,0,'No decoration can override an optical minimum pulse');
 const quiet=Engine.generate({...music,activityRanges:[{start:3.93,end:4.03}]},s);
 assert.equal(quiet.lightEvents.filter(x=>x.instrument).length,0);
 const weak=structuredClone(music);
 for(const x of [...weak.percussionAnalysis.events,...weak.leadAnalysis.notes])x.confidence=.1;
 assert.equal(Engine.generate(weak,s).lightEvents.filter(x=>x.instrument).length,0);
});
test('production worker enables instrument detail explicitly, restores it and invalidates malformed drum checkpoints',async()=>{
 const messages=[],imports=[],writes=[],invalidated=[];
 const reader=readerFor(4.03,song);
 const dir=path.join(__dirname,'../web/analysis'),worker=fs.readFileSync(path.join(dir,'worker.js'),'utf8');
 const context=vm.createContext({
  URL,performance,location:{href:'https://lightforge.invalid/analysis/worker.js'},
  postMessage:value=>messages.push(value),
  importScripts:(...files)=>{
   imports.push(...files);
   if(files.includes('percussion.js'))vm.runInContext(fs.readFileSync(path.join(dir,'percussion.js'),'utf8'),context);
  },
  fetch:async()=>({json:async()=>({precision:{},balanced:{},frontend:{}})}),
  ort:{env:{wasm:{}}},navigator:{hardwareConcurrency:4},
  LightForgeDSP,LightForgeBass,
  LightForgeStemRouting:require('../web/analysis/stem-routing.js'),
  LightForgeSemanticTimeline:Timeline,LightForgeMusicSalience:Salience,
  LightForgeStemCache:{readers:async()=>({accompaniment:reader})},
  LightForgeAnalysisStore:{open:async()=>({
   read:async()=>writes.length?structuredClone(writes.at(-1)):null,
   write:async(stage,value)=>writes.push(structuredClone(value)),
   invalidate:async names=>invalidated.push(Array.from(names))
  })}
 });
 context.self=context;
 vm.runInContext(worker,context,{filename:'worker.js'});
 async function analyze(instrumentDetail){
  const value=musicFor({duration:reader.duration,vocals:{warnings:[],transcription:{}},warnings:[],
   stemCache:{key:'stem-12345678-1234-1234-1234-123456789abc'},separation:{modelId:'unit'}});
  await context.self.onmessage({data:{stage:'bass',options:{instrumentDetail},value}});
  const response=messages.at(-1);
  assert.equal(response.type,'result',response.stack||response.message);
  return response;
 }
 const baseline=await analyze(false);
 assert.equal(baseline.value.percussionAnalysis,undefined);
 assert.equal(imports.includes('percussion.js'),false);
 const enabled=await analyze(true);assert.ok(kit.valid(enabled.value));
 assert.ok(imports.includes('percussion.js'));assert.equal(enabled.restored,false);
 assert.equal(enabled.value.semanticTimeline.summary.percussion.acceptedEventCount,9);
 assert.deepEqual(enabled.value.bassNotes,baseline.value.bassNotes);
 const count=reader.reads.length;
 const restored=await analyze(true);
 assert.equal(restored.restored,true);assert.equal(reader.reads.length,count);
 assert.deepEqual(structuredClone(restored.value.percussionAnalysis),structuredClone(enabled.value.percussionAnalysis));
 writes.at(-1).percussionAnalysis.events[0].confidence=1.01;
 const repaired=await analyze(true);
 assert.ok(kit.valid(repaired.value));assert.equal(repaired.restored,false);
 assert.ok(reader.reads.length>count);
 assert.deepEqual(invalidated.at(-1),['bass','recurrence']);
});

'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const Engine=require('../web/engine/show-engine.js');
const Takes=require('../web/engine/take-selection.js');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');

// Use real profile grouping and settings, with small controlled command tracks.
// The reference is the same for each candidate, as in the compiler worker.
function fixture(stepMs=20){
  const duration=8;
  const music={duration,bpm:120,beats:Array.from({length:16},(_,i)=>i*.5),energy:[.75],waveform:[.85],
    sections:[{start:0,end:4,energy:.7},{start:4,end:8,energy:.8}],onsets:[]};
  const show=Engine.generate(music,{stepMs,dance:'off'});
  show.frames.fill(0);
  show.lightEvents=[];
  const pulse=(ch,f,frames,value=255)=>{
    for(let i=f;i<f+frames;i++)show.frames[i*show.channels+ch-1]=value;
  };
  const hit=(f,strength=.95)=>music.onsets.push({time:f*stepMs/1000,strength,band:'bass'});
  const score=()=>Takes.select(music,{}, {original:show}).report.candidates[0].metrics;
  return {music,show,hit,pulse,score};
}

for(const stepMs of [15,20])test('one-frame matching is independent of layers and ramp command changes at '+stepMs+' ms',()=>{
  const {hit,pulse,score}=fixture(stepMs);
  hit(10);hit(11,.8);hit(10);hit(30);hit(50);hit(70);
  pulse(23,9,7);pulse(24,9,7); // a single early bilateral attack
  pulse(5,31,7);            // one frame late
  pulse(7,42,8,178);pulse(9,50,4); // same physical lamp remains on
  pulse(6,61,9,204);pulse(6,70,5); // change from fade to instant on
  assert.equal(score().alignment,50);
});
test('calibration is counted once on the musical clock, invalid offsets get no credit',()=>{
  const {show,hit,pulse,score}=fixture();
  show.settings={...show.settings,applyLampTiming:true,vehicleTimingCalibration:{
    version:1,enabled:true,calibrationId:'ok',outputs:{'left-outer':{activationLatencyMs:100}}}};
  pulse(1,15,6);hit(20);
  const lampTiming={activationLatencyMs:100,advanceFrames:5,originalFrame:20,calibrationId:'ok'};
  show.lightEvents.push({id:'left-outer',a:15,b:21,lampTiming});
  assert.equal(score().alignment,100);
  hit(15);
  assert.equal(score().alignment,50);
  lampTiming.calibrationId='wrong';
  hit(25);
  assert.equal(score().alignment,33.33);
});
test('flash spacing uses physical boolean holds and rests, with no penalty for continuous ramps',()=>{
  const {pulse,score}=fixture();
  pulse(3,2,1,178);pulse(3,3,1,26);pulse(3,4,1);
  assert.equal(score().spacing,null);
  pulse(23,12,5);pulse(23,18,5);
  assert.equal(score().spacing,73.33); // 100, 20 and 100 ms
  pulse(24,12,5);pulse(24,22,5);
  assert.equal(score().spacing,86.67);
  assert.equal(score().alignment,null);
});
test('a returning phrase tolerates a mirror and detects a shift to other fixtures',()=>{
  const {show,pulse,score}=fixture();
  for(const s of show.sections)s.recurrenceGroup='refrain';
  assert.equal(score().phrasing,null);
  pulse(23,25,10);pulse(24,225,10);
  assert.equal(score().phrasing,100);
  show.frames.fill(0,200*show.channels);
  pulse(1,225,10);
  assert.equal(score().phrasing,0);
  show.sections[1].recurrenceGroup='bridge';
  assert.equal(score().phrasing,null);
});
test('a new short-gap re-strike disqualifies an otherwise valid alternative',()=>{
  const {music,show,pulse}=fixture();
  pulse(23,20,5);
  const scope={ShowEngine:{...Engine,generate(){
    const frames=show.frames.slice();
    for(let f=26;f<33;f++)frames[f*200+22]=255;
    return {...show,frames};
  }},SectionTakes:require('../web/engine/section-takes.js'),LightPlanner:require('../web/engine/light-planner.js')};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../web/engine/take-selection.js'),'utf8'),scope);
  const result=scope.TakeSelection.select(music,{}, {original:show});
  assert.equal(result.report.eligible,1);
  assert.match(result.report.candidates[1].reason,/40 ms/);
});

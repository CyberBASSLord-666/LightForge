'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../web/engine/show-engine.js'),V=require('../web/engine/vehicle-profile.js');
const D=require('../play/scnet-dynamics.js'),Q=require('../play/scnet-qa.js');
const {arrangementMetrics}=require('../qa/show-comparison/arrangement-metrics.cjs');
const settings={sourceAccents:true,nativeAccents:true,mainBeamAccents:true,dance:'off',palette:'heat',
  style:'festival',stepMs:20,motifEvolution:true,seed:42};
function fixture(){
  const duration=40,beats=Array.from({length:80},(_,i)=>i/2);
  const times=beats.flatMap(t=>[t+.1,t+.3]);
  return {duration,engine:{quality:'quick'},beats,downbeats:beats.filter((_,i)=>i%4===0),beatConfidence:.94,bpm:120,
    waveform:[.9],energyStep:.02,energy:Array.from({length:2000},(_,f)=>f<900?.39:f<1000?.39+.005*(f-900):.9),
    sections:[{start:0,end:20,energy:.39},{start:20,end:40,energy:.9}],
    impacts:[{time:20,strength:.97},{time:34,strength:.95}],
    onsets:beats.flatMap(time=>[{time,band:'bass',strength:.97},
      {time:time+.1,band:'mid',strength:.72},{time:time+.3,band:'high',strength:.76}]),
    scnet:{provider:Q.PROVIDER,motifRouting:'paired-v3',arrangement:'arc-v2'},
    nativeCues:{version:1,rate:44100,frames:44100*duration,lanes:226,provider:Q.PROVIDER,
      events:[[4410,1,700,0]],melody:times.filter((_,i)=>i%7===0).map((t,i)=>[Math.round(t*44100),7,820,52+i%5*3,600])}};
}
const render=(song,overrides={})=>E.generate(song,{...settings,...overrides});
const protectedCues=show=>show.lightEvents.filter(c=>c.sourceAccent||c.mainAccent||c.role||c.instrument||
  c.fade||c.release||c.kind==='movement arrival').map(c=>[c.id,c.a,c.b,c.kind]);
const positions=Object.fromEntries(V.outputs.map(o=>[o.id,o.channels]));
function verify(before,after){
  assert.deepEqual(protectedCues(after),protectedCues(before));
  assert.equal(after.stats.lightCues,after.lightEvents.length);
  assert.equal(after.choreography.lighting.acceptedCues,after.lightEvents.length);
  const pairs=new Map();
  for(const cue of after.lightEvents){
    if(cue.bilateralGroup)pairs.set(cue.bilateralGroup,1+(pairs.get(cue.bilateralGroup)||0));
    for(const ch of positions[cue.id]){
      assert(after.frames[cue.a*200+ch-1]);
      if(!cue.fade&&!cue.release){
        for(let f=cue.a;f<cue.b;f++)assert.equal(after.frames[f*200+ch-1],255);
      }
    }
  }
  assert([...pairs.values()].every(n=>n===2));
  for(let i=0;i<after.frames.length;i++){
    if(i%200>=30||i%200<=1){assert.equal(before.frames[i],after.frames[i]);continue;}
    if(after.frames[i]&&(!i||!after.frames[i-200]))assert(before.frames[i]&&!before.frames[i-200]);
    if(i%200===2&&!before.frames.subarray(i-2,i+28).some(Boolean))
      assert(!after.frames.subarray(i-2,i+28).some(Boolean));
  }
  assert(after.frames.subarray(-200).every(x=>!x));
}
test('a build, a short rest and a full landing preserve the melody and both main beams',()=>{
  const music=fixture(),before=render(music),after=structuredClone(before);
  D.apply(after,music);
  verify(before,after);
  const a=arrangementMetrics(before,music),b=arrangementMetrics(after,music);
  const stats=after.choreography.lighting.arrangement;
  assert(stats.builds&&stats.removedCues&&stats.saved>=0,JSON.stringify(stats));
  assert(b.starts<a.starts);
  assert.equal(a.pairedHits50,b.pairedHits50);
  assert(b.lift>a.lift,JSON.stringify({a,b}));
  assert(b.arrivalLift>=a.arrivalLift);
  const again=render(music);
  D.apply(again,music);
  assert.deepEqual(again.frames,after.frames);
});
test('edits, offsets, custom clocks, calibration and missing evidence bypass the arrangement',()=>{
  const music=fixture(),original=render(music);
  for(const change of [{manualCues:[{}]},{vocalRegions:[{}]},{offsetMs:20},{musicCues:[{}]},
      {vehicleTimingCalibration:{enabled:true}},{nativeAccents:false},{sourceAccents:false}]){
    const show=structuredClone(original);Object.assign(show.settings,change);D.apply(show,music);
    assert.deepEqual(show.frames,original.frames);
    assert.equal(show.choreography.lighting.arrangement,undefined);
  }
  for(const input of [{...music,energy:[]},{...music,scnet:{provider:Q.PROVIDER,motifRouting:'paired-v2'}}]){
    const show=structuredClone(original);D.apply(show,input);
    assert.deepEqual(show,original);
  }
  const shifted=structuredClone(original);shifted.stepMs=15;D.apply(shifted,music);
  assert.deepEqual(shifted.frames,original.frames);
  const stale={...music,scnet:{...music.scnet,arrangement:'future'}};
  assert.throws(()=>D.apply(original,stale),/Unsupported arrangement/);
});
test('section locks and overrides keep ownership and a disabled lamp never relights',()=>{
  const music=fixture();
  for(const override of [{seed:15},{style:'pulse'}]){
    const show=render(music,{sectionOverrides:{0:override},outputEnabled:{'left-repeater':false}});
    const before=structuredClone(show);D.apply(show,music);
    assert.deepEqual(show.frames.subarray(0,200000),before.frames.subarray(0,200000));
    for(let f=0;f<show.frameCount;f++)assert.equal(show.frames[f*200+20],0);
  }
});

test('the backing pass can spend only the exact time recovered by arc-v2, including linked outputs',()=>{
  const music=D.configure(fixture(),true),show=render(music),before=structuredClone(show);
  D.apply(show,music);
  const count=buffer=>buffer.reduce((total,byte,i)=>total+Number(i%200<30&&byte>=128),0);
  const remaining=count(before.frames)-count(show.frames);
  assert(remaining>=0);
  assert.equal(remaining,show.choreography.lighting.backingDynamics.saved);
  verify(before,show);
  const legacy={...music,scnet:{...music.scnet,arrangement:'arc-v1'}};
  const old=render(legacy);D.apply(old,legacy);
  assert.equal(D.allowance(old),0);
  assert.equal(old.choreography.lighting.arrangement.profile,'arc-v1');
  assert.throws(()=>D.verify(show.frames,show.frames,[],-1));
});

test('when a measured beat has several copies the exact rhythm identity survives on the same frame',()=>{
  const music=fixture(),show=render(music);
  for(const c of show.lightEvents)if(Number.isFinite(c.rhythmAnchorTime)){
    c.semanticRhythmAttack=true;
    c.semanticTier='primary';
  }
  const keys=s=>new Set(s.lightEvents.filter(c=>c.semanticRhythmAttack).map(c=>c.rhythmAnchorTime+'/'+c.a));
  const before=keys(show);
  assert(before.size>20);
  D.apply(show,music);
  assert.deepEqual(keys(show),before);
  assert(show.choreography.lighting.arrangement.narrowed>0);
});

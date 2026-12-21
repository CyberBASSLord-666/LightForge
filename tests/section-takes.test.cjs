'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const engine=require('../web/engine/show-engine.js');
const takes=require('../web/engine/section-takes.js');
const recorded=require('../qa/release-1.6.0/actual-music-user-glass-prefix64-analysis.json');
const fingerprint=show=>createHash('sha256').update(show.frames).digest('hex');
const settings={style:'festival',dance:'expressive',seed:2025,stepMs:20,movementDensity:.2,semanticChoreography:true,vocalChoreography:true};
const timeline=require('../web/analysis/semantic-timeline.js').build(recorded);
const glass={...recorded,semanticTimeline:timeline,musicSalience:require('../web/analysis/salience.js').build(timeline)};
const fixtures=()=>{
  const duration=22,beats=Array.from({length:44},(_,i)=>.012+i*.5);
  return {duration,bpm:120,beatConfidence:.95,beats,downbeats:beats.filter((_,i)=>i%4===0),
    waveform:Array(1100).fill(.8),activityRanges:[{start:0,end:11.1},{start:12.1,end:duration}],
    sections:[{start:0,energy:.6},{start:4.033,energy:.91},{start:17.011,energy:.72}],
    onsets:beats.map(time=>({time:time+.25,strength:.92,band:'high'})),
    impacts:[{time:8.012,strength:.98,kind:'impact'}]};
};
function exactOutside(before,after,section){
  const first=Math.ceil(section.start*1000/before.stepMs-1e-8);
  const last=Math.ceil(section.end*1000/before.stepMs-1e-8);
  assert.ok(Buffer.from(before.frames.subarray(0,200*first)).equals(after.frames.subarray(0,200*first)));
  assert.ok(Buffer.from(before.frames.subarray(200*last)).equals(after.frames.subarray(200*last)));
}
function regenerate(music,original,section,intent,variation=0){
  const options=takes.settingsFor(original.settings,section,intent,variation);
  const after=engine.generate(music,JSON.parse(JSON.stringify(options)));
  assert.ok(after.validation.valid);
  exactOutside(original,after,section);
  return after;
}

test('all six directions can be auditioned from one saved analysis, preserving source attacks and other sections',()=>{
  const base=engine.generate(glass,settings),peak=base.sections[2],first=fingerprint(base);
  assert.ok(base.synchronization.selected>0);
  assert.deepEqual(takes.intents.map(item=>item.id),['variation','dramatic','vocals','bass','movement','calm']);
  for(const {id} of takes.intents){
    const next=regenerate(glass,base,peak,id);
    const report=next.sections[2].take;
    assert.equal(report.intent,id);
    assert.ok(report.changedFrames>0,id+' changed no frames');
    assert.equal(takes.assertIsolated(base,next,peak),report.changedFrames);
    assert.equal(next.synchronization.matched,base.synchronization.matched);
    assert.equal(next.synchronization.selected,base.synchronization.selected);
    assert.deepEqual(next.synchronization.roles,base.synchronization.roles);
    assert.equal(next.choreography.lighting.acceptedCues,next.lightEvents.length);
    assert.equal(next.validation.synchronization,next.synchronization);
    assert.equal(next.choreography.quality.validInput,true);
    if(id==='calm')assert.ok(report.removedLights>0);
    if(id==='dramatic')assert.ok(report.extendedLights>0||report.addedLights>0);
    if(id==='movement'){
      assert.equal(report.addedMoves,1);
      const extra=next.movements.filter(e=>e.sectionTake===peak.index);
      assert.ok(extra.length>=2);
      assert.ok(extra.every(e=>e.start>=peak.start&&e.end<=peak.end));
      assert.ok(next.synchronization.mechanical.matched>base.synchronization.mechanical.matched);
      assert.ok(next.synchronization.mechanical.selected>base.synchronization.mechanical.selected);
      const pivot=peak.end+.05;
      assert.equal(engine.stateAt(next,pivot).closureState[extra[0].outputId].openFraction,
        engine.stateAt(base,pivot).closureState[extra[0].outputId].openFraction);
    }
    assert.equal(fingerprint(base),first);
  }
});
for(const stepMs of [15,20])test('three directions replay deterministically at '+stepMs+' ms and preserve authored tracks, rests, fades and adjacent takes',()=>{
  const music=fixtures(),options={...settings,stepMs,offsetMs:65,outputEnabled:{'right-tail':false},
    sectionOverrides:{1:{style:'pulse',intensity:.78}},
    manualCues:[
      {id:'crossing',outputId:'left-inner',start:3.6,end:4.8,value:178},
      {id:'marker',outputId:'park-markers',start:8.02,end:9,value:255},
      {id:'interior',outputId:'rgb-dash',start:10.1,end:10.6,rgb:[66,114,198]},
      {id:'fold',outputId:'mirrorL',start:3.85,end:6.4,value:191},
      {id:'unfold',outputId:'mirrorL',start:7,end:9.6,value:63}]};
  const original=engine.generate(music,options),section=original.sections[1],saved=JSON.stringify(options);
  const hashes=new Set();
  for(const variation of [0,1,2]){
    const after=regenerate(music,original,section,'variation',variation);
    assert.equal(takes.assertIsolated(original,after,section),after.sections[1].take.changedFrames);
    hashes.add(fingerprint(after));
    const replay=engine.generate(music,JSON.parse(JSON.stringify(after.settings)));
    assert.equal(fingerprint(replay),fingerprint(after));
    assert.equal(after.sections[1].style,'pulse');
    assert.equal(after.sections[1].intensity,.78);
    for(let f=0;f<original.frameCount;f++)for(const ch of [3,17,18,19,20,27,35,185,186,187])
      assert.equal(after.frames[200*f+ch-1],original.frames[200*f+ch-1]);
    for(const event of original.lightEvents.filter(e=>e.fade||e.release)){
      const output=engine.getCapabilities().outputs.find(o=>o.id===event.id);
      for(let f=event.a;f<event.b;f++)for(const channel of output.channels)
        assert.equal(original.frames[200*f+channel-1],after.frames[200*f+channel-1]);
    }
    for(let f=Math.ceil(11.25*1000/stepMs);f<12*1000/stepMs;f++)
      assert.deepEqual(after.frames.subarray(f*200,f*200+30),original.frames.subarray(f*200,f*200+30));
    const both=regenerate(music,after,after.sections[0],'calm');
    exactOutside(after,both,after.sections[0]);
    assert.deepEqual(takes.clear(takes.settingsFor(options,section,'variation',variation),section),options);
    assert.equal(fingerprint(engine.generate(music,takes.clear(after.settings,section))),fingerprint(original));
  }
  assert.equal(hashes.size,3);
  assert.equal(JSON.stringify(options),saved);
});
test('unavailable roles, no movement budget, muted outputs and silence cannot invent commands',()=>{
  const music=fixtures();
  const inactive=engine.generate(music,{...settings,dance:'off'}),section=inactive.sections[1];
  for(const intent of ['movement','bass','vocals']){
    const result=regenerate(music,inactive,section,intent);
    assert.equal(result.sections[1].take.changedFrames,0);
    assert.ok(result.sections[1].take.reason);
    assert.equal(fingerprint(result),fingerprint(inactive));
    assert.throws(()=>takes.assertIsolated(inactive,result,section));
  }
  const muted=engine.generate(music,{...settings,dance:'off',
    outputEnabled:Object.fromEntries(engine.getCapabilities().outputs.map(o=>[o.id,false]))});
  assert.equal(fingerprint(regenerate(music,muted,section,'variation')),fingerprint(muted));
  const silent={...music,waveform:[0]};
  const quiet=engine.generate(silent,settings);
  assert.equal(fingerprint(regenerate(silent,quiet,section,'dramatic')),fingerprint(quiet));
});
test('locked motifs, unsupported recipes and changed section boundaries are protected',()=>{
  const music=fixtures(),base=engine.generate(music,settings),section=base.sections[1];
  assert.throws(()=>takes.settingsFor({...settings,sectionOverrides:{1:{seed:0}}},section,'variation'),/Unlock/);
  assert.throws(()=>takes.settingsFor(settings,section,'wrong'),/valid/);
  assert.throws(()=>takes.settingsFor(settings,section,'dramatic',3),/valid/);
  const copy=takes.settingsFor(settings,section,'variation',2);
  const moved=fixtures();
  moved.sections[1].start+=.6;
  const stale=engine.generate(moved,copy);
  assert.equal(fingerprint(stale),fingerprint(engine.generate(moved,settings)));
  assert.match(stale.sections[1].take.reason,/boundaries/);
  copy.sectionOverrides[1].take.version=10;
  assert.throws(()=>engine.generate(music,copy),/unsupported/);
});
test('rejecting drift in restored or protected bytes does not depend on planner metadata',()=>{
  const music=fixtures(),original=engine.generate(music,{...settings,manualCues:[{id:'manual',outputId:'left-inner',value:255,start:6,end:7}]}),section=original.sections[1];
  const next=regenerate(music,original,section,'dramatic');
  for(const byte of [0,201,200*400+2,next.frames.length-1]){
    next.frames[byte]^=255;
    assert.throws(()=>takes.assertIsolated(original,next,section),/protected/);
    next.frames[byte]^=255;
  }
  assert.throws(()=>takes.assertIsolated(original,{...next,frameCount:1},section),/timing/);
});

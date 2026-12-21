'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const takes=require('../web/engine/section-takes.js');
const sync=require('../web/engine/sync-review.js');
const planner=require('../web/engine/light-planner.js');
const engine=require('../web/engine/show-engine.js'),profile=engine.getCapabilities();
const lights=profile.outputs.filter(o=>o.kind==='light'&&o.available);
const fixture=()=>{
  const duration=20,beats=Array.from({length:40},(_,i)=>.012+i*.5);
  return {duration,bpm:120,beatConfidence:.95,beats,downbeats:beats.filter((_,i)=>i%4===0),
    waveform:Array(1000).fill(.8),activityRanges:[{start:0,end:11.1},{start:12.1,end:duration}],
    sections:[{start:0,energy:.6},{start:4.033,energy:.91},{start:17.011,energy:.72}],
    bassNotes:[{start:5.625,end:6.42,midi:42,strength:.99,confidence:1},{start:7.41,end:7.97,midi:50,strength:.89,confidence:1}],
    onsets:beats.map(time=>({time:time+.25,strength:.92,band:'high'})),impacts:[{time:8.012,strength:.98,kind:'impact'}]};
};
const options={style:'festival',dance:'expressive',seed:2025,stepMs:20,movementDensity:.2};
const calibration=(ms=87,outputs=lights)=>({version:1,enabled:true,calibrationId:'my-lamps',outputs:Object.fromEntries(outputs.map(o=>[o.id,{activationLatencyMs:ms}]))});
const create=(ms=87,settings={})=>engine.generate(fixture(),{...options,applyLampTiming:true,vehicleTimingCalibration:calibration(ms),...settings});

const byId=new Map(lights.map(o=>[o.id,o]));
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-6,actual+' expected '+expected);
const value=(show,f,ch)=>show.frames[200*f+ch-1];

test('lamp correction is opt-in and only an enabled physical lamp activation can change commands',()=>{
  const cal=calibration(400);
  const legacy=engine.generate(fixture(),{...options,vehicleTimingCalibration:cal});
  assert.equal(legacy.settings.applyLampTiming,undefined);
  assert.equal(legacy.choreography.lighting.lampTiming,undefined);
  assert.equal(legacy.synchronization.timing.predictedPerceptual.lighting,null);
  assert.deepEqual(legacy.synchronization.calibrationProvenance.metadataOnlyOutputIds,Object.keys(cal.outputs).sort());
  assert.deepEqual(create(400,{applyLampTiming:false}).frames,legacy.frames);
  assert.throws(()=>create(351),/350 ms/);
  const muted={'right-outer':false};
  const mixed={...cal,outputs:{'right-outer':{activationLatencyMs:401},'left-inner':{commandLatencyMs:42},
    mirrorL:{activationLatencyMs:750},'rgb-dash':{activationLatencyMs:980}}};
  const common={outputEnabled:muted,vehicleTimingCalibration:mixed};
  const plain=create(0,{...common,applyLampTiming:false}),next=create(0,common);
  assert.deepEqual(plain.frames,next.frames);
  assert.equal(next.choreography.lighting.lampTiming,undefined);
  assert.deepEqual(next.movements,plain.movements);
  const disabled=create(0,{vehicleTimingCalibration:{version:1,enabled:false}});
  assert.equal(disabled.choreography.lighting.lampTiming,undefined);
  assert.deepEqual(disabled.frames,legacy.frames);
});

for(const stepMs of [15,20])test('at '+stepMs+' ms complete ramp, pulse and grouped output commands move together without losses',()=>{
  const settings={...options,stepMs,style:'cinematic',vehicleTimingCalibration:calibration(350)};
  const music={...fixture(),waveform:Array(1000).fill(.23)};
  const before=engine.generate(music,settings),show=engine.generate(music,{...settings,applyLampTiming:true});
  const report=show.choreography.lighting.lampTiming;
  assert.equal(report.calibrationId,'my-lamps');
  assert.ok(report.advancedCues>50);
  assert.ok(report.blockedCues>0);
  assert.equal(report.advancedCues+report.blockedCues+report.protectedCues,show.lightEvents.length);
  assert.equal(before.lightEvents.length,show.lightEvents.length);
  assert.ok(show.validation.valid);
  assert.deepEqual(show.movements,before.movements);
  assert.deepEqual(show.synchronization.roles,before.synchronization.roles);
  const originals=new Map(before.lightEvents.map(event=>[event.serial,event])),last=new Map();
  let movedRamps=0,movedGroups=0,shorterThanLead=0;
  for(const event of show.lightEvents){
    const original=originals.get(event.serial),d=original.a-event.a;
    const previous=last.get(event.id);
    const output=byId.get(event.id);
    assert.equal(event.b-event.a,original.b-original.a);
    assert.equal(event.sourceEventTime,original.sourceEventTime);
    assert.ok(!d||d===Math.floor(350/stepMs));
    if(d){
      assert.equal(event.lampTiming.advanceFrames,d);
      assert.equal(event.lampTiming.originalFrame,original.a);
      near(event.actualStart,event.a*stepMs/1000);
      near(event.actualEnd,event.b*stepMs/1000);
      near(event.start,original.start-d*stepMs/1000);
      assert.ok(event.actualStart>=show.sections[event.sectionIndex].start-1e-8);
      if(event.fade)movedRamps++;
      if(output.channels.length>1)movedGroups++;
      if(event.b-event.a<d)shorterThanLead++;
    }
    if(previous)assert.ok((event.a-previous.b)*stepMs>=80);
    last.set(event.id,event);
    for(let f=event.a;f<event.b;f++)for(const ch of output.channels)
      assert.equal(value(show,f,ch),value(before,f+d,ch));
  }
  assert.ok(movedRamps>0&&movedGroups>0&&shorterThanLead>0);
  for(const output of lights){
    for(let f=0;f<show.frameCount;f++){
      const mid=(f+.5)*stepMs/1000;
      if(mid>=11.1&&mid<12.1||f===show.frameCount-1)
        assert.equal(value(show,f,output.channels[0]),0);
    }
  }
});

test('review reports exported commands and predicted response independently, including user offsets',()=>{
  const show=create(87,{offsetMs:65,bassOffsetMs:35});
  const {timing,calibrationProvenance,eventEvidence,roles,maxErrorMs}=show.synchronization;
  assert.equal(roles.bass.matched,2);
  assert.ok(maxErrorMs<=10+1e-7);
  assert.equal(timing.predictedPerceptual.lighting.count,2);
  assert.ok(timing.predictedPerceptual.lighting.maxMs<timing.command.lighting.medianMs);
  assert.ok(calibrationProvenance.lampLeadAdjustedOutputIds.includes('left-outer'));
  assert.ok(!calibrationProvenance.metadataOnlyOutputIds.includes('left-outer'));
  const rows=eventEvidence.filter(row=>row.eventClass==='bass');
  near(rows[0].desiredPerceptualTime,5.725);
  for(const row of rows){
    near(row.predictedPerceptualTime,row.commandTime+.087);
    assert.equal(row.measuredPerceptualTime,undefined);
  }
  const bass=show.perceptualValidation.perEventClass.bass.timing;
  assert.equal(bass.perceptual.state,'unavailable');
  assert.equal(bass.predictedPerceptual.state,'estimated');
  near(bass.predictedPerceptual.maxMs,timing.predictedPerceptual.lighting.maxMs);
  near(bass.command.maxMs,timing.command.lighting.maxMs);
});

test('a sub-frame measurement still informs estimates on a multi-output target without changing its command',()=>{
  const config=calibration(6,[byId.get('brakes')]);
  const show=create(0,{vehicleTimingCalibration:config}),plain=create(0,{vehicleTimingCalibration:config,applyLampTiming:false});
  assert.deepEqual(show.frames,plain.frames);
  assert.equal(show.choreography.lighting.lampTiming.advancedCues,0);
  const bass=show.synchronization.eventEvidence.filter(row=>row.eventClass==='bass');
  assert.equal(bass.length,2);
  for(const row of bass)near(row.predictedPerceptualTime-row.commandTime,.006);
});

test('manual tracks and musical edits, including rests with no command bytes, are protected',()=>{
  const settings={manualCues:[{id:'override',outputId:'left-inner',start:3.45,end:4.78,value:178}],
    musicCues:[{id:'lead',role:'bass',action:'hold',start:4.55,end:5.43},
      {id:'mute',role:'vocals',action:'mute',start:7.05,end:7.4}],
    vocalRegions:[{start:8.4,end:9.1,kind:'voice'}]};
  const before=create(100,{...settings,applyLampTiming:false}),after=create(100,settings);
  const report=after.choreography.lighting.lampTiming;
  assert.ok(report.advancedCues>0&&report.protectedCues>0);
  assert.equal(report.outputs['left-inner'].advancedCues,0);
  for(let f=0;f<before.frameCount;f++){
    for(const ch of byId.get('left-inner').channels)
      assert.equal(value(after,f,ch),value(before,f,ch));
    if([...settings.musicCues,...settings.vocalRegions].some(e=>f*.02>=e.start&&f*.02<e.end))
      for(const out of lights)assert.equal(value(after,f,out.channels[0]),value(before,f,out.channels[0]));
  }
  assert.deepEqual(after.lightEvents.filter(e=>e.cueId),before.lightEvents.filter(e=>e.cueId));
  assert.equal(after.synchronization.manual[0].status,'matched');
  assert.deepEqual(after.synchronization.manual,before.synchronization.manual);
});

test('a blocked lead preserves the attack, dark recovery, and truthful remaining response estimate',()=>{
  const settings=engine.normalizeSettings({...options,applyLampTiming:true,vehicleTimingCalibration:{
    ...calibration(100),outputs:{'left-inner':{activationLatencyMs:100,minimumRepeatIntervalMs:300}}}});
  const show={settings,frames:new Uint8Array(100*200),frameCount:100,stepMs:20,sections:[{index:0,start:0,end:2}]};
  const channel=byId.get('left-inner').channels[0];
  const events=[2,17,40].map((f,i)=>{
    const id='left-inner',start=f*.02;
    for(let j=f;j<f+6;j++)show.frames[j*200+channel-1]=255;
    return {id,role:'bass',sectionIndex:0,sourceEventTime:start,a:f,b:f+6,start,end:(f+6)*.02,actualStart:start,actualEnd:(f+6)*.02,serial:i};
  });
  const lighting={events,diagnostics:{},context:{active:()=>true}};
  planner.applyLampTiming(show,lighting);
  assert.deepEqual(events.map(e=>e.a),[2,17,35]);
  assert.equal(lighting.diagnostics.lampTiming.blockedCues,2);
  assert.equal(lighting.diagnostics.lampTiming.advancedCues,1);
  const targets=events.map(e=>({role:e.role,time:e.sourceEventTime,candidateOutputIds:[e.id]}));
  const review=sync.review({...show,lightEvents:events},targets);
  assert.equal(review.matched,3);
  near(review.timing.predictedPerceptual.lighting.maxMs,100);
  near(review.timing.predictedPerceptual.lighting.medianMs,100);
  near(review.maxErrorMs,0);
  const snapshot=show.frames.slice();
  planner.applyLampTiming(show,lighting);
  assert.deepEqual(snapshot,show.frames);
});

test('replacing calibration, corrupting event metadata, or losing an attack cannot yield estimated timing credit',()=>{
  const base=create();
  const event=base.lightEvents.find(e=>e.role==='bass'&&e.lampTiming?.advanceFrames);
  const targets=[{time:event.sourceEventTime,role:event.role,candidateOutputIds:[event.id]}];
  const show={...base,lightEvents:[event]};
  assert.equal(sync.review(show,targets).matched,1);
  for(const patch of [
    {settings:{...base.settings,applyLampTiming:false}},
    {settings:{...base.settings,vehicleTimingCalibration:calibration(90)}},
    {settings:{...base.settings,vehicleTimingCalibration:{...calibration(),calibrationId:'different'}}},
    {lightEvents:[{...event,lampTiming:{...event.lampTiming,originalFrame:event.a}}]},
    {lightEvents:[{...event,lampTiming:{...event.lampTiming,advanceFrames:999}}]},
    {frames:new Uint8Array(show.frames.length)}
  ]){
    const review=sync.review({...show,...patch},targets);
    assert.equal(review.matched,0);
    assert.equal(review.timing.predictedPerceptual.lighting,null);
    assert.equal(review.eventEvidence[0].predictedPerceptualTime,undefined);
  }
});

test('calibrated local edits replay with exact changed-frame counts and isolated neighboring passages',()=>{
  const base=create(175,{enabled:{interior:false}}),section=base.sections[1];
  const settings=takes.settingsFor(base.settings,section,'dramatic',1);
  const show=engine.generate(fixture(),settings);
  const count=takes.assertIsolated(base,show,section);
  assert.equal(show.sections[1].take.changedFrames,count);
  assert.ok(count>0);
  assert.deepEqual(show.synchronization.roles,base.synchronization.roles);
  const saved=JSON.parse(JSON.stringify(show.settings));
  assert.deepEqual(engine.generate(fixture(),saved).frames,show.frames);
});

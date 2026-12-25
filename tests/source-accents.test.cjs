'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
const engine=require('../web/engine/show-engine.js');
const settings={sourceAccents:true,nativeAccents:true,mainBeamAccents:true,style:'cinematic',dance:'off',palette:'heat'};
const event=(t,lane,strength=820,pan=-720)=>[Math.round(t*44100),lane,strength,pan];
const cues=(events,provider='scnet-test-v1',lanes=227)=>({version:1,provider,lanes,frames:8*44100,rate:44100,events});
const hits=[[1.22,'high',1],[2.60,'bass',5],[3.22,'mid',6],[4.22,'high',7],[5.22,'high',0]];
const events=hits.map(([t,,lane])=>event(t-.013,lane,lane?820:365));
const beats=Array.from({length:16},(_,i)=>.5*i);
const song=(patch={})=>({
  duration:8,beats,downbeats:beats.filter((_,i)=>i%4===0),beatConfidence:.95,bpm:120,engine:{quality:'quick'},
  energy:[.9],waveform:[.9],sections:[{start:0,end:8,energy:.9}],
  nativeCues:cues(events),onsets:hits.map(([time,band])=>({time,band,strength:.94})),...patch
});
const render=(patch={},opts={})=>engine.generate(song(patch),{...settings,...opts});
const payload=show=>{
  const bytes=Buffer.from(engine.fseq(show));
  return bytes.subarray(bytes.readUInt16LE(4));
};
function compare(base,show){
  assert.ok(show.validation.valid);
  assert.ok(show.stats.lightTransitions<=base.stats.lightTransitions);
  assert.deepEqual(show.movements,base.movements);
  const a=payload(base),b=payload(show);
  assert.equal(a.length,b.length);
  let differences=0;
  for(let i=0;i<a.length;i++)if(a[i]!==b[i]){
    assert.ok(i%200<30,'non-exterior command changed at byte '+i);
    differences++;
  }
  return differences;
}

test('one source role per existing attack across offsets and both export clocks',()=>{
  for(const stepMs of [15,20])for(const offsetMs of [-51,0,69]){
    const opts={stepMs,offsetMs},show=render({},opts),base=render({},{...opts,sourceAccents:false});
    assert.ok(compare(base,show)>0);
    assert.ok(show.stats.lightTransitions<base.stats.lightTransitions);
    const bytes=payload(show);
    for(const [index,channels] of [[0,[13,14]],[1,[26,27]],[2,[5,6]],[3,[21,23]]]){
      const t=events[index][0]/44100+offsetMs/1000,f=Math.round(t*1000/stepMs);
      for(const ch of channels){
        const at=i=>bytes[i*200+ch-1];
        for(let i=f-Math.ceil(80/stepMs);i<f;i++)assert.equal(at(i),0);
        for(let i=f;i<f+Math.ceil(100/stepMs);i++)assert.equal(at(i),255);
        let end=f;
        while(at(end))end++;
        for(let i=end;i<end+Math.ceil(80/stepMs);i++)assert.equal(at(i),0);
      }
    }
    const roles=show.choreography.lighting.sourceAccents.roles;
    assert.deepEqual([roles.drums,roles.bass,roles.vocals,roles.other],[1,1,1,1]);
    assert.deepEqual(payload(engine.generate(song(),JSON.parse(JSON.stringify(show.settings)))),bytes);
  }
});

test('simultaneous sources share one gesture and strong right pan steers the other source',()=>{
  const t=events[0][0]/44100,nativeCues=cues([event(t,1,560),event(t,7,890,800)]);
  const show=render({nativeCues});
  assert.deepEqual(show.lightEvents.filter(c=>c.sourceAccent).map(c=>c.id),['right-repeater','right-rear-turn']);
  assert.equal(show.choreography.lighting.sourceAccents.groups,1);
  assert.ok(compare(render({nativeCues},{sourceAccents:false}),show)>0);
});

test('the low-weight stereo clock only refines an existing treble attack by one frame',()=>{
  const nativeCues=cues([events[4]],'stereo-attack-exp-a',1);
  const base=render({nativeCues},{sourceAccents:false}),show=render({nativeCues});
  assert.ok(compare(base,show)>0);
  assert.equal(show.stats.lightTransitions,base.stats.lightTransitions);
  assert.deepEqual(show.choreography.lighting.sourceAccents.roles,{mix:1,drums:0,bass:0,vocals:0,other:0});
  for(const c of show.lightEvents.filter(c=>c.sourceAccent)){
    const original=base.lightEvents.find(o=>o.serial===c.serial);
    assert.equal(c.id,original.id);
    assert.equal(c.a,original.a-1);
    assert.equal(c.b,original.b-1);
  }
  for(const patch of [{onsets:[]},{onsets:[{time:5.22,band:'mid',strength:1}]},
    {nativeCues:cues([event(5.205,0,329)])},{nativeCues:cues([event(5.18,0,425)])}]){
    const data={nativeCues,...patch};
    assert.deepEqual(payload(render(data)),payload(render(data,{sourceAccents:false})));
  }
});

test('separated roles require the Quick clock, both explicit switches and a valid SCNet v1 record',()=>{
  const plain=payload(render({nativeCues:undefined}));
  for(const opts of [{sourceAccents:false},{sourceAccents:1},{nativeAccents:false},{nativeAccents:'true'}]){
    const show=render({},opts);
    assert.deepEqual(payload(show),plain);
    assert.ok(!('sourceAccents' in show.settings));
  }
  for(const patch of [{engine:{quality:'precision'}},{nativeCues:cues([events[2]],'other-provider')},
      {nativeCues:cues([events[2]],'scnet-test-v1',64)},{nativeCues:cues(events.concat(events[0]))},
      {nativeCues:{...cues(events),rate:48000}},{nativeCues:cues([event(3.207,6,479)])}]){
    assert.deepEqual(payload(render(patch)),plain);
  }
  // Even directly on the beat, this provider cannot invent a primary beam.
  const data={onsets:[],nativeCues:cues([event(2,1,990)])};
  assert.deepEqual(payload(render(data)),payload(render({...data,nativeCues:undefined})));
});

test('edits, manual tracks, rests, disabled lamps, reservations and calibration preserve the entire original gesture',()=>{
  const data={nativeCues:cues([events[2]])};
  for(const opts of [
    {manualCues:[{id:'keep',outputId:'left-signature',start:3.1,end:3.5,value:0}]},
    {manualCues:[{id:'cut',outputId:'left-inner',start:3.1,end:3.5,value:0}]},
    {outputEnabled:{'right-signature':false}}, {sectionOverrides:{0:{seed:7}}},
    {musicCues:[{id:'mute',action:'mute',role:'vocals',start:3,end:3.7}]},
    {vocalRegions:[{kind:'instrumental',start:3,end:3.7}]},
    {vehicleTimingCalibration:{enabled:true,calibrationId:'qa',outputs:{'right-signature':{activationLatencyMs:40}}},applyLampTiming:true},
    {vocalFocus:0},{vocalOffsetMs:15}
  ])assert.deepEqual(payload(render(data,opts)),payload(render(data,{...opts,sourceAccents:false})));
  for(const patch of [
    {activityRanges:[{start:0,end:3.21},{start:3.215,end:8}]},
    {activityRanges:[{start:0,end:3.39},{start:4,end:8}]},
    {vocals:{available:true,presence:'detected',phrases:[{start:3.4,end:4.1,confidence:.9}]}},
    {impacts:[{time:3.5,strength:1}]},
    {sections:[{start:0,end:3.4,energy:.9},{start:3.4,end:8,energy:.9}]}
  ]){
    const input={...data,...patch};
    assert.deepEqual(payload(render(input)),payload(render(input,{sourceAccents:false})));
  }
});

// Optional device captures stay outside the repository. Replay the same
// Quick project with the v1 source stream or the experimental stereo clock.
if(process.env.LIGHTFORGE_REPLAY_PROJECT)test('device capture preserves the saved hash and protected FSEQ channels',()=>{
  const read=file=>JSON.parse(require('node:fs').readFileSync(file,'utf8'));
  const project=read(process.env.LIGHTFORGE_REPLAY_PROJECT),mix=project.music.nativeCues;
  const digest=show=>require('node:crypto').createHash('sha256').update(payload(show)).digest('hex');
  const renderCapture=(nativeCues,style,sourceAccents)=>engine.generate({...project.music,nativeCues},
    {...project.settings,style,nativeAccents:true,sourceAccents});
  const peakAttacks=show=>{
    let peak=0;
    for(let ch=0;ch<30;ch++){
      const recent=[];
      for(let f=0;f<show.frameCount;f++){
        if(show.frames[f*200+ch]<=127||f&&show.frames[(f-1)*200+ch]>127)continue;
        while((f-recent[0])*show.stepMs>=1000)recent.shift();
        recent.push(f);
        peak=Math.max(peak,recent.length);
      }
    }
    return peak;
  };
  const streams=[];
  if(process.env.LIGHTFORGE_REPLAY_TREBLE)streams.push(read(process.env.LIGHTFORGE_REPLAY_TREBLE));
  if(process.env.LIGHTFORGE_SCNET_EVENTS){
    const sources=read(process.env.LIGHTFORGE_SCNET_EVENTS);
    assert.equal(sources.frames,mix.frames);
    assert.equal(sources.lanes,226);
    streams.push({...sources,lanes:227,events:sources.events.concat(mix.events).sort((a,b)=>a[0]-b[0]||a[1]-b[1])});
  }
  assert.ok(streams.length,'provide at least one matching device event capture');
  for(const style of ['festival','cinematic','pulse']){
    const original=renderCapture(mix,style,false);
    if(style===project.settings.style)assert.equal(digest(original),project.compiled.sha256);
    for(const cues of streams){
      const baseline=renderCapture(cues,style,false),show=renderCapture(cues,style,true);
      assert.equal(digest(baseline),digest(original));
      assert.ok(compare(baseline,show)>0);
      assert.ok(peakAttacks(show)<=peakAttacks(baseline));
      assert.ok(show.choreography.lighting.sourceAccents.groups>0);
      for(const c of show.lightEvents.filter(c=>c.sourceAccent)){
        assert.ok(Math.abs(c.actualStart-c.sourceEventTime-show.settings.offsetMs/1000)<=show.stepMs/2000+1e-8);
        assert.ok((c.b-c.a)*show.stepMs>=100);
      }
      assert.equal(digest(show),digest(renderCapture(cues,style,true)));
    }
  }
});

test('connected SCNet lines answer softly, breathe between notes and preserve the original render on opt-out',()=>{
  const {TREBLE:PROVIDER,differences}=require('../play/scnet-qa.js');
  const rows=[event(1.207,1,560),event(1.395,1),event(2.587,5),event(2.927,5),
    event(3.207,1,850),event(3.207,6),event(3.71,6),event(4.207,7,890,800)];
  for(const stepMs of [15,20])for(const offsetMs of [-51,0,69]){
    const patch={nativeCues:cues(rows,PROVIDER)},opts={stepMs,offsetMs};
    const base=render(patch,{...opts,sourceAccents:false}),show=render(patch,opts);
    const report=differences(base,show);
    assert.ok(compare(base,show)>0);
    assert.equal(report.drumReplies,1);
    assert.equal(report.edgeErrors,0);
    assert.equal(report.groups,report.sourceEdges);
    assert.ok(report.maxErrorMs<=stepMs/2&&report.minHoldMs>=100);
    assert.ok(report.shapedHolds>=1&&report.connected>=2);
    const byRole=role=>show.lightEvents.filter(c=>c.sourceAccent===role);
    assert.deepEqual(byRole('drums').map(c=>c.id),['left-repeater','right-repeater']);
    assert.equal(byRole('vocals').length,2);
    for(const c of byRole('vocals'))assert.ok((c.b-c.a)*stepMs<=420+stepMs/2);
    assert.deepEqual(payload(render(patch,opts)),payload(show));
    assert.deepEqual(payload(render({nativeCues:cues(rows)}, {...opts,sourceAccents:false})),payload(base));
  }
});

test('the quiet drum response cannot borrow evidence across a rest or replace a disabled pair',()=>{
  const {TREBLE:PROVIDER}=require('../play/scnet-qa.js');
  const nativeCues=cues([event(1.207,1,560),event(1.395,1)],PROVIDER);
  const paused=render({nativeCues,activityRanges:[{start:0,end:1.35},{start:1.38,end:8}]});
  assert.equal(paused.choreography.lighting.sourceAccents.drumReplies,0);
  for(const opts of [{outputEnabled:{'left-repeater':false}},{manualCues:[
    {id:'protect',outputId:'right-repeater',start:1,end:2,value:0}]}]){
    assert.deepEqual(payload(render({nativeCues},opts)),payload(render({nativeCues},{...opts,sourceAccents:false})));
  }
});

test('automatic takes keep source gestures through scoring, save and replay while manual directions remain independent',()=>{
  const {TREBLE:PROVIDER}=require('../play/scnet-qa.js');
  const takes=require('../web/engine/take-selection.js');
  const edits=require('../web/engine/section-takes.js');
  const music=song({nativeCues:cues(events,PROVIDER)});
  const rows=show=>show.lightEvents.filter(e=>e.sourceAccent).map(e=>[e.id,e.sourceAccent,e.sourceEventTime,e.a,e.b]);
  for(const stepMs of [15,20]){
    const opts={...settings,stepMs};
    const original=engine.generate(music,opts),reference=rows(original);
    assert.ok(reference.length>=8);
    const result=takes.select(music,opts,{original});
    assert.equal(result.report.attempted,4);
    assert.ok(result.report.eligible>1);
    assert.deepEqual(rows(result.show),reference);
    assert.deepEqual(payload(engine.generate(music,JSON.parse(JSON.stringify(result.settings)))),payload(result.show));
    const manual=edits.settingsFor(opts,original.sections[0],'calm',1);
    assert.equal(rows(engine.generate(music,manual)).length,0);
    manual.sectionOverrides[0].take.sourceProvider='scnet-wrong-provider';
    assert.equal(rows(engine.generate(music,manual)).length,0);
    manual.sectionOverrides[0].take.sourceProvider=PROVIDER;
    assert.deepEqual(rows(engine.generate(music,manual)),reference);
  }
});

'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../web/engine/show-engine.js');
const P=require('../web/engine/light-planner.js');
const Q=require('../play/scnet-qa.js');
const settings={sourceAccents:true,nativeAccents:true,mainBeamAccents:true,style:'festival',dance:'off',palette:'heat'};
const beats=Array.from({length:16},(_,i)=>i*.5);
const times=[1.22,1.4,1.6,2.22,2.4,2.56,3.22,3.4,3.56,4.22,4.4,4.56,5.22,5.4,5.56];
function song(lane=7,pan=660){
  return {duration:8,beats,downbeats:beats.filter((_,i)=>i%4===0),beatConfidence:.95,bpm:120,engine:{quality:'quick'},
    energy:[.9],waveform:[.9],sections:[{start:0,end:8,energy:.9}],
    nativeCues:{version:1,rate:44100,lanes:226,provider:Q.PROVIDER,frames:8*44100,events:[[4410,1,700,0]],
      melody:times.map((t,i)=>[Math.round((t+.017)*44100),lane,810,52+i%6*3,pan])},
    onsets:times.map(time=>({time,band:'mid',strength:.94}))};
}
const render=(music,opts)=>E.generate(music,{...settings,...opts});
const notes=show=>show.lightEvents.filter(c=>c.sourceAccent==='melody');
test('A stale or malformed pitch stream invalidates the complete new record',()=>{
  const input=song().nativeCues;
  assert(P.nativeEvents(input,8));
  const row=input.melody[0];
  for(const melody of [undefined,null,[row,row],[input.melody[1],row],[[0,5,600,51,1]],
      [[0,7,0,62,0]],[[1,7,550,29,0]],[[0,6,1,97,0]],[[1,6,1,64,-1001]],[[0,7,600,40.5,0]],
      [[input.frames,6,810,72,1000]],Array.from({length:4097},(_,i)=>[i,7,500,54,0])]){
    assert.equal(P.nativeEvents({...input,melody},8),null);
  }
  assert(P.nativeEvents({...input,melody:[]},8));
});
test('Pitch controls the route while corroborating mix attacks keep the time',()=>{
  for(const [lane,pan] of [[7,660],[6,-720]])for(const stepMs of [15,20])for(const offsetMs of [-34,0,31]){
    const input=song(lane,pan),opts={stepMs,offsetMs};
    const show=render(input,opts),base=render(input,{...opts,sourceAccents:false});
    const report=Q.differences(base,show),events=notes(show);
    assert.ok(show.validation.valid&&report.melodyGestures>0);
    assert.equal(report.melodyGestures,events.length);
    assert.equal(report.vocalGestures,lane===6?events.length:0);
    assert.ok(report.thinnedBursts>0&&report.afterTransitions<=report.beforeTransitions);
    assert.equal(report.sourceEdges,report.groups);
    assert.equal(report.outsideExterior+report.edgeErrors,0);
    assert.ok(report.darkEnd&&report.maxErrorMs<=stepMs/2&&report.minHoldMs>=100);
    assert.deepEqual(show.movements,base.movements);
    for(const cue of events){
      assert.ok(times.includes(cue.sourceEventTime));
      assert.ok(cue.id.startsWith(pan>0?'right-':'left-'));
      assert.equal(cue.melodyLane,lane);
      assert.equal(cue.a,Math.round((cue.sourceEventTime+offsetMs/1000)/(stepMs/1000)));
    }
    assert.deepEqual(E.fseq(show),E.fseq(render(JSON.parse(JSON.stringify(input)),opts)));
  }
  const lamps=new Set(notes(render(song())).map(c=>c.id));
  assert.ok(lamps.has('right-tail')&&lamps.has('right-signature'));
});
test('A disabled or uncorroborated line cannot bypass author controls',()=>{
  const input=song(6,-710);
  for(const opts of [{sourceAccents:false},{nativeAccents:false},{vocalFocus:0},{vocalOffsetMs:20},
      {sectionOverrides:{0:{seed:6}}},{outputEnabled:{'left-signature':false,'left-repeater':false,'left-tail':false}},
      {vehicleTimingCalibration:{enabled:true,calibrationId:'qa',outputs:{'left-signature':{activationLatencyMs:40}}}},
      {musicCues:[{id:'mute',action:'mute',role:'vocals',start:0,end:8}]}]){
    assert.equal(notes(render(input,opts)).length,0);
  }
  for(const patch of [{onsets:[]},{engine:{quality:'precision'}},{nativeCues:{...input.nativeCues,provider:Q.TREBLE}},
      {nativeCues:{...input.nativeCues,melody:input.nativeCues.melody.map(([t,l,,m,p])=>[t,l,250,m,p])}}]){
    assert.equal(notes(render({...input,...patch})).length,0);
  }
});
test('Timing-aware contour memory handles a key change and rejects a different rhythm',()=>{
  function run(start,transpose,gaps,lane=7){
    const items=[0,4,2,7].map((x,i)=>({time:start+gaps[i],note:{midi:52+transpose+x,lane}}));
    items.slice(1).forEach((b,i)=>items[i].next=b);
    return items;
  }
  const a=run(1,0,[0,.2,.4,.7]),b=run(4,5,[0,.218,.437,.745]),c=run(7,0,[0,.085,.195,.7]);
  const d=run(10,0,[0,.2,.4,.7],6);
  assert.equal(P.melodicMotifs([...a,...b,...c,...d]),1);
  assert.deepEqual(a.map(e=>e.motif),b.map(e=>e.motif));
  assert.deepEqual(b.map(e=>e.motif.slot),[0,1,2,3]);
  assert.ok(c.concat(d).every(e=>!e.motif));
});
test('Quiet releases leave more space and an emphatic arrival retains its own lighting',()=>{
  const input=song(),soft=render({...input,energy:[.28]});
  assert.ok(soft.choreography.lighting.sourceAccents.contrastHolds>0);
  assert.ok(notes(soft).every(c=>c.b-c.a<=6));
  const arrival=render({...input,impacts:[{time:1.4,strength:1}]});
  assert.ok(notes(arrival).every(c=>c.b*.02<=1.32||c.a*.02>=1.49));
});

function repeatSong(firstPan){
  const input=song();
  const attacks=[1.22,1.41,1.61,1.85,4.22,4.41,4.61,4.85];
  const pitches=[52,56,54,59,57,61,59,64];
  input.nativeCues.melody=attacks.map((t,i)=>[Math.round((t+.017)*44100),7,810,pitches[i],i<4?firstPan:-820]);
  input.onsets=attacks.map(time=>({time,band:'mid',strength:.94}));
  return {...input,scnet:{provider:Q.PROVIDER,motifRouting:'paired-v1'}};
}

test('a strongly panned return guides centered notes and preserves eligible source clocks',()=>{
  const m=repeatSong(0),legacy={...m,scnet:{provider:Q.PROVIDER}};
  const base=render(legacy),after=render(m),stats=after.choreography.lighting.sourceAccents;
  assert.equal(base.choreography.lighting.sourceAccents.returningSlots,1);
  assert.equal(stats.returningSlots,3);
  assert.equal(stats.pairedSlots,3);
  assert.equal(stats.repeatSequences,1);
  assert.equal(stats.pairedMotifs,1);
  assert.equal(Object.values(stats.motifBlockers).reduce((a,b)=>a+b,0)+stats.motifGestures,8);
  assert.equal(Q.differences(base,after).verifiedReturningSlots,3);
  assert(after.validation.valid);
  const spans=show=>notes(show).map(c=>[c.sourceEventTime,c.a,c.b,c.midi]);
  assert.deepEqual(spans(after),spans(base));
  assert.deepEqual(after.movements,base.movements);
  assert.deepEqual(E.fseq(after),E.fseq(render(structuredClone(m))));
  const orphan=show=>notes(show).find(c=>c.motifSlot===0);
  assert.equal(orphan(after).id,orphan(base).id);
  assert.deepEqual(E.fseq(base),E.fseq(render({...m,scnet:undefined})));
});

test('conflicting pans, disabled lamps and author controls take precedence over route recall',()=>{
  const m=repeatSong(840);
  const show=render(m),stats=show.choreography.lighting.sourceAccents;
  assert.equal(stats.pairedSlots,3);
  assert.equal(stats.returningSlots,0);
  assert.equal(stats.repeatSequences,0);
  for(const c of notes(show))assert.ok(c.id.startsWith(c.sourceEventTime<3?'right-':'left-'));
  const centered=repeatSong(0);
  const disabled=render(centered,{outputEnabled:{'left-signature':false,'left-repeater':false}});
  assert(disabled.validation.valid);
  assert(notes(disabled).every(c=>!['left-signature','left-repeater'].includes(c.id)));
  assert.equal(notes(render(centered,{sectionOverrides:{0:{seed:3}}})).length,0);
  assert.equal(notes(render(centered,{musicCues:[{id:'mute',action:'mute',role:'vocals',start:0,end:8}]})).length,0);
});

test('a paired answer fits entirely under an existing midrange hold without lighting a dark frame',()=>{
  const m=repeatSong(0),t=[1.32,1.49,1.64,1.74,4.44,4.64,4.78,4.87];
  m.nativeCues.melody=t.map((time,i)=>[Math.round((time+.017)*44100),7,810,[48,41,53,60][i%4],i<4?0:-820]);
  m.onsets=t.map(time=>({time,band:'mid',strength:.94}));
  m.onsets.splice(4,0,{time:4.4,band:'mid',strength:.9});
  const original=render({...m,scnet:undefined}),after=render(m);
  const a=after.choreography.lighting.sourceAccents;
  assert.equal(a.pairedEchoes,1);
  assert.equal(a.returningSlots,2);
  assert.equal(a.repeatSequences,1);
  assert.equal(Q.differences(original,after).verifiedReturningSlots,2);
  assert(after.validation.valid);
  const echo=notes(after).find(c=>c.a===222);
  assert.equal(echo.sourceEventTime,4.44);
  assert.equal(echo.b,227);
  assert.equal(echo.id,notes(after).find(c=>c.a===66).id);
  assert(original.lightEvents.some(c=>c.kind==='detected mid attack'&&c.a<echo.a&&c.b>=echo.b));
  for(let i=0;i<after.frames.length;i+=200){
    if(!original.frames.subarray(i,i+30).some(Boolean))assert(!after.frames.subarray(i,i+30).some(Boolean));
    assert.deepEqual(after.frames.subarray(i+30,i+200),original.frames.subarray(i+30,i+200));
  }
  const quick=render(m,{sourceAccents:false});
  assert(after.stats.lightTransitions<=quick.stats.lightTransitions);
  m.nativeCues.melody[4][4]=0;
  assert.equal(render(m).choreography.lighting.sourceAccents.pairedEchoes,0);
});

function ornamentedPhrase(firstPan=0){
  const m=song(),attacks=[1.22,1.41,1.61,1.85,2.20,2.42,2.65,2.90,4.22,4.41,4.61,4.72,4.85,5.20,5.42,5.65,5.90];
  const pitches=[52,56,54,59,55,48,53,50,57,61,71,62,64,60,65,58,55];
  m.nativeCues.melody=attacks.map((t,i)=>[Math.round((t+.017)*44100),7,810,pitches[i],i<8?firstPan:-820]);
  m.onsets=attacks.map(time=>({time,band:'mid',strength:.94}));
  return {...m,scnet:{provider:Q.PROVIDER,motifRouting:'paired-v2'}};
}

test('an ornament, octave errors and a key change preserve a three-position lamp sequence',()=>{
  const m=ornamentedPhrase(),before=render({...m,scnet:{...m.scnet,motifRouting:'paired-v1'}});
  const after=render(m),stats=after.choreography.lighting.sourceAccents;
  assert.equal(before.choreography.lighting.sourceAccents.motifs,0);
  assert.equal(stats.extendedMotifs,1);
  assert.equal(stats.repeatSequences,1);
  assert.equal(stats.repeatTriples,1);
  const path=notes(after).filter(c=>c.melodicMotif);
  assert.deepEqual(path.map(c=>c.motifSlot),[0,1,2,0,1,2]);
  assert.deepEqual(path.slice(0,3).map(c=>c.id),path.slice(3).map(c=>c.id));
  assert.equal(new Set(path.map(c=>c.id)).size,3);
  const audit=Q.differences(before,after);
  assert.equal(audit.verifiedReturningSlots,3);
  assert.equal(audit.edgeErrors+audit.outsideExterior,0);
  assert.ok(after.validation.valid&&audit.darkEnd&&audit.minHoldMs>=100);
  const spans=show=>notes(show).map(c=>[c.sourceEventTime,c.a,c.b,c.midi]);
  assert.deepEqual(spans(after),spans(before));
  assert.deepEqual(after.movements,before.movements);
  assert.deepEqual(E.fseq(after),E.fseq(render(structuredClone(m))));
});

test('isolated matches, flat lines, incompatible pans and locked scenes cannot trigger a moving return',()=>{
  const flat=ornamentedPhrase(),unrelated=ornamentedPhrase(),opposite=ornamentedPhrase(820);
  for(const row of flat.nativeCues.melody)row[3]=62;
  unrelated.nativeCues.melody.slice(8).forEach((row,i)=>{row[3]=[51,63,71,62,68,59,65,58,58][i];});
  for(const m of [flat,unrelated,opposite]){
    const before=render({...m,scnet:{...m.scnet,motifRouting:'paired-v1'}});
    const after=render(m);
    assert.equal(after.choreography.lighting.sourceAccents.extendedMotifs,0);
    assert.deepEqual(E.fseq(after),E.fseq(before));
  }
  const m=ornamentedPhrase();
  assert.equal(notes(render(m,{sectionOverrides:{0:{seed:3}}})).length,0);
  assert.equal(notes(render(m,{sourceAccents:false})).length,0);
  const disabled=render(m,{outputEnabled:{'left-tail':false,'left-repeater':false}});
  assert(disabled.validation.valid);
  assert(notes(disabled).every(c=>!['left-tail','left-repeater'].includes(c.id)));
});

function sparseReturn(times=[1.22,2.61,4.22,5.61],firstPan=0){
  const m=song(),beats=Array.from({length:32},(_,i)=>i*.5);
  Object.assign(m,{duration:16,beats,downbeats:beats.filter((_,i)=>i%4===0),
    sections:[{start:0,end:16,energy:.9}],scnet:{provider:Q.PROVIDER,motifRouting:'paired-v3'}});
  const attacks=times.concat(times.map(t=>t+8));
  m.nativeCues.frames=16*44100;
  m.nativeCues.melody=attacks.map((t,i)=>[
    Math.round((t+.017)*44100),7,810,[52,56,54,59][i%4]+(i<4?0:5),i<4?firstPan:-820]);
  m.onsets=attacks.map(time=>({time,band:'mid',strength:.94}));
  return m;
}
test('a sparse transposed return reuses a three-lamp path without another attack',()=>{
  const m=sparseReturn(),before=render({...m,scnet:{...m.scnet,motifRouting:'paired-v2'}});
  const after=render(m),audit=Q.differences(before,after);
  assert.equal(before.choreography.lighting.sourceAccents.repeatSequences,0);
  assert.equal(audit.repeatTriples,1);
  assert.equal(audit.verifiedReturningSlots,3);
  assert.equal(audit.afterTransitions,audit.beforeTransitions);
  assert.equal(audit.edgeErrors+audit.outsideExterior,0);
  assert.ok(after.validation.valid&&audit.darkEnd&&audit.minHoldMs>=100);
  const path=notes(after).filter(c=>c.melodicMotif).map(c=>c.id);
  assert.deepEqual(path.slice(0,3),path.slice(3));
  assert.equal(new Set(path).size,3);
  const spans=show=>notes(show).map(c=>[c.sourceEventTime,c.a,c.b,c.midi]);
  assert.deepEqual(spans(after),spans(before));
  assert.deepEqual(E.fseq(after),E.fseq(render(structuredClone(m))));
});

test('long lines preserve short routes and reject disconnected or competing gestures',()=>{
  const original=ornamentedPhrase();
  assert.deepEqual(E.fseq(render(original)),E.fseq(render({...original,scnet:{...original.scnet,motifRouting:'paired-v3'}})));
  const different=sparseReturn();
  different.nativeCues.melody[6][3]+=3;
  const singleClass=sparseReturn();
  singleClass.nativeCues.melody.forEach((row,i)=>{row[3]=52+12*(i%2);});
  const rest=sparseReturn();
  rest.activityRanges=[{start:0,end:3},{start:4,end:16}];
  for(const m of [different,singleClass,rest,sparseReturn(undefined,820),sparseReturn([1.22,1.49,5.75,6.10])]){
    const after=render(m);
    assert.equal(after.choreography.lighting.sourceAccents.repeatSequences,0);
    assert.deepEqual(E.fseq(after),E.fseq(render({...m,scnet:{...m.scnet,motifRouting:'paired-v2'}})));
  }
  const m=sparseReturn();
  assert.equal(notes(render(m,{sectionOverrides:{0:{seed:3}}})).length,0);
  assert.equal(render(m,{outputEnabled:{'left-tail':false,'left-repeater':false}})
    .choreography.lighting.sourceAccents.repeatSequences,0);
});

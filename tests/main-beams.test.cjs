'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const engine=require('../web/engine/show-engine.js');
const planner=require('../web/engine/light-planner.js');
const settings={mainBeamAccents:true,palette:'heat',dance:'off'};
const hits=[.174,1.16,1.834,2.152,3.197,4.174,5.18,6.146,7.163];
const chords=times=>times.flatMap(time=>['bass','mid','high'].map(band=>({time,band,strength:1})));
function song(edits={}){
 const beats=Array.from({length:16},(_,i)=>.16+.5*i);
 return {duration:8,beats,beatConfidence:.95,bpm:120,downbeats:beats.filter((_,i)=>!(i%4)),
  onsets:chords(hits),waveform:[.8],energy:[.8],sections:[{start:0,end:8,energy:.8}],
  bassNotes:[{start:.51,end:1.82,midi:36,frequency:64,strength:.86,confidence:.94}],
  impacts:[{time:1.216,strength:.72,kind:'accent'}],...edits};
}
const accents=show=>show.lightEvents.filter(e=>e.mainAccent);
const lamp=(show,t,c)=>show.frames[Math.round(t*1000/show.stepMs)*200+c-1];
test('the backing pulse and primary beams strike together, with more dark space after a softer hit',()=>{
 const music=song({onsets:chords([2.12,4.12]),bassNotes:[],impacts:[],
  energy:Array.from({length:400},(_,i)=>i<180?.36:1)});
 for(const stepMs of [15,20])for(const offsetMs of [-51,0,69]){
  const show=engine.generate(music,{...settings,style:'pulse',stepMs,offsetMs});
  const widths=[2.12,4.12].map(time=>{
   // Both downbeats arrive 40 ms early, outside the old 30 ms bass snap.
   const frame=Math.round((time+offsetMs/1000)/(stepMs/1000));
   const row=show.lightEvents.filter(c=>Math.abs(c.rhythmAnchorTime-(time+.04))<1e-6);
   assert.ok(row.some(c=>c.kind==='beat pulse')&&row.some(c=>c.mainAccent));
   assert.ok(row.every(c=>c.a===frame));
   for(const channel of [1,2,17,25]){
    assert.equal(show.frames[200*(frame-1)+channel-1],0);
    assert.equal(show.frames[200*frame+channel-1],255);
   }
   const pair=row.filter(c=>c.mainAccent&&c.id.endsWith('-outer'));
   assert.equal(pair.length,2);assert.equal(pair[0].b,pair[1].b);
   return (pair[0].b-frame)*stepMs;
  });
  assert.ok(widths[0]>=100&&widths[1]>widths[0]);
  assert.equal(show.validation.valid,true);
 }
});
test('a short rest ends automatic pulses without a second attack at the pickup or loss of the next beat',()=>{
 const beats=[.2,.7,1.2,1.7,2.2,2.7,3.2];
 for(const stepMs of [15,20])for(const offsetMs of [-51,0,69])for(const explicit of [true,false]){
  const waveform=Array(400).fill(.9);
  if(!explicit)waveform.fill(0,112,117);
  const input=song({beats,downbeats:[.2,2.2],waveform,onsets:[],bassNotes:[],impacts:[],
   ...(explicit?{activityRanges:[{start:0,end:2.24},{start:2.34,end:8}]}:{})});
  const show=engine.generate(input,{...settings,style:'pulse',stepMs,offsetMs});
  const frame=t=>Math.round((t+offsetMs/1000)/(stepMs/1000));
  assert.equal(show.frames[frame(2.2)*200],255);
  for(let f=frame(2.24);f<frame(2.7);f++)
   assert.ok(!show.frames.subarray(f*200,f*200+30).some(Boolean),'unearned relight at '+f);
  assert.equal(show.frames[frame(2.7)*200+2],255);
 }
});
test('an onset in silence cannot pull a pickup into the gap and erase it',()=>{
 const m=song({activityRanges:[{start:2.16,end:8}],onsets:[{band:'bass',time:2.14,strength:1}],bassNotes:[],impacts:[]});
 for(const stepMs of [15,20]){
  const show=engine.generate(m,{...settings,style:'pulse',stepMs});
  assert.equal(lamp(show,2.16,1),255);assert.equal(lamp(show,2.16,25),255);
 }
});
test('paired primary attacks follow original transients including syncopation and user offset',()=>{
 for(const stepMs of [15,20])for(const offsetMs of [0,87,-60]){
  const m=song(),before=JSON.stringify(m),show=engine.generate(m,{...settings,stepMs,offsetMs});
  assert.equal(show.validation.valid,true);
  assert.equal(JSON.stringify(m),before);
  for(const time of hits){
   const start=time+offsetMs/1000,f=Math.round(start/(stepMs/1000));
   for(const side of ['left','right']){
    const cue=accents(show).find(c=>c.sourceEventTime===time&&c.id===side+'-outer');
    assert.ok(cue,'missing main beam at '+time);
    assert.equal(cue.a,f);
    assert.ok(Math.abs(cue.actualStart-start)<=stepMs/2000+1e-9);
    const ch=side==='left'?1:2;
    assert.equal(lamp(show,start,ch),255);
    assert.equal(show.frames[(f-1)*200+ch-1],0);
   }
  }
  assert.ok(show.lightEvents.some(c=>c.kind==='musical impact'&&c.sourceEventTime===1.216));
  const bass=show.lightEvents.filter(c=>c.role==='bass');
  assert.ok(bass.some(c=>c.id==='left-tail'&&c.sourceEventTime===.51));
  assert.ok(bass.every(c=>!c.id.endsWith('-outer')));
 }
});
test('silence, locked sections, uncorroborated treble and old projects retain their arrangement',()=>{
 const cases=[song({waveform:[0]}),song({onsets:chords(hits).filter(o=>o.band==='high')}),
  song({onsets:[]}),song({activityRanges:[]})];
 for(const m of cases){
  const show=engine.generate(m,settings);
  assert.equal(accents(show).length,0);
  assert.deepEqual(show.frames,engine.generate(m,{...settings,mainBeamAccents:false}).frames);
 }
 const locked=engine.generate(song(),{...settings,sectionOverrides:{0:{seed:7}}});
 assert.equal(accents(locked).length,0);
 const legacy=engine.generate(song(),{dance:'off',palette:'fire'});
 const explicit=engine.generate(song(),{dance:'off',palette:'fire',mainBeamAccents:false});
 assert.deepEqual(explicit.frames,legacy.frames);
 assert.equal('mainBeams' in legacy.choreography.lighting,false);
});
test('local stronger hits win, close doublets leave a dark recovery and there is no accumulated drift',()=>{
 const m=song({onsets:[...chords([.26]).map(o=>({...o,strength:.86})),...chords([.36,1.19,2.22,6.2])],impacts:[]});
 const show=engine.generate(m,settings),cues=accents(show).filter(e=>e.id==='left-outer');
 assert.equal(cues[0].sourceEventTime,.36);
 assert.equal(cues.at(-1).sourceEventTime,6.2);
 for(let i=1;i<cues.length;i++)assert.ok((cues[i].a-cues[i-1].b)*show.stepMs>=80);
 assert.deepEqual(show.frames,engine.generate(m,settings).frames);
});
test('a one-sided movement arrival can shorten a whole main pair without moving either attack',()=>{
 const time=1.2,stepMs=15,frameCount=534;
 const m=song({onsets:chords([time]),bassNotes:[],impacts:[],meter:4,sections:[{start:0,end:8,energy:.8,index:0}]});
 const s={...settings,stepMs,offsetMs:0,outputEnabled:{},sensitivity:.8,style:'pulse',beatDivision:'quarter'};
 const show={frameCount,frames:new Uint8Array(frameCount*200),sections:[{...m.sections[0],style:'pulse',intensity:.9,variant:0,seed:1}]};
 const {events}=planner.compose(show,m,s,{accents:[{time:1.395,channels:[39],strength:.92}]});
 const pair=events.filter(c=>c.mainAccent&&c.id.endsWith('-outer'));
 assert.equal(pair.length,2);
 assert.ok(pair.every(c=>c.a===80&&c.b===87&&c.sourceEventTime===time&&c.releaseStart===c.actualEnd));
 const arrival=events.find(c=>c.id==='right-outer'&&c.kind==='movement arrival');
 assert.deepEqual([arrival.a,arrival.b],[93,108]);
 for(let f=80;f<93;f++)for(const ch of [0,1])assert.equal(show.frames[f*200+ch],f<87?255:0);
 assert.equal(show.frames[93*200],0);
 assert.equal(show.frames[93*200+1],255);
});

function beforeImpact(stepMs,delta,edits={}){
 const time=1.2,m=song({onsets:chords([time]),bassNotes:[],impacts:[{time:time+delta*stepMs/1000,strength:1,kind:'impact'}]});
 return engine.generate(m,{...settings,stepMs,...edits});
}
test('trimmed main pairs need a full 100 ms hold plus recovery on both export clocks',()=>{
 for(const [stepMs,delta,hold] of [[15,13,7],[20,9,5]]){
  const show=beforeImpact(stepMs,delta),frame=1200/stepMs;
  assert.equal(show.validation.valid,true);
  assert.equal(show.choreography.lighting.mainBeams.paired,1);
  for(const ch of [0,1]){
   for(let f=0;f<delta;f++)assert.equal(show.frames[(frame+f)*200+ch],f<hold?255:0);
   assert.equal(show.frames[(frame+delta)*200+ch],255);
  }
  const tooClose=beforeImpact(stepMs,delta-1);
  assert.equal(tooClose.choreography.lighting.mainBeams.matched,0);
  for(const ch of [0,1])assert.equal(tooClose.frames[(frame+delta-1)*200+ch],255);
 }
});
test('a trim cannot bypass a disabled side, an authored span or stricter timing calibration',()=>{
 const protect=outputs=>({vehicleTimingCalibration:{enabled:true,calibrationId:'limits',outputs}});
 for(const edits of [
  {outputEnabled:{'left-outer':false}},
  {manualCues:[{id:'cut',outputId:'left-outer',start:1.19,end:1.32,value:0}]},
  protect({'left-outer':{minimumUsefulDurationMs:110}}),
  protect({'right-outer':{minimumRepeatIntervalMs:200}}),
  {...protect({'right-outer':{activationLatencyMs:30}}),applyLampTiming:true}
 ]){
  const show=beforeImpact(15,13,edits);
  assert.equal(show.validation.valid,true);
  assert.equal(show.choreography.lighting.mainBeams.matched,0);
  for(const ch of [1,2])assert.equal(lamp(show,1.2,ch),0);
 }
});
test('disabled outputs and authored dark spans take precedence, with an inner pair fallback',()=>{
 const show=engine.generate(song(),{...settings,outputEnabled:{'left-outer':false,'right-outer':false}});
 for(let f=0;f<show.frameCount;f++)assert.equal(show.frames[f*200]|show.frames[f*200+1],0);
 for(const id of ['left-inner','right-inner'])assert.ok(accents(show).some(c=>c.id===id));
 const manual=engine.generate(song(),{...settings,manualCues:[{id:'cut',outputId:'left-outer',start:1,end:3,value:0}]});
 assert.equal(lamp(manual,1.16,1),0);
 assert.equal(lamp(manual,1.16,2),255);
});

test('combined beam aliases remain usable when the dedicated beams are disabled',()=>{
 const outputEnabled={'left-outer':false,'right-outer':false,'left-inner':false,'right-inner':false};
 const show=engine.generate(song(),{...settings,outputEnabled});
 for(const time of hits)for(const channel of [7,8,9,10,11,12])assert.equal(lamp(show,time,channel),255);
 assert.ok(accents(show).every(c=>c.id.endsWith('-combined')));
 outputEnabled['left-combined']=outputEnabled['right-combined']=false;
 const disabled=engine.generate(song(),{...settings,outputEnabled});
 assert.deepEqual(disabled.choreography.lighting.mainBeams,{selected:0,realized:0});
 assert.equal(accents(disabled).length,0);
});

test('highlight loops are spread through the song and use real paired beam attacks',()=>{
 const duration=60,beats=Array.from({length:120},(_,i)=>i*.5);
 const song={duration,bpm:120,beatConfidence:.95,beats,waveform:[.8],energy:[.8],
  sections:[{start:0,end:60,energy:.8}],onsets:chords([1,2,3,4,19,34,57]),
  impacts:[{time:2,strength:1,kind:'impact'}]};
 const show=engine.generate(song,{dance:'off',mainBeamAccents:true,stepMs:20});
 const {highlights}=show.choreography.lighting.mainBeams;
 assert.equal(highlights.length,3);
 assert.equal(highlights[0],100,'the early cluster should feature the strongest drop');
 for(const [i,frame] of highlights.entries()){
  if(i)assert.ok((frame-highlights[i-1])*show.stepMs>=10000);
  for(const ch of [0,1]){
   assert.equal(show.frames[frame*200+ch],255);
   assert.equal(show.frames[(frame-1)*200+ch],0);
  }
 }
});

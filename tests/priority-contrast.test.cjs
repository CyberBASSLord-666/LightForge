'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const engine=require('../web/engine/show-engine.js');

// The off-grid mid-band pickup asks for inner beams and tails. A strong
// mid/high attack then claims the outer pair without using the inner beams.
function render(stepMs,{pickup=1.32,settings={},music={}}={}){
 const input={duration:4,beats:[.5,1,1.5,2,2.5,3,3.5],downbeats:[.5,2.5],beatConfidence:.9,bpm:120,
  energy:[.9],waveform:[.9],sections:[{start:0,end:4,energy:.9}],
  onsets:[{time:pickup,band:'mid',strength:.7},...['high','mid'].map(band=>({time:1.5,band,strength:1}))],...music};
 const show=engine.generate(input,{mainBeamAccents:true,dance:'off',style:'pulse',stepMs,...settings});
 assert.equal(show.validation.valid,true);
 return show;
}
const copies=show=>show.lightEvents.filter(c=>c.kind==='detected mid attack').map(c=>c.id).sort();
const yielded=show=>show.choreography.lighting.symmetry.contrastSuppressedPairs||0;
const inner=['left-inner','right-inner'],tails=['left-tail','right-tail'];

for(const stepMs of [15,20]){
 test('the rear pair retains the pickup and the front pair owns the main hit at '+stepMs+' ms',()=>{
  for(const offsetMs of [-51,0,69]){
   const settings={offsetMs},show=render(stepMs,{settings});
   const frame=t=>Math.round((t+offsetMs/1000)/(stepMs/1000)),hit=frame(1.5);
   const bytes=engine.fseq(show),start=new DataView(bytes.buffer,bytes.byteOffset).getUint16(4,true);
   const command=(f,ch)=>bytes[start+200*f+ch-1];
   assert.equal(yielded(show),1);
   assert.deepEqual(copies(show),tails);
   for(const ch of [26,27]){
    assert.equal(command(frame(1.32)-1,ch),0);
    assert.equal(command(frame(1.32),ch),255);
   }
   for(let f=hit-Math.ceil(100/stepMs);f<hit;f++)
    for(let ch=1;ch<=12;ch++)assert.equal(command(f,ch),0);
   for(const ch of [1,2])assert.equal(command(hit,ch),255);
   assert.deepEqual(show.frames,render(stepMs,{settings}).frames);
  }
 });
 test('a pickup with a full rest keeps both copies at '+stepMs+' ms',()=>{
  const show=render(stepMs,{pickup:1.25});
  assert.equal(yielded(show),0);
  assert.deepEqual(copies(show),inner.concat(tails).sort());
  const pickup=show.lightEvents.find(c=>c.kind==='detected mid attack');
  const hit=show.lightEvents.find(c=>c.mainAccent);
  assert.equal((hit.a-pickup.b)*stepMs,stepMs===20?100:105);
 });
 test('edited, calibrated, unavailable and locked outputs cannot authorize thinning at '+stepMs+' ms',()=>{
  for(const settings of [
   {manualCues:[{id:'cut',outputId:'left-tail',start:1.28,end:1.48,value:0}]},
   {vehicleTimingCalibration:{enabled:true,calibrationId:'measured',outputs:{'left-outer':{activationLatencyMs:20}}},applyLampTiming:true},
   {outputEnabled:{'right-tail':false}},{outputEnabled:{'right-outer':false}},
   {sectionOverrides:{0:{seed:7}}},{mainBeamAccents:false}
  ]){
   const show=render(stepMs,{settings});
   assert.equal(yielded(show),0);
   assert.deepEqual(copies(show).filter(id=>id.endsWith('-inner')),inner);
   if(settings.manualCues)assert.equal(show.frames[Math.round(1320/stepMs)*200+25],0);
  }
 });
 test('a bass reservation or structural arrival takes precedence at '+stepMs+' ms',()=>{
  const held=render(stepMs,{music:{bassNotes:[{start:1.26,end:1.66,midi:36,frequency:64,strength:.88,confidence:.94}]}});
  assert.deepEqual(copies(held),inner);
  const note=held.lightEvents.find(c=>c.id==='left-tail'&&c.kind==='pitched bass note');
  assert.deepEqual([note.a,note.b],[Math.round(1260/stepMs),Math.round(1660/stepMs)]);
  const impact=render(stepMs,{music:{impacts:[{time:1.5,strength:.9,kind:'impact'}]}});
  assert.equal(yielded(impact),0);
  for(const id of ['left-outer','right-outer'])
   assert.ok(impact.lightEvents.some(c=>c.id===id&&c.kind==='musical impact'&&c.a===1500/stepMs));
 });
}

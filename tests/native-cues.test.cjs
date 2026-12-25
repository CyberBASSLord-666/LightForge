'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const planner=require('../web/engine/light-planner.js');
const engine=require('../web/engine/show-engine.js');
const time=t=>Math.round(t*44100);
const event=(t,lane=0,strength=890,pan=-690)=>[time(t),lane,strength,pan];
const record=(events,lanes=1)=>({version:1,provider:'test-1',rate:44100,frames:time(8),lanes,events});
const accents=s=>s.lightEvents.filter(row=>row.mainAccent);
const beats=Array.from({length:16},(_,i)=>.16+.5*i);
const song=(nativeCues,patch={})=>({duration:8,bpm:120,beats,downbeats:beats.filter((_,i)=>i%4===0),
  engine:{quality:'quick'},beatConfidence:.95,waveform:[.9],energy:[.85],
  sections:[{start:0,end:8,energy:.85}],nativeCues,
  onsets:['bass','mid','high'].map(band=>({band,time:2.134,strength:1})),...patch});
const settings={nativeAccents:true,mainBeamAccents:true,dance:'off',style:'pulse',stepMs:20};

test('source frame bounds, lane declarations, order and whole-record validation',()=>{
 const good=record([event(0),event(0,1),event(7.999)],3);
 assert.equal(planner.nativeEvents(good,8).length,3);
 for(const patch of [{version:0},{rate:48000},{frames:time(8)-1},{lanes:1},{lanes:256},{lanes:0},
    {provider:'foo\nbar'},{provider:null},{events:[event(8)]},{events:[event(-.01)]},
    {events:[event(.3),event(.1)]},{events:[event(.1),event(.1)]},{events:[event(.1,0,NaN)]},
    {events:[event(.1,0,700,1001)]},{events:[event(.1,-1)]},{events:[event(.1),null]},
    {events:Array.from({length:8193},(_,i)=>event(i/44100))}])
   assert.equal(planner.nativeEvents({...good,...patch},8),null);
});

test('a confirmed transient refines the paired front and rear clock by one frame without shifting beats or movement',()=>{
 const songData=song(record([event(2.124)])),before=structuredClone(songData);
 const base=engine.generate(songData,{...settings,nativeAccents:false});
 const show=engine.generate(songData,settings);
 assert.deepEqual(songData,before);
 assert.ok(accents(base).some(e=>e.a===107));
 assert.ok(accents(show).some(e=>e.a===106));
 assert.ok(show.lightEvents.filter(e=>e.rhythmAnchorTime===2.16).every(e=>e.a===106));
 assert.deepEqual(show.movements,base.movements);
 assert.ok(show.validation.valid);
 for(const patch of [{nativeCues:undefined},{nativeCues:record([event(2.105)])},
     {engine:{quality:'precision'}},{nativeCues:record([event(2.124,0,210)])},
     {nativeCues:record([event(2.124,6)],64)}]){
   assert.deepEqual(engine.generate({...songData,...patch},settings).frames,base.frames);
 }
});
test('mixed attacks cannot invent new beam hits or cross silence, unlike a corroborated drum stem',()=>{
 const render=(lane,extra={})=>engine.generate(song(record([event(2.16,lane,980)],1<<lane),{onsets:[],...extra}),settings);
 for(const lane of [0,4,5,6,7])assert.equal(accents(render(lane)).length,0);
 for(const lane of [1,2,3]){
   assert.ok(accents(render(lane)).some(e=>e.a===108));
   assert.equal(accents(render(lane,{activityRanges:[{start:0,end:2},{start:3,end:8}]})).length,0);
 }
});
test('measured left and right energy steers existing high accents without extra flashes',()=>{
 const render=pan=>engine.generate(song(record([event(2.41,0,900,pan)]),{onsets:[{time:2.41,band:'high',strength:1}]}),settings);
 const side=pan=>render(pan).lightEvents.filter(x=>x.kind==='detected high attack').map(x=>x.id);
 assert.ok(side(-800).length>0);
 assert.deepEqual(side(-800).map(id=>id.replace('left-','right-')),side(800));
 assert.ok(side(-800).every(id=>id.startsWith('left-')));
});

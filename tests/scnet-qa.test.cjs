'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {enrich,quick,differences,MODEL,PROVIDER}=require('../play/scnet-qa.js');
const planner=require('../web/engine/light-planner.js');
const sourceSHA256='1'.repeat(64);
const mix={version:1,rate:44100,frames:44100*12,provider:'stereo-attack-v2',lanes:1,events:[[120,0,90,0]]};
const cues={...mix,provider:PROVIDER,lanes:226,melody:[[44100,6,521,59,-120]],events:[[120,1,400,0],[44100,7,100,25]]};
const result={status:'complete',cues,windows:2,modelSHA256:MODEL,sourceSHA256,elapsedMs:1234};
const song={duration:12,nativeCues:mix};
test('The optional native layer is reversible with same-frame, cross-lane events',()=>{
  const before=structuredClone(song);
  const enhanced=enrich(song,result,sourceSHA256,planner);
  assert.deepEqual(song,before);
  assert.deepEqual(enhanced.nativeCues.events,[mix.events[0],...cues.events]);
  assert.equal(enhanced.nativeCues.lanes,227);
  assert.deepEqual(quick(JSON.parse(JSON.stringify(enhanced))),song);
  assert.deepEqual(quick(enrich({duration:12},result,sourceSHA256,planner)),{duration:12});
});
test('An oversized merged list keeps the end of the track and restores the exact mix',()=>{
  const nativeCues={...mix,events:Array.from({length:8192},(_,i)=>[i,0,12,1])};
  const s={...song,nativeCues};
  const advanced=enrich(s,result,sourceSHA256,planner);
  assert.deepEqual(advanced.nativeCues,cues);
  assert.deepEqual(quick(advanced),s);
});
test('Reject stale inputs, missing windows, wrong model, malformed or mislabeled observations',()=>{
  for(const patch of [{windows:1},{status:'error'},{sourceSHA256:'9'.repeat(64)},{modelSHA256:'0'.repeat(64)},
    ...[{lanes:227},{events:[]},{provider:'scnet-other'},{frames:mix.frames+1},{events:[[100,2,500,10]]}]
      .map(bad=>({cues:{...cues,...bad}}))])
    assert.throws(()=>enrich(song,{...result,...patch},sourceSHA256,planner),/verification/);
});
test('Detect non-exterior changes and distinguish byte and frame counts',()=>{
  const show={frameCount:2,stepMs:20,frames:new Uint8Array(400),stats:{lightTransitions:1}};
  const next=structuredClone(show);
  next.frames[0]=next.frames[1]=next.frames[34]=255;
  const d=differences(show,next);
  assert.equal(d.outsideExterior,1);
  assert.equal(d.changedFrames,1);
  assert.equal(d.changedBytes,3);
  assert.equal(d.darkEnd,true);
});

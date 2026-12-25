'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {shape,verify}=require('./backing-dynamics.cjs');
const {PROVIDER}=require('../../play/scnet-qa.js');

function fixture(){
  const music={duration:12,sections:[{start:0,end:12,energy:.5}],beats:[],downbeats:[],
    energyStep:.02,energy:Array.from({length:600},(_,i)=>i<300?.2:.8),
    waveform:[.5],nativeCues:{provider:PROVIDER}};
  const show={settings:{nativeAccents:true,sourceAccents:true},frames:new Uint8Array(120000),
    choreography:{lighting:{sourceAccents:{provider:PROVIDER}}},frameCount:600,stepMs:20,
    sections:[{start:0,end:12,index:0,intensity:.8}],lightEvents:[]};
  for(const a of [50,450]){
    for(const [id,ch] of [['left-tail',26],['right-tail',27]]){
      show.lightEvents.push({a,b:a+10,id,bilateralGroup:'pair-'+a,sectionIndex:0,kind:'phrase motif'});
      for(let f=a;f<a+10;f++)show.frames[f*200+ch-1]=255;
    }
  }
  // An unrelated light is already active under the loud attack.
  for(let f=450;f<464;f++)show.frames[f*200+4]=255;
  return {show,music,before:show.frames.slice()};
}

test('a pair gives up five frames per side and can reclaim only four before a rest',()=>{
  const {show,music,before}=fixture();
  assert.deepEqual(shape(show,music),{shorter:2,longer:2,saved:2});
  assert.deepEqual(show.lightEvents.map(c=>c.b),[55,55,464,464]);
  assert.equal(verify(before,show.frames,show.lightEvents),2);
});

test('the next lamp hit retains four complete recovery frames',()=>{
  const {show,music}=fixture();
  show.frames[466*200+25]=255;
  shape(show,music);
  assert.deepEqual(show.lightEvents.map(c=>c.b),[55,55,462,462]);
});

test('edits, locks, protected gestures and ineligible clocks bypass shaping',()=>{
  for(const block of [
    s=>s.settings.manualCues=[{}],s=>s.settings.offsetMs=20,s=>s.settings.vocalRegions=[{}],
    s=>s.settings.vehicleTimingCalibration={enabled:true},s=>s.settings.musicCues=[{}],
    s=>s.sections[0].locked=true,s=>s.stepMs=15,s=>s.settings.sectionOverrides={0:{style:'bold'}},
    s=>s.lightEvents[0].sourceAccent='melody',s=>s.lightEvents[0].release=.5,
    s=>s.lightEvents[0].mainAccent=true,s=>s.lightEvents[0].semanticTargetId='x',
    s=>s.settings.sourceAccents=false,s=>s.lightEvents.shift(),
    (_,m)=>m.energy.fill(.7),(_,m)=>m.nativeCues.provider='previous'
  ]){
    const {show,music,before}=fixture();
    block(show,music);
    shape(show,music);
    assert.deepEqual(show.frames,before);
  }
});

test('moving a start or modifying the cabin fails even when totals match',()=>{
  const {show,before}=fixture();
  show.frames[50*200+25]=0;
  show.frames[60*200+25]=255;
  assert.throws(()=>verify(before,show.frames,[]));
  show.frames.set(before);
  show.frames[193]=255;
  assert.throws(()=>verify(before,show.frames,[]));
});

const {phraseReturns,matchReleases,lampTimes}=require('./backing-dynamics.cjs');

test('harmonic and rhythmic repeats need duration, clear onsets and a consistent clock',()=>{
  const progression=[0,4,3,5,1,0,3,8,6,9,4,3,10,5,6,0,10,2,4,11,6,0,9,4,8,3,0,4,2,9,11,3,7,5,8,7,8,6,2,5];
  const chroma=Array.from({length:100*12},(_,i)=>+(progression[Math.floor(i/12)%40]===i%12));
  const onsets=Array.from({length:100},(_,j)=>({time:j/5,strength:.9,band:'mid'}));
  const music={recurrenceEvidence:{chroma,chromaStep:.2},onsets};
  const pairs=phraseReturns(music,1000);
  assert(pairs.size>0);
  assert([...pairs.values()].every(n=>Math.abs(n)===400||Math.abs(n)===800));
  assert.equal(phraseReturns({...music,onsets:[]},1000).size,0);
  assert.equal(phraseReturns({...music,onsets:onsets.slice(0,4)},1000).size,0);
  assert.equal(phraseReturns(music,1200).size,0);
  assert.equal(phraseReturns({...music,recurrenceEvidence:{chroma:chroma.map(()=>0),chromaStep:.2}},1000).size,0);
});

function repeatFixture(){
  const frames=new Uint8Array(600*200),cues=[];
  for(const [ch,b] of [[26,120],[13,115]]){
    const group=[{a:110,b,sectionIndex:0}];
    cues.push({group,channels:[ch]});
    for(let f=110;f<b;f++)frames[f*200+ch-1]=255;
  }
  for(let f=410;f<420;f++)frames[f*200+12]=255;
  const show={frames,frameCount:600,sections:[{end:12}]};
  return {show,cues,pairs:new Map([[100,300]]),ctx:{samePassage:()=>true,phraseAt:()=>0}};
}

test('a returning figure exchanges release frames within one second and keeps both attacks',()=>{
  const {show,ctx,cues,pairs}=repeatFixture(),before=show.frames.slice();
  const result=matchReleases(show,ctx,cues,pairs);
  assert.deepEqual(result,{matchedSeconds:1,exchanges:1,transferred:5});
  assert.deepEqual(cues.map(c=>c.group[0].b),[115,120]);
  assert.deepEqual(lampTimes(show.frames),lampTimes(before));
  assert.equal(verify(before,show.frames,[]),0);
});

test('no transfer crosses a recovery gap, a phrase end, a rest or an unconfirmed return',()=>{
  for(const change of [
    ({show})=>show.frames[119*200+12]=255,
    ({ctx})=>ctx.phraseAt=t=>+(t>=2.3),
    ({ctx})=>ctx.samePassage=()=>false,
    ({pairs})=>pairs.clear()
  ]){
    const data=repeatFixture();
    change(data);
    const {show,ctx,cues,pairs}=data,before=show.frames.slice();
    assert.equal(matchReleases(show,ctx,cues,pairs).exchanges,0);
    assert.deepEqual(show.frames,before);
  }
});

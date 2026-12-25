'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const D=require('../play/scnet-dynamics.js');
const R=require('../web/analysis/recurrence.js');
const models=require('../web/analysis/models/model-manifest.json');
const worker=fs.readFileSync(path.join(__dirname,'../web/analysis/worker.js'),'utf8');
const duration=40,workId='a'.repeat(64);
const pitches=[0,4,7,11,9,8,0,6,5,4,2,5,2,4,3,4,9,7,8,9];
const chroma=Array.from({length:duration*5*12},(_,i)=>+(pitches[Math.floor(i/24)%20]===i%12));
const onsets=Array.from({length:duration*5},(_,i)=>({time:i/5,band:'mid',strength:.8+.18*Math.cos(i*i)}));

// Use the real rhythm and recurrence workers across a structured-clone
// boundary. Supply known pitch classes independently of any ONNX session.
async function stage(stage,value={},options={},shared,records={}){
  const written={},messages=[];
  class FeatureExtractor{
    at=0;
    extract(_samples,_offset,n){
      const first=this.at;
      this.at+=n;
      const band=new Float32Array(n);
      return {rms:band,bass:band,mid:band,high:band,colour:new Float32Array(n*3),
        fineRms:new Float32Array(n*4),chroma:Float32Array.from({length:n*12},(_,i)=>
          chroma[Math.floor((first+Math.floor(i/12))/10)*12+i%12])};
    }
  }
  const context=vm.createContext({URL,Float32Array,location:{href:'https://example.invalid/analysis/worker.js'},
    importScripts(){},postMessage:m=>messages.push(structuredClone(m)),ort:{env:{wasm:{}}},
    fetch:async name=>({json:async()=>name.endsWith('model-manifest.json')?models:{}}),
    LightForgeAnalysisStore:{contentAddress:async()=>'d'.repeat(64),
      open:async key=>({key,read:async k=>structuredClone(records[k]??null),
        write:async(k,v)=>{written[k]=structuredClone(v);}})},
    LightForgeFeatureStore:shared&&{open:async()=>shared},
    LightForgeWavReader:class{async open(){this.duration=duration;} async mono22050(){return new Float32Array(0);}},
    LightForgeDSP:{FeatureExtractor,summarize:()=>({duration,onsets,beats:[],downbeats:[],waveform:[.8],
      sections:[{start:0,end:duration,energy:.5}],energyStep:.02,
      energy:Array.from({length:duration*50},(_,i)=>i<1000?.25:.8),
      percussionAnalysis:{source:'mix-feature-estimate',events:[]}})},
    LightForgeStemRouting:require('../web/analysis/stem-routing.js'),
    LightForgeSemanticTimeline:require('../web/analysis/semantic-timeline.js'),
    LightForgeMusicSalience:require('../web/analysis/salience.js'),LightForgeRecurrence:R});
  context.self=context;
  vm.runInContext(worker,context,{filename:'worker.js'});
  await context.onmessage({data:{stage,value:structuredClone(value),audioUrl:'/test.wav',
    options:{analysisQuality:'quick',workId,recurrenceAnalysis:true,...options}}});
  const result=messages.find(m=>m.type==='result');
  assert.ok(result,messages.find(m=>m.type==='error')?.message);
  return {music:result.value,written,restored:result.restored};
}

test('fresh Quick Mix forwards chroma only to recurrence for the same job and clock',async()=>{
  const {music,written}=await stage('rhythm');
  assert.equal(written.rhythm.quickTones,undefined);
  assert.equal(written.rhythm.chroma,undefined);
  const next=(await stage('recurrence',music)).music;
  assert.equal(next.quickTones,undefined);
  assert.deepEqual(next.recurrenceEvidence.chroma,chroma);
  assert.equal(next.recurrenceEvidence.chromaStep,.2);
  assert(R.validate(next.recurrenceSidecar,next.semanticTimeline,next.recurrenceEvidence).valid);
  for(const change of [{workId:'b'.repeat(64)},{duration:39},{chromaStep:.1},
      {chroma:music.quickTones.chroma.subarray(1)},{chroma:music.quickTones.chroma.with(0,NaN)}]){
    const unlinked=(await stage('recurrence',{...music,quickTones:{...music.quickTones,...change}})).music;
    assert.equal(unlinked.recurrenceEvidence.chroma,null);
    assert.equal(unlinked.quickTones,undefined);
  }
  assert.equal((await stage('rhythm',{}, {recurrenceAnalysis:false})).music.quickTones,undefined);
});

test('Quick Mix keeps pitch classes when shared features cannot be written or disappear between workers',async()=>{
  const options={analysisIdentity:'b'.repeat(64),analysisAssetFingerprint:'c'.repeat(64)};
  let hit=null,writes=0,reads=0;
  const shared={
    async readFloat32(){reads++;return hit;},
    async writeFloat32(_name,arrays,metadata){
      writes++;
      if(writes===1)throw Error('Shared cache full');
      hit=structuredClone({arrays,metadata});
    }
  };
  for(const pass of ['write failure','cache publication','cache hit']){
    const {music,written}=await stage('rhythm',{},options,shared);
    assert.equal(written.rhythm.quickTones,undefined);
    if(pass==='cache hit')hit=null;
    const next=(await stage('recurrence',music,options,shared)).music;
    assert.equal(next.recurrenceEvidence.chroma?.length,chroma.length,pass);
    assert.deepEqual(next.recurrenceEvidence.chroma,chroma);
    assert(R.validate(next.recurrenceSidecar,next.semanticTimeline,next.recurrenceEvidence).valid);
    assert.equal(next.quickTones,undefined);
    assert.equal(music.quickTones.chroma.buffer.byteLength,chroma.length*4);
  }
  assert.equal(writes,2);
  assert.equal(reads,3,'each rhythm stage reads once, with no second read for recurrence');
});

test('restored Quick Mix retains verified pitch classes after shared feature eviction only for the original job',async()=>{
  const options={analysisIdentity:'b'.repeat(64),analysisAssetFingerprint:'c'.repeat(64)};
  let features=null;
  const shared={async readFloat32(){return structuredClone(features);},
    async writeFloat32(_name,arrays,metadata){features=structuredClone({arrays,metadata});}};
  const first=await stage('rhythm',{},options,shared);
  const full=await stage('recurrence',first.music,options,shared);
  const records={...first.written,...full.written},packed=features;
  features=null;
  const rhythm=await stage('rhythm',{},options,shared,records);
  assert.equal(rhythm.restored,true);
  assert.equal(rhythm.music.quickTones,undefined);
  assert.equal(records.rhythm.quickRhythmWorkId,undefined);
  const resume=(music=rhythm.music,cache=records,opts=options)=>stage('recurrence',music,opts,shared,cache);
  const again=await resume();
  assert.equal(again.restored,true);
  assert.deepEqual(again.music,full.music);
  assert.deepEqual(again.written,{});
  for(const change of ['energy','onset','clock','chroma','receipt','workId','foreign record','invalid handoff','no restore']){
    const cache=structuredClone(records),input=structuredClone(rhythm.music),opts={...options};
    if(change==='energy')input.energy[0]=.4;
    if(change==='onset')input.onsets[0].time=.01;
    if(change==='clock')cache.recurrence.evidence.chromaStep=.1;
    if(change==='chroma')cache.recurrence.evidence.chroma[0]=.2;
    if(change==='receipt')cache.recurrence.sidecar.timelineFingerprint='ffffffff';
    if(change==='workId')opts.workId='e'.repeat(64);
    if(change==='foreign record')cache.recurrence.workId='e'.repeat(64);
    if(change==='invalid handoff')input.quickTones={...first.music.quickTones,workId:'f'.repeat(64)};
    if(change==='no restore')delete input.quickRhythmWorkId;
    const rejected=await resume(input,cache,opts);
    assert.equal(rejected.restored,false,change);
    assert.equal(rejected.music.recurrenceEvidence.chroma,null,change);
  }
  features={...packed,metadata:{...packed.metadata,duration:30}};
  assert.equal((await resume()).music.recurrenceEvidence.chroma,null,'malformed shared features are not an eviction');
  features=packed;features.arrays[0][features.arrays[0].length-chroma.length]=.5;
  const updated=await resume();
  assert.equal(updated.restored,false);
  assert.equal(updated.music.recurrenceEvidence.chroma[0],.5,'a current measurement takes priority');
});

test('phase consensus recovers competing references only at valid eight-second offsets',()=>{
  const music={scnet:{backingProfile:D.PROFILE},recurrenceEvidence:{chroma,chromaStep:.2},onsets};
  const stats={},pairs=D.phraseReturns(music,duration*50,stats);
  const old=D.phraseReturns({...music,scnet:{backingProfile:D.LEGACY_PROFILE}},duration*50);
  assert.equal(stats.legacySeconds,old.size);
  assert.equal(stats.rejectedSeconds,0);
  assert(stats.recoveredSeconds>0);
  assert.equal(pairs.size,old.size+stats.recoveredSeconds);
  assert.deepEqual(D.phraseReturns(music,duration*50),pairs);
  for(const offset of pairs.values())assert(offset!==0&&offset%400===0);
  for(const tones of [chroma.map((_,i)=>+(i%12===0)),chroma.map(x=>1+x*.0001)]){
    const held={...music,recurrenceEvidence:{chroma:tones,chromaStep:.2}};
    assert(D.phraseReturns({...held,scnet:{backingProfile:D.LEGACY_PROFILE}},duration*50).size>0);
    assert.equal(D.phraseReturns(held,duration*50).size,0);
  }
  assert.equal(D.phraseReturns({...music,onsets:[]},duration*50).size,0);
});

test('a 600 ms arpeggio remains visible at the second lag without admitting a stationary pulse',()=>{
  const notes=[0,4,7];
  const line=Array.from({length:chroma.length},(_,i)=>+(notes[Math.floor(i/12)%3]===i%12));
  const detect=tones=>D.phraseReturns({scnet:{backingProfile:D.PROFILE},
    recurrenceEvidence:{chroma:tones,chromaStep:.2},onsets},duration*50);
  const pairs=detect(line);
  assert(pairs.size>0);
  for(const offset of pairs.values())assert(offset!==0&&offset%30===0);
  const pumping=line.map((_,i)=>i%12===0?1+.3*Math.sin(Math.floor(i/12)):0);
  assert.equal(detect(pumping).size,0);
  assert.equal(detect(line.map((v,i)=>pumping[i]+.001*v)).size,0);
});

test('an odd last PCM sample may round up to mono analysis without accepting stale sidecars',async()=>{
  const {music}=await stage('recurrence',(await stage('rhythm')).music);
  const check=(lost,profile=D.PROFILE)=>{
    const frames=duration*44100-lost;
    const input={...music,scnet:{provider:D.PROVIDER,backingProfile:profile},
      nativeCues:{provider:D.PROVIDER,frames},duration:frames/44100};
    const show={settings:{nativeAccents:true,sourceAccents:true,motifEvolution:true},
      frames:new Uint8Array(duration*10000),frameCount:duration*50,stepMs:20,
      choreography:{lighting:{sourceAccents:{provider:D.PROVIDER}}},
      sections:[{start:0,end:duration,index:0,intensity:.8}],
      lightEvents:[{a:150,b:160,id:'left-tail',sectionIndex:0,kind:'phrase motif'}]};
    for(let f=150;f<160;f++)show.frames[f*200+25]=255;
    D.apply(show,input);
    return show.choreography.lighting.backingDynamics;
  };
  const legacy=check(0,D.LEGACY_PROFILE),normal=check(0),odd=check(1);
  assert.equal(legacy.profile,D.LEGACY_PROFILE);
  assert.equal(legacy.diagnostics,undefined);
  assert.equal(legacy.returns.matchedSeconds,normal.diagnostics.legacySeconds);
  assert.equal(normal.diagnostics.chromaFrames,duration*5);
  assert.equal(odd.diagnostics.roundedClock,1);
  assert.deepEqual(odd.returns,normal.returns);
  assert(Object.values(odd.diagnostics).every(Number.isSafeInteger));
  assert.equal(check(1,D.LEGACY_PROFILE).returns,undefined);
  assert.equal(check(2).returns,undefined);
  music.recurrenceEvidence.chroma[0]+=.1;
  assert.equal(check(1).returns,undefined);
});

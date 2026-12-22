'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const Engine=require('../web/engine/show-engine.js');
const SectionTakes=require('../web/engine/section-takes.js');
const LightPlanner=require('../web/engine/light-planner.js');

function compare(song,settings){
  const original=Engine.generate(song,settings),variants=[];
  const scope={LightPlanner,SectionTakes,ShowEngine:{...Engine,generate(music,input,timing){
    const show=Engine.generate(music,input,timing);
    variants.push({input,show});
    return show;
  }}};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../web/engine/take-selection.js'),'utf8'),scope);
  const result=scope.TakeSelection.select(song,settings,{original});
  return {original,variants,result};
}

function mix(){
  const duration=24,beats=Array.from({length:48},(_,i)=>i/2);
  return {duration,bpm:120,beatConfidence:.95,beats,downbeats:beats.filter((_,i)=>i%4===0),
    waveform:[.7],activityRanges:[{start:0,end:duration}],energy:[.33,.96,.55],energyStep:8,
    sections:[{start:0,end:8,energy:.33},{start:8,end:16,energy:.96},{start:16,end:24,energy:.55}],
    onsets:beats.map(time=>({time,band:'bass',strength:.95})),
    impacts:[{time:8,strength:.98,kind:'impact'},{time:13,strength:.89,kind:'accent'}]};
}

for(const stepMs of [15,20])test('mix-only directions produce three distinct, beat-anchored takes at '+stepMs+' ms',()=>{
  const song=mix(),settings={stepMs,seed:77,dance:'off',intensity:.8},frozen=JSON.stringify(settings);
  const {original,variants,result}=compare(song,settings);
  assert.equal(JSON.stringify(settings),frozen);
  assert.equal(variants.length,3);
  const [tight,build,answers]=variants;
  assert.deepEqual(Array.from(result.report.candidates,c=>c.name),
    ['Current arrangement','Tight beat accents','Build and release','Call and response']);
  const shows=[original,...variants.map(v=>v.show)];
  for(let i=1;i<shows.length;i++){
    assert.ok(shows[i].validation.valid);
    for(let j=0;j<i;j++)assert.notDeepEqual(shows[i].frames,shows[j].frames);
  }
  const grid=new Set(original.lightEvents.filter(e=>Number.isFinite(e.rhythmAnchorTime)||e.kind==='musical impact').map(e=>e.a));
  const events=option=>option.show.lightEvents.filter(e=>e.kind==='section variation response');
  assert.ok(events(tight).length && events(answers).length);
  for(const e of events(tight)){
    assert.ok(grid.has(e.a));
    assert.ok(!e.bilateralGroup);
    assert.ok((e.b-e.a)*stepMs<=120+stepMs);
  }
  for(const e of events(answers)){
    assert.ok(grid.has(e.a));
    assert.ok(e.bilateralGroup);
  }
  assert.deepEqual(Object.values(build.input.sectionOverrides).map(s=>s.take.intent),['calm','dramatic','calm']);
  assert.equal(build.input.sectionOverrides[0].take.variation,2,'leave space before a steep rise');
  for(const {input} of variants){
    assert.equal(input.seed,settings.seed);
    assert.equal(input.intensity,settings.intensity);
    for(const row of Object.values(input.sectionOverrides)){
      assert.deepEqual(Object.keys(row),['take']);
      assert.ok(!['movement','vocals','bass'].includes(row.take.intent));
    }
  }
});

test('the response follows editable vocal and bass attacks and respects zero focus',()=>{
  const song=JSON.parse(fs.readFileSync(path.join(__dirname,'../qa/release-1.6.0/actual-music-user-glass-prefix64-analysis.json')));
  for(const bassFocus of [1,0]){
    const {original,variants,result}=compare(song,{seed:77,dance:'off',stepMs:20,vocalFocus:1,bassFocus});
    const answers=variants[2],roles=new Set();
    for(const e of answers.show.lightEvents){
      const role=/^section (vocals|bass) response$/.exec(e.kind)?.[1];
      if(!role)continue;
      roles.add(role);
      assert.ok(original.lightEvents.some(x=>x.sectionIndex===e.sectionIndex && x.role===role && x.a===e.a));
    }
    assert.deepEqual([...roles].sort(),bassFocus?['bass','vocals']:['vocals']);
    assert.equal(result.report.candidates[3].name,bassFocus?'Voice and bass':'Vocal response');
  }
});

test('every proposal keeps the original seed, edited sections, manual lanes and movement commands',()=>{
  const settings={seed:19,stepMs:20,dance:'expressive',outputEnabled:{'right-inner':false},
    manualCues:[{id:'headlight',outputId:'left-inner',value:255,start:1.4,end:1.6}],
    sectionOverrides:{0:{seed:8},2:{style:'cinematic',intensity:.42}}};
  const {original,variants}=compare(mix(),settings);
  assert.equal(variants.length,3);
  const protectedChannels=Engine.getCapabilities().outputs
    .filter(o=>o.mode==='closure'||['left-inner','right-inner'].includes(o.id)).flatMap(o=>o.channels);
  for(const {input,show} of variants){
    assert.equal(input.seed,settings.seed);
    assert.deepEqual(input.manualCues,settings.manualCues);
    assert.deepEqual(input.outputEnabled,settings.outputEnabled);
    for(const i of [0,2]){
      assert.deepEqual(input.sectionOverrides[i],settings.sectionOverrides[i]);
      const s=original.sections[i],first=s.start*50*200,last=s.end*50*200;
      assert.deepEqual(show.frames.subarray(first,last),original.frames.subarray(first,last));
    }
    for(const c of protectedChannels)for(let p=c-1;p<original.frames.length;p+=200)
      assert.equal(show.frames[p],original.frames[p]);
  }
});

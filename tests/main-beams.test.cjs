'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const engine=require('../web/engine/show-engine.js');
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

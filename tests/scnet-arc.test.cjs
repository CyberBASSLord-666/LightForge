'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../web/engine/show-engine.js'),V=require('../web/engine/vehicle-profile.js');
const D=require('../play/scnet-dynamics.js'),Q=require('../play/scnet-qa.js');
const {arrangementMetrics}=require('../qa/show-comparison/arrangement-metrics.cjs');
const settings={sourceAccents:true,nativeAccents:true,mainBeamAccents:true,dance:'off',palette:'heat',
  style:'festival',stepMs:20,motifEvolution:true,seed:42};
function fixture(){
  const duration=40,beats=Array.from({length:80},(_,i)=>i/2);
  const times=beats.flatMap(t=>[t+.1,t+.3]);
  return {duration,engine:{quality:'quick'},beats,downbeats:beats.filter((_,i)=>i%4===0),beatConfidence:.94,bpm:120,
    waveform:[.9],energyStep:.02,energy:Array.from({length:2000},(_,f)=>f<900?.39:f<1000?.39+.005*(f-900):.9),
    sections:[{start:0,end:20,energy:.39},{start:20,end:40,energy:.9}],
    impacts:[{time:20,strength:.97},{time:34,strength:.95}],
    onsets:beats.flatMap(time=>[{time,band:'bass',strength:.97},
      {time:time+.1,band:'mid',strength:.72},{time:time+.3,band:'high',strength:.76}]),
    scnet:{provider:Q.PROVIDER,motifRouting:'paired-v3',arrangement:'arc-v2'},
    nativeCues:{version:1,rate:44100,frames:44100*duration,lanes:226,provider:Q.PROVIDER,
      events:[[4410,1,700,0]],melody:times.filter((_,i)=>i%7===0).map((t,i)=>[Math.round(t*44100),7,820,52+i%5*3,600])}};
}
const render=(song,overrides={})=>E.generate(song,{...settings,...overrides});
const protectedCues=show=>show.lightEvents.filter(c=>c.sourceAccent||c.mainAccent||c.role||c.instrument||
  c.fade||c.release||c.kind==='movement arrival').map(c=>[c.id,c.a,c.b,c.kind]);
const positions=Object.fromEntries(V.outputs.map(o=>[o.id,o.channels]));
function verify(before,after){
  assert.deepEqual(protectedCues(after),protectedCues(before));
  assert.equal(after.stats.lightCues,after.lightEvents.length);
  assert.equal(after.choreography.lighting.acceptedCues,after.lightEvents.length);
  const pairs=new Map();
  for(const cue of after.lightEvents){
    if(cue.bilateralGroup)pairs.set(cue.bilateralGroup,1+(pairs.get(cue.bilateralGroup)||0));
    for(const ch of positions[cue.id]){
      assert(after.frames[cue.a*200+ch-1]);
      if(!cue.fade&&!cue.release){
        for(let f=cue.a;f<cue.b;f++)assert.equal(after.frames[f*200+ch-1],255);
      }
    }
  }
  assert([...pairs.values()].every(n=>n===2));
  for(let i=0;i<after.frames.length;i++){
    if(i%200>=30||i%200<=1){assert.equal(before.frames[i],after.frames[i]);continue;}
    if(after.frames[i]&&(!i||!after.frames[i-200]))assert(before.frames[i]&&!before.frames[i-200]);
    if(i%200===2&&!before.frames.subarray(i-2,i+28).some(Boolean))
      assert(!after.frames.subarray(i-2,i+28).some(Boolean));
  }
  assert(after.frames.subarray(-200).every(x=>!x));
}
test('a build, a short rest and a full landing preserve the melody and both main beams',()=>{
  const music=fixture(),before=render(music),after=structuredClone(before);
  D.apply(after,music);
  verify(before,after);
  const a=arrangementMetrics(before,music),b=arrangementMetrics(after,music);
  const stats=after.choreography.lighting.arrangement;
  assert(stats.builds&&stats.removedCues&&stats.saved>=0,JSON.stringify(stats));
  assert(b.starts<a.starts);
  assert.equal(a.pairedHits50,b.pairedHits50);
  assert(b.lift>a.lift,JSON.stringify({a,b}));
  assert(b.arrivalLift>=a.arrivalLift);
  const again=render(music);
  D.apply(again,music);
  assert.deepEqual(again.frames,after.frames);
});
test('edits, offsets, custom clocks, calibration and missing evidence bypass the arrangement',()=>{
  const music=fixture(),original=render(music);
  for(const change of [{manualCues:[{}]},{vocalRegions:[{}]},{offsetMs:20},{musicCues:[{}]},
      {vehicleTimingCalibration:{enabled:true}},{nativeAccents:false},{sourceAccents:false}]){
    const show=structuredClone(original);Object.assign(show.settings,change);D.apply(show,music);
    assert.deepEqual(show.frames,original.frames);
    assert.equal(show.choreography.lighting.arrangement,undefined);
  }
  for(const input of [{...music,energy:[]},{...music,scnet:{provider:Q.PROVIDER,motifRouting:'paired-v2'}}]){
    const show=structuredClone(original);D.apply(show,input);
    assert.deepEqual(show,original);
  }
  const shifted=structuredClone(original);shifted.stepMs=15;D.apply(shifted,music);
  assert.deepEqual(shifted.frames,original.frames);
  const stale={...music,scnet:{...music.scnet,arrangement:'future'}};
  assert.throws(()=>D.apply(original,stale),/Unsupported arrangement/);
});
test('section locks and overrides keep ownership and a disabled lamp never relights',()=>{
  const music=fixture();
  for(const override of [{seed:15},{style:'pulse'}]){
    const show=render(music,{sectionOverrides:{0:override},outputEnabled:{'left-repeater':false}});
    const before=structuredClone(show);D.apply(show,music);
    assert.deepEqual(show.frames.subarray(0,200000),before.frames.subarray(0,200000));
    for(let f=0;f<show.frameCount;f++)assert.equal(show.frames[f*200+20],0);
  }
});

test('the backing pass can spend only the exact time recovered by arc-v2, including linked outputs',()=>{
  const music=D.configure(fixture(),true),show=render(music),before=structuredClone(show);
  D.apply(show,music);
  const count=buffer=>buffer.reduce((total,byte,i)=>total+Number(i%200<30&&byte>=128),0);
  const remaining=count(before.frames)-count(show.frames);
  assert(remaining>=0);
  assert.equal(remaining,show.choreography.lighting.backingDynamics.saved);
  verify(before,show);
  const legacy={...music,scnet:{...music.scnet,arrangement:'arc-v1'}};
  const old=render(legacy);D.apply(old,legacy);
  assert.equal(D.allowance(old),0);
  assert.equal(old.choreography.lighting.arrangement.profile,'arc-v1');
  assert.throws(()=>D.verify(show.frames,show.frames,[],-1));
});

test('when a measured beat has several copies the exact rhythm identity survives on the same frame',()=>{
  const music=fixture(),show=render(music);
  for(const c of show.lightEvents)if(Number.isFinite(c.rhythmAnchorTime)){
    c.semanticRhythmAttack=true;
    c.semanticTier='primary';
  }
  const keys=s=>new Set(s.lightEvents.filter(c=>c.semanticRhythmAttack).map(c=>c.rhythmAnchorTime+'/'+c.a));
  const before=keys(show);
  assert(before.size>20);
  D.apply(show,music);
  assert.deepEqual(keys(show),before);
  assert(show.choreography.lighting.arrangement.narrowed>0);
});

test('a two-bar build lights more outputs, pauses and keeps the full impact',()=>{
  const music=fixture(),show=render(music);
  // Equal input widths and constant energy isolate the approach to the hit.
  // Count logical outputs so the linked front lamps earn only one each.
  const lamps=['inner','signature','combined','front-turn','repeater','tail']
    .flatMap(part=>['left-'+part,'right-'+part]);
  const width=(s,f)=>lamps.filter(id=>positions[id].every(ch=>s.frames[f*200+ch-1]===255)).length;
  const pulse=(a,kind,ids)=>{
    for(const id of ids){
      show.lightEvents.push({id,a,b:a+5,start:a/50,actualStart:a/50,sectionIndex:1,
        priority:30,kind,strength:kind==='musical impact'?.97:.45});
      for(let i=a;i<a+5;i++)for(const ch of positions[id])show.frames[i*200+ch-1]=255;
    }
  };
  show.frames.fill(0);
  show.lightEvents=[];
  const approach=[1500,1550,1600,1650];
  for(const f of approach)pulse(f,'beat pulse',lamps);
  pulse(1690,'offbeat detail',lamps.slice(0,2));
  pulse(1700,'musical impact',lamps);
  const before=structuredClone(show),interrupted=structuredClone(show);
  D.apply(show,music);
  verify(before,show);
  const widths=approach.map(f=>width(show,f));
  assert(widths[0]>0&&widths.every((n,i)=>!i||n>widths[i-1]),JSON.stringify(widths));
  assert(widths.at(-1)<lamps.length);
  assert.equal(width(before,1690),2);
  for(let f=1690;f<1700;f++)assert.equal(width(show,f),0);
  for(let f=1700;f<1705;f++)assert.equal(width(show,f),lamps.length);
  // A rest in the middle must prevent the coming hit from shaping the
  // previous passage, even if the two endpoints are both active.
  D.apply(interrupted,{...music,activityRanges:[{start:0,end:31.4},{start:31.8,end:40}]});
  assert.equal(interrupted.choreography.lighting.arrangement.builds,0);
  assert.equal(width(interrupted,1500),lamps.length);
});

test('arc-v3 keeps contrast and paired headlight hits at 180 BPM in 4/4 without new starts',()=>{
  const song=fixture();
  song.bpm=180;
  song.meter=4;
  const beat=60/song.bpm;
  song.beats=Array.from({length:Math.ceil(song.duration/beat)},(_,i)=>i*beat);
  song.downbeats=song.beats.filter((_,i)=>i%song.meter===0);
  song.onsets=song.beats.flatMap(time=>[
    {time,band:'bass',strength:.97},
    {time:time+.25*beat,band:'mid',strength:.72},
    {time:time+.66*beat,band:'high',strength:.75}
  ]).filter(o=>o.time<song.duration);
  song.scnet.arrangement='arc-v3';
  const input=D.configure(song,true),control=structuredClone(input);
  delete control.scnet.arrangement;
  control.scnet.motifRouting='paired-v2';
  const before=render(control),after=render(input);
  D.apply(before,control);
  D.apply(after,input);
  assert.equal(after.choreography.lighting.arrangement.profile,'arc-v3');
  const a=arrangementMetrics(before,control),b=arrangementMetrics(after,input);
  assert(a.arrivals>0&&a.pairedHits50>0&&Number.isFinite(a.lift));
  assert.equal(b.pairedHits50,a.pairedHits50);
  assert(b.starts<=a.starts,JSON.stringify({a,b}));
  const existing=new Set(before.lightEvents.map(c=>c.a));
  assert(after.lightEvents.every(c=>existing.has(c.a)));
  assert(Number.isFinite(b.lift)&&b.lift>=a.lift,JSON.stringify({a,b}));
  assert(Number.isFinite(b.arrivalLift)&&b.arrivalLift>=a.arrivalLift,JSON.stringify({a,b}));
});

for(const profile of ['phrases-v1','phrases-v2'])
test(profile+' shapes the actual saved frames and opting out reproduces unprofiled shows',()=>{
  const song=fixture();
  delete song.scnet;
  delete song.nativeCues;
  const options={...settings,nativeAccents:false,sourceAccents:false};
  const before=E.generate(song,options);
  const current={...song,arrangementProfile:profile};
  const after=E.generate(current,options);
  assert.equal(after.choreography.lighting.arrangement.profile,profile);
  assert(!before.choreography.lighting.arrangement);
  assert(before.validation.valid&&after.validation.valid);
  verify(before,after);
  const a=arrangementMetrics(before,song),b=arrangementMetrics(after,song);
  assert(b.starts<a.starts&&b.lift>a.lift&&b.arrivalLift>=a.arrivalLift,JSON.stringify({a,b}));
  assert.equal(b.pairedHits50,a.pairedHits50);
  assert.equal(b.exteriorHits50,a.exteriorHits50);
  assert.deepEqual(E.fseq(E.generate(current,{...options,phraseSpacing:false})),E.fseq(before));
  assert.deepEqual(E.fseq(E.generate(structuredClone(current),structuredClone(options))),E.fseq(after));
  const choice=require('../web/engine/take-selection.js').select(current,options,{original:after});
  assert(choice.show.validation.valid);
  assert.equal(choice.show.choreography.lighting.arrangement.profile,profile);
  assert.deepEqual(E.fseq(E.generate(current,choice.settings)),E.fseq(choice.show));
  for(const changes of [{stepMs:15},{offsetMs:50},{sectionOverrides:{0:{seed:7}}},{sectionOverrides:{0:{style:'pulse'}}}]){
    const first=E.generate(song,{...options,...changes});
    const restored=E.generate(current,{...options,...changes});
    if(changes.sectionOverrides)assert.deepEqual(first.frames.slice(0,200000),restored.frames.slice(0,200000));
    else assert.deepEqual(first.frames,restored.frames);
  }
});

test('a profiled mix cannot apply the normal pass a second time over separated sources',()=>{
  const music=fixture();
  for(const arrangement of ['arc-v1','arc-v2','arc-v3','arc-v4','arc-v5']){
    const old=D.configure({...music,scnet:{...music.scnet,arrangement}},true);
    const current={...old,arrangementProfile:'phrases-v2'};
    const a=render(old),b=render(current);
    assert(!b.choreography.lighting.arrangement);
    D.apply(a,old);D.apply(b,current);
    assert.equal(b.choreography.lighting.arrangement.profile,arrangement);
    assert.deepEqual(b.frames,a.frames);
  }
});

test('protect one audible response per strong peak, plus later cross-band peaks after a clipped intro',()=>{
  const {protectOnsets}=require('../web/engine/phrase-arrangement.js');
  const hit=(a,kind='detected high attack')=>({a,id:'left-repeater',kind});
  const first={duration:10,onsets:[{time:1.05,band:'bass',strength:1},{time:1.17,band:'mid',strength:1}]};
  const mask=protectOnsets(first,500,[hit(50,'main beam accent'),hit(51),hit(56)],20);
  assert(mask[50]&&mask[56]&&!mask[51]);
  const onsets=Array.from({length:16},(_,i)=>({time:.2*i,band:'high',strength:1}));
  onsets.push({time:8,band:'mid',strength:1},{time:8.02,band:'bass',strength:.93});
  const late=protectOnsets({duration:10,onsets},500,[hit(300),hit(400),hit(401)],20);
  assert.equal(late[400]+late[401],1);
  assert(!late[300]);
});

test('a softer second band can confirm a sharp attack after the onset quota fills',()=>{
  const {protectOnsets}=require('../web/engine/phrase-arrangement.js');
  const onsets=Array.from({length:16},(_,i)=>({time:.2*i,band:'mid',strength:1}));
  for(const [time,band,strength] of [[5,'bass',.65],[6,'high',.75],[7.02,'bass',.7],[8,'bass',.64]]){
    onsets.push({time:Math.floor(time),band:'high',strength:.92},{time,band,strength});
  }
  const hits=[250,300,350,400].map(a=>({a,id:'left-inner',kind:'detected high attack'}));
  const mask=enabled=>protectOnsets({duration:10,onsets},500,hits,20,enabled);
  assert(!mask(false).some(Boolean));
  const recent=mask(true);
  assert.deepEqual([...recent.keys()].filter(f=>recent[f]),[250]);
});

test('a strong offbeat gets space after a beat but respects the breath before an impact',()=>{
  const {arrange}=require('../web/engine/phrase-arrangement.js');
  function keep(profile,strength,frame=60,arrival=false){
    const music={duration:10,beats:[0,.5,1,1.5,2],energy:[.2,.9],energyStep:5,arrangementProfile:profile};
    const events=[{a:50,kind:'beat pulse',mainAccent:true},{a:frame,kind:'offbeat detail',strength}];
    if(arrival)events.push({a:70,kind:'musical impact',mainAccent:true});
    const frames=new Uint8Array(500*200);
    const lightEvents=events.map(c=>{
      for(let f=c.a;f<c.a+5;f++)frames[f*200+2]=255;
      return {...c,id:'left-inner',sectionIndex:0,start:c.a/50,actualStart:c.a/50,b:c.a+5};
    });
    const show={frameCount:500,frames,lightEvents,stats:{},settings:{},stepMs:20,
      sections:[{index:0,start:0,end:10,intensity:1}],
      choreography:{lighting:{roles:{percussion:{},arrangement:{}}}}};
    arrange(show,music,{active:()=>true,periodAt:()=>.5,energyAt:t=>t<5?.2:.9,meter:4,activeEnd:()=>10});
    return frames[frame*200+2];
  }
  assert.equal(keep('phrases-v1',.95),0);
  assert.equal(keep('phrases-v2',.95),255);
  assert.equal(keep('phrases-v2',.8),0);
  assert.equal(keep('phrases-v2',.95,58),0);
  assert.equal(keep('phrases-v2',.95,60,true),0);
});

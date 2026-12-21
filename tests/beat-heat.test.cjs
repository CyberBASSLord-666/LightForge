'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const engine=require('../web/engine/show-engine.js');

const config={palette:'heat',style:'pulse',dance:'off',intensity:.8};
const fixture=(edit={})=>({
  duration:5,bpm:120,beatConfidence:1,beats:[.41,.95,1.52,2.04,2.53,3.105,3.62,4.2],
  downbeats:[.41,2.53],waveform:[.75],energy:[.75],sections:[{start:0,end:5,energy:.75}],...edit
});
const generate=(m,s={})=>engine.generate(m,{...config,...s});
const zone=(show,f,z=3)=>Array.from(show.frames.subarray(f*200+175+3*z,f*200+178+3*z));
const level=(show,f,z)=>zone(show,f,z).reduce((n,x)=>n+x,0);
const strip=(show,f)=>show.frames.subarray(f*200+175,f*200+193);
const peak=(show,f,z)=>level(show,f,z)>level(show,f-1,z)&&level(show,f,z)>level(show,f+1,z);

test('only complete RGB hex triples customize Heat. Invalid input falls back as a unit',()=>{
  const colors=['#00aAFF','#12ABcd','#000000'];
  const normalized=engine.normalizeSettings({palette:'heat',heatColors:colors});
  assert.deepEqual(normalized.heatColors,['#00aaff','#12abcd','#000000']);
  assert.equal(colors[0],'#00aAFF');
  colors[0]='#333333';
  assert.equal(normalized.heatColors[0],'#00aaff');
  assert.deepEqual(engine.normalizeSettings(normalized),normalized);
  const preset=engine.heatGradient();
  assert.deepEqual(engine.defaultHeatColors,['#08063e','#da2186','#fff7bc']);
  assert.ok(Object.isFrozen(engine.defaultHeatColors));
  assert.deepEqual(engine.heatGradient(engine.defaultHeatColors),preset);
  assert.deepEqual(preset.filter((_,i)=>i%4===0),engine.defaultHeatColors);
  const invalid=[undefined,null,0,'#ffffff',[],new Array(3),{},colors.slice(1),[...colors,'#ffffff']];
  for(const bad of [null,0,'#fff','#00ff0088','FFFFFF','#ff0000\n','#00aaGG','red','url(red)',['#111111']])
    invalid.push([colors[0],bad,colors[2]]);
  for(const heatColors of invalid){
    assert.ok(!Object.hasOwn(engine.normalizeSettings({heatColors}),'heatColors'));
    assert.deepEqual(engine.heatGradient(heatColors),preset);
  }
  preset[0]='invalid';
  assert.equal(engine.heatGradient()[0],'#08063e');
});

test('complementary colors keep chroma, gray stays neutral and deliberately dark colors survive',()=>{
  const bytes=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  const gradient=engine.heatGradient(['#ff0000','#00ffff','#ff0000']);
  assert.equal(gradient.length,33);
  assert.equal(gradient[0],'#ff0000');
  assert.equal(gradient[16],'#00ffff');
  assert.deepEqual(gradient,gradient.slice().reverse());
  for(const color of gradient){
    assert.match(color,/^#[0-9a-f]{6}$/);
    const channels=bytes(color);
    assert.ok(Math.max(...channels)>150&&Math.max(...channels)-Math.min(...channels)>100);
  }
  const gray=engine.heatGradient(['#000000','#eeeeee','#151515']);
  for(const rgb of gray.map(bytes))assert.ok(rgb.every(c=>c===rgb[0]));
  for(const rgb of engine.heatGradient(['#000000','#0000ff','#000000']).map(bytes))
    assert.ok(rgb[0]===0&&rgb[1]===0);
  for(const hex of ['#000000','#090013','#47fe12','#ffffff'])
    assert.ok(engine.heatGradient([hex,hex,hex]).every(c=>c===hex));
});

test('all six original palettes retain their exact 15 ms and 20 ms RGB output without custom colors',()=>{
  // Hash only interior bytes so changes to the FSEQ producer label can't affect these fixtures.
  const expected={
    aurora:'94dcb4c87e8e14f5ac0dca63927f4aba2dc8773f99b11622c8c55c3e26a2672c',
    neon:'b5bf7a7629173f2c6f9cb64ea1a88f74848feee75a6bff03c6b76dbd11ddff26',
    fire:'1efff76a62066f779521a50987013a2479e8b438fc94249b58653ab05591d458',
    ice:'bac5bb850a49abc335de057cc2af9efeb26d4e7891baff42aaa4ce3656036517',
    monochrome:'f24acc2cd9fcb0c286979dc5217f9fad99fb7671a1a14bbeefd40a1165211785',
    heat:'3c37829e5f0e44f83474ddbc2c684c07ced9fe4ac2bf27e11b792fcd3956607c'
  };
  for(const [palette,hash] of Object.entries(expected)){
    const digest=createHash('sha256');
    for(const stepMs of [15,20]){
      const show=generate(fixture(),{palette,stepMs});
      assert.ok(!Object.hasOwn(show.settings,'heatColors'));
      for(let f=0;f<show.frameCount;f++)digest.update(strip(show,f));
      const heatColors=palette==='heat'?engine.defaultHeatColors:['#271103','#0bbc77','#00ff12'];
      assert.deepEqual(generate(fixture(),{palette,stepMs,heatColors}).frames,show.frames);
    }
    assert.equal(digest.digest('hex'),hash,palette);
  }
});

test('custom RGB values reach all six strips, the preview, and the exported show without changing other commands',()=>{
  const music=fixture({impacts:[{time:1.831,strength:.99}]});
  const base=generate(music),red=generate(music,{heatColors:Array(3).fill('#ff0000')});
  const black=generate(music,{heatColors:Array(3).fill('#000000')});
  const options={heatColors:['#071d57','#50bb94','#fff942']};
  const custom=generate(music,options),bytes=engine.fseq(custom),start=new DataView(bytes.buffer).getUint16(4,true);
  assert.deepEqual(generate(music,JSON.parse(JSON.stringify(custom.settings))).frames,custom.frames);
  assert.notDeepEqual(custom.frames,base.frames);
  for(let f=0;f<base.frameCount;f++){
    const p=f*200;
    assert.deepEqual(custom.frames.subarray(p,p+175),base.frames.subarray(p,p+175));
    assert.deepEqual(custom.frames.subarray(p+193,p+200),base.frames.subarray(p+193,p+200));
    assert.deepEqual(engine.stateAt(custom,f*.02).interior.flat(),Array.from(bytes.subarray(start+p+175,start+p+193)));
    assert.ok(strip(red,f).every((c,i)=>i%3===0||c===0));
    assert.ok(strip(black,f).every(c=>c===0));
  }
  for(let z=0;z<6;z++)assert.ok(zone(red,92,z)[0]>0);
});

test('heat is continuous and repeatable. The optional mode changes only the 18 RGB channels',()=>{
  assert.ok(engine.palettes.includes('heat'));
  for(const name of ['aurora','neon','fire','ice','monochrome','heat'])
    assert.equal(engine.normalizeSettings({palette:name}).palette,name);
  for(const palette of ['unknown','constructor','__proto__',['heat'],null])
    assert.equal(engine.normalizeSettings({palette}).palette,'aurora');
  const music=fixture(),copy=structuredClone(music),show=generate(music);
  const before=generate(music,{palette:'aurora'}),colors=new Set();
  assert.deepEqual(show.frames,generate(music).frames);
  assert.deepEqual(music,copy);
  assert.ok(show.validation.valid);
  const bytes=engine.fseq(show),start=new DataView(bytes.buffer).getUint16(4,true);
  for(let f=0;f<show.frameCount;f++){
    const a=f*200;
    assert.deepEqual(show.frames.subarray(a,a+175),before.frames.subarray(a,a+175));
    assert.deepEqual(show.frames.subarray(a+193,a+200),before.frames.subarray(a+193,a+200));
    const state=engine.stateAt(show,f*show.stepMs/1000);
    assert.deepEqual(state.interior.flat(),Array.from(bytes.subarray(start+a+175,start+a+193)));
    colors.add(zone(show,f).join(','));
  }
  assert.ok(colors.size>80);
  assert.ok(strip(show,show.frameCount-1).every(v=>v===0));
});

test('dash follows measured irregular beats and snapped exterior attacks with a single global offset',()=>{
  for(const stepMs of [15,20])for(const offsetMs of [-83,0,117]){
    const m=fixture({onsets:[{time:1.498,strength:.97,band:'mid'}]});
    const show=generate(m,{stepMs,offsetMs});
    const step=stepMs/1000,shift=offsetMs/1000;
    for(const t of m.beats){
      const cue=show.lightEvents.find(e=>e.rhythmAnchorTime===t);
      assert.ok(cue);
      const expected=Math.round(((t===1.52?1.498:t)+shift)/step);
      assert.equal(cue.a,expected);
      assert.ok(peak(show,expected),'missed dash peak at '+[t,expected,stepMs,offsetMs]);
    }
    const first=Math.round((m.beats[0]+shift)/step);
    for(let f=0;f<first;f++)assert.ok(level(show,f)<level(show,first)/2);
  }
});

test('primary beam timing takes precedence over a competing grid beat and can also land offbeat',()=>{
  const m=fixture({onsets:[1.478,2.86].flatMap(time=>
    ['bass','mid','high'].map(band=>({time,band,strength:.98})))});
  for(const stepMs of [15,20]){
    const show=generate(m,{stepMs,mainBeamAccents:true});
    for(const time of [1.478,2.86]){
      const f=Math.round(time/(stepMs/1000));
      assert.ok(show.lightEvents.some(e=>e.a===f&&e.mainAccent));
      assert.ok(peak(show,f));
    }
    assert.ok(!peak(show,Math.round(1.52/(stepMs/1000))));
  }
});

test('a vocal take cannot push dashboard and display peaks a frame behind the main lights',()=>{
  for(const stepMs of [15,20]){
    const m=fixture({
      onsets:['bass','mid','high'].map(band=>({time:1.478,band,strength:.99})),
      vocals:{available:true,presence:'detected',phrases:[{start:1.478+stepMs/1000,
        end:2.26,strength:.78,confidence:.96}]}
    });
    const settings={stepMs,mainBeamAccents:true};
    const before=generate(m,settings),after=generate(m,{...settings,
      sectionOverrides:{0:{take:{version:1,intent:'vocals',variation:2,start:0,end:5}}}});
    const f=Math.round(1.478/(stepMs/1000));
    assert.ok(after.lightEvents.some(e=>e.a===f&&e.mainAccent));
    assert.ok(after.lightEvents.some(e=>e.a===f+1&&e.role==='vocals'));
    assert.ok(after.sections[0].take.changedFrames>0);
    for(const center of [0,3]){
      for(const i of [f-1,f,f+1])assert.deepEqual(zone(after,i,center),zone(before,i,center));
      assert.ok(peak(after,f,center));
    }
    assert.notDeepEqual(zone(after,f+1,2),zone(before,f+1,2));
    assert.notDeepEqual(zone(after,f+10,3),zone(before,f+10,3));
  }
});

test('downbeats reach dash, then front, then rear. Other beats alternate sides and the display stays subdued',()=>{
  for(const stepMs of [15,20]){
    const m=fixture(),show=generate(m,{stepMs}),step=stepMs/1000;
    const sample=(i,phase)=>Math.round(m.beats[i]/step)+Math.round((m.beats[i+1]-m.beats[i])*phase/step);
    const first=sample(0,0),front=sample(0,.18),rear=sample(0,.38);
    assert.ok(level(show,first,3)>level(show,first,2));
    assert.ok(level(show,front,2)>level(show,front,3)&&level(show,front,2)>level(show,front,1));
    assert.ok(level(show,rear,1)>level(show,rear,2));
    assert.deepEqual(zone(show,front,2),zone(show,front,4));
    const side=i=>level(show,sample(i,.12),2)-level(show,sample(i,.12),4);
    assert.ok(side(1)*side(2)<0);
    for(let f=0;f<show.frameCount;f++)assert.ok(level(show,f,0)<=.3*level(show,f,3)+2);
  }
});

test('a structural hit gets breathing room, a warm peak on the command clock, then a controlled release',()=>{
  for(const stepMs of [15,20]){
    const show=generate(fixture({impacts:[{time:1.831,strength:.99}]}),{stepMs,offsetMs:47});
    const f=Math.round((1.831+.047)/(stepMs/1000));
    assert.ok(show.lightEvents.some(x=>x.a===f&&x.kind==='musical impact'));
    for(let z=0;z<6;z++){
      assert.ok(peak(show,f,z));
      assert.ok(level(show,f,z)>3*level(show,f-1,z));
      const [r,g,b]=zone(show,f,z);
      assert.ok(r>=g&&g>b&&g>r*.7);
      assert.ok(level(show,f,z)>level(show,f+5,z));
    }
  }
});

test('energy and section intensity modulate heat independently of motion',()=>{
  const m=fixture(),hot=generate(m),soft=generate(m,{sectionOverrides:{0:{intensity:.12}}});
  const cool=generate(fixture({energy:[.08],sections:[{start:0,end:5,energy:.08}]}));
  const f=Math.round(m.beats[1]/.02);
  assert.ok(level(hot,f)>level(cool,f));
  assert.ok(level(hot,f)>level(soft,f));
  assert.ok(zone(cool,f-1)[2]>zone(cool,f-1)[0]);
  assert.ok(zone(hot,f)[0]>zone(hot,f)[2]);
});

test('only enabled and supported percussion evidence adds offbeat rear kicks and front snare responses',()=>{
  const m=fixture(),baseline=generate(m);
  m.percussionAnalysis={source:'accompaniment-transients-v1',schemaVersion:1,estimated:true,
    inputStem:'accompaniment',inputStemSeparated:true,instrumentSeparated:false,sourceSeparated:false,
    events:[{time:1.34,kind:'kick'},{time:1.9,kind:'snare'},{time:2.39,kind:'kick',confidence:.2}]
      .map(e=>({estimated:true,confidence:.97,strength:.95,...e}))};
  const show=generate(m,{instrumentDetail:true});
  const f=67,s=95;
  assert.ok(level(show,f,1)>level(baseline,f,1));
  assert.deepEqual(zone(show,f,3),zone(baseline,f,3));
  assert.ok(level(show,s,2)>level(baseline,s,2));
  assert.deepEqual(zone(show,s,3),zone(baseline,s,3));
  assert.deepEqual(zone(show,s,1),zone(baseline,s,1));
  assert.deepEqual(strip(show,120),strip(baseline,120));
  assert.deepEqual(generate(m).frames,baseline.frames);
  m.percussionAnalysis.inputStemSeparated=false;
  assert.deepEqual(generate(m,{instrumentDetail:true}).frames,baseline.frames);
});

test('a confident separated pitch moves light between front doors while the beat stays on the dash',()=>{
  const make=(midi,confidence=.95)=>generate(fixture({vocals:{
    available:true,presence:'detected',source:'separated-vocals',sourceSeparated:true,
    phrases:[{start:.2,end:4.8,strength:.95,confidence:.97}],
    pitchContour:{step:.04,midi:Array(125).fill(midi),confidence:Array(125).fill(confidence)}
  }}));
  const low=make(45),high=make(81),f=65;
  assert.ok(level(low,f,2)<level(high,f,2));
  assert.ok(level(low,f,4)>level(high,f,4));
  assert.deepEqual(zone(low,f,3),zone(high,f,3));
  assert.deepEqual(strip(make(45,.2),f),strip(make(81,.2),f));
});

test('voice and bass edits control their own strips and respect mutes, disabled outputs and hand-painted cues',()=>{
  const base=fixture(),p={start:.2,end:2.5,strength:.96,confidence:.95};
  const music=fixture({vocals:{available:true,presence:'detected',phrases:[p]},bassNotes:[{...p,midi:35}]});
  const noRoles=generate(base),full=generate(music),noVoice=generate(music,{vocalFocus:0});
  const muted=generate(music,{musicCues:['bass','vocals'].map(role=>({id:role,role,action:'mute',start:1.1,end:1.9}))});
  assert.ok(level(full,65,1)>level(noRoles,65,1)&&level(full,65,3)>level(noRoles,65,3));
  assert.deepEqual(zone(noVoice,65,3),zone(noRoles,65,3));
  assert.deepEqual(zone(noVoice,65,1),zone(full,65,1));
  assert.deepEqual(strip(muted,65),strip(noRoles,65));
  const override=generate(music,{outputEnabled:{display:false},manualCues:[
    {id:'color',outputId:'rgb-dash',start:.9,end:2,rgb:[12,109,195]}]});
  const off=generate(music,{enabled:{interior:false}});
  for(let f=0;f<off.frameCount;f++){
    assert.ok(strip(off,f).every(v=>v===0));
    assert.deepEqual(zone(override,f,0),[0,0,0]);
    if(f>=45&&f<100)assert.deepEqual(zone(override,f),[12,109,195]);
  }
});

test('rests clear heat and motion. Muted attacks cannot bleed into a quiet pickup',()=>{
  for(const stepMs of [15,20])for(const offsetMs of [-83,0,117]){
    const ranged=fixture({activityRanges:[{start:0,end:1.6},{start:2.07,end:5}]});
    const show=generate(ranged,{stepMs,offsetMs}),step=stepMs/1000;
    const fresh=generate({...ranged,activityRanges:ranged.activityRanges.slice(1)},{stepMs,offsetMs});
    for(let f=0;f<show.frameCount;f++){
      const t=f*step-offsetMs/1000;
      if(t>=1.6&&t<2.07)assert.ok(strip(show,f).every(v=>v===0));
      if(t>=2.07)assert.deepEqual(strip(show,f),strip(fresh,f));
    }
  }
  assert.ok(generate(fixture({waveform:[0]})).frames.every(v=>v===0));
});

test('the first beat after a rest can round onto the preceding command boundary',()=>{
 for(const stepMs of [15,20]){
  const beats=[.106,.606,1.106,1.606,2.106,2.606,3.106,3.606];
  const m=fixture({beats,downbeats:[.106,2.106],activityRanges:[{start:.106,end:1.4},{start:2.106,end:4}],
   onsets:beats.flatMap(time=>['bass','mid','high'].map(band=>({time,band,strength:1})))});
  const show=generate(m,{stepMs,mainBeamAccents:true});
  for(const t of [.106,2.106]){
   const f=Math.round(t*1000/stepMs);
   assert.equal(show.frames[f*200],255);
   assert.deepEqual(zone(show,f-1),[0,0,0]);
   const light=i=>zone(show,i).reduce((total,c)=>total+c,0);
   assert.ok(light(f)>=light(f+1)&&light(f)>0);
  }
 }
});

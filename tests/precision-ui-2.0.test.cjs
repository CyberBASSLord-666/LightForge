'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom'),fs=require('node:fs'),path=require('node:path');
const run=require('./worker-harness.cjs'),root=path.resolve(__dirname,'..');
test('real app facade commits, undoes, redoes, saves, and isolates musical edits through the DOM',async()=>{
 const dom=new JSDOM(fs.readFileSync(path.join(root,'web/index.html'),'utf8'),{url:'https://lightforge.test/',runScripts:'outside-only'}),w=dom.window,d=w.document;
 const music={duration:12,bpm:120,beats:Array.from({length:24},(_,i)=>i*.5),waveform:[.7],beatConfidence:.9,sections:[{start:0,end:12,energy:.7}],analysisVersion:5};
 const saved={settings:{dance:'off',seed:5},music},writes=[];
 w.scrollTo=()=>{};w.requestAnimationFrame=()=>0;w.cancelAnimationFrame=()=>{};w.matchMedia=()=>({matches:true,addEventListener(){}});
 w.HTMLMediaElement.prototype.pause=function(){};w.HTMLMediaElement.prototype.load=function(){};
 w.VehiclePreview=class{render(){}setCamera(){}setStage(){}setQuality(){}resize(){}};
 w.LightForgeVersion=require('../web/version.js');w.ShowEngine=require('../web/engine/show-engine.js');w.VehicleProfile=require('../web/engine/vehicle-profile.js');w.MusicCues=require('../web/engine/music-cues.js');
 w.ShowCompiler={generate:(music,settings)=>run(path.join(root,'web/engine'),{action:'generate',music,settings}),restore:(compiled,music,settings)=>run(path.join(root,'web/engine'),{action:'restore',compiled,music,settings})};
 w.Android={pickAudio(){},getBootstrap:()=>JSON.stringify({projects:[],version:'2.0.0'}),saveProject:(id,body)=>{writes.push(JSON.parse(body));return true;}};
 w.fetch=async()=>({ok:true,json:async()=>structuredClone(saved)});
 const loops=[];w.StudioTools={loopPassage:(...range)=>{loops.push(range);return true;}};
 try{
  w.eval(fs.readFileSync(path.join(root,'web/app.js'),'utf8'));w.eval(fs.readFileSync(path.join(root,'web/precision-studio.js'),'utf8'));
  const app=w.LightForgeApp;await app.selectProject({id:'a',name:'Cue fixture',duration:12,audioUrl:'song.wav',projectUrl:'project.json'});
  const audio=d.querySelector('audio');Object.defineProperty(audio,'duration',{value:Infinity,configurable:true});audio.onloadedmetadata();assert.equal(d.getElementById('totalTime').textContent,'0:12');assert.equal(d.getElementById('seek').max,'12');
  assert.equal(app.state.show.version,require('../web/version.js').name);assert.equal(d.getElementById('precisionStudio').hidden,false);
  const feedback=d.getElementById('showFeedback');
  assert.equal(feedback.hidden,false);
  await new Promise(resolve=>{feedback.addEventListener('toggle',resolve,{once:true});feedback.open=true;});
  assert.equal(loops.length,0);assert.ok(d.getElementById('feedbackNote').textContent);
  const firstCompiled=app.state.compiled;
  await app.regenerate({restoreCompiled:firstCompiled,save:false});
  assert.equal(feedback.hidden,false);assert.equal(app.state.compiled.sha256,firstCompiled.sha256);
  assert.equal(loops.length,0);
  const originalSettings=app.state.settings;
  app.state.settings={...originalSettings,offsetMs:175};
  d.dispatchEvent(new w.Event('lightforge:changed'));assert.equal(feedback.hidden,true);
  app.state.settings=originalSettings;
  d.dispatchEvent(new w.Event('lightforge:changed'));assert.equal(feedback.hidden,false);
  const val=(id,x)=>d.getElementById(id).value=String(x);
  val('musicCueStart',3.137);val('musicCueEnd',4.719);val('musicCueAction','hold');val('musicCueLabel','Final note');
  await d.getElementById('musicCueForm').onsubmit({preventDefault(){}});
  assert.equal(app.state.settings.musicCues.length,1);assert.equal(app.state.show.synchronization.manual[0].status,'matched');
  assert.match(d.getElementById('savedMusicCues').textContent,/Final note/);assert.match(d.getElementById('precisionMessage').textContent,/saved/);
  const frames=app.state.show.frames.slice();await app.undo();assert.equal(app.state.settings.musicCues.length,0);await app.redo();assert.deepEqual(app.state.show.frames,frames);
  val('musicCueStart',3.2);val('musicCueEnd',3.8);await d.getElementById('musicCueForm').onsubmit({preventDefault(){}});assert.match(d.getElementById('precisionMessage').textContent,/overlap/);assert.deepEqual(app.state.show.frames,frames);
  val('vocalOffset',-125);val('bassOffset',210);await d.getElementById('roleTimingForm').onsubmit({preventDefault(){}});assert.equal(app.state.settings.vocalOffsetMs,-125);assert.equal(app.state.settings.musicCues[0].start,3.137);
  await app.saveProject();assert.equal(writes.at(-1).provenance.app,require('../web/version.js').name);assert.equal(writes.at(-1).settings.musicCues[0].label,'Final note');assert.ok(writes.at(-1).compiled.sha256);
  d.getElementById('listenMusicCue').onclick();assert.equal(loops.length,1);
  await app.selectProject({id:'b',name:'New song',duration:12,audioUrl:'new.wav'},true);assert.equal(app.state.settings.musicCues.length,0);assert.equal(app.state.settings.vocalOffsetMs,0);assert.equal(app.state.settings.bassOffsetMs,0);
  assert.equal(feedback.hidden,true);
 }finally{w.close();}
});

test('show feedback loops the strongest available cue per part and a sampled pause without editing the show',async()=>{
 const dom=new JSDOM(fs.readFileSync(path.join(root,'web/index.html'),'utf8'),{url:'https://lightforge.test/',runScripts:'outside-only'}),w=dom.window,d=w.document;
 const moment=(desiredPerceptualTime,realizationStatus,salience,eventClass='vocals')=>({desiredPerceptualTime,realizationStatus,salience,eventClass});
 const show={duration:12,validation:{valid:true},frames:Uint8Array.of(1,2,3),synchronization:{
  selected:8,matched:1,targets:{disabled:1,manualOverride:1},
  eventEvidence:[null,moment(3,'disabled',1),moment(4,'manualOverride',1),moment(6,'matched',1),moment(9,'unrouted',1),
    moment(-1,'suppressed',1),moment(12,'suppressed',1),moment(NaN,'suppressed',1),moment(2,'suppressed',1,'mechanical'),
    moment(1,'suppressed',.1),moment(11.875,'heldWithoutAttack',.9),moment(.25,'suppressed',.8,'bass')],
  issues:[{role:'bass',time:0,desiredPerceptualTime:.25,reason:'No attack'}]
 },choreography:{quality:{validInput:true,negativeSpace:{runs:[null,{start:3,end:2},{start:-1,end:8},{start:3,end:15},{start:2,end:2.5},{start:5,end:7}]}}}};
 const state={project:{id:'test',duration:12},music:{duration:12,analysisVersion:5},settings:{offsetMs:250},show,selection:1};
 const original=structuredClone(state),$=id=>d.getElementById(id),refresh=()=>d.dispatchEvent(new w.Event('lightforge:changed'));
 w.requestAnimationFrame=()=>1;w.cancelAnimationFrame=()=>{};
 w.LightForgeApp={state,vehiclePreview:{},currentShowMatches:()=>!state.saveBlocked,renderFrame(){},drawWave(){},stopInspection(){}};
 try{
  for(const file of ['studio-tools.js','precision-studio.js'])w.eval(fs.readFileSync(path.join(root,'web',file),'utf8'));
  const panel=$('showFeedback'),rows=()=>[...$('feedbackMoments').querySelectorAll('button')];
  assert.equal(panel.hidden,false);assert.equal(rows().length,0);
  await new Promise(resolve=>{panel.addEventListener('toggle',resolve,{once:true});panel.open=true;});
  assert.equal(rows().length,3);
  assert.match(rows()[0].textContent,/voice · 0:11.875.*already on/);
  assert.match(rows()[1].textContent,/bass · 0:00.250.*free output/);
  assert.match(rows()[2].textContent,/0:05.000.*dark for about 2.00 s/);
  assert.match($('feedbackNote').textContent,/muted outputs.*Manual cues/);
  assert.match($('syncIssues').textContent,/0:00.250/);
  assert.equal(w.StudioTools.getLoop().enabled,false);
  for(const [index,a,b] of [[0,11.375,12],[1,0,.75],[2,4.5,7.5]]){
   rows()[index].click();
   assert.equal($('playbackOptions').open,true);assert.equal($('loopTag').hidden,false);
   assert.deepEqual({...w.StudioTools.getLoop()},{a,b,enabled:true});
   assert.equal($('audio').currentTime,a);
  }
  assert.deepEqual(state,original);
  const stale=rows()[1];state.selection++;stale.click();assert.equal($('audio').currentTime,4.5);
  for(const flag of ['busy','loadingProject','composing','needAnalysis','saveBlocked']){
   state[flag]=true;refresh();assert.equal(panel.hidden,true);assert.equal(rows().length,0);
   state[flag]=false;refresh();assert.equal(rows().length,3);
  }
  state.show={...show,synchronization:{selected:1,matched:1,roles:null,issues:[null]},choreography:{}};
  refresh();assert.equal(panel.hidden,true);assert.equal(rows().length,0);
  assert.match($('syncSummary').textContent,/1 \/ 1/);
  state.show={...show,duration:12.02,synchronization:{selected:2,matched:0,eventEvidence:[],targets:{unrouted:1,outsideExport:1}},
    choreography:{quality:{validInput:true,negativeSpace:{runs:[{start:10,end:12.02},{start:2,end:14}]}}}};
  state.music.duration=state.project.duration=12.001;
  refresh();assert.equal(rows().length,1);assert.match(rows()[0].textContent,/dark for about 2.00 s/);
  assert.match($('feedbackNote').textContent,/no available lamp.*timing offset/);
  rows()[0].click();assert.equal(w.StudioTools.getLoop().b,12.001);
  state.show={...show,validation:{valid:false}};refresh();assert.equal(panel.hidden,true);
 }finally{w.close();}
});

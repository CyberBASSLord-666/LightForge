'use strict';
const fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const test=require('node:test'), assert=require('node:assert/strict');
const source=file=>fs.readFileSync(path.join(__dirname,'../web',file),'utf8');

// Exercise the production controls and encoder estimates without an Android
// runtime. The native mock keeps its state across independent page instances.
function page(film){
 const html=source('index.html'),elements={},events={},timers=new Set(),toasts=[];
 for(const [,id] of html.matchAll(/ id="([^"]+)"/g)){
  const control=elements[id]={dataset:{},value:'',setAttribute(){},replaceChildren(){},
   append(item){item.parentElement=control;},addEventListener(event,fn){control[event]=fn;}};
  const option=html.split('<select id="'+id+'">')[1]?.match(/^<option value="([^"]+)"/);
  if(option)control.value=option[1];
 }
 elements.movieTools.open=true;
 const state={view:'studio',settings:{},project:{id:'track',duration:232.896},selection:1,
  show:{duration:232.905,validation:{valid:true},sections:[]},compiled:{sha256:'f'.repeat(64)}};
 const app={state,currentShowMatches:()=>true,saveProject:async()=>true,toast:message=>toasts.push(message),
  offlineTask:async(title,detail,operation)=>operation({}),vehiclePreview:{stage:'rain',view:'custom',paint:0,
   _cutaway:true,zoom:1.2,camera:{position:{toArray:()=>[1,2,4]},zoom:3},controls:{target:{toArray:()=>[0,1,0]}},
   setWrap:async file=>file?{width:500,height:250}:null}};
 const document={hidden:false,getElementById:id=>elements[id],addEventListener(event,fn){events[event]=fn;}};
 const env={LightForgeApp:app,AndroidFilm:film,document,TextEncoder,btoa,
  setTimeout(fn){timers.add(fn);return fn;},clearTimeout(fn){timers.delete(fn);}};
 env.window=env;
 vm.runInNewContext(source('movie-export.js'),env);
 vm.runInNewContext(source('studio-plus.js'),env);
 return {e:elements,env,app,document,events,state,timers,toasts};
}

function service(){
 return {enabled:()=>true,job:{},status(){return JSON.stringify(this.job);},
  start(projectId,sha,config){
   this.started={projectId,sha,...JSON.parse(config)};
   this.job={id:'active',projectId,stage:'rendering',progress:.25,startedAt:Date.now()-120000};
   return this.job.id;
  },cancel(id){this.cancelled=id;this.job.stage='cancelled';}};
}

test('highlight buttons loop the verified hit with a lead-in without exporting or recomposing',async()=>{
 const {e,state,env,events,app}=page(service());
 const loops=[];
 env.StudioTools={loopPassage:(a,b)=>loops.push([a,b])};
 let started=0,scrolled=0;
 e.audio.paused=true;e.play.click=()=>{started++;e.audio.paused=false;};
 e.previewBadge.closest=()=>({scrollIntoView(){scrolled++;}});
 state.show.stepMs=20;
 state.settings.mainBeamAccents=true;
 state.show.choreography={lighting:{mainBeams:{selected:3,matched:3,highlights:[50,1975,11600]}}};
 const refresh=events['lightforge:changed'];
 refresh();
 assert.equal(e.beamLoops.hidden,false);
 assert.equal(e.beamLoop1.textContent,'0:39.5');
 for(const button of [e.beamLoop0,e.beamLoop1,e.beamLoop2])await button.onclick();
 assert.deepEqual(loops,[[0,10],[37.5,47.5],[222.896,232.896]]);
 assert.equal(started,1);assert.equal(scrolled,3);assert.ok(e.playbackOptions.open);
 assert.equal(env.AndroidFilm.started,undefined);
 app.currentShowMatches=()=>false;refresh();
 assert.ok(e.beamLoops.hidden);
 await e.beamLoop1.onclick();
 assert.equal(loops.length,3);
});

test('browser and older Android show foreground guidance and forward exact encode settings',async()=>{
 for(const film of [undefined,{enabled:()=>false}]){
  const {e,env}=page(film);
  assert.match(e.movieMode.textContent,/open and visible/);
  assert.equal(e.movieProfile.value,'efficient');
  assert.equal(e.movieClip.value,'0');
  assert.equal(e.movieRange.textContent,'0:00.0 – 3:52.9');
  e.audio.currentTime=100;e.audio.timeupdate();
  assert.equal(e.movieStorage.textContent,'301 MB');
  assert.equal(e.movieSpace.textContent,'618 MB');
  e.movieHeight.value='2160';e.movieFPS.value='60';e.movieFPS.onchange();
  assert.equal(e.movieStorage.textContent,'1.15 GB');
  e.movieProfile.value='master';e.movieProfile.onchange();
  assert.equal(e.movieStorage.textContent,'2.42 GB');
  assert.match(e.movieWork.textContent,/8×/);
  let options;
  env.LightForgeMovie={...env.LightForgeMovie,exportMovie:async args=>{
   options=args;return {name:'Track.webm',width:3840,height:2160,bytes:2e9};
  }};
  await e.saveMovie.onclick();
  assert.deepEqual([options.height,options.fps,options.profile,options.view],[2160,60,'master','director']);
  assert.deepEqual([options.clipSeconds,options.startSeconds],[0,0]);
  assert.match(e.movieResult.textContent,/Track.webm.*2.00 GB/);
 }
});

test('movie runs without the blocking dialog, restores progress and can be cancelled from another project',async()=>{
 const film=service(),{e,state,document,events,timers}=page(film);
 await Promise.all([e.saveMovie.onclick(),e.saveMovie.onclick()]);
 assert.deepEqual(film.started,{projectId:state.project.id,sha:state.compiled.sha256,
  profile:'efficient',height:1080,fps:30,view:'director',stage:'rain',paint:0,zoom:1.2,clipSeconds:0,startSeconds:0});
 assert.equal(e.movieProgress.value,.25);assert.match(e.movieClock.textContent,/elapsed.*min left/);
 assert.equal(e.saveMovie.disabled,true);assert.equal(e.bestTake.disabled,false);
 assert.equal(timers.size,1);
 document.hidden=true;events.visibilitychange();assert.equal(timers.size,0);
 const next=page(film);
 assert.equal(next.e.movieActivity.hidden,false);
 next.state.view='shows';next.state.project={id:'other'};next.state.show=null;
 next.events['lightforge:changed']();
 assert.equal(next.e.movieActivity.parentElement,next.e.movieShelf);
 await next.e.cancelMovie.onclick();
 assert.equal(film.cancelled,'active');
 assert.equal(next.timers.size,0);assert.equal(next.e.movieActivity.hidden,true);
 assert.equal(next.e.movieBadge.textContent,'');
 document.hidden=false;events.visibilitychange();
 assert.equal(e.movieResult.dataset.stage,'cancelled');
 assert.equal(e.saveMovie.disabled,false);
});

test('clip range follows the media clock, including scrubbing, without overflowing the actual mix',async()=>{
 const {e,state,events,env}=page();
 e.movieClip.value='10';e.movieClip.onchange();
 assert.equal(e.movieStorage.textContent,'13 MB');
 assert.equal(e.movieSpace.textContent,'43 MB');
 e.audio.currentTime=70.41;e.audio.timeupdate();
 assert.equal(e.movieRange.textContent,'1:10.4 – 1:20.4');
 e.audio.currentTime=123.58;e.seek.input();
 assert.equal(e.movieRange.textContent,'2:03.6 – 2:13.6');
 e.movieClip.value='30';e.movieClip.onchange();
 assert.equal(e.movieStorage.textContent,'39 MB');
 e.audio.currentTime=229;e.audio.seeked();
 assert.equal(e.movieRange.textContent,'3:22.9 – 3:52.9');
 assert.match(e.movieClipHelp.textContent,/earlier/);
 let options;
 env.LightForgeMovie={...env.LightForgeMovie,exportMovie:async args=>{
  options=args;return {name:'Track-Clip-30s.webm',width:1920,height:1080,bytes:38e6};
 }};
 await e.saveMovie.onclick();
 assert.deepEqual([options.clipSeconds,options.startSeconds],[30,229]);
 state.project.duration=8.72;state.show={...state.show};events['lightforge:changed']();
 assert.equal(e.movieRange.textContent,'0:00.0 – 0:08.7');
 assert.match(e.movieClipHelp.textContent,/entire song/);
 state.project={id:'new',duration:122};state.show={...state.show};events['lightforge:changed']();
 assert.equal(e.movieClip.value,'0');
 assert.equal(e.movieRange.textContent,'0:00.0 – 2:02.0');
});

test('background and fallback use the same unrounded start even when playback continues during preparation',async()=>{
 const film=service(),{e,app,env,events}=page(film);
 e.movieClip.value='10';e.movieClip.onchange();
 e.movieView.value='current';e.movieView.onchange();
 e.audio.currentTime=35.34956;
 app.saveProject=async()=>{e.audio.currentTime=68;e.audio.timeupdate();return true;};
 await e.saveMovie.onclick();
 assert.equal(film.started.clipSeconds,10);
 assert.equal(film.started.startSeconds,35.34956);
 assert.equal(film.started.stage,'rain');
 assert.equal(film.started.view,'custom');
 assert.equal(e.movieRange.textContent,'0:35.3 – 0:45.3');
 film.job.stage='failed';events.visibilitychange();
 assert.equal(e.movieRange.textContent,'1:08.0 – 1:18.0');
 assert.match(e.retryMovieHere.textContent,/0:35.3 – 0:45.3/);
 let options;
 env.LightForgeMovie={...env.LightForgeMovie,exportMovie:async args=>{
  options=args;return {name:'Track-Clip-10s.webm',width:1920,height:1080,bytes:12e6};
 }};
 await e.retryMovieHere.onclick();
 assert.deepEqual([options.view,options.preview.stage,options.clipSeconds,options.startSeconds],['custom','rain',10,35.34956]);
});

test('a rehearsal loop exports exactly once and cannot silently expand into a full movie',async()=>{
 const film=service(),{e,env,app,events}=page(film);
 let loop={a:null,b:null,enabled:false};
 env.StudioTools={getLoop:()=>loop};
 e.movieClip.value='loop';e.movieClip.onchange();
 assert.equal(e.saveMovie.disabled,true);
 assert.equal(e.movieStorage.textContent,'—');
 assert.match(e.movieClipHelp.textContent,/Set A and B/);
 await e.saveMovie.onclick();
 assert.equal(film.started,undefined);
 loop={a:45.15119,b:52.54328,enabled:false};
 events['lightforge:loop']();
 assert.equal(e.saveMovie.disabled,false);
 assert.equal(e.movieRange.textContent,'0:45.2 – 0:52.5');
 assert.equal(e.movieStorage.textContent,'10 MB');
 e.audio.currentTime=68;e.audio.timeupdate();
 assert.equal(e.movieRange.textContent,'0:45.2 – 0:52.5');
 app.saveProject=async()=>{loop={a:10,b:11};events['lightforge:loop']();return true;};
 await e.saveMovie.onclick();
 assert.equal(film.started.startSeconds,45.15119);
 assert.equal(film.started.endSeconds,52.54328);
 assert.equal(film.started.clipSeconds,0);
 film.job.stage='failed';events.visibilitychange();
 assert.equal(e.movieRange.textContent,'0:10.0 – 0:11.0');
 assert.match(e.retryMovieHere.textContent,/0:45.2 – 0:52.5/);
 loop={a:null,b:null};events['lightforge:loop']();
 assert.equal(e.saveMovie.disabled,true);assert.equal(e.retryMovieHere.disabled,false);
 let options;
 env.LightForgeMovie={...env.LightForgeMovie,exportMovie:async args=>{
  options=args;return {name:'Track-Loop.webm',width:1920,height:1080,bytes:9e6};
 }};
 await e.retryMovieHere.onclick();
 assert.deepEqual([options.startSeconds,options.endSeconds],[45.15119,52.54328]);
 e.movieClip.value='0';e.movieClip.onchange();
 assert.equal(e.saveMovie.disabled,false);
});

test('on return the verified filename and actual size replace active progress',async()=>{
 const film=service(),{e,app,events,document,toasts}=page(film);
 await e.saveMovie.onclick();
 document.hidden=true;events.visibilitychange();
 Object.assign(film.job,{stage:'done',name:'LightForge-Show (1).webm',bytes:165e6});
 document.hidden=false;events.visibilitychange();
 assert.match(e.movieResult.textContent,/Downloads.*LightForge-Show \(1\).webm.*165 MB/);
 assert.equal(e.movieActivity.hidden,true);assert.equal(e.saveMovie.disabled,false);
 events.visibilitychange();assert.equal(toasts.length,1);
 app.state.show={...app.state.show};events['lightforge:changed']();
 assert.equal(e.movieResult.dataset.stage,'done');
});

test('wrap copies are bounded and custom camera, optical zoom and cutaway survive the transition',async()=>{
 for(const fail of [false,true]){
  const film=service(),chunks=[],{e}=page(film);
  const file=new Blob([new Uint8Array(400000)]);
  e.movieView.value='current';e.wrapFile.files=[file];e.wrapFile.onchange();
  await new Promise(resolve=>setImmediate(resolve));
  film.beginWrap=size=>size===file.size?'wrap':'!bad size';
  film.appendWrap=(id,chunk)=>{chunks.push(Buffer.from(chunk,'base64').length);return id==='wrap'&&!fail;};
  film.abandonWrap=id=>{film.abandoned=id;};
  await e.saveMovie.onclick();
  if(fail){
   assert.equal(film.abandoned,'wrap');assert.equal(film.started,undefined);
   assert.equal(e.retryMovieHere.hidden,false);assert.equal(e.saveMovie.disabled,false);
  }else{
   assert.equal(film.abandoned,undefined);
   assert.deepEqual(chunks,[196608,196608,6784]);
   assert.equal(film.started.wrapId,'wrap');
   assert.deepEqual(film.started.camera,{position:[1,2,4],target:[0,1,0],cutaway:true,zoom:3});
  }
 }
});

test('changed projects cannot launch stale work and an explicit foreground retry supersedes service errors',async()=>{
 const film=service(),{app,e,env,events}=page(film);
 app.saveProject=async()=>{app.state.selection++;return true;};
 await e.saveMovie.onclick();assert.equal(film.started,undefined);
 app.saveProject=async()=>true;
 await e.saveMovie.onclick();
 film.job.stage='failed';film.job.detail='No background graphics';events.visibilitychange();
 assert.equal(e.movieResult.textContent,'No background graphics');assert.equal(e.retryMovieHere.hidden,false);
 env.LightForgeMovie={...env.LightForgeMovie,exportMovie:async()=>({name:'Here.webm',width:1920,height:1080,bytes:4e6})};
 await e.retryMovieHere.onclick();
 events.visibilitychange();
 assert.match(e.movieResult.textContent,/Here.webm/);
 assert.equal(e.retryMovieHere.hidden,true);
});

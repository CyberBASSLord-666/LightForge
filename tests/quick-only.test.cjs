'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');
const fs=require('node:fs'),path=require('node:path');
const source=file=>fs.readFileSync(path.join(__dirname,'../web',file),'utf8');
const song=quality=>({analysisVersion:8,duration:8,engine:{quality},bpm:120,beatConfidence:.95,
  beats:Array.from({length:16},(_,i)=>i/2),downbeats:[0,2,4,6],energy:[.8],waveform:[.8],
  sections:[{start:0,end:8,energy:.8}],activityRanges:[{start:0,end:8}],onsets:[]});

function editor(t,{quickOnly=true,job=null}={}){
 const {window:w}=new JSDOM(source('index.html'),{url:'https://app.test/',runScripts:'outside-only'});
 const $=id=>w.document.getElementById(id),starts=[],calls=[],probes=[],saved=[],restores=[],errors=[];
 w.addEventListener('error',event=>errors.push(event.error.message));
 t.after(()=>{w.close();assert.deepEqual(errors,[]);});
 w.LightForgeQuickOnly=quickOnly;
 w.HTMLCanvasElement.prototype.getContext=()=>new Proxy({},{get:()=>()=>{}});
 w.HTMLMediaElement.prototype.pause=()=>{};
 w.HTMLMediaElement.prototype.load=function(){queueMicrotask(()=>this.dispatchEvent(new w.Event('loadedmetadata')));};
 w.requestAnimationFrame=()=>0;w.cancelAnimationFrame=w.scrollTo=()=>{};
 w.matchMedia=()=>({matches:true,addEventListener(){}});
 w.ResizeObserver=w.IntersectionObserver=class{observe(){}};
 w.VehiclePreview=class{render(){}setCamera(){}setStage(){}resize(){}};
 w.LightForgeVersion=require('../web/version.js');
 w.VehicleProfile=require('../web/engine/vehicle-profile.js');
 w.ShowEngine=require('../web/engine/show-engine.js');
 w.MusicCues=require('../web/engine/music-cues.js');
 w.LightForgeStemCache={files(){probes.push('stems');throw Error('No saved audio layers');}};
 w.MusicAnalyzer={async analyze(url,options){calls.push(options);return song(options.analysisQuality);}};
 const compile=(music,settings,compiled)=>({show:w.ShowEngine.generate(music,settings),header:new w.Uint8Array(44),
    compiled:compiled||{sha256:'quick-frames'}});
 w.ShowCompiler={
   generate:async(music,settings)=>compile(music,settings),
   restore:async(compiled,music,settings)=>{restores.push(settings);return compile(music,settings,compiled);}
 };
 w.localStorage.setItem('lightforge-settings',JSON.stringify({analysisQuality:'balanced',instrumentDetail:true,style:'pulse'}));
 w.Android={pickAudio(){},getBootstrap:()=>JSON.stringify({projects:[],backgroundJob:job,deviceCapabilities:{lowRamDevice:true}}),
   getDeviceCapabilities:()=>JSON.stringify({lowRamDevice:true,appStorageFreeBytes:0}),
   saveProject(id,value){saved.push(JSON.parse(value));return true;},
   startAnalysis(id){starts.push(id);return JSON.stringify({id:'job',projectId:id,state:'queued'});},
   startFreshAnalysis(id){starts.push(id);},getAnalysisStatus(){probes.push('status');return null;}
 };
 for(const script of ['app.js','music-insights.js','studio-tools.js','precision-studio.js','cockpit.js','studio-plus.js'])w.eval(source(script));
 const app=w.LightForgeApp,project={id:'song',name:'Song',duration:8,audioUrl:'https://app.test/song.wav'};
 return {w,$,app,starts,calls,probes,saved,restores,open:restoreSaved=>app.selectProject(project,!restoreSaved,{restoreSaved})};
}

test('compact edition ignores stale background jobs, hides unavailable choices and forces Quick Mix for new work',async t=>{
 const job={id:'old',projectId:'previous',state:'completed'};
 const {w,$,app,calls,probes,starts,open}=editor(t,{job});
 assert.equal(app.state.completedRestorePreviewDeferred,false);
 assert.equal(await open(),true);
 w.onNativeEvent('analysisJob',JSON.stringify({...job,state:'running'}));
 w.document.dispatchEvent(new w.Event('visibilitychange'));
 assert.equal(app.state.busy,false);
 assert.equal(app.state.settings.style,'pulse');
 assert.equal(app.state.settings.analysisQuality,'quick');
 assert.deepEqual(Array.from($('analysisQuality').options,o=>o.value),['quick']);
 assert.equal($('analysisQuality').disabled,true);
 assert.equal($('backgroundRecovery').hidden,true);
 assert.ok(!$('analysisAdvice')||$('analysisAdvice').hidden);
 assert.equal($('auditionControls').hidden,true);
 assert.ok($('instrumentDetail').closest('[hidden]'));
 assert.match($('analysisQualityNote').textContent,/Keep LightForge open/);
 assert.doesNotMatch($('backgroundDevice').textContent,/Studio|Balanced|Background analysis/);
 await app.commitChannelSettings({analysisQuality:'precision',instrumentDetail:true});
 assert.equal(app.state.settings.analysisQuality,'quick');
 app.state.settings.analysisQuality='balanced'; // bypass the selector to exercise the execution guard
 await app.generate();
 assert.equal(calls.length,1);
 assert.equal(calls[0].analysisQuality,'quick');
 assert.equal(calls[0].instrumentDetail,undefined);
 assert.equal(calls[0].vocalSemanticEnrichment,false);
 assert.equal(app.currentShowMatches(),true);
 assert.equal($('roleTiming').hidden,true);
 assert.equal($('detectedEvents').closest('details').hidden,true);
 assert.equal($('cueAtPlayhead').disabled,false);
 assert.equal(app.state.music.engine.quality,'quick');
 assert.equal(app.state.settings.analysisQuality,'quick');
 assert.deepEqual(starts,[]);assert.deepEqual(probes,[]);
 for(const id of ['musicalFocusStatus','instrumentNote','generationHint','roleAnalysisStatus','musicInsightText'])
   assert.doesNotMatch($(id).textContent,/Balanced|Studio|GAME|re-analyze to add/i);
});

test('opening, cancelling and undoing replacement preserve a saved full analysis and its verified frames',async t=>{
 const {w,$,app,calls,probes,starts,open,restores}=editor(t);
 const old={settings:{analysisQuality:'precision',instrumentDetail:true,seed:17},music:song('precision'),compiled:{sha256:'old-frames'}};
 old.music.stemCache={duration:8,key:'old'};
 old.music.bassNotes=[{start:1,end:1.45,midi:36,strength:.8,confidence:.95}];
 assert.equal(await open(old),true);
 assert.equal(restores[0].analysisQuality,'precision');
 assert.equal($('roleTiming').hidden,false);
 assert.equal(restores[0].instrumentDetail,true);
 assert.equal(app.projectJson().compiled.sha256,'old-frames');
 assert.equal(calls.length,0);
 assert.equal($('analysisQuality').value,'quick');
 assert.match($('generationHint').textContent,/backup/);
 assert.match($('reanalyzeMusic').textContent,/Quick Mix/);
 const cold=w.MusicAnalyzer.analyze;
 w.MusicAnalyzer.analyze=async(url,options,progress,signal)=>new Promise((_,reject)=>{
   calls.push(options);
   signal.addEventListener('abort',()=>reject(new w.DOMException('Stopped','AbortError')),{once:true});
 });
 const pending=$('reanalyzeMusic').onclick();await new Promise(setImmediate);
 assert.equal(app.state.busy,true);assert.equal(calls[0].analysisQuality,'quick');
 assert.ok(calls[0].analysisRefreshEpoch);
 $('cancelWork').click();await pending;
 assert.equal(app.projectJson().compiled.sha256,'old-frames');
 w.MusicAnalyzer.analyze=cold;await $('reanalyzeMusic').onclick();
 assert.equal(app.projectJson().compiled.sha256,'quick-frames');
 await app.undo();
 assert.equal(app.projectJson().compiled.sha256,'old-frames');
 assert.equal(app.state.settings.analysisQuality,'precision');
 assert.equal($('analysisQuality').value,'quick');
 assert.deepEqual(starts,[]);assert.deepEqual(probes,[]);
});

test('full edition retains the mode picker and native job for the saved Balanced preference',async t=>{
 const {app,$,open,calls,starts}=editor(t,{quickOnly:false});
 await open();
 assert.deepEqual(Array.from($('analysisQuality').options,o=>o.value),['precision','balanced','quick']);
 assert.equal($('analysisQuality').value,'balanced');
 await app.generate();
 assert.deepEqual(calls,[]);assert.deepEqual(starts,['song']);
});

test('native enhancement is tied to the project, survives edits and drops malformed output',async t=>{
 const {w,$,app,open,calls}=editor(t);
 w.LightForgeNativeCues=true;
 w.LightPlanner=require('../web/engine/light-planner.js');
 const cues={version:1,provider:'stereo-attack-v1',rate:44100,frames:352800,lanes:1,events:[[88200,0,850,-750]]};
 const stopped=[];
 let polls=0;
 Object.assign(w.Android,{
   startNativeCues(id){assert.equal(id,'song');return 'job';},
   pollNativeCues(key){assert.equal(key,'job');return polls++?JSON.stringify(cues):'';},
   cancelNativeCues(key){stopped.push(key);}
 });
 await open();await app.generate();
 assert.equal(app.state.music.nativeCues.provider,cues.provider);
 assert.equal($('nativeAccentControl').hidden,false);
 assert.equal($('nativeAccents').checked,true);
 assert.deepEqual(stopped,['job']);
 await app.commitChannelSettings({nativeAccents:false});
 assert.equal(calls.length,1);
 assert.equal(app.state.settings.nativeAccents,false);
 w.Android.pollNativeCues=()=>JSON.stringify({...cues,frames:33});
 await app.generate({freshQuick:true});
 assert.equal(app.state.music.nativeCues,undefined);
 assert.equal(app.state.show.validation.valid,true);
 assert.equal($('nativeAccents').disabled,true);
 w.Android.pollNativeCues=()=>{throw Error('unavailable');};
 await app.generate({freshQuick:true});
 assert.equal(app.state.show.validation.valid,true);
 assert.equal(app.state.music.nativeCues,undefined);
 assert.equal(stopped.length,3);
});

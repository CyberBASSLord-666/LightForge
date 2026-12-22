'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {JSDOM}=require('jsdom');
const source=file=>fs.readFileSync(path.resolve(__dirname,'../web',file),'utf8');

function studio(t,{device={},estimate}={}){
 const {window:w}=new JSDOM(source('index.html'),{url:'https://app.test/',runScripts:'outside-only'});
 t.after(()=>w.close());
 w.HTMLCanvasElement.prototype.getContext=()=>new Proxy({},{get:()=>()=>{}});
 w.HTMLMediaElement.prototype.pause=w.HTMLMediaElement.prototype.load=()=>{};
 w.requestAnimationFrame=()=>0;w.cancelAnimationFrame=w.scrollTo=()=>{};
 w.matchMedia=()=>({matches:true,addEventListener(){}});
 w.VehiclePreview=class{render(){}setCamera(){}setStage(){}resize(){}};
 w.LightForgeVersion=require('../web/version.js');
 w.VehicleProfile=require('../web/engine/vehicle-profile.js');
 w.ShowEngine=require('../web/engine/show-engine.js');
 w.MusicCues=require('../web/engine/music-cues.js');
 w.MusicAnalyzer={};w.ShowCompiler={};
 const writes=[],starts=[];
 w.Android={pickAudio(){},getBootstrap:()=>JSON.stringify({projects:[]}),
  getDeviceCapabilities:()=>JSON.stringify(device),
  saveProject(id,body){writes.push(JSON.parse(body));return true;},
  startAnalysis(id){starts.push(id);return JSON.stringify({id:'job',projectId:id,state:'queued'});}
 };
 if(estimate)Object.defineProperty(w.navigator,'storage',{value:{estimate}});
 for(const script of ['app.js','studio-tools.js','cockpit.js'])w.eval(source(script));
 const app=w.LightForgeApp,$=id=>w.document.getElementById(id);
 return {w,$,app,writes,starts,
  open:(duration=180,id='track')=>app.selectProject({id,name:'Song',duration,audioUrl:'song.wav'},true),
  signal:data=>w.onNativeEvent('deviceCapabilities',JSON.stringify(data)),
  message:()=>$('analysisAdvice')&&!$('analysisAdvice').hidden?$('analysisAdviceText').textContent:'',
  button:()=>w.document.querySelector('#analysisAdvice button')
 };
}

// The real storage reservation is the authority. A fresh store has no valid
// saved passages and ample quota, so the worker has no files to re-check.
async function workerReservation(){
 const empty={async *entries(){},getDirectoryHandle(){return this;},
  getFileHandle(name,{create}={}){
   if(!create)throw new DOMException(name,'NotFoundError');
   return {createWritable:()=>({write(){},close(){}})};
  }};
 const storage={getDirectory:()=>empty,estimate:async()=>({usage:0,quota:100e9})};
 const ctx=vm.createContext({crypto,TextEncoder,navigator:{storage},importScripts(){},
  LightForgeMdxSeparator:require('../web/analysis/separator-mdx.js')});
 ctx.self=ctx;
 for(const file of ['analysis/work-store.js','analysis/worker.js'])vm.runInContext(source(file),ctx);
 const store=await ctx.LightForgeAnalysisStore.open('a'.repeat(64));
 return async(frames,quality)=>(await store.reserve(ctx.separationStoragePlan(frames,quality))).requiredBytes;
}

test('fresh-run storage advice agrees to the byte with both workers, including partial passages and the four-hour limit',async t=>{
 const {open,app,signal,message}=studio(t),reserve=await workerReservation();
 const mdx=require('../web/analysis/separator-mdx.js').constants;
 for(const frames of [44100,mdx.CORE,mdx.CORE+1,441000,441001,44100*243+1,44100*14400]){
  assert.equal(await open(frames/44100,'p'+frames),true);
  for(const quality of ['precision','balanced']){
   await app.commitChannelSettings({analysisQuality:quality});
   const bytes=await reserve(frames,quality);
   signal({appStorageFreeBytes:bytes});assert.equal(message(),'');
   signal({appStorageFreeBytes:bytes-1});
   assert.match(message(),quality==='balanced'?/fresh Balanced/:/fresh Studio/);
   assert.equal(app.state.settings.analysisQuality,quality);
  }
 }
});

test('a memory advisory neither changes Studio nor starts work. Balanced is an explicit undoable edit',async t=>{
 const {open,app,$,button,message,writes,starts}=studio(t,{device:{lowRamDevice:true}});
 await open();
 assert.match(message(),/less memory/);assert.equal($('analysisQuality').value,'precision');
 assert.equal(app.state.history.length,0);assert.equal($('quickAction').disabled,false);
 assert.equal($('analysisAdviceText').getAttribute('role'),'status');
 await button().onclick();
 assert.equal($('analysisQuality').value,'balanced');assert.equal(message(),'');
 assert.deepEqual(starts,[]);assert.equal(app.state.history.length,1);
 await app.saveProject();assert.equal(writes.at(-1).settings.analysisQuality,'balanced');
 assert.doesNotMatch(JSON.stringify(writes),/appStorageFreeBytes|lowRamDevice|quotaFree/);
 await app.undo();assert.equal($('analysisQuality').value,'precision');assert.match(message(),/Balanced/);
 await $('quickAction').onclick();assert.deepEqual(starts,['track']);
 assert.equal(writes.at(-1).settings.analysisQuality,'precision');assert.equal(message(),'');
});

test('use the tighter of Android space and origin quota without promising Balanced on a full disk',async t=>{
 let probes=0;
 const {open,$,signal,message,button,app}=studio(t,{device:{appStorageFreeBytes:5e9},
  estimate:async()=>{probes++;return {usage:800e6,quota:1e9};}});
 await open();
 assert.match(message(),/200 MB available/);assert.equal(button().hidden,false);
 await app.commitChannelSettings({intensity:.6});assert.equal(probes,1);
 signal({appStorageFreeBytes:0,lowMemory:true});
 assert.match(message(),/Free up space/);assert.match(message(),/low memory/);
 assert.equal(button().hidden,true);assert.equal($('generate').disabled,false);
 await button().onclick();assert.equal(app.state.settings.analysisQuality,'precision');
 await app.commitChannelSettings({analysisQuality:'balanced'});
 assert.match(message(),/fresh Balanced/);assert.equal(button().hidden,true);
 signal({appStorageFreeBytes:5e9});await new Promise(setImmediate);
 assert.equal(message(),'');
});

test('stale quota responses, blocked capability APIs and unrelated saved shows cannot revive advice',async t=>{
 let finish;
 const {open,app,w,signal,message}=studio(t,{estimate:()=>new Promise(resolve=>{finish=resolve;})});
 await open(350,'one');const old=finish;
 w.Android.getDeviceCapabilities=()=>{throw Error('unavailable');};
 w.navigator.storage.estimate=async()=>{throw Error('quota withheld');};
 await open(10,'two');old({quota:1,usage:1});await new Promise(setImmediate);
 assert.equal(message(),'');signal({appStorageFreeBytes:-1,lowMemory:'false'});assert.equal(message(),'');
 signal({lowMemory:true});assert.match(message(),/low memory/);
 app.state.music={analysisVersion:8};app.state.needAnalysis=false;
 signal({lowMemory:true});assert.equal(message(),'');
 app.state.needAnalysis=true;signal({lowMemory:true});assert.match(message(),/low memory/);
 app.state.saveBlocked=true;signal({lowMemory:true});assert.equal(message(),'');
});
test('Quick Mix skips separation estimates and ignores a late Studio quota result',async t=>{
 let resolveProbe,queries=0;
 const {open,app,message,signal}=studio(t,{device:{lowRamDevice:true},estimate:()=>{queries++;return new Promise(resolve=>{resolveProbe=resolve;});}});
 await open();assert.match(message(),/Balanced/);
 await app.commitChannelSettings({analysisQuality:'quick'});
 resolveProbe({quota:100,usage:99});await new Promise(setImmediate);
 signal({lowMemory:true,appStorageFreeBytes:0});
 assert.equal(message(),'');assert.equal(queries,1);assert.equal(app.state.settings.analysisQuality,'quick');
});

test('Quick Mix uses cancellable foreground analysis on Android, then Balanced still starts a native job',async t=>{
 const {open,app,$,w,starts}=studio(t);
 await open();
 $('analysisQuality').value='quick';await $('analysisQuality').onchange();
 assert.match($('analysisQualityNote').textContent,/Keep LightForge open/);
 const audio=$('audio');
 app.state.project.previewUrl=audio.src;
 Object.defineProperty(audio,'readyState',{value:1});
 let active;
 w.MusicAnalyzer.analyze=(url,options,progress,signal)=>new Promise((resolve,reject)=>{
  active={url,options,signal};
  signal.addEventListener('abort',()=>reject(new w.DOMException('Stopped','AbortError')),{once:true});
 });
 const pending=app.generate();await new Promise(setImmediate);
 assert.deepEqual(starts,[]);assert.equal(active?.options.analysisQuality,'quick');
 assert.equal(active.url,app.state.project.audioUrl);assert.equal($('backgroundContinue').hidden,true);
 assert.equal(app.state.busy,true);$('cancelWork').click();await pending;
 assert.equal(active.signal.aborted,true);assert.equal(app.state.busy,false);
 assert.equal(app.state.show,null);
 await app.commitChannelSettings({analysisQuality:'balanced'});await app.generate();
 assert.deepEqual(starts,['track']);
});

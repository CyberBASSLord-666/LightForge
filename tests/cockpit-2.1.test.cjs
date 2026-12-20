'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom'),fs=require('node:fs'),path=require('node:path');
const run=require('./worker-harness.cjs'),root=path.resolve(__dirname,'..');
test('cockpit navigation preserves real transactional cue editing and project changes',async()=>{
 const dom=new JSDOM(fs.readFileSync(path.join(root,'web/index.html'),'utf8'),{url:'https://lightforge.test/',runScripts:'outside-only'}),w=dom.window,d=w.document;
 const music={duration:12,bpm:120,beats:Array.from({length:24},(_,i)=>i*.5),waveform:[.7],beatConfidence:.9,sections:[{start:0,end:12,energy:.7}],analysisVersion:5};
 const saved={settings:{dance:'off',seed:5},music},writes=[];
 w.HTMLCanvasElement.prototype.getContext=()=>new Proxy({},{get:()=>()=>{}});w.scrollTo=()=>{};w.requestAnimationFrame=()=>0;w.cancelAnimationFrame=()=>{};w.matchMedia=()=>({matches:true,addEventListener(){}});
 w.HTMLMediaElement.prototype.pause=function(){};w.HTMLMediaElement.prototype.load=function(){};
 w.VehiclePreview=class{render(){}setCamera(){}setStage(){}setQuality(){}resize(){}};
 w.LightForgeVersion=require('../web/version.js');w.ShowEngine=require('../web/engine/show-engine.js');w.VehicleProfile=require('../web/engine/vehicle-profile.js');w.MusicCues=require('../web/engine/music-cues.js');
 w.ShowCompiler={generate:(music,settings)=>run(path.join(root,'web/engine'),{action:'generate',music,settings}),restore:(compiled,music,settings)=>run(path.join(root,'web/engine'),{action:'restore',compiled,music,settings})};
 w.Android={pickAudio(){},getBootstrap:()=>JSON.stringify({projects:[],version:'2.0.0'}),saveProject:(id,body)=>{writes.push(JSON.parse(body));return true;}};
 w.fetch=async()=>({ok:true,json:async()=>structuredClone(saved)});
 const loops=[];w.StudioTools={loopPassage:(...range)=>{loops.push(range);return true;}};
 try{
  w.eval(fs.readFileSync(path.join(root,'web/app.js'),'utf8'));w.eval(fs.readFileSync(path.join(root,'web/precision-studio.js'),'utf8'));w.eval(fs.readFileSync(path.join(root,'web/cockpit.js'),'utf8'));
  const app=w.LightForgeApp;await app.selectProject({id:'a',name:'Cue fixture',duration:12,audioUrl:'song.wav',projectUrl:'project.json'});
  const starter=d.getElementById('startStyle'),playShow=d.getElementById('playShow');
  const styles=d.querySelector('.style-options');
  assert.equal(starter.hidden,true);assert.equal(playShow.hidden,false);
  assert.equal(styles.closest('#panel-compose')!==null,true);
  assert.equal(d.getElementById('displayOptions').open,false);
  assert.equal(d.getElementById('playbackOptions').open,false);
  assert.equal(d.getElementById('quickAction').textContent,'Export');
  const player=d.getElementById('play'),originalPlay=player.onclick;
  let toggles=0;player.onclick=()=>{toggles++};playShow.click();player.onclick=originalPlay;
  assert.equal(toggles,1);
  // A closed lamp grid shouldn't churn DOM nodes. Its visible summary clock
  // still moves, and opening it while paused must show the last rendered state.
  const grid=d.getElementById('lampMonitor'),monitor=grid.closest('details');
  const observer=new w.MutationObserver(()=>{});
  observer.observe(grid,{subtree:true,attributes:true,childList:true,characterData:true});
  assert.equal(monitor.open,false);
  for(let i=0;i<100;i++)app.renderFrame(i/50);
  assert.equal(observer.takeRecords().length,0);
  const readAt=t=>{
   const data=w.ShowEngine.stateAt(app.state.show,t);
   assert.match(d.getElementById('frameCounter').textContent,new RegExp('Frame '+data.frame+' '));
   monitor.open=true;monitor.dispatchEvent(new w.Event('toggle'));
   for(const cell of grid.children){
    const rgb=cell.dataset.rgb;
    const bytes=rgb===undefined?null:data.interior[Number(rgb)];
    const level=bytes?Math.max(...bytes)/255:Math.max(...cell.dataset.channels.split(',').map(c=>data.lights[Number(c)-1]||0));
    assert.equal(Number(cell.dataset.level),level);
    assert.equal(cell.classList.contains('lit'),level>.005);
    const value=bytes?'#'+bytes.map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase():Math.round(level*100)+'%';
    assert.equal(cell.querySelector('b').textContent,value);
   }
  };
  readAt(99/50);
  assert.ok(observer.takeRecords().length>0);
  app.renderFrame(99/50);
  assert.equal(observer.takeRecords().length,0);
  monitor.open=false;
  app.renderFrame(5.17);
  assert.equal(observer.takeRecords().length,0);
  readAt(5.17);
  observer.disconnect();monitor.open=false;
  d.getElementById('workspace-review').click();assert.equal(d.getElementById('panel-review').hidden,false);assert.equal(d.getElementById('panel-compose').hidden,true);
  const audio=d.querySelector('audio');Object.defineProperty(audio,'duration',{value:Infinity,configurable:true});audio.onloadedmetadata();assert.equal(d.getElementById('totalTime').textContent,'0:12');assert.equal(d.getElementById('seek').max,'12');
  assert.equal(app.state.show.version,require('../web/version.js').name);assert.equal(d.getElementById('precisionStudio').hidden,false);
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
  // An unfinished draft belongs to this song, even when it has no saved cue ID.
  const workspace=d.getElementById('cueWorkspace');
  workspace.open=true;
  val('cueRole','bass');d.getElementById('cueRole').onchange();
  val('musicCueLabel','First song only');val('musicCueStrength',57);val('musicCuePitch',41);
  d.dispatchEvent(new w.Event('lightforge:changed'));
  assert.equal(workspace.open,true);assert.equal(d.getElementById('musicCueLabel').value,'First song only');
  const corrections={bpmOverride:101,offsetMs:330,meterOverride:3,tempoScale:2,downbeatAnchor:1.5};
  Object.assign(app.state.settings,corrections,{style:'cinematic',analysisQuality:'balanced'});
  await app.selectProject({id:'b',name:'New song',duration:12,audioUrl:'new.wav'},true);assert.equal(app.state.settings.musicCues.length,0);assert.equal(app.state.settings.vocalOffsetMs,0);assert.equal(app.state.settings.bassOffsetMs,0);
  await app.saveProject();
  const fresh=writes.at(-1);assert.equal(fresh.projectId,'b');
  for(const [key,value] of Object.entries({bpmOverride:null,offsetMs:0,meterOverride:null,tempoScale:1,downbeatAnchor:null,style:'cinematic',analysisQuality:'balanced',dance:'off'})){
   assert.equal(fresh.settings[key],value,key);
  }
  assert.equal(d.getElementById('bpmOverride').value,'');
  assert.equal(d.getElementById('offsetMs').value,'0');
  assert.equal(workspace.open,false);
  const defaults={cueRole:'vocals',musicCueLabel:'',musicCueStart:'0',musicCueEnd:'0.3',musicCueAction:'accent',musicCueStrength:'80',musicCuePitch:''};
  for(const [id,value] of Object.entries(defaults))assert.equal(d.getElementById(id).value,value,id);
  assert.equal(starter.hidden,false);assert.equal(playShow.hidden,true);
  assert.equal(starter.querySelector('.style-options'),styles);
  assert.equal(d.querySelectorAll('.style-options').length,1);
  starter.querySelector('[data-style="pulse"]').click();
  assert.equal(app.state.settings.style,'pulse');
  assert.match(starter.textContent,/Sharp hits that follow/);
  assert.equal(starter.querySelector('[aria-checked="true"]').dataset.style,'pulse');
  Object.assign(saved.settings,corrections);
  await app.selectProject({id:'a',name:'Reopen',duration:12,audioUrl:'song.wav',projectUrl:'project.json'});
  assert.equal(starter.hidden,true);assert.equal(playShow.hidden,false);
  for(const [key,value] of Object.entries(corrections))assert.equal(app.state.settings[key],value,key);
  assert.equal(d.querySelector('#panel-compose .style-options'),styles);
  assert.equal(d.querySelectorAll('[data-style]').length,3);
 }finally{w.close();}
});

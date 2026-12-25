/* LightForge mobile studio — offline UI, native Android storage and live exported-frame preview. */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const diagnostics=window.LightForgeDiagnostics;
const quickOnly=globalThis.LightForgeQuickOnly===true;
// Older projects bind saved frames to their original settings. Constrain new
// work at the input boundary without changing an existing project's signature.
const forAnalysis=settings=>quickOnly?{...settings,analysisQuality:'quick',instrumentDetail:false}:settings;
if(quickOnly){
 for(const el of document.querySelectorAll('[data-quick-copy]'))el.textContent=el.dataset.quickCopy;
 for(const el of document.querySelectorAll('[data-full-control]'))el.hidden=true;
 for(const option of $('analysisQuality').querySelectorAll('option:not([value="quick"])'))option.remove();
 $('analysisQuality').disabled=true;
}
const native = () => window.Android && typeof window.Android.pickAudio === 'function';
const clone = x => JSON.parse(JSON.stringify(x));
// A completed background job is restored before the ordinary project fetch
// path is allowed to own the Studio.  Keep its durable payload transport
// bounded: a WebView request that never resolves must not leave the completed
// job, loading overlay and preview permanently latched together.
const COMPLETED_RESTORE_PROJECT_CHUNK_BYTES=48*1024,COMPLETED_RESTORE_PROJECT_MAX_BYTES=64*1024*1024,COMPLETED_RESTORE_PROJECT_READ_TIMEOUT_MS=12000;
const musicalExpressionKeys=Object.freeze(['vocalSemanticEnrichment','recurrenceAnalysis','semanticChoreography','vocalChoreography','motifEvolution']);
const recommendedExpression=Object.freeze(Object.fromEntries(musicalExpressionKeys.map(key=>[key,true])));
const defaults = {...recommendedExpression,style:'festival',intensity:.85,dance:'expressive',stepMs:20,sensitivity:.82,beatDivision:'auto',bpmOverride:null,offsetMs:0,palette:'heat',mainBeamAccents:true,enabled:{windows:true,mirrors:true,trunk:true,charge:true,interior:true},optionalFog:false,outerBeamRamping:false,outputEnabled:{},manualCues:[],sectionOverrides:{},seed:2025,analysisQuality:'precision',movementDensity:.7,downbeatAnchor:null,meterOverride:null,tempoScale:1,vocalFocus:.85,bassFocus:.9,vocalRegions:[],musicCues:[],vocalOffsetMs:0,bassOffsetMs:0};
const state = {audition:'mix',auditionAvailable:false,auditionLoading:false,project:null,music:null,show:null,settings:forAnalysis(clone(defaults)),projects:[],history:[],future:[],compiled:null,exportHeader:null,saveBlocked:false,composing:false,compileId:0,compileAbort:null,renderedSettingsKey:null,showMusic:null,pendingExport:null,busy:false,job:0,abort:null,view:'studio',editing:null,needAnalysis:false,previewMode:0,exportId:null,lastSave:0,acceptProgress:false,selection:0,loadingProject:false,pendingProjectAction:null,soloPreview:null,completedRestore:null,completedRestorePreviewDeferred:false,analysisExecutionMode:'resume'};
const audio=$('audio');let auditionEpoch=0,availabilityEpoch=0,auditionAbort=null,auditionURL=null,auditionIntent=null,auditionSignature=null,analysisFallback=null,completedRestoreEpoch=0;let progressClock,toastTimer,saveTimer,regenTimer,lastDraw=0,lastSection=-1,frameRequest=0,dbPromise;
let previewPaused=document.hidden,nativePreviewPaused=false,pagePreviewPaused=false;
function auditionChanged(){document.dispatchEvent(new CustomEvent('lightforge:changed'));}
function mixAudioUrl(){return state.project?.previewUrl||state.project?.audioUrl||'';}
function stemSignature(meta){return meta&&typeof meta==='object'?JSON.stringify([meta.version,meta.key,meta.samples,meta.duration,meta.sourceId]):'';}
function abandonAudition(){
 auditionEpoch++;availabilityEpoch++;auditionAbort?.abort();auditionAbort=null;auditionIntent=null;auditionSignature=null;
 const old=auditionURL;auditionURL=null;state.audition='mix';state.auditionAvailable=false;state.auditionLoading=false;
 if(old){audio.pause();audio.removeAttribute('src');audio.load();URL.revokeObjectURL(old);}auditionChanged();
}
function loadAuditionSource(src,position,signal){
 return new Promise((resolve,reject)=>{
  let timer;
  const finish=(error)=>{clearTimeout(timer);audio.removeEventListener('loadedmetadata',loaded);audio.removeEventListener('error',failed);signal.removeEventListener('abort',aborted);if(error)reject(error);else resolve();};
  const loaded=()=>{if(audio.src!==src)return;try{audio.currentTime=Math.max(0,Math.min(position,Number.isFinite(audio.duration)?audio.duration:position));finish();}catch(error){finish(error);}};
  const failed=()=>finish(Error('This listening layer could not be decoded. Re-analyze the track to recreate it.'));
  const aborted=()=>finish(new DOMException('Listening layer changed','AbortError'));
  if(signal.aborted){aborted();return;}
  audio.addEventListener('loadedmetadata',loaded);audio.addEventListener('error',failed);signal.addEventListener('abort',aborted,{once:true});
  timer=setTimeout(()=>finish(Error('The listening layer took too long to open. Try again.')),15000);
  if(audio.src===src&&audio.readyState>=1)loaded();else{audio.src=src;audio.load();}
 });
}
async function setAudition(mode,{internal=false,resume=true}={}){
 if(quickOnly&&mode!=='mix')throw Error('Quick Mix plays the full song.');
 if(!['mix','vocals','accompaniment'].includes(mode))throw Error('Choose Full song, Voice or Backing.');
 if(!state.project||state.loadingProject||(!internal&&(state.busy||state.composing)))throw Error('Wait for the current operation to finish.');
 const project=state.project,selection=state.selection,meta=state.music?.stemCache,signature=stemSignature(meta);
 const intent=auditionIntent&&auditionIntent.project===project&&auditionIntent.selection===selection?auditionIntent:{project,selection,time:audio.currentTime||0,playing:!audio.paused,replacing:false};
 const ticket=++auditionEpoch;auditionAbort?.abort();const controller=new AbortController();auditionAbort=controller;auditionIntent=intent;
 const current=()=>ticket===auditionEpoch&&state.project===project&&state.selection===selection&&(mode==='mix'||signature===stemSignature(state.music?.stemCache));
 state.auditionLoading=true;updateButtons();let nextURL=null;
 try{
  let src=mixAudioUrl();
  if(mode!=='mix'){
   if(!window.LightForgeStemCache)throw Error('The listening tools are still loading. Try again.');
   if(!meta||!Number.isFinite(meta.duration)||Math.abs(meta.duration-project.duration)>.002)throw Error('Re-analyze this track to create matching voice and backing previews.');
   const files=await LightForgeStemCache.files(meta);if(!current())return false;
   nextURL=URL.createObjectURL(files[mode]);src=nextURL;
  }
  if(!current())return false;
  if(!intent.replacing&&Number.isFinite(audio.currentTime))intent.time=Math.max(0,audio.currentTime);intent.replacing=true;
  audio.pause();const oldURL=auditionURL;auditionURL=nextURL;nextURL=null;
  const loading=loadAuditionSource(src,intent.time,controller.signal);if(oldURL)URL.revokeObjectURL(oldURL);
  await loading;if(!current())return false;
  state.audition=mode;if(mode!=='mix')state.auditionAvailable=true;
  if(intent.playing&&resume&&!state.busy&&!previewPaused&&!document.hidden){try{await audio.play();}catch(error){if(current()&&error.name!=='AbortError')toast('The listening layer is ready. Press play to continue.');}}
  if(!current())return false;renderFrame(audio.currentTime||0);drawWave();return true;
 }catch(error){
  if(!current()||error.name==='AbortError')return false;
  if(mode!=='mix'){
   state.auditionAvailable=false;
   try{await setAudition('mix',{internal:true,resume});}catch{}
  }
  if(mode!=='mix'&&['NotFoundError','NotReadableError','SecurityError'].includes(error.name))throw Error('The saved listening layers are unavailable. Re-analyze this track to create them again.');
  throw error;
 }finally{
  if(nextURL)URL.revokeObjectURL(nextURL);
  if(ticket===auditionEpoch){state.auditionLoading=false;auditionIntent=null;auditionAbort=null;updateButtons();}
 }
}
async function refreshAuditionAvailability({force=false}={}){
 const project=state.project,selection=state.selection,meta=state.music?.stemCache,signature=stemSignature(meta);
 if(!force&&signature===auditionSignature)return state.auditionAvailable;
 const changed=signature!==auditionSignature;auditionSignature=signature;state.auditionAvailable=false;const ticket=++availabilityEpoch;
 if(changed&&(state.audition!=='mix'||state.auditionLoading)&&project&&!state.loadingProject){try{await setAudition('mix',{internal:true,resume:!state.busy});}catch{}}
 const current=()=>ticket===availabilityEpoch&&state.project===project&&state.selection===selection&&signature===stemSignature(state.music?.stemCache);
 if(!current())return false;
 if(quickOnly||!project||!meta||!window.LightForgeStemCache||!Number.isFinite(meta.duration)||Math.abs(meta.duration-project.duration)>.002){auditionChanged();return false;}
 try{await LightForgeStemCache.files(meta);if(current())state.auditionAvailable=true;}catch{if(current()){state.auditionAvailable=false;if(state.audition!=='mix'){try{await setAudition('mix',{internal:true,resume:!state.busy});}catch{}}}}
 if(current())auditionChanged();return current()&&state.auditionAvailable;
}
function restoreAnalysisFallback(){if(analysisFallback&&state.music===analysisFallback.music&&state.renderedSettingsKey===analysisFallback.settingsKey&&state.renderedSettingsKey===JSON.stringify(state.settings))state.needAnalysis=false;analysisFallback=null;}
function parse(value,fallback={}){try{return typeof value==='string'?JSON.parse(value):value||fallback;}catch{return fallback;}}
function formatTime(sec){sec=Number.isFinite(Number(sec))?Math.max(0,Number(sec)):0;return `${Math.floor(sec/60)}:${String(Math.floor(sec%60)).padStart(2,'0')}`;}
function text(el,value){el.textContent=String(value==null?'':value);}
function toast(message,error=false){if(error)diagnostics?.log('error','app',message);clearTimeout(toastTimer);text($('toast'),message);$('toast').hidden=false;$('toast').classList.toggle('error',error);toastTimer=setTimeout(()=>$('toast').hidden=true,error?7500:4200);}
// Missing flags belong to historical projects and keep their original arrangement.
function mergeSettings(s){
 // An absent option on an existing project is part of its checksummed input.
 // Do not inject a new default into a saved arrangement on open or undo.
 const base=clone(defaults);
 if(!Object.hasOwn(s||{},'mainBeamAccents')){delete base.mainBeamAccents;base.palette='aurora';}
 return {...base,...s,...Object.fromEntries(musicalExpressionKeys.map(key=>[key,s?.[key]===true])),enabled:{...defaults.enabled,...(s?.enabled||{})},sectionOverrides:s?.sectionOverrides||{}};}
function bridge(method,...args){try{return window.Android?.[method]?.(...args);}catch(e){diagnostics?.log('error','bridge',e);toast(e.message||'The device action could not be completed.',true);throw e;}}
function completedRestoreNeedsPreviewDeferral(job){return !quickOnly&&!!job?.id&&job.state==='completed'&&localStorage.getItem('lightforge-background-ack')!==job.id;}
function setCompletedRestorePreviewDeferred(deferred){
 const next=!!deferred;if(state.completedRestorePreviewDeferred===next)return;
 state.completedRestorePreviewDeferred=next;vehiclePreview?.setLoadDeferred?.(next);
}
function nav(view){if(view!=='studio')stopInspection();if(!['studio','shows','guide'].includes(view))view='studio';state.view=view;document.querySelectorAll('.view').forEach(el=>el.classList.toggle('active',el.id===view));document.querySelectorAll('.nav-item').forEach(el=>{el.classList.toggle('active',el.dataset.navigate===view);if(el.dataset.navigate===view)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');});if(view==='shows'){if(native()&&!state.busy)applyBootstrap(parse(bridge('getBootstrap'),{}));else renderProjects();}window.scrollTo({top:0,behavior:'instant'});resizeCanvases();}
async function readBootstrap(){
 let background=null;
 text($('appVersion'),window.LightForgeVersion?.name);
 if(native()){
  const data=parse(bridge('getBootstrap'),{});background=quickOnly?null:data.backgroundJob||null;state.backgroundJob=background;
  state.backgroundSyncPending=completedRestoreNeedsPreviewDeferral(background);setCompletedRestorePreviewDeferred(state.backgroundSyncPending);
  applyBootstrap(data);state.lastProjectId=(backgroundActive(background)||state.backgroundSyncPending)?background.projectId:data.lastProjectId;
  renderDeviceCapabilities(data.deviceCapabilities);
 }else{state.projects=parse(localStorage.getItem('lightforge-projects'),[]);state.lastProjectId=localStorage.getItem('lightforge-last-project');renderProjects();}
 try{state.settings=forAnalysis(mergeSettings(parse(localStorage.getItem('lightforge-settings'),defaults)));}catch{}
 // An unacknowledged completed job owns its restore in handleBackgroundJob.
 // Loading it here first duplicates verification and can reopen the studio
 // after the user has navigated away during that first asynchronous restore.
 syncControls();if(!state.project&&state.lastProjectId&&!state.backgroundSyncPending){const p=state.projects.find(p=>p.id===state.lastProjectId);if(p)await selectProject(p);}
 if(background)await handleBackgroundJob(background);
}
function applyBootstrap(data){if(Array.isArray(data.projects)){state.projects=data.projects;for(const project of data.projects)diagnostics?.protectText(project.name);}if(data.version)text($('appVersion'),data.version);if('pendingExport'in data)state.pendingExport=data.pendingExport;if(state.project){const p=state.projects.find(p=>p.id===state.project.id);if(p){Object.assign(state.project,p);text($('trackTitle'),p.name);}}if(state.pendingProjectAction?.kind==='rename'&&state.projects.some(p=>p.id===state.pendingProjectAction.id&&p.name===state.pendingProjectAction.name)){state.pendingProjectAction=null;endBusy();toast('Show renamed.');}if(state.pendingProjectAction?.kind==='delete'&&!state.projects.some(p=>p.id===state.pendingProjectAction.id)){const id=state.pendingProjectAction.id;state.pendingProjectAction=null;finishProjectDeletion(id);endBusy();toast('Show deleted.');}renderProjects();document.dispatchEvent(new CustomEvent('lightforge:changed'));}
function setProgress(info){diagnostics?.progress('progress',info);const {progress=0,stage='Working',detail,message}=info;if(!state.busy)return;state.progressFacts={...info};state.progressLastAt=Date.now();renderProgressFacts();const p=Math.max(0,Math.min(1,progress>1?progress/100:progress));$('progressBar').style.width=(p*100)+'%';$('progressBar').parentElement.setAttribute('aria-valuenow',String(Math.round(p*100)));text($('progressPercent'),Math.round(p*100)+'%');text($('progressStage'),stage);text($('progressDetail'),detail||message||'Preparing your show…');const titles={separat:'Separating voice and accompaniment',vocal:'Reading the voice phrasing',voice:'Reading the voice phrasing',pitch:'Following notes and holds',restore:'Restoring your show',duplicate:'Creating your new version',import:'Bringing your music in',decode:'Preparing the audio',model:'Warming up the neural engine',neural:'Listening to the rhythm',beats:'Finding the groove',structure:'Reading the arrangement',generate:'Choreographing your show',export:'Packing your light show'};const key=Object.keys(titles).find(k=>String(stage).toLowerCase().includes(k));if(key)text($('progressTitle'),titles[key]);}
function beginBusy(title,detail){diagnostics?.log('info','operation',title);state.busy=true;state.job++;state.busyStartedAt=Date.now();state.progressLastAt=state.busyStartedAt;state.progressFacts={};clearInterval(progressClock);progressClock=setInterval(renderProgressFacts,1000);$('processing').hidden=false;text($('progressTitle'),title);text($('progressDetail'),detail);text($('progressStage'),'Preparing');text($('progressPercent'),'0%');$('progressBar').style.width='0%';$('progressBar').parentElement.setAttribute('aria-valuenow','0');$('cancelWork').disabled=false;renderProgressFacts();renderBackgroundNote();audio.pause();updateButtons();return state.job;}
function endBusy(){if(state.busy)diagnostics?.log('info','operation','Processing dialog closed');state.busy=false;clearInterval(progressClock);if($('backgroundContinue'))$('backgroundContinue').hidden=true;if($('backgroundPower'))$('backgroundPower').hidden=true;$('processing').hidden=true;state.abort=null;updateButtons();}
function openAudioPicker(){if(state.busy)return;if(native()){state.acceptProgress=true;bridge('pickAudio');}else $('browserFile').click();}
async function db(){
 if(!dbPromise){
  const opening=new Promise((resolve,reject)=>{
   const r=indexedDB.open('lightforge',1);
   r.onupgradeneeded=()=>{r.result.createObjectStore('audio');r.result.createObjectStore('projects');};
   r.onsuccess=()=>{const connection=r.result;connection.onversionchange=()=>{connection.close();dbPromise=null;};resolve(connection);};
   r.onerror=()=>reject(r.error);
  });
  dbPromise=opening;
  opening.catch(()=>{if(dbPromise===opening)dbPromise=null;});
 }
 return dbPromise;
}
async function dbGet(store,key){const d=await db();return new Promise((resolve,reject)=>{const tx=d.transaction(store),r=tx.objectStore(store).get(key);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);tx.onabort=()=>reject(tx.error||new Error('The storage read was interrupted. Try again.'));});}
async function dbWrite(store,key,value,remove=false){
 const d=await db();return new Promise((resolve,reject)=>{
  const tx=d.transaction(store,'readwrite'),objectStore=tx.objectStore(store);
  if(remove)objectStore.delete(key);else objectStore.put(value,key);
  tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);
  tx.onabort=()=>reject(tx.error||new Error('The storage write was interrupted. Try again.'));
 });
}
async function dbPut(store,key,value){return dbWrite(store,key,value);}
async function dbDelete(store,key){return dbWrite(store,key,undefined,true);}
async function dbDeleteProject(id){
 const d=await db();return new Promise((resolve,reject)=>{
  // Both durable records belong to one project. A failed deletion must not
  // leave a surviving arrangement with no soundtrack, or vice versa.
  const tx=d.transaction(['audio','projects'],'readwrite');
  tx.objectStore('audio').delete(id);tx.objectStore('projects').delete(id);
  tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);
  tx.onabort=()=>reject(tx.error||new Error('The project deletion was interrupted. Try again.'));
 });
}
function encodeWav(buffer){const frames=buffer.length,bytes=new ArrayBuffer(44+frames*4),v=new DataView(bytes),write=(p,s)=>{for(let i=0;i<s.length;i++)v.setUint8(p+i,s.charCodeAt(i));};write(0,'RIFF');v.setUint32(4,36+frames*4,true);write(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,44100,true);v.setUint32(28,176400,true);v.setUint16(32,4,true);v.setUint16(34,16,true);write(36,'data');v.setUint32(40,frames*4,true);const l=buffer.getChannelData(0),r=buffer.getChannelData(Math.min(1,buffer.numberOfChannels-1));for(let i=0;i<frames;i++){v.setInt16(44+i*4,Math.round(Math.max(-1,Math.min(1,l[i]))*32767),true);v.setInt16(46+i*4,Math.round(Math.max(-1,Math.min(1,r[i]))*32767),true);}return new Blob([bytes],{type:'audio/wav'});}
async function importBrowser(file){
 if(!file||state.busy)return;
 diagnostics?.protectText(file.name);diagnostics?.protectText(file.name.replace(/\.[^.]+$/,''));
 const job=beginBusy('Bringing your music in','Converting audio to the format your Tesla needs.');
 let ctx=null,id=null,objectURL=null,published=false;
 try{
  ctx=new (window.AudioContext||window.webkitAudioContext)();
  const decoded=await ctx.decodeAudioData(await file.arrayBuffer());
  await ctx.close();ctx=null;if(job!==state.job)return;
  const offline=new OfflineAudioContext(2,Math.ceil(decoded.duration*44100),44100),source=offline.createBufferSource();
  source.buffer=decoded;source.connect(offline.destination);source.start();
  const pcm=await offline.startRendering();if(job!==state.job)return;
  const wav=encodeWav(pcm);id='show-'+crypto.randomUUID();
  await dbPut('audio',id,wav);if(job!==state.job)return;
  objectURL=URL.createObjectURL(wav);
  const project={id,name:file.name.replace(/\.[^.]+$/,''),duration:pcm.duration,createdAt:Date.now(),audioUrl:objectURL,browser:true};
  browserSources.set(project,{blob:wav,url:objectURL});
  const projects=[project,...state.projects];
  // Publish only after durable audio and catalog writes succeed. A cancelled
  // import must never replace a newer operation or leave a phantom show.
  localStorage.setItem('lightforge-projects',JSON.stringify(projects));state.projects=projects;published=true;
  endBusy();const opened=await selectProject(project,true);
  if(opened&&job===state.job)toast('Music imported. Pick a style or use the default.');
 }catch(e){
  diagnostics?.log('error','operation',e);
  if(job===state.job){endBusy();toast('This audio could not be imported. '+(e.message||'Try another file.'),true);}
 }finally{
  if(ctx)try{await ctx.close();}catch{}
  if(!published){if(objectURL)URL.revokeObjectURL(objectURL);if(id)try{await dbDelete('audio',id);}catch(error){diagnostics?.log('warn','storage',error);}}
 }
}
async function readSavedProject(url,controller){
 // Bound both response headers and the body. A stalled local WebView transport
 // must become retryable without ever saving an empty replacement project.
 let timer;
 const signal=controller.signal;
 let cancelled;
 const interrupted=new Promise((_,reject)=>{
  cancelled=()=>reject(new DOMException('Project opening cancelled','AbortError'));
  signal.addEventListener('abort',cancelled,{once:true});
  timer=setTimeout(()=>{reject(Error('Opening this saved project took too long. Retry opening it; your saved work is unchanged.'));controller.abort();},15000);
  if(signal.aborted)cancelled();
 });
 try{return await Promise.race([(async()=>{
  const response=await fetch(url,{signal});
  if(!response.ok)throw Error('The saved project could not be read. Retry opening it or restore a backup.');
  return response.json();
 })(),interrupted]);}
 finally{clearTimeout(timer);signal.removeEventListener('abort',cancelled);}
}
// Bind the exact immutable Blob used to create the playback URL. Nothing in a
// restored project, catalog or export can provide a trusted audio fingerprint.
const browserSources=new WeakMap();
async function browserAnalysisBinding(project,signal){
 const source=browserSources.get(project),store=window.LightForgeAnalysisStore;
 if(!source||source.url!==project.audioUrl||project.analysisUrl||!store?.contentAddress)return {};
 const check=()=>{if(signal.aborted||browserSources.get(project)!==source||source.url!==project.audioUrl)throw new DOMException('Analysis cancelled','AbortError');};
 try{
  check();
  if(!source.sha256){
   const blob=source.blob;
   // WebCrypto handles short tracks off the UI thread. For large files keep
   // the working set bounded with the existing streaming stem verifier.
   const digest=blob.size<=16*1024*1024?await store.hash(await blob.arrayBuffer()):await window.LightForgeStemCache.digestFile(blob,signal);
   check();
   source.sha256=digest;
  }
  const analysisIdentity=await store.contentAddress('browser-audio',{projectId:project.id,pcm:source.sha256});
  check();
  return {analysisIdentity,studioPcmSha256:source.sha256};
 }catch(error){
  if(error?.name==='AbortError')throw error;
  return {}; // Fingerprinting is optional. Keep uncached analysis available.
 }
}
async function selectProject(project,isNew=false,{navigate=true,restoreLease=null,restoreSaved=undefined}={}){
 diagnostics?.protectText(project?.name);
 stopInspection();if(!project||state.busy)return false;
 // Claim the user's opening intent before saving. A later click can finish its
 // save first; the older request must never replace that newer selection.
 const request=state.selectionRequest=(state.selectionRequest||0)+1;
 state.projectReadAbort?.abort();state.projectReadAbort=null;
 clearTimeout(saveTimer);if(state.project&&!state.loadingProject&&!(await saveProject()))return false;
 if(request!==state.selectionRequest||state.busy)return false;
 state.compileAbort?.abort();state.compileId++;state.composing=false;const selection=++state.selection,id=project.id;
 const current=()=>request===state.selectionRequest&&selection===state.selection&&state.project?.id===id;
 abandonAudition();audio.pause();clearTimeout(regenTimer);if(project.audioUrl)project.audioUrl=new URL(project.audioUrl,location.href).href;if(project.analysisUrl)project.analysisUrl=new URL(project.analysisUrl,location.href).href;if(project.previewUrl)project.previewUrl=new URL(project.previewUrl,location.href).href;
 state.project=project;state.saveBlocked=false;state.loadingProject=true;state.music=null;state.show=null;state.compiled=null;state.exportHeader=null;state.history=[];state.future=[];state.renderedSettingsKey=null;state.showMusic=null;state.editing=null;state.needAnalysis=false;state.analysisExecutionMode='resume';lastSection=-1;
 $('results').hidden=true;$('validationCard').hidden=true;$('sectionEditor').hidden=true;$('noShowOverlay').hidden=false;$('emptyCard').hidden=true;$('workingStudio').hidden=false;
 text($('trackTitle'),project.name||'Untitled show');text($('trackMeta'),isNew?'Audio ready':'Opening saved project…');text($('totalTime'),formatTime(project.duration));$('seek').max=project.duration||1;
 // Browser Blob URLs expire on reload. Only attach the freshly opened
 // IndexedDB audio below, never the stale URL from the project catalog.
 if(project.browser&&!isNew&&restoreSaved===undefined)audio.removeAttribute?.('src');
 else audio.src=project.previewUrl||project.audioUrl||'';
 if(navigate)nav('studio');else resizeCanvases();updateButtons();
 const previousSettings=state.settings;
 try{let saved=restoreSaved;
  if(!isNew&&restoreSaved===undefined){if(project.browser){const blob=await dbGet('audio',id);if(!current())return;if(!blob)throw Error('The saved audio is unavailable. Restore a backup or import the song again.');if(project.audioUrl?.startsWith('blob:'))URL.revokeObjectURL(project.audioUrl);project.audioUrl=URL.createObjectURL(blob);browserSources.set(project,{blob,url:project.audioUrl});audio.src=project.audioUrl;saved=await dbGet('projects',id);if(!current())return false;if(!saved&&project.hasShow)throw Error('The saved arrangement is unavailable. Retry opening it or restore a backup.');
   }else if(project.projectUrl){const controller=new AbortController();state.projectReadAbort=controller;try{saved=await readSavedProject(project.projectUrl,controller);}finally{if(state.projectReadAbort===controller)state.projectReadAbort=null;}if(!current())return false;}}
  if(!current())return;
  if(saved!==undefined&&(saved===null||typeof saved!=='object'||Array.isArray(saved)||(saved.settings!=null&&(typeof saved.settings!=='object'||Array.isArray(saved.settings)))||(saved.music!=null&&(typeof saved.music!=='object'||Array.isArray(saved.music)))||(saved.compiled!=null&&(typeof saved.compiled!=='object'||Array.isArray(saved.compiled)))||(saved.projectId&&saved.projectId!==id)))throw Error('The saved project is damaged or belongs to another show. Restore a backup to recover it.');
  if(saved){state.settings=mergeSettings(saved.settings);state.music=saved.music||null;state.compiled=saved.compiled||null;state.needAnalysis=!!saved.needAnalysis;}else{
   // Keep creative preferences but never carry the previous song's beat grid or timing corrections into a new analysis.
   const {vehicleTimingCalibration,applyLampTiming,sourceAccents,...creativePreferences}=state.settings;
   state.settings=mergeSettings({...creativePreferences,...recommendedExpression,instrumentDetail:true,
    mainBeamAccents:creativePreferences.mainBeamAccents!==false,
    palette:creativePreferences.mainBeamAccents===undefined?'heat':creativePreferences.palette,
    bpmOverride:defaults.bpmOverride,offsetMs:defaults.offsetMs,tempoScale:defaults.tempoScale,
    meterOverride:defaults.meterOverride,downbeatAnchor:defaults.downbeatAnchor,
    sectionOverrides:{},manualCues:[],outputEnabled:{},vocalRegions:[],musicCues:[],vocalOffsetMs:0,bassOffsetMs:0});
  }
  if(globalThis.LightForgeQuickOnly===true&&!state.music&&!state.compiled)state.settings=forAnalysis(state.settings);
  if(restoreLease&&!completedRestorePulse(restoreLease,'project-loaded',typeof state.compiled?.frameData==='string'?state.compiled.frameData.length:0))throw Error('Native completed-restore lease rejected the project load phase.');
  // The worker still owns the open until it has verified and adopted the frames.
  // Switching projects during this await must not save this partial selection.
  if(state.music){
   const show=await regenerate({save:false,restoreCompiled:state.compiled,restoreLease});
   if(!current())return false;
   if(!show)throw Error('The saved arrangement could not be opened. Retry opening the project.');
  }else if(state.compiled){
   throw Error('The saved arrangement is missing its music analysis. Restore a project backup.');
  }else{renderFrame(0);drawWave();}
  state.loadingProject=false;text($('trackMeta'),`${formatTime(project.duration)} · ${project.previewSampleRate===22050?'Long-track mono preview · Stereo export':'44.1 kHz stereo'}`);syncControls();
  scheduleSave();await refreshAuditionAvailability({force:true});return current()&&!state.saveBlocked;
 }catch(e){
  diagnostics?.log('error','operation',e);if(!current())return false;
  // Keep the selection for retry, but never use unverified inputs to compose
  // a replacement. Only opening a project again can release the write block.
  state.saveBlocked=true;state.loadingProject=false;state.settings=previousSettings;
  state.music=null;state.compiled=null;state.show=null;state.exportHeader=null;state.showMusic=null;state.renderedSettingsKey=null;state.needAnalysis=false;
  $('results').hidden=true;$('validationCard').hidden=true;
  syncControls();renderFrame(0);drawWave();text($('trackMeta'),'Project could not be opened · Saved work kept');
  if(restoreLease)throw e;
  toast((e.message||'The saved project could not be opened.')+' Your saved work has not been replaced.',true);return false;
 }
}

function currentShowMatches(){return !state.saveBlocked&&!!state.show&&!state.needAnalysis&&state.showMusic===state.music&&state.renderedSettingsKey===JSON.stringify(state.settings);}
function projectJson(){return {version:1,name:state.project?.name,projectId:state.project?.id,updatedAt:Date.now(),settings:state.settings,music:state.music,needAnalysis:state.needAnalysis,compiled:currentShowMatches()?state.compiled:null,provenance:{app:LightForgeVersion.name,planner:state.show?.version||null,profile:VehicleProfile.version,analysis:state.music?.analysisVersion||null,model:state.music?.engine||null,frameSHA256:currentShowMatches()?state.compiled?.sha256:null}};}
function scheduleSave(){clearTimeout(saveTimer);if(state.saveBlocked)return;saveTimer=setTimeout(saveProject,450);try{localStorage.setItem('lightforge-settings',JSON.stringify(state.settings));}catch{}}
async function saveProject(){if(state.deletingProjectId&&state.project?.id===state.deletingProjectId)return true;if(backgroundActive(state.backgroundJob)||state.backgroundSyncPending)return true;if(!state.project||state.loadingProject)return false;if(state.saveBlocked)return true;const project=state.project,body={...projectJson(),settings:clone(state.settings)},marker={id:state.project.id,name:state.project.name,settings:JSON.stringify(state.settings),music:state.music,compiled:body.compiled,needAnalysis:state.needAnalysis};if(state.lastSaved&&Object.keys(marker).every(k=>state.lastSaved[k]===marker[k]))return true;try{localStorage.setItem('lightforge-last-project',project.id);if(native()){const saved=bridge('saveProject',project.id,JSON.stringify(body));if(saved!==true&&saved!=='true')throw new Error('The device could not save this project. Free some storage and try again.');}else await dbPut('projects',project.id,body);const p=state.projects.find(p=>p.id===project.id);if(p){p.hasShow=!!body.music;p.style=body.settings.style;p.updatedAt=body.updatedAt;}if(!native())localStorage.setItem('lightforge-projects',JSON.stringify(state.projects));state.lastSaved=marker;state.lastSave=Date.now();document.dispatchEvent(new CustomEvent('lightforge:saved'));return true;}catch(e){toast('This project could not be saved: '+e.message,true);return false;}}

function captureSnapshot(){const retainFrames=!state.show||state.show.frames.byteLength<=16*1024*1024;return {projectId:state.project?.id,settings:clone(state.settings),music:state.music,show:retainFrames?state.show:null,compiled:currentShowMatches()?state.compiled:null,exportHeader:state.exportHeader,needAnalysis:state.needAnalysis,renderedSettingsKey:state.renderedSettingsKey,showMusic:state.showMusic};}
function trimHistory(list){let bytes=0;const seen=new Set();for(let i=list.length-1;i>=0;i--){const show=list[i].show;if(show&&!seen.has(show)){seen.add(show);bytes+=show.frames.byteLength;}if(i<list.length-2&&(bytes>64*1024*1024||list.length-i>20)){list.splice(0,i+1);break;}}}
function snapshot(){state.history.push(captureSnapshot());trimHistory(state.history);state.future=[];$('undo').disabled=false;}
async function restoreSnapshot(saved,{recordHistory=true}={}){
 if(!saved||saved.projectId!==state.project?.id)throw Error('This version belongs to another project.');
 if(state.saveBlocked)throw Error('Reopen this show before editing it.');
 if(state.busy||state.loadingProject)throw Error('Wait for the current operation to finish.');
 if(recordHistory)snapshot();state.compileAbort?.abort();state.compileId++;state.composing=false;
 state.settings=mergeSettings(clone(saved.settings));state.music=saved.music;state.needAnalysis=!!saved.needAnalysis;state.show=saved.show;state.compiled=saved.compiled;state.exportHeader=saved.exportHeader;state.renderedSettingsKey=saved.renderedSettingsKey;state.showMusic=saved.showMusic;
 if(!state.music&&!state.compiled)state.settings=forAnalysis(state.settings);
 stopInspection();syncControls();if(state.show&&(currentShowMatches()||state.needAnalysis))presentShow();else if(state.music&&!state.needAnalysis)await regenerate({restoreCompiled:saved.compiled});else{renderFrame(audio.currentTime||0);updateButtons();}scheduleSave();await refreshAuditionAvailability();return true;
}
async function undo(){if(!state.history.length||state.busy||state.loadingProject)return;const saved=state.history.pop();state.future.push(captureSnapshot());trimHistory(state.future);await restoreSnapshot(saved,{recordHistory:false});syncControls();}
async function redo(){if(!state.future.length||state.busy||state.loadingProject)return;const saved=state.future.pop();state.history.push(captureSnapshot());trimHistory(state.history);await restoreSnapshot(saved,{recordHistory:false});syncControls();}
const heatInputs=['heatQuiet','heatBeat','heatPeak'];
function drawHeatGradient(colors){
 const stops=ShowEngine.heatGradient(colors);
 $('heatGradient').style.backgroundImage='linear-gradient(90deg,'+stops.join(',')+')';
}
function syncRouting(s){
 $('mainBeamAccents').checked=s.mainBeamAccents===true;
 if($('phraseSpacing')){
  const full=['precision','balanced'].includes(state.music?.engine?.quality);
  const supported=full?state.music.energy?.length>0&&!s.vocalOffsetMs&&!s.bassOffsetMs:
    state.music?.engine?.quality==='quick'&&['phrases-v1','phrases-v2'].includes(state.music.arrangementProfile);
  const available=supported&&!state.music.scnet&&s.enabled?.exterior!==false&&
    state.music.duration>=8&&state.music.duration<=600&&s.stepMs===20&&!s.offsetMs&&
    !s.vehicleTimingCalibration?.enabled&&!s.manualCues?.length&&!s.musicCues?.length&&!s.vocalRegions?.length;
  $('phraseSpacingControl').hidden=!available;
  $('phraseSpacing').checked=full?s.phraseSpacing===true:s.phraseSpacing!==false;
 }
 const stereo=$('nativeAccents');
 if(stereo){
  const current=state.music?.engine?.quality==='quick'&&state.music.nativeCues;
  const available=!!current?.events?.length;
  $('nativeAccentControl').hidden=!available&&!globalThis.LightForgeNativeCues;
  stereo.disabled=!!state.music&&!available;
  stereo.checked=!stereo.disabled&&(s.nativeAccents===true||(!state.music&&s.nativeAccents===undefined));
  text($('nativeAccentNote'),available?'Use '+current.events.length+' measured attacks for timing and left or right emphasis.':
    !state.music?'Match sharp attacks and steer side lights toward the louder channel.':
    current?'No distinct attacks found. Using standard timing.':'Standard timing in use. Re-analyze with Quick Mix to check stereo attacks.');
 }
 const heat=s.palette==='heat',enabled=!!s.enabled.interior;
 $('heatLegend').hidden=!heat||!enabled;
 if(heat&&enabled){
  const colors=ShowEngine.normalizeHeatColors(s.heatColors)||ShowEngine.defaultHeatColors;
  heatInputs.forEach((id,i)=>{$(id).value=colors[i];});
  drawHeatGradient(colors);
  $('resetHeat').hidden=colors.every((v,i)=>v===ShowEngine.defaultHeatColors[i]);
 }
 text($('cabinColorText'),!enabled?'Cabin lights are off. Turn them on in the vehicle controls.':
  heat?'Tap a color to change it. The lights follow the music and fade back between hits.':'The cabin follows your music using the colors you chose.');
}
function syncControls(){const s=state.settings;syncRouting(s);document.querySelectorAll('[data-style]').forEach(b=>{b.classList.toggle('selected',b.dataset.style===s.style);b.setAttribute('aria-checked',String(b.dataset.style===s.style));});document.querySelectorAll('[data-dance]').forEach(b=>{b.classList.toggle('selected',b.dataset.dance===s.dance);b.setAttribute('aria-checked',String(b.dataset.dance===s.dance));});for(const id of ['intensity','stepMs','sensitivity','beatDivision','offsetMs','palette'])$(id).value=s[id];$('bpmOverride').value=s.bpmOverride||'';$('optionalFog').checked=!!s.optionalFog;const expression=$('musicalExpression');if(expression){expression.checked=musicalExpressionKeys.every(key=>s[key]===true);expression.indeterminate=musicalExpressionKeys.some(key=>s[key]===true)&&!expression.checked;}document.querySelectorAll('[data-feature]').forEach(el=>el.checked=!!s.enabled[el.dataset.feature]);text($('intensityValue'),Math.round(s.intensity*100)+'%');text($('sensitivityValue'),Math.round(s.sensitivity*100)+'%');text($('danceHelp'),s.dance==='off'?'Keep the rhythm in the lights. Powered closures stay still.':s.dance==='balanced'?'Musical gestures with room to breathe between the big moments.':'Coordinated window, mirror, trunk and charge-port moves at musical peaks.');document.querySelectorAll('input[type=range]:not(#seek)').forEach(updateRangeFill);$('undo').disabled=!state.history.length;updateButtons();}
function updateRangeFill(el){el.style.setProperty('--fill',100*(Number(el.value)-Number(el.min))/(Number(el.max)-Number(el.min))+'%');}
function settingsChanged(needsAnalysis=false){
 if(state.saveBlocked||state.loadingProject)return;
 state.compileAbort?.abort();state.compileId++;state.composing=false;clearTimeout(regenTimer);
 if(needsAnalysis){state.needAnalysis=true;state.analysisExecutionMode='resume';}syncControls();scheduleSave();
 if(state.music&&!needsAnalysis&&!state.needAnalysis){state.composing=true;updateButtons();regenTimer=setTimeout(()=>regenerate(),220);}
 else if(state.needAnalysis&&state.music){$('validationCard').hidden=true;text($('generationHint'),quickOnly||state.settings.analysisQuality==='quick'?'Recreate with Quick Mix. Keep LightForge open.':state.settings.analysisQuality==='balanced'?'Create again to update the beat timing.':'Create again to update the beat timing. Studio will reuse matching voice and backing tracks.');}
}
function updateButtons(){
 const has=!!state.show,waiting=state.busy||state.loadingProject||state.composing||state.auditionLoading,ready=currentShowMatches()&&state.show.validation?.valid;
 const locked=state.loadingProject||state.saveBlocked;
 document.querySelector('.controls-column').inert=locked;$('quickTune').disabled=locked;
 $('generate').disabled=!state.project||waiting||state.saveBlocked;text($('quickAction'),state.saveBlocked?'Retry opening show':state.composing?'Updating your show…':ready?'Export':state.needAnalysis&&state.music?'Analyze & recreate':'Create my light show');
 $('quickAction').classList.toggle('export',!!ready);$('quickAction').disabled=waiting||!!(state.saveBlocked&&state.backgroundApplying);
 text($('generate').querySelector('span'),state.needAnalysis&&state.music?'Analyze & recreate':has?'Recreate light show':'Create my light show');$('play').disabled=!state.project||state.loadingProject||state.auditionLoading;$('seek').disabled=state.auditionLoading;$('backBeat').disabled=state.auditionLoading;$('forwardBeat').disabled=state.auditionLoading;
 $('undo').disabled=!state.history.length||state.busy||state.loadingProject;if($('redo'))$('redo').disabled=!state.future.length||state.busy||state.loadingProject;
 $('export').disabled=waiting||!ready;$('noShowOverlay').hidden=has;
 if(state.saveBlocked)text($('generationHint'),'Retry opening this show before making edits.');
 else if(quickOnly)text($('generationHint'),state.music&&state.music.engine?.quality!=='quick'
   ?'This project keeps its saved analysis. Recreating with Quick Mix replaces it. Export a backup first to keep both.'
   :'Quick Mix follows beats and changes in energy. Keep LightForge open during analysis.');
 else if(!state.needAnalysis)text($('generationHint'),state.composing?'Updating the arrangement in the background…':state.music&&(state.music.analysisVersion||1)<6?'Your saved arrangement is preserved. Re-analyze for GAME Large singing transcription and studio source separation.':has?'Tweak a setting to update the preview. Your show saves automatically.':'On-device music analysis. No subscription. No uploads.');
 updateAnalysisAdvice();
 document.dispatchEvent(new CustomEvent('lightforge:changed'));
}

// Closed form of analysis/worker.js separationStoragePlan and work-store.js
// reserve for a fresh pass. Never open, hash or prune checkpoints on the UI
// thread. Only the worker can credit verified work or admit a real run.
function freshAnalysisSpace(duration,balanced){
 if(!Number.isFinite(duration)||duration<1||duration>14400)return null;
 const frames=Math.round(duration*44100),stems=132+Math.ceil(frames/2)*8+frames*4;
 // MDX uses a 255-hop FFT input minus its two half-window trims. Deux
 // saves both 13-second channels. Each model overlaps its owned cores by half.
 const samples=balanced?255*1024:13*44100,core=balanced?samples-7680:10*44100;
 const count=1+Math.max(0,Math.ceil((frames-core)/(core/2)));
 return stems+count*(4100+samples*(balanced?4:8))+64*1024*1024;
}
let analysisResources=null,adviceBox=null;
function updateAnalysisAdvice(device){
 if(quickOnly||state.settings.analysisQuality==='quick'||!state.project||state.loadingProject||state.saveBlocked||state.busy||(state.music&&!state.needAnalysis)){
  analysisResources=null;
 }else if(device||analysisResources?.selection!==state.selection){
  // Import can consume substantial space after the initial Android bootstrap.
  // Read once per pending analysis or resume, never on slider input or a frame.
  if(!device)try{device=parse(window.Android?.getDeviceCapabilities?.(),null);}catch{}
  const check=analysisResources={selection:state.selection,device:device||state.deviceCapabilities||{}};
  checkAnalysisQuota(check);
 }
 renderAnalysisAdvice();
}
async function checkAnalysisQuota(check){
 // Origin storage quota and device free space are independent upper bounds.
 // Neither a missing API nor a slow result can delay creation or cross tracks.
 let value;
 try{value=await navigator.storage?.estimate?.();}catch{return;}
 if(check!==analysisResources||!Number.isFinite(value?.quota)||value.quota<=0||!Number.isFinite(value.usage)||value.usage<0)return;
 check.quotaFree=Math.max(0,value.quota-value.usage);
 renderAnalysisAdvice();
}
function renderAnalysisAdvice(){
 const notes=[];
 let offerBalanced=false;
 if(analysisResources){
  const {device,quotaFree}=analysisResources,balanced=state.settings.analysisQuality==='balanced';
  const bytes=device.appStorageFreeBytes;
  const free=Math.min(Number.isSafeInteger(bytes)&&bytes>=0?bytes:Infinity,quotaFree??Infinity);
  const required=freshAnalysisSpace(state.project.duration,balanced);
  const lighter=freshAnalysisSpace(state.project.duration,true);
  const pressure=device.lowMemory===true||(!balanced&&device.lowRamDevice===true);
  const short=required!==null&&free<required;
  offerBalanced=!balanced&&(short||pressure)&&(lighter===null||free>=lighter);
  if(short){
   const mb=n=>Math.ceil(n/1e6).toLocaleString()+' MB';
   notes.push(`A fresh ${balanced?'Balanced':'Studio'} pass may need ${mb(required)} for audio and progress. About ${Math.floor(free/1e6).toLocaleString()} MB available.`);
   notes.push(offerBalanced?`Free up space or try Balanced (about ${mb(lighter)}).`:'Free up space. Saved progress may reduce the estimate. Quick Mix skips separation.');
  }
  if(device.lowMemory===true)notes.push('Android reports low memory. Close unused apps.');
  if(pressure&&offerBalanced&&!short)notes.push('Balanced uses less memory and still follows vocals, bass and beats.');
 }
 if(!notes.length){if(adviceBox)adviceBox.hidden=true;return;}
 if(!adviceBox){
  adviceBox=document.createElement('div');adviceBox.id='analysisAdvice';
  const message=document.createElement('p');message.id='analysisAdviceText';message.setAttribute('role','status');
  const button=document.createElement('button');button.type='button';button.textContent='Use Balanced';
  button.setAttribute('aria-describedby',message.id);
  button.onclick=async()=>{
   if(adviceBox.hidden||button.hidden||button.disabled||!analysisResources)return;
   const selection=state.selection;
   try{
    await commitChannelSettings({analysisQuality:'balanced'});
    if(selection===state.selection){$('quickAction').focus();toast('Balanced selected. Tap '+$('quickAction').textContent+' when ready.');}
   }catch(error){toast(error.message,true);}
  };
  adviceBox.append(message,button);$('startStyle').after(adviceBox);
 }
 const message=adviceBox.firstElementChild,button=adviceBox.lastElementChild,copy=notes.join(' ');
 adviceBox.hidden=false;
 if(message.textContent!==copy)message.textContent=copy;
 button.hidden=!offerBalanced;button.disabled=state.composing||state.auditionLoading;
}
function elapsedLabel(milliseconds){
 const seconds=Math.max(0,Math.floor(milliseconds/1000)),minutes=Math.floor(seconds/60),hours=Math.floor(minutes/60);
 return hours?`${hours}h ${minutes%60}m ${seconds%60}s`:minutes?`${minutes}m ${seconds%60}s`:`${seconds}s`;
}
const passageEstimator=window.PassageEstimate?.create();
function renderProgressFacts(){
 const panel=$('progressMetrics');if(!panel)return;panel.hidden=!state.busy;if(!state.busy)return;
 const facts=state.progressFacts||{},job=backgroundActive(state.backgroundJob)?state.backgroundJob:null,now=Date.now();
 const created=Number(job?.createdAt)||state.busyStartedAt||now;
 text($('progressElapsed'),'Elapsed '+elapsedLabel(now-created));
 const count=Number(facts.passageCount)||0,index=Number(facts.passageIndex)||0;
 text($('progressPassage'),count>0&&index>0?`Passage ${Math.min(index,count)} of ${count}`:'');
 const estimate=$('passageEstimate');
 if(estimate){
  const range=passageEstimator?.update(job?.id??state.job,facts,now);
  estimate.hidden=!range||job?.state==='cancelling';
  if(!estimate.hidden){
   const minutes=range.high>=120000,scale=minutes?60000:1000;
   const a=Math.max(1,Math.floor(range.low/scale)),b=Math.max(a+1,Math.ceil(range.high/scale));
   text(estimate,'About '+a+'–'+b+(minutes?' min':' sec')+' left in '+(range.stage==='voice'?'vocal analysis':'separation')+' at this pace');
  }
 }
 const saved=[];if(facts.passagesCompleted>0)saved.push(`${facts.passagesCompleted} passage${facts.passagesCompleted===1?'':'s'} completed`);
 if(facts.restoredPassages>0)saved.push(`${facts.restoredPassages} reused`);
 if(!saved.length&&facts.completedStages>0)saved.push(`${facts.completedStages} analysis stage${facts.completedStages===1?'':'s'} complete`);
 if(facts.restoredStages>0)saved.push(`${facts.restoredStages} stage${facts.restoredStages===1?'':'s'} reused`);
 $('progressSaved').hidden=!saved.length;text($('progressSaved'),saved.join(' · '));
 const lastUpdate=Number(job?.progressAt)||Number(job?.updatedAt)||state.progressLastAt||now,quiet=now-lastUpdate;
 const waiting=quiet>=90000&&(job||facts.elapsedSeconds!==undefined)&&job?.state!=='cancelling';$('progressActivity').hidden=!waiting;
 if(waiting)text($('progressActivity'),`This model step has not reported progress for ${elapsedLabel(quiet)}. LightForge is checking for a response.${job?' Completed work stays saved.':''}`);
}
function backgroundActive(job){return !!job&&['queued','running','cancelling'].includes(job.state);}
function backgroundSupported(){return !quickOnly&&native()&&typeof window.Android.startAnalysis==='function';}
function renderBackgroundNote(){
 const active=backgroundActive(state.backgroundJob),device=state.deviceCapabilities||{},restricted=!!device.batteryRestricted;
 const note=$('processingNote'),power=$('backgroundPower');
 let guidance='Keep LightForge open for this operation.';
 if(active&&restricted)guidance='Keep LightForge open and the screen on. Android is restricting background work.';
 else if(active){
  const powerAdvice=device.batteryOptimized?'Android may pause long jobs with the screen off.':'You can switch apps or lock the screen.';
  guidance=powerAdvice+(device.notifications===false?' Notifications are off. Reopen LightForge for progress.':' Follow progress in your notification.');
 }
 if(note)text(note,guidance);
 if($('backgroundContinue'))$('backgroundContinue').hidden=!active||restricted;
 if(power){
  power.hidden=!(active&&(restricted||device.batteryOptimized));
  text(power,'App settings');
 }
}
function renderDeviceCapabilities(data){
 if(!data)return;state.deviceCapabilities=data;
 const panel=$('backgroundDevice');if(panel)panel.hidden=false;
 const gb=Number(data.memoryBytes)/(1024**3);
 text($('backgroundDeviceSummary'),`${data.cpuCores||'—'} CPU cores · ${Number.isFinite(gb)?gb.toFixed(1):'—'} GB memory · Android API ${data.androidSdk||'—'}`);
 text($('backgroundDeviceStatus'),quickOnly?'Keep the app open and the screen on while Quick Mix analyzes your song.':data.batteryRestricted?'Android is restricting background work. Keep LightForge open or review Battery under App settings.':data.notifications===false?'Notifications are off. Reopen LightForge to check progress or cancel.':data.batteryOptimized?'Android may pause long jobs with the screen off. You can review Battery under App settings.':'Background analysis is ready. Use the notification to check progress or cancel.');
 renderBackgroundNote();
 updateAnalysisAdvice(data);
}
function completedRestoreNonce(){completedRestoreEpoch++;return `${Date.now().toString(36)}-${completedRestoreEpoch.toString(36)}-${Math.random().toString(36).slice(2,14)}`;}
function beginCompletedRestore(job){
 const prior=state.completedRestore,Controller=window.AbortController||globalThis.AbortController,abortController=Controller?new Controller():null;
 const lease={jobId:job.id,projectId:String(job.projectId||''),nonce:completedRestoreNonce(),phase:'bootstrap',sequence:0,bytes:0,renderCountBeforeAdopt:0,workerVerified:false,adoptedProjectId:null,adoptedSelection:0,adoptedCompileId:0,failed:false,terminal:false,ackWritten:false,ackConfirmed:false,abortController,abortSignal:abortController?.signal||null,deferredForPause:false};
 state.completedRestore=lease;
 let accepted;
 try{accepted=bridge('beginCompletedRestore',lease.jobId,lease.nonce,lease.bytes);}
 catch(error){state.completedRestore=prior||null;setCompletedRestorePreviewDeferred(false);throw error;}
 if(accepted!==true){state.completedRestore=prior||null;setCompletedRestorePreviewDeferred(false);throw Error('Native completed-restore lease was rejected.');}
 setCompletedRestorePreviewDeferred(true);
 if(prior&&prior!==lease&&prior.terminal&&!prior.ackConfirmed&&prior.jobId!==lease.jobId){
  // Native has atomically retired only this old unconfirmed terminal token
  // for the new durable completed job. Keep the old job's persisted cap
  // armed; a later old ACK now fails its exact job+nonce check.
  prior.superseded=true;diagnostics?.log('warn','background','A later completed job superseded an unconfirmed native ACK token.');
 }
 return lease;
}
function completedRestoreOwnsAdoptedProject(lease){return !!lease&&state.completedRestore===lease&&!lease.failed&&!lease.terminal&&!!lease.projectId&&state.project?.id===lease.projectId&&lease.adoptedProjectId===lease.projectId&&lease.adoptedSelection===state.selection&&lease.adoptedCompileId===state.compileId&&!!state.show&&!!state.compiled;}
function completedRestorePulse(lease,phase,bytes=lease?.bytes||0){
 if(!lease||state.completedRestore!==lease||lease.failed||lease.terminal)return false;
 lease.phase=phase;lease.sequence++;lease.bytes=Math.max(0,Number(bytes)||0);
 if(bridge('completedRestorePulse',lease.jobId,lease.nonce,phase,lease.sequence,lease.bytes)===true)return true;
 completedRestoreFailed(lease,'Native completed-restore pulse was rejected.');return false;
}
function completedRestoreFailed(lease,reason,{retainPreviewDeferral=false}={}){
 if(!lease||state.completedRestore!==lease||lease.failed||lease.terminal)return;
 lease.failed=true;lease.phase='failed';lease.sequence++;try{lease.abortController?.abort();}catch{}
 if(!retainPreviewDeferral)setCompletedRestorePreviewDeferred(false);
 bridge('completedRestoreFailed',lease.jobId,lease.nonce,String(reason||'restore-failed').slice(0,120));
}
function completedRestoreWorkerEvent(lease,event){
 if(!lease||state.completedRestore!==lease||event?.lease?.jobId!==lease.jobId||event.lease?.nonce!==lease.nonce)return;
 if(event.type==='restore-error'){completedRestoreFailed(lease,event.message||'worker-error');return;}
 if(event.type==='restore-started')completedRestorePulse(lease,'worker-started');
 else if(event.type==='restore-pulse')completedRestorePulse(lease,`worker-${event.phase||'pulse'}`,event.total||lease.bytes);
 else if(event.type==='restore-verified'){lease.workerVerified=true;completedRestorePulse(lease,'worker-verified');}
}
function completedRestorePacketBytes(encoded){
 if(typeof encoded!=='string'||encoded.length===0)return new Uint8Array(0);
 const binary=atob(encoded),bytes=new Uint8Array(binary.length);
 for(let index=0;index<binary.length;index++)bytes[index]=binary.charCodeAt(index);
 return bytes;
}
async function readCompletedRestoreProjectFromBridge(project,lease){
 if(typeof window.Android?.readCompletedRestoreProjectChunk!=='function')return null;
 const Decoder=window.TextDecoder||globalThis.TextDecoder;
 if(typeof Decoder!=='function')throw Error('This device cannot safely decode the completed project payload.');
 // Keep decoded chunks separately until the bounded snapshot is complete.
 // Repeated string concatenation becomes quadratic for multi-megabyte FSEQ
 // payloads and can starve the renderer that this recovery is trying to
 // restore.
 const decoder=new Decoder('utf-8',{fatal:true});let offset=0,total=-1,snapshot='',chunks=0;const parts=[];
 for(;;){
  if(!completedRestorePulse(lease,'project-read',offset))throw Error('Native completed-restore lease rejected the project-read phase.');
  const packet=parse(bridge('readCompletedRestoreProjectChunk',lease.jobId,lease.nonce,project.id,offset,COMPLETED_RESTORE_PROJECT_CHUNK_BYTES),null);
  if(!packet||packet.ok!==true)throw Error(packet?.error||'The completed project payload was unavailable.');
  const start=Number(packet.offset),declaredTotal=Number(packet.total),declaredSnapshot=String(packet.snapshot||'');
  if(!Number.isSafeInteger(start)||start!==offset||!Number.isSafeInteger(declaredTotal)||declaredTotal<=0||declaredTotal>COMPLETED_RESTORE_PROJECT_MAX_BYTES)throw Error('The completed project payload was malformed.');
  if(!/^[0-9]+:[0-9a-f-]{36}$/.test(declaredSnapshot))throw Error('The completed project payload has no stable snapshot identity.');
  if(total<0){total=declaredTotal;snapshot=declaredSnapshot;}else if(total!==declaredTotal||snapshot!==declaredSnapshot)throw Error('The completed project payload changed while it was being read.');
  const bytes=completedRestorePacketBytes(packet.base64);if(bytes.length===0||offset+bytes.length>total)throw Error('The completed project payload ended unexpectedly.');
  offset+=bytes.length;parts.push(decoder.decode(bytes,{stream:offset<total}));
  if(offset===total){parts.push(decoder.decode());return JSON.parse(parts.join(''));}
  if(++chunks>Math.ceil(total/COMPLETED_RESTORE_PROJECT_CHUNK_BYTES)+1)throw Error('The completed project payload did not make bounded progress.');
  // Give the renderer/probe queue a turn during a very large saved-show read.
  if(chunks%16===0)await new Promise(resolve=>setTimeout(resolve,0));
 }
}
async function readCompletedRestoreProjectFromFetch(project,lease){
 if(!project?.projectUrl)throw Error('The completed project has no saved payload.');
 if(!completedRestorePulse(lease,'project-read-fallback',lease.bytes))throw Error('Native completed-restore lease rejected the project-read fallback.');
 const Controller=window.AbortController||globalThis.AbortController,controller=Controller?new Controller():null;
 const cancelRead=()=>{try{controller?.abort();}catch{}};
 if(lease?.abortSignal){if(lease.abortSignal.aborted)cancelRead();else lease.abortSignal.addEventListener?.('abort',cancelRead,{once:true});}
 let timer;
 const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>{try{controller?.abort();}catch{}reject(Error('The completed project read timed out before it could be restored.'));},COMPLETED_RESTORE_PROJECT_READ_TIMEOUT_MS);});
 try{
  if(lease?.abortSignal?.aborted)throw Error('Completed restoration was deferred until foreground resume.');
  const response=await Promise.race([fetch(project.projectUrl,controller?{signal:controller.signal}:undefined),timeout]);
  if(!response?.ok)throw Error('The completed project could not be read.');
  const body=typeof response.text==='function'
   ?await Promise.race([response.text(),timeout])
   :JSON.stringify(await Promise.race([response.json?.(),timeout]));
  if(typeof body!=='string'||body.length===0||body.length>COMPLETED_RESTORE_PROJECT_MAX_BYTES)throw Error('The completed project payload is invalid or too large.');
  if(!completedRestorePulse(lease,'project-read',body.length))throw Error('Native completed-restore lease rejected the project-read result.');
  return JSON.parse(body);
 }finally{clearTimeout(timer);lease?.abortSignal?.removeEventListener?.('abort',cancelRead);}
}
async function readCompletedRestoreProject(project,lease){
 if(typeof window.Android?.readCompletedRestoreProjectChunk==='function')return readCompletedRestoreProjectFromBridge(project,lease);
 // Older native hosts have no scoped payload bridge. Their only escape hatch
 // remains the same-origin project resource, bounded and never treated as a
 // successful restore until the ordinary compiled-show verification finishes.
 return readCompletedRestoreProjectFromFetch(project,lease);
}
function awaitCompletedRestoreRender(lease){return new Promise((resolve,reject)=>{
 let settled=false,frame=null;
 const finish=(callback,value)=>{if(settled)return;settled=true;if(frame!==null){cancelAnimationFrame(frame);frame=null;}lease?.abortSignal?.removeEventListener?.('abort',cancel);callback(value);};
 const fail=error=>finish(reject,error);
 const succeed=()=>finish(resolve);
 const cancel=()=>fail(Error('Completed restoration was deferred until foreground resume.'));
 if(lease?.abortSignal?.aborted){cancel();return;}
 lease?.abortSignal?.addEventListener?.('abort',cancel,{once:true});
 const preview=vehiclePreview,ready=preview?.ready;
 // A failed GLTF/WebGL preview cannot provide the required first-frame proof.
 // Keep the completed job pending for a safe retry instead of waiting forever.
 if(ready&&typeof ready.then==='function')Promise.resolve(ready).then(value=>{if(value===false)fail(Error('The 3D preview could not render the completed show.'));},()=>fail(Error('The 3D preview could not render the completed show.')));
 const inspect=()=>{
  frame=null;if(settled)return;
  if(!completedRestoreOwnsAdoptedProject(lease))return fail(Error('Saved arrangement restoration was superseded.'));
  if(preview?.loaded&&Number(preview.renderCount)>lease.renderCountBeforeAdopt){
   if(!completedRestorePulse(lease,'preview-first-render'))return fail(Error('Native completed-restore lease rejected the first web render.'));
   succeed();return;
  }
  frame=requestAnimationFrame(inspect);
 };
 inspect();
});}
function awaitCompletedRestoreVisualCommit(lease){return new Promise((resolve,reject)=>{
 let settled=false,frame=null;
 const finish=(callback,value)=>{if(settled)return;settled=true;if(frame!==null){cancelAnimationFrame(frame);frame=null;}lease?.abortSignal?.removeEventListener?.('abort',cancel);callback(value);};
 const fail=error=>finish(reject,error);
 const succeed=()=>finish(resolve);
 const cancel=()=>fail(Error('Completed restoration was deferred until foreground resume.'));
 if(lease?.abortSignal?.aborted){cancel();return;}
 lease?.abortSignal?.addEventListener?.('abort',cancel,{once:true});
 const inspect=()=>{
  frame=null;if(settled)return;
  try{
   if(!completedRestoreOwnsAdoptedProject(lease))return fail(Error('Saved arrangement restoration was superseded before its visual frame committed.'));
   if(bridge('requestCompletedRestoreVisualCommit',lease.jobId,lease.nonce)!==true)return fail(Error('Native completed-restore visual proof was rejected.'));
   if(bridge('completedRestoreVisualCommitted',lease.jobId,lease.nonce)===true){
    if(!completedRestorePulse(lease,'preview-visual-commit'))return fail(Error('Native completed-restore visual phase was rejected.'));
    succeed();return;
   }
   frame=requestAnimationFrame(inspect);
  }catch(error){fail(error);}
 };
 inspect();
});}
function completeCompletedRestore(lease){
 if(!completedRestoreOwnsAdoptedProject(lease)||!lease.workerVerified)throw Error('Saved arrangement restoration was superseded before worker verification.');
 const priorPhase=lease.phase;lease.phase='terminal';lease.sequence++;
 if(bridge('completedRestoreTerminal',lease.jobId,lease.nonce,lease.sequence,lease.bytes)!==true){lease.phase=priorPhase;lease.sequence--;throw Error('Native completed-restore terminal proof was rejected.');}
 lease.terminal=true;
}
function completedRestoreAwaitingAck(lease,job){
 return !!lease&&state.completedRestore===lease&&!lease.failed&&lease.terminal&&!lease.ackConfirmed&&lease.jobId===job?.id;
}
function completedRestoreAckCommitted(lease){
 // This is a post-write confirmation for the native replacement cap only.
 // It never lets native write, clear, or inspect the browser ACK itself.
 // Do not allow an old lease to confirm a different job, or let an unproven
 // terminal state claim a browser ACK it has not durably written.
 if(!lease||state.completedRestore!==lease||lease.failed||!lease.terminal||lease.ackConfirmed)return false;
 if(localStorage.getItem('lightforge-background-ack')!==lease.jobId)return false;
 try{
  if(bridge('completedRestoreAckCommitted',lease.jobId,lease.nonce)!==true){diagnostics?.log('warn','background','Native replacement cap remains armed after browser ACK confirmation was unavailable.');return false;}
  lease.ackConfirmed=true;return true;
 }catch(error){diagnostics?.log('warn','background','Native replacement cap confirmation failed: '+(error.message||error));return false;}
}
function writeCompletedRestoreAck(lease,job){
 if(!completedRestoreAwaitingAck(lease,job))throw Error('Completed-restore ACK no longer belongs to this job.');
 // Reuse this exact terminal lease after a storage failure.  A fresh lease is
 // intentionally forbidden while native retains its terminal job+nonce token.
 if(!lease.ackWritten||localStorage.getItem('lightforge-background-ack')!==job.id){
  localStorage.setItem('lightforge-background-ack',job.id);
  if(localStorage.getItem('lightforge-background-ack')!==job.id)throw Error('The completed show could not be acknowledged in browser storage.');
  lease.ackWritten=true;
 }
 state.backgroundSyncPending=false;
 return completedRestoreAckCommitted(lease);
}
async function handleBackgroundJob(job){
 if(quickOnly||!job?.id)return;state.backgroundJob=job;
 if(state.diagnosticBackgroundState!==job.id+':'+job.state){state.diagnosticBackgroundState=job.id+':'+job.state;const status=['queued','running','cancelling','completed','failed','interrupted','cancelled'].includes(job.state)?job.state:'unknown';diagnostics?.log(['failed','interrupted'].includes(status)?'error':'info','background','Analysis state='+status);}
 if(job.state==='completed'&&localStorage.getItem('lightforge-background-ack')!==job.id)state.backgroundSyncPending=true;
 if(state.loadingProject||state.backgroundApplying)return;
 if(backgroundActive(job)){
  if(!state.busy)beginBusy('Creating your show in the background','You can switch apps while LightForge works.');
  renderBackgroundNote();setProgress({...job,stage:job.analysisStage||(job.progress>=.96?'generate':'analysis'),detail:job.stage});
  $('cancelWork').disabled=job.state==='cancelling';return;
 }
 // Once native terminal proof exists, a failed browser-storage write must
 // retry that same job+nonce rather than opening a new lease that native
 // correctly rejects until its exact post-ACK confirmation arrives.
 const terminalLease=state.completedRestore;
 if(job.state==='completed'&&completedRestoreAwaitingAck(terminalLease,job)){
  state.backgroundApplying=true;
  try{
   const confirmed=writeCompletedRestoreAck(terminalLease,job);
   state.backgroundSeen=job.id+':'+job.state;
   if(confirmed)toast('Your background show is ready. Press play to review it.');
  }catch(error){
   terminalLease.ackWritten=false;state.backgroundSyncPending=true;state.backgroundSeen=null;
   diagnostics?.log('error','background',error);toast(error.message,true);
  }finally{
   if(terminalLease.ackConfirmed&&state.completedRestore===terminalLease)state.completedRestore=null;
   state.backgroundApplying=false;
  }
  updateButtons();return;
 }
 // A completed analysis is durable even while its Activity/document is paused.
 // Do not start a foreground-only visual proof while drawing is intentionally
 // suspended: doing so spends a watchdog lease waiting for an impossible frame.
 // Terminal leases above still retry their exact, already-proven browser ACK.
 if(job.state==='completed'&&state.backgroundSyncPending&&(previewPaused||document.hidden)){
  if(state.busy&&!state.abort)endBusy();
  updateButtons();return;
 }
 if(state.backgroundSeen===job.id+':'+job.state)return;
 state.backgroundSeen=job.id+':'+job.state;
 if(state.busy&&!state.abort)endBusy();
 const banner=$('backgroundRecovery');if(banner)banner.hidden=true;
 if(job.state==='completed'){
  if(!state.backgroundSyncPending)return;
  let restoreLease=null;state.backgroundApplying=true;
  try{
   restoreLease=beginCompletedRestore(job);
   clearTimeout(saveTimer);applyBootstrap(parse(bridge('getBootstrap'),{}));
   const project=state.projects.find(p=>p.id===job.projectId);if(!project)throw Error('The completed project could not be found.');
   const restoreSaved=await readCompletedRestoreProject(project,restoreLease);
   state.lastSaved=null;await selectProject(project,false,{navigate:false,restoreLease,restoreSaved});
   if(state.saveBlocked||!completedRestoreOwnsAdoptedProject(restoreLease))throw Error('The completed project was superseded before its saved show could be adopted.');
   await awaitCompletedRestoreRender(restoreLease);await awaitCompletedRestoreVisualCommit(restoreLease);completeCompletedRestore(restoreLease);
   writeCompletedRestoreAck(restoreLease,job);
   toast('Your background show is ready. Press play to review it.');
  }catch(error){
   if(restoreLease?.deferredForPause){state.backgroundSyncPending=true;state.backgroundSeen=null;diagnostics?.log('info','background','Completed restore deferred until foreground resume.');}
   else{completedRestoreFailed(restoreLease,error.message||error);diagnostics?.log('error','background',error);state.backgroundSeen=null;toast(error.message,true);}
  }
  finally{if(restoreLease&&state.completedRestore===restoreLease&&(restoreLease.failed||restoreLease.ackConfirmed))state.completedRestore=null;state.backgroundApplying=false;}
 }else if(['failed','interrupted','cancelled'].includes(job.state)){
  state.backgroundSyncPending=false;
  if(banner){banner.hidden=false;const saved=job.hasCheckpoint?' Completed music analysis is saved; resume skips straight to choreography.':job.resumeAvailable?' Verified progress is saved and will be reused.':' Resume checks for saved progress before continuing.';text($('backgroundRecoveryMessage'),(job.stage||'Your saved show is intact.')+saved);text($('backgroundRetry'),'Resume analysis');}
 }
 updateButtons();
}
async function pollBackgroundJob(){
 if(!backgroundSupported()||previewPaused||document.hidden)return;
 const job=parse(bridge('getAnalysisStatus'),null);if(job)await handleBackgroundJob(job);
}
async function startBackgroundGeneration(){
 const project=state.project,selection=state.selection;
 if(!(await saveProject()))return;
 if(state.busy||state.loadingProject||state.project!==project||state.selection!==selection)return;
 clearTimeout(saveTimer);abandonAudition();audio.pause();audio.src=mixAudioUrl();
 const fresh=state.analysisExecutionMode==='fresh'&&!!window.Android&&typeof window.Android.startFreshAnalysis==='function';
 const job=parse(bridge(fresh?'startFreshAnalysis':'startAnalysis',state.project.id),{});
 if(job.error||!job.id){toast(job.error||'Background analysis could not start.',true);return;}
 // A fresh request mints one epoch. Subsequent cancellation/retry is a normal
 // resume so the durable checkpoint and its forced-WASM marker stay reachable.
 state.analysisExecutionMode='resume';state.backgroundSeen=null;state.backgroundSyncPending=false;
 if($('backgroundRecovery'))$('backgroundRecovery').hidden=true;
 await handleBackgroundJob(job);
}
// One opaque job per project. Optional enhancement failure leaves the
// analysis from Quick Mix intact and never starts a second audio model.
async function readNativeCues(project,music,signal){
 const host=window.Android;
 if(!globalThis.LightForgeNativeCues||!host?.startNativeCues||!host.pollNativeCues||!host.cancelNativeCues)return null;
 let token;
 try{
  if(signal.aborted)return null;
  token=host.startNativeCues(project.id);
  if(!token)return null;
  const start=performance.now();
  while(!signal.aborted&&state.project===project&&performance.now()-start<120000){
   const payload=host.pollNativeCues(token);
   if(payload!==''){
    if(typeof payload!=='string'||payload.length>524288)return null;
    const result=JSON.parse(payload);
    return window.LightPlanner?.nativeEvents(result,music.duration)?result:null;
   }
   await new Promise(resolve=>setTimeout(resolve,65));
  }
 }catch(_){return null;}
 finally{if(token)try{host.cancelNativeCues(token);}catch(_){}}
 return null;
}
async function generate(request){
 stopInspection();if(!state.project||state.busy||state.loadingProject||state.saveBlocked)return;
 if(!window.MusicAnalyzer||!window.ShowCompiler){toast('The show tools are still loading. Try again in a moment.',true);return;}
 clearTimeout(regenTimer);state.compileAbort?.abort();state.compileId++;state.composing=false;
 // Quick Mix has no native stem job. Use the existing cancellable editor
 // pipeline and keep the same compiler, project and USB export paths.
 const quickOnly=globalThis.LightForgeQuickOnly===true;
 const quick=quickOnly||state.settings.analysisQuality==='quick';
 const freshQuick=quickOnly&&request?.freshQuick===true;
 if(!quick&&backgroundSupported()){await startBackgroundGeneration();return;}
 if(quick&&$('backgroundRecovery'))$('backgroundRecovery').hidden=true;
 const previous=captureSnapshot(),job=beginBusy('Listening to the music',quick?'Quick Mix is measuring beats and attacks in the full song.':'Separating the voice and reading the musical detail on this device.');state.abort=new AbortController();
 analysisFallback=previous.show&&previous.showMusic===previous.music&&previous.renderedSettingsKey===JSON.stringify(previous.settings)?{music:previous.music,settingsKey:previous.renderedSettingsKey}:null;
 try{
  await setAudition('mix',{internal:true,resume:false});if(job!==state.job)return;
  let music=state.music,settings=clone(state.settings),analyzed=false;
  if(freshQuick||!music||state.needAnalysis||(music.analysisVersion||1)<5||quick!==(music.engine?.quality==='quick')){
   if(quickOnly)settings=forAnalysis(settings);
   const project=state.project,signal=state.abort.signal;
   // Only Android persists a forced-refresh epoch for retries. A one-off
   // browser refresh keeps its completed audition files, but must not leave
   // an unreachable copy of every passage checkpoint behind.
   const binding=freshQuick||state.analysisExecutionMode==='fresh'
    ?{analysisRefreshEpoch:crypto.randomUUID()}:await browserAnalysisBinding(project,signal);
   if(job!==state.job||project!==state.project||signal.aborted)return;
   state.analysisExecutionMode='resume';
   // Fresh mix analysis has no prior source identity or onset lanes.
   delete settings.sourceAccents;
   analyzed=true;
   music=await MusicAnalyzer.analyze(project.audioUrl,{...binding,sensitivity:settings.sensitivity,bpmOverride:settings.bpmOverride||undefined,analysisQuality:settings.analysisQuality,vocalSemanticEnrichment:!quickOnly&&settings.vocalSemanticEnrichment===true,recurrenceAnalysis:settings.recurrenceAnalysis===true,...(settings.instrumentDetail===true?{instrumentDetail:true}:{}),projectId:project.id,analysisUrl:project.analysisUrl||undefined},p=>{if(job===state.job)setProgress({...p,progress:.96*Math.max(0,Math.min(1,Number(p.progress)||0))});},signal);
  }
  if(job!==state.job)return;
  if(quick&&globalThis.LightForgeNativeCues&&music.engine?.quality==='quick'&&!music.nativeCues){
   const project=state.project,signal=state.abort.signal;
   setProgress({progress:.955,stage:'generate',detail:'Checking stereo attacks against the soundtrack.'});
   const nativeCues=await readNativeCues(project,music,signal);
   if(job!==state.job||project!==state.project||signal.aborted)return;
   if(nativeCues){
    music={...music,nativeCues};
    if(settings.nativeAccents===undefined)settings.nativeAccents=true;
   }
  }
  if(job!==state.job)return;setProgress({progress:.96,stage:'generate',detail:'Composing phrases and preparing movements for musical arrivals.'});
  music=alignedMusic(music,analyzed?settings:null);
  if(analyzed&&quick&&music.engine?.quality==='quick'&&!music.scnet)
    music={...music,arrangementProfile:'phrases-v2'};
  const result=await ShowCompiler.generate(music,settings,p=>{if(job===state.job)setProgress({...p,progress:.96+.04*Math.max(0,Math.min(1,Number(p.progress)||0))});},state.abort.signal);
  if(job!==state.job)return;
  if(previous.music){state.history.push(previous);trimHistory(state.history);state.future=[];}
  analysisFallback=null;state.music=music;state.needAnalysis=false;state.analysisExecutionMode='resume';state.settings=settings;adoptShow(result,music,settings);
  if(globalThis.LightForgeNativeCues||$('phraseSpacing'))syncRouting(settings);
  const saved=await saveProject();if(job!==state.job)return;endBusy();await refreshAuditionAvailability({force:true});if(job!==state.job)return;if(saved)toast('Your show is ready. Press play and make it yours.');$('previewBadge').focus?.();
 }catch(e){diagnostics?.log(e.name==='AbortError'?'info':'error','analysis',e);if(job!==state.job)return;restoreAnalysisFallback();endBusy();await refreshAuditionAvailability({force:true});if(job!==state.job)return;if(e.name!=='AbortError')toast('Could not create this show. '+(e.message||'Please try again.'),true);}updateButtons();
}
function roundedQuickMix(music){
 const frames=Math.round(music.duration*44100);
 return music.engine?.quality==='quick'&&frames%2===1&&frames/44100===music.duration&&
  music.semanticTimeline?.duration===Math.ceil(frames/2)/22050;
}
function alignedMusic(music,analysisSettings=null){
 const duration=Number(state.project?.duration);
 if(!Number.isFinite(duration)||duration<=0||duration===music.duration)return music;
 const sections=music.sections?.map(s=>({...s}));
 if(sections?.length)sections[sections.length-1].end=duration;
 const aligned={...music,duration,sections};
 // The last section must match the playback boundary for motif routing.
 // Rebind only new analysis here. Opening a saved show keeps its original input.
 if(analysisSettings?.recurrenceAnalysis===true&&music.recurrenceAnalysis?.enabled&&
    music.semanticTimeline?.duration===music.duration&&roundedQuickMix(aligned))
  return enrichCompletedMusicalEvidence(aligned,analysisSettings)||aligned;
 return aligned;
}
function presentShow(){
 const show=state.show;if(!show)return;const music=state.music||{},rhythm=show.choreography?.rhythm;
 $('results').hidden=false;$('noShowOverlay').hidden=true;const bpm=Number(rhythm?.bpm??music.bpm);text($('bpmStat'),Number.isFinite(bpm)&&bpm>0?bpm.toFixed(1):'—');text($('beatStat'),bpm>0?Math.round(60000/bpm)+' ms':'—');text($('sectionStat'),show.sections?.length||music.sections?.length||0);text($('frameStat'),show.stepMs);text($('previewBadge'),music.engine?.neural?'NEURAL BEATS · LIVE':'LIVE PREVIEW');renderSections();renderValidation();renderFrame(audio.currentTime||0);drawWave();updateButtons();
}
function adoptShow(result,music,settings){state.show=result.show;state.compiled=result.compiled;state.exportHeader=result.header;state.showMusic=music;state.renderedSettingsKey=JSON.stringify(settings);presentShow();refreshAuditionAvailability().catch(()=>{});}
async function regenerate({save=true,preparedShow=null,restoreCompiled=null,restoreLease=null}={}){
 if(state.saveBlocked||!state.music||!window.ShowCompiler)return null;clearTimeout(regenTimer);state.compileAbort?.abort();const controller=new AbortController(),ticket=++state.compileId,projectId=state.project?.id;
 state.compileAbort=controller;state.composing=true;updateButtons();
 try{
  const music=alignedMusic(state.music),settings=clone(state.settings);let result;
 if(preparedShow)result={show:preparedShow,compiled:null};
  else if(restoreCompiled){if(restoreLease&&!completedRestorePulse(restoreLease,'restore-dispatched'))throw Error('Native completed-restore lease rejected dispatch.');result=await ShowCompiler.restore(restoreCompiled,music,settings,()=>{},controller.signal,restoreLease?{restoreLease,onRestoreEvent:event=>completedRestoreWorkerEvent(restoreLease,event)}:undefined);}
  else result=await ShowCompiler.generate(music,settings,()=>{},controller.signal);
  if(restoreLease?.failed)throw Error('Native completed-restore lease rejected an ordered worker event.');
  if(ticket!==state.compileId||projectId!==state.project?.id)return null;
  if(restoreLease&&(!restoreLease.projectId||state.completedRestore!==restoreLease||restoreLease.projectId!==projectId))return null;
  state.music=music;if(restoreLease)restoreLease.renderCountBeforeAdopt=Number(vehiclePreview?.renderCount)||0;
  adoptShow(result,music,settings);
  if(restoreLease){
   restoreLease.adoptedProjectId=projectId;restoreLease.adoptedSelection=state.selection;restoreLease.adoptedCompileId=ticket;
   // Commit the verified CPU-side adoption before beginning GPU startup. The
   // first rendered frame and native visual proof remain separate requirements.
   if(!completedRestorePulse(restoreLease,'show-adopted'))throw Error('Native completed-restore lease rejected the adopted show.');
   // Tell Android that the deferred real renderer/GLTF startup is about to
   // begin. This opens only its bounded startup liveness phase; first-frame
   // and visual-commit proof remain mandatory before terminal acknowledgement.
   if(!completedRestorePulse(restoreLease,'preview-starting'))throw Error('Native completed-restore lease rejected preview startup.');
   setCompletedRestorePreviewDeferred(false);
  }
  if(save)scheduleSave();return state.show;
 }catch(e){if(restoreLease)completedRestoreFailed(restoreLease,e.message||e);diagnostics?.log(e.name==='AbortError'?'info':'error','composition-worker',e);if(ticket!==state.compileId||e.name==='AbortError')return null;if(state.loadingProject)throw e;if(restoreCompiled)state.saveBlocked=true;toast((restoreCompiled?'Saved arrangement could not be verified: ':'The show could not be built: ')+e.message,true);return null;}
 finally{if(ticket===state.compileId){state.composing=false;state.compileAbort=null;updateButtons();}}
}
function renderValidation(){const v=state.show.validation;$('validationCard').hidden=false;$('validationCard').classList.toggle('invalid',!v.valid);text($('validationIcon'),v.valid?'✓':'!');text($('validationTitle'),v.valid?'Ready for your Model 3':'A check needs attention');text($('validationSummary'),v.valid?'Timing, format & movement limits checked':'Adjust the show before exporting');$('export').disabled=!v.valid;const content=$('validationContent');content.replaceChildren();const list=document.createElement('ul');const lines=[`Uncompressed FSEQ v2 · 200 channels · ${state.soloPreview?.show.stepMs||state.show?.stepMs||20} ms`,`Duration ${formatTime(state.show.duration)} · ${state.show.frameCount.toLocaleString()} frames`,'44.1 kHz stereo PCM WAV · matched filenames',`Analysis: ${state.music.engine?.name||'On-device rhythm engine'}`];for(const line of [...lines,...(v.errors||[]).map(x=>'Issue: '+x),...(v.warnings||[]).map(x=>'Note: '+x),...(state.music.warnings||[]).map(x=>'Analysis: '+x)]){const li=document.createElement('li');text(li,line);list.appendChild(li);}content.appendChild(list);}
function renderSections(){const list=$('sectionList');list.replaceChildren();(state.show.sections||state.music.sections||[]).forEach((s,i)=>{const b=document.createElement('button');b.className='section-item'+(state.settings.sectionOverrides[i]?' edited':'');b.dataset.section=i;const small=document.createElement('small'),strong=document.createElement('strong'),bar=document.createElement('div'),fill=document.createElement('i');text(small,formatTime(s.start)+' – '+formatTime(s.end));text(strong,s.label||'Section '+(i+1));bar.className='section-energy';fill.style.width=Math.round((state.settings.sectionOverrides[i]?.intensity??s.energy??.5)*100)+'%';bar.appendChild(fill);b.append(small,strong,bar);b.onclick=()=>editSection(i);list.appendChild(b);});}
function editSection(index){const s=(state.show?.sections||state.music?.sections)[index];if(!s)return;state.editing=index;audio.currentTime=Math.min(s.start,audio.duration||s.start);renderFrame(audio.currentTime);drawWave();text($('editingName'),s.label||'Section '+(index+1));$('sectionStyle').value=state.settings.sectionOverrides[index]?.style||'';$('sectionEnergy').value=state.settings.sectionOverrides[index]?.intensity??state.settings.intensity;text($('sectionEnergyValue'),Math.round($('sectionEnergy').value*100)+'%');updateRangeFill($('sectionEnergy'));$('sectionEditor').hidden=false;document.querySelectorAll('.section-item').forEach(b=>b.classList.toggle('selecting',Number(b.dataset.section)===index));}
function renderProjects(){const list=$('showList');list.replaceChildren();$('noProjects').hidden=state.projects.length>0;for(const p of state.projects){const card=document.createElement('article');card.className='saved-show';const art=document.createElement('button');art.className='album-art';art.setAttribute('aria-label','Open '+p.name);art.style.border='0';art.innerHTML='<svg viewBox="0 0 24 24"><path d="M9 17V5l11-2v12M9 8l11-2"/><ellipse cx="6" cy="18" rx="3" ry="2"/><ellipse cx="17" cy="16" rx="3" ry="2"/></svg><i></i><i></i>';art.onclick=()=>selectProject(p);const copy=document.createElement('div');copy.className='saved-show-copy';copy.tabIndex=0;copy.setAttribute('role','button');const title=document.createElement('h2'),meta=document.createElement('p');text(title,p.name||'Untitled show');text(meta,`${formatTime(p.duration)} · ${p.style?capitalize(p.style):'Ready to create'} · ${new Date(p.createdAt||p.updatedAt||Date.now()).toLocaleDateString(undefined,{month:'short',day:'numeric'})}`);copy.append(title,meta);copy.onclick=()=>selectProject(p);copy.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)selectProject(p);}};const del=document.createElement('button');del.className='icon-button project-options';del.setAttribute('aria-label','Options for '+p.name);del.innerHTML='<svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/></svg>';del.onclick=()=>projectMenu(p);card.append(art,copy,del);list.appendChild(card);}}
function capitalize(x){return String(x).charAt(0).toUpperCase()+String(x).slice(1);}
function confirmAction(title,message){return new Promise(resolve=>{text($('confirmTitle'),title);text($('confirmMessage'),message);$('confirmDialog').showModal();$('confirmCancel').onclick=()=>{$('confirmDialog').close();resolve(false);};$('confirmOkay').onclick=()=>{$('confirmDialog').close();resolve(true);};$('confirmDialog').oncancel=()=>resolve(false);});}
function finishProjectDeletion(id){
 if(state.deletingProjectId===id)state.deletingProjectId=null;
 const removed=state.projects.find(p=>p.id===id);
 state.projects=state.projects.filter(p=>p.id!==id);
 if(state.project?.id===id){
  const project=state.project;clearTimeout(saveTimer);clearTimeout(regenTimer);
  state.selectionRequest=(state.selectionRequest||0)+1;state.selection++;state.projectReadAbort?.abort();state.projectReadAbort=null;
  state.compileAbort?.abort();state.compileId++;state.compileAbort=null;state.composing=false;
  stopInspection();abandonAudition();audio.pause();audio.removeAttribute('src');audio.load();
  for(const url of new Set([project.audioUrl,project.previewUrl]))if(url?.startsWith('blob:'))URL.revokeObjectURL(url);
  state.loadingProject=false;state.project=null;state.music=null;state.show=null;state.compiled=null;state.exportHeader=null;state.history=[];state.future=[];state.lastSaved=null;state.saveBlocked=false;
  $('workingStudio').hidden=true;$('emptyCard').hidden=false;
 }else if(removed?.audioUrl?.startsWith('blob:'))URL.revokeObjectURL(removed.audioUrl);
 try{if(localStorage.getItem('lightforge-last-project')===id)localStorage.removeItem('lightforge-last-project');}catch{}
 renderProjects();updateButtons();
}
async function deleteProject(p){
 if(state.busy)return;
 if(!await confirmAction('Delete “'+p.name+'”?','This deletes the project and original song. Temporary analysis audio may remain on this device. Exported files are kept.'))return;
 if(state.busy)return;
 const job=beginBusy('Deleting your show','Removing this project and its music from this device.');$('cancelWork').disabled=true;
 try{
  // Queue a final browser save behind existing writes, then fence every new
  // save for this target before yielding. Pending opens/compiles must not
  // schedule a fresh project record behind the atomic deletion transaction.
  clearTimeout(saveTimer);
  const pendingSave=!native()&&state.project?.id===p.id&&!state.loadingProject?saveProject():null;
  state.deletingProjectId=p.id;
  if(state.project?.id===p.id){
   state.selectionRequest=(state.selectionRequest||0)+1;state.selection++;
   state.projectReadAbort?.abort();state.projectReadAbort=null;
   state.compileAbort?.abort();state.compileId++;state.compileAbort=null;state.composing=false;clearTimeout(regenTimer);
   if(state.loadingProject){state.loadingProject=false;state.saveBlocked=true;}
  }
  if(pendingSave)await pendingSave;clearTimeout(saveTimer);
  if(job!==state.job){if(state.deletingProjectId===p.id)state.deletingProjectId=null;return;}
  if(native()){
   const pending={kind:'delete',id:p.id};state.pendingProjectAction=pending;
   setTimeout(()=>{
    if(state.pendingProjectAction!==pending)return;
    // Recover a lost acknowledgement by reading authoritative device state.
    // Never infer deletion from elapsed time or hide a project on timeout.
    try{applyBootstrap(parse(bridge('getBootstrap'),{}));}catch{}
    if(state.pendingProjectAction!==pending)return;
    state.pendingProjectAction=null;if(state.deletingProjectId===p.id)state.deletingProjectId=null;if(job===state.job)endBusy();
    toast('The device did not confirm deletion. Reopen My shows and try again.',true);
   },15000);
   bridge('deleteProject',p.id);
   // The bridge reports errors asynchronously. Only the refreshed collection
   // may confirm removal; keep the existing project until that acknowledgement.
   return;
  }
  await dbDeleteProject(p.id);if(job!==state.job)return;
  finishProjectDeletion(p.id);endBusy();
  try{localStorage.setItem('lightforge-projects',JSON.stringify(state.projects));toast('Show deleted.');}
  catch(error){toast('Show deleted, but the collection index could not be updated: '+error.message,true);}
 }catch(error){diagnostics?.log('error','operation',error);if(job===state.job){state.pendingProjectAction=null;if(state.deletingProjectId===p.id)state.deletingProjectId=null;endBusy();toast('Could not delete this show: '+error.message,true);}}
}
async function exportShow(){stopInspection();if(!currentShowMatches()||!state.show.validation.valid||state.busy||state.composing)return;const project=state.project,show=state.show,selection=state.selection;if(!(await saveProject()))return;if(state.busy||state.composing||state.project!==project||state.show!==show||state.selection!==selection||!currentShowMatches())return;state.acceptProgress=true;const job=beginBusy('Packing your light show','Preparing correctly named playback files and your validation report.');try{const header=state.exportHeader,frames=state.show.frames;if(!(header instanceof Uint8Array))throw Error('Create this show again to prepare its checked export header.');if(native()){const response=bridge('beginExport',JSON.stringify({projectId:state.project.id,name:state.project.name,stepMs:state.show.stepMs,duration:state.show.duration,validation:state.show.validation,projectState:projectJson()}));const parsed=parse(response,null),id=parsed?.id??response;if(!id||id==='null')throw new Error('The export could not be started.');state.exportId=id;let written=0;const total=header.length+frames.length;for(const part of [header,frames])for(let p=0;p<part.length;p+=49152){if(job!==state.job)return;let binary='';const chunk=part.subarray(p,p+49152);for(let i=0;i<chunk.length;i++)binary+=String.fromCharCode(chunk[i]);const result=bridge('appendExport',String(id),btoa(binary));if(result===false||result==='false')throw new Error('A show-data block could not be written.');written+=chunk.length;setProgress({progress:.15+.65*(written/total),stage:'export',detail:'Writing your light sequence…'});if(p%491520===0)await new Promise(r=>setTimeout(r,0));}setProgress({progress:.9,stage:'export',detail:'Choose where to save your ZIP.'});bridge('finishExport',String(id));}else{const bytes=new Uint8Array(header.length+frames.length);bytes.set(header);bytes.set(frames,header.length);const response=await fetch(state.project.audioUrl);if(job!==state.job)return;if(!response.ok)throw Error('The project audio could not be read. Reopen the project and try again.');const wav=new Uint8Array(await response.arrayBuffer());if(job!==state.job)return;const enc=new TextEncoder();const zip=zipStored([['LightShow/lightshow.fseq',bytes],['LightShow/lightshow.wav',wav],['START_HERE.txt',enc.encode('LightForge — '+state.project.name+'\n\nExtract this ZIP. Put the LightShow folder at the USB root.\nUse exFAT/FAT32 and glovebox data USB port.\nIn the car open Toybox > Light Show > Schedule Show.\nPreview closure requests are not a physical motor simulation.\n')],['Review/Validation.json',enc.encode(JSON.stringify(state.show.validation,null,2))],['Review/LightForge_Project.json',enc.encode(JSON.stringify(projectJson()))]]);const name=safeName(state.project.name)+'_LightForge.zip';const url=URL.createObjectURL(zip),link=document.createElement('a');link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),60000);exported({name});}}catch(e){diagnostics?.log('error','operation',e);if(job!==state.job)return;state.acceptProgress=false;endBusy();toast('Export failed: '+e.message,true);} }
function projectMenu(p){text($('menuProjectName'),p.name);$('projectMenu').showModal();$('closeProjectMenu').onclick=()=>$('projectMenu').close();const choose=fn=>()=>{$('projectMenu').close();fn(p);};$('menuOpen').onclick=choose(selectProject);$('menuRename').onclick=choose(renameProject);$('menuDuplicate').onclick=choose(duplicateProject);$('menuDelete').onclick=choose(deleteProject);if($('menuRestoreRevision')){$('menuRestoreRevision').hidden=!p.hasPreviousRevision;$('menuRestoreRevision').onclick=choose(async p=>{if(await confirmAction('Restore previous save?','Restore the previous saved version of “'+p.name+'”? Your current saved version will become the recovery copy.'))restorePreviousProject(p.id);});}}
function namePrompt(title,value,action){return new Promise(resolve=>{text($('nameTitle'),title);text($('nameOkay'),action);$('projectNameInput').value=value;const finish=value=>{diagnostics?.protectText(value);$('nameDialog').close();resolve(value);};const accept=()=>{const value=$('projectNameInput').value.trim();if(value)finish(value);else $('projectNameInput').focus();};$('nameOkay').onclick=accept;$('nameCancel').onclick=()=>finish(null);$('nameDialog').oncancel=()=>resolve(null);$('projectNameInput').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();accept();}};$('projectNameInput').oninput=()=>$('nameOkay').disabled=!$('projectNameInput').value.trim();$('nameOkay').disabled=!value.trim();$('nameDialog').showModal();setTimeout(()=>{$('projectNameInput').focus();$('projectNameInput').select();},50);});}
async function renameProject(p){const name=await namePrompt('Rename your show',p.name,'Save name');if(!name||name===p.name)return;try{if(state.project?.id===p.id&&!(await saveProject()))return;if(native()){state.pendingProjectAction={kind:'rename',id:p.id,name};beginBusy('Renaming your show','Updating your collection.');bridge('renameProject',p.id,name);return;}const saved=await dbGet('projects',p.id);if(saved){saved.name=name;saved.updatedAt=Date.now();await dbPut('projects',p.id,saved);}p.name=name;p.updatedAt=Date.now();if(state.project?.id===p.id){state.project.name=name;text($('trackTitle'),name);}localStorage.setItem('lightforge-projects',JSON.stringify(state.projects));renderProjects();toast('Show renamed.');}catch(e){diagnostics?.log('error','operation',e);endBusy();toast('Could not rename this show: '+e.message,true);}}
async function duplicateProject(p){
 if(state.busy||state.loadingProject)return;
 const name=await namePrompt('Name your new version',p.name+' copy','Create copy');if(!name||state.busy||state.loadingProject)return;
 let job=null,id=null,objectURL=null,published=false;
 try{
  if(state.project?.id===p.id&&!(await saveProject()))return;
  if(state.busy||state.loadingProject)return;
  job=beginBusy('Creating your new version','Copying music, analysis and your creative settings.');
  if(native()){state.pendingProjectAction={kind:'duplicate',id:p.id};bridge('duplicateProject',p.id,name);return;}
  let blob=await dbGet('audio',p.id);if(job!==state.job)return;
  if(!blob){const response=await fetch(p.audioUrl);if(job!==state.job)return;if(!response.ok)throw Error('The original audio could not be read. Reopen the project and try again.');blob=await response.blob();if(job!==state.job)return;}
  const saved=await dbGet('projects',p.id);if(job!==state.job)return;
  if(!saved&&p.hasShow)throw Error('The saved arrangement is unavailable. Reopen the original project or restore a backup.');
  id='show-'+crypto.randomUUID();
  await dbPut('audio',id,blob);if(job!==state.job)return;
  if(saved){await dbPut('projects',id,{...saved,name,projectId:id,updatedAt:Date.now()});if(job!==state.job)return;}
  objectURL=URL.createObjectURL(blob);
  const copy={...p,id,name,browser:true,createdAt:Date.now(),updatedAt:Date.now(),audioUrl:objectURL};
  delete copy.projectUrl;delete copy.analysisUrl;delete copy.previewUrl;delete copy.previewSampleRate;delete copy.hasPreviousRevision;
  const projects=[copy,...state.projects];
  localStorage.setItem('lightforge-projects',JSON.stringify(projects));state.projects=projects;published=true;
  endBusy();const opened=await selectProject(copy,false);if(opened&&job===state.job)toast('New version created. Make it your own.');
 }catch(e){diagnostics?.log('error','operation',e);if(job===null||job===state.job){endBusy();toast('Could not copy this show: '+e.message,true);}}
 finally{
  if(!published){if(objectURL)URL.revokeObjectURL(objectURL);if(id)for(const store of ['audio','projects'])try{await dbDelete(store,id);}catch(error){diagnostics?.log('warn','storage',error);}}
 }
}
$('musicalExpression').onchange=async()=>{const enabled=$('musicalExpression').checked;try{await commitChannelSettings(Object.fromEntries(musicalExpressionKeys.map(key=>[key,enabled])));}catch(error){syncControls();toast(error.message,true);}};
if($('phraseSpacing'))$('phraseSpacing').onchange=()=>{
 if(state.saveBlocked||state.busy||state.loadingProject){syncRouting(state.settings);return;}
 snapshot();
 const full=['precision','balanced'].includes(state.music?.engine?.quality);
 if(full&&$('phraseSpacing').checked)state.settings.phraseSpacing=true;
 else if(full||$('phraseSpacing').checked)delete state.settings.phraseSpacing;
 else state.settings.phraseSpacing=false;
 settingsChanged();
};
if($('nativeAccents'))$('nativeAccents').onchange=()=>{
 if(state.saveBlocked||state.loadingProject||state.busy){syncRouting(state.settings);return;}
 snapshot();state.settings.nativeAccents=$('nativeAccents').checked;settingsChanged();
};
$('mainBeamAccents').onchange=()=>{snapshot();state.settings.mainBeamAccents=$('mainBeamAccents').checked;settingsChanged();};
// Preview while the picker is open. One committed color is one undo step.
const readHeatColors=()=>heatInputs.map(id=>$(id).value);
function commitHeatColors(colors){
 if(state.saveBlocked||state.loadingProject||state.busy){syncRouting(state.settings);return;}
 const defaults=ShowEngine.defaultHeatColors;
 if(colors.every((v,i)=>v===(state.settings.heatColors||defaults)[i]))return;
 snapshot();
 if(colors.every((v,i)=>v===defaults[i]))delete state.settings.heatColors;
 else state.settings.heatColors=colors;
 settingsChanged();
}
for(const id of heatInputs){
 $(id).oninput=()=>drawHeatGradient(readHeatColors());
 $(id).onchange=()=>commitHeatColors(readHeatColors());
}
$('resetHeat').onclick=()=>commitHeatColors(ShowEngine.defaultHeatColors);
$('newProject').onclick=openAudioPicker;$('restoreBackup').onclick=()=>{if(!native())return;state.acceptProgress=true;bridge('pickProjectBackup');};

function safeName(name){return String(name||'My_Show').replace(/[^a-zA-Z0-9_-]+/g,'_').replace(/^_+|_+$/g,'').slice(0,70)||'My_Show';}
function zipStored(files){const encoder=new TextEncoder(),table=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;table[n]=c>>>0;}const crc=data=>{let c=0xffffffff;for(const b of data)c=table[(c^b)&255]^(c>>>8);return(c^0xffffffff)>>>0;};const local=[],central=[];let offset=0,centralSize=0;for(const [name,data] of files){const n=encoder.encode(name),sum=crc(data),h=new Uint8Array(30+n.length),v=new DataView(h.buffer);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint32(14,sum,true);v.setUint32(18,data.length,true);v.setUint32(22,data.length,true);v.setUint16(26,n.length,true);h.set(n,30);local.push(h,data);const c=new Uint8Array(46+n.length),cv=new DataView(c.buffer);cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);cv.setUint16(8,0x800,true);cv.setUint32(16,sum,true);cv.setUint32(20,data.length,true);cv.setUint32(24,data.length,true);cv.setUint16(28,n.length,true);cv.setUint32(42,offset,true);c.set(n,46);central.push(c);centralSize+=c.length;offset+=h.length+data.length;}const end=new Uint8Array(22),ev=new DataView(end.buffer);ev.setUint32(0,0x06054b50,true);ev.setUint16(8,files.length,true);ev.setUint16(10,files.length,true);ev.setUint32(12,centralSize,true);ev.setUint32(16,offset,true);return new Blob([...local,...central,end],{type:'application/zip'});}
function exported(data){state.pendingExport=null;state.acceptProgress=false;endBusy();state.exportId=data.id||data.exportId||state.exportId;text($('exportName'),data.name||'Your light show ZIP');$('shareExport').hidden=!native();$('exportSuccess').hidden=false;}
function resetStudio(){
 if(state.loadingProject||state.saveBlocked||state.busy)return;
 // Lighting edits alone do not invalidate a completed analysis for this track.
 const reset=forAnalysis(clone(defaults));
 const canReuse=!!state.music&&state.music.analysisVersion===8&&!state.needAnalysis&&
  (!quickOnly||state.music.engine?.quality==='quick')&&
  ['analysisQuality','sensitivity','bpmOverride','vocalSemanticEnrichment','recurrenceAnalysis']
   .every(key=>state.settings[key]===reset[key]);
 snapshot();state.settings=reset;
 settingsChanged(!!state.music&&!canReuse);
 toast(canReuse?'Settings reset. Reusing this song’s analysis.':'Recommended settings restored.');
}
function canvasSize(canvas){const rect=canvas.getBoundingClientRect(),ratio=Math.min(window.devicePixelRatio||1,2);if(!rect.width||!rect.height)return null;const w=Math.round(rect.width*ratio),h=Math.round(rect.height*ratio);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}return {ctx:canvas.getContext('2d'),w:rect.width,h:rect.height,ratio};}
function resizeCanvases(){if(previewPaused||document.hidden)return;renderFrame(audio.currentTime||0);drawWave();}
function rounded(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
const startupPreviewBootstrap=(()=>{try{return native()?parse(window.Android?.getBootstrap?.(),null):null;}catch(error){diagnostics?.log('warn','bootstrap',error);return null;}})();
const startupPreviewDeferred=completedRestoreNeedsPreviewDeferral(startupPreviewBootstrap?.backgroundJob);
state.completedRestorePreviewDeferred=startupPreviewDeferred;
const detailCamera=$('detailCamera');
const vehiclePreview=new VehiclePreview($('carCanvas'),(view,label)=>{
 text($('cameraLabel'),label);
 detailCamera.value=view;
 // A manual orbit can still be tightly zoomed. Leave Full car selectable.
 if(view!=='custom'&&detailCamera.selectedIndex<0)detailCamera.value='';
 detailCamera.parentElement.classList.toggle('selected',!!detailCamera.value);
 document.querySelectorAll('[data-camera]').forEach(el=>{
  const selected=el.dataset.camera===view;
  el.classList.toggle('selected',selected);
  el.setAttribute('aria-pressed',String(selected));
 });
},{deferLoad:startupPreviewDeferred});
detailCamera.onchange=()=>{
 vehiclePreview.setView(detailCamera.value||'front');
 renderFrame(audio.currentTime||0);
};
// The renderer samples this source immediately before GPU submission. Media
// time remains the only playback clock: pauses, seeks and rate changes never
// accumulate a second timer or speculative device-latency compensation.
vehiclePreview.setStateSource?.(()=>{
 if(state.soloPreview){const solo=state.soloPreview,time=Math.min(solo.duration,solo.offset+(performance.now()-solo.started)/1000);return {data:ShowEngine.stateAt(solo.show,time),time,show:solo.show,clock:'inspection-time'};}
 const time=audio.currentTime||0;let data=null;
 try{data=state.show?ShowEngine.stateAt(state.show,time):null;}catch(error){text($('previewBadge'),'PREVIEW UNAVAILABLE');}
 return {data,time,show:state.show,clock:'media-current-time'};
});
const lampMonitor=$('lampMonitor'),monitorPanel=lampMonitor.closest('details'),frameCounter=$('frameCounter');
const monitorCells=[];
function addMonitorCell(name,channels,rgb){
 const cell=document.createElement('span'),dot=document.createElement('i'),label=document.createElement('span'),value=document.createElement('b');
 cell.className='lamp-cell';
 if(channels)cell.dataset.channels=channels.join(',');
 else cell.dataset.rgb=rgb;
 text(label,name);text(value,channels?'0%':'#000000');
 cell.append(dot,label,value);lampMonitor.appendChild(cell);
 monitorCells.push({cell,dot,value,channels,rgb,level:null,color:null});
}
for(const output of VehicleProfile.outputs){
 if(output.available&&output.kind==='light')addMonitorCell(output.name,output.channels);
}
['Display','R rear cabin','R front cabin','Dashboard','L front cabin','L rear cabin']
 .forEach((name,index)=>addMonitorCell(name,null,index));
let renderedTime=NaN,renderedShow=null,monitorData=null,monitorFrame=null,monitorStep=null;
function paintMonitorCells(){
 if(!monitorPanel.open)return;
 const lights=monitorData?.lights;
 for(const item of monitorCells){
  const {cell,dot,value,channels,rgb}=item;
  let level=0;
  if(channels){
   for(const ch of channels)level=Math.max(level,lights?.[ch-1]||0);
   if(level===item.level)continue;
   const label=Math.round(level*100)+'%';
   if(value.textContent!==label)text(value,label);
  }else{
   const [r,g,b]=monitorData?.interior?.[rgb]||[0,0,0];
   const color=(r<<16)|(g<<8)|b;
   if(color===item.color)continue;
   item.color=color;
   const hex='#'+color.toString(16).padStart(6,'0').toUpperCase();
   dot.style.background=hex;text(value,hex);
   level=Math.max(r,g,b)/255;
   if(level===item.level)continue;
  }
  item.level=level;
  cell.style.setProperty('--level',level);
  cell.classList.toggle('lit',level>.005);
  cell.dataset.level=String(level);
 }
}
// Keep the summary clock live. Reopening must also work after a paused seek
// or project switch, when the renderer may have no more frames to deliver.
monitorPanel.addEventListener('toggle',paintMonitorCells);
function updateOutputMonitor(data){
 monitorData=data;
 const frame=data?.frame,step=state.soloPreview?.show.stepMs||state.show?.stepMs||20;
 if(frame!==monitorFrame||step!==monitorStep){
  monitorFrame=frame;monitorStep=step;
  text(frameCounter,data?`Frame ${frame.toLocaleString()} · ${step} ms`:'Frame —');
 }
 paintMonitorCells();
}
function renderFrame(time){if(state.soloPreview){const solo=state.soloPreview,t=solo.offset+(performance.now()-solo.started)/1000;if(t>=solo.duration){stopInspection();return;}const data=ShowEngine.stateAt(solo.show,t);vehiclePreview.render(data,t);updateOutputMonitor(data);updateMovementLabels(data.closures||[]);text($('sectionLabel'),'Inspecting · '+solo.name);text($('previewBadge'),'INSPECTION · PREVIEW ONLY');return;}renderedTime=time;renderedShow=state.show;let data=null;try{data=state.show?ShowEngine.stateAt(state.show,time):null;}catch(e){text($('previewBadge'),'PREVIEW UNAVAILABLE');}vehiclePreview.render(data,time);updateOutputMonitor(data);if(data){const sections=state.show.sections||[],si=sections.findIndex(s=>time>=s.start&&time<s.end);if(si!==lastSection){lastSection=si;document.querySelectorAll('.section-item').forEach(el=>el.classList.toggle('current',Number(el.dataset.section)===si));}const sectionLabel=data.section?.label||'Your light show';if($('sectionLabel').textContent!==sectionLabel)text($('sectionLabel'),sectionLabel);updateMovementLabels(data.closures||[]);}else{text($('sectionLabel'),'Ready when you are');document.querySelectorAll('#movementStrip b').forEach(b=>{text(b,'—');b.classList.remove('active');});}const currentTime=formatTime(time);if($('currentTime').textContent!==currentTime)text($('currentTime'),currentTime);$('seek').value=time;}
function updateMovementLabels(closures){const groups=[[37,38,39,40],[35,36],[41],[46]];document.querySelectorAll('#movementStrip b').forEach((b,i)=>{const items=closures.filter(c=>groups[i].includes(c.channel)),moving=items.filter(c=>c.moving),dancing=items.filter(c=>c.dancing);let label=items.some(c=>c.rainbow)?'Rainbow':dancing.length?(i===0?dancing.length+' dancing':'Dancing'):moving.some(c=>c.motion==='opening')?(i===1?'Unfolding':'Opening'):moving.some(c=>c.motion==='closing')?(i===1?'Folding':'Closing'):items.some(c=>c.motion==='stopped')?'Stopped':items.length?items.every(c=>(c.openFraction??c.estimatedPosition)<.02)?(i===1?'Folded':'Closed'):items.every(c=>(c.openFraction??c.estimatedPosition)>.98)?(i===1?'Unfolded':'Open'):'Part open':'—';if(b.textContent!==label)text(b,label);b.classList.toggle('active',moving.length>0||dancing.length>0);});}
function drawWave(){const can=canvasSize($('waveCanvas'));if(!can)return;const {ctx,w,h,ratio}=can;ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);const waveform=state.music?.waveform||[],duration=state.project?.duration||1,time=audio.currentTime||0,playX=w*Math.min(1,time/duration);const sections=state.music?.sections||[];for(let i=0;i<sections.length;i++){const s=sections[i];ctx.fillStyle=i%2?'#192d3c66':'#0a192822';ctx.fillRect(w*s.start/duration,0,w*(s.end-s.start)/duration,h);}const bars=Math.floor(w/3);for(let i=0;i<bars;i++){let amp=waveform.length?(waveform[Math.floor(i/bars*waveform.length)]||0):.13;const height=Math.max(2,Math.pow(Math.abs(amp),.7)*(h-6));ctx.fillStyle=i/bars*w<=playX?'#70e6ff':'#8374ce';rounded(ctx,i*3,(h-height)/2,1.7,height,.8);ctx.fill();}ctx.fillStyle='#f4f8ff';ctx.fillRect(Math.max(0,playX-1),0,1.5,h);}
function tick(ts){frameRequest=0;if(previewPaused||document.hidden)return;if(ts-lastDraw>=15&&state.view==='studio'&&state.project){const time=audio.currentTime||0;if(state.soloPreview||time!==renderedTime||state.show!==renderedShow){lastDraw=ts;renderFrame(time);drawWave();}}frameRequest=requestAnimationFrame(tick);}
function togglePlay(){
 stopInspection();
 if(!state.project)return;
 if(!audio.paused){audio.pause();return;}
 audio.play().catch(error=>{
  // Pausing or replacing the track can cancel a pending play() before its
  // first audio buffer is ready. The newer transport action already won.
  if(error.name==='AbortError')return;
  toast('Audio playback could not start. '+error.message,true);
 });
}
function updatePlay(){const playing=!audio.paused;$('play').innerHTML=playing?'<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>':'<svg viewBox="0 0 24 24"><path d="m8 5 11 7-11 7z"/></svg>';$('play').setAttribute('aria-label',playing?'Pause preview':'Play preview');}
async function openNativeProject(project,isNew){
 if(!isNew)state.pendingProjectAction=null;
 state.acceptProgress=false;endBusy();
 const job=state.job,index=state.projects.findIndex(p=>p.id===project.id);
 if(index>=0)state.projects[index]=project;else state.projects.unshift(project);
 const opened=await selectProject(project,isNew);
 if(opened&&state.job===job&&state.project===project)toast(isNew?'Music imported. Pick a style or use the default.':'Project ready. Your music and edits are restored.');
}
window.onNativeEvent=(type,payload)=>{if(diagnostics?.handleNativeEvent(type,payload))return;const data=parse(payload,{});if(type==='analysisJob'){handleBackgroundJob(data);return;}if(type==='deviceCapabilities'){renderDeviceCapabilities(data);return;}if(type==='progress'){if(state.abort)return;if(!state.busy&&!state.acceptProgress)return;if(!state.busy)beginBusy('Bringing your music in','Preparing the audio file.');setProgress(data);}else if(type==='imported'||type==='projectReady'){return openNativeProject(data.project||data,type==='imported');}else if(type==='error'){if(state.abort){toast(data.message||'A device action could not be completed.',true);return;}if(state.pendingProjectAction?.kind==='delete')state.deletingProjectId=null;state.pendingProjectAction=null;state.acceptProgress=false;endBusy();toast(data.message||'The device action could not be completed.',true);}else if(type==='exportRecovery'){state.pendingExport=data.pendingExport??data;state.acceptProgress=false;endBusy();updateButtons();}else if(type==='exported')exported(data);else if(type==='projects')applyBootstrap(data);else if(type==='cancelled'||type==='canceled'){if(state.abort)return;state.acceptProgress=false;endBusy();toast('Canceled. Your saved work is still here.');}};

// All long studio tools share the existing cancel button and project lifecycle.
async function offlineTask(title,detail,operation){
 if(state.busy||state.composing||state.loadingProject||state.saveBlocked||state.auditionLoading)
  throw Error('Finish the current operation first.');
 stopInspection();
 const current=state.project,show=state.show,job=beginBusy(title,detail);
 const controller=new AbortController();state.abort=state.offlineController=controller;
 const active=()=>!controller.signal.aborted&&job===state.job&&current===state.project&&show===state.show;
 try{
  const result=await operation({signal:controller.signal,onProgress:p=>{if(active())setProgress(p);}});
  if(!active())throw new DOMException('The operation was cancelled.','AbortError');
  return result;
 }finally{if(state.offlineController===controller)state.offlineController=null;if(job===state.job)endBusy();}
}

let editQueue=Promise.resolve();
function commitChannelSettings(patch){const copied=clone(patch),projectId=state.project?.id;const apply=()=>{if(projectId!==state.project?.id)throw Error('The project changed before this edit was applied.');return applyChannelSettings(copied);};const task=editQueue.then(apply,apply);editQueue=task.catch(()=>{});return task;}
// Completed evidence can gain acoustic/recurrence sidecars without reopening
// audio or paying for source separation and transcription a second time.
function enrichCompletedMusicalEvidence(music,settings){
 if(!music||Number(music.analysisVersion)<8)return null;
 const timelineApi=window.LightForgeSemanticTimeline,salienceApi=window.LightForgeMusicSalience,vocalApi=window.LightForgeVocalSemantics,recurrenceApi=window.LightForgeRecurrence;
 try{
  if(!timelineApi||!salienceApi)return null;
  const next={...music},timeline=timelineApi.build(next);
  if(timelineApi.validate(timeline)?.valid!==true)return null;
  const salience=salienceApi.build(timeline);if(salienceApi.validate(salience,timeline)?.valid!==true)return null;
  next.semanticTimeline=timeline;next.musicSalience=salience;
  if(settings.vocalSemanticEnrichment===true&&music.engine?.quality!=='quick'){
   if(!vocalApi)return null;const input={duration:next.duration,vocals:next.vocals},sidecar=vocalApi.build(input);
   if(vocalApi.validate(sidecar,input)?.valid!==true)return null;
   next.vocalSemantics=sidecar;next.vocalSemanticLinks=vocalApi.linkTimeline(sidecar,timeline);
  }
  if(settings.recurrenceAnalysis===true){try{
   if(!recurrenceApi)throw Error('Recurrence module unavailable');
   const savedEvidence=music.recurrenceEvidence,savedSidecar=music.recurrenceSidecar;
   const current=recurrenceApi.validateEvidence(savedEvidence,timeline)?.valid===true&&recurrenceApi.validate(savedSidecar,timeline,savedEvidence)?.valid===true;
   let input=next;
   // A 22.05 kHz analysis rounds an odd 44.1 kHz playback frame count up.
   // Reverse only that last-sample alignment and verify the original events,
   // section metadata and energy before carrying its pitch classes forward.
   if(!current&&roundedQuickMix(music)&&Array.isArray(savedEvidence?.chroma)&&
      Array.isArray(music.sections)&&music.sections.at(-1)?.end===music.duration){
    const duration=music.semanticTimeline.duration,sections=music.sections.slice();
    sections[sections.length-1]={...sections[sections.length-1],end:duration};
    const tones={chroma:savedEvidence.chroma,chromaStep:savedEvidence.chromaStep};
    const original={...music,duration,sections,...tones},sourceTimeline=timelineApi.build(original);
    if(recurrenceApi.validate(savedSidecar,sourceTimeline,savedEvidence)?.valid===true&&
       recurrenceApi.evidenceFingerprint(recurrenceApi.captureEvidence(original,sourceTimeline))===savedSidecar.evidenceFingerprint)
     input={...next,...tones};
   }
   const evidence=current?savedEvidence:recurrenceApi.captureEvidence(input,timeline);
   if(recurrenceApi.validateEvidence(evidence,timeline)?.valid!==true)throw Error('Recurrence evidence unavailable');
   const sidecar=current?savedSidecar:recurrenceApi.build(timeline,evidence);if(recurrenceApi.validate(sidecar,timeline,evidence)?.valid!==true)throw Error('Recurrence sidecar unavailable');
   next.recurrenceEvidence=evidence;next.recurrenceSidecar=sidecar;next.recurrenceAnalysis={schemaVersion:1,enabled:true,cacheDomain:'recurrence',engineVersion:recurrenceApi.version,sidecarSchemaVersion:sidecar.schemaVersion,clock:sidecar.clock,duration:sidecar.duration,timelineFingerprint:sidecar.timelineFingerprint,evidenceFingerprint:sidecar.evidenceFingerprint};
  }catch(_){delete next.recurrenceEvidence;delete next.recurrenceSidecar;next.recurrenceAnalysis={schemaVersion:1,requested:true,enabled:false,status:'unavailable',reason:'recurrence-evidence-unavailable'};}}
  return next;
 }catch(_){return null;}
}
async function applyChannelSettings(patch){
 if(state.saveBlocked)throw new Error('Reopen this show before editing it.');
 if(state.busy||state.loadingProject)throw new Error('Wait for the current operation to finish.');
 if(quickOnly){delete patch.analysisQuality;delete patch.instrumentDetail;}
 const next=mergeSettings(clone({...state.settings,...patch}));if(JSON.stringify(next)===JSON.stringify(state.settings))return true;let needsAnalysis=['analysisQuality','bpmOverride','sensitivity'].some(k=>next[k]!==state.settings[k]);
 if(next.analysisQuality!=='quick'&&next.instrumentDetail===true&&state.settings.instrumentDetail!==true&&
    (state.music?.percussionAnalysis?.source!=='accompaniment-transients-v1'||state.music?.leadAnalysis?.source!=='accompaniment-melody-v1'))needsAnalysis=true;
 const expressionChanged=['vocalSemanticEnrichment','recurrenceAnalysis'].some(k=>next[k]===true&&state.settings[k]!==true);
 let enriched=null;if(expressionChanged&&!needsAnalysis&&!state.needAnalysis)enriched=enrichCompletedMusicalEvidence(state.music,next);
 if(expressionChanged&&!enriched)needsAnalysis=true;
 clearTimeout(regenTimer);state.compileAbort?.abort();const ticket=++state.compileId,projectId=state.project?.id;
 if(needsAnalysis||state.needAnalysis||!state.music){snapshot();state.settings=next;if(needsAnalysis)state.needAnalysis=true;state.composing=false;syncControls();scheduleSave();return true;}
 const music=alignedMusic(enriched||state.music),controller=new AbortController();state.compileAbort=controller;state.composing=true;updateButtons();
 try{const result=await ShowCompiler.generate(music,next,()=>{},controller.signal);if(ticket!==state.compileId||projectId!==state.project?.id)throw new DOMException('Edit superseded','AbortError');snapshot();stopInspection();state.settings=next;state.music=music;adoptShow(result,music,next);syncControls();scheduleSave();return true;}
 finally{if(ticket===state.compileId){state.composing=false;state.compileAbort=null;updateButtons();}}
}
function stopInspection(){if(!state.soloPreview)return;state.soloPreview=null;$('noShowOverlay').hidden=!!state.show;text($('previewBadge'),state.music?.engine?.neural?'NEURAL BEATS · LIVE':'LIVE PREVIEW');renderFrame(audio.currentTime||0);document.dispatchEvent(new CustomEvent('lightforge:inspection'));}
function startInspection(output,value,rgb){
 stopInspection();audio.pause();const stepMs=20,travel=output.channels[0]===41?14:output.channels[0]>=37&&output.channels[0]<=40?4:2;
 let offset=0,run=output.kind==='closure'?Math.max(5,travel+1):5,initial=null;
 if(output.kind==='closure'){
  if(value===191||value===127){initial=63;offset=travel+.2;}
  else if(value===63&&output.channels[0]<37){initial=191;offset=2.2;}
  else if(value===255||value===0){initial=63;offset=Math.min(1,travel/2);}
 }
 const duration=offset+run,frameCount=Math.ceil(duration*50)+1,frames=new Uint8Array(frameCount*200);
 const paint=(a,b,v)=>{for(let f=Math.floor(a*50);f<Math.ceil(b*50);f++)for(let i=0;i<output.channels.length;i++)frames[f*200+output.channels[i]-1]=Array.isArray(v)?v[i]:v;};
 if(initial!==null)paint(0,offset,initial);
 const cueValue=output.kind==='rgb'?rgb:value;
 if(output.kind==='light'&&[0,26,51,77].includes(value)){paint(0,1,255);offset=1;}
 paint(offset,duration,cueValue);
 const show={frames,channels:200,channelCount:200,frameCount,stepMs,duration,settings:state.settings,sections:[{start:0,end:duration,label:output.name}]};
 state.soloPreview={show,name:output.name,started:performance.now(),offset,duration};$('noShowOverlay').hidden=true;vehiclePreview.setView(output.camera);renderFrame(audio.currentTime||0);document.dispatchEvent(new CustomEvent('lightforge:inspection'));
}
$('pickAudio').onclick=$('changeAudio').onclick=openAudioPicker;$('browserFile').onchange=e=>{importBrowser(e.target.files[0]);e.target.value='';};$('loadDemo').onclick=async()=>{if(native()){state.acceptProgress=true;bridge('loadDemo');return;}try{const response=await fetch('demo/glass-castle.wav');if(!response.ok)throw new Error('The demo file is unavailable.');await importBrowser(new File([await response.blob()],'Glass Castle — demo excerpt.wav',{type:'audio/wav'}));}catch(e){toast(e.message,true);}};
// Inert blocks normal user input. Also reject queued or scripted edits before
// the individual handlers mutate settings or record an undo snapshot.
function blockUnverifiedEdit(event){
 if(!state.loadingProject&&!state.saveBlocked)return;
 event.preventDefault();event.stopImmediatePropagation();
}
for(const type of ['pointerdown','keydown','click','change','input']){
 document.querySelector('.controls-column').addEventListener(type,blockUnverifiedEdit,true);
}
$('quickAction').onclick=async()=>{
 if(!state.saveBlocked)return currentShowMatches()?exportShow():generate();
 if(state.busy||state.loadingProject||state.backgroundApplying)return;
 // Completed jobs must retry through their native verification and ACK path.
 if(state.backgroundSyncPending&&state.backgroundJob?.projectId===state.project?.id)return pollBackgroundJob();
 const project=state.project,job=state.job;
 if(await selectProject(project)&&state.job===job&&state.project===project)toast('Your saved show is open.');
};
$('quickTune').onclick=()=>document.querySelector('.controls-column').scrollIntoView({behavior:'smooth',block:'start'});$('generate').onclick=generate;$('play').onclick=togglePlay;$('backBeat').onclick=()=>audio.currentTime=Math.max(0,audio.currentTime-10);$('forwardBeat').onclick=()=>audio.currentTime=Math.min(audio.duration||0,audio.currentTime+10);$('mute').onclick=()=>{audio.muted=!audio.muted;$('mute').style.opacity=audio.muted?'.4':'1';$('mute').setAttribute('aria-label',audio.muted?'Unmute audio':'Mute audio');};$('seek').oninput=e=>{stopInspection();audio.currentTime=Number(e.target.value);renderFrame(audio.currentTime);drawWave();};audio.onplay=audio.onpause=audio.onended=()=>{updatePlay();renderFrame(audio.currentTime||0);};audio.onseeked=()=>{renderFrame(audio.currentTime||0);drawWave();};audio.onloadedmetadata=()=>{if(state.project){const duration=Number.isFinite(audio.duration)&&audio.duration>0?audio.duration:state.project.duration;$('seek').max=duration||1;text($('totalTime'),formatTime(duration));}};audio.onerror=()=>{if(!state.auditionLoading&&state.project&&audio.src)toast('This project’s audio could not be opened. Try selecting the song again.',true);};
$('cancelWork').onclick=()=>{diagnostics?.log('info','operation','Cancel requested');if(state.offlineController){state.offlineController.abort();$('cancelWork').disabled=true;text($('progressDetail'),'Cancelling…');return;}if(backgroundActive(state.backgroundJob)){bridge('cancelAnalysis',state.backgroundJob.id);$('cancelWork').disabled=true;text($('progressDetail'),'Cancelling background analysis…');return;}restoreAnalysisFallback();state.acceptProgress=false;state.job++;state.abort?.abort();state.compileAbort?.abort();state.compileId++;state.composing=false;clearTimeout(regenTimer);if(native())bridge('cancelWork');endBusy();updateButtons();toast('Canceled. Your saved work is still here.');};$('previewMode').onclick=()=>{state.previewMode=1-state.previewMode;document.querySelector('.preview-card').classList.toggle('expanded',!!state.previewMode);$('previewMode').setAttribute('aria-pressed',String(!!state.previewMode));text($('previewMode'),state.previewMode?'Reduce ↙':'Expand ↗');renderFrame(audio.currentTime);};document.querySelectorAll('[data-camera]').forEach(el=>el.onclick=()=>{vehiclePreview.setView(el.dataset.camera);renderFrame(audio.currentTime||0);});
document.querySelectorAll('[data-navigate]').forEach(el=>el.onclick=()=>nav(el.dataset.navigate));document.querySelector('.wordmark').onclick=e=>{e.preventDefault();nav('studio');};document.querySelectorAll('[data-style]').forEach(el=>el.onclick=()=>{if(state.settings.style===el.dataset.style)return;snapshot();state.settings.style=el.dataset.style;settingsChanged();});document.querySelectorAll('[data-dance]').forEach(el=>el.onclick=()=>{if(state.settings.dance===el.dataset.dance)return;snapshot();state.settings.dance=el.dataset.dance;settingsChanged();});
for(const id of ['intensity','sensitivity']){$(id).addEventListener('pointerdown',snapshot);$(id).addEventListener('keydown',e=>{if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key))snapshot();});$(id).oninput=()=>{state.settings[id]=Number($(id).value);settingsChanged(id==='sensitivity');};}
for(const id of ['stepMs','beatDivision','palette','bpmOverride','offsetMs'])$(id).onchange=()=>{snapshot();const val=$(id).value;state.settings[id]=['stepMs','bpmOverride','offsetMs'].includes(id)?(val===''?null:Number(val)):val;if(id==='bpmOverride'&&state.settings[id]!==null)state.settings[id]=Math.max(40,Math.min(240,state.settings[id]));if(id==='offsetMs')state.settings[id]=Math.max(-2000,Math.min(2000,state.settings[id]||0));settingsChanged(id==='bpmOverride');};
document.querySelectorAll('[data-feature]').forEach(el=>el.onchange=()=>{snapshot();state.settings.enabled[el.dataset.feature]=el.checked;settingsChanged();});$('optionalFog').onchange=()=>{snapshot();state.settings.optionalFog=$('optionalFog').checked;settingsChanged();};$('undo').onclick=()=>undo().catch(e=>toast(e.message,true));if($('redo'))$('redo').onclick=()=>redo().catch(e=>toast(e.message,true));$('resetSettings').onclick=resetStudio;
$('sectionEnergy').oninput=()=>{text($('sectionEnergyValue'),Math.round($('sectionEnergy').value*100)+'%');updateRangeFill($('sectionEnergy'));};$('applySection').onclick=async()=>{if(state.editing===null)return;snapshot();const override={...state.settings.sectionOverrides[state.editing],intensity:Number($('sectionEnergy').value)};delete override.style;if($('sectionStyle').value)override.style=$('sectionStyle').value;state.settings.sectionOverrides[state.editing]=override;await regenerate();toast('Section updated. Play it back to hear the change in context.');};$('closeSection').onclick=()=>{$('sectionEditor').hidden=true;document.querySelectorAll('.section-item').forEach(b=>b.classList.remove('selecting'));};$('resetSections').onclick=()=>{if(!Object.keys(state.settings.sectionOverrides).length)return;snapshot();state.settings.sectionOverrides={};regenerate();$('sectionEditor').hidden=true;toast('Section overrides cleared.');};
$('export').onclick=exportShow;$('shareExport').onclick=()=>bridge('shareExport',String(state.exportId||''));$('exportDone').onclick=()=>$('exportSuccess').hidden=true;$('officialGuide').onclick=()=>{const url='https://github.com/teslamotors/light-show';if(native())bridge('openExternal',url);else window.open(url,'_blank','noopener');};
function deferActiveCompletedRestoreForPause(){
 const lease=state.completedRestore;
 if(!lease||lease.failed||lease.terminal)return false;
 lease.deferredForPause=true;state.backgroundSyncPending=true;state.backgroundSeen=null;
 try{completedRestoreFailed(lease,'foreground-paused',{retainPreviewDeferral:true});}
 catch(error){diagnostics?.log('warn','background','Completed restore pause retirement could not reach native: '+(error.message||error));}
 state.compileAbort?.abort();return true;
}
function updatePreviewLifecycle(){
 const paused=nativePreviewPaused||pagePreviewPaused||document.hidden,changed=paused!==previewPaused;previewPaused=paused;
 // Retire an unproven restore before its private proof frames are suspended.
 // Terminal leases are already proven and retain their exact ACK retry path.
 if(paused&&changed)deferActiveCompletedRestoreForPause();
 // Native focus loss can precede document.hidden. Suspend the renderer before
 // stopping inspection/audio, since their handlers can request another frame.
 vehiclePreview.setPaused?.(paused);
 if(paused){cancelAnimationFrame(frameRequest);frameRequest=0;lastDraw=0;if(changed){stopInspection();audio.pause();clearTimeout(saveTimer);saveProject();}}
 else{if(!frameRequest)frameRequest=requestAnimationFrame(tick);if(changed){lastDraw=0;resizeCanvases();pollBackgroundJob();}}
}
window.pausePreview=()=>{nativePreviewPaused=true;updatePreviewLifecycle();};
window.resumePreview=()=>{nativePreviewPaused=false;updatePreviewLifecycle();};
window.addEventListener('resize',resizeCanvases);document.addEventListener('visibilitychange',()=>{updatePreviewLifecycle();if(!document.hidden){pollBackgroundJob();if(backgroundSupported())renderDeviceCapabilities(parse(bridge('getDeviceCapabilities'),null));}});window.addEventListener('pagehide',()=>{pagePreviewPaused=true;updatePreviewLifecycle();});window.addEventListener('pageshow',()=>{pagePreviewPaused=false;updatePreviewLifecycle();});
async function resumePendingExport(){if(state.busy)return;state.acceptProgress=true;beginBusy('Saving your prepared show','Choose where to save your recovered ZIP.');bridge('resumePendingExport');}
async function restorePreviousProject(id=state.project?.id){if(!native()||state.busy)return;state.acceptProgress=true;beginBusy('Restoring the previous save','Recovering your last saved arrangement.');bridge('restorePreviousProject',id);}
async function discardPendingExport(){bridge('discardPendingExport');state.pendingExport=null;updateButtons();}
$('restoreBackup').hidden=!native();readBootstrap();updatePlay();updatePreviewLifecycle();window.LightForgeApp={state,offlineTask,currentShowMatches,setAudition,refreshAuditionAvailability,selectProject,generate,regenerate,nav,exportShow,zipStored,renderFrame,drawWave,readBootstrap,vehiclePreview,commitChannelSettings,startInspection,stopInspection,toast,captureSnapshot,restoreSnapshot,undo,redo,editSection,saveProject,projectJson,renderProjects,resumePendingExport,discardPendingExport,restorePreviousProject};

if($('backgroundContinue'))$('backgroundContinue').onclick=()=>bridge('continueInBackground');
if($('backgroundNotifications'))$('backgroundNotifications').onclick=()=>bridge('openBackgroundSettings','notifications');
if($('backgroundBattery'))$('backgroundBattery').onclick=()=>bridge('openBackgroundSettings','power');
if($('backgroundPower'))$('backgroundPower').onclick=()=>bridge('openBackgroundSettings','power');
if(!quickOnly&&$('backgroundRetry'))$('backgroundRetry').onclick=async()=>{const job=state.backgroundJob;const project=state.projects.find(p=>p.id===job?.projectId);if(project&&await selectProject(project,false))await generate();};
if($('backgroundDismiss'))$('backgroundDismiss').onclick=()=>{$('backgroundRecovery').hidden=true;};
if(backgroundSupported())setInterval(pollBackgroundJob,2000);

})();

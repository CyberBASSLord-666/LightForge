/* The recording is held by a single object URL only while this project is open. */
(()=>{
 'use strict';
 const app=window.LightForgeApp,C=window.VehicleCalibration;
 if(!app||!C)return;
 const {state}=app,$=id=>document.getElementById(id);
 const video=$('calVideo'),selector=$('calOutput'),storage='LightForge.vehicleTiming.v1';
 const normalize=ShowEngine.getCapabilities().normalizePerceptualCalibration;
 const plan=()=>C.plan(selector.value);
 const status=msg=>{$('calStatus').textContent=msg;};
 const blocked=()=>state.busy||state.loadingProject||state.composing||state.auditionLoading||state.saveBlocked||!app.currentShowMatches();
 let clip=null,url='',pending=null,saved=null,project,displayed,x=.5,y=.5;
 try{const item=JSON.parse(localStorage.getItem(storage));if(item?.enabled)saved=normalize(item);}catch{}
 for(const output of C.outputs)selector.add(new Option(output.name,output.id));
 function discard(){pending=null;$('calReview').hidden=true;}
 function release(){
  discard();video.pause();video.removeAttribute('src');video.load();
  if(url)URL.revokeObjectURL(url);
  clip=null;url='';$('calClip').value='';$('calFirst').value='';
  $('calViewer').hidden=$('calForget').hidden=$('calManual').hidden=true;status('');
 }
 function explain(){
  const test=plan();
  $('calDirections').textContent=test.duration+' s · '+test.output.name+' only. '+
   (test.spec?(test.spec.home?'Start unfolded. Folds and unfolds once.':'Start closed. Opens and closes once.')+
   ' Disconnect charging equipment and check the full path before playback.':
   'Three flashes'+(test.output.mode==='ramp'?' and a fade.':'.')+' Avoid looking directly into the beam.');
 }
 function refresh(){
  if(project!==state.project?.id){project=state.project?.id;release();displayed=null;}
  const busy=blocked();
  for(const el of $('vehicleLab').querySelectorAll('button,select,input'))el.disabled=busy;
  $('calMeasure').disabled=busy||!clip||video.readyState<1;
  const active=state.settings.vehicleTimingCalibration;
  if(active!==displayed){
   displayed=active;
   $('calProfile').hidden=!active?.enabled;
   const list=$('calEntries');list.replaceChildren();
   for(const [id,e] of Object.entries(active?.outputs||{})){
    const o=C.outputs.find(o=>o.id===id);
    const li=document.createElement('li');
    li.textContent=(o?.name||id)+' · '+(o?.kind==='closure'?'open / close ':'on / off ')+
     (e.activationLatencyMs??'—')+' / '+(e.deactivationLatencyMs??'—')+' ms'+
     (e.openTravelMs?' · planned travel '+e.openTravelMs+' / '+e.closeTravelMs+' ms':'');
    list.append(li);
   }
  }
  $('calSaved').hidden=!saved;
  if(saved){
   const count=Object.keys(saved.outputs).length;
   $('calSavedNote').textContent='Saved here · '+count+(count===1?' output':' outputs')+'. Loading replaces timing in this show.';
  }
 }
 function act(id,fn){
  $(id).onclick=async()=>{
   if(blocked())return;
   try{await fn();}
   catch(e){status(e.name==='AbortError'?'Cancelled.':e.message);}
   finally{refresh();}
  };
 }
 function roi(){
  const w=+$('calSize').value/100,h=w;
  const left=Math.min(1-w,Math.max(0,x-w/2)),top=Math.min(1-h,Math.max(0,y-h/2));
  Object.assign($('calTarget').style,{left:left*100+'%',top:top*100+'%',width:w*100+'%',height:h*100+'%'});
  return [left*video.videoWidth,top*video.videoHeight,w*video.videoWidth,h*video.videoHeight];
 }
 function move(nx,ny){
  if(blocked())return;
  x=Math.min(1,Math.max(0,nx));y=Math.min(1,Math.max(0,ny));
  roi();discard();status('');
 }
 video.addEventListener('pointerdown',e=>{
  const b=video.getBoundingClientRect();
  if(e.clientY<b.bottom-44)move((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height);
 });
 for(const btn of $('calNudge').querySelectorAll('button'))btn.onclick=()=>move(x+.025*(+btn.dataset.x||0),y+.025*(+btn.dataset.y||0));
 $('calSize').oninput=()=>move(x,y);
 $('calFirst').oninput=()=>discard();
 selector.onchange=()=>{discard();status('');explain();};
 act('calDownload',async()=>{
  const test=plan();
  const result=await app.offlineTask('Preparing test show',test.output.name,opts=>LightForgeMovie.saveCalibration(app.zipStored(C.files(test.id)),opts));
  status(result.name+' · '+test.output.name+' · '+test.duration+' seconds');
 });
 act('calForget',release);
 $('calClip').onchange=()=>{
  const file=$('calClip').files[0];if(!file)return;
  release();
  if(file.size>128*1024*1024||!file.size){status('Choose a recording up to 128 MB.');return;}
  clip=file;url=URL.createObjectURL(file);video.src=url;x=y=.5;
  status('Reading your recording…');
 };
 video.onloadedmetadata=()=>{
  if(!clip||video.currentSrc!==url)return;
  if(!video.videoWidth||!Number.isFinite(video.duration)||video.duration>60||video.duration<5){
   release();status('Choose a complete video up to 60 seconds long.');return;
  }
  $('calViewer').hidden=$('calForget').hidden=false;
  status('');roi();refresh();
 };
 video.onerror=()=>{if(clip&&video.currentSrc===url){release();status('This video format could not be read. Try a local MP4 or WebM clip.');}};
 async function synchronize(test,signal){
  if(!$('calManual').hidden){
   const first=$('calFirst').valueAsNumber;
   if(!Number.isFinite(first)||first<0)throw Error('Enter the time of the first beep in the video.');
   return first-test.tones[0][0];
  }
  let context,audio;
  try{
   context=new OfflineAudioContext(1,1,16000);
   const bytes=await clip.arrayBuffer();signal.throwIfAborted();
   audio=await context.decodeAudioData(bytes);
  }catch(e){
   signal.throwIfAborted();$('calManual').hidden=false;
   throw Error('This codec hides the audio track. Enter the exact start of the first beep or choose a clip with readable sound.');
  }
  signal.throwIfAborted();
  return C.locate(audio.getChannelData(0),audio.sampleRate,test);
 }
 function seek(time,signal){
  signal.throwIfAborted();
  if(video.readyState>=2&&!video.seeking&&Math.abs(video.currentTime-time)<.0001)return;
  return new Promise((resolve,reject)=>{
   const fail=()=>done(signal.reason||Error('A frame could not be read. Keep the app open and try a shorter clip.'));
   const timer=setTimeout(fail,7000);
   const ok=()=>{if(!video.seeking&&video.readyState>=2&&Math.abs(video.currentTime-time)<.012)done();};
   function done(error){
    clearTimeout(timer);video.removeEventListener('seeked',ok);video.removeEventListener('error',fail);
    signal.removeEventListener('abort',fail);error?reject(error):resolve();
   }
   video.addEventListener('seeked',ok);video.addEventListener('error',fail);
   signal.addEventListener('abort',fail,{once:true});video.currentTime=time;
  });
 }
 async function analyze(test,{signal,onProgress}){
  const offset=await synchronize(test,signal);
  if(offset<-.4||offset+test.duration-.08>video.duration)throw Error('The clip ends too early or the first tone time is incorrect.');
  const canvas=document.createElement('canvas');canvas.width=canvas.height=20;
  const ctx=canvas.getContext('2d',{willReadFrequently:true}),box=roi(),rows=[];
  const hz=test.spec?25:50,start=test.spec?2.2:2.6,end=test.duration-.1;
  for(let i=0;i<=Math.round((end-start)*hz);i++){
   const t=start+i/hz;
   await seek(t+offset,signal);
   ctx.drawImage(video,...box,0,0,20,20);
   const rgba=ctx.getImageData(0,0,20,20).data,pixels=new Uint8Array(400);
   let sum=0;
   for(let j=0;j<400;j++){
    // Include saturated red and amber lamps even when the green channel is dark.
    const p=j*4;sum+=pixels[j]=(rgba[p]*.35+rgba[p+1]*.5+rgba[p+2]*.15);
   }
   rows.push(test.spec?{t,pixels}:{t,v:sum/400});
   if(i%8===0)onProgress({stage:'Measuring',progress:(t-start)/(end-start),detail:'Checking '+test.output.name+' at '+t.toFixed(1)+' seconds…'});
  }
  return C.measure(test,rows);
 }
 act('calMeasure',async()=>{
  discard();status('');video.pause();
  const test=plan(),time=video.currentTime;
  try{
   const result=await app.offlineTask('Measuring timing','Locating the three tones…',opts=>analyze(test,opts));
   if(!Object.values(result.entry).some(v=>v>0)){status('Response is within recording precision. No correction is needed.');return;}
   pending={id:test.id,entry:result.entry};
   $('calReading').textContent=test.output.name+' · '+result.summary+' · sampled every '+(test.spec?40:20)+' ms.'+
    (test.spec?' Travel limits can only increase.':' Only the on delay advances eligible automatic lamps. Fade lengths stay fixed.');
   $('calReview').hidden=false;
  }finally{if(clip)video.currentTime=time;}
 });
 async function apply(profile){
  const enable=profile.enabled&&C.outputs.some(o=>o.kind==='light'&&profile.outputs[o.id]?.activationLatencyMs>0);
  await app.commitChannelSettings({vehicleTimingCalibration:normalize(profile),applyLampTiming:enable});
  discard();
  const stats=state.show?.choreography?.lighting?.lampTiming;
  status(!profile.enabled?'Timing reset for this show.':enable&&stats?
   'Applied · '+stats.advancedCues+' automatic cues advanced. Manual edits stay in place.':'Timing applied. Undo restores the previous show.');
 }
 act('calApply',async()=>{
  if(!pending)return;
  await apply({version:1,enabled:true,calibrationId:'optical-'+Date.now(),
   outputs:{...state.settings.vehicleTimingCalibration?.outputs,[pending.id]:pending.entry}});
 });
 act('calReset',()=>apply({version:1,enabled:false,outputs:{}}));
 act('calRemember',()=>{
  const item=normalize(state.settings.vehicleTimingCalibration);
  localStorage.setItem(storage,JSON.stringify(item));saved=item;status('Timing saved. Use it in other projects with this vehicle.');
 });
 act('calLoad',()=>apply(saved));
 act('calDelete',()=>{localStorage.removeItem(storage);saved=null;status('Saved copy removed. Timing in existing shows is unchanged.');});
 document.addEventListener('lightforge:changed',refresh);
 window.addEventListener('pagehide',release);explain();refresh();
})();

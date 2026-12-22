/* Tools for an existing project. The compiler is the only writer of show frames. */
(() => {
 'use strict';
 const app=window.LightForgeApp;
 const quickOnly=globalThis.LightForgeQuickOnly===true;
 if(!app)return;
 const {state}=app,$=id=>document.getElementById(id);
 const locked=()=>state.busy||state.composing||state.loadingProject||state.saveBlocked||state.auditionLoading;
 const ready=()=>!locked()&&app.currentShowMatches()&&state.compiled&&state.show?.validation?.valid;
 const action=(id,callback)=>{
  $(id).onclick=async()=>{
   try{await callback();}
   catch(error){if(error?.name!=='AbortError')app.toast(error?.message||'The operation could not finish.',true);}
   finally{refresh();}
  };
 };
 function compare(){
  $('variationCompare').scrollIntoView({behavior:'instant',block:'nearest'});
  $('variationA').focus({preventScroll:true});
 }
 let lastReport;
 function renderReport(report){
  if(report===lastReport)return;
  lastReport=report;
  $('bestDetails').hidden=$('bestReason').hidden=!report?.candidates?.length;
  $('bestScores').replaceChildren();
  if($('bestDetails').hidden){$('bestReason').textContent='';return;}
  $('bestReason').textContent=report.reason;
  for(const [i,take] of report.candidates.entries()){
   const row=document.createElement('li');
   const text=take.eligible?take.score.toFixed(2)+' / 100':take.reason;
   const beamScore=take.metrics?.mainBeams;
   const beams=Number.isFinite(beamScore)?' · '+Math.round(beamScore)+'% of planned headlight hits':'';
   row.textContent=take.name+' · '+text+beams;
   if(take.eligible&&take.metrics){
    const {alignment,spacing,phrasing}=take.metrics;
    const details=[];
    if(Number.isFinite(alignment))details.push(Math.round(alignment)+'% of strong attacks within one frame');
    if(Number.isFinite(spacing))details.push('Flash spacing '+Math.round(spacing)+'/100');
    if(Number.isFinite(phrasing))details.push('Returning motifs '+Math.round(phrasing)+'/100');
    if(details.length){
     const note=document.createElement('small');
     note.textContent=details.join(' · ');
     row.append(document.createElement('br'),note);
    }
   }
   if(report.winner===i)row.className='lf-winner';
   $('bestScores').append(row);
  }
 }
 action('bestTake',async()=>{
  if(!ready())return;
  const before=app.captureSnapshot();
  const result=await app.offlineTask('Choosing a take','Checking your saved timing and edits.',
   ({onProgress,signal})=>ShowCompiler.select(before.music,before.settings,before.compiled.sha256,onProgress,signal));
  const report=result.show.choreography.takeSelection;
  if(!report.changed){
   // Keep the exact current snapshot when no alternative wins.
   if(state.compiled===before.compiled){evaluated={compiled:before.compiled,report};renderReport(report);}
   return;
  }
  if(await StudioTools.comparePrepared(before,result,result.settings)){
   compare();app.toast('Compare A and B at the same moment. Undo restores the previous take.');
  }
 });
 const takeButtons=['takeOne','takeTwo','takeThree'];
 async function changeSection(variation){
  const section=state.show?.sections[state.editing];
  if(!ready()||!section)return;
  const previous=app.captureSnapshot(),source=state.show,intent=$('takeIntent').value;
  const next=variation===null?SectionTakes.clear(previous.settings,section):
   SectionTakes.settingsFor(previous.settings,section,intent,variation);
  const result=await app.offlineTask('Rehearsing '+section.label,'Checking that every other section stays the same.',
   ({onProgress,signal})=>ShowCompiler.generate(previous.music,next,onProgress,signal));
  const take=result.show.sections[section.index]?.take;
  if(variation!==null&&take?.changedFrames===0)throw Error(take.reason||'No free lamps for this pattern. Try another take.');
  if(variation!==null||result.compiled.sha256!==previous.compiled.sha256)SectionTakes.assertIsolated(source,result.show,section);
  if(await StudioTools.comparePrepared(previous,result,next)){
   const looped=StudioTools.loopPassage(section.start,section.end);
   if(looped)$('playbackOptions').open=true;
   compare();
   app.toast(looped?'Press Play to compare this section on a loop.':'Section updated. Compare A and B.');
  }
 }
 takeButtons.forEach((id,i)=>action(id,()=>changeSection(i)));
 action('clearTake',()=>changeSection(null));
 let selected=null;
 function sectionState(){
  const section=state.show?.sections?.[state.editing],edit=state.settings.sectionOverrides?.[state.editing];
  const fixed=Number.isFinite(edit?.seed);
  const key=state.selection+'-'+state.editing;
  if(key!==selected){selected=key;$('takeIntent').value=edit?.take?.intent||'variation';}
  $('sectionTakes').hidden=!section;
  $('clearTake').hidden=!edit?.take;
  $('clearTake').disabled=fixed||!ready();
  if(quickOnly){
   for(const option of $('takeIntent').options){
    if(option.value!=='vocals'&&option.value!=='bass')continue;
    const available=section&&state.show.lightEvents?.some(e=>e.sectionIndex===section.index&&e.role===option.value&&!e.manual);
    option.hidden=option.disabled=!available;
    if(!available&&option.selected)$('takeIntent').value='variation';
   }
  }
  $('takeIntent').disabled=fixed||!ready();
  takeButtons.forEach((id,i)=>{
   const on=!!section&&edit?.take?.start===section.start&&edit.take.end===section.end&&edit.take.intent===$('takeIntent').value&&edit.take.variation===i;
   $(id).setAttribute('aria-pressed',String(on));$(id).disabled=fixed||!ready()||on;
  });
  $('sectionTakeNote').textContent=fixed?'Unlock the motif below to try another pattern.':
   'Try a take, then compare it on a loop. The rest of the song stays unchanged.';
 }
 $('takeIntent').onchange=sectionState;
 $('sectionList').addEventListener('click',()=>queueMicrotask(sectionState));
 let wrapBusy=false,wrapFile=null;
 async function wrap(file){
  if(wrapBusy||starting||locked())return;
  wrapBusy=true;refresh();
  try{
   const size=await app.vehiclePreview.setWrap(file);
   wrapFile=size?file:null;
   $('wrapNote').textContent=size?'Wrap applied · '+size.width+' × '+size.height+' · Temporary preview':'Wrap cleared. Use a 2∶1 image to try another design.';
  }catch(error){app.toast(error.message,true);}
  finally{wrapBusy=false;$('wrapFile').value='';refresh();}
 }
 $('wrapFile').onchange=()=>{const file=$('wrapFile').files?.[0];if(file)wrap(file);};
 action('clearWrap',()=>wrap(null));
 const film=window.AndroidFilm?.enabled?.()?window.AndroidFilm:null;
 const useLoop=()=>$('movieClip').value==='loop';
 function movieOptions(){
  const config={height:Number($('movieHeight').value),fps:Number($('movieFPS').value),
   profile:$('movieProfile').value,view:$('movieView').value==='director'?'director':app.vehiclePreview.view};
  if(useLoop()){
   const loop=window.StudioTools?.getLoop?.();
   if(!Number.isFinite(loop?.a)||!Number.isFinite(loop.b)||loop.a<0||loop.b-loop.a<.1-1e-9)return null;
   return {...config,clipSeconds:0,startSeconds:loop.a,endSeconds:loop.b};
  }
  const clipSeconds=Number($('movieClip').value),playhead=$('audio').currentTime;
  return {...config,clipSeconds,startSeconds:clipSeconds&&Number.isFinite(playhead)?Math.max(0,playhead):0};
 }
 function movieTime(seconds){
  const tenths=Math.round(seconds*10);
  return Math.floor(tenths/600)+':'+String(Math.floor(tenths/10)%60).padStart(2,'0')+'.'+tenths%10;
 }
 const rangeText=format=>movieTime(format.startSeconds)+' – '+movieTime(format.startSeconds+format.duration);
 const loopButtons=['beamLoop0','beamLoop1','beamLoop2'];
 function highlightAt(index){
  if(!ready()||!state.settings.mainBeamAccents)return;
  const frame=state.show.choreography?.lighting?.mainBeams?.highlights?.[index];
  const duration=state.music?.duration||state.project?.duration;
  if(!Number.isInteger(frame)||frame<0||!(duration>=.1))return;
  const time=frame*state.show.stepMs/1000;
  if(!(time>=0&&time<duration))return;
  const start=Math.max(0,Math.min(time-2,duration-10));
  return {time,start,end:Math.min(duration,start+10)};
 }
 loopButtons.forEach((id,index)=>action(id,()=>{
  const hit=highlightAt(index);
  if(!hit||!StudioTools.loopPassage(hit.start,hit.end))return;
  $('playbackOptions').open=true;
  if($('audio').paused)$('play').click();
  $('previewBadge').closest('.preview-card')?.scrollIntoView({block:'start'});
 }));
 const sizeText=bytes=>bytes>=1e9?(Math.ceil(bytes/1e7)/100).toFixed(2)+' GB':Math.ceil(bytes/1e6)+' MB';
 $('movieMode').textContent=film?'Saves to Downloads → LightForge. You can switch apps once the export starts.':
  'Keep LightForge open and visible until the video is saved.';
 if(film)$('saveMovie').textContent='Render in background';
 function updateRange(options){
  const samples=Math.round((state.project?.duration||state.show?.duration||0)*44100);
  let format;
  if(options)try{format=LightForgeMovie.formatFor(options,samples);}catch{}
  if(!format){
   $('movieRange').textContent='';
   $('movieClipHelp').textContent=useLoop()?'Set A and B in Audio layers and looping, or choose a time under Loop a highlight.':'Choose a finished show first.';
   return null;
  }
  // The encoder clamps near the end of the song. Show the actual interval
  // without rounding the start that will be passed to the render service.
  const range=rangeText(format);
  if($('movieRange').textContent!==range)$('movieRange').textContent=range;
  const hint=format.loop?'Exports one pass from A to B, wherever playback is now.':
   !options.clipSeconds?'Try a short clip before rendering the full show.':
   samples<=options.clipSeconds*44100?'The entire song fits in this clip.':
   format.startSeconds+1/44100<options.startSeconds?'The clip starts earlier so it ends with the song.':
   'Starts at the current playback position. Move the playback slider to choose another point.';
  if($('movieClipHelp').textContent!==hint)$('movieClipHelp').textContent=hint;
  return format;
 }
 function movieNote(){
  const format=updateRange(movieOptions());
  if(!format){
   $('movieStorage').textContent=$('movieSpace').textContent='—';
   $('movieWork').textContent='';return;
  }
  const {height,fps,estimatedBytes,bitrate}=format;
  $('movieStorage').textContent=sizeText(estimatedBytes);
  // Allow for the temporary file plus the verified copy, as in MovieFile.
  $('movieSpace').textContent=sizeText(2*estimatedBytes+16*1024*1024);
  const pixels=(height===2160?4:1)*fps/30;
  $('movieWork').textContent=bitrate/1e6+' Mbps · '+(pixels===1?'Fewest pixels to render.':
   pixels+'× the pixels of 1080p at 30 fps. Allow more time.');
 }
 let movieProject,movieProjectId,retryPlan,starting=false,job=null,pollTimer,cancelling,ignoredId;
 const active=()=>['preparing','rendering','saving'].includes(job?.stage);
 function followPlayhead(){
  if(!starting&&!active()&&$('movieTools').open&&!useLoop()&&$('movieClip').value!=='0')updateRange(movieOptions());
 }
 document.addEventListener('lightforge:loop',()=>{if(useLoop()&&!starting&&!active()){movieNote();movieControls();}});
 for(const event of ['timeupdate','seeked','pause'])$('audio').addEventListener(event,followPlayhead);
 $('seek').addEventListener('input',followPlayhead);
 for(const id of ['movieHeight','movieFPS','movieProfile','movieClip','movieView'])$(id).onchange=()=>{
  retryPlan=null;$('retryMovieHere').textContent='Render with app open';movieNote();movieControls();
 };
 function retryOptions(){
  if(!retryPlan||retryPlan.projectId!==state.project?.id||retryPlan.sha!==state.compiled?.sha256)return;
  // A custom pose belongs to the live preview. Preserve the requested
  // interval even if the user chose another camera after the failed job.
  const options=retryPlan.options;
  return options.view==='custom'?{...options,view:app.vehiclePreview.view}:options;
 }
 function movieResult(stage='',text=''){
  $('movieResult').textContent=text;$('movieResult').dataset.stage=stage;
  $('movieBadge').textContent=({done:'Saved',failed:'Check export',cancelled:'Cancelled'})[stage]||'';
  $('retryMovieHere').hidden=!(film&&stage==='failed');
  if(!$('retryMovieHere').hidden){
   const prior=retryOptions();
   $('retryMovieHere').textContent=!prior?'Render with app open':
    (prior.clipSeconds||prior.endSeconds)?'Retry '+retryPlan.range+' with app open':'Retry with app open';
  }
 }
 function showOutcome(){
  if(!job?.id||job.projectId!==state.project?.id||active())return;
  if(job.stage==='done')movieResult('done','Saved to Downloads → LightForge · '+job.name+' · '+sizeText(job.bytes));
  else if(job.stage==='cancelled')movieResult('cancelled','Video export cancelled.');
  else movieResult('failed',job.detail||'Video export stopped. Please try again.');
 }
 function movieControls(){
  const running=active();
  $('movieSetup').hidden=running;
  $('movieClip').disabled=$('movieProfile').disabled=$('movieHeight').disabled=$('movieFPS').disabled=$('movieView').disabled=starting;
  $('wrapFile').disabled=$('clearWrap').disabled=wrapBusy||starting||locked();
  $('saveMovie').disabled=$('retryMovieHere').disabled=running||starting||wrapBusy||!ready();
  if(useLoop()&&!$('movieRange').textContent){
   $('saveMovie').disabled=true;
   if(!retryOptions())$('retryMovieHere').disabled=true;
  }
  $('movieActivity').hidden=!running;
  if(!running)return;
  // Keep one cancel control accessible even after switching to another show.
  const inline=state.view==='studio'&&$('movieTools').open&&!$('results').hidden;
  const dock=$(inline?'movieDock':'movieShelf');
  if($('movieActivity').parentElement!==dock)dock.append($('movieActivity'));
  const fraction=Math.max(0,Math.min(1,Number(job.progress)||0));
  const percent=Math.min(99,Math.floor(fraction*100))+'%';
  const elapsed=Math.max(0,Math.floor((Date.now()-job.startedAt)/1000)||0);
  const time=Math.floor(elapsed/60)+':'+String(elapsed%60).padStart(2,'0');
  const eta=elapsed>=10&&fraction>=.01&&job.stage==='rendering'?Math.ceil(elapsed*(1-fraction)/fraction/60):0;
  const stopping=job.id===cancelling;
  $('movieBadge').textContent=percent;
  $('movieStage').textContent=stopping?'Cancelling video…':({preparing:'Preparing video',rendering:'Rendering video',saving:'Saving video'})[job.stage]+' · '+percent;
  $('movieProgress').value=fraction;
  $('movieClock').textContent=time+' elapsed'+(eta?' · about '+eta+' min left':'');
  $('movieDetail').textContent=job.detail||'Working in the background. You can switch apps.';
  $('cancelMovie').disabled=stopping;
 }
 function pollMovie(){
  clearTimeout(pollTimer);
  if(!film||document.hidden)return;
  try{
   const result=JSON.parse(film.status());
   if(result.id&&result.id!==ignoredId){
    const wasRunning=active();job=result;
    if(!active()){
     movieResult();showOutcome();movieNote();
     if(wasRunning)app.toast(job.stage==='done'?'Video saved to Downloads → LightForge.':job.detail||'Video export stopped.',job.stage==='failed');
    }
   }
  }catch{if(active())job.detail='Checking the background export…';}
  movieControls();
  if(active())pollTimer=setTimeout(pollMovie,1000);
 }
 document.addEventListener('visibilitychange',pollMovie);
 $('movieTools').addEventListener('toggle',()=>{if(!starting&&!active())movieNote();movieControls();});
 action('cancelMovie',()=>{
  if(!active()||cancelling===job.id)return;
  film.cancel(job.id);cancelling=job.id;pollMovie();
 });
 async function startMovie(options){
  const {project,show,compiled,selection}=state,preview=app.vehiclePreview,file=wrapFile;
  const current=()=>project===state.project&&show===state.show&&compiled===state.compiled&&selection===state.selection&&ready();
  Object.assign(options,{stage:preview.stage,paint:preview.paint??null,zoom:preview.zoom||1});
  if(options.view==='custom')options.camera={position:preview.camera.position.toArray(),
   target:preview.controls.target.toArray(),cutaway:!!preview._cutaway,zoom:preview.camera.zoom||1};
  movieResult('preparing','Saving your show for export…');
  if(!await app.saveProject())throw Error('Save your project before rendering the video.');
  let wrapId;
  try{
   if(file){
    const token=film.beginWrap(file.size);
    if(!token||token.startsWith('!'))throw Error(token?.slice(1)||'Could not prepare your wrap.');
    options.wrapId=wrapId=token;
    const chunk=192*1024;
    for(let i=0;i<file.size;i+=chunk){
     const bytes=new Uint8Array(await file.slice(i,i+chunk).arrayBuffer());
     if(!current()||!film.appendWrap(wrapId,LightForgeMovie.base64(bytes)))throw Error('Could not copy your wrap. Please try again.');
    }
   }
   if(!current()||document.hidden)throw Error('Return to your show to start the export.');
   const id=film.start(project.id,compiled.sha256,JSON.stringify(options));
   if(!id||id.startsWith('!'))throw Error(id?.slice(1)||'Could not start the background export.');
   wrapId=null;cancelling=ignoredId=null;
   job={id,projectId:project.id,stage:'preparing',startedAt:Date.now()};
   movieResult();pollMovie();
  }finally{if(wrapId)film.abandonWrap(wrapId);}
 }
 async function renderMovie(background,retry=false){
  if(!ready()||wrapBusy||starting||active())return;
  if(job?.id)ignoredId=job.id;
  job=null;starting=true;movieResult();movieControls();
  try{
   const options=(retry&&retryOptions())||movieOptions();
   const format=updateRange(options);
   if(!format)throw Error($('movieClipHelp').textContent);
   if(background){
    retryPlan={options,range:rangeText(format),projectId:state.project.id,sha:state.compiled.sha256};
    return await startMovie({...options});
   }
   const result=await app.offlineTask('Rendering video','Checking video and audio support.',task=>LightForgeMovie.exportMovie({
    ...task,...options,preview:app.vehiclePreview,show:state.show,project:state.project
   }));
   movieResult('done',result.name+' · '+result.width+' × '+result.height+' · '+sizeText(result.bytes));
  }catch(error){
   if(error.name==='AbortError')movieResult('cancelled','Video export cancelled.');
   else movieResult('failed',error.message);
  }finally{starting=false;if(!active())movieNote();}
 }
 action('saveMovie',()=>renderMovie(!!film));
 action('retryMovieHere',()=>renderMovie(false,true));
 const instrumentNames={kick:'Kicks',snare:'Snares',hat:'Hi-hats',crash:'Crashes',fill:'Fills',lead:'Lead notes'};
 $('instrumentDetail').onchange=async()=>{
  try{await app.commitChannelSettings({instrumentDetail:$('instrumentDetail').checked});}
  catch(error){app.toast(error.message,true);}
  finally{refresh();}
 };
 function instrumentStatus(){
  const quick=quickOnly||state.settings.analysisQuality==='quick',enabled=!quick&&state.settings.instrumentDetail===true;
  $('instrumentDetail').disabled=quick||locked();$('instrumentDetail').checked=enabled;
  if(quick){
   $('instrumentNote').textContent=quickOnly?'Quick Mix measures attacks in the full song.':'Quick Mix measures attacks in the full song. Choose Balanced or Studio for backing-track detail.';
   return;
  }
  const result=state.show?.choreography?.lighting?.instruments;
  let message=enabled?'Estimates use the separated accompaniment.':'Enable this to add instrument accents.';
  if(enabled&&state.needAnalysis)message='Tap Analyze & recreate to read these instruments.';
  else if(enabled&&result?.detected){
   const counts=Object.entries(instrumentNames).filter(([key])=>result.detected[key]>0)
    .map(([key,name])=>name+' '+(result.accepted?.[key]||0)+'/'+result.detected[key]);
   message=counts.length?'Accents used / estimated · '+counts.join(' · '):'No confident instrument accents found.';
  }
  $('instrumentNote').textContent=message;
 }
 let evaluated=null;
 function refresh(){
  const switched=movieProjectId!==state.project?.id;
  if(switched){
   movieProjectId=state.project?.id;retryPlan=null;$('movieClip').value='0';
  }
  if(switched||movieProject!==state.show){movieProject=state.show;movieResult();movieNote();showOutcome();}
  movieControls();
  $('clearWrap').hidden=!wrapFile;
  $('directorCamera').disabled=locked();
  instrumentStatus();
  sectionState();
  $('bestTake').disabled=!ready();
  if(evaluated?.compiled!==state.compiled)evaluated=null;
  const feedback=$('beamFeedback'),beams=state.show?.choreography?.lighting?.mainBeams;
  if(feedback){
   const visible=app.currentShowMatches()&&state.settings?.mainBeamAccents&&beams?.selected>0&&Number.isInteger(beams.matched);
   feedback.hidden=!visible;
   const message=visible?beams.matched+' of '+beams.selected+' planned accents light the main beams'+
    (beams.enabledSides===2?' · '+beams.paired+' on both sides.':'.'):'';
   if(feedback.textContent!==message)feedback.textContent=message;
   $('beamLoops').hidden=!visible||!highlightAt(0);
   loopButtons.forEach((id,index)=>{
    const button=$(id),hit=visible&&highlightAt(index);
    button.hidden=!hit;
    if(!hit)return;
    const stamp=movieTime(hit.time);
    if(button.textContent!==stamp){
     button.textContent=stamp;
     button.setAttribute('aria-label','Play and loop the headlight hit at '+stamp);
    }
   });
  }
  renderReport(evaluated?.report||state.show?.choreography?.takeSelection);
 }
 document.addEventListener('lightforge:changed',refresh);
 pollMovie();
 refresh();
})();

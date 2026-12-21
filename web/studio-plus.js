/* Tools for an existing project. The compiler is the only writer of show frames. */
(() => {
 'use strict';
 const app=window.LightForgeApp;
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
   row.textContent=take.name+' · '+text;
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
 let wrapBusy=false,wrapLoaded=false;
 async function wrap(file){
  if(wrapBusy||locked())return;
  wrapBusy=true;refresh();
  try{
   const size=await app.vehiclePreview.setWrap(file);
   wrapLoaded=!!size;
   $('wrapNote').textContent=size?'Wrap applied · '+size.width+' × '+size.height+' · Temporary preview':'Wrap cleared. Use a 2∶1 image to try another design.';
  }catch(error){app.toast(error.message,true);}
  finally{wrapBusy=false;$('wrapFile').value='';refresh();}
 }
 $('wrapFile').onchange=()=>{const file=$('wrapFile').files?.[0];if(file)wrap(file);};
 action('clearWrap',()=>wrap(null));
 function movieNote(){
  const minutes=(state.show?.duration||0)/60;
  const megabits=($('movieHeight').value==='2160'?55:20)*($('movieFPS').value==='60'?1.5:1)+.32;
  const mb=Math.max(1,Math.ceil(minutes*7.5*megabits));
  $('movieStorage').textContent='Plan for about '+(mb>=1000?(mb/1000).toFixed(1)+' GB':mb+' MB')+' plus temporary space. Keep LightForge open. Device codec support varies.';
 }
 $('movieHeight').onchange=$('movieFPS').onchange=movieNote;
 let movieProject;
 action('saveMovie',async()=>{
  if(!ready()||wrapBusy)return;
  $('movieResult').textContent='';
  try{
   const result=await app.offlineTask('Rendering video','Checking video and audio support.',options=>LightForgeMovie.exportMovie({
    ...options,preview:app.vehiclePreview,show:state.show,project:state.project,
    height:Number($('movieHeight').value),fps:Number($('movieFPS').value),
    view:$('movieView').value==='director'?'director':undefined
   }));
   $('movieResult').textContent=result.name+' · '+result.width+' × '+result.height+' · '+result.frames+' frames';
  }catch(error){
   $('movieResult').textContent=error.name==='AbortError'?'Video export cancelled.':error.message;
  }
 });
 const instrumentNames={kick:'Kicks',snare:'Snares',hat:'Hi-hats',crash:'Crashes',fill:'Fills',lead:'Lead notes'};
 $('instrumentDetail').onchange=async()=>{
  try{await app.commitChannelSettings({instrumentDetail:$('instrumentDetail').checked});}
  catch(error){app.toast(error.message,true);}
  finally{refresh();}
 };
 function instrumentStatus(){
  const enabled=state.settings.instrumentDetail===true;
  $('instrumentDetail').disabled=locked();$('instrumentDetail').checked=enabled;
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
  if(movieProject!==state.show){movieProject=state.show;$('movieResult').textContent='';movieNote();}
  $('saveMovie').disabled=wrapBusy||!ready();
  $('wrapFile').disabled=$('clearWrap').disabled=wrapBusy||locked();
  $('clearWrap').hidden=!wrapLoaded;
  $('directorCamera').disabled=locked();
  instrumentStatus();
  sectionState();
  $('bestTake').disabled=!ready();
  if(evaluated?.compiled!==state.compiled)evaluated=null;
  renderReport(evaluated?.report||state.show?.choreography?.takeSelection);
 }
 document.addEventListener('lightforge:changed',refresh);
 refresh();
})();

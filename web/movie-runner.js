// Only the render service binds these interfaces and exposes /film/.
// Use the same checksum verification, vehicle, capture and writer as Studio.
(async function render(host){
 'use strict';
 if(!host)return;
 let preview;
 const check=()=>{if(host.cancelled())throw new DOMException('Video export cancelled.','AbortError');};
 async function asset(name){
  const response=await fetch('/film/'+name,{cache:'no-store',credentials:'omit'});
  if(!response.ok)throw Error('The saved video source is unavailable. Open the show and try again.');
  return response;
 }
 async function snapshot(config){
  const saved=await (await asset('project.json')).json();
  check();
  if(!saved.music||saved.needAnalysis||saved.projectId!==config.projectId||
     !saved.compiled||saved.compiled.sha256!==config.frameSHA256)
   throw Error('The show changed before export. Open the finished version and try again.');
  // No fallback to generating different frames when the saved take is damaged.
  const {show}=await ShowCompiler.restore(saved.compiled,saved.music,saved.settings);
  return {show,project:{name:saved.name,audioUrl:new URL('/film/audio.wav',location.href).href}};
 }
 function customView(camera){
  const vector=a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite);
  if(!vector(camera?.position)||!vector(camera.target)||!(camera.zoom>0&&Number.isFinite(camera.zoom)))
   throw Error('Choose the camera view again before saving a video.');
  preview.setView(camera.cutaway?'cabin':'front',true);
  preview.view='custom';
  preview.tween=null;
  preview.camera.position.fromArray(camera.position);
  preview.controls.target.fromArray(camera.target);
  preview.camera.zoom=camera.zoom;
  preview.camera.lookAt(preview.controls.target);
  preview.camera.updateProjectionMatrix();
 }
 try{
  const config=JSON.parse(host.config());
  check();
  host.progress(0,'Verifying the saved light sequence…');
  const {show,project}=await snapshot(config);
  check();
  host.progress(0,'Loading the car and lighting…');
  preview=new VehiclePreview(document.getElementById('film'));
  if(!await preview.ready)throw Error('Background graphics are unavailable. Try exporting with the app open.');
  check();
  preview.setPaused(true);
  preview.setStage(config.stage);
  if(config.paint!=null)preview.setPaint(config.paint);
  if(config.wrapId)await preview.setWrap(await (await asset('wrap')).blob());
  if(config.view==='custom')customView(config.camera);
  check();
  const {height,fps,profile,view,clipSeconds,startSeconds,endSeconds}=config;
  await LightForgeMovie.exportMovie({preview,show,project,height,fps,profile,view,clipSeconds,startSeconds,endSeconds,
   onProgress({stage,progress,detail}){
    if(stage!=='save')host.progress(progress,detail);
   }});
 }catch(error){
  host.fail(error?.message||'The video could not be rendered.');
 }finally{preview?.dispose();}
})(window.AndroidFilmWorker);

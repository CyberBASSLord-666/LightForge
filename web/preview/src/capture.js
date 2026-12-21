// Borrow the renderer for a deterministic, offline sequence. The drawing
// buffer must be consumed (e.g. new VideoFrame) before yielding to the
// browser, which may clear its contents at the next presentation.
export function captureFrames(p,options,select){
 const {show,width,height,view=p.view,motion=true}=options;
 const {renderer,composer,controls,camera,rig}=p;
 const gl=renderer.getContext();
 const lost=()=>p.lost||p._restorePending||gl.isContextLost();
 if(!p.loaded||p._disposed||p._capture||lost())throw Error('The 3D preview is unavailable for recording.');
 if(!show?.frames||!show.frameCount||!(show.stepMs>0))throw Error('Choose a completed show before recording.');
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<2||height<2||width*height>3840*2160)
  throw RangeError('Invalid movie resolution.');
 const viewport=gl.getParameter(gl.MAX_VIEWPORT_DIMS);
 if(Math.max(width,height)>Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),gl.getParameter(gl.MAX_RENDERBUFFER_SIZE))||
    width>viewport[0]||height>viewport[1])throw Error('Movie resolution exceeds this graphics device.');
 const state={width:p.width,height:p.height,view:p.view,yaw:p.yaw,pitch:p.pitch,
  zoom:p.zoom,tween:p.tween,effectiveQuality:p.effectiveQuality,_cutaway:p._cutaway,_directorShow:p._directorShow};
 const priorCamera=camera.clone(),target=controls.target.clone(),min=controls.minDistance;
 const ratio=renderer.getPixelRatio(),savedLast=p.last.slice();
 const token={motion:!!motion};
 function close(){
  if(p._capture!==token)return;
  p._capture=null;
  if(p._disposed)return;
  Object.assign(p,state);
  controls.enabled=!p._paused;
  controls.minDistance=min;controls.target.copy(target);
  camera.copy(priorCamera);
  rig.setCutaway(state._cutaway);
  p.last=savedLast;p._stateDirty=true;p._snapshotDirty=true;
  p._lastRenderAt=0;p._warmupFrames=5;
  renderer.shadowMap.needsUpdate=true;
  p.floor.reflection.invalidate();
  const screenW=state.width||1,screenH=state.height||1;
  // Release the movie surfaces before recreating live targets. Do not
  // temporarily scale a UHD drawing buffer by the phone's pixel ratio.
  composer.setSize(screenW,screenH);
  composer.setPixelRatio(ratio);
  renderer.setDrawingBufferSize(screenW,screenH,ratio);
  p.configureSampling();
  const shadow=state.effectiveQuality==='battery'?256:state.effectiveQuality==='balanced'?512:1024;
  if(p.key.shadow.mapSize.x!==shadow){
   p.key.shadow.map?.dispose();p.key.shadow.map=null;
   p.key.shadow.mapSize.set(shadow,shadow);
  }
  if(!lost())p.resize();
  p.requestDraw();
 }
 function draw(time){
  if(p._capture!==token||p._disposed||lost())throw Error('Recording stopped because graphics were interrupted.');
  if(!Number.isFinite(time)||time<0||time>show.frameCount*show.stepMs/1000+1e-6)throw RangeError('Frame is outside the show.');
  p.applyState(window.ShowEngine.stateAt(show,time),time);
  renderer.info.reset();
  p.floor.reflection.update(p);
  composer.render(0);
  if(lost()||gl.getError()!==gl.NO_ERROR)throw Error('Could not render the movie at this resolution.');
  return p.canvas;
 }
 try{
  cancelAnimationFrame(p._raf);p._raf=0;p._capture=token;
  controls.enabled=false;
  p.width=width;p.height=height;p.effectiveQuality='high';
  p._directorShow=show;
  camera.aspect=width/height;camera.updateProjectionMatrix();
  // Full resolution plus FXAA keeps native pixels. 4x MSAA on two UHD
  // half-float targets alone could otherwise consume over 500 MB.
  p.fxaa.enabled=true;p.bloom.needsSwap=true;
  for(const t of [composer.renderTarget1,composer.renderTarget2]){
   if(t.samples){t.dispose();t.samples=0;}
  }
  if(p.key.shadow.mapSize.x!==1024){
   p.key.shadow.map?.dispose();p.key.shadow.map=null;
   p.key.shadow.mapSize.set(1024,1024);
  }
  renderer.shadowMap.needsUpdate=true;
  composer.setPixelRatio(1);composer.setSize(width,height);
  renderer.setDrawingBufferSize(width,height,1);
  if(gl.drawingBufferWidth!==width||gl.drawingBufferHeight!==height||lost())
   throw Error('The device could not allocate a full-resolution movie frame.');
  if(view!=='custom')select(view);
  if(view!==p.view)throw Error('Choose a valid camera to record.');
  p.tween=null;
  if(view!=='custom')p.positionCamera(p.yaw,p.pitch);
  return {draw,close};
 }catch(error){close();throw error;}
}

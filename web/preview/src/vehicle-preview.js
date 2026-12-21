/* LightForge — offline WebGL2 studio. Geometry provenance in models/CREDITS.md.
 * Rendering is observational: only ShowEngine.stateAt() changes vehicle outputs.
 */
import * as THREE from 'three';
import {loadWrap,installWrap,releaseWrap} from './wrap.js';
import {directorPose} from './director.js';
import {captureFrames} from './capture.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';

import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {FXAAPass} from 'three/addons/postprocessing/FXAAPass.js';
import {StudioBloomPass} from './studio-bloom.js';
import {headlightAir} from './headlight-air.js';
import {rainfall} from './rain.js';
import {locationIndex,selectLocation} from './locations.js';
import {gallery} from './gallery.js';
import {studioFloor} from './studio-floor.js';
import {detailPreset,positionCamera,cameraDistance,startCameraMove,advanceCameraMove,orbitYaw} from './camera-path.js';
import {buildHighlandRig} from './highland-rig.js';
import {loadStudioEnvironment,createStudioEnvironmentTexture} from './studio-environment.js';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,Number(v)||0));
const presets={director:[-.60,.15],front:[-.60,.15],rear:[Math.PI+.64,.27],driver:[-Math.PI/2,.19],cabin:[-Math.PI+.18,1.15]};
// Bound allocations on expanded desktop stages and high-density WebViews.
const qualityPresets={
 high:{pixelRatio:1.75,maxPixels:1600000,shadowSize:1024,samples:4},
 balanced:{pixelRatio:1.25,maxPixels:960000,shadowSize:512,samples:0},
 battery:{pixelRatio:1,maxPixels:560000,shadowSize:256,samples:0}
};
const qualityOrder=['high','balanced','battery'];
const labels={director:'Director · musical cuts',headlamp:'Left headlight',taillamp:'Left taillight',fascia:'Left lower rear lamps',rightHeadlamp:'Right headlight',rightTaillamp:'Right taillight',rightFascia:'Right lower rear lamps',wheel:'Front wheel',port:'Charge port',front:'Front · driver side',rear:'Rear · driver side',driver:'Driver side',cabin:'Cabin · roof cutaway',orbit:'Orbit · drag to explore',custom:'Custom view · drag to orbit'};
const startupPhases=new Set(['graphics-initialized','gltf-loaded','atlas-loaded','rig-built','first-composer-start','first-composer-end']);
class VehiclePreview {
 constructor(canvas,onViewChange,{deferLoad=false}={}){
  this._startupBegan=performance.now();this._startupMarks=new Set();
  this.canvas=canvas;this.onViewChange=onViewChange;this.view='front';this._cutaway=false;this.stage='studio';this.yaw=presets.front[0];this.pitch=presets.front[1];this.zoom=1;this.last=[null,0];this.snapshot=null;this._stateSource=null;this._stateDirty=false;this._clockSource='explicit-show-time';this._presented=null;this.loaded=false;this.lost=false;this.animating=false;this._raf=0;this.tween=null;this.renderCount=0;this._snapshotDirty=true;this._intersecting=true;this._hasSize=false;this._disposed=false;this._paused=false;this._restorePending=false;this._loadDeferred=!!deferLoad;this._loadStarted=false;this._readyResolve=null;this._lastRenderAt=0;this._sampleCount=0;this._slowSamples=0;this._fastSamples=0;this._warmupFrames=5;this._renderCpuMs=0;this._frameIntervalMs=0;this._lastQualityChange=0;this.quality='auto';this.effectiveQuality='high';this.adaptationReason='Automatic quality starts at high detail.';
  try{const saved=localStorage.getItem('lightforge-preview-quality');if(saved==='auto'||qualityOrder.includes(saved))this.quality=saved;}catch{}
  this.effectiveQuality=this.quality==='auto'?((navigator.deviceMemory||8)<=4?'balanced':'high'):this.quality;this.adaptationReason=this.quality==='auto'?'Automatic quality starts at '+this.effectiveQuality+' detail.':'Quality selected by you.';
  this._snapshotPosition=new THREE.Vector3();this._snapshotNormal=new THREE.Vector3();this._snapshotDirection=new THREE.Vector3();
  this.reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  this.status=document.getElementById('previewStatus');this.setStatus('Loading Highland 3D model…','loading');
  try{const stage=localStorage.getItem('lightforge-stage');if(['night','gallery','rain','garage','softbox'].includes(stage))this.stage=stage;}catch{}
  // A pending completed restore must not allocate a WebGL context, render
  // targets, or observers while its saved arrangement is being verified.
  // Keep one readiness promise across deferred startup, failure, and disposal.
  this.ready=new Promise(resolve=>{this._readyResolve=resolve;});
  if(!this._loadDeferred)this.startLoad();
 }
 setStatus(message,state){if(this.status){this.status.hidden=false;this.status.textContent=message;this.status.dataset.state=state;}this.canvas.dataset.rendererState=state;}
 fail(e){this.error=String(e?.message||e);this.setStatus('3D unavailable — update Android System WebView. Your show can still be edited and exported.','error');console.warn('LightForge preview:',this.error);}
 markStartup(phase,began){
  // Six fixed diagnostics per preview lifetime. No project, URL or payload data;
  // logging must never change renderer control flow or completed-restore proof.
  try{
   if(!startupPhases.has(phase)||!this._startupMarks||this._startupMarks.has(phase))return;
   this._startupMarks.add(phase);const now=performance.now();
   let message='preview-startup phase='+phase+' elapsedMs='+Math.max(0,now-this._startupBegan).toFixed(2);
   if(Number.isFinite(began))message+=' durationMs='+Math.max(0,now-began).toFixed(2);
   window.LightForgeDiagnostics?.log('info','app',message);
  }catch{/* Timing diagnostics cannot delay or fail preview readiness. */}
 }
 startLoad(){
  if(this._loadStarted||this._disposed)return this.ready;
  this._loadStarted=true;
  const settle=value=>{this._readyResolve?.(value);this._readyResolve=null;};
  try{
   const graphicsStarted=performance.now();this.init();this.markStartup('graphics-initialized',graphicsStarted);
   Promise.resolve(this.load()).then(settle,error=>{this.fail(error);settle(false);});
  }catch(error){this.fail(error);settle(false);}
  return this.ready;
 }
 setLoadDeferred(deferred){
  this._loadDeferred=!!deferred;
  if(!this._loadDeferred)this.startLoad();
 }
 init(){
  this.renderer=new THREE.WebGLRenderer({canvas:this.canvas,antialias:false,alpha:false,powerPreference:'high-performance',stencil:false});
  this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,qualityPresets[this.effectiveQuality].pixelRatio));this.renderer.info.autoReset=false;this.renderer.outputColorSpace=THREE.SRGBColorSpace;
  // Keep red brake lights distinct from amber turns at high emissive levels.
  // Cinematic ACES highlight desaturation made saturated stop lamps look amber.
  this.renderer.toneMapping=THREE.ReinhardToneMapping;this.renderer.toneMappingExposure=1.08;
  this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.autoUpdate=false;this.renderer.shadowMap.needsUpdate=true;this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  this.scene=new THREE.Scene();this.scene.background=new THREE.Color('#10171e');this.scene.fog=new THREE.Fog('#10171e',14,36);
  this.camera=new THREE.PerspectiveCamera(32,1,.08,60);this.camera.position.set(-5,2.7,-6);
  this.controls=new OrbitControls(this.camera,this.canvas);this.controls.target.set(0,.72,0);this.controls.enabled=!this._paused;this.controls.enablePan=false;this.controls.enableDamping=true;this.controls.dampingFactor=.11;this.controls.rotateSpeed=.6;this.controls.zoomSpeed=.7;this.controls.minDistance=3.7;this.controls.maxDistance=44;this.controls.minPolarAngle=.14;this.controls.maxPolarAngle=Math.PI/2-.035;
  this.controls.addEventListener('start',()=>{this.tween=null;this.view='custom';this.onViewChange?.(this.view,labels.custom);this.requestDraw();});
  this.controls.addEventListener('change',()=>{if(!this._drawing)this.requestDraw();});this.controls.addEventListener('end',()=>this.requestDraw());
  this.canvas.addEventListener('keydown',e=>{if(this._capture)return;let a=0,b=0;if(e.key==='ArrowLeft')a=-.12;if(e.key==='ArrowRight')a=.12;if(e.key==='ArrowUp')b=.08;if(e.key==='ArrowDown')b=-.08;if(!a&&!b)return;e.preventDefault();this.view='custom';this.tween=null;const s=new THREE.Spherical().setFromVector3(this.camera.position.clone().sub(this.controls.target));s.theta-=a;s.phi=clamp(s.phi-b,.14,Math.PI/2-.035);this.camera.position.copy(new THREE.Vector3().setFromSpherical(s).add(this.controls.target));this.onViewChange?.(this.view,labels.custom);this.requestDraw();});
  // Build the lighting texture with the first visible, loaded model. Rendering
  // the empty stage here competes with model loading and project restoration.
  this.ambient=new THREE.HemisphereLight(0xd4e6ff,0x464959,.65);this.scene.add(this.ambient);
  this.key=new THREE.DirectionalLight(0xe5f2ff,1.25);this.key.position.set(-4,7,-2.5);this.key.castShadow=true;this.key.shadow.mapSize.set(qualityPresets[this.effectiveQuality].shadowSize,qualityPresets[this.effectiveQuality].shadowSize);Object.assign(this.key.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.1,far:15});this.key.shadow.normalBias=.035;this.key.shadow.bias=-.0004;this.key.shadow.radius=3;this.scene.add(this.key);
  this.rim=new THREE.DirectionalLight(0xb1c8df,.85);this.rim.position.set(5.4,4.95,1.5);this.scene.add(this.rim);
  this.floor=studioFloor();this.ground=this.floor.mesh;this.scene.add(this.ground);
  this.rain=rainfall();this.scene.add(this.rain.mesh);
  this.gallery=gallery();this.scene.add(this.gallery);
  this.air=headlightAir();this.scene.add(this.air.mesh);
  this.headlights=[];for(const side of [-1,1]){const spot=new THREE.SpotLight(0xd5eaff,0,12,.37,.78,1.8);spot.position.set(side*.65,.68,-2.1);spot.target.position.set(side*.7,.03,-6.7);this.scene.add(spot,spot.target);this.headlights.push(spot);}
  // Reverse lamps illuminate the ground behind the car independently of the
  // red stop/tail spill. These artistic light distributions are not photometry.
  this.reverseSpill=[];for(const side of [-1,1]){const spot=new THREE.SpotLight(0xe8f4ff,0,5,.68,.85,2);spot.position.set(side*.55,.55,2.12);spot.target.position.set(side*.6,.02,4.1);this.scene.add(spot,spot.target);this.reverseSpill.push(spot);}
  this.tailSpill=[];for(const side of [-1,1]){const spot=new THREE.SpotLight(0xff0205,0,3.4,.9,.85,2);spot.position.set(side*.6,.86,2.13);spot.target.position.set(side*.6,.02,3.9);this.scene.add(spot,spot.target);this.tailSpill.push(spot);}
  // The default framebuffer only receives an opaque full-screen quad.
  // Smooth the HDR geometry itself or apply FXAA to the display colours.
  const target=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType});
  this.composer=new EffectComposer(this.renderer,target);
  this.composer.addPass(new RenderPass(this.scene,this.camera));
  this.bloom=new StudioBloomPass();this.composer.addPass(this.bloom);
  this.fxaa=new FXAAPass();this.fxaa.material.depthTest=false;this.fxaa.material.depthWrite=false;
  this.composer.addPass(this.fxaa);
  this.configureSampling();
  this._resizeObserver=new ResizeObserver(()=>{this.resize();this.requestDraw();});this._resizeObserver.observe(this.canvas);
  if(typeof IntersectionObserver!=='undefined'){this._intersectionObserver=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.target===this.canvas){this._intersecting=entry.isIntersecting&&entry.intersectionRect.width>0&&entry.intersectionRect.height>0;if(this._intersecting){this._lastRenderAt=0;this.requestDraw();}else{cancelAnimationFrame(this._raf);this._raf=0;}this.reportPerformance();}},{threshold:0});this._intersectionObserver.observe(this.canvas);}
  document.querySelectorAll('[data-stage]').forEach(b=>b.addEventListener('click',()=>this.setStage(b.dataset.stage)));
  this._onContextLost=e=>{e.preventDefault();this.lost=true;cancelAnimationFrame(this._raf);this._raf=0;this._lastRenderAt=0;this.setStatus('3D paused — waiting for graphics to recover…','loading');this.reportPerformance();};this.canvas.addEventListener('webglcontextlost',this._onContextLost);
  this._onContextRestored=()=>{this.lost=false;this._restorePending=true;this.requestDraw();this.reportPerformance();};this.canvas.addEventListener('webglcontextrestored',this._onContextRestored);
  this._onVisibility=()=>{this._lastRenderAt=0;if(document.hidden){cancelAnimationFrame(this._raf);this._raf=0;}else{this.resize();this.requestDraw();}this.reportPerformance();};document.addEventListener('visibilitychange',this._onVisibility);
  this.resize();this.reportPerformance();this.positionCamera(this.yaw,this.pitch);this.setStage(this.stage);
 }
 createEnvironment(){
  // Upload the complete, losslessly baked HDR atlas. Runtime PMREM convolution
  // monopolized Android's graphics queue before the first completed-show frame.
  // Context recovery re-uploads these same lighting values without new passes.
  this.environment?.dispose();this.environment=createStudioEnvironmentTexture(this._environmentData);this.scene.environment=this.environment;this.floor.setEnvironment(this.environment);this.scene.environmentIntensity=this.environmentIntensity();
 }
 async load(){
  try {
   const loadStarted=performance.now();
   const [gltf,environmentData]=await Promise.all([
    new GLTFLoader().loadAsync('preview/models/highland.glb').then(value=>{
     this.markStartup('gltf-loaded',loadStarted);
     return value;
    }),
    loadStudioEnvironment().then(value=>{
     this.markStartup('atlas-loaded',loadStarted);
     return value;
    })
   ]);
   if(this._disposed)return false;
   this._environmentData=environmentData;
   const rigStarted=performance.now();
   this.rig=buildHighlandRig(gltf.scene);
   this.rig.setLocation(locationIndex(this.stage));
   this.markStartup('rig-built',rigStarted);
   this.scene.add(this.rig.root);
   if(this.paint!=null)this.setPaint(this.paint);
   const anchors=this.rig.lightingAnchors;
   for(let i=0;i<2;i++){
    this.headlights[i].position.copy(anchors.headlights[i]);
    this.headlights[i].position.z-=.015;
    this.reverseSpill[i].position.copy(anchors.reverse[i]);
    this.reverseSpill[i].position.z+=.015;
    this.reverseSpill[i].target.position.set(anchors.reverse[i].x,.02,anchors.reverse[i].z+2);
    this.placeTailSpill(i,false);
   }
   this.rig.setCutaway(this.view==='cabin');
   this.tween=null;
   this.renderer.shadowMap.needsUpdate=true;
   if(this.view!=='custom'){
    this.positionCamera(this.yaw,this.pitch);
   }
   this.loaded=true;
   this.setStatus('3D · Highland','ready');
   this.render(...this.last);
   this.canvas.dispatchEvent(new CustomEvent('previewready'));
   return true;
  }catch(e){this.fail(e);return false;}
 }
 async setWrap(file){
  const token={};
  this._wrapRequest=token;
  if(this._disposed||this._capture||!await this.ready)throw Error('The 3D preview is unavailable.');
  const texture=file==null?null:await loadWrap(file,this.renderer);
  if(this._wrapRequest!==token||this._disposed||this._capture){
   releaseWrap(texture);
   throw new DOMException('The wrap request was superseded.','AbortError');
  }
  installWrap(this.rig.paintMaterials,texture);
  releaseWrap(this._wrap);
  this._wrap=texture;
  this.floor.reflection.invalidate();this.requestDraw();
  return texture?{width:texture.image.width,height:texture.image.height}:null;
 }
 async startCapture(options){
  if(this._disposed||!await this.ready)throw Error('The 3D preview is unavailable.');
  return captureFrames(this,options,view=>this.setView(view,true));
 }
 setPaint(color){
  if(this._capture)return;
  if(!Number.isInteger(color)||color<0||color>0xffffff)throw new RangeError('Invalid paint color');
  this.paint=color;
  if(!this.rig)return;
  for(const material of this.rig.paintMaterials)material.color.setHex(color);
  this.requestDraw();
 }
 environmentIntensity(){return this.stage==='rain'?.38:this.stage==='garage'?.48:this.stage==='softbox'?1.11:this.stage==='night'?.34:this.stage==='gallery'?.66:.88;}
 setStage(stage){
  if(this._capture)return;
  this.stage=['night','gallery','rain','garage','softbox'].includes(stage)?stage:'studio';
  this._snapshotDirty=true;
  const rain=this.stage==='rain',garage=this.stage==='garage',photo=this.stage==='softbox';
  const night=this.stage==='night'||rain,inGallery=this.stage==='gallery';
  if(this.scene){
   const venue=locationIndex(this.stage);
   this.rig?.setLocation(venue);
   this.gallery.visible=inGallery||venue!==0;
   selectLocation(this.gallery.material,this.gallery.material.uniforms.venue,venue);
   this.rain.mesh.visible=rain;
   this.scene.background.set(night?'#040916':'#101b2a');
   this.scene.fog.color.copy(this.scene.background);
   this.scene.environmentIntensity=this.environmentIntensity();
   this.ambient.intensity=rain?.27:garage?.39:photo?.98:night?.22:inGallery?.51:.77;
   this.key.color.set(rain?0xb8d7ff:garage?0xd4eeff:photo?0xfff4e7:0xe5f2ff);
   this.rim.color.set(rain?0xffb571:garage?0xa6e3ff:photo?0xffeddf:0xb1c8df);
   this.key.intensity=rain?.58:garage?.73:photo?1.55:night?.31:inGallery?.93:1.22;
   this.rim.intensity=rain?1.35:garage?.82:photo?1.18:night?.54:1.04;
   this.air.update(this.headlights,night||inGallery||garage);
   this.floor.stage(night,this.scene.background,inGallery,venue);
   this.bloom.strength=rain?.42:garage?.31:night?.37:inGallery?.27:.17;
  }
  document.querySelectorAll('[data-stage]').forEach(b=>{b.classList.toggle('selected',b.dataset.stage===this.stage);b.setAttribute('aria-pressed',String(b.dataset.stage===this.stage));});try{localStorage.setItem('lightforge-stage',this.stage);}catch{}this.requestDraw();
 }
 pixelRatio(width=this.width,height=this.height){
  const quality=qualityPresets[this.effectiveQuality];
  const maxRatio=Math.sqrt(quality.maxPixels/Math.max(1,(width||1)*(height||1)));
  return Math.min(devicePixelRatio||1,quality.pixelRatio,maxRatio);
 }
 configureSampling(){
  const gl=this.renderer.getContext(),profile=qualityPresets[this.effectiveQuality];
  const counts=profile.samples&&gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES)||[];
  const samples=Array.from(counts).find(n=>n>0&&n<=profile.samples)||0;
  this.fxaa.enabled=samples===0;
  // Keep the scene in the same buffer. FXAA swaps back after the colour pass.
  // With direct output we can leave the spare multisample target unallocated.
  this.bloom.needsSwap=this.fxaa.enabled;
  for(const target of [this.composer.renderTarget1,this.composer.renderTarget2]){
   if(target.samples!==samples){target.dispose();target.samples=samples;}
  }
 }
 resize(){
  if(!this.renderer||this._disposed||this._paused||this._capture||document.hidden)return;
  const r=this.canvas.getBoundingClientRect();
  this._hasSize=r.width>=1&&r.height>=1;
  if(!this._hasSize){cancelAnimationFrame(this._raf);this._raf=0;return;}
  const w=Math.round(r.width),h=Math.round(r.height);
  const ratio=this.renderer.getPixelRatio?this.pixelRatio(w,h):1;
  const newRatio=this.renderer.getPixelRatio&&this.renderer.getPixelRatio()!==ratio;
  if(w===this.width&&h===this.height&&!newRatio)return;
  this.width=w;this.height=h;
  if(newRatio){
   this.renderer.setPixelRatio(ratio);
   this.composer.setPixelRatio(ratio);
  }
  this.renderer.setSize(w,h,false);this.composer.setSize(w,h);
  this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this._snapshotDirty=true;
  if(this.view!=='custom'){
   if(this.tween)advanceCameraMove(this,performance.now());
   else this.positionCamera(this.yaw,this.pitch);
  }
 }
 distance(){return cameraDistance(this);}
 positionCamera(yaw,pitch,distance=this.distance()){positionCamera(this,yaw,pitch,distance);}
 setView(view,recording=false){
  if(this._capture&&!recording)return;
  const preset=Object.prototype.hasOwnProperty.call(presets,view)?presets[view]:view==='orbit'?[-.7,.28]:detailPreset(view);
  if(!preset)return;
  const cutaway=view==='cabin',changed=cutaway!==this._cutaway;
  if(this.view==='custom'&&this.controls?.enableDamping){
   // Clear momentum before taking over from a drag without moving the
   // starting position of the lens or carrying the spin into the next drag.
   const position=this.camera.position.clone();
   this.controls.enableDamping=false;
   this.controls.update();
   this.controls.enableDamping=true;
   this.camera.position.copy(position);
   this.camera.lookAt(this.controls.target);
  }
  this._cutaway=cutaway;this.view=view;
  const [yaw,pitch]=preset;
  this.yaw=yaw;this.pitch=pitch;this.zoom=cutaway?1.12:1;
  if(!recording)this.onViewChange?.(view,labels[view]);if(!this.camera)return;
  this.tween=recording||view==='director'?null:startCameraMove(this,performance.now());
  if(view==='director')this._stateDirty=true;
  if(changed){this.rig?.setCutaway(cutaway);this.renderer.shadowMap.needsUpdate=true;}
  this._snapshotDirty=true;this.requestDraw();
 }
 setZoom(z){
  if(this._capture)return;
  this.tween=null;this._snapshotDirty=true;this.zoom=clamp(z,.8,1.7);
  if(this.camera){this.positionCamera(this.yaw,this.pitch);this.requestDraw();}
 }
 setStateSource(source){if(source!==null&&typeof source!=='function')throw new TypeError('Preview state source must be a function or null.');this._stateSource=source;if(source===null)this._clockSource='explicit-show-time';}
 render(data,time=0){this.last[0]=data;this.last[1]=time;this._stateDirty=true;this._snapshotDirty=true;this.requestDraw();}
 placeTailSpill(index,fascia){
  const spot=this.tailSpill[index];
  if(spot.userData.onFascia===fascia)return;
  const trunk=this.rig.parts.trunk,parent=fascia?this.scene:trunk;
  const anchor=this.rig.lightingAnchors[fascia?'fasciaTail':'tail'][index];
  parent.add(spot,spot.target);
  spot.position.copy(anchor);spot.position.z+=.015;
  spot.target.position.set(anchor.x,.02,anchor.z+1.8);
  // The closed lid has no rotation. Use its rest-local coordinates so a
  // backwards seek can remount the spill even while the hinge is rotated.
  if(!fascia){spot.position.sub(trunk.position);spot.target.position.sub(trunk.position);}
  spot.userData.onFascia=fascia;
 }
 applyState(data,time=0){this.last[0]=data;this.last[1]=time;this._stateDirty=false;this._snapshotDirty=true;if(!this.renderer)return;if(this.rig?.update(data))this.renderer.shadowMap.needsUpdate=true;
  if(this.headlights){const l=data?.lights||[];for(let i=0;i<2;i++)this.headlights[i].intensity=8*Math.max(l[i]||0,l[i+2]||0,l[i+6]||0,l[i+8]||0,l[i+10]||0);const fasciaTail=this.rig?.usesFasciaTails?.()&&Math.max(l[25]||0,l[26]||0)>0;
   for(let i=0;i<(this.tailSpill?.length||0);i++){
    // With the lid raised, either tail request feeds both lower red sectors.
    // If brake is also active, its brighter lid-mounted group owns the spill.
    if(this.rig?.lightingAnchors)this.placeTailSpill(i,!!fasciaTail&&!l[24]);
    this.tailSpill[i].intensity=.35*Math.max(l[24]||0,fasciaTail?Math.max(l[25]||0,l[26]||0):l[25+i]||0);
   }
   for(const spot of this.reverseSpill||[])spot.intensity=1.5*(l[27]||0);
   this.air?.update(this.headlights,this.stage!=='studio'&&this.stage!=='softbox');
   if(this.rig)this.floor?.update(l,this.rig,this.headlights);
  }
  const still=this._capture?!this._capture.motion:this.reducedMotion?.matches;
  if(this.stage==='rain'){
   this.floor.setRainTime(still?0:time);
   this.rain.update(still?0:time,this.headlights,this.canvas.height,this.effectiveQuality);
  }
  if(this.view==='orbit'&&!this.tween){this.yaw=orbitYaw(time,still);this.positionCamera(this.yaw,.28);}
  if(this.view==='director'){
   const pose=directorPose(this._directorShow,time,still);
   this.yaw=pose.yaw;this.pitch=pose.pitch;this.zoom=pose.zoom;
   this.positionCamera(this.yaw,this.pitch);
  }
  this.canvas.dataset.frame=String(data?.frame??'');this.canvas.dataset.time=Number(data?.time??time).toFixed(4);this.canvas.dataset.view=this.view;
 }
 updateSnapshot(){
  if(!this.scene)return;if(this._stateDirty)this.applyState(...this.last);const [data,time]=this.last;this.scene.updateMatrixWorld(true);this.camera.updateMatrixWorld();
  const lamps=(this.rig?.lamps||[]).map(l=>{if(!l.object.geometry.boundingSphere)l.object.geometry.computeBoundingSphere();const pos=this._snapshotPosition.copy(l.object.geometry.boundingSphere.center).applyMatrix4(l.object.matrixWorld);const normal=this._snapshotNormal.copy(l.normal).transformDirection(l.object.matrixWorld);const visible=normal.dot(this._snapshotDirection.copy(this.camera.position).sub(pos))>0;pos.project(this.camera);
   // Geometry provenance is immutable; cache it once instead of rebuilding it on
   // every playback frame. Snapshot projection itself is demand-driven by QA/UI.
   if(!l.snapshotSurfaces)l.snapshotSurfaces=(l.objects||[l.object]).map(o=>Object.freeze({name:o.name,sourceMesh:o.userData.sourceMesh??null,sourceComponent:o.userData.sourceComponent??null,rigPart:o.userData.rigPart||'body'}));
   return {id:l.id,channels:l.channels||[],value:l.value||0,physicalValue:l.physicalValue||0,estimatedMapping:!!l.estimatedMapping,surfaces:l.snapshotSurfaces,visible:visible&&pos.z<1,x:(pos.x+1)*(this.width||0)/2,y:(1-pos.y)*(this.height||0)/2};});
  this.snapshot={time:Number(data?.time??time),frame:data?.frame??null,view:this.view,lamps,closures:(data?.closures||[]).map(x=>({channel:x.channel,position:clamp(x.openFraction??x.estimatedPosition),motion:x.motion,command:x.command,rainbow:x.rainbow})),interior:(data?.interior||[]).map(x=>Array.from(x)),renderer:'WebGL2',modelReady:this.loaded,stage:this.stage};this._snapshotDirty=false;
 }
 isVisible(){return !this._capture&&!this._disposed&&!this._paused&&!document.hidden&&!this.lost&&this._intersecting&&this._hasSize;}
 setPaused(paused){paused=!!paused;if(this._disposed||paused===this._paused)return;this._paused=paused;if(this.controls)this.controls.enabled=!paused&&!this._capture;this._lastRenderAt=0;if(paused){cancelAnimationFrame(this._raf);this._raf=0;}else{this.resize();this.requestDraw();}this.reportPerformance();}
 setQuality(quality){
  if(this._capture)return this.getPerformance();
  if(quality!=='auto'&&!qualityOrder.includes(quality))throw new RangeError('Preview quality must be auto, high, balanced or battery.');
  this.quality=quality;try{localStorage.setItem('lightforge-preview-quality',quality);}catch{}
  const effective=quality==='auto'?((navigator.deviceMemory||8)<=4?'balanced':'high'):quality;
  this.applyQuality(effective,quality==='auto'?'Automatic quality measures sustained render performance.':'Quality selected by you.',true);return this.getPerformance();
 }
 applyQuality(effective,reason,force=false){
  if(!qualityOrder.includes(effective)||(!force&&effective===this.effectiveQuality))return;
  this.effectiveQuality=effective;this.adaptationReason=reason;this._lastQualityChange=performance.now();this._slowSamples=0;this._fastSamples=0;this._warmupFrames=5;this._lastRenderAt=0;
  if(this.renderer&&this.composer&&!this.lost){
   const profile=qualityPresets[effective];
   this.configureSampling();this.resize();
   if(this.key.shadow.mapSize.x!==profile.shadowSize){this.key.shadow.map?.dispose();this.key.shadow.map=null;this.key.shadow.mapSize.set(profile.shadowSize,profile.shadowSize);this.renderer.shadowMap.needsUpdate=true;}
  }
  this.reportPerformance();this.requestDraw();
 }
 getPerformance(){return {quality:this.quality,effectiveQuality:this.effectiveQuality,pixelRatio:this.renderer?.getPixelRatio()||0,shadowSize:qualityPresets[this.effectiveQuality].shadowSize,bloomEnabled:!!this.bloom?.enabled,antiAliasing:this.fxaa?.enabled?'FXAA':this.composer?.renderTarget1?.samples?'MSAA':null,renderCpuMs:Number(this._renderCpuMs.toFixed(2)),frameIntervalMs:Number(this._frameIntervalMs.toFixed(2)),measurement:'CPU submission and continuous visible render intervals; not GPU or vehicle latency',presentation:this._presented?{...this._presented}:null,framesRendered:this.renderCount,samples:this._sampleCount,visible:this.isVisible(),contextLost:this.lost,adaptationReason:this.adaptationReason};}
 reportPerformance(){this.canvas.dataset.quality=this.quality;this.canvas.dataset.effectiveQuality=this.effectiveQuality;this.canvas.dispatchEvent(new CustomEvent('previewperformance',{detail:this.getPerformance()}));}
 recordPerformance(now,cpuMs){
  const interval=this._lastRenderAt?now-this._lastRenderAt:0;this._lastRenderAt=now;
  // Ignore shader warmup and pauses. Changes require a sustained sample window,
  // and recovery requires a longer fast window to prevent quality oscillation.
  if(this._warmupFrames>0){this._warmupFrames--;return;}if(interval<=0||interval>750)return;
  this._sampleCount++;this._renderCpuMs=this._sampleCount===1?cpuMs:this._renderCpuMs*.9+cpuMs*.1;this._frameIntervalMs=this._sampleCount===1?interval:this._frameIntervalMs*.9+interval*.1;
  if(this.quality!=='auto')return;const level=qualityOrder.indexOf(this.effectiveQuality),slow=this._renderCpuMs>(level===0?26:45)||this._frameIntervalMs>(level===0?55:85),fast=this._renderCpuMs<12&&this._frameIntervalMs<24;
  this._slowSamples=slow?this._slowSamples+1:0;this._fastSamples=fast?this._fastSamples+1:0;
  if(level<2&&this._slowSamples>=24&&now-this._lastQualityChange>1500)this.applyQuality(qualityOrder[level+1],'Automatic quality reduced raster detail after sustained slow frames. Lamp brightness, fades and movement timing are unchanged.');
  else if(level>0&&this._fastSamples>=180&&now-this._lastQualityChange>8000)this.applyQuality(qualityOrder[level-1],'Automatic quality increased raster detail after sustained headroom.');
 }
 requestDraw(){if(!this._raf&&this.loaded&&this.isVisible())this._raf=requestAnimationFrame(t=>this.draw(t));}
 draw(now){this._raf=0;if(!this.renderer||!this.loaded||!this.isVisible()||!this.width||!this.height)return;
  this._drawing=true;let animate=false;const start=performance.now();
  try{if(this._restorePending){this._restorePending=false;this.createEnvironment();this.composer.reset();this.applyQuality(this.effectiveQuality,'Graphics recovered; keeping your selected quality.',true);this.renderer.shadowMap.needsUpdate=true;this.resize();this.setStatus('3D · Highland','ready');}
   else if(!this.environment)this.createEnvironment();
   // Read the authoritative clock at submission, after environment recovery.
   // The app may have queued this draw one refresh earlier; reusing that old
   // sample would introduce avoidable audio-to-light delay and stale seeks.
   const sample=this._stateSource?.();if(sample){if(!Number.isFinite(sample.time))throw new TypeError('Preview clock must be finite.');this._clockSource=sample.clock||'external-show-time';this._directorShow=sample.show;this.applyState(sample.data,sample.time);}else if(this._stateDirty)this.applyState(...this.last);
   if(this.tween){animate=advanceCameraMove(this,now);this._snapshotDirty=true;}
   // Presets own the camera until a real gesture. Reprojecting an idle
   // preset through OrbitControls would perturb its pose on every frame.
   if(this.view==='custom'&&this.controls.update()){animate=true;this._snapshotDirty=true;}
   this.renderer.info.reset();
   this.floor?.reflection.update(this);
   const firstComposer=this.renderCount===0,composerStarted=firstComposer?performance.now():0;if(firstComposer)this.markStartup('first-composer-start');this.composer.render();this._presented={time:Number(this.last[0]?.time??this.last[1]),frame:this.last[0]?.frame??null,clock:this._clockSource||'explicit-show-time'};this.renderCount++;if(firstComposer)this.markStartup('first-composer-end',composerStarted);
  }finally{this._drawing=false;}
  this.recordPerformance(now,performance.now()-start);if(animate)this.requestDraw();
 }
 redraw(){this.render(...this.last);}
 getSnapshot(){if(this._snapshotDirty)this.updateSnapshot();return this.snapshot;}
 dispose(){if(this._disposed)return;this._disposed=true;if(this._wrap)releaseWrap(this._wrap);this._wrap=null;this._stateSource=null;this._directorShow=null;this._readyResolve?.(false);this._readyResolve=null;cancelAnimationFrame(this._raf);this._raf=0;this._resizeObserver?.disconnect();this._intersectionObserver?.disconnect();document.removeEventListener('visibilitychange',this._onVisibility);this.canvas.removeEventListener('webglcontextlost',this._onContextLost);this.canvas.removeEventListener('webglcontextrestored',this._onContextRestored);this.controls?.dispose();this.composer?.dispose();this.bloom?.dispose();this.fxaa?.dispose();this.floor?.dispose();this.environment?.dispose();const geometries=new Set(),materials=new Set();this.scene?.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m);});for(const g of geometries)g.dispose();for(const m of materials)m.dispose();this.renderer?.dispose();}
}
window.VehiclePreview=VehiclePreview;

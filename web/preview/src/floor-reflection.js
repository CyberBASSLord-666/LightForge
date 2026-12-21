import * as THREE from 'three';

// Render a virtual view reflected across the floor. Keep only the exterior
// visible at grazing incidence. The proxies share the original geometry and
// materials, so the reflection follows the actual car, wheel and lid outlines.
// Lamps have their own live specular lobes in studio-floor.js. A flashing light
// never needs to redraw the car or invalidate this view of the bodywork.
export function floorReflection(uniforms,groundY){
 const target=new THREE.WebGLRenderTarget(1,1,{
  type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter
 });
 const reflected=new THREE.PerspectiveCamera(),scene=new THREE.Scene();
 const matrix=new THREE.Matrix4(),view=new THREE.Matrix4(),savedView=new THREE.Matrix4();
 const focus=new THREE.Vector3(),clear=new THREE.Color(),actors=[];
 const fill=new THREE.HemisphereLight(0xd4e6ff,0x464959);
 scene.add(fill);
 uniforms.reflectionMap={value:target.texture};
 uniforms.reflectionTransform={value:matrix};
 uniforms.reflectionLod={value:0};
 uniforms.reflectionWeight={value:0};
 let initialized=false,dirty=true,lastStage,lastLid,lastLeft,lastRight,updates=0;
 function populate(rig){
  // Close the sparsely modelled underside in the blurred virtual view only.
  // Without a dark undertray, the floor reflects the inside of the roof.
  const undertray=new THREE.Mesh(new THREE.BoxGeometry(1.58,.26,4.16),
   new THREE.MeshBasicMaterial({color:0x0a0c0e}));
  undertray.position.y=.27;
  scene.add(undertray);
  rig.root.traverse(source=>{
   if(!source.isMesh||source.userData.lamp)return;
   const material=source.material;
   // The baked trim, wheel rims and tire sidewalls share one material each.
   if(!rig.paintMaterials.includes(material)&&source.name!=='Highland_wheel_hardware'&&
      material.name!=='Tire1Mtl'&&
      material.name!=='Georimblurlfsub021Mtl'&&material.name!=='Geoextwindow0021Mtl')return;
   const proxy=new THREE.Mesh(source.geometry,material);
   proxy.matrixAutoUpdate=false;
   scene.add(proxy);actors.push({source,proxy});
  });
  initialized=true;
 }
 function sameView(){
  // Ignore floating-point noise after a drag settles, even for a long lens.
  for(let i=0;i<16;i++)if(Math.abs(view.elements[i]-savedView.elements[i])>1e-8)return false;
  return true;
 }
 function update(p){
  const {rig,camera,renderer,controls,effectiveQuality:quality}=p;
  if(!rig||!p.environment)return;
  // At cutaway angles the ground lies outside the area of interest.
  const altitude=(camera.position.y-controls.target.y)/camera.position.distanceTo(controls.target);
  uniforms.reflectionWeight.value=1-THREE.MathUtils.smoothstep(altitude,.55,.82);
  if(!uniforms.reflectionWeight.value)return;
  if(!initialized)populate(rig);
  const stage=p.stage,paint=rig.paintMaterials[0].color;
  const lid=rig.parts.trunk.rotation.x,left=rig.parts.mirrorL.rotation.y,right=rig.parts.mirrorR.rotation.y;
  const canvas=p.canvas,limit=quality==='high'?480:quality==='balanced'?320:192;
  const scale=Math.min(.6,limit/Math.max(canvas.width,canvas.height));
  const w=Math.max(1,Math.round(canvas.width*scale)),h=Math.max(1,Math.round(canvas.height*scale));
  camera.updateMatrixWorld();
  view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  if(!dirty&&target.width===w&&target.height===h&&sameView()&&
     stage===lastStage&&paint.equals(lastPaint)&&lid===lastLid&&left===lastLeft&&right===lastRight)return;
  target.setSize(w,h);
  uniforms.reflectionLod.value=Math.max(0,Math.log2(h/128));
  reflected.position.copy(camera.position);
  reflected.position.y=2*groundY-camera.position.y;
  focus.copy(controls.target);focus.y=2*groundY-focus.y;
  reflected.lookAt(focus);
  reflected.updateMatrixWorld();
  reflected.projectionMatrix.copy(camera.projectionMatrix);
  reflected.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
  matrix.multiplyMatrices(reflected.projectionMatrix,reflected.matrixWorldInverse);
  scene.environment=p.environment;
  scene.environmentIntensity=p.scene.environmentIntensity;
  fill.intensity=p.ambient.intensity;
  rig.root.updateMatrixWorld();
  for(const {source,proxy} of actors){
   proxy.visible=source.visible;
   proxy.matrix.copy(source.matrixWorld);
   proxy.matrixWorldNeedsUpdate=true;
  }
  // This scene has no shadow casters. Leave the main key's dirty flag intact.
  const current=renderer.getRenderTarget(),alpha=renderer.getClearAlpha(),shadow=renderer.shadowMap.needsUpdate;
  renderer.getClearColor(clear);
  try{
   renderer.shadowMap.needsUpdate=false;
   renderer.setClearColor(0,0);
   renderer.setRenderTarget(target);
   renderer.render(scene,reflected);
  }finally{
   renderer.setRenderTarget(current);
   renderer.setClearColor(clear,alpha);
   renderer.shadowMap.needsUpdate=shadow;
  }
  savedView.copy(view);
  lastStage=stage;lastPaint.copy(paint);lastLid=lid;lastLeft=left;lastRight=right;
  dirty=false;updates++;
 }
 const lastPaint=new THREE.Color();
 return {update,invalidate(){dirty=true;},dispose(){
  target.dispose();
  for(const {proxy} of actors)scene.remove(proxy);
  scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});
 },get updates(){return updates;}};
}

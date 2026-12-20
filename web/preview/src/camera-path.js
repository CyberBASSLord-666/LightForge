// The wide views look at the chassis centre. Yaw zero is the nose
// (-Z), increasing toward +X. All camera calculations stay in model metres.
const targetY=.72;
const corners=(halfWidth,low,high,front,rear)=>{
 const result=[];
 for(const x of [-halfWidth,halfWidth])for(const y of [low,high])for(const z of [front,rear])result.push({x,y,z});
 return result;
};
const fallback=corners(1.1,0,2.03,-2.39,2.45);
const cabin=corners(.86,.40,1.46,-1.13,1.35);
const presetFits=new WeakMap();
const shortest=angle=>Math.atan2(Math.sin(angle),Math.cos(angle));

// The focal windows are measured in the image plane of each driver-side
// view, in metres at the target. Fit the entire lens housing, both positions
// of the charge flap, and the front tire. The rear views stay on the body
// as the lid rises. The lower lights have their own presets.
const centre={x:0,y:targetY,z:0};
const details={
 headlamp:{angles:[-.57,.19],x:-.65,y:.65,z:-2.025,width:.67,height:.31},
 taillamp:{angles:[Math.PI+.48,.14],x:-.59,y:.85,z:2.14,width:.50,height:.25},
 fascia:{angles:[Math.PI+.28,.11],x:-.45,y:.36,z:2.28,width:.37,height:.17},
 wheel:{angles:[-1.39,.075],x:-.805,y:.37,z:-1.482,width:.82,height:.8},
 port:{angles:[-1.86,.11],x:-.79,y:.94,z:1.928,width:.47,height:.39}
};
function mirror({angles:[yaw,pitch],x,...frame}){
 return {...frame,x:-x,angles:[-yaw,pitch]};
}
details.rightHeadlamp=mirror(details.headlamp);
details.rightTaillamp=mirror(details.taillamp);
details.rightFascia=mirror(details.fascia);
const lensDistance=8.5;
export function detailPreset(view){
 return Object.prototype.hasOwnProperty.call(details,view)?details[view].angles:null;
}

// Use optical zoom instead of driving the camera through the bodywork.
// A user can orbit or pinch from a close-up. Keep the nearest permitted
// camera position outside the original safety sphere for every target.
export function positionCamera(preview,yaw,pitch,distance){
 const {camera,controls,tween}=preview;
 const target=details[preview.view]||centre;
 let lens=1;
 if(target!==centre){
  const aspect=preview.width>0&&preview.height>0?preview.width/preview.height:1;
  const span=Math.max(target.width/(.83*aspect),target.height/.73);
  lens=Math.max(1,2*lensDistance*Math.tan(camera.fov*Math.PI/360)/span);
 }
 if(tween?.detail){
  const {focus,t,lens:initial}=tween;
  controls.target.set(focus.x+(target.x-focus.x)*t,focus.y+(target.y-focus.y)*t,focus.z+(target.z-focus.z)*t);
  // Widen the field of view for a long pan. Retapping a detail after a
  // pinch or drag keeps the subject in view throughout the reset.
  const pan=Math.min(1,Math.hypot(target.x-focus.x,target.y-focus.y,target.z-focus.z));
  const wide=1+(initial-1)*(1-t)**4+(lens-1)*t**4;
  const direct=initial+(lens-initial)*t;
  lens=direct+(wide-direct)*pan;
 }else controls.target.set(target.x,target.y,target.z);
 if(camera.zoom!==lens){camera.zoom=lens;camera.updateProjectionMatrix();}
 const {x,y,z}=controls.target;
 controls.minDistance=3.7+Math.hypot(x,y-targetY,z);
 distance=Math.max(controls.minDistance,distance);
 const d=distance*Math.cos(pitch);
 camera.position.set(x+d*Math.sin(yaw),y+distance*Math.sin(pitch),z-d*Math.cos(yaw));
 camera.lookAt(controls.target);
}

export function orbitYaw(time,reducedMotion){
 return -.70+(reducedMotion||!Number.isFinite(time)?0:time*.12);
}

function fit(preview,yaw,pitch,preset){
 const points=preset==='cabin'?cabin:preview.rig?.fitPoints?.length?preview.rig.fitPoints:fallback;
 const aspect=preview.width>0&&preview.height>0?preview.width/preview.height:1;
 const fov=preview.camera.fov,orbit=preset==='orbit';
 // Keep the preset's endpoint across transition frames. Intermediate
 // orientations have their own fit and never displace the cached endpoint.
 if(preset){
  const cached=presetFits.get(points);
  if(cached&&cached.preset===preset&&cached.aspect===aspect&&cached.fov===fov&&
     cached.pitch===pitch&&(orbit||cached.yaw===yaw))return cached.radius;
 }
 // Reserve space at the top and bottom for the view and section labels.
 const focal=1/Math.tan(fov*Math.PI/360),fx=focal/(aspect*.89),fy=focal/.81;
 const sy=Math.sin(yaw),cy=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch);
 let radius=3.7;
 if(orbit){
  // Maximize each perspective edge constraint over a full turn. The maximum
  // of a*sin(yaw)+b*cos(yaw) is hypot(a,b). A single radius lets the sides
  // turn into view without a zoom pulse or rescanning the rig every frame.
  const horizontal=Math.hypot(cp,fx),upper=Math.abs(cp-sp*fy),lower=Math.abs(cp+sp*fy);
  for(let i=0;i<points.length;i++){
   const p=points[i],y=p.y-targetY,r=Math.sqrt(p.x*p.x+p.z*p.z);
   radius=Math.max(radius,y*sp+r*horizontal,y*(sp+fy*cp)+r*upper,y*(sp-fy*cp)+r*lower);
  }
 }else{
  for(let i=0;i<points.length;i++){
   const p=points[i],y=p.y-targetY,along=p.x*sy-p.z*cy;
   const depth=along*cp+y*sp;
   radius=Math.max(radius,depth+Math.max(Math.abs(p.x*cy+p.z*sy)*fx,Math.abs(y*cp-along*sp)*fy));
  }
 }
 if(preset)presetFits.set(points,{preset,aspect,fov,pitch,yaw,radius});
 return radius;
}

export function cameraDistance(preview){
 const {view,yaw,pitch,zoom}=preview;
 if(details[view])return lensDistance/zoom;
 return Math.max(3.7,fit(preview,yaw,pitch,view)/zoom);
}

export function startCameraMove(preview,now){
 // Start from the camera as actually presented, including an interrupted
 // preset move, manual orbit or pinch. Chord interpolation can enter the car.
 const focus={...preview.controls.target},pos=preview.camera.position,lens=preview.camera.zoom;
 const x=pos.x-focus.x,y=pos.y-focus.y,z=pos.z-focus.z,flat=Math.hypot(x,z);
 const yaw=Math.atan2(x,-z),pitch=Math.atan2(y,flat),radius=Math.hypot(flat,y);
 const detail=!!details[preview.view]||lens!==1||focus.x!==0||focus.y!==targetY||focus.z!==0;
 if(preview.view==='orbit')preview.yaw=orbitYaw(preview.last[1],preview.reducedMotion.matches);
 const turn=shortest(preview.yaw-yaw);
 const duration=preview.reducedMotion.matches?0:Math.min(760,(detail?490:280)+110*Math.hypot(turn,preview.pitch-pitch));
 // A close inspection is allowed to begin cropped. Restore the full exterior
 // framing smoothly as we move away, never cutting through the chassis.
 const startScale=duration&&!detail?Math.min(1,radius/fit(preview,yaw,pitch)):1;
 return {yaw,pitch,radius,turn,startScale,start:now,duration,detail,focus,lens,t:0};
}

export function advanceCameraMove(preview,now){
 const move=preview.tween;
 if(!move)return false;
 const reduced=preview.reducedMotion.matches;
 if(preview.view==='orbit'){
  preview.yaw=orbitYaw(preview.last[1],reduced);
  // Follow the media clock through the +/- pi seam without reversing course.
  move.turn+=shortest(preview.yaw-move.yaw-move.turn);
 }
 const elapsed=now-move.start;
 if(reduced||!move.duration||elapsed>=move.duration){
  preview.tween=null;
  preview.positionCamera(preview.yaw,preview.pitch,cameraDistance(preview));
  return false;
 }
 const u=Math.max(0,elapsed/move.duration),t=u*u*(3-2*u);
 const yaw=move.yaw+move.turn*t,pitch=move.pitch+(preview.pitch-move.pitch)*t;
 let radius=move.radius+(cameraDistance(preview)-move.radius)*t;
 move.t=t;
 if(!move.detail&&preview.view!=='cabin'){
  // An intervening side view can require more width than either endpoint.
  const scale=move.startScale+(Math.min(1,1/preview.zoom)-move.startScale)*t;
  radius=Math.max(radius,fit(preview,yaw,pitch)*scale);
 }
 preview.positionCamera(yaw,pitch,radius);
 return true;
}

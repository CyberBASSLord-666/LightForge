// The preview looks at a fixed point in the chassis. Yaw zero is the nose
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
 return Math.max(3.7,fit(preview,yaw,pitch,view)/zoom);
}

export function startCameraMove(preview,now){
 // Start from the camera as actually presented, including an interrupted
 // preset move, manual orbit or pinch. Chord interpolation can enter the car.
 const {x,y,z}=preview.camera.position,flat=Math.hypot(x,z);
 const yaw=Math.atan2(x,-z),pitch=Math.atan2(y-targetY,flat),radius=Math.hypot(flat,y-targetY);
 if(preview.view==='orbit')preview.yaw=orbitYaw(preview.last[1],preview.reducedMotion.matches);
 const turn=shortest(preview.yaw-yaw);
 const duration=preview.reducedMotion.matches?0:Math.min(620,280+110*Math.hypot(turn,preview.pitch-pitch));
 // A close inspection is allowed to begin cropped. Restore the full exterior
 // framing smoothly as we move away, never cutting through the chassis.
 const startScale=duration?Math.min(1,radius/fit(preview,yaw,pitch)):1;
 return {yaw,pitch,radius,turn,startScale,start:now,duration};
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
 if(preview.view!=='cabin'){
  // An intervening side view can require more width than either endpoint.
  const scale=move.startScale+(Math.min(1,1/preview.zoom)-move.startScale)*t;
  radius=Math.max(radius,fit(preview,yaw,pitch)*scale);
 }
 preview.positionCamera(yaw,pitch,radius);
 return true;
}

'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const file=require.resolve('../web/preview/src/camera-path.js');
const camera=vm.runInNewContext(fs.readFileSync(file,'utf8').replace(/^export /gm,'')+
 '\n({cameraDistance,startCameraMove,advanceCameraMove,orbitYaw,detailPreset,positionCamera})',{}, {filename:file});

// Chassis, roof, mirrors and a deck edge travelling about the production hinge.
const points=[];
for(const side of [-1,1]){
 for(const z of [-2.36,2.34])for(const y of [.1,.8])points.push({x:side*.81,y,z});
 for(const z of [-.78,.88])points.push({x:side*.67,y:1.45,z});
 points.push({x:side*1.07,y:.98,z:-.73});
 for(let i=0;i<=10;i++){
  const a=1.55*i/10;
  points.push({x:side*.69,y:1.135+.79*Math.sin(a)-.32*Math.cos(a),z:1.55+.79*Math.cos(a)+.32*Math.sin(a)});
 }
}
const shapes=[[320,568],[390,340],[519,260],[915,412],[1440,560]];
const presets={front:[-.60,.15],rear:[Math.PI+.64,.27],driver:[-Math.PI/2,.19],cabin:[-Math.PI+.18,1.15],orbit:[-.70,.28]};
function fixture(width=390,height=340){
 function vector(){return {x:0,y:0,z:0,set(x,y,z){Object.assign(this,{x,y,z});}};}
 const p={width,height,rig:{fitPoints:points},controls:{target:vector()},last:[null,0],reducedMotion:{matches:false},
  camera:{fov:32,zoom:1,position:vector(),lookAt(){},updateProjectionMatrix(){}},
  select(view){this.view=view;[this.yaw,this.pitch]=presets[view]||camera.detailPreset(view);this.zoom=view==='cabin'?1.12:1;},
  positionCamera(yaw,pitch,radius){
   this.presented={yaw,pitch,radius};
   camera.positionCamera(this,yaw,pitch,radius);
  }};
 p.select('front');p.positionCamera(p.yaw,p.pitch,camera.cameraDistance(p));
 return p;
}
function assertVisible(p){
 const {yaw,pitch,radius}=p.presented;
 const x=Math.sin(yaw),z=Math.cos(yaw),c=Math.cos(pitch),s=Math.sin(pitch);
 const tangent=Math.tan(p.camera.fov*Math.PI/360);
 for(const pt of points){
  const y=pt.y-.72,along=pt.x*x-pt.z*z;
  const height=(radius-along*c-y*s)*tangent;
  assert.ok(Math.abs(pt.x*z+pt.z*x)<height*p.width/p.height*.91);
  assert.ok(Math.abs(y*c-along*s)<height*.83);
 }
}

test('exterior views and shortest camera paths keep the full trunk envelope in frame',()=>{
 for(const size of shapes){
  const p=fixture(...size);
  assertVisible(p);
  for(const view of ['rear','driver','front','driver','rear','front']){
   p.select(view);
   p.tween=camera.startCameraMove(p,100);
   assert.ok(Math.abs(p.tween.turn)<=Math.PI);
   const duration=p.tween.duration;
   for(let i=0;i<=20;i++){
    const moving=camera.advanceCameraMove(p,100+duration*i/20+1e-6);
    assert.equal(moving,i<20);assertVisible(p);
   }
   assert.equal(p.tween,null);
   assert.equal(p.presented.radius,camera.cameraDistance(p));
  }
 }
});

test('a full orbit keeps a constant fitted distance and reuses its fit until the viewport changes',()=>{
 let reads=0;
 const p=fixture();p.select('orbit');
 p.rig.fitPoints=new Proxy(points,{get(target,key){if(key==='0')reads++;return target[key];}});
 for(const size of shapes){
  [p.width,p.height]=size;
  const before=reads,d=camera.cameraDistance(p);
  for(let i=0;i<360;i++){
   p.yaw=camera.orbitYaw(i*Math.PI/180/.12,false);
   assert.equal(camera.cameraDistance(p),d);
   p.positionCamera(p.yaw,p.pitch,d);assertVisible(p);
  }
  assert.equal(reads,before+1);
  p.zoom=1.4;assert.equal(camera.cameraDistance(p),Math.max(3.7,d/1.4));p.zoom=1;
 }
});

test('a preset change starts at the actual pinch or interrupted pose, including across the yaw seam',()=>{
 const p=fixture();
 p.positionCamera(Math.PI-.03,.51,3.71);
 const initial={...p.camera.position};
 p.select('rear');p.tween=camera.startCameraMove(p,40);
 assert.ok(p.tween.turn>0&&p.tween.turn<.7);
 camera.advanceCameraMove(p,40);
 for(const axis of ['x','y','z'])assert.ok(Math.abs(p.camera.position[axis]-initial[axis])<1e-10);
 camera.advanceCameraMove(p,140);
 const current={...p.camera.position};
 p.select('driver');p.tween=camera.startCameraMove(p,140);camera.advanceCameraMove(p,140);
 for(const axis of ['x','y','z'])assert.ok(Math.abs(p.camera.position[axis]-current[axis])<1e-10);
 p.width=320;p.height=568;
 camera.advanceCameraMove(p,1200);assertVisible(p);
});

test('intermediate orientations reuse the endpoint and changes to projection or geometry refit it',()=>{
 let reads=0;
 const p=fixture();
 p.rig.fitPoints=new Proxy(points,{get(target,key){if(key==='0')reads++;return target[key];}});
 p.select('rear');p.tween=camera.startCameraMove(p,0);
 const fitted=camera.cameraDistance(p),before=reads;
 for(const now of [50,100,150])camera.advanceCameraMove(p,now);
 assert.equal(reads,before+3,'Only the three intermediate orientations need another scan');
 p.camera.fov=24;
 const narrow=camera.cameraDistance(p);
 assert.ok(narrow>fitted);
 p.rig.fitPoints=points.concat({x:3.8,y:.72,z:1});
 assert.ok(camera.cameraDistance(p)>narrow);
});

test('orbit joins the latest show time, without a long turn or automatic motion under reduced motion',()=>{
 const p=fixture();
 p.select('orbit');p.last[1]=26;
 p.tween=camera.startCameraMove(p,0);
 const initialTurn=p.tween.turn;
 p.last[1]=26.5;camera.advanceCameraMove(p,320);
 assert.ok(Math.abs(p.tween.turn-initialTurn-.06)<1e-9);
 p.last[1]=29;assert.equal(camera.advanceCameraMove(p,1000),false);
 assert.equal(p.presented.yaw,camera.orbitYaw(29,false));
 p.reducedMotion.matches=true;p.tween=camera.startCameraMove(p,1100);
 assert.equal(camera.advanceCameraMove(p,1100),false);
 assert.equal(p.presented.yaw,camera.orbitYaw(300,true));
 assert.equal(p.presented.yaw,camera.orbitYaw(0,true));
});

// Bounds measured on the driver-side Highland meshes. Include each housing
// and the raised flap so a product shot remains useful on narrow screens.
const inspections={
 headlamp:[[-.839,.592,-2.219],[-.456,.71,-1.744]],
 taillamp:[[-.769,.796,2.042],[-.40,.919,2.211]],
 fascia:[[-.582,.334,2.219],[-.299,.382,2.317]],
 wheel:[[-.921,0,-1.827],[-.675,.69,-1.137]],
 port:[[-.91,.789,1.77],[-.70,1.10,2.043]]
};
for(const [left,right] of [['headlamp','rightHeadlamp'],['taillamp','rightTaillamp'],['fascia','rightFascia']]){
 inspections[right]=inspections[left].map(([x,y,z])=>[-x,y,z]);
}
function visibleDetail(p){
 const [low,high]=inspections[p.view],focus=p.controls.target;
 const {yaw,pitch,radius}=p.presented,sy=Math.sin(yaw),cy=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch);
 const tan=Math.tan(p.camera.fov*Math.PI/360)/p.camera.zoom;
 let coverage=0;
 for(let i=0;i<8;i++){
  const x=(i&1?low:high)[0]-focus.x,y=(i&2?low:high)[1]-focus.y,z=(i&4?low:high)[2]-focus.z;
  const along=x*sy-z*cy,halfHeight=(radius-y*sp-along*cp)*tan;
  const u=Math.abs(x*cy+z*sy)/halfHeight*p.height/p.width,v=Math.abs(y*cp-along*sp)/halfHeight;
  assert.ok(u<=.95&&v<=.86,p.view+' at '+p.width+' x '+p.height+' exceeds clear image '+u+', '+v);
  coverage=Math.max(coverage,u,v);
 }
 assert.ok(coverage>.50,p.view+' detail too small');
}

test('the optic, wheel and port close-ups fit their geometry and reframe for rotation',()=>{
 assert.equal(camera.detailPreset('__proto__'),null);
 const p=fixture();
 p.reducedMotion.matches=true;
 for(const name of Object.keys(inspections)){
  p.select(name);p.tween=camera.startCameraMove(p,0);
  assert.equal(camera.advanceCameraMove(p,0),false);
  for(const [width,height] of shapes){
   p.width=width;p.height=height;
   p.positionCamera(p.yaw,p.pitch,camera.cameraDistance(p));
   assert.ok(p.camera.zoom>1);
   visibleDetail(p);
  }
 }
});

test('detail moves clear the vehicle, preserve an interrupted pinch and return to the wide orbit',()=>{
 const p=fixture();
 for(const view of ['headlamp','rightHeadlamp','rightTaillamp','taillamp','cabin','wheel','port','fascia','rightFascia','front','wheel','orbit']){
  p.select(view);p.tween=camera.startCameraMove(p,0);
  const duration=p.tween.duration;
  for(let i=0;i<=24;i++){
   camera.advanceCameraMove(p,duration*i/24+1e-6);
   const {x,y,z}=p.camera.position;
   assert.ok(Math.hypot(x,y-.72,z)>3.69);
   assert.ok(p.camera.zoom>=1);
   const f=p.controls.target;
   assert.ok(p.controls.minDistance-Math.hypot(f.x,f.y-.72,f.z)>=3.699);
  }
  if(!camera.detailPreset(view)){
   assert.equal(p.controls.minDistance,3.7);
   assert.equal(p.camera.zoom,1);
   if(view!=='cabin')assertVisible(p);
   continue;
  }
  // Pinch and rotate around the selected focal point before switching.
  p.positionCamera(p.yaw+.13,p.pitch,p.controls.minDistance);
  p.select('driver');p.tween=camera.startCameraMove(p,100);
  camera.advanceCameraMove(p,260);
  const before={...p.camera.position},zoom=p.camera.zoom;
  p.select(view);p.tween=camera.startCameraMove(p,260);
  camera.advanceCameraMove(p,260);
  for(const axis of ['x','y','z'])assert.ok(Math.abs(p.camera.position[axis]-before[axis])<1e-10);
  assert.equal(p.camera.zoom,zoom);
 }
});

test('resetting a detail after manual inspection keeps the same optical zoom',()=>{
 const p=fixture();
 p.select('rightTaillamp');p.tween=camera.startCameraMove(p,0);
 camera.advanceCameraMove(p,1000);
 const zoom=p.camera.zoom;
 p.positionCamera(p.yaw+.36,p.pitch,p.controls.minDistance);
 p.tween=camera.startCameraMove(p,1000);
 camera.advanceCameraMove(p,1000+p.tween.duration/2);
 assert.equal(p.camera.zoom,zoom);
});

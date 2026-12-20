'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const file=require.resolve('../web/preview/src/camera-path.js');
const camera=vm.runInNewContext(fs.readFileSync(file,'utf8').replace(/^export /gm,'')+
 '\n({cameraDistance,startCameraMove,advanceCameraMove,orbitYaw})',{}, {filename:file});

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
const presets={front:[-.70,.24],rear:[Math.PI+.64,.27],driver:[-Math.PI/2,.19],orbit:[-.70,.28]};
function fixture(width=390,height=340){
 const p={width,height,rig:{fitPoints:points},camera:{fov:32},last:[null,0],reducedMotion:{matches:false},
  select(view){this.view=view;[this.yaw,this.pitch]=presets[view];this.zoom=1;},
  positionCamera(yaw,pitch,radius){
   this.presented={yaw,pitch,radius};
   const d=radius*Math.cos(pitch);
   this.camera.position={x:d*Math.sin(yaw),y:.72+radius*Math.sin(pitch),z:-d*Math.cos(yaw)};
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

'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

function load(name,methods,globals={}){
 const filename=path.join(__dirname,'../web/preview/src',name+'.js');
 const source=fs.readFileSync(filename,'utf8').replace(/^import .*;\s*$/gm,'').replace(/^export /gm,'');
 return vm.runInNewContext(source+'\n({'+methods+'})',globals,{filename});
}

const {cutList,directorPose}=load('director','cutList,directorPose');
function fixture(){
 const show={duration:18,stepMs:20,frameCount:900,channelCount:200,stats:{bpm:120},
  frames:new Uint8Array(900*200),
  sections:[{start:0,energy:.9},{start:4.4,energy:.48},{start:11,energy:.87}],
  choreography:{phrases:[{start:3.6},{start:4.4},{start:7.8}],impacts:[{time:3.3,strength:1}]}};
 for(let f=0;f<900;f++)show.frames[f*200+(f<220?0:24)]=255;
 return show;
}

test('Director cuts on section entrances and follows actual front and rear commands',()=>{
 const show=fixture(),original=show.frames.slice();
 const shots=cutList(show);
 assert.equal(shots[0].angle,'nose');
 assert.equal(shots[0].end,4.4);
 assert.equal(shots[1].angle,'tail');
 assert.equal(shots.at(-1).end,18);
 assert.ok(shots.some(x=>x.start===11));
 assert.ok(shots.every((v,i)=>v.end-v.start>=2.3&&v.start===(shots[i-1]?.end||0)));
 assert.equal(shots,cutList(show));
 assert.deepEqual(show.frames,original);
 const lid=fixture();lid.movements=[{outputId:'trunk',start:1,end:4}];
 assert.equal(cutList(lid)[0].angle,'tail');
});

test('A long trunk command cannot hide front lighting or take over every shot',()=>{
 const show=fixture();
 for(let f=0;f<900;f++){show.frames[f*200]=255;show.frames[f*200+24]=0;}
 show.movements=[{outputId:'trunk',start:.8,end:15}];
 const shots=cutList(show);
 assert.equal(shots[0].angle,'tail');
 assert.equal(shots[1].angle,'nose');
 assert.equal(shots.filter(s=>s.angle==='tail').length,1);
 const near=fixture();
 near.movements=[{outputId:'trunk',start:4.391,end:9}];
 assert.equal(cutList(near)[0].angle,'nose');
});

test('Director is seek deterministic, ignores wall time and holds still for reduced motion',()=>{
 const show=fixture(),first=directorPose(show,.501);
 for(const t of [1.7,3,4.4,4.403,12,18]){
  const pose=directorPose(show,t);
  assert.ok(pose.zoom<=1&&pose.zoom>.85&&pose.pitch>0&&Number.isFinite(pose.yaw));
  assert.notDeepEqual(pose,first);
  assert.deepEqual(directorPose(show,t,true),directorPose(show,0,true));
 }
 assert.deepEqual(directorPose(show,.501),first);
 assert.deepEqual(directorPose(show,0,true),directorPose(null,12));
 assert.deepEqual(directorPose(show,Number.NaN),directorPose(show,0));
 assert.equal(cutList({frameCount:1,stepMs:15,frames:new Uint8Array(200)}).length,1);
});

test('Local wraps accept raster dimensions and reject malformed or oversize files before decoding',async()=>{
 let decoded=0;
 const {rasterSize,loadWrap}=load('wrap','rasterSize,loadWrap',{Blob,createImageBitmap(){decoded++;}});
 const png=new Uint8Array([137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82,0,0,8,0,0,0,4,0]);
 assert.deepEqual([...rasterSize(png.buffer)],[2048,1024]);
 const jpg=new Uint8Array([255,216,255,224,0,4,40,0,255,192,0,11,8,2,0,4,0,1,1,17,0]);
 assert.deepEqual([...rasterSize(jpg.buffer)],[1024,512]);
 const webp=new Uint8Array([82,73,70,70,40,0,0,0,87,69,66,80,86,80,56,88,10,0,0,0,0,0,0,0,255,3,0,255,1,0]);
 assert.deepEqual([...rasterSize(webp.buffer)],[1024,512]);
 assert.throws(()=>rasterSize(png.slice(0,20).buffer),/PNG/);
 assert.throws(()=>rasterSize(jpg.slice(0,15).buffer),/JPEG/);
 png[18]=64;
 await assert.rejects(()=>loadWrap(new Blob([png]),{}),/32 megapixels/);
 await assert.rejects(()=>loadWrap(new Blob(['<svg/>']),{}),/PNG/);
 await assert.rejects(()=>loadWrap('https://example.invalid/wrap.png',{}),/up to 16 MB/);
 assert.equal(decoded,0);
});

test('Wrap downsampling fits the texture budget even when nearest rounding would exceed it',async()=>{
 const png=Uint8Array.from([137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82,0,0,0,0,0,0,0,0]);
 const dimensions=new DataView(png.buffer);
 const {loadWrap}=load('wrap','loadWrap',{Blob,Texture:class{constructor(image){this.image=image;}},SRGBColorSpace:'srgb',
  createImageBitmap:async(_blob,options)=>({width:options.resizeWidth,height:options.resizeHeight})});
 for(const [w,h] of [[6200,4150],[3675,5512],[8192,1024]]){
  dimensions.setUint32(16,w);dimensions.setUint32(20,h);
  const {image}=await loadWrap(new Blob([png]),{capabilities:{maxTextureSize:4096,getMaxAnisotropy:()=>16}});
  assert.ok(image.width*image.height<=8388608);
  assert.ok(Math.max(image.width,image.height)<=4096);
  assert.ok(Math.abs(image.width/image.height-w/h)<.001);
 }
});

test('Movie frames use exact dimensions and show time then restore live resources after interruption',()=>{
 const rendered=[],samples=[],calls=[];
 const show=fixture();
 const {captureFrames}=load('capture','captureFrames',{cancelAnimationFrame:id=>calls.push(id),
  window:{ShowEngine:{stateAt:(current,time)=>{assert.equal(current,show);return {time};}}}});
 const gl={MAX_VIEWPORT_DIMS:1,getParameter:k=>k===1?[8192,8192]:8192,NO_ERROR:0,getError:()=>0,isContextLost:()=>false};
 const renderer={getContext:()=>gl,getPixelRatio:()=>1.25,shadowMap:{},info:{reset(){}},
  setDrawingBufferSize(w,h,ratio){gl.drawingBufferWidth=w*ratio;gl.drawingBufferHeight=h*ratio;}};
 const target=()=>({samples:4,dispose(){}}),vector=()=>({clone:()=>vector(),copy(){}});
 const p={loaded:true,width:400,height:320,canvas:{},_raf:123,effectiveQuality:'balanced',
  _cutaway:false,view:'front',last:[null,.5],renderer,controls:{target:vector(),enabled:true,minDistance:3.7},
  camera:{aspect:1.25,clone(){return {aspect:this.aspect};},copy(c){Object.assign(this,c);},updateProjectionMatrix(){}},
  composer:{renderTarget1:target(),renderTarget2:target(),setPixelRatio(){},setSize(){},render(dt){rendered.push(dt);}},
  bloom:{},fxaa:{},floor:{reflection:{invalidate(){},update(){}}},rig:{setCutaway(){}},
  key:{shadow:{mapSize:{x:512,set(w){this.x=w;}}}},
  applyState(data,t){assert.equal(data.time,t);samples.push(t);},configureSampling(){},positionCamera(){},resize(){},requestDraw(){}};
 const options={width:3840,height:2160,show,view:'director'},select=v=>{p.view=v;};
 const capture=captureFrames(p,options,select);
 assert.deepEqual(calls,[123]);
 assert.equal(p.controls.enabled,false);
 assert.equal(p.view,'director');
 assert.equal(p.camera.aspect,16/9);
 assert.equal(p.composer.renderTarget1.samples,0);
 assert.equal(p.composer.renderTarget2.samples,0);
 assert.deepEqual([gl.drawingBufferWidth,gl.drawingBufferHeight],[3840,2160]);
 assert.throws(()=>captureFrames(p,options,select),/unavailable/);
 for(const t of [0,.5,1.25,.5])assert.equal(capture.draw(t),p.canvas);
 assert.deepEqual(samples,[0,.5,1.25,.5]);assert.deepEqual(rendered,[0,0,0,0]);
 assert.throws(()=>capture.draw(-1),/outside/);
 p.lost=true;
 assert.throws(()=>capture.draw(0),/interrupted/);
 capture.close();capture.close();
 assert.equal(p.controls.enabled,true);
 assert.equal(p.camera.aspect,1.25);
 assert.equal(p.view,'front');
 assert.equal(p.effectiveQuality,'balanced');
 assert.equal(p.key.shadow.mapSize.x,512);
 assert.deepEqual([gl.drawingBufferWidth,gl.drawingBufferHeight],[500,400]);
 p.lost=false;
 assert.throws(()=>capture.draw(1),/interrupted/);
 assert.throws(()=>captureFrames(p,{...options,width:4000},select),/resolution/);
 assert.throws(()=>captureFrames(p,options,()=>{}),/valid camera/);
 assert.equal(p._capture,null);
});

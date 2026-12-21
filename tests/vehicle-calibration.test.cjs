'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../web/vehicle-calibration.js'),E=require('../web/engine/show-engine.js');
const samples=(test,fn,hz=50)=>Array.from({length:test.duration*hz},(_,i)=>({t:i/hz,...fn(i/hz)}));
const lamp=(test,latency=.1)=>samples(test,t=>{
 let v=20+Math.cos(t*44);
 for(const {at,length,ramp} of test.commands){
  const x=t-at-latency;
  if(ramp)v+=150*Math.max(0,Math.min(1,2*x,2*(length+.5-x)));
  else if(x>=-1e-7&&x<length-1e-7)v+=150;
 }
 return {v};
});
function audio(id){
 const wav=C.files(id)[1][1],raw=new Int16Array(wav.buffer,44),data=new Float32Array(44100+raw.length/2);
 for(let i=0;i<data.length;i++)data[i]=.005*Math.sin(i*.49)+(raw[(i-44100)*2]||0)/65536;
 return data;
}
test('Each optical test exports a bounded, validated single-output show with three audio markers',()=>{
 assert.throws(()=>C.files('unknown'));
 for(const output of C.outputs){
  const p=C.plan(output.id),[[seq,f],[wav,w]]=C.files(output.id),v=new DataView(f.buffer);
  assert.equal(seq,'LightShow/lightshow.fseq');assert.equal(wav,'LightShow/lightshow.wav');
  assert.equal(w.length,44+176400*p.duration);assert.ok(f.length+w.length+512<5*1024*1024);
  assert.equal(v.getUint32(10,true),200);assert.equal(v.getUint32(14,true),50*p.duration);assert.equal(f[18],20);
  const frames=f.slice(v.getUint16(4,true)),active=new Set();
  for(let i=0;i<frames.length;i++)if(frames[i])active.add(1+i%200);
  assert.deepEqual([...active],output.channels);
  assert.ok(!frames.slice(-200).some(Boolean));
  if(p.spec)for(const [i,cmd] of p.commands.entries()){
   const open=i===p.spec.home;
   assert.equal(frames[Math.round(cmd.at*50)*200+p.spec.channel-1],open?63:191);
  }
 }
});
test('Three-tone alignment detects pad, wrong output, missing or repeated signal',()=>{
 const a=audio('left-outer'),p=C.plan('left-outer');
 assert.ok(Math.abs(C.locate(a,44100,p)-1)<.011);
 assert.throws(()=>C.locate(a,44100,C.plan('right-outer')),/match/);
 assert.throws(()=>C.locate(new Float32Array(a.length),44100,p),/match/);
 const b=new Float32Array(a.length*2);b.set(a);b.set(a,a.length);
 assert.throws(()=>C.locate(b,44100,p),/match/);
});
test('Optical lamp estimate reports repeatable response and the measured 10–90% ramp span',()=>{
 const test=C.plan('left-inner'),r=C.measure(test,lamp(test));
 assert.deepEqual(r.entry,{activationLatencyMs:90,deactivationLatencyMs:90});
 assert.ok(Math.abs(r.pulses[3].up-400)<=10);
 assert.ok(Math.abs(r.pulses[3].down-400)<=10);
 assert.doesNotThrow(()=>E.getCapabilities().normalizePerceptualCalibration({enabled:true,outputs:{[test.id]:r.entry},calibrationId:'test'}));
});
test('Truncation, no contrast, delayed and inconsistent flashes do not create measurements',()=>{
 const p=C.plan('left-outer');
 assert.throws(()=>C.measure(p,lamp(p).slice(0,-20)));
 assert.throws(()=>C.measure(p,samples(p,()=>({v:30}))));
 assert.throws(()=>C.measure(p,lamp(p,.42)));
 assert.throws(()=>C.measure(p,lamp(p).map(row=>row.t>4&&row.t<6?{...row,v:20}:row)));
});
test('Motion timing uses both resting poses, preserves travel floors and requires return',()=>{
 for(const id of ['mirrorL','trunk','windowFL','charge']){
  const p=C.plan(id),a=p.commands[0].at,b=p.commands[1].at;
  const pixels=x=>Uint8Array.of(30+x*120,160-x*110);
  const motion=samples(p,t=>({pixels:pixels(Math.max(0,Math.min(1,t-a-.1,b+1.2-t)))}),25);
  const entry=C.measure(p,motion).entry;
  assert.equal(entry.openTravelMs,p.spec.travel*1000);assert.equal(entry.closeTravelMs,p.spec.closeTravel*1000);
  assert.ok(entry.activationLatencyMs>0&&entry.deactivationLatencyMs>0);
  assert.throws(()=>C.measure(p,motion.map(r=>r.t>b?{...r,pixels:pixels(1)}:r)),/return/);
  assert.throws(()=>C.measure(p,motion.map(r=>({...r,pixels:pixels(0)}))),/return/);
 }
});

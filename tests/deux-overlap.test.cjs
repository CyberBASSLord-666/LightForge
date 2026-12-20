'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {setImmediate:yieldTurn}=require('node:timers/promises');
const Deux=require('../web/analysis/separator-deux.js');
const manifest=require('../web/analysis/models/deux/manifest.json');
const STRIDE=220500,CORE=441000,HALO=66150,SAMPLES=573300;
const roles=['vocals','accompaniment'];
const read=Object.assign(async()=>assert.fail('A cached passage read the source'),{immutableSource:true});
const bytes=pcm=>Buffer.from(pcm.buffer,pcm.byteOffset,pcm.byteLength);

// Different, non-constant values on both sides of the seam expose changes
// to either the sample offsets or the precision/order of the crossfade.
function passage(index){
 return roles.map((_,role)=>{
  const data=new Float32Array(SAMPLES);
  for(let i=0;i<SAMPLES;i++)data[i]=((i*7919+index*5261+role*1931)%65521-32760)/32768;
  return data;
 });
}
function reference(previous,current,count){
 const core=current.slice(HALO,HALO+count);
 if(previous)for(let i=0;i<STRIDE;i++){
  const w=.5-.5*Math.cos(Math.PI*(i+.5)/STRIDE);
  core[i]=previous[HALO+STRIDE+i]*(1-w)+core[i]*w;
 }
 return core;
}

for(const total of [1,CORE,CORE+1,CORE+3*STRIDE,CORE+3*STRIDE+137]){
 test('Deux overlap preserves exact PCM and independent ownership for '+total+' samples',async t=>{
  t.mock.method(globalThis,'fetch',async()=>({json:async()=>manifest}));
  let input,previous,emitted=0,chunks=0,consuming=false;
  const progress=[];
  const checkpoint={async readFloats(key){
   assert.equal(consuming,false);
   assert.equal(key,'deux-'+emitted);
   input=passage(chunks);
   return input;
  }};
  const separator=await Deux.create({ort:{},baseUrl:'https://models.invalid/',checkpoint});
  t.after(()=>separator.release());
  const result=await separator.process(read,total,async chunk=>{
   consuming=true;
   assert.equal(chunk.startSample,emitted);
   assert.equal(chunk.sampleRate,44100);
   const count=total-emitted>CORE?STRIDE:total-emitted;
   const transferred=structuredClone(chunk,{transfer:roles.map(role=>chunk[role].buffer)});
   await yieldTurn();
   assert.equal(progress.filter(p=>p.checkpointSaved).length,chunks);
   const original=passage(chunks);
   for(const [channel,role] of roles.entries()){
    assert.ok(bytes(input[channel]).equals(bytes(original[channel])),'Checkpoint changed');
    assert.ok(bytes(transferred[role]).equals(bytes(reference(previous?.[channel],original[channel],count))),role);
    // Neither the callback nor the checkpoint owns the next overlap.
    input[channel].fill(NaN);
    transferred[role].fill(NaN);
   }
   previous=original;
   consuming=false;
   emitted+=count;
   chunks++;
  },p=>progress.push(p));
  assert.equal(emitted,total);
  assert.equal(result.chunks,chunks);
  assert.equal(result.restoredPassages,chunks);
  assert.equal(progress.at(-1).progress,1);
  assert.equal(progress.at(-1).passagesCompleted,chunks);
 });
}

test('Closing during a delayed final chunk cannot report successful completion',async t=>{
 t.mock.method(globalThis,'fetch',async()=>({json:async()=>manifest}));
 const checkpoint={readFloats:async()=>passage(0)},progress=[];
 const separator=await Deux.create({ort:{},baseUrl:'https://models.invalid/',checkpoint});
 await assert.rejects(separator.process(read,CORE+1,async chunk=>{
  if(chunk.startSample){await yieldTurn();await separator.release();}
 },p=>progress.push(p)),/closed/);
 assert.deepEqual(progress.filter(p=>p.checkpointSaved).map(p=>p.passagesCompleted),[1]);
});

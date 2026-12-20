'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const root=path.resolve(__dirname,'..');require(root+'/web/analysis/dsp.js');
const Deux=require(root+'/web/analysis/separator-deux.js');
const Reader=require(root+'/web/analysis/wav-reader.js');
const manifest=JSON.parse(fs.readFileSync(root+'/web/analysis/models/deux/manifest.json'));
const RATE=44100,SAMPLES=573300,HALO=66150,STRIDE=220500,CORE=441000;
global.fetch=async()=>({json:async()=>manifest});
const ort={InferenceSession:{create(){throw Error('Native analysis must never load a WASM model.');}}};
function source(total){const read=async(start,count)=>[0,1].map(channel=>{
 const out=new Float32Array(count);for(let i=Math.max(0,-start);i<Math.min(count,total-start);i++)out[i]=Math.sin((start+i)*.003)*(channel?.25:.5);return out;
});read.immutableSource=true;return read;}
function fakeNative(total,calls,budgets=[]){const read=source(total);return async(start,progress,remainingUseful)=>{calls.push(start);budgets.push(remainingUseful);const channels=await read(start,SAMPLES);return{vocals:channels[0],accompaniment:channels[1]};};}

test('native passages retain source clock, reuse completed work and report durable progress',async()=>{
 const total=CORE+STRIDE+17,calls=[],budgets=[],records=new Map(),progress=[],output=[];
 const checkpoint={readFloats:async key=>records.get(key),writeFloats:async(key,arrays)=>records.set(key,arrays.map(a=>a.slice()))};
 let separator=await Deux.create({ort,baseUrl:'https://models.invalid/',checkpoint,nativePredict:fakeNative(total,calls,budgets)});
 const result=await separator.process(source(total),total,c=>output.push(c),p=>progress.push(p));await separator.release();
 assert.deepEqual(calls,[-HALO,STRIDE-HALO,2*STRIDE-HALO]);assert.equal(result.chunks,3);assert.equal(result.restoredPassages,0);assert.equal(result.runtime,'onnxruntime-android-cpu');
 assert.deepEqual(budgets,[3,2,1]);
 assert.equal(output.reduce((n,c)=>n+c.vocals.length,0),total);let emitted=0;
 for(const chunk of output){assert.equal(chunk.startSample,emitted);emitted+=chunk.vocals.length;}
 assert.equal(progress.at(-1).passagesCompleted,3);assert.equal(progress.at(-1).passageCount,3);assert.equal(progress.at(-1).checkpointSaved,true);
 for(let i=1;i<progress.length;i++)assert.ok(progress[i].progress>=progress[i-1].progress,'progress must be monotonic');
 separator=await Deux.create({ort,baseUrl:'https://models.invalid/',checkpoint,nativePredict:()=>{throw Error('A restored passage ran twice.');}});
 let at=0;const restored=await separator.process(source(total),total,chunk=>{assert.deepEqual(chunk.vocals,output[at].vocals);assert.deepEqual(chunk.accompaniment,output[at++].accompaniment);});await separator.release();
 assert.equal(restored.restoredPassages,3);assert.equal(at,3);
});

test('a failed passage leaves prior checkpoints reusable without committing partial output',async()=>{
 const total=CORE+10,calls=[],records=new Map(),checkpoint={readFloats:async key=>records.get(key),writeFloats:async(key,arrays)=>records.set(key,arrays)};
 let emitted=0;
 const good=fakeNative(total,calls);let separator=await Deux.create({ort,baseUrl:'https://models.invalid/',checkpoint,nativePredict:async start=>{if(start>=0)throw Error('Android interrupted the passage');return good(start);}});
 await assert.rejects(separator.process(source(total),total,c=>emitted+=c.vocals.length),/interrupted/);await separator.release();
 assert.equal(emitted,STRIDE);assert.equal(records.size,1);
 const resumed=[],budgets=[];separator=await Deux.create({ort,baseUrl:'https://models.invalid/',checkpoint,nativePredict:fakeNative(total,resumed,budgets)});
 const result=await separator.process(source(total),total,()=>{});await separator.release();
 assert.deepEqual(resumed,[STRIDE-HALO]);assert.equal(result.restoredPassages,1);
 assert.deepEqual(budgets,[1],'Restored work cannot amortize calibration');
});

test('malformed native or cached audio is never exported or accepted as completed',async()=>{
 const read=source(RATE),invalid=new Float32Array(SAMPLES);invalid[HALO]=NaN;let emitted=0;
 let separator=await Deux.create({ort,baseUrl:'https://models.invalid/',nativePredict:async()=>({vocals:invalid,accompaniment:new Float32Array(SAMPLES)})});
 await assert.rejects(separator.process(read,RATE,()=>emitted++),/invalid passage audio/);await separator.release();assert.equal(emitted,0);
 const calls=[];separator=await Deux.create({ort,baseUrl:'https://models.invalid/',checkpoint:{readFloats:async()=>[invalid,new Float32Array(SAMPLES)],writeFloats:async()=>{}},nativePredict:fakeNative(RATE,calls)});
 const result=await separator.process(read,RATE,()=>{});await separator.release();assert.deepEqual(calls,[-HALO]);assert.equal(result.restoredPassages,0);
});

test('checkpoint commit failure preserves retry semantics and does not emit its passage',async()=>{
 const calls=[];let emitted=0;const separator=await Deux.create({ort,baseUrl:'https://models.invalid/',checkpoint:{readFloats:async()=>null,writeFloats:async()=>{throw Error('Storage is full');}},nativePredict:fakeNative(RATE,calls)});
 await assert.rejects(separator.process(source(RATE),RATE,()=>emitted++),/Storage is full/);await separator.release();assert.equal(emitted,0);
});

test('silence and released separators never start expensive model inference',async()=>{
 const separator=await Deux.create({ort,baseUrl:'https://models.invalid/',nativePredict:()=>{throw Error('Silence started inference');}});
 const result=await separator.process(async()=>[new Float32Array(SAMPLES),new Float32Array(SAMPLES)],RATE,chunk=>assert.ok(chunk.vocals.every(x=>x===0)));
 assert.equal(result.chunks,1);await separator.release();await separator.release();
 await assert.rejects(separator.process(source(RATE),RATE,()=>{}),/closed/);
});

test('native budget excludes restored and silent future passages before the first inference',async()=>{
 const total=CORE+STRIDE*3+17,calls=[],budgets=[],records=new Map(),read=source(total),reads=[];
 records.set('deux-'+STRIDE*3,[new Float32Array(SAMPLES),new Float32Array(SAMPLES)]);
 const separator=await Deux.create({ort,baseUrl:'https://models.invalid/',checkpoint:{readFloats:async key=>records.get(key),writeFloats:async(key,value)=>records.set(key,value)},nativePredict:fakeNative(total,calls,budgets)});
 const readPassage=async(start,count)=>{reads.push(start);return start===STRIDE-HALO?[new Float32Array(count),new Float32Array(count)]:read(start,count);};readPassage.immutableSource=true;
 const result=await separator.process(readPassage,total,()=>{});
 await separator.release();
 assert.deepEqual(calls,[-HALO,STRIDE*2-HALO,STRIDE*4-HALO]);assert.deepEqual(budgets,[3,2,1]);assert.equal(result.restoredPassages,1);
 assert.equal(reads.filter(start=>start===STRIDE*3-HALO).length,0,'Verified restored audio needs no source read');
 for(const index of [0,1,2,4])assert.equal(reads.filter(start=>start===STRIDE*index-HALO).length,1,'Uncached audio is decoded and scanned once');
});

test('a checkpoint lost after calibration falls back to a fresh source read',async()=>{
 const total=CORE+1,read=source(total),reads=[],budgets=[],calls=[];
 const cached=[new Float32Array(SAMPLES),new Float32Array(SAMPLES)];let firstRead=true;
 const checkpoint={readFloats:async key=>{
  if(key==='deux-0'&&firstRead){firstRead=false;return cached;}
  return null;
 },writeFloats:async()=>{}};
 const separator=await Deux.create({ort,baseUrl:'https://models.invalid/',checkpoint,nativePredict:fakeNative(total,calls,budgets)});
 const readPassage=async(start,count)=>{reads.push(start);return read(start,count);};readPassage.immutableSource=true;
 const result=await separator.process(readPassage,total,()=>{});
 await separator.release();
 assert.equal(result.restoredPassages,0);
 assert.deepEqual(reads,[STRIDE-HALO,-HALO]);
 assert.deepEqual(calls,[-HALO,STRIDE-HALO]);
 assert.deepEqual(budgets,[2,1]);
});

test('a checkpoint completed after calibration takes precedence over planned inference',async()=>{
 const read=source(RATE),reads=[],cached=[new Float32Array(SAMPLES).fill(.25),new Float32Array(SAMPLES).fill(-.25)];let count=0;
 const checkpoint={readFloats:async()=>++count===1?null:cached,writeFloats:async()=>assert.fail('Restored passage was rewritten')};
 const separator=await Deux.create({ort,baseUrl:'https://models.invalid/',checkpoint,nativePredict:()=>assert.fail('Completed passage ran inference')});
 const readPassage=async(start,n)=>{reads.push(start);return read(start,n);};readPassage.immutableSource=true;
 const output=[];const result=await separator.process(readPassage,RATE,c=>output.push(c));
 await separator.release();
 assert.equal(result.restoredPassages,1);assert.deepEqual(reads,[-HALO]);
 assert.ok(output[0].vocals.every(x=>x===.25));assert.ok(output[0].accompaniment.every(x=>x===-.25));
});

test('restored WASM passage does not decode source or initialize model',async()=>{
 const cached=[new Float32Array(SAMPLES).fill(.125),new Float32Array(SAMPLES).fill(-.125)];
 const separator=await Deux.create({ort,baseUrl:'https://models.invalid/',checkpoint:{readFloats:async()=>cached}});
 const read=()=>assert.fail('Restored PCM was decoded');read.immutableSource=true;
 const output=[];const result=await separator.process(read,RATE,c=>output.push(c));
 await separator.release();
 assert.equal(result.restoredPassages,1);assert.equal(output[0].vocals[0],.125);
});

test('unmarked changing source is reread before treating a pre-scan silence as silent',async()=>{
 const silence=[new Float32Array(SAMPLES),new Float32Array(SAMPLES)],active=[new Float32Array(SAMPLES),new Float32Array(SAMPLES)];
 active[0][HALO]=.25;let reads=0,nativeCalls=0;
 const separator=await Deux.create({ort,baseUrl:'https://models.invalid/',nativePredict:async()=>{
  nativeCalls++;return {vocals:new Float32Array(SAMPLES).fill(.375),accompaniment:new Float32Array(SAMPLES).fill(-.125)};
 }});
 const output=[];await separator.process(async()=>++reads===1?silence:active,RATE,c=>output.push(c));
 await separator.release();
 assert.equal(reads,2);assert.equal(nativeCalls,1);assert.equal(output[0].vocals[0],.375);
});

test('unmarked restored work still checks that the source can be read',async()=>{
 const cached=[new Float32Array(SAMPLES),new Float32Array(SAMPLES)];
 const separator=await Deux.create({ort,baseUrl:'https://models.invalid/',checkpoint:{readFloats:async()=>cached}});
 await assert.rejects(separator.process(()=>{throw Error('Audio disappeared');},RATE,()=>{}),/Audio disappeared/);
 await separator.release();
});

test('mixed native, silent, and restored passages preserve exact emitted PCM',async()=>{
 const total=CORE+STRIDE*3+11,reads=[],calls=[],budgets=[],records=new Map();
 records.set('deux-'+STRIDE*3,[new Float32Array(SAMPLES).fill(.625),new Float32Array(SAMPLES).fill(-.375)]);
 const active=[new Float32Array(SAMPLES),new Float32Array(SAMPLES)],silence=[new Float32Array(SAMPLES),new Float32Array(SAMPLES)];
 active[0][HALO]=.25;
 const reader=async(start,count)=>{assert.equal(count,SAMPLES);reads.push(start);return start===STRIDE-HALO?silence:active;};
 reader.immutableSource=true;
 const native=async(start,progress,remainingUseful)=>{
  calls.push(start);budgets.push(remainingUseful);
  const index=(start+HALO)/STRIDE;
  return {vocals:new Float32Array(SAMPLES).fill(.125+index*.125),accompaniment:new Float32Array(SAMPLES).fill(-.25-index*.0625)};
 };
 const checkpoint={readFloats:async key=>records.get(key),writeFloats:async(key,arrays)=>records.set(key,arrays)};
 const separator=await Deux.create({ort,baseUrl:'https://models.invalid/',checkpoint,nativePredict:native});
 const hash=createHash('sha256');let samples=0;
 const result=await separator.process(reader,total,chunk=>{
  assert.equal(chunk.startSample,samples);samples+=chunk.vocals.length;
  for(const role of ['vocals','accompaniment'])hash.update(Buffer.from(chunk[role].buffer,chunk[role].byteOffset,chunk[role].byteLength));
 });
 await separator.release();
 assert.equal(samples,total);assert.equal(result.restoredPassages,1);
 assert.deepEqual(calls,[-HALO,STRIDE*2-HALO,STRIDE*4-HALO]);assert.deepEqual(budgets,[3,2,1]);
 assert.equal(reads.filter(start=>start===STRIDE*3-HALO).length,0);
 for(const index of [0,1,2,4])assert.equal(reads.filter(start=>start===STRIDE*index-HALO).length,1);
 assert.equal(hash.digest('hex'),'6d7552889938d2bc4537db54d0038ea84eab5cc46048b06159e2da18e2815bc2');
});

test('unavailable future budget remains unknown and does not discard successful passage work',async()=>{
 const calls=[],budgets=[],total=CORE+1,read=source(total);let failed=false;
 const separator=await Deux.create({ort,baseUrl:'https://models.invalid/',nativePredict:fakeNative(total,calls,budgets)});
 const result=await separator.process(async(start,count)=>{if(start>=0&&!failed){failed=true;throw Error('Temporary look-ahead read failure');}return read(start,count);},total,()=>{});
 await separator.release();assert.equal(result.chunks,2);assert.deepEqual(budgets,[-1,-1]);
});

test('budget scan preserves cancellation and stops before any native work',async()=>{
 for(const mode of ['abort','release']){
  let reads=0;const separator=await Deux.create({ort,baseUrl:'https://models.invalid/',nativePredict:()=>assert.fail('Cancelled scan entered inference')});
  await assert.rejects(separator.process(async()=>{reads++;if(mode==='release'){await separator.release();return [new Float32Array(SAMPLES),new Float32Array(SAMPLES)];}throw new DOMException('Cancelled','AbortError');},CORE+1,()=>assert.fail('Cancelled scan emitted audio')),mode==='abort'?{name:'AbortError'}:/closed/);
  assert.equal(reads,1);await separator.release();
 }
});

test('pinned native passage preflight uses exact PCM activity and falls back for unsupported layouts',async()=>{
 const total=CORE+STRIDE+17,decoded=[],probes=[],calls=[],budgets=[],read=source(total);
 const pinned=async(start,count)=>{decoded.push(start);return read(start,count);};
 pinned.immutableSource=true;
 pinned.hasPcm16Signal44100=async(start,count,threshold)=>{
  assert.equal(count,SAMPLES);assert.equal(threshold,1e-7);probes.push(start);
  if(start<0)return false;
  return start===STRIDE-HALO?true:null;
 };
 const separator=await Deux.create({ort,baseUrl:'https://models.invalid/',nativePredict:fakeNative(total,calls,budgets)});
 try{
  const result=await separator.process(pinned,total,()=>{});
  assert.equal(result.chunks,3);
  assert.deepEqual(probes,[-HALO,STRIDE-HALO,2*STRIDE-HALO]);
  assert.deepEqual(decoded,[2*STRIDE-HALO]);
  assert.deepEqual(calls,[STRIDE-HALO,2*STRIDE-HALO]);
  assert.deepEqual(budgets,[2,1]);
 }finally{await separator.release();}
});

test('native Studio separation skips the WASM transform workspace',async()=>{
 const original=global.LightForgeDSP.FFT;
 global.LightForgeDSP.FFT=class{constructor(){throw Error('A native passage allocated a WASM FFT');}};
 let separator;
 try{
  separator=await Deux.create({ort,baseUrl:'https://models.invalid/',nativePredict:fakeNative(RATE,[])});
  const result=await separator.process(source(RATE),RATE,()=>{});
  assert.equal(result.runtime,'onnxruntime-android-cpu');
 }finally{
  global.LightForgeDSP.FFT=original;
  await separator?.release();
 }
});

test('WASM process preserves all temporal context and batches only output frames after the last temporal block',async()=>{
 const encode=Deux.Transform.prototype.encode,decode=Deux.Transform.prototype.decode;
 const frames=1301,width=60*256,live=new Set();
 let separator,front,packed,mask,runs=0,decodes=0,sessions=0;
 class Tensor{
  constructor(type,data,dims){this.data=data;this.dims=dims;live.add(this);}
  dispose(){assert.ok(live.delete(this),'double disposal');this.data=null;}
 }
 const runtime={Tensor,InferenceSession:{async create(url){
  assert.equal(++sessions,1,'one live graph');
  const name=new URL(url).pathname.split('/').pop();
  const cropped=name==='block-11-frequency.onnx'||name.startsWith('head-');
  let batch=0;
  return {async release(){
   sessions--;
   if(name!=='front.onnx')assert.equal(batch,cropped?8:name.endsWith('-time.onnx')?15:11,name);
  },async run({input}){
   runs++;
   if(name==='front.onnx'){
    // A subview catches accidental loss of byteOffset when constructing the next input.
    const values=new Float32Array(frames*width+2).subarray(1,-1);
    for(let b=0;b<60;b++)values[b*256]=b+1;
    values[values.length-1]=-7;
    front=new Tensor('float32',values,[1,frames,60,256]);
    return {output:front};
   }
   assert.ok(live.has(front),'using a disposed tensor');
   const data=input.data;
   if(name.endsWith('-time.onnx')){
    packed??=data.buffer;
    assert.equal(data.buffer,packed);
    assert.deepEqual(input.dims,[4,frames,256]);
    for(let i=0;i<4;i++)assert.equal(data[i*frames*256],batch*4+i+1);
    if(batch===14)assert.equal(data.at(-1),-7);
    batch++;
   }else{
    const first=(cropped?144:0)+128*batch++,count=Math.min(128,frames-first);
    assert.equal(data.buffer,front.data.buffer);
    assert.equal(data.byteOffset,front.data.byteOffset+first*width*4);
    assert.equal(data.length,count*width);
    if(first+count===frames)assert.equal(data.at(-1),-7);
    if(name.startsWith('head-')){
     assert.deepEqual(input.dims,[1,count,60,256]);
     const result=new Float32Array(manifest.indices.length*count*2);
     result[0]=decodes+1;result[result.length-1]=-(decodes+1);
     return {output:new Tensor('float32',result)};
    }
    assert.deepEqual(input.dims,[count,60,256]);
   }
   return {output:new Tensor('float32',data,input.dims)};
  }};
 }}};
 try{
  Deux.Transform.prototype.encode=()=>Float32Array.of(.25);
  Deux.Transform.prototype.decode=(spectrum,values,model,coreOnly)=>{
   assert.equal(coreOnly,true);
   assert.equal(sessions,0);assert.equal(spectrum[0],.25);
   mask??=values.buffer;
   assert.equal(values.buffer,mask);decodes++;
   const lastBin=(model.indices.length-1)*frames*2;
   for(let f=144;f<1168;f+=128){
    assert.equal(values[2*f],decodes);
    assert.equal(values[lastBin+2*(f+128)-1],-decodes);
   }
   assert.equal(values[0],0);assert.equal(values.at(-1),0);
   return new Float32Array(SAMPLES).fill(decodes);
  };
  const saved=new Map(),checkpoint={readFloats:async key=>saved.get(key),writeFloats:async(key,pcm)=>saved.set(key,pcm)};
  separator=await Deux.create({ort:runtime,baseUrl:'https://models.invalid/',checkpoint});
  let reads=0,progress=0;
  const result=await separator.process(async()=>{
   // Different guard samples outside the typed views must not affect identity.
   const channels=new Float32Array(SAMPLES*2+2);channels[0]=++reads;
   channels[HALO+1]=.5;channels[SAMPLES+HALO+1]=.75;
   return [channels.subarray(1,SAMPLES+1),channels.subarray(SAMPLES+1,-1)];
  },CORE+STRIDE,chunk=>{
   assert.equal(chunk.vocals[0],1);assert.equal(chunk.accompaniment[0],2);
  },p=>{
   assert.ok(p.progress>=progress&&p.progress<=1);progress=p.progress;
  });
  assert.equal(reads,2);assert.equal(result.restoredPassages,1);assert.equal(saved.size,2);
  assert.equal(progress,1);assert.equal(runs,326);assert.equal(live.size,0);
 }finally{
  Deux.Transform.prototype.encode=encode;Deux.Transform.prototype.decode=decode;
  await separator?.release();
 }
});

test('cropped WASM synthesis preserves every core Float32 bit, including frames reaching in from either halo',()=>{
 const transform=new Deux.Transform(),frames=manifest.frames;
 const spectrum=new Float32Array(2050*frames*2),mask=new Float32Array(manifest.indices.length*frames*2);
 // Vary both complex components in every frame, channel and overlapping mel band.
 for(let i=0;i<spectrum.length;i++)spectrum[i]=((i*73)%251-125)/127;
 for(let i=0;i<mask.length;i++)mask[i]=((i*47)%239-119)/128;
 const full=transform.decode(spectrum,mask,manifest);
 const coreBytes=pcm=>Buffer.from(pcm.buffer,pcm.byteOffset+HALO*4,CORE*4);
 // An independent exhaustive support check catches an off-by-one in the
 // production range even if a changed test signal happens to cancel at an edge.
 const contributors=[];
 for(let f=0;f<frames;f++){
  const start=f*manifest.hop-manifest.fftSize/2;
  if(start+manifest.fftSize>HALO&&start<HALO+CORE)contributors.push(f);
 }
 assert.deepEqual([contributors[0],contributors.at(-1),contributors.length],[148,1152,1005]);
 for(let bin=0;bin<manifest.indices.length;bin++){
  const base=bin*frames*2;
  mask.fill(0,base,base+144*2);mask.fill(0,base+1168*2,base+frames*2);
 }
 const cropped=transform.decode(spectrum,mask,manifest,true);
 assert.equal(cropped.length,SAMPLES);
 assert.ok(cropped.subarray(0,HALO).every(x=>x===0));
 assert.ok(cropped.subarray(HALO+CORE).every(x=>x===0));
 assert.ok(full[0]!==0&&full.at(-1)!==0,'direct predictions retain context');
 assert.ok(coreBytes(full).equals(coreBytes(cropped)),'synthesis changed a retained sample');
 // Each outermost contributing frame must matter to the numerical comparison.
 for(let bin=0;bin<manifest.indices.length;bin++){
  const base=bin*frames*2;
  for(const f of [148,1152])mask.fill(0,base+f*2,base+f*2+2);
 }
 const clipped=transform.decode(spectrum,mask,manifest,true);
 for(const i of [HALO,HALO+CORE-1])assert.notEqual(clipped[i],full[i]);
});

test('a transferred proxy input leaves the spectrum intact and releases invalid front output',async()=>{
 const encode=Deux.Transform.prototype.encode,spectrum=Float32Array.of(.5);
 let separator,released=0,disposed=0;
 class Tensor{
  constructor(type,data){this.data=data;}
  dispose(){disposed++;this.data=null;}
 }
 const runtime={env:{wasm:{proxy:true}},Tensor,InferenceSession:{async create(){
  return {async release(){released++;},async run({input}){
   structuredClone(input.data,{transfer:[input.data.buffer]});
   return {output:new Tensor('float32',new Float32Array(1))};
  }};
 }}};
 try{
  Deux.Transform.prototype.encode=()=>spectrum;
  separator=await Deux.create({ort:runtime,baseUrl:'https://models.invalid/'});
  await assert.rejects(separator.predict([]),/invalid features/);
  assert.equal(spectrum[0],.5);assert.equal(disposed,2);assert.equal(released,1);
 }finally{Deux.Transform.prototype.encode=encode;await separator?.release();}
});

test('failed native activity preflight preserves normal fallback and propagates cancellation',async()=>{
 for(const cancelled of [false,true]){
  const calls=[],budgets=[],pinned=source(RATE);
  pinned.hasPcm16Signal44100=async()=>{
   if(cancelled)throw new DOMException('Cancelled','AbortError');
   throw Error('Transient range failure');
  };
  const separator=await Deux.create({ort,baseUrl:'https://models.invalid/',nativePredict:fakeNative(RATE,calls,budgets)});
  try{
   const job=separator.process(pinned,RATE,()=>{});
   if(cancelled){await assert.rejects(job,{name:'AbortError'});assert.deepEqual(calls,[]);}
   else{assert.equal((await job).chunks,1);assert.deepEqual(calls,[-HALO]);assert.deepEqual(budgets,[-1]);}
  }finally{await separator.release();}
 }
});

function loopFixture(){
 const total=5*STRIDE,raw=new Uint8Array(total*4).fill(1);
 const reader=Object.assign(new Reader('/loop.wav'),{samples:total,rate:RATE,offset:0,channels:2,format:1,bits:16,align:4});
 reader.bytes=async(first,last)=>raw.buffer.slice(first,last+1);
 const read=reader.stereo44100.bind(reader),probes=[],calls=[],budgets=[],records=new Map();
 read.immutableSource=true;
 read.hasPcm16Signal44100=reader.hasPcm16Signal44100.bind(reader);
 read.pcm16WindowProbe=(...args)=>{probes.push(args);return reader.pcm16WindowProbe(...args);};
 const options={ort,baseUrl:'https://models.invalid/',checkpoint:{
  readFloats:async key=>records.get(key),writeFloats:async(key,pcm)=>records.set(key,pcm)
 },nativePredict:async(start,report,budget)=>{
  calls.push(start);budgets.push(budget);
  const [vocals,accompaniment]=await read(start,SAMPLES);
  return {vocals,accompaniment};
 }};
 async function run(onChunk=()=>{},onProgress=()=>{}){
  const separator=await Deux.create(options);
  try{return await separator.process(read,total,onChunk,onProgress);}
  finally{await separator.release();}
 }
 return {total,raw,read,probes,calls,budgets,records,options,run};
}

test('exact repeats skip one native model pass, save every checkpoint and preserve clock and overlap',async()=>{
 const {run,total,calls,budgets,records,probes}=loopFixture(),progress=[];
 let emitted=0;
 const result=await run(chunk=>{
  assert.equal(chunk.startSample,emitted);
  for(const role of ['vocals','accompaniment'])assert.deepEqual(chunk[role],new Float32Array(chunk[role].length).fill(257/32768));
  emitted+=chunk.vocals.length;
 },p=>progress.push(p));
 assert.equal(emitted,total);assert.equal(result.restoredPassages,1);
 // Leading and trailing zero padding distinguish both edges from the two full windows.
 assert.deepEqual(calls,[-HALO,STRIDE-HALO,3*STRIDE-HALO]);assert.deepEqual(budgets,[3,2,1]);
 assert.deepEqual([...records.keys()],[0,1,2,3].map(i=>'deux-'+i*STRIDE));
 assert.equal(progress.filter(p=>p.checkpointSaved).length,4);
 assert.match(progress.find(p=>p.passagesCompleted===3&&p.checkpointSaved).message,/Reused matching/);
 for(let i=1;i<progress.length;i++)assert.ok(progress[i].progress>=progress[i-1].progress);
 probes.length=0;calls.length=0;
 assert.equal((await run()).restoredPassages,4);assert.deepEqual(probes,[]);assert.deepEqual(calls,[]);
});

test('an interrupted Studio run reuses a verified earlier passage for a missing exact repeat',async()=>{
 const {run,calls,budgets,records,probes}=loopFixture();
 await assert.rejects(run(()=>{},p=>{if(p.checkpointSaved&&p.passagesCompleted===2)throw Error('Interrupted');}),/Interrupted/);
 assert.equal(records.size,2);calls.length=budgets.length=probes.length=0;
 const result=await run(chunk=>{
  for(const role of ['vocals','accompaniment'])assert.deepEqual(chunk[role],new Float32Array(chunk[role].length).fill(257/32768));
 });
 assert.equal(result.restoredPassages,3);assert.equal(records.size,4);
 assert.deepEqual(calls,[3*STRIDE-HALO]);assert.deepEqual(budgets,[1]);
 for(const index of [1,2])assert.equal(probes.filter(([start,,,mode])=>mode==='window'&&start===index*STRIDE-HALO).length,1);
 probes.length=calls.length=0;
 assert.equal((await run()).restoredPassages,4);assert.deepEqual(probes,[]);assert.deepEqual(calls,[]);
});

test('restored native donors require pinned stereo, both halos and a valid checkpoint at use',async()=>{
 for(const fault of ['mutable','different-halo','missing','corrupt','fenced']){
  const {run,raw,read,records,options,calls,probes}=loopFixture(),donor='deux-'+STRIDE;
  if(fault==='different-halo')raw[(2*STRIDE-HALO+SAMPLES)*4-2]^=1;
  if(fault==='mutable')read.immutableSource=false;
  records.set(donor,await read(STRIDE-HALO,SAMPLES));
  let reads=0;
  options.checkpoint.readFloats=async key=>{
   const saved=records.get(key);
   if(key===donor&&++reads===3){
    // The first two reads cover preflight and restoration of the donor's
    // own position. Reuse must verify the checkpoint again at the target.
    if(fault==='missing')return null;
    if(fault==='corrupt'){const invalid=saved[1].slice();invalid[SAMPLES-1]=NaN;return [saved[0],invalid];}
    if(fault==='fenced')throw Error('Analysis work was invalidated');
   }
   return saved;
  };
  if(fault==='fenced'){
   await assert.rejects(run(),/invalidated/);
   assert.equal(records.has('deux-'+2*STRIDE),false);assert.deepEqual(calls,[-HALO]);
  }else{
   const result=await run();
   assert.equal(result.restoredPassages,1,fault);assert.deepEqual(calls,[-HALO,2*STRIDE-HALO,3*STRIDE-HALO]);
   assert.equal(records.size,4);assert.equal(reads,['missing','corrupt'].includes(fault)?3:2);
   if(fault==='mutable')assert.deepEqual(probes,[]);
  }
 }
});

test('a one-bit difference at the last right-channel halo sample prevents reuse despite equal prefixes',async()=>{
 const {run,raw,calls,budgets,probes}=loopFixture();
 raw[(2*STRIDE-HALO+SAMPLES)*4-2]^=1;
 assert.equal((await run()).restoredPassages,0);
 assert.equal(calls.length,4);assert.deepEqual(budgets,[4,3,2,1]);
 assert.equal(probes.filter(args=>args[3]).length,3,'each matching prefix is checked at most once');
});

test('ordinary unique PCM prefixes avoid all additional full reads',async()=>{
 const {run,raw,calls,probes}=loopFixture();
 for(let i=1;i<4;i++)raw[(i*STRIDE-HALO)*4]=i+1;
 await run();assert.equal(calls.length,4);assert.equal(probes.length,4);
 assert.ok(probes.every(args=>!args[3]));
});

test('native fingerprint input matches complete stereo windows and rejects short transfers',async()=>{
 const {raw,read,total}=loopFixture();
 for(const start of [-HALO,STRIDE-HALO,total-SAMPLES+HALO]){
  const {pcm16}=await read.pcm16WindowProbe(start,SAMPLES,1e-7,'window');
  const expected=new Uint8Array(SAMPLES*4);
  expected.set(raw.subarray(Math.max(0,start)*4,(start+SAMPLES)*4),Math.max(0,-start)*4);
  assert.deepEqual(pcm16,expected);
 }
 const reader=Object.assign(new Reader('/short.wav'),{samples:total,rate:RATE,offset:0,channels:2,format:1,bits:16,align:4});
 reader.bytes=async()=>new ArrayBuffer(SAMPLES*4-1);
 await assert.rejects(reader.pcm16WindowProbe(0,SAMPLES,1e-7,'window'),/incomplete/);
});

test('a missing or corrupt donor causes fresh inference and its own durable checkpoint',async()=>{
 for(const missing of [false,true]){
  const {run,options,records,calls,budgets}=loopFixture();
  options.checkpoint.readFloats=async key=>{
   const saved=records.get(key);
   if(saved&&key==='deux-'+STRIDE){
    if(missing)return null;
    const bad=saved[1].slice();bad[SAMPLES-1]=Infinity;
    return [saved[0],bad];
   }
   return saved;
  };
  assert.equal((await run()).restoredPassages,0);
  assert.equal(calls.length,4);assert.deepEqual(budgets,[3,2,2,1]);
  assert.equal(records.get('deux-'+2*STRIDE)[1].at(-1),257/32768);
 }
});

test('untrusted sources and missing checkpoint support bypass native repeat probing',async()=>{
 for(const mutable of [true,false]){
  const {read,options,run,calls,probes}=loopFixture();
  if(mutable)read.immutableSource=false;
  else delete options.checkpoint;
  assert.equal((await run()).restoredPassages,0);
  assert.equal(calls.length,4);assert.deepEqual(probes,[]);
 }
});

test('unavailable SHA-256 cannot authorize a reuse from a matching prefix',async t=>{
 t.mock.method(globalThis.crypto.subtle,'digest',async()=>{throw Error('Unavailable');});
 const {run,calls,budgets,probes}=loopFixture();
 assert.equal((await run()).restoredPassages,0);
 assert.equal(calls.length,4);assert.deepEqual(budgets,[4,3,2,1]);
 assert.equal(probes.filter(args=>args[3]==='window').length,1,'no more full reads after a digest failure');
});

test('a donor checkpoint fence aborts processing before the repeat can be saved or emitted',async()=>{
 const {run,records,options}=loopFixture();let chunks=0;
 options.checkpoint.readFloats=async key=>{
  if(records.has(key))throw Error('Analysis work was invalidated');
  return null;
 };
 await assert.rejects(run(()=>chunks++),/invalidated/);
 assert.equal(records.size,2);assert.equal(chunks,2);
});

test('native lookahead is limited to consecutive useful work on immutable audio',async()=>{
 const total=CORE+4*STRIDE,empty=new Float32Array(SAMPLES);
 for(const immutable of [true,false]){
  const requests=[],read=source(total);
  read.immutableSource=immutable;
  const checkpoint={readFloats:async key=>key==='deux-'+2*STRIDE?[empty,empty]:null,writeFloats:async()=>{}};
  const nativePredict=async(start,progress,budget,adjacent)=>{
   requests.push([start,budget,adjacent]);
   return {vocals:empty,accompaniment:empty};
  };
  const engine=await Deux.create({ort,baseUrl:'https://models.invalid/',checkpoint,nativePredict});
  const positions=[];
  await engine.process(read,total,chunk=>positions.push(chunk.startSample));
  await engine.release();
  assert.deepEqual(positions,[0,STRIDE,2*STRIDE,3*STRIDE,4*STRIDE]);
  assert.deepEqual(requests,[[-HALO,4,immutable],[STRIDE-HALO,3,false],[3*STRIDE-HALO,2,immutable],[4*STRIDE-HALO,1,false]]);
 }
});

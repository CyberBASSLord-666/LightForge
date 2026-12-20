'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('../web/analysis/dsp.js');
const M=require('../web/analysis/separator-mdx.js');
const {INPUT_LENGTH,CORE}=M.constants;
const manifest={id:'mdx-test',sampleRate:44100,nFFT:7680,file:'uvr-mdx-voc-ft.onnx',sha256:'a'.repeat(64),compensate:1};
const source=(total)=>async(start,count)=>[0,1].map(channel=>{const value=new Float32Array(count);for(let i=Math.max(0,-start);i<Math.min(count,total-start);i++)value[i]=channel?.2:.1;return value;});
test('balanced separator can use native MDX without creating a WASM session',async()=>{
 const previousFetch=global.fetch;global.fetch=async()=>({json:async()=>manifest});let nativeCalls=0,wasmSessions=0;
 const ort={InferenceSession:{create:async()=>{wasmSessions++;throw Error('WASM should not be used when native output is valid.');}}};
 const native=async(encoded,onProgress)=>{assert.equal(encoded.length,4*3072*256);nativeCalls++;onProgress({progress:.75,message:'Native MDX'});return new Float32Array(encoded.length);};
 try{const separator=await M.create({ort,baseUrl:'https://models.invalid/',nativePredict:native}),total=44100*7,output=[];const result=await separator.process(source(total),total,chunk=>output.push(chunk));await separator.release();assert.equal(wasmSessions,0);assert.equal(result.runtime,'onnxruntime-android-cpu');assert.equal(result.nativeModelPasses,nativeCalls);assert.equal(result.wasmModelPasses,0);assert.equal(nativeCalls,result.modelPasses);assert.equal(result.modelPasses,2*(1+Math.ceil(Math.max(0,total-CORE)/M.constants.STRIDE)));assert.equal(output.reduce((sum,chunk)=>sum+chunk.vocals.length,0),total);assert.ok(output.every(chunk=>chunk.vocals.every(Number.isFinite)));}finally{global.fetch=previousFetch;}
});
test('balanced separator fences native failure for an outer WASM restart',async()=>{
 const previousFetch=global.fetch;global.fetch=async()=>({json:async()=>manifest});let nativeCalls=0,wasmRuns=0,sessionReleases=0;
 class Tensor{constructor(type,data,dims){this.type=type;this.data=data;this.dims=dims;}dispose(){}}
 const ort={Tensor,InferenceSession:{create:async()=>{wasmSessions++;return{inputNames:['input'],outputNames:['output'],run:async()=>{wasmRuns++;return{output:{data:new Float32Array(4*3072*256),dispose(){}}};},release:async()=>{sessionReleases++;}}}}};let wasmSessions=0;
 const native=async()=>{nativeCalls++;return undefined;};
 try{const separator=await M.create({ort,baseUrl:'https://models.invalid/',nativePredict:native}),total=44100*7;await assert.rejects(separator.process(source(total),total,()=>{}),error=>error?.code==='native-mdx-fallback');await separator.release();assert.equal(nativeCalls,1);assert.equal(wasmRuns,0);assert.equal(wasmSessions,0);assert.equal(sessionReleases,0);}finally{global.fetch=previousFetch;}
});

test('MDX restricted transforms preserve the full complex FFT at every consumed sample',()=>{
 const {NFFT,BINS}=M.constants,fft=new M.FFT7680();
 const real=Float64Array.from({length:NFFT},(_,i)=>Math.sin(i*.043)+.04*(i%17));
 const imag=Float64Array.from({length:NFFT},(_,i)=>Math.cos(i*.013)-.02*(i%11));
 const bytes=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength);
 const expectedReal=real.slice(),expectedImag=imag.slice(),actualReal=real.slice(),actualImag=imag.slice();
 fft.run(expectedReal,expectedImag);
 fft.run(actualReal,actualImag,false,BINS);
 assert.ok(bytes(actualReal.subarray(0,BINS)).equals(bytes(expectedReal.subarray(0,BINS))));
 assert.ok(bytes(actualImag.subarray(0,BINS)).equals(bytes(expectedImag.subarray(0,BINS))));
 expectedReal.set(real);expectedImag.set(imag);
 actualReal.set(real);actualImag.set(imag);
 fft.run(expectedReal,expectedImag,true);
 fft.inverseReal(actualReal,actualImag);
 assert.ok(bytes(actualReal).equals(bytes(expectedReal)));
});

test('one paired Android upload preserves both polarity passes and their exact decoded mix',async()=>{
 const total=44100,raw=[],combined=[];
 for(const paired of [false,true]){
  const calls=[];
  const native=async encoded=>{calls.push('raw');return encoded.map(x=>x*.5);};
  if(paired)native.ensemble=async encoded=>{calls.push('paired');return encoded.map(x=>x*.5);};
  const separator=await M.create({manifest,ort:{},nativePredict:native});
  const output=await separator.process(source(total),total,c=>(paired?combined:raw).push(c));
  await separator.release();
  assert.equal(output.nativeModelPasses,2);
  assert.equal(output.modelPasses,2);
  assert.deepEqual(calls,paired?['paired']:['raw','raw']);
 }
 assert.deepEqual(combined,raw);
 const native=async encoded=>encoded;
 native.ensemble=()=>assert.fail('Single-pass configuration requested a paired prediction');
 const single=await M.create({manifest,ort:{},denoise:false,nativePredict:native});
 const singleResult=await single.process(source(total),total,()=>{});
 assert.equal(singleResult.nativeModelPasses,1);
 await single.release();
});

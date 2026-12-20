/* Two independent lanes, four WASM threads each. Only the transformer
 * batches run here. Stage barriers belong to the parent analysis worker. */
'use strict';
importScripts('separator-deux.js','vendor/ort.wasm.min.js');
ort.env.wasm.wasmPaths=new URL('vendor/',self.location.href).href;
ort.env.wasm.numThreads=4;
ort.env.wasm.proxy=false;
const scratch=new Float32Array(4*1301*256);
self.onmessage=async({data})=>{
 const {id,graph,lane,values,temporal,coreOnly}=data;
 try{
  const session=await ort.InferenceSession.create(graph,{executionProviders:['wasm'],graphOptimizationLevel:'all',enableCpuMemArena:false,enableMemPattern:false});
  let runs;
  try{
   runs=await LightForgeDeux.blockPass({ort,values,lane,lanes:2,scratch,temporal,coreOnly,
    run:async input=>(await session.run({input})).output});
  }finally{await session.release();}
  self.postMessage({id,lane,runs});
 }catch(_){self.postMessage({id,lane,failed:true});}
};

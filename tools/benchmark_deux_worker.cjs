'use strict';
// Node adapter for the packaged browser worker in benchmark_deux_runtime.cjs.
// Load only the bundled files. No graph or runtime is fetched from the network.
const {parentPort}=require('node:worker_threads');
global.self=global;
global.location={href:'https://models.invalid/analysis/deux-batches.js'};
global.importScripts=(...scripts)=>{
 for(const name of scripts){
  if(name==='separator-deux.js')require('../web/analysis/separator-deux.js');
  else if(name==='vendor/ort.wasm.min.js')global.ort=require('../web/analysis/vendor/ort.wasm.min.js');
  else throw Error('Unexpected Studio worker dependency');
 }
};
global.postMessage=data=>parentPort.postMessage(data);
require('../web/analysis/deux-batches.js');
ort.env.wasm.wasmPaths=require('node:path').resolve(__dirname,'../web/analysis/vendor')+'/';
parentPort.on('message',data=>global.onmessage({data}));

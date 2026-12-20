'use strict';
const assert=require('node:assert/strict'),test=require('node:test'),vm=require('node:vm');
const fs=require('node:fs'),path=require('node:path');
const file=name=>fs.readFileSync(path.join(__dirname,'../web/analysis',name),'utf8');
const manifest=JSON.parse(file('models/deux/manifest.json'));
const width=60*256,frames=1301,samples=573300;
const baseUrl='https://app.invalid/analysis/models/deux/';

class Tensor{
 constructor(type,data,dims){this.data=data;this.dims=dims;}
 dispose(){this.data=null;}
}

// A nontrivial transformation on one value in each batch exposes duplicated,
// skipped and out-of-order passes without loading a model in the fast suite.
function fixture(fault){
 const workers=[],state={loads:[],starts:[],counters:{},runs:[],progress:[]};
 const head=new Float32Array(3958*128*2),primary=new Float32Array(frames*width);
 function processBatch(input){
  input.data[0]+=1;return new Tensor('float32',input.data,input.dims);
 }
 const inference={async create(url){
  const name=new URL(url).pathname.split('/').pop().replace('.onnx','');
  state.loads.push(name);
  return {async run({input}){
   if(name==='front')return {output:new Tensor('float32',primary,[1,frames,60,256])};
   if(name.startsWith('head-')){
    if(workers.some(w=>!w.stopped))state.overlap=true;
    return {output:new Tensor('float32',head,[])};
   }
   return {output:processBatch(input)};
  },async release(){}};
 }};
 const ort={Tensor,env:{wasm:{proxy:false,numThreads:8}},InferenceSession:inference};
 class Worker{
  constructor(url){
   assert.equal(url.href,'https://app.invalid/analysis/deux-batches.js');
   this.index=workers.length;workers.push(this);
   const runtime={env:{wasm:{}},Tensor,InferenceSession:{async create(graph,opts){
    assert.equal(graph[0],42);assert.deepEqual([...opts.executionProviders],['wasm']);
    return {async run({input}){return {output:processBatch(input)};},async release(){}};
   }}};
   const world=this.world={URL,Float32Array,ort:runtime,location:url,LightForgeDeux:c.LightForgeDeux,importScripts(){},postMessage:msg=>{
    state.runs.push([msg.id,msg.lane,msg.runs]);
    this.onmessage?.({data:msg});
   }};
   world.self=world;
   vm.runInNewContext(file('deux-batches.js'),world);
   state.starts.push(runtime.env.wasm.numThreads);
  }
  postMessage(m){
   if(fault==='hang')return;
   if(fault==='partial'&&m.id==='block-01-frequency'&&m.lane===1){
    m.values[0]=999;
    queueMicrotask(()=>this.onmessage?.({data:{id:m.id,lane:1,runs:0}}));
   }else this.world.onmessage({data:m});
  }
  terminate(){this.stopped=true;}
 }
 const c={LightForgeDSP:{FFT:class{}},URL,Float32Array,Uint8Array,Worker,AbortController,SharedArrayBuffer,setTimeout,clearTimeout,crossOriginIsolated:true,
  fetch:async url=>({ok:true,json:async()=>manifest,arrayBuffer:async()=>Uint8Array.of(42).buffer})};
 c.self=c;
 if(fault==='storage')c.SharedArrayBuffer=class {constructor(){throw Error('No memory');}};
 vm.runInNewContext(file('separator-deux.js'),c);
 c.LightForgeDeux.Transform.prototype.encode=()=>Float32Array.of(.123);
 c.LightForgeDeux.Transform.prototype.decode=()=>new Float32Array(samples);
 async function run(){
  const separator=state.separator=await c.LightForgeDeux.create({ort,baseUrl,telemetry:{increment:key=>state.counters[key]=1}});
  try{await separator.predict([],p=>state.progress.push(p),true);}finally{await separator.release();}
 }
 return {workers,state,primary,run};
}

test('desktop lanes finish each batch once and retire before the large output heads',async()=>{
 const {workers,state,primary,run}=fixture();
 await run();
 assert.deepEqual(state.starts,[4,4]);
 assert.equal(workers.every(w=>w.stopped),true);assert.ok(!state.overlap);
 assert.deepEqual(state.loads,['front','head-0','head-1']);
 assert.equal(state.runs.length,48);
 assert.equal(state.runs.reduce((n,row)=>n+row[2],0),309);
 assert.equal(state.counters['deux.parallelPassages'],1);
 assert.equal(primary[0],23);
 assert.equal(primary[4*256],12);
 assert.equal(primary[128*width],11);
 assert.equal(primary[144*width],1);
 assert.equal(primary[1168*width],0);
 assert.equal(state.progress.at(-1),1);
});
for(const fault of ['partial','storage'])test('desktop fallback discards uncommitted work after '+fault+' failure',async()=>{
 const {workers,state,primary,run}=fixture(fault);
 await run();
 assert.equal(state.counters['deux.blockFallback'],1);
 assert.equal(state.loads[1],fault==='partial'?'block-01-time':'block-00-time');
 assert.equal(primary[0],23);
 assert.equal(workers.every(w=>w.stopped),true);
 assert.deepEqual(state.progress,[...state.progress].sort((a,b)=>a-b));
});
test('releasing the separator during a lane wait cancels both workers without opening a head',async()=>{
 const {workers,state,run}=fixture('hang');
 const pending=run();
 await new Promise(r=>setImmediate(r));
 assert.equal(workers.length,2);
 await state.separator.release();
 await assert.rejects(pending,/closed|unavailable/);
 assert.deepEqual(state.loads,['front']);
 assert.ok(workers.every(w=>w.stopped));
});

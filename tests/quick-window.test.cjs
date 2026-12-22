'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../web/analysis/worker.js'),'utf8');
const models=require('../web/analysis/models/model-manifest.json');

// Exercise the real worker loop. Each model output identifies both its
// inference call and local frame, so an omitted or displaced frame is visible.
const beatLogit=(call,frame)=>call+frame/2048;
const downLogit=(call,frame)=>-call-frame/2048;
const sigmoid=x=>1/(1+Math.exp(-x));
async function render(n,{quality='quick',active=()=>true}={}){
 const duration=(n-.25)/50,messages=[];
 let calls=0,cursor=0,output;
 class FeatureExtractor{
  extract(_samples,_offset,size){
   const rms=Float32Array.from({length:size},()=>active(cursor++)?1:0);
   const band=new Float32Array(size);
   return {rms,bass:band,mid:band,high:band,colour:new Float32Array(size*3),
    fineRms:new Float32Array(size*4),chroma:new Float32Array(size*12)};
  }
 }
 const context=vm.createContext({
  URL,Float32Array,location:{href:'https://example.invalid/analysis/worker.js'},
  importScripts(){},postMessage:message=>messages.push(message),
  fetch:async name=>({json:async()=>name.endsWith('model-manifest.json')?models:{}}),
  LightForgeAnalysisStore:{open:async()=>({async read(){return null;},async write(){}})},
  LightForgeWavReader:class{
   constructor(){this.duration=duration;}
   async open(){}
   async mono22050(){return new Float32Array(0);}
  },
  LightForgeDSP:{FeatureExtractor,summarize(data){
   output=data;
   return {duration,beats:[],downbeats:[],onsets:[],sections:[],percussionAnalysis:{source:'mix-feature-estimate',events:[]}};
  }},
  LightForgeStemRouting:require('../web/analysis/stem-routing.js'),
  LightForgeSemanticTimeline:require('../web/analysis/semantic-timeline.js'),
  LightForgeMusicSalience:require('../web/analysis/salience.js'),
  ort:{env:{wasm:{}},Tensor:class{
   constructor(_type,_data,dims){this.dims=dims;}
   dispose(){}
  },InferenceSession:{create:async()=>({
   async release(){},
   async run({spectrogram}){
    if(!spectrogram)return {mel_spectrogram:{data:new Float32Array(1504*128)}};
    const length=spectrogram.dims[1],call=++calls;
    return {beat:{data:Float32Array.from({length},(_,i)=>beatLogit(call,i))},
     downbeat:{data:Float32Array.from({length},(_,i)=>downLogit(call,i))}};
   }
  })}}
 });
 context.self=context;
 vm.runInContext(source,context,{filename:'worker.js'});
 await context.onmessage({data:{audioUrl:'/test.wav',stage:'rhythm',options:{analysisQuality:quality}}});
 const error=messages.find(message=>message.type==='error');
 assert.ok(!error,error?.stack||error?.message);
 assert.ok(messages.some(message=>message.type==='result'));
 assert.equal(output.beat.length,n);
 return {calls,...output};
}

// Each span is [exclusive end, original window start, inference call].
// A zero call marks an entirely silent window that bypassed inference.
function check(data,spans){
 let frame=0;
 for(const [end,start,call] of spans){
  for(;frame<end;frame++){
   const local=frame-start;
   const down=call?sigmoid(downLogit(call,local)):0;
   const beat=call?sigmoid(beatLogit(call,local))-down:0;
   assert.equal(data.beat[frame],Math.fround(beat),'beat frame '+frame);
   assert.equal(data.down[frame],Math.fround(down),'downbeat frame '+frame);
  }
 }
 assert.equal(frame,data.beat.length);
 assert.equal(data.calls,Math.max(...spans.map(span=>span[2])));
}

test('Quick Mix splits only the extra final overlap, including odd and nearly complete overlaps',async()=>{
 for(const [n,spans] of [
  [1487,[[1487,-6,1]]],
  [1488,[[1488,-6,1]]],
  [1489,[[744,-6,1],[1489,-5,2]]],
  [2080,[[1040,-6,1],[2080,586,2]]],
  [2975,[[1487,-6,1],[2975,1481,2]]],
  [2976,[[1488,-6,1],[2976,1482,2]]],
  [2977,[[1488,-6,1],[2232,1482,2],[2977,1483,3]]]
 ])check(await render(n),spans);
});

test('a silent window owns exactly its side of the same midpoint without running inference',async()=>{
 check(await render(2080,{active:i=>i===0}),[[1040,-6,1],[2080,586,0]]);
 check(await render(2080,{active:i=>i===2079}),[[1040,-6,0],[2080,586,1]]);
 check(await render(2080,{active:()=>false}),[[2080,0,0]]);
});

test('Studio and Balanced retain the original stitch, including a skipped silent window',async()=>{
 for(const quality of ['precision','balanced']){
  check(await render(2080,{quality}),[[1488,-6,1],[2080,586,2]]);
  check(await render(2080,{quality,active:i=>i===2079}),[[1488,-6,0],[2080,586,1]]);
 }
});

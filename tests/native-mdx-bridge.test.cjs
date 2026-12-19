'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const constants={BINS:3072,FRAMES:256,INPUT_FLOATS:4*3072*256,INPUT_BYTES:4*4*3072*256};
const token='12345678-1234-1234-1234-123456789abc';
function load(overrides={}){
 const window={LightForgeDiagnostics:{log(){}}};
 const context={window,DOMException,setTimeout,clearTimeout,btoa,Float32Array,ArrayBuffer,DataView,fetch:global.fetch,...overrides};
 vm.runInNewContext(fs.readFileSync(require.resolve('../web/background/native-mdx.js'),'utf8'),context);
 return window.LightForgeNativeMdx;
}
function responseBytes(){
 const bytes=new ArrayBuffer(constants.INPUT_BYTES),view=new DataView(bytes);view.setFloat32(0,Math.fround(1e-8),true);view.setFloat32(constants.INPUT_BYTES-4,-.25,true);return bytes;
}
for(const fast of [false,true])test('balanced native bridge uploads bounded chunks and returns exact little-endian output ('+(fast?'native':'legacy')+' Base64)',async()=>{
 let calls=0;
 class Bytes extends Uint8Array{}
 Object.defineProperty(Bytes.prototype,'toBase64',{value:fast?function(){calls++;return Buffer.from(this).toString('base64');}:undefined});
 const uploaded=[];let state='idle',statusCalls=0,releaseCalls=0;
 const output=responseBytes();
 const bridge={
  nativeMdxAvailability(){return JSON.stringify({available:true});},
  nativeMdxBegin(id,bytes){assert.equal(id,'job');assert.equal(bytes,constants.INPUT_BYTES);state='uploading';return JSON.stringify({token,state,progress:0});},
  nativeMdxAppend(id,t,chunk){assert.equal(id,'job');assert.equal(t,token);const bytes=Buffer.from(chunk,'base64');assert.equal(bytes.length,48*1024);assert.equal(chunk.length,64*1024);uploaded.push(bytes);return JSON.stringify({token,state:'uploading',progress:.25});},
  nativeMdxRun(){state='completed';return JSON.stringify({token,state,url:'https://appassets.androidplatform.net/background/native-mdx/'+token+'.bin'});},
  nativeMdxStatus(){statusCalls++;return JSON.stringify({token,state,url:'https://appassets.androidplatform.net/background/native-mdx/'+token+'.bin'});},
  nativeMdxCancel(){assert.fail('unexpected cancellation');},
  nativeMdxRelease(){releaseCalls++;return '{}';}
 };
 const previous=global.fetch;global.fetch=async url=>{assert.equal(url,'https://appassets.androidplatform.net/background/native-mdx/'+token+'.bin');return {ok:true,arrayBuffer:async()=>output};};
 try{
  const native=load({Uint8Array:Bytes}),predict=native.create(bridge,'job');
  const input=new Float32Array(constants.INPUT_FLOATS+2).subarray(1,-1),progress=[];
  for(let i=0;i<input.length;i++)input[i]=(i%65537)/32768-1;
  const value=await predict(input,new AbortController().signal,p=>progress.push(p));
  assert.equal(value.length,constants.INPUT_FLOATS);assert.equal(value[0],Math.fround(1e-8));assert.equal(value.at(-1),Math.fround(-.25));
  assert.equal(Buffer.concat(uploaded).length,constants.INPUT_BYTES);assert.equal(Buffer.compare(Buffer.concat(uploaded),Buffer.from(input.buffer,input.byteOffset,input.byteLength)),0);assert.equal(uploaded.length,256);assert.equal(calls,fast?256:0);assert.ok(progress.some(p=>p.progress===1));assert.equal(statusCalls,0);
  await predict.release();assert.equal(releaseCalls,1);
 }finally{global.fetch=previous;}
});
test('balanced native bridge falls back cleanly when Android reports no compatible runtime',()=>{
 let message='';const native=load(),predict=native.create({nativeMdxAvailability:()=>JSON.stringify({available:false}),nativeMdxBegin(){},nativeMdxAppend(){},nativeMdxRun(){}},'job',value=>{message=value;});assert.equal(predict,undefined);assert.match(message,/WebAssembly/);
});
test('native MDX output validation disables only the optional accelerator',async()=>{
 let runs=0,compatibility=0;const bridge={nativeMdxAvailability:()=>JSON.stringify({available:true}),nativeMdxBegin:()=>JSON.stringify({token,state:'uploading'}),nativeMdxAppend:()=>JSON.stringify({token,state:'uploading'}),nativeMdxRun:()=>{runs++;return JSON.stringify({token,state:'completed',url:'https://appassets.androidplatform.net/background/native-mdx/'+token+'.bin'});},nativeMdxStatus:()=>JSON.stringify({token,state:'completed',url:'https://appassets.androidplatform.net/background/native-mdx/'+token+'.bin'}),nativeMdxCancel(){},nativeMdxRelease:()=>('{}')};
 const previous=global.fetch;global.fetch=async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(8)});
 try{const predict=load().create(bridge,'job',()=>compatibility++),input=new Float32Array(constants.INPUT_FLOATS);assert.equal(await predict(input),undefined);assert.equal(await predict(input),undefined);assert.equal(runs,1);assert.equal(compatibility,1);}finally{global.fetch=previous;}
});
for(const phase of ['last upload','completion','response body'])test('MDX cancellation at '+phase+' stops without a compatibility fallback',async()=>{
 const controller=new AbortController(),input=new Float32Array(constants.INPUT_FLOATS);
 let calls=0,runs=0,reads=0,cancels=0,fallbacks=0;
 const bridge={
  nativeMdxAvailability:()=>'{"available":true}',
  nativeMdxBegin:()=>JSON.stringify({token,state:'uploading'}),
  nativeMdxAppend(){calls++;return JSON.stringify({token,state:'uploading'});},
  nativeMdxRun(){runs++;return JSON.stringify({token,state:'completed',url:'https://appassets.androidplatform.net/background/native-mdx/'+token+'.bin'});},
  nativeMdxCancel(){cancels++;},nativeMdxRelease:()=>'{}'
 };
 const predict=load({fetch:async(url,{signal})=>{
  reads++;assert.equal(signal,controller.signal);
  return {ok:true,arrayBuffer:async()=>{controller.abort();return responseBytes();}};
 }}).create(bridge,'job',()=>fallbacks++);
 await assert.rejects(predict(input,controller.signal,progress=>{
  if((phase==='last upload'&&calls===256)||(phase==='completion'&&progress.progress===1))controller.abort();
 }),{name:'AbortError'});
 assert.equal(calls,256);assert.equal(runs,phase==='last upload'?0:1);
 assert.equal(reads,phase==='response body'?1:0);assert.ok(cancels>0);assert.equal(fallbacks,0);
 await predict.release();
});

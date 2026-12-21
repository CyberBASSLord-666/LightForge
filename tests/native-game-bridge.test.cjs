'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const token='12345678-1234-1234-1234-123456789abc';
function load(Bytes=Uint8Array,timer=setTimeout,clear=clearTimeout){const window={LightForgeDiagnostics:{log(){}}};vm.runInNewContext(fs.readFileSync(require.resolve('../web/background/native-game.js'),'utf8'),{window,DOMException,setTimeout:timer,clearTimeout:clear,btoa,Float32Array,Uint8Array:Bytes,DataView,Number,JSON,Error});return window.LightForgeNativeGame;}
function fixture(change={}){
 const seen={chunks:[],release:0,cancel:0,begin:0},settings={samples:44100,language:0,seed:2025},notes=[{start:.1,end:.8,midi:60.123456789}];let state='idle';
 const status=()=>({token,state,progress:.5,sampleRate:44100,...settings,steps:8,model:'game-large-1.0.3-lightforge-1',notes});
 const bridge={
  nativeGameAvailability:()=>JSON.stringify({available:true}),
  nativeGameBegin(id,bytes,language,seed){assert.equal(id,'job');seen.begin++;Object.assign(settings,{samples:bytes/4,language,seed});state='uploading';return JSON.stringify(status());},
  nativeGameAppend(id,t,chunk){assert.equal(id,'job');assert.equal(t,token);seen.chunks.push(Buffer.from(chunk,'base64'));return JSON.stringify(status());},
  nativeGameRun(){state='completed';return JSON.stringify(status());},
  nativeGameStatus:()=>JSON.stringify(status()),
  nativeGameCancel(){seen.cancel++;state='cancelled';},
  nativeGameRelease(){seen.release++;state='idle';return '{}';},...change
 };
 return {bridge,seen,settings,notes,status,setState:value=>{state=value;}};
}
test('GAME bridge uploads finite PCM in bounded little-endian chunks and retains unrounded notes',async()=>{
 const f=fixture(),api=load(),predict=api.create(f.bridge,'job'),whole=new Float32Array(44102),pcm=whole.subarray(1,44101);pcm[0]=.125;pcm[pcm.length-1]=-.5;
 const notes=await predict(pcm,3,0xffffffff);assert.equal(notes[0].midi,60.123456789);assert.equal(f.seen.release,1);assert.deepEqual(f.seen.chunks.map(x=>x.length),[65532,65532,45336]);
 const bytes=Buffer.concat(f.seen.chunks);assert.equal(bytes.length,pcm.byteLength);assert.equal(bytes.readFloatLE(0),.125);assert.equal(bytes.readFloatLE(bytes.length-4),-.5);
 assert.deepEqual(f.settings,{samples:44100,language:3,seed:0xffffffff});assert.equal(predict.analysisCacheProfile,api.analysisCacheProfile);
 await predict.release();await assert.rejects(()=>predict(pcm,0,2025),/closed/);
});
for(const fast of [false,true])test('GAME '+(fast?'native':'legacy')+' Base64 handles an unaligned tail with exact padding',async()=>{
 const lengths=[];
 class Bytes extends Uint8Array{}
 Object.defineProperty(Bytes.prototype,'toBase64',{value:fast?function(){lengths.push(this.length);return Buffer.from(this).toString('base64');}:undefined});
 const f=fixture(),predict=load(Bytes).create(f.bridge,'job'),pcm=new Float32Array(65533);
 for(let i=0;i<pcm.length;i++)pcm[i]=i/32768-1;
 const notes=await predict(pcm,0,2025);
 assert.equal(notes.length,1);
 const expected=new Uint8Array(pcm.byteLength),view=new DataView(expected.buffer);
 for(let i=0;i<pcm.length;i++)view.setFloat32(i*4,pcm[i],true);
 assert.deepEqual(Buffer.concat(f.seen.chunks),Buffer.from(expected));
 assert.deepEqual(f.seen.chunks.map(chunk=>chunk.length),[65532,65532,65532,65532,4]);
 assert.deepEqual(lengths,fast?[65532,65532,65532,65532,4]:[]);
 await predict.release();
});
test('GAME bridge refuses invalid PCM and settings before native allocation',async()=>{
 const f=fixture(),predict=load().create(f.bridge,'job');
 for(const [pcm,language,seed] of [[new Float32Array(0),0,2025],[new Float32Array(705601),0,2025],[Float32Array.of(NaN),0,2025],[Float32Array.of(Infinity),0,2025],[new Float32Array(44100),5,2025],[new Float32Array(44100),0,-1],[new Float32Array(44100),0,1.5],[new Float32Array(44100),0,0x100000000]])await assert.rejects(()=>predict(pcm,language,seed));
 assert.equal(f.seen.begin,0);
});
test('A maximum-length passage needs 44 bounded uploads with identical sample bytes',async()=>{
 const f=fixture(),pcm=new Float32Array(16*44100);
 for(let i=0;i<pcm.length;i++)pcm[i]=(i%97-48)/64;
 await load().create(f.bridge,'job')(pcm,0,2025);
 assert.equal(f.seen.chunks.length,44);
 assert.ok(f.seen.chunks.every(chunk=>chunk.length<=64*1024&&chunk.length%4===0));
 const bytes=Buffer.concat(f.seen.chunks);
 assert.equal(bytes.length,pcm.byteLength);
 for(let i=0;i<pcm.length;i++)assert.equal(bytes.readFloatLE(i*4),pcm[i]);
});
test('missing or unavailable GAME runtime remains optional',()=>{
 const f=fixture();delete f.bridge.nativeGameCancel;assert.equal(load().create(f.bridge,'job'),undefined);
 let warned=0;const unavailable=fixture({nativeGameAvailability:()=>'{"available":false}'});assert.equal(load().create(unavailable.bridge,'job',()=>warned++),undefined);assert.equal(warned,1);
});
test('GAME result metadata cannot substitute another sample, model, seed or language',async()=>{
 for(const mutation of [{samples:123},{sampleRate:22050},{language:2},{seed:7},{steps:4},{model:'other'}]){
  const f=fixture();f.bridge.nativeGameRun=()=>{f.setState('completed');return JSON.stringify({...f.status(),...mutation});};
  const predict=load().create(f.bridge,'job');assert.equal(await predict(new Float32Array(44100),0,2025),undefined);assert.equal(f.seen.release,1);assert.equal(await predict(new Float32Array(44100),0,2025),undefined);assert.equal(f.seen.begin,1);
 }
});
test('malformed GAME notes cannot become a successful passage',async()=>{
 for(const notes of [[{start:.2,end:.1,midi:60}],[{start:-.1,end:.8,midi:60}],[{start:0,end:2,midi:60}],[{start:0,end:.8,midi:128}],[{start:0,end:.8,midi:60},{start:.4,end:.9,midi:61}],Array(1602).fill({start:0,end:.8,midi:60})]){
  const f=fixture();f.bridge.nativeGameRun=()=>{f.setState('completed');return JSON.stringify({...f.status(),notes});};assert.equal(await load().create(f.bridge,'job')(new Float32Array(44100),0,2025),undefined);assert.equal(f.seen.release,1);
 }
});
test('unknown retirement is fatal rather than a WASM fallback',async()=>{
 const f=fixture({nativeGameStatus:()=>{throw Error('bridge unavailable');}});f.bridge.nativeGameRun=()=>{f.setState('failed');return JSON.stringify(f.status());};
 const predict=load().create(f.bridge,'job');await assert.rejects(()=>predict(new Float32Array(44100),0,2025),error=>error.code==='native-game-retirement-pending');
});
test('native destructor failure cannot authorize fallback or successful release',async()=>{
 let fallback=0;const f=fixture();
 f.bridge.nativeGameRun=()=>{f.setState('retirement-failed');return JSON.stringify(f.status());};
 f.bridge.nativeGameCancel=()=>{f.seen.cancel++;};
 const predict=load().create(f.bridge,'job',()=>fallback++);
 await assert.rejects(()=>predict(new Float32Array(44100),0,2025),error=>error.code==='native-game-retirement-pending');
 await assert.rejects(()=>predict.release(),error=>error.code==='native-game-retirement-pending');
 assert.equal(fallback,0);assert.equal(f.seen.release,0);
});
test('unknown native token never authorizes a fallback',async()=>{
 const f=fixture({nativeGameBegin:()=>'{"token":"bad","state":"uploading"}'}),predict=load().create(f.bridge,'job');await assert.rejects(()=>predict(new Float32Array(44100),0,2025),error=>error.code==='native-game-retirement-pending');
});
test('abort cancels and confirms cleanup before the call rejects',async()=>{
 const f=fixture(),controller=new AbortController();f.bridge.nativeGameRun=()=>{f.setState('running');controller.abort();return JSON.stringify(f.status());};
 await assert.rejects(()=>load().create(f.bridge,'job')(new Float32Array(44100),0,2025,controller.signal),error=>error.name==='AbortError');assert.ok(f.seen.cancel>0);assert.equal(f.seen.release,1);
});
test('concurrent and callback-reentrant passages are rejected',async()=>{
 const f=fixture(),predict=load().create(f.bridge,'job');let rejected;
 await predict(new Float32Array(44100),0,2025,undefined,()=>{rejected??=assert.rejects(()=>predict(new Float32Array(44100),0,2025),/already active/);});await rejected;assert.equal(f.seen.begin,1);
});
test('release from the final upload callback cannot become a WASM fallback',async()=>{
 const f=fixture();let fallback=0,closing,runs=0;f.bridge.nativeGameRun=()=>{runs++;throw Error('No run after close');};
 const predict=load().create(f.bridge,'job',()=>fallback++);
 await assert.rejects(()=>predict(new Float32Array(44100),0,2025,undefined,()=>{if(f.seen.chunks.length===3)closing=predict.release();}),error=>error.name==='AbortError');
 await closing;assert.equal(runs,0);assert.equal(fallback,0);
});
test('abort from the final upload callback is observed before native Run',async()=>{
 const f=fixture(),controller=new AbortController();let runs=0,fallback=0;f.bridge.nativeGameRun=()=>{runs++;throw Error('No run after abort');};
 await assert.rejects(()=>load().create(f.bridge,'job',()=>fallback++)(new Float32Array(44100),0,2025,controller.signal,()=>{if(f.seen.chunks.length===3)controller.abort();}),error=>error.name==='AbortError');
 assert.equal(runs,0);assert.equal(fallback,0);
});
test('abort from the completion callback never returns successful notes',async()=>{
 const f=fixture(),controller=new AbortController();let fallback=0;
 await assert.rejects(()=>load().create(f.bridge,'job',()=>fallback++)(new Float32Array(44100),0,2025,controller.signal,p=>{if(p.progress===1)controller.abort();}),error=>error.name==='AbortError');assert.equal(fallback,0);
});
test('GAME briefly checks retirement sooner only after the final model step',async()=>{
 const f=fixture(),delays=[],pending=[.1+.8*.95,...Array(7).fill(.1+.8)];
 f.bridge.nativeGameRun=()=>{f.setState('running');return JSON.stringify({...f.status(),progress:.1});};
 f.bridge.nativeGameStatus=()=>{
  if(pending.length)return JSON.stringify({...f.status(),progress:pending.shift()});
  f.setState('completed');return JSON.stringify(f.status());
 };
 const predict=load(Uint8Array,(resolve,ms)=>{delays.push(ms);resolve();}).create(f.bridge,'job');
 const notes=await predict(new Float32Array(44100),0,2025);
 assert.deepEqual(delays,[250,250,50,50,50,50,50,250,250]);
 assert.equal(notes[0].midi,f.notes[0].midi);
 assert.equal(f.seen.release,1);
});
test('GAME abort during the final wait still confirms retirement and releases the call',async()=>{
 const controller=new AbortController(),f=fixture(),delays=[];
 f.bridge.nativeGameRun=()=>{f.setState('running');return JSON.stringify({...f.status(),progress:.9});};
 const predict=load(Uint8Array,(resolve,ms)=>{delays.push(ms);controller.abort();resolve();}).create(f.bridge,'job');
 await assert.rejects(predict(new Float32Array(44100),0,2025,controller.signal),{name:'AbortError'});
 assert.deepEqual(delays,[50]);assert.ok(f.seen.cancel>0);assert.equal(f.seen.release,1);
});
function quadFixture({decline=false,stale=false}={}){
 const size=16*44100,protocol='native-game-quad-v1',pair='native-game-pair-v1';
 const info={available:true,batchProtocol:pair,maxBatchPassages:2,maxBatchInputBytes:2*size*4,quadProtocol:protocol,maxQuadPassages:4,maxQuadInputBytes:4*size*4};
 let passages=[],state='idle',released=0,bytes=0;
 const sizes=[],status=()=>({batchProtocol:passages.length===4?protocol:pair,token,state,progress:.5,passages,steps:8,sampleRate:44100,model:'game-large-1.0.3-lightforge-1',notes:passages.map(p=>[{start:.1,end:.7,midi:50+p.seed}])});
 const bridge={
  nativeGameAvailability:()=>JSON.stringify(info),
  nativeGameBegin:()=>assert.fail('unexpected unary'),
  nativeGameBeginBatch(id,text){
   passages=JSON.parse(text);sizes.push(passages.length);
   assert.equal(state,'idle');
   if(decline&&passages.length===4)return JSON.stringify({retryPairs:true});
   state='uploading';return JSON.stringify(status());
  },
  nativeGameAppend(id,t,data){assert.equal(t,token);const chunk=Buffer.from(data,'base64');assert.equal(chunk.readFloatLE(0),Math.floor(bytes/(size*4))+.125);bytes+=chunk.length;return JSON.stringify(status());},
  nativeGameRun(){state='completed';const reply=status();if(stale)reply.passages[3].seed++;return JSON.stringify(reply);},
  nativeGameStatus:()=>JSON.stringify(status()),
  nativeGameRelease(){state='idle';released++;return '{}';},
  nativeGameCancel(){state='cancelled';}
 };
 const requests=[0,1,2,3].map(i=>({pcm:new Float32Array(size).fill(i+.125),seed:i,language:i}));
 return {info,bridge,requests,sizes,get released(){return released;},get bytes(){return bytes;}};
}
test('four full singing passages fall back to two ordered pairs only on explicit pre-token decline',async()=>{
 for(const decline of [false,true]){
  const f=quadFixture({decline}),predict=load().create(f.bridge,'job'),progress=[];
  const notes=await predict.quad(f.requests,undefined,p=>progress.push(p.progress));
  assert.deepEqual(f.sizes,decline?[4,2,2]:[4]);assert.equal(f.released,decline?2:1);
  assert.equal(f.bytes,4*44100*16*4);assert.deepEqual(Array.from(notes,n=>n[0].midi),[50,51,52,53]);
  assert.ok(progress.every((p,i)=>!i||p>=progress[i-1]));
 }
});
test('quad capability and every request and response descriptor are exact',async()=>{
 const unavailable=quadFixture();unavailable.info.maxQuadInputBytes--;
 assert.equal(load().create(unavailable.bridge,'job').quad,undefined);
 const f=quadFixture({stale:true}),predict=load().create(f.bridge,'job');
 const bad=f.requests.slice();bad[3]={...bad[3],pcm:new Float32Array(44099)};
 await assert.rejects(predict.quad(bad),/Invalid/);delete bad[3];
 await assert.rejects(predict.quad(bad),/Invalid/);
 assert.deepEqual(f.sizes,[]);
 assert.equal(await predict.quad(f.requests),undefined);
 assert.equal(f.released,1);assert.deepEqual(f.sizes,[4]);
});
test('Only a matching GAME wake checks status early, with no result before retirement',async()=>{
 const f=fixture(),timers=[],cleared=[];
 f.bridge.nativeGameRun=()=>{f.setState('running');return JSON.stringify(f.status());};
 const api=load(Uint8Array,(fn,ms)=>timers.push(ms),id=>cleared.push(id));
 const pending=api.create(f.bridge,'job')(new Float32Array(44100),0,2025);
 api.wake('stale');await new Promise(setImmediate);
 assert.deepEqual(cleared,[]);
 api.wake(token);await new Promise(setImmediate);
 assert.equal(f.seen.release,0);assert.deepEqual(timers,[250,250]);
 f.setState('completed');api.wake(token);
 const notes=await pending;
 assert.equal(notes[0].midi,f.notes[0].midi);
 assert.equal(f.seen.release,1);
 api.wake(token);assert.deepEqual(cleared,[1,2]);
});
test('A GAME wake cannot bypass a failed native destructor',async()=>{
 const f=fixture(),api=load(Uint8Array,()=>1,()=>{});
 f.bridge.nativeGameRun=()=>{f.setState('running');return JSON.stringify(f.status());};
 f.bridge.nativeGameCancel=()=>{};
 const pending=api.create(f.bridge,'job')(new Float32Array(44100),0,2025);
 f.setState('retirement-failed');api.wake(token);
 await assert.rejects(pending,{code:'native-game-retirement-pending'});
 assert.equal(f.seen.release,0);
});
test('new GAME transport negotiates 11 uploads for an exact maximum-length passage',async()=>{
 const group=4*65532,pcm=Float32Array.from({length:16*44100},(_,i)=>(i%99-43)*.005);
 const expected=Buffer.from(pcm.buffer);
 for(const mode of ['group','missing-method','wrong-limit','old-webview']){
  class Bytes extends Uint8Array{}
  Object.defineProperty(Bytes.prototype,'toBase64',{value:mode==='old-webview'?undefined:function(){return Buffer.from(this).toString('base64');}});
  const f=fixture({nativeGameAvailability:()=>JSON.stringify({available:true,maxPcmGroupBytes:mode==='wrong-limit'?group+4:group})});
  let groups=0;
  if(mode!=='missing-method')f.bridge.nativeGameAppendGroup=(...args)=>{groups++;return f.bridge.nativeGameAppend(...args);};
  const predict=load(Bytes).create(f.bridge,'job'),notes=await predict(pcm,3,2025);
  assert.equal(groups,mode==='group'?11:0);assert.equal(f.seen.chunks.length,mode==='group'?11:44);
  assert.ok(f.seen.chunks.every(bytes=>bytes.length<=group&&bytes.length%4===0));
  assert.deepEqual(Buffer.concat(f.seen.chunks),expected);assert.equal(notes[0].midi,60.123456789);
  await predict.release();
 }
});
test('aborting a grouped GAME upload still fences Run and confirms token retirement',async()=>{
 class Bytes extends Uint8Array{toBase64(){return Buffer.from(this).toString('base64');}}
 const f=fixture({nativeGameAvailability:()=>JSON.stringify({available:true,maxPcmGroupBytes:4*65532})});
 const controller=new AbortController();let runs=0;
 f.bridge.nativeGameAppendGroup=f.bridge.nativeGameAppend;f.bridge.nativeGameRun=()=>{runs++;};
 await assert.rejects(load(Bytes).create(f.bridge,'job')(new Float32Array(705600),3,2025,controller.signal,()=>controller.abort()),{name:'AbortError'});
 assert.equal(runs,0);assert.equal(f.seen.chunks.length,1);assert.equal(f.seen.chunks[0].length,4*65532);
 assert.ok(f.seen.cancel>0);assert.equal(f.seen.release,1);
});

'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const test=require('node:test'),assert=require('node:assert/strict');
const {formatFor,prefix,integer,sizeOf,tracks,movieName,block,stereo48}=require('../web/movie-export.js');
const source=fs.readFileSync(path.join(__dirname,'../web/movie-export.js'),'utf8');
const opus=Uint8Array.from([...Buffer.from('OpusHead'),1,2,56,1,68,172,0,0,0,0,0]);

test('native movie dimensions and exact frame clock follow the imported music',()=>{
 for(const height of [1080,2160])for(const fps of [30,60]){
  const f=formatFor({height,fps},44100*64+1);
  assert.equal(f.width,height===1080?1920:3840);
  assert.equal(f.frames,64*fps+1);
  assert.equal(f.duration,(64*44100+1)/44100);
 }
 for(const height of [720,2161,NaN])assert.throws(()=>formatFor({height},44100),/1080/);
 assert.throws(()=>formatFor({fps:24},44100),/60/);
 assert.throws(()=>formatFor({},0),/soundtrack/);
 assert.match(movieName({name:'../my-track🎧'}),/^LightForge-my-track\.webm$/);
});

test('Efficient changes only the target bitrate, and both estimates include stereo audio',()=>{
 const samples=10270720;
 for(const [height,fps,master,efficient] of [[1080,30,20,10],[1080,60,30,15],[2160,30,55,26],[2160,60,82.5,39]]){
  const standard=formatFor({height,fps},samples);
  assert.deepEqual(standard,formatFor({height,fps,profile:'master'},samples));
  const smaller=formatFor({height,fps,profile:'efficient'},samples);
  assert.equal(standard.bitrate,master*1e6);assert.equal(smaller.bitrate,efficient*1e6);
  for(const f of [standard,smaller])assert.equal(f.estimatedBytes,Math.ceil(samples/44100*(f.bitrate+320000)/8));
  assert.deepEqual({...smaller,bitrate:standard.bitrate,profile:'master',estimatedBytes:standard.estimatedBytes},standard);
 }
 assert.throws(()=>formatFor({profile:'quick'},samples),/Efficient/);
});

test('WebM writer reserves a large segment, precise Opus delay and bounded offsets',()=>{
 assert.deepEqual([...sizeOf(126)],[254]);
 assert.deepEqual([...sizeOf(127)],[64,127]);
 assert.deepEqual([...integer(2**32+10)],[1,0,0,0,10]);
 assert.throws(()=>integer(-1));
 assert.throws(()=>integer(1024,1));
 assert.equal(prefix(0,0).length,prefix(2**38,2**37).length);
 const format=formatFor({},44100);
 const {header,delay}=tracks(format,opus);
 assert.equal(delay,312); // Opus lookahead in 48 kHz samples
 assert.ok(Buffer.from(header).includes('V_VP9'));
 assert.ok(Buffer.from(header).includes('A_OPUS'));
 assert.throws(()=>tracks(format,new Uint8Array(8)),/Opus/);
 assert.throws(()=>block({tick:40000},0),/outside/);
});

test('stereo resampling has no startup shift or seams between overlapping reads',async()=>{
 const reader={async stereo44100(start,length){
  const tone=Float32Array.from({length},(_,i)=>Math.sin((start+i)*440*2*Math.PI/44100));
  return [tone,tone.map(x=>-x)];
 }};
 const whole=await stereo48(reader,0,4800,0),one=await stereo48(reader,0,2137,0);
 const two=await stereo48(reader,2137,2663,1920);
 for(let n=0;n<4800;n++){
  assert.ok(Math.abs(whole[n]-Math.sin(n*440*2*Math.PI/48000))<.00001);
  assert.equal(whole[n],-whole[n+4800]);
  assert.equal(whole[n],n<2137?one[n]:two[n-2137]);
 }
 assert.ok(two.subarray(2663,2663+1920).every(x=>x===0));
});

function harness(tweak={}){
 const h={times:[],data:[],saveCount:0,closed:0,aborted:0,finish:0,audioFrames:0,events:new Set(),samples:97874,
  videos:[],flushes:[],delay:0,encoded:0,...tweak};
 const document={hidden:!!h.hidden,addEventListener:(_,cb)=>h.events.add(cb),removeEventListener:(_,cb)=>h.events.delete(cb)};
 h.hide=()=>{document.hidden=true;for(const notify of h.events)notify();};
 const preview={startCapture:async({width,height,view})=>{
  h.view=view;
  return {draw(time){h.times.push(time);return {width,height:height-(h.downscale?1:0)};},close(){h.closed++;}};
 }};
 const project={audioUrl:'https://appassets.androidplatform.net/media/saved/audio.wav',name:'Show'};
 const show={duration:h.samples/44100,validation:{valid:true}};
 const controller=new AbortController();
 const {signal}=controller;
 const makeChunk=(timestamp,type,duration,size=4)=>({type,timestamp,duration,byteLength:size,copyTo(bytes){bytes.set([8,9,10,11]);}});
 class Encoder{
  static async isConfigSupported(){return {supported:!h.noCodec};}
  constructor(api){this.api=api;this.encodeQueueSize=0;}
  configure(options){this.options=options;}
  flush(){return Promise.resolve();}
  close(){this.state='closed';h.finish++;}
 }
 class Input{
  constructor(a,b){Object.assign(this,a,b);}
  close(){}
 }
 const context={
  document,location:new URL('https://appassets.androidplatform.net/index.html'),URL,Blob,TextEncoder,btoa,Uint8Array,
  DOMException,performance,MessageChannel,setTimeout,clearTimeout,
  AndroidFilmWorker:h.service?{cancelled:()=>!!h.stop}:undefined,
  AndroidMovie:{
   begin(name,expected){h.name=name;h.expected=expected;return 'token';},
   append(id,bytes){assert.equal(id,'token');h.data.push(Buffer.from(bytes,'base64'));return true;},
   patch(id,bytes){const patch=Buffer.from(bytes,'base64');assert.equal(patch.length,h.data[0].length);h.data[0]=patch;return true;},
   save(id,length){h.saveCount++;h.length=length;return true;},
   status(){return h.status||'done';},
   abort(){h.aborted++;}
  },
  LightForgeWavReader:class{
   async open(){this.rate=44100;this.channels=2;this.samples=h.samples;}
   async stereo44100(start,count){assert.ok(start<=h.audioFrames);h.audioFrames=Math.min(h.samples,start+count);return [new Float32Array(count),new Float32Array(count)];}
  },
  AudioData:Input,VideoFrame:Input,
  VideoEncoder:class extends Encoder{
   static async isConfigSupported(config){
    if(config.hardwareAcceleration&&h.noHardware)return {supported:false};
    return super.isConfigSupported();
   }
   configure(config){
    h.videos.push(config);
    if(config.hardwareAcceleration&&h.busy)queueMicrotask(()=>this.api.error(Error('Hardware busy')));
    this.pending=[];
    super.configure(config);
   }
   encode(frame,{keyFrame}){
    h.encoded++;
    if(h.stall){this.encodeQueueSize=2;setImmediate(h.cancel);return;}
    if(h.drop&&!frame.timestamp||h.lastMissing&&h.encoded===Math.ceil(h.samples*this.options.framerate/44100))return;
    this.pending.push(makeChunk(frame.timestamp,keyFrame?'key':'delta',frame.duration,h.packetSize));
    if(this.pending.length>h.delay)this.api.output(this.pending.shift());
   }
   flush(){
    h.flushes.push(h.encoded);
    if(h.busy&&this.options.hardwareAcceleration)return new Promise((_,reject)=>setImmediate(()=>reject(Error('Stale flush'))));
    while(this.pending.length)this.api.output(this.pending.shift());
    return Promise.resolve();
   }
  },
  AudioEncoder:class extends Encoder{
   configure(config){h.audio=config;super.configure(config);}
   encode(input){
    this.frames=(this.frames||0)+input.numberOfFrames;
    this.packets=this.packets||0;
    while(this.packets<Math.floor(this.frames/960)){
     this.api.output(makeChunk(this.packets++*20000,'key',20000),{decoderConfig:{description:opus}});
    }
   }
  }
 };
 vm.runInNewContext(source,context);
 h.module=context.LightForgeMovie;
 h.run=(options={})=>h.module.exportMovie({project,preview,show,view:'director',signal,...options});
 h.cancel=()=>controller.abort();
 return h;
}

test('streamed movie seals every frame, stereo sample and seek index in a partial final second',async()=>{
 const h=harness(),progress=[];
 const result=await h.run({height:2160,fps:60,onProgress:o=>progress.push(o.progress)});
 assert.equal(h.audioFrames,h.samples);
 assert.equal(result.frames,134);
 assert.deepEqual(h.times,Array.from({length:134},(_,i)=>i/60));
 assert.equal(h.view,'director');assert.equal(h.aborted,0);assert.equal(h.saveCount,1);
 assert.equal(h.closed,1);assert.equal(h.finish,2);assert.equal(h.events.size,0);
 assert.ok(progress.every((v,i)=>i===0||v>=progress[i-1]));
 const file=Buffer.concat(h.data),first=h.data[0];
 assert.equal(file.length,h.length);assert.equal(file.length,result.bytes);
 const segment=file.indexOf(Buffer.from('18538067','hex'))+12;
 const position=Number(first.readBigUInt64BE(first.length-8));
 assert.equal(file.readUInt32BE(segment+position),0x1c53bb6b);
 assert.ok(file.indexOf(Buffer.from('75a288','hex'),first.length)>=0,'final Opus packet padding was trimmed');
 assert.equal(file.readBigUInt64BE(segment-8)&0xffffffffffffffn,BigInt(file.length-segment));
});

test('video cancellation, failed copy, hidden GPU limits or missing frames free capture and staged files',async()=>{
 for(const options of [{drop:true},{downscale:true},{status:'!Copy verification failed.'},{status:'cancelled'},{cancelled:true}]){
  const h=harness(options);
  await assert.rejects(h.run({onProgress:o=>{if(options.cancelled&&o.progress>0)h.cancel();}}),
   options.cancelled||options.status==='cancelled'?{name:'AbortError'}:/skipped|resolution|verification/);
  assert.equal(h.aborted,1);assert.equal(h.closed,1);assert.equal(h.finish,2);assert.equal(h.events.size,0);
 }
});
test('unsupported encoders and mismatched soundtracks leave the viewer untouched',async()=>{
 const h=harness({noCodec:true});await assert.rejects(h.run(),/WebView/);
 assert.equal(h.saveCount,0);assert.equal(h.closed,0);
 const changed=harness();changed.samples=88200;await assert.rejects(changed.run(),/matching durations/);
 assert.equal(changed.closed,0);
});
test('hardware negotiation falls back on an unsupported or busy encoder without changing quality',async()=>{
 for(const opts of [{},{noHardware:true},{busy:true}]){
  const h=harness({...opts,samples:44100});
  const result=await h.run({profile:'efficient'});
  const cfg=h.videos.at(-1);
  assert.equal(h.videos.length,opts.busy?2:1);
  assert.equal(cfg.hardwareAcceleration,opts.busy||opts.noHardware?undefined:'prefer-hardware');
  assert.equal(cfg.latencyMode,'quality');assert.equal(cfg.bitrate,10000000);
  assert.equal(h.audio.bitrate,320000);assert.equal(h.audio.opus.complexity,10);
  assert.equal(result.frames,30);assert.equal(h.encoded,30);assert.equal(h.saveCount,1);
  assert.equal(h.expected,h.module.formatFor({profile:'efficient'},h.samples).estimatedBytes);
 }
});
test('delayed codecs produce identical clusters, bounded lookahead and a final frame check',async()=>{
 const baseline=harness({samples:44100*4+1});
 await baseline.run();
 assert.deepEqual(baseline.flushes.filter(Boolean),[121]);
 for(const delay of [3,30,65]){
  const h=harness({delay,samples:baseline.samples});
  await h.run();
  assert.deepEqual(Buffer.concat(h.data),Buffer.concat(baseline.data));
  assert.deepEqual(h.flushes.filter(Boolean),delay>30?[60,120,121]:[121]);
 }
 const missing=harness({delay:4,lastMissing:true});
 await assert.rejects(missing.run(),/frames were lost/);
 assert.equal(missing.aborted,1);assert.equal(missing.saveCount,0);
});
test('only service jobs can render hidden and use the larger bridge, with no change to the film',async()=>{
 const setup={samples:44100,packetSize:11000};
 const visible=harness(setup),worker=harness({...setup,service:true,hidden:true});
 await visible.run();
 await worker.run({onProgress:o=>assert.doesNotMatch(o.detail,/Keep LightForge open|Choose a folder/)});
 assert.deepEqual(Buffer.concat(worker.data),Buffer.concat(visible.data));
 assert.equal(Math.max(...visible.data.map(b=>b.length)),48*1024);
 assert.equal(Math.max(...worker.data.map(b=>b.length)),192*1024);
 assert.ok(worker.data.length<visible.data.length);
 const page=harness();
 await assert.rejects(page.run({background:true,onProgress:o=>{if(o.progress>0)page.hide();}}),/Keep LightForge open/);
 assert.equal(page.aborted,1);assert.equal(page.events.size,0);assert.equal(page.closed,1);
 const stopped=harness({service:true,hidden:true});
 await assert.rejects(stopped.run({onProgress:o=>{if(o.progress>0)stopped.stop=true;}}),{name:'AbortError'});
 assert.equal(stopped.aborted,1);assert.equal(stopped.saveCount,0);assert.equal(stopped.closed,1);
});
test('cancelling an encoder stuck at backpressure releases file, frame and codecs',async()=>{
 const h=harness({stall:true});
 await assert.rejects(h.run(),{name:'AbortError'});
 assert.equal(h.aborted,1);assert.equal(h.closed,1);assert.equal(h.finish,2);assert.equal(h.events.size,0);
});
test('calibration ZIP uses a separate fixed name and writes in bounded chunks',async()=>{
 const h=harness(),bytes=new Uint8Array(130000);bytes.set([80,75,3,4]);
 const result=await h.module.saveCalibration(bytes);
 assert.equal(result.name,'LightForge-Calibration.zip');assert.equal(h.name,result.name);
 assert.equal(h.length,bytes.length);assert.equal(h.data.length,3);assert.ok(h.data.every(b=>b.length<=48*1024));
 assert.deepEqual(Buffer.concat(h.data),Buffer.from(bytes));
 await assert.rejects(h.module.saveCalibration(new Uint8Array(0)),/ZIP/);
 await assert.rejects(h.module.saveCalibration(new Uint8Array(5*1024*1024+1)),/ZIP/);
});

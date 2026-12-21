/* Offline show film. WebCodecs consumes the original mix and independently
 * rendered frames. A slow GPU changes export time, never the presentation clock.
 * Allow one extra second of codec lookahead beyond the current WebM cluster. */
(function(root){
'use strict';
const TICKS=10000, US=1000000, NS=1000000000, CHUNK=48*1024, OPUS_RATE=320000;
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
// A hidden page can have second-long timer intervals. Yield to WebCodecs
// and input events via a task instead of sleeping between rendered frames.
function yieldTask(){
 if(root.scheduler?.yield)return root.scheduler.yield();
 if(!root.MessageChannel)return sleep(0);
 const {port1,port2}=new root.MessageChannel();
 return new Promise(resolve=>{
  port1.onmessage=()=>{port1.close();port2.close();resolve();};
  port2.postMessage(0);
 });
}
function inService(){return !!root.AndroidMovie&&typeof root.AndroidFilmWorker?.cancelled==='function';}
const cancel=()=>new DOMException('Export cancelled.','AbortError');
function check(signal){ if(signal?.aborted)throw cancel(); }
function join(...parts){
 const bytes=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));
 let start=0;
 for(const p of parts){bytes.set(p,start);start+=p.length;}
 return bytes;
}
function integer(n,size){
 if(!Number.isSafeInteger(n)||n<0)throw Error('Invalid film position.');
 if(!size){size=1;while(n>=256**size)size++;}
 const bytes=new Uint8Array(size);
 for(let i=size-1;i>=0;i--){bytes[i]=n%256;n=Math.floor(n/256);}
 if(n)throw Error('Film position exceeds the container limit.');
 return bytes;
}
function sizeOf(n,size){
 if(!size){size=1;while(n>=128**size-1)size++;}
 const bytes=integer(n,size);
 bytes[0]|=128>>(size-1);
 return bytes;
}
function element(id,...payload){
 const size=payload.reduce((n,b)=>n+b.length,0);
 return join(integer(id),sizeOf(size),...payload);
}
const uint=(id,n)=>element(id,integer(n));
const string=(id,text)=>element(id,new TextEncoder().encode(text));
function double(id,n){
 const b=new Uint8Array(8);new DataView(b.buffer).setFloat64(0,n);return element(id,b);
}
// WebM version 4. 100 microsecond ticks keep a one-second cluster's block
// offsets within the signed 16-bit field, even for an hour-long show.
const EBML=element(0x1a45dfa3,uint(0x4286,1),uint(0x42f7,1),uint(0x42f2,4),uint(0x42f3,8),
 string(0x4282,'webm'),uint(0x4287,4),uint(0x4285,2));
const SEGMENT=integer(0x18538067), CUES=0x1c53bb6b;
const startOfSegment=EBML.length+SEGMENT.length+8;
function prefix(payloadLength,cues){
 // Fixed width fields let a bounded random write seal the file after the
 // final cue. SeekHead avoids a sequential scan before the first seek.
 const seek=element(0x114d9b74,element(0x4dbb,element(0x53ab,integer(CUES)),element(0x53ac,integer(cues,8))));
 return join(EBML,SEGMENT,sizeOf(payloadLength,8),seek);
}
function tracks({width,height,duration,fps},opus){
 const info=element(0x1549a966,uint(0x2ad7b1,NS/TICKS),double(0x4489,duration*TICKS),string(0x4d80,'LightForge'),string(0x5741,'LightForge'));
 const video=element(0xae,uint(0xd7,1),uint(0x73c5,1),uint(0x83,1),string(0x86,'V_VP9'),
  uint(0x23e383,Math.round(NS/fps)),element(0xe0,uint(0xb0,width),uint(0xba,height)));
 if(!opus||opus.length<19||String.fromCharCode(...opus.subarray(0,8))!=='OpusHead'||opus[9]!==2)
  throw Error('This device did not supply the stereo Opus header.');
 const delay=opus[10]+256*opus[11];
 const audio=element(0xae,uint(0xd7,2),uint(0x73c5,2),uint(0x83,2),string(0x86,'A_OPUS'),element(0x63a2,opus),
  uint(0x56aa,Math.round(delay*NS/48000)),uint(0x56bb,80000000),element(0xe1,double(0xb5,48000),uint(0x9f,2)));
 return {header:join(info,element(0x1654ae6b,video,audio)),delay};
}
function blockParts(packet,base){
 const offset=packet.tick-base;
 if(offset<0||offset>32767)throw Error('The encoder returned a frame outside its cluster.');
 const header=Uint8Array.of(128|packet.track,offset>>8,offset&255,packet.key?128:0);
 if(packet.lastDuration){
  // The last frame may be shorter than 1/fps. Preserve a delta frame's
  // dependency on its predecessor when converting to a BlockGroup.
  header[3]=0;
  const ref=packet.key?new Uint8Array():element(0xfb,integer(65536-packet.previousDelta,2));
  return [element(0xa0,element(0xa1,header,packet.bytes),uint(0x9b,packet.lastDuration),ref)];
 }
 // SimpleBlock is the common case. Copy each packet directly into its
 // final cluster instead of first constructing a second packet-sized array.
 if(!packet.trim)return [integer(0xa3),sizeOf(header.length+packet.bytes.length),header,packet.bytes];
 // Opus encodes full 20 ms packets. Discard only the padding at the end
 // of the music, in nanoseconds. CodecDelay removes its pre-skip up front.
 header[3]=0;
 return [element(0xa0,element(0xa1,header,packet.bytes),element(0x75a2,integer(packet.trim,8)))];
}
function block(packet,base){return join(...blockParts(packet,base));}
class WebM{
 constructor(destination,format){
  this.destination=destination;this.format=format;this.bytes=0;this.cues=[];
 }
 async write(bytes){await this.destination.append(bytes);this.bytes+=bytes.length;}
 async start(opus){
  const {header,delay}=tracks(this.format,opus);
  this.delay=delay;
  await this.write(prefix(0,0));await this.write(header);
 }
 async cluster(second,video,audio){
  if(second!==this.cues.length||!video[0]?.key||video[0].tick!==second*TICKS)
   throw Error('The encoder missed a key frame. No incomplete film was saved.');
  const base=second*TICKS;
  this.cues.push(element(0xbb,uint(0xb3,base),element(0xb7,uint(0xf7,1),uint(0xf1,this.bytes-startOfSegment))));
  const packets=[...video,...audio].sort((a,b)=>a.tick-b.tick||a.track-b.track);
  await this.write(element(0x1f43b675,uint(0xe7,base),...packets.flatMap(p=>blockParts(p,base))));
 }
 async finish(){
  const pos=this.bytes-startOfSegment;
  // Do not spread the full cue list as arguments on mobile JS stacks.
  const table=new Uint8Array(this.cues.reduce((n,v)=>n+v.length,0));
  let i=0;for(const c of this.cues){table.set(c,i);i+=c.length;}
  await this.write(element(CUES,table));
  await this.destination.patch(prefix(this.bytes-startOfSegment,pos));
 }
}
function formatFor({height=1080,fps=30,profile='master',clipSeconds=0,startSeconds,endSeconds},sourceSamples){
 if(![1080,2160].includes(height)||![30,60].includes(fps))throw Error('Choose 1080p or 4K and 30 or 60 frames per second.');
 if(!['efficient','master'].includes(profile))throw Error('Choose Efficient or Master video compression.');
 if(!Number.isSafeInteger(sourceSamples)||sourceSamples<=0||sourceSamples>44100*14401)throw Error('No valid soundtrack is available.');
 if(![0,10,30].includes(clipSeconds))throw Error('Choose the whole show, 10 seconds or 30 seconds.');
 const loop=endSeconds!==undefined;
 if(!loop&&startSeconds===undefined)startSeconds=0;
 if(!Number.isFinite(startSeconds)||startSeconds<0||loop&&startSeconds>=sourceSamples/44100)
  throw Error(loop?'Set loop marker A within this song.':'Choose a valid start time for the clip.');
 let samples,startSample;
 if(loop){
  if(clipSeconds)throw Error('Choose either the rehearsal loop or a fixed clip length.');
  if(!Number.isFinite(endSeconds)||endSeconds<0||endSeconds>14401||endSeconds>sourceSamples/44100+.021)
   throw Error('Set loop marker B within this song.');
  // Decimal playheads such as 0.2 and 0.3 can subtract to just below 0.1.
  if(endSeconds-startSeconds<.1-1e-9)throw Error('Set B at least a tenth of a second after A.');
  // Resolve both markers independently. A show can extend a single frame
  // past the WAV, so clamp B without moving A or adding silence.
  startSample=Math.round(startSeconds*44100);
  samples=Math.min(sourceSamples,Math.round(endSeconds*44100))-startSample;
 }else{
  // A preset near the end backs up just enough for the requested length.
  samples=clipSeconds?Math.min(sourceSamples,clipSeconds*44100):sourceSamples;
  startSample=Math.min(sourceSamples-samples,Math.round(startSeconds*44100));
 }
 const duration=samples/44100,width=height===2160?3840:1920;
 const baseRate=profile==='efficient'?(height===2160?26:10):(height===2160?55:20);
 const frames=Math.ceil(samples*fps/44100),bitrate=baseRate*(fps===60?1500000:1000000);
 const estimatedBytes=Math.ceil(duration*(bitrate+OPUS_RATE)/8);
 return {startSample,samples,startSeconds:startSample/44100,...(loop?{loop,endSeconds:(startSample+samples)/44100}:{}),
  clipSeconds,duration,width,height,frames,fps,bitrate,profile,estimatedBytes};
}
function encoded(chunk){
 const bytes=new Uint8Array(chunk.byteLength);chunk.copyTo(bytes);
 if(!bytes.length)throw Error('The device returned an empty media packet.');
 return bytes;
}
// Convert at the exact rational 160/147 ratio. Handing 44.1 kHz directly
// to Opus added encoder-specific latency beyond its advertised pre-skip.
// As in the vocal frontend, each phase has a normalized, symmetric-window
// sinc kernel. Here both stereo channels keep the full music passband.
const radius=80;
let kernels;
function kernel(phase){
 const weights=new Float64Array(2*radius),cutoff=.962;
 let gain=0;
 for(let k=0;k<weights.length;k++){
  const x=k+1-radius-phase/160,angle=Math.PI*x/radius;
  const window=.42+.5*Math.cos(angle)+.08*Math.cos(2*angle);
  weights[k]=(x===0?cutoff:Math.sin(Math.PI*x*cutoff)/(Math.PI*x))*window;
  gain+=weights[k];
 }
 for(let k=0;k<weights.length;k++)weights[k]/=gain;
 return weights;
}
async function stereo48(reader,start,count,padding){
 if(!kernels)kernels=Array.from({length:160},(_,i)=>kernel(i));
 const first=Math.floor(start*147/160)-radius;
 const end=Math.ceil((start+count)*147/160)+radius;
 const [left,right]=await reader.stereo44100(first,end-first);
 const stride=count+padding,data=new Float32Array(2*stride);
 for(let i=0;i<count;i++){
  const pos=(start+i)*147,center=Math.floor(pos/160),taps=kernels[pos-center*160];
  const offset=center-first-radius+1;
  let l=0,r=0;
  for(let k=0;k<taps.length;k++){
   const c=taps[k];
   l+=left[offset+k]*c;r+=right[offset+k]*c;
  }
  data[i]=l;data[stride+i]=r;
 }
 return data;
}
// The resampling filter reads both sides of each output sample. Treat a
// clip exactly like an independent WAV, with silence beyond either edge.
function clipReader(reader,{startSample,samples}){
 if(samples===reader.samples)return reader;
 return {async stereo44100(first,count){
  const lo=Math.max(first,0),hi=Math.min(first+count,samples);
  const channels=await reader.stereo44100(startSample+lo,hi-lo);
  if(hi-lo===count)return channels;
  return channels.map(channel=>{
   const padded=new Float32Array(count);
   padded.set(channel,lo-first);
   return padded;
  });
 }};
}
function movieName(project,{loop,clipSeconds,duration}={}){
 const stem=String(project.name||'').replace(/[^a-zA-Z0-9 -]+/g,' ').trim().replace(/\s+/g,'-')||'Show';
 const suffix=loop?'-Loop':clipSeconds?(duration===clipSeconds?'-Clip-'+clipSeconds+'s':'-Clip'):'';
 return 'LightForge-'+stem.slice(0,60-suffix.length)+suffix+'.webm';
}
function base64(bytes){
 if(typeof bytes.toBase64==='function')return bytes.toBase64();
 let s='';for(let i=0;i<bytes.length;i+=4096)s+=String.fromCharCode(...bytes.subarray(i,i+4096));
 return btoa(s);
}
async function destination(name,type,estimate,signal,progress){
 check(signal);
 const native=root.AndroidMovie;
 if(native){
  const service=inService()&&type==='video/webm',chunk=service?4*CHUNK:CHUNK;
  const id=native.begin(name,Math.ceil(estimate));
  if(!id||id.startsWith('!'))throw Error(id?.slice(1)||'Android could not prepare a local file.');
  return {
   async append(bytes){
    for(let i=0;i<bytes.length;i+=chunk){
     check(signal);
     if(!native.append(id,base64(bytes.subarray(i,i+chunk))))throw Error('Could not write the temporary file. Check free storage and retry.');
     if(i&&i%(8*chunk)===0)await yieldTask();
    }
   },
   async patch(bytes){if(!native.patch(id,base64(bytes)))throw Error('The film index could not be saved.');},
   async finish(bytes){
    check(signal);
    if(!native.save(id,bytes))throw Error(service?'Could not finish the movie file.':'Could not open the Android save dialog.');
    for(;;){
     check(signal);
     const status=native.status(id);
     if(status==='done')return;
     if(status==='cancelled')throw cancel();
     if(!status||status.startsWith('!'))throw Error(status?.slice(1)||'Android could not verify the saved file.');
     progress(service||status==='saving'?'Saving and checking the file…':'Choose a folder on this device.');
     await sleep(180);
    }
   },
   abort(){native.abort(id);}
  };
 }
 if(root.Android)throw Error('Update LightForge to save this file on Android.');
 // Chromium may store large Blobs in its temporary backing store. Keep only
 // the first header replaceable and compose the download without flattening.
 const parts=[];
 return {
  async append(bytes){check(signal);parts.push(new Blob([bytes]));},
  async patch(bytes){if(bytes.length!==parts[0]?.size)throw Error('Film index size mismatch.');parts[0]=new Blob([bytes]);},
  async finish(bytes){
   check(signal);
   const file=new Blob(parts,{type});
   if(file.size!==bytes)throw Error('Download size mismatch.');
   const url=URL.createObjectURL(file),link=document.createElement('a');
   link.href=url;link.download=name;document.body.appendChild(link);
   try{link.click();}finally{link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}
  },
  abort(){parts.length=0;}
 };
}
function notify(onProgress,stage,progress,detail){onProgress?.({stage,progress,detail});}
async function saveCalibration(input,{signal,onProgress}={}){
 const bytes=input instanceof Blob?new Uint8Array(await input.arrayBuffer()):input;
 if(!(bytes instanceof Uint8Array)||bytes.length<4||bytes.length>5*1024*1024||bytes[0]!==80||bytes[1]!==75)
  throw Error('The calibration ZIP is missing or too large.');
 const name='LightForge-Calibration.zip';
 const dest=await destination(name,'application/zip',bytes.length,signal,detail=>notify(onProgress,'save',.97,detail));
 try{await dest.append(bytes);await dest.finish(bytes.length);return {name,bytes:bytes.length};}
 catch(e){dest.abort();throw e;}
}
async function exportMovie(options){
 const {preview,show,project,signal,view,onProgress}=options;
 check(signal);
 if(!project?.audioUrl||!show?.validation?.valid||!preview?.startCapture)throw Error('Create and check your show before rendering a video.');
 if(!root.VideoEncoder||!root.AudioEncoder||!root.VideoFrame||!root.AudioData)
  throw Error('This device needs a WebView with WebCodecs video and audio encoding.');
 const url=new URL(project.audioUrl,root.location.href);
 if(url.origin!==root.location.origin||!['blob:','https:','http:'].includes(url.protocol))throw Error('Choose the original local soundtrack.');
 const reader=new root.LightForgeWavReader(url.href);
 notify(onProgress,'movie',0,'Checking the original soundtrack and video encoder…');
 await reader.open();
 const format=formatFor(options,reader.samples);
 const {frames,width,height,fps,bitrate,duration}=format;
 if(reader.rate!==44100||reader.channels!==2||!Number.isFinite(show.duration)||Math.abs(show.duration-reader.samples/44100)>.021)
  throw Error('The original stereo soundtrack and show must have matching durations. Reopen the project.');
 const videoConfig={codec:height===2160?'vp09.00.51.08':'vp09.00.41.08',width,height,bitrate,framerate:fps,latencyMode:'quality'};
 const audioSource=clipReader(reader,format),audioSamples=Math.round(format.samples*160/147);
 const audioConfig={codec:'opus',numberOfChannels:2,sampleRate:48000,bitrate:OPUS_RATE,opus:{frameDuration:20000,signal:'music',complexity:10}};
 const hardwareConfig={...videoConfig,hardwareAcceleration:'prefer-hardware'};
 const supported=async(encoder,config)=>{
  try{return (await encoder.isConfigSupported(config)).supported;}catch{return false;}
 };
 const [hardware,automatic,stereo]=await Promise.all([supported(root.VideoEncoder,hardwareConfig),
  supported(root.VideoEncoder,videoConfig),supported(root.AudioEncoder,audioConfig)]);
 if(!(hardware||automatic)||!stereo)
  throw Error('This WebView cannot encode the selected VP9 and Opus movie. Choose a supported size or update WebView.');
 const name=movieName(project,format),service=inService();
 const progress=detail=>notify(onProgress,'save',.99,detail);
 const dest=await destination(name,'video/webm',format.estimatedBytes,signal,progress);
 let capture,video,audio,opus,failure,started=false,finished=false,hidden=false;
 const videoPackets=[],audioPackets=[];
 let sample=0,audioPacket=0,encodedFrames=0,encodedAudio=0;
 const mux=new WebM(dest,format);
 let wake;
 const fail=e=>{failure=failure||e;wake?.();};
 const suspend=()=>{if(document.hidden){hidden=true;wake?.();}};
 const verify=()=>{
  check(signal);
  if(service&&root.AndroidFilmWorker.cancelled())throw cancel();
  if(hidden)throw Error('Keep LightForge open while rendering a movie.');
  if(failure)throw failure;
 };
 // Resume immediately on output, dequeue, flush, cancellation or error. The
 // timer only guards a missing event or a codec stalled after a GPU reset.
 async function drain(pending){
  const start=performance.now();
  while(pending()){
   verify();
   if(performance.now()-start>120000)throw Error('The encoder has stopped responding. Close other apps and try again.');
   await new Promise(resolve=>{
    wake=()=>{
     clearTimeout(timer);
     signal?.removeEventListener?.('abort',wake);
     wake=null;
     resolve();
    };
    const timer=setTimeout(wake,250);
    signal?.addEventListener?.('abort',wake,{once:true});
   });
  }
  verify();
 }
 async function flush(encoder){
  let waiting=true;
  // Closing a failed acceleration probe can reject its outstanding flush
  // after the replacement encoder has already started.
  encoder.flush().then(()=>{waiting=false;wake?.();},e=>{
   if(encoder===video||encoder===audio)fail(e);
  });
  await drain(()=>waiting);
 }
 async function feedAudio(until){
  const count=Math.min(audioSamples,until)-sample;
  if(count<=0)return;
  // Some WebCodecs implementations flush only through the last input
  // packet boundary. Include two silent lookahead packets so the tail after
  // Opus pre-skip is present, then trim only to the original sample count.
  const padding=sample+count===audioSamples?2*960:0;
  const data=await stereo48(audioSource,sample,count,padding);
  verify();
  const input=new root.AudioData({format:'f32-planar',numberOfChannels:2,sampleRate:48000,numberOfFrames:count+padding,
   timestamp:Math.round(sample*US/48000),data});
  try{audio.encode(input);}finally{input.close();}
  sample+=count;
  if(sample===audioSamples)await flush(audio);
 }
 function configureVideo(config){
  const encoder=new root.VideoEncoder({error:e=>{if(video===encoder)fail(e);},output(chunk){
   if(video!==encoder)return;
   try{
    const expected=Math.round(encodedFrames*US/fps);
    if(Math.abs(chunk.timestamp-expected)>1||encodedFrames>=frames)throw Error('The video encoder skipped or reordered a frame.');
    videoPackets.push({track:1,tick:Math.round(encodedFrames*TICKS/fps),bytes:encoded(chunk),key:chunk.type==='key'});
    encodedFrames++;
    wake?.();
   }catch(e){fail(e);}
  }});
  video=encoder;
  encoder.ondequeue=()=>wake?.();
  encoder.configure(config);
 }
 async function writeCluster(second){
  const end=Math.min((second+1)*fps,frames),final=end===frames;
  await drain(()=>!opus||audioPacket<(second+1)*50&&sample<audioSamples);
  if(!started){await mux.start(opus);started=true;}
  const targetPackets=final?Math.ceil((audioSamples+mux.delay)/960):(second+1)*50;
  const count=targetPackets-encodedAudio;
  if(count<0||count>audioPackets.length)throw Error('The encoder truncated the soundtrack.');
  const current=audioPackets.splice(0,count);
  encodedAudio+=count;
  if(final&&current.length)current[current.length-1].trim=Math.max(0,Math.round((encodedAudio*960-mux.delay-audioSamples)*NS/48000));
  const pictures=videoPackets.splice(0,end-second*fps);
  if(final){
   const last=pictures[pictures.length-1];
   last.lastDuration=Math.max(1,Math.round(duration*TICKS)-last.tick);
   last.previousDelta=last.tick-Math.round((frames-2)*TICKS/fps);
  }
  await mux.cluster(second,pictures,current);
 }
 try{
  if(!service){document.addEventListener('visibilitychange',suspend);suspend();}
  verify();
  if(hardware){
   // Some WebViews advertise hardware support even while the hardware
   // encoder is busy. Confirm configuration before borrowing the preview.
   try{configureVideo(hardwareConfig);await flush(video);}
   catch(error){
    if(!automatic)throw error;
    if(video&&video.state!=='closed')video.close();
    video=null;failure=null;verify();
    configureVideo(videoConfig);
   }
  }else configureVideo(videoConfig);
  audio=new root.AudioEncoder({error:fail,output(chunk,metadata){
   try{
    if(metadata?.decoderConfig?.description)opus=new Uint8Array(metadata.decoderConfig.description);
    if(Math.abs(chunk.timestamp-audioPacket*20000)>2||Math.abs(chunk.duration-20000)>1)
     throw Error('The audio encoder changed the timing of the soundtrack.');
    audioPackets.push({track:2,tick:audioPacket*200,bytes:encoded(chunk),key:true});audioPacket++;
    wake?.();
   }catch(e){fail(e);}
  }});
  audio.configure(audioConfig);
  capture=await preview.startCapture({show,width,height,view});
  let next=0;
  for(let second=0;second*fps<frames;second++){
   // Keep one short lookahead for the Opus encoder. Only the final audio
   // flush includes padding. Never restart the encoder at a cluster edge.
   await feedAudio((second+1)*48000+4800);
   const end=Math.min((second+1)*fps,frames);
   for(let f=second*fps;f<end;f++){
    await drain(()=>video.encodeQueueSize>1);
    if(next<second&&encodedFrames>=second*fps)await writeCluster(next++);
    // Keep camera paths, lights and movement on absolute show time. Only
    // the WebM timestamps and the extracted audio start at zero.
    const canvas=capture.draw((format.startSample+f*(44100/fps))/44100);
    if(canvas.width!==width||canvas.height!==height)throw Error('The graphics device could not maintain the selected resolution.');
    const timestamp=Math.round(f*US/fps);
    // Snapshot in the same task as the draw, before the WebGL buffer clears.
    const frame=new root.VideoFrame(canvas,{timestamp,duration:Math.round((f+1)*US/fps)-timestamp});
    try{video.encode(frame,{keyFrame:f%fps===0});}finally{frame.close();}
    if(f%3===0||f+1===frames){
     notify(onProgress,'movie',.98*((f+1)/frames),`Rendering frame ${f+1} of ${frames}.`+(service?'':' Keep LightForge open.'));
     await yieldTask();
    }
   }
   // Keep feeding the encoder across one-second seek points. A device
   // withholding more than a full second of output gets an explicit drain.
   if(end===frames||encodedFrames<second*fps){
    await flush(video);
    if(encodedFrames!==end)throw Error('One or more video frames were lost. Retry the export.');
   }
   while(next<=second&&encodedFrames>=Math.min((next+1)*fps,frames))await writeCluster(next++);
  }
  verify();
  await mux.finish();
  capture.close();capture=null;
  document.removeEventListener('visibilitychange',suspend);
  progress('Preparing the movie for saving…');
  await dest.finish(mux.bytes);
  finished=true;
  return {name,bytes:mux.bytes,frames,width,height,fps,startSeconds:format.startSeconds,duration,estimatedBytes:format.estimatedBytes,
   ...(format.loop?{loop:true,endSeconds:format.endSeconds}:{})};
 }finally{
  document.removeEventListener('visibilitychange',suspend);
  if(video&&video.state!=='closed')video.close();
  if(audio&&audio.state!=='closed')audio.close();
  try{capture?.close();}finally{if(!finished)dest.abort();}
 }
}
root.LightForgeMovie=Object.freeze({exportMovie,formatFor,saveCalibration,base64});
if(typeof module!=='undefined'&&module.exports)module.exports={WebM,formatFor,integer,sizeOf,prefix,tracks,block,stereo48,movieName,exportMovie,saveCalibration};
})(globalThis);

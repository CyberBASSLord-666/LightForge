/* GAME Large singing transcription adapter. Original integration: MIT.
 * Model weights / deterministic-input graph derivative: CC BY-NC-SA 4.0.
 * openvpi/GAME v1.0.3. Float32, 8 diffusion steps, author's 0.2 thresholds.
 * Output is estimated dominant sung notes, never lyrics or calibrated certainty.
 */
(function(root){'use strict';
const RATE=44100,CORE=12,HALO=2,STEPS=8,FULL_SAMPLES=RATE*(CORE+2*HALO);
const round=n=>Math.round(n*1000)/1000;
function noise(length,seed){const out=new Float32Array(length);let x=seed>>>0;for(let i=0;i<length;i++){x^=x<<13;x^=x>>>17;x^=x<<5;out[i]=((x>>>0)+.5)/4294967296;}return out;}
function free(out){if(out)for(const t of Object.values(out))t.dispose?.();}
function validNotes(notes,samples){
 if(!Array.isArray(notes)||!(notes.length<=Math.ceil(samples/RATE/.06)))return false;
 for(let i=0;i<notes.length;i++){const n=notes[i];if(!n||!Number.isFinite(n.start)||!Number.isFinite(n.end)||!Number.isFinite(n.midi)||n.midi<0||n.midi>127||n.start<0||n.end-n.start<.06-1e-6||n.end>samples/RATE+.001||(i&&n.start<notes[i-1].end-1e-6))return false;}
 return true;
}
function nativeFailure(cause){if(cause?.name==='AbortError'||cause?.code==='native-game-fallback'||cause?.code==='native-game-retirement-pending'||cause?.code==='native-game-fence-failed')return cause;const error=new Error('Native singing transcription requested a verified WASM restart.');error.code='native-game-fallback';return error;}
function nativeSamples(pcm,language,seed){
 if(!(pcm instanceof Float32Array)||pcm.length<1||pcm.length>FULL_SAMPLES||![0,1,2,3,4].includes(language)||!Number.isInteger(seed)||seed<0||seed>0xffffffff)throw nativeFailure();
 const samples=pcm.length;
 for(let i=0;i<samples;i++)if(!Number.isFinite(pcm[i]))throw nativeFailure();
 return samples;
}
async function create({ort,baseUrl,onProgress=()=>{},checkpoint,telemetry,nativeInfer}){
 // These disjoint spans measure local work only; native bridge waits are not model inference.
 const timed=(name,fn)=>telemetry?.measure?telemetry.measure('performance.'+name,fn,{component:'game'}):fn();
 const timedAsync=(name,fn)=>telemetry?.measureAsync?telemetry.measureAsync('performance.'+name,fn,{component:'game',runtime:'onnxruntime-web-wasm'}):fn();
 const sessions={},manifest=await(await fetch(new URL('manifest.json',baseUrl))).json(),native=typeof nativeInfer==='function',execution=native?'native-game-v1':'wasm-v1';let loaded=false,released=false;
 async function load(){
  if(released)throw Error('Singing transcription is closed.');if(loaded)return;
  try{for(const name of ['encoder','dur2bd','segmenter','bd2dur','estimator']){onProgress('Loading '+name);sessions[name]=await timedAsync('model_initialization',()=>ort.InferenceSession.create(new URL(name+'.onnx',baseUrl).href,{executionProviders:['wasm'],graphOptimizationLevel:'all',enableCpuMemArena:false,enableMemPattern:false}));}loaded=true;}
  catch(e){await Promise.allSettled(Object.values(sessions).map(s=>s.release()));for(const name of Object.keys(sessions))delete sessions[name];throw e;}
 }
 async function reset(){
  const active=Object.values(sessions);for(const name of Object.keys(sessions))delete sessions[name];loaded=false;
  await Promise.allSettled(active.map(s=>s.release?.()));
 }
 const tensor=(type,data,dims)=>new ort.Tensor(type,data,dims);
 const run=(name,feeds)=>timedAsync('model_inference',()=>sessions[name].run(feeds));
 async function infer(pcm,language,seed,onStep=()=>{}){
  if(released)throw Error('Singing transcription is closed.');
  if(native){
   // The bridge can transfer ownership of this PCM and detach its buffer.
   const samples=nativeSamples(pcm,language,seed);
   try{
    // Bridge transport/session waits are not graph-inference measurements.
    const invoke=()=>nativeInfer(pcm,language,seed,onStep),notes=await (telemetry?.measureAsync?telemetry.measureAsync('native.game.wait',invoke,{component:'game',runtime:'onnxruntime-android-cpu'}):invoke());
    if(!validNotes(notes,samples))throw nativeFailure();
    return notes.map(n=>({start:n.start,end:n.end,midi:n.midi}));
   }catch(error){throw nativeFailure(error);}
  }
  await load();
  const owned=[],own=t=>(owned.push(t),t);let encoded,known,previous,timing,estimated;
  try{
   encoded=await run('encoder',{waveform:own(tensor('float32',pcm,[1,pcm.length])),duration:own(tensor('float32',Float32Array.of(pcm.length/RATE),[1]))});onStep(1/(STEPS+2));
   known=await run('dur2bd',{durations:own(tensor('float32',Float32Array.of(pcm.length/RATE),[1,1])),maskT:encoded.maskT});
   const lang=own(tensor('int64',BigInt64Array.of(BigInt(language)),[1])),threshold=own(tensor('float32',Float32Array.of(.2),[])),radius=own(tensor('int64',BigInt64Array.of(2n),[]));
   for(let k=0;k<STEPS;k++){
    const time=tensor('float32',Float32Array.of(k/STEPS),[1]),random=tensor('float32',timed('preprocessing',()=>noise(encoded.maskT.data.length,(seed+k*2654435761)>>>0)),encoded.maskT.dims);
    let next;try{next=await run('segmenter',{x_seg:encoded.x_seg,maskT:encoded.maskT,known_boundaries:known.boundaries,prev_boundaries:previous?.boundaries||known.boundaries,language:lang,threshold,radius,t:time,random_uniform:random});}finally{time.dispose();random.dispose();}
    free(previous);previous=next;onStep((k+2)/(STEPS+2));
   }
   timing=await run('bd2dur',{boundaries:previous.boundaries,maskT:encoded.maskT});
   estimated=await run('estimator',{x_est:encoded.x_est,boundaries:previous.boundaries,maskT:encoded.maskT,maskN:timing.maskN,threshold});
   const result=timed('postprocessing',()=>{const result=[];let start=0;
   for(let i=0;i<timing.durations.data.length;i++){const length=timing.durations.data[i],end=start+length,midi=estimated.scores.data[i];if(!Number.isFinite(length)||length<0||!Number.isFinite(midi))throw Error('Singing transcription returned invalid note data.');if(timing.maskN.data[i]&&estimated.presence.data[i]&&length>=.06&&midi>=0&&midi<=127)result.push({start,end,midi});start=end;}return result;});
   onStep(1);return result;
  }finally{free(encoded);free(known);free(previous);free(timing);free(estimated);owned.forEach(t=>t.dispose());}
 }
 async function inferGroup(requests,size,onStep){
  if(released)throw Error('Singing transcription is closed.');
  const method=size===4?'quad':'batch';
  if(!native||typeof nativeInfer[method]!=='function'||!Array.isArray(requests)||requests.length!==size)throw nativeFailure();
  // Check every slot, including holes, and retain the clocks before transfer.
  const lengths=[];
  for(let i=0;i<size;i++){
   const request=requests[i];
   if(!request)throw nativeFailure();
   const samples=nativeSamples(request.pcm,request.language,request.seed);
   if(size===4&&samples!==FULL_SAMPLES)throw nativeFailure();
   lengths.push(samples);
  }
  try{
   const invoke=()=>nativeInfer[method](requests,onStep),notes=await (telemetry?.measureAsync?telemetry.measureAsync('native.game.wait',invoke,{component:'game',runtime:'onnxruntime-android-cpu',passages:size}):invoke());
   // A malformed member invalidates the whole native response before any write.
   if(!Array.isArray(notes)||notes.length!==size)throw nativeFailure();
   for(let i=0;i<size;i++)if(!validNotes(notes[i],lengths[i]))throw nativeFailure();
   return notes.map(passage=>passage.map(note=>({start:note.start,end:note.end,midi:note.midi})));
  }catch(error){throw nativeFailure(error);}
 }
 const inferBatch=(requests,onStep=()=>{})=>inferGroup(requests,2,onStep);
 return {manifest,infer,inferBatch,async process(read,total,{language=0,onProgress=()=>{}}={}){
  if(released)throw Error('Singing transcription is closed.');
  if(![0,1,2,3,4].includes(language)||!Number.isSafeInteger(total)||total<1||total>RATE*14401)throw Error('Invalid transcription request.');
  const notifyProgress=onProgress;let reportedProgress=0;
  onProgress=(value,info)=>{if(Number.isFinite(value)){reportedProgress=Math.max(reportedProgress,Math.max(0,Math.min(1,value)));notifyProgress(reportedProgress,info);}};
  const notes=[],duration=total/RATE,chunks=Math.ceil(duration/CORE),prepared=new Map();let restoredPassages=0;
  const canBatch=native&&typeof nativeInfer.batch==='function',canQuad=native&&typeof nativeInfer.quad==='function';
  // Compare only useful 16 s work in this job, without replaying any PCM.
  // A group spans four independent calls. If it no longer beats two pairs,
  // let the remaining passages use smaller groups and checkpoint sooner.
  const adaptive=canQuad&&canBatch&&typeof nativeInfer.groupTime==='function';
  const stamp=()=>{try{const t=nativeInfer.groupTime();return Number.isFinite(t)&&t>=0?t:null;}catch{return null;}};
  let pairMs=null,backOff=false;
  async function prepare(index){
   const pending=prepared.get(index);
   if(pending?.inferred)return pending;
   // A prospective group may have stopped at a cache hit or silence. Recheck
   // any unused entry after the intervening native work. Keep only owned PCM.
   const coreStart=index*CORE,coreEnd=Math.min(duration,coreStart+CORE),start=Math.max(0,coreStart-HALO),end=Math.min(duration,coreEnd+HALO),first=Math.round(start*RATE),last=Math.min(total,Math.round(end*RATE)),key='game-'+language+'-'+index,stored=await checkpoint?.read(key);
   const restored=!!(stored&&stored.model===manifest.id&&stored.steps===STEPS&&stored.first===first&&stored.last===last&&(stored.execution||'wasm-v1')===execution&&validNotes(stored.notes,last-first));
   if(!restored&&pending?.pcm)return pending;
   return {coreStart,coreEnd,start,first,last,key,restored,candidates:restored?stored.notes:null,inferred:false};
  }
  async function readPassage(item){
   if(item.pcm)return;
   const pcm=await read(item.first,item.last-item.first);if(!(pcm instanceof Float32Array)||pcm.length!==item.last-item.first)throw Error('Singing audio clock is incomplete.');
   item.peak=timed('preprocessing',()=>{let peak=0;for(const x of pcm){if(!Number.isFinite(x))throw Error('Singing audio contains invalid samples.');peak=Math.max(peak,Math.abs(x));}return peak;});item.pcm=pcm;
  }
  for(let i=0;i<chunks;i++){
   const item=await prepare(i);prepared.delete(i);const {coreStart,coreEnd,start,first,last,key,restored}=item;
   let candidates;
   onProgress(i/chunks,{passageIndex:i+1,passageCount:chunks,passagesCompleted:i,restoredPassages});
   if(restored){candidates=item.candidates;restoredPassages++;}
   else{
    if(!item.inferred){
     await readPassage(item);
     // Four adjacent cores must each have both original two-second halos.
     // Equal-length pairs retain the existing rule, including short tracks.
     const interiors=Math.floor((total-HALO*RATE)/(CORE*RATE))-i;
     const control=adaptive&&pairMs===null&&interiors>=6;
     const fullQuad=canQuad&&!backOff&&!control&&i>0&&last-first===FULL_SAMPLES&&interiors>=4;
     const limit=fullQuad?4:canBatch?2:1,group=[item];
     if(item.peak>1e-5)for(let offset=1;offset<limit&&i+offset<chunks;offset++){
      const next=await prepare(i+offset);
      if(next.restored||next.last-next.first!==last-first)break;
      await readPassage(next);prepared.set(i+offset,next);
      if(next.peak<=1e-5)break;
      group.push(next);
     }
     const size=group.length===4?4:canBatch&&group.length>=2?2:1;
     if(size>1){
      const requests=group.slice(0,size).map((entry,offset)=>({pcm:entry.pcm,language,seed:(2025+(i+offset)*104729)>>>0}));
      const measure=adaptive&&!backOff&&last-first===FULL_SAMPLES;
      const before=measure?stamp():null;
      let fraction=0;
      const results=await inferGroup(requests,size,p=>{
       if(!Number.isFinite(p))return;
       fraction=Math.max(fraction,Math.min(1,p));
       const offset=Math.min(size-1,Math.floor(fraction*size));
       onProgress((i+fraction*size)/chunks,{passageIndex:i+1+offset,passageCount:chunks,passagesCompleted:i,restoredPassages});
      });
      if(measure){
       const after=stamp();
       if(before===null||after===null||after<=before)backOff=true;
       else if(size===2)pairMs=after-before;
       else if(pairMs!==null&&after-before>=2*pairMs)backOff=true;
      }
      for(let j=0;j<size;j++){group[j].candidates=results[j];group[j].inferred=true;group[j].pcm=null;}
     }
     if(!item.inferred){item.candidates=item.peak>1e-5?await infer(item.pcm,language,(2025+i*104729)>>>0,p=>onProgress((i+p)/chunks,{passageIndex:i+1,passageCount:chunks,passagesCompleted:i,restoredPassages})):[];item.pcm=null;}
    }
    candidates=item.candidates;await checkpoint?.write(key,{first,last,model:manifest.id,steps:STEPS,notes:candidates,...(native?{execution}:{})});
   }
   timed('postprocessing',()=>{for(const n of candidates){
    const a=start+n.start,b=Math.min(duration,start+n.end);
    // Each chunk owns its core. A note carried in from the left context
    // extends the preceding same-pitch sustain instead of creating a seam
    // attack. Real within-core rearticulations retain separate boundaries.
    if(b<=coreStart||a>=coreEnd)continue;
    const previous=notes[notes.length-1],carry=a<coreStart;
    if(carry&&previous&&previous.end>=coreStart-.04&&Math.abs(previous.midi-n.midi)<.75){previous.end=round(Math.min(coreEnd,b));continue;}
    const na=Math.max(coreStart,a),nb=Math.min(coreEnd,b);
    if(nb>na)notes.push({start:round(na),end:round(nb),midi:Math.round(n.midi*100)/100,source:'game-large',estimated:true,continuation:carry});
   }});
   onProgress((i+1)/chunks,{passageIndex:i+1,passageCount:chunks,passagesCompleted:i+1,restoredPassages,checkpointSaved:!!checkpoint});
   // GAME's five graphs are much larger than the compact rhythm model. A
   // bounded reload every four 12-second passages prevents allocator growth
   // from turning a long song into a renderer kill. It does not alter graph
   // inputs, diffusion steps, note filtering, or checkpoint contents.
   if((i+1)%4===0&&i+1<chunks){onProgress((i+1)/chunks,{passageIndex:i+1,passageCount:chunks,passagesCompleted:i+1,restoredPassages,sessionReset:true});await reset();}
  }
  const filtered=timed('postprocessing',()=>{notes.sort((a,b)=>a.start-b.start);for(let i=0;i<notes.length-1;i++)notes[i].end=Math.min(notes[i].end,notes[i+1].start);return notes.filter(n=>n.end-n.start>=.06-1e-6);});
  return {notes:filtered,model:manifest.id,frameSeconds:.01,steps:STEPS,language,sourceClock:'Original decoded PCM',lyricsAligned:false,confidenceIsProbability:false,...(native?{runtime:'onnxruntime-android-cpu'}:{})};
 },async release(){if(released)return;released=true;await reset();}};
}
function fuse(detail,transcription){
 const notes=[],accents=detail.accents.filter(a=>a.kind==='entrance'),contour={step:.04,midi:new Array(detail.pitchContour.midi.length).fill(0),confidence:new Array(detail.pitchContour.midi.length).fill(0)};
 for(const n of transcription.notes){
  // Two independent checks: learned sung-note presence and actual vocal-source
  // phrasing/classifier evidence. Speech and separation bleed do not become
  // certain singing merely because the pitch model returns a MIDI value.
  const phrase=detail.phrases.find(p=>p.kind!=='speech'&&Math.min(p.end,n.end)-Math.max(p.start,n.start)>=Math.min(.08,(n.end-n.start)*.5));
  if(!phrase)continue;
  const start=Math.max(n.start,phrase.start),end=Math.min(n.end,phrase.end);if(end-start<.06-1e-6)continue;
  const step=detail.envelopeStep||.02;let strength=0,peakTime=start;
  for(let i=Math.floor(start/step);i<Math.ceil(end/step);i++)if((detail.envelope[i]||0)>strength){strength=detail.envelope[i];peakTime=i*step;}
  const note={...n,start:round(start),end:round(end),frequency:round(440*2**((n.midi-69)/12)),confidence:phrase.confidence,strength:round(strength),peakTime:round(Math.min(end,Math.max(start,peakTime))),type:end-start>=.35?'held-note':'note'};
  notes.push(note);if(!n.continuation&&!accents.some(a=>Math.abs(a.time-start)<.06))accents.push({time:note.start,strength:Math.max(.25,note.strength),confidence:phrase.confidence,kind:'sung-note-onset',source:'game-large',estimated:true});
  for(let i=Math.ceil(start/.04);i*.04<end&&i<contour.midi.length;i++){contour.midi[i]=note.midi;contour.confidence[i]=phrase.confidence;}
 }
 // Unvoiced articulations still matter; retain measured source-energy events
 // when they are separated from a neural note onset by at least 80 ms.
 for(const a of detail.accents)if(a.kind!=='entrance'&&!accents.some(b=>Math.abs(a.time-b.time)<.08))accents.push(a);
 return {...detail,notes,accents:accents.sort((a,b)=>a.time-b.time),pitchContour:contour,transcription,method:'GAME Large neural sung-note boundaries and pitches, with separated-source expression and singing/speech evidence',timing:{...detail.timing,pitchFrameMs:10,alignment:'Neural note boundaries on the source PCM clock, gated by separated voice evidence; no word alignment'},diagnostics:{...detail.diagnostics,version:2,noteModel:transcription.model,notes:notes.length,heldNotes:notes.filter(n=>n.type==='held-note').length,neuralCandidates:transcription.notes.length,neuralRejected:transcription.notes.length-notes.length,confidenceMeaning:'Containing voice phrase evidence, not a calibrated GAME note probability'}};
}
root.LightForgeGAME={create,fuse,noise,validNotes};
if(typeof module!=='undefined'&&module.exports)module.exports=root.LightForgeGAME;
})(typeof self!=='undefined'?self:globalThis);

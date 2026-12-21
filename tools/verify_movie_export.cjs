/* Optional real WebGL / WebCodecs smoke test. No network, microphone or
 * private project input. Requires Playwright Chromium, ffmpeg and ffprobe.
 * Run node tools/verify_movie_export.cjs [1080|2160] [30|60].
 * SwiftShader can take many minutes at UHD. This is not a phone benchmark. */
'use strict';
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {execFileSync}=require('node:child_process');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {chromium}=require('playwright');
const web=path.resolve(__dirname,'../web');
const height=Number(process.argv[2]||1080),fps=Number(process.argv[3]||30);
assert.ok([1080,2160].includes(height)&&[30,60].includes(fps));
const width=height===2160?3840:1920;
const origin='https://appassets.androidplatform.net';
// Input is a fixed, already compiled sequence. Exercise the production
// decoder and renderer without running the music analysis or planners.
const scripts=['version.js','analysis/wav-reader.js','engine/vehicle-profile.js',
 'engine/show-engine.js','movie-export.js','preview/vehicle-preview.js'];
const files=new Map(scripts.map(s=>['/'+s,[path.join(web,s),'application/javascript']]));
for(const name of ['highland.glb','studio-environment.rgba16f.gz'])
 files.set('/preview/models/'+name,[path.join(web,'preview/models',name),'application/octet-stream']);
const hashes=()=>Object.fromEntries(Array.from(files,([name,[file]])=>[name,createHash('sha256').update(fs.readFileSync(file)).digest('hex')]));
const html='<!doctype html><meta charset="utf-8"><style>canvas{width:390px;height:340px;display:block}</style>'+
 '<canvas></canvas><p id="previewStatus"></p><input type=file hidden><video hidden muted></video>'+
 scripts.map(s=>'<script src="/'+s+'"></script>').join('');

async function capture({height,fps}){
 const samples=44100,frames=new Uint8Array(50*200);
 for(let f=0;f<50;f++){
  for(const c of [1,5,25,28,30])frames[f*200+c-1]=(f%10)<5?255:0;
  for(const c of [2,6,14,23])frames[f*200+c-1]=(f%10)<5?0:255;
 }
 // A stereo test tone with known silent gaps. Left and right have opposite
 // polarity to expose an accidental mono analysis source or channel swap.
 const wav=new Uint8Array(44+samples*4),d=new DataView(wav.buffer);
 const str=(i,t)=>wav.set(new TextEncoder().encode(t),i);
 str(0,'RIFF');d.setUint32(4,wav.length-8,true);str(8,'WAVEfmt ');d.setUint32(16,16,true);
 d.setUint16(20,1,true);d.setUint16(22,2,true);d.setUint32(24,44100,true);
 d.setUint32(28,176400,true);d.setUint16(32,4,true);d.setUint16(34,16,true);
 str(36,'data');d.setUint32(40,samples*4,true);
 for(let i=0;i<samples;i++){
  const value=i%22050<4410?Math.round(23000*Math.sin(i*440*2*Math.PI/44100)):0;
  d.setInt16(44+i*4,value,true);d.setInt16(46+i*4,-value,true);
 }
 const audioUrl=URL.createObjectURL(new Blob([wav],{type:'audio/wav'}));
 const show={frames,frameCount:50,stepMs:20,channels:200,channelCount:200,duration:1,
  validation:{valid:true},sections:[{start:0,end:1,label:'Test'}]};
 const preview=window.preview;
 const before=[preview.view,preview.canvas.width,preview.canvas.height];
 let progress=0;
 try{
  const result=await LightForgeMovie.exportMovie({preview,show,project:{name:'Test',audioUrl},fps,height,view:'director',
   onProgress:o=>{
    if(o.progress<progress)throw Error('Progress went backwards');
    if(o.progress>0)console.log(o.detail);
    progress=o.progress;
   }});
  if(before.some((n,i)=>n!==[preview.view,preview.canvas.width,preview.canvas.height][i]))
   throw Error('Capture did not restore the preview');
  if(preview.renderer.getContext().getError())throw Error('WebGL error after capture');
  return result;
 }finally{URL.revokeObjectURL(audioUrl);}
}
async function seek(){
 const video=document.querySelector('video');
 const file=URL.createObjectURL(document.querySelector('input').files[0]);
 const image=document.createElement('canvas');
 image.width=80;image.height=45;
 const ctx=image.getContext('2d');
 try{
  await new Promise((resolve,reject)=>{video.onloadedmetadata=resolve;video.onerror=()=>reject(Error('Playback failed'));video.src=file;});
  const frames=[];
  for(const time of [.87,.05]){
   await new Promise((resolve,reject)=>{video.onseeked=resolve;video.onerror=()=>reject(Error('Seek failed'));video.currentTime=time;});
   ctx.drawImage(video,0,0,image.width,image.height);
   frames.push([...ctx.getImageData(0,0,image.width,image.height).data]);
  }
  return {duration:video.duration,width:video.videoWidth,height:video.videoHeight,
   changed:frames[0].some((n,i)=>Math.abs(n-frames[1][i])>12)};
 }finally{URL.revokeObjectURL(file);}
}
function inspect(file){
 const decoded=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_entries',
  'stream=codec_name,width,height,nb_read_frames,avg_frame_rate','-of','json',file],{encoding:'utf8'}));
 const [video,audio]=decoded.streams;
 assert.equal(video.codec_name,'vp9');assert.equal(audio.codec_name,'opus');
 assert.equal(video.width,width);assert.equal(video.height,height);
 assert.equal(video.avg_frame_rate,fps+'/1');assert.equal(Number(video.nb_read_frames),fps);
 const pcm=execFileSync('ffmpeg',['-v','error','-i',file,'-map','0:a:0','-f','f32le','-']);
 assert.equal(pcm.length,48000*2*4,'Opus priming or final padding altered duration');
 for(const start of [0,24000]){
  let signal=0,quiet=0,sum=0;
  for(let i=start+240;i<start+4500;i++){
   const l=pcm.readFloatLE(i*8),r=pcm.readFloatLE(i*8+4);
   signal+=l*Math.sin(i*440*2*Math.PI/48000);
   quiet+=Math.abs(pcm.readFloatLE((i+9600)*8));sum+=Math.abs(l+r);
  }
  assert.ok(signal>1100&&sum<100&&quiet<10,'Audio polarity, sync or silence changed');
 }
}
(async()=>{
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'lightforge-movie-'));
 let browser;
 try{
  const sources=hashes();
  const executablePath=process.env.PLAYWRIGHT_EXECUTABLE_PATH;
  browser=await chromium.launch({headless:true,...(executablePath?{executablePath}:{}),
   args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
  const page=await browser.newPage({viewport:{width:420,height:820},deviceScaleFactor:1,reducedMotion:'reduce',acceptDownloads:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',e=>{
   if(e.type()==='error')errors.push(e.text().slice(0,300));
   if(e.type()==='log'&&e.text().startsWith('Rendering frame'))console.error(e.text());
  });
  await page.route('**/*',route=>{
   const url=new URL(route.request().url());
   if(url.origin===origin&&url.pathname==='/')return route.fulfill({contentType:'text/html',body:html});
   if(url.origin===origin&&files.has(url.pathname)){
    const [file,contentType]=files.get(url.pathname);return route.fulfill({path:file,contentType});
   }
   errors.push('Blocked '+url.pathname);return route.abort();
  });
  await page.goto(origin+'/');
  assert.equal(await page.evaluate(()=>{window.preview=new VehiclePreview(document.querySelector('canvas'));return preview.ready;}),true);
  await page.waitForFunction(()=>preview.loaded&&preview.renderCount>0&&!preview._raf&&preview.isVisible(),null,{timeout:180000});
  const [result,download]=await Promise.all([page.evaluate(capture,{height,fps}),page.waitForEvent('download',{timeout:3600000})]);
  const file=path.join(temp,'probe.webm');await download.saveAs(file);
  assert.equal(fs.statSync(file).size,result.bytes);assert.equal(result.frames,fps);
  await page.setInputFiles('input',file);
  const playback=await page.evaluate(seek);
  assert.deepEqual(playback,{duration:1,width,height,changed:true});
  assert.deepEqual(errors,[]);inspect(file);
  assert.deepEqual(hashes(),sources,'A rendering input changed during the probe');
  console.log(JSON.stringify({passed:true,scope:'Desktop Chromium with SwiftShader',result,playback,sources}));
 }finally{await browser?.close();fs.rmSync(temp,{recursive:true,force:true});}
})().catch(error=>{console.error(error);process.exitCode=1;});

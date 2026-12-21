/* Optional offline browser smoke test. Use PLAYWRIGHT_EXECUTABLE_PATH to
 * select Chromium. Requires ffmpeg and ffprobe. A hidden 160 × 90 page
 * stands in for the service WebView. This does not test Android lifecycle.
 * Pass --clip for a 300-frame excerpt starting off the frame and beat grid. */
'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {chromium}=require('playwright');
const runWorker=require('../tests/worker-harness.cjs');
const web=path.resolve(__dirname,'../web'),origin='https://appassets.androidplatform.net';
const clip=process.argv.includes('--clip'),start=clip?44100+1237:0;
const sourceSeconds=clip?12:1,seconds=clip?10:1;

function soundtrack(){
 const samples=44100*sourceSeconds,b=Buffer.alloc(44+4*samples);
 b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);
 b.writeUInt16LE(1,20);b.writeUInt16LE(2,22);b.writeUInt32LE(44100,24);b.writeUInt32LE(176400,28);
 b.writeUInt16LE(4,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(b.length-44,40);
 for(let i=0;i<samples;i++){
  const selected=i>=start&&i<start+seconds*44100;
  const v=Math.round(20000*Math.sin((i-start)*(selected?440:880)*2*Math.PI/44100));
  b.writeInt16LE(v,44+i*4);b.writeInt16LE(-v,46+i*4);
 }
 return b;
}
async function project(){
 const music={duration:sourceSeconds,bpm:120,beats:Array.from({length:sourceSeconds*2},(_,i)=>i/2),waveform:[.4],beatConfidence:.9,
  sections:[{start:0,end:sourceSeconds,energy:.7}],analysisVersion:6};
 const settings={dance:'off',stepMs:20};
 const {compiled,show}=await runWorker(path.join(web,'engine'),{action:'generate',music,settings});
 assert.equal(show.validation.valid,true);
 return {name:'Probe',projectId:'runner-probe',needAnalysis:false,music,settings,compiled};
}
function bridges(config){
 Object.defineProperty(document,'hidden',{value:true});
 const result=window.probe={progress:[],chunks:[],error:'',saved:false};
 window.AndroidFilmWorker={
  cancelled:()=>false,config:()=>JSON.stringify(config),fail:message=>{result.error=message;},
  progress:(fraction,detail)=>{
   result.progress.push(fraction);
   if(fraction>0){
    result.last=Number(document.getElementById('film').dataset.time);
    result.first??=result.last;
   }
   if(!config.clipSeconds||!fraction||fraction===.98||result.progress.length%10===0)console.log(detail);
  }
 };
 window.AndroidMovie={
  begin(name,estimate){result.name=name;result.estimate=estimate;return 'token';},
  append(id,data){if(id!=='token'||data.length>262144)return false;result.chunks.push(data);return true;},
  patch(id,data){if(id!=='token'||data.length!==result.chunks[0].length)return false;result.chunks[0]=data;return true;},
  save(id,bytes){if(id!=='token')return false;result.bytes=bytes;result.saved=true;return true;},
  status:()=> 'done',abort:()=>{result.error=result.error||'Movie was aborted.';}
 };
}
async function run(browser,damaged){
 const saved=await project(),wav=soundtrack();
 if(damaged)saved.compiled.metaSHA256='0'.repeat(64);
 const page=await browser.newPage({viewport:{width:160,height:90},deviceScaleFactor:1});
 const errors=[],requests=new Set();
 page.on('pageerror',error=>errors.push(error.message));
 page.on('console',event=>{
  if(event.type()==='error')errors.push(event.text());
  if(event.type()==='log')console.error(event.text());
 });
 await page.route('**/*',route=>{
  const request=route.request(),url=new URL(request.url()),p=url.pathname;
  requests.add(p);
  if(url.origin===origin&&request.method()==='GET'){
   if(p==='/film/project.json')return route.fulfill({json:saved});
   if(p==='/film/audio.wav'){
    const range=/^bytes=(\d+)-(\d+)$/.exec(request.headers().range);
    if(range){
     const start=Number(range[1]),end=Math.min(wav.length-1,Number(range[2]));
     return route.fulfill({status:206,contentType:'audio/wav',body:wav.subarray(start,end+1),
      headers:{'Content-Range':'bytes '+start+'-'+end+'/'+wav.length}});
    }
   }
   if(/^\/(movie-runner\.html|(version|movie-runner|movie-export)\.js|(engine|analysis)\/[\w-]+\.js|preview\/(vehicle-preview\.js|models\/[\w.-]+))$/.test(p))
    return route.fulfill({path:path.join(web,p),contentType:p.endsWith('.html')?'text/html':p.endsWith('.js')?'application/javascript':'application/octet-stream'});
  }
  errors.push('Blocked '+p);return route.abort();
 });
 await page.addInitScript(bridges,{projectId:saved.projectId,frameSHA256:saved.compiled.sha256,
  ...(clip?{clipSeconds:seconds,startSeconds:start/44100}:{}),
  profile:'efficient',height:1080,fps:30,stage:'studio',paint:0x3366ee,view:'director'});
 await page.goto(origin+'/movie-runner.html');
 await page.waitForFunction(()=>probe.error||probe.saved,null,{polling:250,timeout:1800000});
 const result=await page.evaluate(()=>probe);
 await page.close();
 assert.deepEqual(errors,[]);
 if(damaged){
  assert.match(result.error,/metadata checksum/);
  assert.equal(result.saved,false);assert.equal(result.chunks.length,0);
  assert.ok(!requests.has('/film/audio.wav'));return;
 }
 assert.equal(result.error,'');assert.equal(result.saved,true);
 assert.equal(result.name,clip?'LightForge-Probe-Clip-10s.webm':'LightForge-Probe.webm');
 assert.equal(result.estimate,1290000*seconds);
 assert.ok(Math.abs(result.first-start/44100)<.000051,'First frame lost the source clock');
 assert.ok(Math.abs(result.last-(start/44100+seconds-1/30))<.000051,'Last frame lost the source clock');
 assert.ok(result.progress.every((p,i)=>!i||p>=result.progress[i-1]));
 assert.equal(result.progress.at(-1),.98);
 const file=Buffer.concat(result.chunks.map(s=>Buffer.from(s,'base64')));
 assert.equal(file.length,result.bytes);
 return file;
}
function inspect(file){
 const decoded=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_entries',
  'stream=codec_name,width,height,nb_read_frames,avg_frame_rate','-of','json',file],{encoding:'utf8'}));
 const [video,audio]=decoded.streams;
 assert.equal(video.codec_name,'vp9');assert.equal(audio.codec_name,'opus');
 assert.equal(video.width,1920);assert.equal(video.height,1080);
 assert.equal(video.avg_frame_rate,'30/1');assert.equal(Number(video.nb_read_frames),30*seconds);
 const limits={maxBuffer:8*1024*1024};
 const pcm=execFileSync('ffmpeg',['-v','error','-i',file,'-map','0:a:0','-f','f32le','-'],limits);
 assert.equal(pcm.length,48000*2*4*seconds);
 for(let block=0;block<seconds*10;block++){
  let left=0,right=0;
  for(let i=block*4800;i<(block+1)*4800;i++){
   const s=Math.sin(i*440*2*Math.PI/48000);
   left+=pcm.readFloatLE(i*8)*s;right+=pcm.readFloatLE(i*8+4)*s;
  }
  assert.ok(left>1000&&right< -1000,'Stereo polarity or timing changed');
 }
 const keys=execFileSync('ffprobe',['-v','error','-select_streams','v','-show_entries','packet=pts_time,flags',
  '-of','csv=p=0',file],{encoding:'utf8'}).split('\n').filter(s=>s.includes('K')).map(parseFloat);
 for(let i=0;i<seconds;i++)assert.ok(keys.includes(i),'Missing seek point at '+i);
 const pixels=execFileSync('ffmpeg',['-v','error','-i',file,'-an','-vf','scale=80:45','-pix_fmt','gray','-f','rawvideo','-'],limits);
 assert.equal(pixels.length,80*45*30*seconds);
 assert.ok(pixels.some((x,i)=>Math.abs(x-pixels[i%(80*45)])>40),'The film is blank or frozen');
 return decoded;
}
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lightforge-runner-'));
 let browser;
 try{
  browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH,
   args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
  await run(browser,true);
  const bytes=await run(browser,false),file=path.join(dir,'probe.webm');
  fs.writeFileSync(file,bytes);
  console.log(JSON.stringify({passed:true,scope:'Chromium with simulated Android bridges',bytes:bytes.length,...inspect(file)}));
 }finally{await browser?.close();fs.rmSync(dir,{recursive:true,force:true});}
})().catch(error=>{console.error(error);process.exitCode=1;});

#!/usr/bin/env node
'use strict';
// node tools/benchmark_native_bridge.cjs [--baseline <trusted git commit>]
// Requires Playwright Chromium or PLAYWRIGHT_EXECUTABLE_PATH. No model or audio files.
const {execFileSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const fs=require('node:fs'),path=require('node:path');
const {parseArgs}=require('node:util');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const {values}=parseArgs({options:{baseline:{type:'string',default:'3c6ea6fabb03c090cd2b9ba2b0ce143015b507a5'}}});
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8'});
const baseline=git('rev-parse','--verify','--end-of-options',values.baseline+'^{commit}').trim();
const warmupPairs=2,measuredPairs=6;
function median(times){
 const sorted=[...times].sort((a,b)=>a-b),mid=Math.floor(sorted.length/2);
 return (sorted[mid]+sorted[sorted.length-1-mid])/2;
}

// Executed in Chromium. The real bridge prepares the input, chunks it and
// processes every acknowledgement. Stop at Run, before inference or output.
async function measure({name,kind}){
 const game=kind==='game',prefix=game?'nativeGame':'nativeMdx';
 const api=window.bridges[name][kind];
 const samples=game?16*44100:4*3072*256;
 const input=new Float32Array(samples+2).subarray(1,samples+1);
 const expected=new Uint8Array(input.byteLength),view=new DataView(expected.buffer);
 let seed=42;
 for(let i=0;i<samples;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  input[i]=seed/2147483648-1;
  view.setFloat32(i*4,input[i],true);
 }
 const token='00000000-0000-4000-8000-000000000000',chunks=[];
 const uploading=JSON.stringify({token,state:'uploading'});
 const stop=new DOMException('Upload measured','AbortError');
 let elapsedMs;
 const bridge={
  [prefix+'Availability']:()=>JSON.stringify({available:true,...(game?{maxPcmGroupBytes:4*65532}:{})}),
  [prefix+'Begin']:()=>uploading,
  [prefix+'Append'](_job,_id,text){chunks.push(text);return uploading;},
  nativeGameAppendGroup(_job,_id,text){chunks.push(text);return uploading;},
  [prefix+'Run'](){elapsedMs=performance.now()-start;throw stop;},
  [prefix+'Cancel'](){},
  [prefix+'Status']:()=>JSON.stringify({token,state:'cancelled'}),
  [prefix+'Release']:()=>'{}'
 };
 const predict=api.create(bridge,'benchmark');
 const start=performance.now();
 try{if(game)await predict(input,0,42);else await predict(input);}
 catch(error){if(error!==stop)throw error;}
 finally{await predict.release();}
 // Historical GAME adapters used 48 KiB, then 65,532 bytes. Verify
 // negotiated group size on the worktree independently of the baseline.
 const chunkSize=!game?48*1024:name==='worktree'?(typeof Uint8Array.prototype.toBase64==='function'?4*65532:65532):
  atob(chunks[0]||'').length;
 if(![48*1024,65532,4*65532].includes(chunkSize)||!Number.isFinite(elapsedMs)||chunks.length!==Math.ceil(expected.length/chunkSize))
  throw Error(kind+' upload did not reach Run with the expected chunk count');
 // Validate every trial outside the timing window, including the short GAME tail.
 let offset=0;
 for(const text of chunks){
  const decoded=atob(text);
  if(decoded.length!==Math.min(chunkSize,expected.length-offset))throw Error(kind+' chunk length mismatch');
  for(let i=0;i<decoded.length;i++,offset++)
   if(decoded.charCodeAt(i)!==expected[offset])throw Error(kind+' byte mismatch at '+offset);
 }
 return {elapsedMs,verifiedBytes:offset,chunks:chunks.length};
}

async function main(){
 const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH});
 try{
  // Alternate in one foreground page so neither implementation runs in a background tab.
  const page=await browser.newPage({offline:true}),names=['baseline','worktree'];
  await page.evaluate(()=>{window.bridges={};});
  const report={scope:'Desktop Chromium upload through the final append, including GAME packing. Simulated Android bridge, no inference.',
   browser:browser.version(),baseline,warmupPairs,measuredPairs,order:'Alternating',sourceSha256:{}};
  for(const name of names){
   report.sourceSha256[name]={};
   for(const kind of ['mdx','game']){
    const file='web/background/native-'+kind+'.js';
    const content=name==='baseline'?git('show',baseline+':'+file):fs.readFileSync(path.join(root,file),'utf8');
    report.sourceSha256[name][kind]=createHash('sha256').update(content).digest('hex');
    await page.addScriptTag({content});
   }
   await page.evaluate(key=>{
    window.bridges[key]={mdx:window.LightForgeNativeMdx,game:window.LightForgeNativeGame};
    delete window.LightForgeNativeMdx;
    delete window.LightForgeNativeGame;
   },name);
  }
  report.nativeBase64=await page.evaluate(()=>typeof Uint8Array.prototype.toBase64==='function');
  for(const kind of ['mdx','game']){
   const trialsMs={baseline:[],worktree:[]},chunksPerTrial={};
   let last;
   for(let i=0;i<warmupPairs+measuredPairs;i++){
    for(const name of i%2?[...names].reverse():names){
     last=await page.evaluate(measure,{name,kind});
     if(chunksPerTrial[name]!==undefined&&chunksPerTrial[name]!==last.chunks)throw Error('Inconsistent transport size');
     chunksPerTrial[name]=last.chunks;
     if(i>=warmupPairs)trialsMs[name].push(last.elapsedMs);
    }
   }
   report[kind]={verifiedBytesPerTrial:last.verifiedBytes,chunksPerTrial,trialsMs,
    medianMs:Object.fromEntries(names.map(name=>[name,median(trialsMs[name])]))};
  }
  console.log(JSON.stringify(report,null,2));
 }finally{await browser.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});

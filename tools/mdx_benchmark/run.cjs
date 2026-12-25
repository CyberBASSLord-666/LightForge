#!/usr/bin/env node
// Opt-in Linux host comparison. Needs the pinned toolchain, JNI runtime and installed analysis assets.
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto');
const {execFileSync}=require('node:child_process'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),tools=path.resolve(process.env.LIGHTFORGE_TOOLCHAIN_DIR||path.join(root,'../toolchain'));
process.chdir(root);
require('../../web/analysis/dsp.js');
const M=require('../../web/analysis/separator-mdx.js'),Reader=require('../../web/analysis/wav-reader.js');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const bytes=x=>Buffer.from(x.buffer,x.byteOffset,x.byteLength);
const jdk=path.join(process.env.LIGHTFORGE_JAVA_HOME||path.join(tools,'jdk17'),'bin');
const jar=path.join(tools,'onnx/onnxruntime-1.25.1.jar');
const readFloats=p=>{const b=fs.readFileSync(p);return new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));};
const {INPUT_LENGTH,TRIM,CORE}=M.constants;
async function main(){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lightforge-mdx-'));
 const cp=[dir,path.join(tools,'test-json.jar'),jar].join(path.delimiter);
 try{
  const mocks=fs.readdirSync('tests/native-mdx-host',{recursive:true}).filter(f=>f.endsWith('.java')).map(f=>path.join('tests/native-mdx-host',f));
  const sources=['NativeMdxTask','MdxTiles','NativeRuntimeGuard'].map(f=>'android/src/com/cyberbasslord/lightforge/'+f+'.java');
  execFileSync(path.join(jdk,'javac'),['--release','17','-cp',cp,'-d',dir,...mocks,...sources,path.join(__dirname,'EnsembleBench.java')]);
  const wav=fs.readFileSync('web/demo/glass-castle.wav'),reader=new Reader('');
  reader.totalBytes=wav.length;reader.cached=wav.buffer.slice(wav.byteOffset,wav.byteOffset+wav.byteLength);
  await reader.open();
  const model=require('../../web/analysis/models/separator-mdx-model.json');
  const frontend=new M.Frontend();
  for(const [index,second] of [0,16,35].entries()){
   const stereo=await reader.stereo44100(second*44100-TRIM,INPUT_LENGTH);
   const encoded=frontend.encode(stereo);
   const trials=[];
   // Include input staging, a fresh JVM and model cache, 48 KiB uploads, both
   // ORT passes, result publication, Float32 reduction and stereo reconstruction.
   for(const threads of (index%2?[8,0]:[0,8])){
    const work=fs.mkdtempSync(path.join(dir,'job-'));
    const start=performance.now();
    fs.writeFileSync(path.join(work,'input0'),bytes(encoded));
    if(!threads)fs.writeFileSync(path.join(work,'input1'),bytes(encoded.map(v=>-v)));
    execFileSync(path.join(jdk,'java'),['-cp',cp,'com.cyberbasslord.lightforge.EnsembleBench',work,String(threads)],{timeout:650000});
    const prediction=readFloats(path.join(work,'output0'));
    if(!threads){
     const negative=readFloats(path.join(work,'output1'));
     for(let i=0;i<prediction.length;i++)prediction[i]=(prediction[i]-negative[i])*.5;
    }
    const vocals=frontend.decode(prediction,model.compensate).slice(TRIM,TRIM+CORE);
    const backing=new Float32Array(CORE);
    for(let i=0;i<CORE;i++)backing[i]=Math.fround((stereo[0][TRIM+i]+stereo[1][TRIM+i])*.5)-vocals[i];
    const seconds=(performance.now()-start)/1000;
    assert.ok(prediction.every(Number.isFinite)&&vocals.every(Number.isFinite)&&backing.every(Number.isFinite));
    trials.push({mode:threads?'paired8':'raw4',seconds,sha256:[prediction,vocals,backing].map(x=>sha(bytes(x)))});
    fs.rmSync(work,{recursive:true});
   }
   assert.deepEqual(trials[0].sha256,trials[1].sha256);
   console.log(JSON.stringify({second,model:model.sha256,trials}));
  }
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
}
main().catch(error=>{console.error(error);process.exitCode=1;});

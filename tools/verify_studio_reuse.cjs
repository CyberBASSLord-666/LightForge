#!/usr/bin/env node
'use strict';
// Opt-in real-model smoke test. No release qualification, external service,
// personal music, persistent browser profile or wall-time pass threshold.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright');
const {inventory,createServer,wavInfo}=require('../qa/locked-benchmark/capture-app.cjs');
const root=path.resolve(__dirname,'../web'),fixture=path.join(root,'demo/glass-castle.wav');

function testAudio(){
 const info=wavInfo(fixture),src=fs.readFileSync(fixture),stride=44100*4;
 assert.equal(info.channels,2);assert.equal(info.bits_per_sample,16);
 assert.equal(src.toString('ascii',36,40),'data');assert.ok(info.duration_seconds>=28);
 const bytes=Buffer.concat([src.subarray(0,44),src.subarray(44+18*stride,44+28*stride)]);
 bytes.writeUInt32LE(bytes.length-8,4);bytes.writeUInt32LE(bytes.length-44,40);
 return bytes;
}

async function main(){
 const whole=process.argv.includes('--whole');
 const audio=whole?fs.readFileSync(fixture):testAudio(),served=new Set(),lock=await inventory(root);
 const server=createServer(root,fixture,lock,served);
 let browser;
 try{
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
  const origin='http://127.0.0.1:'+server.address().port;
  browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH||undefined,args:['--enable-unsafe-swiftshader']});
  const page=await browser.newPage(whole?{viewport:{width:1350,height:910}}:{isMobile:true,hasTouch:true,viewport:{width:393,height:852}});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('requestfailed',request=>{
   if(request.url().startsWith('blob:')&&request.failure()?.errorText==='net::ERR_FILE_NOT_FOUND')errors.push('Expired project audio URL');
  });
  await page.route(/^https?:/,route=>{
   if(new URL(route.request().url()).origin===origin)return route.continue();
   errors.push('Unexpected external request');return route.abort();
  });
  await page.goto(origin+'/index.html');
  await page.waitForFunction(()=>window.LightForgeApp&&window.MusicAnalyzer&&crossOriginIsolated);
  async function importCopy(name){
   const old=await page.evaluate(()=>LightForgeApp.state.project?.id||null);
   await page.locator('#browserFile').setInputFiles({name,mimeType:'audio/wav',buffer:audio});
   await page.waitForFunction(id=>{
    const s=LightForgeApp.state;
    return s.project&&s.project.id!==id&&!s.loadingProject&&!s.busy;
   },old);
  }
  async function create(label,bpm){
   served.clear();
   const started=performance.now();
   await page.evaluate(override=>{
    if(override!==null){
     const el=document.getElementById('bpmOverride');el.value=override;
     el.dispatchEvent(new Event('change',{bubbles:true}));
    }
    document.getElementById('generate').click();
   },bpm);
   await page.waitForFunction(()=>LightForgeApp.state.busy);
   await page.waitForFunction(()=>!LightForgeApp.state.busy,null,{timeout:(whole?60:30)*60*1000});
   const elapsedMs=Math.round(performance.now()-started);
   const result=await page.evaluate(()=>{
    const {music,show,compiled,settings,needAnalysis}=LightForgeApp.state;
    const stages=music?.engine?.stages??{};
    return {valid:show?.validation.valid,quality:settings.analysisQuality,needAnalysis,bpm:music?.bpm,
     duration:music?.duration,passages:music?.separation?.chunks,maxError:show?.synchronization?.maxErrorMs,
     sha:compiled?.sha256,targets:show?.synchronization?.targets,
     restored:Object.keys(stages).filter(key=>stages[key].restored),
     beatHit:stages.rhythm?.profile?.cache?.some(e=>e.domain==='beat-this'&&e.outcome==='hit')};
   });
   const models=[...served].filter(name=>name.endsWith('.onnx')).length;
   console.log(JSON.stringify({label,elapsedMs,models,...result}));
   assert.equal(result.quality,'precision');assert.equal(result.valid,true);assert.equal(result.needAnalysis,false);
   assert.match(result.sha,/^[0-9a-f]{64}$/);assert.deepEqual(errors,[]);
   if(label==='cold'){
    assert.ok(models>0);assert.deepEqual(result.restored,[]);
    assert.equal(result.duration,whole?64:10);assert.equal(result.passages,whole?12:1);
    assert.ok(result.maxError<=10.01);
    assert.ok(result.targets.matched>0);assert.equal(result.targets.selected,result.targets.matched);
   }else{
    assert.equal(models,0);assert.ok(result.restored.includes('separation')&&result.restored.includes('voice'));
    if(label!=='original')assert.equal(result.beatHit,true);
   }
   return result;
  }
  await importCopy('Studio.wav');
  const cold=await create('cold',null);
  await page.reload();
  await page.waitForFunction(()=>LightForgeApp.state.show&&!LightForgeApp.state.loadingProject);
  assert.equal(await page.evaluate(()=>LightForgeApp.state.compiled.sha256),cold.sha);
  const edited=await create('tempo','134');
  assert.equal(edited.bpm,134);assert.notEqual(edited.sha,cold.sha);
  assert.equal((await create('original','')).sha,cold.sha);
  await importCopy('Second project.wav');
  assert.equal((await create('duplicate',null)).sha,cold.sha);
 }finally{
  await browser?.close();server.close();
 }
}
main().catch(error=>{console.error(error);process.exitCode=1;});

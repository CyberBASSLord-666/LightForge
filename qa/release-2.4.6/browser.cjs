'use strict';
/* CI browser integration. The Android bridge is simulated; WebGL, workers,
 * project editing, storage, audio, and exported bytes use the real web app. */
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),out=__dirname,output=path.join(out,'browser-verification.json');
const EVIDENCE_SESSION_SCHEMA='lightforge.evidence-session.v1';
const EVIDENCE_SESSION_PATTERN=/^[0-9a-f]{32,128}$/;
// Current release evidence is accepted only with the CI evidence session.
function writeJsonAtomic(file,value){
 const temporary=`${file}.${process.pid}.${crypto.randomBytes(8).toString('hex')}.tmp`;
 try{fs.writeFileSync(temporary,JSON.stringify(value,null,2)+'\n');fs.renameSync(temporary,file);}
 finally{if(fs.existsSync(temporary))fs.unlinkSync(temporary);}
}
function errorText(error){return error&&error.stack?error.stack:String(error);}
// Retain only already-sanitized diagnostic text, never project/music/DOM state.
// Bounded checkpoints plus first-seen error summaries retain less than 80 KiB
// of text. Handled application/resource errors need not trigger pageerror.
const DIAGNOSTIC_LIMITS={checkpoints:16,reportChars:4096,errors:24,errorChars:512};
function recordApplicationDiagnostics(receipt,phase,snapshot){
 assert.equal(typeof snapshot?.report,'string','Sanitized application diagnostics are unavailable');
 const diagnostics=receipt.applicationDiagnostics||(receipt.applicationDiagnostics={schema:'lightforge.browser-diagnostics.v1',checkpoints:[],unexpectedErrors:[],hasUnexpectedErrors:false,hasUnexpectedRecovery:false,checkpointOverflow:false});
 const errors=snapshot.report.split('\n').filter(line=>/^\S+ ERROR \[[^\]]+\]/.test(line));
 diagnostics.hasUnexpectedErrors||=errors.length>0;
 diagnostics.hasUnexpectedRecovery||=snapshot.recoveryVisible===true;
 for(const error of errors){
  const message=error.slice(0,DIAGNOSTIC_LIMITS.errorChars);
  if(diagnostics.unexpectedErrors.some(entry=>entry.message===message))continue;
  if(diagnostics.unexpectedErrors.length<DIAGNOSTIC_LIMITS.errors)diagnostics.unexpectedErrors.push({phase:phase.slice(0,64),message});
 }
 const checkpoint={phase:phase.slice(0,64),recoveryVisible:snapshot.recoveryVisible===true,errorCount:errors.length,reportTruncated:snapshot.report.length>DIAGNOSTIC_LIMITS.reportChars,report:snapshot.report.slice(-DIAGNOSTIC_LIMITS.reportChars)};
 if(diagnostics.checkpoints.length>=DIAGNOSTIC_LIMITS.checkpoints){diagnostics.checkpoints.shift();diagnostics.checkpointOverflow=true;}
 diagnostics.checkpoints.push(checkpoint);
}
async function captureApplicationDiagnostics(page,receipt,phase){
 const snapshot=await page.evaluate(()=>({report:window.LightForgeDiagnostics?.report?.(),recoveryVisible:document.getElementById('diagnosticRecovery')?.hidden===false}));
 recordApplicationDiagnostics(receipt,phase,snapshot);
 writeJsonAtomic(output,receipt);
}
// Run Deque's engine in the QA browser only. Retain rule IDs and counts,
// never DOM fragments, accessible names, form values or project data.
async function checkAccessibility(page,view){
 if(!await page.evaluate(()=>!!window.axe))await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
 const findings=await page.evaluate(async()=>{
  await document.fonts.ready;
  // Measure the settled panel, not the first translucent frame of a tab change.
  await Promise.allSettled(document.getAnimations()
   .filter(a=>Number.isFinite(a.effect?.getComputedTiming().endTime))
   .map(a=>a.finished));
  const tags=['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice'];
  const result=await window.axe.run(document,{runOnly:{type:'tag',values:tags}});
  return result.violations.map(rule=>({id:rule.id,count:rule.nodes.length}));
 });
 assert.deepEqual(findings,[],view+' accessibility findings: '+JSON.stringify(findings));
}
async function captureVisibleScore(page,width){
 await page.locator('#scoreCanvas').scrollIntoViewIfNeeded();
 await page.waitForFunction(()=>{const canvas=document.getElementById('scoreCanvas'),box=canvas.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);return canvas.clientWidth>0&&box.top<innerHeight&&box.bottom>0&&canvas.width===Math.round(canvas.clientWidth*dpr)&&canvas.height===Math.round(canvas.clientHeight*dpr);},{},{timeout:10000});
 await page.evaluate(async()=>{await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);});
 const dimensions=await page.evaluate(()=>{const canvas=document.getElementById('scoreCanvas');return {intrinsicWidth:canvas.width,intrinsicHeight:canvas.height,cssWidth:canvas.clientWidth,cssHeight:canvas.clientHeight,dpr:Math.min(2,devicePixelRatio||1)};});
 assert.equal(dimensions.intrinsicWidth,Math.round(dimensions.cssWidth*dimensions.dpr));
 assert.equal(dimensions.intrinsicHeight,Math.round(dimensions.cssHeight*dimensions.dpr));
 await page.locator('#scoreTimeline').screenshot({path:path.join(out,'score-'+width+'.png'),animations:'disabled'});
 return {viewportWidth:width,...dimensions};
}
async function checkPlaybackLayout(page){
 const original=page.viewportSize();
 await page.emulateMedia({reducedMotion:'reduce'});
 try{
  for(const [width,height] of [[915,412],[568,320],[412,915],[320,568]]){
   await page.setViewportSize({width,height});
   await page.evaluate(()=>{
    window.scrollTo({top:0,behavior:'instant'});
    document.getElementById('audio').currentTime=0;
    document.getElementById('playShow').click();
   });
   for(const expanded of [false,true]){
    const failures=await page.evaluate(async expanded=>{
     const audio=document.getElementById('audio');
     if(expanded)document.getElementById('previewMode').click();
     await new Promise(requestAnimationFrame);
     const nav=document.querySelector('.bottom-nav').getBoundingClientRect();
     const failed=['#carCanvas','#play','#seek','#previewMode'].filter(selector=>{
      const el=document.querySelector(selector),r=el.getBoundingClientRect();
      const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
      return !r.width||!r.height||r.top<0||r.bottom>nav.top||r.left<0||r.right>innerWidth||!el.contains(hit);
     });
     if(document.querySelector('.preview-card').classList.contains('expanded')!==expanded)failed.push('size');
     // Check pause in this same frame so a slow software GPU cannot play
     // through the end of the 64-second recording between driver actions.
     if(!expanded){
      if(audio.paused)failed.push('play');
      document.getElementById('play').click();
      if(!audio.paused)failed.push('pause');
     }
     return failed;
    },expanded);
    assert.deepEqual(failures,[],JSON.stringify({width,height,expanded,failures}));
   }
   await page.evaluate(()=>document.getElementById('previewMode').click());
  }
 }finally{
  await page.evaluate(()=>{const audio=document.getElementById('audio');audio.pause();audio.currentTime=0;});
  await page.setViewportSize(original);
  await page.emulateMedia({reducedMotion:null});
 }
}
async function checkTakeEditing(page,receipt){
 // Poll the compiler independently of the WebGL presentation clock. A
 // software GPU may still be drawing the first frame in this fresh context.
 const wait={timeout:120000,polling:200};
 const ready=()=>page.waitForFunction(()=>{
  const app=window.LightForgeApp,s=app?.state;
  return s?.show?.validation?.valid&&s.compiled&&!s.busy&&!s.loadingProject&&!s.composing&&app.currentShowMatches();
 },null,wait);
 // Compute both fingerprints from live frame bytes, independently of the
 // stored checksums and of SectionTakes.assertIsolated. The second excludes
 // exactly the samples beginning inside the selected half-open passage.
 const frames=()=>page.evaluate(async()=>{
  const {show,compiled}=LightForgeApp.state,section=show.sections[2];
  const hash=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),
    b=>b.toString(16).padStart(2,'0')).join('');
  const edge=t=>Math.ceil(t*1000/show.stepMs-1e-8)*show.channels;
  const outside=show.frames.slice();
  outside.fill(0,edge(section.start),edge(section.end));
  const all=await hash(show.frames);
  if(all!==compiled.sha256)throw Error('Live take differs from its saved frame hash.');
  return {all,outside:await hash(outside),start:section.start,end:section.end};
 });
 const compare=async(branch,expected)=>{
  await page.locator('#variation'+branch).click();
  await page.locator('#variation'+branch+'[aria-pressed="true"]').waitFor();
  await ready();
  assert.deepEqual(await frames(),expected);
 };
 await ready();
 const initial=await frames();
 await page.locator('#bestTake').click();
 await page.locator('#bestReason').waitFor();
 await ready();
 const picks=await page.locator('#bestScores li').evaluateAll(rows=>rows.map(r=>r.classList.contains('lf-winner')));
 assert.equal(picks.length,4);
 assert.equal(picks.filter(Boolean).length,1);
 const chosen=await frames();
 if(picks[0]){
  assert.deepEqual(chosen,initial);
  assert.equal(await page.locator('#variationCompare').isVisible(),false);
 }else{
  assert.notEqual(chosen.all,initial.all);
  await compare('A',initial);
  await compare('B',chosen);
 }
 receipt.checks.push('Best take ranked four arrangements and highlighted the active one without losing the original.');

 await page.locator('[data-section="2"]').first().click();
 await page.selectOption('#takeIntent','dramatic');
 // The winner can already use a dramatic pattern. Choose a different take.
 const variation=await page.locator('#takeOne').isDisabled()?1:0;
 await page.locator(variation?'#takeTwo':'#takeOne').click();
 await page.waitForFunction(({variation,prior})=>{
  const s=LightForgeApp.state,edit=s.settings.sectionOverrides[2]?.take;
  return s.compiled?.sha256!==prior&&edit?.intent==='dramatic'&&edit.variation===variation&&StudioTools.getLoop().enabled;
 },{variation,prior:chosen.all},wait);
 await ready();
 const edited=await frames();
 assert.notEqual(edited.all,chosen.all);
 assert.equal(edited.outside,chosen.outside);
 assert.deepEqual(await page.evaluate(()=>StudioTools.getLoop()),{enabled:true,a:chosen.start,b:chosen.end});
 await compare('A',chosen);
 await compare('B',edited);
 assert.equal(await page.evaluate(()=>LightForgeApp.saveProject()),true);
 await captureApplicationDiagnostics(page,receipt,'take-comparison');
 await page.reload();
 await ready();
 assert.deepEqual(await frames(),edited);
 assert.equal(await page.evaluate(()=>LightForgeApp.state.settings.sectionOverrides[2].take.variation),variation);
 await captureApplicationDiagnostics(page,receipt,'take-reload');
 receipt.checks.push('Section A/B rehearsal retained every frame outside its loop and restored the selected take after reload.');
}
function listen(server){
 return new Promise((resolve,reject)=>{
  const failed=error=>{server.off('listening',ready);reject(error);};
  const ready=()=>{server.off('error',failed);resolve();};
  server.once('error',failed);server.once('listening',ready);server.listen(0,'127.0.0.1');
 });
}
function sourceNames(){
 const inventory=JSON.parse(fs.readFileSync(path.join(root,'qa/release-2.4.6/browser-source-inventory.json'),'utf8'));
 assert.equal(inventory?.schema,'lightforge.browser-source-inventory.v1','Browser source inventory schema is invalid');
 assert.ok(Array.isArray(inventory?.common)&&Array.isArray(inventory?.browser),'Browser source inventory is invalid');
 const names=[...inventory.common,...inventory.browser];
 assert.ok(names.length&&names.every(name=>typeof name==='string'&&name&&!path.isAbsolute(name)&&!name.split('/').includes('..')),'Browser source inventory contains an invalid path');
 assert.equal(new Set(names).size,names.length,'Browser source inventory contains duplicates');
 return names;
}
const hashes=()=>Object.fromEntries(sourceNames().map(f=>[f,crypto.createHash('sha256').update(fs.readFileSync(path.join(root,f))).digest('hex')]));
(async()=>{
 const evidenceSession=process.env.LIGHTFORGE_EVIDENCE_SESSION;
 const sessionError=evidenceSession!==undefined&&!EVIDENCE_SESSION_PATTERN.test(evidenceSession)?
  new Error('Invalid LIGHTFORGE_EVIDENCE_SESSION'):null;
 const receipt={release:'2.4.6',passed:false,checks:[],errors:[],source_hashes:{},scope:'Desktop Chromium with actual WebGL and web workers; simulated Android bridge. No Android device or Tesla.'};
 if(!sessionError&&evidenceSession!==undefined){receipt.evidenceSessionSchema=EVIDENCE_SESSION_SCHEMA;receipt.evidenceSession=evidenceSession;}
 // Do this before imports, fixtures, hashing, or starting a server so a failed
 // setup cannot leave a previous successful receipt visible.
 writeJsonAtomic(output,receipt);
 let server,browser,page,fresh,verified=false;
 try{
  if(sessionError)throw sessionError;
  const {chromium}=require('playwright');
  const music=JSON.parse(fs.readFileSync(path.join(root,'qa/release-1.6.0/actual-music-user-glass-prefix64-analysis.json')));
  const fixture={version:1,name:'Glass Castle · Precision QA',settings:{style:'cinematic',dance:'off',seed:2025,vocalFocus:.85,bassFocus:.9,vocalRegions:[]},music};
  receipt.source_hashes=hashes();
  const {allowLocalRequest}=require('../locked-benchmark/local-http-security.cjs');
  server=http.createServer((req,res)=>{
    if(!allowLocalRequest(req,res))return;
  const pathname=decodeURIComponent(req.url.split('?')[0]);
  if(pathname==='/fixture.json'){res.setHeader('Content-Type','application/json');res.end(JSON.stringify(fixture));return;}
  const p=path.resolve(root,'web','.'+(pathname==='/'?'/index.html':pathname));if(!p.startsWith(path.join(root,'web')+path.sep)){res.writeHead(403).end();return;}
  if(!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404).end();return;}
  res.setHeader('Content-Type',({'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.wasm':'application/wasm','.wav':'audio/wav','.glb':'model/gltf-binary'})[path.extname(p)]||'application/octet-stream');
  res.setHeader('Cross-Origin-Opener-Policy','same-origin');res.setHeader('Cross-Origin-Embedder-Policy','require-corp');
  res.setHeader('Content-Length',fs.statSync(p).size);fs.createReadStream(p).pipe(res);
  });
  await listen(server);
  browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH}:{}),args:['--no-sandbox','--enable-unsafe-swiftshader']});page=await browser.newPage({viewport:{width:393,height:852}});
  let externalRequests=0;
  const checkOrigin=request=>{
   const url=new URL(request.url());
   if(!['data:','blob:'].includes(url.protocol)&&url.origin!=='http://127.0.0.1:'+server.address().port)externalRequests++;
  };
  page.context().on('request',checkOrigin);
  const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR',e.stack);});page.on('console',m=>{if(m.type()==='error')console.error('CONSOLE',m.text());});
  const installFixture=()=>{
   const project={id:'qa-project',name:'Glass Castle · Precision QA',duration:64,audioUrl:'/demo/glass-castle.wav',projectUrl:'/fixture.json'};
   const fetchOriginal=window.fetch.bind(window);window.fetch=(input,options)=>String(input).endsWith('/fixture.json')&&localStorage.getItem('qa-saved')?Promise.resolve(new Response(localStorage.getItem('qa-saved'),{headers:{'Content-Type':'application/json'}})):fetchOriginal(input,options);
   window.Android={pickAudio(){},getBootstrap:()=>JSON.stringify({projects:[project],lastProjectId:project.id,version:'2.4.6'}),saveProject:(id,body)=>{localStorage.setItem('qa-saved',body);return true;},beginExport:metadata=>{window.qaExport={metadata:JSON.parse(metadata),chunks:[]};return 'qa-export';},appendExport:(id,data)=>{window.qaExport.chunks.push(data);return true;},finishExport:()=>window.onNativeEvent('exported',{name:'QA export',id:'qa-export'})};
  };
  await page.addInitScript(installFixture);
  await page.goto('http://127.0.0.1:'+server.address().port);await page.waitForFunction(()=>window.LightForgeApp?.state.show&&!LightForgeApp.state.composing,{},{timeout:60000});
  assert.equal(await page.evaluate(()=>LightForgeApp.vehiclePreview.ready),true);
  const finishes=await page.evaluate(async()=>{
   const p=LightForgeApp.vehiclePreview;
   await p.ready;
   const hash=LightForgeApp.state.compiled.sha256;
   const picker=document.getElementById('displayOptions');
   picker.open=true;
   const choices=[...document.querySelectorAll('input[name="previewPaint"]')];
   const applied=choices.map(control=>{
    control.click();
    return control.checked&&control.getAttribute('aria-label')===document.getElementById('paintName').textContent&&
      p.rig.paintMaterials.length>0&&p.rig.paintMaterials.every(m=>m.color.getHexString()===control.value.slice(1));
   });
   const fits=picker.scrollWidth<=picker.clientWidth+1;
   picker.open=false;
   return {applied,fits,unchanged:hash===LightForgeApp.state.compiled.sha256};
  });
  assert.deepEqual(finishes,{applied:[true,true,true,true,true,true],fits:true,unchanged:true});
  receipt.checks.push('All six body finishes update the paint materials and leave the compiled show untouched.');
  await page.emulateMedia({reducedMotion:'reduce'});
  const inspection=await page.evaluate(()=>{
   const p=LightForgeApp.vehiclePreview,select=document.getElementById('detailCamera');
   const before=LightForgeApp.state.compiled.sha256,picker=document.getElementById('displayOptions');
   picker.open=true;
   const gallery=document.querySelector('[data-stage="gallery"]');
   gallery.click();
   const active=p.stage==='gallery'&&gallery.getAttribute('aria-pressed')==='true'&&localStorage.getItem('lightforge-stage')==='gallery';
   const fits=picker.scrollWidth<=picker.clientWidth+1;
   picker.open=false;
   const views=[...select.options].filter(o=>o.value).map(o=>{
    select.value=o.value;
    select.dispatchEvent(new Event('change',{bubbles:true}));
    return p.view===o.value&&select.value===o.value?p.view:null;
   });
   return {active,fits,views,unchanged:before===LightForgeApp.state.compiled.sha256};
  });
  assert.deepEqual(inspection,{active:true,fits:true,views:['headlamp','taillamp','fascia','rightHeadlamp','rightTaillamp','rightFascia','wheel','port'],unchanged:true});
  await page.locator('#detailCamera').selectOption('');
  assert.equal(await page.evaluate(()=>LightForgeApp.vehiclePreview.view),'front');
  await page.evaluate(()=>document.querySelector('[data-stage="studio"]').click());
  await page.emulateMedia({reducedMotion:null});
  receipt.checks.push('Gallery and all eight close-ups are wired to the live viewer, with the compiled show unchanged.');
  await checkPlaybackLayout(page);
  receipt.checks.push('Play reveals the complete stage, seek bar, pause and size controls in portrait and landscape, including expanded mode.');
  await page.locator('#workspace-review').click();await page.locator('#cueWorkspace').evaluate(e=>e.open=true);
  await page.locator('#musicCueStart').fill('24.137');await page.locator('#musicCueEnd').fill('25.719');await page.locator('#musicCueAction').selectOption('hold');await page.locator('#musicCueLabel').fill('Final voice hold');await page.locator('#saveMusicCue').click();
  await page.waitForFunction(()=>LightForgeApp.state.settings.musicCues.length===1&&!LightForgeApp.state.composing);
  const frameHash=await page.evaluate(()=>LightForgeApp.state.compiled.sha256);
  assert.equal(await page.evaluate(()=>LightForgeApp.state.show.synchronization.manual[0].status),'matched');receipt.checks.push('Visible cue form generated a matching final FSEQ attack using actual browser workers.');
  await page.locator('#workspace-compose').click();await page.locator('#undo').click();await page.waitForFunction(()=>!LightForgeApp.state.settings.musicCues.length&&!LightForgeApp.state.composing);await page.locator('#redo').click();await page.waitForFunction(()=>LightForgeApp.state.settings.musicCues.length===1&&!LightForgeApp.state.composing);assert.equal(await page.evaluate(()=>LightForgeApp.state.compiled.sha256),frameHash);receipt.checks.push('Undo/Redo restored identical frame checksum.');
  await page.locator('#export').click();await page.waitForFunction(()=>window.qaExport?.chunks.length&&!LightForgeApp.state.busy);
  const exp=await page.evaluate(()=>qaExport),bytes=Buffer.concat(exp.chunks.map(c=>Buffer.from(c,'base64'))),offset=bytes.readUInt16LE(4);
  assert.equal(crypto.createHash('sha256').update(bytes.subarray(offset)).digest('hex'),frameHash);assert.equal(exp.metadata.projectState.provenance.app,'2.4.6');assert.equal(exp.metadata.validation.synchronization.manual[0].status,'matched');
  fs.writeFileSync(path.join(out,'browser-export.fseq'),bytes);fs.writeFileSync(path.join(out,'browser-export-project.json'),JSON.stringify(exp.metadata.projectState));receipt.checks.push('Streamed export payload matches the saved frame SHA-256 and contains synchronization review.');
  await page.locator('#exportDone').click();await page.reload();await page.waitForFunction(()=>window.LightForgeApp?.state.show&&!LightForgeApp.state.composing);assert.equal(await page.evaluate(()=>LightForgeApp.state.compiled.sha256),frameHash);receipt.checks.push('Reload preserved exact compiled frames and musical edits.');
  assert.equal(await page.evaluate(()=>document.querySelector('input[name="previewPaint"]:checked')?.getAttribute('aria-label')),'Copper');
  receipt.checks.push('Preview paint persists after reload.');
  await captureApplicationDiagnostics(page,receipt,'after-reload');
  await page.locator('#export').click();await page.waitForFunction(()=>window.qaExport?.chunks.length&&!LightForgeApp.state.busy);assert.equal(await page.evaluate(()=>qaExport.metadata.validation.synchronization.manual[0].status),'matched');await page.locator('#exportDone').click();receipt.checks.push('Export after reopening retained the verified synchronization report.');
  await page.locator('#workspace-review').click();await page.locator('#cueWorkspace').evaluate(e=>e.open=true);await page.locator('#syncDetails').evaluate(e=>e.open=true);
  for(const width of [320,393,768,1440]){
   await page.setViewportSize({width,height:960});await page.locator('#workspace-compose').click();await page.locator('#carCanvas').scrollIntoViewIfNeeded();await page.evaluate(async()=>{await LightForgeApp.vehiclePreview.ready;LightForgeApp.renderFrame(0);await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);});await page.screenshot({path:path.join(out,'precision-'+width+'.png'),fullPage:true,animations:'disabled'});
   assert.doesNotMatch(await page.locator('#totalTime').innerText(),/NaN|Infinity/);
   const layout=await page.evaluate(()=>({client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,duplicates:[...document.querySelectorAll('[id]')].map(e=>e.id).filter((x,i,a)=>a.indexOf(x)!==i)}));assert.ok(layout.scroll<=layout.client+1,JSON.stringify({width,layout}));assert.equal(layout.duplicates.length,0);
   (receipt.scoreCaptures||(receipt.scoreCaptures=[])).push(await captureVisibleScore(page,width));
  }
  await captureApplicationDiagnostics(page,receipt,'after-responsive-captures');
  receipt.checks.push('Score captures follow visibility, intrinsic/CSS dimensions at the effective DPR, and two animation frames.');
  for(const id of ['compose','music','outputs','review']){await page.locator('#workspace-'+id).click();assert.equal(await page.locator('#panel-'+id).isVisible(),true);await page.locator('#panel-'+id).screenshot({path:path.join(out,'workspace-'+id+'.png')});await checkAccessibility(page,id);await captureApplicationDiagnostics(page,receipt,'workspace-'+id);}await page.locator('#workspace-compose').focus();await page.keyboard.press('ArrowRight');assert.equal(await page.locator('#workspace-music').getAttribute('aria-selected'),'true');await page.locator('#scoreZoomIn').click();await page.waitForFunction(()=>document.getElementById('scoreScale').textContent!=='Full track');assert.doesNotMatch(await page.locator('#scoreScale').innerText(),/Full track/);receipt.checks.push('Workspace tabs support keyboard navigation; musical score zoom is operational.');await captureApplicationDiagnostics(page,receipt,'after-keyboard-and-zoom');
  receipt.checks.push('320, 393, 768 and 1440 px layouts have no horizontal overflow or duplicate IDs; screenshots retained.');
  for(const width of [393,1440]){await page.setViewportSize({width,height:960});for(const view of ['shows','guide']){await page.locator('.nav-item[data-navigate="'+view+'"]').click();assert.equal(await page.locator('#'+view).isVisible(),true);assert.equal(await page.locator('#'+view+'Title').isVisible(),true);assert.equal(await page.locator('.nav-item[data-navigate="'+view+'"]').getAttribute('aria-current'),'page');if(view==='shows')assert.equal(await page.locator('#showList .saved-show').count(),1);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));await page.screenshot({path:path.join(out,view+'-'+width+'.png'),fullPage:true,animations:'disabled'});if(width===393)await checkAccessibility(page,view);await captureApplicationDiagnostics(page,receipt,view+'-'+width);}}
  const backgroundDraws=await page.evaluate(async()=>{await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);const canvas=document.getElementById('scoreCanvas'),context=canvas.getContext('2d'),original=context.clearRect;let draws=0;context.clearRect=function(...args){draws++;return original.apply(this,args);};const audio=document.getElementById('audio');await audio.play();await new Promise(r=>setTimeout(r,400));audio.pause();context.clearRect=original;return draws;});assert.equal(backgroundDraws,0);receipt.checks.push('The source-time score stops drawing when its workspace is offscreen during audio playback.');
  fresh=await browser.newPage({viewport:{width:393,height:852}});fresh.context().on('request',checkOrigin);fresh.on('pageerror',e=>errors.push(e.message));await fresh.addInitScript(()=>{window.Android={pickAudio(){},getBootstrap:()=>JSON.stringify({projects:[],version:'2.4.6'})};});await fresh.goto('http://127.0.0.1:'+server.address().port);await fresh.waitForFunction(()=>!!window.LightForgeApp);assert.equal(await fresh.locator('#emptyCard').isVisible(),true);assert.ok(await fresh.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));await fresh.locator('.launch-art img').evaluate(img=>img.decode());
  await fresh.screenshot({path:path.join(out,'first-launch-393.png'),fullPage:true,animations:'disabled'});await captureApplicationDiagnostics(fresh,receipt,'first-launch');await checkAccessibility(fresh,'launch');
  await fresh.evaluate(()=>LightForgeApp.selectProject({id:'style-check',name:'Style check',duration:64,audioUrl:'/demo/glass-castle.wav'},true));
  await fresh.locator('#startStyle').waitFor();
  await checkAccessibility(fresh,'style selection');
  receipt.checks.push('axe-core found no automated violations across launch, style selection, four workspaces, saved shows and the guide.');
  assert.equal(await fresh.locator('#startStyle #analysisQuality').inputValue(),'precision');
  await fresh.locator('#analysisQuality').selectOption('balanced');
  assert.equal(await fresh.evaluate(()=>LightForgeApp.state.settings.analysisQuality),'balanced');
  assert.equal(await fresh.locator('#quickAction').innerText(),'Create my light show');
  await fresh.locator('#workspace-review').click();
  assert.equal(await fresh.locator('#panel-review .cockpit-unavailable').isVisible(),true);
  await fresh.locator('.nav-item[data-navigate="guide"]').click();
  await fresh.locator('#openCalibrationEditor').evaluate(button=>{
   for(let node=button.parentElement;node;node=node.parentElement)if(node.tagName==='DETAILS')node.open=true;
  });
  await fresh.locator('#openCalibrationEditor').click();
  assert.equal(await fresh.locator('#panel-outputs #channelStudio').isVisible(),true);
  assert.equal(await fresh.locator('#workspace-outputs').getAttribute('aria-selected'),'true');
  await fresh.close();receipt.checks.push('First launch, saved-show collection and vehicle guide render without overflow or page errors at phone and desktop sizes.');
  // A separate storage context keeps the original exported project, its
  // manual cue and all retained evidence unchanged during A/B and reload.
  const rehearsal=await browser.newPage({viewport:{width:393,height:852},reducedMotion:'reduce'});
  rehearsal.setDefaultTimeout(120000);
  rehearsal.context().on('request',checkOrigin);
  rehearsal.on('pageerror',e=>errors.push(e.message));
  await rehearsal.addInitScript(installFixture);
  await rehearsal.goto('http://127.0.0.1:'+server.address().port);
  try{await checkTakeEditing(rehearsal,receipt);}
  catch(error){await captureApplicationDiagnostics(rehearsal,receipt,'take-failure').catch(()=>{});throw error;}
  finally{await rehearsal.close();}
  assert.equal(await page.evaluate(()=>LightForgeApp.state.compiled.sha256),frameHash);
  await captureApplicationDiagnostics(page,receipt,'final');
  // Persist diagnostic evidence before failing even if no pageerror was raised.
  writeJsonAtomic(output,receipt);
  assert.equal(receipt.applicationDiagnostics.hasUnexpectedErrors,false,'Unexpected application ERROR diagnostics; inspect retained applicationDiagnostics');
  assert.equal(receipt.applicationDiagnostics.hasUnexpectedRecovery,false,'Unexpected application recovery banner; inspect retained applicationDiagnostics');
  assert.equal(receipt.applicationDiagnostics.checkpointOverflow,false,'Application diagnostic checkpoint budget exceeded');
  assert.equal(externalRequests,0,'Studio made a network request outside the local app');
  receipt.checks.push('Local analysis selection, Review guidance and the Guide inspector work without any off-device requests.');
  assert.deepEqual(errors,[]);assert.deepEqual(hashes(),receipt.source_hashes);verified=true;
 }catch(error){if(fresh&&!fresh.isClosed())await captureApplicationDiagnostics(fresh,receipt,'first-launch-failure').catch(()=>{});if(page){await captureApplicationDiagnostics(page,receipt,'failure').catch(()=>{});await page.screenshot({path:path.join(out,'failure.png'),fullPage:true,animations:'disabled'}).catch(()=>{});receipt.failure=await page.evaluate(()=>({recoveryVisible:document.getElementById('diagnosticRecovery')?.hidden===false,state:window.LightForgeApp?{hasProject:!!LightForgeApp.state.project,loading:LightForgeApp.state.loadingProject,music:!!LightForgeApp.state.music,show:!!LightForgeApp.state.show,saveBlocked:LightForgeApp.state.saveBlocked,composing:LightForgeApp.state.composing}:null})).catch(()=>null);}receipt.errors.push(errorText(error));console.error(errorText(error));}finally{
  try{await browser?.close();}catch(error){receipt.errors.push(errorText(error));console.error(errorText(error));}
  if(server?.listening)try{await new Promise((resolve,reject)=>server.close(error=>error?reject(error):resolve()));}catch(error){receipt.errors.push(errorText(error));console.error(errorText(error));}
 }
 receipt.passed=verified&&receipt.errors.length===0;receipt.completedAt=new Date().toISOString();writeJsonAtomic(output,receipt);console.log(JSON.stringify(receipt,null,2));if(!receipt.passed)process.exitCode=1;
})().catch(error=>{console.error(errorText(error));process.exitCode=1;});

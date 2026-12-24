// Run with node tests/quick-mix-browser.cjs after npm ci and installing Chromium.
// Real demo WAV, compact inference, preview, playback, restore and USB export.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const {once} = require('node:events');
const {allowLocalRequest} = require('../qa/locked-benchmark/local-http-security.cjs');
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const {chromium} = require('playwright');

// --quick-only runs against the actual filtered Play staging directory.
// A second argument can point at the assets extracted from the verified splits.
const cues = process.argv[2]==='--native-cues';
const quickOnly = cues||process.argv[2]==='--quick-only';
if (process.argv.length>2&&!quickOnly || process.argv.length>4) throw Error('Usage: node tests/quick-mix-browser.cjs [--quick-only|--native-cues [assets]]');
const web = quickOnly
  ? path.resolve(process.argv[3]||path.join(__dirname,cues?'../play/build/staged-native-cues/assets':'../play/build/staged-quick-only/assets'))
  : path.resolve(__dirname, '../web');
const headers = {'Cross-Origin-Opener-Policy':'same-origin','Cross-Origin-Embedder-Policy':'require-corp'};
const mime = {'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.wasm':'application/wasm','.wav':'audio/wav','.glb':'model/gltf-binary','.svg':'image/svg+xml','.png':'image/png'};

async function main() {
  const browser = await chromium.launch({
    executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined,
    args:['--enable-unsafe-swiftshader']
  });
  const errors = [], models = new Set();
  const page = await browser.newPage({viewport:{width:393,height:852},acceptDownloads:true});
  page.setDefaultTimeout(90000);
  page.on('pageerror', error => errors.push(error.message));
  const server=http.createServer((req,res)=>{
    if (!allowLocalRequest(req,res)) return;
    const file=path.resolve(web,'.'+req.url.split('?')[0]);
    const stat=file.startsWith(web+path.sep)&&fs.statSync(file,{throwIfNoEntry:false});
    if (!stat||!stat.isFile()) {
      if (file.includes('/analysis/')) errors.push('Missing analysis resource '+req.url);
      return res.writeHead(404).end();
    }
    if (file.endsWith('.onnx')) models.add(path.basename(file));
    res.writeHead(200,{...headers,'Content-Type':mime[path.extname(file)]||'application/octet-stream','Content-Length':stat.size});
    fs.createReadStream(file).pipe(res);
  });
  try {
    server.listen(0,'127.0.0.1');
    await once(server,'listening');
    const origin='http://127.0.0.1:'+server.address().port;
    page.context().on('request',request=>{
      const url=new URL(request.url());
      if (!['blob:','data:'].includes(url.protocol)&&url.origin!==origin) errors.push('Unexpected request '+url.href);
    });
    if(quickOnly)await page.addInitScript(()=>{
      // Emulate the first opening after a previous full edition.
      if(!localStorage.getItem('lightforge-settings'))
        localStorage.setItem('lightforge-settings',JSON.stringify({analysisQuality:'precision',instrumentDetail:true}));
    });
    // Browser test seam. The data comes from the real host C++ detector.
    // The platform-specific job lifecycle and JNI path run in run-native.sh.
    let nativeInput=null;
    if(cues){
      nativeInput=JSON.parse(fs.readFileSync(process.env.LF_TEST_CUES_JSON,'utf8'));
      await page.addInitScript(payload=>{
        window.Android={
          startNativeCues(id){return id;},
          pollNativeCues(id){return id?JSON.stringify(payload):'null';},
          cancelNativeCues(){},...window.scnetStub
        };
      },nativeInput);
    }
    const advanced=process.env.LF_TEST_SCNET_JSON;
    if(advanced){
      const c=JSON.parse(fs.readFileSync(advanced,'utf8'));
      await page.addInitScript(cues=>{
        window.scnetStub={startScnet(){return 'demo';},cancelScnet(){},
          scnetBenchmarkRequested(){return false;},
          pollScnet(){return JSON.stringify({status:'complete',cues,windows:8,
            sourceSHA256:'a'.repeat(64),elapsedMs:123,
            modelSHA256:'98228931494151762a1c4ab1ec7899a894b1f81fd4a509921a9d2f9bacc50845'});}
        };
        Object.assign(window.Android||{},window.scnetStub);
      },c);
    }
    await page.goto(origin+'/index.html');
    await page.locator('#loadDemo').click();
    const mode = page.locator('#analysisQuality');
    if(quickOnly){
      assert.equal(await page.evaluate(()=>globalThis.LightForgeQuickOnly),true);
      await mode.waitFor({state:'attached'});
      assert.equal(await mode.inputValue(),'quick');
      assert.equal(await mode.isDisabled(),true);
      assert.deepEqual(await mode.locator('option').evaluateAll(rows=>rows.map(row=>row.value)),['quick']);
      assert.equal(await page.evaluate(()=>LightForgeApp.state.settings.instrumentDetail),false);
    }else{
      await mode.waitFor();
      assert.equal(await mode.inputValue(),'precision');
      await mode.selectOption('quick');
    }
    await page.waitForFunction(() => LightForgeApp.state.settings.analysisQuality === 'quick');
    if(!quickOnly)assert.match(await page.locator('#analysisQualityNote').textContent(), /Keep LightForge open/);
    await page.locator('#quickAction').click();
    await page.waitForFunction(() => !LightForgeApp.state.busy, null, {timeout:180000});
    const proof = await page.evaluate(() => {
      const {show,music,compiled} = LightForgeApp.state;
      if (!show) throw Error(document.querySelector('#toast').textContent);
      return {
        analysis:music.engine.quality,stages:Object.keys(music.engine.stages),
        beats:music.beats.length,onsets:music.onsets.length,source:music.percussionAnalysis.source,
        hits:music.percussionAnalysis.events.length,stems:music.stemRouting.stems.length,
        separated:music.roleAnalysis.sourceSeparated,notes:!!(music.bassNotes||music.vocals||music.leadAnalysis||music.stemCache||music.separation),
        valid:show.validation.valid,frames:show.frameCount,lit:show.frames.some(value=>value!==0),
        digest:compiled.sha256,recurrence:music.recurrenceAnalysis?.enabled,
        chromaFrames:music.recurrenceEvidence?.chroma?.length/12,
        evidence:music.recurrenceAnalysis?.evidenceFingerprint,
        temporaryTones:Object.hasOwn(music,'quickTones')
      };
    });
    assert.deepEqual([...models].sort(),['beat-this-mel.onnx','beat-this-small.onnx']);
    assert.equal(proof.analysis,'quick');
    assert.deepEqual(proof.stages,['rhythm','recurrence']);
    assert.ok(proof.beats>0 && proof.onsets>0 && proof.hits>0 && proof.recurrence);
    // The enabled flag alone also passes for an energy-only result.
    assert.equal(proof.chromaFrames,320);
    assert.ok(proof.evidence);
    assert.equal(proof.temporaryTones,false);
    assert.equal(proof.source,'mix-feature-estimate');
    assert.equal(proof.stems,0);
    assert.ok(!proof.separated && !proof.notes && proof.valid && proof.lit && proof.digest);
    if(cues){
      const actual=await page.evaluate(()=>LightForgeApp.state.music.nativeCues);
      assert.deepEqual(actual,nativeInput);
      if(advanced){
        const frames=()=>page.evaluate(async()=>{
          const hash=await crypto.subtle.digest('SHA-256',ShowEngine.fseq(LightForgeApp.state.show));
          return Array.from(new Uint8Array(hash));
        });
        const baseline=await frames();
        await page.locator('#scnetEnhance').click();
        await page.waitForFunction(()=>LightForgeApp.state.music.scnet && LightForgeApp.currentShowMatches(),null,{timeout:15000});
        const refined=await page.evaluate(()=>LightForgeApp.state.show.choreography.lighting.sourceAccents);
        assert.ok(refined.groups>0);
        console.log('Verified source routing',refined);
        const enhanced=await frames();
        assert.notDeepEqual(enhanced,baseline);
        await page.evaluate(()=>{ Android.startScnet=()=>{throw Error('Unexpected extra inference');}; });
        await page.locator('#scnetCompare').click();
        await page.waitForFunction(()=>!LightForgeApp.state.settings.sourceAccents && LightForgeApp.currentShowMatches());
        assert.deepEqual(await frames(),baseline);
        await page.locator('#scnetCompare').click();
        await page.waitForFunction(()=>LightForgeApp.state.settings.sourceAccents && LightForgeApp.currentShowMatches());
        assert.deepEqual(await frames(),enhanced);
        await page.locator('#scnetEnhance').click();
        await page.waitForFunction(()=>!LightForgeApp.state.music.scnet && LightForgeApp.currentShowMatches());
        assert.deepEqual(await page.evaluate(()=>LightForgeApp.state.music.nativeCues),nativeInput);
        assert.equal(await page.evaluate(()=>LightForgeApp.state.compiled.sha256),proof.digest);
      }
      assert.equal(await page.locator('#nativeAccents').isChecked(),true);
      assert.equal(await page.locator('#nativeAccents').isDisabled(),false);
      console.log('Native input verified',actual.provider,actual.events.length);
    }
    await page.locator('#playShow').click();
    await page.waitForFunction(() => document.querySelector('#audio').currentTime>.1 && LightForgeApp.vehiclePreview.renderCount>0);
    await page.locator('#playShow').click();
    const pending = page.waitForEvent('download');
    await page.locator('#quickAction').click();
    const zip = await (await pending).path();
    execFileSync('python3',['-c',`
import hashlib, io, json, struct, sys, wave, zipfile
with zipfile.ZipFile(sys.argv[1]) as z:
    assert z.testzip() is None
    project=json.loads(z.read('Review/LightForge_Project.json'))
    assert project['settings']['analysisQuality']=='quick'
    assert project['compiled']['sha256']==sys.argv[2]
    assert json.loads(z.read('Review/Validation.json'))['valid']
    fseq=z.read('LightShow/lightshow.fseq')
    start,minor,major=struct.unpack_from('<HBB', fseq, 4)
    channels,frames,step=struct.unpack_from('<IIB', fseq, 10)
    assert fseq[:4]==b'PSEQ' and start>=24 and major==2 and minor in (0,2) and fseq[20]==0
    assert (channels,frames,step)==(200,int(sys.argv[3]),20) and len(fseq)==start+channels*frames
    assert hashlib.sha256(fseq[start:]).hexdigest()==sys.argv[2]
    with wave.open(io.BytesIO(z.read('LightShow/lightshow.wav')),'rb') as audio:
        assert audio.getnchannels()==2 and audio.getframerate()==44100 and audio.getsampwidth()==2
        assert audio.getnframes()==frames*step*44100//1000
        assert abs(audio.getnframes()/44100-project['music']['duration'])<.001
`,zip,proof.digest,String(proof.frames)]);
    await page.reload();
    await page.waitForFunction(() => LightForgeApp.state.show?.validation.valid && !LightForgeApp.state.loadingProject);
    assert.equal(await mode.inputValue(),'quick');
    assert.equal(await page.evaluate(()=>LightForgeApp.state.compiled.sha256),proof.digest);
    assert.equal(await page.evaluate(()=>LightForgeApp.state.music.recurrenceAnalysis?.evidenceFingerprint),proof.evidence);
    if(cues)assert.deepEqual(await page.evaluate(()=>LightForgeApp.state.music.nativeCues),nativeInput);
    // A round trip through the quality selector invalidates the arrangement.
    // Quick Mix can still use its own verified rhythm cache after a reload.
    models.clear();
    if(!quickOnly){
      await page.locator('#quickTune').click();
      await page.locator('#panel-compose .advanced > summary').click();
      await mode.selectOption('balanced');
      await page.waitForFunction(()=>LightForgeApp.state.needAnalysis && LightForgeApp.state.settings.analysisQuality==='balanced');
      await mode.selectOption('quick');
      await page.waitForFunction(()=>LightForgeApp.state.settings.analysisQuality==='quick');
      await page.locator('#quickAction').click();
      await page.waitForFunction(()=>!LightForgeApp.state.busy);
      const restored=await page.evaluate(()=>{
        const {music,compiled,needAnalysis}=LightForgeApp.state;
        return {hit:music.engine.stages.rhythm.restored,valid:!needAnalysis,stems:music.stemRouting.stems.length,digest:compiled?.sha256,
          evidence:music.recurrenceAnalysis?.evidenceFingerprint,chromaFrames:music.recurrenceEvidence?.chroma?.length/12};
      });
      assert.deepEqual(restored,{hit:true,valid:true,stems:0,digest:proof.digest,evidence:proof.evidence,chromaFrames:320});
    }
    // Compare the restored project through the production worker. A new
    // analysis pass or a model download here would break offline editing.
    await page.locator('#bestTake').click();
    await page.waitForFunction(()=>document.querySelectorAll('#bestScores li').length===4&&!LightForgeApp.state.busy);
    const scores=page.locator('#bestScores');
    assert.equal(await scores.locator('.lf-winner').count(),1);
    assert.match(await scores.textContent(),/strong attacks within one frame/);
    assert.match(await scores.textContent(),/Flash spacing/);
    assert.equal(await page.evaluate(()=>LightForgeApp.state.show.validation.valid),true);
    assert.equal(models.size,0);
    assert.deepEqual(errors,[]);
    console.log('Quick Mix browser test passed',proof);
  } catch(error) {
    console.error('Browser errors',errors,await page.locator('#toast').textContent({timeout:1000}).catch(()=>null));
    throw error;
  } finally {
    server.close();
    await browser.close();
  }
}
main().catch(error=>{console.error(error);process.exitCode=1;});

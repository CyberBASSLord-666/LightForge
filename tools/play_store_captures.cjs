// Phone-sized browser previews from web/ or the staged Quick Mix edition. No native bridge,
// manufactured project state, background service, or verification of a Play install.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');
const {inventory, createServer} = require('../qa/locked-benchmark/capture-app.cjs');
const quickOnly = process.argv.includes('--quick-only');
const web = path.resolve(__dirname, quickOnly ? '../play/build/staged-quick-only/assets' : '../web');
const output = path.resolve(__dirname, quickOnly ? '../build/play-store/quick-only-captures' : '../store/browser-captures');

async function capture() {
  const lock = await inventory(web);
  const server = createServer(web, path.join(web,'demo/glass-castle.wav'), lock, new Set());
  let browser;
  try {
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(0, '127.0.0.1', resolve);
    });
    const origin = 'http://127.0.0.1:' + server.address().port;
    browser = await chromium.launch({
      executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined,
      args: ['--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=swiftshader',
             '--enable-unsafe-swiftshader', '--force-color-profile=srgb', '--num-raster-threads=2'],
    });
    const page = await browser.newPage({
      viewport: {width:432, height:768}, deviceScaleFactor:2.5, isMobile:true, hasTouch:true
    });
    page.setDefaultTimeout(120000);
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    page.on('console', msg => { if (msg.type() === 'error') console.error(msg.text().slice(0,240)); });
    await page.route(/^https?:/, route => {
      if (new URL(route.request().url()).origin === origin) return route.continue();
      errors.push('Unexpected external request');
      return route.abort();
    });
    await page.goto(origin + '/index.html');
    await page.waitForFunction(() => window.LightForgeApp && window.MusicAnalyzer && crossOriginIsolated);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await document.querySelector('.launch-art img').decode();
    });
    fs.mkdirSync(output, {recursive:true});
    const capture = async name => {
      await page.waitForTimeout(900);
      if (errors.length) throw Error(errors.join('\n'));
      await page.screenshot({path:path.join(output,name+'.png')});
      console.log('Captured', name);
    };
    await capture('home');
    await page.locator('#loadDemo').tap();
    await page.waitForFunction(() => {
      const s = LightForgeApp.state;
      return s.project && !s.loadingProject && !s.busy;
    });
    if(quickOnly){
      if(!await page.evaluate(()=>globalThis.LightForgeQuickOnly===true&&LightForgeApp.state.settings.analysisQuality==='quick'))
        throw Error('Quick Mix staging was not active.');
    }else await page.locator('#analysisQuality').selectOption('quick');
    await page.waitForTimeout(2100);
    await capture('style');
    await page.locator('#quickTune').tap();
    await capture('compose');
    await page.locator('#workspace-outputs').tap();
    await capture('outputs');
    if (!process.argv.includes('--with-analysis')) return;
    await page.locator('#workspace-compose').tap();
    await page.locator('#quickAction').tap();
    await page.waitForFunction(() => LightForgeApp.state.busy || LightForgeApp.state.show?.validation.valid);
    console.log('Started Quick Mix demo analysis');
    await page.waitForFunction(() => !LightForgeApp.state.busy, null, {timeout:180000});
    if (!await page.evaluate(() => LightForgeApp.state.music?.engine?.quality === 'quick' && LightForgeApp.state.show?.validation.valid)) throw Error('Invalid demo analysis');
    await page.waitForTimeout(5000);
    await page.evaluate(() => window.scrollTo(0,0));
    if (quickOnly) {
      // Select a real paired front accent in the middle of the demo. Use
      // the playback control so the renderer and section label stay in sync.
      const position = await page.evaluate(() => {
        const {frames, frameCount, stepMs} = LightForgeApp.state.show;
        const stride = frames.length / frameCount;
        for (let i = Math.floor(frameCount / 3); i < frameCount; ++i) {
          if (frames[i * stride] === 255 && frames[i * stride + 1] === 255) {
            return (i * stepMs / 1000).toFixed(2);
          }
        }
        throw Error('Demo has no paired front accent');
      });
      await page.locator('#seek').fill(position);
      await page.waitForFunction(t => Math.abs(Number(document.querySelector('#seek').value)-t)<0.01, Number(position));
    }
    await capture('preview');
    await page.locator('#quickTune').tap();
    await capture('customize');
    await page.locator('#workspace-music').tap();
    await capture('timing');
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}
capture().catch(err => {console.error(err);process.exitCode=1});

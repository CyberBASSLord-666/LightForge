// Called by rhythm-fixtures.py. Use the actual browser file picker and compiler.
'use strict';
const path = require('node:path');
const assert = require('node:assert/strict');
const {once} = require('node:events');
const {chromium} = require('playwright');
const {inventory, createServer} = require('../../qa/locked-benchmark/capture-app.cjs');

async function run(folder, names) {
  const web = path.resolve(__dirname, '../../web');
  const served = new Set(), errors = [], results = {};
  const server = createServer(web, path.join(web, 'demo/glass-castle.wav'), await inventory(web), served);
  let browser;
  try {
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const origin = 'http://127.0.0.1:' + server.address().port;
    browser = await chromium.launch({
      executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined,
      args: ['--enable-unsafe-swiftshader']
    });
    const page = await browser.newPage({viewport:{width:393, height:852}});
    page.setDefaultTimeout(150000);
    page.on('pageerror', err => errors.push(err.message));
    await page.route(/^https?:/, route => {
      if (new URL(route.request().url()).origin === origin) return route.continue();
      errors.push('Unexpected external request');
      return route.abort();
    });
    await page.goto(origin + '/index.html');
    for (const name of names) {
      assert.match(name, /^(96|128|160|ramp|pocket|break)$/);
      const song = 'lf-' + name;
      await page.locator('#browserFile').setInputFiles(path.join(folder, song + '.wav'));
      await page.waitForFunction(song => {
        const s = LightForgeApp.state;
        return s.project?.name === song && !s.busy && !s.loadingProject;
      }, song);
      await page.locator('#analysisQuality').selectOption('quick');
      await page.waitForFunction(() => LightForgeApp.state.settings.analysisQuality === 'quick');
      await page.locator('#quickAction').click();
      await page.waitForFunction(() => {
        const s = LightForgeApp.state;
        return !s.busy && !s.needAnalysis && s.show?.validation.valid;
      });
      const row = await page.evaluate(() => {
        const {music,show,project} = LightForgeApp.state;
        const frames = [];
        for (let i=0; i<show.frameCount; i++) {
          const k = i*200;
          if (show.frames[k] === 255 && (!k || !show.frames[k-200])) frames.push(i*show.stepMs/1000);
        }
        return {name:project.name, quality:music.engine.quality, step:show.stepMs,
          bpm:music.bpm, beats:music.beats, frames};
      });
      assert.equal(row.name, song);
      assert.equal(row.quality, 'quick');
      assert.equal(row.step, 20);
      assert.ok(row.beats.length && row.frames.length);
      results[name] = row;
    }
    assert.deepEqual(errors, []);
    assert.deepEqual([...served].filter(name => name.endsWith('.onnx')).map(name => path.basename(name)).sort(),
      ['beat-this-mel.onnx','beat-this-small.onnx']);
    console.log(JSON.stringify(results));
  } finally {
    await browser?.close();
    server.close();
  }
}
run(process.argv[2], process.argv.slice(3)).catch(err => {console.error(err); process.exitCode=1;});

#!/usr/bin/env node
// Cached analysis -> actual planner -> complete FSEQ. No inference or disk timing.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {createHash} = require('node:crypto');
const {performance} = require('node:perf_hooks');
const root = path.resolve(__dirname, '../..');
const engine = require('../../web/engine/show-engine.js');
const rules = require('../qualification.json').host;
const sha = data => createHash('sha256').update(data).digest('hex');
const read = name => fs.readFileSync(path.join(root, name));
const git = (...args) => execFileSync('git', args, {cwd:root, encoding:'utf8'}).trim();

function fixture(duration) {
  const beats = Array.from({length:duration*2}, (_,i)=>i/2);
  return {
    duration, bpm:120, beatConfidence:.9, beats, downbeats:beats.filter((_,i)=>i%4===0),
    onsets:[], waveform:Array.from({length:duration*5}, (_,i)=>.35 + .1*(Math.floor(i/25)%6)),
    sections:Array.from({length:duration/15}, (_,i)=>({
      start:i*15, end:i*15+15, energy:[.3,.65,.45,.9][i%4], label:['A','B','A','C'][i%4]
    }))
  };
}
function measure(seconds) {
  const music = fixture(seconds);
  const settings = {style:'cinematic', dance:'balanced', seed:2025, stepMs:20};
  const inputHash = () => sha(JSON.stringify({music, settings}));
  const input = inputHash(), ms = [];
  let expected;
  for (let n = -rules.warmups; n < rules.trials; ++n) {
    const start = performance.now();
    const show = engine.generate(music, settings);
    const bytes = engine.fseq(show);
    const elapsed = performance.now()-start;
    assert.equal(show.validation.valid, true);
    assert.equal(show.stepMs,20);
    assert.equal(show.frameCount,seconds*50);
    assert.equal(show.channels,200);
    const offset = new DataView(bytes.buffer, bytes.byteOffset).getUint16(4,true);
    assert.deepEqual(bytes.subarray(offset),show.frames);
    assert.ok(bytes.subarray(-200).every(x=>x===0));
    const digest = sha(bytes);
    if (expected===undefined) expected = digest;
    assert.equal(digest,expected);
    assert.equal(inputHash(),input);
    if (n>=0) ms.push(elapsed);
  }
  const p95_ms = [...ms].sort((a,b)=>a-b)[Math.ceil(.95*ms.length)-1];
  return {seconds,fixture_sha256:input,fseq_sha256:expected,ms,p95_ms,passed:p95_ms<=rules.p95_max_ms};
}
assert.deepEqual(rules.duration_seconds,[60,180,300]);
assert.ok(Number.isInteger(rules.trials) && rules.trials>=30 && rules.warmups>=3);
const commit = git('rev-parse','HEAD');
const clean = () => !git('status','--porcelain','--untracked-files=normal');
const startedClean = clean();
const cases = rules.duration_seconds.map(measure);
const bound = startedClean && clean() && git('rev-parse','HEAD')===commit;
const passed = cases.every(c=>c.passed);
console.log(JSON.stringify({
  schema:'lightforge.cached-host.v1', scope:rules.scope, source_commit:bound?commit:null,
  source_bound:bound, version:require('../version.json'),
  policy_sha256:sha(read('play/qualification.json')),
  analysis_manifest_sha256:sha(read('web/analysis/ASSET_MANIFEST.json')),
  node:process.version, warmups:rules.warmups, cases, passed
},null,2));
if (!passed || !bound) process.exitCode=1;

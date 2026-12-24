'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {arrangementMetrics} = require('./arrangement-metrics.cjs');

function fixture(seconds = 10) {
  const frameCount = seconds * 50;
  const show = {frameCount, stepMs: 20, frames: new Uint8Array(frameCount * 200)};
  function light(first, end, channels, value = 255) {
    for (let i = first; i < end; ++i)
      for (const c of channels) show.frames[i * 200 + c - 1] = value;
  }
  return {show, light, music: {duration: seconds}};
}

test('groups linked lamps, ignores other hardware and counts simultaneous starts once', () => {
  const {show, light, music} = fixture(5);
  light(0, 250, [15,16,29,35,46,176,191]);
  light(0, 25, [7,9,11,17,18]);
  light(25, 50, [9,19,20]);
  light(50, 100, [8,10,12], 127);
  light(100, 110, [25,26,27,28,30], 128);
  music.energy = [0, 1, 2, 3, 4];
  music.energyStep = 1;
  const result = arrangementMetrics(show, music);
  assert.deepEqual(result, {starts: 2, startsPerSecond: .4, darkPct: 76, quiet: 2,
    loud: 0, lift: -2, strongOnsets: 0, pairedStarts: 0, pairedHits50: 0,
    exteriorHits50: 0, arrivals: 0, beforeArrival: null, atArrival: null, arrivalLift: null});
});

test('outer-beam pair requires two clean edges, with 50 ms inclusive one-to-one matching', () => {
  const {show, light, music} = fixture();
  light(10, 16, [1,2]);
  light(49, 54, [1]);
  light(50, 54, [2]);
  light(94, 100, [2], 64);
  light(100, 110, [1,2]);
  light(150, 152, [1,2]);
  light(200, 205, [3,4]);
  music.onsets = Object.freeze([.25, 1, 2, 3.051, 4, 1, 1.08, 2.04, 0]
    .map((time, i) => ({time, strength: 1 - i / 8})));
  const result = arrangementMetrics(show, music);
  assert.equal(result.strongOnsets, 5);
  assert.equal(result.pairedStarts, 2);
  assert.equal(result.pairedHits50, 1);
  assert.equal(result.exteriorHits50, 4);
  assert.equal(result.lift, null);
});

test('ranks audio before lamp matching and leaves missing evidence unscored', () => {
  const {show, light, music} = fixture(2);
  music.onsets = [.25, .37, .6, .8].map((time, i) => ({time, strength: .2 * (i + 1)}));
  light(12, 14, [1,2]);
  const result = arrangementMetrics(show, music);
  assert.equal(result.strongOnsets, 3);
  assert.equal(result.exteriorHits50, 0);
  assert.equal(result.arrivalLift, null);
  const noChange = fixture();
  noChange.music.energy = new Float32Array(500).fill(.5);
  assert.equal(arrangementMetrics(noChange.show, noChange.music).lift, null);
});

test('identical music evidence credits a stronger arrival but includes missed arrivals', () => {
  const {show, light, music} = fixture(14);
  music.impacts = [.1, 1, 1.2, 13.95].map((time, i) => ({time, strength: [1, .95, .8, 1][i]}));
  music.sections = [{start: 0, energy: .4}, {start: 8, energy: .75}];
  music.energy = Float32Array.from({length: 700}, (_, i) => i < 100 ? 1 : .3);
  const baseline = arrangementMetrics(show, music);
  assert.equal(baseline.arrivals, 2);
  assert.equal(baseline.arrivalLift, 0);
  light(35, 50, [1,2]);
  light(50, 60, [1,2,3,4,5,6]);
  const result = arrangementMetrics(show, music);
  assert.equal(result.arrivals, 2);
  assert.equal(result.beforeArrival, 1);
  assert.equal(result.atArrival, 3);
  assert.equal(result.arrivalLift, 2);
  assert.equal(result.lift, .9);
});

test('rejects a mismatched music clock, shifted show or truncated frames', () => {
  const {show, music} = fixture();
  assert.throws(() => arrangementMetrics(show, {duration: 9}), /original music clock/);
  assert.throws(() => arrangementMetrics({...show, settings: {offsetMs: 1}}, music));
  assert.throws(() => arrangementMetrics({...show, frames: show.frames.slice(200)}, music));
});

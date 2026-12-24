'use strict';

// For matched Motif Lab renders. Pass the same original analysis to both calls.
// The phone runner can embed this function by itself. Return aggregate counts
// only. The music evidence comes from the app, not independent annotations.
function arrangementMetrics(show, music) {
  const {frames, frameCount: n, stepMs} = show;
  const {duration, energy, energyStep = .02} = music;
  if (stepMs !== 20 || !Number.isFinite(duration) || duration <= 0 ||
      n !== Math.ceil(duration / .02 - 1e-9) || frames?.length !== n * 200 ||
      show.settings?.offsetMs || show.settings?.applyLampTiming && show.settings?.vehicleTimingCalibration?.enabled)
    throw new Error('Expected an unshifted 200-channel, 20 ms render on the original music clock.');

  // North American Highland. Combine linked outputs, ignore unfitted fog,
  // cabin, closures and port. Count on commands, not estimated optical flux.
  const outputs = [[1],[2],[3],[4],[5],[6],[7,9,11],[8,10,12],[13],[14],
    [17,18,19,20],[21],[22],[23],[24],[25],[26],[27],[28],[30]];
  const counts = new Uint8Array(n), starts = [], paired = [];
  let previous = 0, dark = 0;
  for (let i = 0; i < n; ++i) {
    let mask = 0;
    const base = i * 200;
    for (let j = 0; j < outputs.length; ++j) {
      for (const channel of outputs[j]) {
        if (frames[base + channel - 1] < 128) continue;
        mask |= 1 << j;
        counts[i]++;
        break;
      }
    }
    if (!mask) dark++;
    if (mask & ~previous) starts.push(i * stepMs);
    // Two simultaneous off-to-full outer-beam edges. A staggered entry,
    // a ramp or a new inner-beam hit cannot turn a hold into another pair.
    if (frames[base] === 255 && frames[base + 1] === 255 &&
        (!i || frames[base - 200] === 0 && frames[base - 199] === 0)) paired.push(i * stepMs);
    previous = mask;
  }

  const round = x => Math.round(x * 1000) / 1000;
  const mean = list => list.reduce((a, b) => a + b, 0) / list.length;
  const result = {starts: starts.length, startsPerSecond: round(starts.length / duration),
    darkPct: round(100 * dark / n), quiet: null, loud: null, lift: null};
  // Mean active outputs in the quietest and loudest fifth of whole seconds.
  // Rank by the same music envelope, never by rendered lamp activity.
  const blocks = [];
  for (let sec = 0; sec < Math.floor(duration); ++sec) {
    let level = 0;
    for (let f = sec * 50; f < (sec + 1) * 50; ++f)
      level += energy?.[Math.floor((f + .5) * .02 / energyStep)];
    if (Number.isFinite(level)) blocks.push({level, lamps: mean(counts.subarray(sec * 50, (sec + 1) * 50))});
  }
  blocks.sort((a, b) => a.level - b.level);
  const fifth = Math.floor(blocks.length / 5);
  if (fifth && blocks.length === Math.floor(duration) && blocks[0].level < blocks.at(-1).level) {
    const quiet = mean(blocks.slice(0, fifth).map(b => b.lamps));
    const loud = mean(blocks.slice(-fifth).map(b => b.lamps));
    Object.assign(result, {quiet: round(quiet), loud: round(loud), lift: round(loud - quiet)});
  }

  // Select by acoustic strength before consulting any light edges. The
  // non-overlapping match windows admit at most one credit per target/edge.
  function strongest(events, gapMs, limit) {
    const selected = [];
    for (const e of events.filter(e => e && Number.isFinite(e.strength) && e.strength > 0 &&
      Number.isFinite(e.time) && e.time >= 0 && e.time < duration)
      .sort((a, b) => b.strength - a.strength || a.time - b.time)) {
      if (selected.length >= limit) break;
      const t = e.time * 1000;
      if (selected.every(x => Math.abs(t - x) >= gapMs - 1e-7)) selected.push(t);
    }
    return selected.sort((a, b) => a - b);
  }
  const peaks = strongest(music.onsets || [], 120, Math.floor(1.5 * duration));
  function hits(times) {
    let index = 0, matches = 0;
    for (const t of peaks) {
      while (times[index] < t - 50 - 1e-7) ++index;
      if (times[index] <= t + 50 + 1e-7) { matches++; index++; }
    }
    return matches;
  }
  Object.assign(result, {strongOnsets: peaks.length, pairedStarts: paired.length,
    pairedHits50: hits(paired), exteriorHits50: hits(starts)});

  // Mirror the planner's impact and section evidence. Require complete
  // windows and include arrivals even when no light fired on that beat.
  const pool = (music.impacts || []).filter(e => e?.strength >= .58);
  const sections = music.sections || [];
  for (let i = 1; i < sections.length; ++i) {
    const gain = sections[i].energy - sections[i - 1].energy;
    if (gain > .13) pool.push({time: sections[i].start, strength: Math.min(1, gain + .48)});
  }
  const arrivals = strongest(pool.filter(e => e.time >= .3 && e.time + .2 <= duration),
    3200, Math.ceil(duration / 7)).map(t => Math.round(t / stepMs));
  const before = mean(arrivals.map(f => mean(counts.subarray(f - 15, f))));
  const at = mean(arrivals.map(f => mean(counts.subarray(f, f + 10))));
  return {...result, arrivals: arrivals.length, beforeArrival: arrivals.length ? round(before) : null,
    atArrival: arrivals.length ? round(at) : null, arrivalLift: arrivals.length ? round(at - before) : null};
}

if (typeof module !== 'undefined') module.exports = {arrangementMetrics};

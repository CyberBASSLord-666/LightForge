"""Measure attack timing above a reference with the same local activity.

Run beside compare_fseq.py. Only aggregate results leave the measurement.
No offsets are fitted and no annotations pass to the show generator.
"""
import argparse
import hashlib
import json
import math
from pathlib import Path

import numpy as np

from compare_fseq import count_matches, read_fseq, spectrum

TRIALS = 31
RATE = 44100


def local_rotations(indices, frames, block):
    """Rotate each block independently on the original integer clock.

    Stratify the phases over one full cycle to avoid an accidental beat-grid
    lock. A seeded generator gives paired shifts to takes on the same clock.
    Merge a tail under half a block with its predecessor. The boundary-crossing
    gap can change, but count and within-block circular intervals cannot.
    """
    bounds = list(range(0, frames, block))
    if len(bounds) > 1 and frames - bounds[-1] < block / 2:
        bounds.pop()
    rng = np.random.default_rng(2451)
    out = np.empty((TRIALS, len(indices)), dtype=np.int64)
    for start, end in zip(bounds, bounds[1:] + [frames]):
        a, b = np.searchsorted(indices, [start, end])
        phase = (rng.permutation(TRIALS) + rng.random(TRIALS)) / TRIALS
        width = end - start
        offsets = np.floor(width * phase).astype(np.int64)
        moved = (indices[a:b] - start + offsets[:, None]) % width
        out[:, a:b] = start + np.sort(moved, axis=1)
    return out


def measure(indices, frames, ticks_per_frame, ticks_per_ms, layers):
    """Count one-to-one matches against each guide separately, in integer ticks."""
    block = round(4000 * ticks_per_ms / ticks_per_frame)
    shifted = local_rotations(indices, frames, block) * ticks_per_frame
    actual = indices * ticks_per_frame
    result = {}
    for name, marks in layers.items():
        ref = np.asarray(marks, dtype=np.int64) * ticks_per_ms
        scores = {}
        for ms in (20, 50):
            tolerance = ms * ticks_per_ms
            hits = count_matches(ref, actual, tolerance)
            mean = float(np.mean([count_matches(ref, s, tolerance) for s in shifted]))
            scores[str(ms)] = dict(
                matches=hits, meanRotatedMatches=round(mean, 3),
                coveragePct=round(100 * hits / len(ref), 3) if len(ref) else None,
                alignedStartPct=round(100 * hits / len(actual), 3) if len(actual) else None,
                aboveRotatedPoints=round(100 * (hits - mean) / len(ref), 3) if len(ref) else None)
        result[name] = dict(marks=len(ref), tolerancesMs=scores)
    return dict(starts=len(actual), layers=result)


def timing_layers(path, selected, duration):
    """Read named local xLights interval arrays, excluding time zero."""
    if not path and not selected:
        return {}
    if not path or not selected:
        raise ValueError('Provide both --timings and at least one --layer NAME INDEX')
    tracks = json.loads(path.read_text(encoding='utf-8'))
    layers = {}
    for name, index in selected:
        i = int(index)
        if name == 'peaks' or name in layers or i < 0 or name not in tracks or i >= len(tracks[name]):
            raise ValueError('Unknown or duplicate timing layer')
        starts = set()
        for start, end in tracks[name][i]:
            if type(start) is not int or type(end) is not int or start < 0 or end < start or start >= duration:
                raise ValueError('Invalid timing interval or timebase')
            if start:
                starts.add(start)
        layers[name] = sorted(starts)
    return layers


def compare(wav, files, timings=None, selected=(), notes=None):
    duration, peaks, _ = spectrum(wav)
    layers = {'peaks': peaks, **timing_layers(timings, selected, duration)}
    sequences = []
    for path in files:
        step, on, digest = read_fseq(path, duration)
        frames = min(len(on), math.ceil(duration / step))
        rising = on & ~np.vstack((np.zeros_like(on[:1]), on[:-1]))
        indices = np.flatnonzero(rising[:frames].any(axis=1))
        scores = measure(indices, frames, step, 1, layers)
        sequences.append(dict(sha256=digest, stepMs=step, **scores))
    report = dict(durationMs=duration, rotations=TRIALS, sequences=sequences)
    if notes:
        # For native rows, keep the exact 44100 Hz sample clock. One sample
        # spans 1000 ticks, one millisecond spans 44100 ticks.
        frames = round(duration * RATE / 1000)
        data = notes.read_bytes()
        events = {6: set(), 7: set()}
        for sample, lane, strength, midi, pan in json.loads(data):
            if (type(sample) is not int or not 0 <= sample < frames or
                    type(lane) is not int or lane not in events):
                raise ValueError('Invalid note sample or lane')
            events[lane].add(sample)
        report['nativeNoteSha256'] = hashlib.sha256(data).hexdigest()
        report['nativeNotes'] = {
            str(lane): measure(np.array(sorted(values), dtype=np.int64), frames, 1000, RATE, layers)
            for lane, values in events.items()}
    return report


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('wav', type=Path)
    parser.add_argument('files', type=Path, nargs='*')
    parser.add_argument('--timings', type=Path)
    parser.add_argument('--layer', nargs=2, action='append', metavar=('NAME', 'INDEX'))
    parser.add_argument('--notes', type=Path)
    args = parser.parse_args()
    if not args.files and not args.notes:
        parser.error('Specify FSEQ files or --notes')
    print(json.dumps(compare(args.wav, args.files, args.timings, args.layer, args.notes),
                     indent=2, allow_nan=False))

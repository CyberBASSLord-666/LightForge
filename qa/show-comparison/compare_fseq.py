"""Compare two uncompressed Tesla FSEQ files against the same canonical WAV.

Requires NumPy. Computes command timing and density, not brightness or taste.
Never shifts either file to improve its measured timing. No waveform is saved.
"""
import argparse
import hashlib
import json
import struct
import wave
from pathlib import Path

import numpy as np

# Logical outputs on the NA Highland. Collapse linked requests to one command.
GROUPS = [(1,), (2,), (3,), (4,), (5,), (6,), (7, 9, 11), (8, 10, 12),
          (13,), (14,), (17, 18, 19, 20), (21,), (22,), (23,), (24,),
          (25,), (26,), (27,), (28,), (30,)]


def spectrum(wav):
    """Independent broadband positive log-spectral flux on a 10 ms clock."""
    with wave.open(str(wav), 'rb') as w:
        if (w.getsampwidth(), w.getframerate(), w.getnchannels()) != (2, 44100, 2):
            raise ValueError('Expected PCM16 stereo at 44100 Hz')
        n = w.getnframes()
        if not 44100 <= n <= 44100 * 600:
            raise ValueError('Expected 1 s to 10 min')
        pcm = np.frombuffer(w.readframes(n), dtype='<i2')
        if pcm.size != n * 2:
            raise ValueError('Short WAV')
    # Sum magnitudes after the FFT to avoid cancellation of stereo material.
    spec = np.lib.stride_tricks.sliding_window_view(
        np.pad(pcm.reshape(-1, 2), ((512, 511), (0, 0))), 1024, axis=0)[::441]
    hann = np.hanning(1024)
    last = np.zeros(513)
    flux, bands = [], []
    for chunk in range(0, len(spec), 256):
        mag = np.abs(np.fft.rfft(spec[chunk:chunk+256] * hann, axis=-1)).mean(axis=1)
        x = np.log1p(mag / 32768.)
        # Keep just eight broad bands on a 50 ms clock for local repeat search.
        bands.append(np.add.reduceat(x, [1, 3, 6, 12, 24, 48, 96, 192], axis=1))
        flux.extend(np.maximum(0., np.diff(x, axis=0, prepend=last[None, :])).sum(axis=1))
        last = x[-1]
    flux = np.array(flux)
    # Dominant peaks only. Silence and pure steady tones need not fill the quota.
    selected = []
    blocked = np.zeros(len(flux), bool)
    threshold = max(.5, np.median(flux) * 1.5)
    for i in np.argsort(-flux, kind='stable'):
        if flux[i] < threshold or len(selected) >= round(1.5 * n / 44100):
            break
        if not blocked[i] and flux[i] >= max(flux[max(0, i-1):i+2]):
            selected.append(int(i * 10))
            blocked[max(0, i-11):i+12] = True
    data = np.vstack(bands)
    bands = data[:len(data)//5*5].reshape(-1, 5, 8).mean(axis=1)
    return n * 1000 / 44100, np.array(sorted(selected)), repeat_pairs(bands)


def repeat_pairs(bands):
    """Pair disjoint four-second phrases by audio alone, independent of both shows."""
    if len(bands) < 240:
        return []
    scale = np.std(bands, axis=0)
    centered = (bands - bands.mean(axis=0)) / np.maximum(scale, 1e-6)
    clips = np.lib.stride_tricks.sliding_window_view(centered, 80, axis=0)
    # Sample candidate starts every 500 ms and search matches every 50 ms.
    clips = clips - clips.mean(axis=2, keepdims=True)
    clips = clips.reshape(len(clips), -1)
    norm = np.linalg.norm(clips, axis=1)
    clips /= np.maximum(norm[:, None], 1e-8)
    clips[norm < 8] = 0
    choices = []
    for start in range(0, len(clips)-160, 500):
        a = np.arange(start, min(len(clips)-160, start+500), 10)
        sim = clips[a] @ clips.T
        for i, row in zip(a, sim):
            j = int(i + 160 + np.argmax(row[i+160:]))
            if row[j] >= .80:
                choices.append((float(row[j]), int(i), j))
    used = np.zeros(len(bands), dtype=bool)
    pairs = []
    for score, a, b in sorted(choices, reverse=True):
        if used[a:a+80].any() or used[b:b+80].any():
            continue
        used[a:a+80] = used[b:b+80] = True
        pairs.append([50*a, 50*b, round(score, 4)])
    return pairs


def phrase_similarity(on, step, pairs):
    # A mirror repeat is as acceptable as an exact repeat. Both versions
    # use a common 50 ms grid. Missing either response earns zero.
    if not pairs:
        return None
    mirror = [1, 0, 3, 2, 5, 4, 7, 6, 9, 8, 10, 12, 11, 14, 13, 15, 17, 16, 18, 19]
    def response(start):
        t = start + np.arange(0, 4000, 50) + 25
        return on[np.minimum(t // step, len(on)-1)].astype(float)
    scores = []
    for a, b, _ in pairs:
        x, y = response(a), response(b)
        dot = max((x*y).sum(), (x*y[:, mirror]).sum())
        scores.append(float(dot/max(1, np.linalg.norm(x)*np.linalg.norm(y))))
    return round(float(np.mean(scores)), 3)


def read_fseq(file, duration):
    if file.stat().st_size > 32 * 1024 * 1024:
        raise ValueError('Unexpected FSEQ size')
    blob = file.read_bytes()
    if len(blob) < 32 or blob[:4] != b'PSEQ' or blob[7] != 2 or blob[20] or blob[22]:
        raise ValueError('Expected an uncompressed, non-sparse FSEQ v2')
    offset, = struct.unpack_from('<H', blob, 4)
    channels, count, step = struct.unpack_from('<IIB', blob, 10)
    if step < 15 or not count or channels not in (48, 200) or offset < 32 or len(blob) != offset + channels * count:
        raise ValueError('Invalid FSEQ clock, channels or payload')
    if abs(step * count - duration) > step + .001:
        raise ValueError('Audio and sequence differ by more than one frame')
    rows = np.frombuffer(blob, np.uint8, offset=offset).reshape(count, channels)
    on = np.stack([np.any(rows[:, np.array(g)-1] >= 128, axis=1) for g in GROUPS], axis=1)
    return step, on, hashlib.sha256(blob).hexdigest()


def count_matches(ref, edges, tolerance):
    # Sorted, one-to-one, maximum-cardinality matches at a fixed tolerance.
    j = hits = 0
    for t in ref:
        while j < len(edges) and edges[j] < t - tolerance:
            j += 1
        if j < len(edges) and edges[j] <= t + tolerance:
            hits += 1
            j += 1
    return hits


def measure(path, duration, peaks, pairs):
    step, on, digest = read_fseq(path, duration)
    rising = on & ~np.vstack((np.zeros_like(on[:1]), on[:-1]))
    edges = np.flatnonzero(rising.any(axis=1)) * step
    edges = edges[edges < duration]
    widths = on.sum(axis=1)
    # Measure contrast on full 1 s blocks, weighting partial frames by overlap.
    ticks = np.arange(len(on)) * step
    block = np.arange(0, min(duration, len(on)*step), 1000)
    if min(duration, len(on)*step) >= block[-1] + 1000:
        block = np.r_[block, block[-1]+1000]
    levels = np.diff(np.interp(block, np.r_[ticks, len(on)*step], np.r_[0, widths.cumsum()*step]))/1000
    levels = levels if levels.size else np.array([widths.mean()])
    # Equal-time comparison with spread-out phase shifts exposes density effects.
    null_hits = [count_matches(peaks, np.sort((edges + k*duration/32) % duration), 50)
                 for k in range(1, 32)]
    hits = count_matches(peaks, edges, 50)
    return dict(sha256=digest, stepMs=step, frames=len(on), onsetGroups=len(edges),
                groupsPerSecond=round(1000*len(edges)/duration, 3),
                meanOutputs=round(float(widths.mean()), 3),
                darkPercent=round(100*float(np.mean(widths == 0)), 2),
                oneSecondP90MinusP10=round(float(np.ptp(np.percentile(levels, [10, 90]))), 3),
                repeatCosine=phrase_similarity(on, step, pairs),
                matches20=count_matches(peaks, edges, 20), matches50=hits,
                peakCoverage50=round(100*hits/len(peaks), 2) if len(peaks) else None,
                alignedGroupPercent50=round(100*hits/len(edges), 2) if len(edges) else None,
                aboveShiftedCoveragePoints=round(100*(hits-float(np.mean(null_hits)))/len(peaks), 2)
                if len(peaks) else None)


def compare(wav, files):
    duration, peaks, pairs = spectrum(wav)
    return dict(durationMs=round(duration, 3), peaks=len(peaks), repeatPairs=pairs,
                sequences=[measure(file, duration, peaks, pairs) for file in files])


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('wav', type=Path)
    p.add_argument('fseq', nargs='+', type=Path)
    a = p.parse_args()
    print(json.dumps(compare(a.wav, a.fseq), indent=2, allow_nan=False))

"""Generate temporary stereo timing probes and score Quick Mix on decoded audio."""
from pathlib import Path
import json
import subprocess
import tempfile
import wave

import numpy as np

RATE = 44100
CASES = ('96', '128', '160', 'ramp', 'pocket', 'break')


def fixture(label, folder):
    steady = label.isdigit()
    count = 64 if steady else 80
    bpm = np.full(count, int(label) if steady else 120)
    if label == 'ramp':
        bpm = np.linspace(90, 150, count)
    rng = np.random.default_rng(1234)
    beats = .287 + np.cumsum(np.r_[0, 60 / bpm[:-1]])
    if label == 'pocket':
        beats += .014 * np.sin(.87 * np.arange(count)) + rng.uniform(-.012, .012, count)
    length = .287 + count * 60 / int(label) + .25 if steady else beats[-1] + .8
    track = np.zeros(int(length * RATE) if steady else round(length * RATE))
    reference = []

    def add(time, signal):
        sample = round(time * RATE)
        track[sample:sample + len(signal)] += signal

    for i, start in enumerate(beats):
        if label == 'break' and (24 <= i < 32 or 60 <= i < 64):
            continue
        reference.append(round(start * RATE) / RATE)
        t = np.arange(int(RATE * .21)) / RATE
        # Downward kick sweep, alternating snare, offbeat hat, chord every bar.
        add(start, .65 * np.sin(2*np.pi*(49*t + 2.4*(1-np.exp(-51*t)))) * np.exp(-19*t))
        if i % 2:
            add(start, (.2 if steady else .19) * np.clip(rng.normal(size=len(t)), -1, 1) * np.exp(-17*t))
        t = np.arange(int(RATE * .055)) / RATE
        add(start + 60 / bpm[i] * (.64 if label == 'pocket' else .5),
            .055 * np.diff(rng.normal(size=len(t)+1)) * np.exp(-63*t))
        if i % 4 == 0:
            t = np.arange(int(RATE * (.34 if steady else .31))) / RATE
            root = 110 * 2**([0, 5, -2, 3][i//4 % 4] / 12)
            add(start, .073 * sum(np.sin(2*np.pi*root*m*t) for m in (1, 2, 2.996, 3.99)) * np.exp(-8*t))
    stereo = np.repeat(np.clip(track * 28500, -32767, 32767).astype('<i2'), 2)
    with wave.open(str(folder / f'lf-{label}.wav'), 'wb') as output:
        output.setparams((2, 2, RATE, 0, 'NONE', 'not compressed'))
        output.writeframes(stereo.tobytes())
    return np.array(reference)


def score(reference, actual):
    # Tolerance windows do not overlap. Count one match per marked hit.
    observed = np.asarray(actual)
    if not np.all(np.isfinite(observed)) or np.min(np.diff(reference)) <= .1:
        raise ValueError('Invalid event clock')
    errors = []
    for hit in reference:
        distances = abs(observed - hit) * 1000
        if len(distances) and distances.min() <= 50:
            errors.append(distances.min())
    return dict(reference=len(reference), observed=len(observed), matched=len(errors),
                unmatched=len(observed)-len(errors), missed=len(reference)-len(errors),
                medianMs=round(float(np.median(errors)), 3) if errors else None,
                p95Ms=round(float(np.percentile(errors, 95)), 3) if errors else None)


if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as temp:
        folder = Path(temp)
        refs = {name: fixture(name, folder) for name in CASES}
        runner = Path(__file__).resolve().with_name('measure-rhythm.cjs')
        result = subprocess.check_output(['node', str(runner), temp, *CASES], text=True)
        runs = json.loads(result)
        for name in CASES:
            row = runs[name]
            print(json.dumps(dict(case=name, estimatedBPM=row['bpm'],
                                  beat=score(refs[name], row['beats']),
                                  leftOuter=score(refs[name], row['frames']))))

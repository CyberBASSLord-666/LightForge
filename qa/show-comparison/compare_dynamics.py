"""Compare matched 20 ms renders against the loudest and quietest fifths of a track."""
import argparse
import json
from pathlib import Path
import wave

import numpy as np

from compare_fseq import read_fseq, spectrum, measure


def compare(wav, baseline, trial):
    duration, peaks, pairs = spectrum(wav)
    seconds = int(duration // 1000)
    if seconds < 10:
        raise ValueError('At least ten full seconds are required')
    with wave.open(str(wav), 'rb') as audio:
        energy = np.empty(seconds)
        for index in range(seconds):
            samples = np.frombuffer(audio.readframes(44100), dtype='<i2').astype(float)
            energy[index] = np.mean(samples ** 2)
    order = np.argsort(energy, kind='stable')
    size = seconds // 5
    if energy[order[size-1]] >= energy[order[-size]]:
        raise ValueError('No distinct high and low energy groups')

    def inspect(path):
        step, on, _ = read_fseq(path, duration)
        if step != 20 or len(on) < seconds * 50:
            raise ValueError('Expected complete 20 ms sequences')
        outputs = on[:seconds*50].sum(axis=1).reshape(seconds, 50).mean(axis=1)
        low = float(outputs[order[:size]].mean())
        high = float(outputs[order[-size:]].mean())
        metrics = measure(path, duration, peaks, pairs)
        result = {key: metrics[key] for key in ('onsetGroups', 'meanOutputs', 'darkPercent',
                                                'oneSecondP90MinusP10', 'repeatCosine')}
        result.update(low=round(low, 3), high=round(high, 3), lift=round(high-low, 3))
        return on, result

    before, first = inspect(baseline)
    after, second = inspect(trial)
    if before.shape != after.shape:
        raise ValueError('Frame counts differ')
    def rises(on):
        return on & ~np.vstack((np.zeros_like(on[0]), on[:-1]))
    if not np.array_equal(rises(before), rises(after)):
        raise ValueError('Exterior attacks changed')
    if np.any(after.any(axis=1) & ~before.any(axis=1)) or after.sum() > before.sum():
        raise ValueError('Dark frames or total command budget violated')
    return dict(secondsPerGroup=size, baseline=first, trial=second)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ('wav', 'baseline', 'trial'):
        parser.add_argument(name, type=Path)
    args = parser.parse_args()
    print(json.dumps(compare(args.wav, args.baseline, args.trial), indent=2))

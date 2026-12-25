"""Score an extracted GuitarSet 3371780 subset from local files. No downloads."""
import argparse
import csv
import hashlib
import json
from pathlib import Path
import subprocess
import wave


def hits(expected, emitted, tolerance, pitch):
    # Each list is sorted by frame. Find the earliest compatible free call.
    # With equal-radius windows this maximizes cardinality for each pitch.
    total = 0
    keys = {p for _, p in expected} if pitch else [None]
    for key in keys:
        reference = [t for t, p in expected if key is None or p == key]
        actual = [t for t, p in emitted if key is None or p == key]
        index = 0
        for t in reference:
            while index < len(actual) and actual[index] < t - tolerance:
                index += 1
            if index < len(actual) and actual[index] <= t + tolerance:
                index += 1
                total += 1
    return total


def verified(root, filename, digest):
    path = root / filename
    if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
        raise ValueError(f'Unexpected GuitarSet input {filename}')
    return path


def evaluate(args, item):
    name = item['track']
    wav = verified(args.wav, name + '_mix.wav', item['wav_sha256'])
    jams = verified(args.jams, name + '.jams', item['jams_sha256'])
    with wave.open(str(wav), 'rb') as f:
        if (f.getframerate(), f.getnchannels(), f.getsampwidth()) != (44100, 1, 2):
            raise ValueError(f'Unexpected format {wav}')
        size = f.getnframes()
        data = f.readframes(size)
        if len(data) != size * 2:
            raise ValueError('Short PCM read')
    labels = json.loads(jams.read_text())['annotations']
    expected = sorted((round(n['time'] * 44100), round(n['value']))
                      for layer in labels if layer['namespace'] == 'note_midi'
                      for n in layer['data'])
    result = subprocess.check_output([args.probe], input=data)
    emitted = [tuple(map(int, x.split())) for x in result.splitlines()]
    if any(t < 0 or t >= size for t, _ in emitted) or emitted != sorted(emitted):
        raise ValueError('Invalid event clock')
    return [size, len(expected), len(emitted)] + [
        hits(expected, emitted, tolerance, pitch)
        for tolerance in (882, 2205) for pitch in (False, True)]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for option in ('probe', 'wav', 'jams'):
        parser.add_argument(option, type=Path)
    args = parser.parse_args()
    args.probe = args.probe.resolve()
    with Path(__file__).with_name('guitarset.tsv').open() as f:
        records = list(csv.DictReader(f, delimiter='\t'))
    totals = {}
    print('subset track frames annotated emitted time20 joint20 time50 joint50')
    for row in records:
        counts = evaluate(args, row)
        subset, name = row['subset'], row['track']
        print(subset, name, *counts)
        for label in {subset, subset + '-' + name.split('_')[-1]}:
            acc = totals.setdefault(label, [0] * len(counts))
            totals[label] = [a+b for a, b in zip(acc, counts)]
    for label, values in sorted(totals.items()):
        print('TOTAL', label, *values)


if __name__ == '__main__':
    main()

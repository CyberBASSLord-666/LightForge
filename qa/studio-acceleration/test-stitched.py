"""Compile the independent full-song timing check and exercise overlap boundaries."""
import array
import json
import math
import os
from pathlib import Path
import subprocess
import tempfile

RATE, STEP, HALO, HOP, SPAN = 44100, 882, 66150, 220500, 573300


def main(work):
    exe = work / 'stitched'
    subprocess.run([os.getenv('CXX', 'c++'), '-std=c++20', '-O2', '-ffp-contract=off',
                    '-Wall', '-Wextra', '-Werror', str(Path(__file__).with_name('stitched.cpp')),
                    '-o', str(exe)], check=True)
    a, b = work / 'cpu', work / 'test'
    a.mkdir()
    b.mkdir()
    audio = HOP * 2 + 1
    offset = HOP + STEP
    first = array.array('f', [0]) * (SPAN * 2)
    second = first[:]
    # The same attack occurs on both sides of a crossfade, with a final
    # one-sample partial frame. Adjacent context must be ignored.
    for h in (0, SPAN):
        first[h] = 1
        first[h + HALO + offset] = 1
        second[h + HALO + STEP] = 1
    for folder in (a, b):
        (folder / '0.pcm').write_bytes(first.tobytes())
        (folder / '1.pcm').write_bytes(second.tobytes())

    def compare(samples=audio, fail=False):
        trial = subprocess.run([exe, str(samples), a, b], capture_output=True, text=True)
        if fail:
            assert trial.returncode == 1 and not trial.stdout, trial
            return
        trial.check_returncode()
        obj = json.loads(trial.stdout)
        assert obj['samplesPerStream'] == samples
        return obj

    assert compare(2 * HOP)['passages'] == 1
    same = compare()
    assert same['passages'] == 2
    for role in ('vocals', 'accompaniment'):
        r = same[role]
        assert r['cpuPeaks'] == r['exact'] == r['htpPeaks'] == r['within20'] == 1
        assert r['relativeL2'] == 0 and r['cosine'] == 1
    second[HALO + STEP] = 0
    second[HALO + HOP] = .25
    (b / '1.pcm').write_bytes(second.tobytes())
    weight = .5 - .5 * math.cos(math.pi * (STEP + .5) / HOP)
    assert abs(compare()['vocals']['relativeL2'] - math.hypot(weight, .25)) < 1e-7
    for delta in (1, 2):
        first[HALO + offset] = 0
        first[HALO + offset + delta * STEP] = 1
        (b / '0.pcm').write_bytes(first.tobytes())
        r = compare()['vocals']
        assert r['exact'] == 0 and r['within20'] == int(delta == 1)
        first[HALO + offset + delta * STEP] = 0
    first[HALO] = math.nan
    (b / '0.pcm').write_bytes(first.tobytes())
    compare(fail=True)
    (b / '0.pcm').write_bytes(b'partial')
    compare(fail=True)
    compare(0, fail=True)
    print('Stitched CPU/HTP comparator passed')


if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as folder:
        main(Path(folder))

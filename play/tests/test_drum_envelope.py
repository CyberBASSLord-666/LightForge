"""CPU-only comparison of the scoped SCNet drum envelope and historical detector."""
from array import array
import json
import math
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
import wave

PLAY = Path(__file__).resolve().parents[1]
RATE = 44100


@unittest.skipUnless(shutil.which('g++'), 'Linux C++20 compiler required')
class DrumEnvelope(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        scratch = tempfile.TemporaryDirectory()
        cls.addClassCleanup(scratch.cleanup)
        cls.work = Path(scratch.name)
        for mode, flags in [('base', []), ('qa', ['-DLF_SCNET_DRUM_TREBLE=1'])]:
            subprocess.run(['g++', '-std=c++20', '-O3', '-ffp-contract=off', '-Werror', '-Wall',
                            '-Wextra', *flags, PLAY / 'native/cues.cpp', PLAY / 'tests/native/drum_probe.cpp',
                            '-o', cls.work / mode], check=True, timeout=90)

    def compare(self, samples, required=None):
        source = self.work / 'test.wav'
        if sys.byteorder == 'big':
            samples.byteswap()
        with wave.open(str(source), 'wb') as wav:
            wav.setparams((2, 2, RATE, 0, 'NONE', 'not compressed'))
            wav.writeframes(samples.tobytes())
        results = []
        for mode in ('base', 'qa'):
            streams = subprocess.check_output([self.work / mode, source], timeout=30).splitlines()
            stems, mix = map(json.loads, streams)
            self.assertEqual(stems['lanes'], 226)
            self.assertEqual(mix['lanes'], 1)
            self.assertEqual(len(samples), 2 * stems['frames'])
            self.assertLessEqual(len(stems['events']), 8192)
            self.assertEqual(stems['events'], sorted(stems['events']))
            results.append((stems['events'], mix))
        (base, original), (candidate, stereo) = results
        self.assertEqual(original, stereo)
        if required is not None:
            self.assertEqual({e[1] for e in base if abs(e[0] - required) <= 2}, {1, 5, 6, 7})
        self.assertEqual([e for e in base if e[1] != 1], [e for e in candidate if e[1] != 1])
        self.assertTrue(set(map(tuple, base)) <= set(map(tuple, candidate)))
        rows = [e for e in candidate if e[1] == 1]
        self.assertTrue(all(b[0] - a[0] >= RATE // 25 for a, b in zip(rows, rows[1:])))
        return sorted(set(map(tuple, candidate)) - set(map(tuple, base)))

    def test_masked_bright_attack_crossing_input_block(self):
        # A sustained low note masks a quiet right-only transient. A later
        # loud impulse is present on all lanes and must remain untouched.
        start = 4 * 4096 - 7
        for with_attack in (True, False):
            pcm = array('h')
            for i in range(26000):
                fade = max(0.0, min(1.0, (20000 - i) / 1500))
                tone = round(9000 * fade * math.sin(math.tau * 73 * i / RATE))
                high = (1450 if i % 2 else -1450) if with_attack and start <= i < start + 320 else 0
                # Leave the final attack a known quiet lead-in. Its RMS must
                # also cross the detector threshold on the broadband arm.
                pcm.extend([31000, -31000] if 23007 <= i < 23039 else [tone, tone + high])
            added = self.compare(pcm, required=23007)
            self.assertEqual(len(added), int(with_attack))
            if added:
                frame, lane, weight, pan = added[0]
                self.assertLessEqual(abs(frame - start), 2)
                self.assertEqual(lane, 1)
                self.assertTrue(480 <= weight <= 650)
                self.assertGreater(pan, 900)

    def test_no_duplicate_of_broadband_hit_at_cap_or_partial_tail(self):
        # One impulse per 40 ms over 82 seconds saturates four lane quotas.
        length = 2048 * 1764 + 1
        pcm = array('h', [0]) * (2 * length)
        for frame in range(0, length, 1764):
            pcm[2 * frame] = 25000
        self.assertEqual(self.compare(pcm), [])

    def test_silence_and_short_final_window(self):
        self.assertEqual(self.compare(array('h', [0, 0]) * 4097), [])

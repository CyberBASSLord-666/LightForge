import struct
import tempfile
import unittest
import wave
from pathlib import Path

import numpy as np

from compare_fseq import compare, count_matches, phrase_similarity, read_fseq, repeat_pairs


def write_sequence(path, channels=48, step=20, frames=50):
    header = bytearray(32)
    header[:4] = b'PSEQ'
    header[7] = 2
    struct.pack_into('<H', header, 4, 32)
    struct.pack_into('<IIB', header, 10, channels, frames, step)
    payload = np.zeros((frames, channels), dtype=np.uint8)
    payload[1:3, 6] = 179
    payload[3:6, 8] = 255  # linked lamp handoff
    payload[6:8, 8] = 26   # fade off
    payload[:, 14] = 255  # unavailable front fog
    payload[:, 34] = 255  # movement
    path.write_bytes(header + payload.tobytes())


class Comparison(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)

    def test_clock_and_combined_lanes(self):
        a, b, audio = (self.root / name for name in ('a', 'b', 'wav'))
        write_sequence(a)
        write_sequence(b, 200, 25, 40)
        with wave.open(str(audio), 'wb') as wav:
            wav.setparams((2, 2, 44100, 0, 'NONE', 'NONE'))
            wav.writeframes(bytes(44100 * 4))
        result = compare(audio, [a, b])
        self.assertEqual(result['peaks'], 0)
        for row in result['sequences']:
            self.assertEqual(row['onsetGroups'], 1)
            self.assertIsNone(row['peakCoverage50'])
            self.assertIsNone(row['repeatCosine'])
        self.assertEqual(result['sequences'][0]['darkPercent'], 90.0)

    def test_damage_and_mismatched_audio_fail_closed(self):
        p = self.root / 'x'
        write_sequence(p)
        blob = bytearray(p.read_bytes())
        with self.assertRaises(ValueError):
            read_fseq(p, 1021)
        for index in (0, 7, 20, 22):
            bad = blob.copy()
            bad[index] = 1
            p.write_bytes(bad)
            with self.assertRaises(ValueError):
                read_fseq(p, 1000)
        p.write_bytes(blob[:-1])
        with self.assertRaises(ValueError):
            read_fseq(p, 1000)

    def test_unique_targets(self):
        self.assertEqual(count_matches([100, 160], [130], 50), 1)
        self.assertEqual(count_matches([100, 160], [50, 210], 50), 2)
        self.assertEqual(count_matches([100], [151], 50), 0)

    def test_disjoint_repeat_and_strict_mirror(self):
        self.assertEqual(repeat_pairs(np.ones((400, 8))), [])
        music = np.random.default_rng(13).normal(size=(240, 8))
        music[160:] = music[:80]
        pairs = repeat_pairs(music)
        self.assertEqual(pairs, [[0, 8000, 1.]])
        on = np.zeros((600, 20), dtype=bool)
        on[:200, 0] = True
        on[400:, 1] = True
        self.assertEqual(phrase_similarity(on, 20, pairs), 1.)
        on[400:, :] = False
        self.assertEqual(phrase_similarity(on, 20, pairs), 0.)


if __name__ == '__main__':
    unittest.main()

import json
import struct
import tempfile
import unittest
import wave
from pathlib import Path

import numpy as np

from compare_local import compare, local_rotations, measure, timing_layers


class LocalTiming(unittest.TestCase):
    def test_counts_grid_tail_and_seed(self):
        indices = np.array([1, 6, 44, 199, 203, 281, 384, 410])
        shifts = local_rotations(indices, 425, 200)
        np.testing.assert_array_equal(shifts, local_rotations(indices, 425, 200))
        self.assertEqual(shifts.shape, (31, len(indices)))
        self.assertTrue(np.all(np.diff(shifts, axis=1) > 0))
        self.assertTrue(np.all((shifts >= 0) & (shifts < 425)))
        self.assertTrue(np.all((shifts < 200).sum(axis=1) == 4))
        # 25-frame tail shares the preceding 225-frame block, including gaps.
        for row in shifts:
            for start, end in [(0, 200), (200, 425)]:
                def gaps(x):
                    y = x[(x >= start) & (x < end)]
                    return sorted(np.diff(np.r_[y, y[0] + end - start]))
                self.assertEqual(gaps(indices), gaps(row))

    def test_equal_density_can_have_different_timing(self):
        aligned = np.arange(5, 400, 20)
        layers = {'test': aligned * 20}
        def result(indices):
            return measure(indices, 400, 20, 1, layers)['layers']['test']['tolerancesMs']['20']
        good, late = result(aligned), result(aligned + 5)
        self.assertEqual(good['matches'], 20)
        self.assertEqual(late['matches'], 0)
        self.assertGreater(good['aboveRotatedPoints'], 60)
        self.assertLess(late['aboveRotatedPoints'], 0)
        # Lighting every frame trivially hits everything, with no extra signal.
        self.assertEqual(result(np.arange(400))['aboveRotatedPoints'], 0)

    def test_local_inputs_and_exact_clock(self):
        with tempfile.TemporaryDirectory() as tmp:
            wav, seq, times, notes = (Path(tmp) / s for s in ('wav', 'seq', 'times', 'notes'))
            with wave.open(str(wav), 'wb') as w:
                w.setparams((2, 2, 44100, 0, 'NONE', 'NONE'))
                w.writeframes(bytes(44100 * 4))
            header = bytearray(32)
            header[:4] = b'PSEQ'
            header[7] = 2
            struct.pack_into('<H', header, 4, 32)
            struct.pack_into('<IIB', header, 10, 48, 50, 20)
            payload = np.zeros((50, 48), np.uint8)
            payload[5:7, [0, 1]] = 255
            seq.write_bytes(header + payload.tobytes())
            times.write_text(json.dumps({'guide': [[[0, 100], [100, 150], [100, 200], [160, 180]]]}))
            notes.write_text(json.dumps([[5292, 6, 400, 69, 0], [5293, 7, 400, 69, 0]]))
            report = compare(wav, [seq], times, [('guide', '0')], notes)
            json.dumps(report, allow_nan=False)
            row = report['sequences'][0]
            self.assertEqual(row['starts'], 1)
            self.assertIsNone(row['layers']['peaks']['tolerancesMs']['50']['aboveRotatedPoints'])
            self.assertEqual(row['layers']['guide']['marks'], 2)
            self.assertEqual(row['layers']['guide']['tolerancesMs']['50']['matches'], 1)
            # 5292 samples = 120 ms. One extra sample misses the 20 ms gate.
            for lane, count in [('6', 1), ('7', 0)]:
                scores = report['nativeNotes'][lane]['layers']['guide']['tolerancesMs']
                self.assertEqual(scores['20']['matches'], count)
                self.assertEqual(scores['50']['matches'], 1)
            with self.assertRaises(ValueError):
                timing_layers(times, [('guide', -1)], 1000)
            with self.assertRaises(ValueError):
                timing_layers(times, [('guide', 0)], 125)
            notes.write_text(json.dumps([[44100, 6, 400, 69, 0]]))
            with self.assertRaises(ValueError):
                compare(wav, [], notes=notes)


if __name__ == '__main__':
    unittest.main()

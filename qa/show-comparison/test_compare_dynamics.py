import tempfile
import unittest
import wave
from pathlib import Path

import numpy as np

from compare_dynamics import compare
from test_compare_fseq import write_sequence


class Dynamics(unittest.TestCase):
    def test_lift_and_moved_edge(self):
        with tempfile.TemporaryDirectory() as folder:
            wav, original, trial = (Path(folder) / x for x in ('wav', 'original', 'trial'))
            with wave.open(str(wav), 'wb') as output:
                output.setparams((2, 2, 44100, 0, 'NONE', 'NONE'))
                for value in range(1, 11):
                    output.writeframes(np.full(88200, value * 30, dtype='<i2').tobytes())
            write_sequence(original, frames=500)
            payload = np.zeros((500, 48), dtype=np.uint8)
            payload[10:30, 0] = payload[460:480, 0] = 255
            payload[460:490, 1] = 255
            header = original.read_bytes()[:32]
            original.write_bytes(header + payload.tobytes())
            payload[20:30, 0] = 0
            payload[480:490, 0] = 255
            trial.write_bytes(header + payload.tobytes())
            result = compare(wav, original, trial)
            self.assertEqual(result['secondsPerGroup'], 2)
            self.assertEqual(result['baseline']['lift'], 0.3)
            self.assertEqual(result['trial']['lift'], 0.5)
            payload[10, 0] = 0
            trial.write_bytes(header + payload.tobytes())
            with self.assertRaisesRegex(ValueError, 'attacks'):
                compare(wav, original, trial)

"""Independent musical event scoring contracts. Only synthetic inputs."""
from hashlib import sha256
import itertools
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'tools'))
import evaluate_events as ev

KEY = 'a'*64


def inputs(labels, predictions, ignore=None):
    registry = {KEY: dict(frames=44100, partition='development', work='song', performers=['musician'])}
    ref = dict(partition='development', tracks={KEY: dict(method='human', events=labels, ignore=ignore or {})})
    run = dict(sourceCommit='0'*40, provider='test-v1', rate=44100,
               tracks={KEY: dict(frames=44100, events=predictions)})
    return registry, ref, run


def score(*args):
    return ev.evaluate(*inputs(*args))['tracks'][KEY]


class EventTest(unittest.TestCase):
    def test_sparse_matching_agrees_with_exhaustive_optimum(self):
        # Enumerate all ordered subsequences, including collisions and empty lanes.
        sequences = [s for n in range(4) for s in itertools.combinations_with_replacement(range(4), n)]
        for ref, pred in itertools.product(sequences, repeat=2):
            optimum = max((k, -sum(abs(x-y) for x, y in zip(r, p)))
                          for k in range(min(len(ref), len(pred))+1)
                          for r in itertools.combinations(ref, k)
                          for p in itertools.combinations(pred, k)
                          if all(abs(x-y) <= 1 for x, y in zip(r, p)))
            pairs = ev.match(ref, pred, 1)
            self.assertEqual((len(pairs), -sum(abs(ref[i]-pred[j]) for i, j in pairs)), optimum)
            for column in zip(*pairs):
                self.assertEqual(column, tuple(sorted(set(column))))
        self.assertEqual(ev.match([0, 11], [10, 21], 10), [(0, 0), (1, 1)])

    def test_duplicates_timing_and_wrong_lane(self):
        marks = score({'kick': [1000, 3000, 5000], 'snare': []},
                      {'kick': [118, 118, 3441, 5883], 'snare': [5000]})
        k = marks['kick']
        self.assertEqual((k['tp'], k['fp'], k['fn']), (2, 2, 1))
        self.assertEqual((k['signedMedianMs'], k['absoluteMedianMs'], k['absoluteP95Ms']), (-5, 15, 20))
        self.assertEqual(k['f1'], 4/7)
        self.assertEqual(marks['snare']['falseTriggersPerMinute'], 60)
        self.assertIsNone(marks['snare']['recall'])
        self.assertIsNone(marks['snare']['absoluteP95Ms'])
        self.assertIsNone(score({'mix': []}, {'mix': []})['mix']['f1'])

    def test_ambiguous_intervals_exclude_both_sides_and_prevent_bridging(self):
        m = score({'hat': [99, 100]}, {'hat': [150, 200]}, {'hat': [[100, 200]]})['hat']
        self.assertEqual((m['tp'], m['fp'], m['fn']), (0, 1, 1))
        self.assertEqual((m['excludedReference'], m['excludedPredictions']), (1, 1))
        self.assertEqual(m['falseTriggersPerMinute'], 60*44100/44000)
        for mask in ([[0, 44100]], [[5, 12], [10, 25]], [[-1, 0]], [[1, True]]):
            with self.assertRaises(ValueError):
                score({'hat': []}, {'hat': []}, {'hat': mask})

    def test_pickup_meter_change_and_wrong_bar_phase(self):
        r = [[0, 4, 4], [12000, 1, 3], [24000, 2, 3], [36000, 3, 3]]
        p = [[0, 1, 4], [12000, 2, 4], [24000, 2, 3], [36000, 0, 0]]
        out = score({'beat': r}, {'beat': p})
        self.assertEqual(out['beat']['f1'], 1)
        self.assertEqual(out['beat']['phaseAccuracyMatched'], .25)
        self.assertEqual(out['downbeat']['f1'], 0)
        with self.assertRaises(ValueError):
            score({'beat': [[0, 4, 3]]}, {'beat': []})

    def test_independent_structure_tolerances(self):
        labels = {'phrase': [100], 'section': [100]}
        out = score(labels, {'phrase': [11126], 'section': [22150]})
        self.assertEqual(out['phrase']['f1'], 0)
        self.assertEqual(out['section']['f1'], 1)
        with self.assertRaises(ValueError):
            score({'section': [0]}, {'section': []})

    def test_disjoint_works_artists_and_complete_coverage(self):
        registry, ref, run = inputs({'mix': []}, {'mix': []})
        alias = registry['b'*64] = dict(registry[KEY], partition='heldout', work='other')
        with self.assertRaisesRegex(ValueError, 'crosses'):
            ev.evaluate(registry, ref, run)
        alias.update(work='song', performers=['other'])
        with self.assertRaisesRegex(ValueError, 'crosses'):
            ev.evaluate(registry, ref, run)
        alias.update(partition='development')
        with self.assertRaises(ValueError):
            ev.evaluate(registry, ref, run)

    def test_invalid_clock_and_schema_fail_closed(self):
        for bad in (True, 1.5, -1, 44100, None):
            with self.assertRaises(ValueError):
                score({'mix': []}, {'mix': [bad]})
        for bad in ({'kick': []}, {'mix': [2, 1]}, {}):
            with self.assertRaises(ValueError):
                score({'mix': []}, bad)
        registry, ref, run = inputs({'mix': []}, {'mix': []})
        run['tracks'][KEY]['frames'] -= 1
        with self.assertRaisesRegex(ValueError, 'frame mismatch'):
            ev.evaluate(registry, ref, run)
        run['rate'] = 48000
        with self.assertRaisesRegex(ValueError, '44100'):
            ev.evaluate(registry, ref, run)

    def test_heldout_cli_requires_frozen_registry_and_annotations(self):
        reg, ref, run = inputs({'bass': [20]}, {'bass': [20]})
        reg[KEY]['partition'] = ref['partition'] = 'heldout'
        with tempfile.TemporaryDirectory() as d:
            paths = [Path(d)/n for n in ('reg', 'ref', 'run')]
            for p, data in zip(paths, (reg, ref, run)):
                p.write_text(json.dumps(data))
            lock = sha256(''.join(sha256(p.read_bytes()).hexdigest() for p in paths[:2]).encode()).hexdigest()

            def invoke(*args):
                return subprocess.run([sys.executable, ev.__file__, *paths, *args], capture_output=True)

            self.assertNotEqual(invoke().returncode, 0)
            good = json.loads(invoke('--expected-freeze', lock).stdout)
            self.assertFalse(good['releaseQualified'])
            self.assertEqual(good['referenceFreeze'], lock)
            paths[1].write_text(paths[1].read_text()+'\n')
            self.assertNotEqual(invoke('--expected-freeze', lock).returncode, 0)


if __name__ == '__main__':
    unittest.main()

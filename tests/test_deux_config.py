"""Offline checks of the pinned legacy Deux converter. No weights or Torch needed."""
import hashlib
import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
import prepare_deux as exporter

CONFIG = ROOT / 'research/upstream/deux/config.yaml'


class DeuxConfigTests(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.path = Path(folder.name) / 'config.yaml'
        self.raw = CONFIG.read_bytes()

    def test_reviewed_model_and_manifest_match_exactly(self):
        model = exporter.load_model_config(CONFIG)
        self.assertEqual(model[exporter.WINDOWS], (4096, 2048, 1024, 512, 256))
        self.assertIs(model['stereo'], True)
        self.assertIs(model['stft_normalized'], False)
        manifest = json.loads((ROOT / 'web/analysis/models/deux/manifest.json').read_text())
        self.assertEqual(manifest['exporterIdentity']['sourceSHA256'][str(CONFIG.relative_to(ROOT))],
                         exporter.CONFIG_SHA256)
        self.assertEqual(manifest['converterSHA256'],
                         hashlib.sha256(Path(exporter.__file__).read_bytes()).hexdigest())
        self.assertEqual(len(manifest['files']), model['depth'] * 2 + model['num_stems'] + 1)
        self.assertEqual((manifest['fftSize'], manifest['hop']), (model['stft_n_fft'], model['stft_hop_length']))

    def test_unreviewed_bytes_are_rejected_before_parsing(self):
        for raw in (self.raw + b'\n', self.raw + b'---\nmodel: {}',
                    self.raw.replace(b'dim: 256', b'dim: &a 256\n  ignored: *a'),
                    self.raw.replace(b'depth: 12', b'depth: 12\n  depth: 12'),
                    self.raw.replace(b'instruments:', b'instruments: !!python/object:dict'),
                    self.raw + b' ' * 4096, b'', b'\xff'):
            with self.subTest(size=len(raw)), patch('yaml.safe_load') as parse:
                self.path.write_bytes(raw)
                with self.assertRaisesRegex(ValueError, 'config hash mismatch'):
                    exporter.load_model_config(self.path)
                parse.assert_not_called()

    def test_schema_still_rejects_bad_values_after_a_source_repin(self):
        # Exercise the second guard independently of the input hash.
        cases = [(b'dim: 256', b'dim: 512'), (b'depth: 12', b'depth: "12"'),
                 (b'stereo: true', b'stereo: 1'), (b'ff_dropout: 0', b'ff_dropout: false'),
                 (b'heads: 8', b'heads: 8.0'), (b'heads: 8', b'heads: .nan'),
                 (b'heads: 8', b'heads: .inf'), (b'- 4096', b'- 4096.0'),
                 (b'- 2048', b'- 256'), (b'model:', b'model:\n  unexpected: 1'),
                 (b'num_stems: 2', b''), (b'model:', b'wrong:'),
                 (b'!!python/tuple', b''), (b'num_stems: 2', b'num_stems: [2]')]
        for old, new in cases:
            raw = self.raw.replace(old, new, 1)
            self.assertNotEqual(raw, self.raw)
            self.path.write_bytes(raw)
            with self.subTest(change=new), patch.object(exporter, 'CONFIG_SHA256', hashlib.sha256(raw).hexdigest()):
                with self.assertRaises(ValueError):
                    exporter.load_model_config(self.path)

    def test_only_the_reviewed_window_marker_is_treated_as_a_sequence(self):
        import yaml
        raw = self.raw.replace(b'heads: 8', b'heads: !!python/name:builtins.int')
        self.path.write_bytes(raw)
        with patch.object(exporter, 'CONFIG_SHA256', hashlib.sha256(raw).hexdigest()):
            with self.assertRaises(yaml.constructor.ConstructorError):
                exporter.load_model_config(self.path)


if __name__ == '__main__':
    unittest.main()

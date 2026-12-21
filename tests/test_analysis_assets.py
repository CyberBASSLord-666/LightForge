"""The asset manifest cannot legitimize graphs absent from a model registry."""
import hashlib
import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'tools'))
import verify_analysis_assets as assets


class AnalysisAssetTest(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name)
        self.base = self.root / 'web/analysis'
        for model in ['deux', 'game']:
            directory = self.base / 'models' / model
            directory.mkdir(parents=True)
            graph = directory / 'front.onnx'
            graph.write_bytes(b'fixture executable model graph')
            (directory / 'manifest.json').write_text(json.dumps({'files': {
                graph.name: self.identity(graph)}}))
        self.regenerate_assets()

    @staticmethod
    def identity(path):
        return {'bytes': path.stat().st_size, 'sha256': hashlib.sha256(path.read_bytes()).hexdigest()}

    def regenerate_assets(self):
        manifest = {p.relative_to(self.base).as_posix(): self.identity(p)
                    for p in self.base.rglob('*') if p.is_file() and p.name != 'ASSET_MANIFEST.json'}
        (self.base / 'ASSET_MANIFEST.json').write_text(json.dumps(manifest))

    def verify(self):
        with patch.object(assets, 'ROOT', self.root):
            return assets.verify()

    def test_declared_model_graphs_pass(self):
        self.assertEqual(self.verify(), 4)

    def test_cross_release_native_identity_is_bound_to_executable_sources(self):
        (self.base / 'analyzer.js').write_text('fixture')
        self.regenerate_assets()
        with self.assertRaisesRegex(RuntimeError, 'Missing native Deux'):
            self.verify()
        sources = assets.native_deux_identity(assets.ROOT)['sources']
        for name in sources:
            path = self.root / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text('fixture ' + name)
        record = self.base / 'deux-native-identity.json'
        record.write_text(json.dumps(assets.native_deux_identity(self.root)))
        self.regenerate_assets()
        self.assertEqual(self.verify(), 6)
        for name in sources:
            path = self.root / name
            path.write_text('changed ' + name)
            with self.subTest(name=name), self.assertRaisesRegex(RuntimeError, 'Native Deux inputs changed'):
                self.verify()
            path.write_text('fixture ' + name)

    def test_repository_only_research_graph_stays_source_pinned(self):
        graph = self.base / 'models/beatnet-v1.onnx'
        graph.write_bytes(b'original historical graph')
        self.regenerate_assets()
        self.assertEqual(self.verify(), 5)
        graph.write_bytes(b'changed historical graph')
        with self.assertRaisesRegex(RuntimeError, 'Analysis asset differs from the release manifest'):
            self.verify()
        graph.unlink()
        with self.assertRaisesRegex(RuntimeError, 'Analysis inventory mismatch'):
            self.verify()

    def test_regenerated_outer_manifest_cannot_legitimize_an_obsolete_graph(self):
        for model in ['deux', 'game']:
            with self.subTest(model=model):
                obsolete = self.base / 'models' / model / 'block-00.onnx'
                obsolete.write_bytes(b'old combined attention graph')
                self.regenerate_assets()
                with self.assertRaisesRegex(RuntimeError, 'Model graph inventory mismatch for ' + model):
                    self.verify()
                obsolete.unlink()
                self.regenerate_assets()

    def test_regenerated_outer_manifest_cannot_hide_a_missing_model_graph(self):
        (self.base / 'models/deux/front.onnx').unlink()
        self.regenerate_assets()
        with self.assertRaisesRegex(RuntimeError, 'Model graph inventory mismatch for deux'):
            self.verify()

    def test_regenerated_outer_manifest_cannot_repin_model_graph_bytes(self):
        for model in ['deux', 'game']:
            with self.subTest(model=model):
                graph = self.base / 'models' / model / 'front.onnx'
                original = graph.read_bytes()
                graph.write_bytes(b'changed executable model graph')
                self.regenerate_assets()
                with self.assertRaisesRegex(RuntimeError, 'contradicts pinned model identity'):
                    self.verify()
                graph.write_bytes(original)
                self.regenerate_assets()

    def test_regenerated_outer_manifest_cannot_repin_model_configuration(self):
        directory = self.base / 'models/game'
        configuration = directory / 'config.json'
        configuration.write_text('{"sampleRate": 22050}')
        registry_path = directory / 'manifest.json'
        registry = json.loads(registry_path.read_text())
        registry['files'][configuration.name] = self.identity(configuration)
        registry_path.write_text(json.dumps(registry))
        self.regenerate_assets()
        self.assertEqual(self.verify(), 5)
        configuration.write_text('{"sampleRate": 16000}')
        self.regenerate_assets()
        with self.assertRaisesRegex(RuntimeError, 'contradicts pinned model identity'):
            self.verify()

    def test_regenerated_outer_manifest_cannot_omit_model_configuration(self):
        registry_path = self.base / 'models/game/manifest.json'
        registry = json.loads(registry_path.read_text())
        registry['files']['config.json'] = {'bytes': 2, 'sha256': hashlib.sha256(b'{}').hexdigest()}
        registry_path.write_text(json.dumps(registry))
        self.regenerate_assets()
        with self.assertRaisesRegex(RuntimeError, 'contradicts pinned model identity'):
            self.verify()


if __name__ == '__main__':
    unittest.main()

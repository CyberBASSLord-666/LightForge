"""Offline comparisons with upstream digests recorded in the distribution review."""
import hashlib
import json
from pathlib import Path
import sys
import unittest

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'tools'))
import play_bundle as bundle


class QuickRightsTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.files = bundle.checked_assets(True)
        cls.index = cls.files['index.html'].read_bytes()
        cls.with_cues = bundle.generated_assets(cls.files, True, True)['index.html']

    def notice(self, name, digest=None):
        entry = f'data-notice="{name}"'.encode()
        for index in (self.index, self.with_cues):
            self.assertEqual(index.count(entry), 1, name)
        self.assertEqual(bundle.module(name), 'base')
        content = self.files[name].read_bytes()
        if digest:
            self.assertEqual(hashlib.sha256(content).hexdigest(), digest, name)
        return content

    def test_beat_this_conversion_and_licenses(self):
        # Compare against the retained download receipt, independent of the
        # runtime registry and the manifest generated for this candidate.
        source = json.loads((ROOT / 'qa/release-1.4.0/model-download-verification.json').read_text())
        self.assertEqual(source['conversionCommit'], '089b509247e6fdcec666511c0dcf0d5f39c21e73')
        for name in bundle.QUICK_MODELS:
            asset = source['assets'][Path(name).name]
            self.assertEqual(hashlib.sha256(self.files[name].read_bytes()).hexdigest(), asset['sha256'])
        self.notice('analysis/models/BeatThis-LICENSE.txt',
                    '909ab6549794a18e9bb243aacfadda4a5f308436fc2846f350755c53c4f06ae1')
        self.notice('analysis/models/BeatThis-ONNX-Port-LICENSE.txt',
                    '41194de713e07f3dd017aabd9c9980005840997d888ab2d6f82b979bb891c8d5')

    def test_onnx_notice_coverage(self):
        self.assertEqual(json.loads((ROOT / 'android/native-runtime.json').read_text())['version'], '1.25.1')
        self.assertIn(b'ONNX Runtime Web v1.20.1', self.files['analysis/vendor/ort.wasm.min.js'].read_bytes())
        for path in ('analysis/vendor/ONNX-Runtime-LICENSE.txt', 'licenses/onnxruntime-native-LICENSE.txt'):
            self.notice(path, '2f07c72751aed99790b8a4869cf2311df85a860b22ded05fa22803587a48922c')
        native = self.notice('licenses/onnxruntime-native-ThirdPartyNotices.txt',
                             '0e07b95f3a8d6230037707c5c4a2b554d12c4cb67369669ac255635528ffcee2')
        web = self.notice('licenses/onnxruntime-web-ThirdPartyNotices.txt')
        # Reconstruct Microsoft's exact v1.20.1 file from the two panels.
        # v1.25.1 ends with two additional sections (dawn and KleidiAI).
        separator = b'\n_____\n\n'
        common = native.split(separator)[:-2]
        extra = web.split(separator)[1:]
        self.assertEqual(len(extra), 3)
        for index, block in zip((20, 25, 59), extra):
            common.insert(index, block)
        self.assertEqual(hashlib.sha256(separator.join(common)).hexdigest(),
                         'cf7342f7ba482ef715ae58f5f497a8d3564fa255164175aea324cd293c5701a0')

    def test_preview_and_font_notices(self):
        self.notice('preview/vendor/THREE-LICENSE.txt',
                    'bfe119ea4fd413f5f7ca3fcd63adb0c4a073ed39daa2fe7d3e6b769e21272601')
        self.notice('fonts/OFL.txt', '262481e844521b326f5ecd053e59b98c8b2da78c8ee1bdbb6e8174305e54935a')
        self.assertEqual(hashlib.sha256(self.files['fonts/InterVariable.woff2'].read_bytes()).hexdigest(),
                         '693b77d4f32ee9b8bfc995589b5fad5e99adf2832738661f5402f9978429a8e3')
        self.assertIn(b'RBLXSupercars', self.notice('preview/models/CREDITS.md'))


if __name__ == '__main__':
    unittest.main()

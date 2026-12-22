from pathlib import Path
import json
import sys
import unittest
import xml.etree.ElementTree as ET
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'tools'))
import play_bundle as b


class PlayContract(unittest.TestCase):
    def test_exact_pack_identity(self):
        m = json.loads((ROOT / 'web/analysis/ASSET_MANIFEST.json').read_text())
        groups = {name: [] for name in ['base', *b.PACKS.values()]}
        for key in m:
            groups[b.module('analysis/' + key)].append(key)
        for model, expected in [('game', 5), ('deux', 27)]:
            manifest = json.loads((ROOT / ('web/analysis/models/' + model + '/manifest.json')).read_text())
            graphs = {'models/'+model+'/'+k for k in manifest['files'] if k.endswith('.onnx')}
            self.assertEqual(set(groups[b.PACKS[model]]), graphs)
            self.assertEqual(len(graphs), expected)
            self.assertLess(sum(m[k]['bytes'] for k in graphs), b.PACK_LIMIT)
            self.assertIn('models/'+model+'/NOTICE.txt', groups['base'])
        for key in ('analysis/worker.js', 'analysis/vendor/ort-wasm-simd-threaded.wasm',
                    'analysis/models/beat-this-small.onnx', 'analysis/models/game2/a.onnx',
                    'analysis/models/deux/manifest.json', 'privacy.js', 'version.js'):
            self.assertEqual(b.module(key), 'base')

    def test_candidate_identity(self):
        v = b.version()
        self.assertIn(json.dumps(v, separators=(',', ':')).encode(), b.web_version())
        with patch.object(b, 'VERSION', ROOT/'version.json'):
            with self.assertRaises(ValueError):
                b.version()

    def test_pack_manifest_and_permission_regressions(self):
        def manifests(module):
            if module == 'base':
                doc = ET.parse(ROOT / 'android/AndroidManifest.xml').getroot()
                doc.set(b.NS+'versionCode', str(b.version()['code']))
                doc.set(b.NS+'versionName', b.version()['name'])
                return ET.tostring(doc, encoding='unicode')
            return ('<manifest xmlns:dist="http://schemas.android.com/apk/distribution" '
                    f'split="{module}"><dist:module dist:type="ai-pack">'
                    '<dist:delivery><dist:install-time/></dist:delivery></dist:module></manifest>')
        b.check_bundle_manifest(manifests)
        for module, old, new in (
            ('base', 'targetSdkVersion="36"', 'targetSdkVersion="35"'),
            ('base', 'android.permission.WAKE_LOCK', 'android.permission.INTERNET'),
            ('lf_deux', 'install-time', 'fast-follow'),
            ('lf_game', 'ai-pack', 'asset-pack'),
            ('lf_game', 'lf_game', 'lf_deux'),
        ):
            with self.subTest(module=module, change=new), self.assertRaises(ValueError):
                b.check_bundle_manifest(lambda m: manifests(m).replace(old,new) if module == m else manifests(m))


if __name__ == '__main__':
    unittest.main()

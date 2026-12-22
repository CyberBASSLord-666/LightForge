"""Quick Mix build and verification contracts, independent of Gradle and the optional weights."""
import hashlib
import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch
import xml.etree.ElementTree as ET
import zipfile

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'tools'))
import play_bundle as b


def pin(data):
    return {'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest()}


class QuickMixContract(unittest.TestCase):
    def test_pinned_source_and_runtime_metadata(self):
        files = b.checked_assets(True)
        self.assertEqual({k for k in files if k.lower().endswith('.onnx')}, b.QUICK_MODELS)
        self.assertEqual({k for k in files if k.endswith('.js')},
                         {k for k in b.asset_names() if k.endswith('.js')})
        for family in ('deux', 'game'):
            names = [k for k in files if k.startswith(f'analysis/models/{family}/')]
            self.assertIn(f'analysis/models/{family}/NOTICE.txt', names)
            self.assertTrue(all(k.endswith('.txt') for k in names))
        self.assertNotIn('analysis/deux-native-identity.json', files)
        generated = b.generated_assets(files, True)
        self.assertEqual(generated, b.generated_assets(files, True))
        self.assertNotIn(b'LightForgeQuickOnly', b.web_version())
        self.assertTrue(generated['version.js'].endswith(b'globalThis.LightForgeQuickOnly=true;\n'))
        registry = json.loads(generated[b.MODEL_REGISTRY])
        self.assertEqual(set(registry), {'balanced', 'frontend'})
        self.assertEqual(registry['balanced']['file'], 'beat-this-small.onnx')
        manifest = json.loads(generated[b.ASSET_MANIFEST])
        self.assertEqual(set(manifest), {name[9:] for name in files
                                        if name.startswith('analysis/') and name != b.ASSET_MANIFEST})
        for name, identity in manifest.items():
            path = 'analysis/' + name
            self.assertEqual(identity, pin(generated[path] if path in generated else files[path].read_bytes()))

    def test_service_declarations_and_native_flag(self):
        full, quick = b.checked_manifest().getroot(), b.checked_manifest(True).getroot()
        self.assertEqual({x.get(b.NS+'name') for x in full.findall('application/service')},
                         {'.AnalysisService', '.StudioLookaheadService', '.MovieRenderService'})
        self.assertEqual([x.attrib for x in quick.findall('application/service')],
                         [x.attrib for x in full.findall('application/service')
                          if x.get(b.NS+'name') == '.MovieRenderService'])
        self.assertEqual([x.attrib for x in quick.findall('uses-permission')],
                         [x.attrib for x in full.findall('uses-permission')])
        quick.set('package', b.PACKAGE)
        quick.set(b.NS+'versionName', b.version()['name'])
        quick.set(b.NS+'versionCode', str(b.version()['code']))
        quick.append(ET.parse(ROOT/'android/AndroidManifest.xml').find('uses-sdk'))
        def dump(module):
            self.assertEqual(module, 'base')
            return ET.tostring(quick)
        b.check_bundle_manifest(dump, True)
        with self.assertRaisesRegex(ValueError, 'flag mismatch'):
            b.check_bundle_manifest(dump)
        app = quick.find('application')
        extra = ET.SubElement(app, 'service', {b.NS+'name': '.AnalysisService'})
        with self.assertRaisesRegex(ValueError, 'MovieRenderService'):
            b.check_bundle_manifest(dump, True)
        app.remove(extra)
        app.remove(app.find('meta-data'))
        with self.assertRaisesRegex(ValueError, 'flag mismatch'):
            b.check_bundle_manifest(dump, True)

    def test_isolated_checkout_and_bundle_rejections(self):
        with tempfile.TemporaryDirectory() as temp, patch.object(b, 'ROOT', Path(temp)):
            web = b.ROOT / 'web'
            for name in ('version.json', 'web/version.js'):
                (b.ROOT/name).parent.mkdir(exist_ok=True)
                (b.ROOT/name).write_bytes((ROOT/name).read_bytes())
            (b.ROOT/'android').mkdir()
            (b.ROOT/'android/native-runtime.json').write_text('{"files":{}}')
            (web/'index.html').write_text('fixture')
            analysis = web/'analysis'
            (analysis/'models').mkdir(parents=True)
            registry, pins = {}, {}
            for key, name in [('balanced', 'beat-this-small.onnx'), ('frontend', 'beat-this-mel.onnx')]:
                (analysis/'models'/name).write_bytes(key.encode())
                pins['models/'+name] = pin(key.encode())
                registry[key] = dict(file=name, **pins['models/'+name])
            (web/b.MODEL_REGISTRY).write_text(json.dumps(registry))
            pins['models/model-manifest.json'] = pin((web/b.MODEL_REGISTRY).read_bytes())
            pins['models/game/encoder.onnx'] = pin(b'absent')
            (web/b.ASSET_MANIFEST).write_text(json.dumps(pins))
            with patch.object(b.verify_analysis_assets, 'verify', side_effect=RuntimeError('full verification')):
                with self.assertRaisesRegex(RuntimeError, 'full verification'):
                    b.checked_assets()
                files = b.checked_assets(True)
            # Build only an isolated fixture. Optional files present on a developer
            # machine must produce the same result as a fresh checkout.
            (analysis/'models/beat-this-large.onnx').write_bytes(b'optional')
            (analysis/'models/not-a-weight-name.bin').write_bytes(b'optional')
            self.assertEqual(files, b.checked_assets(True))
            staged = b.ROOT/'copy'
            b.stage_quick_assets(files, staged)
            self.assertEqual(b.apk_archive.distributable_assets(staged).keys(), files.keys())
            entries = {'base/manifest/AndroidManifest.xml': b'', 'base/dex/classes.dex': b'', 'BundleConfig.pb': b''}
            data = {name: (staged/name).read_bytes() for name in files}
            data.update(b.generated_assets(files, True))
            entries.update({'base/assets/'+name: value for name, value in data.items()})
            path = b.ROOT/'fixture.aab'
            def verify(**extra):
                with zipfile.ZipFile(path, 'w') as archive:
                    for name, value in (entries | extra).items():
                        archive.writestr(name, value)
                return b.validate_payload(path, True)
            self.assertEqual(set(verify()['uncompressed_module_bytes']), {'base'})
            for name in ('base/assets/version.js', 'base/assets/index.html', 'base/assets/'+b.ASSET_MANIFEST,
                         'base/assets/analysis/models/game/config.json', 'base/res/unexpected.onnx',
                         'lf_game/manifest/AndroidManifest.xml', 'lf_deux/assets.pb'):
                with self.subTest(name=name), self.assertRaises(ValueError):
                    verify(**{name: b'bad'})
            model = analysis/'models/beat-this-small.onnx'
            model.write_bytes(b'tampered')
            with self.assertRaisesRegex(ValueError, 'asset changed'):
                b.checked_assets(True)
            model.unlink()
            with self.assertRaisesRegex(ValueError, 'Missing Quick Mix model'):
                b.checked_assets(True)


if __name__ == '__main__':
    unittest.main()

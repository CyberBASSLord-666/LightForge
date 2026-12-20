"""Signed-package asset selection, independent of native/signing gate fixtures."""
import contextlib
import hashlib
import importlib.util
import io
import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch
import zipfile

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT / 'tools') not in sys.path:
    sys.path.insert(0, str(ROOT / 'tools'))
import package_release as signing
SPEC = importlib.util.spec_from_file_location('package_v2_assets', ROOT / 'tools/package_v2.py')
package = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(package)


class PackageV2AssetTest(unittest.TestCase):
    def fixture(self, root):
        files = {
            'index.html': b'current app',
            'analysis/worker.js': b'current analysis',
            'analysis/models/beat-this-large.onnx': b'current rhythm graph',
            'analysis/models/BeatNet-LICENSE.txt': b'retained notice',
            'analysis/models/beatnet-v1.onnx': b'research-only graph',
            'preview/vehicle-preview.js': b'compiled renderer',
            'preview/vendor/THREE-LICENSE.txt': b'compiled renderer notice',
            'preview/src/vehicle-preview.js': b'build source',
        }
        for relative, data in files.items():
            path = root / 'web' / relative
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(data)
        (root / 'version.json').write_text(json.dumps({'name': '2.4.4', 'code': 20404}))
        (root / 'dist').mkdir()
        (root / 'build').mkdir()
        (root / 'build/signature-verification.txt').write_text(
            'Signer #1 certificate SHA-256 digest: ' + signing.SIGNING_SHA256 + '\n')
        return files

    def archive(self, root, files, *, extra=(), missing=(), altered=None):
        excluded = {'analysis/models/beatnet-v1.onnx', 'preview/src/vehicle-preview.js'}
        apk = root / 'dist/LightForge-2.4.4.apk'
        with zipfile.ZipFile(apk, 'w') as archive:
            for name in (set(files) - excluded | set(extra)) - set(missing):
                archive.writestr('assets/' + name, (altered or {}).get(name, files[name]))
        receipt = {'version_name': '2.4.4', 'version_code': 20404,
                   'sha256': hashlib.sha256(apk.read_bytes()).hexdigest(),
                   'update_compatible': False,
                   'signing_certificate_sha256': signing.SIGNING_SHA256}
        apk.with_suffix('.apk.json').write_text(json.dumps(receipt))
        return apk

    def run_package(self, root):
        # Gate/signature/native verification has its own suites; this fixture
        # isolates the actual main() source/ZIP inventory and copying behavior.
        with patch.object(package, 'ROOT', root), \
                patch.object(package, 'release_gate_names', return_value=[]), \
                patch.object(package, 'verify_native_libraries'), \
                contextlib.redirect_stdout(io.StringIO()) as output:
            package.main()
            return json.loads(output.getvalue())

    def test_signed_packaging_uses_same_precise_exclusions_as_staging(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            files = self.fixture(root)
            apk = self.archive(root, files)
            result = self.run_package(root)
            self.assertIs(result['update_compatible'], False)
            self.assertEqual((root / 'output' / apk.name).read_bytes(), apk.read_bytes())
            report = json.loads((root / 'release-verification.json').read_text())
            self.assertEqual(report['apk_source_assets_matched'], 6)
            self.assertEqual(report['signing_certificate_sha256'], signing.SIGNING_SHA256)
            self.assertIs(report['release']['update_compatible'], False)

    def test_nonupdating_release_still_requires_the_pinned_sole_signer(self):
        for wrong, bad_flag, extra in ((signing.LEGACY_SIGNING_SHA256, False, False),
                                       ('a' * 64, False, False),
                                       (signing.SIGNING_SHA256, True, False),
                                       (signing.SIGNING_SHA256, False, True)):
            with self.subTest(wrong=wrong, bad_flag=bad_flag, extra=extra), tempfile.TemporaryDirectory() as folder:
                root = Path(folder)
                apk = self.archive(root, self.fixture(root))
                metadata = apk.with_suffix('.apk.json')
                receipt = json.loads(metadata.read_text())
                receipt.update(signing_certificate_sha256=wrong, update_compatible=bad_flag)
                metadata.write_text(json.dumps(receipt))
                signature = 'Signer #1 certificate SHA-256 digest: ' + wrong + '\n'
                if extra:
                    signature += 'Signer #2 certificate SHA-256 digest: ' + 'b' * 64 + '\n'
                (root / 'build/signature-verification.txt').write_text(signature)
                with self.assertRaisesRegex(SystemExit, 'signing certificate|compatibility|one verified signer'):
                    self.run_package(root)
                self.assertFalse((root / 'output').exists())
                self.assertFalse((root / 'release-verification.json').exists())

    def test_extra_research_asset_and_missing_runtime_or_notice_fail(self):
        cases = [({'extra': ['analysis/models/beatnet-v1.onnx']}, 'inventory'),
                 ({'extra': ['preview/src/vehicle-preview.js']}, 'inventory'),
                 ({'missing': ['analysis/worker.js']}, 'inventory'),
                 ({'missing': ['preview/vendor/THREE-LICENSE.txt']}, 'inventory'),
                 ({'altered': {'preview/vehicle-preview.js': b'stale renderer'}}, 'stale source')]
        for options, reason in cases:
            with self.subTest(options=options), tempfile.TemporaryDirectory() as folder:
                root = Path(folder)
                files = self.fixture(root)
                self.archive(root, files, **options)
                with self.assertRaisesRegex(SystemExit, reason):
                    self.run_package(root)
                self.assertFalse((root / 'output').exists())

    def test_excluded_folder_does_not_allow_symlink_source(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            files = self.fixture(root)
            self.archive(root, files)
            target = root / 'web/preview/src/link.js'
            target.symlink_to(root / 'web/index.html')
            with self.assertRaisesRegex(ValueError, 'Symlink'):
                self.run_package(root)
            self.assertFalse((root / 'output').exists())


if __name__ == '__main__':
    unittest.main()

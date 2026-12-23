"""Offline rejection tests. Real JNI inference is in run-scnet.sh."""
import hashlib
import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch
import zipfile

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'tools'))
import scnet_native as sc


class NativePins(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)

    def test_reject_missing_extra_or_malformed_binary_pins(self):
        values = sc.pins()
        self.assertEqual(set(values), {'arm64-v8a', 'armeabi-v7a', 'x86', 'x86_64'})
        review, ort = sc.config()
        for invalid in ({}, {**values, 'extra': 'f' * 64}, {**values, 'x86': 'z' * 64}):
            with self.subTest(invalid=invalid), patch.object(sc, 'config',
                    return_value=({**review, 'sha256': invalid}, ort)), self.assertRaises(ValueError):
                sc.pins()

    def test_reject_changed_runtime_before_build(self):
        folder = self.root / 'arm64-v8a'
        folder.mkdir()
        (folder / 'libonnxruntime.so').write_bytes(b'bad')
        with patch.object(sc, 'toolchain') as ndk, self.assertRaisesRegex(ValueError, 'link dependency'):
            sc.stage(self.root)
        ndk.assert_not_called()
        self.assertEqual(list(self.root.rglob(sc.LIBRARY)), [])

    def test_unreviewed_output_never_replaces_existing_libraries(self):
        for abi in sc.ABIS:
            (self.root / abi).mkdir()
            (self.root / abi / sc.LIBRARY).write_bytes(b'existing')

        def fake_compile(command, **_):
            command[-1].write_bytes(b'unreviewed')

        with (patch.object(sc.runtime, 'matches', return_value=True),
              patch.object(sc, 'toolchain', return_value=self.root),
              patch.object(sc, 'headers'),
              patch.object(sc.subprocess, 'run', side_effect=fake_compile),
              patch.object(sc.apk_archive, 'verify_elf_page_alignment') as alignment,
              self.assertRaisesRegex(ValueError, 'reviewed C')):
            sc.stage(self.root)
        self.assertEqual(alignment.call_count, len(sc.ABIS))
        self.assertEqual({p.name for p in self.root.iterdir()}, set(sc.ABIS))
        for abi in sc.ABIS:
            self.assertEqual((self.root / abi / sc.LIBRARY).read_bytes(), b'existing')

    def test_check_archive_then_each_header(self):
        # Changing the archive pin alone must not authorize any new header bytes.
        review, ort = sc.config()
        aar = self.root / ort['android']['name']
        expected = {key: hashlib.sha256(key.encode()).hexdigest() for key in sc.HEADERS}
        with zipfile.ZipFile(aar, 'w') as archive:
            for key in sc.HEADERS:
                archive.writestr('headers/' + key, key)
            archive.writestr('headers/unreviewed.h', 'other')
        with patch.object(sc.runtime, 'DEST', self.root):
            with self.assertRaisesRegex(ValueError, 'AAR'):
                sc.headers(self.root / 'invalid')
            sha = sc.runtime.digest(aar)
            ort['android'].update(bytes=aar.stat().st_size, sha256=sha)
            review.update(aar_sha256=sha)
            with patch.object(sc, 'config', return_value=(review, ort)):
                with self.assertRaisesRegex(ValueError, 'header'):
                    sc.headers(self.root / 'altered')
                review['headers'] = expected
                destination = self.root / 'verified'
                sc.headers(destination)
                self.assertEqual({item.name: sc.runtime.digest(item) for item in destination.iterdir()}, expected)

    def test_review_and_runtime_must_agree(self):
        review, _ = sc.config()
        path = self.root / 'review.json'
        for field, value in [('ndk', 'other'), ('onnxruntime', '1.0'), ('aar_sha256', 'f' * 64),
                             ('headers', {'../invalid': '0' * 64})]:
            path.write_text(json.dumps({**review, field: value}))
            with self.subTest(field=field), patch.object(sc, 'MANIFEST', path), self.assertRaises(ValueError):
                sc.pins()

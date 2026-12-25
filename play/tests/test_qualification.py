"""Unified Android candidate policy checks, without any model downloads."""
import hashlib
import json
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch
from xml.etree import ElementTree as ET
import zipfile

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'tools'))
import play_bundle as bundle
import play_qualification as gate


class Qualification(unittest.TestCase):
    def test_packaging_boundaries(self):
        gate.check_sizes(100 << 20, 24 << 20, (1 << 20) - 1)
        for bad in ((104857601, 1, 0), (10, 25165825, 0), (10, 1, 1048576),
                    (True, 1, 1), (0, 1, 1), (20, 1, -1)):
            with self.assertRaises(ValueError):
                gate.check_sizes(*bad)

    def test_provisional_limits_and_missing_samples_hold(self):
        for mode in ('quick', 'advanced'):
            gaps = gate.android_gaps(mode, [])
            self.assertEqual(len(gaps), 7)
            self.assertIn('not frozen', gaps[-1])
        with self.assertRaises(ValueError):
            gate.android_gaps('quick', [dict(seconds=60, start='cold', launch_ms=float('nan'))])

    def test_warm_sessions_are_consecutive_and_samples_are_distinct(self):
        def job(i, session, start):
            fields = {k: 1 for k in gate.RULES['android']['metrics']}
            return dict(fields, run_id=str(i), process_session=session, seconds=60, start=start)
        first = [job(0,'a','cold'), job(1,'a','warm'), job(2,'a','warm')]
        next_jobs = [job(3,'b','cold'), job(4,'c','cold')] + [job(i,'c','warm') for i in range(5,10)]
        split = gate.android_gaps('quick', first + next_jobs[:-2])
        self.assertIn('60s warm needs 5 complete runs', split)
        self.assertFalse(any(s.startswith('60s ') for s in gate.android_gaps('quick', first + next_jobs)))
        for row in (first[1], job(3,'a','cold'), job(3,'b','warm'),
                    dict(job(3,'a','warm'), analysis_ms=0), dict(job(3,'a','warm'), preview_frames=1.2),
                    dict(job(3,'a','warm'), app_peak_rss_kib=0), dict(job(3,'a','warm'), seconds=180)):
            with self.assertRaises(ValueError):
                gate.android_gaps('quick', first + [row])

    def test_unified_service_kept_private_and_intact(self):
        n = bundle.NS
        root = bundle.checked_manifest(True, True).getroot()
        root.set('package', bundle.PACKAGE)
        v = bundle.version()
        root.set(n+'versionCode', str(v['code']))
        root.set(n+'versionName', v['name'])
        root.append(ET.parse(ROOT/'android/AndroidManifest.xml').find('uses-sdk'))
        services = root.findall('application/service')
        self.assertEqual({s.get(n+'name') for s in services}, {'.AnalysisService', '.MovieRenderService'})
        for s in services:
            s.set(n+'foregroundServiceType', '0x00002001')
            s.set(n+'name', bundle.PACKAGE + s.get(n+'name'))
        def verify():
            bundle.check_bundle_manifest(lambda _: ET.tostring(root), True, True)
        verify()
        for key, value in [('exported','true'), ('foregroundServiceType','0x00000001')]:
            with patch.dict(services[0].attrib, {n+key:value}), self.assertRaises(ValueError):
                verify()
        root.find('application').remove(services[0])
        with self.assertRaises(ValueError):
            verify()

    def test_providers_are_separate_from_quick_only_registry(self):
        files = bundle.checked_assets(True)
        assets = bundle.generated_assets(files, True, True, True)
        self.assertNotIn(b'scnet', assets[bundle.ASSET_MANIFEST])
        self.assertIn(b'SCNet-LICENSE.txt', assets['index.html'])
        self.assertIn(b'LightForgeQuickOnly=true', assets['version.js'])
        self.assertNotIn(b'Advanced=true', assets['version.js'])
        with TemporaryDirectory() as tmp:
            fake = Path(tmp)/'model'
            fake.write_bytes(b'bad')
            with patch.object(bundle.play_runtime, 'scnet', return_value=fake), self.assertRaises(ValueError):
                bundle.provider_files()

    def test_actual_payload_identity(self):
        with TemporaryDirectory() as tmp:
            path = Path(tmp)/'candidate.aab'
            with zipfile.ZipFile(path, 'w') as z:
                z.writestr('base/assets/analysis/ASSET_MANIFEST.json', b'{}')
                z.writestr('base/assets/providers/scnet.onnx', b'graph')
            with patch.object(gate, 'revision', return_value='a'*40):
                result = gate.identity(path, ROOT)
            self.assertEqual(result['analysis_manifest_sha256'], hashlib.sha256(b'{}').hexdigest())
            self.assertEqual(result['model_sha256'], {'base/assets/providers/scnet.onnx':
                                                       hashlib.sha256(b'graph').hexdigest()})

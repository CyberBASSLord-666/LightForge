"""Cross-release authority-boundary tests; synthetic fixtures are not measurements."""
import copy
import hashlib
import importlib.util
import json
from pathlib import Path
import shutil
import sys
import tempfile
from types import SimpleNamespace
import unittest
from unittest.mock import Mock, call, patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
SPEC = importlib.util.spec_from_file_location('release_replay_bridge', ROOT / 'tools/replay_inference_proof.py')
B = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(B)
if __package__:
    from . import test_host_inference_campaign as fixtures
else:
    import test_host_inference_campaign as fixtures


class ReplayReadTests(unittest.TestCase):
    def setUp(self):
        self.client = Mock()
        self.helper = B.trusted_helper(ROOT)
        self.unavailable = self.helper.GitHubUnavailable
        with patch.object(self.helper, 'GitHub', return_value=self.client):
            self.api = B._ReplayReads(self.helper)
        self.sleep = self.enterContext(patch.object(B.time, 'sleep'))
        self.stderr = self.enterContext(patch.object(B.sys, 'stderr'))

    def test_retry_only_the_failed_read_and_reacquire_artifact_by_id(self):
        self.client.get.side_effect = [self.unavailable(502), {'protected': True}]
        self.client.download.side_effect = [self.unavailable(503), self.unavailable(504), b'bytes']
        self.assertEqual(self.api.get('/branches/main'), {'protected': True})
        self.assertEqual(self.api.download(789), b'bytes')
        self.assertEqual(self.client.get.call_args_list, [call('/branches/main')] * 2)
        self.assertEqual(self.client.download.call_args_list, [call(789)] * 3)
        self.assertEqual(self.sleep.call_args_list, [call(1), call(1), call(2)])
        self.assertNotIn('/branches/main', str(self.stderr.write.call_args_list))

    def test_per_read_and_total_retry_limits_fail_closed(self):
        self.client.get.side_effect = self.unavailable(502)
        for count in (3, 3, 1):
            self.client.get.reset_mock()
            with self.assertRaisesRegex(self.unavailable, '502'):
                self.api.get('/branches/main')
            self.assertEqual(self.client.get.call_count, count)
        self.assertEqual(self.sleep.call_count, 4)

    def test_terminal_errors_never_retry(self):
        for error in (self.unavailable(401), self.unavailable(403), self.unavailable(404),
                      self.unavailable(410), self.unavailable(429), self.helper.Hold('digest mismatch'),
                      self.helper.TerminalFailure('failed original attempt')):
            self.client.download.reset_mock()
            self.client.download.side_effect = error
            with self.subTest(error=error), self.assertRaises(type(error)) as raised:
                self.api.download(789)
            self.assertIs(raised.exception, error)
            self.client.download.assert_called_once_with(789)
        self.sleep.assert_not_called()


class ReplayMigrationTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.addCleanup(self.temporary.cleanup)
        self.directory = Path(self.temporary.name)
        self.original = self.directory / 'original'
        self.current = self.directory / 'candidate'
        policy = json.loads((ROOT / B.OLD_POLICY).read_text())
        # Real frozen source bytes exercise bootstrap pinning; no original
        # classes, outputs or timings are manufactured by this unit fixture.
        for name in policy['executionClosurePaths']:
            path = self.original / name
            path.parent.mkdir(parents=True, exist_ok=True)
            if name == 'version.json':
                path.write_bytes(b'{"name":"2.4.2","code":20402}\n')
            elif name == B.EXPORTER:
                path.write_bytes(b'SYNTHETIC HISTORICAL EXPORTER - UNIT TEST ONLY\n')
            elif name == '.github/workflows/verify-v2.yml':
                path.write_bytes(b'SYNTHETIC ORIGINAL WORKFLOW - UNIT TEST ONLY\n')
            else:
                path.write_bytes((ROOT / name).read_bytes())
        head = patch.object(fixtures, 'HEAD', B.BASE_COMMIT)
        head.start()
        self.addCleanup(head.stop)
        self.api = fixtures.FakeGitHub(self.original)
        self.api.status, self.api.conclusion = 'completed', 'success'
        shutil.copytree(self.original, self.current)
        (self.current / 'version.json').write_text(json.dumps(B.TARGET))
        (self.current / '.github/workflows/verify-v2.yml').write_bytes(b'REVIEWED UNIT WORKFLOW; NOT A REAL RUN\n')
        registration = self.current / B.REGISTRATION
        registration.parent.mkdir(parents=True, exist_ok=True)
        registration.write_bytes(fixtures.C.canonical_bytes(self.api.registration))
        registration_pin = patch.object(B, 'REGISTRATION_SHA', B.sha(registration.read_bytes()))
        registration_pin.start()
        self.addCleanup(registration_pin.stop)
        (self.current / B.EXPORTER).write_bytes((ROOT / B.EXPORTER).read_bytes())
        old_manifest = self.original / B.MODEL_MANIFEST
        old_manifest.parent.mkdir(parents=True, exist_ok=True)
        document = dict(converterSHA256=self.api.registration['executionClosure'][B.EXPORTER],
                        files={name: {'bytes': 4, 'sha256': 'unit-only'} for name in B.GRAPH_FILES})
        old_manifest.write_text(json.dumps(document))
        manifest = self.current / B.MODEL_MANIFEST
        manifest.parent.mkdir(parents=True, exist_ok=True)
        document['converterSHA256'] = B.REVIEWED_EXPORT['converterSha256']
        manifest.write_text(json.dumps(document))
        self.enterContext(patch.dict(B.REVIEWED_EXPORT, manifestSha256=B.sha(manifest.read_bytes())))
        replay_policy = dict(schema='lightforge.inference-replay-policy.v2',
            baselineCampaignId=B.CAMPAIGN, baselineSourceCommit=B.BASE_COMMIT,
            baselinePolicySha256=B.OLD_POLICY_SHA, targetRelease=B.TARGET,
            permittedMetadataChanges=sorted(B.METADATA_PATHS), reviewedDeuxExport=B.REVIEWED_EXPORT,
            currentWorkflowSha256=B.sha((self.current / '.github/workflows/verify-v2.yml').read_bytes()), scope=B.SCOPE)
        (self.current / B.POLICY).write_text(json.dumps(replay_policy))
        for name in B.GRAPH_FILES:
            (manifest.parent / name).write_bytes(b'UNIT')
        audio = self.current / 'web/demo/glass-castle.wav'
        audio.parent.mkdir(parents=True, exist_ok=True)
        audio.write_bytes(b'UNIT AUDIO - NOT REAL EVIDENCE')
        self.identity = ('a' * 40, 'b' * 40)
        self.session = 'c' * 64

    def test_projection_preserves_original_metadata_and_rejects_any_other_closure_change(self):
        result = B.current_projection(self.current)
        self.assertEqual(len(result['unchangedExecutionSources']), 24)
        self.assertNotIn(B.EXPORTER, result['unchangedExecutionSources'])
        self.assertNotIn(B.EXPORTER, result['declaredMetadataChanges'])
        self.assertEqual(result['exporterRevision']['originalSha256'], B.sha((self.original / B.EXPORTER).read_bytes()))
        self.assertEqual(result['exporterRevision']['converterSha256'], B.sha((self.current / B.EXPORTER).read_bytes()))
        self.assertEqual(set(result['declaredMetadataChanges']), set(B.METADATA_PATHS))
        self.assertEqual(result['targetRelease'], B.TARGET)
        name = 'android/src/com/cyberbasslord/lightforge/NativeDeux.java'
        source = self.current / name
        source.write_bytes(source.read_bytes() + b'\nchanged numerical code')
        with self.assertRaisesRegex(ValueError, 'numerical/execution closure'):
            B.current_projection(self.current)

    def test_no_policy_can_whitelist_another_changed_execution_path(self):
        path = self.current / B.POLICY
        value = json.loads(path.read_text())
        value['permittedMetadataChanges'].append('tools/prepare_deux.py')
        path.write_text(json.dumps(value))
        with self.assertRaisesRegex(ValueError, 'Unreviewed'):
            B.current_projection(self.current)

    def test_exporter_and_manifest_cannot_be_changed_or_repinned_by_policy(self):
        for name, field in [(B.EXPORTER, 'converterSha256'), (B.MODEL_MANIFEST, 'manifestSha256')]:
            path = self.current / name
            policy = self.current / B.POLICY
            before = path.read_bytes()
            before_policy = policy.read_bytes()
            path.write_bytes(before + b'\n')
            with self.subTest(path=name), self.assertRaisesRegex(ValueError, 'Unreviewed Deux'):
                B.current_projection(self.current)
            repinned = json.loads(before_policy)
            repinned['reviewedDeuxExport'][field] = B.sha(path.read_bytes())
            policy.write_text(json.dumps(repinned))
            with self.assertRaisesRegex(ValueError, 'Unreviewed inference replay policy'):
                B.current_projection(self.current)
            path.write_bytes(before)
            policy.write_bytes(before_policy)

    def test_replay_uses_original_manifest_and_rejects_any_other_difference(self):
        manifest = self.original / B.MODEL_MANIFEST
        before = (self.current / B.MODEL_MANIFEST).read_bytes()
        with B.original_source(self.current, self.api, include_models=True) as (_, original):
            self.assertEqual((original / B.MODEL_MANIFEST).read_bytes(), manifest.read_bytes())
            self.assertNotEqual((original / B.MODEL_MANIFEST).read_bytes(), before)
        self.assertEqual((self.current / B.MODEL_MANIFEST).read_bytes(), before)
        data = json.loads(manifest.read_bytes())
        data['files']['front.onnx']['bytes'] += 1
        manifest.write_text(json.dumps(data))
        with self.assertRaisesRegex(ValueError, 'manifests differ'):
            with B.original_source(self.current, self.api, include_models=True):
                self.fail('Changed historical graph was allowed')

    def test_metadata_version_and_workflow_are_exact_not_ignored(self):
        version = self.current / 'version.json'
        version.write_text(json.dumps(dict(B.TARGET, code=B.TARGET['code'] + 1)))
        with self.assertRaisesRegex(ValueError, 'target release'):
            B.current_projection(self.current)
        version.write_text(json.dumps(B.TARGET))
        path = self.current / '.github/workflows/verify-v2.yml'
        path.write_bytes(path.read_bytes() + b'\nchanged')
        with self.assertRaisesRegex(ValueError, 'workflow differs'):
            B.current_projection(self.current)

    def test_bootstrap_helper_registration_and_policy_cannot_be_swapped(self):
        for name in (B.OLD_HELPER, B.OLD_POLICY, B.REGISTRATION):
            path = self.current / name
            original = path.read_bytes()
            path.write_bytes(original + b'\nchanged')
            with self.subTest(path=name), self.assertRaises(ValueError):
                B.current_projection(self.current)
            path.write_bytes(original)

    def test_source_snapshot_is_original_and_current_checkout_is_never_version_edited(self):
        before = {name: (self.current / name).read_bytes() for name in B.METADATA_PATHS}
        with B.original_source(self.current, self.api) as (_, original):
            self.assertEqual(original.parent, self.current.parent)
            self.assertEqual(json.loads((original / 'version.json').read_text())['name'], '2.4.2')
            for name, checksum in self.api.declaration['executionClosure'].items():
                self.assertEqual(B.sha((original / name).read_bytes()), checksum)
            self.assertTrue(all((self.current / name).read_bytes() == raw for name, raw in before.items()))
        self.assertFalse(original.exists())

    def _replay(self, *, mutate_classes=False, numerical_failure=False):
        real_load = B.load
        numerical = Mock(return_value=18.8, side_effect=ValueError('raw proof failed') if numerical_failure else None)
        def load(name, path):
            if name == 'frozen_inference_numerical_replay':
                return SimpleNamespace(verify_bounded=numerical)
            return real_load(name, path)
        classes = dict(self.api.receipt['compiledClassHashes'])
        if mutate_classes:
            classes['changed.class'] = 'e' * 64
        with patch.object(B, 'git_identity', return_value=self.identity), \
                patch.object(B, 'load', side_effect=load), \
                patch.object(B, 'rebuild_current_classes', return_value=classes) as compile_current:
            result = B.replay(self.current, api=self.api, output_dir=self.directory / 'proof',
                              evidence_session=self.session, rebuild_classes=True)
        return result, numerical, compile_current

    def test_sealing_calls_real_authority_then_numeric_replay_and_current_compile(self):
        result, numerical, compile_current = self._replay()
        numerical.assert_called_once()
        compile_current.assert_called_once()
        self.assertEqual(Path(compile_current.call_args.args[0]), self.current)
        self.assertNotEqual(Path(compile_current.call_args.args[0]), Path(compile_current.call_args.args[1]))
        self.assertEqual(result['admission']['candidate'], dict(sourceCommit=self.identity[0],
            sourceTreeSha=self.identity[1], evidenceSession=self.session))
        self.assertEqual(result['admission']['producer'], self.api.declaration['producer'])
        self.assertEqual(result['measurementSourceRelease'], '2.4.2')
        self.assertEqual(result['measurementSourceCommit'], B.BASE_COMMIT)
        self.assertFalse(result['newMeasurementPerformed'])
        self.assertEqual(result['medianWallReductionPercent'], 18.8)
        self.assertIn(('download', 456), self.api.calls)
        self.assertIn(('download', 789), self.api.calls)

    def test_default_client_retries_gateway_failure_but_rejects_corrupt_proof(self):
        helper = B.trusted_helper(self.current)
        download = self.api.download
        def read_artifact(artifact_id):
            if artifact_id != 789:
                return download(artifact_id)
            if not failed:
                failed.append(artifact_id)
                raise helper.GitHubUnavailable(502)
            return b'corrupt'
        failed = []
        with patch.object(helper, 'GitHub', return_value=self.api), \
                patch.object(self.api, 'download', side_effect=read_artifact), \
                patch.object(B, 'git_identity', return_value=self.identity), \
                patch.object(B.time, 'sleep') as sleep, patch.object(B.sys, 'stderr'), \
                self.assertRaisesRegex(ValueError, 'Downloaded artifact size mismatch'):
            B.replay(self.current, output_dir=self.directory / 'proof')
        sleep.assert_called_once_with(1)

    def test_false_pass_or_wrong_current_classes_cannot_seal(self):
        with self.assertRaisesRegex(ValueError, 'Current admitted classes'):
            self._replay(mutate_classes=True)
        shutil.rmtree(self.directory / 'proof')
        with self.assertRaisesRegex(ValueError, 'raw proof failed'):
            self._replay(numerical_failure=True)

    def test_missing_expired_or_failed_original_proof_has_no_fallback(self):
        for state in ('missing', 'failed', 'unprotected'):
            self.api.missing_artifacts = {789} if state == 'missing' else set()
            self.api.conclusion = 'failure' if state == 'failed' else 'success'
            self.api.protected = state != 'unprotected'
            with self.subTest(state=state), self.assertRaises(ValueError):
                self._replay()

    def test_corrupted_original_remote_source_is_not_accepted_from_local_hashes(self):
        self.api.source_corruption.add('tools/prepare_deux.py')
        with self.assertRaisesRegex(ValueError, 'committed source'):
            self._replay()

    def test_publisher_candidate_and_session_binding_are_mandatory(self):
        result, _, _ = self._replay()
        admission = copy.deepcopy(result['admission'])
        admission['candidate']['evidenceSession'] = 'd' * 64
        with self.assertRaisesRegex(ValueError, 'evidenceSession'):
            B.verify_release_admission(self.current, admission,
                dict(head_sha=self.identity[0], tree_sha=self.identity[1], evidence_session=self.session),
                api=self.api, output_dir=self.directory / 'publisher-proof')

    def test_actual_current_class_rebuild_not_the_copied_historical_sources(self):
        receipt = dict(self.api.receipt, runtimeBindings=self.api.declaration['runtimeBindings'])
        fake = SimpleNamespace(ROOT=None, BOUNDED_CHILD_ENV={'PATH': '/usr/bin:/bin'},
            bounded_toolchain=Mock(return_value=('JAVA', ['DEPS'])),
            bounded_runtime_bindings=Mock(return_value=receipt['runtimeBindings']),
            compile_production=Mock(return_value='CLASSES'),
            portable_class_hashes=Mock(return_value=receipt['compiledClassHashes']))
        with patch.object(B, 'load', return_value=fake):
            actual = B.rebuild_current_classes(self.current, self.original, receipt)
        self.assertEqual(fake.ROOT, self.current)
        expected = {name: value for name, value in receipt['sourceBindings'].items() if name.endswith('.java')}
        self.assertEqual(fake.compile_production.call_args.args[3], expected)
        self.assertEqual(actual, receipt['compiledClassHashes'])
        fake.portable_class_hashes.return_value = {'wrong.class': 'f' * 64}
        with patch.object(B, 'load', return_value=fake), self.assertRaisesRegex(ValueError, 'CURRENT compiled'):
            B.rebuild_current_classes(self.current, self.original, receipt)


if __name__ == '__main__':
    unittest.main()

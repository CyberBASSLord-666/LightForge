import copy
import argparse
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch
import zipfile

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'tools'))
import publish_github_release as publication
import package_release as signing
import android_evidence_manifest as android_evidence


class PublicationTest(unittest.TestCase):
    def setUp(self):
        tag_guard = patch.object(publication, 'require_release_tag')
        tag_guard.start()
        self.addCleanup(tag_guard.stop)
        self.expected = {'app.apk': {'bytes': 50, 'sha256': 'a' * 64}, 'release-verification.json': {'bytes': 20, 'sha256': 'b' * 64}}
        self.release = {'id': 23, 'tag_name': 'v2.1.0', 'draft': True, 'assets': [
            {'name': name, 'size': info['bytes'], 'digest': 'sha256:' + info['sha256'], 'state': 'uploaded'}
            for name, info in self.expected.items()]}

    def test_certificate_and_update_compatibility_cross_the_fresh_install_boundary(self):
        legacy = '7187d6aa935d5b7d2d656cb87913af95fe1ca3a4b1653036d1d8d890e2016c6b'
        current = 'd2c8a645083928fc4e54611af51a28bba10296192cf4109b970f6720986c87ca'
        self.assertEqual(publication.SIGNING_SHA256, current)
        for name, code, expected, compatible in (
            ('2.4.3', 20403, legacy, True),
            ('2.4.4', 20404, current, False),
            ('2.4.5', 20405, current, True),
            ('2.4.6', 20406, current, True),
            ('2.4.7', 20407, current, True),
        ):
            with self.subTest(release=name):
                version = {'name': name, 'code': code}
                signature = 'Number of signers: 1\nSigner #1 certificate SHA-256 digest: ' + expected + '\n'
                self.assertEqual(signing.build_signing(version, signature), (expected, compatible))
                receipt = dict(version_name=name, version_code=code,
                               signing_certificate_sha256=expected, update_compatible=compatible)
                self.assertEqual(signing.verify_signing_receipt(receipt, version), expected)
                for value in (not compatible, None, int(compatible)):
                    with self.assertRaisesRegex(ValueError, 'compatibility'):
                        signing.verify_signing_receipt(dict(receipt, update_compatible=value), version)
                other = legacy if expected == current else current
                with self.assertRaisesRegex(ValueError, 'pinned sole signer'):
                    signing.build_signing(version, signature.replace(expected, other), allow_development=True)
                with self.assertRaisesRegex(ValueError, 'signing certificate'):
                    signing.verify_signing_receipt(dict(receipt, signing_certificate_sha256=other), version)
        for name, code in (('2.4.3', 20404), ('2.4.4', 20403), ('2.4.4', 20405), ('2.4.5', 20404), ('2.4.6', 20404),
                           ('2.4.7', 20404)):
            with self.subTest(name=name, code=code), self.assertRaisesRegex(ValueError, 'disagree'):
                signing.release_signing({'name': name, 'code': code})

    def test_ci_signers_never_qualify_for_publication_and_release_keys_stay_out_of_instrumentation(self):
        ephemeral = 'a' * 64
        for digest in (signing.SIGNING_SHA256, signing.LEGACY_SIGNING_SHA256, ephemeral):
            listing = 'SHA256: ' + bytes.fromhex(digest).hex(':').upper()
            self.assertIs(signing.contains_release_signer(listing), digest != ephemeral)
        for version in ({'name': '2.4.4', 'code': 20404}, {'name': '2.4.5', 'code': 20405},
                        {'name': '2.4.6', 'code': 20406}, {'name': '2.4.7', 'code': 20407}):
            signature = 'Signer #1 certificate SHA-256 digest: ' + ephemeral
            self.assertEqual(signing.build_signing(version, signature, allow_development=True), (ephemeral, False))
            valid = signature.replace(ephemeral, signing.SIGNING_SHA256)
            for invalid in (signature, signature.replace(ephemeral, signing.LEGACY_SIGNING_SHA256),
                            valid + '\n' + signature.replace('#1', '#2'), 'Number of signers: 2\n' + valid,
                            valid + '\n' + valid, valid + 'invalid', ''):
                with self.subTest(version=version, invalid=invalid), \
                        patch.object(publication, 'run', return_value=invalid) as run, \
                        self.assertRaisesRegex(ValueError, 'signer'):
                    publication.verify_apk(Path('fixture.apk'), version)
                run.assert_called_once()

    def test_apk_source_only_exclusions_keep_runtime_manifest_hashes_mandatory(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            web = root / 'web'
            files = {
                'index.html': b'app', 'preview/vehicle-preview.js': b'compiled preview',
                'preview/vendor/THREE-LICENSE.txt': b'required notice',
                'preview/src/vehicle-preview.js': b'build source',
                'analysis/models/beatnet-v1.onnx': b'historical research graph',
                'analysis/models/BeatNet-LICENSE.txt': b'retained notice',
                'analysis/worker.js': b'current runtime',
                'analysis/models/beat-this-large.onnx': b'current rhythm graph',
            }
            for name, data in files.items():
                path = web / name
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_bytes(data)
            manifest = {name.removeprefix('analysis/'): {
                'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest()}
                for name, data in files.items() if name.startswith('analysis/')}
            (web / 'analysis/ASSET_MANIFEST.json').write_text(json.dumps(manifest))
            bundled = {name for name in files if name not in {
                'preview/src/vehicle-preview.js', 'analysis/models/beatnet-v1.onnx'}}
            bundled.add('analysis/ASSET_MANIFEST.json')
            apk = root / 'fixture.apk'

            def package(extra=(), altered=None, missing=()):
                with zipfile.ZipFile(apk, 'w') as archive:
                    for name in (bundled | set(extra)) - set(missing):
                        data = (web / name).read_bytes()
                        archive.writestr('assets/' + name, altered.get(name, data) if altered else data)

            version = {'name': '2.4.2', 'code': 20402}
            tools = [
                'Signer #1 certificate SHA-256 digest: ' + signing.LEGACY_SIGNING_SHA256,
                '',
                "package: name='com.cyberbasslord.lightforge' versionName='2.4.2' "
                "versionCode='20402' minSdkVersion:'26' targetSdkVersion:'35'",
            ]
            def verify():
                with patch.object(publication, 'ROOT', root), \
                        patch.object(publication, 'run', side_effect=tools), \
                        patch.object(publication, 'verify_native_libraries'):
                    publication.verify_apk(apk, version)

            package()
            verify()
            # The first SDK 36 build is the full 2.4.7 APK. An archive must
            # still target the exact platform expected for that release.
            old_version, old_tools = version, tools
            for name, code, expected in [('2.4.6', 20406, 35), ('2.4.7', 20407, 36)]:
                version = {'name': name, 'code': code}
                for target in (35, 36):
                    tools = [
                        'Signer #1 certificate SHA-256 digest: ' + signing.SIGNING_SHA256,
                        '',
                        f"package: name='com.cyberbasslord.lightforge' versionName='{name}' "
                        f"versionCode='{code}' minSdkVersion:'26' targetSdkVersion:'{target}'",
                    ]
                    with self.subTest(release=name, target=target):
                        if target == expected:
                            verify()
                        else:
                            with self.assertRaisesRegex(ValueError, 'Manifest mismatch: targetSdkVersion'):
                                verify()
            version, tools = old_version, old_tools
            for unexpected in ('preview/src/vehicle-preview.js', 'analysis/models/beatnet-v1.onnx'):
                package(extra=[unexpected])
                with self.subTest(unexpected=unexpected), self.assertRaisesRegex(ValueError, 'APK asset inventory differs'):
                    verify()
            package(altered={'analysis/worker.js': b'stale runtime'})
            with self.assertRaisesRegex(ValueError, 'Stale APK asset: assets/analysis/worker.js'):
                verify()
            # Even if source and APK both change, the pinned runtime identity wins.
            (web / 'analysis/worker.js').write_bytes(b'changed source and package')
            package()
            with self.assertRaisesRegex(ValueError, 'Stale APK asset: assets/analysis/worker.js'):
                verify()
            (web / 'analysis/worker.js').write_bytes(files['analysis/worker.js'])
            missing = 'analysis/models/beat-this-large.onnx'
            (web / missing).unlink()
            package(missing=[missing])
            with self.assertRaisesRegex(ValueError, 'APK asset inventory differs'):
                verify()

    def test_draft_lookup_does_not_require_a_published_tag(self):
        with patch.object(publication, 'api', return_value=[self.release]) as api:
            self.assertEqual(publication.lookup_release('owner/repo', 'v2.1.0')['id'], 23)
            api.assert_called_once_with('repos/owner/repo/releases?per_page=100')
        with patch.object(publication, 'api', return_value=self.release) as api:
            publication.lookup_release('owner/repo', 'v2.1.0', 23)
            api.assert_called_once_with('repos/owner/repo/releases/23')

    def test_creation_uses_returned_id_without_listing_drafts(self):
        target = 'a' * 40
        created = dict(self.release, assets=[], target_commitish=target)
        notes = 'Signed update\n\nExact notes with `code` and $literal text.\n'
        with patch.object(publication, 'run', return_value=json.dumps(created)) as run, \
                patch.object(publication, 'lookup_release') as lookup, \
                patch.object(publication, 'api') as api:
            self.assertEqual(publication.create_draft('owner/repo', 'v2.1.0', target, notes), created)
            run.assert_called_once()
            self.assertEqual(run.call_args.args,
                             ('gh', 'api', '--method', 'POST', 'repos/owner/repo/releases', '--input', '-'))
            self.assertEqual(json.loads(run.call_args.kwargs['input']), {
                'tag_name': 'v2.1.0', 'target_commitish': target,
                'name': 'LightForge 2.1.0', 'body': notes, 'draft': True, 'prerelease': False})
            lookup.assert_not_called()
            api.assert_not_called()

    def test_creation_rejects_invalid_or_mismatched_identity(self):
        target = 'a' * 40
        created = dict(self.release, assets=[], target_commitish=target)
        responses = [None, [], {k: v for k, v in created.items() if k != 'id'}]
        for field, value in [('id', 0), ('id', -1), ('id', True), ('id', '23'),
                             ('tag_name', 'untagged-123abc'), ('target_commitish', 'b' * 40),
                             ('draft', False), ('draft', 'true'), ('assets', [{'name': 'unexpected.apk'}])]:
            responses.append(dict(created, **{field: value}))
        for response in responses:
            with self.subTest(response=response), \
                    patch.object(publication, 'run', return_value=json.dumps(response)) as run, \
                    patch.object(publication, 'lookup_release') as lookup:
                with self.assertRaises(ValueError):
                    publication.create_draft('owner/repo', 'v2.1.0', target, 'Notes')
                run.assert_called_once()
                lookup.assert_not_called()

    def test_creation_request_failure_does_not_repeat_mutation_or_lookup(self):
        failure = subprocess.CalledProcessError(1, ['gh', 'api'])
        with patch.object(publication, 'run', side_effect=failure) as run, \
                patch.object(publication, 'lookup_release') as lookup:
            with self.assertRaises(subprocess.CalledProcessError):
                publication.create_draft('owner/repo', 'v2.1.0', 'a' * 40, 'Notes')
            run.assert_called_once()
            lookup.assert_not_called()

    def test_resumption_skips_exact_assets_and_only_replaces_draft_metadata(self):
        self.assertEqual(publication.asset_plan(self.release, self.expected), [])
        self.release['assets'][1]['digest'] = 'sha256:' + 'c' * 64
        with self.assertRaises(ValueError):publication.asset_plan(self.release, self.expected)
        self.assertEqual(publication.asset_plan(self.release, self.expected, True), [('release-verification.json', True)])

    def test_metadata_and_publication_preserve_explicit_tag_identity(self):
        for publish in [False, True]:
            updated = dict(self.release, draft=not publish)
            with patch.object(publication, 'run', return_value=json.dumps(updated)) as run:
                publication.update_metadata('owner/repo', self.release, 'v2.1.0', 'a' * 40, 'Notes', publish)
                payload = json.loads(run.call_args.kwargs['input'])
                self.assertEqual(payload['tag_name'], 'v2.1.0')
                self.assertEqual(payload['target_commitish'], 'a' * 40)
                self.assertEqual(payload['draft'], not publish)
                self.assertEqual(payload.get('make_latest'), 'true' if publish else None)
        untagged = dict(self.release, tag_name='untagged-123abc')
        with patch.object(publication, 'run', return_value=json.dumps(self.release)):
            publication.update_metadata('owner/repo', untagged, 'v2.1.0', 'a' * 40, 'Notes')

    def test_metadata_rejects_published_releases_and_identity_changes(self):
        with self.assertRaises(ValueError):
            publication.update_metadata('owner/repo', dict(self.release, draft=False), 'v2.1.0', 'a' * 40, 'Notes')
        for field, value in [('id', 24), ('tag_name', 'untagged-123abc'), ('draft', False)]:
            with patch.object(publication, 'run', return_value=json.dumps(dict(self.release, **{field: value}))):
                with self.assertRaises(ValueError):
                    publication.update_metadata('owner/repo', self.release, 'v2.1.0', 'a' * 40, 'Notes')

    def test_never_replaces_an_apk_or_modifies_a_published_release(self):
        changed = copy.deepcopy(self.release)
        changed['assets'][0]['size'] += 1
        with self.assertRaises(ValueError):publication.asset_plan(changed, self.expected, True)
        self.release['draft'] = False
        with self.assertRaises(ValueError):publication.asset_plan(self.release, self.expected, True)

    def test_publication_requires_all_uploaded_digests_and_no_unreviewed_assets(self):
        publication.verify_uploaded(self.release, self.expected)
        for change in ['digest', 'missing', 'extra', 'state']:
            bad = copy.deepcopy(self.release)
            if change == 'digest':bad['assets'][0]['digest'] = None
            elif change == 'missing':bad['assets'].pop()
            elif change == 'extra':bad['assets'].append({'name': 'unreviewed.txt'})
            else:bad['assets'][0]['state'] = 'new'
            with self.assertRaises(ValueError):publication.verify_uploaded(bad, self.expected)

    def test_post_ci_delta_cannot_change_classes_or_resources_but_may_replace_signatures(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            candidate, signed = root / 'candidate.apk', root / 'signed.apk'

            def write(path, dex, signature, extra=None):
                payload = {
                    'AndroidManifest.xml': b'<manifest/>',
                    'classes.dex': dex,
                    'lib/arm64-v8a/runtime.so': b'native',
                    'assets/web/app.js': b'web',
                    'resources.arsc': b'resources',
                    'META-INF/MANIFEST.MF': b'manifest',
                    'META-INF/CERT.SF': signature,
                    'META-INF/CERT.RSA': signature + b'-cert',
                }
                if extra is not None:
                    payload.update(extra)
                with zipfile.ZipFile(path, 'w') as archive:
                    for name, value in payload.items():
                        archive.writestr(name, value)

            write(candidate, b'candidate-code', b'ci')
            write(signed, b'candidate-code', b'production')
            publication.verify_candidate_payload_equivalence(candidate, signed)
            write(signed, b'changed-code', b'production')
            with self.assertRaisesRegex(ValueError, 'Post-CI APK delta changed'):
                publication.verify_candidate_payload_equivalence(candidate, signed)
            write(signed, b'candidate-code', b'production', {'res/raw/new.bin': b'changed'})
            with self.assertRaisesRegex(ValueError, 'Post-CI APK delta changed'):
                publication.verify_candidate_payload_equivalence(candidate, signed)

    def test_android_publisher_uses_only_the_sealed_run_artifact(self):
        """A stale checkout receipt cannot replace a partial/current artifact."""
        head, tree, candidate_session, android_session = 'a' * 40, 'b' * 40, 'c' * 64, 'd' * 64
        version, ci = {'name': '2.2.4', 'code': 20204}, {'id': 55, 'run_attempt': 3}
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            (root / 'version.json').write_text('{}')
            source_hashes = root / 'source-hashes.json'
            source_hashes.write_text(json.dumps({'version.json': hashlib.sha256((root / 'version.json').read_bytes()).hexdigest()}))
            dist = root / 'dist'
            dist.mkdir()
            apk = dist / 'LightForge-2.2.4.apk'
            apk.write_bytes(b'candidate')
            for name, payload in [('background-tests.apk', b'background'), ('diagnostics-tests.apk', b'diagnostics')]:
                (dist / name).write_bytes(payload)
            metadata = {'bytes': apk.stat().st_size, 'sha256': hashlib.sha256(apk.read_bytes()).hexdigest()}
            (dist / (apk.name + '.json')).write_text(json.dumps(metadata))
            (dist / (apk.name + '.sha256')).write_text(metadata['sha256'] + '  ' + apk.name + '\n')
            candidate = root / 'candidate'
            android_evidence.create_candidate(argparse.Namespace(
                input_dir=dist, output_dir=candidate, release=version['name'], run_id=55, run_attempt=3,
                head_sha=head, tree_sha=tree, evidence_session=candidate_session, source_hashes=source_hashes,
            ))
            binding = android_evidence.candidate_binding(candidate, version['name'], artifact_id=777,
                artifact_digest='e' * 64, head_sha=head, run_id=55, run_attempt=3,
                evidence_session=candidate_session)
            receipts = root / 'receipts'
            receipts.mkdir()
            for name in android_evidence.RECEIPTS:
                (receipts / name).write_text(json.dumps({
                    'release': version['name'], 'passed': True, 'errors': [],
                    'source_hashes': {'version.json': hashlib.sha256((root / 'version.json').read_bytes()).hexdigest()},
                    'ci': {'run_id': 55, 'run_attempt': 3, 'head_sha': head, 'evidence_session': android_session},
                    'candidate': binding,
                }))
            accepted = root / 'accepted'
            android_evidence.write_evidence(argparse.Namespace(
                output_dir=accepted, background_receipt=receipts / 'android-background-verification.json',
                diagnostics_receipt=receipts / 'android-diagnostics-verification.json', candidate_dir=candidate,
                candidate_artifact_id=777, candidate_artifact_digest='e' * 64,
                candidate_run_id=55, candidate_run_attempt=3, candidate_evidence_session=candidate_session,
                candidate_identity_sha256=binding['identity_sha256'], release=version['name'], run_id=55,
                run_attempt=3, head_sha=head, evidence_session=android_session,
            ))
            stale = root / 'qa/release-2.2.4/android-background-verification.json'
            stale.parent.mkdir(parents=True)
            stale.write_text('{"passed":true}')
            android_name = 'lightforge-2.2.4-android-evidence-55-3'
            def record(identifier, name, digest):
                return {'id': identifier, 'name': name, 'expired': False, 'size_in_bytes': 1,
                        'digest': 'sha256:' + digest,
                        'workflow_run': {'id': 55, 'head_sha': head, 'head_branch': 'main'}}
            records = {888: record(888, android_name, 'f' * 64),
                       777: record(777, 'lightforge-2.2.4-ci-candidate', 'e' * 64)}
            def fake_api(path):
                if '/actions/runs/55/artifacts?' in path:
                    return {'artifacts': [records[888]]}
                if path.endswith('/actions/artifacts/888'):
                    return records[888]
                if path.endswith('/actions/artifacts/777'):
                    return records[777]
                self.fail('unexpected API path ' + path)
            def fake_download(repo, artifact, destination, expected):
                shutil.copytree(accepted if artifact['id'] == 888 else candidate, destination)
                return Path(destination)
            with patch.object(publication, 'ROOT', root), \
                    patch.object(publication, 'api', side_effect=fake_api), \
                    patch.object(publication, '_download_exact_artifact', side_effect=fake_download):
                result = publication.verify_android_release_evidence('owner/repo', ci, version, head, tree)
                self.assertEqual(result['candidate_artifact_id'], 777)
                shutil.rmtree(root / 'build')
                with self.assertRaisesRegex(ValueError, 'tree differs'):
                    publication.verify_android_release_evidence('owner/repo', ci, version, head, '9' * 40)
                shutil.rmtree(root / 'build')
                # The manifest's full source map, not the carried receipt, is
                # revalidated against the publisher checkout.
                (root / 'version.json').write_text('{"tampered":true}')
                with self.assertRaisesRegex(ValueError, 'Candidate source hash differs'):
                    publication.verify_android_release_evidence('owner/repo', ci, version, head, tree)
                (root / 'version.json').write_text('{}')
                shutil.rmtree(root / 'build')
                (accepted / 'receipts/android-diagnostics-verification.json').unlink()
                with self.assertRaisesRegex(ValueError, 'unexpected or missing'):
                    publication.verify_android_release_evidence('owner/repo', ci, version, head, tree)

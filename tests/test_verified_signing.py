"""Exercise the private signing boundary with small, unsigned, offline fixtures."""
from contextlib import chdir
import hashlib
import io
import json
import os
from pathlib import Path
import re
import sys
import tempfile
import unittest
from unittest.mock import patch
import warnings
import zipfile

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
import verified_signing as signing


REPO = 'CyberBASSLord-666/LightForge'
VERIFY = '.github/workflows/verify-v2.yml'
SHA = 'a' * 40
TREE = 'b' * 40
VERSION = {'name': '2.4.7', 'code': 20407}
APK = 'LightForge-' + VERSION['name'] + '.apk'


def digest(data):
    return hashlib.sha256(data).hexdigest()


def zipped(entries):
    out = io.BytesIO()
    with zipfile.ZipFile(out, 'w', compression=zipfile.ZIP_DEFLATED) as archive:
        for name, data in entries:
            archive.writestr(name, data)
    return out.getvalue()


class VerifiedSigningTest(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name)
        self.archive = self.root / 'artifact.zip'
        self.apk = zipped([('classes.dex', b'code'), ('AndroidManifest.xml', b'manifest')])
        self.identity = {
            'source_commit': SHA, 'tree_sha': TREE, 'run_id': 123, 'run_attempt': 2,
            'apk_bytes': len(self.apk), 'apk_sha256': digest(self.apk),
        }

        self.run_record = {
            'id': 123, 'run_attempt': 2, 'head_sha': SHA, 'head_branch': 'main',
            'head_repository': {'full_name': REPO}, 'path': VERIFY, 'event': 'push',
            'status': 'completed', 'conclusion': 'success',
        }

    def test_only_successful_main_push_from_expected_source_and_workflow(self):
        run = self.run_record
        signing.check_run(run, 123, SHA, VERIFY)
        for field, value in {
            'id': 124, 'head_sha': 'c' * 40, 'head_branch': 'other',
            'head_repository': {'full_name': 'fork/LightForge'}, 'event': 'pull_request',
            'path': '.github/workflows/other.yml', 'status': 'in_progress', 'conclusion': 'failure',
        }.items():
            with self.subTest(field=field), self.assertRaises(ValueError):
                signing.check_run({**run, field: value}, 123, SHA, VERIFY)

    def test_review_rejects_stale_head_or_version_before_download(self):
        head = 'f' * 40
        prep = {**self.run_record, 'id': 456, 'head_sha': head,
                'path': '.github/workflows/prepare-release.yml'}
        responses = {
            'git/ref/heads/main': {'object': {'sha': head}},
            'actions/runs/456': prep,
            f'contents/{signing.REQUEST}?ref={head}': {'run_id': 123, 'source_commit': SHA},
            'actions/runs/123': self.run_record,
        }
        with patch.object(signing, 'api', side_effect=lambda path, **kwargs: responses[path]):
            with self.assertRaisesRegex(ValueError, 'Main moved'):
                signing.review(SHA, 456)
            for stale in (dict(VERSION, name='2.4.4'), dict(VERSION, code=20404)):
                responses[f'contents/version.json?ref={SHA}'] = stale
                with self.subTest(version=stale), self.assertRaisesRegex(ValueError, 'Wrong release'):
                    signing.review(head, 456)

    def test_replacement_preparation_must_still_be_the_only_change(self):
        head = 'f' * 40
        comparison = {'status': 'ahead', 'merge_base_commit': {'sha': SHA}}
        responses = {
            'git/ref/heads/main': {'object': {'sha': head}},
            'actions/runs/456': dict(self.run_record, id=456, head_sha=head,
                                    path='.github/workflows/prepare-release.yml'),
            f'contents/{signing.REQUEST}?ref={head}': {'run_id': 123, 'source_commit': SHA},
            'actions/runs/123': self.run_record,
            f'contents/version.json?ref={SHA}': VERSION,
            f'compare/{SHA}...{head}': comparison,
            f'git/commits/{SHA}': {'tree': {'sha': TREE}},
        }
        request = dict(filename=signing.REQUEST, status='modified')
        other = dict(filename='tools/verified_signing.py', status='modified')
        with patch.object(signing, 'api', side_effect=lambda path, **kwargs: responses[path]), \
                patch.object(signing, 'artifact', side_effect=RuntimeError('index requested')):
            for status in ('added', 'modified'):
                comparison['files'] = [dict(request, status=status)]
                with self.assertRaisesRegex(RuntimeError, 'index requested'):
                    signing.review(head, 456)
            for changes in ([], [other], [request, other], [dict(request, status='renamed')],
                            [dict(request, status='removed')]):
                comparison['files'] = changes
                with self.assertRaisesRegex(ValueError, 'Only the preparation request'):
                    signing.review(head, 456)

    def candidate_files(self, release=VERSION['name']):
        manifest = {
            'schema_version': 1, 'kind': 'lightforge-ci-candidate', 'release': release,
            'source': {'commit': SHA, 'tree_sha': TREE},
            'pipeline': {'run_id': 123, 'run_attempt': 2, 'evidence_session': 'd' * 64},
            'files': {APK: {'bytes': len(self.apk), 'sha256': digest(self.apk)}},
        }
        return {
            APK: self.apk,
            APK + '.json': json.dumps(manifest['files'][APK]).encode(),
            APK + '.sha256': (digest(self.apk) + '  ' + APK + '\n').encode(),
            'candidate-manifest.json': json.dumps(manifest).encode(),
            'background-tests.apk': b'background', 'diagnostics-tests.apk': b'diagnostics',
        }

    def test_candidate_is_bound_to_the_approved_build(self):
        self.archive.write_bytes(zipped(self.candidate_files().items()))
        output = self.root / 'candidate.apk'
        signing.extract_candidate(self.archive, output, self.identity)
        self.assertEqual(output.read_bytes(), self.apk)
        for field, value in {
            'source_commit': 'c' * 40, 'tree_sha': 'e' * 40, 'run_id': 124, 'run_attempt': 1,
            'apk_bytes': len(self.apk) + 1, 'apk_sha256': '0' * 64,
        }.items():
            with self.subTest(field=field), self.assertRaises(ValueError):
                signing.extract_candidate(self.archive, self.root / field, {**self.identity, field: value})

    def test_changed_candidate_after_review_is_rejected_before_download(self):
        approved = digest(json.dumps(self.identity, sort_keys=True).encode())
        env = {'PREPARATION_ID': '456', 'GITHUB_SHA': SHA, 'REVIEWED': approved}
        changed = dict(self.identity, apk_sha256='0' * 64)
        with patch.dict(os.environ, env), patch.object(signing, 'review', return_value=(changed, {})), \
                patch.object(signing, 'download') as download:
            with self.assertRaisesRegex(ValueError, 'Review changed'):
                signing.main('fetch')
            download.assert_not_called()

    def test_wrong_download_hash_is_rejected(self):
        data = zipped(self.candidate_files().items())
        record = {'id': 99, 'size_in_bytes': len(data), 'digest': 'sha256:' + '0' * 64}
        with patch.object(signing.subprocess, 'run', side_effect=lambda cmd, stdout, check: stdout.write(data)):
            with self.assertRaisesRegex(ValueError, 'Artifact digest mismatch'):
                signing.download(record, self.archive)

    def test_stale_manifest_is_rejected(self):
        self.archive.write_bytes(zipped(self.candidate_files(release='2.4.4').items()))
        with self.assertRaisesRegex(ValueError, 'Wrong sealed candidate'):
            signing.extract_candidate(self.archive, self.root / 'candidate.apk', self.identity)

    def test_rejects_archive_with_unexpected_path_or_substituted_apk(self):
        for field, data in (('../outside', b'extra'), (APK, b'X' * len(self.apk))):
            with self.subTest(field=field):
                files = self.candidate_files()
                files[field] = data
                self.archive.write_bytes(zipped(files.items()))
                with self.assertRaises(ValueError):
                    signing.extract_candidate(self.archive, self.root / 'candidate.apk', self.identity)
                self.assertFalse((self.root / 'outside').exists())

    def test_payload_excludes_only_signer_records_and_detects_duplicate_code(self):
        app = {'classes.dex': b'code', 'AndroidManifest.xml': b'manifest', 'assets/key.RSA': b'asset',
               'META-INF/services/example': b'provider'}
        metadata = {'META-INF/MANIFEST.MF': b'mf', 'META-INF/CERT.SF': b'sf', 'META-INF/CERT.RSA': b'rsa'}
        apk = self.root / 'payload.apk'
        apk.write_bytes(zipped({**app, **metadata}.items()))
        self.assertEqual(signing.payload(apk), {k: digest(v) for k, v in app.items()})
        with warnings.catch_warnings():
            warnings.filterwarnings('ignore', 'Duplicate name:', UserWarning)
            apk.write_bytes(zipped([*app.items(), ('classes.dex', b'other code')]))
        with self.assertRaises(ValueError):
            signing.payload(apk)

    def test_comparison_accepts_resigning_but_rejects_changes_to_code(self):
        with chdir(self.root):
            Path('candidate.apk').write_bytes(self.apk)
            for code in (b'code', b'edit'):
                Path('release.apk').write_bytes(zipped([
                    ('classes.dex', code), ('AndroidManifest.xml', b'manifest'), ('META-INF/CERT.SF', b'sf')
                ]))
                if code == b'code':
                    signing.main('compare')
                else:
                    with self.assertRaisesRegex(ValueError, 'Application payload changed'):
                        signing.main('compare')


class SigningWorkflowTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.workflow = (ROOT / '.github/workflows/sign-release.yml').read_text(encoding='utf-8')
        cls.review, cls.sign = cls.workflow.split('\n  sign:\n')
        cls.steps = re.split(r'^      - ', cls.sign, flags=re.M)[1:]

    def test_release_identity_agrees_across_candidate_signing_and_publication(self):
        version = json.loads((ROOT / 'version.json').read_text(encoding='utf-8'))
        self.assertEqual(version, VERSION)
        self.assertEqual(signing.VERSION, version)
        self.assertEqual(signing.APK, APK)
        name, code = version['name'], version['code']
        self.assertEqual(signing.REQUEST, f'releases/v{name}/prepare.json')
        self.assertIn(f'group: lightforge-signing-{code}\n', self.review)
        self.assertIn(f"versionCode='{code}' versionName='{re.escape(name)}' ", self.sign)
        self.assertIn(f'name: lightforge-{name}-public-signature\n', self.sign)

    def test_only_protected_main_review_grants_access_to_signing(self):
        self.assertIn("github.repository == '" + REPO + "'", self.review)
        self.assertIn("github.ref == 'refs/heads/main' && github.ref_protected", self.review)
        self.assertIn("github.event.workflow_run.conclusion == 'success'", self.review)
        self.assertIn("github.event.workflow_run.event == 'push'", self.review)
        self.assertIn('github.event.workflow_run.head_sha == github.sha', self.review)
        self.assertIn('    needs: review\n', self.sign)
        self.assertIn('    environment: lightforge-signing-20404\n', self.sign)
        self.assertEqual(self.workflow.count('environment:'), 1)
        self.assertEqual(self.workflow.count('permissions:'), 1)
        self.assertIn('\npermissions:\n  contents: read\n  actions: read\n', self.review)
        self.assertNotRegex(self.workflow, r'(?m)^\s*[\w-]+:\s*write\b')
        self.assertNotIn('actions/checkout', self.workflow)
        self.assertNotIn('git checkout', self.workflow)

    def test_pinned_helpers_and_approved_input_are_rechecked(self):
        helper = digest((ROOT / 'tools/verified_signing.py').read_bytes())
        delta = digest((ROOT / 'tools/apk_delta.py').read_bytes())
        self.assertIn('  HELPER_SHA256: ' + helper, self.review)
        for job in (self.review, self.sign):
            self.assertIn('echo "$HELPER_SHA256  verify.py" | sha256sum --check', job)
        self.assertIn(delta + '  apk_delta.py" | sha256sum --check', self.sign)
        self.assertIn('REVIEWED: ${{ needs.review.outputs.binding }}', self.sign)
        self.assertLess(self.sign.index('verify.py fetch'), self.sign.index('secrets.'))
        self.assertLess(self.sign.index('dump badging candidate.apk'), self.sign.index('secrets.'))

    def test_secrets_are_step_scoped_and_never_published(self):
        [step] = [s for s in self.steps if 'apksigner" sign ' in s]
        env = step.split('\n        env:\n')[1].split('\n        run:')[0]
        self.assertIn('STORE: ${{ secrets.LIGHTFORGE_KEYSTORE_BASE64 }}', env)
        self.assertIn('PASSWORD: ${{ secrets.LIGHTFORGE_KEYSTORE_PASSWORD }}', env)
        self.assertEqual(len(re.findall(r'\bsecrets\b', self.workflow, re.I)), 2)
        self.assertNotIn('GH_TOKEN', step)
        self.assertIn('set +x', step)
        self.assertIn('umask 077', step)
        self.assertIn('trap \'rm -rf -- "$private"\' EXIT', step)
        self.assertIn('echo "$APPROVED_APK  candidate.apk" | sha256sum --check', step)
        self.assertIn('unset STORE PASSWORD', step)
        self.assertIn('--ks-pass "file:$private/pass"', step)

    def test_rehearsal_repeats_the_exact_single_password_sign_command(self):
        def command(job):
            start = job.index('"$PWD/android-15/apksigner" sign ')
            return job[start:job.index('--out release.apk candidate.apk', start)]

        self.assertEqual(command(self.review), command(self.sign))
        self.assertNotIn('secrets.', self.review)
        self.assertNotIn('upload-artifact', self.review)
        self.assertIn('keytool -genkeypair -storetype PKCS12', self.review)
        self.assertIn('cmp release.apk reconstructed.apk', self.review)
        self.assertEqual(command(self.sign).count('--ks-pass "file:$private/pass"'), 1)
        # apksigner consumes one line per password option. With one PKCS12
        # password it must reuse the store password for the private key.
        self.assertNotIn('--key-pass', self.workflow)

    def test_signing_certificate_is_pinned_before_and_after_signing(self):
        certificate = 'd2c8a645083928fc4e54611af51a28bba10296192cf4109b970f6720986c87ca'
        self.assertIn('  CERTIFICATE: ' + certificate + '\n', self.review)
        self.assertLess(self.sign.index('$CERTIFICATE  $private/certificate.der" | sha256sum --check'),
                        self.sign.index('apksigner" sign '))
        self.assertIn("grep -Fx 'Number of signers: 1' verified", self.sign)
        self.assertIn('grep -Fx "Signer #1 certificate SHA-256 digest: $CERTIFICATE" verified', self.sign)

    def test_only_public_delta_is_uploaded_after_payload_and_round_trip_checks(self):
        actions = re.findall(r'(?m)^\s*(?:- )?uses: (\S+)', self.workflow)
        self.assertEqual(len(actions), 1)
        self.assertRegex(actions[0], r'^actions/upload-artifact@[a-f0-9]{40}$')
        [upload] = [s for s in self.steps if s.startswith('uses: ')]
        self.assertIn('          path: ${{ runner.temp }}/signing/public/signed-apk.delta.json\n', upload)
        self.assertEqual(upload.count('path:'), 1)
        self.assertIn('if-no-files-found: error', upload)
        positions = [self.sign.index(s) for s in ('apksigner" sign ', 'verify.py compare',
                     'apk_delta.py make ', 'apk_delta.py apply ', 'cmp release.apk reconstructed.apk', upload)]
        self.assertEqual(positions, sorted(positions))


if __name__ == '__main__':
    unittest.main()

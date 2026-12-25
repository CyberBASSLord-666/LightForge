#!/usr/bin/env python3
"""Publish an exact, locally signed CI build after provenance/signature gates."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import stat
import subprocess
import sys
import tempfile
import zipfile

from android_evidence_manifest import RECEIPTS as ANDROID_RECEIPTS
from android_evidence_manifest import candidate_binding, validate_source_hashes, verify_evidence
from apk_archive import distributable_assets, repository_only_asset, verify_native_libraries
from apk_delta import apply_delta, digest
from package_release import SIGNING_SHA256, build_signing, verify_signing_receipt
from physical_validation_gate import (
    VEHICLE_PROFILE_SOURCE_PATH,
    load_attestation as load_physical_validation_attestation,
    verify_physical_validation_attestation,
)
from release_quality_gate import (
    QUALITY_ARTIFACT,
    QUALITY_WORKFLOW,
    RELEASE_WORKFLOW,
    derive_release_scope,
    sha256_canonical_json,
    validate_declaration_receipt,
    validate_publication_evidence,
    validate_release_declaration,
    validate_version,
    version_key,
)
from verification_evidence_manifest import (
    CONTENT_MANIFEST as VERIFICATION_CONTENT_MANIFEST,
    HOST_ADMISSION_PATH,
    REPOSITORY as VERIFICATION_REPOSITORY,
    RECEIPTS as VERIFICATION_RECEIPTS,
    WRAPPER_MANIFEST as VERIFICATION_WRAPPER_MANIFEST,
    content_artifact_name as verification_content_artifact_name,
    validate_reconstructed_material_provenance,
    validate_candidate_record as validate_verification_candidate_record,
    verify_content as verify_verification_content,
    verify_wrapper as verify_verification_wrapper,
    wrapper_artifact_name as verification_wrapper_artifact_name,
)

ROOT = Path(__file__).resolve().parents[1]
MAX_ARTIFACT_ARCHIVE_BYTES = 5 * 1024 * 1024 * 1024

# These determine whether the release publisher actually applies its
# provenance/signature checks.  A post-CI release-request commit may add
# receipts and deltas, but it may not swap the enforcement code or entrypoint.
RELEASE_ENFORCEMENT_PATHS = (
    '.github/workflows/publish-release.yml',
    'tools/publish_github_release.py',
    'tools/release_quality_gate.py',
    'tools/physical_validation_gate.py',
    'tools/apk_archive.py',
    'tools/apk_delta.py',
    'tools/package_release.py',
    'tools/package_v2.py',
    'build.sh',
    'tools/build_android_tests.py',
    'tools/build_diagnostics_tests.py',
    'tools/prepare_android_readiness_probe.py',
    'tools/performance_quality_gate.py',
    'tools/analysis_benchmark_contract.py',
    'tools/locked_benchmark_runner.py',
    'tools/differential_analysis.py',
    'tools/android_evidence_manifest.py',
    'tools/verification_evidence_manifest.py',
    'tools/host_inference_campaign.py',
    'tools/replay_inference_proof.py',
    'tools/inference_replay_policy.json',
    'tools/host_inference_policy.json',
    'tools/host-inference-campaigns/lightforge-2.4.2-neural-four-worker-host-001.json',
    'tools/host-inference-campaigns/lightforge-2.4.2-neural-four-worker-host-001.request.json',
    '.github/workflows/verify-v2.yml',
    'tools/verify_inference_improvement.py',
    'tools/portable_inference_host.py',
    'tools/benchmark_deux_parallel.py',
    'tools/run_android_background_tests.py',
    'tools/run_android_diagnostics_tests.py',
    '.github/workflows/performance-quality-gate.yml',
    'tools/release_source_preflight.py',
    'tools/release_material_handoff.py',
    'tools/prepare_game.py',
    'tools/prepare_deux.py',
    'tools/model-requirements.txt',
    'tools/bootstrap_toolchain.py',
    'qa/release-1.6.0/prepare-musdb-fixtures.py',
    'research/upstream/deux',
)


def run(*args, **kwargs):
    return subprocess.check_output(args, text=True, **kwargs).strip()


def run_bytes(*args, **kwargs):
    """Run a command whose NUL-delimited output must not be normalized."""
    return subprocess.check_output(args, **kwargs)


def require_candidate_worktree(source_commit):
    """Check runtime source bytes, not just two immutable Git objects.

    The workflow must establish this boundary before starting Python, because
    this function cannot undo an import from a modified publisher.  Repeat the
    check here before evidence downloads or any release API mutation.
    """
    require(isinstance(source_commit, str) and re.fullmatch('[0-9a-f]{40}', source_commit),
            'Invalid source commit')
    require(run('git', 'rev-parse', 'HEAD') == source_commit,
            'Publisher checkout is not the exact verified candidate commit')
    run('git', 'cat-file', '-e', source_commit + '^{commit}')
    run(
        'git', 'diff', '--no-ext-diff', '--exit-code', source_commit, '--',
        'web', 'android', 'version.json', *RELEASE_ENFORCEMENT_PATHS,
    )


def api(path):
    return json.loads(run('gh', 'api', path))


def _sha256(value, message):
    require(isinstance(value, str), message)
    value = value.removeprefix('sha256:')
    require(re.fullmatch('[0-9a-f]{64}', value), message)
    return value


def _positive_int(value, message):
    require(type(value) is int and value > 0, message)
    return value


def _artifact_metadata(repo, artifact_id, ci, source_commit, expected_name=None):
    """Validate one Actions artifact before following its download URL.

    Artifact names are used only to discover the one dynamic Android manifest
    artifact.  Every download below is by immutable artifact ID and its API
    digest is checked after streaming the archive to disk.
    """
    artifact_id = _positive_int(artifact_id, 'Artifact id is invalid')
    artifact = api(f'repos/{repo}/actions/artifacts/{artifact_id}')
    require(isinstance(artifact, dict) and artifact.get('id') == artifact_id, 'Artifact identity differs')
    require(artifact.get('expired') is False, 'Artifact has expired')
    require(isinstance(artifact.get('name'), str) and artifact['name'], 'Artifact name is invalid')
    if expected_name is not None:
        require(artifact['name'] == expected_name, 'Artifact name differs from the recorded producer')
    require(type(artifact.get('size_in_bytes')) is int and artifact['size_in_bytes'] > 0, 'Artifact size is invalid')
    _sha256(artifact.get('digest'), 'Artifact digest is invalid')
    workflow = artifact.get('workflow_run')
    require(isinstance(workflow, dict), 'Artifact workflow provenance is invalid')
    require(workflow.get('id') == ci['id'] and workflow.get('head_sha') == source_commit,
            'Artifact does not belong to the verified candidate run')
    require(workflow.get('head_branch') == 'main', 'Artifact does not belong to protected main')
    return artifact


def _live_benchmark_artifact(repo, provenance, label):
    """Recover one benchmark producer and exact artifact from GitHub again.

    Release provenance is a receipt, not authority by itself.  Re-fetching the
    run, commit and immutable artifact by ID makes a copied report from an
    arbitrary successful workflow, or a later same-name artifact, fail before
    publication can use it.
    """
    receipt = provenance.get(label)
    require(isinstance(receipt, dict), label + ' benchmark provenance is invalid')
    run_id = _positive_int(receipt.get('run_id'), label + ' benchmark run id is invalid')
    artifact_id = _positive_int(receipt.get('artifact_id'), label + ' benchmark artifact id is invalid')
    name = receipt.get('artifact')
    require(isinstance(name, str) and re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9._-]{0,127}', name),
            label + ' benchmark artifact name is invalid')
    run_record = api(f'repos/{repo}/actions/runs/{run_id}')
    require(isinstance(run_record, dict) and run_record.get('id') == run_id,
            label + ' benchmark run identity differs')
    head_sha = run_record.get('head_sha')
    require(isinstance(head_sha, str) and re.fullmatch('[0-9a-f]{40}', head_sha),
            label + ' benchmark source commit is invalid')
    commit_record = api(f'repos/{repo}/git/commits/{head_sha}')
    artifact_record = _artifact_metadata(repo, artifact_id, run_record, head_sha, name)
    return run_record, commit_record, artifact_record


def _run_artifacts(repo, run_id):
    """List a bounded run inventory; never download by a glob or guessed path."""
    artifacts = []
    for page in range(1, 1001):
        result = api(f'repos/{repo}/actions/runs/{run_id}/artifacts?per_page=100&page={page}')
        require(isinstance(result, dict) and isinstance(result.get('artifacts'), list), 'Artifact inventory is invalid')
        artifacts.extend(result['artifacts'])
        if len(result['artifacts']) < 100:
            break
    else:
        raise ValueError('Artifact inventory pagination exceeded its safe bound')
    return artifacts


def _download_exact_artifact(repo, artifact, destination, expected_names):
    """Stream an exact artifact ID to disk and extract only named regular files."""
    destination = Path(destination)
    destination.mkdir(parents=True, exist_ok=False)
    archive_path = destination / '.artifact.zip'
    try:
        # `gh api` writes response bodies to stdout; it has no --output flag.
        # Bound that stream before writing or opening any attacker-supplied ZIP.
        command = ['gh', 'api', f'repos/{repo}/actions/artifacts/{artifact["id"]}/zip']
        with archive_path.open('xb') as output, subprocess.Popen(command, stdout=subprocess.PIPE) as process:
            try:
                total = 0
                while chunk := process.stdout.read(1024 * 1024):
                    total += len(chunk)
                    require(total <= MAX_ARTIFACT_ARCHIVE_BYTES,
                            'Artifact exceeds the safe download limit')
                    output.write(chunk)
                returncode = process.wait()
                if returncode:
                    raise subprocess.CalledProcessError(returncode, command)
            except BaseException:
                process.kill()
                process.wait()
                raise
        require(digest(archive_path) == _sha256(artifact['digest'], 'Artifact digest is invalid'),
                'Downloaded artifact digest differs from Actions metadata')
        with zipfile.ZipFile(archive_path) as archive:
            infos = archive.infolist()
            names = [info.filename for info in infos]
            require(len(names) == len(set(names)) and set(names) == set(expected_names),
                    'Artifact contains an unexpected or missing member')
            total = 0
            for info in infos:
                mode = info.external_attr >> 16
                require(info.filename and not info.filename.endswith('/') and not (info.flag_bits & 1)
                        and stat.S_IFMT(mode) != stat.S_IFLNK, 'Artifact contains an unsafe member')
                total += info.file_size
                require(total <= 5 * 1024 * 1024 * 1024, 'Artifact exceeds the safe extraction limit')
                target = destination / info.filename
                require(target.parent.resolve().is_relative_to(destination.resolve()), 'Artifact member escapes its destination')
                target.parent.mkdir(parents=True, exist_ok=True)
                with archive.open(info) as source, target.open('xb') as output:
                    shutil.copyfileobj(source, output, length=1024 * 1024)
    finally:
        archive_path.unlink(missing_ok=True)
    return destination


def _android_artifact_name(version, ci):
    return 'lightforge-' + version['name'] + '-android-evidence-' + str(ci['id']) + '-' + str(ci['run_attempt'])


def verify_android_release_evidence(repo, ci, version, source_commit, source_tree_sha):
    """Fetch and verify the only Android evidence eligible for publication.

    Checked-in ``qa/android-*-verification.json`` files are intentionally not
    consulted.  A failed current instrumentation suite therefore cannot be
    masked by a historic passing receipt retained for diagnostics.
    """
    _positive_int(ci.get('id'), 'Candidate run id is invalid')
    _positive_int(ci.get('run_attempt'), 'Candidate run attempt is invalid')
    expected_name = _android_artifact_name(version, ci)
    matches = [record for record in _run_artifacts(repo, ci['id']) if record.get('name') == expected_name]
    require(len(matches) == 1 and type(matches[0].get('id')) is int,
            'Verified candidate run has no unique sealed Android evidence artifact')
    android_artifact = _artifact_metadata(repo, matches[0]['id'], ci, source_commit, expected_name)
    android_root = ROOT / 'build/release-android-evidence'
    _download_exact_artifact(repo, android_artifact, android_root,
                             {'android-evidence-manifest.json', *ANDROID_RECEIPTS.values()})
    manifest = verify_evidence(android_root, release=version['name'], run_id=ci['id'],
                               run_attempt=ci['run_attempt'], head_sha=source_commit)
    candidate_record = manifest['candidate']
    candidate_artifact = _artifact_metadata(repo, candidate_record['artifact_id'], ci, source_commit,
                                            'lightforge-' + version['name'] + '-ci-candidate')
    require(_sha256(candidate_artifact['digest'], 'Candidate artifact digest is invalid')
            == candidate_record['artifact_digest'], 'Candidate artifact digest differs from Android evidence')
    apk_name = 'LightForge-' + version['name'] + '.apk'
    candidate_root = ROOT / 'build/release-candidate'
    _download_exact_artifact(repo, candidate_artifact, candidate_root, {
        apk_name, 'background-tests.apk', 'diagnostics-tests.apk', apk_name + '.json', apk_name + '.sha256',
        'candidate-manifest.json',
    })
    candidate = candidate_binding(
        candidate_root, version['name'], artifact_id=candidate_record['artifact_id'],
        artifact_digest=candidate_record['artifact_digest'], head_sha=source_commit,
        run_id=candidate_record['pipeline']['run_id'], run_attempt=candidate_record['pipeline']['run_attempt'],
        evidence_session=candidate_record['pipeline']['evidence_session'],
        identity_sha256=candidate_record['identity_sha256'],
    )
    require(candidate == candidate_record, 'Candidate manifest differs from Android evidence')
    require(candidate['source']['tree_sha'] == _commit_sha(source_tree_sha, 'Candidate source tree is invalid'),
            'Candidate manifest tree differs from the verified candidate source')
    validate_source_hashes(candidate['source_hashes'], ROOT)
    return {
        'android_artifact_id': android_artifact['id'],
        'android_artifact_digest': _sha256(
            android_artifact['digest'], 'Android evidence artifact digest is invalid'
        ),
        'android_evidence_manifest_sha256': digest(android_root / 'android-evidence-manifest.json'),
        'candidate_artifact_id': candidate_artifact['id'],
        'manifest': manifest,
        'candidate_root': candidate_root,
    }


def _candidate_evidence_pipeline(candidate, ci, source_commit, source_tree_sha):
    """Recover the original verify-job identity from a sealed candidate record.

    Android-only retries intentionally retain the successful verify job's
    candidate while advancing the enclosing run's ``run_attempt``.  The core
    receipt artifact names therefore derive from this candidate record rather
    than from the newer retry attempt.
    """
    require(isinstance(candidate, dict), 'Candidate evidence binding is invalid')
    pipeline = candidate.get('pipeline')
    require(isinstance(pipeline, dict), 'Candidate evidence pipeline is invalid')
    candidate_run_id = _positive_int(pipeline.get('run_id'), 'Candidate evidence run id is invalid')
    candidate_attempt = _positive_int(pipeline.get('run_attempt'), 'Candidate evidence run attempt is invalid')
    session = pipeline.get('evidence_session')
    require(isinstance(session, str) and re.fullmatch('[0-9a-f]{64}', session), 'Candidate evidence session is invalid')
    require(candidate_run_id == ci['id'], 'Candidate evidence belongs to another Actions run')
    require(candidate_attempt <= ci['run_attempt'], 'Candidate evidence attempt is newer than the release candidate')
    return {
        'workflow': '.github/workflows/verify-v2.yml',
        'run_id': candidate_run_id,
        'run_attempt': candidate_attempt,
        'head_sha': source_commit,
        'tree_sha': _commit_sha(source_tree_sha, 'Candidate source tree is invalid'),
        'evidence_session': session,
    }


def _verify_candidate_from_run(repo, ci, version, source_commit, source_tree_sha):
    """Load the exact candidate for legacy schemas without Android evidence."""
    expected_name = 'lightforge-' + version['name'] + '-ci-candidate'
    matches = [record for record in _run_artifacts(repo, ci['id']) if record.get('name') == expected_name]
    require(len(matches) == 1 and type(matches[0].get('id')) is int,
            'Verified candidate run has no unique sealed CI candidate artifact')
    artifact = _artifact_metadata(repo, matches[0]['id'], ci, source_commit, expected_name)
    root = ROOT / 'build/release-candidate'
    apk_name = 'LightForge-' + version['name'] + '.apk'
    _download_exact_artifact(repo, artifact, root, {
        apk_name, 'background-tests.apk', 'diagnostics-tests.apk', apk_name + '.json', apk_name + '.sha256',
        'candidate-manifest.json',
    })
    candidate = candidate_binding(root, version['name'], artifact_id=artifact['id'], artifact_digest=artifact['digest'],
                                  head_sha=source_commit)
    require(candidate['source']['tree_sha'] == _commit_sha(source_tree_sha, 'Candidate source tree is invalid'),
            'Candidate manifest tree differs from the verified candidate source')
    _candidate_evidence_pipeline(candidate, ci, source_commit, source_tree_sha)
    return {'candidate': candidate, 'candidate_root': root, 'candidate_artifact_id': artifact['id']}


def _validate_verification_source_hashes(source_commit, receipts, source_bindings, content_root):
    """Validate tree, rebuilt, and sealed-runtime dependencies without stale QA.

    Candidate-tree bytes are read directly from the immutable Git commit.
    The narrow rebuilt-material set is recreated by the protected publisher
    workflow and checked against both its sealed digest and the exact candidate
    provenance manifest.  Fresh QA intermediates are read only from the
    immutable sealed content artifact.
    """
    expected = {}
    for name, receipt in receipts.items():
        require(name in VERIFICATION_RECEIPTS and isinstance(receipt, dict), 'Verification receipt record is invalid')
        source_hashes = receipt.get('source_hashes')
        require(isinstance(source_hashes, dict) and source_hashes, 'Verification receipt source binding is invalid: ' + name)
        for relative, checksum in source_hashes.items():
            require(isinstance(relative, str) and isinstance(checksum, str), 'Verification receipt source binding is invalid: ' + name)
            previous = expected.setdefault(relative, checksum)
            require(previous == checksum, 'Verification receipts disagree on source hash: ' + relative)
    require(isinstance(source_bindings, dict) and set(source_bindings) == set(expected),
            'Verification source binding inventory is invalid')
    content_root = Path(content_root).resolve()
    for relative, checksum in expected.items():
        binding = source_bindings[relative]
        require(isinstance(binding, dict), 'Verification source binding is invalid: ' + relative)
        origin = binding.get('origin')
        if origin == 'candidate_tree':
            require(binding == {'origin': 'candidate_tree', 'sha256': checksum},
                    'Verification candidate-tree binding differs: ' + relative)
            try:
                source = run_bytes('git', 'show', source_commit + ':' + relative)
            except subprocess.CalledProcessError as error:
                raise ValueError('Verification receipt source is absent from the candidate commit: ' + relative) from error
            require(hashlib.sha256(source).hexdigest() == checksum,
                    'Verification receipt source hash differs from the candidate commit: ' + relative)
            continue
        if origin == 'sealed_runtime_material':
            archive_relative = binding.get('path')
            require(isinstance(archive_relative, str) and archive_relative.startswith('materials/') and
                    type(binding.get('bytes')) is int and binding['bytes'] > 0 and binding.get('sha256') == checksum,
                    'Verification sealed runtime material binding is invalid: ' + relative)
            material = (content_root / archive_relative).resolve()
            require(material.is_relative_to(content_root) and material.is_file() and not material.is_symlink(),
                    'Verification sealed runtime material is invalid: ' + relative)
            require(material.stat().st_size == binding['bytes'] and digest(material) == checksum,
                    'Verification sealed runtime material differs: ' + relative)
            continue
        if origin == 'reconstructed_material':
            provenance_path = binding.get('provenance_path')
            provenance_digest = binding.get('provenance_sha256')
            require(isinstance(provenance_path, str) and isinstance(provenance_digest, str) and
                    type(binding.get('bytes')) is int and binding['bytes'] > 0 and binding.get('sha256') == checksum,
                    'Verification reconstructed material binding is invalid: ' + relative)
            material = (ROOT / relative).resolve()
            require(material.is_relative_to(ROOT.resolve()) and material.is_file() and not material.is_symlink(),
                    'Verification reconstructed material is invalid: ' + relative)
            require(material.stat().st_size == binding['bytes'] and digest(material) == checksum,
                    'Verification reconstructed material differs: ' + relative)
            try:
                provenance = run_bytes('git', 'show', source_commit + ':' + provenance_path)
            except subprocess.CalledProcessError as error:
                raise ValueError('Verification reconstructed material provenance is absent from the candidate commit: ' + relative) from error
            require(hashlib.sha256(provenance).hexdigest() == provenance_digest,
                    'Verification reconstructed material provenance differs from the candidate commit: ' + relative)
            validate_reconstructed_material_provenance(relative, checksum, binding['bytes'], provenance)
            continue
        raise ValueError('Verification source binding origin is invalid: ' + relative)


class _HostAdmissionAPI:
    """Use the publisher's authenticated, read-only gh channel for host proof."""
    def __init__(self, repo, archive_limit):
        require(repo == VERIFICATION_REPOSITORY, 'Host admission repository differs')
        self.repo = repo
        self.archive_limit = archive_limit

    def get(self, route):
        require(isinstance(route, str) and route.startswith('/') and not route.startswith('//')
                and '\\' not in route and '#' not in route and not any(ord(c) < 32 for c in route),
                'Host admission API route is invalid')
        return api('repos/' + self.repo + route)

    def download(self, artifact_id):
        artifact_id = _positive_int(artifact_id, 'Host artifact id is invalid')
        command = ['gh', 'api', f'repos/{self.repo}/actions/artifacts/{artifact_id}/zip']
        output = bytearray()
        with subprocess.Popen(command, stdout=subprocess.PIPE) as process:
            try:
                while chunk := process.stdout.read(1024 * 1024):
                    require(len(output) + len(chunk) <= self.archive_limit,
                            'Host artifact exceeds the safe download limit')
                    output.extend(chunk)
                returncode = process.wait()
                if returncode:
                    raise subprocess.CalledProcessError(returncode, command)
            except BaseException:
                process.kill()
                process.wait()
                raise
        # The campaign helper checks this exact archive's server size/digest,
        # member bounds and paths before materializing any retained file.
        return bytes(output)


def verify_host_release_admission(repo, record, pipeline):
    """Re-fetch immutable host proof and replay it; a sealed PASS is not authority.

    The current candidate/session binding is fresh, but its terminal measured
    campaign identity is not relabelled as a measurement of this commit.
    """
    from host_inference_campaign import MAX_ARCHIVE, fetch_proof, validate_admission
    from verify_inference_improvement import verify_bounded
    require(repo == VERIFICATION_REPOSITORY, 'Host admission repository differs')
    version_path = ROOT / 'version.json'
    if version_path.is_file() and json.loads(version_path.read_text()) == {'name': '2.4.7', 'code': 20407}:
        from replay_inference_proof import verify_release_admission
        return verify_release_admission(
            ROOT, record['admission'], pipeline, api=_HostAdmissionAPI(repo, MAX_ARCHIVE),
            output_dir=ROOT / 'build/release-host-proof',
        )
    admission = validate_admission(
        record['admission'], candidate_source_commit=pipeline['head_sha'],
        candidate_source_tree_sha=pipeline['tree_sha'], evidence_session=pipeline['evidence_session'],
    )
    declaration, receipt, proof_root, online = fetch_proof(
        ROOT, api=_HostAdmissionAPI(repo, MAX_ARCHIVE), admission=admission,
        output_dir=ROOT / 'build/release-host-proof',
    )
    proof_root = Path(proof_root)
    require(digest(proof_root / 'receipt.json') == admission['proofReceiptSha256'],
            'Host proof receipt digest differs from admission')
    reduction = verify_bounded(proof_root / 'receipt.json', root=ROOT)
    return {
        'admission': admission,
        'median_wall_reduction_percent': reduction,
    }


def verify_nonandroid_release_evidence(repo, ci, version, source_commit, source_tree_sha, candidate):
    """Load the seven-receipt chain plus its additive bounded host admission."""
    pipeline = _candidate_evidence_pipeline(candidate, ci, source_commit, source_tree_sha)
    candidate = validate_verification_candidate_record(candidate, release=version['name'], pipeline=pipeline)
    expected_wrapper_name = verification_wrapper_artifact_name(version['name'], pipeline)
    matches = [record for record in _run_artifacts(repo, ci['id']) if record.get('name') == expected_wrapper_name]
    require(len(matches) == 1 and type(matches[0].get('id')) is int,
            'Verified candidate run has no unique sealed non-Android evidence wrapper')
    wrapper_artifact = _artifact_metadata(repo, matches[0]['id'], ci, source_commit, expected_wrapper_name)
    wrapper_root = ROOT / 'build/release-verification-evidence-wrapper'
    _download_exact_artifact(repo, wrapper_artifact, wrapper_root, {VERIFICATION_WRAPPER_MANIFEST})
    wrapper = verify_verification_wrapper(wrapper_root, release=version['name'], pipeline=pipeline,
                                          expected_candidate=candidate)
    reference = wrapper['evidence_artifact']
    content_artifact = _artifact_metadata(repo, reference['id'], ci, source_commit,
                                          verification_content_artifact_name(version['name'], pipeline))
    require(_sha256(content_artifact['digest'], 'Verification evidence artifact digest is invalid') == reference['digest'],
            'Verification evidence artifact digest differs from its sealed wrapper')
    content_root = ROOT / 'build/release-verification-evidence'
    content_members = {
        VERIFICATION_CONTENT_MANIFEST,
        *VERIFICATION_RECEIPTS.values(),
        *(record['path'] for record in wrapper['source_bindings'].values()
          if record['origin'] == 'sealed_runtime_material'),
    }
    if wrapper.get('host_admission') is not None:
        content_members.add(HOST_ADMISSION_PATH)
    _download_exact_artifact(repo, content_artifact, content_root,
                             content_members)
    content = verify_verification_content(content_root, release=version['name'], pipeline=pipeline,
                                          expected_candidate=candidate)
    require(content['candidate'] == wrapper['candidate'] and content['pipeline'] == wrapper['pipeline']
            and content['schema_version'] == wrapper['schema_version']
            and content['receipts'] == wrapper['receipts'] and content['source_bindings'] == wrapper['source_bindings']
            and content.get('host_admission') == wrapper.get('host_admission'),
            'Verification evidence content differs from its sealed wrapper')
    require(digest(content_root / VERIFICATION_CONTENT_MANIFEST) == reference['content_manifest_sha256'],
            'Verification evidence content manifest differs from its sealed wrapper')
    _validate_verification_source_hashes(source_commit, content['receipts'], content['source_bindings'], content_root)
    host = (verify_host_release_admission(repo, content['host_admission'], pipeline)
            if content.get('host_admission') is not None else None)
    return {
        'wrapper_artifact_id': wrapper_artifact['id'],
        'content_artifact_id': content_artifact['id'],
        'candidate_artifact_id': candidate['artifact_id'],
        'candidate_root': None,
        'manifest': wrapper,
        'host_admission': host,
    }



def _source_file_bytes(source_commit, relative):
    """Read one immutable source file without consulting the working tree."""
    try:
        value = run_bytes('git', 'show', source_commit + ':' + relative)
    except subprocess.CalledProcessError as error:
        raise ValueError('Physical validation source file is absent from the candidate commit: ' + relative) from error
    require(value and isinstance(value, bytes), 'Physical validation source file is empty: ' + relative)
    return value


def _source_vehicle_profile(source_commit):
    """Recover only literal profile identity from the exact candidate source.

    The publisher never executes vehicle-profile JavaScript while publishing a
    release. A deliberately narrow literal grammar makes a format change fail
    closed until the extraction contract is reviewed alongside the profile.
    """
    source = _source_file_bytes(source_commit, VEHICLE_PROFILE_SOURCE_PATH)
    matches = re.findall(
        rb"const\s+profile\s*=\s*Object\.freeze\(\{\s*id:'([A-Za-z0-9._-]{1,128})',version:'([A-Za-z0-9._-]{1,128})'",
        source,
    )
    require(len(matches) == 1, 'Vehicle profile source has no unique literal id/version binding')
    profile_id, profile_version = matches[0]
    return {
        'source_path': VEHICLE_PROFILE_SOURCE_PATH,
        'source_sha256': hashlib.sha256(source).hexdigest(),
        'id': profile_id.decode('ascii'),
        'version': profile_version.decode('ascii'),
    }


def _source_android_package(source_commit):
    """Recover the APK package identifier from immutable Android source."""
    source = _source_file_bytes(source_commit, 'android/AndroidManifest.xml')
    matches = re.findall(
        rb'<manifest\b[^>]*\bpackage="([A-Za-z][A-Za-z0-9_]*(?:\.[A-Za-z][A-Za-z0-9_]*)+)"',
        source,
    )
    require(len(matches) == 1, 'Android manifest source has no unique package binding')
    return matches[0].decode('ascii')


def verify_physical_validation(attestation, version, source_commit, source_tree_sha, android_evidence):
    """Record optional physical evidence without inferring a hardware pass.

    The external attestation is deliberately only a confirmation of this
    source-derived envelope. It cannot select a release, APK, evidence run,
    profile, package, or source identity for itself.
    """
    if attestation is None:
        return {
            'schema_version': 1,
            'requirement': 'optional',
            'status': 'unverified',
            'reason': 'No signed physical phone or Tesla observations supplied.',
            'release': dict(version),
            'source': {'commit': source_commit, 'tree_sha': source_tree_sha},
        }
    require(android_evidence is not None, 'Physical validation requires sealed Android evidence')
    manifest = android_evidence.get('manifest')
    require(isinstance(manifest, dict), 'Physical validation Android evidence manifest is invalid')
    candidate = manifest.get('candidate')
    pipeline = manifest.get('pipeline')
    receipts = manifest.get('receipts')
    require(isinstance(candidate, dict) and isinstance(pipeline, dict) and isinstance(receipts, dict),
            'Physical validation sealed Android evidence is invalid')
    candidate_pipeline = candidate.get('pipeline')
    files = candidate.get('files')
    apk_name = 'LightForge-' + version['name'] + '.apk'
    require(isinstance(candidate_pipeline, dict) and isinstance(files, dict)
            and isinstance(files.get(apk_name), dict), 'Physical validation candidate binding is invalid')
    expected_candidate = {
        'workflow': '.github/workflows/verify-v2.yml',
        'run_id': candidate_pipeline.get('run_id'),
        'run_attempt': candidate_pipeline.get('run_attempt'),
        'evidence_session': candidate_pipeline.get('evidence_session'),
        'artifact_id': candidate.get('artifact_id'),
        'artifact_digest': candidate.get('artifact_digest'),
        'identity_sha256': candidate.get('identity_sha256'),
        'apk_sha256': files[apk_name].get('sha256'),
    }
    background_receipt = receipts.get('android-background-verification.json')
    diagnostics_receipt = receipts.get('android-diagnostics-verification.json')
    require(isinstance(background_receipt, dict) and isinstance(diagnostics_receipt, dict),
            'Physical validation Android evidence receipts are invalid')
    expected_android_evidence = {
        'workflow': pipeline.get('workflow'),
        'run_id': pipeline.get('run_id'),
        'run_attempt': pipeline.get('run_attempt'),
        'evidence_session': pipeline.get('evidence_session'),
        'artifact_id': android_evidence.get('android_artifact_id'),
        'artifact_digest': android_evidence.get('android_artifact_digest'),
        'manifest_sha256': android_evidence.get('android_evidence_manifest_sha256'),
        'receipt_sha256': {
            'android-background-verification.json': background_receipt.get('sha256'),
            'android-diagnostics-verification.json': diagnostics_receipt.get('sha256'),
        },
    }
    verified = verify_physical_validation_attestation(
        attestation,
        release=version,
        source={'commit': source_commit, 'tree_sha': source_tree_sha},
        candidate=expected_candidate,
        android_evidence=expected_android_evidence,
        expected_package_name=_source_android_package(source_commit),
        expected_vehicle_profile=_source_vehicle_profile(source_commit),
    )
    return {'requirement': 'optional', **verified}


def require(value, message):
    if not value:
        raise ValueError(message)


def require_protected_main(environment):
    """Keep protected-ref enforcement inside the publisher, not only YAML."""
    require(environment.get('GITHUB_REF') == 'refs/heads/main', 'Releases publish only from main')
    require(environment.get('LIGHTFORGE_REF_PROTECTED') == 'true', 'Releases publish only from protected main')


def _commit_sha(value, message):
    require(isinstance(value, str) and re.fullmatch('[0-9a-f]{40}', value), message)
    return value


def _tree_sha(record, message):
    tree = record.get('tree') if isinstance(record, dict) else None
    return _commit_sha(tree.get('sha') if isinstance(tree, dict) else None, message)


def _release_version_from_tag(tag):
    require(isinstance(tag, str) and re.fullmatch(r'v[0-9]+\.[0-9]+\.[0-9]+', tag), 'Published release tag is not a stable semantic version')
    return {'name': tag[1:], 'code': None}


def _latest_published_release(repo, candidate_version):
    """Return the newest canonical published release older than candidate.

    The base is resolved here, never from a release request.  A source author
    therefore cannot choose an older tree that hides their runtime change.
    """
    candidate = validate_version(candidate_version)
    releases = []
    for page in range(1, 1001):  # bounded: a pathological API response cannot loop forever
        batch = api(f'repos/{repo}/releases?per_page=100&page={page}')
        require(isinstance(batch, list), 'Published release baseline response is invalid')
        releases.extend(batch)
        if len(batch) < 100:
            break
    else:
        raise ValueError('Published release baseline pagination exceeded its safe bound')
    candidates = []
    for release in releases:
        if not isinstance(release, dict) or release.get('draft') is True or release.get('prerelease') is True:
            continue
        try:
            parsed = _release_version_from_tag(release.get('tag_name'))
        except ValueError:
            continue
        if version_key({'name': parsed['name'], 'code': 1}) < version_key(candidate):
            candidates.append((version_key({'name': parsed['name'], 'code': 1}), release, parsed['name']))
    require(candidates, 'No prior canonical published release exists for a non-performance waiver')
    candidates.sort(key=lambda item: item[0])
    _, release, name = candidates[-1]
    target = _commit_sha(release.get('target_commitish'), 'Published release target must be an immutable full commit SHA')
    return release, {'name': name, 'target_commit': target}


def _baseline_request(target_commit, base_version):
    """Read the immutable release ledger at a published release target."""
    relative = 'releases/v' + base_version['name'] + '/request.json'
    try:
        value = json.loads(run('git', 'show', target_commit + ':' + relative))
    except (subprocess.CalledProcessError, json.JSONDecodeError) as error:
        raise ValueError('Prior published release has no valid source-bound request ledger') from error
    require(isinstance(value, dict), 'Prior published release request ledger is not an object')
    request_version = validate_version(value.get('version'))
    require(request_version['name'] == base_version['name'], 'Prior published request ledger version disagrees with its tag')
    require(type(value.get('run_id')) is int and value['run_id'] > 0, 'Prior published request ledger has an invalid CI run')
    source = _commit_sha(value.get('source_commit'), 'Prior published request ledger has an invalid source commit')
    delta = value.get('delta_sha256')
    require(isinstance(delta, str) and re.fullmatch('[0-9a-f]{64}', delta), 'Prior published request ledger has an invalid APK delta digest')
    return {
        'version': request_version,
        'run_id': value['run_id'],
        'source_commit': source,
    }


def _verified_published_baseline(repo, candidate_version):
    """Recover the exact source tree that produced the previous release.

    A release tag can point at a later publication/request commit than the CI
    candidate whose APK was released.  The tag locates the immutable request
    ledger; its successful verify-v2 run then identifies the true baseline.
    Missing legacy evidence is a fail-closed performance classification.
    """
    release, published = _latest_published_release(repo, candidate_version)
    target_commit = published['target_commit']
    target_record = api(f'repos/{repo}/git/commits/{target_commit}')
    _tree_sha(target_record, 'Published release target tree is invalid')
    run('git', 'fetch', '--no-tags', 'origin', target_commit)
    ledger = _baseline_request(target_commit, {'name': published['name'], 'code': 1})
    base_run = api(f'repos/{repo}/actions/runs/{ledger["run_id"]}')
    require(isinstance(base_run, dict), 'Prior published release CI record is invalid')
    require(base_run.get('status') == 'completed' and base_run.get('conclusion') == 'success', 'Prior published release CI did not pass')
    require(
        isinstance(base_run.get('head_repository'), dict)
        and base_run['head_repository'].get('full_name') == repo,
        'Prior published release CI repository differs',
    )
    require(base_run.get('head_sha') == ledger['source_commit'], 'Prior published release CI source differs from its ledger')
    require(base_run.get('path') == RELEASE_WORKFLOW, 'Prior published release did not use production verification')
    base_record = api(f'repos/{repo}/git/commits/{ledger["source_commit"]}')
    return {
        'tag': 'v' + published['name'],
        'target_commit': target_commit,
        'source_commit': ledger['source_commit'],
        'source_tree_sha': _tree_sha(base_record, 'Prior published release source tree is invalid'),
        'version': ledger['version'],
    }


def _generated_web_version(version):
    value = json.dumps({'name': version['name'], 'code': version['code']}, separators=(',', ':'))
    return (
        '/* Generated by tools/sync_version.py from version.json. */\n'
        '(function(root){const value=Object.freeze(' + value + ');root.LightForgeVersion=value;'
        'if(typeof module!=="undefined"&&module.exports)module.exports=value;})(typeof window!=="undefined"?window:globalThis);\n'
    )


def _generated_web_version_is_exact(source_commit, version):
    try:
        value = run_bytes('git', 'show', source_commit + ':web/version.js').decode('utf-8')
    except (subprocess.CalledProcessError, UnicodeDecodeError):
        return False
    return value == _generated_web_version(version)


def _unwaivable_performance_scope(source_commit, source_tree_sha, version, reason):
    """Return a source-bound receipt that can only authorize a full gate.

    A legacy or malformed published baseline must never be interpreted as a
    waiver.  It should not, however, prevent a candidate with independently
    validated PASS_TARGET evidence from shipping.  The returned, hashed reason
    makes that conservative decision auditable in the publisher result.
    """
    release = validate_version(version)
    scope = {
        'schema_version': 1,
        'kind': 'lightforge-release-scope',
        'base_release': None,
        'source': {
            'commit': _commit_sha(source_commit, 'release scope candidate source commit is invalid'),
            'tree_sha': _commit_sha(source_tree_sha, 'release scope candidate source tree is invalid'),
        },
        'release': release,
        'changes': [],
        'classification': 'performance',
        'waiver_blocker': reason,
    }
    # This is not self-referential: the digest is computed before it is added.
    scope['sha256'] = sha256_canonical_json(scope)
    return scope


def _fetched_tree_sha(commit, label):
    """Read a tree identity from the object database after an explicit fetch.

    Git object identity already commits to the tree, but comparing this value
    with the independently retrieved API record makes the provenance binding
    explicit and turns an incomplete/incorrect fetch into a conservative
    performance classification rather than a waiver.
    """
    return _commit_sha(run('git', 'rev-parse', commit + '^{tree}'), label)


def _derive_published_release_scope(repo, source_commit, source_tree_sha, version):
    """Fetch the trusted baseline and derive a complete mode-aware scope."""
    try:
        base = _verified_published_baseline(repo, version)
        # The release workflow checks out complete history.  Fetching explicit
        # commits also covers a source candidate that is not HEAD at publication.
        run('git', 'fetch', '--no-tags', 'origin', base['target_commit'], base['source_commit'], source_commit)
        require(
            _fetched_tree_sha(base['source_commit'], 'Fetched published release source tree is invalid')
            == base['source_tree_sha'],
            'Fetched published release source tree differs from its verified receipt',
        )
        require(
            _fetched_tree_sha(source_commit, 'Fetched release candidate source tree is invalid') == source_tree_sha,
            'Fetched release candidate source tree differs from its GitHub record',
        )
        run('git', 'merge-base', '--is-ancestor', base['source_commit'], base['target_commit'])
        run('git', 'merge-base', '--is-ancestor', base['source_commit'], source_commit)
        raw = run_bytes(
            'git', 'diff', '--raw', '--no-abbrev', '--no-renames', '-z',
            base['source_commit'], source_commit,
        )
        return derive_release_scope(
            base_release=base,
            source_commit=source_commit,
            source_tree_sha=source_tree_sha,
            version=version,
            raw_tree_diff=raw,
            generated_web_version_valid=_generated_web_version_is_exact(source_commit, version),
        )
    # A legacy release may be structurally incomplete in several ways (for
    # example an API record can omit a nested object).  None of those may turn
    # into a waiver or prevent an independently proven performance release;
    # they all take this conservative, auditable full-gate path.
    except (ValueError, subprocess.CalledProcessError, OSError, TypeError, KeyError, AttributeError):
        return _unwaivable_performance_scope(
            source_commit,
            source_tree_sha,
            version,
            'unavailable_or_unverifiable_published_baseline',
        )


def lookup_release(repo, tag, release_id=None):
    # The /releases/tags endpoint deliberately returns published releases only.
    if release_id is not None:
        release = api(f'repos/{repo}/releases/{release_id}')
    else:
        matches = [r for r in api(f'repos/{repo}/releases?per_page=100') if r['tag_name'] == tag]
        require(len(matches) == 1, 'New draft release was not found uniquely')
        release = matches[0]
    require(release['tag_name'] == tag, 'Release identity mismatch')
    return release


def require_release_tag(repo, tag, target, *, allow_missing=False):
    """Bind the live tag, not release.target_commitish, to the verified commit.

    GitHub ignores target_commitish for an existing tag. Only an empty exact
    ref lookup permits automatic tag creation; API errors never mean absent.
    No tag is created, repaired or moved here. Server-side tag protection is
    still needed to prevent a concurrent writer after the final observation.
    """
    require(isinstance(tag, str) and re.fullmatch(r'v[0-9]+\.[0-9]+\.[0-9]+', tag),
            'Invalid release tag')
    _commit_sha(target, 'Invalid release tag target')

    def reference():
        records = api(f'repos/{repo}/git/matching-refs/tags/{tag}')
        require(isinstance(records, list) and all(isinstance(item, dict)
                and isinstance(item.get('ref'), str) for item in records),
                'Invalid release tag reference response')
        matches = [item for item in records if item['ref'] == 'refs/tags/' + tag]
        require(len(matches) <= 1, 'Release tag reference is ambiguous')
        if not matches:
            return None
        require(isinstance(matches[0].get('object'), dict), 'Invalid release tag object')
        return matches[0]['object']

    initial = reference()
    if initial is None:
        require(allow_missing, 'Published release tag is missing')
        return
    current, seen = initial, set()
    for _ in range(9):  # At most eight annotated objects, then a commit.
        require(isinstance(current, dict), 'Invalid release tag object')
        sha = _commit_sha(current.get('sha'), 'Invalid release tag object SHA')
        kind = current.get('type')
        if kind == 'commit':
            require(sha == target, 'Release tag differs from verified source commit')
            require(reference() == initial, 'Release tag changed during verification')
            return
        require(kind == 'tag', 'Release tag does not resolve to a commit')
        require(sha not in seen and len(seen) < 8, 'Release tag cycle or depth limit')
        seen.add(sha)
        record = api(f'repos/{repo}/git/tags/{sha}')
        require(isinstance(record, dict) and record.get('sha') == sha,
                'Annotated tag identity differs')
        current = record.get('object')
    raise ValueError('Release tag depth limit')


def create_draft(repo, tag, target, notes):
    # The creation response identifies the new draft even before release lists
    # reflect it. Do not rediscover it by tag or retry a successful mutation.
    require_release_tag(repo, tag, target, allow_missing=True)
    metadata = {'tag_name': tag, 'target_commitish': target,
                'name': 'LightForge ' + tag.removeprefix('v'), 'body': notes,
                'draft': True, 'prerelease': False}
    release = json.loads(run('gh', 'api', '--method', 'POST',
                             f'repos/{repo}/releases', '--input', '-',
                             input=json.dumps(metadata)))
    require(isinstance(release, dict), 'Invalid draft creation response')
    require(type(release.get('id')) is int and release['id'] > 0,
            'Invalid created draft ID')
    require(release.get('tag_name') == tag and release.get('target_commitish') == target,
            'Created draft identity mismatch')
    require(release.get('draft') is True and release.get('assets') == [],
            'Created release is not an empty draft')
    require_release_tag(repo, tag, target, allow_missing=True)
    return release


def update_metadata(repo, release, tag, target, notes, publish=False):
    require(release['draft'], 'Published release metadata cannot be changed')
    # Always include identity: an omitted tag can become an untagged draft.
    require_release_tag(repo, tag, target, allow_missing=True)
    metadata = {'tag_name': tag, 'target_commitish': target,
                'name': 'LightForge ' + tag.removeprefix('v'), 'body': notes,
                'draft': not publish, 'prerelease': False}
    if publish:
        metadata['make_latest'] = 'true'
    result = json.loads(run('gh', 'api', '--method', 'PATCH',
                            f'repos/{repo}/releases/{release["id"]}', '--input', '-',
                            input=json.dumps(metadata)))
    require(result['id'] == release['id'] and result['tag_name'] == tag,
            'Updated release identity mismatch')
    require(result['draft'] is (not publish), 'Unexpected publication state')
    require_release_tag(repo, tag, target, allow_missing=not publish)
    return result


def asset_plan(release, expected, allow_metadata_update=False):
    require(release['draft'], 'Published release assets cannot be changed')
    assets = {a['name']: a for a in release['assets']}
    require(len(assets) == len(release['assets']) and set(assets) <= set(expected), 'Unexpected release assets')
    result = []
    for name, info in expected.items():
        asset = assets.get(name)
        if asset and asset.get('state') == 'uploaded' and asset['size'] == info['bytes'] and asset.get('digest') == 'sha256:' + info['sha256']:
            continue
        if asset:
            require(allow_metadata_update and not name.endswith('.apk'), 'Existing release APK or metadata identity mismatch')
        result.append((name, asset is not None))
    return result


def verify_uploaded(release, expected):
    assets = {a['name']: a for a in release['assets']}
    require(len(assets) == len(release['assets']) and set(assets) == set(expected), 'Incomplete or unexpected release assets')
    for name, info in expected.items():
        asset = assets[name]
        require(asset.get('state') == 'uploaded' and asset['size'] == info['bytes'] and asset.get('digest') == 'sha256:' + info['sha256'], 'GitHub uploaded asset identity mismatch: ' + name)


def verify_apk(apk, version):
    toolchain = Path(os.environ.get('LIGHTFORGE_TOOLCHAIN_DIR', ROOT.parent / 'toolchain'))
    sdk = toolchain / 'android-sdk/build-tools/35.0.0'
    env = dict(os.environ, JAVA_HOME=str(toolchain / 'jdk17'))
    signature = run(str(sdk / 'apksigner'), 'verify', '--verbose', '--print-certs', str(apk), env=env)
    build_signing(version, signature)
    run(str(sdk / 'zipalign'), '-c', '-P', '16', '4', str(apk))
    badging = run(str(sdk / 'aapt2'), 'dump', 'badging', str(apk))
    # Older release archives retain their original target SDK.
    target_sdk = 36 if version['code'] >= 20407 else 35
    for marker in ["package: name='com.cyberbasslord.lightforge'", f"versionName='{version['name']}'", f"versionCode='{version['code']}'", "minSdkVersion:'26'", f"targetSdkVersion:'{target_sdk}'"]:
        require(marker in badging, 'Manifest mismatch: ' + marker)
    require('android.permission.INTERNET' not in badging, 'Unexpected Internet permission')
    with zipfile.ZipFile(apk) as archive:
        verify_native_libraries(archive, ROOT/'android/native-runtime.json')
        require(archive.testzip() is None, 'APK CRC failure')
        names = archive.namelist()
        require(len(set(names)) == len(names), 'Duplicate APK paths')
        bundled = {name for name in names if name.startswith('assets/') and not name.endswith('/')}
        expected = {'assets/' + name: digest(path)
                    for name, path in distributable_assets(ROOT / 'web').items()}
        manifest = json.loads((ROOT / 'web/analysis/ASSET_MANIFEST.json').read_text())
        for name, data in manifest.items():
            relative = 'analysis/' + name
            if not repository_only_asset(relative):
                expected['assets/' + relative] = data['sha256']
        require(bundled == set(expected), 'APK asset inventory differs from source')
        for name, checksum in expected.items():
            with archive.open(name) as stream:
                require(hashlib.file_digest(stream, 'sha256').hexdigest() == checksum, 'Stale APK asset: ' + name)


def _signature_metadata(name):
    """Return whether a ZIP entry is signer metadata, not application payload."""
    if not name.startswith('META-INF/'):
        return False
    leaf = name.rsplit('/', 1)[-1]
    return leaf == 'MANIFEST.MF' or re.fullmatch(r'.+\.(?:SF|RSA|DSA|EC)', leaf) is not None


def apk_payload_manifest(apk):
    """Hash every application ZIP entry without reading an APK into memory."""
    result = {}
    with zipfile.ZipFile(apk) as archive:
        require(archive.testzip() is None, 'APK CRC failure while comparing candidate payload')
        for info in archive.infolist():
            name = info.filename
            require(name and not name.endswith('/'), 'APK contains a directory or empty payload entry')
            if _signature_metadata(name):
                continue
            require(name not in result, 'APK contains duplicate application payload entries')
            with archive.open(info) as stream:
                result[name] = {
                    'bytes': info.file_size,
                    'sha256': hashlib.file_digest(stream, 'sha256').hexdigest(),
                }
    return result


def verify_candidate_payload_equivalence(candidate, final):
    """Forbid a post-CI APK delta from changing code or resources.

    Signing changes ZIP metadata and the APK signing block, so those signer
    records are excluded.  Every application payload—including classes*.dex,
    manifest, resources, native libraries and assets—must remain byte-identical
    to the successful CI candidate before the locally signed APK can publish.
    """
    require(
        apk_payload_manifest(candidate) == apk_payload_manifest(final),
        'Post-CI APK delta changed an application payload from the verified CI candidate',
    )


def source_release_declaration(source_commit, version):
    """Read the explicit rule that was present in the verified candidate tree.

    The source declaration cannot contain its own commit/tree hash.  The
    release request binds its canonical digest to those values after CI has
    produced the candidate commit; see ``validate_declaration_receipt``.
    """
    relative = 'releases/v' + version['name'] + '/quality-gate-declaration.json'
    try:
        declaration = json.loads(run('git', 'show', source_commit + ':' + relative))
    except subprocess.CalledProcessError as error:
        raise ValueError('Release quality declaration was not present in the verified candidate source') from error
    return validate_release_declaration(declaration, version=version)


def single_artifact_file(root, name):
    matches = list(root.rglob(name))
    require(len(matches) == 1 and matches[0].is_file(), 'Quality-gate artifact must contain exactly one ' + name)
    return matches[0]


def verify_release_quality(request, version, repo, ci, source_commit, source_tree_sha):
    """Enforce the source-bound policy without claiming unmeasured qualification."""
    declaration = source_release_declaration(source_commit, version)
    receipt = request.get('quality_gate_policy')
    require(isinstance(receipt, dict), 'Release request is missing quality_gate_policy')
    validate_declaration_receipt(
        receipt,
        version=version,
        source_commit=source_commit,
        source_tree_sha=source_tree_sha,
        declaration=declaration,
    )
    scope = _derive_published_release_scope(repo, source_commit, source_tree_sha, version)
    if declaration['requirement'] == 'automated_verification_only':
        require('quality_gate' not in request, 'Automated-only release policy must not carry an unused quality-gate run')
        return {
            'requirement': 'automated_verification_only',
            'classification': 'performance',
            'reason': declaration['reason'],
            'scope': scope,
            'qualification_status': 'unverified',
            'comparative_performance': 'unverified',
            'performance_target_75_percent_reduction': 'unverified',
            'musical_quality_non_regression': 'unverified',
            'blinded_human_review': 'unverified',
            'hardware_energy_and_thermal_measurements': 'unverified',
        }
    if declaration['requirement'] == 'not_required':
        require(
            scope['classification'] == 'non-performance',
            'Non-performance declaration cannot waive a performance-affecting source change',
        )
        require('quality_gate' not in request, 'Non-performance release policy must not carry an unused quality-gate run')
        return {
            'requirement': 'not_required',
            'classification': 'non-performance',
            'reason': declaration['reason'],
            'scope': scope,
        }
    quality_request = request.get('quality_gate')
    require(isinstance(quality_request, dict) and set(quality_request) == {'run_id'}, 'Performance release requires exactly quality_gate.run_id')
    quality_run_id = quality_request['run_id']
    require(type(quality_run_id) is int and quality_run_id > 0, 'Invalid quality_gate.run_id')
    quality_run = api(f'repos/{repo}/actions/runs/{quality_run_id}')
    require(quality_run.get('status') == 'completed' and quality_run.get('conclusion') == 'success', 'Quality-gate workflow has not passed')
    require(quality_run.get('head_repository', {}).get('full_name') == repo, 'Quality-gate workflow provenance mismatch')
    require(quality_run.get('head_sha') == source_commit, 'Quality-gate workflow commit differs from release candidate')
    require(quality_run.get('id') == quality_run_id
            and quality_run.get('path') == QUALITY_WORKFLOW
            and quality_run.get('event') == 'workflow_dispatch'
            and quality_run.get('head_branch') == 'main', 'Quality-gate workflow identity differs')
    quality_commit = api(f'repos/{repo}/git/commits/{quality_run["head_sha"]}')
    matches = [record for record in _run_artifacts(repo, quality_run_id)
               if record.get('name') == QUALITY_ARTIFACT]
    require(len(matches) == 1, 'Quality-gate artifact is not unique')
    artifact = _artifact_metadata(repo, matches[0].get('id'), quality_run,
                                  source_commit, QUALITY_ARTIFACT)
    transfer = ROOT / 'build/release-quality'
    _download_exact_artifact(repo, artifact, transfer,
                             {'quality-gate-report.json', 'quality-gate-provenance.json'})
    report_path = single_artifact_file(transfer, 'quality-gate-report.json')
    provenance_path = single_artifact_file(transfer, 'quality-gate-provenance.json')
    report = json.loads(report_path.read_text())
    provenance = json.loads(provenance_path.read_text())
    baseline_run, baseline_commit, baseline_artifact = _live_benchmark_artifact(
        repo, provenance, 'baseline'
    )
    candidate_run, candidate_commit, candidate_artifact = _live_benchmark_artifact(
        repo, provenance, 'candidate'
    )
    evidence = validate_publication_evidence(
        report,
        provenance,
        version=version,
        source_declaration=declaration,
        source_commit=source_commit,
        source_tree_sha=source_tree_sha,
        quality_run=quality_run,
        quality_commit=quality_commit,
        baseline_run=baseline_run,
        baseline_commit=baseline_commit,
        baseline_artifact_record=baseline_artifact,
        candidate_run=candidate_run,
        candidate_commit=candidate_commit,
        candidate_artifact_record=candidate_artifact,
        release_candidate_run=ci,
        release_candidate_commit=api(f'repos/{repo}/git/commits/{ci["head_sha"]}'),
        report_sha256=digest(report_path),
    )
    return {'requirement': 'performance_quality_gate', 'scope': scope, **evidence}


def main(argv=None):
    parser = argparse.ArgumentParser()
    parser.add_argument("request")
    parser.add_argument(
        "--physical-validation-attestation",
        help="optional private 0600 detached physical-validation attestation; absence is recorded as unverified",
    )
    args = parser.parse_args(argv)
    os.chdir(ROOT)
    request = json.loads(Path(args.request).read_text())
    repo = os.environ['GH_REPO']
    require(repo == 'CyberBASSLord-666/LightForge', 'Unexpected publishing repository')
    require_protected_main(os.environ)
    source_commit = request['source_commit']
    require_candidate_worktree(source_commit)
    version = json.loads((ROOT / 'version.json').read_text())
    physical_attestation = load_physical_validation_attestation(
        args.physical_validation_attestation
    ) if args.physical_validation_attestation is not None else None
    require(request['version'] == version, 'Release request version mismatch')
    require(type(request['run_id']) is int and request['run_id'] > 0, 'Invalid CI run')
    ci = api(f'repos/{repo}/actions/runs/{request["run_id"]}')
    require(ci['status'] == 'completed' and ci['conclusion'] == 'success', 'Candidate CI has not passed')
    require(ci['head_sha'] == source_commit and ci['head_repository']['full_name'] == repo, 'Candidate provenance mismatch')
    require(ci['path'] == '.github/workflows/verify-v2.yml', 'Candidate used an unexpected workflow')
    require(ci.get('event') == 'push' and ci.get('head_branch') == 'main', 'Candidate did not run from protected main')
    _positive_int(ci.get('id'), 'Candidate run id is invalid')
    _positive_int(ci.get('run_attempt'), 'Candidate run attempt is invalid')
    source_commit_record = api(f'repos/{repo}/git/commits/{source_commit}')
    source_tree_sha = source_commit_record.get('tree', {}).get('sha')
    require(isinstance(source_tree_sha, str) and re.fullmatch('[0-9a-f]{40}', source_tree_sha), 'Candidate source tree is invalid')
    quality = verify_release_quality(request, version, repo, ci, source_commit, source_tree_sha)
    android_evidence = None
    if version['code'] >= 20200:
        android_evidence = verify_android_release_evidence(repo, ci, version, source_commit, source_tree_sha)
    if android_evidence:
        candidate = android_evidence['manifest']['candidate']
        transfer = android_evidence['candidate_root']
    else:
        legacy_candidate = _verify_candidate_from_run(repo, ci, version, source_commit, source_tree_sha)
        candidate = legacy_candidate['candidate']
        transfer = legacy_candidate['candidate_root']
    verification_evidence = verify_nonandroid_release_evidence(
        repo, ci, version, source_commit, source_tree_sha, candidate
    )
    physical_validation = verify_physical_validation(
        physical_attestation, version, source_commit, source_tree_sha, android_evidence
    )
    apk_name = 'LightForge-' + version['name'] + '.apk'
    candidate_apk = transfer / apk_name
    require(candidate_apk.is_file() and not candidate_apk.is_symlink(), 'CI candidate artifact is missing its exact APK')
    release_dir = ROOT / 'dist'
    release_dir.mkdir(exist_ok=True)
    apk = release_dir / apk_name
    delta_path = ROOT / ('releases/v' + version['name'] + '/signed-apk.delta.json')
    require(digest(delta_path) == request['delta_sha256'], 'Delta identity mismatch')
    apply_delta(candidate_apk, json.loads(delta_path.read_text()), apk)
    verify_candidate_payload_equivalence(candidate_apk, apk)
    receipt = json.loads((ROOT / 'release-verification.json').read_text())
    require(receipt['release']['sha256'] == digest(apk), 'Packaged release receipt mismatch')
    expected_signer = verify_signing_receipt(receipt['release'], version)
    require(receipt.get('signing_certificate_sha256') == expected_signer,
            'Public receipt signing certificate differs from the release signer')
    verify_apk(apk, version)
    # Public receipts disclose the source-bound qualification policy and any
    # missing observations. Replace request-supplied claims with the results
    # derived by this publisher. Automated-only publication is never PASS_TARGET.
    receipt['quality_gate'] = quality
    receipt['physical_validation'] = physical_validation
    (ROOT / 'release-verification.json').write_text(json.dumps(receipt, indent=2) + '\n')
    sums = release_dir / 'SHA256SUMS.txt'
    sums.write_text(digest(apk) + '  ' + apk_name + '\n')
    tag = 'v' + version['name']
    notes = (ROOT / 'RELEASE_NOTES.md').read_text()
    current_ci = api(f'repos/{repo}/actions/runs/{request["run_id"]}')
    require(
        current_ci.get('id') == ci['id'] and current_ci.get('status') == 'completed'
        and current_ci.get('conclusion') == 'success' and current_ci.get('head_sha') == source_commit
        and current_ci.get('run_attempt') == ci['run_attempt'] and current_ci.get('event') == 'push'
        and current_ci.get('head_branch') == 'main',
        'Candidate CI changed during release publication',
    )
    # Resume only a specifically identified draft; never overwrite its APK.
    resume = request.get('resume_release_id')
    if resume is not None:
        require(type(resume) is int and resume > 0, 'Invalid draft release ID')
        resume_tag = request.get('resume_tag_name', tag)
        require(resume_tag == tag or re.fullmatch(r'untagged-[0-9a-f]+', resume_tag), 'Invalid recovery tag')
        release = lookup_release(repo, resume_tag, resume)
        require(release['draft'] and release['target_commitish'] in {request.get('resume_target_commit'), source_commit}, 'Unexpected draft target')
    else:
        release = create_draft(repo, tag, source_commit, notes)
    files = {p.name: p for p in [apk, sums, ROOT / 'RELEASE_NOTES.md', ROOT / 'release-verification.json']}
    expected = {name: {'bytes': path.stat().st_size, 'sha256': digest(path)} for name, path in files.items()}
    uploads = asset_plan(release, expected, allow_metadata_update=resume is not None)
    # Validate the existing APK before repairing any explicitly identified draft.
    release = update_metadata(repo, release, tag, source_commit, notes)
    for name, replace in uploads:
        args = ['gh', 'release', 'upload', tag, str(files[name])]
        if replace:args.append('--clobber')
        run(*args)
    uploaded = lookup_release(repo, tag, release['id'])
    verify_uploaded(uploaded, expected)
    update_metadata(repo, uploaded, tag, source_commit, notes, publish=True)
    published = lookup_release(repo, tag, release['id'])
    require(not published['draft'], 'Release did not publish')
    verify_uploaded(published, expected)
    require_release_tag(repo, tag, source_commit)
    asset = next(a for a in published['assets'] if a['name'] == apk_name)
    print(json.dumps({'release': published['html_url'], 'apk': asset['browser_download_url'], 'sha256': digest(apk),
                      'quality_gate': quality, 'verification_evidence': verification_evidence,
                      'physical_validation': physical_validation}))


if __name__ == '__main__':
    main()

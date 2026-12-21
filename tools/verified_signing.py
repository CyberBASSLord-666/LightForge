"""Bind the public signing input to the successful protected-main candidate.

This helper runs without signing credentials. It never checks out or executes
code from a candidate. The signing workflow pins its own copy by SHA-256.
"""
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import stat
import subprocess
import sys
import zipfile

REPO = 'CyberBASSLord-666/LightForge'
VERSION = {'name': '2.4.5', 'code': 20405}
APK = 'LightForge-2.4.5.apk'
REQUEST = 'releases/v2.4.5/prepare.json'
LIMIT = 2 * 1024**3
MIB = 1024**2


def require(condition, message):
    if not condition:
        raise ValueError(message)


def digest(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def api(path, raw=False):
    headers = ['-H', 'Accept: application/vnd.github.raw+json'] if raw else []
    return json.loads(subprocess.check_output(['gh', 'api', *headers, f'repos/{REPO}/{path}']))


def check_run(run, run_id, sha, path):
    require(type(run_id) is int and run_id > 0 and re.fullmatch('[0-9a-f]{40}', sha),
            'Invalid run identity')
    expected = dict(id=run_id, status='completed', conclusion='success', event='push',
                    path=path, head_sha=sha, head_branch='main')
    require(all(run.get(k) == v for k, v in expected.items())
            and run['head_repository']['full_name'] == REPO
            and type(run['run_attempt']) is int and run['run_attempt'] > 0,
            'Unqualified main run')


def artifact(run, name, limit):
    result = api(f"actions/runs/{run['id']}/artifacts?name={name}")
    require(result['total_count'] == len(result['artifacts']) == 1, 'Missing or ambiguous artifact')
    record = result['artifacts'][0]
    source = record['workflow_run']
    require(record['name'] == name and record['expired'] is False
            and type(record['id']) is int and record['id'] > 0
            and type(record['size_in_bytes']) is int and 0 < record['size_in_bytes'] <= limit
            and re.fullmatch('sha256:[0-9a-f]{64}', record['digest'])
            and source['id'] == run['id'] and source['head_sha'] == run['head_sha']
            and source['head_branch'] == 'main', 'Unexpected artifact identity')
    return record


def download(record, path):
    with path.open('xb') as out:
        subprocess.run(['gh', 'api', f"repos/{REPO}/actions/artifacts/{record['id']}/zip"],
                       stdout=out, check=True)
    require(path.stat().st_size == record['size_in_bytes']
            and 'sha256:' + digest(path) == record['digest'], 'Artifact digest mismatch')


def inventory(archive, names, limit):
    items = archive.infolist()
    require(len(items) == len(names) and set(archive.namelist()) == names
            and sum(i.file_size for i in items) <= limit
            and all(i.file_size > 0 and not i.flag_bits & 1 and
                    stat.S_IFMT(i.external_attr >> 16) in (0, stat.S_IFREG) for i in items),
            'Unexpected archive inventory')


def review(head, prep_id):
    require(api('git/ref/heads/main')['object']['sha'] == head, 'Main moved since preparation')
    prep = api(f'actions/runs/{prep_id}')
    check_run(prep, prep_id, head, '.github/workflows/prepare-release.yml')
    request = api(f'contents/{REQUEST}?ref={head}', raw=True)
    run_id, sha = request['run_id'], request['source_commit']
    require(type(run_id) is int and run_id > 0, 'Bad workflow ID')
    run = api(f'actions/runs/{run_id}')
    check_run(run, run_id, sha, '.github/workflows/verify-v2.yml')
    require(api(f'contents/version.json?ref={sha}', raw=True) == VERSION, 'Wrong release')
    comparison = api(f'compare/{sha}...{head}')
    # A newly qualified build can supersede a failed preparation. In either
    # case only the single inert request may differ from the verified tree.
    changes = comparison['files']
    require(comparison['status'] == 'ahead' and comparison['merge_base_commit']['sha'] == sha
            and len(changes) == 1 and changes[0]['filename'] == REQUEST
            and changes[0]['status'] in ('added', 'modified'),
            'Only the preparation request may change after CI')
    tree = api(f'git/commits/{sha}')['tree']['sha']
    require(re.fullmatch('[0-9a-f]{40}', tree), 'Invalid tree')
    index = artifact(prep, 'verified-candidate-index', 8 * MIB)
    download(index, Path('index.zip'))
    with zipfile.ZipFile('index.zip') as archive:
        inventory(archive, {'candidate-index.json'}, 8 * MIB)
        catalog = json.loads(archive.read('candidate-index.json'))
    require(catalog['schema'] == 1 and catalog['source_commit'] == sha and catalog['run_id'] == run_id
            and type(catalog['base_bytes']) is int and 0 < catalog['base_bytes'] < LIMIT
            and re.fullmatch('[0-9a-f]{64}', catalog['base_sha256']), 'Bad candidate index')
    record = artifact(run, 'lightforge-2.4.5-ci-candidate', LIMIT + 16 * MIB)
    return dict(source_commit=sha, tree_sha=tree, run_id=run_id, run_attempt=run['run_attempt'],
                apk_bytes=catalog['base_bytes'], apk_sha256=catalog['base_sha256'],
                artifact_id=record['id'], artifact_digest=record['digest'], prep_attempt=prep['run_attempt']), record


def extract_candidate(archive, output, identity):
    names = {APK, APK + '.json', APK + '.sha256', 'candidate-manifest.json',
             'background-tests.apk', 'diagnostics-tests.apk'}
    with zipfile.ZipFile(archive) as bundle:
        inventory(bundle, names, LIMIT + 16 * MIB)
        require(bundle.getinfo('candidate-manifest.json').file_size < MIB, 'Oversized manifest')
        manifest = json.loads(bundle.read('candidate-manifest.json'))
        require(manifest['schema_version'] == 1 and manifest['kind'] == 'lightforge-ci-candidate'
                and manifest['release'] == VERSION['name']
                and manifest['source'] == dict(commit=identity['source_commit'], tree_sha=identity['tree_sha'])
                and manifest['pipeline']['run_id'] == identity['run_id']
                and 0 < manifest['pipeline']['run_attempt'] <= identity['run_attempt']
                and manifest['files'][APK] == dict(bytes=identity['apk_bytes'], sha256=identity['apk_sha256'])
                and bundle.getinfo(APK).file_size == identity['apk_bytes'], 'Wrong sealed candidate')
        with bundle.open(APK) as source, output.open('xb') as target:
            shutil.copyfileobj(source, target, MIB)
    require(digest(output) == identity['apk_sha256'], 'APK differs from index')


def payload(path):
    result = {}
    with zipfile.ZipFile(path) as apk:
        require(len(set(apk.namelist())) == len(apk.namelist()), 'Duplicate APK entry')
        for info in apk.infolist():
            require(info.filename and not info.is_dir(), 'Invalid APK entry')
            if re.fullmatch(r'META-INF/(?:MANIFEST\.MF|[^/]+\.(?:SF|RSA|DSA|EC))', info.filename):
                continue
            with apk.open(info) as stream:
                result[info.filename] = hashlib.file_digest(stream, 'sha256').hexdigest()
    require(result, 'Empty APK')
    return result


def main(mode):
    if mode == 'compare':
        require(payload('candidate.apk') == payload('release.apk'), 'Application payload changed')
        return
    head = os.environ['GITHUB_SHA']
    identity, record = review(head, int(os.environ['PREPARATION_ID']))
    binding = hashlib.sha256(json.dumps(identity, sort_keys=True).encode()).hexdigest()
    if mode == 'review':
        with open(os.environ['GITHUB_STEP_SUMMARY'], 'a') as summary:
            print('### LightForge 2.4.5 (20405) signing request\n', file=summary)
            for name, value in identity.items():
                print(f'* {name} `{value}`', file=summary)
        print(json.dumps(identity, sort_keys=True))
        with open(os.environ['GITHUB_OUTPUT'], 'a') as output:
            print('binding=' + binding, file=output)
            print('apk=' + identity['apk_sha256'], file=output)
    else:
        require(mode == 'fetch' and os.environ['REVIEWED'] == binding, 'Review changed')
        archive = Path('candidate.zip')
        download(record, archive)
        extract_candidate(archive, Path('candidate.apk'), identity)
        archive.unlink()
        require(api('git/ref/heads/main')['object']['sha'] == head, 'Main moved while fetching')


if __name__ == '__main__':
    main(sys.argv[1])

"""Stage and verify an offline Play candidate. Never reads app signing keys."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
import xml.etree.ElementTree as ET
import zipfile

import apk_archive
import bootstrap_native_runtime
import verify_analysis_assets

ROOT = Path(__file__).resolve().parents[1]
PLAY = ROOT / 'play'
STAGED = PLAY / 'build/staged'
PACKS = {'game': 'lf_game', 'deux': 'lf_deux'}
NS = '{http://schemas.android.com/apk/res/android}'
DIST = '{http://schemas.android.com/apk/distribution}'
PACKAGE = 'com.cyberbasslord.lightforge'
VERSION = PLAY / 'version.json'
BASE_LIMIT = 500_000_000
PACK_LIMIT = 1_500_000_000


def require(condition, message):
    if not condition:
        raise ValueError(message)


def version():
    v = json.loads(VERSION.read_text())
    previous = json.loads((ROOT / 'version.json').read_text())
    require(type(v['code']) is int and previous['code'] < v['code'] <= 2100000000
            and re.fullmatch(r'\d+\.\d+\.\d+', v['name']), 'Invalid Play candidate version')
    return v


def web_version():
    # Keep the baseline reproducible and bind cache keys to the candidate.
    old = json.loads((ROOT / 'version.json').read_text())
    js = (ROOT / 'web/version.js').read_text()
    old_json = json.dumps(old, separators=(',', ':'))
    require(js.count(old_json) == 1, 'Stale version.js')
    return js.replace(old_json, json.dumps(version(), separators=(',', ':'))).encode()


def module(name):
    for model, pack in PACKS.items():
        if name.startswith('analysis/models/' + model + '/') and name.endswith('.onnx'):
            return pack
    return 'base'


def asset_names():
    return apk_archive.distributable_assets(ROOT / 'web')


def checked_manifest():
    manifest = ET.parse(ROOT / 'android/AndroidManifest.xml')
    root = manifest.getroot()
    require(root.attrib.pop('package') == PACKAGE, 'Application ID changed')
    sdk = root.find('uses-sdk')
    require(sdk.get(NS + 'minSdkVersion') == '26' and sdk.get(NS + 'targetSdkVersion') == '36',
            'Unexpected source SDK levels')
    root.remove(sdk)  # AGP supplies namespace, version and SDK metadata.
    ET.register_namespace('android', NS[1:-1])
    return manifest


def stage():
    verify_analysis_assets.verify()
    bootstrap_native_runtime.prepare(check=True)
    version()
    targets = {'base': STAGED}
    for pack in PACKS.values():
        targets[pack] = PLAY / pack / 'src/main'
    for target in targets.values():
        require(target.resolve() == target and not target.is_symlink(), 'Unsafe stage destination')
        if target.exists():
            require(target.is_dir() and (target / '.lightforge-stage').is_file(),
                    'Refusing to overwrite unmanaged files in ' + str(target))
    (PLAY / 'build').mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=PLAY / 'build') as temp:
        temp = Path(temp)
        base = temp / 'base'
        base.mkdir()
        staged = base / 'assets'
        apk_archive.stage_assets(ROOT / 'web', staged)
        (staged / 'version.js').write_bytes(web_version())
        checked_manifest().write(base / 'AndroidManifest.xml', encoding='utf-8', xml_declaration=True)
        runtime = bootstrap_native_runtime.DEST
        shutil.copyfile(runtime / 'classes.jar', base / 'classes.jar')
        bootstrap_native_runtime.prepare(check=True, stage=base / 'jni')
        for name in asset_names():
            target = module(name)
            if target == 'base':
                continue
            dest = temp / target / 'assets' / name
            dest.parent.mkdir(parents=True, exist_ok=True)
            (staged / name).rename(dest)
        for key, target in targets.items():
            require((temp / key).is_dir(), 'Missing module ' + key)
            (temp / key / '.lightforge-stage').touch()
            target.parent.mkdir(parents=True, exist_ok=True)
            if target.exists():
                shutil.rmtree(target)
            (temp / key).rename(target)
    print('Staged offline candidate', version()['name'])


def check_bundle_manifest(dump):
    base = ET.fromstring(dump('base'))
    v = version()
    require(base.get('package') == PACKAGE and base.get(NS + 'versionCode') == str(v['code'])
            and base.get(NS + 'versionName') == v['name'], 'Bundle identity mismatch')
    sdk = base.find('uses-sdk')
    require(sdk is not None and sdk.get(NS + 'minSdkVersion') == '26'
            and sdk.get(NS + 'targetSdkVersion') == '36', 'Unexpected SDK levels')
    permissions = {node.get(NS+'name') for node in base.findall('uses-permission')}
    expected = {node.get(NS+'name') for node in checked_manifest().findall('uses-permission')}
    require(permissions == expected, 'Unexpected permissions: ' + str(permissions ^ expected))
    for name in ('INTERNET', 'REQUEST_IGNORE_BATTERY_OPTIMIZATIONS', 'MANAGE_EXTERNAL_STORAGE'):
        require('android.permission.' + name not in permissions, 'Unexpected permission ' + name)
    for pack in PACKS.values():
        manifest = ET.fromstring(dump(pack))
        element = manifest.find(DIST + 'module')
        require(manifest.get('split') == pack and element is not None
                and element.get(DIST+'type') == 'ai-pack'
                and element.find(DIST+'delivery/'+DIST+'install-time') is not None,
                'Missing install-time AI pack ' + pack)


def validate_payload(path):
    verify_analysis_assets.verify()
    source = asset_names()
    expected = {module(k) + '/assets/' + k: p for k, p in source.items()}
    native = json.loads((ROOT / 'android/native-runtime.json').read_text())
    libraries = {'base/lib/' + k[4:]: v for k, v in native['files'].items() if k.startswith('jni/')}
    sizes = {k: 0 for k in ['base', *PACKS.values()]}
    with zipfile.ZipFile(path) as z:
        files = [i for i in z.infolist() if not i.is_dir()]
        names = {f.filename for f in files}
        require(len(files) == len(names), 'Duplicate bundle entry')
        require('base/dex/classes.dex' in names and 'BundleConfig.pb' in names, 'Invalid bundle')
        assets = {k for k in names if '/assets/' in k}
        require(assets == set(expected), 'Unexpected asset layout: ' + str(sorted(assets ^ set(expected))[:8]))
        require({k for k in names if k.endswith('.so')} == set(libraries), 'Unexpected native libraries')
        for item in files:
            k = item.filename
            owner = k.split('/', 1)[0]
            if owner in sizes:
                sizes[owner] += item.file_size
            if owner in PACKS.values():
                require(k in expected or k in {owner+'/manifest/AndroidManifest.xml', owner+'/assets.pb'}, 'Extra pack entry ' + k)
            if k in expected:
                if k == 'base/assets/version.js':
                    require(z.read(k) == web_version(), 'Web version mismatch')
                else:
                    file = expected[k]
                    with file.open('rb') as f, z.open(k) as g:
                        require(file.stat().st_size == item.file_size
                                and hashlib.file_digest(f, 'sha256').digest() == hashlib.file_digest(g, 'sha256').digest(),
                                'Asset mismatch ' + k)
            if k in libraries:
                with z.open(k) as f:
                    apk_archive.verify_elf_page_alignment(f)
                with z.open(k) as f:
                    require(hashlib.file_digest(f, 'sha256').hexdigest() == libraries[k]['sha256'],
                            'Native library changed ' + k)
    # Conservative local budget. Play measures compressed per-device downloads.
    require(sizes['base'] < BASE_LIMIT and all(sizes[k] < PACK_LIMIT for k in PACKS.values())
            and sum(sizes.values()) < 4_000_000_000, 'Local size budget exceeded')
    return {'uncompressed_module_bytes': sizes, 'assets': len(expected), 'native_libraries': len(libraries)}


def verify(path, jar):
    def run(*args):
        return subprocess.check_output(['java', '-Xmx2g', '-jar', str(jar), *args,
                                        '--bundle=' + str(path)], text=True)
    run('validate')
    check_bundle_manifest(lambda m: run('dump','manifest','--module='+m))
    require('PAGE_ALIGNMENT_16K' in run('dump','config'), 'Missing 16 KB page alignment')
    report = validate_payload(path)
    with path.open('rb') as f:
        report.update(sha256=hashlib.file_digest(f, 'sha256').hexdigest(), version=version(),
                      bytes=path.stat().st_size, target_sdk=36, bundletool='passed')
    print(json.dumps(report, indent=2))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest='action', required=True)
    sub.add_parser('stage')
    args = sub.add_parser('verify')
    args.add_argument('bundle', type=Path)
    args.add_argument('--bundletool', type=Path, required=True)
    opts = parser.parse_args()
    if opts.action == 'stage':
        stage()
    else:
        verify(opts.bundle, opts.bundletool)

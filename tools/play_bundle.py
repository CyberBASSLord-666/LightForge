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
import native_cues
import play_runtime
import play_qualification
import verify_analysis_assets

ROOT = Path(__file__).resolve().parents[1]
PLAY = ROOT / 'play'
STAGED = PLAY / 'build/staged'
QUICK_STAGED = PLAY / 'build/staged-quick-only'
CUE_STAGED = PLAY / 'build/staged-native-cues'
UNIFIED_STAGED = PLAY / 'build/staged-unified'
SCNET = 'providers/' + play_runtime.SCNET
UNIFIED_ABIS = frozenset({'arm64-v8a', 'armeabi-v7a', 'x86', 'x86_64'})
QUICK_MODELS = frozenset({'analysis/models/beat-this-small.onnx', 'analysis/models/beat-this-mel.onnx'})
MODEL_REGISTRY = 'analysis/models/model-manifest.json'
ASSET_MANIFEST = 'analysis/ASSET_MANIFEST.json'
PACKS = {'game': 'lf_game', 'deux': 'lf_deux'}
NS = '{http://schemas.android.com/apk/res/android}'
DIST = '{http://schemas.android.com/apk/distribution}'
PACKAGE = 'com.cyberbasslord.lightforge'
QUICK_META = PACKAGE + '.QUICK_ONLY'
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


def web_version(quick_only=False, cues=False):
    # Keep the baseline reproducible and bind cache keys to the candidate.
    old = json.loads((ROOT / 'version.json').read_text())
    js = (ROOT / 'web/version.js').read_text()
    old_json = json.dumps(old, separators=(',', ':'))
    require(js.count(old_json) == 1, 'Stale version.js')
    js = js.replace(old_json, json.dumps(version(), separators=(',', ':')))
    if quick_only:
        js += '\nglobalThis.LightForgeQuickOnly=true;\n'
    if cues:
        require(quick_only, 'Native cues require Quick Mix')
        js += 'globalThis.LightForgeNativeCues=true;\n'
    return js.encode()


def module(name):
    for model, pack in PACKS.items():
        if name.startswith('analysis/models/' + model + '/') and name.endswith('.onnx'):
            return pack
    return 'base'


def quick_asset(name):
    # Retain only shared rhythm features and text notices alongside the two
    # graphs. Optional checkpoints, model configs and weight shards stay out.
    if name.startswith('analysis/models/'):
        return (name in QUICK_MODELS or name in {MODEL_REGISTRY, 'analysis/models/features.json'}
                or name.endswith(('.txt', '.md')))
    return name != 'analysis/deux-native-identity.json' and not name.lower().endswith('.onnx')


def asset_names(quick_only=False):
    files = apk_archive.distributable_assets(ROOT / 'web')
    if quick_only:
        return {name: path for name, path in files.items() if quick_asset(name)}
    return files


def checked_assets(quick_only=False):
    if not quick_only:
        verify_analysis_assets.verify()
        return asset_names()
    # The source manifest also pins the optional graphs. Quick Mix must be
    # reproducible on a checkout that never downloaded those weights.
    files = asset_names(True)
    manifest = json.loads(files[ASSET_MANIFEST].read_text())
    expected = {'analysis/' + key: pin for key, pin in manifest.items() if quick_asset('analysis/' + key)}
    actual = {name for name in files if name.startswith('analysis/') and name != ASSET_MANIFEST}
    require(QUICK_MODELS <= actual, 'Missing Quick Mix model')
    require(actual == expected.keys(), 'Quick Mix analysis inventory mismatch: ' +
            str(sorted(actual ^ expected.keys())[:8]))
    registry = json.loads(files[MODEL_REGISTRY].read_text())
    for key, name in [('balanced', 'beat-this-small.onnx'), ('frontend', 'beat-this-mel.onnx')]:
        entry = registry[key]
        pin = expected['analysis/models/' + name]
        require(entry['file'] == name and entry['sha256'] == pin['sha256'] and entry['bytes'] == pin['bytes'],
                'Quick Mix model registry mismatch: ' + key)
    for name, pin in expected.items():
        with files[name].open('rb') as stream:
            require(files[name].stat().st_size == pin['bytes']
                    and hashlib.file_digest(stream, 'sha256').hexdigest() == pin['sha256'],
                    'Quick Mix analysis asset changed: ' + name)
    return files


def provider_files():
    card = json.loads(play_runtime.CARD.read_text())
    graph = play_runtime.scnet()
    license_file = PLAY / 'SCNet-LICENSE.txt'
    require(not graph.is_symlink() and bootstrap_native_runtime.matches(graph, card)
            and card['conversion_revision'] in card['url'] and card['release_qualified'] is False,
            'Missing or unverified Advanced graph')
    require(hashlib.sha256(license_file.read_bytes()).hexdigest() == card['license_sha256'],
            'SCNet license changed')
    # Outside the Quick Mix analysis registry. Staging a graph cannot enable a mode.
    return {SCNET: graph, 'licenses/SCNet-LICENSE.txt': license_file, 'providers/scnet.json': play_runtime.CARD}


def generated_assets(files, quick_only, cues=False, unified=False):
    generated = {'version.js': web_version(quick_only, cues)}
    if quick_only:
        if cues:
            index = files['index.html'].read_bytes()
            hook = b'<details class="notice-file" data-notice="licenses/onnxruntime-native-LICENSE.txt">'
            require(index.count(hook) == 1, 'Missing license section')
            generated['index.html'] = index.replace(hook,
                b'<details class="notice-file" data-notice="licenses/native-cues.txt">'
                b'<summary>Android NDK and C++ runtime</summary></details>' + hook)
        if unified:
            generated['index.html'] = generated['index.html'].replace(hook,
                b'<details class="notice-file" data-notice="licenses/SCNet-LICENSE.txt">'
                b'<summary>SCNet by starrytong, ONNX conversion by audiojs</summary></details>' + hook)
        # The analyzer hashes this manifest for cache identity. Describe only
        # packaged analysis files, including the exact trimmed registry bytes.
        def encode(value):
            return (json.dumps(value, sort_keys=True, indent=2) + '\n').encode()
        registry = json.loads(files[MODEL_REGISTRY].read_text())
        data = encode({key: registry[key] for key in ('balanced', 'frontend')})
        pins = json.loads(files[ASSET_MANIFEST].read_text())
        shipped = {key: pin for key, pin in pins.items() if 'analysis/' + key in files}
        shipped[MODEL_REGISTRY.removeprefix('analysis/')] = {
            'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest()}
        generated.update({MODEL_REGISTRY: data, ASSET_MANIFEST: encode(shipped)})
    return generated


def stage_quick_assets(files, destination):
    # Never copy optional weights, even temporarily. This runs inside the
    # unpublished staging directory and verifies both copies before promotion.
    require('index.html' in files and 'version.js' in files, 'Incomplete Quick Mix web assets')
    identities = {name: apk_archive.file_identity(path) for name, path in files.items()}
    for name, path in files.items():
        target = destination / name
        target.parent.mkdir(parents=True, exist_ok=True)
        size, digest = apk_archive.copy_asset(path, target)
        with path.open('rb') as source, target.open('rb') as staged:
            require(size == identities[name][2] == target.stat().st_size
                    and hashlib.file_digest(source, 'sha256').hexdigest() == digest
                    and hashlib.file_digest(staged, 'sha256').hexdigest() == digest,
                    'Quick Mix staging mismatch: ' + name)
    require(asset_names(True).keys() == files.keys() == apk_archive.distributable_assets(destination).keys()
            and all(apk_archive.file_identity(path) == identities[name] for name, path in files.items()),
            'Quick Mix source inventory changed during staging')


def checked_manifest(quick_only=False, unified=False):
    manifest = ET.parse(ROOT / 'android/AndroidManifest.xml')
    root = manifest.getroot()
    require(root.attrib.pop('package') == PACKAGE, 'Application ID changed')
    sdk = root.find('uses-sdk')
    require(sdk.get(NS + 'minSdkVersion') == '26' and sdk.get(NS + 'targetSdkVersion') == '36',
            'Unexpected source SDK levels')
    root.remove(sdk)  # AGP supplies namespace, version and SDK metadata.
    app = root.find('application')
    require(app is not None and all(m.get(NS+'name') != QUICK_META for m in app.findall('meta-data')),
            'Quick Mix mode must be selected by the Play build')
    if quick_only:
        keep = {'.MovieRenderService'}
        if unified:
            keep.add('.AnalysisService')
        for service in app.findall('service'):
            if service.get(NS+'name') in {'.AnalysisService', '.StudioLookaheadService'} - keep:
                app.remove(service)
        require(sorted(s.get(NS+'name') for s in app.findall('service')) == sorted(keep),
                'Unexpected Quick Mix service declarations')
        ET.SubElement(app, 'meta-data', {NS+'name': QUICK_META, NS+'value': 'true'})
    ET.register_namespace('android', NS[1:-1])
    return manifest


def stage(quick_only=False, cues=False, unified=False, qa=False):
    require(not unified or quick_only and cues, 'Unified build requires native Quick Mix')
    files = checked_assets(quick_only)
    bootstrap_native_runtime.prepare(check=True)
    version()
    require(not qa or unified, 'QA must match the unified candidate')
    targets = {'base': PLAY / 'build/staged-qa' if qa else UNIFIED_STAGED if unified else CUE_STAGED if cues else QUICK_STAGED if quick_only else STAGED}
    if not quick_only:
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
        if quick_only:
            stage_quick_assets(files, staged)
        else:
            apk_archive.stage_assets(ROOT / 'web', staged)
        if unified:
            for name, provider in provider_files().items():
                (staged / name).parent.mkdir(parents=True, exist_ok=True)
                apk_archive.copy_asset(provider, staged / name)
        for name, data in generated_assets(files, quick_only, cues, unified).items():
            (staged / name).write_bytes(data)
        manifest = checked_manifest(quick_only, unified)
        if qa:
            manifest.find('application').set(NS+'label', 'LightForge QA')
        manifest.write(base / 'AndroidManifest.xml', encoding='utf-8', xml_declaration=True)
        runtime = bootstrap_native_runtime.DEST
        shutil.copyfile(runtime / 'classes.jar', base / 'classes.jar')
        bootstrap_native_runtime.prepare(check=True, stage=base / 'jni')
        if cues:
            native_cues.stage(base / 'jni')
            shutil.copyfile(native_cues.notice(), staged / 'licenses/native-cues.txt')
        for name in files:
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
    print('Staged offline candidate', version()['name'], 'Unified qualification' if unified else 'Quick Mix only' if quick_only else 'full')


def check_bundle_manifest(dump, quick_only=False, unified=False):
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
    markers = [m.get(NS+'value') for m in base.findall('application/meta-data') if m.get(NS+'name') == QUICK_META]
    require(markers == (['true'] if quick_only else []), 'Native Quick Mix flag mismatch')
    for name in ('INTERNET', 'REQUEST_IGNORE_BATTERY_OPTIMIZATIONS', 'MANAGE_EXTERNAL_STORAGE'):
        require('android.permission.' + name not in permissions, 'Unexpected permission ' + name)
    if quick_only:
        services = base.findall('application/service')
        expected_services = checked_manifest(True, unified).findall('application/service')
        def identity(service):
            name = service.get(NS+'name', '')
            # bundletool renders Android's two symbolic flags as a numeric bitmask.
            flags = service.get(NS+'foregroundServiceType', '')
            if flags in ('dataSync|mediaProcessing', 'mediaProcessing|dataSync'):
                flags = '0x00002001'
            return (name.removeprefix(PACKAGE), service.get(NS+'exported'),
                    service.get(NS+'process'), service.get(NS+'stopWithTask'), flags)
        require(sorted(map(identity, services)) == sorted(map(identity, expected_services)),
                'Unexpected services or attributes for MovieRenderService / AnalysisService')
        return
    for pack in PACKS.values():
        manifest = ET.fromstring(dump(pack))
        element = manifest.find(DIST + 'module')
        require(manifest.get('split') == pack and element is not None
                and element.get(DIST+'type') == 'ai-pack'
                and element.find(DIST+'delivery/'+DIST+'install-time') is not None,
                'Missing install-time AI pack ' + pack)


def validate_payload(path, quick_only=False, cues=False, unified=False):
    require(not unified or quick_only and cues, 'Unified build requires native Quick Mix')
    source = checked_assets(quick_only)
    if cues:
        source['licenses/native-cues.txt'] = native_cues.notice()
    if unified:
        source.update(provider_files())
    expected = {module(k) + '/assets/' + k: p for k, p in source.items()}
    generated = {'base/assets/' + name: data for name, data in generated_assets(source, quick_only, cues, unified).items()}
    native = json.loads((ROOT / 'android/native-runtime.json').read_text())
    libraries = {'base/lib/' + k[4:]: v for k, v in native['files'].items() if k.startswith('jni/')}
    if cues:
        for abi, sha in native_cues.pins().items():
            libraries[f'base/lib/{abi}/{native_cues.LIBRARY}'] = {'sha256': sha}
    sizes = {'base': 0} if quick_only else {k: 0 for k in ['base', *PACKS.values()]}
    with zipfile.ZipFile(path) as z:
        files = [i for i in z.infolist() if not i.is_dir()]
        names = {f.filename for f in files}
        require(len(files) == len(names), 'Duplicate bundle entry')
        require('base/dex/classes.dex' in names and 'BundleConfig.pb' in names, 'Invalid bundle')
        if quick_only:
            require({k for k in names if k.endswith('/manifest/AndroidManifest.xml')}
                    == {'base/manifest/AndroidManifest.xml'}
                    and not any(k.split('/', 1)[0] in PACKS.values() for k in names),
                    'Quick Mix must contain only the base module')
            require({k for k in names if k.lower().endswith('.onnx')}
                    == {'base/assets/' + k for k in (QUICK_MODELS | ({SCNET} if unified else set()))},
                    'Unexpected Quick Mix model set')
        assets = {k for k in names if '/assets/' in k}
        require(assets == set(expected), 'Unexpected asset layout: ' + str(sorted(assets ^ set(expected))[:8]))
        require({k for k in names if k.endswith('.so')} == set(libraries), 'Unexpected native libraries')
        if unified:
            require({name.split('/')[2] for name in libraries} == UNIFIED_ABIS, 'Unexpected unified ABI set')
        model_bytes = sum(i.file_size for i in files if i.filename.lower().endswith('.onnx'))
        cue_bytes = sum(i.file_size for i in files if i.filename.endswith('/' + native_cues.LIBRARY))
        if quick_only:
            play_qualification.check_sizes(path.stat().st_size, model_bytes, cue_bytes)
        for item in files:
            k = item.filename
            owner = k.split('/', 1)[0]
            if owner in sizes:
                sizes[owner] += item.file_size
            if owner in PACKS.values():
                require(k in expected or k in {owner+'/manifest/AndroidManifest.xml', owner+'/assets.pb'}, 'Extra pack entry ' + k)
            if k in expected:
                if k in generated:
                    require(z.read(k) == generated[k], 'Generated asset mismatch ' + k)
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
    require(sizes['base'] < BASE_LIMIT and all(size < PACK_LIMIT for key, size in sizes.items() if key != 'base')
            and sum(sizes.values()) < 4_000_000_000, 'Local size budget exceeded')
    report = {'uncompressed_module_bytes': sizes, 'assets': len(expected), 'native_libraries': len(libraries)}
    report.update(onnx_bytes=model_bytes, native_cue_bytes=cue_bytes,
                  abis=sorted({k.split('/')[2] for k in libraries}))
    if quick_only:
        report.update(quick_only=not unified, models=sorted(QUICK_MODELS | ({SCNET} if unified else set())))
    if unified:
        report.update(unified=True, available_modes=['quick'], advanced_qualified=False)
    if cues:
        report.update(native_cues=True, ndk=native_cues.NDK)
    return report


def verify(path, jar, quick_only=False, cues=False, unified=False):
    def run(*args):
        return subprocess.check_output(['java', '-Xmx2g', '-jar', str(jar), *args,
                                        '--bundle=' + str(path)], text=True)
    run('validate')
    check_bundle_manifest(lambda m: run('dump','manifest','--module='+m), quick_only, unified)
    require('PAGE_ALIGNMENT_16K' in run('dump','config'), 'Missing 16 KB page alignment')
    report = validate_payload(path, quick_only, cues, unified)
    report.update(play_qualification.identity(path, ROOT))
    with path.open('rb') as f:
        report.update(sha256=hashlib.file_digest(f, 'sha256').hexdigest(), version=version(),
                      bytes=path.stat().st_size, target_sdk=36, bundletool='passed')
    print(json.dumps(report, indent=2))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest='action', required=True)
    stage_args = sub.add_parser('stage')
    args = sub.add_parser('verify')
    for action in (stage_args, args):
        modes = action.add_mutually_exclusive_group()
        modes.add_argument('--unified', action='store_true', help='Unified developer build with Quick Mix active')
        modes.add_argument('--native-cues', action='store_true', help='Quick Mix with the optional C++20 attack detector')
        modes.add_argument('--quick-only', action='store_true', help='Quick Mix only, without optional analysis models or AI packs')
    args.add_argument('bundle', type=Path)
    args.add_argument('--bundletool', type=Path, required=True)
    opts = parser.parse_args()
    flags = (opts.quick_only or opts.native_cues or opts.unified, opts.native_cues or opts.unified, opts.unified)
    if opts.action == 'stage':
        stage(*flags)
    else:
        verify(opts.bundle, opts.bundletool, *flags)

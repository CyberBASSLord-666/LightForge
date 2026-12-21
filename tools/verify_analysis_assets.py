#!/usr/bin/env python3
"""Validate all pinned analysis sources, including retained research assets."""
from pathlib import Path
import hashlib, json

ROOT = Path(__file__).resolve().parents[1]

def native_deux_identity(root):
    """Source inputs outside web/analysis that can change a native passage."""
    java = 'android/src/com/cyberbasslord/lightforge/'
    paths = ['android/native-runtime.json', 'web/background/native-deux.js'] + [
        java + name + '.java' for name in (
            'NativeDeux', 'NativeDeuxTransform', 'NativeExecutionPolicy',
            'NativePassagePolicy', 'NativePassageTask', 'StudioPairPolicy',
            'StudioLookahead', 'StudioLookaheadService', 'StudioLookaheadFiles',
        )
    ]
    return {'version': 1, 'sources': {
        name: hashlib.sha256((root / name).read_bytes()).hexdigest() for name in paths
    }}

def verify():
    base = ROOT / 'web/analysis'
    manifest = json.loads((base / 'ASSET_MANIFEST.json').read_text())
    actual = {p.relative_to(base).as_posix() for p in base.rglob('*')
              if p.is_file() and p.name != 'ASSET_MANIFEST.json'
              and not any(x.startswith('.') or x == '__pycache__' for x in p.relative_to(base).parts)}
    if actual != set(manifest):
        raise RuntimeError('Analysis inventory mismatch. Missing: ' + str(sorted(set(manifest)-actual))
                           + '; unexpected: ' + str(sorted(actual-set(manifest)))
                           + '. Reproduce the pinned models using BUILD.md.')
    # A new application release may read an earlier release's native stems.
    # Never change the separator code, scheduler or runtime without also
    # changing the component digest that scopes those cached outputs.
    if 'deux-native-identity.json' in manifest:
        if json.loads((base / 'deux-native-identity.json').read_text()) != native_deux_identity(ROOT):
            raise RuntimeError('Native Deux inputs changed. Refresh the native identity and analysis manifest.')
    elif 'analyzer.js' in manifest:
        raise RuntimeError('Missing native Deux cache identity.')
    # The outer asset list is not permission to ship obsolete model graphs.
    # Each converter's own manifest defines the complete executable graph set.
    for model in ['deux', 'game']:
        directory = base / 'models' / model
        registry = json.loads((directory / 'manifest.json').read_text())
        expected_graphs = {name for name in registry['files'] if name.endswith('.onnx')}
        actual_graphs = {p.relative_to(directory).as_posix() for p in directory.rglob('*.onnx') if p.is_file()}
        if not expected_graphs or actual_graphs != expected_graphs:
            raise RuntimeError('Model graph inventory mismatch for ' + model
                               + '. Missing: ' + str(sorted(expected_graphs-actual_graphs))
                               + '; unexpected: ' + str(sorted(actual_graphs-expected_graphs))
                               + '. Keep historical benchmark models outside web/analysis.')
        for name, identity in registry['files'].items():
            relative = 'models/' + model + '/' + name
            # Regenerating the outer inventory must not silently repin model
            # weights or converter inputs. Each model owns its exact bytes.
            if relative not in manifest or manifest[relative] != identity:
                raise RuntimeError('Analysis inventory contradicts pinned model identity: ' + relative)
    for name, expected in manifest.items():
        path = base / name
        with path.open('rb') as stream:
            digest = hashlib.file_digest(stream, 'sha256').hexdigest()
        if path.stat().st_size != expected['bytes'] or digest != expected['sha256']:
            raise RuntimeError('Analysis asset differs from the release manifest: ' + name)
    return len(manifest)

if __name__ == '__main__':
    print('Verified', verify(), 'pinned analysis source assets.')

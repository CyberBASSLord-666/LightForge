"""Restore only the 32 missing generated ONNX graphs from the pinned official APK."""
from pathlib import Path
import hashlib
import json
import os
import sys
import tempfile
import zipfile

from verify_analysis_assets import verify

ROOT = Path(__file__).resolve().parents[1]
BASELINE = '38053965e03c1ef1afd73de718acf46007cae396ed38cb70ab234ab90a07c646'
APK_BYTES = 1204302368


def digest(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def restore(apk):
    if apk.stat().st_size != APK_BYTES or digest(apk) != BASELINE:
        raise ValueError('Expected the published LightForge 2.4.6 APK')
    root = ROOT / 'web/analysis'
    manifest = json.loads((root / 'ASSET_MANIFEST.json').read_text())
    count = 0
    with zipfile.ZipFile(apk) as z:
        for family in ('game', 'deux'):
            folder = root / 'models' / family
            if folder.resolve() != folder:
                raise ValueError('Model directory cannot be a symlink')
            spec = json.loads((folder / 'manifest.json').read_text())
            for name, identity in spec['files'].items():
                if not name.endswith('.onnx'):
                    continue
                if Path(name).name != name or manifest[f'models/{family}/{name}'] != identity:
                    raise ValueError('Model pin mismatch ' + name)
                destination = folder / name
                if destination.is_symlink():
                    raise ValueError('Refusing to follow link ' + name)
                if destination.exists():
                    if digest(destination) != identity['sha256']:
                        raise ValueError('Refusing to replace changed model ' + name)
                    continue
                info = z.getinfo(f'assets/analysis/models/{family}/{name}')
                if info.file_size != identity['bytes']:
                    raise ValueError('Model size changed ' + name)
                with tempfile.TemporaryDirectory(dir=folder) as scratch:
                    temp = Path(scratch) / name
                    with z.open(info) as stream, temp.open('xb') as output:
                        while chunk := stream.read(1024 * 1024):
                            output.write(chunk)
                    if digest(temp) != identity['sha256']:
                        raise ValueError('Different model bytes ' + name)
                    os.link(temp, destination)
                count += 1
    print('Restored', count, 'graphs. Verified', verify(), 'pinned analysis assets.')


if __name__ == '__main__':
    if len(sys.argv) != 2:
        raise SystemExit('Usage: python3 tools/restore_play_models.py LightForge-2.4.6.apk')
    restore(Path(sys.argv[1]))

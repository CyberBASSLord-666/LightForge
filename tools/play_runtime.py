"""Provision Play inputs outside the frozen numerical replay toolchain."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import sys
import tempfile
import time
import urllib.error
import urllib.request

import bootstrap_native_runtime as runtime

SCNET = 'scnet.int8.onnx'
CARD = Path(__file__).resolve().parents[1] / 'play/scnet.json'
CENTRAL = 'https://repo.maven.apache.org/maven2/'
MIRROR = 'https://maven-central.storage-download.googleapis.com/maven2/'


def scnet():
    return runtime.DEST.parent / 'play' / SCNET


def fetch(item, target):
    """Never retry a bad digest, oversized stream, client error or disk error."""
    if target.is_symlink():
        raise ValueError('Unsafe dependency location')
    if runtime.matches(target, item):
        return
    target.parent.mkdir(parents=True, exist_ok=True)
    original = item['url']
    sources = [original]
    if original.startswith(CENTRAL):
        sources.append(MIRROR + original[len(CENTRAL):])
    deadline = time.monotonic() + 600
    for attempt in range(4):
        url = sources[attempt % len(sources)]
        try:
            with tempfile.TemporaryDirectory(dir=target.parent) as folder:
                temp = Path(folder) / 'download'
                size = 0
                digest = hashlib.sha256()
                with urllib.request.urlopen(url, timeout=90) as response, temp.open('xb') as out:
                    while chunk := response.read(min(1 << 20, item['bytes'] - size + 1)):
                        size += len(chunk)
                        if size > item['bytes'] or time.monotonic() > deadline:
                            raise ValueError('Download bound exceeded for ' + target.name)
                        digest.update(chunk)
                        out.write(chunk)
                    out.flush()
                    os.fsync(out.fileno())
                if size != item['bytes'] or digest.hexdigest() != item['sha256']:
                    raise ValueError('Dependency integrity failure for ' + target.name)
                os.replace(temp, target)
                return
        except (urllib.error.URLError, TimeoutError, ConnectionError) as exc:
            delay = 2 ** (attempt + 1)
            if isinstance(exc, urllib.error.HTTPError):
                exc.close()
                if exc.code not in (408, 429, 500, 502, 503, 504):
                    raise
                retry = (exc.headers or {}).get('Retry-After', '')
                if retry.isdigit() and len(sources) == 1:
                    delay = max(delay, int(retry))
            if attempt == 3 or delay > 90 or time.monotonic() + delay >= deadline:
                raise
            print(f'{target.name} download failed ({exc}). Retrying in {delay}s.', file=sys.stderr)
            time.sleep(delay)


def prepare(unified):
    manifest = json.loads(runtime.MANIFEST.read_text())
    for key in ('android', 'host'):
        item = manifest[key]
        fetch(item, runtime.DEST / item['name'])
    runtime.prepare()  # Independently recheck both archives and every extracted library.
    if unified:
        fetch(json.loads(CARD.read_text()), scnet())


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--unified', action='store_true')
    prepare(parser.parse_args().unified)

"""Build an isolated arm64 test application and compare it to the verified unified AAB."""
from pathlib import Path
import hashlib
import json
import os
import secrets
import subprocess
import tempfile
import zipfile

import play_bundle as b
import play_qualification as gate

ROOT = b.ROOT
BUILD = ROOT / 'build/play'
OUT = BUILD / 'qa'
APK = ROOT / 'play/app/build/qa/outputs/apk/release/app-release-unsigned.apk'
BUNDLE = ROOT / 'play/app/build/unified/outputs/bundle/release/app-release.aab'
QA = b.PACKAGE + '.qa'


def sha(path):
    with path.open('rb') as data:
        return hashlib.file_digest(data, 'sha256').hexdigest()


def same_inputs(apk, bundle):
    with zipfile.ZipFile(apk) as a, zipfile.ZipFile(bundle) as z:
        expected = {}
        for name in z.namelist():
            if name.startswith(('base/assets/', 'base/lib/arm64-v8a/', 'base/dex/')):
                expected[name.removeprefix('base/').removeprefix('dex/')] = name
        actual = [k for k in a.namelist() if k.startswith(('lib/', 'assets/')) or k.endswith('.dex')]
        if set(actual) != expected.keys() or len(actual) != len(expected) or 'classes.dex' not in expected:
            raise ValueError('Unexpected QA inventory')
        for name in actual:
            with a.open(name) as left, z.open(expected[name]) as right:
                if hashlib.file_digest(left, 'sha256').digest() != hashlib.file_digest(right, 'sha256').digest():
                    raise ValueError('QA difference in ' + name)
        return len(actual)


def main():
    tools = Path(os.environ['ANDROID_HOME']) / 'build-tools/35.0.0'
    OUT.mkdir(parents=True, exist_ok=True)
    verified = OUT / 'verified.json'
    verified.unlink(missing_ok=True)
    receipt = gate.strict_loads((BUILD / 'unified/verified.json').read_bytes())
    binding = gate.identity(BUNDLE, ROOT)
    if (not receipt.get('unified') or receipt['sha256'] != sha(BUNDLE)
            or any(receipt.get(k) != v for k, v in binding.items())):
        raise ValueError('Rebuild the unified AAB from this exact commit first')
    b.stage(quick_only=True, cues=True, unified=True, qa=True)
    subprocess.run(['play/gradlew','-p','play','--no-daemon','--console','plain',
                    '-PlightforgeQuickOnly=true','-PlightforgeNativeCues=true',
                    '-PlightforgeUnified=true','-PlightforgeQa=true',':app:assembleRelease'], cwd=ROOT, check=True)
    with tempfile.TemporaryDirectory(dir=OUT) as scratch:
        temp = Path(scratch)
        signed = temp / 'LightForge-QA.apk'
        # Throwaway key. No production key path, signing identity or password is read.
        env = dict(os.environ, LF_QA_PASSWORD=secrets.token_urlsafe(32))
        key = temp / 'qa.p12'
        subprocess.run(['keytool','-genkeypair','-keystore',key,'-storepass:env','LF_QA_PASSWORD',
                        '-keyalg','RSA','-keysize','3072','-validity','365','-alias','qa',
                        '-dname','CN=LightForge QA'], env=env, check=True)
        subprocess.run([tools/'apksigner','sign','--ks',key,'--ks-pass','env:LF_QA_PASSWORD',
                        '--out',signed,APK], env=env, check=True)
        subprocess.run([tools/'apksigner','verify','--verbose',signed], check=True)
        subprocess.run([tools/'zipalign','-c','-P','16','4',signed], check=True)
        badging = subprocess.check_output([tools/'aapt2','dump','badging',signed], text=True)
        expected = [f"package: name='{QA}' versionCode='{b.version()['code']}' versionName='{b.version()['name']}'",
                    "application-label:'LightForge QA'", "targetSdkVersion:'36'",
                    f"launchable-activity: name='{b.PACKAGE}.MainActivity'"]
        if not all(value in badging for value in expected) or 'android.permission.INTERNET' in badging:
            raise ValueError('Unsafe test package identity or permission')
        same = same_inputs(signed, BUNDLE)
        if gate.revision(ROOT) != binding['source_commit'] or sha(BUNDLE) != receipt['sha256']:
            raise ValueError('Build inputs changed')
        binding.update(schema='lightforge.play.qa-apk.v1', package=QA, version=b.version(), abi='arm64-v8a',
                       target_sdk=36, bundle_sha256=receipt['sha256'], matched_payload_files=same,
                       sha256=sha(signed), bytes=signed.stat().st_size, apk_badging=badging)
        record = temp/'verified.json'
        record.write_text(json.dumps(binding, indent=2)+'\n')
        signed.replace(OUT / signed.name)
        record.replace(verified)
        print('Verified isolated QA build', binding['sha256'])


if __name__ == '__main__':
    main()

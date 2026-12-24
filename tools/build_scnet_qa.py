"""Build an isolated diagnostic APK. Never enables separation in a Play release."""
import hashlib
import json
import os
from pathlib import Path
import secrets
import shutil
import subprocess
import tempfile
from xml.etree import ElementTree as ET
import zipfile

import apk_archive
import play_bundle as b
import play_qualification as gate
import play_runtime
from play_qa import sha

ROOT = b.ROOT
STAGE = b.PLAY / 'build/staged-scnet-qa'
APP = b.PACKAGE + '.scnetdrama'
LABEL = 'LightForge Drama Lab'
OUT = ROOT / 'build/play/scnet-qa'
ABI = 'arm64-v8a'
NATIVE = 'liblightforge_scnet.so'
UNSIGNED = b.PLAY / 'app/build/scnet-qa/outputs/apk/release/app-release-unsigned.apk'


def inject(stage):
    xml = stage/'AndroidManifest.xml'
    doc = ET.parse(xml)
    app = doc.find('application')
    app.set(b.NS+'label', LABEL)
    service = ET.SubElement(app, 'service')
    for key, value in dict(name=b.PACKAGE+'.ScnetService', exported='false', stopWithTask='true',
                           foregroundServiceType='mediaProcessing|dataSync').items():
        service.set(b.NS+key, value)
    doc.write(xml, encoding='utf-8', xml_declaration=True)
    index = stage/'assets/index.html'
    tag = '<script defer src="privacy.js"></script>'
    html = index.read_text()
    b.require(html.count(tag) == 1, 'Expected one script insertion point')
    index.write_text(html.replace(tag, tag+'<script defer src="engine/scnet-dynamics.js"></script>'
                                  '<script defer src="scnet-qa.js"></script>'))
    metrics = ROOT/'qa/show-comparison/arrangement-metrics.cjs'
    (stage/'assets/scnet-qa.js').write_bytes(metrics.read_bytes() + b'\n' + (b.PLAY/'scnet-qa.js').read_bytes())
    engine = stage/'assets/engine'
    (engine/'scnet-dynamics.js').write_bytes((b.PLAY/'scnet-arc.js').read_bytes() + b'\n'
                                             + (b.PLAY/'scnet-dynamics.js').read_bytes())

    # Bind only this QA copy. Refuse to silently miss or duplicate a hook
    # when the shared compiler changes. Production sources stay untouched.
    def replace_once(name, marker, replacement):
        path = engine/name
        code = path.read_text()
        b.require(code.count(marker) == 1, 'Missing or ambiguous QA insertion in '+name)
        path.write_text(code.replace(marker, replacement))

    marker = "    show.synchronization=measured(timing,"
    replace_once('show-engine.js', marker,
                 '    if(music.scnet?.backingProfile!==undefined||music.scnet?.arrangement!==undefined)root.ScnetDynamics.apply(show,music);\n'+marker)
    marker = "'show-engine.js','take-selection.js');"
    replace_once('worker.js', marker, marker+"\nimportScripts('scnet-dynamics.js');")
    replace_once('worker.js', 'const chosen=TakeSelection.select(', 'const chosen=ScnetDynamics.select(')


def stage():
    import scnet_native
    b.stage(quick_only=True, cues=True, unified=True, qa=True)
    original = b.PLAY/'build/staged-qa'
    if STAGE.exists():
        b.require(STAGE.resolve() == STAGE and (STAGE/'.lightforge-stage').is_file(), 'Unsafe staging folder')
        shutil.rmtree(STAGE)
    shutil.copytree(original, STAGE)
    inject(STAGE)
    scnet_native.stage(STAGE/'jni')


def inventory(path, source):
    import scnet_native
    assets = {'assets/'+p.relative_to(STAGE/'assets').as_posix(): p for p in (STAGE/'assets').rglob('*') if p.is_file()}
    libs = {'lib/'+ABI+'/'+p.name: p for p in (STAGE/'jni'/ABI).glob('*.so')}
    pins = json.loads((ROOT/'android/native-runtime.json').read_text())['files']
    expected = {'lib/'+k[4:]:v['sha256'] for k,v in pins.items() if k.startswith('jni/'+ABI+'/')}
    expected['lib/'+ABI+'/'+b.native_cues.LIBRARY] = b.native_cues.pins()[ABI]
    expected['lib/'+ABI+'/'+NATIVE] = scnet_native.pins()[ABI]
    b.require(set(libs) == set(expected), 'Unexpected native library list')
    with zipfile.ZipFile(path) as a:
        names = a.namelist()
        b.require(len(set(names)) == len(names) and 'classes.dex' in names, 'Invalid QA inventory')
        b.require(set(n for n in names if n.startswith(('lib/', 'assets/'))) == set(assets) | set(libs),
                  'APK inventory diverged from stage')
        for n, p in {**assets, **libs}.items():
            with a.open(n) as f:
                digest = hashlib.file_digest(f, 'sha256').hexdigest()
            b.require(digest == sha(p) and digest == expected.get(n, digest), 'Unexpected APK bytes '+n)
            if n in libs:
                with a.open(n) as f:
                    apk_archive.verify_elf_page_alignment(f)
        graphs = {k:sha(p) for k,p in assets.items() if k.endswith('.onnx')}
        b.require(set(graphs) == {'assets/'+n for n in b.QUICK_MODELS | {b.SCNET}}, 'Unexpected models')
        b.require(graphs['assets/'+b.SCNET] == json.loads(play_runtime.CARD.read_text())['sha256'], 'Wrong graph')
        return dict(schema='lightforge.scnet-qa.v1', source_commit=source, package=APP,
                    version=b.version(), version_line='play/version.json', abi=ABI, target_sdk=36,
                    sha256=sha(path), bytes=path.stat().st_size, assets=len(assets),
                    dex_sha256=hashlib.sha256(a.read('classes.dex')).hexdigest(),
                    analysis_manifest_sha256=sha(assets['assets/'+b.ASSET_MANIFEST]), model_sha256=graphs,
                    libraries=expected, production_qualified=False)


def assemble():
    subprocess.run(['play/gradlew','-p','play','--no-daemon','--console','plain',
                    '-PlightforgeQuickOnly=true','-PlightforgeNativeCues=true',
                    '-PlightforgeUnified=true','-PlightforgeQa=true','-PlightforgeScnetQa=true',
                    ':app:assembleRelease'], cwd=ROOT, check=True)


def sign_and_verify(key, password, source):
    tools = Path(os.environ['ANDROID_HOME'])/'build-tools/35.0.0'
    env = dict(os.environ, LF_QA_PASSWORD=password)
    with tempfile.TemporaryDirectory(dir=OUT) as temp:
        apk = Path(temp)/'LightForge-SCNet-QA.apk'
        subprocess.run([tools/'apksigner','sign','--ks',key,'--ks-pass','env:LF_QA_PASSWORD',
                        '--out',apk,UNSIGNED], env=env, check=True)
        subprocess.run([tools/'apksigner','verify','--verbose',apk],check=True)
        subprocess.run([tools/'zipalign','-c','-P','16','4',apk],check=True)
        badging = subprocess.check_output([tools/'aapt2','dump','badging',apk],text=True)
        b.require(all(v in badging for v in [f"package: name='{APP}' versionCode='{b.version()['code']}' versionName='{b.version()['name']}'",
                    f"application-label:'{LABEL}'", "targetSdkVersion:'36'", f"launchable-activity: name='{b.PACKAGE}.MainActivity'"])
                  and 'android.permission.INTERNET' not in badging, 'Wrong APK identity or permissions')
        tree = subprocess.check_output([tools/'aapt2','dump','xmltree',apk,'--file','AndroidManifest.xml'],text=True)
        service_nodes = [s.split('E: ',1)[0] for s in tree.split('E: service')[1:]]
        b.require(len([s for s in service_nodes if 'ScnetService' in s and 'exported' in s
                       and any('exported' in line and line.strip().endswith(('=false','=0x0'))
                               for line in s.splitlines())]) == 1, 'SCNet service not private')
        receipt = inventory(apk, source)
        receipt['badging'] = badging
        b.require(gate.revision(ROOT) == source, 'Build inputs changed')
        record = Path(temp)/'verified.json'
        record.write_text(json.dumps(receipt,indent=2)+'\n')
        apk.replace(OUT/apk.name)
        record.replace(OUT/record.name)
        print('Verified experimental QA APK', receipt['sha256'])


def main():
    import fcntl
    OUT.mkdir(parents=True,exist_ok=True)
    with (OUT.parent/'.lock').open('a') as lock, tempfile.TemporaryDirectory(dir=OUT) as scratch:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        source = gate.revision(ROOT)
        (OUT/'verified.json').unlink(missing_ok=True)
        subprocess.run(['python3','tools/play_runtime.py','--unified'], cwd=ROOT, check=True)
        stage()
        assemble()
        password = secrets.token_urlsafe(32)
        key = Path(scratch)/'test.p12'
        subprocess.run(['keytool','-genkeypair','-keystore',key,'-storepass:env','LF_QA_PASSWORD',
                        '-keyalg','RSA','-keysize','3072','-validity','365','-alias','qa',
                        '-dname','CN=LightForge Drama Lab'], env=dict(os.environ,LF_QA_PASSWORD=password),check=True)
        sign_and_verify(key,password,source)


if __name__ == '__main__':
    main()

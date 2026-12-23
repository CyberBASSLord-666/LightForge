"""Build the optional Quick Mix cue library with the pinned Android NDK."""
import hashlib
import json
import os
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]
NATIVE = ROOT / 'play/native'
NDK = '28.2.13676358'
ABIS = {'arm64-v8a': 'aarch64-linux-android', 'armeabi-v7a': 'armv7a-linux-androideabi',
        'x86': 'i686-linux-android', 'x86_64': 'x86_64-linux-android'}
LIBRARY = 'liblightforge_cues.so'


def toolchain():
    ndk = Path(os.environ.get('ANDROID_NDK_HOME') or
               Path(os.environ['ANDROID_HOME']) / 'ndk' / NDK)
    if f'Pkg.Revision = {NDK}' not in (ndk / 'source.properties').read_text().splitlines():
        raise ValueError('Expected Android NDK ' + NDK)
    return ndk


def notice():
    path = toolchain() / 'toolchains/llvm/prebuilt/linux-x86_64/NOTICE'
    if hashlib.sha256(path.read_bytes()).hexdigest() != 'f96f763beb66a7ba7a667647fc64c0226ace875e590c831fdd9579ec1c1d91e1':
        raise ValueError('Unexpected Android NDK notice')
    return path


def build(destination):
    ndk = toolchain()
    binaries = ndk / 'toolchains/llvm/prebuilt/linux-x86_64/bin'
    built = {}
    for abi, prefix in ABIS.items():
        dest = destination / abi / LIBRARY
        dest.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run([binaries / (prefix + '26-clang++'), '-std=c++20', '-O3', '-Wall',
                        '-ffunction-sections', '-fdata-sections', '-flto', '-Wl,--gc-sections,--icf=safe',
                        '-Wextra', '-Werror', '-fvisibility=hidden', '-ffp-contract=off',
                        '-ffile-prefix-map=' + str(ndk) + '=/ndk', '-fPIC', '-shared',
                        '-static-libstdc++', '-Wl,--exclude-libs,ALL', '-Wl,-z,max-page-size=16384',
                        '-Wl,-z,relro,-z,now,-z,defs', '-Wl,-soname,' + LIBRARY, '-s',
                        'cues.cpp', 'jni.cpp', '-o', dest.resolve()], cwd=NATIVE, check=True)
        built[abi] = hashlib.sha256(dest.read_bytes()).hexdigest()
    return built


def pins():
    obj = json.loads((NATIVE / 'runtime.json').read_text())
    if obj['ndk'] != NDK or set(obj['sha256']) != set(ABIS):
        raise ValueError('Incomplete C++ runtime pins')
    return obj['sha256']


def stage(destination):
    if build(destination) != pins():
        raise ValueError('Native cue library differs from reviewed C++ build')

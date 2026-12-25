"""Build the unified candidate's SCNet JNI adapter against the pinned mobile ORT."""
import hashlib
import json
from pathlib import Path
import re
import subprocess
import tempfile
import zipfile

import apk_archive
import bootstrap_native_runtime as runtime
from native_cues import ABIS, NATIVE, NDK, toolchain

LIBRARY = 'liblightforge_scnet.so'
MANIFEST = NATIVE / 'scnet-runtime.json'
HEADERS = {'onnxruntime_' + name + '.h' for name in
           ('c_api', 'cxx_api', 'cxx_inline', 'ep_c_api', 'float16')}


def config():
    review = json.loads(MANIFEST.read_text())
    ort = json.loads(runtime.MANIFEST.read_text())
    if (review['ndk'] != NDK or review['onnxruntime'] != ort['version']
            or review['aar_sha256'] != ort['android']['sha256']
            or set(review['headers']) != HEADERS):
        raise ValueError('SCNet toolchain differs from the reviewed build')
    return review, ort


def pins():
    values = config()[0]['sha256']
    if set(values) != set(ABIS) or any(not re.fullmatch('[a-f0-9]{64}', x) for x in values.values()):
        raise ValueError('Incomplete SCNet JNI pins')
    return values


def headers(folder):
    review, ort = config()
    aar = runtime.DEST / ort['android']['name']
    if not runtime.matches(aar, ort['android']):
        raise ValueError('Missing or changed ONNX Runtime AAR')
    folder.mkdir()
    with zipfile.ZipFile(aar) as archive:
        for name, digest in review['headers'].items():
            data = archive.read('headers/' + name)
            if hashlib.sha256(data).hexdigest() != digest:
                raise ValueError('Unreviewed ONNX Runtime header ' + name)
            (folder / name).write_bytes(data)


def build(destination, *, verify=False):
    """Link to staged ORT, then publish only after checking all ABI outputs."""
    destination = Path(destination).resolve()
    files = config()[1]['files']
    for abi in ABIS:
        library = destination / abi / 'libonnxruntime.so'
        if not runtime.matches(library, files[f'jni/{abi}/libonnxruntime.so']):
            raise ValueError('Missing or changed SCNet link dependency for ' + abi)
    ndk = toolchain()
    binaries = ndk / 'toolchains/llvm/prebuilt/linux-x86_64/bin'
    built = {}
    with tempfile.TemporaryDirectory(dir=destination) as tmp:
        tmp = Path(tmp)
        include = tmp / 'headers'
        headers(include)
        for abi, prefix in ABIS.items():
            output = tmp / abi
            subprocess.run([binaries / (prefix + '26-clang++'), '-std=c++20', '-O3', '-Wall',
                            '-DLF_SCNET_DRUM_TREBLE=1', '-DLF_SCNET_MELODY=1',
                            '-ffunction-sections', '-fdata-sections', '-flto', '-Wl,--gc-sections,--icf=safe',
                            '-Wextra', '-Werror', '-fvisibility=hidden', '-ffp-contract=off',
                            '-ffile-prefix-map=' + str(ndk) + '=/ndk',
                            '-ffile-prefix-map=' + str(include) + '=/ort', '-fPIC', '-shared',
                            '-static-libstdc++', '-Wl,--exclude-libs,ALL', '-Wl,-z,max-page-size=16384',
                            '-Wl,-z,relro,-z,now,-z,defs', '-Wl,-soname,' + LIBRARY, '-s',
                            '-isystem', include, 'cues.cpp', 'evaluation/scnet.cpp', 'scnet_jni.cpp',
                            '-L' + str(destination / abi), '-lonnxruntime', '-o', output],
                           cwd=NATIVE, check=True)
            with output.open('rb') as stream:
                apk_archive.verify_elf_page_alignment(stream)
            built[abi] = runtime.digest(output)
        if verify and built != pins():
            raise ValueError('SCNet JNI library differs from reviewed C++ build')
        for abi in ABIS:
            (tmp / abi).replace(destination / abi / LIBRARY)
    return built


def stage(destination):
    build(destination, verify=True)

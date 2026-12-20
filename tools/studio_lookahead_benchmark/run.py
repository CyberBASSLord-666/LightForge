#!/usr/bin/env python3
"""Compile the stock native Studio runner. Add --run for the full host comparison."""
import argparse
import json
import os
from pathlib import Path
import statistics
import subprocess
import sys
import tempfile
import time
import wave

# Reuse the production verifier's compiler, diagnostic adapter and quality checks.
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from benchmark_deux_execution import (GRAPH_NAMES, ROOT, SOURCE, compile_variant,
                                     host_metadata, profile_fields, read_output, require, sha)

PAIRS = ((1, 2), (3, 4), (5, 6))
AUDIO = ROOT / 'web/demo/glass-castle.wav'
MODELS = ROOT / 'web/analysis/models/deux'
MAIN = 'com.cyberbasslord.lightforge.NativeDeuxExecutionBenchmark'


def verify_assets():
    with wave.open(str(AUDIO), 'rb') as source:
        require((source.getframerate(), source.getnchannels(), source.getsampwidth()) == (44100, 2, 2)
                and source.getnframes() >= 6 * 220500 - 66150 + 573300, 'Incomplete demo WAV')
    manifest = MODELS / 'manifest.json'
    assets = json.loads((ROOT / 'web/analysis/ASSET_MANIFEST.json').read_text())
    require(sha(manifest) == assets['models/deux/manifest.json']['sha256'], 'Unexpected Deux manifest')
    models = json.loads(manifest.read_text())['files']
    require(set(models) == {name + '.onnx' for name in GRAPH_NAMES}, 'Expected 27 original graphs')
    for name, expected in models.items():
        path = MODELS / name
        require(path.stat().st_size == expected['bytes'] and sha(path) == expected['sha256'],
                'Graph integrity failed for ' + name)
    return {'audioSha256': sha(AUDIO), 'modelManifestSha256': sha(manifest)}


def measure(pair, mode, command, work):
    processes = []
    runs = []
    started = time.perf_counter_ns()
    try:
        for index in pair:
            prefix = work / f'{mode}-{index}'
            output, profile, log = (prefix.with_suffix(ext) for ext in ('.f32', '.profile', '.log'))
            start = index * 220500 - 66150
            with log.open('wb') as stream:
                child = subprocess.Popen([*command, str(output), str(start), str(profile)],
                                         cwd=work, stdout=stream, stderr=subprocess.STDOUT)
            processes.append(child)
            runs.append((index, output, profile, log))
            if mode == 'solo':
                child.wait(timeout=1200)
        for child in processes:
            child.wait(timeout=1200)
        elapsed = time.perf_counter_ns() - started
    finally:
        for child in processes:
            if child.poll() is None:
                child.kill()
            child.wait()

    # All validation runs outside the pair timer. Inspect both complete stems,
    # including the context samples the output mix does not consume.
    passages = []
    for child, (index, output, profile, log) in zip(processes, runs):
        lines = log.read_text(errors='replace')
        require(child.returncode == 0, f'Passage {index} failed\n' + lines[-2000:])
        stats = json.loads(lines.splitlines()[-1])
        fields = profile_fields(profile)
        require(fields['temporalBaselineSessionCount'] == fields['frequencyBaselineSessionCount'] == '12',
                'Unexpected nonbaseline execution')
        passages.append({'index': index, 'outputSha256': read_output(output),
                         'peakRssBytes': stats['peakRssBytes'], 'inferenceMillis': float(fields['inferenceWallMs'])})
    print(f'{pair} {mode} {elapsed / 1e9:.3f} s', file=sys.stderr, flush=True)
    return {'mode': mode, 'wallNanos': elapsed, 'passages': passages}


def compare(command, work):
    results = []
    for number, pair in enumerate(PAIRS):
        order = ('concurrent', 'solo') if number % 2 == 0 else ('solo', 'concurrent')
        with tempfile.TemporaryDirectory(dir=work) as directory:
            temp = Path(directory)
            runs = {mode: measure(pair, mode, command, temp) for mode in order}
            for index in pair:
                require((temp / f'solo-{index}.f32').read_bytes() == (temp / f'concurrent-{index}.f32').read_bytes(),
                        f'Float32 mismatch in passage {index}')
            solo, concurrent = (runs[mode]['wallNanos'] for mode in ('solo', 'concurrent'))
            results.append({'indices': pair, 'runs': list(runs.values()),
                            'reductionPercent': 100 * (1 - concurrent / solo)})
    return {'pairs': results, 'allFiniteAndByteIdentical': True,
            'medianPairedReductionPercent': statistics.median(item['reductionPercent'] for item in results)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group()
    group.add_argument('--compile-only', action='store_true', help='Check pinned runtime and compile only (default)')
    group.add_argument('--run', action='store_true', help='Run 12 full model calls and print JSON')
    args = parser.parse_args()
    tools = Path(os.environ.get('LIGHTFORGE_TOOLCHAIN_DIR', ROOT.parent / 'toolchain')).resolve()
    java = Path(os.environ.get('LIGHTFORGE_JAVA_HOME', tools / 'jdk17')).resolve() / 'bin'
    sdk = Path(os.environ.get('ANDROID_SDK_ROOT', tools / 'android-sdk')).resolve()
    runtime = json.loads((ROOT / 'android/native-runtime.json').read_text())
    pin = runtime['host']
    jar = tools / 'onnx' / pin['name']
    require(runtime['version'] == '1.25.1' and jar.stat().st_size == pin['bytes'] and sha(jar) == pin['sha256'],
            'The pinned ONNX Runtime 1.25.1 host JAR is required')
    dependencies = [jar, tools / 'test-json.jar', sdk / 'platforms/android-35/android.jar']
    with tempfile.TemporaryDirectory(prefix='lightforge-studio-pairs-') as temporary:
        work = Path(temporary).resolve()
        try:
            classes, source_hash = compile_variant('stock', SOURCE / 'NativeDeux.java', work, java, dependencies)
        except ValueError:
            print((work / 'stock/compile.log').read_text(), file=sys.stderr)
            raise
        if not args.run:
            print('Compiled NativeDeux and the host runner. No inference was run.')
            return
        classpath = os.pathsep.join(map(str, [classes, *dependencies]))
        command = [str(java / 'java'), '-cp', classpath, MAIN, str(MODELS), str(AUDIO)]
        assets = verify_assets()
        report = {'scope': 'Host CPU only. Elapsed time includes fresh JVM startup and shutdown.',
                  'host': host_metadata(), 'runtimeVersion': runtime['version'], 'runtimeSha256': pin['sha256'],
                  'nativeDeuxSha256': source_hash, **assets, **compare(command, work)}
        require(assets == verify_assets(), 'Inputs changed during measurement')
        print(json.dumps(report, indent=2))


if __name__ == '__main__':
    main()

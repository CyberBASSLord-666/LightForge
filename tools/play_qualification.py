"""Release evidence for the Android candidate. Local development use only."""
import argparse
import hashlib
import json
import math
import re
from pathlib import Path
import subprocess
import zipfile

from host_inference_campaign import strict_loads

ROOT = Path(__file__).resolve().parents[1]
POLICY = ROOT / 'play/qualification.json'
RULES = strict_loads(POLICY.read_bytes())


def check_sizes(aab, onnx, cues):
    limits = RULES['packaging']
    if (not all(type(v) is int for v in (aab, onnx, cues)) or
            not 0 < aab <= limits['aab_max_bytes'] or
            not 0 < onnx <= limits['onnx_max_bytes'] or
            not 0 <= cues < limits['cue_below_bytes']):
        raise ValueError(f'Package budget exceeded (bundle {aab}, ONNX {onnx}, native detector {cues})')


def revision(root):
    def git(*args):
        return subprocess.check_output(['git', *args], cwd=root, text=True).strip()
    if git('status', '--porcelain', '--untracked-files=normal'):
        raise ValueError('Commit the inputs before generating a source-bound build receipt')
    return git('rev-parse', '--verify', 'HEAD^{commit}')


def identity(bundle, root):
    with zipfile.ZipFile(bundle) as z:
        manifest = z.read('base/assets/analysis/ASSET_MANIFEST.json')
        models = {}
        for name in sorted(z.namelist()):
            if name.lower().endswith('.onnx'):
                with z.open(name) as source:
                    models[name] = hashlib.file_digest(source, 'sha256').hexdigest()
    return dict(schema='lightforge.play.bundle.v2', source_commit=revision(root),
                analysis_manifest_sha256=hashlib.sha256(manifest).hexdigest(),
                qualification_policy_sha256=hashlib.sha256(POLICY.read_bytes()).hexdigest(),
                model_sha256=models, version_line='play/version.json')


def android_gaps(mode, runs):
    policy = RULES['android']
    profile = policy['profiles'][mode]
    gaps = []
    counts = {}
    sessions, jobs = set(), set()
    current = None
    consecutive = 0
    if not isinstance(runs, list):
        raise ValueError('Expected Android runs in capture order')
    for row in runs:
        run, session = row.get('run_id'), row.get('process_session')
        if any(type(x) is not str or not x.strip() for x in (run, session)) or run in jobs:
            raise ValueError('Missing session or invalid/repeated Android run ID')
        jobs.add(run)
        key = row['seconds'], row['start']
        if (type(key[0]) is not int or key[0] not in policy['duration_seconds'] or
                key[1] not in ('cold', 'warm')):
            raise ValueError('Invalid Android measurement group')
        for metric in policy['metrics']:
            value = row.get(metric)
            if type(value) not in (float, int) or not math.isfinite(value) or value < 0:
                raise ValueError('Missing or invalid ' + metric)
        positive = ['import_decode_ms', 'analysis_ms', 'cached_ms', 'export_ms',
                    'main_peak_pss_kib', 'app_peak_pss_kib', 'app_peak_rss_kib',
                    'installed_bytes', 'targeted_download_bytes']
        if key[1] == 'cold':
            positive.append('launch_ms')
        if any(row[m] <= 0 for m in positive):
            raise ValueError('Missing Android timing, memory or size evidence')
        if any(type(row[m]) is not int for m in policy['metrics'] if not m.endswith(('_ms', '_percent'))):
            raise ValueError('Non-integral Android counter')
        if (row['preview_frames'] == 0 or row['preview_janky_frames'] > row['preview_frames'] or
                row['main_peak_pss_kib'] > row['app_peak_pss_kib'] or row['thermal_status_peak'] > 6 or
                max(row['battery_start_percent'], row['battery_end_percent']) > 100):
            raise ValueError('Inconsistent Android measurements')
        if key[1] == 'cold':
            if session in sessions:
                raise ValueError('Cold launches require a new process')
            sessions.add(session)
            current, consecutive = (session, key[0]), 0
            counts[key] = 1 + counts.get(key, 0)
        else:
            if current != (session, key[0]):
                raise ValueError('Warm runs must follow the same process and workload')
            consecutive += 1
            counts[key] = max(counts.get(key, 0), consecutive)
    for seconds in policy['duration_seconds']:
        for start, minimum in [('cold', policy['min_cold_runs']), ('warm', policy['min_consecutive_warm_runs'])]:
            if counts.get((seconds, start), 0) < minimum:
                gaps.append(f'{seconds}s {start} needs {minimum} complete runs')
    if not profile['limits']:
        gaps.append(f"{profile['name']} budgets not frozen until {profile['freeze_stage']}")
    else:
        limits = profile['limits']
        budgets = {'launch_ms', 'import_decode_ms', 'analysis_ms', 'cached_ms', 'export_ms',
                   'app_peak_pss_kib', 'app_peak_rss_kib', 'peak_temp_bytes', 'retained_cache_bytes',
                   'installed_bytes', 'targeted_download_bytes', 'janky_ratio', 'thermal_status_peak'}
        if set(limits) != budgets or any(type(n) not in (int, float) or not math.isfinite(n) or n < 0
                                         for n in limits.values()):
            raise ValueError('Incomplete or invalid frozen limits')
        for i, row in enumerate(runs):
            measured = dict(row, janky_ratio=row['preview_janky_frames'] / row['preview_frames'])
            for key in budgets:
                if measured[key] > limits[key]:
                    gaps.append(f'{mode} run {i + 1} exceeds {key}')
    return gaps


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('receipt', type=Path)
    parser.add_argument('bundle', type=Path)
    parser.add_argument('--android', type=Path)
    parser.add_argument('--mode', choices=RULES['android']['profiles'], default='quick')
    args = parser.parse_args()
    receipt = strict_loads(args.receipt.read_bytes())
    expected = identity(args.bundle, ROOT)
    with args.bundle.open('rb') as f:
        expected.update(sha256=hashlib.file_digest(f, 'sha256').hexdigest(),
                        bytes=args.bundle.stat().st_size,
                        version=strict_loads((ROOT / 'play/version.json').read_bytes()))
    if any(receipt.get(k) != v for k, v in expected.items()):
        raise ValueError('Source, version, inventory or AAB digest mismatch')
    with zipfile.ZipFile(args.bundle) as z:
        onnx = sum(i.file_size for i in z.infolist() if i.filename.lower().endswith('.onnx'))
        cues = sum(i.file_size for i in z.infolist() if i.filename.endswith('/liblightforge_cues.so'))
    if (receipt['onnx_bytes'], receipt['native_cue_bytes']) != (onnx, cues):
        raise ValueError('Size evidence mismatch')
    check_sizes(receipt['bytes'], onnx, cues)
    runs = []
    if args.android:
        device = strict_loads(args.android.read_bytes())
        if device['mode'] != args.mode or device['bundle_sha256'] != receipt['sha256']:
            raise ValueError('Android measurements belong to another build or mode')
        if (not isinstance(device.get('device_id'), str) or not device['device_id'].strip()
                or not re.fullmatch('[0-9a-f]{64}', str(device.get('apk_sha256', '')))):
            raise ValueError('Missing Android device or APK digest')
        runs = device['runs']
    gaps = android_gaps(args.mode, runs)
    if args.mode == 'advanced' and receipt.get('advanced_qualified') is not True:
        gaps.append('Advanced lifecycle not qualified')
    print(json.dumps({'mode': args.mode, 'blockers': gaps}, indent=2))
    return int(bool(gaps))


if __name__ == '__main__':
    raise SystemExit(main())

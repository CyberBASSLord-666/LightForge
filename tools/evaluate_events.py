#!/usr/bin/env python3
"""Score independent annotations against one local analysis run. See play/EVALUATION.md."""
import argparse
from bisect import bisect_left, bisect_right
from hashlib import sha256
import json
from pathlib import Path
import re
from statistics import median
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
from project_performance_timings import load_strict, require

PROTOCOL = 'lightforge.analysis-events.v1'
RATE = 44100
TOLERANCE_MS = dict(mix=20, drums=20, kick=20, snare=20, hat=20, tom=20, cymbal=20,
                    bass=30, vocals=50, other=50, beat=50, downbeat=50, phrase=250, section=500)
PARTITIONS = ('fixture', 'development', 'heldout')


def match(ref, pred, limit):
    """Maximum pairs then minimum absolute error on two sorted sample clocks.

    Crossing pairs can always be uncrossed at no extra cost within a fixed
    tolerance. A Fenwick tree stores the best chain ending in each prefix.
    Descending prediction indexes prevent reusing a reference in this pass.
    """
    tree = [(0, 0, 0)] * (len(pred) + 1)
    links = [None]

    def best(end):
        result = (0, 0, 0)
        while end:
            result = max(result, tree[end])
            end -= end & -end
        return result

    for i, t in enumerate(ref):
        left, right = bisect_left(pred, t-limit), bisect_right(pred, t+limit)
        require(len(links) + right - left <= 500001, 'Too many candidate pairs in one interval')
        for j in range(right-1, left-1, -1):
            count, cost, link = best(j)
            # Prefer the first discovered chain on an exact tie.
            candidate = (count+1, cost-abs(pred[j]-t), -len(links))
            links.append((link, i, j))
            k = j + 1
            while k < len(tree):
                tree[k] = max(tree[k], candidate)
                k += k & -k
    link = best(len(pred))[2]
    pairs = []
    while link:
        link, i, j = links[-link]
        pairs.append((i, j))
    return pairs[::-1]


def _events(name, values, frames, reference):
    require(isinstance(values, list) and len(values) <= 200000, 'Expected bounded event array')
    out = []
    for value in values:
        if name == 'beat':
            require(isinstance(value, list) and len(value) == 3, 'Expected beat triple')
            t, pos, meter = value
            require(type(pos) is type(meter) is int and
                    (1 <= pos <= meter <= 32 or (not reference and pos == meter == 0)), 'Invalid beat phase')
        else:
            t, pos, meter = value, None, None
        require(type(t) is int and 0 <= t < frames and (t or name not in ('section', 'phrase')),
                'Invalid event clock')
        require(not out or out[-1][0] < t or (not reference and out[-1][0] == t), 'Events out of order')
        out.append((t, pos, meter))
    return out


def _ratio(n, d):
    return n/d if d else None


def score(name, ref, pred, frames, masks):
    require(isinstance(masks, list), 'Expected exclusion array')
    valid, start = [], 0
    for interval in masks:
        require(isinstance(interval, list) and len(interval) == 2, 'Expected exclusion pair')
        a, b = interval
        require(type(a) is type(b) is int and start <= a < b <= frames, 'Invalid exclusion')
        valid.append((start, a))
        start = b
    valid.append((start, frames))
    duration = sum(b-a for a, b in valid)
    require(duration, 'No annotated time remaining')
    limit = RATE * TOLERANCE_MS[name] // 1000
    nr = np = phase = 0
    errors = []
    for a, b in valid:
        r = ref[bisect_left(ref, (a,)):bisect_left(ref, (b,))]
        p = pred[bisect_left(pred, (a,)):bisect_left(pred, (b,))]
        nr += len(r)
        np += len(p)
        for i, j in match([x[0] for x in r], [x[0] for x in p], limit):
            errors.append((p[j][0] - r[i][0]) * 1000 / RATE)
            phase += r[i][1:] == p[j][1:]
    tp = len(errors)
    absolute = sorted(map(abs, errors))
    result = dict(scoredFrames=duration, excludedReference=len(ref)-nr, excludedPredictions=len(pred)-np,
                  tp=tp, fp=np-tp, fn=nr-tp, precision=_ratio(tp, np), recall=_ratio(tp, nr),
                  f1=_ratio(2*tp, nr+np), falseTriggersPerMinute=(np-tp)*60*RATE/duration,
                  signedMedianMs=median(errors) if tp else None,
                  absoluteMedianMs=median(absolute) if tp else None,
                  absoluteP95Ms=absolute[(95*tp-1)//100] if tp else None)
    if name == 'beat':
        result.update(phaseCorrect=phase, phaseAccuracyMatched=_ratio(phase, tp),
                      phaseRecall=_ratio(phase, nr))
    return result


def _keys(obj, *names):
    require(isinstance(obj, dict) and set(obj) == set(names), 'Expected fields ' + ', '.join(names))


def _identifier(item):
    return isinstance(item, str) and re.fullmatch(r'[a-z0-9][a-z0-9._-]{0,127}', item)


def selected(registry, partition):
    require(isinstance(registry, dict) and partition in PARTITIONS, 'Invalid registry or partition')
    groups, tracks = {}, {}
    for digest, item in registry.items():
        require(re.fullmatch('[a-f0-9]{64}', digest), 'Invalid WAV SHA-256')
        _keys(item, 'partition', 'frames', 'work', 'performers')
        part, frames, artists = item['partition'], item['frames'], item['performers']
        require(part in PARTITIONS and type(frames) is int and 0 < frames <= RATE*14400, 'Invalid track')
        require(_identifier(item['work']) and isinstance(artists, list) and artists and
                all(_identifier(artist) for artist in artists), 'Invalid work or performer groups')
        for key in [('work', item['work']), *(('artist', artist) for artist in artists)]:
            require(groups.setdefault(key, part) == part, 'Work or performer crosses partitions')
        if part == partition:
            tracks[digest] = frames
    require(tracks, 'Empty partition')
    return tracks


def evaluate(registry, annotations, run):
    _keys(annotations, 'partition', 'tracks')
    _keys(run, 'sourceCommit', 'provider', 'rate', 'tracks')
    require(type(run['rate']) is int and run['rate'] == RATE, 'Expected 44100 Hz')
    require(_identifier(run['provider']) and isinstance(run['sourceCommit'], str)
            and re.fullmatch('[a-f0-9]{40}', run['sourceCommit']), 'Missing source identity')
    partition = annotations['partition']
    tracks = selected(registry, partition)
    _keys(annotations['tracks'], *tracks)
    _keys(run['tracks'], *tracks)
    scores = {}
    for key, frames in tracks.items():
        ref, pred = annotations['tracks'][key], run['tracks'][key]
        _keys(ref, 'method', 'events', 'ignore')
        _keys(pred, 'frames', 'events')
        require(type(pred['frames']) is int and pred['frames'] == frames, 'Source frame mismatch')
        allowed = ('synthetic',) if partition == 'fixture' else ('human', 'aligned-midi', 'isolated-stems')
        require(ref['method'] in allowed, 'Reference method incompatible with partition')
        lanes, masks = ref['events'], ref['ignore']
        require(isinstance(lanes, dict) and lanes and set(lanes) <= TOLERANCE_MS.keys() - {'downbeat'}
                and isinstance(masks, dict) and masks.keys() <= lanes.keys(), 'Invalid annotation lanes')
        _keys(pred['events'], *lanes)
        scores[key] = {}
        for lane, labels in lanes.items():
            r = _events(lane, labels, frames, True)
            p = _events(lane, pred['events'][lane], frames, False)
            mask = masks.get(lane, [])
            scores[key][lane] = score(lane, r, p, frames, mask)
            if lane == 'beat':
                scores[key]['downbeat'] = score('downbeat', [v for v in r if v[1] == 1],
                                                [v for v in p if v[1] == 1], frames, mask)
    return dict(protocol=PROTOCOL, rate=RATE, toleranceMs=TOLERANCE_MS, partition=partition,
                sourceCommit=run['sourceCommit'], provider=run['provider'], tracks=scores,
                releaseQualified=False)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('registry', type=Path)
    parser.add_argument('annotations', type=Path)
    parser.add_argument('run', type=Path)
    parser.add_argument('--expected-freeze', help='SHA-256 of concatenated registry and annotation digests')
    args = parser.parse_args()
    try:
        docs, hashes = [], []
        for path in (args.registry, args.annotations, args.run):
            with path.open('rb') as stream:
                data = stream.read(32*1024**2+1)
            require(0 < len(data) <= 32*1024**2, 'Input size outside bounds')
            docs.append(load_strict(data))
            hashes.append(sha256(data).hexdigest())
        frozen = sha256(''.join(hashes[:2]).encode('ascii')).hexdigest()
        require(isinstance(docs[1], dict), 'Invalid annotations')
        if docs[1].get('partition') == 'heldout' or args.expected_freeze is not None:
            require(args.expected_freeze == frozen, 'Missing or changed reference freeze')
        report = evaluate(*docs)
        report.update(referenceFreeze=frozen, runSha256=hashes[2],
                      scorerSha256=sha256(Path(__file__).read_bytes()).hexdigest())
        print(json.dumps(report, sort_keys=True, indent=2, allow_nan=False))
    except (OSError, ValueError, RecursionError) as error:
        parser.error(str(error))


if __name__ == '__main__':
    main()

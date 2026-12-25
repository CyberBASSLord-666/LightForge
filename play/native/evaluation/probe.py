"""Optional Linux host comparison with six synthetic stereo fixtures."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import tempfile
import wave

import numpy as np

RATE = 44100
FRAMES = RATE * 11
SHA256 = "98228931494151762a1c4ab1ec7899a894b1f81fd4a509921a9d2f9bacc50845"
PROVIDER = "scnet-982289314941-ort1251-w485100-s363825-v1"


def fixture(path, bpm):
    random = np.random.default_rng(1234 + bpm)
    stems = np.zeros((4, 2, FRAMES), np.float32)
    marks = {name: [] for name in ("kick", "snare", "hat", "bass", "vowel")}

    def add(stem, at, signal, pan=0, name=None):
        start = round(at * RATE)
        length = min(FRAMES - start, len(signal))
        stems[stem, :, start:start + length] += np.array([1-pan, 1+pan])[:, None] * signal[None, :length]
        if name:
            marks[name].append(start)

    def times(length):
        return np.arange(round(length * RATE)) / RATE

    def envelope(t, length, rise, fall):
        return np.clip(np.minimum(t / rise, (length - t) / fall), 0, 1)

    period = 60 / bpm
    for i, beat in enumerate(np.arange(.5, 10.4, period)):
        t = times(.32)
        if i % 2 == 0:
            phase = 2*np.pi * (51*t + 2.2*(1-np.exp(-t/.018)))
            add(0, beat, .68*np.exp(-t/.078)*np.sin(phase) +
                .12*np.exp(-t/.002)*random.normal(size=t.size), name="kick")
        else:
            add(0, beat, .19*np.exp(-t/.045)*random.normal(size=t.size) +
                .24*np.exp(-t/.035)*np.sin(2*np.pi*180*t), .06, "snare")
        if beat + period*.5 < 10.65:
            t = times(.11)
            noise = random.normal(size=t.size + 1)
            add(0, beat + period*.5, .045*np.exp(-t/.022)*np.diff(noise), -.21, "hat")
        if i % 3 != 2:
            freq = [55, 65.41, 73.42, 49][i // 4 % 4]
            t = times(period*.66)
            tone = sum(np.sin(2*np.pi*k*freq*t) / k**1.45 for k in range(1, 7))
            add(1, beat + period*.29, .19*envelope(t, period*.66, .004, .043) *
                np.exp(-t/.39)*tone, name="bass")
        if i % 4 == 0:
            base = [220, 261.63, 293.66, 196][i // 4 % 4]
            t = times(period*3.95)
            for freq, pan in [(base, -.45), (base*1.189, .5), (base*1.498, 0)]:
                chord = sum(np.cos(2*np.pi*k*freq*t) / k**1.38 for k in range(1, 9))
                add(2, beat + .113, .049*envelope(t, period*3.95, .03, .09)*chord, pan)
        if i % 3 != 1:
            # A slowly rising formant oscillator, not a recorded singer.
            t = times(period*.87)
            freq = [174.61, 220, 246.94, 196][i % 4]
            phase = 2*np.pi*np.cumsum(freq*(1 + .013*np.sin(2*np.pi*5.5*t)))/RATE
            voice = sum(np.sin(k*phase) * (
                .33/k + np.exp(-((k*freq-711)/157)**2) +
                .64*np.exp(-((k*freq-1270)/133)**2) +
                .24*np.exp(-((k*freq-2550)/225)**2)) for k in range(1, 24))
            add(3, beat + .045, .059*envelope(t, period*.87, .041, .074)*voice, name="vowel")

    stereo = stems.sum(0).T
    with wave.open(str(path), "wb") as writer:
        writer.setparams((2, 2, RATE, FRAMES, "NONE", "not compressed"))
        writer.writeframes((np.clip(stereo, -1, 1)*32767).round().astype("<i2").tobytes())
    return marks


def control(path, kind):
    marks = {name: [] for name in ("kick", "snare", "hat", "bass", "vowel")}
    rng = np.random.default_rng(273)
    time = np.arange(FRAMES) / RATE
    # Sustained harmonics under a sparse kit with 23 ms of swing.
    bed = (.055*np.sin(2*np.pi*146.83*time) + .012*np.sin(2*np.pi*293.66*time)) * (1-np.exp(-time/.25))
    stereo = np.column_stack([bed, .82*bed])
    x = np.arange(round(.35 * RATE)) / RATE
    for n in range(36):
        at = round((.45 + .28*n + .023*(n % 2) + rng.uniform(-.012, .012)) * RATE)
        if n % 4 == 0:
            key = "kick"
            attack = .0025 if kind == "soft" else .00025
            sig = .72*np.exp(-x/.085)*(1-np.exp(-x/attack))*np.sin(2*np.pi*(53*x+1.2*(1-np.exp(-x/.018))))
            if kind != "soft":
                sig += .13*rng.normal(size=x.size)*np.exp(-x/.001)
        elif n % 4 == 2:
            key = "snare"
            sig = .23*np.exp(-x/.063)*rng.normal(size=x.size) + .19*np.exp(-x/.045)*np.sin(2*np.pi*197*x)
        else:
            key = "hat"
            sig = .035*np.exp(-x/.034)*rng.normal(size=x.size)
        if kind != "decoy":
            marks[key].append(at)
            stereo[at:at+len(x)] += sig[:, None]*[1., 1+(-1)**n*.27]
        if kind != "soft" and n % 2 == 0:
            # Bright, picked notes between the drums. These are real melodic
            # attacks but false positives if classified as percussion.
            pos = at + round(.133 * RATE)
            freq = rng.choice([659.25, 880., 1174.66])
            pick = sum(np.cos(2*np.pi*h*freq*x)/h**.65 for h in range(1, 14))
            y = .07*(1-np.exp(-x/.0004))*np.exp(-x/.072)*pick
            stereo[pos:pos+len(x)] += y[:, None]*[1, .35]
    with wave.open(str(path), "wb") as writer:
        writer.setparams((2, 2, RATE, FRAMES, "NONE", "not compressed"))
        writer.writeframes((np.clip(stereo, -1, 1)*32767).round().astype("<i2").tobytes())
    return marks


def measure(command, marks, separated):
    result = json.loads(subprocess.check_output(command, timeout=180))
    if (result["rate"], result["frames"], result["lanes"]) != (RATE, FRAMES, 226 if separated else 1):
        raise ValueError("Unexpected sample clock or lanes")
    if separated and result["provider"] != PROVIDER:
        raise ValueError("Unexpected SCNet provider revision")
    rows = result["events"]
    mapping = {"kick": 1, "snare": 1, "hat": 1, "bass": 5, "vowel": 6}
    stats = {}
    for name, references in marks.items():
        lane = mapping[name] if separated else 0
        events = [frame for frame, k, _, _ in rows if k == lane]
        # Within a class all reference windows are disjoint, as are all drum windows.
        matched = sum(any(abs(frame-hit) <= RATE // 50 for frame in events) for hit in references)
        stats[name] = [matched, len(references)]
    stats["percussion_events_considered"] = sum(k == int(separated) for _, k, _, _ in rows)
    return stats


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for key in ("mix", "scnet", "model"):
        parser.add_argument(key, type=Path)
    args = parser.parse_args()
    with args.model.open("rb") as model:
        if hashlib.file_digest(model, "sha256").hexdigest() != SHA256:
            raise SystemExit("Unexpected SCNet graph digest")
    with tempfile.TemporaryDirectory() as folder:
        for case in (96, 128, 160, "soft", "busy", "decoy"):
            path = Path(folder) / f"{case}.wav"
            marks = fixture(path, case) if isinstance(case, int) else control(path, case)
            raw = measure([args.mix.resolve(), path], marks, False)
            stems = measure([args.scnet.resolve(), path, args.model], marks, True)
            print(json.dumps({"case": case, "mix": raw, "scnet": stems}), flush=True)


if __name__ == "__main__":
    main()

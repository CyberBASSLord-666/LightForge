# GuitarSet pitched-attack check

This test measures one emerging note per attack in an isolated guitar recording. It bypasses source separation and does not evaluate instrument identification, complete songs or the resulting light shows.

## Inputs and scoring

The first four comping tracks reuse the guitar sources from the drum work. Before evaluating new audio we fixed the detector and selected all combinations of players 04 and 05, comping and solo, and the third progression of each genre (BN, Funk, Jazz, Rock and SS). We used the first lexicographic filename for each combination. These twenty additional clips test different performers from the first four. All clips were evaluated in full.

Each source contains a mono mix of the pickups. The probe mirrors its PCM16 samples to both stereo channels at 44.1 kHz, scales by 1/32768, streams up to 4,096 frames at a time into the instrumental lane and flushes once. Every JAMS `note_midi` onset counts, with time rounded to the nearest PCM sample and pitch to the nearest MIDI key. Neither time shifts nor trimming were applied.

Time-only scoring pairs each labeled onset to the earliest unused detection in its window, in chronological order. Joint scoring does this separately for each exact MIDI key. Each call and reference can match once per metric. Overlapping strings count separately, so the detector cannot recover every note in a simultaneous chord. Precision divides pooled matches by detections and recall divides by labeled string onsets. The result file includes per-recording counts at ±20 and ±50 ms.

## Results

| Clips | String onsets | Calls | Timing ±20 ms | Pitch and timing ±20 ms | Joint precision | Joint recall | Joint F1 |
|---|---:|---:|---:|---:|---:|---:|---:|
| 4 original | 1,336 | 443 | 357 | 282 | 63.7% | 21.1% | 31.7% |
| 10 new comping | 2,903 | 1,112 | 883 | 738 | 66.4% | 25.4% | 36.8% |
| 10 new solo | 870 | 904 | 748 | 714 | 79.0% | 82.1% | 80.5% |
| 20 new pooled | 3,773 | 2,016 | 1,631 | 1,452 | 72.0% | 38.5% | 50.2% |

For the twenty new recordings, 80.9% of calls landed within 20 ms of an annotated attack regardless of pitch. At ±50 ms, 1,765 calls (87.5%) matched timing and 1,608 (79.8%) also matched pitch.

## Reproduce

From the repository root, use a Linux host with g++ supporting C++20 and Python 3. Extract `audio_mono-pickup_mix.zip` and `annotation.zip` from the [GuitarSet release](https://doi.org/10.5281/zenodo.3371780) into separate local folders. Set `WAV` and `JAMS` to the folders containing their files. Set `DIR` to the directory containing this note and the probe. The script verifies each file against the SHA-256 manifest. No recordings or annotations are included here.

```bash
tmp=$(mktemp -d)
g++ -std=c++20 -O3 -Wall -Wextra -Werror -ffp-contract=off -Iplay/native \
    "$DIR/guitarset_probe.cpp" -o "$tmp/probe"
python3 "$DIR/score_guitarset.py" "$tmp/probe" "$WAV" "$JAMS" > "$tmp/results.txt"
diff -u "$DIR/guitarset-results.txt" "$tmp/results.txt"
```

The optimized transform reproduced the complete results file byte for byte across all 24 recordings.

| Tested header | SHA-256 |
|---|---|
| `play/native/melody.hpp` | `c0fc76d33d8812b7acd50291e39d100d984e1740d183babe03c2d7c0b15ccda7` |
| `play/native/scnet_fft.hpp` | `19c263bd55e7c96c8d739b83f1226e690be293455ad789e1ee69880e02bb4c90` |

GuitarSet by Qingyang Xi, Rachel M. Bittner, Johan Pauwels, Xuzhou Ye and Juan P. Bello, ISMIR 2018. [Zenodo 3371780](https://doi.org/10.5281/zenodo.3371780), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The tables are derived measurements.

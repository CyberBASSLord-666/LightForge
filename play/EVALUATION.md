# Independent music and show evaluation, protocol v1

Run this local development tool from the repository root. The Android user needs no additional software. Keep recordings, projects, annotation identities, voting keys and individual results in a private directory outside the repository.

```sh
python3 -m unittest discover -s play/tests -p test_events.py
python3 tools/evaluate_events.py "$registry" "$annotations" "$run"
```

## Freeze before tuning

Use one registry for the entire campaign. Assign every version of a work, all cuts, stems, remixes and synthetic derivatives to a single partition. Group shared performers, including guests. Use stable opaque lowercase identifiers. The registry keys are SHA-256 digests of the exact canonical PCM16 stereo 44.1 kHz WAV files. Store each original source digest, decoding policy, recording rights, time origin and cut in the campaign log. Verify the actual WAV digests at collection. The scorer checks declared identities and cannot authenticate the underlying recordings.

- **fixture** covers synthetic correctness controls. Include simultaneous hits, partial windows, silence, negative controls, tempo changes and stereo extremes.
- **development** covers all previously examined songs and tuning material, including previously opened test sets. Use these for threshold selection, extractor changes and listener feedback.
- **heldout** covers untouched recordings with independent labels. A custodian keeps the references private and freezes the complete split registry, each reference set, metric implementation, run configurations, review plan and exclusions before examination. Never move development material to heldout. Retuning after inspection needs new unseen material.

Use one reference file per partition and declared comparison. Evaluate only lanes annotated exhaustively for that recording. Omit genuinely unavailable lanes on both sides. An empty lane means verified absence in the scored intervals or no detections. Every track in the selected partition and every declared lane must appear, including failures with zero detections. Record job failures separately and block a qualification claim if any required result is missing.

The following three examples form a runnable fixture. Its digest and commit are illustrative identities.

**Registry**

```json
{
  "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa": {
    "partition":"fixture", "frames":44100, "work":"fixture-1", "performers":["synth-1"]
  }
}
```

**Annotations**

```json
{
  "partition":"fixture",
  "tracks":{"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa":{
    "method":"synthetic",
    "events":{"mix":[1000,18000], "beat":[[1000,4,4],[23050,1,3]], "section":[]},
    "ignore":{"mix":[[30000,31000]]}
  }}
}
```

**Run**

```json
{
  "sourceCommit":"117be0183deea95daadf1d376340048ce522fb82", "provider":"fixture-v1", "rate":44100,
  "tracks":{"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa":{
    "frames":44100,
    "events":{"mix":[1010,1020,30600], "beat":[[1000,4,4],[23060,1,3]], "section":[]}
  }}
}
```

Use a revisioned provider ID. Bind source commit, asset and model hashes, configuration, extractor revision, raw output and scorer SHA-256 to the same campaign receipt. For a heldout run, supply the independently recorded digest below. This detects substitutions after freezing. A digest recalculated from the scoring inputs alone does not establish a prior freeze.

```sh
python3 - "$registry" "$annotations" <<'PY'
from hashlib import sha256
from pathlib import Path
import sys
parts = [sha256(Path(p).read_bytes()).hexdigest() for p in sys.argv[1:]]
print(sha256(''.join(parts).encode('ascii')).hexdigest())
PY
python3 tools/evaluate_events.py "$registry" "$annotations" "$run" --expected-freeze "$frozen"
```

## Annotation and scoring

Use integer source sample frame positions in ascending order, starting at zero and ending before the total frame count. Use `synthetic` for controlled fixtures only. Real reference methods are `human`, `aligned-midi` or `isolated-stems`. Require independent manual structural annotation. Two reviewers mark the audio without seeing model predictions, reconcile against the recording or aligned score and document disagreements. Preserve pickups, meter changes and irregular phrase lengths. Record any independently established alignment correction in advance. Never maximize agreement by shifting a run.

| Evidence | Lane | Inclusive tolerance |
|---|---|---:|
| Audible mixed attack, any instrument | mix | 20 ms |
| Whole drum stem attack | drums | 20 ms |
| Explicit instrument classifications | kick, snare, hat, tom, cymbal | 20 ms |
| Audible bass attack | bass | 30 ms |
| Vocal or other source attack | vocals, other | 50 ms |
| Beat and bar start | beat, derived downbeat | 50 ms |
| Local phrase boundary | phrase | 250 ms |
| Major section boundary | section | 500 ms |

For native cue JSON, preserve `frames`, `rate` and provider identity. Group the first column of events by the lane index in the second column using [cues.hpp](native/cues.hpp). A mix event can only score as mix and a drum stem event can only score as drums. Score the broadband and source-specific extractors on identical separated stems and again on independently isolated stems. Report negative-source false triggers and any audio leakage measurements separately.

- Beat entries are `[frame, positionInBar, beatsInBar]` using one-based positions. Mark the actual pickup position. Predictions may use `[frame,0,0]` for unknown phase. Report beat F1, downbeat F1 on position one, correct position **and** meter among matched beats, and phase-correct matches over all reference beats. Unknown predictions receive no phase credit. Do not rotate bar phase to improve scores.
- A section is a major functional change such as verse to chorus. A phrase is a local musical unit, independent of section count. Score interior starts only. Exclude file endpoints, and never generate the reference boundaries from the grid under test.
- Predeclare uncertain or incompletely labeled spans as sorted, non-overlapping `[start,end)` sample intervals in the lane's `ignore` list. Exclude both sides and elapsed time there. Beat masks apply to downbeats too. No matching across excluded spans. Report excluded counts and remaining duration.
- Match within each lane and interval one-to-one. Maximize match count, then minimize total absolute timing error. Exact ties use discovery order with ascending reference and descending prediction indexes. Each extra prediction counts as a false positive. Report precision, recall, F1, false triggers per scored minute, signed median prediction minus reference, absolute median and nearest-rank absolute p95 on matches only. Undefined metrics are null. Report each song separately.
- Score intended lighting restraint independently. A missed detector event and an intentionally dark lamp have different meanings. Use the existing synchronization projection for command versus estimated or measured physical response. Event scores cannot qualify a release.

## Blinded show review

Freeze the candidate and baseline commits, presets, seeds, vehicle profile, calibration, eligible song and listener counts, exclusions, renderer, human reference provenance, comparisons, margins and analysis plan before opening heldout results. Missing preregistration or required data blocks promotion. Correctness and actuator safety remain hard gates.

The primary endpoint is overall preference for the candidate versus the baseline. Pair each with a local human-made FSEQ as a separate secondary comparison. Use identical audio cuts, starts, playback gain and mapping. Randomize pair order, counterbalance left/right within song and hide names and provenance. Keep the allocation key sealed until votes lock. Score timing tightness, restraint, spatial and motif coherence, fatigue and overall preference separately. Measure edit effort in a separate matched task with time and action counts.

Average repeated votes per listener and song, with win = 1, tie = 0.5 and loss = 0. Average listeners within song and weight songs equally. Report song and listener counts, missing votes, ties, losing tracks and a 95% interval from resampling both song and listener IDs with replacement. Freeze the bootstrap seed and replicate count before review. Never count frames or individual cues as independent listener votes. Keep development feedback out of this comparison.

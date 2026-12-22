# Main-beam timing comparison

Run from a checkout with the baseline commit available locally.

```sh
node play/tests/compare-light-planner.cjs
node play/tests/compare-light-planner.cjs 69fc71d123b1e0515d91fad101852005fa5ed4b2
```

The optional argument selects a trusted local Git revision. The command runs that revision's planner and the working tree's planner against the same current show engine. It reads six checked-in QA analysis snapshots, rebuilds the semantic timeline and salience, and uses no audio or external services. The snapshots can cover related music. Each runs with Festival, Pulse and Cinematic at 15 and 20 ms per frame, seed 2025, Heat palette, dance off, main-beam accents and semantic choreography enabled.

| Measurement | Baseline 69fc71d | Updated planner |
| --- | ---: | ---: |
| Shows passing validation and exact FSEQ frame round trip | 36/36 | 36/36 |
| Paired main-beam targets | 3,084/3,108 | 3,084/3,108 |
| Rhythm anchors shared by main accents and other lamps | 1,846 | 1,846 |
| Shared anchors with lamps starting on different frames | 6 | 0 |
| Distinct left outer main-beam starts | 2,742 | 2,742 |
| Shortest left outer main-beam hold | 105 ms | 105 ms |

All 2,742 left outer starts kept their original frame. Hold length changed on 2,053 of those starts. Both planners left 24 targets unpaired. The comparison checks generated events and exported frames. Listening tests and parked-vehicle checks are still needed to judge the visual effect.

## Contrast before main accents

Run `node play/tests/compare-light-planner.cjs 122a0f8` to isolate the contrast adjustment from the earlier timing work. The planner yields the duplicate inner pair only when the rear lamps have preserved the pickup and the higher-priority outer pair already has its intended start.

| White front commands before each left outer accent | Original 69fc71d | Timing update 122a0f8 | With contrast adjustment |
| --- | ---: | ---: | ---: |
| Active on previous frame | 1,068 | 1,068 | 1,013 |
| Clear for less than 100 ms, excluding the first row | 413 | 415 | 263 |
| Clear for at least 100 ms | 1,261 | 1,259 | 1,466 |

The contrast adjustment retained all 2,742 sampled starts and hold lengths from 122a0f8. A white front command counts as active when any of channels 1–12 exceeds 127. The test does not simulate actual brightness while a lamp is fading. The same snapshots are reused across settings and cannot establish listener preference.

Updated planner SHA-256 `e74af8584bdf4d47e308a7f4fee5b1014081d0a1d999310ae8d6738081ce1deb`.

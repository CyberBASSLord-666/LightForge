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

Updated planner SHA-256 `381bf70afe27e75974ecc57a63c2dc3bc57dc0882fd09e51a1c745a63c569227`.

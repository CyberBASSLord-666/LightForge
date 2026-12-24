# Musical spacing on Android

On two complete songs, Quick Mix used 286 fewer distinct lighting starts while matching the same number of strong attacks. The SCNet version removed 162 starts compared with the previous Drama Lab. Each mode used the same analysis for its own control and candidate. The two modes use different evidence.

[Phone measurements](musical-spacing.json) · [Test procedure](../../play/SCNET-QA.md) · [How starts and peaks are counted](../show-comparison/arrangement-metrics.cjs)

## Standard Quick Mix

Each row compares the original arrangement with Musical spacing enabled. The tests used 20 ms frames, the Festival style, the North American Model 3 Highland profile and ordinary native stereo accents.

| Exterior commands | A · 3m 28s before | A after | B · 5m 04s before | B after |
|---|---:|---:|---:|---:|
| Frames with a new light | 756 | 632 | 1,207 | 1,045 |
| Channel changes | 8,528 | 7,120 | 12,868 | 10,710 |
| Mean active outputs in quietest fifth | 1.652 | 1.108 | 2.410 | 1.671 |
| Mean active outputs in loudest fifth | 4.804 | 4.530 | 4.170 | 3.951 |
| Loud minus quiet | 3.153 | 3.421 | 1.759 | 2.280 |
| Mean in 300 ms before a major hit | 1.720 | 0.991 | 2.027 | 0.852 |
| Mean in first 200 ms of the hit | 15.757 | 15.757 | 15.955 | 15.934 |
| Difference at the hit | 14.037 | 14.766 | 13.927 | 15.083 |
| Fully dark exterior frames | 36.9% | 42.6% | 33.4% | 38.9% |
| Strong attacks with any exterior response | 254 / 312 | 254 / 312 | 385 / 455 | 385 / 455 |
| Strong attacks with simultaneous outer beams | 100 | 100 | 130 | 130 |

On A the mean in the loudest passages dropped 5.7%. On B it dropped 5.3%. The reduction was larger in quieter passages, at 32.9% and 30.7%. This produced a clearer difference between loud and quiet passages, especially on B. Most of the extra contrast at the 30 and 44 major hits came from a sparser approach. The output counts at the hits stayed close to the original.

Quick Mix took 18.2 and 32.8 seconds in these runs. Recompilation produced identical FSEQ bytes. The final frame was dark, and the non-exterior channels did not change.

## Separated sources in the test app

These comparisons use the same native SCNet events, paired-v3 melodic routing and returns-v2 backing profile. They isolate the change from arc-v3 to arc-v4 in initial renders. The `selected` field in the measurements describes the separate automatic winner. The saved initial arrangement stays in the editor.

| Measure | A previous | A current | B previous | B current |
|---|---:|---:|---:|---:|
| Distinct starts | 815 | 748 | 1,271 | 1,176 |
| Loud minus quiet | 3.150 | 3.155 | 1.912 | 1.945 |
| Difference at the hit | 14.584 | 14.660 | 14.879 | 14.929 |
| Matched exterior attacks | 264 | 264 | 393 | 393 |
| Matched paired outer-beam attacks | 100 | 100 | 130 | 130 |
| Repeated melodic sequences | 3 | 3 | 8 | 8 |

The new pass preserves the earlier melodic routing. Only one pattern across the two shows repeated three or more positions. A still has 11 repeated position and lamp combinations, and B has 22. Both four-take searches kept every source gesture, replayed exactly and chose take index 2. Their measured differences at the hit were 14.720 and 15.042.

The lab ran all 25 and 37 native inference windows from scratch. Native analysis took 65.0 and 108.3 seconds. The entire comparison, including Quick Mix, controls, replay, selection and saving, took 94.5 and 163.5 seconds. Subsequent cache checks required zero inference windows. Both saved renders ended dark. The highest sampled Android thermal status was 1.

## Scope and reproducibility

- The Android measurements used a Galaxy S26 Ultra with the QA assets staged on the prior Motif Lab native package and a separate test signature. The installed APK matched the tested bytes. The release app stayed unchanged. Source hashes in the JSON cover the files used to stage the modified application code. The APK is a diagnostic build.
- The app ranks acoustic attacks before counting matches. A paired match needs two simultaneous zero-to-full outer-beam starts within 50 ms. Simultaneous channels count once for start density. Twenty physical output groups are used for exterior activity. Contrast uses the app's energy estimate and complete one-second blocks. The SCNet event clock and the strong-attack detector measure different things.
- In separate offline checks, six demo arrangements across three styles, with and without stereo cues, retained 438 matched attacks in total. Twelve additional arrangements from four archived sets of musical features retained 1,973. The overall mean loud-minus-quiet difference increased in both groups. Two archived cinematic cases showed small declines, even as the approach to major hits became less busy. Archived features are replay inputs, not fresh phone analyses.
- Browser checks at 393 × 852 covered fresh generation, disabling spacing, reloading, enabling it again and comparing the exported ZIP to the preview. Both the regular and filtered Android asset configurations preserved all 3,200 demo frames. The original demo is included in the repository.
- The two phone songs are development inputs. The results do not measure physical response, pitch correctness or listener preference. A blind comparison against independently selected human shows on held-out songs and a parked-car check remain outstanding. No personal filenames, song digests, source audio or light sequences are published here.

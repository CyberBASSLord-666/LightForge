# Musical spacing on Android

## Current phone build

On the two full songs, Musical spacing removed 240 of 1,963 distinct Quick Mix lighting starts. The number of strong attacks matched within 50 ms held at 639 of 767. Both songs had more room before the big hits. The advanced arrangement preserved all 717 source gestures and 11 repeated sequences, including one three-note return. These are measured lamp commands. Listener preference and physical response are still untested.

[Phone measurements](musical-spacing.json) · [Test procedure](../../play/SCNET-QA.md) · [How starts and peaks are counted](../show-comparison/arrangement-metrics.cjs)

### Protecting pickups

An independent detector found two missing responses in the Festival demo with the first spacing pass. The new version keeps a high attack with a softer simultaneous bass strike. It also keeps a strong offbeat that has space after the last flash. The original deliberate pause before an impact still takes precedence over that offbeat exception.

| Quick Mix | A · original | A · latest | B · original | B · latest |
|---|---:|---:|---:|---:|
| Frames with a new light | 756 | 656 | 1,207 | 1,067 |
| Channel changes | 8,528 | 7,262 | 12,868 | 10,822 |
| Mean outputs in quietest fifth | 1.652 | 1.122 | 2.410 | 1.683 |
| Mean outputs in loudest fifth | 4.804 | 4.549 | 4.170 | 3.963 |
| Loud minus quiet | 3.153 | 3.427 | 1.759 | 2.279 |
| Mean in 300 ms before a major hit | 1.720 | 1.036 | 2.027 | 0.859 |
| Mean in first 200 ms of the hit | 15.757 | 15.747 | 15.955 | 15.934 |
| Strong attacks with any exterior response | 254 | 254 | 385 | 385 |
| Strong attacks with paired outer beams | 100 | 100 | 130 | 130 |

Relative to the first spacing pass below, the new pass retains 46 more starts. The average gap in active lamps between the approach and the hit fell slightly from 14.766 to 14.711 on A and from 15.083 to 15.075 on B. Both remain above the original. Some loud passages also became less active than in the original. The additional contrast comes primarily from quieter backing.

| Advanced, initial take | A · v3 | A · v5 | B · v3 | B · v5 |
|---|---:|---:|---:|---:|
| Frames with a new light | 815 | 760 | 1,271 | 1,188 |
| Loud minus quiet | 3.150 | 3.164 | 1.912 | 1.951 |
| Difference at the hit | 14.584 | 14.626 | 14.879 | 14.921 |
| Matched attacks | 264 | 264 | 393 | 393 |

The new advanced version uses 24 more starts than v4. Its four-take selection preserved 271 and 446 source gestures, with at most 10 ms of frame rounding. Selection and cache replays matched. The two runs verified 11 and 22 returning lamp positions. Sequence counts held at three and eight. This pass improves the space around melodic returns. It did not increase the number of recognized repeats.

Quick Mix generation took 19.3 and 35.7 seconds. Fresh native separation used all 25 and 37 windows in 67.8 and 115.9 seconds. Total benchmark time was 99.6 and 173.4 seconds, including controls and replays. Both runs ended dark. The highest sampled Android thermal status was 1. The JSON entry `followUp` records the new runs. The same two input songs gave identical control metrics in both passes.

### Independent check on the bundled demo

The [independent analysis](../show-comparison/compare_fseq.py) measured the exported 20 ms FSEQ against 96 spectral peaks in the bundled Glass Castle audio. These are the initial Quick Mix takes with stereo cues. Selected takes also preserved all original matches at both tolerances.

| Style | Starts, original → latest | Matches within 20 ms | Matches within 50 ms | One-second activity spread, original → latest |
|---|---:|---:|---:|---:|
| Festival | 324 → 273 | 72 → 72 | 88 → 88 | 4.238 → 4.456 |
| Pulse | 270 → 238 | 69 → 69 | 86 → 86 | 4.014 → 4.192 |
| Cinematic | 223 → 194 | 61 → 61 | 75 → 75 | 4.988 → 4.914 |

Cinematic lost some spread, especially on its selected take (5.332 to 5.004). A desktop browser at phone width also loaded an earlier V1 project into the new build, toggled the arrangement, reloaded the save and checked the exported frames against the 3,200-frame preview. All frame bytes matched. These checks need further listening on unseen songs.

## Earlier phone build

On two complete songs, Quick Mix used 286 fewer distinct lighting starts while matching the same number of strong attacks. The SCNet version removed 162 starts compared with the previous Drama Lab. Each mode used the same analysis for its own control and candidate. The two modes use different evidence.

### Standard Quick Mix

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

### Separated sources in the test app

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

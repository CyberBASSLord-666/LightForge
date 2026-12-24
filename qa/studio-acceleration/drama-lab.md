# Drama Lab on Galaxy S26 Ultra

Two complete songs ran through three revisions each on December 24, 2026. The second revision reduced the average number of lit outputs in the quietest passages by about 16% on each song. It also reduced the number of lit outputs in loud sections, by 2.4% on A and 4.9% on B. The difference between loud and quiet sections grew on both. Neither saved arrangement gained a new paired headlight match.

[Anonymous measurements](drama-lab.json) · [Android test procedure](../../play/SCNET-QA.md) · [Measurement code](../show-comparison/arrangement-metrics.cjs)

## Follow-up on fast passages

A later release adjustment could lengthen backing lights during the pause before an impact if a different lamp was still on. The third revision leaves existing gestures intact and blocks both kinds of supporting hold extension in the final 320 ms before an impact. Earlier projects keep their previous version. See the [new fast-tempo test](../../tests/scnet-arc.test.cjs).

In a controlled 180 BPM example in 4/4 the impact commands stayed at 20 outputs. The preceding average rose from 2.033 in the control to 2.900 in the second revision, then fell to 1.700 with the fix. Ten synthetic checks at 70, 90, 120, 150 and 180 BPM in 3/4 and 4/4 all improved the difference at the impact relative to the control, with unchanged paired matches. These deliberately regular test cases illustrate the mechanism.

The same two full songs were then reprocessed on the Galaxy with fresh analysis. The first three numeric columns show the change in active outputs at the hit. The fourth compares the loudest and quietest fifths for the third revision. Both automatic results include the four-take search.

| Arrangement | Control | Second revision | Third revision | Loud minus quiet | Paired hits / targets |
|---|---:|---:|---:|---:|---:|
| A saved | 14.344 | 14.533 | 14.584 | 3.150 | 100 / 312 |
| A automatic | 14.618 | 14.533 | 14.584 | 3.150 | 100 / 312 |
| B saved | 14.530 | 14.867 | 14.879 | 1.912 | 130 / 455 |
| B automatic | 14.770 | 14.989 | 15.000 | 1.992 | 130 / 455 |

A's automatic choice still trails the previous winner by 0.034 outputs at the hit. B's automatic choice gains 0.230. In the saved shows, the average output count in the 300 ms before the hit went from 1.462 to 1.222 on A and from 1.405 to 1.008 on B. The first 200 ms remained at 15.807 on A and went from 15.934 to 15.886 on B. Both gains primarily come from leaving space.

The third revision reproduced the second revision's counts of starts, lamp changes, source gestures, repeated sequences and attack matches on both songs. All 62 windows ran fresh. Native processing took 66.8 and 117.8 seconds. The comparison including both searches took 96.3 and 169.9 seconds. Both validated shows and both selected takes replayed exactly. The maximum sampled thermal status was 1. No timing speedup is inferred from separate runs.

The JSON stores this retest under `thirdIteration.runs`, the preceding runs under `runs` and the first trial under `firstIteration.runs`. Each revision used its own QA build. Twenty local replay checks of the older profiles across the same tempo and meter combinations returned identical lamp bytes before and after the fix.

## Second revision compared with the original planner

The control uses paired-v2 with returns-v2. The new arrangement uses paired-v3 with arc-v2 and returns-v2. Both receive the same source separation, onsets, energy envelope and settings within each run. The first revision used arc-v1. The control summaries reproduced across the two passes.

| Exterior measurement | A · 3m 28s control | A · revised | B · 5m 04s control | B · revised |
|---|---:|---:|---:|---:|
| Mean active outputs in quietest fifth | 1.428 | 1.201 | 2.038 | 1.720 |
| Mean active outputs in loudest fifth | 4.457 | 4.352 | 3.819 | 3.632 |
| Loud minus quiet | 3.029 | 3.150 | 1.781 | 1.912 |
| Active outputs in 300 ms before an arrival | 1.462 | 1.273 | 1.405 | 1.021 |
| Active outputs in first 200 ms of arrival | 15.807 | 15.807 | 15.934 | 15.889 |
| Difference at arrival | 14.344 | 14.533 | 14.530 | 14.867 |
| Fully dark exterior frames | 34.60% | 35.75% | 31.85% | 33.11% |
| Individual channel changes | 7,446 | 6,932 | 10,936 | 10,000 |
| Frames with at least one new output | 828 | 815 | 1,286 | 1,271 |
| New output frames per second | 3.980 | 3.917 | 4.235 | 4.185 |
| Repeated position and lamp combinations | 9 | 11 | 20 | 22 |
| Melodic patterns with two or more repeated positions | 2 | 3 | 7 | 8 |
| Patterns with three or more repeated positions | 0 | 0 | 1 | 1 |
| Matched paired outer-beam starts within 50 ms | 100 | 100 | 130 | 130 |
| Matched exterior starts within 50 ms | 264 | 264 | 393 | 393 |
| Strong attack targets | 312 | 312 | 455 | 455 |

The first revision reduced starts more aggressively but lowered the loud-minus-quiet difference to 2.995 and 1.760. The revision now uses the surrounding energy to distinguish an isolated attack in a quiet bar from a sustained loud passage. It keeps the beat on at least one group and allows a secondary pair on downbeats. Its main effect is a narrower silhouette. It removed 659 supporting lamp cues but just 28 distinct starts across both songs.

The planner found 29 and 43 continuous buildup windows. This counts opportunities. It does not establish how many crescendos a listener will notice. The separate arrival measurement sampled 30 and 44 peaks from the audio analysis, including peaks without a corresponding light cue. Neither initial arc-v2 arrangement extended an impact cue. The payoff gains came primarily from less light just before the hit. The additional melodic matches were short. Longer returning lines remain scarce.

## Automatic selection in the second revision

The benchmark also compares four takes under each planner and renders each winner. It leaves the initial enhanced show saved. The automatic choice has its own tradeoffs.

| Four-take winner | A control | A revised | B control | B revised |
|---|---:|---:|---:|---:|
| Loud minus quiet | 3.092 | 3.150 | 1.837 | 1.992 |
| Difference at arrival | 14.618 | 14.533 | 14.770 | 14.989 |
| Distinct starts | 828 | 815 | 1,286 | 1,267 |
| Matched paired outer-beam starts | 100 | 100 | 130 | 130 |

A kept the initial arrangement. Its contrast improved, but its average arrival difference fell by 0.085 outputs relative to the previous winner. B chose take index 2. Its average arrival difference increased by 0.219. The selector ranks before the final hold adjustments. A comparison of identical take indices would answer a different question.

## Test boundaries

- Tested the isolated Android Drama Lab package. The QA APK reused the installed Motif Lab native payload, staged updated engine and QA assets and used a separate disposable signing key. Its installed SHA-256 matched the test APK. The older bridge uses the foreground visibility fallback. The production app and its projects were untouched.
- Each second-revision test imported a complete WAV and ran fresh offline SCNet inference across all 25 and 37 windows. Native elapsed time was 75.6 and 122.4 seconds. The entire benchmark took 111.7 and 182.7 seconds, including control renders, selection, cache checks, replay and saving. These are single observations per revision. This experiment used the CPU path.
- All 271 and 446 protected gestures kept their source times and spans. Their rendered edges were within 10 ms of the detector clock and held for at least 100 ms. The app validated both shows, confirmed a dark final frame, checked that changes stayed on exterior channels and reproduced the two shows and the two selected takes byte for byte. The second analysis requests reused the cache with zero inferred windows. Sampled Android thermal status peaked at 1.
- Command counts collapse linked lamps into 20 outputs except for individual channel changes. Contrast ranks whole seconds by the app's audio envelope. The onset test matches distinct events within 50 ms of the strongest spaced attacks, up to 1.5 targets per second. Source alignment measures frame rounding relative to the detector. It cannot establish correct note recognition or physical timing.
- Both songs informed the revision. The [published-show comparison](../show-comparison/README.md) uses other songs and a separate detector. Establishing artistic preference requires blind comparisons with matched soundtracks and held-out shows, followed by checks on the actual vehicle. No source audio, personal paths or song fingerprints are included.

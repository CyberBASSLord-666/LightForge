# Quick Mix timing on known inputs

Run `python3 play/tests/rhythm-fixtures.py` with NumPy, the repository's npm dependencies and Playwright Chromium installed. The script generates six local stereo WAVs at 44.1 kHz and imports each through the browser file picker. It uses Festival, Quick Mix and the default 20 ms frame interval. It checks that the only loaded ONNX graphs are the compact beat model and its mel frontend. It needs no private songs.

The time reference is the PCM sample where each kick begins. For each reference hit, the closest event within 50 ms is a match. The reference windows are disjoint. A second event in the same window is unmatched. The light metric counts rising edges from off to full on the left outer beam in the compiled frames. The planner can intentionally leave some beats dark or emphasize offbeats. An absent edge on that single lamp does not establish that the whole vehicle went dark.

| Input | Kick starts | Detected beats in window / all detected | Matched beat error p95 | Left outer starts in window / all starts | Matched lamp error p95 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 96 BPM | 64 | 64 / 64 | 2.0 ms | 64 / 64 | 8.0 ms |
| 128 BPM | 64 | 64 / 64 | 3.3 ms | 64 / 64 | 10.5 ms |
| 160 BPM | 64 | 64 / 64 | 2.0 ms | 64 / 64 | 8.0 ms |
| 90 to 150 BPM ramp | 80 | 75 / 82 | 4.2 ms | 75 / 75 | 9.5 ms |
| Variable attack timing and swung hats | 80 | 80 / 80 | 4.0 ms | 79 / 79 | 9.3 ms |
| Two silent breaks | 68 | 68 / 68 | 2.0 ms | 66 / 66 | 7.0 ms |

The steady tests placed all 192 left outer starts within 13.3 ms of their target, with a median absolute error of 5 ms. The speed ramp exposed five missed beats and seven unmatched detections. The main-beam planner can respond to independent transients, so it produced 75 matched attacks on that same ramp. Timing percentiles exclude missed and unmatched events. A low percentile on its own would hide the ramp problem.

The Quick Mix transformer analyzes 30-second windows. When the final window shifts earlier to cover the end of a song, the two windows can overlap by nearly 30 seconds. Quick Mix now splits that extra overlap at the point where both windows have equal context. The same boundary applies when a window contains only silence. The number of inference calls stays the same. The previous [first-window priority](https://github.com/CyberBASSLord-666/LightForge/blob/b462828176676799484eddc79c03dc1507879b1a/play/tests/rhythm-results.md) matched 70 of 80 on the ramp and produced 14 extra beat detections. The change improved the beat estimate. The left outer beam stayed at 75 matched attacks. All five control fixtures retained their beat and lamp counts.

These are synthetic tests of the software clock. They do not measure how a complex song sounds, whether the choreography is appealing, or when the physical lights turn on. Keep the source clock and the fixture response separate when checking the car.

# Offline SCNet evaluation on Android

Use a clean checkout with the [Play build dependencies](README.md), JDK 17 and NDK r28c. From the repository root run

```sh
python3 tools/build_scnet_qa.py
```

The output is `build/play/scnet-qa/LightForge-SCNet-QA.apk` and its source and binary receipt is `build/play/scnet-qa/verified.json`. This ARM64 test app has package name `com.cyberbasslord.lightforge.scnetdrama`, its own storage and a disposable signing key. Production and ordinary QA omit its bridge registration, service declaration, separate JNI library and controls. A new locally generated key cannot update a previous install. Back up any work you want to keep before removing a QA build.

## Review a song

1. Open **LightForge Drama Lab**, import a track and create a Quick Mix. The baseline remains playable if the next step fails.
2. Check that **Phrase dynamics** is on, then tap **Enhance with SCNet**. The app checks the canonical soundtrack and any saved event record. On a miss, it verifies the installed graph and runs native analysis offline. This experiment supports 1 second through 10 minutes. Keep the editor open for the results. Cancellation retires the native run before another can start. After interruption the next separation starts from the beginning.
3. **Preview without source accents** and **Preview source accents** switch between the two arrangements without running separation again. The current arrangement is saved and is also used for export. **Return to Quick Mix** removes the optional layer. Undo works within the current editing session.

## Compare phrase dynamics

Drama Lab installs alongside Motif Lab, Phrase Lab and Melody Lab in separate storage. **Phrase dynamics** starts on for eligible new enhancements. The app remembers an opt-out. Existing enhanced projects retain their saved setting. Change it before enhancement or while previewing the separated sources. Switching it on an enhanced project reuses the existing SCNet analysis. It changes the saved arrangement and exports. Undo or turn the switch off to recover the standard holds. Returning to Quick Mix clears the profile.

This option applies to 20 ms arrangements with zero global offset and no active vehicle calibration, manual lighting cues, music guides or vocal edits. Locked and manually varied sections remain protected. On new enhancements the arrangement pass described below runs first. The hold adjustment then releases supporting lights earlier during quiet passages and spends only the saved lamp time in louder passages. If motif evolution is enabled and recurrence data validates, a second pass matches both harmony and rhythm across neighbouring windows. Two supporting groups can exchange hold time within the same second to echo an earlier shape or its mirror. Neither hold adjustment adds an attack or changes a protected gesture. A song may have no eligible exchanges.

Fresh Quick Mix passes the current job’s five pitch-class frames per second to the recurrence worker even when no persistent audio identity is available. The temporary copy is excluded from rhythm checkpoints. New enhancements with phrase dynamics use `returns-v2`. They check for changing pitch content and choose a reference that also matches an adjacent window. A held chord and a repeated beat alone are insufficient. Saved `returns-v1` arrangements still use the previous matcher. To obtain missing harmonic evidence on an old project, generate a fresh Quick Mix from the original audio in a new project.

Find best take verifies the current arrangement, ranks four candidates with the arrangement pass active, then regenerates the winner with the hold adjustments applied. The score describes the arrangement before this adjustment. The worker verifies the resulting frames before saving. The project stores the versioned profile on its own SCNet record, so earlier projects retain their exact input digest and standard rendering when the switch stays off. An unmarked Android benchmark keeps this option off to maintain the existing baseline. The phrase marker below enables the comparison.

Quick Mix forwards the current pitch classes even if shared storage fills up or the cache entry disappears before recurrence starts. When Quick Mix resumes a saved rhythm after the shared features have been evicted, it can reuse the same job’s verified recurrence record. The original timing, sections, attack and energy data must agree. New measurements take precedence.

For a track with an odd number of stereo sample frames, the 22,050 Hz analysis can finish one 44,100 Hz sample after playback. New Quick Mix shows align the final section to playback. Reopening a saved show leaves the original timing intact. If you turn Musical expression back on, the editor checks the original section, attack and energy data before carrying those pitch classes across the one-sample adjustment.

Run the staged worker and reference checks from the repository root with Node.js and Python 3 available.

```sh
node --test tests/musical-expression.test.cjs tests/scnet-arc.test.cjs tests/scnet-dynamics.test.cjs qa/show-comparison/arrangement-metrics.test.cjs tests/scnet-harmonics.test.cjs tests/scnet-phrase-benchmark.test.cjs tests/melody-gestures.test.cjs qa/show-comparison/backing-dynamics.test.cjs
```

## Source gestures

Quick Mix supplies timing and movement planning. SCNet supplies separate attack candidates for drums, bass, vocals and the residual instruments. The planner looks for corroborating attacks within 30 ms, chooses one role, checks the passage boundaries, available lamps, manual cues and recovery intervals, and replaces an existing exterior gesture. It preserves the original audio, limits changes to channels 1–30 and rejects higher transition counts on adoption. Calibrated shows bypass this refinement. The residual source may contain multiple instruments. Individual drum pieces and words are not labeled. It saves timed features with source and model digests, without keeping four additional audio files.

The treble-v2 detector adds high-frequency attacks only in gaps in the separated drum stream. A rapid soft treble reply can use the two side repeaters, leaving the front turns for emphatic hits. Contiguous vocal and bass gestures adapt their releases to the gap between attacks. Section and phrase boundaries, rests, explicit guides and the next occupied lamp limit those changes. Measured stereo direction takes precedence over the local phrase pattern. Earlier project providers retain their previous arrangements.

Drama Lab estimates a dominant pitch in each of the vocal and residual streams. A corroborating midrange attack in the original audio supplies the timestamp within a 55 ms search. A four-note contour with similar relative rhythm can reuse a lighting route after a key change. Strong stereo evidence, edited regions, anchored takes, other lamps and recovery rules can override that route. The displayed pattern count describes musical candidates. Only `returningSlots` measures a repeated motif position actually rendered on the same lamp.

A single moving light can replace an entire eligible detail burst. A section can spend saved channels on a new attack only in a sparse passage. A returning motif can share a beat. Quieter releases shorten, arrivals keep their existing cues and pickups leave room for a strong hit. See [the isolated guitar checks](../qa/guitarset/guitarset.md) and [comparison method](../qa/show-comparison/README.md).

One disposable record of at most 512 KiB plus a digest lives in the private project directory. It contains events only, bound to the WAV digest, graph digest, detector, app installation timestamp, frame count and expected windows. A fresh run replaces the record atomically after validation. Canceling an in-flight separation never publishes a partial record. The project itself still contains the original WAV. Returning to Quick Mix keeps this record for fast re-entry.

## Repeated melodic gestures

New enhancements record `motifRouting: paired-v4`. Older arrangements retain their original mapping through `paired-v3`. The default planner chose a fixture for each attack independently. Centered notes could take the opposite side of a strongly panned repeat. A second problem arose when a dense arrangement already had a midrange gesture under the return.

All three paired planners first check which occurrences actually earned gestures. A shared lamp must satisfy both placements, including stereo direction, user edits, recovery, hold and per-lamp density. A position with no counterpart keeps its original lamp. One additional strongly panned answer per occurrence can spend a saved channel only when the full minimum hold is already lit by an eligible midrange gesture. It must complete an actual same-lamp match at the original acoustic time. This happens before the optional supporting release adjustments. Those adjustments still cannot add or move attacks.

The second planner searches for an additional line in the same voice or instrumental stream. It allows a key change, octave errors, short ornaments and small differences in tempo. At least four notes must agree across the phrases, or six for a two-pitch figure. It can move existing accents between eligible lamps only if two distinct pitch classes return on at least two different lamps. A failed assignment rolls back the entire line. Timestamps and the number of gestures stay fixed.

`extendedMotifs` counts these additional lines. `repeatTriples` counts motifs with at least three shared positions across the same two occurrences. `pairedSlots` counts positions with two or more rendered gestures. `returningSlots` counts repeated position and lamp combinations, independently checked on the frame table. `pairedMotifs` counts distinct motifs with a return. `repeatSequences` is stricter. The same two occurrences must share at least two position and lamp combinations. `motifBlockers` explains rejected note placements. Strong opposing stereo pans can legitimately leave a paired position with no return.

The third planner completes both earlier searches before looking for longer lines across the remaining gestures. It can follow up to 6.4 seconds between endpoints. A long match needs corroborating notes inside the line, a consistent pitch shift and compatible rhythm. It cannot replace an already matched line. A single pitch class is insufficient.

## Make space for an entrance

New 20 ms SCNet enhancements with Phrase dynamics enabled store `arrangement: arc-v5`. Turning the switch off removes that arrangement and the backing adjustments. This uses the same source events. Older projects keep their saved routing and release rules, including `arc-v1`, `arc-v2`, `arc-v3` and `arc-v4`.

The planner starts with the actual exterior gestures and the local beat spacing before each musical impact. In a continuous passage, the supporting group can widen over as many as two bars. It pulls back briefly before the hit. At low energy or under a repeated melody it narrows the backing and drops competing detail. The second version considers the surrounding second as well as each attack. In sustained loud passages outside a build it keeps the full arrangement unless a melody needs the space. When several lamps carry the same measured beat, one complete group must keep the exact beat and start frame. Downbeats can keep a secondary pair. The first three versions set aside every attack with strength 0.82 or higher. Several frequency bands can saturate near that value for sustained passages. The fourth version protects an existing response to each spaced strong peak and separately checks strong attacks across multiple bands throughout the track. It gives nearby decorative flashes more room in quieter bars. An explicit eighth-note subdivision keeps its grid responses. The impact can spend saved lamp time on up to 80 ms of additional sustain while other lights are still active. The release adjustment can also use the remaining saved channel time for louder answers. The planner leaves full blackouts, existing primary outer beams, source accents, protected roles, movement and cabin commands in place. It cannot add an attack. It does not override user edits, section locks, or disabled outputs. Unedited automatic takes from the same source and section bounds can use the pass.

At high tempos the release adjustment could undo the space before an impact by extending a secondary lamp while another one was still on. From `arc-v3` onward, neither that adjustment nor a repeated-phrase exchange may extend a supporting cue into the final 16 frames (320 ms) before an actual musical impact. The rule leaves existing attacks and minimum holds in place. It does not force a blackout.

The test compares two initial renders and their respective automatic winners. `arrangement.before` and `previousSelected` use the second paired planner with the same backing profile. `after` and `selected` use the longer melody search and the new arrangement. The lab saves the initial enhanced arrangement. Counts in `changes` and `selectedChanges` describe the first pass. A build counts an eligible window, even when no lamp needed to change. All comparisons use the same audio analysis.

The [measurement code](../qa/show-comparison/arrangement-metrics.cjs) counts exterior frames with at least one new light, collapsing linked channels. A paired hit requires both outer beams to go from zero to full on the same frame within 50 ms of a selected attack. The targets are strong onsets from the app, spaced at least 120 ms apart, capped at 1.5 per second. Contrast compares the mean number of lit outputs in the loudest and quietest fifths of whole seconds by the analysis envelope. Arrival lift compares the first 200 ms of each arrival with the preceding 300 ms. A missing response counts. These diagnostics use app estimates and digital commands. Physical response and audience preference need separate evaluation.

## Returns at a different tempo

The fourth routing pass uses existing attacks after the first three passes have assigned their lamps. It checks a single transposition across a moving pitch line, tolerates small differences in tempo, and requires evidence between the ends of longer phrases. Previously matched lamps stay fixed. Timing, stereo direction, density limits, manual edits and section locks retain priority.

A phone benchmark records `priorRouting` on the same source events with the previous routing and the current spacing rules. The benchmark rejects changes to earlier matched lamp positions or source attack and release frames. Counts describe observed lamp paths and do not establish listener preference or transcription accuracy.

## Matched Quick Mix controls

When a new song uses Musical spacing, `quickArrangement` compares Quick Mix with and without this option on the same fresh analysis, before separation. It checks the final commands and regenerates the FSEQ. The transition limit for separated gestures uses the original unshaped Quick Mix as the common reference. The separated version may be more active than the spaced mix. The separated planner runs only once. The regular editor and returned Quick Mix remember the same spacing preference.

New Quick Mix imports use `phrases-v2`. It shares two refinements with `arc-v5`. A second frequency band at strength 0.65 or higher can corroborate an attack at 0.90 or higher on the same 20 ms frame, even after clipped earlier peaks fill the track quota. A strong offbeat at least 35% of a beat after the preceding retained start also survives ordinary thinning. The latter exception does not fill the planned pause before a hit. The saved `phrases-v1` and `arc-v4` profiles retain their earlier spacing rules.

For a direct comparison with the original paired arrangement, `arrangement.priorArc` uses paired-v3, arc-v3 and returns-v2, with the same settings as `arrangement.after`. The original `before` and `previousSelected` controls retain paired-v2 with returns-v2. See [the new spacing tests](../qa/studio-acceleration/musical-spacing.md).

## Reproduce a full-song benchmark

See [the Galaxy S26 Ultra comparison](../qa/studio-acceleration/drama-lab.md) for the first three revisions, including the separate results for the saved shows and automatic winners.

Use the isolated package only. These shell commands run on an authorized Android test device with the QA app in the foreground. Supply a complete local WAV no larger than 128 MiB. `input` must be a readable file outside this app's directory. The preparation marker lets the app create its own file. Writing a new file as the shell user instead can leave the file inaccessible to the app.

```sh
set -e
qa=com.cyberbasslord.lightforge.scnetdrama
dir=/sdcard/Android/data/$qa/files
activity=$qa/com.cyberbasslord.lightforge.MainActivity
test -r "$input"
mkdir -p "$dir"
am force-stop "$qa"
touch "$dir/benchmark.prepare"
am start -W -n "$activity"
for n in $(seq 1 30); do
  test ! -f "$dir/benchmark.prepare" && break
  sleep 1
done
test -f "$dir/fixture.wav"
test "$(stat -c %u "$dir/fixture.wav")" != 2000
am force-stop "$qa"
cat "$input" > "$dir/fixture.wav"
rm -f "$dir/benchmark-result.json"
touch "$dir/benchmark.request"
# Include the versioned arrangement and matched controls
touch "$dir/benchmark.phrase"
# Optional, run a second real separation in the same process
# touch "$dir/benchmark.repeat"
am start -W -n "$activity"
```

With the phrase marker, the test also renders controls without release shaping. The original planner (`legacy`), first paired planner (`prior`) and current arrangement (`baseline`) use the same separation. Comparing the last control with the final output isolates hold adjustments. The `phrase` object measures release changes separately. Its numeric diagnostics distinguish missing pitch-class frames, incompatible playback clocks, rejected recurrence data, matched seconds and successful exchanges. A matched passage may have no eligible backing lamps. These comparisons add work to total time. The source timestamps and native analysis do not change between controls. Omit the phrase marker for an unprofiled run. Keep the phone unlocked until the app is in the foreground.

After the test completes, collect `$dir/benchmark-result.json` and remove the temporary fixture. The imported QA project remains available. Do not interrupt a user's active editing session. Use only approved audio and keep private file names, audio and personal digests out of public test fixtures.

### If SCNet cannot start

Quick Mix can finish while Android has paused the editor. Before fresh inference or the cache check, a marked benchmark waits up to 90 seconds for the original editor to resume. It rechecks ownership before requesting the service. It never retries a rejected start or a failed separation. The Android foreground requirement remains in force. A wait counts toward `totalMs` and appears as `foregroundWaitMs` or `cacheForegroundWaitMs`, separately from polling and inference time. Exclude interrupted runs from speed comparisons.

Phase 4 covers the first analysis attempt. For a failed cache attempt, read these fields inside `cacheFailure`. A repeat run uses `warm`. The report omits Android error text, paths and service tokens.

| Field | Meaning |
| --- | --- |
| `blocked` | 1 for a foreground timeout, 2 for an active file operation, 3 for an inactive benchmark bridge |
| `startRejected` | Android returned no job token. Check service availability and foreground state. |
| `nativeFailed` | The service or bridge reported an error after launch. |
| `invalidResult` | The service response could not be parsed or failed the fresh or cached job checks. |
| `analysisTimedOut` | No terminal response arrived within the polling limit. |

### Interpreting a completed run

The report covers WAV import, Quick Mix, native inference, resynthesis of lighting cues, validation, in-memory FSEQ serialization, a second compilation, byte equality and saving. Each benchmark forces fresh inference first. The separate cache check then starts a new job, verifies identical events and requires zero inferred windows. Compare nativeMs for fresh analysis, cacheMs for reuse and totalMs for the entire benchmark including replay, cache checking and save. Source-edge timing is measured from the chosen detector timestamp plus the requested offset to the first on frame. It excludes model error and physical lamp latency. Phase 8 is the normal completion point. With the repeat marker, phase 10 additionally requires a matching waveform digest and an identical FSEQ after a fresh separation in the same app process. Compare elapsed time, sample PSS and RSS of the main process and its renderer, check thermal status and verify cancellation independently. The report does not measure the Android document picker, ZIP writing to USB, real lamp latency or the accuracy of the inferred sources. Follow the [qualification protocol](QUALIFICATION.md) before promoting this option.

## Automatic takes

Find best take now records the source provider on its own section variations. This keeps existing SCNet accents in the candidate arrangements. Hand-directed takes and saved takes without that field retain their previous section behavior. The selector checks each protected lamp, role, source time and frame span. A different lamp at the same time cannot stand in for the original pair.

The Lab benchmark runs this four-take comparison after the cache check and regenerates the selected take from its settings. It reports selection time separately and checks that source gestures survive and the selected frame digest replays. This check leaves the original enhanced arrangement selected for the user.

## Galaxy S26 Ultra full-song comparison

Two private full tracks ran through a disposable Lab build with paired-v4.
The comparison uses the same source analysis before and after spacing, before
automatic take selection. Rates count exterior starts per second.

| Track | Quiet before → after | Loud before → after | Verified source edges | Returning positions, v3 → v4 |
| --- | --- | --- | --- | --- |
| A | 1.428 → 1.158 | 4.457 → 4.322 | 271 | 11 → 11 |
| B | 2.038 → 1.638 | 3.819 → 3.590 | 446 | 22 → 22 |

Both finished dark and reproduced identical FSEQ bytes on recompilation.
All source edges were within 10 ms of their detected times. Both routing
versions produced 11 repeated sequences in total, including one triple.
The new matcher preserved these returns without increasing their count.
These figures cover the experimental Lab path. They do not establish the
accuracy of the source detector, physical lamp timing or viewer preference.

# Offline SCNet evaluation on Android

Use a clean checkout with the [Play build dependencies](README.md), JDK 17 and NDK r28c. From the repository root run

```sh
python3 tools/build_scnet_qa.py
```

The output is `build/play/scnet-qa/LightForge-SCNet-QA.apk` and its source and binary receipt is `build/play/scnet-qa/verified.json`. This ARM64 test app has package name `com.cyberbasslord.lightforge.scnetpitch`, its own storage and a disposable signing key. Production and ordinary QA omit its bridge registration, service declaration, separate JNI library and controls. A new locally generated key cannot update a previous install. Back up any work you want to keep before removing a QA build.

## Review a song

1. Open **LightForge Melody Lab**, import a track and create a Quick Mix. The baseline remains playable if the next step fails.
2. Tap **Enhance with SCNet**. The app checks the canonical soundtrack and any saved event record. On a miss, it verifies the installed graph and runs native analysis offline. This experiment supports 1 second through 10 minutes. Keep the editor open for the results. Cancellation retires the native run before another can start. After interruption the next separation starts from the beginning.
3. **Preview without source accents** and **Preview source accents** switch between the two arrangements without running separation again. The current arrangement is saved and is also used for export. **Return to Quick Mix** removes the optional layer. Undo works within the current editing session.

Quick Mix supplies timing and movement planning. SCNet supplies separate attack candidates for drums, bass, vocals and the residual instruments. The planner looks for corroborating attacks within 30 ms, chooses one role, checks the passage boundaries, available lamps, manual cues and recovery intervals, and replaces an existing exterior gesture. It preserves the original audio, limits changes to channels 1–30 and rejects higher transition counts on adoption. Calibrated shows bypass this refinement. The residual source may contain multiple instruments. Individual drum pieces and words are not labeled. It saves timed features with source and model digests, without keeping four additional audio files.

The treble-v2 detector adds high-frequency attacks only in gaps in the separated drum stream. A rapid soft treble reply can use the two side repeaters, leaving the front turns for emphatic hits. Contiguous vocal and bass gestures adapt their releases to the gap between attacks. Section and phrase boundaries, rests, explicit guides and the next occupied lamp limit those changes. Measured stereo direction takes precedence over the local phrase pattern. Earlier project providers retain their previous arrangements.

Melody Lab estimates a dominant pitch in each of the vocal and residual streams. A corroborating midrange attack in the original audio supplies the timestamp within a 55 ms search. A four-note contour with similar relative rhythm can reuse a lighting route after a key change. Strong stereo evidence, edited regions, anchored takes, other lamps and recovery rules can override that route. The displayed pattern count describes musical candidates. Only `returningSlots` measures a repeated motif position actually rendered on the same lamp.

A single moving light can replace an entire eligible detail burst. A section can spend saved channels on a new attack only in a sparse passage. A returning motif can share a beat. Quieter releases shorten, arrivals keep their existing cues and pickups leave room for a strong hit. See [the isolated guitar checks](../qa/guitarset/guitarset.md) and [comparison method](../qa/show-comparison/README.md).

One disposable record of at most 512 KiB plus a digest lives in the private project directory. It contains events only, bound to the WAV digest, graph digest, detector, app installation timestamp, frame count and expected windows. A fresh run replaces the record atomically after validation. Canceling an in-flight separation never publishes a partial record. The project itself still contains the original WAV. Returning to Quick Mix keeps this record for fast re-entry.

## Reproduce a full-song benchmark

Use the isolated package only. These shell commands run on an authorized Android test device with the QA app in the foreground. Supply a complete local WAV no larger than 128 MiB. `input` must be a readable file outside this app's directory. The preparation marker lets the app create its own file. Writing a new file as the shell user instead can leave the file inaccessible to the app.

```sh
set -e
qa=com.cyberbasslord.lightforge.scnetpitch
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
# Optional, run a second real separation in the same process
# touch "$dir/benchmark.repeat"
am start -W -n "$activity"
```

After the test completes, collect `$dir/benchmark-result.json` and remove the temporary fixture. The imported QA project remains available. Do not interrupt a user's active editing session. Use only approved audio and keep private file names, audio and personal digests out of public test fixtures.

The report covers WAV import, Quick Mix, native inference, resynthesis of lighting cues, validation, in-memory FSEQ serialization, a second compilation, byte equality and saving. Each benchmark forces fresh inference first. The separate cache check then starts a new job, verifies identical events and requires zero inferred windows. Compare nativeMs for fresh analysis, cacheMs for reuse and totalMs for the entire benchmark including replay, cache checking and save. Source-edge timing is measured from the chosen detector timestamp plus the requested offset to the first on frame. It excludes model error and physical lamp latency. Phase 8 is the normal completion point. With the repeat marker, phase 10 additionally requires a matching waveform digest and an identical FSEQ after a fresh separation in the same app process. Compare elapsed time, sample PSS and RSS of the main process and its renderer, check thermal status and verify cancellation independently. The report does not measure the Android document picker, ZIP writing to USB, real lamp latency or the accuracy of the inferred sources. Follow the [qualification protocol](QUALIFICATION.md) before promoting this option.

## Automatic takes

Find best take now records the source provider on its own section variations. This keeps existing SCNet accents in the candidate arrangements. Hand-directed takes and saved takes without that field retain their previous section behavior. The selector checks each protected lamp, role, source time and frame span. A different lamp at the same time cannot stand in for the original pair.

The Lab benchmark runs this four-take comparison after the cache check and regenerates the selected take from its settings. It reports selection time separately and checks that source gestures survive and the selected frame digest replays. This check leaves the original enhanced arrangement selected for the user.

# Studio acceleration experiment on Galaxy S26 Ultra

The four-worker experiment completed two 13-second demo windows in 65.339 s combined. The reference took 95.257 s. Each comparison includes all 27 unquantized Deux graphs, both stems and both margins. The two outputs per passage were byte-identical across tested modes. These are forced configurations with a warmed device, measured once per mode and passage. They do not establish full-song speed, thermal stability or what the installed adaptive scheduler will choose.

| Original demo start sample | Reference, s | Four workers, s | Eight workers, s | Peak RSS of reference / four workers, KiB |
|---|---:|---:|---:|---:|
| 374850 | 44.619 | 35.500 | 34.314 | 823936 / 742232 |
| 1256850 | 50.638 | 29.839 | — | 827472 / 745312 |

The first series ran reference, four, then eight workers. Android thermal status reached 2 after the eight-worker trial. The second series ran four workers first, then the reference. A sequential four-thread ONNX Runtime call and four concurrent single-threaded calls process different batch shapes. The experimental builds also reuse two private FloatBuffer views per row sweep. The comparison changes both variables. Avoid attributing the entire difference to either one.

The separate Android row microbenchmark, over ten alternating sweeps per arm, gave median 55.779 ms before and 15.445 ms after. ART process allocation deltas were 40,009,728 and 32,768 bytes across the corresponding sweeps. The same host JVM microbenchmark sometimes saw little difference. These timings exclude inference. Use `bash qa/studio-acceleration/test-deux-rows.sh` to check strides, cursor state, raw sample equality and the partial output batch.

## Balanced MDX on the Galaxy S26 Ultra

The first full Balanced test stopped after Android killed the app for low
memory. The app had completed about 32 seconds of separation. The system
reported 3.1 GB resident at exit. A standalone Android test reproduced the
pressure without the editor or a song.

Four time tiles replace each of the twelve largest 3×3 convolutions in the
pinned graph. Each interior tile reads one extra row on either side. Only
the true edges receive zero padding. The outputs rejoin before the next
layer, including all frequency transforms. No weights, windows, input frames
or polarity passes are removed. The app checks the source and derived file
digests, writes atomically and uses a separate v2 native cache profile.

For a repeatable comparison, the isolated Android process used the bundled
ARM64 runtime, four intra-op threads, one inter-op thread, sequential execution,
all optimizations and both memory options off. The input was a [1,4,3072,256]
float tensor filled in order with Java Random(1234L).nextFloat() minus 0.5.
Across the first three calls, VmHWM fell from 3,012,300 to 2,063,696 KiB.
The maximum absolute output difference was 0.0000868, with zero coefficient
violations under the existing MDX comparison thresholds. The ARM results
differed slightly from the original values. On the x86-64 host the outputs
matched exactly but peak memory increased. These are model measurements
on a test tensor. Whole-app and full-song results must be measured separately.

## Hardware accelerator screen

The private on-device runner used the 2.4.6 first temporal and frequency graphs, synthetic input and the QNN build of ONNX Runtime 1.25.1. Static CPU controls bind the same dimension as QNN. The Qualcomm HTP ran 187 temporal operators including 47 matrix or attention operators, and 87 frequency operators including 7 matrix or attention operators. Both graphs retained CPU work.

| Layer | Dynamic CPU warm median | Fixed CPU warm median | HTP warm median | HTP initialization | Worst relative L2 error |
|---|---:|---:|---:|---:|---:|
| Temporal | 121.08 ms | 112.90 ms | 95.07 ms | 18.41 s | 36.77% |
| Frequency | 84.96 ms | 87.54 ms | 54.19 ms | 13.88 s | 0.27% |

The CPU controls matched byte for byte on these inputs. The HTP outputs differed from the reference and initial setup dominated the warm savings. The GPU temporal probe exceeded its 1.5 GiB process limit. Remote restarted during the series and no GPU frequency result was recovered. No QNN runtime, models or personal recordings are included in the repository. This screen does not qualify either backend for Studio.

See [measurements](measurements.json) for sample digests, trial order and numerical comparisons. The [device reproduction guide](DEVICE.md) covers the CPU experiment. The launcher was hardened after measurement and rebuilt on the host. The package installer and the production 2.4.6 inference proof are unchanged. The patch applies only inside the isolated benchmark build. A new production verification would need a fresh qualification with independent music and sustained trials.

## Full songs in the separate SCNet apps

[Melody Lab results](melody-lab.json) compare the earlier SCNet Lab with the [Melody Lab app](../../play/SCNET-QA.md) on the same two full tracks. These two apps use SCNet. The Studio passages above use Deux. The phone ran one fresh in-app trial per version and track, with the earlier trials in a different session. Elapsed times below cover native analysis. The full scripted checks also include import, Quick Mix, rendering, cache verification and selection.

| Track | Earlier → new analysis | Earlier → new sampled peak PSS, MiB | New cache | New four-take selection | Script total |
|---|---:|---:|---:|---:|---:|
| A, 208.051 s | 66.232 → 81.906 s | 2163 → 2127 | 40 ms | 1.372 s | 112.070 s |
| B, 303.680 s | 105.272 → 121.547 s | 2173 → 2083 | 57 ms | 1.911 s | 166.934 s |

Peak PSS sums the app and renderer at each sample. Android thermal status rose from 0 to 2 on A and from 0 to 1 on B. Fresh analysis regressed on both installed trials. The current evidence cannot separate thermal variation and feature cost. Both cache hits recomputed zero windows. Both songs regenerated the chosen take exactly, kept all protected edges within 10 ms of their targets and preserved the other channel families. Those timings use the planner targets and exclude physical vehicle latency.

The isolated native runner compared the earlier detector, melody detection before optimization, and the optimized C++20 transform with shared spectrum storage. Track A took 63.768, 74.487 and 67.356 seconds respectively. B took 113.955, 117.389 and 107.478 seconds. Relative to the earlier detector, peak process RSS fell by about 14 MiB on both tracks. The demo slowed from 17.490 to 26.884 seconds by the end of the series. The cross-library repeat key includes the binary digest, so different builds have different keys. The original onset streams were compared separately and matched on both full tracks. Trial order and thermal samples are included in the JSON. Repeat with cooled, counterbalanced trials before making a performance claim.

In the private full SCNet accelerator screen, the strict GPU session failed during initialization and the strict HTP session failed during finalization. The hybrid trial stopped before inference. The installed APK uses neither backend. No full-song QNN timing was obtained.

## Follow-up on the Galaxy without the fixed test RSS cutoff

[Trial data](galaxy-retry.json) includes both positive and failed results. These were private CLI experiments. The phone's memory pressure and thermal readings still mattered. Removing the earlier 1.5 GiB process cutoff did not fix wide batches. GPU initialization aborted with last observed peaks of 2,859,036 KiB for temporal batch 4 and 2,627,140 KiB for frequency batch 128. The hybrid full SCNet HTP probe aborted during setup after a sample of 5,424,504 KiB. The last samples cannot establish how much memory a successful run would need.

### Reduce independent batch size and preserve attention

For Deux, each temporal invocation can process one band while retaining all 1,301 time positions. Each frequency invocation can process 16 independent time positions with all 60 bands. This changes neither the duration nor the frequency context. Here are warm medians over three synthetic first-layer calls, following one initial call per target. These are per-call comparisons within each row.

| Shape | CPU | Adreno GPU | Hexagon HTP | Worst HTP relative L2 |
|---|---:|---:|---:|---:|
| 1 × 1301 × 256 | 41.052 ms | 62.383 ms | 12.508 ms | 0.0682% |
| 16 × 60 × 256 | 16.013 ms | 36.161 ms | 4.519 ms | 0.2698% |

Both smaller GPU graphs completed but lost to the CPU. The HTP profiles showed 187 and 87 assigned operators respectively, with CPU work remaining. A six-worker frequency pipeline can run multiple CPU calls concurrently, so the per-call comparison cannot predict its elapsed time.

### Compare complete music passages

The ordinary runtime took 41.794 s in reference mode, 30.127 s with six workers, 34.751 s with four and 34.663 s with four temporal and eight frequency workers on demo slot 1. All four produced the same two PCM streams. Worker modes include the row-copy change. See [device protocol](DEVICE.md) for the reproducible CPU arms.

A separate private build used ONNX Runtime 1.25.1 with QNN 2.42. The CPU control used six workers in that same build. The experimental path requested HTP with FP16 enabled on each of the 12 temporal layers, with CPU fallback. Frequency processing, front and both output heads stayed on CPU. Each run covered all 27 graphs, all 60 bands and both margins. The elapsed times below include session setup. Each entry used a fresh process.

| 13-second demo passage | CPU | First compilation and run | Restored contexts | Restored repeat |
|---|---:|---:|---:|---:|
| Slot 1, sample 374850 | 31.667 s | 107.523 s | 22.218 s | 23.282 s |
| Slot 3, sample 1256850 | 27.907 s | — | 23.206 s | — |

The twelve temporary compiled contexts occupied 101,640,189 bytes. Their combined setup time dropped from 84.955 s to 1.525 s on the first restored run. The first restored trials together took 45.424 s against 59.574 s on CPU, 23.8% less elapsed time. The initial compilation penalty is real. These are limited samples and exclude all subsequent lighting work. No speedup is established for a full song, SCNet or the installed app.

The CPU controls reproduced the earlier demo digests. All three full-depth runs on slot 1 matched each other byte for byte. Relative L2 differences from CPU were 0.337% and 0.221% on slot 1 and 0.379% and 0.288% on slot 3 for vocals and accompaniment respectively. The accelerated path fails the existing exact PCM requirement.

As a timing check, split each stream into 882-sample frames, take positive consecutive RMS differences and select the largest rise remaining twelve times, suppressing the five adjacent frames on either side after each selection. Search the central ten seconds only. The follow-up on slot 1 and the restored run on slot 3 matched all 48 CPU landmarks at exact frame resolution. These compare two renderings of the same detector input. They cannot establish instrument recognition accuracy, audible transparency or physical lamp timing.

### SCNet thread count

In the separate native C++20 SCNet trial, the 64-second demo took 23.731, 20.368, 22.330 and 22.290 seconds at four, six, eight and four threads in that order. On the full 208.051-second Track A, four threads took 71.614 s and six took 78.059 s with about 80 MiB higher peak RSS. The event and melody rows matched exactly within each track. Keep four threads for now. These measurements exclude the editor and take selection. No QNN software, compiled contexts, audio or private recording hashes are part of this change.

### Reuse all sessions in one process

The same private runtime then processed slots 1, 3 and 1 in that order. Each series opened all 27 model sessions on the first passage, retained them until the end and used fresh input, output and working buffers on subsequent passages. The HTP trial loaded the previously compiled contexts. The CPU control used the same six-worker settings and session lifetime. All 1,727 inference calls still ran per passage. The first exploratory harness incorrectly required new session counts on reuse. That interrupted series was discarded. The corrected check requires 27 distinct reused sessions and zero new sessions after the first passage.

| Same runtime, session reuse | Slot 1 | Slot 3 | Slot 1 again | Sum | Peak process RSS |
|---|---:|---:|---:|---:|---:|
| Temporal HTP with CPU fallback | 18.936 s | 16.578 s | 17.772 s | 53.286 s | 2.78 GiB |
| CPU only | 31.286 s | 31.186 s | 30.694 s | 93.166 s | 4.28 GiB |

The elapsed sum was 42.8% lower in the hybrid trial. The sums exclude final session disposal and output comparisons. Each output matched its own backend's earlier digest. The HTP series went first, starting at thermal status 0 and ending at 1. CPU started and finished at 1. This is a short experiment with two distinct passages. It does not show that retention alone caused the entire gain, or that keeping every session alive will help the CPU. The 27-session policy is restricted to the lab. The installed QA app uses SCNet and does not contain the accelerated Studio runtime.

The public CPU harness also completed the three-passage sequence with the ordinary runtime and the CPU arena disabled. The three times were 40.100, 29.408 and 31.554 s, totaling 101.062 s or 101.205 s including checks and teardown. Peak process RSS reached 1.37 GiB. All three digests matched the independent CPU controls. The runtime binary also differed from the private CPU arm, so this cannot isolate the allocator's effect. See the [resident test commands](DEVICE.md#retain-sessions-across-passages).

## Full-song Motif Lab results with Phrase dynamics

[Galaxy measurements](motif-lab.json) cover one fresh SCNet analysis per input on the installed [Motif Lab build](../../play/SCNET-QA.md) from c82dbdf. Both full songs matched the previously tested canonical soundtracks. This trial used the four-thread C++20 SCNet path. It did not use Deux or QNN. Elapsed times exclude starting the app and staging the fixture.

| Input | Native SCNet | Full test | Legacy → corrected same-lamp positions | Multi-position repeats | Shortened / extended holds |
|---|---:|---:|---:|---:|---:|
| A, 208.051 s | 61.677 s | 86.935 s | 3 → 5 of 7 | 0 | 227 / 217 |
| B, 303.680 s | 111.779 s | 156.954 s | 7 → 11 of 11 | 3 | 459 / 386 |
| Demo, 64 s | 25.628 s | 41.092 s | 0 → 2 of 2 | 1 | 73 / 66 |

The denominator counts positions with two or more placed gestures after correction. The automatic test compares both routing versions on exactly the same separated notes and settings. The additional profiled render independently checks the effect of changing release times. The two full songs gained six repeated positions with no increase in transition count. The corrected and profiled renders had the same verified return counts. Phrase dynamics changed 1,289 supporting holds across the songs. The separate chroma and rhythm matcher found no qualifying release exchanges on either song or the demo. It is independent of the four-note route matcher.

Both full songs kept all 707 source groups through four-take selection. The selected shows regenerated exactly. Both cache checks inferred zero new windows. All three profiled outputs ended dark, had no source edge errors, held source gestures for at least 100 ms and stayed within 10 ms of their planned audio times. Those checks compare digital commands to planner targets. They do not measure source detection accuracy, vehicle latency or audience preference.

Track A had 10 motif families. Five repeated a lamp position, but none repeated two positions across the same pair of occurrences. Track B had 13 families. Seven repeated a lamp position and three repeated multiple positions. Across the songs, the largest reasons for skipping candidate notes were 51 protected starts and 46 dense passages. The maximum sampled thermal status was 1. One foreground sample on B missed the activity, which resumed and completed. The demo ran last and took longer than the earlier 17.5–17.7 s standalone measurements. These single trials under different conditions do not establish a speedup or regression.

## Whole-song runner

The [Android protocol](full-song/README.md) builds an isolated runner from source, verifies execution provider assignment on each graph and processes every overlapping passage. It supports both a complete CPU control and smaller spot checks. The optional local export reads back both stitched stems and rejects any mismatch. It uses the licensed test environment supplied by the operator. The repository includes no vendor runtime or compiled contexts for this experiment.

### Check the reconstructed timeline

The per-passage comparison includes overlapping samples and context. For one count per musical event on the song clock, first complete both arms and their unindexed `compare` check. Run the independent C++20 comparator before cleaning up. The commands below assume the same device directory and toolchain as the full-song protocol and a canonical track named `track.wav`.

```bash
python3 qa/studio-acceleration/test-stitched.py
compiler="$ANDROID_NDK_HOME/toolchains/llvm/prebuilt/linux-x86_64/bin/aarch64-linux-android26-clang++"
"$compiler" -std=c++20 -O3 -ffp-contract=off -fno-exceptions -fno-rtti -static-libstdc++ \
    -Wl,-z,max-page-size=16384,--gc-sections -s qa/studio-acceleration/stitched.cpp -o "$work/stitched"
adb push "$work/stitched" "$device/stitched"
adb shell "cd '$device' && chmod 500 stitched && ./stitched \$(( (\$(stat -c %s track.wav) - 44) / 4 )) qnn/full-track-cpu qnn/full-track-htp && rm stitched"
```

The comparator uses the same raised-cosine crossfade and checks every emitted sample, including the final partial frame. Each stream independently ranks positive changes of RMS between full 882-sample frames, selects up to 12 per 500 frames across the song (rounded up), and excludes five neighbouring frames either side. A CPU pick can have at most one HTP match within one frame. A match measures timing agreement between renders. It does not establish recognition accuracy.

## Full Galaxy songs with paired-v2 and returns-v2

The [two foreground runs](motif-returns-v2.json) used the installed Motif Lab build. Each ran fresh SCNet separation once, then used those notes to compare the original planner, paired-v1, paired-v2 and paired-v2 with Phrase dynamics. The last two produced identical placement counts. All four produced 7,446 transitions on A and 10,936 on B.

| Track | Quick Mix | SCNet | Whole test | Same-lamp positions, v1 → v2 | Repeated sequences, v1 → v2 | Matched seconds | Release exchanges |
|---|---:|---:|---:|---:|---:|---:|---:|
| A, 208.051 s | 19.477 s | 70.124 s | 98.445 s | 5 → 9 | 0 → 2 | 52 | 7 |
| B, 303.680 s | 35.365 s | 123.647 s | 173.779 s | 11 → 20 | 3 → 7 | 28 | 3 |

The detector delivered 1,041 and 1,519 pitch-class frames. Timed exchanges moved supporting releases inside matched passages. All 717 source groups survived selection among four takes. Both winners replayed exactly, with zero fresh windows for the cache checks. The profiled outputs ended dark, had zero edge errors and stayed within 10 ms of the planned source times. That comparison tests digital timing. Vehicle response, instrument recognition accuracy and viewer preference need separate measurements.

Two earlier attempts stopped at phase 4 immediately after Quick Mix. The old reports cannot distinguish a foreground change from another service refusal. The successful trials stayed in the foreground throughout, with a maximum sampled thermal status of 1. They predate the additional cache recovery, one-sample alignment and benchmark diagnostics in 002a424 and 0c79ad2. Test those changes separately on a rebuilt APK.

## Full-song hybrid result on Track A

The [private Studio trial](full-song/galaxy-a.json) completed all 41 passages on the Galaxy. It ran all 12 temporal layers with HTP work and CPU fallback. The frequency layers, front and both output heads used the CPU. Of 70,807 session calls, 29,520 targeted hybrid sessions. This was a separate Deux runner. The SCNet editor above still runs on CPU.

Android reached thermal status 3 after 33 completed passages. The restart restored all 33 and completed the last eight. Timed prediction summed to 883.416 s for 208.051 s of audio, or 4.25 times the track duration. This includes 50.583 s of QNN setup and excludes cooldown, staging, subsequent analysis and show generation. Peak process RSS reached 3.29 GiB. A fresh local replay check verified all 36,700,160 bytes of each stitched stem without new inference.

The six-worker CPU control reached thermal status 3 after two passages. The monitor stopped it and preserved both completed pairs. The private stage used an earlier checkpoint format. A read-only adapter verified each file and ran the same per-head metrics as [Compare.java](full-song/Compare.java). Each stream agreed on all 24 raw peak positions across these overlapping windows. The [independent reconstruction](stitched.cpp) treated the pair as a 15-second clip. All 18 peaks in each stream matched at the same 20 ms frame, with relative L2 errors of 0.208% for vocals and 0.189% for accompaniment. The last five seconds of this clip use the second window alone. The longer song would blend in the next passage.

Cold setup made the first two passages slower overall on hybrid, 88.419 s versus 68.691 s. The second passage alone took 18.571 s hybrid versus 36.323 s CPU. The difference changes direction with setup and the control is incomplete. A whole-song acceleration claim requires both complete runs. Keep this provider experimental.

# Native GAME execution and Deux allocation changes

This documents the native GAME execution and Deux allocation behavior introduced
for 2.3.2 and retained in the [published 2.4.0 release](https://github.com/CyberBASSLord-666/LightForge/releases/tag/v2.4.0).
The historical measurements below retain their original scope; they are not new
qualification receipts for later changes. See [GAME passage profiling](NATIVE_GAME_PROFILING.md)
for the next release's additional execution measurements.

## What changes

Android can run GAME singing transcription through the pinned ONNX Runtime
1.25.1 CPU backend. The optional adapter retains the original five hash-verified
Float32 graphs (`encoder`, `dur2bd`, `segmenter`, `bd2dur`, `estimator`), eight
diffusion steps, language input, thresholds and deterministic xorshift noise.
It does not quantize, specialize, replace or retrain the models.

The shared JavaScript pipeline still owns the 44.1 kHz PCM clock, 12-second core
windows, two-second context on each side, and per-passage seed
`(2025 + passageIndex * 104729) >>> 0`. Passages remain at most 16 seconds.
Android returns unrounded passage-local notes. Their finite values, pitch range,
time bounds, duration and order are validated before checkpointing and the
unchanged continuation handling, clipping, sorting and rounding logic. Audio
remains on the device; this change does not add a remote processing service.

Separately, native Deux enables the CPU arena and memory-pattern optimization
within each graph session. The existing graph-by-graph session lifetime, original
27 graphs, Float32 processing, 13-second context and all 335 inference calls
remain unchanged. Its native cache profile advances to
`native-deux-onnxruntime-android-1.25.1-v2` so older execution evidence is not
silently reused under the changed allocation configuration.

## Bounded pair execution

The native adapter can process two adjacent, uncached, audible GAME passages
with equal sample counts under one native call. Each original context retains
its language, seed and all eight steps. Five sessions load once, the unchanged
single-passage inference runs twice, and all engine-owned resources retire before
either result is exposed. This is sequential execution of two independent inputs,
not a changed graph batch dimension or concatenated audio context.

The planner keeps unequal first/tail contexts, silence, restored work and old
bridges on their original path. One prepared lookahead is bounded by the existing
16-second passage limit. The pair protocol accepts exactly two inputs and checks
both ordered results before writing either per-passage checkpoint. Cancellation
during the second passage can discard the first passage's unpublished work;
unknown native retirement still blocks fallback and replacement execution.

The [host comparison](../research/throughput-20261026/README.md) measured an 18.3%
lower median for the tested equal-length pair with identical unrounded notes,
but one timing pair regressed and median peak RSS rose about 2%. Mixed-length
pairing was slower and is excluded from automatic scheduling. Physical-device,
whole-analysis and comparative musical-quality claims remain separate.

## Four full passages on Android

For a Studio job with eight available threads under the
[device checks](ANALYSIS_CACHE_RECOVERY.md#automatic-android-performance),
the service can also advertise `native-game-quad-v1`. A group must contain
four consecutive, audible, uncached 16-second contexts. Each includes two
seconds of the original recording on each side of its own 12-second core.
A partially cached run can still use pairs or individual passages on either
side of a gap. The planner never pads a window, splices inputs or discards
a valid checkpoint to make a group.

The bridge checks current headroom before issuing a token. An explicit
pre-upload decline retries the original requests as two ordered pairs.
No other response permits this retry. A group owns at most 11,289,600 input
bytes and shares five verified model sessions across 48 graph calls. Each
passage keeps its original seed and eight diffusion steps. The engine disposes
of all sessions and validates all four note arrays before any result can
reach the existing per-passage checkpoint writer. Cancellation during a group
can leave up to four unpublished passages to repeat on resume.

If six or more full contexts remain, the adapter starts with a useful pair
to measure setup, upload, execution and retirement together. It does not
replay audio for timing. If four contexts take at least twice as long as a
pair, it uses smaller groups for the rest of that job. A missing or invalid
clock also stops further four-passage groups. These measurements are local
scheduling hints. Different passages and changing device conditions limit
comparisons. No timing or phone identifier is stored for future decisions.

The service can wake the waiting WebView immediately after completion.
The notification carries only the active token. The original job, renderer
generation and task must still own it, and the bridge always queries the
native task again for a validated result. Ordinary polling covers lost
notifications and older bridges. Only ephemeral PCM uploads skip a disk
sync. They close before the worker reads them and cannot be resumed.

## Fallback and recovery boundaries

Without an admitted native GAME callback, the existing WASM implementation is
used. Native GAME uses profile
`native-game-onnxruntime-android-1.25.1-v1`. Execution identities distinguish
GAME alone, native Deux plus GAME, native MDX plus GAME, separator-only native
execution, and all-WASM execution; combined profiles preserve that same order.
Completed work is reusable only under its verified matching implementation and
execution identity.

If an admitted native GAME passage becomes unavailable or fails validation,
the worker invalidates GAME and dependent voice/bass/recurrence checkpoints.
Native cancellation and resource retirement must be confirmed, and the full
attempted execution identity must be durably recorded, before the analyzer
restarts under the separate all-WASM namespace. A failed cache fence, failed
lineage write or unconfirmed native retirement stops the attempt instead of
mixing native and WASM evidence. Cancellation is not a fallback success.

## Observed evidence and limits

| Observation | What it establishes | What it does not establish |
| --- | --- | --- |
| Production-engine comparison: public 64-second demo, 98 identical final stitched notes; licensed Falcon mixture excerpt, 5 identical final stitched notes; checkpoint replay also matches | Exact final transcription equality for those exercised inputs and production window/seed plans | General musical quality, lyric alignment, complete-analysis equivalence or physical-device behavior |
| Small raw pitch/feature Float32 differences across native and WASM backends | Raw numerical equality is not claimed, even when the shared final rounding yields identical notes | Automatic quality approval or permission to discard numerical differences |
| Three measured paired Deux host passage comparisons: approximately 11.8%, 11.0% and 17.3% lower wall time; approximately 1.6% higher median peak RSS | A measured host allocation tradeoff for the tested unchanged passage computation | Android speed, whole-song/app latency, battery use, thermal behavior or a 75% speedup |
| Earlier GAME prototype graph-inference timing observations | Feasibility evidence for moving the unchanged graph work to the native backend | A repeated production-engine or whole-application performance benchmark |

The Deux comparison checks complete finite output equality; the GAME comparison
keeps raw numerical differences separate from final-note equality. Neither the
small fixture set nor the prototype timings establish the project's 75%
performance target. Android integration tests and host graph execution are also
not measurements on the user's phone or Tesla.

See the [GAME comparison harness](../tools/game_benchmark/README.md) and
[native execution benchmark](NATIVE_EXECUTION_BENCHMARK.md) for source, model,
input and timing scopes. Their outputs are evidence inputs, not signing authority
or release approval. No receipt or independent sign-off is created by this page.

## Publication remains separate

The [build and release process](../BUILD.md), current full production and Android
verification, exact-candidate integrity checks and original signing identity
remain required. This execution change does not weaken protected rules, replace
an already published version, or make an ephemeral CI signature publishable.
The owner-approved [2.3.2 / 20302 declaration](../releases/v2.3.2/quality-gate-declaration.json)
makes external corpus measurements, blinded human review and physical-device
observations optional for this version. It does not create PASS_TARGET evidence,
waive any automated, signing or package-integrity check, or extend authority to
future versions. Each later release binds its own declaration and verified
source; the published 2.4.0 record is linked above.

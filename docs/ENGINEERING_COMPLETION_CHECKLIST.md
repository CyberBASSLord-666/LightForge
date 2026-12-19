# Comprehensive engineering completion checklist

This ledger describes implementation and acceptance boundaries for the **2.4.3 /
Android 20403** source. It is not a release receipt or a statement that every
long-term music-intelligence requirement is complete. Read
[VALIDATION](../VALIDATION.md) for immutable measurements and historical releases;
check the exact version, source, certificate and payload in
[release-verification.json](../release-verification.json) against
[GitHub Releases](https://github.com/CyberBASSLord-666/LightForge/releases) before
claiming publication. A retained older-version report does not qualify new bytes.

## Reading the status

- **Implemented:** a production code path exists; this alone is not validation.
- **Verified, scoped:** retained evidence covers the named source and scenario.
- **Unverified:** implementation or historical evidence exists, but the current
  candidate or the requested broader claim has not passed its required checks.
- **Blocked:** a specific required verification cannot currently complete.
- **Missing:** requested functionality is absent, or only an optional input
  contract exists. A sidecar schema is not an automatic detector.

Published evidence is indexed in [VALIDATION](../VALIDATION.md). A source
version or an older receipt does not qualify changed application bytes.

## December 19 follow-up under test

After a failed restore the editor keeps autosave, generation and export
disabled until a show opens successfully. **Retry opening show** rechecks the
saved frames. Pending Android completions still require native verification.
The [project lifecycle tests](../tests/browser-transfer-lifecycle.test.cjs)
cover rejected frames, queued edits, retry, new imports and a refused native
restore attempt.

The WebView now encodes each 48 KiB upload chunk directly when available and
scans the returned Balanced spectrum with an indexed finite-value check.
The [bridge benchmark](../tools/benchmark_native_bridge.cjs) compared this
change with commit `3c6ea6f` in Chromium 158.0.8127.0 with native Base64.
After two warmup pairs, six alternating pairs gave the following medians.

| Browser work through the last upload chunk | Previous | Candidate | Verified bytes per trial |
| --- | ---: | ---: | ---: |
| Balanced MDX spectrum | 379.15 ms | 2.05 ms | 12,582,912 |
| GAME vocal input including PCM packing | 82.95 ms | 10.30 ms | 2,822,400 |

Run `node tools/benchmark_native_bridge.cjs` with Playwright Chromium and the
baseline commit available. Each trial checks every decoded byte after timing.
The benchmark uses a simulated bridge. It excludes Android IPC, storage,
inference and result validation. Whole-song timing on the phone remains open.

## November 25 follow-up under test

| Owner concern | Candidate change and evidence | Remaining verification |
| --- | --- | --- |
| Lower rear lamp colors and open trunk | The renderer shows separate red, amber and white fascia sectors and exposes the cargo compartment as the lid rises. The WebGL regression checks illuminated lens pixels and visible cargo from three rear viewing angles. [Preview](PREVIEW_RENDERING.md) · [Hardware evidence](VEHICLE_HARDWARE_EVIDENCE.md) | Observe the changeover, sector extents and movement on the owner’s car and firmware. |
| Long audio processing time | Studio reads less source audio before native separation. Balanced avoids unused FFT outputs. Background jobs omit prior compiled frames and stale analysis from the worker request while preserving the saved project and verified checkpoints. [Measurements and reproduction](../research/throughput-20261125/README.md) | Time representative complete songs on the phone. The 75% target remains open. |
| Preview restore and project safety | Project writes stay blocked until stored frames have been verified and adopted. Regression cases switch shows during a pending restore and exercise a failed restore. [Project transaction tests](../tests/browser-transfer-lifecycle.test.cjs) | Check cold restore, background completion and repeated switching on the phone. |
| Synchronization and musical coverage | Short sung notes retain an attack in the FSEQ. Cabin RGB clears pulses across silence. Previously accepted cues retained their timing in the recorded-show comparison. [Choreography evidence](LIGHT_DISPLAY_REFINEMENT.md) | Judge representative shows by listening and comparing the preview with vehicle playback. |
| Detector coverage | The music editor identifies the available bass source. Studio and Balanced use separated vocals and accompaniment. Optional imported evidence remains identifiable as such. | Accurate automatic isolated bass, dedicated drum classes, lead/backing separation and word alignment need qualified models and annotated evaluation material. |

## Recorded source and verification evidence

**2.4.3 / Android 20403 was published on October 26, 2026.** Its qualified
application source is `300f4e4513cc34cfc0a2febe1cba725a113ca1ab`.
[Production verification 40389113510, attempt 1](https://github.com/CyberBASSLord-666/LightForge/actions/runs/40389113510)
passed all nine sealed production and Android receipts.
[Publication run 40399790514, attempt 1](https://github.com/CyberBASSLord-666/LightForge/actions/runs/40399790514)
passed original-signature, exact-payload and public-asset verification. Use the
[2.4.3 release](https://github.com/CyberBASSLord-666/LightForge/releases/tag/v2.4.3)
and its [published verification report](https://github.com/CyberBASSLord-666/LightForge/releases/download/v2.4.3/release-verification.json)
for that exact APK. [VALIDATION](../VALIDATION.md) records its checksums and
retains the distinct historical 2.4.2 evidence. These results do not establish
every capability below or qualify later application-source changes.

The original 2.4.2 registered host proof measured 18.8186% lower median
complete-passage time,
with eight byte-identical complete outputs. Its conditions, immutable producer
and comparison limits are recorded once in [VALIDATION](../VALIDATION.md).
The current consumer replays that original result with exact numerical/class
identity and fresh candidate/session binding; it does not measure another gain.
Whole-song acceleration, 75% improvement, general musical-quality non-regression
and physical phone/Tesla performance remain unestablished. The scoped dependency
audit and unresolved research declarations remain in
[dependency security](DEPENDENCY_SECURITY.md).

The superseded [October 24 status snapshot](https://github.com/CyberBASSLord-666/LightForge/blob/c8d3d1166db4872da39c6cbe757eabd2992601bd/docs/ENGINEERING_COMPLETION_CHECKLIST.md)
and earlier failed investigations remain recoverable with their original scope.
The capability gaps and continuing acceptance requirements below are retained;
publication does not convert optional inputs into implemented detectors.

## Verification contract

Fresh source-bound production, actual-model, browser and packaged Android
verification, registered-proof admission, original signing and exact payload
integrity remain mandatory. A successful host experiment or test APK does not
satisfy the remaining gates. The version-scoped automated-verification policy
makes physical/external observations optional for publication, not evidence for
unmeasured claims. In particular, retained MDX spectral diagnostics that failed
must stay failed; downstream/decoded-waveform passes are not exact spectral parity.

## Critical acceptance ledger

| Area | Current state and evidence | Required completion / acceptance |
| --- | --- | --- |
| Inference quality preservation | Fresh original-model Linux/JVM profile and scheduler/cancellation/recovery comparisons passed with finite, byte-identical complete outputs; source/model bindings matched. This is not end-to-end release qualification. | Preserve all graphs, precision, context, output and failed probes; rerun applicable source-bound checks after changes and complete browser/packaged Android qualification. |
| Meaningful inference improvement | Registered bounded-host median reduction is 18.8186%, with complete byte-identical outputs under the conditions above. Historical PR56 43.6% and published 2.4.1 32.6% results are separate comparisons, not additive gains. | Measure complete analysis, calibration overhead and representative physical devices before whole-song or phone claims. Never extrapolate stage timing to total analysis. |
| Release-hold integrity | Fail-closed candidate admission verifies the registered immutable producer proof and its execution closure; host proof is distinct from fresh consumer qualification. | Require exact-source sealed production and packaged Android evidence before publication. A runner label, version bump or host pass cannot bypass remaining gates. |
| Original Deux qualification | Original assets, full-output comparison and the scoped registered host timing proof are documented in VALIDATION. | Verify their identity for each candidate and complete remaining platform/full-pipeline gates; preserve original weights, graphs, precision and context. No reduced model or fabricated receipt. |
| Native runtime checks | Fresh 2.4.3 Deux checks and GAME native/WASM final-output/checkpoint comparisons passed. Consult the source-bound receipts for actual note counts and retained unrounded differences. | Preserve source/model/runtime bindings; host comparisons do not establish packaged Android, corpus accuracy, physical-device performance or whole-job speedup. |
| MDX numerical comparison | Mandatory decoded-waveform comparisons on three fixed inputs and the paired downstream gate passed with current source/model bindings. Internal spectral diagnostic remains false. | Preserve failed spectral diagnostics and existing mandatory thresholds; do not claim bit-identical MDX spectra, full-song accuracy or Android parity from these scoped passes. |
| Foreground/background analysis | Foreground service, checkpointed stages, cancellation and saving are implemented. The published candidate suspends completed-preview watchdog budgets while the Activity is hidden or unfocused and rejects stale callbacks after resume. Its packaged emulator lifecycle gates passed in the production run above; physical-device behavior remains unmeasured. | Fresh packaged Android tests: screen-off/background completion, Activity recreation, process interruption, cancel/resume, low-memory paths and durable result save. |
| Completed-project preview | Current source preserves saved arrangements when loading fails, fences superseded opens, and defers legacy Android draw-listener removal until after drawing. Source-bound restore/browser and packaged Android checks passed for the published candidate above; changed application bytes require fresh qualification. | Restore completed and legacy projects; assert first rendered frame, transport/seek, repeated opening, cancellation and current compiled sequence agreement, including API 26-28 and focus loss/resume. |
| Browser and UI execution | Source-bound browser, actual-model browser and packaged Android emulator evidence passed for the published candidate. Browser layout/export/restore receipts retain their exact scenario and simulated-bridge scope. | Rerun affected diagnostics for changed source; DOM or supplemental diagnostics cannot replace sealed release evidence. Physical device/vehicle observations remain separate. |
| Physical phone | No fresh physical-phone observations were produced for this assessment. Earlier connector errors are historical, not a current connection diagnosis. | Use only supported, authorized connection routes when available. Physical testing is optional under the applicable version-scoped publication policy, but physical performance claims need observations. |
| APK/update identity | The published 2.4.3/20403 APK passed original-signature, alignment, checksum and exact qualified-payload verification; use its source-bound release report. | Full exact-source verification, original certificate outside Git, update-compatible install identity, alignment and checksum verification. Never replace the key or uninstall to evade incompatibility. |
| Release publication | 2.4.3/20403 is published with the matching signed payload, verification report and public assets linked above. | Follow [BUILD](../BUILD.md); verify expected remote source, full CI, qualified signed APK and accessible public assets. Never overwrite a released version or use an older receipt to qualify new bytes. |

## Music intelligence and choreography ledger

| Requested capability | Current implementation boundary | Remaining acceptance |
| --- | --- | --- |
| Shared audio representation | Original-clock PCM readers and a reusable rhythm DSP FeatureStore exist. [Typed rhythm/recurrence transform identities](FEATURE_TRANSFORM_CONTRACTS.md), per-record bounds and scoped allocation/copy observations are implemented; host tests cover exact restoration, corrupt descriptors and interrupted publication. No universal cross-analyzer STFT/mel broker. | Broader compatible frontend reuse, live-memory measurements and Android cancellation qualification remain unverified. Never share incompatible frontends. |
| Vocal resampler reuse | Implemented bounded, bit-validated overlap reuse; model weights, precision and sampling coordinates remain unchanged. | Reproduce the [resampler checks](VOCAL_RESAMPLER_REUSE.md), including actual-model and full-pipeline comparison; do not infer device or complete-analysis speedup. |
| Multi-stem separation | Deux/MDX provide combined vocals and accompaniment; typed routing accepts external semantic roles. | Automatic isolated bass/drums/harmonic and lead/backing outputs are missing. Pin actual model weights, licenses, conversion and reference parity before integration. |
| Hierarchical rhythm | Beat This! and optional validated rhythm hierarchy exist. | Corpus evaluation for tempo variation, half/double-time, swing, pickup and irregular meter. An estimated grid is not annotation truth. |
| Vocal understanding | Frame-MN10 singing/speech, GAME sung notes, acoustic expression and pitch/phrase evidence enabled. | Lead/backing separation, reliable rap distinctions and word/phoneme/lyric alignment remain missing or unproven. Acoustic articulation must not be labelled recognized syllables. |
| Drum intelligence | Dedicated percussion schema exists; low-trust mix estimates are experimental and off by default. | Dedicated automatic classed model missing. Evaluate actual supported classes, onset P/R/F1, non-drum false positives and all requested drum subclasses. |
| Bass intelligence | Harmonic notes/phrases from vocal-separated accompaniment, including repeated-note refinement. | It is not isolated bass. Evaluate pitch, attack/release, sustained/sub-bass and kick interference against licensed annotations. |
| Musical structure | Tonal novelty, measured phrase boundaries, recurrence and motifs enabled. | Conventional intro/verse/chorus/build/drop labels and genre-general accuracy are unproven. Evaluate boundaries and recurrence rather than inventing labels. |
| Unified semantic timeline | Validated events, provenance, salience and linked evidence implemented. | Preserve confidence/uncertainty, original clock, input bounds and migration; verify all new detector routes reach this layer without writing vehicle channels directly. |
| Hierarchical choreography | Deterministic planners, vocal expression, motif evolution and important vocal/bass attack protection enabled for new projects. | Evaluate musical coverage, negative space, repetition/evolution, call/response and differentiated climax on representative music; compare final FSEQ, not proposed events only. |
| Density and collisions | Density control/accounting exists; semantic collision allocation remains separately opt-in. | Report unresolved high-salience losses honestly; preserve legal fallback groups, silence and actuator budgets. Low collision count alone is not musical correctness. |
| Vehicle timing | Software command/arrival intent and optional explicit calibration exist. | Physical latency, photometry and closure travel are unmeasured. Do not invent faster actuators to make preview look synchronized. |
| Analysis scheduler | Capacity-one heavy-pipeline admission and Web Locks are implemented. | Resource-aware parallel DAG missing. Measure memory and cancellation retirement before adding concurrency; retain existing safe capacity until proven. |
| Strict quality/performance gate | Fail-closed tooling and owner public authority exist; checked-in locked corpus policy is still a template. | Licensed locked corpus, complete paired metrics, required protected attestations/reviews and statistical evidence remain absent. Publication exceptions do not create PASS_TARGET. |
| 75% total-runtime objective | Not established. Current guidance treats it as an objective, subordinate to quality. | Measure complete paired cold/warm jobs on locked conditions. Never extrapolate a stage percentage to total analysis or claim universal zero regression. |

## Product, export and maintenance ledger

| Area | Existing capability / current work | Remaining acceptance |
| --- | --- | --- |
| Audio import | Android codec-dependent import and 44.1 kHz stereo PCM16 soundtrack conversion exist. Current WAV-reader changes reject malformed RIFF/format boundaries, unsupported extensible subtypes, inconsistent source lengths and invalid sample-read bounds. | Final-candidate malformed-audio and supported-codec tests, long/odd-duration files and source-clock fidelity. Analysis stems must not replace export soundtrack. |
| Projects and recovery | Current source adds duplicate rollback, acknowledged native deletion and transactional browser deletion, immutable settings at asynchronous save boundaries, and ownership checks for late project/analysis callbacks. Failed saved-project reads do not create replacement arrangements. | Complete final failure-injection and packaged Android tests; cancellation and clear-cache must preserve saved shows. Legacy opens must not silently recompose. |
| Editor and UX | Compose/Music/Outputs/Review, cue edits, Undo/Redo and individual output controls exist. The candidate loads the existing keyboard/modal-accessibility layer, restores focus after overlays, and keeps dialog actions reachable on short screens. | Rendered mobile/foldable review, accessibility, repeated clicks/navigation, meaningful failure/progress messages and reliable preview. DOM tests are not visual review. |
| Vehicle model | Source-backed Highland profile, black appearance option and official catalog research exist. | [Hardware evidence](VEHICLE_HARDWARE_EVIDENCE.md) explicitly limits lens mapping/travel. Do not invent unsupported lamps or movement commands; retain correct trunk/body-fixed geometry. |
| FSEQ/USB export | Validated 200-channel uncompressed FSEQ v2, 15/20 ms, soundtrack and project ZIP with CRC/size checks. Current source rejects inconsistent compiled-show metadata, channel counts and durations. Android export-destination grants are retired after completion/failure rather than accumulated indefinitely. | Fresh final-candidate round-trip, duration/movement budgets, filename/root layout, edited project and cache-independent export checks, plus interrupted-save recovery and repeated exports on Android. |
| Diagnostics | Bounded local diagnostic export and durable job summaries implemented. | Recover after process failure; avoid personal audio, credentials and project payload leakage; disclose incomplete observations. |
| Dependencies | Reviewed exporter/bootstrap pins and the scoped October 24 audit are recorded above; [dependency security](DEPENDENCY_SECURITY.md) preserves the remediation history and reproducible model-byte result. | Resolve remaining research declarations and assess transitive/native/system components separately. Research model-output parity and universal security clearance are not established by a clean scoped advisory result. |
| Artifact security | Archive credential/symlink rejection and repository hygiene strengthened. | Final packaging/provenance regression and rendered bundle binding must pass; keep signing secrets and personal files outside artifacts. |
| Repository/PR integration | Musical-display refinement, bounded GAME pairing, PCM/rhythm throughput work and source/APK cleanup are integrated. The current release protocol preserves the original registered proof and requires the 2.4.3 Android GAME evidence. | Verify the final protected-main source after all intended application changes, preserving history, model notices and failed evidence. PR or local passes alone cannot qualify the merged candidate; later docs must name the exact published source. |

## Next safe engineering steps

1. For the next application candidate, verify the final protected-main source
   after all intended source and documentation changes. Bind registered host-proof admission and every fresh
   production/model/browser/Android receipt to that candidate. Preserve failed
   observations and the single-attempt campaign identity; do not rerun timing
   merely to obtain a preferable number.
2. Keep numerical comparisons bound to their exact inputs. Investigate retained
   MDX spectral discrepancies without weakening mandatory thresholds; rerun
   affected comparisons when source/model changes require it.
3. Verify original-signing identity, the exact qualified payload, release tag and
   public assets under [BUILD](../BUILD.md). Neither an earlier receipt nor a
   test-APK build establishes publication. Missing observations and denied
   operations never authorize fabricated evidence, replaced keys or bypasses.
4. Keep bass decimation caching deferred: profiling found only about 9–12 ms
   of duplicate work before cache overhead, while immutable-reader identity is
   not yet a generic API guarantee. Preserve globally ranked articulation and
   existing pass order; do not add memory/identity complexity without benefit.
5. Extend the [typed rhythm transform contract](FEATURE_TRANSFORM_CONTRACTS.md) only with measured, compatible uses before expanding FeatureStore.
   Vocal, bass and rhythm use different rates/windows/frontends; similar names
   do not make their data interchangeable.
6. Build a dedicated-percussion reference/conversion/evaluation path behind an
   explicit experimental flag. Do not enable new detectors on synthetic-only
   evidence or describe external evidence import as completed inference.

Model expansion requires actual pinned weights and reviewed distribution terms,
reference/conversion equivalence, appropriately licensed annotated audio,
resource measurements and detector/choreography evaluation. These are separate
requirements from engineering an adapter. Physical observations remain necessary
only for physical claims, not a blanket substitute for the user's approved
publication policy.

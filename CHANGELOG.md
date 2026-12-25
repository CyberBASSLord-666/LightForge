# LightForge changelog

This is a concise source-change history. Published APKs and their exact evidence
are listed in [GitHub Releases](https://github.com/CyberBASSLord-666/LightForge/releases).
A source version or an entry here does not itself establish publication. The
[pre-cleanup changelog](https://github.com/CyberBASSLord-666/LightForge/blob/07511f5544b688c657773dce8a29d8d31ba68cb1/CHANGELOG.md)
retains detailed historical development notes and their original limitations.

## 2.4.7 — musical spacing and recurring vocal lines

- Leave room before major hits and reduce competing flashes in quiet bars on fresh Quick Mix analyses.
- Keep strong offbeats and attacks supported by multiple frequency bands.
- Compare the same Studio or Balanced arrangement with spacing on and off. Reuse signature lamp patterns for matching sung lines without retiming the notes.
- Run the largest Balanced vocal-separation layers in four tiles. Keep the same model weights and window length, and separate new native checkpoints from older ones.
- Preserve earlier project defaults, authored cues, section locks and the existing release signing identity.

## 2.4.6 — musical headlights, customizable cabin colors and video clips

- Pair main beams on strong musical attacks and check the finished light commands after calibration and manual edits.
- Follow the beat across six cabin zones with editable Quiet, Beat and Peak colors. Saved shows retain their original settings.
- Loop a verified highlight or save one pass between the rehearsal markers. Video export also offers 10- and 30-second clips.
- Choose Efficient or Master compression and check space estimates. Supported Android 10 and newer devices can save videos in the background.

## 2.4.5 — arrangement comparison, cinematic video and vehicle timing

Install over the official 2.4.4 release. If upgrading from an earlier version,
[back up your shows first](docs/USER_GUIDE.md#move-from-243-or-earlier).

- Compare up to four arrangements from a single analysis. Keep original cues, movement and manual edits available for A/B playback.
- Reuse verified native separation across compatible releases, reduce audio copies and show a time range based on live passage times.
- Rework a single passage with six directions and three versions apiece. Check the unchanged frames before adopting a take.
- Add Rainy street, Garage, Photo bay, Director, temporary wraps and local 1080p or 4K WebM export on supported devices.
- Estimate drum attacks, fills and a melodic line from the existing backing track. Reserve priority for authored cues.
- Generate a single-output calibration show, measure a local recording and optionally apply timing corrections. See the [user guide](docs/USER_GUIDE.md#measure-the-car) for limits.
- **Gallery** adds a reflective floor, a window-lit room and soft headlight
  beams. The car has richer paint, glass, wheel and upholstery detail, plus
  shadows traced from its geometry ahead of time. **Close-up** opens eight
  inspection views, including separate left and right lower rear lamps.
- The 3D preview now smooths edges at every quality level, shows colored light
  on the floor and cabin surfaces, and offers six paint finishes. Camera views
  reframe for the screen and Orbit follows the show clock. The cabin cutaway
  reveals all six interior lighting zones. These display choices leave the
  vehicle sequence unchanged.
- When Android's singing model fails after separation, the same analysis can
  reuse the separated audio after checking the source, model, active checkpoint
  and all three audio files. Damaged results trigger a full retry.
- Android reopens each saved ZIP and compares its size and SHA-256 checksum
  before confirming the export. If verification fails, the prepared ZIP stays
  available. Recovery leaves files in the selected destination untouched.
- Play show brings the car and transport controls into view. Short landscape
  screens place the controls beside the car. The closed lamp grid stops
  updating until reopened, while its frame counter continues to advance.
- Musical accent matching searches a bounded interval of the ordered event
  timeline. The [comparison script](research/benchmark-salience-lookup.cjs)
  checks individual matches and the resulting FSEQ bytes against 2.4.4.

## 2.4.4 — separation, timing and guided setup

**One-time fresh install required.** The Android package name stays the same
and the signing certificate changes. If you have 2.4.3 or earlier, obtain the
official APK before uninstalling. Uninstalling deletes local projects and
settings. [Export and restore ZIP backups](docs/USER_GUIDE.md) to keep shows.
Future releases using the new certificate should support in-place updates.

Studio overlaps eligible adjacent windows and recovers checksummed work from
unchanged portions of an edited track. Balanced sends one spectrum for two
native passes. New imports reset song-specific timing corrections. Saved
projects retain their own grid, offsets and manual cues.

Guided creation, rehearsal loops, accessible recovery messages and compact
processing controls make shows easier to build and review. The Highland
preview models separate rear lamp regions and exposes the cargo area as the
lid opens. Test conditions and limitations are in the
[separation measurements](research/android-separation/README.md).

## 2.4.3 — vocal inference, musical expression and leaner payload

Run two adjacent, uncached, audible GAME passages with equal sample counts under
one bounded native call. Load the original five graphs once, infer each original
context with its own seed and language, then retire all engine-owned native
resources before returning either result. First/last unequal contexts, silent
passages, restored work and older bridges keep the single-passage path.

The original-model host comparison measured 18.3% lower median time for the tested
equal-length pair, with identical unrounded notes and five session initializations
instead of ten. Two of three timing pairs improved; one regressed. Median peak
RSS increased about 2%. Unequal-length pairing was slower and is excluded from
automatic scheduling. See the retained [observations](research/throughput-20261026/README.md).

Batch Android PCM16 output into bounded blocks instead of synchronized byte
writes. Use dedicated mono/stereo PCM16 decoder loops and reuse fixed rhythm
band routing between chunks. Preserve source samples, resampling, feature
accumulation, model inputs, precision and analysis settings.

Focused comparisons retain identical WAV bytes and Float32 arrays. Import and
decoding timings describe those stages; GAME timings describe only the tested
native pair. Whole-analysis and phone gains remain unmeasured.

Refine instrumental musical hierarchy, rhythmic decoration density, beat-frame
synchronization, closure feasibility and the calibrated preview. Preserve
protected source, vocal, bass and structural attacks while optional decoration
yields to higher-priority events. These are digital/compiler improvements, not
physical vehicle-latency measurements.

Retire obsolete QA producer copies and unused upstream training/demo inputs.
Keep preview build sources and the historical research-only BeatNet graph out
of APK payloads, while retaining source provenance, model pins and notices.

## 2.4.2 — complete-passage scheduling and recovery

Improve native scheduling admission and retain the original models, repair
project/preview/background recovery, and bound project/backup parsing. The
[published release](https://github.com/CyberBASSLord-666/LightForge/releases/tag/v2.4.2)
and its measured inference scope are indexed in [VALIDATION](VALIDATION.md).

## 2.4.1 — measured native execution and durable diagnostics

Run independent temporal bands concurrently with private buffers and the
original graph, refilling each worker slot as its band finishes. Final production
host qualification measured 32.6% lower median full-passage time, with 28–36%
improvement in every pair and complete byte-identical output. This is not a
physical-phone or whole-analysis measurement.

Calibrate temporal and frequency scheduling on the actual device. Admit only repeated, consistent wins with identical finite
Float32 output; retain the original configuration otherwise. Persist a bounded
policy tied to the model, runtime, OS and device, and preserve cancellation,
one-session ownership and all original model work. First-use calibration has
an explicit, separately measured cost.

Preserve complete job summaries independently of rotating trace logs, including
final saving, restart gaps, native route totals and calibration overhead.
Distinguish calling-thread CPU from process CPU and add per-graph native GAME
profiling. GAME's tested tuning changes did not qualify and are not enabled.

Keep ONNX Runtime 1.25.1, original model weights, precision and context. A newer
runtime experiment was excluded after an unapproved telemetry connection.
Actual-model calibration/cache equivalence and production/Android gates passed
for the [published 2.4.1 release](https://github.com/CyberBASSLord-666/LightForge/releases/tag/v2.4.1);
no 75% whole-job or physical-device speedup is claimed.

## 2.4.0 — source timing, bilateral gestures and physical preview

Keep measured vocal and bass spans continuous across arrangement boundaries;
allocate requested bilateral gestures together; prioritize stronger observed
attacks when nearby candidates compete. Preserve intentional alternating detail,
manual edits, disabled outputs and original source timestamps. Normalize nested
activity ranges and retain overlapping held-note state.

Use one numerical frame-clock rule for raw commands and preview state, and sample
the audio clock immediately before WebGL submission. Correct combined-headlamp
and reverse ground illumination and light diffusion. Add privacy-safe,
source-backed vehicle identity and approximate dimensions, with unknown fixture
parts, optical behavior and physical timing explicitly identified.

Remove repeated DSP and diagnostic work while preserving original inference
models and output fidelity. Validate Tesla xLights channel/format compatibility
against its official fixtures. Direct GPL desktop-engine code is not bundled.
Source-bound automatic production, model and Android checks remain mandatory;
75% total analysis speedup and exact physical-car reproduction are not claimed.

## 2.3.2 — native transcription and inference allocation reuse

Run the original five Float32 GAME graphs through Android's native ONNX Runtime
CPU backend, retaining all eight diffusion steps, contexts, thresholds, language
and deterministic seeds. Keep final stitching and rounding in the shared
pipeline. Add bounded PCM transport, execution-specific checkpoints, confirmed
native retirement before WASM fallback, and safe orphaned-passage cleanup.

Enable native Deux's per-session CPU arena and memory-pattern optimization
without changing its 27 graphs or 335 inference calls. Controlled host passage
comparisons showed lower wall time with byte-identical outputs and slightly
higher peak memory; these are not whole-app or physical-device measurements.

Add source-bound actual native/WASM transcription and checkpoint comparisons,
plus Android JNI completion, ownership and cancellation verification. The
version-specific owner-approved policy makes external measurements optional;
full production/Android checks, original signing and exact payload integrity
remain mandatory. No 75% speedup or general quality improvement is established.

## 2.3.1 — repeated bass articulation and inference experiments

Recover repeated same-pitch bass attacks from short-window harmonic trough and
restart evidence instead of merging them into a single held note. Rebuild bass
phrases, strengths and semantic events from the recovered source-clock
boundaries. Preserve accompaniment-mixture provenance and the existing limits on
isolated-instrument claims. Focused fixtures cover repeated harmonic notes,
decaying plucks, sustained sub-bass, smooth tremolo, kicks, noise and read seams.

Add a source-bound GAME WASM batch-specialization comparison with complete stage
fingerprints, raw tensor parity, unrounded notes, alternating fresh processes and
separate inference/initialization/CPU/RSS observations. The measured candidate
preserved exact output but was slower and remains disabled. A separate native
Deux geometry experiment changed output bytes and was also rejected. Original
models, precision, contexts, steps and production inference settings remain.

## 2.3.0 — musical expression and inference engineering

Add tonal novelty and evidence-supported irregular phrasing to default analysis.
Recommend validated vocal expression and recurring motifs for new projects;
allow compatible saved shows to enable expression without rerunning models.
Preserve selected vocal/bass attacks, historical settings and reversible edits.
Keep oversized optional recurrence from failing a completed long-show analysis.

Add repeated, exact-output native execution comparisons and a separate GAME
backend prototype with strict intermediate-output comparison. The prototype is
not enabled in the app. Retain original model fidelity and the independent
strict performance target. Publication still requires exact-source host/Android
verification and the original update-signing identity.

This source also includes bounded automatic renderer recovery from valid saved
progress and the repository maintenance below. Publication status is recorded
in GitHub Releases, independently of this source history.

### Repository maintenance

Remove verified redundant source/APK transfer pieces, the completed import
machinery, obsolete snapshot/checklist documents and two one-shot recovery
workflows. Consolidate current guides, correct release-status drift, simplify
ignore rules and add a tested repository/documentation hygiene check. No app
version, model, runtime behavior, published APK, signing control or retained QA
evidence is changed by this maintenance work.

## 2.2.5 — published September 16, 2026

Repair completed-project preview restoration; improve bounded timing, resource
and synchronization diagnostics; pin the model-export/host-test toolchain and
strengthen same-session evidence, supervised capture and exact-candidate signing
transfer. Source `9ad78719179a6502adab50a92216ddc74d5dd261` passed all nine
host/Android gates in [run 35038907453](https://github.com/CyberBASSLord-666/LightForge/actions/runs/35038907453).

The owner-approved automated-verification publication policy applies only to
2.2.5 / code 20205. External corpus, human review and hardware observations are
optional for that version; comparative musical quality, a 75% speed improvement
and physical phone/Tesla behavior remain unverified. Original signing and package
integrity requirements remain. See [release notes](RELEASE_NOTES.md) and
[validation](VALIDATION.md).

## 2.2.4 — published bounded analysis update

Add guarded native Balanced MDX execution with complete-pair compatibility
fallback, bounded WASM lifetimes and reused transform buffers. Share execution
ownership, retire failed native allocations before fallback, save/report durable
checkpoints promptly and improve paused-preview/native-crash recovery. Preserve
model weights, quality settings and original update identity. The
[numerical qualification](qa/release-2.2.4/NUMERICAL_QUALIFICATION.md) retains its
spectral exceptions and limited scope; it is not universal parity evidence.

## 2.2.3 — unpublished development precursor

Update native ONNX Runtime to pinned 1.25.1 without changing Studio weights or
batch geometry. Add persisted native execution markers, confirmed-crash
compatibility selection, bounded tombstone decoding and native crash/recovery
instrumentation. These changes were included in 2.2.4; this entry is not a
separate published-release claim.

## 2.2.2 — diagnostics and renderer recovery

Add local bounded Android/JavaScript traces and user-controlled diagnostic export
to Downloads or the system save dialog. Include available process-exit context
without automatic upload or attached music/project payloads. Make renderer
cleanup tolerate detached/retired WebViews and defer recovery UI until foreground.
Keep native Studio quality, background execution and verified-passage Resume.

## 2.2.1 — native Studio and resumable analysis

Move Studio separation to pinned native CPU inference with bounded batches and
reusable buffers. Bind passage/stage checkpoints to source, settings, version and
execution lineage. Add elapsed/reused-work reporting, safer WebView teardown,
screen-off/cancel/resume instrumentation and streaming APK staging. The retained
[Deux comparison](qa/release-2.2.1/DEUX_RUNTIME.md) covers one short host excerpt,
not a full-song or phone forecast.

## 2.2.0 — background analysis

Give an Android foreground service ownership of analysis/composition, durable
single-job state, progress notifications and cancellation. Add user-controlled
notification/battery settings, bounded wake locks, timeout cleanup and Android
lifecycle coverage. No endless restart loop or automatic reboot resume.

## 2.1.0 — Studio workspaces and neural singing

Bundle full-context Deux separation and GAME Large with pinned provenance and
licenses. Add source-clock voice caches, speech/bleed guards, Compose/Music/
Outputs/Review workspaces and a zoomable musical score. Introduce original-key
publication from a qualified CI candidate without private signing keys in Actions.

## 2.0.0 — Precision Studio

Add editable voice/bass cues, independent part timing, passage loops,
collision-aware role routing and final-frame synchronization review. Preserve
checked legacy snapshots and project-isolated edits. Centralize runtime version
metadata and compatible-signing checks. No unmeasured detection-accuracy claim.

## 1.6.0 — separated voice and musical expression

Add offline vocal separation, singing/speech evidence on isolated voice, acoustic
articulation/hold estimates and accompaniment-based bass tracking. Add listening
layers, emphasis presets, passage guides and constrained movement phrasing.
Preserve checked older arrangements. The original APK and checksum remain in
[the historical release](releases/v1.6.0/README.md).

## 1.5.0 — singing and bass-note detail

Add independent singing evidence, bass-note/held-note timing, role emphasis and
seekable analysis lanes. Keep uncertainty and instrumental fallback visible,
retain other musical roles and preserve checked 1.4 frames.

## 1.4.0 — learned rhythm and durable projects

Add full/compact Beat This! analysis, repeated sections, phrase motifs, A/B
editing, Undo/Redo, loops and adaptive rendering. Store compressed checked frame
snapshots; add streaming export, transactional saves and import/export recovery.

## 1.3.0 — structure-aware composition

Improve local tempo, meter, attack timing, phrases and active-audio detection.
Introduce dedicated light planning and movement arrivals governed by preparation,
travel, recovery and command budgets rather than a repeating beat pattern alone.

## 1.2.0 — individual outputs and Highland mapping

Add the documented output catalog, per-output inclusion, light/RGB cues and
independent moving-part tracks. Validate movement prerequisites and return cues.
Correct lamp surfaces/shared channels, remove unsupported fog outputs and keep
outer-beam ramping optional pending vehicle confirmation. Per-lens behavior,
Dance cadence, optics and latency remain estimates.

## 1.1.0 — Highland 3D preview

Replace the projected vehicle with a bundled WebGL 2 Highland model and renderer.
Add black materials, lighting, shadows, lamp glow, stage/camera choices, orbit,
zoom and cabin cutaway. Keep preview state tied to exported commands; geometry
and movement remain visual estimates, not physical validation.

## 1.0.1 — audio transport and playback repair

Fix double-seek PCM range handling behind “Audio data ended unexpectedly.” Validate
WAV ranges, distinguish transport faults, rebuild damaged derived analysis audio
and retain common-format Android imports. Export normalized stereo PCM WAV with
matching FSEQ basenames; preserve original export audio when a very long recording
requires a smaller in-app playback representation.

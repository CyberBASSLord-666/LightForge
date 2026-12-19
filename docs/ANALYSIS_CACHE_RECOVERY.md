# Recoverable analysis cache

LightForge stores disposable analysis data in the origin-private file system
(OPFS). This lets Studio resume interrupted analysis, handle edits and use
the same decoded audio in a second project without repeating all model runs.
The original song remains the export soundtrack.

## Identity and cache domains

`web/analysis/work-store.js` exposes `contentAddress(domain, identity)`. It
serializes JSON values canonically (sorted object keys, no non-finite numbers)
before SHA-256 hashing a versioned domain envelope. The same identity therefore
has the same address regardless of JavaScript property insertion order, while a
different domain has a different address.

The project namespace includes the source, settings, release and runtime.
It owns the final beat interpretation, bass result, semantic timeline,
recurrence and optional vocal enrichment. A matching Studio run can also use
two narrower namespaces.

| Domain | Identity | Reusable work |
| --- | --- | --- |
| `studio-stems` | Decoded stereo WAV SHA-256, release, pipeline, Studio quality, execution path and verified implementation fingerprint | Deux passages, separated stems, voice classifier, GAME passages and completed vocal evidence |
| `studio-beat-this` | Studio stem address, original or analysis WAV role and the SHA-256 of the actual rhythm input | Exact beat and downbeat probabilities before tempo decoding |

Android reuses its existing source hash scans and binds the digests to the job
and frozen request. Project JSON cannot assert those digests. Legacy requests
without them still work. Browser imports hash the immutable Blob bound to the
active playback URL. Changed URLs, missing digests, unverified builds or an
explicit fresh pass cannot select shared Studio results. A native fallback
gets a distinct WebAssembly identity. Balanced keeps its own stage namespace.

Every shared separation hit requires a version 2 marker bound to the expected
stem key and full opaque Studio address. A new voice result gets a unique
revision. When a project reopens its complete bass result, its stem descriptor
and voice revision must both match the active result. A mismatch invalidates
the project's derived data before rebuilding it. Generation checks still
protect individual records during cancellation and native fallback.

### Reusable FeatureStore contract

`web/analysis/feature-store.js` is the production-worker-facing contract for
shared deterministic feature reuse. Its address is derived from exactly:

- the canonical audio SHA-256;
- preprocessing version;
- model versions; and
- analysis configuration.

Project IDs, source paths, and object URLs are deliberately excluded, so the
same verified audio can reuse a feature in another project without turning a
path-like identifier into cache identity.

It supports checksummed JSON values and one-to-four Float32 arrays. Float data
is committed before a small descriptor; an interruption can leave an orphaned
binary record but cannot produce a hit without the matching descriptor. Reads
validate the domain, identity key, feature name, schema, array lengths, and the
underlying atomic/checksummed record. A mismatch or corruption is invalidated
and returned as a miss.

The shared feature store retains energy bands, tonal colour, fine RMS and
chroma. A separate checksummed pair of Float32 arrays holds the full Studio
transformer's beat probabilities. Both must contain exactly one value per
50 Hz frame with finite values in [0, 1]. Corrupt, missing and incompatible
probabilities trigger ordinary model inference. An edit reruns the beat
decoder and summary using the selected tempo and sensitivity.

### Exact repetitions and memory

Within a run, a passage can borrow a completed prediction only if the entire
13-second stereo model input matches, including both context margins and
padding. The native preflight screens candidates with bytes it already reads,
then hashes complete matching candidates. WebAssembly hashes the two decoded
channel views. The index retains digests and checkpoint names. A donor must
still pass the normal checksum, generation, shape and finite checks. Placement
and overlap blending always run at the destination's original sample index.

Direct WebAssembly execution reuses one temporal packing buffer and one mask.
Frequency and head batches take views of live CPU tensors. The proxy path
keeps independent inputs because transfer can detach their buffers. Verified
little-endian checkpoint reads return non-overlapping views of the same
private payload. Consumers must not transfer a channel's backing buffer.

A confirmed desktop browser with cross-origin isolation, at least nine logical
processors and at least 8 GiB reported device memory can use eight threads
during Studio WebAssembly separation. Other stages keep the existing ceiling
of four. Without isolation the browser uses one. Android's native runtime
retains its existing device qualification and thermal policy.

## Atomic checkpoints and resume

Each JSON or float checkpoint is written through an OPFS writable stream and is
visible only after `close()`. The record contains its namespace key, stage name,
payload digest, and (for new records) an invalidation generation. A checksum,
swapped-record, truncated-record, non-finite-float, or wrong-generation read is
a cache miss, never a result.

Invalidating dependent stages first commits a small `cache-control` generation
fence. Physical deletion happens only afterwards as storage reclamation. If an
OPFS writer is still locked during cancellation, the old file may remain on disk
but is generation-stale and cannot become a hit on the next resume. A failed
fence write leaves the previous control record and its checkpoints intact.

A missing/corrupt identity discards the namespace before work resumes. A
control-less namespace migrates at generation zero only when its identity
envelope is itself the pre-fence record format. A missing control record beside
a current identity is treated like a corrupt control: all non-identity
checkpoints are discarded because a lost post-invalidation fence could
otherwise revive a locked stale passage. If OPFS still holds one of those old
files, resume fails safely and tells the user to retry after the previous
analysis stops; it never returns the stale checkpoint. `work.diagnostics()`
returns a bounded, privacy-safe recovery summary (control migration/reset,
corrupt record count, fence count, and pending physical deletes). It contains
no file path, project ID, audio payload, or cache key.

## Stem cache integrity

New `stem-cache.js` completion markers are version 2 and include SHA-256 plus
byte length for `vocals.wav`, `accompaniment.wav`, and `voice-full.wav`. The
digest is calculated as output is written; verification reads in 1 MiB chunks,
so validation never allocates an entire long stem at once. A cache restore
verifies both WAV shape and content before the vocal, bass, or structure engine
can consume it. An interior corruption therefore invalidates the separation
result instead of quietly producing false music events.

Version 1 stem markers remain structurally readable for backward compatibility.
They are not falsely described as cryptographically verified; the next stem
rebuild produces a version 2 marker.

## Cancellation and recovery rules

Cancellation retains only persistent analysis identities. The analyzer terminates
the active worker, and the next run uses the same identity to restore completed
stages/passages. A transient, non-fingerprinted audition still discards its
private work on success or failure. A completed separation marker is removed
before any replacement stem stream is opened, so a killed rebuild never exposes
a mixed old/new stem set.

A forced Android refresh retains its own resumable epoch. An explicit browser
refresh uses transient work storage so repeated requests cannot leave
unreachable passage copies. Normal shared work can remain after a project
is removed. Other work directories older than seven days are eligible for
cleanup on open. The separate stem cache prunes completed sets by size.

## Reproducing the checks

After preparing the models and Playwright, run
`node tools/verify_studio_reuse.cjs`. It loads the full app in a clean
Chromium profile on loopback, checks the first show, reloads, changes tempo,
restores Auto and imports the same bytes into another project. It requires
matching lighting frame hashes for both unchanged runs and checks that warm
edits request zero ONNX graphs. Add `--whole` for the 64-second desktop
run over all twelve overlapping passages.

To compare full model audio for a single ten-second core, run from a checkout
with the baseline commit available. The benchmark verifies the local model
manifest and compares both output hashes without saving audio.

```sh
mkdir -p build
git show e59f4fd7b946523b1c8069d306783f2277aa6724:web/analysis/separator-deux.js > build/baseline.cjs
node tools/benchmark_deux_runtime.cjs --fixture web/demo/glass-castle.wav --passage-start-second 18 --implementation build/baseline.cjs --threads 4 --output build/baseline.json
node tools/benchmark_deux_runtime.cjs --fixture web/demo/glass-castle.wav --passage-start-second 18 --threads 8 --exact-report build/baseline.json --output build/candidate.json
```

These local checks cover correctness and host timing. Device performance
and release claims require separate controlled measurements.


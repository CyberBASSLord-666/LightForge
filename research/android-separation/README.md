# Android separation performance

The new Android path can process two independent Studio windows at once.
Balanced can run both MDX polarities with one WebView transfer in each
direction. Both changes are automatic and local. No cloud service, GPU,
precomputed music or special user setting is required.

## What was measured

The inputs come from the bundled Glass Castle demo. Measurements used the
pinned ONNX Runtime 1.25.1 CPU provider on a nine-vCPU Linux x86-64 host.
They cover selected passages. A phone also pays for service startup, WebView
and storage, and may throttle or decline parallel work entirely.

| Test | Original | New | Less elapsed time |
| --- | ---: | ---: | ---: |
| Studio, six passages in three pairs | 233.40 s | 131.91 s | 43.5% |
| Balanced, three separate cold jobs | 22.83 s | 15.55 s | 31.9% |

[Studio results](studio.json) include the raw observations, input hashes,
profile timings, peak process memory and full output hashes. Each pair used
one JVM per passage, sequentially or concurrently, alternating which mode
went first. Each JVM ran the original reference configuration with four
threads. Both arms include startup, preflight, the complete 27-graph model,
publication and shutdown. Individual paired reductions ranged from 38.7%
to 45.9%. All 6,879,600 Float32 samples across the six two-stem comparisons
were finite and byte-identical, including both margins. A preliminary run
with a separate launcher also saved 40–43% per pair. The repeat used the
checked-in verifier on a shared host with some concurrent test activity.
Peak RSS reached 825 MiB for an individual JVM. The app must have room for
two workers to use this approach.

[Balanced results](balanced.json) compare the production four-thread raw
calls with a paired job given an eight-thread budget. Each cold job includes
JVM startup, a fresh model cache, 48 KiB uploads through the Java task,
both native passes, output retrieval, combination and decoding. The original
input FFT and actual WebView are outside this timer. At 0, 16 and 35 seconds
the two paths matched for every combined spectral coefficient and every
sample of both emitted cores. Individual reductions ranged from 29.4% to
34.1%. The combined result includes the change in thread count. It does
not isolate the effect of eliminating the second transfer.

Reproduce with the repository toolchain, native host JAR and restored model
assets. Both tools remove intermediate audio on exit.

```sh
python3 tools/studio_lookahead_benchmark/run.py --run
node tools/mdx_benchmark/run.cjs
```

## When Studio overlaps work

The worker marks a neighbor only if both consecutive inputs require fresh
inference on an immutable source. The main service preserves the verified
remaining count, calibration and source order. Its original device scheduler
has priority. At least two ordinary controls must finish first. Jobs starting
with 24 or more useful windows reserve the first four calls for the existing
qualification and require its return to baseline plus two ordinary controls.
A saved policy also blocks the helper. The secondary process has one
reservation and no independent calibration budget.

The helper requires Android 10 or later, a 64-bit process, eight available
processors, at least 7 GiB of reported RAM, 3 GiB free above the low-memory
threshold, normal thermal status and battery saver off. It has its own
inference gate, crash marker, diagnostics and model cache with verified hard
links to the main model files. It observes memory, thermal state and active
job ownership while running. Only a matching private reply with the correct
job, token, sample position, size and SHA-256 can enter the original ordered
checkpoint and crossfade path. A missing, cancelled or invalid helper result
falls back to the main worker if the job is still active.

The first pair is useful work. Keeping the helper requires completing each
pair in at most 1.7 times the faster solo control, including binding and
handoff. This represents a 15% margin against two such solo calls. The
guard compares different windows, so it is a runtime heuristic. Short jobs
may finish entirely on the main worker. A slower pair, pressure, service
failure or loss of model links disables overlap for that job.

## Reusing unchanged Studio audio

Up to four recent compatible indexes can donate a checkpoint. Each lookup
requires an exact digest of the full padded 13-second stereo input, matching
model and runtime identity, intact invalidation records and verified output
bytes. Forced fresh analyses bypass this lookup. Overlapping input reads
advance by five seconds. The index holds hashes and offsets only.

In a deterministic 64-second test a one-bit right-channel edit at 11.5
seconds affected three of twelve inputs. Nine checkpoints were reused, and
the final mix matched a cold run. This test uses a deterministic prediction
substitute and measures avoided calls. A newly imported unrelated song
should expect no reuse.

## Balanced safeguards

The new bridge must explicitly advertise the paired protocol. Android
inverts the original spectrum, runs the second model pass and rounds the
double-precision difference to Float32 after halving. It keeps a 12 MiB
scratch buffer until release. Battery, memory and thermal checks limit the
eight-thread path. A downshift lasts for the rest of the job. Older bridges
keep the original two calls. A failed native ensemble still fences dependent
work before a WebAssembly restart.

Physical Android speed, sustained temperature, battery cost and complete
song time still require measurement. These observations do not replace the
existing release qualification or its immutable inference proof.

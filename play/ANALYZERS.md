# Choosing an audio engine for LightForge

Start with **Quick Mix** for an editable first show. Keep the editor open while it measures beats, transients, energy and repeated passages on the original mix. The full edition also offers Studio and Balanced for isolated singing, vocal pitch and bass tracking. The Quick Mix edition omits the optional weights.

## Android trials in priority order

Ranked for offline deployment and the ability to improve lighting cues, as of December 22, 2026. This is an evaluation order. No vendor has demonstrated better lighting or faster separation on a LightForge phone test.

| Trial | Why test it | What could rule it out |
| --- | --- | --- |
| 1. [Rapidly SDK 1.2.0](https://github.com/rapidly-labs/rapidly-sdk/releases/tag/v1.2.0) | The [Android ARM64 package and C API](https://github.com/rapidly-labs/rapidly-sdk/blob/v1.2.0/README.md) support a 1,468 KB music model with vocals, bass, guitar, drums, piano and residual audio. The [offline license key](https://github.com/rapidly-labs/rapidly-sdk/blob/v1.2.0/LICENSE) verifies locally. | The [C API](https://www.rapidly.io/docs/sdk/bindings/cpp) documents bus gains and a processed audio read. Verify independent PCM outputs from one pass. Request an unwatermarked evaluation and commercial offline terms. Measure actual offset and throughput. The 96 ms figure describes model latency. Android throughput is unverified. |
| 2. [AudioShake Local Inference](https://developer.audioshake.ai/sdk/overview) | Native Android ARM64, CPU or GPU. The [SDK](https://www.audioshake.ai/products/sdk) offers drums, vocals, bass and other audio. Its buffer interface fits a local PCM pipeline. | Confirm a safe offline provisioning method for encrypted models and credentials. The [API catalog](https://developer.audioshake.ai/models) lists six drum-kit outputs. Require separate confirmation for the Android SDK. |
| 3. [LALAL.AI local SDK](https://www.lalal.ai/local-processing-sdk/) | The C API accepts stereo PCM, returns selected stems in individual buffers at the input rate and supports stored audio. Evaluation is free. Commercial terms are negotiated without per-minute fees. | Android builds are by request. Confirm chipset coverage, file mode, available stems and offline activation. Keep headers and examples private. Distribute only licensed runtime libraries. |

**Also test direct event detection.** [Desert Ant Groove](https://desertant.com/docs/groove/) estimates kicks, snares, hats, bar starts, section groups and energy from the mix in a 3.7 MB model. Compare these cues with Quick Mix before paying for stem separation solely to improve drum timing. Its [standard terms](https://license.desertant.com/terms) require license requests. Offline distribution needs a written agreement. Matching GAME’s sung-note transcription requires a separate note tracker.

## Conditions for shipping

- Require written commercial app and model redistribution terms, offline first launch and restart, and a plan for expired or unavailable licenses. Keep credentials and proprietary SDK material out of the public repository. Verify [16 KB page support](https://developer.android.com/guide/practices/page-sizes) in every shipped native library. Retain Quick Mix on unsupported devices.
- Test a C++20 adapter with 44.1 kHz stereo PCM and a single source sample clock. Accept variable output lengths, consume borrowed buffers before reuse, drain the tail and verify the exact final duration. Measure sample alignment before applying any delay correction. Require separate stem buffers for simultaneous drum, bass and vocal cues.
- Ship an optional engine only if blinded show comparisons improve and timing, memory and recovery checks pass on both device classes below. Keep the initial Quick Mix preview available independently. No paid SDK, cloud upload or API key is enabled by this comparison.

## Other options

| Candidate | What it could change | Verify before licensing |
| --- | --- | --- |
| [Essentia MELODIA](https://essentia.upf.edu/reference/std_PredominantPitchMelodia.html) | Track the strongest melodic contour directly in a mix. Test mapping confident contours to cabin color while leaving percussion on exterior lamps. A solo instrument may dominate where a singer is quiet. | Get [commercial terms](https://essentia.upf.edu/licensing_information.html) for the specific algorithms and any additional dependencies. Check Android CPU cost, tracking errors and confidence dropouts. This is a pitch contour, not an isolated voice or a GAME-equivalent transcription. |
| [Superpowered](https://superpowered.com/music-analysis-bpm-key-detection-waveform) | Native beat grid, bar starts and frequency bands. Compare with compact Beat This! for the first pass. | Verify downbeats, rubato and speed. This route skips stems. Check [licensing](https://superpowered.com/pricing) for both Play and GitHub distribution. |
| [Music AI Embedded](https://music.ai/embedded-ai/) | Local separation for embedded systems. | Confirm the exact Android targets, models, ARM64 runtime, offline rights and fees. Get results on the same recordings. |
| [Music AI API](https://music.ai/pricing/) | Remote analysis would move inference off the phone. At listed pay-as-you-go rates, four minutes of separate vocals, drums and bass jobs at $0.07/min each plus beat transcription at $0.03/min costs $0.96 before other services or retries. | This changes the offline product. Include upload, queue and download time, usage controls, secure backend, music rights, deletion, consent, policy and Data safety review. The example price does not apply to the embedded SDK. |

## Make the comparison repeatable

1. Use the same cleared PCM files and sample clock in every run. Include dense electronic drops, live drums with tempo drift, quiet vocals, syncopated bass, pickup notes and real rests. Mark downbeats, major attacks, rests, phrase boundaries and isolated note entries by ear before listening to the generated shows.
2. On a recent ARM64 phone and a lower-memory device, run each mode cold, cached and after sustained use. Record first usable preview, total processing seconds divided by track duration, peak memory, temporary bytes, battery use, thermal slowdowns and cancellations. Check the final sample count. Measure latency on aligned reference material before compensating any fixed delay.
3. Compare precision and recall against the marked cues, median and 95th-percentile timing error, and drift at the beginning, middle and end. Inspect actual FSEQ frames after quantization and fixture recovery rules. Count unrelated double flashes, missed major hits and light spill across rests. Preserve manual edits when replacing analysis.
4. In matched previews, keep the song, gain, style, seed, frame rate and camera identical. Let the kick lead strong accents, let the rear lamps trace bass duration and use interiors for quieter sustained color. Compare restrained verses and recurring chorus motifs, with the strongest contrast reserved for the main return. Score visual clarity without knowing the engine.
5. Check the exported sequence on the supported vehicle. Use synchronized sound and high-frame-rate video to measure actual lamp delays. Separate a constant playback offset from cumulative drift and record per-fixture differences. A zero frame discrepancy inside the file cannot prove simultaneous physical illumination.

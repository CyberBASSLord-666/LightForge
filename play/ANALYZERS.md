# Choosing an audio engine for LightForge

Start with **Quick Mix** for an editable first show. It measures beats, transients, energy and repeated passages on the original track. It avoids every separation pass. Keep the editor open. Studio and Balanced remain available for isolated singing, vocal pitch, bass tracking and more detailed cues. Beat-only work cannot reliably assign a vocal syllable, snare or individual bass note in a dense mix.

## Where a paid SDK can help

| Candidate | What it could change | Verify before licensing |
| --- | --- | --- |
| [AudioShake SDK](https://www.audioshake.ai/products/sdk) | On-device Android separation. Evaluate vocals, drums, bass and residual instruments. Direct drum and bass cues could improve separation between light roles. | Get an Android ARM64 trial, offline activation and redistribution terms, model sizes, sample delay and time to process a complete file. A real-time streaming claim does not establish faster-than-real-time batch processing. |
| [Superpowered](https://superpowered.com/music-analysis-bpm-key-detection-waveform) | Native beat grid, bar starts and frequency bands. Compare with compact Beat This! for the first pass. | Verify downbeats, rubato and speed. This route skips stems. Check [licensing](https://superpowered.com/pricing) for both Play and GitHub distribution. |
| [Music AI Embedded](https://music.ai/embedded-ai/) | A second potential local separation provider. | Confirm the exact Android targets, models, ARM64 runtime, offline rights and fees. Get results on the same recordings. |
| [Music AI API](https://music.ai/pricing/) | Remote analysis would move inference off the phone. At listed pay-as-you-go rates, four minutes of separate vocals, drums and bass jobs at $0.07/min each plus beat transcription at $0.03/min costs $0.96 before other services or retries. | This changes the offline product. Include upload, queue and download time, usage controls, secure backend, music rights, deletion, consent, policy and Data safety review. The example price does not apply to the embedded SDK. |

A separator alone cannot replace GAME's sung-note transcription. If the new model supplies only stems, license or replace the transcription component separately. Remove superseded weights from the shipped bundle and recheck notices and terms. No paid SDK, cloud upload, telemetry or API key is enabled here.

## Make the comparison repeatable

1. Use the same cleared PCM files and sample clock in every run. Include dense electronic drops, live drums with tempo drift, quiet vocals, syncopated bass, pickup notes and real rests. Mark downbeats, major attacks, rests, phrase boundaries and isolated note entries by ear before listening to the generated shows.
2. On a recent ARM64 phone and a lower-memory device, run each mode cold, cached and after sustained use. Record first usable preview, total processing seconds divided by track duration, peak memory, temporary bytes, battery use, thermal slowdowns and cancellations. Check the final sample count. Measure latency on aligned reference material before compensating any fixed delay.
3. Compare precision and recall against the marked cues, median and 95th-percentile timing error, and drift at the beginning, middle and end. Inspect actual FSEQ frames after quantization and fixture recovery rules. Count unrelated double flashes, missed major hits and light spill across rests. Preserve manual edits when replacing analysis.
4. In matched previews, keep the song, gain, style, seed, frame rate and camera identical. Let the kick lead strong accents, let the rear lamps trace bass duration and use interiors for quieter sustained color. Compare restrained verses and recurring chorus motifs, with the strongest contrast reserved for the main return. Score visual clarity without knowing the engine.
5. Check the exported sequence on the supported vehicle. Use synchronized sound and high-frame-rate video to measure actual lamp delays. Separate a constant playback offset from cumulative drift and record per-fixture differences. A zero frame discrepancy inside the file cannot prove simultaneous physical illumination.

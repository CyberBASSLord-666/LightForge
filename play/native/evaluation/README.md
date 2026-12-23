# Compact SCNet evaluation on Linux

This optional C++20 provider separates drums, bass, vocals and other instruments for the same cue extractor as the mix provider. The drum stem contains the whole kit. The vocal stem does not supply sung notes. Neither the weights nor ONNX Runtime headers are included here. Android qualification uses the same provider through the [SCNet JNI adapter](../README.md#scnet-job-lifecycle). The native Quick Mix build remains independent.

## Reproduce a local comparison

Use a trusted [ONNX Runtime 1.25.1 CPU installation](https://github.com/microsoft/onnxruntime/releases/tag/v1.25.1), a C++20 compiler and the [audiojs compact model at revision e71bcdb](https://huggingface.co/audiojs/scnet/tree/e71bcdb42bce1d62b7fae25ba90fcbcf90f73f46). Use the same local LightForge PCM16 stereo WAV at 44.1 kHz for both runs. Keep the 12,900,277-byte model in a private directory outside the app. Set `ORT` to the directory containing `include` and `lib`, `MODEL` to the graph and `WAV` to the test recording. From the repository root run

```bash
set -eu
work=$(mktemp -d)
printf '%s  %s\n' 98228931494151762a1c4ab1ec7899a894b1f81fd4a509921a9d2f9bacc50845 "$MODEL" | sha256sum --check -
g++ -std=c++20 -O3 -ffp-contract=off play/native/{cues,measure}.cpp -o "$work/mix"
g++ -std=c++20 -O3 -ffp-contract=off -DLF_SCNET_EVALUATION -isystem "$ORT/include" \
  play/native/{cues,measure}.cpp play/native/evaluation/scnet.cpp \
  -L"$ORT/lib" -Wl,-rpath,"$ORT/lib" -lonnxruntime -o "$work/scnet"
"$work/mix" "$WAV" > "$work/mix.json"
"$work/scnet" "$WAV" "$MODEL" > "$work/scnet.json"
printf 'Cue timelines saved in %s\n' "$work"
```

Verify the graph before running the probe. Its provider ID identifies this specific graph and processing configuration. Compare events to independently marked musical attacks. Count missed and spurious events per lane, timing errors, peak resident memory and elapsed seconds per audio second. A higher event count does not establish better choreography.

## Synthetic controls

With Python 3.11 or newer and NumPy installed, use the same shell variables to run all six 11-second fixtures. The probe checks the model digest first, then runs the two binaries sequentially. Each reported pair gives matches and total reference attacks.

```bash
python3 play/native/evaluation/probe.py "$work/mix" "$work/scnet" "$MODEL"
```

These are observed matches within ±20 ms on a Linux x86-64 host. Each cell shows the v2 mix detector first and the detector on the corresponding SCNet stem second.

| BPM | Kick | Snare | Quiet hat | Plucked bass | Synthetic vowel |
| --- | --- | --- | --- | --- | --- |
| 96 | 8/8 → 8/8 | 8/8 → 8/8 | 16/16 → 16/16 | 5/11 → 11/11 | 0/11 → 1/11 |
| 128 | 11/11 → 11/11 | 11/11 → 11/11 | 22/22 → 11/22 | 12/15 → 15/15 | 0/15 → 3/15 |
| 160 | 14/14 → 14/14 | 13/13 → 13/13 | 27/27 → 13/27 | 7/18 → 18/18 | 0/18 → 4/18 |

On these three development fixtures the original broadband detector at [a1da586](https://github.com/CyberBASSLord-666/LightForge/commit/a1da5861c80489edbeb6b5e58bc44d491f5d051a) matched 64/130 percussion marks. The complementary high-frequency detector brought this to 130/130. It also produced 26 other mix events. SCNet matched 105/130 with two other drum events and improved bass matches from 24/44 to 44/44. The 41 ms synthetic vowel attacks expose a remaining weakness.

Three further controls test swing and timing variation. Each entry gives the number of events within ±20 ms of a drum mark and the count outside all such windows. For the first two cases there are 36 drum marks each. The third has 18 picked notes and zero drums.

| Control | Mix matches | Other mix events | SCNet drum matches | Other SCNet drum events |
| --- | ---: | ---: | ---: | ---: |
| Soft kick without a click | 32 | 1 | 27 | 0 |
| Kit with bright picked notes | 32 | 8 | 27 | 2 |
| Picked notes alone | 0 | 14 | 0 | 0 |

Mix cues include any instrument. A picked note can provide useful timing, but turning every such cue into a drum flash would be a mistake. This is why the mixed lane can refine existing lighting decisions only. The isolated drum lane contains the entire kit. Neither detector names drum pieces. Reference windows across the drum types are disjoint. These deliberately simple fixtures do not establish performance on real vocals, viewer preference, accuracy on a physical vehicle or superiority to a licensed separator.

## Processing and limits

- The graph takes four complex spectrogram planes in left real, left imaginary, right real, right imaginary order. Each window holds 485,100 stereo frames. The signal is zero-padded to 486,400 before centered reflection. The rectangular transform uses 4,096 samples, hop 1,024 and unitary scaling. The inverse averages overlapping frames and crops to the original length.
- The [reference pipeline](https://github.com/audiojs/neural/tree/main/packages/neural-separate) uses whole-track normalization and a 2.75 s stride. This streaming experiment normalizes each 11 s window independently, advances 8.25 s and crossfades the shared 2.75 s linearly. A nearly cancelling stereo pair uses stereo power for scaling. Each incomplete final window uses reflection above half length and zeros otherwise. The first and last windows use no extra context beyond the song. Evaluate seams, especially on loudness changes.
- The provider emits all four lanes on the source sample clock. A short track still costs one full inference unless silent. One extra sample after a full window can require another inference. The Linux CLI runs synchronously. The Android worker checks cancellation during transforms and can request termination inside a blocking inference. Measure cancellation latency, temperature and memory on target phones and verify fallback before production use.
- On an AMD EPYC Linux host with four CPU inference threads and the memory arena and memory patterns disabled, a synthetic 11-second test took 4.23–5.83 s for processing, plus about 0.25–0.28 s for startup. One extra frame took the total processing time to 8.63–9.03 s. The highest process memory observed across those runs was 1.34 GiB. These small probes do not establish Android performance or parity with another separator.

## Distribution review

The [model card](https://huggingface.co/audiojs/scnet/blob/e71bcdb42bce1d62b7fae25ba90fcbcf90f73f46/README.md) cites the [weight author's MIT confirmation](https://github.com/starrytong/SCNet/issues/35). Preserve the license and attribution to starrytong, the checkpoint distributor and audiojs for the conversion. Review the card's [MUSDB18-HQ](https://sigsep.github.io/datasets/musdb.html) training-data caveat and applicable redistribution terms before any commercial release.

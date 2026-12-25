# Comparing a show with a published reference

Use a local pair of authorized FSEQ files and the exact same soundtrack. Keep both the creator's files and the music outside the repository. This offline check measures exterior command patterns. It cannot decide who made the better show.

Install NumPy in a Python 3.11+ environment. Decode once to stereo PCM16 WAV at 44.1 kHz, preserving time zero. Import that version into LightForge, use an unedited 20 ms show and export it. Keep the original reference on its own clock. Run from this folder.

```sh
python3 -B -m unittest -v
OPENBLAS_NUM_THREADS=1 python3 compare_fseq.py track.wav original.fseq quick.fseq enhanced.fseq selected.fseq
```

The JSON reports the inputs in command-line order. Check time zero and the source before comparing. The script rejects a duration discrepancy greater than one frame. Matching durations alone cannot establish identical edits or compensate for MP3 delay. The check accepts uncompressed, non-sparse FSEQ v2 with 48 or 200 channels, an interval of at least 15 ms and audio from 1 through 600 seconds.

## How to read the measurements

- Count 20 available exterior outputs on the North American Highland profile. Collapse linked beam channels and the four marker channels. Omit unfitted fog lights and exclude cabin, display, port and movement commands. Values from 128 up count as an on command. Fade durations and physical lamp latency are unknown.
- Find up to 1.5 prominent positive log-spectral changes per second of audio, with at least 120 ms between peaks. The detector uses 1,024-sample Hann windows on a 10 ms clock, independently of LightForge. Neither a note label nor a private reference timing track enters the generator.
- A group contains every exterior rising edge on one frame. Count each group and each peak at most once per tolerance. Coverage divides matches by peaks. Aligned group share divides by groups. Interpret these with groups per second, because additional flashes can raise coverage by chance. The baseline subtracts mean coverage at 31 uniformly spaced circular time offsets. It is a diagnostic, not a significance test.
- Contrast is the 90th minus 10th percentile of the average number of active outputs in complete one-second blocks. Dark time covers all frames without an exterior on command. A dark frame may still include a display, a fading light or a moving panel.
- Compare four-second excerpts using eight spectral bands on a 50 ms grid. Normalize each band across the track, subtract its excerpt mean and reject low-variation windows. Search every 500 ms for the best match starting at least eight seconds later. Greedily keep non-overlapping pairs at cosine similarity of at least 0.80. Compare lamp vectors for the same aligned excerpts and their strict left/right mirror. Score zero for missing responses. A static hold can score well, so inspect the actual playback. Treat fewer than three matched pairs as anecdotal.
- An editor may choose lyrics, a sustained note, or a visual joke over the strongest transient. A coordinated multi-car show needs its own category. Never pool one vehicle from such a show into the standalone result.

## Listening review

Have someone else randomize the order of two renders on the same preview, audio clock, angle and brightness. Rate which one supports the melody, which builds the stronger arrival, and which would merit a second viewing before revealing either identity. Repeat with held-out songs and multiple listeners. Preserve ties and report how the tracks and creators were chosen. Never tune on the songs reserved for a listening test.

## December 23 Galaxy Lab development comparison

[Recorded measurements](reference-results.json) include the original repository and commit, FSEQ checksums and per-track values. No third-party audio, musical-event timelines or show files are distributed. The sets were selected for public availability, provenance and a close timing match. None has been certified as representative of expert creators.

The host replay used the project editor in Chromium 151 with Quick Mix, a 44.1 kHz stereo PCM16 import, the native stereo clock and unedited default settings. The original authors' material was read only by the comparison tool. The host performed compact SCNet inference once per song and passed the same four separated streams to both detector versions. The final four-take selection consumed only LightForge’s own analysis. No timing corrections were fitted. The Android phone runs on private songs are a separate experiment.

| Show | Reference frame | Published starts/s | Selected starts/s | Reference peak matches | Selected peak matches | Preserved source gestures |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Major Tom | 25 ms | 1.03 | 3.51 | 108 / 436 | 429 / 436 | 157 / 157 |
| Candlelight Reflections | 20 ms | 1.08 | 3.61 | 21 / 184 | 131 / 184 | 2 / 2 |
| Saya Anak Malaysia | 50 ms | 1.33 | 4.42 | 144 / 306 | 299 / 306 | 120 / 120 |
| Yeah | 50 ms | 1.03 | 3.68 | 18 / 96 | 92 / 96 | 58 / 58 |
| Elevator Music | 20 ms | 1.45 | 4.76 | 22 / 67 | 61 / 67 | 51 / 51 |
| Auld Lang Syne In The City | 20 ms | 3.59 | 4.55 | 97 / 173 | 158 / 173 | 74 / 74 |

The selected arrangements matched 1,170 of 1,262 prominent audio peaks within 50 ms. The originals matched 410. LightForge also produced 3,338 distinct exterior starts against 1,246 in the originals. Measured in the opposite direction, 35.1% of the selected starts and 32.9% of the originals matched a peak. Quick Mix alone reached 1,171 peaks. The coverage result says very little about the value of separation. Listen for changes in which fixtures carry each musical role, how long they hold and how the next phrase answers.

The automated selector previously erased all 185 source gestures in the initial four-song reproduction. The updated selector preserved 462 of 462 across these six tracks. Every selected arrangement regenerated from its saved settings with identical FSEQ bytes. The separate fleet check used car one of five in The Arrival and retained all 25 source gestures.

### Where the references are stronger

On eight pairs of repeated passages in Saya Anak Malaysia, the published arrangement reached 0.800 spatial cosine similarity against 0.557 for the selected take. The spread of one-second lamp counts was 11.14 against 3.03. Candlelight Reflections also reused motifs more consistently, 0.679 against 0.160 on four pairs. Major Tom favored the selected take on that measure, 0.478 against 0.203 across twelve pairs. Compare how the melody reappears and which smaller accents the arranger deliberately leaves unlit. Repeating an always-on gesture can inflate cosine similarity.

Thunderstruck, Happier Than Ever and Hemlocks were excluded for soundtrack length mismatch. A short partially programmed example was excluded for incomplete coverage. Two other single-car projects lacked a rendered FSEQ. Do not combine the five-car example with the standalone totals.

## Check timing against the local flash rate

Run the same files from this folder. The first command only uses the soundtrack and rendered sequences. The second also checks an optional editor guide and raw native note estimates.

```sh
OPENBLAS_NUM_THREADS=1 python3 -B compare_local.py track.wav original.fseq quick.fseq enhanced.fseq selected.fseq
OPENBLAS_NUM_THREADS=1 python3 -B compare_local.py track.wav selected.fseq --timings timing.json --layer "Main Melody" 0 --notes notes.json
```

Keep both optional inputs private and outside the repository. The timing JSON maps track names to arrays of layers. Each layer contains pairs of start and end times in integer milliseconds. For example, `{"Main Melody":[[[0,200],[200,380],[380,600]]]}` gives two starts on layer 0 after excluding time zero. Repeat `--layer NAME INDEX` for other tracks. The notes file is an array of `[sample, lane, strength, midi, pan]` rows on the 44,100 Hz PCM clock. It scores unique starts for vocals (6) and other instruments (7) separately, before frame rounding or lighting decisions. An unlabelled editor boundary may represent a rest. Neither guide agreement nor note timing establishes correct pitch or instrument identity.

For each guide and tolerance, compare the observed one-to-one match count with 31 seeded rotations. Rotate starts within roughly four-second blocks on the original frame or sample grid. Merge a final block shorter than two seconds into its predecessor. This retains the number of starts per block and the circular gaps within each block, including pauses in sparse passages. `aboveRotatedPoints` is the observed coverage minus the mean rotated coverage in percentage points. A high hit count with a value near zero is consistent with the local flash rate alone. The calculation is descriptive. It cannot establish statistical significance or visual preference.

## Melody Lab follow-up

The [gesture audit](melody-gestures.json) covers the same six standalone tracks, car one of The Arrival and the demo, in that order. Each tested source edit preserved every protected onset, kept the exterior transition count at or below Quick Mix and left other channels alone. This constraint applies before take selection. The selected take may use a different overall density. All eight selections preserved the protected rows, replayed exactly and passed the Tesla validator along with their eight enhanced inputs.

Across the six standalone tracks, 415 of 877 protected groups followed pitched attacks, including 135 vocal gestures. The planner shortened 67 holds for contrast. Eleven combinations of motif, note position and lamp recurred, ten on Major Tom and one on Saya Anak Malaysia. The other four tracks did not demonstrate that kind of reuse. A candidate motif count alone overstates visible repetition.

| Auld Lang Syne In The City, Main Melody layer 0 | Previous selection | Melody Lab | Published |
|---|---:|---:|---:|
| Matched starts within 20 ms of 361 guide entries | 161 | 170 | 318 |
| Matched starts within 50 ms | 199 | 210 | 325 |

At 50 ms the margin above local rotations improved from 14.73 to 15.40 percentage points on that guide. On Saya Anak Malaysia the match counts stayed at 40 of 46 phrase starts and 152 of 175 word starts. These editor marks are timing references, not pitch labels. See the [separate guitar test](../guitarset/guitarset.md) for exact pitch.

Across the six tracks the number of matched audio peaks within 50 ms increased from 1,170 to 1,172 of 1,262, with 3,474 exterior starts instead of 3,338. The margin above local rotations fell from 44.07 to 43.19 percentage points. More starts are a plausible explanation for the two extra matches. The evidence supports a gain on one melody guide. It does not establish an overall artistic win.

## Backing-light dynamics trial

This offline comparison holds the selected take fixed. The earlier Melody Lab APK omitted these changes. [Phrase Lab](../../play/SCNET-QA.md) offers them as an opt-in QA setting. The first prototype adjusted holds before selection and lost a bass response. That version was rejected. The current trial runs after generation, checks that the original FSEQ matches byte for byte and changes only selected supporting lights. In a quieter passage it can release a pair sooner. In a sustained loud passage it can extend a hold using only the lamp time already saved. It leaves fully dark frames dark, keeps four frames of recovery and refuses to overwrite a file.

Use local JSON with the generator's original `music` including Melody Lab native cues, the chosen `settings` and no audio. Use the canonical WAV for the independent check. Keep the inputs and generated shows private.

```sh
node --test backing-dynamics.test.cjs
node backing-dynamics.cjs selection.json selected.fseq trial.fseq
OPENBLAS_NUM_THREADS=1 python3 -B compare_dynamics.py track.wav selected.fseq trial.fseq
```

The [measured runs](backing-dynamics.json) compare the final Melody Lab selections with these release changes. Each run regenerated twice with identical bytes. All seven trials and the demo passed the Tesla validator. No exterior rising edge moved. The assertions also check source gestures, non-exterior bytes, dark frames and total output time.

To measure how closely the lighting follows musical dynamics, rank complete one-second stereo PCM blocks by mean square amplitude. Subtract the average number of active exterior outputs during the bottom fifth from the average during the top fifth. Give each song equal weight. Across the six standalone shows this difference rose from 1.187 to 1.504 outputs. All six differences increased. The generator never sees the evaluation ranks.

The separate 90th to 10th percentile spread improved on four of the six, with small declines on Elevator Music and Yeah. Repeated-passage similarity improved on two, fell on three and held steady on one. This small development set guided the experiment. Physical output, perception and held-out performance remain untested.

### Reuse a recurring phrase without changing the dynamics

The optional second pass searches the song's own chroma and attack evidence for returning phrases. It aligns 3.2-second passages and requires neighbouring searches a second apart to agree on their offset within 40 ms. A returning lamp can hold longer if another supporting lamp in that same second can release sooner. It preserves bilateral pairs, never moves an attack and checks that the total active lamp time in every second is unchanged. The matching step is disabled by default and requires validated recurrence evidence and motif evolution. The same two passes run when Phrase dynamics is enabled in Phrase Lab.

Compare with the first trial above. Both commands use the same frozen selection.

```sh
node backing-dynamics.cjs selection.json selected.fseq returns.fseq --match-returns
OPENBLAS_NUM_THREADS=1 python3 -B compare_dynamics.py track.wav trial.fseq returns.fseq
```

In the [development comparison](phrase-returns.json), repeat cosine rose on Elevator Music (0.506 to 0.517), Auld Lang Syne In The City (0.200 to 0.242) and Major Tom (0.474 to 0.477). The other three standalone scores were unchanged at three decimals. The fleet example changed from 0.190 to 0.191. The mean standalone score rose from 0.439 to 0.449. Each loud-to-quiet difference and each one-second output spread was preserved. The same examples guided the threshold choice, and the largest gain comes from one repeated pair. These small changes need independent evaluation.

The seven reference runs and demo rendered twice with identical bytes and passed the Tesla validator. In the results, `matchedSeconds` counts eligible one-second time slots identified by the search before checking lamp availability, `exchanges` counts applied transfers between supporting groups and `transferred` counts 20 ms frames multiplied by the number of lamps moved.

### Same-lamp recall on four-note motifs

The [paired route results](paired-motifs.json) use the same seven reference inputs and the 64-second Glass Castle demo. Each arm reused the same cached Quick Mix, SCNet attack and pitch records. Both arms had Phrase dynamics enabled. One replayed the prior routing metadata and the other set `music.scnet.motifRouting` to `paired-v1`. Each selected among four takes and regenerated the winner. These are development fixtures, including the demo used to diagnose the bug.

In the demo the first occurrence of motif 2 at position 3 had weak stereo evidence. It used the right signature lamp at 12.74 s. The corresponding note at 19.19 s had strong left pan and used the left signature lamp. The planner previously chose each independently. Another position could only fit in a busy passage. Now both occurrences play the right signature followed by the left repeater at output frames 616 and 637, then 938 and 960. The new answer at frame 938 fits inside an already lit midrange gesture. Its timestamp is the corroborated acoustic onset, 40 ms after the earlier attack. It spends one saved channel. This accounts for one extra time with a rising edge and two additional transitions on the demo.

Across all eight, 43 motif families were detected. Before the change, 20 musical positions survived placement in at least two occurrences and 11 repeated on the same lamp. Afterward, 21 survived and 20 repeated on the same lamp. Sixteen families repeated at least one position. Two repeated multiple positions across the same two occurrences. Five of the eight inputs still had no verified return. One had no detected motifs and the others had no positions with two eligible gestures. Locked attacks, competing parts, insufficient channel credit and recovery intervals still take priority.

For each selected output, check actual lamp edges using the motif, position, output ID and frame. Reject duplicate frame counts and inspect the FSEQ data from its declared offset. The eight files passed the Tesla validator and replayed identically. The previous input records also reproduced the original eight unshaped shows and eight selected files byte for byte. The number of independent peak matches within 20 ms remained 1,188. Winning take indices, repeat cosine and loud-to-quiet lift were unchanged at the reported precision. These counts measure alignment and recurrence, not viewer preference or instrument classification accuracy. See [the Android procedure](../../play/SCNET-QA.md) for the separate foreground tests.

### Repeated lines and harmonic evidence

[Eight-track melody comparison](repeated-lines.json) isolates the routing change. Both arms use the same validated chroma, the new backing profile, the same controls and the same source events. Each searches four takes. Compare the selected frames at each returning note with its first occurrence.

| Measure | First paired planner | Second paired planner |
|---|---:|---:|
| Motif families identified | 43 | 46 |
| Positions with a repeated lamp | 20 | 28 |
| Families with two or more positions repeated together | 2 | 5 |
| Families with three or more positions repeated together | 0 | 1 |
| Attacks from the sources | 1,038 | 1,038 |
| Selected light transitions | 46,043 | 46,043 |
| Strong spectrum rises within 20 ms of a light edge | 1,188 | 1,188 |

The gains came from Auld Lang Syne (two more sequences) and Major Tom (one more). Six newly credited positions changed to use a matching lamp. The other two already shared a lamp by chance. All 20 earlier matches survived on their original lamps and frames. The other six tracks gained no sequences. Both sets of eight selected files passed the repository copy of the Tesla validator. The detector tracks a dominant pitch in each of two streams. These figures measure repeated choreography. Establishing note accuracy would require independent labels.

[Harmonic comparison](harmonic-windows.json) holds melodic routing constant and varies only the release profile. On the same eight inputs, adjacent comparisons with compatible timing supported 555 one-second positions, up from 468. The new matcher recovered 112 positions and rejected 25 others. It made 205 hold exchanges, up from 167. No attack moved and the total active time of the exterior lamps within each second was preserved. The initial light arrangements here precede take selection.

For the fresh-job check, generate the built-in demo with recurrence enabled and no reusable source identity. In the previous worker the rhythm stage discarded the only copy of the pitch-class frames. The next stage had no cache identity to retrieve them. In the revised worker the current job carries its own 320 frames, discards that temporary copy after matching and produces the same 1,668 onsets. Replaying the old versioned profile with its saved inputs preserved all eight earlier selected files byte for byte.

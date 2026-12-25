# Android qualification

The [policy](qualification.json) separates engineering regression checks from Android release evidence. Provisional local size goals apply to compact builds. The raw graph limit is 24 MiB. The entire AAB limit is 100 MiB. The combined uncompressed cue libraries across all four supported ABIs must be smaller than 1 MiB. The distributor's per-device download estimate, installed storage and peak process memory require different measurements.

## Reproduce

Use a clean checkout. Obtain the [build prerequisites](README.md), then run the following at the repository root.

```sh
python3 -m unittest discover -s play/tests
python3 -m unittest discover -s store/tests
bash play/tests/run-native.sh
bash tools/build_play.sh --qa
node play/tests/cached-host.cjs > build/play/cached-host.json
python3 tools/play_qualification.py build/play/unified/verified.json \
  play/app/build/unified/outputs/bundle/release/app-release.aab --mode quick
```

The last command must return a hold while Android runs or frozen limits are missing. Use `--mode advanced` for a separate provider assessment. Bundle verification never enables features or approves releases. Reports bind the exact checkout, packaged analysis manifest, model hashes, version source, policy, archive size and SHA-256. Test APK records include actual badging, bundle digest, package and ABI. A release created from an older checkout needs its own checks.

- **Cached Host.** The immutable synthetic inputs are generated in [cached-host.cjs](tests/cached-host.cjs) and identified by their content digests. Each 60/180/300-second case uses three warm-ups, 30 measured calls and nearest-rank p95 at most 1,000 ms. Every trial must validate and serialize byte-identically, with all 200 channels off at the end. Timings cover cached music through FSEQ serialization. They exclude inference, audio decode, disk, USB and Android rendering. The process exits unsuccessfully for a dirty tree.
- **Quick Mix and Advanced.** Freeze Android limits separately after M1 and M3. Run each length three times from cold launch, then at least five consecutive jobs in one live app process. Repeat on each supported device class. Retain raw time series and job IDs, timing each phase with a monotonic clock. A new process invalidates a warm sequence. No standalone runner or reference app counts toward the candidate's measurements.
- **App-wide memory.** Sample the main process separately. At each sample add its PSS and RSS to any additional app workers and the WebView renderers attributed to this app instance. Report maxima of synchronous sums. Record how renderer ownership was established. A renderer that cannot be attributed makes the app-wide measurement incomplete. Summed RSS includes shared pages more than once. Keep startup, peak and post-job values, retained cache and peak temporary workspace separate. Record temperature status and battery before and after, with charging state.
- **Device intake.** Pass a JSON file with `--android`. Use one file per device, with a local anonymized `device_id`, `mode`, the exact `bundle_sha256`, `apk_sha256` and a `runs` array in capture order. Each row declares a unique string `run_id`, a `process_session` string unique to each cold launch, `seconds`, `start` (cold or warm), and all fields in the Android policy. A warm block continues the most recent cold process at the same duration. Only its longest uninterrupted streak counts. Use zero launch time when a warm job did not launch a new process. Disallow unmeasured zeros. Inspect the supporting APK digest, raw samples, session continuity and failure logs before freezing budgets. This numerical gate cannot verify sample origins, substitute for human review or authorize release.
- **Final qualification.** Require complete first-run offline operation after installation, restore, upgrade and cancellation checks, memory plateau, crash and ANR checks, a parked-vehicle calibration and independent held-out listener comparisons. No signed production release or key handling occurs in this process.

## Reproducibility history

The historical 99c7feb failure involved the decoder bootstrap rejecting a runner. It does not establish a throughput regression. At 117be018 the original Play job 158043177595 received HTTP 429 fetching the native runtime. Play run 51171763352 passed after retry, as did production verification 51171763101. The new Play-only provisioning path checks the local cache, retries transient errors with bounded backoff, and can retrieve the exact same pinned Maven coordinates from the Google-hosted Central mirror. A digest or length mismatch fails immediately. Neither the historical bootstrap nor past timing evidence is rewritten.

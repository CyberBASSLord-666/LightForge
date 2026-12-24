# Play candidate 2.5.0

This is an unsigned test build of `com.cyberbasslord.lightforge` for Android 8 and up. It targets API 36. The [Play version](version.json) sets code 20500 in the bundle, manifest and packaged web runtime. The root version files still identify the 2.4.6 GitHub release line. Existing release evidence applies only to the exact payload it measured. Do not publish a modified APK under the old version or reuse 20500 after it has been uploaded.

## Musical spacing

New Quick Mix analyses use Musical spacing by default. With a show open, switch it off and on in the lighting controls to compare the same analysis. The editor updates the preview and the export together. Older projects keep their saved output. Reanalyze a copy to try the new timing decisions on an older song.

The planner uses beat spacing, nearby attacks, phrase energy and upcoming impacts to reduce secondary flashes and leave space before an entrance. It works offline with the standard rhythm analysis. Source separation is optional and remains in the separate test app. [Full-song comparison and limitations](../qa/studio-acceleration/musical-spacing.md).

Musical spacing applies to 20 ms shows from 8 seconds through 10 minutes with zero global offset. Active calibration, manual lighting or music cues and vocal corrections keep the original routing. The automatic pass respects locked and hand-edited sections. Other lengths and clocks continue through the regular planner.

## Current build choices

Run from a clean checkout with the SDK, JDK and NDK described below. The default `bash tools/build_play.sh` builds Quick Mix with native stereo accents. Compiling the historical Full edition now requires an explicit `--full-development`. The on-device app never downloads a graph.

| Option | Installed analysis inputs | Use |
| --- | --- | --- |
| `--quick-only` | Two Beat This! graphs | Small baseline |
| `--native-cues` | Quick Mix and C++20 stereo attacks | Default |
| `--unified` | Native Quick Mix plus compact SCNet and its MIT notice | Packaging qualification |
| `--qa` | Same unified inputs in a separate ARM64 test app | Device checks |
| `python3 tools/build_scnet_qa.py` | [C++20 SCNet QA](SCNET-QA.md) with separate app ID | Experimental source accents and full-track profiling |
| `--full-development` | Legacy model packs including restricted graphs | Development only |

The unified variant preserves the private AnalysisService and MovieRenderService. The Quick Mix flag still prevents legacy jobs, voice controls and Advanced selection. SCNet lives outside the Quick cache inventory. Its install-time presence does not qualify playback, separation, cancellation or the Android memory budget. [SCNet pins](scnet.json) bind the conversion, grant, size and notice. Recheck the [rights review](../store/RIGHTS.md) before distribution.

`bash tools/build_play.sh --qa` verifies the unified bundle, then builds a disposable, locally signed `com.cyberbasslord.lightforge.qa` app. It checks the actual package and target SDK, signing, alignment, all installed assets, dex and ARM64 libraries against the bundle. A fresh test key is created per run. The test app cannot update the production package or share its project storage. Avoid storing anything irreplaceable in the test app. Use the corresponding `build/play/qa/verified.json` for badging, identity, model hashes and the APK digest. The old 1.6.0 badging record is archived with that version.

Read [qualification](QUALIFICATION.md) for usage, scope, remaining device checks and the [independent evaluation protocol](EVALUATION.md) for recording splits and timing.

## Optional C++20 processing

Run `bash tools/build_play.sh --native-cues` with the pinned NDK to add stereo attack detection and the provider interface. See the [Android build and migration guide](native/README.md) and the [host-only four-stem comparison](native/evaluation/README.md). This variant ships neither SCNet nor a paid SDK.

## Quick Mix-only build

Run `bash tools/build_play.sh --quick-only` on the same Android toolchain as the full edition below. This path works before recovery of the optional ONNX weights. It never stages the full model packs. It writes the unsigned bundle to `play/app/build/quick-only/outputs/bundle/release/app-release.aab` and the verified inventory to `build/play/quick-only/verified.json`. Use `node tests/quick-mix-browser.cjs --quick-only` after staging with npm and Chromium installed. An optional final argument points the browser test to web assets extracted from APK splits.

Only Beat This! Small and its mel frontend are packaged. A filtered manifest binds the offline cache to that exact inventory. The Android manifest removes both background analysis services and preserves video export. The editor offers foreground analysis of the mix. Opening an older project preserves its settings and frame signature. Recreating it replaces its analysis with Quick Mix. Export a backup before recreating an irreplaceable show.

This build shares its package ID and version code with the full candidate. Choose one for a Play upload. Never upload both with the same version code. Before selecting this edition, review the [remaining distribution rights](../store/RIGHTS.md), [edition-specific listing](../store/en-US/full-description-quick-only.txt) and [service declarations](../store/DECLARATIONS.md). Test an interrupted upgrade from a full build, a fresh offline installation, restore and undo, ZIP export and video rendering on physical hardware.

## Reproduce the legacy Full development build

On Linux use Java 17, Python 3.12, an Android SDK at `ANDROID_HOME` with platform 36 and build tools 35.0.0, curl, flock and ample scratch space. The Gradle wrapper pins Gradle 8.13. If the converted models are missing, recover them from the official APK before building. The recovery tool checks both the entire APK and the individual ONNX graphs.

```sh
curl -fL --retry 2 https://github.com/CyberBASSLord-666/LightForge/releases/download/v2.4.6/LightForge-2.4.6.apk -o /tmp/LightForge-2.4.6.apk
python3 tools/restore_play_models.py /tmp/LightForge-2.4.6.apk
bash tools/build_play.sh --full-development
```

The output is `play/app/build/outputs/bundle/release/app-release.aab`. The build writes `build/play/verified.json` only after validation succeeds. To reuse a downloaded bundletool 1.18.2, set `BUNDLETOOL_JAR` to its absolute path. The build checks its SHA-256 either way.

The base holds the app, notices, preview, compact and full beat models, MDX and related runtime inputs. The two install-time [AI packs](https://developer.android.com/google/play/on-device-ai) carry 27 Deux graphs and 5 GAME graphs at their existing AssetManager paths. **Every install still includes both packs**, even if a user selects Quick Mix. Generated pack source directories are disposable and marked by the stage tool. Do not hand-edit them.

Verification checks bundletool validation, package identity, delivery type, permissions, every web asset, the native library allowlist and hashes, ELF page alignment and the bundle's 16 KB setting. The app module restores the original compressed environment map after the Android asset merger automatically expands it. A renamed or changed file fails validation. Local byte budgets are conservative. Check Google's per-device size calculations and actual delivery in [Play Console](https://support.google.com/googleplay/android-developer/answer/9859372).

## Check the listening and lighting changes

```sh
npm ci --ignore-scripts
npx playwright install chromium --only-shell
node tests/quick-mix-browser.cjs
node play/tests/compare-light-planner.cjs
python3 -m unittest discover -s store/tests
python3 -m unittest discover -s play/tests
```

The comparison requires the baseline Git commit and the six QA snapshots in a full checkout. See the [frame comparison](tests/lighting-comparison.md), [controlled timing tests](tests/rhythm-results.md) and [audio evaluation plan](ANALYZERS.md). Browser tests cannot qualify native processing, WebView memory pressure, Play delivery or physical lamp delays.

## Before any rollout

- [ ] Confirm the distribution model and [rights to models, music and artwork](../store/RIGHTS.md). Confirm the issuer and public support address. Publish the reviewed [privacy policy](../docs/privacy.html) to stable HTTPS and check it signed out. Keep private support details out of Git until cleared for publication.
- [ ] Preserve [signing continuity](../VERSIONING.md) for existing installations. Before enrolling in [Play App Signing](https://developer.android.com/studio/publish/app-signing), confirm the app signing key matches the 2.4.4–2.4.6 certificate if in-place updates must work. Keep the upload key separate and credentials out of source control. Verify a Play-signed upgrade keeps projects and settings on a test device with a backup.
- [ ] Test a first install and update from the actual Play track. Open in airplane mode, confirm both packs load, complete the demo and a full track in all three modes, then reopen, edit, export, cancel, interrupt and resume. Check background notifications, process loss, thermal and storage pressure, Android 16 edge-to-edge layouts, video encoding and a 16 KB page-size device.
- [ ] Verify the preview and exported show against a parked compatible vehicle with a cleared track. Compare lamp timing and drift across the song. Record any physical offsets in calibration and retest.
- [ ] Use the [listing package](../store/README.md) and [declarations](../store/DECLARATIONS.md) to check the served build, record foreground service demonstrations, complete Console forms, satisfy applicable account testing requirements and review pre-launch reports before authorizing production.

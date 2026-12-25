# LightForge

An offline Android studio that turns local music into editable Tesla light shows.
The vehicle profile targets the **2025 Model 3 Long Range RWD, North America**.
Models, audio tools, vehicle geometry and required notices are bundled in the APK;
there is no account, API key, backend or runtime model download.

## Google Play candidate

The [2.5.0 build and launch checks](play/README.md) cover the unsigned Android App Bundle, Quick Mix, lighting changes and [store materials](store/README.md). The full GitHub APK retains Studio and Balanced. The experimental source-separation tests have their own app ID.

## Install

Download the **LightForge-2.4.7.apk** asset from
[GitHub Releases](https://github.com/CyberBASSLord-666/LightForge/releases)
to install the published version. LightForge requires Android 8 or newer and a current Android
System WebView. Analysis uses substantial memory and temporary storage and
can take longer than the song.

- **Official 2.4.4 through 2.4.6** — Keep it installed. Open the APK and choose
  **Update**. Version 2.4.7 uses the [same signing certificate](VERSIONING.md).
- **2.4.3 or earlier** — The certificate changed with 2.4.4.
  **Uninstalling deletes local projects and settings.** Download the APK
  first. Save each show's **Export** ZIP outside the app and verify the copies
  before following the [migration steps](docs/USER_GUIDE.md#move-from-243-or-earlier).
- **New users** — Open the APK and choose **Install**.

[version.json](version.json) tracks the source version.
[GitHub Releases](https://github.com/CyberBASSLord-666/LightForge/releases)
lists published downloads.

## Musical spacing

Open **Edit show → Compose → What leads the show?** to compare a buildup
with and without **Musical spacing**. New Quick Mix analyses use it by
default. Turn it on in Studio or Balanced to let returning vocal lines
reuse their signature lamp patterns. [How it works](docs/USER_GUIDE.md#musical-spacing).

## Create, edit and export

Tap **Choose a song**, pick a local audio file and a style, then tap
**Create my light show**. Use **Play show** to preview it in 3D and
**Export** to save it. **Customize** opens detailed settings.

Choose a mode under **On this phone** before creating the show. All three
work offline and support editing, 3D playback and USB export.

- **Studio** (default) uses full Deux separation and the full Beat This! model.
- **Balanced** uses less memory with MDX separation and compact Beat This!
  Both Studio and Balanced estimate sung notes and bass lines. They can
  also use the backing track for drum and lead accents.
- **Quick Mix** uses compact Beat This! and measures attacks and energy in the
  full song. It skips separation and vocal, bass and lead transcription.
  **Keep LightForge open** while it runs.

New shows default to **Main beams on strong hits** and **Beat heatmap**.
In **Customize → What leads the show?**, try either option using a saved
show’s existing analysis. Choose your own **Quiet**, **Beat** and
**Peak** colors for the cabin. Tap a time under **Loop a highlight** to
watch the headlights hit a musical accent.

Use **Find best take** to compare up to four arrangements. In **Edit show**,
try three variations of a single passage and play the loop to compare them.
**Director camera** follows the active lights through the song. **Export a
video** can save a single pass of your rehearsal loop, a 10- or 30-second
clip, or the full show. Compare estimated file size and storage requirements
for **Efficient** and **Master** compression before rendering. Android 10
and newer can render in the background and save a verified WebM in
**Downloads → LightForge** on supported devices. For calibration, use
[Match timing to my car](docs/USER_GUIDE.md#measure-the-car) with a local
recording of the separate test show.

The **Compose / Music / Outputs / Review** workspaces provide arrangements,
voice/bass cues, individual output controls, timing corrections and a preview of
the compiled show. **My shows** keeps independent, automatically saved projects.
**Export USB-ready show** writes the soundtrack, validated FSEQ and an editable
project backup. Keep exported backups before moving devices or clearing app data.

See the [user guide](docs/USER_GUIDE.md) for background processing, editing,
backup/restore, USB layout and troubleshooting.

## Background processing and diagnostics

Studio and Balanced run in an Android foreground service. Notifications are optional.
If Android restricts screen-off work, open **App settings** and review Battery.
System limits and manufacturer battery restrictions still apply. After an
interruption, **Resume analysis** can reuse matching, verified checkpoints.
Studio checks the audio, model, runtime and stored data before reusing
separation work across updates. The time estimate covers the active stage.
Clearing the cache leaves the saved arrangement intact.

Use **Guide → Export diagnostic log** after reproducing a problem. Reports stay
local until exported and contain no attached music or saved-show payload. Review
reports before sharing publicly; never commit personal audio, diagnostics or
signing credentials to this repository.

Native scheduling uses complete-passage qualification, bounded extra work and
sustained checks using useful baseline passages. Same-input qualification requires
finite, byte-identical outputs and repeated timing wins; later unmatched-input
controls are regression guards, not paired speedup measurements. Durable
diagnostics preserve both kinds of evidence. See
[the calibration contract](docs/NATIVE_EXECUTION_CALIBRATION.md).

## Verification and limitations

The 2.4.7 source uses Android version code **20407**. Its qualification replays
the original 2.4.2 registered
[bounded host experiment](https://github.com/CyberBASSLord-666/LightForge/actions/runs/40085980189)
that measured **18.8% lower median complete-passage time** (66.459 to 53.952 seconds),
with all eight complete outputs byte-identical. It compared forced four-worker
execution with a three-thread baseline on the same three assigned CPUs of a
four-CPU-capacity host, using one original passage. The replay checks that the candidate matches
the original model and numerical implementation. It supplies no additional
timing measurement. The earlier 32.6% and 43.6% results used different
conditions and cannot be combined with this result.

[Validation](VALIDATION.md) records the historical evidence and its scope.
Each release requires its own application and Android checks. See the
verification report attached to the specific release for the version,
source, signing certificate and payload hashes.

**Comparative musical quality, a 75% analysis-time reduction, whole-song
acceleration and physical phone/Tesla performance remain unestablished.**
The historical [vocal frontend benchmark](docs/VOCAL_FRONTEND_OPTIMIZATION.md)
measured about 27% less frontend processing time, excluding model inference and
complete analysis. Historical [throughput observations](research/throughput-20261026/README.md)
cover bounded native GAME session reuse, PCM conversion and WAV decoding; they
retain the slower rejected case and do not establish a whole-analysis speedup.
Phone thermal/battery behavior and actual vehicle timing
require their own observations. The retained [phone regression record](research/inference-device-regression-20260928/README.md)
explains why host gains are not device-performance evidence. Old receipts must
not be relabelled as current results.

The [Android separation benchmarks](research/android-separation/README.md)
cover overlapping independent Studio windows, exact reuse across edits and
paired Balanced inference in the 2.4.4 source. They include instructions
for reproducing the measurements and explain when the app stays on one worker.

## Development

[BUILD.md](BUILD.md) is the build and release entry point. For a smaller fresh
checkout that does not download retired transfer history:

```bash
git clone --depth 1 --single-branch https://github.com/CyberBASSLord-666/LightForge.git
cd LightForge
python3 tools/repository_hygiene.py
```

The build uses Android SDK command-line tools rather than a Gradle app module.
Required retained assets stay in the repository; GAME and Deux graphs are
reproduced from pinned inputs. No model, precision or quality downgrade is a
repository-cleanup technique.

| Document | Purpose |
| --- | --- |
| [Documentation index](docs/README.md) | Guides and focused engineering contracts |
| [Build and release](BUILD.md) | Reproduction, tests and gated publication |
| [Architecture](ARCHITECTURE.md) | Module ownership and dependency boundaries |
| [Validation](VALIDATION.md) | Evidence scope and unresolved claims |
| [Assets](ASSETS.md) | Model reproduction and licensing |
| [Versioning](VERSIONING.md) | Source versions and Android signing certificates |
| [Maintenance](REPOSITORY.md) | Repository layout, cleanup policy and history |
| [Changelog](CHANGELOG.md) | Version history |

This repository is public. Public visibility does not grant a license to all
included material. Preserve third-party notices and model-weight restrictions;
several bundled models are restricted to noncommercial use. LightForge is not
an official Tesla product.

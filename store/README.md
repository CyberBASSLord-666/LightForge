# LightForge • Google Play listing

English (United States) • Android phones • Music & Audio

![LightForge feature graphic](en-US/feature-graphic.png)

## Console fields

| Field | File |
| --- | --- |
| App name | [title.txt](en-US/title.txt) |
| Short description | [short-description.txt](en-US/short-description.txt) |
| Full edition | [full-description.txt](en-US/full-description.txt) |
| Quick Mix edition | [full-description-quick-only.txt](en-US/full-description-quick-only.txt) |
| App icon | [icon.png](en-US/icon.png) · 512 × 512 RGBA · [alt text](en-US/icon-alt.txt) |
| Feature graphic | [feature-graphic.png](en-US/feature-graphic.png) · 1024 × 500 RGB · [alt text](en-US/feature-graphic-alt.txt) |

Review [App content, Data safety and foreground service answers](DECLARATIONS.md) and [distribution rights and unsent correspondence](RIGHTS.md) before uploading. Confirm the live privacy policy link, support mailbox, screenshot permissions, service recordings and final questionnaire answers separately.

## Public contact

Play publishes the support email on the listing. Use a mailbox you intend to expose publicly. A Gmail plus tag reveals the base address. Test inbound delivery and the reply address separately. Do not commit the address or personal correspondence to this repository.

The offline command below creates a private working copy of the text fields and the contact address at `build/play-store/en-US/listing.json`. This is a local reference for filling in Console. It makes no network requests. Run in Bash from the repository root.

```bash
(
  read -r -s -p 'Public support email ' LIGHTFORGE_SUPPORT_EMAIL
  printf '\n'
  export LIGHTFORGE_SUPPORT_EMAIL
  python3 tools/play_store_listing.py
)
```

If the address is already supplied in the environment, run only `python3 tools/play_store_listing.py`. On POSIX, the generator uses owner-only file permissions. Keep the generated file out of release assets, build logs and shared archives.

For the Quick Mix edition, append `--quick-only` to the listing command. This writes `build/play-store/en-US/listing-quick-only.json` without overwriting the full edition’s copy. Check the exact edition before uploading. Keep the old browser captures as internal references. Capture the final Quick Mix screens on an installed phone before submitting, especially the analysis controls and walkthrough.

## Phone screenshots

These are unretouched **browser previews** of the production web interface at 432 × 768 CSS pixels and 2.5× scale. The Playwright session starts with an empty browser profile and imports the bundled demo through the real UI. There is no injected project data, Android bridge or device test. Verify against the Play-installed build and capture its screens for submission. Use a cleared song and check all vehicle artwork before publication.

| Preview | Suggested alt text |
| --- | --- |
| [3D preview](browser-captures/preview.png) | A completed demo show with a front view of the car, waveform, playback and export controls. |
| [Home](browser-captures/home.png) | The studio offers a song picker and demo for the 2025 Model 3 Long Range RWD. |
| [Style](browser-captures/style.png) | A local song is ready to arrange in Festival, Cinematic or Pulse style. |
| [Compose](browser-captures/compose.png) | Brightness, musical emphasis and cabin color controls for a custom light show. |
| [Outputs](browser-captures/outputs.png) | Movement frequency and individual switches for windows, mirrors, trunk and charge port. |
| [Show style](browser-captures/customize.png) | Festival is selected in the editor, with light intensity set to 85 percent. |
| [Music analysis](browser-captures/timing.png) | Quick Mix identifies four beats per bar, seven phrases and twelve musical arrivals in the demo. |

For the phone listing, supply two to eight real screenshots. Aim for four or more 1080 × 1920 portrait screens, with a finished 3D preview first. Use 24-bit PNG without alpha or JPEG, below 8 MB each. Avoid personal filenames, notifications, private project details and unrelated artwork. The optional promotional video is separate from service declaration evidence.

## Reproduce and check

From the repository root, with Node 22+ and locked dependencies installed using `npm ci`, use these commands.

- Run `node tools/play_store_assets.cjs` to render both PNGs from local assets. The renderer was tested with Inkscape 1.4, Fontconfig and FontTools with Brotli for WOFF2 decompression. Set `FONTTOOLS_PYTHON` to the interpreter with those modules if needed. The renderer reads the [launcher vector](../android/res/drawable/ic_launcher.xml), app wordmark, bundled [Inter](../web/fonts/OFL.txt) and [feature layout](artwork/feature.svg). The stage illustration and third-party vehicle logo are absent from the new graphic.
- Run `node tools/play_store_captures.cjs` with Playwright Chromium installed, or set `PLAYWRIGHT_EXECUTABLE_PATH` to a suitable local Chromium executable. This starts a loopback-only server and uses the actual browser UI and bundled demo. Pass `--with-analysis` to generate a show with Quick Mix and capture its preview and editing panels. Use a prepared checkout with its model files. Review screen labels and placement after UI changes.
- Run `python3 -m unittest discover -s store/tests -v` for text limits, PNG structure, dimensions, preview counts and private listing generation. The tests use temporary files with synthetic contact addresses. They cannot validate ownership, account eligibility, real-device behavior or acceptance by Google.

[Product details](https://support.google.com/googleplay/android-developer/answer/9859152?hl=en) · [Preview asset requirements](https://support.google.com/googleplay/android-developer/answer/9866151?hl=en) · [Icon design](https://developer.android.com/distribute/google-play/resources/icon-design-specifications)

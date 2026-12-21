# LightForge 2.4.5

Compare arrangements, rework part of a song and film the result. LightForge
runs offline on Android with no account, subscription or API key.

## Install or update

Download **LightForge-2.4.5.apk** from the assets on this release.

- **Official 2.4.4** — Open the APK and choose **Update**. Keep 2.4.4
  installed. Both releases use the same signing certificate.
- **2.4.3 or earlier** — **Uninstalling erases local projects and settings.**
  Before removing the old app, download the new APK and use **Export** to
  save each show's ZIP outside LightForge. Confirm the copies are there.
  Uninstall the old version, install 2.4.5, then use **My shows → Restore
  backup** for each ZIP.
- **First installation** — Open the APK and choose **Install**. LightForge
  requires Android 8 or newer and a current Android System WebView.

## What to try first

1. **Find best take** compares your current arrangement with up to three
   alternatives using the saved analysis. Review the scores and tradeoffs,
   then switch between **A** and **B** to hear the difference.
2. **Studio** reduces audio transfers and can reuse verified separation
   work across compatible updates. The time estimate uses newly processed
   passages and covers the current stage. The first analysis after upgrading
   may still need a fresh pass.
3. **Edit show** lets you redo one section. Pick one of six directions and
   audition up to three variations on a loop. LightForge checks that the
   frames outside the passage stay identical.
4. **Director camera** follows the music and active lamps. Try Gallery,
   Rainy street, Garage or Photo bay, load a temporary wrap, or inspect
   individual lights in **Close-up**. **Export a video** renders a WebM
   with stereo audio at 1080p or 4K, 30 or 60 fps on supported devices.
   Keep LightForge visible while it renders. Use **Export** for the car.
5. **Follow drums and melody** adds accents for estimated drum hits, fills
   and a lead line. It starts enabled on new songs. Existing projects keep
   their saved arrangements.
6. **Match timing to my car** uses a local recording of a separate test
   show to estimate lamp delay and movement. Review the measurements before
   applying them. The app retains minimum travel allowances and keeps the
   recording out of the project.

Android now checks the saved ZIP against the prepared copy before confirming
export. If the check fails, you can retry the save.

## Verification

Android version code **20405**. Signing certificate SHA-256
`d2c8a645083928fc4e54611af51a28bba10296192cf4109b970f6720986c87ca`.

The release includes **SHA256SUMS.txt** for the APK and
**release-verification.json** for the checks and their scope.
Whole-song speed, thermal behavior, rendering support on individual phones
and physical vehicle timing remain unverified. Instrument estimates can
miss overlapping sounds. Camera frame rate and audio timing affect calibration.

See the [user guide](https://github.com/CyberBASSLord-666/LightForge/blob/v2.4.5/docs/USER_GUIDE.md)
for recording instructions, backup and USB setup.

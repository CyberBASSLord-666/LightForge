# LightForge 2.4.7

Musical spacing gives the lights room to build before a chorus. In Studio
and Balanced, the signature lamps can repeat a pattern when the singer
returns to a line, even after a key change or a small change in tempo.

## Install or update

Download **LightForge-2.4.7.apk** from this release. The full offline app
includes Studio, Balanced, Quick Mix, the 3D preview and USB and video export.

- **Official versions 2.4.4 through 2.4.6** can update in place. Keep your
  installed app and choose **Update** to preserve projects and settings.
- **Version 2.4.3 or earlier** used a different signing certificate.
  **Uninstalling deletes local projects and settings.** Export each show
  to a ZIP outside the app and check the copies first. After reinstalling,
  use **My shows → Restore backup**.
- **First installation** requires Android 8 or later and a current Android
  System WebView. Choose **Try the demo** to start without importing a song.

## Balanced analysis

Balanced now divides its largest vocal-separation calculations into smaller
pieces to reduce memory spikes. The model still sees the full analysis window.
It uses about 64 MiB of extra app cache for the optimized model. If a Balanced
analysis was in progress before this update, the app may repeat that work.

## Hear the difference

Open **Edit show → Compose → What leads the show?** and compare the same
passage with **Musical spacing** on and off. Try a verse that builds into
a chorus, then listen for the same line the second time around.

- **Quick Mix** starts with spacing on for new analyses. The planner thins
  competing flashes in quieter bars, protects strong offbeats and makes
  space just before major hits. Older mixes keep their saved arrangement.
- **Studio and Balanced** offer spacing as an opt-in change. The app uses
  separated vocal notes to look for recurring lines. A matching passage can
  reuse the first line’s left and right signature lights on the singer’s
  current timing. The control reuses the analysis already on the device.

The control is available for eligible 20 ms shows from 8 seconds through
10 minutes. Timing offsets, active calibration and manual cues or guides
can make it unavailable. Keep your edits if you prefer their timing.
The separate experimental SCNet test app is outside this release.

## Verification

Android version code **20407**. Signing certificate SHA-256
`d2c8a645083928fc4e54611af51a28bba10296192cf4109b970f6720986c87ca`.

See **SHA256SUMS.txt** for the APK checksum and **release-verification.json**
for the automated checks. Vocal estimates can miss a line or match a
similar passage. Physical lamp response varies by vehicle. The preview
cannot establish real-world timing or listener preference.

[User guide](https://github.com/CyberBASSLord-666/LightForge/blob/v2.4.7/docs/USER_GUIDE.md)
· [Previous release](https://github.com/CyberBASSLord-666/LightForge/releases/tag/v2.4.6)

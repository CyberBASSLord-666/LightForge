# LightForge 2.4.4

## Create a show

Choose a song, select a style and start the show from the guided setup.
Studio keeps the full separation model. Balanced uses a lighter model when
you want to get to the preview sooner. Both work offline.

## What changed

- On supported Android phones, Studio can process two adjacent passages
  together. It checks available memory, battery saver, temperature and
  elapsed time. It returns to one worker when conditions change.
- Studio can reuse verified passages from earlier edits. Changing audio
  near a boundary also refreshes any neighboring passage that depends on it.
- Balanced transfers the spectrum once for both model passes. Native
  processing wakes the app when the result is ready.
- A new song starts with automatic tempo and a neutral timing offset.
  Reopening a saved song restores its own corrections.
- Progress controls stay visible on short screens. LightForge now warns
  you when Android restricts screen-off analysis.
- Rehearsal loops help you inspect missed accents and long gaps. Closely
  spaced vocal and bass hits retain their timing at export.
- The Highland preview separates the lower red, amber and white lamp
  regions and shows the cargo area when the decklid opens.
- Opening a saved show has clearer recovery options. A failed restore
  keeps the saved project intact.

## Update safely

Install the official signed APK over your existing copy. Keep the app
installed to preserve local projects. Back up important shows before
clearing app data or switching devices. A test package from GitHub Actions
uses a different certificate.

## Performance

On a Linux CPU host, processing the 12 native Studio passages of the bundled
64-second demo took 282.40 seconds with automatic scheduling and 428.71
seconds with one worker. Both runs matched all reference outputs. This
single comparison excludes WebView, final mixing and later analysis. The
separate three-job Balanced comparison took 15.55 seconds versus 22.83
seconds with identical compared outputs. See the
[measurements and test conditions](https://github.com/CyberBASSLord-666/LightForge/pull/76).
Phone timings vary, especially as the device warms up. Physical vehicle
behavior and full-song processing time on a handset remain unmeasured.

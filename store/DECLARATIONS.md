# Play Console guide for LightForge

Use the final Play-distributed build of `com.cyberbasslord.lightforge` to verify these draft answers. This file records no submission, approval or rating. Recheck every active build, including test tracks, before signing the forms.

## Quick Mix edition

For a distribution that contains only the Quick Mix build, use the [dedicated listing](en-US/full-description-quick-only.txt). The two Beat This! graphs support beat timing. The editor estimates percussion and sections from the mix. The app has no automatic vocal transcription, isolated listening tracks or audio uploads in this edition. In the walkthrough, the only analysis mode is already selected. Keep the app open until the show appears.

The Quick Mix manifest retains only the video rendering service. Its foreground work is a user-initiated local transcode of a preview and soundtrack to a video. Record the video export, notification and cancellation flow. Delaying or interrupting it postpones or restarts that export. Existing projects remain on the phone. Do not claim background song processing for this edition. The combined service answers below apply to the full edition. Review all active release tracks when completing the Play forms.

## Store settings and app content

| Console item | Proposed answer and check before submission |
| --- | --- |
| Listing | English (United States). Android phone app. Music & Audio is the suggested category because making a show from a song is the primary workflow. This is a phone editor. It does not run on the car’s display. |
| Distribution | Pricing is undecided. Confirm the release edition, business model and territories against the [rights review](RIGHTS.md). The North American vehicle profile is a compatibility limit, separate from distribution territory. |
| Contact | Enter a working, monitored public support email. Check delivery and outgoing sender identity before publication. The private [listing generator](README.md#public-contact) keeps the address out of the public repository. |
| Sign-in details / App access | All functionality is available without credentials, payment, membership, pairing or a location check. The reviewer can use the demo or a local song. A compatible parked car and USB drive are needed only to perform an exported show. |
| Ads / Advertising ID | No advertising or Advertising ID use in this build. Check the final manifest for `AD_ID` and verify every SDK after bundling. |
| Target audience | The intended audience is vehicle owners and music creators. The publisher should select actual designed age groups. Select 18+ only if targeting adults exclusively. This is separate from the content rating. |
| Content rating | Complete the IARC questionnaire from the final package. Review the bundled music, imagery, text and external links. No social feed, user messaging, in-app purchasing or location sharing is built into this workflow. Check the actual demo recording for explicit lyrics before answering. |
| Other declarations | No financial, health, government or news features in this build. No account creation or account-deletion flow. Complete the applicable Console questions even when the answer is negative. |
| Use of machine learning | The app analyzes a chosen recording locally to estimate beats, singing and other musical cues. An editor turns those cues into light commands. The video renderer records a 3D simulation with the chosen audio. Describe these actual capabilities if prompted. |
| Privacy policy | Publish [the policy](../docs/privacy.html) at a stable, public HTTPS URL. Test in a signed-out browser, check that it works across supported regions and enter that URL in Play Console. Ensure the same policy is available in **Guide → Privacy policy** without a network connection. |

## Reviewer walkthrough

> Open LightForge. Choose “Try the demo” or select an unprotected song through “Choose a song.” Pick Festival, choose Quick Mix under “On this phone” and tap “Create my light show.” Keep LightForge open during Quick Mix. When it finishes, tap “Play show” to see the preview. Choose “Edit show” to explore the lighting controls. Tap “Export” to save a ZIP to Downloads. No vehicle, account or subscription is needed for these steps. The preview contains flashing lights.

Verify the installed build actually offers the demo before using the walkthrough. Remove that reference if the recording is replaced with a file-picker-only flow. Supply a cleared, unprotected test track to reviewers if needed.

## Data safety

**Proposed response** — No data collected or shared by the app, provided the final release preserves the local-only behavior below and all user-directed file transfers meet Google's exceptions. Assess the delivered SDKs, the WebView and every live version. A missing internet permission by itself is insufficient evidence.

| Item | Scope to verify |
| --- | --- |
| Songs, projects, backup ZIPs, wrap images and timing videos | User selects files. Processing, editing and playback take place locally. Device storage can hold working copies and analysis caches. Test creation and export in airplane mode after installation. |
| Vehicle notes and timing profiles | User-entered observations and measurements stay in local storage. LightForge does not connect to a vehicle or Tesla account. |
| Diagnostic events and device information | Recent errors, job details and device/software information are logged locally. No crash telemetry is sent automatically. The user must choose to export a log and choose separately where to share it. |
| Local export, cloud file pickers and other apps | A ZIP includes music and project data. WebM includes audio and visible wraps. Verify users explicitly choose their destinations and reasonably expect each transfer. Reassess the form if exports are uploaded, synced automatically or routed to a third party without that choice. |
| External links | Open in an external app. Confirm links contain no project names, identifiers or diagnostics. Review any controlled web content, native analytics, ad libraries or new SDK separately before declaring. |

Do not claim independent security certification. If a future version adds server-side processing, crash uploads, analytics, account creation or ad SDKs, reassess the form, consent flow, retention, deletion and privacy policy before rollout.

## Foreground service declaration text

Check both [AnalysisService](../android/src/com/cyberbasslord/lightforge/AnalysisService.java) and [MovieRenderService](../android/src/com/cyberbasslord/lightforge/MovieRenderService.java) against the final [manifest](../android/AndroidManifest.xml). Record actual user actions for each declared use case. Select Studio or Balanced for background analysis. Quick Mix runs with the editor open and does not start this service. Android 8–9 use an untyped foreground service for analysis only. Background video export starts on supported Android 10+ devices.

### Media processing on Android 15 and later

**Purpose**

> The user starts a show from a local song. LightForge separates the sound into listening layers and analyzes the timing needed to generate the light sequence. The user can also start a background render that encodes the 3D preview and soundtrack as a WebM video. These operations run on the phone and can continue when the user switches apps. The user can check progress and cancel in LightForge or through the notification when permitted.

**Impact of delay or interruption**

> The user is waiting to preview and edit the chosen song or save the selected video. Deferral prevents the requested result from becoming available. An interruption can require partial reanalysis or a new render. Saved shows remain separate from the unfinished video. Reopening LightForge lets the user retry.

Select media transcoding for video export. Describe audio separation and timing analysis using the custom use case if the preset wording does not cover it.

### Data sync on Android 10 through 14

**Purpose**

> On Android versions without the media processing service type, LightForge uses the data sync service type for local file processing. The user explicitly starts audio analysis or a video export. Processing reads local media and writes the result on this device. This service performs no server sync, network backup or automatic upload. Progress and cancellation are available in the app and notification.

**Impact of delay or interruption**

> The user cannot edit a completed arrangement or use the requested export until the job finishes. A stopped analysis can reuse verified checkpoints when available. An interrupted background export must be retried.

Select local processing for user-started analysis and local export for video rendering as applicable. No continuous music playback, GPS, remote vehicle access or automotive-key use is involved.

### Record the supporting clips

1. Use a clean test phone or emulator with the actual release package. Record on Android 14 and Android 15 or newer to exercise the two service types. Permit notifications. Hide private contacts and unrelated notifications. Use cleared music.
2. Show **Choose a song → Create my light show**, the progress display, switching to Home, the running notification, and returning to LightForge. Show **Cancel** on one run and a completed result on another.
3. From a saved arrangement, show **Export a video → 10-second clip → Render in background**, the progress notification and the resulting playable WebM in Downloads. Record cancellation separately if needed. Never substitute a foreground-only render.
4. Give each declared feature a reviewer-accessible video link. Check links while signed out. Label device, OS, app version and timestamps for both actions. These are evidence for the service declaration, separate from the optional public store trailer.
5. Independently test notifications denied, background timeout, low storage, cancellation, relaunch and save recovery. Confirm service and wake-lock cleanup. Do not promise continuous operation beyond Android’s limits.

## Official references

- [App content and sign-in details](https://support.google.com/googleplay/android-developer/answer/9859455?hl=en)
- [User Data and privacy policy](https://support.google.com/googleplay/android-developer/answer/10144311?hl=en)
- [Data safety form and exceptions](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en)
- [Foreground service declarations and video examples](https://support.google.com/googleplay/android-developer/answer/13392821?hl=en)
- [Android service types and time limits](https://developer.android.com/develop/background-work/services/fgs/service-types)

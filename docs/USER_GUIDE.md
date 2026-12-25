# LightForge user guide

## Install LightForge 2.4.7

Download **LightForge-2.4.7.apk** from
[GitHub Releases](https://github.com/CyberBASSLord-666/LightForge/releases).
LightForge requires Android 8 or newer and a current Android System WebView.

**Already on official 2.4.4 through 2.4.6?** Keep it installed. Open the
downloaded APK and choose **Update** to keep your projects and settings.
If Android reports a conflicting package, stop and check the installed
version and the source of your download before removing anything.

**First installation?** Open the APK and choose **Install**. Choose **Try the
demo** to explore the studio with the included song.

### Move from 2.4.3 or earlier

The certificate changed with 2.4.4. Upgrading from an older version requires
a fresh installation. **Uninstalling deletes local projects and settings.**

1. Download the new APK and keep the old app installed while you back up.
2. Open a show, tap **Export** and save the ZIP in Downloads or another
   location outside LightForge. Check that the file is there. Repeat for
   each show you want to keep.
3. Uninstall the old app, then open the downloaded APK to install 2.4.7.
4. Tap **My shows → Restore backup** and select a saved ZIP. Repeat for
   each backup. Review your preferences after the fresh install.

Keep backups before clearing Android app storage or changing phones.

## Create a show

1. Tap **Choose a song** and select an unprotected local audio file. You can also use **Try the demo**.
2. Pick a style. Under **On this phone**, keep **Studio** for full detail, choose **Balanced** to use less memory or try **Quick Mix** for a show driven by the full song’s beat and energy. Tap **Create my light show**. Keep LightForge open for Quick Mix.
3. Tap **Play show** to watch the result in 3D. Drag the car to change your view. **Edit show** lets you change the style or fine-tune individual moments.
4. When you like the result, tap **Export** to save your USB-ready ZIP.

Open **Audio layers and looping** below the player to practice a passage. Open
**Lighting and display** to change the scene or rendering quality.

WAV, MP3, M4A/AAC, FLAC
and OGG/Opus support depends on Android's installed decoders. Protected streaming
downloads are not ordinary importable files.

The importer prepares the export soundtrack as stereo 44.1 kHz PCM16 WAV and a
separate analysis representation. Already compatible PCM samples are preserved.
Analysis and cached listening layers never replace the original-quality export
soundtrack.

### Musical spacing

Try **Edit show → Compose → What leads the show? → Musical spacing**. Loop
a passage that crosses from verse to chorus. Listen for the lights to
thin out before an impact. Switch the control off to compare without
running the analysis again. The preview and export use the same commands.

**Quick Mix** uses spacing by default on fresh analyses. Older Quick Mix
shows keep their original timing until you analyze again. In **Studio**
and **Balanced**, turn it on to use the existing vocal analysis. When
a line repeats with a similar rhythm and pitch contour, the signature
lamps can repeat their left and right pattern at the new times. Speech,
a held vowel and a single repeated pitch do not establish a melody.

The switch needs a 20 ms show lasting 8 seconds through 10 minutes,
no global offset, no active vehicle calibration and no manual cues or
vocal corrections. Studio and Balanced also need the original vocal and
bass clocks. Section locks and user-directed takes retain priority.
You can keep your manual work and leave the control off.

### Choose an analysis mode

All three modes run offline. **Customize** opens the full editor. To change
the mode on an existing show, open **Edit show → Compose → Your creative
controls**, choose a mode under **On this phone** and tap **Analyze & recreate**.

| Mode | What it follows | While it runs |
| --- | --- | --- |
| **Studio** (default) | Full Beat This! rhythm model, Deux separation, sung notes and bass lines | Background processing available |
| **Balanced** | Compact Beat This! model, MDX separation, sung notes and bass lines | Background processing available |
| **Quick Mix** | Compact Beat This! model, energy changes and sharp attacks in the full song | Keep the app open and the screen on |

Choose **Quick Mix** if you want to skip the separation step. Its percussion
estimates come from the full mix, so overlapping sounds can confuse them.
You hear **Full song** only. Quick Mix skips automatic vocal, bass and lead
notes. You can still add manual cues, preview in 3D and export the show with
the full soundtrack. To hear **Voice** or **Backing** separately, switch to
Studio or Balanced and recreate the show.

Studio and Balanced use GAME for sung-note analysis. Separation and pitch
estimation can take much longer than the song and require substantial
memory and temporary storage.

Studio automatically uses more CPU power on capable Android phones. Leave
Battery Saver off if speed is your priority. A warm phone, limited memory,
or a short final passage can keep the usual CPU limit. Your show still uses
the full Studio models. No performance setting needs to be changed.

When you change tempo or sensitivity, choose **Analyze & recreate**. Studio
checks the saved audio and model versions, reuses matching beat measurements,
separated parts and sung notes, then updates the timing and lights. A second
project made from identical decoded audio can reuse that work too. The settings
and light cues stay independent. You can keep the default Studio quality.

Use **Re-analyze music** when you want a fresh pass. That takes longer.
Missing or damaged files, app updates and a change of analysis engine can
also require new processing. Saved analysis files stay on the device and can
remain in its temporary storage after a project is removed.

After the first analysis, switch between Festival, Cinematic and Pulse without analyzing the song again. Fine tune offers
light intensity, movement frequency, timing offsets, rhythm interpretation,
voice and bass emphasis, and individual section edits. The export
frame interval is 15 or 20 ms. Finer command placement does not imply equally
accurate music detection or faster physical movement.

## Put the headlights and cabin on the music

New songs default to **Main beams on strong hits** and **Beat heatmap**.
LightForge can carry your choices forward to the next song. Older shows keep
their original frames and colors until you edit them. To try either feature
on an existing show, open **Customize → What leads the show?** Both controls
use your saved analysis and work independently.

- **Main beams on strong hits** puts the outer headlights together on clear
  musical attacks, including hits between beats. Bass notes can ring out on the
  tail lights while the headlights go dark before the next accent. The white
  signatures trade vocal phrases. Quieter passages and Cinematic leave more space.
  The count below the switch checks how many planned accents reached the
  main beams in the finished show, including how many hit both sides.
  Manual edits, muted lights and timing adjustments can change this count.
  Under **Loop a highlight**, tap a time to play a 10-second loop around
  that hit. Playback usually starts two seconds before the hit.
  This sets the rehearsal loop. Tap **Loop on** to resume normal playback.
- Under **Cabin color**, choose **Beat heatmap**. The dashboard and door strips
  move from cool blues and violets through red and amber to warm white as the
  music builds. The display is gentler. The strip peaks follow the lights and
  the beat, then cool between hits. Tap **Quiet**, **Beat** or **Peak** to
  choose your own colors. The strip above the swatches shows the blend.
  Use **Restore heatmap colors** to return to the defaults without changing
  your headlight settings. For a fixed set of colors, choose one of
  the five palettes. If the cabin stays dark, check that **Cabin color** is
  enabled in the vehicle controls.

Try one change at a time and replay a passage you know well. **Undo** takes you
back to the previous arrangement. These edits affect the 3D preview, exported
video and the actual light commands in the USB show. The car determines the
physical response of each lamp.

## Compare arrangements

After the first show is ready, tap **Find best take**. LightForge uses the saved song analysis to compare the current arrangement with up to three alternatives. It checks the finished frames for timing, contrast, pacing and musical coverage. A take that loses protected cues or changes a manual track cannot win. **How the takes compared** explains the choice. Scores are a listening aid. You decide which sounds and looks right.

**Tight beat accents** adds short responses at existing rhythmic cues. **Build and release** reduces detail before a rise and gives strong moments more room. When energy stays even, look for **Peak accents** instead. **Call and response** alternates pairs of lights. With enough vocal or bass evidence, this option follows those parts and its name changes to match.

The scorecard estimates timing from the original song analysis and the final exterior commands. The attack percentage counts strong musical events with a new light start within one frame. Multiple lamps at the same time count once. Flash spacing gives more credit to on and off intervals up to 100 ms on on/off lights. The returning motifs score measures how closely a repeated section follows the first one, allowing left and right to swap. A measure without enough evidence stays hidden. These numbers cannot measure the response of your car.

With **Main beams on strong hits** enabled, the comparison also protects the
headlight hits already present on each side. Use **A** and **B** to compare at
the same playback position. Undo restores the previous arrangement. If the
current take wins, there is nothing to undo. If the project came from an older
engine and its exact frames cannot be regenerated, duplicate it and recreate
the copy first.

## Time remaining in Studio

Keep **Studio** selected for full processing. While separation or vocal analysis is running, a time range appears once several newly computed passages establish the pace on your device. This estimate covers the current stage. Cached results and stale timing are excluded.

Compatible, verified native separation windows produced by this version can be used again after an update. The track, model and runtime identity, processing settings and stored bytes must still match. Old or damaged entries can require a fresh pass. Leave the analysis cache enabled when retrying a song.

## Redo one section

Choose a section in **Edit show**. Pick another pattern, more drama, a stronger voice or bass focus, more movement or a calmer passage. Try **Take 1**, **Take 2** or **Take 3**, then play the loop and switch between A and B. LightForge checks every frame outside the section before applying the edit.

Unlock a locked motif first. Voice and bass need detected attacks. Moving parts need time to complete the move and return. When a version would touch a protected edit or has no room to make a change, choose another direction. Clearing a take keeps your other section settings.

## Film a preview

In **Lighting and display**, try **Rainy street**, **Garage** or **Photo bay**. **Director camera** uses the song and active lights to choose angles. **Load wrap** accepts a local PNG, JPEG or WebP up to 16 MB. Use a wide 2-to-1 side graphic with transparent areas. Clear it when finished. This temporary design can appear in the movie and stays out of the vehicle files.

Open **Export a video**. The defaults are Director camera, 1080p, 30 fps
and **Efficient** compression. **Efficient** uses a lower video bitrate. **Master** keeps
the original higher bitrates for fine details. Both use the full selected
resolution and frame rate, VP9 video and stereo Opus audio in a WebM file.
The USB show still uses the prepared WAV.

To check a drop, move the playhead just before it and change **Video length**
to 10 or 30 seconds. Check the start and end times shown. Near the end of
the song, the clip starts earlier to fit.

To save exactly the passage you rehearsed, choose **Rehearsal loop**. This
records one pass between A and B, even if playback is paused elsewhere.
Use a highlight or set those points under **Audio layers and looping**.
Return to **Full show** when you're ready to render the whole performance.

For a smaller file and less rendering work, try **1080p, 30 fps, Efficient**.
4K at 60 fps renders eight times as many pixels per second. Check both the
estimated file size and the free space needed for a temporary copy. Actual
sizes vary with the content and encoder. Every frame follows the show clock,
even if rendering takes longer than the song.

On supported devices running Android 10 or newer, tap **Render in background**.
Once it starts you can switch apps. Edits you make during rendering apply to your next video.
Follow progress or cancel in LightForge or the notification. LightForge
checks the saved video before making it visible in **Downloads → LightForge**.
Wait for video export to finish before starting another audio analysis.
Force-stopping the app or Android interrupting the service can stop an export.
If background rendering fails on your device, choose **Retry with app open**.

On older Android versions or in a browser, tap **Render video** and keep the
app visible until saving finishes. Codec and maximum resolution support vary
by device.

## Follow drums and melody

**Follow drums and melody** is enabled for new songs in Studio and Balanced. On a saved project, enable it under **What leads the show?** and follow the prompt if the song needs another analysis. The app reads the separated backing track for kicks, snares, hi-hats, crashes, fills and a dominant melodic line. The counts show how many estimates became accents after reserving space for existing cues.

Overlapping instruments and distortion can confuse the detector. The feature estimates timing and pitch from the backing track. It cannot identify every instrument or provide isolated drum and lead recordings. Turn it off to restore the arrangement without these extra accents.

## Measure the car

**Match timing to my car** is optional. Start with one lamp. The app never connects to the vehicle.

1. Pick an output and save its short test show. Unzip the **LightShow** folder to a separate prepared USB drive. Keep the test pair together.
2. Follow the [Tesla Light Show instructions](https://github.com/teslamotors/light-show). Park outdoors with clear space, unplug charging equipment and keep everyone clear of moving parts. For motion tests, check the start position shown in the app. Do not run a test if the path is obstructed.
3. Film at normal speed with sound. Start before the three tones, hold the camera still and lock exposure if possible. Include the entire test through the final resting position. Stay clear of the beam. A single short, locally stored clip works best.
4. Choose the recording, pause and tap the area to measure. Use the box and arrows to cover the lamp or moving edge. If the device cannot read its audio, enter the video time of the first tone only if you know it precisely.
5. Tap **Measure timing**. Compare a second recording before accepting. Sound propagation, camera synchronization, exposure and frame rate affect these estimates. Reject anything inconsistent. **Use in this show** applies the result and Undo reverses the edit.
6. Repeat for other outputs. **Save on device** keeps a local timing profile for reuse. **Use saved timing** replaces that project's timing. **Reset this show** removes the active corrections. **Forget saved timing** removes the separate device copy. The app does not save your recording in the project.

LightForge measures repeated lamp on and off delays and, on ramp-capable channels, shows the observed 10–90% fade duration. It advances eligible automatic lamp cues by the measured on delay rounded to whole frames, up to 350 ms, keeping the programmed fade and hold lengths intact. A protected edit, a boundary or a short gap can prevent an advance. Movement planning uses opening and closing estimates and can extend the built-in travel allowances. The preview and estimates cannot certify actual vehicle response.

## Musical expression

**Follow musical expression** lets repeated musical sections develop related
visual patterns in all three modes. In Studio and Balanced it also emphasizes
detected vocal accents and held notes. Existing saved shows keep their
original setting. When enough music detail is already saved, turning it on
needs no new separation or transcription.
Older analyses may need **Create** once more. You can turn it off or use **Undo**
to return to the previous arrangement.

## Background analysis and recovery

In Studio and Balanced, use **Continue in background** to switch apps or turn
off the display. Quick Mix runs only while LightForge is open. If you allow
notifications, the progress notification includes **Cancel**.
Reopening the app reconnects to the job or opens the saved result. The
elapsed clock tracks the job so far. A separate time range estimates the
remaining work in separation or vocal analysis once enough passages finish.

If screen-off work is interrupted, open **App settings** and review Battery.
LightForge does not request a battery exemption. Android and manufacturer
battery restrictions remain system-controlled. Force stop, reboot, process loss
and platform time limits can interrupt a job; no unlimited execution is promised.

**Resume analysis** validates source identity, settings, execution lineage and
completed checkpoints. Matching work can be reused; a damaged or interrupted
passage is recomputed. The last saved show remains available after cancellation
or failure. Import/export document pickers still require returning to the app.

**Retrying vocal analysis** means LightForge is switching to its offline
fallback for singing. During the same run it checks the separated audio and
reuses it when possible. Leave the analysis running. A damaged file or an
interrupted process can require separation to run again.

## Review and correct synchronization

Use the Compose, Music, Outputs and Review workspaces to inspect an arrangement.
Loop a passage in **Full song**. Studio and Balanced also let you listen to
**Voice** or **Backing**. Singing, speech, pitch, bass and phrase estimates
can be wrong. LightForge does not transcribe lyrics or align individual words.

In **Edit musical cues**, choose Voice or Bass and set explicit start/end times.
Accent produces a short gesture, Hold a sustained gesture, and Ignore this part
suppresses automatic role cues over the chosen range. Pitch and labels entered
here are user-authored. Same-part overlaps are rejected; different parts may
coexist. Undo/Redo includes these changes.

**Correct timing for a musical part** shifts automatic estimates. Negative
corrections move them earlier; explicit cue times are not shifted. Individual
output switches and cues keep final ownership.

Open **Review → Show feedback** to listen around a missed voice or bass
accent or a sampled dark passage. Tap a suggestion to set a rehearsal loop,
then press Play. This replaces the previous loop and leaves your lighting
and saved cues unchanged. A pause can be intentional. Feedback uses the
current arrangement on your device and sends no audio or project data.

**Review synchronization** compares selected targets against final lamp commands,
including output edits, and reports seekable exceptions. It does not measure
vocal-detection accuracy, human preference or physical Tesla latency. Its report
is included in the exported ZIP.

## Edit lights and movement

In **Lights & dance editor**, choose an output to inspect its channel addresses,
supported commands and coverage notes. **Inspect in preview** isolates the output
without editing the saved show. Include/mute switches apply to the final sequence.
Light/RGB cues overlay the arrangement within their range. Manual moving-part
cues replace that part's automatic track; restore automatic control to remove
the manual track.

Lamp commands support documented on/off and fixed-duration fades where available,
not arbitrary steady dimming. RGB zones accept colors. Movement needs time to
prepare, travel and return; the editor/compiler checks prerequisites and command
budgets. Mirror Dance is unavailable. A Dance command does not expose control of
each physical stroke's cadence.

### Inspect the 3D preview

Tap **Front**, **Rear** or **Driver** to check the exterior lamps. **Cabin**
cuts away the roof so you can see the six interior lighting zones. **Orbit**
rotates with the show, so seeking back returns to the same angle. With reduced
motion enabled the camera stays still. Drag the car to check a particular angle.

Tap **Close-up** in the preview to inspect either headlight, taillight or
lower rear lamp cluster, the front wheel or the charge port. Pause and drag
the timeline to check individual flashes. With the trunk up, use the lower
rear views to distinguish the red, amber and white lamps. Choose **Full car**
or tap **Front** to pull back.

Open **Lighting and display**. Use **Studio** to see body details, **Night**
to check where light falls on the ground, or **Gallery** to see the car in a
window-lit room with a polished floor. Look for the headlight beams in Night
and Gallery. Choose a **Preview paint** swatch to see Graphite, Pearl white,
Black, Deep blue, Crimson or Copper. LightForge remembers the lighting and
finish on this device.

Some shadows are traced from the model in advance. The viewer combines
them with live reflections and simulated lamp brightness. The preview runs
offline. Display settings appear in the video and leave the USB sequence
and soundtrack unchanged.

Leave **Render quality** on **Auto** to adapt to playback performance. For a
closer look, select **High**. Try **Balanced** if playback stutters or **Battery**
to reduce rendering work. All three levels keep lamp glow and edge smoothing.
Changing the camera, lighting, paint or quality leaves the exported commands
untouched.

The preview uses the compiled sequence. Geometry, brightness, reflections and
motor travel are estimates. Check the actual car in safe conditions before
relying on its behavior. Never operate a light show while driving.

## Projects, backup and cache

**My shows** keeps independent automatically saved projects. Rename, duplicate or
delete them in the collection. Duplicate a project to keep a permanent alternative;
A/B comparison arrangements are session-scoped.

If a saved arrangement fails verification, the studio pauses editing and
autosave for that show. Tap **Retry opening show** to read and verify the saved
frames again. You can also open a different project from **My shows**. If the
same show keeps failing, use **Restore previous save** in its options when
available, or restore an exported backup.

Exported LightForge ZIPs contain the matching soundtrack and editable project.
Use **Restore backup** to create a new project from one. A usable checked frame
snapshot reopens its saved arrangement; a backup without one requires recreation.
A generic FSEQ/audio ZIP without the project JSON cannot restore all editing data.

Opening a saved arrangement does not silently recompose it with newer software.
Recreate/re-analyze deliberately to adopt changed analysis or composition. Cached
Voice and Backing listening layers are replaceable. Clearing cache or restoring a
backup may require regenerating them. They are not the export soundtrack or the
only copy of the saved show.

## Export to USB

Select **Export** beside the player or **Export USB-ready show** in the editor and choose a location in Android's Save dialog.
The exporter validates FSEQ bytes against the soundtrack, checks movement budgets,
and verifies ZIP-entry sizes and CRCs before presenting the completed archive.

Wait for confirmation after **Checking the saved ZIP**. LightForge reopens the
copy and checks it against the prepared archive. If the location blocks
verification or a save stops early, tap **Save prepared ZIP** and choose a new
file in **Downloads**. Use the confirmed copy for your car. The earlier
destination may still contain an incomplete file.

| Path in the exported ZIP | Purpose |
| --- | --- |
| `LightShow/lightshow.fseq` | Uncompressed FSEQ 2.0, 200 channels |
| `LightShow/lightshow.wav` | Stereo 44.1 kHz PCM16 soundtrack |
| `Review/LightForge_Project.json` | Editable project backup |
| `Review/Validation.json` | Software validation results |
| `START_HERE.txt` | Installation instructions |

Follow `START_HERE.txt`. Extract the ZIP and place `LightShow` directly at the USB
root, not inside an extra enclosing folder. Use a supported exFAT/FAT32 drive and
the vehicle's data-capable USB port. Select the custom show through the vehicle's
Light Show controls. Avoid mixing the show drive with TeslaCam or update files.
The software validation report does not establish physical timing or suitability
of a particular parking location.

## Report a problem

Reproduce the problem, reopen the app if it closed, then select
**Guide → Export diagnostic log**. The report goes to Downloads/LightForge on
supported Android versions; older versions use a system save dialog. Include the
steps, approximate failure time, analysis mode and whether it happened after
screen-off/resume. Do not include private music or projects unless deliberately
sharing them through an appropriate private channel.

Logs include bounded recent events, errors, analysis stages, device/WebView
versions and available exit information. They remain local until exported and
exclude attached audio and saved-show payloads. Review them before public sharing;
redaction is not a reason to assume every diagnostic detail is anonymous. A killed
process may not record its own last event.

[Validation and limits](../VALIDATION.md) explains what the published release
actually demonstrated. [Architecture](../ARCHITECTURE.md) and the
[engineering index](README.md) are for development rather than app setup.

# LightForge distribution rights review

**Status** — The repository contains licenses and attribution. This checklist does not establish ownership, record approval from rights holders, or authorize commercial distribution. Keep contracts, private contact details and correspondence outside the public repository.

## Quick Mix distribution

For `--quick-only` and its native stereo enhancement, verify the installed model inventory in the release receipt. These paths ship exactly two Beat This! graphs. Historical notices also appear in the Guide. Presence of a notice alone does not identify an installed model. An edition that includes other weights needs a separate review, even if Quick Mix is the default.

### Source checks, December 22, 2026

| Component | Code or conversion | Weight terms and evidence |
| --- | --- | --- |
| Beat This! Small (`small1`) | [CPJKU MIT](https://github.com/CPJKU/beat_this/blob/b95c8ab0c58c2d9fcfd40508ae8dffbc05ac4f5c/LICENSE) and [danigb ONNX port MIT](https://github.com/danigb/beat-this-rs/blob/089b509247e6fdcec666511c0dcf0d5f39c21e73/LICENSE) | CPJKU [explicitly licenses the published weights under MIT](https://github.com/CPJKU/beat_this/blob/b95c8ab0c58c2d9fcfd40508ae8dffbc05ac4f5c/README.md#license). The same statement flags training-recording rights for separate evaluation. Retain the [original](../web/analysis/models/BeatThis-LICENSE.txt) and [port](../web/analysis/models/BeatThis-ONNX-Port-LICENSE.txt) notices. |
| Log-mel frontend | [danigb distribution](https://github.com/danigb/beat-this-rs/tree/089b509247e6fdcec666511c0dcf0d5f39c21e73/models) under the same port license | The frontend computes log-mel features. Both graphs match the converter's published bytes. LightForge changes the filenames. |
| Compact SCNet, Advanced development only | [starrytong MIT](https://github.com/starrytong/SCNet/blob/5d95bf96b19c3eede63248d171efeca8e3abb948/LICENSE), [audiojs ONNX conversion](https://huggingface.co/audiojs/scnet/tree/e71bcdb42bce1d62b7fae25ba90fcbcf90f73f46) | [The author confirms MIT for weights](https://github.com/starrytong/SCNet/issues/35#issuecomment-4999873539) and expressly permits attributed ONNX redistribution in the requesting MIT-licensed tool. The [conversion card](https://huggingface.co/audiojs/scnet/blob/e71bcdb42bce1d62b7fae25ba90fcbcf90f73f46/README.md) identifies MUSDB18-HQ and flags its educational-use terms. Record a separate assessment before release. Retain starrytong's [MIT text](https://huggingface.co/audiojs/scnet/blob/e71bcdb42bce1d62b7fae25ba90fcbcf90f73f46/LICENSE), credit Tong et al., ZFTurbo's checkpoint distribution and audiojs's conversion. |

The CPJKU revision above identifies the grant reviewed. The graph sources below identify the actual converted bytes. The [historical download record](../qa/release-1.4.0/model-download-verification.json) independently records the Quick conversion. The SCNet license file matches starrytong's upstream bytes (SHA-256 `0bdf1b69335198118ab16cfc50d337b496b8c6d90e83beeaba4643781ab62513`). This check establishes the compact graph's identity only. It does not measure equivalence to the original checkpoint.

| Upstream graph | Bytes | SHA-256 |
| --- | ---: | --- |
| [beat_this_small.onnx](https://github.com/danigb/beat-this-rs/blob/089b509247e6fdcec666511c0dcf0d5f39c21e73/models/beat_this_small.onnx) | 10,555,592 | `a5f8d39d989f31859454ba27afe61c5317ca95e4d9373e6853e5361b8937172f` |
| [mel_spectrogram.onnx](https://github.com/danigb/beat-this-rs/blob/089b509247e6fdcec666511c0dcf0d5f39c21e73/models/mel_spectrogram.onnx) | 270,742 | `fdd59e65c515331308e4c8841edf99972deca646bdf6197744c2a5b7755e3de9` |
| [scnet.int8.onnx](https://huggingface.co/audiojs/scnet/blob/e71bcdb42bce1d62b7fae25ba90fcbcf90f73f46/scnet.int8.onnx) | 12,900,277 | `98228931494151762a1c4ab1ec7899a894b1f81fd4a509921a9d2f9bacc50845` |

### Offline notice coverage

- The three shipped Web runtime files match the [ONNX Runtime Web 1.20.1 package](https://registry.npmjs.org/onnxruntime-web/-/onnxruntime-web-1.20.1.tgz). Their SHA-256 values are in the [asset manifest](../web/analysis/ASSET_MANIFEST.json). Android uses [1.25.1](../android/native-runtime.json). Each has Microsoft's matching MIT license.
- The Guide carries the complete [ONNX Runtime 1.25.1 notices](https://github.com/microsoft/onnxruntime/blob/v1.25.1/ThirdPartyNotices.txt) and a [Web supplement](../web/licenses/onnxruntime-web-ThirdPartyNotices.txt) containing the three additional [1.20.1 sections](https://github.com/microsoft/onnxruntime/blob/v1.20.1/ThirdPartyNotices.txt) for TVM, nsync and composable_kernel. The list covers upstream platform variants. It does not establish that any particular optional component is linked.
- The [Three.js r180 MIT notice](https://github.com/mrdoob/three.js/blob/r180/LICENSE) matches the renderer credit. The Inter Variable font and its OFL 1.1 notice match the [v4.1 font](https://github.com/rsms/inter/blob/v4.1/docs/font-files/InterVariable.woff2) and [license](https://github.com/rsms/inter/blob/v4.1/LICENSE.txt). In native cue builds also verify the generated NDK notice.
- Run `python3 -m unittest discover -s store/tests` and `node --test tests/privacy.test.cjs`. The tests reconstruct Microsoft's Web notice byte-for-byte from both panels and check notice access, graph receipts and source digests. Changes to versions or shipped components require a fresh check.

### Open ownership decisions

For the publisher’s release review, document the demo recording and composition rights, the authority behind the vehicle mesh and textures, rights to the launch image and visible marks, and the listing and promotional uses below. Keep private evidence tied to each artifact. These source checks cannot decide those questions. An unresolved use needs clearance or a cleared replacement before distribution.

## Decisions for each distribution channel

- [ ] Record the actual publisher, business purpose, pricing, ads, sponsorships, territories and distribution channels. Include test tracks, public releases, asset delivery, GitHub and promotional media. Review the final artifacts for each channel.
- [ ] For an edition distributing Deux or GAME under noncommercial terms, document how the proposed use meets each applicable license, including attribution, change notices, downstream terms and the absence of additional restrictions on the licensed material. Free pricing alone does not determine whether a use is noncommercial.
- [ ] Exclude Deux, GAME and UMX-L from the default distribution. A commercial edition including restricted weights needs terms covering the actual use or appropriate replacements. Shipping the weights separately does not resolve that question. Changing only the default mode also leaves GAME in Studio and Balanced. Quick Mix skips these two algorithms, but selecting it does not remove any distributed weights.
- [ ] Archive the source URL, exact revision, license copy, asset digest, credited people, modifications, permission scope and any expiry or revocation terms privately. Attach evidence to the actual release digest. Recheck changes to assets or terms.
- [ ] Verify the installed **Guide → Credits & open-source licenses** and the notices inside the final bundle, splits and model packs. Keep each notice alongside its applicable work as appropriate. If using third-party IP with written permission, follow [Google Play’s documentation process](https://support.google.com/googleplay/android-developer/answer/9888072?hl=en).

## Material to verify

The Full edition also includes [Beat This! final0](../web/analysis/models/model-manifest.json), outside the two-graph Quick check. The [download record](../qa/release-1.4.0/model-download-verification.json) identifies its release asset and publisher digest.

| Work | Current evidence | Decision or follow-up |
| --- | --- | --- |
| Mel-Band RoFormer Deux, Studio | [Source checkpoint](https://huggingface.co/becruily/mel-band-roformer-deux) at `2da74427d682a3df47a774378fc24d7a1a0cdaad`, [conversion notice](../web/analysis/models/deux/NOTICE.txt), [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) | Preserve becruily’s credit, source, conversion details and license. Verify terms for converted, tiled ONNX stages. The architecture’s code license does not grant broader rights to the weights. |
| GAME Large 1.0.3, Studio and Balanced | [Model releases](https://github.com/openvpi/GAME/releases), [manifest](../web/analysis/models/game/manifest.json), [modification notice](../web/analysis/models/game/NOTICE.txt), [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) | Credit openvpi and contributors. The model uses a deterministic noise input. Preserve ShareAlike on the modified model under its current terms. Do not assume this licenses the entire application. |
| Full edition only · UVR MDX-Net Voc FT and Frame-MN10 | [UVR credit](../web/analysis/models/UVR-MDX-NOTICE.md), [vocal model manifest](../web/analysis/models/vocal-model.json) | Retain the actual model and code notices and author credits, including the UVR developers. Recheck weight terms at the pinned sources before replacing a graph. |
| Runtime, preview and font | [ONNX Web](../web/analysis/vendor/ONNX-Runtime-LICENSE.txt), [native ONNX](../web/licenses/onnxruntime-native-LICENSE.txt), [native notices](../web/licenses/onnxruntime-native-ThirdPartyNotices.txt), [Three.js](../web/preview/vendor/THREE-LICENSE.txt), [Inter OFL](../web/fonts/OFL.txt) | Match each shipped version to its notices, including transitive dependencies. Review any new Play libraries separately. Keep research-only inputs outside the distribution. |
| Glass Castle demo excerpt | [Bundled WAV](../web/demo/glass-castle.wav) | Verify the composition and master recording rights. The user can export a copy in a show ZIP and a synchronized copy in a video. Check that the grant covers those uses, redistribution, reviewer clips and any promotion. Check explicit content. If uncertain, use a cleared replacement and repeat the demo tests. |
| Highland vehicle geometry | [Attribution and source history](../web/preview/models/CREDITS.md), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | The embedded original page was unavailable when incorporated. Verify authority to license the published copy, including textures, adaptations, app distribution and video renders. Retain the creator, publisher, modifications, license and source. Document separate brand rights. |
| Vehicle image and marks | [Launch artwork](../web/model-3-stage.webp), home and preview captures, exported video | Verify the source and permitted uses of the launch art independently of the 3D model. Inspect hood and wheel emblems and any marks visible in renders. Confirm rights for promotion or replace unclear assets in the product, then recapture it. |
| App identity and Play artwork | [Launcher](../android/res/drawable/ic_launcher.xml), [wordmark](../web/index.html), [original vector layout](artwork/feature.svg) | Confirm authority to use the LightForge name and artwork in the target markets. Store artwork reuses the app’s bolt, wave mark and Inter. The graphic uses a newly drawn, unbadged vehicle. No third-party photograph or external stock graphic was added. Keep compatibility wording factual and avoid any suggestion of Tesla endorsement. |
| Store screenshots and video evidence | [Capture guide](README.md#phone-screenshots) | Review all visible names and graphics and any audible track. [Play can use listing assets for promotion](https://support.google.com/googleplay/android-developer/answer/9866151?hl=en). Separate reviewer-only evidence from public listings. |

For matching any private license records, the current demo WAV has SHA-256 `33f07d502ba19832b62b97d8fb4a11354e81310264bd885d7a06438228773650`. The launch WebP has SHA-256 `40759516d42608d0d0ca6c4f486f3253eab6e750b733cea624420dce2667e137`. The packaged Highland GLB has SHA-256 `abf813f0013428409820121b7fd40ad70dda7cd00d1a0dca25cebd16b92035ba`. The original upstream GLB and the prepared app asset have separate identities.

## Optional correspondence

These are unsent templates for questions unresolved by existing documentation. Verify each recipient’s authority and adjust the description if the release model changes. No extra permission is presumed necessary where the existing grant fully covers the intended use. A missing reply is not a grant.

### To becruily or the Deux rights administrator

**Subject — Distribution terms for Mel-Band RoFormer Deux in LightForge**

Hello,

I develop LightForge, an independent Android editor that turns a local recording into a light show. Studio mode uses your Mel-Band RoFormer Deux checkpoint at revision 2da74427d682a3df47a774378fc24d7a1a0cdaad. Our offline conversion evaluates the weights as float32 and splits the model into ONNX stages with tiled attention. The app includes your attribution, the source link, a description of the changes and CC BY-NC 4.0 terms.

I’m preparing a free, ad-free Google Play release. Would you confirm whether distributing those converted weights through Play testing, production, install-time model delivery and subsequent app updates fits your intended noncommercial terms? We also distribute an offline APK through GitHub.

Separately, if a future paid or sponsored edition would require a commercial license, who can grant it and what terms would apply? I would welcome any preferred credit wording and written confirmation of scope, territories and duration.

Thank you,
CyberBASSLord-666 · LightForge

### To openvpi and the GAME model rights holders

**Subject — Confirming GAME Large 1.0.3 redistribution in LightForge**

Hello openvpi team,

I develop LightForge, an offline Android light-show editor. Studio and Balanced modes use GAME Large 1.0.3 to estimate sung notes. We replace the segmenter’s random noise node with an explicit deterministic input and retain the original float32 weights. Our notices credit openvpi and contributors, describe the change and retain CC BY-NC-SA 4.0 for the modified model.

I’m preparing a free, ad-free Google Play release alongside our GitHub APK. Would you confirm that Play testing, production, install-time model delivery and updates are consistent with the intended license for these model files? Is there a particular way you prefer us to make the modified model and attribution available to recipients?

If we later pursue a commercial edition, could you identify the person authorized to grant a separate license and outline the terms, including any continuing ShareAlike requirements?

Thank you,
CyberBASSLord-666 · LightForge

### To the Glass Castle recording and composition rights holders

**Subject — Permission to include a 64-second Glass Castle demo in LightForge**

Hello,

I’m preparing LightForge, a music-driven light-show editor for Android. I would like written confirmation of permission to include a 64-second excerpt of Glass Castle as an offline demo. The excerpt is identified by SHA-256 33f07d502ba19832b62b97d8fb4a11354e81310264bd885d7a06438228773650.

The app distributes the excerpt with its installation, analyzes it locally and lets users make shows. An exported ZIP can include the WAV. A video export can include the excerpt synchronized with a rendered light show. I would also like to use the demo in Google Play review recordings and, where permitted, store previews.

Can you confirm which composition, recording, performance and synchronization rights you control, and whether these uses are permitted for Google Play and GitHub distribution, including updates and user exports? Please specify any credit, territorial, term, commercial-use or downstream sharing limits and identify any other permissions needed.

Thank you,
CyberBASSLord-666 · LightForge

### To RBLXSupercars and brandonleong28

**Subject — Confirming attribution and provenance of the 2024 Model 3 mesh**

Hello,

I develop LightForge, an independent Android light-show editor. The 2024 Model 3 asset listed on Sketchfab as 36c52f3f89f6439c90310f14e8ff33f2 credits RBLXSupercars in its embedded metadata and brandonleong28 as publisher. The original creator link was unavailable when the model was incorporated.

Could you confirm that the published geometry and textures were authorized for redistribution under CC BY 4.0, identify any excluded components or third-party marks and confirm the preferred source link and credits? LightForge separates components, adjusts materials, adds lights and animates moving parts. The mesh is included in our offline app and appears in screenshots and user-rendered videos.

Our distribution channels include GitHub and a planned Google Play release. We identify LightForge as independent. Any details about provenance and limits on promotional use would be helpful.

Thank you,
CyberBASSLord-666 · LightForge

### To the launch illustration rights holder

**Subject — Confirming use of the vehicle illustration in LightForge**

Hello,

I’m verifying the permissions for the front three-quarter vehicle artwork with blue and pink light waves on the LightForge home screen. The file is model-3-stage.webp, SHA-256 40759516d42608d0d0ca6c4f486f3253eab6e750b733cea624420dce2667e137.

Could you confirm the original artwork source and whether you can authorize its inclusion in the Android app, GitHub distribution, Play releases, user-facing screenshots and store promotion? Please identify any separately licensed elements, including visible logos, and specify any limits on cropping, attribution, territories, duration or commercial use.

Thank you,
CyberBASSLord-666 · LightForge

### To the relevant vehicle-brand licensing team, if needed

**Subject — Vehicle depiction and compatibility references in independent LightForge app**

Hello,

I’m preparing LightForge, an independent Android editor that produces USB files for the built-in Light Show feature on the North American 2025 Tesla Model 3 Long Range RWD. The app does not connect to the vehicle or to a Tesla account. It uses its own name and icon and states there is no Tesla affiliation or endorsement.

Could you advise on the permitted treatment of the Model 3 compatibility reference, vehicle imagery and visible vehicle emblems in the in-app preview, user-rendered videos and store screenshots? Please identify any required permissions or brand guidelines and the appropriate contact for submitting representative images for review.

Thank you,
CyberBASSLord-666 · LightForge

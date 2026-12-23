# Studio acceleration experiment on Galaxy S26 Ultra

The four-worker experiment completed two 13-second demo windows in 65.339 s combined. The reference took 95.257 s. Each comparison includes all 27 unquantized Deux graphs, both stems and both margins. The two outputs per passage were byte-identical across tested modes. These are forced configurations with a warmed device, measured once per mode and passage. They do not establish full-song speed, thermal stability or what the installed adaptive scheduler will choose.

| Original demo start sample | Reference, s | Four workers, s | Eight workers, s | Peak RSS of reference / four workers, KiB |
|---|---:|---:|---:|---:|
| 374850 | 44.619 | 35.500 | 34.314 | 823936 / 742232 |
| 1256850 | 50.638 | 29.839 | — | 827472 / 745312 |

The first series ran reference, four, then eight workers. Android thermal status reached 2 after the eight-worker trial. The second series ran four workers first, then the reference. A sequential four-thread ONNX Runtime call and four concurrent single-threaded calls process different batch shapes. The experimental builds also reuse two private FloatBuffer views per row sweep. The comparison changes both variables. Avoid attributing the entire difference to either one.

The separate Android row microbenchmark, over ten alternating sweeps per arm, gave median 55.779 ms before and 15.445 ms after. ART process allocation deltas were 40,009,728 and 32,768 bytes across the corresponding sweeps. The same host JVM microbenchmark sometimes saw little difference. These timings exclude inference. Use `bash qa/studio-acceleration/test-deux-rows.sh` to check strides, cursor state, raw sample equality and the partial output batch.

## Hardware accelerator screen

The private on-device runner used the 2.4.6 first temporal and frequency graphs, synthetic input and the QNN build of ONNX Runtime 1.25.1. Static CPU controls bind the same dimension as QNN. The Qualcomm HTP ran 187 temporal operators including 47 matrix or attention operators, and 87 frequency operators including 7 matrix or attention operators. Both graphs retained CPU work.

| Layer | Dynamic CPU warm median | Fixed CPU warm median | HTP warm median | HTP initialization | Worst relative L2 error |
|---|---:|---:|---:|---:|---:|
| Temporal | 121.08 ms | 112.90 ms | 95.07 ms | 18.41 s | 36.77% |
| Frequency | 84.96 ms | 87.54 ms | 54.19 ms | 13.88 s | 0.27% |

The CPU controls matched byte for byte on these inputs. The HTP outputs differed from the reference and initial setup dominated the warm savings. The GPU temporal probe exceeded its 1.5 GiB process limit. Remote restarted during the series and no GPU frequency result was recovered. No QNN runtime, models or personal recordings are included in the repository. This screen does not qualify either backend for Studio.

See [measurements](measurements.json) for sample digests, trial order and numerical comparisons. The [device reproduction guide](DEVICE.md) covers the CPU experiment. The launcher was hardened after measurement and rebuilt on the host. The package installer and the production 2.4.6 inference proof are unchanged. The patch applies only inside the isolated benchmark build. A new production verification would need a fresh qualification with independent music and sustained trials.

## Full songs in the separate SCNet apps

[Melody Lab results](melody-lab.json) compare the earlier SCNet Lab with the [Melody Lab app](../../play/SCNET-QA.md) on the same two full tracks. These two apps use SCNet. The Studio passages above use Deux. The phone ran one fresh in-app trial per version and track, with the earlier trials in a different session. Elapsed times below cover native analysis. The full scripted checks also include import, Quick Mix, rendering, cache verification and selection.

| Track | Earlier → new analysis | Earlier → new sampled peak PSS, MiB | New cache | New four-take selection | Script total |
|---|---:|---:|---:|---:|---:|
| A, 208.051 s | 66.232 → 81.906 s | 2163 → 2127 | 40 ms | 1.372 s | 112.070 s |
| B, 303.680 s | 105.272 → 121.547 s | 2173 → 2083 | 57 ms | 1.911 s | 166.934 s |

Peak PSS sums the app and renderer at each sample. Android thermal status rose from 0 to 2 on A and from 0 to 1 on B. Fresh analysis regressed on both installed trials. The current evidence cannot separate thermal variation and feature cost. Both cache hits recomputed zero windows. Both songs regenerated the chosen take exactly, kept all protected edges within 10 ms of their targets and preserved the other channel families. Those timings use the planner targets and exclude physical vehicle latency.

The isolated native runner compared the earlier detector, melody detection before optimization, and the optimized C++20 transform with shared spectrum storage. Track A took 63.768, 74.487 and 67.356 seconds respectively. B took 113.955, 117.389 and 107.478 seconds. Relative to the earlier detector, peak process RSS fell by about 14 MiB on both tracks. The demo slowed from 17.490 to 26.884 seconds by the end of the series. The cross-library repeat key includes the binary digest, so different builds have different keys. The original onset streams were compared separately and matched on both full tracks. Trial order and thermal samples are included in the JSON. Repeat with cooled, counterbalanced trials before making a performance claim.

In the private full SCNet accelerator screen, the strict GPU session failed during initialization and the strict HTP session failed during finalization. The hybrid trial stopped before inference. The installed APK uses neither backend. No full-song QNN timing was obtained.

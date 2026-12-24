package com.cyberbasslord.lightforge;

import java.io.*;
import java.nio.FloatBuffer;
import java.nio.file.*;
import java.util.Arrays;
import org.json.JSONObject;
import static com.cyberbasslord.lightforge.Studio.*;

/** Pair identical audio windows. Compare 13 s signals and 10 s core landmarks. */
public final class Compare {
    static final int FRAME = 882, WINDOW = SPAN / FRAME;

    static int[] peaks(double[] power, int frames) {
        double[] rise = new double[WINDOW];
        int[] out = new int[12];
        for (int j = HALO / FRAME; j < (HALO + frames) / FRAME; j++)
            rise[j] = Math.max(0, Math.sqrt(power[j]) - Math.sqrt(power[j - 1]));
        for (int k = 0; k < out.length; k++) {
            int best = 0;
            for (int j = 0; j < rise.length; j++) if (rise[j] > rise[best]) best = j;
            if (rise[best] <= 0) return Arrays.copyOf(out, k);
            out[k] = best;
            for (int j = best - 5; j <= best + 5; j++) rise[j] = 0;
        }
        return out;
    }

    // Five-frame suppression makes the +/-1 frame neighborhoods disjoint.
    static int matches(int[] a, int[] b, int tolerance) {
        int matched = 0;
        for (int i : a) for (int j : b) if (Math.abs(i - j) <= tolerance) {
            matched++;
            break;
        }
        return matched;
    }

    static final class Head {
        double dot, original, other, err, max;
        int hits20, hits0, marks, otherMarks, windows;

        Head add(FloatBuffer a, FloatBuffer b, int frames) throws IOException {
            double[] x = new double[WINDOW], y = new double[WINDOW];
            for (int j = 0; j < SPAN; j++) {
                double s = a.get(), t = b.get();
                if (!Double.isFinite(s) || !Double.isFinite(t)) throw new IOException("Non-finite output");
                x[j / FRAME] += s * s;
                y[j / FRAME] += t * t;
                dot += s * t;
                original += s * s;
                other += t * t;
                err += (s - t) * (s - t);
                max = Math.max(max, Math.abs(s - t));
            }
            int[] pa = peaks(x, frames), pb = peaks(y, frames);
            marks += pa.length;
            otherMarks += pb.length;
            hits20 += matches(pa, pb, 1);
            hits0 += matches(pa, pb, 0);
            windows++;
            return this;
        }

        void append(Head h) {
            dot += h.dot;
            original += h.original;
            other += h.other;
            err += h.err;
            max = Math.max(max, h.max);
            marks += h.marks;
            otherMarks += h.otherMarks;
            hits20 += h.hits20;
            hits0 += h.hits0;
            windows += h.windows;
        }

        JSONObject report() throws Exception {
            JSONObject r = new JSONObject().put("windows", windows).put("cpuPeaks", marks)
                    .put("htpPeaks", otherMarks).put("exactPeaks", hits0).put("peaks20", hits20)
                    .put("maxAbs", max);
            if (original > 0 && other > 0)
                r.put("relativeL2", Math.sqrt(err / original)).put("cosine", dot / Math.sqrt(original * other));
            else r.put("silentHead", true);
            return r;
        }
    }

    static int[] selection(String[] args, int count) throws IOException {
        boolean prefix = args.length > 1 && "--prefix".equals(args[1]);
        require(!prefix || args.length == 3, "Expected one prefix length");
        int size = prefix ? Integer.parseInt(args[2]) : args.length == 1 ? count : args.length - 1;
        require(size > 0 && size <= count, "Invalid comparison length");
        int[] indices = new int[size];
        for (int k = 0; k < indices.length; k++) {
            int i = prefix || args.length == 1 ? k : Integer.parseInt(args[1 + k]);
            indices[k] = i;
            require(i >= 0 && i < count && (k == 0 || i > indices[k - 1]), "Bad index");
        }
        return indices;
    }

    public static void main(String[] args) throws Exception {
        String tag = args[0];
        boolean saved = args.length == 1 || "--prefix".equals(args[1]);
        File audio = saved ? canonical(tag) : load(tag);
        int frames = frames(audio.toPath()), count = passages(frames);
        Path htpDir = Paths.get("qnn/full-" + tag + "-htp"), cpuDir = Paths.get("qnn/full-" + tag + "-cpu");
        int[] indices = selection(args, count);
        for (int i : indices) {
            record(htpDir, i, 12);
            if (saved) record(cpuDir, i, 0);
        }
        Head[] totals = {new Head(), new Head()};
        long cpuTotal = 0, htpTotal = 0;
        try (NativeDeux runner = saved ? null : new NativeDeux(new File("deux"), config(), null)) {
            for (int i : indices) {
                JSONObject rec = record(htpDir, i, 12);
                Path target = saved ? cpuDir.resolve(i + ".pcm")
                        : Files.createTempFile(Paths.get("qnn"), "spot-", ".pcm");
                try {
                    JSONObject control = saved ? record(cpuDir, i, 0) : predict(runner, audio, i, target);
                    long cpuMs = control.getLong("ms"), htpMs = rec.getLong("ms");
                    JSONObject out = new JSONObject().put("index", i).put("cpuMs", cpuMs)
                            .put("htpMs", htpMs).put("cpuSetupMs", control.getLong("cpuSetupMs"))
                            .put("htpReuse", rec.getInt("reused")).put("htpLoaded", rec.getInt("loaded"));
                    FloatBuffer cpu = read(target), htp = read(htpDir.resolve(i + ".pcm"));
                    for (int h = 0; h < 2; h++) {
                        Head head = new Head().add(cpu, htp, Math.min(CORE, frames - i * HOP));
                        out.put("head" + h, head.report());
                        totals[h].append(head);
                    }
                    cpuTotal += cpuMs;
                    htpTotal += htpMs;
                    System.out.println("spot " + out);
                    System.out.flush();
                } finally {
                    if (!saved) Files.deleteIfExists(target);
                }
            }
        } finally {
            release();
        }
        System.out.println("check-result " + new JSONObject().put("tag", tag)
                .put("allCheckpoints", saved && indices.length == count).put("trackPassages", count)
                .put("thisProcessCalls", saved ? 0 : CALLS * indices.length)
                .put("count", indices.length).put("cpuPassageMs", cpuTotal).put("htpPassageMs", htpTotal)
                .put("head0", totals[0].report()).put("head1", totals[1].report())
                .put("processPeakKiB", rss("VmHWM")));
    }
}

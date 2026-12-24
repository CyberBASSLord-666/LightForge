package com.cyberbasslord.lightforge;

import ai.onnxruntime.OrtEnvironment;
import ai.onnxruntime.OrtSession;
import java.io.*;
import java.nio.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.security.MessageDigest;
import java.util.*;
import org.json.JSONObject;

/** Isolated CLI for one immutable track, one provider policy and one lifetime of 27 sessions. */
public final class Studio {
    static final int SPAN = 573300, CORE = 441000, HOP = 220500, HALO = 66150;
    static final int CALLS = 1727;
    static final Map<String, OrtSession> sessions = new LinkedHashMap<>();
    static final int[] completed = new int[2];
    static final long[] elapsedNs = new long[2];
    static int depth, assigned, reuse, cpuOps, qnnOps, qnnMatmul, contextOps, reloaded;
    static long qinit, cpuInit;
    static String sourceId = "", buildId = "";

    static long now() { return System.nanoTime() / 1000000; }
    static void require(boolean ok, String message) throws IOException {
        if (!ok) throw new IOException(message);
    }

    static String digest(Path file, String domain) throws Exception {
        MessageDigest hash = MessageDigest.getInstance("SHA-256");
        hash.update(domain.getBytes(StandardCharsets.UTF_8));
        byte[] buf = new byte[262144];
        try (InputStream in = Files.newInputStream(file)) {
            for (int n; (n = in.read(buf)) > 0;) hash.update(buf, 0, n);
        }
        StringBuilder hex = new StringBuilder();
        for (byte b : hash.digest()) {
            hex.append(Character.forDigit((b >> 4) & 15, 16));
            hex.append(Character.forDigit(b & 15, 16));
        }
        return hex.toString();
    }

    static Path stamp(Path f) { return f.resolveSibling(f.getFileName() + ".sha"); }

    // Contexts depend on this pinned runtime, model and schedule. Audio checkpoints
    // also depend on the track, provider and passage. Keep all identifiers local.
    static String sealValue(Path f) throws Exception {
        String track = f.getParent().equals(Paths.get("qnn/cache")) ? "" : sourceId;
        String name = f.toString().endsWith(".f32") ? f.getFileName().toString() : f.toString();
        return digest(f, buildId + "/" + track + "/" + name + "\n");
    }

    static boolean verified(Path f) throws Exception {
        return Files.isRegularFile(f, LinkOption.NOFOLLOW_LINKS)
                && Files.isRegularFile(stamp(f), LinkOption.NOFOLLOW_LINKS)
                && Files.size(stamp(f)) == 64
                && sealValue(f).equals(new String(Files.readAllBytes(stamp(f)), StandardCharsets.US_ASCII));
    }

    static void seal(Path f) throws Exception {
        require(Files.isRegularFile(f, LinkOption.NOFOLLOW_LINKS) && Files.size(f) > 0, "Bad output");
        Path temp = Files.createTempFile(f.getParent(), "check", ".tmp");
        try {
            Files.write(temp, sealValue(f).getBytes(StandardCharsets.US_ASCII));
            Files.move(temp, stamp(f), StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
        } finally {
            Files.deleteIfExists(temp);
        }
    }

    static int frames(Path wave) throws Exception {
        require(Files.isRegularFile(wave, LinkOption.NOFOLLOW_LINKS), "Expected a regular WAVE file");
        long size = Files.size(wave);
        require(size >= 48 && size <= 44L + 4L * 44100 * 14401 && (size - 44) % 4 == 0,
                "Invalid canonical length");
        byte[] h = new byte[44];
        try (DataInputStream in = new DataInputStream(Files.newInputStream(wave))) { in.readFully(h); }
        ByteBuffer b = ByteBuffer.wrap(h).order(ByteOrder.LITTLE_ENDIAN);
        require(b.getInt() == 0x46464952 && Integer.toUnsignedLong(b.getInt()) == size - 8
                && b.getInt() == 0x45564157 && b.getInt() == 0x20746d66 && b.getInt() == 16
                && b.getShort() == 1 && b.getShort() == 2 && b.getInt() == 44100
                && b.getInt() == 176400 && b.getShort() == 4 && b.getShort() == 16
                && b.getInt() == 0x61746164 && Integer.toUnsignedLong(b.getInt()) == size - 44,
                "Need canonical PCM16 stereo at 44100 Hz with a 44-byte header");
        return (int)((size - 44) / 4);
    }

    static File canonical(String tag) throws Exception {
        require("demo".equals(tag) || "track".equals(tag), "Unknown fixture");
        File audio = new File(tag + ".wav");
        frames(audio.toPath());
        sourceId = digest(audio.toPath(), "");
        if ("demo".equals(tag)) {
            require(sourceId.equals("33f07d502ba19832b62b97d8fb4a11354e81310264bd885d7a06438228773650"),
                    "Unknown demo");
        } else {
            Path pin = Paths.get("qnn/track.pin");
            require(Files.isRegularFile(pin, LinkOption.NOFOLLOW_LINKS) && Files.size(pin) == 64
                    && sourceId.equals(new String(Files.readAllBytes(pin), StandardCharsets.US_ASCII)),
                    "Track differs from staged input");
        }
        Path spec = Paths.get("deux/manifest.json");
        require(Files.isRegularFile(spec, LinkOption.NOFOLLOW_LINKS) && Files.size(spec) <= 262144
                && digest(spec, "").equals("3707d1e8c3e640caf02a1cdf8e616bd801f4687caca782ac0541f62d1e1312a7"),
                "Unexpected model manifest");
        buildId = digest(Paths.get("qnn/full.sum"), "");
        return audio;
    }

    static File load(String tag) throws Exception {
        File audio = canonical(tag);
        for (String name : new String[]{"libonnxruntime.so", "libonnxruntime4j_jni.so", "epassign.so"})
            System.load(new File("qnn", name).getCanonicalPath());
        require("1.25.1".equals(OrtEnvironment.getEnvironment().getVersion()), "Runtime mismatch");
        return audio;
    }

    static native int[] assignment(OrtSession session);
    static boolean htp(String name) { return depth == 12 && name.endsWith("-time"); }
    static int frequency(int workers) { return workers; }

    static void ready(String name, Path context, long ms, OrtSession session, boolean htp, boolean warm)
            throws Exception {
        int[] ep = assignment(session);
        require(ep != null && ep.length == 6 && ep[0] + ep[1] > 0, "Missing assignment for " + name);
        if (htp) {
            require(ep[1] > 0, "No HTP nodes assigned on " + name);
            if (warm) reloaded++;
            else seal(context);
            qinit += ms;
            assigned++;
            System.out.println("context " + name + " ms=" + ms + " warm=" + warm + " cpuOps=" + ep[0]
                    + " qnnOps=" + ep[1] + " matrix=" + ep[3] + " contextOps=" + ep[5]);
        } else {
            require(ep[0] > 0 && ep[1] == 0, "Unexpected offload on " + name);
            cpuInit += ms;
        }
        cpuOps += ep[0];
        qnnOps += ep[1];
        qnnMatmul += ep[3];
        contextOps += ep[5];
    }

    static void graph(boolean temporal, int workers, int layer, long ns) throws IOException {
        int family = temporal ? 0 : 1;
        require(workers == 6 && layer == completed[family] && ns > 0, "Inconsistent layer schedule");
        completed[family]++;
        elapsedNs[family] += ns;
    }

    static NativeExecutionPolicy.Config config() throws IOException {
        int cores = Runtime.getRuntime().availableProcessors();
        NativeExecutionPolicy.Key key = new NativeExecutionPolicy.Key("probe", "ort", "android", "arm64", cores);
        for (NativeExecutionPolicy.Config c : NativeExecutionPolicy.temporalCandidates(key, Long.MAX_VALUE))
            if (c.temporalWorkers == 6) return c;
        throw new IOException("Six-worker trial unavailable");
    }

    static int rss(String key) throws IOException {
        for (String line : Files.readAllLines(Paths.get("/proc/self/status")))
            if (line.startsWith(key + ":")) return Integer.parseInt(line.split("\\s+")[1]);
        throw new IOException("Unavailable " + key);
    }

    static long metric(String record, String key) {
        for (String field : record.split(" "))
            if (field.startsWith(key + "=")) return Long.parseLong(field.substring(key.length() + 1));
        return -1;
    }

    static JSONObject predict(NativeDeux runner, File audio, int index, Path file) throws Exception {
        boolean cold = sessions.isEmpty();
        Arrays.fill(elapsedNs, 0);
        Arrays.fill(completed, 0);
        qinit = cpuInit = 0;
        reuse = 0;
        long wall = now(), cpu = android.os.Process.getElapsedCpuTime();
        NativeInferenceProfile p = new NativeInferenceProfile();
        p.captureStartMemory();
        runner.predict(audio, (long)index * HOP - HALO, file.toFile(), null, () -> false, null, p);
        long elapsed = now() - wall, cpuMs = android.os.Process.getElapsedCpuTime() - cpu;
        String summary = p.finish("completed").records()[0];
        require(metric(summary, "graphRecords") == 27 && metric(summary, "inferenceCount") == CALLS,
                "Incomplete passage");
        require(metric(summary, "sessionInitCount") == 27 - reuse && reuse == (cold ? 0 : 27)
                && sessions.size() == 27, "Session count mismatch");
        require(completed[0] == 12 && completed[1] == 12 && assigned == depth, "Missing layer");
        return new JSONObject().put("index", index).put("ms", elapsed).put("cpuMs", cpuMs)
                .put("peakKiB", rss("VmHWM")).put("rssKiB", rss("VmRSS"))
                .put("timeMs", elapsedNs[0] / 1000000).put("freqMs", elapsedNs[1] / 1000000)
                .put("qnnSetupMs", qinit).put("cpuSetupMs", cpuInit).put("calls", CALLS)
                .put("assigned", assigned).put("htpMs", depth == 0 ? 0 : elapsedNs[0] / 1000000)
                .put("reused", reuse).put("qnnOps", qnnOps).put("cpuOps", cpuOps)
                .put("matrix", qnnMatmul).put("contextOps", contextOps).put("loaded", reloaded);
    }

    static void release() throws Exception {
        Exception error = null;
        for (OrtSession session : sessions.values()) {
            try { session.close(); }
            catch (Exception e) {
                if (error == null) error = e;
                else error.addSuppressed(e);
            }
        }
        sessions.clear();
        if (error != null) throw error;
    }

    static FloatBuffer read(Path file) throws IOException {
        require(Files.isRegularFile(file, LinkOption.NOFOLLOW_LINKS) && Files.size(file) == 2L * SPAN * 4,
                "Invalid output length");
        return ByteBuffer.wrap(Files.readAllBytes(file)).order(ByteOrder.LITTLE_ENDIAN).asFloatBuffer();
    }

    static int passages(int frames) { return 1 + Math.max(0, (frames - CORE + HOP - 1) / HOP); }

    // Mirror separator-deux.js with two planar Float32 channels and double weights.
    // Retain only the unconsumed tail. Never emit source samples through the CLI.
    static final class Mix {
        final float[][] tail = new float[2][HOP];
        final double[] power = new double[2], weights = new double[HOP];
        int emitted;

        Mix() {
            for (int i = 0; i < HOP; i++) weights[i] = .5 - .5 * Math.cos(Math.PI * (i + .5) / HOP);
        }

        void process(Path file, int index, int frames) throws IOException {
            process(file, index, frames, null);
        }

        void process(Path file, int index, int frames, ByteBuffer[] sink) throws IOException {
            int start = index * HOP;
            boolean last = start + CORE >= frames;
            int count = last ? frames - start : HOP;
            require(start == emitted && count > 0 && count <= CORE, "Invalid source clock");
            FloatBuffer x = read(file);
            for (int h = 0; h < 2; h++) {
                int base = h * SPAN + HALO;
                for (int j = 0; j < SPAN; j++)
                    if (!Float.isFinite(x.get(h * SPAN + j))) throw new IOException("Nonfinite sample");
                for (int j = 0; j < count; j++) {
                    float sample = x.get(base + j);
                    if (index > 0 && j < HOP)
                        sample = (float)(tail[h][j] * (1 - weights[j]) + sample * weights[j]);
                    if (!Float.isFinite(sample)) throw new IOException("Invalid stitched sample");
                    power[h] += (double)sample * sample;
                    if (sink != null) sink[h].putFloat(sample);
                }
                if (!last) for (int j = 0; j < HOP; j++) tail[h][j] = x.get(base + HOP + j);
            }
            emitted += count;
        }
    }

    static JSONObject record(Path dir, int index, int layers) throws Exception {
        Path file = dir.resolve(index + ".pcm"), meta = dir.resolve(index + ".json");
        require(verified(file) && verified(meta) && Files.size(meta) <= 16384, "Missing passage " + index);
        JSONObject r = new JSONObject(new String(Files.readAllBytes(meta), StandardCharsets.UTF_8));
        require(r.getInt("index") == index && r.getInt("calls") == CALLS && r.getInt("assigned") == layers
                && (layers == 0) == (r.getInt("qnnOps") == 0), "Wrong source");
        return r;
    }

    static void full(String tag, String backend) throws Exception {
        depth = "htp".equals(backend) ? 12 : 0;
        require(depth == 12 || "cpu".equals(backend), "Invalid backend");
        File audio = load(tag);
        int frames = frames(audio.toPath()), total = passages(frames);
        Path dir = Paths.get("qnn/full-" + tag + "-" + backend);
        Files.createDirectories(dir);
        require(!Files.isSymbolicLink(dir), "Invalid checkpoint directory");
        System.out.println("verified track=" + tag + " samples=" + frames + " passages=" + total
                + " backend=" + backend);
        long started = now();
        int restored = 0;
        long wall = 0, cpu = 0, time = 0, freq = 0, setup = 0, peak = 0, hybrid = 0;
        Mix mix = new Mix();
        try (NativeDeux runner = new NativeDeux(new File("deux"), config(), null)) {
            for (int i = 0; i < total; i++) {
                Path output = dir.resolve(i + ".pcm"), meta = dir.resolve(i + ".json");
                JSONObject r;
                if (verified(output) && verified(meta)) {
                    r = record(dir, i, depth);
                    mix.process(output, i, frames);
                    restored++;
                } else {
                    Files.deleteIfExists(meta);
                    Files.deleteIfExists(stamp(meta));
                    Files.deleteIfExists(stamp(output));
                    Files.deleteIfExists(output);
                    r = predict(runner, audio, i, output);
                    mix.process(output, i, frames);
                    seal(output);
                    Files.write(meta, r.toString().getBytes(StandardCharsets.UTF_8), StandardOpenOption.CREATE_NEW);
                    seal(meta);
                    System.out.println("pass " + r);
                    System.out.flush();
                }
                wall += r.getLong("ms");
                cpu += r.getLong("cpuMs");
                time += r.getLong("timeMs");
                freq += r.getLong("freqMs");
                setup += r.getLong("qnnSetupMs");
                peak = Math.max(peak, r.getLong("peakKiB"));
                hybrid += r.getLong("htpMs");
            }
        } finally {
            release();
        }
        require(mix.emitted == frames && mix.power[0] > 0 && mix.power[1] > 0, "Invalid full-song output");
        JSONObject done = new JSONObject().put("tag", tag).put("backend", backend).put("frames", frames)
                .put("passages", total).put("restored", restored).put("fresh", total - restored)
                .put("calls", CALLS * total).put("htpRequestedCalls", 60 * depth * total)
                .put("thisProcessCalls", CALLS * (total - restored))
                .put("thisProcessHtpRequestedCalls", 60 * depth * (total - restored))
                .put("passageMs", wall).put("cpuMs", cpu).put("timeMs", time).put("freqMs", freq)
                .put("htpMs", hybrid).put("qnnSetupMs", setup).put("peakKiB", peak)
                .put("thisProcessMs", now() - started).put("emittedPerStream", mix.emitted)
                .put("streams", 2).put("finiteAndNonSilent", true);
        System.out.println("full-result " + done);
    }

    public static void main(String[] args) {
        try {
            require(args.length == 2, "Expected fixture and backend");
            full(args[0], args[1]);
        } catch (Exception | LinkageError | OutOfMemoryError e) {
            e.printStackTrace();
            System.exit(1);
        }
    }
}

final class AppDiagnostics {
    static void log(android.content.Context c, String level, String tag, String message) {}
    static void flush(int millis) {}
}

package com.cyberbasslord.lightforge;

import ai.onnxruntime.OrtEnvironment;
import ai.onnxruntime.OrtSession;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.security.MessageDigest;
import java.util.*;
import java.util.zip.ZipEntry;
import java.util.zip.ZipFile;
import org.json.JSONObject;

/** Shell-only benchmark for the published 2.4.6 package and its built-in demo. */
public final class Studio {
    private static final String APK = "38053965e03c1ef1afd73de718acf46007cae396ed38cb70ab234ab90a07c646";
    private static final String ORT = "b87030d6d0876af371e00a99368f01a05ceb8ed36f88859e30ee8c3649811acd";
    private static final String JNI = "cd11ea73f2e9b1d799b936d1dfc8a13719832a8244cd1b12d6f58bda1f2d1ddf";
    private static final String DEMO = "33f07d502ba19832b62b97d8fb4a11354e81310264bd885d7a06438228773650";
    private static final String SPEC = "3707d1e8c3e640caf02a1cdf8e616bd801f4687caca782ac0541f62d1e1312a7";
    private static final String MODELS = "assets/analysis/models/deux/";
    private static final String RESULT = "studio-result";
    static String mode = "base";

    static int intra(int threads) {
        // The final digit in wTfF chooses the frequency pool, never head or front threads.
        if (threads == 1 || mode.startsWith("w") && !mode.contains("spin")) return threads;
        return mode.endsWith("6") ? 6 : mode.endsWith("8") ? 8 : threads;
    }

    static String spin() { return mode.contains("spin") ? "1" : "0"; }
    static int frequency(int temporal) {
        return mode.length() == 4 && mode.charAt(2) == 'f' ? mode.charAt(3) - '0' : temporal;
    }

    // The CLI runs one fixed model, device, provider and schedule per process.
    // Only the owner thread opens sessions, after prior workers have joined.
    static boolean resident, noArena;
    private static final Map<String, OrtSession> sessions = new LinkedHashMap<>();
    private static final Set<String> hits = new HashSet<>();
    static OrtSession reuse(String graph) throws IOException {
        OrtSession session = sessions.get(graph);
        if (session != null && !hits.add(graph)) throw new IOException("Repeated graph in one passage");
        return session;
    }
    static void retain(String graph, OrtSession session) throws IOException {
        if (resident && sessions.putIfAbsent(graph,session) != null) throw new IOException("Duplicate session");
    }
    static final class Lease implements AutoCloseable {
        final OrtSession session;
        Lease(OrtSession session) { this.session = session; }
        @Override public void close() throws Exception { if (!resident) session.close(); }
    }

    private static void sequence(String allocation) throws Exception {
        require(Arm.NAME.equals("tuned") && (allocation.equals("arena") || allocation.equals("direct")),
                "Unknown resident configuration");
        mode = "w6";
        resident = true;
        noArena = allocation.equals("direct");
        load();
        long begin = now();
        try {
            for (int slot : new int[]{1,3,1}) run(slot);
        } finally {
            Exception failure = null;
            for (OrtSession session : sessions.values()) {
                try { session.close(); }
                catch (Exception e) {
                    if (failure == null) failure = e;
                    else failure.addSuppressed(e);
                }
            }
            sessions.clear();
            if (failure != null) throw failure;
        }
        System.out.println("studio-sequence " + new JSONObject().put("allocator",allocation)
                .put("passages",3).put("includingTeardownMs",now()-begin));
    }

    // Accumulate the two sequential graph families
    // on the owner thread, including pipeline drain but excluding session setup.
    private static final long[] elapsedNs = new long[2];
    private static final int[] completed = new int[2];
    static void graph(boolean temporal, int workers, int layer, long ns) throws IOException {
        if (!mode.startsWith("w")) return;
        int family = temporal ? 0 : 1;
        int requested = mode.charAt(1) - '0';
        require(workers == (temporal ? requested : frequency(requested)), "Unexpected worker count");
        require(layer == completed[family] && ns > 0, "Incomplete or repeated layer");
        completed[family]++;
        elapsedNs[family] += ns;
    }

    private static long now() { return System.nanoTime() / 1000000; }

    private static void require(boolean ok, String label) throws IOException {
        if (!ok) throw new IOException(label);
    }

    private static String digest(Path file) throws Exception {
        MessageDigest hash = MessageDigest.getInstance("SHA-256");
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

    private static void verify(Path file, long bytes, String sha) throws Exception {
        require(Files.isRegularFile(file, LinkOption.NOFOLLOW_LINKS) && Files.size(file) == bytes
                && digest(file).equals(sha), "Failed verification of " + file.getFileName());
    }

    private static void extract(ZipFile z, String entry, String name, long bytes, String sha) throws Exception {
        ZipEntry item = z.getEntry(entry);
        require(item != null && item.getSize() == bytes, "Missing or changed " + name);
        Path path = Paths.get(name);
        if (!Files.exists(path, LinkOption.NOFOLLOW_LINKS)) {
            Path temp = Files.createTempFile(Paths.get("."), "extract-", ".partial");
            try {
                try (InputStream in = z.getInputStream(item)) {
                    Files.copy(in, temp, StandardCopyOption.REPLACE_EXISTING);
                }
                verify(temp, bytes, sha);
                Files.move(temp, path);
            } finally {
                Files.deleteIfExists(temp);
            }
        } else {
            verify(path, bytes, sha);
        }
    }

    private static void stage(String apk) throws Exception {
        long start = now();
        verify(Paths.get(apk), 1204302368L, APK);
        Files.createDirectories(Paths.get("deux"));
        require(!Files.isSymbolicLink(Paths.get("deux")), "Unexpected model directory");
        try (ZipFile z = new ZipFile(apk)) {
            extract(z, "lib/arm64-v8a/libonnxruntime.so", "libonnxruntime.so", 27072384, ORT);
            extract(z, "lib/arm64-v8a/libonnxruntime4j_jni.so", "libonnxruntime4j_jni.so", 111648, JNI);
            extract(z, "assets/demo/glass-castle.wav", "demo.wav", 11289644, DEMO);
            long size = manifestSize(z);
            extract(z, MODELS + "manifest.json", "deux/manifest.json", size, SPEC);
            JSONObject files = new JSONObject(new String(Files.readAllBytes(Paths.get("deux/manifest.json")),
                    StandardCharsets.UTF_8)).getJSONObject("files");
            require(files.length() == 27, "Graph count");
            long total = 0;
            for (Iterator<String> it = files.keys(); it.hasNext();) {
                String name = it.next();
                require(name.matches("(front|head-[01]|block-(0[0-9]|1[01])-(time|frequency))\\.onnx"), "Graph name");
                JSONObject item = files.getJSONObject(name);
                long bytes = item.getLong("bytes");
                extract(z, MODELS + name, "deux/" + name, bytes, item.getString("sha256"));
                total += bytes;
            }
            require(total == 921547393L, "Graph byte count");
            System.out.println(new JSONObject().put("verifiedGraphs", 27).put("bytes", total)
                    .put("stageMs", now() - start));
        }
    }

    private static long manifestSize(ZipFile z) throws IOException {
        ZipEntry spec = z.getEntry(MODELS + "manifest.json");
        require(spec != null && spec.getSize() > 0 && spec.getSize() <= 262144, "Invalid manifest");
        return spec.getSize();
    }

    private static void load() throws Exception {
        verify(Paths.get("demo.wav"), 11289644, DEMO);
        Path spec = Paths.get("deux/manifest.json");
        require(Files.size(spec) <= 262144 && digest(spec).equals(SPEC), "Changed manifest");
        verify(Paths.get("libonnxruntime.so"), 27072384, ORT);
        verify(Paths.get("libonnxruntime4j_jni.so"), 111648, JNI);
        System.load(new File("libonnxruntime.so").getCanonicalPath());
        System.load(new File("libonnxruntime4j_jni.so").getCanonicalPath());
    }

    private static int rss(String key) throws IOException {
        for (String line : Files.readAllLines(Paths.get("/proc/self/status"))) {
            if (line.startsWith(key + ":")) return Integer.parseInt(line.split("\\s+")[1]);
        }
        throw new IOException("Unavailable " + key);
    }

    private static long started;
    private static int last = -1;
    private static void tick(double progress, String message) {
        int i = (int) Math.floor(progress * 15 + 1e-7);
        if (i <= last) return;
        last = i;
        try {
            System.out.println("stageMsRssPeak " + i + "," + (now() - started) + "," + rss("VmRSS") + "," + rss("VmHWM"));
        } catch (IOException unavailable) {
            System.out.println("stageMsRssPeak " + i + "," + (now() - started) + ",NA,NA");
        }
    }

    private static NativeExecutionPolicy.Config config(int cores) throws IOException {
        if (!mode.startsWith("w")) return null;
        int workers = mode.charAt(1) - '0';
        NativeExecutionPolicy.Key key = new NativeExecutionPolicy.Key("probe", "ort", "android", "arm64", cores);
        // An explicit experiment, independent from the app's adaptive scheduler.
        for (NativeExecutionPolicy.Config c : NativeExecutionPolicy.temporalCandidates(key, Long.MAX_VALUE))
            if (c.temporalWorkers == workers) return c;
        throw new IOException("Unsupported worker count");
    }

    private static void run(int window) throws Exception {
        require(mode.matches("base|spin[468]|cpu[468]|w[48](spin[468]?)?|noKleidi|w6|w[468]f[468]"), "Invalid mode");
        if (mode.equals("w6") || mode.matches("w[468]f[468]")) {
            require(Arm.NAME.equals("tuned"), "Split schedules require the tuned arm");
            int n = Runtime.getRuntime().availableProcessors();
            require(frequency(mode.charAt(1)-'0') <= n, "Frequency pool exceeds available cores");
        }
        require(window >= 0 && window <= 5, "Invalid demo slot");
        Path baseline = Paths.get("base-" + window + ".sha");
        boolean reference = Arm.NAME.equals("base") && mode.equals("base");
        boolean pinned = resident && (window == 1 || window == 3);
        if (!reference && !pinned) require(Files.isRegularFile(baseline), "Run base base for this slot first");
        if (!resident) load();
        boolean replay = !sessions.isEmpty();
        Arrays.fill(elapsedNs,0);
        Arrays.fill(completed,0);
        hits.clear();
        last = -1;
        File output = new File("stage.pcm");
        require(!output.exists(), "Stale output. Use a clean staging directory");
        NativeExecutionPolicy.Config choice = config(Runtime.getRuntime().availableProcessors());
        long startSample = 441000L * window - 66150L;
        long cpu = android.os.Process.getElapsedCpuTime();
        started = now();
        NativeInferenceProfile profile = new NativeInferenceProfile();
        profile.captureStartMemory();
        try {
            try (NativeDeux runner = new NativeDeux(new File("deux"), choice, null)) {
                runner.predict(new File("demo.wav"), startSample, output, Studio::tick, () -> false, null, profile);
            }
            long elapsed = now() - started;
            cpu = android.os.Process.getElapsedCpuTime() - cpu;
            int peak = rss("VmHWM");
            String[] summary = profile.finish("completed").records();
            require(output.length() == 2L * 573300 * 4, "Partial result");
            String sha = digest(output.toPath());
            JSONObject report = new JSONObject().put("arm", Arm.NAME).put("mode", mode).put("window", window)
                    .put("startSample", startSample).put("elapsedMs", elapsed).put("cpuMs", cpu)
                    .put("peakKiB", peak).put("pcmSha256", sha);
            for (String field : summary[0].split(" ")) {
                String[] kv = field.split("=");
                if (kv.length == 2 && kv[0].matches("preflightWallMs|bufferInitWallMs|modelInitWallMs|inferenceWallMs|inferenceCount|sessionInitCount|postprocessWallMs|cacheModelHits|directBufferBytes|graphRecords|(?:temporal|frequency)(?:Four|Six|Eight)WorkerSessionCount"))
                    report.put(kv[0], kv[1]);
            }
            require(report.getInt("graphRecords") == 27 && report.getInt("sessionInitCount") == (replay ? 0 : 27)
                    && (replay || report.getInt("cacheModelHits") == 27)
                    && (!resident || sessions.size() == 27 && hits.size() == (replay ? 27 : 0)), "Incomplete graph coverage");
            require(report.getInt("inferenceCount") == (choice == null ? 335 : 1727), "Unexpected inference count");
            if (choice != null && Arm.NAME.equals("tuned")) {
                for (int f = 0; f < 2; f++) {
                    String family = f == 0 ? "temporal" : "frequency";
                    int workers = f == 0 ? choice.temporalWorkers : frequency(choice.temporalWorkers);
                    String word = workers == 4 ? "Four" : workers == 6 ? "Six" : "Eight";
                    require(completed[f] == 12 && report.getInt(family + word + "WorkerSessionCount") == (replay ? 0 : 12),
                            "Missing " + family + " worker coverage");
                    report.put(family + "Workers", workers).put(family + "Ms", elapsedNs[f] / 1000000);
                }
            }
            if (resident) report.put("reusedSessions",hits.size()).put("allocator",noArena?"direct":"arena");
            boolean established = !pinned && !Files.exists(baseline);
            if (established) {
                require(reference, "Missing baseline");
                Files.write(baseline, sha.getBytes(StandardCharsets.UTF_8), StandardOpenOption.CREATE_NEW);
            }
            boolean exact = pinned || sha.equals(new String(Files.readAllBytes(baseline), StandardCharsets.UTF_8));
            if (window == 1) require("c02afccf41230f3e49756765c5c483a479826fcc080ed8f21dfac2d2b20256a3".equals(sha), "Window 1 changed from pinned control");
            if (window == 3) require("bc43be80c70ba46baaf29f72d63d65e5342b199dc55f42cb992caabac3028e26".equals(sha), "Window 3 changed from pinned control");
            Path profileFile = Files.createTempFile(Paths.get("."), "profile-" + Arm.NAME + "-" + mode + "-" + window + "-", ".txt");
            Files.write(profileFile, Arrays.asList(summary));
            report.put("profile", profileFile.getFileName().toString()).put("establishedReference", established);
            if (!established) report.put("matchesBase", exact);
            System.out.println(RESULT + " " + report);
            require(exact, "Output differs from reference");
        } finally {
            Files.deleteIfExists(output.toPath());
        }
    }

    public static void main(String[] args) {
        try {
            if (args.length == 2 && args[0].equals("resident")) {
                sequence(args[1]);
            } else if (args.length == 2 && args[0].equals("stage")) {
                stage(args[1]);
            } else if (args.length == 1 && args[0].equals("smoke")) {
                load();
                try (NativeDeux runner = new NativeDeux(new File("deux"))) {
                    require("1.25.1".equals(OrtEnvironment.getEnvironment().getVersion()), "Unexpected ORT version");
                    System.out.println("Runtime and Studio manifest verified");
                }
            } else if (args.length == 3 && args[0].equals("run")) {
                mode = args[1];
                run(Integer.parseInt(args[2]));
            } else throw new IOException("Expected stage, smoke or run");
        } catch (Exception | LinkageError | OutOfMemoryError failure) {
            System.err.println("Studio benchmark failed: " + failure.getClass().getSimpleName() + " " + failure.getMessage());
            System.exit(1);
        }
    }
}

// NativeDeux uses no Context on this explicit file-backed benchmark path.
final class AppDiagnostics {
    static void log(android.content.Context c, String level, String tag, String message) {}
    static void flush(int millis) {}
}

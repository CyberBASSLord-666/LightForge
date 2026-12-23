package com.cyberbasslord.lightforge;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.os.SystemClock;
import java.io.DataInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.UUID;
import org.json.JSONObject;

/**
 * Private, same-process Advanced QA service. Only one job can own ORT until its
 * worker returns, even during cancellation, service timeout or renderer loss.
 * No partial state is persisted. An interrupted job requires a fresh explicit run.
 */
public final class ScnetService extends Service {
    static final String PACKAGE = "com.cyberbasslord.lightforge.scnetphrase";
    private static final String PROVIDER = "scnet-982289314941-ort1251-w485100-s363825-v1-treble-v2-melody-v1";
    private static final String CHANNEL = "advanced-qa";
    private static final int NOTICE = 5813;
    private static final long MAX_MS = 60L * 60 * 1000;
    private static final String CANCEL = "cancel";
    static final String ERROR = "{\"status\":\"error\",\"message\":\"Advanced analysis interrupted or unavailable. Restart Advanced or use Quick Mix.\"}";
    private static final Handler MAIN = new Handler(Looper.getMainLooper());
    private static volatile Job current;
    private static long sequence;
    private Job owned;
    private PowerManager.WakeLock wake;

    private static final class Job {
        final Object owner; // Opaque generation, never retain the Activity or WebView.
        final String key = UUID.randomUUID().toString();
        final long token;
        final ScnetInput input;
        final String expectedSHA256;
        final boolean fresh;
        volatile boolean cancelled, inNative;
        volatile int windows;
        boolean started;
        String result;

        Job(Object owner, ScnetInput input, String expectedSHA256, boolean fresh) {
            this.owner = owner;
            this.input = input;
            this.expectedSHA256 = expectedSHA256;
            this.fresh = fresh;
            token = ++sequence;
        }

        void check() throws IOException {
            if (cancelled || current != this) throw new IOException("Advanced job cancelled");
            input.check();
        }
    }

    static synchronized String start(Context app, Object owner, File projects, String projectId, String expectedSHA256, boolean fresh) {
        if (!PACKAGE.equals(app.getPackageName()) || current != null || sequence == Long.MAX_VALUE) return "";
        try {
            Job job = new Job(owner, new ScnetInput(projects, projectId), expectedSHA256, fresh);
            current = job;
            if (app.startForegroundService(new Intent(app, ScnetService.class).putExtra("key", job.key)) == null)
                throw new IllegalStateException("Advanced service unavailable");
            MAIN.postDelayed(() -> {
                synchronized (ScnetService.class) {
                    if (current == job && !job.started) current = null;
                }
            }, 30000);
            return job.key;
        } catch (IOException | RuntimeException unavailable) {
            current = null;
            return "";
        }
    }

    static synchronized String poll(Object owner, String key) {
        Job job = current;
        if (job == null || job.owner != owner || !job.key.equals(key)) return ERROR;
        if (job.result == null) return "";
        current = null;
        try {
            job.input.check();
            return job.cancelled ? ERROR : job.result;
        } catch (IOException | RuntimeException stale) { return ERROR; }
    }

    static synchronized int completedWindows(Object owner, String key) {
        Job job = current;
        return job != null && job.owner == owner && job.key.equals(key) ? job.windows : -1;
    }

    static synchronized void cancel(Object owner, String key) {
        Job job = current;
        if (job == null || job.owner != owner || !job.key.equals(key)) return;
        if (job.result != null) { current = null; return; }
        if (job.cancelled) return;
        job.cancelled = true;
        // Pre-entry cancellation is also observed through cancelled(token) in JNI.
        if (job.inNative) {
            try { NativeScnet.cancel(job.token); }
            catch (LinkageError ignored) { /* cooperative cancellation remains active */ }
        }
    }

    static synchronized void retire(Object owner) {
        if (current != null && current.owner == owner) cancel(owner, current.key);
    }

    static boolean cancelled(long token) {
        Job job = current;
        return job == null || token != job.token || job.cancelled;
    }

    static void onWindow(long token, int windows) {
        Job job = current;
        if (job != null && token == job.token && !job.cancelled) {
            if (windows != job.windows + 1 || windows > job.input.windows)
                throw new IllegalStateException("Unexpected Advanced window");
            job.windows = windows;
        }
    }

    @Override public IBinder onBind(Intent intent) { return null; }

    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        Job job = current;
        if (!PACKAGE.equals(getPackageName()) || intent == null || job == null
                || !job.key.equals(intent.getStringExtra("key"))) {
            if (owned == null) stopSelf(startId);
            return START_NOT_STICKY;
        }
        if (CANCEL.equals(intent.getAction())) {
            cancel(job.owner, job.key);
            return START_NOT_STICKY;
        }
        if (job.started) return START_NOT_STICKY;
        job.started = true;
        owned = job;
        try {
            NotificationManager manager = getSystemService(NotificationManager.class);
            manager.createNotificationChannel(new NotificationChannel(CHANNEL, "Advanced analysis",
                NotificationManager.IMPORTANCE_LOW));
            Notification note = notification(job);
            if (Build.VERSION.SDK_INT >= 35) startForeground(NOTICE, note, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PROCESSING);
            else if (Build.VERSION.SDK_INT >= 29) startForeground(NOTICE, note, ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC);
            else startForeground(NOTICE, note);
            wake = getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "LightForge:Advanced");
            wake.acquire(MAX_MS + 10000);
            MAIN.postDelayed(deadline, MAX_MS);
            new Thread(() -> runJob(job), "LightForge-SCNet").start();
        } catch (RuntimeException | OutOfMemoryError failure) {
            finish(job, ERROR);
        }
        return START_NOT_STICKY;
    }

    private Notification notification(Job job) {
        Intent stop = new Intent(this, ScnetService.class).setAction(CANCEL).putExtra("key", job.key);
        PendingIntent cancel = PendingIntent.getService(this, (int)job.token, stop,
            PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_ONE_SHOT);
        return new Notification.Builder(this, CHANNEL).setSmallIcon(R.drawable.ic_analysis)
            .setContentTitle("Advanced analysis").setContentText("Separating instruments on this device")
            .setOngoing(true).setOnlyAlertOnce(true).setUsesChronometer(true)
            .setCategory(Notification.CATEGORY_PROGRESS).setVisibility(Notification.VISIBILITY_PRIVATE)
            .addAction(new Notification.Action.Builder(null, "Cancel", cancel).build()).build();
    }

    private void runJob(Job job) {
        String result = ERROR;
        try {
            result = analyze(job);
        } catch (Exception | LinkageError | OutOfMemoryError failure) {
            if (!job.cancelled) AppDiagnostics.log(this, "WARN", "advanced", failure.getClass().getSimpleName());
        } finally {
            final String terminal = result;
            MAIN.post(() -> finish(job, terminal));
        }
    }

    private String analyze(Job job) throws Exception {
        long start = SystemClock.elapsedRealtime();
        job.check();
        byte[] header = new byte[44];
        try (DataInputStream in = new DataInputStream(new FileInputStream(job.input.wav))) {
            in.readFully(header);
        }
        if (!ProjectStore.canonicalPcmHeader(header, job.input.wav.length(), 44100, 2)) return ERROR;
        String sha = AnalysisJobStore.hash(job.input.wav);
        if (job.expectedSHA256 != null && !sha.equals(job.expectedSHA256)) return ERROR;
        job.check();
        long install = getPackageManager().getPackageInfo(getPackageName(), 0).lastUpdateTime;
        ScnetEventCache cache = new ScnetEventCache(job.input, sha, PROVIDER, install);
        JSONObject cues = null;
        if (!job.fresh) {
            try {
                String saved = cache.read();
                if (saved != null) cues = validated(job.input, saved);
            } catch (IOException | org.json.JSONException | RuntimeException damaged) {
                AppDiagnostics.log(this, "WARN", "advanced", "Discarded unreadable SCNet events");
            }
        }
        job.check();
        boolean cached = cues != null;
        long inferenceMs = 0;
        if (!cached) {
            byte[] graph;
            try (InputStream in = getAssets().open("providers/scnet.int8.onnx")) {
                graph = ScnetInput.verifiedModel(in);
            }
            job.check();
            NativeScnet.load();
            String value;
            long inference = SystemClock.elapsedRealtime();
            job.inNative = true;
            try {
                job.check();
                value = NativeScnet.analyze(job.input.wav.getPath(), graph, job.token);
            } finally {
                job.inNative = false;
            }
            inferenceMs = SystemClock.elapsedRealtime() - inference;
            job.check();
            if (job.windows != job.input.windows || !sha.equals(AnalysisJobStore.hash(job.input.wav))) return ERROR;
            cues = validated(job.input, value);
            if (cues == null) return ERROR;
            job.check();
            try { cache.store(value); }
            catch (IOException | RuntimeException storage) {
                AppDiagnostics.log(this, "WARN", "advanced", "SCNet events could not be cached");
            }
        }
        job.check();
        return new JSONObject().put("status", "complete").put("cues", cues).put("sourceSHA256", sha)
            .put("windows", job.input.windows).put("computedWindows", job.windows).put("cached", cached)
            .put("modelSHA256", ScnetInput.MODEL_SHA256)
            .put("elapsedMs", SystemClock.elapsedRealtime() - start).put("inferenceMs", inferenceMs).toString();
    }

    private static JSONObject validated(ScnetInput input, String value) throws org.json.JSONException {
        if (value == null || value.length() > 512 * 1024) return null;
        JSONObject cues = new JSONObject(value);
        org.json.JSONArray rows = cues.getJSONArray("events");
        if (!PROVIDER.equals(cues.getString("provider")) || cues.getInt("lanes") != 226
                || cues.getInt("version") != 1 || cues.getInt("rate") != 44100
                || cues.getLong("frames") != input.frames || rows.length() > 8192) return null;
        if (!validRows(rows, input.frames, false)
                || !validRows(cues.getJSONArray("melody"), input.frames, true)) return null;
        return cues;
    }

    private static boolean validRows(org.json.JSONArray rows, long frames, boolean melody)
            throws org.json.JSONException {
        if (melody && rows.length() > 4096) return false;
        final int width = melody ? 5 : 4;
        int frame = -1, lane = -1;
        for (int i = 0; i < rows.length(); i++) {
            org.json.JSONArray row = rows.getJSONArray(i);
            if (row.length() != width) return false;
            for (int j = 0; j < width; j++) {
                Object v = row.get(j);
                if (!(v instanceof Integer) && (!(v instanceof Long) || (Long) v < Integer.MIN_VALUE
                        || (Long) v > Integer.MAX_VALUE)) return false;
            }
            int f = row.getInt(0), l = row.getInt(1), strength = row.getInt(2), pan = row.getInt(width - 1);
            if (melody && (l < 6 || strength == 0 || row.getInt(3) < 30 || row.getInt(3) > 96)) return false;
            if (f < 0 || f >= frames || f < frame || (frame == f && lane >= l)
                    || (l != 1 && l != 5 && l != 6 && l != 7)
                    || strength < 0 || strength > 1000 || pan < -1000 || pan > 1000) return false;
            frame = f;
            lane = l;
        }
        return true;
    }

    private void finish(Job job, String result) {
        if (owned == job) {
            owned = null;
            release();
            stopSelf();
        }
        synchronized (ScnetService.class) {
            if (current != job) return;
            if (job.cancelled) current = null;
            else job.result = result;
        }
    }

    private void release() {
        MAIN.removeCallbacks(deadline);
        if (wake != null && wake.isHeld()) wake.release();
        wake = null;
        stopForeground(STOP_FOREGROUND_REMOVE);
    }

    private final Runnable deadline = () -> {
        if (owned != null) {
            cancel(owned.owner, owned.key);
            release();
            stopSelf();
        }
    };

    @Override public void onTimeout(int startId, int type) { deadline.run(); }

    @Override public void onDestroy() {
        if (owned != null) {
            cancel(owned.owner, owned.key);
            owned = null;
            release();
        }
        super.onDestroy();
    }
}

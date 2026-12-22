package com.cyberbasslord.lightforge;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.LinkOption;
import java.nio.file.attribute.BasicFileAttributes;
import java.util.Objects;
import java.util.UUID;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.FutureTask;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.ScheduledThreadPoolExecutor;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;

/** One optional, foreground-only result owned by a single preview bridge. */
final class NativeCueJob implements AutoCloseable {
    private static final int MAX_CHARS = 512 * 1024;
    private static final long MAX_WAV_BYTES = 44L + 4L * 44100 * 4 * 3600;
    private static native String runNative(String path);
    private static boolean cancelled() { return Thread.currentThread().isInterrupted(); }

    // Lazy loading keeps conventional packages and ordinary Quick Mix independent
    // of JNI. FutureTask reports a missing library as an unavailable enhancement.
    private static String analyze(String path) {
        System.loadLibrary("lightforge_cues");
        return cancelled() ? null : runNative(path);
    }

    // Share a single native execution slot across Activity and WebView restarts.
    // A replacement can queue once while the old JNI invocation observes cancel.
    private static final class Workers {
        static final ThreadPoolExecutor audio = new ThreadPoolExecutor(1, 1, 20, TimeUnit.SECONDS,
            new ArrayBlockingQueue<Runnable>(1), task -> daemon(task, "LightForge-cues"));
        static final ScheduledThreadPoolExecutor timer = new ScheduledThreadPoolExecutor(1,
            task -> daemon(task, "LightForge-cues-timeout"));
        static {
            audio.allowCoreThreadTimeOut(true);
            timer.setRemoveOnCancelPolicy(true);
        }
        private static Thread daemon(Runnable task, String name) {
            Thread thread = new Thread(task, name);
            thread.setDaemon(true);
            return thread;
        }
    }

    private static final class Source {
        final File file;
        final BasicFileAttributes snapshot;

        Source(File projects, String id) throws IOException {
            File root = projects.getCanonicalFile();
            if (Files.isSymbolicLink(projects.toPath())) throw new IOException("Invalid project root");
            file = new File(new File(root, id), "audio.wav");
            snapshot = inspect();
        }

        private BasicFileAttributes inspect() throws IOException {
            if (!file.equals(file.getCanonicalFile())) throw new IOException("Invalid project link");
            BasicFileAttributes attrs = Files.readAttributes(file.toPath(), BasicFileAttributes.class,
                LinkOption.NOFOLLOW_LINKS);
            if (!attrs.isRegularFile() || attrs.size() <= 44 || attrs.size() > MAX_WAV_BYTES)
                throw new IOException("Missing or invalid project audio");
            return attrs;
        }

        boolean current() throws IOException {
            BasicFileAttributes now = inspect();
            return snapshot.size() == now.size() && snapshot.lastModifiedTime().equals(now.lastModifiedTime())
                && Objects.equals(snapshot.fileKey(), now.fileKey());
        }
    }

    interface Runner { String run(String path) throws Exception; }
    private final Runner runner;
    private final long timeoutMs;
    private boolean closed;
    private String token;
    private Source source;
    private FutureTask<String> task;
    private ScheduledFuture<?> expiry;

    NativeCueJob() { this(NativeCueJob::analyze, 120_000); }
    NativeCueJob(Runner runner, long timeoutMs) {
        this.runner = runner;
        this.timeoutMs = timeoutMs;
    }

    synchronized String start(File projects, String id) {
        if (closed || task != null || projects == null || id == null || !id.matches("[A-Za-z0-9_-]{1,80}"))
            return "";
        try {
            final Source input = new Source(projects, id);
            final String key = UUID.randomUUID().toString();
            source = input;
            token = key;
            task = new FutureTask<>(() -> {
                if (cancelled() || !input.current()) return null;
                String value = runner.run(input.file.getPath());
                return !cancelled() && value != null && !value.isEmpty() && value.length() <= MAX_CHARS
                    ? value : null;
            });
            expiry = Workers.timer.schedule(() -> cancel(key), timeoutMs, TimeUnit.MILLISECONDS);
            Workers.audio.execute(task);
            return key;
        } catch (IOException | RuntimeException unavailable) {
            clear();
            return "";
        }
    }

    synchronized String poll(String key) {
        if (token == null || !token.equals(key)) return "null";
        if (!task.isDone()) return "";
        try {
            String result = task.get();
            if (result != null && source.current()) return result;
        } catch (InterruptedException interrupted) {
            Thread.currentThread().interrupt();
        } catch (IOException | ExecutionException | RuntimeException unavailable) {
            // A failed or stale optional result leaves the original mix intact.
        } finally {
            clear();
        }
        return "null";
    }

    synchronized void cancel(String key) {
        if (token != null && token.equals(key)) clear();
    }

    private void clear() {
        if (expiry != null) expiry.cancel(false);
        if (task != null) {
            task.cancel(true);
            Workers.audio.remove(task);
        }
        expiry = null;
        task = null;
        token = null;
        source = null;
    }

    @Override public synchronized void close() {
        closed = true;
        clear();
    }
}

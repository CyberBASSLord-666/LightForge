package com.cyberbasslord.lightforge;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Comparator;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.stream.Stream;

/** Host JVM contract tests. Optionally pass a real WAV and set java.library.path for JNI. */
public final class NativeCueJobTest {
    private static final String ID = "show-22a", RESULT = "{\"events\":[]}";
    private static void check(boolean ok, String detail) {
        if (!ok) throw new AssertionError(detail);
    }

    private static String await(NativeCueJob job, String token, int seconds) throws Exception {
        check(!token.isEmpty(), "Missing job token");
        long started = System.nanoTime();
        while (System.nanoTime() - started < TimeUnit.SECONDS.toNanos(seconds)) {
            String result = job.poll(token);
            if (!result.isEmpty()) return result;
            Thread.sleep(5);
        }
        throw new AssertionError("Job did not finish");
    }

    private static void verifyAccess(File projects, Path wav) throws Exception {
        Path other = projects.toPath().resolve("other");
        Files.createSymbolicLink(other, wav.getParent());
        Path linked = Files.createDirectory(projects.toPath().resolve("linked"));
        Files.createSymbolicLink(linked.resolve("audio.wav"), wav);
        CountDownLatch started = new CountDownLatch(1), release = new CountDownLatch(1);
        try (NativeCueJob job = new NativeCueJob(path -> {
            check(path.equals(wav.toFile().getCanonicalPath()), "Incorrect audio path");
            started.countDown();
            release.await();
            return RESULT;
        }, 5000)) {
            for (String id : new String[]{null,"","..","../"+ID,"/"+ID,ID+"/audio.wav","bad.name",
                    "missing","other","linked",new String(new char[81]).replace('\0','a')})
                check(job.start(projects,id).isEmpty(), "Invalid source accepted");
            String token = job.start(projects, ID);
            check(started.await(2, TimeUnit.SECONDS), "Worker did not start");
            check(job.poll(token).isEmpty(), "Pending job must not block polling");
            check("null".equals(job.poll(null)) && "null".equals(job.poll("wrong")), "Foreign poll");
            check(job.start(projects, ID).isEmpty(), "Duplicate start");
            job.cancel("wrong");
            release.countDown();
            check(RESULT.equals(await(job, token, 3)), "Lost valid result");
            check("null".equals(job.poll(token)), "Result delivered twice");
            String next = job.start(projects,ID);
            check(!next.equals(token), "Reused token");
            job.cancel(token);
            check(RESULT.equals(await(job,next,3)), "Old cancel affected new result");
        }
    }

    private static void verifyAbort(File projects, String mode) throws Exception {
        CountDownLatch started = new CountDownLatch(1), stopped = new CountDownLatch(1);
        NativeCueJob job = new NativeCueJob(path -> {
            started.countDown();
            try {
                Thread.sleep(5000);
            } catch (InterruptedException cancelled) {
                stopped.countDown();
            }
            // Even a provider that races cancellation and returns must be ignored.
            return RESULT;
        }, mode.equals("timeout") ? 500 : 5000);
        try {
            String token = job.start(projects,ID);
            check(started.await(2,TimeUnit.SECONDS), "No worker for "+mode);
            if (mode.equals("close")) {
                job.close();
                check(job.start(projects,ID).isEmpty(), "Retired bridge restarted");
            } else if (mode.equals("cancel")) job.cancel(token);
            check(stopped.await(2,TimeUnit.SECONDS), "Missing interrupt for "+mode);
            check("null".equals(job.poll(token)), "Late result after "+mode);
        } finally {
            job.close();
        }
    }

    private static void verifyFailure(File projects, NativeCueJob.Runner runner) throws Exception {
        try (NativeCueJob job = new NativeCueJob(runner, 5000)) {
            check("null".equals(await(job,job.start(projects,ID),3)), "Failed job returned data");
        }
    }

    public static void main(String[] args) throws Exception {
        Path root = Files.createTempDirectory("lightforge-cue-test-");
        try {
            Path projects = Files.createDirectory(root.resolve("projects"));
            Path wav = Files.createDirectory(projects.resolve(ID)).resolve("audio.wav");
            Files.write(wav,new byte[48]);
            File base = projects.toFile();
            verifyAccess(base,wav);
            for (String mode : new String[]{"cancel","close","timeout"}) verifyAbort(base,mode);
            verifyFailure(base,path -> null);
            verifyFailure(base,path -> "");
            verifyFailure(base,path -> new String(new char[512 * 1024 + 1]));
            verifyFailure(base,path -> { throw new UnsatisfiedLinkError("No optional runtime"); });
            verifyFailure(base,path -> { throw new IOException("Read error"); });
            verifyFailure(base,path -> { Files.write(wav,new byte[52]); return RESULT; });
            System.err.println("PASS: native cue job ownership, source binding, cancellation, timeouts and failure recovery");
            if (args.length != 0) {
                Files.copy(Paths.get(args[0]),wav,StandardCopyOption.REPLACE_EXISTING);
                try (NativeCueJob job = new NativeCueJob()) {
                    String json = await(job,job.start(base,ID),125);
                    check(json.startsWith("{") && json.endsWith("}"), "Missing native cue JSON");
                    System.out.println(json);
                }
            }
        } finally {
            try (Stream<Path> files = Files.walk(root)) {
                for (Path path : files.sorted(Comparator.reverseOrder()).toArray(Path[]::new))
                    Files.deleteIfExists(path);
            }
        }
    }
}

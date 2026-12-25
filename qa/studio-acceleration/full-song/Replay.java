package com.cyberbasslord.lightforge;

import java.io.*;
import java.nio.*;
import java.nio.file.*;
import static com.cyberbasslord.lightforge.Studio.*;

/** Explicit device-local export or verify. Never creates a session or calls predict. */
public final class Replay {
    private static final String[] NAMES = {"vocals.f32", "accompaniment.f32"};

    interface Checkpoint { Path open(int index) throws Exception; }

    static void replay(Checkpoint checkpoints, Path dir, int frames, boolean verify) throws Exception {
        Mix mix = new Mix();
        ByteBuffer[] encoded = new ByteBuffer[2];
        byte[] actual = verify ? new byte[4 * CORE] : null;
        for (int h = 0; h < 2; h++) {
            encoded[h] = ByteBuffer.allocate(4 * CORE).order(ByteOrder.LITTLE_ENDIAN);
            Path f = dir.resolve(NAMES[h]);
            if (verify) require(verified(f) && Files.size(f) == 4L * frames, "Invalid stem");
            else Files.createFile(f);
        }
        try (DataInputStream a = verify ? new DataInputStream(Files.newInputStream(dir.resolve(NAMES[0]))) : null;
             DataInputStream b = verify ? new DataInputStream(Files.newInputStream(dir.resolve(NAMES[1]))) : null;
             FileOutputStream x = verify ? null : new FileOutputStream(dir.resolve(NAMES[0]).toFile());
             FileOutputStream y = verify ? null : new FileOutputStream(dir.resolve(NAMES[1]).toFile())) {
            for (int i = 0; i < passages(frames); i++) {
                Path file = checkpoints.open(i);
                for (ByteBuffer out : encoded) out.clear();
                int before = mix.emitted;
                mix.process(file, i, frames, encoded);
                int size = (mix.emitted - before) * 4;
                for (int h = 0; h < 2; h++) {
                    require(encoded[h].position() == size, "Inconsistent sample count");
                    byte[] expected = encoded[h].array();
                    if (verify) {
                        (h == 0 ? a : b).readFully(actual, 0, size);
                        for (int j = 0; j < size; j++)
                            if (actual[j] != expected[j]) throw new IOException("Replayed PCM differs");
                    } else (h == 0 ? x : y).write(expected, 0, size);
                }
            }
            if (verify) require(a.read() == -1 && b.read() == -1, "Unexpected trailing bytes");
            else {
                x.getFD().sync();
                y.getFD().sync();
            }
        }
        require(mix.emitted == frames && mix.power[0] > 0 && mix.power[1] > 0, "Invalid stitched output");
    }

    public static void main(String[] args) throws Exception {
        String tag = args[0];
        require(args.length == 2 && ("export".equals(args[1]) || "verify".equals(args[1])), "Expected export or verify");
        int frames = frames(canonical(tag).toPath());
        Path source = Paths.get("qnn/full-" + tag + "-htp"), dest = Paths.get("qnn/replay-" + tag + "-htp");
        require(Files.isDirectory(source, LinkOption.NOFOLLOW_LINKS), "Missing checkpoint directory");
        Checkpoint checkpoints = i -> {
            record(source, i, 12);
            return source.resolve(i + ".pcm");
        };
        long start = now();
        if ("export".equals(args[1])) {
            require(!Files.exists(dest, LinkOption.NOFOLLOW_LINKS), "Output exists, use verify");
            Path temp = Files.createTempDirectory(Paths.get("qnn"), "replay-stage-");
            try {
                replay(checkpoints, temp, frames, false);
                for (String name : NAMES) seal(temp.resolve(name));
                replay(checkpoints, temp, frames, true);
                Files.move(temp, dest, StandardCopyOption.ATOMIC_MOVE);
            } finally {
                if (Files.isDirectory(temp, LinkOption.NOFOLLOW_LINKS)) {
                    for (String name : NAMES) {
                        Files.deleteIfExists(temp.resolve(name));
                        Files.deleteIfExists(stamp(temp.resolve(name)));
                    }
                    Files.deleteIfExists(temp);
                }
            }
        } else {
            require(Files.isDirectory(dest, LinkOption.NOFOLLOW_LINKS), "Missing export");
            replay(checkpoints, dest, frames, true);
        }
        System.out.println("replay-result " + new org.json.JSONObject().put("tag", tag).put("mode", args[1])
                .put("streams", 2).put("framesPerStream", frames).put("bytesPerStream", 4L * frames)
                .put("rate", 44100).put("passages", passages(frames)).put("calls", 0)
                .put("verifiedBytes", true).put("processMs", now() - start));
    }
}

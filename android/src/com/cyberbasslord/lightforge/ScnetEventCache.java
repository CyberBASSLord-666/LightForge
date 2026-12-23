package com.cyberbasslord.lightforge;

import java.io.DataInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.LinkOption;
import java.nio.file.StandardCopyOption;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;

/** One disposable event record per private project. No waveform or tensor data. */
final class ScnetEventCache {
    private static final int MAX_BYTES = 512 * 1024;
    private static final int DIGEST = 32;
    private final ScnetInput input;
    private final byte[] binding;
    private final File target;

    ScnetEventCache(ScnetInput input, String sha, String provider, long install) {
        this.input = input;
        target = new File(input.wav.getParentFile(), ".scnet-events");
        binding = ("LF-events-1\n" + sha + "\n" + ScnetInput.MODEL_SHA256 + "\n" + provider +
                "\n" + install + "\n44100\n" + input.frames + "\n" + input.windows + "\n")
                .getBytes(StandardCharsets.UTF_8);
    }

    private byte[] checksum(byte[] payload) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            digest.update(binding);
            return digest.digest(payload);
        } catch (NoSuchAlgorithmException impossible) { throw new AssertionError(impossible); }
    }

    String read() throws IOException {
        input.check();
        if (!Files.isRegularFile(target.toPath(), LinkOption.NOFOLLOW_LINKS)) return null;
        long bytes = target.length() - DIGEST;
        if (bytes <= 0 || bytes > MAX_BYTES) return null;
        byte[] expected = new byte[DIGEST], data = new byte[(int) bytes];
        try (DataInputStream in = new DataInputStream(Files.newInputStream(target.toPath(),
                LinkOption.NOFOLLOW_LINKS))) {
            in.readFully(expected);
            in.readFully(data);
            if (in.read() != -1 || !MessageDigest.isEqual(expected, checksum(data))) return null;
        }
        input.check();
        return new String(data, StandardCharsets.UTF_8);
    }

    // Only the single owner writes. An interrupted write is never read and
    // will be removed before a later attempt. The old record stays intact.
    void store(String events) throws IOException {
        input.check();
        byte[] payload = events.getBytes(StandardCharsets.UTF_8);
        if (payload.length == 0 || payload.length > MAX_BYTES) throw new IOException("Invalid event size");
        File part = new File(target.getParentFile(), ".scnet-events.writing");
        Files.deleteIfExists(part.toPath());
        if (Files.isSymbolicLink(target.toPath()) || !part.createNewFile()) throw new IOException("Invalid event file");
        try {
            try (FileOutputStream out = new FileOutputStream(part)) {
                out.write(checksum(payload));
                out.write(payload);
                out.getFD().sync();
            }
            input.check();
            Files.move(part.toPath(), target.toPath(), StandardCopyOption.ATOMIC_MOVE,
                    StandardCopyOption.REPLACE_EXISTING);
        } finally {
            Files.deleteIfExists(part.toPath());
        }
    }
}

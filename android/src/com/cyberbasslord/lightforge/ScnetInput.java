package com.cyberbasslord.lightforge;

import java.io.DataInputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.LinkOption;
import java.nio.file.attribute.BasicFileAttributes;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Objects;

/** Immutable file identity for a single QA run. No paths come from the WebView. */
final class ScnetInput {
    static final String MODEL_SHA256 = "98228931494151762a1c4ab1ec7899a894b1f81fd4a509921a9d2f9bacc50845";
    static final int MODEL_BYTES = 12900277;
    static final long MAX_FRAMES = 44100L * 600;
    final File wav;
    final long frames;
    final int windows;
    private final BasicFileAttributes original;

    ScnetInput(File projects, String projectId) throws IOException {
        if (projectId == null || !projectId.matches("[A-Za-z0-9_-]{1,80}")
                || Files.isSymbolicLink(projects.toPath())) throw new IOException("Invalid project");
        wav = new File(new File(projects.getCanonicalFile(), projectId), "audio.wav");
        original = inspect();
        frames = (original.size() - 44) / 4;
        windows = 1 + (int) ((Math.max(0, frames - 485100) + 363824) / 363825);
    }

    private BasicFileAttributes inspect() throws IOException {
        if (!wav.equals(wav.getCanonicalFile())) throw new IOException("Invalid project path");
        BasicFileAttributes attrs = Files.readAttributes(wav.toPath(), BasicFileAttributes.class,
            LinkOption.NOFOLLOW_LINKS);
        long bytes = attrs.size() - 44;
        if (!attrs.isRegularFile() || bytes % 4 != 0 || bytes < 4 * 44100 || bytes > 4 * MAX_FRAMES)
            throw new IOException("Advanced QA requires 1 second to 10 minutes of canonical audio");
        return attrs;
    }

    void check() throws IOException {
        BasicFileAttributes now = inspect();
        if (original.size() != now.size() || !original.lastModifiedTime().equals(now.lastModifiedTime())
                || !Objects.equals(original.fileKey(), now.fileKey())) throw new IOException("Audio changed");
    }

    static byte[] verifiedModel(InputStream input) throws IOException, NoSuchAlgorithmException {
        byte[] bytes = new byte[MODEL_BYTES];
        new DataInputStream(input).readFully(bytes);
        if (input.read() != -1 || !MODEL_SHA256.equals(hex(MessageDigest.getInstance("SHA-256").digest(bytes))))
            throw new IOException("Advanced model verification failed");
        return bytes;
    }

    private static String hex(byte[] bytes) {
        StringBuilder out = new StringBuilder(bytes.length * 2);
        for (byte b : bytes) out.append(Character.forDigit((b & 255) >>> 4, 16)).append(Character.forDigit(b & 15, 16));
        return out.toString();
    }
}

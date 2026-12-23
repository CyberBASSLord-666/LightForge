package com.cyberbasslord.lightforge;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.IOException;
import java.io.RandomAccessFile;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.attribute.FileTime;
import java.util.Arrays;

/** Exercise the exact Android gate on the host without any native dependency. */
public final class ScnetInputTest {
    private interface Operation { void run() throws Exception; }

    private static void reject(Operation op) throws Exception {
        try { op.run(); }
        catch (IOException rejected) { return; }
        throw new AssertionError("Untrusted input was accepted");
    }

    private static void resize(Path wav, long frames) throws IOException {
        try (RandomAccessFile file = new RandomAccessFile(wav.toFile(), "rw")) {
            file.setLength(44 + frames * 4);
        }
    }

    public static void main(String[] args) throws Exception {
        Path projects = Paths.get(args[0]);
        File root = projects.toFile();
        Path song = Files.createDirectory(projects.resolve("song"));
        Path wav = song.resolve("audio.wav");
        Files.createSymbolicLink(projects.resolve("redirected"), song);
        Files.createSymbolicLink(Files.createDirectory(projects.resolve("linked")).resolve("audio.wav"), wav);
        resize(wav, 44100);
        for (String id : new String[]{null, "", ".", "..", "../song", "song/audio.wav", "missing", "redirected", "linked"})
            reject(() -> new ScnetInput(root, id));
        for (long length : new long[]{0, 44099, ScnetInput.MAX_FRAMES + 1}) {
            resize(wav, length);
            reject(() -> new ScnetInput(root, "song"));
        }
        long[][] cases = {{44100, 1}, {485100, 1}, {485101, 2}, {848925, 2}, {848926, 3},
            {44100 * 300, 37}, {ScnetInput.MAX_FRAMES, 73}};
        for (long[] test : cases) {
            resize(wav, test[0]);
            ScnetInput source = new ScnetInput(root, "song");
            if (source.frames != test[0] || source.windows != test[1]) throw new AssertionError("SCNet window mismatch");
            source.check();
        }
        ScnetInput before = new ScnetInput(root, "song");
        ScnetEventCache cache = new ScnetEventCache(before, "track", "provider", 1);
        if (cache.read() != null) throw new AssertionError("Unexpected cache hit");
        String events = "{\"events\":[]}";
        cache.store(events);
        if (!events.equals(cache.read())) throw new AssertionError("Read failed");
        for (ScnetEventCache stale : new ScnetEventCache[]{
                new ScnetEventCache(before, "other", "provider", 1),
                new ScnetEventCache(before, "track", "stale", 1),
                new ScnetEventCache(before, "track", "provider", 2)})
            if (stale.read() != null) throw new AssertionError("Stale features");
        Path record = song.resolve(".scnet-events");
        byte[] corrupt = Files.readAllBytes(record);
        corrupt[corrupt.length-1] ^= 1;
        Files.write(record, corrupt);
        if (cache.read() != null) throw new AssertionError("Corrupt features");
        Files.write(record, new byte[7]);
        if (cache.read() != null) throw new AssertionError("Partial record");
        Files.write(song.resolve(".scnet-events.writing"), new byte[5]);
        cache.store(events);
        reject(() -> cache.store(new String(new char[512 * 1024 + 1])));
        if (!events.equals(cache.read())) throw new AssertionError("Lost committed features");
        Files.delete(record);
        Files.createSymbolicLink(record, wav);
        reject(() -> cache.store(events));
        if (cache.read() != null) throw new AssertionError("Linked cache");
        Files.delete(record);
        FileTime modified = Files.getLastModifiedTime(wav);
        Files.move(wav, song.resolve("previous.wav"));
        resize(wav, before.frames);
        Files.setLastModifiedTime(wav, modified);
        reject(before::check);
        reject(cache::read);
        reject(() -> cache.store(events));
        ScnetInput now = new ScnetInput(root, "song");
        Files.delete(wav);
        reject(now::check);
        byte[] bad = new byte[ScnetInput.MODEL_BYTES + 1];
        for (int size : new int[]{0, bad.length - 2, bad.length - 1, bad.length})
            reject(() -> ScnetInput.verifiedModel(new ByteArrayInputStream(bad, 0, size)));
        if (args.length > 1) {
            byte[] graph = Files.readAllBytes(Paths.get(args[1]));
            byte[] actual = ScnetInput.verifiedModel(new ByteArrayInputStream(graph));
            if (!Arrays.equals(actual, graph) || actual == graph) throw new AssertionError("Not a private verified copy");
            graph[graph.length / 2] ^= 1;
            reject(() -> ScnetInput.verifiedModel(new ByteArrayInputStream(graph)));
        }
    }
}

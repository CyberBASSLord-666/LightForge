package com.cyberbasslord.lightforge;

import java.io.IOException;
import java.nio.*;
import java.nio.file.*;
import static com.cyberbasslord.lightforge.Studio.*;

/** Host-only checks. No graph, Android session, USB connection or vendor library required. */
public final class Verify {
    interface Check { void run() throws Exception; }
    static void reject(Check check) throws Exception {
        try {
            check.run();
            throw new AssertionError("Expected rejection");
        } catch (IOException expected) {}
    }

    public static void main(String[] args) throws Exception {
        Path dir = Paths.get(args[0]), p = dir.resolve("probe.pcm");
        ByteBuffer blob = ByteBuffer.allocate(SPAN * 2 * 4).order(ByteOrder.LITTLE_ENDIAN);
        FloatBuffer x = blob.asFloatBuffer();

        // Aligned core signals plus margins that must never leak into the mix.
        for (int h = 0; h < 2; h++) for (int i = 0; i < SPAN; i++)
            x.put(h * SPAN + i, i < HALO || i >= HALO + CORE ? 900 : h + 1);
        Files.write(p, blob.array());
        require(!verified(p), "Unsealed file");
        sourceId = "one";
        seal(p);
        require(verified(p), "Sealed file");
        sourceId = "two";
        require(!verified(p), "Cross-track reuse");
        sourceId = "one";
        buildId = "changed";
        require(!verified(p), "Cross-build reuse");
        buildId = "";
        Path duplicate = dir.resolve("wrong-slot.pcm");
        Files.copy(p, duplicate);
        Files.copy(stamp(p), stamp(duplicate));
        require(!verified(duplicate), "Misplaced checkpoint");
        for (int n : new int[]{1, HOP - 1, HOP, CORE - 1, CORE, CORE + 1, CORE + HOP, 44100 * 64,
                44100 * 208 + 123, 44100 * 303 + 456}) {
            Mix m = new Mix();
            for (int i = 0; i < passages(n); i++) m.process(p, i, n);
            require(m.emitted == n && m.power[0] == n && m.power[1] == 4 * n, "Clock or margin leak");
        }
        require(passages(44100 * 64) == 12 && passages(44100 * 208) == 41
                && passages(44100 * 303) == 60, "Passage count");
        require(java.util.Arrays.equals(Compare.selection(new String[]{"track", "--prefix", "2"}, 41),
                new int[]{0, 1}), "Prefix must cover only completed passages");
        require(Compare.selection(new String[]{"track"}, 41).length == 41, "Incomplete default control");
        require(java.util.Arrays.equals(Compare.selection(new String[]{"demo", "2", "6", "10"}, 12),
                new int[]{2, 6, 10}), "Selected controls");
        reject(() -> Compare.selection(new String[]{"track", "--prefix"}, 41));
        reject(() -> Compare.selection(new String[]{"track", "--prefix", "0"}, 41));
        reject(() -> Compare.selection(new String[]{"track", "--prefix", "42"}, 41));
        reject(() -> Compare.selection(new String[]{"track", "--prefix", "2", "6"}, 41));
        reject(() -> Compare.selection(new String[]{"track", "1", "1"}, 41));
        Path first = dir.resolve("first.pcm");
        Files.copy(p, first);
        Mix m = new Mix();
        reject(() -> m.process(p, 1, HOP * 3));
        m.process(p, 0, HOP * 3);

        // Compare energy to an independently evaluated 1 -> 2 and 2 -> 4 crossfade.
        for (int h = 0; h < 2; h++) for (int i = HALO; i < HALO + CORE; i++)
            x.put(SPAN * h + i, (h + 1) * 2);
        Files.write(p, blob.array());
        require(!verified(p), "Modified checkpoint");
        m.process(p, 1, HOP * 3);
        double expected = 5 * HOP;
        for (int j = 0; j < HOP; j++) {
            double s = Math.sin(Math.PI * (j + .5) / (2 * HOP));
            double v = (float)(1 + s * s);
            expected += v * v;
        }
        require(Math.abs(m.power[0] - expected) < 1e-4 && Math.abs(m.power[1] - 4 * expected) < 1e-4,
                "Wrong crossfade");
        // Verify atomic publication, exact byte replay, order and length independently.
        int frames = CORE + HOP - 51;
        Replay.Checkpoint pair = i -> i == 0 ? first : p;
        Path stage = Files.createDirectory(dir.resolve("stage"));
        Replay.replay(pair, stage, frames, false);
        seal(stage.resolve("vocals.f32"));
        seal(stage.resolve("accompaniment.f32"));
        Path output = Files.move(stage, dir.resolve("published"), StandardCopyOption.ATOMIC_MOVE);
        Replay.replay(pair, output, frames, true);
        Path vocal = output.resolve("vocals.f32");
        byte[] bytes = Files.readAllBytes(vocal);
        FloatBuffer values = ByteBuffer.wrap(bytes).order(ByteOrder.LITTLE_ENDIAN).asFloatBuffer();
        require(bytes.length == frames * 4 && values.get(0) == 1 && values.get(frames - 1) == 2,
                "Incorrect PCM order or length");
        bytes[0] ^= 1;
        Files.write(vocal, bytes);
        reject(() -> Replay.replay(pair, output, frames, true));
        seal(vocal);
        reject(() -> Replay.replay(pair, output, frames, true));
        x.put(0, Float.NaN);
        Files.write(p, blob.array());
        reject(() -> new Mix().process(p, 0, CORE));
        Files.write(p, new byte[21]);
        reject(() -> new Mix().process(p, 0, CORE));

        ByteBuffer wave = ByteBuffer.allocate(48).order(ByteOrder.LITTLE_ENDIAN);
        wave.putInt(0x46464952).putInt(40).putInt(0x45564157).putInt(0x20746d66).putInt(16)
                .putShort((short)1).putShort((short)2).putInt(44100).putInt(176400)
                .putShort((short)4).putShort((short)16).putInt(0x61746164).putInt(4).putInt(0);
        Files.write(p, wave.array());
        require(frames(p) == 1, "One-frame WAVE");
        wave.putInt(24, 48000);
        Files.write(p, wave.array());
        reject(() -> frames(p));

        FloatBuffer a = FloatBuffer.allocate(SPAN), b = FloatBuffer.allocate(SPAN);
        for (int i = 0; i < 12; i++) {
            int slot = HALO + i * 20 * Compare.FRAME;
            a.put(slot, 1);
            b.put(slot + (i % 3) * Compare.FRAME, 1);
        }
        Compare.Head h = new Compare.Head().add(a, b, CORE);
        require(h.marks == 12 && h.otherMarks == 12 && h.hits0 == 4 && h.hits20 == 8
                && h.original == 12 && h.dot == 4 && h.err == 16, "Landmark alignment");
        a.rewind();
        b.rewind();
        Compare.Head identical = new Compare.Head().add(a, a.duplicate(), CORE);
        require(identical.err == 0 && identical.hits0 == 12 && identical.hits20 == 12, "Identity");
        System.out.println("PASS canonical audio, overlap-add, source clock, checkpoint isolation, stem replay and peaks");
    }
}

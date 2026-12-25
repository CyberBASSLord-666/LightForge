package com.cyberbasslord.lightforge;

import java.lang.management.ManagementFactory;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.FloatBuffer;
import java.util.Arrays;
import java.util.Locale;

/** Host-only Float32 layout regression with an optional CPU copy microbenchmark. */
public final class NativeDeuxRowsTest {
    static final int FRAMES = 1301, BANDS = 60, WIDTH = 256, BINS = 3958;
    static final int ROW = BANDS * WIDTH, BAND = FRAMES * WIDTH;
    static final int GUARD = 0x7fc01234;

    static void check(boolean valid, String reason) {
        if (!valid) throw new AssertionError(reason);
    }

    static FloatBuffer direct(int count) {
        return ByteBuffer.allocateDirect(count * 4).order(ByteOrder.nativeOrder()).asFloatBuffer();
    }

    static int pattern(int i) {
        // Include signed zeros, infinities and noncanonical quiet NaNs.
        switch (i & 511) {
            case 0: return 0;
            case 1: return 0x80000000;
            case 2: return 0x7f800000;
            case 3: return 0xff800000;
            case 4: return 0x7fc00000 | (i & 0xffff);
            default: return i * 0x7f4a7c15;
        }
    }

    static void fill(FloatBuffer b) {
        for (int i=0; i<b.limit(); i++) b.put(i, Float.intBitsToFloat(pattern(i)));
    }

    static void verifyView(FloatBuffer b, int mark, int pos, int end) {
        check(b.position() == pos && b.limit() == end, "changed caller cursor");
        b.reset();
        check(b.position() == mark, "changed caller mark");
    }

    static void slices(boolean nativeStorage) {
        int length = 2000;
        FloatBuffer a = nativeStorage ? direct(length) : FloatBuffer.allocate(length);
        FloatBuffer b = nativeStorage ? direct(length) : FloatBuffer.allocate(length);
        fill(a);
        for (int i=0; i<length; i++) b.put(i, Float.intBitsToFloat(GUARD));
        a.position(9); b.position(7);
        FloatBuffer src = a.slice().asReadOnlyBuffer(), dst = b.slice();
        src.limit(1980); src.position(5); src.mark(); src.position(18);
        dst.limit(1900); dst.position(9); dst.mark(); dst.position(21);
        NativeDeux.copyRows(src, 1, 63, dst, 4, 58, 42, 30);
        verifyView(src, 5, 18, 1980);
        verifyView(dst, 9, 21, 1900);
        for (int i=0; i<length; i++) {
            int t = i - 11;
            int bits = t >= 0 && t / 58 < 30 && t % 58 < 42 ?
                pattern(10 + (t/58)*63 + t%58) : GUARD;
            check(Float.floatToRawIntBits(b.get(i)) == bits, "changed guard, gap or row");
            check(Float.floatToRawIntBits(a.get(i)) == pattern(i), "changed source");
        }
    }

    static void temporal(FloatBuffer source, FloatBuffer packed, FloatBuffer result, int count) {
        // Exercise both one-band worker slots and the four-band sequential batch.
        for (int first=0; first<BANDS; first+=count) {
            for (int b=0; b<count; b++)
                NativeDeux.copyRows(source, (first+b)*WIDTH, ROW, packed, b*BAND, WIDTH, WIDTH, FRAMES);
            for (int i=0; i<count*BAND; i++) {
                int expected = (i%BAND)/WIDTH * ROW + (first + i/BAND)*WIDTH + i%WIDTH;
                check(Float.floatToRawIntBits(packed.get(i)) == pattern(expected), "temporal packing order");
                packed.put(i, Float.intBitsToFloat(~pattern(expected)));
            }
            for (int b=0; b<count; b++)
                NativeDeux.copyRows(packed, b*BAND, WIDTH, result, (first+b)*WIDTH, ROW, WIDTH, FRAMES);
        }
        for (int i=0; i<FRAMES*ROW; i++) {
            check(Float.floatToRawIntBits(result.get(i)) == ~pattern(i), "temporal scatter order");
            check(Float.floatToRawIntBits(source.get(i)) == pattern(i), "input activation changed");
        }
    }

    static void head(FloatBuffer source, FloatBuffer result) {
        // The last 21-frame mask slice is narrower than all preceding slices.
        for (int first=0; first<FRAMES; first+=128) {
            int count = Math.min(128, FRAMES-first);
            NativeDeux.copyRows(source, 0, count*2, result, first*2, FRAMES*2, count*2, BINS);
        }
        for (int i=0; i<BINS*FRAMES*2; i++) {
            int frame = (i/2)%FRAMES, bin = (i/2)/FRAMES;
            int count = Math.min(128, FRAMES - (frame/128)*128);
            int index = 2*(bin*count + frame%128) + i%2;
            check(Float.floatToRawIntBits(result.get(i)) == pattern(index), "mask order or tail");
        }
    }

    // Reproduces the former per-row implementation for elapsed/allocation measurements only.
    static void previous(FloatBuffer from, int source, int stride, FloatBuffer to, int target,
                         int step, int width, int rows) {
        for (int i=0; i<rows; i++,source+=stride,target+=step) {
            FloatBuffer src = from.duplicate(), dst = to.duplicate();
            src.position(source); src.limit(source+width); dst.position(target); dst.put(src);
        }
    }

    static void exercise(boolean old, FloatBuffer values, FloatBuffer scratch) {
        for (int i=0; i<BANDS; i++) {
            if (old) {
                previous(values, i*WIDTH, ROW, scratch, 0, WIDTH, WIDTH, FRAMES);
                previous(scratch, 0, WIDTH, values, i*WIDTH, ROW, WIDTH, FRAMES);
            } else {
                NativeDeux.copyRows(values, i*WIDTH, ROW, scratch, 0, WIDTH, WIDTH, FRAMES);
                NativeDeux.copyRows(scratch, 0, WIDTH, values, i*WIDTH, ROW, WIDTH, FRAMES);
            }
        }
    }

    static void benchmark(FloatBuffer values, FloatBuffer scratch) {
        java.lang.management.ThreadMXBean base = ManagementFactory.getThreadMXBean();
        com.sun.management.ThreadMXBean bean = base instanceof com.sun.management.ThreadMXBean ?
            (com.sun.management.ThreadMXBean)base : null;
        if (bean != null && (!bean.isThreadAllocatedMemorySupported() || !bean.isThreadAllocatedMemoryEnabled()))
            bean = null;
        long id = Thread.currentThread().getId();
        final int rounds = 10;
        long[][] times = new long[2][rounds], allocations = new long[2][rounds];
        for (int round=-4; round<rounds; round++) {
            for (int pass=0; pass<2; pass++) {
                int arm = (round + pass) & 1;
                long bytes = bean == null ? 0 : bean.getThreadAllocatedBytes(id);
                long start = System.nanoTime();
                exercise(arm == 0, values, scratch);
                long elapsed = System.nanoTime() - start;
                long allocated = bean == null ? -1 : bean.getThreadAllocatedBytes(id) - bytes;
                if (round >= 0) {
                    times[arm][round] = elapsed;
                    allocations[arm][round] = allocated;
                }
            }
        }
        for (int i=0; i<FRAMES*ROW; i++)
            check(Float.floatToRawIntBits(values.get(i)) == pattern(i), "benchmark corruption");
        for (int arm=0; arm<2; arm++) {
            System.out.println((arm == 0 ? "previous" : "copyRows") + " nanos " + Arrays.toString(times[arm]));
            Arrays.sort(times[arm]); Arrays.sort(allocations[arm]);
            double midpoint = (times[arm][4] + times[arm][5]) / 2e6;
            long bytes = (allocations[arm][4] + allocations[arm][5]) / 2;
            System.out.printf(Locale.ROOT, "median %.3f ms, thread allocated bytes %s%n", midpoint,
                              bean == null ? "unavailable" : Long.toString(bytes));
        }
    }

    public static void main(String[] args) {
        slices(true); slices(false);
        FloatBuffer source = direct(FRAMES*ROW), packed = direct(4*BAND), result = direct(FRAMES*ROW);
        fill(source);
        temporal(source, packed, result, 4);
        temporal(source, packed, result, 1);
        head(source, result);
        System.out.println("PASS: raw Float32 rows, caller views, temporal batches, mask tail");
        if (args.length == 1 && args[0].equals("--benchmark")) benchmark(source, packed);
    }
}

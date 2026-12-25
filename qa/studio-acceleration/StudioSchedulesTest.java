package com.cyberbasslord.lightforge;

import java.io.IOException;
import java.lang.reflect.Method;

/** Host checks for the disposable CPU trial. No audio, models or Android device required. */
final class StudioSchedulesTest {
    private static void check(boolean value, String message) {
        if (!value) throw new AssertionError(message);
    }

    private static void reject(boolean time, int workers, int layer, long ns) {
        try {
            Studio.graph(time, workers, layer, ns);
            throw new AssertionError("Expected bad layer or pool to be rejected");
        } catch (IOException expected) {}
    }

    public static void main(String[] args) throws Exception {
        int temporal = Integer.parseInt(args[0]), frequency = Integer.parseInt(args[1]);
        Studio.mode = "w" + temporal + (temporal == frequency ? "" : "f" + frequency);
        Method choose = Studio.class.getDeclaredMethod("config", int.class);
        choose.setAccessible(true);
        NativeExecutionPolicy.Config t = (NativeExecutionPolicy.Config)choose.invoke(null, 8);
        NativeExecutionPolicy.Config f = NativeExecutionPolicy.parallelFrequency(Studio.frequency(t.temporalWorkers));
        check(t.temporalWorkers == temporal && f.temporalWorkers == frequency, "Wrong pool");
        check(t.timeBatch == 1 && f.timeBatch == 16, "Changed batch size");
        check(Studio.intra(t.intraThreads)==1 && Studio.intra(f.intraThreads)==1, "Not single threaded");
        check(Studio.intra(4)==4 && Studio.spin().equals("0"), "Changed head/front control");
        reject(true, temporal + 1, 0, 1);
        reject(false, frequency + 1, 0, 1);
        reject(false, frequency, 0, 0);
        reject(true, temporal, 1, 1);
        NativeInferenceProfile p = new NativeInferenceProfile();
        for (int layer=0;layer<12;layer++) {
            String block="block-" + (layer<10?"0":"") + layer;
            p.noteSchedulerConfiguration("temporal", t.id());
            p.addSessionInit(block + "-time", 1L);
            Studio.graph(true, temporal, layer, 1);
            reject(true, temporal, layer, 1);
            p.noteSchedulerConfiguration("frequency", f.id());
            p.addSessionInit(block + "-frequency", 1L);
            Studio.graph(false, frequency, layer, 1);
            reject(false, frequency, layer, 1);
        }
        String summary = p.finish("completed").records()[0];
        String[] words = {"Four","Six","Eight"};
        for (int i=0;i<3;i++) {
            check(summary.contains(" temporal"+words[i]+"WorkerSessionCount="+(temporal==4+2*i?12:0)+" "), "Temporal profile");
            check(summary.contains(" frequency"+words[i]+"WorkerSessionCount="+(frequency==4+2*i?12:0)+" "), "Frequency profile");
        }
        System.out.println("PASS " + Studio.mode);
    }
}

package com.cyberbasslord.lightforge;

import android.content.Context;
import java.io.File;
import java.nio.file.Files;
import java.util.Arrays;
import java.util.Base64;
import java.util.UUID;
import org.json.JSONObject;

/** Host adapter for the production task. Each invocation is one cold job. */
public final class EnsembleBench {
    public static void main(String[] args) throws Exception {
        File work = new File(args[0]);
        String owner = UUID.randomUUID().toString();
        int threads = Integer.parseInt(args[1]);
        boolean paired = threads != 0;
        Context context = new Context(new File(work, "state"), new File("web"));
        try (NativeMdxTask task = new NativeMdxTask(context, owner, () -> threads)) {
            if (!new JSONObject(task.availability(owner)).getBoolean("available"))
                throw new AssertionError("MDX unavailable");
            int passes = 0;
            for (int i = 0; i < (paired ? 1 : 2); i++) {
                byte[] raw = Files.readAllBytes(new File(work,"input"+i).toPath());
                String token = new JSONObject(task.begin(owner, raw.length)).getString("token");
                for (int at = 0; at < raw.length; at += 49152) {
                    byte[] chunk = Arrays.copyOfRange(raw, at, Math.min(raw.length,at+49152));
                    task.append(owner, token, Base64.getEncoder().encodeToString(chunk));
                }
                if (paired) task.runEnsemble(owner,token);
                else task.run(owner,token);
                JSONObject status;
                long start = System.nanoTime();
                do {
                    Thread.sleep(10);
                    status = new JSONObject(task.status(owner,token));
                    if (System.nanoTime() - start > 600_000_000_000L) throw new AssertionError("Timeout");
                } while ("running".equals(status.getString("state")));
                if (!"completed".equals(status.getString("state"))) throw new AssertionError(status);
                passes += paired ? 2 : 1;
                if (status.getInt("completedPasses") != passes) throw new AssertionError(status);
                Files.copy(task.result(owner,token).toPath(), new File(work,"output"+i).toPath());
            }
            task.releaseIdle(owner);
        }
    }
}

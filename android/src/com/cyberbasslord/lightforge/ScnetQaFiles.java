package com.cyberbasslord.lightforge;

import android.content.Context;
import android.util.JsonReader;
import android.util.JsonToken;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.StringReader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.LinkOption;
import java.nio.file.StandardCopyOption;
import java.nio.file.attribute.BasicFileAttributes;
import java.util.HashSet;

/** QA-only, fixed app-specific paths. Neither an Intent nor JS can select a path. */
final class ScnetQaFiles {
    private static final int MAX_REPORT = 256 * 1024;

    private static File file(Context app, String name) throws IOException {
        if (!ScnetService.PACKAGE.equals(app.getPackageName())) throw new IOException("QA unavailable");
        File directory = app.getExternalFilesDir(null);
        if (directory == null || Files.isSymbolicLink(directory.toPath())) throw new IOException("QA files unavailable");
        File file = new File(directory.getCanonicalFile(), name);
        if (Files.isSymbolicLink(file.toPath())) throw new IOException("Invalid QA file");
        return file;
    }

    // Android may allow a shell-created marker to be deleted but deny an
    // app access to its bytes. Create the empty slot as the actual app UID.
    // A test runner can write those bytes in place without changing ownership.
    static void prepare(Context app) {
        try {
            File tag = file(app, "benchmark.prepare");
            if (!Files.isRegularFile(tag.toPath(), LinkOption.NOFOLLOW_LINKS) || !tag.delete()) return;
            file(app, "fixture.wav").createNewFile(); // never truncate an existing input
        } catch (IOException | RuntimeException ignored) { /* runner checks the slot */ }
    }

    static boolean repeat(Context app) { return consume(app, "benchmark.repeat"); }

    static boolean phrase(Context app) { return consume(app, "benchmark.phrase"); }

    private static boolean consume(Context app, String name) {
        try {
            File tag = file(app, name);
            return Files.isRegularFile(tag.toPath(), LinkOption.NOFOLLOW_LINKS) && tag.delete();
        } catch (IOException | RuntimeException unavailable) { return false; }
    }

    static boolean requested(Context app) {
        try {
            File tag = file(app, "benchmark.request");
            if (!Files.isRegularFile(tag.toPath(), LinkOption.NOFOLLOW_LINKS)) return false;
            Files.deleteIfExists(file(app, "benchmark-result.json").toPath());
            return tag.delete();
        } catch (IOException | RuntimeException failure) { return false; }
    }

    static InputStream fixture(Context app) throws IOException {
        File input = file(app, "fixture.wav");
        BasicFileAttributes attrs = Files.readAttributes(input.toPath(), BasicFileAttributes.class,
            LinkOption.NOFOLLOW_LINKS);
        if (!attrs.isRegularFile() || attrs.size() < 44 || attrs.size() > 128L * 1024 * 1024)
            throw new IOException("Expected a QA WAV file up to 128 MiB");
        return Files.newInputStream(input.toPath(), LinkOption.NOFOLLOW_LINKS);
    }

    static boolean report(Context app, String json) {
        if (json == null || json.length() > MAX_REPORT) return false;
        File temp = null;
        try {
            byte[] data = json.getBytes(StandardCharsets.UTF_8);
            if (data.length > MAX_REPORT) return false;
            try (JsonReader reader = new JsonReader(new StringReader(json))) {
                if (reader.peek() != JsonToken.BEGIN_OBJECT || !valid(reader, 0)
                        || reader.peek() != JsonToken.END_DOCUMENT) return false;
            }
            File result = file(app, "benchmark-result.json");
            temp = File.createTempFile(".benchmark-", ".tmp", result.getParentFile());
            try (FileOutputStream out = new FileOutputStream(temp)) {
                out.write(data);
                out.getFD().sync();
            }
            Files.move(temp.toPath(), result.toPath(), StandardCopyOption.ATOMIC_MOVE,
                StandardCopyOption.REPLACE_EXISTING);
            return true;
        } catch (IOException | RuntimeException failure) { return false; }
        finally { if (temp != null) temp.delete(); }
    }

    private static boolean valid(JsonReader reader, int depth) throws IOException {
        if (depth > 12) return false;
        switch (reader.peek()) {
            case BEGIN_OBJECT:
                reader.beginObject();
                HashSet<String> keys = new HashSet<>();
                while (reader.hasNext()) {
                    String key = reader.nextName();
                    if (!key.matches("[A-Za-z][A-Za-z0-9_]{0,47}") || !keys.add(key)
                            || !valid(reader, depth + 1)) return false;
                }
                reader.endObject();
                return true;
            case BEGIN_ARRAY:
                reader.beginArray();
                while (reader.hasNext()) {
                    if (reader.peek() != JsonToken.NUMBER || !Double.isFinite(reader.nextDouble())) return false;
                }
                reader.endArray();
                return true;
            case STRING: return reader.nextString().matches("[0-9a-fA-F]{64}");
            case NUMBER: return Double.isFinite(reader.nextDouble());
            case BOOLEAN: reader.nextBoolean(); return true;
            case NULL: reader.nextNull(); return true;
            default: return false;
        }
    }
}

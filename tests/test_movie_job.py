"""Compile the real snapshot store and launch bridge with a test Activity and service."""
import os
from pathlib import Path
import subprocess
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
TOOLS = Path(os.environ.get("LIGHTFORGE_TOOLCHAIN_DIR", ROOT.parent / "toolchain"))
JAVA = Path(os.environ.get("LIGHTFORGE_JAVA_HOME", TOOLS / "jdk17")) / "bin"
DEPS = (TOOLS / "test-json.jar", TOOLS / "android-sdk/platforms/android-35/android.jar")

STUBS = {
    "Activity.java": """package android.app;
        public final class Activity {
            public java.io.File files;
            public java.io.File getFilesDir(){return files;}
            public android.content.Context getApplicationContext(){return null;}
            public void runOnUiThread(Runnable task){task.run();}
            public int checkSelfPermission(String name){return 0;}
            public void requestPermissions(String[] names,int request){}
        }""",
    "Build.java": """package android.os;
        public final class Build {public static final class VERSION {public static int SDK_INT=35;}}""",
    "MovieRenderService.java": """package com.cyberbasslord.lightforge;
        final class MovieRenderService {
            static boolean refuse;
            static void start(android.content.Context context,String id){
                if(MovieJob.current(id)==null)throw new AssertionError("Missing launch");
                if(refuse)throw new IllegalStateException();
            }
        }""",
}


class MovieJobTests(unittest.TestCase):
    @unittest.skipUnless((JAVA / "javac").is_file() and all(p.is_file() for p in DEPS), "Host Android and JSON dependencies required")
    def test_editor_lifetime_and_snapshot_recovery(self):
        source = ROOT / "android/src/com/cyberbasslord/lightforge"
        classes = ("MovieJob", "MovieJobBridge", "AnalysisJobStore", "ProjectStore", "DiagnosticJobSummary",
                   "NativeInferenceProfile", "AudioImporter", "WavConverter")
        with tempfile.TemporaryDirectory(prefix="lightforge-job-") as temp:
            work = Path(temp)
            for name, body in STUBS.items():
                (work / name).write_text(body, encoding="utf-8")
            sources = [source / (name + ".java") for name in classes]
            sources += [work / name for name in STUBS] + [ROOT / "tests/MovieJobTest.java"]
            cp = os.pathsep.join(map(str, (work, *DEPS)))
            subprocess.run([str(JAVA / "javac"), "--release", "8", "-cp", cp, "-encoding", "UTF-8",
                            "-d", temp, *map(str, sources)], check=True, timeout=90)
            # Deliberately leave a staged project and open job behind, just
            # as Android would when the whole app process dies during export.
            for phase in ("interrupt", "recover", "receipt"):
                subprocess.run([str(JAVA / "java"), "-cp", cp, "com.cyberbasslord.lightforge.MovieJobTest",
                                temp, phase], check=True, timeout=45)


if __name__ == "__main__":
    unittest.main()

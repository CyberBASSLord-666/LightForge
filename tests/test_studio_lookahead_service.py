"""Run the production bound service with synchronous fake Android IPC and controllable JNI."""
import hashlib
import json
import os
from pathlib import Path
import subprocess
import tempfile
import unittest

if __package__:
    from .studio_lookahead_ipc import write_stubs
else:
    from studio_lookahead_ipc import write_stubs

ROOT = Path(__file__).resolve().parents[1]
TOOLS = Path(os.environ.get("LIGHTFORGE_TOOLCHAIN_DIR", ROOT.parent / "toolchain"))
JAVA = Path(os.environ.get("LIGHTFORGE_JAVA_HOME", TOOLS / "jdk17")) / "bin"
JSON_JAR = TOOLS / "test-json.jar"

BOUND_SERVICE = {
    'android/os/Build.java': 'package android.os; public class Build { public static class VERSION {public static int SDK_INT=35;} }',
    'android/content/Context.java': '''
        package android.content;
        import java.io.*;
        public class Context {
            public static File root;
            public Context getApplicationContext(){return this;}
            public File getCacheDir(){return new File(root,"cache");}
            public File getFilesDir(){return new File(root,"files");}
            public String getPackageName(){return "com.cyberbasslord.lightforge";}
            public <T> T getSystemService(Class<T> type){return type.cast(new android.app.ActivityManager());}
            public Context getPackageManager(){return this;}
            public Context getPackageInfo(String name,int flags){return this;}
            public int versionCode=1;
            public Context getAssets(){return this;}
            public InputStream open(String path)throws IOException{return new FileInputStream(new File(root,path));}
        }
    ''',
    'android/content/ContextWrapper.java': '''
        package android.content;
        public class ContextWrapper extends Context { public ContextWrapper(Context application){} }
    ''',
    'android/app/ActivityManager.java': '''
        package android.app;
        public class ActivityManager {
            public static class MemoryInfo {
                public long totalMem=8L<<30,availMem=5L<<30,threshold=1L<<30;
                public boolean lowMemory;
            }
            public void getMemoryInfo(MemoryInfo info){}
        }
    ''',
    'android/app/Service.java': '''
        package android.app;
        import android.content.*;
        public abstract class Service extends Context {
            public static final int TRIM_MEMORY_RUNNING_LOW=10,TRIM_MEMORY_UI_HIDDEN=20;
            public abstract android.os.IBinder onBind(Intent intent);
            public boolean onUnbind(Intent intent){return false;}
            public void onDestroy(){}
            public void onLowMemory(){}
            public void onTrimMemory(int level){}
        }
    '''
}


class StudioLookaheadServiceTest(unittest.TestCase):
    @unittest.skipUnless((JAVA / "javac").is_file() and JSON_JAR.is_file(), "Host JDK and pinned test JSON required")
    def test_bound_worker_lifecycle(self):
        with tempfile.TemporaryDirectory(prefix="studio-service-") as temp:
            work = Path(temp)
            sources = write_stubs(work, BOUND_SERVICE)
            sources += [ROOT / "android/src/com/cyberbasslord/lightforge" / (name + ".java") for name in
                        ("StudioLookaheadService", "StudioLookaheadFiles", "NativeRuntimeGuard", "NativeInferenceProfile")]
            sources.append(ROOT / "tests/StudioLookaheadServiceTest.java")
            subprocess.run([str(JAVA / "javac"), "--release", "8", "-encoding", "UTF-8", "-d", temp,
                            "-cp", str(JSON_JAR), *map(str, sources)], timeout=60, check=True)
            names = ['front.onnx', 'head-0.onnx', 'head-1.onnx'] + [
                f'block-{n:02}-{axis}.onnx' for n in range(12) for axis in ('time', 'frequency')]
            manifest = json.dumps({"files": {name: {"bytes": 1} for name in names}}).encode()
            fixture = work / "analysis/models/deux/manifest.json"
            fixture.parent.mkdir(parents=True)
            fixture.write_bytes(manifest)
            graphs = work / "cache/native-deux" / hashlib.sha256(manifest).hexdigest()
            graphs.mkdir(parents=True)
            for name in names:
                (graphs / name).write_bytes(b'x')
            project = work / "files/project"
            project.mkdir(parents=True)
            (project / "audio.wav").touch()
            result = subprocess.run([str(JAVA / "java"), "-cp", os.pathsep.join((temp, str(JSON_JAR))),
                                     "com.cyberbasslord.lightforge.StudioLookaheadServiceTest", temp],
                                    capture_output=True, text=True, timeout=45)
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            self.assertIn("PASS: Studio worker lifecycle", result.stdout)


if __name__ == "__main__":
    unittest.main()

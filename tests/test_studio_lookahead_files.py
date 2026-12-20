"""Run the actual isolated model and output cache with small local test files."""
import os
from pathlib import Path
import subprocess
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
TOOLS = Path(os.environ.get("LIGHTFORGE_TOOLCHAIN_DIR", ROOT.parent / "toolchain"))
JAVA = Path(os.environ.get("LIGHTFORGE_JAVA_HOME", TOOLS / "jdk17")) / "bin"
JSON_JAR = TOOLS / "test-json.jar"


class StudioLookaheadFilesTest(unittest.TestCase):
    @unittest.skipUnless((JAVA / "javac").is_file() and JSON_JAR.is_file(), "Host JDK and pinned test JSON required")
    def test_worker_uses_hard_links_and_owns_only_its_private_outputs(self):
        with tempfile.TemporaryDirectory(prefix="studio-files-") as work:
            subprocess.run([str(JAVA / "javac"), "--release", "8", "-encoding", "UTF-8", "-d", work,
                            "-cp", str(JSON_JAR),
                            str(ROOT / "android/src/com/cyberbasslord/lightforge/StudioLookaheadFiles.java"),
                            str(ROOT / "tests/StudioLookaheadFilesTest.java")], timeout=60, check=True)
            result = subprocess.run([str(JAVA / "java"), "-cp", os.pathsep.join((work, str(JSON_JAR))),
                                     "com.cyberbasslord.lightforge.StudioLookaheadFilesTest", work],
                                    capture_output=True, text=True, timeout=30)
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            self.assertIn("PASS: Studio worker file isolation", result.stdout)


if __name__ == "__main__":
    unittest.main()

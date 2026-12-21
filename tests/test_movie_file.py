"""Host regression for the Android movie and calibration destination."""
import os
from pathlib import Path
import subprocess
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
TOOLS = Path(os.environ.get('LIGHTFORGE_TOOLCHAIN_DIR', ROOT.parent / 'toolchain'))
JAVA = Path(os.environ.get('LIGHTFORGE_JAVA_HOME', TOOLS / 'jdk17')) / 'bin'


class MovieFileTest(unittest.TestCase):
    @unittest.skipUnless((JAVA / 'javac').is_file(), 'Host JDK required')
    def test_staging_cancellation_and_verified_copy(self):
        sources = [ROOT / 'android/src/com/cyberbasslord/lightforge/MovieFile.java',
                   ROOT / 'tests/MovieFileTest.java']
        with tempfile.TemporaryDirectory(prefix='lightforge-movie-') as work:
            cache = Path(work) / 'cache'
            cache.mkdir()
            subprocess.run([str(JAVA / 'javac'), '--release', '8', '-encoding', 'UTF-8', '-d', work,
                            *map(str, sources)], check=True, timeout=60)
            subprocess.run([str(JAVA / 'java'), '-cp', work,
                            'com.cyberbasslord.lightforge.MovieFileTest', str(cache)],
                           check=True, timeout=60)


if __name__ == '__main__':
    unittest.main()

"""Exercise the production Studio lookahead client with controlled messages and clocks."""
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
TOOLS = Path(os.environ.get('LIGHTFORGE_TOOLCHAIN_DIR', ROOT.parent / 'toolchain'))
JAVA = Path(os.environ.get('LIGHTFORGE_JAVA_HOME', TOOLS / 'jdk17')) / 'bin'
JSON = TOOLS / 'test-json.jar'


class StudioLookaheadClientTest(unittest.TestCase):
    @unittest.skipUnless((JAVA / 'javac').is_file() and JSON.is_file(), 'Host JDK and test JSON required')
    def test_client_scheduling_and_ipc(self):
        with tempfile.TemporaryDirectory(prefix='lightforge-studio-client-') as temporary:
            work = Path(temporary)
            classes = work / 'classes'
            classes.mkdir()
            sources = write_stubs(work / 'host')
            sources += [ROOT / f'android/src/com/cyberbasslord/lightforge/{name}.java'
                        for name in ('StudioLookahead', 'StudioLookaheadFiles', 'StudioPairPolicy',
                                     'NativeInferenceProfile')]
            sources.append(ROOT / 'tests/StudioLookaheadClientTest.java')
            compiled = subprocess.run([str(JAVA / 'javac'), '--release', '8', '-encoding', 'UTF-8',
                                       '-cp', str(JSON), '-d', str(classes), *map(str, sources)],
                                      capture_output=True, text=True, timeout=60)
            self.assertEqual(compiled.returncode, 0, compiled.stdout + compiled.stderr)
            result = subprocess.run([str(JAVA / 'java'), '-cp', os.pathsep.join([str(classes), str(JSON)]),
                                     'com.cyberbasslord.lightforge.StudioLookaheadClientTest', str(work)],
                                    capture_output=True, text=True, timeout=30)
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            self.assertIn('Studio client checks passed', result.stdout)


if __name__ == '__main__':
    unittest.main()

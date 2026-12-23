"""Check the Advanced QA trust boundary without downloads, a device or Gradle."""
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / 'android/src/com/cyberbasslord/lightforge/ScnetInput.java'


class ScnetInputTests(unittest.TestCase):
    def test_installed_graph_identity(self):
        manifest = json.loads((ROOT / 'play/scnet.json').read_text())
        java = SOURCE.read_text()
        self.assertIn(f'MODEL_SHA256 = "{manifest["sha256"]}"', java)
        self.assertIn(f'MODEL_BYTES = {manifest["bytes"]};', java)

    @unittest.skipUnless(shutil.which('javac') and shutil.which('java'), 'JDK required')
    def test_file_identity_window_limits_and_verified_model(self):
        with tempfile.TemporaryDirectory() as temporary:
            subprocess.run(['javac', '--release', '8', '-d', temporary, SOURCE, SOURCE.with_name('ScnetEventCache.java'),
                            ROOT / 'play/tests/native/ScnetInputTest.java'], check=True, timeout=45)
            graph = next((path for path in (ROOT / 'play/build').glob('staged-*/assets/providers/scnet.int8.onnx')
                          if path.is_file()), None)
            subprocess.run(['java', '-cp', temporary, 'com.cyberbasslord.lightforge.ScnetInputTest',
                            temporary, *([graph] if graph else [])], check=True, timeout=45)

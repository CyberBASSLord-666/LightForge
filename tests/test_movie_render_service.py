"""Check background movie service boundaries and the packaged runner dependencies."""
import os
from pathlib import Path
import re
import subprocess
import tempfile
import unittest
from urllib.parse import urljoin
import xml.etree.ElementTree as ET


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'android/src/com/cyberbasslord/lightforge'
TOOLS = Path(os.environ.get('LIGHTFORGE_TOOLCHAIN_DIR', ROOT.parent / 'toolchain'))
JAVA = Path(os.environ.get('LIGHTFORGE_JAVA_HOME', TOOLS / 'jdk17')) / 'bin'
ANDROID = '{http://schemas.android.com/apk/res/android}'


class MovieRenderServiceTest(unittest.TestCase):
    def test_private_service_outlives_editor_without_screen_or_network_access(self):
        manifest = ET.parse(ROOT / 'android/AndroidManifest.xml').getroot()
        services = [s for s in manifest.findall('application/service')
                    if s.get(ANDROID + 'name') == '.MovieRenderService']
        self.assertEqual(len(services), 1)
        service = services[0]
        self.assertEqual(service.get(ANDROID + 'exported'), 'false')
        self.assertEqual(service.get(ANDROID + 'stopWithTask'), 'false')
        self.assertIsNone(service.get(ANDROID + 'process'))
        self.assertEqual(set(service.get(ANDROID + 'foregroundServiceType').split('|')),
                         {'mediaProcessing', 'dataSync'})
        permissions = {p.get(ANDROID + 'name') for p in manifest.findall('uses-permission')}
        for permission in ('INTERNET', 'FOREGROUND_SERVICE_MEDIA_PROJECTION',
                           'SYSTEM_ALERT_WINDOW', 'WRITE_EXTERNAL_STORAGE'):
            self.assertNotIn('android.permission.' + permission, permissions)
        source = (SOURCE / 'MovieRenderService.java').read_text()
        self.assertIn('AppResources.trustedOrigin(uri)', source)
        self.assertIn('VIRTUAL_DISPLAY_FLAG_OWN_CONTENT_ONLY', source)
        self.assertNotIn('VIRTUAL_DISPLAY_FLAG_AUTO_MIRROR', source)
        self.assertNotIn('VIRTUAL_DISPLAY_FLAG_PUBLIC', source)
        self.assertNotIn('setKeepScreenOn', source)

    @unittest.skipUnless((JAVA / 'javac').is_file(), 'Host JDK required')
    def test_runner_paths_cancel_ownership_and_watchdog(self):
        html = (ROOT / 'web/movie-runner.html').read_text()
        assets = [urljoin('/movie-runner.html', path) for path in re.findall(r'<script[^>]+src="([^"]+)"', html)]
        worker = (ROOT / 'web/engine/worker.js').read_text()
        imports = re.search(r'importScripts\(([^)]+)\)', worker).group(1)
        assets.extend(urljoin('/engine/worker.js', path) for path in re.findall(r"'([^']+)'", imports))
        assets.extend(['/engine/worker.js', '/preview/models/highland.glb',
                       '/preview/models/studio-environment.rgba16f.gz'])
        self.assertIn('/movie-runner.js', assets)
        self.assertIn('/analysis/telemetry.js', assets)
        with tempfile.TemporaryDirectory(prefix='lightforge-film-') as work:
            subprocess.run([str(JAVA / 'javac'), '--release', '8', '-encoding', 'UTF-8', '-d', work,
                            str(SOURCE / 'MovieRenderPolicy.java'), str(ROOT / 'tests/MovieRenderPolicyTest.java')],
                           check=True, timeout=60)
            subprocess.run([str(JAVA / 'java'), '-cp', work, 'com.cyberbasslord.lightforge.MovieRenderPolicyTest',
                            *assets], check=True, timeout=60)


if __name__ == '__main__':
    unittest.main()

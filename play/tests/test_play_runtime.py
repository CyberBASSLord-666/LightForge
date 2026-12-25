import hashlib
from io import BytesIO
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch
from urllib.error import HTTPError

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'tools'))
import play_runtime as p


def failure(code):
    return HTTPError('https://example.invalid', code, 'error', {}, None)


class Provision(unittest.TestCase):
    def setUp(self):
        d = tempfile.TemporaryDirectory()
        self.addCleanup(d.cleanup)
        self.target = Path(d.name) / 'pinned'
        self.pin = dict(url=p.CENTRAL + 'artifact', bytes=3, sha256=hashlib.sha256(b'abc').hexdigest())
        for obj, method in [(p.urllib.request, 'urlopen'), (p.time, 'sleep')]:
            hook = patch.object(obj, method)
            setattr(self, method, hook.start())
            self.addCleanup(hook.stop)

    def test_rate_limit_recovers_then_rechecks_cache(self):
        self.urlopen.side_effect = [failure(429), BytesIO(b'abc'), BytesIO(b'abc')]
        p.fetch(self.pin, self.target)
        self.assertEqual(self.urlopen.call_args.args[0], p.MIRROR + 'artifact')
        p.fetch(self.pin, self.target)
        self.assertEqual(self.urlopen.call_count, 2)
        self.target.write_bytes(b'bad')
        p.fetch(self.pin, self.target)
        self.assertEqual(self.target.read_bytes(), b'abc')
        self.assertEqual(self.urlopen.call_count, 3)

    def test_corrupt_or_large_mirror_preserves_old_file(self):
        self.target.write_bytes(b'old')
        for data in (b'x', b'xyz', b'abcd'):
            self.urlopen.side_effect = [failure(503), BytesIO(data)]
            with self.assertRaises(ValueError):
                p.fetch(self.pin, self.target)
            self.assertEqual(list(self.target.parent.iterdir()), [self.target])
            self.assertEqual(self.target.read_bytes(), b'old')

    def test_bounded_retry_and_permanent_failure(self):
        for code, count in [(429, 4), (404, 1)]:
            self.urlopen.reset_mock()
            self.urlopen.side_effect = failure(code)
            with self.assertRaises(HTTPError):
                p.fetch(self.pin, self.target)
            self.assertEqual(self.urlopen.call_count, count)
            self.assertFalse(self.target.exists())

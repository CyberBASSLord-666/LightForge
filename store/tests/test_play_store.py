"""Verify offline Play listing text, art, captures and privacy of local outputs."""
import json
import os
from pathlib import Path
import shutil
import struct
import subprocess
import sys
import tempfile
import unittest
import zlib

ROOT = Path(__file__).resolve().parents[2]
STORE = ROOT / "store"
LISTING = STORE / "en-US"


class StoreTests(unittest.TestCase):
    def test_text(self):
        for name, limit in [("title", 30), ("short-description", 80), ("full-description", 4000),
                            ("icon-alt", 140), ("feature-graphic-alt", 140)]:
            with self.subTest(name=name):
                value = (LISTING / (name + ".txt")).read_text(encoding="utf-8").strip()
                self.assertTrue(value)
                self.assertLessEqual(len(value.encode("utf-16-le")) // 2, limit)
                if name != "full-description":
                    self.assertEqual(len(value.splitlines()), 1)
                self.assertNotIn("@", value)
                self.assertNotIn("LIGHTFORGE_SUPPORT_EMAIL", value)
        full = (LISTING / "full-description.txt").read_text(encoding="utf-8")
        self.assertIn("2025 Tesla Model 3 Long Range RWD", full)
        self.assertIn("flashing lights", full)
        self.assertIn("no affiliation", full)

    def check_png(self, file, width, height, color_type):
        raw = file.read_bytes()
        self.assertEqual(raw[:8], b"\x89PNG\r\n\x1a\n")
        self.assertEqual(raw[12:16], b"IHDR")
        self.assertEqual(struct.unpack(">IIBBBBB", raw[16:29]), (width, height, 8, color_type, 0, 0, 0))
        # Verify chunk checksums, transparency and row count, including truncation.
        pos = 8
        compressed = bytearray()
        while pos < len(raw):
            size, name = struct.unpack_from(">I4s", raw, pos)
            end = pos + 8 + size
            payload = raw[pos + 8:end]
            self.assertEqual(zlib.crc32(raw[pos + 4:end]), struct.unpack_from(">I", raw, end)[0])
            if name == b"IDAT":
                compressed.extend(payload)
            if color_type == 2:
                self.assertNotEqual(name, b"tRNS")
            pos = end + 4
        self.assertEqual(name, b"IEND")
        data = zlib.decompress(compressed)
        self.assertEqual(len(data), height * (1 + width * (4 if color_type == 6 else 3)))

    def test_artwork(self):
        icon = LISTING / "icon.png"
        self.check_png(icon, 512, 512, 6)
        self.assertLessEqual(icon.stat().st_size, 1024 * 1024)
        self.check_png(LISTING / "feature-graphic.png", 1024, 500, 2)

    def test_phone_previews(self):
        previews = list((STORE / "browser-captures").glob("*.png"))
        self.assertGreaterEqual(len(previews), 4)
        self.assertLessEqual(len(previews), 8)
        for file in previews:
            with self.subTest(name=file.name):
                self.assertLessEqual(file.stat().st_size, 8_000_000)
                self.check_png(file, 1080, 1920, 2)

    def test_private_listing(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            (root / "tools").mkdir()
            script = root / "tools/play_store_listing.py"
            shutil.copyfile(ROOT / "tools/play_store_listing.py", script)
            shutil.copytree(LISTING, root / "store/en-US")
            target = root / "build/play-store/en-US/listing.json"

            def generate(address):
                env = {**os.environ, "LIGHTFORGE_SUPPORT_EMAIL": address}
                return subprocess.run([sys.executable, str(script)], env=env, capture_output=True, text=True)

            for bad in ["", "invalid", "broken@example.org\nBcc: other@example.org"]:
                result = generate(bad)
                self.assertNotEqual(result.returncode, 0)
                self.assertNotIn("broken@", result.stdout + result.stderr)
                self.assertFalse(target.exists())
            for alias in ["publisher+support@example.org", "other.address+lightforge@example.org"]:
                result = generate(alias)
                self.assertEqual(result.returncode, 0, result.stderr)
                self.assertNotIn(alias, result.stdout + result.stderr)
                data = json.loads(target.read_text(encoding="utf-8"))
                self.assertEqual(data["contactEmail"], alias)
                self.assertEqual(data["title"], "LightForge")
                if os.name == "posix":
                    self.assertEqual(target.stat().st_mode & 0o777, 0o600)
            self.assertEqual(list(target.parent.iterdir()), [target])
            existing = target.read_bytes()
            result = subprocess.run([sys.executable, str(script), "--quick-only"],
                                    env={**os.environ, "LIGHTFORGE_SUPPORT_EMAIL": alias},
                                    capture_output=True, text=True)
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertNotIn(alias, result.stdout + result.stderr)
            self.assertEqual(target.read_bytes(), existing)
            quick = target.with_name("listing-quick-only.json")
            slim = json.loads(quick.read_text(encoding="utf-8"))
            self.assertEqual(slim["contactEmail"], alias)
            self.assertIn("Quick Mix", slim["fullDescription"])
            self.assertIn("flashing lights", slim["fullDescription"])
            self.assertNotRegex(slim["fullDescription"], r"Studio|Balanced|isolated|separated|stem separation")
            self.assertIn("no affiliation", slim["fullDescription"])
            if os.name == "posix":
                self.assertEqual(quick.stat().st_mode & 0o777, 0o600)


if __name__ == "__main__":
    unittest.main()

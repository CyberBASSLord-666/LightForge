#!/usr/bin/env python3
"""Assemble a private local copy of store text. No Play or mail API calls."""
from __future__ import annotations

import json
import os
import re
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DESTINATION = Path("build/play-store/en-US/listing.json")
FIELDS = {
    "title": ("title.txt", 30),
    "shortDescription": ("short-description.txt", 80),
    "fullDescription": ("full-description.txt", 4000),
    "iconAlt": ("icon-alt.txt", 140),
    "featureGraphicAlt": ("feature-graphic-alt.txt", 140),
}


def listing(root: Path, support_email: str) -> dict[str, str]:
    """Accept a simple ASCII mailbox including a Gmail plus tag. Never echo it."""
    if len(support_email) > 254 or not re.fullmatch(
        r"[A-Za-z0-9_+%-]+(?:\.[A-Za-z0-9_+%-]+)*@"
        r"(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}",
        support_email,
    ) or len(support_email.partition("@")[0]) > 64:
        raise ValueError("Set LIGHTFORGE_SUPPORT_EMAIL to the public support mailbox.")
    result = {"language": "en-US", "contactEmail": support_email}
    for field, (name, limit) in FIELDS.items():
        value = (root / "store" / "en-US" / name).read_text(encoding="utf-8").strip()
        if not value or len(value.encode("utf-16-le")) // 2 > limit:
            raise ValueError(f"Invalid text length for {name}.")
        if field != "fullDescription" and len(value.splitlines()) != 1:
            raise ValueError(f"Expected a single line in {name}.")
        result[field] = value
    return result


def write_listing(root: Path, support_email: str) -> None:
    data = listing(root, support_email)
    output = root / DESTINATION
    for folder in (root / "build", output.parent.parent, output.parent):
        if folder.is_symlink():
            raise ValueError("Private output directories must not be symlinks.")
        folder.mkdir(mode=0o700, exist_ok=True)
    with tempfile.NamedTemporaryFile(
        "w", dir=output.parent, delete=False, encoding="utf-8"
    ) as temp:
        temp_path = Path(temp.name)
        try:
            json.dump(data, temp, ensure_ascii=False, indent=2)
            temp.write("\n")
            temp.close()
            temp_path.replace(output)
        finally:
            temp_path.unlink(missing_ok=True)


if __name__ == "__main__":
    try:
        write_listing(ROOT, os.environ.get("LIGHTFORGE_SUPPORT_EMAIL", ""))
    except ValueError as exc:
        raise SystemExit(str(exc)) from None
    print(f"Private listing saved to {DESTINATION}. No network request was made.")

# Version and signing identity

`version.json` is authoritative for the release name and Android version code. Read the current values there; this document intentionally does not duplicate them.

After intentionally changing a release version, update `package.json` and its lockfile, then run `python3 tools/sync_version.py`. This generates `web/version.js`, which the application, compiler and engine read. Builds and tests use `--check` to reject stale generated metadata.

## Android signing certificates

| Release line | Public certificate SHA-256 |
| --- | --- |
| Through 2.4.3 (historical) | `7187d6aa935d5b7d2d656cb87913af95fe1ca3a4b1653036d1d8d890e2016c6b` |
| Starting with 2.4.4 | `d2c8a645083928fc4e54611af51a28bba10296192cf4109b970f6720986c87ca` |

The package stays `com.cyberbasslord.lightforge`. Version 2.4.7 uses the
same certificate as 2.4.4 through 2.4.6 and a higher version code. Keep the
official 2.4.4 through 2.4.6 app installed and choose **Update** to preserve
local projects and settings.

The change between 2.4.3 and 2.4.4 requires one fresh installation for
users on 2.4.3 or earlier. Uninstalling deletes local projects and settings.
Download the new APK first, then [back up each show](docs/USER_GUIDE.md#move-from-243-or-earlier)
before uninstalling.

Keep signing credentials out of Git. Reserve `LIGHTFORGE_ALLOW_NEW_SIGNING=1` for isolated development and CI candidates. For publication, verify the exact qualified payload and the certificate pinned for that release line.

Compiled snapshot `engineVersion` describes the version that originally created its frames. Opening a legacy arrangement does not rewrite that identity. `settingsMigration` records a checksum-verified default-only upgrade, and `provenance.app` records the current app.

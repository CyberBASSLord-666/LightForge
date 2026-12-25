"""Add the Play SDK without changing the pinned SDK 35 inference experiment."""
from bootstrap_toolchain import DEST, download, install

PLATFORM = dict(
    name='platform-36_r02.zip',
    url='https://dl.google.com/android/repository/platform-36_r02.zip',
    sha256='37607369a28c5b640b3a7998868d45898ebcb777565a0e85f9acf36f29631d2e',
    size=65878410, source='android-36', target='android-sdk/platforms/android-36',
    check='android.jar',
)

if __name__ == '__main__':
    (DEST / 'downloads').mkdir(parents=True, exist_ok=True)
    install(*download(PLATFORM))

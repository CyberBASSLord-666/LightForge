"""Service movie bridge with deterministic Android storage and cancellation races."""
import os
from pathlib import Path
import subprocess
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
TOOLS = Path(os.environ.get('LIGHTFORGE_TOOLCHAIN_DIR', ROOT.parent / 'toolchain'))
JAVA = Path(os.environ.get('LIGHTFORGE_JAVA_HOME', TOOLS / 'jdk17')) / 'bin'

# Only the platform boundary is mocked. Compile and run the production bridge,
# unlinked staging file, checksum, background writer and cancellation logic.
STUBS = {
    'android.webkit.JavascriptInterface': 'public @interface JavascriptInterface {}',
    'android.net.Uri': 'public final class Uri {}',
    'android.os.Environment': 'public class Environment { public static final String DIRECTORY_DOWNLOADS="Download"; }',
    'android.database.Cursor': '''public interface Cursor extends AutoCloseable {
        boolean moveToFirst(); String getString(int index); void close();
    }''',
    'android.provider.MediaStore': '''public class MediaStore {
        public static final String VOLUME_EXTERNAL_PRIMARY="external_primary";
        public static class MediaColumns {
            public static final String DISPLAY_NAME="name", MIME_TYPE="mime", RELATIVE_PATH="path", IS_PENDING="pending";
        }
        public static class Downloads {
            private static final android.net.Uri collection=new android.net.Uri();
            public static android.net.Uri getContentUri(String volume){
                if(!VOLUME_EXTERNAL_PRIMARY.equals(volume))throw new AssertionError(volume);
                return collection;
            }
        }
    }''',
    'android.content.Context': '''public abstract class Context {
        public Context getApplicationContext(){return this;}
        public abstract java.io.File getCacheDir();
        public abstract ContentResolver getContentResolver();
    }''',
    'android.content.ContentValues': 'public class ContentValues extends java.util.HashMap<String,Object> {}',
    'android.content.ContentResolver': '''import android.net.Uri; public interface ContentResolver {
        Uri insert(Uri uri,ContentValues values);
        java.io.OutputStream openOutputStream(Uri uri,String mode);
        java.io.InputStream openInputStream(Uri uri);
        int update(Uri uri,ContentValues values,String selection,String[] args);
        int delete(Uri uri,String selection,String[] args);
        android.database.Cursor query(Uri uri,String[] columns,String selection,String[] args,String order);
    }''',
}


class MovieRenderOutputTest(unittest.TestCase):
    @unittest.skipUnless((JAVA / 'javac').is_file(), 'Host JDK required')
    def test_background_writer(self):
        src = ROOT / 'android/src/com/cyberbasslord/lightforge'
        sources = [src / 'MovieFile.java', src / 'MovieRenderOutput.java', ROOT / 'tests/MovieRenderOutputTest.java']
        with tempfile.TemporaryDirectory(prefix='lightforge-download-') as directory:
            work = Path(directory)
            for name, definition in STUBS.items():
                package, _, cls = name.rpartition('.')
                source = work / (cls + '.java')
                source.write_text(f'package {package};\n{definition}\n', encoding='utf-8')
                sources.append(source)
            cache = work / 'cache'
            cache.mkdir()
            subprocess.run([str(JAVA / 'javac'), '--release', '8', '-encoding', 'UTF-8', '-d', directory,
                            *map(str, sources)], check=True, timeout=60)
            subprocess.run([str(JAVA / 'java'), '-cp', directory,
                            'com.cyberbasslord.lightforge.MovieRenderOutputTest', str(cache)],
                           check=True, timeout=45)


if __name__ == '__main__':
    unittest.main()

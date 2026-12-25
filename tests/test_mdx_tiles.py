"""Verify the shipped MDX graph rewrite. Numerical parity has a separate real JNI gate."""
import hashlib
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
MODEL = ROOT / 'web/analysis/models/uvr-mdx-voc-ft.onnx'
SOURCE = ROOT / 'android/src/com/cyberbasslord/lightforge'
TOOLS = Path(os.environ.get('LIGHTFORGE_TOOLCHAIN_DIR', ROOT.parent / 'toolchain'))
JDK = Path(os.environ.get('LIGHTFORGE_JAVA_HOME', TOOLS / 'jdk17')) / 'bin'
JAVAC = JDK / 'javac' if (JDK / 'javac').is_file() else shutil.which('javac')
JAVA = JDK / 'java' if (JDK / 'java').is_file() else shutil.which('java')
ORIGINAL = '534b2070fcc7df514b13ef660dc8cbb328679c2374d04354a5c42bb14ecce111'
TILED = '4702373a9e648f56a5be08dacc36750a4ff8e53dea99af4ddc766eceed79f9b9'
HEIGHT = {**dict.fromkeys(('471', '473', '475', '651', '653', '655'), 256),
          **dict.fromkeys(('488', '490', '492', '632', '634', '636'), 128)}

WRITER = """
package com.cyberbasslord.lightforge;
import java.io.*;
public class WriterProbe {
    public static void main(String[] args) throws Exception {
        try { MdxTiles.write(new File(args[0]),new File(args[1]),Integer.parseInt(args[2])); }
        catch (IOException expected) { System.exit(19); }
        System.out.println(MdxTiles.SHA256+" "+MdxTiles.FOUR_TILE_SHA256);
    }
}
"""

# Exercise the real task and cache with the repository's host Android and JNI
# adapters. Capture the file handed to session creation rather than assuming
# that the presence of a tiled cache entry means it was selected for execution.
ENVIRONMENT = """
package ai.onnxruntime;
public class OrtEnvironment {
    public static OrtEnvironment getEnvironment(){return new OrtEnvironment();}
    public OrtSession createSession(String path,OrtSession.SessionOptions options){
        System.out.println(path);
        return new OrtSession();
    }
}
"""

LOAD = """
package com.cyberbasslord.lightforge;
import android.content.Context;
import java.io.File;
import java.util.Base64;
import java.util.UUID;
import org.json.JSONObject;
public class MdxLoad {
    public static void main(String[] args) throws Exception {
        ai.onnxruntime.Control.reset();
        String owner=UUID.randomUUID().toString();
        Context context=new Context(new File(args[0]),new File(args[1]));
        try(NativeMdxTask task=new NativeMdxTask(context,owner)){
            String token=new JSONObject(task.begin(owner,NativeMdxTask.INPUT_BYTES)).getString("token");
            String block=Base64.getEncoder().encodeToString(new byte[65536]);
            for(long pos=0;pos<NativeMdxTask.INPUT_BYTES;pos+=65536)task.append(owner,token,block);
            task.runEnsemble(owner,token);
            JSONObject result;
            do{
                Thread.sleep(10);
                result=new JSONObject(task.status(owner,token));
            }while("running".equals(result.getString("state")));
            if(!"completed".equals(result.getString("state")) || result.getInt("modelPasses")!=2)
                throw new AssertionError(result.toString());
            task.releaseIdle(owner);
        }
    }
}
"""


def sha(path):
    digest = hashlib.sha256()
    with path.open('rb') as stream:
        for block in iter(lambda: stream.read(256 * 1024), b''):
            digest.update(block)
    return digest.hexdigest()


def fields(data):
    """Read only the varints and length-delimited fields used by the pinned graph."""
    pos = 0

    def varint():
        nonlocal pos
        value = 0
        for shift in range(0, 64, 7):
            byte = data[pos]
            pos += 1
            value |= (byte & 127) << shift
            if byte < 128:
                return value
        raise ValueError('Invalid protobuf varint')

    result = {}
    while pos < len(data):
        key, wire = divmod(varint(), 8)
        if wire == 0:
            value = varint()
        elif wire == 2:
            size = varint()
            if pos + size > len(data):
                raise ValueError('Truncated protobuf field')
            value = data[pos:pos + size]
            pos += size
        else:
            raise ValueError('Unexpected protobuf wire type')
        result.setdefault(key, []).append(value)
    return result


def graph(path):
    # Model.graph -> Graph.node / Graph.initializer. Hash large tensors in place.
    model = fields(memoryview(path.read_bytes()))
    body = fields(model[7][0])
    nodes = {bytes(fields(node)[2][0]).decode('ascii'): bytes(node) for node in body[1]}
    params = [hashlib.sha256(tensor).digest() for tensor in body[5]]
    indices = {}
    for raw in body[5]:
        if len(raw) < 128:
            tensor = fields(raw)
            if tensor.get(2) == [7] and tensor[1] == [1]:  # INT64 vector of length one
                indices[bytes(tensor[8][0]).decode('ascii')] = tensor[7][0]
    return nodes, params, indices


def node(raw):
    item = fields(raw)
    attrs = {}
    for field in item.get(5, []):
        attr = fields(field)
        attrs[bytes(attr[1][0]).decode('ascii')] = attr.get(8, attr.get(3))
    return (bytes(item[4][0]).decode('ascii'),
            [bytes(x).decode('ascii') for x in item[1]], attrs)


@unittest.skipUnless(JAVA and JAVAC, 'Host JDK required')
class MdxTilesTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        temporary = tempfile.TemporaryDirectory(prefix='lightforge-tiles-')
        cls.addClassCleanup(temporary.cleanup)
        cls.work = Path(temporary.name)
        probe = cls.work / 'WriterProbe.java'
        probe.write_text(WRITER, encoding='utf-8')
        subprocess.run([JAVAC, '--release', '8', '-d', cls.work, SOURCE / 'MdxTiles.java', probe],
                       check=True, timeout=60)

    def write(self, src, dest, count=4, reject=False):
        result = subprocess.run([JAVA, '-Xmx16m', '-cp', self.work,
                                 'com.cyberbasslord.lightforge.WriterProbe', src, dest, str(count)],
                                capture_output=True, text=True, timeout=60)
        self.assertEqual(result.returncode, 19 if reject else 0, result.stdout + result.stderr)
        if not reject:
            self.assertEqual(result.stdout.strip(), ORIGINAL + ' ' + TILED)
        self.assertEqual(list(self.work.glob('*.partial')), [])

    def test_graph_and_every_output_row(self):
        self.assertEqual(sha(MODEL), ORIGINAL)
        dest = self.work / 'four.onnx'
        for _ in range(2):  # creation and atomic replacement
            self.write(MODEL, dest)
            self.assertEqual(sha(dest), TILED)
        source, weights, _ = graph(MODEL)
        tiled, tensors, offsets = graph(dest)
        self.assertEqual(len(weights), 220)
        self.assertEqual(tensors[-len(weights):], weights)
        self.assertEqual(len(offsets), 97)
        self.assertEqual(len(tiled), len(source) + 8 * len(HEIGHT))
        self.assertEqual({key for key, raw in source.items() if raw != tiled.get(key)}, set(HEIGHT))
        for key, height in HEIGHT.items():
            with self.subTest(output=key):
                op, inputs, attrs = node(source[key])
                self.assertEqual(op, 'Conv')
                self.assertEqual(attrs['kernel_shape'], [3, 3])
                self.assertEqual(attrs['pads'], [1, 1, 1, 1])
                op, bands, join = node(tiled[key])
                self.assertEqual((op, len(bands), join), ('Concat', 4, {'axis': [2]}))
                actual = []
                for band in bands:
                    op, args, conv = node(tiled[band])
                    self.assertEqual((op, args[1:]), ('Conv', inputs[1:]))
                    top, _, bottom, _ = conv['pads']
                    self.assertEqual(conv, {**attrs, 'pads': [top, 1, bottom, 1]})
                    op, args, _ = node(tiled[args[0]])
                    self.assertEqual((op, args[0]), ('Slice', inputs[0]))
                    start, end, axis = (offsets[x] for x in args[1:])
                    self.assertEqual(axis, 2)
                    # None represents zero padding. Internal seams retain real neighbors.
                    rows = [None] * top + list(range(start, end)) + [None] * bottom
                    self.assertEqual(len(rows), height // 4 + 2)
                    actual.extend(zip(rows, rows[1:], rows[2:]))
                full = [None] + list(range(height)) + [None]
                self.assertEqual(actual, list(zip(full, full[1:], full[2:])))

    def test_rejected_sources_preserve_prior_model(self):
        src, dest = self.work / 'copy.onnx', self.work / 'prior'
        shutil.copyfile(MODEL, src)
        dest.write_bytes(b'prior')
        self.write(src, src, reject=True)
        self.assertEqual(sha(src), ORIGINAL)
        for bad in (0, 3, 64):
            self.write(src, dest, bad, reject=True)
        # A changed weight must fail even when every patched header byte still matches.
        for offset in (5_700_000, 314):
            with src.open('r+b') as stream:
                stream.seek(offset)
                original = stream.read(1)
                stream.seek(offset)
                stream.write(bytes([original[0] ^ 1]))
            self.write(src, dest, reject=True)
            with src.open('r+b') as stream:
                stream.seek(offset)
                stream.write(original)
        src.write_bytes(b'short')
        self.write(src, dest, reject=True)
        self.assertEqual(dest.read_bytes(), b'prior')

    def test_failed_publication_removes_staging_file(self):
        dest = self.work / 'blocked'
        dest.mkdir()
        (dest / 'keep').write_bytes(b'prior')
        self.write(MODEL, dest, reject=True)
        self.assertEqual((dest / 'keep').read_bytes(), b'prior')
        self.write(MODEL, self.work / 'missing' / 'no-parent', reject=True)

    @unittest.skipUnless((TOOLS / 'test-json.jar').is_file(), 'Host Android test JSON adapter required')
    def test_native_session_selects_and_repairs_tiled_cache(self):
        env, load = self.work / 'OrtEnvironment.java', self.work / 'MdxLoad.java'
        env.write_text(ENVIRONMENT, encoding='utf-8')
        load.write_text(LOAD, encoding='utf-8')
        sources = sorted((ROOT / 'tests/native-mdx-host').rglob('*.java'))
        sources += [p for p in (ROOT / 'tests/native-mdx-lifecycle').rglob('*.java') if p.name != env.name]
        classpath = os.pathsep.join([str(self.work), str(TOOLS / 'test-json.jar')])
        subprocess.run([JAVAC, '--release', '8', '-encoding', 'UTF-8', '-d', self.work, '-cp', classpath,
                        SOURCE / 'NativeMdxTask.java', SOURCE / 'NativeRuntimeGuard.java', env, load, *sources],
                       check=True, timeout=60)

        def run():
            result = subprocess.run([JAVA, '-Xmx96m', '-cp', classpath, 'com.cyberbasslord.lightforge.MdxLoad',
                                     self.work / 'host', ROOT / 'web'], capture_output=True, text=True, timeout=90)
            self.assertEqual(result.returncode, 0, result.stderr)
            loaded = Path(result.stdout.strip())
            self.assertIn((self.work / 'host/cache').resolve(), loaded.resolve().parents)
            self.assertEqual(sha(loaded), TILED)
            return loaded

        cached = run()
        with cached.open('r+b') as stream:
            stream.write(b'broken')  # unchanged size, wrong digest
        self.assertEqual(run(), cached)
        self.assertEqual(sha(MODEL), ORIGINAL)


if __name__ == '__main__':
    unittest.main()

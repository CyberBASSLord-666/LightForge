"""Bake the Highland model's short-range indirect visibility using Blender 4.3.2.

From the repository root, run
blender -b --factory-startup --python-exit-code 1 --python tools/bake_preview_occlusion.py

Append -- --check to verify the checked-in samples without overwriting them.
The bundled GLB is already in model metres. Read its triangle indices directly
to preserve the application's vertex order, split normals and component IDs.
No Blender imports, build-time dependencies or tracing are needed on the phone.
"""
import base64
import hashlib
import json
import math
from pathlib import Path
import struct
import sys
import textwrap

from mathutils import Vector
from mathutils.bvhtree import BVHTree

ROOT = Path(__file__).resolve().parents[1] / 'web' / 'preview'
SOURCE = ROOT / 'models' / 'highland.glb'
OUTPUT = ROOT / 'src' / 'occlusion-data.js'
MODEL = 'abf813f0013428409820121b7fd40ad70dda7cd00d1a0dca25cebd16b92035ba'
SAMPLES = 96
RADIUS = .56


def group(node):
    # Trace moving clusters in their own space. A raised lid, folded mirror or
    # removed roof must never leave its closed-pose shadow on an adjacent panel.
    meta = node['extras']
    m, c = meta['sourceMesh'], meta['sourceComponent']
    low, high = (meta['normalizedBounds'][k] for k in ('min', 'max'))
    if m in (5, 7, 8):  # Transparent windows and optical covers
        return 'glass'
    if (m, c) in ((9, 11), (11, 269), (10, 2)):
        return 'left'
    if (m, c) in ((9, 15), (11, 226), (10, 3)):
        return 'right'
    if (m == 4 and c in (17, 19, 22)) or (m, c) == (14, 5):
        return 'charge'
    if '_trunk_' in node['name'] or (
            low[2] > 1.90 and low[1] > .60 and high[1] < 1.09 and m not in (9, 12)):
        return 'trunk'
    if ((m == 4 and c in (31, 32, 33)) or
            (10 <= m <= 12 and low[1] > 1.1 and low[0] > -.59 and high[0] < .59
             and low[2] > -.55 and high[2] < 1.1)):
        return 'roof'
    return 'fixed'


def components(raw):
    size, = struct.unpack_from('<I', raw, 12)
    document = json.loads(raw[20:20+size])
    binary = memoryview(raw)[28+size:]

    def read(accessor, fmt):
        entry = document['accessors'][accessor]
        view = document['bufferViews'][entry['bufferView']]
        start = view['byteOffset']
        return list(struct.iter_unpack(fmt, binary[start:start+view['byteLength']]))

    for node in document['nodes'][1:]:
        prim = document['meshes'][node['mesh']]['primitives'][0]
        pos = [Vector(p) for p in read(prim['attributes']['POSITION'], '<3f')]
        normals = [Vector(n).normalized() for n in read(prim['attributes']['NORMAL'], '<3f')]
        faces = read(prim['indices'], '<3H')
        meta = node['extras']
        m, c = meta['sourceMesh'], meta['sourceComponent']
        if (m, c) == (11, 117):  # Match the recessed hood liner in highland-rig.
            for p in pos:
                p.y -= .025
        if (m, c) == (12, 17):
            # The headliner separates from this shell in the cabin cutaway.
            def keep(face):
                p = sum((pos[i] for i in face), Vector()) / 3
                return not (abs(p.x) < .575 and p.y > 1.15 and -.6 < p.z < 1.12)
            faces = [face for face in faces if keep(face)]
        yield group(node), m, c, pos, normals, faces


def scene(parts):
    # Include the preview floor for tire contact. Rebuild the other BVHs only
    # once, not per component. Transparent surfaces neither cast nor receive.
    vertices = {'fixed': [(-8, -.006, -8), (8, -.006, -8), (8, -.006, 8), (-8, -.006, 8)]}
    triangles = {'fixed': [(0, 1, 2), (0, 2, 3)]}
    for key, _, _, positions, _, faces in parts:
        if key == 'glass':
            continue
        points = vertices.setdefault(key, [])
        start = len(points)
        points.extend(positions)
        triangles.setdefault(key, []).extend((a+start, b+start, c+start) for a, b, c in faces)
    return {key: BVHTree.FromPolygons(points, triangles[key], all_triangles=True)
            for key, points in vertices.items()}


def hemisphere():
    # Deterministic cosine-weighted Fibonacci disk, lifted to the hemisphere.
    for i in range(SAMPLES):
        angle = i * math.pi * (3 - math.sqrt(5))
        radius = math.sqrt((i + .5) / SAMPLES)
        yield radius * math.cos(angle), radius * math.sin(angle), math.sqrt(1 - radius*radius)


def trace(tree, position, normal, rays):
    tangent = normal.orthogonal().normalized()
    bitangent = normal.cross(tangent)
    origin = position + normal * .0015
    blocked = 0.
    for x, y, z in rays:
        distance = tree.ray_cast(origin, tangent*x + bitangent*y + normal*z, RADIUS)[3]
        if distance is not None:
            # Favor close contact and taper distant occluders to zero.
            blocked += (1 - distance/RADIUS) ** 2
    return blocked / SAMPLES


def bake():
    raw = SOURCE.read_bytes()
    if hashlib.sha256(raw).hexdigest() != MODEL:
        raise ValueError('Highland GLB changed. Recheck component and motion groups first.')
    parts = list(components(raw))
    trees = scene(parts)
    rays = tuple(hemisphere())
    tag, values, cache = 0, [], {}
    for key, m, c, positions, normals, _ in parts:
        for field in (m, c, len(positions)):
            tag = (tag*33 + field) & 0xffffffff
        for p, n in zip(positions, normals):
            if key == 'glass' or n.length_squared < .99:
                values.append(0)
                continue
            # Shared vertices can have separate UVs at the same shading normal.
            sample = key, tuple(p), tuple(n)
            if sample not in cache:
                cache[sample] = trace(trees[key], p, n, rays)
            values.append(round(15 * cache[sample]))
    print(f'{len(values)} vertices, {len(cache)*SAMPLES:,} visibility rays')
    if len(values) % 2:
        raise ValueError('Visibility packing requires an even vertex count')
    packed = bytes(a | (b << 4) for a, b in zip(values[::2], values[1::2]))
    encoded = base64.b64encode(packed).decode('ascii')
    rows = '+\n'.join(f" '{chunk}'" for chunk in textwrap.wrap(encoded, 100))
    source = f"""// Generated by tools/bake_preview_occlusion.py with Blender 4.3.2.
// {MODEL}  highland.glb
// {SAMPLES} cosine-weighted rays per shading sample. Two 4-bit occlusion values per byte.
export const layout={tag};
export const packed=
{rows};
"""
    if '--check' in sys.argv:
        if OUTPUT.read_bytes() != source.encode('utf-8'):
            raise ValueError('Checked-in vehicle visibility differs from the fresh bake')
    else:
        OUTPUT.write_bytes(source.encode('utf-8'))


if __name__ == '__main__':
    bake()

"""Simplify the bundled CC0 Poly Haven scans into triangle lists for the renderer.

Run with python3, numpy and meshoptimizer. Unlike a plain decimation this keeps
UV seams closed, so rocks have no holes. Writes game_mesh.bin (close range) and
game_mesh_far.bin (distance and shadows): x,y,z, nx,ny,nz, u,v as float32,
centered in X/Z, grounded at Y=0, largest dimension 1. The outline matches the
one src/collision-maps.js was built from, so collisions do not change.
"""
import json
from pathlib import Path
import numpy as np
import meshoptimizer as mo

ROOT = Path(__file__).resolve().parents[1] / 'assets' / 'polyhaven'
TARGETS = {'rock_09': (6000, 700), 'boulder_01': (14000, 1800),
           'mountainside': (22000, 3000), 'dead_tree_trunk_02': (10000, 1400)}
TYPES = {5126: '<f4', 5123: '<u2', 5125: '<u4'}
WIDTH = {'VEC3': 3, 'VEC2': 2, 'SCALAR': 1}

for name, targets in TARGETS.items():
    folder = ROOT / name
    gltf = json.loads((folder / f'{name}.gltf').read_text())
    data = (folder / f'{name}.bin').read_bytes()

    def read(i):
        a = gltf['accessors'][i]
        v = gltf['bufferViews'][a['bufferView']]
        n = WIDTH[a['type']]
        return np.frombuffer(data, TYPES[a['componentType']], a['count'] * n,
                             v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, n)

    position, normal, uv = read(0), read(1), read(2)
    index = read(3).ravel().astype(np.uint32)
    low, high = position.min(0), position.max(0)
    size = (high - low).max()
    position = ((position - [(low[0] + high[0]) / 2, low[1], (low[2] + high[2]) / 2]) / size).astype(np.float32)
    vertices = np.hstack([position, normal, uv]).astype('<f4')
    for target, suffix in zip(targets, ('', '_far')):
        out = np.zeros(len(index), np.uint32)
        n = mo.simplify(out, index, np.ascontiguousarray(position), target_index_count=target * 3, target_error=.2)
        if n > target * 3 * 1.5 and suffix:
            # Too many UV seams to collapse. From afar the seams do not show, so
            # merge vertices by position first.
            _, first, inverse = np.unique(np.round(position, 5), axis=0, return_index=True, return_inverse=True)
            merged = first[inverse.ravel()].astype(np.uint32)[index]
            n = mo.simplify_sloppy(out, merged, np.ascontiguousarray(position), target_index_count=target * 3, target_error=.2)
        vertices[out[:n]].tofile(folder / f'game_mesh{suffix}.bin')
        print(name, suffix or '_near', len(index) // 3, '->', n // 3)

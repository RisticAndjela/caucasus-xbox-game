"""Pack baked actor poses into the indexed format the game loads.

    python tools/pack_actor.py filip    <models folder> assets/actors/filip
    python tools/pack_actor.py creature <models folder> assets/actors/creature
    python tools/pack_actor.py sheep    <models folder> assets/actors/sheep

The input is frames.bin with 12 poses of loose triangles (position, normal, uv
as float32). The output is actor.bin: for each pose, every vertex as three
float32 and four int8 (position, normal); then one uv pair of float32 per vertex;
then uint16 indices. actor.json holds the counts, the index ranges of the parts
and, for Filip, where his right hand is in each pose. Needs numpy, and meshoptimizer for
the animals.
"""
import json
import sys
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np


def read(folder):
    count = json.loads((folder / 'meta.json').read_text())['count']
    return np.fromfile(folder / 'frames.bin', '<f4').reshape(-1, count, 8)


def weld(frames):
    """Merge corners that agree in every pose."""
    corners = frames.shape[1]
    keys = [np.round(frames[0, :, 6:] * 8192)]
    for pose in frames:
        keys += [np.round(pose[:, :3] * 20000), np.round(pose[:, 3:6] * 100)]
    keys = np.ascontiguousarray(np.concatenate(keys, 1).astype(np.int32))
    _, first, index = np.unique(keys.view(f'V{keys.shape[1] * 4}').ravel(), return_index=True, return_inverse=True)
    order = np.argsort(first)  # keep neighbours in the file close together
    rank = np.empty_like(order)
    rank[order] = np.arange(len(order))
    assert index.size == corners
    return frames[:, first[order]], rank[index.ravel()]


def groups(points, index):
    """Vertex sets of the connected pieces, joined by position."""
    _, place = np.unique(np.round(points, 5), axis=0, return_inverse=True)
    place = place.ravel()
    parent = np.arange(place.max() + 1)

    def find(a):
        while parent[a] != a:
            parent[a] = parent[parent[a]]
            a = parent[a]
        return a
    for a, b, c in place[index].reshape(-1, 3):
        parent[find(a)] = find(b)
        parent[find(b)] = find(c)
    root = np.array([find(a) for a in place])
    return [np.flatnonzero(root == r) for r in np.unique(root)]


def stump(frames, index, forearm):
    """Close the empty sleeve: a shallow dome over the ring where it was cut."""
    points = np.round(frames[0, :, :3], 5)
    place = {}
    ids = np.array([place.setdefault(tuple(p), len(place)) for p in points])
    edges = Counter()
    for tri in ids[index[forearm]].reshape(-1, 3):
        for a, b in ((0, 1), (1, 2), (2, 0)):
            edges[frozenset((tri[a], tri[b]))] += 1
    near = defaultdict(list)
    for edge, uses in edges.items():
        if uses == 1 and len(edge) == 2:
            a, b = edge
            near[a].append(b)
            near[b].append(a)
    first_of = {i: k for k, i in reversed(list(enumerate(ids)))}
    top = max(near, key=lambda i: points[first_of[i], 1])
    ring, last = [top], None
    while True:
        step = [n for n in near[ring[-1]] if n != last]
        last = ring[-1]
        if step[0] == top:
            break
        ring.append(step[0])
    ring = [first_of[i] for i in ring]
    n = len(ring)
    rows = 3
    added = np.zeros((len(frames), n * rows + 1, 8), np.float32)
    rest = np.unique(index[forearm])
    for k, pose in enumerate(frames):
        edge = pose[ring, :3]
        middle = edge.mean(0)
        out = pose[rest, :3].mean(0) - middle
        out /= np.linalg.norm(out)
        for r in range(rows):
            a = r / rows * np.pi / 2
            added[k, r * n:(r + 1) * n, :3] = middle + (edge - middle) * np.cos(a) + out * .045 * np.sin(a)
            side = edge - middle
            side /= np.linalg.norm(side, axis=1, keepdims=True)
            added[k, r * n:(r + 1) * n, 3:6] = side * np.cos(a) + out * np.sin(a)
        added[k, -1, :3] = middle + out * .045
        added[k, -1, 3:6] = out
    added[:, :, 6:] = frames[0, ring[0], 6:]  # one dark spot of the sleeve
    base = frames.shape[1]
    tris = []
    for r in range(rows):
        for i in range(n):
            a, b = r * n + i, r * n + (i + 1) % n
            c, d = (a + n, b + n) if r < rows - 1 else (n * rows, n * rows)
            tris += [[a, b, d]] + ([[a, d, c]] if c != d else [])
    tris = np.array(tris)
    p = added[0, :, :3]
    facing = np.einsum('ij,ij->i', np.cross(p[tris[:, 1]] - p[tris[:, 0]], p[tris[:, 2]] - p[tris[:, 0]]), added[0, tris[:, 0], 3:6])
    if facing.sum() < 0:
        tris = tris[:, ::-1]
    return np.concatenate([frames, added], 1), (tris + base).ravel()


KEEP = {'crow': .4, 'sheep': .3, 'deer': .6, 'fox': .65,
        'wolf': .6, 'sheepdog': .6, 'raven': .45, 'goat': .6, 'bear': .6}  # share of the triangles


def thin(frames, index, keep):
    """Fewer triangles for animals that are small on the screen."""
    if keep == 1:
        return frames, index
    import meshoptimizer as mo
    points = np.ascontiguousarray(frames[8, :, :3], np.float32)
    source, out = index.astype(np.uint32), np.zeros(len(index), np.uint32)
    size = mo.simplify(out, source, points, target_index_count=int(len(index) * keep) // 3 * 3, target_error=.02)
    used, index = np.unique(out[:size], return_inverse=True)
    return frames[:, used], index.ravel()


def close_right_hand(frames, index, rest_pose=8):
    """Curl the right fingers round a hilt. Returns the grip in each pose:
    its centre, then the direction of the blade, then out of the palm."""
    rest = frames[rest_pose, :, :3].astype(np.float64)
    hand = next(g for g in groups(rest, index) if rest[g, 0].mean() < -.2 and .7 < rest[g, 1].mean() < 1.25)
    points = rest[hand]
    top, tip = points[points[:, 1].argmax()], points[points[:, 1].argmin()]
    lower = points[np.linalg.norm(points - tip, axis=1) < .2]
    _, _, axes = np.linalg.svd(lower - lower.mean(0), full_matrices=False)
    along = axes[0] * np.sign(axes[0] @ (tip - top))
    palm = axes[2] * np.sign(axes[2][0])  # the palm is turned to his thigh
    across = np.cross(palm, along)
    if across[2] < 0:
        across = -across  # the blade leaves the hand on the side of the thumb
    far = points @ along
    knuckles = far.max() - .092
    # A bend with this radius wraps the fingers once round the hilt.
    radius, limit = .026, np.radians(215)
    middle = points[(far > knuckles - .03) & (far < knuckles)]
    base = middle @ palm
    level = (base.max() + base.min()) / 2
    past = np.maximum(far - knuckles, 0)
    turn = np.minimum(past / radius, limit)
    left = past - turn * radius
    high = points @ palm - level
    reach = radius - high
    new_far = np.where(past > 0, knuckles + reach * np.sin(turn) + left * np.cos(turn), far)
    new_high = np.where(past > 0, radius - reach * np.cos(turn) + left * np.sin(turn), high)
    curled = points + np.outer(new_far - far, along) + np.outer(new_high - high, palm)
    normals = frames[rest_pose, hand, 3:6].astype(np.float64)
    n_far, n_high = normals @ along, normals @ palm
    normals += np.outer(n_far * np.cos(turn) - n_high * np.sin(turn) - n_far, along)
    normals += np.outer(n_far * np.sin(turn) + n_high * np.cos(turn) - n_high, palm)
    centre = along * knuckles + palm * (level + radius) + across * (middle @ across).mean()
    grips, start = [], points.mean(0)
    for pose in frames:
        now = pose[hand, :3].astype(np.float64)
        u, _, v = np.linalg.svd((points - start).T @ (now - now.mean(0)))
        turned = (u * [1, 1, np.sign(np.linalg.det(u @ v))]) @ v
        pose[hand, :3] = (curled - start) @ turned + now.mean(0)
        pose[hand, 3:6] = normals @ turned
        grip = np.stack([(centre - start) @ turned + now.mean(0), across @ turned, palm @ turned])
        grips.append(np.round(grip, 4).tolist())
    return grips


def write(folder, frames, index, extra):
    folder.mkdir(parents=True, exist_ok=True)
    verts = frames.shape[1]
    assert verts < 65536
    vertex = np.dtype([('position', '<f4', 3), ('normal', 'i1', 4)])
    data = np.zeros(frames.shape[:2], vertex)
    data['position'] = frames[:, :, :3]
    normal = frames[:, :, 3:6] / np.maximum(np.linalg.norm(frames[:, :, 3:6], axis=2, keepdims=True), 1e-6)
    data['normal'][:, :, :3] = np.round(normal * 127)
    raw = data.tobytes() + frames[0, :, 6:].astype('<f4').tobytes() + index.astype('<u2').tobytes()
    (folder / 'actor.bin').write_bytes(raw)
    meta = {'vertices': verts, 'count': int(index.size), 'frames': len(frames), **extra}
    (folder / 'actor.json').write_text(json.dumps(meta) + '\n')
    print(folder, verts, 'vertices', index.size // 3, 'triangles', len(raw), 'bytes')


def main(name, models, out):
    models, out = Path(models), Path(out)
    if name == 'filip':
        frames, index = weld(read(models / 'filip'))
        parts = json.loads((models / 'filip' / 'meta.json').read_text())['parts']
        body, arm = (np.arange(a, a + n) for a, n in (parts['body'], parts['leftForearm']))
        frames, cap = stump(frames, index, arm)
        grips = close_right_hand(frames, index)
        # Forearm, body, stump: either end can be left out of one draw call.
        whole = np.concatenate([index[arm], index[body], cap])
        n = len(index)
        write(out, frames, whole, {'parts': {'whole': [0, n], 'armLost': [len(arm), len(body) + len(cap)]}, 'grip': grips})
    elif name == 'creature':
        # Both postures share one surface, so the game can blend between them.
        both = np.concatenate([read(models / 'creature_upright'), read(models / 'creature')])
        write(out, *weld(both), {'postures': {'upright': 0, 'crawl': 12}})
    else:
        frames, index = weld(read(models / name))
        write(out, *thin(frames, index, KEEP.get(name, 1)), {})


if __name__ == '__main__':
    main(*sys.argv[1:])

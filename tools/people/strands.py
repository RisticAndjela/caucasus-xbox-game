"""Grow strands of hair on a packed actor: assets/actors/<name>/hair.bin.

    python strands.py <assets/actors folder> [name ...]

Where hair grows is read from the painted colour; a strand starts on the surface,
follows it the way the hair is combed and lifts off a little towards its tip.
src/close-up.js turns every strand into a thin ribbon. Needs numpy, scipy, pillow.
"""
import json, struct, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree

POINTS = 6
SMOOTH = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
grey = lambda c, l: (np.abs(c[:, 0] - c[:, 2]) < .075) & (l < .72)
dark = lambda c, l: (l < .23) & (c[:, 0] >= c[:, 2] - .004) & (c[:, 0] >= c[:, 1])
# low, high: heights where hair may grow; crown: how far behind the middle of the head it parts;
# down: weight of hanging against leaving the crown; long: metres; lift: how far tips stand off
PEOPLE = {
    'dato': dict(is_hair=grey, low=1.43, count=5200, long=(.035, .075), crown=.045, down=.7, lift=.006, wide=.0024),
    'vakho': dict(is_hair=grey, low=1.47, count=5600, long=(.016, .040), crown=.05, down=.8, lift=.005, wide=.0020),
    'tamar': dict(is_hair=grey, low=1.36, count=4200, long=(.05, .10), crown=-.05, down=.15, lift=.0025, wide=.0020, bun=True),
    'ana': dict(is_hair=dark, low=1.28, count=5200, long=(.06, .12), crown=-.06, down=.2, lift=.003, wide=.0022, bun=True, tail=1.62),
    'maia': dict(is_hair=dark, low=1.02, count=5900, long=(.08, .16), crown=.01, down=.9, part=True, lift=.005, wide=.0026),
    'stranger': dict(is_hair=lambda c, l: (l < .36) & (c[:, 0] > c[:, 2] + .02), low=1.475, high=1.60, count=2600, long=(.008, .016), crown=0, down=1, lift=.004, wide=.0015, beard=True),
}


def load(folder):
    m = json.loads((folder / 'actor.json').read_text()); n, k = m['vertices'], m['frames']; raw = (folder / 'actor.bin').read_bytes()
    v = np.frombuffer(raw, np.dtype([('p', '<f4', 3), ('n', 'i1', 4)]), n * k).reshape(k, n)
    uv = np.frombuffer(raw, '<f4', n * 2, n * k * 16).reshape(n, 2)
    return v['p'].astype(float), v['n'][8, :, :3] / 127., uv.astype(float), np.frombuffer(raw, '<u2', m['count'], n * k * 16 + n * 8).reshape(-1, 3)


def unit(a):
    return a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-9)


def grow(folder, spec):
    rng = np.random.default_rng(7)
    poses, normal, uv, tris = load(folder); body = poses[8]
    pic = np.asarray(Image.open(folder / 'color.jpg').convert('RGB')).astype(float) / 255; H, W = pic.shape[:2]
    y = body[tris][:, :, 1].mean(1); tris = tris[(y > spec['low'] - .06) & (y < spec.get('high', 9) + .03)]
    area = np.linalg.norm(np.cross(body[tris[:, 1]] - body[tris[:, 0]], body[tris[:, 2]] - body[tris[:, 0]]), axis=1)

    def scatter(n):
        t = rng.choice(len(tris), n, p=area / area.sum()); w = rng.dirichlet((1, 1, 1), n)[:, :, None]; c = tris[t]
        p, m, u = (body[c] * w).sum(1), unit((normal[c] * w).sum(1)), (uv[c] * w).sum(1)
        x = pic[np.clip((u[:, 1] * H).astype(int), 0, H - 1), np.clip((u[:, 0] * W).astype(int), 0, W - 1)]
        return p, m, u, x, x @ [.3, .59, .11], c[np.arange(n), w[:, :, 0].argmax(1)]
    p, m, u, c, l, corner = scatter(90000)
    hair = spec['is_hair'](c, l) & (p[:, 1] > spec['low']) & (p[:, 1] < spec.get('high', 9))
    top = body[:, 1].max(); skull = body[body[:, 1] > top - .16]; middle = (skull.min(0) + skull.max(0)) / 2
    if spec.get('beard'): hair &= p[:, 2] > middle[2] - .02
    tree = cKDTree(p); _, near = tree.query(p, 60)
    share = hair[near].mean(1); hair = share > .55  # brows, eyes and specks are no scalp
    print(folder.name, 'hair', round(hair.mean(), 3), 'middle', middle.round(3), 'top', round(top, 3))
    roots = rng.permutation(np.flatnonzero(hair & (share > (.7 if not spec.get('beard') else .6))))[:spec['count']]
    crown = np.array([middle[0], top + .01, middle[2] - spec['crown']]); n = len(roots)
    wild = unit(rng.normal(size=(n, 3)))
    # strands lean together in locks
    locks = p[rng.choice(roots, max(40, n // 45))]; lock = cKDTree(locks).query(p[roots])[1]; sway = unit(rng.normal(size=(len(locks), 3)))[lock]
    long = rng.uniform(*spec['long'], n) * SMOOTH(share[roots], .5, .95) ** .4; step = long / (POINTS - 1)
    if spec.get('beard') or folder.name in ('vakho',):
        long = np.where(p[roots, 1] < middle[1] - .05, long * .8, long); step = long / (POINTS - 1)
    at = p[roots].copy(); out = m[roots].copy(); path, outs = [at - out * .001], [out]
    for i in range(1, POINTS):
        away = unit(at - crown)
        if spec.get('bun'):  # combed back to a knot
            knot = np.array([middle[0], spec.get('tail', middle[1] + .01), body[(body[:, 1] > top - .16), 2].min() + .02])
            away = unit(knot - at); hang = (at[:, 2] < knot[2] + .015) & (at[:, 1] < knot[1])
            away[hang] = [0, -1, 0]
        if spec.get('part'):  # from the parting to both sides, clear of the face
            side = np.sign(p[roots, 0] - middle[0]); high = SMOOTH(at[:, 1], middle[1] - .10, middle[1] + .05)
            away = np.stack([side * high, -(1 - high), -.45 * high], 1)
        d = unit(away + np.array([0, -spec['down'], 0])) + sway * (.08 if spec.get('bun') else .22) + wild * (.05 if spec.get('bun') else .10)
        d = unit(d - out * (d * out).sum(1, keepdims=True))
        at = at + d * step[:, None]
        dist, k = tree.query(at, 6); w = 1 / (dist + .002); w = (w / w.sum(1, keepdims=True))[:, :, None]
        q, o = (p[k] * w).sum(1), unit((m[k] * w).sum(1)); over = (hair[k] * w[:, :, 0]).sum(1)
        stay = dist[:, 0] < .02  # past the edge of the hair a tip goes on by itself
        at = np.where(stay[:, None], at - o * ((at - q) * o).sum(1, keepdims=True), at); out = np.where(stay[:, None], o, out)
        t = i / (POINTS - 1)
        path.append(at + out * (.0012 + spec['lift'] * t ** 1.6 * rng.uniform(.2, 1.3, (n, 1))) + wild * .0022 * t); outs.append(out)
        if i > 1: step = np.where(over < .3, step * (.1 if spec.get('part') else .35), step)  # and does not run down the face
    path, outs = np.stack(path, 1), np.stack(outs, 1)
    along = unit(np.gradient(path, axis=1)); wide = unit(np.cross(along, outs))
    turn = rng.normal(0, .5, (n, 1, 1)); wide = unit(wide * np.cos(turn) + outs * np.sin(turn))
    shade = unit(outs + wide * rng.normal(0, .22, (n, 1, 1)) + wild[:, None] * .08)
    # colour: one texel of hair from near the root
    inside = np.flatnonzero(hair & spec['is_hair'](c, l)); kin = inside[cKDTree(p[inside]).query(p[roots], 40)[1]]
    order = np.take_along_axis(kin, np.argsort(l[kin], 1), 1); lift = rng.integers(0, 24, n)
    tint = order[np.arange(n), lift + rng.integers(0, 14, n)]
    a = corner[roots]; rel = path - body[a][:, None]
    # how the head stands in every pose, against the pose the strands were grown in
    crownset = np.flatnonzero(body[:, 1] > top - .2); base = body[crownset] - body[crownset].mean(0); spins = []
    for q in poses:
        x = q[crownset] - q[crownset].mean(0); U, _, V = np.linalg.svd(x.T @ base); s = np.diag([1, 1, np.sign(np.linalg.det(U @ V))]); spins.append(U @ s @ V)
    width = np.clip(spec['wide'] * rng.uniform(.6, 1.3, n) / .005 * 255, 1, 255)
    pad = lambda b, to: b + bytes(-len(b) % to)
    data = struct.pack('<3I', n, POINTS, len(poses)) + np.array(spins, '<f4').tobytes() + pad(a.astype('<u2').tobytes(), 4)
    data += np.round(u[tint].clip(0, 1) * 65535).astype('<u2').tobytes() + pad(width.astype('u1').tobytes(), 4)
    data += np.round(rel * 64000).clip(-32767, 32767).astype('<i2').tobytes() + np.round(wide * 127).astype('i1').tobytes() + np.round(shade * 127).astype('i1').tobytes()
    (folder / 'hair.bin').write_bytes(data); print(n, 'strands', len(data), 'bytes', flush=True)


if __name__ == '__main__':
    root = Path(sys.argv[1])
    for name in sys.argv[2:] or PEOPLE:
        grow(root / name, PEOPLE[name])

"""Give a standing CC0 person (a static glb) the poses the game plays.

    python scan_person.py <name> <folder with the glb files> <output folder>

Walking (8 poses) and standing (4 poses: breathing, shifting weight) are bent
from the one pose of the model: legs round hip and knee, arms round the
shoulder, a coat or a skirt swings more softly than the legs inside it.
Colours are pulled down to the cold, worn look of the game.
"""
import io, json, math, os, sys
import numpy as np
from PIL import Image, ImageFilter

# height m; hem: above this share of the height cloth covers the legs; arms: which
# sides hang free (+1 is his left); grade: saturation, brightness, tint; mud: up to this height
PEOPLE = {
 'luka':  dict(src='man-in-beanie-hat', h=1.84, hem=.43, arms=(), grade=(.75,.95,(1,.98,.95))),
 'ana':   dict(src='woman-in-tracksuit', h=1.70, hem=.50, arms=(1,-1), grade=(.62,.66,(1,.98,.94)), white=.42),
 'maia':  dict(src='teenage-girl-character', h=1.68, hem=.50, arms=(-1,), grade=(.62,.72,(1,.98,.94)), white=.5),
 'irakli':dict(src='hiker-with-backpack', h=1.80, hem=.46, arms=(), grade=(.50,.66,(1,.98,.92)), white=.6),
 'tamar': dict(src='realistic-old-woman', h=1.60, hem=.13, arms=(), grade=(.72,.80,(1,.96,.90)), white=.52),
 'nino':  dict(src='palestinian-woman-in-embroidered-dress', h=1.66, hem=.04, arms=(1,-1), grade=(.70,.95,(1,.97,.92)), white=.42),
 'dato':  dict(src='old-man-with-cane', h=1.70, hem=.50, arms=(1,-1), grade=(.65,.72,(1,.96,.90)), white=.6),
 'vakho': dict(src='elderly-man-character', h=1.78, hem=.49, arms=(1,-1), grade=(.62,.66,(1,.96,.90)), white=.62),
 'dj':    dict(src='truck-driver-character', h=1.80, hem=.49, arms=(1,-1), grade=(.7,.8,(1,.98,.94)), white=.55),
 'raincoat': dict(src='child-in-yellow-raincoat', h=1.5, hem=.27, arms=(1,-1), grade=(.46,.50,(1,.97,.88))),
}


def load(path):
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=path)
    bpy.context.view_layer.update()
    mesh = max((o for o in bpy.context.scene.objects if o.type == 'MESH'), key=lambda o: len(o.data.vertices))
    me = mesh.data
    me.transform(mesh.matrix_world)
    me.calc_loop_triangles()
    v = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', v)
    t = np.empty(len(me.loop_triangles) * 3, 'i4'); me.loop_triangles.foreach_get('vertices', t)
    l = np.empty(len(me.loop_triangles) * 3, 'i4'); me.loop_triangles.foreach_get('loops', l)
    uv = np.empty(len(me.loops) * 2, 'f4'); me.uv_layers.active.data.foreach_get('uv', uv)
    pics = {}
    for im in bpy.data.images:
        if im.packed_file:
            pics[im.name.split('.')[0]] = Image.open(io.BytesIO(bytes(im.packed_file.data))).convert('RGB')
    v = v.reshape(-1, 3).astype(float)
    _, first, same = np.unique(np.round(v, 5), axis=0, return_index=True, return_inverse=True)
    uv = uv.reshape(-1, 2)[l]; uv[:, 1] = 1 - uv[:, 1]
    return v[first], same.ravel()[t].reshape(-1, 3), uv, pics


ss = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))


def heights(v, t, uv, size=512):
    """Height of the body at every texel, for mud that comes up from below."""
    out = np.full((size, size), 9., 'f4')
    p = uv.reshape(-1, 3, 2) * size
    for q, z in zip(p, v[t][:, :, 2]):
        x0, y0 = np.maximum(np.floor(q.min(0)).astype(int) - 1, 0); x1, y1 = np.minimum(np.ceil(q.max(0)).astype(int) + 2, size)
        if x1 <= x0 or y1 <= y0: continue
        out[y0:y1, x0:x1] = np.minimum(out[y0:y1, x0:x1], z.mean())
    return out


def grade(pics, look, tall):
    a = np.asarray(pics['diffuse']).astype('f4') / 255
    sat, gain, tint = look['grade']
    l = (a @ np.array([.3, .59, .11], 'f4'))[..., None]
    skin = np.clip((a[..., :1] - a[..., 2:] - .10) / .12, 0, 1) * np.clip((l - .30) / .15, 0, 1) * np.clip((a[..., 1:2]-a[..., 2:]) / .05, 0, 1)
    c = (l + (a - l) * sat) * np.array(tint, 'f4')
    if 'white' in look:  # nothing in the village stays bright
        plain = np.clip(1 - np.abs(a - l).max(2, keepdims=True) / .10, 0, 1) * ss(l, .55, .85)
        c *= 1 - plain * (1 - look['white'])
    g = gain + (1 - gain) * .55 * skin
    c = c * g
    if 'orm' in pics:
        ao = np.asarray(pics['orm'].resize(pics['diffuse'].size))[..., :1].astype('f4') / 255
        c *= .45 + .55 * ao
    mud = Image.fromarray(np.clip((1 - tall / .42) * 255, 0, 255).astype('u1')).resize(pics['diffuse'].size, Image.BILINEAR).filter(ImageFilter.GaussianBlur(6))
    rng = np.random.default_rng(3)
    noise = sum(np.asarray(Image.fromarray((rng.random((n, n)) * 255).astype('u1')).resize(pics['diffuse'].size, Image.BICUBIC)).astype('f4') / 255 * w for n, w in ((40, .5), (160, .3), (600, .2)))
    m = np.clip(np.asarray(mud).astype('f4') / 255 * 1.5 - .75 + noise, 0, 1)[..., None] * .8 * (np.asarray(mud)[..., None] > 4)
    c = c * (1 - m) + m * np.array([.115, .092, .07], 'f4') * (.7 + .8 * l)
    c *= (.90 + .2 * noise[..., None])
    return Image.fromarray((c.clip(0, 1) * 255).astype('u1'))


def turn(p, pivot, angle, weight, axes=(1, 2)):
    """Rotate points in the plane of two axes; weight softens the bend."""
    a = angle * weight; i, j = axes
    x, y = p[:, i] - pivot[0], p[:, j] - pivot[1]
    q = p.copy(); q[:, i] = pivot[0] + x * np.cos(a) - y * np.sin(a); q[:, j] = pivot[1] + x * np.sin(a) + y * np.cos(a)
    return q


def pose(v, look, kind, i, n):
    H = look['h']; w = 2 * math.pi * i / n; z = v[:, 2]; hip, knee = .51 * H, .285 * H
    p = v.copy(); mid = look['mid']
    if kind == 'walk':
        hem = look['hem'] * H
        lean = np.where(z > hem, .105 * H, .012 * H)      # cloth blends the two legs over a wide stretch
        left = np.clip((v[:, 0] - mid) / lean * .5 + .5, 0, 1); left = left * left * (3 - 2 * left)
        done = []
        for s in (1, -1):
            ph = w + (0 if s > 0 else math.pi)
            swing = -.25 * math.sin(ph); bend = .62 * max(0, math.cos(ph)) + .05
            inside = np.where(z > hem, .75, 1.)
            up = ss(z, hip * 1.06, hip * .74)
            low = ss(z, knee * 1.18, knee * .82)
            q = turn(v, (look['back'], knee), bend, low * inside)   # the shin folds back
            q = turn(q, (look['back'], hip), swing, up * inside)
            done.append(q)
        p = done[0] * left[:, None] + done[1] * (1 - left)[:, None]
        for s in look['arms']:
            out = (v[:, 0] - mid) * s
            arm = ss(out, .105 * H, .15 * H) * ss(z, .80 * H, .70 * H) * ((z > .40 * H) | (out > .10 * H))
            if look['hem'] < .2: arm = arm * ss(z, .30 * H, .42 * H)
            # nothing below the hand but a stick
            p = turn(p, (look['back'], .80 * H), (.26 if look['src'] != 'old-man-with-cane' else .14) * math.sin(w + (0 if s > 0 else math.pi)), arm)
        body = ss(z, hip * .8, hip * 1.15)
        p[:, 2] += -.010 * H * math.cos(2 * w) * body
        p[:, 0] += .008 * H * math.sin(w) * body
        p = turn(p, (mid, look['back']), .05 * math.sin(w), ss(z, hip, .8 * H) - 1.2 * ss(z, .82 * H, .88 * H), (0, 1))
        p = turn(p, (look['back'], hip), .035, body)
    else:
        breath = .5 - .5 * math.cos(w)
        chest = np.exp(-((z - .70 * H) / (.085 * H)) ** 2)
        p[:, 1] -= (.0065 * H * breath * chest) * ss(-(v[:, 1] - look['back']), -.05 * H, .06 * H)
        p[:, 2] += .0032 * H * breath * ss(z, .55 * H, .80 * H)
        sway = math.sin(w)
        p[:, 0] += .006 * H * sway * ss(z, .04 * H, .55 * H)
        p = turn(p, (mid, look['back']), .035 * sway, ss(z, .80 * H, .87 * H), (0, 1))
        p = turn(p, (look['back'], .84 * H), .018 * math.cos(w), ss(z, .80 * H, .87 * H))
    p[:, 2] -= p[:, 2].min()
    return p


def normals(p, t):
    f = np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]]); n = np.zeros_like(p)
    for c in range(3): np.add.at(n, t[:, c], f)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)


def main(name, folder, out):
    look = PEOPLE[name]; os.makedirs(out, exist_ok=True)
    v, t, uv, pics = load(f"{folder}/{look['src']}.glb")
    v[:, 2] -= v[:, 2].min(); v *= look['h'] / v[:, 2].max()
    feet = v[v[:, 2] < .05 * look['h']]
    chest = v[abs(v[:, 2] - .78 * look['h']) < .03 * look['h']]
    v[:, 0] -= np.median(chest[:, 0]); v[:, 1] -= (feet[:, 1].min() + feet[:, 1].max()) / 2
    legs = v[(v[:, 2] > .08 * look['h']) & (v[:, 2] < .2 * look['h']) & (abs(v[:, 0]) < .1 * look['h'])]
    look['mid'] = (legs[:, 0].min() + legs[:, 0].max()) / 2; look['back'] = float(np.median(legs[:, 1]))
    grade(pics, look, heights(v, t, uv).astype('f4')).save(out + '/color.jpg', quality=92)
    pics['normal'].resize((1024, 1024), Image.LANCZOS).save(out + '/normal.jpg', quality=92)
    with open(out + '/frames.bin', 'wb') as o:
        for kind, n in (('walk', 8), ('idle', 4)):
            for i in range(n):
                p = pose(v, look, kind, i, n); q = normals(p, t); k = t.ravel(); a, b = p[k], q[k]
                np.column_stack([a[:, 0], a[:, 2], -a[:, 1], b[:, 0], b[:, 2], -b[:, 1], uv]).astype('<f4').tofile(o)
    json.dump({'count': int(t.size), 'frames': {'walk': [0, 8], 'idle': [8, 4]}}, open(out + '/meta.json', 'w'))
    print(name, 'mid', round(look['mid'], 3), 'back', round(look['back'], 3), len(v), 'points', len(t), 'triangles', flush=True)


if __name__ == '__main__':
    main(*sys.argv[1:])

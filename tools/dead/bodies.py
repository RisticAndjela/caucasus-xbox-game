"""People as they were left in front of the stage: standing CC0 scans, bent joint by joint and laid down.

    python bodies.py <folder with the glb files> <work folder>

Every point follows the nearest bones, a hanging hand is cut free from the coat behind it, and
wounds, blood, mud and the prints of those who ran over them are painted into the picture.
pack.py puts the result into assets/dead.
"""
import math, os, pickle, sys
from pathlib import Path
import numpy as np
from scipy import sparse
from scipy.sparse import csgraph
from PIL import Image
sys.path.insert(0, str(Path(__file__).parent.parent / 'people'))

BONES = ['pelvis','chest','head','uarmL','farmL','handL','uarmR','farmR','handR','thighL','shinL','footL','thighR','shinR','footR']
PARENT = dict(chest='pelvis',head='chest',uarmL='chest',farmL='uarmL',handL='farmL',uarmR='chest',farmR='uarmR',handR='farmR',thighL='pelvis',shinL='thighL',footL='shinL',thighR='pelvis',shinR='thighR',footR='shinR')
RADIUS = dict(pelvis=.15,chest=.155,head=.10,uarm=.055,farm=.045,hand=.04,thigh=.08,shin=.055,foot=.05)
# joints of a man of 1.75 m, his left at +x, front at -y: (out, up)
MAN = dict(hip=(.095,.93),knee=(.105,.50),ankle=(.115,.10),toe=(.13,.03),shoulder=(.175,1.40),elbow=(.255,1.13),wrist=(.275,.90),tip=(.275,.74),waist=1.03,neck=1.49,top=1.75)

unit = lambda v: np.asarray(v, float) / np.linalg.norm(v)
def arc(a, b):
    a, b = unit(a), unit(b); v = np.cross(a, b); c = a @ b
    if c < -.9999: v = unit(np.cross(a, [1, .1, 0])); return 2 * np.outer(v, v) - np.eye(3)
    K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)
def spin(axis, a):
    x, y, z = unit(axis); K = np.array([[0, -z, y], [z, 0, -x], [-y, x, 0]]); return np.eye(3) + math.sin(a) * K + (1 - math.cos(a)) * K @ K

def skeleton(v, over):
    J = {**MAN, **over}; out = {}
    def depth(x, z, r=.06):
        near = v[(abs(v[:, 0] - x) < r) & (abs(v[:, 2] - z) < r)]; return (near[:, 1].min() + near[:, 1].max()) / 2 if len(near) else 0.
    for s, side in ((1, 'L'), (-1, 'R')):
        p = {}
        for k in ('hip','knee','ankle','toe','shoulder','elbow','wrist','tip'):
            q = J.get(k + side, J[k]); p[k] = np.array([s * q[0], q[2] if len(q) > 2 else depth(s * q[0], q[1]), q[1]])
        if 'toe' + side not in J and len(J['toe']) < 3: p['toe'][1] = v[(v[:, 2] < .08) & (v[:, 0] * s > 0)][:, 1].min() + .02
        out['uarm' + side] = p['shoulder'], p['elbow']; out['farm' + side] = p['elbow'], p['wrist']; out['hand' + side] = p['wrist'], p['tip']
        out['thigh' + side] = p['hip'], p['knee']; out['shin' + side] = p['knee'], p['ankle']; out['foot' + side] = p['ankle'], p['toe']
    mid = lambda z: np.array([0, depth(0, z), z])
    out['pelvis'] = mid(J['hip'][1] - .04), mid(J['waist']); out['chest'] = mid(J['waist']), mid(J['neck']); out['head'] = mid(J['neck']), mid(J['top'] - .1)
    return out

def weights(v, t, bones, skin, fused=False):
    d = np.empty((len(v), len(BONES)))
    for i, b in enumerate(BONES):
        a, e = bones[b]; u = np.clip(((v - a) @ (e - a)) / ((e - a) @ (e - a)), 0, 1); d[:, i] = np.linalg.norm(v - a - u[:, None] * (e - a), axis=1) / RADIUS[b.rstrip('LR')]
    # Chest and hips are broad, not round.
    for b in ('pelvis', 'chest'):
        i = BONES.index(b); a, e = bones[b]; q = v.copy(); q[:, 0] *= .62; u = np.clip((v[:, 2] - a[2]) / (e[2] - a[2]), 0, 1); d[:, i] = np.linalg.norm(q - a - u[:, None] * (e - a), axis=1) / (RADIUS[b] * .85)
    for i, b in enumerate(BONES):
        if 'arm' in b or 'hand' in b: d[:, i] *= .70 if 'uarm' in b else .62 if 'farm' in b else 1
        if 'hand' in b: d[:, i] *= np.where(skin, .45, 2.5)
        if 'farm' in b: d[~skin & (v[:, 2] < bones[b][1][2] - .015), i] *= 3
    for i, b in enumerate(BONES):  # a leg never pulls the other one
        if b[-1] in 'LR': d[(v[:, 0] > .02) if b[-1] == 'R' else (v[:, 0] < -.02), i] += 9
    w = np.zeros_like(d); w[np.arange(len(v)), d.argmin(1)] = 1
    # A hanging hand is grown together with the coat behind it: cut it free.
    who = d.argmin(1); name = np.array([b.rstrip('LR') for b in BONES])[who]; low = np.isin(name, ['farm', 'hand']); up = name == 'uarm'; body = ~(low | up)
    shoulder = bones['uarmL'][0][2]; t0 = t; mixed = low[t].any(1) & body[t].any(1) | up[t].any(1) & body[t].any(1) & (v[t][:, :, 2].min(1) < shoulder - .13)
    if fused: mixed[:] = False
    t = t[~mixed]
    e = np.vstack([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]); A = sparse.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (len(v),) * 2).tocsr(); A = A + A.T + sparse.identity(len(v)); A = sparse.diags(1 / np.asarray(A.sum(1)).ravel()) @ A
    for _ in range(9): w = A @ w
    return w / w.sum(1, keepdims=True), ~mixed

def bare(v, t, uv, pics):
    """Which points are skin, by the colour of the picture there."""
    tex = np.asarray(pics['diffuse']).astype(int); q = uv.reshape(-1, 2) % 1; c = tex[(q[:, 1] * (tex.shape[0] - 1)).astype(int), (q[:, 0] * (tex.shape[1] - 1)).astype(int)]
    out = np.zeros(len(v), bool); out[t.ravel()[(c[:, 0] - c[:, 2] > 38) & (c[:, 0] > 110) & (c[:, 1] > c[:, 2])]] = 1; return out

def without_roll(d, v, t, uv, pics):
    """The driver carries a roll of paper; it goes."""
    uv = uv.reshape(-1, 3, 2)
    if d['src'] != 'truck-driver-character': return t, uv
    tex = np.asarray(pics['diffuse']).astype(int); m = uv.mean(1) % 1; c = tex[(m[:, 1] * (tex.shape[0] - 1)).astype(int), (m[:, 0] * (tex.shape[1] - 1)).astype(int)]; q = v[t].mean(1)
    k = ~((q[:, 0] < -.13) & (q[:, 2] < .98) & (q[:, 2] > .55) & (c.min(1) > 120) & (np.ptp(c, axis=1) < 40)); return t[k], uv[k]

def lay(v, t, bones, w, pose):
    """root: which way he faces and lies; every other bone: a direction over the ground, and a height of its far end."""
    face = {'back': spin([1, 0, 0], -math.pi / 2), 'belly': spin([0, 0, 1], math.pi) @ spin([1, 0, 0], math.pi / 2)}[pose['on']]  # head toward +y
    R = {'pelvis': spin([0, 0, 1], pose.get('turn', 0)) @ spin([0, 1, 0], pose.get('roll', 0)) @ face}
    at = {'pelvis': np.array([0, 0, pose.get('up', .13)])}; root = bones['pelvis'][0]; place = lambda b, p, o: at[b] + R[b] @ (p - o)
    start = {'pelvis': root}
    for b in BONES[1:]:
        par = PARENT[b]; a, e = bones[b]; start[b] = a; at[b] = place(par, a, start[par]); r = R[par]; go = pose.get(b); L = np.linalg.norm(e - a)
        if go is not None:
            if b in ('chest', 'head'): r = R[par] @ spin([1, 0, 0], go[0]) @ spin([0, 1, 0], go[1]) @ spin([0, 0, 1], go[2])
            else:
                ang, end = go[:2]; dz = np.clip(end - at[b][2], -.95 * L, .95 * L); h = math.sqrt(L * L - dz * dz); r = arc(R[par] @ (e - a), [h * math.sin(ang), h * math.cos(ang), dz]) @ r
                if len(go) > 2: r = spin([h * math.sin(ang), h * math.cos(ang), dz], go[2]) @ r
        R[b] = r
    p = sum(w[:, i:i + 1] * (at[b] + (v - start[b]) @ R[b].T) for i, b in enumerate(BONES))
    low = np.percentile(p[:, 2], .5); p[:, 2] -= low + pose.get('sink', .015); under = p[:, 2] < 0; p[under, 2] *= .1
    return p

pi = math.pi
TRUCK = dict(shoulder=(.185,1.40),elbow=(.255,1.13),wrist=(.265,.90),tip=(.265,.76))
RAIN = dict(shoulder=(.19,1.36),elbow=(.27,1.10),wrist=(.285,.86),tip=(.275,.74),neck=1.42,hip=(.10,.88),ankle=(.115,.13))
TRACK = dict(shoulder=(.155,1.36),elbow=(.205,1.10),wrist=(.20,.86),tip=(.20,.73),neck=1.44,hip=(.09,.90),knee=(.09,.49),ankle=(.09,.09))
PHOTO = dict(shoulder=(.18,1.38),elbow=(.225,1.11),wrist=(.10,1.12,-.24),tip=(.05,1.14,-.36),neck=1.47,hip=(.10,.90),knee=(.11,.48),ankle=(.12,.10))
POCKET = dict(shoulder=(.16,1.33),elbow=(.26,1.10),wrist=(.16,1.0),tip=(.10,.96),neck=1.42,hip=(.085,.92),knee=(.09,.50),ankle=(.095,.10))
# go: chest and head (nod, side, turn); limbs (direction over the ground from the head, height of the far end, twist)
DEAD = {
 'dj': dict(src='truck-driver-character', J=TRUCK, pose=dict(on='back', roll=.10, chest=(-.05,.16,.12), head=(.12,.10,.95),
    uarmL=(1.15,.05), farmL=(.35,.05), handL=(.1,.04), uarmR=(-1.9,.05), farmR=(-2.7,.05), handR=(-2.9,.05), thighL=(2.75,.09), shinL=(3.25,.07), footL=(2.6,.10), thighR=(-2.35,.30), shinR=(-3.5,.07), footR=(-2.7,.08))),
 'reach': dict(src='man-in-raincoat', J=RAIN, pose=dict(on='belly', roll=-.06, chest=(-.10,-.14,-.08), head=(-.05,.1,.9),
    uarmR=(.42,.06), farmR=(.10,.05), handR=(.2,.03), uarmL=(-1.5,.05), farmL=(-.55,.05), handL=(-.3,.04), thighL=(-2.2,.08), shinL=(-3.4,.08), footL=(-3.1,.05), thighR=(3.0,.08), shinR=(2.85,.08), footR=(3.1,.04))),
 'cover': dict(src='woman-in-tracksuit', J=TRACK, tint=(.95,.55,.55), pose=dict(on='belly', roll=.5, chest=(.25,.10,.1), head=(.40,0,-.3),
    uarmL=(-.75,.10), farmL=(.75,.09), handL=(1.0,.10), uarmR=(.75,.16), farmR=(-.65,.16), handR=(-.9,.12), thighL=(-2.0,.09), shinL=(2.9,.07), footL=(-2.9,.05), thighR=(-2.35,.20), shinR=(2.8,.10), footR=(3.1,.08))),
 'camera': dict(src='photographer-character', J=PHOTO, pose=dict(on='back', roll=1.15, up=.17, chest=(.25,0,.05), head=(.25,.15,.2),
    thighL=(1.75,.11), shinL=(3.3,.07), footL=(2.6,.05), thighR=(2.2,.22), shinR=(3.9,.10), footR=(3.2,.06))),
 'prone': dict(src='woman-with-hands-in-pockets', J=POCKET, tint=(.62,.62,.66), pose=dict(on='belly', roll=.05, chest=(-.05,.2,.05), head=(-.02,.25,-1.1),
    thighL=(-2.75,.08), shinL=(-2.9,.07), footL=(-3.0,.04), thighR=(2.55,.09), shinR=(-2.7,.07), footR=(3.0,.05))),
 'trod': dict(src='man-in-raincoat', J=RAIN, tint=(.45,.45,.5), pose=dict(on='back', roll=-.12, chest=(-.04,-.2,-.05), head=(.05,-.2,-1.0),
    uarmL=(2.3,.10), farmL=(-2.0,.27), handL=(-1.8,.26), uarmR=(-1.1,.05), farmR=(-.2,.05), handR=(.3,.05), thighL=(2.9,.09), shinL=(3.0,.08), footL=(2.4,.10), thighR=(-2.8,.09), shinR=(-3.0,.08), footR=(-2.2,.09))),
 'curled': dict(src='woman-in-tracksuit', J=TRACK, tint=(.6,.6,.5), pose=dict(on='back', roll=1.25, up=.16, chest=(.30,0,0), head=(.35,.1,.15),
    uarmL=(1.7,.06), farmL=(.9,.05), handL=(.6,.04), uarmR=(1.75,.22), farmR=(1.5,.06), handR=(1.2,.04), thighL=(1.75,.09), shinL=(2.9,.07), footL=(2.4,.05), thighR=(1.95,.22), shinR=(3.2,.10), footR=(2.6,.07))),
}


# Where they were hurt, on the standing body: a spot, how wide it soaks, and which way three claws went across it.
HURT = {
 'dj': [((.02,-.16,1.22),.17,(.8,.1,-.6)), ((-.07,-.12,1.52),.07,(1,.2,-.3))],
 'reach': [((-.06,.16,1.15),.17,(.6,0,-.8)), ((.12,.12,.62),.12,(.2,0,-1))],
 'cover': [((.05,.13,1.20),.14,(-.7,0,-.7)), ((-.16,.02,1.18),.10,(.1,.3,-1))],
 'camera': [((.02,-.18,1.00),.17,(.9,0,-.4))],
 'prone': [((-.02,.14,1.12),.16,(.5,0,-.86)), ((.02,.02,1.50),.10,(1,0,.2))],
 'trod': [((.05,-.19,1.12),.13,(.7,0,-.7)), ((.07,-.02,1.66),.075,None)],
 'curled': [((-.03,-.15,1.02),.17,(.8,0,.5)), ((.1,-.1,.62),.09,(.2,0,-1))],
}
TINT = {'reach': ((.075,.10,.085),.6), 'cover': ((.30,.055,.06),.8), 'curled': ((.16,.16,.15),.75), 'trod': ((.045,.05,.06),.85), 'prone': ((.13,.12,.12),.6)}  # other clothes on the same model
SIZE = 1024
def places(uv, points, size=SIZE, seed=0):
    """What lies under every texel: the given corner values, spread over the picture."""
    e, f = uv[:, 1] - uv[:, 0], uv[:, 2] - uv[:, 0]; a = np.abs(e[:, 0] * f[:, 1] - e[:, 1] * f[:, 0]) * .5 * size * size; k = np.minimum(4000, np.maximum(4, (a * 5).astype(int))); i = np.repeat(np.arange(len(uv)), k)
    r = np.random.default_rng(seed).random((len(i), 2)); f = r.sum(1) > 1; r[f] = 1 - r[f]; b = np.column_stack([1 - r.sum(1), r])[..., None]
    q = (uv[i] * b).sum(1); x = np.clip((q[:, 0] * size).astype(int), 0, size - 1); y = np.clip((q[:, 1] * size).astype(int), 0, size - 1); out = np.full((size, size, points.shape[2]), 99., 'f4'); out[y, x] = (points[i] * b).sum(1)
    for _ in range(6):  # a little over the seams
        gap = out[..., 0] > 90
        for dy, dx in ((0, 1), (1, 0), (0, -1), (-1, 0)):
            m = np.roll(out, (dy, dx), (0, 1)); t = gap & (m[..., 0] < 90); out[t] = m[t]; gap &= ~t
    return out
ss = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
_table = np.random.default_rng(4).random((64, 64, 64)).astype('f4')
def cloud(p, f, octaves=3):
    from scipy.ndimage import map_coordinates
    out = 0; amp = .5; total = 0
    for o in range(octaves): out = out + amp * map_coordinates(_table, [(p[..., k] * f * 2 ** o + 7 * k) % 63 for k in range(3)], order=1, mode='wrap'); total += amp; amp *= .55
    return out / total
def paint(name, d, v, t, uv, p, pics):
    import blood
    c = np.asarray(pics['diffuse'].resize((SIZE, SIZE), 3)).astype('f4') / 255; at = places(uv, np.dstack([v[t], p[t]])); rest, laid = at[..., :3], at[..., 3:]; none = rest[..., 0] > 90
    l = (c @ np.array([.3, .55, .15], 'f4'))[..., None]; skin = (ss(c[..., 0] - c[..., 2], .13, .22) * ss(l[..., 0], .3, .42) * ss(c[..., 1] - c[..., 2], .0, .05))[..., None]
    if name in TINT:
        rgb, k = TINT[name]; cloth = (1 - skin) * ss(rest[..., 2], .10, .13)[..., None] * (rest[..., 2] < 1.47 if name != 'trod' else rest[..., 2] < 1.5)[..., None]; new = np.array(rgb, 'f4') * (.35 + l / max(.06, float(np.median(l[cloth[..., 0] > .9])))) * .75; c = c + (new - c) * k * cloth
    # The living colour has gone out of the skin; the clothes are wet and muddy.
    c = c * (1 - skin) + skin * (l * .62 + c * .38) * np.array([.80, .83, .86], 'f4'); c = np.where(l > .6, l + (c - l) * .7, c) * (1 - .50 * ss(l, .45, .85)) * .82
    n1 = cloud(rest, 9); n2 = cloud(rest, 45); low = ss(laid[..., 2], .16, .01)
    mud = np.clip(ss(n1 * .7 + n2 * .3 + low * .30 + .10 * ss(rest[..., 2], .5, .05), .50, .70) * .85, 0, 1)
    if name in ('trod', 'reach', 'cover', 'prone'):  # they ran over him
        r = np.random.default_rng(len(name)); top = laid[..., 2] > .13; print_ = np.zeros((SIZE, SIZE), 'f4')
        for k in range(9 if name == 'trod' else 5):
            s = blood.sole(256, 512, 30 + k, k % 3); a = r.random() * 6.28; ox, oy = r.normal() * .10, (r.random() - .25) * .75; X = laid[..., 0] - ox; Y = laid[..., 1] - oy; u = (X * math.cos(a) + Y * math.sin(a)) / .16 + .5; w = (-X * math.sin(a) + Y * math.cos(a)) / .32 + .5; m = (u > 0) & (u < 1) & (w > 0) & (w < 1) & top; print_[m] = np.maximum(print_[m], s[(w[m] * 511).astype(int), (u[m] * 255).astype(int)])
        mud = np.maximum(mud, print_ * 1.1).clip(0, 1)
    c = c + (np.array([.085, .068, .050], 'f4') * (.7 + .7 * n2[..., None]) - c) * mud[..., None] * .88
    soak = np.zeros((SIZE, SIZE), 'f4'); cut = soak.copy(); torn = soak.copy()
    for (spot, wide, along) in HURT[name]:
        q = rest - np.array(spot, 'f4'); dist = np.linalg.norm(q * np.array([1, .75, 1], 'f4'), axis=2); down = np.array([0, 0, 0], 'f4')
        soak = np.maximum(soak, ss(1.25 - dist / wide + (n1 - .5) * 1.5 + (n2 - .5) * .3, .05, .40))
        if along is None: continue
        a = np.array(along, 'f4'); a /= np.linalg.norm(a); nrm = np.array([0, np.sign(spot[1]) or -1, 0], 'f4'); side = np.cross(a, nrm); side /= np.linalg.norm(side); T = (q @ a) / (wide * .95); S = q @ side + (n1 - .5) * .05 + .10 * wide * T * T; off = np.minimum(np.minimum(abs(S), abs(S - .046) + .004 * (T > .3)), abs(S + .040) + .008 * (T < -.2)); W = .0125 * np.clip(1 - T * T, 0, 1) * (.5 + n2); near = np.abs(q[..., 1]) < .13
        cut = np.maximum(cut, near * ss(off, W, W * .45) * (W > .001)); torn = np.maximum(torn, near * ss(off, W + .010, W + .001) * (W > .001))
    # Blood ran to the ground and spread in the cloth that lies in it.
    soak = np.maximum(soak, ss(laid[..., 2], .055, .012) * ss(n1 + .25 * np.exp(-(laid[..., 0] ** 2 + (laid[..., 1] - .15) ** 2) / .16), .52, .66) * .95); spots = ss(cloud(rest, 60, 2), .74, .80) * ss(n1, .45, .6) * .9; soak = np.maximum(soak, spots)
    dark = np.array([.115, .012, .010], 'f4') * (.6 + .8 * n2[..., None]); c = c + (dark - c) * (soak * .92)[..., None]; c = c + (np.array([.17, .06, .045], 'f4') - c) * (torn * .85)[..., None]; c = c + (np.array([.055, .004, .005], 'f4') - c) * cut[..., None]
    c[none] = c[~none].mean(0); return Image.fromarray((c.clip(0, 1) * 255).astype('u1'))

def stand(path):
    """The scan as it came, 1.75 m tall, over the middle of the floor."""
    import scan_person
    v, t, uv, pics = scan_person.load(str(path)); v[:, 2] -= v[:, 2].min(); v *= 1.75 / v[:, 2].max(); v[:, :2] -= v[:, :2].mean(0); return v, t, uv, pics
def build(name, folder):
    d = DEAD[name]; v, t, uv, pics = stand(Path(folder) / (d['src'] + '.glb')); b = skeleton(v, d['J']); t, uv = without_roll(d, v, t, uv, pics); w, k = weights(v, t, b, bare(v, t, uv, pics), d['src'] in ('photographer-character', 'woman-with-hands-in-pockets')); t = t[k]; uv = uv[k]
    # Loose crumbs left by the cutting.
    A = sparse.coo_matrix((np.ones(len(t) * 2), (np.r_[t[:, 0], t[:, 1]], np.r_[t[:, 1], t[:, 2]])), (len(v),) * 2); _, piece = sparse.csgraph.connected_components(A, False); size = np.bincount(piece[t[:, 0]], minlength=piece.max() + 1); keep = size[piece[t[:, 0]]] > 60; t = t[keep]; uv = uv[keep]
    p = lay(v, t, b, w, d['pose']); return v, t, uv, p, pics, paint(name, d, v, t, uv, p, pics)
def normals(p, t):
    f = np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]]); n = np.zeros_like(p)
    for c in range(3): np.add.at(n, t[:, c], f)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)

if __name__ == '__main__':
    folder, work = sys.argv[1:3]; os.makedirs(work, exist_ok=True)
    for name in DEAD:
        v, t, uv, p, pics, im = build(name, folder); im.save(f'{work}/{name}.png'); pickle.dump((v, t, uv, p, pics['normal'].resize((SIZE, SIZE), 3)), open(f'{work}/{name}.pkl', 'wb')); print(name, len(t), flush=True)

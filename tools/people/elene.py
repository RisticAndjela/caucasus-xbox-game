"""Elene: her own face and hair (made with MakeHuman) in the child's raincoat (CC0 scan).

    python elene.py <folder with the baked raincoat> <folder of the first elene> <output folder>
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter
coat, old, out = sys.argv[1:4]; os.makedirs(out, exist_ok=True)
rd = lambda d: np.fromfile(d + '/frames.bin', '<f4').reshape(12, -1, 8)
C, E = rd(coat), rd(old)
# her head: skin tile, hair, eyes and brows of the first picture (2048)
u, v = E[0, :, 6] * 2048, E[0, :, 7] * 2048
def tris(m): return np.repeat(m.reshape(-1, 3).all(1), 3)
skin = tris((u < 1024) & (v < 1024)); hair = tris((u >= 1024) & (u < 1536) & (v < 512)); eyes = tris((u >= 1536) & (u < 1792) & (v >= 1024) & (v < 1152)); neck = tris((u < 512) & (v >= 1024) & (v < 1536) & (E[8, :, 1] > 1.012) & (abs(E[8, :, 0]) < .066))
rest = E[8]; print('head y', rest[skin, 1].min(), rest[skin, 1].max(), 'x', np.ptp(rest[skin, 0]), 'hair', rest[hair, 1].min(), rest[hair, 1].max())
SC = float(os.environ.get('SC', '.80')); NECK = float(os.environ.get('NECK', '1.02')); H = 1.5 * SC
# cut the first child's head off inside the hood
c8 = C[8].copy(); c8[:, :3] *= SC
first = np.asarray(Image.open(coat + '/color.jpg')).astype(int); at = c8.reshape(-1, 3, 8).mean(1)
rgb = first[(at[:, 7] * 2047).astype(int), (at[:, 6] * 2047).astype(int)]
yellow = (rgb[:, 0] - rgb[:, 2]) > .42 * rgb[:, 0]; cut = np.repeat((at[:, 1] < NECK) | (yellow & (at[:, 1] < NECK + .13) & (rgb[:, 1] > .73 * rgb[:, 0]) & (rgb[:, 0] > 70)), 3)
dark = None
keep = skin & tris(rest[:, 1] > float(os.environ.get('LOW', '1.02'))) | hair | eyes | neck
mid = lambda a: a[:, [0, 2]].mean(0)
sk8 = rest[skin & (rest[:, 1] < 1.09)]
HS = float(os.environ.get('HS', '1.08'))
DX = np.array([float(x) for x in os.environ.get('OFF', '0,0.02,0').split(',')], 'f4')
frames = []
for k in range(12):
    a = C[k][cut].copy(); a[:, :3] *= SC; a[:, 6:] = a[:, 6:] * .5 + .5
    b = E[8][keep].copy()  # one still head, carried by the hood of each pose
    near = (c8[cut][:, 1] > NECK - .10); A = c8[cut][near, :3].astype(float); B = a[near, :3].astype(float)
    U, _, W = np.linalg.svd((A - A.mean(0)).T @ (B - B.mean(0))); R = (U * [1, 1, np.sign(np.linalg.det(U @ W))]) @ W
    b[:, :3] = ((b[:, :3] - [0, 1.1, 0]) * HS + [0, 1.1, 0] + DX - A.mean(0)) @ R + B.mean(0); b[:, 3:6] = b[:, 3:6] @ R
    uu, vv = E[0][keep][:, 6] * 2048, E[0][keep][:, 7] * 2048; h, e, nk = hair[keep], eyes[keep], neck[keep]
    uu2, vv2 = uu.copy(), vv.copy()
    uu2[h] = uu[h] - 1024; vv2[h] = vv[h] + 1024          # hair 512 at (0,1024)
    uu2[e] = uu[e] - 1536 + 512; vv2[e] = vv[e]           # eyes at (512,1024)
    uu2[nk] = uu[nk] + 512; vv2[nk] = vv[nk] + 256       # neck at (512,1280)
    b[:, 6] = uu2 / 2048; b[:, 7] = vv2 / 2048
    frames.append(np.concatenate([a, b]))
np.array(frames, '<f4').tofile(out + '/frames.bin'); json.dump({'count': len(frames[0])}, open(out + '/meta.json', 'w'))
for f, mode, fill in (('color', 'RGBA', (30, 24, 20, 255)), ('normal', 'RGB', (128, 128, 255))):
    o = Image.open(f'{old}/{f}.' + ('png' if f == 'color' else 'jpg')).convert(mode); c = Image.open(f'{coat}/{f}.jpg').convert(mode)
    if o.size[0] != 2048: o = o.resize((2048, 2048))
    im = Image.new(mode, (2048, 2048), fill); im.paste(o.crop((0, 0, 1024, 1024)), (0, 0)); im.paste(o.crop((1024, 0, 1536, 512)), (0, 1024)); im.paste(o.crop((1536, 1024, 1792, 1152)), (512, 1024))
    im.paste(o.crop((0, 1024, 512, 1536)), (512, 1280))
    im.paste(c.resize((1024, 1024), Image.LANCZOS), (1024, 1024))
    if f == 'color': im.save(out + '/color.png')
    else: im.resize((1024, 1024), Image.LANCZOS).save(out + '/normal.jpg', quality=92)
print('triangles', len(frames[0]) // 3)

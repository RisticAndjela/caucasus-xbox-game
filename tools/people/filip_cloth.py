"""Creases, wear and dirt in Filip's clothes and pack, painted into his own textures.

    python filip_cloth.py <color.png> <normal.jpg> <output folder>

Start from the textures as they came out of the build, never from an already worn pair.
The skin, face and hair are left exactly as they are.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter

color = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype('f4') / 255
normal = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype('f4') / 127.5 - 1
out, S = Path(sys.argv[3]), color.shape[0]
rng = np.random.default_rng(22)
K = S / 2048


def blur(a, r):
    return gaussian_filter(a.astype('f4'), r * K)


def noise(across, down=None):
    g = rng.random((down or across, across)).astype('f4')
    return np.asarray(Image.fromarray(g).resize((S, S), Image.BICUBIC))


def area(*boxes, soft=2):
    m = Image.new('L', (S, S)); d = ImageDraw.Draw(m)
    for b in boxes:
        d.rectangle([v * K for v in b], fill=255)
    return blur(np.asarray(m).astype('f4') / 255, soft)


trousers = area((1028, 574, 1632, 1020))
jacket = area((1026, 40, 2040, 566), (1640, 566, 2040, 1022))
pack = area((514, 1026, 1022, 1534))
back, fronts = area((1036, 250, 1256, 552), soft=5), area((1652, 700, 1836, 1010), (1842, 700, 2018, 1010), soft=5)
yy = np.mgrid[0:S, 0:S][0].astype('f4') / K


def lend(box, leg, strength, flip=False):
    """Folds of a trouser leg, which hang like real cloth, laid over a part that came flat."""
    x0, y0, x1, y1 = [int(v * K) for v in ((1096, 660, 1290, 985) if leg == 0 else (1396, 660, 1586, 985))]
    part = normal[y0:y1, x0:x1, :2].copy()
    if flip:
        part = part[:, ::-1] * (-1, 1)
    X0, Y0, X1, Y1 = [int(v * K) for v in box]
    big = np.stack([np.asarray(Image.fromarray(part[..., k].astype('f4')).resize((X1 - X0, Y1 - Y0), Image.BICUBIC)) for k in (0, 1)], 2)
    gone = np.zeros((S, S, 2), 'f4'); gone[Y0:Y1, X0:X1] = big * strength
    return gone * area((box[0] + 8, box[1] + 8, box[2] - 8, box[3] - 8), soft=9)[..., None]


lent = lend((1030, 330, 1260, 566), 1, .75) + lend((1030, 236, 1260, 370), 0, .35, True)
lent += lend((1640, 770, 1836, 1024), 0, .8) + lend((1838, 770, 2036, 1024), 1, .8, True)
lent += lend((508, 1140, 790, 1420), 0, .55) + lend((508, 1370, 790, 1540), 1, .45, True)
lent += lend((764, 1210, 1030, 1370), 1, .45) + lend((764, 1350, 1030, 1540), 0, .55, True) + lend((750, 1020, 1030, 1220), 0, .4)
normal[..., :2] -= pack[..., None] * np.median(normal[pack > .9][:, :2], axis=0)   # its map leaned to one side
nx, ny = normal[..., 0] + lent[..., 0], normal[..., 1] + lent[..., 1]
worn = np.clip(trousers + jacket + pack, 0, 1)
nx = nx * (1 + .25 * worn); ny = ny * (1 + .25 * worn)

# Ridges rub pale, hollows hold dirt and shade: how much the surface bulges, at three sizes.
bulge = sum(w * (np.gradient(blur(nx, r), axis=1) - np.gradient(blur(ny, r), axis=0)) * r for r, w in ((1.5, .8), (4, 1.0), (10, .9)))
bulge = np.clip(bulge * 1.5, -1, 1)
print('bulge', np.percentile(bulge[worn > .9], [2, 50, 98]))
blotch = noise(14) * .45 + noise(45) * .3 + noise(160) * .25
grain = blur(noise(1024), .6)
lum = color.mean(2, keepdims=True)
tint = np.ones((S, S, 3), 'f4')
for m, c in ((jacket, (.84, .83, .81)), (trousers, (1.20, 1.10, .95)), (pack, (1.02, 1.12, .92))):
    tint = tint * (1 - m[..., None]) + np.array(c, 'f4') * m[..., None]
cloth = (color * .5 + lum * .5) * tint * (.72 + .56 * blotch[..., None]) * (.80 + .40 * grain[..., None])
cloth *= (1 + np.where(bulge > 0, bulge * .75, bulge * .70))[..., None]
# Mud climbs from the hems.
hem = trousers * np.clip((yy - 800) / 210, 0, 1) ** 1.6 + (back + fronts) * .35 * np.clip(blotch - .5, 0, 1)
mud = np.clip(hem * (.35 + 1.5 * np.clip(blotch - .38, 0, 1)), 0, .8)[..., None]
cloth = cloth * (1 - mud) + np.array([.165, .128, .092], 'f4') * (.7 + .5 * grain[..., None]) * mud
done = color * (1 - worn[..., None]) + cloth * worn[..., None]
Image.fromarray((done.clip(0, 1) * 255 + .5).astype('u1')).save(out / 'color.png')
xy = np.clip(np.stack([nx, ny], 2), -.92, .92); q = np.concatenate([xy, np.sqrt(np.clip(1 - (xy ** 2).sum(2, keepdims=True), .04, 1))], 2)
q /= np.linalg.norm(q, axis=2, keepdims=True); q = normal * (1 - worn[..., None]) + q * worn[..., None]
Image.fromarray((q.clip(-1, 1) * 127.5 + 127.5).astype('u1')).save(out / 'normal.jpg', quality=93)

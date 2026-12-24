"""Calm the painted faces: one skin tone from brow to neck, softer sockets, browner eyes.

    python even_face.py <color.jpg> [<color.jpg> ...]

Run once, after face.py: the game's hard light doubles every blotch the picture has.
"""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as soft

for path in sys.argv[1:]:
    whole = Image.open(path).convert('RGB'); k = whole.size[0] // 4
    a = np.asarray(whole.crop((3 * k, 0, 4 * k, k))).astype('f4') / 255; r = k / 512
    l = a @ np.array([.3, .59, .11], 'f4') + 1e-3
    warm = a[..., 0] - a[..., 2]
    skin = np.clip((warm - .06) / .06, 0, 1) * np.clip((l - .24) / .12, 0, 1)
    yy, xx = np.mgrid[0:k, 0:k] / k
    face = np.clip((1.05 - np.hypot((xx - .5) / .36, (yy - .52) / .46)) / .2, 0, 1); skin *= face
    tone = a / l[..., None]; middle = np.median(tone[skin > .9], 0); level = np.median(l[skin > .9])
    # around a pixel, among skin only; far from any skin it is the middle tone itself
    around = lambda x, still, s: (soft(x * skin, s * r) + 1e-3 * still) / (soft(skin, s * r) + 1e-3)
    drift, near = (np.stack([around(tone[..., c], middle[c], s) for c in range(3)], 2) for s in (14, 4))
    calm = tone * (middle / drift) ** .75 * np.clip(drift / near, .8, 1.25) ** .35
    calm = middle + (calm - middle) * .80
    shade = around(l, level, 14)
    lit = l * np.clip(level / shade, .75, 1.45) ** .55
    # what is dark for its surroundings (sockets, folds) comes half way back
    lit = np.where(lit < level, level * (lit / level) ** .78, lit)
    done = calm * lit[..., None]
    w = np.clip(soft(skin, 1.5 * r), 0, 1)[..., None]
    out = a * (1 - w) + done * w
    # the iris is brown, not red
    red = np.clip((a[..., 0] / (a[..., 1] + .02) - 1.7) / .5, 0, 1) * np.clip((.34 - l) / .08, 0, 1) * face
    red = soft(red, 1.2 * r)[..., None]
    out = out * (1 - red) + l[..., None] * np.array([1.30, .93, .62], 'f4') * 1.25 * red
    whole.paste(Image.fromarray((out.clip(0, 1) * 255 + .5).astype('u1')), (3 * k, 0)); whole.save(path, quality=93)

"""Filip's right hand for the view through his own eyes, from a CC0 scan of a fist.

    python hand.py <hand-gripping-pose.glb> <output folder>

Written in the space of the sabre's grip: y along the blade, z out of the palm.
One pose, in the format of tools/pack_actor.py.
"""
import os, sys
from pathlib import Path
import bpy
import numpy as np
from PIL import Image, ImageFilter
sys.path[:0] = [os.path.dirname(__file__), os.path.dirname(os.path.dirname(os.path.abspath(__file__)))]
from scan_person import load, normals
from pack_actor import weld, write

SCALE, MIDDLE = .090, (.02, -.10, .42)   # of the scan: where the hilt runs through the fist
source, out = sys.argv[1], Path(sys.argv[2])
v, t, uv, pics = load(source)
p = (v - MIDDLE) * SCALE
p = np.column_stack([-p[:, 2], p[:, 0], -p[:, 1]])
import meshoptimizer as mo
index = t.ravel().astype(np.uint32); slim = np.zeros(len(index), np.uint32)
n = normals(p, t); k = t.ravel()
frame = np.column_stack([p[k], n[k], uv]).astype('<f4')[None]
frames, index = weld(frame)
slim = np.zeros(len(index), np.uint32)
size = mo.simplify(slim, index.astype(np.uint32), np.ascontiguousarray(frames[0, :, :3], np.float32), target_index_count=8000 * 3, target_error=.01)
used, index = np.unique(slim[:size], return_inverse=True)
write(out, frames[:, used], index.ravel(), {})
# colder and dirtier than the scan: soil in the creases, red knuckles, scratches
a = np.asarray(pics['diffuse'].resize((1024, 1024), Image.LANCZOS)).astype('f4') / 255
relief = np.asarray(pics['normal'].resize((1024, 1024), Image.LANCZOS)).astype('f4') / 255
ao = np.asarray(pics['orm'].resize((1024, 1024)))[..., 0].astype('f4') / 255 if 'orm' in pics else np.ones((1024, 1024), 'f4')
l = a @ np.array([.3, .59, .11], 'f4')
blur = lambda x, r: np.asarray(Image.fromarray((x.clip(0, 1) * 255).astype('u1')).filter(ImageFilter.GaussianBlur(r))).astype('f4') / 255
crease = np.clip((blur(l, 14) - l) * 9, 0, 1)
rng = np.random.default_rng(5)
noise = lambda n: np.asarray(Image.fromarray((rng.random((n, n)) * 255).astype('u1')).resize((1024, 1024), Image.BICUBIC)).astype('f4') / 255
blotch = noise(9) * .5 + noise(26) * .3 + noise(90) * .2; pores = noise(420) * .6 + noise(230) * .4
c = l[..., None] + (a - l[..., None]) * .74
c *= np.array([1.02, .93, .90], 'f4') * (.80 + .30 * blotch[..., None]) * (.93 + .14 * pores[..., None])
c *= (.45 + .55 * ao)[..., None]
soil = np.clip(crease * .9 + np.clip(blotch - .53, 0, 1) * 2.6 * (.4 + .6 * pores), 0, .75)[..., None]
c = c * (1 - soil) + np.array([.17, .125, .09], 'f4') * soil
Image.fromarray((c.clip(0, 1) * 255).astype('u1')).save(out / 'color.jpg', quality=93)
gy, gx = np.gradient(blur(pores, 1.2) * .5 + blur(-crease * .6 + .6, 1.5))
q = relief * 2 - 1; q[..., 0] = q[..., 0] * 1.5 - gx * 3.2; q[..., 1] = q[..., 1] * 1.5 + gy * 3.2
q /= np.linalg.norm(q, axis=2, keepdims=True)
Image.fromarray(((q * .5 + .5) * 255).astype('u1')).save(out / 'normal.jpg', quality=93)
